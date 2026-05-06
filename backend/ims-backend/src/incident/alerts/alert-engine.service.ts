import { Injectable } from '@nestjs/common';
import { Severity } from '@prisma/client';
import { AlertStrategy } from './alert.strategy.interface';
import {
  P0RdbmsStrategy,
  P1QueueStrategy,
  P2CacheStrategy,
  P3ApiStrategy,
} from './alert.strategies';

@Injectable()
export class AlertEngineService {
  private readonly strategies: Record<Severity, AlertStrategy> = {
    [Severity.P0]: new P0RdbmsStrategy(),
    [Severity.P1]: new P1QueueStrategy(),
    [Severity.P2]: new P2CacheStrategy(),
    [Severity.P3]: new P3ApiStrategy(),
  };

  fire(incident: {
    id: string;
    componentId: string;
    severity: Severity;
    title: string;
  }) {
    const strategy =
      this.strategies[incident.severity] ?? this.strategies[Severity.P3];
    strategy.send(incident);
  }

  /**
   * Derive severity from component ID prefix or signal volume.
   * RDBMS → P0, MCP/QUEUE → P1, CACHE → P2, API/NoSQL → P3
   */
  deriveSeverity(componentId: string, signalCount: number): Severity {
    const id = componentId.toUpperCase();
    if (id.startsWith('RDBMS') || id.startsWith('DB')) return Severity.P0;
    if (
      id.startsWith('MCP') ||
      id.startsWith('QUEUE') ||
      id.startsWith('ASYNC')
    )
      return Severity.P1;
    if (id.startsWith('CACHE') || id.startsWith('REDIS')) return Severity.P2;
    // Fallback: higher signal count → higher severity
    if (signalCount >= 500) return Severity.P0;
    if (signalCount >= 100) return Severity.P1;
    if (signalCount >= 20) return Severity.P2;
    return Severity.P3;
  }
}
