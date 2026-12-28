"""Инструменты моделирования: точёные тела, скруглённые корпуса, жгуты, насечка. Единица — дециметр."""
import bpy, bmesh, math, numpy as np
from mathutils import Vector, Matrix
pi = math.pi; MAT = {}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MAT.clear()
COL = dict(alu=(.80,.81,.82,1,.28), steel=(.72,.73,.75,1,.16), black=(.025,.025,.028,0,.45), gloss=(.012,.012,.014,0,.08), rubber=(.03,.03,.032,0,.8), leather=(.05,.045,.042,0,.55), wood=(.27,.13,.06,0,.4), paint=(.85,.2,.1,0,.35), glass=(.9,.95,1,0,.02), screen=(.01,.01,.02,0,.05), vinyl=(.012,.012,.013,0,.3), fabric=(.3,.3,.3,0,.9), cone=(.06,.06,.065,0,.6), copper=(.75,.36,.2,1,.3), pcb=(.02,.12,.07,0,.4), label=(.9,.75,.3,0,.6), red=(.75,.05,.03,0,.35), foam=(.1,.1,.1,0,.95), gold=(.83,.62,.3,1,.25), white=(.86,.86,.84,0,.45), key=(.8,.79,.75,0,.55), batt=(.16,.17,.19,0,.5))
def mat(n):
    if n in MAT: return MAT[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; r, g, b, me, ro = COL[n.split(".")[0]]; p.inputs["Base Color"].default_value = (r, g, b, 1); p.inputs["Metallic"].default_value = me; p.inputs["Roughness"].default_value = ro
    if n == "glass": p.inputs["Transmission Weight"].default_value = 1
    MAT[n] = m; return m
def obj(name, bm, m, smooth=35, parent=None):
    me = bpy.data.meshes.new(name); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat(m))
    for f in me.polygons: f.use_smooth = True
    o["ang"] = smooth; o.parent = parent; return o
def fillet(P, R, n=6):
    """Скругляет углы ломаной: R — радиус на каждую точку (0 — острый)."""
    out = []
    for i, p in enumerate(P):
        r = R[i] if isinstance(R, (list, tuple)) else R
        if i in (0, len(P) - 1) or r <= 0: out.append(p); continue
        a, b, c = map(np.array, (P[i - 1], p, P[i + 1])); u = (a - b); v = (c - b); lu, lv = np.linalg.norm(u), np.linalg.norm(v); u = u / lu; v = v / lv; cs = np.clip(u @ v, -1, 1); an = math.acos(cs)
        if an > pi - .02: out.append(p); continue
        t = min(r / math.tan(an / 2), lu * .49, lv * .49); r2 = t * math.tan(an / 2); q0 = b + u * t; bis = (u + v); bis /= np.linalg.norm(bis); ce = b + bis * (r2 / math.sin(an / 2)); a0 = math.atan2(*(q0 - ce)[::-1]); q1 = b + v * t; a1 = math.atan2(*(q1 - ce)[::-1]); d = (a1 - a0 + pi) % (2 * pi) - pi
        out += [tuple(ce + r2 * np.array([math.cos(a0 + d * k / n), math.sin(a0 + d * k / n)])) for k in range(n + 1)]
    return out
def lathe(name, P, m, R=.0, seg=96, knurl=None, **k):
    """Тело вращения вокруг Z. P — [(радиус, высота)]. knurl=(zмин, zмакс, зубцов, глубина)."""
    P = fillet(P, R) if R else P; bm = bmesh.new(); rows = []
    for r, z in P:
        if r < 1e-5: rows.append([bm.verts.new((0, 0, z))]); continue
        rr = []
        for i in range(seg):
            a = 2 * pi * i / seg; q = r
            if knurl and knurl[0] <= z <= knurl[1]: q = r - knurl[3] * (.5 + .5 * math.copysign(min(1, abs(math.cos(a * knurl[2])) * 1.8), math.cos(a * knurl[2])))
            rr.append(bm.verts.new((q * math.cos(a), q * math.sin(a), z)))
        rows.append(rr)
    for a, b in zip(rows, rows[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    return obj(name, bm, m, **k)
def rrect(w, d, r, n=10):
    r = min(r, w / 2 - 1e-4, d / 2 - 1e-4); out = []
    for cx, cy, a0 in ((w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, pi / 2), (-w / 2 + r, -d / 2 + r, pi), (w / 2 - r, -d / 2 + r, 1.5 * pi)): out += [(cx + r * math.cos(a0 + pi / 2 * i / n), cy + r * math.sin(a0 + pi / 2 * i / n)) for i in range(n + 1)]
    return out
def slab(name, w, d, h, r, b, m, n=10, bs=5, taper=0, hole=None, z=0, **k):
    """Скруглённая плита: радиус углов r, фаска-скругление b. taper — сужение кверху."""
    prof = [(b, 0)] + [(b - b * math.sin(pi / 2 * i / bs), b - b * math.cos(pi / 2 * i / bs)) for i in range(1, bs + 1)] + [(b - b * math.cos(pi / 2 * i / bs), h - b + b * math.sin(pi / 2 * i / bs)) for i in range(bs + 1)]
    bm = bmesh.new(); rows = []
    for ins, y in prof:
        s = ins + taper * y / h; rows.append([bm.verts.new((x, yy, z + y)) for x, yy in rrect(w - 2 * s, d - 2 * s, max(r - s, .002), n)])
    N = len(rows[0])
    for a, c in zip(rows, rows[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], c[(i + 1) % N], c[i]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); return obj(name, bm, m, **k)
def sweep(name, path, sec, m, closed=False, up=(0, 0, 1), scale=None, cap=True, **k):
    """Протягивает сечение sec [(x,y)] вдоль пути."""
    bm = bmesh.new(); P = [Vector(p) for p in path]; n = len(P); rows = []; prev = None
    for i, p in enumerate(P):
        t = (P[(i + 1) % n] - P[i - 1]) if closed else (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]); t.normalize()
        s = (t.cross(Vector(up)) if prev is None else prev - t * prev.dot(t)); s = s if s.length > 1e-5 else t.cross(Vector((1, 0, 0))); s.normalize(); prev = s; v = s.cross(t); q = scale(i / (n - 1)) if scale else (1, 1); rows.append([bm.verts.new(p + s * (x * q[0]) + v * (y * q[1])) for x, y in sec])
    N = len(sec); L = list(zip(rows, rows[1:])) + ([(rows[-1], rows[0])] if closed else [])
    for a, b in L:
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], b[(i + 1) % N], b[i]))
    if cap and not closed: bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1])
    return obj(name, bm, m, **k)
