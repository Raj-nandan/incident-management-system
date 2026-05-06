import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);

  private signalsReceived = 0;
  private incidentsCreated = 0;
  private signalsLastWindow = 0;
  private windowStart = Date.now();

  recordSignal() {
    this.signalsReceived++;
    this.signalsLastWindow++;
  }

  recordIncident() {
    this.incidentsCreated++;
  }

  getStats() {
    return {
      signalsReceivedTotal: this.signalsReceived,
      incidentsCreatedTotal: this.incidentsCreated,
    };
  }

  startThroughputLogger() {
    setInterval(() => {
      const elapsed = (Date.now() - this.windowStart) / 1000;
      const rate = (this.signalsLastWindow / elapsed).toFixed(2);
      this.logger.log(
        `📊 Throughput: ${rate} signals/sec | Total signals: ${this.signalsReceived} | Incidents: ${this.incidentsCreated}`,
      );
      this.signalsLastWindow = 0;
      this.windowStart = Date.now();
    }, 5000);
  }
}
