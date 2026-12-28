"""Caparazón de Reina (acto 2 en 3D, 28 dic 2026): la jefa de la cueva. Casi tres veces el escorpión, con una campana de bronce vieja partida en dos por caparazón, que se abre como las alas de un escarabajo.
Cerrada no le entra nada. Abierta se le ve lo blando, que alumbra, y ahí adentro hay ojos que cuentan los pasos. Al morir se le sueltan las dos mitades y los ojos se cierran de a uno.
    $PY caparazon_de_reina.py ver | clips <nombres|todos> [az] [el] | exportar | comprobar      ('misma' no la vuelve a esculpir)
Sale también `caparazon_vacio`: las dos mitades donde cayeron, para la cueva después de ella.
"""
import sys, math, numpy as np
from scipy.interpolate import PchipInterpolator as Pc
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar, sahrim_bestias as sb, escorpion_gigante as eg
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, S, o, esp
from escorpion_gigante import cola, lad, pin, bo, par, todas, PATAS
ID = 'caparazon_de_reina'; ALTO = 3.95; K = 2.6
MIA = dict(k=K, ancho=1.20, alto=1.12, cola=1.26, pinza=1.42, abre=1.08, larga=(1.21, 1.22, 1.24, 1.24, 1.21, 1.09), pica=(104, 70, 30, 2, -28, -54), pasa=(98, 62, 22, -6, -36, -60), fondo=1.95)
C = {k: hexa(v) for k, v in dict(bronce='#6b4826', bronce2='#3a2616', pulido='#b07f3a', borde='#dba955', hondo='#120c07', patina='#2f6a5c', patina2='#6fae96', signo='#20150b', adentro='#8a4a1c', adentro2='#dd9444', negra='#15100e', parda='#33231a', carne='#a63c16', carne2='#ee9238', carne3='#3f0f09', ojo='#fff0b8', ojo2='#ff9a3a', pupila='#170803', junta='#5a3a1c', hierro='#2a2622').items()}

# ------------------------------------------------------------------ la campana: una mitad (la izquierda), en metros de escala 1
BE = np.array([0, .12, .30, .50, .70, .86, 1.0]); _f = lambda *y: Pc(BE, np.array(y, float))
ZV = _f(.125, .050, -.085, -.265, -.450, -.600, -.715); HV = _f(.575, .665, .755, .800, .790, .745, .690); WV = _f(.225, .305, .375, .405, .390, .335, .245); RV = _f(.415, .345, .305, .300, .335, .430, .560)
FI = [0, 7, 15, 24, 33, 42, 51, 58.5, 63, 66, 69, 78, 81, 84, 90]; SALE = [.000, 0, 0, 0, 0, 0, 0, 0, .011, .011, 0, 0, .012, .002, .010]; ADENTRO = [84, 68, 50, 32, 15, 0]; GR = .026
def punto_v(b, fi, sale=0.0):
    """Un punto de la cáscara: b de 0 (adelante) a 1 (atrás), fi grados desde el lomo hasta el labio."""
    n = 2.25; f = math.radians(fi); H, W, R = float(HV(b)), float(WV(b)), float(RV(b)); s_, c_ = math.sin(f) ** (2 / n), max(0, math.cos(f)) ** (2 / n); q = v3(W * s_, R + (H - R) * c_, float(ZV(b))); no = uni(v3(s_ / max(W, .05), c_ / max(H - R, .05), 0)); return q + no * sale, no
def corta(f): u = max(0.0, 1 - f / 58); return 1 - .20 * (1 - math.sqrt(max(0.0, 1 - u * u)))      # la punta de atrás de cada mitad va redonda, como un élitro: cuadrada, abierta parecía una tabla
PIV = v3(.350, .335, -.250)      # de dónde se abre: el labio, a su costado
def red_valva(dado):
    """La red cerrada de una mitad: por afuera del lomo al labio, el canto grueso y la vuelta por adentro."""
    d = np.random.default_rng(dado); B = np.linspace(0, 1, 19); GO = [(d.uniform(.15, .9), d.uniform(12, 56), d.uniform(.05, .085), d.uniform(.009, .018)) for _ in range(8)]; R, Q = [], []
    for b in B:
        fila, q = [], []; fl = .020 * (sua(.90, 1.0, b) + .8 * sua(.10, .0, b)); bo_ = .5 + .5 * math.cos(b * 40)
        for f, s_ in zip(FI, SALE):
            p, no = punto_v(b * corta(f), f, s_ + fl); h = 0.0
            for gb, gf, ra, am in GO: c, _ = punto_v(gb, gf); h = max(h, am * math.exp(-((np.linalg.norm(p - c) / ra) ** 2)))
            fila.append(p - no * h + v3(.007 if f == 0 else 0, 0, 0)); q.append((b, f, 0, h))
        p, no = punto_v(b, 90, fl); fila += [p + v3(.034, -.030, 0), p + v3(.036, -.054, 0), p + v3(.010, -.060, 0)]; q += [(b, 94, 1, 0), (b, 97, 1, 0), (b, 100, 1, 0)]
        for f in ADENTRO: p, no = punto_v(b * corta(f), f, -GR + fl); fila.append(p + v3(.007 if f == 0 else 0, 0, 0)); q.append((b, f, 2, 0))
        R.append(fila); Q.append(q)
    return np.array(R), np.array(Q)
def pinta_valva(V, N, q, sem):
    """Bronce de campana: pulido donde lo lija la arena, verdín que baja a chorros de las molduras y el canto claro. Por adentro, el resplandor."""
    b, f, lado, go = q.T; n1, n2, n3 = ru(V + sem, 5, 3, 1), ru(V + sem, 17, 2, 4), ru(V + sem, 46, 2, 8); chor = sua(.02, .28, ru(np.stack([V[:, 0] * .5, V[:, 1] * .16, V[:, 2] * 1.0], 1) + sem, 26, 3, 12)); af = lado == 0; mo = (np.abs(f - 64.5) < 2.5) | (np.abs(f - 81) < 1)
    c = capa(tono(len(V), C['bronce']), C['bronce2'], np.clip(.35 + .9 * n1, 0, .85)); c = capa(c, C['pulido'], .62 * sua(44, 4, f) * sua(-.35, .45, n1 + .3 * n2 + .1)); man = sua(.10, .42, n1 + .35 * n2); c = capa(c, C['patina'], .92 * np.clip(chor * sua(12, 58, f) + .75 * man * sua(8, 40, f), 0, 1)); c = capa(c, C['patina2'], .70 * sua(.35, .9, chor) * sua(40, 78, f)); c = capa(c, C['bronce2'], .8 * sua(.004, .014, go)); c = capa(c, C['hondo'], .75 * (np.abs(f - 69) < .6) + .75 * (np.abs(f - 84) < .6) + .6 * (np.abs(f - 58.5) < .6)); c = capa(c, C['pulido'], .85 * mo); c = capa(c, C['borde'], .9 * ((lado == 1) & (f < 98)) + .5 * (np.abs(f - 90) < .5)); c = capa(c, C['borde'], .6 * (sua(.985, 1.0, b) + sua(.015, 0, b)) * af)
    de = lado == 2; c = np.where(de[:, None], capa(capa(tono(len(V), C['adentro']), C['adentro2'], .75 * sua(75, 10, f)), C['bronce2'], np.clip(.2 + n2, 0, .6)), c); em = de * .05 * sua(85, 20, f); jun = (f == 0) & af; c = np.where(jun[:, None], C['adentro2'], c); em = np.where(jun, .30, em)
    me = np.where(de, .25, .50 - .42 * chor * sua(20, 62, f)); return np.clip(c * (1 + .10 * n2 + .08 * n3)[:, None], 0, 1), np.stack([np.clip(.34 + .10 * n1 + .35 * chor * sua(20, 62, f), .2, .9), me, 0 * f, em], 1)
