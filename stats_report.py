"""Ежедневный отчёт о посещаемости disserio.com → личный чат в Telegram.
Источник: Cloudflare GraphQL Analytics (запросы/просмотры/уникальные IP — включают поисковых роботов)
и, если включён Web Analytics, — реальные загрузки страниц (люди). Накопительные итоги хранятся в stats_state.json.
Нужны секреты: CF_ANALYTICS_TOKEN (Zone Analytics:Read, Zone:Read, Account Analytics:Read), TELEGRAM_BOT_TOKEN, CLOUDFLARE_ACCOUNT_ID."""
import os, json, datetime, urllib.request, urllib.parse

DOMAIN = "disserio.com"
STATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stats_state.json")
TOK = os.getenv("CF_ANALYTICS_TOKEN") or os.getenv("CLOUDFLARE_API_TOKEN")
BOT = os.getenv("TELEGRAM_BOT_TOKEN")
ACC = os.getenv("CLOUDFLARE_ACCOUNT_ID")


def http(url, data=None, headers=None):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None, headers=headers or {})
    if data is not None:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def cf(path, data=None):
    return http("https://api.cloudflare.com/client/v4" + path, data, {"Authorization": "Bearer " + TOK})


def tg(method, **kw):
    return http(f"https://api.telegram.org/bot{BOT}/{method}", kw)


def load():
    return json.load(open(STATE, encoding="utf-8")) if os.path.exists(STATE) else {"days": {}, "rum": {}, "chat": None}


def zone_id():
    z = cf("/zones?name=" + DOMAIN)["result"]
    if not z:
        raise SystemExit("зона не найдена: у токена нет Zone:Read или не тот аккаунт")
    return z[0]["id"]


def fetch_days(zid):
    since = (datetime.date.today() - datetime.timedelta(days=360)).isoformat()
    q = ('query{viewer{zones(filter:{zoneTag:"%s"}){httpRequests1dGroups(limit:400,orderBy:[date_ASC],filter:{date_geq:"%s"})'
         '{dimensions{date} sum{requests pageViews bytes} uniq{uniques}}}}}') % (zid, since)
    r = cf("/graphql", {"query": q})
    if r.get("errors"):
        raise SystemExit("GraphQL: " + json.dumps(r["errors"], ensure_ascii=False)[:300])
    return {g["dimensions"]["date"]: [g["sum"]["requests"], g["sum"]["pageViews"], g["uniq"]["uniques"]] for g in r["data"]["viewer"]["zones"][0]["httpRequests1dGroups"]}


# Headless-браузеры выполняют скрипты и попадают в Web Analytics как «визиты» (25.12.2026: 98 % цифры). Людьми их не считаем.
HUMAN = 'userAgentBrowser_neq:"ChromeHeadless"'
HOME = "VN"  # страна владельца: его собственные заходы и проверки показываем отдельно


def fetch_rum():
    """Люди из Web Analytics без headless-роботов (если включён); иначе пусто."""
    if not ACC:
        return {}
    since = (datetime.date.today() - datetime.timedelta(days=30)).isoformat()
    q = ('query{viewer{accounts(filter:{accountTag:"%s"}){rumPageloadEventsAdaptiveGroups(limit:100,filter:{date_geq:"%s",%s},orderBy:[date_ASC])'
         '{count sum{visits} dimensions{date}}}}}') % (ACC, since, HUMAN)
    try:
        r = cf("/graphql", {"query": q})
        g = r["data"]["viewer"]["accounts"][0]["rumPageloadEventsAdaptiveGroups"]
        return {x["dimensions"]["date"]: [x["sum"]["visits"], x["count"]] for x in g}
    except Exception:
        return {}


