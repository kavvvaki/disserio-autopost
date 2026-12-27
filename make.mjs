// Real topics for the topic pages of disserio.com: one subject and one language per request, to the free tiers of Gemini and Mistral.
// Keys come from GitHub Secrets and are never printed. Everything is checked by rules here and read by a person before it goes on the site.
import fs from 'node:fs'; import { execSync } from 'node:child_process';
const G = process.env.GEMINI_API_KEY, M = process.env.MISTRAL_API_KEY, S = JSON.parse(fs.readFileSync('subjects.json')), X = JSON.parse(fs.readFileSync('sample.json')), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), END = Date.now() + 5.3 * 36e5;
const P = [['g', 'gemini-3.8-flash'], ['g', 'gemini-flash-latest'], ['m', 'mistral-large-latest'], ['g', 'gemini-3.5-flash-lite'], ['m', 'mistral-medium-latest']].filter(([k]) => (k === 'g' ? G : M)), cool = P.map(() => 0);
const LANG = { ru: 'Russian', en: 'English', kk: 'Kazakh' }, KINDS = { kurs: 'coursework', diplom: 'bachelor thesis', mag: "master's dissertation", ref: 'short survey paper', esse: 'essay' };
const RULES = (l) => `You are an experienced supervisor. Write topics for student papers in ${LANG[l]}. Return one JSON object with the keys ${Object.keys(KINDS).map((k) => `"${k}" (${KINDS[k]})`).join(', ')}; each value is an array of exactly 8 pairs [topic, how].
"topic": 5-16 words, one concrete question or comparison a student can finish. It names a thing, a method or a place, not a slogan. Never write: improving the efficiency of, ways of improvement, current problems of, innovative, in modern conditions, foreign experience and prospects, digital twins and automation.
"how": 1-2 short sentences: what data, sources, equipment or document to use and what to measure or compare. For essays: which argument and which objection to weigh. Name a dataset, a standard, a law or a book only if you are sure that it exists; otherwise describe the type of source. No invented numbers or results.
The five kinds differ in depth: a coursework repeats a known method, a thesis solves one practical task, a dissertation has a research question. No topic appears twice. No danger: nothing that explains how to harm people. ${l === 'en' ? 'The reader may be in any country.' : 'The reader studies in Kazakhstan, Russia or the CIS; local objects are welcome.'} ${l === 'kk' ? 'Write natural Kazakh in Cyrillic, not a word-for-word copy of Russian.' : ''}`;
async function call([k, model], sys, user) {
  const o = { method: 'POST', signal: AbortSignal.timeout(170000), headers: { 'content-type': 'application/json' } };
  const r = k === 'g' ? await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { ...o, headers: { ...o.headers, 'x-goog-api-key': G }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: .7, responseMimeType: 'application/json' } }) })
    : await fetch('https://api.mistral.ai/v1/chat/completions', { ...o, headers: { ...o.headers, authorization: `Bearer ${M}` }, body: JSON.stringify({ model, temperature: .6, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
  if (!r.ok) return { status: r.status }; const d = await r.json(); return { text: k === 'g' ? d.candidates[0].content.parts.map((x) => x.text || '').join('') : d.choices[0].message.content };
}
const BAN = /повышени[ея] эффективност|пути совершенствован|актуальные проблемы|инновационн|в современных условиях|зарубежный опыт|цифров\S+ двойник|improving the efficiency|ways of improv|innovative|digital twin/i;
function bad(t, l) {
  let o; try { o = JSON.parse(t); } catch { return 'json'; } const seen = new Set();
  for (const k of Object.keys(KINDS)) { const a = o[k]; if (!Array.isArray(a) || a.length !== 8) return `${k}: count`; for (const p of a) { if (!Array.isArray(p) || p.length !== 2 || p.some((x) => typeof x !== 'string')) return `${k}: pair`; const [a1, h] = p; if (a1.length < 20 || a1.length > 150 || h.length < 25 || h.length > 330) return `${k}: length`; if (BAN.test(a1)) return `${k}: slogan`; if (/[*_#<>`]/.test(a1 + h)) return `${k}: marks`; const s = a1.toLowerCase(); if (seen.has(s)) return `${k}: twice`; seen.add(s); if (l !== 'en' && !/[а-я]{4}/i.test(a1)) return 'language'; } }
  if (l === 'kk' && (JSON.stringify(o).match(/[әғқңөұүһі]/gi) || []).length < 300) return 'not kazakh'; return '';
}
const save = (m) => { try { execSync(`git add out && git commit -qm "${m}" && git pull -q --rebase && git push -q`, { stdio: 'pipe' }); } catch (e) { console.log('save', String(e.stderr || e.message).slice(0, 120)); } };
for (const l of ['ru', 'en', 'kk']) for (const s of S) {
  const f = `out/${s.slug}.${l}.json`; if (fs.existsSync(f)) continue; const two = Object.fromEntries(Object.entries(X[l] || X.ru).map(([k, v]) => [k, v.slice(0, 2)]));
  const user = `Subject: ${s[l]} (${s.en}). Its usual objects: ${s.objs.join('; ')}. Go beyond this list.\nThe level of quality, shown for another subject (AI), two of eight pairs per key${l === 'kk' ? ', in Russian' : ''}: ${JSON.stringify(two)}`;
  for (let n = 0, miss = 0; miss < 4 && Date.now() < END;) { const now = Date.now(), i = cool.findIndex((c) => c <= now); if (i < 0) { await sleep(Math.min(60000, Math.min(...cool) - now + 300)); continue; }
    try { const r = await call(P[i], RULES(l), user); if (r.status) { cool[i] = Date.now() + (r.status === 429 ? Math.min(18e5, 60000 * 2 ** Math.min(5, (cool[`n${i}`] = (cool[`n${i}`] || 0) + 1))) : r.status === 404 ? 1e9 : 30000); console.log(P[i][1], r.status); continue; } cool[`n${i}`] = 0; cool[i] = Date.now() + 7000;
      const t = r.text.replace(/^```(?:json)?|```$/g, '').trim(), why = bad(t, l); if (why) { miss++; console.log(s.slug, l, P[i][1], 'BAD', why); continue; } fs.writeFileSync(f, JSON.stringify({ by: P[i][1], ...JSON.parse(t) }, null, 1)); console.log(s.slug, l, P[i][1], 'ok'); save(`${s.slug} ${l}`); break;
    } catch (e) { cool[i] = Date.now() + 15000; console.log(P[i][1], String(e.message).slice(0, 80)); } }
  if (Date.now() >= END) process.exit(0);
}
