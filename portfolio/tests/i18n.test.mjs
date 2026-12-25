import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { CATALOG } from '../sites/home-planner/app/catalog.js';
import { TYPES, TYPE_SLUGS } from '../sites/home-planner/rooms.mjs';

const dir = new URL('../sites/home-planner/i18n/', import.meta.url);
const locs = readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4));
const en = (await import(new URL('en.mjs', dir))).default;
const paths = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) && !(p.endsWith('issues')) ? paths(v, `${p}${k}.`) : [`${p}${k}`]));
const enPaths = paths(en).filter((p) => !p.startsWith('ui.issues.'));
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);

test('at least the first 14 locales are present', () => assert.ok(locs.length >= 14));
for (const loc of locs) {
  test(`locale ${loc} complete`, async () => {
    const L = (await import(new URL(`${loc}.mjs`, dir))).default;
    const missing = enPaths.filter((p) => get(L, p) == null);
    assert.deepEqual(missing, [], `${loc} missing`);
    for (const c of CATALOG) assert.ok(L.items[c.id], `${loc} item ${c.id}`);
    for (const t of TYPES) { assert.ok(TYPE_SLUGS[loc][t], `${loc} slug ${t}`); assert.equal(L.rooms.tips[t].length, 3); }
    assert.ok(L.ui.issues.other);
    for (const [k, v] of Object.entries(L.guides)) for (const r of v.rows) assert.equal(r.length, v.cols.length, `${loc} ${k} row`);
    const slugs = Object.values(TYPE_SLUGS[loc]); assert.equal(new Set(slugs).size, slugs.length, `${loc} unique slugs`);
    for (const s of slugs) assert.match(s, /^[a-z0-9-]+$/);
  });
}
