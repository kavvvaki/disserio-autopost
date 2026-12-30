# Художник на бесплатной видеокарте Kaggle: FLUX.2 klein 4B (Apache 2.0). Берёт задания из очереди, рисует, считает глубину, шифрует и отдаёт.
import os, sys, io, json, time, zipfile, subprocess, urllib.request, base64, threading, queue, traceback
TOK = os.environ['DROP']; URL = 'https://manga-drop.soavtorapp.workers.dev'; OWN = os.environ['OWNPUB']; IDLE = int(os.environ.get('IDLE', 900)); T0 = time.time(); MAXS = int(os.environ.get('MAXS', 11 * 3600))
def sh(c): print('$', c, flush=True); subprocess.run(c, shell=True, check=True)
sh('pip install -q -U "diffusers @ git+https://github.com/huggingface/diffusers" transformers accelerate onnxruntime sentencepiece 2>&1 | tail -2')
import torch, numpy as np
from PIL import Image, ImageFilter
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives import serialization as S, hashes
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
def seal(d):
    e = X25519PrivateKey.generate(); to = S.load_der_public_key(base64.urlsafe_b64decode(OWN + '=' * (-len(OWN) % 4))); k = HKDF(hashes.SHA256(), 32, b'', b'manga-lab').derive(e.exchange(to)); iv = os.urandom(12); c = AESGCM(k).encrypt(iv, d, None); return e.public_key().public_bytes(S.Encoding.DER, S.PublicFormat.SubjectPublicKeyInfo) + iv + c[-16:] + c[:-16]
def http(m, p, d=None):
    for t in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(URL + p, data=d, method=m, headers={'Authorization': 'Bearer ' + TOK, 'User-Agent': 'manga-kaggle', 'Content-Type': 'application/octet-stream'}), timeout=120).read()
        except Exception as e: err = e; time.sleep(4 * (t + 1))
    raise err
def put(id, b): http('PUT', '/r/' + id, b)
from diffusers import Flux2KleinPipeline
M = 'black-forest-labs/FLUX.2-klein-4B'; N = torch.cuda.device_count(); print('видеокарт', N, [torch.cuda.get_device_name(i) for i in range(N)], flush=True); DT = torch.bfloat16 if 'T4' not in torch.cuda.get_device_name(0) else torch.bfloat16
def load(i):
    p = Flux2KleinPipeline.from_pretrained(M, torch_dtype=DT)
    if torch.cuda.get_device_properties(i).total_memory > 22e9: p.to(f'cuda:{i}')
    else: p.enable_model_cpu_offload(gpu_id=i)
    p.vae.enable_tiling() if hasattr(p.vae, 'enable_tiling') else None; p.set_progress_bar_config(disable=True); return p
P = [load(0)]
if N > 1 and os.sysconf('SC_PAGE_SIZE') * os.sysconf('SC_PHYS_PAGES') > 28e9:
    try: P.append(load(1))
    except Exception as e: print('вторая карта не загрузилась', e)
import onnxruntime as ort
D = '/tmp/depth.onnx'; urllib.request.urlretrieve('https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx', D); DS = ort.InferenceSession(D, providers=['CPUExecutionProvider']); DN = DS.get_inputs()[0].name
def depth(i):
    k = 770 / max(i.size); w, h = [max(14, round(v * k / 14) * 14) for v in i.size]; x = (np.asarray(i.resize((w, h), 3), 'float32') / 255 - [.485, .456, .406]) / [.229, .224, .225]; d = np.squeeze(DS.run(None, {DN: x.transpose(2, 0, 1)[None].astype('float32')})[0]); a, b = np.percentile(d, [1, 99]); return Image.fromarray((np.clip((d - a) / (b - a), 0, 1) * 255).astype('uint8')).resize((i.width // 2, i.height // 2), 3).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2))
REFS = {}; print('готов за', round(time.time() - T0), 'с', flush=True); put('hello', seal(json.dumps(dict(gpus=[torch.cuda.get_device_name(i) for i in range(N)], pipes=len(P), sec=round(time.time() - T0))).encode()))
def jpg(i, q=94): b = io.BytesIO(); i.save(b, 'JPEG', quality=q); return b.getvalue()
def run(J):
    for k, v in J.get('refs', {}).items(): REFS[k] = Image.open(io.BytesIO(base64.b64decode(v))).convert('RGB')
    Q = queue.Queue(); [Q.put(f) for f in J['frames']]; out = {}; log = []; L = threading.Lock(); part = [0]
    def flush(force=False):
        with L:
            if out and (force or len(out) >= 60):
                b = io.BytesIO(); z = zipfile.ZipFile(b, 'w'); [z.writestr(k, v) for k, v in out.items()]; z.writestr(f'log-{part[0]}.json', json.dumps(log)); z.close(); out.clear(); n = part[0]; part[0] += 1
            else: return
        put(f"{J['id']}-{n}", seal(b.getvalue())); print('отдал', J['id'], n, flush=True)
    def work(p, gi):
        while True:
            try: f = Q.get_nowait()
            except queue.Empty: return
            t = time.time()
            try:
                R = [REFS[r] for r in f.get('refs', []) if r in REFS]; miss = [r for r in f.get('refs', []) if r not in REFS]
                for v in range(f.get('n', 1)):
                    im = p(prompt=f['p'], image=R or None, width=f['size'][0], height=f['size'][1], num_inference_steps=J.get('steps', 4), generator=torch.Generator('cpu').manual_seed(f['seed'] + v * 1009)).images[0].convert('RGB'); nm = f['id'] + (f'_{v}' if f.get('n', 1) > 1 else '')
                    if f.get('ref'): REFS[f['id']] = im
                    a, b = jpg(im), jpg(depth(im), 88)
                    with L: out[nm + '.jpg'] = a; out[nm + '-depth.jpg'] = b
                log.append([f['id'], round(time.time() - t), miss]); print(f['id'], round(time.time() - t), 'с', miss or '', flush=True)
            except Exception as e: log.append([f['id'], 'ошибка ' + str(e)[:200]]); traceback.print_exc(); torch.cuda.empty_cache()
            flush()
    first = [f for f in J['frames'] if f.get('ref')]
    if first: Q = queue.Queue(); [Q.put(f) for f in first]; work(P[0], 0); Q = queue.Queue(); [Q.put(f) for f in J['frames'] if not f.get('ref')]
    T = [threading.Thread(target=work, args=(p, i)) for i, p in enumerate(P)]; [t.start() for t in T]; [t.join() for t in T]; flush(True); put(J['id'] + '-end', seal(json.dumps(dict(parts=part[0], log=log)).encode()))
last = time.time()
while time.time() - last < IDLE and time.time() - T0 < MAXS:
    J = json.loads(http('GET', '/jobs') or b'null')
    if J: print('задание', J['id'], len(J['frames']), flush=True); run(J); last = time.time()
    else: time.sleep(20)
print('очередь пуста, заканчиваю', flush=True)
