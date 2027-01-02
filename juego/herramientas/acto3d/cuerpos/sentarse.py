"""Sentarse (2 ene 2027): los movimientos con que cada héroe se sienta, está sentado y se para, en un banco y en un trono que le queda grande. Salen sueltos, uno por héroe, en `juego/acto1/cuerpos/sentarse/<heroe>.bin`:
el cuerpo publicado no se abre ni para escribirlo (por seis gestos no se vuelven a bajar 36 MB) y los trae `sentarse3d.ts` cuando hay dónde sentarse.

    PY=/tmp/w/acto3d/py/bin/python; cd juego/herramientas/acto3d/cuerpos
    $PY sentarse.py escribe [heroe,...]                                   los arma, los mide y los deja en su sitio
    $PY sentarse.py tira <sale.png> <heroe> <clip@momentos@rumbo> ...     momentos de un movimiento, con su banco. Momentos en segundos con coma (`sentarse@0,.4,1.2@225`). ALTO=.50, ROPA=suya|placas|tela, ESC=3, COLS=6
    $PY sentarse.py mide [heroe,...]                                      con la piel de verdad: cuánto se corre un pie apoyado, qué se mete en el asiento, en el piso o en el cuerpo

Todo sale del archivo publicado (huesos, piel y `quieto`): no hace falta nada intermedio. Cómo se sienta cada uno está en sentarse_como.py. Acá está lo común:
- **El asiento** (`Asiento`): su alto es un número. El juego lo cambia sin volver a pasar por acá: la cadera baja o sube lo que falte y las rodillas se acomodan solas, con los pies donde estaban (sentarse3d.ts).
- **La tela**: se arma una red por cada juego de cadenas que viene horneado (la falda, la túnica, la capa, la piel de lobo) con los huesos en su reposo, se la suelta sobre las piernas, el asiento y el piso, y cada eslabón apunta a su pedazo.
  Lo que cuelga de la espalda (`encima`) pasa por arriba del banco y cae por atrás: para eso el banco sube del piso debajo de ella mientras uno se sienta, así la tela se levanta lo justo. Una falda queda debajo de uno: el banco llega desde atrás y la empuja.
Metros, +Y arriba, mira a +Z, su izquierda es +X. El héroe está parado en el origen y el borde de adelante del asiento queda detrás de él, a `Z0`."""
import os, sys, json, struct, math
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/sentarse/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
AQUI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, q) for q in (os.path.dirname(AQUI), AQUI) if q not in sys.path]
import numpy as np
from numba import njit
import comun_cuerpos as C
from comun_cuerpos import cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm
from gente_gestos import Acto, n3, X_, Y_, Z_
from gente import dice
from heroina_tela import _tensa, hilos
from heroina_vuelo import _choca
RAIZ = os.path.abspath(f'{AQUI}/../../..'); CUERPOS = f'{RAIZ}/acto1/cuerpos'; SALE = f'{CUERPOS}/sentarse'
# lo que mide cada uno derecho, su cabeza, sus manos (los de su propio guión) y lo gordas que son sus piernas vestidas (las de tela_choca3d.ts)
QUIEN = dict(arcanista=(1.72, 1.10, 1.18, (.088, .064, .050)), monje=(1.80, 1.08, 1.28, (.108, .098, .070)), alquimista=(1.78, 1.15, 1.20, (.098, .080, .062)), cazadora=(1.69, 1.06, 1.08, (.092, .072, .056)), templario=(1.86, .975, 1.20, (.104, .090, .068)), berserker=(2.02, 1.09, 1.30, (.112, .094, .078)))
Z0, FONDO, ANCHO = -.17, .39, .55                                                                      # el borde de adelante del asiento, lo que tiene de hondo y la mitad de lo ancho
class Asiento:
    def __init__(s, alto=.50, z0=Z0, fondo=FONDO, ancho=ANCHO, trono=False): s.alto, s.z0, s.z1, s.x, s.trono = alto, z0, z0 - fondo, ancho, trono
