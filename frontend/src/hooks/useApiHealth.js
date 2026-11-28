import { useCallback, useEffect, useState } from 'react';
import { getHealth } from '../services/health.service';

export default function useApiHealth() {
  const [state, setState] = useState({ loading: true, data: null, error: null });

  const check = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await getHealth();
      setState({ loading: false, data, error: null });
    } catch (err) {
      setState({ loading: false, data: null, error: err.message });
    }
  }, []);

  useEffect(() => { check(); }, [check]);

  return { ...state, refresh: check };
}
