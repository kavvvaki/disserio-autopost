import re
#!/usr/bin/env python3
"""Генератор сайта Disserio. Запуск: python gen.py → папка site/ (только результат сборки, вручную не править).
Данные и цены — data.py, тексты интерфейса — i18n.py, образцы — samples.py.
Перед публикацией: python gen.py --prod (остановит сборку, если в data.py остались заглушки контактов)."""
import hashlib as _hl
import html
import json
import os
import shutil
import sys
from urllib.parse import quote
ASSET_V = _hl.md5(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'assets', 'style.css'), 'rb').read() + open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), 'assets', 'app.js'), 'rb').read()).hexdigest()[:8]

from data import (BRAND, BRAND_SUB, CITY, CURRENCY, DOMAIN, EMAIL, FAQ, GUARANTEES, HOURS, OPERATOR, PHONE, REVIEWS, SERVICES, SOAVTOR_URL,
                  SPECS, TASK_TYPES, TELEGRAM, TG_CHANNEL, BOT_USER, BOT_API, UNITS, URGENCY, WHATSAPP, WORKS)
from i18n import FAQ_T, T
from samples import FOR_SERVICE, SAMPLE
import seo_kw, seo_long

try:
    from data import GA4_ID, YM_ID
except ImportError:
    GA4_ID, YM_ID = '', ''
MITGO = '<meta name="mitgo-verification" content="4968dd25-1a39-4cea-85ba-4863716e615d">'  # площадка в Admitad (публичная метка), portfolio/tools/partners.json
try:
    from data import YANDEX_VERIFY, GOOGLE_VERIFY
except ImportError:
    YANDEX_VERIFY, GOOGLE_VERIFY = '', ''

HERE = os.path.dirname(os.path.abspath(__file__))
SC = json.load(open(os.path.join(HERE, 'semcore.json'), encoding='utf-8'))
# Все направления: наши 24 подробных + справочник семантического ядра (без дублей)
DIRS = []  # (группа, ru, kk, en, slug-страницы или '')
_seen = set()
for s in SPECS:
    DIRS.append(('', s[2], s[6], s[7], s[0])); _seen.add(s[2].lower())
for s in SC['spec']:
    if s[1] and s[1].lower() not in _seen:
        DIRS.append((s[0], s[1], s[2], s[3], '')); _seen.add(s[1].lower())
DIRS_N = len(DIRS) // 10 * 10  # «120+»
# Дисциплины (технические курсы): из справочника, группа «ВКТУ / …»
DISC = []
for row in SC['subj']:
    if row[0].startswith('ВКТУ'):
        parts = [x.strip() for x in row[4].split('|')]
        DISC.append({'name': row[1], 'kk': row[2], 'en': row[3], 'group': row[0].split('/')[-1].strip(), 'topics': parts[0::2][:14]})
OUT = os.path.join(HERE, 'site')
E = html.escape
BASE = f'https://{DOMAIN}'
PREFIX = {'ru': '', 'kk': 'kk/', 'en': 'en/'}
LANGS = ('ru', 'kk', 'en')
SVC = {s['slug']: s for s in SERVICES}
PAGES: list[str] = []
INDEX: list[dict] = []  # поиск по сайту

ICON = {
    'cap': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    'doc': '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h4"/>',
    'book': '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    'paper': '<path d="M5 3h14v18H5z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    'ruler': '<path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    'calc': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
    'stack': '<path d="M12 3 2 8l10 5 10-5z"/><path d="m2 13 10 5 10-5"/>',
    'check': '<path d="M4 12l5 5L20 6"/>',
    'shield': '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
    'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    'mic': '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    'contract': '<path d="M6 3h9l4 4v14H6z"/><path d="M9 13l2 2 4-4"/>',
    'refresh': '<path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4"/>',
    'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    'steps': '<path d="M4 20h5v-5h5v-5h6"/>',
    'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    'star': '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    'search': '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    'code': '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    'bolt': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'users': '<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20c1-3.5 3.5-5.5 6.5-5.5s5.5 2 6.5 5.5M15 14.5c3 0 5 1.8 6 5"/>',
    'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
    'x': '<path d="M6 6l12 12M18 6 6 18"/>',
}
WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="#fff"/><path d="M8.5 7.8c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.6.5l.8 1.9c.1.3 0 .5-.1.7l-.5.6c-.2.2-.2.4 0 .7.4.7 1.6 2.2 3.3 2.9.3.1.5.1.7-.1l.7-.8c.2-.2.4-.3.7-.2l1.8.9c.3.2.5.3.5.5 0 .6-.3 1.6-1.4 2-1 .4-2.3.2-4.4-.8-2.6-1.3-4.1-4-4.3-4.3-.2-.3-.9-1.4-.9-2.6 0-.9.4-1.6.6-1.9z" fill="#25D366"/></svg>'
TG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 20 4.5l-3 15-5-4-2.5 2.5.5-4 7-7-9 5.5z" fill="#fff"/></svg>'
_LOGO = ('<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">'
             '<stop offset="0" stop-color="#16675c"/><stop offset="1" stop-color="#0a1a2f"/></linearGradient></defs>'
             '<rect width="48" height="48" rx="13" fill="url(#lg)"/><path d="M13 10.5h11.2C33 10.5 39 16.2 39 24s-6 13.5-14.8 13.5H13z" fill="#fff"/>'
             '<path d="M18.6 16v16h5.4c5.6 0 9.1-3.3 9.1-8s-3.5-8-9.1-8z" fill="#0f2f43"/><path d="M24.6 18.2l4.2 5.8-4.2 5.8-2.3-5.8z" fill="#ff8a1f"/>'
             '<circle cx="24.6" cy="24" r="1" fill="#0f2f43"/></svg>')


def logo(uid='h'):
    # Новый знак (выбран владельцем 19.12.2026): внешний SVG, кэшируется браузером и не утяжеляет страницы
    return '<img class="logo-mark" src="/assets/logo-mark.svg" width="46" height="36" alt="" decoding="async">'


def logo_inline(uid='o'):
    """Тот же знак встроенным SVG (нужен для рендера og и иконок через Playwright)."""
    svg = open(os.path.join(HERE, 'assets', 'logo-mark.svg'), encoding='utf-8').read()
    for k in ('b', 'o', 'h', 'c'):
        svg = svg.replace(f'id="{k}m"', f'id="{k}{uid}"').replace(f'url(#{k}m)', f'url(#{k}{uid})')
    return svg.replace('<svg ', '<svg class="logo-mark" ', 1)


LOGO_MARK = None  # см. logo_inline()


def slug_ru(s):
    tr = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя', ['a','b','v','g','d','e','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','sch','','y','','e','yu','ya']))
    import re as _re
    s = ''.join(tr.get(c, c) for c in s.lower().replace('++', 'pp'))
    return _re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def money(n: float, lang: str = 'ru') -> str:
    return f'{int(n):,}'.replace(',', ' ') + ' ' + CURRENCY


_NUM = r'\d{1,3}(?:[ \u00a0]\d{3})*'
_PR = [
    (re.compile(r'\b(?:От|от)\s+' + _NUM + r'\s?₸'), lambda m: 'По заданию' if m.group(0)[0] == 'О' else 'по заданию'),
    (re.compile(r'\b(?:From|from)\s+' + _NUM + r'\s?₸'), lambda m: 'Free quote' if m.group(0)[0] == 'F' else 'free quote'),
    (re.compile(_NUM + r'\s?₸\s+бастап'), 'келісім бойынша'),
    (re.compile(r'бастап\s+' + _NUM + r'\s?₸'), 'келісім бойынша'),
    (re.compile(_NUM + r'\s?₸'), 'по заданию'),
]


def strip_prices(h):
    """Цены на сайте не публикуем: везде «по заданию», точный расчёт — бесплатно за 15 минут."""
    for rx, rep in _PR:
        h = rx.sub(rep, h)
    h = re.sub(r'\s+data-(?:price|per)="[^"]*"', '', h)
    h = h.replace(' — по заданию</option>', '</option>')
    h = re.sub(r'(по заданию|Free quote|free quote|келісім бойынша)(\s*[,.]?\s*)(?=(?:по заданию|Free quote|free quote))', r'\1\2', h)
    h = h.replace('по заданию, от', 'расчёт за 15 минут, от').replace('— по заданию |', '— расчёт за 15 минут |').replace(' по заданию |', ' расчёт за 15 минут |')
    h = h.replace('help free quote', 'free quote in 15 minutes').replace('free quote |', 'free quote in 15 minutes |').replace('келісім бойынша |', 'бағасы 15 минутта |')
    return h


def svg(name: str, cls: str = 'ic') -> str:
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICON[name]}</svg>'


def wa(text: str) -> str:
    return f'https://wa.me/{WHATSAPP}?text={quote(text)}'


def wa_text(lang: str, ctx: str = '') -> str:
    return T[lang]['wa_svc'].format(brand=BRAND, x=ctx) if ctx else T[lang]['wa_hello']


def wordmark() -> str:
    return '<span class="wm">DISSER<em>IO</em></span>'


