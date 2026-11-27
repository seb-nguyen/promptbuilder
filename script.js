/* =========================================================
   PROMPT BUILDER · script.js
   This file is the "brains" of the site. It:
     - reads what you typed in the form
     - builds a clear prompt from it (using a template, no AI)
     - shows the prompt live and rates how strong it is
     - copies text, saves your work, runs the menus and pop-ups

   Sections in this file:
     1. Building blocks (the sentences the prompt is made of)
     2. Finding things on the page
     3. Reading the form
     4. Building the prompt
     5. Prompt strength
     6. Updating the page
     7. Custom pages & features (chips)
     8. Copy to clipboard + toast message
     9. Example / Clear (with an inline "are you sure?")
    10. Saving to this device (localStorage)
    11. Fix-it cards
    12. Windows, dialogs, menus, clock, floating button
    13. Start everything
   ========================================================= */

'use strict';


/* ---------- 1. BUILDING BLOCKS ----------
   These are the sentences we glue together to make the prompt.
   Want the prompt to say something different? Change it here. */

const STORAGE_KEY = 'prompt-builder-v1';

// Type of site -> sentence
const SITE_TYPES = {
  info: 'an information site that teaches through short, clear lessons',
  quiz: 'a quiz site where users test what they know',
  game: 'a game site where users learn by playing',
  mix: 'a mix of lessons, quizzes and games',
};

// Language -> instruction
const LANGUAGES = {
  english: 'Write all the text on the site in simple, clear English.',
  filipino: 'Write all the text on the site in Filipino (Tagalog). Keep the code, file names and comments in English.',
  bisaya: 'Write all the text on the site in Bisaya (Cebuano). Keep the code, file names and comments in English.',
  mix: 'Write the text in a friendly mix of English, Filipino and Bisaya, the way students in Cebu talk, but keep the lessons clear. Keep the code and comments in English.',
};

// Style -> description of the look
const STYLES = {
  fun: 'fun and colorful: bright colors, rounded shapes, playful headings and friendly icons',
  clean: 'clean and simple: lots of white space, simple fonts and only a few colors',
  dark: 'dark and modern: dark background, light text, sleek cards and subtle highlights',
  cute: 'cute and soft: pastel colors, rounded corners and cute icons',
  bold: 'bold and sporty: strong colors, big bold headings and an energetic layout',
};

// Page -> what should be on it. Only Home repeats the topic, so the prompt doesn't get repetitive.
const PAGE_INFO = {
  'Home': (topic) => `a welcome message, a short intro to ${topic}, and big buttons to the main sections`,
  'Lessons': () => 'short, easy-to-read lessons on the topic, split into small parts with headings and pictures',
  'Quiz': () => 'multiple-choice questions that check what users learned in the lessons',
  'Game': () => 'a simple, fun game that helps users practice what they learned',
  'Gallery': () => 'pictures about the topic, each with a short caption',
  'About Us': () => 'introduce the group members who made the site',
  'Sources/References': () => 'a list of the websites, books and image credits we used (use clearly marked placeholders, we will add our real sources)',
};

// Feature checkbox value -> clear instruction for the AI
const FEATURES = {
  quiz: 'A quiz that shows one question at a time, says right or wrong after each answer, and shows the final score at the end with a "Try again" button.',
  flashcards: 'Flashcards that flip when tapped to show the answer, with Next and Previous buttons.',
  gallery: 'An image gallery in a grid. Tapping a picture opens it bigger with its caption.',
  timer: 'A countdown timer (for the quiz or game) that is easy to see.',
  progress: 'A progress bar that shows how far the user is (for example, "Question 3 of 10").',
  leaderboard: 'A leaderboard that saves names and scores in localStorage on the device (no server or database).',
  darkmode: 'A dark mode toggle that remembers the user\'s choice.',
  sound: 'Short sound effects for right and wrong answers, with a mute button. Only play sounds after the user taps something.',
};

// These are ALWAYS added, even if the form is empty.
const TECH_REQUIREMENTS = [
  'Use only HTML, CSS and JavaScript in plain files (no frameworks), so it can be deployed on Vercel.',
  'Make it mobile-first and fully responsive, because users open it from a QR code on their phones.',
  'Keep the code simple, organized, and commented so students can understand it.',
  'Use placeholder content where real content is missing, and list what the group still needs to replace.',
  'Make sure all buttons, links and features actually work; test the quiz logic.',
];

