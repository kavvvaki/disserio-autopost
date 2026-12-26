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
// Owner, 26.12.2026: as it comes from Adsterra. Every page, at once, with nothing of ours around it.
const src = html.match(/if\(c\.sb\)\((function\(h,k\)\{[\s\S]*\})\)\(c\.h,c\.sb\);/)[1];
const visit = () => { const store = {}, cookies = []; return () => { let n = 0; vm.runInNewContext(`(${src})('H','k1')`, { localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = v; } }, document: { set cookie(v) { cookies.push(v); }, createElement: () => ({ setAttribute() {} }), body: { appendChild: () => { n++; } } } }); return [n, cookies.length]; }; };
test('every page loads it once, right away', () => { const go = visit(); assert.deepEqual([go()[0], go()[0], go()[0]], [1, 1, 1]); });
test("the network's waiting cookies are cleaned once and then left alone", () => { const go = visit(); assert.equal(go()[1], 2); assert.equal(go()[1], 2); });
test('no timer, page counter or tap trigger of our own', () => { for (const x of ['setTimeout', 'setInterval', 'sessionStorage', 'touchstart', 'pointerdown', 'scroll']) assert.ok(!src.includes(x), x); });
