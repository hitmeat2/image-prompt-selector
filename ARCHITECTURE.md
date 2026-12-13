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

export type PromptFormat = 'compact' | 'detailed' | 'json'  // Output shape chosen in the prompt dock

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
  basePrompt: string         // The user's own description, typed into the prompt dock
  selectedTermIds: string[]  // Term.id values, in the order the user picked them
  promptFormat: PromptFormat // Which of the three output formats the dock is showing
}
```

`GeneratorMode`, `SelectedTerm` and `PromptConfig` remain declared but unconsumed: the built prompt builder persists bare `Term.id` values, because it has no per-term weighting, negative prompt or generator mode yet. Those three types are the contract for that *(planned)* work.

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

- **`image_prompt_selector_v1_state`:** Stores `{ schemaVersion: 1, selectedCategoryId, query, basePrompt, selectedTermIds, promptFormat }`. Written by `savePersistedState()` on every state change.
- `basePrompt`, `selectedTermIds` and `promptFormat` were each added **without** bumping `v1`, because `loadPersistedState()` validates each field on its own and substitutes a default for anything missing or of the wrong type. State written by an earlier build therefore loads cleanly with an empty prompt, no selections and the compact format — additive changes, not incompatible ones.
- `promptFormat` is additionally checked against the allowed union, so an unknown value falls back to `'compact'` rather than leaving the dock in an undefined state.
- Only term **ids** are stored, never descriptor text. On load, ids that no longer exist in `SEED_TAXONOMY` are discarded, so regenerating the taxonomy can shrink a saved selection but can never produce a broken chip.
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

`copyTextToClipboard(text)` is the shared copy helper required by the framework for apps that run from `file://`. It attempts `navigator.clipboard.writeText` and, when that rejects because the page is not a secure context, falls back to a hidden off-screen `<textarea>` plus `document.execCommand('copy')`, returning a boolean either way. It is called by the **`Copy Prompt`** button in `PromptBuilder.tsx`, whose label reflects the returned boolean (**`Copied!`** or **`Copy failed`**) for two seconds.

Both paths require a genuine user gesture. A click synthesized in script without user activation returns `false`, which is correct browser behavior rather than a bug — worth knowing when automating a test of this button.

---

### Prompt Assembly (`src/utils/prompt.ts`)

```text
basePrompt + selectedTermIds (pick order)
        │
        ▼ resolve ids to Term objects (App.tsx useMemo)
        │
        ▼ buildPrompt(promptFormat, basePrompt, terms)
        │
        ├── 'compact'  ──▶ assemblePrompt()         trim, drop empties, join with ", "
        ├── 'detailed' ──▶ assembleDetailedPrompt() "<Category>: <Descriptor> — <definition>." per term
        └── 'json'     ──▶ assemblePromptJson()     { basePrompt, terms: [{ descriptor, category }] }
```

All three are pure and browser-independent. Selection order, not taxonomy order, determines the order of descriptors in every format, so the user controls emphasis by the order in which they click.

### Why three formats

| Format | Target | Why |
|---|---|---|
| `compact` | Stable Diffusion, SDXL, Midjourney | CLIP's context window truncates at **77 tokens**; a five-term compact prompt is roughly 29 and leaves room to spare |
| `detailed` | Flux, DALL·E 3, Midjourney v6+ | T5/LLM text encoders reward natural language. Carrying each definition (mean 12.1 words across the 282 terms) turns five picks into roughly 129 tokens — past CLIP, deliberately |
| `json` | A language model, or a saved recipe | Structured input for the *(planned)* AI enhancement step. Definitions are **omitted** to keep the payload small; a model already knows these terms. Pasting JSON into an image generator tokenizes the braces and quotes, so the UI never warns about its token count |

`estimateTokens()` is a deliberate approximation (`ceil(words × 1.3)`): it exists to warn before CLIP truncation, not to reproduce any one tokenizer.

`assembleDetailedPrompt` normalizes sentence endings with `endWithPeriod()` rather than concatenating blindly. Exactly one definition in the dataset (`Vacation-Themed Anthropomorphism`) has no trailing period, and one (`worn / distressed cloth`) already contains an em dash, so the separator is ` — ` with spaces to stay unambiguous.

