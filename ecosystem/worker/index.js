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

// Сайты, которые владелец закрыл 28.12.2026. 410 говорит поиску, что страниц больше нет; посетителю даём дорогу к остальным сервисам.
export const RETIRED = new Set("seo visibility shop post cad dev plant bots store passport studio grow herbaria".split(" ").map((x) => `${x}.disserio.com`));
const GONE = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Сайт закрыт | Disserio</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:18px/1.6 system-ui,sans-serif;background:#f6f4ef;color:#1b1d22}main{padding:32px;max-width:520px}h1{font-size:28px;margin:0 0 8px}a{color:#1f45c4;font-weight:600}</style><main><h1>Этот сайт закрыт</h1><p>Мы его больше не ведём. Остальные сервисы работают.</p><p><a href="https://disserio.com/servisy/">Все сервисы Disserio</a></p><p lang="en">This site is closed. <a href="https://disserio.com/en/">Disserio in English</a></p></main></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Основной сайт обслуживает прежний Worker: через сервисную привязку ничего не меняется, даже если маршрут совпадёт.
    if (url.hostname === "disserio.com" || url.hostname === "www.disserio.com") return env.MAIN.fetch(request);
    const host = url.hostname;
    if (!/^[a-z0-9-]+\.disserio\.com$/.test(host)) return new Response("Not found", { status: 404 });
    const SEC = secHeaders(host);
    if (RETIRED.has(host)) return new Response(GONE, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600", ...SEC } });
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
