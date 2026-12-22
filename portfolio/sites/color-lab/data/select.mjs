// Picks the color set: all 148 CSS named colors, then the most distinct "best of" names from color-name-list (MIT),
// chosen greedily so every color sits at least a small OKLab distance from the ones already taken.
// Run: node sites/color-lab/data/select.mjs  → writes data/colors.json (committed).
import { readFileSync, writeFileSync } from 'node:fs';
import { hexToRgb, distance, familyOf } from '../color.mjs';

const here = (f) => new URL(f, import.meta.url);
const TARGET = 1240;
const css = JSON.parse(readFileSync(here('css.json')));
const best = JSON.parse(readFileSync(here('bestof.json')));
const titleCss = (k) => k.replace(/(dark|light|medium|pale|deep|lawn|hot|navajo|old|indian|rebecca|spring|forest|sea|sky|steel|slate|dim|dodger|cornflower|cadet|royal|midnight|olive|saddle|sandy|rosy|misty|lemon|ghost|floral|antique|blanched|alice|lavender|powder|honey|mint|papaya|peach|burly|lime|yellow|green|blue|red|white|gray|grey|violet|orchid|purple|pink|brown|gold|cyan|turquoise|aqua|magenta|chiffon|wood|smoke|drab|wheat|cream|rose|blush|lace|whip|puff|fuchsia|coral|salmon|tomato|khaki|tan|chocolate|sienna|maroon|crimson|firebrick|navy|teal|chartreuse|plum|thistle|bisque|beige|linen|ivory|azure|snow|seashell|gainsboro|silver|black|orange|moccasin|goldenrod|indigo|aquamarine)/g, ' $1').trim().replace(/\s+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const out = []; const seen = new Set();
const add = (name, hex, css) => { hex = hex.toLowerCase(); const key = `${name.toLowerCase()}|${hex}`; if (seen.has(key)) return; seen.add(key); out.push({ id: hex.slice(1), n: name, rgb: hexToRgb(hex), css: css || undefined }); };
for (const [k, v] of Object.entries(css)) if (!/grey/.test(k) || !css[k.replace('grey', 'gray')]) add(titleCss(k), v, k);
// Names too odd, too long or brand-like are skipped; the rest compete on distinctness.
const ok = (n) => n.length <= 26 && /^[\p{L}\p{N} '’&.-]+$/u.test(n) && !/[0-9]{3}|™|®/.test(n);
let seed = 20261222; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const cand = best.filter((c) => ok(c.name)).map((c) => ({ n: c.name, hex: c.hex, rgb: hexToRgb(c.hex), k: rnd() })).sort((a, b) => a.k - b.k); // seeded shuffle: no alphabet bias
let minD = 0.045;
while (out.length < TARGET && minD > 0.005) {
  for (const c of cand) {
    if (out.length >= TARGET) break;
    if (seen.has(`${c.n.toLowerCase()}|${c.hex}`)) continue;
    if (out.every((o) => distance(o.rgb, c.rgb) >= minD)) add(c.n, c.hex);
  }
  minD *= 0.8;
}
const fam = {}; for (const o of out) { o.f = familyOf(o.rgb); fam[o.f] = (fam[o.f] || 0) + 1; delete o.rgb; }
// Distinct slugs: the same name with two hex values keeps both (the hex is in the URL).
writeFileSync(here('colors.json'), JSON.stringify(out));
console.log(out.length, 'colors', fam);
