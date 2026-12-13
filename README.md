# Image Prompt Selector — Project Overview

> **Project Folder:** `<app-root>`  
> **Build Deliverable:** `image-prompt-selector-standalone.html` (Single-file HTML via `npm run build`)  
> **Stack:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS 4 + `lucide-react`  
> **Date:** December 2026  

A single-purpose browser app that presents a curated visual-style taxonomy — **282 descriptors across 14 categories**, each with a one-sentence definition — so you can find precise wording for image-generation prompts. It runs entirely in the browser, stores nothing on a server, and ships as one self-contained HTML file.

---

## Documentation Index

- [[IPS — Agents Guide]] *(Mirrors `AGENTS.md`)*
- [[IPS — Architecture & Data Model]] — Data models, build-time term keying, `localStorage` persistence, component hierarchy, taxonomy generation and the single-file build
- [[IPS — Debugging Index]] — Numbered component & feature inventory (`1.1`–`7.7`) for targeted issue reporting
- [[IPS — How To Run Locally]] — Local Vite dev server, production build, standalone HTML bundle, taxonomy regeneration and troubleshooting
- [[IPS — How To Guide]] — Complete operator manual for category filtering, descriptor search, term cards and persistence
- [[IPS — Executive Summary]] — Capability brief and operational value (`Informationals/`)
- [[IPS — New User Guide]] — Quick-start onboarding guide for prompt writers (`Informationals/`)
- [[IPS — Deployment Guide]] — Delivering the app as a standalone file or from a static web server *(Mirrors `DEPLOYMENT_GUIDE.md`)*
- [[IPS — How-To Flowchart Image Prompt]] — Image-generator prompt for the how-to flowchart infographic (Obsidian-only)
- `session-log.md` — Dated log of each working session and the docs it touched (repo only)

---

## Core Capabilities

1. **Curated Visual-Style Taxonomy (`src/data/seed-taxonomy.json`, `src/data/seed-taxonomy.ts`)**
   - Ships 282 descriptors across 14 categories — Style / Genre (55), Texture (43), Environment (34), Wardrobe (34), Camera / Technique (30), Reference / Inspiration (23), Prop / Accessory (15), Material / Texture (13), Lighting (12), Action / Motion (7), Color Palette (5), Mood / Atmosphere (4), Subject / Object (4), Rendering / Technical (3) — each with a one-sentence definition shown on the card and as a hover tooltip.
   - Compiled into the app at build time and read-only at runtime; `SEED_TAXONOMY` is the single source of taxonomy data for the UI.

2. **Taxonomy Generation from a Governed Source (`scripts/parse-taxonomy.js`)**
   - `npm run parse-taxonomy` parses the Markdown table in `Taxonomy Details.md` into `src/data/seed-taxonomy.json`, normalizing non-breaking characters, slugifying ids as `<categorySlug>--<descriptorSlug>`, counting categories and stamping `version`, `source` and `generatedAt`.
   - Input can be overridden with `--input`, output with `--output`; the script fails loudly if the source is missing or no rows parse.

3. **Category Filtering & Definition-Aware Search (`src/App.tsx`)**
   - A pill row of **`All (282)`** plus one pill per category, each labelled with its own term count; the active pill is indigo `#615fff`, the rest slate `#0f172b` on a `#1d293d` border.
   - The search box matches case-insensitively inside the descriptor, the definition **and** the category name, combines with the active category, and reports results as `Showing <n> of 282 terms`.

4. **Persistent Browsing State (`src/utils/storage.ts`, `src/App.tsx`)**
   - Persists the selected category and search text synchronously to `localStorage` (`image_prompt_selector_v1_state`) on every change and rehydrates inside `useState(loadPersistedState)` on mount, so closing and reopening the browser returns you to exactly the same view with no flicker.
   - Storage failures never crash the app: `safeSetItem` returns `false` and an amber `#fee685` banner reports that changes aren't being saved.

5. **Single-File Standalone Deliverable (`scripts/build-standalone.mjs`, `vite.config.ts`)**
   - `npm run build` type-checks, builds, then inlines all CSS, module JS and the favicon into `image-prompt-selector-standalone.html` (325.8 KB) with zero external requests, failing the build if any asset is left as a separate file.
   - Runs by double-click from `file://`, from `http://localhost:3000` in development, or from any static web server.

---

## Not Yet Built *(planned)*

Specified in `IDEA.md` and not present in the app today: add / edit / delete of terms and categories, selecting descriptors into a prompt, inline `@` / `/` autocomplete, one-click copy of the assembled prompt, AI prompt enhancement with side-by-side comparison, taxonomy import / export, generator presets (Midjourney, Stable Diffusion, Flux) and a light-mode toggle. `src/utils/clipboard.ts`, `GeneratorMode`, `SelectedTerm` and `PromptConfig` exist as the contract for that work.
