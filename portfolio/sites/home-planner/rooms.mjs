// Room-size page space: which sizes exist, their URLs, and localized slugs.
export const TYPES = ['bedroom', 'living-room', 'kids-room', 'home-office', 'dining-room', 'nursery', 'guest-room', 'studio'];

export function metricSizes() {
  const out = [];
  for (let w = 240; w <= 500; w += 20) for (let l = w; l <= 600; l += 20) out.push([w, l]);
  return out;
}
export function imperialSizes() {
  const out = [];
  for (let w = 8; w <= 16; w++) for (let l = w; l <= 20; l++) out.push([w, l]);
  return out;
}
export const FT = 30.48;
export const sizeSlug = (units, w, l) => (units === 'imperial' ? `${w}x${l}-ft` : `${w}x${l}-cm`);
export function parseSizeSlug(s) {
  const m = /^(\d{1,4})x(\d{1,4})-(cm|ft)$/.exec(s); if (!m) return null;
  return { units: m[3] === 'ft' ? 'imperial' : 'metric', w: +m[1], l: +m[2] };
}
export const key = (type, units, w, l) => `${type}|${units}|${w}x${l}`;
export const toCm = (units, v) => (units === 'imperial' ? Math.round(v * FT) : v);
export const unitsFor = (loc) => (loc === 'en' ? ['imperial', 'metric'] : ['metric']);

// Localized ASCII slugs for room types.
const latin = Object.fromEntries(TYPES.map((t) => [t, t === 'studio' ? 'studio-apartment' : t])); // languages without their own slugs use the English ones
export const TYPE_SLUGS = new Proxy({
  en: { bedroom: 'bedroom', 'living-room': 'living-room', 'kids-room': 'kids-room', 'home-office': 'home-office', 'dining-room': 'dining-room', nursery: 'nursery', 'guest-room': 'guest-room', studio: 'studio-apartment' },
  ru: { bedroom: 'spalnya', 'living-room': 'gostinaya', 'kids-room': 'detskaya', 'home-office': 'kabinet', 'dining-room': 'stolovaya', nursery: 'komnata-dlya-malysha', 'guest-room': 'gostevaya', studio: 'studiya' },
  uk: { bedroom: 'spalnia', 'living-room': 'vitalnia', 'kids-room': 'dytiacha', 'home-office': 'kabinet', 'dining-room': 'idalnia', nursery: 'kimnata-dlia-nemovliaty', 'guest-room': 'hostova', studio: 'studiia' },
  kk: { bedroom: 'zhatyn-bolme', 'living-room': 'qonaq-bolme', 'kids-room': 'balalar-bolmesi', 'home-office': 'kabinet', 'dining-room': 'as-bolmesi', nursery: 'naresteler-bolmesi', 'guest-room': 'qonaqtar-bolmesi', studio: 'studiya' },
  es: { bedroom: 'dormitorio', 'living-room': 'salon', 'kids-room': 'habitacion-infantil', 'home-office': 'despacho', 'dining-room': 'comedor', nursery: 'habitacion-bebe', 'guest-room': 'habitacion-invitados', studio: 'estudio' },
  de: { bedroom: 'schlafzimmer', 'living-room': 'wohnzimmer', 'kids-room': 'kinderzimmer', 'home-office': 'arbeitszimmer', 'dining-room': 'esszimmer', nursery: 'babyzimmer', 'guest-room': 'gaestezimmer', studio: 'einzimmerwohnung' },
  fr: { bedroom: 'chambre', 'living-room': 'salon', 'kids-room': 'chambre-enfant', 'home-office': 'bureau', 'dining-room': 'salle-a-manger', nursery: 'chambre-bebe', 'guest-room': 'chambre-amis', studio: 'studio' },
  pt: { bedroom: 'quarto', 'living-room': 'sala-de-estar', 'kids-room': 'quarto-infantil', 'home-office': 'escritorio', 'dining-room': 'sala-de-jantar', nursery: 'quarto-de-bebe', 'guest-room': 'quarto-de-hospedes', studio: 'estudio' },
  it: { bedroom: 'camera-da-letto', 'living-room': 'soggiorno', 'kids-room': 'cameretta', 'home-office': 'studio', 'dining-room': 'sala-da-pranzo', nursery: 'camera-neonato', 'guest-room': 'camera-ospiti', studio: 'monolocale' },
  nl: { bedroom: 'slaapkamer', 'living-room': 'woonkamer', 'kids-room': 'kinderkamer', 'home-office': 'thuiskantoor', 'dining-room': 'eetkamer', nursery: 'babykamer', 'guest-room': 'logeerkamer', studio: 'studio' },
  pl: { bedroom: 'sypialnia', 'living-room': 'salon', 'kids-room': 'pokoj-dzieciecy', 'home-office': 'gabinet', 'dining-room': 'jadalnia', nursery: 'pokoj-niemowlecy', 'guest-room': 'pokoj-goscinny', studio: 'kawalerka' },
  tr: { bedroom: 'yatak-odasi', 'living-room': 'oturma-odasi', 'kids-room': 'cocuk-odasi', 'home-office': 'calisma-odasi', 'dining-room': 'yemek-odasi', nursery: 'bebek-odasi', 'guest-room': 'misafir-odasi', studio: 'studyo-daire' },
  vi: { bedroom: 'phong-ngu', 'living-room': 'phong-khach', 'kids-room': 'phong-tre-em', 'home-office': 'phong-lam-viec', 'dining-room': 'phong-an', nursery: 'phong-em-be', 'guest-room': 'phong-khach-ngu', studio: 'can-ho-studio' },
  id: { bedroom: 'kamar-tidur', 'living-room': 'ruang-tamu', 'kids-room': 'kamar-anak', 'home-office': 'ruang-kerja', 'dining-room': 'ruang-makan', nursery: 'kamar-bayi', 'guest-room': 'kamar-tamu', studio: 'apartemen-studio' },
}, { get: (o, l) => o[l] || latin });
export const typeFromSlug = (loc, slug) => Object.entries(TYPE_SLUGS[loc] || {}).find(([, s]) => s === slug)?.[0] || null;

