"""Проверка доступности единиц экосистемы (ecosystem/units.json).

Проверяются все адреса со state = live, staging и external (planned и blocked — нет).
- live/external: каждый маршрут из поля smoke (по умолчанию "/") должен отвечать < 400;
- staging: то же, плюс страница обязана быть закрыта от поиска (noindex) — иначе недоделанный сайт попадёт в индекс.
Это проверка доступности, а не функций: функциональные проверки — в e2e-тестах (Playwright) на staging.
Сбой: код выхода 1 (GitHub пришлёт письмо); если заданы ALERT_CHAT_ID и TELEGRAM_BOT_TOKEN — сообщение владельцу
в личный чат. Только чтение страниц, никаких публикаций."""
import json, os, sys, time, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(ROOT))
CHECKED = ("live", "staging", "external")
STATES = ("planned", "staging", "live", "external", "blocked")


def fetch(url, tries=3):
    last = ""
    for i in range(tries):
        t = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "disserio-status/1.1"})
            with urllib.request.urlopen(req, timeout=20) as r:
                body = r.read(200_000).decode("utf-8", "replace")
                return r.status, body, f"{r.status} за {int((time.time() - t) * 1000)} мс"
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
            if e.code < 500: return e.code, "", last
        except Exception as e:
            last = type(e).__name__
        time.sleep(3 * (i + 1))
    return 0, "", last


def evaluate(unit, status, body):
    """Возвращает текст ошибки или '' — отдельно, чтобы покрыть тестами без сети."""
    if not status or status >= 400: return "не отвечает"
    if unit["state"] == "staging" and body and "noindex" not in body: return "staging открыт для поиска (нет noindex)"
    return ""


def targets(units):
    for u in units:
        if u.get("state") not in STATES: raise SystemExit(f"{u.get('host')}: неизвестный state {u.get('state')!r}")
        if u["state"] in CHECKED:
            for path in u.get("smoke", ["/"]):
                yield u, f"https://{u['host']}{path}"


def main():
    units = json.load(open(os.path.join(ROOT, "units.json"), encoding="utf-8"))
    bad = []
    for u, url in targets(units):
        status, body, info = fetch(url)
        err = evaluate(u, status, body)
        print(("OK  " if not err else "FAIL"), u["state"].ljust(8), url, info, err)
        if err: bad.append(f"{url} ({info}; {err})")
    print(f"проверено адресов: {sum(1 for _ in targets(units))}; со сбоем: {len(bad)}")
    chat, tok = os.getenv("ALERT_CHAT_ID", ""), os.getenv("TELEGRAM_BOT_TOKEN", "")
    if bad and chat and tok:
        try:
            import telegram
            telegram.send_message(chat, "Сбой проверки: " + ", ".join(bad[:10]))
        except Exception as e:
            print("оповещение не ушло:", type(e).__name__)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
