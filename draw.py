# Рисует кадры из jobs.json на бесплатной модели FLUX.2 klein 4B (Apache 2.0) в Workers AI.
import base64, io, json, os, sys, time, urllib.request, urllib.error, uuid
A, T = os.environ['CF_ACCOUNT_ID'], os.environ['CF_AI_TOKEN']; os.makedirs('art', exist_ok=True); J = json.load(open('jobs.json')); used = 0.0; bad = 0
def ref(n):
    from PIL import Image
    i = Image.open(f'refs/{n}.jpg' if os.path.exists(f'refs/{n}.jpg') else f'art/{n}.jpg').convert('RGB'); i.thumbnail((512, 512)); b = io.BytesIO(); i.save(b, 'JPEG', quality=92); return b.getvalue(), i.width * i.height / 1048576
for j in J['frames']:
    if used > J.get('budget', 3000): print('бюджет дня исчерпан'); break
    B = uuid.uuid4().hex; body = b''; w, h = j.get('size', [1024, 1024]); cost = 104.2 * max(1, w * h / 1048576)
    f = {'prompt': j['p'] + ('' if j.get('raw') else ' ' + J['style']), 'width': w, 'height': h, 'seed': j.get('seed', 7)}
    for k, v in f.items(): body += f'--{B}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for i, r in enumerate(j.get('refs', [])):
        d, mp = ref(r); cost += 21.48 * mp; body += f'--{B}\r\nContent-Disposition: form-data; name="input_image_{i}"; filename="{i}.jpg"\r\nContent-Type: image/jpeg\r\n\r\n'.encode() + d + b'\r\n'
    body += f'--{B}--\r\n'.encode()
    for t in range(3):
        try:
            q = urllib.request.Request(f'https://api.cloudflare.com/client/v4/accounts/{A}/ai/run/@cf/black-forest-labs/flux-2-klein-4b', data=body, headers={'Authorization': f'Bearer {T}', 'Content-Type': f'multipart/form-data; boundary={B}'}); d = json.loads(urllib.request.urlopen(q, timeout=120).read()); open(f"art/{j['id']}.jpg", 'wb').write(base64.b64decode(d['result']['image'])); used += cost; print('ok', j['id'], round(used), flush=True); break
        except urllib.error.HTTPError as e: print('err', j['id'], e.code, e.read()[:300].decode('utf8', 'ignore').replace(T, '***').replace(A, '***'), flush=True); time.sleep(5)
        except Exception as e: print('err', j['id'], str(e)[:200].replace(T, '***').replace(A, '***'), flush=True); time.sleep(5)
    else:
        bad += 1
        if bad > 3: break
print('нейронов примерно', round(used))
