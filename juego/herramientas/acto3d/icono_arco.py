"""El cuadro del golpe de la cazadora: su arco de madera y cuerno tensado, con la flecha puesta y la punta en brasa, pintado con luz de verdad y con el pincel de icono_vara.py.
   python icono_arco.py <salida.png> [muestras]   (necesita bpy; después se achica a 192 y va a acto1/iconos/golpe_cazadora.webp)"""
import sys, math
import numpy as np
import bpy, mathutils
sal, mue = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 160
bpy.ops.wm.read_factory_settings(use_empty=True); E = bpy.context.scene
def material(n, color, asp=.5, metal=0.0, emite=0.0, veta=0.0, paso=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = asp; b.inputs['Metallic'].default_value = metal; b.inputs['Subsurface Weight'].default_value = paso; b.inputs['Base Color'].default_value = (*color, 1)
    if emite: b.inputs['Emission Strength'].default_value = emite; b.inputs['Emission Color'].default_value = (*color, 1)
    if veta: t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = veta; t.inputs['Detail'].default_value = 7; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*[c * .35 for c in color], 1); r.color_ramp.elements[1].color = (*[min(1, c * 1.5) for c in color], 1); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .66; L.new(t.outputs['Fac'], r.inputs['Fac']); L.new(r.outputs['Color'], b.inputs['Base Color']); u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .4; u.inputs['Distance'].default_value = .004; L.new(t.outputs['Fac'], u.inputs['Height']); L.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
MAD, CUE, HUE, SOG, AST, HIE, BRA, PLU, ROJ = material('madera', (.23, .10, .045), .5, veta=26), material('cuero', (.10, .045, .025), .75, veta=60), material('cuerno', (.62, .50, .33), .35, veta=18, paso=.1), material('soga', (.55, .46, .32), .8), material('asta', (.42, .27, .13), .6, veta=40), material('hierro', (.30, .28, .27), .32, 1), material('brasa', (1.0, .26, .035), .5, emite=15), material('pluma', (.50, .43, .35), .8, veta=70), material('hilo', (.55, .02, .015), .7)
def cano(P, R, m, res=10):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = res; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 14
    for p, q, r in zip(s.points, P, R): p.co = (*q, 1); p.radius = r * 1.38  # (gordo: se tiene que leer en un botón de 40 puntos)
    o = bpy.data.objects.new('c', c); c.materials.append(m); E.collection.objects.link(o); return o
def hoja(P, m, g=.004): me = bpy.data.meshes.new('h'); n = len(P); V = [(x, y - g, z) for x, y, z in P] + [(x, y + g, z) for x, y, z in P]; me.from_pydata(V, [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); me.materials.append(m); o = bpy.data.objects.new('h', me); E.collection.objects.link(o); return o
# el arco mira a la izquierda: el puño adelante, las palas tensadas hacia atrás y la punta de cuerno que se devuelve
for s in (1, -1):
    cano([(-.30, 0, .0), (-.315, 0, .10 * s), (-.27, 0, .24 * s), (-.13, 0, .40 * s), (.03, 0, .50 * s), (.10, 0, .56 * s)], [.040, .037, .032, .026, .020, .016], MAD); cano([(.06, 0, .525 * s), (.115, 0, .575 * s), (.11, 0, .640 * s), (.045, 0, .675 * s)], [.021, .021, .016, .006], HUE)
    for z in (.175, .20, .225): cano([(-.335 + (z - .175) * .5, -.036, z * s), (-.30, -.045, z * s), (-.255 + (z - .175) * .5, -.030, z * s)], [.009] * 3, SOG)
    cano([(.098, -.004, .592 * s), (.25, 0, .30 * s), (.405, 0, .004 * s)], [.0065] * 3, SOG)
cano([(-.300, 0, -.085), (-.310, 0, 0), (-.300, 0, .085)], [.051, .054, .051], CUE)
for k in range(7): z = -.075 + k * .025; cano([(-.355, -.02, z), (-.315, -.056, z + .008), (-.262, -.03, z + .012)], [.0055] * 3, SOG)
# la flecha
cano([(.41, -.01, 0), (0, -.045, .004), (-.50, -.058, .006)], [.0135] * 3, AST); cano([(.34, -.014, .0), (.31, -.018, .0)], [.019, .019], ROJ); cano([(.17, -.03, .0), (.145, -.032, .0)], [.019, .019], ROJ)
for s, y in ((1, -.03), (-1, -.03), (.35, -.075)): hoja([(.345, y, .012 * s), (.375, y, .088 * s), (.27, y, .080 * s), (.165, y, .012 * s)], PLU)
hoja([(-.50, -.06, .006), (-.50, -.06, .050), (-.575, -.06, .036), (-.68, -.06, .006), (-.575, -.06, -.024), (-.50, -.06, -.038)], HIE, .012); cano([(-.525, -.078, .006), (-.60, -.078, .006), (-.664, -.07, .006)], [.013, .016, .004], BRA); cano([(-.47, -.058, .006), (-.505, -.06, .006)], [.024, .020], ROJ)
def luz(p, e, c, r=.05): l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = p; E.collection.objects.link(o)
luz((-.62, -.26, .02), 5.5, (1.0, .42, .12), .05); luz((-.50, -.75, .75), 20, (1.0, .78, .55), .09); luz((.70, .45, .75), 26, (.42, .60, 1.0), .12); luz((.55, .5, -.65), 15, (1.0, .45, .18), .12)
W = bpy.data.worlds.new('w'); E.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.002, .0013, .001, 1)
# girado: la flecha sube hacia la izquierda
g = bpy.data.objects.new('g', None); E.collection.objects.link(g)
for o in list(E.collection.objects):
    if o.type in ('CURVE', 'MESH', 'LIGHT'): o.parent = g
