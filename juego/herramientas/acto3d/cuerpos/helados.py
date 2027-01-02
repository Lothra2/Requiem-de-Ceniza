"""Los que se congelaron haciendo algo (2 ene 2027): lo que comparten los helados del invierno (escarchado.py y los que vengan).

Cada uno se esculpe **en la postura en que se quedó**, con la ropa soltada al viento y dejada tiesa ahí mismo, y esa postura es su reposo: quieto es exactamente el que se esculpió, sin una arruga de más.

    P = en_postura(p, hace)        la misma persona ya puesta (`hace(m)` mueve un Acto de un cuadro)
    helada(P, nombre, X, ...)      un paño simulado con el viento de costado y congelado: no tiene huesos ni resortes, no cuesta nada por cuadro
    escarcha(V, N, K, M, ...)      la pintura: costra del lado de donde venía el viento, nieve en lo que mira para arriba
    piel_helada(...)               cera debajo de hielo, y lo negro de las puntas
    plumas(P, ...)                 la cencellada: crece CONTRA el viento, al revés que la tela
    nevada(P, ...)                 la nieve con espesor que lleva encima
    al_reposo(P, grupo)            las piezas al esqueleto de todos. Lo que es costra va en sus propios huesos (`costra_...`): se le cae entera al morir"""
import os, sys, math, pickle, traceback
import numpy as np
from norte import *
import heroina_tela as HT
from gente import C, cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, ondas, campo_de, junta, manto, hondo, curva, pega, cerco, correa, c3, CENIZA, dice, punto_mano
from types import SimpleNamespace as NS
VIENTO = u_(n3(-1, .12, .20))                                                                           # de dónde venía (su derecha): la escarcha crece para allá y la tela quedó volando para el otro lado
HIELO = c3(.520, .655, .750); ESCAR = c3(.735, .805, .865); NEVADA = c3(.845, .885, .930); SOMBRA_N = c3(.480, .585, .710); CERA = c3(.790, .745, .665)
COSTRAS = dict(Head='costra_cab', neck_01='costra_hom', spine_03='costra_hom', spine_02='costra_hom', clavicle_l='costra_hom', clavicle_r='costra_hom', upperarm_l='costra_bi', lowerarm_l='costra_bi', hand_l='costra_bi', upperarm_r='costra_bd', lowerarm_r='costra_bd', hand_r='costra_bd')
PADRES = dict(costra_cab='Head', costra_hom='spine_03', costra_bi='upperarm_l', costra_bd='upperarm_r', costra_cad='pelvis')
def huesos_costra(p):
    T, _ = p.esq.mundo()
    for n, pa in PADRES.items(): p.esq.agrega(n, pa, T[p.esq.i[pa]] + (n3(0, .10, 0) if n != 'costra_cad' else 0), np.array([0, 0, 0, 1.0]))
def en_postura(p, hace):
    m = M.Acto(p, .1, 10); hace(m); m.puestos or m.pisa_en(); P = G.Persona.__new__(G.Persona); P.__dict__.update(p.__dict__); e = p.esq.copia(); e.q = m.q[0].copy(); e.t = e.t.copy(); e.t[0] = e.t[0] + m.r[0]
    P.post = e; P.esq = e.copia(); P.c = C.Carne(e.copia(), p.base, p.e); P.Tp, P.Qp = e.mundo(); P.L = []; P.manos = {}; P.panos = {}; P.de = p; return P
def al_reposo(P, grupo):
    """Las piezas pasan a la persona de siempre. El reposo del archivo es **la postura en que se esculpió** (`p.ata`): devolver los puntos a la figura de pie los hacía estallar donde el codo dobla mucho. Los movimientos se piensan con la figura de pie y `atado` les cambia el punto de partida."""
    p = P.de; ix = p.esq.i; mapa = np.array([ix[n] if n in ix else ix['hand_' + n.split('_')[1]] for n in P.esq.n]); p.ata = P.post.copia()
    for m in P.L:
        for k in ('j', 'jf'):
            j = getattr(m, k, None)
            if j is None: continue
            v, N, t, pa, K, MM, ao, I, W = j[:9]; I = mapa[np.asarray(I, int)]; co = getattr(m, 'costra', None)
            if co is not None: I = np.zeros_like(I); I[:, 0] = ix[co]; W = np.zeros_like(W); W[:, 0] = 1
            setattr(m, k, (v, N, t, pa + grupo, K, MM, ao, I, W, *j[9:]))
        p.L.append(m)
    return p
