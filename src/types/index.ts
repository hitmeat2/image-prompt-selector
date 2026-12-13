export interface Category {
  id: string
  name: string
  slug: string
  count: number
  accent: string
  isCustom: boolean
}

export interface Term {
  id: string
  index: number
  descriptor: string
  categoryId: string
  category: string
  definition: string
  isCustom: boolean
}

export interface SeedTaxonomy {
  version: string
  source: string
  generatedAt: string
  totalCategories: number
  totalTerms: number
  categories: Category[]
  terms: Term[]
}

export type GeneratorMode = 'midjourney' | 'stable-diffusion' | 'flux'

export interface SelectedTerm {
  termId: string
  descriptor: string
  categoryId: string
  weight: number
}

export interface PromptConfig {
  basePrompt: string
  negativePrompt: string
  mode: GeneratorMode
  selectedTerms: SelectedTerm[]
  aspectRatio?: string
  stylize?: number
}

/**
 * Everything written to localStorage key `image_prompt_selector_v1_state`.
 * Bump SCHEMA_VERSION in src/utils/storage.ts and migrate on load if this shape
 * changes incompatibly.
 */
export interface PersistedAppState {
  schemaVersion: number
  selectedCategoryId: string
  query: string
}
