# Builds data/media.json: official store art (Steam, Nintendo, Xbox), Steam trailers, Metacritic, prices, players.
# Raw inputs live outside the repo in /home/claude/gn (steam/*.json, stores.json, players.json, prices/*.json, heads.json).
import json, os, re, glob, urllib.request, concurrent.futures as cf
from media_lib import from_steam
RAW = '/home/claude/gn'; HERE = os.path.dirname(os.path.abspath(__file__))
G = json.load(open(f'{HERE}/games.json'))
CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
heads = json.load(open(f'{RAW}/heads.json')) if os.path.exists(f'{RAW}/heads.json') else {}
def head(u):
    if u in heads: return heads[u]
    try: ok = urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=15).status == 200
    except Exception: ok = False
    return ok
need = [CDN + f"{g['st']}/{n}" for g in G if g.get('st') for n in ('library_600x900.jpg', 'library_hero.jpg') if CDN + f"{g['st']}/{n}" not in heads]
with cf.ThreadPoolExecutor(12) as ex:
    for u, ok in zip(need, ex.map(head, need)): heads[u] = ok
json.dump(heads, open(f'{RAW}/heads.json', 'w'))
stores = json.load(open(f'{RAW}/stores.json'))
players = json.load(open(f'{RAW}/players.json'))
prices = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(f'{RAW}/prices/*.json') if not f.endswith('_meta.json')}
out = {}
for g in G:
    m = {}
    st = g.get('st')
    d = json.load(open(f'{RAW}/steam/{st}.json')) if st and os.path.exists(f'{RAW}/steam/{st}.json') else None
    if st and d and d.get('ok'):
        m = from_steam(d, st, lambda u: heads.get(u), players['n'].get(str(st)))
    elif g['id'] in stores:
        s = stores[g['id']]; m.update({'src': s['src'], 'box': s.get('box'), 'wide': s.get('wide'), 'url': s.get('url')})
        if s.get('shots'): m['shots'] = list(dict.fromkeys(s['shots']))[:6]
    if m: out[g['id']] = m
json.dump(out, open(f'{HERE}/media.json', 'w'), separators=(',', ':'), ensure_ascii=False)
os.makedirs(f'{HERE}/prices', exist_ok=True)
for cc, v in prices.items(): json.dump(v, open(f'{HERE}/prices/{cc}.json', 'w'), separators=(',', ':'))
pm = json.load(open(f'{RAW}/prices/_meta.json')) if os.path.exists(f'{RAW}/prices/_meta.json') else {}
json.dump({'on': players['at'], 'pr': pm.get('at')}, open(f'{HERE}/media_meta.json', 'w'))
print(len(out), sum('st' in v for v in out.values()), sum('lib' in v for v in out.values()), sum('mv' in v for v in out.values()), os.path.getsize(f'{HERE}/media.json') // 1024, 'KB', players['at'])
