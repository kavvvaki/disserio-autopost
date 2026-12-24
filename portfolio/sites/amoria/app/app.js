// Amoria in the browser: compatibility, tests for two, secret match, game, full report, share cards.
import { person, quick, zodiacPair, chinesePair, numerologyPair, namesPair } from '../engine/compat.mjs';
import { TESTS, compare, level, packAnswers, unpackAnswers, LANGS, deckOf } from '../engine/tests.mjs';
import { STATS, SCENE_KEYS, ending } from '../engine/game.mjs';
import { readKey } from '../pay/key.mjs';

const CFG = JSON.parse(document.getElementById('am-config')?.textContent || '{}');
const C = CFG.c || {}; const T = CFG.t || {}; const LOC = CFG.loc || 'en';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, v) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const track = (n, p = {}) => { try { window.gtag?.('event', n, p); } catch { /* none */ } };
const toast = (m) => { const t = document.createElement('div'); t.className = 'toast'; t.role = 'status'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2400); };
const ARROW = '<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HEART = '<svg class="heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 15 2 11.4 2 7.5 2 4.5 4.4 2 7.3 2c2 0 3.6 1.1 4.7 2.9C13.1 3.1 14.7 2 16.7 2 19.6 2 22 4.5 22 7.5 22 11.4 19 15 12 20Z" fill="currentColor"/></svg>';
async function share(url, title) {
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ url, title }); return; } } catch { /* cancelled */ }
  try { await navigator.clipboard.writeText(url); toast(C.copied); } catch { prompt(C.copy, url); }
}
const bond = (s, a = '', b = '') => { const p = (157 * s) / 100; return `<figure class="bond bond-m"><svg viewBox="0 0 220 130" aria-hidden="true"><path class="bond-track" d="M10 120a100 100 0 0 1 200 0"/><path class="bond-a" d="M10 120a100 100 0 0 1 100-100" pathLength="157" stroke-dasharray="0 400" data-d="${p.toFixed(1)} 400"/><path class="bond-b" d="M210 120a100 100 0 0 0-100-100" pathLength="157" stroke-dasharray="0 400" data-d="${p.toFixed(1)} 400"/></svg><figcaption><b>${s}<small>%</small></b>${a ? `<span class="bond-names"><span>${esc(a)}</span>${HEART}<span>${esc(b)}</span></span>` : ''}</figcaption></figure>`; };
const grow = (root) => requestAnimationFrame(() => requestAnimationFrame(() => $$('[data-d]', root).forEach((p) => p.setAttribute('stroke-dasharray', p.dataset.d))));

// Share card: a 1080×1350 picture of a result, drawn on canvas so it works offline.
async function card({ title, score, a, b, lines = [] }) {
  await document.fonts?.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#FAF4F0'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#F3E3E0'; g.beginPath(); g.ellipse(W * 0.78, H * 0.18, 380, 300, -0.3, 0, 7); g.fill();
  g.fillStyle = '#5A1A2E'; g.beginPath(); g.ellipse(W * 0.1, H * 0.92, 300, 240, 0.4, 0, 7); g.fill();
  g.fillStyle = '#2E1A24'; g.font = '400 46px "Noto Serif Display", Georgia, serif'; g.fillText('Amoria', 80, 120);
  g.font = '400 56px "Noto Serif Display", Georgia, serif'; wrap(g, title, 80, 260, W - 160, 66);
  g.lineCap = 'round'; g.lineWidth = 26; g.strokeStyle = '#EBD3CF'; g.beginPath(); g.arc(W / 2, 860, 300, Math.PI, 0); g.stroke();
  const ang = (Math.PI / 2) * (score / 100);
  g.strokeStyle = '#C98C97'; g.beginPath(); g.arc(W / 2, 860, 300, Math.PI, Math.PI + ang); g.stroke();
  g.strokeStyle = '#5A1A2E'; g.beginPath(); g.arc(W / 2, 860, 300, -ang, 0); g.stroke();
  g.fillStyle = '#2E1A24'; g.textAlign = 'center'; g.font = '400 210px "Noto Serif Display", Georgia, serif'; g.fillText(`${score}%`, W / 2, 830);
  g.font = '700 40px Mulish, system-ui, sans-serif'; if (a) g.fillText(`${a}  ♥  ${b}`, W / 2, 940);
  g.font = '400 32px Mulish, system-ui, sans-serif'; g.fillStyle = '#5B4650'; lines.slice(0, 3).forEach((l, i) => g.fillText(l, W / 2, 1040 + i * 48));
  g.fillStyle = '#7D6871'; g.font = '600 28px Mulish, system-ui, sans-serif'; g.fillText(location.host, W / 2, H - 60);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  const file = new File([blob], 'amoria.png', { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer:coarse)').matches) { await navigator.share({ files: [file], title }); return; } } catch { /* fall back to download */ }
  const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'amoria.png'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 3000);
  track('am_card');
}
function wrap(g, text, x, y, max, lh) { const words = String(text).split(' '); let line = ''; for (const w of words) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, y); line = w; y += lh; } else line = t; } g.fillText(line, x, y); }

