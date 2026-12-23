"""Tiny World: a model railway on a cut block of land. The four corners are the four seasons; two trains chase each other round them."""
from craft import *

R4 = lambda a: 3.15 / (abs(cos(a)) ** 4 + abs(sin(a)) ** 4) ** .25
PT = [(R4(TAU * i / 720) * cos(TAU * i / 720), R4(TAU * i / 720) * sin(TAU * i / 720)) for i in range(720)]
CUM = np.concatenate([[0], np.cumsum([sqrt((PT[(i + 1) % 720][0] - PT[i][0]) ** 2 + (PT[(i + 1) % 720][1] - PT[i][1]) ** 2) for i in range(720)])]); LEN = CUM[-1]


def on(s):
    i = np.searchsorted(CUM, (s % 1) * LEN, "right") - 1; i = min(i, 719); f = ((s % 1) * LEN - CUM[i]) / (CUM[i + 1] - CUM[i]); a, b = PT[i], PT[(i + 1) % 720]; return a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f


def season(x, y):  # winter, spring, summer, autumn weights by direction from the middle, with a ragged edge
    a = atan2_(y, x) + .35 * sin(x * 2.3 + y * 1.7) + .2 * sin(y * 5 - x * 3); w = [max(0, cos(a - c)) ** 3 for c in (pi, -pi / 2, 0, pi / 2)]; s = sum(w); return [q / s for q in w]


atan2_ = lambda y, x: float(np.arctan2(y, x))
track = lambda x, y: sqrt(x * x + y * y) - R4(atan2_(y, x))
sm = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, (x - a) / (b - a))))
LAKE = (-.35, -1.35)
lake = lambda x, y: sqrt(((x - LAKE[0]) / 1.35) ** 2 + ((y - LAKE[1]) / .95) ** 2) + .1 * sin(3 * atan2_(y - LAKE[1], x - LAKE[0]))


def H(x, y):
    h = .18 + 1.25 * np.exp(-((x + .2) ** 2 + (y - 1.3) ** 2) / 1.1) + .75 * np.exp(-((x - 1.35) ** 2 + (y - .8) ** 2) / .8) + .06 * sin(x * 3) * sin(y * 2.6)
    return .2 + (h - .2) * sm(.2, .75, abs(track(x, y))) - .32 * sm(1.15, .8, lake(x, y))


G = [lin(c) for c in ("#eef4fb", "#a6d06a", "#5c9a3c", "#cf8a34")]; n = 150; v, c = [], []
for j in range(n + 1):
    for i in range(n + 1):
        x, y = -4.2 + 8.4 * i / n, -4.2 + 8.4 * j / n; v.append((x, y, H(x, y))); s = season(x, y); k = .92 + .16 * hsh(i, j); q = [k * sum(s[z] * G[z][b] for z in range(4)) for b in range(3)]; g = sm(.36, .24, abs(track(x, y))); w = sm(1.22, 1.0, lake(x, y)); st = lin("#8b8378"); sa = lin("#d9c08a")
        c.append(tuple((q[b] * (1 - g) + st[b] * k * g) * (1 - w) + sa[b] * w for b in range(3)) + (1,))
mesh("land", v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], mat("land", rough=.9, attr=True, bump=.3, scale=30), col=c)
z1 = .2
for name, colr, d in (("soil", "#6b4427", .5), ("clay", "#a8693b", .4), ("stone", "#7f7a78", .55), ("rock", "#4b484d", .35)):
    m = mat(name, colr, .9, 0, .6, 6, .2); w = 4.2; o = mesh(name, [(a * w, b * w, z) for z in (z1 - d, z1) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0)], m, smooth=False); z1 -= d
