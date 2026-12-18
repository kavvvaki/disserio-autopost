// Подменяет fetch на бакет R2 в памяти (состояние в файле R2_MOCK_STATE) — для тестов upload_r2.mjs без сети.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const F = process.env.R2_MOCK_STATE;
const load = () => (existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : { objects: {}, fail: {} });
globalThis.fetch = async (url, opt = {}) => {
  const st = load();
  const key = decodeURIComponent(new URL(url).pathname.split("/objects/")[1]);
  const m = opt.method || "GET";
  const rule = st.fail[`${m} ${key}`];
  if (rule && rule.times > 0) { rule.times--; writeFileSync(F, JSON.stringify(st)); return new Response("boom", { status: rule.status }); }
  if (m === "GET") return key in st.objects ? new Response(Buffer.from(st.objects[key], "base64"), { headers: { "content-type": "text/html" } }) : new Response("nf", { status: 404 });
  if (m === "PUT") { st.objects[key] = Buffer.from(await new Response(opt.body).arrayBuffer()).toString("base64"); writeFileSync(F, JSON.stringify(st)); return new Response("ok"); }
  if (m === "DELETE") { delete st.objects[key]; writeFileSync(F, JSON.stringify(st)); return new Response("ok"); }
  return new Response("?", { status: 400 });
};
