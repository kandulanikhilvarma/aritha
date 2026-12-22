"""Hero scene: washing drying across a paddy field at dawn. Everything is procedural.

blender -b --python art/field.py -- OUT_DIR WIDTH HEIGHT SAMPLES FIRST LAST [border]
Frames loop: frame N and frame N+FRAMES are identical.
"""
import bpy, math, os, random, sys, time
from mathutils import Vector, noise

out, W, H, SAMPLES, FIRST, LAST = sys.argv[sys.argv.index('--') + 1:][:6]
W, H, SAMPLES, FIRST, LAST = map(int, (W, H, SAMPLES, FIRST, LAST))
BORDER = 'border' in sys.argv
PORTRAIT = 'portrait' in sys.argv
FRAMES = 60
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection


def link(name, data):
    ob = bpy.data.objects.new(name, data)
    col.objects.link(ob)
    return ob


def mesh(name, verts, faces, mat=None, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if mat:
        me.materials.append(mat)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    return link(name, me)


def material(name, color, rough=0.8, trans=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    if trans:
        t = n.new('ShaderNodeBsdfTranslucent')
        t.inputs['Color'].default_value = (*color, 1)
        mix = n.new('ShaderNodeMixShader')
        mix.inputs[0].default_value = trans
        l.new(b.outputs[0], mix.inputs[1])
        l.new(t.outputs[0], mix.inputs[2])
        l.new(mix.outputs[0], n['Material Output'].inputs['Surface'])
    return m


def flat(name, color, strength=1.0):
    """Hazy distance: unlit colour, so far hills read as air."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*color, 1)
    e.inputs[1].default_value = strength
    l.new(e.outputs[0], n['Material Output'].inputs['Surface'])
    return m


# --- sky -------------------------------------------------------------------
SUN = Vector((0.20, 1.0, 0.085)).normalized()
world = bpy.data.worlds.new('dawn')
scene.world = world
world.use_nodes = True
n, l = world.node_tree.nodes, world.node_tree.links
geo = n.new('ShaderNodeTexCoord')
sep = n.new('ShaderNodeSeparateXYZ')
l.new(geo.outputs['Generated'], sep.inputs[0])
ramp = n.new('ShaderNodeValToRGB')
stops = [(0.0, (1.0, .50, .17)), (.045, (.93, .50, .33)), (.10, (.56, .49, .50)), (.19, (.12, .25, .60)), (.36, (.025, .07, .38)), (1, (.015, .04, .2))]
cr = ramp.color_ramp
while len(cr.elements) < len(stops):
    cr.elements.new(.5)
for e, (p, c) in zip(cr.elements, stops):
    e.position, e.color = p, (*c, 1)
l.new(sep.outputs['Z'], ramp.inputs[0])
dot = n.new('ShaderNodeVectorMath')
dot.operation = 'DOT_PRODUCT'
l.new(geo.outputs['Generated'], dot.inputs[0])
dot.inputs[1].default_value = SUN
clamp = n.new('ShaderNodeMath'); clamp.operation = 'MAXIMUM'; clamp.inputs[1].default_value = 0
l.new(dot.outputs['Value'], clamp.inputs[0])
last = ramp.outputs[0]
for power, color in ((26, (.75, .34, .08)), (420, (3.6, 2.2, 1.0))):
    p = n.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = power
    l.new(clamp.outputs[0], p.inputs[0])
    s = n.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs[0].default_value = color
    l.new(p.outputs[0], s.inputs['Scale'])
    a = n.new('ShaderNodeVectorMath'); a.operation = 'ADD'
    l.new(last, a.inputs[0]); l.new(s.outputs[0], a.inputs[1])
    last = a.outputs[0]
l.new(last, n['Background'].inputs[0])
n['Background'].inputs[1].default_value = 0.9

sun = bpy.data.lights.new('sun', 'SUN')
sun.energy, sun.color, sun.angle = 6.5, (1, .66, .36), .02
link('sun', sun).rotation_euler = (-SUN).to_track_quat('-Z', 'Y').to_euler()

# --- ground, water, bunds --------------------------------------------------
mud = material('mud', (.075, .05, .032), .95)
water = material('water', (.012, .02, .03), .035)
wn, wl = water.node_tree.nodes, water.node_tree.links
noi = wn.new('ShaderNodeTexNoise'); noi.inputs['Scale'].default_value = 2.2
bump = wn.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .035
wc = wn.new('ShaderNodeTexCoord')
wl.new(wc.outputs['Object'], noi.inputs['Vector'])
wl.new(noi.outputs[0], bump.inputs['Height'])
wl.new(bump.outputs[0], wn['Principled BSDF'].inputs['Normal'])
mesh('water', [(-90, -12, 0), (90, -12, 0), (90, 95, 0), (-90, 95, 0)], [(0, 1, 2, 3)], water)

LINE0, LINE1 = Vector((3.75, -4.7, 2.42)), Vector((-0.75, 2.6, 2.42))
along = (LINE1 - LINE0).normalized()
start, end = LINE0 - along * 6, LINE1 + along * 14
bunds = [([start.lerp(end, i / 30) for i in range(31)], .62)]
for y0, tilt in ((-1.2, .10), (4.8, -.06), (9.5, .07), (15.5, -.04), (24, .05), (36, -.03), (52, .02)):
    bunds.append(([Vector((x, y0 + tilt * x + .5 * math.sin(x * .35 + y0), 0)) for x in range(-46, 47)], .26 + y0 * .003))
for x0, lean, ya, yb in ((-5.2, .10, -1, 24), (7.5, .16, 4.5, 36), (-14, -.2, 5, 52), (19, .3, 9, 52), (1.5, -.06, 9.5, 52)):
    bunds.append(([Vector((x0 + lean * y + .3 * math.sin(y * .4), y, 0)) for y in range(int(ya), int(yb) + 1)], .24))
verts, faces, samples = [], [], []
for pts, width in bunds:
    base = len(verts)
    profile = [(-1, -.1), (-.8, .5), (-.4, .82), (0, .9), (.4, .82), (.8, .5), (1, -.1)]
    fine = [pts[i].lerp(pts[i + 1], k / 4) for i in range(len(pts) - 1) for k in range(4)]
    for i, p in enumerate(fine):
        t = (fine[min(i + 1, len(fine) - 1)] - fine[max(i - 1, 0)]); t.z = 0; t.normalize()
        side = Vector((t.y, -t.x, 0))
        samples.append((p.x, p.y, width))
        for a, h in profile:
            j = noise.noise(Vector((p.x * 2 + a, p.y * 2, 0))) * .16
            q = p + side * (a * width * (1 + j))
            verts.append((q.x, q.y, h * (.17 + j * .3)))
        if i:
            for k in range(6):
                a0 = base + (i - 1) * 7 + k
                faces.append((a0, a0 + 1, a0 + 8, a0 + 7))
mesh('bunds', verts, faces, mud, True)

# --- rice and grass, instanced from a few clumps ---------------------------
def clump(name, blades, height, spread, mat):
    v, f = [], []
    for _ in range(blades):
        a, r = random.random() * 6.283, random.random() * .035
        lean, h = random.uniform(.15, 1) * spread, height * random.uniform(.65, 1.1)
        d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)) * .0055
        b = len(v)
        for t in (0, .4, .75, 1):
            c = d * (r + lean * t * t) + Vector((0, 0, h * (t - .22 * t * t * lean / max(height, .1))))
            v += [c - s * (1.05 - t), c + s * (1.05 - t)]
        f += [(b + i, b + i + 1, b + i + 3, b + i + 2) for i in (0, 2, 4)]
    return mesh(name, v, f, mat)


def scatter(name, points, child):
    host = mesh(name, points, [])
    host.instance_type = 'VERTS'
    child.parent = host


cells = {}
for x, y, w in samples:
    cells.setdefault((int(x // 1), int(y // 1)), []).append((x, y, w))


def on_bund(x, y):
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for bx, by, w in cells.get((int(x // 1) + i, int(y // 1) + j), ()):
                if (bx - x) ** 2 + (by - y) ** 2 < (w + .1) ** 2:
                    return True
    return False


paddy = material('paddy', (.22, .42, .05), .5, .55)
near, mid, far = [[] for _ in range(6)], [[] for _ in range(4)], [[] for _ in range(4)]
y = -8.2
while y < 58:
    dist = y + 9.4
    step = .2 * (1 + dist / 13)
    half = dist * .72 + 1.5
    x = -half
    while x < half:
        px, py = x + random.gauss(0, step * .1), y + random.gauss(0, step * .1)
        if not on_bund(px, py) and random.random() > .03:
            random.choice(near if dist < 13 else mid if dist < 28 else far).append((px, py, -.02))
        x += step
    y += step * 1.15
for i, p in enumerate(near):
    scatter(f'near{i}', p, clump(f'cn{i}', 13, .36, .16, paddy))
for i, p in enumerate(mid):
    scatter(f'mid{i}', p, clump(f'cm{i}', 22, .46, .3, paddy))
for i, p in enumerate(far):
    scatter(f'far{i}', p, clump(f'cf{i}', 34, .55, .6, paddy))
grass = material('grass', (.10, .17, .03), .7, .45)
turf = [[] for _ in range(4)]
for x, y, w in samples:
    if y < 26 and abs(x) < (y + 9.4) * .75 + 2:
        for _ in range(int(9 * w / .3)):
            a, r = random.random() * 6.283, w * (1 - random.random() ** 2 * .75)
            random.choice(turf).append((x + math.cos(a) * r, y + math.sin(a) * r, .17 * .9 * (1 - (r / w) ** 2) - .01))
for i, p in enumerate(turf):
    scatter(f'turf{i}', p, clump(f'ct{i}', 9, .13, .09, grass))
print('POINTS', sum(map(len, near + mid + far + turf)))

# --- hills, palms, house ---------------------------------------------------
for k, (yy, hgt, c) in enumerate(((94, 11, (.50, .36, .42)), (86, 6.5, (.36, .27, .33)), (74, 3.0, (.17, .16, .19)))):
    v, f = [], []
    for i in range(161):
        x = -80 + i
        h = hgt * (.45 + .6 * abs(noise.noise(Vector((x * .035 + k * 9, k * 3.1, 0)))) + .16 * noise.noise(Vector((x * .5, k, 1))) * (k == 2) + .1 * noise.noise(Vector((x * .16, k, 4))))
        v += [(x, yy, -.1), (x, yy, h)]
        if i:
            f.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    mesh(f'hill{k}', v, f, flat(f'hill{k}', c, .62))

trunk, leaf = material('trunk', (.05, .035, .025), .9), material('leaf', (.03, .06, .018), .6, .3)


def palm(x, y, h, lean, seed):
    r = random.Random(seed)
    v, f = [], []
    for i in range(13):
        t = i / 12
        c = Vector((x + lean * t * t, y, h * t)); rad = .17 * (1 - .45 * t)
        v += [(c.x + rad * math.cos(a), c.y + rad * math.sin(a), c.z) for a in (0, 1.05, 2.09, 3.14, 4.19, 5.24)]
        if i:
            f += [((i - 1) * 6 + k, (i - 1) * 6 + (k + 1) % 6, i * 6 + (k + 1) % 6, i * 6 + k) for k in range(6)]
    mesh('trunk', v, f, trunk, True)
    top, v, f = Vector((x + lean, y, h)), [], []
    for i in range(19):
        a = i * 2.4 + r.random() * .4; up = r.uniform(-.25, 1.0); L = r.uniform(2.1, 2.9)
        d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0))
        prev = top
        for j in range(1, 23):
            t = j / 22
            p = top + d * (L * t * (1 - .12 * up)) + Vector((0, 0, L * (up * t - (1.05 + .35 * up) * t * t)))
            w = .62 * math.sin(min(1, t * 1.25 + .12) * 2.75)
            for sg in (-1, 1):
                b = len(v)
                tip = p + s * (sg * w) + d * .25 - Vector((0, 0, .32 * w + .05))
                v += [prev, p, tip]
                f.append((b, b + 1, b + 2))
            prev = p
    mesh('fronds', v, f, leaf)


for i, (x, y, h, lean) in enumerate(((-19.5, 31, 7.4, 1.0), (-17.6, 33, 5.9, -.9), (-22.6, 35, 6.6, .4), (-4.5, 47, 7.8, .8), (-3.1, 49, 9.0, -.6), (21, 38, 9.5, -1.3), (24, 42, 8, .9), (9.5, 56, 8.4, .5), (-29, 45, 9, 1))):
    palm(x, y, h, lean, i)


def box(name, x, y, z, sx, sy, sz, mat):
    v = [(x + a * sx, y + b * sy, z + c * sz) for c in (0, 1) for a, b in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]
    return mesh(name, v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat)


lime, tile, door = material('lime', (.24, .42, .80), .9), material('tile', (.30, .085, .035), .85), material('door', (.55, .30, .03), .7)
hx, hy = -16.5, 36
box('house', hx, hy, 0, 5.4, 3.4, 2.5, lime)
box('plinth', hx, hy, 0, 6.2, 4.2, .35, material('plinth', (.75, .74, .7), .9))
box('door', hx + .7, hy - 1.72, .35, .9, .06, 1.75, door)
box('window', hx - 1.3, hy - 1.72, 1.2, .8, .06, .75, door)
mesh('roof', [(hx - 3.2, hy - 2.5, 2.3), (hx + 3.2, hy - 2.5, 2.3), (hx + 2.4, hy, 4), (hx - 2.4, hy, 4), (hx - 3.2, hy + 2.5, 2.3), (hx + 3.2, hy + 2.5, 2.3)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], tile)

# --- washing line ----------------------------------------------------------
bamboo = material('bamboo', (.34, .22, .09), .6)


def rod(a, b, r, mat, name='rod'):
    a, b = Vector(a), Vector(b)
    q = (b - a).to_track_quat('Z', 'Y')
    v = [tuple(p + q @ Vector((r * math.cos(t * .785), r * math.sin(t * .785), 0))) for p in (a, b) for t in range(8)]
    mesh(name, v, [(k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k) for k in range(8)], mat, True)


for p in (LINE0, LINE1):
    rod((p.x, p.y, 0), (p.x + .03, p.y, 2.62), .035, bamboo)
length = (LINE1 - LINE0).length


def on_line(s):
    t = s / length
    p = LINE0.lerp(LINE1, t)
    p.z -= .11 * 4 * t * (1 - t)
    return p


rope = material('rope', (.5, .42, .3), .9)
for i in range(40):
    rod(on_line(length * i / 40), on_line(length * (i + 1) / 40), .008, rope, 'rope')


def cloth(name, base, kind):
    m = material(name, base, .85, .72)
    if kind == 'plain':
        return m
    n, l = m.node_tree.nodes, m.node_tree.links
    uv = n.new('ShaderNodeTexCoord'); s = n.new('ShaderNodeSeparateXYZ'); l.new(uv.outputs['UV'], s.inputs[0])

    def op(kind, a, b=None):
        q = n.new('ShaderNodeMath'); q.operation = kind
        for i, val in enumerate((a, b)):
            if val is None:
                continue
            if isinstance(val, (int, float)):
                q.inputs[i].default_value = val
            else:
                l.new(val, q.inputs[i])
        return q.outputs[0]
    u, v = s.outputs[0], s.outputs[1]
    if kind == 'border':
        band = op('MAXIMUM', op('MULTIPLY', op('GREATER_THAN', v, .80), op('LESS_THAN', v, .93)), op('MULTIPLY', op('GREATER_THAN', v, .745), op('LESS_THAN', v, .762)))
        dots = op('GREATER_THAN', op('MULTIPLY', op('SINE', op('MULTIPLY', u, 88)), op('SINE', op('MULTIPLY', v, 72.5))), .45)
        fac = op('SUBTRACT', band, op('MULTIPLY', dots, op('GREATER_THAN', v, .8)))
        ink = (.035, .09, .48, 1)
    else:
        fac = op('MULTIPLY', op('ADD', op('GREATER_THAN', op('SINE', op('MULTIPLY', u, 75)), .25), op('GREATER_THAN', op('SINE', op('MULTIPLY', v, 100)), .25)), .5)
        ink = (.62, .05, .04, 1)
    mix = n.new('ShaderNodeMix'); mix.data_type = 'RGBA'
    l.new(fac, mix.inputs[0]); mix.inputs[6].default_value = (*base, 1); mix.inputs[7].default_value = ink
    for node in n:
        if node.type in ('BSDF_PRINCIPLED', 'BSDF_TRANSLUCENT'):
            l.new(mix.outputs[2], node.inputs[0])
    return m


white = (.86, .89, .95)
sheets = [(.35, 1.75, 1.82, cloth('border', white, 'border')), (2.22, 1.05, 1.30, cloth('haldi', (.95, .50, .03), 'plain')),
          (3.42, 1.8, 1.86, cloth('white', white, 'plain')), (5.36, .95, 1.22, cloth('gamcha', (.9, .84, .78), 'check')), (6.46, 1.65, 1.8, cloth('neel', (.10, .20, .72), 'plain'))]
wind = Vector((along.y, -along.x, 0))
if wind.y > 0:
    wind = -wind
NU, NV = 90, 60
cloths = []
for i, (s0, w, h, mat) in enumerate(sheets):
    faces = [(a * (NV + 1) + b, (a + 1) * (NV + 1) + b, (a + 1) * (NV + 1) + b + 1, a * (NV + 1) + b + 1) for a in range(NU) for b in range(NV)]
    ob = mesh(f'sheet{i}', [(0, 0, 0)] * ((NU + 1) * (NV + 1)), faces, mat, True)
    uv = ob.data.uv_layers.new(name='UVMap')
    for loop in ob.data.loops:
        uv.data[loop.index].uv = ((loop.vertex_index // (NV + 1)) / NU, (loop.vertex_index % (NV + 1)) / NV)
    cloths.append((ob, s0, w, h, i * 1.7))


def pose(frame):
    T = 2 * math.pi * frame / FRAMES
    for ob, s0, w, h, ph in cloths:
        co = []
        for a in range(NU + 1):
            u = a / NU
            for b in range(NV + 1):
                v = b / NV
                top = on_line(s0 + u * w)
                sag = .035 * abs(math.sin(u * math.pi * 4)) * (1 - v) ** 2
                fold = .038 * (.35 + v) * math.sin(u * 29 + ph + 1.1 * v - T) + .02 * v * math.sin(u * 53 + ph * 3 + 2 * T + v * 3)
                gust = (.20 + .10 * math.sin(T + ph) + .035 * math.sin(2 * T + ph * 2)) * v ** 1.7
                ripple = .07 * v * v * math.sin(v * 5.2 + u * 5 - 2 * T + ph)
                p = top + wind * (fold + gust + ripple)
                drop = h * v
                p.z -= sag + drop - .18 * gust * v
                p += along * (.03 * v * math.sin(T + ph + u * 4))
                co.extend(p)
        ob.data.vertices.foreach_set('co', co)
        ob.data.update()


# --- camera and render -----------------------------------------------------
cam = bpy.data.cameras.new('cam')
cam.lens = 31
camera = link('cam', cam)
camera.location = (-.35, -9.4, 1.5)
camera.rotation_euler = (math.radians(92.6), 0, math.radians(-2))
if PORTRAIT:
    cam.lens = 34
    camera.location = (-.9, -10.2, 1.7)
    camera.rotation_euler = (math.radians(98), 0, math.radians(-10))
cam.dof.use_dof = True
cam.dof.focus_distance = 7.5
cam.dof.aperture_fstop = 5.6
scene.camera = camera
r = scene.render
r.engine = 'CYCLES'
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.use_persistent_data = True
c = scene.cycles
c.samples, c.use_adaptive_sampling, c.adaptive_threshold = SAMPLES, True, .03
c.use_denoising = True
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 5, 2, 3, 2, 4
c.sample_clamp_indirect = 4
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = .35
r.image_settings.file_format = 'PNG'
if BORDER:
    # Only the cloth moves, so frames re-render that part of the picture and keep the rest.
    r.use_border, r.use_crop_to_border = True, False
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .40, 1, 0, .97
for frame in range(FIRST, LAST + 1):
    if os.path.exists(f'{out}/f{frame:03d}.png'):
        continue
    t0 = time.time()
    pose(frame)
    r.filepath = f'{out}/f{frame:03d}.png'
    bpy.ops.render.render(write_still=True)
    print('FRAME', frame, round(time.time() - t0, 1), flush=True)
