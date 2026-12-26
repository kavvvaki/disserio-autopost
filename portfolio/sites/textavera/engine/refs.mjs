// Textavera: is every source in the list real? Crossref and OpenAlex are asked for each entry; texts written by AI often name works that do not exist.
import { words, parts } from './text.mjs';
export function entries(text) { const P = parts(text); return P.refs < 0 ? [] : split(text.slice(P.refs).split('\n').slice(1)); }
/** Lines of a list into its entries: a long entry may take several lines when the list is numbered. */
export function split(raw) { const lines = raw.map((x) => x.trim()).filter(Boolean), out = []; const num = lines.filter((x) => /^\[?\d{1,3}[\].)]/.test(x)).length > lines.length * .4;
  for (const l of lines) { if (/^(?:приложени|appendix|қосымша|anhang|annexe)/i.test(l)) break; if (num && !/^\[?\d{1,3}[\].)]/.test(l) && out.length) out[out.length - 1] += ` ${l}`; else out.push(l); } return out.map((x) => x.replace(/^\[?\d{1,3}[\].)]\s*/, '')).filter((x) => x.length > 20).slice(0, 200); }
const set = (s) => new Set(words(s).map((x) => x.w).filter((w) => w.length > 3)); export const alike = (title, entry) => { const t = set(title), e = set(entry); if (t.size < 2) return 0; let n = 0; for (const w of t) if (e.has(w)) n++; return n / t.size; };
/** real: found and the year agrees; year: found, another year; law: laws, standards and web pages that no library lists; none: nothing alike. */
export async function verify(entry, f) {
  const doi = entry.match(/10\.\d{4,9}\/[^\s"<>]+/)?.[0].replace(/[.,;)]+$/, ''), year = +(entry.match(/\b(19|20)\d\d\b/g) || []).at(-1) || 0; const ok = (x) => { const t = [x.title].flat()[0] || '', y = x.year; return { state: year && y && Math.abs(year - y) > 1 ? 'year' : 'real', title: t, year: y, url: x.url }; };
  if (doi) try { const r = await f(`https://api.crossref.org/works/${encodeURIComponent(doi)}`); if (r.status === 404) return { state: 'none', doi, badDoi: true }; if (r.ok) { const m = (await r.json()).message, t = m.title?.[0] || ''; if (alike(t, entry) >= .5) return ok({ title: t, year: m.issued?.['date-parts']?.[0]?.[0], url: `https://doi.org/${doi}` }); return { state: 'other', title: t, url: `https://doi.org/${doi}` }; } } catch { /* the search below */ }
  if (/(?<!\p{L})(?:закон|кодекс|постановлени|приказ|гост|снип|конституци|заңы|act of|directive|iso \d)/iu.test(entry)) return { state: 'law' };
  let down = 0; const q = entry.replace(/https?:\S+|\/\/.*|(?<!\p{L})(?:с|pp?|vol|no|№|т)\.\s*\d.*$/giu, ' ').slice(0, 220);
  try { const r = await f(`https://api.crossref.org/works?rows=3&select=title,issued,URL&query.bibliographic=${encodeURIComponent(q)}`); if (r.ok) for (const m of (await r.json()).message.items) if (alike(m.title?.[0] || '', entry) >= .8) return ok({ title: m.title[0], year: m.issued?.['date-parts']?.[0]?.[0], url: m.URL }); if (!r.ok) down++; } catch { down++; }
  try { const r = await f(`https://api.openalex.org/works?per-page=3&select=id,title,publication_year,doi&search=${encodeURIComponent(q.replace(/[^\p{L}\p{N} ]/gu, ' ').slice(0, 160))}`); if (r.ok) for (const m of (await r.json()).results) if (alike(m.title || '', entry) >= .8) return ok({ title: m.title, year: m.publication_year, url: m.doi || m.id }); if (!r.ok) down++; } catch { down++; }
  if (down === 2) return { state: 'busy' }; return /https?:|www\.|электронный ресурс|url:/i.test(entry) ? { state: 'web' } : { state: 'none' };
}
