"""studio.disserio.com — «студийная монтажная»: слева пульт (бренд, текст, ссылка, кадр), справа стена превью по площадкам,
ниже доска согласования (черновик → проверка → утверждён → опубликован) с журналом."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_studio import S, LINKNOTE, CTA  # noqa: E402

E = kit.E
UID = "studio"
NOT_TEXT = ["DEFAULT_ON"]
PAGES = [""]
OWN_PAGES = True
FONTS = [("Inter Tight", "inter-tight")]
LIGHT = {"bg": "#f7f7f8", "fg": "#111114", "accent": "#c2255c", "link": "#a61e4d", "onacc": "#ffffff"}
DARK = {"bg": "#0f0f12", "fg": "#ececf1", "accent": "#f06595", "link": "#faa2c1", "onacc": "#0f0f12"}
NETS = ["telegram", "instagram", "x", "linkedin", "threads", "vk", "facebook", "stories"]
DEFAULT_ON = {"ru": ["telegram", "instagram", "x", "threads", "vk"], "en": ["instagram", "x", "linkedin", "threads", "facebook"], "kk": ["telegram", "instagram", "x", "threads", "vk"]}


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def app(s, lang):
    f = lambda k, i, ta=False: f'<label class="st-f"><span>{E(s[k])}</span>' + (f'<textarea id="{i}" rows="2"></textarea>' if ta else f'<input id="{i}">') + "</label>"
    nets = "".join(f'<label class="st-chip"><input type="checkbox" value="{n}"{" checked" if n in DEFAULT_ON[lang] else ""}><span>{"Stories / Reels" if n == "stories" else {"telegram": "Telegram", "instagram": "Instagram", "x": "X", "linkedin": "LinkedIn", "threads": "Threads", "vk": "VK", "facebook": "Facebook"}[n]}</span></label>' for n in NETS)
    cols = "".join(f'<div class="st-col" data-stage="{k}"><h3>{E(s["st_" + k])} <b></b></h3><div class="st-cards"></div></div>' for k in ("draft", "review", "approved", "published"))
    return f"""<section class="st-hero"><h1>{E(s['h1'])}</h1><p class="st-lead">{E(s['lead'])}</p></section>
<section class="st-app" data-page="studio">
<div class="st-desk">
 <aside class="st-console">
  <details class="st-brand"><summary>{E(s['brand'])}: <b id="st-bname"></b></summary>{f('b_name', 'st-b-name')}{f('b_voice', 'st-b-voice', True)}{f('b_banned', 'st-b-banned')}{f('b_cta', 'st-b-cta')}{f('b_tags', 'st-b-tags')}{f('b_link', 'st-b-link')}</details>
  <p class="st-sample" id="st-sample" hidden><b>{E(s['sample'])}.</b> {E(s['sample_note'])}</p>
  <label class="st-f"><span>{E(s['text'])}</span><textarea id="st-text" rows="9"></textarea></label>
  <label class="st-f"><span>{E(s['link'])}</span><input id="st-link" inputmode="url" spellcheck="false"></label>
  <div class="st-img"><label class="st-btn">{E(s['img_drop'])}<input type="file" id="st-file" accept="image/*" hidden></label><div class="st-imgbox" id="st-imgbox" hidden><img id="st-imgsrc" alt=""><i id="st-focus"></i></div><p class="st-note" id="st-imgh" hidden>{E(s['img_h'])}</p></div>
  <fieldset class="st-nets"><legend>{E(s['nets'])}</legend>{nets}</fieldset>
  <div class="st-checks"><h3>{E(s['checks'])}</h3><ul id="st-checks"></ul></div>
  <div class="st-row"><button type="button" class="st-btn st-primary" id="st-save">{E(s['save'])}</button><button type="button" class="st-btn" id="st-pack">{E(s['pack'])}</button></div><p class="st-msg" id="st-msg" role="status"></p>
 </aside>
 <div class="st-wall" id="st-wall" aria-live="polite"></div>
</div>
<div class="st-board" id="board"><div class="st-bh"><h2>{E(s['board'])}</h2><label class="st-f st-who"><span>{E(s['who'])}</span><input id="st-who"></label></div><div class="st-cols">{cols}</div><p class="st-note" id="st-bempty">{E(s['empty_b'])}</p></div>
<div class="st-auto"><h3>{E(s['auto_h'])}</h3><p>{E(s['auto_p'])}</p></div><p class="st-note">{E(s['local'])}</p>
</section>"""


def tail(s, lang):
    return f"""<section class="st-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "studio-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://post.disserio.com/" + sfx, s["rel_post"]), ("https://grow.disserio.com/" + sfx, s["rel_grow"]), ("https://images.disserio.com/" + ("" if lang == "en" else lang + "/"), s["rel_img"])]
    return f'<section class="st-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["inter-tight-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_app"]), (kit.url(lang, "") + "#board", s["nav_board"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "applicationCategory": "BusinessApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
        data = {"s": keep, "lang": lang, "linknote": LINKNOTE[lang], "cta": CTA[lang]}
        site["scripts_html"] = (f'<script type="application/json" id="st-data">{json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")}</script>'
                                f'<script src="/assets/vendor/jszip.min.js?v={ahash}" defer></script><script src="/assets/studio-engine.js?v={ahash}" defer></script><script src="/assets/studio.js?v={ahash}" defer></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=app(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="studio")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
