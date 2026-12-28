"""El enterrado de Santa Oria (zombi): salió de su fosa hace una hora. Hueso bajo la piel empapada, un costado abierto con las costillas al aire, el hombro izquierdo caído por el peso de la mortaja y ese brazo más
largo e hinchado, la quijada desencajada que sostiene la venda de los muertos, los ojos lechosos y el sello de lacre de la abadía en el pecho.

    $PY zombi.py carne | tela | armar | clips | exportar [h]      (cada paso deja lo suyo en la carpeta de paso; `exportar` escribe acto1/cuerpos/zombi.c3d)

Grupos: 1 cabeza de hombre, 2 cabeza de mujer, 3 antebrazo derecho entero, 4 muñón con el hueso, 5 mortaja larga, 6 mortaja rota, 7 vendas del pecho, 8 terrones y raíces."""
import sys, math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qeje, sm, mez, rn, cel, Masa, ondas, campo_de, cae, tira, junta, camino, u_rot, tapa, mirar, ETI, crudo
D = f'{C.TMP}/zombi'; C.os.makedirs(D, exist_ok=True)
ESC = 0.95; KC = 1.24                                                                                  # talla del cuerpo y de la cabeza
SALE = f'{C.RAIZ}/acto1/cuerpos/zombi.c3d'

# ---------------------------------------------------------------- el esqueleto y la postura en que se esculpe
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.10, lowerarm_l=1.17, upperarm_r=1.03, lowerarm_r=1.06)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    q = g('pelvis', cu.X_, 5); q = g('pelvis', cu.Z_, -4)
    for b, x, z, y in (('spine_01', 6, -4, 0), ('spine_02', 11, -5, 3), ('spine_03', 13, -4, 5), ('neck_01', 14, 6, 0), ('Head', -57, 12, -6), ('clavicle_l', 5, -18, 0), ('clavicle_r', 0, -13, 16)): q = g(b, cu.X_, x); q = g(b, cu.Z_, z); q = g(b, cu.Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r)
    q = A('upperarm_l', (0.23, -0.96, 0.10)); q = A('lowerarm_l', (0.12, -0.95, 0.28)); q = A('hand_l', (0.03, -0.96, 0.28)); q = A('upperarm_r', (-0.46, -0.78, 0.16)); q = A('lowerarm_r', (0.00, -0.42, 0.91), 18); q = A('hand_r', (0.10, -0.62, 0.78))
    e.q = q; alto = 0.104 * ESC; r = np.array([0, -0.055, -0.02])                                      # los pies al piso
    for s, x, z, yaw, polo in (('l', 0.145, -0.13, 30, (0.38, 0, 1)), ('r', -0.125, 0.10, -8, (-0.10, 0, 1))):
        q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([x, alto, z]), polo, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base
