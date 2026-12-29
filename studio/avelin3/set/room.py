"""Зал: арка, круглый подиум, ниша с вешалкой, портьера, свет из окна. Свет запекается в три слоя: общий, прямой солнечный, отражённый солнечный."""
import bpy, math, sys, json, base64, numpy as np
from mathutils import Vector
SP=int(sys.argv[-2]); RES=int(sys.argv[-1]); pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context
V=lambda x,y,z:(x,-z,y)
m0=bpy.data.materials.new('w'); m0.use_nodes=True; b=m0.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.78,.78,.78,1); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=0
P=[]
def add(name,vs,fs,kind,scale=1.,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([V(*v) for v in vs],[],fs); me.update(); o=bpy.data.objects.new(name,me); C.collection.objects.link(o); me.materials.append(m0); me.validate()
    a=me.attributes.new('kind','FLOAT','POINT'); [setattr(a.data[i],'value',kind) for i in range(len(vs))]; o['s']=scale
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); 
    if kind==9 or name in('floor','back','drape'):
        for f in bm.faces:
            f.normal_update(); c=f.calc_center_median(); t=Vector(V(0,4,9))-c
            if f.normal.dot(t)<0: f.normal_flip()
    bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth=smooth
    P.append(o); return o
def bevel(o,w,seg=4,ang=40):
    q=o.modifiers.new('b','BEVEL'); q.width=w; q.segments=seg; q.limit_method='ANGLE'; q.angle_limit=math.radians(ang); q.harden_normals=False; C.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='b'); o.select_set(False); return o
def extr(name,poly,z0,z1,kind,scale=1.,bv=.02):
    n=len(poly); vs=[(x,y,z1) for x,y in poly]+[(x,y,z0) for x,y in poly]; fs=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]; return bevel(add(name,vs,fs,kind,scale),bv)
def lathe(name,prof,kind,scale=1.,n=120,cx=0,cz=0):
    vs=[];fs=[]
    for r,y in prof:
        for i in range(n): a=2*pi*i/n; vs.append((cx+r*math.cos(a),y,cz+r*math.sin(a)))
    for k in range(len(prof)-1):
        for i in range(n): j=(i+1)%n; fs.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    fs.append(tuple(range((len(prof)-1)*n,len(prof)*n))); return add(name,vs,fs,kind,scale)
# пол, плавно переходящий в заднюю стену
prof=[(5.5,0)]+[(-2.0-.6*math.sin(a),.6-.6*math.cos(a)) for a in np.linspace(0,pi/2,14)]+[(-2.6,5.2)]; xs=np.linspace(-5.5,9.5,16)
add('floor',[(x,y,z) for z,y in prof[:2] for x in xs],[(i,i+1,i+17,i+16) for i in range(15)],1,1.25)
bk=[p for p in prof[1:]]
def strip(name,X,sc): n=len(X); add(name,[(x,y,z) for z,y in bk for x in X],[(k*n+i,k*n+i+1,k*n+i+n+1,k*n+i+n) for k in range(len(bk)-1) for i in range(n-1)],0,sc)
strip('back',list(np.linspace(-5.5,-1.6,5)),.3); strip('back',list(np.linspace(-1.6,2.,6)),1.9); strip('back',list(np.linspace(2.,9.5,8)),.2)
# стена с аркой
hw,top=.80,2.62; arc=[(hw*math.cos(a),top-hw+hw*math.sin(a)) for a in np.linspace(0,pi,48)]
extr('arch',[(-5.5,0),(-hw,0)]+arc[::-1]+[(hw,0),(2.05,0),(2.05,5.2),(-5.5,5.2)],-1.62,-1.22,0,1.15,.025)
# подиум: две ступени со скруглённой кромкой
def disc(R,y0,y1,r=.022): return [(R,y0),(R,y1-r)]+[(R-r+r*math.cos(a),y1-r+r*math.sin(a)) for a in np.linspace(0,pi/2,7)][1:]+[(R*.5,y1)]
lathe('step1',disc(1.18,0,.09),1,1.5); lathe('step2',disc(.80,.09,.20),1,2.)
# ниша с вешалкой: боковины, верх, полка-скамья
extr('fin1',[(2.05,0),(2.23,0),(2.23,5.2),(2.05,5.2)],-1.8,.42,0,.9); extr('fin2',[(6.77,0),(6.95,0),(6.95,5.2),(6.77,5.2)],-1.8,.42,0,.9)
extr('lintel',[(2.23,2.46),(6.77,2.46),(6.77,5.2),(2.23,5.2)],-1.8,.36,0,.8); extr('nback',[(2.23,0),(6.77,0),(6.77,2.46),(2.23,2.46)],-1.4,-1.25,0,2.1); extr('bench',[(2.23,.0),(6.77,.0),(6.77,.16),(2.23,.16)],-1.25,-.62,1,1.)
extr('wall3',[(6.95,0),(9.5,0),(9.5,5.2),(6.95,5.2)],-1.62,-1.22,0,.4)
# портьера
nx,ny=260,24; vs=[]
for j in range(ny+1):
    t=j/ny; y=.015+5.1*t
    for i in range(nx+1):
        u=i/nx; g=1-.10*math.sin(pi*min(1,t*1.6)); x=-3.55+1.75*u*g+.0; ph=u*2*pi*11; amp=.085+.03*math.sin(u*23)+.02*(1-t); z=-.93+amp*math.sin(ph+.35*math.sin(ph)+.5*math.sin(t*3+u*9))+.03*math.sin(u*40+t*4); vs.append((x+.022*math.cos(ph),y,z))
