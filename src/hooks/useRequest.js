import { useEffect, useState } from 'react';
import { getTransaction, searchTransactions } from '../api/transactionsApi.js';
import { useFinanceContext } from '../context/FinanceContext.jsx';

export function useRequest({ id, query }) {
  const { transactions } = useFinanceContext();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // null означает, что пользователь ещё вводит текст.
    if (query === null) {
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    const signal = controller.signal;

    async function load() {
      setStatus('loading');
      try {
        let result;
        if (id) {
          result = await getTransaction(transactions, id, signal);
        } else {
          result = await searchTransactions(transactions, query, signal);
        }

        if (signal.aborted) return;
        setData(result);
        setStatus('success');
      } catch {
        if (!signal.aborted) setStatus('error');
      }
    }

    load();
    return () => controller.abort();
  }, [transactions, id, query, attempt]);

  function retry() {
    setAttempt(attempt + 1);
  }

  return { data, status, retry };
}
