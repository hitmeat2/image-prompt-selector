# Debugging Index — Image Prompt Selector

> **Document:** Debugging Index  
> **Project:** Image Prompt Selector  
> **Purpose:** Numbered reference of all application components and sub-features to enable targeted, concise bug reporting (e.g., `"Check 3.4 and 4.2"`).  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## Component 1: `src/App.tsx` (Application Shell, State & Persistence)

*`App.tsx` owns all state and composes the three UI components (8, 9, 10); the items below are its own logic and the header it still renders directly.*

- **1.1 Synchronous Hydration:** `const [hydrated] = useState(loadPersistedState)` reads `image_prompt_selector_v1_state` during the first render, so the saved category, search text, base prompt and selected descriptors are on screen immediately with no spinner and no flicker.
- **1.2 Automatic Persistence Effect:** `useEffect` keyed on `[selectedCategoryId, query, basePrompt, selectedTermIds, promptFormat]` calls `savePersistedState({ … })` with all five fields after every change.
- **1.3 Storage-Blocked Banner:** When `savePersistedState()` returns `false`, `storageBlocked` flips to `true` and an amber `role="status"` strip (`AlertTriangle` icon, text `#fee685` on an `amber-500` `#fe9a00` tint) appears below the header reading "Changes aren't being saved in this browser. Private windows and blocked site storage clear your prompt, picks, filter and search when the tab closes."
- **1.4 Category Filter State:** `selectedCategoryId` holds `'all'` or a `Category.id`. Set by the pill click handlers in `1.8`.
- **1.5 Search Query State:** `query` holds the raw search text, updated on every `onChange` of the search input.
- **1.6 Filtered Term Computation:** `filteredTerms` (`useMemo` on `[query, selectedCategoryId]`) keeps a term when the category matches (or is `'all'`) **and** the trimmed lowercase query is a substring of its `descriptor`, `definition` **or** `category`. An empty query matches everything.
- **1.7 Header & Seed Dataset Summary:** Sticky-styled `<header>` with the `Sparkles` logo tile, the `Image Prompt Selector` title, and the line `Seed Dataset: 282 descriptors across 14 categories`, read from `SEED_TAXONOMY.totalTerms` / `totalCategories`.
- **1.8 Search Input:** `<input type="search">` with the `Search` icon and placeholder `Search descriptors or definitions...`. Full-width on small screens, `sm:w-80` above.
- **1.9 Category Pill Row:** An `All (282)` pill with the `Tag` icon, followed by one pill per category labelled `<Name> (<count>)`. The selected pill is indigo `#615fff` with white text; the rest are slate `#0f172b` with a `#1d293d` border. Rendered by `CategoryFilter.tsx` (Component 8).
- **1.10 Result Count Line:** `Showing <n> of 282 terms`, where `<n>` is `filteredTerms.length`.
- **1.11 Term Card Grid:** Responsive grid — one column at base, `sm:grid-cols-2`, `lg:grid-cols-3`. Each card is rendered by `TermCard.tsx` (Component 9).
- **1.12 Definition Tooltip:** Each card carries `title={term.definition}`, so the browser's native tooltip repeats the definition on hover.
- **1.13 Empty Result State:** When no term matches, the grid renders nothing and only `Showing 0 of 282 terms` remains. *(No dedicated empty-state message — planned.)*
- **1.14 Term Selection State:** `selectedTermIds: string[]` holds the picked `Term.id` values **in the order the user clicked them**, which is the order they appear in the prompt. `toggleTerm` adds an id or removes it if already present; `removeTerm` removes one; `clearAll` empties the list and the base prompt together.
- **1.15 Stale Selection Pruning:** The `useState` initializer filters hydrated `selectedTermIds` against `SEED_TAXONOMY.terms`, so ids that disappeared after a `npm run parse-taxonomy` are dropped silently instead of rendering an empty chip.
- **1.16 Base Prompt State:** `basePrompt` holds the user's own description, typed in the prompt dock textarea and persisted with everything else.
- **1.17 Assembled Prompt Derivation:** `assembledPrompt` (`useMemo` on `[promptFormat, basePrompt, selectedTerms]`) calls `buildPrompt()` (`11.4`), which dispatches to the format the user selected.
- **1.18 Selected-Term Resolution:** `selectedTerms` (`useMemo` on `[selectedTermIds]`) maps ids back to `Term` objects and drops any that cannot be resolved, so the chips and the prompt can never contain an unknown id.
- **1.19 Dock Clearance Padding:** `<main>` carries `pb-64` (256px) so the fixed prompt dock cannot cover the last row of cards when the page is scrolled to the bottom.
- **1.20 Prompt Format State:** `promptFormat` holds `'compact'`, `'detailed'` or `'json'`, is persisted with everything else, and is passed to `buildPrompt()` (`11.4`) to produce `assembledPrompt`.

