import { useEffect, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(null);

  useEffect(() => {
    // Пока идёт ввод, приостанавливаем поиск и отменяем старый запрос.
    setDebouncedValue(null);
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return value === debouncedValue ? debouncedValue : null;
}
