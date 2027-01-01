"""El cuadro del golpe del templario: su espada en diagonal con la hoja tibia por el brío, y detrás el canto de su escudo con la cruz. La misma luz y el mismo pincel que icono_arco.py e icono_vara.py.
   python icono_espada.py <salida.png> [muestras]   (necesita bpy; después se achica a 192 y va a acto1/iconos/golpe_templario.webp)"""
import sys, math
import numpy as np
import bpy, mathutils
sal, mue = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 160
bpy.ops.wm.read_factory_settings(use_empty=True); E = bpy.context.scene
def material(n, color, asp=.5, metal=0.0, emite=0.0, veta=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = asp; b.inputs['Metallic'].default_value = metal; b.inputs['Base Color'].default_value = (*color, 1)
    if emite: b.inputs['Emission Strength'].default_value = emite; b.inputs['Emission Color'].default_value = (*color, 1)
    if veta: t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = veta; t.inputs['Detail'].default_value = 7; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*[c * .35 for c in color], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.5) for c in color], 1); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .7; L.new(t.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color'])
    return m
ACE, FON, LAT, CUE, LIN, ROJ, HIE = material('acero', (.66, .64, .62), .26, 1, veta=9), material('canal', (1.0, .30, .06), .5, 0, 2.6), material('laton', (.62, .42, .17), .34, 1, veta=14), material('cuero', (.12, .05, .028), .7, veta=60), material('tabla', (.60, .53, .42), .8, veta=16), material('rojo', (.38, .03, .02), .7, veta=22), material('hierro', (.24, .22, .21), .38, 1, veta=20)
def malla(V, F, m, suave=False):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('m', me); E.collection.objects.link(o)
    if suave:
        for p in me.polygons: p.use_smooth = True
    return o
def cano(P, R, m, res=10):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = min(4, len(P)); s.resolution_u = 14
    for p, q, r in zip(s.points, P, R): p.co = (*q, 1); p.radius = r
    o = bpy.data.objects.new('c', c); c.materials.append(m); E.collection.objects.link(o); return o
# la hoja, que sube por Z: dos filos, el lomo a cada lado del canal, y la punta
Z0, Z1, an = -.16, .78, .088
N = 26; V = []; F = []
for i in range(N + 1):
    t = i / N; z = Z0 + (Z1 - Z0) * t; w = an * (1 - .30 * t) * (1 if t < .86 else max(0, 1 - ((t - .86) / .14) ** 1.7)); g = .020 * (1 - .4 * t) * (1 if t < .9 else max(.05, 1 - (t - .9) / .1))
    for x, y in ((-w, 0), (-w * .30, -g), (w * .30, -g), (w, 0), (w * .30, g), (-w * .30, g)): V.append((x, y, z))
for i in range(N):
    for k in range(6): a, b = i * 6 + k, i * 6 + (k + 1) % 6; F.append((a, b, b + 6, a + 6))
malla(V, F, ACE)
malla([(-.019, -.0225, Z0), (.019, -.0225, Z0), (.014, -.0190, Z0 + .58), (.0, -.0170, Z0 + .66), (-.014, -.0190, Z0 + .58)], [(0, 1, 2, 3, 4)], FON)  # el canal, con el rojo del brío
# la guarda que baja hacia la hoja, el puño con su soga de cuero y el pomo redondo con la cruz
cano([(-.235, 0, -.118), (-.12, 0, -.170), (0, 0, -.180), (.12, 0, -.170), (.235, 0, -.118)], [.026, .030, .036, .030, .026], LAT)
for s in (1, -1): cano([(.235 * s, 0, -.118), (.262 * s, 0, -.100)], [.036, .030], LAT)
cano([(0, 0, -.19), (0, 0, -.28), (0, 0, -.39)], [.034, .038, .031], CUE)
for k in range(9): z = -.205 - k * .021; cano([(-.039, -.008, z), (0, -.043, z - .008), (.039, -.008, z - .016)], [.0062] * 3, HIE if k % 3 == 1 else CUE)
def disco(c, r, g, m, n=40):
    V = [(c[0] + r * f * math.cos(6.2832 * i / n), c[1] + y, c[2] + r * f * math.sin(6.2832 * i / n)) for y, f in ((g, .78), (g * .4, 1), (-g * .4, 1), (-g, .78)) for i in range(n)]; malla(V, [tuple(range(n - 1, -1, -1)), tuple(range(3 * n, 4 * n))] + [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(3) for i in range(n)][::1], m)
disco((0, 0, -.455), .074, .040, LAT)
for a, b in (((-.040, -.046, -.455), (.040, -.046, -.455)), ((0, -.046, -.412), (0, -.046, -.498))): cano([a, b], [.0088, .0088], FON)
# el escudo detrás, de tres cuartos: las tablas, el hierro del borde y el palo de la cruz
def borde(t):  # el contorno: la cabeza casi recta y los lados que caen a la punta
    return (-.50 + t * 1.0, .40 - .05 * (2 * t - 1) ** 2)
L = [(-.47, .40), (-.24, .435), (0, .445), (.24, .435), (.47, .40), (.475, .12), (.42, -.18), (.29, -.46), (0, -.74), (-.29, -.46), (-.42, -.18), (-.475, .12)]
S = []; n = len(L)
for i in range(n):
    p0, p1, p2, p3 = L[i - 1], L[i], L[(i + 1) % n], L[(i + 2) % n]
    for q in range(6): t = q / 6; S.append(tuple(.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t ** 3) for k in (0, 1)))
