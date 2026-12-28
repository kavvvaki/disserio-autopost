import cv2,numpy as np,os
R='/home/claude/raw3/z/'
def flat(a): 
    a=a.astype(np.float32); l=cv2.GaussianBlur(a,(0,0),90); return np.clip(a/l*l.mean((0,1)),0,255)
def tile(a,m=60):
    h,w=a.shape[:2]; k=np.linspace(0,1,m)[None,:,None]; b=a[:,:w-m].copy(); b[:,:m]=a[:,w-m:]*(1-k)+a[:,:m]*k; a=b; k=k.transpose(1,0,2); b=a[:h-m].copy(); b[:m]=a[h-m:]*(1-k)+a[:m]*k; return b
for n,box,s in (('walnut',(0,0,704,1056),(1024,1536)),('weave',(120,250,540,670),(840,840)),('hide',(100,250,600,750),(900,900)),('kraft',(50,250,650,850),(900,900))):
    p=R+n+'.webp'
    if not os.path.exists(p): continue
    a=cv2.imread(p); x,y,X,Y=box; a=tile(flat(a[y:Y,x:X])); a=cv2.resize(a.astype(np.uint8),s,interpolation=cv2.INTER_LANCZOS4); cv2.imwrite(f'tone/a/tex-{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,84]); print(n)
