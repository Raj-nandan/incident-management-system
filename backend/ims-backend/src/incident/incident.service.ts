import {
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';
import { MongoService } from '../shared/mongo/mongo.service';
import { RedisService } from '../shared/redis/redis.service';
import { MetricsService } from '../shared/metrics/metrics.service';
import { AlertEngineService } from './alerts/alert-engine.service';
import { IncidentStateFactory } from './states/incident-state.factory';
import { getSignalModel } from '../shared/mongo/signal.schema';
import { IncidentStatus, Severity } from '@prisma/client';
import { SubmitRcaDto, TransitionDto } from './dto/incident.dto';

const DASHBOARD_CACHE_KEY = 'ims:dashboard:incidents';
const OPEN_INCIDENT_KEY = (componentId: string) => `ims:open:${componentId}`;

@Injectable()
export class IncidentService {
  private readonly logger = new Logger(IncidentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mongo: MongoService,
    private readonly redis: RedisService,
    private readonly metrics: MetricsService,
    private readonly alertEngine: AlertEngineService,
  ) {}

  /**
   * Called by the processor after debouncing signals for a component.
   * Implements deduplication: only one OPEN incident per component at a time.
   */
  async createOrUpdate(componentId: string, signals: any[]): Promise<void> {
    const client = this.redis.getClient();

    // Hot-path deduplication check via Redis
    const existingId = await client.get(OPEN_INCIDENT_KEY(componentId));
    if (existingId) {
      this.logger.log(
        `Dedup: Open incident ${existingId} already exists for ${componentId}. Appending ${signals.length} signals.`,
      );
      await this.appendSignalsToMongo(existingId, componentId, signals);
      return;
    }

    // Derive severity & build title
    const severity = this.alertEngine.deriveSeverity(
      componentId,
      signals.length,
    );
    const title = `${componentId} — ${signals[0]?.type ?? 'unknown'} failure (${signals.length} signals)`;

    // Create incident in Postgres (transactional)
    const incident = await this.prisma.incident.create({
      data: { componentId, severity, title, status: IncidentStatus.OPEN },
    });

    this.logger.log(
      `✅ Created incident ${incident.id} for ${componentId} [${severity}]`,
    );
    this.metrics.recordIncident();

    // Mark in Redis for deduplication (TTL: 1 hour)
    await client.set(OPEN_INCIDENT_KEY(componentId), incident.id, 'EX', 3600);

    // Store raw signals in MongoDB (audit log)
    await this.appendSignalsToMongo(incident.id, componentId, signals);

    // Fire alert via strategy pattern
    this.alertEngine.fire(incident);

    // Invalidate dashboard cache
    await client.del(DASHBOARD_CACHE_KEY);
  }

  private async appendSignalsToMongo(
    incidentId: string,
    componentId: string,
    signals: any[],
  ) {
    try {
      const SignalModel = getSignalModel(this.mongo.getConnection());
      const docs = signals.map((s) => ({
        incidentId,
        componentId,
        type: s.type ?? 'UNKNOWN',
        message: s.message ?? '',
        severity: s.severity ?? 'P2',
        timestamp: s.timestamp ? new Date(s.timestamp) : new Date(),
        raw: s,
      }));
      await SignalModel.insertMany(docs);
    } catch (err) {
      this.logger.error(
        `Failed to write ${signals.length} signals to MongoDB: ${err.message}`,
      );
    }
  }

  async findAll(status?: IncidentStatus) {
    const client = this.redis.getClient();

    // Serve from cache unless filtering
    if (!status) {
      const cached = await client.get(DASHBOARD_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    }

    const incidents = await this.prisma.incident.findMany({
      where: status ? { status } : undefined,
      include: { rca: true },
      orderBy: [{ severity: 'asc' }, { createdAt: 'desc' }],
    });

    if (!status) {
      await client.set(
        DASHBOARD_CACHE_KEY,
        JSON.stringify(incidents),
        'EX',
        30,
      );
    }

    return incidents;
  }

  async findOne(id: string) {
    const incident = await this.prisma.incident.findUnique({
      where: { id },
      include: { rca: true },
    });
    if (!incident) throw new NotFoundException(`Incident ${id} not found`);

    // Fetch raw signals from MongoDB
    let signals = [];
    try {
      const SignalModel = getSignalModel(this.mongo.getConnection());
      signals = await SignalModel.find({ incidentId: id })
        .sort({ timestamp: -1 })
        .limit(200)
        .lean();
    } catch (err) {
      this.logger.warn(`Could not fetch signals from MongoDB: ${err.message}`);
    }

    return { ...incident, signals };
  }

  async transition(id: string, dto: TransitionDto) {
    const incident = await this.prisma.incident.findUnique({
      where: { id },
      include: { rca: true },
    });
    if (!incident) throw new NotFoundException(`Incident ${id} not found`);

    const state = IncidentStateFactory.create(incident.status);
    if (!state.canTransitionTo(dto.targetStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${incident.status} to ${dto.targetStatus}. Valid: ${state.getValidTransitions().join(', ')}`,
      );
    }

    // Enforce RCA before closing
    if (dto.targetStatus === IncidentStatus.CLOSED) {
      if (!incident.rca) {
        throw new UnprocessableEntityException(
          'Cannot close incident: RCA record is missing or incomplete.',
        );
      }
    }

    const closedAt =
      dto.targetStatus === IncidentStatus.CLOSED ? new Date() : undefined;
    const mttr = closedAt
      ? Math.round((closedAt.getTime() - incident.createdAt.getTime()) / 60000)
      : undefined;

    const updated = await this.prisma.incident.update({
      where: { id },
      data: {
        status: dto.targetStatus,
        ...(closedAt && { closedAt, mttr }),
      },
      include: { rca: true },
    });

    // If closing, remove from deduplication cache
    if (dto.targetStatus === IncidentStatus.CLOSED) {
      const client = this.redis.getClient();
      await client.del(OPEN_INCIDENT_KEY(incident.componentId));
    }

    // Invalidate dashboard cache
    await this.redis.getClient().del(DASHBOARD_CACHE_KEY);

    this.logger.log(
      `Incident ${id} transitioned: ${incident.status} → ${dto.targetStatus}`,
    );
    return updated;
  }

  async submitRca(id: string, dto: SubmitRcaDto) {
    const incident = await this.prisma.incident.findUnique({ where: { id } });
    if (!incident) throw new NotFoundException(`Incident ${id} not found`);

    if (incident.status === IncidentStatus.CLOSED) {
      throw new BadRequestException('Cannot submit RCA on a CLOSED incident.');
    }

    if (new Date(dto.endTime) <= new Date(dto.startTime)) {
      throw new BadRequestException('endTime must be after startTime.');
    }

    const rca = await this.prisma.rcaRecord.upsert({
      where: { incidentId: id },
      create: {
        incidentId: id,
        ...dto,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
      },
      update: {
        ...dto,
        startTime: new Date(dto.startTime),
        endTime: new Date(dto.endTime),
      },
    });

    await this.redis.getClient().del(DASHBOARD_CACHE_KEY);
    this.logger.log(`RCA submitted for incident ${id}`);
    return rca;
  }

  async getMetricsSummary() {
    const [total, open, investigating, resolved, closed, avgMttrResult] =
      await Promise.all([
        this.prisma.incident.count(),
        this.prisma.incident.count({ where: { status: IncidentStatus.OPEN } }),
        this.prisma.incident.count({
          where: { status: IncidentStatus.INVESTIGATING },
        }),
        this.prisma.incident.count({
          where: { status: IncidentStatus.RESOLVED },
        }),
        this.prisma.incident.count({
          where: { status: IncidentStatus.CLOSED },
        }),
        this.prisma.incident.aggregate({
          _avg: { mttr: true },
          where: { status: IncidentStatus.CLOSED },
        }),
      ]);

    return {
      total,
      open,
      investigating,
      resolved,
      closed,
      avgMttrMinutes: avgMttrResult._avg.mttr ?? 0,
      ...this.metrics.getStats(),
    };
  }
}
