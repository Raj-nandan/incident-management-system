import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { RcaService } from './rca.service';
import { MongoService } from '../shared/mongo/mongo.service';
import { getSignalModel } from '../shared/mongo/signal.schema';

@Controller('rca')
export class RcaController {
  constructor(
    private readonly rcaService: RcaService,
    private readonly mongo: MongoService,
  ) {}

  /** GET /rca/analyze/:incidentId — derive root cause from signals */
  @Get('analyze/:incidentId')
  async analyze(@Param('incidentId', ParseUUIDPipe) incidentId: string) {
    const SignalModel = getSignalModel(this.mongo.getConnection());
    const signals = await SignalModel.find({ incidentId }).lean();
    return this.rcaService.analyze(signals);
  }
}