def atado(p, K):
    """Los movimientos, dichos desde la postura en que se esculpió."""
    d = p.ata.t[0] - p.esq.t[0]; p.esq = p.ata; return [{**c, 'r': c['r'] - d} for c in K]
# ---------------------------------------------------------------- la pintura
def escarcha(V, N, K, MM, s0=0, f=1.0, nieve=1.0, hilo=None, piso=None):
    """La costra del lado del viento, con el borde quebrado, y la nieve seca en lo que mira para arriba. `hilo`: la hondura (la escarcha se junta en los pliegues)."""
    a1, a2, a3 = rn(V, 8, s0, 2), rn(V, 24, s0 + 1, 2), rn(V, 75, s0 + 2, 1) + 1.5 * (np.random.default_rng(s0 + 3).random(len(V)) - .5); q = (N * VIENTO).sum(1); c_ = sm(.60, .74, q + .40 * a1 + .30 * a2 + .16 * a3) * f; d = sm(.72, .86, N[:, 1] + .34 * a1 + .26 * a2 + .14 * a3) * nieve; g = 0 if hilo is None else .34 * f * sm(.47, .34, hilo) * sm(.0, .5, a1)
    if hilo is not None: K = K * (1 - .34 * sm(.47, .30, hilo) + .10 * sm(.55, .70, hilo))[:, None]
    K = mez(K, K * [.82, .90, 1.0] + [.035, .045, .055], .30 * f * sm(-.3, .5, a1)); K = mez(K, ESCAR * (1 + .12 * a3)[:, None], np.clip(.74 * c_ + g, 0, .90)); K = mez(K, NEVADA * (1 + .05 * a2)[:, None], .90 * d)
    if piso is not None: K = mez(K, NEVADA * .97, .90 * sm(piso, piso * .25, V[:, 1] + .05 * a1))
    MM = np.broadcast_to(np.asarray(MM, float), (len(V), 4)).copy(); MM[:, 0] = np.maximum(MM[:, 0], .74) if MM[:, 0].mean() > .6 else MM[:, 0]; MM[:, 2] = np.maximum(MM[:, 2], .26 * np.maximum(c_, d)); return np.clip(K, 0, 1), MM
def viste(P, n, s0=0, **k):
    """Le pone la escarcha a una pieza ya sumada."""
    for m in (P.L[-n:] if isinstance(n, int) else [q for q in P.L if q.nombre in n]): m.C, m.M = escarcha(m.V, m.N, m.C, m.M, P.s0 + s0, hilo=hondo(m.V, m.N, m.T, 3), **k)
def piel_helada(V, N, K, s0=0, puntas=None, f=1.0):
    """Cera amarilla, las sombras moradas, una lámina de hielo por encima y las puntas que se le murieron (`puntas`: 0 a 1 por punto)."""
    a1, a2 = rn(V, 16, s0, 2), rn(V, 55, s0 + 1, 2); K = mez(K, K * [.86, .88, 1.02], .5 * f * sm(-.1, .5, a1)); K = mez(K, c3(.420, .345, .430), .34 * f * sm(.25, .60, a2 + .4 * a1))
    if puntas is not None: K = mez(K, c3(.225, .150, .190), .86 * puntas * sm(-.55, .15, a2 + puntas * .6))
    q = (N * VIENTO).sum(1); c_ = sm(.50, .74, q + .30 * a1 + .25 * a2) * f; K = mez(K, ESCAR, .78 * c_); K = mez(K, NEVADA, .80 * f * sm(.74, .92, N[:, 1] + .16 * a2)); return np.clip(K, 0, 1), np.stack([.24 + .40 * c_, 0 * c_, .30 + 0 * c_, 0 * c_], 1)