def valva(J_, M, sg, dado, tajos, grupo=1):
    k = M.k; E = J_.E; hu = 'valva_l' if sg > 0 else 'valva_r'; R, Q = red_valva(dado); nb, nl = R.shape[:2]; V = R.reshape(-1, 3); q = Q.reshape(-1, 4); ce = np.repeat(np.array([punto_v(float(b), 45, -.10)[0] for b in Q[:, 0, 0]]), nl, 0); ix = lambda a, i: a * nl + i % nl
    T = [t for a in range(nb - 1) for i in range(nl) for t in ((ix(a, i), ix(a, i + 1), ix(a + 1, i + 1)), (ix(a, i), ix(a + 1, i + 1), ix(a + 1, i)))]; n_o = len(FI) + 2; Tt = []      # (las dos puntas: la medialuna del grueso)
    for a in (0, nb - 1):
        i, j = 0, nl - 1
        while i < j - 1:
            if (j - i) % 2 or j <= n_o + 1: t = (ix(a, i), ix(a, i + 1), ix(a, j)); i += 1
            else: t = (ix(a, i), ix(a, j - 1), ix(a, j)); j -= 1
            Tt.append(t if a == 0 else t[::-1])
    T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); X = V[T].mean(1); af = (q[T[:, 0], 2] == 0) & (q[T[:, 1], 2] == 0) & (q[T[:, 0], 1] > 3)
    if (g[af] * (X[af] - ce[T[af, 0]])).sum() < 0: T = T[:, ::-1].copy()
    Tt = np.array(Tt, np.int32); gt = np.cross(V[Tt[:, 1]] - V[Tt[:, 0]], V[Tt[:, 2]] - V[Tt[:, 0]]); m = gt[:, 2] * np.where(V[Tt[:, 0], 2] > 0, 1, -1) < 0; Tt[m] = Tt[m][:, ::-1]; T = np.concatenate([T, Tt]); N = cb.normales_malla(V, T); V2, N2, T2_, D, iv = al.cantos(V, T, 42, dict(q=q)); c, mt = pinta_valva(V2, N2, D['q'], 3.1 * dado); lj = al.liviana_partida(V, N, T, V2, N2, iv, 330)
    s_ = v3(sg, 1, 1); gi = (lambda t: t) if sg > 0 else (lambda t: t[:, ::-1].copy()); J_.pone(V2 * s_ * k, N2 * s_, gi(T2_), c, mt, hu, 0, grupo, gi(lj), 'valva')
    def lonja(P, W, no, col, mat, alza=.004, nombre='tajo', lejos=True):
        """Una marca sobre el bronce: la línea P con su ancho W; col: del borde de un lado, del fondo y del otro borde."""
        P, no = np.array(P), np.array(no); t = uni(np.gradient(P, axis=0)); la = uni(np.cross(no, t)); m = len(P); V = np.concatenate([P + la * W[:, None] + no * alza, P + no * alza * .7, P - la * W[:, None] + no * alza]); T = [q_ for i in range(m - 1) for a in (0, m) for q_ in ((a + i, a + i + 1, a + m + i + 1), (a + i, a + m + i + 1, a + m + i))]; T = np.array(T, np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = T[:, ::-1].copy() if (g * np.concatenate([no, no, no])[T[:, 0]]).sum() < 0 else T; J_.pone(V * s_ * k, np.concatenate([uni(no + la * .5), no, uni(no - la * .5)]) * s_, gi(T), np.repeat(np.array(col), m, 0), mat, hu, 0, grupo, gi(T) if lejos else T[:0], nombre)
    def sobre_v(b, f): p, no = punto_v(b, f, .002); i = min(nb - 2, int(b * (nb - 1))); w = b * (nb - 1) - i; j = int(np.clip(np.searchsorted(FI, f) - 1, 0, len(FI) - 2)); u = (f - FI[j]) / (FI[j + 1] - FI[j]); G_ = (R[i, j] * (1 - u) + R[i, j + 1] * u) * (1 - w) + (R[i + 1, j] * (1 - u) + R[i + 1, j + 1] * u) * w; return G_, no
    for b0, f0, b1, f1, an in tajos: t = np.linspace(0, 1, 7); P, no = zip(*[sobre_v(mez(b0, b1, x), mez(f0, f1, x)) for x in t]); lonja(P, an * np.sin(math.pi * np.clip(t * .94 + .03, 0, 1)) ** .7, no, (C['borde'], C['hondo'], C['pulido']), (.25, .45, 0, .05))
    for i, b in enumerate(np.linspace(.11, .90, 11)):      # la banda de ojos cerrados entre las dos molduras
        w = .021; f0 = 73.5; P, no = zip(*[sobre_v(b + x * w, f0 + 2.6 * (1 - x * x)) for x in (-1, -.5, 0, .5, 1)]); lonja(P, np.full(5, .0042), no, (C['signo'],) * 3, (.8, 0, 0, 0), .003, 'signo', False)
        for x in (-.6, 0, .6): a, n_ = sobre_v(b + x * w, f0 + 2.6 * (1 - x * x) + .4); c_, _ = sobre_v(b + x * w * 1.5, f0 + 6.3 - abs(x) * 1.6); lonja([a, c_], np.array([.0040, .0026]), [n_, n_], (C['signo'],) * 3, (.8, 0, 0, 0), .003, 'signo', False)
TAJOS = {1: [(.18, 14, .40, 40, .012), (.30, 10, .52, 30, .010), (.62, 44, .84, 20, .013), (.70, 52, .88, 34, .009), (.46, 50, .56, 57, .008), (.10, 40, .22, 56, .010)], -1: [(.28, 34, .60, 12, .014), (.36, 42, .64, 24, .010), (.74, 12, .90, 40, .011), (.14, 22, .26, 10, .009), (.52, 54, .72, 46, .009)]}

# ------------------------------------------------------------------ lo blando: la carne que alumbra y los ojos
OJOS = [((.000, -.020), .056), ((.095, -.085), .044), ((-.090, -.110), .049), ((.020, -.185), .062), ((-.120, -.235), .038), ((.130, -.225), .043), ((-.035, -.325), .052), ((.085, -.375), .040), ((-.095, -.430), .034)]      # (dónde, en x y z, y su tamaño)
def carne(b):
    for i in range(6): z = .045 - .112 * i; w = (.165, .200, .212, .205, .180, .135)[i]; h = (.150, .185, .200, .195, .170, .120)[i]; b.huevo((0, .400, z), (w, h, .078), k=.030)
    b.perfil([(.090, .47, .33, .39, .12, 2.2, 2.2), (-.20, .56, .32, .39, .185, 2.2, 2.2), (-.45, .53, .33, .39, .165, 2.2, 2.2), (-.60, .48, .36, .41, .10, 2.2, 2.2)], k=.03); [b.tubo([(x, .54 - x * x * 3, .02), (x * 1.3, .575 - x * x * 3, -.22), (x * .9, .53 - x * x * 3, -.48)], (.012, .016, .010), k=.02, par=True) for x in (.055, .125)]
def blando(J_, M, grupo=1):
    k = M.k; E = J_.E; b = Barro(); carne(b); C_ = [(np.array(eg.sobre(b, x, z)[0]), eg.sobre(b, x, z)[1], r) for (x, z), r in OJOS]
    def sale(V, N): h = np.zeros(len(V)); [h.__iadd__(-.014 * np.exp(-((np.linalg.norm(V - c, axis=1) / (r * .9)) ** 2)) + .014 * np.exp(-(((np.linalg.norm(V - c, axis=1) - r * 1.05) / (r * .30)) ** 2))) for c, n, r in C_]; return h
    def pinta(V, N, hon):
        n1, n2 = ru(V, 9, 3, 1), ru(V, 30, 2, 5); ar_ = sua(.36, .56, V[:, 1]); ve = np.abs(ru(V, 12, 3, 21)); c = capa(tono(len(V), C['carne']), C['carne2'], .95 * ar_ * sua(-.5, .3, n1 + .2)); c = capa(c, C['carne3'], .85 * sua(.05, .010, ve)); c = capa(c, C['carne3'], .85 * np.clip(-hon * 1.2, 0, 1)); c = capa(c, C['carne3'], .9 * sua(.42, .34, V[:, 1])); em = np.clip((.10 + .22 * ar_) * (1 - .75 * sua(.05, .010, ve)) * (1 + .4 * hon), 0, .75); return c, np.stack([.22 + .1 * n2, 0 * em, .55 + 0 * em, em], 1)
    p = J_.blando(b, 620, pinta, .0062, None, None, 'blando', 0, grupo, 'carne', sale); p.V = p.V * k; p.T2 = cb.liviana(p.V, p.N, p.T, 190)
    for i, (c, n, r) in enumerate(C_):
        F = cb.eje(uni(n + v3(0, .25, .55))); hu = f'vista_{i + 1}'; V, N, T = cb.esfera(6, 10); z = V[:, 2]; an = np.arctan2(V[:, 1], V[:, 0]); co = capa(tono(len(V), C['ojo2']), C['ojo'], sua(.35, .80, z)); co = capa(co, C['pupila'], sua(.10, .05, np.abs(V[:, 0])) * sua(.45, .60, z)); co = capa(co, C['carne3'], sua(.10, -.15, z)); em = np.clip(.62 * sua(-.05, .4, z) * (1 - .97 * sua(.10, .05, np.abs(V[:, 0])) * sua(.45, .60, z)), 0, 1); J_.pone((c - n * r * .18 + (V * r) @ F) * k, N @ F, T, co, np.stack([.10 + 0 * em, 0 * em, .2 + 0 * em, em], 1), hu, 0, grupo, T[::2], 'ojos')
        P = [(c - n * r * .18 + (v3(x, 0, .30) * r * 1.13 + v3(0, y, 0) * r * 1.13) @ F) for x, y in zip(np.cos(np.linspace(0, PI2, 13)), np.sin(np.linspace(0, PI2, 13)))]; V, N, T, u, an = cb.cordon(np.array(P) * k, .0125 * k * (r / .05), 3); J_.pone(V, N, T, tono(len(V), C['carne3'] * .8), (.35, 0, .3, .02), 'blando', 0, grupo, T[:0], 'parpado')
def cuna(J_, M, grupo=1):
    """Lo negro que sostiene la carne: los costados de las placas de siempre, abiertos arriba como un vientre rajado."""
    E, k = J_.E, M.k; TA = eg.PESOS_PLACA
    for i in range(7):
        z0, z1 = eg.ZT[i] * k, eg.ZT[i + 1] * k
        for sg in (1, -1):
            P = []
            for z, e, su in ((z0 + .012 * k, .93, 0), (mez(z0, z1, .4), .98, .002 * k), (z1 + .004 * k, 1.0, .010 * k), (z1 - .006 * k, .95, 0)): q = eg.media_cana(M, i, e, z, su, 25)[:7]; q[-1] = q[-1] + v3(.018 * k, .016 * k, 0); P.append(q * v3(sg, 1, 1))
            P = np.array(P); c = np.tile(C['negra'], (4, 7, 1)); c[2] = C['bronce2']; c[:, -1] = C['bronce'] * .9; V, N, T, co = cb.losa(P, c, .010 * k, hacia=(sg, .4, 0)); J_.pone(V, N, T, co, (.42, .15, 0, 0), None, 0, grupo, T[::3], 'cuna', HW=(np.tile([E['lomo_2'], E['panza_1'], E['panza_2'], 0], (len(V), 1)), np.tile(np.r_[TA[i], 0], (len(V), 1))))
def corona(J_, M, grupo=1):
    """La corona de placas altas que le pusieron los que le rezaban, clavada en la cabeza."""
    ca = Barro(); eg.escudo(ca, M); k = M.k
    for j, x in enumerate((-.205, -.145, -.075, 0, .075, .145, .205)):
        a = abs(j - 3); p, n = eg.sobre(ca, x * M.ancho * k * .93, (.165 - .030 * a * a / 3) * k, 3.0); h = (.235, .205, .160, .105)[a] * k; w = (.050, .046, .042, .036)[a] * k; up = uni(v3(x * 1.7, 1, -.30)); la = uni(np.cross(up, v3(x * 1.2, 0, 1))); la = la if la[0] > 0 else -la; fr = uni(np.cross(la, up)); P = []
        for t, an in ((-.12, .72), (.18, .90), (.52, 1.0), (.80, .62), (1.0, .05)): P.append([p + up * h * t + la * w * an * u - fr * w * .30 * u * u - fr * h * .10 * t * t for u in (-1, -.42, 0, .42, 1)])
        P = np.array(P); co = np.zeros((5, 5, 3)); co[:] = C['bronce']; co[:, (0, 4)] = C['borde']; co[:, 2] = C['pulido']; co[0] = C['bronce2'] * .7; co[1, 1:4] = C['patina']; co[-1] = C['borde']
        for lado in (1, -1): V, N, T, c = cb.losa(P + fr * .006 * k * lado, co * (1 if lado > 0 else .72), .010 * k, hacia=fr * lado); J_.pone(V, N, T, c, (.30, .45, 0, .02), 'lomo_2', 0, grupo, cb.colapsa(V, N, T, 14), 'corona')

# ------------------------------------------------------------------ el bronce en lo demás
def bronceado(V, N, hon, arr, k):
    P = V / k; n1, n2 = ru(P, 7, 3, 1), ru(P, 26, 2, 4); c = capa(tono(len(V), C['bronce']), C['bronce2'], np.clip(.45 + .9 * n1, 0, .95)); c = capa(c, C['patina'], .85 * np.clip(sua(-.05, -.55, hon) + .7 * sua(.10, .5, n1 + .3 * n2) * sua(.7, -.4, arr), 0, 1)); c = capa(c, C['pulido'], .85 * sua(.40, .90, hon + .1 * n2)); c = capa(c, C['hondo'], .75 * sua(-.45, -.95, hon)); return np.clip(c * (1 + .12 * n2)[:, None], 0, 1), n1, n2
def negro_b(V, N, hon, arr, k):
    """Su propia quitina: la de los suyos, más vieja."""
    P = V / k; n1, n2 = ru(P, 7, 3, 1), ru(P, 26, 2, 4); c = capa(tono(len(V), C['negra']), C['parda'], np.clip(.6 * sua(-.2, .5, n1), 0, .7)); c = capa(c, hexa('#33404a'), .40 * sua(.45, 1.0, arr)); c = capa(c, C['bronce'], .75 * sua(.45, .95, hon + .1 * n2)); return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), n1, n2
