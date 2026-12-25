"""seo.disserio.com — «приборная панель»: адрес → шесть шкал (индексация, метатеги, разметка, контент, скорость ответа, ИИ-поиск).
Страницу загружает Worker (/api/fetch, только публичные адреса), разбор — в браузере. Прежние адреса /audit/ /meta-og/ /robots-llms/ сохранены."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_seo import S  # noqa: E402

E = kit.E
UID = "seo"
PAGES = ["", "audit", "meta-og", "robots-llms"]
OWN_PAGES = True
FONTS = [("Manrope", "manrope"), ("Fira Code", "fira-code")]
LIGHT = {"bg": "#f8fafc", "fg": "#0f172a", "accent": "#047857", "link": "#047857", "onacc": "#ffffff"}
DARK = {"bg": "#0b1120", "fg": "#e2e8f0", "accent": "#34d399", "link": "#6ee7b7", "onacc": "#0b1120"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_check"]), ("audit", s["nav_audit"]), ("meta-og", s["nav_meta"]), ("robots-llms", s["nav_robots"])]
    return '<nav class="o-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def results(s):
    return f"""<section class="o-res" id="o-res" hidden aria-live="polite">
<div class="o-meta" id="o-meta"></div>
<div class="o-dash"><div class="o-total" id="o-total"></div><div class="o-gauges" id="o-gauges"></div></div>
<div class="o-cols"><div><h2>{E(s['fix_first'])}</h2><ol class="o-fix" id="o-fix"></ol></div>
<div><div class="o-allh"><h2>{E(s['all_checks'])}</h2><span><button type="button" class="o-ghost" id="o-copy">{E(s['copy_report'])}</button><button type="button" class="o-ghost" id="o-md">{E(s['dl_report'])}</button></span></div><div id="o-all"></div></div></div>
<p class="o-note">{E(s['note'])}</p></section>"""


def tail(s, lang):
    how = "".join(f"<li>{E(x)}</li>" for x in s["how"])
    faq = "".join(f"<details><summary>{E(s[f'q{i}'])}</summary><p>{E(s[f'a{i}'])}</p></details>" for i in range(1, 5))
    return f"""<section class="o-two"><div><h2>{E(s['how_h'])}</h2><ol class="o-how">{how}</ol><h2 class="o-h2b">{E(s['priv_h'])}</h2><p>{E(s['priv_p'])}</p></div><div class="o-faq" id="faq"><h2>{E(s['faq_h'])}</h2>{faq}</div></section>
<section class="o-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p><a class="o-arrow" href="https://business.disserio.com/">{E(s['help_link'])}</a></div><div>{kit.lead_form(lang, "seo-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def home(s, lang):
    return (f'<section class="o-hero"><h1>{E(s["h1"])}</h1><p class="o-lead">{E(s["lead"])}</p>'
            f'<form class="o-url" id="o-form" data-mode="url"><label class="sr-only" for="o-u">{E(s["ph"])}</label><input id="o-u" type="text" inputmode="url" placeholder="{E(s["ph"])}" required autocomplete="url" spellcheck="false"><button class="o-btn" type="submit">{E(s["go"])}</button></form>'
            f'<p class="o-status" id="o-status" role="status"></p></section>' + results(s) + tail(s, lang))


def audit(s, lang):
    return (f'<section class="o-hero o-hero-s"><h1>{E(s["a_h1"])}</h1><p class="o-lead">{E(s["a_lead"])}</p>'
            f'<form class="o-htmlf" id="o-form" data-mode="html"><label class="o-f"><span>{E(s["a_url"])}</span><input id="o-u" type="url" placeholder="https://example.kz/" spellcheck="false"></label>'
            f'<label class="o-f"><span>{E(s["a_html"])}</span><textarea id="o-h" rows="10" spellcheck="false" placeholder="&lt;!doctype html&gt;…"></textarea></label><button class="o-btn" type="submit">{E(s["a_go"])}</button></form>'
            f'<p class="o-status" id="o-status" role="status"></p></section>' + results(s) + tail(s, lang))


