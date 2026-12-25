"""cad.disserio.com — «рабочее поле САПР»: тёмный вьюпорт с осями и сеткой во всю ширину, слева виды и режимы,
справа свойства модели; разрез и замер. Пример (кронштейн) строится сразу, чтобы поле не было пустым."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit")); sys.path.insert(0, HERE)
import kit  # noqa: E402
from t_cad import S  # noqa: E402

E = kit.E
UID = "cad"
PAGES = [""]
OWN_PAGES = True
FONTS = [("IBM Plex Sans", "ibm-plex-sans"), ("IBM Plex Mono", "ibm-plex-mono")]
LIGHT = {"bg": "#e9ecef", "fg": "#15171a", "accent": "#0c8599", "link": "#0b7285", "onacc": "#ffffff"}
DARK = {"bg": "#15171a", "fg": "#e3e5e8", "accent": "#22b8cf", "link": "#66d9e8", "onacc": "#15171a"}
MATS = ["pla", "petg", "abs", "nylon", "resin", "steel", "alu", "brass"]


def records(u):
    pages = u.get("pages", {})
    return {kit.url(l, p): (u.get("home") if (l == "ru" and not p) else pages.get("/".join(x for x in (l if l != "ru" else "", p) if x))) for l in LANGS for p in PAGES}


def is_indexable(u, rel, page_indexable):
    return page_indexable(u, records(u).get(rel))


def viewer(s, lang):
    vb = lambda k, lab: f'<button type="button" class="c-tb" data-view="{k}" title="{E(lab)}">{E(lab)}</button>'
    mb = lambda k, lab, on=False: f'<button type="button" class="c-tb" data-mode="{k}" aria-pressed="{str(on).lower()}">{E(lab)}</button>'
    mats = "".join(f'<option value="{m}">{E(s["m_" + m])}</option>' for m in MATS)
    row = lambda k, idv: f'<dt>{E(s[k])}</dt><dd id="{idv}">—</dd>'
    return f"""<section class="c-hero"><h1>{E(s['h1'])}</h1><p class="c-lead">{E(s['lead'])}</p></section>
<section class="c-app" data-page="view">
<div class="c-bar"><label class="c-btn c-primary">{E(s['open'])}<input type="file" id="c-file" accept=".step,.stp,.iges,.igs,.brep,.stl,.obj,.glb,.gltf,.ply,.3mf,.dxf,.dwg" hidden></label>
 <button type="button" class="c-btn" id="c-sample">{E(s['sample'])}</button><span class="c-fname" id="c-fname"></span>
 <span class="c-exp">{E(s['export'])}: <button type="button" class="c-btn" data-exp="stl">STL</button><button type="button" class="c-btn" data-exp="obj">OBJ</button><button type="button" class="c-btn" data-exp="glb">GLB</button></span></div>
