// Полный сценарий политики R2 (D-P0-8): план, загрузка, устаревшие, правила, 301/410, проверка на «живом» сайте,
// мягкое удаление в корзину, восстановление, повторы, сбои. Бакет и сайт — в памяти (tests/r2-mock-fetch.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, copyFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { plan, deletable, nextManifest, validateRules } from "../services-site/r2plan.mjs";

const SS = fileURLToPath(new URL("../services-site/", import.meta.url));
const MOCK = new URL("./r2-mock-fetch.mjs", import.meta.url).href;
const PRE = JSON.parse(readFileSync(SS + "r2_prefixes.json", "utf8"));

function setup(files, { state = {}, rules = null, assets = ["index.html", "blog/index.html"] } = {}) {
  const d = mkdtempSync(join(tmpdir(), "r2t-"));
  for (const f of ["upload_r2.mjs", "r2plan.mjs", "r2lib.mjs", "r2_retire.mjs", "r2_restore.mjs", "r2_prefixes.json"]) copyFileSync(SS + f, join(d, f));
  write(d, "r2site", files);
  write(d, "site", Object.fromEntries(assets.map((a) => [a, "x"])));
  if (rules) writeFileSync(join(d, "r2_retire.json"), JSON.stringify(rules));
  writeFileSync(join(d, "state.json"), JSON.stringify({ objects: {}, fail: {}, site: {}, ...state }));
  return d;
}
function write(d, root, files) {
  rmSync(join(d, root), { recursive: true, force: true }); mkdirSync(join(d, root), { recursive: true });
  for (const [k, v] of Object.entries(files)) { mkdirSync(dirname(join(d, root, k)), { recursive: true }); writeFileSync(join(d, root, k), v); }
}
function run(d, script, args = [], env = {}) {
  const r = spawnSync("node", ["--import", MOCK, script, ...args], { cwd: d, encoding: "utf8",
    env: { ...process.env, CLOUDFLARE_API_TOKEN: "t", CLOUDFLARE_ACCOUNT_ID: "a", R2_MOCK_STATE: join(d, "state.json"), CONC: "2", ...env } });
  const st = JSON.parse(readFileSync(join(d, "state.json"), "utf8"));
  const obj = (k) => (k in st.objects ? Buffer.from(st.objects[k], "base64").toString() : undefined);
  return { code: r.status, out: r.stdout + r.stderr, st, obj, json: (k) => JSON.parse(obj(k)) };
}
const up = (d, env) => run(d, "upload_r2.mjs", ["r2site"], env);
const setSite = (d, site) => { const s = JSON.parse(readFileSync(join(d, "state.json"))); s.site = site; writeFileSync(join(d, "state.json"), JSON.stringify(s)); };

// ---- чистая логика ----
test("plan: загрузка / без изменений / устаревшие; служебные ключи не считаются", () => {
  assert.deepEqual(plan({ a: "1", b: "2", "_manifest.json": "m" }, { a: "1", b: "3", c: "4" }), { upload: ["b", "c"], same: ["a"], stale: [] });
  assert.deepEqual(plan({ a: "1", gone: "9" }, { a: "1" }).stale, ["gone"]);
});
test("deletable: без правила не удаляется", () => {
  assert.deepEqual(deletable(["en/x/index.html", "en/y/index.html", "en/z/index.html"], { redirects: { "/en/x/": "/en/" }, retired: ["/en/z/"] }),
    { ok: ["en/x/index.html", "en/z/index.html"], keep: ["en/y/index.html"] });
});
test("nextManifest хранит неудалённые устаревшие", () => {
  assert.deepEqual(nextManifest({ a: "1", old: "9" }, { a: "2" }, []), { a: "2", old: "9" });
});
test("validateRules ловит ошибки правил", () => {
  const keys = ["en/index.html", "en/new/index.html"];
  assert.deepEqual(validateRules({ redirects: { "/en/old/": "/en/new/" } }, keys, ["/"], PRE), []);
  const e = validateRules({ redirects: { "/en/new/": "/en/", "/en/a/": "/en/nope/", "/uslugi/": "/", "/en/b/": "/en/new/" }, retired: ["/en/b/"] }, keys, ["/"], PRE).join("\n");
  assert.match(e, /всё ещё собирается/); assert.match(e, /цели нет/); assert.match(e, /не раздел R2/); assert.match(e, /одновременно/);
});

// ---- загрузка ----
test("первая загрузка, без изменений, замена", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A" });
  let r = up(d); assert.equal(r.code, 0, r.out); assert.equal(r.obj("en/index.html"), "v1"); assert.ok(r.obj("_manifest.json")); assert.ok(r.obj("_routes.json"));
  r = up(d); assert.equal(r.code, 0); assert.match(r.out, /новых\/изменённых: 0; без изменений: 2/);
  write(d, "r2site", { "en/index.html": "v2", "blog/a/index.html": "A" });
  r = up(d); assert.equal(r.code, 0); assert.equal(r.obj("en/index.html"), "v2"); assert.match(r.out, /новых\/изменённых: 1/);
});
test("ключ вне разделов R2 — ошибка", () => {
  const d = setup({ "uslugi/index.html": "x" }); assert.equal(up(d).code, 4);
});

