import { useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import {
  Trophy,
  RotateCw,
  Home,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
} from 'lucide-react'
import type { GameSettings, Player, RoundState } from '../types/game'
import { getImposterIds } from '../utils/gameEngine'
import { sfx } from '../utils/sound'

interface ResultPhaseProps {
  round: RoundState
  players: Player[]
  settings: GameSettings
  scoreDeltas: Record<string, number>
  awaitingLastChance: boolean
  onResolveLastChance: (guessedCorrectly: boolean) => void
  onNextRound: () => void
  onBackToLobby: () => void
}

export function ResultPhase({
  round,
  players,
  settings,
  scoreDeltas,
  awaitingLastChance,
  onResolveLastChance,
  onNextRound,
  onBackToLobby,
}: ResultPhaseProps) {
  const [peekSecret, setPeekSecret] = useState(false)
  const celebratedRef = useRef(false)

  const imposterIds = getImposterIds(round)
  const imposters = players.filter((p) => imposterIds.includes(p.id))
  const accusedPlayers = players.filter((p) =>
    round.eliminatedPlayerIds.includes(p.id)
  )

  useEffect(() => {
    if (!awaitingLastChance && !celebratedRef.current) {
      celebratedRef.current = true
      sfx.victory(settings.soundEnabled)
      const colors =
        round.winner === 'imposter'
          ? ['#f43f5e', '#d946ef', '#f59e0b']
          : ['#06b6d4', '#10b981', '#a855f7']
      confetti({
        particleCount: 80,
        spread: 75,
        origin: { y: 0.65 },
        colors,
      })
    }
  }, [awaitingLastChance, round.winner, settings.soundEnabled])

  // STEP A: Last Chance Flow (Caught imposter gets 1 verbal guess)
  if (awaitingLastChance) {
    return (
      <div className="animate-slide-up mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-lg flex-col justify-between py-4">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-extrabold tracking-wider text-amber-200 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Letzte Chance!
          </span>
          <h1 className="font-display mt-3 text-3xl font-black text-white">
            Imposter enttarnt!
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Die Crew hat richtig getippt – aber der Imposter darf jetzt noch{' '}
            <strong>einmal das geheime Wort raten</strong>, um den Sieg zu
            stehlen!
          </p>
        </div>

        <div className="glass-panel my-6 space-y-5 rounded-3xl p-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {imposters.map((imp) => (
              <div
                key={imp.id}
                className="flex items-center gap-2.5 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-2.5"
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: imp.color }}
                >
                  {imp.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="text-left">
                  <div className="text-sm font-bold text-white">{imp.name}</div>
                  <div className="text-[11px] font-semibold text-rose-300">
                    IMPOSTER
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
            <div className="text-xs font-semibold text-slate-400">
              Geheimwort (für die Crew zum Abgleichen)
            </div>
            {peekSecret ? (
              <div className="font-display mt-2 text-2xl font-black text-cyan-200">
                {round.secretWord}
              </div>
            ) : (
              <div className="mt-2 text-sm text-slate-500 select-none">
                ••••••••••
              </div>
            )}
            <button
              type="button"
              onClick={() => setPeekSecret((v) => !v)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/20"
            >
              {peekSecret ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Wieder verbergen
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Geheimwort prüfen
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Hat {imposters.map((i) => i.name).join(' / ')} das Wort richtig
            erraten?
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onResolveLastChance(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-500 py-4 text-base font-bold text-white shadow-lg shadow-rose-500/25 transition active:scale-[0.98]"
          >
            <CheckCircle2 className="h-5 w-5" />
            Ja, erraten! → Imposter stiehlt Sieg
          </button>
          <button
            type="button"
            onClick={() => onResolveLastChance(false)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-4 text-base font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition active:scale-[0.98]"
          >
            <XCircle className="h-5 w-5" />
            Nein, daneben! → Crew gewinnt
          </button>
        </div>
      </div>
    )
  }

  // STEP B: Final Result & Full Reveal
  const isImposterWin = round.winner === 'imposter'
  const isCrewWin = round.winner === 'crew'
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  let headline = 'AUFLÖSUNG'
  let subtitle = 'So lief diese Runde ab:'
  if (round.specialType === 'all-imposters') {
    headline = 'CHAOS: ALLE WAREN IMPOSTER! 🤯'
    subtitle = 'Niemand kannte das Geheimwort – kompletter Bluff-Wahnsinn!'
  } else if (round.specialType === 'no-imposters') {
    headline = isCrewWin
      ? 'CREW DURCHSCHAUT DAS CHAOS!'
      : 'CHAOS: ES GAB KEINEN IMPOSTER! 😂'
    subtitle = isCrewWin
      ? 'Ihr habt gemerkt, dass alle das gleiche Wort hatten!'
      : 'Ihr habt jemanden verdächtigt, obwohl niemand ein Imposter war!'
  } else if (isImposterWin) {
    headline = round.lastChanceGuessedCorrectly
      ? 'IMPOSTER STIEHLT DEN SIEG! 🔥'
      : 'IMPOSTER GEWINNT! 🕵️'
    subtitle = round.lastChanceGuessedCorrectly
      ? 'Enttarnt, aber das Geheimwort in letzter Sekunde erraten!'
      : accusedPlayers.length > 0
        ? `${accusedPlayers.map((p) => p.name).join(', ')} wurde unschuldig rausgewählt.`
        : 'Der Imposter konnte sich perfekt tarnen!'
  } else if (isCrewWin) {
    headline = 'CREW GEWINNT! 🎉'
    subtitle = 'Starke Hinweise – der Imposter ist aufgeflogen!'
  }

  return (
    <div className="animate-slide-up mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-lg flex-col justify-between py-4">
      <div className="space-y-4">
        {/* Winner Banner */}
        <div
          className={`relative overflow-hidden rounded-3xl border p-6 text-center shadow-2xl ${
            isImposterWin
              ? 'border-rose-400/50 bg-gradient-to-b from-rose-500/25 via-fuchsia-500/15 to-transparent'
              : isCrewWin
                ? 'border-cyan-400/50 bg-gradient-to-b from-cyan-500/25 via-emerald-500/15 to-transparent'
                : 'border-amber-400/40 bg-gradient-to-b from-amber-500/20 via-purple-500/15 to-transparent'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
            <Trophy className="h-3.5 w-3.5 text-amber-300" />
            Runde #{round.roundNumber} Ergebnis
          </span>
          <h1 className="font-display mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {headline}
          </h1>
          <p className="mt-1.5 text-sm text-slate-200/85">{subtitle}</p>
        </div>

        {/* Word & Hint Reveal Card */}
        <div className="glass-panel rounded-3xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {round.categoryEmoji} {round.categoryName}
            </span>
            <span>
              {settings.gameMode === 'undercover' ? 'Undercover-Modus' : 'Klassisch'}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4 text-center">
              <div className="text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
                Geheimwort
              </div>
              <div className="font-display mt-1 text-2xl font-black text-white">
                {round.secretWord}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-center">
              <div className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                {settings.gameMode === 'undercover'
                  ? 'Undercover-Wort'
                  : 'Hint-Wort'}
              </div>
              <div className="font-display mt-1 text-2xl font-black text-amber-100">
                {settings.gameMode === 'undercover'
                  ? round.undercoverWord
                  : round.hintWord || '—'}
              </div>
            </div>
          </div>

          {/* Imposters Reveal */}
          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-rose-300 uppercase">
              <ShieldAlert className="h-4 w-4" />
              {imposters.length === 0
                ? 'Keine Imposter in dieser Runde'
                : imposters.length === 1
                  ? 'Der Imposter war'
                  : 'Die Imposter waren'}
            </div>

            {imposters.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {imposters.map((imp) => (
                  <div
                    key={imp.id}
                    className="flex items-center gap-2 rounded-2xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2"
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: imp.color }}
                    >
                      {imp.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {imp.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Scoreboard Update */}
        <div className="glass-panel rounded-3xl p-5">
          <h3 className="font-display mb-3 text-sm font-bold tracking-wider text-slate-300 uppercase">
            Aktueller Punktestand
          </h3>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {sortedPlayers.map((player, idx) => {
              const delta = scoreDeltas[player.id] ?? 0
              const wasImposter = imposterIds.includes(player.id)
              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-display w-5 text-xs font-bold text-slate-400">
                      {idx + 1}.
                    </span>
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {player.name}
                    </span>
                    {wasImposter && (
                      <span className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                        IMP
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {delta > 0 && (
                      <span className="rounded-lg bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300">
                        +{delta}
                      </span>
                    )}
                    <span className="font-display text-sm font-bold text-white">
                      {player.score} Pkt
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onNextRound()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 py-4 text-base font-bold text-white shadow-lg shadow-fuchsia-500/25 transition active:scale-[0.98]"
        >
          <RotateCw className="h-5 w-5" />
          Nächste Runde starten
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onBackToLobby()
          }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Home className="h-4 w-4" />
          Zur Lobby & Einstellungen
        </button>
      </div>
    </div>
  )
}
