import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  Sse,
  MessageEvent,
  ValidationPipe,
  UsePipes,
  ParseUUIDPipe,
} from '@nestjs/common';
import { IncidentService } from './incident.service';
import { SubmitRcaDto, TransitionDto } from './dto/incident.dto';
import { IncidentStatus } from '@prisma/client';
import { Observable, interval, switchMap, from } from 'rxjs';

@Controller('incident')
export class IncidentController {
  constructor(private readonly incidentService: IncidentService) {}

  /** GET /incident?status=OPEN  — list all incidents, optionally filtered */
  @Get()
  findAll(@Query('status') status?: IncidentStatus) {
    return this.incidentService.findAll(status);
  }

  /** GET /incident/stream — SSE stream for live dashboard */
  @Sse('stream')
  stream(): Observable<MessageEvent> {
    return interval(3000).pipe(
      switchMap(() => from(this.incidentService.findAll())),
      switchMap((incidents) => {
        const event: MessageEvent = { data: JSON.stringify(incidents) };
        return [event];
      }),
    );
  }

  /** GET /incident/metrics — system metrics summary */
  @Get('metrics')
  metrics() {
    return this.incidentService.getMetricsSummary();
  }

  /** GET /incident/:id — detail with signals from MongoDB */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.incidentService.findOne(id);
  }

  /** POST /incident/:id/transition — move through lifecycle */
  @Post(':id/transition')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  transition(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TransitionDto,
  ) {
    return this.incidentService.transition(id, dto);
  }

  /** POST /incident/:id/rca — submit RCA (required before CLOSED) */
  @Post(':id/rca')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  submitRca(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SubmitRcaDto) {
    return this.incidentService.submitRca(id, dto);
  }
}
