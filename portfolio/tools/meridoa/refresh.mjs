// Keeps the data of Meridoa fresh without people. Every day: official travel advice. On Sundays also holidays, prices and country facts, storms.
// A step that fails, or that brings back clearly less than we had, is undone: the site then keeps the last good data with its own date.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const D = new URL('../../sites/meridoa/data/', import.meta.url), all = process.argv.includes('--all') || new Date().getUTCDay() === 0;
const STEPS = [['safety', 5], ['fx', 2], ['ru', 14], ...(process.env.TRAVELPAYOUTS_TOKEN ? [['fares', 10], ['brands', 2]] : []), ...(all ? [['holidays', 8], ['facts', 12], ['storms', 12], ['trip', 10], ...(process.env.TZ_LOOKUP ? [['calc', 5]] : [])] : [])];
// `no` is a list of misses to try again: when it gets shorter, nothing is lost.
const size = (o) => (o && typeof o === 'object' ? Object.entries(o).filter(([k]) => k !== 'no').map(([, x]) => x).reduce((n, x) => n + size(x), 0) : o === null || o === undefined || o === '' ? 0 : 1);
const files = () => new Map(readdirSync(D).filter((f) => f.endsWith('.json')).map((f) => [f, readFileSync(new URL(f, D), 'utf8')]));
for (const [step, min] of STEPS) {
  const was = files(), r = spawnSync(process.execPath, [new URL('./more.mjs', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), step], { stdio: 'inherit', timeout: min * 6e4 }); let ok = r.status === 0, why = ok ? '' : 'failed';
  if (ok) for (const [f, t] of files()) { const old = was.get(f); if (old === undefined || old === t) continue; try { const a = size(JSON.parse(old)), b = size(JSON.parse(t)); if (b < a * 0.9) { ok = false; why = `${f}: ${a} -> ${b}`; } } catch { ok = false; why = `${f}: broken`; } }
  if (!ok) for (const [f, t] of was) writeFileSync(new URL(f, D), t);
  console.log(step, ok ? 'fresh' : `kept the old data (${why})`);
}
