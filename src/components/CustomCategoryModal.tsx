import { useEffect, useState } from 'react'
import { X, Plus, Trash2, FileText, ListPlus, Sparkles } from 'lucide-react'
import type { AccentColor, Category, WordEntry } from '../types/game'
import { ACCENT_LIST } from './accentStyles'

interface CustomCategoryModalProps {
  open: boolean
  editingCategory: Category | null
  onClose: () => void
  onSave: (category: Category) => void
}

const EMOJI_PRESETS = [
  '✨', '🔥', '🎉', '🍕', '🎮', '⚽', '🎬', '🎵',
  '🧠', '🚀', '🦄', '🍻', '🏫', '💼', '🌍', '💎',
]

export function CustomCategoryModal({
  open,
  editingCategory,
  onClose,
  onSave,
}: CustomCategoryModalProps) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('✨')
  const [description, setDescription] = useState('')
  const [accent, setAccent] = useState<AccentColor>('fuchsia')
  const [words, setWords] = useState<WordEntry[]>([
    { word: '', hint: '', undercover: '' },
  ])
  const [tab, setTab] = useState<'single' | 'bulk'>('single')
  const [bulkText, setBulkText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setTab('single')
    setBulkText('')
    if (editingCategory) {
      setName(editingCategory.name)
      setEmoji(editingCategory.emoji)
      setDescription(editingCategory.description)
      setAccent(editingCategory.accent)
      setWords(
        editingCategory.words.length > 0
          ? editingCategory.words.map((w) => ({
              word: w.word,
              hint: w.hint ?? '',
              undercover: w.undercover ?? '',
            }))
          : [{ word: '', hint: '', undercover: '' }]
      )
    } else {
      setName('')
      setEmoji('✨')
      setDescription('')
      setAccent('fuchsia')
      setWords([
        { word: '', hint: '', undercover: '' },
        { word: '', hint: '', undercover: '' },
        { word: '', hint: '', undercover: '' },
      ])
    }
  }, [open, editingCategory])

  if (!open) return null

  const updateWordRow = (
    index: number,
    field: keyof WordEntry,
    value: string
  ) => {
    setWords((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    )
  }

  const addRow = () => {
    setWords((prev) => [...prev, { word: '', hint: '', undercover: '' }])
  }

  const removeRow = (index: number) => {
    setWords((prev) =>
      prev.length <= 1
        ? [{ word: '', hint: '', undercover: '' }]
        : prev.filter((_, idx) => idx !== index)
    )
  }

  const handleBulkAppend = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)

    if (lines.length === 0) return

    const parsed: WordEntry[] = lines
      .map((line) => {
        const parts = line.split(/[:;|]/).map((p) => p.trim())
        return {
          word: parts[0] || '',
          hint: parts[1] || '',
          undercover: parts[2] || '',
        }
      })
      .filter((entry) => entry.word.length > 0)

    if (parsed.length === 0) return

    setWords((prev) => {
      const existingNonEmpty = prev.filter((w) => w.word.trim().length > 0)
      return [...existingNonEmpty, ...parsed]
    })
    setBulkText('')
    setTab('single')
  }

  const handleSubmit = () => {
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Bitte gib deiner Kategorie einen Namen.')
      return
    }

    const cleanWords: WordEntry[] = words
      .map((w) => ({
        word: w.word.trim(),
        hint: w.hint.trim(),
        undercover: w.undercover?.trim() || undefined,
      }))
      .filter((w) => w.word.length > 0)

    if (cleanWords.length < 3) {
      setError('Füge mindestens 3 Wörter hinzu, damit man gut spielen kann.')
      return
    }

    const category: Category = {
      id:
        editingCategory?.id ??
        `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      emoji: emoji.trim() || '✨',
      description:
        description.trim() || 'Eigene Wörterliste für Insider & Freunde',
      accent,
      isCustom: true,
      words: cleanWords,
    }

    onSave(category)
    onClose()
  }

  const validWordCount = words.filter((w) => w.word.trim().length > 0).length

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-slide-up flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 text-lg shadow-lg">
              {emoji || '✨'}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                  {editingCategory
                    ? 'Wörterliste bearbeiten'
                    : 'Eigene Wörterliste erstellen'}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  <Sparkles className="h-3 w-3" /> PRO
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Insider, Freundeskreis oder Themen-Special – lokal gespeichert & teilbar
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

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          {/* Metadata */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Kategorie-Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="z. B. Unsere WG-Insider"
                maxLength={32}
                className="w-full rounded-2xl border border-white/10 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-fuchsia-400/70"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Kurzbeschreibung
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="z. B. Alles aus dem Sommerurlaub"
                maxLength={60}
                className="w-full rounded-2xl border border-white/10 bg-black/35 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-fuchsia-400/70"
              />
            </div>
          </div>

          {/* Emoji & Color */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Emoji-Icon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EMOJI_PRESETS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setEmoji(em)}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-base transition ${
                      emoji === em
                        ? 'scale-105 bg-fuchsia-500/30 ring-2 ring-fuchsia-400'
                        : 'bg-white/5 hover:bg-white/15'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Akzentfarbe
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {ACCENT_LIST.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccent(item.id)}
                    title={item.label}
                    className={`h-7 w-7 rounded-full ${item.swatch} transition ${
                      accent === item.id
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0c0e1d]'
                        : 'opacity-65 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tabs: Single vs Bulk */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="inline-flex rounded-2xl border border-white/10 bg-black/30 p-1">
              <button
                type="button"
                onClick={() => setTab('single')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'single'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ListPlus className="h-3.5 w-3.5" />
                Wörter-Editor ({validWordCount})
              </button>
              <button
                type="button"
                onClick={() => setTab('bulk')}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  tab === 'bulk'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Schnell-Import (Text)
              </button>
            </div>
            {tab === 'single' && (
              <button
                type="button"
                onClick={addRow}
                className="flex items-center gap-1 rounded-xl bg-fuchsia-500/20 px-3 py-1.5 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/30"
              >
                <Plus className="h-3.5 w-3.5" />
                Wort hinzufügen
              </button>
            )}
          </div>

          {tab === 'single' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-[1fr_1fr_auto] gap-2 px-1 text-[11px] font-semibold text-slate-400">
                <span>Geheimwort *</span>
                <span>Hint-Wort für Imposter (optional)</span>
                <span className="w-8" />
              </div>
              {words.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_1fr_auto] items-center gap-2"
                >
                  <input
                    type="text"
                    value={row.word}
                    onChange={(e) => updateWordRow(idx, 'word', e.target.value)}
                    placeholder={`Wort #${idx + 1}`}
                    className="w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400/70"
                  />
                  <input
                    type="text"
                    value={row.hint}
                    onChange={(e) => updateWordRow(idx, 'hint', e.target.value)}
                    placeholder="z. B. vager Hinweis"
                    className="w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/70"
                  />
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                    aria-label="Zeile entfernen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addRow}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-fuchsia-400/50 hover:bg-white/[0.03] hover:text-white"
              >
                <Plus className="h-4 w-4" />
                Weiteres Wort anhängen
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 p-3.5">
              <p className="text-xs text-slate-300">
                Eine Zeile pro Wort. Trenne optional das Hint-Wort mit einem{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-300">
                  :
                </code>{' '}
                (z.&nbsp;B.{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-200">
                  Pizza : Steinofen
                </code>
                ).
              </p>
              <textarea
                rows={7}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={`Biergarten : Maßkrug\nWG-Party : Nachbarn\nStrandurlaub : Sonnenbrand\nKaffeemaschine : Morgens`}
                className="w-full rounded-2xl border border-white/10 bg-black/40 p-3 text-sm text-white placeholder-slate-500 outline-none focus:border-fuchsia-400/70"
              />
              <button
                type="button"
                onClick={handleBulkAppend}
                className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Zeilen in die Liste übernehmen
              </button>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
          >
            Abbrechen
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 py-3 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/25 transition active:scale-[0.98]"
          >
            Liste speichern ({validWordCount} Wörter)
          </button>
        </div>
      </div>
    </div>
  )
}
