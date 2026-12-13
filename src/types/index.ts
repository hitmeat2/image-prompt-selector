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

/** Output shape chosen in the prompt dock. */
export type PromptFormat = 'compact' | 'detailed' | 'json'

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
 * changes incompatibly. Adding a new field with a safe per-field default (as
 * basePrompt and selectedTermIds were) is backward compatible and needs no bump:
 * loadPersistedState() validates each field independently.
 */
export interface PersistedAppState {
  schemaVersion: number
  selectedCategoryId: string
  query: string
  basePrompt: string        // The user's own description, typed into the prompt builder
  selectedTermIds: string[] // Term.id values, in the order the user picked them
  promptFormat: PromptFormat // Which output format the dock is showing
}
