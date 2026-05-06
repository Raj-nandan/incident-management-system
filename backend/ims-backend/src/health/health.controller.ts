import { Controller, Get } from '@nestjs/common';
import { RedisService } from '../shared/redis/redis.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { MongoService } from '../shared/mongo/mongo.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly mongo: MongoService,
  ) {}

  @Get()
  async check() {
    const checks = await Promise.allSettled([
      this.redis.getClient().ping(),
      this.prisma.$queryRaw`SELECT 1`,
      this.mongo.getConnection().db.admin().ping(),
    ]);

    const [redisResult, pgResult, mongoResult] = checks;

    const status = {
      redis: redisResult.status === 'fulfilled' ? 'ok' : 'error',
      postgres: pgResult.status === 'fulfilled' ? 'ok' : 'error',
      mongodb: mongoResult.status === 'fulfilled' ? 'ok' : 'error',
    };

    const healthy = Object.values(status).every((s) => s === 'ok');

    return {
      status: healthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      services: status,
    };
  }
}
