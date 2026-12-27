"""Tela de verdad: se suelta sobre el cuerpo y cae (el simulador de Blender, sin pantalla). Devuelve la malla ya acomodada, con sus pliegues."""
import bpy, numpy as np, math, time
from mathutils import Vector
def _obj(sc, nombre, V, T, quads=None):
    m = bpy.data.meshes.new(nombre); F = [tuple(int(i) for i in q) for q in (quads if quads is not None else T)]; m.from_pydata([tuple(map(float, v)) for v in V], [], F); m.update(); o = bpy.data.objects.new(nombre, m); sc.collection.objects.link(o); return o
def afuera(V, T):
    """Los triángulos mirando hacia afuera: el simulador empuja la tela hacia donde miran (al revés, la mete por dentro)."""
    c = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); m = V[T].mean(1); return T if (c * (m - V.mean(0))).sum() > 0 else T[:, ::-1]
def simular(telas, solidos, cuadros=60, viento=None, gravedad=-9.81, calidad=6):
    """telas: {nombre: dict(V, quads, fijo (0 a 1 por punto), masa, tension, doblez, aire, propia, dist)}; solidos: [(V, T)]. `viento`: [((x, y, z) hacia dónde, fuerza, revuelto)]."""
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.gravity = (0, 0, gravedad); sc.frame_start, sc.frame_end = 1, cuadros; t0 = time.time()
    for i, (V, T) in enumerate(solidos):
        o = _obj(sc, f's{i}', V, afuera(np.asarray(V, float), np.asarray(T))); md = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = 0.006; o.collision.thickness_inner = 0.05; o.collision.cloth_friction = 14
    O = {}
    for n, q in telas.items():
        o = _obj(sc, n, q['V'], None, q['quads']); vg = o.vertex_groups.new(name='fijo')
        for i, w in enumerate(q['fijo']):
            if w > 0: vg.add([i], float(w), 'REPLACE')
        if 'va' in q:   # (27 dic 2026) lo que está clavado camina: de donde nace a `va`, entre los cuadros `cuando` (para retorcer o fruncir una tela)
            o.shape_key_add(name='base'); k = o.shape_key_add(name='va'); k.data.foreach_set('co', np.asarray(q['va'], np.float32).ravel()); c0, c1 = q.get('cuando', (2, int(cuadros * .7))); k.value = 0.0; k.keyframe_insert('value', frame=c0); k.value = 1.0; k.keyframe_insert('value', frame=c1)
        md = o.modifiers.new('t', 'CLOTH'); s = md.settings; s.quality = q.get('calidad', calidad); s.mass = q.get('masa', 0.25); s.air_damping = q.get('aire', 1.2)
        s.tension_stiffness = s.compression_stiffness = q.get('tension', 14); s.shear_stiffness = q.get('corte', 5); s.bending_stiffness = q.get('doblez', 0.35); s.tension_damping = s.compression_damping = s.shear_damping = 5; s.bending_damping = 0.6
        s.vertex_group_mass = 'fijo'; s.pin_stiffness = 1.0
        c = md.collision_settings; c.use_collision = True; c.distance_min = q.get('dist', 0.008); c.collision_quality = 3; c.use_self_collision = q.get('propia', True); c.self_distance_min = 0.006; md.point_cache.frame_start, md.point_cache.frame_end = 1, cuadros; O[n] = o
    for d, f, r in (viento or []):
        e = bpy.data.objects.new('v', None); sc.collection.objects.link(e); e.location = tuple(-2.0 * x for x in d); e.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler(); bpy.context.view_layer.objects.active = e
        with bpy.context.temp_override(active_object=e, object=e): bpy.ops.object.forcefield_toggle()
        e.field.type = 'WIND'; e.field.strength = f; e.field.noise = r; e.field.flow = 0
    for f in range(1, cuadros + 1): sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); R = {}
    for n, o in O.items():
        m = o.evaluated_get(dg).to_mesh(); P = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', P); R[n] = P.reshape(-1, 3).astype(np.float64)
    print(f'  tela {[len(q["V"]) for q in telas.values()]} puntos, {cuadros} cuadros, {time.time() - t0:.1f} s'); return R
def malla_grilla(fn, nu, nv, cerrada=False):
    """fn(u, v) -> (x, y, z), u y v de 0 a 1. Devuelve puntos, caras de 4, triángulos y las (u, v)."""
    U, W = np.meshgrid(np.linspace(0, 1, nu + 1)[:nu if cerrada else nu + 1], np.linspace(0, 1, nv + 1), indexing='ij'); V = np.array([fn(a, b) for a, b in zip(U.ravel(), W.ravel())], np.float64); n = U.shape[0]; m = nv + 1; Q = []
    for i in range(nu if cerrada else nu):
        j = (i + 1) % n if cerrada else i + 1
        for k in range(nv): Q.append((i * m + k, j * m + k, j * m + k + 1, i * m + k + 1))
    Q = np.array(Q, np.int32); T = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); return V, Q, T, np.stack([U.ravel(), W.ravel()], 1)