def huesos_completos():
    """El esqueleto del juego: el de la postura más la quijada, la mortaja, la soga y el pelo."""
    e, base = esqueleto(); c = C.Carne(e.copia(), base, ESC); h, R = marco_cabeza(c); e.agrega('quijada', 'Head', h(BISAGRA), e.mundo()[1][e.i['Head']]); Z = np.load(f'{D}/mortaja.npz'); nu, nv = Z['n']; P = Z['V'].reshape(nu, nv, 3); fv = Z['fv']
    def linea(u, vs): return np.array([P[int(round(u * (nu - 1))), int(round(v * (nv - 1)))] for v in vs])
    for i, u in enumerate(CADENAS['atras'][0]): e.cadena(f'tela_{"abcd"[i]}', 'pelvis', linea(u, np.interp(np.linspace(0, 1, CADENAS['atras'][1] + 1), [0, 1], [fv[8], 0.985])))
    for i, u in enumerate(CADENAS['frente'][0]): e.cadena(f'tela_{"fg"[i]}', 'pelvis', linea(u, np.interp(np.linspace(0, 1, CADENAS['frente'][1] + 1), [0, 1], [fv[2], 0.02])))
    s = np.load(f'{D}/soga.npz')['cabo']; e.cadena('tela_soga', 'pelvis', s[[0, len(s) // 2, -1]])
    pe = np.load(f'{D}/pelo.npz')['ejes']
    for i, n in enumerate('abc'): e.cadena(f'pelo_{n}', 'Head', pe[i])
    return e
CADENAS = dict(atras=((0.04, 0.34, 0.66, 0.96), 5), frente=((0.18, 0.80), 3))                          # dónde va cada cadena de la mortaja (a lo ancho) y cuántos huesos lleva

# ---------------------------------------------------------------- la cabeza (medidas de persona: Y arriba, mira a +Z, el origen entre los ojos y las orejas)
BISAGRA = (0, -0.012, 0.002)
def marco_cabeza(c): o = c.w('Head', (0, 1.700, 0.012)); R = c.giro_w('Head'); return (lambda p, s=1: o + (np.array(p, float) * np.array([s, 1, 1]) * KC * c.e) @ R.T), R
def marco_quijada(c, abre=30, lado=9, corre=0.007):
    h, R = marco_cabeza(c); J = f.rot((0, 1, 0), math.radians(lado)) @ f.rot((0, 0, 1), math.radians(lado * 0.6)) @ f.rot((1, 0, 0), math.radians(abre)); b = np.array(BISAGRA); return (lambda p, s=1: h((np.array(p, float) * np.array([s, 1, 1]) - b) @ J.T + b + np.array([corre, 0, 0]))), R @ J
def craneo(c, mujer=False):
    h, R = marco_cabeza(c); e = KC * c.e * (0.95 if mujer else 1); H = lambda p, r, s=1, **k: c.huevo(h(p, s), np.array(r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.array(r) * e, **k)
    H((0, .026, -.016), (.0725, .0880, .0960), k=.03); H((0, .040, .036), (.0590, .0520, .0480), k=.045); H((0, .020, -.066), (.0560, .0560, .0400), k=.040); H((0, -.034, .020), (.0540, .0500, .0600), k=.040)
    for s in (1, -1):
        T(((.0050, .0110, .0830), (.0200, .0165, .0850), (.0400, .0190, .0755), (.0590, .0110, .0480)), (.0095, .0110, .0100, .0060), s, k=.026)                                    # la ceja, un solo arco grueso
        T(((.0250, -.0250, .0720), (.0460, -.0225, .0650), (.0655, -.0120, .0360), (.0760, -.0030, -.0040)), (.0110, .0135, .0110, .0070), s, k=.024)                                  # el pómulo
        H((.0860, .0330, .0300), (.0170, .0330, .0360), s, k=.034, op=QUITA); H((.0630, -.0540, .0520), (.0230, .0300, .0380), s, k=.026, op=QUITA)                                    # la sien y el cachete hundidos
        H((.0335, -.0035, .0880), (.0225, .0185, .0250), s, k=.013, op=QUITA, tag=9)                                                                                                    # la cuenca
        H((.0335, -.0030, .0600), (.0168, .0160, .0160), s, k=.005, capa=5, tag=9); c.huevo(h((.0335, -.0066, .0800), s), np.array((.0170, .0070, .0140)) * e, R @ f.rot((0, 0, 1), -.20 * s), k=.003, op=QUITA, capa=5, tag=4)
        H((.0790, -.0050, -.0180), (.0068, .0270, .0165), s, k=.010); H((.0865, -.0020, -.0140), (.0062, .0165, .0095), s, k=.005, op=QUITA, tag=9)
    c.junta(5, 0, k=.004)
    for s in (1, -1): H((.0335, -.0030, .0600), (.0142, .0142, .0142), s, k=.0, tag=3)
    if mujer:
        T(((0, .0120, .0800), (0, -.0120, .0940), (0, -.0290, .1040)), (.0070, .0070, .0082), k=.014)
        for s in (1, -1): H((.0088, -.0345, .0930), (.0055, .0058, .0090), s, k=.008); H((.0060, -.0400, .0980), (.0030, .0030, .0050), s, k=.002, op=QUITA, tag=4)
    else:                                                                                              # la nariz comida: queda el hueso de arriba y el agujero en punta
        T(((0, .0120, .0800), (0, -.0070, .0910)), (.0080, .0066), k=.014); H((0, -.0300, .0760), (.0190, .0200, .0140), k=.012)
        for s in (1, -1): H((.0068, -.0265, .0920), (.0062, .0125, .0130), s, k=.004, op=QUITA, tag=4, ru=(.0020, 110, 3 + s))
    H((0, -.0520, .0500), (.0345, .0190, .0370), k=.022); T([(math.sin(a) * .0320, -.0590, .0480 + math.cos(a) * .0380) for a in np.radians(np.linspace(-72, 72, 9))], .0054, k=.012)     # el maxilar y la encía
    H((0, -.0790, .0580), (.0290, .0170, .0370), k=.006, op=QUITA, tag=4)
    for i in range(10):                                                                                # los dientes de arriba
        if i == 2 or (mujer and i in (1, 8)): continue
        a = math.radians(-63 + 14 * i); l = (.0100, .0105, 0, .0120, .0105, .0110, .0118, .0060, .0100, .0095)[i]; q = np.array([math.sin(a) * .0325, -.0635, .0480 + math.cos(a) * .0395]); c.tubo([h(q), h(q + [0, -l * .65, 0]), h(q + [0, -l, -.0015])], np.array([.0044, .0047, .0030]) * e, k=.0015, tag=6)
    return h
def quijada(c, mujer=False):
    j, RJ = marco_quijada(c, *((17, 4, 0.002) if mujer else (38, 11, 0.008))); e = KC * c.e * (0.94 if mujer else 1); q = lambda P, r, s=1, **k: c.tubo([j(p, s) for p in P], np.array(r) * e, **k)
    for s in (1, -1): q(((.0610, -.0140, .0000), (.0600, -.0460, -.0020), (.0540, -.0780, .0100), (.0360, -.0980, .0480), (.0130, -.1080, .0780)), (.0110, .0145, .0160, .0150, .0150), s, k=.022)
    c.huevo(j((0, -.1080, .0800)), np.array((.0240, .0165, .0150)) * e, RJ, k=.018); c.huevo(j((0, -.0940, .0400)), np.array((.0360, .0130, .0400)) * e, RJ, k=.018); q([(math.sin(a) * .0300, -.0880, .0450 + math.cos(a) * .0380) for a in np.radians(np.linspace(-72, 72, 9))], [.0070] * 9, k=.010)
    c.huevo(j((0, -.0770, .0430)), np.array((.0270, .0160, .0360)) * e, RJ, k=.008, op=QUITA, tag=4)
    for i in range(9):
        if i in (2, 5): continue
        a = math.radians(-60 + 15 * i); p = np.array([math.sin(a) * .0300, -.0835, .0450 + math.cos(a) * .0385]); c.tubo([j(p), j(p + [0, .0070, 0]), j(p + [0, .0105, -.001])], np.array([.0042, .0044, .0028]) * e, k=.0015, tag=6)
    c.huevo(j((.004, -.0870, .0480)), np.array((.0180, .0080, .0300)) * e, RJ @ f.rot((1, 0, 0), .20), k=.006, tag=7); return j                                          # la lengua negra
def cabeza(c, mujer=False):
    C.cuello_seco(c); h = craneo(c, mujer); j = quijada(c, mujer); e = KC * c.e; R = marco_cabeza(c)[1]
    for s in ((1, -1) if not mujer else ()):                                                           # la piel de los cachetes estirada, con sus desgarros
        for a, b, r in (((.066, -.016, .026), (.058, -.066, .010), .0100), ((.057, -.028, .046), (.050, -.082, .030), .0066)) if s > 0 else (((.066, -.016, .026), (.058, -.066, .010), .0100),): c.cap(h(a, s), j(b, s), r * e, r * e, k=.012, chata=(R[:, 0], 2.2))
    for s in ((1, -1) if mujer else ()): c.cap(h((.060, -.020, .036), s), j((.052, -.078, .026), s), .011 * e, .011 * e, k=.016, chata=(R[:, 0], 1.8))
    c.cap(h((0, -.060, -.030)), c.w('neck_01', (0, 1.560, -0.020)), .040 * e, .046 * c.e, k=.04); return h, j

# ---------------------------------------------------------------- la carne
HUECO = dict(c=(-0.116, 1.290, 0.048), r=(0.062, 0.094, 0.090)); GB = {1: (1.52, 1.86), -1: (1.46, 1.52)}   # el costado abierto (su derecha, adelante) y lo grueso de cada brazo: el izquierdo, hinchado
def cuerpo(cuello=True, antebrazo_d=True):
    esq, base = esqueleto(); c = C.Carne(esq, base, ESC); C.tronco_seco(c, 1.08); w = c.w; R3 = c.giro_w('spine_03')
    if cuello: C.cuello_seco(c)
    # el costado abierto: se saca la piel y el relleno, y quedan cuatro costillas grandes cruzando lo oscuro
    c.huevo(w('spine_03', HUECO['c']), np.array(HUECO['r']) * ESC, R3 @ f.rot((0, 0, 1), 0.10), k=0.006, op=QUITA, tag=4, ru=(0.018, 32, 5)); c.huevo(w('spine_03', (-0.060, 1.300, 0.000)), np.array([0.066, 0.082, 0.068]) * ESC, R3, k=0.010, op=QUITA, tag=4)
    for i in range(4):
        t = i / 3; y = 1.376 - 0.053 * i; P = [(-(0.127 + 0.010 * t) * math.sin(a), y - 0.034 * math.sin(a) + 0.022 * max(0, math.cos(a)) * t, -0.014 + (0.098 + 0.004 * t) * math.cos(a)) for a in np.radians(np.linspace(130, 20, 9))]
        c.tubo([w('spine_03', p) for p in (P[:6] if i == 2 else P)], np.linspace(0.0145, 0.0120, 6 if i == 2 else 9) * ESC, k=0.004, tag=8)                                        # una está partida
    C.brazo_seco(c, 1, *GB[1]); C.brazo_seco(c, -1, *GB[-1], hasta=1.0 if antebrazo_d else 0.0)
    for s in (1, -1): C.pierna_seca(c, s, 1.46); C.pie_desnudo(c, s, 1.30)
    C.mano(c, 1, ((14, 10, 24, 18), (5, 12, 28, 20), (-5, 16, 32, 22), (-15, 20, 34, 24), 0), g=1.62, gordo=1.20)
    if antebrazo_d: C.mano(c, -1, g=1.52, gordo=1.16)
    return c
def munon():
    """El antebrazo que falta: un tercio de carne deshilachada y los dos huesos afuera."""
    esq, base = esqueleto(); c = C.Carne(esq, base, ESC); C.brazo_seco(c, -1, *GB[-1], hasta=0.36); m = c.m; L = c.largo('lowerarm', -1); E = m('lowerarm', (0, 0.42, 0), -1); A = c.giro_m('lowerarm', -1)
    c.huevo(E, np.array([0.044, 0.030, 0.042]) * ESC, A, k=0.006, op=QUITA, tag=7, ru=(0.016, 60, 9))
    c.tubo([m('lowerarm', p, -1) for p in ((-.012, .10, -.004), (-.010, .52, -.008), (-.008, .80, -.010))], [.0150, .0135, .0120], k=.004, tag=8); c.tubo([m('lowerarm', p, -1) for p in ((-.008, .80, -.010), (-.003, .93, -.008))], [.0120, .0035], k=.003, tag=8)
    c.tubo([m('lowerarm', p, -1) for p in ((.012, .10, .004), (.012, .55, .010))], [.0150, .0125], k=.004, tag=8); c.tubo([m('lowerarm', p, -1) for p in ((.012, .55, .010), (.017, .66, .012))], [.0125, .0045], k=.003, tag=8)
    for a, b, r in (((.030, .28, .010), (.042, .52, .026), .008), ((-.028, .28, .012), (-.040, .50, .004), .007), ((.004, .30, .034), (.002, .58, .044), .0075)): c.tubo([m('lowerarm', a, -1), m('lowerarm', b, -1)], [r * 1.3, r * .4], k=.012, tag=7)
    c.cap(m('upperarm', (0, .93, 0), -1), m('upperarm', (0, 1, 0), -1), 0.0255 * ESC * 1.46, k=.02); return c

# ---------------------------------------------------------------- la mortaja: una sábana de lino echada sobre el hombro izquierdo. Adelante cae hasta la rodilla; atrás cruza la espalda, da la vuelta a la cadera y arrastra
FILAS = [[(-.05, .50, .22), (.03, .47, .26), (.11, .45, .27), (.19, .47, .22), (.27, .50, .11)], [(-.03, .72, .160), (.035, .71, .180), (.10, .70, .180), (.17, .71, .135), (.225, .72, .04)], [(-.015, .935, .125), (.035, .93, .13), (.085, .925, .115), (.135, .92, .070), (.165, .915, .00)],
         [(.055, 1.11, .205), (.09, 1.11, .205), (.13, 1.105, .19), (.175, 1.095, .15), (.215, 1.08, .085)], [(.105, 1.255, .265), (.135, 1.25, .26), (.165, 1.245, .24), (.20, 1.235, .205), (.235, 1.22, .155)], [(.160, 1.335, .150), (.180, 1.325, .135), (.200, 1.312, .118), (.222, 1.297, .100), (.245, 1.28, .080)],
         [(.09, 1.30, .015), (.125, 1.27, -.015), (.16, 1.235, -.035), (.20, 1.20, -.045), (.24, 1.165, -.03)], [(-.055, 1.12, -.02), (.01, 1.09, -.085), (.075, 1.06, -.115), (.14, 1.03, -.105), (.195, 1.00, -.055)], [(-.160, .95, .055), (-.135, .94, -.05), (-.02, .93, -.140), (.09, .92, -.125), (.165, .91, -.04)],
         [(-.21, .72, .13), (-.20, .70, -.05), (-.04, .68, -.20), (.11, .68, -.20), (.22, .69, -.09)], [(-.24, .40, .06), (-.21, .38, -.16), (-.03, .36, -.32), (.13, .36, -.33), (.26, .38, -.22)], [(-.24, .06, -.16), (-.17, .04, -.34), (.00, .03, -.46), (.15, .03, -.46), (.27, .05, -.38)], [(-.15, .02, -.42), (-.07, .02, -.56), (.04, .02, -.66), (.15, .02, -.66), (.25, .02, -.56)]]
PISO = (np.array([[-3, 0, -3], [-3, 0, 3], [3, 0, 3], [3, 0, -3.0]]), np.array([[0, 1, 2], [0, 2, 3]]))
def solido():
    c = cuerpo(cuello=False); V, N, T, _ = c.malla(0.008, 14000); return V, T, (lambda P: C._puntos(P, 0.004, *c.tabla())[:2])
def mortaja(nu=38, nv=120, cuadros=46):
    Vs, Ts, campo = solido(); P, fu, fv = C.lamina(FILAS, nu, nv); V = P.reshape(-1, 3); Q, T = C.caras(nu, nv); u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); u, v = u.ravel(), v.ravel()
    N = f.normales_malla(V, T); q = campo(V + N * 0.01)[0] - campo(V - N * 0.01)[0]; N = N * np.sign(np.median(q)); hom, cin1, cin2 = fv[5], fv[2], fv[8]
    # los pliegues con que nace: pocos y grandes, más hondos hacia el ruedo
    lejos = np.minimum(np.abs(v - hom) / 0.10, 1) * (0.35 + 0.65 * np.minimum(np.minimum(np.abs(v - cin1), np.abs(v - cin2)) / 0.05, 1)); amp = 0.003 + 0.012 * lejos + 0.017 * sm(fv[8], fv[10], v) + 0.011 * sm(fv[2], fv[0], v)
    on = np.where(v > hom, 4.2, 2.6); V = V + N * (amp * np.sin(u * 2 * math.pi * on + 0.9 * np.sin(v * 5 + 1) + 1.6 * rn(np.stack([u * 1.4, v * 3, u * 0], 1), 1, 3)))[:, None]; V[:, 1] = np.maximum(V[:, 1], 0.014); V = C.aparta(V, campo, 0.014)
    fijo = np.zeros(len(V)); d = 1.0 / (nv - 1); fijo[(np.abs(v - hom) < 1.6 * d) & (u > 0.05) & (u < 0.95)] = 1.0; fijo[np.abs(v - cin1) < 0.6 * d] = 1.0; fijo[np.abs(v - cin2) < 0.6 * d] = 1.0; fijo[v > 1 - 1.5 * d] = 1.0          # el hombro, la cintura (la soga) y la punta que arrastra
    W = C.suelta({'m': dict(V=V, quads=Q, fijo=fijo, masa=0.42, doblez=2.4, tension=22, corte=8, dist=0.008, aire=1.4)}, [(Vs, Ts), PISO], cuadros, [((0.05, 0, -1), 1.6, 0.4)])['m']
    # lo que quedó arrugado entre el hombro y la cintura se plancha un poco: de lejos es ruido
    from scipy.ndimage import gaussian_filter; W = W.reshape(nu, nv, 3); S = np.stack([gaussian_filter(W[:, :, k], (1.5, 1.8), mode='nearest') for k in range(3)], -1); k = (sm(fv[1], fv[2], np.linspace(0, 1, nv)) * (1 - sm(fv[7], fv[9], np.linspace(0, 1, nv))) * 0.9 + 0.1)[None, :, None]; W = (W * (1 - k) + S * k).reshape(-1, 3); W = C.aparta(W, campo, 0.010)
    np.savez(f'{D}/mortaja.npz', V=W, V0=V, u=u, v=v, T=T, n=(nu, nv), fv=fv, fu=fu); return W, T
def corte_largo(u, v, fv):
    """Dónde hay tela (mayor que 0): el ruedo rasgado en tiras, los cantos comidos y unos agujeros."""
    at = v > fv[5]; g = np.minimum(u - 0.012 - 0.016 * ondas(v, 22, 1), 0.985 - 0.018 * ondas(v, 19, 2) - u) * 0.6
    fin = 0.985 - 0.085 * (0.5 + 0.5 * ondas(u, 5.0, 3)) - 0.035 * np.abs(ondas(u, 17.0, 4)); ini = 0.012 + 0.050 * (0.5 + 0.5 * ondas(u, 6.0, 5)) + 0.020 * np.abs(ondas(u, 20.0, 6)); g = np.minimum(g, np.where(at, fin - v, v - ini))
    for a, v0, an in ((0.17, 0.780, .020), (0.40, 0.700, .026), (0.63, 0.800, .018), (0.83, 0.735, .022)): k = v - v0; g = np.where(at, np.minimum(g, np.abs(u - a - 0.02 * ondas(v, 9, int(a * 90))) - an * np.clip(k / 0.16, -1, 1.3)), g)          # los tajos que suben desde el ruedo
    for a, v0, an in ((0.36, fv[1] * 0.90, .030), (0.70, fv[1] * 0.72, .034)): k = v0 - v; g = np.where(at, g, np.minimum(g, np.abs(u - a - 0.02 * ondas(v, 9, int(a * 70))) - an * np.clip(k / 0.07, -1, 1.3)))
    for a, b, ra, rb, s in ((0.52, 0.655, .050, .020, 7), (0.24, 0.610, .034, .013, 8), (0.76, 0.690, .040, .016, 9), (0.50, 0.840, .045, .014, 10), (0.55, fv[1] * 0.98, .06, .012, 11)): q = np.sqrt(((u - a) / ra) ** 2 + ((v - b) / rb) ** 2) + 0.55 * rn(np.stack([u * 20, v * 60, u * 0 + s], 1), 1, s); g = np.minimum(g, (q - 1) * 0.02)
    return g
def corte_roto(u, v, fv):
    """La mortaja del que perdió el brazo: una falda en jirones y una sola tira que sube al hombro."""
    at = v > fv[5]; g = corte_largo(u, v, fv); sube = np.where(at, fv[8] - v, v - fv[2]); tira = 0.16 - np.abs(u - np.where(at, 0.40 + 0.5 * (fv[8] - v), 0.45)) + 0.03 * ondas(v, 16, 21); g = np.minimum(g, np.maximum(-sube * 1.0 + 0.012, tira))
    fin = fv[9] + 0.005 + 0.115 * np.clip(0.5 + 1.1 * ondas(u, 4.2, 23), 0, 1) - 0.045 * np.abs(ondas(u, 15.0, 24)); ini = fv[1] * 0.80 + 0.050 * ondas(u, 5.0, 25) + 0.030 * np.abs(ondas(u, 17.0, 26)); return np.minimum(g, np.where(at, fin - v, v - ini))

# ---------------------------------------------------------------- lo que lleva encima
def soga(Vb, Vt):
    """La soga de la cintura: dos vueltas por encima de la tela, el nudo y los dos cabos."""
    P = np.concatenate([Vb, Vt]); cx, cz = 0.0, -0.022; r = np.hypot(P[:, 0] - cx, P[:, 2] - cz); an = np.arctan2(P[:, 0] - cx, P[:, 2] - cz); fi = np.linspace(-math.pi, math.pi, 97)[:-1]; from scipy.ndimage import gaussian_filter1d as gf, maximum_filter1d as mf; L = []
    for y0, fase in ((0.925, 0.0), (0.951, 1.7)):
        y = y0 + 0.007 * np.sin(fi + fase) - 0.004 * np.cos(2 * fi); R = np.zeros(len(fi))
        for i, a in enumerate(fi): k = (np.abs(P[:, 1] - y[i]) < 0.016) & (np.abs((an - a + math.pi) % (2 * math.pi) - math.pi) < 0.05) & (r < 0.235); R[i] = r[k].max() if k.any() else 0.13
        R = gf(mf(R, 5, mode='wrap'), 1.6, mode='wrap') + 0.004; L.append(np.stack([cx + np.sin(fi) * R, y, cz + np.cos(fi) * R], 1))
    k = int(np.argmin(np.abs(fi - 0.62))); n = (L[0][k] + L[1][k]) / 2; s = u_([math.sin(0.62), 0, math.cos(0.62)]); q = np.array([s[2], 0, -s[0]]); n = n + s * 0.012
    nudo = C.curva([n + q * a + np.array([0, b, 0]) + s * d for a, b, d in ((-.026, .012, .000), (-.004, .026, .012), (.022, .008, .016), (.002, -.020, .012), (-.022, -.004, .020), (.004, .014, .026), (.020, -.012, .012))], 26)
    c1 = C.curva([n + s * .012, n + s * .026 + q * .012 + [0, -.05, 0], n + s * .026 + q * .020 + [0, -.16, 0], n + s * .020 + q * .012 + [0, -.31, 0]], 22); c2 = C.curva([n + s * .010 - q * .01, n + s * .022 - q * .020 + [0, -.05, 0], n + s * .024 - q * .030 + [0, -.13, 0], n + s * .018 - q * .026 + [0, -.23, 0]], 18); return L, nudo, (c1, c2)
def venda(campo, h, R):
    """La venda de los muertos: da la vuelta por la coronilla y por debajo de la quijada, y la sostiene."""
    th = np.linspace(0, 2 * math.pi, 73)[:-1]; w = np.linspace(-1, 1, 5); A, W = np.meshgrid(th, w, indexing='ij'); co = np.cos(A); zc = np.where(co > 0, 0.012 - 0.012 * co, 0.012 + 0.040 * np.maximum(-co, 0) ** 1.3) + 0.004 * np.sin(A * 3); an = 0.0250 * (1 + 0.14 * ondas(A, 3, 40)); o = np.stack([A * 0, A * 0 - 0.005, zc + W * an * np.where(co > 0, 1, 0.92)], -1); d = np.stack([np.sin(A), co, A * 0], -1); r = np.full(A.shape, 0.24)
    for _ in range(46): q = campo(h((o + d * r[..., None]).reshape(-1, 3)))[0].reshape(A.shape); r = r - (q - 0.0100 - 0.0020 * np.cos(W * 2.6) - 0.0016 * ondas(A * 1.0 + W * .3, 9, 44)) / (KC * ESC) * 0.8
    from scipy.ndimage import gaussian_filter; r = np.maximum(gaussian_filter(r, (1.3, 0.6), mode=('wrap', 'nearest')), r - 0.002); V = h((o + d * r[..., None]).reshape(-1, 3)); Q, T = C.caras(72, 5, True); N = C.normales_de(V, T); s = np.sign(((V - h((0, -.005, .01))) * N).sum(1).mean()); return V, N * s, T if s > 0 else T[:, ::-1], np.stack([A.ravel(), W.ravel()], 1)
def pelo_mujer(c, campo):
    """Pelo largo y empapado: gajos que nacen de la raya, le tapan media cara y cuelgan hasta el pecho."""
    h, R = marco_cabeza(c); r = np.random.default_rng(5); P, V, G, L = [], [], [], []
    for lado, n in ((1, 27), (-1, 19)):
        for i in range(n):
            t = i / (n - 1); z = .070 - .150 * t if lado > 0 else .030 - .110 * t; y = .108 - .9 * max(0, z - .02) ** 1.0 * .55 - 3.2 * max(0, -z - .03) ** 2; p = np.array([-.012 + lado * (.004 + .010 * (i % 2)), y, z]); d = np.array([lado * (1.0 if z < .045 else .55), -.10, (.50 if z > .035 else .10 if z > 0 else -.35) if lado > 0 else -.45]); P.append(h(p)); V.append(R @ d); G.append(0 if lado > 0 and t < .46 else 1 if lado > 0 else 2); L.append((.60 if G[-1] == 0 else .52 if G[-1] == 1 else .46) * (.82 + .30 * r.random()))
    G, L = np.array(G), np.array(L); X = cae(np.array(P), np.array(V), 0.72, 0.012, campo, 0.010 + 0.007 * r.random(len(P)), 0.62); k = C.Carne(c.esq, c.base, ESC); e = KC * ESC
    for x, l, g in zip(X, L, G):
        n = int(l / .012); q = x[:n:3]; q = q + np.stack([rn(q, 14, 60 + j) for j in range(3)], 1) * .006 * np.linspace(0, 1, len(q))[:, None]; u = np.linspace(0, 1, len(q)); k.tubo(q, .0128 * (1 - .62 * u ** 2.2) * (.9 + .25 * r.random()), k=.0045)
    k.huevo(h((0, .030, -.022)), np.array((.0765, .0890, .0960)) * e, R, k=.012); k.huevo(h((0, -.010, .060)), np.array((.074, .062, .060)) * e, R, k=.004, op=QUITA)
    eje = []
    for g in range(3): m = np.stack([X[i][:int(min(L[G == g]) / .012)] for i in np.nonzero(G == g)[0]]).mean(0); s0 = 15; eje.append(C.curva(m[s0:], 4))
    np.savez(f'{D}/pelo.npz', ejes=np.array(eje), X=X, G=G, L=L); return k, X, G
def sello(c, campo):
    """El lacre de la abadía sobre el esternón, con sus dos cintas."""
    p = c.w('spine_03', (-0.002, 1.418, 0.135)); n = c.giro_w('spine_03') @ u_([0, .25, 1.0])
    for _ in range(30): d, N = campo(p); p = p - n * (d[0] - 0.006) * .8
    x = u_(np.cross([0, 1.0, 0], n)); y = np.cross(n, x); R = np.stack([x, n, y], 1); k = C.Carne(c.esq, c.base, 1.0); a = np.linspace(0, 2 * math.pi, 15); r = .036 + .004 * np.sin(a * 3 + 1) + .003 * np.sin(a * 5)
    k.huevo(p + n * .004, (.041, .0105, .040), R, k=.004, ru=(.004, 60, 3), tag=1); k.tubo([p + n * .010 + x * math.cos(b) * q + y * math.sin(b) * q for b, q in zip(a, r)], .0072, k=.004, tag=1); k.huevo(p + n * .017, (.027, .0065, .027), R, k=.002, op=QUITA, tag=2)
    for d, l in ((x, .017), (y, .023)): k.cap(p + n * .0105 - d * l, p + n * .0105 + d * l, .0040, k=.002, tag=3)
    k.huevo(p + n * .006 - y * .044 + x * .012, (.010, .006, .014), R, k=.008, tag=1); L = []
    for dx, l, g in ((-.013, .125, .3), (.014, .165, -.4)): q = p + x * dx - y * .012 + n * .004; P = cae(q[None], (-y + x * dx * 3)[None], l, .012, campo, .009, .5)[0]; L.append(tira(P, x + n * g, np.interp(np.linspace(0, 1, len(P)), [0, .8, 1], [.022, .027, .020]), .10))
    return k, L, (p, n, x, y)
def tierra_y_raices(c, campo):
    w = c.w; h, R = marco_cabeza(c); r = np.random.default_rng(11); k = C.Carne(c.esq, c.base, 1.0); S = []
    for p, n, a in ((w('clavicle', (.150, 1.505, -.060), -1), 4, .026), (w('spine_03', (.012, 1.500, -.110)), 5, .030), (w('spine_03', (-.050, 1.420, -.150)), 3, .022), (c.m('upperarm', (.030, .30, -.010), 1), 3, .024), (h((.030, .108, -.030)), 4, .022), (c.m('lowerarm', (.040, .30, .010), 1), 3, .020), (w('pelvis', (-.100, 1.035, -.050)), 3, .024)):
        d, N = campo(p); p = p - N[0] * d[0]; S.append((p, N[0]))
        for i in range(n): q = p + r.normal(0, a * .75, 3); d, N = campo(q); q = q - N[0] * (d[0] - a * .10); s = a * (.55 + .5 * r.random()); k.huevo(q, (s, s * .7, s * .9), u_rot(N[0], r.random() * 6), k=.008, ru=(.0075, 55, 7 + i))
    P, V, L = [], [], []                                                                                # las raíces: nacen de los terrones y caen por el cuerpo
    for i, d, l in ((0, (-.6, -.2, .7), .26), (1, (.5, -.3, -.5), .36), (1, (-.7, -.4, -.4), .22), (3, (.8, -.2, .3), .46), (5, (.2, -.6, .8), .22), (6, (-.8, -.3, .2), .24)): P.append(S[i][0]); V.append(d); L.append(l)
    X = cae(np.array(P), np.array(V, float), .52, .013, campo, .006, .74); O = []
    for i, l in enumerate(L):
        q = X[i][:int(l / .013)]; u = np.linspace(0, 1, len(q)); q = q + np.stack([rn(q, 17, 80 + j) for j in range(3)], 1) * (.003 + .010 * u)[:, None]; q = C.curva(q[::4], 12); O.append(C.tubo_malla(q, .0095 * (1 - .72 * np.linspace(0, 1, 12)), 5, .10, 60)[:3]); b = 5 + i % 3; m = q[b]; O.append(C.tubo_malla(C.curva([m, m + r.normal(0, .016, 3) + [0, -.03, 0], m + r.normal(0, .022, 3) + [0, -.075, 0]], 6), .0052 * (1 - .6 * np.linspace(0, 1, 6)), 4)[:3])
    return k, O

# ---------------------------------------------------------------- la pintura (sRGB): manchas grandes de valor y tres acentos (la mortaja clara, el lacre rojo, los ojos)
c3 = lambda *a: np.array(a, float)
PIEL, PIEL_CLARA, PIEL_HONDA, LIVIDO, VERDIN, VENA = c3(.40, .465, .485), c3(.575, .615, .595), c3(.22, .265, .315), c3(.31, .225, .355), c3(.31, .36, .27), c3(.15, .18, .26)   # medidos en el juego: con la luz del héroe encima, más claro que esto se quema
HUESO, DIENTE, TIERRA, TIERRA_S, SANGRE, SANGRE_V, DENTRO = c3(.78, .71, .56), c3(.72, .64, .46), c3(.150, .115, .085), c3(.29, .23, .17), c3(.40, .050, .045), c3(.21, .062, .050), c3(.100, .030, .036)
LINO, LINO_S, LINO_M, LACRE, SOGA = c3(.605, .555, .455), c3(.43, .355, .26), c3(.215, .165, .125), c3(.68, .075, .058), c3(.47, .385, .25)
def pinta_piel(V, N, T, tg, c, cabeza_=False, mujer=False):
    Tj, i = c.T, c.esq.i; J = lambda n: Tj[i[n]]; cv = C.hondo(V, N, T, 5); n1, n2, n3, n4 = rn(V, 7, 1, 3), rn(V, 19, 2, 3), rn(V, 60, 3, 2), rn(V, 10, 4, 3); u = len(V)
    col = mez(PIEL, PIEL_CLARA, sm(-.30, .45, n1 + .3 * n2)); col = mez(col, VERDIN, sm(.05, .55, n4) * .45); asp = np.full(u, .50) + .10 * n2
    ta, da = camino(V, [J('upperarm_l'), J('lowerarm_l'), J('hand_l'), J('hand_l') + qrot(c.Q[i['hand_l']], [0, .16, 0])]); tb, db = camino(V, [J('upperarm_r'), J('lowerarm_r'), J('hand_r'), J('hand_r') + qrot(c.Q[i['hand_r']], [0, .16, 0])]); bi, bd = sm(.13, .09, da), sm(.12, .08, db)
    col = mez(col, LIVIDO, bi * sm(.55, 1.35, ta + .25 * n2) * (1 - .75 * sm(1.75, 2.15, ta)) * .80); col = mez(col, PIEL_HONDA, bd * sm(.2, 1.0, tb + .3 * n1) * sm(1.95, 1.6, tb) * .30)
    if not cabeza_: esp = sm(.10, -.75, N[:, 2]) * sm(.62, .95, V[:, 1]) * sm(.09, .12, np.minimum(da, db)); col = mez(col, LIVIDO * .92, esp * sm(-.25, .35, n1 + .35 * n3) * .62); hom = sm(.35, .95, N[:, 1]) * sm(1.18, 1.34, V[:, 1]) * sm(-.05, .40, rn(V, 13, 23, 3) + .25 * n3); col = mez(col, mez(TIERRA, TIERRA_S, sm(-.2, .5, n2)), hom * .62)
    man = np.maximum(bi * sm(1.85, 2.1, ta), bd * sm(1.85, 2.1, tb)); col = mez(col, PIEL_CLARA, man * .62); punta = np.maximum(bi * sm(2.45, 2.95, ta + .18 * n2), bd * sm(2.45, 2.95, tb + .18 * n2)); col = mez(col, SANGRE_V * .75, punta * .85)
    if not cabeza_:                                                                                    # piernas: lívidas y después el barro de la fosa
        y = V[:, 1]; lej = (da > .10) & (db > .10); col = mez(col, PIEL_HONDA, sm(.86, .45, y) * .45 * lej); b = sm(.36, .10, y + .20 * n1 + .10 * n2) * lej; col = mez(col, mez(TIERRA, TIERRA_S, sm(-.2, .5, n3 + n2)), b * .88); asp = asp - .12 * b; emp = lej * sm(.13, .05, y) * sm(.10, .5, n1 + .2) * sm(.3, .8, N[:, 1]); col = mez(col, PIEL, emp * .55)
        R3 = c.giro_w('spine_03'); q = (V - c.w('spine_03', HUECO['c'])) @ R3 / (np.array(HUECO['r']) * ESC); dh = np.linalg.norm(q, axis=1) + .16 * n2; borde = sm(1.62, 1.02, dh); col = mez(col, LIVIDO * .8, borde * .75); col = mez(col, SANGRE_V, sm(1.30, 1.02, dh + .12 * n3) * .92); chorro = sm(.05, .45, rn(V, (46, 5, 46), 8, 2) + .25) * sm(.13, .03, np.abs(V[:, 0] - c.w('spine_03', (-.118, 1.2, .07))[0])) * sm(1.18, 1.10, y) * sm(.86, .99, y) * (V[:, 2] > -.02) * lej; col = mez(col, SANGRE_V, chorro * .85)
        w = np.isin(tg, (4,)); col[w] = mez(DENTRO, DENTRO * 2.3, sm(.0, .6, n3 + n2)[w]); asp[w] = .28
    else:
        h, R = marco_cabeza(c); p = (V - h((0, 0, 0))) @ R / (KC * ESC); X = np.abs(p[:, 0]); col = mez(col, PIEL_CLARA * 1.03, .55 * sm(-.13, -.02, p[:, 1]))
        cu_ = np.sqrt(((X - .0335) / .0290) ** 2 + ((p[:, 1] + .004) / .0240) ** 2) + .10 * n3; ad = sm(.02, .05, p[:, 2]); col = mez(col, c3(.27, .22, .31), sm(1.20, .70, cu_) * ad * .88); col = mez(col, c3(.10, .07, .09), sm(.84, .52, cu_) * ad * .85)
        ca = np.sqrt(((X - .060) / .022) ** 2 + ((p[:, 1] + .050) / .030) ** 2) + .15 * n2; col = mez(col, PIEL_HONDA * .8, sm(1.25, .5, ca) * sm(-.02, .02, p[:, 2]) * .75); bo = np.sqrt((X / .043) ** 2 + ((p[:, 1] + .088) / .045) ** 2) + .16 * n2; col = mez(col, SANGRE_V, sm(1.15, .72, bo) * sm(.02, .05, p[:, 2]) * .70)
        t = sm(.02, .5, rn(p, (34, 34, 34), 14, 3) + .15) * sm(.05, .11, p[:, 1]); col = mez(col, LIVIDO, t * .32); col = mez(col, TIERRA_S * .8, sm(.18, .55, rn(p, 26, 15, 3)) * sm(.02, .09, p[:, 1]) * .60)
        col[tg == 9] = col[tg == 9] * .45
    k = np.isin(tg, (1, 2)); col = mez(col, PIEL_CLARA * [1.03, 1.0, .95], k * .26 * sm(.45, .62, cv))
    ve = 1 - np.abs(rn(V + .02 * np.stack([n2, n3, n1], 1), (13, 8, 13), 21, 2)) * 5; ve = sm(.45, .95, ve) * np.clip(np.maximum(bi * 1.2, bd) * sm(2.6, 2.2, np.maximum(ta * bi, tb * bd)) + .5, 0, 1); col = mez(col, VENA, ve * .34 * (tg < 3)); col = mez(col, TIERRA, sm(.32, .62, rn(V, 15, 31, 3) + .25 * (N[:, 1] - .3)) * .60 * (tg < 3) * (0.5 if cabeza_ else 1))
    col *= (.60 + .40 * sm(.26, .50, cv))[:, None]; col = np.clip(col + (.10 * sm(.56, .82, cv) * (tg < 4))[:, None], 0, 1); M = np.stack([np.clip(asp, .2, .9), 0 * asp, np.full(u, .10), 0 * asp], 1)
    e = tg == 3; col[e] = c3(.80, .93, .84); M[e] = (.10, 0, .2, .17); col[tg == 4 if cabeza_ else np.zeros(u, bool)] = c3(.075, .030, .036); g = tg == 5; col[g] = c3(.10, .085, .075); g = tg == 6; col[g] = (DIENTE * (.80 + .25 * sm(-.3, .4, n3))[:, None])[g]; g = tg == 7; col[g] = c3(.20, .06, .085); M[g, 0] = .25; g = tg == 8; col[g] = mez(HUESO, SANGRE_V, sm(.0, .55, n2 + .35 * n3 + .05) * .72)[g]; M[g, 0] = .5
    return np.clip(col, 0, 1), M
def pinta_mortaja(V, N, T, u, v, c, fv, rota=False):
    cv = C.hondo(V, N, T, 8); n1, n2, n3 = rn(V, 6, 41, 3), rn(V, 17, 42, 3), rn(np.stack([u * 9, v * 3, u * 0], 1), 1, 43, 3); y = V[:, 1]; at = v > fv[5]; col = mez(LINO, LINO_S, sm(-.05, .55, n1 + .25 * n2) * .75); largo = np.where(at, v, 1 - (v / fv[5]) * .55)
    sube = sm(.62, .05, y + .16 * n1 + .10 * n3); col = mez(col, LINO_S * .85, sube * .8); col = mez(col, LINO_M, sm(.40, .06, y + .16 * n3 + .08 * n2)); col = mez(col, TIERRA, sm(.09, .01, y + .05 * n2) * .7)
    col = mez(col, c3(.52, .55, .42), sm(.22, .6, rn(V, 9, 45, 3)) * .5); an = np.abs(rn(V, 11, 46, 2)); col = mez(col, c3(.50, .40, .27), sm(.10, .02, an) * .35)                                     # verdín y los cercos de la humedad
    d = np.linalg.norm((V - c.w('spine_03', HUECO['c'])) * [1, .7, 1], axis=1); col = mez(col, SANGRE_V * 1.2, sm(.26, .10, d + .08 * n2) * .85); d2 = np.linalg.norm(V - c.T[c.esq.i['neck_01']], axis=1); col = mez(col, c3(.45, .36, .24), sm(.24, .10, d2 + .06 * n2) * .55)
    col *= (.52 + .48 * sm(.30, .50, cv))[:, None]; col = np.clip(col + (.07 * sm(.55, .75, cv))[:, None], 0, 1); return np.clip(col, 0, 1), np.stack([.82 - .34 * sube, 0 * u, np.full(len(u), .30), 0 * u], 1)

# ---------------------------------------------------------------- armar: cada pieza con sus huesos, su parte, su grupo y su cuenta de triángulos
def telas():
    """La mortaja fina, ya rasgada: la larga y la rota."""
    M = np.load(f'{D}/mortaja.npz'); nu, nv = M['n']; X = C.afina(np.concatenate([M['V'], M['u'][:, None], M['v'][:, None]], 1).reshape(nu, nv, 5), 4); n, m, _ = X.shape; T = C.caras(n, m)[1]; X = X.reshape(-1, 5); O = []
    X[:, 1] = np.maximum(X[:, 1], .010 + .006 * (rn(X[:, :3], 14, 77) + 1)); 
    for g in (corte_largo, corte_roto): v, t, a = C.recorta(X[:, :3], T, g(X[:, 3], X[:, 4], M['fv']), X[:, 3:]); O.append((v, t, a[:, 0], a[:, 1]))
    return O, M['fv']
def adornos():
    """Lo que hace falta antes de los huesos: la soga (su cabo cuelga) y el pelo (sus tres cadenas)."""
    Z = np.load(f'{D}/carne.npz'); (g, r), fv = telas(); L, n, cab = soga(Z['V'][::7], g[0]); np.savez(f'{D}/soga.npz', cabo=cab[0], cabo2=cab[1], nudo=n, v0=L[0], v1=L[1]); fm = cuerpo(); cabeza(fm, True); k, X, G = pelo_mujer(fm, campo_de(fm)); V, N, T, _ = k.malla(.0034); np.savez(f'{D}/pelo_malla.npz', V=V, N=N, T=T)
def eje_cuello(c, P): a, b = c.T[c.esq.i['neck_01']], c.T[c.esq.i['Head']]; d = b - a; s = (P - a) @ d / (d @ d); return s, np.linalg.norm(P - a - np.clip(s, -1, 1.3)[:, None] * d, axis=1)
def pesos_tela(V, u, v, fv, esq, M):
    """Arriba sigue al cuerpo (sin dejarse arrastrar por el brazo); de la cintura para abajo, a sus cadenas."""
    M = M.copy(); nb = M.shape[1]
    for b in ('upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r'): M[:, esq.i[b]] *= .15
    M /= M.sum(1, keepdims=True); at = v > fv[5]; n = len(V)
    for es, letras, (us, nh), x, w in ((at, 'abcd', CADENAS['atras'], (v - fv[8]) / (.985 - fv[8]), sm(fv[8] - .010, fv[8] + .020, v)), (~at, 'fg', CADENAS['frente'], (fv[2] - v) / (fv[2] - .02), sm(fv[2] + .010, fv[2] - .020, v))):
        us = np.array(us); i = np.clip(np.searchsorted(us, u) - 1, 0, len(us) - 2); fu = np.clip((u - us[i]) / (us[i + 1] - us[i]), 0, 1); q = np.clip(x * nh - .5, 0, nh - 1); k = np.minimum(np.floor(q).astype(int), nh - 2); fk = q - k; id_ = np.array([[esq.i[f'tela_{a}_{j + 1}'] for j in range(nh)] for a in letras]); W = np.zeros((n, nb))
        for a, wa in ((0, 1 - fu), (1, fu)):
            for b, wb in ((0, 1 - fk), (1, fk)): np.add.at(W, (np.arange(n), id_[i + a, k + b]), wa * wb)
        w = (w * es)[:, None]; M = M * (1 - w) + W * w
    return C.mejores(M, np.arange(nb))
def pesos_pelo(V, esq, c):
    """El pelo: pegado al cráneo arriba, y de la quijada para abajo a la cadena de su lado."""
    P = np.load(f'{D}/pelo.npz'); X, G, L = P['X'], P['G'], P['L']; from scipy.spatial import cKDTree; A, B, S = [], [], []
    for x, g, l in zip(X, G, L): n = int(l / .012); A.append(x[:n]); B.append(np.full(n, g)); S.append(np.arange(n) * .012)
    A, B, S = map(np.concatenate, (A, B, S)); d, j = cKDTree(A).query(V, k=3); g, s = B[j[:, 0]], S[j].mean(1); M = np.zeros((len(V), len(esq.n))); ch = sm(.15, .24, s); M[:, esq.i['Head']] = 1 - ch
    for k, n in enumerate('abc'):
        q = g == k; x = np.clip((s - .18) / (L[G == k].min() - .18) * 3 - .5, 0, 2); a = np.minimum(np.floor(x).astype(int), 1); f_ = x - a
        for b, w in ((0, 1 - f_), (1, f_)): np.add.at(M, (np.nonzero(q)[0], np.array([esq.i[f'pelo_{n}_{z + 1}'] for z in range(3)])[a + b][q]), (ch * w)[q])
    return C.mejores(M, np.arange(len(esq.n))), 1 - .85 * sm(.16, .50, s)
def armar(cuaja=True):
    Z = np.load(f'{D}/carne.npz'); esq = huesos_completos(); nb = len(esq.n); post, base = esqueleto(); c = cuerpo(); full = cuerpo(); cabeza(full); cf = campo_de(full); kh = C.Carne(post, base, ESC); cabeza(kh); h, R = marco_cabeza(kh); L = []; todos = np.arange(nb); (lar, rot_), fv = telas()
    # la carne
    V, N, T, tg = Z['V'], Z['N'], Z['T'], Z['tg']; coy = [(c.T[c.esq.i[f'{a}_{l}']], qrot(c.Q[c.esq.i[f'{a}_{l}']], [0, 1.0, 0]), r_) for l in 'lr' for a, r_ in (('lowerarm', .065), ('hand', .055), ('calf', .075), ('foot', .070), ('upperarm', .07))] + [(c.T[c.esq.i['neck_01']], [0, .5, 1.0], .075)]; V, N = C.arruga(V, N, T, c, 1.0, coy); s, r = eje_cuello(c, V); g = .62 - s + 9 * np.maximum(r - .10, 0); V, T, N, tg = C.recorta(V, T, g, N, tg); N = u_(N); tg = np.round(tg[:, 0]).astype(int); I, W = C.pesos_carne(V, c, cu.NUCLEO); s, r = eje_cuello(c, V); k = sm(.085, .06, r) * sm(-.35, .10, s); M = np.zeros((len(V), nb))
    for a in range(4): np.add.at(M, (np.arange(len(V)), I[:, a]), W[:, a])
    def cue(M, s, k): K = np.zeros_like(M); wh = sm(.10, 1.05, s); wn = 1 - wh; w3 = sm(.10, -.35, s); K[:, esq.i['Head']] = wh; K[:, esq.i['neck_01']] = wn * (1 - w3); K[:, esq.i['spine_03']] = wn * w3; return M * (1 - k[:, None]) + K * k[:, None]
    M = cue(M, s, k); I, W = C.mejores(M, todos); C1, M1 = pinta_piel(V, N, T, tg, c); p = C.parte_de(T, I, W, esq); cui = np.where(np.isin(tg, (8, 4)), 3.0, 1.0) * np.where(np.isin(I[:, 0], [esq.i['hand_l'], esq.i['hand_r'], esq.i['lowerarm_l'], esq.i['lowerarm_r']]), 1.7, 1) * np.where(np.isin(I[:, 0], [esq.i[x] for x in ('thigh_l', 'thigh_r', 'pelvis')]), .55, 1)
    L.append(Masa('carne', V, N, T, C1, M1, (I, W), p, np.where(p == 5, 3, 0), 1, 4700, cui)); piel = (V[::5], I[::5], W[::5])
    V, N, T, tg = Z['Vq'], Z['Nq'], Z['Tq'], Z['tgq']; I, W = C.pesos_carne(V, munon(), ['clavicle_r', 'upperarm_r', 'lowerarm_r']); q = (V - c.T[c.esq.i['lowerarm_r']]) @ qrot(c.Q[c.esq.i['lowerarm_r']], [0, 1.0, 0]); V, T, N, tg, I, W = C.recorta(V, T, q + .012, N, tg, I, W); tg = np.round(tg[:, 0]).astype(int); I = np.round(I).astype(int); I, W = C.uno(len(V), esq.i['lowerarm_r']); C1, M1 = pinta_piel(V, u_(N), T, np.where(tg == 7, 0, tg), c); d = tg == 7; C1[d] = mez(SANGRE, SANGRE_V, sm(-.3, .4, rn(V, 40, 3, 2)))[d]; L.append(Masa('munon', V, u_(N), T, C1, M1, (I, W), 5, 4, 1, 420))
    # las dos cabezas
    for a, grupo, mu, meta in (('h', 1, False, 1250), ('m', 2, True, 950)):
        V, N, T, tg = (Z[x + a] for x in ('V', 'N', 'T', 'tg')); V, N = C.arruga(V, N, T, c, np.where(np.isin(tg, (3, 6)), 0, .85), [(h((0, .058, .078)), R @ np.array([0, 1.0, 0]), .055), (c.T[c.esq.i['neck_01']], [0, .5, 1.0], .075)]); s, r = eje_cuello(c, V); g = np.where(r < .085, s - .30, 1.0); V, T, N, tg = C.recorta(V, T, g, N, tg); N = u_(N); tg = np.round(tg[:, 0]).astype(int); k1, k2 = C.Carne(post, base, ESC), C.Carne(post, base, ESC); craneo(k1, mu); quijada(k2, mu); wj = sm(-.005, .005, k1.campo(V) - k2.campo(V)); s, r = eje_cuello(c, V); M = np.zeros((len(V), nb)); M[:, esq.i['Head']] = 1 - wj; M[:, esq.i['quijada']] = wj; M = cue(M, s, sm(.080, .055, r) * sm(1.35, .75, s) * (1 - wj)); I, W = C.mejores(M, todos); C1, M1 = pinta_piel(V, N, T, tg, c, True, mu)
        pl = (V - h((0, 0, 0))) @ R / (KC * ESC); cui = np.where(np.isin(tg, (3, 4, 6, 9)), 3.2, 1.0) * np.where((pl[:, 2] > .03) & (pl[:, 1] < .03), 2.0, .8); L.append(Masa('cabeza_' + a, V, N, T, C1, M1, (I, W), 1, grupo, 1, meta, cui, color=.014))
        if a == 'h': ca = (V[::3], I[::3], W[::3])
    # la mortaja, larga y rota
    for n, (V, T, u, v), grupo, meta in (('mortaja', lar, 5, 2700), ('andrajo', rot_, 6, 1300)):
        N = C.normales_de(V, T); d = cf(V + N * .012)[0] - cf(V - N * .012)[0]; 
        if np.median(d) < 0: N, T = -N, T[:, ::-1]
        IW = pesos_tela(V, u, v, fv, esq, C.copia_pesos(V, *piel, nb=nb)); C1, M1 = pinta_mortaja(V, N, T, u, v, c, fv, n == 'andrajo'); at = v > fv[5]; rig = np.where(at, 1 - sm(fv[8], .98, v), 1 - sm(fv[2], .02, v)) * .85 + .10; rig = np.maximum(rig, .55 * sm(.06, .0, np.minimum(np.abs(v - fv[8]), np.abs(v - fv[2])))); L.append(Masa(n, V, N, T, C1, M1, IW, 10, grupo, rig, meta, None, color=.006, borde=25.0))
    # la soga
    S = np.load(f'{D}/soga.npz'); G = [C.tubo_malla(S['v0'], .0138, 8, .10, 130, abierto=False), C.tubo_malla(S['v1'], .0138, 8, .10, 130, abierto=False), C.tubo_malla(S['nudo'], .0130, 8, .10, 130)]; V, N, T = junta([x[:3] for x in G]); pint = lambda V: mez(SOGA, LINO_M, sm(-.1, .5, rn(V, 24, 50, 3)) * .8) * (.80 + .20 * np.sign(np.sin(V[:, 1] * 330 + V[:, 0] * 260)))[:, None]
    M = C.copia_pesos(V, *piel, nb=nb); M[:, [esq.i[x] for x in ('upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r')]] = 0; L.append(Masa('soga', V, N, T, pint(V), (.85, 0, .1, 0), C.mejores(M + 1e-6 * (todos == 0), todos), 10, 0, 1, 520)); O = []
    for i, cb in enumerate((S['cabo'], S['cabo2'])): V, N, T = C.tubo_malla(cb, np.linspace(.0125, .0110, len(cb)), 7, .10, 130)[:3]; y = np.clip((cb[0, 1] - V[:, 1]) / (S['cabo'][0, 1] - S['cabo'][-1, 1]) * 2 - .5, 0, 1); I = np.zeros((len(V), 4), int); W = np.zeros((len(V), 4)); I[:, 0], I[:, 1] = esq.i['tela_soga_1'], esq.i['tela_soga_2']; W[:, 0], W[:, 1] = 1 - y, y; L.append(Masa(f'cabo{i}', V, N, T, pint(V) * .85, (.85, 0, .1, 0), (I, W), 10, 0, .7, 90))
    # el lacre y sus cintas, la venda, el pelo
    k, ci, _ = sello(full, cf); V, N, T, tg = k.malla(.0022); es = C.uno(len(V), esq.i['spine_03']); co = np.where((tg == 3)[:, None], LACRE * 1.25, np.where((tg == 2)[:, None], LACRE * .70, LACRE)) * (.85 + .3 * sm(-.3, .5, rn(V, 50, 60, 2)))[:, None]; L.append(Masa('lacre', V, N, T, co, (.30, 0, .05, 0), es, 0, 0, 1, 190, color=.012))
    for i, (V, N, T) in enumerate(ci): L.append(Masa(f'cinta{i}', V, N, T, mez(LACRE * .62, SANGRE_V, sm(1.10, .98, V[:, 1]) * .5), (.7, 0, .2, 0), C.mejores(C.copia_pesos(V, *piel, nb=nb), todos), 0, 0, .55, 60))
    V, N, T, aw = venda(campo_de(kh), h, R); n0 = h((.0905, .046, .016)); P = [C.curva([n0, n0 + R @ np.array(a) * .5 + [0, .004, 0], n0 + R @ np.array(a) + [0, -l * .45, 0], n0 + R @ np.array(a) * 1.1 + [0, -l, 0]], 9) for a, l in (((.030, .006, .020), .15), ((.034, -.004, -.022), .11))]; pt = [tira(q, R @ np.array([.2, 0, 1.0]), np.linspace(.024, .032, 9), .14) for q in P] + [C.tubo_malla(C.curva([n0 + R @ np.array(a) for a in ((-.004, .012, .012), (.010, .010, -.004), (.008, -.012, .004), (-.004, -.004, .014))], 8), .0085, 6)[:3]]; vn = len(V); V, N, T = junta([(V, N, T)] + pt); aw = np.concatenate([aw, np.zeros((len(V) - vn, 2))]); I, W = C.mejores(C.copia_pesos(V, *ca, nb=nb), todos); I[vn:] = [esq.i['Head'], 0, 0, 0]; W[vn:] = [1, 0, 0, 0]; co = mez(LINO * .93, LINO_S, sm(-.35, .35, rn(V, 20, 70, 3))); pl = (V - h((0, 0, 0))) @ R / (KC * ESC); co = mez(co, SANGRE_V, sm(-.075, -.115, pl[:, 1]) * .7); co = mez(co, TIERRA_S, sm(.1, .5, rn(V, 14, 71, 3)) * .6) * (1 - .30 * np.abs(aw[:, 1:]) ** 3); L.append(Masa('venda', V, N, T, co, (.85, 0, .15, 0), (I, W), 1, 1, np.where(np.arange(len(V)) < vn, 1, .35), 380))
    r = np.random.default_rng(3); P, d = [], []
    for i in range(10): a = math.radians(112 + 156 * i / 9); p = np.array([.066 * math.sin(a), .060 + .030 * r.random(), -.018 - .066 * -math.cos(a) * .9]); P.append(h(p)); d.append(R @ np.array([math.sin(a), -.5, -.3 - .5 * r.random()]))
    X = cae(np.array(P), np.array(d), .34, .014, cf, .0075, .6); G = []
    for i, x in enumerate(X): q = x[:int((.12 + .11 * r.random()) / .014)][::2]; q = q + np.stack([rn(q, 22, 90 + j) for j in range(3)], 1) * .008; e = u_(np.cross(u_(q[-1] - q[0]), u_(q[len(q) // 2] - h((0, .03, -.02))))); G.append(tira(q, e, .024 * np.linspace(1, .25, len(q)) ** .8, .25))
    V, N, T = junta(G); L.append(Masa('mechones', V, N, T, mez(c3(.20, .19, .19), c3(.33, .32, .30), sm(-.2, .5, rn(V, 30, 95, 2))), (.35, 0, .3, 0), C.uno(len(V), esq.i['Head']), 1, 1, .45, 170))
    Q = np.load(f'{D}/pelo_malla.npz'); V, N, T = Q['V'], Q['N'], Q['T']; IW, rig = pesos_pelo(V, esq, c); cv = C.hondo(V, N, T, 3); co = mez(c3(.105, .095, .105), c3(.255, .245, .265), sm(.42, .72, cv + .10 * rn(V, 30, 96, 2))); L.append(Masa('pelo', V, N, T, co, (.30, 0, .15, 0), IW, 1, 2, rig, 1250, None, color=.006))
    # las vendas del pecho de la mujer: la misma piel, un dedo afuera y en vueltas
    V, N, T, tg = Z['V'], Z['N'], Z['T'], Z['tg']; q = (V - c.T[c.esq.i['spine_03']]) @ c.giro_w('spine_03') / ESC; ta, da = camino(V, [c.T[c.esq.i[x]] for x in ('upperarm_l', 'lowerarm_l', 'hand_l')]); tb, db = camino(V, [c.T[c.esq.i[x]] for x in ('upperarm_r', 'lowerarm_r', 'hand_r')]); dh = np.linalg.norm((V - c.w('spine_03', HUECO['c'])) @ c.giro_w('spine_03') / (np.array(HUECO['r']) * ESC), axis=1); lej = np.linalg.norm((V - c.w('spine_03', (0, 1.36, -.02))) * [1, .6, 1], axis=1); al = q[:, 1] + .10 * q[:, 0]; g = np.minimum(np.minimum(al + .075 + .008 * rn(V, 30, 97), .085 + .010 * rn(V, 26, 98) - al), np.minimum((dh - 1.22 - .12 * rn(V, 30, 99)) * .06, np.minimum(np.where(ta > .04, da - .075, .1), np.where(tb > .04, db - .070, .1)))); g = np.minimum(g, .205 - lej); v, t, n, a2 = C.recorta(V, T, g, N, al); n = u_(n); a2 = a2[:, 0]
    from scipy.sparse import coo_matrix; F = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); A = coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 0]])), (len(v), len(v))).tocsr(); gr = np.asarray(A.sum(1)).ravel(); v0 = v + n * .010
    for _ in range(26): v0 = .5 * v0 + .5 * (A @ v0) / np.maximum(gr, 1)[:, None]
    d, m = cf(v0); v0 = v0 + m * np.maximum(.008 - d, 0)[:, None]; vu = (a2 * 26 + .6 * np.arctan2(v0[:, 0], v0[:, 2])) % 1.0; n = C.normales_de(v0, t); n = n * np.sign((n * m).sum(1).mean()); v0 = v0 + n * (.0055 * (1 - vu))[:, None]; n = C.normales_de(v0, t); s_ = np.sign((n * m).sum(1).mean()); co = mez(LINO, LINO_S, sm(-.2, .5, rn(v0, 12, 101, 3))) * (.60 + .40 * sm(.0, .22, vu))[:, None]; co = mez(co, SANGRE_V, sm(.17, .09, np.linalg.norm(v0 - c.w('spine_03', HUECO['c']), axis=1) + .03 * rn(v0, 20, 102)) * .8); L.append(Masa('vendas', v0, n * s_, t if s_ > 0 else t[:, ::-1], co, (.85, 0, .2, 0), C.mejores(C.copia_pesos(v0, *piel, nb=nb), todos), 0, 7, 1, 520))
    # terrones y raíces
    k, ra = tierra_y_raices(full, cf); V, N, T, _ = k.malla(.0042); IW = C.mejores(C.copia_pesos(V, np.concatenate([piel[0], ca[0]]), np.concatenate([piel[1], ca[1]]), np.concatenate([piel[2], ca[2]]), nb=nb), todos); co = mez(TIERRA, TIERRA_S, sm(-.1, .6, rn(V, 45, 110, 3))); L.append(Masa('terrones', V, N, T, co, (.9, 0, 0, 0), IW, C.parte_de(T, *IW, esq, {'quijada': 1}), 8, 1, 300))
    V, N, T = junta(ra); IW = C.mejores(C.copia_pesos(V, np.concatenate([piel[0], ca[0]]), np.concatenate([piel[1], ca[1]]), np.concatenate([piel[2], ca[2]]), nb=nb), todos); L.append(Masa('raices', V, N, T, mez(c3(.23, .165, .125), c3(.42, .33, .24), sm(-.1, .6, rn(V, 30, 111, 2))), (.75, 0, 0, 0), IW, C.parte_de(T, *IW, esq, {'quijada': 1}), 8, .6, 430))
    # las tapas de los cortes
    J = lambda n: c.T[c.esq.i[n]]; E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); a, b = J('neck_01'), J('Head')
    for parte, p, eje, r, rh, hu in ((1, a + (b - a) * .5, b - a, .052, .017, 'neck_01'), (2, J('upperarm_l') + E('upperarm_l') * .055, E('upperarm_l'), .050, .016, 'clavicle_l'), (3, J('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .050, .015, 'upperarm_l'), (4, J('upperarm_r') + E('upperarm_r') * .055, E('upperarm_r'), .049, .016, 'clavicle_r'), (5, J('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .044, .015, 'upperarm_r'), (6, J('thigh_l') + E('thigh_l') * .085, E('thigh_l'), .080, .020, 'pelvis'), (7, J('calf_l') + E('calf_l') * .03, E('calf_l'), .058, .018, 'thigh_l'), (8, J('thigh_r') + E('thigh_r') * .085, E('thigh_r'), .080, .020, 'pelvis'), (9, J('calf_r') + E('calf_r') * .03, E('calf_r'), .058, .018, 'thigh_r')):
        V, N, T, co = tapa(p, eje, r * ESC, rh, parte); L.append(Masa(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), C.uno(len(V), esq.i[hu]), 100 + parte, 0, 1, 84, liviana=.45, color=.02))
    if cuaja:
        for m in L: m.cuaja()
        nom = {m.nombre: m for m in L}; fuera = lambda *x: [m for m in L if not m.nombre.startswith('tapa') and m.nombre not in x]; C.oclusion_j(fuera('munon', 'cabeza_m', 'pelo', 'andrajo', 'vendas', 'raices')); C.oclusion_j(fuera('munon', 'cabeza_h', 'mechones', 'venda', 'andrajo', 'raices', 'terrones'), solo=('cabeza_m', 'pelo', 'vendas')); C.oclusion_j(fuera('cabeza_m', 'pelo', 'mortaja', 'vendas', 'raices'), solo=('munon', 'andrajo'))
    return L, esq
