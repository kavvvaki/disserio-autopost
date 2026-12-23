// Normal Life Office API. Static pages are served straight from assets; only /api/* runs this script
// (run_worker_first), so ordinary page views stay free and unlimited.
//   POST /api/test            {level 0-4, score 0-30}     anonymous test result → Global Normality Index
//   POST /api/file            {form}                      anonymous "form filed" count → index
//   GET  /api/index                                       real aggregates for the last 30 days
//   GET  /api/complaints                                  approved complaints (public book)
//   POST /api/complaints      {loc, dept, body, hp}       new complaint → waits for moderation
//   POST /api/complaints/:id/report                       3 reports hide a complaint
//   GET  /api/admin                                       moderation page (needs ADMIN_TOKEN secret)
// Nothing personal is stored: no names, no IPs (only a salted daily hash for rate limits), no cookies.
import { APPS } from '../../sites/normal-office/data.mjs';

const FORMS = new Map(APPS.map((a) => [a.slug, a.dept]));
const DEPTS = new Set(APPS.map((a) => a.dept));
const LOC = /^[a-z]{2,3}$/;
const day = (t = Date.now()) => new Date(t).toISOString().slice(0, 10);
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const bad = (reason, status = 400) => json({ ok: false, reason }, status);

async function ipHash(req, env) {
  const ip = req.headers.get('cf-connecting-ip') || '0';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ip}|${day()}|${env.SALT || 'nlo'}`));
  return [...new Uint8Array(buf).slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
// per-visitor daily limit; returns false when the limit is used up
async function allow(env, key, max) {
  const d = day();
  const row = await env.DB.prepare('INSERT INTO limits (k, n, day) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN day = ?2 THEN n + 1 ELSE 1 END, day = ?2 RETURNING n').bind(key, d).first();
  return row.n <= max;
}

// Automatic first pass. Whatever passes still waits for a person to approve it.
const URL_RE = /(https?:|www\.|\b[\p{L}\d-]+\.(com|net|org|ru|io|me|xyz|info|biz|co|app|site|online|top|ly|gg|tv|su|ua|kz|de|uk)\b|t\.me|@)/iu;
const PHONE_RE = /(\d[\s().-]*){7,}/;
const SWEAR = ['fuck', 'shit', 'cunt', 'nigg', 'faggot', 'whore', 'bitch', 'хуй', 'хуе', 'хуё', 'пизд', 'ебат', 'ебан', 'ёба', 'бляд', 'блят', 'сука', 'мудак', 'пидор', 'пидар', 'шлюх', 'puta', 'mierda', 'coño', 'scheiße', 'fotze', 'hure', 'putain', 'merde', 'salope', 'caralho', 'porra', 'cazzo', 'kurwa', 'orospu', 'siktir'];
export function screen(body) {
  const t = String(body || '').replace(/\s+/g, ' ').trim();
  if (t.length < 10) return 'short';
  if (t.length > 280) return 'long';
  if (URL_RE.test(t)) return 'link';
  if (PHONE_RE.test(t)) return 'number';
  const low = t.toLowerCase();
  if (SWEAR.some((w) => low.includes(w))) return 'words';
  if (/(.)\1{6,}/u.test(t)) return 'spam';
  return null;
}

async function index(env) {
  const since = day(Date.now() - 30 * 864e5);
  const [lv, dep, top] = await env.DB.batch([
    env.DB.prepare('SELECT level, SUM(n) n, SUM(score_sum) s FROM tests WHERE day >= ? GROUP BY level').bind(since),
    env.DB.prepare('SELECT dept, SUM(n) n FROM filings WHERE day >= ? GROUP BY dept ORDER BY n DESC').bind(since),
    env.DB.prepare('SELECT form, SUM(n) n FROM filings WHERE day >= ? GROUP BY form ORDER BY n DESC LIMIT 5').bind(since),
  ]);
  const levels = [0, 0, 0, 0, 0]; let tests = 0, sum = 0;
  for (const r of lv.results) { if (r.level >= 0 && r.level < 5) levels[r.level] = r.n; tests += r.n; sum += r.s; }
  const depts = Object.fromEntries(dep.results.map((r) => [r.dept, r.n]));
  return { days: 30, since, tests, avg: tests ? Math.round((sum / tests) * 10) / 10 : null, levels, filings: dep.results.reduce((a, r) => a + r.n, 0), depts, top: top.results.map((r) => [r.form, r.n]), at: new Date().toISOString() };
}

const ADMIN_HTML = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Модерация — Normal Life Office</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:760px;margin:24px auto;padding:0 16px;background:#f3f1ea;color:#1c241f}input,button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #9aa}button{cursor:pointer;background:#fff}li{background:#fff;border-radius:10px;padding:12px 14px;margin:10px 0;list-style:none}ul{padding:0}small{color:#667}.ok{background:#cfe9c9}.no{background:#f3d0c9}</style>
<h1>Книга жалоб: модерация</h1><p>Публикуйте только жалобы на абсурд быта. Не публикуйте имена людей, адреса, обвинения конкретных компаний и чужие данные.</p>
<p id=m>Загрузка…</p><ul id=l></ul>
<script>const $=s=>document.querySelector(s);const api=(p,o={})=>fetch('/api/admin'+p,{...o,credentials:'same-origin',headers:{'content-type':'application/json'}}).then(r=>r.json());
async function load(){const r=await api('/pending');if(!r.ok){$('#m').textContent='Нет доступа. Войдите через код на почту владельца.';return}$('#m').textContent='Ждут проверки: '+r.items.length;$('#l').innerHTML='';for(const c of r.items){const li=document.createElement('li');li.innerHTML='<small>#'+c.id+' · '+c.loc+' · '+(c.dept||'—')+' · '+new Date(c.created).toLocaleString()+(c.status!=='pending'?' · '+c.status:'')+'</small><p></p><button data-a=approve class=ok>Опубликовать</button> <button data-a=reject class=no>Отклонить</button>';li.querySelector('p').textContent=c.body;li.onclick=async e=>{const a=e.target.dataset.a;if(!a)return;await api('/'+c.id,{method:'POST',body:JSON.stringify({action:a})});li.remove();};$('#l').append(li)}}
load();</script></html>`;

