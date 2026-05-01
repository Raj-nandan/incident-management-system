import { Controller, Post, Body } from '@nestjs/common';
import { IngestionService } from './ingestion.service';

@Controller('signals')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post()
  async receiveSignal(@Body() payload: any) {
    return this.ingestionService.ingestSignal(payload);
  }
}