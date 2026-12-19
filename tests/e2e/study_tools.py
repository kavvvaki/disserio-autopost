"""e2e: study.disserio.com — DOI/ISBN (каталоги подменены), стили, список, карточки, статистика, проверка .docx, заявка.
Запуск: python3 tests/e2e/study_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, io, json, os, sys, threading, zipfile
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "study.disserio.com")
fails = []
CR = {"message": {"type": "journal-article", "title": ["Цифровое планирование закупок"], "author": [{"given": "Иван Петрович", "family": "Иванов"}],
                  "container-title": ["Вестник науки"], "volume": "5", "issue": "2", "page": "10-20", "issued": {"date-parts": [[2021]]}, "DOI": "10.1234/test"}}
OL = {"ISBN:9780306406157": {"title": "Physics", "authors": [{"name": "Richard Feynman"}], "publishers": [{"name": "Addison-Wesley"}], "publish_places": [{"name": "Reading"}], "publish_date": "1963", "number_of_pages": 552}}


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


def docx(margin_left=1701, size=28, font="Times New Roman"):
    W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
    p = f'<w:p><w:pPr><w:spacing w:line="360" w:lineRule="auto"/><w:ind w:firstLine="709"/><w:jc w:val="both"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="{font}"/><w:sz w:val="{size}"/></w:rPr><w:t>{"Основной текст работы. " * 6}</w:t></w:r></w:p>'
    doc = f'<?xml version="1.0"?><w:document {W}><w:body>{p * 5}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:left="{margin_left}" w:right="567" w:top="1134" w:bottom="1134"/></w:sectPr></w:body></w:document>'
    b = io.BytesIO(); z = zipfile.ZipFile(b, "w"); z.writestr("word/document.xml", doc); z.writestr("word/styles.xml", f'<w:styles {W}/>'); z.writestr("[Content_Types].xml", "<Types/>"); z.close()
    return b.getvalue()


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
            await ctx.route("https://api.crossref.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(CR)) if "10.1234" in r.request.url else r.fulfill(status=404, body="Resource not found."))
            await ctx.route("https://openlibrary.org/**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(OL if "9780306406157" in r.request.url else {})))
            sent = []
            async def rpc(route): sent.append(json.loads(route.request.post_data or "{}")); await route.fulfill(status=200, content_type="application/json", body="77")
            await ctx.route("**/rest/v1/rpc/disserio_submit_lead", rpc)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/")
            ok("LeCun" in await page.inner_text("#s-out"), f"{tag}: пример записи показан сразу")
            await page.fill("#s-q", "https://doi.org/10.1234/test"); await page.click("#s-look button")
            await page.wait_for_function("document.querySelector('#s-out').textContent.includes('Иванов')")
            out = await page.inner_text("#s-out")
            ok(out.startswith("Иванов, И. П. Цифровое планирование закупок / И. П. Иванов // Вестник науки. – 2021. – Т. 5, № 2. – С. 10–20."), f"{tag}: ГОСТ по DOI: {out[:60]}")
            await page.click("[data-style=apa]"); ok("(2021)" in await page.inner_text("#s-out") and await page.locator("#s-out i").count() >= 1, f"{tag}: APA с курсивом")
            await page.click("[data-style=mla]"); ok("vol. 5, no. 2" in await page.inner_text("#s-out"), f"{tag}: MLA")
            await page.click("[data-style=gost]"); await page.click("#s-add")
            await page.fill("#s-q", "978-0-306-40615-7"); await page.click("#s-look button")
            await page.wait_for_function("document.querySelector('#s-out').textContent.includes('Feynman')"); await page.click("#s-add")
            await page.fill("#s-q", "10.9999/none"); await page.click("#s-look button"); await page.wait_for_selector(".s-status.warn")
            ok(await page.locator("#s-refs li").count() == 2, f"{tag}: в списке 2 записи")
            first = await page.inner_text("#s-refs li:first-child .ref"); ok(first.startswith("Иванов"), f"{tag}: ГОСТ — кириллица первой")
            await page.fill("#s-q", "978-0-306-40615-8"); await page.click("#s-look button"); ok("контрольная" in await page.inner_text("#s-status"), f"{tag}: неверный ISBN распознан")
            async with page.expect_download() as dl:
                await page.click("#s-docx")
            import zipfile, io
            zf = zipfile.ZipFile(io.BytesIO(open(await (await dl.value).path(), "rb").read()))
            dx = zf.read("word/document.xml").decode("utf-8")
            ok("1. Иванов" in dx and "<w:i/>" not in dx.split("1. Иванов")[0][-200:] and "Times New Roman" in dx, f"{tag}: .docx скачивается, список и шрифт на месте")
            await page.reload(); ok(await page.locator("#s-refs li").count() == 2, f"{tag}: список сохраняется после перезагрузки")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            f = page.locator("form[data-lead]")
            await f.locator("[name=contact]").fill("+77001234567"); await f.locator("[name=message]").fill("Статистика для диплома"); await f.locator("[name=consent]").check(); await f.locator("[type=submit]").click()
            await page.wait_for_selector(".k-done", timeout=5000); ok(sent and sent[0]["p_service"] == "study-help", f"{tag}: заявка отправлена")
            # ручной ввод: сайт
            await page.goto(base + "/citation/"); await page.select_option("[name=type]", "web")
            await page.fill("[name=title]", "Росстат"); await page.fill("[name=site]", "Росстат"); await page.fill("[name=url]", "https://rosstat.gov.ru"); await page.fill("[name=accessed]", "2026-12-19")
            ok("(дата обращения: 19.12.2026). – Текст : электронный." in await page.inner_text("#s-out"), f"{tag}: ГОСТ сайт вручную")
            # карточки
            await page.goto(base + "/flashcards/"); ok(await page.is_visible("#fc-show"), f"{tag}: колода из примера готова сразу"); await page.click("#fc-create")
            ok("4" in await page.inner_text("#fc-meta"), f"{tag}: колода из 4 карточек")
            for _ in range(4):
                await page.click("#fc-show"); await page.click("#fc-yes")
            ok(await page.is_visible("#fc-again"), f"{tag}: все карточки повторены")
            # статистика
            await page.goto(base + "/stats/"); await page.click("text=" + "t-критерий (две группы)")
            await page.fill("#st-a", "1 2 3 4 5"); await page.fill("#st-b", "2 4 6 8 10")
            ok("−1,897" in await page.inner_text("#st-res") or "-1,897" in await page.inner_text("#st-res"), f"{tag}: t Уэлча")
            ok("не значимо" in await page.inner_text("#st-verdict"), f"{tag}: вывод для текста")
            await page.fill("#st-a", "1 2 x"); ok(await page.inner_text("#st-err") != "", f"{tag}: ошибка на нечисловом вводе")
            # оформление
            await page.goto(base + "/thesis-check/")
            await page.set_input_files("#th-file", {"name": "work.docx", "mimeType": "application/octet-stream", "buffer": docx()})
            await page.wait_for_selector("#th-out li.ok")
            ok(await page.locator("#th-out li.bad").count() == 0, f"{tag}: правильный документ — без ошибок")
            await page.set_input_files("#th-file", {"name": "bad.docx", "mimeType": "application/octet-stream", "buffer": docx(margin_left=1134, size=20, font="Arial")})
            await page.wait_for_timeout(400); ok(await page.locator("#th-out li.bad").count() >= 3, f"{tag}: ошибки поля, шрифта и кегля найдены")
            ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        ctx = await b.new_context(); page = await ctx.new_page(); await page.goto(base + "/en/")
        ok("(2015)" in await page.inner_text("#s-out"), "en: по умолчанию APA"); await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

asyncio.run(main())
