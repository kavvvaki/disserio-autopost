// The pop-up banner must come once, not again and again: runs the real page script against a copy of Adsterra's repeat rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { adxBlock, POP } from '../tools/adx.mjs';

const KEY = 'k1', keys = { native: '', b300: '', b728: '', b320: '', social: KEY };
const code = [...adxBlock(keys, 'en').matchAll(/<script>([\s\S]*?)<\/script>\s*$/g)].at(-1)[1];

function world() {
  let now = Date.UTC(2026, 11, 24, 6), store = {}, jar = new Map(), shows = 0, timers = [];
  const cookie = { get() { for (const [k, v] of jar) if (v.x <= now) jar.delete(k); return [...jar].map(([k, v]) => `${k}=${v.v}`).join('; '); },
    set(s) { const [kv, ...a] = s.split(';'), i = kv.indexOf('='), age = a.map((x) => x.trim()).find((x) => x.startsWith('max-age=')); jar.set(kv.slice(0, i), { v: kv.slice(i + 1), x: age ? now + age.slice(8) * 1e3 : Infinity }); } };
  const every = (f, ms, rep) => { timers.push({ f, ms, at: now + ms, rep }); return timers.at(-1); };
  // Adsterra's rule as read from its script: period 2 h, 5 shows, 10 s after closing, looks every 0.5 s
  const adsterra = () => { const val = (n) => +(cookie.get().match(new RegExp(`${n}_${KEY}=(\\d+)`))?.[1] || 0), set = (n, v, s) => cookie.set(`${n}_${KEY}=${v}; max-age=${s}`); let open = false;
    every(() => { if (open) return; if (!val('sb_main')) { set('sb_count', 0, 0); set('sb_main', 1, 7200); set('sb_idelay', 1, 0); }
      if (val('sb_idelay') || val('sb_delay') || val('sb_count') >= 5) return; open = true; shows++; set('sb_count', val('sb_count') + 1, 7200);
      every(() => { open = false; set('sb_delay', 1, 10); }, 3000); }, 500, true); };
  const run = (sec) => { const end = now + sec * 1e3; for (;;) { const t = timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0]; if (!t) break; now = t.at; if (t.rep) t.at += t.ms; else timers.splice(timers.indexOf(t), 1); t.f(); } now = end; };
  return { get shows() { return shows; }, wait: run, visit(sec, { raw = false } = {}) {
    timers = [];
    const el = { getAttribute: () => adxBlock(keys, 'en').match(/data-adx='([^']*)'/)[1], querySelector: () => ({ appendChild() {}, style: {} }) };
    const document = { querySelector: (q) => (q === '[data-adx]' ? el : null), createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }), body: { appendChild: (x) => { if (String(x.src).includes('/14/')) adsterra(); } } };
    Object.defineProperty(document, 'cookie', cookie);
    class D extends Date { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } }
    const window = {}; const g = { window, document, navigator: {}, innerWidth: 1280, Date: D, JSON, RegExp, Math, localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } }, addEventListener() {}, clearInterval: (t) => { timers = timers.filter((x) => x !== t); }, setTimeout: (f, ms) => every(f, ms), setInterval: (f, ms) => every(f, ms, true), IntersectionObserver: class { observe() {} disconnect() {} } };
    window.IntersectionObserver = g.IntersectionObserver;
    if (raw) adsterra(); else vm.runInNewContext(code, g);
    run(sec);
  } };
}

test('without the guard the banner really repeats (the complaint)', () => { const w = world(); w.visit(120, { raw: true }); assert.equal(w.shows, 5); });
test('one page: shown once, never again after closing', () => { const w = world(); w.visit(3 * 3600); assert.equal(w.shows, 1); });
// Every page shows it once (owner, 25.12.2026). Adsterra caps it at 5 per 2 hours itself.
test('every page shows it once, up to the Social Bar cap', () => { const w = world(); for (let i = 0; i < 4; i++) w.visit(60); assert.equal(w.shows, 4); for (let i = 0; i < 8; i++) w.visit(60); assert.equal(w.shows, 5); });
test('the next page shows it again', () => { const w = world(); w.visit(60); w.visit(60); assert.equal(w.shows, 2); });
test('a long day has a ceiling', () => { const w = world(); for (let i = 0; i < 300; i++) w.visit(120); assert.ok(w.shows >= 3 && w.shows <= POP.perDay + 1, String(w.shows)); });
test('sites without the pop-up key are untouched', () => { assert.equal(JSON.parse(adxBlock({ ...keys, social: undefined }, 'en').match(/data-adx='([^']*)'/)[1]).sb, null); });
test('the large window has no cross and no button', () => { const h = adxBlock({ ...keys, b300: 'k2' }, 'en'); assert.ok(h.includes('data-adx-sheet')); for (const x of ["createElement('button')", '\u00d7', '\\u00d7']) assert.ok(!h.includes(x), x); });
