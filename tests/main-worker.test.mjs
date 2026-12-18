// services-site/worker/index.js: разделы R2, правила 301/410 из _routes.json, 404, слэш, заголовки, прочее — в assets.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import worker, { resetRoutesCache, R2_PREFIXES } from "../services-site/worker/index.js";
import { readFileSync } from "node:fs";

function env(objects, routes) {
  const all = { ...objects, ...(routes ? { "_routes.json": JSON.stringify(routes) } : {}) };
  const obj = (k) => (k in all ? { body: all[k], httpEtag: '"e"', writeHttpMetadata() {}, json: async () => JSON.parse(all[k]) } : null);
  return {
    PAGES: { get: async (k) => obj(k), head: async (k) => obj(k) },
    ASSETS: { fetch: async (req) => new Response(new URL(req.url).pathname === "/404.html" ? "nf" : "asset", { status: 200 }) },
  };
}
const get = (u, e, method = "GET") => worker.fetch(new Request("https://disserio.com" + u, { method }), e);
beforeEach(() => resetRoutesCache());

test("список разделов совпадает с r2_prefixes.json", () => {
  assert.deepEqual(R2_PREFIXES, JSON.parse(readFileSync(new URL("../services-site/r2_prefixes.json", import.meta.url))));
});
test("страница из R2 отдаётся с заголовками безопасности", async () => {
  const r = await get("/en/", env({ "en/index.html": "<h1>en</h1>" }));
  assert.equal(r.status, 200); assert.equal(await r.text(), "<h1>en</h1>");
  assert.equal(r.headers.get("x-content-type-options"), "nosniff"); assert.match(r.headers.get("content-type"), /text\/html/);
});
test("нет страницы в R2 — 404 с заголовками", async () => {
  const r = await get("/blog/nope/", env({}));
  assert.equal(r.status, 404); assert.equal(r.headers.get("strict-transport-security"), "max-age=31536000");
});
test("без слэша — 301 на слэш", async () => {
  const r = await get("/blog/a", env({ "blog/a/index.html": "A" }));
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://disserio.com/blog/a/");
});
test("правило redirect: 301 даже если старый объект ещё лежит", async () => {
  const r = await get("/blog/a/", env({ "blog/a/index.html": "старое" }, { redirects: { "/blog/a/": "/blog/" } }));
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://disserio.com/blog/");
});
test("правило retired: 410", async () => {
  const r = await get("/vuzy/x/", env({ "vuzy/x/index.html": "старое" }, { redirects: {}, retired: ["/vuzy/x/"] }));
  assert.equal(r.status, 410);
});
test("адрес без слэша тоже попадает под правило", async () => {
  const r = await get("/blog/a", env({}, { redirects: { "/blog/a/": "/blog/" } }));
  assert.equal(r.status, 301); assert.equal(r.headers.get("location"), "https://disserio.com/blog/");
});
test("не раздел R2 — в assets", async () => {
  assert.equal(await (await get("/uslugi/", env({}))).text(), "asset");
});
test("POST — в assets, R2 не трогаем", async () => {
  assert.equal(await (await get("/en/", env({ "en/index.html": "x" }), "POST")).text(), "asset");
});
test("нет _routes.json — работает как раньше", async () => {
  assert.equal((await get("/en/", env({ "en/index.html": "x" }))).status, 200);
});
