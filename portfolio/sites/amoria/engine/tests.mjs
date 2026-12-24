// Two-person tests. Structure only (no words): words live in content/<locale>.mjs under the same keys.
// Each answer is an index 0..3 on one axis; partners are compared answer by answer.
export const TESTS = {
  love: { kind: 'languages', q: 10 },          // forced choice between two love languages
  values: { kind: 'scale', q: 10 },            // character and values
  money: { kind: 'scale', q: 10 },
  home: { kind: 'scale', q: 10 },              // everyday life
  closeness: { kind: 'scale', q: 10 },         // emotional closeness
  goals: { kind: 'scale', q: 10 },             // shared goals and conflicts
};
export const TEST_KEYS = Object.keys(TESTS);
export const LANGS = ['words', 'time', 'gifts', 'service', 'touch'];
// The love-language pairs asked in the ten questions (index into LANGS).
export const LOVE_PAIRS = [[0, 1], [2, 3], [4, 0], [1, 2], [3, 4], [0, 2], [1, 3], [2, 4], [3, 0], [4, 1]];
// Secret match: wishes answered yes / maybe / no. The first FREE are open to all; the rest come with the full report.
export const WISHES = 80, FREE_WISHES = 24;
// Free wishes: twelve romantic ones and twelve from the 18+ part. Indices 32–55 are the 18+ deck.
export const ADULT = [...Array(24)].map((_, i) => 32 + i);
export const FREE_SET = [...Array(12)].map((_, i) => i).concat([...Array(12)].map((_, i) => 32 + i));
export const deckOf = (deck, full) => { const all = deck === 'intimacy' ? ADULT : [...Array(WISHES)].map((_, i) => i); return full ? all : all.filter((i) => FREE_SET.includes(i)); };

const enc = (arr) => arr.map((v) => (v == null ? '-' : String(v))).join('');
const dec = (s, n) => { const out = []; for (let i = 0; i < n; i++) { const c = s?.[i]; out.push(c == null || c === '-' ? null : +c); } return out; };
export const packAnswers = enc;
export const unpackAnswers = dec;

export function loveProfile(ans) {
  const p = [0, 0, 0, 0, 0];
  ans.forEach((v, i) => { if (v === 0 || v === 1) p[LOVE_PAIRS[i][v]]++; });
  return p;
}
export function compare(test, a, b) {
  const t = TESTS[test];
  if (t.kind === 'languages') {
    const pa = loveProfile(a), pb = loveProfile(b);
    const dot = pa.reduce((s, x, i) => s + x * pb[i], 0), na = Math.hypot(...pa), nb = Math.hypot(...pb);
    const score = na && nb ? Math.round(45 + 54 * (dot / (na * nb))) : null;
    const top = (p) => p.indexOf(Math.max(...p));
    return { score, a: pa, b: pb, topA: top(pa), topB: top(pb) };
  }
  const diffs = a.map((x, i) => (x == null || b[i] == null ? null : Math.abs(x - b[i])));
  const known = diffs.filter((d) => d != null);
  const score = known.length ? Math.round(100 - (known.reduce((s, d) => s + d, 0) / known.length) * 22) : null;
  const order = diffs.map((d, i) => [d, i]).filter(([d]) => d != null).sort((x, y) => y[0] - x[0] || x[1] - y[1]);
  return { score, diffs, apart: order.filter(([d]) => d >= 2).map(([, i]) => i), close: order.filter(([d]) => d === 0).map(([, i]) => i) };
}
// 0 = low, 1 = middle, 2 = high: picks the right verdict text.
export const level = (s) => (s == null ? null : s >= 80 ? 2 : s >= 60 ? 1 : 0);
// Secret match: only wishes both said yes/maybe to are revealed. Values: 2 yes, 1 maybe, 0 no.
export function wishMatch(a, b) {
  const both = [], one = [];
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] == null || b[i] == null) continue;
    if (a[i] >= 1 && b[i] >= 1) both.push([i, a[i] === 2 && b[i] === 2 ? 'yes' : 'maybe']);
  }
  void one;
  return both;
}
