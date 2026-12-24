# Builds i18n/v3/<loc>.json from i18n/v3/src/<loc>.json, a list of strings in the order of _keys.json
# (written by a translator, checked here: same count, same {placeholders}, HTML tags in the same order).
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
keys = json.load(open(os.path.join(D, '_keys.json'))); en = json.load(open(os.path.join(D, 'en.json')))
def get(o, k):
    for p in k.split('.'): o = o[p]
    return o
bad = 0
for f in sorted(os.listdir(os.path.join(D, 'src'))):
    loc = f[:-5]; arr = json.load(open(os.path.join(D, 'src', f)))
    if len(arr) != len(keys): print(loc, 'count', len(arr), '!=', len(keys)); bad += 1; continue
    out = {}
    for k, v in zip(keys, arr):
        e = get(en, k)
        if sorted(re.findall(r'\{\w+\}', e)) != sorted(re.findall(r'\{\w+\}', v)): print(loc, k, 'placeholders', v); bad += 1
        if re.findall(r'</?\w+', e) != re.findall(r'</?\w+', v): print(loc, k, 'tags'); bad += 1
        o = out; ps = k.split('.')
        for p in ps[:-1]: o = o.setdefault(p, {})
        o[ps[-1]] = v
    json.dump(out, open(os.path.join(D, f'{loc}.json'), 'w'), ensure_ascii=False, indent=1)
print('problems', bad); sys.exit(1 if bad else 0)
