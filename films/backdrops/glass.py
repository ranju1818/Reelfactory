"""Blown Glass: a small garden of glass flowers. Heat runs up from the root as an orange glow, the petals open a little as it passes, then cool."""
from craft import *

sm = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(min(1, max(0, (x - a) / (b - a))))


def petal(L, Wd, m, parent, thick=.05, curl=1.1, cup=.45, tip=.5, nu=22, nv=12):
    """a closed solid leaf of glass: thick in the middle, thin at the rim"""
    V = []
    for side in (1, -1):
        for i in range(nu + 1):
            u = i / nu; a = curl * u ** 1.4; x = L * (u - .22 * curl * u ** 3); z = L * .55 * curl * u ** 2 * .8; wd = Wd * sin(pi * min(1, u ** tip * .93 + .04)) ** .75
            for j in range(nv + 1):
                v = 2 * j / nv - 1; t = thick * (1 - v ** 4) * (1 - u ** 6) * .5 + .004; n = (-sin(a), cos(a)); q = cup * wd * v * v; r = .018 * sin(v * 9 + u * 3) * u
                V.append((x + n[0] * (q + r + side * t), wd * v, z + n[1] * (q + r + side * t)))
    k, o = nv + 1, (nu + 1) * (nv + 1); F = []
    for i in range(nu):
        for j in range(nv): F += [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1), (o + i * k + j + 1, o + (i + 1) * k + j + 1, o + (i + 1) * k + j, o + i * k + j)]
        F += [(i * k, o + i * k, o + (i + 1) * k, (i + 1) * k), (i * k + nv, (i + 1) * k + nv, o + (i + 1) * k + nv, o + i * k + nv)]
    F += [(j, j + 1, o + j + 1, o + j) for j in range(nv)] + [(nu * k + j + 1, nu * k + j, o + nu * k + j, o + nu * k + j + 1) for j in range(nv)]
    return mesh("petal", V, F, m, parent=parent)


Gm = {k: glass(k, c, milk, heat=True) for k, c, milk in (("rose", "#ff5a86", .12), ("amber", "#ffa62b", .1), ("blue", "#3f7dff", .1), ("violet", "#a45cff", .12), ("teal", "#27c9b0", .1), ("green", "#3fae5f", .08), ("clear", "#e9fbf2", .0))}
gold = mat("gold", "#f0bf62", .22, 1)
FL = []


def flower(x, y, h, lean, m, m2, r, n=7, kind=0):
    pts = [(x + lean * (i / 24) ** 1.8 + .07 * sin(i * .35 + x), y, .02 + h * i / 24) for i in range(25)]; tube("stem", pts, [.075 - .03 * i / 24 for i in range(25)], Gm["green"], 14)
    e = empty("head", pts[-1]); e.rotation_euler = (radians(24), lean * .5, x); rings = []
    for ring, (cnt, L, W, tilt, mm) in enumerate(((n, r, r * .36, .25, m), (n - 2, r * .72, r * .3, .85, m2))):
        for i in range(cnt): q = empty("q", (0, 0, 0), e); q.rotation_mode = "ZYX"; petal(L, W, Gm[mm], q, .06 + .02 * ring, 1.15 - .3 * kind).location.x = .07; rings.append((q, TAU * (i + .5 * ring) / cnt, tilt))
    ball("core", Gm["amber"], .15, .05, 1, 28, parent=e).location.z = .1; [put(ball("bead", gold, .028, 0, 0, 12, parent=e), (.12 * cos(i * 2.4), .12 * sin(i * 2.4), .23 + .02 * (i % 3))) for i in range(9)]
    for i, (z, s) in enumerate(((.3, 1), (.5, -1))): b = pts[int(24 * z)]; o = petal(.8 * r + .25, .17, Gm["teal" if i else "green"], None, .06, .9, .3); o.location = b; o.rotation_euler = (0, -.75, (0 if s > 0 else pi) + .5 * sin(x * 3) - .3)
    FL.append((e, rings, pts[-1][2], x))


flower(0, 0, 3.3, .12, "rose", "amber", 1.12, 8); flower(-1.35, .35, 2.35, -.28, "blue", "violet", .92, 7); flower(1.4, .25, 2.55, .25, "amber", "rose", .92, 7); flower(-.62, -.75, 1.25, -.2, "teal", "blue", .66, 6, 1); flower(.85, -.8, 1.15, .22, "violet", "rose", .64, 6, 1); flower(2.35, .9, 1.6, .15, "teal", "amber", .7, 6); flower(-2.3, .95, 1.55, -.2, "rose", "violet", .7, 6)
for i in range(13): x, y = -2.7 + 5.4 * hsh(i, 1), -1.7 + 1.1 * hsh(i, 2); r = .09 + .13 * hsh(i, 3); put(ball("drop", Gm[("clear", "blue", "amber", "rose", "teal")[i % 5]], r, 0, 0, 28, .72), (x, y, r * .72 + .01))
BU = [put(ball("bub", Gm["clear"], .05 + .09 * hsh(i, 5), 0, 0, 24)) for i in range(9)]
stone = mat("stone", "#d8c3ab", .55, bump=.25, scale=7, vary=.1, coat=.15, detail=5); lathe("slab", [(.001, 0), (4.3, 0), (4.42, -.06), (4.42, -.5)], stone, 120)
mesh("wall", [(-14, 5, -4), (14, 5, -4), (14, 5, 16), (-14, 5, 16)], [(0, 1, 2, 3)], mat("wall", "#e9cdb0", .9, bump=.35, scale=3, vary=.08, detail=6), smooth=False); mesh("fl", [(-14, -9, -.5), (14, -9, -.5), (14, 5, -.5), (-14, 5, -.5)], [(0, 1, 2, 3)], mat("fl", "#cfae90", .8), smooth=False)
mesh("glowcard", [(-3.2, 4.6, .5), (3.2, 4.6, .5), (3.2, 4.6, 4.8), (-3.2, 4.6, 4.8)], [(0, 1, 2, 3)], mat("gc", "#fff1da", glow=.9), smooth=False).hide_render = True
sky("#f3dcc4", .5); area((-6, -3, 8), 1.6, 1100, "#fff0d8", (0, 0, 1)); area((5, 4, 6), 2.5, 700, "#ffd7b0", (0, 0, 1.8)); area((6, -6, 4), 1.4, 160, "#c9dcff", (0, 0, 2))
camera((0, -11.5, 3.6), (0, 0, 3.55), 44, (0, -.3, 2), .9)


def pose(p):
    w = TAU * p; front = -1.0 + 6.0 * p  # the glow starts below the slab and leaves above the flowers
    for m in Gm.values(): m.node_tree.nodes["front"].outputs[0].default_value = front
    for e, rings, z, x in FL:
        d = 6.0 * ((p - (z + 1) / 6 + .5) % 1 - .5) / 1.0; o = .16 * np.exp(-((d - .5) / .9) ** 2); e.rotation_euler = (radians(24) + .03 * sin(w + x), .06 * x + .03 * sin(w * 1 + x * 2), x)
        for q, a, tilt in rings: q.rotation_euler = (0, -tilt + o + .015 * sin(w * 2 + a), a)
    for i, o in enumerate(BU): a = (hsh(i, 1) + p) % 1; o.location = (-2.4 + 4.8 * hsh(i, 2) + .12 * sin(w + i), -.6 + 1.4 * hsh(i, 3), .4 + 6.8 * a); o.scale = (min(1, a * 6, (1 - a) * 6) + .001,) * 3


run(pose, 36, bounces=6, glass=14, view="Khronos PBR Neutral")
