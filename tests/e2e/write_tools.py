"""e2e: write.disserio.com — корректор, счётчик, регистр, транслит, форма заявки (запрос к Supabase подменён).
Запуск: python3 tests/e2e/write_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "write.disserio.com")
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
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce")
            sent = []
            async def rpc(route):
                sent.append(json.loads(route.request.post_data or "{}")); await route.fulfill(status=200, content_type="application/json", body="1234")
            await ctx.route("**/rest/v1/rpc/disserio_submit_lead", rpc)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector("#w-notes li")
            n0 = await page.locator("#w-notes li").count()
            ok(n0 >= 8, f"{tag}: на примере есть правки ({n0})")
            ok(await page.locator("#w-back mark").count() >= n0 - 1, f"{tag}: правки подсвечены в тексте")
            await page.click("#w-fixall")
            v = await page.input_value("#w-text")
            ok("«быстрый»" in v and "…" in v and "т. е." in v and "  " not in v, f"{tag}: типографика исправлена")
            n1 = await page.locator("#w-notes li").count(); ok(n1 < n0, f"{tag}: правок стало меньше ({n0}→{n1})")
            await page.locator("#w-notes li .na").first.click()
            ok(await page.locator("#w-notes li").count() < n1, f"{tag}: «Принять» применяет правку")
            await page.click("#w-clear"); await page.fill("#w-text", "Это хороший текст. Всё в порядке.")
            await page.wait_for_timeout(300); ok(await page.is_visible("#w-clean"), f"{tag}: чистый текст — без замечаний")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            # форма заявки
            f = page.locator("form[data-lead]")
            await f.locator("[name=contact]").fill("test@example.com"); await f.locator("[name=message]").fill("Вычитать статью, 10 страниц")
            await f.locator("[name=consent]").check(); await f.locator("[type=submit]").click()
            await page.wait_for_selector(".k-done", timeout=5000)
            ok(sent and sent[0]["p_site"] == "write" and sent[0]["p_service"] == "write-edit", f"{tag}: заявка уходит в функцию submit_lead")
            ok("1234" in await page.inner_text(".k-done"), f"{tag}: показан номер заявки")
            # счётчик
            await page.goto(base + "/counter/"); await page.fill("#w-text", "Один два три. Четыре пять!\n\nШесть.")
            ok(await page.inner_text("#st-words") == "6" and await page.inner_text("#st-sent") == "3", f"{tag}: счётчик слов и предложений")
            # регистр
            await page.goto(base + "/text-utils/"); await page.fill("#w-text", "ПРИВЕТ. КАК ДЕЛА?"); await page.click("[data-op=sent]")
            ok(await page.input_value("#w-text") == "Привет. Как дела?", f"{tag}: регистр как в предложении")
            await page.click("#w-undo"); ok(await page.input_value("#w-text") == "ПРИВЕТ. КАК ДЕЛА?", f"{tag}: отмена")
            # транслит
            await page.goto(base + "/translit/"); await page.fill("#w-text", "Щукина Юлия")
            ok(await page.inner_text("#w-out") == "Shchukina Iuliia", f"{tag}: транслит как в паспорте")
            await page.click("text=" + "Адрес страницы (slug)"); ok(await page.inner_text("#w-out") == "shchukina-yuliya", f"{tag}: транслит для адреса")
            ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        # английская версия
        ctx = await b.new_context(); page = await ctx.new_page(); await page.goto(base + "/en/"); await page.wait_for_selector("#w-notes li")
        ok(await page.locator("html[lang=en]").count() == 1 and "Accept" in await page.inner_text("#w-notes"), "en: интерфейс на английском")
        await ctx.close(); await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

asyncio.run(main())
