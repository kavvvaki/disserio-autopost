"""shop.disserio.com — «ценник и чек»: юнит-экономика с чеками по площадкам, наценка и прайс, карточка товара, конвертер фидов.
Ставки площадок не зашиты — их вводит продавец. Прежние адреса /profit/ и /product-card/ сохранены, добавлен /feed/."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_shop import S, MARKETS  # noqa: E402

E = kit.E
UID = "shop"
LANGS = ["ru", "en", "kk"]
PAGES = ["", "profit", "product-card", "feed"]
OWN_PAGES = True
FONTS = [("Geologica", "geologica"), ("IBM Plex Mono", "ibm-plex-mono")]
LIGHT = {"bg": "#fffdf7", "fg": "#1c1a17", "accent": "#0f766e", "link": "#0f766e", "onacc": "#ffffff"}
DARK = {"bg": "#131210", "fg": "#efece4", "accent": "#2dd4bf", "link": "#5eead4", "onacc": "#131210"}
PR = {"ru": dict(p_t="Калькулятор наценки и маржи, прайс-лист из себестоимости | DISSERIO", p_d="Переведите наценку в маржу и обратно, посчитайте цену из себестоимости и получите прайс-лист для списка товаров с округлением до …90 или …99.",
                 p_h1="Наценка, маржа и прайс", p_lead="Наценка считается от себестоимости, маржа — от цены. Здесь можно перевести одно в другое и пересчитать целый список товаров.",
                 p_cost="Себестоимость", p_mode="Задать", p_markup="Наценка, %", p_margin="Маржа, %", p_price="Цена", p_round="Округление", r_none="без округления", r_90="до …90", r_99="до …99", r_10="до десятков",
                 p_list="Список: «название; себестоимость» в строке", p_out="Прайс-лист", p_copy="Копировать", p_csv="Скачать .csv", p_name="Товар", p_profit="Прибыль"),
      "en": dict(p_t="Markup and margin calculator, price list from cost | DISSERIO", p_d="Convert markup to margin and back, price from cost, and build a price list for many products with .90 or .99 rounding.",
                 p_h1="Markup, margin & price list", p_lead="Markup is based on cost, margin on price. Convert one into the other and reprice a whole list of products.",
                 p_cost="Cost", p_mode="Set", p_markup="Markup, %", p_margin="Margin, %", p_price="Price", p_round="Rounding", r_none="no rounding", r_90="to …90", r_99="to …99", r_10="to tens",
                 p_list="List: “name; cost” per line", p_out="Price list", p_copy="Copy", p_csv="Download .csv", p_name="Product", p_profit="Profit"),
      "kk": dict(p_t="Үстеме баға мен маржа калькуляторы, өзіндік құннан баға тізімі | DISSERIO", p_d="Үстеме бағаны маржаға және кері аударыңыз, өзіндік құннан бағаны есептеп, …90 немесе …99 дейін дөңгелектеумен баға тізімін алыңыз.",
                 p_h1="Үстеме баға, маржа және баға тізімі", p_lead="Үстеме баға өзіндік құннан, маржа бағадан есептеледі. Біреуін екіншісіне аударып, бүкіл тізімді қайта есептеуге болады.",
                 p_cost="Өзіндік құн", p_mode="Беру", p_markup="Үстеме баға, %", p_margin="Маржа, %", p_price="Баға", p_round="Дөңгелектеу", r_none="дөңгелектеусіз", r_90="…90 дейін", r_99="…99 дейін", r_10="ондыққа дейін",
                 p_list="Тізім: әр жолға «атауы; өзіндік құн»", p_out="Баға тізімі", p_copy="Көшіру", p_csv=".csv жүктеу", p_name="Тауар", p_profit="Пайда")}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_calc"]), ("profit", PR[lang]["p_h1"].split(",")[0]), ("product-card", s["nav_card"]), ("feed", s["nav_feed"])]
    return '<nav class="h-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def num(s, k, idv, val="", unit="", step="any"):
    return f'<label class="h-f"><span>{E(s[k])}</span><span class="h-in"><input id="{idv}" type="number" inputmode="decimal" step="{step}" min="0" value="{val}"><i class="u">{E(unit)}</i></span></label>'


def calc(s, lang):
    tax = "".join(f'<option value="{k}">{E(s["tx_" + k])}</option>' for k in ("revenue", "profit", "none"))
    return f"""<section class="h-hero"><h1>{E(s['h1'])}</h1><p class="h-lead">{E(s['lead'])}</p></section>