def mat_b(n1, extra=0.0, me=.42): return np.stack([np.clip(.36 + .12 * n1 + extra, .2, .9), me + 0 * n1, 0 * n1, 0 * n1], 1)
def p_escudo(M):
    def f(V, N, hon):
        c, n1, n2 = negro_b(V, N, hon, N[:, 1], M.k); P = V / M.k; x = np.abs(P[:, 0]) / M.ancho; at = sua(.105, .075, P[:, 2]) * sua(.0, .4, N[:, 1]); c = capa(c, C['bronce'], .9 * at); fr = sua(.385, .410, P[:, 2]) * sua(.2, .5, hon); c = capa(c, C['pulido'], .7 * fr); return c, mat_b(n1, 0, .10 + .3 * at)
    return f
def p_brazo(M):
    def f(V, N, hon): c, n1, n2 = negro_b(V, N, hon, N[:, 1], M.k); return c, mat_b(n1, 0, .08)
    return f
def p_mano(M):
    """La mano lleva su guante de bronce y los dedos son los de ella."""
    def f(V, N, hon):
        c, n1, n2 = bronceado(V, N, hon, N[:, 1], 1.0); z = V[:, 2]; c2, _, _ = negro_b(V, N, hon, N[:, 1], 1.0); w = sua(.232, .262, z); c = c * (1 - w[:, None]) + c2 * w[:, None]; de = sua(.012, .002, np.abs(V[:, 1])) * sua(.24, .27, z) * sua(.052, .040, np.abs(V[:, 0])) * sua(.48, .46, z); c = capa(c, C['borde'], .95 * de + .85 * sua(.215, .230, z) * sua(.252, .240, z)); c = capa(c, C['hondo'], sua(.45, .50, z)); return c, mat_b(n1, 0, .40 * (1 - w) + .05)
    return f