GRUPOS = {1: 'cabeza de hombre', 2: 'cabeza de mujer', 3: 'antebrazo derecho', 4: 'muñón con el hueso', 5: 'mortaja larga', 6: 'mortaja rota', 7: 'vendas del pecho', 8: 'terrones y raíces'}
VARIANTES = [dict(n='enterrado', grupos=[1, 3, 5, 8], peso=5), dict(n='ahogada', grupos=[2, 3, 5, 7], peso=3), dict(n='manco', grupos=[1, 4, 6, 8], peso=2)]

CUELGAN = {**{f'tela_{a}': dict(rigidez=24, peso=1.2, viento=.45, freno=.45, grupo=[5, 6]) for a in 'abcd'}, **{f'tela_{a}': dict(rigidez=22, peso=1.0, viento=.55, freno=.4, grupo=[5, 6]) for a in 'fg'}, 'tela_soga': dict(rigidez=22, peso=1.0, viento=.35, freno=.35), **{f'pelo_{a}': dict(rigidez=26, peso=.9, viento=.4, freno=.45, grupo=[2]) for a in 'abc'}}
def paso_(clip, mezcla, **k): return dict(clip=clip, mezcla=mezcla, **k)
FICHA = dict(
    talla=1.0, alto=1.62, peso=1.35, grupos=GRUPOS, nota='El enterrado de Santa Oria. peso: cuánto le cuesta girar (más de 1, más torpe). Las cadenas ya traen su movimiento en cada clip: el resorte del juego solo suma viento y golpes.',
    variantes=VARIANTES, luces={},
    acciones=dict(quieto=paso_('quieto', .28), espera=paso_('quieto_2', .3, cada=[8, 19], nota='se mete la mano en el costado abierto y se mira los dedos'), surgir=paso_('surgir', 0, nota='sale de la tierra: rompe (terrones que saltan), mano, mano_2 (apoya cada mano), pie (ya está afuera). Antes del segundo 0,06 no asoma nada'), alerta=paso_('alerta', .1),
        atacar=[paso_('atacar_1', .09, prob=3, nota='zarpazo cruzado con la derecha'), paso_('atacar_2', .1, prob=2, nota='los dos brazos de arriba abajo')], lanzarse=paso_('lanzarse', .08, nota='de lejos (2,5 a 4,5 celdas): se tira con todo el cuerpo, avanza cerca de una celda por su cuenta'), agarrar=paso_('agarrar', .12, nota='bucle: colgado del héroe mordiéndolo'),
        herido=dict(frente=paso_('herido_f', .05), espalda=paso_('herido_b', .05)), aturdido=paso_('aturdido', .14), comer=paso_('comer', .35, sale='comer_sale', nota='de rodillas sobre un muerto que queda a una celda delante de su centro: arranca (salta sangre) y mastica'), morir=[paso_('morir_1', .08, nota='de espaldas'), paso_('morir_2', .08, nota='de rodillas y de cara')]),
    marchas=[dict(clip='caminar', hasta=2.6, nota='arrastra la izquierda, con tirones'), dict(clip='correr', desde=2.6)], mezclaMarchas=.22)
