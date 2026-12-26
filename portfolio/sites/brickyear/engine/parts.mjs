/** Continents: which countries belong to each, and the first look at it (longitude, latitude, zoom). */
export const PARTS = {
  eu: ['AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM UA VA XK', 13, 50, 3.4],
  as: ['AE AF AM AZ BD BH BN BT CC CN CX GE HK ID IL IN IO IQ IR JO JP KG KH KP KR KW KZ LA LB LK MM MN MO MV MY NP OM PH PK PS QA SA SG SY TH TJ TL TM TR TW UZ VN YE', 92, 32, 2.6],
  na: ['AG AI AW BB BL BM BQ BS BZ CA CR CU CW DM DO GD GL GP GT HN HT JM KN KY LC MF MQ MS MX NI PA PM PR SV SX TC TT US VC VG VI', -97, 40, 2.8],
  sa: ['AR BO BR CL CO EC FK GF GS GY PE PY SR UY VE', -60, -17, 2.7],
  af: ['AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW', 18, 4, 2.6],
  oc: ['AS AU CK FJ FM GU KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV UM VU WF WS', 142, -24, 2.9],
};
const OF = Object.fromEntries(Object.entries(PARTS).flatMap(([k, [l]]) => l.split(' ').map((c) => [c, k])));
export const part = (cc) => OF[cc] || '';
/** Plain letters of a name: "São Paulo" becomes "sao paulo". */
export const plain = (s) => s.toLowerCase().replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f'’ʻ`´.]/g, '').replace(/[-–,/()]+/g, ' ').replace(/\s+/g, ' ').trim();
/** Name of the file that holds a settlement: its first two letters. */
export const shard = (s) => { const p = plain(s).replace(/ /g, ''); return /^[a-z0-9]{2}/.test(p) ? p.slice(0, 2) : /^[a-z0-9]/.test(p) ? `${p[0]}_` : '__'; };
/** Settlements whose name begins with the query, the biggest first; an exact name goes before longer ones of the same size class. */
export const pick = (rows, q, n = 7) => { const p = plain(q); return rows.filter((r) => plain(r[0]).startsWith(p)).map((r) => [r, Math.log10((r[5] || 0) + 10) + (plain(r[0]) === p ? 1.2 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]); };
/** The same search over two lists: big cities under the reader's own names, and all settlements in Latin letters. One place is listed once, under the reader's name, with the Latin one kept in r[6]. */
export const both = (own, latin, q, n = 7) => { const at = (r) => `${r[3]},${r[4]}`, p = plain(q), names = new Map(own.map((r) => [at(r), r])), rows = new Map(); for (const r of [...pick(own, q, n), ...pick(latin, q, n)]) if (!rows.has(at(r))) rows.set(at(r), names.get(at(r)) || r); return [...rows.values()].map((r) => [r, Math.log10((r[5] || 0) + 10) + ([r[0], r[6] || ''].some((x) => plain(x) === p) ? 1.2 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]); };
