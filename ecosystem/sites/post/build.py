"""post.disserio.com — «планер»: неделя публикаций с перетаскиванием и превью поста в рамке площадки; месячный календарь,
хештеги, страница ссылок, UTM. Прежние адреса /calendar/ /hashtags/ /link-in-bio/ /utm/ сохранены. Публикации отсюда никуда не уходят."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_post import S  # noqa: E402

E = kit.E
UID = "post"
PAGES = ["", "calendar", "hashtags", "link-in-bio", "utm"]
OWN_PAGES = True
FONTS = [("Rubik", "rubik")]
LIGHT = {"bg": "#fffbf5", "fg": "#231f1a", "accent": "#6d28d9", "link": "#6d28d9", "onacc": "#ffffff"}
DARK = {"bg": "#17140f", "fg": "#f1ece4", "accent": "#a78bfa", "link": "#c4b5fd", "onacc": "#17140f"}
NETS = [("instagram", "Instagram"), ("telegram", "Telegram"), ("x", "X"), ("linkedin", "LinkedIn"), ("threads", "Threads"), ("facebook", "Facebook")]


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def tabs(s, lang, cur):
    items = [("", s["nav_plan"]), ("calendar", s["nav_cal"]), ("hashtags", s["nav_tags"]), ("link-in-bio", s["nav_bio"]), ("utm", s["nav_utm"])]
    return '<nav class="p-tabs" aria-label="' + E(s["name"]) + '">' + "".join(f'<a href="{kit.url(lang, p)}"{" aria-current=page" if p == cur else ""}>{E(t)}</a>' for p, t in items) + "</nav>"


def hero(h1, lead): return f'<section class="p-hero"><h1>{E(h1)}</h1><p class="p-lead">{E(lead)}</p></section>'


def planner(s, lang):
    nets = "".join(f'<option value="{k}">{E(v)}</option>' for k, v in NETS)
    sts = "".join(f'<option value="{k}">{E(s["st_" + k])}</option>' for k in ("draft", "ready", "done"))
    return hero(s["h1"], s["lead"]) + f"""<section class="p-plan" data-page="plan">
<div class="p-bar"><div class="p-nav"><button type="button" class="p-ghost" id="p-prev">{E(s['prev'])}</button><button type="button" class="p-ghost" id="p-today">{E(s['today'])}</button><button type="button" class="p-ghost" id="p-next">{E(s['next'])}</button><b id="p-range"></b></div>
<div class="p-nav"><button type="button" class="p-ghost" id="p-ics">{E(s['ics'])}</button><button type="button" class="p-ghost" id="p-csv">{E(s['csvb'])}</button></div></div>
<div class="p-week" id="p-week"></div>
<div class="p-edit" id="p-edit" hidden><div class="p-form">
<div class="p-row"><label class="p-f"><span>{E(s['net'])}</span><select id="e-net">{nets}</select></label><label class="p-f"><span>{E(s['date'])}</span><input type="date" id="e-date"></label><label class="p-f"><span>{E(s['time'])}</span><input type="time" id="e-time"></label><label class="p-f"><span>{E(s['status'])}</span><select id="e-status">{sts}</select></label></div>
<label class="p-f"><span>{E(s['text'])}</span><textarea id="e-text" rows="8"></textarea></label>
<div class="p-row p-meta"><label class="p-chk"><input type="checkbox" id="e-media"> {E(s['media'])}</label><span id="e-count" aria-live="polite"></span><button type="button" class="p-ghost p-del" id="e-del">{E(s['del_'])}</button></div></div>
<div class="p-prev" id="p-prev-frame" data-net="instagram"><div class="pv-head"><span class="pv-av"></span><b>{E(s['pv_name'])}</b><small>{E(s['pv_now'])}</small></div><div class="pv-media"></div><p class="pv-text" id="pv-text"></p></div></div>
<p class="p-note">{E(s['note'])}</p></section>"""


def calendar(s, lang):
    return hero(s["c_h1"], s["c_lead"]) + f"""<section class="p-cal" data-page="cal"><div class="p-bar"><div class="p-nav"><button type="button" class="p-ghost" id="c-prev">{E(s['c_prev'])}</button><button type="button" class="p-ghost" id="c-today">{E(s['today'])}</button><button type="button" class="p-ghost" id="c-next">{E(s['c_next'])}</button><b id="c-title"></b></div>
<div class="p-nav"><button type="button" class="p-ghost" id="p-ics">{E(s['ics'])}</button><button type="button" class="p-ghost" id="p-csv">{E(s['csvb'])}</button></div></div>
<div class="p-month" id="c-grid"></div><div class="p-day" id="c-day" aria-live="polite"></div></section>"""


def hashtags(s, lang):
    return hero(s["h_h1"], s["h_lead"]) + f"""<section class="p-two-tool" data-page="tags"><div class="p-form">
