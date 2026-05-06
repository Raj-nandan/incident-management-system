import { useState, useEffect } from 'react';
import { useIncidentDetail } from '../hooks/useIncidentDetail';
import { SignalList } from '../components/SignalList';
import { RcaForm } from '../components/RcaForm';
import { TransitionButtons } from '../components/TransitionButtons';
import { api } from '../api/incidents.api';
import type { Incident } from '../api/incidents.api';

interface IncidentDetailProps {
  id: string;
  onBack: () => void;
}

export function IncidentDetail({ id, onBack }: IncidentDetailProps) {
  const { incident, loading, error, refetch, setIncident } = useIncidentDetail(id);
  const [activeTab, setActiveTab] = useState<'signals' | 'rca' | 'info'>('info');
  const [rcaSuggestion, setRcaSuggestion] = useState<string | undefined>();

  useEffect(() => {
    if (incident && !incident.rca) {
      api.analyzeRca(id).then((res) => setRcaSuggestion(res.suggestedCategory)).catch(() => {});
    }
  }, [id, incident]);

  if (loading) return <div className="spinner" />;
  if (error) return <div className="error-banner">⚠️ {error}</div>;
  if (!incident) return null;

  return (
    <>
      {/* Header */}
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <span className={`severity-badge ${incident.severity}`}>{incident.severity}</span>
            <span className={`status-chip ${incident.status}`}>{incident.status}</span>
          </div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.3 }}>{incident.title}</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            📡 {incident.componentId} · Created {new Date(incident.createdAt).toLocaleString()}
            {incident.closedAt && ` · Closed ${new Date(incident.closedAt).toLocaleString()}`}
            {incident.mttr != null && ` · MTTR: ${incident.mttr}m`}
          </p>
        </div>
      </div>

      {/* Transitions */}
      <div className="section">
        <div className="section-title">⚡ Lifecycle Actions</div>
        <TransitionButtons
          incident={incident}
          onTransitioned={(updated: Incident) => { setIncident(updated); refetch(); }}
        />
      </div>

      {/* Tabs */}
      <div className="tabs">
        {(['info', 'signals', 'rca'] as const).map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'info' ? '📊 Details' : tab === 'signals' ? `📡 Signals (${incident.signals?.length ?? 0})` : '📋 RCA'}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="section">
          <div className="detail-grid">
            {[
              { key: 'ID', val: incident.id },
              { key: 'Component', val: incident.componentId },
              { key: 'Status', val: incident.status },
              { key: 'Severity', val: incident.severity },
              { key: 'Created', val: new Date(incident.createdAt).toLocaleString() },
              { key: 'Updated', val: new Date(incident.updatedAt).toLocaleString() },
              { key: 'MTTR', val: incident.mttr != null ? `${incident.mttr} minutes` : '—' },
              { key: 'RCA Status', val: incident.rca ? '✅ Submitted' : '❌ Pending' },
            ].map(({ key, val }) => (
              <div key={key} className="detail-item">
                <span className="detail-key">{key}</span>
                <span className="detail-val">{val}</span>
              </div>
            ))}
          </div>

          {incident.rca && (
            <div style={{ marginTop: 20, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div className="section-title">📋 Submitted RCA</div>
              <div className="detail-grid">
                {[
                  { key: 'Root Cause', val: incident.rca.rootCauseCategory.replace(/_/g, ' ') },
                  { key: 'Submitted', val: new Date(incident.rca.submittedAt).toLocaleString() },
                  { key: 'Start', val: new Date(incident.rca.startTime).toLocaleString() },
                  { key: 'End', val: new Date(incident.rca.endTime).toLocaleString() },
                ].map(({ key, val }) => (
                  <div key={key} className="detail-item">
                    <span className="detail-key">{key}</span>
                    <span className="detail-val">{val}</span>
                  </div>
                ))}
                <div className="detail-item" style={{ gridColumn: '1/-1' }}>
                  <span className="detail-key">Fix Applied</span>
                  <span className="detail-val" style={{ whiteSpace: 'pre-wrap' }}>{incident.rca.fixApplied}</span>
                </div>
                <div className="detail-item" style={{ gridColumn: '1/-1' }}>
                  <span className="detail-key">Prevention Steps</span>
                  <span className="detail-val" style={{ whiteSpace: 'pre-wrap' }}>{incident.rca.preventionSteps}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'signals' && (
        <div className="section">
          <SignalList signals={incident.signals ?? []} />
        </div>
      )}

      {activeTab === 'rca' && (
        <div className="section">
          {incident.rca ? (
            <div className="success-banner">✅ RCA has already been submitted for this incident.</div>
          ) : (
            <RcaForm
              incidentId={id}
              suggestedCategory={rcaSuggestion}
              onSuccess={refetch}
            />
          )}
        </div>
      )}
    </>
  );
}
