"""Проверка живого сайта сразу после деплоя (только чтение). Код 1 при сбое — workflow помечается красным.
Проверяет: страницы главных разделов отвечают 200, заголовки безопасности есть. SITE_ORIGIN по умолчанию https://disserio.com."""
import os, sys, time, urllib.request, urllib.error

ORIGIN = os.getenv("SITE_ORIGIN", "https://disserio.com")
PAGES = ["/", "/uslugi/", "/3d/", "/servisy/", "/en/", "/kk/", "/blog/", "/goroda/", "/raboty/", "/vuzy/", "/temy/", "/baza-tem/", "/predmety/", "/kak-napisat/", "/sitemap.xml", "/robots.txt"]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None


OPENER = urllib.request.build_opener(NoRedirect)


def get(path):
    for i in range(4):
        try:
            r = OPENER.open(urllib.request.Request(ORIGIN + path, headers={"User-Agent": "disserio-smoke/1.0"}), timeout=20)
            return r.status, r.headers
        except urllib.error.HTTPError as e:
            if e.code < 500: return e.code, e.headers
        except Exception:
            pass
        time.sleep(5 * (i + 1))
    return 0, {}


def main():
    errs = []
    for p in PAGES:
        st, h = get(p)
        if st != 200: errs.append(f"{p}: {st}")
        elif p.endswith("/") and h.get("x-content-type-options") != "nosniff": errs.append(f"{p}: нет заголовков безопасности")
    for e in errs: print("FAIL", e)
    print(f"проверено: {len(PAGES)} страниц; сбоев: {len(errs)}")
    sys.exit(1 if errs else 0)


if __name__ == "__main__":
    main()
