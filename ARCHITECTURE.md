# Image Prompt Selector — Architecture & Data Model

> **Project:** Image Prompt Selector  
> **Source Root:** `<app-root>`  
> **Stack:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4 + `lucide-react` + Single-File Standalone HTML Bundler  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## 1. Data Schema Definitions (`src/types/index.ts`)

```typescript
export interface Category {
  id: string          // Slug of the category name, e.g. "camera-technique"
  name: string        // Display name exactly as in Taxonomy Details.md, e.g. "Camera / Technique"
  slug: string        // Same value as id; kept separate for future routing
  count: number       // Number of terms in this category (sums to 282)
  accent: string      // Tailwind color family from CATEGORY_ACCENTS, e.g. "sky" (not yet rendered)
  isCustom: boolean   // false for every generated term; true is reserved for user-added categories (planned)
}

export interface Term {
  id: string          // "<categorySlug>--<descriptorSlug>", with "-<index>" appended on collision
  index: number       // Row number from the source Markdown table (1-282)
  descriptor: string  // The word or phrase the user puts in a prompt, e.g. "worn / distressed cloth"
  categoryId: string  // Foreign key to Category.id
  category: string    // Denormalized Category.name, so cards render without a lookup
  definition: string  // One-sentence meaning, shown in the card body and the hover tooltip
  isCustom: boolean   // false for every generated term; true is reserved for user-added terms (planned)
}

export interface SeedTaxonomy {
  version: string          // Payload schema version written by the generator, currently "1.0.0"
  source: string           // Base name of the parsed file, currently "Taxonomy Details.md"
  generatedAt: string      // ISO timestamp of the last npm run parse-taxonomy
  totalCategories: number  // 14
  totalTerms: number       // 282
  categories: Category[]
  terms: Term[]
}

export type GeneratorMode = 'midjourney' | 'stable-diffusion' | 'flux'  // (planned) target generator presets

export interface SelectedTerm {   // (planned) one chip in the prompt builder
  termId: string
  descriptor: string
  categoryId: string
  weight: number
}

export interface PromptConfig {   // (planned) the assembled prompt
  basePrompt: string
  negativePrompt: string
  mode: GeneratorMode
  selectedTerms: SelectedTerm[]
  aspectRatio?: string
  stylize?: number
}

export interface PersistedAppState {
  schemaVersion: number      // Must equal SCHEMA_VERSION in storage.ts; bump on an incompatible shape change
  selectedCategoryId: string // "all" or a Category.id
  query: string              // Raw text in the search box
}
```

`GeneratorMode`, `SelectedTerm` and `PromptConfig` are declared but not yet consumed by any component. They are the contract for the prompt builder described in `IDEA.md`.

---

## 2. Term Keying & Browser Persistence (`scripts/parse-taxonomy.js`, `src/utils/storage.ts`)

### Term ID Scheme

Term ids are **generated at build time**, not hashed at runtime, because the taxonomy ships with the app instead of being imported by the user:

```text
"Camera / Technique" + "Dutch Angle (Canted)"
      │                     │
      ▼ slugify             ▼ slugify
"camera-technique"  --  "dutch-angle-canted"
      └──────────┬──────────┘
                 ▼
     "camera-technique--dutch-angle-canted"
                 │
                 ▼ (only if that exact id already exists)
     "camera-technique--dutch-angle-canted-57"   ← source row index appended
```

No collision suffix is present in the current dataset: all 282 ids are unique on the first attempt.

`slugify` lowercases, strips quotes and apostrophes, and replaces every run of non-alphanumeric characters with a single `-`.

**Why this matters:**

- Ids are stable across regenerations as long as the descriptor and category text in `Taxonomy Details.md` do not change, so anything keyed to a term id survives `npm run parse-taxonomy`.
- Renaming a descriptor changes its id. Once user-authored data is keyed to terms (planned), that rename will orphan the data and needs the migration path in section 3 of the framework's `PERSISTENCE_PATTERNS.md`.
- The framework's FNV-1a runtime fingerprint is **not** used here, and will only be needed if the app gains user-imported taxonomy files.

### `localStorage` Single-Key Storage

- **`image_prompt_selector_v1_state`:** Stores `{ schemaVersion: 1, selectedCategoryId, query }`. Written by `savePersistedState()` on every state change.
- No `_progress` or `_notes` mirror keys: the framework requires those only for apps whose main data comes from a user-imported file. This app's data is compiled in.
- Every key is written through `safeSetItem()`, which returns `false` instead of throwing on `SecurityError` (storage blocked) or `QuotaExceededError`. `App.tsx` turns that `false` into the amber banner (Debugging Index `1.3`).
- `loadJson()` returns the fallback when the stored value is missing or corrupt, so a bad value can never block startup.
- State hydrates synchronously inside `useState(loadPersistedState)` on mount (zero UI flicker) and persists on every change via `useEffect`.

```text
Browser load
     │
     ▼
useState(loadPersistedState)  ── reads image_prompt_selector_v1_state ──▶ first paint already filtered
     │
     ▼
user clicks a pill / types in search
     │
     ▼
useEffect([selectedCategoryId, query]) ──▶ savePersistedState() ──▶ true  ──▶ nothing visible
                                                               └──▶ false ──▶ amber "not saving" banner
```

---

### Clipboard Access (`src/utils/clipboard.ts`)

