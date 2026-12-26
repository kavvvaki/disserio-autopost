// A separate thread: the model is downloaded once, kept by the browser and asked here. The text never leaves the device.
import { Tokenizer } from '@huggingface/tokenizers';
import { normal, passages, softmax } from '../engine/ai.mjs';
const V = 'textavera-models-1', ready = {}; let ort, list;
const say = (o) => postMessage(o);
async function part(path, on) {
  let c = null; try { c = await caches.open(V); } catch { /* private window */ } const hit = await c?.match(path); if (hit) { const b = await hit.arrayBuffer(); on(b.byteLength); return b; }
  const r = await fetch(path); if (!r.ok) throw new Error('net'); const rd = r.body.getReader(), out = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; out.push(value); n += value.length; on(value.length); }
  const b = new Uint8Array(n); let i = 0; for (const x of out) { b.set(x, i); i += x.length; } try { await c?.put(path, new Response(b.slice().buffer)); } catch { /* no room: it will be downloaded again */ } return b.buffer;
}
const join = (bs) => { if (bs.length === 1) return new Uint8Array(bs[0]); const u = new Uint8Array(bs.reduce((n, b) => n + b.byteLength, 0)); let i = 0; for (const b of bs) { u.set(new Uint8Array(b), i); i += b.byteLength; } return u; };
async function load(lang) {
  ort ||= await import(new URL('/vendor/ort/ort.wasm.min.mjs', location.origin).href); ort.env.wasm.wasmPaths = `${location.origin}/vendor/ort/`; ort.env.wasm.numThreads = 1;
  list ||= await (await fetch('/models/models.json')).json(); const m = list[lang]; let got = 0; const on = (n) => { got += n; say({ load: Math.min(99, Math.round(got / m.size * 100)), mb: Math.round(m.size / 1048576) }); }, file = async (ps) => join(await Promise.all(ps.map((p) => part(`/models/${p}`, on))));
  const [tok, model, spec, ...ext] = await Promise.all([file(m.tok), file(m.model), m.spec ? file(m.spec) : null, ...(m.ext || []).map((x) => file(x.parts))]), text = (u) => JSON.parse(new TextDecoder().decode(u));
  const T = new Tokenizer(text(tok), {}), S = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', externalData: (m.ext || []).map((x, i) => ({ path: x.path, data: ext[i] })) }), I = spec && text(spec);
  return { T, S, rules: I?.normalize || [], a: m.a, z: m.z };
}
async function ask(m, text) { // the mean over windows of 510 tokens, as the authors of the models do it
  const ids = m.T.encode(normal(text, m.rules), { add_special_tokens: false }).ids, W = 510; let s = 0, n = 0;
  for (let i = 0; i < Math.max(1, ids.length); i += W) { let w = ids.slice(i, i + W); if (i && w.length < 80) break; w = [m.a, ...w, m.z]; const T = ort.Tensor, r = await m.S.run({ input_ids: new T('int64', BigInt64Array.from(w, BigInt), [1, w.length]), attention_mask: new T('int64', new BigInt64Array(w.length).fill(1n), [1, w.length]) }), d = (r.logits || Object.values(r)[0]).data; s += softmax(+d[0], +d[1]) * w.length; n += w.length; } return s / n;
}
let turn = Promise.resolve(); onmessage = ({ data: { id, lang, text, one } }) => { turn = turn.then(async () => { try {
  const m = await (ready[lang] ||= load(lang)); if (one) return say({ id, p: await ask(m, text) });
  const P = passages(text); let done = 0; for (const x of P) { x.p = await ask(m, text.slice(x.a, x.b)); say({ work: Math.round(++done / (P.length + 1) * 100) }); }
  say({ id, p: await ask(m, P.length ? text.slice(P[0].a, P.at(-1).b) : text), list: P });
} catch (e) { delete ready[lang]; say({ id, error: e.message === 'net' ? 'net' : 'run', why: String(e.message).slice(0, 200) }); } }); };
