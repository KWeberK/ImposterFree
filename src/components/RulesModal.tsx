import { X, Eye, MessageCircle, Vote, Sparkles, ShieldAlert } from 'lucide-react'

interface RulesModalProps {
  open: boolean
  onClose: () => void
}

export function RulesModal({ open, onClose }: RulesModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel animate-slide-up relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-cyan-500 text-lg shadow-lg">
              🕵️
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                So funktioniert IMPOSTER
              </h2>
              <p className="text-xs text-slate-400">
                Kurzanleitung für eure Party-Runde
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

        <div className="space-y-4 text-sm text-slate-200">
          <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">1. Geheime Rollen aufdecken</h3>
              <p className="mt-1 text-slate-300">
                Reicht das Gerät reihum weiter. Jeder hält seine Karte gedrückt, um sie
                geheim aufzudecken: Die <strong>Crew</strong> sieht das geheime Wort, der{' '}
                <strong className="text-rose-400">Imposter</strong> kennt es nicht!
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">2. Hint-Wort & Modi</h3>
              <p className="mt-1 text-slate-300">
                Ihr könnt einstellen, ob der Imposter gar keinen Hinweis, nur die{' '}
                <strong>Kategorie</strong> oder ein cleveres <strong>Hint-Wort</strong>{' '}
                bekommt (z.&nbsp;B. <em>„Steinofen“</em> bei <em>„Pizza“</em>). Im{' '}
                <strong>Undercover-Modus</strong> weiß der Imposter nicht einmal, dass er
                der Imposter ist!
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">3. Hinweise geben & bluffen</h3>
              <p className="mt-1 text-slate-300">
                Die App wählt zufällig, wer anfängt. Reihum nennt jeder <strong>ein Wort</strong>{' '}
                oder einen kurzen Hinweis zum Geheimwort. Nicht zu offensichtlich (sonst
                errät der Imposter es), aber klar genug, damit du nicht verdächtig wirkst!
              </p>
            </div>
          </div>

          <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
              <Vote className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-white">4. Abstimmen & Letzte Chance</h3>
              <p className="mt-1 text-slate-300">
                Diskutiert und stimmt ab, wer der Imposter ist. Wird ein Unschuldiger
                gewählt, gewinnt der Imposter! Wird der Imposter enttarnt, bekommt er mit
                aktivierter <strong>Last-Chance-Regel</strong> noch einen Versuch, das
                Geheimwort zu erraten und den Sieg zu stehlen.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-fuchsia-400/25 bg-fuchsia-500/10 p-3.5 text-xs text-fuchsia-100">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300" />
            <p>
              <strong>Chaos-Modus (Pro-Feature):</strong> Schaltet zufällige
              Imposter-Anzahlen frei – und optional sogar seltene Schock-Runden, in denen{' '}
              <em>alle</em> oder <em>niemand</em> der Imposter ist!
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 py-3.5 font-semibold text-white shadow-lg shadow-fuchsia-500/25 transition active:scale-[0.98]"
        >
          Verstanden, los geht’s!
        </button>
      </div>
    </div>
  )
}
