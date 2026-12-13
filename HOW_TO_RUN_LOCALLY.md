# How To Run Locally — Image Prompt Selector

> **Document:** Quick Start & Local Execution Guide  
> **Project:** Image Prompt Selector  
> **Project Folder:** `<app-root>`  
> **Default Local URL:** [http://localhost:3000](http://localhost:3000)  
> **Standalone Artifact:** `image-prompt-selector-standalone.html`  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## 1. Quick Start (Local Development Server)

### Step 1: Open Terminal & Navigate to Project

```bash
cd "<app-root>"
```

### Step 2: Install Dependencies (First Run Only)

```bash
npm install
```

Node.js LTS 20 or later is required *(default — confirm)*. Check with `node -v`.

### Step 3: Start the Vite Dev Server

```bash
npm run dev
```

### Step 4: Open in Browser

Navigate to **[http://localhost:3000](http://localhost:3000)** in Chrome, Edge, or Firefox. Edits to `src/` hot-reload instantly.

---

## 2. Running the Standalone HTML Bundle (No Server Required)

1. Generate the single-file bundle: `npm run build`
2. Open `<app-root>/image-prompt-selector-standalone.html` directly in Chrome, Edge, or Firefox (or serve it from any static web server; see `DEPLOYMENT_GUIDE.md`).
3. Your selected category, search text, prompt description, chosen descriptors and output format persist in `localStorage` under `image_prompt_selector_v1_state`, so closing the tab or the whole browser and reopening the file restores exactly where you were.

The dev server and the standalone file are **different origins**, so each keeps its own saved state. Work done at `http://localhost:3000` does not appear in the double-clicked file, and vice versa.

---

## 3. Regenerating the Taxonomy

The 282 descriptors are compiled into `src/data/seed-taxonomy.json` and shipped with the app. Regenerate them after editing the source note:

```bash
npm run parse-taxonomy                      # reads Taxonomy Details.md from its default locations
node scripts/parse-taxonomy.js --input "path/to/Taxonomy Details.md"
node scripts/parse-taxonomy.js --output "src/data/seed-taxonomy.json"
```

The script prints `Parsed 282 terms across 14 categories -> src\data\seed-taxonomy.json`. Rebuild with `npm run build` afterwards so the standalone file carries the new data.

---

## 4. NPM Scripts Reference

| Command | Purpose | When to Use |
|---|---|---|
| `npm install` | Installs dependencies into `node_modules/`. | First run, or after pulling new packages. |
| `npm run dev` | Starts Vite dev server on port `3000` with HMR. | Active development and UI testing. |
| `npm run build` | Default build: `tsc -b`, `vite build`, then bundles `image-prompt-selector-standalone.html`. | Producing the portable single-file deliverable. |
| `npm run build:dist` | Runs `tsc -b` type-checking and `vite build` into `dist/` only. | Serving `dist/` from a web server. |
| `npm run build:standalone` | Alias for `npm run build`. | Same as `build`. |
| `npm run preview` | Serves `dist/` locally (default port `4173`). | Testing production output over HTTP. |
| `npm run lint` | Runs `oxlint` using `.oxlintrc.json`. | Before committing. |
| `npm run parse-taxonomy` | Regenerates `src/data/seed-taxonomy.json` from `Taxonomy Details.md`. | After editing the taxonomy source note. |

---

## 5. Stopping and Restarting the Server

- **To Stop:** `Ctrl + C` in the terminal running the server. **To Restart:** `npm run dev`.
- **Port `3000` already in use:** Vite tries the next port (`3001`), or free it:

  ```bash
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F
  ```

---

## 6. Troubleshooting Common Issues

| Symptom | Cause | Solution |
|---|---|---|
| `'npm' is not recognized` | Node.js is not in `PATH`. | Verify `node -v` and reopen your terminal. |
| Port `3000` already in use | Another Vite server is running. | Vite picks the next port, or stop the other server with `Ctrl + C`. |
| Filter, search and prompt reset on every reload | Site storage is blocked, or you are in a Private/Incognito window. | The amber "Changes aren't being saved in this browser" banner confirms it. Use a standard browser profile and allow site data. |
| **`Copy Prompt`** shows `Copy failed` | The browser refused both `navigator.clipboard.writeText` and the `execCommand('copy')` fallback — usually no user gesture, or a hardened clipboard policy. | Select the preview text and press `Ctrl + C`. In automated tests, dispatch a real input event rather than calling `.click()` from script. |
| A previously selected descriptor disappeared | The taxonomy was regenerated and that term's id changed or was removed. | Expected: stale ids are pruned on load (Debugging Index `1.15`). Re-pick the descriptor. |
| Dev server shows different data than the standalone file | `http://localhost:3000` and `file://` are separate storage origins. | Expected. Test persistence in whichever one you are shipping. |
| `Missing dist/index.html. Run "npm run build:dist" first.` | `scripts/build-standalone.mjs` was run on its own. | Run `npm run build`, which performs both steps in order. |
| `Not inlined (raise build.assetsInlineLimit or remove the reference): …` | A new asset was emitted as a separate file, breaking the single-file rule. | Raise `build.assetsInlineLimit` in `vite.config.ts`, or import the asset from `src/assets/` instead of `public/`. |
| `Could not find Taxonomy Details.md at: …` | `npm run parse-taxonomy` could not locate the source note. | Pass the path explicitly: `node scripts/parse-taxonomy.js --input "path/to/Taxonomy Details.md"`. |
| `No taxonomy rows parsed from …` | The source note's table lost its leading `|` pipes or its numeric first column. | Restore the `| # | Descriptor | Category | Definition |` table format. |
