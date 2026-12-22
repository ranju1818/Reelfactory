"""Claymation: a table-top set shaped by hand. Poses change on twos and the clay 'boils' a little with every new pose."""
from craft import *

clay = lambda n, c, b=.5: mat(n, c, .5, 0, b, 9, .16, spec=.35, detail=3)
C = {k: clay(k, v) for k, v in dict(teal="#2aa79b", belly="#f4d7a8", horn="#f29b4b", pink="#ef8f9c", g1="#6fae4f", g2="#8fc25a", g3="#4e9560", trunk="#9a5f3c", sun="#f7b733", cloud="#fbf3e6", red="#d9493a", white="#fffaf0", sky="#8fc9dc", brown="#5a3626", mouth="#7a1f2b", floor="#e6b676").items()}
eye = mat("eye", "#120c10", .06, coat=1)
wall = mesh("sky", [(-14, 5.5, -3), (14, 5.5, -3), (14, 5.5, 16), (-14, 5.5, 16)], [(0, 1, 2, 3)], clay("wall", "#86c5dc", .35), smooth=False)
lathe("table", [(.001, 0), (8, 0), (8.3, -.2)], C["g2"], 90)
H = [put(ball("hill%d" % i, C[c], r, .05, i, 56, .62), (x, y, z)) for i, (c, r, x, y, z) in enumerate((("g3", 3.3, -2.9, 3.6, -.3), ("g1", 3.9, 2.4, 4.0, -.7), ("g2", 2.1, .1, 2.5, -.5), ("g1", 1.5, -3.2, .9, -.45), ("g3", 1.5, 3.3, .7, -.4)))]


def tree(x, y, z, s, k):
    e = empty("tree", (x, y, z)); e.scale = (s,) * 3; tube("tr", [(0, 0, 0), (.03, 0, .5), (-.02, 0, 1.0)], [.15, .11, .09], C["trunk"], parent=e)
    if k: [put(ball("l", C[c], r, .07, i + int(x * 9)), (0, 0, h), scale=(1, 1, .72)).__setattr__("parent", e) for i, (c, r, h) in enumerate((("g3", .62, .95), ("g1", .48, 1.4), ("g2", .32, 1.78)))]
    else: [put(ball("l", C[c], r, .06, i + 20), (a, b, h)).__setattr__("parent", e) for i, (c, r, a, b, h) in enumerate((("red", .46, 0, 0, 1.4), ("horn", .33, .36, -.1, 1.15), ("red", .32, -.36, -.12, 1.2)))]
    return e


TR = [tree(-2.55, 1.6, .55, 1.15, 1), tree(2.75, 1.5, .55, 1.0, 0), tree(-1.75, 2.9, 1.0, .85, 1), tree(1.75, 3.0, 1.35, .9, 1), tree(3.5, 2.6, 1.6, .8, 1), tree(-3.6, 2.5, 1.4, .9, 0)]
sun = empty("sun", (-2.5, 4.6, 11.2)); ball("s", C["sun"], .85, .04, 3, parent=sun, squash=1).scale = (1, .45, 1)
for i in range(11): a = TAU * i / 11; put(ball("ray", C["horn" if i % 2 else "sun"], .3, .06, i, 20), (1.28 * cos(a), 0, 1.28 * sin(a)), (0, -a, 0), (1.1, .5, .5)).parent = sun
CL = []
for i, (x, y, z, s) in enumerate(((2.6, 4.4, 11.6, .95), (3.1, 4.6, 6.6, .8), (-3.1, 4.7, 6.0, .75))):
    e = empty("cl", (x, y, z)); e.scale = (s,) * 3; CL.append((e, x, z)); tube("wire", [(0, 0, .3), (.05, 0, 3), (0, 0, 6)], .018, C["brown"], 6, parent=e)
    for j, (a, b, r) in enumerate(((0, 0, .62), (.68, -.1, .46), (-.7, -.12, .5), (.3, .3, .42), (-.3, .27, .38))): put(ball("c", C["cloud"], r, .06, j + i * 7), (a, -.04 * j, b), scale=(1, .6, .85)).parent = e
