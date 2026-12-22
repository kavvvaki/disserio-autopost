// Color math shared by the page renderer and the in-browser tools. sRGB D65, WCAG 2.x contrast, OKLab/OKLCH.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const hexToRgb = (hex) => { const h = hex.replace('#', ''); const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h; const n = parseInt(f, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgbToHex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('')}`;
export function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s * 100, l * 100];
}
export function hslToRgb(h, s, l) {
  s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
export function rgbToHsv(r, g, b) { const [h] = rgbToHsl(r, g, b); const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255; return [h, mx ? ((mx - mn) / mx) * 100 : 0, mx * 100]; }
export function rgbToCmyk(r, g, b) { const k = 1 - Math.max(r, g, b) / 255; if (k >= 1) return [0, 0, 0, 100]; return [(1 - r / 255 - k) / (1 - k), (1 - g / 255 - k) / (1 - k), (1 - b / 255 - k) / (1 - k), k].map((v) => v * 100); }
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const gam = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export const luminance = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const contrast = (a, b) => { const [x, y] = [luminance(...a), luminance(...b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export function rgbToXyz(r, g, b) { const [R, G, B] = [lin(r), lin(g), lin(b)]; return [R * 0.4124 + G * 0.3576 + B * 0.1805, R * 0.2126 + G * 0.7152 + B * 0.0722, R * 0.0193 + G * 0.1192 + B * 0.9505]; }
export function rgbToLab(r, g, b) {
  const [x, y, z] = rgbToXyz(r, g, b); const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const [fx, fy, fz] = [f(x / 0.95047), f(y), f(z / 1.08883)]; return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
export function rgbToOklab(r, g, b) {
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export function oklabToRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
}
export const oklch = (r, g, b) => { const [L, a, bb] = rgbToOklab(r, g, b); const C = Math.hypot(a, bb); let h = (Math.atan2(bb, a) * 180) / Math.PI; if (h < 0) h += 360; return [L, C, C < 0.0001 ? 0 : h]; };
export const distance = (p, q) => { const [a, b] = [rgbToOklab(...p), rgbToOklab(...q)]; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
export const inGamut = (rgb) => rgb.every((v) => v >= -0.5 && v <= 255.5);
// Rotate hue in OKLCH (perceptually even harmonies), reducing chroma until the color fits sRGB.
export function rotate(rgb, deg) {
  const [L, C, h] = oklch(...rgb); let c = C;
  for (let i = 0; i < 30; i++) { const hh = ((h + deg) * Math.PI) / 180; const out = oklabToRgb(L, c * Math.cos(hh), c * Math.sin(hh)); if (inGamut(out)) return out.map((v) => clamp(v, 0, 255)); c *= 0.92; }
  return rgb;
}
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const tints = (rgb, n = 9) => Array.from({ length: n }, (_, i) => mix(rgb, [255, 255, 255], (i + 1) / (n + 1)));
export const shades = (rgb, n = 9) => Array.from({ length: n }, (_, i) => mix(rgb, [0, 0, 0], (i + 1) / (n + 1)));
export const harmonies = (rgb) => ({ complementary: [rotate(rgb, 180)], analogous: [rotate(rgb, -30), rotate(rgb, 30)], triadic: [rotate(rgb, 120), rotate(rgb, 240)], split: [rotate(rgb, 150), rotate(rgb, 210)], tetradic: [rotate(rgb, 90), rotate(rgb, 180), rotate(rgb, 270)] });
// Machado et al. (2009) simulation matrices, severity 1.0, applied in linear RGB.
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
export const CVD_TYPES = Object.keys(CVD);
export function simulate(rgb, type) {
  if (type === 'achromatopsia') { const y = luminance(...rgb); const v = gam(y); return [v, v, v]; }
  const m = CVD[type]; const l = rgb.map(lin); return m.map((row) => clamp(gam(row[0] * l[0] + row[1] * l[1] + row[2] * l[2]), 0, 255));
}
// Color family for browsing (hue band plus neutral and brown rules).
export const FAMILIES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'brown', 'grey', 'white', 'black'];
export function familyOf(rgb) {
  const [h, s, l] = rgbToHsl(...rgb); const [L, C] = oklch(...rgb);
  if (L > 0.94 && C < 0.04) return 'white';
  if (L < 0.2 && C < 0.05) return 'black';
  if (C < 0.035 || s < 10) return L > 0.97 ? 'white' : L < 0.22 ? 'black' : 'grey';
  if (h >= 15 && h < 50 && l < 45 && s < 75) return 'brown';
  if (h >= 20 && h < 45 && l < 55 && s < 55) return 'brown';
  if (h < 12 || h >= 335) return l > 72 ? 'pink' : 'red';
  if (h < 42) return 'orange';
  if (h < 68) return 'yellow';
  if (h < 160) return 'green';
  if (h < 195) return 'teal';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  return 'pink';
}
export const textOn = (rgb) => (contrast(rgb, [255, 255, 255]) >= contrast(rgb, [17, 17, 17]) ? '#ffffff' : '#111111');
export const fmt = {
  hex: (rgb) => rgbToHex(...rgb).toUpperCase(),
  rgb: (rgb) => `rgb(${rgb.map((v) => Math.round(v)).join(', ')})`,
  hsl: (rgb) => { const [h, s, l] = rgbToHsl(...rgb); return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`; },
  hsv: (rgb) => { const [h, s, v] = rgbToHsv(...rgb); return `hsv(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(v)}%)`; },
  cmyk: (rgb) => `cmyk(${rgbToCmyk(...rgb).map((v) => Math.round(v) + '%').join(', ')})`,
  lab: (rgb) => { const [l, a, b] = rgbToLab(...rgb); return `lab(${l.toFixed(1)}% ${a.toFixed(1)} ${b.toFixed(1)})`; },
  oklch: (rgb) => { const [l, c, h] = oklch(...rgb); return `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(1)})`; },
};