g.rotation_euler = (0, math.radians(33), 0)
cam = bpy.data.cameras.new('c'); cam.lens = 95; co = bpy.data.objects.new('c', cam); E.collection.objects.link(co); E.camera = co; ojo = mathutils.Vector((-.10, -3.72, .10)); mira = mathutils.Vector((-.075, 0, .01)); co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat('-Z', 'Y').to_euler()
E.render.engine = 'CYCLES'; E.cycles.samples = mue; E.cycles.use_denoising = True; E.render.resolution_x = E.render.resolution_y = 768; E.view_settings.view_transform = 'Filmic'; E.view_settings.look = 'High Contrast'; E.view_settings.exposure = 1.0; E.render.filepath = sal; E.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
# --- a cuadro (lo mismo que icono_vara.py): el resplandor de la punta, el pincel (cada punto toma el color del cuarto más parejo de su alrededor) y el fondo de humo tibio
from PIL import Image
from scipy.ndimage import gaussian_filter, uniform_filter
im = np.asarray(Image.open(sal).convert('RGB'), float) / 255; n = im.shape[0]; yy, xx = np.mgrid[0:n, 0:n] / n
g = np.random.default_rng(4); humo = sum(gaussian_filter(g.standard_normal((n, n)), s_) * s_ * w_ for s_, w_ in ((70, 1), (34, .6), (15, .35), (7, .2))); humo = (humo - humo.min()) / np.ptp(humo)
cx, cy = .40, .42; halo = np.exp(-(((xx - cx) / .36) ** 2 + ((yy - cy) / .40) ** 2)); fondo = (halo * (.10 + .34 * humo ** 2))[..., None] * np.array([1.0, .44, .13])
claro = np.clip(im - .52, 0, 1) * np.array([1, 1, 1.0]); brillo_ = sum(gaussian_filter(claro, (s_, s_, 0)) * w_ for s_, w_ in ((5, .55), (16, .8), (44, 1.5))); mascara = np.clip(im.max(-1) * 6, 0, 1)[..., None]
im = im + fondo * (1 - mascara * .8) + brillo_ * np.array([1.1, .74, .46]); im = 1 - np.exp(-im * 1.35); im = np.clip(im, 0, 1)
r = 5; k = 2 * r + 1; mejor, color = np.full((n, n), 9.0), im.copy()  # (el pincel)
for dx in (-r, r):
    for dy in (-r, r): m = np.stack([uniform_filter(im[..., q], r + 1, origin=0) for q in range(3)], -1); m2 = np.stack([uniform_filter(im[..., q] ** 2, r + 1) for q in range(3)], -1); v = (m2 - m * m).sum(-1); m, v = np.roll(m, (dy // 2, dx // 2), (0, 1)), np.roll(v, (dy // 2, dx // 2), (0, 1)); q = v < mejor; mejor[q] = v[q]; color[q] = m[q]
im = color * .82 + im * .18; im = im * im * (3 - 2 * im) * .55 + im * .45
Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sal); print('LISTO', sal)
