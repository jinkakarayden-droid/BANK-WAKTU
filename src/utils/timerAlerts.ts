import {
  canScheduleNotifications,
  showTimerStartedNotification as showStartedViaServiceWorker,
} from "./scheduledNotification";
import { playTimerDoneSound } from "./sounds";

const base = import.meta.env.BASE_URL;
const TIMER_DONE_TAG = "bank-waktu-timer-done";

export function isNotificationSupported(): boolean {
  return typeof Notification !== "undefined";
}

export function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function isStandalonePwa(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

export function getNotificationBlockedReason(): string | null {
  if (!isNotificationSupported()) {
    if (isIos() && !isStandalonePwa()) {
      return "ios-pwa-required";
    }
    return "unsupported";
  }

  if (Notification.permission === "denied") {
    return "denied";
  }

  return null;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof Notification === "undefined") {
    return "unsupported";
  }

  if (Notification.permission === "default") {
    return Notification.requestPermission();
  }

  return Notification.permission;
}

export async function showTimerStartedNotification(): Promise<void> {
  await showStartedViaServiceWorker();
}

function vibrateOnExpiry(): void {
  navigator.vibrate?.([200, 100, 200]);
}

export function showTimerDoneNotification(): void {
  if (typeof Notification === "undefined") {
    return;
  }

  if (Notification.permission !== "granted") {
    return;
  }

  const shouldShowNow =
    document.hidden || !canScheduleNotifications();

  if (!shouldShowNow) {
    return;
  }

  new Notification("Waktu bebas habis!", {
    body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
    icon: `${base}favicon.png`,
    tag: TIMER_DONE_TAG,
    renotify: true,
    requireInteraction: true,
  } as NotificationOptions);
}

export function triggerTimerAlerts(): void {
  vibrateOnExpiry();
  playTimerDoneSound();
  showTimerDoneNotification();
}