<label class="p-f"><span>{E(s['h_hook'])}</span><input id="h-hook" value="{E(s['h_hook_v'])}"></label><label class="p-f"><span>{E(s['h_words'])}</span><textarea id="h-words" rows="3">{E(s['h_words_v'])}</textarea></label><label class="p-f"><span>{E(s['h_cta'])}</span><input id="h-cta" value="{E(s['h_cta_v'])}"></label></div>
<div class="p-out"><div class="p-outh"><b>{E(s['h_out'])}</b><span id="h-count"></span><button type="button" class="p-btn" id="h-copy">{E(s['h_copy'])}</button></div><div class="p-chips" id="h-chips"></div><pre class="p-pre" id="h-out"></pre></div></section>"""


def bio(s, lang):
    return hero(s["b_h1"], s["b_lead"]) + f"""<section class="p-two-tool" data-page="bio"><div class="p-form">
<label class="p-f"><span>{E(s['b_name'])}</span><input id="b-name" value="{E(s['b_name_v'])}"></label><label class="p-f"><span>{E(s['b_bio'])}</span><input id="b-bio" value="{E(s['b_bio_v'])}"></label>
<label class="p-f"><span>{E(s['b_links'])}</span><textarea id="b-links" rows="5" spellcheck="false">{E(s['b_links_v'])}</textarea></label>
<div class="p-row"><label class="p-chk"><input type="checkbox" id="b-dark"> {E(s['b_dark'])}</label><label class="p-chk">{E(s['b_acc'])} <input type="color" id="b-acc" value="#7c3aed"></label></div><button type="button" class="p-btn" id="b-dl">{E(s['b_dl'])}</button></div>
<div class="p-out"><b>{E(s['b_prev'])}</b><div class="p-phone"><iframe id="b-frame" title="{E(s['b_prev'])}" sandbox=""></iframe></div></div></section>"""


def utm(s, lang):
    f = lambda k, idv, v="": f'<label class="p-f"><span>{E(s[k])}</span><input id="{idv}" value="{E(v)}" spellcheck="false"></label>'
    return hero(s["u_h1"], s["u_lead"]) + f"""<section class="p-two-tool" data-page="utm"><div class="p-form">{f('u_url','u-url','https://example.kz/landing')}{f('u_src','u-src','instagram')}{f('u_med','u-med','social')}{f('u_camp','u-camp','winter_sale')}{f('u_term','u-term')}{f('u_cont','u-cont')}</div>
<div class="p-out"><div class="p-outh"><b>{E(s['u_out'])}</b><button type="button" class="p-btn" id="u-copy">{E(s['h_copy'])}</button></div><pre class="p-pre p-url" id="u-out"></pre><p class="p-warn" id="u-warn" role="status"></p>
<b>{E(s['u_hist'])}</b><ol class="p-hist" id="u-hist"></ol></div></section>"""


def related(s, lang, p):
    L = [(kit.url(lang, x), t) for x, t in (("", s["nav_plan"]), ("calendar", s["nav_cal"]), ("hashtags", s["nav_tags"]), ("link-in-bio", s["nav_bio"]), ("utm", s["nav_utm"])) if x != p]
    L += [("https://studio.disserio.com/", s["rel_studio"]), ("https://social.disserio.com/" + ("" if lang == "ru" else lang + "/"), s["rel_social"])]
    return f'<section class="p-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["rubik-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_plan"]), (kit.url(lang, "calendar"), s["nav_cal"]), (kit.url(lang, "utm"), s["nav_utm"]), ("https://studio.disserio.com/", s["nav_studio"])]
        keep = {k: v for k, v in s.items() if not k.endswith(("_t", "_d")) and k not in ("t_home", "d_home")}
        for p in PAGES:
            rel = kit.url(lang, p)
            title, desc = {"": (s["t_home"], s["d_home"]), "calendar": (s["c_t"], s["c_d"]), "hashtags": (s["h_t"], s["h_d"]), "link-in-bio": (s["b_t"], s["b_d"]), "utm": (s["u_t"], s["u_d"])}[p]
            body = tabs(s, lang, p) + {"": planner, "calendar": calendar, "hashtags": hashtags, "link-in-bio": bio, "utm": utm}[p](s, lang) + related(s, lang, p)
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            site["scripts_html"] = (f'<script>window.__P={json.dumps({"s": keep, "lang": lang, "nets": dict(NETS)}, ensure_ascii=False)}</script>'
                                    f'<script src="/assets/post-engine.js?v={ahash}" defer></script><script src="/assets/post.js?v={ahash}" defer></script>')
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=body, robots="index,follow" if ok else "noindex,nofollow",
                           langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="post")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