def page(lang, path, title, desc, body, crumbs=None, schema=None, alt=None, ctx='', index=True, kw=None):
    """path — путь без языкового префикса ('uslugi/kursovaya/'). alt — {lang: path} только для реально существующих переводов."""
    t = T[lang]
    full = PREFIX[lang] + path
    depth = full.count('/')
    r = '../' * depth if depth else './'
    home = r + PREFIX[lang]
    has_form, has_faq = 'id="zayavka"' in body, 'id="faq"' in body
    cta_href = '#zayavka' if has_form else home + '#zayavka'

    def nav_href(h):
        if h == '#faq':
            return '#faq' if has_faq else home + '#faq'
        return r + PREFIX[lang] + h
    nav = ''.join(f'<a href="{nav_href(h)}">{E(n)}</a>' for n, h in t['nav'])
    alt = alt or {lang: path}
    alt.setdefault(lang, path)
    langs = ''.join(f'<a href="{r}{PREFIX[l]}{alt.get(l, "")}" hreflang="{l}"{" aria-current=\"true\"" if l == lang else ""}>{"ҚАЗ" if l == "kk" else l.upper()}</a>' for l in LANGS)
    hreflang = ''.join(f'<link rel="alternate" hreflang="{l}" href="{BASE}/{PREFIX[l]}{p}">' for l, p in alt.items())
    if len(alt) > 1 and 'ru' in alt:
        hreflang += f'<link rel="alternate" hreflang="x-default" href="{BASE}/{alt["ru"]}">'
    sch = list(schema or [])
    bc = ''
    if crumbs:
        items = [(t['home'], '')] + crumbs
        sch.append({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': f'{BASE}/{PREFIX[lang]}{p}'} for i, (n, p) in enumerate(items)]})
        bc = '<nav class="crumbs wrap" aria-label="breadcrumbs">' + f'<a href="{home}">{t["home"]}</a>' + ''.join(
            (f' / <a href="{r}{PREFIX[lang]}{p}">{E(n)}</a>' if i < len(crumbs) - 1 else f' / <span>{E(n)}</span>') for i, (n, p) in enumerate(crumbs)) + '</nav>'
    ld = ''.join(f'<script type="application/ld+json">{json.dumps(s, ensure_ascii=False)}</script>' for s in sch)
    wtext = wa_text(lang, ctx)
    svc_links = ''.join(f'<a href="{r}{PREFIX[lang]}uslugi/{s["slug"]}/">{E(s[lang]["name"])}</a>' for s in SERVICES[:9])
    analytics = ''
    if GA4_ID:
        analytics += f'<script async src="https://www.googletagmanager.com/gtag/js?id={GA4_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag("js",new Date());gtag("config","{GA4_ID}");</script>'
    if YM_ID:
        analytics += f'<script>window.YM_ID={YM_ID};(function(m,e,t,r,i,k,a){{m[i]=m[i]||function(){{(m[i].a=m[i].a||[]).push(arguments)}};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)}})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym({YM_ID},"init",{{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true}});</script>'
    sci = any(path.startswith(f'uslugi/{s}/') for s in ('nauchnaya-statya', 'podbor-zhurnala', 'retsenziya', 'dissertatsiya', 'monografiya', 'perevod-redaktura', 'statistika'))
    if sci:
        promo_html = (f'<aside class="promo sv" id="promo" data-kind="soavtor" hidden aria-label="{E(t["pp_sv_h"])}"><button class="promo-x" type="button" aria-label="{t["close"]}">{svg("x", "tb-xi")}</button>'
                      f'<span class="promo-ic sv">{svg("users", "pi")}</span><div><b>{E(t["pp_sv_h"])}</b><p>{E(t["pp_sv_p"])}</p>'
                      f'<a class="btn small sv-btn" href="{SOAVTOR_URL}" target="_blank" rel="noopener">{E(t["pp_sv_b"])} →</a></div></aside>')
    else:
        promo_html = (f'<aside class="promo" id="promo" data-kind="urgent" hidden aria-label="{E(t["pp_u_h"])}"><button class="promo-x" type="button" aria-label="{t["close"]}">{svg("x", "tb-xi")}</button>'
                      f'<span class="promo-ic">{svg("bolt", "pi")}</span><div><b>{E(t["pp_u_h"])}</b><p>{E(t["pp_u_p"])}</p>'
                      f'<div class="promo-btns"><a class="btn small wa" href="{wa(t["wa_svc"].format(brand=BRAND, x=t["urgent"]))}" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}{E(t["pp_u_b"])}</a>'
                      f'<a class="promo-more" href="{r}{PREFIX[lang]}srochno/">{E(t["pp_more"])}</a></div></div></aside>')
    doc = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">{GEO_JS}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title[:-11] if len(title) > 62 and title.endswith(' | Disserio') else title)}</title>
<meta name="description" content="{E(desc)}">
{f'<meta name="keywords" content="{E(", ".join(kw))}">' if kw else ''}
{'' if index else '<meta name="robots" content="noindex,follow">'}
<link rel="canonical" href="{BASE}/{full}">{hreflang}
<meta property="og:type" content="website"><meta property="og:site_name" content="{BRAND}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{BASE}/{full}"><meta property="og:image" content="{BASE}/assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{BASE}/assets/og.jpg">
<meta name="theme-color" content="#0a1a2f">{f'<meta name="yandex-verification" content="{YANDEX_VERIFY}">' if YANDEX_VERIFY else ''}{MITGO if not path else ''}{f'<meta name="google-site-verification" content="{GOOGLE_VERIFY}">' if GOOGLE_VERIFY else ''}
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/favicon-96.png" type="image/png" sizes="96x96"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="theme-color" content="#0a1a2f">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Unbounded:wght@600;700;800&display=swap">
<link rel="stylesheet" href="{r}assets/style.css?v={ASSET_V}">
{ld}{analytics}
</head>
<body data-lang="{lang}" data-wa="{WHATSAPP}" data-tg="{TELEGRAM}" data-api="{BOT_API}">
<a class="skip" href="#main">{t['skip']}</a>
<div class="topbar" id="topbar"><div class="wrap tb-in"><a href="{r}{PREFIX[lang]}srochno/" class="tb-link">{svg('bolt', 'tb-ic')}<b>{E(t['tb_b'])}</b><span>{E(t['tb_s'])}</span><span class="tb-go">{E(t['tb_go'])} →</span></a><button class="tb-x" type="button" aria-label="{t['close']}">{svg('x', 'tb-xi')}</button></div></div>
<a class="d3strip" href="/{__import__('d3').path(lang)}"><span class="d3i">🧊</span><b>3D · 10D · {'Чертежи' if lang == 'ru' else 'Сызбалар' if lang == 'kk' else 'Drawings'}</b><span class="d3t">{__import__('d3').X[lang][11]}</span><em>{'Смотреть работы' if lang == 'ru' else 'Жұмыстарды көру' if lang == 'kk' else 'View works'} →</em></a>
<header class="top"><div class="wrap bar">
<a class="brand" href="{home}" aria-label="{BRAND}">{logo("h")}<span>{wordmark()}<small>{E(BRAND_SUB[lang])}</small></span></a>
<nav class="nav" id="nav" aria-label="{t['menu']}">{nav}<a class="nav-search" href="{r}{PREFIX[lang]}poisk/">{svg('search', 'si')}{t['search']}</a><a class="nav-ch" href="https://t.me/{TG_CHANNEL}" target="_blank" rel="noopener" data-ev="click_tg_channel">{E(t['tg_ch'])}</a></nav>
<div class="lang">{langs}</div>
<a class="btn small hide-sm" href="{cta_href}" data-ev="lead_cta_click">{E(t['cta'])}</a>
<button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="{t['menu']}">{svg('menu', 'mi')}</button>
</div></header>
{bc}
<main id="main">
{body}
</main>
<section class="contact" id="contact"><div class="wrap contact-grid">
<div><h2>{t['contacts']}</h2><p class="muted">{E(CITY[lang])} · {E(HOURS[lang])}</p></div>
<a class="c-item" href="{wa(wtext)}" target="_blank" rel="noopener" data-ev="click_whatsapp"><small>WhatsApp</small><b>{PHONE}</b></a>
<a class="c-item" href="https://t.me/{TELEGRAM}" target="_blank" rel="noopener" data-tg-copy="{E(wtext)}" data-ev="click_telegram"><small>Telegram</small><b>@{TELEGRAM}</b></a>
<a class="c-item" href="mailto:{EMAIL}"><small>E-mail</small><b>{EMAIL}</b></a>
<a class="c-item c-ch" href="https://t.me/{BOT_USER}" target="_blank" rel="noopener" data-ev="click_bot"><small>{E(t['bot_k'])}</small><b>@{BOT_USER}</b></a>
<a class="c-item c-ch" href="https://t.me/{TG_CHANNEL}" target="_blank" rel="noopener" data-ev="click_tg_channel"><small>{E(t['tg_ch'])} · {E(t['tg_ch_s'])}</small><b>@{TG_CHANNEL}</b></a>
</div></section>
<footer class="foot"><div class="wrap">
<div class="foot-grid">
<div><a class="brand foot-brand" href="{home}">{logo("f")}<span>{wordmark()}</span></a><p class="muted">Disserio (Диссерио) — {E(BRAND_SUB[lang])} · {E(CITY[lang])}</p><p class="muted">{E(OPERATOR)}</p></div>
<div class="foot-links">{svc_links}</div>
<div class="foot-links"><a href="{r}{PREFIX[lang]}uslugi/">{t['all_svc']}</a>{f'<a href="{r}specialnosti/">{t["specs"]}</a>' if lang == 'ru' else ''}<a href="{r}{PREFIX[lang]}srochno/">{t['urgent']}</a><a href="{r}{PREFIX[lang]}ceny/">{t['prices']}</a><a href="{r}{PREFIX[lang]}kontakty/">{t['contacts']}</a>{f'<a href="{r}{PREFIX[lang]}baza-tem/">{ {'ru': 'База тем', 'kk': 'Тақырыптар базасы', 'en': 'Topic database'}[lang] }</a><a href="{r}{PREFIX[lang]}blog/">{"Блог" if lang != "en" else "Blog"}</a><a href="{r}{PREFIX[lang]}goroda/">{ {"ru": "Города Казахстана", "kk": "Қазақстан қалалары"}[lang] }</a>' if lang != 'en' else ''}{f'<a href="{r}rossiya/">Россия и СНГ</a>' if lang == 'ru' else ''}<a href="{r}{PREFIX[lang]}privacy/">{t['privacy']}</a><a href="https://t.me/{TG_CHANNEL}" target="_blank" rel="noopener">{E(t['tg_ch'])} @{TG_CHANNEL}</a><a href="{SOAVTOR_URL}" target="_blank" rel="noopener">Soavtor — соавторы</a></div>
</div>
<p class="muted small">{E(t['foot_note'])}</p>
</div></footer>
<div class="fabs"><a class="fab tg" href="https://t.me/{TELEGRAM}" aria-label="Telegram" target="_blank" rel="noopener" data-tg-copy="{E(wtext)}" data-ev="click_telegram">{TG_ICON}</a><a class="fab wa" href="{wa(wtext)}" aria-label="WhatsApp" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}</a></div>
{promo_html}
<div class="toast" role="status" aria-live="polite" hidden></div>
<script src="{r}assets/app.js?v={ASSET_V}" defer></script>
</body>
</html>
'''
    p = os.path.join(OUT, full, 'index.html') if full else os.path.join(OUT, 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(strip_prices(doc))
    if index:
        PAGES.append(full)
    INDEX.append({'t': title.split(' — ')[0].split(' | ')[0], 'u': '/' + full, 'l': lang})


# ---------------- блоки ----------------

CATS = [
    (('Учебные задания', 'Оқу тапсырмалары', 'Assignments'), ['zadaniya', 'referat-esse', 'prezentatsiya', 'otchet-po-praktike', 'kursovaya', 'chertezhi', 'programmirovanie', 'biznes-plan', 'dorabotka']),
    (('Выпускные и научные работы', 'Бітіру және ғылыми жұмыстар', 'Theses and research'), ['vkr-diplom', 'dissertatsiya', 'nauchnaya-statya', 'monografiya']),
    (('Публикация, проверка, защита', 'Жариялау, тексеру, қорғау', 'Publishing, checks, defense'), ['podbor-zhurnala', 'retsenziya', 'antiplagiat', 'povyshenie-originalnosti', 'snizhenie-ii', 'oformlenie-gost', 'perevod-redaktura', 'statistika', 'podgotovka-k-zashchite']),
]


SEND_T = {
    'ru': ('Отправить заявку', '✓ Заявка отправлена! Свяжемся с вами в ближайшее время по указанному контакту.', 'или напишите нам сразу:',
           'Укажите телефон, WhatsApp или Telegram, чтобы мы могли ответить', 'Не получилось отправить: нет связи с сервером. Нажмите WhatsApp или Telegram ниже, ваш текст сохранится.'),
    'kk': ('Өтінім жіберу', '✓ Өтінім жіберілді! Көрсетілген байланыс арқылы жақын арада хабарласамыз.', 'немесе бізге бірден жазыңыз:',
           'Жауап беруіміз үшін телефонды, WhatsApp немесе Telegram көрсетіңіз', 'Жіберілмеді: сервермен байланыс жоқ. Төмендегі WhatsApp немесе Telegram түймесін басыңыз, мәтініңіз сақталады.'),
    'en': ('Send request', '✓ Request sent! We will contact you shortly.', 'or message us right away:',
           'Please add your phone, WhatsApp or Telegram so we can reply', 'We could not send it: no connection to the server. Tap WhatsApp or Telegram below, your text is kept.'),
}


def form_block(lang, svc='', spec=''):
    t = T[lang]
    def opt(s):
        u = UNITS[s['slug']]
        return (f'<option value="{s["slug"]}" data-price="{s["price"]}" data-days="{s["days"]}" data-unit="{E(u[0][LANGS.index(lang)])}" '
                f'data-incl="{u[1]}" data-per="{u[2]}"{" selected" if s["slug"] == svc else ""}>{E(s[lang]["name"])} — {t["from"]} {money(s["price"])}</option>')
    opts = f'<option value="" disabled{" selected" if not svc else ""}>{E(t["f_choose"])}</option>' + ''.join(
        f'<optgroup label="{E(lab[LANGS.index(lang)])}">' + ''.join(opt(SVC[k]) for k in keys) + '</optgroup>' for lab, keys in CATS)
    li = 1 + LANGS.index(lang)
    groups = {}
    for d in DIRS:
        groups.setdefault(d[0] or {'ru': 'Основные', 'kk': 'Негізгі', 'en': 'Main'}[lang], []).append(d)
    sopts = '<option value="">—</option>' + ''.join(f'<optgroup label="{E(gname)}">' + ''.join(
        f'<option value="{d[4] or E(d[1])}"{" selected" if d[4] and d[4] == spec else ""}>{E(d[li] or d[1])}</option>' for d in items) + '</optgroup>' for gname, items in groups.items())
    uopts = ''.join(f'<option value="{k}" data-div="{[1, 2, 3][i]}">{E(u[LANGS.index(lang)])}</option>' for i, (k, *u) in enumerate(URGENCY))
    return f'''<section class="wrap sec" id="zayavka"><div class="form-card">
<div class="form-head"><h2>{t['calc_h']}</h2><p class="muted">{E(t['calc_p'])}</p>
<div class="quick"><b>{E(t['quick_h'])}</b><p>{E(t['quick_p'])}</p>
<div class="quick-btns"><a class="btn wa" href="{wa(t['wa_hello'])}" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}WhatsApp</a><a class="btn tg" href="https://t.me/{TELEGRAM}" target="_blank" rel="noopener" data-tg-copy="{E(t['wa_hello'])}" data-ev="click_telegram">{TG_ICON}Telegram</a></div></div>
</div>
<form class="calc" data-cur="{CURRENCY}" novalidate>
<label class="wide">{t['f_svc']}<select name="svc" required>{opts}</select></label>
<label>{t['f_spec']}<select name="spec">{sopts}</select></label>
<label>{t['f_term']}<select name="term">{uopts}</select></label>
<label>{t['f_vol']} <span class="unit" data-unit-label></span><input name="vol" type="number" min="1" max="2000" inputmode="numeric" placeholder="—"></label>
<label class="wide">{t['f_topic']}<textarea name="topic" rows="2"></textarea></label>
<label>{t['f_name']}<input name="name" autocomplete="name"></label>
<label>{t['f_contact']}<input name="contact" autocomplete="tel" data-need="{E(SEND_T[lang][3])}"></label>
<div class="estimate wide" aria-live="polite"><div><span>{t['f_est']}:</span> <b data-est>—</b> <span class="est-days" data-days></span></div>
<p class="disclaimer">{E(t['disclaimer'])}</p></div>
<div class="actions wide"><button class="btn big send" type="submit" data-send="form">{E(SEND_T[lang][0])}</button></div>
<p class="form-ok wide" data-form-ok role="status" hidden>{E(SEND_T[lang][1])}</p><p class="form-err wide" data-form-err role="alert" hidden>{E(SEND_T[lang][4])}</p>
<p class="form-or wide muted">{E(SEND_T[lang][2])}</p>
<div class="actions wide"><button class="btn big wa" type="button" data-send="wa">{WA_ICON}{E(t['wa'])}</button><button class="btn big tg" type="button" data-send="tg">{TG_ICON}{E(t['tg'])}</button></div>
</form></div></section>'''


def faq_block(lang, items):
    body = f'<section class="wrap sec" id="faq"><p class="kicker">FAQ</p><h2 class="h2">{T[lang]["faq_h"]}</h2><div class="faq">' + ''.join(
        f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in items) + '</div></section>'
    schema = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in items]}
    return body, schema


def faq_items(lang):
    if lang == 'ru':
        return FAQ + [('Можете помочь срочно?', 'Да. Срочные задачи начинаем в день обращения, работаем вечером и в выходные. Если в срок честно не успеть, говорим это сразу.')]
    return FAQ_T[lang]


def steps_block(lang):
    t = T[lang]
    lis = ''.join(f'<li><span class="n">{i + 1}</span><div><h3>{E(h)}</h3><p>{E(p)}</p></div></li>' for i, (h, p) in enumerate(t['steps']))
    return f'<section class="wrap sec"><p class="kicker">{t["steps_k"]}</p><h2 class="h2">{t["steps_h"]}</h2><ol class="flow">{lis}</ol></section>'


def guarantees_block(lang, compact=False):
    t = T[lang]
    items = t['g_compact'] if compact or lang != 'ru' else GUARANTEES
    cards = ''.join(f'<div class="g-card">{svg(ic, "gi")}<h3>{E(h)}</h3><p>{E(p)}</p></div>' for ic, h, p in items)
    head = '' if compact else f'<p class="kicker">{t["g_k"]}</p><h2 class="h2">{t["g_h"]}</h2>'
    return f'<section class="wrap sec{" pull" if compact else ""}">{head}<div class="g-grid{" compact" if compact else ""}">{cards}</div></section>'


def works_block(lang, keys, title=None):
    t = T[lang]
    if WORKS:
        items = ''.join(f'<figure class="sheet photo"><img src="/assets/{E(src)}" alt="{E(cap)}" loading="lazy" width="600" height="420"><figcaption>{E(cap)}</figcaption></figure>' for src, cap in WORKS[:6])
        note = ''
    else:
        items = ''.join(f'<figure class="sheet">{SAMPLE[k][1]()}<figcaption>{E(SAMPLE[k][0])}<span class="demo-tag">образец</span></figcaption></figure>' for k in keys)
        note = f'<p class="muted small">{E(t["works_note"])}</p>'
    return f'<section class="wrap sec"><p class="kicker">{t["works_k"]}</p><h2 class="h2">{E(title or t["works_h"])}</h2><div class="sheets">{items}</div>{note}</section>'


def reviews_block(lang, r='./'):
    """Отзывы из data.REVIEWS (только настоящие). Пока их нет — честные места под будущие отзывы и кнопка «Оставить отзыв»."""
    t = T[lang]
    stars = svg('star', 'st') * 5
    leave = f'<a class="btn" href="{r}{PREFIX[lang]}otzyv/" data-ev="click_review">{E(t["rev_leave"])} →</a>'
    if REVIEWS:
        cards = ''
        for n, who, text, photo in REVIEWS:
            av = f'<img src="{r}assets/{E(photo)}" alt="" width="48" height="48" loading="lazy">' if photo else f'<span class="av">{E(n[:1])}</span>'
            cards += f'<figure class="rev"><div class="stars">{stars}</div><blockquote>{E(text)}</blockquote><figcaption>{av}<span><b>{E(n)}</b><small>{E(who)}</small></span></figcaption></figure>'
    else:
        cards = f'<div class="rev-none"><p>{E(t["rev_empty"])}</p></div>'
    return f'<section class="wrap sec"><p class="kicker">{t["rev_k"]}</p><h2 class="h2">{t["rev_h"]}</h2><div class="revs" data-live-reviews>{cards}</div><div class="rev-cta">{leave}</div></section>'


def urgent_block(lang, r):
    t = T[lang]
    pts = ''.join(f'<li>{svg("check", "ci")}{E(p)}</li>' for p in t['urg_pts'])
    return f'''<section class="wrap sec"><div class="urgent">
