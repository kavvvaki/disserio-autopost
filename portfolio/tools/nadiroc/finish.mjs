// Finishes a language whose last lines the translator could not do: LINES below. node tools/nadiroc/finish.mjs <checkout of claude/translate-3>
import { execSync } from 'node:child_process'; import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const LINES = {
  it: { 'myths.items.10.1': 'La famosa registrazione è una bufala della fine degli anni Ottanta. Nessun microfono avrebbe resistito sul fondo, e il progetto fu chiuso per mancanza di denaro e a causa del calore.' },
  pl: { 'myths.items.10.1': 'Słynne nagranie to mistyfikacja z końca lat 80. Żaden mikrofon nie przetrwałby na dnie, a projekt zamknięto z braku pieniędzy i z powodu gorąca.' },
};
const D = new URL('../../sites/nadiroc/extra/i18n/', import.meta.url), en = (await import(new URL('en.mjs', D))).default;
for (const [l, add] of Object.entries(LINES)) { const f = new URL(`${l}.mjs`, D); if (existsSync(f)) continue; const w = { ...JSON.parse(execSync(`git -C ${process.argv[2]} show FETCH_HEAD:out/nadiroc-extra/work/${l}.json`)), ...add }, left = [];
  const walk = (o, p) => Array.isArray(o) ? o.map((v, i) => walk(v, `${p}${i}.`)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v, `${p}${k}.`)])) : (w[p.slice(0, -1)] ?? (/^\d+$|^PREM$/.test(o) || typeof o !== 'string' ? o : (left.push(p), o)));
  const out = walk(en, ''); if (left.length) { console.log(l, 'still missing', left); continue; } writeFileSync(f, `export default ${JSON.stringify(out, null, 1)};\n`); console.log(l, 'finished'); }
