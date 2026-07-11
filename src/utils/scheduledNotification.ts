const TIMER_NOTIFICATION_TAG = "bank-waktu-timer";

const base = import.meta.env.BASE_URL;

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

export function canScheduleNotifications(): boolean {
  return supportsScheduledNotifications() && "serviceWorker" in navigator;
}

export async function scheduleTimerNotification(endsAt: number): Promise<void> {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }

  const registration = await getRegistration();
  if (!registration) {
    return;
  }

  await cancelTimerNotification();

  const options = {
    body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
    icon: `${base}favicon.svg`,
    tag: TIMER_NOTIFICATION_TAG,
    renotify: true,
    requireInteraction: true,
    ...(supportsScheduledNotifications()
      ? { showTrigger: new TimestampTrigger(endsAt) }
      : {}),
  } as NotificationOptions;

  try {
    await registration.showNotification("Waktu bebas habis!", options);
  } catch {
    // Scheduling failed — page-level fallback will handle alerts.
  }
}

export async function cancelTimerNotification(): Promise<void> {
  const registration = await getRegistration();
  if (!registration) {
    return;
  }

  try {
    const notifications = await registration.getNotifications({
      tag: TIMER_NOTIFICATION_TAG,
    });
    for (const notification of notifications) {
      notification.close();
    }
  } catch {
    // Cancellation failed — fail silently.
  }
}
