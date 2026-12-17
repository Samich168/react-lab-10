import { CATEGORIES, STATUSES } from './finance.js';

export const NOTE_LIMIT = 180;

export function validateTransaction(draft) {
  const errors = {};
  if (!draft.title.trim()) errors.title = 'Введи название операции.';

  const amount = Number(draft.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Введи сумму больше нуля.';
  }

  const date = new Date(`${draft.date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date) || Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== draft.date) {
    errors.date = 'Укажи корректную дату.';
  }

  if (!Object.hasOwn(CATEGORIES, draft.type)) errors.type = 'Выбери тип операции.';
  if (!CATEGORIES[draft.type]?.includes(draft.category)) errors.category = 'Выбери категорию.';
  if (!Object.hasOwn(STATUSES, draft.status)) errors.status = 'Выбери статус.';
  if (draft.note.length > NOTE_LIMIT) errors.note = `Сократи заметку до ${NOTE_LIMIT} символов.`;
  return errors;
}

export function validateRange(min, max) {
  if ([min, max].some((value) => value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0))) {
    return 'Границы суммы должны быть неотрицательными числами.';
  }
  if (min !== '' && max !== '' && Number(min) > Number(max)) {
    return 'Сумма «от» должна быть не больше суммы «до».';
  }
  return '';
}
