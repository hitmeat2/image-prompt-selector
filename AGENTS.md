# Image Prompt Selector — Developer & Agent Guide

> **Mirrors:** `<app-root>/AGENTS.md`  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

## Project Overview

Image Prompt Selector is a single-purpose browser app that presents a curated visual-style taxonomy (282 descriptors across 14 categories) and lets an operator assemble those descriptors, together with their own description, into an image-generation prompt they can copy in one click, in whichever of three output formats suits their target tool. It is built on the same framework as Learning Demand Targets and MP3 Transcriber Standalone: React + TypeScript + Vite, browser-only persistence, and a single-file HTML deliverable.

The taxonomy is generated from an Obsidian note (`Taxonomy Details.md`) into `src/data/seed-taxonomy.json` by `scripts/parse-taxonomy.js`; the app itself reads only the generated JSON.

## Tech Stack

- **Framework**: React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4 + `lucide-react`
- **Persistence**: Automatic browser `localStorage` under the single key `image_prompt_selector_v1_state`, holding `{ schemaVersion, selectedCategoryId, query, basePrompt, selectedTermIds, promptFormat }`. No mirrored `_progress` / `_notes` keys, because the app does not import user files.
- **Standalone Bundler**: Single-file HTML output (`scripts/build-standalone.mjs` -> `image-prompt-selector-standalone.html`, 334.6 KB).
- **Linting**: `oxlint` via `.oxlintrc.json`.
- **Mobile build**: none. The desktop file uses responsive Tailwind breakpoints (`sm:`, `lg:`).

> **Stack note:** the framework's baseline is React 18 + TypeScript 5 + Vite 5. This app runs the newer majors listed above, which is the approved per-app stack.

## Common Commands

```bash
npm run dev               # Start local Vite dev server on http://localhost:3000
npm run build             # Default: tsc -b + vite build, then emit image-prompt-selector-standalone.html
npm run build:dist        # tsc -b + vite build into dist/ only
npm run build:standalone  # Alias for npm run build
npm run preview           # Preview production build locally (port 4173)
npm run lint              # Run oxlint over the project
npm run parse-taxonomy    # Regenerate src/data/seed-taxonomy.json from Taxonomy Details.md
```

## Directory Structure

- `public/favicon.svg`: Page icon. Inlined as a data URI by the standalone bundler.
- `scripts/build-standalone.mjs`: Component 7 — inlines `dist/` CSS and module JS into `image-prompt-selector-standalone.html` and fails the build if any asset is left as a separate file.
- `scripts/parse-taxonomy.js`: Component 6 — parses the Markdown table in `Taxonomy Details.md` into `src/data/seed-taxonomy.json`.
- `src/App.tsx`: Component 1 — application shell. Owns hydration, the persistence effect, the storage-blocked banner, category filter state, search state, base prompt text, the selected-descriptor list, and the header.
- `src/main.tsx`: React root; imports `./index.css`.
- `src/index.css`: Tailwind entry (`@import "tailwindcss"`) plus the `body` base layer.
- `src/data/`:
  - `seed-taxonomy.json`: Component 2 data — generated, 282 terms / 14 categories. Do not hand-edit; regenerate with `npm run parse-taxonomy`.
  - `seed-taxonomy.ts`: Component 2 — types the JSON import and exports `SEED_TAXONOMY`.
- `src/types/index.ts`: Component 3 — data models (`Category`, `Term`, `SeedTaxonomy`, `SelectedTerm`, `PromptConfig`, `GeneratorMode`, `PersistedAppState`).
- `src/utils/`:
  - `storage.ts`: Component 4 — `safeGetItem`, `safeSetItem`, `loadJson`, `loadPersistedState`, `savePersistedState`, `clearPersistedState`, `SCHEMA_VERSION`, `DEFAULT_APP_STATE`.
  - `clipboard.ts`: Component 5 — `copyTextToClipboard`, async clipboard with a `document.execCommand('copy')` fallback for `file://`.
  - `index.css`: Component 12 — Tailwind entry point. Source detection is **scoped** to `index.html` and `src/**/*.{ts,tsx}`; do not remove the `@source` rules or the docs will leak CSS into the bundle again.
  - `prompt.ts`: Component 11 — `buildPrompt` and the three output formats (`assemblePrompt` compact, `assembleDetailedPrompt`, `assemblePromptJson`), plus `countWords` / `estimateTokens` / `CLIP_TOKEN_LIMIT`.
- `src/components/`:
  - `CategoryFilter.tsx`: Component 8 — the `All (282)` pill plus one pill per category.
  - `TermCard.tsx`: Component 9 — one descriptor card; the whole card toggles selection.
  - `PromptBuilder.tsx`: Component 10 — the fixed bottom dock: base-prompt textarea, selected chips, the **`Compact`** / **`Detailed`** / **`JSON`** format switch, word and token counter, live preview, **`Copy Prompt`** and **`Clear All`**.
- `src/services/`: *(planned)* — needed only when the AI enhancement layer lands.

## Documentation Sync Rule (Mandatory)

> **Always update all documentation upon any code or UI change** in `<app-root>`, in the same change, across `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `DEBUGGING_INDEX.md`, `HOW_TO_RUN_LOCALLY.md`, `HOW_TO_GUIDE.md`, `DEPLOYMENT_GUIDE.md`, `Informationals/*.md`, the Obsidian mirrors in `AI & Engineering/Hermes/projects/Image-Prompt-Selector/` (`IPS — *.md`, including the Obsidian-only `IPS — How-To Flowchart Image Prompt.md` when labels, colors, or workflow change), and `session-log.md`.

Rebuild `image-prompt-selector-standalone.html` with `npm run build` before any commit that changes `src/`, `index.html`, `vite.config.ts` or the bundler; the built file is committed.
