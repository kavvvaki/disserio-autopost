import cv2, numpy as np, potrace, colorsys, json, os
im=cv2.imread('/mnt/user-data/uploads/74ebfb9a-image.png')
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); H,S,V=[hsv[...,i].astype(int) for i in range(3)]
box=np.zeros(H.shape,bool); box[200:760,440:1140]=True
allm=((V>120)&(S>22)&box).astype(np.uint8)
# самый большой компонент = знак (шум от свечения тайла отбрасываем)
n,lab,st,_=cv2.connectedComponentsWithStats(allm); k=1+np.argmax(st[1:,4]); sil=(lab==k).astype(np.uint8)
sil=cv2.morphologyEx(sil,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); sil=(cv2.GaussianBlur(sil*255,(0,0),4)>127).astype(np.uint8)
org=((H<=35)|(H>165))&(S>70)&(V>110)&(sil>0)
vio=((H>130)&(H<=165))&(S>70)&(V>110)&(sil>0)
ov=(org|vio).astype(np.uint8)
yy,xx=np.mgrid[0:H.shape[0],0:H.shape[1]]
ov|=((xx>=687+np.clip(668-yy,0,None)*0.22)&(yy>=515)&(sil>0)).astype(np.uint8)
ov=cv2.morphologyEx(ov,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)); ov=cv2.dilate(ov,np.ones((5,5),np.uint8))
ys,xs=np.where(sil>0); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max(); print("bbox",x0,x1,y0,y1)
def trace(mask):
    bm=potrace.Bitmap(mask==0); pl=bm.trace(turdsize=30,alphamax=1.1,opticurve=True,opttolerance=0.3)
    d=""
    for c in pl:
        s=c.start_point; d+=f"M{s.x:.1f},{s.y:.1f}"
        for seg in c.segments:
            if seg.is_corner: d+=f"L{seg.c.x:.1f},{seg.c.y:.1f}L{seg.end_point.x:.1f},{seg.end_point.y:.1f}"
            else: d+=f"C{seg.c1.x:.1f},{seg.c1.y:.1f} {seg.c2.x:.1f},{seg.c2.y:.1f} {seg.end_point.x:.1f},{seg.end_point.y:.1f}"
        d+="Z"
    return d
json.dump({"sil":trace(sil),"ov":trace(ov),"bbox":[int(x0),int(x1),int(y0),int(y1)]},open("paths.json","w"))
print(len(trace(sil)),len(trace(ov)))