add('drape',vs,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],2,1.3)
# тумба и шар у стены справа от арки
lathe('plinth',disc(.24,0,.86,.015),0,1.1,72,1.48,-.62); lathe('ball',[(.17*math.sin(a),1.03-.17*math.cos(a)) for a in np.linspace(.25,pi-.02,30)],0,1.2,64,1.48,-.62)
# штанга
def rod(name,a,b,r,kind=3,n=20):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); vs=[tuple(p+u*r*math.cos(2*pi*i/n)+w*r*math.sin(2*pi*i/n)) for p in [a+(b-a)*k/24 for k in range(25)] for i in range(n)]; add(name,vs,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(24) for i in range(n)],kind,1.)
rod('rail',(2.2,2.06,0),(6.8,2.06,0),.0135)
for x in (2.24,6.76):
    prof=[(.045,0),(.045,.008),(.02,.014)]; s=1 if x<4 else -1; n=32; vs=[(x+s*h-.0,2.06+r*math.cos(2*pi*i/n),r*math.sin(2*pi*i/n)) for r,h in prof for i in range(n)]; add('cup',vs,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(2) for i in range(n)]+[tuple(range(2*n,3*n))],3,1.)
# окно, через которое светит солнце
L=Vector((-.44,.40,.80)).normalized(); up=Vector((0,1,0)); rt=up.cross(L).normalized(); uu=L.cross(rt)
def gobo(cx,cy,W,H,nx,ny,bar):
    o=Vector((cx,cy,0))+L*9; q=[]
    x0,x1,y0,y1=-W/2,W/2,-H/2,H/2; F=14; q+=[(-F,-F,x0,F),(x1,-F,F,F),(x0,-F,x1,y0),(x0,y1,x1,F)]
    return o,q,[(x0+(x1-x0)*i/nx-bar/2,y0,x0+(x1-x0)*i/nx+bar/2,y1) for i in range(1,nx)]+[(x0,y0+(y1-y0)*i/ny-bar/2,x1,y0+(y1-y0)*i/ny+bar/2) for i in range(1,ny)]
G=[]
def quads(o,Q):
    for a,b_,c,d in Q:
        vs=[o+rt*x+uu*y for x,y in ((a,b_),(c,b_),(c,d),(a,d))]; me=bpy.data.meshes.new('g'); me.from_pydata([V(*v) for v in vs],[],[(0,1,2,3)]); g=bpy.data.objects.new('g',me); C.collection.objects.link(g); g.visible_camera=False; g.visible_diffuse=False; g.visible_glossy=False; me.materials.append(m0); G.append(g)
# два окна: у подиума и у вешалки
cen=Vector((.25,1.25,0)); W1,H1=2.9,3.5; cen2=Vector((4.55,1.2,0)); W2,H2=3.3,3.3; o=L*9
p1=((cen).dot(rt),(cen).dot(uu)); p2=((cen2).dot(rt),(cen2).dot(uu)); F=16
a0,a1=p1[0]-W1/2,p1[0]+W1/2; b0,b1=p2[0]-W2/2,p2[0]+W2/2
quads(o,[(-F,-F,a0,F),(a1,-F,b0,F),(b1,-F,F,F),(a0,-F,a1,p1[1]-H1/2),(a0,p1[1]+H1/2,a1,F),(b0,-F,b1,p2[1]-H2/2),(b0,p2[1]+H2/2,b1,F)])
for (x0,x1,y0,y1) in ((a0,a1,p1[1]-H1/2,p1[1]+H1/2),(b0,b1,p2[1]-H2/2,p2[1]+H2/2)):
    for k in (1,2): x=x0+(x1-x0)*k/3; quads(o,[(x-.045,y0,x+.045,y1)])
    for k in (1,2): y=y0+(y1-y0)*k/3; quads(o,[(x0,y-.045,x1,y+.045)])
