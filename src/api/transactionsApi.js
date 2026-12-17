export const demoTransactions = [
  { id: 'demo-1', title: 'Зарплата', type: 'income', category: 'Зарплата', amount: 45000, date: '2026-12-01', status: 'completed', note: 'Основной доход за месяц' },
  { id: 'demo-2', title: 'Продукты на неделю', type: 'expense', category: 'Продукты', amount: 2650, date: '2026-12-03', status: 'completed', note: 'Покупки в супермаркете' },
  { id: 'demo-3', title: 'Проездной', type: 'expense', category: 'Транспорт', amount: 1200, date: '2026-12-04', status: 'completed', note: 'Поездки на учёбу' },
  { id: 'demo-4', title: 'Интернет', type: 'expense', category: 'Дом', amount: 750, date: '2026-12-09', status: 'planned', note: 'Ежемесячный платёж' },
  { id: 'demo-5', title: 'Подработка', type: 'income', category: 'Подработка', amount: 3500, date: '2026-12-07', status: 'completed', note: 'Оплата за проект' },
];

function waitForResponse(signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Запрос отменён', 'AbortError'));
      return;
    }

    function abort() {
      clearTimeout(timer);
      reject(new DOMException('Запрос отменён', 'AbortError'));
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, 250);

    signal?.addEventListener('abort', abort, { once: true });
  });
}

export async function searchTransactions(transactions, query, signal) {
  await waitForResponse(signal);
  const needle = query.trim().toLowerCase();
  return transactions.filter((item) =>
    item.title.toLowerCase().includes(needle) || item.note.toLowerCase().includes(needle)
  );
}

export async function getTransaction(transactions, id, signal) {
  await waitForResponse(signal);
  return transactions.find((item) => item.id === id) ?? null;
}
