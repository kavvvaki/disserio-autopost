# Shared: turn a Steam appdetails record into our compact media entry.
import re, html
CDN = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
def from_steam(d, st, head, on=None):
    m = {'st': int(st)}
    if head(CDN + f'{st}/library_600x900.jpg'): m['lib'] = 1
    if head(CDN + f'{st}/library_hero.jpg'): m['hero'] = 1
    hi = re.search(r'/apps/\d+/([^?]+)', d.get('header_image') or '')
    if hi and hi.group(1) != 'header.jpg': m['hd'] = hi.group(1)
    if d.get('metacritic'): m['mc'] = d['metacritic']['score']
    if d.get('recommendations'): m['rec'] = d['recommendations']['total']
    if d.get('is_free'): m['free'] = 1
    po = d.get('price_overview')
    if po: m['usd'] = [po['final'], po['initial'], po['discount_percent']]
    cats = {c['id'] for c in d.get('categories') or []}
    m['f'] = ''.join(k for k, ids in (('s', {2}), ('m', {1, 36, 49}), ('c', {9, 38, 39, 48}), ('g', {18, 28}), ('v', {31, 53, 54})) if cats & ids)
    p = d.get('platforms') or {}; m['os'] = ''.join(k for k, n in (('w', 'windows'), ('m', 'mac'), ('l', 'linux')) if p.get(n))
    rx = r'/apps/\d+/((?:[0-9a-f]+/)?(?:ss_)?[0-9a-f]+)\.1920x1080'
    m['ss'] = [re.search(rx, u).group(1) for u in d.get('screenshots') or [] if u and re.search(rx, u)][:8]
    mv = [x for x in d.get('movies') or [] if x.get('hls')]
    if mv: m['mv'] = re.sub(r'^https://video\.akamai\.steamstatic\.com/store_trailers/|\?.*$', '', mv[0]['hls']); m['mt'] = re.sub(r'\?.*$', '', mv[0].get('thumb') or '')
    req = (d.get('req') or {}).get('minimum')
    if req: m['req'] = clean_req(req)
    if on is not None: m['on'] = on
    return m
def slim(x):
    keep = {k: x.get(k) for k in ['type', 'name', 'header_image', 'metacritic', 'price_overview', 'is_free', 'platforms', 'recommendations', 'release_date', 'categories', 'genres', 'required_age', 'website']}
    keep['screenshots'] = [s.get('path_full') for s in (x.get('screenshots') or [])[:8]]
    keep['movies'] = [{'name': m.get('name'), 'thumb': m.get('thumbnail'), 'hls': m.get('hls_h264'), 'dash': m.get('dash_h264')} for m in (x.get('movies') or [])[:3]]
    pc = x.get('pc_requirements'); keep['req'] = pc if isinstance(pc, dict) else None
    return keep
def clean_req(req):
    out = []
    for l in html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>|</li>', '|', req))).replace('\t', ' ').split('|'):
        l = re.sub(r'\s+', ' ', l).strip()
        if not l or ':' not in l or l.startswith(('Minimum', 'Partner Requirements', 'Additional Notes', 'Other requirements')): continue
        out.append(l if len(l) <= 160 else l[:157].rsplit(' ', 1)[0] + '…')
    return out[:7]