def p_verte(M):
    def f(j, fi, q, u, V, N, W): P = V / M.k; n1, n2 = ru(P + j, 8, 3, 1), ru(P + j, 30, 2, 4); c = capa(tono(len(V), C['bronce']), C['bronce2'], np.clip(.55 + .9 * n1, 0, .95)); c = capa(c, C['patina'], .85 * sua(-.05, .35, n1 + .3 * n2) * (1 - q) * (fi > 0)); c = capa(c, C['pulido'], .75 * q * (fi > 0) * (fi < 6)); c = capa(c, C['borde'], .85 * (fi == 5)); c = capa(c, C['hondo'], .85 * (fi == 0) + .8 * (fi == 6)); return np.clip(c * (1 + .10 * n2)[:, None], 0, 1), np.stack([.38 + .1 * n1, .40 + 0 * n1, 0 * n1, 0 * n1], 1)
    return f
def p_pata(M):
    def f(tr, tt, arr, V, N): P = V / M.k; n1, n2 = ru(P, 15, 2, 6), ru(P, 50, 2, 8); u = tr + tt; an = lambda a, w=.05: np.exp(-((u - a) / w) ** 2); c = capa(tono(len(V), C['negra']), C['parda'], np.clip(.35 * sua(-.2, .9, arr) + .7 * n1, 0, .7)); ar_ = np.clip(an(.92, .06) + an(1.90, .06) + an(2.92, .05), 0, 1); c = capa(c, C['pulido'], .92 * ar_); c = capa(c, C['hondo'], .85 * (an(1.0, .03) + an(2.0, .03) + an(3.0, .03))); c = capa(c, C['bronce'], .55 * sua(2.2, 2.8, u) * sua(-.2, .4, n2)); c = capa(c, C['hierro'], sua(3.2, 3.7, u)); return np.clip(c * (1 + .12 * n2)[:, None], 0, 1), np.stack([np.clip(.38 + .1 * n1, .2, .9), .05 + .4 * ar_, 0 * u, 0 * u], 1)
    return f

# ------------------------------------------------------------------ todo junto
def huesos_mas(M):
    def f(E):
        k = M.k; E.pon('blando', 'panza_1', v3(0, .40, -.24) * k, fin=v3(0, .60, -.24) * k); E.pon('luz_blando', 'blando', v3(0, .62, -.20) * k, fin=v3(0, .64, -.20) * k); E.pon('luz_cola', 'cola_6', M.PC[5] + M.DC[5] * M.LC[5] * .42)
        b = Barro(); carne(b)
        for i, ((x, z), r) in enumerate(OJOS): c, n = eg.sobre(b, x, z); E.pon(f'vista_{i + 1}', 'blando', (c - n * r * .18) * k)
        for l, m in (('l', v3), ('r', esp)): E.pon('valva_' + l, 'panza_1', m(PIV * k), fin=m(v3(.2, .7, -.5) * k))
    return f
VARIANTES = {'reina': [1]}
def trasera(L, k):
    """Por atrás lo blando es cuero negro: cerrada, entre las dos puntas y la cola se ve lo oscuro de adentro y no lo que alumbra (si no, parece que ahí sí le entra)."""
    for p in L:
        if p.nombre != 'carne': continue
        z = p.V[:, 2] / k; w = np.clip(np.maximum(sua(-.12, -.50, p.N[:, 2]) * sua(-.34, -.46, z), sua(-.50, -.575, z)) + .8 * sua(.44, .36, p.V[:, 1] / k) * sua(-.10, -.35, z), 0, 1); p.col = capa(p.col, C['negra'], .97 * w); p.mat = np.array(p.mat); p.mat[:, 3] *= 1 - w
def malla():
    M = eg.Med(**MIA); E = eg.esqueleto(M, huesos_mas(M)); J_ = sb.Junta(E); J_.duro(lambda b: eg.escudo(b, M), 'lomo_2', 620, 300, p_escudo(M), h=.0066 * M.k, ang=44, grupo=1, nombre='escudo'); cuna(J_, M); eg.vientre(J_, M, 0, C['parda'], C['negra']); blando(J_, M)
    for sg, dado in ((1, 4), (-1, 9)): valva(J_, M, sg, dado, TAJOS[sg])
    corona(J_, M); eg.anatomia(J_, M, 1.45, p_brazo(M), p_mano(M), p_verte(M), C['pulido'], 1.5); eg.pon_aguijon(J_, M, 1, C['pulido'], .55); eg.junturas(J_, M, C['junta'], C['hondo'], 0); eg.patas(J_, M, p_pata(M), C['pulido'] * .8, 0, 1.12); eg.boca_ojos(J_, M, '#ffb347', .8, 1.3); sb.aire(J_, VARIANTES.values(), .012 * 2, .30 * 2); trasera(J_.L, M.k); return E, J_.L

# ------------------------------------------------------------------ cómo se mueve
RIT = 1.35
def mira_o(p, x, y):
    for i in range(9): p[f'o{i + 1}_y'], p[f'o{i + 1}_x'] = x, y
    return p
AX, AY, AZ = 78, 22, 4      # abierta del todo: cuánto se vuelca cada mitad para su costado, cuánto se le va la punta de atrás para afuera y cuánto se le alza (una flor de bronce: lo de adentro se ve desde cualquier lado)
def ejes_valva(sg): return v3(0, 0, -sg), v3(-1, 0, 0), v3(0, -sg, 0)
def suelta():
    """Lo que hay que mover de más: las dos mitades (`va` de 0 cerrada a 1 abierta, y `vl_`, `vr_` lo de cada una), los ojos y lo blando."""
    L = []
    for l, sg in (('l', 1), ('r', -1)): L += [(f'valva_{l}', f'v{l}_{q}', e) for q, e in zip('xzy', ejes_valva(sg))]
    return L + [(f'vista_{i + 1}', f'o{i + 1}_{e}', e) for i in range(9) for e in 'yx']
