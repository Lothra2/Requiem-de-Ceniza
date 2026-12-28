"""Los pesados que andan en dos patas (28 dic 2026): Edrin y la gárgola. Un cuerpo por números, como `Zancudo` en comun_alimanas.py: el tronco se dobla, las manos y los pies llegan a donde se les pide y lo que llevan en la mano apunta a donde se quiere.
Una postura es un diccionario (lo que no se nombra va en 0). Metros y grados, en los ejes del cuerpo (x su izquierda, y arriba, z adelante):
  x y z  la cadera     guinada (+ a su izquierda) cabeceo (+ hacia adelante) alabeo (+ sube la izquierda)     lomo (+ se encorva) lado (+ a su izquierda) gira (+ el pecho a su izquierda)
  cab_p (+ baja la cara) cab_y cab_r, est (cuánto ignora la cabeza lo que hace el lomo), boca      hom_l hom_r (+ alza el hombro)
  ml_x ml_y ml_z   la muñeca izquierda respecto de su sitio, en los ejes del pecho; ml_w (0 a 1) y mlw_x mlw_y mlw_z: en el mundo; ml_c: cuánto gira el codo hacia afuera y arriba; ml_p ml_g ml_r: la mano sobre la muñeca
  mr_...   lo mismo con la derecha (con arma: el puño, no la muñeca). `refs`: de dónde se miden esas dos (los brazos se modelan abiertos y se cuentan desde colgando)
        ar_az ar_el  hacia dónde apunta lo que lleva (rumbo desde el frente, altura)      dos (0 a 1), sep: la izquierda agarra también, a esa distancia
  pl_x pl_y pl_z   el pie izquierdo respecto de su sitio, pl_t (+ el talón arriba, - la punta arriba), pl_g (+ hacia afuera), pl_o (la rodilla hacia afuera); pr_... el derecho
"""
import math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al
from comun_bestias import v3, uni, rx, ry, rz, gr
UP = v3(0, 1, 0); S = ma.suave
_G = dict(x=rx, y=ry, z=rz)
def gir(e, a):
    """Un giro de `a` radianes en un eje del mundo ('x', 'y', 'z') o en uno cualquiera (un vector)."""
    if isinstance(e, str): return _G[e](a)
    u = uni(np.asarray(e, float)); K = np.array([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K

class Andante:
    def __init__(s, E, rep=(.30, .35, .35), arma=None, puno=None, eje=None, largo=1.36, roce=.15, agarre=None, refs=None, sueltos=(), plomada=(), tras=(), pistas=(), escalas=(), quijada='quijada', cabeza='Head'):
        s.E = E; s.tr = [E[n] for n in ('spine_01', 'spine_02', 'spine_03')]; s.rep = rep; s.pel, s.cu, s.ca = E['pelvis'], E['neck_01'], E[cabeza]; s.qu = E[quijada] if quijada else None; s.arma = E[arma] if arma else None; s.puno, s.eje, s.largo, s.roce, s.agarre = puno, eje, largo, roce, agarre; s.refs = refs or {}; s.lejos, s.anota, s.anotaE = {}, [], []
        s.sueltos, s.tras = {}, {}; [s.sueltos.setdefault(E[n], []).append((q, e)) for n, q, e in sueltos]; [s.tras.setdefault(E[n], []).append((q, e)) for n, q, e in tras]; s.plomada = {E[n]: k for n, k in plomada}; s.pistas = [(E[n], q) for n, q in pistas]; s.escalas = [(E[n], q) for n, q in escalas]
        s.B = {l: s._miembro([f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}']) for l in 'lr'}; s.P = {l: s._miembro([f'thigh_{l}', f'calf_{l}', f'foot_{l}']) for l in 'lr'}
    def _miembro(s, n):
        E = s.E; i = [E[k] for k in n]; a, b, c = (E.a[k] for k in i); d1, d2 = uni(b - a), uni(c - b); no = uni(np.cross(d1, d2)); e = uni(c - a); q = b - a; po = uni(q - e * (q @ e)); return dict(i=i, a=a, b=b, c=c, l1=float(np.linalg.norm(b - a)), l2=float(np.linalg.norm(c - b)), M1=ma.marco(d1, no).T, M2=ma.marco(d2, no).T, po=po)
    def _dos(s, m, A, H, po, k):
        """Los dos huesos de un miembro que va de A a H doblando hacia `po`."""
        f = float(np.linalg.norm(H - A)); al_ = (m['l1'] + m['l2']) * .999
        if f > al_: s.lejos[k] = max(s.lejos.get(k, 0), f - al_)
        B, H2 = ma.codo(A, H, m['l1'], m['l2'], po); n = uni(np.cross(B - A, H2 - B)); return ma.marco(B - A, n) @ m['M1'], ma.marco(H2 - B, n) @ m['M2'], B, H2
    def posar(s, p):
        E, g, r = s.E, lambda k, d=0.0: float(p.get(k, d)), math.radians; n = len(E); R, O = [None] * n, [None] * n; I = np.eye(3); raiz = v3(g('x'), g('y'), g('z')); su = {E[k]: q for k, q in (p.get('_sueltas') or {}).items()}
        ex = {i: v3(g(q + '_x'), g(q + '_y'), g(q + '_z')) for i, q in s.pistas}; mun = {i: v3(g(q + '_mx'), g(q + '_my'), g(q + '_mz')) for i, q in s.pistas if any(q + e in p for e in ('_mx', '_my', '_mz'))}; s.anotaE.append([(g(q + '_ex', 1), g(q + '_ey', 1), g(q + '_ez', 1)) for _, q in s.escalas])
        gu = ry(r(g('guinada'))); R[s.pel] = gu @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))); O[s.pel] = E.a[s.pel] + raiz; f = s.pel
        for i, w in zip(s.tr, s.rep): R[i] = R[f] @ ry(r(g('gira')) * w) @ rx(r(g('lomo')) * w) @ rz(-r(g('lado')) * w); O[i] = O[f] + R[f] @ (E.a[i] - E.a[f]); f = i
        pe = s.tr[-1]; Rp, Op = R[pe], O[pe]; es = g('est', .55); d = Rp @ v3(0, 0, 1); lla = ry(math.atan2(d[0], d[2])); Rc = ma.slerp(Rp, lla, es) @ ry(r(g('cab_y'))) @ rx(r(g('cab_p'))) @ rz(r(g('cab_r'))); R[s.cu] = ma.slerp(Rp, Rc, .5); O[s.cu] = Op + Rp @ (E.a[s.cu] - E.a[pe]); R[s.ca] = Rc; O[s.ca] = O[s.cu] + R[s.cu] @ (E.a[s.ca] - E.a[s.cu])
        # las manos
        F = D = None
        for l in 'rl':
            sg = 1 if l == 'l' else -1; m = s.B[l]; q = 'm' + l; ic = E[f'clavicle_{l}']; R[ic] = Rp @ rz(sg * r(g('hom_' + l))); O[ic] = Op + Rp @ (E.a[ic] - E.a[pe]); A = O[ic] + R[ic] @ (m['a'] - E.a[ic]); con = l == 'r' and s.arma is not None; ref = s.refs[l] if l in s.refs else s.puno if con else m['c']; me = Op + Rp @ (ref - E.a[pe] + v3(g(q + '_x'), g(q + '_y'), g(q + '_z'))); w = g(q + '_w')
            if w > 0: me = me + (v3(g(q + 'w_x'), g(q + 'w_y'), g(q + 'w_z')) - me) * w
            extra = ry(sg * r(g(q + '_g'))) @ rx(r(g(q + '_p'))) @ rz(sg * r(g(q + '_r'))); Rh = Rp; dos = g('dos') if l == 'l' and F is not None else 0.0; me0 = me
            for _ in range(4 if con or dos > 0 else 1):
                if dos > 0: me = me0 + (F + D * g('sep', .40) - Rh @ (s.agarre - m['c']) - me0) * dos
                H = me - Rh @ (s.puno - m['c']) if con else me; e = uni(H - A); po = Rp @ m['po']; po = uni(po - e * (po @ e)); an = -sg * r(g(q + '_c')); po = po * math.cos(an) + np.cross(e, po) * math.sin(an); R1, R2, B, H2 = s._dos(m, A, H, po, q); Rh = R2 @ extra
                if con:
                    az, el = r(g('ar_az')), r(g('ar_el', -24)); y0 = (H2 + Rh @ (s.puno - m['c']))[1]; el = max(el, -math.asin(min(1, max(0.0, y0 - s.roce) / s.largo))) if not p.get('_atraviesa') else el; D = gu @ v3(math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)); Rh = al.gira_a(Rh @ s.eje, D) @ Rh
                elif dos > 0: k = Rh @ v3(0, 0, 1); Rh = ma.slerp(Rh, al.gira_a(k, D if k @ D > 0 else -D) @ Rh, dos)
            i1, i2, i3 = m['i']; R[i1], R[i2], R[i3] = R1, R2, Rh; O[i1], O[i2], O[i3] = A, B, H2
            if con: F = H2 + Rh @ (s.puno - m['c'])
        # las piernas
        for l in 'lr':
            sg = 1 if l == 'l' else -1; m = s.P[l]; q = 'p' + l; ib = E[f'ball_{l}']; t = r(g(q + '_t')); Rf = ry(sg * r(g(q + '_g'))) @ rx(t); suela = E.a[ib] if t >= 0 else v3(m['c'][0], 0, m['c'][2] - .09); c0 = v3(m['c'][0], 0, m['c'][2]); base = c0 + ry(sg * r(g(q + '_g'))) @ (suela - c0); H = base + v3(g(q + '_x'), g(q + '_y'), g(q + '_z')) + Rf @ (m['c'] - suela); A = O[s.pel] + R[s.pel] @ (m['a'] - E.a[s.pel]); e = uni(H - A); fr = ma.slerp(R[s.pel], gu, .5) @ ry(sg * r(g(q + '_o') + 14)) @ v3(0, 0, 1); po = fr - e * (fr @ e); R1, R2, B, H2 = s._dos(m, A, H, uni(po), q)
            i1, i2, i3 = m['i']; R[i1], R[i2], R[i3] = R1, R2, Rf; O[i1], O[i2], O[i3] = A, B, H2; R[ib] = Rf @ rx(-t if t > 0 else 0.0); O[ib] = H2 + Rf @ (E.a[ib] - E.a[i3])
        for i in range(n):
            f = E.p[i]
            if i in su: X, Gi, w = su[i]; O0 = O[f] + R[f] @ (E.a[i] - E.a[f]); O[i] = O0 + (v3(X) - O0) * w; R[i] = ma.slerp(R[f], Gi, w); ex[i] = R[f].T @ (O[i] - O[f]) - (E.a[i] - E.a[f]); continue
            if R[i] is not None: continue
            if i in mun: ex[i] = ex[i] + R[f].T @ mun[i]
            O[i] = O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0)); Q = R[f]
            if i == s.qu: Q = Q @ rx(r(max(0.0, g('boca'))))
            for k, e in s.sueltos.get(i, ()): Q = Q @ gir(e, r(g(k)))
            if i in s.plomada: d = Q @ v3(0, 0, 1); Q = ma.slerp(Q, ry(math.atan2(d[0], d[2])) if abs(d[1]) < .97 else I, s.plomada[i])
            for k, e in s.tras.get(i, ()): Q = Q @ gir(e, r(g(k)))
            R[i] = Q
        s.O, s.R = O, R; s.anota.append([ex[i] for i, _ in s.pistas]); return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
    def mundo(s, p): s.anota, s.anotaE = [], []; s.posar(p); return np.array(s.O), np.array(s.R)

