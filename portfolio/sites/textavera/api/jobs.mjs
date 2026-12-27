// Textavera: a paid paper is processed here, not in the page. The buyer can close the browser: the file waits with the order, after the payment
// it goes to the model piece by piece, and a finished Word file is made. The source is deleted as soon as the result is ready, the result after 7 days.
import { read } from '../engine/read.mjs'; import { repair } from '../engine/text.mjs'; import { packs, units } from '../engine/keep.mjs'; import { apply, plainDocx, trackedDocx } from '../engine/write.mjs';
import { ask, rewrite } from './live.mjs'; import { PART } from '../pay/plans.mjs';
export const BIG = 8 * 1048576, KEEP = 7 * 864e5, CHUNK = 1500000, AT_ONCE = 3; const RTL = ['ar', 'he', 'fa'], enc = new TextEncoder();
/** «0-3,7»: the paragraphs that were chosen on the page; an empty line means all of them. */
export const picked = (s) => { const R = String(s || '').split(',').filter(Boolean).map((x) => x.split('-').map(Number)); return (i) => !R.length || R.some(([a, b = a]) => i >= a && i <= b); };
export const accept = (xml) => xml.replace(/<w:del [\s\S]*?<\/w:del>/g, '').replace(/<w:ins [^>]*>([\s\S]*?)<\/w:ins>/g, '$1');
export const SCHEMA = `CREATE TABLE IF NOT EXISTS job(id TEXT PRIMARY KEY, state TEXT, name TEXT, conf TEXT, n INT, fails INT, next INT, t INT);
CREATE TABLE IF NOT EXISTS bit(id TEXT, i INT, st INT, a INT, b INT, out TEXT, PRIMARY KEY(id, i));
CREATE TABLE IF NOT EXISTS blob(id TEXT, k TEXT, i INT, v BLOB, PRIMARY KEY(id, k, i));`;
export class Jobs {
  /** run(x, cf): the model; meter: characters and the daily allowance; done(order id): the letter; alarm(text): the owner. */
  constructor(sql, { run, meter, done, alarm, now = () => Date.now() }) { Object.assign(this, { sql, run, meter, done, alarm, now }); }
  static migrate(sql) { for (const s of SCHEMA.split(';')) if (s.trim()) sql.exec(s); }
  q(s, ...a) { return this.sql.exec(s, ...a).toArray(); } one(s, ...a) { return this.q(s, ...a)[0]; }
  put(id, k, u) { this.q('DELETE FROM blob WHERE id = ? AND k = ?', id, k); for (let i = 0, p = 0; p < u.length || !i; i++, p += CHUNK) this.q('INSERT INTO blob(id, k, i, v) VALUES (?, ?, ?, ?)', id, k, i, u.slice(p, p + CHUNK)); }
  get(id, k) { const L = this.q('SELECT v FROM blob WHERE id = ? AND k = ? ORDER BY i', id, k).map((x) => new Uint8Array(x.v)); if (!L.length) return null; const u = new Uint8Array(L.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of L) { u.set(x, p); p += x.length; } return u; }
  /** The file comes with the order, before the payment. */
  async take(o, name, conf, buf, pick = '') {
    const was = this.one('SELECT state FROM job WHERE id = ?', o.id); if (was && was.state !== 'wait') return { error: 'late' }; if (o.paid && was) return { error: 'late' }; if (!buf.byteLength || buf.byteLength > BIG) return { error: 'size' };
    const c = ask({ ...conf, lines: ['Twenty letters at least.'] }); if (!c) return { error: 'ask' }; let d; try { d = await read({ name, arrayBuffer: async () => buf }); } catch { return { error: 'kind' }; }
    const raw = d.text.replace(/\r\n?/g, '\n'), text = repair(raw).trim(), L = units(text).filter((_, i) => picked(pick)(i)), n = L.reduce((s, u) => s + u.b - u.a, 0); if (!L.length) return { error: 'few' }; if (n > o.pages * PART) return { error: 'pages' };
    this.drop(o.id); this.put(o.id, 'text', enc.encode(text)); if (d.kind === 'docx' && text === d.text) this.put(o.id, 'src', new Uint8Array(buf)); const { lines, n: _n, heat, ...keep } = c;
    L.forEach((u, i) => this.q('INSERT INTO bit(id, i, st, a, b, out) VALUES (?, ?, 0, ?, ?, NULL)', o.id, i, u.a, u.b));
    this.q('INSERT INTO job(id, state, name, conf, n, fails, next, t) VALUES (?, ?, ?, ?, ?, 0, 0, ?)', o.id, 'wait', String(name).replace(/\.\w{1,5}$/, '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').trim().slice(0, 80), JSON.stringify(keep), L.length, this.now()); return { ok: true, n: L.length };
  }
  drop(id) { for (const t of ['job', 'bit', 'blob']) this.q(`DELETE FROM ${t} WHERE id = ?`, id); }
  view(id) { const j = this.one('SELECT state, n FROM job WHERE id = ?', id); return j ? { state: j.state, m: j.n, n: this.one('SELECT count(*) n FROM bit WHERE id = ? AND st > 0', id).n } : undefined; }
  edits(id) { return this.one('SELECT 1 x FROM job WHERE id = ? AND state = ?', id, 'done') ? this.q('SELECT a, b, st, out FROM bit WHERE id = ? ORDER BY i', id).map((x) => ({ a: x.a, b: x.b, ok: x.st === 1, to: x.out || '' })) : null; }
  file(id, k) { const j = this.one('SELECT name FROM job WHERE id = ? AND state = ?', id, 'done'), u = j && this.get(id, k === 'track' ? 'track' : 'word'); return u ? { u, name: `${j.name ? `${j.name} ` : ''}Textavera.docx` } : null; }
  /** When the next piece is due; null when nothing waits. Only paid orders are worked on. */
  next() { return this.one("SELECT min(j.next) t FROM job j JOIN orders o ON o.id = j.id WHERE o.paid IS NOT NULL AND j.state IN ('wait', 'run')")?.t ?? null; }
  async tick() {
    const j = this.one("SELECT j.*, o.pages FROM job j JOIN orders o ON o.id = j.id WHERE o.paid IS NOT NULL AND j.state IN ('wait', 'run') AND j.next <= ? ORDER BY o.paid LIMIT 1", this.now()); if (!j) return false;
    const c = JSON.parse(j.conf), text = new TextDecoder().decode(this.get(j.id, 'text')), todo = this.q('SELECT i, a, b FROM bit WHERE id = ? AND st = 0 ORDER BY i', j.id); if (j.state === 'wait') this.q("UPDATE job SET state = 'run' WHERE id = ?", j.id);
    if (!todo.length) { try { await this.finish(j, c, text); } catch (e) { await this.later(j, `Word: ${e?.message}`); } return true; } let bad = '';
    await Promise.all(packs(todo).slice(0, AT_ONCE).map(async (p) => {
      const lines = p.map((u) => text.slice(u.a, u.b)), n = lines.join('').length, who = { kind: 'order', who: j.id }, t = this.meter.take({ ...who, n, size: j.pages, mode: c.mode }); if (t.error === 'limit') { for (const u of p) this.q('UPDATE bit SET st = 2 WHERE id = ? AND i = ?', j.id, u.i); return; } if (t.error) { bad = t.error; return; }
      try { const { out, used } = await rewrite((x) => this.run(x, t.cf), { ...c, lines, n, heat: 0 }), back = out.reduce((s, x, i) => s + (x.ok ? 0 : lines[i].length), 0); this.meter.give({ ...who, day: t.day, back, est: t.est, used }); out.forEach((x, i) => this.q('UPDATE bit SET st = ?, out = ? WHERE id = ? AND i = ?', x.ok && x.t !== lines[i] ? 1 : 2, x.ok && x.t !== lines[i] ? x.t : null, j.id, p[i].i)); }
      catch (e) { this.meter.give({ ...who, day: t.day, back: n, est: t.est, used: 0 }); bad = String(e?.message || 'model').slice(0, 120); }
    }));
    if (bad) await this.later(j, bad); else this.q('UPDATE job SET fails = 0, next = 0 WHERE id = ?', j.id);
    return true;
  }
  /** Something is down: the next try comes later and later, at most half an hour apart; the owner hears of it once. */
  async later(j, why) { const f = j.fails + 1; this.q('UPDATE job SET fails = ?, next = ? WHERE id = ?', f, this.now() + Math.min(18e5, 3e4 * 2 ** Math.min(f, 6)), j.id); if (f === 6) try { await this.alarm?.(`Textavera: оплаченный заказ ${j.id} задерживается (${String(why).slice(0, 120)}). Сервер пробует снова сам.`); } catch { /* the order matters more than the message */ } }
  async finish(j, c, text) {
    const E = this.q('SELECT a, b, out FROM bit WHERE id = ? AND st = 1 ORDER BY i', j.id).map((x) => ({ a: x.a, b: x.b, to: x.out })), src = this.get(j.id, 'src'), rtl = RTL.includes(c.mode === 'trans' ? c.to : c.lang), u8 = async (b) => new Uint8Array(await b.arrayBuffer());
    let word = null, track = null; if (src) try { word = (await trackedDocx(src.buffer, text, E, { rtl, after: accept })).blob; track = (await trackedDocx(src.buffer, text, E, { rtl })).blob; } catch { word = null; } /* a strange Word file: the text still comes back, in a new one */
    if (!word) { word = await plainDocx(apply(text, E), [], { rtl }); track = await plainDocx(text, E, { rtl }); }
    this.put(j.id, 'word', await u8(word)); this.put(j.id, 'track', await u8(track)); this.q("DELETE FROM blob WHERE id = ? AND k IN ('text', 'src')", j.id); this.q("UPDATE job SET state = 'done', t = ? WHERE id = ?", this.now(), j.id); await this.done?.(j.id);
  }
  /** Results older than 7 days and files of orders that nobody paid for in 2 days are deleted. */
  tidy() { const t = this.now(); for (const x of this.q("SELECT id FROM job WHERE (state = 'done' AND t < ?) OR (state = 'wait' AND t < ? AND id NOT IN (SELECT id FROM orders WHERE paid IS NOT NULL))", t - KEEP, t - 2 * 864e5)) this.drop(x.id); }
}
