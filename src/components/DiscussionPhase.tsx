import { useEffect, useRef, useState } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Vote,
  Eye,
  Sparkles,
  Megaphone,
  X,
} from 'lucide-react'
import type { GameSettings, Player, RoundState } from '../types/game'
import { getImposterIds } from '../utils/gameEngine'
import { sfx } from '../utils/sound'

interface DiscussionPhaseProps {
  round: RoundState
  players: Player[]
  settings: GameSettings
  onGoToVoting: () => void
  onDirectReveal: () => void
  onAbort: () => void
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function DiscussionPhase({
  round,
  players,
  settings,
  onGoToVoting,
  onDirectReveal,
  onAbort,
}: DiscussionPhaseProps) {
  const [secondsLeft, setSecondsLeft] = useState(settings.timerSeconds)
  const [totalSeconds, setTotalSeconds] = useState(settings.timerSeconds)
  const [running, setRunning] = useState(settings.timerEnabled)
  const alarmPlayedRef = useRef(false)

  const starter = players.find((p) => p.id === round.starterPlayerId)
  const imposterCount = getImposterIds(round).length

  useEffect(() => {
    if (!settings.timerEnabled || !running) return
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!alarmPlayedRef.current) {
            alarmPlayedRef.current = true
            sfx.timerEnd(settings.soundEnabled)
          }
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running, settings.timerEnabled, settings.soundEnabled])

  const progressRatio =
    totalSeconds > 0 ? Math.max(0, Math.min(1, secondsLeft / totalSeconds)) : 0
  const circumference = 2 * Math.PI * 82
  const dashOffset = circumference * (1 - progressRatio)
  const isUrgent = settings.timerEnabled && secondsLeft > 0 && secondsLeft <= 15
  const isExpired = settings.timerEnabled && secondsLeft === 0

  return (
    <div className="animate-slide-up mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-lg flex-col justify-between py-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
            Runde #{round.roundNumber}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
            {round.categoryEmoji} {round.categoryName}
          </span>
        </div>
        <button
          onClick={onAbort}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          title="Zur Lobby"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Content */}
      <div className="my-5 space-y-5">
        {/* Starter Player Spotlight */}
        <div className="glass-panel relative overflow-hidden rounded-3xl p-5 text-center">
          <div className="pointer-events-none absolute -top-12 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full bg-fuchsia-500/20 blur-2xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/20 px-3 py-1 text-[11px] font-bold tracking-wider text-fuchsia-200 uppercase">
              <Megaphone className="h-3.5 w-3.5" />
              Erster Hinweis
            </span>

            {starter && (
              <div className="mt-3 flex flex-col items-center">
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-extrabold text-white shadow-lg ring-4 ring-white/10"
                  style={{ backgroundColor: starter.color }}
                >
                  {starter.name.slice(0, 2).toUpperCase()}
                </span>
                <h2 className="font-display mt-2.5 text-2xl font-extrabold text-white">
                  {starter.name} fängt an!
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Reihum nennt jeder einen Begriff zum Geheimwort – dann wird
                  diskutiert.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Circular Countdown Timer */}
        {settings.timerEnabled ? (
          <div className="glass-panel flex flex-col items-center rounded-3xl p-6">
            <div className="relative flex h-48 w-48 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 184 184">
                <circle
                  cx="92"
                  cy="92"
                  r="82"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="10"
                />
                <circle
                  cx="92"
                  cy="92"
                  r="82"
                  fill="none"
                  stroke={
                    isExpired
                      ? '#f43f5e'
                      : isUrgent
                        ? '#fb7185'
                        : 'url(#timerGrad)'
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700 ease-linear"
                />
                <defs>
                  <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#d946ef" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`font-display text-5xl font-black tabular-nums ${
                    isExpired
                      ? 'animate-pulse text-rose-400'
                      : isUrgent
                        ? 'text-rose-300'
                        : 'text-white'
                  }`}
                >
                  {formatClock(secondsLeft)}
                </span>
                <span className="mt-1 text-xs font-semibold text-slate-400">
                  {isExpired
                    ? 'Zeit abgelaufen!'
                    : running
                      ? 'Diskussion läuft'
                      : 'Pausiert'}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  if (secondsLeft === 0) {
                    alarmPlayedRef.current = false
                    setSecondsLeft(settings.timerSeconds)
                    setTotalSeconds(settings.timerSeconds)
                    setRunning(true)
                  } else {
                    setRunning((r) => !r)
                  }
                }}
                className="flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {secondsLeft === 0 ? 'Neu starten' : 'Weiter'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  alarmPlayedRef.current = false
                  setSecondsLeft((s) => s + 30)
                  setTotalSeconds((t) => Math.max(t, secondsLeft + 30))
                }}
                className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
              >
                <Plus className="h-3.5 w-3.5" />
                30s
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  alarmPlayedRef.current = false
                  setSecondsLeft(settings.timerSeconds)
                  setTotalSeconds(settings.timerSeconds)
                  setRunning(false)
                }}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
                title="Timer zurücksetzen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="glass-panel rounded-3xl p-6 text-center">
            <div className="text-3xl">🗣️</div>
            <h3 className="font-display mt-2 text-lg font-bold text-white">
              Kein Zeitlimit aktiv
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Nehmt euch so viel Zeit wie ihr wollt für Hinweise und Diskussion.
            </p>
          </div>
        )}

        {/* Active Round Info Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            Imposter:{' '}
            <strong className="text-rose-300">
              {settings.chaosMode ? 'Chaos (?)' : imposterCount}
            </strong>
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
            Modus:{' '}
            <strong className="text-cyan-300">
              {settings.gameMode === 'undercover' ? 'Undercover' : 'Klassisch'}
            </strong>
          </span>
          {settings.gameMode === 'classic' && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Hint:{' '}
              <strong className="text-amber-200">
                {settings.hintMode === 'hint'
                  ? 'Wort an'
                  : settings.hintMode === 'category'
                    ? 'Nur Kategorie'
                    : 'Aus'}
              </strong>
            </span>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onGoToVoting()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-500 py-4 text-base font-bold text-white shadow-lg shadow-rose-500/25 transition active:scale-[0.98]"
        >
          <Vote className="h-5 w-5" />
          Zur Abstimmung
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onDirectReveal()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Eye className="h-4 w-4" />
          Direkt auflösen (ohne Abstimmung)
        </button>
      </div>
    </div>
  )
}
