# How To Guide — Image Prompt Selector

> **Document:** Complete Operator & Feature Manual  
> **Project:** Image Prompt Selector  
> **Audience:** Anyone writing prompts for an image generator (Midjourney, Stable Diffusion, Flux, DALL·E, Nano Banana)  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## Table of Contents

1. [Overview & Workflow](#1-overview--workflow)
2. [Opening the App](#2-opening-the-app)
3. [Browsing by Category](#3-browsing-by-category)
4. [Searching Descriptors](#4-searching-descriptors)
5. [Reading a Term Card](#5-reading-a-term-card)
6. [Persistence: What the App Remembers](#6-persistence-what-the-app-remembers)
7. [Button & Control Reference Matrix](#7-button--control-reference-matrix)
8. [Not Yet Built](#8-not-yet-built)

---

## 1. Overview & Workflow

**Image Prompt Selector** is a reference browser for a curated visual-style vocabulary. It holds **282 descriptors across 14 categories**, each with a one-sentence definition, so you can find precise wording — `Golden Hour Sunset` rather than "nice light" — and paste it into your own image prompt. It runs entirely in your browser; nothing is uploaded and no account is needed.

```text
1. Open the app (double-click the standalone file, or npm run dev)
      │
      ▼
2. Narrow the vocabulary (click a category pill, or type in the search box)
      │
      ▼
3. Read the descriptor and its definition on the card
      │
      ▼
4. Copy the descriptor into your image prompt • your filter and search auto-save
```

---

## 2. Opening the App

You can run it two ways; both behave identically.

- **Standalone file (no server):** double-click `image-prompt-selector-standalone.html`. Everything is inside that one file, including the full 282-term taxonomy, so it works offline and on a machine with no Node.js.
- **Development server:** run `npm run dev` and open **[http://localhost:3000](http://localhost:3000)**.

These two are separate storage areas. A filter you set in the browser tab at `localhost:3000` will not appear in the double-clicked file, and the reverse is also true.

On open you see the header — the **Image Prompt Selector** title, the line **`Seed Dataset: 282 descriptors across 14 categories`**, and the search box — above the category pills and the full grid of 282 cards.

---

## 3. Browsing by Category

The pill row under the header filters the grid. The selected pill is solid indigo `#615fff` with white text; every other pill is dark slate `#0f172b` with a `#1d293d` border.

- **`All (282)`** — the default. Shows every descriptor. Carries a tag icon.
- **Any category pill** — shows only that category. Each pill states its own size, so you know what you are about to see.

| Category pill | Terms | What it covers |
|---|---|---|
| **`Action / Motion`** | 7 | What the subject is doing, and how movement reads |
| **`Camera / Technique`** | 30 | Lens, framing and viewpoint, e.g. `85 mm focal length`, `Bird's-Eye View (Top-Down)` |
| **`Color Palette`** | 5 | Overall color treatment, e.g. `muted colour palette` |
| **`Environment`** | 34 | Where the scene happens, e.g. `Rainy Neon Alleyway` |
| **`Lighting`** | 12 | Light quality and direction, e.g. `Golden Hour Sunset` |
| **`Material / Texture`** | 13 | What things are made of, e.g. `worn / distressed cloth` |
| **`Mood / Atmosphere`** | 4 | Emotional tone, e.g. `retro-urban vibe` |
| **`Prop / Accessory`** | 15 | Objects placed in the scene |
| **`Reference / Inspiration`** | 23 | Named artists, films and movements to echo |
| **`Rendering / Technical`** | 3 | Output and render qualities |
| **`Style / Genre`** | 55 | The largest category, e.g. `Film Noir`, `Afrofuturism`, `Anime / Manga` |
| **`Subject / Object`** | 4 | The main thing in frame |
| **`Texture`** | 43 | Surface detail, e.g. `Brushed Aluminum`, `Chunky Cable-Knit Wool` |
| **`Wardrobe`** | 34 | Clothing and styling |

Clicking a pill replaces the current category filter; it does not add to it. There is no multi-category selection, and no way to clear a category except clicking **`All (282)`**.

---

## 4. Searching Descriptors

Type in the search box (top-right, magnifier icon, placeholder **`Search descriptors or definitions...`**).

- The search is **case-insensitive** and matches **anywhere inside** the text, not just at the start.
- It looks in three places: the **descriptor**, the **definition**, and the **category name**.
- It combines with the category pill. A category pill plus a search term shows only cards satisfying both, which is how you get an empty grid.
- Clearing the box restores the full list for the current category.

Because definitions are searched too, a word you did not expect will still find things: searching `gold` returns **8** cards including `Golden Hour Sunset` and `Enchanted Faerie Grove` — the latter because "gold" appears in its definition, not its name.

| Example search | Cards returned | Why |
|---|---|---|
| `neon` | 8 | `Rainy Neon Alleyway`, `flat neon-violet backdrop`, `neon glow`, plus definition matches |
| `fog` | 3 | `Foggy Scottish Highlands Moor`, `Misty Redwood Forest Canopy`, `Moody Pastel Fog Chamber` |
| `film` | 3 | `grainy film texture`, `Film Noir`, and one definition match |

The count line directly above the grid always tells you the result size: **`Showing 8 of 282 terms`**.

---

## 5. Reading a Term Card

Each card has three parts:

- **Descriptor** (bold white heading) — the exact text to put in your prompt. Copy it as written, including punctuation: `Dutch Angle (Canted)`, `Anime / Manga`, `worn / distressed cloth`.
- **Category badge** (small grey pill, top-right) — which category the descriptor belongs to. Useful when you are searching across all categories.
- **Definition** (grey body text) — one sentence describing what the descriptor does to an image. The same text also appears as a native browser tooltip when you hover the card.

To use a descriptor, select the text and copy it with `Ctrl + C`. There is no copy button yet (see section 8).

---

## 6. Persistence: What the App Remembers

- **Automatic Browser Persistence:** your selected category and your search text are saved to `localStorage` under the key `image_prompt_selector_v1_state` every time either changes. Reload the page, close the tab, or quit the browser entirely — both come back exactly as you left them.
- **What is *not* saved:** nothing else, because nothing else is editable yet. The taxonomy itself is compiled into the app and cannot be changed from the UI.
- **If saving fails:** an amber banner appears under the header reading **"Changes aren't being saved in this browser. Private windows and blocked site storage clear your filter and search when the tab closes."** The app keeps working normally; it just will not remember anything after the tab closes.
- **Private / Incognito windows** clear storage when the last private window closes, so expect the app to forget your filter.
- **Moving the standalone file** to a different folder, or opening it in a different browser, starts you with an empty saved state. The data is tied to where the file lives and which browser opened it.

---

## 7. Button & Control Reference Matrix

| Surface | Button / Control | Icon | Action / Function |
|---|---|---|---|
| Header | **`Image Prompt Selector`** title | ✨ `Sparkles` | Branding only; not clickable |
| Header | Seed dataset line | — | Static count: `Seed Dataset: 282 descriptors across 14 categories` |
| Header | **`Search descriptors or definitions...`** | 🔍 `Search` | Filters cards by descriptor, definition or category name as you type |
| Banner (conditional) | Storage warning | ⚠️ `AlertTriangle` | Appears only when the browser refuses to save state |
| Pill row | **`All (282)`** | 🏷️ `Tag` | Clears the category filter and shows every term |
| Pill row | **`<Category> (<count>)`** ×14 | — | Restricts the grid to that single category |
| Results | Count line | — | Reports `Showing <n> of 282 terms` |
| Results | Term card | — | Displays descriptor, category badge and definition; hovering shows the definition as a tooltip |

Every control on this list is visible on one screen. There are no modals, no destructive actions, no confirmation dialogs and no keyboard shortcuts in the app today.

---

## 8. Not Yet Built

These are described in `IDEA.md` and the project roadmap, and are **not** in the app today. They are listed here so nobody hunts for a missing button:

- *(planned)* Adding, editing or deleting descriptors and categories.
- *(planned)* Selecting descriptors into a prompt, with chips and drag-to-reorder.
- *(planned)* A base-prompt textarea with inline `@` / `/` autocomplete from the taxonomy.
- *(planned)* **Copy to Clipboard** for the assembled prompt. The underlying helper (`src/utils/clipboard.ts`) is already written and `file://`-safe, but no button calls it.
- *(planned)* AI prompt enhancement against an OpenAI-compatible endpoint, with a side-by-side comparison of your prompt and the model's.
- *(planned)* Import / export of the taxonomy, generator-specific presets (Midjourney, Stable Diffusion, Flux) and a light-mode toggle.
