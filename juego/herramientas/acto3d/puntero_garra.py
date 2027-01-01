# La garra del puntero (mundo3d/puntero3d.ts), esculpida y alumbrada en el taller: hierro quemado con la brasa de la Marca en la punta. Una pose por estado, y de cada una tres láminas: el hierro con las luces del menú (`b`), el calor (`h`: cuánto
# arde cada punto, con sus grietas) y lo que la brasa alumbra del hierro (`l`). El juego las junta y les pone la temperatura, el color del elemento, el canto y el tamaño justo de cada pantalla. Después, puntero_empaca.py.
#   /tmp/w/acto3d/turno.sh taller <python del taller> juego/herramientas/acto3d/puntero_garra.py <carpeta> [pose,pose...|todas] [puntos por unidad=6] [muestras=48]
# Unidades: 1 es un punto CSS con el puntero de 44. La mano: x hacia donde señala, y hacia el pulgar, z el dorso. La punta del índice cae siempre en el punto exacto del clic (`punta` en poses.json).
import bpy, sys, json, math, os
import numpy as np
SAL = sys.argv[1]; QUE = sys.argv[2] if len(sys.argv) > 2 else 'todas'; PU = float(sys.argv[3]) if len(sys.argv) > 3 else 6; MUE = int(sys.argv[4]) if len(sys.argv) > 4 else 48
os.makedirs(SAL, exist_ok=True)
rad = math.radians
def Rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def mezcla(a, b, f): return a + (b - a) * f
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# --- ruido de valor, para lo picado del hierro
def _h(i, j, k, s):
    n = (i * 374761393 + j * 668265263 + k * 2147483647 + s * 974711).astype(np.int64) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
def ruido(P, esc, s=0):
    q = P * esc; f = np.floor(q).astype(np.int64); u = q - f; u = u * u * (3 - 2 * u); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): r = r + _h(f[:, 0] + dx, f[:, 1] + dy, f[:, 2] + dz, s) * (u[:, 0] if dx else 1 - u[:, 0]) * (u[:, 1] if dy else 1 - u[:, 1]) * (u[:, 2] if dz else 1 - u[:, 2])
    return r
def fbm(P, esc, s=0): return ruido(P, esc, s) * 0.55 + ruido(P, esc * 2.1, s + 1) * 0.29 + ruido(P, esc * 4.3, s + 2) * 0.16

# --- perfiles: la quilla en el dorso para que cada plancha tenga su filo de luz
def perfil(pts, n=44, vueltas=3):
    p = np.array(pts, float); q = np.vstack([p, p[:1]]); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; t = np.linspace(0, l[-1], n, endpoint=False); r = np.c_[np.interp(t, l, q[:, 0]), np.interp(t, l, q[:, 1])]
    for _ in range(vueltas): r = (np.roll(r, 1, 0) + 2 * r + np.roll(r, -1, 0)) / 4
    return r
DEDO = perfil([(-1, -0.25), (-0.72, 0.52), (0, 1.12), (0.72, 0.52), (1, -0.25), (0.62, -0.92), (-0.62, -0.92)])
GARRA = perfil([(-1, -0.35), (-0.55, 0.45), (0, 1.25), (0.55, 0.45), (1, -0.35), (0.3, -0.95), (-0.3, -0.95)], vueltas=2)
DORSO = perfil([(-1, -0.35), (-0.94, 0.25), (-0.45, 0.78), (0, 1.0), (0.45, 0.78), (0.94, 0.25), (1, -0.35), (0.7, -0.9), (-0.7, -0.9)])
REDONDO = perfil([(math.cos(a), math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)], vueltas=1)
HOJA = perfil([(-1, 0), (-0.5, 0.42), (0, 1.0), (0.5, 0.42), (1, 0), (0.5, -0.42), (0, -1.0), (-0.5, -0.42)], n=64, vueltas=1)

