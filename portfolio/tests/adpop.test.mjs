// The pop-up is Adsterra's own Social Bar and nothing else (behaviour in a real browser: node tools/pop-check.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { adxBlock } from '../tools/adx.mjs';
const keys = { native: '', b300: 'k2', b728: '', b320: '', social: 'k1' }, html = adxBlock(keys, 'en'), sb = (a) => JSON.parse(adxBlock(a, 'en').match(/data-adx='([^']*)'/)[1]).sb;
test('the page script is valid', () => { const m = [...html.matchAll(/<script>([\s\S]*)<\/script>\s*$/g)]; assert.equal(m.length, 1); new vm.Script(m[0][1]); });
test('the code from the panel, with the key of the site', () => { assert.ok(html.includes("'/14/'+k") && html.includes("'data-cfasync','false'")); assert.equal(sb(keys), 'k1'); assert.equal(sb({ ...keys, social: undefined }), null); });
test('no window, button or cover of our own', () => { for (const x of ['data-adx-sheet', "createElement('button')", '\\u00d7', 'position:fixed']) assert.ok(!html.includes(x), x); });
test("the network's cap is not reset", () => { for (const x of ["sb_count_'+k+'='+", "'sb_main_'+k+'='+"]) assert.ok(!html.includes(x), x); });
// Which pages: a small stand-in browser walks through a visit and counts the loads of the Adsterra script.
const src = html.match(/if\(c\.sb\)\((function\(h,k\)\{[\s\S]*\})\)\(c\.h,c\.sb\);/)[1];
const visit = () => { const store = {}; return (pathname, type = 'navigate') => { let n = 0; vm.runInNewContext(`(${src})('H','k1')`, { location: { pathname }, performance: { getEntriesByType: () => [{ type }] }, sessionStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } }, document: { cookie: '', createElement: () => ({ setAttribute() {} }), body: { appendChild: () => { n++; } } }, setInterval: () => 0, clearInterval() {}, setTimeout: (f) => f(), addEventListener() {} }); return n; }; };
test('home page: on every open and refresh, in every language', () => { const go = visit(); for (const p of ['/', '/ru/', '/ru/', '/pt/', '/zh-Hant/', '/index.html']) assert.equal(go(p), 1, p); assert.equal(go('/ru/', 'reload'), 1); });
test('other pages: every third, a refresh always', () => { const go = visit(); go('/ru/'); assert.deepEqual([1, 2, 3, 4, 5, 6].map((i) => go(`/ru/p${i}/`)), [0, 0, 1, 0, 0, 1]); assert.equal(go('/ru/p7/'), 0); assert.equal(go('/ru/p7/', 'reload'), 1); });
test('the first page of a visit shows it, whatever the page', () => assert.equal(visit()('/en/animals/lion/'), 1));
test('a tap on the page never brings the ad up', () => { for (const x of ['touchstart', 'pointerdown', 'mousedown', "'click'"]) assert.ok(!src.includes(x), x); });
