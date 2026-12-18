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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Основной сайт обслуживает прежний Worker: через сервисную привязку ничего не меняется, даже если маршрут совпадёт.
    if (url.hostname === "disserio.com" || url.hostname === "www.disserio.com") return env.MAIN.fetch(request);
    const host = url.hostname;
    if (!/^[a-z0-9-]+\.disserio\.com$/.test(host)) return new Response("Not found", { status: 404 });
    const SEC = secHeaders(host);
    let path = url.pathname.endsWith("/") ? url.pathname + "index.html" : url.pathname;
    if (/\.\./.test(path) || path.startsWith("/_")) return new Response("Not found", { status: 404, headers: SEC });  // служебные файлы (_headers) не отдаём
    if (!/\.[a-z0-9]+$/.test(path)) return Response.redirect(`${url.origin}${path}/`, 301);
    const r = await env.ASSETS.fetch(new Request(`${url.origin}/${host}${path}`, request));
    if (r.status === 404) return new Response("Страница не найдена", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", ...SEC } });
    const h = new Headers(r.headers);
    for (const [k, v] of Object.entries(SEC)) h.set(k, v);
    return new Response(r.body, { status: r.status, headers: h });
  },
};
