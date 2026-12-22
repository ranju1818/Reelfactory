"""Pop-Up Book: a paper harbour town standing on an open book in a dark blue room. Light comes from behind the paper, through the cut windows."""
from craft import *

pap = lambda n, c, **k: mat(n, c, .86, 0, .25, 26, .07, spec=.15, **k)
C = {k: pap(k, v) for k, v in dict(page="#efe3c8", sea1="#2f7f93", sea2="#1f5f7c", sea3="#6fb2b5", red="#c8452f", ochre="#e2a545", cream="#f5e7c6", plum="#6d3b5e", rust="#a8512e", green="#4f7f5a", pine="#2f5c4d", moon="#fff0c2", night="#2f4a7d", cloud="#dfe6ee", ink="#28304a", pink="#d98a86").items()}
edge = mat("edge", "#fbf4e2", .9); cover = mat("cover", "#7c2230", .6, bump=.3, scale=40); table = mat("table", "#2a1c1a", .5, bump=.3, scale=6, vary=.25)
mesh("table", [(-20, -12, -.42), (20, -12, -.42), (20, 14, -.42), (-20, 14, -.42)], [(0, 1, 2, 3)], table, smooth=False)
book = empty("book"); LF = []
for s in (-1, 1):
    e = empty("leaf", parent=book); LF.append((e, s)); put(plate("cov", rect(.0, -2.0, 3.6, 2.35), cover, .07, bevel=.02, parent=e), (0 if s > 0 else 0, 0, -.33), (0, 0 if s > 0 else 0, 0)); e.scale = (s, 1, 1)
    for i in range(7): put(plate("pg", rect(.0, -1.9 + .008 * (i % 3), 3.45 - .012 * i, 2.25 - .01 * (i % 2)), edge if i < 6 else C["page"], .03, bevel=.004, parent=e), (0, 0, -.27 + .043 * i))
S = []
LAMP = mat("lamp", "#ffb347", .6, glow=2.2)


def sheet(name, y, outline, m, holes=(), h=.035, x=0, z=0, lag=0, amp=.03):
    """a printed sheet that stands on the page, hinged at its bottom edge"""
    e = empty(name, (x, y, z)); o = plate(name, outline, C[m], h, holes, .006, parent=e); o.rotation_euler = (pi / 2, 0, 0); S.append((e, lag, amp))
    for q in holes:  # lamp paper behind every cut window
        xs, ys = [a for a, _ in q], [b for _, b in q]
        if max(ys) - min(ys) > .1: g = plate("lamp", rect(min(xs) - .02, min(ys) - .02, max(xs) + .02, max(ys) + .02), LAMP, .006, bevel=0, parent=e); g.rotation_euler = (pi / 2, 0, 0); g.location = (0, h / 2 + .02, 0)
    return e


def onto(e, outline, m, dy=-.035, holes=(), at=(0, 0)):
    o = plate("bit", outline, C[m], .02, holes, .004, parent=e); o.rotation_euler = (pi / 2, 0, 0); o.location = (at[0], dy, at[1]); return o


