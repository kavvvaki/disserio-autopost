# First look at free material for Nadiroc: contact sheets of CC0 rock scans (Poly Haven, ambientCG) and free-licence photos from Wikimedia Commons.
import io, json, os, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
UA = {'User-Agent': 'NadirocBot/1.0 (https://nadiroc.disserio.com; support@disserio.com)'}; O = 'portfolio/tools/nadiroc/pick/found'; os.makedirs(O, exist_ok=True)
def get(u):
    for _ in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
        except Exception as e: err = e
    print('fail', u, err); return None
def sheet(items, name, s=230, cols=8):
    def one(i):
        b = get(i[1])
        try: im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((s, s)); return i[0], im
        except Exception: return i[0], None
    with ThreadPoolExecutor(6) as p: got = [x for x in p.map(one, items) if x[1]]
    for k in range(0, len(got), 48):
        part = got[k:k + 48]; W = Image.new('RGB', (cols * s, (len(part) + cols - 1) // cols * (s + 14)), 'white'); d = ImageDraw.Draw(W)
        for n, (t, im) in enumerate(part): x, y = n % cols * s, n // cols * (s + 14); W.paste(im, (x, y)); d.text((x + 2, y + s), t[:36], fill='black')
        W.save(f'{O}/{name}-{k // 48}.jpg', quality=80)
P = {}
for c in ['rock', 'terrain', 'metal']:
    j = json.loads(get(f'https://api.polyhaven.com/assets?t=textures&c={c}') or '{}'); P.update({k: 1 for k in j})
sheet([(k, f'https://cdn.polyhaven.com/asset_img/thumbs/{k}.png?width=256&height=256') for k in sorted(P)], 'ph')
A = []
for q in ['rock', 'lava', 'ground', 'metal', 'ice']:
    j = json.loads(get(f'https://ambientcg.com/api/v2/full_json?type=Material&q={q}&include=imageData&limit=60&sort=Popular') or '{}')
    for a in j.get('foundAssets', []):
        im = a.get('previewImage', {}); u = im.get('256-PNG') or im.get('256-JPG-FFFFFF') or next(iter(im.values()), None)
        if u and a['assetId'] not in dict(A): A.append((a['assetId'], u))
sheet(A, 'ac')
Q = ['peridotite xenolith', 'olivine crystals', 'ringwoodite', 'granite texture', 'gneiss outcrop', 'gabbro rock', 'pillow basalt', 'ophiolite Moho', 'diamond in kimberlite', 'Widmanstätten pattern', 'pallasite', 'Kola Superdeep Borehole', 'Inge Lehmann', 'Andrija Mohorovičić', 'diamond anvil cell', 'seismogram', 'Mount Everest north face', 'Challenger Deep Trieste', 'Mponeng gold mine', 'Grand Canyon strata', 'aurora from ISS', 'lava lake', 'drill core geology', 'JOIDES Resolution', 'Chikyu ship', 'Iceland rift Silfra', 'San Andreas fault aerial', 'iron meteorite slice', 'Beno Gutenberg', 'folded rock strata']
meta = {}
for q in Q:
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': 14, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 330})
    pages = (json.loads(get(u) or '{}').get('query') or {}).get('pages', {}); items = []
    for p in sorted(pages.values(), key=lambda p: p['index']):
        i = p['imageinfo'][0]; m = i['extmetadata']; lic = m.get('LicenseShortName', {}).get('value', '')
        if not lic.lower().startswith(('public domain', 'cc0', 'cc by', 'pd')) or i['width'] < 900: continue
        k = str(p['pageid']); meta[k] = {'t': p['title'], 'lic': lic, 'by': m.get('Artist', {}).get('value', '')[:300], 'w': i['width'], 'h': i['height'], 'url': i['url'], 'page': i['descriptionurl'], 'q': q}; items.append((f'{k} {lic}', i['thumburl']))
    meta['q ' + q] = [x[0] for x in items]
    P2 = globals().setdefault('ALL', []); P2 += [(f'{x[0]} {q}', x[1]) for x in items]
sheet(ALL, 'wm'); json.dump(meta, open(f'{O}/commons.json', 'w'), ensure_ascii=False, indent=0)