class Malla:
    def __init__(s): s.v = []; s.f = []; s.k = []; s.m = []; s.n = 0
    def barre(s, C, F, A, B, sec, calor=None, mat=0, pica=0.0, borde=None, tapa=(True, True)):
        """C: centros (m,3). F: marcos (m,3,3) con x a lo largo, y a lo ancho, z el dorso. A, B: medio ancho y medio alto. borde(ang, k): corre cada punto a lo largo (lo roto del puño)."""
        m, n = len(C), len(sec); V = np.zeros((m, n, 3))
        for k in range(m):
            y, z = F[k][:, 1], F[k][:, 2]; V[k] = C[k] + np.outer(sec[:, 0] * A[k], y) + np.outer(sec[:, 1] * B[k], z)
            if borde is not None: V[k] += np.outer(borde(np.arctan2(sec[:, 1], sec[:, 0]), k / (m - 1)), F[k][:, 0])
        P = V.reshape(-1, 3)
        if pica > 0:
            cen = np.repeat(np.array(C), n, axis=0); d = P - cen; l = np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; r = fbm(P + 50, 0.55, 3); hoyo = suave(0.56, 0.72, ruido(P + 20, 1.15, 9)); P = P + d / l * ((r - 0.5) * 1.5 - hoyo * 0.8)[:, None] * pica * np.minimum(1, l / 1.2)
        kal = np.zeros(m * n) if calor is None else np.repeat(np.asarray(calor, float), n) if np.ndim(calor) == 1 else np.asarray(calor, float).reshape(-1)
        b = s.n; s.v.append(P); s.k.append(kal)
        for k in range(m - 1):
            for i in range(n): j = (i + 1) % n; s.f.append((b + k * n + i, b + k * n + j, b + (k + 1) * n + j, b + (k + 1) * n + i)); s.m.append(mat)
        s.n += m * n
        for q, on in ((0, tapa[0]), (m - 1, tapa[1])):
            if not on: continue
            c = P[q * n:(q + 1) * n].mean(0, keepdims=True); s.v.append(c); s.k.append(np.array([kal[q * n:(q + 1) * n].mean()])); o = s.n; s.n += 1
            for i in range(n): j = (i + 1) % n; s.f.append((b + q * n + j, b + q * n + i, o) if q == 0 else (b + q * n + i, b + q * n + j, o)); s.m.append(mat)
    def bola(s, c, r, mat=0, calor=0.0):
        t = np.linspace(0.02, math.pi - 0.02, 12); C = np.array([c + np.array([math.cos(a) * r, 0, 0]) for a in t]); F = [np.eye(3)] * len(t); s.barre(C, F, np.sin(t) * r, np.sin(t) * r, REDONDO, np.full(len(t), calor), mat)

def tramo(p, F, L, curva, n):
    """Un hueso de largo L que se dobla `curva` (radianes) hacia la palma: centros y marcos."""
    C, M = [np.array(p, float)], [F]; d = L / (n - 1)
    for i in range(1, n): F = F @ Ry(curva / (n - 1)); C.append(C[-1] + F[:, 0] * d); M.append(F)
    return np.array(C), M

def dedo(M, base, F, L, W, flex, curva, gordo=1.0, punta=False, hoja=0.0, garras=1.0):
    """Tres planchas encimadas y la garra. Devuelve dónde quedó la punta. `punta`: es el índice (lleva el calor). `hoja` de 0 a 1: la garra se abre en hoja."""
    p = np.array(base, float); largo = sum(L); ido = 0.0
    for i in range(2):
        F = F @ Ry(flex[i]); n = 15; C, Q = tramo(p, F, L[i] * 1.0, rad(4), n); t = np.linspace(0, 1, n)
        a = W[i] * (1.12 - 0.34 * t + 0.10 * suave(0.12, 0.0, t) - 0.12 * suave(0.90, 1.0, t)); b = a * 0.90 * (1 - 0.06 * t); kal = np.exp(-(largo - ido - t * L[i]) / 5.8) if punta else None
        if hoja > 0 and i == 1: a = a * (1 + 0.32 * hoja * suave(0.3, 1.0, t)); b = b * (1 - 0.10 * hoja)
        M.barre(C - Q[0][:, 0] * 0.0, Q, a, b, DEDO, kal, 0, 0.13 * gordo); M.bola(C[-1] - Q[-1][:, 2] * 0.25, W[i] * 0.70, 1, float(kal[-1]) if punta else 0.0)
        # el reborde de la plancha, donde pega la luz
        k0 = 2; M.barre(np.array([C[0] + Q[0][:, 0] * u for u in (0.1, 0.5, 0.95, 1.35)]), [Q[0]] * 4, np.array([0.9, 1.16, 1.16, 0.95]) * W[i] * 1.08, np.array([0.9, 1.16, 1.16, 0.95]) * W[i] * 0.98, DEDO, kal[:4] if punta else None, 0, 0.10); p = C[-1]; F = Q[-1]; ido += L[i]
    F = F @ Ry(flex[2]); n = 30; t = np.linspace(0, 1, n)
    if hoja <= 0:
        C, Q = tramo(p, F, L[2], curva, n); a = W[2] * (1.15 * (1 - t) ** 0.80 + 0.02) * (1 + 0.16 * suave(0.16, 0.02, t)); b = a * 1.16; M.barre(C, Q, a, b, GARRA, np.exp(-(1 - t) * L[2] / 5.8) if punta else None, 0, 0.09 * garras); M.garra = (C, a) if punta else getattr(M, 'garra', None); return C[-1], F
    Lh = mezcla(L[2], 19.0, hoja); C, Q = tramo(p - F[:, 0] * 1.2, F, Lh, curva * (1 - 0.72 * hoja), n); an = mezcla(W[2] * 1.15, 3.55, hoja); forma = np.interp(t, [0, 0.07, 0.17, 0.30, 0.55, 0.8, 0.93, 1], [0.50, 0.86, 0.58, 0.95, 0.86, 0.50, 0.21, 0.0]); a0 = W[2] * 1.15 * (1 - t) ** 0.8; a = mezcla(a0, an * forma, hoja) + 0.02; b = mezcla(a0 * 1.16, 1.15 * (1 - t) ** 0.55 + 0.04, hoja)
    sec = HOJA; filo = np.abs(sec[:, 0]) / np.abs(sec[:, 0]).max(); kal = np.zeros((n, len(sec)))
    for k in range(n): kal[k] = np.maximum(np.exp(-(1 - t[k]) * Lh / 5.6), hoja * (0.80 * filo ** 3.0 + 0.24) * suave(0.0, 0.16, np.array(t[k])))
    M.barre(C, Q, a, b, sec, kal, 6, 0.05); return C[-1], F

