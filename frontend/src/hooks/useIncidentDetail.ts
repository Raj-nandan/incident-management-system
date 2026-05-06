import { useState, useEffect } from 'react';
import { api, type Incident } from '../api/incidents.api';

export function useIncidentDetail(id: string) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getIncident(id);
      setIncident(data);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  return { incident, loading, error, refetch: load, setIncident };
}