def antes(p, t, bucle):
    """De `va` a los tres giros de cada mitad y a la luz de adentro, que cerrada se queda debajo del piso (el motor no la apaga)."""
    va = p.get('va', 0.0); ti = p.get('tiembla', 0.0)
    for l, g in (('l', 0.0), ('r', 1.7)): q = va + p.get(f'v{l}a', 0.0); r = ti * math.sin(PI2 * (t * (1 if not bucle else 1)) * p.get('hz', 11) + g); p[f'v{l}_y'], p[f'v{l}_z'], p[f'v{l}_x'] = AY * q + .4 * r, AZ * min(q * 1.25, q * .6 + .4) + .8 * r, AX * q + 1.3 * r
    p['luz_my'] = -3.4 * (1 - sua(.10, .55, va)) * 1.0; la = 1 + .035 * math.sin(PI2 * (t if bucle else t * 1.1) * (2 if bucle else 1)) * (.4 + va); w = p.get('bl_w'); ci = 1 - sua(.02, .5, va); p['bl_ex'], p['bl_ey'], p['bl_ez'] = (la if w is None else w) * (1 - .06 * ci), (la if w is None else w) * (1 - .10 * ci), (1.0 if w is None else w) * (1 - .22 * ci); return p      # (cerrada, lo blando va encogido: que no asome por atrás, entre las dos puntas)
def clips(E, M):
    propios = {}
    def mas(h, b0, ge, tiembla, PESO): _mas(E, M, h, b0, ge, tiembla, PESO)
    K, B, X = eg.clips(E, M, RIT, mas, suelta(), antes, ('aturdido', 'morir_1', 'morir_2', 'alerta'), fps=24, pistas=[('luz_blando', 'luz'), ('valva_l', 'mitad_l'), ('valva_r', 'mitad_r')], escalas=[('blando', 'bl')] + [(f'vista_{i + 1}', f'e{i + 1}') for i in range(9)]); return K, B, X
