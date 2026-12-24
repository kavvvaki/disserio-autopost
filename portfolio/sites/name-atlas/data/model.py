#!/usr/bin/env python3
"""Canonical name records for Onomia v2 → data/model.json.gz (+ audit.json).

Run locally after the fetchers (raw/ is not in git; model.json.gz is).
One record per distinct spelling (main label); every Wikidata item with that spelling becomes a form of the record.
Nothing is estimated: counts are copied from Wikidata (notable bearers) and official registers (births).
"""
import re, urllib.parse, gzip, json, math, os, re, unicodedata
from collections import defaultdict, Counter

D = os.path.dirname(os.path.abspath(__file__))
R = lambda f, d=None: json.load(open(os.path.join(D, 'raw', f))) if os.path.exists(os.path.join(D, 'raw', f)) else d
L40 = ['en', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'ru', 'uk', 'kk', 'vi', 'id', 'zh', 'ja', 'ko', 'ar', 'hi', 'th', 'cs', 'sv', 'he', 'fa', 'ro', 'hu', 'el', 'fi', 'da', 'nb', 'sk', 'hr', 'sr', 'bg', 'ms', 'lt', 'lv', 'et', 'bn', 'sw']

sel = R('sel.json'); lab = R('labels.json'); lab40 = R('labels40.json', {}); props = R('props.json'); agg = R('agg.json')
cty = R('countries.json'); ppl = R('people.json', {}); pdet = R('peopledet.json', {}); pdet40 = R('people40.json', {})
ipa = R('ipa.json', {}); audio = R('audio.json', {}); refs = R('refs.json', {}); codes = R('codes.json', {'lng': {}, 'scr': {}}); sl = R('sitelinks.json', {}); pageset = set(R('pageset.json', []))
mul = R('mul.json', {})  # language-neutral label: Wikidata's fallback for every language without its own label
PAGES = 3000
wp = {}
for l in L40:
    f = os.path.join(D, 'raw', 'wp', f'{l}.json')
    if os.path.exists(f):
        wp[l] = json.load(open(f))
pop = {}
POPLANG = {'us': 'en', 'gb': 'en', 'ie': 'en', 'no': 'nb', 'fr': 'fr', 'qc': 'fr'}
for cc in POPLANG:
    f = os.path.join(D, 'pop', f'{cc}.json.gz')
    if os.path.exists(f):
        pop[cc] = json.load(gzip.open(f, 'rt'))

CYR = dict(zip('абвгґдеёєжзиіїйклмнопрстуфхцчшщъыьэюяәғқңөұүһ', ['a','b','v','g','g','d','e','e','ye','zh','z','i','i','yi','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','shch','','y','','e','yu','ya','a','g','q','n','o','u','u','h']))
EXTRA = {'ß': 'ss', 'ł': 'l', 'đ': 'd', 'ı': 'i', 'æ': 'ae', 'ø': 'o', 'œ': 'oe', 'þ': 'th', 'ð': 'd'}


def slugify(s):
    t = ''.join(CYR.get(c, EXTRA.get(c, c)) for c in s.lower())
    t = unicodedata.normalize('NFKD', t)
    t = ''.join(c for c in t if not unicodedata.combining(c))
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')[:60]
    return t


def is_latin(s):
    return bool(s) and all(('LATIN' in unicodedata.name(c, '')) or not c.isalpha() for c in s)


ALTS = defaultdict(set)  # alternative spellings found inside labels ("Роберт / Робер", "Zaki, Zaky") -> search only
def clean_label(q, v):
    # Wikipedia-style labels carry disambiguation and alternatives: "Агафья (значения)", "Дэвид / Дейвид / Давид".
    v = re.sub(r'\s*\([^)]*\)', '', v).strip()
    parts = [x.strip() for x in re.split(r'\s*/\s*|\s*,\s*|\s*;\s*', v) if x.strip()]
    if not parts:
        return None
    parts = [x for x in parts if not re.search(r'[()\[\]/;]', x)]  # a stray bracket means a broken label: leave it out
    if not parts:
        return None
    for x in parts[1:]:
        ALTS[q].add(x)
    return parts[0]
_lab_cache = {}
def labels_of(q):
    if q in _lab_cache:
        return _lab_cache[q]
    out = {}
    for src in (lab.get(q, {}), lab40.get(q, {})):
        for l, v in src.items():
            c = clean_label(q, v)
            if c:
                out[l] = c
    _lab_cache[q] = out
    return out


