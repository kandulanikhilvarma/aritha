"""Still life: the four things that travel round the loop, on a limewashed blue shelf.

blender -b --python art/shelf.py -- OUT.png WIDTH HEIGHT SAMPLES
"""
import bpy, math, random, sys
from mathutils import Vector, noise, Matrix

out, W, H, SAMPLES = sys.argv[sys.argv.index('--') + 1:][:4]
W, H, SAMPLES = int(W), int(H), int(SAMPLES)
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, rough=.6, metal=0, trans=0, bump=0, scale=8, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Coat Weight'].default_value = coat
    if trans:
        b.inputs['IOR'].default_value = 1.12
    if bump:
        c = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6
        p = n.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .02
        l.new(c.outputs['Object'], t.inputs['Vector']); l.new(t.outputs[0], p.inputs['Height']); l.new(p.outputs[0], b.inputs['Normal'])
    return m


def mesh(name, v, f, m, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(m)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(name, me); o.location = loc; scene.collection.objects.link(o)
    return o


def lathe(name, profile, m, loc, seg=56, wobble=0):
    v, f = [], []
    for i, (r, z) in enumerate(profile):
        for k in range(seg):
            a = 2 * math.pi * k / seg
            q = r * (1 + wobble * noise.noise(Vector((math.cos(a), math.sin(a), z * 2))))
            v.append((q * math.cos(a), q * math.sin(a), z))
        if i:
            f += [((i - 1) * seg + k, (i - 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg, i * seg + k) for k in range(seg)]
    return mesh(name, v, f, m, True, loc)


def blob(name, r, m, loc, amp=.12, squash=1, seed=0, freq=1.6):
    v, f, R, S = [], [], 14, 20
    for i in range(R + 1):
        for k in range(S):
            a, b = math.pi * i / R, 2 * math.pi * k / S
            d = Vector((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a) * squash))
            v.append(tuple(d * r * (1 + amp * noise.noise(d * freq + Vector((seed, seed, 0))))))
            if i:
                f.append(((i - 1) * S + k, i * S + k, i * S + (k + 1) % S, (i - 1) * S + (k + 1) % S))
    return mesh(name, v, f, m, True, loc)


wall = mat('wall', (.085, .20, .66), .95, bump=.55, scale=3)
ledge = mat('ledge', (.74, .77, .84), .9, bump=.5, scale=5)
X = (-3.75, -1.25, 1.25, 3.75)
mesh('wall', [(-14, .95, -4), (14, .95, -4), (14, .95, 9), (-14, .95, 9)], [(0, 1, 2, 3)], wall, False)
o = mesh('ledge', [(x, y, z) for z in (-.45, 0) for x, y in ((-14, -1.15), (14, -1.15), (14, 1), (-14, 1))], [(0, 1, 5, 4), (4, 5, 6, 7), (0, 1, 2, 3)], ledge, False)
bv = o.modifiers.new('b', 'BEVEL'); bv.width = .05; bv.segments = 3

# 1. Paddy sheaf, tied, with the grain heads falling over.
straw = [mat(f'straw{i}', c, .65) for i, c in enumerate(((.62, .42, .12), (.72, .52, .18), (.48, .36, .10)))]
grain = mat('grain', (.80, .50, .10), .5)
for i in range(230):
    a, q = random.random() * 6.283, math.sqrt(random.random())
    d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); v, f = [], []
    ht = random.uniform(1.5, 1.95)
    pts = []
    for j in range(13):
        t = j / 12; z = t * ht
        r = q * (.17 + .30 * (abs(t - .42) / .58) ** 1.5) if t > .42 else q * (.17 + .13 * ((.42 - t) / .42) ** 1.3)
        droop = q * max(0, t - .72) ** 2 * 3.2
        pts.append(d * (r + droop) + Vector((0, 0, z - droop * 1.25)))
    for p in pts:
        b = len(v); w = .011
        v += [tuple(p - s * w), tuple(p + d * w * .7), tuple(p + s * w)]
        if b:
            f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
    mesh('stalk', v, f, random.choice(straw), True, (X[0], 0, .01))
    if q > .3 and i % 2 == 0:
        for g in range(9):
            t = g / 9; k = 9 + t * 2.95; p = pts[int(k)].lerp(pts[min(12, int(k) + 1)], k % 1)
            blob('grain', .031, grain, tuple(p + Vector((X[0] + random.gauss(0, .022), random.gauss(0, .022), 0))), .1, 1.7, g)
rope = mat('rope', (.78, .70, .55), .9)
for z in (.74, .79, .84):
    ring = [(.215 + .024 * math.cos(b), z + .024 * math.sin(b)) for b in [2 * math.pi * k / 8 for k in range(9)]]
    lathe('tie', ring, rope, (X[0], 0, 0))

# 2. Brass bowl of soapnuts.
brass = mat('brass', (.88, .56, .16), .24, 1)
bowl = [(.0, .03), (.30, .03), (.33, 0), (.36, .03), (.34, .08), (.55, .20), (.74, .42), (.80, .62), (.83, .64), (.81, .66), (.77, .63), (.71, .44), (.52, .24), (.0, .14)]
lathe('bowl', bowl, brass, (X[1], 0, 0), 72)
nut = [mat(f'nut{i}', c, .30, coat=.5, bump=.35, scale=9) for i, c in enumerate(((.30, .10, .02), (.42, .16, .03), (.20, .06, .015)))]
placed = []
for layer, (z, rad, count) in enumerate(((.40, .52, 16), (.56, .60, 20), (.71, .50, 15), (.84, .32, 8), (.96, .12, 2))):
    tries = 0
    while count and tries < 900:
        tries += 1
        a, q = random.random() * 6.283, rad * math.sqrt(random.random())
        p = Vector((q * math.cos(a), q * math.sin(a), z + random.uniform(-.03, .03)))
        if all((p - e).length > .185 for e in placed):
            placed.append(p); count -= 1
            blob('nut', .125, random.choice(nut), (X[1] + p.x, p.y, p.z), .22, .92, tries, 2.4)
