const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export interface Signal {
  _id: string;
  incidentId: string;
  componentId: string;
  type: string;
  message: string;
  severity: string;
  timestamp: string;
}

export interface RcaRecord {
  id: string;
  incidentId: string;
  startTime: string;
  endTime: string;
  rootCauseCategory: string;
  fixApplied: string;
  preventionSteps: string;
  submittedAt: string;
}

export interface Incident {
  id: string;
  componentId: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'CLOSED';
  severity: 'P0' | 'P1' | 'P2' | 'P3';
  title: string;
  description?: string;
  mttr?: number;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  rca?: RcaRecord;
  signals?: Signal[];
}

export interface SubmitRcaPayload {
  startTime: string;
  endTime: string;
  rootCauseCategory: string;
  fixApplied: string;
  preventionSteps: string;
}

export interface MetricsSummary {
  total: number;
  open: number;
  investigating: number;
  resolved: number;
  closed: number;
  avgMttrMinutes: number;
  signalsReceivedTotal: number;
  incidentsCreatedTotal: number;
}

async function fetchJSON<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? 'Request failed');
  }
  return res.json();
}

export const api = {
  getIncidents: (status?: string) =>
    fetchJSON<Incident[]>(`/incident${status ? `?status=${status}` : ''}`),

  getIncident: (id: string) => fetchJSON<Incident>(`/incident/${id}`),

  transition: (id: string, targetStatus: string) =>
    fetchJSON<Incident>(`/incident/${id}/transition`, {
      method: 'POST',
      body: JSON.stringify({ targetStatus }),
    }),

  submitRca: (id: string, payload: SubmitRcaPayload) =>
    fetchJSON<RcaRecord>(`/incident/${id}/rca`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  analyzeRca: (id: string) =>
    fetchJSON<{ suggestedCategory: string; summary: string }>(`/rca/analyze/${id}`),

  getMetrics: () => fetchJSON<MetricsSummary>('/incident/metrics'),

  getHealth: () => fetchJSON<{ status: string; services: Record<string, string> }>('/health'),

  streamIncidents: (onData: (incidents: Incident[]) => void): EventSource => {
    const es = new EventSource(`${API_BASE}/incident/stream`);
    es.onmessage = (e) => {
      try { onData(JSON.parse(e.data)); } catch {}
    };
    return es;
  },
};
