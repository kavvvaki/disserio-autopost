// Eight axes, twelve statements each. A statement keyed +1 moves the score toward the second pole when agreed with,
// -1 toward the first. Answers run 1..5 (strongly disagree .. strongly agree). The score is 0..100 toward the second
// pole; under 40 leans to the first pole, over 60 to the second, in between is balanced. No norms, no percentiles:
// the score describes the answers, not a ranking against other people.
export const AXES = ['decisions', 'conflict', 'talk', 'rest', 'work', 'money', 'create', 'unknown'];
export const COLORS = { decisions: '#F2674E', conflict: '#F2A93B', talk: '#8DBB2E', rest: '#14A396', work: '#3A8DDE', money: '#5B5BD6', create: '#A35BD6', unknown: '#E0558F' };
export const KEYS = {
  decisions: [1, -1, 1, -1, 1, -1, 1, -1, 1, -1, 1, -1],
  conflict: [-1, 1, -1, 1, 1, -1, 1, -1, -1, 1, 1, -1],
  talk: [1, -1, 1, 1, -1, -1, 1, -1, 1, -1, 1, -1],
  rest: [1, -1, -1, 1, 1, -1, 1, -1, 1, -1, -1, 1],
  work: [-1, 1, -1, 1, -1, 1, 1, -1, -1, 1, -1, 1],
  money: [1, -1, 1, -1, -1, 1, 1, -1, 1, -1, 1, -1],
  create: [1, -1, 1, -1, 1, 1, -1, -1, 1, -1, 1, -1],
  unknown: [1, -1, -1, 1, 1, -1, 1, -1, 1, -1, -1, 1],
};
export const BANDS = ['a', 'mid', 'b'];
export const N = 12;

export function score(axis, answers) {
  const k = KEYS[axis]; let s = 0, n = 0;
  answers.forEach((v, i) => { if (v >= 1 && v <= 5) { s += k[i] > 0 ? v - 1 : 5 - v; n++; } });
  return n === N ? Math.round((s / (4 * N)) * 100) : null;
}
export const band = (x) => (x == null ? null : x < 40 ? 'a' : x > 60 ? 'b' : 'mid');

// A whole map in a short link-safe string: one character per axis (0..100 in base 36, two chars) or "--" when not taken.
export const pack = (map) => AXES.map((a) => (map[a] == null ? '--' : Math.max(0, Math.min(100, map[a])).toString(36).padStart(2, '0'))).join('');
export function unpack(s) {
  const out = {}; if (!/^[0-9a-z-]{16}$/.test(s || '')) return out;
  AXES.forEach((a, i) => { const c = s.slice(i * 2, i * 2 + 2); if (c !== '--') { const v = parseInt(c, 36); if (v >= 0 && v <= 100) out[a] = v; } });
  return out;
}

// Two maps: per axis the gap (0..100) and a short verdict key: close (<15), apart (15..40), opposite (>40).
export function compare(m1, m2) {
  return AXES.map((a) => { const x = m1[a], y = m2[a]; if (x == null || y == null) return { axis: a, x, y, gap: null, kind: null }; const gap = Math.abs(x - y); return { axis: a, x, y, gap, kind: gap < 15 ? 'close' : gap <= 40 ? 'apart' : 'opposite' }; });
}

// The rosette: eight petals around a centre, petal length grows with how far the score is from balance in either
// direction, petal colour is the axis colour, and a petal leans left or right toward its pole. Returns SVG markup.
export function rosette(map, { size = 360, demo = false, label = '' } = {}) {
  const c = size / 2, R = size * 0.46, r0 = size * 0.07;
  const petals = AXES.map((a, i) => {
    const v = map[a]; const ang = (i / AXES.length) * Math.PI * 2 - Math.PI / 2;
    const len = v == null ? 0.18 : 0.52 + (Math.abs(v - 50) / 50) * 0.48; const tilt = v == null ? 0 : ((v - 50) / 50) * 0.22;
    const L = r0 + (R - r0) * len, w = size * (v == null ? 0.05 : 0.085);
    const tip = [c + Math.cos(ang + tilt) * L, c + Math.sin(ang + tilt) * L];
    const base = [c + Math.cos(ang) * r0, c + Math.sin(ang) * r0];
    const nx = -Math.sin(ang), ny = Math.cos(ang); const mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2];
    const c1 = [mid[0] + nx * w, mid[1] + ny * w], c2 = [mid[0] - nx * w, mid[1] - ny * w];
    const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return `<path class="petal${v == null ? ' empty' : ''}" data-axis="${a}" style="--d:${i}" d="M${f(base)} Q${f(c1)} ${f(tip)} Q${f(c2)} ${f(base)}Z" fill="${v == null ? 'none' : COLORS[a]}" stroke="${COLORS[a]}" stroke-width="${v == null ? 1.6 : 0}" stroke-dasharray="${v == null ? '3 4' : ''}" fill-opacity="0.88"/>`;
  }).join('');
  return `<svg class="rosette${demo ? ' demo' : ''}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}"><circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".08"/><circle cx="${c}" cy="${c}" r="${R * 0.6}" fill="none" stroke="currentColor" stroke-opacity=".06"/>${petals}<circle cx="${c}" cy="${c}" r="${r0 * 0.9}" fill="var(--ink, #15172E)"/></svg>`;
}

// The example map on the home page: clearly labelled as an example, never as anyone's result.
export const DEMO = { decisions: 72, conflict: 34, talk: 58, rest: 22, work: 81, money: 45, create: 67, unknown: 30 };