const CLOSING_LINE = 'After building, explain what you made and how I can test it.';

// The example project for the "Fill with example" button
const EXAMPLE = {
  name: 'EcoQuest',
  topic: 'recycling and waste segregation',
  audience: 'Grade 7 students in Cebu',
  goal: 'sort everyday trash into biodegradable, recyclable, residual and special waste, explain why segregation matters, and remember the 3Rs: reduce, reuse, recycle',
  siteType: 'mix',
  pages: ['Home', 'Lessons', 'Quiz', 'Game', 'About Us', 'Sources/References'],
  customPages: ['Tips at Home'],
  features: ['quiz', 'flashcards', 'progress', 'leaderboard', 'sound'],
  customFeatures: ['a drag-and-drop game where you sort trash into the correct bin'],
  style: 'fun',
  useColors: true,
  color1: '#2e7d32',
  color2: '#ffd54f',
  colorNames: 'leaf green and sunny yellow',
  inspiration: 'a cartoon game app with a friendly recycling-bin mascot',
  language: 'mix',
  members: ['Andrea Lim', 'Miguel Tan', 'Bea Villanueva', 'Carlo Reyes'],
};

// Fix-it cards. Text parts are plain strings; blanks are { hint, label }.
const FIXIT_CARDS = [
  {
    id: 'broken',
    title: 'Something is broken',
    when: 'a button, link or quiz does nothing (or the wrong thing)',
    parts: [
      'The ', { hint: 'quiz submit button', label: 'What is broken' },
      " isn't working. When I ", { hint: 'tap Submit', label: 'What you do' },
      ', it ', { hint: 'does nothing', label: 'What happens' },
      ' instead of ', { hint: 'showing my score', label: 'What should happen' },
      ". Fix only this and don't change anything else.",
    ],
  },
  {
    id: 'look',
    title: 'Change the look',
    when: 'it works, but something looks off',
    parts: [
      'Change the ', { hint: 'background color', label: 'What to change' },
      ' of the ', { hint: 'Home page header', label: 'Where it is' },
      ' to ', { hint: 'light green', label: 'What it should look like' },
      ". Don't change anything else.",
    ],
  },
  {
    id: 'page',
    title: 'Add a page',
    when: 'you need a whole new page',
    parts: [
      'Add a new page called ', { hint: 'Tips at Home', label: 'Page name' },
      ' that has ', { hint: '5 tips with pictures', label: 'What the page has' },
      '. Link it in the navigation.',
    ],
  },
  {
    id: 'feature',
    title: 'Add a feature',
    when: 'you want something new that does something',
    parts: [
      'Add ', { hint: 'a 30-second timer', label: 'The feature' },
      ' to the ', { hint: 'Quiz', label: 'Which page' },
      ' page. It should ', { hint: 'end the quiz when time runs out', label: 'What it should do' },
      '.',
    ],
  },
  {
    id: 'phone',
    title: 'Make it work on phones',
    when: 'it looks fine on a laptop but weird on a phone',
    parts: [
      'On a phone, the ', { hint: 'navigation menu', label: 'Which part' },
      ' looks ', { hint: 'squished and overlapping', label: 'What looks wrong' },
      '. Make it fit and look good on small screens.',
    ],
  },
  {
    id: 'explain',
    title: 'Explain the code',
    when: 'you want to understand what the AI wrote',
    parts: [
      'Explain how ', { hint: 'the quiz score', label: 'What to explain' },
      " works in simple words, like I'm new to coding.",
    ],
  },
];


/* ---------- 2. FINDING THINGS ON THE PAGE ---------- */
const $ = (id) => document.getElementById(id);

const form = $('project-form');
const output = $('prompt-output');
const wordCount = $('word-count');
const filledCount = $('filled-count');
const saveStatus = $('save-status');
const meter = $('meter');
const meterFill = $('meter-fill');
const strengthWord = $('strength-word');
const strengthHint = $('strength-hint');
const copyBtn = $('copy-btn');
const confirmBox = $('confirm-box');
const confirmText = $('confirm-text');
const confirmYes = $('confirm-yes');
const confirmNo = $('confirm-no');
const toast = $('toast');
const fab = $('fab');
const previewWindow = $('preview');
const formWindow = $('form-window');
const fixitWindow = $('fixit');
const fixitGrid = $('fixit-grid');

