const STORAGE_KEY = "bank-waktu-active-timer";

export type StoredTimer = {
  endsAt: number;
  totalSeconds: number;
  timerAmount: number;
};

export function saveTimer(timer: StoredTimer): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timer));
  } catch {
    // Storage unavailable — fail silently.
  }
}

export function loadTimer(): StoredTimer | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as StoredTimer;
    if (
      typeof parsed.endsAt !== "number" ||
      typeof parsed.totalSeconds !== "number" ||
      typeof parsed.timerAmount !== "number"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearTimer(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable — fail silently.
  }
}
