"""Фото владельца → файлы сайта. Фон уже прозрачный: обрезка, чистка каймы, рельеф. Порядок как у владельца."""
import json,sys,numpy as np,cv2,onnxruntime as ort,os
from PIL import Image
D='/home/claude/got/'; Q=json.load(open('/home/claude/got.json')); O='/home/claude/av/a/'; R='/home/claude/av/r/'; os.makedirs(R,exist_ok=True)
s=ort.InferenceSession('midas.onnx',providers=['CPUExecutionProvider']); IN=s.get_inputs()[0]
def clean(a):
    A=a[...,3]; solid=cv2.erode((A>250).astype(np.uint8),np.ones((5,5))); _,lb=cv2.distanceTransformWithLabels(1-solid,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); lut=np.zeros((lb.max()+1,3),np.uint8); lut[lb[solid>0]]=a[...,:3][solid>0]; N=cv2.blur(lut[lb],(3,3)); k=np.clip((252-A.astype(np.float32))/90,0,1)[...,None]
    # светлая кайма: край светлее того, что внутри
    e=cv2.dilate((A<250).astype(np.uint8),np.ones((5,5)))[...,None]; lum=lambda c:c.astype(np.float32).mean(2,keepdims=True); hot=np.clip((lum(a[...,:3])-lum(N)-10)/40,0,1)*e; k=np.maximum(k,hot*.85); a[...,:3]=(a[...,:3]*(1-k)+N*k).astype(np.uint8); a[...,3]=np.clip((A.astype(np.float32)-10)*255/238,0,255).astype(np.uint8); return a