// Owner login: Cloudflare Access (one-time code to the owner's e-mail) protects /api/admin*. Its signed JWT is
// verified here (RS256, audience, issuer, expiry), so a forged header gets nowhere. ADMIN_TOKEN stays as a fallback.
let CERTS = null, CERTS_AT = 0;
const b64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function accessEmail(req, env) {
  const jwt = req.headers.get('cf-access-jwt-assertion'); if (!jwt || !env.ACCESS_AUD || !env.ACCESS_TEAM) return null;
  const [h, p, sig] = jwt.split('.'); if (!sig) return null;
  const head = JSON.parse(new TextDecoder().decode(b64u(h))); const body = JSON.parse(new TextDecoder().decode(b64u(p)));
  if (!(Array.isArray(body.aud) ? body.aud : [body.aud]).includes(env.ACCESS_AUD)) return null;
  if (body.iss !== `https://${env.ACCESS_TEAM}` || !(body.exp > Date.now() / 1000)) return null;
  if (!CERTS || Date.now() - CERTS_AT > 36e5) { CERTS = (await (await fetch(`https://${env.ACCESS_TEAM}/cdn-cgi/access/certs`)).json()).keys; CERTS_AT = Date.now(); }
  const jwk = CERTS.find((k) => k.kid === head.kid); if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(sig), new TextEncoder().encode(`${h}.${p}`));
  return ok ? body.email || 'owner' : null;
}

