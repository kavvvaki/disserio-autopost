// Every built page has a title and a description that fit into search results, structured data and, on the privacy page, what happens to payment data.
import test from 'node:test';
import assert from 'node:assert/strict';
import cfg from '../sites/mechanica/site.config.mjs';
import * as R from '../tools/fit.mjs';
import { PAY_DATA, KASPI_DATA } from '../sites/mechanica/pay/privacy.mjs';

test('long titles and descriptions are shortened cleanly', () => {
  assert.equal(R.fitTitle('Short | Mechanica', 'Mechanica'), 'Short | Mechanica'); assert.equal(R.fitTitle(`${'x'.repeat(60)} | Mechanica`, 'Mechanica'), 'x'.repeat(60));
  const a = `${'word '.repeat(20).trim()}. ${'next '.repeat(30).trim()}.`; assert.equal(R.fitText(a), `${'word '.repeat(20).trim()}.`); const b = R.fitText('word, '.repeat(60)); assert.ok(b.length <= 166 && b.endsWith('word…')); assert.equal(R.fitText('ok'), 'ok');
});
test('payment data is explained in all 40 languages', () => {
  assert.equal(Object.keys(PAY_DATA).length, 40); for (const l of cfg.locales) assert.ok(PAY_DATA[l]?.includes('Paddle'), l); for (const l in PAY_DATA) if (l !== 'en') assert.notEqual(PAY_DATA[l], PAY_DATA.en, l); assert.deepEqual(Object.keys(KASPI_DATA), ['ru', 'kk']);
});
