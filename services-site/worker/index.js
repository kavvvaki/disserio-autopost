// Отдаёт большие разделы из R2, остальное из Workers assets.
const R2_PREFIXES = ["en", "kk", "goroda", "raboty", "vuzy", "temy", "baza-tem", "predmety", "kak-napisat", "blog"];

const SEC = {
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

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const first = url.pathname.split("/")[1] || "";
    if (!R2_PREFIXES.includes(first)) return env.ASSETS.fetch(request);

    let key = keyFor(url.pathname);
    let obj = await env.PAGES.get(key);
    if (!obj && !key.includes(".")) {
      // /en/x без слэша: редирект на /en/x/ как у html_handling auto-trailing-slash
      const withIndex = await env.PAGES.head(key + "/index.html");
      if (withIndex) return Response.redirect(url.origin + url.pathname + "/" + url.search, 301);
    }
    if (!obj) {
      const nf = await env.ASSETS.fetch(new Request(url.origin + "/404.html"));
      return new Response(nf.body, { status: 404, headers: nf.headers });
    }
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set("etag", obj.httpEtag);
    if (!h.has("content-type")) h.set("content-type", key.endsWith(".xml") ? "application/xml" : "text/html; charset=utf-8");
    if (!h.has("cache-control")) h.set("cache-control", "public, max-age=300");
    for (const [k, v] of Object.entries(SEC)) h.set(k, v);
    return new Response(request.method === "HEAD" ? null : obj.body, { headers: h });
  },
};
