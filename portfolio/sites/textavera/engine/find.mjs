// Textavera: live search for matches in open libraries. The browser asks them itself: only short phrases leave the page, never the file.
import { words, sentences, parts, language, spaceless } from './text.mjs';
const N = 5; // words in a row that make a match candidate
/** Places of `doc` (its words) that also stand in `src`: runs of at least `min` equal words. */
export function overlap(doc, src, min = 7) {
  const at = new Map(); for (let i = 0; i + N <= src.length; i++) { const k = src.slice(i, i + N).map((x) => x.w).join(' '); (at.get(k) || at.set(k, []).get(k)).push(i); }
  const runs = []; for (let i = 0; i + N <= doc.length;) { let best = 0; for (const j of at.get(doc.slice(i, i + N).map((x) => x.w).join(' ')) || []) { let n = N; while (i + n < doc.length && j + n < src.length && doc[i + n].w === src[j + n].w) n++; if (n > best) best = n; } if (best >= min) { runs.push([i, i + best]); i += best; } else i++; }
  // two runs with a word or two changed between them are one borrowing
  const out = []; for (const r of runs) { const l = out.at(-1); if (l && r[0] - l[1] <= 2) l[1] = r[1]; else out.push([...r]); } return out;
}
/** The places of the source that stand behind a run, with a little context, for the side-by-side view. */
export function excerpt(run, src, text, pad = 90) { const k = run.slice(0, N).map((x) => x.w), i = src.findIndex((x, n) => x.w === k[0] && k.every((w, m) => src[n + m]?.w === w)); if (i < 0) return null; const a = src[i].a, b = src[Math.min(src.length - 1, i + run.length - 1)].b, from = Math.max(0, a - pad), to = Math.min(text.length, b + pad); return { pre: text.slice(from, a).replace(/^\S*\s/, ''), hit: text.slice(a, b), post: text.slice(b, to).replace(/\s\S*$/, '') }; }
/** The phrase of a sentence that is asked for: eight words from its middle with the rarest words of the paper. */
export function phrase(ws, freq, n = 8) { if (ws.length < 6) return null; const k = Math.min(n, ws.length); let best = null, top = -1; for (let i = 0; i + k <= ws.length; i++) { const p = ws.slice(i, i + k), v = p.reduce((a, x) => a + (x.w.length > 3 ? 1 : 0) + 1 / (freq.get(x.w) || 1), 0) - (/\d/.test(p.map((x) => x.w).join('')) ? 1 : 0); if (v > top) { top = v; best = p; } } return best; }
const get = async (f, url, tries = 2) => { for (let i = 0; ; i++) { try { const r = await f(url); if (r.status === 429 && i < tries) { await new Promise((ok) => setTimeout(ok, 1200 * (i + 1))); continue; } if (!r.ok) throw new Error(String(r.status)); return await r.json(); } catch (e) { if (i >= tries) throw e; await new Promise((ok) => setTimeout(ok, 500)); } } };

