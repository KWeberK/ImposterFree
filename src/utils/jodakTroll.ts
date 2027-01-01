import { STRONG_HINT_MAP } from '../data/strongHints'
import type { Category, WordEntry } from '../types/game'

export function isJodakName(name: string): boolean {
  return name.trim().toLowerCase() === 'jodak'
}

/**
 * Completely unrelated, absurdly distant concrete nouns for step 3
 * so the hint is hilariously useless.
 */
const FAR_OFF_HINTS = [
  'Dachrinne',
  'Büroklammer',
  'Kiesweg',
  'Parkuhr',
  'Kabelbinder',
  'Treppengeländer',
  'Pflasterstein',
  'Korkboden',
  'Briefmarke',
  'Heizkörper',
  'Fensterbank',
  'Teppichkante',
  'Staubkorn',
  'Straßenlaterne',
  'Raumtemperatur',
  'Wartezimmer',
  'Regentropfen',
  'Gartenzaun',
]

export interface JodakTrollResult {
  hintWord: string
  secretWordOverride?: string
  undercoverWordOverride?: string
}

/**
 * Computes the special override for Jodak's first 5 rounds as Imposter (step 1..5).
 */
export function getJodakTrollOverride(
  step: number,
  entry: WordEntry,
  category: Category
): JodakTrollResult | null {
  if (step < 1 || step > 5) return null

  // 1st time: very strong, super helpful hint word
  if (step === 1) {
    const key = entry.word.trim().toLowerCase()
    const strong =
      STRONG_HINT_MAP[key] ||
      (entry.undercover && entry.hint
        ? `${entry.hint} (${entry.undercover})`
        : entry.undercover || entry.hint || category.name)
    return { hintWord: strong }
  }

  // 2nd time: medium, fairly helpful hint word (the standard curated hint)
  if (step === 2) {
    const medium = entry.hint.trim() || entry.undercover?.trim() || category.name
    return { hintWord: medium }
  }

  // 3rd time: something wildly far off so the hint is completely useless
  if (step === 3) {
    const forbidden = new Set(
      [
        entry.word.toLowerCase(),
        entry.hint.toLowerCase(),
        entry.undercover?.toLowerCase() ?? '',
        category.name.toLowerCase(),
      ].filter(Boolean)
    )
    const candidates = FAR_OFF_HINTS.filter(
      (h) => !forbidden.has(h.toLowerCase())
    )
    const picked =
      candidates[Math.floor(Math.random() * candidates.length)] ?? 'Dachrinne'
    return { hintWord: picked }
  }

  // 4th time: "tiki tiki"
  if (step === 4) {
    return {
      hintWord: 'tiki tiki',
      undercoverWordOverride: 'tiki tiki',
    }
  }

  // 5th time: crewmates get "Serafina", Jodak gets "Crush"
  return {
    hintWord: 'Crush',
    secretWordOverride: 'Serafina',
    undercoverWordOverride: 'Crush',
  }
}
