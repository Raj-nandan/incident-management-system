import { Injectable, Logger } from '@nestjs/common';
import { RedisService } from '../shared/redis/redis.service';
import { MetricsService } from '../shared/metrics/metrics.service';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly metricsService: MetricsService,
  ) {}

  async ingestSignal(payload: any) {
    const redisClient = this.redisService.getClient();
    const data = JSON.stringify(payload);

    let attempt = 0;
    const maxRetries = 3;

    while (attempt < maxRetries) {
      try {
        const result = await redisClient.xadd(
          'signals_stream',
          '*',
          'data',
          data,
        );
        this.metricsService.recordSignal();
        return { status: 'accepted', messageId: result };
      } catch (err) {
        attempt++;
        this.logger.warn(
          `Redis xadd failed (attempt ${attempt}/${maxRetries}): ${err.message}`,
        );
        if (attempt >= maxRetries) throw err;
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 100));
      }
    }
  }
}
