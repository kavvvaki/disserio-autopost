import cv2,numpy as np,glob,os,json,sys
from PIL import Image
A='/home/claude/av/a/'; O='/home/claude/av/v4/a/'; os.makedirs(O,exist_ok=True); W=sys.argv[1:] or ['l','g','s','p']
def sv(a,p,q=84,al=92): (a if isinstance(a,Image.Image) else Image.fromarray(a)).save(O+p,'WEBP',quality=q,method=6,alpha_quality=al)
def small(a,k):
    f=a.astype(np.float32); f[...,:3]*=f[...,3:]/255; f=cv2.resize(f,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); f[...,:3]/=np.maximum(f[...,3:]/255,.004); return f.clip(0,255).astype(np.uint8)
if 'l' in W:
    for p in sorted(glob.glob(A+'l-*.webp')):
        i=Image.open(p); n=p[-7:-5]; i.save(O+f'l{n}.webp','WEBP',quality=90,method=6); sv(small(np.array(i),.7),f'm{n}.webp',86)
if 'g' in W:
    import re; HM=[float(x) for x in re.findall(r'^g\("\w+", ([\d.]+)',open('/home/claude/av/src/data.js').read(),re.M)]; assert len(HM)==46
    hk=np.array(Image.open('hanger.png')); ys,xs=np.where(hk[...,3]>10); hk=hk[ys.min():,:]; ww=[(hk[y,:,3]>60).sum() for y in range(hk.shape[0])]; cut=next(y for y in range(60,hk.shape[0]) if ww[y]>40); pm=(np.ptp(xs))/.43; cxh=int(np.where(hk[cut-3,:,3]>60)[0].mean()); HK=hk[:cut+4,cxh-60:cxh+60]
    def fixhook(a,k):
        h,w=a.shape[:2]; H=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV).astype(int); wd=((H[...,0]>=4)&(H[...,0]<=20)&(H[...,1]>85)&(H[...,2]>50)&(a[...,3]>150)); c=[wd[y].sum() for y in range(int(h*.2))]; yt=next(y for y in range(len(c)) if c[y]>w*.045); cx=int(np.median(np.where(wd[min(yt+int(h*.012),h-1)])[0])); q=int(w*.16); a=a.copy(); bad=(H[...,2]<150)&(H[...,1]<110)&(np.arange(h)[:,None]<yt+h*.06)&(np.abs(np.arange(w)[None]-cx)<w*.16); a[...,3]=np.where(cv2.dilate(bad.astype(np.uint8),np.ones((5,5)))>0,0,a[...,3]) if k==2 else a[...,3]; a[:yt+1,max(0,cx-q):cx+q,3]=0; sc=h/HM[k]/pm; p=small(HK,sc); ph,pw=p.shape[:2]; pad=max(0,ph-yt+2); a=np.pad(a,((pad,0),(0,0),(0,0))); y0=yt+pad-ph+4; x0=cx-pw//2; R=a[y0:y0+ph,x0:x0+pw].astype(np.float32); P=p.astype(np.float32); pa=P[...,3:]/255; ra=R[...,3:]/255; oa=ra+pa*(1-ra); R[...,:3]=(R[...,:3]*ra+P[...,:3]*pa*(1-ra))/np.maximum(oa,.004); R[...,3:]=oa*255; a[y0:y0+ph,x0:x0+pw]=R.clip(0,255).astype(np.uint8); return a
    CUT={2,4,7,9,10,22,25,30,31,36,41}
    BAD={0,5,10,12,21,24,27,32,42,43,44,45}; DEEP={11,14,17,18,37}; info={}
    for k,p in enumerate(sorted(glob.glob(A+'g*.webp'))):
        a=np.array(Image.open(p).convert('RGBA')); a=fixhook(a,k) if k in CUT else a; h,w=a.shape[:2]; Al=a[...,3]; H=cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2HSV).astype(int); top=int(h*(.36 if k in DEEP else .24)); b=a.copy()
        if k not in BAD:
            wood=((H[...,0]>=4)&(H[...,0]<=20)&(H[...,1]>85)&(H[...,2]>50)&(Al>100)).astype(np.uint8); wood[top:]=0; wd=[(np.ptp(np.where(Al[y]>120)[0]) if (Al[y]>120).any() else 0) for y in range(top)]; fy=next((y for y in range(top) if wd[y]>w*.16),0); hook=np.zeros_like(wood); hook[:fy]=(Al[:fy]>0); m=cv2.morphologyEx(wood,cv2.MORPH_CLOSE,np.ones((9,9))); n,l,st,_=cv2.connectedComponentsWithStats(m); keep=np.zeros_like(m)
            for i in range(1,n):
                if st[i,4]>w*h*.0004 and (st[i,1]<fy+h*.10 or k in DEEP): keep|=(l==i).astype(np.uint8)
            keep=((cv2.dilate(keep,np.ones((5,5)))|hook)>0); al=np.where(keep,0,Al).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats((al>60).astype(np.uint8))
            for i in range(1,n):
                if st[i,4]<w*h*.002: al[l==i]=0
            b[...,3]=cv2.min(al,cv2.GaussianBlur(al,(3,3),0))
        s=min(1,620/h); sv(small(a,s),f'g{k:02d}.webp',84); sv(small(b,s*.8),f'f{k:02d}.webp',80); sv(small(a,.75),f'b{k:02d}.webp',86); info[k]=[round(w/h,4),int(k not in BAD)]
    json.dump(info,open('r/info.json','w'))