<div class="c-body">
 <div class="c-tools" role="toolbar" aria-label="{E(s['nav_view'])}">{vb('iso', s['v_iso'])}{vb('front', s['v_front'])}{vb('top', s['v_top'])}{vb('right', s['v_right'])}{vb('fit', s['fit'])}<hr>
  {mb('shade', s['m_shade'])}{mb('edges', s['m_edges'], True)}{mb('wire', s['m_wire'])}<hr>
  <button type="button" class="c-tb" id="c-measure" aria-pressed="false">{E(s['measure'])}</button></div>
 <div class="c-vp" id="c-vp"><canvas id="c-cv" aria-label="3D"></canvas><div class="c-drophint" id="c-drophint">{E(s['drop'])}</div><div class="c-msg" id="c-msg" role="status"></div><div class="c-mlabel" id="c-mlabel" hidden></div><div class="c-axes" aria-hidden="true"><canvas id="c-axes" width="96" height="96"></canvas></div></div>
 <aside class="c-props"><h2>{E(s['props'])}</h2><dl>{row('file', 'p-file')}{row('tris', 'p-tris')}{row('size', 'p-size')}{row('volume', 'p-vol')}{row('area', 'p-area')}{row('closed', 'p-closed')}</dl>
  <label class="c-f"><span>{E(s['units'])}</span><select id="c-units"><option value="1">{E(s['u_mm'])}</option><option value="1000">{E(s['u_m'])}</option><option value="25.4">{E(s['u_in'])}</option></select></label>
  <div class="c-two"><label class="c-f"><span>{E(s['material'])}</span><select id="c-mat">{mats}</select></label><label class="c-f"><span>{E(s['infill'])}</span><select id="c-fill"><option value="1">100 %</option><option value="0.5">50 %</option><option value="0.2" selected>20 %</option><option value="0.1">10 %</option></select></label></div>
  <dl>{row('mass', 'p-mass')}</dl><p class="c-note">{E(s['mass_note'])}</p>
  <div class="c-sec"><label class="c-chk"><input type="checkbox" id="c-sec"> {E(s['section'])}</label><select id="c-secax" aria-label="{E(s['axis'])}"><option>X</option><option>Y</option><option selected>Z</option></select><input type="range" id="c-secpos" min="0" max="1000" value="500" aria-label="{E(s['section'])}"></div>
  <div class="c-layers" id="c-layers" hidden><h3>{E(s['layers'])}</h3><div id="c-laylist"></div></div></aside>
</div><p class="c-note">{E(s['local'])}</p></section>"""


def tail(s, lang):
    return f"""<section class="c-help" id="help"><div><h2>{E(s['help_h'])}</h2><p>{E(s['help_p'])}</p></div><div>{kit.lead_form(lang, "cad-help", fields=("name", "contact", "message"), placeholder=s['help_ph'])}</div></section>"""


def related(s, lang):
    sfx = "" if lang == "ru" else lang + "/"
    L = [("https://3d.disserio.com/" + sfx, s["rel_3d"]), ("https://engineering.disserio.com/" + sfx, s["rel_eng"]), ("https://plant.disserio.com/" + sfx, s["rel_plant"])]
    return f'<section class="c-rel"><h2>{E(s["related"])}</h2><div>' + "".join(f'<a href="{h}">{E(t)}</a>' for h, t in L) + "</div></section>"


def build(d, u, page_indexable, tools=()):
    font_css, files = kit.fonts(FONTS)
    ahash = kit.copy_assets(HERE, d, files, font_css)
    site = {"uid": UID, "name": {l: S[l]["name"] for l in LANGS}, "light": LIGHT, "dark": DARK, "preload": ["ibm-plex-sans-latin.woff2"], "sb_key": kit.sb_key()}
    out = {}
    for lang in LANGS:
        s = S[lang]
        nav = [(kit.url(lang, ""), s["nav_view"]), (kit.url(lang, "") + "#help", s["nav_help"])]
        keep = {k: v for k, v in s.items() if k not in ("t_home", "d_home")}
        rel = kit.url(lang, "")
        title, desc = s["t_home"], s["d_home"]
        ok = is_indexable(u, rel, page_indexable)
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(" | ")[0], "url": f"https://{kit.host(UID)}{rel}", "inLanguage": lang,
               "applicationCategory": "DesignApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "description": desc}]
        site["scripts_html"] = (f'<script>window.__C={json.dumps({"s": keep, "lang": lang, "v": ahash}, ensure_ascii=False)}</script>'
                                f'<script src="/assets/cad-engine.js?v={ahash}" defer></script><script type="module" src="/assets/cad.js?v={ahash}"></script>')
        html = kit.doc(site=site, lang=lang, path="", title=title, desc=desc, body=viewer(s, lang) + tail(s, lang) + related(s, lang), robots="index,follow" if ok else "noindex,nofollow",
                       langs=LANGS, ahash=ahash, nav=nav, ld=ld, body_class="cad")
        dd = os.path.join(d, rel.strip("/")); os.makedirs(dd, exist_ok=True)
        open(os.path.join(dd, "index.html"), "w", encoding="utf-8").write(html)
        out[rel] = ok
    kit.write_404(d, site, ahash)
    return out


LANGS = kit.languages(UID, globals())
