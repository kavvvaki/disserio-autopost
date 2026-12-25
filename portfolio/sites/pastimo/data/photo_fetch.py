"""One photo per hobby from Wikimedia Commons (free licences only, author kept). Run in CI (the Commons API refuses
the sandbox). Writes brand/img/h/<slug>.webp (720x480) and brand/img/h/credits.json; existing photos are kept.
Every photo is checked by eye afterwards; a wrong one goes to BLOCK below and is fetched again from the next hit."""
import csv, io, json, os, re, time, urllib.parse, urllib.request
from PIL import Image, ImageOps
HERE = os.path.dirname(__file__); OUT = os.path.join(HERE, '..', 'brand', 'img', 'h'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Pastimo photo fetch (pastimo.disserio.com; info@soavtor.org)'}
Q = {'board-games': 'board game played on table', 'puzzles': 'jigsaw puzzle pieces', 'rubiks-cube': "Rubik's Cube", 'crosswords': 'sudoku puzzle pencil',
     'video-games': 'video game controller', 'drawing': 'pencil drawing sketchbook', 'digital-art': 'graphics tablet drawing', 'calligraphy': 'calligraphy pen ink',
     'film-photography': 'film camera 35mm', 'sculpting': 'polymer clay figurines', 'writing': 'notebook pen writing', 'journaling': 'journal notebook diary',
     'knitting': 'knitting needles yarn', 'crochet': 'crochet hook yarn', 'embroidery': 'embroidery hoop', 'sewing': 'sewing machine fabric', 'woodworking': 'woodworking workshop tools',
     'woodcarving': 'wood carving knife spoon', 'leathercraft': 'leathercraft tools', 'jewelry': 'beaded bracelet making', 'candle-making': 'handmade candles jar', 'soap-making': 'handmade soap bars',
     'origami': 'origami crane', 'scale-models': 'scale model airplane kit', 'miniature-painting': 'painted miniature figures', 'lego': 'Lego bricks', '3d-printing': '3D printer printing',
     'electronics': 'Arduino breadboard', 'programming': 'laptop code screen', 'drones': 'quadcopter drone flying', 'astronomy': 'amateur telescope night', 'video-editing': 'video editing software',
     'music-production': 'music production studio laptop', 'djing': 'DJ controller', 'swimming': 'swimming pool lanes', 'climbing': 'indoor bouldering wall', 'hiking': 'hiking trail mountains',
     'table-tennis': 'table tennis table', 'martial-arts': 'karate training', 'dance': 'salsa dancing', 'gardening': 'balcony garden pots', 'houseplants': 'houseplants windowsill',
     'birdwatching': 'birdwatching binoculars', 'foraging': 'mushroom picking basket', 'aquarium': 'freshwater aquarium plants', 'camping': 'tent camping forest', 'travel': 'train travel window',
     'cooking': 'cooking vegetables kitchen', 'baking': 'baking bread oven', 'sourdough': 'sourdough bread loaf', 'coffee': 'pour over coffee', 'fermentation': 'fermented vegetables jars', 'tea': 'tea ceremony gaiwan',
     'languages': 'language learning flashcards', 'reading': 'books reading', 'history': 'family tree genealogy', 'public-speaking': 'public speaking lectern', 'volunteering': 'volunteers cleanup',
     'meditation': 'meditation cushion', 'coin-collecting': 'coin collection', 'stamp-collecting': 'postage stamp collection', 'vinyl': 'vinyl record turntable', 'cards': 'trading card collection'}
BLOCK = set()  # file titles rejected after review
OK = re.compile(r'^(cc0|cc[ -]by([ -]sa)?([ -][0-9.]+)?|public domain|pd.*)$', re.I)
def api(**p):
    p.update(format='json', formatversion=2)
    for i in range(5):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p), headers=UA), timeout=40).read())
        except Exception as e: print('retry', e); time.sleep(8 * (i + 1))
    return {}
credits = json.load(open(os.path.join(OUT, 'credits.json'))) if os.path.exists(os.path.join(OUT, 'credits.json')) else {}
for r in csv.DictReader(open(os.path.join(HERE, 'hobbies.tsv')), delimiter='\t'):
    s = r['slug']; dst = os.path.join(OUT, f'{s}.webp')
    if os.path.exists(dst) and s in credits: continue
    q = Q.get(s, r['en'])
    j = api(action='query', generator='search', gsrsearch=f'{q} filetype:bitmap', gsrnamespace=6, gsrlimit=20, prop='imageinfo', iiprop='url|size|extmetadata|mime', iiurlwidth=1100)
    pages = sorted((j.get('query') or {}).get('pages', []), key=lambda p: p.get('index', 99))
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata') or {}
        lic = re.sub('<[^>]+>', '', (md.get('LicenseShortName') or {}).get('value', '')).strip()
        if p['title'] in BLOCK or not OK.match(lic) or ii.get('width', 0) < 900 or ii.get('mime') not in ('image/jpeg', 'image/png'): continue
        if ii.get('height', 1) > ii.get('width', 1) * 1.15: continue  # landscape-ish only
        try:
            raw = urllib.request.urlopen(urllib.request.Request(ii['thumburl'], headers=UA), timeout=60).read()
            im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB'); im = ImageOps.fit(im, (720, 480), Image.LANCZOS)
            im.save(dst, 'WEBP', quality=80, method=6)
            author = re.sub('<[^>]+>', '', (md.get('Artist') or {}).get('value', '')).strip()[:120]
            credits[s] = {'file': p['title'], 'author': author, 'license': lic, 'page': ii.get('descriptionurl')}
            print('ok', s, p['title'], lic); break
        except Exception as e: print('skip', s, e)
    time.sleep(1.5)
json.dump(credits, open(os.path.join(OUT, 'credits.json'), 'w'), ensure_ascii=False, indent=1)
print(len(credits), 'photos')
