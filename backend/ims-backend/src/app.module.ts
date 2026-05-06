import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppConfigModule } from './config/config.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { ProcessorModule } from './processor/processor.module';
import { IncidentModule } from './incident/incident.module';
import { RcaModule } from './rca/rca.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    AppConfigModule,
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 500 }]),
    IngestionModule,
    ProcessorModule,
    IncidentModule,
    RcaModule,
    HealthModule,
  ],
})
export class AppModule {}
