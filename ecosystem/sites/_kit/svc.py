"""Общая структура сайтов направлений услуг: главная (RU/KK/EN), каталог, страницы услуг (из ecosystem/services/<uid>.json),
форма брифа → Supabase. Визуальный язык и первый экран у каждого сайта свои (cfg["hero"], свой site.css, свой JS).
Страницы услуг пока только на русском: тексты услуг написаны на русском, переводы — отдельной задачей."""
import json, os
import kit

E = kit.E
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # ecosystem/
LANGS = ["ru", "en", "kk"]

L = {
  "ru": dict(services="Услуги", process="Как работаем", principles="Принципы", faq="Вопросы", brief="Бриф", brief_h="Расскажите о задаче", brief_p="Опишите задачу и приложите материалы — ответим с вопросами и оценкой срока и стоимости. Первый ответ ни к чему не обязывает.",
             price_h="Стоимость", price_p="Цену называем после оценки: она зависит от объёма, сроков и исходных материалов. Мы не публикуем «от 1000» ради клика.", more="Подробнее",
             s_for="Кому подходит", s_need="Что нужно от вас", s_result="Что получите", s_steps="Как идёт работа", s_limits="Чего мы не делаем", s_faq="Вопросы", s_order="Обсудить задачу", s_related="Ещё в этом направлении", s_all="Все услуги", s_ph="Что нужно сделать, объём, сроки, ссылки на материалы",
             only_ru="Описание услуги пока доступно на русском.", catalog_all="Все", main="Главный сайт"),
  "en": dict(services="Services", process="How we work", principles="Principles", faq="Questions", brief="Brief", brief_h="Tell us about the task", brief_p="Describe the task and attach materials — we'll reply with questions and an estimate of time and cost. The first reply commits you to nothing.",
             price_h="Pricing", price_p="We quote after reviewing the task: price depends on scope, deadline and source materials. We don't publish teaser prices.", more="Details",
             s_for="Who it's for", s_need="What we need", s_result="What you get", s_steps="How it goes", s_limits="What we don't do", s_faq="Questions", s_order="Discuss the task", s_related="More in this area", s_all="All services", s_ph="What needs doing, scope, deadline, links to materials",
             only_ru="Service details are in Russian for now.", catalog_all="All", main="Main site"),
  "kk": dict(services="Қызметтер", process="Қалай жұмыс істейміз", principles="Қағидаттар", faq="Сұрақтар", brief="Бриф", brief_h="Тапсырма туралы айтыңыз", brief_p="Тапсырманы сипаттап, материалдарды тіркеңіз — сұрақтармен және мерзім мен құн бағасымен жауап береміз. Алғашқы жауап ешнәрсеге міндеттемейді.",
             price_h="Құны", price_p="Бағаны тапсырманы бағалағаннан кейін айтамыз: ол көлемге, мерзімге және бастапқы материалдарға байланысты.", more="Толығырақ",
             s_for="Кімге лайық", s_need="Сізден не керек", s_result="Не аласыз", s_steps="Жұмыс қалай жүреді", s_limits="Не істемейміз", s_faq="Сұрақтар", s_order="Тапсырманы талқылау", s_related="Осы бағыттағы тағы", s_all="Барлық қызметтер", s_ph="Не істеу керек, көлемі, мерзімі, материалдарға сілтемелер",
             only_ru="Қызмет сипаттамасы әзірге орыс тілінде.", catalog_all="Барлығы", main="Басты сайт"),
}


def load(uid):
    return json.load(open(os.path.join(ROOT, "services", f"{uid}.json"), encoding="utf-8"))


def records_for(uid, u):
    pages = u.get("pages", {})
    out = {kit.url(l, ""): (u.get("home") if l == "ru" else pages.get(l)) for l in LANGS}
    for x in load(uid): out["/" + x["slug"] + "/"] = pages.get(x["slug"])
    return out


def ul(items):
    return "<ul>" + "".join(f"<li>{E(i)}</li>" for i in items) + "</ul>"


