// Tintory tools: palette generator, contrast checker, converter, image picker, gradient maker. All in the browser.
import { hexToRgb, rgbToHex, hslToRgb, rgbToHsl, rotate, contrast, textOn, fmt, oklch, oklabToRgb, clamp, mix } from '../color.mjs';

const cfg = JSON.parse(document.getElementById('tt-config')?.textContent || '{}');
const $ = (root, s) => root.querySelector(s);
const swatch = (rgb, locked) => { const hex = fmt.hex(rgb); return `<li style="--c:${hex};--t:${textOn(rgb)}"><button type="button" data-copy="${hex}"><span>${hex}</span></button>${locked !== undefined ? `<button type="button" class="lock${locked ? ' on' : ''}" data-lock aria-pressed="${locked}">${locked ? '●' : '○'}</button>` : ''}</li>`; };

// Parses #hex, rgb(), hsl() and bare "r g b" input.
export function parse(s) {
  s = String(s).trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/); if (m) return hexToRgb(m[1]);
  m = s.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/) || s.match(/^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/); if (m) return [m[1], m[2], m[3]].map((v) => clamp(+v, 0, 255));
  m = s.match(/^hsla?\(\s*([\d.]+)[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/); if (m) return hslToRgb(+m[1], +m[2], +m[3]);
  return null;
}

const tool = document.querySelector('[data-tool]');
const kind = tool?.dataset.tool;

if (kind === 'palette') {
  const out = $(tool, '[data-out]'); const base = $(tool, '[data-base]'); const mode = $(tool, '[data-mode]');
  let cols = []; let locks = [false, false, false, false, false];
  const make = (rgb, m) => {
    const [h, s, l] = rgbToHsl(...rgb); const j = () => (Math.random() - 0.5) * 16;
    if (m === 'monochrome') return [18, 34, 50, 66, 82].map((L) => hslToRgb(h, clamp(s + j(), 10, 95), L));
    const deg = { analogous: [-40, -20, 0, 20, 40], complementary: [0, 15, 180, 195, 165], triadic: [0, 120, 240, 20, 140], tetradic: [0, 90, 180, 270, 45] }[m];
    return deg.map((dg, i) => { const c = rotate(rgb, dg + j()); const [hh, ss] = rgbToHsl(...c); return hslToRgb(hh, ss, clamp(l + (i - 2) * 9 + j(), 12, 90)); });
  };
  const gen = () => { const next = make(hexToRgb(base.value), mode.value); cols = cols.length ? cols.map((c, i) => (locks[i] ? c : next[i])) : next; out.innerHTML = cols.map((c, i) => swatch(c, locks[i])).join(''); };
  out.addEventListener('click', (e) => { const b = e.target.closest('[data-lock]'); if (!b) return; const i = [...out.children].indexOf(b.closest('li')); locks[i] = !locks[i]; out.innerHTML = cols.map((c, k) => swatch(c, locks[k])).join(''); });
  $(tool, '[data-gen]').addEventListener('click', gen); base.addEventListener('input', () => { cols = []; gen(); }); mode.addEventListener('change', () => { cols = []; gen(); });
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !/input|select|button/i.test(document.activeElement?.tagName || '')) { e.preventDefault(); gen(); } });
  gen();
}

if (kind === 'contrast') {
  const fg = $(tool, '[data-fg]'), bg = $(tool, '[data-bg]'), prev = $(tool, '[data-prev]'), ratio = $(tool, '[data-ratio]'), checks = $(tool, '[data-checks]');
  const run = () => {
    const r = contrast(hexToRgb(fg.value), hexToRgb(bg.value)); prev.style.color = fg.value; prev.style.background = bg.value;
    ratio.textContent = `${r.toFixed(2)} : 1`;
    checks.innerHTML = [['AA', 4.5], ['AAA', 7], ['AA large', 3], ['AAA large', 4.5], ['UI 1.4.11', 3]].map(([n, t]) => `<li class="${r >= t ? 'ok' : 'no'}"><b>${n}</b> ${t}:1 ${r >= t ? '✓' : '✕'}</li>`).join('');
  };
  $(tool, '[data-swap]').addEventListener('click', () => { [fg.value, bg.value] = [bg.value, fg.value]; run(); });
  fg.addEventListener('input', run); bg.addEventListener('input', run); run();
}

