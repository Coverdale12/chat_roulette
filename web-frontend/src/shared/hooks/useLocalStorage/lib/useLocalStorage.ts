import { useState, useEffect, useCallback } from 'react';

type SetValue<T> = (value: T | ((prevValue: T) => T)) => void;

/**
 * Хук для работы с localStorage с реактивным состоянием
 * @param key - ключ в localStorage
 * @param initialValue - начальное значение (если ключ отсутствует)
 * @returns [storedValue, setValue, removeValue] - массив с текущим значением, функцией обновления и функцией удаления
 */
const useLocalStorage = <T>(
  key: string,
  initialValue: T
): [T, SetValue<T>, () => void] => {
  // Функция для получения значения из localStorage
  const readValue = useCallback((): T => {
    // Для SSR (Next.js, Gatsby и т.д.) проверяем наличие window
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Ошибка чтения ключа "${key}" из localStorage:`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  // Состояние для хранения значения
  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Функция обновления значения
  const setValue: SetValue<T> = useCallback(
    (value) => {
      // Для SSR
      if (typeof window === 'undefined') {
        console.warn(`Не удалось установить "${key}" - отсутствует window`);
        return;
      }

      try {
        // Вычисляем новое значение (может быть функцией)
        const newValue = value instanceof Function ? value(storedValue) : value;

        // Сохраняем в состояние
        setStoredValue(newValue);

        // Сохраняем в localStorage
        window.localStorage.setItem(key, JSON.stringify(newValue));

        // Генерируем кастомное событие для синхронизации между вкладками/окнами
        window.dispatchEvent(new Event('local-storage'));
      } catch (error) {
        console.warn(`Ошибка установки ключа "${key}" в localStorage:`, error);
      }
    },
    [key, storedValue]
  );

  // Функция удаления значения
  const removeValue = useCallback(() => {
    // Для SSR
    if (typeof window === 'undefined') {
      console.warn(`Не удалось удалить "${key}" - отсутствует window`);
      return;
    }

    try {
      // Удаляем из localStorage
      window.localStorage.removeItem(key);

      // Сбрасываем состояние к initialValue
      setStoredValue(initialValue);

      // Генерируем кастомное событие для синхронизации
      window.dispatchEvent(new Event('local-storage'));
    } catch (error) {
      console.warn(`Ошибка удаления ключа "${key}" из localStorage:`, error);
    }
  }, [key, initialValue]);

  // Синхронизация между вкладками/окнами
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent | Event) => {
      // Обработка стандартного события storage (другая вкладка)
      if (event instanceof StorageEvent && event.key !== key) {
        return;
      }

      // Обновляем состояние
      setStoredValue(readValue());
    };

    // Слушаем стандартное событие storage (срабатывает в других вкладках)
    window.addEventListener('storage', handleStorageChange);

    // Слушаем кастомное событие (срабатывает в текущей вкладке)
    window.addEventListener('local-storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('local-storage', handleStorageChange);
    };
  }, [key, readValue]);

  return [storedValue, setValue, removeValue];
}

export default useLocalStorage;