async function admin(req, env, rest) {
  if (rest === '' && req.method === 'GET') return new Response(ADMIN_HTML, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex', 'cache-control': 'no-store' } });
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/, '');
  const byToken = env.ADMIN_TOKEN && env.ADMIN_TOKEN.length >= 16 && tok === env.ADMIN_TOKEN;
  if (!byToken && !(await accessEmail(req, env).catch(() => null))) return bad('auth', 401);
  if (rest === '/pending') {
    const r = await env.DB.prepare("SELECT id, created, loc, dept, body, status FROM complaints WHERE status IN ('pending','hidden') ORDER BY created LIMIT 100").all();
    return json({ ok: true, items: r.results });
  }
  const m = /^\/(\d+)$/.exec(rest);
  if (m && req.method === 'POST') {
    const { action } = await req.json().catch(() => ({}));
    const status = { approve: 'approved', reject: 'rejected' }[action]; if (!status) return bad('action');
    await env.DB.prepare('UPDATE complaints SET status = ?, reports = 0 WHERE id = ?').bind(status, +m[1]).run();
    return json({ ok: true });
  }
  return bad('not_found', 404);
}

async function api(req, env, path) {
  const post = req.method === 'POST';
  if (post && (req.headers.get('content-type') || '').indexOf('json') < 0) return bad('type', 415);
  const body = post ? await req.json().catch(() => null) : null;
  if (post && !body) return bad('json');
  if (path === '/api/test' && post) {
    const level = +body.level, score = +body.score;
    if (!Number.isInteger(level) || level < 0 || level > 4 || !Number.isInteger(score) || score < 0 || score > 30) return bad('value');
    if (!(await allow(env, `t:${await ipHash(req, env)}`, 20))) return json({ ok: true, counted: false });
    await env.DB.prepare('INSERT INTO tests (day, level, n, score_sum) VALUES (?1, ?2, 1, ?3) ON CONFLICT(day, level) DO UPDATE SET n = n + 1, score_sum = score_sum + ?3').bind(day(), level, score).run();
    return json({ ok: true, counted: true });
  }
  if (path === '/api/file' && post) {
    const dept = FORMS.get(String(body.form)); if (!dept) return bad('form');
    if (!(await allow(env, `f:${await ipHash(req, env)}`, 60))) return json({ ok: true, counted: false });
    await env.DB.prepare('INSERT INTO filings (day, form, dept, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(day, form) DO UPDATE SET n = n + 1').bind(day(), String(body.form), dept).run();
    return json({ ok: true, counted: true });
  }
  if (path === '/api/index' && req.method === 'GET') return json(await index(env), 200, { 'cache-control': 'public, max-age=300' });
  if (path === '/api/complaints' && req.method === 'GET') {
    const r = await env.DB.prepare("SELECT id, created, loc, dept, body FROM complaints WHERE status = 'approved' ORDER BY created DESC LIMIT 60").all();
    return json({ ok: true, items: r.results.map((c) => ({ ...c, created: day(c.created) })) }, 200, { 'cache-control': 'public, max-age=120' });
  }
  if (path === '/api/complaints' && post) {
    if (body.hp) return json({ ok: true, status: 'pending' }); // honeypot field filled → a bot; pretend success
    const loc = LOC.test(body.loc) ? body.loc : 'en'; const dept = DEPTS.has(body.dept) ? body.dept : null;
    const text = String(body.body || '').replace(/\s+/g, ' ').trim();
    const why = screen(text); if (why) return bad(why, 422);
    const h = await ipHash(req, env);
    if (!(await allow(env, `c:${h}`, 3))) return bad('limit', 429);
    await env.DB.prepare('INSERT INTO complaints (created, loc, dept, body, ip) VALUES (?, ?, ?, ?, ?)').bind(Date.now(), loc, dept, text, h).run();
    return json({ ok: true, status: 'pending' });
  }
  const rep = /^\/api\/complaints\/(\d+)\/report$/.exec(path);
  if (rep && post) {
    if (!(await allow(env, `r:${await ipHash(req, env)}`, 10))) return json({ ok: true });
    await env.DB.prepare("UPDATE complaints SET reports = reports + 1, status = CASE WHEN reports + 1 >= 3 AND status = 'approved' THEN 'hidden' ELSE status END WHERE id = ?").bind(+rep[1]).run();
    return json({ ok: true });
  }
  return bad('not_found', 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (url.pathname === '/api/admin' || url.pathname.startsWith('/api/admin/')) return admin(req, env, url.pathname.slice('/api/admin'.length));
    try { return await api(req, env, url.pathname); } catch (e) { return bad('server', 500); }
  },
};
