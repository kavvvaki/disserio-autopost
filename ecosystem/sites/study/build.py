"""study.disserio.com — «академическая тетрадь и библиотечная карточка».
Главная: DOI/ISBN/ссылка → запись по ГОСТ/APA/MLA (Crossref, Open Library — запрос делает браузер). Плюс ручное оформление,
карточки с интервальным повтором, статистика, проверка .docx. Прежние адреса /citation/ /flashcards/ /stats/ /thesis-check/ сохранены."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_study import S  # noqa: E402

E = kit.E
UID = "study"
PAGES = ["", "citation", "flashcards", "stats", "thesis-check"]
OWN_PAGES = True
FONTS = [("Spectral", "spectral"), ("Onest", "onest")]
LIGHT = {"bg": "#fbfbf7", "fg": "#1b1e24", "accent": "#3b5bdb", "link": "#3451c7", "onacc": "#ffffff"}
DARK = {"bg": "#12141a", "fg": "#e8e9ee", "accent": "#7d95ff", "link": "#93a7ff", "onacc": "#12141a"}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_cite"]), ("flashcards", s["nav_cards"]), ("stats", s["nav_stats"]), ("thesis-check", s["nav_thesis"])]
    c = "" if cur == "citation" else cur
    return '<nav class="s-tabs" aria-label="' + E(s["name"]) + '">' + "".join(
        f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == c else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def field(s, k, name, *, typ="text", cls="", ph="", area=False, show="article book web thesis"):
    ctl = (f'<textarea name="{name}" rows="3" placeholder="{E(ph)}"></textarea>' if area else f'<input name="{name}" type="{typ}" placeholder="{E(ph)}" autocomplete="off">')
    return f'<label class="s-f {cls}" data-show="{show}"><span>{E(s[k])}</span>{ctl}</label>'


def citer(s, lang, start_manual):
    types = "".join(f'<option value="{t}">{E(s["ty_" + t])}</option>' for t in ("article", "book", "web", "thesis"))
    form = (f'<form class="s-form" id="s-form" {"" if start_manual else "hidden"} autocomplete="off">'
            f'<label class="s-f s-type"><span>{E(s["f_type"])}</span><select name="type">{types}</select></label>'
            + field(s, "f_authors", "authors", area=True, cls="wide")
            + field(s, "f_title", "title", cls="wide")
            + field(s, "f_journal", "journal", cls="wide", show="article")
            + field(s, "f_site", "site", show="web") + field(s, "f_url", "url", typ="url", show="web")
            + field(s, "f_degree", "degree", cls="wide", ph=s["degree_ph"], show="thesis")
            + field(s, "f_city", "city", show="book thesis") + field(s, "f_publisher", "publisher", show="book thesis")
            + field(s, "f_year", "year", typ="text", show="article book web thesis")
            + field(s, "f_volume", "volume", show="article") + field(s, "f_issue", "issue", show="article")
            + field(s, "f_pages", "pages", show="article book thesis")
            + field(s, "f_doi", "doi", show="article book") + field(s, "f_isbn", "isbn", show="book")
            + field(s, "f_accessed", "accessed", typ="date", show="web")
            + "</form>")
    styles = "".join(f'<button type="button" role="tab" data-style="{k}" aria-selected="{"true" if k == ("gost" if lang in ("ru", "kk") else "apa") else "false"}">{t}</button>'
                     for k, t in (("gost", "ГОСТ" if lang in ("ru", "kk") else "GOST"), ("apa", "APA 7"), ("mla", "MLA 9")))
    return f"""<div class="s-work" id="cite">
