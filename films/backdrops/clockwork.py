"""Clockwork Macro: a watch movement that ticks. All wheels mesh; one loop moves every rim by 12 teeth, which is a whole number of spokes for each wheel."""
from craft import *

MOD = .1  # tooth size: pitch radius = teeth * MOD / 2
gold, steel, dark = mat("gold", "#e39a78", .22, 1, .06, 60, .06), mat("rhodium", "#d9dce0", .24, 1, .05, 70, .05), mat("steel", "#5b6068", .3, 1, .05, 50, .08)
brass, blue, ruby = mat("brass", "#d9b25a", .25, 1, .05, 50, .06), mat("blue", "#1b3fae", .16, 1, coat=1), mat("ruby", "#d10a2c", .04, 0, coat=1, glow=.12)


def wheel(teeth, m, spokes, h=.13):
    r, n = teeth * MOD / 2, teeth; pts = []
    for i in range(n):
        for a, q in ((-.25, -.12), (-.13, .095), (.13, .095), (.25, -.12)):
            t = TAU * (i + a) / n; pts.append(((r + q * 1.0) * cos(t), (r + q * 1.0) * sin(t)))
    holes, ri, ro = [], max(.2, r * .2), r - .3
    if ro - ri > .25:
        for s in range(spokes):
            a0, a1 = TAU * s / spokes, TAU * (s + 1) / spokes; w0, w1 = .085 / ro, .085 / (ri + .12)
            holes.append([(ro * cos(a0 + w0 + (a1 - a0 - 2 * w0) * i / 18), ro * sin(a0 + w0 + (a1 - a0 - 2 * w0) * i / 18)) for i in range(19)] + [((ri + .12) * cos(a1 - w1 - (a1 - a0 - 2 * w1) * i / 8), (ri + .12) * sin(a1 - w1 - (a1 - a0 - 2 * w1) * i / 8)) for i in range(9)])
    o = plate("wheel%d" % teeth, pts, m, h, holes, .012)
    lathe("hub", [(.001, .16), (.09, .16), (.11, .13), (.15, .13), (.17, .1), (.17, -.1)], steel, 40, parent=o); return o


def screw(x, y, z, r=.17, a=0):
    o = lathe("screw", [(.001, .09), (r * .82, .09), (r, .05), (r, -.05)], blue, 40); put(o, (x, y, z), (0, 0, a)); s = plate("slot", rect(-r * .9, -.022, r * .9, .022), dark, .02, bevel=0); s.parent = o; s.location = (0, 0, .088); return o


def jewel(x, y, z, r=.13):
    lathe("cup", [(r * .9, .02), (r * 1.25, .05), (r * 1.6, .03), (r * 1.7, -.04)], brass, 40).location = (x, y, z); lathe("ruby", [(.001, .02), (r * .3, .03), (r * .75, .05), (r, .0)], ruby, 40).location = (x, y, z)


# base plate with overlapping polished dots
base = lathe("base", [(.001, -.3), (5.0, -.3), (5.08, -.36), (5.08, -.6)], mat("base", "#8d9097", .32, 1, .12, 5, .12), 160)
perl = mat("perl", "#4a4e57", .34, 1, .1, 40, .1)
for i in range(-19, 20):
    for j in range(-19, 20):
        x, y = i * .26 + (j % 2) * .13, j * .23
        if x * x + y * y < 23: put(lathe("dot", [(.001, .006), (.1, .006), (.15, 0)], perl, 20), (x, y, -.3))
# the train: teeth, metal, spokes, centre, height. Each next wheel touches the one before it
T = [(60, gold, 5, (-1.0, -.9), 0)]


def after(i, teeth, ang, m, spokes, z=0):
    x, y = T[i][3]; d = (T[i][0] + teeth) * MOD / 2; T.append((teeth, m, spokes, (x + d * cos(radians(ang)), y + d * sin(radians(ang))), z))


LINK = [(0, 0)]
for host, te, an, m, sp in ((0, 30, 62, steel, 5), (1, 36, 118, gold, 6), (0, 24, -12, brass, 4), (3, 36, -58, steel, 6), (2, 20, 52, brass, 5), (0, 20, 196, steel, 5), (4, 15, 28, gold, 3)):
    after(host, te, an, m, sp); LINK.append((host, an))