def fetch_top():
    """Топ страниц, источников и стран по реальным визитам за 7 дней (Web Analytics)."""
    if not ACC:
        return {}
    since = (datetime.date.today() - datetime.timedelta(days=7)).isoformat()
    out = {}
    for key, dim in (("Сайты", "requestHost"), ("Источники", "refererHost"), ("Страны", "countryName")):
        q = ('query{viewer{accounts(filter:{accountTag:"%s"}){rumPageloadEventsAdaptiveGroups(limit:40,filter:{date_geq:"%s",%s,countryName_neq:"%s"},orderBy:[sum_visits_DESC])'
             '{sum{visits} dimensions{%s}}}}}') % (ACC, since, HUMAN, HOME, dim)
        try:
            g = cf("/graphql", {"query": q})["data"]["viewer"]["accounts"][0]["rumPageloadEventsAdaptiveGroups"]
            out[key] = [(x["dimensions"][dim] or "прямой заход", x["sum"]["visits"]) for x in g if x["sum"]["visits"]][:8]
        except Exception:
            pass
    return out


def find_chat(st):
    if st.get("chat"):
        return st["chat"]
    for u in reversed(tg("getUpdates", limit=100).get("result", [])):
        m = u.get("message") or {}
        if m.get("chat", {}).get("type") == "private":
            st["chat"] = m["chat"]["id"]
            return st["chat"]
    return None


def n(x):
    return f"{x:,}".replace(",", " ")


def main():
    st = load()
    zid = zone_id()
    st["days"].update(fetch_days(zid))
    rum = fetch_rum()
    st["rum"].update(rum)
    d = st["days"]
    today = datetime.date.today()
    yd = (today - datetime.timedelta(days=1)).isoformat()
    week = [(today - datetime.timedelta(days=i)).isoformat() for i in range(1, 8)]
    tot_req = sum(v[0] for v in d.values()); tot_pv = sum(v[1] for v in d.values())
    first = min(d) if d else "—"
    y = d.get(yd, [0, 0, 0])
    w_req = sum(d.get(x, [0, 0, 0])[0] for x in week); w_pv = sum(d.get(x, [0, 0, 0])[1] for x in week)
    lines = [f"📊 disserio.com — отчёт за {yd}", "",
             f"Вчера: {n(y[0])} запросов · {n(y[1])} просмотров страниц · {n(y[2])} уник. IP",
             f"За 7 дней: {n(w_req)} запросов · {n(w_pv)} просмотров",
             f"За всё время (с {first}): {n(tot_req)} запросов · {n(tot_pv)} просмотров страниц", ""]
    if st["rum"]:
        ry = st["rum"].get(yd, [0, 0])
        lines += [f"👤 Люди, без роботов: вчера {n(ry[0])} визитов, {n(ry[1])} загрузок;",
                  f"за {len(st['rum'])} дн.: {n(sum(v[0] for v in st['rum'].values()))} визитов"]
    else:
        lines += ["👤 Реальных посетителей отдельно не видно: включите Web Analytics для disserio.com в Cloudflare."]
    for k, rows in fetch_top().items():
        lines += ["", f"{k} (визиты людей без Вьетнама, 7 дн.):"] + [f"• {a}: {n(c)}" for a, c in rows]
    lines += ["", "ℹ️ Запросы, просмотры и IP сверху — это почти целиком роботы. Смотрите на строку «Люди»: реклама платит только за них."]
    if not st.get("full_sent") or os.getenv("FULL"):
        lines += ["", "По дням (запросы · просмотры · уник. IP):"] + [f"{k}: {n(v[0])} · {n(v[1])} · {n(v[2])}" for k, v in sorted(d.items()) if v[0]]
        st["full_sent"] = True
    chat = find_chat(st)
    json.dump(st, open(STATE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if not chat:
        print("[stats] нет личного чата: откройте бота @disserio_poster_bot и нажмите Start")
        return
    txt = "\n".join(lines)
    for i in range(0, len(txt), 3900):  # лимит Telegram 4096 знаков
        tg("sendMessage", chat_id=chat, text=txt[i:i + 3900])
    print("[stats] отчёт отправлен")


if __name__ == "__main__":
    main()
