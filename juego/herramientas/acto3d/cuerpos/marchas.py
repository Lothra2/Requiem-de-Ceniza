"""El andar de las bestias del acto 1 en 3D: posturas por números, patas que llegan a donde se les pide y marchas de cuadrúpedo de verdad.

Una postura es un diccionario de números (lo que no se nombra va en 0). Grados y metros, en los ejes del cuerpo (x izquierda, y arriba, z adelante):
  x, y, z          corrimiento del tronco            cabeceo (+ la nariz baja), guinada (+ a su izquierda), alabeo (+ sube la izquierda)
  arco             el lomo que se arquea (+) o se hunde (-)      lado   el lomo que se curva a su izquierda      tuerce  el pecho contra la grupa
  cuello (+ sube), cuello_y, cabeza_p (+ baja la nariz), cabeza_y, cabeza_r        estable  cuánto ignora la cabeza lo que hace el lomo (0 a 1)
  boca (grados que abre), lengua (0 adentro, 1 afuera), oreja (+ alzada, - echada atrás), oreja_l, oreja_r, belfos, cola (+ alza), cola_y, cola_r, aire (0 a 1: el pecho lleno)
  y por pata (dl, dr, tl, tr): dl_x, dl_y, dl_z (la punta del pie respecto de su sitio), dl_t (los dedos: + el talón arriba), dl_c (la caña echada adelante), dl_e (la paletilla adelante),
  dl_p y dl_o (hacia dónde dobla el codo o la rodilla), dl_l y dl_lw (la caña puesta a mano y cuánto manda), dl_g (el pie hacia afuera), dl_s (0 el pie llega a su sitio, 1 la pata va suelta) y suelta: dl_a, dl_b, dl_g, dl_d (muslo, pierna, caña y cuánto se abre)
"""
import math, numpy as np
import comun_bestias as cb
from comun_bestias import v3, uni, rx, ry, rz, gr, sua

