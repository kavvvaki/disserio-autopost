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
