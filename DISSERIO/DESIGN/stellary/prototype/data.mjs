// Builds the prototype's data file from the site's own catalogues (HYG stars, constellations, Messier).
import SKY from '../../../../portfolio/sites/space-atlas/data/sky.json' with { type: 'json' };
import CHART from '../../../../portfolio/sites/space-atlas/data/chart.json' with { type: 'json' };
import { writeFileSync } from 'node:fs';
const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const out = {
  field: CHART.field.filter((f) => f[2] <= 6).map((f) => f.map((v) => r(v, 3))),
  stars: SKY.stars.slice(0, 300).map((s) => [s.slug, s.n.ru || s.n.en || s.en || s.desig, r(s.ra), r(s.dec), s.mag, s.dist ? r(s.dist * 3.26156, 1) : null, s.ci, s.con]),
  cons: SKY.cons.map((c) => ({ ab: c.ab, slug: c.slug, n: c.n.ru, la: c.la, ra: r(c.ra), dec: r(c.dec), lines: c.lines.map((l) => l.map(([a, d]) => [r(a, 2), r(d, 2)])), b: c.brightest })),
  mes: SKY.messier.map((m) => [m.m, m.n.ru || m.n.en || '', m.type, r(m.ra), r(m.dec), m.ly, m.mag]),
};
writeFileSync(new URL('./data.json', import.meta.url), JSON.stringify(out));
console.log('stars', out.stars.length, 'field', out.field.length, 'cons', out.cons.length, 'mes', out.mes.length, (JSON.stringify(out).length / 1024).toFixed(0) + ' KB');
