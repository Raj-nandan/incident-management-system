import { Module } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [SharedModule], 
  controllers: [IngestionController],
  providers: [IngestionService],
})
export class IngestionModule {}