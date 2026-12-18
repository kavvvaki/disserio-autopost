#!/usr/bin/env python3
"""Делит собранный сайт: большие разделы уходят в r2site/ (для R2), остальное остаётся в site/ (Workers assets).
Запуск после gen.py: python3 split_site.py
Лимит Workers: 20 000 файлов в assets. R2 лимита на число файлов не имеет."""
import json, os, shutil, sys
SITE, OUT = "site", "r2site"
OFFLOAD = set(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "r2_prefixes.json"))))  # единый список разделов R2
if os.path.isdir(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)
moved = 0
for name in sorted(os.listdir(SITE)):
    p = os.path.join(SITE, name)
    if os.path.isdir(p) and name in OFFLOAD:
        moved += sum(len(f) for _, _, f in os.walk(p))
        shutil.move(p, os.path.join(OUT, name))
left = sum(len(f) for _, _, f in os.walk(SITE))
print(f"в R2: {moved} файлов; остаётся в assets: {left} (лимит 20000)")
if left >= 19000:
    sys.exit("Слишком много файлов в assets")
