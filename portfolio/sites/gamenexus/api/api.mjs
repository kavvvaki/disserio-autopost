// GameNexus API: accounts (nickname + password, recovery codes, passkeys, Google when the owner adds a client),
// library sync, Tables (groups that pick what to play together), moderation and Pro (Paddle, Kaspi with manual check).
// Runs inside one SQLite Durable Object. Pages stay static; only /api/* reaches this code.
import { WATCH_MAX } from '../engine/buy.mjs';
import { PLANS, PAY } from '../pay/plans.mjs';

const enc = new TextEncoder(); const dec = new TextDecoder();
const now = () => Date.now();
const DAY = 864e5;
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(s).length + 3) % 4)), (c) => c.charCodeAt(0));
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (data) => new Uint8Array(await crypto.subtle.digest('SHA-256', typeof data === 'string' ? enc.encode(data) : data));
const rand = (n = 32) => crypto.getRandomValues(new Uint8Array(n));
const same = (a, b) => { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return !d; };
const NICK = /^[a-zA-Z0-9_]{3,20}$/; const QID = /^Q\d{1,12}$/; const STATUS = new Set(['playing', 'want', 'done', 'dropped']);
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+\n/g, '\n').trim().slice(0, max);

// Site owners: these accounts open /admin/ while signed in (no token to keep). A nick is public, the password stays theirs.
export const ADMINS = ['kavvvaki'];
export const LIMITS = { free: { tables: 3, members: 12, polls: 5, watch: WATCH_MAX.free }, pro: { tables: 25, members: 60, polls: 50, watch: WATCH_MAX.pro } };
const SCHEMA = `
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, nick TEXT UNIQUE COLLATE NOCASE, pw TEXT, salt TEXT, created INT, pro_until INT DEFAULT 0, xp INT DEFAULT 0, google TEXT UNIQUE, banned INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS codes(user INT, hash TEXT, used INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(hash TEXT PRIMARY KEY, user INT, exp INT);
CREATE TABLE IF NOT EXISTS passkeys(id TEXT PRIMARY KEY, user INT, alg INT, key TEXT, created INT, counter INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS challenges(id TEXT PRIMARY KEY, value TEXT, user INT, exp INT);
CREATE TABLE IF NOT EXISTS library(user INT, game TEXT, status TEXT, t INT, PRIMARY KEY(user, game));
CREATE TABLE IF NOT EXISTS watch(user INT, st INT, game TEXT, region TEXT, target INT, t INT, PRIMARY KEY(user, st));
CREATE TABLE IF NOT EXISTS tbls(id TEXT PRIMARY KEY, name TEXT, about TEXT, owner INT, code TEXT UNIQUE, created INT, hidden INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS members(tbl TEXT, user INT, role TEXT, joined INT, PRIMARY KEY(tbl, user));
CREATE TABLE IF NOT EXISTS polls(id INTEGER PRIMARY KEY, tbl TEXT, user INT, kind TEXT, title TEXT, options TEXT, created INT, closed INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS votes(poll INT, user INT, opt INT, PRIMARY KEY(poll, user, opt));
CREATE TABLE IF NOT EXISTS threads(id INTEGER PRIMARY KEY, tbl TEXT, user INT, title TEXT, game TEXT, created INT, last INT, hidden INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, thread INT, user INT, text TEXT, created INT, hidden INT DEFAULT 0);
CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY, kind TEXT, target TEXT, user INT, reason TEXT, created INT, UNIQUE(kind, target, user));
CREATE TABLE IF NOT EXISTS claims(id INTEGER PRIMARY KEY, user INT, method TEXT, note TEXT, created INT, status TEXT);
CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY, user INT, amount TEXT, created INT);
CREATE TABLE IF NOT EXISTS rl(key TEXT PRIMARY KEY, n INT, reset INT);
CREATE TABLE IF NOT EXISTS links(provider TEXT, sub TEXT, user INT, name TEXT, PRIMARY KEY(provider, sub));
CREATE INDEX IF NOT EXISTS posts_t ON posts(thread, id);
CREATE INDEX IF NOT EXISTS threads_t ON threads(tbl, last);
CREATE INDEX IF NOT EXISTS members_u ON members(user);`;

class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const fail = (status, code) => { throw new HttpError(status, code); };

// ---------- tiny CBOR reader (WebAuthn attestation objects and COSE keys) ----------
function cbor(buf) {
  let p = 0; const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const len = (ai) => (ai < 24 ? ai : ai === 24 ? v.getUint8(p++) : ai === 25 ? (p += 2, v.getUint16(p - 2)) : ai === 26 ? (p += 4, v.getUint32(p - 4)) : fail(400, 'cbor'));
  const item = () => {
    const b = v.getUint8(p++); const mt = b >> 5; const ai = b & 31; const n = len(ai);
    if (mt === 0) return n; if (mt === 1) return -1 - n;
    if (mt === 2) { const r = buf.slice(p, p + n); p += n; return r; }
    if (mt === 3) { const r = dec.decode(buf.slice(p, p + n)); p += n; return r; }
    if (mt === 4) return Array.from({ length: n }, item);
    if (mt === 5) { const m = new Map(); for (let i = 0; i < n; i++) { const k = item(); m.set(k, item()); } return m; }
    if (mt === 7) return n === 20 ? false : n === 21 ? true : null;
    return fail(400, 'cbor');
  };
  return item();
}
const derToRaw = (der) => { let p = 2; const read = () => { p++; let l = der[p++]; let x = der.slice(p, p + l); p += l; while (x.length > 32 && x[0] === 0) x = x.slice(1); const o = new Uint8Array(32); o.set(x, 32 - x.length); return o; }; const r = read(); const s = read(); const out = new Uint8Array(64); out.set(r); out.set(s, 32); return out; };
function coseToJwk(m) {
  const kty = m.get(1); const alg = m.get(3);
  if (kty === 2 && alg === -7) return { alg: -7, jwk: { kty: 'EC', crv: 'P-256', x: b64u(m.get(-2)), y: b64u(m.get(-3)), ext: true } };
  if (kty === 3 && alg === -257) return { alg: -257, jwk: { kty: 'RSA', n: b64u(m.get(-1)), e: b64u(m.get(-2)), alg: 'RS256', ext: true } };
  return fail(400, 'passkey_alg');
}
async function verifySig(alg, jwk, sig, data) {
  if (alg === -7) { const k = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, derToRaw(sig), data); }
  const k = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); return crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, sig, data);
}