// Does this person prefer less motion? Then we skip smooth scrolling.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Custom pages/features the user added (the black "chips")
const customChips = { page: [], feature: [] };

// The latest prompt text (what the Copy button copies)
let currentPrompt = '';


/* ---------- 3. READING THE FORM ----------
   Collects everything into one simple object. */
function readForm() {
  const text = (id) => $(id).value.trim();
  const ticked = (name) =>
    [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((box) => box.value);

  return {
    name: text('name'),
    topic: text('topic'),
    audience: text('audience'),
    goal: text('goal'),
    siteType: text('site-type'),
    pages: ticked('pages'),
    customPages: [...customChips.page],
    features: ticked('features'),
    customFeatures: [...customChips.feature],
    style: text('style'),
    useColors: $('use-colors').checked,
    color1: $('color1').value,
    color2: $('color2').value,
    colorNames: text('color-names'),
    inspiration: text('inspiration'),
    language: text('language'),
    // one name per line -> a list, skipping empty lines
    members: $('members').value.split('\n').map((line) => line.trim()).filter(Boolean),
  };
}


/* ---------- 4. BUILDING THE PROMPT ----------
   The rule: if a field is empty, we leave that part out completely.
   No empty labels, no "N/A". */

// Small helpers for tidy sentences
const noEndDot = (s) => s.replace(/[\s.!]+$/, '');                 // "hello." -> "hello"
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1); // "quiz" -> "Quiz"
const joinList = (items) =>                                          // ["a","b","c"] -> "a, b and c"
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

// People often start the goal with "users can..." or "to...". We trim that so the sentence reads well.
function tidyGoal(goal) {
  const trimmed = goal.replace(/^(after using (our|the) (web)?site,?\s*)?((the )?(users?|students?|they)\s+)?((can|will|should)\s+)?(be able to\s+)?(to\s+)?/i, '');
  return noEndDot(trimmed || goal);
}

function section(title, body) {
  return `## ${title}\n${body}`;
}

function buildPrompt(d) {
  const sections = [];
  const topic = d.topic ? noEndDot(d.topic) : 'the topic';

  // --- Overview ---
  let intro = 'Build an educational website';
  if (d.name) intro += ` called "${d.name}"`;
  if (d.topic) intro += ` about ${topic}`;
  intro += '.';

  const overview = [intro];
  if (d.audience) overview.push(`It is for ${noEndDot(d.audience)}, so keep the words, examples and difficulty right for them.`);
  if (d.goal) overview.push(`Goal: after using the site, users should be able to ${tidyGoal(d.goal)}.`);
  if (d.siteType) overview.push(`Make it ${SITE_TYPES[d.siteType]}.`);
  if (d.language) overview.push(LANGUAGES[d.language]);
  if (d.members.length && !d.pages.includes('About Us')) {
    overview.push(`Credit our group members in the footer: ${joinList(d.members)}.`);
  }
  sections.push(section('Overview', overview.join('\n')));

  // --- Pages ---
  const allPages = [...d.pages, ...d.customPages];
  if (allPages.length) {
    const lines = ['Create these pages and link them all in a navigation menu that is easy to tap on a phone:'];
    allPages.forEach((page) => {
      if (page === 'About Us' && d.members.length) {
        lines.push(`- About Us: introduce our group members (${joinList(d.members)}), each with a placeholder photo and a short line about them`);
      } else if (PAGE_INFO[page]) {
        lines.push(`- ${page}: ${PAGE_INFO[page](topic)}`);
      } else {
        lines.push(`- ${page}`);   // a custom page: the name is enough
      }
    });
    sections.push(section('Pages', lines.join('\n')));
  }

  // --- Features ---
  const featureLines = [
    ...d.features.map((key) => `- ${FEATURES[key]}`),
    ...d.customFeatures.map((text) => `- ${capitalize(noEndDot(text))}.`),
  ];
  if (featureLines.length) {
    sections.push(section('Features', ['Include these features:', ...featureLines].join('\n')));
  }

  // --- Design ---
  const design = [];
  if (d.style) design.push(`- Style: ${STYLES[d.style]}.`);
  const hexes = d.useColors ? `${d.color1} and ${d.color2}` : '';
  if (d.colorNames && hexes) design.push(`- Main colors: ${noEndDot(d.colorNames)} (${hexes}).`);
  else if (d.colorNames) design.push(`- Main colors: ${noEndDot(d.colorNames)}.`);
  else if (hexes) design.push(`- Main colors: ${hexes}.`);
  if (d.inspiration) design.push(`- Inspiration: ${noEndDot(d.inspiration)}.`);
  if (design.length) {
    design.push('- Make sure all text has good contrast and is easy to read on a phone.');
    sections.push(section('Design', design.join('\n')));
  }

  // --- Technical requirements (always there) ---
  sections.push(section('Technical requirements', TECH_REQUIREMENTS.map((r) => `- ${r}`).join('\n')));

  return `${sections.join('\n\n')}\n\n${CLOSING_LINE}`;
}