class Paso:
    """Un andar de dos patas que cierra (la izquierda pisa en 0). ancho: cuánto se abren los pies; talon: cuánto levanta el talón al despegar; punta: cuánto llega con la punta arriba."""
    def __init__(s, dur, largo, apoyo, alto, cuerpo, ancho=0.0, talon=34, punta=14, gira=8, rodilla=8, desde=0.0): s.dur, s.largo, s.apoyo, s.alto, s.cuerpo, s.ancho, s.talon, s.punta, s.gira, s.rodilla, s.desde = dur, largo, apoyo, alto, cuerpo, ancho, talon, punta, gira, rodilla, desde; s.fases = dict(l=0.0, r=.5)
    def __call__(s, f):
        f = (f + s.desde) % 1; p = dict(s.cuerpo(f))
        for l, f0 in s.fases.items():
            sg = 1 if l == 'l' else -1; z, y, u = ma.pisada(f - f0, s.apoyo, s.largo * s.apoyo, s.alto, .45, .42, .40); q = ((f - f0) % 1) / s.apoyo; k = 'p' + l
            t = -s.punta * (1 - S(0, .16, q)) + s.talon * S(.62, 1.0, q) if u < 0 else s.talon * (1 - S(.05, .55, u)) * (1 + .25 * math.sin(math.pi * min(1, u / .4))) - s.punta * S(.62, .96, u)
            p[k + '_z'] = p.get(k + '_z', 0) + z; p[k + '_y'] = p.get(k + '_y', 0) + y; p[k + '_x'] = p.get(k + '_x', 0) + sg * s.ancho; p[k + '_t'] = t; p[k + '_g'] = s.gira; p[k + '_o'] = s.rodilla
        return p
    def pisadas(s, dur): return {f'pie_{l}': ((f - s.desde) % 1) * dur for l, f in s.fases.items()}
