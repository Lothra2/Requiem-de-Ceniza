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
    return E, L + monte(E)
# ------------------------------------------------------------------ el de monte (2 ene 2027): de un vistazo, un ciervo. Raíces por patas, un tronco por lomo y por cuello, costillas de vara con la luz adentro, quijada de rama y la cara de madera lavada.
# Va entero en el grupo 2 (el 0 y el 1 quedan como eran: `__ciervoMata`). Las hojas las pone `ciervo3d.ts` encima, donde las aguanta la rama.
M2 = {k: hexa(v) for k, v in dict(palo='#8d7853', surco='#31241a', claro='#cdbd97', lavada='#ece2c8', adentro='#ffe49a', musgo='#6d7a34', hueco='#0f0b08', trufa='#1a1411', oreja='#4f3820', oreja2='#c2a677', casco='#191410', ojo='#f2ffc0', asta='#bfa97e', asta2='#5d482e', punta='#fff3d2').items()}
PECHO = v3(0, 1.31, .10); CK = 1.34; CO = v3(0, 2.06, .94); agranda = lambda V: CO + (v3(V) - CO) * CK
def senda(P, r, n=5, nudo=.20):
    """Un camino suave por los puntos, grueso en cada nudo y más fino entre uno y otro. Devuelve puntos, grosores y en qué tramo cae cada uno."""
    P = np.asarray(P, float); m = len(P); X = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); Q, R, U = [], [], []
    for i in range(m - 1):
        for k in range(n if i < m - 2 else n + 1): t = k / n; a, b, c, d = X[i:i + 4]; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)); R.append((r[i] + (r[i + 1] - r[i]) * t) * (1 - nudo * math.sin(math.pi * t))); U.append(i + t)
    return np.array(Q), np.array(R), np.array(U)
def sujeta(E, u, H):
    """Cada anillo con el hueso de su tramo, y a medias con el vecino cerca de la coyuntura."""
    n = len(u); s = np.clip(np.floor(u).astype(int), 0, len(H) - 1); f = u - s; ix = np.array([E[h] for h in H]); a = .5 * (1 - sua(0, .30, f)) * (s > 0); b = .5 * sua(.70, 1, f) * (s < len(H) - 1); h = np.zeros((n, 4), int); w = np.zeros((n, 4)); h[:, 0] = ix[s]; h[:, 1] = ix[np.maximum(s - 1, 0)]; h[:, 2] = ix[np.minimum(s + 1, len(H) - 1)]; w[:, 0] = 1 - a - b; w[:, 1] = a; w[:, 2] = b; return h, w
def corteza(V, N, U, A, sem=0, claro=.55, musgo=0.0, hondo=0.0):
    """La madera vieja: la veta a lo largo, lo de arriba lavado por la lluvia, el musgo donde se posa el agua, y lo que mira para adentro del pecho encendido por lo que lleva."""
    q = ru(V, 24, 3, sem); v = np.sin(A * 3 + 9 * U + 2.4 * ru(V, 7, 2, sem + 3)); c = capa(tono(len(V), M2['palo']), M2['surco'], np.clip(.85 * sua(-.1, .85, v) + .35 * q + .30 * sua(.1, -.8, N[:, 1]) + hondo, 0, 1)); c = capa(c, M2['claro'], claro * sua(-.15, .75, N[:, 1] + .45 * q)); mu = musgo * sua(.25, .75, N[:, 1] + .7 * ru(V, 8, 2, sem + 5)); c = capa(c, M2['musgo'], mu)
    d = PECHO - V; l = np.linalg.norm(d, axis=1); k = np.clip((N * d).sum(1) / l, 0, 1) ** 1.1 * sua(.50, .16, l) * (V[:, 1] > .9); return capa(c, M2['adentro'], .85 * k), np.stack([.86 + 0 * k, 0 * k, .04 + 0 * k, .016 + .80 * k], 1)