BANCO = Asiento(); TRONO = Asiento(1.12, -.17, .95, .62, True)

# ================================================================ el héroe publicado
TI = dict(i16='<i2', i8='i1', u8='u1', u16='<u2', f32='<f4', u32='<u4')
class Quien:
    """Lo que los gestos le piden a una persona (gente.Persona), sobre el `.c3d` que se juega."""
    def __init__(s, id_):
        s.id = id_; s.alto, s.kc, s.km, s.gorda = QUIEN[id_]; s.e = s.alto / 1.83; b = open(f'{CUERPOS}/{id_}.c3d', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; J = s.json = json.loads(b[8:8 + n]); B = s.B = b[8 + n:]; H = J['huesos']
        s.esq = cu.Esq([h['n'] for h in H], [h['p'] for h in H], [h['t'] for h in H], [h['q'] for h in H]); s.post = s.esq.copia(); s.base = cu.esqueleto_ual(); s.c = C.Carne(s.esq.copia(), s.base, s.e); s.Tp, s.Qp = s.esq.mundo(); s.manos, s.panos = {}, {}
        m = J['vertices']; A = {k: np.frombuffer(B, TI[a['tipo']], m * a.get('n', 4), a['off']).reshape(m, -1) for k, a in J['atr'].items()}; po = J['atr']['position']; s.V = A['position'][:, :3] * np.array(po.get('esc', (1, 1, 1))) + np.array(po.get('ori', (0, 0, 0))); s.N = u_(A['normal'][:, :3] / 127.0); s.K, s.M = A['color'] / 255.0, A['mat'] / 255.0
        s.I, s.W = A['skinIndex'].astype(int), A['skinWeight'] / 255.0; s.W /= np.maximum(s.W.sum(1, keepdims=True), 1e-9); s.grupo = A['parte'][:, 1].astype(int); L = J['lods'][0]; s.T = np.frombuffer(B, TI[L['t']], L['n'], L['off']).reshape(-1, 3).astype(int); s.Tg = s.grupo[s.T[:, 0]]
        q = s.clip('quieto'); s.Q0, s.R0 = q['q'][0], q['r'][0]; T, Q = s.esq.mundo(s.Q0, s.R0); s.parado = (T, Q); s.pies = {}
        for l in 'lr': a, t = (T[s.esq.i[f'{k}_{l}']] for k in ('foot', 'ball')); d = t - a; s.pies[l] = (float(a[0]), float(a[2]), float(np.degrees(np.arctan2(d[0], d[2]))))
        ca = J['cadenas']; s.fijas = [c['huesos'][0].rsplit('_', 1)[0] for c in (ca if isinstance(ca, list) else ca.values()) if c.get('fija')]
    def clip(s, nombre):
        c = next(c for c in s.json['clips'] if c['n'] == nombre); nh, B = len(s.json['huesos']), s.B; mv = c.get('mv'); f = c['cuadros']
        if mv is None: z = np.frombuffer(B, dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))], count=f, offset=c['off']); r, q = z['r'], z['q']
        else: z = np.frombuffer(B, dtype=[('r', '<f4', 3), ('q', '<i2', (len(mv), 4))], count=f, offset=c['off']); r = z['r']; q = np.tile(np.frombuffer(B, '<i2', nh * 4, c['fijo']).reshape(1, nh, 4), (f, 1, 1)).copy(); q[:, mv] = z['q']
        P = {p['hueso'] if isinstance(p['hueso'], str) else s.json['huesos'][p['hueso']]['n']: np.frombuffer(B, '<f4', f * 3, p['t']).reshape(f, 3).astype(float) for p in c.get('pistas', []) if 't' in p}
        return dict(n=nombre, q=qnor(q / 32767.0), r=r.astype(float), dur=float(c['dur']), fps=float(c.get('fps') or (f - 1) / c['dur']), bucle=bool(c.get('bucle')), ev=c.get('ev', {}), pistas=P)
    def J(s, h): return s.Tp[s.esq.i[h]]
    def w(s, b, p, lado=1): return s.c.w(b, p, lado)
    def espalda(s):
        """Hasta dónde llega atrás el tronco con lo que lleve encima, a cuatro alturas: de la piel, sin la tela. Ahí se apoya la capa."""
        if not hasattr(s, '_es'):
            te = np.array([n.startswith(('tela_', 'pelo_', 'cuelga_', 'arma', 'escudo', 'carcaj', 'arco')) for n in s.esq.n]); ok = ~te[s.I[:, 0]] & np.isin(s.grupo, [0, 3, 8, 10, 14, 24, 58, 59]); V = s.V[ok]; s._es = []
            for h, y in (('pelvis', .97), ('spine_01', 1.08), ('spine_02', 1.20), ('spine_03', 1.32), ('spine_03', 1.42)): P = s.w(h, (0, y, 0)); k = (np.abs(V[:, 1] - P[1]) < .05) & (np.abs(V[:, 0]) < .13) & (V[:, 2] < 0); s._es.append((h, y, float(np.percentile(V[k, 2], 3)) - .004 if k.sum() > 5 else -.15))
        return s._es
    def mundo(s, c, k=slice(None)):
        """Los huesos de un clip, cuadro por cuadro, con lo que se corre cada pieza (`pistas`)."""
        q, r = c['q'][k], c['r'][k]; P = {s.esq.i[h]: np.asarray(d)[k] for h, d in c.get('pistas', {}).items()}; e = s.esq; f = q.shape[:-2]; T = np.empty(f + (len(e.n), 3)); Q = np.empty(f + (len(e.n), 4))
        for i, p in enumerate(e.p):
            t = e.t[i] + P[i] if i in P else e.t[i]
            if p < 0: T[..., i, :] = t + r; Q[..., i, :] = q[..., i, :]
            else: T[..., i, :] = T[..., p, :] + qrot(Q[..., p, :], np.broadcast_to(t, f + (3,))); Q[..., i, :] = qmul(Q[..., p, :], q[..., i, :])
        return T, Q
    def piel(s, T, Q, cuales=slice(None)):
        """La piel de un cuadro: cada punto con sus cuatro huesos."""
        R = qmat(Q) @ np.swapaxes(qmat(s.Qp), -1, -2); t = T - np.einsum('bij,bj->bi', R, s.Tp); I, W = s.I[cuales], s.W[cuales]; return np.einsum('vk,vkij,vj->vi', W, R[I], s.V[cuales]) + np.einsum('vk,vki->vi', W, t[I]), np.einsum('vk,vkij,vj->vi', W, R[I], s.N[cuales])