y = lambda x: .22 + .32 * x * x
c0 = len(S); malla([(x, y(x), z) for x, z in S] + [(x * .5, y(x * .5), z * .5) for x, z in S] + [(0, y(0), 0)], [(i, (i + 1) % c0, c0 + (i + 1) % c0, c0 + i) for i in range(c0)] + [(c0 + i, c0 + (i + 1) % c0, 2 * c0) for i in range(c0)], LIN, True)
cano([(x, y(x) - .006, z) for x, z in S] + [(S[0][0], y(S[0][0]) - .006, S[0][1])], [.026] * (len(S) + 1), HIE, 5)
for i in range(0, len(S), 4): x, z = S[i]; bpy.ops.mesh.primitive_uv_sphere_add(radius=.019, location=(x * .955, y(x) - .030, z * .955)); bpy.context.object.data.materials.append(HIE)
for P, w in (([(0, .44), (0, .1), (0, -.3), (0, -.70)], .070), ([(-.46, .10), (-.2, .10), (.2, .10), (.46, .10)], .066)):
    for (xa, za), (xb, zb) in zip(P, P[1:]):
        for k in range(4): a, b = k / 4, (k + 1) / 4; q = [(xa + (xb - xa) * u, za + (zb - za) * u) for u in (a, b)]; v = (w, 0) if xa == xb else (0, w); malla([(p[0] + s * v[0], y(p[0] + s * v[0]) - .008, p[1] + s * v[1]) for p, s in ((q[0], -1), (q[1], -1), (q[1], 1), (q[0], 1))], [(0, 1, 2, 3)], ROJ)
def luz(p, e, c, r=.05): l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = p; E.collection.objects.link(o)
luz((0, -.30, .10), 3.2, (1.0, .42, .12), .06); luz((-.50, -.85, .85), 24, (1.0, .78, .55), .09); luz((.80, -.10, .75), 20, (.42, .60, 1.0), .12); luz((.55, .2, -.75), 13, (1.0, .45, .18), .12)
W = bpy.data.worlds.new('w'); E.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.002, .0013, .001, 1)
g = bpy.data.objects.new('g', None); E.collection.objects.link(g)
for o in list(E.collection.objects):
    if o.type in ('CURVE', 'MESH', 'LIGHT') and o is not g: o.parent = g
g.rotation_euler = (0, math.radians(-40), 0)  # sube hacia la izquierda, como el arco
for o in list(E.collection.objects):  # el escudo queda a plomo, detrás y un poco a la derecha
    if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0].name in ('tabla', 'rojo') or (o.type in ('MESH', 'CURVE') and o.data.materials[0].name == 'hierro' and (o.type == 'MESH' or len(o.data.splines[0].points) > 20)):
        o.parent = None; o.location = mathutils.Vector(o.location) @ mathutils.Matrix.Identity(3) + mathutils.Vector((.16, .05, -.02))
cam = bpy.data.cameras.new('c'); cam.lens = 92; co = bpy.data.objects.new('c', cam); E.collection.objects.link(co); E.camera = co; ojo = mathutils.Vector((-.06, -3.95, .12)); mira = mathutils.Vector((-.055, 0, .055)); co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat('-Z', 'Y').to_euler()
E.render.engine = 'CYCLES'; E.cycles.samples = mue; E.cycles.use_denoising = True; E.render.resolution_x = E.render.resolution_y = 768; E.view_settings.view_transform = 'Filmic'; E.view_settings.look = 'High Contrast'; E.view_settings.exposure = 1.0; E.render.filepath = sal; E.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
# --- a cuadro (lo mismo que icono_arco.py): el resplandor, el pincel y el fondo de humo tibio
from PIL import Image
from scipy.ndimage import gaussian_filter, uniform_filter
im = np.asarray(Image.open(sal).convert('RGB'), float) / 255; n = im.shape[0]; yy, xx = np.mgrid[0:n, 0:n] / n
g = np.random.default_rng(4); humo = sum(gaussian_filter(g.standard_normal((n, n)), s_) * s_ * w_ for s_, w_ in ((70, 1), (34, .6), (15, .35), (7, .2))); humo = (humo - humo.min()) / np.ptp(humo)
cx, cy = .44, .48; halo = np.exp(-(((xx - cx) / .36) ** 2 + ((yy - cy) / .40) ** 2)); fondo = (halo * (.10 + .34 * humo ** 2))[..., None] * np.array([1.0, .44, .13])
claro = np.clip(im - .52, 0, 1) * np.array([1, 1, 1.0]); brillo_ = sum(gaussian_filter(claro, (s_, s_, 0)) * w_ for s_, w_ in ((5, .55), (16, .8), (44, 1.5))); mascara = np.clip(im.max(-1) * 6, 0, 1)[..., None]
im = im + fondo * (1 - mascara * .8) + brillo_ * np.array([1.1, .74, .46]); im = 1 - np.exp(-im * 1.35); im = np.clip(im, 0, 1)
r = 5; k = 2 * r + 1; mejor, color = np.full((n, n), 9.0), im.copy()  # (el pincel)
for dx in (-r, r):
    for dy in (-r, r): m = np.stack([uniform_filter(im[..., q], r + 1, origin=0) for q in range(3)], -1); m2 = np.stack([uniform_filter(im[..., q] ** 2, r + 1) for q in range(3)], -1); v = (m2 - m * m).sum(-1); m, v = np.roll(m, (dy // 2, dx // 2), (0, 1)), np.roll(v, (dy // 2, dx // 2), (0, 1)); q = v < mejor; mejor[q] = v[q]; color[q] = m[q]
im = color * .82 + im * .18; im = im * im * (3 - 2 * im) * .55 + im * .45
Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sal); print('LISTO', sal)
