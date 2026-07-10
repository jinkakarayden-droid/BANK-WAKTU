import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { formatTimer } from "../../utils/format";
import {
  requestNotificationPermission,
  triggerTimerAlerts,
} from "../../utils/timerAlerts";

type FreeTimeCardProps = {
  bankMinutes: number;
};

type FinishReason = "expired" | "stopped";

const EXPIRED_BANNER_MS = 5000;

export function FreeTimeCard({ bankMinutes }: FreeTimeCardProps) {
  const useFreeTime = useMutation(api.bankWaktu.useFreeTime);
  const [timerAmount, setTimerAmount] = useState(10);
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [showExpiredMessage, setShowExpiredMessage] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerTotalRef = useRef(0);
  const timerRemainingRef = useRef(0);
  const expiredBannerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sandPercent = Math.min(100, bankMinutes);
  const isDraining = isRunning;

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (expiredBannerTimeoutRef.current) {
        clearTimeout(expiredBannerTimeoutRef.current);
      }
    };
  }, []);

  function clearExpiredBanner() {
    setShowExpiredMessage(false);
    if (expiredBannerTimeoutRef.current) {
      clearTimeout(expiredBannerTimeoutRef.current);
      expiredBannerTimeoutRef.current = null;
    }
  }

  function showExpiredBanner() {
    setShowExpiredMessage(true);
    if (expiredBannerTimeoutRef.current) {
      clearTimeout(expiredBannerTimeoutRef.current);
    }
    expiredBannerTimeoutRef.current = setTimeout(() => {
      setShowExpiredMessage(false);
      expiredBannerTimeoutRef.current = null;
    }, EXPIRED_BANNER_MS);
  }

  async function finishTimer(usedMinutes: number, reason: FinishReason) {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsRunning(false);
    setTimerRemaining(0);
    timerTotalRef.current = 0;
    timerRemainingRef.current = 0;

    if (reason === "expired") {
      triggerTimerAlerts();
      showExpiredBanner();
    }

    if (usedMinutes > 0) {
      await useFreeTime({ minutes: usedMinutes });
    }
  }

  function startTimer() {
    if (timerAmount > bankMinutes) {
      window.alert(
        `Saldo waktu bebas kamu cuma ${bankMinutes} menit. Selesaikan tugas dulu untuk menambah saldo.`,
      );
      return;
    }

    clearExpiredBanner();
    void requestNotificationPermission();

    const totalSeconds = timerAmount * 60;
    timerTotalRef.current = totalSeconds;
    timerRemainingRef.current = totalSeconds;
    setTimerRemaining(totalSeconds);
    setIsRunning(true);

    timerRef.current = setInterval(() => {
      timerRemainingRef.current -= 1;
      setTimerRemaining(timerRemainingRef.current);

      if (timerRemainingRef.current <= 0) {
        void finishTimer(Math.ceil(timerTotalRef.current / 60), "expired");
      }
    }, 1000);
  }

  async function stopTimer() {
    const usedSeconds = timerTotalRef.current - timerRemainingRef.current;
    const usedMinutes = Math.ceil(usedSeconds / 60);
    await finishTimer(usedMinutes, "stopped");
  }

  return (
    <div className="card">
      <h2>Waktu Bebas</h2>
      <div className="balance-row">
        <div>
          <div className="balance-num">{bankMinutes}</div>
          <div className="balance-label">menit tersedia</div>
        </div>
      </div>

      <div className="sandbar-shell">
        <div
          className={`sandbar-fill${isDraining ? " draining" : ""}`}
          style={{ width: `${sandPercent}%` }}
        />
      </div>

      {showExpiredMessage && (
        <div className="timer-expired-banner" role="alert">
          Waktu bebas habis! Saldo sudah dipotong.
        </div>
      )}

      <div className="timer-box">
        <div className={`timer-display${isRunning ? "" : " idle"}`}>
          {formatTimer(timerRemaining)}
        </div>

        {!isRunning ? (
          <div className="row-inline center">
            <select
              value={timerAmount}
              onChange={(event) => setTimerAmount(Number(event.target.value))}
            >
              <option value={5}>5 menit</option>
              <option value={10}>10 menit</option>
              <option value={15}>15 menit</option>
              <option value={30}>30 menit</option>
            </select>
            <button type="button" className="btn-rust" onClick={startTimer}>
              Mulai waktu bebas
            </button>
          </div>
        ) : (
          <div className="row-inline center">
            <button type="button" className="btn-ghost" onClick={() => void stopTimer()}>
              Berhenti &amp; kembalikan sisa
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