# ------------------------------------------------------------------ curvas
def suave(a, b, x): t = min(1.0, max(0.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def onda(f, fase=0.0, n=1): return math.cos(2 * math.pi * n * (f - fase))
def vuelta(claves):
    """Curva que cierra: [(fase, valor)...] de 0 a 1. Devuelve f(fase)."""
    from scipy.interpolate import CubicSpline
    k = sorted((a % 1, b) for a, b in claves); x = np.array([a for a, _ in k] + [k[0][0] + 1]); y = np.array([b for _, b in k] + [k[0][1]]); s = CubicSpline(x, y, bc_type='periodic'); return lambda f: float(s((f - x[0]) % 1 + x[0]))
def lerp(a, b, t): return a + (b - a) * t
def slerp(A, B, t):
    """De un giro a otro (matrices)."""
    if t <= 0: return A
    if t >= 1: return B
    a, b = cb.q_de(A), cb.q_de(B); d = float(a @ b)
    if d < 0: b, d = -b, -d
    if d > .9995: q = a + (b - a) * t; return cb.m_de(q / np.linalg.norm(q))
    w = math.acos(min(1, d)); return cb.m_de((math.sin((1 - t) * w) * a + math.sin(t * w) * b) / math.sin(w))
def marco(a, n):
    """Ejes (columnas) con el primero a lo largo de `a` y el segundo lo más cerca de `n`."""
    x = uni(a); y = uni(n - x * (n @ x)); return np.stack([x, y, np.cross(x, y)], 1)
def codo(A, C, l1, l2, polo):
    """Dónde queda la coyuntura del medio de dos huesos que van de A a C doblando hacia `polo`."""
    d = C - A; D = np.linalg.norm(d); e = d / (D + 1e-12); D = min(max(D, abs(l1 - l2) + 1e-4), (l1 + l2) * .9995); c = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); h = polo - e * (polo @ e); return A + e * l1 * c + uni(h) * l1 * math.sqrt(max(0, 1 - c * c)), A + e * D

class Pata:
    """Cinco piezas: la raíz (paletilla, o nada atrás), los dos huesos largos, la caña y los dedos."""
    def __init__(s, E, k, huesos, delantera, punta):
        s.k, s.del_, s.h = k, delantera, [E[n] for n in huesos]; a = [E.a[i] for i in s.h]
        if delantera: s.esc, s.a, s.b, s.c, s.d = a
        else: s.a, s.b, s.c, s.d = a; s.esc = None
        s.p = v3(punta); s.suelo = v3(s.p[0], 0, s.p[2]); s.l1, s.l2, s.l3 = np.linalg.norm(s.b - s.a), np.linalg.norm(s.c - s.b), np.linalg.norm(s.d - s.c); s.v1, s.v2 = s.b - s.a, s.c - s.b
        e = uni(s.c - s.a); q = s.b - s.a; s.polo = uni(q - e * (q @ e)); s.nor = uni(np.cross(s.v1, s.v2)); s.cana = s.c - s.d; s.dedo = s.d - s.suelo; s.alto = s.a[1]
        s.kr = math.acos(np.clip(uni(-s.v1) @ uni(s.v2), -1, 1)); s.hr = math.acos(np.clip(uni(-s.v2) @ uni(s.d - s.c), -1, 1))   # los ángulos de reposo de la rodilla y del corvejón
class Bicho:
    def __init__(s, E, patas, tronco, cuello, cabeza, quijada=None, cola=(), orejas=None, belfos=None, lengua=(), costillas=None, boca0=0.0, acople=1.0, flexion=None, paradas=False, sueltos=(), plomada=()):
        s.E, s.tr, s.cu, s.ca, s.qu, s.co, s.ore, s.bel, s.len, s.cos, s.boca0, s.acople = E, [E[n] for n in tronco], [E[n] for n in cuello], E[cabeza], None if quijada is None else E[quijada], [E[n] for n in cola], orejas, belfos, [E[n] for n in lengua], costillas, boca0, acople
        # sueltos: (hueso, número de la postura, eje 'x' 'y' 'z'); plomada: lo que cuelga derecho aunque el cuerpo se incline (pelo largo, trapos)
        s.paradas = paradas; s.sueltos = [(E[n], q, e) for n, q, e in sueltos]; s.plomada = [(E[n], k) for n, k in plomada]; s.P = {p.k: p for p in patas}; s.reparte = flexion or [1 / (len(s.tr) - 1)] * (len(s.tr) - 1); s.lejos = {}
    def posar(s, p):
        """Devuelve el corrimiento de la raíz y el giro local de cada hueso (B x 3 x 3)."""
        E, g = s.E, lambda k, d=0.0: float(p.get(k, d)); n = len(E); R = [None] * n; r = math.radians
        # --- el tronco: gira por su medio y se dobla por las cuatro vértebras
        Rb = ry(r(g('guinada'))) @ rx(r(g('cabeceo'))) @ rz(r(g('alabeo'))); ar, la, tu = r(g('arco')), r(g('lado')), r(g('tuerce')); R[s.tr[0]] = Rb @ ry(-la / 2) @ rx(-ar / 2) @ rz(-tu / 2)
        for i, w in zip(range(1, len(s.tr)), s.reparte): R[s.tr[i]] = R[s.tr[i - 1]] @ ry(la * w) @ rx(ar * w) @ rz(tu * w)
        O = [None] * n; O[s.tr[0]] = E.a[s.tr[0]].copy()
        for a, b in zip(s.tr[:-1], s.tr[1:]): O[b] = O[a] + R[a] @ (E.a[b] - E.a[a])
        me = (E.a[s.tr[0]] + E.a[s.tr[-1]]) / 2; raiz = me + v3(g('x'), g('y'), g('z')) - (O[s.tr[0]] + O[s.tr[-1]]) / 2
        for i in s.tr: O[i] = O[i] + raiz
        P0, P4 = s.tr[0], s.tr[-1]
        # --- cuello y cabeza: la cabeza se queda mirando aunque el lomo cabecee
        es = g('estable', .75); cy, cz = r(g('cuello_y')), r(g('cuello')); I = np.eye(3); m = len(s.cu)
        for j, i in enumerate(s.cu): f = (j + 1) / m; R[i] = slerp(R[P4], I, es * .75 * f) @ ry(cy * f * .8) @ rx(-cz * f) @ rz(r(g('cuello_r')) * f)
        R[s.ca] = slerp(R[P4], I, es) @ ry(cy + r(g('cabeza_y'))) @ rx(r(g('cabeza_p'))) @ rz(r(g('cabeza_r')))
        if s.qu is not None: R[s.qu] = R[s.ca] @ ry(r(g('boca_y'))) @ rx(r(max(0, g('boca')) - s.boca0))
        if s.len:   # adentro va enrollada, afuera cuelga
            l = sua(0, 1, g('lengua')); q = R[s.qu] @ ry(r(g('lengua_y')) * .4) @ rx(r(lerp(-3, 1, l)))
            for j, i in enumerate(s.len):
                if j: q = q @ ry(r(g('lengua_y')) * .3) @ rx(r(lerp(-4, 5, l) if j < len(s.len) - 1 else lerp(-168, g('lengua_b'), l)))
                R[i] = q
        if s.ore and s.paradas:      # orejas paradas (lobo): + hacia adelante, - pegadas atrás; con peso propio la punta llega después
            for l, sg in (('l', 1), ('r', -1)):
                a = g('oreja') + g('oreja_' + l); ab, at = max(a, 0), max(-a, 0); v = g('oreja_v'); i, j = E[s.ore[l][0]], E[s.ore[l][1]]; R[i] = R[s.ca] @ ry(-sg * r(at * .55)) @ rx(r(ab * .40 - at * .95)) @ rz(-sg * r(at * .30 + v)); R[j] = R[i] @ rx(r(ab * .15 - at * .30 + g('oreja_x')))
        elif s.ore:
            for l, sg in (('l', 1), ('r', -1)):
                a = g('oreja') + g('oreja_' + l); ab, at = max(a, 0), max(-a, 0); v = g('oreja_v') ; i, j = E[s.ore[l][0]], E[s.ore[l][1]]
                R[i] = R[s.ca] @ rz(sg * r(ab * .55 + at * .42 + v * .5)) @ ry(-sg * r(at * .80)) @ rx(r(-at * .30)); R[j] = R[i] @ rz(sg * r(ab * .25 - at * .10 + v)) @ rx(r(g('oreja_x') - at * .15))
        if s.bel:
            for l, sg in (('l', 1), ('r', -1)): R[E[s.bel[l]]] = R[s.ca] @ rz(sg * r(g('belfos') + g('belfo_' + l))) @ rx(r(g('belfos_x')))
        if s.cos:
            for l, sg in (('l', 1), ('r', -1)): R[E[s.cos[l]]] = R[E.p[E[s.cos[l]]]] @ rz(sg * r(4.5 * g('aire')))
        q = R[P0] @ ry(r(0)); nc = len(s.co)
        for j, i in enumerate(s.co): f = 1 / nc; q = q @ ry(r(g('cola_y')) * f * (.6 + .8 * j / max(1, nc - 1))) @ rx(r(g('cola')) * f) @ rz(r(g('cola_r')) * f); R[i] = q
        # --- las patas
        for k, L in s.P.items(): s._pata(p, k, L, R, O, P0, P4)
        su_ = {i: (q, e) for i, q, e in s.sueltos}; pl = dict(s.plomada)
        for i in range(n):
            if R[i] is None: R[i] = R[E.p[i]] if E.p[i] >= 0 else np.eye(3)
            if i in su_: q, e = su_[i]; R[i] = R[i] @ dict(x=rx, y=ry, z=rz)[e](r(g(q)))
            if i in pl: f = R[i] @ np.array([0, 0, 1.0]); R[i] = slerp(R[i], ry(math.atan2(f[0], f[2])) if abs(f[1]) < .97 else np.eye(3), pl[i])
        return raiz, np.stack([R[i] if E.p[i] < 0 else R[E.p[i]].T @ R[i] for i in range(n)])
    def pon(s, p, hueso, y=None, z=None, x=None):
        """Corre el tronco para que ese hueso quede a esa altura (y en ese lugar): sentarse, echarse, agacharse."""
        raiz, Q = s.posar(p); O, _ = cb.armar(s.E, raiz, Q); o = O[s.E[hueso]]; p = dict(p)
        for k, v, i in (('x', x, 0), ('y', y, 1), ('z', z, 2)):
            if v is not None: p[k] = p.get(k, 0.0) + v - o[i]
        return p
    def _pata(s, p, k, L, R, O, P0, P4):
        E, g, r = s.E, lambda q, d=0.0: float(p.get(k + '_' + q, d)), math.radians; pa = P4 if L.del_ else P0; Rt = R[pa]; h = L.h; punta = L.suelo + v3(g('x'), g('y'), g('z')); th = r(g('t')); gy = ry(r(g('g')))   # g: el pie girado hacia afuera
        if L.del_:   # la paletilla acompaña a la pata: resbala sobre las costillas
            So = O[pa] + Rt @ (L.esc - E.a[pa]); S0 = O[pa] + Rt @ (L.a - E.a[pa]); an = math.atan2((punta - S0)[2], S0[1] - punta[1]) - math.atan2((L.suelo - L.a)[2], L.a[1]); es = -.42 * an * (1 - g('s')) - r(g('e')); Re = Rt @ rx(np.clip(es, -.62, .62)); A = So + Re @ (L.a - L.esc); R[h[0]] = Re; h = h[1:]
        else: A = O[pa] + Rt @ (L.a - E.a[pa])
        su = g('s'); alc = (L.l1 + L.l2) * .992
        sg = 1 if L.a[0] > 0 else -1; po = Rt @ (rx(r(g('p'))) @ L.polo + v3(sg * math.sin(r(g('o'))), 0, 0))      # hacia dónde dobla (p: grados que se gira, echado el codo va para abajo; o: hacia afuera)
        q_ = min(1.0, max(0.0, g('q')))      # q: dobla hacia un lado fijo del mundo (qx, qy, qz), esté como esté el cuerpo: los caídos
        po = uni(po * (1 - q_) + uni(v3(g('qx'), g('qy', .2), g('qz', 1))) * q_); fija = p.get(k + '_l')      # l: la caña puesta a mano (grados), cuánto manda en `lw`
        if su < 1:
            incl = math.atan2((A - punta)[2], max(.05, (A - punta)[1])) - math.atan2((L.a - L.suelo)[2], L.a[1])       # cuánto está echada la pata respecto de su reposo
            def arma(al, t): D = punta + gy @ rx(t) @ L.dedo; return D, D + gy @ rx(al) @ L.cana
            def lean(t):
                if L.del_: q = np.clip(.92 * incl, -.55, 1.0) + .55 * t + r(g('c')); return q if fija is None else lerp(q, r(float(fija)), g('lw', 1.0))
                # atrás: la rodilla y el corvejón se doblan juntos (así lo atan los tendones del perro)
                a, b = -1.45, 1.05
                def f(al): D, C = arma(al, t); B, C2 = codo(A, C, L.l1, L.l2, po); kn = math.acos(np.clip(uni(A - B) @ uni(C2 - B), -1, 1)); ho = math.acos(np.clip(uni(B - C2) @ uni(D - C2), -1, 1)); return (ho - L.hr) - s.acople * (kn - L.kr)
                fa, fb = f(a), f(b)
                if fa * fb > 0: q = .8 * incl
                else:
                    for _ in range(18):
                        m = (a + b) / 2; fm = f(m)
                        if fa * fm <= 0: b, fb = m, fm
                        else: a, fa = m, fm
                    q = (a + b) / 2
                q = q + r(g('c')); return q if fija is None else lerp(q, r(float(fija)), g('lw', 1.0))
            t = th; al = lean(t); D, C = arma(al, t)
            if np.linalg.norm(C - A) > alc and g('v') < .5:      # no llega: el talón se despega del piso
                lo, hi = t, t + 1.15
                for _ in range(12):
                    m = (lo + hi) / 2; al = lean(m); D, C = arma(al, m)
                    if np.linalg.norm(C - A) > alc: lo = m
                    else: hi = m
                t = hi; al = lean(t); D, C = arma(al, t)
            f = np.linalg.norm(C - A) / alc
            if f > 1: s.lejos[k] = max(s.lejos.get(k, 0), (f - 1) * alc)
            B, C2 = codo(A, C, L.l1, L.l2, po); nn = uni(np.cross(B - A, C2 - B)); M0 = marco(L.v1, L.nor); M1 = marco(L.v2, L.nor); q = [marco(B - A, nn) @ M0.T, marco(C2 - B, nn) @ M1.T, gy @ rx(al), gy @ rx(t)]
        if su > 0:   # suelta: ángulos respecto del tronco
            sg = 1 if L.a[0] > 0 else -1; U = Rt @ rz(sg * r(g('d'))) @ ry(sg * r(g('w'))); a = U @ rx(-r(g('a'))); b = a @ rx(-r(g('b'))); c = b @ rx(-r(g('gg'))); d = c @ rx(-r(g('dd'))); F = [a, b, c, d]; q = F if su >= 1 else [slerp(x, y, su) for x, y in zip(q, F)]
        for i, x in zip(h, q): R[i] = x

# ------------------------------------------------------------------ el paso de una pata
def pisada(f, apoyo, largo, alto, atras=.45, llega=.42, pico=.40):
    """Dónde está el pie en la fase f (0 = toca el piso): z de +largo/2 a -largo/2 por el piso y vuelta por el aire. Devuelve z, y y el avance del vuelo (o -1)."""
    f %= 1
    if f < apoyo: return largo * (.5 - f / apoyo), 0.0, -1.0
    u = (f - apoyo) / (1 - apoyo); v = largo / apoyo * (1 - apoyo); p0, p1, m0, m1 = -largo / 2, largo / 2, -v * atras, -v * llega; u2, u3 = u * u, u * u * u   # (sale y llega con la velocidad del piso: no hay tirón)
    z = (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * m1; y = alto * (suave(0, pico, u) if u < pico else 1 - suave(pico, 1, u) ** 1.0); return z, y, u
class Marcha:
    """Una marcha que cierra. fases: cuándo pisa cada pata; apoyo: cuánto del ciclo lo pasa en el piso; centro: dónde queda el medio de su paso respecto del sitio de reposo."""
    def __init__(s, dur, largo, fases, apoyo, alto, centro=None, junta=None, dobla=None, cuerpo=None, empuja=None, desde=0.0): s.dur, s.largo, s.fases, s.apoyo, s.alto, s.centro, s.junta, s.dobla, s.cuerpo, s.empuja, s.desde = dur, largo, fases, apoyo, alto, centro or {}, junta or {}, dobla or {}, cuerpo, empuja or {}, desde   # desde: la fase propia en que arranca el clip (para que al pasar de una marcha a otra los pies vayan más o menos en lo mismo)
    def pisadas(s, dur): return {'pie_' + k: ((f - s.desde) % 1) * dur for k, f in s.fases.items()}
    def __call__(s, f):
        f = (f + s.desde) % 1; p = dict(s.cuerpo(f)) if s.cuerpo else {}
        for k, f0 in s.fases.items():
            c = k[0]; ap = s.apoyo[c]; z, y, u = pisada(f - f0, ap, s.largo * ap, s.alto[c]); sg = 1 if k[1] == 'l' else -1; q = ((f - f0) % 1) / ap; pon = lambda n, v: p.__setitem__(k + '_' + n, p.get(k + '_' + n, 0) + v); pon('z', z + s.centro.get(c, 0)); pon('y', y); pon('x', -sg * s.junta.get(c, 0)); do = s.dobla.get(c, (70, 60)); em = s.empuja.get(c, (24, 16))
            if u < 0:   # apoyo: al final empuja con los dedos y el talón se levanta
                e = suave(.62, 1.0, q); pon('t', em[0] * e); pon('c', em[1] * e * .5)
            else:       # vuelo: la caña se recoge y vuelve a abrirse antes de pisar
                b = math.sin(math.pi * min(1, u / .86)) ** 1.15 if u < .86 else 0.0; pon('t', em[0] * (1 - suave(0, .55, u)) + do[1] * b - 13 * suave(.55, .85, u) * (1 - suave(.90, 1, u))); pon('c', em[1] * .5 * (1 - suave(0, .4, u)) + do[0] * b); p[k + '_v'] = 1.0 if u < .97 else 0.0
        return p

# ------------------------------------------------------------------ gestos de una vez, por claves
class Gesto:
    """[(segundo, {numero: valor})...]: cada número va por su cuenta entre sus claves, sin pasarse. pasos: [(pata, sale, llega, x, z, alto)] pasos sueltos (a dónde va a parar el pie, respecto de su sitio)."""
    def __init__(s, dur, claves, pasos=(), base=None, sigue=None, extra=None):
        from scipy.interpolate import PchipInterpolator as Pc
        s.dur, s.base, s.sigue, s.extra = dur, base or {}, sigue or {}, extra; q = {}
        for t, d in claves:
            for k, v in d.items(): q.setdefault(k, []).append((t, v))
        s.f = {}
        for k, L in q.items():
            L = sorted(L); b = s.base.get(k, 0.0)
            if L[0][0] > 1e-6: L = [(0.0, b)] + L
            if L[-1][0] < dur - 1e-6: L = L + [(dur, L[-1][1] if (k in ('_queda',)) else L[-1][1])]
            t = np.array([a for a, _ in L]); v = np.array([b_ for _, b_ in L], float); s.f[k] = (lambda x, v=v: float(v[0])) if len(t) < 2 else Pc(t, v)
        s.pasos = {}
        for (k, a, b, x, z, h) in sorted(pasos, key=lambda e: e[1]): s.pasos.setdefault(k, []).append((a, b, x, z, h))
    def __call__(s, t):
        p = dict(s.base)
        for k, f in s.f.items(): p[k] = float(f(min(max(t, 0), s.dur)))
        for k, L in s.pasos.items():
            x = p.get(k + '_x', 0.0); z = p.get(k + '_z', 0.0); y = p.get(k + '_y', 0.0); x0, z0 = s.base.get(k + '_x', 0.0), s.base.get(k + '_z', 0.0); th = c = 0.0; v = 0
            for (a, b, X, Z, h) in L:
                if t >= b: x0, z0 = X, Z
                elif t > a: u = (t - a) / (b - a); e = u * u * u * (u * (6 * u - 15) + 10); lz = Z - z0; x0, z0 = x0 + (X - x0) * e, z0 + (Z - z0) * e; y += h * math.sin(math.pi * u ** .85) ** 1.1; m = math.sin(math.pi * u); th = 34 * m * (1 - .5 * u); c = 30 * m; v = 1; break
                else: break
            p[k + '_x'], p[k + '_z'], p[k + '_y'] = x0, z0, y; p[k + '_t'] = p.get(k + '_t', 0) + th; p[k + '_c'] = p.get(k + '_c', 0) + c
            if v: p[k + '_v'] = 1.0
        return (s.extra(p, t) or p) if s.extra else p
def resorte(x, dt, hz, freno=.45, x0=None):
    """Una señal seguida por algo con peso: llega tarde, se pasa y se asienta."""
    w = 2 * math.pi * hz; y = np.empty(len(x)); a, v = (x[0] if x0 is None else x0), 0.0; n = 8
    for i, q in enumerate(x):
        y[i] = a; b = x[min(i + 1, len(x) - 1)]
        for j in range(n): o = q + (b - q) * (j + 1) / n; v += (w * w * (o - a) - 2 * freno * w * v) * dt / n; a += v * dt / n
    return y
def con_peso(P, dt, reglas, cierra=False):
    """Pasa por resorte los números de una lista de posturas. reglas: {numero: (hz, freno)}. `cierra`: el ciclo se da dos vueltas antes para que cierre."""
    for k, (hz, fr) in reglas.items():
        x = np.array([p.get(k, 0.0) for p in P])
        if cierra: m = len(x) - 1; y = resorte(np.concatenate([np.tile(x[:m], 3), x[:1]]), dt, hz, fr)[2 * m:]; y[-1] = y[0]
        else: y = resorte(x, dt, hz, fr)
        for p, v in zip(P, y): p[k] = float(v)
    return P

# ------------------------------------------------------------------ hornear
def hornear(B, nombre, dur, f, bucle=False, fps=30, ev=None, peso=None, zancada=None):
    """f(t o fase) da la postura. Devuelve el clip con la raíz y los cuaterniones por cuadro."""
    n = max(2, int(round(dur * fps)) + 1); dur = (n - 1) / fps; T = np.arange(n) / fps; P = [dict(f((i / (n - 1)) % 1.0 if bucle else T[i])) for i in range(n)]
    if peso: con_peso(P, 1 / fps, peso, bucle)
    B.lejos = {}; R, Q = zip(*[B.posar(p) for p in P]); q = cb.q_de(np.stack(Q))
    if B.lejos: print(f'    {nombre}: patas que no llegan', {k: f'{v * 1000:.0f} mm' for k, v in B.lejos.items()})
    return dict(n=nombre, dur=dur, fps=fps, bucle=bucle, ev=ev or {}, zancada=None if zancada is None else zancada * cb.METRO, raiz=np.stack(R), q=q, posturas=P)
def patinan(E, clip, puntas, apoyos, largo):
    """Cuánto resbala cada pie en el apoyo (milímetros por cuadro) respecto del piso que corre. puntas: {pata: (hueso, punto)}; apoyos: {pata: (fase, apoyo)}."""
    n = len(clip['q']) - 1; v = largo / n; o = {}
    X = {k: [] for k in puntas}
    for i in range(n + 1):
        O, R = cb.armar(E, clip['raiz'][i], cb.m_de(clip['q'][i]))
        for k, (h, p) in puntas.items(): j = E[h]; X[k].append(O[j] + R[j] @ (v3(p) - E.a[j]))
    for k, (f0, ap) in apoyos.items():
        P = np.array(X[k]); m = 0
        for i in range(n):
            a, b = (i / n - f0) % 1, ((i + 1) / n - f0) % 1
            if a < ap and b < ap and b > a: d = P[i + 1] - P[i] + [0, 0, v]; m = max(m, np.linalg.norm(d[[0, 2]]), abs(P[i][1]))
        o[k] = m * 1000
    return o

def hondura_piso(E, P, clip, cada=1, grupos=None):
    """Lo más bajo que llega la malla en cada cuadro (metros, 0 el piso) y con qué hueso: nada tiene que hundirse. (La tela no cuenta: el motor la apoya en el piso.)"""
    o = []; s = np.array([n.startswith(('tela', 'pelo')) for n in E.n])[P.H[np.arange(len(P.H)), P.W.argmax(1)]] | (P.parte >= 100)
    if grupos is not None: s |= ~np.isin(P.grupo.astype(int), [0] + list(grupos))
    k = np.where(~s)[0]; V0, N0, H0, W0 = P.V[k], P.N[k], P.H[k], P.W[k]
    for i in range(0, len(clip['q']), cada): O, R = cb.armar(E, clip['raiz'][i], cb.m_de(clip['q'][i])); V, _ = cb.deformar(E, V0, N0, H0, W0, O, R); j = V[:, 1].argmin(); o.append((float(V[j, 1]), E.n[H0[j, W0[j].argmax()]]))
    return o
