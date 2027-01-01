"""La cara viva para la gente que se esculpió antes de tenerla (el Refugio): párpados y quijada que se mueven en todos sus clips, y la mugre de antes encima de la cara nueva (al2_cara.py).

    G.taller(armar, V.con_vida(clips), FICHA)        cada clip parpadea, y los de hablar abren la boca a golpes de sílaba
    A2.cara(p, PIEL, ..., extra=V.ensucia(tizne=.5))  lo que sabía ponerle gente_cara.pinta_piel: ceniza, tizne y quemaduras"""
import numpy as np
from comun_cuerpos import qnor, sm, mez, rn
from clips_ual import qmul, qeje, X_, onda
from gente_cara import CENIZA
c3 = lambda *a: np.array(a, float)
def _vida(K, p, callan, abre):
    i = p.esq.i; B, J = [i.get(f'parpado_{l}') for l in 'lr'], i.get('quijada')
    for nc, c in enumerate(K):
        n, D = len(c['q']), float(c['dur']); t = np.arange(n) * D / (n if c.get('bucle') else max(1, n - 1)); r = np.random.default_rng(len(c['n']) * 7 + nc * 31 + n); b = np.zeros(n); x = .5 + r.random() * .9
        while x < D - .25: b = np.maximum(b, onda(t, (x - .075, 0), (x, 1), (x + .035, 1), (x + .15, 0))); x += 3.1 * r.uniform(.55, 1.45)
        q = np.array(c['q'], float)
        for k in B:
            if k is not None: q[:, k] = qnor(qmul(q[:, k], qeje(X_, 37 * b)))
        if J is not None and c['n'].startswith('hablar') and p.id not in callan:
            s = np.zeros(n); T0 = 0.0
            while T0 < D - .12:
                l, a = r.uniform(.13, .24), r.uniform(.35, 1.0)
                if r.random() < .16: l += r.uniform(.18, .42); a = 0.0
                s = np.maximum(s, a * onda(t, (T0, 0), (T0 + l * .45, 1), (T0 + l, .12), (T0 + l + .05, 0))); T0 += l
            q[:, J] = qnor(qmul(q[:, J], qeje(X_, abre * s)))
        c['q'] = q
    return K
def con_vida(clips, callan=('tomas',), abre=10.0): return lambda p, solo=None: _vida(clips(p, solo), p, callan, abre)
def ensucia(tizne=0.0, ceniza=0.0, quema=(), s0=110, antes=None):
    def f(K, q, tg, N):
        x, y, z = q.T; n1, n2, n3 = rn(q, 26, s0, 3), rn(q, 70, s0 + 1, 2), rn(q, 11, s0 + 2, 3); lib = (tg != 3)
        if antes is not None: K = antes(K, q, tg, N)
        if tizne: K = mez(K, c3(.120, .105, .100), np.clip(tizne * (.85 * sm(.12, .55, n3 + .35 * n1) * sm(-.02, .04, z) + .35 * sm(.0, .5, n1)), 0, .85) * lib)
        for (cx, cy, cz), r_, m_ in quema: K = mez(K, K * [1.05, .74, .66], m_ * sm(1.15, .75, np.linalg.norm((q - np.array([cx, cy, cz])) / r_, axis=1) + .25 * n1))
        if ceniza: K = mez(K, CENIZA, np.clip(ceniza * np.clip(.75 * sm(.10, .60, n1 + .35 * n2 + .20 * N[:, 1]) + .30 * sm(.02, .07, y) * sm(-.1, .5, n2), 0, 1) * lib, 0, 1) * .55)
        return K
    return f
