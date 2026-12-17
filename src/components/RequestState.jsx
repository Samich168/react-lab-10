import styles from './Panel.module.css';

export default function RequestState({ status, onRetry }) {
  if (status === 'idle') return <p role="status">Ожидаем окончания ввода…</p>;
  if (status === 'loading') return <p role="status">Загрузка операций…</p>;
  if (status === 'error') {
    return (
      <div>
        <p role="alert" className={styles.error}>Не удалось загрузить операции.</p>
        <div className={styles.actions}><button type="button" onClick={onRetry}>Повторить</button></div>
      </div>
    );
  }
  return null;
}
