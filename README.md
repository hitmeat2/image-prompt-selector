# Image Prompt Selector

> **A curated visual-style taxonomy that assembles the descriptors you pick into a copy-ready image-generation prompt.**  
> **Deliverable:** `image-prompt-selector-standalone.html` (334.6 KB) — one self-contained HTML file. No install, no server, no account.  
> **Project Folder:** `<app-root>`  
> **Stack:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4 + `lucide-react`  
> **Date:** December 2026  

[![React](https://img.shields.io/badge/React-19.3.1-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.6-646cff.svg)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3.5-38bdf8.svg)](https://tailwindcss.com/)
[![Client Side](https://img.shields.io/badge/Architecture-100%25%20Client--Side-brightgreen.svg)](#-data-privacy--persistence)
[![Standalone Bundle](https://img.shields.io/badge/Deliverable-Single--File%20HTML-14b8a6.svg)](#-standalone-single-file-edition)

---

## 🌟 Overview

**Image Prompt Selector** is a single-purpose browser app for anyone writing prompts for an image
generator. It presents a curated visual-style taxonomy — **282 descriptors across 14 categories**,
each with a one-sentence definition — and assembles the ones you pick, together with your own
description, into a prompt you can copy in one click.

It runs entirely on the client side: the taxonomy is compiled into the bundle at build time and read
only at runtime, selections and search state are written to browser `localStorage` on every change
and rehydrated synchronously on load, and the clipboard write falls back to `document.execCommand`
so copying still works from `file://`. The whole application ships as one self-contained HTML file.

---

## 🚀 Key Features

### 🗂️ 1. Curated Visual-Style Taxonomy (`src/data/seed-taxonomy.json`, `src/data/seed-taxonomy.ts`)
- **282 descriptors, 14 categories:** Style / Genre (55), Texture (43), Environment (34), Wardrobe (34), Camera / Technique (30), Reference / Inspiration (23), Prop / Accessory (15), Material / Texture (13), Lighting (12), Action / Motion (7), Color Palette (5), Mood / Atmosphere (4), Subject / Object (4), Rendering / Technical (3) — each with a one-sentence definition shown on the card and as a hover tooltip.
- **Read-only at runtime:** Compiled into the app at build time; `SEED_TAXONOMY` is the single source of taxonomy data for the UI.

### ⚙️ 2. Taxonomy Generation from a Governed Source (`scripts/parse-taxonomy.js`)
- **One command to regenerate:** `npm run parse-taxonomy` parses the Markdown table in `Taxonomy Details.md` into `src/data/seed-taxonomy.json`, normalizing non-breaking characters, slugifying ids as `<categorySlug>--<descriptorSlug>`, counting categories and stamping `version`, `source` and `generatedAt`.
- **Overridable and loud on failure:** Input can be overridden with `--input`, output with `--output`; the script fails loudly if the source is missing or no rows parse.

### 🔍 3. Category Filtering & Definition-Aware Search (`src/App.tsx`, `src/components/CategoryFilter.tsx`)
- **Counted category pills:** A pill row of **`All (282)`** plus one pill per category, each labelled with its own term count; the active pill is indigo `#615fff`, the rest slate `#0f172b` on a `#1d293d` border.
- **Search that reads definitions:** The search box matches case-insensitively inside the descriptor, the definition **and** the category name, combines with the active category, and reports results as `Showing <n> of 282 terms`.

### ✍️ 4. Prompt Assembly & One-Click Copy (`src/components/PromptBuilder.tsx`, `src/utils/prompt.ts`, `src/utils/clipboard.ts`)
- **A live dock:** A fixed bottom dock holds your own description, one removable chip per selected descriptor in pick order, and a live monospace preview of the finished prompt; clicking any term card toggles it in or out of the selection.
- **Three output formats:** A **`Compact`** / **`Detailed`** / **`JSON`** switch — comma-separated descriptors for Stable Diffusion and Midjourney; one sentence per descriptor carrying its category and full definition for Flux, DALL·E 3 and Midjourney v6+; and a compact `{ basePrompt, terms[] }` payload for a language model. A live word and token counter turns amber past the 77-token CLIP limit on the two generator formats.
- **Copy and clear:** **`Copy Prompt`** copies whichever format is showing through a `file://`-safe helper and confirms with **`Copied!`** (or **`Copy failed`**) for two seconds; **`Clear All`** empties the description and every chip behind a confirmation dialog.

### 💾 5. Persistent Browsing & Prompt State (`src/utils/storage.ts`, `src/App.tsx`)
- **Saves on every change:** The selected category, search text, prompt description, chosen descriptor ids and output format are written synchronously to `localStorage` (`image_prompt_selector_v1_state`) and rehydrated inside `useState(loadPersistedState)` on mount, so a half-written prompt survives closing the browser with no flicker on return.
- **Never crashes on blocked storage:** `safeSetItem` returns `false` and an amber `#fee685` banner reports that changes aren't being saved. Selections referencing terms that no longer exist are pruned on load.

### 📦 6. Single-File Standalone Deliverable (`scripts/build-standalone.mjs`, `vite.config.ts`)
- **One portable artifact:** `npm run build` type-checks, builds, then inlines all CSS, module JS and the favicon into `image-prompt-selector-standalone.html` (334.6 KB), failing the build if any asset is left as a separate file.
- **Zero external requests:** Runs by double-click from `file://`, from `http://localhost:3000` in development, or from any static web server.

---

## 📚 Documentation

This project follows the Web App Framework documentation set. Every document is mirrored to Obsidian
as `IPS — <name>.md`.

| Document | Repo file | For |
|---|---|---|
| [[IPS — Overview]] *(this hub)* | `README.md` | Everyone |
| [[IPS — Agents Guide]] | `AGENTS.md` | Developers, AI agents |
| [[IPS — Architecture & Data Model]] | `ARCHITECTURE.md` | Developers |
| [[IPS — Debugging Index]] | `DEBUGGING_INDEX.md` | Devs, testers, bug reporters |
| [[IPS — How To Run Locally]] | `HOW_TO_RUN_LOCALLY.md` | Developers |
| [[IPS — How To Guide]] | `HOW_TO_GUIDE.md` | Operators |
| [[IPS — New User Guide]] | `Informationals/New User Guide — Image Prompt Selector.md` | New users |
| [[IPS — Executive Summary]] | `Informationals/Executive Summary — Image Prompt Selector.md` | Leadership, security |
| [[IPS — Deployment Guide]] | `DEPLOYMENT_GUIDE.md` | Developers, hosts |
| [[IPS — How-To Flowchart Image Prompt]] | *(Obsidian only)* | Whoever makes the onboarding poster |
| Session log | `session-log.md` | Developers, agents |

Report bugs against the numbered items in `DEBUGGING_INDEX.md` (`1.1`–`12.4`) — for example
"check `4.3` and `7.2`" — rather than describing them in prose.

---

## 🏗️ Architecture & Tech Stack

```text
┌──────────────────────────────────────────────────────────────────────┐
│                      Browser Client (no server)                      │
│                                                                      │
│   ┌────────────────────────┐        ┌────────────────────────────┐   │
│   │ SEED_TAXONOMY          │ ─────▶ │ Category pills + search    │   │
│   │ 282 terms / 14 groups  │        │ (App.tsx, TermCard.tsx)    │   │
│   │ compiled at build time │        └─────────────┬──────────────┘   │
│   └────────────────────────┘                      │ click a card     │
│                                                   ▼                  │
│                            ┌────────────────────────────────────┐    │
│                            │ PromptBuilder dock                 │    │
│                            │ chips + Compact/Detailed/JSON      │    │
│                            │ word & token counter (77 = CLIP)   │    │
│                            └─────────────────┬──────────────────┘    │
│                                              │                       │
│     localStorage  ◀─── on every change ──────┤                       │
│     image_prompt_selector_v1_state           │  Copy Prompt          │
│     (hydrated synchronously on load)         ▼                       │
│   ┌──────────────────────────────────────────────────────────────┐   │
│   │ Clipboard — execCommand fallback so file:// still copies     │   │
│   └──────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────┘
```

- **Frontend Core:** React 19.3.1, TypeScript 7.0.2, Vite 8.3.6
- **UI & Icons:** Tailwind CSS 4.3.5 (scoped with `source(none)` + explicit `@source` globs), `lucide-react`
- **Client Storage:** `localStorage`, one key — `image_prompt_selector_v1_state`
- **Bundling:** Vite production build plus `scripts/build-standalone.mjs`
- **Linting:** `oxlint` (`.oxlintrc.json`)
- **Backend:** None. No server, no database, no account, no telemetry.

Full type definitions, the term-keying scheme and the component tree are in
[[IPS — Architecture & Data Model]].

---

## 🔒 Data, Privacy & Persistence

- **Everything stays in the browser.** No analytics, tracking pixels, CDNs, remote web fonts, or API calls — the built file makes zero external requests.
- **One storage key:** `image_prompt_selector_v1_state` holds the selected category, search text, prompt description, selected descriptor ids and the chosen output format. There are no mirrored `_progress` / `_notes` keys, because the app imports no files.
- **Tied to the browser profile and the file's location.** Moving or renaming `image-prompt-selector-standalone.html`, or opening it in a different browser, starts with empty state.
- **Private/Incognito windows clear storage when they close.** Use a normal browser profile for work you want to keep.

---

## 📁 Project Directory Structure

```text
<app-root>/
├── README.md                              # This overview hub
├── AGENTS.md                              # Developer & agent handbook + doc sync rule
├── ARCHITECTURE.md                        # Types, keying, storage, component tree, build
├── DEBUGGING_INDEX.md                     # Numbered feature inventory (1.1–12.4)
├── HOW_TO_RUN_LOCALLY.md                  # Dev server, builds, troubleshooting
├── HOW_TO_GUIDE.md                        # Complete operator manual
├── DEPLOYMENT_GUIDE.md                    # Standalone file + static web server hosting
├── session-log.md                         # Dated log of each working session
├── Informationals/
│   ├── New User Guide — Image Prompt Selector.md
│   └── Executive Summary — Image Prompt Selector.md
├── image-prompt-selector-standalone.html  # Committed build output (334.6 KB)
├── index.html                             # Vite HTML entry point
├── package.json                           # Dependencies & npm scripts
├── tsconfig.json                          # Project references
├── tsconfig.app.json                      # App compiler options
├── tsconfig.node.json                     # Build-script compiler options
├── vite.config.ts                         # base './', port 3000, inline every asset
├── .oxlintrc.json                         # oxlint rules
├── .gitattributes                         # eol=lf, so builds are reproducible in a clean clone
├── public/
│   └── favicon.svg                        # Inlined as a data URI by the bundler
├── scripts/
│   ├── build-standalone.mjs               # Inlines dist/ CSS & JS into the single-file HTML
│   └── parse-taxonomy.js                  # Taxonomy Details.md -> seed-taxonomy.json
└── src/
    ├── App.tsx                            # Shell: filtering, search, state, persistence
    ├── main.tsx                           # React DOM entry point
    ├── index.css                          # Tailwind entry + theme
    ├── data/
    │   ├── seed-taxonomy.json             # Generated taxonomy (282 terms, 14 categories)
    │   └── seed-taxonomy.ts               # Typed SEED_TAXONOMY export
    ├── types/
    │   └── index.ts                       # Category, Term, PersistedAppState, …
    ├── utils/
    │   ├── storage.ts                     # Safe get/set + loadPersistedState()
    │   ├── clipboard.ts                   # Clipboard write with execCommand fallback
    │   └── prompt.ts                      # Prompt assembly, word & token counting
    └── components/
        ├── CategoryFilter.tsx             # Counted category pill row
        ├── TermCard.tsx                   # Descriptor card with definition tooltip
        └── PromptBuilder.tsx              # Bottom dock: chips, formats, copy & clear
```

---

## 💻 Getting Started Locally

### Prerequisites
- **Node.js:** current LTS (20 or later)
- **Package manager:** `npm` (v9+)
- **Browser:** Google Chrome, Microsoft Edge, or Mozilla Firefox

### Installation & Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/hitmeat2/image-prompt-selector.git
   cd image-prompt-selector
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the dev server:**
   ```bash
   npm run dev
   ```
4. **Open in your browser:** [http://localhost:3000](http://localhost:3000) (Vite moves to `3001` if the port is busy).

Step-by-step setup, taxonomy regeneration and troubleshooting live in [[IPS — How To Run Locally]].

---

## 🛠️ Build & Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite dev server with HMR on port `3000`. |
| `npm run build` | **Default build.** Runs `build:dist`, then emits `image-prompt-selector-standalone.html`. |
| `npm run build:dist` | `tsc -b && vite build` — plain production output in `dist/` only. |
| `npm run build:standalone` | Alias for `npm run build`. |
| `npm run preview` | Serves `dist/` locally (default port `4173`) to test the production build. |
| `npm run lint` | Runs `oxlint` across the project. |
| `npm run parse-taxonomy` | Regenerates `src/data/seed-taxonomy.json` from `Taxonomy Details.md`. |

**Rebuild before any commit that changes `src/`** — the built `image-prompt-selector-standalone.html`
is committed to this repo. `.gitattributes` pins `eol=lf` so a fresh clone rebuilds byte-identically.

---

## 📦 Standalone Single-File Edition

`npm run build` produces `image-prompt-selector-standalone.html` (334.6 KB), the app's primary deliverable:

- Inlines all CSS, JavaScript, the React runtime, Lucide icons, and the favicon into one HTML file.
- Makes **zero external requests** — no CDN, no web font, no telemetry — so it works offline and behind restrictive proxies.
- Opens by double-clicking (`file://`), from a shared network folder, or from any static web server.
- Tailwind's source detection is scoped to `index.html` and `src/**/*.{ts,tsx}`, so editing documentation can never change the shipped bundle.

Hand-off instructions, hosting options and the verification checklist are in [[IPS — Deployment Guide]].

---

## 🧭 Not Yet Built *(planned)*

Specified in `IDEA.md` and not present in the app today: add / edit / delete of terms and categories,
drag-to-reorder for the selected chips, per-term weighting and a negative-prompt field, inline `@` / `/`
autocomplete, AI prompt enhancement with side-by-side comparison, taxonomy import / export, generator
presets (Midjourney, Stable Diffusion, Flux) and a light-mode toggle. `GeneratorMode`, `SelectedTerm`
and `PromptConfig` remain declared as the contract for that work.

---

## 📄 License & Source

- **Repository:** [https://github.com/hitmeat2/image-prompt-selector](https://github.com/hitmeat2/image-prompt-selector)
- **License:** Private project — `package.json` sets `"private": true` and declares no licence.
- **Origin:** Built from the `IDEA.md` specification; the taxonomy is generated from `Taxonomy Details.md`.
