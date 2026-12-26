"""Real photos for the sites from Pexels and Pixabay (free for commercial use). Two steps, so that every picture is chosen by eye:
1. candidates: 6 previews per name on a contact sheet, ids in candidates.json   2. final: ids from pick.json at full size with authors.
Keys come from the environment only."""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(f'{H}/list.json')); PX, PB = os.getenv('PEXELS_API_KEY', '').strip(), os.getenv('PIXABAY_API_KEY', '').strip()
def get(u, h={}, tries=2):
    if 'wikimedia' in u: time.sleep(1.2); tries = 5
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; DisserioPhotos/1.0; +https://disserio.com)', **h}), timeout=25).read()
        except Exception as e: err = str(e)[:90]; time.sleep((25 * (k + 1)) if '429' in err else 3 + 5 * k)
    print('fail', err, flush=True); return None
def search(q):
    out = []
    if q.startswith('commons:'): time.sleep(9); return commons(q[8:])
    if PX:
        d = get('https://api.pexels.com/v1/search?' + urllib.parse.urlencode({'query': q, 'per_page': 6}), {'Authorization': PX})
        for p in json.loads(d or b'{}').get('photos', []): out.append({'id': f"px{p['id']}", 'small': p['src']['medium'], 'big': p['src']['large2x'], 'by': p['photographer'], 'url': p['url']})
    if PB and len(out) < 6:
        d = get('https://pixabay.com/api/?' + urllib.parse.urlencode({'key': PB, 'q': q, 'image_type': 'photo', 'safesearch': 'true', 'per_page': 6}))
        for p in json.loads(d or b'{}').get('hits', []): out.append({'id': f"pb{p['id']}", 'small': p['webformatURL'], 'big': p['largeImageURL'], 'by': p['user'], 'url': p['pageURL']})
    if len(out) < 3: out += openverse(q)
    if len(out) < 2: out += commons(q)
    return out[:8]
def openverse(q):  # CC0 photographs from StockSnap and rawpixel, no key needed; anonymous use allows about 20 requests a minute
    u = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'license': 'cc0,pdm', 'source': 'stocksnap,rawpixel', 'extension': 'jpg', 'page_size': 14, 'mature': 'false'}); d = None
    for k in range(3):
        time.sleep(4); d = get(u, tries=1)
        if d: break
        time.sleep(62)
    r = [p for p in json.loads(d or b'{}').get('results', []) if (p.get('width') or 900) >= 700]; r.sort(key=lambda p: p['source'] != 'stocksnap')
    return [{'id': f"ov{p['id']}", 'small': p['url'], 'big': p['url'], 'by': p.get('creator') or p['source'], 'url': p['foreign_landing_url'], 'lic': p['license']} for p in r[:8]]
def ask(u):  # Commons sometimes answers 200 with an error or without results when it is busy: ask again
    d = None
    for k in range(5):
        d = get(u)
        if b'"pages"' in (d or b''): return d
        print('empty', (d or b'')[:160], flush=True); time.sleep(12 + 15 * k)
    return d
def commons(q):  # Wikimedia Commons: public domain, CC0, CC BY and CC BY-SA with the author's name
    d = ask('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6, 'gsrsearch': f'{q} filetype:bitmap filemime:jpeg', 'gsrlimit': 12, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 1280})); out = []
    for p in sorted(json.loads(d or b'{}').get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 99)):
        i = p['imageinfo'][0]; m = i.get('extmetadata', {}); lic = m.get('LicenseShortName', {}).get('value', '')
        if i['width'] < 900 or not re.match(r'(CC0|Public domain|CC BY( |-SA ))', lic): continue
        out.append({'id': f"wm{p['pageid']}", 'small': i['thumburl'].replace('/1280px-', '/330px-'), 'big': i['thumburl'], 'by': re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:80], 'url': i['descriptionurl'], 'lic': lic})
    return out[:6]
def fit(b, w, h):
    im = Image.open(io.BytesIO(b)).convert('RGB'); r = max(w / im.width, h / im.height); im = im.resize((max(w, round(im.width * r)), max(h, round(im.height * r))), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
if sys.argv[1] == 'candidates':
    f = f'{H}/candidates.json'; C = json.load(open(f)) if os.path.exists(f) else {}; print('keys', bool(PX), bool(PB))
    for g, names in L.items():
        rows = []
        for n, q in names.items():
            k = f'{g}/{n}'
            if k in C and C[k].get('q') == q and len(C[k]['c']) > 1: continue
            c = search(q); C[k] = {'q': q, 'c': c}; im = Image.new('RGB', (1334, 180), 'white'); d = ImageDraw.Draw(im); d.text((4, 4), n, fill='black')
            for i, p in enumerate(c):
                b = get(p['small'])
                if b: im.paste(fit(b, 160, 160), (4 + i * 166, 18)); d.text((8 + i * 166, 20), str(i), fill='red')
            if c: rows.append(im)
            else: print('nothing for', n, flush=True)
        for s in range(0, len(rows), 12):
            part = rows[s:s + 12]; sh = Image.new('RGB', (1334, 180 * len(part)), 'white')
            for i, r in enumerate(part): sh.paste(r, (0, 180 * i))
            sh.save(f"{H}/sheet-{g.replace('/', '-')}-{int(time.time())}-{s // 12}.jpg", quality=72)
        json.dump(C, open(f, 'w'), ensure_ascii=False, indent=0)
else:
    C = json.load(open(f'{H}/candidates.json')); P = json.load(open(f'{H}/pick.json')); size = {'spend-it-all': (768, 768), 'evolunda': (800, 640)}
    for k, i in P.items():
        if i is None or i >= len(C.get(k, {}).get('c', [])): continue
        g, n = k.rsplit('/', 1); site, sub = (g.split('/') + [''])[:2]; dst = f"portfolio/sites/{site}/brand/img/{sub + '/' if sub else ''}{n}.webp"; p = C[k]['c'][i]
        old = Image.open(dst).size if os.path.exists(dst) else size.get(site, (960, 800)); b = get(p['big'])
        if not b: continue
        os.makedirs(os.path.dirname(dst), exist_ok=True); fit(b, *old).save(dst, 'WEBP', quality=80, method=6); cf = f'portfolio/sites/{site}/brand/photos.json'; cr = json.load(open(cf)) if os.path.exists(cf) else {}; cr[f"{sub + '/' if sub else ''}{n}"] = {'by': p['by'], 'url': p['url'], 'lic': p.get('lic', '')}; json.dump(cr, open(cf, 'w'), ensure_ascii=False, indent=0, sort_keys=True); print('ok', k, flush=True)
