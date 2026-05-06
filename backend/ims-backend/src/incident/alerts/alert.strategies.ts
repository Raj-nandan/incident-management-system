import { Logger } from '@nestjs/common';
import { AlertStrategy } from './alert.strategy.interface';

const logger = new Logger('AlertEngine');

// P0 — RDBMS / DB failures: critical, immediate escalation
export class P0RdbmsStrategy implements AlertStrategy {
  send(incident: {
    id: string;
    componentId: string;
    severity: string;
    title: string;
  }) {
    logger.error(
      `🚨 [P0 CRITICAL] PagerDuty-style alert fired for incident ${incident.id} | Component: ${incident.componentId} | "${incident.title}"`,
    );
    logger.error(
      `   ➡ On-call engineer paged. War room opened. Exec notified.`,
    );
  }
}

// P1 — Async Queue / MCP failures: high severity
export class P1QueueStrategy implements AlertStrategy {
  send(incident: {
    id: string;
    componentId: string;
    severity: string;
    title: string;
  }) {
    logger.warn(
      `🔴 [P1 HIGH] Slack alert fired for incident ${incident.id} | Component: ${incident.componentId} | "${incident.title}"`,
    );
    logger.warn(`   ➡ On-call engineer notified via Slack #incidents channel.`);
  }
}

// P2 — Cache failures: medium severity
export class P2CacheStrategy implements AlertStrategy {
  send(incident: {
    id: string;
    componentId: string;
    severity: string;
    title: string;
  }) {
    logger.warn(
      `🟡 [P2 MEDIUM] Email alert for incident ${incident.id} | Component: ${incident.componentId} | "${incident.title}"`,
    );
    logger.warn(`   ➡ Team lead notified via email.`);
  }
}

// P3 — API / NoSQL: low severity, log only
export class P3ApiStrategy implements AlertStrategy {
  send(incident: {
    id: string;
    componentId: string;
    severity: string;
    title: string;
  }) {
    logger.log(
      `🔵 [P3 LOW] Logged incident ${incident.id} | Component: ${incident.componentId} | "${incident.title}"`,
    );
    logger.log(`   ➡ Ticket created in backlog.`);
  }
}
