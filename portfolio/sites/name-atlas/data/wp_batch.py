# Lead paragraphs of the Wikipedia articles about given names, 20 titles per request (MediaWiki TextExtracts).
# Same output as fetch2.mjs wp: raw/wp/<lang>.json {qid: [title, lead]}. Text CC BY-SA 4.0, attributed on the page.
import json, os, time, urllib.request, urllib.parse, urllib.error
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(D, 'raw')
UA = 'OnomiaData/1.0 (+https://onomia.disserio.com; info@soavtor.org)'
sl = json.load(open(os.path.join(RAW, 'sitelinks.json')))
by = {}
for q, m in sl.items():
    for l, t in m.items(): by.setdefault(l, []).append((q, t))
def fetch(l, batch):
    host = f"{'no' if l == 'nb' else l}.wikipedia.org"
    url = f'https://{host}/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'prop': 'extracts', 'exintro': 1, 'explaintext': 1, 'exlimit': 20, 'redirects': 1, 'format': 'json', 'formatversion': 2, 'titles': '|'.join(t for _, t in batch)})
    for a in range(8):
        time.sleep(1.2)  # one request at a time, well inside Wikimedia's limits
        try:
            j = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60))
            mp = {}
            for x in j.get('query', {}).get('normalized', []) + j.get('query', {}).get('redirects', []): mp[x['from']] = x['to']
            pages = {p['title']: p for p in j.get('query', {}).get('pages', [])}
            out = {}
            for q, t in batch:
                tt = mp.get(mp.get(t, t), mp.get(t, t)); p = pages.get(tt)
                out[q] = [p['title'], (p.get('extract') or '').strip()[:1400]] if p and not p.get('missing') else ['', '']
            return out
        except urllib.error.HTTPError as e:
            time.sleep(60 if e.code == 429 else 5 * (a + 1))
        except Exception:
            time.sleep(5 * (a + 1))
    return {}
total = 0
for l, arr in sorted(by.items(), key=lambda x: -len(x[1])):
    f = os.path.join(RAW, 'wp', f'{l}.json'); have = json.load(open(f)) if os.path.exists(f) else {}
    todo = [(q, t) for q, t in arr if q not in have]
    if not todo: continue
    for i in range(0, len(todo), 20):
        have.update(fetch(l, todo[i:i + 20]))
        if i % 400 == 0: json.dump(have, open(f, 'w'), ensure_ascii=False); print(l, i, '/', len(todo), flush=True)
    json.dump(have, open(f, 'w'), ensure_ascii=False); total += len(todo); print(l, len(todo), flush=True)
print('done', total)