<section class="h-calc" data-page="calc">
<div class="h-form">
<fieldset class="h-g"><legend>{E(s['g_price'])}</legend><div class="h-grid">
<label class="h-f"><span>{E(s['country'])}</span><select id="h-country"></select></label><label class="h-f"><span>{E(s['currency'])}</span><select id="h-cur"><option>KZT</option><option>RUB</option><option>UZS</option><option>USD</option><option>EUR</option><option>GBP</option><option>TRY</option><option>VND</option><option>CNY</option><option>INR</option></select></label>
{num(s,'f_price','f-price',12990,'cur')}{num(s,'f_cost','f-cost',4200,'cur')}{num(s,'f_pack','f-pack',150,'cur')}{num(s,'f_inbound','f-inbound',200,'cur')}</div></fieldset>
<fieldset class="h-g"><legend>{E(s['g_mp'])}</legend><div class="h-mkts" id="h-mkts" role="tablist"></div><div class="h-grid">
{num(s,'f_commission','f-commission',12,'%')}{num(s,'f_acquiring','f-acquiring',0,'%')}{num(s,'f_logistics','f-logistics',900,'cur')}{num(s,'f_storage','f-storage',0,'cur')}</div></fieldset>
<fieldset class="h-g"><legend>{E(s['g_more'])}</legend><div class="h-grid">
{num(s,'f_ads','f-ads',5,'%')}{num(s,'f_returns','f-returns',5,'%')}{num(s,'f_returnCost','f-returnCost',500,'cur')}{num(s,'f_vat','f-vat',0,'%')}
<label class="h-f"><span>{E(s['f_tax'])}</span><select id="f-taxmode">{tax}</select></label>{num(s,'f_taxrate','f-taxrate',3,'%')}{num(s,'target','f-target',20,'%')}</div></fieldset>
</div>
<div class="h-receipts" id="h-receipts" aria-live="polite"></div>
<a class="h-mini" id="h-mini" href="#h-receipts"></a>
</section><p class="h-note">{E(s['note'])}</p>"""


def profit(s, lang):
    p = PR[lang]
    rnd = "".join(f'<option value="{k}">{E(p["r_" + k])}</option>' for k in ("none", "90", "99", "10"))
    return f"""<section class="h-hero h-hero-s"><h1>{E(p['p_h1'])}</h1><p class="h-lead">{E(p['p_lead'])}</p></section>
