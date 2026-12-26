# Takes the chosen scans and photos in full size, and a second look at the searches that came back empty.
import io, json, os, time, zipfile, sys
sys.argv = ['x']; src = open('portfolio/tools/nadiroc/pick/look.py').read().split('P = {}')[0]; exec(src)
os.makedirs(f'{O}/tex', exist_ok=True); os.makedirs(f'{O}/photo', exist_ok=True)
for a in ['Rock022', 'Rock050', 'Rock059', 'Rock035', 'Rock030', 'Rock061', 'Metal032']:
    b = get(f'https://ambientcg.com/get?file={a}_1K-JPG.zip')
    if not b: continue
    z = zipfile.ZipFile(io.BytesIO(b))
    for n in z.namelist():
        for t in ('Color', 'Displacement'):
            if n.endswith(f'_{t}.jpg'): open(f'{O}/tex/{a}-{t}.jpg', 'wb').write(z.read(n))
for a in ['rocks_ground_02', 'rock_boulder_cracked', 'rock_face', 'rock_06']:
    for t, s in (('diff', 'Color'), ('disp', 'Displacement')):
        b = get(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{a}/{a}_{t}_1k.jpg')
        if b: open(f'{O}/tex/{a}-{s}.jpg', 'wb').write(b)
m = json.load(open(f'{O}/commons.json'))
def photo(k):
    v = m[k]; u = v['url']
    if v['w'] > 1600: f = u.split('/')[-1]; u = u.replace('/commons/', '/commons/thumb/') + '/1920px-' + f
    b = get(u) or get(v['url'])
    if b: im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((1600, 1600)); im.save(f'{O}/photo/{k}.jpg', quality=88)
    time.sleep(3)
for k in '116524065 84690027 75358112 4540986 2572757 86671877 130595469 94393449 90160922 209622 163485781 37462509 86358490 61016428'.split():
    if not os.path.exists(f'{O}/photo/{k}.jpg'): photo(k)
ALL = []
for q in ['granite close up', 'gneiss outcrop', 'pillow basalt', 'diamond kimberlite matrix', 'diamond anvil cell', 'seismogram', 'lava lake', 'drill core geology', 'JOIDES Resolution', 'Thingvellir rift', 'San Andreas fault aerial', 'folded rock strata', 'Beno Gutenberg', 'seismometer', 'soil profile', 'deep gold mine underground', 'Mount Everest', 'geodynamo simulation', 'compass needle', 'subduction volcano Fuji']:
    time.sleep(6)
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': 9, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 330})
    for p in sorted((json.loads(get(u) or '{}').get('query') or {}).get('pages', {}).values(), key=lambda p: p['index']):
        i = p['imageinfo'][0]; x = i['extmetadata']; lic = x.get('LicenseShortName', {}).get('value', '')
        if not lic.lower().startswith(('public domain', 'cc0', 'cc by', 'pd')) or i['width'] < 900: continue
        k = str(p['pageid']); m[k] = {'t': p['title'], 'lic': lic, 'by': x.get('Artist', {}).get('value', '')[:300], 'w': i['width'], 'h': i['height'], 'url': i['url'], 'page': i['descriptionurl'], 'q': q}; ALL.append((f'{k} {q}', i['thumburl']))
def slow(items, name):
    got = []
    for t, u in items:
        b = get(u); time.sleep(1.2)
        try: im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((230, 230)); got.append((t, im))
        except Exception: pass
    for k in range(0, len(got), 48):
        part = got[k:k + 48]; W = Image.new('RGB', (8 * 230, (len(part) + 7) // 8 * 244), 'white'); d = ImageDraw.Draw(W)
        for n, (t, im) in enumerate(part): x, y = n % 8 * 230, n // 8 * 244; W.paste(im, (x, y)); d.text((x + 2, y + 230), t[:36], fill='black')
        W.save(f'{O}/{name}-{k // 48}.jpg', quality=80)
slow(ALL, 'wn'); json.dump(m, open(f'{O}/commons.json', 'w'), ensure_ascii=False, indent=0)
