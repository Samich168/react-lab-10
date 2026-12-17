import { Link } from 'react-router-dom';
import { formatDate, formatMoney, STATUSES, TYPES } from '../utils/finance.js';
import styles from './TransactionCard.module.css';

export default function TransactionCard({ item, from }) {
  return (
    <article className={styles.card}>
      <div className={styles.info}>
        <h3><Link to={`/transaction/${item.id}`} state={{ from }}>{item.title}</Link></h3>
        <p>{TYPES[item.type]} · {item.category} · <time dateTime={item.date}>{formatDate(item.date)}</time></p>
      </div>
      <div className={styles.amount}>
        <strong className={item.type === 'expense' ? styles.expense : styles.income}>
          {item.type === 'expense' ? '−' : '+'}{formatMoney(item.amount)}
        </strong>
        <span>{STATUSES[item.status]}</span>
      </div>
    </article>
  );
}
