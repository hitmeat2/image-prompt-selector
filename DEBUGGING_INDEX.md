# Debugging Index — Image Prompt Selector

> **Document:** Debugging Index  
> **Project:** Image Prompt Selector  
> **Purpose:** Numbered reference of all application components and sub-features to enable targeted, concise bug reporting (e.g., `"Check 3.4 and 4.2"`).  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## Component 1: `src/App.tsx` (Application Shell, State & Persistence)

*Every item below is rendered directly by `App.tsx`; the app has no `src/components/` directory yet.*

- **1.1 Synchronous Hydration:** `const [hydrated] = useState(loadPersistedState)` reads `image_prompt_selector_v1_state` during the first render, so the saved category and search text are on screen immediately with no spinner and no flicker.
- **1.2 Automatic Persistence Effect:** `useEffect` keyed on `[selectedCategoryId, query]` calls `savePersistedState({ schemaVersion: SCHEMA_VERSION, selectedCategoryId, query })` after every change.
- **1.3 Storage-Blocked Banner:** When `savePersistedState()` returns `false`, `storageBlocked` flips to `true` and an amber `role="status"` strip (`AlertTriangle` icon, text `#fee685` on an `amber-500` `#fe9a00` tint) appears below the header reading "Changes aren't being saved in this browser. Private windows and blocked site storage clear your filter and search when the tab closes."
- **1.4 Category Filter State:** `selectedCategoryId` holds `'all'` or a `Category.id`. Set by the pill click handlers in `1.8`.
- **1.5 Search Query State:** `query` holds the raw search text, updated on every `onChange` of the search input.
- **1.6 Filtered Term Computation:** `filteredTerms` (`useMemo` on `[query, selectedCategoryId]`) keeps a term when the category matches (or is `'all'`) **and** the trimmed lowercase query is a substring of its `descriptor`, `definition` **or** `category`. An empty query matches everything.
- **1.7 Header & Seed Dataset Summary:** Sticky-styled `<header>` with the `Sparkles` logo tile, the `Image Prompt Selector` title, and the line `Seed Dataset: 282 descriptors across 14 categories`, read from `SEED_TAXONOMY.totalTerms` / `totalCategories`.
- **1.8 Search Input:** `<input type="search">` with the `Search` icon and placeholder `Search descriptors or definitions...`. Full-width on small screens, `sm:w-80` above.
- **1.9 Category Pill Row:** An `All (282)` pill with the `Tag` icon, followed by one pill per category labelled `<Name> (<count>)`. The selected pill is indigo `#615fff` with white text; the rest are slate `#0f172b` with a `#1d293d` border.
- **1.10 Result Count Line:** `Showing <n> of 282 terms`, where `<n>` is `filteredTerms.length`.
- **1.11 Term Card Grid:** Responsive grid — one column at base, `sm:grid-cols-2`, `lg:grid-cols-3`. Each card shows the descriptor as an `<h2>`, the category name in a badge, and the definition as body text.
- **1.12 Definition Tooltip:** Each card carries `title={term.definition}`, so the browser's native tooltip repeats the definition on hover.
- **1.13 Empty Result State:** When no term matches, the grid renders nothing and only `Showing 0 of 282 terms` remains. *(No dedicated empty-state message — planned.)*
- **1.14 Term Selection & Prompt Builder:** *(planned)* — selecting descriptors into a prompt, chip reordering, autocomplete and clipboard copy are described in `IDEA.md` and not yet built.

---

## Component 2: `src/data/seed-taxonomy.ts` + `seed-taxonomy.json` (Seed Dataset)

- **2.1 Typed JSON Import:** `seed-taxonomy.ts` imports the generated JSON and re-exports it as `SEED_TAXONOMY: SeedTaxonomy`, which is the single source of taxonomy data for the UI.
- **2.2 Generated Payload:** `seed-taxonomy.json` carries `version` `1.0.0`, `source` `Taxonomy Details.md`, a `generatedAt` ISO timestamp, `totalCategories` 14, `totalTerms` 282, and the `categories` / `terms` arrays. Hand edits are lost on the next `npm run parse-taxonomy`.
- **2.3 Category Counts:** Action / Motion 7, Camera / Technique 30, Color Palette 5, Environment 34, Lighting 12, Material / Texture 13, Mood / Atmosphere 4, Prop / Accessory 15, Reference / Inspiration 23, Rendering / Technical 3, Style / Genre 55, Subject / Object 4, Texture 43, Wardrobe 34. The counts sum to 282.

---

## Component 3: `src/types/index.ts` (Data Models)

- **3.1 Taxonomy Types:** `Category`, `Term` and `SeedTaxonomy` describe the generated payload exactly.
- **3.2 Persisted State Type:** `PersistedAppState` = `{ schemaVersion, selectedCategoryId, query }`, the shape written to `localStorage`.
- **3.3 Prompt Types:** *(planned, declared but unused)* `GeneratorMode`, `SelectedTerm` and `PromptConfig` are the contract for the prompt builder.

---

## Component 4: `src/utils/storage.ts` (Persistence Wrappers)

- **4.1 Key Namespace:** Every key is prefixed `image_prompt_selector_v1_`; the only slice is `state`, giving the full key `image_prompt_selector_v1_state`.
- **4.2 `safeGetItem` / `safeSetItem`:** Wrap `localStorage` in `try`/`catch`. `safeSetItem` returns `false` on `SecurityError` (blocked storage) or `QuotaExceededError` instead of throwing.
- **4.3 `loadJson`:** Returns the supplied fallback when the value is missing or when `JSON.parse` throws, so a corrupted value cannot block startup.
- **4.4 `loadPersistedState`:** Reads the state slice, type-checks `selectedCategoryId` and `query` individually, and falls back to `DEFAULT_APP_STATE` (`'all'`, empty string) per field.
- **4.5 `savePersistedState`:** Serializes `PersistedAppState` and returns `safeSetItem`'s boolean, which drives `1.3`.
- **4.6 `clearPersistedState`:** Removes only this app's key, leaving other apps on the same origin untouched. *(Not yet wired to any UI control.)*
- **4.7 `SCHEMA_VERSION`:** Currently `1`. Bump it and add a migration when `PersistedAppState` changes incompatibly.

---

## Component 5: `src/utils/clipboard.ts` (Clipboard Helper)

- **5.1 `copyTextToClipboard`:** Tries `navigator.clipboard.writeText` first, then falls back to a hidden off-screen `<textarea>` plus `document.execCommand('copy')` so copying also works from `file://`, where the page is not a secure context. Returns a boolean.
- **5.2 Not Yet Wired:** No button calls this helper yet; it exists for the prompt builder *(planned)*.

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
- **7.7 Output & Size Log:** Writes `image-prompt-selector-standalone.html` to the project root and logs its size (currently 325.8 KB).
