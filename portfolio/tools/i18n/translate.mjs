// Translates a site's English UI strings (sites/<site>/i18n/en.mjs) into new locale files with Gemini.
// Usage: GEMINI_API_KEY=… [MISTRAL_API_KEY=…] node tools/i18n/translate.mjs <site> <loc,loc,…>
// Keeps every key and {placeholder}; skips locales whose file already exists.
// JSON mode: node translate.mjs <site> <locs|all> --json <dir under i18n>  — translates <dir>/en.json into <dir>/<loc>.json (missing keys only).
// Patch mode: node translate.mjs <site> <locs|all> --patch a.b,c.d — re-translates those English values into existing locale files in place. Run in CI (the key is a GitHub Secret).
import { existsSync, writeFileSync } from 'node:fs';

const [site, list] = process.argv.slice(2);
const JSONDIR = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
const PATCH = process.argv.includes('--patch') ? process.argv[process.argv.indexOf('--patch') + 1].split(',') : null;
const KEY = process.env.GEMINI_API_KEY;
if (!site || !list || !KEY) { console.error('usage: GEMINI_API_KEY=… node translate.mjs <site> <locs>'); process.exit(2); }
// Free tiers only. Gemini first (best for Asian scripts); Mistral picks up when Gemini is rate-limited.
const PROVIDERS = [
  ['gemini', 'gemini-3.8-flash'], ['gemini', 'gemini-3.5-flash-lite'], ['gemini', 'gemini-flash-latest'],
  ...(process.env.MISTRAL_API_KEY ? [['mistral', 'mistral-medium-latest'], ['mistral', 'mistral-small-latest']] : []),
];
const NAMES = { ar: 'العربية', hi: 'हिन्दी', th: 'ไทย', cs: 'Čeština', sv: 'Svenska', he: 'עברית', fa: 'فارسی', ro: 'Română', hu: 'Magyar', el: 'Ελληνικά', fi: 'Suomi', da: 'Dansk', nb: 'Norsk bokmål', sk: 'Slovenčina', hr: 'Hrvatski', sr: 'Српски', bg: 'Български', ms: 'Bahasa Melayu', lt: 'Lietuvių', lv: 'Latviešu', et: 'Eesti', bn: 'বাংলা', sw: 'Kiswahili' };
const EN_NAME = { ru: 'Russian', es: 'Spanish', de: 'German', fr: 'French', pt: 'Portuguese (Brazil)', it: 'Italian', nl: 'Dutch', pl: 'Polish', tr: 'Turkish', uk: 'Ukrainian', kk: 'Kazakh', vi: 'Vietnamese', id: 'Indonesian', zh: 'Chinese (Simplified)', ja: 'Japanese', ko: 'Korean', ar: 'Arabic', hi: 'Hindi', th: 'Thai', cs: 'Czech', sv: 'Swedish', he: 'Hebrew', fa: 'Persian (Farsi)', ro: 'Romanian', hu: 'Hungarian', el: 'Greek', fi: 'Finnish', da: 'Danish', nb: 'Norwegian Bokmål', sk: 'Slovak', hr: 'Croatian', sr: 'Serbian (Cyrillic script)', bg: 'Bulgarian', ms: 'Malay', lt: 'Lithuanian', lv: 'Latvian', et: 'Estonian', bn: 'Bengali', sw: 'Swahili' };
const RTL = new Set(['ar', 'he', 'fa']);
const dir = new URL(`../../sites/${site}/i18n/`, import.meta.url);
const en = (await import(new URL('en.mjs', dir))).default;

const flat = (o, p = []) => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, [...p, k])) : [[p, o]]);
const holes = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
const tags = (s) => (String(s).match(/<[^>]+>/g) || []).length;
const entries = flat(en).filter(([p]) => p[0] !== 'meta');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ABOUT = {
  gamenexus: 'GameNexus, a free site that helps people pick video games and board games for tonight (charts, deals, mini-games, board-game tables with friends, a one-time Pro upgrade)',
  meridoa: 'Meridoa, a free travel planner: when and where to go by month, weather of ten past years, sea, prices, safety, routes, flights and hotels at partners. It is not a game and not a forecast. "mIn" are twelve months as they stand after a place ("in January"), "ms" are the shortest usual names of months. {c} is the name of a place or a country in the nominative case, {m} a month from "mIn", {a} and {b} numbers or dates: build sentences so that no wrong grammatical case appears, a colon helps. Address the reader the way travel sites of this language do. Legal and payment sentences must stay exact',
  pastimo: 'Pastimo, a free site that helps people choose a hobby they will keep: a six-question match, honest start costs, starter kits and a 30-day plan for each hobby. Texts include hobby names, short descriptions, kit items and plan steps; translate hobby names with the usual name in that language',
};
const SYSTEM = (lang) => `You translate the interface and content of ${ABOUT[site] || site}.
Translate every value of the JSON object from English into ${lang}. Return a JSON object with exactly the same keys.
Rules:
- Natural, friendly, short UI language a native speaker would write; not literal, not formal. Keep button labels short.
- Keep every {placeholder} exactly as is (same braces and name). Keep HTML tags, URLs, emoji and punctuation symbols like → as they are.
- Do not translate brand and product names: Meridoa, Meridoa Plus, Aviasales, Trip.com, Booking.com, Tiqets, WeGoTrip, Airalo, AirHelp, Amazon, NASA POWER, NOAA, World Bank, Pastimo, GameNexus, Steam, PlayStation, Xbox, Switch, Pro, Kaspi, Paddle, Discord, Google, Wikidata, BoardGameGeek, Wikimedia Commons, Instant Gaming, CC0, CC BY-SA.
- Use the usual gaming terms of that language (for genres such as roguelike, use the term players actually use).
- Values that are only a symbol, number or code stay unchanged.`;

