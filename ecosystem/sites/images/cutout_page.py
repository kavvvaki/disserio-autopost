"""Страница /cutout/ на images.disserio.com: удаление фона в браузере (U²-Netp + ONNX Runtime Web), пакеты и ZIP.
Без отправки файлов на сервер. Индексация закрыта до решения владельца (robots всегда noindex)."""
import html, json, os, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
E = html.escape
HOST = "images.disserio.com"
LANGS = ["en", "ru", "kk"]

I18N = {
 "en": {
  "title": "Remove image background in your browser — batch and ZIP | Cutout", "desc": "Cut out backgrounds from many photos at once, upload a ZIP, download a ZIP. Files never leave your device.",
  "h1": "Cut out backgrounds. Photos stay on your device.", "lead": "Drop one photo, a whole folder or a ZIP. Pick one preset for the whole batch and download a clean ZIP.",
  "p1": "Runs in your browser: check the Network tab, no photo is uploaded", "p2": "Batches and ZIP in and out, one preset for all photos", "p3": "Brush to fix edges, soft shadow, square canvas for marketplaces",
  "dz1": "Drop photos or a ZIP here", "dz2": "or click to choose · JPG, PNG, WebP, AVIF, GIF, BMP · you can paste from clipboard",
  "run": "Remove backgrounds", "stop": "Stop", "more": "Add more", "dl1": "Download this", "dlz": "Download all (ZIP)", "edit": "Fix edges", "editdone": "Done",
  "compare": "Before / after", "bgh": "Background", "bg_t": "Transparent", "bg_w": "White", "bg_b": "Black", "bg_c": "Color", "edgeh": "Edge", "th": "Threshold", "soft": "Softness", "shr": "Shrink edge",
  "outh": "Output", "crop": "Crop to subject", "pad": "Padding %", "sq": "Square canvas", "shadow": "Soft shadow", "size": "Long side px (0 = original)", "fmt": "Format", "qual": "Quality",
  "brush": "Brush", "erase": "Erase", "keep": "Restore", "bsize": "Size",
  "quota": "Free today: {n} of {m} photos", "cnt": "{d} of {n} ready", "unzip": "Unpacking {n}…", "skipped": "Skipped files that are not images: {n}", "added": "Added: {n}", "nothing": "Nothing to process",
  "model": "Loading the fast model once (about 5 MB)…", "modelhd": "Loading the HD model once (about 90 MB, cached afterwards)…", "hdfail": "HD model did not start on this device, switched to Fast.", "mdl": "Mode", "mdl_hd": "HD (precise edges, slower)", "mdl_fast": "Fast (lighter, rougher)", "work": "Processing {i} of {n}…", "finished": "Done: {n} photos", "zipping": "Packing {i} of {n}…", "zipped": "ZIP ready: {n} files",
  "s_new": "waiting", "s_work": "working", "s_done": "ready", "s_err": "error", "remove": "Remove",
  "pw_none": "The free limit for today is used up. {n} photos are waiting. Choose a pack below.", "pw_part": "Free photos for today ended. {n} more photos wait for a pack.", "pw_close": "Close",
  "packh": "Packs for more photos", "packlead": "Free: 5 photos a day. Packs are being prepared; prices will be announced before payments open. Tell us which pack you need and we will write when it is ready.", "photos": "photos", "ask": "Notify me",
  "mailbody": "I want a pack of {n} photos.", "privh": "Why it is private", "privb1": "No upload", "privt1": "The model runs inside your browser. Open the Network tab while processing: only the model file is downloaded.",
  "privb2": "Your limits", "privt2": "The model is small and fast. Hair, glass and thin details can need the brush; we show where, never hide it.", "privb3": "Your images only", "privt3": "Use it for your own photos or those you have rights to. Do not remove marks from other people's work.",
  "theme": "Theme", "back": "Photos for marketplaces", "foot": "© DISSERIO. Model U²-Net-P (Apache-2.0), ONNX Runtime Web (MIT), JSZip (MIT)."},
 "ru": {
  "title": "Удаление фона с фото в браузере — пакеты и ZIP | Cutout", "desc": "Вырезайте фон сразу у многих фото, загружайте ZIP и скачивайте ZIP. Файлы не покидают устройство.",
  "h1": "Вырежем фон. Фото остаются на вашем устройстве.", "lead": "Бросьте одно фото, папку или ZIP. Выберите один пресет на всю партию и скачайте чистый ZIP.",
  "p1": "Работает в браузере: откройте вкладку Network, ни одно фото не загружается", "p2": "Пакеты и ZIP на входе и выходе, один пресет на все фото", "p3": "Кисть для доводки краёв, мягкая тень, квадратный холст для маркетплейсов",
  "dz1": "Бросьте сюда фото или ZIP", "dz2": "или нажмите и выберите · JPG, PNG, WebP, AVIF, GIF, BMP · можно вставить из буфера",
  "run": "Убрать фон", "stop": "Стоп", "more": "Добавить ещё", "dl1": "Скачать это", "dlz": "Скачать всё (ZIP)", "edit": "Поправить края", "editdone": "Готово",
  "compare": "До / после", "bgh": "Фон", "bg_t": "Прозрачный", "bg_w": "Белый", "bg_b": "Чёрный", "bg_c": "Цвет", "edgeh": "Край", "th": "Порог", "soft": "Мягкость", "shr": "Сжать край",
  "outh": "Результат", "crop": "Обрезать по предмету", "pad": "Поля, %", "sq": "Квадратный холст", "shadow": "Мягкая тень", "size": "Длинная сторона, px (0 = как есть)", "fmt": "Формат", "qual": "Качество",
  "brush": "Кисть", "erase": "Стереть", "keep": "Вернуть", "bsize": "Размер",
  "quota": "Бесплатно сегодня: {n} из {m} фото", "cnt": "Готово {d} из {n}", "unzip": "Распаковываю {n}…", "skipped": "Пропущено файлов, которые не картинки: {n}", "added": "Добавлено: {n}", "nothing": "Нечего обрабатывать",
  "model": "Один раз загружаю быструю модель (около 5 МБ)…", "modelhd": "Один раз загружаю HD-модель (около 90 МБ, потом из кэша)…", "hdfail": "HD-модель не запустилась на этом устройстве, включён режим «Быстро».", "mdl": "Режим", "mdl_hd": "HD (точные края, медленнее)", "mdl_fast": "Быстро (легче, грубее)", "work": "Обрабатываю {i} из {n}…", "finished": "Готово: {n} фото", "zipping": "Упаковываю {i} из {n}…", "zipped": "ZIP готов: {n} файлов",
  "s_new": "ждёт", "s_work": "в работе", "s_done": "готово", "s_err": "ошибка", "remove": "Убрать",
  "pw_none": "Бесплатный лимит на сегодня исчерпан. Ждут {n} фото. Выберите пакет ниже.", "pw_part": "Бесплатные фото на сегодня закончились. Ещё {n} фото ждут пакета.", "pw_close": "Закрыть",
  "packh": "Пакеты для большего числа фото", "packlead": "Бесплатно: 5 фото в день. Пакеты готовятся; цены объявим до открытия оплаты. Напишите, какой пакет нужен, мы сообщим, когда он будет готов.", "photos": "фото", "ask": "Сообщите мне",
  "mailbody": "Хочу пакет на {n} фото.", "privh": "Почему это приватно", "privb1": "Без загрузки", "privt1": "Модель работает внутри браузера. Откройте вкладку Network во время обработки: скачивается только файл модели.",
  "privb2": "Честно о границах", "privt2": "Модель небольшая и быстрая. Волосы, стекло и тонкие детали могут потребовать кисти; мы это показываем, а не скрываем.", "privb3": "Только ваши изображения", "privt3": "Используйте для своих фото или тех, на которые есть права. Не удаляйте знаки с чужих работ.",
  "theme": "Тема", "back": "Фото для маркетплейсов", "foot": "© DISSERIO. Модель U²-Net-P (Apache-2.0), ONNX Runtime Web (MIT), JSZip (MIT)."},
 "kk": {
  "title": "Суреттен фонды браузерде жою — пакеттер және ZIP | Cutout", "desc": "Көп суреттің фонын бірден кесіңіз, ZIP жүктеңіз және ZIP алыңыз. Файлдар құрылғыдан шықпайды.",
  "h1": "Фонды кесеміз. Суреттер сіздің құрылғыңызда қалады.", "lead": "Бір сурет, қалта немесе ZIP салыңыз. Бүкіл топқа бір баптау таңдап, таза ZIP алыңыз.",
  "p1": "Браузерде жұмыс істейді: Network қойындысын ашыңыз, бірде-бір сурет жүктелмейді", "p2": "Кіру және шығу кезінде топтар мен ZIP, барлық суретке бір баптау", "p3": "Жиектерді түзететін қылқалам, жұмсақ көлеңке, маркетплейске шаршы кенеп",
  "dz1": "Суреттерді немесе ZIP-ті осы жерге тастаңыз", "dz2": "немесе басып таңдаңыз · JPG, PNG, WebP, AVIF, GIF, BMP · буферден қоюға болады",
  "run": "Фонды жою", "stop": "Тоқтату", "more": "Тағы қосу", "dl1": "Мынаны жүктеу", "dlz": "Барлығын жүктеу (ZIP)", "edit": "Жиектерді түзету", "editdone": "Дайын",
  "compare": "Дейін / кейін", "bgh": "Фон", "bg_t": "Мөлдір", "bg_w": "Ақ", "bg_b": "Қара", "bg_c": "Түс", "edgeh": "Жиек", "th": "Шек", "soft": "Жұмсақтық", "shr": "Жиекті қысу",
  "outh": "Нәтиже", "crop": "Нысан бойынша қию", "pad": "Өріс, %", "sq": "Шаршы кенеп", "shadow": "Жұмсақ көлеңке", "size": "Ұзын қабырға, px (0 = өзгеріссіз)", "fmt": "Пішім", "qual": "Сапа",
  "brush": "Қылқалам", "erase": "Өшіру", "keep": "Қайтару", "bsize": "Өлшем",
  "quota": "Бүгін тегін: {m} суреттің {n}-і", "cnt": "Дайын {d} / {n}", "unzip": "{n} ашылуда…", "skipped": "Сурет емес файлдар өткізілді: {n}", "added": "Қосылды: {n}", "nothing": "Өңдейтін ештеңе жоқ",
  "model": "Жылдам модель бір рет жүктелуде (шамамен 5 МБ)…", "modelhd": "HD модель бір рет жүктелуде (шамамен 90 МБ, кейін кэштен)…", "hdfail": "HD модель бұл құрылғыда іске қосылмады, «Жылдам» режимі қосылды.", "mdl": "Режим", "mdl_hd": "HD (дәл жиектер, баяуырақ)", "mdl_fast": "Жылдам (жеңіл, дөрекірек)", "work": "{n} ішінен {i} өңделуде…", "finished": "Дайын: {n} сурет", "zipping": "{n} ішінен {i} буылуда…", "zipped": "ZIP дайын: {n} файл",
  "s_new": "күтуде", "s_work": "жұмыста", "s_done": "дайын", "s_err": "қате", "remove": "Алып тастау",
  "pw_none": "Бүгінгі тегін шек біткен. {n} сурет күтуде. Төменнен пакет таңдаңыз.", "pw_part": "Бүгінгі тегін суреттер аяқталды. Тағы {n} сурет пакетті күтуде.", "pw_close": "Жабу",
  "packh": "Көбірек сурет үшін пакеттер", "packlead": "Тегін: күніне 5 сурет. Пакеттер дайындалуда; төлем ашылмай тұрып бағасын жариялаймыз. Қай пакет керек екенін жазыңыз, дайын болғанда хабарлаймыз.", "photos": "сурет", "ask": "Маған хабарлаңыз",
  "mailbody": "{n} суреттік пакет керек.", "privh": "Неге бұл құпия", "privb1": "Жүктеусіз", "privt1": "Модель браузердің ішінде жұмыс істейді. Өңдеу кезінде Network қойындысын ашыңыз: тек модель файлы жүктеледі.",
  "privb2": "Шектеулер туралы шын сөз", "privt2": "Модель шағын әрі жылдам. Шаш, шыны және жұқа бөлшектерге қылқалам керек болуы мүмкін; біз оны жасырмай көрсетеміз.", "privb3": "Тек өзіңіздің суреттеріңіз", "privt3": "Өз суреттеріңізге немесе құқығыңыз бар суреттерге пайдаланыңыз. Басқалардың жұмысынан белгілерді жоймаңыз.",
  "theme": "Тақырып", "back": "Маркетплейске арналған суреттер", "foot": "© DISSERIO. U²-Net-P моделі (Apache-2.0), ONNX Runtime Web (MIT), JSZip (MIT)."},
}