iso_of = {q: v.get('iso') for q, v in cty.items() if v.get('iso')}

# ---- group items into records by main spelling ----
groups = defaultdict(list)
for q, g, use, sitel in sel:
    L = labels_of(q)
    main = L.get('en') or (clean_label(q, mul[q]) if q in mul else None) or next((v for k, v in L.items() if is_latin(v)), None) or next(iter(L.values()), None)
    if not main:
        continue
    groups[main.strip()].append((q, g, use, sitel))

def fold(s):
    t = unicodedata.normalize('NFKD', s.lower())
    return ''.join(c for c in t if not unicodedata.combining(c))
POPFOLD = {cc: {} for cc in pop}
for cc, P in pop.items():
    for nm in P['names']:
        POPFOLD[cc].setdefault(fold(nm), nm)
derived = R('derived.json', {})


def pop_total(rec_pop):
    return sum(sum(x for x in v['c'][1:] if x) for bys in rec_pop.values() for v in bys.values())


def tot_pop(cc, name):
    r = pop.get(cc, {}).get('names', {}).get(name)
    if not r:
        return 0
    return sum(sum(x for x in v['c'][1:] if x) for v in r.values())


records = []
for main, items in groups.items():
    items.sort(key=lambda x: (-x[3], -x[2]))
    qs = [x[0] for x in items]
    gs = {x[1] for x in items}
    g = gs.pop() if len(gs) == 1 else 'u'
    if g == 'u' and {'m', 'f'} <= {x[1] for x in items}:  # male and female items: both, primary first by notable bearers
        by = Counter(); [by.update({x[1]: x[2]}) for x in items]
        g = 'fm' if by['f'] >= by['m'] else 'mf'
    elif g == 'u' and len({x[1] for x in items}) > 1:  # e.g. a female item plus a unisex one: the item with most notable bearers decides
        by = Counter(); [by.update({x[1]: x[2]}) for x in items]
        g = by.most_common(1)[0][0]
    use = sum(x[2] for x in items); sitel = max(x[3] for x in items)
    births = sum(tot_pop(cc, main if main in pop[cc]['names'] else POPFOLD[cc].get(fold(main), main)) for cc in pop)
    score = math.log1p(use) + 1.5 * math.log1p(sitel) + 0.4 * math.log1p(births)
    wk = max(len(props.get(q, {}).get('wiki', {})) for q in qs)
    records.append(dict(main=main, qs=qs, g=g, use=use, sl=sitel, births=births, wk=wk, score=round(score, 3)))
records.sort(key=lambda r: -r['score'])
# page set = best-documented records; their primary items need sitelinks / Wikipedia leads (fetch2.mjs)
# a full page needs something to show: enough notable bearers, a long official birth series, or encyclopedic coverage
# v3: also names carried by many notable people (Kazakh, Arabic, Persian... names have few Wikipedia articles about
# the name itself but real bearers, a map and spellings), so a page has bearers, geography and decades to show.
newset = [r['qs'][0] for r in records if r['use'] >= 200 or r['wk'] >= 6 or (r['wk'] >= 3 and r['use'] >= 40) or r['births'] >= 60000 or r['use'] >= 40 or (r['use'] >= 20 and r['sl'] >= 3)]
missing = [q for q in newset if q not in sl]
json.dump(sorted(set(newset) | pageset), open(os.path.join(D, 'raw', 'pageset.json'), 'w'))
if missing: print('page items without sitelinks:', len(missing), '-> run: node fetch2.mjs sitelinks && node fetch2.mjs wp && node fetch2.mjs people40, then model.py again')
topset = set(newset)

# ---- slugs (first, best-scored spelling keeps the plain slug) ----
seen = set(); q2k = {}
for r in records:
    s = slugify(r['main']) or 'name'
    if s in seen:
        s = f"{s}-{r['qs'][0][1:]}"
    seen.add(s); r['k'] = s
    for q in r['qs']:
        q2k[q] = s

