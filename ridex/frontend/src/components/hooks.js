import { useCallback, useEffect, useState } from 'react';
import { api, parseError } from '../services/authService';

/** GET helper: { data, loading, error, reload }. */
export function useApi(path, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params || {});

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get(path, { params: JSON.parse(key) });
      setData(r.status === 204 ? null : r.data);
      setError('');
    } catch (e) {
      setError(parseError(e).message);
    } finally {
      setLoading(false);
    }
  }, [path, key]);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}