export class Api {
  constructor(sql, env, origin) { this.sql = sql; this.env = env || {}; this.origin = origin; this.rp = new URL(origin).hostname; }
  static migrate(sql) { for (const s of SCHEMA.split(';').map((x) => x.trim()).filter(Boolean)) sql.exec(s); }
  q(s, ...a) { return this.sql.exec(s, ...a).toArray(); }
  one(s, ...a) { return this.q(s, ...a)[0] || null; }
  run(s, ...a) { this.sql.exec(s, ...a); }
  hit(key, max, sec) { const t = now(); const r = this.one('SELECT n, reset FROM rl WHERE key = ?', key); if (!r || r.reset < t) { this.run('INSERT OR REPLACE INTO rl(key, n, reset) VALUES (?, 1, ?)', key, t + sec * 1000); return; } if (r.n >= max) fail(429, 'slow_down'); this.run('UPDATE rl SET n = n + 1 WHERE key = ?', key); }

  // ---------- sessions ----------
  async session(req) { const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)gn_s=([A-Za-z0-9_-]{20,})/); if (!m) return null; const s = this.one('SELECT user, exp FROM sessions WHERE hash = ?', hex(await sha(m[1]))); if (!s || s.exp < now()) return null; const u = this.one('SELECT * FROM users WHERE id = ?', s.user); return u && !u.banned ? u : null; }
  async start(user) { const t = b64u(rand(32)); this.run('INSERT INTO sessions(hash, user, exp) VALUES (?, ?, ?)', hex(await sha(t)), user, now() + 60 * DAY); return `gn_s=${t}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 86400}`; }
  async hashPw(pw, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64u(salt), iterations: 100000 }, k, 256)); }
  async newCodes(user) { this.run('DELETE FROM codes WHERE user = ?', user); const out = []; for (let i = 0; i < 8; i++) { const c = hex(rand(5)).replace(/(.{5})(.{5})/, '$1-$2'); out.push(c); this.run('INSERT INTO codes(user, hash) VALUES (?, ?)', user, hex(await sha(c))); } return out; }
  me(u) {
    const lib = Object.fromEntries(this.q('SELECT game, status FROM library WHERE user = ?', u.id).map((r) => [r.game, r.status]));
    const keys = this.q('SELECT id, created FROM passkeys WHERE user = ?', u.id).map((r) => ({ id: r.id.slice(0, 8), created: r.created }));
    return { nick: u.nick, created: u.created, pro: u.pro_until > now(), until: u.pro_until || 0, xp: u.xp, google: !!u.google, links: this.q('SELECT provider, name FROM links WHERE user = ?', u.id), admin: ADMINS.includes(String(u.nick).toLowerCase()), hasPw: !!u.pw, passkeys: keys, codes: this.one('SELECT COUNT(*) AS n FROM codes WHERE user = ? AND used = 0', u.id).n, library: lib };
  }
  config() { return { steam: true, discord: !!(this.env.DISCORD_CLIENT_ID && this.env.DISCORD_CLIENT_SECRET), google: !!(this.env.GOOGLE_CLIENT_ID && this.env.GOOGLE_CLIENT_SECRET), paddle: !!(PAY.on && this.env.PADDLE_SECRET && PAY.paddle?.pro), paddleClient: PAY.on ? PAY.paddleClient || null : null, paddlePrice: PAY.paddle?.pro || null, paddleEnv: PAY.paddleEnv || 'production', kaspi: PAY.kaspi || null, price: PLANS.pro, limits: LIMITS }; }
  limits(u) { return u.pro_until > now() ? LIMITS.pro : LIMITS.free; }

  // ---------- router ----------
  async handle(req, ip) {
    const u = new URL(req.url); const path = u.pathname.replace(/\/+$/, ''); const m = req.method;
    if (m !== 'GET' && m !== 'HEAD' && !['/api/pay/paddle'].includes(path)) { const o = req.headers.get('origin'); if (o && o !== this.origin) fail(403, 'origin'); }
    const body = path !== '/api/pay/paddle' /* its signature covers the raw text, read once in paddleHook */ && (m === 'POST' || m === 'PUT' || m === 'DELETE') ? await req.json().catch(() => ({})) : {};
    const me = await this.session(req);
    const need = () => me || fail(401, 'login');
    let r;
    if (m === 'GET' && path === '/api/config') return { json: this.config() };
    if (m === 'GET' && path === '/api/me') return { json: me ? this.me(me) : null };
    if (m === 'POST' && path === '/api/auth/register') return this.register(body, ip);
    if (m === 'POST' && path === '/api/auth/login') return this.login(body, ip);
    if (m === 'POST' && path === '/api/auth/recover') return this.recover(body, ip);
    if (m === 'POST' && path === '/api/auth/logout') { const c = (req.headers.get('cookie') || '').match(/gn_s=([A-Za-z0-9_-]+)/); if (c) this.run('DELETE FROM sessions WHERE hash = ?', hex(await sha(c[1]))); return { json: { ok: true }, cookie: 'gn_s=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }; }
    if (m === 'POST' && path === '/api/auth/codes') { need(); return { json: { codes: await this.newCodes(me.id) } }; }
    if (m === 'POST' && path === '/api/auth/password') return this.changePw(need(), body);
    if (m === 'POST' && path === '/api/passkey/options') return this.pkOptions(me, body);
    if (m === 'POST' && path === '/api/passkey/register') return this.pkRegister(need(), body);
    if (m === 'POST' && path === '/api/passkey/login') return this.pkLogin(body, ip);
    if (m === 'GET' && path === '/api/auth/steam') return this.steamStart(u);
    if (m === 'GET' && path === '/api/auth/steam/callback') return this.steamBack(u, me);
    if (m === 'GET' && path === '/api/auth/discord') return this.discordStart(u);
    if (m === 'GET' && path === '/api/auth/discord/callback') return this.discordBack(u, me);
    if (m === 'GET' && path === '/api/auth/google') return this.googleStart(u);
    if (m === 'GET' && path === '/api/auth/google/callback') return this.googleBack(u, me);
    if (m === 'PUT' && path === '/api/library') return this.libSync(need(), body);
    if (m === 'PUT' && path === '/api/watch') return this.watchSync(need(), body);
    if (m === 'PUT' && path === '/api/xp') { need(); const x = Math.max(0, Math.min(1e7, body.xp | 0)); this.run('UPDATE users SET xp = MAX(xp, ?) WHERE id = ?', x, me.id); return { json: { xp: this.one('SELECT xp FROM users WHERE id = ?', me.id).xp } }; }
    if (m === 'GET' && path === '/api/tables') return { json: this.myTables(need()) };
    if (m === 'POST' && path === '/api/tables') return this.createTable(need(), body);
    if (m === 'POST' && path === '/api/tables/join') return this.join(need(), body);
    if ((r = path.match(/^\/api\/tables\/([a-z0-9]{10})$/))) { if (m === 'GET') return { json: this.table(need(), r[1]) }; if (m === 'DELETE') return this.dropTable(need(), r[1]); }
    if ((r = path.match(/^\/api\/tables\/([a-z0-9]{10})\/(leave|kick|polls|threads|code)$/)) && m === 'POST') return this[`t_${r[2]}`](need(), r[1], body);
    if ((r = path.match(/^\/api\/polls\/(\d+)\/(vote|close)$/)) && m === 'POST') return r[2] === 'vote' ? this.vote(need(), +r[1], body) : this.closePoll(need(), +r[1]);
    if ((r = path.match(/^\/api\/threads\/(\d+)$/)) && m === 'GET') return { json: this.thread(need(), +r[1], +u.searchParams.get('after') || 0) };
    if ((r = path.match(/^\/api\/threads\/(\d+)\/posts$/)) && m === 'POST') return this.post(need(), +r[1], body);
    if ((r = path.match(/^\/api\/(posts|threads)\/(\d+)\/hide$/)) && m === 'POST') return this.hide(need(), r[1], +r[2]);
    if (m === 'POST' && path === '/api/report') return this.report(need(), body);
    if (m === 'POST' && path === '/api/pay/kaspi') return this.kaspiClaim(need(), body);
    if (m === 'POST' && path === '/api/pay/paddle') return this.paddleHook(req);
    if (path.startsWith('/api/admin/')) return this.admin(req, path, body, me);
    return fail(404, 'not_found');
  }

  // ---------- accounts ----------
  async register(b, ip) {
    this.hit(`reg:${ip}`, 6, 86400);
    const nick = String(b.nick || ''); const pw = String(b.password || '');
    if (!NICK.test(nick)) fail(400, 'nick'); if (pw.length < 8 || pw.length > 200) fail(400, 'password');
    if (this.one('SELECT id FROM users WHERE nick = ?', nick)) fail(409, 'nick_taken');
    const salt = b64u(rand(16)); this.run('INSERT INTO users(nick, pw, salt, created) VALUES (?, ?, ?, ?)', nick, await this.hashPw(pw, salt), salt, now());
    const id = this.one('SELECT id FROM users WHERE nick = ?', nick).id;
    return { json: { ok: true, codes: await this.newCodes(id) }, cookie: await this.start(id) };
  }
  async login(b, ip) {
    const nick = String(b.nick || ''); this.hit(`login:${ip}`, 20, 900); this.hit(`login:${nick.toLowerCase()}`, 10, 900);
    const u = this.one('SELECT * FROM users WHERE nick = ?', nick);
    if (!u || !u.pw || !same(await this.hashPw(String(b.password || ''), u.salt), u.pw) || u.banned) fail(401, 'wrong');
    return { json: { ok: true }, cookie: await this.start(u.id) };
  }
  async recover(b, ip) {
    this.hit(`rec:${ip}`, 10, 3600);
    const u = this.one('SELECT * FROM users WHERE nick = ?', String(b.nick || '')); const pw = String(b.password || '');
    if (!u || pw.length < 8) fail(400, 'wrong');
    const c = this.one('SELECT rowid FROM codes WHERE user = ? AND hash = ? AND used = 0', u.id, hex(await sha(String(b.code || '').trim().toLowerCase())));
    if (!c) fail(401, 'wrong');
    this.run('UPDATE codes SET used = 1 WHERE rowid = ?', c.rowid); const salt = b64u(rand(16));
    this.run('UPDATE users SET pw = ?, salt = ? WHERE id = ?', await this.hashPw(pw, salt), salt, u.id); this.run('DELETE FROM sessions WHERE user = ?', u.id);
    return { json: { ok: true }, cookie: await this.start(u.id) };
  }
  async changePw(u, b) { const pw = String(b.password || ''); if (pw.length < 8) fail(400, 'password'); if (u.pw && !same(await this.hashPw(String(b.old || ''), u.salt), u.pw)) fail(401, 'wrong'); const salt = b64u(rand(16)); this.run('UPDATE users SET pw = ?, salt = ? WHERE id = ?', await this.hashPw(pw, salt), salt, u.id); return { json: { ok: true } }; }

  // ---------- passkeys (WebAuthn) ----------
  pkOptions(me, b) {
    const id = b64u(rand(12)); const ch = b64u(rand(32)); this.run('DELETE FROM challenges WHERE exp < ?', now());
    this.run('INSERT INTO challenges(id, value, user, exp) VALUES (?, ?, ?, ?)', id, ch, me ? me.id : 0, now() + 5 * 60e3);
    if (b.mode === 'register') { if (!me) fail(401, 'login'); return { json: { id, publicKey: { challenge: ch, rp: { name: 'GameNexus', id: this.rp }, user: { id: b64u(enc.encode(String(me.id))), name: me.nick, displayName: me.nick }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' }, attestation: 'none', excludeCredentials: this.q('SELECT id FROM passkeys WHERE user = ?', me.id).map((r) => ({ type: 'public-key', id: r.id })) } } }; }
    return { json: { id, publicKey: { challenge: ch, rpId: this.rp, userVerification: 'preferred', allowCredentials: [] } } };
  }
  takeChallenge(id) { const c = this.one('SELECT * FROM challenges WHERE id = ?', String(id || '')); this.run('DELETE FROM challenges WHERE id = ?', String(id || '')); if (!c || c.exp < now()) fail(400, 'challenge'); return c; }
  async checkClient(cdj, type, ch) { const c = JSON.parse(dec.decode(unb64u(cdj))); if (c.type !== type || c.challenge !== ch || c.origin !== this.origin) fail(400, 'client_data'); return sha(unb64u(cdj)); }
  async pkRegister(u, b) {
    const c = this.takeChallenge(b.challengeId); if (c.user !== u.id) fail(400, 'challenge');
    await this.checkClient(b.clientDataJSON, 'webauthn.create', c.value);
    const att = cbor(unb64u(b.attestationObject)); const ad = att.get('authData');
    if (!same(hex(ad.slice(0, 32)), hex(await sha(this.rp)))) fail(400, 'rp'); if (!(ad[32] & 0x40)) fail(400, 'no_credential');
    const idLen = (ad[53] << 8) | ad[54]; const credId = ad.slice(55, 55 + idLen); const key = coseToJwk(cbor(ad.slice(55 + idLen)));
    const id = b64u(credId); if (this.q('SELECT COUNT(*) AS n FROM passkeys WHERE user = ?', u.id)[0].n >= 10) fail(400, 'too_many');
    this.run('INSERT OR REPLACE INTO passkeys(id, user, alg, key, created) VALUES (?, ?, ?, ?, ?)', id, u.id, key.alg, JSON.stringify(key.jwk), now());
    return { json: { ok: true } };
  }
  async pkLogin(b, ip) {
    this.hit(`pk:${ip}`, 30, 900); const c = this.takeChallenge(b.challengeId);
    const pk = this.one('SELECT * FROM passkeys WHERE id = ?', String(b.id || '')); if (!pk) fail(401, 'unknown_passkey');
    const ch = await this.checkClient(b.clientDataJSON, 'webauthn.get', c.value); const ad = unb64u(b.authenticatorData);
    if (!same(hex(ad.slice(0, 32)), hex(await sha(this.rp))) || !(ad[32] & 1)) fail(400, 'rp');
    const data = new Uint8Array(ad.length + ch.length); data.set(ad); data.set(ch, ad.length);
    if (!(await verifySig(pk.alg, JSON.parse(pk.key), unb64u(b.signature), data))) fail(401, 'signature');
    const u = this.one('SELECT * FROM users WHERE id = ?', pk.user); if (!u || u.banned) fail(401, 'wrong');
    return { json: { ok: true }, cookie: await this.start(u.id) };
  }

  // ---------- Google (needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from the owner) ----------
  googleStart(u) {
    if (!this.config().google) fail(404, 'google_off'); const st = b64u(rand(16)); this.run('INSERT INTO challenges(id, value, user, exp) VALUES (?, ?, 0, ?)', `g:${st}`, u.searchParams.get('back') || '/', now() + 10 * 60e3);
    const q = new URLSearchParams({ client_id: this.env.GOOGLE_CLIENT_ID, redirect_uri: `${this.origin}/api/auth/google/callback`, response_type: 'code', scope: 'openid email', state: st, prompt: 'select_account' });
    return { redirect: `https://accounts.google.com/o/oauth2/v2/auth?${q}` };
  }
  async googleBack(u, me) {
    if (!this.config().google) fail(404, 'google_off'); const c = this.takeChallenge(`g:${u.searchParams.get('state')}`);
    const t = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: u.searchParams.get('code') || '', client_id: this.env.GOOGLE_CLIENT_ID, client_secret: this.env.GOOGLE_CLIENT_SECRET, redirect_uri: `${this.origin}/api/auth/google/callback`, grant_type: 'authorization_code' }) })).json();
    const info = t.id_token ? await (await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(t.id_token)}`)).json() : null;
    if (!info || info.aud !== this.env.GOOGLE_CLIENT_ID || !info.sub) fail(401, 'google');
    let user = this.one('SELECT * FROM users WHERE google = ?', info.sub);
    if (!user && me) { this.run('UPDATE users SET google = ? WHERE id = ?', info.sub, me.id); user = me; }
    if (!user) { let base = String(info.email || 'player').split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14) || 'player'; if (base.length < 3) base += 'gnx'; let nick = base; for (let i = 2; this.one('SELECT id FROM users WHERE nick = ?', nick); i++) nick = `${base}${i}`; this.run('INSERT INTO users(nick, created, google) VALUES (?, ?, ?)', nick, now(), info.sub); user = this.one('SELECT * FROM users WHERE google = ?', info.sub); }
    return { redirect: c.value.startsWith('/') ? c.value : '/', cookie: await this.start(user.id) };
  }

  // ---------- shared for Steam and Discord: link to the signed-in account, or sign in, or create one ----------
  async linked(provider, sub, name, me, back) {
    let l = this.one('SELECT user FROM links WHERE provider = ? AND sub = ?', provider, sub); let user = l && this.one('SELECT * FROM users WHERE id = ?', l.user);
    if (!user && me) { this.run('INSERT OR REPLACE INTO links(provider, sub, user, name) VALUES (?, ?, ?, ?)', provider, sub, me.id, clean(name, 60)); user = me; }
    if (!user) {
      let base = String(name || '').normalize('NFKD').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14); if (base.length < 3) base = `${provider}${base}`.slice(0, 14);
      let nick = base; for (let i = 2; this.one('SELECT id FROM users WHERE nick = ?', nick) || ADMINS.includes(nick.toLowerCase()); i++) nick = `${base}${i}`;
      this.run('INSERT INTO users(nick, created) VALUES (?, ?)', nick, now()); user = this.one('SELECT * FROM users WHERE nick = ?', nick);
      this.run('INSERT INTO links(provider, sub, user, name) VALUES (?, ?, ?, ?)', provider, sub, user.id, clean(name, 60));
    }
    if (user.banned) fail(403, 'banned');
    return { redirect: back && /^\/(?![\/\\])[\w\-.\/?=&%#]*$/.test(back) ? back : '/', cookie: await this.start(user.id) };
  }

  // ---------- Steam (OpenID 2.0: no key needed; Steam itself confirms the answer) ----------
  steamStart(u) {
    const st = b64u(rand(16)); this.run('INSERT INTO challenges(id, value, user, exp) VALUES (?, ?, 0, ?)', `s:${st}`, u.searchParams.get('back') || '/', now() + 10 * 60e3);
    const q = new URLSearchParams({ 'openid.ns': 'http://specs.openid.net/auth/2.0', 'openid.mode': 'checkid_setup', 'openid.return_to': `${this.origin}/api/auth/steam/callback?st=${st}`, 'openid.realm': this.origin, 'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select', 'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select' });
    return { redirect: `https://steamcommunity.com/openid/login?${q}` };
  }
  async steamBack(u, me) {
    const st = u.searchParams.get('st') || ''; const p = u.searchParams;
    if (p.get('openid.mode') !== 'id_res' || p.get('openid.return_to') !== `${this.origin}/api/auth/steam/callback?st=${st}` || p.get('openid.op_endpoint') !== 'https://steamcommunity.com/openid/login') fail(401, 'steam');
    const id = (p.get('openid.claimed_id') || '').match(/^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/); if (!id || p.get('openid.identity') !== p.get('openid.claimed_id')) fail(401, 'steam');
    const c = this.takeChallenge(`s:${st}`);
    const check = new URLSearchParams(); for (const [k, v] of p) if (k.startsWith('openid.')) check.set(k, v); check.set('openid.mode', 'check_authentication');
    const ans = await (await fetch('https://steamcommunity.com/openid/login', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: check })).text();
    if (!/(^|\n)is_valid:true(\n|$)/.test(ans)) fail(401, 'steam');
    let name = ''; try { const x = await (await fetch(`https://steamcommunity.com/profiles/${id[1]}/?xml=1`)).text(); name = (x.match(/<steamID><!\[CDATA\[([^\]]*)\]\]><\/steamID>/) || [])[1] || ''; } catch { /* the name is only a hint for the nick */ }
    return this.linked('steam', id[1], name || 'steam', me, c.value);
  }

  // ---------- Discord (needs DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET) ----------
  discordStart(u) {
    if (!this.config().discord) fail(404, 'discord_off'); const st = b64u(rand(16)); this.run('INSERT INTO challenges(id, value, user, exp) VALUES (?, ?, 0, ?)', `d:${st}`, u.searchParams.get('back') || '/', now() + 10 * 60e3);
    const q = new URLSearchParams({ client_id: this.env.DISCORD_CLIENT_ID, redirect_uri: `${this.origin}/api/auth/discord/callback`, response_type: 'code', scope: 'identify', state: st, prompt: 'none' });
    return { redirect: `https://discord.com/oauth2/authorize?${q}` };
  }
  async discordBack(u, me) {
    if (!this.config().discord) fail(404, 'discord_off'); const c = this.takeChallenge(`d:${u.searchParams.get('state')}`);
    const t = await (await fetch('https://discord.com/api/oauth2/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: u.searchParams.get('code') || '', client_id: this.env.DISCORD_CLIENT_ID, client_secret: this.env.DISCORD_CLIENT_SECRET, redirect_uri: `${this.origin}/api/auth/discord/callback`, grant_type: 'authorization_code' }) })).json();
    if (!t.access_token) fail(401, 'discord');
    const d = await (await fetch('https://discord.com/api/users/@me', { headers: { authorization: `Bearer ${t.access_token}` } })).json(); if (!d.id) fail(401, 'discord');
    return this.linked('discord', String(d.id), d.username || 'discord', me, c.value);
  }

  // ---------- price targets: the newest ones are kept up to the limit of the plan ----------
  watchSync(u, b) {
    const t = now(), max = this.limits(u).watch;
    for (const x of (Array.isArray(b.items) ? b.items : []).slice(0, 400)) { const st = x?.st | 0, to = x?.to | 0; if (st < 1 || to < 1 || !QID.test(x.id) || !/^[a-z]{2}$/.test(x.r)) continue; this.run('INSERT OR REPLACE INTO watch(user, st, game, region, target, t) VALUES (?, ?, ?, ?, ?, ?)', u.id, st, x.id, x.r, to, t); }
    for (const st of (Array.isArray(b.removed) ? b.removed : []).slice(0, 400)) this.run('DELETE FROM watch WHERE user = ? AND st = ?', u.id, st | 0);
    const rows = this.q('SELECT st, game, region, target FROM watch WHERE user = ? ORDER BY t DESC, rowid ASC', u.id); for (const r of rows.slice(max)) this.run('DELETE FROM watch WHERE user = ? AND st = ?', u.id, r.st);
    return { json: { items: rows.slice(0, max).map((r) => ({ st: r.st, id: r.game, r: r.region, to: r.target })), max } };
  }
  // ---------- library ----------
  libSync(u, b) {
    const items = Object.entries(b.list || {}).slice(0, 5000); const t = now();
    for (const [g, s] of items) { if (!QID.test(g)) continue; if (s && STATUS.has(s)) this.run('INSERT OR REPLACE INTO library(user, game, status, t) VALUES (?, ?, ?, ?)', u.id, g, s, t); }
    for (const g of (b.removed || []).slice(0, 5000)) if (QID.test(g)) this.run('DELETE FROM library WHERE user = ? AND game = ?', u.id, g);
    return { json: { library: Object.fromEntries(this.q('SELECT game, status FROM library WHERE user = ?', u.id).map((r) => [r.game, r.status])) } };
  }

  // ---------- Tables ----------
  member(u, id) { const t = this.one('SELECT * FROM tbls WHERE id = ? AND hidden = 0', id); if (!t) fail(404, 'table'); const r = this.one('SELECT role FROM members WHERE tbl = ? AND user = ?', id, u.id); if (!r) fail(403, 'not_member'); return { t, role: r.role }; }
  myTables(u) { return this.q(`SELECT t.id, t.name, t.about, t.owner = ? AS mine, (SELECT COUNT(*) FROM members WHERE tbl = t.id) AS n, (SELECT MAX(last) FROM threads WHERE tbl = t.id) AS last FROM tbls t JOIN members m ON m.tbl = t.id WHERE m.user = ? AND t.hidden = 0 ORDER BY t.created DESC`, u.id, u.id); }
  createTable(u, b) {
    this.hit(`tbl:${u.id}`, 10, 86400); const name = clean(b.name, 60); if (name.length < 2) fail(400, 'name');
    if (this.one('SELECT COUNT(*) AS n FROM tbls WHERE owner = ? AND hidden = 0', u.id).n >= this.limits(u).tables) fail(402, 'limit_tables');
    const id = hex(rand(5)); const code = b64u(rand(6)); this.run('INSERT INTO tbls(id, name, about, owner, code, created) VALUES (?, ?, ?, ?, ?, ?)', id, name, clean(b.about, 300), u.id, code, now());
    this.run('INSERT INTO members(tbl, user, role, joined) VALUES (?, ?, ?, ?)', id, u.id, 'owner', now()); return { json: { id, code } };
  }
  join(u, b) {
    this.hit(`join:${u.id}`, 30, 3600); const t = this.one('SELECT * FROM tbls WHERE code = ? AND hidden = 0', String(b.code || '')); if (!t) fail(404, 'code');
    if (this.one('SELECT 1 AS x FROM members WHERE tbl = ? AND user = ?', t.id, u.id)) return { json: { id: t.id } };
    const owner = this.one('SELECT * FROM users WHERE id = ?', t.owner); if (this.one('SELECT COUNT(*) AS n FROM members WHERE tbl = ?', t.id).n >= this.limits(owner).members) fail(402, 'limit_members');
    this.run('INSERT INTO members(tbl, user, role, joined) VALUES (?, ?, ?, ?)', t.id, u.id, 'member', now()); return { json: { id: t.id } };
  }
  table(u, id) {
    const { t, role } = this.member(u, id);
    const mem = this.q('SELECT u.id, u.nick, m.role, u.pro_until > ? AS pro FROM members m JOIN users u ON u.id = m.user WHERE m.tbl = ? ORDER BY m.joined', now(), id);
    const libs = {}; for (const m of mem) libs[m.nick] = Object.fromEntries(this.q('SELECT game, status FROM library WHERE user = ?', m.id).map((r) => [r.game, r.status]));
    const polls = this.q('SELECT p.*, u.nick FROM polls p JOIN users u ON u.id = p.user WHERE tbl = ? ORDER BY id DESC LIMIT 20', id).map((p) => ({ id: p.id, kind: p.kind, title: p.title, by: p.nick, created: p.created, closed: !!p.closed, options: JSON.parse(p.options), votes: this.q('SELECT v.opt, u.nick FROM votes v JOIN users u ON u.id = v.user WHERE poll = ?', p.id) }));
    const threads = this.q('SELECT th.id, th.title, th.game, th.created, th.last, u.nick, (SELECT COUNT(*) FROM posts WHERE thread = th.id AND hidden = 0) AS n FROM threads th JOIN users u ON u.id = th.user WHERE tbl = ? AND th.hidden = 0 ORDER BY last DESC LIMIT 50', id);
    return { id: t.id, name: t.name, about: t.about, role, code: role === 'owner' ? t.code : t.code, members: mem.map(({ nick, role: r, pro }) => ({ nick, role: r, pro: !!pro })), libraries: libs, polls, threads, limits: this.limits(this.one('SELECT * FROM users WHERE id = ?', t.owner)) };
  }
  dropTable(u, id) { const { role } = this.member(u, id); if (role !== 'owner') fail(403, 'owner'); this.run('UPDATE tbls SET hidden = 1 WHERE id = ?', id); return { json: { ok: true } }; }
  t_leave(u, id) { const { role } = this.member(u, id); if (role === 'owner') fail(400, 'owner_leaves'); this.run('DELETE FROM members WHERE tbl = ? AND user = ?', id, u.id); return { json: { ok: true } }; }
  t_kick(u, id, b) { const { role } = this.member(u, id); if (role !== 'owner') fail(403, 'owner'); const v = this.one('SELECT id FROM users WHERE nick = ?', String(b.nick || '')); if (v && v.id !== u.id) this.run('DELETE FROM members WHERE tbl = ? AND user = ?', id, v.id); return { json: { ok: true } }; }
  t_code(u, id) { const { role } = this.member(u, id); if (role !== 'owner') fail(403, 'owner'); const code = b64u(rand(6)); this.run('UPDATE tbls SET code = ? WHERE id = ?', code, id); return { json: { code } }; }
  t_polls(u, id, b) {
    this.member(u, id); this.hit(`poll:${u.id}`, 30, 86400); const kind = b.kind === 'time' ? 'time' : 'game';
    const open = this.one('SELECT COUNT(*) AS n FROM polls WHERE tbl = ? AND closed = 0', id).n; if (open >= this.table(u, id).limits.polls) fail(402, 'limit_polls');
    const opts = (Array.isArray(b.options) ? b.options : []).slice(0, 10).map((o) => (kind === 'game' ? (QID.test(o) ? o : null) : (Number.isFinite(+o) && +o > now() - DAY && +o < now() + 120 * DAY ? +o : null))).filter((o) => o !== null);
    if ([...new Set(opts)].length < 2) fail(400, 'options');
    this.run('INSERT INTO polls(tbl, user, kind, title, options, created) VALUES (?, ?, ?, ?, ?, ?)', id, u.id, kind, clean(b.title, 100), JSON.stringify([...new Set(opts)]), now()); return { json: { ok: true } };
  }
  vote(u, pid, b) { const p = this.one('SELECT * FROM polls WHERE id = ?', pid); if (!p || p.closed) fail(404, 'poll'); this.member(u, p.tbl); const n = JSON.parse(p.options).length; const opt = b.opt | 0; if (opt < 0 || opt >= n) fail(400, 'opt');
    if (p.kind === 'game') this.run('DELETE FROM votes WHERE poll = ? AND user = ?', pid, u.id);
    if (p.kind === 'time' && this.one('SELECT 1 AS x FROM votes WHERE poll = ? AND user = ? AND opt = ?', pid, u.id, opt)) this.run('DELETE FROM votes WHERE poll = ? AND user = ? AND opt = ?', pid, u.id, opt); else this.run('INSERT OR IGNORE INTO votes(poll, user, opt) VALUES (?, ?, ?)', pid, u.id, opt);
    return { json: { ok: true } }; }
  closePoll(u, pid) { const p = this.one('SELECT * FROM polls WHERE id = ?', pid); if (!p) fail(404, 'poll'); const { role } = this.member(u, p.tbl); if (role !== 'owner' && p.user !== u.id) fail(403, 'owner'); this.run('UPDATE polls SET closed = 1 WHERE id = ?', pid); return { json: { ok: true } }; }
  t_threads(u, id, b) { this.member(u, id); this.hit(`thr:${u.id}`, 20, 86400); const title = clean(b.title, 120); if (title.length < 2) fail(400, 'title'); const g = QID.test(b.game || '') ? b.game : null; const t = now(); this.run('INSERT INTO threads(tbl, user, title, game, created, last) VALUES (?, ?, ?, ?, ?, ?)', id, u.id, title, g, t, t); const tid = this.one('SELECT last_insert_rowid() AS id').id; if (clean(b.text, 2000)) this.addPost(u, tid, b.text); return { json: { id: tid } }; }
  thread(u, tid, after) { const th = this.one('SELECT * FROM threads WHERE id = ? AND hidden = 0', tid); if (!th) fail(404, 'thread'); const { role } = this.member(u, th.tbl); return { id: th.id, tbl: th.tbl, title: th.title, game: th.game, mod: role === 'owner', posts: this.q('SELECT p.id, p.text, p.created, u.nick, p.user = ? AS mine FROM posts p JOIN users u ON u.id = p.user WHERE thread = ? AND p.hidden = 0 AND p.id > ? ORDER BY p.id LIMIT 200', u.id, tid, after) }; }
  addPost(u, tid, text) { const t = clean(text, 2000); if (!t) fail(400, 'text'); this.hit(`post5:${u.id}`, 1, 4); this.hit(`postd:${u.id}`, 300, 86400); this.run('INSERT INTO posts(thread, user, text, created) VALUES (?, ?, ?, ?)', tid, u.id, t, now()); this.run('UPDATE threads SET last = ? WHERE id = ?', now(), tid); }
  post(u, tid, b) { const th = this.one('SELECT * FROM threads WHERE id = ? AND hidden = 0', tid); if (!th) fail(404, 'thread'); this.member(u, th.tbl); this.addPost(u, tid, b.text); return { json: { ok: true } }; }
  hide(u, kind, id) {
    const row = kind === 'posts' ? this.one('SELECT p.user, th.tbl FROM posts p JOIN threads th ON th.id = p.thread WHERE p.id = ?', id) : this.one('SELECT user, tbl FROM threads WHERE id = ?', id); if (!row) fail(404, 'item');
    const { role } = this.member(u, row.tbl); if (role !== 'owner' && row.user !== u.id) fail(403, 'owner'); this.run(`UPDATE ${kind} SET hidden = 1 WHERE id = ?`, id); return { json: { ok: true } };
  }
  report(u, b) {
    const kind = ['post', 'thread', 'table', 'user'].includes(b.kind) ? b.kind : fail(400, 'kind'); const target = String(b.id || '').slice(0, 40); this.hit(`rep:${u.id}`, 30, 86400);
    this.run('INSERT OR IGNORE INTO reports(kind, target, user, reason, created) VALUES (?, ?, ?, ?, ?)', kind, target, u.id, clean(b.reason, 300), now());
    const n = this.one('SELECT COUNT(*) AS n FROM reports WHERE kind = ? AND target = ?', kind, target).n; // three different people hide a post or thread until the owner reviews it
    if (n >= 3 && kind === 'post') this.run('UPDATE posts SET hidden = 1 WHERE id = ?', +target); if (n >= 3 && kind === 'thread') this.run('UPDATE threads SET hidden = 1 WHERE id = ?', +target);
    return { json: { ok: true } };
  }

  // ---------- Pro ----------
  addPro(user, days, payment, amount) { if (payment && this.one('SELECT id FROM payments WHERE id = ?', payment)) return; const u = this.one('SELECT pro_until FROM users WHERE id = ?', user); if (!u) return; this.run('UPDATE users SET pro_until = ? WHERE id = ?', Math.max(now(), u.pro_until || 0) + days * DAY, user); if (payment) this.run('INSERT INTO payments(id, user, amount, created) VALUES (?, ?, ?, ?)', payment, user, amount, now()); }
  /** The owner's chat. A payment must not depend on it. */
  async tell(text) { try { await this.env.TELL?.(text); } catch { /* the claim stays on the owner's page */ } }
  async kaspiClaim(u, b) { this.hit(`kaspi:${u.id}`, 5, 86400); this.run('INSERT INTO claims(user, method, note, created, status) VALUES (?, ?, ?, ?, ?)', u.id, 'kaspi', clean(b.note, 200), now(), 'new'); await this.tell(`GameNexus: ${u.nick} сообщает об оплате Pro через Kaspi, ${PLANS.pro.kzt} ₸.\nПроверьте поступление и подтвердите: ${this.origin}/admin/`); return { json: { ok: true } }; }
  async paddleHook(req) {
    if (!this.env.PADDLE_SECRET) fail(503, 'paddle_off'); const body = await req.text(); const h = Object.fromEntries((req.headers.get('paddle-signature') || '').split(';').map((x) => x.split('=')));
    const key = await crypto.subtle.importKey('raw', enc.encode(this.env.PADDLE_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    if (!h.ts || Math.abs(now() / 1000 - h.ts) > 300 || !same(h.h1, hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${h.ts}:${body}`))))) fail(401, 'signature');
    const e = JSON.parse(body); if (e.event_type !== 'transaction.completed') return { json: { ok: true } };
    const d = e.data; if (!(d.items || []).some((i) => i.price?.id === PAY.paddle?.pro)) return { json: { ok: true, other: true } };
    const user = this.one('SELECT id FROM users WHERE nick = ?', String(d.custom_data?.nick || '')); if (!user) { await this.tell(`GameNexus: Paddle принял оплату ${String(d.id)}, но такого пользователя нет. Верните деньги или включите Pro вручную.`); fail(422, 'user'); } /* Paddle shows the failed notice and repeats it */ const fresh = !this.one('SELECT id FROM payments WHERE id = ?', `paddle:${d.id}`); this.addPro(user.id, PLANS.pro.days + 3, `paddle:${d.id}`, `${d.details?.totals?.total} ${d.currency_code}`); if (fresh) await this.tell(`GameNexus: оплачен Pro картой, ${(+d.details?.totals?.total || 0) / 100} ${d.currency_code}. Включён сам.`);
    return { json: { ok: true } };
  }
  admin(req, path, b, me) {
    const tok = (req.headers.get('authorization') || '').replace(/^Bearer /, ''); const byNick = me && !me.banned && ADMINS.includes(String(me.nick).toLowerCase());
    if (!byNick && (!this.env.ADMIN_TOKEN || !tok || !same(tok, this.env.ADMIN_TOKEN))) fail(401, 'admin');
    if (path === '/api/admin/overview') return { json: { users: this.one('SELECT COUNT(*) AS n FROM users').n, pro: this.one('SELECT COUNT(*) AS n FROM users WHERE pro_until > ?', now()).n, tables: this.one('SELECT COUNT(*) AS n FROM tbls WHERE hidden = 0').n, claims: this.q("SELECT c.id, c.note, c.created, c.status, u.nick FROM claims c JOIN users u ON u.id = c.user WHERE c.status = 'new' ORDER BY c.id"), reports: this.q('SELECT kind, target, COUNT(*) AS n, MAX(reason) AS reason FROM reports GROUP BY kind, target ORDER BY n DESC LIMIT 100') } };
    if (path === '/api/admin/claim') { const c = this.one('SELECT * FROM claims WHERE id = ?', b.id | 0); if (!c) fail(404, 'claim'); if (b.ok) this.addPro(c.user, PLANS.pro.days, `kaspi:${c.id}`, `${PLANS.pro.kzt} KZT`); this.run('UPDATE claims SET status = ? WHERE id = ?', b.ok ? 'ok' : 'no', c.id); return { json: { ok: true } }; }
    if (path === '/api/admin/hide') { const k = { post: 'posts', thread: 'threads', table: 'tbls' }[b.kind]; if (!k) fail(400, 'kind'); this.run(`UPDATE ${k} SET hidden = ? WHERE id = ?`, b.show ? 0 : 1, k === 'tbls' ? String(b.id) : b.id | 0); return { json: { ok: true } }; }
    if (path === '/api/admin/ban') { this.run('UPDATE users SET banned = ? WHERE nick = ?', b.unban ? 0 : 1, String(b.nick || '')); this.run('DELETE FROM sessions WHERE user = (SELECT id FROM users WHERE nick = ?)', String(b.nick || '')); return { json: { ok: true } }; }
    return fail(404, 'not_found');
  }
}

export async function respond(api, req, ip) {
  try {
    const r = await api.handle(req, ip);
    const h = new Headers({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); if (r.cookie) h.append('set-cookie', r.cookie);
    if (r.redirect) { h.set('location', r.redirect); return new Response(null, { status: 302, headers: h }); }
    h.set('content-type', 'application/json'); return new Response(JSON.stringify(r.json ?? null), { status: 200, headers: h });
  } catch (e) {
    // a failed sign-in through Steam, Discord or Google lands back on the account page with a readable message, not raw JSON
    if (req.method === 'GET' && /^\/api\/auth\/(steam|discord|google)/.test(new URL(req.url).pathname)) return new Response(null, { status: 302, headers: { location: `/en/account/?err=${encodeURIComponent(e instanceof HttpError ? e.code : 'server')}`, 'cache-control': 'no-store' } });
    if (e instanceof HttpError) return Response.json({ error: e.code }, { status: e.status, headers: { 'cache-control': 'no-store' } });
    console.log('api', String(e?.stack || e).slice(0, 400)); return Response.json({ error: 'server' }, { status: 500 });
  }
}
