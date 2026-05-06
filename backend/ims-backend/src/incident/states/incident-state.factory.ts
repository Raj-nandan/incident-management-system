import { IncidentStatus } from '@prisma/client';
import { IncidentState } from './incident-state.interface';
import {
  OpenState,
  InvestigatingState,
  ResolvedState,
  ClosedState,
} from './incident.states';

export class IncidentStateFactory {
  static create(status: IncidentStatus): IncidentState {
    switch (status) {
      case IncidentStatus.OPEN:
        return new OpenState();
      case IncidentStatus.INVESTIGATING:
        return new InvestigatingState();
      case IncidentStatus.RESOLVED:
        return new ResolvedState();
      case IncidentStatus.CLOSED:
        return new ClosedState();
      default:
        throw new Error(`Unknown incident status: ${status}`);
    }
  }
}
