// Corrections to the Wikidata facts, found on 27.12.2026 by comparing every country with a second source:
// languages, currencies and driving side with the world-countries package, sockets and emergency numbers with the Wikipedia tables.
// Sockets keep only the types that both sources name. The weekly refresh rewrites facts.json, so the corrections live here.
import { PLUG } from '../engine/gear.mjs';
const NOT = { IL: 'D, M', CN: 'C', TH: 'F', AE: 'CD', VN: 'G', MC: 'DF', UZ: 'I', ET: 'DJ', OM: 'C', MG: 'DJK' }; // socket types to drop
const SOS = { OM: ['9999'], UZ: ['112', '103'], ZA: ['112', '10111', '10177'], GH: ['112', '191', '192', '193'] };
const EN = 'Q1860', ES = 'Q1321', DE = 'Q188', FR = 'Q150', EUR = 'Q4916';
const LANG = { US: [EN, ES], UY: [ES], AT: [DE], EC: [ES], MX: [ES] }, CUR = { FR: [EUR], NL: [EUR] };
export function fixFacts(F) {
  const W = F.words, en = (q) => W[q]?.n?.en || '';
  for (const f of Object.values(F.land)) {
    const no = NOT[f.a2]; if (no) f.plug = f.plug.filter((q) => (no.includes(',') ? PLUG[q] !== no : !(PLUG[q]?.length === 1 && no.includes(PLUG[q]))));
    f.lang = LANG[f.a2] || (f.lang || []).filter((q) => !/sign language/i.test(en(q))); f.cur = CUR[f.a2] || f.cur;
    // An emergency number is digits in every language, never "European emergency number 112".
    f.sos = [...new Set(SOS[f.a2] || (f.sos || []).map((q) => (en(q).match(/\d{2,5}/) || [''])[0]).filter(Boolean))].map((n) => { W[`N${n}`] = { n: { en: n } }; return `N${n}`; });
  }
  for (const w of Object.values(W)) if (w.n?.en === 'bir') w.n.en = 'birr';
  return F;
}
