import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IngestionService } from './ingestion.service';
import { SignalDto } from './dto/signal.dto';

@Controller('signals')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 500, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async ingestSignal(@Body() body: SignalDto) {
    await this.ingestionService.ingestSignal(body);
    return { status: 'accepted' };
  }
}
