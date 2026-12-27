// Numbers of a text. Word counts a word as something between spaces, and so do we: universities compare with Word.
import { parts } from './text.mjs';
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
export function count(text, { skip = false, loc = 'en' } = {}) {
  const t0 = text.replace(/\r\n?/g, '\n'), P = parts(t0), refs = P.refs >= 0, t = skip && refs ? t0.slice(0, P.refs) : t0, lines = t.split('\n').filter((x) => x.trim()), flat = t.replace(/\n/g, ''), chars = [...flat].length, bare = [...flat.replace(/\s/g, '')].length;
  const spaceless = /[\u3040-\u30ff\u4e00-\u9fff\u0e00-\u0e7f]/.test(t), words = spaceless && globalThis.Intl?.Segmenter ? [...new Intl.Segmenter(loc, { granularity: 'word' }).segment(t)].filter((x) => x.isWordLike).length : (t.match(/\S+/g) || []).length;
  let sents = 0; if (globalThis.Intl?.Segmenter) { const S = new Intl.Segmenter(loc, { granularity: 'sentence' }); /* «с. 5», «т. е.», «p. 12» end nothing */ for (const l of lines) { let open = false; for (const x of S.segment(l)) { if (!open && /[\p{L}\d]/u.test(x.segment)) sents++; open = /(?:^|[\s([«])\p{L}{1,2}\.\s*$/u.test(x.segment); } } } else sents = (t.match(/[.!?…]+(?=\s|$)/g) || []).length || (lines.length ? 1 : 0);
  const M = new Map(); for (const w of t.toLowerCase().match(/\p{L}[\p{L}’'-]{4,}/gu) || []) M.set(w, (M.get(w) || 0) + 1);
  return { chars, bare, words, sents, paras: lines.length, pages: round(chars / 1800, 1), sheets: round(chars / 40000, 2), minutes: words ? Math.max(1, Math.round(words / 200)) : 0, refs, top: [...M].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 12) };
}
