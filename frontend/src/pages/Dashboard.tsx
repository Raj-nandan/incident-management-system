import { useState } from 'react';
import { useIncidents, useMetrics } from '../hooks/useIncidents';
import { IncidentCard } from '../components/IncidentCard';

const FILTERS = ['ALL', 'OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED'];

interface DashboardProps {
  onSelectIncident: (id: string) => void;
}

export function Dashboard({ onSelectIncident }: DashboardProps) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const { incidents, loading, error, isLive } = useIncidents(
    activeFilter === 'ALL' ? undefined : activeFilter,
  );
  const metrics = useMetrics();

  return (
    <>
      {/* Metrics Bar */}
      {metrics && (
        <div className="metrics-bar">
          {[
            { label: 'Total Incidents', value: metrics.total },
            { label: 'Open', value: metrics.open },
            { label: 'Investigating', value: metrics.investigating },
            { label: 'Resolved', value: metrics.resolved },
            { label: 'Avg MTTR (min)', value: metrics.avgMttrMinutes?.toFixed(1) ?? '—' },
            { label: 'Signals/total', value: metrics.signalsReceivedTotal },
          ].map(({ label, value }) => (
            <div key={label} className="metric-card">
              <div className="metric-value">{value}</div>
              <div className="metric-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`filter-btn ${activeFilter === f ? 'active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
        {isLive && (
          <span className="live-badge" style={{ marginLeft: 'auto' }}>
            <span className="live-pulse" /> LIVE
          </span>
        )}
      </div>

      {/* Incident List */}
      {error && <div className="error-banner">⚠️ {error}</div>}
      {loading && <div className="spinner" />}

      {!loading && incidents.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🎉</div>
          <p>No incidents {activeFilter !== 'ALL' ? `with status ${activeFilter}` : ''}</p>
          <p style={{ fontSize: '0.82rem', marginTop: 8, color: 'var(--text-muted)' }}>
            Run <code>node scripts/simulate-failure.js</code> to simulate one
          </p>
        </div>
      )}

      <div className="incidents-grid">
        {incidents.map((inc) => (
          <IncidentCard
            key={inc.id}
            incident={inc}
            onClick={() => onSelectIncident(inc.id)}
          />
        ))}
      </div>
    </>
  );
}
