#!/usr/bin/env python3
"""Official given-name popularity series -> data/pop/<cc>.json.gz.

Runs in GitHub Actions (the dev sandbox has no access to statistics sites).
Each output: {cc, source, url, licence, note, y0, y1, tot:{F:[..],M:[..]}, names:{Name:{F:[y0,c..],M:[..]}}}
Counts are births per year (or bearers born per year); None = not published for that year.
Only official datasets; nothing is estimated here.
"""
import csv, gzip, io, json, os, re, sys, urllib.request, zipfile
from collections import defaultdict

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)))
UA = {'User-Agent': 'OnomiaData/1.0 (+https://onomia.disserio.com; info@soavtor.org)'}


def get(url, binary=True, tries=4):
    last = None
    for _ in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180) as r:
                b = r.read()
                return b if binary else b.decode('utf-8', 'replace')
        except Exception as e:  # noqa
            last = e
    raise last


def norm(n):
    n = n.strip()
    if not n:
        return None
    # Title-case per hyphen/space part, keep apostrophes.
    return '-'.join(' '.join(w[:1].upper() + w[1:].lower() for w in p.split(' ')) for p in n.split('-'))


def pack(cc, meta, rows, min_total):
    """rows: iterable (name, sex 'F'/'M', year, count|None[, percent|None]).
    Output per name and sex: c=[y0, counts...] (None = not published), s=[y0, per 100,000 births of that sex...].
    Share uses the published percent when the source gives one, otherwise count / total of published names that year."""
    cnt = defaultdict(lambda: defaultdict(dict)); pct = defaultdict(lambda: defaultdict(dict))
    years = set()
    for r in rows:
        name, sex, y, c = r[0], r[1], int(r[2]), r[3]
        p_ = r[4] if len(r) > 4 else None
        name = norm(name)
        if not name or sex not in ('F', 'M'):
            continue
        years.add(y)
        d = cnt[name][sex]
        if c is not None and c == c:
            d[y] = (d.get(y) or 0) + int(c)
        else:
            d.setdefault(y, None)
        if p_ is not None and p_ == p_:
            pct[name][sex][y] = pct[name][sex].get(y, 0) + float(p_)
    y0, y1 = min(years), max(years)
    tot = {'F': [0] * (y1 - y0 + 1), 'M': [0] * (y1 - y0 + 1)}
    for name, bysex in cnt.items():
        for sex, d in bysex.items():
            for y, c in d.items():
                if c:
                    tot[sex][y - y0] += c
    names = {}
    for name, bysex in cnt.items():
        total = sum(c or 0 for d in bysex.values() for c in d.values())
        if total < min_total and not meta.get('keep_all'):
            continue
        rec = {}
        for sex, d in bysex.items():
            ys = sorted(set(d) | set(pct[name][sex]))
            a, b = ys[0], ys[-1]
            cs, ss = [a], [a]
            for y in range(a, b + 1):
                c = d.get(y, 0)
                cs.append(c)
                if y in pct[name][sex]:
                    ss.append(round(pct[name][sex][y] * 1000))
                elif c and tot[sex][y - y0]:
                    ss.append(round(c / tot[sex][y - y0] * 1e5))
                else:
                    ss.append(None if c is None else 0)
            rec[sex] = {'c': cs, 's': ss}
        names[name] = rec
    meta.pop('keep_all', None)
    out = dict(cc=cc, y0=y0, y1=y1, tot=tot, names=names, **meta)
    with gzip.open(os.path.join(OUT, f'{cc}.json.gz'), 'wt', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(cc, 'names', len(names), 'years', y0, y1, file=sys.stderr)


# ---------- United States: SSA national file ----------
def us():
    z = zipfile.ZipFile(io.BytesIO(get('https://www.ssa.gov/oact/babynames/names.zip')))
    rows = []
    for fn in z.namelist():
        m = re.match(r'yob(\d{4})\.txt$', fn)
        if not m:
            continue
        y = int(m.group(1))
        for line in z.read(fn).decode('utf-8').splitlines():
            n, s, c = line.split(',')
            rows.append((n, s, y, int(c)))
    pack('us', dict(source='U.S. Social Security Administration', url='https://www.ssa.gov/oact/babynames/limits.html',
                    licence='Public domain (U.S. Government work)',
                    note='Social Security card applications for births in the U.S.; names with fewer than 5 uses in a year are not published.'),
         rows, 100)


# ---------- France: INSEE fichier des prénoms (national) ----------
def fr():
    url = None
    try:
        ds = json.loads(get('https://www.data.gouv.fr/api/1/datasets/5bf42c958b4c4144b0110ce8/', False))
        cands = [r for r in ds.get('resources', []) if re.search(r'nat', (r.get('title', '') + r.get('url', '')).lower())]
        cands = [r for r in cands if re.search(r'csv|zip', (r.get('format') or '') + r.get('url', ''), re.I)]
        if cands:
            url = cands[0]['url']
    except Exception as e:  # noqa
        print('data.gouv api failed', e, file=sys.stderr)
    if not url:
        for page in ('https://www.insee.fr/fr/statistiques/8894961', 'https://www.insee.fr/fr/statistiques/8595130'):
            try:
                h = get(page, False)
                links = re.findall(r'href="([^"]+)"', h)
                nat = [l for l in links if 'fichier' in l and re.search(r'nat', l) and re.search(r'csv|zip', l)]
                if nat:
                    url = nat[0] if nat[0].startswith('http') else 'https://www.insee.fr' + nat[0]
                    break
            except Exception as e:  # noqa
                print('insee page failed', page, e, file=sys.stderr)
    if not url:
        raise RuntimeError('France: national file not found')
    print('fr url', url, file=sys.stderr)
    b = get(url)
    if b[:2] == b'PK':
        z = zipfile.ZipFile(io.BytesIO(b))
        fn = [f for f in z.namelist() if f.lower().endswith('.csv')][0]
        b = z.read(fn)
    text = b.decode('utf-8', 'replace')
    sep = ';' if text.count(';') > text.count(',') else ','
    rd = csv.reader(io.StringIO(text), delimiter=sep)
    head = [h.strip().lower() for h in next(rd)]

    def col(*ns):
        for n in ns:
            for i, h in enumerate(head):
                if h == n:
                    return i
        for n in ns:
            for i, h in enumerate(head):
                if n in h:
                    return i
        raise KeyError(ns)
    i_sex, i_name, i_year, i_n = col('sexe'), col('preusuel', 'prenom', 'prénom'), col('annais', 'periode', 'annee', 'année'), col('nombre', 'valeur', 'effectif')
    i_lvl = next((i for i, h in enumerate(head) if h == 'niveau_geographique' or h == 'niveau'), None)
    rows = []
    for r in rd:
        if len(r) <= max(i_sex, i_name, i_year, i_n):
            continue
        if i_lvl is not None and r[i_lvl].strip().upper() not in ('FRANCE', 'NAT', 'NATIONAL', 'PAYS'):
            continue
        n, y, c = r[i_name], r[i_year].strip(), r[i_n].strip()
        if n.startswith('_') or not y.isdigit() or not c.replace('.', '').isdigit():
            continue
        s = {'1': 'M', '2': 'F', 'M': 'M', 'F': 'F'}.get(r[i_sex].strip().upper())
        rows.append((n, s, int(y), int(float(c))))
    pack('fr', dict(source='Insee, Fichier des prénoms', url='https://www.insee.fr/fr/statistiques/8894961',
                    licence='Licence Ouverte / Open Licence (Etalab)',
                    note='Births in France by first given name; rare names are grouped and not shown; recent releases round counts to the nearest 5.'),
         rows, 100)


# ---------- JSON-stat 2.0 helpers ----------
def jsonstat_rows(js):
    ids, size = js['id'], js['size']
    dims = []
    for d in ids:
        cat = js['dimension'][d]['category']
        idx = cat['index']
        order = sorted(idx, key=lambda k: idx[k]) if isinstance(idx, dict) else idx
        dims.append([(k, cat.get('label', {}).get(k, k)) for k in order])
    val = js['value']
    strides, s = [], 1
    for n in reversed(size):
        strides.insert(0, s); s *= n
    get_v = (lambda i: val.get(str(i))) if isinstance(val, dict) else (lambda i: val[i])
    total = s
    for i in range(total):
        v = get_v(i)
        coords, rem = [], i
        for st, dl in zip(strides, dims):
            coords.append(dl[rem // st]); rem %= st
        yield coords, v


# ---------- Norway: SSB table 10467 ----------
def no():
    base = 'https://data.ssb.no/api/pxwebapi/v2-beta/tables/10467'
    meta = json.loads(get(base + '/metadata?lang=en&outputFormat=json-stat2', False))
    dims = meta['id']
    name_dim = next(d for d in dims if re.search(r'navn|name', d, re.I) or re.search(r'name', meta['dimension'][d].get('label', ''), re.I))
    time_dim = next(d for d in dims if d.lower() in ('tid', 'time'))
    cont_dim = next(d for d in dims if d.lower().startswith('contents'))
    others = [d for d in dims if d not in (name_dim, time_dim, cont_dim)]
    conts = list(meta['dimension'][cont_dim]['category']['index'])
    labels = meta['dimension'][cont_dim]['category'].get('label', {})
    print('no dims', dims, 'contents', labels, file=sys.stderr)
    cnt = next((c for c in conts if re.search(r'^(?!.*per).*(person|born|number|antall)', labels.get(c, c), re.I)), conts[0])
    rows = []
    q = f'{base}/data?lang=en&outputFormat=json-stat2&valueCodes[{name_dim}]=*&valueCodes[{time_dim}]=*&valueCodes[{cont_dim}]={cnt}'
    for o in others:
        q += f'&valueCodes[{o}]=*'
    js = json.loads(get(q, False))
    for coords, v in jsonstat_rows(js):
        c = dict(zip(js['id'], coords))
        nm = c[name_dim][1]
        nm_code = c[name_dim][0]
        sexlab = ''.join(x[1] + ' ' + x[0] for k, x in c.items() if k not in (time_dim, cont_dim))
        s = 'F' if re.search(r'girl|jente|female|kvinne|\bF\b', sexlab, re.I) else 'M' if re.search(r'boy|gutt|male|mann|\bM\b', sexlab, re.I) else None
        if s is None:
            s = 'F' if nm_code.startswith('1') else 'M' if nm_code.startswith('0') else None
        nm = re.sub(r'\s*\((girl|boy|jente|gutt)[^)]*\)', '', nm, flags=re.I)
        y = int(str(c[time_dim][0])[:4])
        rows.append((nm, s, y, None if v is None else int(v)))
    pack('no', dict(source='Statistics Norway (SSB), table 10467', url='https://www.ssb.no/en/statbank/table/10467/',
                    licence='CC BY 4.0 (Statistics Norway)', keep_all=True,
                    note='Persons born in Norway by first name, counted among people who have or had a Norwegian ID number; counts before 1945 and below 4 are not published.'),
         rows, 0)


# ---------- Ireland: CSO VSA50 (boys) + VSA60 (girls) ----------
def ie():
    rows = []
    for tab, s in (('VSA50', 'M'), ('VSA60', 'F')):
        js = json.loads(get(f'https://ws.cso.ie/public/api.restful/PxStat.Data.Cube_API.ReadDataset/{tab}/JSON-stat/2.0/en', False))
        ids = js['id']
        for coords, v in jsonstat_rows(js):
            c = dict(zip(ids, coords))
            stat = next((x for k, x in c.items() if k.upper() == 'STATISTIC'), ('', ''))
            if re.search(r'rank', stat[1], re.I):
                continue
            yr = next((x for k, x in c.items() if re.search(r'tlist|year', k, re.I)), None)
            nm = next((x for k, x in c.items() if re.search(r'name', k, re.I) or re.search(r'name', js['dimension'][k].get('label', ''), re.I)), None)
            if not yr or not nm or v is None:
                continue
            if re.search(r'^all\b|total', nm[1], re.I):
                continue
            rows.append((nm[1], s, int(str(yr[0])[:4]), int(v)))
    pack('ie', dict(source='Central Statistics Office Ireland, VSA50/VSA60', url='https://data.cso.ie/table/VSA50',
                    licence='CC BY 4.0 (CSO)',
                    note='Births registered in Ireland by first name, names with 3 or more occurrences; different spellings are separate names.'),
         rows, 20)


def qc():
    # Retraite Québec, "Banque de prénoms": first names of babies whose parents receive the Family Allowance (≈ all births).
    rows = []
    for s, url in (('F', 'https://www.donneesquebec.ca/recherche/dataset/13db2583-427a-4e5f-b679-8532d3df571f/resource/bf77b504-54b9-4db8-be53-b92156175c12/download/grande_listef_csv.csv'),
                   ('M', 'https://www.donneesquebec.ca/recherche/dataset/93d640ec-d059-4768-b7ed-388604b278aa/resource/039539f5-af55-4d8f-9010-ca718e45c2a5/download/grande_listeg_csv.csv')):
        txt = get(url).decode('utf-8-sig')
        rd = csv.reader(io.StringIO(txt)); head = next(rd)
        years = [int(h[2:]) for h in head[1:]]
        for row in rd:
            if not row or not row[0].strip() or re.search(r'total', row[0], re.I):
                continue
            for y, v in zip(years, row[1:]):
                v = v.strip()
                if v in ('', '.'):
                    continue
                rows.append((row[0], s, y, None if v.startswith('<') else int(v.replace(' ', ''))))
    pack('qc', dict(source='Retraite Québec, Banque de prénoms', url='https://www.donneesquebec.ca/recherche/dataset/banque-de-prenoms-filles',
                    licence='CC BY 4.0', note='Names are published in capitals without accents; counts under 5 are hidden.'), rows, 20)


def gb():
    # Office for National Statistics: first names of live births registered in England and Wales, 1996 onwards (counts of 3+).
    import openpyxl
    page = get('https://www.ons.gov.uk/peoplepopulationandcommunity/birthsdeathsandmarriages/livebirths/datasets/babynamesinenglandandwalesfrom1996', False)
    href = re.findall(r'href="(/file\?uri=[^"]*babynames1996to\d{4}\.xlsx)"', page)[0]
    wb = openpyxl.load_workbook(io.BytesIO(get('https://www.ons.gov.uk' + href)), read_only=True)
    rows = []
    for ws, s in ((wb['Table_1'], 'F'), (wb['Table_2'], 'M')):
        it = ws.iter_rows(values_only=True); head = None
        for r in it:
            if r and r[0] == 'Name': head = r; break
        cols = [(i, int(str(h).split()[0])) for i, h in enumerate(head) if h and str(h).endswith('Count')]
        for r in it:
            if not r or not r[0]: continue
            for i, y in cols:
                v = r[i]
                if isinstance(v, (int, float)): rows.append((str(r[0]), s, y, int(v)))
    pack('gb', dict(source='Office for National Statistics, Baby names in England and Wales', url='https://www.ons.gov.uk' + href,
                    licence='Open Government Licence v3.0', note='England and Wales only; exact spellings counted separately; counts of 2 or less are not published.'), rows, 20)


if __name__ == '__main__':
    todo = sys.argv[1:] or ['us', 'fr', 'no', 'ie']
    failed = []
    for cc in todo:
        try:
            globals()[cc]()
        except Exception as e:  # noqa
            print('FAILED', cc, repr(e), file=sys.stderr)
            failed.append(cc)
    print('failed:', failed, file=sys.stderr)
