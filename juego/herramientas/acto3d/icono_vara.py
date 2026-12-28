"""El cuadro del golpe de la arcanista: la cabeza de su vara (el cráneo, las astas y el cristal), la misma que lleva en la mano, pintada con luz de verdad.
   python icono_vara.py <salida.png> [muestras]   (necesita bpy; después se achica a 192 y va a acto1/iconos/golpe_arcanista.webp)"""
import sys, os, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heroina_piezas as Z
import bpy, mathutils
sal, mue = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 160
bpy.ops.wm.read_factory_settings(use_empty=True); E = bpy.context.scene
a = Z.EJE_V + math.radians(float(os.environ.get('GIRO', 74))); giro = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])  # (deja el cráneo de frente)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((np.clip(c, 0, 1) + .055) / 1.055) ** 2.4)
def material(n, emite=0.0, asp=.5, metal=0.0, paso=0.0, color=None, vidrio=0.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N['Principled BSDF']; at = N.new('ShaderNodeVertexColor'); at.layer_name = 'C'
    b.inputs['Roughness'].default_value = asp; b.inputs['Metallic'].default_value = metal; b.inputs['Subsurface Weight'].default_value = paso; b.inputs['Subsurface Scale'].default_value = .012; b.inputs['Transmission Weight'].default_value = vidrio
    if color is None: L.new(at.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Emission Color'].default_value = (*color, 1)
    if emite: b.inputs['Emission Strength'].default_value = emite; (color is None and L.new(at.outputs['Color'], b.inputs['Emission Color']))
    if not vidrio and color is None:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 190; t.inputs['Detail'].default_value = 6; u = N.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .35; u.inputs['Distance'].default_value = .0016; L.new(t.outputs['Fac'], u.inputs['Height']); L.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
MAT = {'palo': material('palo', asp=.7), 'agarre': material('agarre', asp=.6), 'aro': material('aro', asp=.34, metal=.9), 'contera': material('contera', asp=.34, metal=.9), 'hueso': material('hueso', asp=.55, paso=.12), 'cuerno': material('cuerno', asp=.42, paso=.05),
       'ojos': material('ojos', emite=26, color=(1.0, .34, .05)), 'cristal': material('cristal', emite=1.15, asp=.05, vidrio=.6, color=(.17, .055, 1.0)), 'esquirla': material('esquirla', emite=1.9, asp=.08, vidrio=.4, color=(.20, .07, 1.0))}
for i, (n, m) in enumerate(Z.vara()):
    V, N, T, K = m[0] @ giro.T, m[1] @ giro.T, m[2], m[3]; me = bpy.data.meshes.new(f'{n}{i}'); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
    me.from_pydata(V.tolist(), [], T.tolist()); c = me.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([lin(np.asarray(K, float)[:, :3]), np.ones((len(V), 1))], 1).ravel()); 
    if n not in ('cristal', 'esquirla'): me.polygons.foreach_set('use_smooth', np.ones(len(T), bool))
    o = bpy.data.objects.new(me.name, me); E.collection.objects.link(o); me.materials.append(MAT.get(n) or MAT['palo'])
def luz(p, e, c, r=.05, tipo='POINT'):
    l = bpy.data.lights.new('l', tipo); l.energy = e; l.color = c; l.shadow_soft_size = r; o = bpy.data.objects.new('l', l); o.location = p; E.collection.objects.link(o); return o
CR = giro @ np.asarray(Z.CRISTAL, float); luz((CR[0], -CR[2] - .10, CR[1]), 3.4, (.38, .22, 1), .04); luz((CR[0], -CR[2] + .12, CR[1] - .02), 2.6, (.38, .20, 1), .05)
luz((-.60, -.52, 1.02), 7.5, (1.0, .74, .50), .07); luz((.60, .46, .98), 24, (.36, .50, 1.0), .12); luz((-.56, .50, .70), 9, (.50, .30, 1.0), .12); luz((.0, -.17, .53), .55, (1.0, .40, .10), .03)
W = bpy.data.worlds.new('w'); E.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.0012, .001, .0022, 1)
cam = bpy.data.cameras.new('c'); cam.lens = 95; co = bpy.data.objects.new('c', cam); E.collection.objects.link(co); E.camera = co; ojo = mathutils.Vector((.36, -1.54, .74)); mira = mathutils.Vector((0.004, 0, .806)); co.location = ojo; co.rotation_euler = (mira - ojo).to_track_quat('-Z', 'Y').to_euler()
E.render.engine = 'CYCLES'; E.cycles.samples = mue; E.cycles.use_denoising = True; E.render.resolution_x = E.render.resolution_y = 768; E.view_settings.view_transform = 'Filmic'; E.view_settings.look = 'High Contrast'; E.view_settings.exposure = .55; E.render.filepath = sal; E.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
# --- a cuadro: el resplandor del cristal, el pincel (cada punto toma el color del cuarto más parejo de su alrededor) y el fondo de humo violeta
from PIL import Image
from scipy.ndimage import gaussian_filter, uniform_filter
im = np.asarray(Image.open(sal).convert('RGB'), float) / 255; n = im.shape[0]; yy, xx = np.mgrid[0:n, 0:n] / n
g = np.random.default_rng(4); humo = sum(gaussian_filter(g.standard_normal((n, n)), s_) * s_ * w_ for s_, w_ in ((70, 1), (34, .6), (15, .35), (7, .2))); humo = (humo - humo.min()) / np.ptp(humo)
cx, cy = .49, .40; halo = np.exp(-(((xx - cx) / .36) ** 2 + ((yy - cy) / .40) ** 2)); fondo = (halo * (.10 + .34 * humo ** 2))[..., None] * np.array([.36, .20, 1.0])
claro = np.clip(im - .52, 0, 1) * np.array([1, 1, 1.0]); brillo_ = sum(gaussian_filter(claro, (s_, s_, 0)) * w_ for s_, w_ in ((5, .55), (16, .8), (44, 1.5))); mascara = np.clip(im.max(-1) * 6, 0, 1)[..., None]
im = im + fondo * (1 - mascara * .8) + brillo_ * np.array([.80, .62, 1.12]); im = 1 - np.exp(-im * 1.35); im = np.clip(im, 0, 1)
r = 5; k = 2 * r + 1; mejor, color = np.full((n, n), 9.0), im.copy()  # (el pincel)
for dx in (-r, r):
    for dy in (-r, r): m = np.stack([uniform_filter(im[..., q], r + 1, origin=0) for q in range(3)], -1); m2 = np.stack([uniform_filter(im[..., q] ** 2, r + 1) for q in range(3)], -1); v = (m2 - m * m).sum(-1); m, v = np.roll(m, (dy // 2, dx // 2), (0, 1)), np.roll(v, (dy // 2, dx // 2), (0, 1)); q = v < mejor; mejor[q] = v[q]; color[q] = m[q]
im = color * .82 + im * .18; vio = np.clip((im[..., 2] - im[..., 1]) * 2.4, 0, 1)[..., None]; im = im * (1 - vio + vio * np.array([.74, .84, 1.06])); im = im * im * (3 - 2 * im) * .55 + im * .45
Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(sal); print('LISTO', sal)
