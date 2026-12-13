# Deployment Guide — Image Prompt Selector

> **Document:** Deployment Guide  
> **Project:** Image Prompt Selector  
> **Target File:** `image-prompt-selector-standalone.html` (336.4 KB)  
> **Audience:** Developers and whoever hosts the app  
> **Parent Hub:** [[IPS — Overview]]  
> **Date:** December 2026  

---

## 1. Build

```bash
cd "<app-root>"
npm install          # first time only
npm run build
```

`npm run build` runs `tsc -b`, then `vite build` into `dist/`, then `node scripts/build-standalone.mjs`. It prints the result:

```text
Built standalone bundle: <app-root>\image-prompt-selector-standalone.html (336.4 KB)
```

| Output | Size | Contents |
|---|---|---|
| `image-prompt-selector-standalone.html` | 336.4 KB | The whole app: inlined CSS (20.77 kB), inlined module JS (310.53 kB) including React and the 282-term taxonomy, and the favicon as a data URI |
| `dist/` | same assets, unbundled | `index.html` plus `assets/*.css` and `assets/*.js`, for Method B |

There is **no mobile build**. `VARIANTS` in `scripts/build-standalone.mjs` contains only `desktop`; the single file uses responsive breakpoints instead. Re-measure the size after each build and update this table if it moves by more than ~10%.

The built `image-prompt-selector-standalone.html` is committed to the repository. Rebuild before any commit that changes `src/`, `index.html`, `vite.config.ts` or the bundler.

---

## 2. Method A: Standalone File (Default, No Server)

1. Build, then take `<app-root>/image-prompt-selector-standalone.html`.
2. Distribute it by copy, file share, email attachment, or software distribution — it is an ordinary HTML document.
3. The recipient **double-clicks the file**. It opens in their default browser over `file://` and runs immediately. No install, no Node.js, no network connection.

**Where the data lives.** Browser storage is tied to the browser profile and to the file's location. Therefore:

- Moving or renaming the file, or opening it in a different browser, starts the user with an empty saved state (the taxonomy itself is unaffected — it is compiled in).
- Tell users to keep the file in one fixed place, such as a per-user documents folder.
- Private / Incognito windows clear storage when the last private window closes.

**What does not work from `file://`.** The page is not a secure context in every browser, so secure-context features are unavailable. This app currently uses **none** of them, so there is nothing to lose today:

| Feature | Used today? | Note |
|---|---|---|
| `localStorage` | Yes | Works from `file://` |
| Clipboard API | Yes, by **`Copy Prompt`** | Verified working from `file://`: `src/utils/clipboard.ts` falls back to `document.execCommand('copy')` when `navigator.clipboard` rejects. Needs a genuine user click |
| Microphone / camera / wake lock | No | Would require Method B over HTTPS |
| `fetch` of local files | No | Blocked from `file://`; load user data via `<input type="file">` if ever needed |

When the *(planned)* AI enhancement feature lands it will call an HTTP endpoint, and a browser may refuse that from `file://`. Use Method B in that case.

---

## 3. Method B: Static Web Server (Optional)

Serve **either** the single standalone file **or** the `dist/` folder from any static host — IIS, nginx, Apache, an internal file server, S3. No server-side code, no runtime configuration.

```bash
npm run build         # standalone file, copy it anywhere and serve it
npm run build:dist    # dist/ folder, copy its contents to the web root
```

- **Serve over HTTPS** (or `localhost`) so secure-context features work when they are added.
- `base: './'` in `vite.config.ts` means `dist/` can live in a subfolder (`https://host/tools/image-prompt-selector/`) without rebuilding.
- **Data is per origin.** Every app served from the same scheme + host + port shares one `localStorage`, which is why every key here is prefixed `image_prompt_selector_v1_`. Changing the host or port starts users with empty saved state.
- **Caching:** the file name does not change between builds, so browsers may serve a stale copy after an update. Either tell users to hard-refresh (`Ctrl + Shift + R`), or set short cache headers on the HTML.

**Iframe embedding** (optional). The app needs no special permissions today:

```html
<iframe
  src="https://<host>/<path>/image-prompt-selector-standalone.html"
  allow="clipboard-write"
  style="width:100%;height:850px;border:none;">
</iframe>
```