/** Open libraries. `ask` returns the sources that contain the phrase; `full` says that their text can be compared word by word. */
export const LIBS = {
  wikipedia: { full: true, langs: null, per: 260, async ask(f, q, lang) { const j = await get(f, `https://${lang}.wikipedia.org/w/api.php?origin=*&format=json&action=query&list=search&srlimit=3&srprop=&srsearch=${encodeURIComponent(`"${q}"`)}`); return { n: j.query?.searchinfo?.totalhits || 0, hits: (j.query?.search || []).map((x) => ({ id: `w:${lang}:${x.pageid}`, title: x.title, url: `https://${lang}.wikipedia.org/?curid=${x.pageid}`, lib: 'wikipedia', page: x.pageid, lang })) }; },
    async text(f, h) { const j = await get(f, `https://${h.lang}.wikipedia.org/w/api.php?origin=*&format=json&action=query&prop=extracts&explaintext=1&pageids=${h.page}`); return j.query?.pages?.[h.page]?.extract || ''; } },
  openalex: { full: false, per: 45, async ask(f, q) { const j = await get(f, `https://api.openalex.org/works?per-page=3&select=id,title,doi,publication_year,authorships,best_oa_location,abstract_inverted_index&filter=default.search:${encodeURIComponent(`"${q.replace(/[,|:]/g, ' ')}"`)}`, 1); return { n: j.meta?.count || 0, hits: (j.results || []).map((x) => ({ id: x.id, title: x.title || x.id, year: x.publication_year, by: x.authorships?.[0]?.author?.display_name, url: x.best_oa_location?.landing_page_url || x.doi || x.id, lib: 'openalex', abstract: x.abstract_inverted_index })) }; },
    /** Does this very work hold one more phrase? Then the whole sentence came from there. */
    async holds(f, h, q) { const j = await get(f, `https://api.openalex.org/works?per-page=1&select=id&filter=openalex:${h.id.split('/').pop()},default.search:${encodeURIComponent(`"${q.replace(/[,|:]/g, ' ')}"`)}`, 1); return (j.meta?.count || 0) > 0; } },
  europepmc: { full: false, per: 120, langs: ['en'], async ask(f, q) { const j = await get(f, `https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=3&query=${encodeURIComponent(`"${q}"`)}`, 1); return { n: j.hitCount || 0, hits: (j.resultList?.result || []).map((x) => ({ id: `e:${x.id}`, title: x.title, year: +x.pubYear || undefined, by: x.authorString?.split(',')[0], url: `https://europepmc.org/article/${x.source}/${x.id}`, lib: 'europepmc' })) }; } },
};
const COMMON = 40; // a phrase that stands in more works than this is a common expression, not a borrowing

