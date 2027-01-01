import type { Category, GameSettings, Player } from '../types/game'

const KEYS = {
  PLAYERS: 'imposter_v1_players',
  SETTINGS: 'imposter_v1_settings',
  CUSTOM_CATEGORIES: 'imposter_v1_custom_categories',
  USED_WORDS: 'imposter_v1_used_words',
  ROUND_NUMBER: 'imposter_v1_round_number',
  JODAK_IMPOSTER_COUNT: 'imposter_v1_jodak_runs',
} as const

export const PLAYER_COLORS = [
  '#f43f5e', // rose
  '#a855f7', // purple
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ec4899', // pink
  '#3b82f6', // blue
  '#84cc16', // lime
  '#f97316', // orange
  '#14b8a6', // teal
  '#8b5cf6', // violet
  '#ef4444', // red
]

export const DEFAULT_PLAYERS: Player[] = [
  { id: 'p-1', name: 'Alex', color: PLAYER_COLORS[0], score: 0 },
  { id: 'p-2', name: 'Mia', color: PLAYER_COLORS[2], score: 0 },
  { id: 'p-3', name: 'Lukas', color: PLAYER_COLORS[1], score: 0 },
  { id: 'p-4', name: 'Sophie', color: PLAYER_COLORS[3], score: 0 },
]

export const DEFAULT_SETTINGS: GameSettings = {
  imposterCount: 1,
  chaosMode: false,
  chaosIncludeExtremes: false,
  hintMode: 'hint',
  hintStrength: 'medium',
  gameMode: 'classic',
  showCategoryToCrew: true,
  imposterCanStart: true,
  timerEnabled: true,
  timerSeconds: 180,
  lastChanceEnabled: true,
  soundEnabled: true,
  selectedCategoryIds: ['essen', 'tiere', 'orte', 'alltag'],
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function loadPlayers(): Player[] {
  const saved = safeParse<Player[] | null>(localStorage.getItem(KEYS.PLAYERS), null)
  if (!saved || !Array.isArray(saved) || saved.length < 3) {
    return DEFAULT_PLAYERS
  }
  return saved
}

export function savePlayers(players: Player[]): void {
  localStorage.setItem(KEYS.PLAYERS, JSON.stringify(players))
}

export function loadSettings(): GameSettings {
  const saved = safeParse<Partial<GameSettings> | null>(
    localStorage.getItem(KEYS.SETTINGS),
    null
  )
  return { ...DEFAULT_SETTINGS, ...(saved ?? {}) }
}

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings))
}

export function loadCustomCategories(): Category[] {
  const saved = safeParse<Category[]>(
    localStorage.getItem(KEYS.CUSTOM_CATEGORIES),
    []
  )
  return Array.isArray(saved) ? saved : []
}

export function saveCustomCategories(categories: Category[]): void {
  localStorage.setItem(KEYS.CUSTOM_CATEGORIES, JSON.stringify(categories))
}

export function loadUsedWords(): string[] {
  const saved = safeParse<string[]>(localStorage.getItem(KEYS.USED_WORDS), [])
  return Array.isArray(saved) ? saved : []
}

export function saveUsedWords(words: string[]): void {
  localStorage.setItem(KEYS.USED_WORDS, JSON.stringify(words))
}

export function loadRoundNumber(): number {
  const raw = localStorage.getItem(KEYS.ROUND_NUMBER)
  const parsed = raw ? Number.parseInt(raw, 10) : 1
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
}

export function saveRoundNumber(num: number): void {
  localStorage.setItem(KEYS.ROUND_NUMBER, String(num))
}

export function loadJodakImposterCount(): number {
  const raw = localStorage.getItem(KEYS.JODAK_IMPOSTER_COUNT)
  const parsed = raw ? Number.parseInt(raw, 10) : 0
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
}

export function saveJodakImposterCount(count: number): void {
  localStorage.setItem(KEYS.JODAK_IMPOSTER_COUNT, String(Math.max(0, count)))
}

// UTF-8 safe base64 share code for custom categories
export function encodeCategoryShareCode(category: Category): string {
  const payload = {
    v: 1,
    n: category.name,
    e: category.emoji,
    d: category.description,
    a: category.accent,
    w: category.words.map((item) =>
      item.undercover
        ? [item.word, item.hint, item.undercover]
        : [item.word, item.hint]
    ),
  }
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return 'IMP1-' + btoa(binary)
}

export function decodeCategoryShareCode(input: string): Category {
  const trimmed = input.trim()
  let parsed: unknown

  if (trimmed.startsWith('IMP1-')) {
    const b64 = trimmed.slice(5)
    const binary = atob(b64)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const json = new TextDecoder().decode(bytes)
    parsed = JSON.parse(json)
  } else {
    parsed = JSON.parse(trimmed)
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Ungültiges Format')
  }

  const obj = parsed as Record<string, unknown>

  // Support compact IMP1 payload
  if (obj.v === 1 && typeof obj.n === 'string' && Array.isArray(obj.w)) {
    const words = obj.w
      .map((entry) => {
        if (Array.isArray(entry) && typeof entry[0] === 'string') {
          return {
            word: entry[0].trim(),
            hint: typeof entry[1] === 'string' ? entry[1].trim() : '',
            undercover:
              typeof entry[2] === 'string' && entry[2].trim()
                ? entry[2].trim()
                : undefined,
          }
        }
        return null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.word.length > 0)

    if (words.length === 0) {
      throw new Error('Die Liste enthält keine gültigen Wörter.')
    }

    return {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: obj.n.trim() || 'Importierte Liste',
      emoji: typeof obj.e === 'string' && obj.e.trim() ? obj.e.trim() : '✨',
      description:
        typeof obj.d === 'string' && obj.d.trim()
          ? obj.d.trim()
          : 'Importierte Custom-Wörterliste',
      accent: (typeof obj.a === 'string' ? obj.a : 'fuchsia') as Category['accent'],
      isCustom: true,
      words,
    }
  }

  // Support standard JSON category format
  if (typeof obj.name === 'string' && Array.isArray(obj.words)) {
    const words = obj.words
      .map((entry) => {
        if (typeof entry === 'string') {
          return { word: entry.trim(), hint: '' }
        }
        if (entry && typeof entry === 'object' && 'word' in entry) {
          const rec = entry as Record<string, unknown>
          if (typeof rec.word === 'string') {
            return {
              word: rec.word.trim(),
              hint: typeof rec.hint === 'string' ? rec.hint.trim() : '',
              undercover:
                typeof rec.undercover === 'string' && rec.undercover.trim()
                  ? rec.undercover.trim()
                  : undefined,
            }
          }
        }
        return null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.word.length > 0)

    if (words.length === 0) {
      throw new Error('Die JSON-Liste enthält keine Wörter.')
    }

    return {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: obj.name.trim() || 'Importierte Liste',
      emoji: typeof obj.emoji === 'string' && obj.emoji.trim() ? obj.emoji : '✨',
      description:
        typeof obj.description === 'string'
          ? obj.description
          : 'Importierte Custom-Wörterliste',
      accent: (typeof obj.accent === 'string' ? obj.accent : 'fuchsia') as Category['accent'],
      isCustom: true,
      words,
    }
  }

  throw new Error('Unbekanntes Share-Code- oder JSON-Format.')
}
