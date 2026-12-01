/**
 * Lightweight Web Audio synthesizer for subtle iOS-friendly tactile chimes.
 * Resumes AudioContext strictly inside user interaction gestures and fails silently
 * when AudioContext is unavailable (e.g., jsdom tests or muted devices).
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  peakGain: number,
  startDelaySec = 0,
  endFrequency?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startDelaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, endFrequency),
        now + durationSec
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio errors on restricted browsers cleanly.
  }
}

export function playTapSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(520, 0.055, 'sine', 0.04, 0, 380);
}

export function playVoteSound(enabled: boolean, isMajority: boolean): void {
  if (!enabled) return;
  if (isMajority) {
    playTone(440, 0.14, 'triangle', 0.05, 0);
    playTone(554.37, 0.16, 'triangle', 0.045, 0.055);
    playTone(659.25, 0.22, 'sine', 0.04, 0.11);
  } else {
    playTone(392, 0.14, 'triangle', 0.05, 0);
    playTone(493.88, 0.2, 'sine', 0.045, 0.065);
  }
}

export function playNextSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(320, 0.09, 'sine', 0.035, 0, 560);
}
