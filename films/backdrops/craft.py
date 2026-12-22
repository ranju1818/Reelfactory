"""Shared tools for the Blender backdrops. A scene builds its objects, then calls run(pose): pose(p) sets everything for loop phase p in 0..1,
and p = 1 must look like p = 0. Nothing is keyed, so any frame can be rendered alone.
python scene.py --out DIR [--frames 0-35] [--percent 60] [--samples 16]"""
import os, sys, time
from math import cos, pi, radians, sin, sqrt
import bpy
import numpy as np
from mathutils import Matrix, Vector

TAU = 2 * pi
A = sys.argv[1:] if "--" not in sys.argv else sys.argv[sys.argv.index("--") + 1:]
opt = lambda k, d: type(d)(A[A.index(k) + 1]) if k in A else d
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def hsh(*k):
    h = 2166136261
    for x in k:
        h = ((h ^ (int(x) + 7919)) * 16777619) & 0xffffffff
        h ^= h >> 13
    return ((h * 0x5bd1e995) & 0xffffffff) / 2 ** 32


def lin(h, k=1.0):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(min(1, k * (x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4)) for x in c) + (1,)


def mat(name, colour="#ffffff", rough=.6, metal=0, bump=0, scale=8, vary=0, glow=0, sheen=0, coat=0, trans=0, ior=1.5, attr=False, aniso=0, spec=.5, detail=2):
    """one principled material: colour that is never perfectly even, and a surface that is never perfectly flat"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]; c = lin(colour)
    for k, v in (("Base Color", c), ("Roughness", rough), ("Metallic", metal), ("Sheen Weight", sheen), ("Coat Weight", coat), ("Transmission Weight", trans), ("IOR", ior), ("Anisotropic", aniso), ("Specular IOR Level", spec)):
        p.inputs[k].default_value = v
    if glow:
        p.inputs["Emission Color"].default_value = c; p.inputs["Emission Strength"].default_value = glow
    src = None
    if attr:
        a = n.new("ShaderNodeVertexColor"); a.layer_name = "Col"; src = a.outputs[0]; l.new(src, p.inputs["Base Color"])
    if vary or bump:
        co = n.new("ShaderNodeTexCoord").outputs["Object"]
    if vary:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale * .3; t.inputs["Detail"].default_value = detail; l.new(co, t.inputs["Vector"])
        h = n.new("ShaderNodeHueSaturation"); r = n.new("ShaderNodeMapRange"); r.inputs[1].default_value, r.inputs[2].default_value = .3, .7; r.inputs[3].default_value, r.inputs[4].default_value = 1 - vary, 1 + vary
        l.new(t.outputs[0], r.inputs[0]); l.new(r.outputs[0], h.inputs["Value"])
        if src: l.new(src, h.inputs["Color"])
        else: h.inputs["Color"].default_value = c
        l.new(h.outputs[0], p.inputs["Base Color"])
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.noise_dimensions = "4D"; t.name = "boil"; t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; l.new(co, t.inputs["Vector"])
        b = n.new("ShaderNodeBump"); b.inputs["Strength"].default_value = bump; b.inputs["Distance"].default_value = .05; l.new(t.outputs[0], b.inputs["Height"]); l.new(b.outputs[0], p.inputs["Normal"])
    return m


def mesh(name, v, f, m, smooth=True, parent=None, bevel=0, col=None, seg=2):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(), [], np.asarray(f).tolist() if isinstance(f, np.ndarray) else f); me.materials.append(m)
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if col is not None:
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.asarray(col, dtype=np.float32).ravel())
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.parent = parent
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width, b.segments, b.limit_method, b.angle_limit = bevel, seg, "ANGLE", radians(40)
        me.polygons.foreach_set("use_smooth", [False] * len(me.polygons))
        for q in me.polygons: q.use_smooth = False
    return o


def copy(o, parent=None):
    q = o.copy(); sc.collection.objects.link(q); q.parent = parent or o.parent; return q


def empty(name="e", loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); sc.collection.objects.link(o); o.location = loc; o.parent = parent; return o


def put(o, loc=None, rot=None, scale=None):
    if loc is not None: o.location = loc
    if rot is not None: o.rotation_euler = rot
    if scale is not None: o.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    return o


def lathe(name, prof, m, seg=64, **k):
    n = len(prof); v = [(r * cos(TAU * j / seg), r * sin(TAU * j / seg), z) for j in range(seg) for r, z in prof]
    return mesh(name, v, [(j * n + i, ((j + 1) % seg) * n + i, ((j + 1) % seg) * n + i + 1, j * n + i + 1) for j in range(seg) for i in range(n - 1)], m, **k)


def ball(name, m, r=1, lump=0, seed=0, seg=40, squash=1, **k):
    """a ball somebody rolled by hand"""
    v, f = [], []; n = seg // 2
    for i in range(n + 1):
        for j in range(seg):
            a, b = pi * i / n, TAU * j / seg; d = np.array((sin(a) * cos(b), sin(a) * sin(b), cos(a)))
            w = 1 + lump * sum(sin(d @ np.array([hsh(seed, q, 1) - .5, hsh(seed, q, 2) - .5, hsh(seed, q, 3) - .5]) * (5 + q * 2) + q) for q in range(1, 5)) / 2
            v.append(d * r * w * (1, 1, squash))
    for i in range(n):
        for j in range(seg): f.append((i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg))
    return mesh(name, v, f, m, **k)


def tube(name, pts, r, m, seg=12, closed=False, **k):
    """a round rod along a path; r is a number or one number per point"""
    P = [Vector(p) for p in pts]; n = len(P); R = r if hasattr(r, "__len__") else [r] * n; v, up = [], None
    for i in range(n):
        t = (P[(i + 1) % n if closed else min(i + 1, n - 1)] - P[(i - 1) % n if closed else max(i - 1, 0)]).normalized()
        up = (t.orthogonal() if up is None else (up - t * up.dot(t))).normalized(); s = t.cross(up)
        v += [P[i] + (up * cos(TAU * j / seg) + s * sin(TAU * j / seg)) * R[i] for j in range(seg)]
    f = [(i * seg + j, i * seg + (j + 1) % seg, ((i + 1) % n) * seg + (j + 1) % seg, ((i + 1) % n) * seg + j) for i in range(n if closed else n - 1) for j in range(seg)]
    if not closed: f += [tuple(range(seg))[::-1], tuple((n - 1) * seg + j for j in range(seg))]
    return mesh(name, v, f, m, **k)


def plate(name, outline, m, h=.1, holes=(), bevel=.01, **k):
    """a flat shape cut from sheet: outline and holes are lists of (x, y); thickness h along z"""
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = h / 2; cu.bevel_depth = bevel; cu.bevel_resolution = 1
    for ring in (outline, *holes):
        s = cu.splines.new("POLY"); s.points.add(len(ring) - 1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, ring): q.co = (x, y, 0, 1)
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o); o.parent = k.get("parent"); return o


circle = lambda x, y, r, n=32: [(x + r * cos(TAU * i / n), y + r * sin(TAU * i / n)) for i in range(n)]
rect = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def area(loc, size, watts, colour="#ffffff", at=(0, 0, 0)):
    l = bpy.data.lights.new("a", "AREA"); l.size, l.energy, l.color = size, watts, lin(colour)[:3]; o = bpy.data.objects.new("a", l); o.location = loc
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); sc.collection.objects.link(o); return o


def spot(loc, watts, colour="#ffffff", size=.1):
    l = bpy.data.lights.new("p", "POINT"); l.energy, l.color, l.shadow_soft_size = watts, lin(colour)[:3], size; o = bpy.data.objects.new("p", l); o.location = loc; sc.collection.objects.link(o); return o


def sky(colour="#202028", k=1.0, top=None):
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = lin(colour); w.node_tree.nodes["Background"].inputs[1].default_value = k


def camera(loc, at, lens=50, focus=None, fstop=0):
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(c); sc.camera = c; c.data.lens = lens; c.data.sensor_fit = "VERTICAL"; c.data.sensor_height = 36; c.location = loc
    d = Vector(at) - Vector(loc); c.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if fstop: c.data.dof.use_dof = True; c.data.dof.aperture_fstop = fstop; c.data.dof.focus_distance = (Vector(focus) - Vector(loc)).length if focus else d.length
    return c


def glass(name, tint="#ffffff", milk=0, rough=.0, ior=1.45, heat=False):
    """clear coloured glass that lets tinted light through its own shadow; heat=True adds a glow band that follows the value node 'front' up the z axis"""
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]; c = lin(tint)
    p.inputs["Base Color"].default_value = c; p.inputs["Roughness"].default_value = rough; p.inputs["Transmission Weight"].default_value = 1 - milk; p.inputs["IOR"].default_value = ior; p.inputs["Coat Weight"].default_value = .3
    t = n.new("ShaderNodeBsdfTransparent"); t.inputs[0].default_value = tuple(.25 + .75 * x for x in c[:3]) + (1,); lp = n.new("ShaderNodeLightPath"); mx = n.new("ShaderNodeMixShader")
    l.new(lp.outputs["Is Shadow Ray"], mx.inputs[0]); l.new(p.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], n["Material Output"].inputs[0])
    if heat:
        g = n.new("ShaderNodeNewGeometry"); s = n.new("ShaderNodeSeparateXYZ"); l.new(g.outputs["Position"], s.inputs[0]); f = n.new("ShaderNodeValue"); f.name = "front"
        def op(o, *k):
            q = n.new("ShaderNodeMath"); q.operation = o
            for i, x in enumerate(k):
                if isinstance(x, (int, float)): q.inputs[i].default_value = x
                else: l.new(x, q.inputs[i])
            return q.outputs[0]
        d = op("SUBTRACT", s.outputs[2], f.outputs[0]); e = op("POWER", 2.718, op("MULTIPLY", op("MULTIPLY", d, d), -5.0)); l.new(op("MULTIPLY", e, .62), p.inputs["Emission Strength"]); p.inputs["Emission Color"].default_value = lin("#ff5208")
    return m


def knit(name, surf, nu, nv, m, colour, size=1.0, parent=None):
    """real stitches on any surface: surf(u, v) gives points for arrays u, v in 0..1; every cell gets two twisted legs of yarn that make a V"""
    R, G = 7, 8; s = np.linspace(0, 1, R)[:, None]; a = np.linspace(0, TAU, G, endpoint=False)[None, :]; legs = []
    fat = np.sin(np.pi * np.clip(s * .94 + .03, 0, 1)) ** .42
    for sg in (-1, 1):
        cx, cy = sg * (.05 + .36 * s ** .8), -.62 + 1.32 * s; ply = 1 + .13 * np.cos(3 * a + sg * s * 9); r = .235 * fat * ply * size
        legs.append(np.stack([cx + r * np.cos(a), cy + r * np.cos(a) * -sg * .25 + 0 * a, (.16 * np.sin(np.pi * s) + r * np.sin(a) * 1.0)], -1).reshape(-1, 3))
    T = np.concatenate(legs); k = len(T); I, J = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); I, J = I.ravel()[:, None], J.ravel()[:, None]
    U, V = (I + .5 + T[None, :, 0]) / nu, (J + .5 + T[None, :, 1]) / nv; P = surf(U, V); e = 1e-3; du, dv = surf(U + e, V) - P, surf(U, V + e) - P; N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    w = np.minimum(np.linalg.norm(du, axis=-1) / e / nu, np.linalg.norm(dv, axis=-1) / e / nv * 1.6)[..., None]; P = P + N * T[None, :, 2:3] * w
    fc = [(L * R * G + i * G + j, L * R * G + i * G + (j + 1) % G, L * R * G + (i + 1) * G + (j + 1) % G, L * R * G + (i + 1) * G + j) for L in range(2) for i in range(R - 1) for j in range(G)]
    F = (np.array(fc)[None] + (np.arange(nu * nv) * k)[:, None, None]).reshape(-1, 4); C = np.ones((nu * nv, k, 4)); base = np.array([lin(colour(int(i), int(j))) for i, j in zip(I[:, 0], J[:, 0])]); jit = np.array([.9 + .2 * hsh(int(i), int(j), 5) for i, j in zip(I[:, 0], J[:, 0])])
    C[..., :3] = (base[:, :3] * jit[:, None])[:, None]; return mesh(name, P.reshape(-1, 3), F, m, col=C.reshape(-1, 4), parent=parent)


def run(pose, n=36, bounces=4, glass=0, look="AgX - Medium High Contrast", view="AgX", exposure=0, blur=0):
    r, c = sc.render, sc.cycles if hasattr(sc, "cycles") else None; r.engine = "CYCLES"; c = sc.cycles
    c.device = "CPU"; c.samples = opt("--samples", 16); c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = max(bounces, glass); c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 2, bounces if glass else 2, glass, 8; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.seed = 3
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, opt("--percent", 60); r.use_persistent_data = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGB"
    sc.view_settings.view_transform = view; sc.view_settings.look = look if view == "AgX" else "None"; sc.view_settings.exposure = exposure
    out = os.path.abspath(opt("--out", "renders")); os.makedirs(out, exist_ok=True); a, _, b = opt("--frames", "0-%d" % (n - 1)).partition("-")
    todo = [int(x) for x in a.split(",") if x] if not b else range(int(a), int(b) + 1)
    for f in todo:
        path = os.path.join(out, "f_%04d.png" % f)
        if os.path.exists(path) and "--force" not in A: continue
        t = time.time(); pose(f / n); r.filepath = path; bpy.ops.render.render(write_still=True); print("FRAME %d %.1f s" % (f, time.time() - t), flush=True)
