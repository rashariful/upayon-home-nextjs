import { useEffect, useState } from "react";

/**
 * Custom hook to debounce a value.
 * @param value - The value to debounce (search text, price range, etc.)
 * @param delay - Delay in milliseconds (default 500ms)
 * @returns The debounced value.
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Timer set kora hochche
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Jodi value change hoy (user abar type kore), tahole ager timer ta clear hoye jabe
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}