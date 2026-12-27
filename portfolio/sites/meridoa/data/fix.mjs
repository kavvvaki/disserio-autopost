// Corrections to the Wikidata facts, found on 27.12.2026 by comparing every country with a second source:
// languages, currencies and driving side with the world-countries package, sockets and emergency numbers with the Wikipedia tables.
// Sockets keep only the types that both sources name. The weekly refresh rewrites facts.json, so the corrections live here.
import { PLUG } from '../engine/gear.mjs';
const NOT = { IL: 'D, M', CN: 'C', TH: 'F', AE: 'CD', VN: 'G', MC: 'DF', UZ: 'I', ET: 'DJ', OM: 'C', MG: 'DJK' }; // socket types to drop
const SOS = { OM: ['9999'], UZ: ['112', '103'], ZA: ['112', '10111', '10177'], GH: ['112', '191', '192', '193'] };
const EN = 'Q1860', ES = 'Q1321', DE = 'Q188', FR = 'Q150', EUR = 'Q4916';
const LANG = { US: [EN, ES], UY: [ES], AT: [DE], EC: [ES], MX: [ES] }, CUR = { FR: [EUR], NL: [EUR] };
// Places with their own money, sockets, phone code and travel advice, which the city list keeps under a larger state.
export const OWNLAND = { HK: 'Q8646', MO: 'Q14773', PR: 'Q1183' };
const L11 = ['en', 'ru', 'es', 'de', 'fr', 'it', 'pt', 'tr', 'pl', 'uk', 'kk'], intl = (type, code) => ({ n: Object.fromEntries(L11.map((l) => [l, new Intl.DisplayNames([l], { type }).of(code)])) });
const EXTRA = {
  Q8646: { a2: 'HK', a3: 'HKG', n: { en: 'Hong Kong' }, lang: ['L:yue', 'L:en'], cur: ['M:HKD'], left: true, plug: ['Q1528507'], sos: ['999'], tel: '+852' },
  Q14773: { a2: 'MO', a3: 'MAC', n: { en: 'Macao' }, lang: ['L:yue', 'L:pt'], cur: ['M:MOP'], left: true, plug: ['Q1528507'], sos: ['999'], tel: '+853' },
  Q766: { a2: 'JM', a3: 'JAM', n: { en: 'Jamaica' }, lang: ['L:en'], cur: ['M:JMD'], left: true, plug: ['Q24288454', 'Q24288456'], sos: ['119', '110'], tel: '+1' },
  Q25279: { a2: 'CW', a3: 'CUW', n: { en: 'Curaçao' }, lang: ['L:pap', 'L:nl', 'L:en'], cur: ['M:XCG'], left: false, plug: ['Q24288454', 'Q24288456', 'Q1123613'], sos: ['911', '912'], tel: '+599' },
  Q30971: { a2: 'PF', a3: 'PYF', n: { en: 'French Polynesia' }, lang: ['L:fr'], cur: ['M:XPF'], left: false, plug: ['Q24288454', 'Q24288456', 'Q1378312', 'Q2335536', 'Q1123613'], sos: ['112', '15', '17', '18'], tel: '+689' },
  Q1183: { a2: 'PR', a3: 'PRI', n: { en: 'Puerto Rico' }, lang: ['L:es', 'L:en'], cur: ['M:USD'], left: false, plug: ['Q24288454', 'Q24288456'], sos: ['911'], tel: '+1' },
};
export function fixFacts(F) {
  for (const [q, f] of Object.entries(EXTRA)) { for (const k of [...f.lang, ...f.cur, ...f.sos]) F.words[k] ||= k[1] === ':' ? intl(k[0] === 'L' ? 'language' : 'currency', k.slice(2)) : { n: { en: k } }; F.land[q] = { ...F.land[q], ...f, price: F.price?.[f.a3] }; }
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
