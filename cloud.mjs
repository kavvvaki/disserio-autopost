// tools/translate.mjs speaks {system,user,temperature} -> {text}; this passes it to the free tiers of Mistral and Gemini (keys: GitHub Secrets only, never printed).
import http from 'node:http'; import { plain } from './adapter.mjs';
const G = process.env.GEMINI_API_KEY, M = process.env.MISTRAL_API_KEY, L = process.env.L, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mist = [['m', 'mistral-large-latest'], ['m', 'mistral-medium-latest'], ['m', 'mistral-small-latest']], gem = [['g', 'gemini-3.8-flash'], ['g', 'gemini-3.5-flash-lite'], ['g', 'gemini-flash-latest'], ['g', 'gemini-flash-lite-latest'], ['g', 'gemma-4-31b-it'], ['g', 'gemma-4-26b-a4b-it']];
// Gemini is the better writer for these, Mistral for the rest; each takes over when the other is out of its free limit.
const P = (/^(zh|ja|ko|ar|hi|th|he|fa|bn|kk|sw|vi)$/.test(L) ? [...gem, ...mist] : [...mist, ...gem]).filter(([k]) => (k === 'g' ? G : M)), cool = P.map(() => 0), n = {};
async function call([k, model], b) {
  const o = { method: 'POST', signal: AbortSignal.timeout(150000), headers: { 'content-type': 'application/json' } };
  const r = k === 'g' ? await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { ...o, headers: { ...o.headers, 'x-goog-api-key': G }, body: JSON.stringify({ systemInstruction: { parts: [{ text: b.system }] }, contents: [{ role: 'user', parts: [{ text: b.user }] }], generationConfig: { temperature: b.temperature, responseMimeType: 'application/json' } }) })
    : await fetch('https://api.mistral.ai/v1/chat/completions', { ...o, headers: { ...o.headers, authorization: `Bearer ${M}` }, body: JSON.stringify({ model, temperature: b.temperature, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: b.system }, { role: 'user', content: b.user }] }) });
  if (!r.ok) return { status: r.status }; const d = await r.json(); return { text: k === 'g' ? d.candidates[0].content.parts.map((x) => x.text || '').join('') : d.choices[0].message.content };
}
http.createServer((q, res) => { let s = ''; q.on('data', (d) => (s += d)).on('end', async () => {
  res.writeHead(200, { 'content-type': 'application/json' }); res.write(' '); const t = setInterval(() => res.write(' '), 20000), end = (o) => { clearInterval(t); res.end(JSON.stringify(o)); };
  const b = JSON.parse(s), ids = Object.keys(JSON.parse(b.user)); b.system += '\nReturn one flat JSON object: exactly the ids of the input as keys, one string per id.';
  for (let a = 0; a < 40; a++) {
    const now = Date.now(), i = cool.findIndex((c) => c <= now); if (i < 0) { await sleep(Math.min(...cool) - now + 300); continue; }
    try { const r = await call(P[i], b); if (r.status) { if (!(n.first ||= {})[P[i][1] + r.status]) { n.first[P[i][1] + r.status] = 1; console.log(P[i][1], r.status); } n[`${P[i][1]} ${r.status}`] = (n[`${P[i][1]} ${r.status}`] || 0) + 1; cool[i] = Date.now() + (r.status === 429 ? 12000 * Math.min(8, 1 + (n[`${P[i][1]} 429`] || 0) / 4) : r.status >= 500 ? 15000 : 36e5); continue; }
      let o; try { o = plain(r.text, ids); } catch { o = {}; for (const m of r.text.matchAll(/"((?:[^"\\]|\\.)+)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) if (ids.includes(m[1])) try { o[m[1]] = JSON.parse(`"${m[2]}"`); } catch {} } n[P[i][1]] = (n[P[i][1]] || 0) + 1; n[`${P[i][1]} 429`] = 0; delete n.first?.x; if (Object.keys(o).length) { console.log(new Date().toISOString().slice(11, 19), P[i][1], `${Object.keys(o).length}/${ids.length}`, JSON.stringify({ ...n, first: undefined })); return end({ text: JSON.stringify(o), usage: {} }); } cool[i] = Date.now() + 2000;
    } catch (e) { console.log(P[i][1], String(e.message).slice(0, 80)); cool[i] = Date.now() + 8000; }
  }
  end({ error: 'no provider' });
}); }).listen(8090);
