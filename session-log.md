# Image Prompt Selector — Session Log

## 2026-12-16 — README rebuilt on the framework's showcase Overview layout

- **Changed:** `README.md` restructured into the framework's 11-section Overview layout (🌟 Overview → 🚀 Key Features → 📚 Documentation → 🏗️ Architecture & Tech Stack → 🔒 Data, Privacy & Persistence → 📁 Project Directory Structure → 💻 Getting Started Locally → 🛠️ Build & Scripts → 📦 Standalone Single-File Edition → 🧭 Not Yet Built *(planned)* → 📄 License & Source). No code changed, so no Debugging Index items moved.
  - Added: a badge row; a Documentation table covering all 11 docs with wiki links and the `1.1`–`12.4` bug-reporting range; an ASCII architecture diagram; the storage/privacy section; a commented directory tree; prerequisites and clone/install/dev steps; and the full npm script table, including the app's own `lint` and `parse-taxonomy`.
  - Preserved verbatim: all six fact-checked capability descriptions and the **Not Yet Built *(planned)*** list.
- **Docs updated:** `README.md`; Obsidian mirror `IPS — Overview.md` (previous version kept at `archive/IPS (pre-2026-12-16) — Overview.md`); `session-log.md`.
- **Verified by script:** diagram lines all 72 chars; every quoted UI label (`Copy Prompt`, `Clear All`, `Copied!`, `Copy failed`, `Compact` / `Detailed` / `JSON`, `Showing`) found in `src/`; storage key matches `src/utils/storage.ts`; artifact 334.6 KB matches the file on disk; Debugging Index range ends at `12.4`; all 7 npm scripts documented and none invented; every directory-tree entry exists on disk; the `source(none)` and `eol=lf` claims confirmed in `src/index.css` and `.gitattributes`; mirror byte-identical to the repo file.
- **Handoff to file-merger:** Ready to commit. Take the file list from `git status --porcelain`, never from a written list. Suggested message: `docs: rebuild the Overview on the framework showcase layout`. **No `src/` change, so no rebuild is needed** — the committed `image-prompt-selector-standalone.html` is still current at 334.6 KB.
- **Follow-ups:** None for this app.

## 2026-12-13 — Pre-handover cleanup: reproducible build, corrected authorship

Preparing the repository to be handed to a dedicated Git/GitHub agent.

- **Build determinism (`12.1`–`12.4`).** A rebuild from unchanged source produced a different artifact. Cause: Tailwind 4's automatic source detection scans every non-ignored file in the project, **including the markdown docs** — the word "invisible" in one sentence of the Executive Summary emitted `.invisible{visibility:hidden}` into the bundle. Documentation edits were therefore changing the shipped file, and no CI check could ever compare the committed artifact against a fresh build.
  - Fixed by scoping the scan in `src/index.css`: `@import "tailwindcss" source(none);` plus `@source "../index.html";` and `@source "./**/*.{ts,tsx}";`.
  - Two consecutive builds are now byte-identical. CSS fell from 20.77 kB to 18.89 kB (1.88 kB of dead utilities) and the standalone from 336.4 KB to **334.6 KB**.
  - `src/index.css` had no Debugging Index entry; it is now **Component 12**, appended per the permanent-numbering rule.
- **Commit authorship corrected.** All 6 commits were authored `Ronnie <ronni@localhost>`, an address GitHub cannot attribute to the owner's account. History was rewritten to `R Blue <2223291+hitmeat2@users.noreply.github.com>` before the repository's first publication.
  - `git filter-branch` is unusable in this environment — it exports an MSYS-style `GIT_DIR` that native Git rejects (`fatal: not a git repository: '/c/...'`). Used a `git fast-export` → stream rewrite → `git fast-import` pipeline instead, parsing `data <n>` payloads byte-exactly so blob content could not be corrupted.
  - Verified: the root tree SHA is **identical** before and after (`8733ab34ced1`), all 6 commits and their dates and messages survive, and `git fsck` is clean. A verified backup bundle was taken first.
- **Verified:** UI re-checked from `file://` after the CSS scoping — 282 cards render, the fixed dock, the `Compact`/`Detailed`/`JSON` switch and the palette are all intact, so no utility was lost by narrowing the scan.
- **Docs updated:** `README.md`, `AGENTS.md`, `ARCHITECTURE.md` (new "Build Determinism" section), `DEBUGGING_INDEX.md` (Component 12; range now `1.1`–`12.4`), `DEPLOYMENT_GUIDE.md`, the Executive Summary, all mirrors, and this log.

## 2026-12-12 — Three output formats for the prompt dock

