import { useEffect, useState } from 'react';

export function useLocalStorage<T>(name: string, fallback: T, decode: (value: unknown) => T) {
  const key = `react-component-generator:${name}`;
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? fallback : decode(JSON.parse(stored));
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep in-memory state usable if browser storage is unavailable or full.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
