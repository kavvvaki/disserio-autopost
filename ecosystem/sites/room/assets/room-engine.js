/* room.disserio.com — тренажёр репетиций: подбор вопросов из банка с подстановкой терминов из материала,
   метрики ответа (темп, слова-паразиты, охват ключевых пунктов), паузы по громкости, советы и сравнение попыток.
   Без ИИ-оценки личности, эмоций или «пригодности»: только измеримые признаки речи и текста. */
(function (root) {
  "use strict";
  const STOP = new Set("это этот эта эти который которая которые также чтобы через после перед между более менее очень можно нужно были было будет является являются однако поэтому кроме своей своих свой такой такие такая которых которой работы работе работа данной данных данные данный\
 this that these those which their there where about would could should being have been with from into than then also more most such only other some when what while within without because between however therefore\
 және мен бұл осы үшін бойынша арқылы деген болып болады туралы сондай".split(/\s+/));
  const words = (t) => (String(t).toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu) || []);
  // термины из материала: частые длинные слова и сочетания «прилагательное + существительное» не различаем — берём частоту
  function terms(text, n = 6) {
    const f = new Map();
    for (const w of words(text)) if (w.length >= 6 && !STOP.has(w) && !/^\d+$/.test(w)) f.set(w, (f.get(w) || 0) + 1);
    const byStem = new Map();
    for (const [w, c] of f) { const st = w.slice(0, 6); const cur = byStem.get(st); if (!cur || c > cur.c || (c === cur.c && w.length < cur.w.length)) byStem.set(st, { w, c: (cur ? cur.c : 0) + c }); else cur.c += c; }
    return [...byStem.values()].filter((x) => x.c >= 2).sort((a, b) => b.c - a.c || a.w.localeCompare(b.w)).slice(0, n).map((x) => x.w);
  }
  // детерминированное перемешивание (воспроизводимая попытка)
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function pick(bank, { count = 5, material = "", seed = 1 } = {}) {
    const r = rng(seed), t = terms(material), gen = bank.filter((q) => !q.includes("{term}")), withTerm = bank.filter((q) => q.includes("{term}"));
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const out = []; const tq = shuffle(withTerm), gq = shuffle(gen); let ti = 0;
    // первый вопрос — всегда общий (вступление), затем чередуем вопросы по терминам и общие
    if (gq.length) out.push(gq.shift());
    while (out.length < count && (gq.length || (t.length && tq.length))) {
      if (t.length && tq.length && (out.length % 2 === 1 || !gq.length)) { out.push(tq.shift().replace("{term}", t[ti++ % t.length])); continue; }
      if (gq.length) out.push(gq.shift()); else break;
    }
    return out;
  }
  // метрики ответа
  function fillerCount(text, fillers) {
    const low = " " + String(text).toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ") + " "; const out = {};
    for (const f of fillers) { const re = new RegExp(" " + f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?= )", "g"); const n = (low.match(re) || []).length; if (n) out[f] = n; }
    return out;
  }
  function coverage(text, points) {
    const ws = words(text); const has = (p) => { const ks = words(p).filter((w) => w.length >= 4 && !STOP.has(w)); if (!ks.length) return false; const hit = ks.filter((k) => ws.some((w) => w.slice(0, Math.min(5, k.length)) === k.slice(0, Math.min(5, k.length)))).length; return hit / ks.length >= 0.5; };
    return points.map((p) => ({ p, ok: has(p) }));
  }
  function metrics(text, seconds, { fillers = [], points = [] } = {}) {
    const w = words(text), sent = String(text).split(/[.!?…]+/).map((x) => x.trim()).filter(Boolean);
    const fc = fillerCount(text, fillers), fillersTotal = Object.values(fc).reduce((a, b) => a + b, 0);
    const cov = coverage(text, points);
    return { words: w.length, seconds, wpm: seconds > 0 ? Math.round(w.length / (seconds / 60)) : 0, fillers: fc, fillersTotal, fillersPer100: w.length ? +(fillersTotal / w.length * 100).toFixed(1) : 0,
      avgSentence: sent.length ? Math.round(w.length / sent.length) : 0, coverage: cov, covered: cov.filter((x) => x.ok).length };
  }
  // паузы по громкости: окна 50 мс, порог — от шумового пола
  function vad(samples, rate, { win = 0.05, minPause = 1.2 } = {}) {
    const n = Math.max(1, Math.floor(rate * win)), rms = [];
    for (let i = 0; i + n <= samples.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += samples[j] * samples[j]; rms.push(Math.sqrt(s / n)); }
    if (!rms.length) return { speech: 0, total: 0, pauses: 0, longest: 0 };
    const sorted = rms.slice().sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.1)], peak = sorted[Math.floor(sorted.length * 0.95)];
    const th = Math.max(0.01, floor + (peak - floor) * 0.15);
    let speech = 0, pauses = 0, longest = 0, run = 0, started = false;
    for (const v of rms) { if (v >= th) { if (started && run * win >= minPause) { pauses++; longest = Math.max(longest, run * win); } run = 0; started = true; speech++; } else if (started) run++; }
    return { speech: +(speech * win).toFixed(1), total: +(rms.length * win).toFixed(1), pauses, longest: +longest.toFixed(1) };
  }
  // советы — по измеримым признакам
  function advice(m, limit) {
    const a = [];
    if (m.words < 25) a.push("short"); if (m.wpm > 170) a.push("fast"); if (m.wpm && m.wpm < 90 && m.words >= 25) a.push("slow");
    if (m.fillersPer100 >= 3) a.push("fillers"); if (m.avgSentence > 28) a.push("long_sent");
    if (m.coverage.length && m.covered < m.coverage.length) a.push("points");
    if (limit && m.seconds > limit * 1.1) a.push("over");
    return a;
  }
  function summary(answers) {
    const ok = answers.filter((x) => x.m); const sum = (k) => ok.reduce((s, x) => s + (x.m[k] || 0), 0);
    const W = sum("words"), S = sum("seconds");
    return { answers: ok.length, words: W, seconds: S, wpm: S ? Math.round(W / (S / 60)) : 0, fillersPer100: W ? +(sum("fillersTotal") / W * 100).toFixed(1) : 0, covered: sum("covered"), points: ok.reduce((s, x) => s + x.m.coverage.length, 0) };
  }
  function compare(prev, cur) { if (!prev) return null; const d = (k) => +(cur[k] - prev[k]).toFixed(1); return { wpm: d("wpm"), fillersPer100: d("fillersPer100"), words: d("words"), coveredPct: (cur.points ? cur.covered / cur.points : 0) - (prev.points ? prev.covered / prev.points : 0) }; }

  // время выступления: слова ÷ темп, по абзацам; extra > 0 — сколько слов лишние
  const clock = (sec) => { const t = Math.round(sec), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s2 = String(t % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${s2}` : `${m}:${s2}`; };
  const lines = (t) => [...new Set(String(t).split(/\r?\n/).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x)))];
  function plan(text, wpm, limit) {
    const parts = String(text).split(/\r?\n+/).map((x) => x.trim()).map((x) => ({ text: x, words: words(x).length })).filter((x) => x.words).map((x) => ({ ...x, seconds: x.words / wpm * 60 }));
    const n = parts.reduce((a, x) => a + x.words, 0), seconds = n / wpm * 60, room = Math.floor(limit / 60 * wpm);
    return { words: n, seconds, parts, extra: n - room, left: Math.max(0, limit - seconds) };
  }
  function excerpt(text, n) { const w = String(text).trim().split(/\s+/); return w.slice(0, n).join(" "); }
  // билеты: выученные не попадаются, трудные идут первыми, прошлый билет сразу не повторяется
  const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function draw(all, { n = 2, known = [], weak = [], last = [], rand = Math.random } = {}) {
    const open = mix(all.filter((q) => !known.includes(q)), rand), fresh = open.filter((q) => !last.includes(q)), hard = fresh.filter((q) => weak.includes(q)).slice(0, Math.ceil(n / 2));
    return mix([...hard, ...fresh.filter((q) => !hard.includes(q)), ...open.filter((q) => last.includes(q))].slice(0, n), rand);
  }
  function deal(all, n, rand = Math.random) { const a = mix(all, rand), out = []; for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }

  const api = { clock, lines, plan, excerpt, draw, deal, words, terms, pick, fillerCount, coverage, metrics, vad, advice, summary, compare };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RoomEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