// ---------- compatibility from names and dates ----------
function compat() {
  const form = $('form[data-compat]'); const out = $('#result'); if (!form || !out || !T.compat) return;
  const P = T.compat;
  const show = (pa, pb, scroll) => {
    const r = quick(pa, pb); if (r.total == null) return;
    const lv = level(r.total);
    const part = (k, v, txt) => `<div class="cr-part${v == null ? ' off' : ''}"><span>${esc(P.parts[k])}</span><b>${v == null ? '—' : `${v}%`}</b><p>${esc(v == null ? C.soon : txt)}</p></div>`;
    const zt = pa.sign != null && pb.sign != null ? `${T.sign[pa.sign]} + ${T.sign[pb.sign]}. ${T.aspect[zodiacPair(pa.sign, pb.sign).aspect]}` : '';
    const nt = pa.life != null ? fill(P.numbersText, { a: `${pa.life} (${T.life[pa.life]})`, b: `${pb.life} (${T.life[pb.life]})` }) : '';
    const ct = pa.animal != null ? `${T.animal[pa.animal]} + ${T.animal[pb.animal]}. ${T.chineseRel[chinesePair(pa.animal, pb.animal).rel]}` : '';
    const nmt = r.names != null ? P.namesText[level(r.names)] : '';
    out.hidden = false;
    out.innerHTML = `<div class="cr-grid">${bond(r.total, pa.name, pb.name)}<div><p class="meta">${esc(fill(P.resultTitle, { a: pa.name || C.you, b: pb.name || C.partner }))}</p><p class="cr-level">${esc(P.levels[lv])}</p><p>${esc(P.levelText[lv])}</p>
<div class="cr-parts">${part('names', r.names, nmt)}${part('zodiac', r.zodiac, zt)}${part('numbers', r.numbers, nt)}${part('chinese', r.chinese, ct)}</div>
<div class="cr-act"><button class="btn wine" type="button" data-card>${esc(C.download)}</button><button class="btn ghost" type="button" data-share>${esc(C.share)}</button></div></div></div>`;
    grow(out);
    const q = new URLSearchParams({ a: pa.name, b: pb.name }); if (pa.date) q.set('da', form.da.value); if (pb.date) q.set('db', form.db.value);
    const url = `${location.origin}${location.pathname}?${q}#result`;
    $('[data-share]', out).onclick = () => share(url, document.title);
    $('[data-card]', out).onclick = () => card({ title: fill(P.resultTitle, { a: pa.name || C.you, b: pb.name || C.partner }), score: r.total, a: pa.name, b: pb.name, lines: [P.levels[lv]] });
    if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    store.set('am.pair', { a: pa.name, b: pb.name, da: form.da.value, db: form.db.value });
    track('am_compat', { total: r.total });
  };
  const read = () => [person({ name: form.a.value, date: form.da.value }), person({ name: form.b.value, date: form.db.value })];
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const [pa, pb] = read();
    if (!pa.name && !pa.date) { form.a.focus(); return; } if (!pb.name && !pb.date) { form.b.focus(); return; }
    show(pa, pb, true);
  });
  const q = new URLSearchParams(location.search); const saved = store.get('am.pair', null);
  const pre = q.get('a') || q.get('b') ? { a: q.get('a') || '', b: q.get('b') || '', da: q.get('da') || '', db: q.get('db') || '' } : saved;
  if (pre) { form.a.value = pre.a || ''; form.b.value = pre.b || ''; form.da.value = pre.da || ''; form.db.value = pre.db || ''; if (q.get('a') || q.get('b')) { const [pa, pb] = read(); show(pa, pb, location.hash === '#result'); } }
}

