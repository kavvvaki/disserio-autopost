"""e2e: room.disserio.com — вся репетиция перед жюри: текстом и голосом с тестовой камерой, ответы моделей подставные.
Проверяет: микрофон не включается сам, вопросы идут от разных слушателей, баллы не выдумываются, когда модель недоступна.
Запуск: python3 tests/e2e/room_app.py  (после build_units.py)"""
import asyncio, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "ecosystem", "dist", "room.disserio.com")
PLAN = {"t": "Защита диплома", "k": "talk", "p": "class", "w": [{"r": r, "c": "суть"} for r in ("Председатель", "Рецензент", "Практик")], "o": "Поздоровайтесь.", "m": 1, "c": [{"n": n, "d": "d"} for n in "АБВГ"], "q": ["Почему эта тема?", "Какой метод?"], "h": []}
JUDGE = {"j": [{"s": s, "y": f"Причина {s}", "q": "опросил сто человек", "f": "Добавьте вывод", "e": ""} for s in (8, 5, 7)], "c": [8, 5, 7, 6], "g": "Назван объём.", "x": 1, "all": 6.7, "n": 60}
fails = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: fails.append(m)


async def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT)); base = f"http://127.0.0.1:{srv.server_address[1]}"
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True, permissions=["microphone", "camera"])
            await ctx.add_init_script("window.__gum=0;const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=(c)=>{window.__gum++;return g(c)}")
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            st = {"dead": False, "asked": 0, "judge": None}

            async def api(r):
                a = r.request.post_data_json
                if a["a"] == "plan": return await r.fulfill(json=PLAN)
                if a["a"] == "ask": st["asked"] += 1; return await r.fulfill(json={"q": f"Вопрос номер {st['asked']}?"})
                st["judge"] = a
                await (r.fulfill(status=503, json={"error": "busy"}) if st["dead"] else r.fulfill(json=JUDGE))
            await ctx.route("**/api/room", api); await ctx.route("**/api/hear*", lambda r: r.fulfill(json={"text": "Я опросил сто человек."}))
            await ctx.route("**/api/say", lambda r: r.fulfill(status=503, json={"error": "off"}))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []; page.on("pageerror", lambda e: errs.append(str(e)))

            async def rehearse(text):
                await page.click("#h-txt" if text else "#h-on"); await page.wait_for_selector("#h-go:not([disabled])"); await page.uncheck("#h-snd")
                await page.locator("[name=len]").first.check(force=True); await page.click("#h-go"); who = []
                for i in range(3):
                    await page.wait_for_selector("#h-done", timeout=60000)
                    if text: await page.fill("#h-type", "Здравствуйте. Я опросил сто человек и сравнил две группы." if i == 0 else "Ну, как бы, случайно.")
                    else: await page.wait_for_timeout(2500)
                    who.append(await page.inner_text("#h-who")); await page.click("#h-done"); await page.wait_for_selector("#h-done", state="detached")
                await page.wait_for_selector("[data-view=result]", timeout=60000); return who
            await page.goto(base + "/"); await page.wait_for_selector(".h-chip")
            await page.click(".h-pals label:nth-child(2)"); ok(await page.is_checked("[name=pal][value=dog]"), f"{tag}: выбран пёс")
            await page.fill("#h-say", "защищаю диплом в четверг"); await page.click("#h-ask .h-main"); await page.wait_for_selector("#h-go")
            ok(await page.locator(".h-who li").count() == 3 and await page.evaluate("window.__gum") == 0, f"{tag}: три слушателя с ролями, микрофон сам не включился")
            who = await rehearse(True); ok(who[1:] == ["Председатель", "Рецензент"], f"{tag}: спрашивают разные слушатели {who}")
            ok(await page.evaluate("window.__gum") == 0, f"{tag}: в текстовом режиме микрофон не запрашивается")
            ok("сто человек" in st["judge"]["talk"] and len(st["judge"]["qa"]) == 2 and st["judge"]["m"]["fill"] >= 2, f"{tag}: судьям ушли речь, ответы и слова-паразиты")
            t = await page.inner_text("#h-panel"); ok(all(x in t for x in ("6,7", "Причина 5", "Добавьте вывод", "Назван объём")) and await page.locator(".h-plate.is-score").count() == 3, f"{tag}: балл, причина и правка каждого")
            ok(await page.is_hidden("#h-bar"), f"{tag}: строка эфира убрана с разбора")
            async with page.expect_download() as d: await page.click("#h-txtdl")
            ok("Причина 5" in open(await (await d.value).path(), encoding="utf-8").read(), f"{tag}: разбор скачан")
            st["dead"] = True; await page.click("#h-again"); await rehearse(False)
            ok(await page.evaluate("window.__gum") >= 1 and await page.locator(".h-j").count() == 0 and await page.locator(".h-alert").count() == 1, f"{tag}: модель недоступна, баллы не выдуманы")
            ok(await page.locator(".h-meas li").count() >= 1 and await page.locator("#h-panel video").count() == 1, f"{tag}: измерения и видео на месте")
            ok(await page.evaluate("document.querySelector('#h-me').srcObject===null"), f"{tag}: камера выключена после репетиции")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            await page.goto(base + "/exam-tickets/"); await page.click("#e-demo"); await page.click("#e-draw"); ok(await page.locator("#e-qs li").count() == 2, f"{tag}: билет вытянут")
            await page.goto(base + "/speech-timer/"); await page.fill("#s-text", "слово " * 260); await page.fill("#s-wpm", "130"); ok(await page.inner_text("#s-time") == "2:00", f"{tag}: 260 слов при 130 в минуту это 2:00")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
