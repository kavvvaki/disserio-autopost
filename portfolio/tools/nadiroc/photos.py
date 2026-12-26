# Chosen photos of Wikimedia Commons -> brand/img/<name>.webp and engine/photos.mjs with authors and licences: python3 tools/nadiroc/photos.py <folder found>
import sys, json, re, html
from PIL import Image
F = sys.argv[1]; M = json.load(open(f'{F}/commons.json')); P = {'kola': 130595469, 'strata': 37462509, 'gabbro': 4540986, 'ship': 43181408, 'peridotite': 116524065, 'olivine': 84690027, 'diamond': 19936928, 'press': 31249194, 'pallasite': 86671877, 'aurora': 86358490, 'lehmann': 90160922, 'iron': 2572757}
BY = {'lehmann': 'Even Neuhaus', 'aurora': 'NASA, Don Pettit', 'press': 'NIST', 'kola': 'Саня Новиков'}; o = {}
for k, i in P.items():
    v = M[str(i)]; im = Image.open(f'{F}/photo/{i}.jpg').convert('RGB')
    if im.height > im.width * 1.25: h = round(im.width * 1.2); t = round((im.height - h) * (.12 if k == 'lehmann' else .3)); im = im.crop((0, t, im.width, t + h))
    im.thumbnail((960, 960), Image.LANCZOS); im.save(f'sites/nadiroc/brand/img/{k}.webp', quality=78, method=6)
    by = BY.get(k) or re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', v['by']))).split('(')[0].split('http')[0].strip()
    o[k] = {'by': by, 'lic': v['lic'], 'page': v['page'], 'w': im.width, 'h': im.height}; print(k, by, v['lic'], im.size, v['t'])
open('sites/nadiroc/engine/photos.mjs', 'w').write('// Photos of Wikimedia Commons: author, licence, page. Made by tools/nadiroc/photos.py.\nexport const PHOTOS = ' + json.dumps(o, ensure_ascii=False, indent=1) + ';\n')
