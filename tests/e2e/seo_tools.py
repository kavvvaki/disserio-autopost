"""e2e: seo.disserio.com — проверка по адресу (ответ /api/fetch подменён), по HTML, генераторы метатегов и robots/llms.
Запуск: python3 tests/e2e/seo_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, json, os, sys, threading
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "seo.disserio.com")
fails = []
GOOD = """<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Цифровой паспорт оборудования для заводов</title><meta name="description" content="Карточки оборудования, QR-коды, документы и график ТО в одном месте. Подходит для цехов, складов и объектов.">
<link rel="canonical" href="https://shop.kz/passport/"><meta property="og:title" content="Паспорт"><meta property="og:image" content="https://shop.kz/og.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"Паспорт"}</script></head>
<body><h1>Паспорт оборудования</h1><h2>Что внутри</h2><h2>Цены</h2><p>""" + "слово " * 400 + """</p><img src="a.png" alt="a" width="10" height="10">
<a href="/a">a</a><a href="/b">b</a><a href="/c">c</a></body></html>"""
BAD = "<html><head><meta name='robots' content='noindex'></head><body><p>мало</p><img src='x.png'></body></html>"
PAGES = {
  "https://shop.kz/passport/": {"url": "https://shop.kz/passport/", "status": 200, "hops": [], "headers": {"content-type": "text/html", "content-encoding": "br"}, "ms": 240, "size": 4200, "truncated": False, "body": GOOD},
  "https://shop.kz/robots.txt": {"url": "https://shop.kz/robots.txt", "status": 200, "hops": [], "headers": {}, "ms": 50, "size": 80, "body": "User-agent: *\nDisallow: /admin/\nSitemap: https://shop.kz/sitemap.xml\n\nUser-agent: GPTBot\nDisallow: /\n"},
  "https://shop.kz/llms.txt": {"url": "https://shop.kz/llms.txt", "status": 404, "hops": [], "headers": {}, "ms": 40, "size": 0, "body": "nf"},
  "https://bad.kz/": {"url": "https://bad.kz/", "status": 200, "hops": [{"url": "http://bad.kz/", "status": 301}], "headers": {"x-robots-tag": "noindex"}, "ms": 2400, "size": 900, "body": BAD},
}


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    async def api(route):
        u = parse_qs(urlparse(route.request.url).query).get("url", [""])[0]
        if "127.0.0.1" in u: return await route.fulfill(status=400, content_type="application/json", body=json.dumps({"error": "bad_url"}))
        p = PAGES.get(u) or {"error": "unreachable"}
        await route.fulfill(status=200 if "error" not in p else 502, content_type="application/json", body=json.dumps(p))
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            await ctx.route("**/api/fetch?**", api)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/")
            await page.fill("#o-u", "shop.kz/passport/"); await page.click("#o-form button")
            await page.wait_for_selector("#o-res:not([hidden]) .o-cat")
            total = int(await page.inner_text("#o-total figcaption b"))
            ok(total >= 80, f"{tag}: хорошая страница — высокая оценка ({total})")
            ok(await page.locator(".o-gauges figure").count() == 6, f"{tag}: шесть приборов")
            txt = await page.inner_text("#o-all")
            ok("GPTBot" in txt, f"{tag}: найден закрытый ИИ-бот")
            ok("Product" in txt, f"{tag}: найден JSON-LD Product")
            await page.fill("#o-u", "https://bad.kz/"); await page.click("#o-form button"); await page.wait_for_function("document.querySelector('#o-meta').textContent.includes('bad.kz')")
            t2 = int(await page.inner_text("#o-total figcaption b")); ok(t2 < 50, f"{tag}: плохая страница — низкая оценка ({t2})")
            ok(await page.locator("#o-fix li.bad").count() >= 3, f"{tag}: список «исправить в первую очередь»")
            await page.fill("#o-u", "http://127.0.0.1/"); await page.click("#o-form button"); await page.wait_for_selector(".o-status.err")
            ok("IP" in await page.inner_text("#o-status") or "IP" in await page.inner_text("#o-status").upper(), f"{tag}: внутренний адрес отклонён")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            # по HTML
            await page.goto(base + "/audit/"); await page.fill("#o-h", GOOD); await page.fill("#o-u", "https://shop.kz/passport/"); await page.click("#o-form button")
            await page.wait_for_selector("#o-res:not([hidden]) .o-cat"); ok("Цифровой паспорт" in await page.inner_text("#o-all"), f"{tag}: разбор по HTML")
            # метатеги
            await page.goto(base + "/meta-og/"); await page.fill("#mt", "Заголовок & тест"); await page.fill("#md", "Описание страницы"); await page.fill("#mi", "https://a.kz/og.png")
            code = await page.inner_text("#m-code"); ok("&amp;" in code and "summary_large_image" in code, f"{tag}: код метатегов")
            ok("Заголовок & тест" in await page.inner_text("#pv-serp"), f"{tag}: предпросмотр выдачи")
            await page.fill("#mu", "https://shop.kz/passport/"); await page.click("#m-load"); await page.wait_for_function("document.querySelector('#mt').value==='Паспорт'")
            ok(await page.input_value("#mi") == "https://shop.kz/og.png", f"{tag}: заполнение по адресу")
            # robots
            await page.goto(base + "/robots-llms/"); await page.fill("#r-site", "https://a.kz/"); await page.click(".o-tri[data-bot=GPTBot] [data-v=block]")
            r = await page.inner_text("#r-out"); ok("User-agent: GPTBot\nDisallow: /" in r and "Sitemap: https://a.kz/sitemap.xml" in r, f"{tag}: robots.txt")
            await page.fill("#l-links", "Цены | https://a.kz/price | тарифы"); ok("- [Цены](https://a.kz/price): тарифы" in await page.inner_text("#l-out"), f"{tag}: llms.txt")
            ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