def service_page(cfg, x, svcs):
    s, l = cfg["S"]["ru"], L["ru"]
    faq = "".join(f"<details><summary>{E(f['q'])}</summary><p>{E(f['a'])}</p></details>" for f in x.get("faq", []))
    steps = "".join(f"<li><span>{E(t)}</span></li>" for t in x["steps"])
    rel = "".join(f'<li><a href="/{y["slug"]}/">{E(y["service"])}</a></li>' for y in svcs if y["slug"] != x["slug"])
    return f"""<nav class="v-crumbs" aria-label="breadcrumbs"><a href="/">{E(s['name'])}</a><span aria-hidden="true">/</span><a href="/#services">{E(l['services'])}</a></nav>
<section class="v-shero"><h1>{E(x['service'])}</h1><p class="v-lead">{E(x['lead'])}</p><a class="v-cta" href="#brief">{E(l['s_order'])}</a></section>
<section class="v-sgrid"><div class="v-box v-for"><h2>{E(l['s_for'])}</h2>{ul(x['for'])}</div><div class="v-box v-need"><h2>{E(l['s_need'])}</h2>{ul(x['need'])}</div><div class="v-box v-res"><h2>{E(l['s_result'])}</h2>{ul(x['result'])}</div></section>
<section class="v-steps"><h2>{E(l['s_steps'])}</h2><ol>{steps}</ol></section>
<section class="v-limits"><h2>{E(l['s_limits'])}</h2>{ul(x['limits'])}<p class="v-price"><b>{E(l['price_h'])}.</b> {E(l['price_p'])}</p></section>
{f'<section class="v-faq"><h2>{E(l["s_faq"])}</h2>{faq}</section>' if faq else ''}
<section class="v-brief" id="brief"><div><h2>{E(l['brief_h'])}</h2><p>{E(l['brief_p'])}</p></div><div>{kit.lead_form("ru", cfg['uid'] + ":" + x['slug'], fields=("name", "contact", "message", "deadline"), placeholder=l['s_ph'])}</div></section>
{f'<section class="v-rel"><h2>{E(l["s_related"])}</h2><ul>{rel}</ul></section>' if rel else ''}"""


def home(cfg, lang, svcs):
    s, l = cfg["S"][lang], L[lang]
    names = cfg.get("svc_names", {}).get(lang, {})
    cards = "".join(f'<li class="v-svc" data-tags="{E(" ".join(cfg.get("tags", {}).get(x["slug"], [])))}"><a href="/{x["slug"]}/"><b>{E(names.get(x["slug"], (x["service"], ""))[0] if lang != "ru" else x["service"])}</b><span>{E(names.get(x["slug"], ("", x["lead"]))[1] if lang != "ru" else x["lead"])}</span><i>{E(l["more"])} →</i></a></li>' for x in svcs)
    filt = ""
    if cfg.get("filters"):  # фильтр каталога по тегам услуг
        fl = cfg["filters"][lang]
        filt = '<div class="v-filter" role="group">' + f'<button type="button" data-f="" aria-pressed="true">{E(l["catalog_all"])}</button>' + "".join(f'<button type="button" data-f="{k}" aria-pressed="false">{E(t)}</button>' for k, t in fl) + "</div>"
    proc = "".join(f"<li><b>{E(a)}</b><span>{E(b)}</span></li>" for a, b in s["process"])
    prin = "".join(f"<li>{E(p)}</li>" for p in s["principles"])
    faq = "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in s["faq"])
    note = "" if lang == "ru" else f'<p class="v-note">{E(l["only_ru"])}</p>'
    return f"""{cfg['hero'](lang, s)}
<section class="v-cat" id="services"><div class="v-cat-h"><h2>{E(s.get('cat_h', l['services']))}</h2>{filt}</div><ul class="v-svcs">{cards}</ul>{note}</section>
{cfg.get('extra', lambda lang, s: '')(lang, s)}
<section class="v-proc" id="process"><h2>{E(l['process'])}</h2><ol>{proc}</ol></section>
<section class="v-two"><div><h2>{E(l['principles'])}</h2><ul class="v-prin">{prin}</ul><p class="v-price"><b>{E(l['price_h'])}.</b> {E(l['price_p'])}</p></div><div class="v-faq" id="faq"><h2>{E(l['faq'])}</h2>{faq}</div></section>
<section class="v-brief" id="brief"><div><h2>{E(l['brief_h'])}</h2><p>{E(l['brief_p'])}</p></div><div>{kit.lead_form(lang, cfg['uid'], fields=("name", "contact", "message", "deadline"), placeholder=s.get('form_ph', l['s_ph']))}</div></section>"""