<div class="s-inputs">
<form class="s-look" id="s-look" role="search"><label class="sr-only" for="s-q">{E(s['ph'])}</label><input id="s-q" name="q" inputmode="url" placeholder="{E(s['ph'])}" autocomplete="off" spellcheck="false" value="{'' if start_manual else '10.1038/nature14539'}"><button type="submit" class="s-btn">{E(s['find'])}</button></form>
<button type="button" class="s-link" id="s-manual" aria-expanded="{'true' if start_manual else 'false'}" aria-controls="s-form">{E(s['manual'])}</button>
<p class="s-status" id="s-status" role="status" aria-live="polite"></p>
{form}
</div>
<div class="s-cardwrap">
<div class="s-styles" role="tablist" aria-label="{E(s['style'])}">{styles}</div>
<article class="s-card" aria-live="polite"><div class="s-card-num" aria-hidden="true">№</div><p class="s-out" id="s-out">{E(s['card_empty'])}</p><span class="s-hole" aria-hidden="true"></span></article>
<div class="s-card-act"><button type="button" class="s-btn" id="s-add" disabled>{E(s['add'])}</button><button type="button" class="s-ghost" id="s-copy" disabled>{E(s['copy'])}</button></div>
</div></div>
<section class="s-list" id="list"><div class="s-list-h"><h2>{E(s['list_h'])}</h2><div class="s-list-act"><button type="button" class="s-ghost" id="s-copyall" disabled>{E(s['copy_all'])}</button><button type="button" class="s-ghost" id="s-txt" disabled>{E(s['dl_txt'])}</button><button type="button" class="s-ghost" id="s-docx" disabled>{E(s['dl_docx'])}</button><button type="button" class="s-ghost s-danger" id="s-clear" disabled>{E(s['clear_list'])}</button></div></div>
<p class="s-sortnote">{E(s['sort_note'])}</p><ol class="s-refs" id="s-refs"></ol><p class="s-empty" id="s-empty">{E(s['list_empty'])}</p></section>"""


def common_tail(s, lang, p):
    faq = "".join(f"<details><summary>{E(s[f'q{i}'])}</summary><p>{E(s[f'a{i}'])}</p></details>" for i in range(1, 5))
    how = "".join(f"<li>{E(x)}</li>" for x in s["how"])
    return f"""<section class="s-two"><div><h2>{E(s['how_h'])}</h2><ol class="s-how">{how}</ol></div><div><h2>{E(s['lim_h'])}</h2><p>{E(s['lim'])}</p></div></section>
<section class="s-faq" id="faq"><h2>{E(s['faq_h'])}</h2>{faq}</section>"""


def help_block(s, lang):
    return f"""<section class="s-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p><a class="s-arrow" href="https://science.disserio.com/">{E(s['help_link'])}</a></div>
<div>{kit.lead_form(lang, "study-help", fields=("name", "contact", "message", "deadline"), placeholder=s['help_ph'])}</div></section>"""


def home(s, lang):
    toc = "".join(f'<li><a href="{kit.url(lang, p)}"><span class="t">{E(t)}</span><span class="d">{E(d)}</span><span class="n">{i + 2}</span></a></li>' for i, (p, t, d) in enumerate(s["toc"]))
    return (f'<section class="s-hero"><h1>{E(s["h1"])}</h1><p class="s-lead">{E(s["lead"])}</p></section>' + citer(s, lang, False)
            + f'<section class="s-toc"><h2>{E(s["toc_h"])}</h2><ol>{toc}</ol></section>' + common_tail(s, lang, "") + help_block(s, lang))


def citation(s, lang):
    return (f'<section class="s-hero s-hero-s"><h1>{E(s["c_h1"])}</h1><p class="s-lead">{E(s["c_lead"])}</p></section>' + citer(s, lang, True) + common_tail(s, lang, "citation"))


def flashcards(s, lang):
    return f"""<section class="s-hero s-hero-s"><h1>{E(s['fc_h1'])}</h1><p class="s-lead">{E(s['fc_lead'])}</p></section>
<section class="s-fc" data-page="cards">
<div class="s-fc-in"><label class="s-f wide"><span>{E(s['fc_input'])}</span><textarea id="fc-in" rows="9">{E(s['fc_sample'])}</textarea></label>
<div class="s-row"><button type="button" class="s-btn" id="fc-create">{E(s['fc_create'])}</button><button type="button" class="s-ghost" id="fc-add">{E(s['fc_add'])}</button></div>
<div class="s-boxes" id="fc-boxes" aria-label="{E(s['fc_box'])}"></div>
<div class="s-row"><button type="button" class="s-ghost" id="fc-csv">{E(s['fc_export'])}</button><button type="button" class="s-ghost s-danger" id="fc-reset">{E(s['fc_reset'])}</button></div></div>
<div class="s-fc-stage"><p class="s-fc-meta" id="fc-meta" aria-live="polite"></p>
<div class="s-flash" id="fc-card" tabindex="0" aria-live="polite"><p class="q" id="fc-q"></p><p class="a" id="fc-a" hidden></p></div>
<div class="s-row s-fc-btns"><button type="button" class="s-btn" id="fc-show">{E(s['fc_show'])}</button><button type="button" class="s-ghost" id="fc-no" hidden>{E(s['fc_dont'])}</button><button type="button" class="s-btn" id="fc-yes" hidden>{E(s['fc_know'])}</button><button type="button" class="s-ghost" id="fc-again" hidden>{E(s['fc_again'])}</button></div>
<p class="s-hint">{E(s['fc_keys'])}</p></div></section>"""


def stats(s, lang):
    modes = "".join(f'<label class="s-pill"><input type="radio" name="mode" value="{k}"{" checked" if k == "desc" else ""}><span>{E(s["m_" + k])}</span></label>' for k in ("desc", "welch", "paired", "corr"))
    return f"""<section class="s-hero s-hero-s"><h1>{E(s['s_h1'])}</h1><p class="s-lead">{E(s['s_lead'])}</p></section>
