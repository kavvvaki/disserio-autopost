# Copies the Steam art GameNexus shows into .media/ as small WebP files, so pages serve them from our own domain
# (Steam's image servers are blocked in some countries, e.g. Vietnam). Already fetched files are kept (CI cache).
#   c/<st>.webp  cover 300x450 (library) · w/<st>.webp header 460 wide · h/<st>.webp hero 1600 wide · s/<st>-<i>.webp screenshot 960x540
import io, json, os, sys, urllib.request, concurrent.futures as cf
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '.media')
CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
M = json.load(open(f'{HERE}/media.json')); G = json.load(open(f'{HERE}/games.json'))
page = {g['id'] for g in G[:450]}
for d in 'cwhs': os.makedirs(f'{OUT}/{d}', exist_ok=True)
def job_list():
    ranked = sorted((m.get('on') or 0, k) for k, m in M.items() if m.get('st'))[::-1]
    top = {k for _, k in ranked[:250]}
    for k, m in M.items():
        st = m.get('st')
        if not st: continue
        if m.get('lib'): yield (f'c/{st}.webp', CDN + f'{st}/library_600x900.jpg', (300, 450), 'cover')
        if not m.get('nohd'): yield (f'w/{st}.webp', CDN + f"{st}/{m.get('hd', 'header.jpg')}", (460, 215), 'fit')
        if m.get('hero') and (k in top or k in page): yield (f'h/{st}.webp', CDN + f'{st}/library_hero.jpg', (1600, 517), 'fit')
        if k in page or k in top or (m.get('rec') or 0) > 20000:
            for i, ss in enumerate((m.get('ss') or [])[:6 if k in page else 4]):
                yield (f's/{st}-{i}.webp', CDN + f'{st}/{ss}.1920x1080.jpg', (960, 540), 'fit')
def one(j):
    rel, url, size, mode = j; f = f'{OUT}/{rel}'
    if os.path.exists(f): return 'kept'
    try:
        raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'GameNexus media (gamenexus.disserio.com)'}), timeout=30).read()
        im = Image.open(io.BytesIO(raw)).convert('RGB')
        if mode == 'cover': im = im.resize(size, Image.LANCZOS)
        else: im.thumbnail(size, Image.LANCZOS)
        im.save(f, 'WEBP', quality=72 if rel[0] in 'hs' else 80, method=4); return 'new'
    except Exception as e: return 'fail'
jobs = list(job_list())
with cf.ThreadPoolExecutor(8) as ex: res = list(ex.map(one, jobs))
from collections import Counter; print(len(jobs), Counter(res))
