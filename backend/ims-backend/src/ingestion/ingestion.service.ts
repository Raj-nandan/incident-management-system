import { Injectable } from '@nestjs/common';
import { RedisService } from '../shared/redis/redis.service';

@Injectable()
export class IngestionService {
  constructor(private readonly redisService: RedisService) {}

  async ingestSignal(payload: any) {
    const redis = this.redisService.getClient();

    await redis.xadd('signals_stream', '*', 'data', JSON.stringify(payload));

    return { status: 'accepted' };
  }
}