import sys,torch,numpy as np,cv2,time,glob,os
from spandrel import ModelLoader
torch.set_num_threads(4); N=ModelLoader().load_from_file('/tmp/x2.pth').model.eval()
@torch.inference_mode()
def up(I,t=256,p=12):
    h,w=I.shape[:2]; O=np.zeros((h*2,w*2,3),np.float32); X=cv2.copyMakeBorder(I,p,p,p,p,cv2.BORDER_REFLECT)
    for y in range(0,h,t):
        for x in range(0,w,t):
            a=X[y:y+t+2*p,x:x+t+2*p]; H,W=a.shape[:2]; a=np.pad(a,((0,H%2),(0,W%2),(0,0)),mode='edge')
            r=N(torch.from_numpy(a[...,::-1].transpose(2,0,1).copy()[None].astype(np.float32)/255))
            r=r.float()[0].clamp(0,1).numpy().transpose(1,2,0)[...,::-1]; hh,ww=min(t,h-y),min(t,w-x); O[y*2:(y+hh)*2,x*2:(x+ww)*2]=r[p*2:(p+hh)*2,p*2:(p+ww)*2]
    return O*255
D="studio/photo/"; os.makedirs(D+"up",exist_ok=True); F=sorted(glob.glob(D+"in/*.webp"))[int(sys.argv[1])::int(sys.argv[2])]
for f in F:
    o=D+"up/"+os.path.basename(f)
    if os.path.exists(o): continue
    I=cv2.imread(f); t=time.time(); U=up(I); L=cv2.resize(I,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4).astype(np.float32); g=np.random.RandomState(1).normal(0,2.2,U.shape[:2])[...,None]; cv2.imwrite(o,np.clip(U*.72+L*.28+g,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93]); print(f,round(time.time()-t),flush=True)
