import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/config.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { ProcessorModule } from './processor/processor.module';
import { IncidentModule } from './incident/incident.module';
import { RcaModule } from './rca/rca.module';

@Module({
  imports: [
    AppConfigModule,
    IngestionModule,
    ProcessorModule,
    IncidentModule,
    RcaModule,
  ],
})
export class AppModule {}