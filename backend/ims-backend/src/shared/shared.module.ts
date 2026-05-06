import { Module } from '@nestjs/common';
import { RedisService } from './redis/redis.service';
import { PrismaService } from './prisma/prisma.service';
import { MongoService } from './mongo/mongo.service';

@Module({
  providers: [RedisService, PrismaService, MongoService],
  exports: [RedisService, PrismaService, MongoService],
})
export class SharedModule {}