<div class="urg-text"><p class="kicker light">{svg('bolt', 'bi2')}{t['urg_k']}</p><h2>{E(t['urg_h'])}</h2><p>{E(t['urg_p'])}</p><ul>{pts}</ul>
<div class="cta-actions"><a class="btn big" href="{wa(t['wa_svc'].format(brand=BRAND, x=t['urgent']))}" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}{E(t['urg_btn'])}</a><a class="btn big ghost" href="{r}{PREFIX[lang]}srochno/">{E(t['urgent'])} →</a></div></div>
<div class="urg-clock" aria-hidden="true"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="14"/><circle cx="100" cy="100" r="86" fill="none" stroke="#ff8a1f" stroke-width="14" stroke-linecap="round" stroke-dasharray="460 541" transform="rotate(-90 100 100)"/><text x="100" y="98" text-anchor="middle" font-family="Unbounded, sans-serif" font-size="40" font-weight="700" fill="#fff">24ч</text><text x="100" y="128" text-anchor="middle" font-family="Manrope, sans-serif" font-size="13" fill="rgba(255,255,255,.7)">до дедлайна</text></svg></div>
</div></section>'''


def soavtor_block(lang):
    t = T[lang]
    pts = ''.join(f'<li>{svg("check", "ci")}{E(p)}</li>' for p in t['sv_pts'])
    return f'''<section class="wrap sec"><div class="sv-card">
<div><p class="kicker">{svg('users', 'bi2')}{t['sv_k']}</p><h2 class="h2">{E(t['sv_h'])}</h2><p class="lead dark">{E(t['sv_p'])}</p><ul class="sv-pts">{pts}</ul>
<a class="btn big sv-btn" href="{SOAVTOR_URL}" target="_blank" rel="noopener">{E(t['sv_btn'])} →</a></div>
<div class="sv-art" aria-hidden="true"><div class="sv-phone"><div class="sv-head"><span class="sv-logo">S</span><b>Soavtor</b></div><div class="sv-pill">Подбор журналов · Scopus</div><div class="sv-row"><i></i><span></span></div><div class="sv-row"><i class="b"></i><span></span></div><div class="sv-row"><i class="c"></i><span></span></div></div></div>
</div></section>'''


def tasks_block(lang, r):
    t = T[lang]
    i = LANGS.index(lang)
    chips = ''.join(f'<a class="task" href="{r}{PREFIX[lang]}uslugi/{x[3]}/">{E(x[i])}</a>' for x in TASK_TYPES)
    return f'<section class="wrap sec"><p class="kicker">{t["tasks_k"]}</p><h2 class="h2">{t["tasks_h"]}</h2><div class="tasks">{chips}</div></section>'


def send_block(lang):
    t = T[lang]
    lis = ''.join(f'<li>{svg("check", "ci")}{E(x)}</li>' for x in t['what_send'])
    yes = ''.join(f'<li>{svg("check", "ci")}{E(x)}</li>' for x in t['incl_yes'])
    no = ''.join(f'<li>{svg("x", "ci no")}{E(x)}</li>' for x in t['incl_no'])
    return f'''<section class="wrap sec two">
<div class="box"><h3>{E(t['what_send_h'])}</h3><ul class="list">{lis}</ul></div>
<div class="box"><h3>{E(t['yes'])}</h3><ul class="list">{yes}</ul></div></section>'''


def cta_band(lang, ctx=''):
    t = T[lang]
    return f'''<section class="wrap sec"><div class="cta-band"><div><h2>{E(t['cta_h'])}</h2><p>{E(t['cta_p'])} {E(HOURS[lang])}.</p></div>
<div class="cta-actions"><a class="btn big" href="#zayavka" data-ev="lead_cta_click">{E(t['cta'])}</a><a class="btn big wa" href="{wa(wa_text(lang, ctx))}" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}{E(t['wa'])}</a></div>{ru_pay(lang)}</div></section>'''


TX = {'ru': ('Проверить и доработать текст самому', 'Сервис Textavera: сразу, без регистрации, Word и PDF', [('sim', 'plagiarism-checker', 'Проверить на антиплагиат', 'Источники и доля своего текста'), ('ai', 'ai-detector', 'Проверить на ИИ', 'Процент, места и причины'), ('re', 'paraphrasing-tool', 'Повысить уникальность', 'Сказать своими словами, ссылки на месте'), ('hu', 'ai-humanizer', 'Очистить от машинного стиля', 'Живой язык, факты без изменений')]),
      'kk': ('Мәтінді өзіңіз тексеріп, түзетіңіз', 'Textavera сервисі: бірден, тіркелусіз, Word және PDF', [('sim', 'plagiarism-checker', 'Антиплагиатқа тексеру', 'Дереккөздер және өз мәтініңіздің үлесі'), ('ai', 'ai-detector', 'ЖИ-ге тексеру', 'Пайызы, орындары және себептері'), ('re', 'paraphrasing-tool', 'Бірегейлігін арттыру', 'Өз сөзіңізбен айту, сілтемелер орнында'), ('hu', 'ai-humanizer', 'Машина стилінен арылту', 'Жанды тіл, деректер өзгермейді')]),
      'en': ('Check and improve a text yourself', 'Textavera: at once, no sign-up, Word and PDF', [('sim', 'plagiarism-checker', 'Check for plagiarism', 'Sources and the share of your own text'), ('ai', 'ai-detector', 'Check for AI', 'Percentage, passages and reasons'), ('re', 'paraphrasing-tool', 'Paraphrase', 'Say it in your own words, references stay'), ('hu', 'ai-humanizer', 'Remove machine style', 'Natural language, the facts unchanged')])}
TX_I = {'sim': '<path d="M8 4h9a2 2 0 0 1 2 2v11M5 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM6 13h6M6 16h4"/>', 'ai': '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 10h8M8 14h5"/>', 're': '<path d="M4 8h12l-3-3M20 16H8l3 3"/>', 'hu': '<path d="M4 20l4-1L19 8a2 2 0 0 0-3-3L5 16zM13 20h7"/>'}


def ru_pay(lang):
    """Оплата из России: карта МИР, ВТБ, криптовалюта (владелец, 27.12.2026). Реквизиты только в переписке, на сайте их нет."""
    if lang != 'ru':
        return ''
    txt = 'Здравствуйте! Я из России. Подскажите, как оплатить: криптовалютой, картой МИР или на ВТБ?'
    return f'<div class="rupay"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M7 15h4"/></svg><p><b>Для граждан России есть оплата</b><span><i>криптовалютой</i><i>картой МИР</i><i>переводом на ВТБ</i></span></p><a href="{wa(txt)}" target="_blank" rel="noopener" data-ev="ru_pay_whatsapp">Узнать, как оплатить</a></div>'


def text_tools(lang):
    """Четыре функции Textavera в самом верху главной (владелец, 27.12.2026)."""
    h, p, items = TX[lang]
    cards = ''.join(f'<a class="txt" href="https://textavera.disserio.com/{lang}/{slug}/" data-ev="textavera_{k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{TX_I[k]}</svg><b>{E(a)}</b><span>{E(b)}</span></a>' for k, slug, a, b in items)
    return f'<div class="wrap txts"><p class="txts-h"><b>{E(h)}.</b> {E(p)}</p><div class="txts-g">{cards}</div></div>'


def hero_cta(lang, ctx=''):
    t = T[lang]
    return (f'<div class="hero-cta"><a class="btn big" href="#zayavka" data-ev="lead_cta_click">{E(t["cta"])}</a>'
            f'<a class="btn big wa" href="{wa(wa_text(lang, ctx))}" target="_blank" rel="noopener" data-ev="click_whatsapp">{WA_ICON}{E(t["send"])}</a></div>')


def hero_art(lang='ru'):
    return (f'<div class="art" aria-hidden="true"><div class="s s1">{SAMPLE["toc"][1]()}</div>'
            f'<div class="s s2">{SAMPLE["shaft"][1]()}</div><div class="s s3">{SAMPLE["article"][1]()}</div>'
            f'<div class="badge-float b1">{svg("bolt", "bi")}<span>{T[lang]["badge1"]}</span></div>'
            f'<div class="badge-float b2">{svg("check", "bi")}<span>{T[lang]["badge2"]}</span></div></div>')


def svc_card(s, r, lang='ru', href=None):
    t = s[lang]
    link = href or (r + PREFIX[lang] + 'uslugi/' + s['slug'] + '/')
    return (f'<a class="card svc" href="{link}">{svg(s["icon"])}<h3>{E(t["name"])}</h3><p>{E(t["short"])}</p>'
            f'<div class="meta"><span>{T[lang]["from"]} {money(s["price"])}</span><span class="go">&rarr;</span></div></a>')


# List pages came with the heading repeated as the lead: say what to do there instead.
LIST_LEAD = {'ru': 'Выберите нужный раздел ниже. Не нашли свой? Пришлите задание: посмотрим методичку и бесплатно назовём цену и срок за 15 минут.',
             'kk': 'Төменнен керекті бөлімді таңдаңыз. Таппадыңыз ба? Тапсырманы жіберіңіз: әдістемелікті қарап, баға мен мерзімді 15 минутта тегін айтамыз.',
             'en': 'Choose a section below. Not on the list? Send us the assignment: we will read the guidelines and give you a price and a date within 15 minutes, free of charge.'}


def page_hero(lang, eyebrow, h1, lead, ctx='', facts=''):
    if lead == h1:
        lead = LIST_LEAD.get(lang, lead)
    return f'''<section class="page-hero"><div class="wrap ph-grid"><div>
