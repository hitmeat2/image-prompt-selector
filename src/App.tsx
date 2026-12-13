import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Search, Sparkles } from 'lucide-react'
import { SEED_TAXONOMY } from './data/seed-taxonomy'
import { CategoryFilter } from './components/CategoryFilter'
import { PromptBuilder } from './components/PromptBuilder'
import { TermCard } from './components/TermCard'
import { SCHEMA_VERSION, loadPersistedState, savePersistedState } from './utils/storage'
import { buildPrompt } from './utils/prompt'
import type { PromptFormat } from './types'

function App() {
  // Synchronous hydration: the saved filter, search, prompt text and picks are on
  // screen in the first render, so there is no spinner and no flicker.
  const [hydrated] = useState(loadPersistedState)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(hydrated.selectedCategoryId)
  const [query, setQuery] = useState(hydrated.query)
  const [basePrompt, setBasePrompt] = useState(hydrated.basePrompt)
  const [selectedTermIds, setSelectedTermIds] = useState<string[]>(() =>
    // Drop ids that no longer exist, e.g. after the taxonomy was regenerated.
    hydrated.selectedTermIds.filter((id) => SEED_TAXONOMY.terms.some((term) => term.id === id)),
  )
  const [promptFormat, setPromptFormat] = useState<PromptFormat>(hydrated.promptFormat)
  const [storageBlocked, setStorageBlocked] = useState(false)

  // Persist on every change. A refused write flips the banner rather than throwing.
  useEffect(() => {
    const saved = savePersistedState({
      schemaVersion: SCHEMA_VERSION,
      selectedCategoryId,
      query,
      basePrompt,
      selectedTermIds,
      promptFormat,
    })
    setStorageBlocked(!saved)
  }, [selectedCategoryId, query, basePrompt, selectedTermIds, promptFormat])

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase()
    return SEED_TAXONOMY.terms.filter((term) => {
      if (selectedCategoryId !== 'all' && term.categoryId !== selectedCategoryId) {
        return false
      }
      if (!q) return true
      return (
        term.descriptor.toLowerCase().includes(q) ||
        term.definition.toLowerCase().includes(q) ||
        term.category.toLowerCase().includes(q)
      )
    })
  }, [query, selectedCategoryId])

  // Selected chips keep the order the user picked them, not taxonomy order.
  const selectedTerms = useMemo(
    () =>
      selectedTermIds
        .map((id) => SEED_TAXONOMY.terms.find((term) => term.id === id))
        .filter((term) => term !== undefined),
    [selectedTermIds],
  )

  const assembledPrompt = useMemo(
    () => buildPrompt(promptFormat, basePrompt, selectedTerms),
    [promptFormat, basePrompt, selectedTerms],
  )

  function toggleTerm(termId: string) {
    setSelectedTermIds((current) =>
      current.includes(termId) ? current.filter((id) => id !== termId) : [...current, termId],
    )
  }

  function removeTerm(termId: string) {
    setSelectedTermIds((current) => current.filter((id) => id !== termId))
  }

  function clearAll() {
    setSelectedTermIds([])
    setBasePrompt('')
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white">
                Image Prompt Selector
              </h1>
              <p className="text-xs text-slate-400">
                Seed Dataset: {SEED_TAXONOMY.totalTerms} descriptors across{' '}
                {SEED_TAXONOMY.totalCategories} categories
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search descriptors or definitions..."
              className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>
      </header>

      {storageBlocked && (
        <div
          role="status"
          className="border-b border-amber-500/30 bg-amber-500/10 px-6 py-2 text-xs text-amber-200"
        >
          <span className="mx-auto flex max-w-6xl items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Changes aren&apos;t being saved in this browser. Private windows and blocked site
            storage clear your prompt, picks, filter and search when the tab closes.
          </span>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-6 pb-64">
        <CategoryFilter
          categories={SEED_TAXONOMY.categories}
          totalTerms={SEED_TAXONOMY.totalTerms}
          selectedCategoryId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
        />

        <section>
          <div className="mb-3 text-xs text-slate-400">
            Showing {filteredTerms.length} of {SEED_TAXONOMY.totalTerms} terms
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTerms.map((term) => (
              <TermCard
                key={term.id}
                term={term}
                isSelected={selectedTermIds.includes(term.id)}
                onToggle={toggleTerm}
              />
            ))}
          </div>
        </section>
      </main>

      <PromptBuilder
        basePrompt={basePrompt}
        onBasePromptChange={setBasePrompt}
        selectedTerms={selectedTerms}
        onRemoveTerm={removeTerm}
        onClearAll={clearAll}
        assembledPrompt={assembledPrompt}
        format={promptFormat}
        onFormatChange={setPromptFormat}
      />
    </div>
  )
}

export default App
