"""El Espíritu guardián de la cazadora (1 ene 2027): un ciervo viejo. De carne no tiene nada: lo que sale de acá es la forma (grupo 1, la piel que no se dibuja y donde `ciervo3d.ts` sostiene cada hoja) y lo único que le quedó de verdad
(grupo 0): las astas enormes y gastadas, con musgo, una punta quebrada y las venas que alumbran, los cascos, el hocico y los ojos. 1,72 m a la cruz, las astas a 2,9 m del piso y 1,75 de punta a punta: pesa como un árbol.
    $PY espiritu.py ver | clips [nombres] | exportar | comprobar
"""
import sys, math, numpy as np
import comun_bestias as cb, comun_alimanas as al, marchas as ma, sahrim_bestias as sb
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono
ID = 'espiritu'; ALTO = 2.3; PI2 = 2 * math.pi; esp = lambda q: v3(q) * [-1, 1, 1]
C = {k: hexa(v) for k, v in dict(piel='#4a3a26', asta='#b39c76', asta2='#6d5840', punta='#efe2bd', musgo='#5c6a2c', vena='#d2ff8a', casco='#1c1713', hueso='#b9a98a', hondo='#120d09', ojo='#d8ff7a').items()}
J = {k: np.array(v, float) for k, v in dict(pelvis=(0, 1.48, -.56), lomo_2=(0, 1.52, -.34), lomo_3=(0, 1.50, -.08), lomo_4=(0, 1.50, .18), lomo_5=(0, 1.44, .42), cuello_1=(0, 1.46, .60), cuello_2=(0, 1.64, .74), cuello_3=(0, 1.86, .86), cabeza=(0, 2.06, .94), quijada=(0, 2.00, 1.01), oreja=(.085, 2.14, .90), esc=(.085, 1.60, .36), hum=(.145, 1.25, .50), rad=(.150, 1.02, .30), man=(.135, .56, .36), ded=(.135, .15, .345), pun=(.135, .03, .41), fem=(.135, 1.42, -.60), tib=(.165, 1.06, -.42), met=(.140, .68, -.76), dtr=(.135, .15, -.70), ptr=(.135, .03, -.625)).items()}
COLA = [v3(0, 1.50, -.80), v3(0, 1.42, -.885), v3(0, 1.30, -.905)]
def esqueleto():
    E = cb.Esqueleto(); q = J; [E.pon(a, b, q[a]) for a, b in zip(('pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3', 'cabeza', 'quijada'), (None, 'pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3', 'cabeza'))]; E.fin[E['quijada']] = v3(0, 1.86, 1.27)
    [E.pon(f'cola_{i + 1}', 'pelvis' if i == 0 else f'cola_{i}', COLA[i], fin=COLA[i + 1]) for i in range(2)]
    for l, m in (('l', v3), ('r', esp)):
        E.pon('oreja_' + l, 'cabeza', m(q['oreja'])); [E.pon(n, p, m(q[a]), fin=m(q[b])) for n, p, a, b in ((f'pata_d{l}_1', 'lomo_5', 'esc', 'hum'), (f'pata_d{l}_2', f'pata_d{l}_1', 'hum', 'rad'), (f'pata_d{l}_3', f'pata_d{l}_2', 'rad', 'man'), (f'pata_d{l}_4', f'pata_d{l}_3', 'man', 'ded'), (f'dedos_d{l}', f'pata_d{l}_4', 'ded', 'pun'), (f'pata_t{l}_1', 'pelvis', 'fem', 'tib'), (f'pata_t{l}_2', f'pata_t{l}_1', 'tib', 'met'), (f'pata_t{l}_3', f'pata_t{l}_2', 'met', 'dtr'), (f'pata_t{l}_4', f'pata_t{l}_3', 'dtr', 'ptr'))]
    for l, m in (('l', v3), ('r', esp)): sb.cadena_de(E, 'cuelga_liquen' + l, 'cabeza', m((.47, 2.66, .78)), (0, -1, 0), .34, 2)
    return E.cerrar()
