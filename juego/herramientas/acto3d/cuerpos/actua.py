"""La marioneta (1 ene 2027): un movimiento por posturas clave, para lo que no es andar ni pegar de pie: caerse, quedar sentado en el piso, levantarse, tambalearse. Va encima de `Acto` (gente_gestos.py) y sirve para cualquier cuerpo.

El orden importa: primero el tronco y la cabeza como si estuviera parado (`m.dobla`, `m.cabeza`: los ejes son los suyos), después `posa` lo lleva entero a donde está (la cadera, los pies, y el piso, que no se atraviesa), y al final las manos (`mano_en`).
Las curvas pasan por las claves sin pasarse y sin frenar en cada una (`por`). Una clave con 'g' llega con todo y se corta: un golpe contra el piso. Lugares en metros de la figura de 1,83, mira a +Z y su izquierda es +X."""
import numpy as np
from gente_gestos import *
from gente import cu, u_, qmat, qmul, qinv, qrot, qeje, qnor
PASO = (.04, .16, .12)                                                                                 # lo que se alza un pie al dar un paso: de base, por metro y como mucho
def por(t, tk, A, golpe=()):
    """A: claves x cuadros x d. `golpe`: las claves que se cortan (llega acelerando, sale de cero)."""
    tk, A = np.asarray(tk, float), np.asarray(A, float); K = len(tk)
    if K == 1: return A[0].copy()
    h = np.diff(tk)[:, None, None]; d = np.diff(A, axis=0) / h; m = np.zeros_like(A)
    if K > 2: a, b = d[:-1], d[1:]; w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]; ok = a * b > 0; m[1:-1] = np.where(ok, (w1 + w2) / (w1 / np.where(ok, a, 1) + w2 / np.where(ok, b, 1)), 0)
    sale, llega = m.copy(), m
    for g in golpe:
        sale[g] = 0
        if g: llega[g] = 2 * d[g - 1]
    i = np.clip(np.searchsorted(tk, t, 'right') - 1, 0, K - 2); f = np.arange(len(t)); H = (tk[i + 1] - tk[i])[:, None]; u = np.clip((t - tk[i])[:, None] / H, 0, 1)
    return (2 * u ** 3 - 3 * u ** 2 + 1) * A[i, f] + (u ** 3 - 2 * u ** 2 + u) * H * sale[i, f] + (3 * u ** 2 - 2 * u ** 3) * A[i + 1, f] + (u ** 3 - u ** 2) * H * llega[i + 1, f]
def _g(K): return [i for i, k in enumerate(K) if isinstance(k[-1], str) and k[-1] == 'g']
def pista(t, *K):
    """Un valor (o varios) que pasa por [(segundo, valor[, 'g'])]."""
    A = np.stack([np.broadcast_to(np.atleast_1d(np.asarray(k[1], float)), (len(t), np.size(k[1]))) for k in K]); o = por(t, [k[0] for k in K], A, _g(K)); return o[:, 0] if np.ndim(K[0][1]) == 0 else o
def _signo(Q):
    for i in range(1, len(Q)): Q[i] = np.where((Q[i] * Q[i - 1]).sum(-1, keepdims=True) < 0, -Q[i], Q[i])
    return Q
def euler(g, a=0.0, r=0.0):
    """Cómo está girado un cuerpo: `g` a su izquierda, `a` hacia adelante (90 boca abajo, -90 boca arriba), `r` de costado (90 sobre su derecha, -90 sobre su izquierda)."""
    g, a, r = (np.radians(float(x)) for x in (g, a, r)); return qmul(qeje(Y_, g), qmul(qeje(X_, a), qeje(Z_, r)))
