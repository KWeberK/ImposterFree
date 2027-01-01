import type { AccentColor } from '../types/game'

export const ACCENT_STYLES: Record<
  AccentColor,
  {
    selectedBorder: string
    selectedBg: string
    glow: string
    badge: string
    dot: string
  }
> = {
  rose: {
    selectedBorder: 'border-rose-400/70',
    selectedBg: 'bg-rose-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(244,63,94,0.55)]',
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
    dot: 'bg-rose-500',
  },
  fuchsia: {
    selectedBorder: 'border-fuchsia-400/70',
    selectedBg: 'bg-fuchsia-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(217,70,239,0.55)]',
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/30',
    dot: 'bg-fuchsia-500',
  },
  violet: {
    selectedBorder: 'border-violet-400/70',
    selectedBg: 'bg-violet-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(139,92,246,0.55)]',
    badge: 'bg-violet-500/20 text-violet-200 border-violet-400/30',
    dot: 'bg-violet-500',
  },
  cyan: {
    selectedBorder: 'border-cyan-400/70',
    selectedBg: 'bg-cyan-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(6,182,212,0.55)]',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30',
    dot: 'bg-cyan-500',
  },
  emerald: {
    selectedBorder: 'border-emerald-400/70',
    selectedBg: 'bg-emerald-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(16,185,129,0.55)]',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    dot: 'bg-emerald-500',
  },
  amber: {
    selectedBorder: 'border-amber-400/70',
    selectedBg: 'bg-amber-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(245,158,11,0.55)]',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
    dot: 'bg-amber-500',
  },
  orange: {
    selectedBorder: 'border-orange-400/70',
    selectedBg: 'bg-orange-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(249,115,22,0.55)]',
    badge: 'bg-orange-500/20 text-orange-200 border-orange-400/30',
    dot: 'bg-orange-500',
  },
  sky: {
    selectedBorder: 'border-sky-400/70',
    selectedBg: 'bg-sky-500/15',
    glow: 'shadow-[0_0_24px_-6px_rgba(14,165,233,0.55)]',
    badge: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
    dot: 'bg-sky-500',
  },
}

export const ACCENT_LIST: { id: AccentColor; label: string; swatch: string }[] = [
  { id: 'fuchsia', label: 'Neon Pink', swatch: 'bg-fuchsia-500' },
  { id: 'rose', label: 'Rot', swatch: 'bg-rose-500' },
  { id: 'violet', label: 'Violett', swatch: 'bg-violet-500' },
  { id: 'cyan', label: 'Cyan', swatch: 'bg-cyan-500' },
  { id: 'emerald', label: 'Smaragd', swatch: 'bg-emerald-500' },
  { id: 'amber', label: 'Gold', swatch: 'bg-amber-500' },
  { id: 'orange', label: 'Orange', swatch: 'bg-orange-500' },
  { id: 'sky', label: 'Himmel', swatch: 'bg-sky-500' },
]
