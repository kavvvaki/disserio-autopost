// Загрузка r2site/ в бакет R2 через REST API Cloudflare (нужен CLOUDFLARE_API_TOKEN с правом R2 Edit).
import { readdir, readFile } from "node:fs/promises";
import { join, extname, relative, sep } from "node:path";

const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACC } = process.env;
const BUCKET = process.env.R2_BUCKET || "disserio-pages";
const ROOT = process.argv[2] || "r2site";
const CONC = Number(process.env.CONC || 10);
if (!TOKEN || !ACC) { console.error("нет CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID"); process.exit(2); }

const TYPES = { ".html": "text/html; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

async function* walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}

async function put(file) {
  const key = relative(ROOT, file).split(sep).join("/");
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/${BUCKET}/objects/${key.split("/").map(encodeURIComponent).join("/")}`;
  const body = await readFile(file);
  let last = "";
  for (let a = 1; a <= 10; a++) {
    try {
      const r = await fetch(url, { method: "PUT", body, headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": TYPES[extname(file)] || "application/octet-stream" } });
      if (r.ok) return;
      if (r.status === 401 || r.status === 403) { console.error(`ОШИБКА ${r.status} на ${key}: ${(await r.text()).slice(0, 300)}`); process.exit(3); }
      last = `${r.status} ${(await r.text()).slice(0, 150)}`;
      const ra = Number(r.headers.get("retry-after")) || 0;
      await new Promise(s => setTimeout(s, Math.max(ra * 1000, 1000 * a)));
    } catch (e) { last = String(e.message); await new Promise(s => setTimeout(s, 1000 * a)); }
  }
  throw new Error(`не загрузилось: ${key} (${last})`);
}

const files = []; for await (const f of walk(ROOT)) files.push(f);
console.log(`файлов к загрузке: ${files.length}`);
let i = 0, done = 0; const failed = [];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < files.length) {
    const f = files[i++];
    try { await put(f); } catch (e) { failed.push(f); console.error(e.message); }
    if (++done % 1000 === 0) console.log(`загружено ${done}`);
  }
}));
for (const f of failed.splice(0)) { try { await put(f); } catch (e) { failed.push(f); console.error(e.message); } }
console.log(`готово: ${done - failed.length} из ${files.length}`);
if (failed.length) process.exit(1);
