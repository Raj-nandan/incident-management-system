import { Module } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { SharedModule } from '../shared/shared.module';
import { MetricsService } from '../shared/metrics/metrics.service';

@Module({
  imports: [SharedModule],
  controllers: [IngestionController],
  providers: [IngestionService, MetricsService],
})
export class IngestionModule {}
