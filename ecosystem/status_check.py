"""Проверка доступности единиц экосистемы (ecosystem/units.json). Проверяются только state=live и external.
Сбой: код выхода 1 (GitHub пришлёт письмо); если задан ALERT_CHAT_ID и TELEGRAM_BOT_TOKEN, ещё и сообщение владельцу в личный чат
(не в публичный канал). Только чтение страниц, никаких публикаций."""
import json, os, sys, time, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(ROOT))

def check(host, tries=3):
    last = ""
    for i in range(tries):
        t = time.time()
        try:
            req = urllib.request.Request(f"https://{host}/", headers={"User-Agent": "disserio-status/1.0"})
            with urllib.request.urlopen(req, timeout=20) as r:
                return r.status < 400, f"{r.status} за {int((time.time()-t)*1000)} мс"
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
        except Exception as e:
            last = type(e).__name__
        time.sleep(3 * (i + 1))
    return False, last

def main():
    units = json.load(open(os.path.join(ROOT, "units.json"), encoding="utf-8"))
    rows = []
    for u in units:
        if u["state"] in ("live", "external"):
            ok, info = check(u["host"])
            rows.append((u, ok, info))
            print(("OK  " if ok else "FAIL"), u["host"], info)
    bad = [r for r in rows if not r[1]]
    chat, tok = os.getenv("ALERT_CHAT_ID", ""), os.getenv("TELEGRAM_BOT_TOKEN", "")
    if bad and chat and tok:
        try:
            import telegram
            telegram.send_message(chat, "Не отвечает: " + ", ".join(f"{u['host']} ({i})" for u, _, i in bad))
        except Exception as e:
            print("оповещение не ушло:", type(e).__name__)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