async function call([kind, model], system, user) {
  if (kind === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.3, responseMimeType: 'application/json' } }),
    });
    if (!r.ok) return { status: r.status };
    const d = await r.json(); return { text: d.candidates[0].content.parts.map((x) => x.text).join('') };
  }
  const r = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.MISTRAL_API_KEY}` },
    body: JSON.stringify({ model, temperature: 0.3, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
  });
  if (!r.ok) return { status: r.status };
  const d = await r.json(); return { text: d.choices[0].message.content };
}

let cool = new Map(); // provider index -> time it may be tried again
async function ask(lang, obj) {
  for (let attempt = 0; attempt < 24; attempt++) {
    const now = Date.now(); const order = PROVIDERS.map((_, i) => i).filter((i) => (cool.get(i) || 0) <= now);
    if (!order.length) { await sleep(Math.min(...cool.values()) - now + 500); continue; }
    const pi = order[0], p = PROVIDERS[pi];
    try {
      const res = await call(p, SYSTEM(lang), JSON.stringify(obj));
      if (res.status) { console.log(`  ${p[1]}: HTTP ${res.status}`); cool.set(pi, Date.now() + (res.status === 429 ? 65000 : 20000)); continue; }
      const out = JSON.parse(res.text);
      const bad = Object.keys(obj).filter((k) => typeof out[k] !== 'string' || !out[k].trim() || holes(out[k]) !== holes(obj[k]) || tags(out[k]) !== tags(obj[k]));
      if (bad.length > Object.keys(obj).length * 0.1) { console.log(`  ${p[1]}: ${bad.length} bad values, retry`); cool.set(pi, Date.now() + 5000); continue; }
      for (const k of bad) out[k] = null; // retried one by one below
      console.log(`  ${p[1]}: ok (${Object.keys(obj).length})`);
      return out;
    } catch (e) { console.log(`  ${p[1]}: ${e.message}`); cool.set(pi, Date.now() + 10000); }
  }
  throw new Error('translation failed');
}

if (JSONDIR) {
  const { readFileSync, readdirSync, mkdirSync } = await import('node:fs');
  const jd = new URL(`${JSONDIR}/`, dir); mkdirSync(jd, { recursive: true });
  const src = JSON.parse(readFileSync(new URL('en.json', jd), 'utf8'));
  const locs = list === 'all' ? readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'en.mjs').map((f) => f.slice(0, -4)) : list.split(',');
  const fl = flat(src);
  for (const loc of locs) {
    const f = new URL(`${loc}.json`, jd); const cur = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
    const get = (o, p) => p.reduce((a, k) => a?.[k], o);
    const todo = fl.filter(([p]) => typeof get(cur, p) !== 'string');
    if (!todo.length) { console.log(`${loc}: up to date`); continue; }
    const res = {};
    for (let i = 0; i < todo.length; i += 120) { Object.assign(res, await ask(EN_NAME[loc], Object.fromEntries(todo.slice(i, i + 120).map(([p, v], j) => [`k${i + j}`, v])))); await sleep(1500); }
    todo.forEach(([p, v], i) => { let o = cur; p.slice(0, -1).forEach((k, j) => { o[k] ??= Array.isArray(get(src, p.slice(0, j + 1))) ? [] : {}; o = o[k]; }); o[p.at(-1)] = res[`k${i}`] ?? v; });
    writeFileSync(f, JSON.stringify(cur, null, 1) + '\n'); console.log(`${loc}: ${todo.length} strings`);
  }
  process.exit(0);
}

if (PATCH) {
  const { readFileSync, readdirSync } = await import('node:fs');
  const locs = list === 'all' ? readdirSync(dir).filter((f) => f.endsWith('.mjs') && f !== 'en.mjs').map((f) => f.slice(0, -4)) : list.split(',');
  const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
  const lit = (v) => [`'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`, JSON.stringify(v), `"${v.replace(/"/g, '\\"')}"`];
  for (const loc of locs) {
    const file = new URL(`${loc}.mjs`, dir); let src = readFileSync(file, 'utf8');
    const L = (await import(`${file.href}?t=${Date.now()}`)).default;
    const obj = Object.fromEntries(PATCH.map((p, i) => [`k${i}`, get(en, p)]));
    const out = await ask(EN_NAME[loc], obj); await sleep(1500);
    PATCH.forEach((p, i) => {
      const old = get(L, p), nu = out[`k${i}`];
      if (typeof old !== 'string' || !nu) { console.log(`${loc} ${p}: skipped`); return; }
      const hit = lit(old).find((x) => src.includes(x));
      if (!hit) { console.log(`${loc} ${p}: old value not found in source`); return; }
      src = src.split(hit).join(JSON.stringify(nu));
    });
    writeFileSync(file, src); console.log(`${loc}: patched`);
  }
  process.exit(0);
}

for (const loc of list.split(',')) {
  const file = new URL(`${loc}.mjs`, dir);
  if (existsSync(file)) { console.log(`${loc}: exists, skip`); continue; }
  const lang = EN_NAME[loc]; if (!lang) throw new Error(`unknown locale ${loc}`);
  console.log(`${loc}: ${entries.length} strings`);
  const res = {};
  for (let i = 0; i < entries.length; i += 150) {
    const part = Object.fromEntries(entries.slice(i, i + 150).map(([p, v], j) => [`k${i + j}`, v]));
    Object.assign(res, await ask(lang, part)); await sleep(2000);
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
