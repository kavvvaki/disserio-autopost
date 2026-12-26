// Textavera: is a text likely to be written by a language model? The models are open, their weights run in the reader's browser.
// The number is the opinion of a statistical model with known errors, so the page always says it together with them.
import { sentences, parts, words } from './text.mjs';
/** err: how often the authors of the model saw it take a person for a machine; auc: their own test on texts it had not seen. */
export const MODELS = { ru: { err: 7.2, auc: .987 }, en: { err: 3.8, auc: .976 }, es: {}, fr: {}, de: {}, pt: {}, it: null, zh: {}, ja: {}, ar: {}, hi: {} };
export const CAN = Object.keys(MODELS).filter((l) => MODELS[l]);
/** Passages of sixty to a hundred and twenty words: a single sentence is too short for a fair opinion. */
export function passages(text, min = 60) {
  const body = text.slice(0, parts(text).body), out = []; let x = null; const n = (s) => Math.max(1, words(s).length);
  for (const s of sentences(body)) { const w = n(s.t); if (w < 4 && !x) continue; if (x && x.w >= min) { out.push(x); x = null; } x = x ? { a: x.a, b: s.b, w: x.w + w } : { a: s.a, b: s.b, w }; }
  if (x) { const p = out.at(-1); if (x.w < min * .6 && p) { p.b = x.b; p.w += x.w; } else out.push(x); } return out;
}
export const level = (p) => (p >= .8 ? 'hi' : p >= .5 ? 'mid' : p >= .2 ? 'low' : 'no');
export const softmax = (h, a) => 1 / (1 + Math.exp(h - a));
/** The text as the model saw it in training: without marks of layout that give away where a text was copied from. */
export const normal = (text, rules = []) => rules.reduce((t, r) => t.replace(new RegExp(r.pattern, 'gmu'), r.replacement.replace(/\\(\d)/g, '$$$1')), text).trim();
