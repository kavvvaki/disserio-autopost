// Загрузка r2site/ в бакет R2 (только новое и изменённое) + правила устаревших адресов + отчёт.
// Запуск: node upload_r2.mjs r2site   (после gen.py, check.py, split_site.py)
// DRY_RUN=1 OLD_MANIFEST=файл.json — без сети: только план и проверка правил (для CI).
//
// Политика устаревших объектов (D-P0-8), по шагам:
//  1) здесь: сравнить старый манифест бакета с новой сборкой → список stale (есть в бакете, нет в сборке);
//  2) здесь: проверить r2_retire.json (redirects / retired) и записать его в бакет как _routes.json — Worker сразу
//     начинает отдавать 301/410 по этим адресам, даже пока старый объект ещё лежит;
//  3) stale без правила НЕ удаляются: продолжают открываться как раньше и попадают в отчёт _stale.json (CI пишет
//     предупреждение). Решение по ним — добавить правило в r2_retire.json;
//  4) удаление — отдельный шаг r2_retire.mjs уже после публикации Worker: он проверяет на живом сайте, что адрес
//     действительно отдаёт 301/410, и только тогда переносит объект в _trash/<дата>/ (восстановление: r2_restore.mjs).
import { readdir, readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { join, extname, relative, sep } from "node:path";
import { createHash } from "node:crypto";
import { plan, nextManifest, deletable, validateRules } from "./r2plan.mjs";
import { TYPES } from "./r2lib.mjs";

const ROOT = process.argv[2] || "r2site";
const CONC = Number(process.env.CONC || 10);
const DRY = process.env.DRY_RUN === "1";
const MKEY = "_manifest.json";
const PREFIXES = JSON.parse(readFileSync(new URL("./r2_prefixes.json", import.meta.url), "utf8"));

async function* walk(d) {
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) yield* walk(p); else yield p;
  }
}
async function listUrls(dir) {   // адреса страниц в site/ (assets) — для проверки целей редиректов
  const out = []; if (!existsSync(dir)) return out;
  for await (const f of walk(dir)) { const k = relative(dir, f).split(sep).join("/"); out.push("/" + k.replace(/index\.html$/, "")); }
  return out;
}

const files = []; for await (const f of walk(ROOT)) files.push(f);
const keyOf = (f) => relative(ROOT, f).split(sep).join("/");
const hashes = {};
for (const f of files) hashes[keyOf(f)] = createHash("sha1").update(await readFile(f)).digest("hex");
for (const k of Object.keys(hashes)) if (!PREFIXES.includes(k.split("/")[0])) { console.error(`ОШИБКА: ${k} не в разделах R2 ${PREFIXES}`); process.exit(4); }

const rules = existsSync("r2_retire.json") ? JSON.parse(await readFile("r2_retire.json", "utf8")) : { redirects: {}, retired: [] };
const ruleErrs = validateRules(rules, Object.keys(hashes), await listUrls("site"), PREFIXES);
if (ruleErrs.length) { ruleErrs.forEach((e) => console.error("ПРАВИЛО:", e)); process.exit(5); }

let B = null, old = {};
if (DRY) {
  old = process.env.OLD_MANIFEST && existsSync(process.env.OLD_MANIFEST) ? JSON.parse(readFileSync(process.env.OLD_MANIFEST, "utf8")) : {};
} else {
  const { bucket } = await import("./r2lib.mjs"); B = bucket();
  if (process.env.FULL_UPLOAD !== "1") {
    try { old = (await B.getJSON(MKEY)) || {}; } catch (e) { console.log("манифест не прочитан — грузим всё"); }
  }
}
const P = plan(old, hashes);
const D = deletable(P.stale, rules);
console.log(`файлов в сборке: ${files.length}; новых/изменённых: ${P.upload.length}; без изменений: ${P.same.length}; устаревших в бакете: ${P.stale.length} (с правилом: ${D.ok.length}, без правила: ${D.keep.length}); правил: ${Object.keys(rules.redirects || {}).length} redirect, ${(rules.retired || []).length} retired`);
if (D.keep.length) console.log(`::warning::устаревших объектов без правила: ${D.keep.length} (открываются по-старому). Добавьте их в r2_retire.json. Примеры: ${D.keep.slice(0, 5).join(", ")}`);
if (DRY) process.exit(0);

const todo = new Set(P.upload), fresh = {};
for (const k of P.same) fresh[k] = hashes[k];
const failed = [];
async function put(f) {
  const key = keyOf(f), body = await readFile(f);
  let last = "";
  for (let a = 1; a <= 10; a++) {
    try {
      const r = await fetch(B.url(key), { method: "PUT", body, signal: AbortSignal.timeout(60000), headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`, "Content-Type": TYPES[extname(f)] || "application/octet-stream" } });
      if (r.ok) { fresh[key] = hashes[key]; return; }
      if (r.status === 401 || r.status === 403) { console.error(`ОШИБКА ${r.status} на ${key}`); process.exit(3); }
      last = String(r.status);
      const ra = Number(r.headers.get("retry-after")) || 0;
      await new Promise((s) => setTimeout(s, Math.max(ra * 1000, 1000 * a)));
    } catch (e) { last = e.message; await new Promise((s) => setTimeout(s, 1000 * a)); }
  }
  throw new Error(`не загрузилось: ${key} (${last})`);
}
const queue = files.filter((f) => todo.has(keyOf(f)));
let i = 0, done = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < queue.length) {
    const f = queue[i++];
    try { await put(f); } catch (e) { failed.push(f); console.error(e.message); }
    if (++done % 1000 === 0) console.log(`загружено ${done} из ${queue.length}`);
  }
}));
for (const f of failed.splice(0)) { try { await put(f); } catch (e) { failed.push(f); console.error(e.message); } }
console.log(`загружено: ${queue.length - failed.length} из ${queue.length}; без изменений: ${P.same.length}`);
if (failed.length) { console.error(`не загружено: ${failed.length}; манифест и правила не обновляем`); process.exit(1); }

try {
  await B.putJSON("_routes.json", { redirects: rules.redirects || {}, retired: rules.retired || [] });
  await B.putJSON("_stale.json", { date: new Date().toISOString(), with_rule: D.ok, without_rule: D.keep });
  await B.putJSON(MKEY, nextManifest(old, fresh, []));
  console.log("правила (_routes.json), отчёт (_stale.json) и манифест сохранены");
} catch (e) { console.error("ОШИБКА записи служебных файлов:", e.message); process.exit(1); }