# ---------------------------------------------------------------- los movimientos: UAL de base, y encima su peso (el hombro caído, la pierna que arrastra, los tirones)
o_ = cu.onda
CAD = {**{f'tela_{a}': dict(n=5, dureza=.16, freno=2.4, radio=.022, punta=.16) for a in 'abcd'}, **{f'tela_{a}': dict(n=3, dureza=.10, freno=2.0, radio=.022, punta=.12) for a in 'fg'}, 'tela_soga': dict(n=2, dureza=.05, freno=1.4, radio=.02, punta=.14), **{f'pelo_{a}': dict(n=3, dureza=.07, freno=1.8, radio=.022, punta=.13) for a in 'abc'}}
CAPS = [('thigh_l', 'calf_l', .082), ('calf_l', 'foot_l', .062), ('thigh_r', 'calf_r', .082), ('calf_r', 'foot_r', .062), ('foot_l', 'ball_l', .05), ('foot_r', 'ball_r', .05), ('spine_02', 'neck_01', .115), ('upperarm_l', 'lowerarm_l', .055), ('upperarm_r', 'lowerarm_r', .055)]
PL, PR = (.216, -.007, 30), (-.145, .241, -8)                                                         # dónde pisa cada pie parado (la punta: x, z y hacia dónde mira)
def tobillo(K): return [(k[0], k[1] - .150 * ESC * math.sin(k[3] * cu.G), k[2] - .150 * ESC * math.cos(k[3] * cu.G), *k[3:]) for k in K]                                          # las claves dicen dónde va la punta; `pies` pide el tobillo
def tobillo_p(P): return {s: (q[0] - .150 * ESC * np.sin(np.asarray(q[3]) * cu.G), q[1], q[2] - .150 * ESC * np.cos(np.asarray(q[3]) * cu.G), *q[3:]) for s, q in P.items()}
def pose_l(t, *k): return [(k_[0], *(k_[1:] if len(k_) > 1 else PL)) for k_ in k] or [(0, *PL)]
def pose_r(t, *k): return [(k_[0], *(k_[1:] if len(k_) > 1 else PR)) for k_ in k] or [(0, *PR)]
TRONCO = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r']
def clips(esq, base, solo=None):
    X, Y, Zz = cu.X_, cu.Y_, cu.Z_; O = {}; quiero = lambda *n: solo is None or any(x in solo for x in n); Q = lambda n: cu.quieto_en(esq, n); de = lambda n, **k: cu.de_ual(esq, n, **k)
    polo = {'l': (.55, 0, 1), 'r': (-.28, 0, 1)}; H = np.pi * 2
    def fin(m, n, bucle=False, l=None, r=None, vel=0.0, pisa_=True, cad=None, **ev):
        if pisa_: cu.pies(m, base, tobillo(l or [(0, *PL)]), tobillo(r or [(0, *PR)]), polo, esc=ESC)
        if bucle: m.cierra(4)
        cu.cuelga(m, cad or CAD, CAPS, bucle, vel=vel); O[n] = m.dato(n, bucle, **ev); return m
    boca = lambda m, g: m.tuerce('quijada', X, g)
    if quiero('quieto'):                                                                               # se mece, le cuelga la quijada, y de pronto el cuello le da un tirón
        T = 3.2; m = Q(97); t = m.t; f1 = np.sin(H * t / T); f2 = np.sin(H * 2 * t / T + .8); cu.suma(m, cu.bucle_a(de('Zombie_Idle_Loop'), T, 2), .9, huesos=TRONCO); tic = o_(t, (1.86, 0), (1.93, 1, 'a'), (2.02, -.45, 'a'), (2.12, .55, 'a'), (2.32, 0))
        m.corre(.016 * f1, -.008 + .007 * f2, .010 * np.sin(H * t / T + 1.2)); m.gira('spine_01', Zz, -2.4 * f1); m.gira('spine_03', X, 1.6 * f2 + 5 * tic); m.gira('upperarm_l', X, 5 * np.sin(H * t / T - .9)); m.gira('upperarm_l', Zz, 2.2 * f1); m.gira('lowerarm_r', X, -7 * np.sin(H * t / T + .4) - 12 * tic); m.gira('hand_r', X, 8 * f2 + 20 * tic)
        m.mira(np.stack([.16 * np.sin(H * t / T + .5) + .30 * tic, .10 + .05 * f2 - .10 * tic, 1 + 0 * t], 1), 1, ladea=-13 + 5 * f1 + 16 * tic); boca(m, -6 + 6 * f2 - 22 * np.abs(tic)); fin(m, 'quieto', True)
    if quiero('quieto_2'):                                                                             # se mete la mano en el costado abierto, tironea y se queda mirándose los dedos
        T = 4.0; m = Q(121); t = m.t; f1 = np.sin(H * t / T); c = C.Carne(esqueleto()[0], base, ESC); hue = c.w('spine_03', (-.120, 1.285, .090)); w = o_(t, (.35, 0), (1.05, 1), (2.15, 1), (2.75, 0)); mir = o_(t, (2.0, 0), (2.5, 1), (3.3, 1), (3.8, 0)); tir = o_(t, (1.25, 0), (1.35, 1, 'a'), (1.55, 0), (1.72, 1, 'a'), (1.95, 0))
        cu.suma(m, cu.bucle_a(de('Zombie_Idle_Loop'), T, 2), .8, huesos=TRONCO); m.corre(.012 * f1, -.012 * w, -.012 * w); m.gira('spine_02', Zz, 7 * w + 4 * tir); m.gira('spine_03', Y, -9 * w - 5 * tir); m.gira('spine_03', X, 5 * w); Tm, _ = m.mundo(); s3 = Tm[:, esq.i['spine_03']]; T0 = esq.mundo()[0][esq.i['spine_03']]
        m.mano('r', hue - T0 + s3 + np.stack([-.075 - .05 * tir, -.02 + .02 * tir, .06 + .06 * tir], 1), (-1, -.35, -.25), w); m.mano('r', s3 + [-.10, .06, .34] + np.stack([.02 * np.sin(t * 9) * mir, 0 * t, 0 * t], 1), (-1, -.6, .1), mir * (1 - w)); m.gira('hand_r', X, -35 * mir)
        m.mira(np.stack([-.55 * w - .18 * mir, -.45 * w - .22 * mir + .10, 1 + 0 * t], 1), 1, ladea=-12 + 22 * w + 6 * mir); boca(m, -8 - 10 * tir + 10 * mir); fin(m, 'quieto_2', True); O['quieto_2']['bucle'] = False
    if quiero('alerta'):                                                                               # te vio: la cabeza llega primero, el cuerpo se endereza de un tirón y grita
        m = Q(31); t = m.t; a = o_(t, (.06, 0), (.22, 1, 'a'), (.62, .85), (1.0, 0)); gr = o_(t, (.18, 0), (.32, 1, 'a'), (.68, .9), (.95, 0)); m.corre(0, .045 * a, -.05 * o_(t, (.02, 0), (.18, 1, 'a'), (.55, .5), (1, 0))); m.gira('spine_01', X, -8 * a); m.gira('spine_02', X, -12 * a); m.gira('spine_03', X, -9 * a)
        m.gira('upperarm_r', Zz, -26 * gr); m.gira('upperarm_l', Zz, 22 * gr); m.gira('lowerarm_r', X, -30 * gr); m.gira('lowerarm_l', X, -34 * gr); m.gira('hand_r', X, -22 * gr); tem = np.sin(t * 58) * gr; m.mira(np.stack([.03 * tem + .22 * (1 - o_(t, (0, 0), (.12, 1, 'a'))), .12 + .20 * gr, 1 + 0 * t], 1), 1, ladea=-12 * (1 - gr) + 5 * tem); boca(m, 16 * gr); fin(m, 'alerta')
    if quiero('caminar'):                                                                              # la derecha empuja, la izquierda viene de arrastre con la punta hacia afuera
        T = 1.5; m = Q(46); t = m.t; u = t / T; z_ = .98; v = z_ / T; cu.suma(m, cu.bucle_a(de('Zombie_Walk_Fwd_Loop'), T, 1), .75, huesos=TRONCO)
        def pie(ini, dura, z0, x, yaw, alza, tal, cae_):                                               # apoyo: pareja hacia atrás; vuelo: adelante con su arco
            f_ = (u - ini) % 1.0; ap = f_ < dura; s = np.clip((f_ - dura) / (1 - dura), 0, 1); z1 = z0 - z_ * dura; z = np.where(ap, z0 - z_ * f_, z1 + (z0 - z1) * (s * s * (3 - 2 * s))); a = np.where(ap, 0, alza * np.sin(np.pi * s) ** .8); k = np.where(ap, tal * C.sm(dura * .72, dura, f_), tal * (1 - C.sm(.25, .95, s)) - cae_ * np.sin(np.pi * s) * (s > .6)); return (x, a, z, yaw, k)
        P = dict(r=pie(.00, .62, .36, -.120, -6, .085, 26, 10), l=pie(.52, .50, .18, .205, 34, .018, 38, 0)); la = np.cos(H * (u - .30)); ba = np.cos(H * (u - .80))
        m.corre(-.050 * la, -.018 + .020 * la - .034 * np.maximum(0, np.cos(H * (u - .66))) ** 3, .022 * np.cos(H * (2 * u - .1))); m.gira('pelvis', Zz, 5.5 * la); m.gira('pelvis', Y, 8 * np.cos(H * (u - .02))); m.gira('spine_01', Zz, -3.5 * la); m.gira('spine_02', X, 3 + 5 * np.maximum(0, ba) ** 2); m.gira('spine_03', Y, -9 * np.cos(H * (u - .05))); m.gira('spine_03', Zz, -4 * la)
        m.gira('upperarm_l', X, -20 * np.cos(H * (u - .16))); m.gira('lowerarm_l', X, -7 - 8 * np.cos(H * (u - .24))); m.gira('hand_l', X, -10 * np.cos(H * (u - .32))); m.gira('upperarm_r', X, -9 + 8 * np.cos(H * (u - .08))); m.gira('lowerarm_r', X, -6 + 7 * np.cos(H * (2 * u - .2))); m.gira('hand_r', X, 9 * np.cos(H * (2 * u - .4)))
        go = np.maximum(0, np.cos(H * (u - .62))) ** 8 + .6 * np.maximum(0, np.cos(H * (u - .10))) ** 8; m.mira(np.stack([.14 * np.sin(H * u + .6), .10 - .16 * go, 1 + 0 * t], 1), 1, ladea=-12 + 8 * la); boca(m, -8 + 14 * go); m.zancada = z_ * 2.19
        cu.pisa(m, base, P, polo, esc=ESC); m.cierra(3); fin(m, 'caminar', True, vel=v, pisa_=False, pie_r=.012, pie_l=.52 * T)
    if quiero('correr'):                                                                               # se lanza: el cuerpo se le va adelante, los brazos buscan y las piernas apenas lo alcanzan
        T = .72; m = Q(23); m.fps = 30.0; n = 23; T = (n - 1) / 30; t = m.t; u = t / T; z_ = 1.62; v = z_ / T; cu.suma(m, cu.bucle_a(de('Sprint_Loop'), T, 1), .45, huesos=TRONCO[:5])
        def pie(ini, dura, z0, x, yaw, alza, tal): f_ = (u - ini) % 1.0; ap = f_ < dura; s = np.clip((f_ - dura) / (1 - dura), 0, 1); z1 = z0 - z_ * dura; z = np.where(ap, z0 - z_ * f_, z1 + (z0 - z1) * (s * s * (3 - 2 * s)) - .10 * np.sin(np.pi * np.clip(s * 1.6, 0, 1))); a = np.where(ap, 0, alza * np.sin(np.pi * s ** .8)); return (x, a, z, yaw, np.where(ap, tal * C.sm(dura * .5, dura, f_), tal * (1 - C.sm(.2, .9, s)) + 34 * np.sin(np.pi * np.clip(s * 1.3, 0, 1))))
        P = dict(r=pie(.0, .36, .34, -.085, -4, .26, 34), l=pie(.50, .36, .26, .110, 20, .17, 40)); la = np.cos(H * (u - .18)); m.corre(-.030 * la, -.060 + .036 * np.cos(H * (2 * u - .72)), .05); m.gira('pelvis', X, 10); m.gira('pelvis', Y, 13 * np.cos(H * u)); m.gira('pelvis', Zz, 5 * la); m.gira('spine_01', X, 5); m.gira('spine_02', X, 6 + 3 * np.cos(H * 2 * u)); m.gira('spine_03', Y, -20 * np.cos(H * u))
        Tm, _ = m.mundo(); s3 = Tm[:, esq.i['neck_01']]; m.mano('r', s3 + np.stack([-.16 + .05 * la, -.06 + .10 * np.cos(H * (u - .1)), .50 + .10 * np.cos(H * (u - .5))], 1), (-1, -.5, 0), .92); m.mano('l', s3 + np.stack([.26 + 0 * t, -.32 + .12 * np.cos(H * (u - .6)), .46 - .24 * np.cos(H * (u - .45))], 1), (1, -.4, -.2), .92); m.gira('hand_r', X, -26); m.gira('hand_l', X, -20 + 18 * np.cos(H * (u - .5)))
        m.mira(np.stack([.10 * np.sin(H * u), .06 + .05 * np.cos(H * 2 * u), 1 + 0 * t], 1), 1, ladea=-10 + 8 * la); boca(m, 6 + 8 * np.cos(H * 2 * u)); m.zancada = z_ * 2.19; cu.pisa(m, base, P, polo, esc=ESC); m.cierra(2); fin(m, 'correr', True, vel=v, pisa_=False, pie_r=.008, pie_l=.50 * T, cad={k: {**x, 'dureza': x['dureza'] * 1.6, 'freno': 6.0} for k, x in CAD.items()})
    if quiero('atacar_1'):                                                                             # el zarpazo: se echa atrás, se cuelga del aire y barre cruzado con la derecha
        m = Q(37); t = m.t; b = de('Zombie_Scratch').tiempo(lambda x: o_(x, (0, .12, 'l'), (.40, .46, 'l'), (.48, .52, 'l'), (.60, .70, 'l'), (.78, .98, 'l'), (1.2, 1.62, 'l')), 37); w = o_(t, (.02, 0), (.26, 1), (.80, .85), (1.18, 0)); m.mezcla(b, w * .94, TRONCO); ant = o_(t, (0, 0), (.34, 1), (.46, .9), (.56, -1, 'g'), (.78, -.8), (1.15, 0)); m.corre(-.03 * ant, .015 * ant - .02 * (ant < 0) * -ant, -.10 * ant)
        m.gira('pelvis', Y, -16 * ant); m.gira('upperarm_l', X, 16 * ant); m.mira([.05, .06, 1], .85 * (1 - .5 * np.maximum(-ant, 0)), ladea=-10 * (1 - w)); boca(m, 14 * o_(t, (.2, 0), (.42, 1), (.62, .2), (.9, 0))); fin(m, 'atacar_1', r=[(0, *PR), (.36, *PR), (.54, -.120, .40, -4), (.86, -.120, .40, -4), (1.14, *PR)], golpe=.56)
    if quiero('atacar_2'):                                                                             # el mazazo: el brazo largo y muerto da la vuelta por atrás y cae de arriba
        m = Q(46); t = m.t; b = de('OverhandThrow', espejo=True).tiempo(lambda x: o_(x, (0, 0, 'l'), (.50, .24, 'l'), (.62, .28, 'l'), (.76, .42, 'l'), (.98, .62, 'l'), (1.5, 1.28, 'l')), 46); w = o_(t, (.03, 0), (.34, 1), (1.0, .9), (1.46, 0)); m.mezcla(b, w * .95, TRONCO); ant = o_(t, (0, 0), (.50, 1), (.62, .95), (.74, -1, 'g'), (1.02, -.85), (1.45, 0)); m.corre(.035 * ant, .035 * np.maximum(ant, 0) - .085 * np.maximum(-ant, 0), -.11 * ant)
        m.gira('pelvis', Y, 20 * ant); m.gira('spine_02', X, -8 * np.maximum(ant, 0) + 12 * np.maximum(-ant, 0)); cim = o_(t, (.12, 0), (.52, 1), (.64, 1), (.735, 0, 'l')); T0, _ = m.mundo(); ho = T0[:, esq.i['upperarm_l']]; m.mano('l', ho + np.stack([.10 + 0 * t, .56 + 0 * t, -.10 + 0 * t], 1), (1, .4, .6), cim * .9); m.mano('l', np.stack([.10 + 0 * t, .30 + .1 * o_(t, (.74, 0), (.82, 1, 'a'), (.95, .3)), .78 + 0 * t], 1), (1, .6, -.2), o_(t, (.64, 0), (.745, 1, 'g'), (1.0, 1), (1.22, 0)) * .92)
        m.mira([.05, .05, 1], .85, ladea=-10 * (1 - w)); boca(m, 16 * o_(t, (.3, 0), (.6, 1), (.8, .1), (1.1, 0))); fin(m, 'atacar_2', l=[(0, *PL), (.52, *PL), (.72, .20, .26, 18), (1.05, .20, .26, 18), (1.40, *PL)], golpe=.745)
    if quiero('lanzarse'):                                                                             # se agazapa quieto un instante y se tira con todo
        m = Q(37); t = m.t; ag = o_(t, (0, 0), (.32, 1), (.44, 1), (.56, 0, 'g')); vu = o_(t, (.44, 0), (.60, 1, 'a'), (.80, 1), (1.18, 0)); m.corre(0, -.15 * ag + .05 * np.sin(np.pi * np.clip((t - .46) / .34, 0, 1)) - .10 * o_(t, (.76, 0), (.86, 1, 'a'), (1.18, 0)), -.12 * ag + .30 * vu); m.gira('pelvis', X, 12 * ag + 22 * vu); m.gira('spine_02', X, 14 * ag + 4 * vu); T0, _ = m.mundo(); s3 = T0[:, esq.i['neck_01']]
        m.mano('r', s3 + [-.24, -.24, .06], (-1, .2, -.8), ag * .9); m.mano('l', s3 + [.34, -.52, -.12], (1, .1, -.8), ag * .8); m.mano('r', s3 + [-.13, .02, .60], (-1, -.3, 0), vu * .95); m.mano('l', s3 + [.17, -.08, .66], (1, -.3, 0), vu * .95); m.gira('hand_r', X, -30 * vu); m.gira('hand_l', X, -26 * vu); m.mira([0, .08, 1], 1, ladea=-12 * (1 - vu)); boca(m, 18 * vu - 6 * ag); e = [(.46, 0), (.60, .10), (.74, 0)]
        fin(m, 'lanzarse', r=[(0, *PR), (.42, *PR), (.70, -.13, .52, -4), (.92, -.13, .52, -4), (1.2, *PR)], l=[(0, *PL), (.48, *PL), (.82, .18, .22, 20), (.96, .18, .22, 20), (1.2, *PL)], golpe=.70)
    if quiero('agarrar'):                                                                              # te tiene: jala hacia él a sacudones y busca con la boca
        T = 1.2; m = Q(37); t = m.t; u = t / T; ja = np.maximum(0, np.cos(H * (2 * u - .2))) ** 3; m.corre(.012 * np.sin(H * u), -.05 - .02 * ja, .09 - .05 * ja); m.gira('pelvis', X, 9 - 4 * ja); m.gira('spine_02', X, 6 - 7 * ja); m.gira('spine_03', Y, 9 * np.sin(H * u)); T0, _ = m.mundo(); s3 = T0[:, esq.i['neck_01']]
        m.mano('r', s3 + np.stack([-.13 + .02 * np.sin(H * u), -.20 + .03 * ja, .48 - .07 * ja], 1), (-1, -.5, -.1)); m.mano('l', s3 + np.stack([.15 + .02 * np.sin(H * u), -.27 + .03 * ja, .50 - .07 * ja], 1), (1, -.5, -.1)); m.gira('hand_r', X, 22); m.gira('hand_l', X, 20); mo = np.maximum(0, np.sin(H * (2 * u - .1))) ** 2; m.mira(np.stack([.16 * np.sin(H * u), -.05 + .10 * mo, 1 + 0 * t], 1), 1, ladea=-16 * np.cos(H * u)); boca(m, 14 - 30 * mo); fin(m, 'agarrar', True, l=[(0, .23, -.06, 26)], r=[(0, -.15, .30, -8)])
    if quiero('surgir'):                                                                               # sale de la tierra: una mano, la otra, la cabeza, el envión, una rodilla y arriba
        n = 73; m = Q(n); t = m.t; sub = o_(t, (0, -1.52), (.34, -1.34, 'a'), (.62, -1.30), (.95, -.98, 'a'), (1.16, -.92), (1.55, -.42), (1.90, -.16), (2.4, 0)); in_ = o_(t, (.5, 0), (.95, 1), (1.5, .8), (2.2, 0)); m.corre(0, sub, -.10 * in_); m.gira('pelvis', X, 20 * in_); m.gira('spine_02', X, 12 * in_ - 14 * o_(t, (0, 1), (.5, 1), (.9, 0))); m.gira('spine_03', Y, 14 * np.sin(t * 5.2) * in_)
        T0, _ = m.mundo(); s3 = T0[:, esq.i['neck_01']]; br = o_(t, (0, 0), (.22, 1, 'a'), (.40, .75), (.52, 1)); a_ = o_(t, (.50, 0), (.66, 1, 'g'), (1.62, 1), (1.95, 0)); b_ = o_(t, (.78, 0), (.92, 1, 'g'), (1.72, 1), (2.1, 0)); alto = np.stack([-.16 + .05 * np.sin(t * 13), -.12 + .40 * br, .30 + .05 * np.cos(t * 11)], 1); m.mano('r', np.stack([-.16 + .06 * np.sin(t * 12), -.14 + .42 * br, .34 + 0 * t], 1), (-1, .3, .2), o_(t, (0, 1), (.52, 1), (.66, 0))); m.mano('r', np.array([-.24, .035, .40]), (-1, .5, -.5), a_)
        m.mano('l', np.stack([.30 + 0 * t, -.30 + .52 * o_(t, (.56, 0), (.76, 1, 'a')), .22 + 0 * t], 1), (1, .3, 0), o_(t, (0, 1), (.78, 1), (.92, 0))); m.mano('l', np.array([.31, .035, .30]), (1, .5, -.5), b_); m.gira('hand_r', X, -55 * a_); m.gira('hand_l', X, -50 * b_); m.mira(np.stack([.35 * np.sin(t * 6) * in_, .55 - .45 * o_(t, (.6, 0), (1.5, 1)), 1 + 0 * t], 1), 1, ladea=-12 + 14 * np.sin(t * 9) * in_); boca(m, 14 * o_(t, (.7, 0), (.95, 1), (1.4, .3), (2.2, 0)))
        kr = o_(t, (1.12, 0), (1.42, 1)); kl = o_(t, (1.48, 0), (1.92, 1)); P = dict(r=(PR[0], np.where(kr < 1, -.62 + .62 * kr + .16 * np.sin(np.pi * kr), 0), -.10 + (PR[1] + .10) * kr, PR[2], 30 * (1 - kr)), l=(PL[0], np.where(kl < 1, -.70 + .70 * kl + .12 * np.sin(np.pi * kl), 0), -.35 + (PL[1] + .35) * kl, PL[2], 45 * (1 - kl))); P['r'] = (P['r'][0], np.minimum(P['r'][1], sub + 1.52 - .0) if False else P['r'][1] + np.minimum(0, sub + .92), *P['r'][2:]); P['l'] = (P['l'][0], P['l'][1] + np.minimum(0, sub + .92), *P['l'][2:]); cu.pisa(m, base, tobillo_p(P), polo, esc=ESC); cu.cuelga(m, CAD, CAPS, False, piso=-9.0); O['surgir'] = m.dato('surgir', False, rompe=.06, mano=.66, mano_2=.92, pie=1.42)
    for n, s, d in (('herido_f', -1, 1), ('herido_b', 1, 1)):                                          # el golpe entra, el cuerpo se quiebra por ahí y vuelve
        if not quiero(n): continue
        m = Q(12); t = m.t; a = o_(t, (0, 0), (.07, 1, 'a'), (.16, .55), (.366, 0)); b = o_(t, (.02, 0), (.12, 1, 'a'), (.22, .4), (.366, 0)); m.corre(.02 * a, -.02 * a, .10 * s * a); m.gira('pelvis', X, 7 * s * a); m.gira('spine_02', X, (17 if s < 0 else -15) * s * s * (-1 if s < 0 else 1) * a if False else 16 * s * a); m.gira('spine_03', Y, 15 * a); m.gira('spine_03', X, 10 * s * a); m.gira('upperarm_l', X, -34 * b * s); m.gira('upperarm_r', X, -26 * b * s); m.gira('upperarm_l', Zz, 20 * b); m.gira('upperarm_r', Zz, -20 * b)
        m.mira(np.stack([.25 * a, .10 + (.55 if s < 0 else .62) * b * 1.0, 1 + 0 * t], 1), 1, ladea=-12 + 20 * b); boca(m, 18 * b); fin(m, n, l=[(0, *PL)], r=[(0, *PR)])
    if quiero('aturdido'):                                                                             # la cabeza le da vueltas y el cuerpo va detrás
        T = 1.8; m = Q(55); t = m.t; u = t / T; c, s = np.cos(H * u), np.sin(H * u); m.corre(.045 * c, -.035 + .012 * np.cos(H * 2 * u), .040 * s); m.gira('spine_01', Zz, -7 * c); m.gira('spine_02', X, 6 + 7 * s); m.gira('spine_03', Zz, -6 * np.cos(H * (u - .08))); m.gira('upperarm_r', Zz, 14); m.gira('lowerarm_r', X, 34 + 6 * s); m.gira('upperarm_l', X, -9 * np.sin(H * (u - .15))); m.gira('upperarm_l', Zz, 6 * np.cos(H * (u - .15))); m.gira('upperarm_r', X, 9 * np.sin(H * (u - .2)))
        m.mira(np.stack([.55 * np.cos(H * (u - .12)), -.05 + .42 * np.sin(H * (u - .12)), 1 + 0 * t], 1), 1, ladea=26 * np.sin(H * (u - .05))); boca(m, 8 + 5 * s); fin(m, 'aturdido', True)
    if quiero('morir_1'):                                                                              # de espaldas: se le van las rodillas y lo que queda cae para atrás
        m = Q(28); t = m.t; b = de('Death01').tiempo(lambda x: o_(x, (0, .10, 'l'), (.22, .62, 'l'), (.55, .95, 'l'), (.90, 1.25, 'l')), 28); w = o_(t, (0, 0), (.20, 1)); m.mezcla(b, w); go = o_(t, (0, 0), (.07, 1, 'a'), (.3, 0)); m.gira('spine_02', X, -18 * go); m.gira('spine_03', Y, 22 * go); m.gira('Head', X, -26 * go); m.gira('upperarm_l', Zz, 30 * go); boca(m, 20 * o_(t, (0, 0), (.1, 1, 'a'), (.9, .7))); cu.cuelga(m, CAD, CAPS, False); O['morir_1'] = m.dato('morir_1', False, cae=.80)
    if quiero('morir_2'):                                                                              # de frente: se queda sin piernas, las rodillas al barro y la cara detrás
        m = Q(30); t = m.t; ro = o_(t, (.04, 0), (.38, 1, 'g'), (.97, 1)); ca = o_(t, (.34, 0), (.92, 1, 'g')); go = o_(t, (0, 0), (.08, 1, 'a'), (.34, 0)); m.corre(.03 * ro, -.40 * ro - .14 * ca, .02 * ro + .20 * ca); m.gira('pelvis', X, 6 * ro + 52 * ca - 12 * go); m.gira('spine_02', X, 14 * ro - 10 * ca); m.gira('spine_03', Zz, -12 * ca); m.gira('Head', X, 34 * ro - 60 * ca); m.gira('upperarm_l', X, 22 * ro - 60 * ca); m.gira('upperarm_r', X, 26 * ro - 44 * ca); m.gira('lowerarm_r', X, 40 * ro)
        boca(m, 12 * ro); P = dict(l=(PL[0], 0 * t, PL[1] - .16 * ro, PL[2], 62 * ro), r=(PR[0], 0 * t, PR[1] - .34 * ro, PR[2], 62 * ro)); cu.pisa(m, base, tobillo_p(P), {'l': (.3, -.6, 1), 'r': (-.2, -.6, 1)}, esc=ESC); cu.cuelga(m, CAD, CAPS, False); O['morir_2'] = m.dato('morir_2', False, rodillas=.38, cae=.90)
    # lo suyo antes de verte: de rodillas sobre un muerto que tiene una celda adelante (0,46 m)
    KL, KR = (.155, -.300, 16, 0, 70), (-.150, -.265, -12, 0, 70)                                      # las puntas de los pies cuando está hincado
    def hincado(m, l=None, r=None, w=1.0): return cu.hinca(m, base, tobillo(l or [(0, *KL)]), tobillo(r or [(0, *KR)]), {'l': (.26, 0, 1), 'r': (-.22, 0, 1)}, esc=ESC, w=w)
    if quiero('comer', 'comer_sale'):                                                                  # mete las manos, tironea, arranca, y se lo lleva a la boca con las dos
        T = 2.4; m = Q(73); t = m.t; ca = o_(t, (0, 1), (.50, 1), (.94, .25, 'g'), (1.10, 0), (1.92, 0), (2.4, 1)); t1 = o_(t, (.42, 0), (.50, 1, 'a'), (.64, 0)); t2 = o_(t, (.70, 0), (.92, 1, 'g'), (1.12, .35), (1.45, 0)); bo = o_(t, (.96, 0), (1.22, 1), (1.98, 1), (2.28, 0)); sac = np.sin(H * 5.2 * (t - 1.26)) * o_(t, (1.24, 0), (1.32, 1), (1.62, .8), (1.74, 0)); ve = o_(t, (1.58, 0), (1.74, 1, 'a'), (2.02, 1), (2.22, 0)); am = np.sin(H * 1.9 * t) * ca * o_(t, (0, 1), (.36, 1), (.46, 0), (1.9, 0), (2.2, 1))
        m.corre(-.012 * am + .018 * sac, 0, .040 + .030 * ca - .050 * t2 - .02 * t1); m.gira('pelvis', X, 13 + 13 * ca - 11 * t2 - 4 * t1); m.gira('spine_01', X, 6 + 6 * ca - 6 * t2); m.gira('spine_02', X, 3 + 8 * ca - 8 * t2 - 4 * t1); m.gira('spine_03', X, 1 + 7 * ca - 8 * t2 - 4 * t1); m.gira('spine_03', Y, 9 * am + 7 * t2); m.gira('spine_02', Zz, 4 * am); hincado(m)
        Tm, Qm = m.mundo(); h = Tm[:, esq.i['Head']]; hq = qmul(Qm[:, esq.i['Head']], qinv(esq.mundo()[1][esq.i['Head']])); bd_ = h + qrot(hq, np.broadcast_to([.0, -.075, .135], (m.n, 3))); d = lambda *a: np.stack([np.broadcast_to(np.asarray(k, float), (m.n,)) for k in a], 1); jal = t1 * .055 + t2 * .17
        for s_, x, fa in ((1, .075, 0), (-1, -.085, np.pi)):
            P = d(x + .02 * am * s_, .185 + .050 * np.sin(H * 1.9 * t + fa) * ca + jal * .9, .465 + .035 * np.cos(H * 1.9 * t + fa) * ca - jal * .75); P = P * (1 - bo[:, None]) + (bd_ + d(s_ * .045, -.012, .012)) * bo[:, None]; m.mano('l' if s_ > 0 else 'r', P, (s_ * .9, -.10, -.55)); m.gira('hand_l' if s_ > 0 else 'hand_r', X, 22 * ca - 18 * bo)
        m.mira(d(.05 * am + .22 * sac - .85 * ve, -1.05 * ca - .62 * bo * (1 - ve) + .06 * ve + .12 * t2, 1.0 - .25 * ve), 1, ladea=-10 * ca - 12 * sac + 13 * ve); boca(m, -14 * ca + 10 * t2 + 12 * o_(t, (1.02, 0), (1.20, 1), (1.28, 0)) + bo * (-6 + 13 * np.sin(H * 3.3 * t))); fin(m, 'comer', True, pisa_=False, arranca=.90, mastica=1.30)
    if quiero('comer_sale') and 'comer' in O:                                                          # la cabeza se alza primero, y el cuerpo se para a los tumbos detrás de ella
        n = 16; t = np.arange(n) / 30; w = o_(t, (.05, 0), (.42, 1)); m = cu.entre(esq, cu.postura(O['comer']), (esq.q, np.zeros(3)), w); ca = o_(t, (0, 0), (.09, 1, 'a'), (.30, .7), (.5, 0)); tu = o_(t, (.16, 0), (.32, 1), (.5, 0)); m.corre(.050 * tu, 0, .035 * tu); m.gira('spine_02', X, -9 * ca); m.gira('spine_03', X, -9 * ca); m.gira('spine_03', Zz, -9 * tu); m.gira('spine_02', Y, 10 * tu); m.gira('upperarm_l', Zz, 26 * tu); m.gira('upperarm_r', Zz, -18 * tu)
        m.mira(np.stack([.30 * ca, .10 + .05 * ca, 1 + 0 * t], 1), np.maximum(ca, w) * .9, ladea=-14 * ca); boca(m, 10 * ca); cu.pies(m, base, tobillo([(0, *KL), (.22, *KL), (.47, *PL)]), tobillo([(0, *KR), (.03, *KR), (.27, *PR)]), polo, esc=ESC); fin(m, 'comer_sale', pisa_=False)
    return O