hill = lambda x0, x1, f, n=60: [(x0, 0), (x1, 0)] + [(x1 + (x0 - x1) * i / n, f(x1 + (x0 - x1) * i / n)) for i in range(n + 1)]
win = lambda x, y, w=.09, h=.14: [(x - w / 2, y), (x + w / 2, y), (x + w / 2, y + h * .6)] + [(x + w / 2 * cos(a), y + h * .6 + w / 2 * sin(a)) for a in (pi * .25, pi * .5, pi * .75)] + [(x - w / 2, y + h * .6)]
# back: mountains and the moon
sheet("mtn", 1.55, hill(-3.2, 3.2, lambda x: 1.35 + .75 * abs(sin(x * 1.1 + .4)) + .25 * abs(sin(x * 2.7))), "night", lag=.1); sheet("mtn2", 1.3, hill(-3.1, 3.1, lambda x: .95 + .5 * abs(sin(x * 1.3 + 1.6)) + .16 * abs(sin(x * 3.3))), "plum", lag=.25)
moon = empty("moon", (1.15, 1.42, 4.6)); put(plate("m", circle(0, -1.6, .78, 64), C["moon"], .03, parent=moon), None, (pi / 2, 0, 0)); [put(plate("cr", circle(a, b - 1.6, r, 24), C["ochre"], .012, parent=moon), (0, -.025, 0), (pi / 2, 0, 0)) for a, b, r in ((-.25, .2, .14), (.2, -.1, .2), (.05, .42, .09), (-.35, -.3, .1))]
tube("thread", [(0, 0, 4), (0, 0, -.82)], .008, C["cream"], 6, parent=moon)
# castle: towers with cut windows
cas = [(-1.5, 0), (1.5, 0), (1.5, 1.1), (1.3, 1.1), (1.3, 1.2), (1.1, 1.2), (1.1, 1.1), (.95, 1.1), (.95, 1.75), (.45, 1.75), (.45, 1.25), (.3, 1.25), (.3, 2.3), (-.3, 2.3), (-.3, 1.25), (-.5, 1.25), (-.5, 1.6), (-1.0, 1.6), (-1.0, 1.0), (-1.2, 1.0), (-1.2, 1.1), (-1.5, 1.1)]
hs = [win(a, b) for a, b in ((-.12, 1.9), (.12, 1.9), (0, 1.55), (.6, 1.4), (.8, 1.4), (.7, 1.05), (-.85, 1.25), (-.65, 1.25), (-1.2, .55), (-.75, .7), (-.35, .85), (.35, .85), (.75, .6), (1.2, .7))] + [win(0, .02, .34, .55)]
e = sheet("castle", .85, cas, "cream", hs, lag=.4, x=-.35)
for a, b, w, h, m in ((0, 2.28, .8, .75, "red"), (.7, 1.73, .68, .6, "rust"), (-.75, 1.58, .68, .6, "red")): onto(e, [(a - w / 2, b), (a + w / 2, b), (a, b + h)], m); onto(e, [(a, b + h - .02), (a + .3, b + h + .1), (a, b + h + .2)], "ochre", 0)
# town row and its roofs
HX = [(-2.65, .55, .7, "ochre", "rust"), (-2.0, .62, .95, "pink", "plum"), (-1.35, .55, .7, "cream", "red"), (1.05, .6, .85, "pink", "rust"), (1.7, .58, 1.1, "ochre", "red"), (2.35, .62, .75, "cream", "plum")]
for i, (x, w, h, a, b) in enumerate(HX):
    e = sheet("house%d" % i, .28 - .06 * (i % 2), rect(-w / 2, 0, w / 2, h), a, [win(q, z, .1, .16) for q in (-.14, .14) for z in ([.14, .42, .7] if h > .9 else [.14, .42])], x=x, lag=.6 + .07 * i); onto(e, [(-w * .62, h - .03), (w * .62, h - .03), (0, h + .42)], b)
for i, (x, y, s, m) in enumerate(((-3.0, -.25, 1.1, "pine"), (-2.55, -.4, .85, "green"), (2.95, -.2, 1.15, "pine"), (2.5, -.42, .8, "green"), (-.95, .1, .7, "green"), (.62, .12, .75, "pine"))): sheet("tree", y, [(-.05 * s, 0), (.05 * s, 0), (.05 * s, .16 * s), (.34 * s, .16 * s), (.17 * s, .46 * s), (.26 * s, .46 * s), (.12 * s, .76 * s), (.18 * s, .76 * s), (0, 1.12 * s), (-.18 * s, .76 * s), (-.12 * s, .76 * s), (-.26 * s, .46 * s), (-.17 * s, .46 * s), (-.34 * s, .16 * s), (-.05 * s, .16 * s)], m, x=x, lag=.8 + .1 * i, amp=.05)
# the sea at the front, and the ship between two waves
wave = lambda k, h, ph: hill(-3.15, 3.15, lambda x: h + .13 * abs(sin(x * k + ph)) ** .7, 150)
W1, W2, W3 = sheet("w1", -.72, wave(3.2, .3, 0), "sea2", lag=1.0), sheet("w2", -1.12, wave(3.6, .22, 1), "sea1", lag=1.15), sheet("w3", -1.5, wave(4.0, .12, 2), "sea3", lag=1.3)
ship = empty("ship", (.55, -.93, .3)); q = lambda o, m, d=0, holes=(): put(plate("s", o, C[m], .03, holes, .005, parent=ship), (0, d, 0), (pi / 2, 0, 0))
q([(-.62, .05), (.55, .05), (.72, .36), (.5, .3), (-.5, .3), (-.75, .42)], "rust", 0, [circle(a, .19, .035, 14) for a in (-.3, -.1, .1, .3)]); q(rect(-.02, .3, .02, 1.45), "ink", .02); q([(.04, .42), (.62, .5), (.5, .85), (.04, 1.35)], "cream", -.03); q([(-.04, .45), (-.5, .52), (-.42, .85), (-.04, 1.15)], "red", -.03); q([(0, 1.43), (.26, 1.5), (0, 1.58)], "ochre")
CL = []
for i, (x, y, z, s, m) in enumerate(((-2.35, .9, 3.5, 1.0, "cloud"), (2.5, .5, 3.2, .8, "cloud"), (-1.1, 1.3, 4.05, .6, "cloud"))):
    e = empty("cloud", (x, y, z)); CL.append((e, x)); [put(plate("c", circle(a * s, b * s, r * s, 30), C[m], .03, parent=e), (0, -.03 * j, 0), (pi / 2, 0, 0)) for j, (a, b, r) in enumerate(((0, 0, .34), (.36, -.06, .25), (-.38, -.07, .27)))]; tube("th", [(0, 0, .2), (0, 0, 5)], .007, C["cream"], 6, parent=e)
