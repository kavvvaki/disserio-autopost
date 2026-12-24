// Machine translation can give two different things one name. Buttons and quiz answers must stay distinct in every language.
import test from 'node:test'; import assert from 'node:assert/strict';
import cfg from '../sites/mechanica/site.config.mjs'; import { flat } from '../tools/mechanica/texts.mjs';
const load = async (l) => flat((await import(`../sites/mechanica/i18n/${l}.mjs`)).default), en = await load('en');
for (const l of cfg.locales) test(`names and texts: ${l}`, async () => {
  const d = await load(l);
  const distinct = (keys) => { const seen = {}; for (const k of keys) { const v = d[k].toLowerCase(); assert.ok(!(v in seen), `${l}: ${k} and ${seen[v]} are both "${d[k]}"`); seen[v] = k; } };
  const mech = ['eng', 'planetary', 'diff', 'brake', 'pump', 'motor']; distinct(mech.map((m) => `${m}.short`)); distinct(mech.map((m) => `${m}.name`));
  for (const m of mech) distinct(Object.keys(en).filter((k) => new RegExp(`^${m}\\.parts\\.\\w+\\.0$`).test(k)));
});
