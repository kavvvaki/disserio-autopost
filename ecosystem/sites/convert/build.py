"""convert.disserio.com — «швейцарская» файловая утилита: один большой лоток, действия по составу файлов, всё в браузере.
Страницы: / (лоток), /pdf/, /image-format/, /barcode/ — на RU (корень), /en/, /kk/."""
import json, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_convert import S  # noqa: E402
from t_pairs import _P, _W  # noqa: E402

E = kit.E
UID = "convert"
REVIEWED = {"ru", "en", "kk"}
PAIR_LANGS = ["ru", "en", "kk", "de", "es"]   # страницы одного преобразования: язык добавляется вместе с текстами в t_pairs.py
_PAIRS = {l: [p for p, v in _P.items() if l in v[5]] for l in PAIR_LANGS}   # на новом языке страница выходит только с готовым текстом
LIB = ("docs", "pdfword", "pics", "worker", "light")
FONT_DIR = os.path.join(HERE, "..", "..", "..", "portfolio", "sites", "textavera", "vendor", "fonts")
PAGES = ["", "pdf", "image-format", "barcode"]
OWN_PAGES = True   # все страницы сайта собирает этот сборщик (старые шаблоны build_units не используются)
FONTS = [("Inter Tight", "inter-tight"), ("IBM Plex Mono", "ibm-plex-mono")]
LIGHT = {"bg": "#fafaf7", "fg": "#111111", "accent": "#c8211a", "link": "#c8211a", "onacc": "#ffffff"}
DARK = {"bg": "#0e0e0d", "fg": "#f2f2ee", "accent": "#ff5a4e", "link": "#ff6b60", "onacc": "#0e0e0d"}


def records(u):
    pages = u.get("pages", {})
    out = {}
    for l in LANGS:
        for p in PAGES + _PAIRS.get(l, []):
            out[kit.url(l, p)] = u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))
    return out


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


ACCEPT = "image/*,.pdf,.docx,.docm,.doc,.odt,.rtf,.md,.markdown,.html,.htm,.txt,.epub,.fb2,.zip,.tex,.rst,.org,.ipynb,.pptx,.typ,.adoc,.xlsx,.xlsm,.xls,.ods,.csv,.tsv,.json,.jsonl,.heic,.heif,.svg,.tif,.tiff,.avif"


def tray(s):
    o = lambda k: E(s[k])
    return f"""<section class="c-tray" id="c-tray" aria-label="{o('choose')}">
<ol class="c-steps" aria-hidden="true"><li><b>1</b>{o('files')}</li><li><b>2</b>{o('choose')}</li><li><b>3</b>{o('results')}</li></ol>
<div class="c-cols">
<div class="c-col c-col-files">
<label class="c-drop" for="c-input"><span class="c-arrow" aria-hidden="true">↓</span><b>{o('tray')}</b><span>{o('tray_sub')}</span><span class="c-pick">{o('pick')}</span><input type="file" id="c-input" multiple accept="{ACCEPT}"></label>
<ol class="c-files" id="c-files"></ol>
<div class="c-fileacts"><label class="c-small" for="c-input">+ {o('add_more')}</label><button type="button" class="c-small" id="c-clear">{o('clear')}</button></div>
</div>
<div class="c-col c-col-act">
<p class="c-noact" id="c-noact">{o('empty_actions')}</p>
<div class="c-actions" id="c-actions" role="group" aria-label="{o('choose')}"></div>
<div class="c-opts" id="c-opts" hidden>
<label class="c-opt" data-opt="pages">{o('o_pages')}<input id="o-pages" placeholder="{o('o_pages_ph')}" inputmode="numeric"></label>
<label class="c-opt c-check" data-opt="each"><input type="checkbox" id="o-each"> {o('o_each')}</label>
<label class="c-opt" data-opt="angle">{o('o_angle')}<select id="o-angle"><option value="90">{o('deg90')}</option><option value="180">{o('deg180')}</option><option value="270">{o('deg270')}</option></select></label>
<label class="c-opt" data-opt="imgfmt">{o('o_format')}<select id="o-imgfmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></label>
<label class="c-opt" data-opt="scale">{o('o_scale')}<select id="o-scale"><option value="1.5">150 dpi</option><option value="2" selected>200 dpi</option><option value="3">300 dpi</option></select></label>
<label class="c-opt" data-opt="quality">{o('o_quality')} <output id="o-qv">90</output><input type="range" id="o-quality" min="40" max="100" value="90"></label>
<label class="c-opt" data-opt="maxside">{o('o_maxside')}<input type="number" id="o-maxside" min="0" max="20000" placeholder="—"></label>
<label class="c-opt" data-opt="page">{o('o_page')}<select id="o-page"><option value="fit">{o('o_fit')}</option><option value="a4">{o('o_a4')}</option></select></label>
<label class="c-opt" data-opt="level">{o('o_level')}<select id="o-level"><option value="low">{o('l_low')}</option><option value="mid" selected>{o('l_mid')}</option><option value="high">{o('l_high')}</option></select></label>
<div class="c-run-row"><button type="button" class="c-run" id="c-run" disabled>{o('run')} <span aria-hidden="true">→</span></button><button type="button" class="c-small" id="c-cancel" hidden>{o('cancel')}</button></div>
<progress id="c-prog" max="1" value="0" hidden></progress>
</div>
<p class="c-live" id="c-live" role="status" aria-live="polite"></p>
</div>
<div class="c-col c-col-res"><div id="c-results" hidden><ol class="c-reslist" id="c-reslist"></ol><button type="button" class="c-run c-zip" id="c-zip" hidden>{o('download_all')}</button></div><p class="c-noact c-res-empty">{o('res_empty')}</p></div>
</div></section>"""