mesh("water", [(LAKE[0] + 1.6 * cos(TAU * i / 60), LAKE[1] + 1.15 * sin(TAU * i / 60), .02) for i in range(60)], [tuple(range(60))], mat("water", "#1f7f97", .06, coat=1, bump=.08, scale=5))
# rails, sleepers
for d in (-.085, .085): tube("rail", [(x * (1 + d / R4(TAU * i / 180)), y * (1 + d / R4(TAU * i / 180)), .265) for i, (x, y) in enumerate(PT[::4])], .013, mat("rail", "#b9bcc2", .25, 1), 6, True)
box = lambda nm, x, y, z, m, b=.01, **k: mesh(nm, [(a * x / 2, q * y / 2, w) for w in (0, z) for a, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, False, bevel=b, **k)
sl = box("sleeper", .05, .3, .03, mat("wood", "#5b3d28", .8))
for i in range(130): (x, y), (x2, y2) = on(i / 130), on(i / 130 + .002); o = copy(sl) if i else sl; put(o, (x, y, .22), (0, 0, atan2_(y2 - y, x2 - x)))
# trees
leaf = [mat("snow", "#f4f8fc", .8, bump=.4, scale=14), mat("blossom", "#f3a3bb", .8, bump=.6, scale=14, vary=.12), mat("green", "#3f8a3d", .8, bump=.6, scale=14, vary=.2), mat("rust", "#d8642a", .8, bump=.6, scale=14, vary=.2)]; bark = mat("bark", "#5a3b27", .9); pine = mat("pine", "#2c5f45", .85, bump=.5, scale=16, vary=.15)
K = []
for m in leaf:
    e = tube("t", [(0, 0, -.05), (0, 0, .2)], .025, bark, 8); r = [put(ball("l", m, .16, .12, i, 18), (.09 * cos(i * 2.1), .09 * sin(i * 2.1), .27 + .06 * i)) for i in range(3)]; bpy.context.view_layer.update(); K.append([e, *r])
P2 = [tube("t", [(0, 0, -.05), (0, 0, .12)], .025, bark, 8)] + [lathe("p", [(.001, .1 + .13 * i + .24), (.17 - .04 * i, .1 + .13 * i), (.001, .12 + .13 * i)], pine if i < 2 else leaf[0], 14) for i in range(3)]
used = []
houses = [(1.75, -1.5, .4), (2.2, -.75, 1.2), (1.35, -.75, -.3), (2.05, -2.15, .1), (-2.1, -1.7, .8), (-2.2, -.6, 1.5), (-1.55, .1, .5), (-2.25, .35, .2), (-1.5, 2.2, .9), (1.5, 2.2, -.5), (3.75, -3.6, .3), (-3.7, -3.75, .2), (3.75, 1.7, 1.57), (-3.75, 1.4, 1.5)]
for i in range(900):
    x, y = -4.05 + 8.1 * hsh(i, 1), -4.05 + 8.1 * hsh(i, 2)
    if abs(track(x, y)) < .36 or lake(x, y) < 1.3 or any((x - a) ** 2 + (y - b) ** 2 < .2 for a, b, _ in houses) or any((x - a) ** 2 + (y - b) ** 2 < .055 for a, b in used) or len(used) > 170 or (x > 2.6 and y < -2.6 and hsh(i, 9) < .5): continue
    used.append((x, y)); s = season(x, y); k = s.index(max(s)); src = P2 if hsh(i, 3) < (.75 if k == 0 else .2) else K[k]; q = empty("tree", (x, y, H(x, y))); q.scale = (.75 + .6 * hsh(i, 4),) * 3; q.rotation_euler = (0, 0, 6 * hsh(i, 5)); [copy(o, q) for o in src]
for o in P2 + [w for k in K for w in k]: o.location.z -= 60
wall = [mat("w%d" % i, h, .8, bump=.2, scale=20) for i, h in enumerate(("#f6ead2", "#e7b98a", "#f7f3ea", "#d98f7a", "#b9d2d6"))]; roof = [mat("r%d" % i, h, .75, bump=.4, scale=20, vary=.1) for i, h in enumerate(("#b5432e", "#7d3b2d", "#3d5870", "#d0673c"))]; win = mat("win", "#ffc766", .4, glow=3.2); door = mat("door", "#4a2f22", .7)


def house(x, y, a, i, up=1.0):
    e = empty("house", (x, y, H(x, y) - .02), None); e.rotation_euler = (0, 0, a); e.scale = (1.15,) * 3; w, d, h = .42, .34, .26 * up; box("b", w, d, h, wall[i % 5], parent=e); s = season(x, y)
    mesh("roof", [(-w * .6, -d * .66, h - .03), (w * .6, -d * .66, h - .03), (w * .6, d * .66, h - .03), (-w * .6, d * .66, h - .03), (-w * .6, 0, h + .24), (w * .6, 0, h + .24)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (3, 2, 1, 0)], leaf[0] if s[0] > .6 else roof[i % 4], False, parent=e, bevel=.012)
    for q in (-1, 1):
        for sx in (-.12, .12): put(box("win", .07, .012, .085, win, 0, parent=e), (sx, q * d / 2, .12))
        put(box("win", .012, .07, .085, win, 0, parent=e), (q * w / 2, .0, .12))
    put(box("door", .07, .014, .12, door, 0, parent=e), (0, -d / 2, 0)); put(box("ch", .055, .055, .2, roof[1], parent=e), (.12, .07, h + .08))


for i, (x, y, a) in enumerate(houses): house(x, y, a, i, 1 + .5 * (hsh(i, 3) > .6))
mx, my = -.2, 1.3; mz = H(mx, my); tower = lathe("mill", [(.24, -.1), (.2, .35), (.15, .75), (.19, .76), (.001, 1.0)], wall[2], 24); tower.location = (mx, my, mz); hub = empty("hub", (mx + .13, my - .13, mz + .72)); hub.rotation_euler = (radians(90), 0, radians(45)); sail = empty("sail", parent=hub)
for i in range(4): put(plate("blade", rect(-.03, .06, .11, .72), mat("cloth", "#e9dcc2", .8), .012, [rect(.0, .12 + .1 * j, .09, .19 + .1 * j) for j in range(5)], .002, parent=sail), None, (0, 0, pi / 2 * i))
boat = empty("boat", (-.2, -1.35, .02)); boat.rotation_euler.z = .5; ball("hull", door, .13, 0, 0, 20, parent=boat).scale = (1.4, .6, .5); mesh("sail", [(0, 0, .08), (.17, 0, .1), (0, 0, .42)], [(0, 1, 2)], wall[2], False, parent=boat)
for i in range(26): x = -3.95 + 7.9 * i / 25; [put(box("post", .03, .03, .17, wall[2]), (a, b, H(a, b) - .01)) for a, b in ((x, -4.05), (4.05, x))]
for z in (.07, .125): [put(box("bar", l, w, .015, wall[2], 0), (a, b, .19 + z)) for l, w, a, b in ((7.95, .018, 0, -4.05), (.018, 7.95, 4.05, 0))]
# trains
PAL = [(mat("red", "#c22a22", .3, coat=.6), mat("cream", "#f3e3bd", .4, coat=.4)), (mat("navy", "#1f4f8a", .3, coat=.6), mat("yel", "#f2b531", .4, coat=.4))]; blk = mat("blk", "#1b1a1d", .4); T = []
for t, (a, b) in enumerate(PAL):
    for k in range(4):
        e = empty("car"); T.append((e, t, k)); [put(lathe("wh", [(.001, .012), (.045, .012), (.045, -.012)], blk, 16, parent=e), (sx, sy, .045), (pi / 2, 0, 0)) for sx in (-.12, .12) for sy in (-.085, .085)]
        if k == 0:
            put(box("base", .42, .17, .06, blk, parent=e), (0, 0, .06)); put(lathe("boiler", [(.001, .16), (.08, .15), (.08, -.12)], a, 24, parent=e), (.05, 0, .19), (0, pi / 2, 0)); put(box("cab", .15, .19, .24, a, parent=e), (-.13, 0, .1)); put(box("top", .19, .22, .025, b, parent=e), (-.13, 0, .34)); put(lathe("fun", [(.025, 0), (.025, .1), (.045, .15), (.001, .15)], blk, 16, parent=e), (.14, 0, .25)); put(ball("lamp", win, .025, 0, 0, 10, parent=e), (.22, 0, .21))
        else:
            put(box("car", .4, .19, .19, (a, b)[k % 2], .02, parent=e), (0, 0, .07)); put(box("roof", .42, .2, .03, (b, a)[k % 2], .012, parent=e), (0, 0, .26)); [put(box("w", .065, .2, .07, win, 0, parent=e), (q, 0, .155)) for q in (-.13, -.04, .05, .14)]
puff = [ball("puff", mat("smoke", "#ffffff", .95), .1, .15, i, 18) for i in range(12)]
mesh("floor", [(q, 60 * (max(0, a) ** 2) - 30 * (a < 0) * -a * 0 + a * 40, -1.6 + 45 * max(0, a - .35) ** 2) for a in np.linspace(-1, 1, 60) for q in (-70, 70)], [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(59)], mat("floor", "#c4e6ec", .9)).rotation_euler = (0, 0, radians(45))
sky("#d9eef5", .8); area((-9, -7, 12), 3, 1900, "#ffdcae"); area((10, 6, 10), 6, 500, "#b7d6ff")
camera((11.5, -11.5, 10.6), (0, 0, 2.55), 46, (1.5, -1.5, .3), .16)


def pose(p):
    for e, t, k in T:
        s = p * .5 + t * .5 - k * .47 / LEN; (x, y), (x2, y2) = on(s), on(s + .004); put(e, (x, y, .275), (0, 0, atan2_(y2 - y, x2 - x)))
    for i, o in enumerate(puff):
        t, a = i % 2, ((i // 2) / 6 + p * 2) % 1; x, y = on(p * .5 + t * .5 - a * .25 + .14 / LEN); put(o, (x + .25 * a, y + .1 * a, .55 + .95 * a), None, .35 + 1.5 * a if a < .8 else (1.55 * (1 - a) / .2 + .01))
    sail.rotation_euler = (0, 0, TAU * p * .5); boat.rotation_euler = (.08 * sin(TAU * p), .06 * sin(TAU * p + 1), .5); boat.location = (-.2 + .1 * sin(TAU * p), -1.35, .03 + .01 * sin(TAU * 2 * p))


run(pose, 48, bounces=3)