// ---------- tests for two ----------
function quiz() {
  const box = $('[data-test]'); if (!box) return;
  const key = box.dataset.test; const t = TESTS[key]; const U = T.ui; const qs = $$('.q', box);
  const opts = (i) => (key === 'love' ? T.loveQ[i] : T.test.q[i][1]);
  const qtext = (i) => (key === 'love' ? `${T.loveQ[i][0]} / ${T.loveQ[i][1]}` : T.test.q[i][0]);
  const q = new URLSearchParams(location.search);
  const theirs = q.get('p') ? unpackAnswers(q.get('p'), t.q) : null; const theirName = (q.get('n') || '').slice(0, 40);
  const mine = q.get('q') ? unpackAnswers(q.get('q'), t.q) : null; const myName = (q.get('m') || '').slice(0, 40);
  const bar = $('.qb-fill', box), prev = $('[data-prev]', box), next = $('[data-next]', box), res = $('.quiz-result', box), inv = $('.quiz-invite', box);
  let at = 0; const ans = Array(t.q).fill(null);
  box.classList.add('ready');
  const go = (i) => { at = Math.max(0, Math.min(t.q - 1, i)); qs.forEach((el, j) => el.classList.toggle('on', j === at)); bar.style.width = `${(ans.filter((x) => x != null).length / t.q) * 100}%`; prev.disabled = at === 0; next.textContent = at === t.q - 1 ? C.go : C.next; next.disabled = ans[at] == null; };
  if (theirs && !mine) { inv.hidden = false; inv.innerHTML = `<p class="lead">${esc(fill(U.partnerStart, { a: theirName || C.partner }))}</p>`; }
  qs.forEach((el, i) => $$('input', el).forEach((inp) => inp.addEventListener('change', () => { ans[i] = +inp.value; go(i); if (i < t.q - 1) setTimeout(() => go(i + 1), 260); else next.disabled = false; })));
  prev.onclick = () => go(at - 1);
  next.onclick = () => { if (ans[at] == null) return; if (at < t.q - 1) return go(at + 1); finish(); };
  const finish = () => {
    box.classList.remove('ready'); qs.forEach((el) => { el.hidden = true; }); $('.quiz-bar', box).hidden = true; inv.hidden = true;
    if (theirs) result(theirs, theirName, ans, '', true); else invite(ans);
    track('am_test_done', { key, partner: !!theirs });
  };
  const invite = (a) => {
    res.hidden = false; const own = key === 'love' ? loveTop(a) : '';
    res.innerHTML = `<h2>${esc(U.invite)}</h2><p class="lead">${esc(U.inviteLead)}</p>${own}<label><span>${esc(C.name)}</span><input name="me" maxlength="40" placeholder="${esc(C.namePh)}" value="${esc(store.get('am.pair', {}).a || '')}"></label>
<div class="linkbox"><input readonly aria-label="link"><button class="btn wine" type="button" data-sharelink>${esc(C.share)}</button></div><p class="meta">${esc(U.waiting)}</p>`;
    const inp = $('input[name=me]', res), link = $('.linkbox input', res);
    const upd = () => { link.value = `${location.origin}${location.pathname}?p=${packAnswers(a)}&n=${encodeURIComponent(inp.value.trim())}`; };
    inp.addEventListener('input', upd); upd();
    $('[data-sharelink]', res).onclick = () => { upd(); share(link.value, document.title); };
    store.set(`am.t.${key}`, { a, b: null, n: inp.value.trim() });
  };
  const loveTop = (a) => { const p = compare('love', a, a).a; const i = p.indexOf(Math.max(...p)); return `<p class="cr-level">${esc(T.langs[i][0])}</p><p>${esc(T.langs[i][1])}</p>`; };
  const result = (A, an, B, bn, iAmB) => {
    res.hidden = false; const r = compare(key, A, B); const nameA = an || C.partner, nameB = bn || C.you;
    const lv = level(r.score);
    let detail = '';
    if (key === 'love') {
      const max = Math.max(...r.a, ...r.b, 1);
      detail = `<p class="lead">${esc(r.topA === r.topB ? fill(U.bothTop, { x: T.langs[r.topA][0].toLocaleLowerCase(LOC) }) : fill(U.diffTop, { a: nameA, b: nameB, x: T.langs[r.topA][0].toLocaleLowerCase(LOC), y: T.langs[r.topB][0].toLocaleLowerCase(LOC) }))}</p>
<div class="langbars">${LANGS.map((_, i) => `<div class="langbar"><span>${esc(T.langs[i][0])}</span><i style="width:${(r.a[i] / max) * 100}%" title="${esc(nameA)}"></i><i class="b" style="width:${(r.b[i] / max) * 100}%" title="${esc(nameB)}"></i></div>`).join('')}</div>`;
    } else {
      const li = (i) => `<li>${esc(qtext(i))}<small>${esc(fill(U.yourAnswer, { a: nameA, x: opts(i)[A[i]] }))} · ${esc(fill(U.yourAnswer, { a: nameB, x: opts(i)[B[i]] }))}</small></li>`;
      detail = `<p class="lead">${esc(T.test.verdict[lv])}</p><div class="res-cols"><div><h3>${esc(U.match)}</h3><ul>${r.close.slice(0, 3).map(li).join('') || '<li>—</li>'}</ul></div><div><h3>${esc(U.apart)}</h3><ul>${r.apart.slice(0, 3).map(li).join('') || '<li>—</li>'}</ul></div></div>
<div class="locked-note"><span>${esc(T.report.locked)}</span><a class="chip" href="/${LOC}/full-report/">${esc(C.more)}${ARROW}</a></div>`;
    }
    const url = `${location.origin}${location.pathname}?p=${packAnswers(A)}&n=${encodeURIComponent(an)}&q=${packAnswers(B)}&m=${encodeURIComponent(bn || store.get('am.pair', {}).a || '')}`;
    res.innerHTML = `<div class="res-top">${bond(r.score, nameA, nameB)}<div><p class="meta">${esc(fill(U.resultPair, { a: nameA, b: nameB }))}</p><h2>${esc(T.cat[0])}: ${esc(T.compat.levels[lv])}</h2></div></div>${detail}
<div class="res-act"><button class="btn wine" type="button" data-card>${esc(C.download)}</button><button class="btn ghost" type="button" data-share>${esc(C.share)}</button><a class="btn ghost" href="${location.pathname}">${esc(C.again)}</a></div>`;
    grow(res);
    $('[data-share]', res).onclick = () => share(url, document.title);
    $('[data-card]', res).onclick = () => card({ title: `${T.cat[0]}`, score: r.score, a: nameA, b: nameB, lines: [T.compat.levels[lv]] });
    store.set(`am.t.${key}`, { a: A, b: B, n: an, m: bn });
    if (iAmB) history.replaceState(null, '', url);
  };
  if (theirs && mine) { box.classList.remove('ready'); qs.forEach((el) => { el.hidden = true; }); $('.quiz-bar', box).hidden = true; result(theirs, theirName, mine, myName, false); return; }
  go(0);
}

