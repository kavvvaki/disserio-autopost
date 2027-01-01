# Рисует свою долю кадров из cpu.json на процессоре; останавливается сам до предела времени.
import json, os, subprocess, sys, time, glob
J = json.load(open('cpu.json')); N = int(os.environ['N']); M = min(9, J.get('machines', 3), len(J['frames'])); T0 = time.time(); END = T0 + J.get('minutes', 300) * 60; os.makedirs('art', exist_ok=True); long = 0
if sys.argv[1:] == ['need']: print(int(any(j.get('model') == 'z' and j.get('v', '8step') == os.environ['K'] for j in J['frames'][N::M]))); sys.exit()
from PIL import Image
b = [p for p in glob.glob('m/sd/**/sd*', recursive=True) if os.path.basename(p) in ('sd-cli', 'sd')][0]; os.chmod(b, 0o755); env = {**os.environ, 'LD_LIBRARY_PATH': os.path.dirname(os.path.abspath(b))}
for j in J['frames'][N::M]:
    if time.time() + long * 1.15 > END: print('время вышло, остальное в следующий раз'); break
    w, h = j.get('size', [1024, 1024]); t = time.time(); z = j.get('model') == 'z'; c = [b, '--diffusion-model', f'za/{j.get("v", "8step")}.safetensors' if z else 'm/dit.gguf', '--llm', 'm/llm.gguf', '--vae', 'za/ae.safetensors' if z else 'm/vae.safetensors', *(['--type', 'q8_0'] if z else []), '-p', j['p'] + ('' if j.get('raw') else ' ' + J.get('style', '')), '--cfg-scale', '1.0', '--steps', str(j.get('steps', 4)), '--sampling-method', 'euler_a' if z else 'euler', '--diffusion-fa', '-W', str(w), '-H', str(h), '-s', str(j.get('seed', 7)), '-t', str(os.cpu_count()), '-o', '/tmp/o.png'] + (['--disable-auto-resize-ref-image'] if j.get('refs') else [])
    for r in j.get('refs', []):
        i = Image.open(f'refs/{r}.jpg').convert('RGB'); i.thumbnail((512, 512)); i.save(f'/tmp/{r}.png'); c += ['-r', f'/tmp/{r}.png']
    if os.path.exists('/tmp/o.png'): os.remove('/tmp/o.png')
    p = subprocess.run(c, env=env, capture_output=True, text=True, errors='ignore'); d = time.time() - t; long = max(long, d)
    if os.path.exists('/tmp/o.png'): Image.open('/tmp/o.png').convert('RGB').save(f"art/{j['id']}.jpg", quality=93); print('ok', j['id'], w, h, round(d), 'с', flush=True)
    else: print('err', j['id'], p.returncode, (p.stdout + p.stderr)[-1500:], flush=True)
open('art/_log.txt', 'a').write(f'{N}\n')