if (kind === 'converter') {
  const inp = $(tool, '[data-in]'), out = $(tool, '[data-out]'), dot = $(tool, '[data-dot]');
  const run = () => { const rgb = parse(inp.value); inp.toggleAttribute('aria-invalid', !rgb); if (!rgb) return; dot.style.background = fmt.hex(rgb); out.innerHTML = Object.keys(fmt).map((k) => `<div><dt>${k.toUpperCase()}</dt><dd><code>${fmt[k](rgb)}</code><button type="button" class="cp" data-copy="${fmt[k](rgb)}">⧉</button></dd></div>`).join(''); };
  inp.addEventListener('input', run); run();
}

if (kind === 'picker') {
  const file = $(tool, '[data-file]'), drop = $(tool, '[data-drop]'), cv = $(tool, '[data-canvas]'), out = $(tool, '[data-out]'); const ctx = cv.getContext('2d', { willReadFrequently: true });
  const picked = [];
  const show = (img) => {
    const w = Math.min(960, img.naturalWidth); cv.width = w; cv.height = Math.round((img.naturalHeight / img.naturalWidth) * w); ctx.drawImage(img, 0, 0, cv.width, cv.height); cv.hidden = false;
    // A starting palette: k-means on a 64×64 sample.
    const s = document.createElement('canvas'); s.width = s.height = 64; const sx = s.getContext('2d'); sx.drawImage(img, 0, 0, 64, 64); const px = sx.getImageData(0, 0, 64, 64).data;
    const pts = []; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) pts.push([px[i], px[i + 1], px[i + 2]]);
    let cent = Array.from({ length: 6 }, (_, i) => pts[Math.floor((i / 6) * pts.length)] || [0, 0, 0]);
    for (let it = 0; it < 8; it++) { const sum = cent.map(() => [0, 0, 0, 0]); for (const p of pts) { let b = 0, bd = 1e9; cent.forEach((c, k) => { const dd = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (dd < bd) { bd = dd; b = k; } }); const t = sum[b]; t[0] += p[0]; t[1] += p[1]; t[2] += p[2]; t[3]++; } cent = sum.map((t, k) => (t[3] ? [t[0] / t[3], t[1] / t[3], t[2] / t[3]] : cent[k])); }
    picked.length = 0; picked.push(...cent); out.innerHTML = picked.map((c) => swatch(c)).join('');
  };
  const open = (f) => { if (!f || !/^image\//.test(f.type)) return; const img = new Image(); img.onload = () => { show(img); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); };
  file.addEventListener('change', () => open(file.files[0]));
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); open(e.dataTransfer.files[0]); });
  cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(); const x = Math.floor(((e.clientX - r.left) / r.width) * cv.width), y = Math.floor(((e.clientY - r.top) / r.height) * cv.height); const p = ctx.getImageData(x, y, 1, 1).data; picked.unshift([p[0], p[1], p[2]]); picked.length = Math.min(picked.length, 12); out.innerHTML = picked.map((c) => swatch(c)).join(''); });
}

if (kind === 'gradient') {
  const [a, b, c] = ['[data-a]', '[data-b]', '[data-c]'].map((s) => $(tool, s)); const ang = $(tool, '[data-angle]'), sp = $(tool, '[data-space]'), g = $(tool, '[data-grad]'), code = $(tool, '[data-css]');
  // OKLCH stops are expanded to many sRGB stops so the CSS works in every browser.
  const stops = () => {
    const cs = [a, b, c].map((x) => hexToRgb(x.value));
    if (sp.value === 'srgb') return cs.map((x, i) => `${fmt.hex(x)} ${i * 50}%`);
    const out = []; const ok = cs.map((x) => oklch(...x));
    for (let i = 0; i <= 12; i++) { const t = i / 12; const k = t < 0.5 ? 0 : 1; const u = (t - k * 0.5) * 2; const [L1, C1, H1] = ok[k], [L2, C2, H2] = ok[k + 1]; let dh = H2 - H1; if (dh > 180) dh -= 360; if (dh < -180) dh += 360; const L = L1 + (L2 - L1) * u, C = C1 + (C2 - C1) * u, H = ((H1 + dh * u) * Math.PI) / 180; out.push(`${fmt.hex(oklabToRgb(L, C * Math.cos(H), C * Math.sin(H)).map((v) => clamp(v, 0, 255)))} ${Math.round(t * 100)}%`); }
    return out;
  };
  const run = () => { const css = `linear-gradient(${ang.value}deg, ${stops().join(', ')})`; g.style.background = css; code.textContent = `background: ${css};`; };
  [a, b, c, ang, sp].forEach((x) => x.addEventListener('input', run));
  $(tool, '[data-copy-css]').addEventListener('click', () => navigator.clipboard?.writeText(code.textContent));
  run();
}
export { mix, rgbToHex };