# ================================================================ la ropa con que se lo mira
VISTE = dict(suya=[3, 4, 16, 19, 25, 28, 1, 44, 45, 51], placas=[7, 9, 10, 11, 18, 22, 27, 30, 24, 15, 2, 37, 44, 45], tela=[5, 17, 21, 26, 31, 15, 1, 2, 44, 45])
def viste(p, cual):
    g = set(VISTE[cual]) | {0}
    if p.id != 'templario' and 'ESCUDO' not in os.environ: g -= {45}
    if p.id == 'berserker': g |= {58, 59, 61} if cual == 'suya' else {59, 61}
    if p.id == 'cazadora': g |= {55}
    if p.id != 'cazadora' and p.id != 'alquimista': g -= {51}
    return np.isin(p.Tg, sorted(g))

# ================================================================ la tela: una red por juego de cadenas
@njit(fastmath=True, cache=True)
def _asienta(X, P, w, alto, z0, z1, hx, encima, piso, off, roce):
    """El asiento y el piso. `encima`: lo que cae por atrás del banco (la capa) sale por arriba o por atrás; lo que queda debajo de uno (una falda), por arriba o por adelante."""
    for i in range(X.shape[0]):
        if w[i] <= 0: continue
        if X[i, 1] < piso: X[i, 1] = piso; X[i, 0] -= (X[i, 0] - P[i, 0]) * roce; X[i, 2] -= (X[i, 2] - P[i, 2]) * roce
        a = alto + off - X[i, 1]; d = z0 + off - X[i, 2]; b = X[i, 2] - (z1 - off); l = hx + off - abs(X[i, 0])
        if d <= 0 or a <= 0 or b <= 0 or l <= 0: continue
        m = min(a, b, l) if encima else min(a * .6, d)
        if (a <= m + 1e-9) or (not encima and a * .6 <= m + 1e-9): X[i, 1] += min(a, .03); X[i, 0] -= (X[i, 0] - P[i, 0]) * roce; X[i, 2] -= (X[i, 2] - P[i, 2]) * roce
        elif not encima: X[i, 2] += min(d, .03)
        elif b <= m + 1e-9: X[i, 2] -= min(b, .03)
        else: X[i, 0] += min(l, .03) if X[i, 0] > 0 else -min(l, .03)
