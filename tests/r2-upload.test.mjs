// upload_r2.mjs: загрузка, замена, без изменений, устаревшие, мягкое удаление, повтор, сбой манифеста.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { plan, deletable, nextManifest } from "../services-site/r2plan.mjs";

const SCRIPT = new URL("../services-site/upload_r2.mjs", import.meta.url).pathname;
const MOCK = new URL("./r2-mock-fetch.mjs", import.meta.url).pathname;

function setup(files, state = { objects: {}, fail: {} }) {
  const d = mkdtempSync(join(tmpdir(), "r2t-"));
  for (const [k, v] of Object.entries(files)) { mkdirSync(join(d, "r2site", k, ".."), { recursive: true }); writeFileSync(join(d, "r2site", k), v); }
  writeFileSync(join(d, "state.json"), JSON.stringify(state));
  return d;
}
function run(d, env = {}) {
  const r = spawnSync("node", ["--import", MOCK, SCRIPT, "r2site"], { cwd: d, encoding: "utf8",
    env: { ...process.env, CLOUDFLARE_API_TOKEN: "t", CLOUDFLARE_ACCOUNT_ID: "a", R2_MOCK_STATE: join(d, "state.json"), CONC: "2", ...env } });
  const st = JSON.parse(readFileSync(join(d, "state.json"), "utf8"));
  const obj = (k) => (k in st.objects ? Buffer.from(st.objects[k], "base64").toString() : undefined);
  return { code: r.status, out: r.stdout + r.stderr, st, obj };
}
const files = (d, f) => { rmSync(join(d, "r2site"), { recursive: true }); for (const [k, v] of Object.entries(f)) { mkdirSync(join(d, "r2site", k, ".."), { recursive: true }); writeFileSync(join(d, "r2site", k), v); } };

test("plan: загрузка/без изменений/устаревшие", () => {
  const p = plan({ a: "1", b: "2", _manifest: "x", "_manifest.json": "m" }, { a: "1", b: "3", c: "4" });
  assert.deepEqual(p, { upload: ["b", "c"], same: ["a"], stale: ["_manifest"] });
});
test("deletable: без редиректа HTML не удаляется", () => {
  const r = deletable(["en/x/index.html", "en/y/index.html"], { redirects: { "/en/x/": "/en/z/" } });
  assert.deepEqual(r, { ok: ["en/x/index.html"], keep: ["en/y/index.html"] });
});
test("nextManifest хранит неудалённые устаревшие", () => {
  assert.deepEqual(nextManifest({ a: "1", old: "9" }, { a: "2" }, []), { a: "2", old: "9" });
  assert.deepEqual(nextManifest({ a: "1", old: "9" }, { a: "2" }, ["old"]), { a: "2" });
});

test("первая загрузка, затем без изменений, затем замена", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A" });
  let r = run(d); assert.equal(r.code, 0, r.out); assert.equal(r.obj("en/index.html"), "v1"); assert.ok(r.obj("_manifest.json"));
  r = run(d); assert.equal(r.code, 0); assert.match(r.out, /пропущено без изменений: 2/);
  files(d, { "en/index.html": "v2", "blog/a/index.html": "A" });
  r = run(d); assert.equal(r.code, 0); assert.equal(r.obj("en/index.html"), "v2"); assert.match(r.out, /пропущено без изменений: 1/);
});

test("удалённая из сборки страница не удаляется без DELETE_STALE, попадает в _stale.json", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A" });
  run(d); files(d, { "en/index.html": "v1" });
  const r = run(d); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), "A");
  assert.deepEqual(JSON.parse(r.obj("_stale.json")).stale, ["blog/a/index.html"]);
  assert.ok("blog/a/index.html" in JSON.parse(r.obj("_manifest.json")), "устаревший остаётся в манифесте");
});

test("DELETE_STALE=1: в корзину только с редиректом, остальное остаётся", () => {
  const d = setup({ "en/index.html": "v1", "blog/a/index.html": "A", "blog/b/index.html": "B" });
  run(d); files(d, { "en/index.html": "v1" });
  writeFileSync(join(d, "r2_retire.json"), JSON.stringify({ redirects: { "/blog/a/": "/blog/" } }));
  const r = run(d, { DELETE_STALE: "1" }); assert.equal(r.code, 0, r.out);
  assert.equal(r.obj("blog/a/index.html"), undefined);
  assert.ok(Object.keys(r.st.objects).some((k) => k.startsWith("_trash/") && k.endsWith("blog/a/index.html")), "копия в корзине");
  assert.equal(r.obj("blog/b/index.html"), "B");
  assert.deepEqual(JSON.parse(r.obj("_stale.json")).stale, ["blog/b/index.html"]);
});

test("временный сбой PUT повторяется", () => {
  const d = setup({ "en/index.html": "v1" }, { objects: {}, fail: { "PUT en/index.html": { status: 500, times: 2 } } });
  const r = run(d); assert.equal(r.code, 0, r.out); assert.equal(r.obj("en/index.html"), "v1");
});

test("сбой записи манифеста — ненулевой код", () => {
  const d = setup({ "en/index.html": "v1" }, { objects: {}, fail: { "PUT _manifest.json": { status: 500, times: 99 } } });
  const r = run(d); assert.notEqual(r.code, 0); assert.match(r.out, /манифест не сохранён/);
});
