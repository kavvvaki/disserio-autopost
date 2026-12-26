"""E2E: images.disserio.com v2 — площадки по стране, проверка и подготовка фото, несколько площадок сразу, тема, языки.
Запуск: python3 tests/e2e/images_studio.py   (поднимает локальный сервер над ecosystem/dist/images.disserio.com)
Страна посетителя подменяется ответом /cdn-cgi/trace (на Cloudflare его отдаёт сеть). Скриншоты — в tests/e2e/out/."""
import functools, http.server, io, os, socketserver, sys, threading, zipfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(REPO, "ecosystem", "dist", "images.disserio.com")
OUT = os.path.join(REPO, "tests", "e2e", "out"); os.makedirs(OUT, exist_ok=True)


def img(w, h, fmt, bg=(200, 180, 150)):
    im = Image.new("RGB", (w, h), bg); d = ImageDraw.Draw(im)
    for i in range(0, w, 37): d.line([(i, h // 5), (w - i, h - h // 5)], fill=(i % 255, 90, 160), width=3)
    b = io.BytesIO(); im.save(b, fmt, quality=97); return b.getvalue()


FILES = {"small.png": ("image/png", img(400, 400, "PNG")), "wide.jpg": ("image/jpeg", img(2000, 1000, "JPEG")),
         "huge.jpg": ("image/jpeg", img(6000, 4000, "JPEG")), "ok34.jpg": ("image/jpeg", img(1200, 1600, "JPEG", bg=(255, 255, 255)))}


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=SITE)
    s = socketserver.ThreadingTCPServer(("127.0.0.1", 0), h); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{s.server_address[1]}"


def files(names):
    return [{"name": n, "mimeType": FILES[n][0], "buffer": FILES[n][1]} for n in names]


def ctx(b, country="KZ", tz="Asia/Almaty", locale="ru-RU", **kw):
    kw.setdefault("reduced_motion", "reduce")
    c = b.new_context(timezone_id=tz, locale=locale, accept_downloads=True, **kw)
    c.route("**/cdn-cgi/trace", lambda r: r.fulfill(status=200, body=f"fl=1\nh=x\nip=1.1.1.1\nloc={country}\ntls=TLSv1.3\n"))
    return c


def verdicts(page):
    return {e.query_selector(".q-name").inner_text(): e.query_selector(".q-v").inner_text() for e in page.query_selector_all(".q")}


def wait_done(page, t=90000):
    page.wait_for_function("[...document.querySelectorAll('.q-v')].length && [...document.querySelectorAll('.q-v')].every(x => x.classList.contains('v-done'))", timeout=t)


def main():
    base = serve(); fails = []
    def ok(cond, msg):
        print(("OK  " if cond else "FAIL"), msg)
        if not cond: fails.append(msg)
    with sync_playwright() as p:
        b = p.chromium.launch()
        errors = []
        def watch(pg):
            pg.on("pageerror", lambda e: errors.append(str(e))); pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
            return pg

        # 1. Казахстан: своя площадка первой, мировые видны сразу
        c = ctx(b, viewport={"width": 1440, "height": 900}); page = watch(c.new_page())
        page.goto(base + "/ru/"); page.wait_for_timeout(600)
        ok(page.locator("h1").count() == 1, "один h1")
        first = page.locator("#tiles-local .tile").first.get_attribute("data-mp")
        ok(first == "kaspi", f"KZ: первой стоит Kaspi ({first})")
        ok(page.locator("#tiles-local .tile[data-mp=kaspi][aria-pressed=true]").count() == 1, "KZ: Kaspi выбран по умолчанию")
        glob = [e.get_attribute("data-mp") for e in page.query_selector_all("#tiles-global .tile")]
        ok({"amazon", "ebay", "etsy", "aliexpress"} <= set(glob), f"мировые площадки на первом экране ({glob})")
        box = page.locator("#tiles-global .tile[data-mp=amazon]").bounding_box()
        ok(box and box["width"] >= 130 and box["height"] >= 56, f"Amazon — крупная плитка ({box})")
        cta = page.locator(".cta .btn-glow").bounding_box()
        ok(cta and cta["y"] + cta["height"] < 900, "кнопка «Выбрать файлы» на первом экране")
        ok(page.locator("#tiles-global .tile[data-mp=amazon]").count() == 1, "плитки мировых площадок есть")
        page.screenshot(path=os.path.join(OUT, "desktop-first-screen.png"))

        # 2. Проверка по Kaspi
        page.set_input_files("#file", files(["small.png", "wide.jpg", "huge.jpg", "ok34.jpg"]))
        page.wait_for_function("document.querySelectorAll('.q').length === 4")
        v = verdicts(page)
        ok(v["small.png"].startswith("Исправить"), f"Kaspi: 400×400 меньше минимума ({v['small.png']})")
        ok(v["huge.jpg"].startswith("Исправить"), f"Kaspi: 6000×4000 больше максимума ({v['huge.jpg']})")
        ok(v["wide.jpg"] == "Подходит", f"Kaspi: 2000×1000 подходит ({v['wide.jpg']})")
        page.wait_for_timeout(400)
        ok(page.locator("#cmp").is_visible() and page.evaluate("document.getElementById('after').width") > 0, "сразу видно превью «после»")
        page.screenshot(path=os.path.join(OUT, "desktop-queue.png"), full_page=False)
        page.locator("[data-act=run]").first.click(); wait_done(page)
        with page.expect_download() as dl: page.locator(".panel [data-act=zip]").click()
        z = zipfile.ZipFile(dl.value.path()); names = z.namelist()
        ok(len(names) == 4 and z.testzip() is None, f"ZIP из 4 файлов, целый ({names})")
        dims = {n: Image.open(io.BytesIO(z.read(n))).size for n in names}
        ok(dims.get("huge-kaspi.jpg") == (5000, 3333), f"Kaspi: 6000×4000 → 5000×3333 ({dims.get('huge-kaspi.jpg')})")
        ok(dims.get("small-kaspi.jpg") == (500, 500), f"Kaspi: 400×400 → 500×500 ({dims.get('small-kaspi.jpg')})")

        # 3. Сразу две площадки: отдельные папки в ZIP, WB 1200×1600
        page.click("#tiles-local .tile[data-mp=wildberries]")
        ok(page.locator(".tile[aria-pressed=true]").count() == 2, "выбрано две площадки")
        ok(page.locator("#tabs button").count() == 2, "вкладки площадок в панели")
        page.locator("[data-act=run]").first.click(); wait_done(page)
        with page.expect_download() as dl: page.locator(".panel [data-act=zip]").click()
        z = zipfile.ZipFile(dl.value.path()); names = z.namelist()
        ok(len(names) == 8 and any(n.startswith("wildberries/") for n in names) and any(n.startswith("kaspi-kz/") for n in names), f"ZIP: 8 файлов по папкам площадок ({names[:3]}…)")
        wb = [Image.open(io.BytesIO(z.read(n))).size for n in names if n.startswith("wildberries/")]
        ok(all(d == (1200, 1600) for d in wb), f"WB: все 1200×1600 ({wb})")
        page.screenshot(path=os.path.join(OUT, "desktop-done.png"), full_page=True)

        # 4. Лимит веса 150 КБ
        page.click("[data-special=limit]"); page.click(".settings summary"); page.fill("#kb", "150")
        page.locator("[data-act=run]").first.click(); wait_done(page, 240000)
        with page.expect_download() as dl: page.locator(".panel [data-act=zip]").click()
        z = zipfile.ZipFile(dl.value.path()); sizes = {n: z.getinfo(n).file_size for n in z.namelist()}
        ok(sizes and all(s <= 150 * 1024 for s in sizes.values()), f"лимит 150 КБ соблюдён ({sizes})")

        # 5. Не-картинка не добавляется
        page.click("#clear"); page.set_input_files("#file", [{"name": "notes.txt", "mimeType": "text/plain", "buffer": b"x"}])
        ok(page.locator(".q").count() == 0 and "пропущено" in page.inner_text("#live"), "текстовый файл пропущен с сообщением")

        # 6. Все площадки: поиск и выбор
        page.click("#all"); page.fill("#all-q", "allegro")
        ok(page.locator("#all-list .row").count() == 1, "поиск по площадкам находит Allegro")
        page.click("#all-list .row"); page.keyboard.press("Escape")
        ok(page.locator("#tiles-global .tile[data-mp=allegro][aria-pressed=true]").count() == 1, "выбранная из списка площадка видна среди плиток")
        page.click("#all"); page.click("#all-regions button[data-r=sea]")
        n_sea = page.locator("#all-list .row").count(); page.keyboard.press("Escape")
        ok(n_sea >= 3, f"фильтр по региону: Юго-Восточная Азия ({n_sea})")

        # 7. Смена страны вручную
        page.click("#country"); page.fill("#c-q", "Турц"); page.locator("#c-list .row").first.click()
        ok(page.locator("#tiles-local .tile").first.get_attribute("data-mp") == "trendyol", "Турция: Trendyol первым")

        # 8. Тема: системная → светлая → тёмная, запоминается
        page.click("#theme"); page.click("#theme")
        ok(page.evaluate("document.documentElement.dataset.theme") == "dark", "переключение на тёмную тему")
        page.reload(); page.wait_for_timeout(300)
        ok(page.evaluate("document.documentElement.dataset.theme") == "dark", "тема сохраняется")
        bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
        ok(bg == "rgb(7, 10, 18)", f"тёмный фон ({bg})")
        c.close()

        # 9. Вьетнам по IP при русском языке: Shopee/Lazada первыми
        c = ctx(b, country="VN", tz="Asia/Ho_Chi_Minh", viewport={"width": 1280, "height": 860}); page = watch(c.new_page())
        page.goto(base + "/ru/"); page.wait_for_timeout(700)
        loc = [e.get_attribute("data-mp") for e in page.query_selector_all("#tiles-local .tile")]
        ok(loc[:1] == ["shopee"], f"VN: площадки Вьетнама первыми ({loc})")
        c.close()

        # 10. Язык: корень открывает язык браузера при первом визите; выбор запоминается
        c = ctx(b, locale="de-DE", country="DE", tz="Europe/Berlin"); page = watch(c.new_page())
        page.goto(base + "/"); page.wait_for_url("**/de/"); ok(page.url.endswith("/de/"), f"автоязык: / → /de/ ({page.url})")
        ok(page.locator("#tiles-local .tile").first.get_attribute("data-mp") == "amazon", "DE: Amazon первым")
        page.click(".lang summary"); page.click("dialog.dl a[hreflang=en]"); page.wait_for_load_state()
        page.goto(base + "/"); page.wait_for_timeout(400)
        ok(page.url == base + "/", f"после ручного выбора английского автопереход не срабатывает ({page.url})")
        c.close()

        # 11. Арабский — справа налево; страница площадки — свой заголовок и требования
        c = ctx(b, locale="ar-AE", country="AE", tz="Asia/Dubai"); page = watch(c.new_page())
        page.goto(base + "/ar/noon/"); page.wait_for_timeout(500)
        ok(page.evaluate("document.documentElement.dir") == "rtl", "арабский: dir=rtl")
        ok(page.locator(".mp-spec li").count() >= 2 and "noon" in page.inner_text("h1"), "страница noon: требования текстом")
        ok(page.locator("#tiles-local .tile[data-mp=noon][aria-pressed=true]").count() == 1, "страница noon: noon выбран")
        sw = page.evaluate("document.documentElement.scrollWidth"); ok(sw <= 1280, f"RTL без горизонтальной прокрутки ({sw})")
        c.close()

        # 12. Телефон и разные ширины
        c = ctx(b, viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True); m = watch(c.new_page())
        m.goto(base + "/ru/"); m.wait_for_timeout(500)
        m.screenshot(path=os.path.join(OUT, "mobile-first-screen.png"))
        ok(m.locator(".dock-add").is_visible(), "телефон: кнопка «Выбрать файлы» внизу экрана сразу")
        m.set_input_files("#file", files(["wide.jpg", "ok34.jpg"])); m.wait_for_function("document.querySelectorAll('.q').length === 2")
        ok(m.locator("#dock").is_visible(), "телефон: панель действий внизу экрана")
        sw = m.evaluate("document.documentElement.scrollWidth"); ok(sw <= 390, f"телефон: без горизонтальной прокрутки ({sw})")
        m.screenshot(path=os.path.join(OUT, "mobile.png"), full_page=True)
        for vw in (360, 768, 1024, 1920):
            t = c.new_page(); t.set_viewport_size({"width": vw, "height": 900}); t.goto(base + "/ru/"); t.wait_for_timeout(250)
            sw = t.evaluate("document.documentElement.scrollWidth"); ok(sw <= vw, f"{vw}px: без горизонтальной прокрутки ({sw})"); t.close()
        c.close()
        ok(not errors, f"ошибок в консоли нет {errors[:3]}")
        b.close()
    print(f"сбоев: {len(fails)}"); sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
