// The large pop-up window (behaviour in a real browser: node tools/pop-check.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { adxBlock, POP } from '../tools/adx.mjs';
const keys = { native: '', b300: 'k2', b728: '', b320: '', social: 'k1' }, html = adxBlock(keys, 'en');
test('the page script is valid', () => { for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>\s*$/g)) new vm.Script(m[1]); });
test('on every page open and refresh: no pause between pages', () => { assert.equal(POP.minutes, 0); assert.equal(POP.pages, 0); assert.ok(POP.perDay >= 100); });
test('no cross and no button on the window', () => { assert.ok(html.includes('data-adx-sheet')); for (const x of ["createElement('button')", '\u00d7', '\\u00d7']) assert.ok(!html.includes(x), x); });
test('at the bottom; the Social Bar key is passed only where the site has one', () => { assert.ok(html.includes('bottom:max(12px')); const k = (a) => JSON.parse(adxBlock(a, 'en').match(/data-adx='([^']*)'/)[1]).k; assert.equal(k(keys), 'k1'); assert.equal(k({ native: 'n', pop: 'p' }), null); });
test('sites without the pop-up key are untouched', () => { assert.equal(JSON.parse(adxBlock({ ...keys, social: undefined }, 'en').match(/data-adx='([^']*)'/)[1]).sb, null); });
