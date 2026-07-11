import { useCallback, useEffect, useRef, useState } from "react";
import { clearTimer, loadTimer, saveTimer } from "../utils/timerStorage";

export type FinishReason = "expired" | "stopped";

type UseWallClockTimerOptions = {
  onFinish: (usedMinutes: number, reason: FinishReason) => void | Promise<void>;
};

type StartTimerParams = {
  timerAmount: number;
};

function computeRemaining(endsAt: number): number {
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

function attachPageLifecycleSync(sync: () => void): () => void {
  const onVisible = () => {
    if (document.visibilityState === "visible") {
      sync();
    }
  };

  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("focus", sync);
  window.addEventListener("pageshow", sync);
  document.addEventListener("resume", sync);

  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("focus", sync);
    window.removeEventListener("pageshow", sync);
    document.removeEventListener("resume", sync);
  };
}

export function useWallClockTimer({ onFinish }: UseWallClockTimerOptions) {
  const [timerAmount, setTimerAmount] = useState(10);
  const [isRunning, setIsRunning] = useState(false);
  const [tick, setTick] = useState(0);

  const endsAtRef = useRef(0);
  const isRunningRef = useRef(false);
  const totalSecondsRef = useRef(0);
  const expiryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finishingRef = useRef(false);
  const onFinishRef = useRef(onFinish);
  const hasRestoredRef = useRef(false);

  onFinishRef.current = onFinish;
  isRunningRef.current = isRunning;

  const timerRemaining =
    !isRunning || endsAtRef.current <= 0
      ? 0
      : computeRemaining(endsAtRef.current);

  const clearExpiryTimeout = useCallback(() => {
    if (expiryTimeoutRef.current) {
      clearTimeout(expiryTimeoutRef.current);
      expiryTimeoutRef.current = null;
    }
  }, []);

  const clearTickInterval = useCallback(() => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  const finishTimer = useCallback(
    async (reason: FinishReason) => {
      if (finishingRef.current) {
        return;
      }
      finishingRef.current = true;

      clearExpiryTimeout();
      clearTickInterval();
      clearTimer();

      const totalSeconds = totalSecondsRef.current;
      const currentEndsAt = endsAtRef.current;
      const remaining = currentEndsAt > 0 ? computeRemaining(currentEndsAt) : 0;
      const usedSeconds =
        reason === "expired" ? totalSeconds : totalSeconds - remaining;
      const usedMinutes = Math.ceil(usedSeconds / 60);

      endsAtRef.current = 0;
      isRunningRef.current = false;
      totalSecondsRef.current = 0;
      setIsRunning(false);
      setTick((value) => value + 1);

      try {
        await onFinishRef.current(usedMinutes, reason);
      } finally {
        finishingRef.current = false;
      }
    },
    [clearExpiryTimeout, clearTickInterval],
  );

  const scheduleExpiry = useCallback(
    (targetEndsAt: number) => {
      clearExpiryTimeout();

      if (targetEndsAt <= 0) {
        return;
      }

      const delay = targetEndsAt - Date.now();
      if (delay <= 0) {
        void finishTimer("expired");
        return;
      }

      expiryTimeoutRef.current = setTimeout(() => {
        void finishTimer("expired");
      }, delay);
    },
    [clearExpiryTimeout, finishTimer],
  );

  const syncTimer = useCallback(() => {
    if (!isRunningRef.current || endsAtRef.current <= 0) {
      return;
    }

    setTick((value) => value + 1);
    scheduleExpiry(endsAtRef.current);

    if (computeRemaining(endsAtRef.current) <= 0) {
      void finishTimer("expired");
    }
  }, [finishTimer, scheduleExpiry]);

  const startTickInterval = useCallback(() => {
    clearTickInterval();
    tickIntervalRef.current = setInterval(() => {
      if (!isRunningRef.current || endsAtRef.current <= 0) {
        return;
      }

      setTick((value) => value + 1);

      if (Date.now() >= endsAtRef.current) {
        void finishTimer("expired");
      }
    }, 1000);
  }, [clearTickInterval, finishTimer]);

  const startTimer = useCallback(
    (params: StartTimerParams) => {
      clearExpiryTimeout();
      clearTickInterval();
      finishingRef.current = false;

      const totalSeconds = params.timerAmount * 60;
      const nextEndsAt = Date.now() + totalSeconds * 1000;

      endsAtRef.current = nextEndsAt;
      isRunningRef.current = true;
      totalSecondsRef.current = totalSeconds;
      setTimerAmount(params.timerAmount);
      setIsRunning(true);
      setTick((value) => value + 1);

      saveTimer({
        endsAt: nextEndsAt,
        totalSeconds,
        timerAmount: params.timerAmount,
      });

      scheduleExpiry(nextEndsAt);
      startTickInterval();
    },
    [clearExpiryTimeout, clearTickInterval, scheduleExpiry, startTickInterval],
  );

  const stopTimer = useCallback(() => {
    void finishTimer("stopped");
  }, [finishTimer]);

  useEffect(() => {
    if (hasRestoredRef.current) {
      return;
    }
    hasRestoredRef.current = true;

    const stored = loadTimer();
    if (!stored) {
      return;
    }

    const remaining = computeRemaining(stored.endsAt);
    endsAtRef.current = stored.endsAt;
    totalSecondsRef.current = stored.totalSeconds;
    setTimerAmount(stored.timerAmount);

    if (remaining <= 0) {
      isRunningRef.current = true;
      setIsRunning(true);
      void finishTimer("expired");
      return;
    }

    isRunningRef.current = true;
    setIsRunning(true);
    setTick((value) => value + 1);
    scheduleExpiry(stored.endsAt);
    startTickInterval();
  }, [finishTimer, scheduleExpiry, startTickInterval]);

  useEffect(() => {
    return attachPageLifecycleSync(syncTimer);
  }, [syncTimer]);

  useEffect(() => {
    return () => {
      clearExpiryTimeout();
      clearTickInterval();
    };
  }, [clearExpiryTimeout, clearTickInterval]);

  // tick drives re-renders so remaining time stays in sync after background resume
  void tick;

  return {
    timerAmount,
    setTimerAmount,
    timerRemaining,
    isRunning,
    startTimer,
    stopTimer,
    syncTimer,
  };
}