def monte(E):
    L = []
    def rama(P, r, H, lados=6, n=5, nudo=.20, nombre='rama', **k):
        Q, R, u = senda(P, r, n, nudo); V, N, T, U, A = cb.cordon(Q, R, lados); uv = np.interp(U, np.linspace(0, 1, len(u)), u); V = V + N * (.16 * np.interp(U, np.linspace(0, 1, len(u)), R) * ru(V, 30, 2, 8))[:, None]; c, m = corteza(V, N, U, A, **k); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, *sujeta(E, uv, H), parte=1, grupo=2, nombre=nombre)); return Q, R, u
    def enreda(Q, R, u, H, r, vueltas, a0, lados=4, nombre='enreda', **k):      # (la otra raíz, la que se le enrosca)
        t = uni(np.gradient(Q, axis=0)); z = uni(np.cross(t, v3(1, .02, 0))); x = np.cross(z, t); f = np.linspace(0, 1, len(Q)); a = a0 + f * vueltas * PI2; P = Q + (np.cos(a)[:, None] * x + np.sin(a)[:, None] * z) * (R * .98)[:, None]; V, N, T, U, A = cb.cordon(P, r * (1 - .45 * f) * (1 - .9 * sua(.93, 1, f)), lados); c, m = corteza(V, N, U, A, hondo=-.1, **k); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, *sujeta(E, np.interp(U, f, u), H), parte=1, grupo=2, nombre=nombre))
    def pon(V, N, T, c, m, hu, n, T2=None, parte=1): L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, *cb.pegado(len(V), E[hu]), parte=parte, grupo=2, nombre=n, T2=T2))
    # el lomo y el cuello, de una sola raíz: del rabo a la nuca
    Hl = ['pelvis', 'pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3']; lo = rama([(0, 1.455, -.85), (0, 1.545, -.66), (0, 1.570, -.42), (0, 1.550, -.10), (0, 1.575, .16), (0, 1.585, .40), (0, 1.560, .585), (0, 1.690, .725), (0, 1.890, .845), (0, 2.055, .905)], [.026, .060, .060, .054, .062, .072, .072, .066, .060, .050], Hl, 7, 4, .10, 'lomo', musgo=.55)
    enreda(*lo, Hl, .030, 2.6, 1.2, sem=4, musgo=.5)
    for s in (1, -1):      # la garganta: dos raíces que suben del pecho, se cruzan y agarran la quijada
        m = lambda *q: v3(q) * [s, 1, 1]; rama([m(.060, 1.17, .470), m(.085, 1.335, .720), m(-.030, 1.585, .895), m(-.052, 1.820, .975), m(.036, 1.985, 1.000)], [.036, .046, .040, .033, .024], ['lomo_5', 'cuello_1', 'cuello_2', 'cuello_3'], 5, 4, .10, 'garganta', sem=11 + s)
    Hq = ['lomo_3', 'lomo_4', 'lomo_4', 'lomo_5']; rama([(0, 1.170, -.24), (0, 1.080, -.03), (0, 1.055, .18), (0, 1.100, .38), (0, 1.215, .53)], [.020, .030, .036, .042, .040], Hq, 5, 3, .06, 'quilla', sem=21)
    Z = np.array([E.a[E[h]][2] for h in ('lomo_2', 'lomo_3', 'lomo_4', 'lomo_5')]); Ix = [E[h] for h in ('lomo_2', 'lomo_3', 'lomo_4', 'lomo_5')]
    for k, z0 in enumerate((-.25, -.12, .01, .14, .27, .39)):      # las costillas: varas dobladas, cada una con su comba
        an, ab = (.170, .190, .206, .212, .200, .170)[k], (1.190, 1.120, 1.085, 1.070, 1.085, 1.135)[k]
        for s in (1, -1):
            q = .010 * math.sin(k * 2.7 + s); P = [v3(.030 * s, 1.560, z0), v3((an * .72 + q) * s, 1.525, z0 - .020), v3((an + q) * s, 1.370, z0 - .045), v3((an * .86 - q) * s, 1.215, z0 - .030), v3(.026 * s, ab - .010, z0 + .050)]; Q, R, u = senda(P, [.026, .028, .025, .021, .016], 3, .06); V, N, T, U, A = cb.cordon(Q, R, 5); c, m = corteza(V, N, U, A, sem=30 + k, claro=.75); f = np.clip(np.interp(z0, Z, np.arange(4)), 0, 3); i = min(2, int(f)); h = np.zeros((len(V), 4), int); w = np.zeros((len(V), 4)); h[:, 0], h[:, 1] = Ix[i], Ix[i + 1]; w[:, 0] = 1 - (f - i); w[:, 1] = f - i; L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), m, h, w, parte=1, grupo=2, nombre='costilla'))
    rama([(-.125, 1.435, -.60), (0, 1.560, -.615), (.125, 1.435, -.60)], [.046, .052, .046], ['pelvis', 'pelvis'], 6, 3, 0, 'cadera', sem=40); rama([(0, 1.480, -.82), COLA[1], COLA[2]], [.030, .022, .010], ['cola_1', 'cola_2'], 5, 3, 0, 'rabo', sem=41)
    for s, l in ((1, 'l'), (-1, 'r')):
        m = lambda *q: (v3(q[0]) if len(q) == 1 else v3(q)) * [s, 1, 1]; D = [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}']; Tt = ['pelvis'] + [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)]
        d = rama([m(.075, 1.590, .33), m(J['hum']), m(J['rad']), m(J['man']), m(J['ded']), m(.135, .055, .385)], [.040, .066, .062, .052, .043, .036], D, 6, 4, .26, 'pata', sem=50 + s, musgo=.25); enreda(*d, D, .026, 2.1, .6 * s, sem=52 + s)
        t = rama([m(.045, 1.530, -.48), m(J['fem']), m(J['tib']), m(J['met']), m(J['dtr']), m(.135, .055, -.650)], [.050, .070, .066, .054, .044, .037], Tt, 6, 4, .26, 'pata', sem=54 + s, musgo=.25); enreda(*t, Tt, .028, 2.3, 2 + .6 * s, sem=56 + s)
        # el anca y la paleta: raíces que se abren en abanico, que es donde un ciervo es ancho
        rama([m(.050, 1.505, -.76), m(.165, 1.250, -.675), m(.172, 1.060, -.470)], [.034, .046, .030], [Tt[1], Tt[1]], 5, 4, .05, 'anca', sem=60 + s); rama([m(.060, 1.560, -.36), m(.180, 1.330, -.345), m(.170, 1.080, -.420)], [.032, .044, .030], [Tt[1], Tt[1]], 5, 4, .05, 'anca', sem=62 + s); rama([m(.045, 1.600, .205), m(.185, 1.350, .295), m(.158, 1.050, .300)], [.030, .044, .030], [D[0], D[1]], 5, 4, .05, 'paleta', sem=64 + s)
        for P, r, h in (([m(.150, 1.010, .270), m(.160, 1.035, .175), m(.172, 1.100, .105)], [.024, .014, .004], D[1]), ([m(.142, .690, -.790), m(.150, .760, -.870), m(.146, .860, -.905)], [.026, .015, .004], Tt[2]), ([m(.030, 1.630, .36), m(.085, 1.735, .310), m(.120, 1.790, .225)], [.020, .012, .003], 'lomo_5'), ([m(.020, 1.610, -.52), m(.060, 1.690, -.600), m(.052, 1.740, -.690)], [.018, .011, .003], 'pelvis')): rama(P, r, [h, h], 4, 3, 0, 'gajo', sem=70 + s, claro=.8)      # (los gajos que le quedaron: el codo, el corvejón, la cruz)
        for c_, hu in (('pun', f'dedos_d{l}'), ('ptr', f'pata_t{l}_4')):      # los cascos partidos, que apoyan
            o = J[c_] * [s, 0, 1]
            for e in (-1, 1): V, N, T, U, A = cb.cordon([o + v3(.022 * e, .118, -.056), o + v3(.027 * e, .060, -.018), o + v3(.024 * e, .018, .056), o + v3(.012 * e, .010, .094)], [.030, .038, .028, .006], 6); pon(V, N, T, capa(tono(len(V), M2['casco']), M2['surco'], .8 * sua(.45, 0, U)), (.34, 0, 0, .004), hu, 'casco')
        # la oreja: una hoja grande, para el costado. Con la cara y las astas es lo que dice ciervo
        B = agranda((.064 * s, 2.092, .900)); dr = uni(v3(.96 * s, .12, -.16)); an = uni(np.cross(dr, v3(0, .25, 1))); fr = uni(np.cross(an, dr)); fr = fr if fr[2] > 0 else -fr; V = []; c = []
        for t, w, h in ((0, .024, 0), (.22, .062, .026), (.52, .072, .028), (.82, .044, .014), (1, .004, 0)):
            for e in (-1, 0, 1): V.append(B + dr * (.330 * t) + an * (w * e) + fr * (h * abs(e) - .5 * h + .020 * math.sin(t * 2.6))); c.append(capa(M2['oreja'], M2['oreja2'], (.75 if e else .05) * (.4 + .6 * t)))
        T = np.array([q for i in range(4) for e in (0, 1) for q in ((i * 3 + e, i * 3 + e + 1, i * 3 + e + 3), (i * 3 + e + 1, i * 3 + e + 4, i * 3 + e + 3))], np.int32); V = np.array(V); nt = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        if (nt @ fr).sum() < 0: T = T[:, ::-1].copy(); nt = -nt
        N = np.zeros_like(V); [np.add.at(N, T[:, k], nt) for k in range(3)]; pon(V, uni(N), T, np.array(c), (.78, 0, .45, .05), 'oreja_' + l, 'oreja')
        O = agranda((.0665 * s, 2.050, 1.030)); F = uni(v3(s, .18, .42)); a_ = uni(np.cross((0, 1, 0), F)); u_ = np.cross(F, a_); V = np.array([O + F * .012] + [O + (math.cos(q) * a_ + math.sin(q) * u_) * .0200 for q in np.arange(6) * PI2 / 6]); T = np.array([(0, 1 + k, 1 + (k + 1) % 6) for k in range(6)], np.int32); T = T if np.cross(V[1] - V[0], V[2] - V[0]) @ F > 0 else T[:, ::-1].copy(); pon(V, uni(V - O + F * .01), T, tono(len(V), M2['ojo']), (.3, 0, .2, .95), 'cabeza', 'ojo')
        rama([agranda(m(.046, 1.995, .965)), agranda(m(.044, 1.915, 1.060)), agranda(m(.024, 1.832, 1.205)), agranda(m(.004, 1.824, 1.262))], [.026, .030, .026, .018], ['quijada'] * 3, 5, 3, .05, 'quijada', sem=80 + s, claro=.9)      # la quijada, de una rama partida
        for k, (P, r) in enumerate(astas(s)):      # las astas de siempre, con el grosor que se ve de lejos y del color del hueso lavado
            P = [q + v3(.010 * s, .016, -.008) for q in P]; V, N, T, U, A = cb.cordon(P, np.array(r) * (1.42 if k == 0 else 1.50), 6, 15 if k == 0 else 7); q = ru(V, 30, 2, 4); V = V + N * (.005 * q * (1 - sua(.7, 1, U)))[:, None]; c = capa(tono(len(V), M2['asta']), M2['asta2'], np.clip(.75 * sua(.42, 0, U) + .45 * q, 0, 1)); c = capa(c, M2['punta'], sua(.50, .95, U) * (0 if (s < 0 and k == 3) else 1)); mu = sua(.25, .75, N[:, 1] + .7 * ru(V, 9, 2, 12)) * sua(.62, .2, U); c = capa(c, M2['musgo'], .8 * mu); pon(V, N, T, c, np.stack([.62 + .2 * mu, 0 * U, .05 + 0 * U, .045 + .10 * sua(.55, 1, U)], 1), 'cabeza', 'asta')
        for i in range(4): o = v3((.45 + .024 * i) * s, 2.675 - .012 * i, .770 + .012 * (i % 3)); V, N, T, U, A = cb.cordon([o, o + v3(.004 * s, -.12, .01), o + v3(-.006 * s, -.24, -.004), o + v3(.004 * s, -.32 + .03 * (i % 2), .008)], [.009, .014, .009, .001], 3); h = np.zeros((len(V), 4), int); w = np.zeros((len(V), 4)); h[:, 0], h[:, 1] = E[f'cuelga_liquen{l}_1'], E[f'cuelga_liquen{l}_2']; w[:, 1] = sua(.35, .7, U); w[:, 0] = 1 - w[:, 1]; L.append(cb.Trozo(V, N, T, capa(tono(len(V), M2['musgo']), M2['claro'], .4 * U), (.9, 0, .25, .02), h, w, parte=10, grupo=2, nombre='liquen', T2=T[:0]))
    # la cara: madera lavada, larga y angosta, con la cuenca honda
    b = Barro(); b.huevo((0, 2.078, .935), (.076, .078, .102), k=.03); b.hueso((0, 2.062, .985), (0, 1.905, 1.262), .066, .039, k=.03); b.huevo((0, 1.893, 1.283), (.044, .034, .040), k=.02); b.huevo((.046, 2.012, 1.045), (.026, .034, .064), k=.02, par=True); b.huevo((.050, 2.100, 1.000), (.028, .018, .046), k=.016, par=True); b.huevo((.076, 2.048, 1.028), (.032, .032, .040), k=.010, op='-', par=True); b.huevo((.026, 1.915, 1.318), (.012, .010, .016), k=.006, op='-', par=True); Vd, Nd, Td = b.cocer(.0085); c = tono(len(Vd), M2['lavada']); u = sua(1.00, 1.28, Vd[:, 2]); c = capa(c, M2['surco'], np.clip(.55 * sua(.1, .9, np.sin(Vd[:, 0] * 130 + 3 * ru(Vd, 12, 2, 6))) * (1 - .5 * u) + .30 * ru(Vd, 26, 3, 9) + .35 * sua(.2, -.7, Nd[:, 1]), 0, 1)); dc = np.linalg.norm((np.abs(Vd) * [1, 1, 1] - [.070, 2.050, 1.028]) * [1, 1, .85], axis=1); c = capa(c, M2['hueco'], sua(.052, .034, dc)); c = capa(c, M2['trufa'], sua(1.236, 1.268, Vd[:, 2] - .3 * (Vd[:, 1] - 1.89))); c = capa(c, M2['musgo'], .7 * sua(.3, .8, Nd[:, 1] + .6 * ru(Vd, 11, 2, 3)) * sua(1.0, .93, Vd[:, 2])); V, N, T, Dd = cb.pareja(agranda(Vd), Nd, Td, 430, None, dict(c=c)); pon(V, N, T, Dd['c'], (.72, 0, .05, .035), 'cabeza', 'cara', cb.liviana(V, N, T, 260))
    for p, ao in zip(L, cb.oclusion([(p.V, p.N, p.T) for p in L], .012, .20)): p.ao = np.clip(.35 + .75 * np.asarray(ao, float), 0, 1)
    return L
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
    pi = G(.70, [(0, q0), (.18, dict(cuello=16, cabeza_p=-14, y=.004, cabeceo=-5, alabeo=-2.5, cuello_y=5, z=-.05)), (.38, dict(cuello=6, cabeza_p=-4, y=-.005, cabeceo=-4, alabeo=-2.5, z=-.05)), (.47, dict(cuello=-30, cabeza_p=12, y=-.09, cabeceo=6, alabeo=1, z=.02)), (.70, BAJO)])
    def pisa(t): p = pi(t); w = S(.06, .24, t) * (1 - S(.40, .46, t)); p['dl_y'] = .40 * w; p['dl_z'] = .16 * w; p['dl_t'] = 62 * w; p['dl_v'] = 1.0 if 0 < w else 0.0; return p      # (levanta la mano bien alto y la clava: la tierra lo siente)
    H('pisa', .70, pisa, fps=40, ev=dict(pisa=.46))
    E1 = {k: v for k, v in e_(0.0).items() if k in BAJO or k in ('arco', 'cola')}; co = G(.72, [(0, dict(BAJO, z=.06)), (.10, dict(cuello=-64, cabeza_p=58, y=-.13, z=.02)), (.24, dict(cuello=34, cabeza_p=-34, y=-.01, z=.03, cabeceo=-9, cuello_r=14, cabeza_r=16, estable=.3)), (.42, dict(cuello=22, cabeza_p=-16, cuello_r=-6, cabeza_r=-8, cabeceo=-3, y=-.01)), (.72, q0)], BAJO); H('cornada', .72, co, fps=40, ev=dict(golpe=.16)); void = E1
    br = G(2.0, [(0, q0), (.34, dict(cuello=-16, cabeza_p=8, y=-.02)), (.62, dict(cuello=30, cabeza_p=-46, boca=26, y=.0, cabeceo=-3, ol=-30)), (1.45, dict(cuello=32, cabeza_p=-48, boca=24)), (2.0, q0)])
    def brama(t): p = br(t); v = math.sin(t * 46) * S(.55, .7, t) * (1 - S(1.3, 1.5, t)); p['cabeza_p'] += 1.1 * v; p['boca'] = max(0, p.get('boca', 0) + 3 * v); p['or'] = p.get('ol', 0); return p
    H('bramar', 2.0, brama, fps=24, ev=dict(brama=.62))
    DOB = {f'd{l}_{k}': v for l in 'lr' for k, v in dict(s=1, a=26, b=52, gg=-146, dd=-74, d=6).items()}; DOB.update({f't{l}_{k}': v for l in 'lr' for k, v in dict(s=1, a=-8, b=-42, gg=128, dd=-70, d=9).items()}); ECH = dict(q0, y=-1.02, z=0, cabeceo=2, cuello=-58, cabeza_p=36, **DOB); mezcla = lambda a, b, w: {k: mez(a.get(k, 0.0), b.get(k, 0.0), w) for k in set(a) | set(b)}
    def surgir(t): a, b = S(.25, 1.0, t), S(.70, 1.55, t); p = mezcla(ECH, dict(q0, cabeceo=-5 * math.sin(math.pi * b), cuello=3 - 20 * (1 - b)), a); p['y'] = mez(-1.02, q0['y'], S(.15, 1.25, t)); w = S(1.05, 1.5, t) * (1 - S(1.7, 2.1, t)); p['cuello'] = p.get('cuello', 0) + 12 * w; p['cabeza_r'] = 13 * math.sin((t - 1.1) * 13) * w; p['cabeza_p'] = p.get('cabeza_p', 0) - 10 * w; return p      # (se levanta de la tierra y se sacude las astas)
    H('surgir', 2.2, surgir, fps=24, ev=dict(sacude=1.25)); return L
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(float(K[n]['zancada']), 2); v = lambda n: round(float(K[n]['zancada'] / K[n]['dur']), 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=1.6, nota='1,72 m a la cruz, las astas a 3,2 m. El grupo 2 es el de ahora: las raíces, las costillas, la cara y las astas. El 0, lo de antes. El 1 es la piel y no se dibuja: `ciervo3d.ts` pone ahí las hojas. Lo lleva ese archivo, no el actor de siempre.', cortes=False, variantes=[dict(n='viejo', grupos=[], peso=1)], cadenas=[dict(huesos=[f'cuelga_liquen{l}_1', f'cuelga_liquen{l}_2'], rigidez=26, peso=1.2, viento=.4, freno=.2) for l in 'lr'], luces={}, mira=dict(huesos=dict(cuello_1=.15, cuello_2=.25, cuello_3=.25, cabeza=.35), giroMax=60, alzaMax=25),
        acciones=dict(quieto=ac('quieto', .3), surgir=ac('surgir', 0), amenaza=ac('amenaza', .1, nota='baja las astas y escarba'), pisa=ac('pisa', .1, nota='levanta la mano, la clava en la tierra en `pisa` y baja las astas'), embiste=ac('embiste', .07), cornada=ac('cornada', .06, nota='de abajo para arriba, entra en `golpe`'), bramar=ac('bramar', .25)), marchas=[dict(clip=c, zancada=z(c), natural=v(c)) for c in ('caminar', 'correr', 'galopar', 'embiste')])