---

## Component 2: `src/data/seed-taxonomy.ts` + `seed-taxonomy.json` (Seed Dataset)

- **2.1 Typed JSON Import:** `seed-taxonomy.ts` imports the generated JSON and re-exports it as `SEED_TAXONOMY: SeedTaxonomy`, which is the single source of taxonomy data for the UI.
- **2.2 Generated Payload:** `seed-taxonomy.json` carries `version` `1.0.0`, `source` `Taxonomy Details.md`, a `generatedAt` ISO timestamp, `totalCategories` 14, `totalTerms` 282, and the `categories` / `terms` arrays. Hand edits are lost on the next `npm run parse-taxonomy`.
- **2.3 Category Counts:** Action / Motion 7, Camera / Technique 30, Color Palette 5, Environment 34, Lighting 12, Material / Texture 13, Mood / Atmosphere 4, Prop / Accessory 15, Reference / Inspiration 23, Rendering / Technical 3, Style / Genre 55, Subject / Object 4, Texture 43, Wardrobe 34. The counts sum to 282.

---

## Component 3: `src/types/index.ts` (Data Models)

- **3.1 Taxonomy Types:** `Category`, `Term` and `SeedTaxonomy` describe the generated payload exactly.
- **3.2 Persisted State Type:** `PersistedAppState` = `{ schemaVersion, selectedCategoryId, query }`, the shape written to `localStorage`.
- **3.3 Prompt Types:** *(planned, declared but unused)* `GeneratorMode`, `SelectedTerm` and `PromptConfig` are the contract for per-term weighting, a negative prompt and generator presets.
- **3.4 `PromptFormat`:** Union of `'compact' | 'detailed' | 'json'`, the output shape chosen in the dock.

---

## Component 4: `src/utils/storage.ts` (Persistence Wrappers)

- **4.1 Key Namespace:** Every key is prefixed `image_prompt_selector_v1_`; the only slice is `state`, giving the full key `image_prompt_selector_v1_state`.
- **4.2 `safeGetItem` / `safeSetItem`:** Wrap `localStorage` in `try`/`catch`. `safeSetItem` returns `false` on `SecurityError` (blocked storage) or `QuotaExceededError` instead of throwing.
- **4.3 `loadJson`:** Returns the supplied fallback when the value is missing or when `JSON.parse` throws, so a corrupted value cannot block startup.
- **4.4 `loadPersistedState`:** Reads the state slice and type-checks every field independently — `selectedCategoryId` and `query` as strings, `basePrompt` as a string, `selectedTermIds` as an array filtered down to string members — falling back to `DEFAULT_APP_STATE` per field.
- **4.5 `savePersistedState`:** Serializes `PersistedAppState` and returns `safeSetItem`'s boolean, which drives `1.3`.
- **4.6 `clearPersistedState`:** Removes only this app's key, leaving other apps on the same origin untouched. *(Not yet wired to any UI control; the **`Clear All`** button in `10.4` clears state in memory, which the persistence effect then writes.)*
- **4.7 `SCHEMA_VERSION`:** Currently `1`. Bump it and add a migration when `PersistedAppState` changes incompatibly.
- **4.8 Additive Schema Compatibility:** `basePrompt`, `selectedTermIds` and `promptFormat` were each added without bumping the version, because `4.4` validates every field on its own: state written by an earlier build simply loads with the new fields at their defaults.
- **4.9 `promptFormat` Validation:** Accepted only if the stored string is a member of `PROMPT_FORMATS` (`compact`, `detailed`, `json`); anything else falls back to `'compact'`, so a hand-edited or stale value cannot put the dock into an unknown format.

---

## Component 5: `src/utils/clipboard.ts` (Clipboard Helper)

- **5.1 `copyTextToClipboard`:** Tries `navigator.clipboard.writeText` first, then falls back to a hidden off-screen `<textarea>` plus `document.execCommand('copy')` so copying also works from `file://`, where the page is not a secure context. Returns a boolean.
- **5.2 Caller:** The **`Copy Prompt`** button in `10.3`. Both paths require a genuine user gesture; a click dispatched from script without user activation returns `false` and surfaces as **`Copy failed`**.

---

## Component 6: `scripts/parse-taxonomy.js` (Taxonomy Generator)

