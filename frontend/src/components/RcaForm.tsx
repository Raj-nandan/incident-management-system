import { useState } from 'react';
import { api, type SubmitRcaPayload } from '../api/incidents.api';

const ROOT_CAUSE_CATEGORIES = [
  'INFRASTRUCTURE',
  'CODE_BUG',
  'CONFIGURATION',
  'DEPENDENCY_FAILURE',
  'CAPACITY',
  'SECURITY',
  'UNKNOWN',
];

interface RcaFormProps {
  incidentId: string;
  suggestedCategory?: string;
  onSuccess: () => void;
}

export function RcaForm({ incidentId, suggestedCategory, onSuccess }: RcaFormProps) {
  const [form, setForm] = useState<SubmitRcaPayload>({
    startTime: '',
    endTime: '',
    rootCauseCategory: suggestedCategory ?? 'UNKNOWN',
    fixApplied: '',
    preventionSteps: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (field: keyof SubmitRcaPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const isValid =
    form.startTime && form.endTime &&
    new Date(form.endTime) > new Date(form.startTime) &&
    form.rootCauseCategory && form.fixApplied.trim() && form.preventionSteps.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.submitRca(incidentId, form);
      setSuccess(true);
      onSuccess();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return <div className="success-banner">✅ RCA submitted successfully! You can now close this incident.</div>;
  }

  return (
    <form className="rca-form" onSubmit={handleSubmit}>
      {error && <div className="error-banner">⚠️ {error}</div>}

      {suggestedCategory && (
        <div className="success-banner" style={{ color: 'var(--p2)', borderColor: 'var(--p2)', background: 'var(--p2-bg)' }}>
          💡 AI Suggestion: Root cause may be <strong>{suggestedCategory}</strong>
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Incident Start Time</label>
          <input
            type="datetime-local"
            className="form-control"
            value={form.startTime}
            onChange={(e) => handleChange('startTime', e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Incident End Time</label>
          <input
            type="datetime-local"
            className="form-control"
            value={form.endTime}
            onChange={(e) => handleChange('endTime', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Root Cause Category</label>
        <select
          className="form-control"
          value={form.rootCauseCategory}
          onChange={(e) => handleChange('rootCauseCategory', e.target.value)}
        >
          {ROOT_CAUSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Fix Applied</label>
        <textarea
          className="form-control"
          placeholder="Describe the fix that was applied to resolve this incident..."
          value={form.fixApplied}
          onChange={(e) => handleChange('fixApplied', e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Prevention Steps</label>
        <textarea
          className="form-control"
          placeholder="What steps will prevent this from happening again?"
          value={form.preventionSteps}
          onChange={(e) => handleChange('preventionSteps', e.target.value)}
          required
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={!isValid || loading}
        style={{ alignSelf: 'flex-start' }}
      >
        {loading ? 'Submitting...' : '📋 Submit RCA'}
      </button>
    </form>
  );
}
