# Prompt Builder

**Tell the AI exactly what to build.**

**Live site:** https://promptbuilder-ace.vercel.app

Prompt Builder is a small website for Grade 11 students who are learning to build
educational websites by *vibecoding*: you describe what you want, an AI coding agent
(like Codex) builds it, and you test it and tell it what to fix.

Fill in a short form and the site writes a clear, organized prompt for you to copy
into Codex. It also has **Fix-it prompts**: fill-in-the-blank messages for when the AI
breaks something or you want to change one thing.

It looks like an old Macintosh desktop from the late '80s and early '90s, because
why not.

---

## How to use it

1. **Fill in** the "Your Project" window. Every box has an example to help you.
   Not sure what a good one looks like? Click **Fill with example**.
2. **Copy** the prompt from the "Prompt Preview" window.
   The strength meter tells you if it's Weak, Okay or Strong, and what to add next.
3. **Paste into Codex** and let it build.
4. Test everything. When something's wrong, use a **Fix-it prompt** card.
   One fix at a time.

Your answers are saved in your browser, so refreshing the page won't erase them.

---

## Files

| File         | What it does                                                   |
|--------------|----------------------------------------------------------------|
| `index.html` | The structure: menu bar, header, form, preview, fix-it section |
| `style.css`  | The look: the old-Mac theme, layout for phones and laptops     |
| `script.js`  | The brains: builds the prompt, copy button, saving, menus      |
| `README.md`  | This file                                                      |

No frameworks, no build step, no backend, no API keys. The prompt is made by a
plain JavaScript template, not by an AI.

---

## How the prompt gets made (for the curious)

Open `script.js` and look at **section 1, "Building blocks"**. It holds all the
sentences the prompt is built from: what each page should contain, what each feature
should do, and the technical requirements that are *always* included.

Then **section 4, "Building the prompt"** (`buildPrompt`) glues them together. The
main rule: **if a box is empty, that part is left out**, so the prompt never has
empty labels or "N/A".

Want to change what the prompt says? Edit the building blocks. Want to add a new
fix-it card? Add an entry to `FIXIT_CARDS`, and the card shows up by itself.

---

## Run it on your computer

Just double-click `index.html`, and it opens in your browser.

(The Copy button works best on `https://` or `localhost`. If you open the file
directly, the site falls back to an older copy method, which usually still works.)

## Put it online with Vercel

1. Push this folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import the repo.
3. Leave every setting as it is (Framework Preset: **Other**) and click **Deploy**.

That's it. There's nothing to configure because it's a plain static site.

---

## Accessibility

- Every field has a real label, and helper text is linked to its field.
- Everything works with the keyboard: Tab through the form, and use the arrow keys
  in the menu bar. Escape closes menus and pop-ups.
- Thick, visible focus outlines and high-contrast black-on-white.
- Animations turn off if your device has "reduce motion" switched on.

---

Made by Ethan · Built by vibecoding
