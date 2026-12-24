// Hero "name stage": one name in many writing systems. Cycles forms, morphs letters, plays the device voice
// with a wave drawn from the name's own letters (vowels tall, consonants short) — a syllable rhythm, not audio data.
import { $, $$, esc, U, nf, speak, scriptName } from './core.js';

const VOW = /[aeiouyàáâãäåæèéêëìíîïòóôõöøùúûüýÿœаеёиоуыэюяіїєαεηιουωאאוי]/i;
export function initStage(el) {
  const items = JSON.parse(el.dataset.stage);
  const nameEl = $('[data-st-name]', el), formsEl = $('[data-st-forms]', el), ipaEl = $('[data-st-ipa]', el), factsEl = $('[data-st-facts]', el), cv = $('[data-st-wave]', el), btn = $('[data-st-play]', el);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let it = 0, fi = 0, timer = null, paused = false, speaking = false, level = 0;
  const ctx = cv.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
  const size = () => { const w = cv.clientWidth || 300; cv.width = w * dpr; cv.height = 48 * dpr; };
  size(); addEventListener('resize', size);
  const bars = (word) => [...word].filter((c) => c.trim()).map((c) => (VOW.test(c) ? 1 : /\p{L}/u.test(c) ? 0.45 : 0.25));
  let pattern = bars(items[0].f[0][0]);
  const draw = (t) => {
    const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
    const n = 48; const bw = W / n; ctx.fillStyle = speaking ? '#D7ED73' : 'rgba(255,255,255,.55)';
    for (let i = 0; i < n; i++) {
      const p = pattern[Math.floor((i / n) * pattern.length)] || 0.3;
      const wob = speaking ? 0.55 + 0.45 * Math.sin(t / 90 + i * 0.7) * level : 1;
      const h = Math.max(2 * dpr, p * H * 0.85 * wob * (0.75 + 0.25 * Math.sin(i * 1.7)));
      ctx.fillRect(i * bw + bw * 0.2, (H - h) / 2, bw * 0.6, h);
    }
  };
  let raf = 0; const loop = (t) => { level += ((speaking ? 1 : 0) - level) * 0.08; draw(t); raf = speaking || level > 0.02 ? requestAnimationFrame(loop) : 0; };
  draw(0);
  const setForm = (i) => {
    fi = i; $$('li', formsEl).forEach((li, j) => li.classList.toggle('on', j === i));
    const f = items[it].f[i]; pattern = bars(f[0]); draw(0);
  };
  const renderItem = () => {
    const s = items[it];
    nameEl.textContent = s.name; nameEl.href = s.url;
    formsEl.innerHTML = s.f.map(([v, sc, l], j) => `<li data-sc="${sc}"${j === 0 ? ' class="on"' : ''}><span class="v"${l ? ` lang="${l}"` : ''}>${esc(v)}</span><small>${esc(scriptName(sc))}</small></li>`).join('');
    ipaEl.textContent = s.ipa ? `/${s.ipa}/` : '';
    const dd = $$('dd', factsEl); dd[0].textContent = s.o || U.prof.unknown; dd[1].textContent = s.peak || '—'; dd[2].textContent = nf.format(s.b);
    fi = 0; pattern = bars(s.f[0][0]); draw(0);
  };
  const next = () => {
    if (paused || speaking || document.hidden) return;
    const s = items[it];
    if (fi + 1 < Math.min(s.f.length, 7)) { setForm(fi + 1); return; }
    if (reduce) { it = (it + 1) % items.length; renderItem(); return; }
    el.classList.add('swap');
    setTimeout(() => { it = (it + 1) % items.length; renderItem(); el.classList.remove('swap'); }, 520);
  };
  const start = () => { clearInterval(timer); timer = setInterval(next, 2400); };
  start();
  el.addEventListener('mouseenter', () => { paused = true; }); el.addEventListener('mouseleave', () => { paused = false; });
  el.addEventListener('focusin', () => { paused = true; }); el.addEventListener('focusout', () => { paused = false; });
  formsEl.addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li) return; setForm($$('li', formsEl).indexOf(li)); paused = true; });
  btn.addEventListener('click', () => {
    if (speaking) { speechSynthesis.cancel(); return; }
    const f = items[it].f[fi];
    const ok = speak(f[0], f[2] || 'en', { onstart: () => { speaking = true; btn.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>'; btn.setAttribute('aria-label', U.home.pause); if (!raf) raf = requestAnimationFrame(loop); }, onend: () => { speaking = false; btn.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>'; btn.setAttribute('aria-label', U.home.play); if (!raf) raf = requestAnimationFrame(loop); } });
    if (!ok) btn.disabled = true;
  });
}
