import numpy as np,cv2,json,base64,glob,os
from PIL import Image
S='/home/claude/av/set/'; R='/home/claude/av/r/'; O='/home/claude/av/a/'
L=[np.load(S+n+'.npy') for n in('amb','sun','ind')]; out=[]
M=(L[0]>1e-5).astype(np.uint8); M=cv2.erode(M,np.ones((3,3)))
_,lb=cv2.distanceTransformWithLabels(1-M,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
for i,a in enumerate(L):
    a=np.sqrt(np.clip(np.nan_to_num(a).astype(np.float32)/1.6,0,1)); lut=np.zeros(lb.max()+1,np.float32); lut[lb[M>0]]=a[M>0]; a=lut[lb]
    if i==1: a=cv2.GaussianBlur(cv2.medianBlur(a,3),(0,0),.9)
    else:
        a=cv2.medianBlur(a,5)
        for q in (.10,.05,.035): a=cv2.bilateralFilter(a,17,q,7)
    out.append(a)
im=np.stack(out,2)[::-1]; im=(im*255+np.random.rand(*im.shape[:2],1)*.0+.5).clip(0,255).astype(np.uint8); Image.fromarray(im).save(O+'light.webp','WEBP',lossless=False,quality=94,method=6); print('light',im.shape,os.path.getsize(O+'light.webp')//1024,'KB',[round(float(x.mean()),3) for x in L],[round(float(np.percentile(x,99)),2) for x in L])
os.system(f'cp {S}room.json {O}'); J={}
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
for p in glob.glob(R+'*.png')+glob.glob(R+'s-*.webp'):
    k=os.path.basename(p).split('.')[0]; k=k.replace('-z','') if k[0]=='g' else k.replace('-',''); J[k]=b(p)
for p in sorted(glob.glob(O+'g*.webp')):
    q='/tmp/t.webp'; i=Image.open(p); i.thumbnail((380,460),Image.LANCZOS); i.save(q,quality=80,method=6,alpha_quality=80); J['t'+os.path.basename(p)[1:3]]=b(q)
F={'f':{},'t':{},'z':{}}
for k,v in J.items(): F['f' if k in('s00','z00') else 't' if k[0]=='t' else 'z'][k]=v
for n,d in F.items(): json.dump(d,open(O+n+'.json','w')); print(n,len(d),os.path.getsize(O+n+'.json')//1024,'KB')