# ---------------------------------------------------------------- lo que creció encima
def plumas(P, nombre, costra, V, N, W, n=40, largo=(.035, .120), ancho=.013, dado=1, sep=.042, donde=None, abre=.32, col=ESCAR, liviana=.5, **k):
    """La cencellada: hojas chatas y filosas que crecen contra el viento desde `V` (donde `N` lo enfrenta). `donde`: cuánto las quiere cada punto."""
    r = np.random.default_rng(dado + P.s0); q = (N * VIENTO).sum(1); g = np.clip(q - .12, 0, 1) * (1 if donde is None else donde); el, todos = [], r.permutation(len(V))[:9000]; todos = todos[np.argsort(-(g[todos] * (.55 + .45 * r.random(len(todos)))))]
    for i in todos:
        if g[i] <= .02 or len(el) >= n: break
        if all(np.linalg.norm(V[i] - V[j]) > sep for j in el): el.append(i)
    el = np.array(el, int); v, t, kk, no = [], [], [], []
    for a, i in enumerate(el):
        L = (largo[0] + (largo[1] - largo[0]) * r.random() ** 1.7) * (.45 + .75 * g[i] / max(g[el].max(), 1e-6)); d = u_(VIENTO + abre * N[i] + n3(*r.normal(0, .17, 3)) + at(0, .10, 0)); s = u_(np.cross(d, N[i] + n3(*r.normal(0, .5, 3)))); w = ancho * (.7 + .6 * r.random()) * (.7 + .5 * L / largo[1]); b = V[i] - d * .010; u = u_(np.cross(s, d)); o = len(v) * 1
        pt = [b - s * w * .55, b + s * w * .55, b + u * w * .5, b + d * L * .48 - s * w * .9, b + d * L * .44 + s * w * .9, b + d * L * .46 + u * w * .55, b + d * L]; o = 7 * a; v += pt; t += [(o + x, o + y, o + z) for x, y, z in ((0, 3, 2), (3, 5, 2), (2, 5, 1), (5, 4, 1), (1, 4, 0), (4, 3, 0), (3, 6, 5), (5, 6, 4), (4, 6, 3))]; kk += [HIELO * .92] * 3 + [col * .97] * 3 + [NEVADA]; c0 = np.mean(pt, 0); no += [u_(x - c0 - d * ((x - c0) @ d) * .7) for x in pt]
    V_, T_ = np.array(v), np.array(t, np.int32); m = P.mete(nombre, V_, np.array(no), T_, np.array(kk) * (1 + .07 * r.normal(0, 1, (len(V_), 1))), (.52, 0, .55, 0), PADRES[costra], 9999, 0, liviana=liviana, piso=.62, **k); m.costra = costra; return m
def manda(P, costra, V, N, donde, dado=9):
    """El que lleva más inviernos parado: la misma cencellada, del largo de un brazo (grupo 3, el campeón)."""
    return plumas(P, 'cenc_manda', costra, V, N, None, 20, (.130, .300), .030, dado, .060, donde, abre=.45, grupo=3)
def nevada(P, nombre, costra, pon, quita, s0=0, h=.0075, meta=260, grueso=.0, **k):
    """La nieve que lleva encima, con su canto y su espesor. `pon(c)`: los montones. `quita(c)`: el cuerpo que tiene debajo."""
    c = P.masa(); pon(c); n = len(c.L); V, N, T, tg = c.malla(h); cu_ = P.masa(); quita(cu_); d = campo_de(cu_)(V)[0]; V, T, N = C.recorta(V, T, d + .010 + grueso, N); N = u_(N); a = rn(V, 22, P.s0 + s0, 3); V = V + N * (.0095 * a)[:, None]; N = C.normales_de(V, T) * 1.0; cv = hondo(V, N, T, 3)
    K = mez(np.tile(NEVADA, (len(V), 1)), SOMBRA_N, .55 * sm(.35, -.45, N[:, 1] + .2 * a) + .25 * sm(.50, .36, cv)); m = P.mete(nombre, V, N, T, K, (.86, 0, .34, 0), PADRES[costra], meta, 0, piso=.58, **k); m.costra = costra; return m
