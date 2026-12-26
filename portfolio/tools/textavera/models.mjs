// Puts the detectors into the build: node tools/textavera/models.mjs <folder with the files of the release textavera-models-1>
// Cloudflare takes files up to 25 MB, so the big ones are cut; a file that several languages share is kept once.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const from = process.argv[2], OUT = 'dist-static/textavera.disserio.com', M = join(OUT, 'models'), CUT = 24e6, list = {}, seen = {}; mkdirSync(M, { recursive: true });
const put = (name) => { if (seen[name]) return seen[name]; const b = readFileSync(join(from, name)), out = []; for (let i = 0; i * CUT < b.length; i++) { const f = b.length > CUT ? `${name}.${i}` : name; writeFileSync(join(M, f), b.subarray(i * CUT, (i + 1) * CUT)); out.push(f); } return (seen[name] = out); }, size = (...n) => n.reduce((s, x) => s + statSync(join(from, x)).size, 0);
const TAG = process.env.TAG || 'f16';
for (const l of ['ru', 'en', 'es', 'fr', 'de', 'pt', 'zh', 'ja', 'ar', 'hi']) {
  const one = `model-${l}.onnx`, many = `${TAG}-${l}.onnx`, tok = `tok-${l}.json`; if (!existsSync(join(from, tok))) { if (!process.env.SOME) throw new Error(`${l}: no model`); continue; } const t = JSON.parse(readFileSync(join(from, tok), 'utf8')), id = (...n) => n.map((x) => t.added_tokens.find((a) => a.content === x)?.id).find((x) => x !== undefined);
  const base = { tok: put(tok), a: id('[CLS]', '<bos>'), z: id('[SEP]', '<eos>') }; if (base.a === undefined || base.z === undefined) throw new Error(`${l}: no marks of the start and the end`);
  if (existsSync(join(from, one))) list[l] = { ...base, model: put(one), size: size(tok, one), ...(existsSync(join(from, `spec-${l}.json`)) && { spec: put(`spec-${l}.json`) }) };
  else { const ext = [`${TAG}-${l}.bin`, `${TAG}-body.bin`]; list[l] = { ...base, model: put(many), ext: ext.map((path) => ({ path, parts: put(path) })), size: size(tok, many, ...ext) }; }
}
writeFileSync(join(M, 'models.json'), JSON.stringify(list)); if (existsSync(join(from, 'SOURCES.txt'))) copyFileSync(join(from, 'SOURCES.txt'), join(M, 'SOURCES.txt'));
const O = 'node_modules/onnxruntime-web/dist', V = join(OUT, 'vendor/ort'); mkdirSync(V, { recursive: true }); for (const f of ['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) copyFileSync(join(O, f), join(V, f));
writeFileSync(join(V, 'LICENSE.txt'), 'ONNX Runtime, Copyright (c) Microsoft Corporation, MIT License. https://github.com/microsoft/onnxruntime\n'); console.log('detectors:', Object.entries(list).map(([l, x]) => `${l} ${Math.round(x.size / 1048576)} MB`).join(', '));
