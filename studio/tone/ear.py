import sys; sys.path.insert(0, "/home/claude/studio/tone"); from lib import *
reset()
# оголовье: дуга в плоскости XZ
A = lambda r, a: (r * math.sin(a), 0, 1.62 + r * 1.02 * math.cos(a)); T = np.linspace(-1.62, 1.62, 90)
band = [A(1.02, a) for a in T]; flat = [(x * 1.0, y) for x, y in rrect(.40, .055, .026, 6)]
sweep("band", band, [(y, x) for x, y in rrect(.34, .045, .022, 6)][::-1], "alu", up=(0, 1, 0))
T2 = np.linspace(-1.02, 1.02, 70); sweep("cushion", [A(.965, a) for a in T2], [(y, x) for x, y in rrect(.40, .13, .062, 8)][::-1], "leather", up=(0, 1, 0), scale=lambda t: ((.35 + .65 * min(1, math.sin(pi * t) * 2.2)), (.6 + .4 * min(1, math.sin(pi * t) * 2.6))))
def cup(s):
    n = "LR"[s > 0]; X = 1.045 * s; R = lambda o: at(o, (X, 0, .42), (0, pi / 2 * s, 0)); el = (1.17, 1, 1)
    def E(name, P, m, **k): return R(at(lathe(name, P, m, **k), sc=el))
    # чашка: h растёт наружу от уха
    E(f"shell{n}", [(0, .30), (.24, .299), (.38, .285), (.50, .245), (.585, .165), (.618, .07), (.60, .0), (.3, .0)], "paint", R=.07, seg=128)
    E(f"ring{n}", [(.60, -.005), (.645, .0), (.65, .02), (.65, .05), (.635, .065), (.60, .065)], "alu", R=.008, seg=128)
    E(f"cap{n}", [(0, .315), (.27, .312), (.285, .30), (.285, .28), (0, .28)], "alu", R=.008, seg=128); E(f"groove{n}", [(.31, .296), (.325, .294), (.325, .285), (.31, .285)], "black", seg=128)
    # амбушюр: пончик с вырезом
    P = [(.30 + .155 + .155 * math.cos(q) * (1 if math.cos(q) > 0 else .95), -.145 + .135 * math.sin(q)) for q in np.linspace(0, 2 * pi, 30)]; E(f"pad{n}", P, "leather", seg=128)
    E(f"mesh{n}", [(0, -.05), (.33, -.05), (.33, -.03), (0, -.03)], "fabric", seg=96)
    E(f"baffle{n}", [(.0, .0), (.57, .0), (.57, .025), (.0, .025)], "black", R=.006, seg=96)
    R(lathe(f"driver{n}", [(0, .075), (.10, .065), (.24, .035), (.27, .05), (.30, .05), (.31, .03), (.31, .0), (0, .0)], "copper", R=.006, seg=96)); R(lathe(f"magnet{n}", [(0, .08), (.17, .08), (.18, .09), (.18, .135), (.165, .145), (0, .145)], "steel", R=.008, seg=72))
    R(at(slab(f"board{n}", .62, .46, .018, .08, .004, "pcb"), (0, 0, .175))); join(f"chips{n}", *[R(at(slab(f"q{i}{n}", w, d, .03, .008, .005, "black"), (x, y, .193))) for i, (x, y, w, d) in enumerate(((-.12, .05, .16, .16), (.14, .08, .1, .12), (.08, -.12, .2, .08), (-.17, -.12, .08, .08)))]); R(at(slab(f"battery{n}", .30, .22, .05, .03, .015, "batt"), (.0, .0, .225)))
    # вилка и ползунок
    y0 = [(X + .10 * s, .72 * math.cos(q), .42 + .82 * math.sin(q)) for q in np.linspace(.06, pi - .06, 50)]; sweep(f"yoke{n}", y0, rrect(.09, .035, .016, 5), "alu", up=(1, 0, 0)); 
    for k in (-1, 1): at(lathe(f"pivot{n}{k + 1}", [(0, 0), (.055, 0), (.055, .11), (.04, .125), (0, .125)], "steel", R=.008, seg=32), (X + .10 * s, .735 * k, .455), (pi / 2 * k, 0, 0))
    at(slab(f"slider{n}", .05, .17, .44, .02, .012, "steel"), (X + .02 * s, 0, 1.20)); at(slab(f"housing{n}", .10, .30, .26, .04, .02, "black"), (X + .06 * s, 0, 1.12))
for s in (-1, 1): cup(s)
at(lathe("knob", [(0, 0), (.075, 0), (.075, .06), (.065, .07), (0, .07)], "alu", R=.006, seg=96, knurl=(.008, .062, 24, .006)), (1.17, .60, .28), (-pi / 2, 0, 0))
[o.data.transform(Matrix.Translation((0, 0, .36))) for o in bpy.data.objects if o.type == "MESH"]
finish("/home/claude/studio/tone/m/ear.glb"); shot("/tmp/t-ear.png", (3.6, -5.6, 2.6), (0, 0, 1.45), 56)
