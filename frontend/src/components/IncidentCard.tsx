import type { Incident } from '../api/incidents.api';

interface IncidentCardProps {
  incident: Incident;
  onClick: () => void;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function IncidentCard({ incident, onClick }: IncidentCardProps) {
  return (
    <div className={`incident-card ${incident.severity}`} onClick={onClick} role="button" tabIndex={0}>
      <div className={`severity-badge ${incident.severity}`}>{incident.severity}</div>
      <div className="incident-info">
        <div className="incident-title">{incident.title}</div>
        <div className="incident-meta">
          <span>📡 {incident.componentId}</span>
          <span>🕒 {timeAgo(incident.createdAt)}</span>
          {incident.rca && <span>📋 RCA submitted</span>}
          {incident.mttr != null && <span>⏱ MTTR: {incident.mttr}m</span>}
        </div>
      </div>
      <span className={`status-chip ${incident.status}`}>{incident.status}</span>
    </div>
  );
}