# ---------------------------------------------------------------- mirar
def carne(h=0.0036):
    c = cuerpo(); V, N, T, tg = c.malla(h); O = dict(V=V, N=N, T=T, tg=tg)
    esq, base = esqueleto()
    for n, mu in (('h', False), ('m', True)): k = C.Carne(esq, base, ESC); cabeza(k, mu); V, N, T, tg = k.malla(h * 0.62); O.update({f'V{n}': V, f'N{n}': N, f'T{n}': T, f'tg{n}': tg})
    k = munon(); V, N, T, tg = k.malla(h * 0.7); O.update(Vq=V, Nq=N, Tq=T, tgq=tg); np.savez(f'{D}/carne.npz', **O)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'; h = float(sys.argv[2]) if len(sys.argv) > 2 and q == 'carne' else 0.0036
    if q == 'carne':
        carne(h); Z = np.load(f'{D}/carne.npz'); crudo([(Z['V'], Z['N'], Z['T'], Z['tg']), (Z['Vh'], Z['Nh'], Z['Th'], Z['tgh'])], f'{D}/carne.png', k=5)
        c = C.Carne(*esqueleto(), ESC); h, R = marco_cabeza(c); L = []
        for a in 'hm':
            V, N, T, g = (Z[x + a] for x in ('V', 'N', 'T', 'tg')); A = np.concatenate([ETI[np.minimum(g, 9)], np.ones((len(V), 1))], 1); M = np.tile([.5, 0, 0, 0], (len(V), 1)); G = f.rot((1, 0, 0), math.radians(-24)); L += [C.pinta((V - h((0, 0, 0))) @ R @ G.T + [0, .15, 0], N @ R @ G.T, A, M, T, r, 20, (20, 20), luz=C.DIA, pie=(10, 16)) for r in (45, 5, -45, 90)]
        C.hoja(L, 4, 1, f'{D}/cabezas.png')
    if q == 'tela':
        mortaja(); Z, B = np.load(f'{D}/mortaja.npz'), np.load(f'{D}/carne.npz'); V, T = Z['V'], Z['T']; nu, nv = Z['n']; X = C.afina(np.concatenate([V, Z['u'][:, None], Z['v'][:, None]], 1).reshape(nu, nv, 5), 4); n, m, _ = X.shape; Q, T = C.caras(n, m); X = X.reshape(-1, 5)
        L = [(B['V'], B['N'], B['T'], B['tg']), (B['Vh'], B['Nh'], B['Th'], B['tgh'])]
        for i, g in enumerate((corte_largo, corte_roto)): v, t, _ = C.recorta(X[:, :3], T, g(X[:, 3], X[:, 4], Z['fv']), X[:, 3:]); crudo(L + [(v, C.normales_de(v, t), t, (.80, .76, .66))], f'{D}/tela{i}.png', k=5)
    if q == 'adornos': adornos()
    if q == 'armar':
        import pickle; L, esq = armar(); pickle.dump((L, esq), open(f'{D}/armado.pkl', 'wb')); print({m.nombre: len(m.j[2]) for m in L})
        for v in VARIANTES: X = C.juntos(L, v['grupos']); print(v['n'], len(X[2])); mirar(X[0], X[1], X[2], X[3], X[4], f'{D}/v_{v["n"]}.png', k=6)
    if q == 'exportar':
        import pickle; L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = sys.argv[2].split(',') if len(sys.argv) > 2 else None; K = clips(esq, cu.esqueleto_ual(), solo)
        if solo: import leer_c3d as lc; vie = lc.Cuerpo(SALE); K = {**{n: dict(n=n, q=q, r=r, dur=k['dur'], fps=k['fps'], bucle=k['bucle'], ev=k['ev'], **({'zancada': k['zancada']} if 'zancada' in k else {})) for n, (k, r, q) in vie.clips.items()}, **K}
        K = list(K.values()); C.escribe_c3d(SALE, 'zombi', L, esq, K, 1.62, dict(cadenas=C.ficha('zombi', esq, FICHA, CUELGAN, K)))
    if q == 'retrato':                                                                               # retrato [variante] [clip:segundo] [rumbo] [salida]
        import pickle, leer_c3d as lc; L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); v = next(v for v in VARIANTES if v['n'] == (sys.argv[2] if len(sys.argv) > 2 else 'enterrado')); m, t = (sys.argv[3] if len(sys.argv) > 3 else 'caminar:0.3').split(':'); k, r, qq = lc.Cuerpo(SALE).clips[m]; i = min(int(float(t) * k['fps']), k['cuadros'] - 1); C.retrato(L, esq, sys.argv[5] if len(sys.argv) > 5 else f'{D}/retrato.png', v['grupos'], qq[i], r[i], float(sys.argv[4]) if len(sys.argv) > 4 else 28, expo=float(C.os.environ.get('EXPO', .8)))
