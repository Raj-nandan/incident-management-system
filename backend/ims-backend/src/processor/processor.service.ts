import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { RedisService } from '../shared/redis/redis.service';
import { IncidentService } from '../incident/incident.service';
import { MetricsService } from '../shared/metrics/metrics.service';

@Injectable()
export class ProcessorService implements OnModuleInit {
  private readonly logger = new Logger(ProcessorService.name);
  private buffer: Map<string, any[]> = new Map();

  constructor(
    private readonly redisService: RedisService,
    private readonly incidentService: IncidentService,
    private readonly metricsService: MetricsService,
  ) {}

  async onModuleInit() {
    this.metricsService.startThroughputLogger();
    this.startConsumer();
    this.startDebounceWorker();
  }

  async startConsumer() {
    const redis = this.redisService.getClient().duplicate();
    const stream = 'signals_stream';
    let lastId = '$';

    this.logger.log('Redis stream consumer started');

    while (true) {
      try {
        const response = await redis.xread(
          'BLOCK',
          0,
          'STREAMS',
          stream,
          lastId,
        );

        if (response) {
          const [, messages] = response[0];

          for (const message of messages) {
            const [id, fields] = message;
            lastId = id;

            const dataIndex = fields.indexOf('data');
            if (dataIndex !== -1) {
              const rawData = fields[dataIndex + 1];
              if (rawData) {
                try {
                  const payload = JSON.parse(rawData);
                  this.addToBuffer(payload);
                } catch (parseError) {
                  this.logger.error(
                    `Failed to parse message ${id}: ${parseError.message}`,
                  );
                }
              } else {
                this.logger.warn(`Empty data field in stream message: ${id}`);
              }
            }
          }
        }
      } catch (error) {
        this.logger.error(`Redis stream consumer error: ${error.message}`);
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
  }

  addToBuffer(payload: any) {
    if (!payload?.component_id) {
      this.logger.warn('Received signal without component_id, skipping.');
      return;
    }

    const key = payload.component_id;
    if (!this.buffer.has(key)) {
      this.buffer.set(key, []);
    }
    this.buffer.get(key)!.push(payload);
  }

  startDebounceWorker() {
    setInterval(() => this.processBuffer(), 10_000); // 10s debounce window (spec requirement)
  }

  async processBuffer() {
    for (const [component, signals] of this.buffer.entries()) {
      if (signals.length === 0) continue;

      this.logger.log(
        `⚡ Debouncing ${signals.length} signals for ${component}`,
      );

      // Drain the buffer before async work (prevents double-processing)
      this.buffer.set(component, []);

      try {
        await this.incidentService.createOrUpdate(component, signals);
      } catch (err) {
        this.logger.error(
          `Failed to create/update incident for ${component}: ${err.message}`,
        );
        // Re-add signals on failure for retry on next cycle
        const existing = this.buffer.get(component) ?? [];
        this.buffer.set(component, [...signals, ...existing]);
      }
    }
  }
}
