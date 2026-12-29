import re, sys, resource, time, types
sys.path.insert(0,'/home/claude/zhengpeng7/birefnet')
import torch, numpy as np
torch.set_num_threads(2)
import torchvision.ops as tvo, torchvision.ops.deform_conv as dcv
_d=dcv.deform_conv2d
def dd(input,offset,weight,bias=None,mask=None,**k): return _d(input.float(),offset.float(),weight.float(),None if bias is None else bias.float(),mask=None if mask is None else mask.float(),**k).to(input.dtype)
dcv.deform_conv2d=dd; tvo.deform_conv2d=dd; import torchvision; torchvision.ops.deform_conv2d=dd
from models.birefnet import BiRefNet
def load(path='/home/claude/w8/hrm.pth', dt=torch.float32):
    sd=torch.load(path,map_location='cpu',weights_only=True,mmap=True); sd={k.replace('module.','').replace('_orig_mod.',''):v for k,v in sd.items()}
    m=BiRefNet(bb_pretrained=False).to(dt)
    sd={re.sub(r'^squeeze_(\d)',r'squeeze_module.\1',k):v for k,v in sd.items()}; r=m.load_state_dict(sd,strict=False); print('miss',len(r.missing_keys),r.missing_keys[:4],'unexp',len(r.unexpected_keys),r.unexpected_keys[:12]); return m.eval().to(dt)
@torch.inference_mode()
def run(m,img,size,dt=torch.float32): # img uint8 HWC; size (w,h)
    import cv2
    x=cv2.resize(img,size,interpolation=cv2.INTER_AREA if size[0]<img.shape[1] else cv2.INTER_LINEAR).astype(np.float32)/255; x=(x-np.float32([.485,.456,.406]))/np.float32([.229,.224,.225]); o=m(torch.from_numpy(x.transpose(2,0,1)[None]).to(dt))[-1].sigmoid().float()[0,0].numpy(); return cv2.resize(o,(img.shape[1],img.shape[0]),interpolation=cv2.INTER_LINEAR)
if __name__=='__main__':
    import json; from PIL import Image, ImageOps
    L=json.load(open('/tmp/L.json')); I=np.asarray(ImageOps.exif_transpose(Image.open(L[115])).convert('RGB')); dt=torch.bfloat16 if sys.argv[2]=='b' else torch.float32; m=load(dt=dt); w=int(sys.argv[1]); t=time.time(); a=run(m,I,(w,w),dt); print(w,time.time()-t,'s',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1e6,'GB'); Image.fromarray((a*255).astype(np.uint8)).save('/tmp/a%d.png'%w)
