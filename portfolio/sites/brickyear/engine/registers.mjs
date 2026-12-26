import { rd } from './geo.mjs';
/** National registers that answer a browser directly. NL: BAG, Kadaster (public domain). FR: BD TOPO, IGN (Licence Ouverte 2.0), years matched with the tax files. */
export const REGISTER = {
  nl: { name: 'BAG, Kadaster', link: 'https://bagviewer.kadaster.nl/', in: (x, y) => x > 3.3 && x < 7.25 && y > 50.74 && y < 53.6,
    url: (x, y, d, i) => { const [a, b] = rd(y, x), r = Math.round; return `https://service.pdok.nl/kadaster/bag/wfs/v2_0?service=WFS&version=2.0.0&request=GetFeature&typeNames=bag:pand&outputFormat=application/json&srsName=EPSG:4326&count=1000&startIndex=${i}&bbox=${r(a - d)},${r(b - d)},${r(a + d)},${r(b + d)}`; },
    read: (p) => ({ id: p.identificatie, y: +p.bouwjaar, h: 0, ok: !/niet|gesloopt|vergund/i.test(p.status || '') }) },
  fr: { name: 'BD TOPO, IGN', link: 'https://geoservices.ign.fr/bdtopo', in: (x, y) => x > -5.2 && x < 9.6 && y > 41.3 && y < 51.1,
    url: (x, y, d, i) => { const a = d / 111320, b = a / Math.cos(y / 57.2958), f = (n) => n.toFixed(5); return `https://data.geopf.fr/wfs/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=BDTOPO_V3:batiment&outputFormat=application/json&srsName=EPSG:4326&count=1000&startIndex=${i}&propertyName=cleabs,date_d_apparition,hauteur,nombre_d_etages,appariement_fichiers_fonciers,etat_de_l_objet,geometrie&bbox=${f(y - a)},${f(x - b)},${f(y + a)},${f(x + b)},urn:ogc:def:crs:EPSG::4326`; },
    // the year counts only where the building is safely matched with the tax files; in other rows it may be the year of a photograph
    read: (p) => ({ id: p.cleabs, y: /^[AB]/.test(p.appariement_fichiers_fonciers || '') ? +(p.date_d_apparition || '').slice(0, 4) : 0, h: +p.hauteur || 0, fl: p.nombre_d_etages, ok: !/projet|construction|ruine/i.test(p.etat_de_l_objet || '') }) },
};
export const registerAt = (x, y) => Object.keys(REGISTER).find((k) => REGISTER[k].in(x, y)) || '';
/** Rows of a register in the shape of our map features. */
export function toFeatures(key, list, now = 2026) {
  const o = [], seen = new Set(); for (const f of list) { const p = REGISTER[key].read(f.properties || {}), g = f.geometry, ring = g?.type === 'Polygon' ? g.coordinates[0] : g?.type === 'MultiPolygon' ? g.coordinates.map((c) => c[0]).sort((a, b) => b.length - a.length)[0] : null; if (!p.ok || !ring || ring.length < 4 || seen.has(p.id)) continue; seen.add(p.id); const good = p.y > 1005 && p.y <= now + 1;
    o.push({ type: 'Feature', properties: { id: `${key}/${p.id}`, reg: key, y: good ? p.y : 0, a: good ? p.y : 0, b: good ? p.y : 0, k: good ? 0 : 2, h: p.h || 0, hs: p.h ? 1 : 0, n: '' }, geometry: { type: 'Polygon', coordinates: [ring.map((q) => [q[0], q[1]])] }, tags: p.fl ? { 'building:levels': String(p.fl) } : {} }); } return o;
}
/** Year of a Wikidata date: [from, to, kind], or null. Precision 9 is a year, 8 a decade, 7 a century. */
export function inception(v) { const y = +/^\+?(\d{4})/.exec(v?.time || '')?.[1]; if (!y) return null; if (v.precision >= 9) return [y, y, 0]; if (v.precision === 8) { const d = Math.floor(y / 10) * 10; return [d, d + 9, 1]; } if (v.precision === 7) { const c = Math.ceil(y / 100) * 100; return [c - 99, c, 1]; } return null; }
