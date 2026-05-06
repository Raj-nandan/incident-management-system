import { IncidentStatus } from '@prisma/client';

export interface IncidentState {
  getStatus(): IncidentStatus;
  getValidTransitions(): IncidentStatus[];
  canTransitionTo(target: IncidentStatus): boolean;
}
