import { IncidentStateFactory } from './incident-state.factory';
import { IncidentStatus } from '@prisma/client';

describe('Incident State Machine', () => {
  it('OPEN can transition to INVESTIGATING only', () => {
    const state = IncidentStateFactory.create(IncidentStatus.OPEN);
    expect(state.canTransitionTo(IncidentStatus.INVESTIGATING)).toBe(true);
    expect(state.canTransitionTo(IncidentStatus.RESOLVED)).toBe(false);
    expect(state.canTransitionTo(IncidentStatus.CLOSED)).toBe(false);
  });

  it('INVESTIGATING can transition to RESOLVED only', () => {
    const state = IncidentStateFactory.create(IncidentStatus.INVESTIGATING);
    expect(state.canTransitionTo(IncidentStatus.RESOLVED)).toBe(true);
    expect(state.canTransitionTo(IncidentStatus.CLOSED)).toBe(false);
    expect(state.canTransitionTo(IncidentStatus.OPEN)).toBe(false);
  });

  it('RESOLVED can transition to CLOSED only', () => {
    const state = IncidentStateFactory.create(IncidentStatus.RESOLVED);
    expect(state.canTransitionTo(IncidentStatus.CLOSED)).toBe(true);
    expect(state.canTransitionTo(IncidentStatus.OPEN)).toBe(false);
  });

  it('CLOSED is a terminal state (no transitions)', () => {
    const state = IncidentStateFactory.create(IncidentStatus.CLOSED);
    expect(state.canTransitionTo(IncidentStatus.OPEN)).toBe(false);
    expect(state.canTransitionTo(IncidentStatus.RESOLVED)).toBe(false);
    expect(state.getValidTransitions()).toHaveLength(0);
  });
});
