import { useMemo } from 'react';
import { useFinanceContext } from '../context/FinanceContext.jsx';
import { formatMoney, summarizeCategories } from '../utils/finance.js';
import panel from '../components/Panel.module.css';
import styles from './AnalyticsPage.module.css';

const sections = { income: 'Доходы по категориям', expense: 'Расходы по категориям' };

export default function AnalyticsPage() {
  const { transactions } = useFinanceContext();
  const analytics = useMemo(() => ({
    income: summarizeCategories(transactions, 'income'),
    expense: summarizeCategories(transactions, 'expense'),
  }), [transactions]);

  return (
    <>
      <h1>Аналитика</h1>
      <p className={panel.muted}>Доли рассчитаны среди проведённых операций каждого типа.</p>
      <div className={styles.grid}>
        {Object.entries(sections).map(([type, name]) => (
          <section key={type} className={panel.panel} aria-labelledby={`analytics-${type}`}>
            <h2 id={`analytics-${type}`}>{name}</h2>
            {analytics[type].length === 0 ? <p>Проведённых операций пока нет.</p> : (
              <ul className={styles.list}>
                {analytics[type].map(({ category, total, percent, count }) => (
                  <li key={category}>
                    <strong>{category}</strong>
                    <span>{formatMoney(total)}</span>
                    <span>{percent.toLocaleString('ru-RU', { maximumFractionDigits: 1 })}% · {count} шт.</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
