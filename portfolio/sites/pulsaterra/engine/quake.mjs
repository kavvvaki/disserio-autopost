/** Energy of the waves in joules, Gutenberg and Richter: log10 E = 1.5 M + 4.8. */
export const energy = (m) => 10 ** (1.5 * m + 4.8);
/** How many times stronger b is than a: energy and the swing on a seismogram. */
export const compare = (a, b) => ({ energy: 10 ** (1.5 * (b - a)), swing: 10 ** (b - a) });
export const tnt = (m) => energy(m) / 4.184e9;
export const layer = (d) => (d < 70 ? 0 : d < 300 ? 1 : 2);
/** USGS feed to short rows; anything without a place, a time or a size is left out. */
export function quakes(j) { const o = []; for (const f of j?.features || []) { const p = f.properties || {}, c = f.geometry?.coordinates || []; if (p.type !== 'earthquake' || !Number.isFinite(p.mag) || !Number.isFinite(p.time) || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) continue; o.push({ k: 'quake', id: String(f.id), m: Math.round(p.mag * 10) / 10, t: p.time, lo: c[0], la: c[1], d: Math.max(0, Math.round(c[2] || 0)), en: String(p.place || ''), sea: p.tsunami === 1, seen: p.status === 'reviewed', url: /^https:\/\/earthquake\.usgs\.gov\//.test(p.url) ? p.url : '' }); } return o.sort((a, b) => b.t - a.t); }
const KIND = { severeStorms: 'storm', volcanoes: 'volcano', seaLakeIce: 'ice' };
/** NASA EONET events that were updated within `days`. */
export function events(j, now, days = { storm: 5, volcano: 40, ice: 40 }) { const o = []; for (const e of j?.events || []) { const k = KIND[e.categories?.[0]?.id], g = (e.geometry || []).filter((x) => x.type === 'Point' && Number.isFinite(x.coordinates?.[0])), l = g.at(-1); if (!k || !l || e.closed) continue; const t = Date.parse(l.date); if (!(now - t < days[k] * 864e5)) continue; const u = (e.sources || []).map((s) => s.url).find((x) => /^https?:\/\//.test(x)) || ''; o.push({ k, id: String(e.id), t, lo: l.coordinates[0], la: l.coordinates[1], en: String(e.title || ''), v: l.magnitudeValue ?? null, unit: l.magnitudeUnit || '', way: g.map((x) => [x.coordinates[1], x.coordinates[0]]), url: u }); } return o; }
/** Warnings of the USGS volcano observatories; coordinates are kept in our own small table. */
export const ALERT = { GREEN: 0, YELLOW: 1, ORANGE: 2, RED: 3 };
export const volcanoes = (j, where) => (Array.isArray(j) ? j : []).filter((v) => where[v.vnum] && ALERT[v.color_code] > 0).map((v) => ({ k: 'volcano', id: `v${v.vnum}`, t: v.sent_unixtime * 1000, la: where[v.vnum][0], lo: where[v.vnum][1], en: String(v.volcano_name), v: ALERT[v.color_code], unit: 'usgs', way: [], url: /^https:\/\/volcanoes\.usgs\.gov\//.test(v.notice_url) ? v.notice_url : '' }));
export const day = (list, now, h = 24) => list.filter((q) => now - q.t < h * 36e5 && q.t <= now + 6e5);
export const stats = (list) => ({ n: list.length, top: list.reduce((a, b) => (!a || b.m > a.m ? b : a), null), deep: list.reduce((a, b) => (!a || b.d > a.d ? b : a), null) });
