import { useState } from 'react';
import { useHealth } from './hooks/useIncidents';
import { Dashboard } from './pages/Dashboard';
import { IncidentDetail } from './pages/IncidentDetail';
import './index.css';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const health = useHealth();

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-logo">
          <span className="logo-icon">🛡️</span>
          <span>IMS — Incident Management System</span>
        </div>
        <div className="topbar-right">
          {health && (
            <div className={`health-dot ${health.status !== 'ok' ? 'degraded' : ''}`}
              title={`System: ${health.status} | ${Object.entries(health.services).map(([k, v]) => `${k}: ${v}`).join(', ')}`}
            />
          )}
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {health?.status === 'ok' ? 'All systems nominal' : health ? `Degraded: ${Object.entries(health.services).filter(([,v]) => v !== 'ok').map(([k]) => k).join(', ')}` : 'Checking...'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {selectedId ? (
          <IncidentDetail id={selectedId} onBack={() => setSelectedId(null)} />
        ) : (
          <>
            <div style={{ marginBottom: 24 }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 4 }}>Incident Dashboard</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                Real-time view of active incidents sorted by severity
              </p>
            </div>
            <Dashboard onSelectIncident={setSelectedId} />
          </>
        )}
      </main>
    </div>
  );
}
