import { NavLink, Outlet } from 'react-router-dom';
import { useFinanceContext } from '../context/FinanceContext.jsx';
import styles from './Layout.module.css';

export default function Layout() {
  const { storageError } = useFinanceContext();
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.inner}>
          <strong>Личный бюджет</strong>
          <nav aria-label="Разделы" className={styles.nav}>
            <NavLink to="/" end>Операции</NavLink>
            <NavLink to="/add">Добавить</NavLink>
            <NavLink to="/analytics">Аналитика</NavLink>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        {storageError && <p role="alert">Браузер не смог сохранить операции.</p>}
        <Outlet />
      </main>
      <footer className={styles.footer}>Лабораторная работа №10</footer>
    </div>
  );
}
