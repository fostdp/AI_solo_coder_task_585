import { useState, useEffect, useRef } from 'react';

export function useGameTimer(
  isRunning: boolean,
  timeLimit?: number,
  onTimeUp?: () => void
) {
  const [timeElapsed, setTimeElapsed] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const onTimeUpCalled = useRef(false);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setTimeElapsed((prev) => {
          const newTime = prev + 1;
          if (timeLimit && newTime >= timeLimit && !onTimeUpCalled.current) {
            onTimeUpCalled.current = true;
            onTimeUp?.();
          }
          return newTime;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLimit, onTimeUp]);

  const resetTimer = () => {
    setTimeElapsed(0);
    onTimeUpCalled.current = false;
  };

  const getTimeRemaining = () => {
    if (!timeLimit) return null;
    return Math.max(0, timeLimit - timeElapsed);
  };

  return { timeElapsed, resetTimer, getTimeRemaining };
}