<p class="eyebrow">{E(eyebrow)}</p><h1>{E(h1)}</h1><p class="lead">{E(lead)}</p>{hero_cta(lang, ctx)}</div>{facts}</div></section>'''


def facts_box(lang, price, days, extra=''):
    t = T[lang]
    return f'<div class="facts"><div><small>{t["price"]}</small><b>{t["from"]} {money(price)}</b></div><div><small>{t["term"]}</small><b>{t["from"]} {days} {t["days"]}</b></div>{extra}<div><small>{t["urgent"]}</small><b>{ {"ru": "от 24 часов", "kk": "24 сағаттан", "en": "from 24 hours"}[lang] }</b></div></div>'


ORG = {'@context': 'https://schema.org', '@type': 'ProfessionalService', 'name': BRAND, 'url': BASE, 'email': EMAIL, 'telephone': PHONE,
       'logo': f'{BASE}/assets/apple-touch-icon.png', 'image': f'{BASE}/assets/og.jpg', 'areaServed': ['KZ', 'RU'], 'availableLanguage': ['ru', 'kk', 'en'],
       'alternateName': ['Диссерио', 'Дисерио', 'Diserio', 'disserio.com']}


def offer(price):
    return {'@type': 'Offer', 'priceCurrency': 'KZT', 'description': 'Стоимость рассчитывается по заданию, расчёт бесплатно за 15 минут'}


# ---------------- страницы ----------------

def showcase(lang, r):
    d3 = __import__('d3')
    p3 = '/' + d3.path(lang)
    L = {
     'ru': ('Что мы делаем', 'Четыре направления в одном месте', [
        ('🎓', 'Курсовые, дипломы, диссертации, статьи', 'Сопровождение учебных и научных работ: структура, расчёты, оформление, защита.', '#uslugi', 'Смотреть услуги'),
        ('🧊', '3D-модели и 10D', 'Blender, GLB, FBX, OBJ: товары, интерьеры, игры, AR/VR, цифровые двойники.', p3, 'Открыть 3D-страницу'),
        ('📐', 'Чертежи и проекты', 'КОМПАС-3D, AutoCAD, SolidWorks: детали, сборки, схемы, планы по ЕСКД и ГОСТ.', p3 + '#draw', 'Про чертежи'),
        ('📈', 'Моделирование MATLAB и Simulink', 'Математические и имитационные модели, расчёты в MATLAB, Simulink, Python, Ansys.', r + 'uslugi/chertezhi/', 'Про моделирование')]),
     'kk': ('Біз не істейміз', 'Төрт бағыт бір жерде', [
        ('🎓', 'Курстық, дипломдық, диссертация, мақала', 'Оқу және ғылыми жұмыстарды сүйемелдеу: құрылым, есептер, рәсімдеу, қорғау.', '#uslugi', 'Қызметтерді көру'),
        ('🧊', '3D модельдер және 10D', 'Blender, GLB, FBX, OBJ: тауар, интерьер, ойын, AR/VR, цифрлық егіз.', p3, '3D бетін ашу'),
        ('📐', 'Сызбалар және жобалар', 'КОМПАС-3D, AutoCAD, SolidWorks: бөлшек, құрастыру, сұлба, жоспар.', p3 + '#draw', 'Сызбалар туралы'),
        ('📈', 'MATLAB және Simulink модельдеу', 'Математикалық және имитациялық модельдер, MATLAB, Simulink, Python, Ansys есептері.', r + '../kk/uslugi/chertezhi/' if lang == 'ru' else r + 'kk/uslugi/chertezhi/', 'Модельдеу туралы')]),
     'en': ('What we do', 'Four directions in one place', [
        ('🎓', 'Coursework, theses, dissertations, papers', 'Support for academic work: structure, calculations, formatting, defense.', '#uslugi', 'See services'),
        ('🧊', '3D models and 10D', 'Blender, GLB, FBX, OBJ: products, interiors, games, AR/VR, digital twins.', p3, 'Open the 3D page'),
        ('📐', 'Drawings and projects', 'KOMPAS-3D, AutoCAD, SolidWorks: parts, assemblies, schematics, plans to standards.', p3 + '#draw', 'About drawings'),
        ('📈', 'MATLAB and Simulink modeling', 'Mathematical and simulation models, MATLAB, Simulink, Python, Ansys calculations.', r + 'uslugi/chertezhi/', 'About modeling')])}
    k, h, cards = L[lang]
    if lang == 'kk':
        cards[3] = cards[3][:3] + (r + PREFIX[lang] + 'uslugi/chertezhi/', cards[3][4])
    elif lang == 'en':
        cards[3] = cards[3][:3] + (r + PREFIX[lang] + 'uslugi/chertezhi/', cards[3][4])
    c = ''.join(f'<a class="card show" href="{u}"><i>{ic}</i><h3>{E(tt)}</h3><p>{E(pp)}</p><span class="sgo">{E(bb)} &rarr;</span></a>' for ic, tt, pp, u, bb in cards)
    return f'<section class="wrap sec" id="napravleniya"><p class="kicker">{k}</p><h2 class="h2">{h}</h2><div class="show-grid">{c}</div></section>'


# Бесплатные атласы и инструменты Disserio (отдельные сайты на поддоменах). Показываются на главной и на /servisy/.
PORTFOLIO = [
    ('textavera.disserio.com', 'Textavera', '#ffd84a',
     {'ru': 'Проверка текста на ИИ и совпадения, умный редактор PDF, грамматика, источники и оформление', 'kk': 'Мәтінді ЖИ мен сәйкестікке тексеру, ақылды PDF редакторы, грамматика, дереккөздер', 'en': 'AI and similarity check, a smart PDF editor, grammar, references and formatting'}),
    ('meridoa.disserio.com', 'Meridoa', '#5cc8ff',
     {'ru': 'Куда поехать в ваши даты: погода, цены, безопасность, маршрут на каждый день', 'kk': 'Таңдаған күндеріңізде қайда барған жақсы: ауа райы, баға, қауіпсіздік, күнделікті бағыт', 'en': 'Where to go on your dates: weather, prices, safety and a route for every day'}),
    ('mindaltis.disserio.com', 'Mindaltis', '#b7a2ff',
     {'ru': '77 тестов: логика, память, внимание, реакция, устный счёт и флаги мира', 'kk': 'Логика, жады, зейін, реакция және ойша есеп тесттері', 'en': '77 tests: logic, memory, attention, reaction, mental maths and flags'}),
    ('mechanica.disserio.com', 'Mechanica', '#ff8a5c',
     {'ru': 'Двигатели и механизмы изнутри в 3D: меняйте параметры и смотрите, что будет', 'kk': 'Қозғалтқыштар мен механизмдердің іші 3D форматында: параметрлерді өзгертіп көріңіз', 'en': 'Engines and mechanisms from inside in 3D: change the settings and see what happens'}),
    ('gamenexus.disserio.com', 'GameNexus', '#8be36b',
     {'ru': 'Во что поиграть сегодня: видеоигры и настольные игры под ваше время и компанию', 'kk': 'Бүгін не ойнауға болады: уақытыңыз бен серіктеріңізге сай ойындар', 'en': 'What to play tonight: video and board games for your time and company'}),
    ('orbiddle.disserio.com', 'Orbiddle', '#7fe0d0',
     {'ru': 'Шесть головоломок каждый день: судоку, японские кроссворды, поиск слов и другие', 'kk': 'Күн сайын алты жұмбақ: судоку, жапон сөзжұмбағы, сөз іздеу және басқалары', 'en': 'Six puzzles every day: sudoku, picture cross, word search and more'}),
    ('pastimo.disserio.com', 'Pastimo', '#f7a8c4',
     {'ru': 'Подбор хобби по бюджету, месту и времени, с ценой старта и планом на 30 дней', 'kk': 'Бюджет, орын және уақытқа сай хобби таңдау, 30 күндік жоспармен', 'en': 'Find a hobby for your budget, home and time, with the cost to start and a 30-day plan'}),
    ('biosphere.disserio.com', 'BioSphere', '#4fd6b0',
     {'ru': 'Модель подводного леса: уберите каланов и смотрите, что станет с природой', 'kk': 'Су асты орманының моделі: теңіз құндыздарын алып тастап, не болатынын көріңіз', 'en': 'A kelp forest model: remove the sea otters and see what happens'}),
    ('vallisea.disserio.com', 'Vallisea', '#ff6b4a',
     {'ru': 'Калькулятор аквариума: кто с кем уживётся, объём, вес, нагреватель, дневник воды', 'kk': 'Аквариум калькуляторы: қай балықтар бірге тұрады, көлемі, салмағы, су күнделігі', 'en': 'Aquarium calculator: which fish get along, volume, weight, heater, water diary'}),
    ('atomerra.disserio.com', 'Atomerra', '#ffb86b',
     {'ru': 'Атлас запахов: какие молекулы пахнут дождём, кофе и ванилью, 124 модели в 3D', 'kk': 'Иістер атласы: жаңбыр, кофе және ваниль иісін беретін молекулалар, 124 модель 3D', 'en': 'An atlas of smells: which molecules make rain, coffee and vanilla, 124 models in 3D'}),
    ('evolunda.disserio.com', 'Evolunda', '#9be08a',
     {'ru': 'Древо жизни: общий предок любых двух видов и когда они разошлись', 'kk': 'Тіршілік ағашы: кез келген екі түрдің ортақ арғы тегі және олардың қашан бөлінгені', 'en': 'The tree of life: the common ancestor of any two species and when they split'}),
    ('stowaria.disserio.com', 'Stowaria', '#e6c07b',
     {'ru': 'Атлас мировой торговли: откуда приходят 63 обычных товара и по каким путям', 'kk': 'Әлемдік сауда атласы: 63 тауар қайдан және қандай жолмен келеді', 'en': 'An atlas of world trade: where 63 everyday goods come from and by which routes'}),
    ('brickyear.disserio.com', 'Brickyear', '#ff9e80',
     {'ru': '3D-карта возраста зданий: нажмите на дом и узнайте год постройки', 'kk': 'Ғимараттар жасының 3D картасы: үйді басып, салынған жылын біліңіз', 'en': 'A 3D map of building ages: press a house and see when it was built'}),
    ('pulsaterra.disserio.com', 'Pulsaterra', '#ff7373',
     {'ru': 'Живая карта землетрясений: сила, глубина и время каждого толчка', 'kk': 'Жер сілкіністерінің тірі картасы: күші, тереңдігі және уақыты', 'en': 'A live earthquake map: magnitude, depth and time of every event'}),
    ('nadiroc.disserio.com', 'Nadiroc', '#d9a066',
     {'ru': 'Путешествие к центру Земли в настоящем масштабе: слои, жар и давление', 'kk': 'Жердің ортасына нақты масштабтағы саяхат: қабаттар, қызу және қысым', 'en': 'A journey to the centre of the Earth at true scale: layers, heat and pressure'}),
    ('strutvia.disserio.com', 'Strutvia', '#8ab4ff',
     {'ru': 'Стройте мосты и башни, пускайте по ним поезд и смотрите силы в каждой детали', 'kk': 'Көпірлер мен мұнаралар салып, поезд өткізіп, әр бөлшектегі күшті көріңіз', 'en': 'Build bridges and towers, send a train over them and see the force in every part'}),
    ('planner.disserio.com', 'Roomtrace', '#6fd0c0',
     {'ru': 'Планировщик комнат: расставьте мебель и проверьте проходы', 'kk': 'Бөлме жоспарлағышы: жиһазды орналастырып, өтетін жолдарды тексеріңіз', 'en': 'Room planner: place furniture and check walkways'}),
    ('faunary.disserio.com', 'Faunary', '#e2a45a',
     {'ru': 'Атлас животных: виды, породы, ареалы и фото', 'kk': 'Жануарлар атласы: түрлер, тұқымдар, мекендері және суреттер', 'en': 'Animal atlas: species, breeds, ranges and photos'}),
    ('onomia.disserio.com', 'Onomia', '#c58cf0',
     {'ru': 'Атлас имён: происхождение, написание на разных языках, известные люди', 'kk': 'Есімдер атласы: шығу тегі, әр тілде жазылуы, белгілі адамдар', 'en': 'Name atlas: origins, spellings in other languages, famous people'}),
    ('tintory.disserio.com', 'Tintory', '#f2c14e',
     {'ru': 'Цвета и палитры: коды, контраст, генератор палитр и градиентов', 'kk': 'Түстер мен палитралар: кодтар, контраст, палитра және градиент генераторы', 'en': 'Colors and palettes: codes, contrast, palette and gradient makers'}),
    ('stellary.disserio.com', 'Stellary', '#9fb3ff',
     {'ru': 'Атлас звёздного неба: живая карта, звёзды, созвездия, планеты и Луна', 'kk': 'Аспан атласы: тірі карта, жұлдыздар, шоқжұлдыздар, ғаламшарлар және Ай', 'en': 'Night-sky atlas: live map, stars, constellations, planets and the Moon'}),
    ('mycora.disserio.com', 'Mycora', '#d39a5c',
     {'ru': 'Определитель грибов: 1100 видов, споровые отпечатки, съедобность и опасные двойники', 'kk': 'Саңырауқұлақ анықтағышы: 1100 түр, спора іздері, жеуге жарамдылығы және қауіпті егіздер', 'en': 'Mushroom field guide: 1,100 species, spore prints, edibility and dangerous lookalikes'}),
    ('normallife.disserio.com', 'Normal Life Office', '#e8c547',
     {'ru': 'Министерство нормальной жизни: подайте заявление на отпуск без чувства вины и получите отказ с печатью', 'kk': 'Қалыпты өмір министрлігі: кінәсіз демалысқа өтініш беріп, мөрмен бас тартуды алыңыз', 'en': 'Ministry of Normal Life: apply for guilt-free rest and get rejected with a stamp'}),
    ('corporatebs.disserio.com', 'Corporate B.S.', '#7cf2c8',
     {'ru': 'Переводчик с корпоративного: что на самом деле значат «синергия» и «вернёмся к вопросу»', 'kk': 'Корпоративтік тілден аудармашы: «синергия» шын мәнінде нені білдіреді', 'en': 'Corporate-speak translator, meeting bingo and job-ad decoder'}),
    ('spenditall.disserio.com', 'Spend It All', '#d8b25a',
     {'ru': 'Потратьте виртуальный миллион: квартира, машина, медицина — и чек на память', 'kk': 'Виртуалды миллионды жұмсаңыз: пәтер, көлік, медицина және естелікке чек', 'en': 'Spend a virtual million: home, car, healthcare, and a receipt to share'}),
    ('amoria.disserio.com', 'Amoria', '#ff6b8b',
     {'ru': 'Плюсы отношений, брака и развода, игра-симулятор брака и совместимость знаков', 'kk': 'Қарым-қатынас, неке және ажырасудың артықшылықтары, неке симуляторы ойыны', 'en': 'Pros of relationships, marriage and divorce, a marriage simulator game and zodiac compatibility'}),
]
PF_T = {'ru': ('Бесплатные атласы и инструменты', 'Наши отдельные сайты на 7–40 языках. Работают на телефоне и компьютере.', 'Открыть'),
        'kk': ('Тегін атластар мен құралдар', 'Біздің 7–40 тілдегі жеке сайттарымыз: телефонда да, компьютерде де жұмыс істейді.', 'Ашу'),
        'en': ('Free atlases and tools', 'Our standalone sites in 7 to 40 languages. They work on phone and desktop.', 'Open')}


# Языки, на которых сайт открывается прямо на нужном языке (kk нет у части сайтов).
PF_NOKK = {'atomerra', 'evolunda', 'stowaria', 'pulsaterra'}


def portfolio_block(lang, h='h2'):
    t = PF_T[lang]
    at = lambda host: f'https://{host}/' + ('en' if lang == 'kk' and host.split('.')[0] in PF_NOKK else lang) + '/'
    cards = ''.join(f'<a class="card pf" href="{at(host)}" style="--pf:{col}"><span class="pf-dot" aria-hidden="true"></span><h3>{E(name)}</h3><p>{E(d[lang])}</p><span class="sgo">{E(t[2])} &rarr; <span class="muted">{E(host)}</span></span></a>'
                    for host, name, col, d in PORTFOLIO)
    return f'<section class="wrap sec" id="atlasy"><{h} class="h2">{E(t[0])}</{h}><p class="lead">{E(t[1])}</p><div class="grid pf-grid">{cards}</div></section>'


def _catalog():
    fp = os.path.join(HERE, '..', 'ecosystem', 'catalog.json')
    return json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else []


def ecosystem_block():
    """Только ru: короткий блок на главной со ссылкой на каталог сервисов."""
    if not _catalog():
        return ''
    return ('<section class="wrap sec" id="servisy"><p class="kicker">Наши сервисы</p><h2 class="h2">Не только помощь с работами</h2>'
            '<p class="lead">Отдельные сайты по направлениям: автоматизация, разработка, техническая документация, 3D и чертежи, соцсети, наука. '
            'Плюс бесплатные онлайн-инструменты: список литературы, проверка оформления, штрихкоды, калькуляторы.</p>'
            '<p><a class="btn big" href="servisy/">Смотреть все сервисы</a></p></section>')


SV = {
    'ru': dict(h1='Наши сервисы', lead='Все сайты и инструменты экосистемы Disserio в одном месте. Некоторые сайты ещё наполняются: в карточках указано, что уже работает.',
               title='Наши сервисы', desc='Сайты направлений Disserio и онлайн-инструменты: автоматизация, разработка, документация, 3D, соцсети, наука.',
               svc='{n} услуг с описанием', live='инструментов доступно: {a} из {b}', part=', часть — в базовой версии', plan='инструментов в плане: {b}, пока в разработке', dev='в разработке',
               g=(('directions', 'Услуги по направлениям', 'Каждое направление живёт на своём сайте: описания услуг и заявка.'),
                  ('tools', 'Онлайн-инструменты', 'Работают в браузере, файлы остаются у вас. Часть инструментов ещё в разработке, честно помечено на каждом сайте.'),
                  ('products', 'Продукты', 'Отдельные сервисы. Пока в разработке.')),
               ph='Партнёрский проект', pd='Приложение для соавторства живёт отдельно.', sv='Soavtor — соавторы', sd='Отдельный продукт на собственном домене.'),
    'en': dict(h1='Our services', lead='All Disserio sites and tools in one place. Some sites are still being filled: each card says what already works.',
               title='Our services', desc='Disserio direction sites and online tools: automation, development, documentation, 3D, social media, science.',
               svc='{n} services described', live='tools available: {a} of {b}', part=', some in a basic version', plan='{b} tools planned, in development', dev='in development',
               g=(('directions', 'Services by direction', 'Each direction has its own site with service descriptions and a brief form.'),
                  ('tools', 'Online tools', 'They run in your browser; files stay with you. Some tools are still in development, marked on each site.'),
                  ('products', 'Products', 'Standalone services. In development.')),
               ph='Partner project', pd='The co-authoring app lives separately.', sv='Soavtor — co-authors', sd='A separate product on its own domain.'),
    'kk': dict(h1='Біздің сервистер', lead='Disserio экожүйесінің барлық сайттары мен құралдары бір жерде. Кейбір сайттар әлі толтырылуда: әр карточкада не жұмыс істейтіні көрсетілген.',
               title='Біздің сервистер', desc='Disserio бағыт сайттары және онлайн-құралдар: автоматтандыру, әзірлеу, құжаттама, 3D, әлеуметтік желілер, ғылым.',
               svc='{n} қызмет сипатталған', live='қолжетімді құралдар: {b} ішінен {a}', part=', бір бөлігі базалық нұсқада', plan='жоспарда {b} құрал, әзірленуде', dev='әзірленуде',
               g=(('directions', 'Бағыттар бойынша қызметтер', 'Әр бағыттың өз сайты бар: қызмет сипаттамалары және өтінім.'),
                  ('tools', 'Онлайн-құралдар', 'Браузерде жұмыс істейді, файлдар сізде қалады. Кейбір құралдар әлі әзірленуде, бұл әр сайтта белгіленген.'),
                  ('products', 'Өнімдер', 'Жеке сервистер. Әзірленуде.')),
               ph='Серіктес жоба', pd='Бірлескен авторлық қосымша бөлек жұмыс істейді.', sv='Soavtor — бірлескен авторлар', sd='Өз доменіндегі жеке өнім.'),
}


def servisy_page(lang='ru'):
    """ru — индексируется; en/kk — черновой перевод, noindex до редакторской проверки (паспорт v4 §8.3)."""
    cat = _catalog()
    if not cat:
        return
    v = SV[lang]
    def txt(x, key):
        if lang == 'ru':
            return x[key]
        i = x.get('i18n', {})
        return i.get(('title_' + lang) if key == 'title' else lang) or x[key]
    def card(x):
        bits = []
        if x['services']:
            bits.append(v['svc'].format(n=x['services']))
        if x['tools_live']:
            bits.append(v['live'].format(a=x['tools_live'], b=x['tools_total']) + (v['part'] if x.get('tools_partial') else ''))
        elif x['tools_total']:
            bits.append(v['plan'].format(b=x['tools_total']))
        if not bits:
            bits.append(v['dev'])
        return (f'<a class="card svc" href="https://{E(x["host"])}/"><h3>{E(txt(x, "title"))}</h3><p>{E(txt(x, "lead"))}</p>'
                f'<p class="muted">{E(x["host"])} · {E("; ".join(bits))}</p></a>')
    sec = portfolio_block(lang) + ''.join(f'<section class="wrap sec"><h2 class="h2">{E(h)}</h2><p class="muted">{E(d)}</p><div class="grid">{"".join(card(x) for x in cat if x["group"] == g)}</div></section>' for g, h, d in v["g"] if any(x["group"] == g for x in cat))
    sec += (f'<section class="wrap sec"><h2 class="h2">{E(v["ph"])}</h2><p class="muted">{E(v["pd"])}</p>'
            f'<div class="grid"><a class="card svc" href="{SOAVTOR_URL}" target="_blank" rel="noopener"><h3>{E(v["sv"])}</h3><p>{E(v["sd"])}</p></a></div></section>')
    body = f'<section class="page-hero"><div class="wrap"><h1>{E(v["h1"])}</h1><p class="lead">{E(v["lead"])}</p></div></section>' + sec
    page(lang, 'servisy/', f'{v["title"]} — {BRAND}', v['desc'], body, crumbs=[(v['title'], 'servisy/')], index=(lang == 'ru'))


def home(lang):
    t = T[lang]
    r = './' if lang == 'ru' else '../'
    faq, fs = faq_block(lang, faq_items(lang))
    trust = ''.join(f'<li>{svg(ic, "ti")}{E(x)}</li>' for ic, x in zip(('contract', 'refresh', 'lock'), t['trust']))
    li = 1 + LANGS.index(lang)
    main = ''.join((f'<a class="chip" href="{r}specialnosti/{d[4]}/">{E(d[li])}</a>' if lang == 'ru' else f'<span class="chip">{E(d[li])}</span>') for d in DIRS[:24])
    rest = ''.join(f'<span class="chip">{E(d[li] or d[1])}</span>' for d in DIRS[24:])
    more = {'ru': f'Показать все {len(DIRS)} направлений', 'kk': f'Барлық {len(DIRS)} бағытты көрсету', 'en': f'Show all {len(DIRS)} fields'}[lang]
    h = {'ru': f'{DIRS_N}+ направлений — от теплоэнергетики до дизайна', 'kk': f'{DIRS_N}+ бағыт', 'en': f'{DIRS_N}+ fields of study'}[lang]
    specs = f'<section class="wrap sec"><p class="kicker">{t["spec_k"]}</p><h2 class="h2">{h}</h2><div class="chips">{main}</div><details class="more"><summary>{more}</summary><div class="chips">{rest}</div></details></section>'
    disc = ''
    if lang == 'ru':
        dl = ''.join(f'<a class="task" href="discipliny/{slug_ru(d["name"])}/">{E(d["name"])}</a>' for d in DISC)
        disc = f'<section class="wrap sec"><p class="kicker">Дисциплины</p><h2 class="h2">Технические дисциплины: лабораторные, курсовые, расчёты</h2><div class="tasks">{dl}</div></section>'
    body = f'''
