"""New releases for GameNexus (owner, 25.12.2026: "no new games"). Daily in CI: Steam's popular new releases and
new-release lists, then store details and players online for each. Writes data/steam_new.json; games released in the
last 120 days only, newest first. Store art is linked from Steam's CDN, as on the rest of the site."""
import json, re, time, urllib.request, datetime, pathlib
UA = {'User-Agent': 'GameNexus data refresh (gamenexus.disserio.com)'}
OUT = pathlib.Path(__file__).with_name('steam_new.json')
GEN = {'Action': 'action', 'Adventure': 'adventure', 'RPG': 'rpg', 'Strategy': 'strategy', 'Simulation': 'sim', 'Racing': 'racing', 'Sports': 'sports', 'Massively Multiplayer': 'mmo', 'Casual': 'puzzle'}

def get(u, tries=3, raw=False):
    for i in range(tries):
        try:
            b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
            return b.decode() if raw else json.loads(b)
        except Exception as e:
            print('retry', u[:90], e); time.sleep(4 * (i + 1))
    return None

def date(s):
    for f in ('%d %b, %Y', '%b %d, %Y', '%d %B, %Y', '%B %d, %Y'):
        try: return datetime.datetime.strptime(s.strip(), f).date()
        except Exception: pass
    return None

ids = []
# 1) Steam's own monthly "Top releases" lists (the newest months first)
tr = get('https://api.steampowered.com/ISteamChartsService/GetTopReleasesPages/v1/') or {}
for pg in sorted((tr.get('response') or {}).get('pages', []), key=lambda p: -p.get('start_of_month', 0))[:4]:
    ids += [it['appid'] for it in pg.get('item_ids', [])]
# 2) popular new releases and top sellers from the store search (results come as HTML with data-ds-appid)
for flt in ('popularnew&sort_by=Released_DESC', 'popularnew', 'topsellers'):
    for start in (0, 100):
        j = get(f'https://store.steampowered.com/search/results/?query&start={start}&count=100&filter={flt}&infinite=1&json=1&cc=us&l=english')
        ids += [int(x) for x in re.findall(r'data-ds-appid="(\d+)"', (j or {}).get('results_html', ''))]
fc = get('https://store.steampowered.com/api/featuredcategories?cc=us&l=english') or {}
for k in ('new_releases', 'top_sellers'):
    for it in (fc.get(k) or {}).get('items', []): ids.append(int(it['id']))
seen = set(); ids = [x for x in ids if not (x in seen or seen.add(x))]
print(len(ids), 'candidate apps')

today = datetime.date.today(); out = []
import os
for a in ids[:int(os.environ.get('GN_NEW_MAX', '320'))]:
    d = (get(f'https://store.steampowered.com/api/appdetails?appids={a}&cc=us&l=english') or {}).get(str(a), {})
    time.sleep(1.4)
    if not d.get('success'): continue
    x = d['data']
    if x.get('type') != 'game' or (x.get('release_date') or {}).get('coming_soon'): continue
    rd = date((x.get('release_date') or {}).get('date', ''))
    if not rd or (today - rd).days > 120 or rd > today: continue
    if any(c.get('id') in (54, 55) for c in x.get('content_descriptors', {}).get('ids', []) if isinstance(c, dict)) or set(x.get('content_descriptors', {}).get('ids', [])) & {3, 4}:
        continue  # adult-only content stays off the site
    po = x.get('price_overview') or {}
    on = (get(f'https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid={a}', 2) or {}).get('response', {}).get('player_count', 0)
    g = [GEN[t['description']] for t in x.get('genres', []) if t.get('description') in GEN]
    out.append({'st': a, 'n': x.get('name', '').strip(), 'd': rd.isoformat(), 'g': list(dict.fromkeys(g))[:3], 'free': bool(x.get('is_free')),
                'usd': [po.get('final', 0), po.get('initial', 0), po.get('discount_percent', 0)] if po else None,
                'mc': (x.get('metacritic') or {}).get('score'), 'on': on, 'dev': (x.get('developers') or [''])[0],
                'p': [k for k, v in (x.get('platforms') or {}).items() if v], 'about': re.sub(r'<[^>]+>', '', x.get('short_description', ''))[:300],
                'hd': x.get('header_image', '').split('/')[-1].split('?')[0] or 'header.jpg', 'img': x.get('header_image', '').split('?')[0]})
out.sort(key=lambda g: (g['d'], g['on']), reverse=True)
if len(out) >= 10:
    OUT.write_text(json.dumps({'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'g': out}, ensure_ascii=False, separators=(',', ':')))
    print(len(out), 'new releases written')
else:
    print('too few new releases, file kept as it was:', len(out))
