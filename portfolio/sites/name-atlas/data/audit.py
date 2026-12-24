# Content audit for Onomia: what is missing and what looks wrong, so each data run knows what to fix next.
# Reads the built model (data/model.json.gz) and prints a short report; writes raw/audit.json.
# Nothing here is published automatically: it lists work, the build decides what is shown.
import json, os, collections, re, gzip
D = os.path.dirname(os.path.abspath(__file__))
M = json.load(gzip.open(os.path.join(D, 'model.json.gz')))
recs = M['records']; L40 = ['en','es','de','fr','pt','it','nl','pl','tr','ru','uk','kk','vi','id','zh','ja','ko','ar','hi','th','cs','sv','he','fa','ro','hu','el','fi','da','nb','sk','hr','sr','bg','ms','lt','lv','et','bn','sw']
pages = [r for r in recs if r.get('pg')]
out = {}
# 1. gaps: articles with no meaning in a language, no spelling in a language, no sound
out['no_meaning'] = {l: sum(1 for r in pages if not (r.get('wp') or {}).get(l)) for l in L40}
out['no_label'] = {l: sum(1 for r in pages if l != 'en' and not (r.get('L') or {}).get(l)) for l in L40}
out['no_sound'] = sum(1 for r in pages if not (r.get('ipa') or r.get('au')))
# 2. possible duplicates: the same spelling in one language for several records (Aleksandr / Alexander → «Александр»)
dup = {}
for l in ['ru', 'kk', 'uk', 'ar', 'zh', 'ja', 'ko']:
    c = collections.Counter((r.get('L') or {}).get(l) for r in pages if (r.get('L') or {}).get(l))
    dup[l] = [[v, n] for v, n in c.most_common(30) if n > 1]
out['shared_spellings'] = dup
# 3. suspicious labels: lower-case first letter in a cased script, digits, very long labels
sus = []
for r in pages:
    for l, v in (r.get('L') or {}).items():
        if re.search(r'\d', v) or len(v) > 30 or (v[:1].islower() and not re.match(r'^(al|el|ad|az|ash|ibn|bin|de|van|von)[- ]', v, re.I)):
            sus.append([r['k'], l, v])
out['suspicious_labels'] = sus[:500]
json.dump(out, open(os.path.join(D, 'raw', 'audit.json'), 'w'), ensure_ascii=False, indent=1)
print('articles', len(pages), '| no sound', out['no_sound'], '| suspicious labels', len(sus))
print('no meaning (worst 8):', sorted(out['no_meaning'].items(), key=lambda x: -x[1])[:8])
print('shared spellings ru (top 5):', dup['ru'][:5])
