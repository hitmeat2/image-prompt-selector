# Executive Summary — Image Prompt Selector: Capability & Enterprise Value

> **Document:** Enterprise Capability Brief & Strategic Overview  
> **Capability:** Image Prompt Selector / Controlled Visual-Style Vocabulary  
> **Platform Target:** Standalone HTML (`image-prompt-selector-standalone.html`), file or static web server  
> **Audience:** Enterprise Leadership, Product Owners, Security Officers, Lead Architects  
> **Date:** December 2026  

---

## 1. Strategic Context & Problem Statement

Generative image tools are now part of ordinary content production — briefing decks, training material, internal campaigns, concept work. The quality of the output depends almost entirely on the quality of the prompt, and prompt quality depends on vocabulary the writer may not have. The result is that two people asking for the same thing get materially different images, and neither can explain why.

Current practice — each author inventing descriptive language from memory — suffers from four structural points of failure:

1. **Vocabulary gap:** writers describe intent in general terms ("moody", "cinematic") because they do not know the specific term (`Film Noir`, `Dutch Angle (Canted)`, `Golden Hour Sunset`) that reliably produces it.
2. **Inconsistent house style:** with no shared term list, output drifts between authors and across time, and visual consistency cannot be audited or reproduced.
3. **Undocumented tribal knowledge:** the handful of people who know the effective terms hold that knowledge informally. It is not transferable, and it leaves when they do.
4. **Tooling that cannot be deployed:** most prompt-helper tools are hosted services requiring accounts, network egress and vendor review — which rules them out for restricted or offline workstations.

---

## 2. Core Capability Pillars

### Pillar 1: A Curated, Defined Vocabulary

- Ships **282 descriptors across 14 categories** (Lighting, Environment, Style / Genre, Camera / Technique, Wardrobe, Texture and nine others), each with a one-sentence definition stating what it does to an image. This removes failure 1 and converts failure 3 into a written, reviewable asset.
- The vocabulary is generated from a single governed source document (`Taxonomy Details.md`) by `scripts/parse-taxonomy.js`, so the organization edits one reviewed file and regenerates, rather than maintaining prose in several places.

### Pillar 2: Fast Retrieval Under Real Conditions

- A category filter and a free-text search that reads descriptor, definition **and** category name together, so authors find terms by intent rather than by remembering the label. The live result count is always on screen.
- Definitions are searchable, which surfaces relevant terms an author did not know to ask for — directly addressing failure 2 by making the shared vocabulary discoverable instead of merely available.

### Pillar 3: Assisted Prompt Assembly

- Authors write their subject in their own words and click descriptors to attach them; the application assembles the finished prompt live and copies it in one click. The vocabulary is therefore applied correctly by construction, rather than retyped from memory — the step where house terminology was previously lost.
- Descriptor order follows the order the author selected, giving deliberate control over emphasis, and any descriptor can be removed from the assembled prompt without retyping the rest.
- **Three output formats serve three different downstream tools** from one selection: a compact tag list for Stable Diffusion and Midjourney, a detailed form that carries each term's governed definition into the prompt for Flux and DALL·E 3, and a structured JSON payload for a language model. A live token estimate warns before Stable Diffusion's 77-token window silently truncates a prompt — a failure mode that is otherwise invisible to the author.
- The detailed format is where the governed definitions earn their keep: the organization's own wording reaches the generator verbatim, rather than being approximated by whoever is writing that day.

### Pillar 4: Resilience and Zero Data Risk

- Browsing position, the author's prompt text and their selected descriptors are written to browser `localStorage` on every change and restored synchronously on load, so a reload, tab close or browser restart never costs a half-written prompt.
- Storage failures degrade gracefully: if a browser blocks or exhausts storage, the application stays fully usable and displays a non-blocking warning rather than failing.
- **No user content is held at risk** because none leaves the machine. The only data stored is the author's own draft prompt and their current view, in their own browser.

### Pillar 5: Standalone Portability

- The deliverable is **one self-contained 336.4 KB HTML file** with zero external requests — no CDN, no API, no fonts fetched at runtime. It is opened by double-click.
- The same file can be dropped onto any static web server (IIS, nginx, Apache, an internal share) with no server-side code, and needs no environment variables or configuration to run. This removes failure 4 and makes the capability deployable to offline and restricted workstations.

---

## 3. Security & Data Handling

- **No network activity.** In standalone mode the application issues no external script, style, font or API requests. This is enforced mechanically: `scripts/build-standalone.mjs` fails the build if any asset is left as a separate file.
- **No server, no account, no telemetry.** There is no backend, no authentication and no analytics. Nothing a user does is transmitted anywhere.
- **Data at rest** is limited to a single browser `localStorage` key, `image_prompt_selector_v1_state`, containing only the selected category and the current search text. It holds no personal, business or classified content.
- **Supply chain:** the runtime depends on React, Tailwind CSS and `lucide-react`, all compiled into the single file at build time. The shipped artifact is a static document and executes no code fetched after delivery.
- **Distribution:** because the deliverable is an ordinary HTML file, it moves through existing approved channels (file share, email, software distribution) and can be scanned like any other document.

---

## 4. Operational Value & Deployment Options

- **Time saved:** authors stop guessing at phrasing and stop regenerating images to discover what a term does. The definition is next to the term at the point of use.
- **Consistency and auditability:** one governed source document defines the organization's visual vocabulary. Changes to it are reviewable, and regenerating the app redistributes the approved list.
- **Knowledge retention:** expertise that previously lived with individuals is captured in a document and shipped as a tool.
- **Deployment options:** (a) hand out `image-prompt-selector-standalone.html` for double-click use, including on machines with no Node.js and no internet; (b) host the same file, or the `dist/` folder, on any static web server over HTTPS. Both paths are documented in the Deployment Guide.

### Current Maturity

The capability as deployed today covers the full path from intent to finished prompt: find the vocabulary, assemble it with the author's own wording, and copy the result. The JSON output is already the payload the *(planned)* AI enhancement step will send. Remaining roadmap items — editing the taxonomy from within the app, per-descriptor weighting and generator-specific syntax presets, and in-app AI-assisted prompt enhancement against a local or OpenAI-compatible endpoint — are specified and not yet released. Stating this plainly keeps the brief honest about what a user receives now.
