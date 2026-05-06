import { Module } from '@nestjs/common';
import { ProcessorService } from './processor.service';
import { SharedModule } from '../shared/shared.module';
import { IncidentModule } from '../incident/incident.module';

@Module({
  imports: [SharedModule, IncidentModule],
  providers: [ProcessorService],
})
export class ProcessorModule {}
