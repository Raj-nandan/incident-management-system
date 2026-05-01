import { Module } from '@nestjs/common';
import { ProcessorService } from './processor.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [SharedModule],
  providers: [ProcessorService],
})
export class ProcessorModule {}