"""Real photos for the sites from Pexels and Pixabay (free for commercial use). Two steps, so that every picture is chosen by eye:
1. candidates: 6 previews per name on a contact sheet, ids in candidates.json   2. final: ids from pick.json at full size with authors.
Keys come from the environment only."""
import io, json, os, sys, time, urllib.parse, urllib.request
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(f'{H}/list.json')); PX, PB = os.getenv('PEXELS_API_KEY', '').strip(), os.getenv('PIXABAY_API_KEY', '').strip()
def get(u, h={}):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; DisserioPhotos/1.0; +https://disserio.com)', **h}), timeout=60).read()
        except Exception as e: err = str(e)[:90]; time.sleep(3 + 5 * k)
    print('fail', err, flush=True); return None
def search(q):
    out = []
    if PX:
        d = get('https://api.pexels.com/v1/search?' + urllib.parse.urlencode({'query': q, 'per_page': 6}), {'Authorization': PX})
        for p in json.loads(d or b'{}').get('photos', []): out.append({'id': f"px{p['id']}", 'small': p['src']['medium'], 'big': p['src']['large2x'], 'by': p['photographer'], 'url': p['url']})
    if PB and len(out) < 6:
        d = get('https://pixabay.com/api/?' + urllib.parse.urlencode({'key': PB, 'q': q, 'image_type': 'photo', 'safesearch': 'true', 'per_page': 6}))
        for p in json.loads(d or b'{}').get('hits', []): out.append({'id': f"pb{p['id']}", 'small': p['webformatURL'], 'big': p['largeImageURL'], 'by': p['user'], 'url': p['pageURL']})
    return out[:6]
def fit(b, w, h):
    im = Image.open(io.BytesIO(b)).convert('RGB'); r = max(w / im.width, h / im.height); im = im.resize((max(w, round(im.width * r)), max(h, round(im.height * r))), Image.LANCZOS); x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))
if sys.argv[1] == 'candidates':
    f = f'{H}/candidates.json'; C = json.load(open(f)) if os.path.exists(f) else {}; print('keys', bool(PX), bool(PB))
    for g, names in L.items():
        rows = []
        for n, q in names.items():
            k = f'{g}/{n}'
            if k in C and C[k].get('q') == q: continue
            c = search(q); C[k] = {'q': q, 'c': c}; im = Image.new('RGB', (1000, 180), 'white'); d = ImageDraw.Draw(im); d.text((4, 4), n, fill='black')
            for i, p in enumerate(c):
                b = get(p['small'])
                if b: im.paste(fit(b, 160, 160), (4 + i * 166, 18)); d.text((8 + i * 166, 20), str(i), fill='red')
            rows.append(im)
        for s in range(0, len(rows), 12):
            part = rows[s:s + 12]; sh = Image.new('RGB', (1000, 180 * len(part)), 'white')
            for i, r in enumerate(part): sh.paste(r, (0, 180 * i))
            sh.save(f"{H}/sheet-{g.replace('/', '-')}-{int(time.time())}-{s // 12}.jpg", quality=72)
    json.dump(C, open(f, 'w'), ensure_ascii=False, indent=0)
else:
    C = json.load(open(f'{H}/candidates.json')); P = json.load(open(f'{H}/pick.json')); size = {'spend-it-all': (768, 768)}
    for k, i in P.items():
        g, n = k.rsplit('/', 1); site, sub = (g.split('/') + [''])[:2]; dst = f"portfolio/sites/{site}/brand/img/{sub + '/' if sub else ''}{n}.webp"; p = C[k]['c'][i]
        old = Image.open(dst).size if os.path.exists(dst) else size.get(site, (960, 800)); b = get(p['big'])
        if not b: continue
        fit(b, *old).save(dst, 'WEBP', quality=80, method=6); cf = f'portfolio/sites/{site}/brand/photos.json'; cr = json.load(open(cf)) if os.path.exists(cf) else {}; cr[f"{sub + '/' if sub else ''}{n}"] = {'by': p['by'], 'url': p['url']}; json.dump(cr, open(cf, 'w'), ensure_ascii=False, indent=0, sort_keys=True); print('ok', k, flush=True)
