// Only /api/* runs code. The similarity check never sends a paper here. Live wording does: the text goes to an open model on this account,
// comes back and is not written anywhere, neither to the storage nor to the logs.
// Secrets ADMIN_TOKEN, TG_TOKEN and TG_CHAT are set by the deploy workflow; without them payments and the owner's access stay off.
import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';
import { Orders } from '../../sites/textavera/api/orders.mjs';
import { askReview, REV, review } from '../../sites/textavera/api/review.mjs'; import { accountPass, cost, ask, FRIENDS, goodPass, mailKey, makePass, Meter, MODEL, SPARE, rewrite, sha, visitor } from '../../sites/textavera/api/live.mjs';
import { BIG, Jobs } from '../../sites/textavera/api/jobs.mjs'; import { A_DAY, letter, pdfLetter } from '../../sites/textavera/api/mail.mjs';
import { askRoom, CAP, hear, ROOM, room } from '../../sites/textavera/api/room.mjs';
import { PAY } from '../../sites/textavera/pay/plans.mjs';
const DAY = 864e5, SITE = 'https://textavera.disserio.com', J = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export class Shop extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.blockConcurrencyWhile(async () => { Orders.migrate(ctx.storage.sql); Meter.migrate(ctx.storage.sql); Jobs.migrate(ctx.storage.sql); if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + DAY); }); }
  get meter() { return (this._m ||= new Meter(this.ctx.storage.sql)); }
  tell() { const { TG_TOKEN, TG_CHAT } = this.env; return TG_TOKEN && TG_CHAT ? async (text) => { const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: TG_CHAT, text, disable_web_page_preview: true }) }); if (!r.ok) throw new Error('telegram'); } : null; }
  api() { return new Orders(this.ctx.storage.sql, this.env, { origin: SITE, tell: this.tell(), send: this.env.EMAIL ? (x) => this.send(x) : null }); }
  /** Letters go through the mail service of the same account. Whether the domain is ready for it shows the first letter that left. */
  async send({ to, kind, lang, order }) { const pdf = order.plan === 'pdf'; if (!pdf && !this.jobs().view(order.id)) return; /* packs and reports open in the page, they need no letter */ const m = this.meter, d = m.day(); if (!to || m.used('mail', d) >= A_DAY) throw new Error('mail'); const o = this.api().one('SELECT key FROM orders WHERE id = ?', order.id); await this.env.EMAIL.send(pdf ? pdfLetter({ to, lang, id: order.id, url: `${SITE}/${lang}/pdf-editor/?order=${order.id}.${o.key}` }) : letter({ to, lang, kind, id: order.id, doc: kind === 'ready' ? this.jobs().file(order.id, 'word') : null, link: (k) => `${SITE}/api/order/doc?id=${order.id}&key=${o.key}&k=${k}` })); m.add('mail', d, 1); m.set('mail', '1'); }
  jobs() { return new Jobs(this.ctx.storage.sql, { run: (x, cf) => run(this.env, x, cf), meter: this.meter, done: async (id) => { const a = this.api(); await a.letter(a.one('SELECT * FROM orders WHERE id = ?', id), 'ready'); this.meter.count('live:order'); }, alarm: this.tell() }); }
  /** A paid paper wakes the shop at once. */
  async kick() { const t = this.jobs().next(); if (t === null) return; const a = await this.ctx.storage.getAlarm(), at = Math.max(Date.now() + 200, t); if (a === null || a > at + 1000) await this.ctx.storage.setAlarm(at); }
  async doc(req) { const u = new URL(req.url), o = this.api().mine(u), J1 = this.jobs(); if (!o || o.plan !== 'live') return J({ error: 'none' }, 404); if (req.method === 'PUT') { if (req.headers.get('origin') !== SITE) return J({ error: 'origin' }, 403); if (+req.headers.get('content-length') > BIG) return J({ error: 'size' }, 413); let conf = {}; try { conf = JSON.parse(u.searchParams.get('set') || '{}'); } catch { return J({ error: 'ask' }, 400); } const r = await J1.take(o, String(u.searchParams.get('name') || 'text.txt').slice(-120), conf, await req.arrayBuffer(), u.searchParams.get('pick')); await this.kick(); return J({ ...r, mail: this.meter.conf('mail') === '1' }, r.error ? 400 : 200); }
    if (req.method !== 'GET') return J({ error: 'none' }, 404); const k = u.searchParams.get('k'); if (k === 'edits') { const e = J1.edits(o.id); return e ? J(e) : J({ error: 'none' }, 404); } const f = J1.file(o.id, k); return f ? new Response(f.u, { headers: { 'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'content-disposition': `attachment; filename="Textavera.docx"; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' } }) : J({ error: 'none' }, 404); }
  async fetch(req) { const u = new URL(req.url); if (u.pathname === '/api/order/doc') return this.doc(req); const r = await this.api().handle(req, req.headers.get('x-ip') || ''); await this.kick(); if (u.pathname !== '/api/order' || req.method !== 'GET' || !r.ok) return r; const v = await r.json(); return J({ ...v, job: this.jobs().view(v.id), mail: !!this.api().one('SELECT 1 x FROM letters WHERE id = ? AND kind = ? AND ok = 1', v.id, 'ready') }); }
  async alarm() { const j = this.jobs(), m = this.meter, d = m.day(); let t = j.next(); try { if (t !== null && t <= Date.now()) await j.tick(); if (m.conf('tidied') !== d) { m.set('tidied', d); await this.api().tidy(); m.tidy(); j.tidy(); } } catch (e) { console.log('alarm', String(e?.message).slice(0, 160)); } t = j.next(); await this.ctx.storage.setAlarm(t === null ? Date.now() + DAY : Math.max(Date.now() + 200, t)); }
  order(id, key) { const o = this.api().mine(new URL(`${SITE}/?id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`)); return o?.paid && o.plan === 'live' ? { size: o.pages } : null; }
  take(x) { return this.meter.take(x); } pack(id, key) { const o = this.order(id, key); return o ? this.meter.pack(id, o.size) : null; } count(k, n) { this.meter.count(k, n); } give(x) { return this.meter.give(x); } left(who, net) { return this.meter.left(who, net); }
  /** A promo code becomes a paid pack: the same order that a payment makes. */
  async card(d) { const ok = await this.api().card(d); await this.kick(); return ok; }
  promo(code, who) { const m = this.meter; if (m.used(`try:${who}`, m.day()) >= 12) return null; m.add(`try:${who}`, m.day(), 1); const parts = m.usePromo(code, who); return parts ? this.api().gift(parts, code) : null; }
  /** Seconds of speech for the rehearsal room: of a person, of an address, of everybody. */
  hear(who, net, n) { const m = this.meter, d = m.day(); if (m.used('hear', d) + n > CAP.all) return 'busy'; if (m.used(who, d) + n > CAP.hear || (net && m.used(net, d) + n > CAP.hear * 5)) return 'limit'; for (const k of ['hear', who, net]) if (k) m.add(k, d, n); return ''; }
  desk() { return { ...this.meter.desk(), orders: this.api().list(), pay: PAY.on }; }
  async act(b) { const m = this.meter; if (b.a === 'conf') { m.set('day', b.day); m.set('power', Math.min(9000, +b.power || 0)); m.set('off', (b.off || []).join(',')); } else if (b.a === 'promo') { if (!m.addPromo(String(b.code || '').toUpperCase(), +b.parts, +b.uses, +b.till)) return null; } else if (b.a === 'drop') m.dropPromo(String(b.code)); else if (b.a === 'paid') { if (!(await this.api().confirm(String(b.id)))) return null; await this.kick(); } else return null; return this.desk(); }
  /** The link with free access and a short code go to the owner's chat, at most five a day. The code is for a browser where the link cannot be opened, such as the window inside another program. */
  async pass(id) { const m = this.meter, k = `pass:${id.slice(0, 8)}`, n = m.used(k, m.day()), tell = this.tell(); if (n >= 5 || !tell || !this.env.ADMIN_TOKEN) return false; m.add(k, m.day(), 1); const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); m.set(`code:${id.slice(0, 8)}`, `${code}.${Date.now() + 1200000}.0`); await tell(`Textavera: ваш доступ без ограничений.\nКод: ${code} (20 минут)\nВведите его на сайте там же, где вводили почту.\n\nИли откройте ссылку в том браузере, где будете работать:\n${SITE}/api/pass?t=${await makePass(this.env.ADMIN_TOKEN, id)}\nНе пересылайте это сообщение.`); return true; }
  /** Five tries for a code, then a new one is needed. */
  async code(id, code) { const m = this.meter, k = `code:${id.slice(0, 8)}`, [c, till, n] = String(m.conf(k) || '').split('.'); if (!c || +till < Date.now() || +n >= 5) return null; if (c !== String(code).replace(/\D/g, '')) { m.set(k, `${c}.${till}.${+n + 1}`); return null; } m.set(k, null); return makePass(this.env.ADMIN_TOKEN, id); }
}
/** Called only by the payment Worker of the same account (site-mechanica-pay): it has checked the signature of Paddle. Not reachable from outside. */
export class Till extends WorkerEntrypoint { async paid(d) { return this.env.ORDERS.get(this.env.ORDERS.idFromName('textavera')).card(d); } }
const TOOLS = new Set('sim detector live phrase short expand simple trans grammar style refs compare cites repeats thesis struct goals methods figs terms norm topdf toword ocr count gost merge cut pull editor'.split(' '));
/** The main model; when it is gone or overloaded the next open one answers. A used up daily allowance is not a reason to try the others. */
/** The free day of Cloudflare is shared with the pictures of the owner's posts and can end before noon. Then open models at Groq answer: its agreement forbids training on what is sent. */
const GROQ = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];
async function groq(env, { messages, temperature, max_completion_tokens }) {
  let last = new Error('groq off'); if (!env.GROQ_KEY) throw last;
  for (let turn = 0; turn < 2; turn++) { let wait = 0; for (const model of GROQ) {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', signal: AbortSignal.timeout(60000), headers: { authorization: `Bearer ${env.GROQ_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ model, messages, temperature, max_completion_tokens: Math.min(5000, max_completion_tokens + 700), ...(model.includes('gpt-oss') ? { reasoning_effort: 'low', include_reasoning: false } : { reasoning_effort: 'none' }) }) }).catch((e) => ({ ok: false, status: 0, text: async () => String(e?.message), headers: new Headers() }));
    if (r.ok) return r.json(); last = new Error(`groq ${r.status}`); console.log('groq', model, r.status, (await r.text()).slice(0, 160)); const s = +r.headers.get('retry-after') || 0; if (r.status === 429 && s && s < 25) wait = wait ? Math.min(wait, s) : s;
  } if (!wait || turn) break; await new Promise((ok) => setTimeout(ok, wait * 1000 + 300)); }
  throw last;
}
/** A reviewer reads a paper part by part. One big paper a day is free for a visitor; the owner has no limit. */
async function reading(req, env, shop, body) {
  const a = askReview(body); if (!a) return J({ error: 'ask' }, 400); if (!env.AI) return J({ error: 'off' }, 503); const free = await goodPass(env.ADMIN_TOKEN, req.headers.get('x-pass')), kind = free ? 'pass' : 'free', { who, net } = free ? { who: 'pass' } : await visitor(req, 'rev:');
  const t = await shop.take({ kind, who, n: a.n, size: 0, mode: 'review', cap: REV.day, net }); if (t.error) return J(t, t.error === 'busy' ? 503 : 402);
  try { const { out, used } = await review((x) => run(env, x, t.cf), a, cost); await shop.give({ kind, who, net, day: t.day, back: out ? 0 : a.n, est: t.est, used }); await shop.count('live:review'); return out ? J({ out }) : J({ error: 'busy' }, 503); }
  catch (e) { await shop.give({ kind, who, net, day: t.day, back: a.n, est: t.est, used: 0 }); const m = String(e?.message || ''), quota = /4006|3036|neurons|daily free/i.test(m); console.log('review', m.slice(0, 160)); return J({ error: quota ? 'limit' : 'busy' }, quota ? 402 : 503); }
}
/** room.disserio.com/api/*: a rehearsal before animals. The room has no model and no counter of its own. */
async function rehearsal(req, env, shop, p) {
  if (req.method !== 'POST') return J({ error: 'none' }, 404); if (req.headers.get('origin') !== ROOM) return J({ error: 'origin' }, 403);
  if (p === '/api/hear') { const [o, st] = await hear(env, req, shop, await visitor(req, 'hear:')); if (st !== 200) await shop.count(`err:hear-${o.error}`); return J(o, st); } if (p !== '/api/room') return J({ error: 'none' }, 404);
  const a = askRoom(await req.json().catch(() => null)); if (!a) return J({ error: 'ask' }, 400); if (!env.AI) return J({ error: 'off' }, 503); const { who, net } = await visitor(req, 'room:'), t = await shop.take({ kind: 'free', who, n: a.n, size: 0, mode: 'room', cap: CAP.day, net }); if (t.error) return J(t, t.error === 'busy' ? 503 : 402);
  try { const { out, used } = await room((x) => run(env, x, t.cf), a, cost); await shop.give({ kind: 'free', who, net, day: t.day, back: out ? 0 : a.n, est: t.est, used }); await shop.count(`live:room-${a.a}`); return out ? J(out) : J({ error: 'busy' }, 503); }
  catch (e) { await shop.give({ kind: 'free', who, net, day: t.day, back: a.n, est: t.est, used: 0 }); console.log('room', String(e?.message).slice(0, 160)); return J({ error: 'busy' }, 503); }
}
let dry = '', out = 0;
async function run(env, x, cf = true) {
  let last; const today = new Date().toISOString().slice(0, 10);
  if (cf && dry !== today) for (const m of [MODEL, ...SPARE]) try { return await env.AI.run(m, x); } catch (e) { last = e; const t = String(e?.message); if (/\b(?:4006|3036)\b|neurons|daily free/i.test(t)) { dry = today; break; } console.log('model', m, t.slice(0, 120)); }
  try { return await groq(env, x); } catch (e) { out = Date.now(); throw last && !/groq 429/.test(e.message) ? last : new Error(dry === today ? `4006 ${e.message}` : e.message); }
}
async function live(req, env, shop) {
  const body = await req.json().catch(() => null); if (body?.mode === 'review') return reading(req, env, shop, body); const a = ask(body); if (!a) return J({ error: 'ask' }, 400); if (!env.AI) return J({ error: 'off' }, 503);
  const id = req.headers.get('x-order'), key = req.headers.get('x-key'); let kind = 'free', { who, net } = await visitor(req), size = 0;
  if (await goodPass(env.ADMIN_TOKEN, req.headers.get('x-pass'))) { kind = 'pass'; who = 'pass'; } else if (id && key) { const o = await shop.order(id, key); if (!o) return J({ error: 'unpaid' }, 402); kind = 'order'; who = id; size = o.size; }
  const t = await shop.take({ kind, who, n: a.n, size, mode: a.mode, net }); if (t.error) return J(t, t.error === 'busy' ? 503 : 402);
  try { const { out, used } = await rewrite((x) => run(env, x, t.cf), a), back = out.reduce((n, x, i) => n + (x.ok ? 0 : a.lines[i].length), 0); await shop.give({ kind, who, net, day: t.day, back, est: t.est, used }); await shop.count(`live:${a.mode}`); return J({ out, left: t.left === null ? null : t.left + back }); }
  catch (e) { await shop.give({ kind, who, net, day: t.day, back: a.n, est: t.est, used: 0 }); await shop.count('err:model'); const m = String(e?.message || ''), code = +(m.match(/\b(\d{4})\b/)?.[1] || 0), quota = code === 4006 || code === 3036 || /neurons|daily free/i.test(m); console.log('live', m.slice(0, 160)); await shop.count(quota ? 'err:quota' : `err:code-${code}`); return J({ error: quota ? 'limit' : 'busy', code }, quota ? 402 : 503); }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname; if (!p.startsWith('/api/')) return env.ASSETS.fetch(req); const shop = env.ORDERS.get(env.ORDERS.idFromName('textavera')); if (u.origin === ROOM) return rehearsal(req, env, shop, p); const post = req.method === 'POST', from = req.headers.get('origin');
    if (p === '/api/ev' && post) { if (from && from !== SITE) return J({ error: 'origin' }, 403); const b = await req.json().catch(() => ({})), t = String(b.tool || ''), l = String(b.lang || ''); if (!TOOLS.has(t) || !/^[a-z]{2,3}$/.test(l)) return J({ error: 'ask' }, 400); if (!/bot|crawl|spider/i.test(req.headers.get('user-agent') || '')) { await shop.count(`tool:${t}`); await shop.count(`lang:${l}`); const c = req.cf?.country; if (/^[A-Z]{2}$/.test(c || '')) await shop.count(`land:${c}`); if (b.err === true) await shop.count(`err:${t}`); } return new Response(null, { status: 204 }); }
    if (p === '/api/promo' && post) { if (from && from !== SITE) return J({ error: 'origin' }, 403); const b = await req.json().catch(() => ({})), o = await shop.promo(String(b.code || '').trim().toUpperCase().slice(0, 24), (await sha(`ip:${req.headers.get('cf-connecting-ip') || ''}`)).slice(0, 24)); return o ? J(o) : J({ error: 'code' }, 404); }
    if (p === '/api/desk') { if (post && from !== SITE) return J({ error: 'origin' }, 403); if (!(await goodPass(env.ADMIN_TOKEN, req.headers.get('x-pass')))) return J({ error: 'pass' }, 403); if (!post) return J(await shop.desk()); const r = await shop.act(await req.json().catch(() => ({}))); return r ? J(r) : J({ error: 'ask' }, 400); }
    if (p === '/api/live' || p === '/api/pass') {
      if (post && from && from !== SITE) return J({ error: 'origin' }, 403); if (p === '/api/live' && post) return live(req, env, shop);
      if (p === '/api/live') { const free = await goodPass(env.ADMIN_TOKEN, req.headers.get('x-pass')); const oi = req.headers.get('x-order'), ok = req.headers.get('x-key'); return J({ pass: free, ...(oi && ok ? { pack: await shop.pack(oi, ok) } : {}), left: free ? null : await visitor(req).then((v) => shop.left(v.who, v.net)) }); }
      if (post) { const b = await req.json().catch(() => ({})); if (b.me === true) { const r = env.ID && req.headers.get('cookie') ? await env.ID.fetch('https://id.disserio.com/api/me', { headers: { cookie: req.headers.get('cookie') } }).then((x) => x.json()).catch(() => null) : null; return J({ pass: await accountPass(env.ADMIN_TOKEN, r?.user) }); } const id = await mailKey(b.mail || ''); if (b.code) { const pass = FRIENDS.has(id) ? await shop.code(id, b.code) : null; return pass ? J({ pass }) : J({ error: 'code' }, 403); } if (FRIENDS.has(id)) await shop.pass(id).catch(() => false); return J({ ok: true }); } // the same answer for every address
      const t = u.searchParams.get('t'); if (!(await goodPass(env.ADMIN_TOKEN, t))) return new Response('Ссылка не подходит или устарела', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
      return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Textavera</title><script>try{localStorage.setItem('tx-pass',${JSON.stringify(t)})}catch(e){}location.replace('/')</script>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } });
    }
    if (p === '/api/order' && post) { const id = await mailKey((await req.clone().json().catch(() => ({}))).mail || ''); if (FRIENDS.has(id)) return J({ pass: await shop.pass(id).catch(() => false) }); }
    // Nothing is sold while no model answers: a pack that cannot be used now would be money for nothing.
    if (p === '/api/order' && post && Date.now() - out < 6e5) return J({ error: 'busy' }, 503);
    if (!PAY.on && p === '/api/order' && post) return J({ error: 'off' }, 503);
    const h = new Headers(req.headers); h.set('x-ip', req.headers.get('cf-connecting-ip') || ''); return shop.fetch(new Request(req, { headers: h }));
  },
};