for dx, dy in ((-.93, -.42), (.90, -.55), (.72, -.86)):
    blob('nut', .125, random.choice(nut), (X[1] + dx, dy, .115), .22, .92, dx * 9, 2.4)

# 3. Jar of citrus peel, fermenting.
glass = mat('glass', (.95, .98, 1), .02, trans=1)
lathe('jar', [(0, .02), (.50, .02), (.56, .07), (.57, .2), (.57, 1.22), (.52, 1.36), (.42, 1.44), (.42, 1.58)], glass, (X[2], 0, 0), 72)
lathe('liquid', [(0, .05), (.49, .05), (.535, .1), (.54, .2), (.54, 1.10), (0, 1.10)], mat('liquid', (.96, .50, .07), .03, trans=.82), (X[2], 0, 0), 64)
peel = [mat(f'peel{i}', c, .5, bump=.4, scale=30) for i, c in enumerate(((.95, .33, .02), (.96, .58, .03), (.60, .62, .06)))]
for i in range(46):
    v, f = [], []; L, w, R0 = random.uniform(.5, 1.5), random.uniform(.05, .085), random.uniform(.11, .17)
    for a in range(13):
        for b in range(4):
            t = (a / 12 - .5) * L * 2; u = (b / 3 - .5) * 2 * w * (1 - (2 * a / 12 - 1) ** 4 * .8)
            v.append((R0 * math.cos(t), R0 * math.sin(t), u))
            if a and b:
                k = a * 4 + b; f.append((k - 5, k - 1, k, k - 4))
    a, q = random.random() * 6.283, .36 * math.sqrt(random.random())
    o = mesh('peel', v, f, random.choice(peel), True, (X[2] + q * math.cos(a), q * math.sin(a), random.uniform(.2, 1.06)))
    o.rotation_euler = [random.random() * 6.283 for _ in range(3)]
    o.modifiers.new('s', 'SOLIDIFY').thickness = .018
cotton = mat('cotton', (.90, .88, .84), .95, bump=.3, scale=60)
lathe('cover', [(0, 1.66), (.2, 1.655), (.38, 1.63), (.45, 1.57), (.455, 1.5), (.46, 1.46), (.50, 1.38), (.56, 1.30)], cotton, (X[2], 0, 0), 80, .10)
lathe('string', [(.462 + .018 * math.cos(b), 1.485 + .018 * math.sin(b)) for b in [2 * math.pi * k / 8 for k in range(9)]], rope, (X[2], 0, 0))

# 4. Clay pot of jeevamrit with a stirring stick and a seedling beside it.
clay = mat('clay', (.50, .17, .07), .85, bump=.35, scale=12)
lathe('pot', [(0, .0), (.28, .0), (.50, .14), (.70, .42), (.74, .66), (.66, .92), (.48, 1.08), (.43, 1.15), (.47, 1.24), (.58, 1.30), (.57, 1.34), (.44, 1.28), (.38, 1.16), (.43, 1.06), (.60, .90)], clay, (X[3], 0, 0), 72)
lathe('brew', [(0, 1.10), (.42, 1.10)], mat('brew', (.13, .10, .02), .12), (X[3], 0, 0))
lime = mat('limeband', (.88, .88, .86), .95)
for k in range(26):
    a = 2 * math.pi * k / 26
    blob('dot', .03, lime, (X[3] + .738 * math.cos(a), .738 * math.sin(a), .66), 0, 1)
wood = mat('wood', (.34, .20, .09), .75)
q = Vector((.42, .12, 1.3)).normalized().to_track_quat('Z', 'Y')
v = [tuple(q @ Vector((.032 * math.cos(k * .785), .032 * math.sin(k * .785), z))) for z in (.4, 2.0) for k in range(8)]
mesh('stick', v, [(k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k) for k in range(8)] + [tuple(range(8, 16))], wood, True, (X[3] - .22, 0, .55))

key = bpy.data.lights.new('key', 'SUN'); key.energy, key.color, key.angle = 4.2, (1, .84, .62), .03
ko = bpy.data.objects.new('key', key); ko.rotation_euler = (math.radians(52), 0, math.radians(-48)); scene.collection.objects.link(ko)
fill = bpy.data.lights.new('fill', 'AREA'); fill.energy, fill.color, fill.size = 260, (.75, .85, 1), 9
fo = bpy.data.objects.new('fill', fill); fo.location = (5, -8, 5); fo.rotation_euler = (Vector((0, 0, .6)) - fo.location).to_track_quat('-Z', 'Y').to_euler(); scene.collection.objects.link(fo)
scene.world = bpy.data.worlds.new('w'); scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, 1, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .45
cam = bpy.data.cameras.new('cam'); cam.lens = 62
co = bpy.data.objects.new('cam', cam); co.location = (0, -17.5, 2.9); co.rotation_euler = (Vector((0, 0, .86)) - co.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(co); scene.camera = co
r = scene.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H
c = scene.cycles; c.samples = SAMPLES; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True
c.max_bounces, c.transmission_bounces, c.glossy_bounces = 10, 8, 4; c.sample_clamp_indirect = 5
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .1
r.filepath = out; bpy.ops.render.render(write_still=True)
print('DONE')
