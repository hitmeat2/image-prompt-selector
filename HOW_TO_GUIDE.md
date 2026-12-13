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
5. [Reading and Selecting a Term Card](#5-reading-and-selecting-a-term-card)
6. [Building and Copying a Prompt](#6-building-and-copying-a-prompt) — including the three output formats
7. [Persistence: What the App Remembers](#7-persistence-what-the-app-remembers)
8. [Button & Control Reference Matrix](#8-button--control-reference-matrix)
9. [Not Yet Built](#9-not-yet-built)

---

## 1. Overview & Workflow

**Image Prompt Selector** turns a curated visual-style vocabulary into a finished image prompt. It holds **282 descriptors across 14 categories**, each with a one-sentence definition, so you can pick precise wording — `Golden Hour Sunset` rather than "nice light" — add it to your own description, and copy the result in one click. It runs entirely in your browser; nothing is uploaded and no account is needed.

```text
1. Open the app (double-click the standalone file, or npm run dev)
      │
      ▼
2. Describe your image in the prompt dock at the bottom
      │
      ▼
3. Narrow the vocabulary (click a category pill, or type in the search box)
      │
      ▼
4. Click descriptor cards to add them as chips
      │
      ▼
5. Click `Copy Prompt` and paste into your image generator • everything auto-saves
```

Steps 2 and 3 are interchangeable — pick descriptors first and write your description afterwards if you prefer.

---

## 2. Opening the App

You can run it two ways; both behave identically.

- **Standalone file (no server):** double-click `image-prompt-selector-standalone.html`. Everything is inside that one file, including the full 282-term taxonomy, so it works offline and on a machine with no Node.js.
- **Development server:** run `npm run dev` and open **[http://localhost:3000](http://localhost:3000)**.

These two are separate storage areas. A prompt you build in the browser tab at `localhost:3000` will not appear in the double-clicked file, and the reverse is also true.

On open you see the header — the **Image Prompt Selector** title, the line **`Seed Dataset: 282 descriptors across 14 categories`**, and the search box — the category pills, the grid of 282 cards, and the **prompt dock** fixed across the bottom of the window.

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

**Filtering never affects your selections.** Descriptors you have already picked stay in the prompt dock even when the card is filtered out of view.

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

## 5. Reading and Selecting a Term Card

Each card has three parts:

- **Descriptor** (bold white heading) — the exact text that goes into your prompt, punctuation included: `Dutch Angle (Canted)`, `Anime / Manga`, `worn / distressed cloth`.
- **Category badge** (top-right) — the category name, preceded by a **plus** icon when the card is not selected and a **check** icon when it is.
- **Definition** (grey body text) — one sentence describing what the descriptor does to an image. The same text also appears as a native browser tooltip when you hover the card.

**Click anywhere on a card to add that descriptor to your prompt.** The whole card is the button. A selected card turns indigo-tinted with an indigo border and ring, and its badge switches to a check mark.

**Click the card again to remove it.** Selecting is a toggle, so the same click takes it back out.

---

## 6. Building and Copying a Prompt

The **prompt dock** is fixed across the bottom of the window and is always visible.

### Write your own description

Type into the textarea on the left — placeholder **`Describe your image, then click descriptors above to add them...`**. This is your subject and scene, in your own words, and it always comes first in the finished prompt. You can drag its bottom-right corner to make it taller.

You can leave it empty if you only want descriptors.

### Watch the chips

Below the textarea is the selected-descriptor row. It starts at **`No descriptors selected`** and becomes **`3 selected`** followed by one chip per pick.

- Chips appear **in the order you clicked them**, which is the order they appear in the prompt. Pick the descriptors that matter most first.
- **Click a chip to remove it.** Each carries an `✕` and the tooltip `Remove <descriptor>`.

### Choose an output format

Above the preview is a three-way switch. It changes what gets built and what gets copied — pick the one that matches where you are pasting.

#### **`Compact`** (default)

Your description and the descriptors, joined with commas:

```text
A lone saxophone player on a fire escape, Film Noir, Golden Hour Sunset, grainy film texture, Dutch Angle (Canted), Rainy Neon Alleyway
```

Use it for **Stable Diffusion, SDXL and Midjourney**. Short, and it stays inside the 77-token window those models read.

#### **`Detailed`**

One sentence per descriptor, carrying its category and its full definition:

```text
A lone saxophone player on a fire escape. Style / Genre: Film Noir — Moody black-and-white
cinematic style with venetian blind shadows, stark silhouettes, and smoky haze. Lighting:
Golden Hour Sunset — Natural, warm, early-evening sunlight throwing orange, pink, and gold
light over the scene. ...
```

Use it for **Flux, DALL·E 3 and Midjourney v6+**, which read long natural language and reward the extra detail. The same five picks run to about 129 tokens, so expect the counter to turn amber.

#### **`JSON`**

A structured payload of your description plus each descriptor and its category:

```json
{
  "basePrompt": "A lone saxophone player on a fire escape",
  "terms": [
    { "descriptor": "Film Noir", "category": "Style / Genre" },
    { "descriptor": "Golden Hour Sunset", "category": "Lighting" }
  ]
}
```

Use it to hand your selection to a **language model** — ChatGPT, Claude, or a local model — and ask it to write the finished prompt, or to save a recipe you can rebuild later. Definitions are left out deliberately to keep it small; the model already knows these terms.

> ⚠️ **Don't paste JSON into an image generator.** It will read the braces and quote marks as part of your prompt and give you nonsense.

### Watch the token counter

To the right of the switch: **`22 words · ~29 tokens`**.

Stable Diffusion and SDXL cut a prompt off at **77 tokens** and say nothing, so anything past that point is silently discarded. When your estimate crosses that line on **`Compact`** or **`Detailed`**, the counter turns amber and adds **`· over the 77-token Stable Diffusion limit`**.

- The count is an **estimate** (about 1.3 tokens per word). It exists to warn you before truncation, not to match any one model's tokenizer exactly.
- **`JSON`** never warns, because it isn't going to an image generator.

### Read the live preview

The monospace strip at the bottom of the dock shows the finished prompt in the chosen format, rebuilt on every keystroke, click and format change. Empty, it reads **`Your prompt will appear here.`**

The preview text is selectable, so you can also select and copy it by hand.

### Copy it

- **`Copy Prompt`** (indigo, clipboard icon) copies the assembled prompt **in whichever format is currently selected**. The label confirms with **`Copied!`** for two seconds, or warns **`Copy failed`** if the browser refused. The button is greyed out while the prompt is empty.
- Copying works from the double-clicked file as well as over `http://localhost`.
- If you ever see **`Copy failed`**, select the preview text and press `Ctrl + C` instead.

### Start over

- **`Clear All`** (outlined, bin icon) empties **both** the textarea and every chip. Because that discards your typed work, it asks first: **"Clear your prompt text and all selected descriptors?"** Click Cancel and nothing changes. The button is greyed out when there is nothing to clear.
- `Clear All` does **not** reset your category pill, your search text, or your chosen output format.

---

## 7. Persistence: What the App Remembers

- **Automatic Browser Persistence:** your selected category, search text, prompt description, chosen descriptors and output format are saved to `localStorage` under the key `image_prompt_selector_v1_state` every time any of them changes. Reload the page, close the tab, or quit the browser entirely — a half-written prompt is still there when you come back.
- **What is *not* saved:** the taxonomy itself is compiled into the app and cannot be changed from the UI, and there is no history of previously copied prompts.
- **If saving fails:** an amber banner appears under the header reading **"Changes aren't being saved in this browser. Private windows and blocked site storage clear your prompt, picks, filter and search when the tab closes."** The app keeps working normally; it just will not remember anything after the tab closes.
- **Private / Incognito windows** clear storage when the last private window closes, so expect the app to forget your prompt.
- **Moving the standalone file** to a different folder, or opening it in a different browser, starts you with an empty saved state. The data is tied to where the file lives and which browser opened it.
- **After a taxonomy rebuild:** if a descriptor you had selected no longer exists, it is quietly dropped from your selection the next time the app loads. Nothing else is affected.

---

## 8. Button & Control Reference Matrix

| Surface | Button / Control | Icon | Action / Function |
|---|---|---|---|
| Header | **`Image Prompt Selector`** title | ✨ `Sparkles` | Branding only; not clickable |
| Header | Seed dataset line | — | Static count: `Seed Dataset: 282 descriptors across 14 categories` |
| Header | **`Search descriptors or definitions...`** | 🔍 `Search` | Filters cards by descriptor, definition or category name as you type |
| Banner (conditional) | Storage warning | ⚠️ `AlertTriangle` | Appears only when the browser refuses to save state |
| Pill row | **`All (282)`** | 🏷️ `Tag` | Clears the category filter and shows every term |
| Pill row | **`<Category> (<count>)`** ×14 | — | Restricts the grid to that single category |
| Results | Count line | — | Reports `Showing <n> of 282 terms` |
| Results | Term card | ➕ `Plus` / ✅ `Check` | Click anywhere on the card to add or remove that descriptor; hover shows the definition |
| Prompt dock | Description textarea | — | Your own wording; always leads the assembled prompt |
| Prompt dock | Selected counter | — | Reads `No descriptors selected` or `<n> selected` |
| Prompt dock | Descriptor chip | ✖️ `X` | Click to remove that descriptor from the prompt |
| Prompt dock | **`Compact`** / **`Detailed`** / **`JSON`** | — | Chooses the output format; the active one is filled indigo. Hover any of them for what it is for |
| Prompt dock | Word & token counter | — | Reads `<n> words · ~<n> tokens`; turns amber past 77 tokens on `Compact` and `Detailed` |
| Prompt dock | **`Copy Prompt`** | 📋 `ClipboardCopy` | Copies the assembled prompt; shows `Copied!` or `Copy failed` for two seconds. Disabled when empty |
| Prompt dock | **`Clear All`** | 🗑️ `Trash2` | Clears the description and every chip (with confirmation). Disabled when empty |
| Prompt dock | Live preview | — | Selectable monospace text of the finished prompt |

There are no modals and no keyboard shortcuts in the app today. The only confirmation dialog is the one on **`Clear All`**.

---

## 9. Not Yet Built

These are described in `IDEA.md` and the project roadmap, and are **not** in the app today. They are listed here so nobody hunts for a missing button:

- *(planned)* Adding, editing or deleting descriptors and categories.
- *(planned)* Drag-to-reorder for the selected chips. Order is currently the order you clicked, and the only way to change it is to remove a chip and re-add it.
- *(planned)* Per-descriptor weighting, a negative-prompt field, and generator-specific syntax presets (Midjourney `--ar` flags, Stable Diffusion parenthesis weighting). The format switch chooses prose shape, not generator-specific syntax.
- *(planned)* Inline `@` / `/` autocomplete inside the description textarea.
- *(planned)* AI prompt enhancement against an OpenAI-compatible endpoint, with a side-by-side comparison of your prompt and the model's.
- *(planned)* Import / export of the taxonomy, and a light-mode toggle.