if 'p' in W:
    for n in ('bag-f','bag-b'): a=np.array(Image.open(n+'.png')); sv(small(a[150:730,120:500],.8),n+'.webp',88)
    a=np.array(Image.open('hanger.png')); ys,xs=np.where(a[...,3]>10); sv(small(a[ys.min():ys.max()+1,xs.min():xs.max()+1],.6),'hanger.webp',88); print('hanger',np.ptp(xs)/np.ptp(ys))
if 's' in W:
    # улицы: спокойный дорогой цвет, дальний план мягко уходит из резкости
    J=json.load(open('r/sc.json')) if os.path.exists('r/sc.json') else {}
    SRC={**{k:f'/home/claude/raw2/s/{k}.webp' for k in('hot','warm','cool','cold','frost')},**{os.path.basename(p)[:-5]:p for p in glob.glob('/home/claude/av/v4/x/*.webp')}}
    G=dict(hot=(.80,(1.03,1,.95),1.02),warm=(.9,(1.02,1,.97),1),cool=(.84,(1.02,1,.97),.98),cold=(.85,(1.02,1,.97),1.08),frost=(.52,(1.06,1,.93),1.16))
    for k,p in SRC.items():
        a=np.array(Image.open(p).convert('RGB')).astype(np.float32); h,w=a.shape[:2]; s,t,g=G.get(k,(.92,(1,1,1),1))
        if k=='hot': # справа зелень и асфальт уходили в кислотный тон
            hv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); gr=np.clip(1-abs(hv[...,0]-62)/38,0,1)*np.clip(hv[...,1]/120,0,1); gr=cv2.GaussianBlur(gr,(0,0),2)[...,None]; Lm=a.mean(2,keepdims=True); a=a*(1-gr*.55)+(Lm*np.array([1.02,1.03,.80])*.96)*gr*.55
        L=(a*[.3,.59,.11]).sum(2,keepdims=True); a=(L+(a-L)*s)*t*g; a=a.clip(0,255)
        if w<1500: a=cv2.resize(a,(1536,1024),interpolation=cv2.INTER_LANCZOS4)
        h,w=a.shape[:2]; hz={'hot':.585,'warm':.585,'cool':.585,'cold':.585,'frost':.585}.get(k,.56); y=np.arange(h)/h; far=np.clip((hz+.20-y)/.22,0,1)[:,None,None]; b1=cv2.GaussianBlur(a,(0,0),3.2); a=a*(1-far*.9)+b1*far*.9; a=a.clip(0,255).astype(np.uint8)
        sv(a,f's-{k}.webp',80); c=a[:,int(w*.5-h*.36):int(w*.5+h*.36)]; sv(c,f'q-{k}.webp',78); b=cv2.resize(cv2.GaussianBlur(a,(0,0),34),(96,64),interpolation=cv2.INTER_AREA); sv(b,f'z-{k}.webp',80); J[k]={'c':[int(v) for v in a[int(h*.1):int(h*.5)].reshape(-1,3).mean(0)],'g':[int(v) for v in a[int(h*.8):].reshape(-1,3).mean(0)]}
    json.dump(J,open('r/sc.json','w')); print(J)
