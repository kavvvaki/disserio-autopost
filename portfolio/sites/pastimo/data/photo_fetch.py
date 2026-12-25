"""One photo per hobby from Wikimedia Commons (free licences only, author kept). Run in CI (the Commons API refuses
the sandbox). Writes brand/img/h/<slug>.webp (720x480) and brand/img/h/credits.json; existing photos are kept.
Every photo is checked by eye afterwards; a wrong one goes to BLOCK below and is fetched again from the next hit."""
import csv, io, json, os, re, time, urllib.parse, urllib.request
from PIL import Image, ImageOps
HERE = os.path.dirname(__file__); OUT = os.path.join(HERE, '..', 'brand', 'img', 'h'); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Pastimo photo fetch (pastimo.disserio.com; info@soavtor.org)'}
Q = {'skateboarding': 'skateboard skatepark', 'basketball': 'basketball hoop ball', 'ukulele': 'ukulele', 'drums': 'drum kit', 'piano': 'piano keys', 'fishing': 'fishing rod lake', 'yoga': 'yoga mat', 'pottery': 'pottery wheel clay hands', 'chess': 'chess pieces board', 'tennis': 'tennis racket ball court', 'football': 'football ball grass goal net', 'singing': 'microphone singing studio', 'running': 'running shoes jogging', 'board-games': 'board game pieces dice table', 'puzzles': 'jigsaw puzzle pieces', 'rubiks-cube': "Rubik's Cube", 'crosswords': 'sudoku puzzle pencil',
     'video-games': 'video game controller', 'drawing': 'pencil drawing sketchbook', 'digital-art': 'graphics tablet drawing', 'calligraphy': 'calligraphy pen ink',
     'film-photography': 'film camera 35mm', 'sculpting': 'polymer clay figurines', 'writing': 'notebook pen writing', 'journaling': 'journal notebook diary',
     'knitting': 'knitting needles yarn', 'crochet': 'crochet hook yarn', 'embroidery': 'embroidery hoop', 'sewing': 'sewing machine fabric', 'woodworking': 'woodworking bench chisel',
     'woodcarving': 'wood carving knife spoon', 'leathercraft': 'leathercraft tools', 'jewelry': 'beads bracelet handmade', 'candle-making': 'handmade candles jar', 'soap-making': 'handmade soap bars',
     'origami': 'origami crane', 'scale-models': 'scale model airplane kit', 'miniature-painting': 'painted miniature figures', 'lego': 'Lego bricks', '3d-printing': '3D printer filament printed object',
     'electronics': 'Arduino breadboard', 'programming': 'laptop code screen', 'drones': 'quadcopter drone flying', 'astronomy': 'telescope backyard stargazing', 'video-editing': 'video editing software',
     'music-production': 'music production studio laptop', 'djing': 'DJ controller', 'swimming': 'swimming pool lanes', 'climbing': 'indoor bouldering wall', 'hiking': 'hiking boots trail backpack',
     'table-tennis': 'table tennis table', 'martial-arts': 'karate training', 'dance': 'salsa dancing', 'gardening': 'balcony garden pots', 'houseplants': 'houseplants windowsill',
     'birdwatching': 'birdwatching binoculars', 'foraging': 'mushroom picking basket', 'aquarium': 'freshwater aquarium plants', 'camping': 'tent campfire', 'travel': 'train travel window',
     'cooking': 'cooking vegetables kitchen', 'baking': 'baking bread oven', 'sourdough': 'sourdough bread loaf', 'coffee': 'pour over coffee', 'fermentation': 'fermented vegetables jars', 'tea': 'tea ceremony gaiwan',
     'languages': 'language learning flashcards', 'reading': 'stack of books reading', 'history': 'family tree genealogy', 'public-speaking': 'microphone stage audience', 'volunteering': 'beach cleanup volunteers gloves',
     'meditation': 'meditation candle cushion', 'coin-collecting': 'coin collection', 'stamp-collecting': 'postage stamp collection', 'vinyl': 'vinyl record turntable', 'cards': 'trading card collection'}
BLOCK = set(['File:Backyard Worlds logo.png', 'File:Baking day.jpg', 'File:Basketball, 1. Damen-Basketball-Bundesliga, ChemCats Chemnitz LR10 by Stepro IMG 7684.jpg', 'File:Calligraphy Rainbow Splash.jpg', 'File:MOOD @02 BLACK WHITE CALA SALADA (1).jpg', 'File:Geocaching in Norway.jpg', 'File:Local History & Genealogy Archives.jpg', 'File:Miniature bottle with painted decoration, alabaster - Museo Egizio, Turin C 3328 p01.jpg', 'File:Ozcan Music Production Logo-2.jpg', 'File:081 Wild Mistle thrush singing in autumn at Lake Neuchâtel Photo by Giles Laurent.jpg', 'File:Soap making ingredients.jpg', 'File:Weekend Trips- Lancaster, PA Brooklyn Eastern District Terminal 15.jpg', 'File:Ambigram Body Yoga, mirror symmetry.png'] + ['File:Frances (Appleton) Longfellow to Isaac Appleton Jewett, 24 May 1838 (9ff1ba24-6051-4e29-baf8-89e12cbb1f3e).jpg'] + ['File:3D printing calibration – 3D printer belt tension and backlash.png', 'File:Amateur astronomers and telescopes.jpg', 'File:Hiking trail on Námafjall Mountain, Iceland, 20240716 1130 1348.jpg', 'File:039 Juvenile blue wildebeest covered in mud running in the Serengeti National Park Photo by Giles Laurent.jpg', 'File:Woodworking hand tools on timber planks 02.jpg', 'File:Patti Smith performing in Finland, 2007.jpg', 'File:Family playing a board game (1).jpg', 'File:Masai woman making beaded bracelet.jpg', 'File:Oregon-beach-cleanup-ocean-blue-project-volunteers.jpg', 'File:Terri Sewell at a lectern speaking about the Affordable Care Act.jpg', 'File:Boys playing street football in Egypt.jpg', 'File:Richèl Hogenkamp - Masters de Madrid 2015 - 11.jpg'])  # rejected after review on 25.12.2026: diagram, wrong subject, children, public figures, faces
OK = re.compile(r'(cc0|cc[ -]by|public domain|^pd|attribution|gfdl)', re.I)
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
    pages = []
    for q in dict.fromkeys([Q.get(s, r['en']), r['en'], ' '.join(Q.get(s, r['en']).split()[:2])]):
        j = api(action='query', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=40, prop='imageinfo', iiprop='url|size|extmetadata|mime', iiurlwidth=1100)
        pages += sorted((j.get('query') or {}).get('pages', []), key=lambda p: p.get('index', 99))
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]; md = ii.get('extmetadata') or {}
        lic = re.sub('<[^>]+>', '', (md.get('LicenseShortName') or {}).get('value', '')).strip()
        if p['title'] in BLOCK or not OK.match(lic) or ii.get('width', 0) < 700 or ii.get('mime') not in ('image/jpeg', 'image/png'): continue
        if ii.get('height', 1) > ii.get('width', 1) * 1.6: continue  # not very tall ones (cropped to 3:2 anyway)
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
