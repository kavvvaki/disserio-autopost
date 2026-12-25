# Blue Marble Next Generation by month (NASA, public domain) to webp
import io, os, urllib.request as u
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS=None; os.makedirs('out',exist_ok=True)
M='january february march april may june july august september october november december'.split()
def one(i):
    m=i+1; url=f'https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/{M[i]}/world.topo.bathy.2004{m:02d}.3x5400x2700.jpg'
    for _ in range(3):
        try:
            im=Image.open(io.BytesIO(u.urlopen(u.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read())).convert('RGB')
            for w,q in((2048,72),(4096,64)): im.resize((w,w//2),Image.LANCZOS).save(f'out/m{m}-{w//1024}k.webp',quality=q,method=6)
            print(m,'ok',flush=True); return
        except Exception as e: print(m,e,flush=True)
with ThreadPoolExecutor(4) as x: list(x.map(one,range(12)))
assert len([f for f in os.listdir('out') if f.startswith('m')])==24
