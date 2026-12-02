import { useEffect, useState } from 'react';

// Turns on only after `value` has stayed true for `delayMs`, and off right away.
export default function useDelayedFlag(value: boolean, delayMs: number): boolean {
  const [delayedValue, setDelayedValue] = useState(false);

  useEffect(() => {
    if (!value) {
      setDelayedValue(false);
      return undefined;
    }

    const timeoutId = setTimeout(() => setDelayedValue(true), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return value && delayedValue;
}
