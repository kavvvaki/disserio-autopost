"""Всплывающая реклама сайтов услуг: родной Social Bar Adsterra, у каждого сайта свой ключ (ecosystem/ads.json).
Правила владельца — DISSERIO/DEVELOPMENT/WORK_SPLIT.md, раздел 4. Код показа один на всю экосистему: он берётся из
portfolio/tools/adx.mjs (const bar), здесь не дублируется. disserio.com, оплата и вход сюда не входят."""
import json, os, re

ROOT = os.path.dirname(os.path.abspath(__file__))
KEYS = json.load(open(os.path.join(ROOT, "ads.json"), encoding="utf-8"))
import subprocess
_T = os.path.join(os.path.dirname(ROOT), "portfolio", "tools", "adx.mjs")
_J = json.loads(subprocess.run(["node", "--input-type=module", "-e", "const m=await import(process.argv[1]);process.stdout.write(JSON.stringify({bar:m.bar,gate:m.gate,host:m.HOST,ask:m.CONSENT}))", "file://" + _T], capture_output=True, text=True, check=True, encoding="utf-8").stdout)
BAR, GATE, HOST, ASK = _J["bar"], _J["gate"], _J["host"], _J["ask"]
AGAIN = "localStorage.removeItem('adx-consent');this.textContent='\u2713 '+this.textContent;this.disabled=true"  # без фигурных скобок: проверка страниц считает их забытым шаблоном
NOTE = {
    "ru": "На сайте есть реклама Adsterra, она может использовать cookie.", "kk": "Сайтта Adsterra жарнамасы бар, ол cookie қолдануы мүмкін.",
    "en": "This site shows Adsterra ads, which may use cookies.", "uk": "На сайті є реклама Adsterra, вона може використовувати cookie.",
    "es": "Este sitio muestra anuncios de Adsterra, que pueden usar cookies.", "pt": "Este site exibe anúncios da Adsterra, que podem usar cookies.",
    "de": "Diese Website zeigt Anzeigen von Adsterra, die Cookies verwenden können.", "fr": "Ce site affiche des publicités Adsterra, qui peuvent utiliser des cookies.",
    "it": "Questo sito mostra annunci Adsterra, che possono usare cookie.", "pl": "Serwis wyświetla reklamy Adsterra, które mogą używać plików cookie.",
    "tr": "Bu sitede çerez kullanabilen Adsterra reklamları gösterilir.", "vi": "Trang này hiển thị quảng cáo Adsterra, có thể dùng cookie.",
    "id": "Situs ini menampilkan iklan Adsterra yang dapat memakai cookie.", "zh": "本站展示 Adsterra 广告，广告可能使用 Cookie。",
    "ja": "このサイトには Adsterra の広告が表示され、Cookie が使われることがあります。", "ko": "이 사이트에는 쿠키를 사용할 수 있는 Adsterra 광고가 표시됩니다.",
    "ar": "يعرض هذا الموقع إعلانات Adsterra التي قد تستخدم ملفات تعريف الارتباط.",
}


def inject(site_dir, uid):
    """Во все готовые страницы сайта, кроме 404: код перед </body> и строка о рекламе в подвале. Возвращает число страниц."""
    key = KEYS.get(uid)
    if not key: return 0
    if not re.fullmatch(r"[0-9a-f]{32}", key): raise SystemExit(f"ads.json: неверный ключ {uid}")
    n = 0
    for root, _, files in os.walk(site_dir):
        for f in files:
            if not f.endswith(".html") or f == "404.html": continue
            p = os.path.join(root, f); s = open(p, encoding="utf-8").read()
            if "</body>" not in s: continue
            lang = (re.search(r'<html[^>]*\blang="([a-z]+)', s) or [0, "en"])[1]
            ask = ASK.get(lang, ASK["en"])
            note = f'<p class="ad-note" style="margin:12px 0 0;font-size:13px;opacity:.75">{NOTE.get(lang, NOTE["en"])} <button type="button" style="border:0;background:none;padding:6px 0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer" onclick="{AGAIN}">{ask[4]}</button></p>'
            i = s.rfind("</footer>")
            if i >= 0:
                j = s.rfind("</div>", 0, i); at = j if j >= 0 and not s[j + 6:i].strip() else i
                s = s[:at] + note + s[at:]
            else:   # у сайта нет подвала (images): строка в самом низу страницы
                k = s.rfind("</body>"); s = s[:k] + note.replace("margin:12px 0 0", "margin:0;padding:14px 16px;text-align:center") + s[k:]
            k = s.rfind("</body>")
            s = s[:k] + f'<script>navigator.webdriver||({GATE})({json.dumps(ask[:3], ensure_ascii=False)},function(){{({BAR})("{HOST}","{key}")}})</script>\n' + s[k:]  # робот проверки рекламу не грузит: ложных показов нет
            open(p, "w", encoding="utf-8", newline="\n").write(s); n += 1
    return n
