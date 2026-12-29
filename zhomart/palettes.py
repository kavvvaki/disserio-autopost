# палитра ниши: насыщенные цвета фона, отличающиеся от предмета
import json,colorsys,glob,os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))+'/'; N=json.load(open(H+'niches.json')); out={}
def lum(h): r=[int(h[i:i+2],16)/255 for i in(1,3,5)]; r=[x/12.92 if x<=.04 else((x+.055)/1.055)**2.4 for x in r]; return .2126*r[0]+.7152*r[1]+.0722*r[2]
def hx(h,s,l): return '#%02x%02x%02x'%tuple(round(x*255) for x in colorsys.hls_to_rgb(h%1,l,s))
for z,(k,_) in enumerate(N.items()):
    cols=[]; hs=[]; dark=(z%3==1) and k not in('bikes','glasses','music')
    for i in range(3):
        f=f'{H}cut/{k}{i}.webp'
        a=np.asarray(Image.open(f if os.path.exists(f) else f'{H}cut/{k}0.webp').convert('RGBA').resize((64,64))).reshape(-1,4)/255; a=a[a[:,3]>.8][:,:3]
        hsv=np.array([colorsys.rgb_to_hls(*p) for p in a]); w=hsv[:,2]*(1-abs(2*hsv[:,1]-1)); an=np.angle((w*np.exp(2j*np.pi*hsv[:,0])).sum())/(2*np.pi); L=hsv[:,1].mean()
        hs.append((an%1,w.mean(),L))
    base=hs[0][0] if hs[0][1]>.06 else (z*.381966)%1
    for i in range(3):
        h=base+.5+[0,.13,-.16][i] if hs[i][1]>.06 else base+.33*i+.1
        L=hs[i][2]; l=.2 if dark else (.74 if L<.62 else .62)
        c=hx(h,.62 if dark else .8,l)
        if not dark:
            while lum(c)<.36: l+=.02; c=hx(h,.8,l)
        else:
            while lum(c)>.05: l-=.01; c=hx(h,.62,l)
        cols.append(c)
    ink='#fff8ee' if dark else '#14110d'; ac=hx(base+(0 if hs[0][1]>.06 else .1),.85,.5)
    out[k]=dict(cols=cols,ink=ink,dot='#ffffff' if dark else hx(base+.5,.75,.4),ac=ac,eink='#14110d' if lum(ac)>.27 else '#ffffff')
json.dump(out,open(H+'palettes.json','w'),indent=0)
