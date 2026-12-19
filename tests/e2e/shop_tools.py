"""e2e: shop.disserio.com — юнит-экономика с чеками, наценка, карточка, фиды; без внешних запросов.
Запуск: python3 tests/e2e/shop_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "shop.disserio.com")
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}"
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", timezone_id="Asia/Almaty")
            await ctx.grant_permissions(["clipboard-read", "clipboard-write"])
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector(".h-rc")
            ok(await page.input_value("#h-country") == "KZ" and await page.input_value("#h-cur") == "KZT", f"{tag}: страна KZ и валюта по /cdn-cgi/trace")
            names = await page.locator(".h-rc header b").all_inner_texts(); ok(names[:2] == ["Kaspi.kz", "Wildberries"], f"{tag}: площадки страны: {names}")
            await page.fill("#f-price", "1000"); await page.fill("#f-cost", "300"); await page.fill("#f-pack", "20"); await page.fill("#f-inbound", "30")
            await page.fill("#f-commission", "15"); await page.fill("#f-acquiring", "1.5"); await page.fill("#f-logistics", "60"); await page.fill("#f-storage", "10")
            await page.fill("#f-ads", "5"); await page.fill("#f-returns", "0"); await page.fill("#f-returnCost", "0"); await page.fill("#f-taxrate", "6")
            prof = await page.inner_text(".h-rc.act .tot strong"); ok(prof.replace("\u00a0", " ").startswith("305"), f"{tag}: прибыль 305: {prof}")
            await page.locator(".h-mkts [role=tab]").nth(1).click(); await page.fill("#f-commission", "25")
            r0, r1 = await page.inner_text(".h-rc >> nth=0"), await page.inner_text(".h-rc >> nth=1")
            ok("−150" in r0 and "−250" in r1, f"{tag}: у второй площадки своя комиссия")
            await page.fill("#f-cost", "990"); ok("loss" in (await page.get_attribute(".h-rc >> nth=0", "class")), f"{tag}: убыточная продажа подсвечена")
            if tag == "mobile": ok(await page.is_visible("#h-mini"), "mobile: сводка внизу экрана")
            await page.select_option(".h-add", "Ozon"); ok(await page.locator(".h-rc").count() == 3, f"{tag}: третья площадка")
            await page.reload(); await page.wait_for_selector(".h-rc"); ok(await page.locator(".h-rc").count() == 3 and await page.input_value("#f-cost") == "990", f"{tag}: расчёт сохраняется")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            # наценка
            await page.goto(base + "/profit/"); await page.fill("#p-cost", "1000"); await page.fill("#p-val", "50")
            ok("1 500" in (await page.inner_text("#p-res")).replace("\u00a0", " "), f"{tag}: наценка 50% → 1500")
            await page.click("[data-m=margin]"); await page.fill("#p-val", "50"); ok("2 000" in (await page.inner_text("#p-res")).replace("\u00a0", " "), f"{tag}: маржа 50% → 2000")
            await page.select_option("#p-round", "90"); ok((await page.inner_text("#p-table tbody tr:first-child td:nth-child(3)")).replace("\u00a0", " ").endswith("90"), f"{tag}: округление до …90")
            # карточка
            await page.goto(base + "/product-card/"); ok(len(await page.inner_text("#c-title")) <= 60, f"{tag}: заголовок в лимите")
            await page.fill("#c-feature", "ЛУЧШИЙ выбор 🔥"); ok(await page.locator("#c-check li.bad").count() == 1, f"{tag}: стоп-слова найдены")
            # фиды
            await page.goto(base + "/feed/"); await page.wait_for_function("document.querySelector('#f-out').textContent.includes('<rss')")
            out = await page.inner_text("#f-out"); ok("<g:price>12990.00 KZT</g:price>" in out and "<g:availability>out_of_stock" in out, f"{tag}: Google Merchant XML")
            await page.click("[data-f=yml]"); ok('<offer id="K-100" available="true">' in await page.inner_text("#f-out"), f"{tag}: YML")
            await page.fill("#f-csv", "id;title;price\n1;A;10\n1;B;x"); ok(await page.locator("#f-issues li").count() >= 2, f"{tag}: ошибки фида показаны")
            # счёт
            await page.goto(base + "/invoice/"); await page.fill("#i-rows .h-row input[data-k=name]", "Разработка сайта"); await page.fill("#i-rows .h-row input[data-k=price]", "100000")
            await page.click("#i-add"); await page.locator("#i-rows .h-row").nth(1).locator("[data-k=name]").fill("Хостинг"); await page.locator("#i-rows .h-row").nth(1).locator("[data-k=qty]").fill("12"); await page.locator("#i-rows .h-row").nth(1).locator("[data-k=price]").fill("1500")
            doc = (await page.inner_text("#i-doc")).replace("\u00a0", " ")
            ok("118 000,00" in doc and "132 160,00" in doc, f"{tag}: счёт: сумма и итого с НДС 12%")
            await page.check("#i-vatin"); ok("118 000,00 KZT" in (await page.inner_text("#i-doc")).replace("\u00a0", " "), f"{tag}: НДС в том числе")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
