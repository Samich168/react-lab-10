import { useEffect, useState } from 'react';

export function useRequest(load) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!load) return;

    const controller = new AbortController();
    const signal = controller.signal;
    load(signal).then((data) => {
      if (!signal.aborted) setResult({ load, attempt, status: 'success', data });
    }).catch((error) => {
      if (!signal.aborted && error.name !== 'AbortError') {
        setResult({ load, attempt, status: 'error' });
      }
    });

    return () => controller.abort();
  }, [load, attempt]);

  const retry = () => setAttempt((current) => current + 1);
  if (!load) return { status: 'idle', retry };
  if (result?.load !== load || result.attempt !== attempt) return { status: 'loading', retry };
  return { status: result.status, data: result.data, retry };
}
