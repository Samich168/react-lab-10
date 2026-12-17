import { useCallback, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getTransaction } from '../api/transactionsApi.js';
import RequestState from '../components/RequestState.jsx';
import TransactionForm from '../components/TransactionForm.jsx';
import { useFinanceContext } from '../context/FinanceContext.jsx';
import { useRequest } from '../hooks/useRequest.js';
import { formatDate, formatMoney, STATUSES, TYPES } from '../utils/finance.js';
import panel from '../components/Panel.module.css';

export default function TransactionPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { transactions, editTransaction, deleteTransaction } = useFinanceContext();
  const [editingId, setEditingId] = useState(null);
  const load = useCallback((signal) => getTransaction(transactions, id, signal), [transactions, id]);
  const request = useRequest(load);
  const item = request.data;
  const back = () => navigate(state?.from ?? '/', { replace: true });

  function save(draft) {
    editTransaction(id, draft);
    setEditingId(null);
  }

  function remove() {
    deleteTransaction(id);
    back();
  }

  if (request.status !== 'success') {
    return (
      <>
        <h1>Операция</h1>
        <RequestState status={request.status} onRetry={request.retry} />
        <button type="button" onClick={back}>Назад</button>
      </>
    );
  }

  if (!item) {
    return (
      <>
        <h1>Операция не найдена</h1>
        <button type="button" onClick={back}>Назад к операциям</button>
      </>
    );
  }

  if (editingId === id) {
    return (
      <>
        <h1>Редактирование операции</h1>
        <TransactionForm key={id} initial={item} onSave={save} onCancel={() => setEditingId(null)} />
      </>
    );
  }

  return (
    <>
      <h1>{item.title}</h1>
      <article className={`${panel.panel} ${panel.detail}`}>
        <dl className={panel.facts}>
          <div><dt>Тип</dt><dd>{TYPES[item.type]}</dd></div>
          <div><dt>Категория</dt><dd>{item.category}</dd></div>
          <div><dt>Сумма</dt><dd>{formatMoney(item.amount)}</dd></div>
          <div><dt>Дата</dt><dd><time dateTime={item.date}>{formatDate(item.date)}</time></dd></div>
          <div><dt>Статус</dt><dd>{STATUSES[item.status]}</dd></div>
        </dl>
        {item.note && <p>{item.note}</p>}
      </article>
      <div className={panel.actions}>
        <button type="button" onClick={back}>Назад</button>
        <button type="button" onClick={() => setEditingId(id)}>Редактировать</button>
        <button type="button" onClick={remove} className={panel.danger}>Удалить</button>
      </div>
    </>
  );
}