# --- la mano entera. J: índice, medio, anular, meñique: [abre (grados), nudillo, medio, punta, curva de la garra]; pulgar igual
POSES = {
    'senala': dict(J=[(1, 4, 9, 5, 16), (-3, 66, 92, 34, 34), (-6, 70, 94, 36, 34), (-10, 74, 94, 36, 34)], P=(30, 10, 14, 10, 26), rolar=30, cabeceo=12, giro=133),
    'toma1': dict(J=[(1, 2, 11, 7, 20), (-9, 34, 52, 26, 34), (-20, 36, 54, 28, 34), (-32, 38, 56, 28, 34)], P=(44, 4, 12, 10, 26), rolar=20, cabeceo=10, giro=133),
    'toma2': dict(J=[(2, 0, 13, 9, 24), (-15, 4, 20, 15, 34), (-33, 6, 22, 16, 34), (-54, 8, 26, 16, 34)], P=(60, -2, 10, 10, 28), rolar=12, cabeceo=8, giro=133),
    'cierra': dict(J=[(1, 4, 13, 9, 22), (4, 26, 44, 26, 30), (7, 40, 52, 30, 30), (9, 50, 60, 32, 30)], P=(18, 6, 16, 14, 30), rolar=24, cabeceo=10, giro=133),
    'hoja1': dict(J=[(1, 3, 6, 4, 14), (-3, 68, 92, 34, 34), (-6, 71, 94, 36, 34), (-10, 74, 94, 36, 34)], P=(32, 12, 16, 12, 26), rolar=28, cabeceo=11, giro=133, hoja=0.38),
    'hoja2': dict(J=[(1, 2, 4, 2, 10), (-3, 70, 92, 34, 34), (-6, 72, 94, 36, 34), (-10, 75, 94, 36, 34)], P=(34, 14, 18, 14, 26), rolar=24, cabeceo=9, giro=133, hoja=0.78),
    'hoja3': dict(J=[(1, 1, 2, 1, 8), (-3, 72, 92, 34, 34), (-6, 74, 94, 36, 34), (-10, 76, 94, 36, 34)], P=(36, 16, 20, 16, 26), rolar=20, cabeceo=8, giro=133, hoja=1.0),
    'habla1': dict(J=[(1, 6, 13, 9, 18), (-5, 44, 60, 30, 32), (-9, 52, 68, 32, 32), (-14, 58, 72, 32, 32)], P=(34, 8, 14, 10, 24), rolar=26, cabeceo=8, giro=143, cera=0.5),
    'habla2': dict(J=[(2, 4, 16, 12, 16), (-7, 24, 36, 22, 30), (-14, 34, 46, 24, 30), (-22, 42, 52, 26, 30)], P=(42, 4, 14, 10, 24), rolar=22, cabeceo=6, giro=152, cera=1.0),
    'hielo': dict(J=[(1, 4, 9, 5, 16), (-3, 66, 92, 34, 34), (-6, 70, 94, 36, 34), (-10, 74, 94, 36, 34)], P=(30, 10, 14, 10, 26), rolar=30, cabeceo=12, giro=133, hielo=1),
}
for i, n in enumerate(['e', 'ne', 'n', None, 'o', 'so', 's', 'se']):
    if n: POSES['va_' + n] = dict(POSES['senala'], giro=i * 45)
for i in range(5): POSES['gota%d' % i] = dict(POSES['senala'], sangre=i / 4)
POSES['cae'] = dict(POSES['senala'], sangre=1.0, sola=1)