def patina(B, clip, M, E):
    """Cuánto resbala cada pie apoyado (milímetros por cuadro) contra el piso que corre."""
    n = len(clip['q']) - 1; v = M.largo / n; o = {}
    for l, f0 in M.fases.items():
        j = E[f'ball_{l}']; X = []
        for i in range(n + 1): O, R = al.pose(E, clip, i); X.append(O[j] + R[j] @ (v3(E.a[j][0], 0, E.a[j][2]) - E.a[j]))
        m = 0
        for i in range(n):
            a, b = (i / n - f0 + M.desde) % 1, ((i + 1) / n - f0 + M.desde) % 1
            if .16 * M.apoyo < a < M.apoyo and .16 * M.apoyo < b < M.apoyo and b > a: d = X[i + 1] - X[i] + [0, 0, v]; m = max(m, float(np.linalg.norm(d)))
        o[l] = round(m * 1000, 1)
    return o
def vivo(B, n, dur, f, bucle=False, fps=24, colgados=(), masas=(), peso=None, **k):
    """Hornea en dos vueltas: primero mira por dónde pasa cada cosa que pesa y después la mece. colgados: [(hueso, nombre, hz, freno, tope)] pone nombre_p y nombre_r (grados: lo que cuelga y se balancea); masas: [(hueso, nombre, hz, freno, cuánto)] pone nombre_p, nombre_r y nombre_b (lo que se bambolea: la panza, la cabeza de una oveja)."""
    E = B.E; m = max(2, int(round(dur * fps)) + 1); du = (m - 1) / fps; T = np.arange(m) / fps; P = [dict(f((i / (m - 1)) % 1.0 if bucle else T[i])) for i in range(m)]
    if peso: ma.con_peso(P, 1 / fps, peso, bucle)
    M_ = [B.mundo(p)[0] for p in P]; av = np.arange(m)[:, None] * (np.array([0, 0, k['zancada']]) / (m - 1)) if k.get('zancada') else 0
    for h, q, hz, fr, tope in colgados:
        s = al.pendulo(np.array([o_[E[h]] for o_ in M_]) + av, 1 / fps, hz, fr, bucle, tope)
        for p, a in zip(P, s): w = 1 - p.get('_quieta', 0.0); p[q + '_p'] = p.get(q + '_p', 0) - math.degrees(math.atan(a[1])) * w; p[q + '_r'] = p.get(q + '_r', 0) + math.degrees(math.atan(a[0])) * w
    for h, q, hz, fr, cu in masas:
        X = np.array([o_[E[h]] for o_ in M_]) + av; s = al.pendulo(X, 1 / fps, hz, fr, bucle, .5); y = X[:, 1] - X[:, 1].mean(); b = ma.resorte(np.concatenate([np.tile(y[:-1], 3), y[:1]]), 1 / fps, hz, fr)[2 * (m - 1):] - y if bucle else ma.resorte(y, 1 / fps, hz, fr) - y
        for p, a, c in zip(P, s, b): w = 1 - p.get('_quieta', 0.0); p[q + '_p'] = p.get(q + '_p', 0) + math.degrees(cu * a[1]) * w - math.degrees(cu * 1.6 * c) * w; p[q + '_r'] = p.get(q + '_r', 0) - math.degrees(cu * a[0]) * w
    return al.hornear(B, n, du, (lambda q: P[int(round(q * (m - 1))) % (m - 1)]) if bucle else (lambda t: P[min(m - 1, int(round(t * fps)))]), bucle, fps, **k)
def tirado(B, n, V, p0, p1, dt, dur, t0, v, w, fps=24, bolas=(), frac=.6, **k):
    """La caída de una pieza que se suelta: V sus puntos en reposo, p0 y p1 las posturas en t0 y un ratito antes (de ahí sale con qué velocidad la llevaba). Devuelve f(t) -> (dónde, giro, 1)."""
    E = B.E; i = E[n]; O, R = B.mundo(p0); O1, _ = B.mundo(p1); O, R = O[i], R[i]; c = V.mean(0) - E.a[i]; Xc, Rc = al.piso_plano(V - V.mean(0), dur, O + R @ c, R, v3(v) + (O - O1[i]) / dt * frac, w, fps, bolas=bolas, **k); X = np.stack([x - r @ c for x, r in zip(Xc, Rc)])
    def en(t): u = min(max(0.0, (t - t0) * fps), len(X) - 1.0); a = int(u); b = min(a + 1, len(X) - 1); return X[a] * (1 - u + a) + X[b] * (u - a), ma.slerp(Rc[a], Rc[b], u - a), 1.0
    return en
