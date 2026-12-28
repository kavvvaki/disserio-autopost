import sys; sys.path.insert(0, "/home/claude/studio/tone"); from lib import *
reset(); W, D, H = 1.9, 1.35, 3.0
slab("cab", W, D, H, .34, .10, "paint", n=18, z=.12); slab("plinth", W - .3, D - .3, .13, .22, .02, "black")
def f(o, x, z, y=0): return at(o, (x, -D / 2 + y, z), (pi / 2, 0, 0))
f(slab("baffle", W - .34, H - .50, .035, .20, .012, "black", n=14), 0, 1.62)
f(slab("grille", W - .34, H - .50, .055, .20, .026, "fabric", n=14), 0, 1.62, -.035)
def drv(n, x, z, r):
    f(lathe(f"rim{n}", [(r * .97, .03), (r * 1.13, .03), (r * 1.13, .05), (r * 1.10, .062), (r * .98, .062)], "alu", R=.008, seg=128), x, z); f(lathe(f"surround{n}", [(r * (.80 + .18 * k / 12), .045 + .045 * r * 2 * math.sin(pi * k / 12)) for k in range(13)], "rubber", seg=128), x, z)
    f(lathe(f"cone{n}", [(r * .80, .045), (r * .30, -.13 * r * 2), (r * .30, -.15 * r * 2), (r * .80, .035)], "cone", seg=128), x, z); f(lathe(f"dust{n}", [(0, -.02 * r * 2)] + [(r * .31 * k / 10, (-.02 - .10 * (k / 10) ** 2) * r * 2) for k in range(1, 11)], "alu", seg=96), x, z)
    for i in range(6): q = 2 * pi * (i + .5) / 6; f(lathe(f"bolt{n}{i}", [(0, .062), (.028, .062), (.028, .074), (0, .074)], "steel", R=.004, seg=6), x + r * 1.055 * math.cos(q), z + r * 1.055 * math.sin(q))
    f(lathe(f"magnet{n}", [(0, -.62 * r), (r * .55, -.62 * r), (r * .55, -.95 * r), (0, -.95 * r)], "steel", R=.02, seg=72), x, z, .0); f(lathe(f"basket{n}", [(r * .95, .02), (r * .5, -.62 * r), (r * .46, -.62 * r), (r * .9, .02)], "black", seg=12), x, z)
drv("W", 0, 1.12, .60); drv("M", 0, 2.32, .34)
f(lathe("tweeter", [(.0, .11)] + [(.13 * k / 10, .11 - .05 * (k / 10) ** 2) for k in range(1, 11)] + [(.20, .05), (.21, .035)], "copper", R=.004, seg=96), .53, 2.0); f(lathe("port", [(.17, .05), (.14, .05), (.11, -.3), (.13, -.3)], "black", R=.02, seg=72), -.53, 2.0)
# верх: большая ручка и световое кольцо
at(lathe("knob", [(0, 0), (.42, 0), (.42, .15), (.40, .17), (.36, .165), (0, .155)], "alu", R=.012, seg=240, knurl=(.02, .14, 60, .008)), (0, 0, H + .125)); at(lathe("glow", [(.44, 0), (.48, 0), (.48, .012), (.44, .012)], "screen", seg=128), (0, 0, H + .118)); at(slab("mark", .02, .12, .008, .008, .002, "red"), (0, -.30, H + .285))
for i, x in enumerate((-.66, .66)): at(lathe(f"btn{i}", [(0, 0), (.075, 0), (.075, .03), (0, .036)], "black", R=.008, seg=48), (x, 0, H + .115))
P = [(-W / 2 - .03, 0, 2.35), (-W / 2 - .06, 0, 2.8), (-W / 2 + .10, 0, 3.50), (0, 0, 3.74), (W / 2 - .10, 0, 3.50), (W / 2 + .06, 0, 2.8), (W / 2 + .03, 0, 2.35)]; sweep("strap", spline(P, 90), rrect(.055, .30, .024, 5), "leather", up=(0, 1, 0))
for i, x in enumerate((-1, 1)): at(lathe(f"stud{i}", [(0, 0), (.085, 0), (.08, .03), (0, .045)], "steel", R=.008, seg=48), (x * (W / 2 + .055), 0, 2.46), (0, pi / 2 * x, 0))
at(slab("board", 1.2, 1.5, .03, .06, .005, "pcb"), (0, .30, 1.5), (pi / 2, 0, 0)); join("chips", *[at(slab(f"c{i}", w, d, .08, .01, .006, "black"), (x, .27, z), (pi / 2, 0, 0)) for i, (x, z, w, d) in enumerate(((-.3, 1.9, .3, .3), (.25, 1.8, .22, .34), (.0, 1.3, .5, .2), (-.35, 1.1, .14, .14)))]); at(slab("battery", 1.1, .7, .30, .08, .04, "batt"), (0, .5, .62), (pi / 2, 0, 0))
finish("/home/claude/studio/tone/m/box.glb"); bpy.data.objects["grille"].hide_render = True; shot("/tmp/t-box.png", (3.4, -7.6, 4.4), (0, 0, 1.75), 62)