- **Changed:** The dock can now emit the same selection in three shapes, chosen by a **`Compact`** / **`Detailed`** / **`JSON`** switch (`10.7`), because the plain comma list was not descriptive enough and different targets want different things.
  - **`Compact`** is the previous behaviour, kept as the default (`11.1`).
  - **`Detailed`** writes one sentence per descriptor as `<Category>: <Descriptor> — <definition>`, finally putting the 282 definitions (mean 12.1 words) into the prompt itself (`11.2`). `endWithPeriod()` normalizes sentence endings, which matters because one definition in the dataset has no trailing period.
  - **`JSON`** emits `{ basePrompt, terms: [{ descriptor, category }] }` — deliberately without definitions — for handing to a language model or saving a recipe (`11.3`). It is the payload the *(planned)* AI enhancement step will POST.
  - Added a live word and token counter (`10.8`) that turns amber past `CLIP_TOKEN_LIMIT` (77) on the two generator formats and never on JSON, so Stable Diffusion's silent truncation becomes visible.
  - `hasContent` is now judged from the inputs rather than the output string (`10.9`), because JSON renders a non-empty object even when nothing is selected.
  - `PersistedAppState` gained `promptFormat`, validated against the allowed union with a fallback to `compact` (`1.20`, `3.4`, `4.9`), again with no schema bump.
- **Docs updated:** `README.md`, `AGENTS.md`, `ARCHITECTURE.md` (new "Why three formats" table and rewritten assembly diagram), `DEBUGGING_INDEX.md` (`1.20`, `3.4`, `4.9`, `10.7`–`10.9`, `11.1`–`11.5`), `HOW_TO_RUN_LOCALLY.md`, `HOW_TO_GUIDE.md` (new format sections with worked examples), `DEPLOYMENT_GUIDE.md` (two new troubleshooting rows), both `Informationals/` docs, all nine Obsidian mirrors, `IPS — How-To Flowchart Image Prompt.md`, and this log.
- **Verified:** `npm run build` with `tsc -b` clean; standalone now 336.4 KB. From `file://` with five real picks: `Compact` 22 words / ~29 tokens with no warning; `Detailed` 99 words / ~129 tokens with the amber over-limit notice; `JSON` 59 words with no warning and the expected object. Reloaded and confirmed the chosen format persisted. Switched to `Detailed`, clicked **`Copy Prompt`** with a real mouse event, and pasted back to confirm the clipboard held the detailed text rather than the compact one.
- **Follow-ups:**
  - The token figure is an estimate (`ceil(words × 1.3)`), not a real tokenizer. Good enough to warn, not to audit.
  - `oxlint`'s single `react(set-state-in-effect)` warning on the persistence effect is unchanged and still intentional.
  - Generator-specific syntax (Midjourney `--ar`, SD parenthesis weighting) is still unbuilt; the format switch chooses prose shape, not syntax.

## 2026-12-12 — Prompt construction engine (roadmap Phase 3 core)

- **Changed:** The app now assembles and copies prompts, not just browses vocabulary.
  - Term cards are clickable toggles that add or remove a descriptor, showing an indigo border, ring and check badge when selected (`9.1`–`9.4`).
  - New fixed bottom dock: base-prompt textarea, removable chips in pick order, live monospace preview, **`Copy Prompt`** and **`Clear All`** (`10.1`–`10.6`). `Clear All` confirms before discarding work; both buttons disable while the prompt is empty.
  - Split the UI out of `App.tsx` into `src/components/` — `CategoryFilter.tsx` (Component 8), `TermCard.tsx` (9), `PromptBuilder.tsx` (10) — and added `src/utils/prompt.ts` with the pure `assemblePrompt` (11).
  - `PersistedAppState` gained `basePrompt` and `selectedTermIds`; both are validated per field, so no schema bump was needed (`1.14`–`1.19`, `4.4`, `4.8`).
  - `src/utils/clipboard.ts` is now wired to a real button (`5.2`); the storage-blocked banner text now names the prompt and picks (`1.3`).
- **Docs updated:** `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `DEBUGGING_INDEX.md`, `HOW_TO_RUN_LOCALLY.md`, `HOW_TO_GUIDE.md` (rewritten: new sections 5–6, renumbered matrix and Not Yet Built), `DEPLOYMENT_GUIDE.md`, `Informationals/New User Guide — Image Prompt Selector.md` (rewritten walkthrough), `Informationals/Executive Summary — Image Prompt Selector.md` (new Pillar 3, pillars renumbered, maturity rewritten), all nine Obsidian mirrors, and `IPS — How-To Flowchart Image Prompt.md`.
- **Verified:** `npm run build` with `tsc -b` clean; standalone file is now 333.9 KB. From `file://`: selected `Film Noir`, `Golden Hour Sunset` and `grainy film texture`, confirmed the chips, the `3 selected` counter and the assembled preview; reloaded and confirmed the textarea, chips and selection all restored from `image_prompt_selector_v1_state`; clicked **`Copy Prompt`** with a real mouse event and pasted the clipboard back to confirm the exact text; confirmed **`Clear All`** prompts, that Cancel preserves and OK clears; confirmed a card toggles on and off. Measured the footer against the viewport to confirm `pb-64` clears the dock at 1280×900.
- **Follow-ups:**
  - `oxlint` reports one `react(set-state-in-effect)` warning for the persistence effect in `App.tsx`. It is inherent to reporting the result of an external write and is the framework's prescribed pattern; left as is.
  - `navigator.clipboard.writeText` is refused from `file://`; the `execCommand` fallback carries the copy. A synthetic click without user activation returns `Copy failed` — expected, and now documented.
  - Chip reordering, per-term weighting, negative prompt and generator presets remain unbuilt; `SelectedTerm` and `PromptConfig` are still their unconsumed contract.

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
