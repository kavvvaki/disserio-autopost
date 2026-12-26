// The list of earthquakes: our own server first, the open feed of USGS when it does not answer.
import { json } from './common.js'; import { fromUsgs, rows, usgsUrl } from '../engine/live.mjs';
export async function quakes(span) { try { const j = await json(`/api/quakes?span=${span}`, 15000); if (!Array.isArray(j.rows)) throw Error('shape'); return j; } catch { const r = rows(await json(usgsUrl(span), 20000), fromUsgs), now = Date.now(); return { span, now, src: { usgs: { ok: true, at: now }, emsc: { ok: false, at: 0 } }, rows: r.sort((a, b) => b.t - a.t) }; } }
