import os,sys,itertools
from PIL import Image,ImageDraw
import numpy as np
D=sys.argv[1]; subs=sorted({f.split('__')[0] for f in os.listdir(D)})
def sheet(view,tw,th,cols,out):
    rows=(len(subs)+cols-1)//cols; S=Image.new('RGB',(cols*tw,rows*(th+22)),'white'); dr=ImageDraw.Draw(S)
    for i,s in enumerate(subs):
        im=Image.open(os.path.join(D,f'{s}__{view}.jpg')); im.thumbnail((tw,th*3)); im=im.crop((0,0,tw,th))
        x,y=(i%cols)*tw,(i//cols)*(th+22); S.paste(im,(x,y+22)); dr.text((x+6,y+5),s,fill='black')
    S.save(out,quality=80)
sheet('1440-light',360,225,6,'sheet_desktop_light.jpg')
sheet('1440-dark',360,225,6,'sheet_desktop_dark.jpg')
sheet('390-light',156,338,9,'sheet_mobile390.jpg')
sheet('360-dark',156,338,9,'sheet_mobile360_dark.jpg')
# similarity: structure (edges) of desktop light, 64x40 grayscale
V={}
for s in subs:
    a=np.asarray(Image.open(os.path.join(D,f'{s}__1440-light.jpg')).convert('L').resize((96,60)),dtype=float)
    gx=np.abs(np.diff(a,axis=1))[:-1]; gy=np.abs(np.diff(a,axis=0))[:,:-1]; e=(gx+gy).ravel(); e=(e-e.mean())/(e.std()+1e-9); V[s]=e
pairs=sorted(((float(np.dot(V[a],V[b])/len(V[a])),a,b) for a,b in itertools.combinations(subs,2)),reverse=True)
for c,a,b in pairs[:12]: print(f'{c:.2f} {a} {b}')
print('median',round(float(np.median([p[0] for p in pairs])),2))
