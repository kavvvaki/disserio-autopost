var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// dist/sites.json
var sites_default = { "planner.disserio.com": "home-planner" };

// worker/index.js
var META = {};
var SEC = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "x-frame-options": "SAMEORIGIN",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "content-security-policy": "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://www.googletagmanager.com https://*.adtrafficquality.google; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://*.googlesyndication.com https://*.adtrafficquality.google; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
};
var json = /* @__PURE__ */ __name((o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } }), "json");
function pickLocale(req, meta) {
  const cookie = /(?:^|;\s*)lang=([a-z]{2})/.exec(req.headers.get("cookie") || "")?.[1];
  if (cookie && meta.locales.includes(cookie)) return cookie;
  const al = (req.headers.get("accept-language") || "").toLowerCase().split(",").map((p) => p.trim().split(";")[0].slice(0, 2));
  const ctry = req.cf?.country;
  for (const l of al) if (meta.locales.includes(l)) return l;
  if (["RU", "BY", "KZ", "KG", "UZ", "TJ", "AM", "AZ"].includes(ctry) && meta.locales.includes("ru")) return "ru";
  return meta.defaultLocale;
}
__name(pickLocale, "pickLocale");
async function getMeta(env, host, origin) {
  if (META[host]) return META[host];
  const r = await env.ASSETS.fetch(new URL(`/${host}/_meta.json`, origin));
  META[host] = r.ok ? await r.json() : null;
  return META[host];
}
__name(getMeta, "getMeta");
async function serve(env, req, host, path, status) {
  const u = new URL(req.url);
  const r = await env.ASSETS.fetch(new URL(`/${host}${path}`, u.origin), { headers: req.headers, method: req.method === "HEAD" ? "HEAD" : "GET" });
  if (!r.ok && r.status !== 304) return null;
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SEC)) h.set(k, v);
  if (path.startsWith("/assets/")) h.set("cache-control", "public, max-age=31536000, immutable");
  else if (/\.(xml|txt|json|webmanifest)$/.test(path)) h.set("cache-control", "public, max-age=3600");
  else h.set("cache-control", "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
  return new Response(r.body, { status: status || r.status, headers: h });
}
__name(serve, "serve");
async function contact(req, env, siteId) {
  if (req.method !== "POST") return json({ ok: false }, 405);
  const len = +req.headers.get("content-length") || 0;
  if (len > 12e3) return json({ ok: false }, 413);
  let b;
  try {
    b = await req.json();
  } catch {
    return json({ ok: false }, 400);
  }
  if (b.website) return json({ ok: true });
  const email = String(b.email || "").trim().slice(0, 120), message = String(b.message || "").trim().slice(0, 4e3);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 3) return json({ ok: false, error: "invalid" }, 400);
  const ip = req.headers.get("cf-connecting-ip") || "";
  const rec = { site: siteId, locale: String(b.locale || "").slice(0, 5), name: String(b.name || "").slice(0, 80), email, topic: String(b.topic || "").slice(0, 60), message, country: req.cf?.country || "", ua: (req.headers.get("user-agent") || "").slice(0, 200) };
  if (env.DB) {
    const recent = await env.DB.prepare("SELECT COUNT(*) n FROM support_messages WHERE ip_hash = ?1 AND created_at > datetime('now','-1 hour')").bind(await sha(ip)).first();
    if ((recent?.n || 0) >= 5) return json({ ok: false, error: "rate" }, 429);
    await env.DB.prepare("INSERT INTO support_messages (site, locale, name, email, topic, message, country, ua, ip_hash) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)").bind(rec.site, rec.locale, rec.name, rec.email, rec.topic, rec.message, rec.country, rec.ua, await sha(ip)).run();
  }
  if (env.NOTIFY_WEBHOOK) await fetch(env.NOTIFY_WEBHOOK, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "support", ...rec }) }).catch(() => {
  });
  return json({ ok: true });
}
__name(contact, "contact");
async function clientError(req, env, siteId) {
  if (req.method !== "POST") return json({ ok: false }, 405);
  let b;
  try {
    b = JSON.parse((await req.text()).slice(0, 4e3));
  } catch {
    return json({ ok: false }, 400);
  }
  const ev = { site: siteId, msg: String(b.m || "").slice(0, 500), stack: String(b.s || "").slice(0, 1500), path: String(b.u || "").slice(0, 200), ua: (req.headers.get("user-agent") || "").slice(0, 200) };
  if (env.DB) await env.DB.prepare("INSERT INTO client_errors (site, msg, stack, path, ua) VALUES (?1,?2,?3,?4,?5)").bind(ev.site, ev.msg, ev.stack, ev.path, ev.ua).run().catch(() => {
  });
  if (env.SENTRY_DSN) await sentry(env.SENTRY_DSN, ev).catch(() => {
  });
  return json({ ok: true });
}
__name(clientError, "clientError");
async function sentry(dsn, ev) {
  const m = /^https:\/\/([^@]+)@([^/]+)\/(\d+)$/.exec(dsn);
  if (!m) return;
  const [, key, host, project] = m;
  const event = { event_id: crypto.randomUUID().replace(/-/g, ""), timestamp: Date.now() / 1e3, platform: "javascript", level: "error", environment: "production", tags: { site: ev.site }, request: { url: ev.path, headers: { "User-Agent": ev.ua } }, exception: { values: [{ type: "Error", value: ev.msg, stacktrace: void 0 }] }, extra: { stack: ev.stack } };
  const body = `${JSON.stringify({ event_id: event.event_id, dsn })}
${JSON.stringify({ type: "event" })}
${JSON.stringify(event)}`;
  await fetch(`https://${host}/api/${project}/envelope/?sentry_key=${key}&sentry_version=7`, { method: "POST", body, headers: { "content-type": "application/x-sentry-envelope" } });
}
__name(sentry, "sentry");
async function sha(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`dp:${s}`));
  return [...new Uint8Array(d)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha, "sha");