# ---- fill records ----
audit = Counter()
out = []
MATCHED = set()
for r in records:
    qs = r['qs']; q0 = qs[0]
    L = {}
    for q in qs:
        for l, v in labels_of(q).items():
            if l in L40 and l not in L:
                L[l] = v
    dl = []
    for l in L40:  # language still missing: spelling read from the labels of people who carry the name
        if l in L: continue
        for q in qs:
            v = derived.get(q, {}).get(l)
            if v and re.search(r"[()\[\]/;]", v[0]): v = None
            if v:
                L[l] = v[0]; dl.append(l); break
    nat, scr, lng, var, dif = [], [], [], [], []
    for q in qs:
        p = props.get(q, {})
        for v in p.get('nat', []):
            if v not in nat: nat.append(v)
        for v in p.get('scr', []):
            c = codes['scr'].get(v, {}).get('P506') or codes['scr'].get(v, {}).get('en')
            if c and c not in scr: scr.append(c)
        for v in p.get('lng', []):
            c = codes['lng'].get(v, {})
            code = c.get('P218') or c.get('P220') or c.get('P219')
            item = code or ('~' + c['en'] if c.get('en') else None)
            if item and item not in lng: lng.append(item)
        for v in p.get('var', []):
            k = q2k.get(v)
            if k and k != r['k'] and k not in var: var.append(k)
        for v in p.get('dif', []):
            k = q2k.get(v)
            if k and k != r['k'] and k not in dif: dif.append(k)
    rec = dict(k=r['k'], n=r['main'], g=r['g'], q=qs, L={l: v for l, v in L.items() if v != r['main']}, sc=r['score'])
    alts = sorted({a for q in qs for a in ALTS.get(q, ())} - {r['main']} - set(L.values()))
    if alts: rec['A'] = alts[:12]
    if dl: rec['Ld'] = [l for l in dl if l in rec['L']]
    Lfull = L
    if nat: rec['nat'] = nat[:6]
    if scr: rec['scr'] = scr[:4]
    if lng: rec['lng'] = lng[:5]
    if var: rec['var'] = var[:24]
    if dif: rec['dif'] = dif[:12]
    ip = []
    for q in qs:
        for v, lq in ipa.get(q, []):
            c = codes['lng'].get(lq, {}) if lq else {}
            code = c.get('P218') or c.get('P220') if lq else None
            if [v, code] not in ip: ip.append([v, code])
    if ip: rec['ipa'] = ip[:6]
    au = []  # recorded pronunciations on Wikimedia Commons (P443)
    for q in qs:
        for f, lq in audio.get(q, []):
            c = codes['lng'].get(lq, {}) if lq else {}
            code = (c.get('P218') or c.get('P220')) if lq else None
            f = urllib.parse.unquote(f)
            if f not in [x[0] for x in au]: au.append([f, code])
    if au: rec['au'] = au[:6]
    af = []  # "named after" (P138): saints, figures; label per language from refs
    for q in qs:
        for v in props.get(q, {}).get('aft', []):
            if re.match(r'^Q\d+$', v) and v not in [x[0] for x in af]:
                lb = refs.get(v, {})
                if lb: af.append([v, {k: x for k, x in lb.items() if k in ('en', 'ru', 'es', 'de', 'fr', 'pt', 'it', 'nl', 'pl', 'tr', 'uk', 'kk', 'vi', 'id')}])
    if af: rec['af'] = af[:4]
    # notable bearers (Wikidata): totals, by citizenship (ISO2), by birth decade
    bc, bd, bt = Counter(), Counter(), r['use']
    for q in qs:
        a = agg.get(q, {})
        for cq, n in a.get('cty', {}).items():
            iso = iso_of.get(cq)
            if iso: bc[iso] += n
        for d, n in a.get('dec', {}).items():
            if 1500 <= int(d) <= 2020: bd[int(d)] += n
    if bt:
        rec['b'] = {'t': bt, 'c': dict(bc.most_common(60)), 'd': dict(sorted(bd.items()))}
    # official births
    pr = {}
    for cc, P in pop.items():
        names = P['names']
        cand = [r['main']] + ([L[POPLANG[cc]]] if L.get(POPLANG[cc]) else [])
        for nm in cand:
            hit = nm if nm in names else POPFOLD[cc].get(fold(nm))
            if hit:
                pr[cc] = names[hit]; MATCHED.add((cc, hit)); break
    if pr:
        rec['pop'] = pr
        if rec['g'] in ('fm', 'mf'):  # official births can only reorder the two, never drop one
            bs0 = Counter()
            for bys in pr.values():
                for sx, v in bys.items(): bs0[sx] += sum(x for x in v['c'][1:] if x)
            pass  # births are U.S./Norway only; they must not decide a worldwide gender
        if False:
            bs = Counter()
            for bys in pr.values():
                for sx, v in bys.items(): bs[sx] += sum(x for x in v['c'][1:] if x)
            t = bs['F'] + bs['M']
            if t >= 500:
                if bs['F'] / t >= 0.9: rec['g'] = 'f'
                elif bs['M'] / t >= 0.9: rec['g'] = 'm'
    page = q0 in topset
    if page:
        rec['pg'] = 1
        # Wikipedia leads per language (only articles about this name item)
        w = {}
        for q in qs[:3]:
            for l in L40:
                v = wp.get(l, {}).get(q)
                if v and v[1] and l not in w:
                    w[l] = v
        if w: rec['wp'] = w
        # top people
        P = []
        for q in qs:
            P += ppl.get(q, [])
        P.sort(key=lambda x: -x[1])
        people = []
        for h, s in P[:8]:
            d = pdet.get(h, {})
            pl = dict(d.get('l', {})); pl.update(pdet40.get(h, {}).get('l', {}))
            if not pl: continue
            item = {'l': pl}
            if d.get('d'): item['d'] = {k: v for k, v in d['d'].items() if k in L40}
            if d.get('b'): item['b'] = d['b']
            if d.get('x'): item['x'] = d['x']
            people.append(item)
        if people: rec['p'] = people
        audit['pages'] += 1
        audit['pages_with_wp'] += 1 if rec.get('wp') else 0
        audit['pages_with_pop'] += 1 if pr else 0
        audit['pages_with_ipa'] += 1 if ip else 0
    audit['records'] += 1
    audit['with_pop'] += 1 if pr else 0
    audit['with_ipa'] += 1 if ip else 0
    audit['multi_item'] += 1 if len(qs) > 1 else 0
    if rec.get("pg") and not (rec.get("pop") or (rec.get("b") or {}).get("t") or rec.get("wp")):
        del rec["pg"]  # nothing to show yet: the short entry is honest, an empty article is not
    out.append(rec)

