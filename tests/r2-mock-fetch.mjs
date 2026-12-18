// Подменяет fetch: бакет R2 в памяти + «живой сайт» (ответы задаются в state.site) — для тестов без сети.
// Состояние в файле R2_MOCK_STATE: { objects: {key: base64}, fail: {"PUT key": {status, times}}, site: {"/путь/": {status, location}} }
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const F = process.env.R2_MOCK_STATE;
const load = () => (existsSync(F) ? JSON.parse(readFileSync(F, "utf8")) : { objects: {}, fail: {}, site: {} });
globalThis.fetch = async (url, opt = {}) => {
  const st = load(); const u = new URL(url);
  if (u.hostname !== "api.cloudflare.com") {
    const s = (st.site || {})[u.pathname] || { status: 200 };
    return new Response(null, { status: s.status, headers: s.location ? { location: s.location } : {} });
  }
  const m = opt.method || "GET";
  if (u.pathname.endsWith("/objects") && m === "GET") {   // список объектов по префиксу
    const pre = u.searchParams.get("prefix") || "";
    return Response.json({ success: true, result: Object.keys(st.objects).filter((k) => k.startsWith(pre)).map((key) => ({ key })), result_info: {} });
  }
  const key = decodeURIComponent(u.pathname.split("/objects/")[1]);
  const rule = (st.fail || {})[`${m} ${key}`];
  if (rule && rule.times > 0) { rule.times--; writeFileSync(F, JSON.stringify(st)); return new Response("boom", { status: rule.status }); }
  if (m === "GET") return key in st.objects ? new Response(Buffer.from(st.objects[key], "base64"), { headers: { "content-type": "text/html" } }) : new Response("nf", { status: 404 });
  if (m === "PUT") { st.objects[key] = Buffer.from(await new Response(opt.body).arrayBuffer()).toString("base64"); writeFileSync(F, JSON.stringify(st)); return new Response("ok"); }
  if (m === "DELETE") { delete st.objects[key]; writeFileSync(F, JSON.stringify(st)); return new Response("ok"); }
  return new Response("?", { status: 400 });
};
