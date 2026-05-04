import { Controller, Post, Body } from '@nestjs/common';
import { IngestionService } from './ingestion.service';

@Controller('signals')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post()
  async ingestSignal(@Body() body: any) {
    console.log("body : ",body);
    await this.ingestionService.ingestSignal(body);

    return {
      status: 'received',
      data: body,
    };
  }
}