def _mas(E, M, h, b0, ge, tiembla, PESO):
    k = M.k; AR = cola(164, 142, 112, 72, 26, -34)
    # te sintió: se alza, golpea las dos pinzas una contra otra como una campana y la cola se arma
    h('alerta', 1.5, ge(1.5, [(0, b0), (.16, dict(y=-.070, cabeceo=2, panza=3, **pin(y=-4, p=-2, c=8, a=2))), (.42, dict(y=.080, z=-.05, pecho=9, cabeceo=-4, panza=-4, **AR, **pin(y=34, p=30, c=-12, e=8, a=50), **bo(26, -8))), (.58, pin(y=36, p=32, a=52)), (.70, pin(y=-13, p=24, c=16, m=8, a=6)), (.80, pin(y=10, p=26, c=4, a=12)), (.90, pin(y=-13, p=24, c=16, m=8, a=6)), (1.10, pin(y=30, p=26, c=-10, a=50)), (1.5, dict(y=.045, z=-.03, pecho=6, cabeceo=-3, **AR, **pin(y=24, p=18, c=-8, a=42), **bo(18, -4)))], [('l1', .18, .36, .05, .03, .06), ('r1', .22, .40, -.05, .03, .06), ('l4', .16, .34, .05, -.05, .06), ('r4', .20, .38, -.05, -.05, .06)], tiembla(.5, 1.2)), peso=PESO, ev=dict(choca=.70, choca_2=.90))
    # se sacude entera: lo que lleva encima sale volando
    def sac(p, t): w = S(.10, .25, t) * (1 - S(.72, .95, t)); q = PI2 * 5.2 * t; p.update(alabeo=11 * w * math.sin(q), panza_r=9 * w * math.sin(q - .7), guinada=5 * w * math.sin(q - .4), vla=.16 * w * max(0, math.sin(q)), vra=.16 * w * max(0, -math.sin(q))); p['w1'] = 16 * w * math.sin(q - 1.0); p['w2'] = 18 * w * math.sin(q - 1.6); p['w3'] = 18 * w * math.sin(q - 2.2); p['w4'] = 16 * w * math.sin(q - 2.8)
    h('sacude', 1.0 / RIT * 1.0, ge(1.0 / RIT, [(0, b0), (.12, dict(y=-.075, panza=2, **pin(y=10, p=4))), (.30, dict(y=.030, **pin(y=26, p=16, c=-8, a=34))), (.55, dict(y=.020)), (1.0 / RIT, b0)], extra=lambda p, t: sac(p, t * RIT)), .2)
    # las dos pinzas al piso
    h('mazazo', 1.15, ge(1.15, [(0, b0), (.14, dict(y=-.050, z=-.05, cabeceo=2, **pin(y=6, p=0, c=10, a=6))), (.48, dict(y=.130, z=-.110, pecho=20, cabeceo=-9, panza=-7, **AR, **pin(y=14, p=66, c=4, e=20, m=4, n=10, a=40), **par(1, .03, .16, -.02), **bo(30, -14))), (.56, dict(y=.135, **pin(p=70))), (.68, dict(y=-.075, z=.170, pecho=-5, cabeceo=7, panza=8, **pin(y=6, p=9, c=6, e=-6, n=-3, a=4), **par(1, .02, 0, .10))), (.78, dict(y=-.060, **pin(p=10))), (1.15, b0)], [('l2', .58, .68, .03, .09, .05), ('r2', .59, .69, -.03, .09, .05), ('l1', .84, .98, 0, 0, .05), ('r1', .88, 1.02, 0, 0, .05), ('l2', .92, 1.06, 0, 0, .04), ('r2', .95, 1.09, 0, 0, .04)]), .3, peso=dict(panza=PESO['panza']), ev=dict(golpe=.680))
    # abrir, quedarse abierta y cerrar de un portazo
    AB = dict(y=.036, z=.0, cabeceo=3, panza=4, pecho=-3, **cola(158, 136, 112, 80, 44, 0), **pin(y=22, p=2, c=-6, e=-2, a=24), **bo(16, 0), va=1.0)
    def ve(p, t, f=1.0): return mira_o(p, 26 * math.sin(PI2 * f * t) * (1 if int(t * 4) % 2 else .6), 8 * math.sin(PI2 * f * t * 1.5 + 1))
    h('abrir', .9 / RIT, ge(.9 / RIT, [(0, dict(b0, va=0)), (.10, dict(y=-.030, va=-.03, tiembla=1)), (.26, dict(y=.020, va=.10, tiembla=2.2)), (.42, dict(AB, va=1.10, tiembla=0)), (.52, dict(va=.96)), (.9 / RIT, AB)]), .4, ev=dict(abre=.40))
    def abierta(f): q = PI2 * f; p = dict(b0, **AB); p.update(y=.036 + .008 * math.sin(q), va=1.0 + .035 * math.sin(q), panza=4 + 2 * math.sin(q - .5), alabeo=1.6 * math.sin(q + 1)); p.update(lad('l', y=22 + 3 * math.sin(q), p=2 + 3 * math.sin(q + 1), c=-6, e=-2, m=0, n=0, g=0, a=24 + 6 * math.sin(2 * q))); p.update(lad('r', y=22 + 3 * math.sin(q + 2), p=2 + 3 * math.sin(q + 3), c=-6, e=-2, m=0, n=0, g=0, a=24 + 6 * math.sin(2 * q + 1))); pa = [0, 24, 24, -20, -20, 8, 30, 0]; i = int(f * 8) % 8; w = S(0, .22, f * 8 % 1); return mira_o(p, mez(pa[i - 1], pa[i], w), 6 * math.sin(q))
    h('abierta', 2.0 / RIT, abierta, True, .7, fps=20)
    h('cerrar', .7 / RIT, ge(.7 / RIT, [(0, dict(b0, **AB)), (.10, dict(va=1.12, y=-.03)), (.26, dict(va=-.02, y=-.10, cabeceo=1)), (.32, dict(va=.06)), (.38, dict(va=0)), (.7 / RIT, dict(b0, va=0))]), .4, ev=dict(cierra=.26))
    # llama a los suyos: lo entreabre, lo hace vibrar y sube la cola
    def vib(p, t): w = S(.25, .4, t) * (1 - S(1.15, 1.35, t)); p['tiembla'] = 5.5 * w; p['hz'] = 9; ve(p, t)
    h('llamar', 1.6, ge(1.6, [(0, dict(b0, va=0)), (.30, dict(y=.055, pecho=10, cabeceo=-5, va=.34, **cola(120, 104, 90, 74, 56, 30), **pin(y=36, p=30, c=-14, e=6, a=54), **bo(30, -14))), (1.15, dict(y=.060, va=.36, **cola(112, 98, 88, 78, 66, 44))), (1.38, dict(y=-.02, va=-.02)), (1.6, dict(b0, va=0))], extra=vib), .5, peso=PESO, ev=dict(llama=.42, cierra=1.38))
    # aturdida: se le cae abierto y no puede con él
    def aturdido(f):
        q = PI2 * f; p = dict(b0, **AB); p.update(x=.026 * math.sin(q), z=.018 * math.cos(q), y=-.045 + .012 * math.cos(2 * q), alabeo=-6 * math.sin(q + .5), cabeceo=4 * math.cos(q + .3), guinada=3.4 * math.sin(q - .6), panza=-3 + 3 * math.sin(q - 1), panza_y=6 * math.sin(q - 1.2), va=1.02, vla=.10 * math.sin(q + 1), vra=.10 * math.sin(q + 2.6)); p.update(cola(152 + 5 * math.sin(q), 136, 118 + 9 * math.sin(q + 1), 98, 80 + 14 * math.sin(q + 2), 54)); p.update({f'w{j}': 8 * math.sin(q - j * .5) for j in range(1, 7)}); p.update(lad('l', y=18, p=7 + 3 * math.sin(q), c=-4, e=-2, m=0, n=-3, g=6, a=26 + 8 * math.sin(2 * q))); p.update(lad('r', y=18, p=7 + 3 * math.sin(q + 1.6), c=-4, e=-2, m=0, n=-3, g=-6, a=26 + 8 * math.sin(2 * q + 2)))
        for j, k_ in enumerate(PATAS): sg = 1 if k_[0] == 'l' else -1; p[k_ + '_x'] = sg * .05; p[k_ + '_y'] = .030 * max(0, math.sin(2 * q + j * 2.3)) ** 3
        return mira_o(p, 34 * math.sin(2 * q), 18 * math.cos(2 * q))
    h('aturdido', 2.4 / RIT, aturdido, True, 0, fps=20)
    # gira parada: cada pata se clava y la vuelta la da el cuerpo (zancada: grados por ciclo; el motor lleva la fase con lo que gira)
    GI = 34.0
    for n, sg in (('girar_l', 1), ('girar_r', -1)):
        fa, ap = al.tetrapodos(.05), .66
        def gira(f, sg=sg):
            p = dict(b0, y=-.004 + .010 * o(f, .1, 2), alabeo=2.2 * o(f, .05), guinada=sg * 3.0 * o(f, .3, 2), panza=2, panza_y=-sg * 7, cola_y=-sg * 9 + 3 * o(f, .4), va=.0, tiembla=0, **{f'w{j}': 0 for j in range(1, 7)}); p.update(lad('l', y=6 + 5 * sg + 2 * o(f, .1), p=5 + 2 * o(f, .2, 2), c=0, e=0, m=0, n=0, g=0, a=22)); p.update(lad('r', y=6 - 5 * sg - 2 * o(f, .1), p=5 + 2 * o(f, .45, 2), c=0, e=0, m=0, n=0, g=0, a=22))
            for q in PATAS: z, y, u = ma.pisada(f - fa[q], ap, gr(GI) * ap, .085, .45, .42, .36); P0 = v3(M.pie[int(q[1])]) / k * [1 if q[0] == 'l' else -1, 1, 1]; D = ry(sg * z) @ P0 - P0; p[q + '_x'], p[q + '_z'], p[q + '_y'] = D[0], D[2], y
            return p
        r = h(n, 1.0, gira, True, .5); r['zancada'] = GI; d = r['dur']; r['ev'] = {a: (fa[q] % 1) * d for a, q in ar.PISA.items()}
    # dormida: un bulto de bronce en la arena, con la cola enroscada alrededor
    DOB = {k_ + '_' + n: v for k_ in PATAS for n, v in dict(s=1, a=52, b=122, d=44, e=30, w=8 if k_[1] in '12' else -8).items()}; NAD = {k_ + '_' + n: v for k_ in PATAS for n, v in dict(s=0, a=52, b=122, d=44, e=30, w=8 if k_[1] in '12' else -8).items()}
    DO = dict(b0, **DOB, y=-.262, cabeceo=3, panza=-2, **cola(196, 186, 181, 180, 180, 182), w1=22, w2=34, w3=38, w4=38, w5=36, w6=26, **pin(y=-20, p=1, c=62, e=-3, m=44, n=-2, a=4), **bo(2, 0), va=0)
    def dormida(f): q = PI2 * f; p = dict(DO); p.update(y=-.262 + .006 * math.sin(q), va=.012 + .012 * math.sin(q), w6=26 + 5 * math.sin(q + 1)); return p
    h('dormida', 3.0, dormida, True, 0, fps=15)
    def desp(p, t):
        for j, k_ in enumerate(('l1', 'r1', 'l2', 'r2', 'l4', 'r4', 'l3', 'r3')): a = .55 + .07 * j; p[k_ + '_s'] = 1 - S(a, a + .22, t); p[k_ + '_y'] = p.get(k_ + '_y', 0) + .12 * math.sin(math.pi * S(a + .02, a + .30, t))
    B1 = dict(b0, **NAD); h('despertar', 2.0, ma.Gesto(2.0, eg.vuelve([(0, DO), (.22, dict(w6=60, w5=44, va=.04, tiembla=0)), (.34, dict(w6=8, tiembla=2)), (.46, dict(w6=52, y=-.255)), (.60, dict(tiembla=3, y=-.250, **pin(y=-6, p=6, c=40, m=20, a=20))), (.95, dict(y=-.080, cabeceo=-6, va=.16, **cola(170, 160, 150, 140, 130, 120), w1=8, w2=14, w3=16, w4=16, w5=12, w6=8, **pin(y=24, p=22, c=-6, a=46), **bo(22, -8))), (1.25, dict(y=.090, cabeceo=-7, pecho=9, tiembla=0, va=.24, **cola(150, 124, 96, 62, 26, -20), w1=0, w2=0, w3=0, w4=0, w5=0, w6=0, **pin(y=36, p=32, c=-14, e=6, a=54))), (1.40, dict(va=-.02, y=.060)), (1.50, dict(va=.03)), (2.0, dict(b0, va=0, tiembla=0, w1=0, w2=0, w3=0, w4=0, w5=0, w6=0))], b0, B1), [], B1, extra=desp), .1, ev=dict(suena=.34, alza=.95, cierra=1.40))
    muerte(E, M, h, b0, NAD)