var worker_default = {
  async fetch(req, env) {
    const u = new URL(req.url);
    let host = u.hostname.toLowerCase();
    if (!sites_default[host]) {
      if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".workers.dev")) host = u.searchParams.get("__host") || env.DEV_HOST || Object.keys(sites_default)[0];
      else return new Response("Not found", { status: 404 });
    }
    const siteId = sites_default[host];
    if (u.pathname === "/api/contact") return contact(req, env, siteId);
    if (u.pathname === "/api/err") return clientError(req, env, siteId);
    if (u.pathname.startsWith("/api/")) return json({ ok: false }, 404);
    if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });
    const meta = await getMeta(env, host, u.origin);
    if (!meta) return new Response("Not found", { status: 404 });
    let path = u.pathname;
    if (path === "/" || path === "/index.html") {
      const loc = pickLocale(req, meta);
      return new Response(null, { status: 302, headers: { location: `/${loc}/`, vary: "accept-language, cookie", "cache-control": "private, max-age=0" } });
    }
    const seg = path.split("/")[1];
    const isLoc = meta.locales.includes(seg);
    if (!/\.[a-z0-9]+$/i.test(path) && !path.endsWith("/")) return Response.redirect(`${u.origin}${path}/${u.search}`, 301);
    const file = path.endsWith("/") ? `${path}index.html` : path;
    let res = await serve(env, req, host, file);
    if (!res) {
      const loc = isLoc ? seg : meta.defaultLocale;
      res = await serve(env, req, host, `/${loc}/404.html`, 404);
      if (!res) return new Response("Not found", { status: 404 });
    }
    if (!meta.indexable) res.headers.set("x-robots-tag", "noindex");
    if (isLoc && res.headers.get("content-type")?.includes("text/html")) res.headers.append("set-cookie", `lang=${seg}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
    return res;
  }
};

// ../../.npm-global/lib/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../.npm-global/lib/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-4GHuxu/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../.npm-global/lib/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-4GHuxu/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=index.js.map
