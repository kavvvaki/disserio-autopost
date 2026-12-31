# Связь с закрытыми ноутбуками Kaggle: status, look (обзор кадров), pick (выбранные кадры), push (новое задание). В журнал только состояние.
import json, os, subprocess, glob, sys
from pathlib import Path
J = json.load(open('kaggle.json')); O = Path('/tmp/kout'); O.mkdir(exist_ok=True)
def k(*a, q=False): r = subprocess.run(['kaggle', *a], capture_output=True, text=True); print(a[1], a[-1] if a[1] == 'status' else '', 'код', r.returncode, '' if q else (r.stdout + r.stderr)[-300:].strip(), flush=True); return r
if J['op'] == 'push':
    subprocess.run(['node', 'box.mjs', 'open', 'nb.enc', '/tmp/nb.zip'], check=True); subprocess.run(['unzip', '-qo', '/tmp/nb.zip', '-d', '/tmp/nb'], check=True)
    for d in sorted(glob.glob('/tmp/nb/*/')): r = k('kernels', 'push', '-p', d); r.returncode and sys.exit(1)
for id in J.get('ids', []): k('kernels', 'status', id)
if J['op'] == 'mpick':
    import shutil; from concurrent.futures import ThreadPoolExecutor
    A = Path('/tmp/art'); A.mkdir(exist_ok=True)
    def one(x):
        nb, want = x; d = O / nb; d.mkdir(exist_ok=True); n = 0
        for t in range(3):
            r = subprocess.run(['kaggle', 'kernels', 'output', 'renlora/' + nb, '-p', str(d), '-o'], capture_output=True, text=True)
            if r.returncode == 0: break
            __import__('time').sleep(20)
        for f in d.rglob('*.jpg'):
            if f.parent.name == 'out' and f.stem.replace('-depth', '') in want: (A / (nb + '__' + f.name)).write_bytes(f.read_bytes()); n += 1
        shutil.rmtree(d); return nb, r.returncode, n, len(want) * 2, (r.stderr or r.stdout)[-160:].replace(chr(10), ' ') if r.returncode else ''
    with ThreadPoolExecutor(2) as E: [print('код', *r, flush=True) for r in E.map(one, J['many'].items())]
    os.chdir(A); subprocess.run('zip -q0r /tmp/k.zip .', shell=True, check=True)
if J['op'] in ('look', 'pick'):
    from PIL import Image
    A = Path('/tmp/art'); A.mkdir(exist_ok=True)
    for id in J['ids']:
        d = O / id.split('/')[1]; d.mkdir(exist_ok=True); k('kernels', 'output', id, '-p', str(d), '-o', q=True); n = 0
        for f in sorted(d.rglob('*')):
            if f.name.startswith('tm-'): (A / f.name).write_bytes(f.read_bytes()); n += 1
            elif f.name.startswith('log') or f.suffix == '.log': (A / (d.name + '-' + f.name)).write_bytes(f.read_bytes())
            elif f.suffix == '.jpg' and f.parent.name == 'out':
                if J['op'] == 'pick':
                    if f.stem.replace('-depth', '') in J['pick']: (A / f.name).write_bytes(f.read_bytes()); n += 1
                elif 'depth' not in f.name: i = Image.open(f).convert('RGB'); i.thumbnail((560, 560)); i.save(A / (f.stem + '.webp'), quality=72); n += 1
        print(d.name, 'файлов', n)
    os.chdir(A); subprocess.run('zip -q0r /tmp/k.zip .', shell=True, check=True)
