# New User Guide — Getting Started with Image Prompt Selector

> **Document:** Quick Start Onboarding & User Manual  
> **Audience:** Anyone new to writing image-generation prompts  
> **App URL:** [http://localhost:3000](http://localhost:3000) (or `image-prompt-selector-standalone.html`)  
> **Date:** December 2026  

---

## Welcome to Image Prompt Selector! 👋

**Image Prompt Selector** is a small, friendly reference tool. It holds **282 carefully chosen descriptive words and phrases**, sorted into **14 categories**, each with a plain-English definition — so when you want an image to look a certain way, you can find the words that actually get you there.

Think of it as a vocabulary book for talking to an image generator. Instead of typing "make it look cool and moody", you can find `Film Noir`, `Golden Hour Sunset`, or `Rainy Neon Alleyway`.

It is designed to be:

- 🔒 **Completely private:** everything runs inside your browser. Nothing is uploaded, nothing is tracked, and you don't need an account.
- 🧳 **Totally portable:** it's one file. Put it on a USB stick, email it to yourself, open it on a laptop with no internet. It still works.
- 💾 **Forgetful in the right way only:** it remembers where you were browsing, and forgets nothing else.

---

## What You Need Before Starting

1. **The app:** either the file `image-prompt-selector-standalone.html`, or access to the development server at `http://localhost:3000`.
2. **A Modern Web Browser:** Google Chrome, Microsoft Edge, or Mozilla Firefox.
3. **Somewhere to paste your words:** whatever image generator you use — Midjourney, Stable Diffusion, Flux, DALL·E, and so on.

That's it. No installation, no sign-up, no internet connection required.

---

## The 3-Step Walkthrough

```text
Step 1: Open It  ──▶  Step 2: Find Your Words  ──▶  Step 3: Use Them
 (double-click)        (click a category or search)     (copy and paste)
```

---

### Step 1: Open It

1. **Double-click `image-prompt-selector-standalone.html`.** It opens like any web page.
2. You'll see a dark screen with the title **Image Prompt Selector** and a line telling you what's inside: **`Seed Dataset: 282 descriptors across 14 categories`**.
3. Below that, a row of rounded buttons (we call them pills), and below *those*, a grid of cards. Each card is one descriptor.

Nothing to set up. You're already using it.

---

### Step 2: Find Your Words

There are two ways to narrow down 282 cards, and you can use both together.

#### Click a category pill

The pills show how many words each one holds, so you always know what you're getting:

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

The pill you picked turns **bright indigo** so you can see what's active. To go back to everything, click **`All (282)`**.

#### Or type in the search box

The search box is at the top-right, with a little magnifier. Type anything — it looks inside the *names*, the *definitions*, **and** the category names.

That last part is the nice surprise. Type `gold` and you'll get **8 cards**, including `Enchanted Faerie Grove` — not because "gold" is in its name, but because it's in its description. You'll find words you didn't know to look for.

Just above the cards, a small line always tells you how many you're looking at: **`Showing 8 of 282 terms`**.

> 💡 **Tip:** if you ever see zero results, you probably have a category pill selected *and* a search term that doesn't exist in it. Click **`All (282)`** to widen the search back out.

---

### Step 3: Use Them

Each card gives you three things:

1. **The bold white word at the top** — this is what you copy. Type or paste it into your prompt exactly as written, punctuation included: `Anime / Manga`, `Dutch Angle (Canted)`.
2. **The small grey badge** — tells you which category it came from.
3. **The grey sentence underneath** — explains what it actually does to a picture, so you're never guessing.

To use one, **select the word with your mouse and press `Ctrl + C`**, then paste it into your image generator alongside your own description.

A finished prompt might look like:

```text
A lone saxophone player on a fire escape, Film Noir, Golden Hour Sunset,
grainy film texture, Dutch Angle (Canted)
```

> ✍️ **There is no "copy" button yet** — selecting the text yourself is the way for now. A one-click copy, and a tool that builds the whole prompt for you, are planned for a later version.

---

## What If My Browser Closes?

**Don't panic — there's nothing to lose.** 😊

The app doesn't hold any work of yours; the 282 words are built into it permanently and can't be deleted by accident. The only thing it remembers is **where you were browsing** — your selected category and whatever you'd typed in the search box.

1. Open the app again the same way you did before.
2. Your category pill is still selected and your search text is still in the box, exactly as you left them.

**If it *doesn't* remember**, look for an amber warning strip under the title reading **"Changes aren't being saved in this browser."** That means one of these:

- You're in a **Private** or **Incognito** window. These deliberately erase storage when you close them. Use a normal window instead.
- Your browser is **blocking site data**. Allow it for this page in your browser settings.
- You **moved or renamed the file**, or opened it in a **different browser**. The memory is tied to the file's location and the browser you used, so it starts fresh. Keep the file in one place.

Either way the app still works perfectly — it just won't remember your filter next time.
