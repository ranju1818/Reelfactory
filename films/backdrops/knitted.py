"""Knitted World: a fox, hills and a winter sky where every stitch is a real loop of twisted yarn. Snow is wool too; only the eyes are hard."""
from craft import *

wool = mat("wool", rough=.92, attr=True, sheen=.45, spec=.12, bump=.25, scale=60)
fuzz = lambda n, c: mat(n, c, .95, sheen=.6, bump=1, scale=26, spec=.1, detail=4)
NAVY, SKY2, CREAM, RED, OR, DK, GR, GR2 = "#22406e", "#2e5487", "#f3e8d3", "#c63d33", "#e0702a", "#3a2723", "#2f6b52", "#3f8465"
flat = lambda x0, z0, w, h, y: (lambda u, v: np.stack([x0 + w * u, np.full_like(u, y), z0 + h * v], -1))
# the sky: plain knitting where words go, small stars, and a band of nordic pattern above the hills
FLAKE = ["..#.#..", "...#...", "#..#..#", ".#####.", "#..#..#", "...#...", "..#.#.."]


def skyc(i, j):
    if 30 <= j < 32 or 43 <= j < 45: return CREAM
    if 34 <= j < 41: return CREAM if FLAKE[j - 34][(i % 10) % 10 if i % 10 < 7 else 0] == "#" and i % 10 < 7 else RED
    if 32 <= j < 43: return RED
    if j > 45 and hsh(i // 4, j // 5, 3) < .16 and i % 4 == 1 and j % 5 == 2: return CREAM
    return NAVY if j < 70 or (i + j) % 2 else SKY2


knit("sky", lambda u, v: flat(-4.6, -1.5, 9.2, 12.4, 3.6)(u, v), 50, 96, wool, skyc)


def hillf(cx, cy, rx, ry, h, z):
    return lambda u, v: np.stack([cx + rx * (2 * u - 1), cy - ry * (2 * v - 1) * -1, z + h * np.cos((2 * u - 1) * 1.45) * np.cos((2 * v - 1) * .8)], -1)


knit("hill1", hillf(-2.2, 2.3, 3.4, 1.3, 1.15, 0), 40, 18, wool, lambda i, j: "#dfe9f2" if (i + 2 * j) % 11 else "#b9cde2"); knit("hill2", hillf(2.3, 1.9, 3.3, 1.3, .95, 0), 40, 18, wool, lambda i, j: "#eef3f7" if (i - 2 * j) % 11 else "#c6d6e6"); knit("snow", hillf(0, -.7, 5.0, 2.7, .55, -.35), 62, 38, wool, lambda i, j: "#f6f3ec" if (i % 12, j % 10) not in ((3, 4), (4, 5), (5, 4), (4, 3)) else "#c9d9e8")


def tree(x, y, z, s, k):
    e = empty("tree", (x, y, z)); e.scale = (s,) * 3; tube("tr", [(0, 0, -.2), (0, 0, .4)], .12, fuzz("trunk", "#7a4a2e"), 12, parent=e)
    for q, (r, h, zz) in enumerate(((.85, 1.05, .25), (.65, .95, .85), (.45, .85, 1.4))): knit("cone", (lambda r, h, zz: lambda u, v: np.stack([(r * (1 - v * .97)) * np.cos(TAU * u), (r * (1 - v * .97)) * np.sin(TAU * u), zz + h * v], -1))(r, h, zz), int(30 * r / .85), 11, wool, lambda i, j: CREAM if j == 0 or (j == 4 and i % 2) else (GR, GR2)[k], parent=e)
    put(ball("pom", fuzz("pom%d%d" % (k, int(x * 10)), RED), .14, .15, 1, 24, parent=e), (0, 0, 2.3)); return e


TR = [tree(-2.55, 1.6, .75, .95, 0), tree(2.75, 1.5, .6, 1.05, 1), tree(-1.55, 2.3, 1.0, .7, 1), tree(1.75, 2.5, .85, .72, 0)]
# the fox
fox = empty("fox", (0, -.75, .12)); body = empty("body", parent=fox)
egg = lambda rx, ry, rz, top=0: (lambda u, v: (lambda a, k: np.stack([rx * k * np.sin(a) * np.cos(TAU * u), ry * k * np.sin(a) * np.sin(TAU * u), -rz * np.cos(a)], -1))(np.pi * (.03 + .94 * v), 1 - top * (v - .5)))
front = lambda i, n, w: abs(((i / n + .25) % 1) - .5) < w  # stitches that face the camera (-y)
put(knit("belly", egg(.78, .7, .95, .55), 44, 26, wool, lambda i, j: CREAM if front(i + 22, 44, .16) and 3 < j < 22 else OR, parent=body), (0, 0, .85))
head = empty("head", (0, -.12, 2.05), body); knit("skull", egg(.88, .76, .68), 48, 20, wool, lambda i, j: CREAM if front(i + 24, 48, .19 - .012 * max(0, j - 7)) and j < 11 else OR, parent=head)
put(knit("snout", lambda u, v: np.stack([.34 * (1 - v * .75) ** .8 * np.cos(TAU * u), .28 * (1 - v * .75) ** .8 * np.sin(TAU * u), .5 * v], -1), 20, 8, wool, lambda i, j: CREAM, parent=head), (0, -.62, -.16), (radians(98), 0, 0)); put(ball("nose", mat("nose", "#1c1214", .15, coat=1), .095, 0, 0, 24, parent=head), (0, -1.13, -.09), scale=(1.25, .8, .85))
EAR = []
for s in (-1, 1):
    e = empty("ear", (s * .52, .05, .42), head); EAR.append((e, s)); knit("ear", lambda u, v: np.stack([.33 * (1 - v * .96) * np.cos(TAU * u), .17 * (1 - v * .96) * np.sin(TAU * u), .72 * v], -1), 20, 11, wool, lambda i, j: DK if j > 7 else (CREAM if front(i + 10, 20, .17) else OR), parent=e)
bead = mat("bead", "#0d0a0c", .05, coat=1); EY = []
for s in (-1, 1): EY.append(put(ball("eye", bead, .115, 0, 0, 32, parent=head), (s * .34, -.66, .12))); put(ball("ck", fuzz("ck%d" % s, "#ef9a7c"), .12, .1, 2, 20, parent=head), (s * .56, -.55, -.12), scale=(1, .5, .8))
torus = lambda R, r: (lambda u, v: np.stack([(R + r * np.cos(TAU * v)) * np.cos(TAU * u), (R + r * np.cos(TAU * v)) * np.sin(TAU * u), r * .85 * np.sin(TAU * v)], -1))
put(knit("scarf", torus(.52, .19), 40, 12, wool, lambda i, j: "#2f9c95" if (i // 4) % 2 else CREAM, parent=body), (0, -.04, 1.52)); end = empty("end", (.32, -.62, 1.48), body); knit("tail", lambda u, v: np.stack([.17 * np.cos(TAU * u), .06 * np.sin(TAU * u), -.75 * v], -1), 12, 13, wool, lambda i, j: "#2f9c95" if (j // 3) % 2 else CREAM, parent=end)
[tube("fr", [(q * .05, 0, -.74), (q * .055, -.01, -.9)], .02, fuzz("fr%d" % q, CREAM), 6, parent=end) for q in (-3, -1, 1, 3)]
for s in (-1, 1): put(knit("paw", egg(.2, .3, .17), 18, 9, wool, lambda i, j: DK, parent=fox), (s * .34, -.72, .2)); put(knit("leg", lambda u, v: np.stack([.15 * np.cos(TAU * u), .15 * np.sin(TAU * u), .75 * v], -1), 14, 13, wool, lambda i, j: DK if j < 7 else OR, parent=fox), (s * .3, -.55, .2), (-.12, 0, 0))
tl = empty("tl", (.55, .15, .35), fox); CV = lambda v: (1.25 * np.sin(v * 1.7), -.1 - .5 * v, 1.7 * v ** 1.6 + .05); knit("brush", lambda u, v: (lambda c, r: np.stack([c[0] + r * np.cos(TAU * u) * np.cos(v * 1.2), c[1] + r * np.sin(TAU * u), c[2] - r * np.cos(TAU * u) * np.sin(v * 1.2 + .3)], -1))(CV(v), .06 + .36 * np.sin(np.pi * np.clip(v * .93 + .07, 0, 1)) ** .8), 26, 26, wool, lambda i, j: CREAM if j > 18 - (i % 2) else OR, parent=tl)
SN = [ball("flake", fuzz("fl%d" % i, "#ffffff"), .07 + .07 * hsh(i, 1), .2, i, 18) for i in range(22)]
sky("#5a7196", .5); area((-5, -6, 8), 2.0, 850, "#ffd9ac", (0, 0, 2)); area((5, 2.5, 6.5), 1.6, 620, "#ffe9cf", (0, -.5, 1.8)); area((6, -7, 4), 3, 170, "#9dbdff", (0, 0, 2)); area((0, -2, 11), 5, 300, "#dfe9ff", (0, 3.6, 7))
camera((0, -12.2, 3.1), (0, 0, 4.15), 45, (0, -1.4, 1.8), 1.1)


def pose(p):
    w = TAU * p; i = int(p * 36 + 1e-6); body.scale = (1 + .012 * sin(w * 2), 1 + .012 * sin(w * 2), 1 - .012 * sin(w * 2)); head.rotation_euler = (-.13 + .04 * sin(w * 2 + .5), .08 * sin(w), .16 * sin(w + .4))
    for e, s in EAR: e.rotation_euler = (.12, s * (.3 + (.22 * sin((p - .3) * 60) if .3 < p < .42 and s > 0 else 0)), 0)
    for e in EY: e.scale = (1, 1, {25: .45, 26: .1, 27: .1, 28: .5}.get(i, 1))
    tl.rotation_euler = (0, .13 * sin(w + 1), .1 * sin(w)); end.rotation_euler = (.12 + .1 * sin(w * 2), .12 * sin(w), 0)
    for k, e in enumerate(TR): e.rotation_euler = (0, .02 * sin(w + k), 0)
    for k, o in enumerate(SN): a = (hsh(k, 2) + p * (1 + (k % 2))) % 1; o.location = (-3.3 + 6.6 * hsh(k, 3) + .2 * sin(w + k), -1.8 + 3.8 * hsh(k, 4), 8.6 - 8.4 * a); o.rotation_euler = (w, w + k, 0)


run(pose, 36, bounces=3)
