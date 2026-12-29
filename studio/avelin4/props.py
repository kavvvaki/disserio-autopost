"""Бумажный пакет (задняя и передняя части отдельно) и пустые плечики. Cycles, прозрачный фон."""
import bpy, bmesh, math, numpy as np
from mathutils import Vector, noise
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context; S=C.scene
def mat(n,c,r=.6,m=0,tr=0):
    M=bpy.data.materials.new(n); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    return M
paper=mat('p',(.86,.835,.79),.62); inner=mat('i',(.62,.59,.54),.8); rope=mat('r',(.018,.016,.015),.7); ink=mat('k',(.012,.011,.01),.5); wood=mat('w',(.40,.235,.12),.38); metal=mat('m',(.78,.76,.72),.22,1)
nt=wood.node_tree; w=nt.nodes.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value=1.1; w.inputs['Distortion'].default_value=7; w.inputs['Detail'].default_value=5; w.inputs['Detail Scale'].default_value=2.2; mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,9,9); tc=nt.nodes.new('ShaderNodeTexCoord'); rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color=(.36,.19,.085,1); rp.color_ramp.elements[1].color=(.52,.32,.165,1); L=nt.links.new; L(tc.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],w.inputs[0]); L(w.outputs[0],rp.inputs[0]); L(rp.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
W,D,H=.36,.15,.44
def sheet(name,f,m,nx=60,ny=70,th=.0012):
    bm=bmesh.new(); vs=[[bm.verts.new(f(i/nx,j/ny)) for i in range(nx+1)] for j in range(ny+1)]
    for j in range(ny):
        for i in range(nx): bm.faces.new((vs[j][i],vs[j][i+1],vs[j+1][i+1],vs[j+1][i]))
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); C.collection.objects.link(o); me.materials.append(m); [setattr(p,'use_smooth',True) for p in me.polygons]; q=o.modifiers.new('s','SOLIDIFY'); q.thickness=th; return o
def cr(x,y,s): return .0014*noise.noise(Vector((x*6+s,y*5,s)))+.0008*noise.noise(Vector((x*17,y*15+s,s*2)))
bul=lambda u,v:.012*math.sin(math.pi*u)*math.sin(math.pi*min(1,v*1.1))
front=sheet('front',lambda u,v:((u-.5)*W,-D/2-bul(u,v)-cr(u,v,1),v*H),paper); back=sheet('back',lambda u,v:((u-.5)*W,D/2+bul(u,v)+cr(u,v,2),v*H),inner)
gus=lambda v:.034*max(0,(v-.25)/.75)**1.2
def side(sg): return lambda u,v:(sg*(W/2-gus(v)*(1-abs(u-.5)*2)+cr(u,v,3+sg)),(u-.5)*D,v*H)
sr=sheet('sr',side(1),paper,30); sl=sheet('sl',side(-1),paper,30); bot=sheet('bot',lambda u,v:((u-.5)*W,(v-.5)*D,.004),inner,4,4)
def rp_(name,y,part,lean):
    P=[(-.075,H-.03),(-.078,H+.035),(-.055,H+.105),(0,H+.135),(.055,H+.105),(.078,H+.035),(.075,H-.03)]; cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0042; cu.bevel_resolution=6; s=cu.splines.new('NURBS'); s.points.add(len(P)-1); s.use_endpoint_u=True; s.order_u=4
    for p,(x,z) in zip(s.points,P): p.co=(x+lean*(z-H),y+(-.004 if y<0 else .004)+ (z-H)*(-.12 if y<0 else .10),z,1)
    o=bpy.data.objects.new(name,cu); C.collection.objects.link(o); cu.materials.append(rope); K=[o]
    for x in (-.075,.075): bpy.ops.mesh.primitive_uv_sphere_add(radius=.0075,location=(x,y-.004 if y<0 else y+.004,H-.032)); e=C.object; e.scale.y=.5; e.data.materials.append(rope); K.append(e)
    return K