def giros(t, *K): A = _signo(np.stack([np.broadcast_to(np.asarray(k[1], float), (len(t), 4)).copy() for k in K])); return qnor(por(t, [k[0] for k in K], A, _g(K)))
def patas(m, pies):
    """Los pies. pies: {lado: [clave, ...]}, cada clave de una de tres maneras:
      (segundo, x, z, hacia dónde mira[, talón[, rodilla]])            plantado: `talón` lo levanta sobre la punta (negativo: la punta para arriba). Entre dos plantadas da un paso con su arco
      (segundo, 'w', (x, y, z), (g, a, r)[, rodilla])                  el tobillo en ese lugar del mundo, girado como diría `euler`: los que están acostados o en el aire
      (segundo, 'p', (x, y, z), (g, a, r)[, rodilla])                  lo mismo, pegado a la cadera (de pie): las piernas que van con el cuerpo
    `rodilla`: hacia dónde va. Al final de cualquiera, 'g': llega de golpe."""
    e, Q0 = m.p.e, m.p.base.mundo()[1]; H, la = .104 * e, .150 * e; T, Q = m.mundo(); un = lambda v: np.broadcast_to(np.asarray(v, float), (m.n, len(v)))
    for l, K in pies.items():
        sd = 1 if l == 'l' else -1; P, G, N, pl = [], [], [], []; q0 = Q0[m.p.base.i[f'foot_{l}']]; R = qmul(Q[:, 0], qinv(m.Q0[0]))
        for k in K:
            k = list(k[:-1] if k[-1] == 'g' else k); po = (.22 * sd, 0, 1)
            if k[1] in ('w', 'p'):
                po = k[4] if len(k) > 4 else po; g = qmul(euler(*k[3]), q0)
                if k[1] == 'w': P.append(un(n3(*k[2]) * e)); G.append(un(g)); N.append(un(po))
                else: P.append(T[:, 0] + qrot(R, m.p.w('pelvis', k[2]) - m.T0[0])); G.append(qmul(R, un(g))); N.append(qrot(R, un(po)))
                pl.append(None); continue
            _, x, z, g, ta, po = k + [0, po][len(k) - 4:]; a = np.radians(ta); fd = np.array([np.sin(np.radians(g)), 0, np.cos(np.radians(g))]); P.append(un(n3(x * e, 0, z * e) + (fd * (la - la * np.cos(a) + H * np.sin(a)) + Y_ * (la * np.sin(a) + H * np.cos(a)) if ta >= 0 else Y_ * (H * np.cos(a) + .05 * e * np.sin(-a))))); G.append(un(qmul(euler(g, ta), q0))); N.append(un(po)); pl.append((x, z))
        tk, go = [k[0] for k in K], _g(K); pa = por(m.t, tk, np.stack(P), go); arco = np.zeros(m.n)
        for A, B, a, b in zip(K, K[1:], pl, pl[1:]):
            if a and b and (d := np.hypot(b[0] - a[0], b[1] - a[1])) > .02: arco += np.sin(np.clip((m.t - A[0]) / (B[0] - A[0]), 0, 1) * np.pi) * min(PASO[2], PASO[0] + d * PASO[1]) * e
        Gf = qnor(por(m.t, tk, _signo(np.stack([g.copy() for g in G])), go)); b = m.p.base; d0 = (b.mundo()[0][b.i[f'ball_{l}']] - b.mundo()[0][b.i[f'foot_{l}']]) * n3(1, 0, 1) * e - Y_ * H; R1 = qmul(Gf, qinv(q0)); pa = pa + Y_ * arco[:, None]
        suela = np.min([qrot(R1, np.broadcast_to(v, (m.n, 3)))[:, 1] for v in (d0, d0 + Z_ * .06 * e, -Y_ * H - Z_ * .05 * e)], 0); pa[:, 1] += np.maximum(0, -(pa[:, 1] + suela))          # (ni la punta ni el talón entran en el piso)
        m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), pa, u_(por(m.t, tk, np.stack(N)))); m.orienta(f'foot_{l}', Gf)
    m.puestos = True; return m
BULTO = (('pelvis', (0, -.02, -.035), .105), ('pelvis', (.085, -.03, -.01), .085), ('pelvis', (-.085, -.03, -.01), .085), ('spine_02', (0, 0, 0), .105), ('spine_03', (0, .05, -.01), .120), ('upperarm_l', (.01, -.02, 0), .125), ('upperarm_r', (-.01, -.02, 0), .125), ('Head', (0, .085, .02), .115), ('Head', (0, .165, -.01), .085), ('calf_l', (0, 0, .01), .058), ('calf_r', (0, 0, .01), .058))      # lo que apoya en el piso: hueso, corrido (de pie) y cuánto abulta
def bajo(m, bulto=BULTO):
    """Lo más bajo del cuerpo, por cuadro (m), y qué es."""
    T, Q = m.mundo(); e = m.p.e; L = []
    for h, d, r in bulto: i = m.e.i[h]; L.append(T[:, i, 1] + qrot(qmul(Q[:, i], qinv(m.Q0[i])), np.broadcast_to(n3(*d) * e, (m.n, 3)))[:, 1] - r * e)
    L = np.array(L); return L.min(0), L.argmin(0)