/* ---------- 5. PROMPT STRENGTH ----------
   More filled-in fields = stronger prompt. The important ones
   (topic and goal) are worth 2 points. The first missing item
   becomes the hint, so students know what to add next. */
const STRENGTH_CHECKS = [
  { points: 2, isFilled: (d) => d.topic, hint: 'Add a topic so the AI knows what the site is about.' },
  { points: 2, isFilled: (d) => d.goal, hint: 'Add a goal to make this stronger.' },
  { points: 1, isFilled: (d) => d.audience, hint: 'Add a target audience so the AI picks the right difficulty.' },
  { points: 1, isFilled: (d) => d.pages.length || d.customPages.length, hint: 'Pick some pages so the AI knows what to build.' },
  { points: 1, isFilled: (d) => d.features.length || d.customFeatures.length, hint: 'Pick a feature or two, like a quiz.' },
  { points: 1, isFilled: (d) => d.siteType, hint: 'Choose a type of site.' },
  { points: 1, isFilled: (d) => d.style || d.useColors || d.colorNames || d.inspiration, hint: 'Describe the look & feel (a style or some colors).' },
  { points: 1, isFilled: (d) => d.name, hint: 'Give your project a name.' },
  { points: 1, isFilled: (d) => d.language, hint: 'Pick the language for the site content.' },
];
const MAX_POINTS = STRENGTH_CHECKS.reduce((sum, check) => sum + check.points, 0);

function rateStrength(d) {
  let points = 0;
  let hint = '';
  STRENGTH_CHECKS.forEach((check) => {
    if (check.isFilled(d)) points += check.points;
    else if (!hint) hint = check.hint;
  });

  const percent = Math.round((points / MAX_POINTS) * 100);
  let level = 'weak';
  if (points >= 9) level = 'strong';
  else if (points >= 5) level = 'okay';

  if (!hint) hint = 'Strong prompt! Copy it and paste it into Codex.';
  else if (level === 'strong') hint = `Already strong. Optional: ${hint.charAt(0).toLowerCase()}${hint.slice(1)}`;

  return { percent, level, hint };
}

// How many of the 10 questions have something in them (for the info strip)
function countFilled(d) {
  return [
    d.name, d.topic, d.audience, d.goal, d.siteType,
    d.pages.length || d.customPages.length,
    d.features.length || d.customFeatures.length,
    d.style || d.useColors || d.colorNames || d.inspiration,
    d.language, d.members.length,
  ].filter(Boolean).length;
}


/* ---------- 6. UPDATING THE PAGE ----------
   Runs every time anything in the form changes. */

// Turns < > & into safe text before we put it in the page
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function showPrompt(text) {
  // Lines that start with "## " are headings: we wrap them so CSS can style them.
  output.innerHTML = text
    .split('\n')
    .map((line) => (line.startsWith('## ') ? `<span class="p-h">${escapeHtml(line)}</span>` : escapeHtml(line)))
    .join('\n');
}