<section class="hero">{text_tools(lang)}<div class="wrap hero-grid">
<div class="hero-text"><p class="eyebrow">{E(t['eyebrow'])}</p><h1>{E(t['h1'])}</h1><p class="lead">{E(t['lead'])}</p>
{hero_cta(lang)}<ul class="trust">{trust}</ul></div>
{hero_art(lang)}
</div>
<div class="wrap hero-calc calc-fold"><details><summary><b>{E(t['calc_h'])}</b><span>{E(t['calc_p'])}</span></summary>{form_block(lang)}</details>{ru_pay(lang)}</div></section>
{showcase(lang, r)}
{tasks_block(lang, r)}
<section class="wrap sec" id="uslugi"><p class="kicker">{t['svc_k']}</p><h2 class="h2">{t['svc_h']}</h2><div class="grid">{''.join(svc_card(x, r, lang) for x in SERVICES)}</div></section>
{urgent_block(lang, r)}
{steps_block(lang)}
{send_block(lang)}
{guarantees_block(lang)}
{works_block(lang, ['shaft', 'scheme', 'toc', 'article'])}
{reviews_block(lang, r)}
{soavtor_block(lang)}
{portfolio_block(lang)}
{ecosystem_block() if lang == 'ru' else ''}
{specs}
{disc}
{faq}
{cta_band(lang)}'''
    title = {'ru': f'{BRAND} (Диссерио) — помощь с заданиями, курсовыми, дипломами, диссертациями и статьями',
             'kk': f'{BRAND} — тапсырмалар, курстық, дипломдық жұмыстар мен диссертацияларға көмек',
             'en': f'{BRAND} — help with assignments, coursework, theses, dissertations and papers'}[lang]
    page(lang, '', title, t['lead'][:158], body, schema=[ORG, fs], alt={'ru': '', 'kk': '', 'en': ''}, kw=seo_kw.home_keywords() if lang == 'ru' else seo_kw.BRAND)


def blog_links(lang, slug, r):
    """Полезные статьи по этой услуге — внутренняя перелинковка для SEO."""
    import seo_blog
    arts = [a for a in (seo_blog.RU if lang == 'ru' else seo_blog.KK if lang == 'kk' else seo_blog.EN) if a['svc'] == slug]
    if not arts:
        return ''
    h = {'ru': 'Полезные статьи', 'kk': 'Пайдалы мақалалар', 'en': 'Useful guides'}[lang]
    cards = ''.join(f'<a class="card svc" href="{r}{PREFIX[lang]}blog/{a["slug"]}/"><h3>{E(a["title"])}</h3><p>{E(a["desc"])}</p></a>' for a in arts[:6])
    return f'<section class="wrap sec"><p class="kicker">{h}</p><div class="grid">{cards}</div></section>'


def service_pages(lang):
    t = T[lang]
    for x in SERVICES:
        r = '../../' if lang == 'ru' else '../../../'
        name = x[lang]['name']
        if lang == 'ru':
            tr = x['ru']
            lead = tr['lead']
            pts = ''.join(f'<li>{E(p)}</li>' for p in tr['points'])
            h1 = tr['h1']
            q = [('Сколько стоит?', f'От {money(x["price"])}. Точную цену назовём бесплатно после того, как посмотрим задание.'),
                 ('Какие сроки?', f'Обычно от {x["days"]} дн. Срочно — тоже возможно, начнём в день обращения.')] + FAQ[:3]
        else:
            lead = x[lang]['short'] + '. ' + t['lead']
            pts = ''.join(f'<li>{E(p)}</li>' for p in t['incl_yes'])
            h1 = name
            q = [({'kk': 'Қанша тұрады?', 'en': 'How much does it cost?'}[lang], f'{t["from"].capitalize() if lang == "en" else ""}{money(x["price"])} {t["from"] if lang == "kk" else ""}'.strip()),
                 ({'kk': 'Мерзімі қандай?', 'en': 'How long does it take?'}[lang], f'{x["days"]} {t["days"]} {t["from"] if lang == "kk" else ""}'.strip())] + FAQ_T[lang][:3]
        faq, fs = faq_block(lang, q)
        specs = [y for y in SPECS if x['combo'] is True or (x['combo'] == 'eng' and y[1] == 'eng')]
        spec_links = ''
        if lang == 'ru' and x['combo']:
            ch = ''.join(f'<a class="chip" href="{y[0]}/">{E(y[2])}</a>' for y in specs)
            spec_links = f'<section class="wrap sec"><p class="kicker">Специальности</p><h2 class="h2">По вашему направлению</h2><div class="chips">{ch}</div></section>'
        kws = seo_kw.for_service(x['slug'], 40) if lang == 'ru' else []
        related = ''.join(f'<a class="task" href="{r}{PREFIX[lang]}uslugi/{o["slug"]}/">{E(o[lang]["name"])}</a>' for o in SERVICES if o['slug'] != x['slug'])
        body = f'''{page_hero(lang, t['service'], h1, lead, name, facts_box(lang, x['price'], x['days']))}
{guarantees_block(lang, compact=True)}
<section class="wrap sec"><p class="kicker">{t['included']}</p><h2 class="h2">{t['svc_h']}</h2><ul class="points">{pts}</ul></section>
{form_block(lang, x['slug'])}
{works_block(lang, FOR_SERVICE[x['slug']], t['samples_for'])}
{urgent_block(lang, r) if x['slug'] in ('kursovaya', 'vkr-diplom', 'zadaniya', 'chertezhi', 'otchet-po-praktike', 'programmirovanie') else ''}
{steps_block(lang)}
{blog_links(lang, x['slug'], r)}
{spec_links}
{soavtor_block(lang) if x['slug'] in ('nauchnaya-statya', 'podbor-zhurnala', 'retsenziya', 'dissertatsiya', 'monografiya', 'perevod-redaktura', 'statistika') else ''}
{seo_long.alpha_index(sys.modules[__name__], lang, x, r)}
{reviews_block(lang, r)}
{faq}
{seo_long.week_topics(sys.modules[__name__], lang, x, r)}
{seo_long.long_text(sys.modules[__name__], lang, x, r)}
<section class="wrap sec"><p class="kicker">{t['related']}</p><div class="tasks">{related}</div></section>
{cta_band(lang, name)}'''
        sch = {'@context': 'https://schema.org', '@type': 'Service', 'name': name, 'description': lead[:300], 'provider': {'@type': 'ProfessionalService', 'name': BRAND, 'url': BASE},
               'areaServed': ['KZ', 'RU'], 'offers': offer(x['price'])}
        em = seo_long.emoji(x)
        title = {'ru': f'{h1} {em} от {money(x["price"])}, от {x["days"]} дн. | {BRAND}', 'kk': f'{name} {em} {money(x["price"])} бастап | {BRAND}', 'en': f'{name} {em} from {money(x["price"])} | {BRAND}'}[lang]
        desc = ('⭐ ' + lead)[:158]
        page(lang, f'uslugi/{x["slug"]}/', title, desc, body,
             crumbs=[(t['services'], 'uslugi/'), (name, f'uslugi/{x["slug"]}/')], schema=[sch, fs, seo_long.howto(sys.modules[__name__], lang, x)],
             alt={l: f'uslugi/{x["slug"]}/' for l in LANGS}, ctx=name, kw=(kws + ['Disserio']) if kws else seo_kw.BRAND[:3])
        INDEX[-1]['k'] = ' '.join(x['ru'].get('kw', []) + x['ru'].get('points', [])) + ' ' + ' '.join(tt[LANGS.index(lang)] for tt in TASK_TYPES if tt[3] == x['slug'])
        if lang == 'ru':
            for y in specs:
                combo_page(x, y)
    r = '../' if lang == 'ru' else '../../'
    grid = ''.join(svc_card(x, r, lang) for x in SERVICES)
    body = f'''<section class="page-hero"><div class="wrap"><h1>{t['all_svc']}</h1><p class="lead">{E(t['lead'])}</p>{hero_cta(lang)}</div></section>
{tasks_block(lang, r)}<section class="wrap sec"><div class="grid">{grid}</div></section>{form_block(lang)}'''
    page(lang, 'uslugi/', f'{t["all_svc"]} — {BRAND}', ({'ru': 'Все услуги и цены: ', 'kk': 'Барлық қызметтер мен бағалар: ', 'en': 'All services and prices: '}[lang] + ', '.join(s[lang]['name'] for s in SERVICES[:6]))[:158], body, crumbs=[(t['services'], 'uslugi/')], alt={l: 'uslugi/' for l in LANGS})


COMBO_H1 = {
    'dissertatsiya': 'Помощь в написании диссертации: {spec}', 'vkr-diplom': 'Помощь с дипломной работой и ВКР: {spec}',
    'kursovaya': 'Помощь с курсовой работой и проектом: {spec}', 'nauchnaya-statya': 'Научная статья и публикация в Scopus: {spec}',
    'zadaniya': 'Задания, РГР и лабораторные: {spec}', 'chertezhi': 'Чертежи и схемы: {spec}',
}
COMBO_LEAD = {
    'dissertatsiya': 'Магистерские и PhD-диссертации по направлению «{n}»: методология, расчёты, публикации, подготовка к защите.',
    'vkr-diplom': 'Дипломные работы и проекты по направлению «{n}»: расчёты, чертежи, экономическая часть, защита.',
    'kursovaya': 'Курсовые работы и проекты по дисциплинам направления «{n}»: разбор варианта, расчёты, чертежи, записка.',
    'nauchnaya-statya': 'Статьи по направлению «{n}»: подбор журнала Scopus или ККСОН, структура, перевод, ответы рецензентам.',
    'zadaniya': 'РГР, контрольные, практические и лабораторные по дисциплинам направления «{n}» — с пояснениями.',
    'chertezhi': 'Чертежи и схемы по направлению «{n}» в {soft} по ГОСТ и ЕСКД, с исходными файлами.',
}


def combo_page(x, y):
    slug, grp, name, disc, soft, topics, kk, en = y
    t = T['ru']
    h1 = COMBO_H1[x['slug']].format(spec=name)
    lead = COMBO_LEAD[x['slug']].format(n=name, soft=', '.join(soft[:2]))
    r = '../../../'
    faq, fs = faq_block('ru', [(f'Работаете с дисциплиной «{disc[0]}»?', f'Да. По направлению «{name}» помогаем с дисциплинами: {", ".join(disc)}.'),
                               ('В каких программах?', f'{", ".join(soft)}. Исходные файлы передаём.'),
                               ('Сколько стоит?', f'От {money(x["price"])}. Точная цена — бесплатно после просмотра задания.')])
    extra = f'<div><small>Программы</small><b>{E(", ".join(soft[:2]))}</b></div>'
    dl = ''.join(f'<li>{E(d)}</li>' for d in disc)
    tl = ''.join(f'<li>{E(tp)}</li>' for tp in topics)
    more = ' · '.join(f'<a href="{r}uslugi/{o["slug"]}/{slug}/">{E(o["ru"]["name"])}</a>' for o in SERVICES
                      if o['slug'] != x['slug'] and (o['combo'] is True or (o['combo'] == 'eng' and grp == 'eng')))
    body = f'''{page_hero('ru', x['ru']['name'], h1, lead, h1, facts_box('ru', x['price'], x['days'], extra))}
{guarantees_block('ru', compact=True)}
<section class="wrap sec two-col"><div><p class="kicker">Дисциплины</p><h2 class="h2">С чем помогаем</h2><ul class="points">{dl}</ul></div>
<div><p class="kicker">Примеры тем</p><h2 class="h2">Темы работ</h2><ul class="points">{tl}</ul></div></section>
{form_block('ru', x['slug'], slug)}
{works_block('ru', FOR_SERVICE[x['slug']], t['samples_for'])}
{faq}
<section class="wrap sec"><p class="muted">Ещё по направлению «{E(name)}»: {more} · <a href="{r}specialnosti/{slug}/">все услуги по направлению</a></p></section>'''
    sch = {'@context': 'https://schema.org', '@type': 'Service', 'name': h1, 'description': lead, 'provider': {'@type': 'ProfessionalService', 'name': BRAND, 'url': BASE}, 'offers': offer(x['price'])}
    page('ru', f'uslugi/{x["slug"]}/{slug}/', f'{h1} — от {money(x["price"])} | {BRAND}', lead[:160], body,
         crumbs=[('Услуги', 'uslugi/'), (x['ru']['name'], f'uslugi/{x["slug"]}/'), (name, f'uslugi/{x["slug"]}/{slug}/')], schema=[sch, fs], ctx=h1,
         kw=[f'{w} {name.lower()}' for w in ('курсовая', 'дипломная', 'вкр', 'диссертация', 'статья', 'чертежи', 'задания', 'помощь')] + seo_kw.for_service(x['slug'], 12) + disc[:6])


def spec_pages():
    for slug, grp, name, disc, soft, topics, kk, en in SPECS:
        r = '../../'
        svcs = [s for s in SERVICES if s['combo'] is True or (s['combo'] == 'eng' and grp == 'eng')]
        cards = ''.join(svc_card(s, r, href=f'{r}uslugi/{s["slug"]}/{slug}/') for s in svcs)
        ctx = f'работа по направлению «{name}»'
        body = f'''{page_hero('ru', 'Специальность', f'Помощь с работами по направлению «{name}»',
                              f'Задания, курсовые, дипломы и ВКР, диссертации, статьи{", чертежи" if grp == "eng" else ""} по направлению «{name}». Консультации специалистов вашей области.', ctx)}
