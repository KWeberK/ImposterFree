let audioCtx: AudioContext | null = null

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (AudioCtx) {
      audioCtx = new AudioCtx()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
) {
  const ctx = getContext()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export function vibrate(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {
      // ignore unsupported devices
    }
  }
}

export const sfx = {
  tap(enabled: boolean) {
    if (!enabled) return
    playTone(520, 0.06, 'triangle', 0.05)
  },
  revealCrew(enabled: boolean) {
    vibrate(25)
    if (!enabled) return
    playTone(440, 0.14, 'sine', 0.07, 0)
    playTone(660, 0.18, 'sine', 0.07, 0.07)
  },
  revealImposter(enabled: boolean) {
    vibrate([35, 40, 50])
    if (!enabled) return
    playTone(220, 0.22, 'sawtooth', 0.05, 0)
    playTone(185, 0.28, 'sawtooth', 0.06, 0.1)
  },
  timerEnd(enabled: boolean) {
    vibrate([100, 60, 100, 60, 200])
    if (!enabled) return
    playTone(880, 0.16, 'square', 0.06, 0)
    playTone(880, 0.16, 'square', 0.06, 0.22)
    playTone(1046, 0.35, 'square', 0.07, 0.44)
  },
  victory(enabled: boolean) {
    vibrate([40, 30, 80])
    if (!enabled) return
    playTone(523.25, 0.16, 'triangle', 0.08, 0)
    playTone(659.25, 0.16, 'triangle', 0.08, 0.1)
    playTone(783.99, 0.2, 'triangle', 0.08, 0.2)
    playTone(1046.5, 0.38, 'triangle', 0.09, 0.32)
  },
}