<section class="s-st" data-page="stats"><fieldset class="s-modes"><legend class="sr-only">{E(s['s_mode'])}</legend>{modes}</fieldset>
<div class="s-st-grid"><label class="s-f"><span>{E(s['s_a'])}</span><textarea id="st-a" rows="8">12 15 14 10 18 16 13 17</textarea></label>
<label class="s-f" id="st-bwrap" hidden><span>{E(s['s_b'])}</span><textarea id="st-b" rows="8">9 11 10 8 12 13 9 10</textarea></label>
<div class="s-st-out"><dl class="s-res" id="st-res"></dl><p class="s-verdict" id="st-verdict"></p><p class="s-err" id="st-err" role="alert"></p></div></div>
<p class="s-hint">{E(s['s_note'])}</p></section>"""


def thesis(s, lang):
    inp = lambda k, idv, val, step="1", typ="number": f'<label class="s-f"><span>{E(s[k])}</span><input id="{idv}" type="{typ}" step="{step}" value="{val}"></label>'
    return f"""<section class="s-hero s-hero-s"><h1>{E(s['th_h1'])}</h1><p class="s-lead">{E(s['th_lead'])}</p></section>
<section class="s-th" data-page="thesis"><div class="s-th-req"><h2>{E(s['th_req'])}</h2>
<label class="s-f wide"><span>{E(s['th_preset'])}</span><select id="th-preset"><option value="vuz">{E(s['pr_vuz'])}</option><option value="gost">{E(s['pr_gost'])}</option></select></label>
<div class="s-th-fields">{inp('th_l','rl',30)}{inp('th_r','rr',10)}{inp('th_tp','rt',20)}{inp('th_b','rb',20)}{inp('th_font','rf','Times New Roman',typ='text')}{inp('th_s1','rs1',12)}{inp('th_s2','rs2',14)}{inp('th_int','ri',1.5,'0.05')}{inp('th_ind','rn',1.25,'0.05')}</div></div>
<div class="s-th-main"><label class="s-drop" id="th-drop"><input type="file" id="th-file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"><b>{E(s['th_drop'])}</b><span id="th-name"></span></label>
<h2>{E(s['th_res'])}</h2><ul class="s-checks" id="th-out"><li class="muted">{E(s['th_none'])}</li></ul><p class="s-err" id="th-err" role="alert"></p><p class="s-hint">{E(s['th_note'])}</p></div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, x), t) for x, t in (("", s["nav_cite"]), ("flashcards", s["nav_cards"]), ("stats", s["nav_stats"]), ("thesis-check", s["nav_thesis"])) if x != p and not (p == "citation" and x == "")]
    L += [("https://write.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_write"]), ("https://science.disserio.com/", s["rel_science"])]
    return f'<section class="s-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["spectral-latin-600.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_cite"]), (kit.url(lang, "flashcards"), s["nav_cards"]), (kit.url(lang, "stats"), s["nav_stats"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "citation": (s["c_t"], s["c_d"]), "flashcards": (s["fc_t"], s["fc_d"]), "stats": (s["s_t"], s["s_d"]), "thesis-check": (s["th_t"], s["th_d"])}[p]
            body = tabs(s, lang, p) + {"": home, "citation": citation, "flashcards": flashcards, "stats": stats, "thesis-check": thesis}[p](s, lang) + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if p in ("", "citation"):
                ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]})
            page = {"c_t", "c_d", "fc_t", "fc_d", "s_t", "s_d", "th_t", "th_d"}   # точные имена: fc_total и fc_due нужны скрипту
            skip = ("t_", "d_", "q1", "q2", "q3", "q4", "a1", "a2", "a3", "a4", "toc", "how", "lim", "help", "h1", "lead", "faq_h", "related", "rel_", "nav_")
            ws = {k: v for k, v in s.items() if k not in page and not k.startswith(skip) and isinstance(v, str)}
            extra = '<script src="/assets/vendor/jszip.min.js" defer></script>' if p == "thesis-check" else ""
            site["scripts_html"] = (f'<script>window.__S={json.dumps({"s": ws, "lang": lang}, ensure_ascii=False)}</script>{extra}'
                                    f'<script src="/assets/study-engine.js?v={ahash}" defer></script><script src="/assets/study.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="study")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
