#!/usr/bin/env python3
"""GameNexus: builds data/games.json and data/tabletop.json from Wikidata exports (CC0).

Raw input (made by the SPARQL queries in data/README.md) lives outside the repo: RAW=/home/claude/gn by default.
Everything that is our own estimate (session length, total length, moods) comes from the genre groups below and is
marked as an estimate on the site.
"""
import json, os, re, sys, unicodedata, collections

RAW = os.environ.get('RAW', '/home/claude/gn')
OUT = os.path.dirname(os.path.abspath(__file__))
q = lambda u: u.rsplit('/', 1)[-1]

# Genre groups: Wikidata genre QIDs -> our group.
GROUPS = {
    'action': 'Q270948 Q1163960 Q401831 Q113645065 Q15613992',
    'adventure': 'Q343568 Q23916 Q2628513 Q11590806 Q858523',
    'shooter': 'Q185029 Q380266 Q1044478 Q1260861 Q4282636 Q30607131',
    'platformer': 'Q828322 Q116790414 Q116790461 Q19643088',
    'rpg': 'Q744038 Q1422746 Q1529437 Q48835388',
    'mmo': 'Q175173 Q862490',
    'strategy': 'Q208189 Q472055 Q2176159 Q3139142 Q2313710 Q603555 Q2454898',
    'sim': 'Q1610017 Q1199309 Q588289 Q1036289 Q1198141 Q4740553 Q1892535 Q25397095',
    'racing': 'Q860750 Q2070892 Q1417032',
    'sports': 'Q868217 Q1478420 Q105221690',
    'horror': 'Q333967 Q604725',
    'puzzle': 'Q54767',
    'fighting': 'Q846224 Q130270628',
    'party': 'Q7888616 Q584105 Q2632782',
    'story': 'Q689445',
    'survival': 'Q21030988',
    'roguelike': 'Q1143132',
}
G = {qid: g for g, s in GROUPS.items() for qid in s.split()}
ADULT = {'Q1046788'}  # eroge: not listed at all

PLAT = {
    'pc': 'Q1406 Q14116 Q388', 'ps': 'Q5014725 Q63184502', 'xbox': 'Q13361286 Q98973368',
    'switch': 'Q19610114 Q122761124', 'mobile': 'Q48493 Q94',
}
P = {qid: p for p, s in PLAT.items() for qid in s.split()}
SOLO, MULTI, COOP = 1, 2, 4
MODE = {'Q208850': SOLO, 'Q6895044': MULTI, 'Q719798': MULTI, 'Q3297989': MULTI, 'Q5252671': MULTI, 'Q1630770': MULTI,
        'Q61005756': MULTI | COOP, 'Q1758804': COOP, 'Q107494132': COOP, 'Q1327648': COOP}
AGE = {'Everyone': 3, 'Kids to Adults': 6, 'Everyone 10+': 10, 'Everyone to Teen': 10, 'Teen': 13, 'Mature 17+': 17,
       'Adults Only 18+': 18, 'PEGI 3': 3, 'PEGI 7': 7, 'PEGI 12': 12, 'PEGI 16': 16, 'PEGI 18': 18}
# Genres that keep a game off the "with kids" list when it has no rating.
NOT_KIDS = {'horror', 'shooter', 'survival', 'story', 'mmo'}


def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    s = re.sub(r'[^a-zA-Z0-9]+', '-', s).strip('-').lower()
    return s[:70].strip('-') or 'game'


def load(name):
    return json.load(open(os.path.join(RAW, name)))


def titles_for(qid, T, fallback):
    t = T.get(qid, {})
    base = t.get('en') or t.get('mul') or fallback
    out = {}
    order = sorted(t.items(), key=lambda kv: {'zh-hans': 0, 'zh-cn': 1}.get(kv[0], 2))
    for k, v in order:
        k = {'zh-hans': 'zh', 'zh-cn': 'zh', 'pt-br': 'pt', 'no': 'nb'}.get(k, k)
        if k in ('en', 'mul') or v == base or k in out:
            continue
        out[k] = v
    return base, out


