// The language panel (tools/lang.js) stands on every page of every export and is a plain valid script.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { langPanel } from '../tools/locale.mjs';
const js = readFileSync(new URL('../tools/lang.js', import.meta.url), 'utf8');
test('valid script, one small file', () => { assert.doesNotThrow(() => new Function(js)); assert.ok(js.length < 12000); assert.match(langPanel, /^<script src="\/lang\.js\?[0-9a-f]{8}" defer><\/script>$/); });
test('both exporters put it on the page and copy the file', () => { for (const f of ['export.mjs', 'export-atlas.mjs']) { const s = readFileSync(new URL(`../tools/static/${f}`, import.meta.url), 'utf8'); assert.ok(s.includes('${langPanel}') && s.includes("'tools/lang.js'"), f); } });
test('text and panel colours always differ: white on dark, near-black on light', () => { assert.ok(js.includes("dark ? '#fff' : '#12151b'")); });
