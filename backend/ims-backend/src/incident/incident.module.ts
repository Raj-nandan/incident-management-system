import { Module } from '@nestjs/common';
import { IncidentController } from './incident.controller';
import { IncidentService } from './incident.service';
import { AlertEngineService } from './alerts/alert-engine.service';
import { SharedModule } from '../shared/shared.module';
import { MetricsService } from '../shared/metrics/metrics.service';

@Module({
  imports: [SharedModule],
  controllers: [IncidentController],
  providers: [IncidentService, AlertEngineService, MetricsService],
  exports: [IncidentService, MetricsService],
})
export class IncidentModule {}
