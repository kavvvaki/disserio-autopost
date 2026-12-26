"""Store descriptions in the page's language (owner, 25.12.2026: "multilingual doesn't really work").
Daily in CI, a slice at a time: Steam's short description for each game with a Steam page, in each language Steam has,
best-known games and the biggest languages first. Kept in data/desc/<loc>.json ({steam app id: text}); runs resume."""
import json, os, re, time, urllib.request, pathlib
HERE = pathlib.Path(__file__).parent; OUT = HERE / 'desc'; OUT.mkdir(exist_ok=True)
UA = {'User-Agent': 'GameNexus data refresh (gamenexus.disserio.com)'}
# our locale -> Steam language name (Steam has no Kazakh, Hebrew, Persian, Croatian, Serbian, Malay, Baltic, Bengali, Swahili)
LANG = {'en': 'english', 'ru': 'russian', 'es': 'spanish', 'de': 'german', 'fr': 'french', 'pt': 'brazilian', 'it': 'italian', 'nl': 'dutch', 'pl': 'polish',
        'tr': 'turkish', 'uk': 'ukrainian', 'vi': 'vietnamese', 'id': 'indonesian', 'zh': 'schinese', 'ja': 'japanese', 'ko': 'koreana',
        'ar': 'arabic', 'th': 'thai', 'cs': 'czech', 'sv': 'swedish', 'ro': 'romanian', 'hu': 'hungarian', 'el': 'greek', 'fi': 'finnish',
        'da': 'danish', 'nb': 'norwegian', 'bg': 'bulgarian'}
BUDGET = int(os.environ.get('GN_DESC_MAX', '1200'))
games = json.loads((HERE / 'games.json').read_text()); media = json.loads((HERE / 'media.json').read_text())
# the most played new releases go first: they stand on the home page
try: apps = [g['st'] for g in sorted(json.loads((HERE / 'steam_new.json').read_text())['g'], key=lambda g: -(g['on'] or 0))[:30]]
except Exception: apps = []
seen = set(apps)
for g in games:
    st = (media.get(g['id']) or {}).get('st')
    if st and st not in seen: seen.add(st); apps.append(st)
have = {l: (json.loads((OUT / f'{l}.json').read_text()) if (OUT / f'{l}.json').exists() else {}) for l in LANG}
done = 0; start = time.time()
def save():
    for loc, d in have.items():
        if d: (OUT / f'{loc}.json').write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
for tier in (150, 450, len(apps)):
    for loc, sl in LANG.items():          # biggest languages first (dict order)
        for st in apps[:tier]:
            if str(st) in have[loc] or done >= BUDGET: continue
            try:
                j = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://store.steampowered.com/api/appdetails?appids={st}&l={sl}&filters=basic', headers=UA), timeout=30).read())
                d = (j.get(str(st)) or {}).get('data') or {}
                t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', d.get('short_description', ''))).strip()
                have[loc][str(st)] = t[:400] if t else ''
            except Exception as e:
                print('skip', st, loc, e); time.sleep(10)
            done += 1; time.sleep(1.2)
            if done % 100 == 0: save()  # progress survives a timeout
save()
print(done, 'requests,', round(time.time() - start), 's;', {l: sum(1 for v in d.values() if v) for l, d in have.items()})
