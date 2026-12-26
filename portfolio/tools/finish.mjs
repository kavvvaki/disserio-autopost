// Puts the files of a site's languages together from the translator's work and tools/lines/<pack>.mjs, only where nothing is missing:
// node tools/finish.mjs <checkout of claude/translate-3, fetched> <pack> <folder in sites/> [languages]. Existing files stay as they are.
import { execFileSync } from 'node:child_process'; import { existsSync, writeFileSync } from 'node:fs';
const [repo, pack, dir, ...only] = process.argv.slice(2), git = (...a) => { try { return execFileSync('git', ['-C', repo, ...a], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }).toString(); } catch { return ''; } };
const D = new URL(`../sites/${dir}/`, import.meta.url), en = (await import(new URL('en.mjs', D))).default, H = new URL(`./lines/${pack}.mjs`, import.meta.url), { LINES = {}, SAME = [] } = existsSync(H) ? await import(H) : {};
const marks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
for (const l of (git('ls-tree', '-r', '--name-only', 'FETCH_HEAD', `out/${pack}/work`).match(/work\/[a-z]+\.json/g) || []).map((x) => x.slice(5, -5))) {
  const f = new URL(`${l}.mjs`, D); if (existsSync(f) || (only.length && !only.includes(l))) continue; const w = JSON.parse(git('show', `FETCH_HEAD:out/${pack}/work/${l}.json`)), left = [], bad = [];
  const get = (k, v) => { const x = LINES[l]?.[k] ?? w[k], t = Array.isArray(x) ? x.at(-1) : x; if (typeof t === 'string') { if (marks(t) !== marks(v)) bad.push(k); return /^\s|\s$/.test(v) ? v.match(/^\s*/)[0] + t.trim() + v.match(/\s*$/)[0] : t; } if (SAME.includes(k)) return v; left.push(k); return v; };
  const walk = (o, p) => (typeof o === 'string' ? get(p, o) : Array.isArray(o) ? o.map((v, i) => walk(v, p ? `${p}.${i}` : `${i}`)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v, p ? `${p}.${k}` : k)])) : o);
  const out = walk(en, ''); if (left.length || bad.length) console.log(pack, l, 'missing', left.length, 'marks', bad.join(' ')); else { writeFileSync(f, `export default ${JSON.stringify(out, null, 1)};\n`); console.log(pack, l, 'finished'); }
}