- **6.1 Input Resolution:** `--input <path>` wins; otherwise the vault copy of `Taxonomy Details.md`, otherwise a copy in the project root. Throws a message listing both tried paths if neither exists.
- **6.2 Markdown Table Parsing:** Keeps only lines starting with `|` whose first cell parses as a number; skips the `| # |` header row and `|---|` separator rows; requires at least 4 cells.
- **6.3 Text Normalization:** `normalizeText` converts non-breaking hyphens (`\u2011`) to `-`, narrow/no-break spaces (`\u202f`, `\u00a0`) to ordinary spaces, strips leading and trailing `**`, and trims.
- **6.4 Slug & ID Assignment:** `slugify` lowercases, drops quotes and apostrophes, and collapses non-alphanumerics to `-`. Term id is `<categorySlug>--<descriptorSlug>`, with `-<index>` appended if that id is already used.
- **6.5 Category Accents:** `CATEGORY_ACCENTS` maps each of the 14 category names to a Tailwind color family; an unknown category falls back to `slate`.
- **6.6 Payload Write:** Writes `version`, `source`, `generatedAt`, totals and both arrays as pretty-printed JSON, then logs `Parsed <n> terms across <m> categories -> src/data/seed-taxonomy.json`. Throws if zero rows parsed.

---

## Component 7: `scripts/build-standalone.mjs` (Single-File HTML Bundler)

- **7.1 Fail-Fast Precondition:** Throws `Missing dist/index.html. Run "npm run build:dist" first.` when `dist/` has not been built.
- **7.2 Asset Inlining:** Replaces every `<link rel="stylesheet">` with an inline `<style>` block and rewrites the `<link rel="icon">` favicon to a base64 data URI (dropping the tag if the file is missing).
- **7.3 Module Script Relocation:** Removes each `<script type="module" src>` from `<head>`, collects the code, and re-inserts it inline just before `</body>`. Throws if no module script was found.
- **7.4 Leftover-File Guard:** Fails with `Not inlined (raise build.assetsInlineLimit or remove the reference): …` if any non-JS/CSS file remains in `dist/assets/`, if any `src=` / `href=` / CSS `url()` still points at a local file, or if the JS contains `new URL(…, import.meta.url)`.
- **7.5 `$`-Safe & Script-Tag Escaping:** Every `String.prototype.replace` is given a function callback so `$&`, `$1` and `$'` in minified code are not re-interpreted, and `</script>` inside inlined code is rewritten to `<\/script>`.
- **7.6 Variant Globals:** Inserts `<script>window.__APP_VARIANT__ = "desktop";</script>` at the top of `<head>`. `VARIANTS` holds only `desktop`; this app has no mobile build.
- **7.7 Output & Size Log:** Writes `image-prompt-selector-standalone.html` to the project root and logs its size (currently 334.6 KB).

---

## Component 8: `src/components/CategoryFilter.tsx` (Category Pill Row)

- **8.1 All Pill:** Renders `All (<totalTerms>)` with the `Tag` icon; calls `onSelect('all')`.
- **8.2 Category Pills:** One pill per `Category`, labelled `<name> (<count>)`, calling `onSelect(category.id)`. Selection is single-choice — clicking a pill replaces the filter rather than adding to it.
- **8.3 Active Styling:** The active pill is `bg-indigo-500` `#615fff` with white text; inactive pills are `bg-slate-900` `#0f172b` with a `#1d293d` border and `#cad5e2` text.

---

## Component 9: `src/components/TermCard.tsx` (Descriptor Card)

- **9.1 Whole-Card Toggle:** The card is a `<button>` calling `onToggle(term.id)`, so the entire card area selects or deselects the descriptor.
- **9.2 Selected State:** When selected the card takes an indigo border, an `indigo-500/10` fill and a `ring-1` highlight, and carries `aria-pressed="true"` for assistive tech and for testing.
- **9.3 Badge Affordance:** The top-right badge shows the category name behind a `Plus` icon when unselected and a `Check` icon on an indigo fill when selected.
- **9.4 Definition & Tooltip:** The definition renders as body text and is repeated in the native `title` tooltip.

---

## Component 10: `src/components/PromptBuilder.tsx` (Fixed Prompt Dock)

