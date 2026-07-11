import { useMutation } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { useWallClockTimer } from "../../hooks/useWallClockTimer";
import { formatTimer } from "../../utils/format";
import {
  cancelTimerNotifications,
  scheduleTimerDoneNotification,
} from "../../utils/scheduledNotification";
import { prepareAudio } from "../../utils/sounds";
import {
  getNotificationBlockedReason,
  isIos,
  isStandalonePwa,
  requestNotificationPermission,
  showTimerStartedNotification,
  triggerTimerAlerts,
} from "../../utils/timerAlerts";
import { acquireWakeLock, releaseWakeLock } from "../../utils/wakeLock";
import { registerPushSubscription } from "../../utils/pushSubscription";
import { canScheduleNotifications } from "../../utils/scheduledNotification";

type FreeTimeCardProps = {
  bankMinutes: number;
};

const EXPIRED_BANNER_MS = 5000;

export function FreeTimeCard({ bankMinutes }: FreeTimeCardProps) {
  const deductFreeTime = useMutation(api.bankWaktu.useFreeTime);
  const savePushSubscription = useMutation(api.timerPush.savePushSubscription);
  const scheduleTimerExpiryPush = useMutation(api.timerPush.scheduleTimerExpiryPush);
  const cancelTimerExpiryPush = useMutation(api.timerPush.cancelTimerExpiryPush);
  const [pushHint, setPushHint] = useState<string | null>(null);
  const [showExpiredMessage, setShowExpiredMessage] = useState(false);
  const expiredBannerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearExpiredBanner = useCallback(() => {
    setShowExpiredMessage(false);
    if (expiredBannerTimeoutRef.current) {
      clearTimeout(expiredBannerTimeoutRef.current);
      expiredBannerTimeoutRef.current = null;
    }
  }, []);

  const showExpiredBanner = useCallback(() => {
    setShowExpiredMessage(true);
    if (expiredBannerTimeoutRef.current) {
      clearTimeout(expiredBannerTimeoutRef.current);
    }
    expiredBannerTimeoutRef.current = setTimeout(() => {
      setShowExpiredMessage(false);
      expiredBannerTimeoutRef.current = null;
    }, EXPIRED_BANNER_MS);
  }, []);

  const handleFinish = useCallback(
    async (usedMinutes: number, reason: "expired" | "stopped") => {
      await releaseWakeLock();
      await cancelTimerNotifications();
      await cancelTimerExpiryPush();

      if (reason === "expired") {
        triggerTimerAlerts();
        showExpiredBanner();
      }

      if (usedMinutes > 0) {
        await deductFreeTime({ minutes: usedMinutes });
      }
    },
    [showExpiredBanner, deductFreeTime, cancelTimerExpiryPush],
  );

  const {
    timerAmount,
    setTimerAmount,
    timerRemaining,
    isRunning,
    startTimer: startWallClockTimer,
    stopTimer,
  } = useWallClockTimer({ onFinish: handleFinish });

  const sandPercent = Math.min(100, bankMinutes);
  const isDraining = isRunning;
  const notificationBlockedReason = getNotificationBlockedReason();

  useEffect(() => {
    return () => {
      if (expiredBannerTimeoutRef.current) {
        clearTimeout(expiredBannerTimeoutRef.current);
      }
      void releaseWakeLock();
    };
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (isRunning && document.visibilityState === "visible") {
        void acquireWakeLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isRunning]);

  async function startTimer() {
    if (timerAmount > bankMinutes) {
      window.alert(
        `Saldo waktu bebas kamu cuma ${bankMinutes} menit. Selesaikan tugas dulu untuk menambah saldo.`,
      );
      return;
    }

    clearExpiredBanner();
    setPushHint(null);
    const permission = await requestNotificationPermission();
    await prepareAudio();
    await acquireWakeLock();

    startWallClockTimer({ timerAmount });

    const totalSeconds = timerAmount * 60;
    const endsAt = Date.now() + totalSeconds * 1000;
    await showTimerStartedNotification();

    if (permission === "granted") {
      const pushResult = await registerPushSubscription(savePushSubscription);
      if (pushResult.ok) {
        await scheduleTimerExpiryPush({ endsAt });
        setPushHint("Notifikasi habis dijadwalkan — akan muncul meski app di background.");
      } else if (canScheduleNotifications()) {
        await scheduleTimerDoneNotification(endsAt);
        setPushHint(null);
      } else {
        setPushHint(
          `Push background belum aktif: ${pushResult.reason} Notifikasi habis hanya saat app dibuka kembali.`,
        );
      }
    }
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

      {!isRunning && notificationBlockedReason === "ios-pwa-required" && (
        <div className="notification-hint" role="note">
          Untuk notifikasi di iPhone, tambahkan Bank Waktu ke Layar Utama (Share
          → Add to Home Screen), lalu buka dari ikon tersebut.
        </div>
      )}

      {!isRunning && notificationBlockedReason === "denied" && (
        <div className="notification-hint warning" role="note">
          Notifikasi diblokir. Aktifkan di pengaturan browser agar kamu dapat
          peringatan saat waktu habis.
        </div>
      )}

      {!isRunning &&
        notificationBlockedReason === null &&
        !isIos() &&
        typeof Notification !== "undefined" &&
        Notification.permission === "default" && (
          <div className="notification-hint" role="note">
            Izinkan notifikasi agar kamu dapat peringatan saat waktu habis,
            meski tab tidak aktif.
          </div>
        )}

      {!isRunning &&
        isIos() &&
        isStandalonePwa() &&
        typeof Notification !== "undefined" &&
        Notification.permission === "default" && (
          <div className="notification-hint" role="note">
            Izinkan notifikasi agar kamu dapat peringatan saat waktu habis,
            termasuk saat aplikasi di background.
          </div>
        )}

      {pushHint && (
        <div className="notification-hint" role="note">
          {pushHint}
        </div>
      )}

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
            <button type="button" className="btn-rust" onClick={() => void startTimer()}>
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
