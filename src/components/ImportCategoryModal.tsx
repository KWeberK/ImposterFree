import { useRef, useState } from 'react'
import { X, Upload, Download } from 'lucide-react'
import type { Category } from '../types/game'
import { decodeCategoryShareCode } from '../utils/storage'

interface ImportCategoryModalProps {
  open: boolean
  onClose: () => void
  onImport: (category: Category) => void
}

export function ImportCategoryModal({
  open,
  onClose,
  onImport,
}: ImportCategoryModalProps) {
  const [rawInput, setRawInput] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const tryImport = (text: string) => {
    setError('')
    try {
      const cat = decodeCategoryShareCode(text)
      onImport(cat)
      setRawInput('')
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Konnte Code oder JSON nicht lesen.'
      )
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        tryImport(reader.result)
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-slide-up w-full max-w-md rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
              <Download className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Wörterliste importieren
              </h2>
              <p className="text-xs text-slate-400">
                Share-Code (IMP1-...) oder JSON einfügen
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <textarea
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="IMP1-eyJ2IjoxLCJuIjoi... oder JSON hier einfügen"
          className="w-full rounded-2xl border border-white/10 bg-black/40 p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400/70"
        />

        <div className="mt-3">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-cyan-400/50 hover:bg-white/[0.03] hover:text-white"
          >
            <Upload className="h-4 w-4" />
            Oder JSON-Datei auswählen
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10"
          >
            Abbrechen
          </button>
          <button
            type="button"
            disabled={!rawInput.trim()}
            onClick={() => tryImport(rawInput)}
            className="flex-1 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg transition disabled:opacity-40"
          >
            Importieren
          </button>
        </div>
      </div>
    </div>
  )
}
