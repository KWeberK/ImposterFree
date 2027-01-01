import { useState } from 'react'
import {
  Users,
  Plus,
  X,
  Shuffle,
  Sparkles,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Trophy,
  HelpCircle,
  Download,
  Eye,
  Minus,
  Flame,
  RotateCcw,
  Check,
  Wand2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import type {
  Category,
  GameSettings,
  HintMode,
  HintStrength,
  Player,
} from '../types/game'
import { getMaxImposters } from '../utils/gameEngine'
import { ACCENT_STYLES } from './accentStyles'
import { sfx } from '../utils/sound'

interface LobbyViewProps {
  players: Player[]
  settings: GameSettings
  allCategories: Category[]
  usedWordCount: number
  onAddPlayer: (name: string) => void
  onRemovePlayer: (id: string) => void
  onRenamePlayer: (id: string, name: string) => void
  onShufflePlayers: () => void
  onUpdateSettings: (patch: Partial<GameSettings>) => void
  onToggleCategory: (id: string) => void
  onSelectCategories: (ids: string[]) => void
  onOpenCreateCategory: () => void
  onOpenImportCategory: () => void
  onPreviewCategory: (category: Category) => void
  onResetUsedWords: () => void
  onOpenRules: () => void
  onOpenScoreboard: () => void
  onStartRound: () => void
  errorMessage: string | null
}

const TIMER_PRESETS = [
  { label: 'Aus', seconds: 0 },
  { label: '1 Min', seconds: 60 },
  { label: '2 Min', seconds: 120 },
  { label: '3 Min', seconds: 180 },
  { label: '5 Min', seconds: 300 },
  { label: '8 Min', seconds: 480 },
]

export function LobbyView({
  players,
  settings,
  allCategories,
  usedWordCount,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onShufflePlayers,
  onUpdateSettings,
  onToggleCategory,
  onSelectCategories,
  onOpenCreateCategory,
  onOpenImportCategory,
  onPreviewCategory,
  onResetUsedWords,
  onOpenRules,
  onOpenScoreboard,
  onStartRound,
  errorMessage,
}: LobbyViewProps) {
  const [newPlayerName, setNewPlayerName] = useState('')
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)

  const maxImposters = getMaxImposters(players.length)
  const effectiveImposterCount = Math.min(settings.imposterCount, maxImposters)

  const selectedCategories = allCategories.filter((c) =>
    settings.selectedCategoryIds.includes(c.id)
  )
  const totalWordPool = selectedCategories.reduce(
    (sum, c) => sum + c.words.length,
    0
  )

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newPlayerName.trim()
    if (!clean || players.length >= 20) return
    sfx.tap(settings.soundEnabled)
    onAddPlayer(clean)
    setNewPlayerName('')
  }

  const commitRename = (id: string) => {
    const clean = editingName.trim()
    if (clean) {
      onRenamePlayer(id, clean)
    }
    setEditingPlayerId(null)
  }

  const customCategories = allCategories.filter((c) => c.isCustom)
  const builtinCategories = allCategories.filter((c) => !c.isCustom)

  return (
    <div className="mx-auto w-full max-w-2xl pb-32 pt-4">
      {/* Top Navbar */}
      <header className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-cyan-500 p-[2px] shadow-lg shadow-fuchsia-500/25">
            <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#0b0d1d] text-xl">
              🕵️
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display bg-gradient-to-r from-white via-fuchsia-100 to-cyan-200 bg-clip-text text-2xl font-black tracking-tight text-transparent">
                IMPOSTER
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-200 uppercase">
                <Sparkles className="h-2.5 w-2.5" />
                Pro frei
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Klassisches Party-Wortspiel · Pass &amp; Play
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const next = !settings.soundEnabled
              onUpdateSettings({ soundEnabled: next })
              if (next) sfx.tap(true)
            }}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title={settings.soundEnabled ? 'Ton aus' : 'Ton an'}
            aria-label="Ton umschalten"
          >
            {settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-cyan-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.tap(settings.soundEnabled)
              onOpenScoreboard()
            }}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-amber-300 transition hover:bg-white/10"
            title="Rangliste"
            aria-label="Rangliste öffnen"
          >
            <Trophy className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.tap(settings.soundEnabled)
              onOpenRules()
            }}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            title="Spielregeln"
            aria-label="Spielregeln öffnen"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="space-y-5">
        {/* 1. PLAYERS SECTION */}
        <section className="glass-panel rounded-3xl p-5">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
                <Users className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base font-bold text-white">
                Spieler
              </h2>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-slate-200">
                {players.length} / 20
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                sfx.tap(settings.soundEnabled)
                onShufflePlayers()
              }}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              title="Reihenfolge mischen"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Mischen
            </button>
          </div>

          {/* Player Chips */}
          <div className="mb-3.5 flex flex-wrap gap-2">
            {players.map((player) => (
              <div
                key={player.id}
                className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-2.5 transition hover:border-white/25"
              >
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow"
                  style={{ backgroundColor: player.color }}
                >
                  {player.name.slice(0, 2).toUpperCase()}
                </span>

                {editingPlayerId === player.id ? (
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => commitRename(player.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(player.id)
                      if (e.key === 'Escape') setEditingPlayerId(null)
                    }}
                    maxLength={18}
                    className="w-24 rounded-lg bg-black/50 px-1.5 py-0.5 text-sm font-semibold text-white outline-none ring-1 ring-fuchsia-400"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlayerId(player.id)
                      setEditingName(player.name)
                    }}
                    className="text-sm font-semibold text-white hover:text-cyan-200"
                    title="Zum Umbenennen tippen"
                  >
                    {player.name}
                  </button>
                )}

                {players.length > 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.tap(settings.soundEnabled)
                      onRemovePlayer(player.id)
                    }}
                    className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                    aria-label={`${player.name} entfernen`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add Player Form */}
          <form onSubmit={handleAddSubmit} className="flex gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="Neuer Spielername..."
              maxLength={18}
              disabled={players.length >= 20}
              className="flex-1 rounded-2xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70"
            />
            <button
              type="submit"
              disabled={!newPlayerName.trim() || players.length >= 20}
              className="flex items-center gap-1.5 rounded-2xl bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              Hinzufügen
            </button>
          </form>
        </section>

        {/* 2. GAME SETTINGS & HINT-WORT SECTION */}
        <section className="glass-panel rounded-3xl p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-fuchsia-500/20 text-fuchsia-300">
              <SlidersHorizontal className="h-4 w-4" />
            </span>
            <h2 className="font-display text-base font-bold text-white">
              Spieleinstellungen
            </h2>
          </div>

          <div className="space-y-4">
            {/* Game Mode: Klassisch vs Undercover */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Spielmodus
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.tap(settings.soundEnabled)
                    onUpdateSettings({ gameMode: 'classic' })
                  }}
                  className={`rounded-2xl border p-3 text-left transition ${
                    settings.gameMode === 'classic'
                      ? 'border-fuchsia-400/70 bg-fuchsia-500/15 shadow-[0_0_24px_-8px_rgba(217,70,239,0.55)]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="text-sm font-bold text-white">
                    🕵️ Klassisch Imposter
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Imposter kennt seine Rolle (+ optionales Hint-Wort)
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.tap(settings.soundEnabled)
                    onUpdateSettings({ gameMode: 'undercover' })
                  }}
                  className={`rounded-2xl border p-3 text-left transition ${
                    settings.gameMode === 'undercover'
                      ? 'border-cyan-400/70 bg-cyan-500/15 shadow-[0_0_24px_-8px_rgba(6,182,212,0.55)]'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    🎭 Undercover
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-200">
                      PRO
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Imposter erhält heimlich ein ähnliches Wort
                  </div>
                </button>
              </div>
            </div>

            {/* PROMINENT HINT-WORT SETTING */}
            {settings.gameMode === 'classic' && (
              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span className="text-xs font-bold text-amber-100">
                      Hinweis für den Imposter (Hint-Wort)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: 'none',
                        title: 'Kein Hinweis',
                        sub: 'Schwer · Blind',
                      },
                      {
                        id: 'category',
                        title: 'Nur Kategorie',
                        sub: 'Mittel',
                      },
                      {
                        id: 'hint',
                        title: 'Hint-Wort an',
                        sub: 'Mit Wort-Tipp',
                      },
                    ] as { id: HintMode; title: string; sub: string }[]
                  ).map((opt) => {
                    const active = settings.hintMode === opt.id
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          sfx.tap(settings.soundEnabled)
                          onUpdateSettings({ hintMode: opt.id })
                        }}
                        className={`rounded-xl border px-2.5 py-2.5 text-center transition ${
                          active
                            ? 'border-amber-300 bg-amber-400/25 text-white shadow-md shadow-amber-500/20'
                            : 'border-white/10 bg-black/25 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.title}</div>
                        <div className="mt-0.5 text-[10px] opacity-75">
                          {opt.sub}
                        </div>
                      </button>
                    )
                  })}
                </div>

                {settings.hintMode === 'hint' && (
                  <div className="mt-3 border-t border-amber-400/20 pt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-bold tracking-wide text-amber-200/90 uppercase">
                        Hint-Stärke
                      </span>
                      <span className="text-[10px] text-amber-200/65">
                        {settings.hintStrength === 'weak'
                          ? 'Minimal – nur ein ganz vager Vibe'
                          : settings.hintStrength === 'strong'
                            ? 'Klassisch – direkterer Wort-Tipp'
                            : 'Subtil – grobe Richtung ohne zu viel zu verraten'}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'weak',
                            title: 'Schwach',
                            sub: 'Sehr vage',
                            activeClass:
                              'border-cyan-300 bg-cyan-400/25 text-white shadow-md shadow-cyan-500/20',
                          },
                          {
                            id: 'medium',
                            title: 'Mittel',
                            sub: 'Subtil',
                            activeClass:
                              'border-amber-300 bg-amber-400/25 text-white shadow-md shadow-amber-500/20',
                          },
                          {
                            id: 'strong',
                            title: 'Stark',
                            sub: 'Hilfreich',
                            activeClass:
                              'border-rose-300 bg-rose-400/25 text-white shadow-md shadow-rose-500/20',
                          },
                        ] as {
                          id: HintStrength
                          title: string
                          sub: string
                          activeClass: string
                        }[]
                      ).map((lvl) => {
                        const active = settings.hintStrength === lvl.id
                        return (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => {
                              sfx.tap(settings.soundEnabled)
                              onUpdateSettings({ hintStrength: lvl.id })
                            }}
                            className={`rounded-xl border px-2.5 py-2 text-center transition ${
                              active
                                ? lvl.activeClass
                                : 'border-white/10 bg-black/25 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <div className="text-xs font-bold">{lvl.title}</div>
                            <div className="mt-0.5 text-[10px] opacity-75">
                              {lvl.sub}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Imposter Count & Chaos Mode */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Count stepper */}
              <div
                className={`flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 ${
                  settings.chaosMode ? 'opacity-50' : ''
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-white">
                    Anzahl Imposter
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {settings.chaosMode
                      ? 'Zufällig durch Chaos'
                      : `Max. ${maxImposters} bei ${players.length} Spielern`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={settings.chaosMode || effectiveImposterCount <= 1}
                    onClick={() => {
                      sfx.tap(settings.soundEnabled)
                      onUpdateSettings({
                        imposterCount: Math.max(1, effectiveImposterCount - 1),
                      })
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-display w-6 text-center text-base font-black text-rose-300">
                    {settings.chaosMode ? '?' : effectiveImposterCount}
                  </span>
                  <button
                    type="button"
                    disabled={
                      settings.chaosMode ||
                      effectiveImposterCount >= maxImposters
                    }
                    onClick={() => {
                      sfx.tap(settings.soundEnabled)
                      onUpdateSettings({
                        imposterCount: Math.min(
                          maxImposters,
                          effectiveImposterCount + 1
                        ),
                      })
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Chaos Mode Toggle */}
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onUpdateSettings({ chaosMode: !settings.chaosMode })
                }}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  settings.chaosMode
                    ? 'border-rose-400/60 bg-rose-500/15'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Flame className="h-3.5 w-3.5 text-rose-400" />
                    Chaos-Modus
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-200">
                      PRO
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Zufällige Anzahl Imposter
                  </div>
                </div>
                <span
                  className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${
                    settings.chaosMode ? 'bg-rose-500' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      settings.chaosMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            </div>

            {settings.chaosMode && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onUpdateSettings({
                    chaosIncludeExtremes: !settings.chaosIncludeExtremes,
                  })
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-left text-xs"
              >
                <span className="text-rose-100">
                  🤯 Seltene Schock-Runden erlauben (<em>Alle</em> oder{' '}
                  <em>Keiner</em> ist Imposter)
                </span>
                <span
                  className={`ml-3 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                    settings.chaosIncludeExtremes
                      ? 'bg-rose-400'
                      : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-white transition-transform ${
                      settings.chaosIncludeExtremes
                        ? 'translate-x-4'
                        : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>
            )}

            {/* Timer Presets */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Diskussions-Timer
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {TIMER_PRESETS.map((preset) => {
                  const isActive =
                    preset.seconds === 0
                      ? !settings.timerEnabled
                      : settings.timerEnabled &&
                        settings.timerSeconds === preset.seconds
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        sfx.tap(settings.soundEnabled)
                        if (preset.seconds === 0) {
                          onUpdateSettings({ timerEnabled: false })
                        } else {
                          onUpdateSettings({
                            timerEnabled: true,
                            timerSeconds: preset.seconds,
                          })
                        }
                      }}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        isActive
                          ? 'border-cyan-400/70 bg-cyan-500/20 text-white'
                          : 'border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Expandable Extra Rules */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
              >
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
                Weitere Regeln (Last Chance, Startspieler, Kategorie-Anzeige)
              </button>

              {showAdvanced && (
                <div className="mt-3 space-y-2">
                  {[
                    {
                      key: 'lastChanceEnabled' as const,
                      label: 'Letzte Chance für den Imposter',
                      desc: 'Enttarnter Imposter darf 1x das Geheimwort raten',
                    },
                    {
                      key: 'imposterCanStart' as const,
                      label: 'Imposter darf anfangen',
                      desc: 'Wenn aus, beginnt immer ein Crew-Mitglied',
                    },
                    {
                      key: 'showCategoryToCrew' as const,
                      label: 'Kategorie auf Crew-Karten zeigen',
                      desc: 'Zeigt die Kategorie über dem Geheimwort an',
                    },
                  ].map((item) => {
                    const checked = settings[item.key]
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          sfx.tap(settings.soundEnabled)
                          onUpdateSettings({ [item.key]: !checked })
                        }}
                        className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-2.5 text-left transition hover:bg-white/[0.05]"
                      >
                        <div>
                          <div className="text-xs font-bold text-white">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {item.desc}
                          </div>
                        </div>
                        <span
                          className={`ml-3 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                            checked ? 'bg-fuchsia-500' : 'bg-white/15'
                          }`}
                        >
                          <span
                            className={`h-4 w-4 rounded-full bg-white transition-transform ${
                              checked ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. CATEGORIES & CUSTOM WORD LISTS */}
        <section className="glass-panel rounded-3xl p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Kategorien &amp; Wörterlisten
              </h2>
              <p className="text-xs text-slate-400">
                {selectedCategories.length} aktiv · {totalWordPool} Wörter im
                Pool
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onOpenCreateCategory()
                }}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-purple-500 px-3 py-2 text-xs font-bold text-white shadow-md shadow-fuchsia-500/20 transition hover:opacity-95"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Eigene Liste
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onOpenImportCategory()
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/15"
              >
                <Download className="h-3.5 w-3.5" />
                Import
              </button>
            </div>
          </div>

          {/* Quick Selection Bar */}
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onSelectCategories(allCategories.map((c) => c.id))
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Alle wählen
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onSelectCategories(
                    allCategories
                      .filter((c) => !c.isSpicy)
                      .map((c) => c.id)
                  )
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                Ohne 18+
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onSelectCategories([])
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                Keine
              </button>
            </div>

            {usedWordCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  sfx.tap(settings.soundEnabled)
                  onResetUsedWords()
                }}
                className="flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white"
                title="Gespielte Wörter zurücksetzen"
              >
                <RotateCcw className="h-3 w-3" />
                {usedWordCount} gespielt · Reset
              </button>
            )}
          </div>

          {/* Custom Categories Block */}
          {customCategories.length > 0 && (
            <div className="mb-4">
              <div className="mb-2 text-[11px] font-bold tracking-wider text-fuchsia-300 uppercase">
                Deine Custom-Listen
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {customCategories.map((cat) => (
                  <CategoryCard
                    key={cat.id}
                    category={cat}
                    selected={settings.selectedCategoryIds.includes(cat.id)}
                    onToggle={() => {
                      sfx.tap(settings.soundEnabled)
                      onToggleCategory(cat.id)
                    }}
                    onPreview={() => onPreviewCategory(cat)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Built-in Categories Grid */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {builtinCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                selected={settings.selectedCategoryIds.includes(cat.id)}
                onToggle={() => {
                  sfx.tap(settings.soundEnabled)
                  onToggleCategory(cat.id)
                }}
                onPreview={() => onPreviewCategory(cat)}
              />
            ))}
          </div>
        </section>

        {errorMessage && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-center text-sm font-semibold text-rose-200">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Sticky Bottom Start CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#070812]/85 px-4 py-3.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <div className="hidden sm:block">
            <div className="text-xs font-bold text-white">
              {players.length} Spieler ·{' '}
              {settings.chaosMode
                ? 'Chaos Imposter'
                : `${effectiveImposterCount} Imposter`}
            </div>
            <div className="text-[11px] text-slate-400">
              {totalWordPool} Wörter ·{' '}
              {settings.gameMode === 'undercover'
                ? 'Undercover'
                : settings.hintMode === 'hint'
                  ? `Hint: ${
                      settings.hintStrength === 'weak'
                        ? 'Schwach'
                        : settings.hintStrength === 'strong'
                          ? 'Stark'
                          : 'Mittel'
                    }`
                  : settings.hintMode === 'category'
                    ? 'Nur Kategorie'
                    : 'Ohne Hint'}
            </div>
          </div>

          <button
            type="button"
            disabled={players.length < 3 || totalWordPool === 0}
            onClick={() => {
              sfx.tap(settings.soundEnabled)
              onStartRound()
            }}
            className="flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-rose-500 via-fuchsia-500 to-cyan-500 py-4 text-base font-extrabold text-white shadow-lg shadow-fuchsia-500/30 transition hover:brightness-110 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-5 w-5 fill-current" />
            Runde starten
          </button>
        </div>
      </div>
    </div>
  )
}

interface CategoryCardProps {
  category: Category
  selected: boolean
  onToggle: () => void
  onPreview: () => void
}

function CategoryCard({
  category,
  selected,
  onToggle,
  onPreview,
}: CategoryCardProps) {
  const style = ACCENT_STYLES[category.accent] ?? ACCENT_STYLES.fuchsia

  return (
    <div
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
      className={`group relative flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 transition select-none active:scale-[0.985] ${
        selected
          ? `${style.selectedBorder} ${style.selectedBg} ${style.glow}`
          : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black/30 text-2xl">
          {category.emoji}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-bold text-white">
              {category.name}
            </span>
            {category.isSpicy && (
              <span className="shrink-0 rounded-md bg-rose-500/30 px-1.5 py-0.5 text-[9px] font-extrabold text-rose-200">
                18+
              </span>
            )}
            {category.isPro && !category.isSpicy && (
              <span className="shrink-0 rounded-md bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-200">
                PRO
              </span>
            )}
            {category.isCustom && (
              <span className="shrink-0 rounded-md bg-fuchsia-500/25 px-1.5 py-0.5 text-[9px] font-extrabold text-fuchsia-200">
                CUSTOM
              </span>
            )}
          </div>
          <p className="truncate text-[11px] text-slate-400">
            {category.words.length} Wörter · {category.description}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onPreview()
          }}
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-slate-400 transition hover:bg-white/15 hover:text-white"
          title="Wörter ansehen / teilen / bearbeiten"
          aria-label={`${category.name} Details`}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>

        <span
          className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
            selected
              ? 'border-transparent bg-white text-slate-950'
              : 'border-white/20 bg-black/25 text-transparent'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </span>
      </div>
    </div>
  )
}
