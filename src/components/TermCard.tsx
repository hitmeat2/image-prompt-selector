import { Check, Plus } from 'lucide-react'
import type { Term } from '../types'

interface TermCardProps {
  term: Term
  isSelected: boolean
  onToggle: (termId: string) => void
}

/**
 * One descriptor in the results grid. The whole card is the toggle, so the click
 * target is large; selection is shown by an indigo ring plus a check badge.
 */
export function TermCard({ term, isSelected, onToggle }: TermCardProps) {
  return (
    <button
      type="button"
      onClick={() => onToggle(term.id)}
      title={term.definition}
      aria-pressed={isSelected}
      className={`rounded-xl border p-4 text-left transition ${
        isSelected
          ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40'
          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-semibold text-white">{term.descriptor}</h2>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] ${
            isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
          }`}
        >
          {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {term.category}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">{term.definition}</p>
    </button>
  )
}