# ---------------------------------------------------------------- la tela que se quedó volando
def helada(P, nombre, X, dims, cerrada, fijo, solidos, tonos, s0, pesa, viento=(11, 0, 0), cuadros=40, off=.014, capas=(), arrugas=.0042, corta=None, pinta=None, meta=600, M_=MLA, k=2, rompe=(.10, .030), frio_=1.0, nieve=1.0, piso=None, hilos_=None, **q):
    """Se suelta con el viento de costado, se viste y se queda así. Da la Tela (para coserle la guarda)."""
    X = HT.suelta(X, dims, cerrada, fijo, solidos.tabla(), off, capas, cuadros=cuadros, viento=viento, **(hilos_ or {})); t = R.Tela(NS(n0=dims, X=X, cerrada=cerrada, nombre=nombre), k, arrugas, P.s0 + s0); K = t.pinta(*tonos, P.s0 + s0 + 10, .20, (22, 8)); K = pinta(K, t) if pinta else K; K, MM = escarcha(t.V, t.N, K, M_, P.s0 + s0 + 20, frio_, nieve, t.cv, piso)
    from scipy.spatial import cKDTree
    kd = cKDTree(np.stack([t.u, t.v], 1)); t.pa.pesos = lambda u, v, p: pesa(t.V[kd.query(np.stack([np.ravel(u) % (1.0 if cerrada else 9.0), np.ravel(v)], 1))[1]])
    g = (t.h - R.filo(t.s, s0, *rompe) if cerrada else np.minimum(t.h - R.filo(t.s, s0, *rompe), np.minimum(t.s, t.s.max() - t.s) - .002)) if corta is None else corta(t); V, N, T, K, MM, uv = t.corta(g, K, MM); P.mete(nombre, V, N, T, K, MM, pesa(V), meta, 0, piso=q.pop('tapa', .40), **q); return t
def tieso(P, cose, k=.45):
    """Los pesos de un paño helado que va por encima de los brazos: no sigue al antebrazo (se estiraría como un chicle al abrirlos) y al brazo apenas."""
    def fn(V):
        W = cose(V); W = np.pad(W, ((0, 0), (0, max(0, P.nb - W.shape[1])))).copy(); i = P.esq.i
        for l in 'lr':
            for h in (f'lowerarm_{l}', f'hand_{l}'): W[:, i[f'upperarm_{l}']] += W[:, i[h]]; W[:, i[h]] = 0
            q = W[:, i[f'upperarm_{l}']] * (1 - k); W[:, i[f'upperarm_{l}']] -= q; W[:, i['spine_03']] += q
        return W
    return fn
def mezcla_pesos(P, V, **w): return P.tabla(len(V), **w)
NIEVE_L = {**C.JUEGO, 'luna': (u_([-0.80, 0.42, 0.28]), (1.55, 1.12, .70)), 'cielo': (.20, .28, .42), 'suelo': (.16, .20, .28), 'exp': 1.15, 'moja': 0.0, 'fondo': (.30, .40, .56)}      # el último sol de los Picos sobre la nieve
CUEVA_L = {**C.JUEGO, 'fuegos': (((1.6, 1.7, 1.0), (1.9, 1.15, .55), 3.4),), 'moja': 0.0}
VERDE_H = (c3(.318, .325, .222), c3(.455, .462, .335), c3(.132, .138, .090)); MORA_H = (c3(.372, .250, .272), c3(.520, .378, .400), c3(.158, .100, .114)); GRIS_H = (c3(.385, .358, .325), c3(.540, .510, .470), c3(.168, .154, .138)); AZUL_H = (c3(.340, .318, .300), c3(.478, .452, .428), c3(.146, .136, .128)); PARDO_H = (c3(.318, .246, .190), c3(.468, .380, .300), c3(.136, .100, .074)); OCRE_H = (c3(.520, .375, .190), c3(.680, .520, .300), c3(.245, .165, .078)); BOTA_H = (c3(.175, .158, .148), c3(.300, .278, .262), c3(.070, .062, .058))      # las mismas lanas de norte.py, trescientos inviernos al sol: ninguna del color de la piel