W = []
for te, m, sp, (x, y), z in T:
    o = wheel(te, m, sp); o.location = (x, y, z); W.append(o); jewel(x, y, .19, .11)
off, sg = [0.0], [1]
for i in range(1, len(T)):  # turn each wheel so its teeth fall between its neighbour's
    h, an = LINK[i]; a = radians(an); ph = ((a - off[h]) / (TAU / T[h][0]) * -1) % 1; sg.append(-sg[h]); off.append(a + pi + (TAU / T[i][0]) * (.5 - ph))
# bridges over the train
br = plate("bridge", [(-4.6, 1.2), (-3.4, .55), (-1.0, .1), (-.5, .55), (-.75, 1.05), (-2.6, 1.6), (-3.2, 3.9), (-4.6, 3.6)], mat("br", "#c9ccd2", .26, 1, .05, 40, .05), .16, bevel=.035); br.location = (0, 0, .34)
for x, y in ((-3.75, 1.35), (-3.7, 3.2)): screw(x, y, .47, .24, .6)
b2 = plate("bridge2", [(1.2, -4.4), (2.0, -2.75), (1.75, -1.2), (2.3, -.9), (2.75, -1.4), (2.95, -3.0), (3.6, -4.2)], mat("br2", "#c9ccd2", .26, 1, .05, 40, .05), .16, bevel=.035); b2.location = (0, 0, .34); screw(2.35, -3.7, .47, .24, -.5)
# balance wheel with its spring, top right
bal = lathe("bal", [(1.28, .05), (1.42, .05), (1.42, -.07), (1.28, -.07), (1.28, .05)], gold, 96); bx, by = 2.05, 3.0; bal.location = (bx, by, .55)
for q in range(3): put(plate("arm", rect(0, -.07, 1.3, .07), gold, .08), None, (0, 0, TAU * q / 3)).parent = bal
for q in range(12): s = lathe("w", [(.001, .1), (.07, .1), (.08, .06), (.08, -.06)], blue if q % 2 else gold, 20); s.parent = bal; s.location = (1.35 * cos(TAU * (q + .5) / 12), 1.35 * sin(TAU * (q + .5) / 12), .05)
hair = tube("hair", [((.16 + .72 * i / 260) * cos(i * .17), (.16 + .72 * i / 260) * sin(i * .17), 0) for i in range(260)], .012, blue, 6); hair.location = (bx, by, .68); jewel(bx, by, .74, .15)
cock = plate("cock", [(bx - .25, by - .2), (bx + .1, by - .32), (4.6, by - .9), (4.6, by + .5), (bx + .2, by + .28)], mat("ck", "#d3d6db", .24, 1, .05, 40, .05), .13, bevel=.03); cock.location = (0, 0, .82); jewel(bx, by, .93, .16); screw(3.75, by - .2, .92, .22, .9)

sky("#0c0a0a", .5); area((-6, 5, 9), 5, 1500, "#ffe2c0"); area((7, -2, 6), 3, 700, "#bcd4ff"); area((0, -8, 5), 4, 500, "#ffb27a"); area((0, 1, 13), 8, 700, "#ffffff")
camera((-.5, -6.0, 14.6), (-.1, 2.25, 0), 46, (-.6, -.7, .1), .9)


def pose(p):
    k = p * 6; i = int(k); u = min(1, (k - i) / .55); e = 1 - (1 - u) ** 3 + .12 * sin(pi * u) * (1 - u); m = (i + e) * 2  # six ticks of two teeth, each with a small kick
    for o, (te, *_), a, s in zip(W, T, off, sg): o.rotation_euler = (0, 0, a + s * TAU * m / te)
    bal.rotation_euler = (0, 0, 1.5 * sin(TAU * p * 3)); hair.scale = (1 + .05 * sin(TAU * p * 3),) * 2 + (1,); hair.rotation_euler = (0, 0, .5 * sin(TAU * p * 3))


run(pose, 36, bounces=4)
