import sys; sys.path.insert(0, "/home/claude/studio/tone"); from lib import *
reset(); U = .285
# корпус 65 %: 16 колонок, 5 рядов
W, D = 16 * U + .30, 5 * U + .30
case = slab("case", W, D, .34, .16, .05, "alu", n=12); t = slab("t", W - .24, D - .24, .4, .05, .01, "alu", z=.17); cut(case, t); slab("plate", W - .25, D - .25, .02, .05, .004, "steel", z=.15); slab("board", W - .3, D - .3, .02, .05, .004, "pcb", z=.10); slab("foam", W - .3, D - .3, .03, .05, .01, "foam", z=.06); slab("weight", 2.2, .5, .03, .1, .01, "gold", z=-.028)
for i, x in enumerate((-2.1, 2.1)): at(slab(f"foot{i}", .5, .14, .05, .06, .015, "rubber"), (x, .62, -.045))
at(lathe("knob", [(0, .24), (.125, .24), (.125, .46), (.115, .475), (.09, .468), (0, .462)], "gold", R=.006, seg=192, knurl=(.27, .45, 40, .006)), (7.5 * U, 2 * U, 0))
def key(n, w):
    """Колпачок: сужается вверх, чаша под палец."""
    h, b = .20, .285 * w - .018; bm = bmesh.new(); rows = []; prof = [(0, 0, .02), (0, .03, .02), (.030, .15, .035), (.034, .175, .04), (.040, .190, .045), (.050, .198, .045)]
    for ins, z, r in prof: rows.append([bm.verts.new((x, y + ins * .18, z)) for x, y in rrect(b - 2 * ins, .267 - 2 * ins, r, 6)])
    N = len(rows[0])
    for a, c in zip(rows, rows[1:]):
        for i in range(N): bm.faces.new((a[i], a[(i + 1) % N], c[(i + 1) % N], c[i]))
    top = rows[-1]; cy = .050 * .18; prev = top
    for k in (.75, .5, .25):
        cur = [bm.verts.new((v.co.x * k, cy + (v.co.y - cy) * k, .198 - .014 * (1 - k * k))) for v in top]
        for i in range(N): bm.faces.new((prev[i], prev[(i + 1) % N], cur[(i + 1) % N], cur[i]))
        prev = cur
    c = bm.verts.new((0, cy, .184))
    for i in range(N): bm.faces.new((prev[i], prev[(i + 1) % N], c))
    return obj(n, bm, "key", smooth=40)
for n, w in (("k100", 1), ("k125", 1.25), ("k150", 1.5), ("k175", 1.75), ("k200", 2), ("k225", 2.25), ("k275", 2.75), ("k625", 6.25)): key(n, w)
S = [slab("sw", .19, .19, .06, .015, .006, "black", z=0), slab("sw2", .165, .165, .06, .02, .01, "gloss", z=.055, taper=.02), slab("st1", .055, .016, .06, .003, .002, "red", z=.11), slab("st2", .016, .055, .06, .003, .002, "red", z=.11)]; join("switch", *S)
finish("/home/claude/studio/tone/m/keys.glb")
R = [[1] * 13 + [2], [1.5] + [1] * 12 + [1.5, 1], [1.75] + [1] * 11 + [2.25, 1], [2.25] + [1] * 10 + [1.75, 1, 1], [1.25] * 3 + [6.25] + [1] * 6]
for r, row in enumerate(R):
    x = -8 * U
    for w in row:
        o = bpy.data.objects.get("k%d" % round(w * 100)).copy(); bpy.context.collection.objects.link(o); o.location = (x + w * U / 2, (2 - r) * U, .23); o.name = "t"; x += w * U
for n in ("k100", "k125", "k150", "k175", "k200", "k225", "k275", "k625", "switch"): bpy.data.objects[n].hide_render = True
shot("/tmp/t-keys.png", (2.6, -6.6, 5.2), (0, 0, .1), 58)
