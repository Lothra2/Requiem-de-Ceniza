"""Los movimientos de los cuerpos humanoides del acto 1 en 3D (28 dic 2026).

La base son los clips de Universal Animation Library (Quaternius, licencia CC0). Nunca son el resultado: acá se leen, se pasan a un esqueleto con otras medidas y encima se les pone la postura y el peso de
cada enemigo por capas, los pies clavados por cinemática inversa, los golpes estirados a su medida y los bucles cerrados.

Todo en metros, Y arriba, mira a +Z, su izquierda es +X (lo mismo que el archivo .c3d). Cuaterniones (x, y, z, w). El largo de cada hueso corre por su +Y local, como en UAL.
"""
import json, struct, os, math
import numpy as np
from numba import njit

UAL = ('/home/user/b3d_base/UAL1_Standard_RM.glb', '/home/user/b3d_base/UAL2_Standard_RM.glb')
NUCLEO = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head',
          'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r',
          'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']
G = math.pi / 180

# ---------------------------------------------------------------- cuaterniones (todo vectorizado: la última dimensión es x, y, z, w)
def qmul(a, b):
    a, b = np.asarray(a, float), np.asarray(b, float); ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def qinv(q): return np.asarray(q, float) * np.array([-1, -1, -1, 1.0])
def qrot(q, v):
    q, v = np.asarray(q, float), np.asarray(v, float); u = q[..., :3]; w = q[..., 3:4]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def qeje(eje, ang):
    """Giro de `ang` radianes (puede ser una lista, uno por cuadro) alrededor de `eje`."""
    e = np.asarray(eje, float); e = e / (np.linalg.norm(e, axis=-1, keepdims=True) + 1e-12); a = np.asarray(ang, float)[..., None] * 0.5
    return np.concatenate([np.broadcast_to(e, a.shape[:-1] + (3,)) * np.sin(a), np.cos(a)], -1)
def qnor(q): return q / (np.linalg.norm(q, axis=-1, keepdims=True) + 1e-12)
def qslerp(a, b, t):
    a, b = np.asarray(a, float), np.asarray(b, float); t = np.asarray(t, float); t = t[..., None] if t.ndim == a.ndim - 1 or t.ndim == 0 else t
    d = (a * b).sum(-1, keepdims=True); b = np.where(d < 0, -b, b); d = np.clip(np.abs(d), 0, 1); th = np.arccos(d); s = np.sin(th)
    k0 = np.where(s > 1e-5, np.sin((1 - t) * th) / np.maximum(s, 1e-9), 1 - t); k1 = np.where(s > 1e-5, np.sin(t * th) / np.maximum(s, 1e-9), t); return qnor(a * k0 + b * k1)
def qentre(a, b):
    """El giro más corto que lleva la dirección a hasta la b."""
    a, b = np.asarray(a, float), np.asarray(b, float); a = a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12); b = b / (np.linalg.norm(b, axis=-1, keepdims=True) + 1e-12)
    c = np.cross(a, b); d = (a * b).sum(-1, keepdims=True); q = np.concatenate([c, 1 + d], -1); m = np.linalg.norm(q, axis=-1, keepdims=True)
    return np.where(m > 1e-6, q / np.maximum(m, 1e-9), np.array([1.0, 0, 0, 0]))
def qmat(q):
    x, y, z, w = np.moveaxis(np.asarray(q, float), -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)
def qdem(M):
    """De matriz de giro a cuaternión."""
    M = np.asarray(M, float); K = np.empty(M.shape[:-2] + (4, 4)); m = lambda i, j: M[..., i, j]
    K[..., 0, 0] = m(0, 0) - m(1, 1) - m(2, 2); K[..., 1, 1] = m(1, 1) - m(0, 0) - m(2, 2); K[..., 2, 2] = m(2, 2) - m(0, 0) - m(1, 1); K[..., 3, 3] = m(0, 0) + m(1, 1) + m(2, 2)
    K[..., 0, 1] = K[..., 1, 0] = m(0, 1) + m(1, 0); K[..., 0, 2] = K[..., 2, 0] = m(0, 2) + m(2, 0); K[..., 1, 2] = K[..., 2, 1] = m(1, 2) + m(2, 1)
    K[..., 0, 3] = K[..., 3, 0] = m(2, 1) - m(1, 2); K[..., 1, 3] = K[..., 3, 1] = m(0, 2) - m(2, 0); K[..., 2, 3] = K[..., 3, 2] = m(1, 0) - m(0, 1)
    w, v = np.linalg.eigh(K / 3); return v[..., -1]