def cuerpo(b):
    b.perfil([(-.82, 1.52, 1.36, 1.44, .05, 2, 2), (-.74, 1.58, 1.18, 1.40, .150, 2, 2), (-.58, 1.62, 1.12, 1.38, .195, 2, 2), (-.34, 1.62, 1.12, 1.36, .195, 2, 2), (-.08, 1.62, 1.07, 1.34, .225, 2, 2), (.18, 1.66, 1.04, 1.34, .235, 2, 2), (.40, 1.66, 1.06, 1.32, .205, 2, 2), (.56, 1.58, 1.14, 1.34, .145, 2, 2), (.66, 1.48, 1.22, 1.34, .06, 2, 2)], k=.05); b.huevo((0, 1.64, .28), (.075, .085, .20), k=.08)
    b.tubo([(0, 1.42, .50), (0, 1.58, .68), (0, 1.80, .82), (0, 2.02, .91)], (.175, .150, .120, .092), k=.06); b.tubo([(0, 1.24, .56), (0, 1.34, .74), (0, 1.56, .90), (0, 1.82, .98)], (.085, .105, .095, .055), k=.06)      # (la melena del cuello, que le cuelga como a los viejos)
    b.huevo((.130, 1.30, .42), (.080, .22, .145), rz(gr(-4)), k=.06, par=True); b.hueso(J['hum'] + v3(-.01, .04, -.02), J['rad'], .088, .064, k=.05, par=True); b.hueso(J['rad'], J['man'] + v3(0, .05, 0), .060, .034, k=.035, par=True); b.huevo(J['man'], (.042, .060, .046), k=.02, par=True)
    b.huevo((.120, 1.30, -.56), (.090, .24, .180), k=.07, par=True); b.lonja(J['fem'], J['tib'], .135, .085, (1, 0, 0), .70, k=.06, par=True); b.hueso(J['tib'], J['met'] + v3(0, .05, .02), .074, .034, k=.04, par=True); b.huevo(J['met'] + v3(0, .01, -.01), (.038, .062, .048), k=.02, par=True)
    for a, c in (('man', 'ded'), ('met', 'dtr')): b.hueso(J[a], J[c], .033, .028, k=.02, par=True); b.huevo(J[c] + v3(0, 0, .005), (.036, .040, .040), k=.015, par=True)
    b.huevo((0, 2.06, .95), (.080, .082, .105), k=.035); b.hueso((0, 2.05, 1.00), (0, 1.915, 1.235), .068, .042, k=.035); b.huevo((.050, 2.00, 1.02), (.030, .045, .060), k=.025, par=True); b.hueso((0, 1.975, 1.02), (0, 1.865, 1.225), .040, .026, k=.02)
# ------------------------------------------------------------------ las astas: crecen de un tronco y se abren en candiles, cada lado distinto
def astas(s):
    """[(puntos, radios)] de un lado: el tronco que sale para atrás y se abre, y sus candiles. Al izquierdo le falta una punta."""
    T = [v3(.050, 2.125, .905), v3(.115, 2.245, .845), v3(.250, 2.400, .745), v3(.420, 2.560, .700), v3(.580, 2.740, .745), v3(.680, 2.930, .840), v3(.730, 3.110, .930)]; L = [(T, [.040, .037, .034, .031, .027, .021, .007])]; C_ = [((.100, 2.200, .865), (.150, 2.215, 1.050), (.215, 2.300, 1.205), (.235, 2.440, 1.285)), ((.190, 2.335, .790), (.285, 2.395, .965), (.375, 2.510, 1.080), (.395, 2.650, 1.130)), ((.400, 2.540, .705), (.545, 2.580, .850), (.655, 2.690, .945), (.690, 2.840, .985)), ((.560, 2.710, .735), (.700, 2.720, .660), (.820, 2.810, .600), (.875, 2.930, .590)), ((.640, 2.860, .800), (.600, 2.990, .730), (.560, 3.120, .690), (.545, 3.230, .680)), ((.690, 2.980, .860), (.790, 3.060, .910), (.860, 3.170, .990), (.885, 3.280, 1.050))]
    for k, c in enumerate(C_):
        P = [v3(q) for q in c]; r = [.027 - .0022 * k, .022 - .0016 * k, .0150, .0045]
        if s < 0 and k == 2: P, r = P[:3], [.024, .020, .0165]      # (la que se quebró en una pelea vieja)
        if s < 0: P = [q + v3(.02 * math.sin(k * 2.3), .05 * math.sin(k * 1.7 + 1), .03 * math.cos(k)) * (i > 0) * i / 3 for i, q in enumerate(P)]
        L.append((P, r))
    return [([q * [s, 1, 1] for q in P], r) for P, r in L]
