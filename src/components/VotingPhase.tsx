import { useState } from 'react'
import { Vote, Check, ShieldQuestion, ArrowLeft } from 'lucide-react'
import type { GameSettings, Player, RoundState } from '../types/game'
import { sfx } from '../utils/sound'

interface VotingPhaseProps {
  round: RoundState
  players: Player[]
  settings: GameSettings
  onConfirmAccusation: (accusedPlayerIds: string[]) => void
  onBackToDiscussion: () => void
}

export function VotingPhase({
  round,
  players,
  settings,
  onConfirmAccusation,
  onBackToDiscussion,
}: VotingPhaseProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const maxSelect = settings.chaosMode
    ? players.length
    : Math.max(1, settings.imposterCount)

  const togglePlayer = (id: string) => {
    sfx.tap(settings.soundEnabled)
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id)
      }
      if (maxSelect === 1) {
        return [id]
      }
      if (prev.length >= maxSelect) {
        return [...prev.slice(1), id]
      }
      return [...prev, id]
    })
  }

  return (
    <div className="animate-slide-up mx-auto flex min-h-[calc(100vh-2rem)] w-full max-w-lg flex-col justify-between py-4">
      {/* Header */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToDiscussion}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Zurück
          </button>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
            Runde #{round.roundNumber}
          </span>
        </div>

        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold tracking-wider text-rose-200 uppercase">
            <Vote className="h-3.5 w-3.5" />
            Abstimmung
          </span>
          <h1 className="font-display mt-3 text-3xl font-extrabold text-white">
            Wer ist der Imposter?
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {maxSelect === 1
              ? 'Wählt gemeinsam die Person aus, die am verdächtigsten war.'
              : `Wählt bis zu ${maxSelect} verdächtige Personen aus.`}
          </p>
        </div>
      </div>

      {/* Player Grid */}
      <div className="my-6 grid grid-cols-2 gap-3">
        {players.map((player) => {
          const isSelected = selectedIds.includes(player.id)
          return (
            <button
              key={player.id}
              type="button"
              onClick={() => togglePlayer(player.id)}
              className={`group relative flex flex-col items-center rounded-3xl border p-4 text-center transition active:scale-[0.97] ${
                isSelected
                  ? 'border-rose-400 bg-rose-500/20 shadow-[0_0_28px_-6px_rgba(244,63,94,0.65)]'
                  : 'border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.07]'
              }`}
            >
              {isSelected && (
                <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              )}

              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-extrabold text-white shadow-lg transition ${
                  isSelected ? 'scale-105 ring-4 ring-rose-400/50' : ''
                }`}
                style={{ backgroundColor: player.color }}
              >
                {player.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="mt-2.5 w-full truncate text-sm font-bold text-white">
                {player.name}
              </span>
              <span
                className={`mt-0.5 text-[11px] font-semibold ${
                  isSelected ? 'text-rose-200' : 'text-slate-500'
                }`}
              >
                {isSelected ? 'Angeklagt!' : 'Tippen zum Wählen'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Bottom Actions */}
      <div className="space-y-2.5">
        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={() => {
            sfx.tap(settings.soundEnabled)
            onConfirmAccusation(selectedIds)
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold transition ${
            selectedIds.length > 0
              ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-500 text-white shadow-lg shadow-rose-500/30 active:scale-[0.98]'
              : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-500'
          }`}
        >
          Verdacht auflösen ({selectedIds.length})
        </button>

        {settings.chaosMode && settings.chaosIncludeExtremes && (
          <button
            type="button"
            onClick={() => {
              sfx.tap(settings.soundEnabled)
              onConfirmAccusation([])
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 py-3 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
          >
            <ShieldQuestion className="h-4 w-4" />
            Wir glauben, es gibt keinen Imposter!
          </button>
        )}
      </div>
    </div>
  )
}