circ = lambda r, n=20: [(r * math.cos(2 * pi * i / n), r * math.sin(2 * pi * i / n)) for i in range(n)]
def tube(name, path, r, m, n=20, **k): return sweep(name, path, circ(r, n), m, **k)
def spline(P, n=60):
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []; s = len(P) - 3
    for k in range(n + 1):
        t = k / n * s; i = min(int(t), s - 1); f = t - i; a, b, c, d = P[i:i + 4]; out.append(tuple(.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (-a + 3 * b - 3 * c + d) * f ** 3)))
    return out
def at(o, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), bake=True):
    M = Matrix.LocRotScale(Vector(loc), None, None) @ (Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X')) @ Matrix.Diagonal((*sc, 1))
    if bake: o.data.transform(M); (o.data.flip_normals() if np.prod(sc) < 0 else None)
    else: o.matrix_local = M
    return o
def cut(o, *tools):
    for t in tools:
        md = o.modifiers.new("b", "BOOLEAN"); md.object = t; md.operation = "DIFFERENCE"; md.solver = "EXACT"; bpy.context.view_layer.objects.active = o; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(t)
    return o
def join(name, *L):
    bm = bmesh.new(); mats = []
    for o in L:
        for m in o.data.materials:
            if m not in mats: mats.append(m)
    me = bpy.data.meshes.new(name); r = L[0]
    for o in L:
        for x in bpy.context.selected_objects: x.select_set(False)
    with bpy.context.temp_override(active_object=r, selected_objects=list(L), selected_editable_objects=list(L)): bpy.ops.object.join()
    r.name = name; return r
def finish(path):
    for o in bpy.data.objects:
        if o.type != "MESH": continue
        bpy.context.view_layer.objects.active = o; o.select_set(True); me = o.data
        for f in me.polygons: f.use_smooth = True
        with bpy.context.temp_override(active_object=o, object=o, selected_objects=[o], selected_editable_objects=[o]): bpy.ops.object.shade_smooth_by_angle(angle=math.radians(o.get("ang", 35)))
        md = o.modifiers.new("wn", "WEIGHTED_NORMAL"); md.keep_sharp = True; md.weight = 60
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=True, export_yup=True, export_materials="EXPORT", export_texcoords=False, export_normals=True)
def shot(path, cam=(4, -6, 3.4), look=(0, 0, .3), lens=70, W=640, H=520, s=48):
    sc = bpy.context.scene; c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(c); c.location = cam; c.rotation_euler = (Vector(look) - Vector(cam)).to_track_quat("-Z", "Y").to_euler(); c.data.lens = lens; sc.camera = c
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.75, .77, .8, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .35
    for loc, e, z in (((-5, -3, 6), 420, 4), ((5, 1, 4), 220, 3), ((0, 6, 5), 300, 5)):
        l = bpy.data.lights.new("l", "AREA"); l.energy = e; l.size = z; q = bpy.data.objects.new("l", l); sc.collection.objects.link(q); q.location = loc; q.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bm = bmesh.new(); bmesh.ops.create_grid(bm, size=30, x_segments=1, y_segments=1); MAT.pop("white", 0); f = obj("floor", bm, "white"); f.location.z = -.002
    sc.render.engine = "CYCLES"; sc.cycles.samples = s; sc.cycles.use_denoising = True; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.view_settings.view_transform = "AgX"; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
