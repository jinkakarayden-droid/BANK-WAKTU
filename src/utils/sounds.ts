const SOUND_FILES = {
  taskComplete: [
    "/sounds/task-complete.mp3",
    "/sounds/task-complete.wav",
    "/sounds/task-complete.ogg",
  ],
  timerDone: [
    "/sounds/timer-done.mp3",
    "/sounds/timer-done.wav",
    "/sounds/timer-done.ogg",
  ],
} as const;

function playBeepFallback(): void {
  try {
    const ctx = new AudioContext();
    const playTone = (frequency: number, start: number, duration: number) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
      oscillator.start(start);
      oscillator.stop(start + duration);
    };

    const now = ctx.currentTime;
    playTone(880, now, 0.15);
    playTone(880, now + 0.2, 0.15);
    playTone(880, now + 0.4, 0.3);
  } catch {
    // Audio unavailable — fail silently.
  }
}

function playSound(urls: readonly string[], index = 0): void {
  if (index >= urls.length) {
    playBeepFallback();
    return;
  }

  const audio = new Audio(urls[index]);
  void audio.play().catch(() => {
    playSound(urls, index + 1);
  });
}

export function playTaskCompleteSound(): void {
  playSound(SOUND_FILES.taskComplete);
}

export function playTimerDoneSound(): void {
  playSound(SOUND_FILES.timerDone);
}
