// A mushroom drawn from its recorded traits (shared by the server renderer and MycoID in the browser).
// Unknown traits are drawn as a dashed ghost, so the picture never claims more than the data.
const CAP = {
  convex: 'M38 106 C40 62 70 46 100 46 C130 46 160 62 162 106 C140 112 60 112 38 106Z',
  flat: 'M32 104 C36 86 64 80 100 80 C136 80 164 86 168 104 C140 110 60 110 32 104Z',
  depressed: 'M32 92 C44 80 70 84 100 92 C130 84 156 80 168 92 C164 106 136 110 100 110 C64 110 36 106 32 92Z',
  conical: 'M58 106 C70 82 88 44 100 34 C112 44 130 82 142 106 C124 112 76 112 58 106Z',
  umbonate: 'M34 104 C38 84 66 76 86 74 C90 62 110 62 114 74 C134 76 162 84 166 104 C140 110 60 110 34 104Z',
  infundibuliform: 'M38 66 C60 82 80 90 100 90 C120 90 140 82 162 66 C150 92 128 110 100 112 C72 110 50 92 38 66Z',
  campanulate: 'M54 108 C52 70 70 40 100 40 C130 40 148 70 146 108 C124 114 76 114 54 108Z',
  'semi-spherical': 'M42 106 C42 66 68 44 100 44 C132 44 158 66 158 106 C136 112 64 112 42 106Z',
  ovate: 'M60 108 C56 64 74 32 100 32 C126 32 144 64 140 108 C122 114 78 114 60 108Z',
};
const capKey = (v) => (v ? v.replace(/-mushroom-cap$/, '') : null);
const r1 = (n) => Math.round(n * 10) / 10;
function under(hym, top, ink) {
  // marks just under the cap rim, between x=50..150
  let p = '';
  if (hym === 'lamella' || hym === 'ridges') { const n = hym === 'ridges' ? 9 : 22; for (let i = 0; i <= n; i++) { const x = 48 + (104 * i) / n; p += `M${r1(x)} ${top + 1}L${r1(100 + (x - 100) * 0.35)} ${top + 9}`; } return `<path d="${p}" stroke="${ink}" stroke-width="${hym === 'ridges' ? 2 : 0.9}" stroke-linecap="round" fill="none"/>`; }
  if (hym === 'pores') { for (let x = 50; x <= 150; x += 6) for (let y = 0; y < 2; y++) p += `<circle cx="${x + y * 3}" cy="${top + 3 + y * 4}" r="1.3"/>`; return `<g fill="${ink}">${p}</g>`; }
  if (hym === 'teeth') { for (let x = 52; x <= 148; x += 6) p += `M${x} ${top}l0 ${6 + ((x * 7) % 5)}`; return `<path d="${p}" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>`; }
  return '';
}
export function silhouette(t = {}, o = {}) {
  const ink = o.ink || '#183A32', fill = o.fill || '#E6F6C2', ghost = o.ghost || '#7A9389', size = o.size || 200;
  const cap = capKey(t.cap), hym = t.hym || null, stipe = t.stipe || null;
  const g = (known) => (known ? `stroke="${ink}"` : `stroke="${ghost}" stroke-dasharray="4 4"`);
  let body = '';
  const ground = `<path d="M10 176 C60 170 140 172 190 176" stroke="${ink}" stroke-opacity=".35" stroke-width="1.5" fill="none"/>`;
  const myc = `<path d="M100 176 c-8 6 -22 8 -34 16 M100 176 c6 8 20 10 30 18 M100 176 c-2 8 0 14 -4 22 M84 186 c-10 2 -18 0 -26 4 M120 190 c8 0 14 3 22 2" stroke="${ink}" stroke-opacity=".28" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  if (t.lichen) {
    let p = ''; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; p += `<ellipse cx="${r1(100 + Math.cos(a) * 28)}" cy="${r1(128 + Math.sin(a) * 16)}" rx="22" ry="11" transform="rotate(${r1((a * 180) / Math.PI)} ${r1(100 + Math.cos(a) * 28)} ${r1(128 + Math.sin(a) * 16)})" fill="${fill}" stroke="${ink}" stroke-width="1.2"/>`; }
    body = `<path d="M24 176 C30 140 60 118 100 116 C150 116 172 140 178 176Z" fill="#D8E1CF" stroke="${ink}" stroke-opacity=".4"/>${p}<circle cx="100" cy="128" r="8" fill="${ink}" opacity=".18"/>`;
    return wrap(size, ground + body);
  }
  if (hym === 'gleba' || cap === 'no') {
    // puffball / club: no distinct cap
    const known = !!(hym || cap);
    body = hym === 'gleba'
      ? `<path d="M56 172 C40 150 44 104 100 96 C156 104 160 150 144 172 C120 178 80 178 56 172Z" fill="${fill}" ${g(true)} stroke-width="2"/><circle cx="100" cy="98" r="3" fill="${ink}"/>`
      : `<path d="M88 174 C86 140 82 100 90 70 C96 54 108 54 112 70 C120 100 116 140 112 174Z" fill="${fill}" ${g(known)} stroke-width="2"/>`;
    return wrap(size, ground + myc + body);
  }
  if (cap === 'offset') {
    body = `<rect x="18" y="40" width="26" height="136" rx="6" fill="#D8E1CF" stroke="${ink}" stroke-opacity=".5"/><path d="M44 74 C80 66 150 70 170 92 C150 104 90 106 44 104Z" fill="${fill}" ${g(true)} stroke-width="2"/>${under(hym, 104, ink).replace(/M(\d+(\.\d+)?) /g, (m, x) => `M${Math.max(48, +x)} `)}<path d="M44 128 C70 122 110 124 128 138 C110 146 70 146 44 144Z" fill="${fill}" ${g(true)} stroke-width="1.6" opacity=".8"/>`;
    return wrap(size, ground + body);
  }
  const top = cap === 'infundibuliform' ? 110 : cap === 'depressed' ? 108 : 108;
  const capPath = CAP[cap] || CAP.convex;
  // stem
  const sw = cap === 'conical' ? 12 : 16; const sx = 100 - sw / 2;
  body += `<path d="M${sx} ${top - 2} C${sx - 2} 140 ${sx - 4} 160 ${sx - 6} 174 L${sx + sw + 6} 174 C${sx + sw + 4} 160 ${sx + sw + 2} 140 ${sx + sw} ${top - 2}Z" fill="#fff" ${g(!!stipe || !!cap)} stroke-width="2"/>`;
  if (stipe && /ring/.test(stipe)) body += `<path d="M${sx - 10} 130 C${sx - 2} 126 ${sx + sw + 2} 126 ${sx + sw + 10} 130 C${sx + sw + 4} 138 ${sx - 4} 138 ${sx - 10} 130Z" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`;
  if (stipe && /volva/.test(stipe)) body += `<path d="M${sx - 16} 176 C${sx - 18} 160 ${sx - 10} 152 ${sx - 4} 150 L${sx + sw + 4} 150 C${sx + sw + 10} 152 ${sx + sw + 18} 160 ${sx + sw + 16} 176Z" fill="#F1F5ED" stroke="${ink}" stroke-width="1.8"/>`;
  if (stipe === 'cortina-stipe') body += `<path d="M${sx - 2} 118 c4 6 10 6 ${sw + 4} 0 M${sx - 4} 124 c6 4 14 4 ${sw + 8} 0" stroke="${ink}" stroke-width=".8" fill="none" stroke-dasharray="1.5 2"/>`;
  body += `<path d="${capPath}" fill="${fill}" ${g(!!cap)} stroke-width="2.2" stroke-linejoin="round"/>`;
  body += hym ? under(hym, top - 3, ink) : `<path d="M54 ${top - 1} L146 ${top - 1}" stroke="${ghost}" stroke-dasharray="3 4"/>`;
  return wrap(size, ground + myc + body);
}
const wrap = (size, inner) => `<svg class="sil" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-hidden="true">${inner}</svg>`;
// small pictograms for MycoID answers (64×48)
export function icon(facet, v, ink = '#183A32') {
  const s = (inner) => `<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  if (facet === 'cap') { const k = capKey(v); const d = CAP[k]; if (!d) return s('<path d="M24 42 C22 30 26 12 32 10 C38 12 42 30 40 42Z"/>'); return s(`<g transform="translate(-18 -14) scale(.5)"><path d="${d}"/><path d="M92 110 L92 160 L108 160 L108 110"/></g>`); }
  if (facet === 'hym') {
    const arc = '<path d="M8 18 C20 6 44 6 56 18"/>';
    if (v === 'lamella') return s(`${arc}${[12, 18, 24, 30, 36, 42, 48, 54].map((x) => `<path d="M${x} 18 L${32 + (x - 32) * 0.4} 34"/>`).join('')}`);
    if (v === 'pores') return s(`${arc}${[14, 22, 30, 38, 46].map((x) => `<circle cx="${x}" cy="24" r="2"/><circle cx="${x + 4}" cy="31" r="2"/>`).join('')}`);
    if (v === 'teeth') return s(`${arc}${[14, 20, 26, 32, 38, 44, 50].map((x) => `<path d="M${x} 18 l0 ${8 + (x % 3) * 3}"/>`).join('')}`);
    if (v === 'ridges') return s(`${arc}${[16, 26, 38, 48].map((x) => `<path d="M${x} 18 L${32 + (x - 32) * 0.5} 34" stroke-width="2.6"/>`).join('')}`);
    if (v === 'gleba') return s('<circle cx="32" cy="26" r="15"/><circle cx="28" cy="22" r="1.5"/><circle cx="36" cy="28" r="1.5"/><circle cx="30" cy="31" r="1.5"/>');
    return s(`${arc}<path d="M12 22 C24 26 40 26 52 22"/>`);
  }
  if (facet === 'stipe') {
    const stem = '<path d="M28 6 L26 42 L38 42 L36 6"/>';
    if (/ring-and-volva/.test(v)) return s(`${stem}<path d="M20 18 C28 14 36 14 44 18"/><path d="M18 44 C18 34 46 34 46 44"/>`);
    if (/ring/.test(v)) return s(`${stem}<path d="M20 18 C28 14 36 14 44 18 C38 23 26 23 20 18"/>`);
    if (/volva/.test(v)) return s(`${stem}<path d="M18 44 C18 32 46 32 46 44"/>`);
    if (/cortina/.test(v)) return s(`${stem}<path d="M20 12 c4 6 20 6 24 0 M20 16 c4 6 20 6 24 0" stroke-dasharray="2 2"/>`);
    return s(stem);
  }
  if (facet === 'eco') {
    if (v === 'mycorrhiza') return s('<path d="M32 4 L32 24 M32 24 C24 30 16 32 8 40 M32 24 C40 30 48 34 56 42 M32 24 L30 44"/><path d="M14 36 c2 -3 6 -3 6 0 M44 36 c2 -3 6 -3 6 0" stroke-dasharray="1.5 2"/>');
    if (v === 'saprobiont') return s('<rect x="6" y="26" width="52" height="12" rx="6"/><path d="M22 26 c0 -8 8 -10 10 -14 M38 26 c0 -6 6 -8 8 -10"/>');
    if (v === 'parasitism') return s('<path d="M14 44 L14 4 M14 18 C24 12 32 14 40 20 C34 26 24 26 14 24"/>');
    return s('<path d="M10 30 C20 20 30 40 40 28 C46 22 52 28 56 24"/><circle cx="20" cy="18" r="3"/>');
  }
  return s('');
}
