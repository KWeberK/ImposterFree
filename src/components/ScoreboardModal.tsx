import { Trophy, RotateCcw, X, Crown } from 'lucide-react'
import type { Player } from '../types/game'

interface ScoreboardModalProps {
  open: boolean
  players: Player[]
  roundNumber: number
  onClose: () => void
  onResetScores: () => void
}

export function ScoreboardModal({
  open,
  players,
  roundNumber,
  onClose,
  onResetScores,
}: ScoreboardModalProps) {
  if (!open) return null

  const sorted = [...players].sort((a, b) => b.score - a.score)
  const topScore = sorted[0]?.score ?? 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-slide-up w-full max-w-md rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Rangliste
              </h2>
              <p className="text-xs text-slate-400">
                Bisher gespielte Runden: {Math.max(0, roundNumber - 1)}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[55vh] space-y-2.5 overflow-y-auto pr-1">
          {sorted.map((player, idx) => {
            const isLeader = topScore > 0 && player.score === topScore
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                  isLeader
                    ? 'border-amber-400/40 bg-amber-500/10'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-display w-5 text-center text-sm font-bold text-slate-400">
                    {idx + 1}.
                  </span>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white shadow"
                    style={{ backgroundColor: player.color }}
                  >
                    {player.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-white">{player.name}</span>
                    {isLeader && (
                      <Crown className="h-4 w-4 text-amber-400" />
                    )}
                  </div>
                </div>
                <span className="font-display rounded-xl bg-white/10 px-3 py-1 text-sm font-bold text-white">
                  {player.score} Pkt
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-2.5 text-xs text-slate-400">
          <span>Crew-Sieg: +2 · Imposter-Sieg: +3 · Last Chance: +4</span>
        </div>

        <div className="mt-4 flex gap-2.5">
          <button
            onClick={onResetScores}
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Zurücksetzen
          </button>
          <button
            onClick={onClose}
            className="flex-1 rounded-2xl bg-white/10 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}
