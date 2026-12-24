// Raw results and the height of each summit. The height is our own 0–1 scale, not a comparison with other people.
const cl = (v) => Math.max(0, Math.min(1, v)), sum = (a) => a.reduce((s, v) => s + v, 0);
export const median = (a) => { const b = [...a].sort((x, y) => x - y), m = b.length >> 1; return !b.length ? 0 : b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const quart = (a, q) => { const b = [...a].sort((x, y) => x - y), p = (b.length - 1) * q, i = Math.floor(p); return b[i] + ((b[i + 1] ?? b[i]) - b[i]) * (p - i); };
export function result(test, run, items) {
  if (test === 'memory') { const best = Math.max(0, ...run.trials.filter((t) => t[1]).map((t) => t[0])); return { best, tries: run.trials.length, h: cl((best - 2) / 7) }; }
  if (test === 'speed') { const m = median(run.ms); return { ms: Math.round(m), fast: Math.round(Math.min(...run.ms)), spread: Math.round(quart(run.ms, 0.75) - quart(run.ms, 0.25)), early: run.early, first: Math.round(median(run.ms.slice(0, 10))), last: Math.round(median(run.ms.slice(10))), h: cl((600 - m) / 420) }; }
  if (test === 'attention') { const all = sum(run.rounds.map((x) => x[0])), hit = sum(run.rounds.map((x) => x[1])), wrong = sum(run.rounds.map((x) => x[2])); return { all, hit, missed: all - hit, wrong, sec: Math.round(sum(run.rounds.map((x) => x[3])) / 1000), h: cl((hit - wrong) / all) }; }
  const ok = items.map((it, i) => run.ans[i]?.[0] === it.right), n = items.length, right = ok.filter(Boolean).length, done = run.ans.filter((a) => a && a[0] >= 0);
  const guess = sum(items.map((it) => 1 / it.options.length)); // what blind guessing gives on average sits at sea level
  return { ok, n, right, skipped: n - done.length, sec: done.length ? Math.round(sum(done.map((a) => a[1])) / done.length / 1000) : 0, h: cl((right - guess) / (n - guess)) };
}
