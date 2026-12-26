// Textavera: live wording. The text goes to an open language model on the same Cloudflare account, comes back and is not kept anywhere.
// Characters are counted only when a piece came back whole: with its references, quotations, numbers and chosen words in place.
import { mask, unmask, numbers } from '../engine/keep.mjs';
import { FREE, PART } from '../pay/plans.mjs';
export const MODEL = '@cf/google/gemma-4-26b-a4b-it', PIECE = 2600;
/** Neurons of a day: the account has 10 000 free ones and shares them with the translator of the sites. Beyond them the model answers with an error, not with a bill. */
export const DAY = { all: 9000, free: 4000 };
export const cost = (inn, out) => inn * .0091 + out * .0273;
const NAMES = new Intl.DisplayNames(['en'], { type: 'language' });
export const TONES = {
  study: 'a student paper: clear, exact, impersonal where the original is impersonal, no slang, terms of the subject stay',
  science: 'a research article: precise and restrained, terms of the subject stay, careful claims stay careful',
  work: 'a business text: direct, concrete, polite, verbs instead of nouns made of verbs',
  plain: 'a good popular article: simple everyday words, spoken rhythm, still correct',
  easy: 'a personal post: warm, conversational, the way one person tells another',
};
export const FORCE = { light: 'Change as little as possible: remove set phrases and padding, fix clumsy places, leave good sentences alone.', mid: 'Rebuild sentences where that makes them clearer: change their order and length, join or split them. Keep what already sounds natural.', strong: 'Write the thoughts anew in your own wording from beginning to end, with a different build of sentences. The meaning, the order of arguments and every fact stay.' };
export const SIZE = { less: 'Make it about a quarter shorter by dropping repetition and padding, never facts.', same: 'Keep about the same length.', more: 'You may be up to a quarter longer by spelling out what the text already implies. Add no new facts, examples, names or numbers.' };
export function prompt({ lang, tone, force, size, strict }) {
  return `You are an experienced human editor whose native language is ${NAMES.of(lang) || lang}. Rewrite the text so that it reads as if a thoughtful person wrote it in ${NAMES.of(lang) || lang}, the language of the original.
Kind of text: ${TONES[tone]}.
${FORCE[force]} ${SIZE[size]}
How people write: sentences of clearly different length, a short one next to a long one; one thought in each; plain verbs; the plain word where the original has a bookish one; the thing itself as the subject, not "the use of" or "the process of"; links between thoughts that follow from the sense, not from set phrases. A sentence may begin with "but", "and" or "so" where the kind of text allows it.
${PAIRS[lang] || PAIRS.en} Avoid: set phrases that say nothing, lists of three for the sake of rhythm, "not only … but also", rhetorical summaries, long dashes in every sentence, flattering adjectives.
Never: add or drop a fact, number, name, date or claim; change who did what; make a careful statement certain; add comments or headings.
Marks like ⟦1⟧ stand for references, quotations and terms. Copy each mark exactly once, at the place where it belongs by sense.${strict ? ' Last time a mark or a number was lost. Check every mark and every number before you answer.' : ''}
The input is paragraphs, each begins with its number: ¶1, ¶2 and so on. Return every paragraph with the same number at its start, in the same order, one line each. Never join, split or skip paragraphs. Return nothing else.`;
}
const PAIRS = { ru: 'Было: «Использование онлайн-платформ способствует повышению доступности знаний». Стало: «С онлайн-платформами до знаний проще добраться».\nБыло: «Таким образом, можно сделать вывод о том, что данный метод является эффективным». Стало: «Метод работает».\nБыло: «Важно отметить, что цены демонстрируют тенденцию к росту». Стало: «Цены растут».', en: 'Before: "The use of online platforms contributes to increased accessibility of knowledge." After: "Online platforms make knowledge easier to reach."\nBefore: "It can therefore be concluded that the method is an effective one." After: "The method works."\nBefore: "It is important to note that prices demonstrate a tendency towards growth." After: "Prices are rising."' };
/** Paragraphs of the answer by their numbers. */
export function split(text, n) { const out = Array(n).fill(''), m = [...text.matchAll(/¶\s*(\d+)[.):]?\s*/g)]; m.forEach((x, i) => { const k = +x[1] - 1; if (k >= 0 && k < n && !out[k]) out[k] = text.slice(x.index + x[0].length, m[i + 1]?.index ?? text.length).replace(/\s*\n\s*/g, ' ').trim(); }); if (n === 1 && !m.length) out[0] = text.replace(/\s*\n\s*/g, ' ').trim(); return out; }
const reply = (r) => String(r?.choices?.[0]?.message?.content ?? r?.response ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
/** One piece: paragraphs in, paragraphs out. ok: false means that a paragraph is returned as it was. What failed together is asked for again one by one. */
export async function rewrite(run, { lines, lang, tone, force, size, keep, heat = 0 }) {
  const out = lines.map((t) => ({ t, ok: false })); let used = 0;
  const ask1 = async (list, strict) => {
    let k = 0; const M = list.map((i) => { const m = mask(lines[i].replace(/\s*\n\s*/g, ' '), keep), from = k; k += m.kept.length; return { i, from, kept: m.kept, text: m.text.replace(/⟦(\d+)⟧/g, (_, n) => `⟦${+n + from}⟧`) }; }), src = M.map((m, j) => `¶${j + 1} ${m.text}`).join('\n');
    const r = await run({ messages: [{ role: 'system', content: prompt({ lang, tone, force, size, strict }) }, { role: 'user', content: src }], temperature: Math.min(1, { light: .4, mid: .75, strong: .95 }[force] + heat - (strict ? .25 : 0)), max_completion_tokens: Math.min(6000, 400 + src.length), chat_template_kwargs: { enable_thinking: false } });
    used += r?.usage ? cost(r.usage.prompt_tokens || 0, r.usage.completion_tokens || 0) : cost(src.length / 2.5 + 400, src.length / 2.5); const got = split(reply(r), M.length);
    M.forEach((m, j) => { if (!got[j]) return; const x = unmask(got[j].replace(/⟦(\d+)⟧/g, (_, n) => `⟦${+n - m.from}⟧`), m.kept), n = numbers(lines[m.i], x.text), ratio = x.text.length / lines[m.i].length; if (!(x.lost.length || n.miss.length || n.extra.length || ratio < .4 || ratio > 1.9 || /⟦|⟧|¶/.test(x.text))) out[m.i] = { t: x.text, ok: true }; });
  };
  await ask1(lines.map((_, i) => i), false); const left = out.map((x, i) => (x.ok ? -1 : i)).filter((i) => i >= 0); await Promise.all(left.map((i) => ask1([i], true))); return { out, used };
}
const enc = new TextEncoder(), hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const hmac = async (key, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));
const same = (a, b) => { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
/** Addresses with free access, as fingerprints. Typing an address opens nothing: the link goes to the owner's own chat. */
export const FRIENDS = new Set(['b621e75d560288668d9440d71ffbb0b5c13a159551195a7e46aa2a02dbcd553d', '372c6cc062d652ecd0ea23fb8f8efc2c4c5ac768a2d135927d2051081464b8ac', 'efd6e3e7d664e378f10a9c3128b5d7a031e53c7bb6ca29c24458bd934ad3a51d']);
export const mailKey = (m) => sha(`textavera:${String(m).trim().toLowerCase()}`);
export async function makePass(secret, id, now = Date.now()) { const body = `${id.slice(0, 16)}.${Math.floor(now / 1000) + 400 * 86400}`; return `${body}.${await hmac(secret, `pass:${body}`)}`; }
export async function goodPass(secret, pass, now = Date.now()) { const [id, till, sign] = String(pass || '').split('.'); if (!secret || !sign || +till < now / 1000) return false; return [...FRIENDS].some((x) => x.startsWith(id)) && same(sign, await hmac(secret, `pass:${id}.${till}`)); }
/** Counting lives in the Durable Object, the model is asked outside of it. */
export const TABLES = `CREATE TABLE IF NOT EXISTS live(who TEXT, day TEXT, n INT, PRIMARY KEY(who, day)); CREATE TABLE IF NOT EXISTS power(day TEXT PRIMARY KEY, free REAL, paid REAL);`;
export class Meter {
  constructor(sql, { now = () => Date.now() } = {}) { this.sql = sql; this.now = now; }
  static migrate(sql) { for (const s of TABLES.split(';')) if (s.trim()) sql.exec(s); }
  q(s, ...a) { return this.sql.exec(s, ...a).toArray(); } day() { return new Date(this.now()).toISOString().slice(0, 10); }
  used(who, day) { return this.q('SELECT n FROM live WHERE who = ? AND day = ?', who, day)[0]?.n || 0; }
  add(who, day, n) { this.q('INSERT INTO live(who, day, n) VALUES (?, ?, ?) ON CONFLICT(who, day) DO UPDATE SET n = max(0, n + excluded.n)', who, day, n); }
  /** kind: free (by visitor and day), order (by order, twice its size so that a place can be asked for again), pass (the owner). */
  take({ kind, who, n, size }) {
    const d = this.day(), p = this.q('SELECT free, paid FROM power WHERE day = ?', d)[0] || { free: 0, paid: 0 }, est = cost(n / 2.5 + 400, n / 2.5); if (p.free + p.paid + est > DAY.all || (kind === 'free' && p.free + est > DAY.free)) return { error: 'busy' };
    const day = kind === 'order' ? '' : d, cap = kind === 'free' ? FREE.day : kind === 'order' ? size * PART * 2 : Infinity, was = kind === 'pass' ? 0 : this.used(who, day); if (was + n > cap) return { error: 'limit', left: Math.max(0, cap - was) };
    if (kind !== 'pass') this.add(who, day, n); this.spend(kind, est); return { ok: true, est, day, left: Number.isFinite(cap) ? cap - was - n : null };
  }
  spend(kind, x) { const f = kind === 'free' ? x : 0, p = kind === 'free' ? 0 : x; this.q('INSERT INTO power(day, free, paid) VALUES (?, ?, ?) ON CONFLICT(day) DO UPDATE SET free = max(0, free + excluded.free), paid = max(0, paid + excluded.paid)', this.day(), f, p); }
  /** Afterwards: characters of pieces that did not come back are returned, the real cost replaces the guess. */
  give({ kind, who, day, back, est, used }) { if (back && kind !== 'pass') this.add(who, day, -back); this.spend(kind, used - est); return { ok: true }; }
  left(who) { return Math.max(0, FREE.day - this.used(who, this.day())); }
  tidy() { this.q("DELETE FROM live WHERE day <> '' AND day < ?", this.day()); this.q('DELETE FROM power WHERE day < ?', new Date(this.now() - 40 * 864e5).toISOString().slice(0, 10)); }
}
const LANG = /^[a-z]{2}$/, has = (o, k) => Object.hasOwn(o, String(k));
/** What a request may ask for; anything else is a mistake of the page or somebody's test. */
export function ask(b) { const lines = Array.isArray(b?.lines) ? b.lines.map((x) => String(x).trim()).filter(Boolean) : [], n = lines.join('').length; if (!lines.length || lines.length > 40 || n < 20 || n > PIECE * 1.3 || !LANG.test(b.lang) || !has(TONES, b.tone) || !has(FORCE, b.force) || !has(SIZE, b.size)) return null; return { lines, n, lang: b.lang, tone: b.tone, force: b.force, size: b.size, heat: b.again ? .15 : 0, keep: (Array.isArray(b.keep) ? b.keep : []).map((x) => String(x).slice(0, 80)).slice(0, 60) }; }
