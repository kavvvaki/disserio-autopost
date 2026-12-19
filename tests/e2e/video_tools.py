"""e2e: video.disserio.com — редактор субтитров (открытие ролика, волна, импорт SRT, правка, разделение, сдвиг, экспорт), запись экрана (интерфейс), звук (обрезка, нормализация, WAV).
Распознавание речи здесь не запускается: модель скачивается из сети; проверяется только честная подсказка и наличие кнопки.
Запуск: python3 tests/e2e/video_tools.py  (после build_units.py)"""
import asyncio, functools, http.server, os, struct, sys, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "ecosystem", "dist", "video.disserio.com")
CLIP, TONE = os.path.join(HERE, "fixtures", "clip.webm"), os.path.join(HERE, "fixtures", "tone.wav")
SRT = "1\n00:00:00,500 --> 00:00:02,000\nПервая реплика\n\n2\n00:00:02,500 --> 00:00:04,000\nВторая реплика здесь\n"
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
    open("/tmp/e2e-subs.srt", "w").write(SRT)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        for vw, vh, tag in [(1440, 900, "desktop"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, reduced_motion="reduce", accept_downloads=True)
            await ctx.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body="fl=1\nloc=KZ\n"))
            ext = []; ctx.on("request", lambda r: ext.append(r.url) if not r.url.startswith(base) and not r.url.startswith(("data:", "blob:", "about:")) else None)
            page = await ctx.new_page(); errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            await page.goto(base + "/"); await page.wait_for_selector("#v-file-drop")
            ok(await page.is_visible("#v-empty"), f"{tag}: пустое состояние с подсказкой")
            await page.click("#v-stt summary"); ok("Hugging Face" in await page.inner_text(".v-sttb"), f"{tag}: честно сказано, откуда модель")
            await page.click("#stt-go"); ok("Сначала" in await page.inner_text("#stt-msg"), f"{tag}: без файла — понятная подсказка")
            await page.click("#v-stt summary")
            await page.set_input_files("#v-file", CLIP)
            await page.wait_for_function("document.querySelector('#v-tc').textContent.includes('00:06')", timeout=15000)
            ok(await page.is_visible("#v-video") and not await page.is_visible("#v-file-drop"), f"{tag}: ролик открыт")
            await page.wait_for_function("(()=>{const c=document.querySelector('#v-wave');const d=c.getContext('2d').getImageData(0,40,c.width,20).data;for(let i=3;i<d.length;i+=4)if(d[i])return true;return false})()", timeout=15000)
            ok(True, f"{tag}: волна нарисована")
            await page.set_input_files("#v-subfile", "/tmp/e2e-subs.srt"); await page.wait_for_function("document.querySelectorAll('#v-list li').length===2", timeout=10000)
            ok(await page.locator("#v-list li").count() == 2 and await page.locator(".v-cue").count() == 2, f"{tag}: SRT загружен на дорожку и в список")
            await page.locator("#v-list li").first.locator("textarea").fill("Исправленная реплика")
            ok("Исправленная" in await page.inner_text(".v-cue >> nth=0"), f"{tag}: правка текста видна на дорожке")
            await page.locator("#v-list li").nth(1).locator("[data-a=split]").click()
            ok(await page.locator("#v-list li").count() == 3, f"{tag}: реплика разделена")
            await page.locator("#v-list li").nth(1).locator("[data-a=merge]").click(); ok(await page.locator("#v-list li").count() == 2, f"{tag}: реплики склеены")
            await page.locator("#v-list li").first.locator("[data-k=end]").fill("00:03.000"); await page.locator("#v-list li").first.locator("[data-k=end]").press("Enter")
            ok("наезжает" in await page.text_content("#v-ilist"), f"{tag}: замечание о наложении")
            await page.fill("#v-shift", "1000"); await page.click("#v-shift-go")
            ok(await page.locator("#v-list li").first.locator("[data-k=start]").input_value() == "00:01.500", f"{tag}: сдвиг на 1 с")
            async with page.expect_download() as d: await page.click("[data-exp=vtt]")
            vtt = open(await (await d.value).path(), encoding="utf-8").read()
            ok(vtt.startswith("WEBVTT") and "00:00:01.500 --> 00:00:04.000\nИсправленная реплика" in vtt, f"{tag}: VTT скачан: {vtt[8:60]!r}")
            await page.evaluate("document.querySelector('#v-video').currentTime=5"); await page.click("#v-add")
            ok(await page.locator("#v-list li").count() == 3, f"{tag}: реплика добавлена по плейхеду")
            await page.locator("#v-list li").nth(2).locator("textarea").fill("Финал")
            await page.evaluate("document.querySelector('#v-video').currentTime=5.5"); await page.wait_for_timeout(200)
            ok(await page.inner_text("#v-cap") == "Финал", f"{tag}: субтитр поверх видео")
            if tag == "desktop":
                await page.screenshot(path="/tmp/v/vid_work_d.png")
                # движок распознавания грузится в отдельном потоке; сеть к модели здесь закрыта — должно прийти понятное сообщение об ошибке
                await ctx.route("https://huggingface.co/**", lambda r: r.abort()); await ctx.route("https://cdn.jsdelivr.net/**", lambda r: r.abort())
                await page.click("#v-stt summary"); await page.select_option("#stt-model", "onnx-community/whisper-tiny"); await page.click("#stt-go")
                await page.wait_for_function("document.querySelector('#stt-msg').textContent.includes('Не получилось')", timeout=60000)
                ok(await page.is_enabled("#stt-go") and await page.locator("#v-list li").count() == 3, "desktop: без сети к модели — сообщение, реплики целы")
                ext.clear()
            await page.reload(); await page.wait_for_selector("#v-list li"); ok(await page.locator("#v-list li").count() == 3, f"{tag}: реплики сохранены")
            ok(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"), f"{tag}: нет горизонтальной прокрутки")
            # запись экрана
            await page.goto(base + "/screen-recorder/"); ok(await page.is_enabled("#r-start") and await page.is_disabled("#r-stop"), f"{tag}: запись готова к старту")
            # звук
            await page.goto(base + "/audio/"); await page.set_input_files("#a-file", TONE); await page.wait_for_selector("#a-work:not([hidden])")
            ok(await page.input_value("#a-to") == "3.00", f"{tag}: длительность 3 с")
            await page.fill("#a-from", "0.5"); await page.fill("#a-to", "2.5"); await page.select_option("#a-norm", "-1"); await page.check("#a-mono")
            info = await page.inner_text("#a-info"); ok("00:02.000" in info and "-1.0" in info, f"{tag}: фрагмент 2 с, пик −1 дБ: {info}")
            async with page.expect_download() as d: await page.click("#a-dl")
            w = open(await (await d.value).path(), "rb").read()
            ch, rate = struct.unpack("<H", w[22:24])[0], struct.unpack("<I", w[24:28])[0]
            ok(w[:4] == b"RIFF" and ch == 1 and len(w) == 44 + 2 * rate * 2, f"{tag}: WAV моно 2 с ({ch} кан., {rate} Гц, {len(w)} байт)")
            await page.goto(base + "/en/"); ok("Subtitles on a timeline" in await page.inner_text("h1"), f"{tag}: EN")
            ok(not ext, f"{tag}: нет внешних запросов {ext[:2]}"); ok(not errs, f"{tag}: нет ошибок JS {errs[:2]}")
            await ctx.close()
        await b.close()
    print("ИТОГО:", "OK" if not fails else f"{len(fails)} ошибок"); sys.exit(1 if fails else 0)

if __name__ == "__main__":
    asyncio.run(main())
