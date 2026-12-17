import { CATEGORIES, STATUSES, TYPES } from '../utils/finance.js';
import panel from './Panel.module.css';
import styles from './TransactionFilters.module.css';

const categories = [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];

export default function TransactionFilters({ filters, onChange, onReset, rangeError }) {
  const field = (name) => ({ value: filters[name], onChange: (event) => onChange(name, event.target.value) });
  const amountErrorProps = { 'aria-invalid': Boolean(rangeError), 'aria-describedby': rangeError ? 'range-error' : undefined };

  return (
    <aside className={panel.panel} aria-labelledby="filters-heading">
      <h2 id="filters-heading">Фильтры</h2>
      <div className={styles.fields}>
        <label>Поиск по названию или заметке<input type="search" {...field('q')} /></label>
        <label>Тип операции
          <select {...field('type')}>
            <option value="">Все типы</option>
            {Object.entries(TYPES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>Категория
          <select {...field('category')}>
            <option value="">Все категории</option>
            {categories.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>Статус
          <select {...field('status')}>
            <option value="">Все статусы</option>
            {Object.entries(STATUSES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <div className={styles.range}>
          <label>Сумма от<input type="number" min="0" step="0.01" {...field('min')} {...amountErrorProps} /></label>
          <label>Сумма до<input type="number" min="0" step="0.01" {...field('max')} {...amountErrorProps} /></label>
        </div>
        {rangeError && <p id="range-error" role="alert" className={panel.error}>{rangeError}</p>}
        <button type="button" onClick={onReset}>Сбросить фильтры</button>
      </div>
    </aside>
  );
}
