// Builds data/fungi.json (committed) from data/raw (see fetch.mjs). Run: node data/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const D = dirname(fileURLToPath(import.meta.url)); const RAW = join(D, 'raw');
const J = (f) => JSON.parse(readFileSync(join(RAW, f), 'utf8'));
const LANGS = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id'];
const N = 1100;
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const counts = J('counts.json'), taxa = J('taxa.json'), wd = existsSync(join(RAW, 'wd.json')) ? J('wd.json') : {}, vals = existsSync(join(RAW, 'wd-values.json')) ? J('wd-values.json') : {};
const names = Object.fromEntries(LANGS.filter((l) => l !== 'en').map((l) => [l, existsSync(join(RAW, `names-${l}.json`)) ? J(`names-${l}.json`) : {}]));
const PROP = { P789: 'edib', P784: 'cap', P783: 'hym', P786: 'stipe', P787: 'spore', P788: 'eco' };
// Morphology values are keyed by their English label (e.g. "convex", "gills", "white")
const key = (q) => slugify(vals[q]?.en || q);

const species = [];
for (const c of counts) {
  const t = taxa[c.id]; if (!t || !t.photos.length) continue;
  const w = wd[c.id] || {}; const anc = Object.fromEntries(t.anc.map(([r, n]) => [r, n]));
  const n = {};
  if (t.en) n.en = t.en.charAt(0).toUpperCase() + t.en.slice(1);
  for (const l of LANGS.slice(1)) { const v = names[l][c.id] || w.n?.[l]; if (v && v.toLowerCase() !== t.name.toLowerCase()) n[l] = v.charAt(0).toUpperCase() + v.slice(1); }
  const m = {}; for (const [p, list] of Object.entries(w.m || {})) { const ks = list.map(key).map((k) => (k === 'saprotrophic-fungi' ? 'saprobiont' : k)).filter((k) => !/^[0-9a-f]{32}$/.test(k)); if (ks.length) m[PROP[p]] = [...new Set(ks)]; }
  // Edibility: the most cautious rating among the sources; medicinal use is a separate flag
  const ed = m.edib || []; const med = ed.includes('medicinal-mushrooms');
  const E = ['deadly', 'poisonous', 'psychoactive', 'caution', 'inedible', 'cooked', 'edible', 'choice']; const SRC = { deadly: 'deadly-mushroom', poisonous: 'poisonous-mushroom', psychoactive: 'psychoactive-mushroom', caution: 'caution-mushroom', inedible: 'inedible-mushroom', cooked: 'edible-when-cooked', edible: 'edible-mushroom', choice: 'choice-mushroom' };
  let edib = E.find((e) => ed.includes(SRC[e])) || null; if (edib === 'edible' && ed.includes('choice-mushroom')) edib = 'choice';
  delete m.edib; if (edib) m.edib = [edib]; if (med) m.med = true;
  species.push({ id: c.id, slug: slugify(t.name), lat: t.name, n, obs: c.n, phy: anc.phylum || null, cls: anc.class || null, ord: anc.order || null, fam: anc.family || null, gen: anc.genus || t.name.split(' ')[0],
    ph: t.photos.slice(0, 4).map((p) => ({ u: p.url.replace(/\/(square|small|medium|thumb)\.(\w+)(\?.*)?$/, '/{s}.$2'), by: p.by.replace(/^\(c\)\s*/i, '').replace(/,?\s*some rights reserved.*$/i, '').replace(/\s*\(CC[^)]*\)$/i, '').trim(), lic: p.lic })),
    wiki: t.wiki, m, q: w.q || null });
  if (species.length >= N) break;
}
// Value vocabulary with labels in every language that Wikidata has
const used = {}; for (const s of species) for (const [k, list] of Object.entries(s.m)) if (Array.isArray(list)) for (const v of list) (used[k] ||= {})[v] = (used[k][v] || 0) + 1;
const vocab = {}; for (const [q, lab] of Object.entries(vals)) { const k = key(q); vocab[k] = lab; }
writeFileSync(join(D, 'fungi.json'), JSON.stringify({ species, used, vocab }));
const fams = {}; for (const s of species) if (s.fam) fams[s.fam] = (fams[s.fam] || 0) + 1;
console.log({ species: species.length, withMorph: species.filter((s) => Object.keys(s.m).length).length, families: Object.keys(fams).length, fam3: Object.values(fams).filter((n) => n >= 3).length, used: Object.fromEntries(Object.entries(used).map(([k, v]) => [k, Object.keys(v).length])) });
console.log(JSON.stringify(used));