# Что во что: раздел, что принимаем, что отдаём. Первый столбец ссылок ведёт на страницы, где есть что рассказать.
FORMATS = [("g_doc", ["DOCX", "DOC", "ODT", "RTF", "MD", "HTML", "TXT", "TeX", "RST", "ORG", "IPYNB", "PPTX", "Typst", "AsciiDoc"], ["DOCX", "PDF", "MD", "HTML", "TXT", "EPUB", "FB2", "ODT", "RTF", "TeX", "PPTX"]),
           ("g_book", ["EPUB", "FB2", "FB2.ZIP"], ["EPUB", "FB2", "PDF", "DOCX", "TXT", "MD", "HTML"]),
           ("g_tab", ["XLSX", "XLS", "ODS", "CSV", "TSV", "JSON", "JSONL"], ["XLSX", "ODS", "CSV", "TSV", "JSON", "MD", "HTML"]),
           ("g_pdf", ["PDF"], ["DOCX", "MD", "HTML", "TXT", "EPUB", "JPG", "PNG"]),
           ("g_pic", ["JPG", "PNG", "WEBP", "HEIC", "SVG", "TIFF", "AVIF", "GIF", "BMP", "ICO"], ["JPG", "PNG", "WEBP", "ICO", "PDF"])]
SEC = {"doc": "g_doc", "book": "g_book", "tab": "g_tab", "pdf": "g_pdf", "pic": "g_pic"}


def label(slug, lang):
    a, b = _P[slug][0], _P[slug][1]
    return _W[lang][slug][0] if slug in _W[lang] else f"{a} → {b}"


def formats(s, lang):
    chips = lambda l: "".join(f"<li>{x}</li>" for x in l)
    rows = ""
    for key, src, to in FORMATS:
        links = "".join(f'<a href="{kit.url(lang, p)}">{E(label(p, lang))}</a>' for p, v in _P.items() if SEC[v[4]] == key and p in _PAIRS.get(lang, [])) if lang in PAIR_LANGS else ""
        extra = f'<p class="c-ops">+ {E(s["ops"])}</p>' if key == "g_pdf" else ""
        rows += f'<div class="c-frow"><h3>{E(s[key])}</h3><ul class="c-src">{chips(src)}</ul><span class="c-to" aria-hidden="true">→</span><div><ul class="c-dst">{chips(to)}</ul>{extra}</div>{f"<nav>{links}</nav>" if links else ""}</div>'
    return f"""<section class="c-formats" id="formats"><div class="c-sec-h"><h2>{E(s['formats_h'])}</h2><p>{E(s['formats_lead'])}</p></div><div class="c-ftab">{rows}</div></section>"""


