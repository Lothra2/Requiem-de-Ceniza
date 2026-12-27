"""Mirar una pieza rápido (Cycles, sin tarjeta). foto([(V, N, T, color, metal, aspero, luz)], salida, ...)"""
import bpy, numpy as np, math
from mathutils import Vector
def foto(L, sal, ojo=(0.6, -2.4, 1.9), mira=(0, 0, 1.2), tam=(620, 760), lente=60, muestras=20, fondo=(0.012, 0.012, 0.015), orto=0, luces=None, expo=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = tam; sc.render.resolution_percentage = 100
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = expo; sc.cycles.max_bounces = 3; sc.render.threads_mode = 'AUTO'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*fondo, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
    for i, q in enumerate(L):
        V, N, T, col = q[:4]; met, asp, luz = (list(q[4:]) + [0, 0.6, 0][len(q) - 4:])[:3]; m = bpy.data.meshes.new(f'm{i}'); m.vertices.add(len(V)); m.vertices.foreach_set('co', np.asarray(V, np.float32).ravel()); m.loops.add(len(T) * 3); m.loops.foreach_set('vertex_index', np.asarray(T, np.int32).ravel()); m.polygons.add(len(T)); m.polygons.foreach_set('loop_start', np.arange(0, len(T) * 3, 3, dtype=np.int32)); m.update(calc_edges=True)
        if N is not None: m.normals_split_custom_set_from_vertices(np.asarray(N, np.float32))
        o = bpy.data.objects.new(f'o{i}', m); sc.collection.objects.link(o); mt = bpy.data.materials.new(f'k{i}'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = met; b.inputs['Roughness'].default_value = asp
        if isinstance(col, np.ndarray) and col.ndim == 2:
            a = m.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([col[:, :3], np.ones((len(col), 1))], 1).astype(np.float32).ravel()); n = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'c'; mt.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])
            if col.shape[1] > 3:
                e = m.color_attributes.new('e', 'FLOAT_COLOR', 'POINT'); k = col[:, 3:4]; e.data.foreach_set('color', np.concatenate([k * [[1.0, 0.32, 0.05]], np.ones((len(col), 1))], 1).astype(np.float32).ravel()); n2 = mt.node_tree.nodes.new('ShaderNodeVertexColor'); n2.layer_name = 'e'; mt.node_tree.links.new(n2.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 6
        else: b.inputs['Base Color'].default_value = (*col, 1)
        if luz: b.inputs['Emission Color'].default_value = (1, 0.35, 0.06, 1); b.inputs['Emission Strength'].default_value = luz
        m.materials.append(mt)
    for pos, col, pot, r in (luces or [((-1.6, -2.2, 3.4), (1, 0.86, 0.7), 110, 0.5), ((1.9, 1.7, 2.6), (1.0, 0.55, 0.25), 130, 0.4), ((2.2, -2.0, 1.2), (0.45, 0.6, 1.0), 16, 1.0)]):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = pot; l.color = col; l.size = r; o = bpy.data.objects.new('l', l); o.location = pos; o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = ojo; o.rotation_euler = (Vector(mira) - Vector(ojo)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lente
    if orto: c.type = 'ORTHO'; c.ortho_scale = orto
    sc.collection.objects.link(o); sc.camera = o; sc.render.filepath = sal; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
