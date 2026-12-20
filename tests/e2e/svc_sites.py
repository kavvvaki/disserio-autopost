"""e2e: сайты направлений услуг на общем каркасе — главная на трёх языках, каталог, страницы услуг, форма брифа (Supabase подменён).
Запуск: python3 tests/e2e/svc_sites.py  (после build_units.py). Проверяет все сайты из SITES, у которых есть ecosystem/sites/<uid>/build.py."""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ECO = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem")
SITES = [u for u in ["science", "engineering", "software", "automation", "social", "business", "3d", "technical"] if os.path.exists(os.path.join(ECO, "sites", u, "build.py"))]
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def check(b, uid):
    root = os.path.join(ECO, "dist", f"{uid}.disserio.com")
    svcs = json.load(open(os.path.join(ECO, "services", f"{uid}.json"), encoding="utf-8"))
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=root)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f"http://127.0.0.1:{port}"
    for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
        ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
        sent = []
        async def rpc(route): sent.append(json.loads(route.request.post_data or "{}")); await route.fulfill(status=200, content_type="application/json", body="9")
        await ctx.route("**/rest/v1/rpc/disserio_submit_lead", rpc)
        await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="loc=KZ\n"))
        page = await ctx.new_page(); errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        for lp in ["/", "/en/", "/kk/"]:
            await page.goto(base + lp)
            ok(await page.locator("h1").count() == 1 and await page.locator(".v-svc, [data-svc]").count() == len(svcs), f"{uid} {tag} {lp}: h1 и {len(svcs)} услуг")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{uid} {tag} {lp}: нет горизонтальной прокрутки")
        await page.goto(base + "/"); await page.locator(".v-svc a, [data-svc] a").first.click(); await page.wait_for_load_state()
        ok(await page.locator(".v-shero h1").count() == 1 and await page.locator(".v-steps li").count() >= 2, f"{uid} {tag}: страница услуги")
        ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{uid} {tag}: услуга без горизонтальной прокрутки")
        f = page.locator("form[data-lead]")
        await f.locator("[name=contact]").fill("t@example.com"); await f.locator("[name=message]").fill("Тестовая задача"); await f.locator("[name=consent]").check(); await f.locator("[type=submit]").click()
        await page.wait_for_selector(".k-done", timeout=5000)
        ok(sent and sent[0]["p_site"] == uid and sent[0]["p_service"].startswith(uid + ":"), f"{uid} {tag}: бриф уходит с услугой {sent[0]['p_service'] if sent else ''}")
        ok(not errs, f"{uid} {tag}: нет ошибок JS {errs[:2]}")
        await ctx.close()
    srv.shutdown()


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for uid in SITES: await check(b, uid)
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
