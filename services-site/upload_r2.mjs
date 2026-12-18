// Загрузка r2site/ в бакет R2 через REST API Cloudflare (нужен CLOUDFLARE_API_TOKEN с правом R2 Edit).
import { readdir, readFile } from "node:fs/promises";
import { join, extname, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { plan, deletable, nextManifest } from "./r2plan.mjs";
// Устаревшие объекты (есть в бакете, но нет в сборке) по умолчанию НЕ удаляются, а попадают в отчёт _stale.json.
// DELETE_STALE=1 переносит в корзину _trash/<дата>/ только те, у которых в r2_retire.json есть редирект или пометка retired.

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

const API = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/${BUCKET}/objects/`;
const MKEY = "_manifest.json";   // список «ключ → хеш» уже загруженного; по нему грузим только изменённое
const FULL = process.env.FULL_UPLOAD === "1";
let old = {};
if (!FULL) {
  try {
    const r = await fetch(API + MKEY, { headers: { Authorization: `Bearer ${TOKEN}` } });
    if (r.ok) old = await r.json(); else console.log(`манифеста нет (${r.status}) — грузим всё`);
  } catch (e) { console.log("манифест не прочитан — грузим всё"); }
}
const fresh = {};

async function put(file) {
  const key = relative(ROOT, file).split(sep).join("/");
  const url = API + key.split("/").map(encodeURIComponent).join("/");
  const body = await readFile(file);
  const h = createHash("sha1").update(body).digest("hex");
  if (old[key] === h) { fresh[key] = h; skipped++; return; }
  let last = "";
  for (let a = 1; a <= 10; a++) {
    try {
      const r = await fetch(url, { method: "PUT", body, headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": TYPES[extname(file)] || "application/octet-stream" } });
      if (r.ok) { fresh[key] = h; return; }
      if (r.status === 401 || r.status === 403) { console.error(`ОШИБКА ${r.status} на ${key}: ${(await r.text()).slice(0, 300)}`); process.exit(3); }
      last = `${r.status} ${(await r.text()).slice(0, 150)}`;
      const ra = Number(r.headers.get("retry-after")) || 0;
      await new Promise(s => setTimeout(s, Math.max(ra * 1000, 1000 * a)));
    } catch (e) { last = String(e.message); await new Promise(s => setTimeout(s, 1000 * a)); }
  }
  throw new Error(`не загрузилось: ${key} (${last})`);
}

let skipped = 0;
const files = []; for await (const f of walk(ROOT)) files.push(f);
const keyOf = (f) => relative(ROOT, f).split(sep).join("/");
const hashes = {};
for (const f of files) hashes[keyOf(f)] = createHash("sha1").update(await readFile(f)).digest("hex");
const P = plan(old, hashes);
console.log(`файлов в сборке: ${files.length}; новых/изменённых: ${P.upload.length}; без изменений: ${P.same.length}; устаревших в бакете: ${P.stale.length}`);
let i = 0, done = 0; const failed = [];
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < files.length) {
    const f = files[i++];
    try { await put(f); } catch (e) { failed.push(f); console.error(e.message); }
    if (++done % 1000 === 0) console.log(`загружено ${done}`);
  }
}));
for (const f of failed.splice(0)) { try { await put(f); } catch (e) { failed.push(f); console.error(e.message); } }
console.log(`готово: ${done - failed.length} из ${files.length}, пропущено без изменений: ${skipped}`);
if (failed.length) { console.error(`не загружено: ${failed.length}; манифест не обновляем, устаревшие не трогаем`); process.exit(1); }

async function req(method, key, body, type) {
  const r = await fetch(API + key.split("/").map(encodeURIComponent).join("/"), { method, body, headers: { Authorization: `Bearer ${TOKEN}`, ...(type ? { "Content-Type": type } : {}) } });
  if (!r.ok && !(method === "DELETE" && r.status === 404)) throw new Error(`${method} ${key}: ${r.status}`);
  return r;
}
const removed = [];
if (P.stale.length) {
  const rules = existsSync("r2_retire.json") ? JSON.parse(await readFile("r2_retire.json", "utf8")) : {};
  const D = deletable(P.stale, rules);
  if (process.env.DELETE_STALE === "1") {
    const day = new Date().toISOString().slice(0, 10);
    for (const k of D.ok) {   // мягкое удаление: копия в корзину, потом удаление оригинала; откат — вернуть из _trash/
      try {
        const g = await req("GET", k);
        await req("PUT", `_trash/${day}/${k}`, await g.arrayBuffer(), g.headers.get("content-type") || TYPES[extname(k)] || "application/octet-stream");
        await req("DELETE", k); removed.push(k);
      } catch (e) { console.error("не убрано:", e.message); }
    }
    console.log(`в корзину _trash/${day}/: ${removed.length}; оставлено (нет редиректа/retired): ${D.keep.length}`);
  } else console.log(`устаревшие не удаляются (DELETE_STALE не задан); можно убрать с правилом: ${D.ok.length}, без правила: ${D.keep.length}`);
  try { await req("PUT", "_stale.json", JSON.stringify({ date: new Date().toISOString(), stale: P.stale.filter(k => !removed.includes(k)) }, null, 1), "application/json"); }
  catch (e) { console.error("отчёт _stale.json не сохранён:", e.message); process.exit(1); }
}
try { await req("PUT", MKEY, JSON.stringify(nextManifest(old, fresh, removed)), "application/json"); console.log("манифест сохранён"); }
catch (e) { console.error("ОШИБКА: манифест не сохранён —", e.message); process.exit(1); }