function update({ save = true } = {}) {
  const data = readForm();
  currentPrompt = buildPrompt(data);
  showPrompt(currentPrompt);

  // word count
  const words = currentPrompt.trim().split(/\s+/).length;
  wordCount.textContent = `${words} words`;

  // strength meter
  const strength = rateStrength(data);
  const label = strength.level.charAt(0).toUpperCase() + strength.level.slice(1);
  meter.dataset.level = strength.level;
  meter.setAttribute('aria-valuenow', strength.percent);
  meter.setAttribute('aria-valuetext', label);
  meterFill.style.width = `${strength.percent}%`;
  strengthWord.textContent = label;
  strengthHint.textContent = `→ ${strength.hint}`;
  fab.textContent = `View prompt · ${label} ↓`;

  // little info strip on the form window
  filledCount.textContent = `${countFilled(data)} of 10 filled`;

  // color codes next to the color pickers
  $('color1-hex').textContent = data.color1;
  $('color2-hex').textContent = data.color2;

  if (save) scheduleSave();
}


/* ---------- 7. CUSTOM PAGES & FEATURES (chips) ---------- */
function addChip(kind) {
  const input = $(`custom-${kind}`);
  const text = input.value.trim().replace(/\s+/g, ' ');
  if (!text) {
    input.focus();
    return;
  }
  const alreadyThere = customChips[kind].some((chip) => chip.toLowerCase() === text.toLowerCase());
  if (alreadyThere) {
    showToast('Already added!');
    input.select();
    return;
  }
  customChips[kind].push(text);
  input.value = '';
  renderChips(kind);
  update();
  input.focus();
}

function removeChip(kind, index) {
  const removed = customChips[kind].splice(index, 1)[0];
  renderChips(kind);
  update();
  $(`custom-${kind}`).focus();
  showToast(`Removed "${removed}"`);
}

function renderChips(kind) {
  const list = $(`${kind}-chips`);
  list.innerHTML = '';
  customChips[kind].forEach((text, index) => {
    const item = document.createElement('li');
    item.className = 'chip';

    const label = document.createElement('span');
    label.textContent = text;          // textContent = safe, never runs as code

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'chip-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Remove ${text}`);
    remove.addEventListener('click', () => removeChip(kind, index));

    item.append(label, remove);
    list.append(item);
  });
}


/* ---------- 8. COPY TO CLIPBOARD + TOAST ---------- */
async function copyText(text) {
  // The modern way (works on https and localhost)
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (error) {
    // fall through to the old way below
  }

  // The old way: put the text in a hidden box, select it, and "copy"
  const focused = document.activeElement;
  const box = document.createElement('textarea');
  box.value = text;
  box.setAttribute('readonly', '');
  box.style.position = 'fixed';
  box.style.top = '0';
  box.style.opacity = '0';
  document.body.append(box);
  box.select();
  box.setSelectionRange(0, text.length);
  let worked = false;
  try {
    worked = document.execCommand('copy');
  } catch (error) {
    worked = false;
  }
  box.remove();
  if (focused) focused.focus({ preventScroll: true });
  return worked;
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

// Briefly changes a button's text to "Copied ✓"
function flashButton(button, text) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  button.textContent = text;
  button.classList.add('is-done');
  setTimeout(() => {
    button.textContent = original;
    button.classList.remove('is-done');
  }, 1600);
}

async function copyPrompt() {
  const worked = await copyText(currentPrompt);
  if (worked) {
    flashButton(copyBtn, 'Copied ✓');
    showToast('Copied! Now paste it into Codex.');
  } else {
    // Last resort: select the text so the user can copy it themselves
    selectPromptText();
    showToast('Couldn\'t copy. The text is selected, press Ctrl+C.');
  }
}

function selectPromptText() {
  const range = document.createRange();
  range.selectNodeContents(output);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}


/* ---------- 9. EXAMPLE / CLEAR ----------
   Both can erase what someone typed, so we ask first,
   using a small box inside the page (not the ugly alert()). */
let onConfirm = null;
let confirmOpener = null;

function askConfirm(message, yesLabel, action) {
  confirmOpener = document.activeElement;
  onConfirm = action;
  confirmText.textContent = message;
  confirmYes.textContent = yesLabel;
  setShaded(formWindow, false);
  confirmBox.hidden = false;
  confirmBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  confirmYes.focus({ preventScroll: true });
}

function closeConfirm() {
  confirmBox.hidden = true;
  onConfirm = null;
  // Give focus back to whatever opened the box. If that's hidden now (like a closed menu), use the Clear button.
  const canFocus = confirmOpener && document.contains(confirmOpener) && confirmOpener.getClientRects().length > 0
    && confirmOpener !== document.body;
  (canFocus ? confirmOpener : $('clear-btn')).focus({ preventScroll: true });
}

