"""Еженедельный отчёт о посещениях ikikoma.com → личный чат владельца в Telegram (бот @disserio_poster_bot).
Цифры считает сам сайт: живые люди без роботов, облачных серверов и заходов владельца (/api/visits, ключ выводится из CLOUDFLARE_API_TOKEN).
Нужны секреты: CLOUDFLARE_API_TOKEN, TELEGRAM_BOT_TOKEN. Чат берём из stats_state.json, его заполняет stats_report.py."""
import datetime, hashlib, json, os, urllib.request

import stats_report as s

URL = "https://ikikoma.com/api/visits"
SRC = {"direct": "прямой заход", "site": "сам сайт", "google": "Google", "yandex": "Яндекс", "bing": "Bing", "youtube": "YouTube", "tiktok": "TikTok",
       "instagram": "Instagram", "facebook": "Facebook", "threads": "Threads", "telegram": "Telegram", "vk": "ВКонтакте", "ai": "ИИ-помощники"}
CC = dict(RU="Россия", KZ="Казахстан", UA="Украина", BY="Беларусь", US="США", VN="Вьетнам", TH="Таиланд", JP="Япония", KR="Южная Корея", CN="Китай", TW="Тайвань",
          HK="Гонконг", ID="Индонезия", MY="Малайзия", PH="Филиппины", SG="Сингапур", IN="Индия", BR="Бразилия", MX="Мексика", AR="Аргентина", PE="Перу", CL="Чили",
          CO="Колумбия", ES="Испания", PT="Португалия", FR="Франция", DE="Германия", IT="Италия", PL="Польша", GB="Великобритания", CA="Канада", AU="Австралия",
          TR="Турция", UZ="Узбекистан", KG="Киргизия", AZ="Азербайджан", GE="Грузия", AM="Армения", CZ="Чехия", NL="Нидерланды", SA="Саудовская Аравия", AE="ОАЭ", IR="Иран", XX="не определена")
WD = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"]


def key():
    return hashlib.sha256(("lab:" + os.environ["CLOUDFLARE_API_TOKEN"]).encode()).hexdigest()


def fetch():
    return s.http(URL, headers={"x-lab": key(), "User-Agent": "ikikoma-report"})


def date(d):
    return datetime.date(1970, 1, 1) + datetime.timedelta(days=d)


def change(a, b):
    """Рост к прошлой неделе. Без прошлой недели сравнивать не с чем."""
    if not b:
        return ""
    p = round((a - b) * 100 / b)
    return f" ({'+' if p > 0 else ''}{p} % к прошлой неделе)"


def text(v):
    a, e, n = v["from"], v["to"], s.n
    cur, old = range(a, e), range(a - 7, a)
    tot = lambda k, r: sum(v[k].get(str(d), 0) for d in r)
    first = v.get("first")
    full = first is not None and first < a  # прошлая неделя посчитана целиком, если счёт шёл до её начала
    cmp = (lambda x, y: change(x, y)) if first is not None and first <= a - 7 else (lambda x, y: "")
    L = [f"📈 ikikoma.com: неделя {date(a):%d.%m} – {date(e - 1):%d.%m}", "", "Живые люди, без роботов и без ваших заходов:",
         f"👤 Посетителей: {n(v['week'])}{cmp(v['week'], v['prev'])}",
         f"🚪 Визитов: {n(tot('v', cur))}{cmp(tot('v', cur), tot('v', old))}",
         f"📄 Просмотров страниц: {n(tot('pv', cur))}{cmp(tot('pv', cur), tot('pv', old))}"]
    if not full:
        t = str(e)
        L += ["", f"Точный счёт начался {date(first):%d.%m.%Y}, поэтому неделя неполная." if first is not None else "Точный счёт только что включён, людей ещё не было.",
              f"Сегодня на эту минуту: посетителей {n(v['u'].get(t, 0))}, визитов {n(v['v'].get(t, 0))}, просмотров {n(v['pv'].get(t, 0))}."]
    L += ["", "По дням (люди · просмотры):"] + [f"{WD[date(d).weekday()]} {date(d):%d.%m}: {n(v['u'].get(str(d), 0))} · {n(v['pv'].get(str(d), 0))}" for d in cur if first is not None and d >= first]
    if L[-1].startswith("По дням"):
        L = L[:-2]
    for title, k, name in (("🌍 Страны", "c", lambda x: CC.get(x, x)), ("🔗 Откуда пришли", "r", lambda x: SRC.get(x, x)), ("⭐ Что открывали", "p", str),
                           ("📱 Устройства", "m", lambda x: {"phone": "телефон", "desk": "компьютер"}.get(x, x)), ("🗣 Языки сайта", "l", str)):
        if v[k]:
            L += ["", title + ":"] + [f"• {name(x['s'])}: {n(x['n'])}" for x in v[k]]
    L += ["", f"📖 Начато глав: {n(v['reads'])}", f"🆕 Регистраций: {n(v['users'])}", f"💬 Сообщений и отзывов: {n(v['posts'])}", f"💳 Оплат: {n(v['paid'])}"]
    if tot("own", cur):
        L += ["", f"Ваши собственные просмотры ({n(tot('own', cur))}) в счёт не вошли."]
    return "\n".join(L)


def main():
    chat = s.load().get("chat")
    if not chat:
        raise SystemExit("нет личного чата: откройте бота @disserio_poster_bot и нажмите Start")
    s.tg("sendMessage", chat_id=chat, text=text(fetch())[:4000], disable_web_page_preview=True)
    print("[ikikoma] отчёт отправлен")


if __name__ == "__main__":
    main()
