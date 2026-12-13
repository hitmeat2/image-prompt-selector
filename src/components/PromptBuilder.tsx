import { useEffect, useRef, useState } from 'react'
import { Check, ClipboardCopy, Trash2, X } from 'lucide-react'
import type { Term } from '../types'
import { copyTextToClipboard } from '../utils/clipboard'

interface PromptBuilderProps {
  basePrompt: string
  onBasePromptChange: (value: string) => void
  selectedTerms: Term[]
  onRemoveTerm: (termId: string) => void
  onClearAll: () => void
  assembledPrompt: string
}

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * Fixed bottom dock: the user's own description, the chips they picked, a live
 * preview of the assembled prompt, and the copy / clear actions.
 */
export function PromptBuilder({
  basePrompt,
  onBasePromptChange,
  selectedTerms,
  onRemoveTerm,
  onClearAll,
  assembledPrompt,
}: PromptBuilderProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const timeoutRef = useRef<number | undefined>(undefined)

  // Clear the pending "Copied!" reset if the component unmounts first.
  useEffect(() => () => window.clearTimeout(timeoutRef.current), [])

  const hasContent = assembledPrompt.length > 0

  async function handleCopy() {
    const ok = await copyTextToClipboard(assembledPrompt)
    setCopyState(ok ? 'copied' : 'failed')
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setCopyState('idle'), 2000)
  }

  function handleClearAll() {
    if (!hasContent) return
    // Destructive: confirm before discarding the user's typed prompt and picks.
    if (window.confirm('Clear your prompt text and all selected descriptors?')) {
      onClearAll()
    }
  }

  return (
    <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-800 bg-slate-900/95 backdrop-blur">
      <div className="mx-auto max-w-6xl space-y-2 px-6 py-3">
        <div className="flex items-start gap-3">
          <textarea
            value={basePrompt}
            onChange={(e) => onBasePromptChange(e.target.value)}
            rows={2}
            placeholder="Describe your image, then click descriptors above to add them..."
            className="min-h-[3.5rem] flex-1 resize-y rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex w-40 shrink-0 flex-col gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!hasContent}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
            >
              {copyState === 'copied' ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Copied!
                </>
              ) : copyState === 'failed' ? (
                <>
                  <X className="h-3.5 w-3.5" /> Copy failed
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" /> Copy Prompt
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={!hasContent}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-600 disabled:cursor-not-allowed disabled:border-slate-800 disabled:text-slate-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear All
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-500">
            {selectedTerms.length === 0
              ? 'No descriptors selected'
              : `${selectedTerms.length} selected`}
          </span>
          {selectedTerms.map((term) => (
            <button
              key={term.id}
              type="button"
              onClick={() => onRemoveTerm(term.id)}
              title={`Remove ${term.descriptor}`}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-1 text-[11px] text-indigo-200 ring-1 ring-indigo-500/40 transition hover:bg-indigo-500/30"
            >
              {term.descriptor}
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>

        <p className="max-h-16 overflow-y-auto rounded-md bg-slate-950 px-3 py-2 font-mono text-[11px] leading-relaxed break-words text-slate-300 select-all">
          {hasContent ? assembledPrompt : 'Your prompt will appear here.'}
        </p>
      </div>
    </footer>
  )
}