// Visitor country → candidate languages (first = default for that country).
export const COUNTRY_LANGS = {
  RU: ['ru'], BY: ['ru'], KG: ['ru'], TJ: ['ru'], UZ: ['ru'], AM: ['ru'], AZ: ['ru'], GE: ['ru'], MD: ['ru'], TM: ['ru'],
  KZ: ['kk', 'ru'], UA: ['uk', 'ru'],
  ES: ['es'], MX: ['es'], AR: ['es'], CO: ['es'], CL: ['es'], PE: ['es'], VE: ['es'], EC: ['es'], GT: ['es'], CU: ['es'], BO: ['es'], DO: ['es'], HN: ['es'], PY: ['es'], SV: ['es'], NI: ['es'], CR: ['es'], PA: ['es'], UY: ['es'], PR: ['es', 'en'],
  DE: ['de'], AT: ['de'], LI: ['de'], CH: ['de', 'fr', 'it'], LU: ['fr', 'de'],
  FR: ['fr'], MC: ['fr'], SN: ['fr'], CI: ['fr'], CM: ['fr'], ML: ['fr'], BF: ['fr'], NE: ['fr'], TG: ['fr'], BJ: ['fr'], MG: ['fr'], CD: ['fr'], HT: ['fr'], BE: ['nl', 'fr'], CA: ['en', 'fr'],
  PT: ['pt'], BR: ['pt'], AO: ['pt'], MZ: ['pt'], CV: ['pt'],
  IT: ['it'], SM: ['it'], VA: ['it'], NL: ['nl'], SR: ['nl'], PL: ['pl'], TR: ['tr'], VN: ['vi'], ID: ['id'],
};