def posa(m, lugar, giro, pies, piso=True, bulto=BULTO, veces=7):
    """Lleva el cuerpo a donde está: la cadera por `lugar` [(segundo, (x, alto, z)[, 'g'])], girado por `giro` [(segundo, (g, a, r)[, 'g'])], los pies por `pies` (ver `patas`). Lo que quede debajo del piso lo empuja para arriba."""
    e = m.p.e; m.q[:, 0] = qmul(giros(m.t, *[(k[0], euler(*k[1]), *k[2:]) for k in giro]), m.q[:, 0]); m.r = m.r + pista(m.t, *[(k[0], np.asarray(k[1], float) * e, *k[2:]) for k in lugar]) - m.T0[0]; q0, r0, dy = m.q.copy(), m.r.copy(), np.zeros(m.n)
    for _ in range(veces if piso else 1):
        m.q, m.r = q0.copy(), r0 + dy[:, None] * Y_; patas(m, pies)
        if piso: dy += .9 * np.maximum(0, -bajo(m, bulto)[0])
    if piso: dy = np.maximum(dy, np.convolve(np.pad(dy, 1, 'edge'), [.25, .5, .25], 'valid')); m.q, m.r = q0.copy(), r0 + dy[:, None] * Y_; patas(m, pies)
    return m
DE = dict(p='pelvis', c='spine_03', H='Head', l='hand_l', r='hand_r')
def mano_en(m, l, K, w=1.0, pulgar=None):
    """Una mano por sus claves, cada una atada a lo que toque. K: [(segundo, con qué viaja ('m' el mundo, 'p' la cadera, 'c' el pecho, 'H' la cabeza), lugar, a, b, codo, cierra[, 'g'])]. `cierra` hasta 1. Un lugar en un `np.array` ya viene en la medida de la persona. Abierta: lugar de la muñeca, `a` hacia dónde los dedos, `b` hacia dónde el pulgar.
    Con algo en el puño, `a` es ('puño', hacia dónde asoma por el lado del pulgar) y `b` hacia dónde los nudillos: el lugar es el del mango."""
    sd = 1 if l == 'l' else -1; T, Q = m.mundo(); P, G, C_, D = [], [], [], []; un = lambda v, n=3: np.broadcast_to(np.asarray(v, float), (m.n, n))
    for k in K:
        _, con, q, a, b, co, ci = k[:7]; pu = isinstance(a[0], str); v = a[1] if pu else a; g = np.asarray(empuna(n3(*v), n3(*b), 8.0 if l == 'l' else 16.0) if pu else punto_mano(v, b), float)
        if con == 'm': P0, g, co = un(n3(*q) * m.p.e), un(g, 4), un(co)
        else: h = DE[con]; i = m.e.i[h]; R = qmul(Q[:, i], qinv(m.Q0[i])); P0 = T[:, i] + qrot(R, (q if isinstance(q, np.ndarray) else m.p.w(h, tuple(q))) - m.T0[i]); g = qmul(R, un(g, 4)); co = qrot(R, un(co))
        if pu: P0 = P0 - np.einsum('fij,j->fi', qmat(g) * n3(sd, 1, 1), PALMA * m.p.km * m.p.e)
        P.append(P0); G.append(g.copy()); C_.append(co); D.append(un([ci], 1))
    tk, go = [k[0] for k in K], _g(K); c = por(m.t, tk, np.stack(D))[:, 0] * w; g = qnor(por(m.t, tk, _signo(np.stack(G)), go)); P = por(m.t, tk, np.stack(P), go); P[:, 1] += np.maximum(0, .026 * m.p.e - P[:, 1] - np.minimum(0, qrot(g, Y_)[:, 1] * .18 * (1 - .55 * np.clip(c, 0, 1))))      # (ni los dedos en el piso)
    m.mano(l, P, u_(por(m.t, tk, np.stack(C_))), w); m.orienta(f'hand_{l}', g, w); m.dedos(l, c, c * .85 if pulgar is None else pulgar); return m
def rueda(m, hueso, K, radio=.022, eje=Y_):
    """Algo que se le fue de la mano y rueda: K = [(segundo, (x, y, z)[, 'g'])] en el mundo; antes de la primera sigue en la mano. Gira lo que avanza y queda acostado (`eje`: su largo)."""
    e = m.p.e; T, Q = m.mundo(); i = m.e.i[hueso]; k = int(round(K[0][0] * m.fps)); P = pista(m.t, (K[0][0], T[k, i] / e), *K[1:]) * e; d = np.diff(P[:, [0, 2]], axis=0, prepend=P[:1, [0, 2]]); an = np.cumsum(np.hypot(*d.T)) / (radio * e); f_ = K[-1][1][0] - K[1][1][0], K[-1][1][2] - K[1][1][2]; la = u_(n3(f_[1], 0, -f_[0])); q1 = qmul(qeje(np.broadcast_to(la, (m.n, 3)), an), np.broadcast_to(cu.qentre(np.asarray(eje, float), la), (m.n, 4)))
    s = m.t >= K[0][0]; w = np.clip((m.t - K[0][0]) / max(1e-3, K[1][0] - K[0][0]), 0, 1); m.pon(hueso, np.where(s[:, None], P, T[:, i]), np.where(s[:, None], cu.qslerp(np.broadcast_to(Q[k, i], (m.n, 4)), q1, w), Q[:, i])); return m
