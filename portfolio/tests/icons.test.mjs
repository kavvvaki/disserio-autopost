// Every site has its own icon (owner, 25.12.2026), in the formats Google, Bing, Yandex and phones ask for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
const sites = new URL('../sites/', import.meta.url), units = new URL('../../DISSERIO/BRAND/units/', import.meta.url), h = (f) => createHash('sha1').update(readFileSync(f)).digest('hex');
const ids = readdirSync(sites).filter((d) => existsSync(new URL(`${d}/site.config.mjs`, sites)));
const reg = JSON.parse(readFileSync(new URL('../../ecosystem/units.json', import.meta.url))).filter((u) => u.state === 'live' && u.id !== 'portal').map((u) => u.id.replace('tools-', ''));
const files = [...ids.map((i) => ['svg', 'ico', 'png'].map((x) => new URL(`${i}/brand/${{ svg: 'favicon.svg', ico: 'favicon.ico', png: 'apple-touch-icon.png' }[x]}`, sites))), ...reg.map((i) => [`${i}.svg`, `${i}.ico`, `${i}-180.png`].map((f) => new URL(f, units)))];
test('svg, ico and phone icon exist for every site', () => { for (const set of files) for (const f of set) assert.ok(existsSync(f), `${f.pathname} is missing: put brand/favicon.svg in place and run python3 DISSERIO/BRAND/make_unit_icons.py`); });
test('no two sites share an icon', () => { for (const k of [0, 1, 2]) { const seen = {}; for (const set of files) { const x = h(set[k]); assert.equal(seen[x], undefined, `${set[k].pathname} = ${seen[x]}`); seen[x] = set[k].pathname; } } });
test('the ico holds 16, 32 and 48 px', () => { for (const set of files) { const b = readFileSync(set[1]), n = b.readUInt16LE(4), s = [...Array(n)].map((_, i) => b[6 + i * 16]); for (const w of [16, 32, 48]) assert.ok(s.includes(w), `${set[1].pathname}: ${s}`); } });
test('the root page names the icon: Google reads it there', () => { const s = readFileSync(new URL('../tools/static/export.mjs', import.meta.url), 'utf8'); assert.match(s, /write\('index\.html'.*\$\{ICONS\}/); });