def meta(s, lang):
    f = lambda k, idv, area=False, typ="text": f'<label class="o-f"><span>{E(s[k])}</span>' + (f'<textarea id="{idv}" rows="3"></textarea>' if area else f'<input id="{idv}" type="{typ}" spellcheck="false">') + f'<small class="o-cnt" data-for="{idv}"></small></label>'
    return f"""<section class="o-hero o-hero-s"><h1>{E(s['m_h1'])}</h1><p class="o-lead">{E(s['m_lead'])}</p></section>
<section class="o-gen" data-page="meta"><div class="o-genf">{f('f_title','mt')}{f('f_desc','md',True)}{f('f_url','mu',typ='url')}{f('f_image','mi',typ='url')}{f('f_site','ms')}
<button type="button" class="o-ghost" id="m-load">{E(s['f_load'])}</button><p class="o-status" id="o-status" role="status"></p></div>
<div class="o-prev"><h2>{E(s['pv_search'])}</h2><div class="o-serp" id="pv-serp"><span class="u"></span><b></b><p></p></div>
<h2>{E(s['pv_social'])}</h2><div class="o-card" id="pv-card"><div class="img"></div><div class="tx"><small></small><b></b><p></p></div></div>
<div class="o-codeh"><h2>{E(s['code'])}</h2><button type="button" class="o-ghost" id="m-copy">{E(s['copy'])}</button></div><pre class="o-code" id="m-code"></pre></div></section>"""


def robots(s, lang):
    from seo_bots import BOTS
    rows = "".join(f'<li><span><b>{b}</b> <small>{E(n)}</small></span><span class="o-tri" data-bot="{b}" role="radiogroup" aria-label="{b}"><button type="button" data-v="" aria-checked="true">{E(s["b_none"])}</button><button type="button" data-v="allow" aria-checked="false">{E(s["b_allow"])}</button><button type="button" data-v="block" aria-checked="false">{E(s["b_block"])}</button></span></li>' for b, n in BOTS)
    return f"""<section class="o-hero o-hero-s"><h1>{E(s['r_h1'])}</h1><p class="o-lead">{E(s['r_lead'])}</p></section>
<section class="o-gen" data-page="robots"><div class="o-genf"><label class="o-f"><span>{E(s['r_site'])}</span><input id="r-site" type="url" placeholder="https://example.kz" spellcheck="false"></label>
<label class="o-f"><span>{E(s['r_dis'])}</span><textarea id="r-dis" rows="4" spellcheck="false">/admin/
/cart/
/search</textarea></label>
<h2>{E(s['r_bots'])}</h2><ul class="o-bots">{rows}</ul>
<label class="o-f"><span>{E(s['l_name'])}</span><input id="l-name" spellcheck="false"></label><label class="o-f"><span>{E(s['l_sum'])}</span><textarea id="l-sum" rows="2"></textarea></label>
<label class="o-f"><span>{E(s['l_links'])}</span><textarea id="l-links" rows="4" spellcheck="false"></textarea></label></div>
<div class="o-prev"><div class="o-codeh"><h2>robots.txt</h2><button type="button" class="o-ghost" data-copy="r-out">{E(s['copy'])}</button></div><pre class="o-code" id="r-out"></pre>
<div class="o-codeh"><h2>llms.txt</h2><button type="button" class="o-ghost" data-copy="l-out">{E(s['copy'])}</button></div><pre class="o-code" id="l-out"></pre></div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, x), t) for x, t in (("", s["nav_check"]), ("audit", s["nav_audit"]), ("meta-og", s["nav_meta"]), ("robots-llms", s["nav_robots"])) if x != p]
    L += [("https://dev.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_dev"]), ("https://write.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_write"])]
    return f'<section class="o-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["manrope-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_check"]), (kit.url(lang, "meta-og"), s["nav_meta"]), (kit.url(lang, "robots-llms"), s["nav_robots"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = ("e_", "st_", "cats", "c", "tip", "total", "checking", "copied", "final_url", "checked_at", "response", "fix_first", "all_checks", "b_", "l_sec", "name")
        ws = {k: v for k, v in s.items() if k.startswith(keep) and k not in ("copy_report",)}
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "audit": (s["a_t"], s["a_d"]), "meta-og": (s["m_t"], s["m_d"]), "robots-llms": (s["r_t"], s["r_d"])}[p]
            body = tabs(s, lang, p) + {"": home, "audit": audit, "meta-og": meta, "robots-llms": robots}[p](s, lang) + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if p in ("", "audit"):
                ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]})
            site["scripts_html"] = (f'<script>window.__O={json.dumps({"s": ws, "lang": lang}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/seo-engine.js?v={ahash}" defer></script><script src="/assets/seo.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="seo")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
