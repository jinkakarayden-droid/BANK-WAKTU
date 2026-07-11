const base = import.meta.env.BASE_URL;

const SOUND_FILES = {
  taskComplete: [
    `${base}sounds/task-complete.mp3`,
    `${base}sounds/task-complete.wav`,
    `${base}sounds/task-complete.ogg`,
  ],
  timerDone: [
    `${base}sounds/timer-done.mp3`,
    `${base}sounds/timer-done.wav`,
    `${base}sounds/timer-done.ogg`,
  ],
} as const;

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!sharedAudioContext) {
      sharedAudioContext = new AudioContext();
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

export async function prepareAudio(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  if (ctx.state === "suspended") {
    await ctx.resume();
  }

  const buffer = ctx.createBuffer(1, 1, 22050);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start(0);
}

function playBeepFallback(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) {
      return;
    }

    void ctx.resume().then(() => {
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
    });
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