def catmull(P, cerrada, k):
    """Por cada cuatro cadenas, `k` columnas entre una y la siguiente."""
    n = len(P); O = []
    for a in range(n if cerrada else n - 1):
        p0, p1, p2, p3 = (P[(a + d) % n] if cerrada else P[min(max(a + d, 0), n - 1)] for d in (-1, 0, 1, 2))
        for j in range(k): t = j / k; O.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    if not cerrada: O.append(P[-1])
    return np.array(O)
class Red:
    """`nombres`: las cadenas de este paño. Los nudos salen de los huesos en reposo; la punta del último eslabón, de la piel que lleva."""
    def __init__(s, p, nombres, k=4, m=4):
        s.p = p; e = p.esq; s.nombre = nombres[0].rsplit('_', 1)[0]; T, Q = p.Tp, p.Qp; L = []
        for c in nombres:
            hs = [e.i[f'{c}_{j}'] for j in range(1, 9) if f'{c}_{j}' in e.i]; h = hs[-1]; ej = [u_(e.t[q]) for q in hs[1:]] + [u_(e.t[h]) if len(hs) > 1 else n3(0, 1, 0)]; v = ((p.I == h) & (p.W > .4)).any(1); d = qrot(Q[h], ej[-1]); y = (p.V[v] - T[h]) @ d; pu = float(np.percentile(y, 97)) if v.sum() > 4 else .22      # (`ej`: a lo largo de qué va cada hueso. En la falda de la arcanista es hacia abajo)
            L.append((hs, [T[i] for i in hs] + [T[h] + d * max(.06, pu)], ej))
        s.padre = e.p[L[0][0][0]]; ce = T[s.padre]; s.cerrada = len(L) >= 6; s.encima = s.nombre in ('tela_capa', 'tela_lobo') or (p.id == 'arcanista' and s.nombre == 'tela_falda')   # (su abrigo es abierto y con cola: se lo recoge y cae por atrás del banco)
        if s.cerrada: L.sort(key=lambda q: math.atan2(q[1][1][0] - ce[0], q[1][1][2] - ce[2]))
        else: L.sort(key=lambda q: q[1][1][0])
        s.L = L; N = np.array([q[1] for q in L]); s.k, s.m = k, m; nn = N.shape[1]; G_ = catmull(N, s.cerrada, k); F = []
        for j in range(nn - 1): F += [G_[:, j] + (G_[:, j + 1] - G_[:, j]) * (i / m) for i in range(m)]
        F.append(G_[:, -1]); X = np.stack(F, 1); s.nr = X.shape[:2]; s.X0 = X.reshape(-1, 3); s.v = np.tile(np.linspace(0, 1, s.nr[1]), s.nr[0]); s.w = np.where(s.v <= 1e-6, 0.0, 1.0); s.E, s.La, s.kt, s.kc = hilos(*s.nr, s.cerrada, s.X0, doblez=.10 if s.cerrada else .02, afloja=.06 if s.cerrada else .03)
        la = (s.E[:, 0] // s.nr[1]) != (s.E[:, 1] // s.nr[1]); s.kt = s.kt.copy(); vm = (s.v[s.E[:, 0]] + s.v[s.E[:, 1]]) / 2; s.kt[la] *= 1 - (.72 if s.cerrada else .30) * sm(.10, .5, vm[la])                       # (a lo ancho cede: son pliegues que se abren)
    def cuerpo(s, T, Q):
        """Los huesos gordos que la empujan: cadera, piernas y, si cuelga de la espalda, el tronco y los brazos."""
        p, e = s.p, s.p.e; i = p.esq.i; r0, r1, r2 = p.gorda; c = lambda h, q: T[:, i[h]] + qrot(qmul(Q[:, i[h]], qinv(p.Qp[i[h]])), np.broadcast_to(p.w(h, q) - p.Tp[i[h]], (len(T), 3))); L = [(c('pelvis', (-.052, .945, -.030)), c('pelvis', (.052, .945, -.030)), .118 * e, .118 * e), (c('spine_01', (-.04, 1.06, -.012)), c('spine_01', (.04, 1.06, -.012)), .105 * e, .105 * e)]
        for l in 'lr': a, b, d, t = (T[:, i[f'{x}_{l}']] for x in ('thigh', 'calf', 'foot', 'ball')); L += [(a, b, r0, r1), (b, d, r1, r2), (d - Y_ * .04 * e, t, .050 * e, .040 * e)]
        if s.nombre in ('tela_capa', 'tela_lobo'):
            for h, y, zb in p.espalda(): L.append((c(h, (-.09, y, zb / e + .125)), c(h, (.09, y, zb / e + .125)), .125 * e, .125 * e))
            for l in 'lr': a, b, d, o = (T[:, i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand', 'clavicle')); L += [(a * .5 + o * .5, a, .085 * e, (.112 if p.id in ('templario', 'berserker') else .080) * e)] if p.id != 'arcanista' else []; L += [(a, b, (.098 if p.id in ('templario', 'berserker') else .070) * e, .070 * e), (b, d, .062 * e, .050 * e)]
        return np.stack([q[0] for q in L], 1), np.stack([q[1] for q in L], 1), np.array([q[2] for q in L]), np.array([q[3] for q in L])
    def corre(s, T, Q, fps, asi, bucle=False, parte=None, sopla=None, antes=1.2, forma=6.0, freno=1.1, off=.014, veces=14, llega=None, sube=None):
        """Suelta la red. `parte`: cómo arranca ((n x 3), o None: desde su reposo, que llega a la postura del primer cuadro en `antes` segundos). `sopla(t)`: el aire que empuja lo que cuelga (m/s²). `llega(t)`: cuánto le falta al asiento para estar en su lugar (m), y `sube(t)`: qué parte de su alto
        tiene ya: así lo que cae por atrás queda encima sin volar más de lo que hace falta. Da (cuadros, n, 3)."""
        p = s.p; A, B, ra, rb = s.cuerpo(T, Q); n = len(T); pasos = max(6, int(round(240 / fps))); dt = 1 / fps / pasos; w = s.w; G0 = p.Tp[s.padre]; q0 = qinv(p.Qp[s.padre]); D = np.stack([T[k, s.padre] + qrot(qmul(Q[k, s.padre], q0), s.X0 - G0) for k in range(n)]); ult = (A[0], B[0], D[0])
        if parte is None: X = s.X0.copy(); rA, rB, _, _ = s.cuerpo(p.Tp[None], p.Qp[None]); rD = s.X0.copy(); na = int(antes * fps); L = [((rA[0] + (A[0] - rA[0]) * e), (rB[0] + (B[0] - rB[0]) * e), rD + (D[0] - rD) * e) for e in (float(sm(0, 1, (i + 1) / (na * .6))) for i in range(na))]; ult = (rA[0], rB[0], rD)
        else: X = parte.copy(); L = []
        ini = len(L); vu = 1
        if bucle: vu = 1 + max(1, int(math.ceil(2.5 / (n / fps)))); L += [(A[k % (n - 1)], B[k % (n - 1)], D[k % (n - 1)]) for k in range((n - 1) * vu + 1)]
        else: L += [(A[k], B[k], D[k]) for k in range(n)]
        V = np.zeros_like(X); O = []; en = s.encima
        for c, (a1, b1, d1) in enumerate(L):
            t = max(0.0, (c - ini) / fps); su = None if sopla is None else sopla(t); dz = float(llega(t)) if llega else 0.0; z0, z1 = asi.z0 - dz, asi.z1 - dz; al = asi.alto * (float(sube(t)) if sube else 1.0)
            for k in range(pasos):
                e = (k + 1) / pasos; A1, B1 = ult[0] + (a1 - ult[0]) * e, ult[1] + (b1 - ult[1]) * e; P = X.copy(); F = np.broadcast_to(n3(0, -9.8, 0), X.shape) + ((ult[2] + (d1 - ult[2]) * e) - X) * forma
                if su is not None: F = F + n3(*su) * sm(.3, .9, s.v)[:, None]
                X = np.where((w > 0)[:, None], X + (V * (1 - freno * dt) * dt + F * dt * dt), ult[2] + (d1 - ult[2]) * e); _tensa(X, w, s.E, s.La, s.kt, s.kc, veces); VA = ((a1 - ult[0]) + (b1 - ult[1])) / 2 / pasos; _choca(X, P, w, A1, B1, ra, rb, VA, off, .22, .020); _asienta(X, P, w, al, z0, z1, asi.x, en, .012, off, .5); _tensa(X, w, s.E, s.La, s.kt, s.kc, 2)
                _choca(X, P, w, A1, B1, ra, rb, VA, off, 0.0, .020); _asienta(X, P, w, al, z0, z1, asi.x, en, .012, off, .5); V = (X - P) / dt; m = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 5.0 / np.maximum(m, 1e-9))
            ult = (a1, b1, d1); O.append(X.copy())
        O = np.array(O[ini + ((n - 1) * (vu - 1) if bucle else 0):])
        if bucle: d = O[-1] - O[0]; O = O - d * np.linspace(-.5, .5, len(O)).reshape(-1, 1, 1); O[-1] = O[0]
        return O
    def nudos(s, Y): G_ = Y.reshape(len(Y), *s.nr, 3); return [G_[:, a * s.k][:, ::s.m] for a in range(len(s.L))]
    def encadena(s, q, r, Y, w=1.0):
        """Cada eslabón apunta a su pedazo de red. `w` (por cuadro): cuánto manda sobre lo que ya traía."""
        e = s.p.esq; T, Q = e.mundo(q, r); w = np.broadcast_to(np.asarray(w, float), (len(q),))
        for (hs, _, ej), N in zip(s.L, s.nudos(Y)):
            Qa = Q[:, s.padre]; Jn = T[:, s.padre] + qrot(Qa, np.broadcast_to(e.t[hs[0]], (len(q), 3)))
            for k, h in enumerate(hs):
                Qr = qmul(Qa, np.broadcast_to(e.q[h], Qa.shape)); Qn = qmul(C.qentre(qrot(Qr, np.broadcast_to(ej[k], (len(q), 3))), N[:, k + 1] - Jn), Qr); lo = qmul(qinv(Qa), Qn); v = q[:, h]; lo = np.where((lo * v).sum(-1, keepdims=True) < 0, -lo, lo); q[:, h] = qnor(v * (1 - w[:, None]) + lo * w[:, None]); Qa = qmul(Qa, q[:, h])
                if k + 1 < len(hs): Jn = Jn + qrot(Qa, np.broadcast_to(e.t[hs[k + 1]], (len(q), 3)))
        return q
def redes(p):
    """Los juegos de cadenas que vienen horneados, cada uno con su red."""
    G_ = {}
    for c in p.fijas: G_.setdefault(c.rsplit('_', 1)[0], []).append(c)
    return [Red(p, sorted(v)) for v in G_.values()]

# ================================================================ mirarlo
def caja(a, b, col):
    """Un bloque, con sus caras: el banco."""
    V, N, T = [], [], []
    for eje in range(3):
        for s in (0, 1):
            u, v = [k for k in range(3) if k != eje]; c = [np.array(a, float) for _ in range(4)]
            for q, (x, y) in zip(c, ((0, 0), (1, 0), (1, 1), (0, 1))): q[eje] = (a, b)[s][eje]; q[u] = (a, b)[x][u]; q[v] = (a, b)[y][v]
            n = np.zeros(3); n[eje] = 1 if s else -1; o = len(V); V += c; N += [n] * 4; T += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
    return np.array(V), np.array(N), np.tile([*col, 1.0], (len(V), 1)), np.tile([.9, 0, 0, 0], (len(V), 1)), np.array(T)
def escena(p, c, k, ropa='suya', asi=BANCO, banco=True, sin_arma=False):
    T, Q = p.mundo(c, k); V, N = p.piel(T, Q); ok = viste(p, ropa)
    if sin_arma: ok &= p.Tg != 44
    L = [(V, N, np.c_[p.K[:, :3], np.ones(len(V))], p.M, p.T[ok])]
    if banco:
        L.append(caja((-asi.x, asi.alto - .07, asi.z1), (asi.x, asi.alto, asi.z0), (.42, .33, .24)))
        for x in (-asi.x + .08, asi.x - .14): L.append(caja((x, 0, asi.z1 + .06), (x + .06, asi.alto - .07, asi.z0 - .06), (.30, .23, .17)))
    o, S = 0, [[], [], [], [], []]
    for v, n, k_, m, t in L: [S[j].append(x) for j, x in enumerate((v, n, k_, m, t + o))]; o += len(v)
    return [np.concatenate(x) for x in S]
def tira(sale, p, K, pedidos, ropa='suya', esc=3, cols=6, tam=None, asi=None, luz=None):
    tam = tam or (74, 138 if any(x.startswith('trono') for x in pedidos) else 100)
    L, ti = [], []
    for x in pedidos:
        n, ts, ru = (x.split('@') + ['0', '225'])[:3]; c = K[n]
        for t in ts.split(','):
            k = int(round(float(t) * c['fps'])); k = min(k, len(c['q']) - 1); a = asi or (TRONO if n.startswith('trono') else BANCO)
            for r in ru.split('/'): V, N, K_, M, T = escena(p, c, k, ropa, a); L.append(C.pinta(V, N, K_, M, T, float(r), 1, tam, (tam[0] / 2, tam[1] * .84), luz or C.DIA, ss=2) if esc == 1 else C.pinta(V, N, K_, M, T, float(r), esc, tam, (tam[0] / 2, tam[1] * .84), luz or C.DIA)); ti.append(f'{p.id[:5]} {n} {t} {r}')
    C.hoja(L, cols, 1, sale, titulos=ti); print(sale, len(L))

# ================================================================ con la piel de verdad
def mide(p, c, asi, ropa='suya', cada=3):
    """Lo que se corre un pie apoyado (cm), lo que la ropa y el cuerpo se meten en el asiento y en el piso (cm), por dónde."""
    T, Q = p.mundo(c); i = p.esq.i; e = p.e; O = {}
    for l in 'lr':
        b = T[:, i[f'ball_{l}']]; f = T[:, i[f'foot_{l}']]; ap = (b[:, 1] < .050 * e) ; d = np.zeros(len(b)); ok = ap[1:] & ap[:-1]; d[1:][ok] = np.hypot(*(b[1:] - b[:-1])[:, [0, 2]].T)[ok]; O[f'pie_{l}'] = round(float(d.sum() * 100), 2)
    us = viste(p, ropa); g = np.unique(p.T[us]); g = g[p.grupo[g] != 44]; te = np.array([n.startswith(('tela_', 'pelo_', 'cuelga_')) for n in p.esq.n])[p.I[g, 0]]; pi = ~te; pe = dict(tela_asiento=0.0, cuerpo_asiento=0.0, piso=0.0); cu_ = {}
    for k in range(0, len(T), cada):
        V, _ = p.piel(T[k], Q[k], g); d = np.minimum.reduce([asi.alto - V[:, 1], asi.z0 - V[:, 2], V[:, 2] - asi.z1, asi.x - np.abs(V[:, 0])])
        for n, m in (('tela_asiento', te), ('cuerpo_asiento', pi)):
            if m.any() and d[m].max() > pe[n]: pe[n] = float(d[m].max()); cu_[n] = round(k / c['fps'], 2)
        if -V[:, 1].min() > pe['piso']: pe['piso'] = float(-V[:, 1].min()); cu_['piso'] = round(k / c['fps'], 2)
    return {**O, **{k: round(v * 100, 1) for k, v in pe.items()}, 'cuando': cu_}

# ================================================================ el archivo suelto
def pasa(k, p):
    """Un clip para el archivo: qué huesos se mueven, los que no van una vez, lo que se corre cada pieza."""
    q = np.round(cu.qseguido(qnor(np.asarray(k['q'], float))) * 32767).astype('<i2'); va = np.nonzero(np.ptp(q.astype(int), axis=0).max(1) > 20)[0]; return q, va
def escribe(p, K, sale):
    b = bytearray(); L = []
    def pon(x):
        while len(b) % 4: b.append(0)
        a = len(b); b.extend(x); return a
    for k in K:
        q, va = pasa(k, p); d = dict(n=k['n'], d=round(float(k['dur']), 5), f=round(float(k['fps']), 4), c=len(q), b=bool(k.get('bucle')), e={a: round(float(v), 4) for a, v in k['ev'].items()}, r=pon(np.asarray(k['r'], '<f4').tobytes()), va=[int(x) for x in va], fijo=pon(q[0].tobytes()), q=pon(q[:, va].tobytes())); P = {h: np.asarray(t, '<f4') for h, t in k.get('pistas', {}).items() if np.abs(t).max() > 1e-4}
        if P: d['p'] = [[h, pon(t.tobytes())] for h, t in P.items()]
        if 'mas' in k: d['m'] = k['mas']
        L.append(d)
    j = json.dumps(dict(v=1, id=p.id, huesos=list(p.esq.n), clips=L), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    while len(b) % 4: b.append(0)
    os.makedirs(os.path.dirname(sale), exist_ok=True); open(sale, 'wb').write(b'S3D1' + struct.pack('<I', len(j)) + j + bytes(b)); print(f'{sale}: {(8 + len(j) + len(b)) / 1024:.0f} KB', {k['n']: f"{k['dur']:.2f} s" for k in K}, flush=True)
def clips(id_, solo=None):
    import sentarse_como as CO
    p = Quien(id_); return p, CO.todos(p, solo)
if __name__ == '__main__':
    A = sys.argv[1:]; E = os.environ
    if A[0] == 'escribe':
        for h in (A[1].split(',') if len(A) > 1 else QUIEN): p, K = clips(h); escribe(p, [k for k in K if not k['n'].startswith('trono')], f'{SALE}/{h}.bin'); escribe(p, [k for k in K if k['n'].startswith('trono')], f'{SALE}/{h}_trono.bin')      # (el del trono se baja solo donde hay uno)
    elif A[0] == 'mide':
        for h in (A[1].split(',') if len(A) > 1 else QUIEN):
            p, K = clips(h, A[2].split(',') if len(A) > 2 else None)
            for k in K: [print(h, k['n'], r, mide(p, k, TRONO if k['n'].startswith('trono') else BANCO, r), flush=True) for r in E.get('ROPA', 'suya').split(',')]
    elif A[0] == 'tira':
        so = {x.split('@')[0] for x in A[3:]}; p, K = clips(A[2], so); tira(A[1], p, {k['n']: k for k in K}, A[3:], E.get('ROPA', 'suya'), int(E.get('ESC', 3)), int(E.get('COLS', 6)), asi=Asiento(float(E['ALTO'])) if 'ALTO' in E else None)
