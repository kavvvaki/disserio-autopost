#!/usr/bin/env python3
"""Проверка собранного сайта: внутренние ссылки, якоря, H1, title/description, canonical, og:image, hreflang, заглушки.
Запуск после gen.py: python check.py  (код выхода 1 при ошибках).
Пустая или урезанная сборка — ошибка: нет site/, нет обязательных файлов, HTML меньше минимума
или число страниц упало относительно expected_pages.json больше чем на MAX_DROP (по умолчанию 5%)."""
import json
import collections
import os
import re
import sys
from urllib.parse import urlparse, unquote

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, 'site')
errors, warns = [], []
EXPECTED = os.path.join(HERE, 'expected_pages.json')
REQUIRED = ('index.html', '404.html', 'sitemap.xml', 'robots.txt', '_headers')
if not os.path.isdir(SITE):
    print('FAIL: нет папки site/ — сначала python gen.py')
    sys.exit(1)
for f in REQUIRED:
    if not os.path.exists(os.path.join(SITE, f)):
        errors.append(f'нет обязательного файла {f}')
titles, descs = collections.defaultdict(list), collections.defaultdict(list)
files = [os.path.join(d, f) for d, _, fs in os.walk(SITE) for f in fs if f.endswith('.html') and not f.startswith(('google', 'yandex_'))]
ids = {}
for p in files:
    ids[p] = set(re.findall(r'\bid="([^"]+)"', open(p, encoding='utf-8').read()))


def target(src, href):
    u = urlparse(href)
    path = unquote(u.path)
    if path.startswith('/'):
        t = os.path.join(SITE, path.lstrip('/'))
    else:
        t = os.path.normpath(os.path.join(os.path.dirname(src), path)) if path else src
    if os.path.isdir(t):
        t = os.path.join(t, 'index.html')
    return t, u.fragment


for p in files:
    s = open(p, encoding='utf-8').read()
    rel = os.path.relpath(p, SITE)
    if rel == '404.html':
        continue
    h1 = len(re.findall(r'<h1[\s>]', s))
    if h1 != 1:
        errors.append(f'{rel}: H1 = {h1}')
    for tag in ('<title>', 'name="description"', 'rel="canonical"', 'og:image'):
        if tag not in s:
            errors.append(f'{rel}: нет {tag}')
    if 'noindex' not in s:
        m = re.search(r'<title>(.*?)</title>', s)
        if m:
            titles[m.group(1)].append(rel)
        m = re.search(r'name="description" content="(.*?)"', s)
        if m:
            descs[m.group(1)].append(rel)
    for href in re.findall(r'href="([^"]+)"', s):
        if href.startswith(('http', 'mailto:', 'tel:', 'data:')):
            continue
        t, frag = target(p, href)
        if not os.path.exists(t):
            errors.append(f'{rel}: битая ссылка {href}')
        elif frag and t.endswith('.html') and frag not in ids.get(t, set()):
            errors.append(f'{rel}: нет якоря #{frag} в {os.path.relpath(t, SITE)}')
    m = re.search(r'<html lang="(\w+)"', s)
    if not m:  # служебные файлы (подтверждение Google и т.п.)
        continue
    lang = m.group(1)
    for hl in re.findall(r'hreflang="(\w+)" href="https://[^/]+/([^"]*)"', s):
        if hl[0] == 'x-default':
            continue
        t = os.path.join(SITE, hl[1], 'index.html') if hl[1] else os.path.join(SITE, 'index.html')
        if not os.path.exists(t):
            errors.append(f'{rel}: hreflang {hl[0]} ведёт на несуществующую страницу')
    if 'example.kz' in s:
        errors.append(f'{rel}: example.kz')
for k, v in titles.items():
    if len(v) > 1:
        warns.append(f'одинаковый title у {len(v)} стр.: {k[:60]}')
for k, v in descs.items():
    if len(v) > 1:
        warns.append(f'одинаковый description у {len(v)} стр.: {", ".join(v[:3])}')
exp = json.load(open(EXPECTED, encoding='utf-8')) if os.path.exists(EXPECTED) else {}
min_html = int(os.getenv('MIN_HTML', exp.get('min_html', 1000)))
max_drop = float(os.getenv('MAX_DROP', exp.get('max_drop', 0.05)))
if len(files) < min_html:
    errors.insert(0, f'HTML {len(files)} < минимума {min_html} (пустая или урезанная сборка)')
if exp.get('html') and len(files) < exp['html'] * (1 - max_drop):
    errors.insert(0, f'HTML {len(files)}: упало больше чем на {int(max_drop * 100)}% от ожидаемых {exp["html"]} — '
                     f'если страницы убраны намеренно, обновите expected_pages.json (python check.py --update-expected)')
if exp.get('html') and len(files) != exp['html']:
    warns.insert(0, f'число HTML изменилось: было {exp["html"]}, стало {len(files)} ({len(files) - exp["html"]:+d})')
# geo.js может отправить только на версии, которые реально собраны
geo = open(os.path.join(HERE, 'assets', 'geo.js'), encoding='utf-8').read()
m = re.search(r'HAVE=isH\?\[([^\]]*)\]:"([^"]*)"', geo)
if not m:
    errors.append('geo.js: не найден список доступных языков HAVE')
else:
    for lg in re.findall(r'"(\w+)"', m.group(1)):
        if lg != 'ru' and not os.path.exists(os.path.join(SITE, lg, 'index.html')):
            errors.append(f'geo.js: главная может перенаправить на /{lg}/, а такой страницы нет')
    for lg in m.group(2).split():
        if lg != 'ru' and not os.path.exists(os.path.join(SITE, lg, '3d', 'index.html')):
            errors.append(f'geo.js: /3d/ может перенаправить на /{lg}/3d/, а такой страницы нет')
sm = os.path.join(SITE, 'sitemap.xml')
if os.path.exists(sm):
    s_idx = open(sm, encoding='utf-8').read()
    if '<sitemap>' not in s_idx and '<url>' not in s_idx:
        errors.append('sitemap.xml пустой')
if '--update-expected' in sys.argv and not errors:
    json.dump({'html': len(files), 'min_html': min_html, 'max_drop': max_drop}, open(EXPECTED, 'w', encoding='utf-8'), indent=1)
    print('expected_pages.json обновлён')
print(f'HTML: {len(files)}; ошибок: {len(errors)}; предупреждений: {len(warns)}')
# Бесплатный тариф Workers: до 20 000 файлов на сайт. Запас нужен, чтобы сайт работал и без платного тарифа.
n_files = sum(len(f) for _, _, f in os.walk(SITE))
if n_files >= 19900: errors.append(f'файлов {n_files}: предел бесплатного тарифа 20 000')
elif n_files >= 19300: warns.append(f'файлов {n_files} из 20 000: скоро предел бесплатного тарифа')
for e in errors[:50]:
    print('  ✗', e)
for w in warns[:20]:
    print('  !', w)
sys.exit(1 if errors else 0)