<section class="h-pr" data-page="profit"><div class="h-tag" id="p-tag">
<label class="h-f"><span>{E(p['p_cost'])}</span><span class="h-in"><input id="p-cost" type="number" inputmode="decimal" step="any" min="0" value="1000"></span></label>
<div class="h-seg" role="radiogroup" aria-label="{E(p['p_mode'])}"><button type="button" data-m="markup" aria-checked="true">{E(p['p_markup'])}</button><button type="button" data-m="margin" aria-checked="false">{E(p['p_margin'])}</button><button type="button" data-m="price" aria-checked="false">{E(p['p_price'])}</button></div>
<label class="h-f"><span id="p-vlabel">{E(p['p_markup'])}</span><span class="h-in"><input id="p-val" type="number" inputmode="decimal" step="any" min="0" value="50"></span></label>
<label class="h-f"><span>{E(p['p_round'])}</span><select id="p-round">{rnd}</select></label>
<dl class="h-big" id="p-res"></dl></div>
<div class="h-list"><label class="h-f"><span>{E(p['p_list'])}</span><textarea id="p-list" rows="7">Футболка; 2400
Худи; 6100
Кепка; 1350</textarea></label><div class="h-codeh"><b>{E(p['p_out'])}</b><span><button type="button" class="h-ghost" id="p-copy">{E(p['p_copy'])}</button><button type="button" class="h-ghost" id="p-csv">{E(p['p_csv'])}</button></span></div>
<table class="h-table" id="p-table"><thead><tr><th>{E(p['p_name'])}</th><th>{E(p['p_cost'])}</th><th>{E(p['p_price'])}</th><th>{E(p['p_profit'])}</th></tr></thead><tbody></tbody></table></div></section>"""


def card(s, lang):
    t = lambda k, idv, v="": f'<label class="h-f"><span>{E(s[k])}</span><input id="{idv}" value="{E(v)}"></label>'
    ex = {"ru": ("Кроссовки", "Nord", "Run 2", "беговые с амортизацией", "42", "чёрные", "Лёгкие: 240 г на пару\nДышащий сетчатый верх\nПодошва не скользит на мокром асфальте", "Материал верха: текстиль\nПодошва: EVA, резина\nВес пары: 480 г", "Для бега по городу и тренировок в зале."),
          "en": ("Running shoes", "Nord", "Run 2", "cushioned", "US 9", "black", "Light: 240 g per shoe\nBreathable mesh upper\nGrippy on wet pavement", "Upper: textile\nSole: EVA, rubber\nPair weight: 480 g", "For city running and gym workouts."),
          "kk": ("Кроссовкалар", "Nord", "Run 2", "амортизациялы жүгіруге арналған", "42", "қара", "Жеңіл: бір жұбы 480 г\nАуа өткізетін тор беті\nДымқыл асфальтта тайғанамайды", "Беті: тоқыма\nТабаны: EVA, резеңке\nЖұп салмағы: 480 г", "Қалада жүгіру және залда жаттығу үшін.")}[lang]
    return f"""<section class="h-hero h-hero-s"><h1>{E(s['c_h1'])}</h1><p class="h-lead">{E(s['c_lead'])}</p></section>
<section class="h-card" data-page="card"><div class="h-form h-grid">{t('cf_type','c-type',ex[0])}{t('cf_brand','c-brand',ex[1])}{t('cf_model','c-model',ex[2])}{t('cf_feature','c-feature',ex[3])}{t('cf_size','c-size',ex[4])}{t('cf_color','c-color',ex[5])}
<label class="h-f"><span>{E(s['cf_limit'])}</span><input id="c-limit" type="number" min="20" max="300" value="60"></label>
<label class="h-f wide"><span>{E(s['cf_benefits'])}</span><textarea id="c-ben" rows="4">{E(ex[6])}</textarea></label><label class="h-f wide"><span>{E(s['cf_specs'])}</span><textarea id="c-specs" rows="4">{E(ex[7])}</textarea></label><label class="h-f wide"><span>{E(s['cf_use'])}</span><textarea id="c-use" rows="2">{E(ex[8])}</textarea></label></div>
<div class="h-tagout"><div class="h-label"><small id="c-tlen"></small><h2 id="c-title"></h2></div>
<div class="h-codeh"><b>{E(s['cr_desc'])}</b><button type="button" class="h-ghost" data-copy="c-desc">{E(s['copy'] if 'copy' in s else 'Copy')}</button></div><pre class="h-pre" id="c-desc"></pre>
<div class="h-codeh"><b>{E(s['cr_specs'])}</b></div><table class="h-table" id="c-spec"><tbody></tbody></table>
<div class="h-codeh"><b>{E(s['ck_h'])}</b></div><ul class="h-checks" id="c-check"></ul></div></section>"""


def feed(s, lang):
    fm = "".join(f'<button type="button" data-f="{k}" aria-checked="{"true" if k == "google" else "false"}">{E(s["fm_" + k])}</button>' for k in ("google", "yml", "meta"))
    sample = "артикул;название;цена;ссылка;фото;бренд;наличие;штрихкод;категория\nK-100;Чайник электрический 1,7 л;12990;https://shop.example/k-100;https://shop.example/img/k-100.jpg;Nord;да;4600000000017;Кухня\nK-101;Тостер на 2 ломтика;8990;https://shop.example/k-101;https://shop.example/img/k-101.jpg;Nord;нет;;Кухня"
    return f"""<section class="h-hero h-hero-s"><h1>{E(s['f_h1'])}</h1><p class="h-lead">{E(s['f_lead'])}</p></section>