<section class="wrap sec"><h2 class="h2">Чем поможем</h2><div class="grid">{cards}</div></section>
<section class="wrap sec two-col">
<div><h2 class="h2">Дисциплины</h2><ul class="points">{''.join(f'<li>{E(d)}</li>' for d in disc)}</ul><p class="muted">Программы: {E(', '.join(soft))}</p></div>
<div><h2 class="h2">Примеры тем</h2><ul class="points">{''.join(f'<li>{E(t)}</li>' for t in topics)}</ul></div>
</section>
{form_block('ru', '', slug)}'''
        page('ru', f'specialnosti/{slug}/', f'{name}: помощь с курсовой, дипломом, диссертацией, статьёй — {BRAND}',
             f'Помощь с заданиями, курсовыми, дипломами, ВКР, диссертациями и статьями по направлению «{name}». Дисциплины: {", ".join(disc[:4])}.', body,
             crumbs=[('Специальности', 'specialnosti/'), (name, f'specialnosti/{slug}/')], ctx=ctx,
             kw=[f'{w} {name.lower()}' for w in ('курсовая', 'дипломная работа', 'вкр', 'магистерская диссертация', 'статья', 'помощь студентам')] + disc + soft)
        INDEX[-1]['k'] = ' '.join(disc + soft + topics)
    chips = ''.join(f'<a class="chip" href="{s[0]}/">{E(s[2])}</a>' for s in SPECS) + ''.join(f'<span class="chip">{E(d[1])}</span>' for d in DIRS[24:])
    page('ru', 'specialnosti/', f'Специальности — {BRAND}', f'Помощь с работами по {DIRS_N}+ направлениям: инженерия, экономика, IT, дизайн, право, педагогика, медицина.',
         f'<section class="page-hero"><div class="wrap"><h1>Специальности</h1><p class="lead">{DIRS_N}+ направлений: технические, экономические, гуманитарные, медицинские, IT и дизайн. Подробные страницы — по основным, остальные — в списке ниже.</p>{hero_cta("ru")}</div></section><section class="wrap sec"><div class="chips">{chips}</div></section>{form_block("ru")}',
         crumbs=[('Специальности', 'specialnosti/')])
    for _l in LANGS:
        servisy_page(_l)


DISC_SVC = {'Встроенные системы': 'programmirovanie', 'Программирование микроконтроллеров на C++': 'programmirovanie', 'Промышленные контроллеры': 'programmirovanie',
            'SCADA-системы': 'programmirovanie', 'Охрана труда и основы безопасности жизнедеятельности': 'zadaniya', 'Введение в инженерное образование': 'zadaniya'}
DISC_SOFT = {'SCADA-системы': 'SCADA, HMI, Modbus TCP, OPC', 'Линейные системы автоматического регулирования': 'MATLAB/Simulink, Mathcad, Excel',
             'Автоматизация технологических процессов': 'AutoCAD, КОМПАС, ГОСТ 21.208', 'Встроенные системы': 'Arduino IDE, Tinkercad, Proteus',
             'Проектирование автоматизированных систем и комплексов': 'AutoCAD, EPLAN, КОМПАС-Электрик', 'Промышленные контроллеры': 'CODESYS, EcoStruxure Machine Expert, TIA Portal',
             'Программирование микроконтроллеров на C++': 'Arduino IDE, PlatformIO, Proteus', 'Цифровые системы управления': 'MATLAB/Simulink, Python',
             'Охрана труда и основы безопасности жизнедеятельности': 'Excel, Word', 'Введение в инженерное образование': 'Word, PowerPoint, КОМПАС'}


def discipline_pages():
    kinds = ['Лабораторная работа', 'Практическая работа', 'РГР', 'Курсовая работа / проект', 'Расчёт', 'Схема', 'Отчёт', 'Моделирование', 'Программа', 'Презентация и доклад']
    for d in DISC:
        slug = slug_ru(d['name'])
        name = d['name']
        svc = DISC_SVC.get(name, 'zadaniya')
        topics = ''.join(f'<li>{E(x[:1].upper() + x[1:])}</li>' for x in d['topics'])
        kl = ''.join(f'<span class="task">{E(k)}</span>' for k in kinds)
        soft = DISC_SOFT.get(name, '')
        others = ''.join(f'<a class="task" href="../{slug_ru(o["name"])}/">{E(o["name"])}</a>' for o in DISC if o is not d)
        h1 = f'{name}: помощь с лабораторными, практическими и курсовыми'
        lead = f'Разбираем задания по дисциплине «{name}»: что требуется по вашему варианту, как выполнить расчёт, схему или программу и как оформить отчёт. Объясняем ход решения, проверяем вашу работу и готовим к защите.'
        faq, fs = faq_block('ru', [(f'Помогаете с лабораторными по дисциплине «{name}»?', f'Да: разбор задания, порядок выполнения, расчёты{", программа" if svc == "programmirovanie" else ""} и оформление отчёта. Пришлите методичку и номер варианта.'),
                                   ('В каких программах?', (soft or 'По требованиям вашей методички') + '. Если нужна другая программа — напишите, скажем сразу, сможем ли.'),
                                   ('Это официальная помощь от вуза?', 'Нет. Мы независимый сервис консультаций и не связаны с вузами. Используем только ваши задание и методичку.'),
                                   ('Сколько стоит?', f'От {money(SVC[svc]["price"])} за задание. Точная цена — после просмотра задания.')])
        body = f'''{page_hero('ru', 'Дисциплина', h1, lead, f'дисциплина «{name}»', facts_box('ru', SVC[svc]['price'], SVC[svc]['days'], f'<div><small>Программы</small><b>{E(soft.split(",")[0]) if soft else "—"}</b></div>'))}
{guarantees_block('ru', compact=True)}
<section class="wrap sec two-col"><div><p class="kicker">Типовые задания</p><h2 class="h2">Темы и задачи</h2><ul class="points">{topics}</ul></div>
<div><p class="kicker">Виды работ</p><h2 class="h2">С чем поможем</h2><div class="tasks">{kl}</div><p class="muted">{('Программы: ' + E(soft)) if soft else ''}</p></div></section>
{form_block('ru', svc)}
{faq}
<section class="wrap sec"><p class="kicker">Другие дисциплины</p><div class="tasks">{others}</div></section>
{cta_band('ru', f'дисциплина «{name}»')}'''
        page('ru', f'discipliny/{slug}/', f'{name}: лабораторные, курсовые, расчёты — помощь | {BRAND}', lead[:158], body,
             crumbs=[('Дисциплины', 'discipliny/'), (name, f'discipliny/{slug}/')], schema=[fs], ctx=f'дисциплина «{name}»',
             kw=[f'{w} {name.lower()}' for w in ('лабораторная', 'практическая', 'курсовая', 'ргр', 'расчет', 'помощь')] + d['topics'][:10])
        INDEX[-1]['k'] = ' '.join(d['topics']) + ' ' + soft
    tl = ''.join(f'<a class="card svc" href="{slug_ru(d["name"])}/">{svg("code" if DISC_SVC.get(d["name"]) == "programmirovanie" else "calc")}<h3>{E(d["name"])}</h3><p>{E(", ".join(d["topics"][:4]))}</p><div class="meta"><span>{E(d["group"])}</span><span class="go">&rarr;</span></div></a>' for d in DISC)
    body = f'<section class="page-hero"><div class="wrap"><h1>Технические дисциплины</h1><p class="lead">Автоматизация, SCADA, ПЛК, микроконтроллеры, ТАУ, охрана труда: лабораторные, практические, курсовые и расчёты с объяснением.</p>{hero_cta("ru")}</div></section><section class="wrap sec"><div class="grid">{tl}</div></section>{form_block("ru")}'
    page('ru', 'discipliny/', f'Технические дисциплины: SCADA, ПЛК, ТАУ, Arduino — {BRAND}', 'Помощь с лабораторными, практическими и курсовыми по SCADA, ПЛК, ТАУ, микроконтроллерам, автоматизации и охране труда.', body, crumbs=[('Дисциплины', 'discipliny/')])


def misc_pages(lang):
    t = T[lang]
    r = '../' if lang == 'ru' else '../../'
    i = LANGS.index(lang)
    # Срочно
    urg_h1 = {'ru': 'Срочная помощь: курсовые, дипломы, задания за 1–3 дня', 'kk': 'Шұғыл көмек: 1–3 күнде', 'en': 'Urgent help: 1–3 days'}[lang]
    faq, fs = faq_block(lang, faq_items(lang)[-1:] + faq_items(lang)[:2])
    body = f'''{page_hero(lang, t['urgent'], urg_h1, t['urg_p'], t['urgent'])}
{urgent_block(lang, r)}{tasks_block(lang, r)}{form_block(lang)}{faq}'''
    page(lang, 'srochno/', f'{urg_h1} — {BRAND}', t['urg_p'][:158], body, crumbs=[(t['urgent'], 'srochno/')], schema=[fs], alt={l: 'srochno/' for l in LANGS}, ctx=t['urgent'], kw=['срочно курсовая', 'курсовая за 1 день', 'диплом срочно', 'срочная помощь студентам', 'срочно ргр', 'срочно чертеж', 'курсовая за сутки', 'помощь с курсовой срочно'] if lang == 'ru' else None)
    # Отзыв
    ot = t
    form = (f'<section class="wrap sec" id="zayavka"><form class="rev-form card" data-review-form>'
            f'<label>{E(ot["rf_name"])}<input name="name" maxlength="40" placeholder="{E(ot["rf_name_ph"])}"></label>'
            f'<label>{E(ot["rf_who"])}<input name="who" maxlength="60" placeholder="{E(ot["rf_who_ph"])}"></label>'
            f'<label>{E(ot["rf_rate"])}<select name="rating"><option value="5">★★★★★</option><option value="4">★★★★☆</option><option value="3">★★★☆☆</option><option value="2">★★☆☆☆</option><option value="1">★☆☆☆☆</option></select></label>'
            f'<label>{E(ot["rf_text"])}<textarea name="text" rows="5" minlength="10" maxlength="800" required placeholder="{E(ot["rf_text_ph"])}"></textarea></label>'
            f'<label class="chk-line"><input type="checkbox" name="consent" required> {E(ot["rf_consent"])}</label>'
            f'<button class="btn big" type="submit">{E(ot["rf_send"])}</button><p class="rf-msg" data-rf-msg hidden>{E(ot["rf_ok"])}</p></form></section>')
    body = f'''{page_hero(lang, ot['rev_k'], ot['rf_h1'], ot['rf_lead'], ot['rev_k'])}{form}{reviews_block(lang, r)}'''
    page(lang, 'otzyv/', f"{ot['rf_h1']} — {BRAND}", ot['rf_lead'][:158], body, crumbs=[(ot['rev_k'], 'otzyv/')], alt={l: 'otzyv/' for l in LANGS}, ctx=ot['rev_k'])
    # Цены
    rows = ''.join(f'<tr><td><a href="{r}{PREFIX[lang]}uslugi/{s["slug"]}/">{E(s[lang]["name"])}</a></td><td>{t["from"]} {money(s["price"])}</td><td>{t["from"]} {s["days"]} {t["days"]}</td></tr>' for s in SERVICES)
    note = {'ru': 'Стоимость зависит от вида работы, объёма, срока и требований кафедры. Пришлите задание — рассчитаем точную цену бесплатно за 15 минут. Оплата по этапам, договор и чек.',
            'kk': 'Құны жұмыс түріне, көлемге, мерзімге және кафедра талаптарына байланысты. Тапсырманы жіберіңіз — нақты бағаны 15 минутта тегін есептейміз. Кезең-кезеңмен төлеу, шарт және чек.',
            'en': 'The price depends on the type of work, size, deadline and department requirements. Send your task and get an exact quote free within 15 minutes. Pay in stages, with a contract and receipt.'}[lang]
    body = f'''<section class="page-hero"><div class="wrap"><h1>{t['prices']}</h1><p class="lead">{E(note)}</p>{hero_cta(lang)}</div></section>