sun=bpy.data.lights.new('sun','SUN'); sun.energy=pi; sun.angle=math.radians(.55); so=bpy.data.objects.new('sun',sun); C.collection.objects.link(so); so.rotation_euler=Vector(V(*L)).to_track_quat('Z','Y').to_euler()
def area(pos,to,sx,sy,e):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; q=bpy.data.objects.new('a',l); C.collection.objects.link(q); q.location=V(*pos); q.rotation_euler=(Vector(V(*pos))-Vector(V(*to))).to_track_quat('Z','Y').to_euler(); return q
A=[area((-4.5,4.2,5),(0,1,-1),4,4,200),area((1.5,5,4),(2.5,.6,-1),7,3,80),area((0,2.9,-2.1),(0,1.2,-2.5),1.6,.3,26),area((4.5,2.43,-.95),(4.5,.4,-1.1),4.3,.06,34)]
w=bpy.data.worlds.new('w'); C.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
bpy.ops.object.select_all(action='DESELECT')
# развёртка: важным поверхностям больше точек
for o_ in P:
    o_.select_set(True); C.view_layer.objects.active=o_; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); (bpy.ops.uv.smart_project if o_.name!='drape' else (lambda **k:None))(angle_limit=math.radians(66),island_margin=0,scale_to_bounds=False,correct_aspect=True); o_.name!='drape' and bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    me=o_.data
    if o_.name=='drape':
        if not me.uv_layers: me.uv_layers.new(name='UVMap')
        for l in me.loops: v=l.vertex_index; me.uv_layers.active.data[l.index].uv=((v%(nx+1))/nx*4.2,(v//(nx+1))/ny*5.1)
    uv=me.uv_layers.active.data; ar=sum(p.area for p in me.polygons); u=np.array([l.uv for l in uv]); ua=0
    for p in me.polygons: q=u[list(p.loop_indices)]; ua+=abs(np.sum(q[:,0]*np.roll(q[:,1],-1)-np.roll(q[:,0],-1)*q[:,1]))/2
    k=math.sqrt(ar/ua)*o_['s']*.03; [setattr(l,'uv',l.uv*k) for l in uv]; o_.select_set(False)
for o_ in P: o_.select_set(True)
C.view_layer.objects.active=P[0]; bpy.ops.object.join(); R=P[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0025,rotate=True,shape_method='CONCAVE'); bpy.ops.object.mode_set(mode='OBJECT')
q=R.modifiers.new('n','WEIGHTED_NORMAL'); q.keep_sharp=True
sc=C.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SP; sc.cycles.use_denoising=False; sc.cycles.max_bounces=6; sc.cycles.diffuse_bounces=5; sc.render.bake.margin=8
im=bpy.data.images.new('b',RES,RES,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'; nt=m0.node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=im; nt.nodes.active=n
def bake(name,filt,sun_,amb,sp):
    so.hide_render=not sun_; [setattr(a,'hide_render',not amb) for a in A]; w.node_tree.nodes['Background'].inputs[1].default_value=.34 if amb else 0; sc.cycles.samples=sp; bpy.ops.object.bake(type='DIFFUSE',pass_filter=filt,margin=8,use_clear=True); a=np.empty(RES*RES*4,np.float32); im.pixels.foreach_get(a); np.save(name,a.reshape(RES,RES,4)[...,0]); print('BAKED',name,flush=True)
bake('amb.npy',{'DIRECT','INDIRECT'},False,True,SP); bake('sun.npy',{'DIRECT'},True,False,64); bake('ind.npy',{'INDIRECT'},True,False,SP)
# геометрия для сайта
dg=C.evaluated_depsgraph_get(); e=R.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); uv=me.uv_layers.active.data; kd=me.attributes['kind'].data; cn=me.corner_normals; key={}; pos=[];nor=[];uvs=[];kin=[];idx=[]
for t in me.loop_triangles:
    for li in t.loops:
        v=me.loops[li].vertex_index; c=me.vertices[v].co; nn=cn[li].vector; u=uv[li].uv; k=(v,round(nn.x,2),round(nn.y,2),round(nn.z,2),round(u.x,4),round(u.y,4))
        if k not in key: key[k]=len(pos); pos.append((c.x,c.z,-c.y)); nor.append((nn.x,nn.z,-nn.y)); uvs.append((u.x,u.y)); kin.append(kd[v].value)
        idx.append(key[k])
f=lambda a,t:base64.b64encode(np.array(a,dtype=t).tobytes()).decode()
nq=(np.array(nor)*127).round().astype(np.int8); json.dump(dict(p=f(pos,'<f4'),n=f(nq,'i1'),u=f((np.array(uvs)*65535).round(),'<u2'),k=f(kin,'u1'),i=f(idx,'<u4' if len(pos)>65535 else '<u2'),big=len(pos)>65535),open('room.json','w')); print(len(pos),len(idx)//3)