function formHasContent() {
  return countFilled(readForm()) > 0;
}

function requestClear() {
  if (!formHasContent()) {
    showToast('The form is already empty.');
    return;
  }
  askConfirm('Erase everything in the form? This can\'t be undone.', 'Clear it', () => {
    form.reset();
    customChips.page = [];
    customChips.feature = [];
    renderChips('page');
    renderChips('feature');
    update();
    showToast('Form cleared. Fresh start!');
  });
}

function requestExample() {
  const loadExample = () => {
    fillForm(EXAMPLE);
    update();
    showToast('Example loaded. Look at that prompt!');
  };
  if (formHasContent()) {
    askConfirm('Replace what you typed with the example project?', 'Use example', loadExample);
  } else {
    loadExample();
  }
}

// Puts saved or example data back into the form
function fillForm(d) {
  const setText = (id, value) => { $(id).value = typeof value === 'string' ? value : ''; };
  const setTicks = (name, values) => {
    const list = Array.isArray(values) ? values : [];
    form.querySelectorAll(`input[name="${name}"]`).forEach((box) => { box.checked = list.includes(box.value); });
  };
  const isHex = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

  setText('name', d.name);
  setText('topic', d.topic);
  setText('audience', d.audience);
  setText('goal', d.goal);
  setText('site-type', d.siteType);
  setText('style', d.style);
  setText('color-names', d.colorNames);
  setText('inspiration', d.inspiration);
  setText('language', d.language);
  setText('members', Array.isArray(d.members) ? d.members.join('\n') : '');
  setTicks('pages', d.pages);
  setTicks('features', d.features);
  $('use-colors').checked = Boolean(d.useColors);
  if (isHex(d.color1)) $('color1').value = d.color1;
  if (isHex(d.color2)) $('color2').value = d.color2;

  customChips.page = Array.isArray(d.customPages) ? d.customPages.filter((x) => typeof x === 'string') : [];
  customChips.feature = Array.isArray(d.customFeatures) ? d.customFeatures.filter((x) => typeof x === 'string') : [];
  renderChips('page');
  renderChips('feature');
}


/* ---------- 10. SAVING TO THIS DEVICE ----------
   localStorage keeps data in the browser, so a refresh doesn't
   erase your work. It can fail (private mode, full storage),
   so we always wrap it in try/catch. */
let saveTimer;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, 300);   // wait until typing pauses
}

function saveNow() {
  try {
    const data = { form: readForm(), fixit: readFixit() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    saveStatus.textContent = 'saved ✓';
  } catch (error) {
    saveStatus.textContent = 'can\'t autosave here';
  }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}


/* ---------- 11. FIX-IT CARDS ----------
   Each card is built from the FIXIT_CARDS data at the top. */
function buildFixitCards(saved) {
  FIXIT_CARDS.forEach((card) => {
    const savedValues = (saved && Array.isArray(saved[card.id])) ? saved[card.id] : [];

    // The card is a small window
    const article = document.createElement('article');
    article.className = 'window card';
    article.setAttribute('aria-labelledby', `fix-${card.id}-title`);
    article.innerHTML = `
      <div class="titlebar">
        <button class="shade-box" type="button" aria-expanded="true" aria-controls="fix-${card.id}-body"></button>
        <h3 class="window-title" id="fix-${card.id}-title"></h3>
      </div>
      <div class="card-body" id="fix-${card.id}-body">
        <p class="card-when"><b>use when:</b> <span></span></p>
        <p class="mad-lib"></p>
        <p class="card-preview-label" aria-hidden="true">you'll copy:</p>
        <p class="card-preview"></p>
        <button class="btn btn-small" type="button">Copy</button>
      </div>`;
    article.querySelector('.window-title').textContent = card.title;
    article.querySelector('.card-when span').textContent = card.when;

    // Build the sentence: text pieces + little input boxes for the blanks
    const sentence = article.querySelector('.mad-lib');
    const inputs = [];
    card.parts.forEach((part) => {
      if (typeof part === 'string') {
        sentence.append(part);
      } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'blank';
        input.placeholder = part.hint;
        input.size = Math.max(part.hint.length, 8);
        input.setAttribute('aria-label', `${part.label} (e.g. ${part.hint})`);
        input.value = typeof savedValues[inputs.length] === 'string' ? savedValues[inputs.length] : '';
        input.autocomplete = 'off';
        inputs.push(input);
        sentence.append(input);
      }
    });

    const preview = article.querySelector('.card-preview');
    const copyButton = article.querySelector('.btn');

    // Shows the finished sentence. Empty blanks show as a yellow ___
    const refresh = () => {
      preview.innerHTML = '';
      let i = 0;
      card.parts.forEach((part) => {
        if (typeof part === 'string') {
          preview.append(part);
        } else {
          const value = inputs[i].value.trim();
          if (value) {
            preview.append(value);
          } else {
            const gap = document.createElement('span');
            gap.className = 'gap';
            gap.textContent = '___';
            preview.append(gap);
          }
          i += 1;
        }
      });
    };

    const finishedText = () => {
      let i = 0;
      return card.parts.map((part) => (typeof part === 'string' ? part : inputs[i++].value.trim())).join('');
    };

    sentence.addEventListener('input', () => {
      refresh();
      scheduleSave();
    });

    copyButton.addEventListener('click', async () => {
      const empty = inputs.find((input) => !input.value.trim());
      if (empty) {
        showToast('Fill in the blanks first ✎');
        empty.focus();
        return;
      }
      if (await copyText(finishedText())) {
        flashButton(copyButton, 'Copied ✓');
        showToast('Copied! Paste it into Codex.');
      } else {
        showToast('Couldn\'t copy. Select the text and press Ctrl+C.');
      }
    });

    article.dataset.card = card.id;
    refresh();
    fixitGrid.append(article);
  });
}

