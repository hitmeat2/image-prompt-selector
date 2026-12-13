# Image Prompt Selector — Session Log

## 2026-12-12 — Framework cleanup, conformance and first doc set

- **Changed:** Brought the project onto the Web App Framework.
  - Removed dead weight: a 14 MB / 866-file Python virtualenv under `archive/vscode/`, the stale `archive/IDEA.md` duplicate, `dist/`, the unreferenced `src/App.css`, `src/assets/` (`hero.png`, `react.svg`, `vite.svg`) and `public/icons.svg`.
  - Added `scripts/build-standalone.mjs`; `npm run build` is now the default standalone build and emits `image-prompt-selector-standalone.html` (325.8 KB). Added `build:dist`, `build:standalone`; `dev` pinned to port `3000` (Debugging Index items `7.1`–`7.7`).
  - `vite.config.ts`: added `base: './'`, `server.port: 3000`, `build.assetsInlineLimit: 100_000_000`.
  - Added persistence, which the app previously had none of: `src/utils/storage.ts` with the key `image_prompt_selector_v1_state`, synchronous hydration and a persistence effect in `App.tsx`, plus an amber storage-blocked banner (`1.1`, `1.2`, `1.3`, `4.1`–`4.7`).
  - Added `src/utils/clipboard.ts` with the `file://`-safe `execCommand` fallback (`5.1`, `5.2`), not yet wired to a control.
  - Replaced `src/types/taxonomy.ts` with `src/types/index.ts` and added `PersistedAppState` (`3.1`–`3.3`).
  - `index.html`: browser tab title changed from `image-prompt-selector` to `Image Prompt Selector`.
  - Initialized a local git repository (no remote) and recorded the pre-cleanup state as the first commit.
- **Docs updated:** created the full set from scratch — `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `DEBUGGING_INDEX.md`, `HOW_TO_RUN_LOCALLY.md`, `HOW_TO_GUIDE.md`, `DEPLOYMENT_GUIDE.md`, `Informationals/New User Guide — Image Prompt Selector.md`, `Informationals/Executive Summary — Image Prompt Selector.md`, `session-log.md`, plus the Obsidian mirrors `IPS — *.md` and the Obsidian-only `IPS — How-To Flowchart Image Prompt.md`. Six superseded planning notes (`TODO.md`, `Suggestions.md`, `Project Setup & Data Modeling Steps.md`, `Image-Prompt-Selector.md`, `Get Image Details.md`, `Extract Taxonomy Terms.md`) were moved to the Obsidian `archive/` folder; `IDEA.md` and the three taxonomy reference notes stay active.
- **Verified:** `npm run build` completes with `tsc -b` clean; opened `image-prompt-selector-standalone.html` by `file://` and confirmed 282 cards, 14 categories, zero external script requests and the favicon inlined as a data URI; set a category and search term, reloaded, and confirmed both were restored from `image_prompt_selector_v1_state`; measured every documented hex color from the rendered page; verified every documented term label and search result count against `seed-taxonomy.json`.
- **Follow-ups:**
  - No GitHub remote yet; `gh` CLI is not installed on this machine.
  - Repo-local git identity was set to `Ronnie <ronni@localhost>` because no global identity exists. Change with `git config user.email`.
  - `src/components/` and `src/services/` do not exist yet; `App.tsx` renders the entire UI. Split when the prompt builder lands.
  - Category `accent` colors are present in the data but unused by any component.
  - Roadmap Phases 2–5 (term CRUD, prompt builder, AI enhancement, presets) remain unbuilt.
