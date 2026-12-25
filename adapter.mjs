// tools/translate.mjs speaks {system,user,temperature} -> {text,usage}; this passes it to the local llama-server.
// Headers go out at once and spaces follow, so that a slow answer does not hit the client's five-minute header limit.
// The reply is held to a schema: exactly the ids that were asked, each a string. Without it the model nested or wrapped the ids for some languages, and every line was thrown away.
import http from 'node:http'; import { pathToFileURL } from 'node:url';
export const schema = (user) => { const ids = Object.keys(JSON.parse(user)); return { type: 'object', properties: Object.fromEntries(ids.map((k) => [k, { type: 'string' }])), required: ids, additionalProperties: false }; };
// Any shape back to {id: text}: nested objects, a wrapper around the ids, [English, translation] pairs.
export const plain = (text, ids) => {
  const o = {}, walk = (v, p) => { if (typeof v === 'string') { const k = ids.find((x) => x === p) || ids.find((x) => p.endsWith(`.${x}`)); if (k && !(k in o)) o[k] = v; } else if (Array.isArray(v) && ids.some((x) => x === p || p.endsWith(`.${x}`))) walk(v.at(-1), p); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, p ? `${p}.${k}` : k); };
  walk(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), ''); return o;
};
const call = (body) => new Promise((ok, no) => { const p = http.request({ port: 8080, path: '/v1/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' } }, (a) => { let o = ''; a.on('data', (d) => (o += d)).on('end', () => { try { const j = JSON.parse(o); j.choices ? ok(j) : no(new Error(o.slice(0, 200))); } catch (e) { no(e); } }); }); p.on('error', no); p.end(JSON.stringify(body)); });
if (import.meta.url === pathToFileURL(process.argv[1]).href) http.createServer((q, r) => { let s = ''; q.on('data', (d) => (s += d)).on('end', async () => {
  r.writeHead(200, { 'content-type': 'application/json' }); r.write(' '); const t = setInterval(() => r.write(' '), 20000), end = (o) => { clearInterval(t); r.end(JSON.stringify(o)); };
  try {
    const b = JSON.parse(s), ids = Object.keys(JSON.parse(b.user)), body = { messages: [{ role: 'system', content: b.system }, { role: 'user', content: b.user }], temperature: b.temperature, max_tokens: 6000, chat_template_kwargs: { enable_thinking: false } };
    let j, how = 'schema'; try { j = await call({ ...body, response_format: { type: 'json_schema', json_schema: { name: 'texts', strict: true, schema: schema(b.user) } } }); } catch (e) { how = `free (${e.message.slice(0, 120)})`; j = await call({ ...body, response_format: { type: 'json_object' } }); }
    const text = j.choices[0].message.content; let o = {}; try { o = plain(text, ids); } catch (e) { how += ` BROKEN ${e.message.slice(0, 80)}`; }
    const got = Object.keys(o).length; console.log(new Date().toISOString(), how, `${got}/${ids.length}`, j.choices[0].finish_reason, `${j.usage?.completion_tokens} tok`, `${(j.timings?.predicted_per_second || 0).toFixed(1)}/s`, got < ids.length ? `RAW ${text.slice(0, 400)}` : '');
    end({ text: JSON.stringify(o), usage: j.usage });
  } catch (e) { console.log(new Date().toISOString(), 'error', e.message.slice(0, 200)); end({ error: e.message }); }
}); }).listen(8090);