# the hero: a small round dragon that looks at us
hero = empty("hero", (0, -.9, 0)); body = empty("body", parent=hero)
ball("b", C["teal"], 1, .03, 5, 56, parent=body).scale = (.98, .86, 1.05); put(ball("belly", C["belly"], .72, .03, 6, parent=body), (0, -.36, -.12), scale=(.92, .72, 1.02))
head = empty("head", (0, -.1, 1.35), body); ball("h", C["teal"], .95, .03, 8, 56, parent=head).scale = (1.12, .95, .9); put(ball("snout", C["teal"], .5, .03, 9, parent=head), (0, -.72, -.2), scale=(1.15, .72, .72)); put(ball("lip", C["mouth"], .3, .02, 2, parent=head), (0, -1.0, -.36), (.25, 0, 0), (1.1, .28, .42))
for s in (-1, 1):
    put(ball("nose", C["brown"], .06, 0, 1, 16, parent=head), (s * .16, -1.07, -.1)); put(ball("cheek", C["pink"], .2, .04, 4, 24, parent=head), (s * .72, -.64, -.22), scale=(1, .4, .8)); put(lathe("horn", [(.17, -.05), (.15, .12), (.1, .3), (.001, .46)], C["horn"], 24, parent=head), (s * .42, -.05, .78), (0, s * .32, 0))
    put(ball("ear", C["horn"], .34, .05, 11, 24, parent=head), (s * 1.12, 0, .18), (0, s * .7, 0), (1.15, .25, .75)); put(ball("foot", C["teal"], .36, .04, 12, 28, parent=hero), (s * .56, -.55, -.84), scale=(1, 1.25, .6))
    for t in range(3): put(ball("toe", C["horn"], .09, .02, t, 14, parent=hero), (s * .56 + (t - 1) * .19, -.98, -.9))
EY = []
for s in (-1, 1):
    e = empty("eye", (s * .4, -.76, .2), head); EY.append(e); put(ball("w", C["white"], .27, 0, 1, 32, parent=e), scale=(1, .55, 1.12)); put(ball("p", eye, .19, 0, 1, 32, parent=e), (-.03 * s, -.1, 0), scale=(1, .5, 1.1)); put(ball("g", mat("gl", "#ffffff", .3, glow=1.2), .05, 0, 1, 12, parent=e), (.06, -.2, .08))
ARM = [put(ball("arm", C["teal"], .3, .04, 14, 28, parent=body), (s * .92, -.3, .2), (0, s * -.6, 0), (.72, .72, 1.5)) for s in (-1, 1)]
for i in range(5): put(lathe("spike", [(.14, 0), (.09, .16), (.001, .3)], C["horn"], 16, parent=head), (0, .1 + i * .17, .86 - i * i * .035), (-.25 * i, 0, 0))
put(tube("tail", [(.5, .3, -.6), (1.2, .2, -.75), (1.75, -.1, -.55), (1.95, -.3, -.05)], [.34, .25, .16, .06], C["teal"], 16, parent=hero)); put(ball("tip", C["horn"], .2, .05, 3, 20, parent=hero), (1.97, -.32, .08), scale=(.6, .5, 1.2))
for i in range(16): a, r = TAU * hsh(i, 1), 2.0 + 1.9 * hsh(i, 2); x, y = r * cos(a), -abs(r * sin(a)) * .75 - .6; g = empty("fl", (x, y, .02)); [put(ball("pt", C[("white", "pink", "sun")[i % 3]], .085, .05, q, 12, parent=g), (.1 * cos(TAU * q / 5), .1 * sin(TAU * q / 5), .06), scale=(1, 1, .5)) for q in range(5)]; put(ball("cn", C["sun" if i % 3 != 2 else "red"], .06, 0, 1, 12, parent=g), (0, 0, .1))

hero.location = (0, -.9, 1.02)
sky("#bcdcf0", .32); area((-5, -6.5, 8.5), 2.6, 900, "#ffd9a8", (0, 0, 1.6)); area((6, -4, 5), 3, 180, "#a8c8ff", (0, 0, 2)); area((1, 1, 12), 5, 420, "#fff2dc", (0, 5, 5))
camera((0, -14.2, 4.3), (0, 1.0, 4.75), 44, (0, -1.7, 2.3), .7)


def pose(p):
    i = int(p * 36 + 1e-6); w = TAU * p; br = sin(w * 2)
    for m in bpy.data.materials:
        if "boil" in m.node_tree.nodes: m.node_tree.nodes["boil"].inputs["W"].default_value = (i % 3) * .22
    body.scale = (1 + .018 * br, 1 + .018 * br, 1 - .02 * br); head.rotation_euler = (-.2 + .05 * sin(w * 2 + .7), .09 * sin(w), .14 * sin(w)); ex = {15: .55, 16: .08, 17: .08, 18: .6}.get(i, 1)
    for e in EY: e.scale = (1, 1, ex)
    ARM[0].rotation_euler = (0, .6 + .25 * sin(w * 2), 0); ARM[1].rotation_euler = (0, -.6 + .3 * sin(w * 2 + 1.2), 0); sun.rotation_euler = (0, TAU / 11 * 2 * p, 0)
    for j, (e, x, z) in enumerate(CL): e.location.x = x + .16 * sin(w + j * 2); e.rotation_euler = (0, .05 * sin(w + j * 2 + 1), 0)
    for j, e in enumerate(TR): e.rotation_euler = (0, .045 * sin(w * 2 + j), 0)


run(pose, 36, bounces=3)