- **10.1 Base Prompt Textarea:** Two-row resizable `<textarea>`, placeholder `Describe your image, then click descriptors above to add them...`, calling `onBasePromptChange` on every keystroke.
- **10.2 Selected Chips:** One chip per selected descriptor, in pick order, each a button carrying an `X` icon and the tooltip `Remove <descriptor>`; clicking it calls `onRemoveTerm`. A counter to their left reads `No descriptors selected` or `<n> selected`.
- **10.3 `Copy Prompt` Button:** Calls `copyTextToClipboard` (`5.1`) with the assembled prompt, then shows **`Copied!`** with a `Check` icon, or **`Copy failed`** with an `X` icon, reverting after 2000 ms. Disabled while the assembled prompt is empty.
- **10.4 `Clear All` Button:** Guarded by `window.confirm('Clear your prompt text and all selected descriptors?')`; on confirm it clears both the chips and the textarea. Disabled while there is nothing to clear. Cancelling leaves everything untouched.
- **10.5 Live Preview:** A monospace, `select-all`, scrollable block showing the assembled prompt, or the placeholder `Your prompt will appear here.` when empty.
- **10.6 Timer Cleanup:** The copy-state reset timer is stored in a ref and cleared on unmount so it cannot fire against an unmounted component.
- **10.7 Format Switch:** A three-button `role="group"` labelled **`Compact`** / **`Detailed`** / **`JSON`**, the active one filled indigo `#615fff` and carrying `aria-pressed="true"`. Each button's `title` states what the format is for. Switching rewrites the preview immediately, and **`Copy Prompt`** always copies whichever format is showing.
- **10.8 Word & Token Counter:** Reads `<words> words · ~<tokens> tokens`. For **`Compact`** and **`Detailed`** it turns amber `#fee685` and appends `· over the 77-token Stable Diffusion limit` once the estimate passes `CLIP_TOKEN_LIMIT`. **`JSON`** never warns, because it is not sent to an image generator; its tooltip says so.
- **10.9 Emptiness Test:** `hasContent` is computed from the base prompt and the selection, **not** from the assembled string, because `JSON` renders a non-empty object even when nothing is selected. It gates the preview placeholder and both buttons.

---

## Component 11: `src/utils/prompt.ts` (Prompt Assembly)

- **11.1 `assemblePrompt(basePrompt, descriptors)`:** The **`Compact`** format. Trims every part, drops the empty ones, and joins the rest with `, `. A prompt with no base text is therefore just the descriptors, and no stray leading or doubled separator is ever produced.
- **11.2 `assembleDetailedPrompt(basePrompt, terms)`:** The **`Detailed`** format. One sentence per descriptor as `<Category>: <Descriptor> — <definition>`, preceded by the base text. `endWithPeriod()` adds a full stop only where the text does not already end in `.`, `!` or `?` — one definition in the dataset (`Vacation-Themed Anthropomorphism`) has no trailing period, and this is what keeps the sentence flow intact.
- **11.3 `assemblePromptJson(basePrompt, terms)`:** The **`JSON`** format. Two-space-indented `{ basePrompt, terms: [{ descriptor, category }] }`. Definitions are deliberately **excluded** to keep the payload small for a language model. Not intended for an image generator.
- **11.4 `buildPrompt(format, basePrompt, terms)`:** Dispatches on `PromptFormat`, defaulting to compact for an unknown value.
- **11.5 `countWords` / `estimateTokens` / `CLIP_TOKEN_LIMIT`:** Word count by whitespace split; token estimate at `ceil(words × 1.3)`, deliberately approximate because it exists to warn before CLIP truncation rather than to match one tokenizer. `CLIP_TOKEN_LIMIT` is `77`.

---

## Component 12: `src/index.css` (Tailwind Entry & Build Scope)

- **12.1 Scoped Source Detection:** `@import "tailwindcss" source(none);` disables Tailwind 4's automatic project-wide scanning, and two explicit `@source` rules re-add only `../index.html` and `./**/*.{ts,tsx}`.
- **12.2 Why It Is Scoped:** Automatic detection scans every non-ignored file in the project, including the markdown docs. The word "invisible" in the Executive Summary caused Tailwind to emit `.invisible{visibility:hidden}` into the bundle, so editing prose changed the shipped artifact. Scoping makes the build a function of the code alone and removed 1.88 kB of dead CSS (20.77 kB → 18.89 kB).
- **12.3 Reproducibility Guarantee:** Two consecutive `npm run build` runs now produce a byte-identical `image-prompt-selector-standalone.html`. If that ever stops being true, suspect a new unscoped source or a non-deterministic step in the bundler, not Tailwind.
- **12.4 Base Layer:** `@layer base` applies `bg-slate-950 text-slate-100 antialiased` to `body`. Classes used only here still resolve, because this file matches the `./**/*.{ts,tsx}`-adjacent CSS scan of its own `@apply` directives.
