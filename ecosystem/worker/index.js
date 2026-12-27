// Один Worker для всех сайтов-единиц: по заголовку Host выбирает папку в статике (dist/<host>/...).
// Заголовки безопасности общие, кроме Permissions-Policy: камера и микрофон разрешены только room.disserio.com
// (AI Studio «Комната»), и только для самого сайта (self). Браузер всё равно спросит разрешение у посетителя;
// включение — только по явному действию пользователя в интерфейсе (решение D-P0-4). Геолокация запрещена везде.
export const BASE_SEC = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "strict-transport-security": "max-age=31536000",
  "content-security-policy": "frame-ancestors 'none'",
};
const HOST_POLICY = {
  "room.disserio.com": { "permissions-policy": "camera=(self), microphone=(self), geolocation=(), display-capture=()" },
};
export function secHeaders(host) {
  return { ...BASE_SEC, ...(HOST_POLICY[host] || {}) };
}

// seo.disserio.com: загрузка одной публичной страницы по запросу посетителя (проверка SEO по адресу).
// Только GET http(s) на обычные домены, порты 80/443, без IP-адресов и внутренних имён; до 5 переходов с проверкой каждого;
// 10 с на ответ, тело до 3 МБ и только текстовых типов. Куки и заголовки посетителя не передаются.
const BAD_HOST = /^(localhost|.*\.(local|localhost|internal|intranet|lan|home|corp|test|invalid|example)|.*\.?arpa)$/i;
export function safeTarget(raw) {
  let u; try { u = new URL(raw); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return null;
  if (u.port && !["80", "443"].includes(u.port)) return null;
  const h = u.hostname.toLowerCase();
  if (!h.includes(".") || BAD_HOST.test(h) || /^[\d.]+$/.test(h) || h.includes(":") || h.startsWith("[")) return null;
  u.hash = ""; return u;
}
const TEXTY = /^(text\/|application\/(xhtml\+xml|xml|json|ld\+json|rss\+xml|atom\+xml))/i;
const KEEP_H = ["content-type", "content-length", "content-language", "cache-control", "x-robots-tag", "link", "server", "last-modified", "etag", "strict-transport-security", "content-encoding", "location", "vary"];
async function seoFetch(url, SEC) {
  const j = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SEC } });
  let target = safeTarget(url.searchParams.get("url") || "");
  if (!target) return j({ error: "bad_url" }, 400);
  const hops = []; const t0 = Date.now();
  for (let i = 0; i < 6; i++) {
    const ac = new AbortController(); const tm = setTimeout(() => ac.abort(), 10000);
    let r;
    try { r = await fetch(target.toString(), { method: "GET", redirect: "manual", signal: ac.signal, headers: { "user-agent": "Mozilla/5.0 (compatible; DisserioSEOCheck/1.0; +https://seo.disserio.com/)", accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5", "accept-language": "ru,en;q=0.8" } }); }
    catch (e) { clearTimeout(tm); return j({ error: ac.signal.aborted ? "timeout" : "unreachable", hops }, 502); }
    clearTimeout(tm);
    const headers = {}; for (const k of KEEP_H) { const v = r.headers.get(k); if (v) headers[k] = v.slice(0, 2000); }
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
      hops.push({ url: target.toString(), status: r.status });
      const next = safeTarget(new URL(r.headers.get("location"), target).toString());
      if (!next) return j({ error: "bad_redirect", hops }, 502);
      if (i === 5) return j({ error: "too_many_redirects", hops }, 502);
      target = next; continue;
    }
    const ct = r.headers.get("content-type") || "";
    let body = "", size = 0, truncated = false;
    if (TEXTY.test(ct) || !ct) {
      const rd = r.body.getReader(); const chunks = []; const LIM = 3 * 1024 * 1024;
      for (;;) { const { done, value } = await rd.read(); if (done) break; size += value.length; if (size > LIM) { truncated = true; rd.cancel(); break; } chunks.push(value); }
      const all = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0)); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
      const cs = (/charset=([\w-]+)/i.exec(ct) || [])[1] || "utf-8";
      try { body = new TextDecoder(cs).decode(all); } catch { body = new TextDecoder().decode(all); }
    } else { await r.body?.cancel(); }
    return j({ url: target.toString(), status: r.status, hops, headers, ms: Date.now() - t0, size, truncated, body });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Основной сайт обслуживает прежний Worker: через сервисную привязку ничего не меняется, даже если маршрут совпадёт.
    if (url.hostname === "disserio.com" || url.hostname === "www.disserio.com") return env.MAIN.fetch(request);
    const host = url.hostname;
    if (!/^[a-z0-9-]+\.disserio\.com$/.test(host)) return new Response("Not found", { status: 404 });
    const SEC = secHeaders(host);
    if (host === "seo.disserio.com" && url.pathname === "/api/fetch") return request.method === "GET" ? seoFetch(url, SEC) : new Response("Method not allowed", { status: 405, headers: SEC });
    // Правило Cloudflare (URL Rewrite) превращает /x/ в /<host>/x/index.html, и файл отдаётся бесплатно, без запуска Worker.
    // Сюда такой адрес попадает, только если файла нет: убираем приставку и отвечаем как обычно.
    const pre = `/${host}/`; if (url.pathname.startsWith(pre)) url.pathname = url.pathname.slice(pre.length - 1).replace(/\/index\.html$/, "/");
    let path = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    if (/\.\./.test(path) || path.startsWith("/_")) return new Response("Not found", { status: 404, headers: SEC });  // служебные файлы (_headers) не отдаём
    if (!/\.[a-z0-9]+$/.test(path)) return Response.redirect(`${url.origin}${path}/`, 301);
    const r = await env.ASSETS.fetch(new Request(`${url.origin}/${host}${path}`, request));
    if (r.status === 404) {
      // Русский язык лежит в корне сайта: набранный руками /ru/… ведёт туда, если такая страница там есть.
      if (url.pathname.startsWith("/ru/")) {
        const to = url.pathname.slice(3), there = await env.ASSETS.fetch(new Request(`${url.origin}/${host}${to.endsWith("/") ? to + "index.html" : to}`, { method: "HEAD" }));
        if (there.status === 200) return Response.redirect(`https://${host}${to}`, 301);
      }
      // своя страница 404 сайта, если она есть
      const nf = await env.ASSETS.fetch(new Request(`${url.origin}/${host}/404.html`, request));
      if (nf.status === 200) return new Response(nf.body, { status: 404, headers: { "content-type": "text/html; charset=utf-8", ...SEC } });
      return new Response("Страница не найдена", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", ...SEC } });
    }
    const h = new Headers(r.headers);
    for (const [k, v] of Object.entries(SEC)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  },
};