hf=rp_('hf',-D/2,0,.1); hb=rp_('hb',D/2,0,-.12)
fo=bpy.data.fonts.load('/home/claude/av/v4/oran.ttf'); t=bpy.data.curves.new('t','FONT'); t.font=fo; t.body='Avelin'; t.size=.092; t.align_x='CENTER'; to=bpy.data.objects.new('t',t); C.collection.objects.link(to); to.rotation_euler=(math.pi/2,0,0); to.location=(0,-D/2-.02,.185); t.materials.append(ink); C.view_layer.update()
q=to.modifiers.new('w','SHRINKWRAP'); q.target=front; q.wrap_method='PROJECT'; q.use_project_y=True; q.use_positive_direction=True; q.use_negative_direction=True; q.offset=.0004; q.use_project_x=False; q.use_project_z=False
bpy.context.view_layer.objects.active=to; to.select_set(True); bpy.ops.object.convert(target='MESH'); to=C.object
hang=[]
# плечики: выгнутая деревянная дуга и крючок
bm=bmesh.new(); N=80; ring=[]
for i in range(N+1):
    u=i/N*2-1; a=abs(u); x=u*.215; z=-.062*a**1.55; y=.022*a*a; h=.030*(1-.55*a**1.3)+.004; d=.0085*(1-.35*a); r=[]
    if a>.985: h*=.75; d*=.75
    for k in range(20): an=2*math.pi*k/20; ca,sa=math.cos(an),math.sin(an); r.append(bm.verts.new((x,y+d*math.copysign(abs(ca)**.75,ca),z+h/2*math.copysign(abs(sa)**.75,sa)+(.010*(1-min(1,a/.14))**2))))
    ring.append(r)
for i in range(N):
    for k in range(20): bm.faces.new((ring[i][k],ring[i][(k+1)%20],ring[i+1][(k+1)%20],ring[i+1][k]))
bm.faces.new(ring[0]); bm.faces.new(ring[-1][::-1]); me=bpy.data.meshes.new('h'); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); ho=bpy.data.objects.new('h',me); C.collection.objects.link(ho); me.materials.append(wood); [setattr(p,'use_smooth',True) for p in me.polygons]; hang.append(ho)
cu=bpy.data.curves.new('hk','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.0021; cu.bevel_resolution=6; pts=[(0,.012),(0,.060)]+[(.021*math.cos(a)+.0,.0845+.0215*math.sin(a)) for a in np.linspace(-math.pi*.5,math.pi*.98,26)]; s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
for p,(x,z) in zip(s.points,pts): p.co=(x,0,z,1)
hk=bpy.data.objects.new('hk',cu); C.collection.objects.link(hk); cu.materials.append(metal); hang.append(hk)
# свет: большое окно слева, как на снимках
def area(p,to_,sx,sy,e,c=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c; o=bpy.data.objects.new('a',l); C.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(p)-Vector(to_)).to_track_quat('Z','Y').to_euler()
area((-1.6,-1.7,1.5),(0,0,.25),1.1,1.1,46,(1,.97,.92)); area((1.8,-1.4,.8),(0,0,.25),1.6,1.6,7,(.92,.96,1)); area((0,.6,2),(0,0,.2),1.5,1,10)
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.35
S.render.engine='CYCLES'; S.cycles.samples=160; S.cycles.use_denoising=False; S.render.film_transparent=True; S.view_settings.view_transform='Standard'
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.collection.objects.link(co); S.camera=co; cam.lens=85
def look(p,t): co.location=p; co.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler()
bagF=[front,sr,to]+hf; bagB=[back,sl,bot]+hb; root=bpy.data.objects.new('root',None); C.collection.objects.link(root)
for o in bagF+bagB: o.parent=root
root.rotation_euler=(0,0,math.radians(-24))
allo=bagF+bagB+hang
def shot(name,show,hold,w,h):
    for o in allo: o.hide_render=not(o in show or o in hold); o.is_holdout=o in hold
    S.render.resolution_x=w; S.render.resolution_y=h; S.render.filepath=name; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
look((.0,-2.35,.72),(0,0,.285)); shot('/home/claude/av/v4/bag-f.png',bagF,[],620,860); shot('/home/claude/av/v4/bag-b.png',bagB,[],620,860)
look((0,-1.9,.03),(0,0,.022)); cam.lens=130; shot('/home/claude/av/v4/hanger.png',hang,[],900,420)
