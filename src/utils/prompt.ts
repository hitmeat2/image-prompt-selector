import type { PromptFormat, Term } from '../types'

/**
 * Prompt assembly. Pure functions only, so the output can be reasoned about and
 * tested without a browser.
 */

/** Stable Diffusion / SDXL truncate at CLIP's 77-token context window. */
export const CLIP_TOKEN_LIMIT = 77

/**
 * Joins the user's own description and the selected descriptors into one prompt.
 * Empty or whitespace-only parts are dropped, so a prompt with no base text is
 * just the descriptors, and no stray ", " is ever emitted.
 */
export function assemblePrompt(basePrompt: string, descriptors: string[]): string {
  return [basePrompt, ...descriptors]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(', ')
}

/** Adds a full stop unless the text already ends in sentence punctuation. */
function endWithPeriod(text: string): string {
  const trimmed = text.trim()
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

/**
 * Sentence-per-descriptor form that carries each term's category and its full
 * definition, for generators with LLM/T5 text encoders (Flux, DALL-E 3,
 * Midjourney v6+) that reward long natural language.
 */
export function assembleDetailedPrompt(basePrompt: string, terms: Term[]): string {
  const parts: string[] = []
  const base = basePrompt.trim()
  if (base.length > 0) parts.push(endWithPeriod(base))
  for (const term of terms) {
    parts.push(endWithPeriod(`${term.category}: ${term.descriptor} — ${term.definition}`))
  }
  return parts.join(' ')
}

/**
 * Structured form for handing to a language model, or for saving a prompt
 * recipe. Deliberately compact: descriptors and categories only, no definitions,
 * because a model already knows these terms and the extra bulk costs context.
 * Not intended to be pasted into an image generator.
 */
export function assemblePromptJson(basePrompt: string, terms: Term[]): string {
  return JSON.stringify(
    {
      basePrompt: basePrompt.trim(),
      terms: terms.map((term) => ({ descriptor: term.descriptor, category: term.category })),
    },
    null,
    2,
  )
}

/** Dispatches to the format the user selected in the prompt dock. */
export function buildPrompt(format: PromptFormat, basePrompt: string, terms: Term[]): string {
  switch (format) {
    case 'detailed':
      return assembleDetailedPrompt(basePrompt, terms)
    case 'json':
      return assemblePromptJson(basePrompt, terms)
    case 'compact':
    default:
      return assemblePrompt(
        basePrompt,
        terms.map((term) => term.descriptor),
      )
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  return trimmed.length === 0 ? 0 : trimmed.split(/\s+/).length
}

/**
 * Rough token estimate at ~1.3 tokens per word. Deliberately approximate: it
 * exists to warn before CLIP truncation, not to match any one tokenizer.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(countWords(text) * 1.3)
}
