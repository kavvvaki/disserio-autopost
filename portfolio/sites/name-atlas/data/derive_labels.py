# Given-name items often lack a label in a language although the people who carry the name have one there
# ("Aigerim Tazhi" -> kk "Айгерім Тәжі"). Read the first word of the bearers' labels in each target language and
# accept it only when at least 2 bearers agree and they make up >=60% of the votes. Source: Wikidata (CC0).
# -> raw/derived.json {qid: {lang: [label, votes, total]}}
import json, os, sys, time, urllib.request, urllib.parse, collections
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); R = lambda f: json.load(open(os.path.join(D, 'raw', f)))
LANGS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['ru', 'uk', 'kk', 'be', 'bg', 'sr', 'el', 'ar', 'fa', 'he', 'hi', 'bn', 'th', 'ka', 'hy', 'zh', 'ja', 'ko']
lab, l40, usage = R('labels.json'), R('labels40.json'), R('usage.json')
out_path = os.path.join(D, 'raw', 'derived.json')
out = json.load(open(out_path)) if os.path.exists(out_path) else {}
UA = 'OnomiaData/1.0 (+https://onomia.disserio.com; info@soavtor.org)'
def has(q, l): return l in lab.get(q, {}) or l in l40.get(q, {})
todo = [q for q, u in sorted(usage.items(), key=lambda x: -x[1]) if 2 <= u <= 3000 and any(not has(q, l) for l in LANGS) and q not in out]
print('items', len(todo), flush=True)
batches, cur, w = [], [], 0
for q in todo:
    u = usage[q]
    if cur and (w + u > 4000 or len(cur) >= 200): batches.append(cur); cur, w = [], 0
    cur.append(q); w += u
if cur: batches.append(cur)
flt = ','.join(f'"{l}"' for l in LANGS)
def run(b):
    q = 'SELECT ?n ?l WHERE { VALUES ?n { %s } ?h wdt:P735 ?n; rdfs:label ?l . FILTER(LANG(?l) IN (%s)) }' % (' '.join('wd:' + x for x in b), flt)
    for a in range(5):
        try:
            req = urllib.request.Request('https://query.wikidata.org/sparql', data=urllib.parse.urlencode({'query': q}).encode(), headers={'User-Agent': UA, 'Accept': 'application/sparql-results+json'})
            rows = json.load(urllib.request.urlopen(req, timeout=90))['results']['bindings']
            votes = collections.defaultdict(collections.Counter)
            for r in rows:
                n = r['n']['value'].rsplit('/', 1)[1]; l = r['l']['xml:lang']; t = r['l']['value'].strip()
                if l in ('zh', 'ja'):
                    continue  # no spaces between given and family name: first word is unreliable
                w0 = t.split()[0].strip(',.') if t.split() else ''
                if len(w0) > 1 and not any(ch.isdigit() for ch in w0): votes[(n, l)][w0] += 1
            res = {}
            for (n, l), c in votes.items():
                if has(n, l): continue
                top, k = c.most_common(1)[0]; tot = sum(c.values())
                if k >= 2 and k / tot >= 0.6: res.setdefault(n, {})[l] = [top, k, tot]
            return b, res
        except Exception as e:
            time.sleep(6 * (a + 1))
    return b, None
done = 0
with ThreadPoolExecutor(3) as ex:
    for b, res in ex.map(run, batches):
        done += 1
        if res is None: continue
        for q in b: out.setdefault(q, {})
        for q, v in res.items(): out[q].update(v)
        if done % 50 == 0:
            json.dump(out, open(out_path, 'w'), ensure_ascii=False); print('batches', done, '/', len(batches), flush=True)
json.dump(out, open(out_path, 'w'), ensure_ascii=False)
print('done', sum(1 for v in out.values() if v), 'items got labels')