MUERTE = {}
def muerte(E, M, h, b0, NAD):
    """Se le revientan las dos mitades, los ojos se cierran de a uno, y ella se seca adentro de lo que le queda."""
    k = M.k; T0 = .95 * RIT; dur = 3.4 * RIT; sue = lambda a, b, d, e, w=0.0: {k_ + '_' + n: v for k_ in PATAS for n, v in dict(s=1, a=a, b=b, d=d, e=e, w=w * (1 if k_[1] in '12' else -1)).items()}; b1 = dict(b0, **NAD, **{f'w{j}': 0 for j in range(1, 7)}, va=0)
    def f(p, t):
        for j, k_ in enumerate(PATAS): r = ((j * 5) % 8) / 8; u = S(1.35 + .5 * r, 2.0 + .5 * r, t); te = sum(math.exp(-((t - c) / .05) ** 2) for c in (1.15 + .2 * r, 1.7 + .3 * r)); p[k_ + '_a'] += 26 * u + 9 * te; p[k_ + '_b'] += 40 * u - 26 * te; p[k_ + '_d'] += 20 * u
        for i in range(9): c = 1.25 + .16 * ((i * 4) % 9); w = 1 - S(c, c + .10, t); w = max(.02, w); p[f'e{i + 1}_ex'], p[f'e{i + 1}_ey'], p[f'e{i + 1}_ez'] = w, w, w
        w = 1 - .97 * S(2.35, 3.05, t); p['bl_w'] = w; mira_o(p, 30 * math.sin(9 * t) * (1 - S(1.0, 1.6, t)), -12 * S(.9, 1.3, t))
        if t * RIT >= T0 and MUERTE:
            u = min((t * RIT - T0) * 30, len(MUERTE['l'][0]) - 1.0); a = int(u); b = min(a + 1, len(MUERTE['l'][0]) - 1); w = u - a; p['_sueltas'] = {'valva_' + l: (MUERTE[l][0][a] * (1 - w) + MUERTE[l][0][b] * w, ma.slerp(MUERTE[l][1][a], MUERTE[l][1][b], w), 1.0) for l in 'lr'}
    CL = [(0, b1), (.12, dict(z=-.10, y=.040, cabeceo=-9, pecho=8, va=.12, tiembla=3, **cola(164, 142, 112, 72, 26, -34), **pin(y=36, p=36, c=-12, a=54), **bo(30, -12))), (.45, dict(y=-.03, z=-.11, guinada=9, va=.05, tiembla=4, **cola(150, 128, 104, 74, 40, 0))), (.70, dict(y=-.06, guinada=-4, tiembla=6, va=.10, **cola(146, 122, 96, 60, 16, -40))), (.95, dict(y=.030, cabeceo=-8, tiembla=0, va=1.12, **cola(120, 104, 92, 80, 66, 50), **pin(y=40, p=44, c=-16, a=58), **{**sue(20, 48, 26, 10, 4), **{k_ + '_s': 0 for k_ in PATAS}})), (1.30, dict(y=-.120, cabeceo=2, va=1.0, **cola(150, 140, 128, 114, 100, 84), w1=10, w2=8, **pin(y=30, p=2, c=-6, a=34), **{k_ + '_s': .6 for k_ in PATAS})), (1.60, dict(y=-.235, alabeo=4, **cola(176, 168, 158, 146, 134, 120), w1=24, w2=22, w3=14, **pin(y=28, p=-3, c=2, a=18), **{k_ + '_s': 1 for k_ in PATAS})), (1.95, dict(y=-.245, w1=32, w2=32, w3=26, w4=20, w5=14, w6=8, **cola(196, 188, 182, 180, 178, 172), **pin(y=24, p=-6, c=10, a=10))), (3.4, dict(y=-.248, alabeo=4, guinada=-4, va=1.0, w1=33, w2=34, w3=28, w4=22, w5=16, w6=12, **cola(197, 188, 182, 180, 179, 174), **pin(y=22, p=-7, c=14, a=6), **bo(4, 0)))]
    h('morir_1', 3.4, ma.Gesto(3.4, CL, [], b1, extra=f), 0, fps=24, ev={'suelta': .95, 'toca_1': MUERTE.get('t1', 1.5) / RIT, 'toca_2': MUERTE.get('t2', 1.7) / RIT, 'apaga': 2.70})
def cae_valvas(E, L, M):
    """La caída de verdad de cada mitad: masa, giro y golpes contra el piso. Llena MUERTE con dónde va el hueso en cada cuadro. La izquierda queda como un cuenco y la derecha boca abajo: se prueban tiros hasta que caiga así."""
    k = M.k; P = {l: np.concatenate([p.V for p in L if p.nombre == 'valva' and p.hueso == 'valva_' + l]) for l in 'lr'}; y0 = .030 * k; fin = []; TIROS = dict(l=[((2.3, 2.8, .5), (.9, .4, -1.4)), ((2.2, 2.4, .7), (.5, .3, -.7)), ((2.4, 3.0, .3), (1.2, .2, -2.2))], r=[((-2.5, 3.3, -.8), (.5, -.7, 4.4)), ((-2.6, 3.6, -.6), (.3, -.5, 5.2)), ((-2.4, 3.8, -.9), (.6, -.4, 6.0)), ((-2.5, 3.5, -.7), (-.4, .4, 3.6)), ((-2.3, 3.0, -.8), (.2, -.9, 5.8))])
    for l, sg, quiere in (('l', 1, -1), ('r', -1, 1)):
        A = E.pos('valva_' + l); a1, a2, a3 = ejes_valva(sg); q = 1.12; G = al.en_eje(a1, gr(AX * q)) @ al.en_eje(a2, gr(AZ * (q * .6 + .4))) @ al.en_eje(a3, gr(AY * q)); c = P[l].mean(0); O = A + v3(0, y0, -.11 * k); x0 = O + G @ (c - A); mejor = None
        for v0, w0 in TIROS[l]:
            X, Gs = al.piso_plano(P[l] - c, 3.4 * RIT - .95 * RIT + .2, x0, G, v3(v0), v3(w0), fps=30, rebota=.22, roza=.45, bolas=[(v3(0, .20 * k, -.28 * k), .27 * k), (v3(0, .20 * k, .20 * k), .24 * k)], freno=.55); arriba = float((Gs[-1] @ v3(sg * .7, .7, 0))[1]) * quiere
            if mejor is None or arriba > mejor[0]: mejor = (arriba, X, Gs)
            if arriba > .8: break
        _, X, Gs = mejor; MUERTE[l] = (np.array([x + g @ (A - c) for x, g in zip(X, Gs)]), Gs); lo = np.array([((P[l] - c) @ g.T + x)[:, 1].min() for x, g in zip(X, Gs)]); i = int(np.argmax(lo < .05)); MUERTE['t1' if l == 'l' else 't2'] = .95 * RIT + i / 30; fin.append((l, i, [round(float(v), 2) for v in X[-1]], round(float((Gs[-1] @ v3(sg * .7, .7, 0))[1]), 2)))
    print('  las mitades caen', fin)
