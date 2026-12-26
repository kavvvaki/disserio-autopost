# Daily refresh of live numbers in data/media.json: Steam players online and regional prices (data/prices/<cc>.json).
# Polite: players in 6 threads on the Web API; prices batched 100 apps per request with pauses.
import json, os, sys, time, urllib.request, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from media_lib import from_steam, slim
HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(f'{HERE}/media.json'))
G = json.load(open(f'{HERE}/games.json'))
ids = sorted({m['st'] for m in M.values() if m.get('st')})
UA = {'User-Agent': 'GameNexus data refresh (gamenexus.disserio.com)'}
def get(u, tries=4):
    for t in range(tries):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read())
        except Exception as e: time.sleep(45 if '429' in str(e) else 4)
def players(a):
    j = get(f'https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid={a}', 2)
    return a, (j or {}).get('response', {}).get('player_count')
# Fill in Steam details for games that still have none (at most 250 a day, 1.6 s apart).
def head(u):
    try: return urllib.request.urlopen(urllib.request.Request(u, method='HEAD', headers=UA), timeout=15).status == 200
    except Exception: return False
todo = [g for g in G if g.get('st') and not (M.get(g['id']) or {}).get('st')][:250]
for g in todo:
    j = get(f"https://store.steampowered.com/api/appdetails?appids={g['st']}&cc=us&l=english")
    d = (j or {}).get(str(g['st'])) or {}
    if d.get('success'): M[g['id']] = from_steam(slim(d['data']), g['st'], head)
    time.sleep(1.6)
print('details added', sum(1 for g in todo if (M.get(g['id']) or {}).get('st')), 'of', len(todo), flush=True)
ids = sorted({m['st'] for m in M.values() if m.get('st')})
with cf.ThreadPoolExecutor(6) as ex: on = dict(ex.map(players, ids))
# New releases need regional prices too, or a page mixes dollars with roubles.
try: ids = sorted(set(ids) | {g['st'] for g in json.load(open(f'{HERE}/steam_new.json'))['g']})
except Exception as e: print('new releases skipped', e)
# The lowest price seen since 26 December 2026: {cc: {app: [price, day]}}. Past days cannot be fetched later, so it is collected from now on.
low = json.load(open(f'{HERE}/low.json')) if os.path.exists(f'{HERE}/low.json') else {}
day = time.strftime('%Y-%m-%d', time.gmtime())
CC = ['us', 'gb', 'de', 'ru', 'kz', 'ua', 'tr', 'br', 'in', 'jp', 'kr', 'cn', 'pl', 'id', 'vn', 'mx', 'ca', 'au', 'ar']
os.makedirs(f'{HERE}/prices', exist_ok=True); us = {}
for cc in CC:
    res = {}
    for i in range(0, len(ids), 100):
        j = get(f"https://store.steampowered.com/api/appdetails?appids={','.join(map(str, ids[i:i + 100]))}&filters=price_overview&cc={cc}")
        for k, v in (j or {}).items():
            po = (v or {}).get('data'); po = po.get('price_overview') if isinstance(po, dict) else None
            if po:
                res[k] = [po['final'], po['initial'], po['discount_percent'], po['currency']]
                was = low.setdefault(cc, {}).get(k)
                if not was or po['final'] < was[0]: low[cc][k] = [po['final'], day]
        time.sleep(2)
    if res: json.dump(res, open(f'{HERE}/prices/{cc}.json', 'w'), separators=(',', ':'))
    if cc == 'us': us = res
    print(cc, len(res), flush=True)
json.dump(low, open(f'{HERE}/low.json', 'w'), separators=(',', ':'))
for m in M.values():
    st = m.get('st')
    if not st: continue
    if on.get(st) is not None: m['on'] = on[st]
    p = us.get(str(st))
    if p: m['usd'] = p[:3]
    elif us: m.pop('usd', None)
json.dump(M, open(f'{HERE}/media.json', 'w'), separators=(',', ':'), ensure_ascii=False)
now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump({'on': now, 'pr': now if us else None}, open(f'{HERE}/media_meta.json', 'w'))
print('players', sum(v is not None for v in on.values()), 'at', now)
