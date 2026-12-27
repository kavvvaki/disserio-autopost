// On every page: the theme, open lists, the daily allowance and notices about finished work. No text of a document passes here.
import { pass, quota } from './model.js'; import { store } from './db.js';
const K = JSON.parse(document.getElementById('kit').textContent), $ = (s) => document.querySelector(s), num = (n) => new Intl.NumberFormat(`${K.loc}-u-nu-latn`).format(n), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
addEventListener('click', (e) => document.querySelectorAll('details.drop[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; })); addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('details.drop[open]').forEach((d) => { d.open = false; }); });
/** The allowance is asked for when the page has rested: it must not hold up anything. */
export async function left(fresh) { const q = await quota(fresh); if (!q) return; const d = $('#quota'); d.hidden = false; d.querySelector('b').textContent = q.pass ? K.endless : num(q.left + (q.pack || 0)); const p = $('#qpack'); p.hidden = !q.pack; if (q.pack) p.textContent = K.pack.replace('{n}', num(q.pack)); }
const said = () => { try { return +localStorage.getItem('tx-seen') || 0; } catch { return 0; } };
export async function bell() { const L = (await store.all('log')).sort((a, b) => b.t - a.t).slice(0, 6), b = $('#bell'); b.querySelector('u').hidden = !L.some((x) => x.t > said()); if (L.length) b.querySelector('.say').innerHTML = L.map((x) => `<p><a href="${esc(link(x))}">${esc(x.name || K.tools[x.tool] || '')}</a><br>${esc(K.tools[x.tool] || '')}${x.res ? `: ${esc(res(x.res))}` : ''}</p>`).join(''); }
const res = (r) => (K.r[r.k] || '').replace('{n}', num(r.n ?? 0)), link = (x) => (x.res?.k === 'file' || !x.id0 ? K.url[x.tool] || K.url.hist : `${K.url[x.tool] || K.url.hist}?doc=${encodeURIComponent(x.id0)}`);
$('#bell').addEventListener('toggle', (e) => { if (e.target.open) { try { localStorage.setItem('tx-seen', Date.now()); } catch { /* no storage */ } $('#bell u').hidden = true; } });
addEventListener('tx-left', () => left(true)); addEventListener('tx-log', bell); (window.requestIdleCallback || setTimeout)(() => { left(); bell(); });

/** Characters have run out in any tool: what happened and where a pack is bought. */
addEventListener('tx-limit', () => { if (document.getElementById('lim') || new URLSearchParams(location.search).has('buy')) return; const d = document.createElement('dialog'); d.id = 'lim'; d.innerHTML = `<p>${esc(K.none)}</p><div class="row"><a class="btn go" href="${esc(K.buy)}">${esc(K.packH)}</a><button type="button" class="btn">×</button></div>`; d.querySelector('button').onclick = () => d.close(); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); });

/* ---------- the account: packs and free access follow the person to any device ---------- */
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* no storage */ } } };
const me = $('#me'), face = () => { const u = window.Disserio?.user; me.classList.toggle('on', !!u); me.querySelector('span').textContent = u ? u.mail[0].toUpperCase() : window.Disserio.words.in; me.setAttribute('aria-label', u ? `${window.Disserio.words.open}: ${u.mail}` : window.Disserio.words.in); };
let syncing = false;
/** Free access for the owner's own addresses: asked once per tab, only after a sign-in with Google. */
async function free() { try { if (sessionStorage.getItem('tx-me')) return ''; sessionStorage.setItem('tx-me', '1'); return (await (await fetch('/api/pass', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"me":true}' })).json()).pass || ''; } catch { return ''; } }
async function sync() { const A = window.Disserio; if (!A?.user || syncing) return; syncing = true; try { const far = (await A.get('textavera')) || {}, mine = JSON.parse(ls.get('tx-wallet') || '[]'), all = [...new Map([...(far.wallet || []), ...mine].filter((x) => x?.id && x.key).map((x) => [x.id, { id: x.id, key: x.key }])).values()].slice(-100), pw = pass() || far.pass || (A.user.google ? await free() : ''); if (JSON.stringify([far.wallet || [], far.pass || '']) !== JSON.stringify([all, pw])) await A.put('textavera', { wallet: all, pass: pw }); if (all.length !== mine.length || pw !== pass()) { ls.set('tx-wallet', JSON.stringify(all)); if (pw) ls.set('tx-pass', pw); await left(true); dispatchEvent(new Event('tx-synced')); } } catch (e) { console.info(e); } syncing = false; }
me.addEventListener('click', (e) => { if (window.Disserio && !window.Disserio.user) { e.preventDefault(); window.Disserio.open(); } });
addEventListener('dx-account', () => { face(); sync(); }); addEventListener('tx-left', sync);
// The next person at this computer must not get the packs of the one who has signed out.
addEventListener('dx-out', () => { ls.set('tx-wallet', null); ls.set('tx-pass', null); left(true); });
import(/^localhost$/.test(location.hostname) ? 'http://localhost:8792/account.js' : 'https://id.disserio.com/account.js').catch(() => { /* without it the site works as before */ });
