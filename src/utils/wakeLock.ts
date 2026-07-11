let wakeLock: WakeLockSentinel | null = null;

export async function acquireWakeLock(): Promise<void> {
  if (!("wakeLock" in navigator)) {
    return;
  }

  try {
    if (wakeLock && !wakeLock.released) {
      return;
    }
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => {
      wakeLock = null;
    });
  } catch {
    // Permission denied or not supported — fail silently.
  }
}

export async function releaseWakeLock(): Promise<void> {
  if (!wakeLock) {
    return;
  }

  try {
    await wakeLock.release();
  } catch {
    // Already released — fail silently.
  } finally {
    wakeLock = null;
  }
}

export function isWakeLockActive(): boolean {
  return wakeLock !== null && !wakeLock.released;
}