// ---- устаревшие объекты ----
test("удалённая страница без правила остаётся и попадает в отчёт без правила", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A" });
  up(d); write(d, "r2site", { "en/index.html": "v1" });
  const r = up(d); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), "A");
  assert.deepEqual(r.json("_stale.json").without_rule, ["blog/a/index.html"]);
  assert.match(r.out, /::warning::устаревших объектов без правила: 1/);
  assert.ok("blog/a/index.html" in r.json("_manifest.json"));
});
test("неверное правило (цели нет) — загрузка останавливается до записи", () => {
  const d = setup({ "en/index.html": "v1" }, { rules: { redirects: { "/blog/a/": "/blog/nope/" } } });
  const r = up(d); assert.equal(r.code, 5); assert.equal(r.obj("en/index.html"), undefined);
});
test("полный цикл: правило → _routes.json → проверка на живом сайте → корзина → восстановление", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A", "blog/b/index.html": "B", "blog/c/index.html": "C" });
  up(d);
  write(d, "r2site", { "en/index.html": "v1" });
  writeFileSync(join(d, "r2_retire.json"), JSON.stringify({ redirects: { "/blog/a/": "/blog/" }, retired: ["/blog/c/"] }));
  let r = up(d); assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.json("_routes.json").redirects, { "/blog/a/": "/blog/" });
  assert.deepEqual(r.json("_stale.json").with_rule.sort(), ["blog/a/index.html", "blog/c/index.html"]);
  assert.deepEqual(r.json("_stale.json").without_rule, ["blog/b/index.html"]);
  // живой сайт ещё не отдаёт правило (Worker не обновлён) — ничего не удаляется
  r = run(d, "r2_retire.mjs"); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), "A"); assert.equal(r.obj("blog/c/index.html"), "C"); assert.match(r.out, /не трогаю/);
  // живой сайт отдаёт 301 и 410 — переносим в корзину; без правила (b) не трогаем
  setSite(d, { "/blog/a/": { status: 301, location: "https://disserio.com/blog/" }, "/blog/c/": { status: 410 } });
  r = run(d, "r2_retire.mjs"); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), undefined); assert.equal(r.obj("blog/c/index.html"), undefined); assert.equal(r.obj("blog/b/index.html"), "B");
  const day = new Date().toISOString().slice(0, 10);
  assert.equal(r.obj(`_trash/${day}/blog/a/index.html`), "A");
  assert.ok(!("blog/a/index.html" in r.json("_manifest.json")));
  // откат
  r = run(d, "r2_restore.mjs", [day]); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), "A"); assert.equal(r.obj("blog/c/index.html"), "C"); assert.equal(r.obj(`_trash/${day}/blog/a/index.html`), undefined);
});
test("редирект на другую цель, чем в правиле, — не удаляем", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A" });
  up(d); write(d, "r2site", { "en/index.html": "v1" });
  writeFileSync(join(d, "r2_retire.json"), JSON.stringify({ redirects: { "/blog/a/": "/blog/" } }));
  up(d); setSite(d, { "/blog/a/": { status: 301, location: "https://disserio.com/en/" } });
  const r = run(d, "r2_retire.mjs"); assert.equal(r.obj("blog/a/index.html"), "A");
});

// ---- сбои ----
test("временный сбой PUT повторяется", () => {
  const d = setup({ "en/index.html": "v1" }, { state: { fail: { "PUT en/index.html": { status: 500, times: 2 } } } });
  const r = up(d); assert.equal(r.code, 0, r.out); assert.equal(r.obj("en/index.html"), "v1");
});
test("сбой записи манифеста — ненулевой код", () => {
  const d = setup({ "en/index.html": "v1" }, { state: { fail: { "PUT _manifest.json": { status: 500, times: 99 } } } });
  const r = up(d); assert.notEqual(r.code, 0); assert.match(r.out, /служебных файлов/);
});
test("DRY_RUN: без сети, план и правила", () => {
  const d = setup({ "en/index.html": "v1" });
  writeFileSync(join(d, "old.json"), JSON.stringify({ "en/index.html": "x", "blog/gone/index.html": "y" }));
  const r = spawnSync("node", ["upload_r2.mjs", "r2site"], { cwd: d, encoding: "utf8", env: { ...process.env, DRY_RUN: "1", OLD_MANIFEST: "old.json", CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "" } });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /устаревших в бакете: 1/);
});
