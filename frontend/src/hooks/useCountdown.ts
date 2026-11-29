import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseCountdownOptions {
  seconds?: number;
  onTick?: (remaining: number) => void;
  onComplete: () => void;
}

export interface UseCountdownReturn {
  countdown: number | null;
  isCountingDown: boolean;
  start: () => void;
  cancel: () => void;
}

/**
 * Reliable countdown timer decoupled from unrelated parent/hook re-renders.
 * Callbacks are read from refs so changing handler identities never resets the active timer.
 */
export function useCountdown({
  seconds = 3,
  onTick,
  onComplete,
}: UseCountdownOptions): UseCountdownReturn {
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const onTickRef = useRef(onTick);
  const onCompleteRef = useRef(onComplete);

  onTickRef.current = onTick;
  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    if (countdownRef.current !== null) return;
    if (seconds <= 0) {
      onCompleteRef.current();
      return;
    }
    countdownRef.current = seconds;
    onTickRef.current?.(seconds);
    setCountdown(seconds);
  }, [seconds]);

  const cancel = useCallback(() => {
    countdownRef.current = null;
    setCountdown(null);
  }, []);

  useEffect(() => {
    if (countdown === null) return;

    const timer = setTimeout(() => {
      const next = countdown - 1;
      if (next <= 0) {
        countdownRef.current = null;
        setCountdown(null);
        onCompleteRef.current();
      } else {
        countdownRef.current = next;
        onTickRef.current?.(next);
        setCountdown(next);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    return () => {
      countdownRef.current = null;
    };
  }, []);

  return {
    countdown,
    isCountingDown: countdown !== null,
    start,
    cancel,
  };
}
