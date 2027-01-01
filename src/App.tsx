import { useEffect, useMemo, useState } from 'react'
import { BUILTIN_CATEGORIES } from './data/categories'
import type { Category, GamePhase, GameSettings, Player, RoundState } from './types/game'
import {
  PLAYER_COLORS,
  loadCustomCategories,
  loadJodakImposterCount,
  loadPlayers,
  loadRoundNumber,
  loadSettings,
  loadUsedWords,
  saveCustomCategories,
  saveJodakImposterCount,
  savePlayers,
  saveRoundNumber,
  saveSettings,
  saveUsedWords,
} from './utils/storage'
import {
  calculateScoreDeltas,
  createRound,
  getImposterIds,
  getMaxImposters,
  shuffleArray,
} from './utils/gameEngine'
import { LobbyView } from './components/LobbyView'
import { RevealPhase } from './components/RevealPhase'
import { DiscussionPhase } from './components/DiscussionPhase'
import { VotingPhase } from './components/VotingPhase'
import { ResultPhase } from './components/ResultPhase'
import { RulesModal } from './components/RulesModal'
import { ScoreboardModal } from './components/ScoreboardModal'
import { CustomCategoryModal } from './components/CustomCategoryModal'
import { ImportCategoryModal } from './components/ImportCategoryModal'
import { CategoryPreviewModal } from './components/CategoryPreviewModal'

