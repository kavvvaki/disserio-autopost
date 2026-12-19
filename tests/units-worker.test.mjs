// ecosystem/worker/index.js: маршрутизация по Host и заголовки безопасности (камера/микрофон только у room.).
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../ecosystem/worker/index.js";

const env = {
  MAIN: { fetch: async () => new Response("main", { status: 200 }) },
  ASSETS: { fetch: async (req) => {
    const p = new URL(req.url).pathname;
    return p.endsWith("/index.html") && !p.includes("missing") ? new Response("<h1>ok</h1>", { status: 200, headers: { "content-type": "text/html" } }) : new Response("nf", { status: 404 });
  } },
};
const get = (u) => worker.fetch(new Request(u), env);

test("room: камера и микрофон разрешены только self", async () => {
  const r = await get("https://room.disserio.com/");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("permissions-policy"), /camera=\(self\)/);
  assert.match(r.headers.get("permissions-policy"), /microphone=\(self\)/);
  assert.match(r.headers.get("permissions-policy"), /geolocation=\(\)/);
});
test("остальные сайты: камера и микрофон запрещены", async () => {
  for (const h of ["write", "video", "studio", "science"]) {
    const r = await get(`https://${h}.disserio.com/`);
    assert.equal(r.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()", h);
  }
});
test("404 тоже с заголовками безопасности", async () => {
  const r = await get("https://write.disserio.com/missing/");
  assert.equal(r.status, 404);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});
test("путь без слэша → 301 на слэш", async () => {
  const r = await get("https://write.disserio.com/tool");
  assert.equal(r.status, 301);
});
test("disserio.com уходит в основной Worker", async () => {
  assert.equal(await (await get("https://disserio.com/")).text(), "main");
});
test("чужой домен — 404", async () => {
  assert.equal((await get("https://evil.example.com/")).status, 404);
});

test("служебные файлы (_headers) общий Worker не отдаёт", async () => {
  assert.equal((await get("https://write.disserio.com/_headers")).status, 404);
});
test("файлы _headers отдельных сайтов совпадают с заголовками общего Worker", async () => {
  const { secHeaders } = await import("../ecosystem/worker/index.js");
  const { readFileSync, existsSync, readdirSync } = await import("node:fs");
  const dist = new URL("../ecosystem/dist/", import.meta.url).pathname;
  if (!existsSync(dist)) return;   // в CI сборка идёт до тестов; локально без сборки пропускаем
  for (const host of readdirSync(dist)) {
    const txt = readFileSync(dist + host + "/_headers", "utf8");
    const got = Object.fromEntries([...txt.matchAll(/^\s+([\w-]+): (.+)$/gm)].map((m) => [m[1].toLowerCase(), m[2]]));
    assert.deepEqual(got, secHeaders(host), host);
  }
});

import { safeTarget } from "../ecosystem/worker/index.js";
test("seo: безопасные адреса для загрузки страницы", () => {
  assert.ok(safeTarget("https://example.kz/page?x=1"));
  for (const bad of ["http://localhost/", "http://127.0.0.1/", "http://10.0.0.1/", "http://[::1]/", "ftp://a.com/", "http://a.com:8080/", "http://intranet/", "http://srv.internal/", "https://user:pw@a.com/", "javascript:alert(1)", "http://169.254.169.254/latest/"])
    assert.equal(safeTarget(bad), null, bad);
});
test("seo: /api/fetch только на seo., адрес проверяется", async () => {
  const r = await get("https://seo.disserio.com/api/fetch?url=http://127.0.0.1/");
  assert.equal(r.status, 400); assert.equal((await r.json()).error, "bad_url");
  const r2 = await get("https://write.disserio.com/api/fetch?url=https://example.kz/");
  assert.notEqual(r2.headers.get("content-type"), "application/json; charset=utf-8");
});
test("seo: переходы проверяются, тело читается", async () => {
  const orig = globalThis.fetch;
  globalThis.fetch = async (u) => u.startsWith("https://a.kz/") ? new Response(null, { status: 301, headers: { location: "https://b.kz/x" } })
    : u === "https://b.kz/x" ? new Response("<title>ok</title>", { status: 200, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } }) : new Response(null, { status: 302, headers: { location: "http://127.0.0.1/" } });
  try {
    const j = await (await get("https://seo.disserio.com/api/fetch?url=https://a.kz/")).json();
    assert.equal(j.status, 200); assert.equal(j.hops.length, 1); assert.equal(j.body, "<title>ok</title>"); assert.equal(j.headers["x-robots-tag"], "noindex");
    const k = await (await get("https://seo.disserio.com/api/fetch?url=https://c.kz/")).json();
    assert.equal(k.error, "bad_redirect");
  } finally { globalThis.fetch = orig; }
});
