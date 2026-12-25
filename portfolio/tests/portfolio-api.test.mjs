// Faunary and Roomtrace are plain files; the only code left is /api/* (worker/api.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../worker/api.js';
const read = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n'));
const post = (path, body, env = {}, host = 'faunary.disserio.com') => worker.fetch(new Request(`https://${host}${path}`, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }), env);
const db = (recent = 0) => { const rows = []; return { rows, prepare: (q) => ({ bind: (...a) => ({ first: async () => ({ n: recent }), run: async () => { rows.push([q, a]); } }) }) }; };

test('page views never reach this Worker', () => {
  for (const r of read('wrangler.jsonc').routes) assert.match(r.pattern, /\/api\/\*$/);
  assert.equal(read('wrangler.jsonc').assets, undefined);
  for (const s of ['faunary', 'planner']) assert.equal(read(`deploy/${s}/wrangler.jsonc`).main, undefined);
});
test('a message is saved and only then confirmed', async () => {
  const DB = db(); const r = await post('/api/contact', { email: 'a@b.co', message: 'hello', locale: 'ru' }, { DB });
  assert.deepEqual([r.status, await r.json()], [200, { ok: true }]); assert.equal(DB.rows.length, 1); assert.equal(DB.rows[0][1][0], 'animal-atlas');
  assert.equal((await post('/api/contact', { email: 'a@b.co', message: 'hello' }, {})).status, 503, 'no storage: never say it was sent');
});
test('bad input, bots and floods', async () => {
  const DB = db(); assert.equal((await post('/api/contact', { email: 'nope', message: 'hello' }, { DB })).status, 400); assert.equal((await post('/api/contact', '{', { DB })).status, 400); assert.equal((await post('/api/contact', 'null', { DB })).status, 400);
  assert.equal((await post('/api/contact', { website: 'x', email: 'a@b.co', message: 'hello' }, { DB })).status, 200); assert.equal(DB.rows.length, 0);
  assert.equal((await post('/api/contact', { email: 'a@b.co', message: 'hello' }, { DB: db(5) })).status, 429);
  assert.equal((await post('/api/other', {}, { DB })).status, 404); assert.equal((await post('/api/contact', {}, { DB }, 'other.example')).status, 404);
  assert.equal((await worker.fetch(new Request('https://planner.disserio.com/api/contact'), { DB })).status, 405);
});
test('shards: every prefix once, folder form', async () => {
  for (const s of ['animal-atlas', 'home-planner']) { const c = (await import(`../sites/${s}/site.config.mjs`)).default; const p = c.shards.flatMap((x) => x.prefixes); assert.equal(new Set(p).size, p.length); for (const x of p) assert.match(x, /^\/[a-z]{2}\/([a-z]+\/)?$/); assert.equal(new Set(c.shards.map((x) => x.worker)).size, c.shards.length); }
});