export function App() {
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers())
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings())
  const [customCategories, setCustomCategories] = useState<Category[]>(() =>
    loadCustomCategories()
  )
  const [usedWordKeys, setUsedWordKeys] = useState<string[]>(() =>
    loadUsedWords()
  )
  const [roundNumber, setRoundNumber] = useState<number>(() =>
    loadRoundNumber()
  )
  const [jodakImposterCount, setJodakImposterCount] = useState<number>(() =>
    loadJodakImposterCount()
  )

  const [phase, setPhase] = useState<GamePhase>('lobby')
  const [round, setRound] = useState<RoundState | null>(null)
  const [awaitingLastChance, setAwaitingLastChance] = useState(false)
  const [scoreDeltas, setScoreDeltas] = useState<Record<string, number>>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Modals
  const [rulesOpen, setRulesOpen] = useState(false)
  const [scoreboardOpen, setScoreboardOpen] = useState(false)
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [previewCategory, setPreviewCategory] = useState<Category | null>(null)

  const allCategories = useMemo(
    () => [...customCategories, ...BUILTIN_CATEGORIES],
    [customCategories]
  )

  // Persist to localStorage
  useEffect(() => savePlayers(players), [players])
  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => saveCustomCategories(customCategories), [customCategories])
  useEffect(() => saveUsedWords(usedWordKeys), [usedWordKeys])
  useEffect(() => saveRoundNumber(roundNumber), [roundNumber])
  useEffect(
    () => saveJodakImposterCount(jodakImposterCount),
    [jodakImposterCount]
  )

  // Keep imposterCount within valid bounds when player count drops
  useEffect(() => {
    const max = getMaxImposters(players.length)
    if (settings.imposterCount > max) {
      setSettings((prev) => ({ ...prev, imposterCount: max }))
    }
  }, [players.length, settings.imposterCount])

  const handleAddPlayer = (name: string) => {
    setPlayers((prev) => {
      const usedColors = new Set(prev.map((p) => p.color))
      const freeColor =
        PLAYER_COLORS.find((c) => !usedColors.has(c)) ??
        PLAYER_COLORS[prev.length % PLAYER_COLORS.length]
      return [
        ...prev,
        {
          id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name,
          color: freeColor,
          score: 0,
        },
      ]
    })
  }

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => (prev.length <= 3 ? prev : prev.filter((p) => p.id !== id)))
  }

  const handleRenamePlayer = (id: string, name: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)))
  }

  const handleShufflePlayers = () => {
    setPlayers((prev) => shuffleArray(prev))
  }

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }

  const handleToggleCategory = (id: string) => {
    setSettings((prev) => {
      const exists = prev.selectedCategoryIds.includes(id)
      return {
        ...prev,
        selectedCategoryIds: exists
          ? prev.selectedCategoryIds.filter((x) => x !== id)
          : [...prev.selectedCategoryIds, id],
      }
    })
  }

  const handleSelectCategories = (ids: string[]) => {
    setSettings((prev) => ({ ...prev, selectedCategoryIds: ids }))
  }

  const handleSaveCustomCategory = (category: Category) => {
    setCustomCategories((prev) => {
      const exists = prev.some((c) => c.id === category.id)
      return exists
        ? prev.map((c) => (c.id === category.id ? category : c))
        : [category, ...prev]
    })
    setSettings((prev) => ({
      ...prev,
      selectedCategoryIds: prev.selectedCategoryIds.includes(category.id)
        ? prev.selectedCategoryIds
        : [...prev.selectedCategoryIds, category.id],
    }))
  }

  const handleDeleteCustomCategory = (categoryId: string) => {
    setCustomCategories((prev) => prev.filter((c) => c.id !== categoryId))
    setSettings((prev) => ({
      ...prev,
      selectedCategoryIds: prev.selectedCategoryIds.filter(
        (id) => id !== categoryId
      ),
    }))
  }

  const startNewRound = () => {
    setErrorMessage(null)
    try {
      const {
        round: newRound,
        nextUsedWordKeys,
        nextJodakImposterCount,
      } = createRound({
        players,
        categories: allCategories,
        settings,
        usedWordKeys,
        roundNumber,
        jodakImposterCount,
      })
      setRound(newRound)
      setUsedWordKeys(nextUsedWordKeys)
      setJodakImposterCount(nextJodakImposterCount)
      setAwaitingLastChance(false)
      setScoreDeltas({})
      setPhase('reveal')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Runde konnte nicht gestartet werden.'
      )
    }
  }

  const handleNextRevealPlayer = () => {
    if (!round) return
    if (round.currentRevealIndex < round.revealOrder.length - 1) {
      setRound({
        ...round,
        currentRevealIndex: round.currentRevealIndex + 1,
      })
    } else {
      setPhase('discussion')
    }
  }

  const finalizeRound = (
    updatedRound: RoundState,
    winner: 'crew' | 'imposter' | 'none'
  ) => {
    const finalRound: RoundState = { ...updatedRound, winner }
    const deltas = calculateScoreDeltas(finalRound, winner)
    setRound(finalRound)
    setScoreDeltas(deltas)
    setAwaitingLastChance(false)
    setPlayers((prev) =>
      prev.map((p) => ({
        ...p,
        score: p.score + (deltas[p.id] ?? 0),
      }))
    )
    setRoundNumber((n) => n + 1)
    setPhase('result')
  }

  const handleDirectReveal = () => {
    if (!round) return
    finalizeRound(round, 'none')
  }

  const handleConfirmAccusation = (accusedIds: string[]) => {
    if (!round) return
    const imposterIds = getImposterIds(round)
    const updatedRound: RoundState = {
      ...round,
      eliminatedPlayerIds: accusedIds,
    }

    // Special Chaos Cases
    if (round.specialType === 'all-imposters') {
      finalizeRound(updatedRound, 'none')
      return
    }
    if (round.specialType === 'no-imposters') {
      const crewGuessedNoImposter = accusedIds.length === 0
      finalizeRound(updatedRound, crewGuessedNoImposter ? 'crew' : 'none')
      return
    }

    // Normal Round: Did the group catch all imposters (or at least one imposter with no innocent accused)?
    const imposterSet = new Set(imposterIds)
    const caughtAllImposters =
      accusedIds.length > 0 &&
      accusedIds.every((id) => imposterSet.has(id)) &&
      accusedIds.length === imposterIds.length

    if (caughtAllImposters) {
      if (settings.lastChanceEnabled && settings.gameMode === 'classic') {
        setRound(updatedRound)
        setAwaitingLastChance(true)
        setPhase('result')
      } else {
        finalizeRound(updatedRound, 'crew')
      }
    } else {
      finalizeRound(updatedRound, 'imposter')
    }
  }

  const handleResolveLastChance = (guessedCorrectly: boolean) => {
    if (!round) return
    const updatedRound: RoundState = {
      ...round,
      lastChanceGuessedCorrectly: guessedCorrectly,
    }
    finalizeRound(updatedRound, guessedCorrectly ? 'imposter' : 'crew')
  }

  const handleResetScores = () => {
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })))
    setRoundNumber(1)
    setJodakImposterCount(0)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070812] text-white">
      {/* Ambient Neon Background Blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-blob absolute -top-24 -left-24 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-[110px]" />
        <div className="animate-blob-reverse absolute top-1/3 -right-28 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="animate-blob absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-violet-600/20 blur-[110px]" />
      </div>

      {/* Main Container */}
      <main className="relative z-10 px-4">
        {phase === 'lobby' && (
          <LobbyView
            players={players}
            settings={settings}
            allCategories={allCategories}
            usedWordCount={usedWordKeys.length}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onRenamePlayer={handleRenamePlayer}
            onShufflePlayers={handleShufflePlayers}
            onUpdateSettings={handleUpdateSettings}
            onToggleCategory={handleToggleCategory}
            onSelectCategories={handleSelectCategories}
            onOpenCreateCategory={() => {
              setEditingCategory(null)
              setCustomModalOpen(true)
            }}
            onOpenImportCategory={() => setImportModalOpen(true)}
            onPreviewCategory={(cat) => setPreviewCategory(cat)}
            onResetUsedWords={() => setUsedWordKeys([])}
            onOpenRules={() => setRulesOpen(true)}
            onOpenScoreboard={() => setScoreboardOpen(true)}
            onStartRound={startNewRound}
            errorMessage={errorMessage}
          />
        )}

        {phase === 'reveal' && round && (
          <RevealPhase
            round={round}
            players={players}
            settings={settings}
            onNextPlayer={handleNextRevealPlayer}
            onAbort={() => setPhase('lobby')}
          />
        )}

        {phase === 'discussion' && round && (
          <DiscussionPhase
            round={round}
            players={players}
            settings={settings}
            onGoToVoting={() => setPhase('voting')}
            onDirectReveal={handleDirectReveal}
            onAbort={() => setPhase('lobby')}
          />
        )}

        {phase === 'voting' && round && (
          <VotingPhase
            round={round}
            players={players}
            settings={settings}
            onConfirmAccusation={handleConfirmAccusation}
            onBackToDiscussion={() => setPhase('discussion')}
          />
        )}

        {phase === 'result' && round && (
          <ResultPhase
            round={round}
            players={players}
            settings={settings}
            scoreDeltas={scoreDeltas}
            awaitingLastChance={awaitingLastChance}
            onResolveLastChance={handleResolveLastChance}
            onNextRound={startNewRound}
            onBackToLobby={() => setPhase('lobby')}
          />
        )}
      </main>

      {/* Modals */}
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <ScoreboardModal
        open={scoreboardOpen}
        players={players}
        roundNumber={roundNumber}
        onClose={() => setScoreboardOpen(false)}
        onResetScores={handleResetScores}
      />

      <CustomCategoryModal
        open={customModalOpen}
        editingCategory={editingCategory}
        onClose={() => {
          setCustomModalOpen(false)
          setEditingCategory(null)
        }}
        onSave={handleSaveCustomCategory}
      />

      <ImportCategoryModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onImport={handleSaveCustomCategory}
      />

      <CategoryPreviewModal
        category={previewCategory}
        onClose={() => setPreviewCategory(null)}
        onEdit={(cat) => {
          setEditingCategory(cat)
          setCustomModalOpen(true)
        }}
        onDelete={handleDeleteCustomCategory}
      />
    </div>
  )
}

export default App
