import { useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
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
  const filters = Object.fromEntries(params);
  const { q = '', type, category, status, min = '', max = '' } = filters;
  const rangeError = validateRange(min, max);
  const query = useDebounce(q, 300);
  const request = useRequest({ query });
  const summary = useMemo(() => summarize(transactions), [transactions]);

  const visible = useMemo(() => {
    if (rangeError || !request.data) return [];

    const matches = request.data.filter((item) => {
      if (type && item.type !== type) return false;
      if (category && item.category !== category) return false;
      if (status && item.status !== status) return false;
      if (min !== '' && item.amount < Number(min)) return false;
      if (max !== '' && item.amount > Number(max)) return false;
      return true;
    });

    return matches.sort((a, b) => b.date.localeCompare(a.date));
  }, [request.data, rangeError, type, category, status, min, max]);

  function updateFilter(event) {
    const { name, value } = event.target;
    const next = { ...filters };
    if (value) next[name] = value;
    else delete next[name];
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
            filters={filters}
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