def build_games():
    rows = load('vg.json')['results']['bindings']
    T, R, labels = load('titles.json'), load('ratings.json'), load('labels.json')
    games = {}
    for x in rows:
        i = q(x['g']['value'])
        g = games.setdefault(i, {'gen': set(), 'plat': set(), 'mode': set(), 'dates': set(), 'dev': None, 'ser': None, 'st': None, 'pop': int(x['s']['value'])})
        g['gen'] |= {q(v) for v in x.get('genres', {}).get('value', '').split('|') if v}
        g['plat'] |= {q(v) for v in x.get('plats', {}).get('value', '').split('|') if v}
        g['mode'] |= {q(v) for v in x.get('modes', {}).get('value', '').split('|') if v}
        if 'date' in x and re.match(r'^\d{4}-\d\d-\d\d', x['date']['value']):
            g['dates'].add(x['date']['value'][:10])
        for k, f in (('dev', 'devs'), ('ser', 'series'), ('st', 'st')):
            if not g[k] and f in x:
                g[k] = x[f]['value']
    out, slugs = [], set()
    for i, g in sorted(games.items(), key=lambda kv: -kv[1]['pop']):
        if g['gen'] & ADULT:
            continue
        base, tl = titles_for(i, T, None)
        if not base or re.match(r'^Q\d+$', base):
            continue
        r = R.get(i, {})
        ages = [AGE[a] for a in r.get('pegi', []) + r.get('esrb', []) if a in AGE]
        if 18 in ages and not any(a < 17 for a in ages):
            pass  # mature games stay in the catalogue; the kids filter uses this number
        if any(a == 18 for a in [AGE.get(z) for z in r.get('esrb', [])] if a) and 'Adults Only 18+' in r.get('esrb', []):
            continue
        groups = sorted({G[x] for x in g['gen'] if x in G})
        if not groups:
            continue
        dates = sorted(g['dates'])
        if not dates:
            continue
        m = 0
        for x in g['mode']:
            m |= MODE.get(x, 0)
        if not m:
            m = SOLO
        s = slugify(base)
        if s in slugs:
            s = f'{s}-{dates[0][:4]}'
        if s in slugs:
            s = f'{s}-{i.lower()}'
        slugs.add(s)
        lab = lambda qid: (labels.get(q(qid)) or {}).get('en') if qid else None
        out.append({
            'id': i, 's': s, 'n': base, **({'t': tl} if tl else {}),
            'd': dates[0], 'g': groups,
            'p': sorted({P[x] for x in g['plat'] if x in P}) + (['retro'] if any(x not in P for x in g['plat']) else []),
            'm': m, **({'a': min(ages)} if ages else {}),
            **({'dev': lab(g['dev'])} if lab(g['dev']) else {}), **({'ser': lab(g['ser'])} if lab(g['ser']) else {}),
            'pop': g['pop'], **({'st': g['st']} if g['st'] else {}),
        })
    return out


def build_tabletop():
    rows = load('bg.json')['results']['bindings']
    T, D = load('titles.json'), load('bgdur.json')
    seen, out, slugs = {}, [], set()
    for x in rows:
        i = q(x['g']['value'])
        e = seen.setdefault(i, {'pop': int(x['s']['value']), 'min': set(), 'max': set(), 'age': set(), 'bgg': None, 'y': None})
        for k, f in (('min', 'minp'), ('max', 'maxp'), ('age', 'age')):
            if f in x:
                try:
                    e[k].add(int(float(x[f]['value'])))
                except ValueError:
                    pass
        e['bgg'] = e['bgg'] or x.get('bgg', {}).get('value')
        d = x.get('d', {}).get('value', '')
        if re.match(r'^\d{4}', d):
            e['y'] = d[:4]
    for i, e in sorted(seen.items(), key=lambda kv: -kv[1]['pop']):
        base, tl = titles_for(i, T, None)
        if not base or re.match(r'^Q\d+$', base) or not e['min']:
            continue
        dur = [v for v, u in D.get(i, []) if u == 'Q7727']
        s = slugify(base)
        if s in slugs:
            s = f'{s}-{i.lower()}'
        slugs.add(s)
        out.append({'id': i, 's': s, 'n': base, **({'t': tl} if tl else {}),
                    'pmin': min(e['min']), 'pmax': max(e['max']) if e['max'] else None,
                    **({'a': min(e['age'])} if e['age'] else {}), **({'min': int(min(dur)), 'max': int(max(dur))} if dur else {}),
                    **({'y': e['y']} if e['y'] else {}), 'pop': e['pop'], **({'bgg': e['bgg']} if e['bgg'] else {})})
    return out


def build_upcoming(today='2026-12-25'):
    """Games whose FIRST release is still ahead (ports of old games are left out). Precision: 9 year, 10 month, 11 day."""
    rows = load('up.json')['results']['bindings']
    T, first = load('titles.json'), load('upmin.json')
    by = {}
    for x in rows:
        i = q(x['g']['value'])
        if first.get(i, '9999') < '2026-06-01':
            continue
        d, prec = x['date']['value'][:10], int(x['prec']['value'])
        if prec < 11 and d < today[:7]:
            d = d  # year/month precision: kept, shown as "2027" / "February 2027"
        elif d < today:
            continue
        e = by.get(i)
        if e and (-e['pr'], e['d']) <= (-prec, d):
            continue
        base = (x.get('en') or x.get('mul') or {}).get('value')
        if not base:
            continue
        _, tl = titles_for(i, T, base)
        groups = sorted({G[z] for z in (q(v) for v in x.get('genres', {}).get('value', '').split('|') if v) if z in G})
        plats = {q(v) for v in x.get('plats', {}).get('value', '').split('|') if v}
        by[i] = {'id': i, 'n': base, **({'t': tl} if tl else {}), 'd': d, 'pr': prec, 'g': groups,
                 'p': sorted({P[z] for z in plats if z in P}), 'pop': int(x['s']['value'])}
    return sorted(by.values(), key=lambda e: (e['d'], -e['pop']))


if __name__ == '__main__':
    g, t, u = build_games(), build_tabletop(), build_upcoming()
    json.dump(u, open(os.path.join(OUT, 'upcoming.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(u), 'upcoming')
    json.dump(g, open(os.path.join(OUT, 'games.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(t, open(os.path.join(OUT, 'tabletop.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    c = collections.Counter(x for e in g for x in e['g'])
    print(len(g), 'games', len(t), 'tabletop', dict(c.most_common()))
    print('platforms', collections.Counter(x for e in g for x in e['p']))
    print('rated', sum(1 for e in g if 'a' in e), 'coop', sum(1 for e in g if e['m'] & 4), 'multi', sum(1 for e in g if e['m'] & 2))