def build(cfg, d, u, page_indexable):
    uid = cfg["uid"]; svcs = load(uid)
    font_css, files = kit.fonts(cfg["fonts"])
    base = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "svc.css"), encoding="utf-8").read()
    ahash = kit.copy_assets(cfg["here"], d, files, font_css + "\n" + base)
    site = {"uid": uid, "name": {l: cfg["S"][l]["name"] for l in LANGS}, "light": cfg["light"], "dark": cfg["dark"], "preload": cfg.get("preload", []), "sb_key": kit.sb_key(), "default_theme": cfg.get("default_theme", "auto")}
    rec = records_for(uid, u); out = {}
    own_js = os.path.join(cfg["here"], "assets", "site.js")
    common = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "svc.js"), encoding="utf-8").read()
    open(os.path.join(d, "assets", "site.js"), "w", encoding="utf-8").write(common + "\n" + (open(own_js, encoding="utf-8").read() if os.path.exists(own_js) else ""))
    js = f'<script src="/assets/site.js?v={ahash}" defer></script>'
    for lang in LANGS:
        s, l = cfg["S"][lang], L[lang]
        nav = [(kit.url(lang, "") + "#services", l["services"]), (kit.url(lang, "") + "#process", l["process"]), (kit.url(lang, "") + "#faq", l["faq"]), (kit.url(lang, "") + "#brief", l["brief"])]
        rel = kit.url(lang, ""); ok = page_indexable(u, rec.get(rel))
        ld = [{"@context": "https://schema.org", "@type": "ProfessionalService", "name": f"DISSERIO — {s['name']}", "url": f"https://{kit.host(uid)}{rel}", "inLanguage": lang, "description": s["d_home"], "areaServed": ["KZ", "RU", "UZ", "KG"]},
              {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]}]
        site["scripts_html"] = f'<script>window.__V={json.dumps({"lang": lang, "s": s.get("js", {})}, ensure_ascii=False)}</script>' + js
        html = kit.doc(site=site, lang=lang, path="", title=s["t_home"], desc=s["d_home"], body=(cfg["home"](lang, svcs) if cfg.get("home") else home(cfg, lang, svcs)), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class=f"svc {uid}")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html); out[rel] = ok
    s, l = cfg["S"]["ru"], L["ru"]
    nav = [("/#services", l["services"]), ("/#process", l["process"]), ("/#faq", l["faq"]), ("#brief", l["brief"])]
    for x in svcs:
        rel = "/" + x["slug"] + "/"; ok = page_indexable(u, rec.get(rel))
        ld = [{"@context": "https://schema.org", "@type": "Service", "name": x["service"], "description": x["lead"], "provider": {"@type": "Organization", "name": "DISSERIO", "url": "https://disserio.com/"}, "url": f"https://{kit.host(uid)}{rel}"},
              {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": s["name"], "item": f"https://{kit.host(uid)}/"}, {"@type": "ListItem", "position": 2, "name": x["service"], "item": f"https://{kit.host(uid)}{rel}"}]}]
        if x.get("faq"): ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in x["faq"]]})
        site["scripts_html"] = f'<script>window.__V={json.dumps({"lang": "ru", "s": s.get("js", {})}, ensure_ascii=False)}</script>' + js
        html = kit.doc(site=site, lang="ru", path=x["slug"], title=f'{x["service"]} | DISSERIO {s["name"]}', desc=x["lead"][:300], body=service_page(cfg, x, svcs), robots="index,follow" if ok else "noindex,nofollow",
                       langs=["ru"], ahash=ahash, nav=nav, ld=ld, body_class=f"svc {uid} svc-page")
        dd = os.path.join(d, x["slug"]); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html); out[rel] = ok
    kit.write_404(d, site, ahash)
    return out