HUESOS = ['pelvis', 'lomo_2', 'lomo_5', 'cuello_3', 'cabeza', 'quijada', 'cola_2', 'pata_dl_4', 'pata_tr_3', 'oreja_l']; CLIPS = ['quieto', 'caminar', 'correr', 'galopar', 'embiste', 'amenaza', 'pisa', 'cornada', 'bramar', 'surgir']
if __name__ == '__main__':
    q = sys.argv[1:] or ['ver']; ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in q: sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .05) else 1)
    if 'misma' in q: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    Q = clips(bicho(E)); P = cb.juntar(L); KQ = {k['n']: k for k in Q}; n = {}; [n.__setitem__(p.nombre, n.get(p.nombre, 0) + len(p.T)) for p in L]; print(len(P.T), 'triángulos,', len(P.T2), 'la liviana,', len(P.V), 'puntos,', len(E), 'huesos', n)
    if 'clips' in q or 'ver' in q: sb.hojas(P, E, KQ, [k for k in KQ if k in q or not [z for z in q if z in KQ]], cb.TMP + '/esp_clips.png', [0, 1] if 'mata' in q else [2], 58, 14, 46, (150, 150), (0, 1.45, .1), 9, 'taller')
    if 'exportar' in q: sys.exit(0 if sb.entrega(ID, ALTO, E, L, Q, ficha(E, KQ), HUESOS, CLIPS, hundido=.08) else 1)
