# Renders the toys in Blender Cycles (pip install bpy). Usage: python render.py <folder with glb and plan.json> <out> <part> <parts>
import bpy, json, math, os, sys
from mathutils import Vector
src, out, part, parts = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
plan = json.load(open(os.path.join(src, 'plan.json'))); os.makedirs(out, exist_ok=True)
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))) + (1,)
v = lambda p: Vector((p[0], -p[2], p[1]))  # three.js is y-up
def area(name, pos, to, size, power):
    d = bpy.data.lights.new(name, 'AREA'); d.shape = 'DISK'; d.size = size; d.energy = power; o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o); o.location = v(pos); o.rotation_euler = (v(to) - v(pos)).to_track_quat('-Z', 'Y').to_euler()
def sweep(color):
    pts = [(40, 0), (-6, 0)] + [(-6 - math.sin(a) * 9, 9 - math.cos(a) * 9) for a in (i / 32 * math.pi / 2 for i in range(1, 33))] + [(-15, 60)]
    m = bpy.data.meshes.new('sweep'); m.from_pydata([v((x, y, z)) for z, y in pts for x in (-80, 80)], [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)]); [setattr(p, 'use_smooth', True) for p in m.polygons]
    o = bpy.data.objects.new('sweep', m); bpy.context.scene.collection.objects.link(o); t = bpy.data.materials.new('sweep'); t.use_nodes = True; b = t.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = .85; m.materials.append(t)
for i, (name, q) in enumerate(plan.items()):
    if i % parts != part: continue
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb')); s = bpy.context.scene
    hero = name.startswith('hero'); mini = name.startswith('m-'); sweep(q['color'])
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    k = 2.6 if hero else 1; area('key', (-7 * k, 11 * k, 7 * k), (0, 0, 0), 5 * k, 1500 * k * k); area('fill', (10 * k, 6 * k, 5 * k), (0, 1, 0), 6 * k, 260 * k * k)
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(q['fov']); o = bpy.data.objects.new('c', c); s.collection.objects.link(o); o.location = v(q['cam']); o.rotation_euler = (v(q['look']) - v(q['cam'])).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    r = s.render; r.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 160 if hero else 96; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 8
    r.resolution_x, r.resolution_y = (1920, 1080) if hero else (320, 320) if mini else (900, 900); r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 88; r.image_settings.color_mode = 'RGB'
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = 0; r.filepath = os.path.abspath(os.path.join(out, name + '.webp')); bpy.ops.render.render(write_still=True); print('done', name, flush=True)