def pair_body(lang, slug):
    s, w = S[lang], _W[lang]; a, b, act, _, sec, tx = _P[slug]; keep, lose = tx[lang]; h1 = w[slug][0] if slug in w else w["h"].format(a=a, b=b)
    same = [p for p in _PAIRS[lang] if p != slug and (_P[p][4] == sec or _P[p][0] == a)]; same.sort(key=lambda p: (_P[p][0] != a, _P[p][1] != b, list(_P).index(p)))
    rel = "".join(f'<a href="{kit.url(lang, p)}">{E(label(p, lang))}</a>' for p in same[:8])
    if slug in ("pdf-to-md", "pdf-to-jpg", "docx-to-md", "docx-to-html"): rel += f'<a href="https://textavera.disserio.com/{lang}/scan-to-word/">{E(s["scan"])}</a>'
    step2 = w["s2o"] if act in ("split", "merge") else w["s2"]
    return f"""<section class="c-hero c-hero-p"><div class="c-gridlines" aria-hidden="true"></div><h1>{E(h1)}</h1><p class="c-lead">{E(keep.split(". ")[0].rstrip(".") + ".")}</p></section>
{tray(s)}
<section class="c-two"><div><h2>{E(w['keep'])}</h2><p>{E(keep)}</p></div><div><h2>{E(w['lose'])}</h2><p>{E(lose)}</p></div></section>
<section class="c-how"><h2>{E(w['how'])}</h2><ol><li>{E(w['s1'])}</li><li>{E(step2)}</li><li>{E(w['s3'])}</li></ol><div><h3>{E(s['priv_h'])}</h3><p>{E(s['priv_p'])}</p></div></section>
<section class="c-rel"><h2>{E(w['rel'])}</h2><div>{rel}<a class="c-all" href="{kit.url(lang)}#formats">{E(w['all'])} →</a></div></section>"""


# Открытый код, на котором всё работает: лицензии требуют назвать авторов и дать ссылку на исходники.
OPEN = '<p class="c-open">' + " · ".join(f'<a href="{u}" rel="nofollow noopener" target="_blank">{n}</a>' for n, u in (("Pandoc, GPL-2.0+", "https://github.com/pandoc/pandoc-wasm"), ("pdf-lib, MIT", "https://github.com/Hopding/pdf-lib"), ("PDF.js, Apache-2.0", "https://github.com/mozilla/pdf.js"), ("docx-preview, Apache-2.0", "https://github.com/VolodymyrBaydalka/docxjs"), ("libheif, LGPL-3.0", "https://github.com/catdad-experiments/libheif-js"), ("UTIF, MIT", "https://github.com/photopea/UTIF.js"))) + '</p>'


