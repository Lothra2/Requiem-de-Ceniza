"""El taller de la gente del acto 1 en 3D (28 dic 2026): los que viven en el Refugio de los Cenicientos. No pelean ni mueren: respiran, trabajan, hablan con las manos y se asustan.

Una persona se arma con parámetros y pocas líneas (ver odran.py): `Persona` pone el esqueleto a su medida y en la postura en que se esculpe (parada, los brazos sueltos), `gente_cara.py` hace la cara, el pelo y las manos,
`gente_ropa.py` el guardarropa (lo cosido se esculpe, lo que cuelga se suelta de verdad y se mueve con cada clip) y `gente_gestos.py` los movimientos según la edad y el peso. Acá está lo común: juntar las piezas, bajar los
triángulos (el nivel liviano lleva su propia cara), escribir el `.c3d` con su ficha, revisarlo y mirarlo.

    PY=<venv con bpy, numba, scikit-image, fast-simplification>; $PY <id>.py cuerpo | ropa | armar | clips [clip,clip] | mira

Metros, Y arriba, mira a +Z, su izquierda es +X (../../../src/mundo3d/FORMATO.md)."""
import os, sys, math, json, struct, time, pickle
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/gente'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
for q in (os.path.dirname(AQUI), AQUI):
    if q not in sys.path: sys.path.insert(0, q)
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, ondas, campo_de, cae, tira, junta, camino, manto, junta_piezas, punto_mano, pega, curva, cerco, correa, hondo
import gente_cara as CA
from gente_cara import CENIZA, c3
T0_ = time.time()
def dice(*a): print(f'  [{time.time() - T0_:5.0f} s]', *a, flush=True)

class Pieza(C.Masa):
    """Una pieza de la persona. `nivel`: None en los dos, 0 solo de cerca, 1 solo en el liviano. `piso`: cuánta luz le queda en lo más tapado."""
    nivel = None; piso = .32; tela = None; zona = 0; fina = 1.0; prende = False          # `zona`: qué tinte del ropero le toca (número o función de (V, N, K)); `fina`: cuántas veces más triángulos en el nivel de cerca; `prende`: brilla solo cuando el juego lo enciende
    def cuaja(s):
        s.T = derecho(s.V, s.N, s.T); super().cuaja(); j = list(s.j); j[2] = derecho(j[0], j[1], j[2]); s.j = tuple(j)
        if s.tela: from scipy.spatial import cKDTree; s.de_j = cKDTree(s.V).query(j[0])[1]
        return s
def derecho(V, N, T):
    """Cada cara del lado de su normal: el juego da vuelta la normal según la cara."""
    g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = (g * N[T].sum(1)).sum(1) < 0; T = T.copy(); T[k] = T[k][:, ::-1]; return T

TORSO = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r']      # los huesos de una prenda sin mangas (si se deja el antebrazo, la mano que cuelga al lado se lleva la cadera)
def parejo(W, T, it=8):
    """Los pesos emparejados de vecino a vecino: sin costuras donde se juntan dos maneras de pesar."""
    from scipy.sparse import coo_matrix
    n = len(W); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); A = coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; d = np.asarray(A.sum(1)).ravel()[:, None]
    for _ in range(it): W = .5 * W + .5 * (A @ W) / np.maximum(d, 1)
    return W