def qseguido(Q):
    """Sin saltos de signo de un cuadro al siguiente (Q: cuadros x huesos x 4)."""
    Q = Q.copy()
    for i in range(1, len(Q)): s = np.sign((Q[i] * Q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; Q[i] *= s
    return Q
def suave(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- el esqueleto
class Esq:
    """Huesos en orden (el padre siempre antes): nombre, padre, corrimiento y giro local del reposo."""
    def __init__(s, n, p, t, q): s.n, s.p, s.t, s.q = list(n), list(p), np.asarray(t, float), qnor(np.asarray(q, float)); s.i = {k: j for j, k in enumerate(s.n)}
    def copia(s): return Esq(s.n, s.p, s.t.copy(), s.q.copy())
    def agrega(s, nombre, padre, pos_mundo, q_mundo=None):
        """Suma un hueso nuevo donde se diga (lugar y giro en el mundo, en el reposo de ahora)."""
        T, Q = s.mundo(); p = s.i[padre]; q = np.array([0, 0, 0, 1.0]) if q_mundo is None else np.asarray(q_mundo, float)
        s.t = np.concatenate([s.t, qrot(qinv(Q[p]), np.asarray(pos_mundo, float) - T[p])[None]]); s.q = np.concatenate([s.q, qmul(qinv(Q[p]), q)[None]]); s.n.append(nombre); s.p.append(p); s.i[nombre] = len(s.n) - 1; return s.i[nombre]
    def cadena(s, nombre, padre, puntos):
        """Una cadena que cuelga: `puntos` (n + 1 lugares) da n huesos, cada uno con su +Y hacia el que sigue."""
        P = np.asarray(puntos, float); o = []; q = None
        for k in range(len(P) - 1):
            y = P[k + 1] - P[k]; q0 = qentre([0, 1.0, 0], y) if q is None else qmul(qentre(qrot(q, [0, 1.0, 0]), y), q); q = q0
            o.append(s.agrega(f'{nombre}_{k + 1}', padre if k == 0 else f'{nombre}_{k}', P[k], q0))
        return o
    def mundo(s, q=None, raiz=None):
        """Lugar y giro de cada hueso en el mundo. q: (..., huesos, 4) giros locales (sin nada, el reposo); raiz: corrimiento de la pelvis."""
        q = s.q if q is None else np.asarray(q, float); f = q.shape[:-2]; T = np.empty(f + (len(s.n), 3)); Q = np.empty(f + (len(s.n), 4))
        for i, p in enumerate(s.p):
            if p < 0: T[..., i, :] = s.t[i] + (0 if raiz is None else np.asarray(raiz, float)); Q[..., i, :] = q[..., i, :]
            else: T[..., i, :] = T[..., p, :] + qrot(Q[..., p, :], s.t[i]); Q[..., i, :] = qmul(Q[..., p, :], q[..., i, :])
        return T, Q
    def hijos(s, i): return [j for j, p in enumerate(s.p) if p == i]

# ---------------------------------------------------------------- leer UAL
_C = {}
def _abre(f):
    if f in _C: return _C[f]
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[20 + n + 8:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; t = {5126: 'f4', 5123: 'u2', 5121: 'u1', 5125: 'u4'}[a['componentType']]
        return np.frombuffer(b, '<' + t, a['count'] * k, o).reshape(a['count'], k)
    _C[f] = (j, acc, {x['name']: i for i, x in enumerate(j['nodes'])}, {a['name']: a for a in j['animations']}); return _C[f]
def esqueleto_ual(nombres=NUCLEO):
    """El maniquí de UAL en su reposo (brazos en cruz), con la pelvis de raíz."""
    j, acc, ix, _ = _abre(UAL[0]); N = j['nodes']; P = {}
    for i, x in enumerate(N):
        for c in x.get('children', []): P[c] = i
    t = lambda i: np.array(N[i].get('translation', [0, 0, 0]), float); q = lambda i: np.array(N[i].get('rotation', [0, 0, 0, 1]), float); T, Q, pa = [], [], []
    for n in nombres:
        i = ix[n]
        if n == 'pelvis': r = ix['root']; T.append(t(r) + qrot(q(r), t(i))); Q.append(qmul(q(r), q(i))); pa.append(-1)
        else: T.append(t(i)); Q.append(q(i)); pa.append(nombres.index(N[P[i]]['name']))
    return Esq(nombres, pa, T, Q)
def clip_ual(nombre, nombres=NUCLEO):
    """Un clip de UAL a 30 cuadros: dict(q: cuadros x huesos x 4, r: la pelvis en el mundo (cuadros x 3), ruta: lo que camina la raíz (cuadros x 3), fps)."""
    f = next(f for f in UAL if nombre in _abre(f)[3]); j, acc, ix, an = _abre(f); a = an[nombre]; N = j['nodes']; D = {}
    for c in a['channels']: s = a['samplers'][c['sampler']]; D[(N[c['target']['node']]['name'], c['target']['path'])] = (acc(s['input'])[:, 0].astype(float), acc(s['output']).astype(float))
    dur = max(v[0][-1] for v in D.values()); n = int(round(dur * 30)) + 1; T = np.linspace(0, dur, n)
    def pista(n_, que):
        x = N[ix[n_]]; de = np.array(x.get('translation' if que == 'translation' else 'rotation', [0, 0, 0] if que == 'translation' else [0, 0, 0, 1]), float)
        if (n_, que) not in D: return np.tile(de, (n, 1))
        t, v = D[(n_, que)]
        if len(t) == 1: return np.tile(v[0], (n, 1))
        k = np.clip(np.searchsorted(t, T, 'right') - 1, 0, len(t) - 2); w = np.clip((T - t[k]) / np.maximum(t[k + 1] - t[k], 1e-9), 0, 1); return v[k] + (v[k + 1] - v[k]) * w[:, None] if que == 'translation' else qslerp(v[k], v[k + 1], w)
    rt, rq, pt, pq = pista('root', 'translation'), pista('root', 'rotation'), pista('pelvis', 'translation'), pista('pelvis', 'rotation')
    q = np.stack([qmul(rq, pq) if m == 'pelvis' else pista(m, 'rotation') for m in nombres], 1); r = rt + qrot(rq, pt); ruta = rt - rt[0]; return dict(n=nombre, q=qseguido(qnor(q)), r=r, ruta=ruta, fps=30.0, dur=dur)

# ---------------------------------------------------------------- poner en postura (sirve para un reposo y para un clip entero: q puede ser huesos x 4 o cuadros x huesos x 4)
X_, Y_, Z_ = np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0])
def _padre(esq, q, raiz, i): T, Q = esq.mundo(q, raiz); p = esq.p[i]; return (np.zeros(3) if p < 0 else T[..., p, :]), (np.broadcast_to([0, 0, 0, 1.0], Q.shape[:-2] + (4,)) if p < 0 else Q[..., p, :])
def gira(esq, q, hueso, eje, grados, raiz=None):
    """Gira un hueso (y lo que cuelga de él) alrededor de un eje del mundo. `grados` puede ser uno por cuadro."""
    i = esq.i[hueso]; Qp = _padre(esq, q, raiz, i)[1]; q = q.copy(); q[..., i, :] = qmul(qinv(Qp), qmul(qeje(eje, np.asarray(grados, float) * G), qmul(Qp, q[..., i, :]))); return q
def tuerce(esq, q, hueso, eje, grados):
    """Gira un hueso alrededor de un eje propio (X dobla codos y rodillas, Y lo tuerce sobre su largo)."""
    i = esq.i[hueso]; q = q.copy(); q[..., i, :] = qmul(q[..., i, :], qeje(eje, np.asarray(grados, float) * G)); return q
def apunta(esq, q, hueso, hacia, rollo=0.0, raiz=None, peso=1.0):
    """El hueso mira hacia `hacia` (en el mundo) por el camino más corto; `rollo` lo tuerce sobre sí mismo."""
    i = esq.i[hueso]; T, Q = esq.mundo(q, raiz); y = qrot(Q[..., i, :], Y_); r = qentre(y, np.broadcast_to(np.asarray(hacia, float), y.shape)); q = q.copy(); p = esq.p[i]; Qp = Q[..., p, :] if p >= 0 else np.broadcast_to([0, 0, 0, 1.0], y.shape[:-1] + (4,))
    n = qmul(qinv(Qp), qmul(r, Q[..., i, :])); n = qmul(n, qeje(Y_, np.asarray(rollo, float) * G)); q[..., i, :] = n if np.isscalar(peso) and peso == 1 else qslerp(q[..., i, :], n, np.broadcast_to(peso, y.shape[:-1])); return q
def orienta(esq, q, hueso, Qm, raiz=None):
    """Le fija el giro en el mundo."""
    i = esq.i[hueso]; Qp = _padre(esq, q, raiz, i)[1]; q = q.copy(); q[..., i, :] = qmul(qinv(Qp), Qm); return q
def alcanza(esq, q, cadena, meta, polo, raiz=None, estira=0.999):
    """Cinemática inversa de dos huesos (muslo, canilla, pie o brazo, antebrazo, mano): el tercero llega a `meta` y la coyuntura del medio apunta a `polo`."""
    a, b, c = (esq.i[k] for k in cadena); T, Q = esq.mundo(q, raiz); meta = np.broadcast_to(np.asarray(meta, float), T[..., a, :].shape); polo = np.broadcast_to(np.asarray(polo, float), meta.shape); L1, L2 = np.linalg.norm(esq.t[b]), np.linalg.norm(esq.t[c]); v = meta - T[..., a, :]; D = np.clip(np.linalg.norm(v, axis=-1), abs(L1 - L2) + 1e-3, (L1 + L2) * estira)
    co = np.clip((D * D - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1); fi = np.arccos(co); l = np.stack([fi * 0, L1 + L2 * np.cos(fi), L2 * np.sin(fi)], -1); l1 = l / np.linalg.norm(l, axis=-1, keepdims=True); k = np.array([0, L1, 0.0]) - l1 * (l1[..., 1:2] * L1); k = np.where(np.linalg.norm(k, axis=-1, keepdims=True) > 1e-6, k, np.array([0, 0, -1.0])); l2 = k / np.linalg.norm(k, axis=-1, keepdims=True)
    e1 = v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12); e2 = polo - e1 * (polo * e1).sum(-1, keepdims=True); e2 = e2 / (np.linalg.norm(e2, axis=-1, keepdims=True) + 1e-12)
    A = np.stack([e1, e2, np.cross(e1, e2)], -1); B = np.stack([l1, l2, np.cross(l1, l2)], -1); Qa = qdem(A @ np.swapaxes(B, -1, -2)); p = esq.p[a]; Qp = Q[..., p, :]; q = q.copy(); q[..., a, :] = qmul(qinv(Qp), Qa); q[..., b, :] = qeje(X_, fi); return q
def pie_plano(esq0, lado, yaw=0.0, pitch=0.0, roll=0.0):
    """El giro en el mundo de un pie apoyado: hacia dónde mira la punta, cuánto se alza el talón (pitch +) y cuánto se vuelca."""
    Q0 = esq0.mundo()[1][esq0.i[f'foot_{lado}']]; return qmul(qeje(Y_, np.asarray(yaw, float) * G), qmul(qeje(X_, np.asarray(pitch, float) * G), qmul(qeje(Z_, np.asarray(roll, float) * G), Q0)))
def humanoide(esc=0.95, largos=None):
    """El esqueleto UAL a otra medida. `largos`: {hueso: por cuánto se estira lo que le sigue}."""
    e = esqueleto_ual(); e.t = e.t * esc
    for h, k in (largos or {}).items():
        for j in e.hijos(e.i[h]): e.t[j] = e.t[j] * k
    return e

# ---------------------------------------------------------------- un movimiento en construcción
def onda(t, *claves):
    """Una curva suave que pasa por (tiempo, valor): entre clave y clave acelera y frena; antes y después se queda. Una tercera cifra en la clave es el tipo de llegada: 's' suave, 'l' pareja, 'g' de golpe (arranca lento y llega con todo), 'a' de un tirón y se asienta."""
    t = np.asarray(t, float); K = sorted(claves, key=lambda k: k[0]); v = np.full(t.shape, float(K[0][1]))
    for a, b in zip(K, K[1:]):
        u = np.clip((t - a[0]) / max(b[0] - a[0], 1e-9), 0, 1); q = b[2] if len(b) > 2 else 's'; e = {'s': u * u * (3 - 2 * u), 'l': u, 'g': u ** 2.6, 'a': 1 - (1 - u) ** 3, 'r': 1 - (1 - u) ** 2 * (1 - 2.2 * u * (1 - u))}[q]; v = np.where(t >= a[0], a[1] + (b[1] - a[1]) * e, v)
    return np.where(t >= K[-1][0], K[-1][1], v)
def ruido1(t, k, s, per=None):
    """Temblor suave de -1 a 1; con `per` da la vuelta exacta en esos segundos."""
    g = np.random.default_rng(int(s) + 991); t = np.asarray(t, float); o = np.zeros(t.shape); T = per or 97.0; n0 = max(1, int(round(k * T)))
    for i in range(3): m = n0 * (i + 1) + (i if i else 0); o += np.sin(2 * math.pi * m * t / T + g.random() * 6.283) * (0.62 ** i) * (0.6 + 0.4 * g.random())
    return o / 1.9
class Mov:
    """q: cuadros x huesos x 4 (giros locales), r: cuánto se corre la pelvis del reposo, t: el reloj de cada cuadro."""
    def __init__(s, esq, q, r, fps=30.0): s.e, s.q, s.r, s.fps = esq, np.array(q, float), np.array(r, float), float(fps); s.ev = {}; s.zancada = None
    @property
    def n(s): return len(s.q)
    @property
    def dur(s): return (s.n - 1) / s.fps
    @property
    def t(s): return np.arange(s.n) / s.fps
    def copia(s): m = Mov(s.e, s.q, s.r, s.fps); m.ev = dict(s.ev); m.zancada = s.zancada; return m
    def mundo(s): return s.e.mundo(s.q, s.r)
    def gira(s, h, eje, g): s.q = gira(s.e, s.q, h, eje, np.broadcast_to(np.asarray(g, float), (s.n,)), s.r); return s
    def tuerce(s, h, eje, g): s.q = tuerce(s.e, s.q, h, eje, np.broadcast_to(np.asarray(g, float), (s.n,))); return s
    def apunta(s, h, hacia, peso=1.0, rollo=0.0): s.q = apunta(s.e, s.q, h, np.broadcast_to(np.asarray(hacia, float), (s.n, 3)), np.broadcast_to(np.asarray(rollo, float), (s.n,)), s.r, np.broadcast_to(np.asarray(peso, float), (s.n,))); return s
    def corre(s, x=0.0, y=0.0, z=0.0): s.r = s.r + np.stack([np.broadcast_to(np.asarray(k, float), (s.n,)) for k in (x, y, z)], 1); return s
    def alcanza(s, cadena, meta, polo, peso=1.0):
        q = alcanza(s.e, s.q, cadena, np.broadcast_to(meta, (s.n, 3)), np.broadcast_to(polo, (s.n, 3)), s.r); w = np.broadcast_to(np.asarray(peso, float), (s.n,)); s.q = q if np.all(w >= 1) else qslerp(s.q, q, np.repeat(w[:, None], q.shape[1], 1)); return s
    def mano(s, lado, meta, codo, peso=1.0): return s.alcanza((f'upperarm_{lado}', f'lowerarm_{lado}', f'hand_{lado}'), meta, codo, peso)
    def orienta(s, h, Q, peso=1.0):
        q = orienta(s.e, s.q, h, np.broadcast_to(Q, (s.n, 4)), s.r); w = np.broadcast_to(np.asarray(peso, float), (s.n,)); s.q = q if np.all(w >= 1) else qslerp(s.q, q, np.repeat(w[:, None], q.shape[1], 1)); return s
    def mira(s, hacia, peso=1.0, cuello=0.4, ladea=0.0):
        """La cara busca una dirección del mundo: el cuello pone una parte y la cabeza el resto."""
        d = np.broadcast_to(np.asarray(hacia, float), (s.n, 3)); d = d / np.linalg.norm(d, axis=1, keepdims=True); w = np.broadcast_to(np.asarray(peso, float), (s.n,))
        for h, k in (('neck_01', cuello), ('Head', 1.0)):
            T, Q = s.mundo(); i = s.e.i[h]; f_ = qrot(Q[:, s.e.i['Head']], Z_); g = qslerp(np.tile([0, 0, 0, 1.0], (s.n, 1)), qentre(f_, d), w * k); s.q = orienta(s.e, s.q, h, qmul(g, Q[:, i]), s.r)
        if np.any(ladea): T, Q = s.mundo(); s.q = orienta(s.e, s.q, 'Head', qmul(qeje(d, np.broadcast_to(np.asarray(ladea, float), (s.n,)) * G), Q[:, s.e.i['Head']]), s.r)
        return s
    def mezcla(s, o, w, huesos=None):
        """Este movimiento con `w` del otro (mismos cuadros), en todos los huesos o en algunos."""
        w = np.broadcast_to(np.asarray(w, float), (s.n,)); W = np.repeat(w[:, None], len(s.e.n), 1)
        if huesos is not None: W = W * np.isin(np.arange(len(s.e.n)), [s.e.i[h] for h in huesos])
        s.q = qslerp(s.q, o.q, W); s.r = s.r + (o.r - s.r) * (w[:, None] if huesos is None or 'pelvis' in huesos else 0); return s
    def tiempo(s, fn, n):
        """Lo mismo leído a otro ritmo: fn(t nuevo) = t de antes; n cuadros."""
        x = np.clip(np.asarray(fn(np.arange(n) / s.fps), float) * s.fps, 0, s.n - 1); a = np.minimum(np.floor(x).astype(int), s.n - 2) if s.n > 1 else np.zeros(n, int); w = x - a; b = np.minimum(a + 1, s.n - 1); return Mov(s.e, qslerp(s.q[a], s.q[b], np.repeat(w[:, None], s.q.shape[1], 1)), s.r[a] + (s.r[b] - s.r[a]) * w[:, None], s.fps)
    def cierra(s, k=6):
        """El último cuadro igual al primero: lo que falte se reparte en los últimos k."""
        n = s.n; w = suave(n - 1 - k, n - 1, np.arange(n)); d = qmul(qinv(s.q[-1]), s.q[0]); d = np.where(d[..., 3:] < 0, -d, d); s.q = qmul(s.q, qslerp(np.tile([0, 0, 0, 1.0], d.shape[:-1] + (1,)).reshape(d.shape)[None].repeat(n, 0), np.broadcast_to(d, s.q.shape), np.repeat(w[:, None], s.q.shape[1], 1))); s.r = s.r + (s.r[0] - s.r[-1]) * w[:, None]; s.q[-1], s.r[-1] = s.q[0], s.r[0]; return s
    def dato(s, n, bucle=False, **ev): return dict(n=n, q=qseguido(qnor(s.q)), r=s.r, dur=s.dur, fps=s.fps, bucle=bucle, ev={**s.ev, **ev}, **({'zancada': s.zancada} if s.zancada else {}))
def quieto_en(esq, n, fps=30.0): return Mov(esq, np.tile(esq.q, (n, 1, 1)), np.zeros((n, 3)), fps)
_ESP = {}
def de_ual(esq, nombre, espejo=False, fps=30.0):
    """Un clip de UAL puesto en nuestro esqueleto, en el sitio (sin lo que camina la raíz). Los huesos que UAL no tiene quedan en su reposo."""
    c = clip_ual(nombre); u = esqueleto_ual(); q = np.tile(esq.q, (len(c['q']), 1, 1)); cq, cr = c['q'], c['r'] - c['ruta']
    if espejo:
        cq = cq * np.array([1, -1, -1, 1.0]); cr = cr * np.array([-1, 1, 1.0]); o = [NUCLEO.index(n[:-2] + ('_r' if n.endswith('_l') else '_l') if n[-2:] in ('_l', '_r') else n) for n in NUCLEO]; cq = cq[:, o]
    for k, n in enumerate(NUCLEO): q[:, esq.i[n]] = cq[:, k]
    pi = lambda e, s: np.linalg.norm(e.t[e.i['calf_' + s]]) + np.linalg.norm(e.t[e.i['foot_' + s]]); k = pi(esq, 'r') / pi(u, 'r'); return Mov(esq, q, cr * k - esq.t[0], c['fps'])
def suma(m, o, w=1.0, ref=None, huesos=None):
    """Le suma a un movimiento lo que otro se aparta de su propia postura (`ref`: un cuadro, o su promedio)."""
    if ref is None: b = o.q[0]; a = np.stack([np.linalg.eigh(np.einsum('fi,fj->ij', o.q[:, j], o.q[:, j]))[1][:, -1] for j in range(o.q.shape[1])]); a = a * np.sign((a * b).sum(-1, keepdims=True) + 1e-12)
    else: a = o.q[ref]
    d = qmul(qinv(a), o.q); d = np.where(d[..., 3:] < 0, -d, d); W = np.broadcast_to(np.asarray(w, float), (m.n,))[:, None].repeat(len(m.e.n), 1)
    if huesos is not None: W = W * np.isin(np.arange(len(m.e.n)), [m.e.i[h] for h in huesos])
    I = np.zeros_like(d); I[..., 3] = 1; k = 1.0; g = qslerp(I, d, np.clip(W, 0, 1)); g = np.where(W[..., None] > 1, qmul(g, qslerp(I, d, np.clip(W - 1, 0, 1))), g); m.q = qmul(m.q, g); return m
def bucle_n(m, n, vueltas=1):
    """Un bucle leído en n cuadros justos (para un clip que no va a 30 por segundo)."""
    x = np.linspace(0, vueltas, n) % 1.0 * m.dur; o = m.tiempo(lambda t: x[:len(t)], n); o.q[-1], o.r[-1] = o.q[0], o.r[0]; return o
def bucle_a(m, dur, vueltas=1):
    """Un bucle estirado para que dé `vueltas` exactas en `dur` segundos."""
    n = int(round(dur * m.fps)) + 1; o = m.tiempo(lambda t: (t / dur * vueltas % 1.0) * m.dur, n); o.q[-1], o.r[-1] = o.q[0], o.r[0]; return o

# ---------------------------------------------------------------- las armas: por dónde va la mano y para dónde mira el filo, aparte de a qué ritmo
def unit(v): v = np.asarray(v, float); return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def empuna(punta, corte, tumba=16.0):
    """El giro en el mundo de una mano cerrada para que la hoja apunte a `punta` con el filo hacia `corte` (`tumba`: lo que el mango se echa hacia los nudillos)."""
    a = tumba * G; y = unit(punta); z = np.asarray(corte, float); z = unit(z - y * (z * y).sum(-1, keepdims=True)); zh = y * math.cos(a) - z * math.sin(a); yh = y * math.sin(a) + z * math.cos(a); return qdem(np.stack([np.cross(yh, zh), yh, zh], -1))
def traza(s, K):
    """Un camino con giro: K = [(s, lugar, cuaternión)]; `s` por cuadro (puede ir y volver). La línea es suave (sin frenar en cada clave): el ritmo lo pone `s`."""
    from scipy.interpolate import CubicSpline
    a = np.array([k[0] for k in K], float); P = np.array([k[1] for k in K], float); Q = qseguido(np.array([k[2] for k in K], float)); s = np.clip(np.asarray(s, float), a[0], a[-1])
    return CubicSpline(a, P, bc_type='natural')(s), qnor(CubicSpline(a, Q, bc_type='natural')(s))
def vuelo(f_, ini, dura, x0, z0, vx, vz, yaw, alza, tal, T, cae=0.0):
    """Un pie en una marcha cualquiera (de frente, de costado, hacia atrás): f_ es la fase del ciclo; apoya durante `dura` (el piso se le va a -vx, -vz) y el resto vuela al lugar de donde salió."""
    f_ = (f_ - ini) % 1.0; ap = f_ < dura; s = np.clip((f_ - dura) / (1 - dura), 0, 1); e = s * s * (3 - 2 * s); x1, z1 = x0 - vx * T * dura, z0 - vz * T * dura; w = np.clip(f_ / dura, 0, 1)
    x = np.where(ap, x0 - vx * T * f_, x1 + (x0 - x1) * e); z = np.where(ap, z0 - vz * T * f_, z1 + (z0 - z1) * e); a = np.where(ap, 0, alza * np.sin(np.pi * s) ** .85); k = np.where(ap, tal * suave(.70, 1.0, w), tal * (1 - suave(.15, .85, s)) - cae * np.sin(np.pi * s) * (s > .6)); return (x, a, z, yaw, k)
# ---------------------------------------------------------------- los pies: clavados cuando pisan
def pies(m, base, l=None, r=None, polo=None, alto=0.104, esc=0.95):
    """Pone los dos pies donde se les diga. Cada lado: una lista de claves (t, x, z, hacia dónde mira, cuánto se alza, cuánto levanta el talón). Entre dos claves con el mismo lugar el pie no se mueve ni un pelo; si cambia, hace un paso con su arco."""
    t = m.t; P = {}
    for s, K in (('l', l), ('r', r)):
        if K is None: continue
        K = [tuple(k) + (0,) * (6 - len(k)) for k in K]; x, z, y, a, p = (onda(t, *[(k[0], k[j]) for k in K]) for j in (1, 2, 3, 4, 5)); arco = np.zeros(m.n)
        for A, B in zip(K, K[1:]):
            d = math.hypot(B[1] - A[1], B[2] - A[2])
            if d > .02: u = np.clip((t - A[0]) / (B[0] - A[0]), 0, 1); arco += np.sin(u * math.pi) * min(.12, .04 + d * .16)
        P[s] = (x, a + arco, z, y, p + arco * 130)
    return pisa(m, base, P, polo, alto, esc)
def hinca(m, base, l, r, polo=None, esc=0.95, alto=0.055, w=1.0, veces=7):
    """De rodillas: los pies donde se les dice y el cuerpo sube o baja hasta que la rodilla más baja quede a `alto` del piso. w: cuánto (por cuadro: 1 hincado, 0 como venía)."""
    a, b = m.e.i['calf_l'], m.e.i['calf_r']; w = np.broadcast_to(np.asarray(w, float), (m.n,))
    for _ in range(veces): q = m.q.copy(); pies(m, base, l, r, polo, esc=esc); T, _q = m.mundo(); m.q = q; m.r[:, 1] -= (np.minimum(T[:, a, 1], T[:, b, 1]) - alto) * w * 0.85
    return pies(m, base, l, r, polo, esc=esc)
def entre(esq, A, B, w, fps=30.0):
    """De una postura a otra: A y B son (giros, corrimiento de la pelvis); w (por cuadro) va de 0 a 1."""
    w = np.asarray(w, float); n = len(w); q = qslerp(np.tile(A[0], (n, 1, 1)), np.tile(B[0], (n, 1, 1)), np.repeat(w[:, None], len(A[0]), 1)); return Mov(esq, q, np.asarray(A[1]) + (np.asarray(B[1]) - np.asarray(A[1])) * w[:, None], fps)
def postura(d, i=0):
    """Una postura de un clip ya hecho (lo que devuelve `dato`)."""
    return d['q'][i], d['r'][i]
def pisa(m, base, P, polo=None, alto=0.104, esc=0.95):
    """P: {lado: (x, alza, z, yaw, talón)} por cuadro. Si el talón se levanta, el pie gira sobre la punta."""
    H = alto * esc; largo = 0.150 * esc
    for s, (x, a, z, yaw, p) in P.items():
        yaw, p = np.broadcast_to(yaw, (m.n,)), np.broadcast_to(p, (m.n,)); f_ = np.stack([np.sin(yaw * G), 0 * yaw, np.cos(yaw * G)], 1); c, q = np.cos(p * G), np.sin(p * G); pt = np.stack([np.broadcast_to(x, (m.n,)), np.broadcast_to(a, (m.n,)), np.broadcast_to(z, (m.n,))], 1) + f_ * largo          # la punta del pie: el eje del giro
        up = np.array([0, 1.0, 0]); meta = pt + f_ * (-largo * c + H * q)[:, None] + up * (largo * q + H * c)[:, None]; k = (polo or {}).get(s, (0.25 if s == 'l' else -0.25, 0, 1)); pol = f_ * 0.6 + np.asarray(k, float)
        m.alcanza((f'thigh_{s}', f'calf_{s}', f'foot_{s}'), meta, pol); m.orienta(f'foot_{s}', pie_plano(base, s, yaw, p)); m.q[:, m.e.i[f'ball_{s}']] = qmul(np.broadcast_to(base.q[base.i[f'ball_{s}']], (m.n, 4)), qeje(X_, -np.clip(p, 0, 50) * G * 0.9 * -1))
    return m
def pies_de(m, esc=0.95, alto=0.104):
    """Dónde tiene los pies un movimiento: el tobillo, hacia dónde mira y cuánto levanta el talón."""
    T, Q = m.mundo(); O = {}
    for s in 'lr': i, j = m.e.i[f'foot_{s}'], m.e.i[f'ball_{s}']; d = T[:, j] - T[:, i]; O[s] = dict(tobillo=T[:, i], punta=T[:, j], yaw=np.degrees(np.arctan2(d[:, 0], d[:, 2])))
    return O
def patina(m, vel=0.0, suelo=0.035):
    """Cuánto se arrastra el pie que pisa (metros por segundo de más respecto de lo que avanza el cuerpo): lo que tiene que dar casi cero."""
    T, _ = m.mundo(); O = {}
    for s in 'lr':
        b = T[:, m.e.i[f'ball_{s}']]; v = np.gradient(b, axis=0) * m.fps; ap = b[:, 1] < b[:, 1].min() + suelo * 0.35; O[s] = float(np.abs(np.hypot(v[ap, 0], v[ap, 2] + vel)).max()) if ap.any() else 0.0
    return O

# ---------------------------------------------------------------- lo que cuelga: péndulos con peso, freno y choque contra las piernas y el piso
@njit(fastmath=True, cache=True)
def _qr(q, v, o):
    x, y, z, w = q; tx, ty, tz = 2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0]); o[0] = v[0] + w * tx + y * tz - z * ty; o[1] = v[1] + w * ty + z * tx - x * tz; o[2] = v[2] + w * tz + x * ty - y * tx
