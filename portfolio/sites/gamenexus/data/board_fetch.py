# Board game photos from Wikimedia Commons (the image a Wikidata item names, P18), copied into .media/b/ as WebP 3:4
# with author and licence in .media/b/credits.json. Only free licences (CC, public domain) are kept. Runs in CI next to
# media_fetch.py; files already fetched stay (CI cache), so Commons sees a few requests per new game, politely spaced.
import hashlib, io, json, os, re, html, time, urllib.parse, urllib.request
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '.media', 'b'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'GameNexusBot/1.0 (https://gamenexus.disserio.com; info@soavtor.org)'}
IMG = json.load(open(f'{HERE}/board_img.json'))
CRED_F = f'{OUT}/credits.json'; CRED = json.load(open(CRED_F)) if os.path.exists(CRED_F) else {}
FREE = re.compile(r'^(CC0|CC BY|CC-BY|Public domain|PD)', re.I)

def get(url, tries=5):
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and k < tries - 1: time.sleep(15 * (k + 1)); continue
            raise

todo = [q for q in IMG if q not in CRED or not os.path.exists(f'{OUT}/{q}.webp')]
names = sorted({IMG[q] for q in todo}); meta = {}
for i in range(0, len(names), 20):
    t = '|'.join('File:' + n for n in names[i:i + 20])
    try: r = json.loads(get('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=500&titles=' + urllib.parse.quote(t)))
    except Exception as e: print('meta fail', e); continue
    norm = {x['to']: x['from'] for x in r['query'].get('normalized', [])}
    for p in r['query']['pages'].values():
        if 'imageinfo' not in p: continue
        ii = p['imageinfo'][0]; em = ii.get('extmetadata', {})
        g = lambda k: re.sub(r'<[^>]+>', '', html.unescape(em.get(k, {}).get('value', ''))).strip()
        meta[norm.get(p['title'], p['title'])[5:]] = {'thumb': ii.get('thumburl'), 'page': ii.get('descriptionurl'), 'author': re.sub(r'\s+', ' ', g('Artist'))[:100], 'license': g('LicenseShortName')}
    time.sleep(1.5)

ok = skip = 0
for q in todo:
    m = meta.get(IMG[q])
    if not m or not m['thumb'] or not FREE.match(m['license'] or ''): skip += 1; continue
    try:
        im = Image.open(io.BytesIO(get(m['thumb']))).convert('RGB'); w, h = im.size
        if w / h > 3 / 4: nw = int(h * 3 / 4); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else: nh = int(w * 4 / 3); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
        im.resize((360, 480), Image.LANCZOS).save(f'{OUT}/{q}.webp', 'WEBP', quality=80)
        CRED[q] = {'author': m['author'] or 'Wikimedia Commons', 'license': m['license'], 'page': m['page']}; ok += 1
    except Exception as e: print('img fail', q, e); skip += 1
    time.sleep(0.4)
json.dump(CRED, open(CRED_F, 'w'), ensure_ascii=False, indent=0)
print(f'board photos: {ok} new, {skip} skipped, {len(CRED)} total')
