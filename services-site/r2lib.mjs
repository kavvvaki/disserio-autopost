// Общие функции работы с бакетом R2 через REST API Cloudflare (нужен CLOUDFLARE_API_TOKEN с правом R2 Edit).
export const TYPES = { ".html": "text/html; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

export function bucket() {
  const { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACC } = process.env;
  if (!TOKEN || !ACC) { console.error("нет CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID"); process.exit(2); }
  const API = `https://api.cloudflare.com/client/v4/accounts/${ACC}/r2/buckets/${process.env.R2_BUCKET || "disserio-pages"}/objects/`;
  const url = (key) => API + key.split("/").map(encodeURIComponent).join("/");
  async function req(method, key, body, type, okMissing = false) {
    const r = await fetch(url(key), { method, body, signal: AbortSignal.timeout(120000), headers: { Authorization: `Bearer ${TOKEN}`, ...(type ? { "Content-Type": type } : {}) } });
    if (r.status === 404 && okMissing) return null;
    if (!r.ok) throw new Error(`${method} ${key}: ${r.status}`);
    return r;
  }
  return {
    url, req,
    async getJSON(key) { const r = await req("GET", key, undefined, undefined, true); return r ? r.json() : null; },
    putJSON: (key, v) => req("PUT", key, JSON.stringify(v, null, 1), "application/json; charset=utf-8"),
    /** Мягкое удаление: копия в _trash/<day>/<key>, затем удаление оригинала. */
    async trash(key, day) {
      const g = await req("GET", key);
      await req("PUT", `_trash/${day}/${key}`, await g.arrayBuffer(), g.headers.get("content-type") || "application/octet-stream");
      await req("DELETE", key);
    },
    /** Восстановление из корзины. */
    async restore(key, day) {
      const g = await req("GET", `_trash/${day}/${key}`);
      await req("PUT", key, await g.arrayBuffer(), g.headers.get("content-type") || "application/octet-stream");
      await req("DELETE", `_trash/${day}/${key}`);
    },
  };
}
