// Отдаёт большие разделы из R2, остальное — Workers assets напрямую (Worker для них не запускается: см. wrangler-r2.jsonc).
// Политика устаревших адресов R2 (решение D-P0-8): правила лежат в бакете в _routes.json (его пишет upload_r2.mjs
// из services-site/r2_retire.json): redirects — 301 на новый адрес, retired — 410 Gone. Правило срабатывает раньше,
// чем чтение объекта, поэтому адрес работает по правилу и до, и после переноса старого объекта в корзину _trash/.
import PREFIXES from "../r2_prefixes.json" with { type: "json" };
export const R2_PREFIXES = PREFIXES;   // единый список: r2_prefixes.json (его же читают split_site.py, upload_r2.mjs и тест wrangler-r2.jsonc)

export const SEC = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy": "frame-ancestors 'self' https://metrika.yandex.ru https://metrika.yandex.kz https://metrica.yandex.com https://webvisor.com https://*.webvisor.com",
};

function keyFor(pathname) {
  let k = decodeURIComponent(pathname).replace(/^\/+/, "");
  if (k === "" || k.endsWith("/")) k += "index.html";
  return k;
}

let routes = null, routesAt = 0;
export function resetRoutesCache() { routes = null; routesAt = 0; }
async function loadRoutes(env) {
  if (routes && Date.now() - routesAt < 60_000) return routes;
  try {
    const o = await env.PAGES.get("_routes.json");
    const j = o ? await o.json() : {};
    routes = { redirects: j.redirects || {}, retired: new Set(j.retired || []) };
  } catch { routes = routes || { redirects: {}, retired: new Set() }; }
  routesAt = Date.now();
  return routes;
}

async function notFound(env, url, status = 404) {
  const nf = await env.ASSETS.fetch(new Request(url.origin + "/404.html"));
  const h = new Headers(nf.headers);
  for (const [k, v] of Object.entries(SEC)) h.set(k, v);
  return new Response(nf.body, { status, headers: h });
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const first = url.pathname.split("/")[1] || "";
    if (!R2_PREFIXES.includes(first)) return env.ASSETS.fetch(request);

    const path = url.pathname.endsWith("/") ? url.pathname : url.pathname + (url.pathname.includes(".") ? "" : "/");
    const r = await loadRoutes(env);
    const to = r.redirects[path];
    if (to) return new Response(null, { status: 301, headers: { location: new URL(to, url.origin).toString(), ...SEC } });
    if (r.retired.has(path)) return notFound(env, url, 410);

    const key = keyFor(url.pathname);
    const obj = await env.PAGES.get(key);
    if (!obj && !key.includes(".")) {
      // /en/x без слэша: редирект на /en/x/ как у html_handling auto-trailing-slash
      const withIndex = await env.PAGES.head(key + "/index.html");
      if (withIndex) return Response.redirect(url.origin + url.pathname + "/" + url.search, 301);
    }
    if (!obj) return notFound(env, url);
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set("etag", obj.httpEtag);
    if (!h.has("content-type")) h.set("content-type", key.endsWith(".xml") ? "application/xml" : "text/html; charset=utf-8");
    if (!h.has("cache-control")) h.set("cache-control", "public, max-age=300");
    for (const [k, v] of Object.entries(SEC)) h.set(k, v);
    return new Response(request.method === "HEAD" ? null : obj.body, { headers: h });
  },
};
