"""Картинки владельца → слои сайта: студия с жюри как есть; кот и пёс вырезаются с голубого фона с мягким краем шерсти."""
import numpy as np, sys, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'; O=sys.argv[1]; os.makedirs(O,exist_ok=True)
def key(f,o,W):
    I=np.asarray(Image.open(U+f).convert('RGB')).astype(np.float32)/255; h,w,_=I.shape; yy,xx=np.mgrid[0:h,0:w]; yy=yy/h; xx=xx/w
    edge=np.zeros((h,w),bool); edge[:60]=edge[:,:50]=edge[:,-50:]=1; m0=np.median(I[edge],0); edge&=np.abs(I-m0).sum(2)<.12
    A=np.stack([np.ones_like(xx),xx,yy,xx*yy,yy*yy],-1); B=np.stack([A@np.linalg.lstsq(A[edge],I[edge][:,c],rcond=None)[0] for c in range(3)],-1)
    k=np.clip((I*B).sum(2)/(B*B).sum(2),np.where(yy>.9,.74,.88),1.03); d=np.sqrt(((I-k[...,None]*B)**2).sum(2)); d=np.where(k<.97,d+np.clip(.97-k,0,1)*(.0 if False else .0),d)
    # фоном считается только то, что связано с краем картинки или само большое ровное пятно
    near=d<.10; lab,n=nd.label(near); size=nd.sum(near,lab,range(n+1)); keep=np.zeros(n+1,bool); keep[np.unique(np.r_[lab[0],lab[:,0],lab[:,-1],lab[-1]])]=1; keep|=(size>900); keep[0]=0
    # внутри зверя голубого нет, кроме куртки кота: она темнее и до порога не доходит
    bg=keep[lab]; reach=nd.binary_dilation(bg,iterations=26); a=np.clip((d-.045)/.26,0,1); a=np.where(reach,a,1); a=np.where(bg&(d<.05),0,a); a=np.where(nd.binary_erosion(~bg,iterations=30),1,a)
    F=np.clip((I-(1-a[...,None])*k[...,None]*B)/np.maximum(a[...,None],.08),0,1); ex=np.clip(np.minimum(F[...,2],F[...,1])-F[...,0]-.02,0,1)*((a<.98)&reach); F[...,2]-=ex*.9; F[...,1]-=ex*.6
    solid=a>.9; idx=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True); G=F[tuple(idx)]; t=np.clip(a/.5,0,1)[...,None]; F=F*t+G*(1-t)
    im=Image.fromarray((np.dstack([F,a])*255+.5).astype(np.uint8),'RGBA'); im.save(o+'-test.png'); im=im.resize((W,round(h*W/w)),Image.LANCZOS); im.save(f'{O}/{o}.webp',quality=86,method=6,alpha_quality=90,exact=False)
key('69c6ad99-image.png','dog',1240); key('393d2ba9-image.png','cat',1229)
S=Image.open(U+'dff52b61-image.png').convert('RGB'); S.resize((2400,1351),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,45,2)).save(f'{O}/studio.webp',quality=80,method=6); S.resize((1254,706),Image.LANCZOS).filter(ImageFilter.GaussianBlur(9)).save(f'{O}/studio-soft.webp',quality=70,method=6)
for n,(x,y,s) in dict(redpanda=(40,395,300),owl=(390,398,290),panda=(695,368,290),goose=(1062,365,215),hog=(1345,415,290)).items(): S.crop((x,y,x+s,y+s)).resize((160,160),Image.LANCZOS).save(f'{O}/{n}.webp',quality=86)
for n in ('dog','cat'):
    c=Image.open(n+'-test.png'); b=Image.new('RGBA',c.size,(168,214,240,255)); b.alpha_composite(c); (b.crop((225,5,845,460) if n=='dog' else (300,0,790,460))).resize((216,160),Image.LANCZOS).crop((28,0,188,160)).convert('RGB').save(f'{O}/{n}-face.webp',quality=86)
print({f:os.path.getsize(O+'/'+f)//1024 for f in os.listdir(O)})
