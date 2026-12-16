import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data from the API when the component appears, and again whenever reload() is called.
 *
 *   const { data: fragrances, loading, refreshing, error, reload } = useApiData(getFragrances, []);
 *
 * loading    - true during the first load (show a spinner instead of the page)
 * refreshing - true while reloading after a change (keep showing the old data)
 * error      - the message to show if the request failed
 */
export function useApiData(loadFn, initialData) {
  const [state, setState] = useState({ data: initialData, error: '', loaded: false, busy: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;   // ignore the answer if the component was closed meanwhile
    loadFn()
      .then((data) => {
        if (active) setState({ data, error: '', loaded: true, busy: false });
      })
      .catch((loadError) => {
        if (active) setState((current) => ({ ...current, error: loadError.message, busy: false }));
      });
    return () => {
      active = false;
    };
  }, [loadFn, version]);

  const reload = useCallback(() => {
    setState((current) => ({ ...current, error: '', busy: true }));
    setVersion((current) => current + 1);
  }, []);

  return {
    data: state.data,
    loading: state.busy && !state.loaded,
    refreshing: state.busy && state.loaded,
    error: state.error,
    reload,
  };
}
