import { useEffect, useState } from 'react'
import {
  Eye,
  Fingerprint,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react'
import type { GameSettings, Player, RoundState } from '../types/game'
import { sfx } from '../utils/sound'

interface RevealPhaseProps {
  round: RoundState
  players: Player[]
  settings: GameSettings
  onNextPlayer: () => void
  onAbort: () => void
}

export function RevealPhase({
  round,
  players,
  settings,
  onNextPlayer,
  onAbort,
}: RevealPhaseProps) {
  const [isHolding, setIsHolding] = useState(false)
  const [hasPeeked, setHasPeeked] = useState(false)

  const currentPlayerId = round.revealOrder[round.currentRevealIndex]
  const currentPlayer = players.find((p) => p.id === currentPlayerId)
  const assignment = round.assignments[currentPlayerId]
  const isLastPlayer = round.currentRevealIndex >= round.revealOrder.length - 1
  const nextPlayerId = !isLastPlayer
    ? round.revealOrder[round.currentRevealIndex + 1]
    : null
  const nextPlayer = nextPlayerId
    ? players.find((p) => p.id === nextPlayerId)
    : null
  const nextAssignment = nextPlayerId ? round.assignments[nextPlayerId] : null

  useEffect(() => {
    setIsHolding(false)
    setHasPeeked(false)
  }, [round.currentRevealIndex, round.roundNumber])

  if (!currentPlayer || !assignment) return null

  const isClassicImposter =
    assignment.isImposter && assignment.displayWord === null

  const startHold = (e: React.PointerEvent) => {
    e.preventDefault()
    if (!isHolding) {
      setIsHolding(true)
      if (!hasPeeked) {
        // Always play the exact same neutral reveal sound so nobody can tell by ear!
        sfx.revealCrew(settings.soundEnabled)
        setHasPeeked(true)
      }
    }
  }

  const endHold = () => {
    setIsHolding(false)
  }

  const progress =
    ((round.currentRevealIndex + 1) / round.revealOrder.length) * 100

  return (
    <div className="animate-slide-up mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-lg flex-col justify-between py-4">
      {/* Top Bar */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
              Runde #{round.roundNumber}
            </span>
            <span className="text-xs font-medium text-slate-400">
              Spieler {round.currentRevealIndex + 1} von{' '}
              {round.revealOrder.length}
            </span>
          </div>
          <button
            onClick={onAbort}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            title="Zur Lobby abbrechen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Center Player Callout & Card */}
      <div className="my-6 flex flex-1 flex-col items-center justify-center">
        <p className="mb-2 text-xs font-semibold tracking-widest text-slate-400 uppercase">
          Gib das Gerät an
        </p>

        <div className="mb-6 flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full text-base font-extrabold text-white shadow-lg ring-2 ring-white/20"
            style={{ backgroundColor: currentPlayer.color }}
          >
            {currentPlayer.name.slice(0, 2).toUpperCase()}
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {currentPlayer.name}
          </h1>
        </div>

        {/* Interactive Hold-to-Reveal 3D Card */}
        <div
          className="perspective-1200 w-full max-w-sm cursor-pointer select-none touch-none"
          onPointerDown={startHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div
            className={`preserve-3d relative h-[400px] w-full transition-transform duration-300 ease-out sm:h-[430px] ${
              isHolding ? 'rotate-y-180 scale-[1.01]' : 'hover:scale-[1.01]'
            }`}
          >
            {/* FRONT FACE (Hidden / Shield with Per-Player Random AI Party Portrait) */}
            <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[2rem] border border-white/20 bg-[#0e1126] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]">
              <img
                key={assignment.coverImage}
                src={assignment.coverImage}
                alt="Karten-Cover"
                draggable={false}
                className="pointer-events-none h-full w-full object-cover object-top select-none"
              />
              {nextAssignment && (
                <img
                  src={nextAssignment.coverImage}
                  alt=""
                  aria-hidden="true"
                  className="hidden"
                />
              )}

              {/* Subtle top vignette + strong bottom gradient for readable CTA */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070812] via-[#070812]/40 via-45% to-black/20" />
              <div className="pointer-events-none absolute inset-2.5 rounded-[1.55rem] border border-white/15" />

              {hasPeeked && (
                <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-black/65 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Angesehen
                </div>
              )}

              {/* Bottom Hold-to-Reveal Overlay */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-6 pt-10 text-center">
                <div className="relative mb-3 flex h-14 w-14 items-center justify-center">
                  <span className="absolute inset-0 animate-ping rounded-full bg-fuchsia-500/35" />
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-black/55 backdrop-blur-md">
                    <Fingerprint className="h-7 w-7 text-fuchsia-300" />
                  </span>
                </div>

                <h2 className="font-display text-xl font-extrabold text-white drop-shadow">
                  Gedrückt halten
                </h2>
                <p className="mt-1 max-w-[250px] text-xs font-medium text-slate-200/90 drop-shadow">
                  Halten zum Aufdecken · Beim Loslassen sofort wieder versteckt
                </p>
              </div>
            </div>

            {/* BACK FACE (Revealed Secret) */}
            <div
              className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border p-7 text-center shadow-2xl ${
                isClassicImposter
                  ? 'border-rose-400/50 bg-gradient-to-b from-[#330b1c] via-[#1c0815] to-[#110612] shadow-[0_0_60px_-10px_rgba(244,63,94,0.6)]'
                  : 'border-cyan-400/50 bg-gradient-to-b from-[#0b2a3b] via-[#0a1829] to-[#08101f] shadow-[0_0_60px_-10px_rgba(6,182,212,0.5)]'
              }`}
            >
              {isClassicImposter ? (
                <>
                  <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 ring-1 ring-rose-400/40">
                    <ShieldAlert className="h-9 w-9" />
                  </div>
                  <span className="rounded-full bg-rose-500/25 px-3 py-1 text-xs font-extrabold tracking-widest text-rose-200 uppercase">
                    Geheime Rolle
                  </span>
                  <h2 className="font-display mt-3 bg-gradient-to-r from-rose-300 via-fuchsia-200 to-rose-300 bg-clip-text text-4xl font-black tracking-tight text-transparent">
                    IMPOSTER
                  </h2>

                  {assignment.showCategory && (
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-slate-100">
                      <span>{round.categoryEmoji}</span>
                      <span>Kategorie: {round.categoryName}</span>
                    </div>
                  )}

                  {assignment.hintWord ? (
                    <div className="mt-4 w-full rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3">
                      <div className="flex items-center justify-center gap-1 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        Dein Hint-Wort
                      </div>
                      <div className="font-display mt-1 text-2xl font-extrabold text-amber-100">
                        {assignment.hintWord}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-5 max-w-[240px] text-sm text-rose-200/80">
                      Du kennst das Geheimwort nicht. Hör genau zu und bluffe
                      dich unauffällig durch!
                    </p>
                  )}
                </>
              ) : (
                <>
                  {assignment.showCategory && (
                    <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-cyan-400/15 px-3.5 py-1 text-xs font-semibold text-cyan-100">
                      <span>{round.categoryEmoji}</span>
                      <span>{round.categoryName}</span>
                    </div>
                  )}

                  <span className="flex items-center gap-1.5 text-xs font-bold tracking-widest text-cyan-300/90 uppercase">
                    <Eye className="h-3.5 w-3.5" />
                    Dein geheimes Wort
                  </span>

                  <h2 className="font-display mt-3 break-words text-4xl font-black tracking-tight text-white">
                    {assignment.displayWord}
                  </h2>

                  <p className="mt-5 max-w-[240px] text-sm text-cyan-100/75">
                    {settings.gameMode === 'undercover'
                      ? 'Gib einen cleveren Hinweis – bist du Crew oder heimlich Undercover?'
                      : 'Gib einen cleveren Hinweis, ohne das Wort dem Imposter zu verraten!'}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          {isHolding
            ? 'Loslassen, um die Karte wieder zu verbergen'
            : 'Anti-Spick-Schutz: Karte bleibt nur beim Halten sichtbar'}
        </p>
      </div>

      {/* Bottom Action */}
      <div>
        <button
          type="button"
          disabled={!hasPeeked || isHolding}
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onNextPlayer()
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold transition ${
            hasPeeked && !isHolding
              ? 'bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 text-white shadow-lg shadow-fuchsia-500/25 active:scale-[0.98]'
              : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
          }`}
        >
          {isLastPlayer ? (
            <>
              Alle bereit · Diskussion starten
              <ArrowRight className="h-5 w-5" />
            </>
          ) : (
            <>
              Weitergeben an {nextPlayer?.name}
              <ArrowRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </div>
  )
}