def url(lang):
    return ("" if lang == "en" else f"/{lang}") + "/cutout/"


def page(lang, ahash):
    s = I18N[lang]; e = lambda k: E(s[k])
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="https://{HOST}{url(l)}">' for l in LANGS) + f'<link rel="alternate" hreflang="x-default" href="https://{HOST}{url("en")}">'
    langs = "".join(f'<a href="{url(l)}"{" aria-current=page" if l == lang else ""} hreflang="{l}">{l.upper()}</a>' for l in LANGS)
    swatches = "".join(f'<button type="button" data-bg="{k}" class="{c}" aria-pressed="{"true" if k == "transparent" else "false"}" aria-label="{e(lbl)}" title="{e(lbl)}" style="{st}"></button>' for k, c, lbl, st in [
        ("transparent", "tr", "bg_t", ""), ("white", "", "bg_w", "background:#fff"), ("black", "", "bg_b", "background:#000"), ("color", "", "bg_c", "background:linear-gradient(135deg,#E8A33D,#C6552B)")] for lbl in [None] if False) if False else "".join(
        f'<button type="button" data-bg="{k}" class="{c}" aria-pressed="{"true" if k == "transparent" else "false"}" aria-label="{E(s[lbl])}" title="{E(s[lbl])}" style="{st}"></button>' for k, c, lbl, st in [
            ("transparent", "tr", "bg_t", ""), ("white", "", "bg_w", "background:#fff"), ("black", "", "bg_b", "background:#000"), ("color", "", "bg_c", "background:linear-gradient(135deg,#E8A33D,#C6552B)")])
    return f"""<!doctype html><html lang="{lang}" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e("title")}</title><meta name="description" content="{e("desc")}"><meta name="robots" content="noindex,nofollow"><link rel="canonical" href="https://{HOST}{url(lang)}">{alts}
<link rel="preload" href="/assets/f/golos-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/cutout/cutout.css?v={ahash}"></head>
<body><a class="hide" href="#studio">·</a>
<header class="top"><a class="brand" href="{url(lang)}">Cut<b>out</b></a><nav aria-label="nav"><a href="{"/" if lang == "en" else "/" + lang + "/"}">{e("back")}</a>{langs}<button type="button" id="theme">{e("theme")}</button></nav></header>
<main><div class="wrap">
<section class="hero"><div><h1>{e("h1")}</h1><p class="lead">{e("lead")}</p><ul class="pts"><li>{e("p1")}</li><li>{e("p2")}</li><li>{e("p3")}</li></ul></div>
<div class="drop" id="drop" tabindex="0" role="button" aria-label="{e("dz1")}"><div><strong>{e("dz1")}</strong><span>{e("dz2")}</span></div></div></section>
<input type="file" id="file" accept="image/*,.zip,application/zip" multiple hidden>
<section class="studio" id="studio" aria-label="Cutout">
<div class="bar"><button class="btn pri" type="button" id="run">{e("run")}</button><button class="btn hide" type="button" id="stop">{e("stop")}</button><button class="btn" type="button" id="more">{e("more")}</button><span class="sp"></span><span class="mono" id="cnt"></span><span class="mono" id="quota"></span></div>
<div class="prog" id="prog"><i></i></div><div class="status" id="status" role="status"></div><div class="hide" id="live" aria-live="polite"></div>
<div class="grid2"><div class="stage"><div class="view" id="view"></div><div class="bar" style="margin:12px 0 0"><label><input type="checkbox" id="cmp" checked> {e("compare")}</label><span class="sp"></span>
<button class="btn" type="button" id="edit-btn" disabled>{e("edit")}</button><button class="btn" type="button" id="dl-one" disabled>{e("dl1")}</button><button class="btn pri" type="button" id="dl-zip" disabled>{e("dlz")}</button></div>
<div class="panel hide" id="edit" style="margin-top:12px"><h3>{e("brush")}</h3><div class="bar"><button class="btn" type="button" id="b-erase" aria-pressed="true">{e("erase")}</button><button class="btn" type="button" id="b-keep" aria-pressed="false">{e("keep")}</button><label class="row" style="margin:0">{e("bsize")} <input type="range" id="b-size" min="8" max="160" value="40"></label><span class="sp"></span><button class="btn pri" type="button" id="edit-done">{e("editdone")}</button></div></div>
<div class="sheet" id="sheet"></div></div>
<div class="side"><div class="panel"><h3>{e("bgh")}</h3><div class="sw" id="sw">{swatches}</div><div class="row" style="margin-top:10px"><input type="color" id="color" class="hide" value="#f4f1ea" aria-label="{e("bg_c")}"></div><label class="row"><input type="checkbox" id="shadow"> {e("shadow")}</label></div>
<div class="panel"><h3>{e("edgeh")}</h3><div class="row"><label for="th">{e("th")}</label><input type="range" id="th" min="10" max="90" value="50"></div><div class="row"><label for="soft">{e("soft")}</label><input type="range" id="soft" min="1" max="60" value="14"></div><div class="row"><label for="shr">{e("shr")}</label><input type="range" id="shr" min="-30" max="60" value="0"></div></div>
<div class="panel"><h3>{e("outh")}</h3><label class="row"><input type="checkbox" id="crop" checked> {e("crop")}</label><div class="row"><label for="pad">{e("pad")}</label><input type="range" id="pad" min="0" max="40" value="6"></div><label class="row"><input type="checkbox" id="sq"> {e("sq")}</label>
<div class="row"><label for="model">{e("mdl")}</label><select id="model"><option value="hd">{e("mdl_hd")}</option><option value="fast">{e("mdl_fast")}</option></select></div><div class="row"><label for="size">{e("size")}</label><input type="number" id="size" min="0" max="8192" value="0"></div><div class="row"><label for="fmt">{e("fmt")}</label><select id="fmt"><option value="png">PNG</option><option value="webp">WebP</option><option value="jpg">JPG</option></select></div><div class="row hide" id="qrow"><label for="q">{e("qual")}</label><input type="range" id="q" min="40" max="100" value="92"></div></div></div></div></section>
<section class="sec"><h2>{e("packh")}</h2><p class="lead" style="max-width:48em">{e("packlead")}</p><div class="packs" id="packs"></div></section>
<section class="sec"><h2>{e("privh")}</h2><div class="priv"><div><b>{e("privb1")}</b>{e("privt1")}</div><div><b>{e("privb2")}</b>{e("privt2")}</div><div><b>{e("privb3")}</b>{e("privt3")}</div></div></section>
<footer class="foot">{e("foot")}</footer></div></main>
<div class="modal" id="modal" role="dialog" aria-modal="true" aria-labelledby="pw-h"><div class="box"><h3 id="pw-h">{e("packh")}</h3><p id="pw-text"></p><p style="color:var(--mut);font-size:14px">{e("packlead")}</p><button class="btn pri" type="button" id="pw-close">{e("pw_close")}</button></div></div>
<script>window.CUTOUT_I18N={json.dumps(I18N, ensure_ascii=False).replace("</", "<\\/")};</script>
<script src="/assets/cutout/lib/jszip.min.js"></script><script src="/assets/cutout/lib/ort.wasm.min.js"></script><script src="/assets/cutout/cutout.js?v={ahash}" defer></script></body></html>"""


def build(d, ahash):
    out = []
    for lang in LANGS:
        p = os.path.join(d, url(lang).strip("/"))
        os.makedirs(p, exist_ok=True)
        open(os.path.join(p, "index.html"), "w", encoding="utf-8").write(page(lang, ahash))
        out.append(url(lang))
    return out
