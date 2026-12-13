# New User Guide — Getting Started with Image Prompt Selector

> **Document:** Quick Start Onboarding & User Manual  
> **Audience:** Anyone new to writing image-generation prompts  
> **App URL:** [http://localhost:3000](http://localhost:3000) (or `image-prompt-selector-standalone.html`)  
> **Date:** December 2026  

---

## Welcome to Image Prompt Selector! 👋

**Image Prompt Selector** helps you write better instructions for an image generator. It holds **282 carefully chosen descriptive words and phrases**, sorted into **14 categories**, each with a plain-English definition. You describe your picture in your own words, click the descriptors you want, and the app builds the finished prompt for you to copy.

Instead of typing "make it look cool and moody", you get:

```text
A lone saxophone player on a fire escape, Film Noir, Golden Hour Sunset, grainy film texture
```

It is designed to be:

- 🔒 **Completely private:** everything runs inside your browser. Nothing is uploaded, nothing is tracked, and you don't need an account.
- 🧳 **Totally portable:** it's one file. Put it on a USB stick, email it to yourself, open it on a laptop with no internet. It still works.
- 💾 **Patient:** close it halfway through writing a prompt and it will all still be there tomorrow.

---

## What You Need Before Starting

1. **The app:** either the file `image-prompt-selector-standalone.html`, or access to the development server at `http://localhost:3000`.
2. **A Modern Web Browser:** Google Chrome, Microsoft Edge, or Mozilla Firefox.
3. **Somewhere to paste your prompt:** whatever image generator you use — Midjourney, Stable Diffusion, Flux, DALL·E, and so on.

That's it. No installation, no sign-up, no internet connection required.

---

## The 3-Step Walkthrough

```text
Step 1: Describe It  ──▶  Step 2: Add Describing Words  ──▶  Step 3: Copy It
  (type at the bottom)        (click the cards you like)        (one button)
```

---

### Step 1: Describe It

1. **Double-click `image-prompt-selector-standalone.html`.** It opens like any web page.
2. Look at the **bar across the bottom** — that's where your prompt gets built. It has a text box on the left.
3. **Type what you want a picture of**, in ordinary words. For example: *"A lone saxophone player on a fire escape"*.

Don't worry about sounding artistic. That's what Step 2 is for.

> 💡 You can skip this step and just pick words if you prefer — the app works either way.

---

### Step 2: Add Describing Words

Now find the words that set the style. There are two ways, and you can use both.

#### Click a category pill

The pills under the title show how many words each one holds:

| Pill | How many | Click it when you want to describe… |
|---|---|---|
| **`All (282)`** | 282 | Everything — this is the starting view |
| **`Lighting`** | 12 | The light: time of day, direction, softness |
| **`Environment`** | 34 | The place the scene happens in |
| **`Style / Genre`** | 55 | The overall art style — the biggest category |
| **`Camera / Technique`** | 30 | The camera angle, lens, or framing |
| **`Wardrobe`** | 34 | What people are wearing |
| **`Texture`** | 43 | How surfaces look up close |

…plus `Action / Motion`, `Color Palette`, `Material / Texture`, `Mood / Atmosphere`, `Prop / Accessory`, `Reference / Inspiration`, `Rendering / Technical` and `Subject / Object`.

#### Or type in the search box

The search box is at the top-right. Type anything — it looks inside the *names*, the *definitions*, **and** the category names.

That last part is the nice surprise. Type `gold` and you'll get **8 cards**, including `Enchanted Faerie Grove` — not because "gold" is in its name, but because it's in its description. You'll find words you didn't know to look for.

#### Now click the cards you like

**Click anywhere on a card to add it to your prompt.** The card turns indigo with a ✓ on its badge, and the word appears as a little chip in the bottom bar.

- **Clicked one by mistake?** Click the card again, or click the ✕ on its chip.
- **The order matters.** Words appear in your prompt in the order you clicked them, so click the most important ones first.
- **Changing the filter won't lose your picks.** Switch categories freely; your chips stay put.

Watch the bottom strip as you go — it writes your prompt live.

---

### Step 3: Copy It

First, a quick choice. Just above the preview are three little buttons: **`Compact`**, **`Detailed`** and **`JSON`**. They change *how* your prompt is written:

| Button | What you get | Use it for |
|---|---|---|
| **`Compact`** | Your words plus the descriptors, separated by commas | **Stable Diffusion, Midjourney** — start here, it's the default |
| **`Detailed`** | A full sentence for each descriptor, including its meaning | **Flux, DALL·E 3, Midjourney v6+** — richer, much longer |
| **`JSON`** | A tidy structured list | Handing to **ChatGPT or Claude** and asking it to write the prompt for you |

Then:

1. When the preview looks right, click the indigo **`Copy Prompt`** button.
2. It briefly says **`Copied!`** — that's your confirmation.
3. **Paste it into your image generator** with `Ctrl + V`.

That's the whole job.

> 🔢 **About that amber number.** To the right of the buttons you'll see something like `22 words · ~29 tokens`. Stable Diffusion stops reading at about **77 tokens** and quietly ignores the rest, so if the number turns amber, your last few descriptors may not reach it. Either switch back to **`Compact`**, remove a few chips, or use a generator that reads longer prompts (Flux, DALL·E 3).

> 🚫 **One rule:** don't paste the **`JSON`** version into an image generator. All those `{` and `"` marks become part of your prompt and you'll get nonsense. JSON is for talking to a chatbot, not a picture maker.

> 🧹 **Starting a fresh idea?** Click **`Clear All`** to empty the text box and all your chips at once. It asks *"Clear your prompt text and all selected descriptors?"* first, so you can't wipe your work by accident — click Cancel if you change your mind.

> ⚠️ **If the button says `Copy failed`**, your browser blocked the copy. No problem: select the text in the preview strip with your mouse and press `Ctrl + C` instead.

---

## What If My Browser Closes?

**Don't panic — nothing is lost.** 😊

The app saves your work constantly: your typed description, every descriptor you picked, your chosen format, your category and your search text.

1. Open the app again the same way you did before.
2. Your half-finished prompt is exactly where you left it, chips and all.

**If it *doesn't* remember**, look for an amber warning strip under the title reading **"Changes aren't being saved in this browser."** That means one of these:

- You're in a **Private** or **Incognito** window. These deliberately erase storage when you close them. Use a normal window instead.
- Your browser is **blocking site data**. Allow it for this page in your browser settings.
- You **moved or renamed the file**, or opened it in a **different browser**. The memory is tied to the file's location and the browser you used, so it starts fresh. Keep the file in one place.

Either way the app still works perfectly — it just won't remember your prompt next time. If you're mid-prompt when you spot that banner, copy your prompt out before closing the tab.
