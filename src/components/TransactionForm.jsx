import { useState } from 'react';
import { CATEGORIES, STATUSES, TYPES } from '../utils/finance.js';
import { NOTE_LIMIT, validateTransaction } from '../utils/validators.js';
import panel from './Panel.module.css';
import styles from './TransactionForm.module.css';

const emptyDraft = { title: '', type: 'expense', category: '', amount: '', date: '', status: 'completed', note: '' };

export default function TransactionForm({ initial, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => initial ? { ...initial, amount: String(initial.amount) } : emptyDraft);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateTransaction(draft);
  const noteTooLong = draft.note.length > NOTE_LIMIT;
  const visibleError = (name) => (submitted || touched[name] || (name === 'note' && noteTooLong)) && errors[name];

  function field(name, helpId) {
    const invalid = Boolean(visibleError(name));
    return {
      id: `transaction-${name}`,
      value: draft[name],
      onChange: (event) => {
        const value = event.target.value;
        setDraft((current) => ({ ...current, [name]: value, ...(name === 'type' ? { category: '' } : {}) }));
      },
      onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
      'aria-invalid': invalid,
      'aria-describedby': [invalid && `error-${name}`, helpId].filter(Boolean).join(' ') || undefined,
    };
  }

  function errorMessage(name) {
    const message = visibleError(name);
    return message && <p id={`error-${name}`} className={panel.error} role="alert">{message}</p>;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    onSave({ ...draft, title: draft.title.trim(), amount: Number(draft.amount), note: draft.note.trim() });
  }

  return (
    <form className={`${panel.panel} ${styles.form}`} onSubmit={handleSubmit} noValidate>
      <div className={styles.wide}>
        <label htmlFor="transaction-title">Название</label>
        <input {...field('title')} />
        {errorMessage('title')}
      </div>
      <div>
        <label htmlFor="transaction-type">Тип операции</label>
        <select {...field('type')}>
          {Object.entries(TYPES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        {errorMessage('type')}
      </div>
      <div>
        <label htmlFor="transaction-category">Категория</label>
        <select {...field('category')}>
          <option value="">Выбери категорию</option>
          {CATEGORIES[draft.type]?.map((category) => <option key={category}>{category}</option>)}
        </select>
        {errorMessage('category')}
      </div>
      <div>
        <label htmlFor="transaction-amount">Сумма в рублях</label>
        <input type="number" min="0.01" step="0.01" {...field('amount')} />
        {errorMessage('amount')}
      </div>
      <div>
        <label htmlFor="transaction-date">Дата</label>
        <input type="date" {...field('date')} />
        {errorMessage('date')}
      </div>
      <div>
        <label htmlFor="transaction-status">Статус</label>
        <select {...field('status')}>
          {Object.entries(STATUSES).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        {errorMessage('status')}
      </div>
      <div className={styles.wide}>
        <label htmlFor="transaction-note">Заметка</label>
        <textarea rows="3" {...field('note', 'note-count')} />
        <p id="note-count" className={noteTooLong ? panel.error : styles.count}>{draft.note.length} / {NOTE_LIMIT}</p>
        {errorMessage('note')}
      </div>
      <div className={`${panel.actions} ${styles.wide}`}>
        <button type="submit" className={panel.primary}>Сохранить</button>
        <button type="button" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  );
}
