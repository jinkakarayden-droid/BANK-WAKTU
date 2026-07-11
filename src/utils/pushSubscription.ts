type PushSubscriptionPayload = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

type SavePushSubscriptionFn = (args: {
  subscription: PushSubscriptionPayload;
}) => Promise<unknown>;

export type PushRegistrationResult =
  | { ok: true }
  | { ok: false; reason: string };

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length) as Uint8Array<ArrayBuffer>;

  for (let index = 0; index < rawData.length; index += 1) {
    outputArray[index] = rawData.charCodeAt(index);
  }

  return outputArray;
}

function subscriptionToJson(subscription: PushSubscription): PushSubscriptionPayload | null {
  const json = subscription.toJSON();
  const keys = json.keys;

  if (!json.endpoint || !keys?.p256dh || !keys.auth) {
    return null;
  }

  return {
    endpoint: json.endpoint,
    keys: {
      p256dh: keys.p256dh,
      auth: keys.auth,
    },
  };
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    typeof Notification !== "undefined"
  );
}

export async function registerPushSubscription(
  savePushSubscription: SavePushSubscriptionFn,
): Promise<PushRegistrationResult> {
  const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

  if (!isWebPushSupported()) {
    return { ok: false, reason: "Perangkat ini tidak mendukung push notification." };
  }

  if (!vapidPublicKey) {
    return { ok: false, reason: "Konfigurasi push belum tersedia di build ini." };
  }

  if (Notification.permission !== "granted") {
    return { ok: false, reason: "Izin notifikasi belum diberikan." };
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    if (!registration.pushManager) {
      return {
        ok: false,
        reason: "Push belum aktif. Pastikan app dibuka dari ikon Layar Utama (PWA).",
      };
    }

    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
    }

    const payload = subscriptionToJson(subscription);
    if (!payload) {
      return { ok: false, reason: "Gagal membaca data langganan push." };
    }

    await savePushSubscription({ subscription: payload });
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mendaftarkan push notification.";
    return { ok: false, reason: message };
  }
}
