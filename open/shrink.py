# Страницы тома из выпуска open-bj в avif шириной 900: bj/en01/003.avif
import sys,os,glob,tarfile
from concurrent.futures import ProcessPoolExecutor as P
from PIL import Image
v=sys.argv[1].zfill(2)
def one(f):
    k=f.split('/')[-2]; d=f'/tmp/w/bj/{k}'; os.makedirs(d,exist_ok=True); im=Image.open(f); im=im.resize((900,round(900*im.size[1]/im.size[0])),Image.LANCZOS); im.save(f'{d}/{os.path.basename(f)[:3]}.avif',quality=44,speed=4)
if __name__=='__main__':
    tarfile.open(f'/tmp/bj{v}.tar').extractall('/tmp/p',filter='data'); F=sorted(glob.glob('/tmp/p/*/*.webp'))
    with P() as p: list(p.map(one,F,chunksize=8))
    G=glob.glob('/tmp/w/bj/*/*'); print(len(F),len(G),sum(map(os.path.getsize,G))//2**20,'МБ')
    with tarfile.open(f'/tmp/web{v}.tar','w') as t: t.add('/tmp/w/bj','bj')
