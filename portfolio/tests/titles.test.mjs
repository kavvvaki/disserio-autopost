import test from 'node:test'; import assert from 'node:assert/strict'; import { fitTitle } from '../tools/words.mjs';
test('titles for search results: short, whole words, numbers intact', () => {
  assert.equal(fitTitle('Mycora — field guide'), 'Mycora — field guide');
  assert.equal(fitTitle('Fly Agaric (Amanita muscaria): photos, edibility and lookalikes, spore print'), 'Fly Agaric (Amanita muscaria): photos, edibility and lookalikes'.length <= 62 ? 'Fly Agaric (Amanita muscaria): photos, edibility and lookalikes' : 'Fly Agaric (Amanita muscaria): photos');
  assert.equal(fitTitle('Neofavolus americanus (Neofavolus americanus): photos, spore print'), 'Neofavolus americanus: photos, spore print');
  assert.equal(fitTitle('New family car: how many can you buy with $1,000,000? — Spend It All'), 'New family car: how many can you buy with $1,000,000?');
  assert.ok(!/\$1$/.test(fitTitle('Online course you will really finish: how many can you buy with $1,000,000? — Spend It All')));
});
