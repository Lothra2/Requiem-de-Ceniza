"""Lo que la escultura de la heroína necesita del cuerpo ya extraído (exportar_heroe.cjs): su esqueleto en reposo, la postura en que se esculpe (parada, los brazos caídos, como en la hoja de diseño) y el camino de
vuelta al reposo por los pesos de cada punto. Metros, Y arriba, mira a +Z, su izquierda es +X."""
import os, sys, json, struct, math, time, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(f'{AQUI}/../..')            # .../juego
os.environ.setdefault('TMP3D', os.path.join(tempfile.gettempdir(), 'heroes3d')); os.environ.setdefault('NUMBA_NUM_THREADS', '2'); os.makedirs(os.environ['TMP3D'], exist_ok=True)
for q in (f'{RAIZ}/herramientas/forja3d', f'{AQUI}/cuerpos', AQUI):
    if q not in sys.path: sys.path.insert(0, q)
import numpy as np
import comun_cuerpos as C
from comun_cuerpos import qmul, qinv, qrot, qmat, qnor, qentre, u_, sm, mez, rn
f = C.f
v3 = lambda *x: np.array(x, float)

class Base:
    """Un `.c3d` leído entero: el JSON, los trozos y el esqueleto."""
    def __init__(s, ruta):
        s.ruta = ruta; b = open(ruta, 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; s.J = json.loads(b[8:8 + n]); s.B = b[8 + n:]; H = s.J['huesos']; s.n = [h['n'] for h in H]; s.p = [h['p'] for h in H]; s.t = np.array([h['t'] for h in H], float); s.q = qnor(np.array([h['q'] for h in H], float)); s.i = {k: i for i, k in enumerate(s.n)}; s.T0, s.Q0 = s.mundo(s.q)
        A = s.J['atr']; m = s.J['vertices']; g = lambda k, d, t: np.frombuffer(s.B, d, m * 4, A[k]['off']).reshape(m, 4).astype(t); s.V = g('position', '<i2', float)[:, :3] * A['position']['esc'] + A['position']['ori']; s.I = g('skinIndex', 'u1', int); s.W = g('skinWeight', 'u1', float) / 255; s.parte = g('parte', 'u1', int); s.C = g('color', 'u1', float) / 255; s.M = g('mat', 'u1', float) / 255; s.N = g('normal', 'i1', float)[:, :3] / 127; s.T = [np.frombuffer(s.B, '<u2', l['n'], l['off']).reshape(-1, 3).astype(np.int32) for l in s.J['lods']]
    def mundo(s, q, r=None):
        T, Q = np.zeros((len(s.n), 3)), np.zeros((len(s.n), 4))
        for i, p in enumerate(s.p):
            if p < 0: T[i], Q[i] = s.t[i] + (0 if r is None else r), q[i]
            else: T[i], Q[i] = T[p] + qrot(Q[p], s.t[i]), qmul(Q[p], q[i])
        return T, Q
    def clip(s, n, u):
        """La pose de un clip (0 a 1) como giros propios y la pelvis corrida."""
        c = next(k for k in s.J['clips'] if k['n'] == n); nh = len(s.n); paso = 12 + nh * 8; i = int(round(u * (c['cuadros'] - 1))); o = c['off'] + i * paso; r = np.frombuffer(s.B, '<f4', 3, o).astype(float); q = np.frombuffer(s.B, '<i2', nh * 4, o + 12).reshape(nh, 4) / 32767; return qnor(q), r
    def postura(s):
        """Parada con los brazos caídos: los hombros bajan a su lugar natural y el brazo cuelga apenas abierto. Da T y Q del mundo."""
        T, Q = s.T0.copy(), s.Q0.copy(); hijo = {b: [i for i, p in enumerate(s.p) if p == s.i[b]] for b in s.n}
        def mueve(b, R, o):
            for i in s.debajo(b): T[i] = o + qrot(R, T[i] - o); Q[i] = qmul(R, Q[i])
        for l, sg in (('l', 1), ('r', -1)):
            c, a, e, h = (s.i[f'{x}_{l}'] for x in ('clavicle', 'upperarm', 'lowerarm', 'hand')); m = v3(sg, 1, 1)
            for b, de, a_, d in (('clavicle', c, a, (.150, -.041, -.113)), ('upperarm', a, e, (.225, -.974, -.02)), ('lowerarm', e, h, (.045, -.975, .215))): mueve(f'{b}_{l}', qentre(u_(T[a_] - T[de]), u_(np.array(d) * m)), T[de].copy())
        s.TS, s.QS = T, Q; R = qmat(qmul(Q, qinv(s.Q0))); s.RS = R; s.tS = T - np.einsum('bij,bj->bi', R, s.T0); return T, Q
    def debajo(s, b): r = [s.i[b]]; [r.append(i) for i in range(s.i[b] + 1, len(s.n)) if s.p[i] in r]; return r
    def vuelve(s, V, N, I, W):
        """De la postura en que se esculpió al reposo del archivo."""
        A = np.einsum('vk,vkij->vij', W, s.RS[I]); b = np.einsum('vk,vki->vi', W, s.tS[I]); X = np.linalg.solve(A, (V - b)[..., None])[..., 0]; return X, u_(np.einsum('vji,vj->vi', A, N))
    def pon(s, V, N, I, W, q, r):
        T, Q = s.mundo(q, r); R = qmat(qmul(Q, qinv(s.Q0))); t = T - np.einsum('bij,bj->bi', R, s.T0); return np.einsum('vk,vkij,vj->vi', W, R[I], V) + np.einsum('vk,vki->vi', W, t[I]), u_(np.einsum('vk,vkij,vj->vi', W, R[I], N))

class Masas(C.Carne):
    """Las masas sueltas de la biblioteca, sin esqueleto: todo en metros del mundo."""
    def __init__(s): s.L = []; s.nc = 1
def pesos(P, base, reglas):
    """`reglas`: {hueso: peso por punto}. Da los cuatro que más mandan."""
    X = np.zeros((len(P), len(base.n)))
    for b, w in reglas.items(): X[:, base.i[b]] += np.broadcast_to(w, (len(P),))
    return C.mejores(X / np.maximum(X.sum(1, keepdims=True), 1e-9), np.arange(len(base.n)))
