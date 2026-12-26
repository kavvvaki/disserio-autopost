# Three more photos.
import io, json, os, time
src = open('portfolio/tools/nadiroc/pick/look.py').read().split('P = {}')[0]; exec(src)
m = json.load(open(f'{O}/commons.json'))
for k in '19936928 31249194 43181408 3096282'.split():
    v = m[k]; u = v['url']; f = u.split('/')[-1]; b = (get(u.replace('/commons/', '/commons/thumb/') + '/1920px-' + f) if v['w'] > 1920 else None) or get(u)
    if b: im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((1600, 1600)); im.save(f'{O}/photo/{k}.jpg', quality=88)
    time.sleep(4)
