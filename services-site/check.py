#!/usr/bin/env python3
"""Проверка собранного сайта: внутренние ссылки, якоря, H1, title/description, canonical, og:image, hreflang, заглушки.
Запуск после gen.py: python check.py  (код выхода 1 при ошибках)."""
import collections
import os
import re
import sys
from urllib.parse import urlparse, unquote

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, 'site')
errors, warns = [], []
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
print(f'HTML: {len(files)}; ошибок: {len(errors)}; предупреждений: {len(warns)}')
for e in errors[:50]:
    print('  ✗', e)
for w in warns[:20]:
    print('  !', w)
sys.exit(1 if errors else 0)
