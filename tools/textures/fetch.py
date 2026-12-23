"""Download planet textures (Solar System Scope, CC BY 4.0) and save web-sized WebP copies for Stellary.
Run in GitHub Actions (the dev sandbox has no access to the site). Existing files are skipped."""
import io, sys, urllib.request
from pathlib import Path
from PIL import Image

OUT = Path('portfolio/sites/space-atlas/brand/tex'); OUT.mkdir(parents=True, exist_ok=True)
BASE = 'https://www.solarsystemscope.com/textures/download/'
NAMES = ['sun', 'mercury', 'venus_surface', 'venus_atmosphere', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'stars_milky_way']
ok = 0
for n in NAMES + ['saturn_ring_alpha']:
    ext = 'png' if n == 'saturn_ring_alpha' else 'jpg'
    dst = OUT / f'{n}-2k.webp'
    if dst.exists(): ok += 1; continue
    try:
        req = urllib.request.Request(f'{BASE}2k_{n}.{ext}', headers={'User-Agent': 'Mozilla/5.0 (stellary texture fetch; +https://stellary.disserio.com)'})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read()))
        im = im.convert('RGBA' if n == 'saturn_ring_alpha' else 'RGB')
        w = 2048 if n != 'saturn_ring_alpha' else min(im.width, 2048)
        im2 = im.resize((w, max(1, round(im.height * w / im.width))), Image.LANCZOS)
        im2.save(dst, 'WEBP', quality=82, method=6)
        im2.resize((1024, max(1, im2.height // 2)), Image.LANCZOS).save(OUT / f'{n}-1k.webp', 'WEBP', quality=80, method=6)
        ok += 1; print('ok', n, im.size)
    except Exception as e:
        print('fail', n, e, file=sys.stderr)
# 4k versions for close-up exploration (downscaled from the 8k maps)
for n in ['mars', 'jupiter', 'saturn', 'moon', 'mercury', 'venus_surface']:
    dst = OUT / f'{n}-4k.webp'
    if dst.exists(): continue
    try:
        req = urllib.request.Request(f'{BASE}8k_{n}.jpg', headers={'User-Agent': 'Mozilla/5.0 (stellary texture fetch; +https://stellary.disserio.com)'})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=120).read())).convert('RGB')
        im.resize((4096, 2048), Image.LANCZOS).save(dst, 'WEBP', quality=80, method=6); print('ok 4k', n, im.size)
    except Exception as e:
        print('fail 4k', n, e, file=sys.stderr)
(OUT / 'CREDITS.txt').write_text('Planet textures: Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0, based on NASA imagery.\nEarth and Moon: three.js examples (MIT), based on NASA Blue Marble / Black Marble.\n')
print(f'{ok} textures ready')