def vacio(E, L, Q):
    """Lo que queda de ella: las dos mitades donde cayeron, quietas, con la arena que se les metió."""
    c = {q['n']: q for q in Q}['morir_1']; O, R = al.pose(E, c, len(c['q']) - 1); F = cb.Esqueleto(); F.pon('pelvis', None, (0, .30, 0)); ps = []
    for l in 'lr': i = E['valva_' + l]; F.pon('valva_' + l, 'pelvis', O[i])
    F.cerrar(); J_ = sb.Junta(F); are = hexa('#a08055')
    for p in L:
        if p.nombre not in ('valva', 'tajo', 'signo'): continue
        i = E[p.hueso]; V = (p.V - E.a[i]) @ R[i].T + O[i]; N = p.N @ R[i].T; w = np.clip(sua(.30, .95, N[:, 1]) * sua(.75, .10, V[:, 1]) + .5 * sua(.16, .02, V[:, 1]), 0, 1) * (.75 + .5 * ru(V, 4, 2, 3)); col = capa(p.col, are, .85 * np.clip(w, 0, 1)); m = p.mat.copy(); m[:, 0] = np.clip(m[:, 0] + .4 * w, .2, .95); m[:, 1] *= 1 - .8 * np.clip(w, 0, 1); m[:, 3] = 0; J_.pone(V, N, p.T, col, m, p.hueso, 0, 0, p.T2, p.nombre)
    K = [dict(n='quieto', dur=.2, fps=15, bucle=True, ev={}, zancada=None, raiz=np.zeros((4, 3)), q=np.tile(np.array([0, 0, 0, 1.0]), (4, 3, 1)))]; d = dict(id='caparazon_vacio', talla=1.0, alto=1.6, peso=3.0, nota='Lo que queda de la Reina: las dos mitades donde cayeron en morir_1, para cuando se vuelve a la cueva. Se pone en el mismo punto y con el mismo rumbo que ella.', cortes=False, variantes=[], cadenas=[], luces={}, acciones=dict(quieto=dict(clip='quieto', mezcla=0)), marchas=[])
    al.guarda(f'{cb.SALIDA}/caparazon_vacio.c3d', 'caparazon_vacio', 1.6, cb.juntar(J_.L), F, K, extra=dict(cadenas=[], variantesDe=[], peso=3.0)); cb.escribir_ficha('caparazon_vacio', d); print('caparazon_vacio', sum(len(p.V) for p in J_.L), 'puntos'); return F, J_.L

# ------------------------------------------------------------------ la ficha y el archivo
def ficha(E, Q):
    ac = lambda c, m, **k_: dict(clip=c, mezcla=m, **k_); z = lambda n: round(Q[n]['zancada'], 3); v = lambda n: round(Q[n]['zancada'] / Q[n]['dur'], 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=3.0, giraMax=1.1, nota='La jefa de la cueva: 3,95 m con la cola en guardia y seis de la pinza a la cola. El caparazón son dos medias campanas (huesos valva_l y valva_r). Adentro, nueve ojos que siguen al que se mueve.', cortes=False, notaCortes='morir_1 entero, y después queda `caparazon_vacio`', variantes=[dict(n='reina', grupos=[1], peso=1)],
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 7)], rigidez=900, peso=.25, viento=0, freno=.40)], luces=dict(luz_blando=dict(color=[3.6, 1.75, .55], alcance=11), luz_cola=dict(color=[.55, 1.25, .22], alcance=5)), mira=dict(huesos={f'vista_{i + 1}': .85 for i in range(9)}, giroMax=70, alzaMax=30),
        acciones=dict(quieto=ac('quieto', .25), espera=[ac('quieto_2', .3, cada=[8, 18], nota='se limpia una pinza')], alerta=ac('alerta', .1, nota='choca las pinzas dos veces (choca, choca_2)'), atacar=[ac('atacar_1', .1, prob=3, nota='el aguijón por encima del caparazón'), ac('atacar_2', .1, prob=3, nota='las pinzas'), ac('atacar_3', .1, prob=1, nota='agarra y clava dos veces')], embestir=ac('embestir', .1), mazazo=ac('mazazo', .1, nota='las dos pinzas al piso (golpe)'), sacude=ac('sacude', .08), abrir=ac('abrir', .06, sigue='abierta', nota='evento abre'), abierta=ac('abierta', .15), cerrar=ac('cerrar', .05, nota='evento cierra: el portazo'), llamar=ac('llamar', .15, nota='entreabre y vibra (llama, cierra)'), girar=[ac('girar_l', .15, nota='zancada en grados por ciclo'), ac('girar_r', .15)], surgir=ac('surgir', 0, nota='sale de la arena (asoma, sale)'), dormida=ac('dormida', 0), despertar=ac('despertar', 0, nota='suena la punta de la cola, se alza y cierra de un portazo'), comer=ac('comer', .3), herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .15, nota='abierta y sin fuerza'), morir=[ac('morir_1', .06, queda=True, nota='suelta, toca_1, toca_2, apaga')]),
        marchas=[dict(clip='acechar', zancada=z('acechar'), natural=v('acechar'), hasta=1.9), dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.6), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.6)], mezclaMarchas=.2)
HUESOS = ['pelvis', 'lomo_2', 'panza_1', 'panza_2', 'blando', 'luz_blando', 'luz_cola', 'valva_l', 'valva_r', 'vista_1'] + [f'cola_{i}' for i in range(1, 7)] + [f'pinza_{l}_{i}' for l in 'lr' for i in (1, 2, 3, 4)]
CLIPS = ['quieto', 'quieto_2', 'surgir', 'alerta', 'caminar', 'correr', 'acechar', 'atacar_1', 'atacar_2', 'atacar_3', 'embestir', 'comer', 'herido_f', 'herido_b', 'aturdido', 'sacude', 'mazazo', 'abrir', 'abierta', 'cerrar', 'llamar', 'girar_l', 'girar_r', 'dormida', 'despertar', 'morir_1']
def exportar(E, L, M):
    cae_valvas(E, L, M); Q, B, _ = clips(E, M); vacio(E, L, Q); return sb.entrega(ID, ALTO, E, L, Q, ficha(E, {q['n']: q for q in Q}), HUESOS, CLIPS, hundido=.07, tope=1500, perdona=('pesa más',))

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'; M = eg.Med(**MIA)
    if q in ('ver', 'exportar') and 'misma' not in sys.argv: E, L = malla(); sb.guarda_pasta(ruta, E, L)
    elif q != 'comprobar': E, L = sb.saca_pasta(ruta)
    if q == 'ver':
        P = cb.juntar(L); sb.cuenta(L, VARIANTES); print(len(E), 'huesos'); B = eg.bicho(E, M, suelta(), pistas=[('luz_blando', 'luz')], escalas=[('blando', 'bl')]); c = al.hornear(B, 'x', .1, lambda t: antes(dict(va=1.0, **pin(y=10, p=6, c=0, e=0, m=0, n=0, g=0, a=20)), 0, False)); Vq, Nq = al.puesta(E, P, c, 0)
        I = [cb.foto(P, az, el, 128, (700, 600), (0, 1.75, .2), 2, lu, **(dict(V=Vq, N=Nq) if ab else {})) for az, el, lu, ab in ((35, 24, 'desierto', 0), (155, 28, 'desierto', 0), (40, 24, 'cueva', 0), (35, 30, 'desierto', 1), (120, 32, 'cueva', 1), (0, 55, 'cueva', 1))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/rei_ver.png')
    if q == 'clips': cae_valvas(E, L, M); Q, B, X = clips(E, M); eg.ver_clips(E, L, M, Q, B, X, sys.argv[2], [1], 'rei', *(float(a) for a in sys.argv[3:5] if a != 'misma'), ppm=104, tam=(250, 200))
    if q == 'exportar': sys.exit(0 if exportar(E, L, M) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
