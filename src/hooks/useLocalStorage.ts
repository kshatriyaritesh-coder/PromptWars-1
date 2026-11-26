import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { logWarning } from '../utils/logger';

/** Reads JSON from localStorage safely and persists typed state changes. */
export function useLocalStorage<T>(key: string, initialValue: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;

    try {
      const saved = window.localStorage.getItem(key);
      return saved === null ? initialValue : (JSON.parse(saved) as T);
    } catch (error) {
      logWarning(`useLocalStorage(${key})`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      logWarning(`useLocalStorage(${key})`, error);
    }
  }, [key, value]);

  return [value, setValue];
}
