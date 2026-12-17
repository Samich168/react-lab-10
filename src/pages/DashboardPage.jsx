import { useCallback, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { searchTransactions } from '../api/transactionsApi.js';
import RequestState from '../components/RequestState.jsx';
import TransactionCard from '../components/TransactionCard.jsx';
import TransactionFilters from '../components/TransactionFilters.jsx';
import { useFinanceContext } from '../context/FinanceContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useRequest } from '../hooks/useRequest.js';
import { formatMoney, summarize } from '../utils/finance.js';
import { validateRange } from '../utils/validators.js';
import panel from '../components/Panel.module.css';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { transactions } = useFinanceContext();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const category = params.get('category') ?? '';
  const status = params.get('status') ?? '';
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const rangeError = validateRange(min, max);

  const trimmedQuery = q.trim();
  // Новый ввод получает свой объект, даже если его текст совпал со старым запросом.
  const query = useMemo(() => ({ text: trimmedQuery }), [trimmedQuery]);
  const debouncedQuery = useDebounce(query, 300);
  const load = useCallback((signal) =>
    searchTransactions(transactions, debouncedQuery.text, signal), [transactions, debouncedQuery]);
  const request = useRequest(query === debouncedQuery ? load : null);
  const summary = useMemo(() => summarize(transactions), [transactions]);

  const visible = useMemo(() => {
    if (!request.data || rangeError) return [];
    return request.data.filter((item) =>
      (!type || item.type === type) && (!category || item.category === category) &&
      (!status || item.status === status) && (min === '' || item.amount >= Number(min)) &&
      (max === '' || item.amount <= Number(max))
    ).sort((a, b) => b.date.localeCompare(a.date));
  }, [request.data, rangeError, type, category, status, min, max]);

  function updateFilter(name, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  }

  return (
    <>
      <h1>Операции</h1>
      <div className={styles.dashboard}>
        <section className={`${panel.panel} ${styles.summary}`} aria-labelledby="balance-heading">
          <h2 id="balance-heading">Баланс</h2>
          <dl className={styles.totals}>
            <div><dt>Баланс</dt><dd>{formatMoney(summary.balance)}</dd></div>
            <div><dt>Доходы</dt><dd>{formatMoney(summary.income)}</dd></div>
            <div><dt>Расходы</dt><dd>{formatMoney(summary.expense)}</dd></div>
          </dl>
          <p className={panel.muted}>Учтены проведённые операции.</p>
        </section>
        <div className={styles.filters}>
          <TransactionFilters
            filters={{ q, type, category, status, min, max }}
            onChange={updateFilter}
            onReset={() => setParams({}, { replace: true })}
            rangeError={rangeError}
          />
        </div>
        <section className={`${panel.panel} ${styles.operations}`} aria-labelledby="list-heading">
          <h2 id="list-heading">Список операций</h2>
          <RequestState status={request.status} onRetry={request.retry} />
          {request.status === 'success' && !rangeError && (
            <>
              <p className={panel.muted} role="status">Показано {visible.length} из {transactions.length}</p>
              {visible.length === 0 && <p>Подходящих операций нет.</p>}
              <div className={styles.cards}>
                {visible.map((item) => (
                  <TransactionCard key={item.id} item={item} from={location.pathname + location.search} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