def depth(a):
    h,w=a.shape[:2]; m=a[...,3:]/255.; im=a[...,:3]*m+190*(1-m); S=h; c=np.full((S,S,3),190,np.float32); x=(S-w)//2; c[:,x:x+w]=im; x_=cv2.resize(c,(384,384),interpolation=cv2.INTER_AREA)/255; x_=((x_-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32); d=s.run(None,{IN.name:x_})[0].squeeze(); d=cv2.resize(d,(S,S),interpolation=cv2.INTER_CUBIC)[:,x:x+w]; M=a[...,3]>200
    # убрать общий наклон (ноги ближе к камере) и оставить объём тела
    yy=np.arange(h); row=np.array([np.median(d[y][M[y]]) if M[y].sum()>20 else np.nan for y in range(h)]); ok=~np.isnan(row); row=np.interp(yy,yy[ok],row[ok]); row=cv2.GaussianBlur(row[:,None].astype(np.float32),(1,0),0,sigmaX=1,sigmaY=h*.05,borderType=cv2.BORDER_REPLICATE) if False else np.convolve(np.pad(row,(h//8,h//8),mode='edge'),np.ones(h//4)/(h//4),'same')[h//8:h//8+h][:,None]; d=d-row; sd=d[M].std()+1e-6; d=np.clip(d/sd/5+.5,0,1)
    r=np.sqrt(np.clip(cv2.distanceTransform(M.astype(np.uint8),cv2.DIST_L2,5)/(h*.045),0,1)); d=np.where(M,d*.7+.3*r,0); inp=cv2.inpaint((d*255).astype(np.uint8),(~M).astype(np.uint8),3,cv2.INPAINT_TELEA) if False else (d*255).astype(np.uint8); return inp,M
def fillout(d,M,size):
    # за контуром рельеф продолжается, чтобы сетка не рвалась на краю
    d=cv2.resize(d,size,interpolation=cv2.INTER_AREA); m=(cv2.resize(M.astype(np.uint8)*255,size,interpolation=cv2.INTER_AREA)>200).astype(np.uint8); m=cv2.erode(m,np.ones((2,2))); _,lb=cv2.distanceTransformWithLabels(1-m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); lut=np.zeros(lb.max()+1,np.uint8); lut[lb[m>0]]=d[m>0]; return cv2.GaussianBlur(lut[lb],(0,0),1.1)
def save(a,p,q=90): Image.fromarray(a).save(p,'WEBP',quality=q,method=6,alpha_quality=96)
kind=sys.argv[1]; info=json.load(open(R+'info.json')) if os.path.exists(R+'info.json') else {}
if kind=='looks':
    L=[q for i,q in enumerate(Q) if i<51 and q[0]!='C' and i!=22]
    for n,(t,f) in enumerate(L):
        a=np.array(Image.open(D+f)); al=a[...,3]>40; ys=np.where(al.sum(1)>3)[0]; xs=np.where(al.sum(0)>3)[0]; y0,y1=ys[0],ys[-1]+1; k=1500/(y1-y0); band=al[int(y0+.12*(y1-y0)):int(y0+.5*(y1-y0))].sum(0); cx=(np.cumsum(band)<band.sum()/2).sum(); W,H=1080,1600
        x0=int(cx-540/k); M=np.float32([[k,0,-x0*k],[0,k,60-y0*k]]); a=clean(a); pm=a.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; b=cv2.warpAffine(pm,M,(W,H),flags=cv2.INTER_CUBIC if abs(k-1)>1e-3 else cv2.INTER_LINEAR); al=np.clip(b[...,3:],0,255); b=np.dstack([np.clip(b[...,:3]/np.maximum(al/255,.004),0,255),al]).astype(np.uint8); clip=(xs[0]<x0 or xs[-1]>x0+W/k); d,m=depth(b); Image.fromarray(fillout(d,m,(108,160))).save(f'{R}z-{n:02d}.png'); save(b,f'{O}l-{n:02d}.webp'); Image.fromarray(b).resize((270,400),Image.LANCZOS).save(f'{R}s-{n:02d}.webp',quality=78,method=6,alpha_quality=80); print(n,f[-9:],'CLIP' if clip else '',flush=True)
else:
    L=[q for i,q in enumerate(Q) if q[0]=='C' or i>50]
    for n,(t,f) in enumerate(L):
        a=np.array(Image.open(D+f)); idx=Q.index([t,f])
        if idx==81:
            c=a[...,:3].astype(int); low=((c.max(2)-c.min(2))<34)&(a[...,3]>0); ext=(a[...,3]<8)|low; q,l=cv2.connectedComponents(ext.astype(np.uint8)); a[...,3][l==l[0,0]]=0; a[...,3]=cv2.erode(a[...,3],np.ones((3,3)))
        if idx==75:
            c=a[...,:3].astype(int); lo=np.zeros(a.shape[:2],bool); lo[int(.80*a.shape[0]):]=1; xx=np.arange(a.shape[1])[None]; side=(xx<830)|(xx>1880); dull=(c.max(2)-c.min(2)<40)&(c.max(2)<120); 
        a=clean(a); al=a[...,3]>40; ys=np.where(al.sum(1)>2)[0]; xs=np.where(al.sum(0)>2)[0]; a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; k=min(1,1360/a.shape[0],1300/a.shape[1]); pm=a.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; pm=cv2.resize(pm,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else pm; a=np.dstack([np.clip(pm[...,:3]/np.maximum(pm[...,3:]/255,.004),0,255),pm[...,3:]]).astype(np.uint8); a=cv2.copyMakeBorder(a,4,4,4,4,cv2.BORDER_CONSTANT); h,w=a.shape[:2]
        A=a[...,3]/255.; sm=(cv2.resize(A,(96,144))>.5).astype(np.uint8); d=np.sqrt(np.clip(cv2.distanceTransform(cv2.copyMakeBorder(sm,1,1,1,1,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[1:-1,1:-1]/13,0,1)); Lm=cv2.resize(cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2GRAY).astype(np.float32),(96,144),interpolation=cv2.INTER_AREA); hp=cv2.GaussianBlur(Lm,(0,0),1.4)-cv2.GaussianBlur(Lm,(0,0),7); z=cv2.GaussianBlur(np.clip(d*.8+hp/255*.35*d,0,1).astype(np.float32),(0,0),1.6); Image.fromarray((z*255).astype(np.uint8)).save(f'{R}g{n:02d}-z.png'); save(a,f'{O}g{n:02d}.webp',88); info[f'g{n:02d}']=round(w/h,4); print(n,idx,w,h,flush=True)
    json.dump(info,open(R+'info.json','w'))
