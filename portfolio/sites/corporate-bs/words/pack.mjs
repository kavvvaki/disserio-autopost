// The phrasebook and the generators of one language in one object (what translators get), and the way back into the data files.
import { PHRASES, CATS } from '../phrases.mjs';
import { BUZZ, REPLIES, TONES, BINGO, KPI, REVIEW, CRISES, INTERVIEW } from '../tools.mjs';
const both = (l) => ({
  cats: Object.fromEntries(Object.entries(CATS).map(([k, v]) => [k, v[l]])), phrases: Object.fromEntries(PHRASES.map((p) => [p.slug, p[l]])), tones: TONES[l],
  replies: Object.fromEntries(REPLIES[l].map((r) => [r.k, { t: r.t, a: r.a }])), interview: INTERVIEW[l],
});
// Russian lists of buzzwords, bingo, KPI, reviews and crises are written for Russian offices, not translated: they are no reference for a translator.
const own = () => ({ buzz: Object.fromEntries(BUZZ.en.map(([w, n, m]) => [w.replace(/\W+/g, '_'), [w, n, m]])), bingo: BINGO.en, kpi: KPI.en, review: REVIEW.en, crises: CRISES.en });
export const pack = (l) => (l === 'en' ? { ...both(l), ...own() } : both(l));
export function addPack(l, w) {
  for (const k in CATS) CATS[k][l] = w.cats[k]; for (const p of PHRASES) p[l] = w.phrases[p.slug]; TONES[l] = w.tones; REPLIES[l] = REPLIES.en.map((r) => ({ k: r.k, ...w.replies[r.k] })); INTERVIEW[l] = w.interview;
  BUZZ[l] = Object.values(w.buzz); BINGO[l] = w.bingo; KPI[l] = w.kpi; REVIEW[l] = w.review; CRISES[l] = w.crises;
}
