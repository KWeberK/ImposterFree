import { useState } from 'react'
import { X, Eye, EyeOff, Share2, Pencil, Trash2, Check, Download } from 'lucide-react'
import type { Category } from '../types/game'
import { encodeCategoryShareCode } from '../utils/storage'

interface CategoryPreviewModalProps {
  category: Category | null
  onClose: () => void
  onEdit?: (category: Category) => void
  onDelete?: (categoryId: string) => void
}

export function CategoryPreviewModal({
  category,
  onClose,
  onEdit,
  onDelete,
}: CategoryPreviewModalProps) {
  const [revealWords, setRevealWords] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!category) return null

  const handleCopyShareCode = async () => {
    try {
      const code = encodeCategoryShareCode(category)
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            name: category.name,
            emoji: category.emoji,
            description: category.description,
            accent: category.accent,
            words: category.words,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `imposter-${category.name.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-slide-up flex max-h-[86vh] w-full max-w-lg flex-col rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
              {category.emoji}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-white">
                  {category.name}
                </h2>
                {category.isCustom && (
                  <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-fuchsia-200 uppercase">
                    Custom
                  </span>
                )}
                {category.isPro && (
                  <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-200 uppercase">
                    Pro
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                {category.words.length} Wörter · {category.description}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            aria-label="Schließen"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => setRevealWords((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            {revealWords ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-cyan-300" />
                Wörter verbergen (Spoiler-Schutz)
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-cyan-300" />
                Wörter & Hints anzeigen
              </>
            )}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyShareCode}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              title="Share-Code kopieren"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Kopiert!</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  Code teilen
                </>
              )}
            </button>
            <button
              onClick={handleExportJson}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10"
              title="Als JSON exportieren"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-black/25 p-3">
          {!revealWords ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="mb-2 text-3xl">🙈</div>
              <p className="text-sm font-semibold text-white">
                Spoiler-Schutz aktiv
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-400">
                Klicke oben auf „Wörter & Hints anzeigen“, falls du die{' '}
                {category.words.length} Begriffe ansehen möchtest.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {category.words.map((entry, idx) => (
                <div
                  key={`${entry.word}-${idx}`}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2"
                >
                  <div className="text-sm font-semibold text-white">
                    {entry.word}
                  </div>
                  <div className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-slate-400">
                    <span>
                      Hint:{' '}
                      <strong className="text-amber-300">
                        {entry.hint || '—'}
                      </strong>
                    </span>
                    {entry.undercover && (
                      <span>
                        · UC:{' '}
                        <strong className="text-cyan-300">
                          {entry.undercover}
                        </strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {category.isCustom && (
          <div className="mt-4 flex gap-2.5">
            {onEdit && (
              <button
                onClick={() => {
                  onClose()
                  onEdit(category)
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-purple-500 py-3 text-sm font-semibold text-white transition hover:opacity-95"
              >
                <Pencil className="h-4 w-4" />
                Liste bearbeiten
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => {
                  onDelete(category.id)
                  onClose()
                }}
                className="flex items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                <Trash2 className="h-4 w-4" />
                Löschen
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