def esculpe(o):
    M = Malla(); O = np.eye(3); K = [(0.2, 4.5, 0.35), (0.9, 1.55, 0.75), (0.2, -1.45, 0.6), (-1.3, -4.15, 0.1)]; L = [(10.2, 7.6, 9.4), (9.4, 7.4, 6.6), (8.8, 6.9, 6.4), (7.2, 5.6, 5.8)]; W = [(2.35, 1.95, 1.62), (2.2, 1.8, 1.5), (2.1, 1.7, 1.42), (1.8, 1.5, 1.25)]; punta = None
    for i in range(4):
        ab, a, b, c, cu = o['J'][i]; F = O @ Rz(rad(ab)); q, Fp = dedo(M, K[i], F, L[i], W[i], (rad(a), rad(b), rad(c)), rad(cu), punta=i == 0, hoja=o.get('hoja', 0) if i == 0 else 0); punta = (q, Fp) if i == 0 else punta
        # el nudillo: una púa corta hacia atrás
        t = np.linspace(0, 1, 9); F2 = F @ Ry(rad(a * 0.5 - 38)); C = np.array([np.array(K[i]) - F2[:, 0] * 1.6 + F2[:, 2] * (1.0 + u * 2.6) - F2[:, 0] * u * 1.5 for u in t]); M.barre(C, [F2 @ Ry(rad(-62))] * 9, (1 - t) ** 0.7 * W[i][0] * 0.86 + 0.02, (1 - t) ** 0.7 * W[i][0] * 0.95 + 0.02, GARRA, None, 0, 0.08)
    ab, a, b, c, cu = o['P']; dedo(M, (-9.6, 4.6, -1.7), Rz(rad(ab)) @ Rx(rad(-52)), (7.4, 5.8, 7.2), (2.35, 1.95, 1.6), (rad(a), rad(b), rad(c)), rad(cu))
    # el dorso: dos lamas encimadas y la muñeca
    for x0, x1, w0, w1, h0, h1, z in ((-10.4, -3.4, 4.0, 5.75, 2.6, 3.0, -0.35), (-5.2, 0.9, 6.0, 5.4, 3.1, 2.4, 0.05)):
        n = 15; t = np.linspace(0, 1, n); C = np.array([(mezcla(x0, x1, u), 0.15, z - 0.1 * (1 - u)) for u in t]); a = mezcla(w0, w1, t) * (1 + 0.07 * suave(0.85, 1, t)); b = mezcla(h0, h1, t) * (1 + 0.10 * suave(0.85, 1, t)); M.barre(C, [O] * n, a, b, DORSO, None, 0, 0.18)
    t = np.linspace(0, 1, 11); M.barre(np.array([(-9.4 - 4.6 * u, 0.1, -0.5) for u in t]), [O] * 11, mezcla(3.7, 3.1, t), mezcla(2.5, 2.4, t), DORSO, None, 1, 0.12)
    # el puño: una vuelta de hierro que se abre y termina rota, en puntas
    t = np.linspace(0, 1, 16); pua = lambda an, k: -(np.abs(((an / (2 * math.pi) * 7 + 0.15) % 1) - 0.5) * 2 * 5.4 + 1.8 * np.sin(an * 3 + 1)) * suave(0.55, 1.0, np.array(k))
    M.barre(np.array([(-12.8 - 6.0 * u, 0.1, -0.5) for u in t]), [O] * 16, 3.5 + 2.2 * t ** 1.5 + 0.5 * suave(0.1, 0.0, t), 2.9 + 1.7 * t ** 1.5 + 0.4 * suave(0.1, 0.0, t), DORSO, None, 0, 0.22, borde=pua, tapa=(True, False))
    for j in range(3): B = O @ Rz(rad((-9, 7, -4)[j])) @ Ry(rad((5, -7, 9)[j])); M.barre(np.array([np.array((-10.6 - 1.25 * j, 0.1, -0.45)) + B[:, 0] * (u - 1.5) * 0.52 for u in range(4)]), [B] * 4, np.array([3.6, 4.15, 4.2, 3.7]) * (1 - 0.03 * j), np.array([2.75, 3.25, 3.3, 2.85]), DORSO, None, 3, 0.16)
    return M, punta

# --- el taller
S = bpy.context.scene
def limpia():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def nodo(nt, tipo, **k):
    n = nt.nodes.new(tipo)
    for a, b in k.items(): setattr(n, a, b)
    return n
