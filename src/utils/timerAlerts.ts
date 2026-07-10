import { playTimerDoneSound } from "./sounds";

export async function requestNotificationPermission(): Promise<void> {
  if (typeof Notification === "undefined") {
    return;
  }

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

export function showTimerDoneNotification(): void {
  if (typeof Notification === "undefined") {
    return;
  }

  if (Notification.permission !== "granted") {
    return;
  }

  if (!document.hidden) {
    return;
  }

  new Notification("Waktu bebas habis!", {
    body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
    icon: "/favicon.svg",
  });
}

export function triggerTimerAlerts(): void {
  playTimerDoneSound();
  showTimerDoneNotification();
}
