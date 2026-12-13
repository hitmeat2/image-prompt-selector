import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Search, Sparkles, Tag } from 'lucide-react'
import { SEED_TAXONOMY } from './data/seed-taxonomy'
import { SCHEMA_VERSION, loadPersistedState, savePersistedState } from './utils/storage'

function App() {
  // Synchronous hydration: the saved filter and search are on screen in the
  // first render, so there is no spinner and no flicker.
  const [hydrated] = useState(loadPersistedState)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(hydrated.selectedCategoryId)
  const [query, setQuery] = useState(hydrated.query)
  const [storageBlocked, setStorageBlocked] = useState(false)

  // Persist on every change. A refused write flips the banner rather than throwing.
  useEffect(() => {
    const saved = savePersistedState({
      schemaVersion: SCHEMA_VERSION,
      selectedCategoryId,
      query,
    })
    setStorageBlocked(!saved)
  }, [selectedCategoryId, query])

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
            storage clear your filter and search when the tab closes.
          </span>
        </div>
      )}

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-6">
        <section className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategoryId('all')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              selectedCategoryId === 'all'
                ? 'bg-indigo-500 text-white'
                : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            All ({SEED_TAXONOMY.totalTerms})
          </button>
          {SEED_TAXONOMY.categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategoryId(category.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                selectedCategoryId === category.id
                  ? 'bg-indigo-500 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </section>

        <section>
          <div className="mb-3 text-xs text-slate-400">
            Showing {filteredTerms.length} of {SEED_TAXONOMY.totalTerms} terms
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTerms.map((term) => (
              <div
                key={term.id}
                title={term.definition}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white">
                    {term.descriptor}
                  </h2>
                  <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                    {term.category}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {term.definition}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