@njit(fastmath=True, cache=True)
def _qm(a, b, o):
    ax, ay, az, aw = a; bx, by, bz, bw = b; o[0] = aw * bx + ax * bw + ay * bz - az * by; o[1] = aw * by - ax * bz + ay * bw + az * bx; o[2] = aw * bz + ax * by - ay * bx + az * bw; o[3] = aw * bw - ax * bx - ay * by - az * bz
@njit(fastmath=True, cache=True)
def _cuelga(A, QP, ql, L, cap, rc, du, fr, ra, g, W, vz, piso, bucle, vueltas, sub, dt, antes, vmax, tope, plomo):
    """Una cadena: A el ancla y QP el giro del padre por cuadro, ql los giros del reposo. Da los lugares de cada nudo por cuadro."""
    F, k = A.shape[0], len(L); O = np.empty((F, k + 1, 3)); p = np.empty((k + 1, 3)); v = np.zeros((k + 1, 3)); ob = np.empty((k + 1, 3)); old = np.empty((k + 1, 3)); q = np.empty(4); q2 = np.empty(4); e = np.zeros(3); d = np.empty(3); per = F - 1 if bucle else F; N = per * vueltas if bucle else F + antes - 1; h = dt / sub
    for c in range(-1, N):
        i = (c % per) if bucle else max(0, c - antes); j = ((c + 1) % per) if bucle else min(F - 1, max(0, c + 1 - antes)); 
        if c < 0: i = j = 0
        for u in range(sub):
            w = (u + 1) / sub
            for z in range(3): ob[0, z] = A[i, z] * (1 - w) + A[j, z] * w
            s_ = 0.0
            for z in range(4): s_ += QP[i, z] * QP[j, z]
            n = 0.0
            for z in range(4): q[z] = QP[i, z] * (1 - w) + (QP[j, z] if s_ >= 0 else -QP[j, z]) * w; n += q[z] ** 2
            n = math.sqrt(n)
            for z in range(4): q[z] /= n
            for a in range(k):
                _qm(q, ql[a], q2); q[:] = q2; e[1] = L[a]; _qr(q, e, d)
                for z in range(3): ob[a + 1, z] = ob[a, z] + d[z]
            if c < 0: p[:] = ob; break
            old[:] = p
            for a in range(1, k + 1):
                m_ = 0.0
                for z in range(3): v[a, z] += (((-g if z == 1 else 0.0) + W[z] - (v[a, z] - (vz if z == 2 else 0.0)) * fr) + (ob[a, z] - p[a, z]) * du * 220) * h; m_ += v[a, z] ** 2
                m_ = math.sqrt(m_)
                if m_ > vmax: v[a] *= vmax / m_
                for z in range(3): p[a, z] += v[a, z] * h
            for z in range(3): p[0, z] = ob[0, z]
            for it_ in range(4 if plomo <= 0 else 16):
                for a in range(1, k + 1):
                    if plomo > 0 and a > 1 and it_ < 15:                                              # con peso en la punta, cada eslabón también tira del de arriba: la cadena va tirante
                        l = 0.0
                        for z in range(3): d[z] = p[a, z] - p[a - 1, z]; l += d[z] ** 2
                        l = math.sqrt(l) + 1e-9; w1 = 1.0 / plomo if a == k else 1.0; f_ = (l - L[a - 1]) / l / (1.0 + w1)
                        for z in range(3): p[a - 1, z] += d[z] * f_; p[a, z] -= d[z] * f_ * w1
                        continue
                    l = 0.0
                    for z in range(3): d[z] = p[a, z] - p[a - 1, z]; l += d[z] ** 2
                    l = math.sqrt(l) + 1e-9
                    for z in range(3): p[a, z] = p[a - 1, z] + d[z] / l * L[a - 1]
                for y in range(len(rc)):
                    for a in range(1, k + 1):
                        w0 = 1 - w; x0, x1, x2 = cap[i, y, 0, 0] * w0 + cap[j, y, 0, 0] * w, cap[i, y, 0, 1] * w0 + cap[j, y, 0, 1] * w, cap[i, y, 0, 2] * w0 + cap[j, y, 0, 2] * w; y0, y1, y2 = cap[i, y, 1, 0] * w0 + cap[j, y, 1, 0] * w, cap[i, y, 1, 1] * w0 + cap[j, y, 1, 1] * w, cap[i, y, 1, 2] * w0 + cap[j, y, 1, 2] * w; d0, d1, d2 = y0 - x0, y1 - x1, y2 - x2; t = ((p[a, 0] - x0) * d0 + (p[a, 1] - x1) * d1 + (p[a, 2] - x2) * d2) / (d0 * d0 + d1 * d1 + d2 * d2 + 1e-9); t = min(1.0, max(0.0, t)); o0, o1, o2 = p[a, 0] - x0 - d0 * t, p[a, 1] - x1 - d1 * t, p[a, 2] - x2 - d2 * t; l = math.sqrt(o0 * o0 + o1 * o1 + o2 * o2) + 1e-9
                        if l < rc[y] + ra: f_ = (rc[y] + ra - l) / l; p[a, 0] += o0 * f_; p[a, 1] += o1 * f_; p[a, 2] += o2 * f_
                for a in range(1, k + 1): p[a, 1] = min(max(p[a, 1], piso), max(piso, p[0, 1] + tope))
            for a in range(1, k + 1):
                for z in range(3): v[a, z] = (p[a, z] - old[a, z]) / h
                if p[a, 1] <= piso + 1e-4: v[a, 0] *= 0.86; v[a, 2] = vz + (v[a, 2] - vz) * 0.86
        if bucle:
            if c >= 0: O[(c + 1) % per] = p
        elif c >= antes - 1: O[min(F - 1, c + 1 - antes)] = p
    if bucle: O[F - 1] = O[0]
    return O
