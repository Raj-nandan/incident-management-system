import { useState } from 'react';
import type { Incident } from '../api/incidents.api';
import { api } from '../api/incidents.api';

const VALID_TRANSITIONS: Record<string, string[]> = {
  OPEN: ['INVESTIGATING'],
  INVESTIGATING: ['RESOLVED'],
  RESOLVED: ['CLOSED'],
  CLOSED: [],
};

const TRANSITION_LABELS: Record<string, string> = {
  INVESTIGATING: '🔍 Start Investigating',
  RESOLVED: '✅ Mark Resolved',
  CLOSED: '🔒 Close Incident',
};

interface TransitionButtonsProps {
  incident: Incident;
  onTransitioned: (updated: Incident) => void;
}

export function TransitionButtons({ incident, onTransitioned }: TransitionButtonsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validTargets = VALID_TRANSITIONS[incident.status] ?? [];

  if (validTargets.length === 0) return <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Terminal state — no further transitions available.</span>;

  const handleTransition = async (target: string) => {
    if (target === 'CLOSED' && !incident.rca) {
      setError('You must submit an RCA before closing this incident.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updated = await api.transition(incident.id, target);
      onTransitioned(updated);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && <div className="error-banner" style={{ marginBottom: '12px' }}>⚠️ {error}</div>}
      <div className="transition-buttons">
        {validTargets.map((target) => (
          <button
            key={target}
            className={`btn ${target === 'CLOSED' ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => handleTransition(target)}
            disabled={loading}
          >
            {TRANSITION_LABELS[target] ?? target}
          </button>
        ))}
      </div>
    </div>
  );
}