`copyTextToClipboard(text)` is the shared copy helper required by the framework for apps that run from `file://`. It attempts `navigator.clipboard.writeText` and, when that rejects because the page is not a secure context, falls back to a hidden off-screen `<textarea>` plus `document.execCommand('copy')`, returning a boolean either way. **No component calls it yet** — it is in place for the prompt builder *(planned)*.

---

## 3. UI Component Hierarchy

```text
App (src/App.tsx)
├── Header (<header>)
│   ├── Logo tile (lucide-react Sparkles icon)
│   ├── Title "Image Prompt Selector"
│   ├── Seed dataset line ("Seed Dataset: 282 descriptors across 14 categories")
│   └── Search input (lucide-react Search icon, type="search")
├── Storage-blocked banner (conditional, lucide-react AlertTriangle icon)
└── Main (<main>)
    ├── Category pill row
    │   ├── "All (282)" pill (lucide-react Tag icon)
    │   └── Category pill[] — one per SEED_TAXONOMY.categories entry, label "<Name> (<count>)"
    └── Results section
        ├── Count line ("Showing <n> of 282 terms")
        └── Term card grid (1 / 2 / 3 columns at base / sm: / lg:)
            └── Term card[]
                ├── Descriptor heading (<h2>)
                ├── Category badge (<span>)
                └── Definition paragraph (also the title="" hover tooltip)
```

There is no `src/components/` directory yet: every element above is rendered inline by `App.tsx`. Splitting it is the first structural change the prompt builder will require.

### Palette (measured from the rendered app)

Tailwind CSS 4 defines colors in `oklch`, so these hex values are the converted sRGB equivalents and differ slightly from Tailwind 3's published hexes.

| Role | Tailwind class | Hex |
|---|---|---|
| Page background | `bg-slate-950` | `#020618` |
| Header, cards, inactive pills | `bg-slate-900` | `#0f172b` |
| Borders, category badges | `slate-800` | `#1d293d` |
| Search input border | `border-slate-700` | `#314158` |
| Definitions, subtitle | `text-slate-400` | `#90a1b9` |
| Inactive pill text | `text-slate-300` | `#cad5e2` |
| Body text | `text-slate-100` | `#f1f5f9` |
| Active pill, focus ring, logo ring | `bg-indigo-500` | `#615fff` |
| Logo icon | `text-indigo-300` | `#a3b3ff` |
| Storage-blocked banner text | `text-amber-200` | `#fee685` |
| Storage-blocked banner border / tint | `amber-500` | `#fe9a00` |

Each category also carries an `accent` color family in the data (`emerald`, `sky`, `amber`, `teal`, `fuchsia`, `orange`, `violet`, `cyan`, `rose`, `indigo`, `yellow`, `blue`, `lime`, `pink`). **No component renders `accent` yet**; every pill and badge uses the shared slate/indigo palette above.

---

## 4. Taxonomy Generation (`scripts/parse-taxonomy.js`)

```text
Taxonomy Details.md (Obsidian note, Markdown table)
   │  | # | Descriptor | Category | Definition |
   ▼
parse-taxonomy.js   (npm run parse-taxonomy)
   │  • skips header and separator rows, and any row whose first cell is not a number
   │  • normalizes non-breaking spaces, narrow no-break spaces and non-breaking hyphens
   │  • strips surrounding ** bold markers
   │  • builds the category on first sight and increments its count
   │  • assigns the accent from the CATEGORY_ACCENTS map (fallback "slate")
   ▼
src/data/seed-taxonomy.json   (version, source, generatedAt, totals, categories[], terms[])
   ▼
src/data/seed-taxonomy.ts  →  SEED_TAXONOMY  →  App.tsx
```

Input resolution order: `--input <path>`, then the vault copy of `Taxonomy Details.md`, then a copy in the project root. The script throws if neither exists or if no rows parse. Output defaults to `src/data/seed-taxonomy.json` and can be redirected with `--output <path>`.

> The default input path inside `scripts/parse-taxonomy.js` is a real absolute path to the Obsidian vault. It is the one place in this project where that is true, and it is a developer-machine convenience, not a runtime dependency: the app itself only ever reads the generated JSON.

---

## 5. Standalone Single-File HTML Build (`scripts/build-standalone.mjs`)

1. `npm run build` (the default build) runs `build:dist`, which compiles TypeScript (`tsc -b`) and emits production CSS/JS into `dist/`.
2. `scripts/build-standalone.mjs` reads `dist/index.html`, inlines stylesheets into `<style>`, the favicon as a data URI, and module JS into `<script type="module">` (using `$`-safe replacement callbacks and escaping `</script>`), fails if any asset is left as a separate file, and writes `image-prompt-selector-standalone.html`.
3. A classic `<script>` at the top of `<head>` sets `window.__APP_VARIANT__ = "desktop"` before the app module runs.
4. Works over `http://localhost`, directly from disk (`file://`), or from any static web server, with zero external script requests.

```text
┌──────────────── image-prompt-selector-standalone.html (325.8 KB) ───────────────┐
│ <head>                                                                          │
│   <script>window.__APP_VARIANT__ = "desktop";</script>                          │
│   <link rel="icon" href="data:image/svg+xml;base64,…">                          │
│   <style> …17.97 kB Tailwind CSS… </style>                                      │
│ <body>                                                                          │
│   <div id="root"></div>                                                         │
│   <script type="module"> …302.48 kB React + app + 282-term taxonomy… </script>  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

`vite.config.ts` supplies the two settings the bundler depends on: `base: './'` for relative asset paths and `build.assetsInlineLimit: 100_000_000` so no imported asset is emitted as a separate file.