# ---- names that only official birth statistics know ----
used_k = {r['k'] for r in out}
JUNK = {'unknown', 'baby', 'babyboy', 'babygirl', 'boy', 'girl', 'infant', 'male', 'female', 'unnamed', 'notnamed', 'none', 'noname', 'test', 'rare', 'x', 'xx'}
stat = defaultdict(dict)
for cc, P in pop.items():
    if cc == 'qc': continue  # capitals without accents: popularity for known names only
    for nm, bys in P['names'].items():
        if (cc, nm) in MATCHED: continue
        stat[nm][cc] = bys
for nm, pr in stat.items():
    tot = pop_total(pr)
    if tot < 200 or fold(nm) in JUNK: continue
    k = slugify(nm) or None
    if not k: continue
    if k in used_k: k = f'{k}-n'
    if k in used_k: continue
    used_k.add(k)
    sx = Counter()
    for bys in pr.values():
        for x, v in bys.items(): sx[x] += sum(c for c in v['c'][1:] if c)
    f = sx['F'] / max(1, sx['F'] + sx['M'])
    g = 'f' if f >= .9 else 'm' if f <= .1 else ('fm' if f >= .5 else 'mf')
    qc_hit = POPFOLD.get('qc', {}).get(fold(nm))
    if qc_hit and ('qc', qc_hit) not in MATCHED: pr['qc'] = pop['qc']['names'][qc_hit]
    out.append(dict(k=k, n=nm, g=g, q=[], L={}, sc=round(0.4 * math.log1p(tot), 3), pop=pr, src='stat'))
    audit['stat_only'] += 1

audit['items'] = len(sel)
for l in L40:
    audit[f'label_differs_{l}'] = sum(1 for r in out if l in r['L'])
meta = {'pop': {cc: {k: P[k] for k in ('source', 'url', 'licence', 'note', 'y0', 'y1', 'tot', 'cc')} for cc, P in pop.items()}}
with gzip.open(os.path.join(D, 'model.json.gz'), 'wt', encoding='utf-8') as f:
    json.dump({'meta': meta, 'records': out}, f, ensure_ascii=False, separators=(',', ':'))
json.dump(dict(audit), open(os.path.join(D, 'audit.json'), 'w'), indent=1)
print(json.dumps({k: audit[k] for k in ('items', 'records', 'stat_only', 'multi_item', 'with_pop', 'with_ipa', 'pages', 'pages_with_wp', 'pages_with_pop', 'pages_with_ipa')}))