// Collects what's typed in every fix-it card (for saving)
function readFixit() {
  const values = {};
  fixitGrid.querySelectorAll('.card').forEach((article) => {
    values[article.dataset.card] = [...article.querySelectorAll('.blank')].map((input) => input.value);
  });
  return values;
}


/* ---------- 12. WINDOWS, DIALOGS, MENUS, CLOCK, FLOATING BUTTON ---------- */

// Window "shade": the close box rolls a window up into just its title bar
function setShaded(win, shaded) {
  const box = win.querySelector('.shade-box');
  const title = win.querySelector('.window-title').textContent;
  win.classList.toggle('is-shaded', shaded);
  box.setAttribute('aria-expanded', String(!shaded));
  box.setAttribute('aria-label', `${shaded ? 'Expand' : 'Collapse'} ${title} window`);
  box.title = shaded ? 'Expand' : 'Collapse';
}

function setupWindows() {
  document.querySelectorAll('.window:not(.dialog)').forEach((win) => setShaded(win, false));
  // One listener for all windows (even fix-it cards made later)
  document.addEventListener('click', (event) => {
    const box = event.target.closest('.shade-box:not(.close-box)');
    if (!box) return;
    const win = box.closest('.window');
    setShaded(win, !win.classList.contains('is-shaded'));
  });
}

// Pop-up windows (<dialog>). Escape closes them automatically.
function openDialog(dialog) {
  if (dialog.open) return;
  if (dialog.id === 'about') {
    $('about-strength').textContent = strengthWord.textContent;
    $('about-meter-fill').style.width = meterFill.style.width;
  }
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

function setupDialogs() {
  document.querySelectorAll('dialog').forEach((dialog) => {
    // close buttons (the X box and "Got it")
    dialog.querySelectorAll('[data-close]').forEach((button) => {
      button.addEventListener('click', () => dialog.close());
    });
    // clicking outside the window (on the dimmed background) closes it too
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const outside = event.clientX < box.left || event.clientX > box.right
        || event.clientY < box.top || event.clientY > box.bottom;
      if (outside) dialog.close();
    });
  });
  $('explainer-btn').addEventListener('click', () => openDialog($('explainer')));
}

// Helpers for jumping around the page
function scrollToEl(el, focusEl) {
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (focusEl) focusEl.focus({ preventScroll: true });
}

// Everything the menus (and some buttons) can do
const ACTIONS = {
  about: () => openDialog($('about')),
  example: requestExample,
  clear: requestClear,
  copy: copyPrompt,
  preview: () => { setShaded(previewWindow, false); scrollToEl(previewWindow, output); },
  fixit: () => { setShaded(fixitWindow, false); scrollToEl(fixitWindow, fixitWindow); },
  explainer: () => openDialog($('explainer')),
};