<section class="h-feed" data-page="feed"><div class="h-form">
<label class="h-drop" id="f-drop"><input type="file" id="f-file" accept=".csv,text/csv,text/plain"><b>{E(s['ff_drop'])}</b><span id="f-name"></span></label>
<label class="h-f"><span>{E(s['ff_paste'])}</span><textarea id="f-csv" rows="6" spellcheck="false">{E(sample)}</textarea></label>
<div class="h-grid"><label class="h-f"><span>{E(s['ff_shop'])}</span><input id="f-shop" value="Shop"></label><label class="h-f"><span>{E(s['ff_url'])}</span><input id="f-url" value="https://shop.example"></label>
<label class="h-f"><span>{E(s['ff_cur'])}</span><select id="f-cur"><option>KZT</option><option>RUB</option><option>UZS</option><option>USD</option><option>EUR</option></select></label></div>
<p class="h-hint">{E(s['ff_cols'])}</p></div>
<div class="h-feedout"><div class="h-seg" role="radiogroup" aria-label="{E(s['ff_fmt'])}">{fm}</div><p class="h-count" id="f-count"></p><ul class="h-checks" id="f-issues"></ul>
<div class="h-codeh"><b id="f-fname">feed.xml</b><button type="button" class="h-btn" id="f-dl">{E(s['ff_dl'])}</button></div><pre class="h-pre h-code" id="f-out"></pre></div></section>"""


def tail(s, lang):
    how = "".join(f"<li>{E(x)}</li>" for x in s["how"])
    faq = "".join(f"<details><summary>{E(s[f'q{i}'])}</summary><p>{E(s[f'a{i}'])}</p></details>" for i in range(1, 5))
    return f"""<section class="h-two"><div><h2>{E(s['how_h'])}</h2><ol class="h-how">{how}</ol></div><div class="h-faq" id="faq"><h2>{E(s['faq_h'])}</h2>{faq}</div></section>
<section class="h-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p><a class="h-arrow" href="https://automation.disserio.com/">{E(s['help_link'])}</a></div><div>{kit.lead_form(lang, "shop-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, x), t) for x, t in (("", s["nav_calc"]), ("product-card", s["nav_card"]), ("feed", s["nav_feed"])) if x != p]
    L += [("https://images.disserio.com/" + ("" if lang == "en" else lang + "/"), s["rel_images"]), ("https://convert.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_convert"])]
    return f'<section class="h-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["geologica-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = dict(S[lang]); s["copy"] = PR[lang]["p_copy"]
        nav = [(kit.url(lang, ""), s["nav_calc"]), (kit.url(lang, "product-card"), s["nav_card"]), (kit.url(lang, "feed"), s["nav_feed"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        skip = ("t_", "d_home", "q1", "q2", "q3", "q4", "a1", "a2", "a3", "a4", "faq", "how", "help", "related", "rel_", "nav_", "h1", "lead", "c_t", "c_d", "f_t", "f_d")
        ws = {k: v for k, v in s.items() if not k.startswith(skip)}; ws.update(PR[lang])
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "profit": (PR[lang]["p_t"], PR[lang]["p_d"]), "product-card": (s["c_t"], s["c_d"]), "feed": (s["f_t"], s["f_d"])}[p]
            body = tabs(s, lang, p) + {"": calc, "profit": profit, "product-card": card, "feed": feed}[p](s, lang) + (tail(s, lang) if p == "" else "") + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if p == "":
                ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]})
            site["scripts_html"] = (f'<script>window.__H={json.dumps({"s": ws, "lang": lang, "markets": MARKETS}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/shop-engine.js?v={ahash}" defer></script><script src="/assets/shop.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="shop")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out