def cuelga(m, cadenas, capsulas=(), bucle=False, piso=0.012, g=9.8, sub=8, vueltas=4, viento=(0, 0, 0), vel=0.0, antes=50):
    """Hornea el movimiento de las cadenas. cadenas: {nombre: dict(n huesos, dureza (cuánto vuelve a su caída), freno, radio, punta, tope (cuánto puede subir por encima de donde nace), vmax (m/s), pesa (cuánta gravedad siente: la caída del reposo ya la trae), plomo (cuánto pesa la punta: la cadena va tirante))}; capsulas: [(hueso, hueso, radio[, corrimiento, corrimiento])]; `vel`: lo que avanza el cuerpo (m/s), que hace arrastrar la tela.
    En un bucle da varias vueltas hasta que se repite."""
    e = m.e; T, Q = m.mundo(); q = m.q.copy(); cor = lambda h, d: T[:, e.i[h]] + (qrot(Q[:, e.i[h]], np.asarray(d, float)) if d is not None else 0); cap = np.stack([np.stack([cor(k[0], k[3] if len(k) > 3 else None), cor(k[1], k[4] if len(k) > 4 else None)], 1) for k in capsulas], 1) if len(capsulas) else np.zeros((m.n, 0, 2, 3)); rc = np.array([c[2] for c in capsulas], float)
    for n, k in cadenas.items():
        H = [e.i[f'{n}_{j + 1}'] for j in range(k['n'])]; p = e.p[H[0]]; L = [float(np.linalg.norm(e.t[h])) for h in H[1:]]; L.append(k.get('punta', L[-1] if L else .1)); A = T[:, p] + qrot(Q[:, p], e.t[H[0]])
        P = _cuelga(A, Q[:, p].copy(), e.q[H].copy(), np.array(L), cap, rc, float(k.get('dureza', .08)), float(k.get('freno', 2.2)), float(k.get('radio', .012)), g * float(k.get('pesa', 1.0)), np.array(viento, float) * k.get('vela', 1.0), -float(vel) * k.get('arrastre', 1.0), piso, bucle, vueltas, sub, 1.0 / m.fps, antes, float(k.get('vmax', 9.0)), float(k.get('tope', 99.0)), float(k.get('plomo', 0.0))); Qc = Q[:, p]
        for a, h in enumerate(H): Qr = qmul(Qc, np.broadcast_to(e.q[h], Qc.shape)); Qn = qmul(qentre(qrot(Qr, Y_), P[:, a + 1] - P[:, a]), Qr); q[:, h] = qmul(qinv(Qc), Qn); Qc = Qn
    m.q = q
    if bucle: m.q[-1] = m.q[0]
    return m
