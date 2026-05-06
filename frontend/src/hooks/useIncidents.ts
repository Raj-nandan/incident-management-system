import { useState, useEffect, useCallback } from 'react';
import { api, type Incident, type MetricsSummary } from '../api/incidents.api';

export function useIncidents(statusFilter?: string) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.getIncidents(statusFilter);
      setIncidents(data);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();

    // SSE for live feed
    const es = api.streamIncidents((data) => {
      setIncidents(data);
      setIsLive(true);
    });

    es.onerror = () => {
      setIsLive(false);
      // Fallback to polling
      const interval = setInterval(load, 5000);
      return () => clearInterval(interval);
    };

    return () => es.close();
  }, [load]);

  return { incidents, loading, error, isLive, refetch: load };
}

export function useMetrics() {
  const [metrics, setMetrics] = useState<MetricsSummary | null>(null);

  useEffect(() => {
    const load = () => api.getMetrics().then(setMetrics).catch(() => {});
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  return metrics;
}

export function useHealth() {
  const [health, setHealth] = useState<{ status: string; services: Record<string, string> } | null>(null);

  useEffect(() => {
    api.getHealth().then(setHealth).catch(() => {});
    const interval = setInterval(() => {
      api.getHealth().then(setHealth).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  return health;
}
