// Secret match on the server: each partner's answers stay here; each side only ever gets the shared wishes.
// `db` is a tiny key-value store (a Durable Object in production, a Map in tests). Rooms live 30 days.
import { WISHES, deckOf, wishMatch, unpackAnswers } from '../engine/tests.mjs';
import { readKey } from '../pay/key.mjs';

const DAY = 864e5, TTL = 30 * DAY;
const ROOM = /^[a-z0-9]{12}$/, TOK = /^[a-z0-9]{20}$/;
const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
const clean = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 40);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
// Keep only answers to wishes this person was actually shown (free set unless they hold a paid key).
const sanitize = (packed, deck, full) => { const a = unpackAnswers(String(packed || '').slice(0, WISHES), WISHES); const ok = new Set(deckOf(deck, full)); return a.map((v, i) => (ok.has(i) && (v === 0 || v === 1 || v === 2) ? v : null)); };
const isFull = async (key, pub) => !!(key && pub && await readKey(key, pub));

export async function handleMatch(req, db, { publicKey = null, now = Date.now() } = {}) {
  const u = new URL(req.url); const parts = u.pathname.replace(/^\/api\/match\/?/, '').split('/').filter(Boolean);
  if (req.method === 'POST' && parts.length === 0) {
    const b = await req.json().catch(() => null); if (!b) return json({ error: 'body' }, 400);
    const deck = b.deck === 'intimacy' ? 'intimacy' : 'all'; const full = await isFull(b.key, publicKey);
    const a = sanitize(b.answers, deck, full); if (!a.some((x) => x != null)) return json({ error: 'empty' }, 400);
    const room = rnd(12), ta = rnd(20), tb = rnd(20);
    await db.put(`m:${room}`, { deck, from: clean(b.name), to: '', a, b: null, ta, tb, fullA: full, fullB: false, at: now });
    return json({ room, a: ta, b: tb });
  }
  const room = parts[0]; if (!ROOM.test(room || '')) return json({ error: 'room' }, 404);
  const m = await db.get(`m:${room}`); if (!m) return json({ error: 'room' }, 404);
  if (now - m.at > TTL) { await db.delete(`m:${room}`); return json({ error: 'expired' }, 410); }
  if (req.method === 'POST' && parts[1] === 'answer') {
    const b = await req.json().catch(() => null); if (!b || b.t !== m.tb || !TOK.test(b.t)) return json({ error: 'token' }, 403);
    if (m.b) return json({ error: 'answered' }, 409);
    const full = m.fullA || await isFull(b.key, publicKey);
    m.b = sanitize(b.answers, m.deck, full); m.to = clean(b.name); m.fullB = full;
    await db.put(`m:${room}`, m); return json({ ok: true });
  }
  if (req.method === 'GET' && parts.length === 1) {
    const t = u.searchParams.get('t'); const role = t === m.ta ? 'a' : t === m.tb ? 'b' : null; if (!role) return json({ error: 'token' }, 403);
    const full = m.fullA || m.fullB;
    if (!m.b) return json({ role, deck: m.deck, from: m.from, ready: false, answered: role === 'a', full, partnerToken: role === 'a' ? m.tb : undefined });
    return json({ role, deck: m.deck, from: m.from, to: m.to, ready: true, answered: true, full, matches: wishMatch(m.a, m.b) });
  }
  return json({ error: 'not found' }, 404);
}
