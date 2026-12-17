export const TYPES = { income: 'Доход', expense: 'Расход' };
export const STATUSES = { completed: 'Проведена', planned: 'Запланирована' };
export const CATEGORIES = {
  income: ['Зарплата', 'Подработка', 'Подарки', 'Другое'],
  expense: ['Продукты', 'Транспорт', 'Дом', 'Отдых', 'Другое'],
};

export function formatMoney(amount) {
  return amount.toLocaleString('ru-RU', { style: 'currency', currency: 'RUB' });
}

export function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('ru-RU');
}

export function summarize(transactions) {
  let income = 0;
  let expense = 0;
  for (const transaction of transactions) {
    if (transaction.status !== 'completed') continue;
    if (transaction.type === 'income') income += transaction.amount;
    else expense += transaction.amount;
  }
  return { income, expense, balance: income - expense };
}

export function summarizeCategories(transactions, type) {
  const categories = new Map();
  let total = 0;
  for (const item of transactions) {
    if (item.type !== type || item.status !== 'completed') continue;
    const row = categories.get(item.category) ?? { category: item.category, total: 0, count: 0 };
    row.total += item.amount;
    row.count += 1;
    total += item.amount;
    categories.set(item.category, row);
  }
  return [...categories.values()]
    .map((row) => ({ ...row, percent: row.total / total * 100 }))
    .sort((a, b) => b.total - a.total);
}
