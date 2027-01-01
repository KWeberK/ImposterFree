export interface WordEntry {
  word: string
  hint: string
  undercover?: string
}

export interface Category {
  id: string
  name: string
  emoji: string
  description: string
  accent: AccentColor
  isPro?: boolean
  isSpicy?: boolean
  isCustom?: boolean
  words: WordEntry[]
}

export type AccentColor =
  | 'rose'
  | 'fuchsia'
  | 'violet'
  | 'cyan'
  | 'emerald'
  | 'amber'
  | 'orange'
  | 'sky'

export type HintMode = 'none' | 'category' | 'hint'

export type HintStrength = 'weak' | 'medium' | 'strong'

export type GameMode = 'classic' | 'undercover'

export interface GameSettings {
  imposterCount: number
  chaosMode: boolean
  chaosIncludeExtremes: boolean // Allows rare 0-imposter or all-imposter rounds
  hintMode: HintMode
  hintStrength: HintStrength
  gameMode: GameMode
  showCategoryToCrew: boolean
  imposterCanStart: boolean
  timerEnabled: boolean
  timerSeconds: number
  lastChanceEnabled: boolean
  soundEnabled: boolean
  selectedCategoryIds: string[]
}

export interface Player {
  id: string
  name: string
  color: string
  score: number
}

export interface PlayerAssignment {
  playerId: string
  isImposter: boolean
  displayWord: string | null // Secret word for crew, undercover word if undercover mode, null if classic imposter
  hintWord: string | null // Hint word if hintMode === 'hint' and classic imposter
  showCategory: boolean
  coverImage: string
}

export type SpecialRoundType = 'normal' | 'all-imposters' | 'no-imposters'

export interface RoundState {
  roundNumber: number
  categoryId: string
  categoryName: string
  categoryEmoji: string
  secretWord: string
  hintWord: string
  undercoverWord: string
  specialType: SpecialRoundType
  starterPlayerId: string
  assignments: Record<string, PlayerAssignment>
  revealOrder: string[]
  currentRevealIndex: number
  votes: Record<string, number> // playerId -> vote count
  eliminatedPlayerIds: string[]
  lastChanceGuessedCorrectly: boolean | null
  winner: 'crew' | 'imposter' | 'none' | null
}

export type GamePhase =
  | 'lobby'
  | 'reveal'
  | 'discussion'
  | 'voting'
  | 'result'
