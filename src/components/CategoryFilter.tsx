import { Tag } from 'lucide-react'
import type { Category } from '../types'

interface CategoryFilterProps {
  categories: Category[]
  totalTerms: number
  selectedCategoryId: string
  onSelect: (categoryId: string) => void
}

/** The pill row: "All (282)" plus one pill per category, each showing its own count. */
export function CategoryFilter({
  categories,
  totalTerms,
  selectedCategoryId,
  onSelect,
}: CategoryFilterProps) {
  return (
    <section className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect('all')}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
          selectedCategoryId === 'all'
            ? 'bg-indigo-500 text-white'
            : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
        }`}
      >
        <Tag className="h-3.5 w-3.5" />
        All ({totalTerms})
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onSelect(category.id)}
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
  )
}