def malla(h=.0135, puntos=2100):
    E = esqueleto(); L = []; b = Barro(); cuerpo(b); Vd, Nd, Td = b.cocer(h); V, N, T, D = cb.pareja(Vd, Nd, Td, puntos, None, dict(c=np.tile(cb.lineal(C['piel'][None]), (len(Vd), 1))))
    nom = ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3', 'cabeza', 'quijada', 'cola_1', 'cola_2'] + [f'pata_{c}{l}_{i}' for l in 'lr' for c in 'dt' for i in (1, 2, 3, 4)] + [f'dedos_d{l}' for l in 'lr']; seg = []
    for n in nom: i = E[n]; hijos = [k for k in range(len(E)) if E.p[k] == i and E.n[k] in nom]; f = E.fin[i] if E.fin[i] is not None else (E.a[hijos[0]] if hijos else E.a[i] + v3(0, 0, .1)); seg.append((E.a[i], f))
    W = np.zeros((len(V), len(nom)))
    for k, (n, (a, f)) in enumerate(zip(nom, seg)):
        ab = f - a; t = np.clip(((V - a) @ ab) / max(1e-9, ab @ ab), 0, 1); d = np.linalg.norm(V - (a + t[:, None] * ab), axis=1); w = 1 / np.maximum(d, .012) ** 5
        if n[:4] == 'pata' or n[:5] == 'dedos': l = n[6] if n[:4] == 'pata' else n[7]; w = w * np.where((V[:, 0] > 0) == (l == 'l'), 1, 0) * np.where(V[:, 1] > 1.40, .25, 1) * (1 if not n.endswith('_1') else .55)
        W[:, k] = w
    W /= W.sum(1, keepdims=True); H, Wt = cb.cuatro(W, np.array([E[n] for n in nom])); L.append(cb.Trozo(V, N, T, cb.srgb(D['c']), (.9, 0, .1, 0), H, Wt, parte=0, grupo=1, nombre='piel', T2=cb.liviana(V, N, T, 900)))
    def pega(V, N, T, c, m, hu, n, pa=1, T2=None): L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, *cb.pegado(len(V), E[hu]), parte=pa, grupo=0, nombre=n, T2=T[::2] if T2 is None else T2))
    for s, l in ((1, 'l'), (-1, 'r')):
        for k, (P, r) in enumerate(astas(s)):
            V, N, T, U, A = cb.cordon(P, r, 7 if k == 0 else 6, 17 if k == 0 else 9); q = ru(V, 30, 2, 4); ab_ = ru(V * [1, .35, 1], 60, 2, 9); V = V + N * (.0055 * (ab_ > .1) * (1 - U) + .003 * q)[:, None] * (1 - sua(.8, 1, U))[:, None]      # (las perlas y los surcos del asta vieja)
            c = capa(tono(len(V), C['asta']), C['asta2'], np.clip(.55 * sua(.55, 0, U) + .6 * q + .2, 0, 1)); c = capa(c, C['punta'], sua(.72, .97, U) * (0 if (s < 0 and k == 3) else 1)); mu = sua(.05, .45, N[:, 1] + .9 * ru(V, 9, 2, 12)) * sua(.85, .45, U); c = capa(c, C['musgo'], .85 * mu); ve = (np.abs(ru(V * [1, .5, 1], 15, 2, 21)) < .07) * sua(1.0, .6, U) * (1 - mu); c = capa(c, C['vena'], .9 * ve); pega(V, N, T, c, np.stack([.72 + .15 * mu, 0 * U, .05 + 0 * U, .035 + .22 * ve + .12 * sua(.7, 1, U)], 1), 'cabeza', 'asta')
        V, N, T, U, A = cb.cordon([v3(.040 * s, 2.095, .915), v3(.056 * s, 2.135, .900), v3(.066 * s, 2.160, .890)], [.050, .056, .040], 8); pega(V, N, T, capa(tono(len(V), C['asta2']), C['musgo'], .5 * (ru(V, 30, 2, 5) > 0)), (.85, 0, 0, 0), 'cabeza', 'roseta')
        for c_, hu in (('pun', f'dedos_d{l}'), ('ptr', f'pata_t{l}_4')):      # los cascos partidos
            o = J[c_] * [s, 0, 1]
            for e in (-1, 1): V, N, T, U, A = cb.cordon([o + v3(.020 * e, .100, -.060), o + v3(.022 * e, .052, -.020), o + v3(.017 * e, .016, .050), o + v3(.010 * e, .008, .078)], [.022, .030, .021, .004], 6); pega(V, N, T, capa(tono(len(V), C['casco']), C['asta2'], .6 * sua(.4, 0, U)), (.34, 0, 0, 0), hu, 'casco', 11)
        O = v3(.066 * s, 2.055, 1.010); F = uni(v3(s, .10, .35)); a_ = uni(np.cross((0, 1, 0), F)); u_ = np.cross(F, a_); V = [O + F * .016] + [O + (math.cos(q) * a_ + math.sin(q) * u_) * .0175 for q in np.arange(7) * PI2 / 7]; V = np.array(V); T = np.array([(0, 1 + k, 1 + (k + 1) % 7) for k in range(7)], np.int32); T = T if np.cross(V[1] - V[0], V[2] - V[0]) @ F > 0 else T[:, ::-1].copy(); pega(V, uni(V - O + F * .01), T, tono(len(V), C['ojo']), (.3, 0, .2, .9), 'cabeza', 'ojo', 1, T)
        for i in range(5):      # la barba de liquen que le cuelga de un candil
            o = v3((.44 + .022 * i) * s, 2.665 - .012 * i, .775 + .012 * (i % 3)); P = [o, o + v3(.004 * s, -.12, .01), o + v3(-.006 * s, -.24, -.004), o + v3(.004 * s, -.32 + .03 * (i % 2), .008)]; V, N, T, U, A = cb.cordon(P, [.007, .010, .007, .001], 3); Hh = np.zeros((len(V), 4), int); Ww = np.zeros((len(V), 4)); Hh[:, 0], Hh[:, 1] = E[f'cuelga_liquen{l}_1'], E[f'cuelga_liquen{l}_2']; Ww[:, 1] = sua(.35, .7, U); Ww[:, 0] = 1 - Ww[:, 1]; L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['musgo']), C['punta'], .35 * U), (.9, 0, .2, .03), Hh, Ww, parte=10, grupo=0, nombre='liquen', T2=T[:0]))
    V, N, T, U, A = cb.cordon([v3(0, 1.935, 1.215), v3(0, 1.915, 1.262), v3(0, 1.890, 1.275)], [.040, .036, .020], 7); pega(V, N, T, tono(len(V), C['hondo']), (.35, 0, 0, 0), 'cabeza', 'trufa')
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L if p.nombre != 'piel'], .010, .22)): pass
    return E, L