def page_body(s, lang, p):
    if p == "barcode":
        return f"""<section class="c-hero c-hero-s"><div class="c-gridlines" aria-hidden="true"></div><h1>{E(s['bc_h1'])}</h1><p class="c-lead">{E(s['bc_lead'])}</p></section>
<section class="c-bc"><div class="c-bc-form"><label class="c-opt">{E(s['bc_type'])}<select id="bt"><option value="CODE128">Code 128</option><option value="EAN13">EAN-13</option><option value="EAN8">EAN-8</option><option value="CODE39">Code 39</option><option value="ITF">ITF</option></select></label>
<label class="c-opt">{E(s['bc_value'])}<input id="bv" value="4600000000003" autocomplete="off"></label><label class="c-opt">{E(s['bc_w'])}<input id="bw" type="number" min="1" max="6" value="2"></label><label class="c-opt">{E(s['bc_hgt'])}<input id="bh" type="number" min="30" max="300" value="110"></label></div>
<div class="c-bc-out"><canvas id="bcv"></canvas><p class="c-live" id="bo" role="status" aria-live="polite"></p><button type="button" class="c-run" id="bd">{E(s['bc_dl'])}</button></div>
<p class="c-note">{E(s['bc_note'])}</p></section>"""
    h1, lead = (s["pdf_h1"], s["pdf_lead"]) if p == "pdf" else (s["img_h1"], s["img_lead"]) if p == "image-format" else (s["h1"], s["lead"])
    quick = [("to:docx", "MD → DOCX", ".md,.markdown"), ("to:md", "DOCX → MD", ".docx,.doc,.odt,.rtf"), ("to:pdf", "EPUB · FB2 → PDF", ".epub,.fb2,.zip"), ("to:xlsx", "CSV → XLSX", ".csv,.tsv"), ("jpg", "HEIC → JPG", ".heic,.heif"), ("compress", "PDF ↓ MB", ".pdf")]
    if p == "image-format": quick = [("jpg", "PNG → JPG", ".png"), ("jpg", "WEBP → JPG", ".webp"), ("jpg", "HEIC → JPG", ".heic,.heif"), ("png", "SVG → PNG", ".svg"), ("ico", "PNG → ICO", ".png,.svg"), ("img2pdf", "JPG → PDF", "image/*")]
    if p == "pdf": quick = [("merge", "PDF + PDF", ".pdf"), ("split", "PDF ÷ 1–3", ".pdf"), ("compress", "PDF ↓ MB", ".pdf"), ("pdf2img", "PDF → JPG", ".pdf"), ("to:md", "PDF → MD", ".pdf"), ("rotate", "PDF ↻ 90°", ".pdf")]
    q = "".join(f'<li><button type="button" data-quick="{a}" data-accept="{x}">{E(t)}</button></li>' for a, t, x in quick)
    faq = "".join(f"<details><summary>{E(s['q'+str(i)])}</summary><p>{E(s['a'+str(i)])}</p></details>" for i in range(1, 5))
    rel = (f'<section class="c-rel"><h2>{E(s["related"])}</h2><div><a href="https://images.disserio.com/{"" if lang == "en" else lang + "/"}">{E(s["rel_images"])} →</a>'
           f'<a href="https://textavera.disserio.com/{lang}/scan-to-word/">{E(s["scan"])} →</a>' + (f'<a href="{kit.url(lang, "barcode")}">{E(s["nav_barcode"])} →</a>' if p != "barcode" else "") + '</div></section>')
    return f"""<section class="c-hero"><div class="c-gridlines" aria-hidden="true"></div>
<h1>{E(h1)}</h1><p class="c-lead">{E(lead)}</p><ul class="c-quick" aria-label="{E(s['popular'])}">{q}</ul></section>
{tray(s)}
{formats(s, lang)}
<section class="c-two"><div><h2>{E(s['priv_h'])}</h2><p>{E(s['priv_p'])}</p>{OPEN}</div><div><h2>{E(s['lim_h'])}</h2><p>{E(s['lim_p'])}</p></div></section>
<section class="c-faq" id="faq"><h2>{E(s['faq_h'])}</h2>{faq}</section>{rel}"""


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    fd = os.path.join(d, "vendor", "fonts"); os.makedirs(fd, exist_ok=True)   # буквы для PDF (OFL), адрес зашит в light.js
    for f in os.listdir(FONT_DIR): shutil.copy(os.path.join(FONT_DIR, f), os.path.join(fd, f))
    lib = {n: f"/assets/lib/{n}.js?v={ahash}" for n in LIB}
    parts = sorted(f for f in os.listdir(os.path.join(HERE, "assets", "lib")) if f.startswith("pandoc-"))
    lib["pandoc"] = {"parts": [f"/assets/lib/{f}" for f in parts], "size": sum(os.path.getsize(os.path.join(HERE, "assets", "lib", f)) for f in parts)}
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["inter-tight-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang) + "#formats", s["nav_formats"]), (kit.url(lang, "pdf"), "PDF"), (kit.url(lang, "image-format"), s["g_pic"]), (kit.url(lang, "barcode"), s["nav_barcode"])]
        for p in PAGES + _PAIRS.get(lang, []):
            rel = kit.url(lang, p); pair = _P.get(p); w = _W.get(lang)
            title, desc = (w[p][1] if p in w else w["t"].format(a=pair[0], b=pair[1]), (w["d"].format(a=pair[0], b=pair[1], k=pair[5][lang][0]) if p not in w else pair[5][lang][0])[:200].rsplit(" ", 1)[0].rstrip(",:;") + "…") if pair else {"": (s["t_home"], s["d_home"]), "pdf": (s["pdf_t"], s["pdf_d"]), "image-format": (s["img_t"], s["img_d"]), "barcode": (s["bc_t"], s["bc_d"])}[p]
            ok = is_indexable(u, rel, page_indexable)
            ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
                   "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
            if p != "barcode" and not pair:
                ld.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": s[f"q{i}"], "acceptedAnswer": {"@type": "Answer", "text": s[f"a{i}"]}} for i in range(1, 5)]})
            cdata = {"s": {k: v for k, v in s.items() if not k.startswith(("t_", "d_", "q", "a1", "a2", "a3", "a4", "priv", "lim", "faq", "formats", "bc_t", "bc_d", "pdf_t", "pdf_d", "img_t", "img_d"))},
                     "prefer": [pair[2]] if pair else {"pdf": ["merge", "split"], "image-format": ["jpg", "webp"]}.get(p, []), "auto": bool(pair), "lib": lib}
            scripts = (f'<script>window.__C={json.dumps(cdata, ensure_ascii=False)}</script><script src="/assets/convert.js?v={ahash}" defer></script>' if p != "barcode"
                       else f'<script>window.__C={json.dumps({"s": {k: s[k] for k in ("bc_ok", "bc_bad")}}, ensure_ascii=False)}</script><script src="/assets/vendor/JsBarcode.all.min.js" defer></script><script src="/assets/barcode.js?v={ahash}" defer></script>')
            site["scripts_html"] = scripts
            html = kit.doc(site=site, lang=lang, path=p, title=title, desc=desc, body=pair_body(lang, p) if pair else page_body(s, lang, p), robots="index,follow" if ok else "noindex,nofollow",
                           langs=[l for l in LANGS if p in _PAIRS.get(l, [])] if pair else LANGS, ahash=ahash, nav=nav, ld=ld, body_class="convert")
            dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
            open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
            out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