// Menu bar: click a title to open its list. Arrow keys move around.
function setupMenus() {
  const titles = [...document.querySelectorAll('.menu-title')];
  const listOf = (title) => $(title.getAttribute('aria-controls'));
  const itemsOf = (title) => [...listOf(title).querySelectorAll('.menu-item')];
  const openTitle = () => titles.find((t) => t.getAttribute('aria-expanded') === 'true');

  function closeAll() {
    titles.forEach((t) => {
      t.setAttribute('aria-expanded', 'false');
      listOf(t).hidden = true;
    });
  }

  function open(title, focusFirstItem) {
    closeAll();
    title.setAttribute('aria-expanded', 'true');
    listOf(title).hidden = false;
    if (focusFirstItem) itemsOf(title)[0].focus();
  }

  titles.forEach((title, index) => {
    title.addEventListener('click', (event) => {
      const isOpen = title.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeAll();
      // event.detail is 0 when "clicked" with the keyboard: then we jump into the menu
      else open(title, event.detail === 0);
    });

    // Like a real Mac: once a menu is open, just hover over the others to switch
    title.addEventListener('mouseenter', () => {
      if (openTitle() && openTitle() !== title) open(title, false);
    });

    title.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        open(title, true);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const next = titles[(index + (event.key === 'ArrowRight' ? 1 : -1) + titles.length) % titles.length];
        next.focus();
        if (openTitle()) open(next, false);
      }
    });

    listOf(title).addEventListener('keydown', (event) => {
      const items = itemsOf(title);
      const current = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        items[(current + step + items.length) % items.length].focus();
      } else if (event.key === 'Escape') {
        closeAll();
        title.focus();
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const next = titles[(index + (event.key === 'ArrowRight' ? 1 : -1) + titles.length) % titles.length];
        open(next, true);
      } else if (event.key === 'Tab') {
        closeAll();
      }
    });
  });

  // Choosing a menu item runs its action
  document.querySelectorAll('.menu-item').forEach((item) => {
    item.addEventListener('click', () => {
      closeAll();
      ACTIONS[item.dataset.action]();
    });
  });

  // Clicking anywhere else closes the menu
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.menu')) closeAll();
  });
}

// The little clock in the menu bar
function startClock() {
  const clock = $('clock');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 15000);
}

// Floating "View prompt" button (phones): hide it when the preview is already on screen
function setupFab() {
  fab.addEventListener('click', ACTIONS.preview);
  if (!('IntersectionObserver' in window)) {
    fab.classList.remove('is-hidden');
    return;
  }
  const watcher = new IntersectionObserver((entries) => {
    fab.classList.toggle('is-hidden', entries[0].isIntersecting);
  }, { threshold: 0.12 });
  watcher.observe(previewWindow);
}


/* ---------- 13. START EVERYTHING ---------- */
function start() {
  const saved = loadSaved();

  buildFixitCards(saved && saved.fixit);
  if (saved && saved.form) fillForm(saved.form);

  // Any typing or clicking in the form = rebuild the prompt
  form.addEventListener('input', () => update());
  form.addEventListener('change', () => update());
  form.addEventListener('submit', (event) => event.preventDefault());

  // Touching a color picker means "yes, use my colors"
  ['color1', 'color2'].forEach((id) => {
    $(id).addEventListener('input', () => { $('use-colors').checked = true; });
  });

  // Chip inputs: "Add" button or the Enter key
  document.querySelectorAll('[data-chip-add]').forEach((button) => {
    const kind = button.dataset.chipAdd;
    button.addEventListener('click', () => addChip(kind));
    $(`custom-${kind}`).addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        addChip(kind);
      }
    });
  });

  // Buttons
  copyBtn.addEventListener('click', copyPrompt);
  $('example-btn').addEventListener('click', requestExample);
  $('clear-btn').addEventListener('click', requestClear);
  $('trash-btn').addEventListener('click', requestClear);
  confirmYes.addEventListener('click', () => {
    const action = onConfirm;
    closeConfirm();
    if (action) action();
  });
  confirmNo.addEventListener('click', closeConfirm);
  confirmBox.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeConfirm();
  });

  setupWindows();
  setupDialogs();
  setupMenus();
  startClock();
  setupFab();

  update({ save: false });
}

start();
