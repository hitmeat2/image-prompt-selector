import type { PersistedAppState, PromptFormat } from '../types'

/** Namespaced so the app can share a file:// or web-server origin with other apps. */
const PREFIX = 'image_prompt_selector_v1_'
const STATE_KEY = 'state'

export const SCHEMA_VERSION = 1

const PROMPT_FORMATS: PromptFormat[] = ['compact', 'detailed', 'json']

export const DEFAULT_APP_STATE: PersistedAppState = {
  schemaVersion: SCHEMA_VERSION,
  selectedCategoryId: 'all',
  query: '',
  basePrompt: '',
  selectedTermIds: [],
  promptFormat: 'compact',
}

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

export function safeSetItem(key: string, value: string): boolean {
  try {
    localStorage.setItem(PREFIX + key, value)
    return true
  } catch {
    // SecurityError (storage blocked) or QuotaExceededError
    return false
  }
}

export function loadJson<T>(key: string, fallback: T): T {
  const raw = safeGetItem(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    // Corrupted value: fall back rather than crash on load
    return fallback
  }
}

/**
 * Synchronous hydration for useState(() => ...): no spinner, no first-render flicker.
 * Every field is validated on its own, so a value written by an older build that
 * lacked basePrompt / selectedTermIds still loads cleanly.
 */
export function loadPersistedState(): PersistedAppState {
  const stored = loadJson<Partial<PersistedAppState>>(STATE_KEY, {})
  return {
    schemaVersion: SCHEMA_VERSION,
    selectedCategoryId:
      typeof stored.selectedCategoryId === 'string'
        ? stored.selectedCategoryId
        : DEFAULT_APP_STATE.selectedCategoryId,
    query: typeof stored.query === 'string' ? stored.query : DEFAULT_APP_STATE.query,
    basePrompt:
      typeof stored.basePrompt === 'string' ? stored.basePrompt : DEFAULT_APP_STATE.basePrompt,
    selectedTermIds: Array.isArray(stored.selectedTermIds)
      ? stored.selectedTermIds.filter((id): id is string => typeof id === 'string')
      : DEFAULT_APP_STATE.selectedTermIds,
    promptFormat:
      typeof stored.promptFormat === 'string' &&
      PROMPT_FORMATS.includes(stored.promptFormat as PromptFormat)
        ? (stored.promptFormat as PromptFormat)
        : DEFAULT_APP_STATE.promptFormat,
  }
}

/** Returns false when the browser refused the write (blocked storage, full quota). */
export function savePersistedState(state: PersistedAppState): boolean {
  return safeSetItem(STATE_KEY, JSON.stringify(state))
}

/** Removes this app's saved state. Leaves other apps on the origin untouched. */
export function clearPersistedState(): boolean {
  try {
    localStorage.removeItem(PREFIX + STATE_KEY)
    return true
  } catch {
    return false
  }
}
