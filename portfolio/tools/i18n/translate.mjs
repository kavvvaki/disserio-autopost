// Translates a site's English UI strings (sites/<site>/i18n/en.mjs) into new locale files with Gemini.
// Usage: GEMINI_API_KEY=… node tools/i18n/translate.mjs <site> <loc,loc,…>
// Keeps every key and {placeholder}; skips locales whose file already exists. Run in CI (the key is a GitHub Secret).
import { existsSync, writeFileSync } from 'node:fs';

const [site, list] = process.argv.slice(2);
const KEY = process.env.GEMINI_API_KEY;
if (!site || !list || !KEY) { console.error('usage: GEMINI_API_KEY=… node translate.mjs <site> <locs>'); process.exit(2); }
const MODELS = (process.env.GEMINI_MODELS || 'gemini-3.8-flash,gemini-3.5-flash-lite,gemini-flash-latest').split(',');
const NAMES = { ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const EN_NAME = { ar: 'Arabic', hi: 'Hindi', th: 'Thai', cs: 'Czech', sv: 'Swedish', he: 'Hebrew', fa: 'Persian (Farsi)', ro: 'Romanian', hu: 'Hungarian', el: 'Greek', fi: 'Finnish', da: 'Danish', nb: 'Norwegian Bokmål', sk: 'Slovak', hr: 'Croatian', sr: 'Serbian (Cyrillic script)', bg: 'Bulgarian', ms: 'Malay', lt: 'Lithuanian', lv: 'Latvian', et: 'Estonian', bn: 'Bengali', sw: 'Swahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const dir = new URL(`../../sites/${site}/i18n/`, import.meta.url);
const en = (await import(new URL('en.mjs', dir))).default;

const flat = (o, p = []) => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, [...p, k])) : [[p, o]]);
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
const tags = (s) => (String(s).match(/<[^>]+>/g) || []).length;
const entries = flat(en).filter(([p]) => p[0] !== 'meta');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SYSTEM = (lang) => `You translate the interface of GameNexus, a free site that helps people pick video games and board games for tonight (charts, deals, mini-games, board-game tables with friends, a one-time Pro upgrade).
Translate every value of the JSON object from English into ${lang}. Return a JSON object with exactly the same keys.
Rules:
- Natural, friendly, short UI language a native gamer would write; not literal, not formal. Keep button labels short.
- Keep every {placeholder} exactly as is (same braces and name). Keep HTML tags, URLs, emoji and punctuation symbols like → as they are.
- Do not translate brand and product names: GameNexus, Steam, PlayStation, Xbox, Switch, Pro, Kaspi, Paddle, Discord, Google, Wikidata, BoardGameGeek, Wikimedia Commons, Instant Gaming, CC0, CC BY-SA.
- Use the usual gaming terms of that language (for genres such as roguelike, use the term players actually use).
- Values that are only a symbol, number or code stay unchanged.`;

async function ask(lang, obj) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const model = MODELS[attempt % MODELS.length];
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM(lang) }] }, contents: [{ role: 'user', parts: [{ text: JSON.stringify(obj) }] }], generationConfig: { temperature: 0.3, responseMimeType: 'application/json' } }),
      });
      if (!r.ok) { console.log(`  ${model}: HTTP ${r.status}`); await sleep(r.status === 429 ? 30000 : 5000); continue; }
      const d = await r.json();
      const out = JSON.parse(d.candidates[0].content.parts.map((x) => x.text).join(''));
      const bad = Object.keys(obj).filter((k) => typeof out[k] !== 'string' || !out[k].trim() || holes(out[k]) !== holes(obj[k]) || tags(out[k]) !== tags(obj[k]));
      if (bad.length > Object.keys(obj).length * 0.1) { console.log(`  ${model}: ${bad.length} bad values, retry`); continue; }
      for (const k of bad) out[k] = null; // retried one by one below
      return out;
    } catch (e) { console.log(`  ${model}: ${e.message}`); await sleep(5000); }
  }
  throw new Error('translation failed');
}

for (const loc of list.split(',')) {
  const file = new URL(`${loc}.mjs`, dir);
  if (existsSync(file)) { console.log(`${loc}: exists, skip`); continue; }
  const lang = EN_NAME[loc]; if (!lang) throw new Error(`unknown locale ${loc}`);
  console.log(`${loc}: ${entries.length} strings`);
  const res = {};
  for (let i = 0; i < entries.length; i += 150) {
    const part = Object.fromEntries(entries.slice(i, i + 150).map(([p, v], j) => [`k${i + j}`, v]));
    Object.assign(res, await ask(lang, part)); await sleep(4000);
  }
  for (const k of Object.keys(res).filter((k) => res[k] === null)) { // a few failed values: one by one
    const one = await ask(lang, { [k]: entries[+k.slice(1)][1] }); res[k] = one[k] ?? entries[+k.slice(1)][1]; await sleep(3000);
  }
  const L = { meta: { name: NAMES[loc], dir: RTL.has(loc) ? 'rtl' : 'ltr' } };
  entries.forEach(([p], i) => {
    let o = L; p.slice(0, -1).forEach((k, j) => { o[k] ??= Array.isArray(p.reduce((a, x, n) => (n <= j ? a?.[x] : a), en)) ? [] : {}; o = o[k]; });
    o[p.at(-1)] = res[`k${i}`];
  });
  writeFileSync(file, `// ${lang}: machine translation by Gemini from en.mjs (${new Date().toISOString().slice(0, 10)}), keys and placeholders checked.\nexport default ${JSON.stringify(L, null, 1)};\n`);
  console.log(`${loc}: written`);
}
