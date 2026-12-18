"""E2E: images.disserio.com — проверка и подготовка фото (Playwright, Chromium). Запуск:
  python3 tests/e2e/images_studio.py [BASE_URL]   (по умолчанию поднимает локальный сервер ecosystem/dist/images.disserio.com)
Создаёт тестовые картинки, проверяет вердикты, обработку под Kaspi/WB/лимит веса, ZIP, отсутствие ошибок в консоли,
делает скриншоты desktop/mobile в tests/e2e/out/."""
import http.server, io, json, os, socketserver, sys, threading, zipfile, functools
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(REPO, "ecosystem", "dist", "images.disserio.com")
OUT = os.path.join(REPO, "tests", "e2e", "out"); os.makedirs(OUT, exist_ok=True)


def img(w, h, fmt):
    im = Image.new("RGB", (w, h), (200, 180, 150)); d = ImageDraw.Draw(im)
    for i in range(0, w, 37): d.line([(i, 0), (w - i, h)], fill=(i % 255, 90, 160), width=3)
    b = io.BytesIO(); im.save(b, fmt, quality=97); return b.getvalue()


FILES = {"small.png": ("image/png", img(400, 400, "PNG")), "wide.jpg": ("image/jpeg", img(2000, 1000, "JPEG")),
         "huge.jpg": ("image/jpeg", img(6000, 4000, "JPEG")), "ok34.jpg": ("image/jpeg", img(1200, 1600, "JPEG"))}


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=SITE)
    h.log_message = lambda *a: None
    s = socketserver.TCPServer(("127.0.0.1", 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}/"


def files(names):
    return [{"name": n, "mimeType": FILES[n][0], "buffer": FILES[n][1]} for n in names]


def verdicts(page):
    return {e.query_selector(".q-name").inner_text(): e.query_selector(".q-v").inner_text() for e in page.query_selector_all(".q-item")}


def main():
    base = sys.argv[1] if len(sys.argv) > 1 else serve()
    fails = []
    def ok(cond, msg):
        print(("OK  " if cond else "FAIL"), msg)
        if not cond: fails.append(msg)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        errors = []; page.on("pageerror", lambda e: errors.append(str(e))); page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        page.goto(base); page.wait_for_load_state("networkidle")
        ok(page.locator("h1").count() == 1, "один h1")
        ok(page.locator("[data-preset=kaspi][aria-pressed=true]").count() == 1, "по умолчанию Kaspi")
        page.set_input_files("#file", files(["small.png", "wide.jpg", "huge.jpg", "ok34.jpg"]))
        page.wait_for_function("document.querySelectorAll('.q-item').length === 4")
        v = verdicts(page)
        ok(v["small.png"].startswith("Исправить"), f"Kaspi: 400×400 не подходит ({v['small.png']})")
        ok(v["huge.jpg"].startswith("Исправить"), f"Kaspi: 6000×4000 больше максимума ({v['huge.jpg']})")
        ok(v["wide.jpg"] == "Подходит", f"Kaspi: 2000×1000 подходит ({v['wide.jpg']})")
        page.screenshot(path=os.path.join(OUT, "desktop-queue.png"), full_page=False)
        page.click("#run"); page.wait_for_function("[...document.querySelectorAll('.q-v')].every(x => x.textContent === 'Готово')", timeout=60000)
        meta = {e.query_selector(".q-name").inner_text(): e.query_selector(".q-meta").inner_text() for e in page.query_selector_all(".q-item")}
        ok("→ 5000×3333" in meta["huge.jpg"], f"Kaspi: 6000×4000 уменьшено до 5000×3333 ({meta['huge.jpg']})")
        ok("→ 500×500" in meta["small.png"], f"Kaspi: 400×400 доведено до 500×500 ({meta['small.png']})")
        page.click(".q-item:nth-child(3) .q-pick")
        ok("has-after" in page.get_attribute("#compare", "class"), "сравнение до/после показано")
        page.screenshot(path=os.path.join(OUT, "desktop-done.png"), full_page=True)
        with page.expect_download() as dl: page.click("#zip")
        z = zipfile.ZipFile(dl.value.path())
        ok(len(z.namelist()) == 4 and z.testzip() is None, f"ZIP из 4 файлов, целый ({z.namelist()})")
        ok(all(n.endswith("-kaspi.jpg") for n in z.namelist()), "имена с суффиксом площадки, JPEG")
        dims = {n: Image.open(io.BytesIO(z.read(n))).size for n in z.namelist()}
        ok(dims["huge-kaspi.jpg"] == (5000, 3333), f"в ZIP huge = {dims['huge-kaspi.jpg']}")
        # Wildberries: 3:4 с полями 1200×1600
        page.click("[data-preset=wb]")
        v = verdicts(page)
        ok(v["ok34.jpg"] == "Подходит" and v["wide.jpg"].startswith("Исправить"), f"WB: 1200×1600 подходит, 2000×1000 нет ({v})")
        page.click("#run"); page.wait_for_function("[...document.querySelectorAll('.q-v')].every(x => x.textContent === 'Готово')", timeout=60000)
        meta = {e.query_selector(".q-name").inner_text(): e.query_selector(".q-meta").inner_text() for e in page.query_selector_all(".q-item")}
        ok(all("→ 1200×1600" in m for m in meta.values()), f"WB: все 1200×1600 ({list(meta.values())})")
        # Лимит веса 150 КБ
        page.click("[data-preset=limit]"); page.fill("#kb", "150"); page.dispatch_event("#kb", "change")
        page.click("#run"); page.wait_for_function("[...document.querySelectorAll('.q-v')].every(x => x.textContent === 'Готово')", timeout=90000)
        with page.expect_download() as dl: page.click("#zip")
        z = zipfile.ZipFile(dl.value.path())
        sizes = {n: z.getinfo(n).file_size for n in z.namelist()}
        ok(all(s <= 150 * 1024 for s in sizes.values()), f"лимит 150 КБ соблюдён ({sizes})")
        # не-картинка пропускается
        page.click("#clear"); page.set_input_files("#file", [{"name": "notes.txt", "mimeType": "text/plain", "buffer": b"x"}])
        ok(page.locator(".q-item").count() == 0 and "пропущено" in page.inner_text("#live"), "текстовый файл не добавлен, есть сообщение")
        # клавиатура: выбор площадки
        page.focus("[data-preset=ozon]"); page.keyboard.press("Enter")
        ok(page.locator("[data-preset=ozon][aria-pressed=true]").count() == 1, "площадка выбирается с клавиатуры")
        # мобильный
        m = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        m.goto(base); m.wait_for_load_state("networkidle")
        m.set_input_files("#file", files(["wide.jpg", "ok34.jpg"])); m.wait_for_function("document.querySelectorAll('.q-item').length === 2")
        sw = m.evaluate("document.documentElement.scrollWidth"); ok(sw <= 390, f"мобильный: нет горизонтальной прокрутки ({sw})")
        m.screenshot(path=os.path.join(OUT, "mobile.png"), full_page=True)
        for vw in (360, 768, 1024, 1920):
            t = b.new_page(viewport={"width": vw, "height": 900}); t.goto(base); t.wait_for_load_state("networkidle")
            sw = t.evaluate("document.documentElement.scrollWidth"); ok(sw <= vw, f"{vw}px: без горизонтальной прокрутки ({sw})"); t.close()
        ok(not errors, f"ошибок в консоли нет {errors[:3]}")
        b.close()
    print(f"сбоев: {len(fails)}"); sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
