const TIMER_STARTED_TAG = "bank-waktu-timer-started";
const TIMER_DONE_TAG = "bank-waktu-timer-done";

const base = import.meta.env.BASE_URL;
const NOTIFICATION_ICON = `${base}favicon.png`;

function supportsScheduledNotifications(): boolean {
  return "showTrigger" in Notification.prototype;
}

async function getRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) {
    return null;
  }

  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), 10000);
      }),
    ]);
  } catch {
    return null;
  }
}

async function cancelNotificationsByTag(
  registration: ServiceWorkerRegistration,
  tag: string,
): Promise<void> {
  try {
    const notifications = await registration.getNotifications({ tag });
    for (const notification of notifications) {
      notification.close();
    }
  } catch {
    // Cancellation failed — fail silently.
  }
}

export function canScheduleNotifications(): boolean {
  return supportsScheduledNotifications() && "serviceWorker" in navigator;
}

export async function showTimerStartedNotification(): Promise<void> {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }

  const options = {
    body: "Waktu bebas anda sedang berjalan.",
    icon: NOTIFICATION_ICON,
    tag: TIMER_STARTED_TAG,
    renotify: true,
  } as NotificationOptions;

  try {
    const registration = await getRegistration();
    if (registration) {
      await cancelNotificationsByTag(registration, TIMER_STARTED_TAG);
      await registration.showNotification("Waktu bebas berjalan", options);
      return;
    }

    new Notification("Waktu bebas berjalan", options);
  } catch {
    // Showing failed — fail silently.
  }
}

export async function scheduleTimerDoneNotification(endsAt: number): Promise<void> {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }

  if (!supportsScheduledNotifications() || endsAt <= Date.now() + 1000) {
    return;
  }

  const registration = await getRegistration();
  if (!registration) {
    return;
  }

  await cancelNotificationsByTag(registration, TIMER_DONE_TAG);

  const options = {
    body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
    icon: NOTIFICATION_ICON,
    tag: TIMER_DONE_TAG,
    renotify: true,
    requireInteraction: true,
    showTrigger: new TimestampTrigger(endsAt),
  } as NotificationOptions;

  try {
    await registration.showNotification("Waktu bebas habis!", options);
  } catch {
    // Scheduling failed — page-level fallback will handle alerts.
  }
}

export async function cancelTimerNotifications(): Promise<void> {
  const registration = await getRegistration();
  if (!registration) {
    return;
  }

  await cancelNotificationsByTag(registration, TIMER_STARTED_TAG);
  await cancelNotificationsByTag(registration, TIMER_DONE_TAG);
}