/** The check. on(progress) is called as it goes; stop() may end it early. Returns matches by word, sources and the three shares. */
export async function check(text, { fetch: f, libs = LIBS, lang = language(text), on = () => {}, stop = () => false, web = null, depth = 1, mine = [] } = {}) {
  const P = parts(text), all = words(text), ws = all.filter((x) => x.a < P.body), cjk = spaceless(text), min = cjk ? 14 : 7, freq = new Map(); for (const x of ws) freq.set(x.w, (freq.get(x.w) || 0) + 1);
  const hit = new Array(ws.length).fill(null), src = new Map(), asked = {}, failed = {}; const use = Object.entries(web ? { ...libs, web } : libs).filter(([, l]) => !l.langs || l.langs.includes(lang));
  const mark = (s, a, b) => { let n = 0; for (let i = a; i < b; i++) if (hit[i] === null) { hit[i] = s.id; n++; } if (n) src.set(s.id, { ...s, n: (src.get(s.id)?.n || 0) + n }); return n; };
  let j = 0; const sent = sentences(text.slice(0, P.body)).map((x) => { const from = j; while (j < ws.length && ws[j].a < x.b) j++; return { ...x, from, to: j }; }).filter((x) => x.to - x.from >= (cjk ? 14 : 7));
  // the longest sentences of every stretch of the paper first, so that a short check still covers all of it
  const order = []; const step = Math.max(1, Math.round(sent.length / 24)); for (let k = 0; k < step; k++) for (let i = 0; i < sent.length; i += step) { const g = sent.slice(i, i + step).sort((a, b) => (b.to - b.from) - (a.to - a.from)); if (g[k]) order.push(g[k]); }
  const total = order.length, at = {}; let done = 0, seen = 0; const text1 = async (lib, h) => { const t = await lib.text(f, h); return both(h, t); };
  const both = (h, t) => { const w = words(t); let n = 0; for (const [a, b] of overlap(ws, w, min)) { const m = mark(h, a, b); if (m) { const e = excerpt(ws.slice(a, b), w, t); if (e) (at[h.id] ||= []).push({ a: ws[a].a, b: ws[b - 1].b, ...e }); } n += m; } return n; };
  const one = async (x) => { let was = false; const p = phrase(ws.slice(x.from, x.to), freq, cjk ? 14 : 8); if (!p) return; const q = cjk ? text.slice(p[0].a, p.at(-1).b) : p.map((y) => y.w).join(' '), a = ws.indexOf(p[0]);
    await Promise.all(use.map(async ([k, lib]) => { if (hit.slice(a, a + p.length).every((y) => y !== null)) { was = true; return; } if ((failed[k] || 0) >= 4 || (asked[k] || 0) >= lib.per * depth) return; asked[k] = (asked[k] || 0) + 1;
      try { let r = await lib.ask(f, q, lang); was = true; if (!r.n && lib.full && !cjk && x.to - x.from >= 14 && asked[k] < lib.per * depth) { const p2 = phrase([ws.slice(x.from, a), ws.slice(a + p.length, x.to)].sort((m, n) => n.length - m.length)[0], freq); if (p2) { asked[k]++; r = await lib.ask(f, p2.map((y) => y.w).join(' '), lang); } } /* half of a long sentence may be the author's own */ if (!r.n || !r.hits.length) return; if (lib.full) { for (const h of r.hits.slice(0, 2)) if (!src.has(h.id)) await text1(lib, h); } else if (r.n <= COMMON) { const { abstract, ...h } = r.hits[0]; if (abstract && !src.has(h.id)) { const t = []; for (const [w, at] of Object.entries(abstract)) for (const i of at) t[i] = w; both(h, t.join(' ')); }
          const rest = [ws.slice(x.from, a), ws.slice(a + p.length, x.to)].sort((m, n) => n.length - m.length)[0]; mark(h, a, a + p.length); if (lib.holds && rest.length >= 6 && asked[k] < lib.per * depth) { asked[k]++; const p2 = phrase(rest, freq, 7); if (await lib.holds(f, h, p2.map((y) => y.w).join(' '))) mark(h, x.from, x.to); } } } catch { failed[k] = (failed[k] || 0) + 1; } })); if (was) seen++; };
  for (const m of mine) { const { text: t, ...h } = m; both({ lib: 'mine', ...h }, t); }
  const queue = [...order]; await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length && !stop()) { await one(queue.shift()); done++; on({ done, total, found: src.size }); } }));
  return result({ text, ws, hit, src, P, lang, asked, failed, checked: seen, total, at });
}
/** Shares of the checked text: borrowed without a reference, quoted or referenced, the author's own. */
export function result({ text, ws, hit, src, P, ...rest }) {
  const inside = (list, x) => list.some(([a, b]) => x.a >= a && x.b <= b); let own = 0, cite = 0, take = 0; const spans = [];
  ws.forEach((x, i) => { const n = x.b - x.a, ok = inside(P.quotes, x) || inside(P.cited, x), id = hit[i], kind = id ? (ok ? 'cited' : 'taken') : 'own'; if (kind === 'own') own += n; else if (kind === 'cited') cite += n; else take += n; if (id) { const l = spans.at(-1); if (l && l.id === id && l.kind === kind && l.i === i - 1) { l.b = x.b; l.i = i; l.n += n; l.w++; } else spans.push({ a: x.a, b: x.b, id, kind, i, n, w: 1 }); } });
  const sum = own + cite + take || 1, pc = (n) => Math.round(n / sum * 1000) / 10; const sources = [...src.values()].map((s) => ({ ...s, share: pc(ws.reduce((a, x, i) => a + (hit[i] === s.id ? x.b - x.a : 0), 0)) })).filter((s) => s.share > 0).sort((a, b) => b.share - a.share);
  const t = pc(take), c = pc(cite); return { ...rest, words: ws.length, size: sum, taken: t, cited: c, own: Math.round((100 - t - c) * 10) / 10, spans: spans.map(({ i, ...s }) => s), sources, refs: P.refs };
}