class Persona:
    """`alto`: lo que mediría derecho. `largos`: {hueso: por cuánto se estira lo que le sigue}. `postura`: {hueso: (adelante, de lado, girado)} en grados. `brazos`: {lado: (hacia dónde va el brazo, el antebrazo, los dedos, el pulgar)}. `pies`: {lado: (x, z, hacia dónde mira)}."""
    def __init__(s, id_, alto=1.75, kc=1.20, km=1.26, largos=None, hombros=1.0, postura=None, brazos=None, pies=None, baja=.010, atras=0.0, semilla=1):
        s.id, s.kc, s.km, s.alto = id_, kc, km, alto; s.e = alto / 1.83; s.s0 = 1000 * semilla; s.D = f'{C.TMP}/{id_}'; os.makedirs(s.D, exist_ok=True); s.L = []; s.base = cu.esqueleto_ual(); e = cu.humanoide(s.e, largos)
        for l in 'lr': e.t[e.i[f'upperarm_{l}']] *= hombros
        q = e.q
        for b, (x, z, y) in (postura or {}).items():
            for eje, a in ((cu.X_, x), (cu.Z_, z), (cu.Y_, y)): q = cu.gira(e, q, b, eje, a) if a else q
        br = {'l': ((.30, -.95, .02), (.14, -.96, .24), (.06, -.98, .18), (-.20, .16, .96)), 'r': ((-.30, -.95, .02), (-.14, -.96, .24), (-.06, -.98, .18), (.20, .16, .96)), **(brazos or {})}
        for l, (a, b, d, p) in br.items(): q = cu.apunta(e, q, f'upperarm_{l}', u_(a)); q = cu.apunta(e, q, f'lowerarm_{l}', u_(b)); q = cu.orienta(e, q, f'hand_{l}', punto_mano(d, p))
        e.q = q; r = np.array([0, -baja, -atras]) * s.e; s.pies = {'l': (.088 * s.e, .020 * s.e, 10), 'r': (-.088 * s.e, -.020 * s.e, -13), **(pies or {})}
        for l, (x, z, yaw) in s.pies.items(): q = cu.alcanza(e, q, (f'thigh_{l}', f'calf_{l}', f'foot_{l}'), np.array([x, .104 * s.e, z]), (.22 if l == 'l' else -.22, 0, 1), raiz=r); q = cu.orienta(e, q, f'foot_{l}', cu.pie_plano(s.base, l, yaw), raiz=r)
        e.q = q; e.t[0] = e.t[0] + r; s.post = e; s.esq = e.copia(); s.c = C.Carne(e.copia(), s.base, s.e); s.Tp, s.Qp = e.mundo(); s.manos = {}; s.panos = {}
    fina = 1.0                                                                                       # (los héroes: 2.4, el nivel de cerca de la película y del inventario)
    # ---- lugares
    def masa(s): return C.Carne(s.c.esq, s.base, s.e)
    def a_lo_largo(s, V, h, hijo):
        """Por dónde de un hueso va cada punto: 0 donde nace, 1 donde empieza `hijo`."""
        a, b = s.J(h), s.J(hijo); return (V - a) @ (b - a) / ((b - a) @ (b - a))
    def J(s, h): return s.esq.mundo()[0][s.esq.i[h]]
    def w(s, b, p, lado=1): return s.c.w(b, p, lado)
    @property
    def nb(s): return len(s.esq.n)
    def tabla(s, n, **pesos):
        """Una tabla de pesos a mano: {hueso: cuánto (uno o por punto)}."""
        X = np.zeros((n, s.nb))
        for h, w in pesos.items(): X[:, s.esq.i[h]] += w
        return X
    def carne_pesos(s, V, c, huesos=None, **k):
        """Los pesos de lo que va cosido al cuerpo, por el camino de adentro de la carne."""
        I, W = C.pesos_carne(V, c, huesos or list(cu.NUCLEO), **k); X = np.zeros((len(V), s.nb)); [np.add.at(X, (np.arange(len(V)), I[:, a]), W[:, a]) for a in range(4)]; return X
    def altura_pesos(s, V):
        """El tronco repartido nada más por lo alto que está cada punto: pelvis, y las tres vértebras."""
        B = ['pelvis', 'spine_01', 'spine_02', 'spine_03']; y = [s.J(b)[1] for b in B] + [s.J('neck_01')[1]]; m = [(a + b) / 2 for a, b in zip(y, y[1:])]; q = np.interp(V[:, 1], m, np.arange(4.0)); X = np.zeros((len(V), s.nb))
        for k, b in enumerate(B): X[:, s.esq.i[b]] = np.clip(1 - np.abs(q - k), 0, 1)
        return X
    def torso_pesos(s, V, c, sobaco=.10):
        """Una prenda sin mangas: el brazo solo mueve lo que está del sobaco para arriba."""
        W = s.carne_pesos(V, c, TORSO); i = s.esq.i; y = s.J('upperarm_l')[1] - sobaco * s.e; k = sm(y - .11 * s.e, y + .01, V[:, 1]); k2 = sm(y - .20 * s.e, y - .02, V[:, 1])
        for l in 'lr': q = W[:, i[f'upperarm_{l}']] * (1 - k) + W[:, i[f'clavicle_{l}']] * (1 - k2); W[:, i[f'upperarm_{l}']] *= k; W[:, i[f'clavicle_{l}']] *= k2; W = W + q[:, None] * s.altura_pesos(V)
        return W
    def es_manga(s, V, tg):
        """Qué puntos de una prenda son de la manga: lo que se esculpió como manga y también su boca por dentro (si no, se queda en la cadera cuando el brazo se va)."""
        k = tg == 1
        for l in 'lr': a, b = s.J(f'lowerarm_{l}'), s.J(f'hand_{l}'); t = np.clip((V - a) @ (b - a) / ((b - a) @ (b - a)), .15, 1.3); k = k | ((tg == 4) & (np.linalg.norm(V - a - t[:, None] * (b - a), axis=1) < .125 * s.e))
        return k
    def cabeza_pesos(s, V):
        """La cabeza entera va con su hueso; del cuello para abajo se reparte con el cuello y el pecho."""
        i = s.post.i; T, Q = s.Tp, s.Qp; a, b = T[i['neck_01']], T[i['Head']]; y = (V - a) @ (b - a) / ((b - a) @ (b - a)); g = (V - b) @ s.c.giro_w('Head')[:, 2]; y = y + sm(.02, .06, g) * .9; h, k = sm(.62, 1.05, y), sm(-.25, .45, y); return s.tabla(len(V), Head=h, neck_01=(1 - h) * k, spine_03=(1 - h) * (1 - k))
    def raiz(s):
        """El hueso `root`: lo que se queda quieto en el piso al lado de la persona (el yunque, la mesa, la camilla), aunque ella se mueva."""
        e = s.esq
        if 'root' not in e.i: e.t = np.concatenate([e.t, np.zeros((1, 3))]); e.q = np.concatenate([e.q, [[0, 0, 0, 1.0]]]); e.n.append('root'); e.p.append(-1); e.i['root'] = len(e.n) - 1
        return 'root'
    # ---- piezas
    def mete(s, nombre, V, N, T, K, M=(.8, 0, 0, 0), W=None, meta=9999, parte=10, grupo=0, cuida=None, color=.012, liviana=.33, borde=60.0, rig=1.0, nivel=None, piso=.32, zona=0, fina=None, prende=False):
        """Suma una pieza ya pintada. W: el nombre de un hueso o la tabla de pesos (puntos x huesos)."""
        n = len(V); W = s.tabla(n, **{W: 1.0}) if isinstance(W, str) else W; P = Pieza(nombre, V, N, T, np.clip(K, 0, 1), M, C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(W.shape[1])), parte, grupo, rig, meta, cuida, color, liviana, borde); P.nivel, P.piso = nivel, piso; P.zona, P.prende = zona, prende; P.fina = s.fina if fina is None else fina; s.L.append(P); return P
    def cara(s, tono, meta=(1250, 460), h=.0021, piso=.66, mas=None, pesos=None, **q):
        """Esculpe y pinta la cabeza: la de jugar y la liviana, cada una con su pintura. Los parámetros de la forma son los de `gente_cara.CARA`; los demás, los de `pinta_piel`. `mas(c, h)`: lo que se le suma a la cara (cera, verrugas); `pesos(p, W)`: para darle quijada."""
        qf = {k: v for k, v in q.items() if k in CA.CARA}; qp = {k: v for k, v in q.items() if k not in CA.CARA}; c = s.masa(); hh, R, k, loc = CA.marco(c, s.kc); CA.rostro(c, s.kc, qf); mas and mas(c, hh); V, N, T, tg = c.malla(h); y = V[:, 1] - s.w('spine_03', (0, 1.462, 0))[1]; V, T, N, tg = C.recorta(V, T, y, N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); p = loc(V); W = s.cabeza_pesos(V); W = pesos(p, W) if pesos else W; s.piel = tono; s.rasgos = qf; cui = CA.cuida_cara(p, tg)
        for nv in (0, 1): K, M = CA.pinta_piel(V, N, T, tg, p, qf, tono, s.s0 + 10, bool(nv), **qp); s.mete('cara' if not nv else 'cara_lejos', V, N, T, K, M, W, meta[nv], 1, 0, cui, .034, 1.0, nivel=nv, piso=piso)
        return hh, R, k, loc
    def mano(s, l, tono=None, meta=300, gordo=1.0, seca=.5, h=.0026, piso=.58, manga=-.02, ceniza=.5, mugre=0.0, guante=None, brazo=None, pinta=None, **q):
        """Una mano con sus dedos (y los huesos que la abren y la cierran). `manga`: desde dónde se ve (m, a lo largo de la mano; negativo es antebrazo). `brazo(c, lado)`: las masas del brazo si va desnudo hasta arriba; `pinta(K, V, N, a, cv)`: lo suyo encima (cicatrices, tizne, vendas)."""
        c = s.masa(); O = CA.mano(c, l, s.km, gordo, seca, **q); sd = 1 if l == 'l' else -1; c.cap(c.m('lowerarm', (0, .66, 0), sd), c.m('lowerarm', (0, 1.0, 0), sd), .027 * s.e * gordo, .0215 * s.e * gordo, k=.012); brazo and brazo(c, sd); CA.huesos_mano(s.esq, l, O); s.manos[l] = O; V, N, T, tg = c.malla(h if brazo is None else h * 1.35); X = CA.pesos_mano(V, s.esq, l, O, s.nb); i = s.esq.i[f'hand_{l}']; a = (V - s.Tp[i]) @ qmat(s.Qp[i])[:, 1]
        if brazo is not None: k = sm(-.090, -.030, a)[:, None]; X = X * k + s.carne_pesos(V, c, ['spine_03', f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}']) * (1 - k)
        V, T, N, X, a = C.recorta(V, T, (a - manga) if not callable(manga) else manga(V), N, X, a); N, a = u_(N), a[:, 0]
        cv = hondo(V, N, T, 3); n1 = rn(V, 30, s.s0 + 40, 3)
        if guante is None: tono = s.piel if tono is None else np.asarray(tono, float); K = mez(tono * [.96, .92, .90], tono * [.92, .66, .58], .50 * sm(.52, .72, cv)); K = mez(K, tono * [.58, .44, .42], .80 * sm(.47, .26, cv)); K = mez(K, CENIZA * [.86, .83, .80], ceniza * .5 * sm(.0, .5, n1 + .3 * N[:, 1])); K = mez(K, c3(.16, .135, .125), mugre * sm(-.2, .5, n1 + .5 * sm(.04, .16, a)))
        else: K = manto(V, N, T, *guante, s.s0 + 41, 3, .8, .5)[0]
        if pinta: K = np.clip(pinta(K, V, N, a, cv), 0, 1)
        return s.mete(f'mano_{l}', V, N, T, K, (.56 if guante is None else .74, 0, .20 if guante is None else 0, 0), X, meta, 3 if l == 'l' else 5, 0, None, .016, .36, piso=piso)
    def prenda(s, nombre, esculpe, tonos, s0=50, h=.0050, pliega=None, gasto=.7, veta=.55, it=4, M=(.90, 0, .08, 0), meta=1200, corta=None, pesos=None, ceniza=.30, pinta=None, piso=.32, parte=0, **k):
        """Algo cosido o de cuero que va pegado al cuerpo: se esculpe (`esculpe(c)`), se arruga (`pliega(c)`: tramos), se pinta con sus tres tonos y se ata. `corta(V, tg)`: lo que queda (positivo). `pesos`: huesos, una función de los puntos, 'torso' (sin mangas) o 'mangas' (el tronco no sigue al brazo que cuelga al lado). Da (V, W, c)."""
        c = s.masa(); esculpe(c); V, N, T, tg = c.malla(h); tg = tg[:, 0] if np.ndim(tg) > 1 else tg
        if pliega: V, N = C.pliega(V, N, T, pliega(c), 1.0, s.s0 + s0)
        K, n1, _, cv = manto(V, N, T, *tonos, s.s0 + s0, it, gasto, veta); K[tg == 4] = np.asarray(tonos[2]) * .55; K = mez(K, CENIZA, ceniza * sm(.2, .8, N[:, 1] + .3 * n1))
        if pinta: K = pinta(K, V, N, tg, n1, cv)
        W = pesos(V) if callable(pesos) else s.torso_pesos(V, c) if pesos == 'torso' else parejo(np.where(s.es_manga(V, tg)[:, None], s.carne_pesos(V, c), s.torso_pesos(V, c)), T) if pesos == 'mangas' else s.carne_pesos(V, c, pesos); M = np.broadcast_to(np.asarray(M, float), (len(V), 4)).copy()
        if corta: V, T, N, K, W, M = C.recorta(V, T, corta(V, tg), N, K, W, M); N = u_(N)
        s.mete(nombre, V, N, T, K, M, W, meta, parte, piso=piso, **k); return V, W, c
    def suma(s, nombre, O, hueso, o=None, R=None, piso=.45, liviana=.45, parte=10, grupo=0, meta=9999, color=.02, **k):
        """Un objeto hecho de piezas [(V, T, color, materia, ángulo de los cantos)] en su propio sentido, puesto en `o` con ejes `R` y atado a un hueso (o a una tabla)."""
        V, N, T, K, M = junta_piezas(O, o, R); return s.mete(nombre, V, N, T, K, M, hueso, meta, parte, grupo, piso=piso, liviana=liviana, color=color, **k)
    # ---- cerrar
    def esconde(s, abajo, arriba, hondo=.10, margen=.06, hunde=.007, menos=('upperarm', 'lowerarm', 'hand', 'dedo'), margen_b=.10):
        """Lo que nunca se ve porque otra prenda lo tapa (`arriba`, a más de `margen` de su borde) se quita, y lo que queda cerca del borde se hunde un poco: así la de abajo no asoma por la de arriba cuando se mueven. En los brazos el margen es `margen_b` (se alzan y se destapan)."""
        from scipy.spatial import cKDTree
        A = [m for m in s.L if m.nombre in ([arriba] if isinstance(arriba, str) else arriba)]; V, _, T = junta([(m.V, m.N, m.T) for m in A]); _, I = np.unique(np.round(V * 5e3), axis=0, return_inverse=True); I = np.ravel(I); E = np.sort(I[T][:, [[0, 1], [1, 2], [2, 0]]].reshape(-1, 2), 1); u, n = np.unique(E, axis=0, return_counts=True); bo = np.isin(I, u[n == 1].ravel()) & ~np.concatenate([m.tela[1][:, 1] < .10 if m.tela else np.zeros(len(m.V), bool) for m in A]); kd, kb = cKDTree(V), cKDTree(V[bo] if bo.any() else np.full((1, 3), 99.0)); brazo = np.array([n.startswith(tuple(menos)) for n in s.esq.n])
        for m in s.L:
            if m.nombre not in ([abajo] if isinstance(abajo, str) else abajo): continue
            I_, W_ = m.I, m.W; d, j = kd.query(m.V); q = V[j] - m.V; ta = (d < hondo) & (((q * m.N).sum(1) > .15 * d) | (d < .004)); b = kb.query(V[j])[0]; b2 = kb.query(m.V)[0]; b = np.minimum(b, b2 * 1.2); fu = (W_ * brazo[I_]).sum(1) < .35; no = ta & (b > np.where(fu, margen, margen_b)); m.V = m.V - m.N * (hunde * sm(.0, margen * .6, b) * ta)[:, None]; k = no[m.T].all(1); m.parte, m.grupo, t = m.parte[~k], m.grupo[~k], m.T[~k]; us = np.unique(t); g = np.full(len(m.V), -1); g[us] = np.arange(len(us)); m.T = g[t].astype(np.int32); m.cuida = None if m.cuida is None else np.asarray(m.cuida)[us]
            for a in ('V', 'N', 'C', 'M', 'I', 'W', 'rig', 'ao'): setattr(m, a, getattr(m, a)[us])
            m.meta = int(m.meta * (1 - .8 * k.mean())); dice(f'{m.nombre}: {k.mean():.0%} tapado')
    def _de_cerca(s, m):
        """La misma pieza con `fina` veces más triángulos (solo si lo pide y la densa da para eso)."""
        if hasattr(m, 'de_cerca'): return m.de_cerca()                                                  # (los mechones de gente_pelo.py traen los suyos)
        if m.fina <= 1.02 or m.nivel == 1 or m.tela or len(m.T) <= m.meta: return None
        x = Pieza.__new__(Pieza); x.__dict__.update({k: v for k, v in m.__dict__.items() if k != 'j'}); x.meta = int(m.meta * m.fina); x.cuaja(); return x.j
    def cuaja(s, liviana=2750):
        """Baja cada pieza a sus triángulos (y el liviano entero a los que se piden) y calcula cuánto cielo ve cada punto."""
        for m in s.L: m.jf = s._de_cerca(m)
        for m in s.L: m.cuaja()
        fi, mo = sum(len(m.j[2]) for m in s.L if m.nivel == 1 or (m.nivel is None and m.liviana >= 1)), [m for m in s.L if m.nivel is None and m.liviana < 1]; su = sum(len(m.j[2]) * m.liviana for m in mo); q = min(1.0, max(.3, (liviana - fi) / max(su, 1)))
        for m in mo: m.liviana *= q
        for b, nom, col, ad in getattr(s, 'forros', []):                                              # el forro: la misma malla ya cuajada, dada vuelta y un pelo adentro (así nunca asoma), en los dos niveles
            m = next(x for x in s.L if x.nombre == b); v, N, t, pa, K, Mm, ao, I, W, r = m.j; t1, p1 = C.liviana_de(v, t, pa, max(4, int(len(t) * m.liviana * .62))); L_ = []; col = np.asarray(col, float); kf = np.clip(col * (1 + .25 * rn(v, (26, 6, 26), 77, 2))[:, None], 0, 1)
            for nv, (tt, pp) in enumerate(((t, pa), (t1, p1))):
                for fo in (0, 1): x = Pieza.__new__(Pieza); x.__dict__.update(m.__dict__); x.nombre = (nom if fo else b) + ('' if nv == 0 else '_lejos'); x.nivel = nv; x.liviana = 1.0; x.j = (v - N * ad, -N, tt[:, ::-1].copy(), pp, kf, Mm * [.9, 1, 1, 1], ao, I, W, r) if fo else (v, N, tt, pp, K, Mm, ao, I, W, r); L_.append(x)
            i = s.L.index(m); s.L[i:i + 1] = L_
        C.oclusion_j(s.L)
        for m in s.L:
            if m.jf is not None: j = m.j; m.j = m.jf; C.oclusion_j(s.L, [m.nombre]); m.jf, m.j = m.j, j; j = list(m.jf); j[6] = m.piso + (1 - m.piso) * j[6] ** .9; m.jf = tuple(j)
        for m in s.L: j = list(m.j); j[6] = m.piso + (1 - m.piso) * j[6] ** .9; m.j = tuple(j)
        for m in s.L: fu = m.__dict__.pop('luego', None); fu and fu(m)                                     # (las caras de cerca: gente_rostro.py y gente_pelo.py tapan de la luz lo hondo de la boca y las raíces)
        for m in s.L: z = lambda j: np.full(len(j[0]), m.zona) if not callable(m.zona) else np.asarray(m.zona(j[0], j[1], j[4])).astype(int); m.zj, m.zjf = z(m.j), z(m.jf) if getattr(m, 'jf', None) is not None else None
        for m in s.L: m.zona = 0 if callable(m.zona) else m.zona
        a, b = (sum(len(m.j[2]) * (1 if n == 0 else (m.liviana if m.nivel is None else 1)) for m in s.L if m.nivel in (None, n)) for n in (0, 1)); dice(s.id, 'cuajado:', {m.nombre: len(m.j[2]) for m in s.L}, f'= {int(a)} y {int(b)} triángulos, {s.nb} huesos')
    def aligera(s):
        """Ya cuajada, cada pieza suelta su malla densa (pesaban 100 MB por persona): queda la del juego y por dónde de su paño va cada punto."""
        for m in s.L:
            if m.tela and len(m.tela[1]) != len(m.j[0]): m.tela = (m.tela[0], m.tela[1][m.de_j]); m.de_j = np.arange(len(m.j[0]))
            for a in ('V', 'N', 'T', 'C', 'M', 'I', 'W', 'rig', 'ao', 'parte', 'grupo', 'cuida'): setattr(m, a, None)
        return s
    def guarda(s, que='armado'): s.aligera(); pickle.dump({k: v for k, v in s.__dict__.items() if k != 'c'}, open(f'{s.D}/{que}.pkl', 'wb'))
    def vuelve(s, que='armado'): s.__dict__.update(pickle.load(open(f'{s.D}/{que}.pkl', 'rb'))); s.c = C.Carne(s.post.copia(), s.base, s.e); return s

# ---------------------------------------------------------------- el archivo
def escribe(p, clips, ficha, ruta=None):
    """Todo en un `.c3d` (como comun_cuerpos.escribe_c3d, más los niveles propios de cada pieza y las pistas: lo que un clip corre de su sitio, `clip['pistas']` = {hueso: cuadros x 3}) y la ficha del juego."""
    ruta = ruta or os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/{p.id}.c3d'; esq = p.esq; B = dict(p=[], n=[], c=[], m=[], i=[], w=[], q=[]); T_, P_ = ([], [], []), ([], [], []); S_ = []; o = 0; tela = np.array([n.startswith(('tela_', 'pelo_')) for n in esq.n]); cerca = any(getattr(s, 'jf', None) is not None for s in p.L)
    def puntos(s, v, N, K, M, ao, I, W, z, us, k):
        n = len(us); B['p'].append(v[us]); B['n'].append(N[us]); B['c'].append(np.concatenate([K[us], ao[us, None]], 1)); B['m'].append(M[us]); B['i'].append(I[us]); B['w'].append(W[us]); B['q'].append(np.stack([np.full(n, k // 1000), np.full(n, k % 1000), 255 - np.round((W[us] * tela[I[us]]).sum(1) * 200), np.full(n, 255) if getattr(s, 'prende', False) else z[us]], 1)); return n
    for s in p.L:
        v, N, t, pa, K, M, ao, I, W, r = s.j; zj = getattr(s, 'zj', None); zj = np.zeros(len(v), int) if zj is None else zj; jf = getattr(s, 'jf', None); t1, p1 = (t, pa) if s.nivel == 1 or s.liviana >= 1 else C.liviana_de(v, t, pa, max(4, int(len(t) * s.liviana))); cl = {}
        for a, b, n in ((t, pa, 0), (t1, p1, 1)):
            if s.nivel in (None, n):
                for k in np.unique(b): cl.setdefault(int(k), [None, None])[n] = a[b == k]
        for k, xy in sorted(cl.items()):
            us = np.unique(np.concatenate([q.ravel() for q in xy if q is not None])); g = np.full(len(v), -1); g[us] = np.arange(len(us)) + o; o += puntos(s, v, N, K, M, ao, I, W, zj, us, k)
            for j, q in enumerate(xy):
                if q is not None: T_[j].append(g[q]); P_[j].extend([k] * len(q)); j or S_.extend([cerca and jf is None] * len(q))
            if cerca and jf is None and xy[0] is not None: T_[2].append(g[xy[0]]); P_[2].extend([k] * len(xy[0]))          # (lo que no tiene nivel de cerca usa el de jugar)
        if jf is not None:
            v, N, t, pa, K, M, ao, I, W, r = jf
            for k in np.unique(pa): q = t[pa == k]; us = np.unique(q); g = np.full(len(v), -1); g[us] = np.arange(len(us)) + o; o += puntos(s, v, N, K, M, ao, I, W, s.zjf, us, int(k)); T_[2].append(g[q]); P_[2].extend([int(k)] * len(q))
    V, N, K, M, I, W, Q = (np.concatenate(B[k]) for k in 'pncmiwq'); n = len(V); ti = ('<u4', 'u32') if n >= 65536 else ('<u2', 'u16'); b = bytearray(); at = {}; corto = None
    if getattr(p, 'aprieta', False) and n >= 65536 and T_[2]:                                           # (1 ene 2027, `p.aprieta`: lo que el nivel de cerca tiene igual al de jugar no se guarda dos veces, y todo cabe en 16 bits. El juego lo arma igual: cuerpo.ts)
        A = [np.concatenate(t) for t in T_]; us = np.zeros(n, bool); us[A[0].ravel()] = us[A[1].ravel()] = True; od = np.argsort(~us, kind='stable'); nu = np.empty(n, int); nu[od] = np.arange(n); n1 = int(us.sum())
        if n1 < 65536 and n - n1 < 65536: V, N, K, M, I, W, Q = (x[od] for x in (V, N, K, M, I, W, Q)); T_ = [[nu[t]] for t in A]; corto = n1; ti = ('<u2', 'u16')
    def pon(x):
        while len(b) % 4: b.append(0)
        a = len(b); b.extend(x); return a
    lo, hi = V.min(0), V.max(0); es = np.maximum((hi - lo) / 65000, 1e-7); ori = (lo + hi) / 2; q = np.zeros((n, 4), '<i2'); q[:, :3] = np.round((V - ori) / es); at['position'] = dict(off=pon(q.tobytes()), tipo='i16', esc=[float(x) for x in es], ori=[float(x) for x in ori]); q = np.zeros((n, 4), 'i1'); q[:, :3] = np.round(u_(N) * 127); at['normal'] = dict(off=pon(q.tobytes()), tipo='i8'); u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1'); at['color'] = dict(off=pon(u8(K).tobytes()), tipo='u8'); at['mat'] = dict(off=pon(u8(M).tobytes()), tipo='u8')
    w = np.round(W / W.sum(1, keepdims=True) * 255).astype(int); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1); at['skinIndex'] = dict(off=pon(np.where(w > 0, I, 0).astype('u1').tobytes()), tipo='u8'); at['skinWeight'] = dict(off=pon(w.astype('u1').tobytes()), tipo='u8'); at['parte'] = dict(off=pon(Q.astype('u1').tobytes()), tipo='u8'); lods = []
    for j, (T, P) in enumerate(zip(T_, P_)):
        if not T: continue
        T = np.concatenate(T); P = np.array(P)
        if corto and j == 2: k = (T >= corto).all(1); T, P = T[k] - corto, P[k]
        k = np.lexsort((~np.array(S_), P)) if corto and j == 0 else np.argsort(P, kind='stable'); T, P = T[k], P[k]; off = pon(T.astype(ti[0]).tobytes()); r = []
        for z in np.unique(P): i = np.nonzero(P == z)[0]; r.append(dict(off=int(i[0] * 3), n=int(len(i) * 3), parte=int(z // 1000), grupo=int(z % 1000)))
        if corto and j == 0: igual = {int(z): [int(np.nonzero(P == z)[0][0] * 3), int((np.array(S_)[k][P == z]).sum() * 3)] for z in np.unique(P)}
        if corto and j == 2:
            r = [dict(off=(i := np.nonzero(P == z)[0]).size and int(i[0] * 3), n=int(i.size * 3), parte=int(z // 1000), grupo=int(z % 1000), **(dict(c=igual[z]) if igual.get(z, [0, 0])[1] else {})) for z in sorted(set(P.tolist()) | {z for z, q in igual.items() if q[1]})]
        lods.append(dict(off=off, n=int(T.size), t=ti[1], rangos=r, **(dict(base=corto) if corto and j == 2 else {})))
    TT, QQ = esq.mundo(); R = qmat(QQ); nh = len(esq.n); inv = np.zeros((nh, 4, 4)); inv[:, :3, :3] = R.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', R, TT); inv[:, 3, 3] = 1; oi = pon(inv.transpose(0, 2, 1).astype('<f4').tobytes()); L = []
    for c in clips:
        z = np.zeros(len(c['q']), dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))]); z['r'] = c['r']; z['q'] = np.round(cu.qseguido(qnor(c['q'])) * 32767); k = dict(n=c['n'], dur=round(float(c['dur']), 5), fps=round(float(c['fps']), 4), cuadros=len(c['q']), bucle=bool(c.get('bucle')), ev={a: round(float(v), 4) for a, v in c.get('ev', {}).items()}, **({'zancada': round(float(c['zancada']), 4)} if c.get('zancada') else {}), off=pon(z.tobytes()))
        if c.get('pistas'): k['pistas'] = [dict(hueso=h, t=pon(np.asarray(t, '<f4').tobytes())) for h, t in c['pistas'].items()]
        L.append(k)
    cad = C.ficha(p.id, esq, ficha, p.cuelgan, clips); alto = round(float(ficha['alto']), 3)
    J = dict(v=1, id=p.id, alto=alto, vertices=n, atr=at, lods=lods, huesos=[dict(n=a, p=int(q), t=[round(float(x), 6) for x in t], q=[round(float(x), 7) for x in k]) for a, q, t, k in zip(esq.n, esq.p, esq.t, qnor(esq.q))], inv=oi, clips=L, partes={str(v): k for k, v in C.PARTES.items()}, cadenas=cad, **({'mira': ficha['mira']} if 'mira' in ficha else {})); j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4); os.makedirs(os.path.dirname(ruta), exist_ok=True)
    while len(b) % 4: b.append(0)
    open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(b)); dice(f'{ruta}: {n} puntos, {" y ".join(str((l["n"] + sum(r["c"][1] for r in l["rangos"] if "c" in r)) // 3) for l in lods)} triángulos, {nh} huesos, {len(L)} clips ({sum(len(c["q"]) for c in clips)} cuadros), {(len(j) + len(b) + 8) / 1024:.0f} KB'); return J
def revisa(id_):
    """Lo que promete FORMATO.md, sin lo que la gente no lleva (cortes, tapas, golpes)."""
    import leer_c3d as lc
    c = lc.Cuerpo(id_); mal = [m for m in lc.revisa(c, False) if not m.startswith(('no hay parte', 'falta la tapa'))]
    import json; F = json.load(open(f'{C.RAIZ}/src/mundo3d/cuerpos/{id_}.json')); te = F.get('tendido')          # (el que está tendido no camina; el que pelea trae otros)
    for n in ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2') if F.get('pelea') else ('quieto', 'quieto_2', 'hablar', 'escuchar', 'saludar', 'asustarse') + (() if te else ('caminar',)): mal += [] if n in c.clips else [f'falta el clip {n}']
    a, b = len(c.lods[0]), len(c.lods[1]); mal += [] if F.get('heroe') else ([f'{a} triángulos'] if a > 9600 else []) + ([f'{b} en la liviana'] if b > 3100 else []) + ([f'pesa {c.peso // 1024} KB'] if c.peso > (960 if 'parpado_l' in c.esq.i else 720) * 1024 else []); print(f'{id_}: {c.peso // 1024} KB, {c.j["vertices"]} puntos, {a} y {b} triángulos, {len(c.j["huesos"])} huesos, {sum(k["dur"] for k, _, _ in c.clips.values()):.1f} s de clips. ' + ('MAL: ' + ' | '.join(mal) if mal else 'todo en regla')); return c, mal

# ---------------------------------------------------------------- mirar sin el motor
def junta_nivel(L, nivel=0, grupos=None):
    """Las piezas de un nivel en una sola malla lista para `C.pinta` o `C.juega`."""
    V, N, T, K, M, o = [], [], [], [], [], 0
    for m in L:
        if m.nivel not in (None, nivel): continue
        v, n, t, pa, c, mm, ao = m.j[:7]; g = pa % 1000; k = (g == 0) | np.isin(g, grupos if grupos is not None else np.unique(g))
        if nivel and m.nivel is None and m.liviana < 1: t, pa = C.liviana_de(v, t[k], pa[k], max(4, int(len(t) * m.liviana))); k = np.ones(len(t), bool)
        V.append(v); N.append(n); T.append(t[k] + o); K.append(np.concatenate([c, ao[:, None]], 1)); M.append(mm); o += len(v)
    return tuple(np.concatenate(x) for x in (V, N, T, K, M))
def lamina(L, sal, tam=(74, 100), pie=(37, 86), k=5, rumbos=(45, 0, -45, 135, 180, -90), grupos=None):
    """Grande de los dos niveles y a la medida del juego, los ocho lados con la luna sola y con un fuego cerca."""
    from PIL import Image
    A, B = junta_nivel(L, 0, grupos), junta_nivel(L, 1, grupos); g = lambda X, r, luz: C.pinta(X[0], X[1], X[3], X[4], X[2], r, k, tam, luz=luz, pie=pie); j = lambda X, l: C.hoja([C.juega(X[0], X[1], X[3], X[4], X[2], r * 45 + 45, 1, tam, pie, l) for r in range(8)], 8, 3); H = [C.hoja([g(A, r, C.DIA) for r in rumbos], len(rumbos), 1), j(A, C.JUEGO), j(A, C.FUEGO), j(B, C.FUEGO)]; O = Image.new('RGB', (max(a.width for a in H), sum(a.height for a in H)), (8, 9, 11)); y = 0
    for a in H: O.paste(a, (0, y)); y += a.height
    O.save(sal); return sal
def lupa(L, sal, y=1.58, ancho=26, alto=26, k=14, rumbos=(45, 15, -20, 90, 180), nivel=0, x=0.0, z=0.0, grupos=None):
    """Un pedazo de cerca, a la altura `y`."""
    X = junta_nivel(L, nivel, grupos); V = X[0] - [x, 0, z]; pie = (ancho / 2, alto / 2 + y * C.PXM * math.cos(math.radians(30))); C.hoja([C.pinta(V, X[1], X[3], X[4], X[2], r, k, (ancho, alto), luz=C.DIA, pie=pie, piso=False) for r in rumbos], len(rumbos), 1, sal); return sal
def barro(P, sal, y=None, k=5, tam=(74, 100), pie=(37, 86), rumbos=(45, 0, -45, 135, 180, -90), ancho=26, alto=26, cen=(0, 0)):
    """Mallas sin pintar (V, N, T, color), para ver la forma. Con `y`, de cerca a esa altura."""
    V, N, T = junta([q[:3] for q in P]); V = V - [cen[0], 0, cen[1]]; K = np.concatenate([np.concatenate([np.broadcast_to(q[3], (len(q[0]), 3)), np.ones((len(q[0]), 1))], 1) for q in P]); M = np.tile([.6, 0, 0, 0.0], (len(V), 1))
    if y is not None: tam, pie, k = (ancho, alto), (ancho / 2, alto / 2 + y * C.PXM * math.cos(math.radians(30))), k if k > 5 else 14
    C.hoja([C.pinta(V, N, K, M, T, r, k, tam, luz=C.DIA, pie=pie, piso=y is None) for r in rumbos], len(rumbos), 1, sal); return sal

def sin_raiz(e, T, r):
    """Lo que cuelga de `root` no se corre con la pelvis (así lo hace el juego)."""
    if 'root' not in e.i: return T
    S = {e.i['root']}
    for i, q in enumerate(e.p):
        if q in S: S.add(i)
    for i in range(e.i['root'] + 1, len(e.p)):
        if e.p[i] in S: S.add(i)
    T[..., sorted(S), :] -= np.asarray(r, float)[..., None, :]; return T
def posa(p, L, k, f, nivel=0, grupos=None):
    """Las piezas en un momento del clip `k` (f de 0 a 1), con sus pistas: listo para `C.pinta`."""
    i = int(round(f * (len(k['q']) - 1))); e = p.esq.copia()
    for h, t in (k.get('pistas') or {}).items(): e.t[e.i[h]] = e.t[e.i[h]] + np.asarray(t[i], float)
    T, Q = e.mundo(k['q'][i], k['r'][i]); T0, Q0 = p.esq.mundo(); 
    T = sin_raiz(e, T, k['r'][i])
    R = qmat(qmul(Q, qinv(Q0))); t = T - np.einsum('bij,bj->bi', R, T0); V, N, TT, K, M, o = [], [], [], [], [], 0
    for m in L:
        if m.nivel not in (None, nivel): continue
        v, n, tr, pa, c, mm, ao, I, W = m.j[:9]; g = pa % 1000; q = (g == 0) | np.isin(g, grupos if grupos is not None else np.unique(g)); I = np.asarray(I, int); V.append(np.einsum('vk,vkij,vj->vi', W, R[I], v) + np.einsum('vk,vki->vi', W, t[I])); N.append(u_(np.einsum('vk,vkij,vj->vi', W, R[I], n))); TT.append(tr[q] + o); K.append(np.concatenate([c, ao[:, None]], 1)); M.append(mm); o += len(v)
    return tuple(np.concatenate(x) for x in (V, N, TT, K, M))
def tira_clips(p, K, L, sal, k=4, tam=(80, 104), pie=(40, 90), col=8, juego=False, nivel=0, grupos=None):
    """Una lámina de momentos: L = [(clip, f, rumbo en grados: 45 es de cara a la cámara)]."""
    D = {c['n']: c for c in K}; O = []
    for n, f, r in L: X = posa(p, p.L, D[n], f, nivel, grupos); O.append(C.juega(X[0], X[1], X[3], X[4], X[2], r, 1, tam, pie, C.FUEGO) if juego else C.pinta(X[0], X[1], X[3], X[4], X[2], r, k, tam, luz=C.DIA, pie=pie))
    C.hoja(O, col, 3 if juego else 1, sal); return sal
def taller(armar, clips, ficha, args=None):
    """Lo que hace cada archivo de persona cuando se lo corre: armar (esculpe, viste y pinta), clips (mueve, suelta la ropa en cada clip y escribe el archivo con su ficha), mira (una lámina en el motor)."""
    import gente_ropa as R
    a = args or sys.argv[1:] or ['armar', 'clips']
    if 'armar' in a: p, _ = armar(); p.cuaja(); lamina(p.L, f'{p.D}/lam.png'); p.guarda(); a_ = p.id
    if 'clips' in a:
        i = a.index('clips'); solo = a[i + 1].split(',') if len(a) > i + 1 and a[i + 1] not in ('mira', 'tira') else None; p = Persona.__new__(Persona); id_ = os.path.basename(sys.argv[0])[:-3] if not getattr(armar, 'id', None) else armar.id; p.D = f'{C.TMP}/{id_}'; p.vuelve(); K = clips(p, solo); dice('clips:', {k['n']: len(k['q']) for k in K})
        if solo and os.path.exists(f'{p.D}/clips.pkl'): V = pickle.load(open(f'{p.D}/clips.pkl', 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(f'{p.D}/clips.pkl', 'wb')); K = R.mueve(p, K); dice('la ropa, movida'); pickle.dump((p.L, K), open(f'{p.D}/movido.pkl', 'wb')); [p.cuelgan.setdefault(f'tela_{n}_{q}', dict(rigidez=60, peso=1.0, viento=.2, freno=.5, fija=True)) for n, pa in p.panos.items() for q in pa.J]; escribe(p, K, ficha); revisa(p.id)
    if 'tira' in a:                                                                                    # tira clip:f:rumbo,...
        p = Persona.__new__(Persona); p.D = f'{C.TMP}/{os.path.basename(sys.argv[0])[:-3]}'; p.vuelve(); p.L, K = pickle.load(open(f'{p.D}/movido.pkl', 'rb')); tira_clips(p, K, [(q.split(':')[0], float(q.split(':')[1]), float(q.split(':')[2])) for q in a[a.index('tira') + 1].split(',')], f'{p.D}/tira.png')