star = lambda r: [((r if i % 2 == 0 else r * .45) * sin(TAU * i / 10), (r if i % 2 == 0 else r * .45) * cos(TAU * i / 10)) for i in range(10)]
ST = []
for i, (x, y, z, r) in enumerate(((-2.9, .4, 5.6, .16), (-1.9, 1.0, 5.0, .13), (2.75, .8, 5.3, .15), (.1, 1.3, 4.7, .1), (2.05, .2, 6.2, .12), (-2.3, .1, 6.9, .14), (3.0, .4, 7.1, .13))): e = empty("star", (x, y, z)); ST.append(e); put(plate("st", star(r), C["ochre"], .025, parent=e), None, (pi / 2, 0, 0)); tube("th", [(0, 0, r), (0, 0, 6)], .006, C["cream"], 6, parent=e)
warm = [spot((x, y, z), w, "#ffb45c", .12) for x, y, z, w in ((-.35, 1.08, 1.5, 26), (-1.0, 1.08, .7, 16), (.6, 1.08, .8, 16), (-2.0, .52, .5, 12), (1.7, .52, .55, 13), (2.6, .5, .4, 8), (-2.8, .5, .4, 8))]
POWER = [l.data.energy for l in warm]
moonl = spot((1.15, 1.2, 3.5), 14, "#ffe9b0", .5)
sky("#16254f", .55); area((-5, -6, 7), 2.5, 420, "#ffd3a0", (0, 0, .8)); area((6, -3, 6), 3, 160, "#7fa6ff"); area((0, 5, 6), 3, 160, "#6f8fff", (0, 0, 1))
camera((0, -10.6, 4.75), (0, 0, 3.05), 46, (0, -.4, .9), .8)


def pose(p):
    w = TAU * p
    for e, s in LF: e.rotation_euler = (0, -s * (.045 + .018 * sin(w)) * 1, 0)
    for e, lag, amp in S: e.rotation_euler = (amp * sin(w - lag * 2.2) - .02, 0, 0)
    for i, e in enumerate((W1, W2, W3)): e.location.x = (.11, -.13, .1)[i] * sin(w + i)
    ship.rotation_euler = (0, .11 * sin(w + .6), 0); ship.location.z = .27 + .05 * sin(w * 2); ship.location.x = .55 + .12 * sin(w - .5); moon.rotation_euler = (0, .035 * sin(w), .12 * sin(w + 1))
    for i, (e, x) in enumerate(CL): e.location.x = x + .12 * sin(w + i * 2); e.rotation_euler = (0, 0, .2 * sin(w + i))
    for i, e in enumerate(ST): e.rotation_euler = (0, 0, .7 * sin(w + i * 1.7))
    for i, (l, k) in enumerate(zip(warm, POWER)): l.data.energy = k * (1 + .1 * sin(w * 3 + i * 2) * sin(w * 2 + i))


run(pose, 36, bounces=4)
