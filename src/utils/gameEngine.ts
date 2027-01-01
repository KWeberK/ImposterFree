import { assignPlayerCovers } from '../data/cardCovers'
import { ULTRA_WEAK_HINT_MAP } from '../data/ultraWeakHints'
import { WEAK_HINT_MAP } from '../data/weakHints'
import { getJodakTrollOverride, isJodakName } from './jodakTroll'
import type {
  Category,
  GameSettings,
  HintStrength,
  Player,
  PlayerAssignment,
  RoundState,
  SpecialRoundType,
  WordEntry,
} from '../types/game'

export function resolveHintByStrength(
  entry: WordEntry,
  category: Category,
  strength: HintStrength
): string {
  const key = entry.word.trim().toLowerCase()
  const classicHint = entry.hint?.trim() || ''

  // Nerfed scale for normal gameplay (Jodak troll still keeps STRONG_HINT_MAP untouched):
  // - weak:   ultra-vague, abstract 1-word vibe
  // - medium: subtle, broad 1-word association
  // - strong: classic curated hint word
  if (strength === 'weak') {
    return ULTRA_WEAK_HINT_MAP[key] || WEAK_HINT_MAP[key] || category.name
  }

  if (strength === 'medium') {
    return WEAK_HINT_MAP[key] || classicHint || category.name
  }

  return classicHint || WEAK_HINT_MAP[key] || category.name
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function getMaxImposters(playerCount: number): number {
  return Math.max(1, Math.floor((playerCount - 1) / 2))
}

interface PoolItem {
  category: Category
  entry: WordEntry
  key: string
}

export function createRound(params: {
  players: Player[]
  categories: Category[]
  settings: GameSettings
  usedWordKeys: string[]
  roundNumber: number
  jodakImposterCount?: number
}): {
  round: RoundState
  nextUsedWordKeys: string[]
  resetHistory: boolean
  nextJodakImposterCount: number
} {
  const {
    players,
    categories,
    settings,
    usedWordKeys,
    roundNumber,
    jodakImposterCount = 0,
  } = params

  const activeCategories = categories.filter(
    (c) => settings.selectedCategoryIds.includes(c.id) && c.words.length > 0
  )

  if (activeCategories.length === 0) {
    throw new Error('Bitte wähle mindestens eine Kategorie mit Wörtern aus.')
  }

  const allItems: PoolItem[] = activeCategories.flatMap((category) =>
    category.words.map((entry) => ({
      category,
      entry,
      key: `${category.id}::${entry.word.toLowerCase()}`,
    }))
  )

  const usedSet = new Set(usedWordKeys)
  let available = allItems.filter((item) => !usedSet.has(item.key))
  let resetHistory = false

  if (available.length === 0) {
    available = allItems
    resetHistory = true
  }

  const picked = available[Math.floor(Math.random() * available.length)]
  let nextUsedWordKeys = resetHistory
    ? [picked.key]
    : [...usedWordKeys, picked.key]

  const playerCount = players.length
  const maxImposters = getMaxImposters(playerCount)
  let imposterTarget = Math.min(Math.max(1, settings.imposterCount), maxImposters)
  let specialType: SpecialRoundType = 'normal'

  if (settings.chaosMode) {
    const roll = Math.random()
    if (settings.chaosIncludeExtremes && roll < 0.08) {
      imposterTarget = 0
      specialType = 'no-imposters'
    } else if (settings.chaosIncludeExtremes && roll < 0.14) {
      imposterTarget = playerCount
      specialType = 'all-imposters'
    } else {
      imposterTarget = 1 + Math.floor(Math.random() * maxImposters)
    }
  }

  const shuffledIds = shuffleArray(players.map((p) => p.id))
  const imposterSet = new Set(shuffledIds.slice(0, imposterTarget))

  // Secret Jodak 5-step troll progression when a player is named "jodak" (case-insensitive)
  const jodakPlayer = players.find((p) => isJodakName(p.name))
  const jodakIsImposter = Boolean(
    jodakPlayer && imposterSet.has(jodakPlayer.id)
  )
  let nextJodakImposterCount = jodakImposterCount
  let jodakOverride: ReturnType<typeof getJodakTrollOverride> = null

  if (jodakIsImposter) {
    const step = jodakImposterCount + 1
    nextJodakImposterCount = step
    if (step <= 5) {
      if (step === 5 && specialType === 'all-imposters' && jodakPlayer) {
        // Ensure crewmates exist so everyone else gets "Serafina"
        specialType = 'normal'
        imposterSet.clear()
        imposterSet.add(jodakPlayer.id)
      }
      jodakOverride = getJodakTrollOverride(step, picked.entry, picked.category)
    }
  }

  let secretWord = picked.entry.word
  const baseHintWord = resolveHintByStrength(
    picked.entry,
    picked.category,
    settings.hintStrength ?? 'medium'
  )
  let hintWord = baseHintWord
  let undercoverWord =
    picked.entry.undercover?.trim() ||
    picked.entry.hint?.trim() ||
    picked.category.name

  if (jodakOverride) {
    if (jodakOverride.secretWordOverride) {
      secretWord = jodakOverride.secretWordOverride
      // Don't waste the randomly picked normal word in history
      nextUsedWordKeys = usedWordKeys
      resetHistory = false
    }
    hintWord = jodakOverride.hintWord
    if (jodakOverride.undercoverWordOverride) {
      undercoverWord = jodakOverride.undercoverWordOverride
    }
  }

  const assignments: Record<string, PlayerAssignment> = {}
  const playerCovers = assignPlayerCovers(players.length)

  players.forEach((player, idx) => {
    const isImposter = imposterSet.has(player.id)
    const coverImage = playerCovers[idx]
    const isJodak = isJodakName(player.name)

    if (!isImposter) {
      assignments[player.id] = {
        playerId: player.id,
        isImposter: false,
        displayWord: secretWord,
        hintWord: null,
        showCategory: settings.showCategoryToCrew,
        coverImage,
      }
    } else if (settings.gameMode === 'undercover') {
      // Undercover mode: imposter does NOT know they are the imposter and gets the related word
      assignments[player.id] = {
        playerId: player.id,
        isImposter: true,
        displayWord:
          isJodak && jodakOverride?.undercoverWordOverride
            ? jodakOverride.undercoverWordOverride
            : undercoverWord,
        hintWord: null,
        showCategory: settings.showCategoryToCrew,
        coverImage,
      }
    } else {
      // Classic Imposter mode
      const assignedHint =
        isJodak && jodakOverride
          ? jodakOverride.hintWord
          : settings.hintMode === 'hint' && hintWord
            ? hintWord
            : null

      assignments[player.id] = {
        playerId: player.id,
        isImposter: true,
        displayWord: null,
        hintWord: assignedHint,
        showCategory:
          settings.hintMode === 'category' || settings.hintMode === 'hint',
        coverImage,
      }
    }
  })

  // Choose who starts the clue round
  let starterCandidates = players.map((p) => p.id)
  if (!settings.imposterCanStart) {
    const crewOnly = starterCandidates.filter((id) => !imposterSet.has(id))
    if (crewOnly.length > 0) {
      starterCandidates = crewOnly
    }
  }
  const starterPlayerId =
    starterCandidates[Math.floor(Math.random() * starterCandidates.length)]

  const revealOrder = players.map((p) => p.id)

  return {
    round: {
      roundNumber,
      categoryId: picked.category.id,
      categoryName: picked.category.name,
      categoryEmoji: picked.category.emoji,
      secretWord,
      hintWord,
      undercoverWord,
      specialType,
      starterPlayerId,
      assignments,
      revealOrder,
      currentRevealIndex: 0,
      votes: {},
      eliminatedPlayerIds: [],
      lastChanceGuessedCorrectly: null,
      winner: null,
    },
    nextUsedWordKeys,
    resetHistory,
    nextJodakImposterCount,
  }
}

export function getImposterIds(round: RoundState): string[] {
  return Object.values(round.assignments)
    .filter((a) => a.isImposter)
    .map((a) => a.playerId)
}

export function calculateScoreDeltas(
  round: RoundState,
  winner: 'crew' | 'imposter' | 'none'
): Record<string, number> {
  const deltas: Record<string, number> = {}
  const assignments = Object.values(round.assignments)

  if (winner === 'none') {
    for (const a of assignments) deltas[a.playerId] = 0
    return deltas
  }

  for (const a of assignments) {
    if (winner === 'crew') {
      deltas[a.playerId] = a.isImposter ? 0 : 2
    } else {
      // Imposter wins: +3 for imposters (or +4 if they stole it via Last Chance)
      const bonus = round.lastChanceGuessedCorrectly ? 4 : 3
      deltas[a.playerId] = a.isImposter ? bonus : 0
    }
  }
  return deltas
}