`allow="clipboard-write"` is required for the **`Copy Prompt`** button to work inside an iframe.

---

## 4. URL Parameters

| Parameter | Values | Effect |
|---|---|---|
| `?variant=` | `mobile` | **Not supported by this app.** The framework reads it only in apps that opt in to a mobile build; this app ships `desktop` only, and `window.__APP_VARIANT__` is always `"desktop"`. |

The app accepts no URL parameters today. Selected category and search text are persisted in browser storage, not in the URL. If deep links become useful, add them here when they are built.

---

## 5. Verification Checklist

Run through this after every build, before handing the file to anyone:

- [ ] `npm run build` completes and prints a size within ~10% of 336.4 KB, or the change is explained.
- [ ] The bundler printed no `Not inlined (…)` error.
- [ ] Open the file by double-click (`file://`): the app renders with no console errors.
- [ ] DevTools → **Network**: no failed or external requests (expect only the document itself).
- [ ] Header reads `Seed Dataset: 282 descriptors across 14 categories`, and the grid shows 282 cards.
- [ ] Clicking a category pill filters the grid and the count line updates.
- [ ] Typing in the search box filters by descriptor, definition and category.
- [ ] Clicking a term card selects it (indigo border, check badge) and adds a chip to the prompt dock; clicking again removes it.
- [ ] Typing in the dock textarea and selecting descriptors updates the live preview, joined with `, `.
- [ ] Switching **`Compact`** / **`Detailed`** / **`JSON`** rewrites the preview, and the counter turns amber on `Detailed` past 77 tokens but never on `JSON`.
- [ ] **`Copy Prompt`** reports **`Copied!`** and the clipboard holds the previewed text **in the selected format** when pasted elsewhere.
- [ ] **`Clear All`** asks for confirmation; Cancel changes nothing, OK empties the textarea and all chips.
- [ ] Set a category, a search term, prompt text, descriptors and a non-default format, fully close and reopen the browser: all five are restored.
- [ ] In a Private / Incognito window, the app still loads and works.

---

## 6. Updating a Deployed App

1. Rebuild with `npm run build`.
2. Replace the file **at the same location or URL**. Keeping the path identical means users' saved state carries over.
3. Users may need a hard refresh (`Ctrl + Shift + R`) when served from a web server.
4. Only bump the storage key version (`image_prompt_selector_v1_state` → `_v2_state`) when the stored shape changes incompatibly, and migrate the old key on first load as described in `ARCHITECTURE.md` section 2.
5. If the taxonomy changed, run `npm run parse-taxonomy` **before** `npm run build`, or the new terms will not be in the file.

---

## 7. Troubleshooting

| Symptom | Cause | Solution |
|---|---|---|
| Blank page after double-click | The browser blocked local file scripts, or the file is truncated. | Check the console; re-copy the file and confirm it is ~336.4 KB. |
| Amber "Changes aren't being saved" banner | Private window, or site data blocked for this origin. | Use a standard window, or allow site data for the file / host. |
| Filter resets every time the app opens | The file is being opened from a different folder, or a different browser, each time. | Keep the file in one fixed location and open it with one browser. |
| Users see an old version after an update | The browser cached the HTML under the same file name. | Hard-refresh (`Ctrl + Shift + R`) or set short cache headers. |
| An image generator produces nonsense from a pasted prompt | The **`JSON`** format was pasted into an image generator instead of a language model. | Switch to **`Compact`** or **`Detailed`** and copy again. |
| A generator seems to ignore the last few descriptors | The prompt exceeded Stable Diffusion's 77-token window, which truncates silently. | Watch for the amber counter; switch to **`Compact`** or remove descriptors. |
| Term list is out of date | The taxonomy JSON was not regenerated before the build. | `npm run parse-taxonomy`, then `npm run build`. |
| `Missing dist/index.html. Run "npm run build:dist" first.` | The bundler was run on its own. | Use `npm run build`, which runs both steps. |
| `Not inlined (raise build.assetsInlineLimit or remove the reference): …` | A newly added asset was emitted as a separate file. | Raise `build.assetsInlineLimit` in `vite.config.ts`, or import the asset from `src/assets/` instead of `public/`. |
