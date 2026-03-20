import { useState, useCallback } from 'react';

/**
 * Maintains a rolling time-series buffer for charting.
 * Returns [history, pushEntry] where history is an array of
 * { time: HH:MM:SS, ...values } objects capped at maxPoints.
 */
export function useHistory(maxPoints = 60) {
  const [history, setHistory] = useState([]);

  const push = useCallback((entry) => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-GB', { hour12: false });
    setHistory((prev) => [...prev.slice(-(maxPoints - 1)), { time, ...entry }]);
  }, [maxPoints]);

  return [history, push];
}