// ---------- secret match (server keeps the answers; only matches come back) ----------
async function api(path, body) {
  const r = await fetch(`/api/match${path}`, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  if (!r.ok) throw Object.assign(new Error(String(r.status)), { status: r.status }); return r.json();
}
function secret() {
  const box = $('[data-secret]'); if (!box) return;
  const S = T.secret; const deck = CFG.deck; const full = !!access.key;
  const q = new URLSearchParams(location.search); const room = q.get('r'), tok = q.get('t');
  const gate = () => { box.innerHTML = `<div class="secret-box gate"><p class="lead">${esc(C.adultAsk)}</p><div class="btns"><button class="btn wine" type="button" data-y>${esc(C.adultYes)}</button><a class="btn ghost" href="/${LOC}/">${esc(C.adultNo)}</a></div></div>`; $('[data-y]', box).onclick = () => { store.set('am.adult', 1); render(); }; };
  const list = (items) => `<ol class="wish-list">${items.map((i) => `<li class="wish"><p>${esc(T.wishes[i])}</p><div class="ynm" role="radiogroup" aria-label="${esc(T.wishes[i])}">${[[2, C.yes], [1, C.maybe], [0, C.no]].map(([v, l]) => `<label><input type="radio" name="w${i}" value="${v}"><span>${esc(l)}</span></label>`).join('')}</div></li>`).join('')}</ol>`;
  const collect = (items) => { const a = Array(CFG.total).fill(null); items.forEach((i) => { const c = $(`input[name=w${i}]:checked`, box); if (c) a[i] = +c.value; }); return a; };
  const moreNote = () => (full ? '' : `<div class="locked-note"><span>${esc(fill(S.more, { n: deckOf(deck, true).length - deckOf(deck, false).length }))}</span><a class="chip" href="/${LOC}/full-report/">${esc(C.more)}${ARROW}</a></div>`);
  const render = () => {
    if (box.hasAttribute('data-adult') && !store.get('am.adult', 0)) return gate();
    if (room && tok) return joinOrShow();
    const items = deckOf(deck, full);
    box.innerHTML = `<div class="secret-box"><label><span>${esc(S.yourName)}</span><input name="me" maxlength="40" placeholder="${esc(C.namePh)}"></label>${list(items)}<p class="meta">${esc(fill(S.free, { n: items.length }))}</p>${moreNote()}<div class="res-act"><button class="btn wine" type="button" data-create>${esc(S.create)}${ARROW}</button></div><p class="key-msg" aria-live="polite"></p></div>`;
    $('[data-create]', box).onclick = async () => {
      const name = $('input[name=me]', box).value.trim(); const a = collect(items); if (!a.some((x) => x != null)) { toast(S.start); return; }
      try {
        const r = await api('', { name, deck, answers: packAnswers(a), key: access.key || '' });
        store.set('am.secret', r);
        const partner = `${location.origin}${location.pathname}?r=${r.room}&t=${r.b}`; const mine = `${location.origin}${location.pathname}?r=${r.room}&t=${r.a}`;
        box.innerHTML = `<div class="secret-box"><h2>${esc(S.send)}</h2><div class="linkbox"><input readonly value="${esc(partner)}" aria-label="link"><button class="btn wine" type="button" data-s>${esc(C.share)}</button></div><p class="meta">${esc(S.wait)}</p><p class="res-act"><a class="btn ghost" href="${esc(mine)}">${esc(S.done)}</a></p></div>`;
        $('[data-s]', box).onclick = () => share(partner, document.title);
        track('am_secret_create', { deck });
      } catch { $('.key-msg', box).textContent = S.error; }
    };
  };
  const joinOrShow = async () => {
    try {
      const st = await api(`/${room}?t=${encodeURIComponent(tok)}`);
      if (st.role === 'b' && !st.answered) {
        const items = deckOf(st.deck, st.full || full);
        box.innerHTML = `<div class="secret-box"><p class="lead">${esc(fill(S.partner, { a: st.from || C.partner }))}</p><label><span>${esc(S.yourName)}</span><input name="me" maxlength="40" placeholder="${esc(C.partnerPh)}"></label>${list(items)}<div class="res-act"><button class="btn wine" type="button" data-send>${esc(S.done)}${ARROW}</button></div><p class="key-msg" aria-live="polite"></p></div>`;
        $('[data-send]', box).onclick = async () => {
          const a = collect(items); if (!a.some((x) => x != null)) return;
          try { await api(`/${room}/answer`, { t: tok, name: $('input[name=me]', box).value.trim(), answers: packAnswers(a), key: access.key || '' }); joinOrShow(); track('am_secret_answer'); } catch { $('.key-msg', box).textContent = S.error; }
        };
        return;
      }
      if (!st.ready) { box.innerHTML = `<div class="secret-box"><h2>${esc(S.send)}</h2><p class="meta">${esc(S.wait)}</p><div class="linkbox"><input readonly value="${esc(`${location.origin}${location.pathname}?r=${room}&t=${st.partnerToken || ''}`)}" aria-label="link"><button class="btn wine" type="button" data-s>${esc(C.share)}</button></div></div>`; $('[data-s]', box).onclick = () => share($('.linkbox input', box).value, document.title); return; }
      const m = st.matches || [];
      box.innerHTML = `<div class="secret-box"><h2>${esc(S.done)}</h2><p class="meta">${esc(st.from || '')} ${HEART} ${esc(st.to || '')}</p>${m.length ? `<ul class="matches">${m.map(([i, k]) => `<li class="${k}" title="${esc(k === 'yes' ? S.yes : S.maybe)}">${esc(T.wishes[i])}</li>`).join('')}</ul>` : `<p class="lead">${esc(S.none)}</p>`}${st.full ? '' : moreNote()}<div class="res-act"><button class="btn ghost" type="button" data-s>${esc(C.share)}</button><a class="btn ghost" href="${location.pathname}">${esc(C.again)}</a></div></div>`;
      $('[data-s]', box).onclick = () => share(location.href, document.title);
    } catch (e) { box.innerHTML = `<div class="secret-box"><p class="lead">${esc(e.status === 404 || e.status === 410 ? S.expired : S.error)}</p><a class="btn ghost" href="${location.pathname}">${esc(C.again)}</a></div>`; }
  };
  render();
}

// ---------- zodiac picker ----------
function zpick() {
  const f = $('[data-zpick]'); if (!f) return; const go = $('[data-zgo]', f); const P = CFG.pairs;
  const upd = () => { const a = +f.querySelector('[name=a]').value, b = +f.querySelector('[name=b]').value; go.href = `${CFG.base}${P[Math.min(a, b)]}-${P[Math.max(a, b)]}/`; };
  $$('select', f).forEach((s) => s.addEventListener('change', upd)); upd();
}

// ---------- game ----------
function game() {
  const box = $('[data-game]'); if (!box) return; const G = T.game; const stage = $('.g-stage', box);
  let s, year, order;
  const bars = () => STATS.forEach((k) => { $(`.g-${k} .g-bar i`, box).style.width = `${Math.max(0, Math.min(100, s[k]))}%`; });
  const start = () => { s = { love: 60, money: 50, calm: 55 }; year = 0; order = [...SCENE_KEYS].sort(() => Math.random() - 0.5).slice(0, 10); bars(); turn(); track('am_game_start'); };
  const turn = () => {
    if (year >= 10 || STATS.some((k) => s[k] <= 0)) return end();
    const k = order[year]; const [qq, ...an] = G.scenes[k];
    stage.innerHTML = `<p class="q-n">${esc(fill(G.year, { n: year + 1 }))}</p><h2>${esc(qq)}</h2><div class="opts">${an.map((a, i) => `<button class="opt" type="button" data-i="${i}">${esc(a)}</button>`).join('')}</div>`;
    $$('button.opt', stage).forEach((b) => { b.onclick = () => { CFG.scenes[k][+b.dataset.i].forEach((d, j) => { s[STATS[j]] += d; }); year++; bars(); turn(); }; });
    $('button.opt', stage)?.focus({ preventScroll: true });
  };
  const end = () => {
    const e = ending(s, year); const [h, d] = G.endings[e];
    stage.innerHTML = `<p class="q-n">${esc(fill(G.lasted, { n: year }))}</p><h2>${esc(h)}</h2><p class="lead">${esc(d)}</p><div class="res-act"><button class="btn wine" type="button" data-card>${esc(C.download)}</button><button class="btn ghost" type="button" data-again>${esc(C.again)}</button></div>`;
    $('[data-again]', stage).onclick = start;
    $('[data-card]', stage).onclick = () => card({ title: `${G.h1}: ${h}`, score: Math.round((Math.max(0, s.love) + Math.max(0, s.money) + Math.max(0, s.calm)) / 3), lines: [d.split('. ')[0]] });
    track('am_game_end', { e });
  };
  $('[data-gstart]', box).onclick = start;
}

// ---------- full report: key, purchase, view ----------
const access = { key: null };
async function loadKey() {
  const k = store.get('am.key', null); if (!k || !CFG.pay?.publicKey) return;
  if (await readKey(k, CFG.pay.publicKey)) access.key = k;
}
function report() {
  const box = $('[data-buy]'); if (!box) return; const R = T.report; const P = CFG.pay;
  const btns = $('[data-buy-btns]', box);
  if (P.on) {
    const order = store.get('am.order', null) || [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); store.set('am.order', order);
    if (P.ways.card && P.paddle?.token) {
      btns.insertAdjacentHTML('beforeend', `<button class="btn wine" type="button" data-paddle>${esc(R.buy)} · ${esc(R.card)}</button>`);
      $('[data-paddle]', btns).onclick = () => {
        const open = () => { window.Paddle.Environment.set(P.paddle.env === 'sandbox' ? 'sandbox' : 'production'); window.Paddle.Initialize({ token: P.paddle.token }); window.Paddle.Checkout.open({ items: [{ priceId: P.paddle.prices.report, quantity: 1 }], customData: { order }, settings: { locale: LOC, successUrl: `${location.origin}${location.pathname}?paid=1` } }); track('am_checkout', { way: 'card' }); };
        if (window.Paddle) return open(); const sc = document.createElement('script'); sc.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; sc.onload = open; document.head.append(sc);
      };
    }
    if (P.ways.kz) btns.insertAdjacentHTML('beforeend', `<a class="btn ghost" href="${P.api}/start/kz?o=${order}&plan=report&l=${LOC}">${esc(R.kz)}</a>`);
    // Back from the payment page: collect the key for this order.
    if (new URLSearchParams(location.search).get('paid')) fetch(`${P.api}/key?o=${order}`).then((r) => (r.ok ? r.json() : null)).then(async (j) => { if (j?.key && await readKey(j.key, P.publicKey)) { store.set('am.key', j.key); access.key = j.key; toast(R.keyOk); view(); } }).catch(() => {});
  }
  $('[data-keyform]').addEventListener('submit', async (e) => {
    e.preventDefault(); const v = e.target.key.value.trim(); const msg = $('.key-msg', e.target);
    if (P.publicKey && await readKey(v, P.publicKey)) { store.set('am.key', v); access.key = v; msg.textContent = R.keyOk; view(); } else msg.textContent = R.keyBad;
  });
  const view = () => {
    const v = $('[data-report]'); if (!v || !access.key) return; v.hidden = false;
    const rows = Object.keys(TESTS).map((k) => { const d = store.get(`am.t.${k}`, null); const r = d?.a && d?.b ? compare(k, d.a, d.b) : null; return `<div class="rv-cat"><span>${esc(T.cats[k][0])}</span><b>${r?.score != null ? `${r.score}%` : '—'}</b><p>${esc(r?.score != null && T.tests[k].verdict ? T.tests[k].verdict[level(r.score)] : T.cats[k][1])}</p></div>`; }).join('');
    v.innerHTML = `<h2>${esc(R.h1)}</h2><div class="rv-cats">${rows}</div><h2 style="margin-top:40px">${esc(R.cards)}</h2><ul class="convo">${R.cardList.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="res-act"><button class="btn wine" type="button" onclick="print()">${esc(C.print)}</button></p>`;
    $('.report-cards')?.setAttribute('hidden', '');
  };
  view();
}

(async () => {
  document.documentElement.classList.remove('no-js');
  document.addEventListener('click', (e) => { $$('details.lang[open],details.burger[open]').forEach((d) => { if (!d.contains(e.target)) d.removeAttribute('open'); }); });
  await loadKey().catch(() => {});
  compat(); quiz(); secret(); zpick(); game(); report();
  $$('.bond').forEach((b) => b.classList.add('in'));
})();