# ------------------------------------------------------------------ cómo se mueve: pesado y derecho, la cabeza siempre alta, hasta que la baja
def bicho(E):
    P = []
    for l, m in (('l', v3), ('r', esp)): P.append(ma.Pata(E, 'd' + l, [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)], False, m(J['ptr'])))
    return ma.Bicho(E, P, ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5'], ['cuello_1', 'cuello_2', 'cuello_3'], 'cabeza', 'quijada', ['cola_1', 'cola_2'], None, sueltos=[('oreja_l', 'ol', 'x'), ('oreja_r', 'or', 'x')], plomada=[(n, .8) for n in E.n if n.startswith('cuelga') and n.endswith('_1')])
o = ma.onda; S = sua; TIC = lambda t, a, w=.10: math.exp(-((t - a) / w) ** 2)
def quieto(f): t = 5 * f; q = PI2 * f; return dict(y=-.006 + .006 * math.sin(2 * q), cuello=3 + 2 * math.sin(q), cuello_y=10 * math.sin(q) + 6 * math.sin(2 * q), cabeza_p=2 * math.sin(q + 1), cabeza_y=6 * math.sin(q + .5), ol=-26 * TIC(t, 1.3) - 16 * TIC(t, 3.6), **{'or': -26 * TIC(t, 2.7)}, alabeo=.8 * math.sin(q), cola=8 * TIC(t, 2.2), estable=.75)
def anda(k=1.0): return lambda f: dict(x=.030 * k * o(f, .36), y=-.022 * k ** 1.6 + .014 * k * o(f, .12, 2), alabeo=-2.4 * k * o(f, .33), cabeceo=1.3 * k * o(f, .30, 2), guinada=1.1 * k * o(f, .55), lado=3 * k * o(f, .10), cuello=3 + 4.5 * k * o(f, .42, 2), cabeza_p=-2 - 3.2 * k * o(f, .36, 2), cola=6, estable=.78)
GALOPE = dict(tl=0.0, tr=.10, dl=.36, dr=.50)
def corre_(baja=0.0):      # el galope: la grupa se mete debajo, el lomo se abre, y con `baja` las astas van por delante
    def f_(f): q = PI2 * f; p = dict(y=-.10 + .055 * o(f, .78), z=.02 * o(f, .6), cabeceo=5.5 * o(f, .60), arco=9 * o(f, .14), cuello=-4 + 7 * o(f, .50), cabeza_p=-4 * o(f, .45), cola=26, estable=.62, ol=-34, **{'or': -34}); p['cuello'] += -74 * baja; p['cabeza_p'] += 52 * baja; p['estable'] = mez(.62, .35, baja); p['cabeceo'] += 4 * baja; p['y'] -= .04 * baja; return p
    return f_
def clips(B):
    L = []; H = lambda *a, **k: L.append(ma.hornear(B, *a, **k)) or L[-1]; q0 = quieto(0); H('quieto', 5.0, quieto, True, fps=15)
    PA = dict(tl=0.0, dl=.24, tr=.5, dr=.74); M = ma.Marcha(1.16, 1.62, PA, dict(d=.63, t=.62), dict(d=.11, t=.10), dobla=dict(d=(34, 30), t=(24, 34)), empuja=dict(d=(22, 12), t=(20, 12)), cuerpo=anda()); H('caminar', M.dur, M, True, fps=24, zancada=M.largo, ev=M.pisadas(M.dur))
    R = ma.Marcha(.66, 2.0, dict(tl=0.0, dr=.02, tr=.5, dl=.52), dict(d=.40, t=.40), dict(d=.22, t=.17), dobla=dict(d=(56, 44), t=(40, 50)), empuja=dict(d=(28, 14), t=(28, 14)), cuerpo=anda(1.6)); H('correr', R.dur, R, True, zancada=R.largo, ev=R.pisadas(R.dur))
    Ga = lambda b: ma.Marcha(.48, 2.8, GALOPE, dict(d=.27, t=.28), dict(d=.30, t=.26), dobla=dict(d=(74, 62), t=(56, 66)), empuja=dict(d=(30, 16), t=(32, 16)), cuerpo=corre_(b)); g = Ga(0.0); H('galopar', g.dur, g, True, fps=36, zancada=g.largo, ev=g.pisadas(g.dur)); e_ = Ga(1.0); H('embiste', e_.dur, e_, True, fps=36, zancada=e_.largo, ev=e_.pisadas(e_.dur))
    BAJO = dict(q0, cuello=-72, cabeza_p=50, cabeza_y=0, cuello_y=0, y=-.07, z=-.07, cabeceo=5, estable=.35, ol=-34, **{'or': -34})
    G = lambda dur, cl, base=q0, pasos=(): ma.Gesto(dur, cl, pasos, base)
    am = G(.60, [(0, q0), (.16, dict(cuello=14, cabeza_p=-12, y=-.01, cabeceo=-3, cuello_y=6)), (.60, BAJO)])
    def amenaza(t): p = am(t); w = S(.10, .24, t) * (1 - S(.36, .50, t)); p['dl_y'] = .20 * w; p['dl_z'] = .10 * w - .24 * S(.28, .46, t); p['dl_t'] = 30 * w; p['dl_v'] = 1.0 if 0 < w else 0.0; return p      # (escarba una vez)
    H('amenaza', .60, amenaza, fps=36, ev=dict(escarba=.40))
    E1 = {k: v for k, v in e_(0.0).items() if k in BAJO or k in ('arco', 'cola')}; co = G(.72, [(0, dict(BAJO, z=.06)), (.10, dict(cuello=-64, cabeza_p=58, y=-.13, z=.02)), (.24, dict(cuello=34, cabeza_p=-34, y=-.01, z=.03, cabeceo=-9, cuello_r=14, cabeza_r=16, estable=.3)), (.42, dict(cuello=22, cabeza_p=-16, cuello_r=-6, cabeza_r=-8, cabeceo=-3, y=-.01)), (.72, q0)], BAJO); H('cornada', .72, co, fps=40, ev=dict(golpe=.16)); void = E1
    br = G(2.0, [(0, q0), (.34, dict(cuello=-16, cabeza_p=8, y=-.02)), (.62, dict(cuello=30, cabeza_p=-46, boca=26, y=.0, cabeceo=-3, ol=-30)), (1.45, dict(cuello=32, cabeza_p=-48, boca=24)), (2.0, q0)])
    def brama(t): p = br(t); v = math.sin(t * 46) * S(.55, .7, t) * (1 - S(1.3, 1.5, t)); p['cabeza_p'] += 1.1 * v; p['boca'] = max(0, p.get('boca', 0) + 3 * v); p['or'] = p.get('ol', 0); return p
    H('bramar', 2.0, brama, fps=24, ev=dict(brama=.62))
    DOB = {f'd{l}_{k}': v for l in 'lr' for k, v in dict(s=1, a=26, b=52, gg=-146, dd=-74, d=6).items()}; DOB.update({f't{l}_{k}': v for l in 'lr' for k, v in dict(s=1, a=-8, b=-42, gg=128, dd=-70, d=9).items()}); ECH = dict(q0, y=-1.02, z=0, cabeceo=2, cuello=-58, cabeza_p=36, **DOB); mezcla = lambda a, b, w: {k: mez(a.get(k, 0.0), b.get(k, 0.0), w) for k in set(a) | set(b)}
    def surgir(t): a, b = S(.25, 1.0, t), S(.70, 1.55, t); p = mezcla(ECH, dict(q0, cabeceo=-5 * math.sin(math.pi * b), cuello=3 - 20 * (1 - b)), a); p['y'] = mez(-1.02, q0['y'], S(.15, 1.25, t)); w = S(1.05, 1.5, t) * (1 - S(1.7, 2.1, t)); p['cuello'] = p.get('cuello', 0) + 12 * w; p['cabeza_r'] = 13 * math.sin((t - 1.1) * 13) * w; p['cabeza_p'] = p.get('cabeza_p', 0) - 10 * w; return p      # (se levanta de la tierra y se sacude las astas)
    H('surgir', 2.2, surgir, fps=24, ev=dict(sacude=1.25)); return L
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(float(K[n]['zancada']), 2); v = lambda n: round(float(K[n]['zancada'] / K[n]['dur']), 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=1.6, nota='1,72 m a la cruz, las astas a 3,2 m. El grupo 1 es la piel y no se dibuja: `ciervo3d.ts` pone ahí las hojas. Lo lleva ese archivo, no el actor de siempre.', cortes=False, variantes=[dict(n='viejo', grupos=[], peso=1)], cadenas=[dict(huesos=[f'cuelga_liquen{l}_1', f'cuelga_liquen{l}_2'], rigidez=26, peso=1.2, viento=.4, freno=.2) for l in 'lr'], luces={}, mira=dict(huesos=dict(cuello_1=.15, cuello_2=.25, cuello_3=.25, cabeza=.35), giroMax=60, alzaMax=25),
        acciones=dict(quieto=ac('quieto', .3), surgir=ac('surgir', 0), amenaza=ac('amenaza', .1, nota='baja las astas y escarba'), embiste=ac('embiste', .07), cornada=ac('cornada', .06, nota='de abajo para arriba, entra en `golpe`'), bramar=ac('bramar', .25)), marchas=[dict(clip=c, zancada=z(c), natural=v(c)) for c in ('caminar', 'correr', 'galopar', 'embiste')])
HUESOS = ['pelvis', 'lomo_2', 'lomo_5', 'cuello_3', 'cabeza', 'quijada', 'cola_2', 'pata_dl_4', 'pata_tr_3', 'oreja_l']; CLIPS = ['quieto', 'caminar', 'correr', 'galopar', 'embiste', 'amenaza', 'cornada', 'bramar', 'surgir']
if __name__ == '__main__':
    q = sys.argv[1:] or ['ver']; ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in q: sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .05) else 1)
    if 'misma' in q: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    Q = clips(bicho(E)); P = cb.juntar(L); KQ = {k['n']: k for k in Q}; n = {}; [n.__setitem__(p.nombre, n.get(p.nombre, 0) + len(p.T)) for p in L]; print(len(P.T), 'triángulos,', len(P.T2), 'la liviana,', len(P.V), 'puntos,', len(E), 'huesos', n)
    if 'clips' in q or 'ver' in q: sb.hojas(P, E, KQ, [k for k in KQ if k in q or not [z for z in q if z in KQ]], cb.TMP + '/esp_clips.png', [0, 1], 58, 14, 46, (150, 150), (0, 1.45, .1), 9, 'taller')
    if 'exportar' in q: sys.exit(0 if sb.entrega(ID, ALTO, E, L, Q, ficha(E, KQ), HUESOS, CLIPS, hundido=.08) else 1)
