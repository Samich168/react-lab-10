import { createContext, useContext, useEffect, useState } from 'react';
import { demoTransactions } from '../api/transactionsApi.js';
import { validateTransaction } from '../utils/validators.js';

const STORAGE_KEY = 'lab10-finance-transactions';
const FinanceContext = createContext(null);

function loadTransactions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return demoTransactions;

    const data = JSON.parse(saved);
    if (Array.isArray(data) && data.every((item) =>
      typeof item?.id === 'string' && typeof item.title === 'string' &&
      typeof item.note === 'string' && typeof item.date === 'string' &&
      typeof item.amount === 'number' && Object.keys(validateTransaction(item)).length === 0
    )) {
      return data;
    }
  } catch {
    return demoTransactions;
  }
  return demoTransactions;
}

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(loadTransactions);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [transactions]);

  function addTransaction(draft) {
    const transaction = { ...draft, id: crypto.randomUUID() };
    setTransactions((current) => [...current, transaction]);
  }

  function editTransaction(id, draft) {
    setTransactions((current) => current.map((item) => item.id === id ? { ...draft, id } : item));
  }

  function deleteTransaction(id) {
    setTransactions((current) => current.filter((item) => item.id !== id));
  }

  return (
    <FinanceContext.Provider value={{ transactions, storageError, addTransaction, editTransaction, deleteTransaction }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinanceContext() {
  const context = useContext(FinanceContext);
  if (context === null) throw new Error('useFinanceContext должен использоваться внутри FinanceProvider');
  return context;
}