<section class="wrap sec"><div class="tbl"><table class="prices"><thead><tr><th>{t['service']}</th><th>{t['price']}</th><th>{t['term']}</th></tr></thead><tbody>{rows}</tbody></table></div><p class="disclaimer-line">{E(t['disclaimer'])}</p></section>{form_block(lang)}'''
    page(lang, 'ceny/', f'{t["prices"]} — {BRAND}', note[:158], body, crumbs=[(t['prices'], 'ceny/')], alt={l: 'ceny/' for l in LANGS})
    # Контакты
    body = f'''<section class="page-hero"><div class="wrap"><h1>{t['contacts']}</h1><p class="lead">{E(t['quick_p'])}</p><p class="muted">{E(HOURS[lang])} · {E(OPERATOR)}</p>{hero_cta(lang)}</div></section>{send_block(lang)}{form_block(lang)}'''
    page(lang, 'kontakty/', f'{t["contacts"]} — {BRAND}', t['quick_p'][:158], body, crumbs=[(t['contacts'], 'kontakty/')], alt={l: 'kontakty/' for l in LANGS})
    # Политика
    pol = {
        'ru': [('Кто обрабатывает данные', f'Оператор: {OPERATOR}. Контакт для вопросов о данных: {EMAIL}.'),
               ('Какие данные', 'Сайт не хранит формы на сервере. Калькулятор работает в вашем браузере; кнопки открывают WhatsApp или Telegram с текстом заявки. Дальше вы сами отправляете нам имя, контакт, задание и файлы в мессенджере.'),
               ('Зачем', 'Только чтобы оценить задачу, связаться с вами и выполнить заказ: консультации, проверка, оформление.'),
               ('Мессенджеры и аналитика', 'Переписка в WhatsApp и Telegram обрабатывается этими сервисами по их правилам. Если на сайте подключена веб-аналитика (Яндекс Метрика, Google Analytics), она получает обезличенные данные о посещениях и нажатиях кнопок, без текста заявки и файлов.'),
               ('Кто видит материалы', 'Исполнитель, который работает с вашей задачей. Мы не публикуем ваши материалы и не передаём их другим лицам, кроме случаев, предусмотренных законом.'),
               ('Хранение и удаление', 'Материалы храним в переписке на время работы и до 6 месяцев после неё на случай доработок. Чтобы удалить их раньше, напишите на e-mail или в мессенджер: удалим то, что хранится у нас; копии на серверах мессенджеров удаляются по правилам этих сервисов.'),
               ('Ваши права', 'Вы можете узнать, какие данные у нас есть, исправить их или попросить удалить.')],
        'kk': [('Деректерді кім өңдейді', f'Оператор: {OPERATOR}. Байланыс: {EMAIL}.'),
               ('Қандай деректер', 'Сайт формаларды серверде сақтамайды. Калькулятор браузерде жұмыс істейді; батырмалар WhatsApp немесе Telegram ашады.'),
               ('Не үшін', 'Тапсырманы бағалау, сізбен байланысу және тапсырысты орындау үшін ғана.'),
               ('Мессенджерлер', 'WhatsApp пен Telegram-дағы хат алмасуды осы сервистер өз ережелері бойынша өңдейді.'),
               ('Сақтау және жою', 'Материалдарды жұмыс кезінде және одан кейін 6 айға дейін сақтаймыз. Ертерек жоюды сұрай аласыз.')],
        'en': [('Who processes data', f'Operator: {OPERATOR}. Contact: {EMAIL}.'),
               ('What data', 'The site doesn’t store forms on a server. The calculator runs in your browser; buttons open WhatsApp or Telegram with your request.'),
               ('Why', 'Only to estimate your task, contact you and deliver the service.'),
               ('Messengers and analytics', 'WhatsApp and Telegram process chats under their own policies. Web analytics, if enabled, receives anonymous visit and click data only.'),
               ('Storage and deletion', 'We keep materials during the work and up to 6 months afterwards. You can ask us to delete them earlier.')],
    }[lang]
    secs = ''.join(f'<h2>{E(h)}</h2><p>{E(p)}</p>' for h, p in pol)
    body = f'<section class="page-hero"><div class="wrap"><h1>{t["privacy"]}</h1></div></section><section class="wrap sec doc">{secs}</section>'
    page(lang, 'privacy/', f'{t["privacy"]} — {BRAND}', pol[1][1][:158], body, crumbs=[(t['privacy'], 'privacy/')], alt={l: 'privacy/' for l in LANGS})
    # Поиск
    body = f'''<section class="page-hero"><div class="wrap"><h1>{t['search_h']}</h1>