def materiales():
    R = []
    for i, nom in enumerate(['hierro', 'junta', 'cera', 'venda', 'hielo', 'sangre', 'negra']):
        m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links; sal = nodo(nt, 'ShaderNodeOutputMaterial'); mix = nodo(nt, 'ShaderNodeMixShader', name='pase'); emi = nodo(nt, 'ShaderNodeEmission'); bs = nodo(nt, 'ShaderNodeBsdfPrincipled'); at = nodo(nt, 'ShaderNodeAttribute', attribute_name='calor'); tc = nodo(nt, 'ShaderNodeTexCoord')
        n1 = nodo(nt, 'ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 0.42; n1.inputs['Detail'].default_value = 5; n2 = nodo(nt, 'ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 1.9; n2.inputs['Detail'].default_value = 4; L.new(tc.outputs['Object'], n1.inputs['Vector']); L.new(tc.outputs['Object'], n2.inputs['Vector'])
        if nom == 'cera':
            bs.inputs['Base Color'].default_value = (0.78, 0.62, 0.40, 1); bs.inputs['Roughness'].default_value = 0.42; bs.inputs['Subsurface Weight'].default_value = 0.6; bs.inputs['Subsurface Radius'].default_value = (1.2, 0.6, 0.3)
        elif nom == 'hielo':
            bs.inputs['Base Color'].default_value = (0.50, 0.78, 1.0, 1); bs.inputs['Roughness'].default_value = 0.10; bs.inputs['Transmission Weight'].default_value = 0.35; bs.inputs['IOR'].default_value = 1.31; bs.inputs['Emission Color'].default_value = (0.12, 0.42, 1.0, 1); bs.inputs['Emission Strength'].default_value = 0.30
        elif nom == 'sangre':
            bs.inputs['Base Color'].default_value = (0.42, 0.004, 0.003, 1); bs.inputs['Roughness'].default_value = 0.09; bs.inputs['Coat Weight'].default_value = 1.0; bs.inputs['Coat Roughness'].default_value = 0.04; bs.inputs['Subsurface Weight'].default_value = 0.25; bs.inputs['Subsurface Radius'].default_value = (0.9, 0.05, 0.03)
        elif nom == 'venda':
            rv = nodo(nt, 'ShaderNodeValToRGB'); e = rv.color_ramp.elements; e[0].position = 0.35; e[0].color = (0.060, 0.004, 0.004, 1); e[1].position = 0.66; e[1].color = (0.30, 0.018, 0.012, 1); L.new(n2.outputs[0], rv.inputs[0]); L.new(rv.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = 0.62
        else:
            r1 = nodo(nt, 'ShaderNodeValToRGB'); e = r1.color_ramp.elements; e[0].position = 0.38; e[0].color = (0.030, 0.026, 0.025, 1); e[1].position = 0.66; e[1].color = (0.135, 0.123, 0.12, 1); L.new(n1.outputs[0], r1.inputs[0]); ox = nodo(nt, 'ShaderNodeValToRGB'); e = ox.color_ramp.elements; e[0].position = 0.58; e[0].color = (0, 0, 0, 1); e[1].position = 0.74; e[1].color = (1, 1, 1, 1); L.new(n2.outputs[0], ox.inputs[0])
            mx = nodo(nt, 'ShaderNodeMix', data_type='RGBA'); mx.inputs[7].default_value = (0.20, 0.062, 0.022, 1); L.new(r1.outputs[0], mx.inputs[6]); mo = nodo(nt, 'ShaderNodeMath', operation='MULTIPLY'); mo.inputs[1].default_value = 0.55; L.new(ox.outputs[0], mo.inputs[0]); L.new(mo.outputs[0], mx.inputs[0])
            ge = nodo(nt, 'ShaderNodeNewGeometry'); po = nodo(nt, 'ShaderNodeValToRGB'); e = po.color_ramp.elements; e[0].position = 0.515; e[0].color = (0, 0, 0, 1); e[1].position = 0.60; e[1].color = (1, 1, 1, 1); L.new(ge.outputs['Pointiness'], po.inputs[0]); mg = nodo(nt, 'ShaderNodeMix', data_type='RGBA'); mg.inputs[7].default_value = (0.92, 0.88, 0.83, 1); L.new(mx.outputs[2], mg.inputs[6]); L.new(po.outputs[0], mg.inputs[0]); L.new(mg.outputs[2], bs.inputs['Base Color']); bs.inputs['Metallic'].default_value = 0.88
            rr = nodo(nt, 'ShaderNodeMapRange'); rr.inputs[3].default_value = 0.30; rr.inputs[4].default_value = 0.62; L.new(n2.outputs[0], rr.inputs[0]); L.new(rr.outputs[0], bs.inputs['Roughness']); bu = nodo(nt, 'ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.35; bu.inputs['Distance'].default_value = 0.35; L.new(n2.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], bs.inputs['Normal'])
            if nom == 'negra': r1.color_ramp.elements[0].color = (0.010, 0.008, 0.008, 1); r1.color_ramp.elements[1].color = (0.030, 0.025, 0.024, 1); mg.inputs[7].default_value = (0.16, 0.12, 0.11, 1); mo.inputs[1].default_value = 0; rr.inputs[3].default_value = 0.42
            if nom == 'junta': r1.color_ramp.elements[0].color = (0.02, 0.018, 0.017, 1); r1.color_ramp.elements[1].color = (0.06, 0.055, 0.052, 1); mg.inputs[7].default_value = (0.12, 0.11, 0.10, 1)
        # el calor: baja desde la punta y se mete por las grietas de la costra
        vo = nodo(nt, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = 0.46; L.new(tc.outputs['Object'], vo.inputs['Vector']); gr = nodo(nt, 'ShaderNodeMapRange'); gr.inputs[1].default_value = 0.0; gr.inputs[2].default_value = 0.16; gr.inputs[3].default_value = 1.0; gr.inputs[4].default_value = 0.0; L.new(vo.outputs['Distance'], gr.inputs[0])
        a1 = nodo(nt, 'ShaderNodeMath', operation='MULTIPLY_ADD'); a1.inputs[1].default_value = 0.62; a1.inputs[2].default_value = 0.52; L.new(gr.outputs[0], a1.inputs[0]); a2 = nodo(nt, 'ShaderNodeMath', operation='MULTIPLY'); L.new(at.outputs['Fac'], a2.inputs[0]); L.new(a1.outputs[0], a2.inputs[1]); a3 = nodo(nt, 'ShaderNodeMath', operation='MAXIMUM'); pw = nodo(nt, 'ShaderNodeMath', operation='POWER'); pw.inputs[1].default_value = 3.0; L.new(at.outputs['Fac'], pw.inputs[0]); L.new(a2.outputs[0], a3.inputs[0]); L.new(pw.outputs[0], a3.inputs[1])
        if nom in ('cera', 'hielo', 'sangre'): emi.inputs[1].default_value = 0.0
        else: L.new(a3.outputs[0], emi.inputs[1])
        L.new(bs.outputs[0], mix.inputs[1]); L.new(emi.outputs[0], mix.inputs[2]); mix.inputs[0].default_value = 0; L.new(mix.outputs[0], sal.inputs[0]); R.append(m)
    return R
def luz(nom, tipo, donde, hacia, fuerza, color, talla=6.0, ta2=None):
    d = bpy.data.lights.new(nom, tipo); d.energy = fuerza; d.color = color
    if tipo == 'AREA': d.shape = 'RECTANGLE'; d.size = talla; d.size_y = ta2 or talla
    else: d.shadow_soft_size = talla
    o = bpy.data.objects.new(nom, d); S.collection.objects.link(o); o.location = donde; from mathutils import Vector; o.rotation_euler = (Vector(hacia) - Vector(donde)).to_track_quat('-Z', 'Y').to_euler(); return o
def monta(nom, o):
    limpia(); M, (q, _) = esculpe(o); G = Ry(rad(o['cabeceo'])) @ Rx(rad(o['rolar'])); d = G @ (q - np.array([0.2, 4.5, 0.35])); G = Rz(rad(o['giro']) - math.atan2(d[1], d[0])) @ G; V = np.vstack(M.v) @ G.T; q = G @ q; me = bpy.data.meshes.new(nom); me.from_pydata(V.tolist(), [], M.f); at = me.attributes.new('calor', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.concatenate(M.k).astype(np.float32)); mats = materiales()
    for m in mats: me.materials.append(m)
    me.polygons.foreach_set('material_index', np.array(M.m, np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(M.f), bool)); me.update(); me.set_sharp_from_angle(angle=rad(48)); ob = bpy.data.objects.new(nom, me); S.collection.objects.link(ob)
    encima(o, M.garra[0] @ G.T, M.garra[1], mats) if getattr(M, 'garra', None) else None
    if o.get('sola'): bpy.data.objects.remove(ob, do_unlink=True)
    cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; c = bpy.data.objects.new('c', cd); S.collection.objects.link(c); L = [np.array(x.matrix_world @ v.co) for x in S.collection.objects if x.type == 'MESH' and (x.name.startswith('cera') or x.name.startswith('hielo') or x.name.startswith('sangre')) for v in x.data.vertices]; V = np.vstack([V] + ([np.array(L)] if L else [])); return ob, q, (V[:, 0].min(), V[:, 0].max(), V[:, 1].min(), V[:, 1].max()), c
def suelta(nom, M, mat):
    me = bpy.data.meshes.new(nom); me.from_pydata(np.vstack(M.v).tolist(), [], M.f); me.materials.append(mat); me.polygons.foreach_set('use_smooth', np.ones(len(M.f), bool)); me.update(); me.set_sharp_from_angle(angle=rad(38)); ob = bpy.data.objects.new(nom, me); S.collection.objects.link(ob); return ob
def marco(d): d = d / np.linalg.norm(d); z = np.array([0, 0, 1.0]) - d * d[2]; z = z / np.linalg.norm(z) if np.linalg.norm(z) > 1e-3 else np.array([0, 1.0, 0]); return np.c_[d, np.cross(z, d), z]
def gota(M, p, l, r):
    """Una gota que cuelga de `p`: cuello fino y panza abajo (hacia abajo en la pantalla)."""
    n = 26; t = np.linspace(0, 1, n); R = np.interp(t, [0, 0.10, 0.34, 0.55, 0.74, 0.88, 0.96, 1], [0.75, 0.52, 0.46, 0.80, 1.0, 0.84, 0.50, 0.03]) * r; M.barre(np.array([p + np.array([0, -l * u, 0]) for u in t]), [marco(np.array([0, -1.0, 0]))] * n, R, R, REDONDO)
def encima(o, C, A, mats):
    """La cera de la vela, el hielo y la sangre, sobre la garra del índice (C: por dónde va, A: su grueso, ya en la pantalla)."""
    n = len(C); t = np.linspace(0, 1, n); T = np.gradient(C, axis=0); en = lambda u: np.array([np.interp(u, t, C[:, k]) for k in range(3)]); gr = lambda u: float(np.interp(u, t, A))
    if o.get('cera'):
        k = o['cera']; M = Malla(); i = t > 0.10; m = int(i.sum()); w = A[i] * 0.92 + 0.62 * k * (0.8 + 0.35 * np.sin(t[i] * 17) * np.cos(t[i] * 7 + 1)); w[-3:] = np.array([0.8, 0.62, 0.34]); M.barre(C[i], [marco(v) for v in T[i]], w, w * 1.05, REDONDO, None, 0, 0.10)
        for u, l, g in ((0.24, 4.4, 0.62), (0.42, 2.5, 0.56), (0.60, 5.4, 0.60), (0.80, 2.2, 0.46)): p = en(u); gota(M, p + np.array([0, -gr(u) * 0.35, 0.5]), l * k + 0.5, g * 1.25)
        suelta('cera', M, mats[2])
        M = Malla(); M.barre(np.array([C[-1] + np.array([0, u, 0]) for u in (0, 0.5, 1.0, 1.4)]), [marco(np.array([0, 1.0, 0]))] * 4, np.array([0.2, 0.17, 0.15, 0.05]), np.array([0.2, 0.17, 0.15, 0.05]), REDONDO); suelta('mecha', M, mats[1])
    if o.get('hielo'):
        for j, (u, an, sal, l, w) in enumerate(((0.97, 0.0, 0.05, 3.0, 0.62), (0.80, 1.05, 0.62, 5.6, 0.86), (0.72, -1.15, 0.70, 4.9, 0.80), (0.56, 0.95, 0.85, 4.6, 0.92), (0.46, -1.0, 0.95, 3.8, 0.80), (0.86, -0.75, 0.42, 3.4, 0.55), (0.34, 1.1, 1.05, 3.0, 0.72), (0.62, 0.15, 0.5, 3.6, 0.6))):
            f = marco(np.array([np.interp(u, t, T[:, k]) for k in range(3)])); lado = f[:, 1] * math.sin(an) + f[:, 2] * math.cos(an); d = f[:, 0] * math.cos(sal) + lado * math.sin(sal); M = Malla(); q = marco(d); p = en(u) - d * 0.8; r = np.array([0.55, 1.0, 1.0, 0.92, 0.02]) * w; hexa = np.array([(math.cos(x), math.sin(x)) for x in np.linspace(0, 2 * math.pi, 6, endpoint=False) + j]); M.barre(np.array([p + d * l * v for v in (0, 0.12, 0.5, 0.68, 1.0)]), [q] * 5, r, r, hexa)
            ob = suelta('hielo%d' % j, M, mats[4]); ob.data.polygons.foreach_set('use_smooth', np.zeros(len(M.f), bool))
    if o.get('sangre') is not None:
        k = o['sangre']; M = Malla(); i = t > 0.30; m = int(i.sum()); u = (t[i] - 0.30) / 0.70; w = A[i] * 1.02 + 0.30 * suave(0, 0.12, u) * (1 - 0.25 * np.sin(u * 14)); w[-2:] = np.array([0.30, 0.05]); borde = lambda an, kk: -suave(0.12, 0.0, np.array(kk)) * (1.6 + 1.6 * np.sin(an * 3 + 0.6) + 0.8 * np.sin(an * 5)); M.barre(C[i], [marco(v) for v in T[i]], w, w * 1.12, REDONDO, None, 0, 0.0, borde=borde)
        c = 0.72; p = en(c) + np.array([0.0, -gr(c) * 0.75, 0.35]); M2 = Malla() if o.get('sola') else M; gota(M2, p, 1.0 + 5.4 * k, 0.45 + 1.25 * k ** 0.8); suelta('sangre', M2, mats[5])
def pinta(arch, an, al, mue):
    S.render.resolution_x = an; S.render.resolution_y = al; S.render.resolution_percentage = 100; S.cycles.samples = mue; S.render.filepath = arch; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(arch); a = np.array(im.pixels[:], np.float32).reshape(al, an, 4)[::-1]; bpy.data.images.remove(im); os.remove(arch); return a
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.render.film_transparent = True; S.render.image_settings.file_format = 'OPEN_EXR'; S.render.image_settings.color_depth = '16'; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.cycles.filter_width = 1.2; S.render.threads_mode = 'FIXED'; S.render.threads = 2
W = bpy.data.worlds.new('w') if not S.world else S.world; S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (0.42, 0.46, 0.60, 1)
SALE = {}; pj = SAL + '/poses.json'
if os.path.exists(pj): SALE = json.load(open(pj))
for nom in (list(POSES) if QUE == 'todas' else QUE.split(',')):
    o = POSES[nom]; ob, q, (x0, x1, y0, y1), c = monta(nom, o); m = 1.4 # la caja, justa: lo que ocupa y un canto de aire (en unidades enteras, para que la punta no se corra)
    X0, X1, Y0, Y1 = math.floor(x0 - m), math.ceil(x1 + m), math.floor(y0 - m), math.ceil(y1 + m); an, al = X1 - X0, Y1 - Y0; cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2; c.data.ortho_scale = max(an, al); c.location = (cx, cy, 120); c.data.clip_end = 400; S.camera = c; H = [float(q[0] - X0), float(Y1 - q[1])]; AN, AL = round(an * PU), round(al * PU)
    for m in bpy.data.materials:
        if m.node_tree and 'pase' in m.node_tree.nodes: m.node_tree.nodes['pase'].inputs[0].default_value = 0
    W.node_tree.nodes['Background'].inputs[1].default_value = 0.20; m0 = (cx, cy, 0)
    K = [luz('clave', 'AREA', (cx - 34, cy + 46, 62), m0, 84000, (1.0, 0.94, 0.86), 15, 15), luz('canto', 'AREA', (cx - 60, cy + 40, -26), m0, 80000, (0.86, 0.93, 1.0), 10, 50), luz('canto2', 'AREA', (cx + 30, cy + 60, -14), m0, 128000, (0.90, 0.95, 1.0), 8, 44), luz('sangre', 'AREA', (cx - 38, cy - 50, 14), m0, 26000, (1.0, 0.16, 0.08), 22, 22)]
    b = pinta(SAL + '/_t.exr', AN, AL, MUE)
    for l in K: l.hide_render = True
    W.node_tree.nodes['Background'].inputs[1].default_value = 0
    lz = [luz('brasa', 'POINT', (q[0] - math.cos(rad(o['giro'])) * 0.6, q[1] - math.sin(rad(o['giro'])) * 0.6, q[2] + 3.4), m0, 1500, (1, 1, 1), 1.2)] if not o.get('cera') else [luz('vela', 'POINT', (q[0], q[1] + 5.0, q[2] + 3.5), m0, 4200 * o['cera'], (1, 1, 1), 1.6)]
    if o.get('hoja'): lz.append(luz('hoja', 'POINT', (q[0] - math.cos(rad(o['giro'])) * 9, q[1] - math.sin(rad(o['giro'])) * 9, q[2] + 6), m0, 2600 * o['hoja'], (1, 1, 1), 2.5))
    l = pinta(SAL + '/_t.exr', AN, AL, max(16, MUE // 2))
    for m in bpy.data.materials:
        if m.node_tree and 'pase' in m.node_tree.nodes: m.node_tree.nodes['pase'].inputs[0].default_value = 1
    S.cycles.use_denoising = False; h = pinta(SAL + '/_t.exr', AN, AL, 12); S.cycles.use_denoising = True
    np.savez_compressed(f'{SAL}/{nom}.npz', b=b.astype(np.float16), l=l[..., :3].mean(-1).astype(np.float16), h=h[..., 0].astype(np.float16)); SALE[nom] = dict(punta=H, caja=[an, al], giro=o['giro']); json.dump(SALE, open(pj, 'w')); print('POSE', nom, 'caja', an, al, 'punta', [round(v, 2) for v in H], flush=True)
