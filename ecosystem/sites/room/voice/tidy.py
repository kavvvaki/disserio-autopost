"""Готовые ситуации: один и тот же случай на всех языках идёт одинаково (вид, место, минуты)."""
import json, pathlib
T = [('talk','class',3),('dialog','class',2),('talk','class',2),('dialog','class',2),('talk','class',3),('dialog','class',2),('dialog','office',2),('dialog','office',2),('show','office',3),('dialog','office',2),('talk','office',3),('talk','office',2),('talk','stage',3),('talk','clearing',2),('show','stage',2),('show','stage',3),('show','stage',2),('talk','stage',2),('show','film',2),('show','film',1),('dialog','office',2),('show','stage',2),('dialog','clearing',2),('dialog','stage',2),('dialog','stage',2),('talk','office',3),('dialog','office',2),('dialog','clearing',2),('dialog','clearing',2),('dialog','office',2)]
import sys; sys.path[:0] = [str(pathlib.Path(__file__).parents[1])]
import t_hall as H
for f in sorted((pathlib.Path(__file__).parents[1] / 'assets/plans').glob('*.json')):
    d = json.loads(f.read_text()); names = [x for g in H.PRESETS[f.stem] for x in g]
    assert len(names) == len(T), (f.stem, len(names))
    for n, (k, p, m) in zip(names, T):
        if n in d: d[n].update(k=k, p=p, m=m)
    f.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':'))); print(f.stem, len(d))