<label class="search-box">{svg('search', 'si')}<input type="search" id="q" placeholder="{E(t['search_ph'])}" autofocus aria-label="{t['search']}"></label></div></section>
<section class="wrap sec"><ul class="results" id="results" data-lang="{lang}" data-root="{r}"></ul></section>'''
    page(lang, 'poisk/', f'{t["search_h"]} — {BRAND}', t['search_h'], body, alt={l: 'poisk/' for l in LANGS}, index=False)


def og_and_icons():
    """og.png (1200×630) и apple-touch-icon.png рендерятся через Playwright, если он установлен; иначе берутся готовые из assets/."""
    a = os.path.join(HERE, 'assets')
    if os.path.exists(os.path.join(a, 'og.jpg')) and '--og' not in sys.argv:
        return
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print('playwright не найден — og.png не обновлён')
        return
    og = f'''<html><body style="margin:0;width:1200px;height:630px;background:radial-gradient(800px 480px at 15% 0%,rgba(92,108,255,.45),transparent 60%),radial-gradient(700px 420px at 100% 100%,rgba(242,66,63,.28),transparent 60%),#0b101c;font-family:Unbounded,Manrope,sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 90px;box-sizing:border-box">
<div style="display:flex;align-items:center;gap:26px">{logo_inline('o').replace('class="logo-mark"', 'width="150" height="150"')}<div style="font-size:92px;font-weight:700;letter-spacing:-2px">DISSER<span style="color:#ff8a1f">IO</span></div></div>
<div style="font-size:38px;margin-top:34px;line-height:1.25;font-weight:600">Задания · курсовые · дипломы ·<br>диссертации · статьи · чертежи</div>
<div style="font-family:Manrope,sans-serif;font-size:28px;margin-top:26px;color:#ffb877">Срочно — от 24 часов · RU · KZ · EN</div></body></html>'''
    icon = f'<html><body style="margin:0;width:180px;height:180px">{open(os.path.join(a, "favicon.svg"), encoding="utf-8").read().replace("<svg ", "<svg width=\"180\" height=\"180\" ", 1)}</body></html>'
    with sync_playwright() as p:
        kw = {'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}
        b = p.chromium.launch(**kw)
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        pg.set_content(og); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(a, 'og.jpg'), type='jpeg', quality=82)
        # apple-touch-icon берётся готовым из DISSERIO/BRAND/png (знак v3 на всю площадь, без прозрачных углов)
        b.close()


PLACEHOLDERS = ['77000000000', '+7 700 000 00 00', 'example.kz', 'example.com', 'disserio_help', 'info@disserio.kz']


def check_config():
    from data import DOMAIN as D
    bad = [p for p in PLACEHOLDERS if p in (WHATSAPP, PHONE, D, TELEGRAM, EMAIL)]
    if bad:
        msg = 'В data.py остались заглушки: ' + ', '.join(bad)
        if '--prod' in sys.argv:
            sys.exit('ОШИБКА: ' + msg + '. Заполните реальные контакты перед публикацией.')
        print('ВНИМАНИЕ:', msg, '(для публикации запускайте с --prod)')


GEO_JS = "<script>" + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "geo.js"), encoding="utf-8").read() + "</script>"


def main():
    check_config()
    og_and_icons()
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    shutil.copytree(os.path.join(HERE, 'assets'), os.path.join(OUT, 'assets'))
    for lang in LANGS:
        home(lang)
        service_pages(lang)
        misc_pages(lang)
    spec_pages()
    discipline_pages()
    import seo_geo, seo_blog, seo_ru, seo_big
    seo_geo.build(sys.modules[__name__])
    seo_ru.build(sys.modules[__name__])
    seo_blog.build(sys.modules[__name__])
    import d3
    d3.build(sys.modules[__name__])
    seo_big.build(sys.modules[__name__])
    seo_big.build_base(sys.modules[__name__])
    open(os.path.join(OUT, 'assets', 'search.json'), 'w', encoding='utf-8').write(strip_prices(json.dumps(INDEX, ensure_ascii=False)))
    _today = __import__("datetime").date.today().isoformat()
    _parts = {}
    for p in PAGES:
        seg = p.split('/')[0] if p.split('/')[0] not in ('kk', 'en') else p.split('/')[0] + '-' + (p.split('/')[1] or 'home')
        key = {'raboty': 'raboty', 'kk-raboty': 'kk-raboty', 'en-raboty': 'en-raboty', 'temy': 'temy', 'kk-temy': 'temy', 'en-temy': 'temy',
               'vuzy': 'vuzy', 'kk-vuzy': 'vuzy', 'en-vuzy': 'vuzy', 'goroda': 'goroda', 'kk-goroda': 'goroda', 'en-goroda': 'goroda'}.get(seg, 'main')
        _parts.setdefault(key, []).append(p)
    _sm = []
    for key, ps in _parts.items():
        for n in range(0, len(ps), 40000):
            fn = f'sitemap-{key}{"-" + str(n // 40000 + 1) if n else ""}.xml'
            open(os.path.join(OUT, fn), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{BASE}/{p}</loc><lastmod>{_today}</lastmod></url>\n' for p in ps[n:n + 40000]) + '</urlset>\n')
            _sm.append(fn)
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<sitemap><loc>{BASE}/{fn}</loc><lastmod>{_today}</lastmod></sitemap>\n' for fn in _sm) + '</sitemapindex>\n')
    shutil.copy(os.path.join(HERE, 'assets', 'favicon.ico'), os.path.join(OUT, 'favicon.ico'))
    open(os.path.join(OUT, 'site.webmanifest'), 'w').write(json.dumps({'name': 'Disserio', 'short_name': 'Disserio', 'start_url': '/', 'display': 'standalone',
        'background_color': '#0a1a2f', 'theme_color': '#0a1a2f', 'icons': [{'src': '/assets/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
        {'src': '/assets/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]}))
    open(os.path.join(OUT, 'yandex_65e87226ed3e5d3e.html'), 'w').write('<html>\n<head>\n<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n</head>\n<body>Verification: 65e87226ed3e5d3e</body>\n</html>\n')  # Яндекс Вебмастер
    open(os.path.join(OUT, 'google4d3964dd23f1e809.html'), 'w').write('google-site-verification: google4d3964dd23f1e809.html')  # Google Search Console
    open(os.path.join(OUT, 'llms.txt'), 'w', encoding='utf-8').write(
        "# Disserio (Диссерио)\n> Более 13 лет на рынке. Консультации и помощь с учебными заданиями: курсовые, дипломы, диссертации, статьи, чертежи (КОМПАС, AutoCAD), 3D-модели, MATLAB-моделирование, презентации. Казахстан, Россия, СНГ. Языки: русский, казахский, английский и ещё 19. Авторство не продаётся; договор и чек; доработки бесплатно; стоимость считается по заданию бесплатно за 15 минут.\n\n"
        f"- [Услуги]({BASE}/uslugi/)\n- [Чертежи, 3D и моделирование]({BASE}/uslugi/chertezhi/)\n- [3D-модели]({BASE}/3d/)\n- [Города]({BASE}/goroda/)\n- [Блог]({BASE}/blog/)\n- [English]({BASE}/en/)\n- [Қазақша]({BASE}/kk/)\n"
        f"- Контакты: info@soavtor.org\n- Карта сайта: {BASE}/sitemap.xml\n")
    # Google AdSense: publisher ID is public. Subdomain sites carry their own ads.txt too.
    open(os.path.join(OUT, 'ads.txt'), 'w').write('google.com, pub-6333627116855311, DIRECT, f08c47fec0942fa0\n' + ''.join(f'subdomain={h}.disserio.com\n' for h in ('planner', 'faunary', 'onomia', 'tintory', 'stellary', 'mycora', 'normallife', 'corporatebs', 'spenditall', 'amoria', 'biosphere', 'gamenexus', 'mechanica', 'personascope')))
    open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\nDisallow: /poisk/\nDisallow: /kk/poisk/\nDisallow: /en/poisk/\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: YandexAdditional\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    open(os.path.join(OUT, '_headers'), 'w').write('/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Strict-Transport-Security: max-age=31536000\n  Content-Security-Policy: frame-ancestors \'self\' https://metrika.yandex.ru https://metrika.yandex.kz https://metrica.yandex.com https://webvisor.com https://*.webvisor.com\n')
    nf = f'''<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 — {BRAND}</title><link rel="icon" href="/assets/favicon.svg"><link rel="stylesheet" href="/assets/style.css"></head>
<body class="nf"><section class="page-hero"><div class="wrap"><a class="brand" href="/">{logo("n")}<span>{wordmark()}</span></a><h1 id="nh">Страница не найдена</h1><p class="lead" id="nl">Адрес изменился или в нём опечатка. Вот куда обычно идут отсюда.</p><nav class="nf-links"><a href="/uslugi/">Услуги</a><a href="/ceny/">Цены</a><a href="/temy/">Темы работ</a><a href="/3d/">3D и чертежи</a><a href="/blog/">Блог</a><a href="/servisy/">Бесплатные инструменты</a><a href="/kontakty/">Контакты</a></nav><div class="hero-cta"><a class="btn big" id="nm" href="/">На главную</a><a class="btn big wa" href="{wa(T['ru']['wa_hello'])}">{WA_ICON}WhatsApp</a></div></div></section>
<script>(function(){{var m=location.pathname.match(/^[/](kk|en)[/]/);if(!m)return;var k=m[1],t={{kk:['Бет табылмады','Мекенжай өзгерген немесе қате терілген.','Басты бетке'],en:['Page not found','The address has changed or has a typo.','Home page']}}[k];document.documentElement.lang=k;nh.textContent=t[0];nl.textContent=t[1];nm.textContent=t[2];nm.href='/'+k+'/';document.querySelector('.nf-links').hidden=true}})()</script></body></html>'''
    open(os.path.join(OUT, '404.html'), 'w', encoding='utf-8').write(nf)
    key = '5d2c8e1f7a9b4c3e8f1a2b6d4e9c7a31'  # IndexNow (Яндекс, Bing)
    open(os.path.join(OUT, f'{key}.txt'), 'w').write(key)
    open(os.path.join(OUT, 'indexnow-urls.txt'), 'w').write('\n'.join(f'{BASE}/{p}' for p in PAGES) + '\n')
    print('pages:', len(PAGES), '+ search')  # INDEXNOW


if __name__ == '__main__':
    main()
