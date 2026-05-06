import { IncidentStatus } from '@prisma/client';
import { IncidentState } from './incident-state.interface';

export class OpenState implements IncidentState {
  getStatus() {
    return IncidentStatus.OPEN;
  }
  getValidTransitions(): IncidentStatus[] {
    return [IncidentStatus.INVESTIGATING];
  }
  canTransitionTo(target: IncidentStatus) {
    return this.getValidTransitions().includes(target);
  }
}

export class InvestigatingState implements IncidentState {
  getStatus() {
    return IncidentStatus.INVESTIGATING;
  }
  getValidTransitions(): IncidentStatus[] {
    return [IncidentStatus.RESOLVED];
  }
  canTransitionTo(target: IncidentStatus) {
    return this.getValidTransitions().includes(target);
  }
}

export class ResolvedState implements IncidentState {
  getStatus() {
    return IncidentStatus.RESOLVED;
  }
  getValidTransitions(): IncidentStatus[] {
    return [IncidentStatus.CLOSED];
  }
  canTransitionTo(target: IncidentStatus) {
    return this.getValidTransitions().includes(target);
  }
}

export class ClosedState implements IncidentState {
  getStatus() {
    return IncidentStatus.CLOSED;
  }
  getValidTransitions(): IncidentStatus[] {
    return [];
  }
  canTransitionTo(_target: IncidentStatus) {
    return false;
  }
}
