# Blue Marble Next Generation by month (NASA Earth Observatory, public domain) → webp
import io, os, urllib.request as u
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS=None; os.makedirs('out',exist_ok=True)
ids=[73580,73605,73630,73655,73701,73726,73751,73776,73801,73826,73884,73909]
def one(i):
    m=i+1; d=ids[i]//1000*1000
    for host in ('https://eoimages.gsfc.nasa.gov','https://assets.science.nasa.gov/content/dam/science/esd/eo'):
        for n in ('world.topo.bathy','world.topo','world'):
            for size in ('3x5400x2700',):
                try:
                    r=u.Request(f'{host}/images/imagerecords/{d}/{ids[i]}/{n}.2004{m:02d}.{size}.jpg',headers={'User-Agent':'Mozilla/5.0'})
                    im=Image.open(io.BytesIO(u.urlopen(r,timeout=90).read())).convert('RGB')
                    for w,q in((2048,72),(4096,66)): im.resize((w,w//2),Image.LANCZOS).save(f'out/m{m}-{w//1024}k.webp',quality=q,method=6)
                    print(m,host,n,'ok',flush=True); return
                except Exception as e: print(m,host,n,e,flush=True)
with ThreadPoolExecutor(4) as x: list(x.map(one,range(12)))
print(len(os.listdir('out')))
assert len(os.listdir('out'))==24
