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
 * Wall-clock countdown timer decoupled from unrelated parent/hook re-renders.
 * Uses a single interval anchored to Date.now() while active so main-thread spikes
 * or frequent component re-renders never reset or stall the countdown.
 */
export function useCountdown({
  seconds = 3,
  onTick,
  onComplete,
}: UseCountdownOptions): UseCountdownReturn {
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const endTimeRef = useRef<number | null>(null);
  const onTickRef = useRef(onTick);
  const onCompleteRef = useRef(onComplete);

  onTickRef.current = onTick;
  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    if (countdownRef.current !== null) return;
    if (seconds <= 0) {
      try {
        onCompleteRef.current();
      } catch {
        // Ignore callback errors
      }
      return;
    }
    endTimeRef.current = Date.now() + seconds * 1000;
    countdownRef.current = seconds;
    setCountdown(seconds);
    try {
      onTickRef.current?.(seconds);
    } catch {
      // Never let audio/tick callback block countdown start
    }
  }, [seconds]);

  const cancel = useCallback(() => {
    endTimeRef.current = null;
    countdownRef.current = null;
    setCountdown(null);
  }, []);

  const isCountingDown = countdown !== null;

  useEffect(() => {
    if (!isCountingDown) {
      endTimeRef.current = null;
      countdownRef.current = null;
      return;
    }

    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + (countdownRef.current ?? seconds) * 1000;
    }

    const interval = window.setInterval(() => {
      if (endTimeRef.current === null) {
        window.clearInterval(interval);
        countdownRef.current = null;
        setCountdown(null);
        return;
      }
      const remainingMs = endTimeRef.current - Date.now();
      if (remainingMs <= 0) {
        window.clearInterval(interval);
        endTimeRef.current = null;
        countdownRef.current = null;
        setCountdown(null);
        try {
          onCompleteRef.current();
        } catch {
          // Never leave countdown stuck if completion handler throws
        }
        return;
      }

      const next = Math.ceil(remainingMs / 1000);
      if (next !== countdownRef.current) {
        countdownRef.current = next;
        setCountdown(next);
        try {
          onTickRef.current?.(next);
        } catch {
          // Never let tick callback stall subsequent ticks
        }
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [isCountingDown, seconds]);

  useEffect(() => {
    return () => {
      endTimeRef.current = null;
      countdownRef.current = null;
    };
  }, []);

  return {
    countdown,
    isCountingDown,
    start,
    cancel,
  };
}
