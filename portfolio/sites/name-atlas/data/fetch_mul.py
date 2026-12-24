# Wikidata moved many name items to the language-neutral "mul" label (Wikidata's fallback for every language
# without its own label). Items with no English label get it -> raw/mul.json {qid: label}. CC0, honest UA.
import json, os, time, urllib.request, urllib.parse
D = os.path.dirname(os.path.abspath(__file__))
lab = json.load(open(os.path.join(D, 'raw', 'labels.json')))
qs = [r[0] for r in json.load(open(os.path.join(D, 'raw', 'sel.json'))) if 'en' not in lab.get(r[0], {})]
UA = 'OnomiaData/1.0 (+https://onomia.disserio.com; info@soavtor.org)'
out = {}
for i in range(0, len(qs), 100):
    q = 'SELECT ?i ?l WHERE { VALUES ?i { %s } ?i rdfs:label ?l FILTER(lang(?l)="mul") }' % ' '.join('wd:' + x for x in qs[i:i + 100])
    for a in range(4):
        try:
            req = urllib.request.Request('https://query.wikidata.org/sparql?' + urllib.parse.urlencode({'query': q, 'format': 'json'}), headers={'User-Agent': UA})
            for b in json.load(urllib.request.urlopen(req, timeout=60))['results']['bindings']:
                out[b['i']['value'].rsplit('/', 1)[1]] = b['l']['value']
            break
        except Exception as e:
            print('retry', i, e, flush=True); time.sleep(5 * (a + 1))
json.dump(out, open(os.path.join(D, 'raw', 'mul.json'), 'w'), ensure_ascii=False)
print('done', len(out), 'of', len(qs))