---

## 3. UI Component Hierarchy

```text
App (src/App.tsx)                       ← owns all state
├── Header (<header>)
│   ├── Logo tile (lucide-react Sparkles icon)
│   ├── Title "Image Prompt Selector"
│   ├── Seed dataset line ("Seed Dataset: 282 descriptors across 14 categories")
│   └── Search input (lucide-react Search icon, type="search")
├── Storage-blocked banner (conditional, lucide-react AlertTriangle icon)
├── Main (<main>, pb-64 so the fixed dock never covers the last row)
│   ├── CategoryFilter (src/components/CategoryFilter.tsx)
│   │   ├── "All (282)" pill (Tag icon)
│   │   └── Category pill[] — label "<Name> (<count>)"
│   └── Results section
│       ├── Count line ("Showing <n> of 282 terms")
│       └── Term card grid (1 / 2 / 3 columns at base / sm: / lg:)
│           └── TermCard[] (src/components/TermCard.tsx)
│               ├── Descriptor heading (<h2>)
│               ├── Category badge (Plus icon, or Check icon when selected)
│               └── Definition paragraph (also the title="" hover tooltip)
└── PromptBuilder (src/components/PromptBuilder.tsx) — fixed bottom dock
    ├── Base prompt <textarea>
    ├── "Copy Prompt" button (ClipboardCopy icon)
    ├── "Clear All" button (Trash2 icon, confirms first)
    ├── Selected chip[] (X icon, click to remove)
    ├── Format switch: "Compact" | "Detailed" | "JSON"
    ├── Word & token counter (amber past 77 tokens, compact/detailed only)
    └── Live assembled-prompt preview (monospace, select-all, <pre>)
```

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

### Build Determinism (`src/index.css`)

`src/index.css` disables Tailwind 4's automatic source detection and re-adds only the code paths:

```css
@import "tailwindcss" source(none);
@source "../index.html";
@source "./**/*.{ts,tsx}";
```

Tailwind 4 otherwise scans every file in the project that is not gitignored — **including the markdown documentation**. The word "invisible" in one sentence of the Executive Summary was enough to emit `.invisible{visibility:hidden}` into the production bundle, which meant editing prose silently changed the shipped artifact and made it impossible to verify the committed file against a fresh build.

With the scope pinned, two consecutive `npm run build` runs produce a byte-identical standalone file, and 1.88 kB of dead CSS disappeared (20.77 kB → 18.89 kB).

## 5. Standalone Single-File HTML Build (`scripts/build-standalone.mjs`)

1. `npm run build` (the default build) runs `build:dist`, which compiles TypeScript (`tsc -b`) and emits production CSS/JS into `dist/`.
2. `scripts/build-standalone.mjs` reads `dist/index.html`, inlines stylesheets into `<style>`, the favicon as a data URI, and module JS into `<script type="module">` (using `$`-safe replacement callbacks and escaping `</script>`), fails if any asset is left as a separate file, and writes `image-prompt-selector-standalone.html`.
3. A classic `<script>` at the top of `<head>` sets `window.__APP_VARIANT__ = "desktop"` before the app module runs.
4. Works over `http://localhost`, directly from disk (`file://`), or from any static web server, with zero external script requests.

```text
┌──────────────── image-prompt-selector-standalone.html (334.6 KB) ───────────────┐
│ <head>                                                                          │
│   <script>window.__APP_VARIANT__ = "desktop";</script>                          │
│   <link rel="icon" href="data:image/svg+xml;base64,…">                          │
│   <style> …18.89 kB Tailwind CSS… </style>                                      │
│ <body>                                                                          │
│   <div id="root"></div>                                                         │
│   <script type="module"> …310.54 kB React + app + 282-term taxonomy… </script>  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

`vite.config.ts` supplies the two settings the bundler depends on: `base: './'` for relative asset paths and `build.assetsInlineLimit: 100_000_000` so no imported asset is emitted as a separate file.
