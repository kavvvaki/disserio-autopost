// Small helpers of the 2.0 release: a number that always deals the same card, a voice, and a picture to share.
export function dailySeed(n) { let a = (n * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The system voice of the page's language: the phrase in a bright meeting tone, the meaning in a tired one.
export function speaker(loc) {
  const S = window.speechSynthesis; if (!S || !window.SpeechSynthesisUtterance) return null; S.getVoices();
  return ([said, means]) => { S.cancel(); const v = S.getVoices().find((x) => x.lang.toLowerCase().replace('_', '-').startsWith(loc === 'zh' ? 'zh' : `${loc}`)); [[said, 1.25, 1.08], [means, 0.7, 0.88]].forEach(([t, pitch, rate]) => { if (!t) return; const u = new SpeechSynthesisUtterance(t); u.lang = v?.lang || loc; if (v) u.voice = v; u.pitch = pitch; u.rate = rate; S.speak(u); }); };
}

function lines(g, text, width, max) {
  const parts = /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/.test(text) ? [...text] : text.split(/(?<=\s)/); const out = ['']; for (const w of parts) { if (g.measureText(out[out.length - 1] + w).width > width && out[out.length - 1]) out.push(''); out[out.length - 1] += w; }
  if (out.length > max) { out.length = max; out[max - 1] = `${out[max - 1].trimEnd().slice(0, -1)}…`; } return out;
}
export async function drawCard({ loc, said, means, tox, T }) {
  if (!said) return; const c = document.createElement('canvas'); c.width = 1200; c.height = 630; const g = c.getContext('2d'), rtl = document.documentElement.dir === 'rtl', x = rtl ? 1136 : 64, D = "'Unbounded',system-ui,sans-serif", M = "'Manrope',system-ui,sans-serif";
  try { await Promise.all([document.fonts.load(`700 40px ${D}`, said), document.fonts.load(`600 34px ${M}`, means)]); } catch {}
  const bg = g.createLinearGradient(0, 0, 1200, 630); bg.addColorStop(0, '#1a3270'); bg.addColorStop(1, '#0b1533'); g.fillStyle = bg; g.fillRect(0, 0, 1200, 630); g.fillStyle = '#bd4320'; g.fillRect(0, 0, 1200, 64);
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#fff'; g.font = `700 24px ${D}`; g.fillText('CORPORATE BS', x, 41);
  let y = 122; const label = (s) => { g.fillStyle = '#9aa8cf'; g.font = `700 20px ${D}`; g.fillText(s, x, y); };
  label(T.in); g.fillStyle = '#fff'; const big = said.length > 70 ? 36 : 48; g.font = `700 ${big}px ${D}`; for (const l of lines(g, `“${said}”`, 1070, 3)) { y += big * 1.2; g.fillText(l.trim(), x, y); }
  y += 62; label(T.out); g.fillStyle = '#ffd84d'; g.font = `600 34px ${M}`; for (const l of lines(g, means, 1070, 4)) { y += 44; g.fillText(l.trim(), x, y); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(64, 566, 760, 14); const m = g.createLinearGradient(64, 0, 824, 0); m.addColorStop(0, '#21a366'); m.addColorStop(0.55, '#ffd84d'); m.addColorStop(1, '#e5484d'); g.fillStyle = m; g.fillRect(rtl ? 824 - 7.6 * tox : 64, 566, 7.6 * tox, 14);
  g.fillStyle = '#eef2ff'; g.font = `600 22px ${M}`; g.textAlign = 'left'; g.direction = 'ltr'; g.fillText(`${T.tox}: ${tox}/100`, 64, 550); g.textAlign = 'right'; g.fillText('corporatebs.disserio.com', 1136, 580);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `corporate-bs-${loc}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
