"""El que se mudó al sepulcro (28 dic 2026): un ermitaño del tamaño de una mesa que lleva a la espalda la cabecera de un sarcófago, con la cara de piedra del difunto mirando por encima de sus ojos, y una pinza derecha que pesa más que él.
Escondido es un sepulcro roto: la piedra echada, la cara al cielo y las velas consumidas. La piedra se esculpe en ese sitio (acostada) y se lleva a la espalda.
    $PY cangrejo_cripta.py ver | cerca | clips <nombres|todos> [lado] [alto] | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos: 1 la cara del caballero, 2 la de la dama, 3 la del abad con su mitra y las velas prendidas (el campeón).
"""
import sys, math, pickle, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda; esp = lambda p: v3(p) * [-1, 1, 1]
ID = 'cangrejo_cripta'; ALTO = 1.45
C = {k: hexa(v) for k, v in dict(cascara='#30131a', alta='#5e261c', cresta='#ad7a4a', hondo='#150a0c', coyuntura='#a8835e', panza='#8d7359', punta='#17100f', muela='#d8cbab', percebe='#b9b19c', piedra='#5b5d54', clara='#8f8d7d', costra='#161714', tierra='#362b21', musgo='#3a4526', azul='#24405e', rojo='#5c211d', oro='#8f6c2a', cera='#cfc3a0', cera2='#8e8162', soga='#3b2a22', cuenta='#5d4433', hierro='#6b665c', llama='#ffb54a').items()}

# ------------------------------------------------------------------ las medidas
TIL = 52.0; RB = rx(gr(TIL)); OB = v3(0, .854, -.288); PIV = v3(0, .50, -.05)      # la piedra: cuánto va parada a la espalda, dónde queda su centro y de dónde se mece
ped = lambda P: OB + (RB @ np.atleast_2d(np.asarray(P, float)).T).T
CAD = {1: (.185, .420, .200), 2: (.215, .420, .070), 3: (.195, .430, -.070)}; PIE = {1: (.80, 0, .64), 2: (1.00, 0, .12), 3: (.86, 0, -.46)}; TRA = (.40, .17, .34, .30)
class M: k = 1.0; J = {i: al.Zanca.reposo(CAD[i], PIE[i], [q * (1.06 if i == 2 else 1.0) for q in TRA], -40, -74) for i in (1, 2, 3)}
PATAS = [l + str(i) for l in 'lr' for i in (1, 2, 3)]
HOM, COD, MUN, DIR = v3(-.170, .430, .260), v3(-.360, .505, .400), v3(-.460, .435, .545), uni(v3(.25, -.06, .97)); K1 = 1.20; FD = cb.eje(DIR); GOZ = v3(0, .095, .36)      # la pinza grande: hombro, codo, muñeca y hacia dónde va; dónde gira el dedo
HOM2, COD2, MUN2, DIR2, K2 = v3(.165, .420, .280), v3(.300, .450, .390), v3(.340, .390, .510), uni(v3(-.20, -.10, .97)), .44; FD2 = cb.eje(DIR2)
VELAS = [((.315, .272, -.395), .115, 2), ((-.325, .272, -.330), .062, 5), ((-.275, .272, -.430), .150, 8)]      # dónde, alto (en el sitio de la piedra)
ROS = [ped((.418, .285, .10))[0]]; ROS += [ROS[0] - v3(0, .115 * j, 0) for j in (1, 2, 3)]
def esqueleto():
    E = cb.Esqueleto(); E.pon('pelvis', None, (0, .46, -.02)); E.pon('lomo_2', 'pelvis', (0, .46, .06)); E.pon('boca', 'lomo_2', (0, .43, .33)); [E.pon(f'ojo_{l}', 'lomo_2', m((.078, .525, .315))) for l, m in (('l', v3), ('r', esp))]
    E.pon('blando', 'lomo_2', (0, .500, -.050)); E.pon('pinza_r_1', 'lomo_2', HOM); E.pon('pinza_r_2', 'pinza_r_1', MUN); E.pon('pinza_r_3', 'pinza_r_2', MUN + FD.T @ GOZ * K1); E.pon('pinza_l_1', 'lomo_2', HOM2); E.pon('pinza_l_2', 'pinza_l_1', MUN2); E.pon('pinza_l_3', 'pinza_l_2', MUN2 + FD2.T @ GOZ * K2)
    for l, m in (('l', v3), ('r', esp)): [E.pon(f'pelo_{l}_{j + 1}', 'lomo_2' if j == 0 else f'pelo_{l}_{j}', m(ANT[j]), fin=m(ANT[j + 1])) for j in range(3)]
    E.pon('piedra', 'pelvis', PIV); [E.pon(f'llama_{i}', 'piedra', ped(v3(p) + v3(0, h + .012, 0))[0]) for i, (p, h, _) in enumerate(VELAS)]; [E.pon(f'cuelga_ros_{j + 1}', 'piedra' if j == 0 else f'cuelga_ros_{j}', ROS[j], fin=ROS[j + 1]) for j in range(3)]
    for l, m in (('l', v3), ('r', esp)): [E.pon(f'pata_{l}{i}_{j + 1}', 'lomo_2' if j == 0 else f'pata_{l}{i}_{j}', m(M.J[i][j]), fin=m(M.J[i][j + 1])) for i in (1, 2, 3) for j in range(4)]
    return E.cerrar()
ANT = [v3(.048, .500, .375), v3(.115, .640, .560), v3(.215, .700, .760), v3(.350, .680, .960)]

# ------------------------------------------------------------------ esculpir y pegar
def duro(E, L, f, hueso, n, n2, pinta, h=.0075, grupo=0, parte=0, mapa=None, mat=(.45, 0, 0, 0), granos=None, cincela=None, fino=None, nombre='cascara', ang=38, hh=5, espeja=False):
    """Un pedazo duro (cáscara o piedra) pegado a un hueso. granos: (separación, alto, radio, máscara) los tubérculos. mapa: del sitio donde se esculpe al cuerpo parado."""
    b = Barro(); f(b); V, N, T = b.cocer(h); g = np.zeros(len(V))
    if granos: se, al_, ra, mas = granos; from scipy.spatial import cKDTree; k = cb.siembra(V, N, mas(V, N), se, 500, n % 11); g = np.exp(-(cKDTree(V[k]).query(V)[0] / ra) ** 2); V = V + N * (g * al_)[:, None]; N = cb.normales_malla(V, T)
    hon = cb.hondura(V, N, T, hh); Nc = N
    if cincela: V, Nc, _ = al.cincel(V, N, T, cincela[0], cincela[1], 3 + n % 7, .06)
    c = pinta(V, uni(N * .6 + Nc * .4), hon, g); X, Nn, F, D = cb.pareja(V, Nc, T, n, None if fino is None else fino(V), dict(c=cb.lineal(np.clip(c, 0, 1)))); V2, N2, F2, D2, ix = al.cantos(X, F, ang, D); T2 = al.liviana_partida(X, Nn, F, V2, N2, ix, n2)
    if mapa: V2, N2 = mapa[1] + (mapa[0] @ V2.T).T, (mapa[0] @ N2.T).T
    if espeja: V2, N2, F2, T2 = V2 * [-1, 1, 1], N2 * [-1, 1, 1], F2[:, ::-1].copy(), T2[:, ::-1].copy()
    L.append(cb.Trozo(V2, N2, F2, cb.srgb(D2['c']), mat, *cb.pegado(len(V2), E[hueso]), parte, grupo, T2=T2, nombre=nombre)); L[-1].hueso = hueso; return L[-1]
def pone(E, L, V, N, T, c, mat, hueso, T2=None, grupo=0, parte=0, nombre='', mapa=None):
    if mapa: V, N = mapa[1] + (mapa[0] @ np.asarray(V, float).T).T, (mapa[0] @ np.asarray(N, float).T).T
    L.append(cb.Trozo(V, N, T, c, mat, *cb.pegado(len(V), E[hueso]), parte, grupo, T2=T2, nombre=nombre)); L[-1].hueso = hueso; return L[-1]

# ------------------------------------------------------------------ el cangrejo
def caparazon(b):
    b.huevo((0, .455, .13), (.262, .130, .240), k=.03); b.huevo((0, .430, .24), (.225, .105, .150), k=.05); b.huevo((.108, .548, .09), (.082, .042, .105), k=.035, par=True); b.huevo((0, .565, .01), (.085, .042, .100), k=.035); b.huevo((0, .545, .205), (.070, .036, .070), k=.03); b.huevo((0, .355, .14), (.205, .055, .205), k=.03)
    b.tubo([(-.215, .52, .13), (-.075, .57, .105), (0, .575, .125), (.075, .57, .105), (.215, .52, .13)], (0, 0), op='surco', am=.034, k=.020); b.tubo([(.046, .61, -.10), (.040, .59, .08)], (0, 0), op='surco', am=.022, k=.015, par=True)
    b.hueso((0, .505, .33), (0, .530, .455), .042, .007, k=.02); b.hueso((.128, .505, .305), (.165, .555, .415), .030, .005, k=.012, par=True); b.hueso((.198, .490, .250), (.268, .520, .345), .030, .005, k=.012, par=True); b.hueso((.238, .470, .165), (.325, .495, .230), .028, .005, k=.012, par=True); b.huevo((.082, .530, .350), (.044, .036, .052), k=.012, op='-', par=True)
def pinta_c(V, N, hon, g):
    """La cáscara: vino tinto casi negro en lo hondo, óxido en lo alto, los granos y las puntas de hueso, y la panza pálida."""
    n1, n2 = ru(V, 7, 3, 1), ru(V, 26, 2, 4); c = capa(tono(len(V), C['cascara']), C['alta'], np.clip(.55 * sua(-.1, .8, N[:, 1]) + .9 * hon + .55 * n1, 0, 1)); c = capa(c, C['hondo'], np.clip(-hon * 1.6 - .06, 0, .9)); c = capa(c, C['panza'], .85 * sua(-.25, -.75, N[:, 1] + .2 * n1)); c = capa(c, C['cresta'], .85 * g); return c * (1 + .12 * n2)[:, None]
def brazo(b, p, q, r, k=1.0): b.hueso(p, q, .058 * k, .085 * k, k=.03); b.huevo(q, (.095 * k, .088 * k, .095 * k), k=.02); b.hueso(q, r, .086 * k, .066 * k, k=.02); b.hueso(q + v3(0, .05 * k, 0), q + v3(-.01, .125 * k, .02), .034 * k, .006, k=.015)
def palma(b):      # en el sitio de la pinza: z a lo largo, y hacia donde abre
    b.huevo((0, .005, .205), (.108, .178, .220), k=.03); b.huevo((0, .105, .300), (.086, .080, .098), k=.04); b.huevo((0, 0, .04), (.074, .080, .080), k=.04); b.tubo([(0, -.080, .33), (0, -.118, .47), (0, -.098, .61), (0, -.040, .715)], (.080, .066, .046, .013), k=.03)
    [b.huevo((0, y, z), (.034 * r, .024 * r, .030 * r), k=.010) for y, z, r in ((-.040, .435, 1.1), (-.050, .515, 1.0), (-.046, .588, .8), (-.030, .650, .6))]; [b.hueso((.0, .165 - .02 * abs(j - 1.4), .08 + .085 * j), (.0, .235 - .02 * abs(j - 1.4), .10 + .090 * j), .032, .006, k=.014) for j in range(4)]; b.tubo([(.10, .06, .10), (.112, .0, .22), (.085, -.06, .36)], (0, 0), op='surco', am=.020, k=.02, par=True)
def dedo(b):
    b.tubo([(0, .095, .355), (0, .175, .465), (0, .150, .610), (0, .025, .735)], (.066, .062, .046, .012), k=.02); [b.huevo((0, y, z), (.030 * r, .024 * r, .030 * r), k=.010) for y, z, r in ((.108, .470, 1.0), (.096, .548, .95), (.066, .622, .7))]; [b.hueso((0, .205 - .012 * j * j, .43 + .075 * j), (0, .255 - .016 * j * j, .455 + .085 * j), .026, .005, k=.012) for j in range(3)]
def pinta_z(tope):
    def f(V, N, hon, g): c = pinta_c(V, N, hon, g); z = V[:, 2]; mu = sua(.030, .012, np.abs(V[:, 0])) * 0; c = capa(c, C['alta'], .5 * sua(.10, .40, z)); c = capa(c, C['punta'], sua(.60, .68, z)); return c
    return f
def cangrejo(E, L):
    arr = lambda V, N: sua(.0, .5, N[:, 1]) * 1.0
    duro(E, L, caparazon, 'lomo_2', 520, 330, pinta_c, granos=(.052, .012, .013, arr), mat=(.42, 0, .05, 0)); duro(E, L, lambda b: brazo(b, HOM, COD, MUN), 'pinza_r_1', 170, 96, pinta_c, granos=(.050, .010, .012, arr), mat=(.42, 0, .05, 0))
    g = (.046, .013, .013, lambda V, N: sua(.72, .60, V[:, 2]) * sua(.55, .35, V[:, 2] + .4 * (np.abs(V[:, 0]) < .02)) + .02); q = dict(mat=(.40, 0, .05, 0)); duro(E, L, palma, 'pinza_r_2', 420, 270, pinta_z(0), granos=g, mapa=(FD.T * K1, MUN), **q); duro(E, L, dedo, 'pinza_r_3', 170, 110, pinta_z(0), mapa=(FD.T * K1, MUN), **q)
    duro(E, L, lambda b: brazo(b, HOM2, COD2, MUN2, .56), 'pinza_l_1', 80, 40, pinta_c, **q); duro(E, L, palma, 'pinza_l_2', 150, 70, pinta_z(0), h=.012, mapa=(FD2.T * K2, MUN2), **q); duro(E, L, dedo, 'pinza_l_3', 70, 34, pinta_z(0), h=.012, mapa=(FD2.T * K2, MUN2), **q)
    for p in L: p.N = uni(p.N)
    duro(E, L, lambda b: (b.hueso((.042, .425, .325), (.034, .350, .400), .034, .020, k=.012, par=True), b.hueso((.034, .350, .400), (.012, .392, .432), .020, .010, k=.010, par=True)), 'boca', 80, 40, lambda V, N, hon, g: capa(pinta_c(V, N, hon, g), C['coyuntura'], .45), h=.006, **q)
    # las muelas y las puntas de la pinza, los percebes del dorso
    d = np.random.default_rng(4); P = [(-.092, .055, .16, .030), (-.102, .015, .21, .024), (-.086, .080, .22, .022), (-.105, .040, .11, .021), (-.098, -.035, .17, .018), (-.070, .125, .17, .024)]
    for x, y, z, r in P: a = v3(x, y, z); n = uni(v3(x, y * .4, (z - .2) * .5)); V, N, T = cb.cono(a - n * .012, a + n * r * 1.15, r, 6, .5); V[12] = a + n * r * .55; pone(E, L, V, N, T, capa(tono(len(V), C['percebe']), C['punta'], np.r_[np.zeros(12), 1]), (.8, 0, 0, 0), 'pinza_r_2', T[::2], nombre='percebe', mapa=(FD.T * K1, MUN))
    Q = [(0, .485, -.010), (0, .560, -.070), (0, .650, -.130), (.012, .735, -.195), (.050, .795, -.245), (.100, .795, -.262), (.130, .745, -.240), (.122, .690, -.205)]; V, N, T, T2, ix, an = al.manga(Q, [.128, .134, .124, .112, .094, .076, .056, .034], 9, (1, 0, 0), [0, 2, 4, 6, 7], 3, .7, pellizca=lambda s_, a: 1 + .07 * np.sin(a * 2 + 9 * s_)); c = capa(tono(len(V), hexa('#b98d80')), hexa('#7a4a4c'), .7 * (ix % 2 == 0) + .5 * ru(V, 12, 2, 3)); c = capa(c, hexa('#d9b7a4'), .5 * sua(.2, .9, np.sin(an))); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.30, 0, .25, 0), *cb.pegado(len(V), E['blando']), 0, 0, T2=T2, nombre='blando'))
    # los ojos en sus varas
    for l, m in (('l', v3), ('r', esp)): a, b = m((.078, .520, .310)), m((.112, .672, .395)); V, N, T, u, an = cb.cordon([a, mez(a, b, .5) + v3(0, .006, 0), b], [.026, .018, .022], 5); pone(E, L, V, N, T, capa(tono(len(V), C['cascara']), C['coyuntura'], u), (.4, 0, .1, 0), f'ojo_{l}', cb.colapsa(V, N, T, 10), nombre='vara'); L += ar.ojo(E, b + v3(0, .018, .006), .040, v3(m((.3, .35, 1))), '#f0a030', .30, f'ojo_{l}', lejos=1.15)
    # las antenas
    for l, m in (('l', v3), ('r', esp)): Q = cb.curva([m(q) for q in ANT], 7); V, N, T, u, an = cb.cordon(Q, [.015, .012, .010, .008, .005], 3); s = u * 3; H = np.zeros((len(V), 4), int); W = np.zeros((len(V), 4)); j = np.clip(s.astype(int), 0, 2); H[:, 0] = [E[f'pelo_{l}_{k + 1}'] for k in j]; W[:, 0] = 1; L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['alta']), C['coyuntura'], u), (.5, 0, .1, 0), H, W, 0, 0, T2=cb.colapsa(V, N, T, 10), nombre='antena'))
    # las patas
    def pinta_p(tr, tt, arr_, V, N): n1 = ru(V, 14, 2, 6); c = capa(tono(len(V), C['cascara']), C['alta'], np.clip(.35 + .45 * arr_ + .8 * n1, 0, 1)); c = capa(c, C['coyuntura'], .85 * np.maximum(sua(.14, .02, tt), sua(.88, .97, tt)) * (tr < 3)); c = capa(c, C['hondo'], .55 * sua(-.3, -.9, arr_)); c = capa(c, C['cresta'], .55 * np.exp(-((tt - .5) / .10) ** 2) * (tr == 2)); return capa(c, C['punta'], (tr == 3) * sua(.45, .75, tt)), np.tile([.42, 0, .05, 0], (len(V), 1))
    for l in 'lr':
        for i in (1, 2, 3):
            q, Q = ar.pata(E, M, l, i, pinta_p, lados=8, gordo=1.12, anillos=ANILLOS, blando=.022, codo=.014, punta=.0085); L.append(q); L.append(ar.plantar(Q, [(0, .30, 0, .050, .030, .6), (0, .55, 0, .062, .034, .6), (0, .80, 0, .070, .036, .6), (1, .45, 0, .060, .034, .5), (2, .22, 0, .046, .026, .6), (2, .48, 0, .050, .026, .6), (2, .74, 0, .040, .022, .6)], C['cresta'], q.parte[0], una=1))
ANILLOS = [(0, .00, .036, .046, 1), (0, .14, .034, .044, 0), (0, .46, .042, .056, 1), (0, .84, .040, .050, 1), (0, .965, .046, .052, 0), (1, .10, .038, .042, 1), (1, .50, .044, .049, 1), (1, .93, .034, .038, 0), (2, .07, .030, .034, 1), (2, .34, .035, .042, 1), (2, .74, .029, .033, 0), (2, .95, .028, .030, 1), (3, .08, .023, .026, 0), (3, .42, .021, .025, 1), (3, .82, .012, .014, 0), (3, .975, .0055, .0065, 1)]

# ------------------------------------------------------------------ la cabecera del sarcófago (acostada: x a lo ancho, y para arriba, z hacia los pies)
def ojiva(z, y0, y1, w, f=1.0): return [(z - w, y0), (z + w, y0), (z + w, y0 + (y1 - y0) * .60), (z + w * .62, y0 + (y1 - y0) * .84), (z, y1), (z - w * .62, y0 + (y1 - y0) * .84), (z - w, y0 + (y1 - y0) * .60)]
def cajon(E, L):
    """Las losas del cajón: la tapa, los dos costados con sus nichos y sus dolientes, la cabecera con la cruz, el fondo tosco y la rotura donde le falta el resto."""
    pi = pinta_s('cajon'); ma_ = (RB, OB)
    def pon(V, N, T, T2, c, nombre='losa', asp=.90): pone(E, L, V, N, T, c, (asp, 0, 0, 0), 'piedra', T2, nombre=nombre, mapa=ma_)
    def losa(Q, sube, canto, la=.25, la2=.48, oscura=None, toca=None, rot=True):
        V, N, T, k = al.prisma(Q, sube, canto); V, N, T, T2, (k,) = al.parte_caras(V, N, T, la, la2, (k.astype(int),)); c = pi(V, N, np.where(k == 3, .45, 0.0), 0 * k)
        if rot: c = capa(c, C['clara'], .55 * sua(.36, .42, V[:, 2]) * (np.abs(N[:, 2]) > .3) * (N[:, 2] > 0))
        if oscura is not None: c = capa(c, C['costra'] * .40, .96 * (N @ v3(oscura) > .7))
        if toca: V, c = toca(V, N, k, c)
        pon(V, N, T, T2, c)
    tapa = [(-.415, -.535), (.330, -.535), (.415, -.470), (.415, .400), (.355, .455), (.295, .385), (.215, .490), (.105, .445), (.020, .520), (-.085, .455), (-.170, .540), (-.265, .470), (-.335, .520), (-.415, .410), (-.415, .13), (-.385, .07), (-.415, .01)]; losa([(x, .190, z) for x, z in tapa], (0, .068, 0), .022, oscura=(0, -1, 0))
    for s, bo in ((1, ((.46, -.200), (.415, -.115), (.490, -.020), (.420, .070), (.455, .192))), (-1, ((.36, -.200), (.440, -.130), (.395, -.030), (.485, .060), (.430, .192)))): losa([(s * .295, -.200, -.500)] + [(s * .295, y, z) for z, y in bo] + [(s * .295, .192, -.500)], (s * .070, 0, 0), .006, oscura=(-s, 0, 0))
    losa([(x, y, -.430) for x, y in ((-.365, -.200), (.365, -.200), (.365, .192), (-.365, .192))], (0, 0, -.070), .008, oscura=(0, 0, 1), rot=False); d = np.random.default_rng(8)
    def tosca(V, N, k, c): m = (k == 0); V = V + N * (m * (.016 * ru(V, 9, 2, 5) - .004))[:, None]; c = np.where(m[:, None], capa(capa(tono(len(V), C['piedra'] * .72), C['tierra'], np.clip(.55 + 1.3 * ru(V, 5, 2, 9), 0, .9)), C['clara'], .5 * sua(.1, .35, ru(V, 11, 2, 12))), c); return V, c
    losa([(x, -.145, z) for x, z in ((-.360, -.495), (.360, -.495), (.360, .43), (.270, .36), (.170, .45), (.060, .39), (-.060, .46), (-.190, .37), (-.280, .44), (-.360, .34))], (0, -.055, 0), .012, la=.21, la2=.50, oscura=(0, 1, 0), toca=tosca)
    for sm, c0, t in (((.021, .017, .455), (.384, .168, -.055), 1), ((.021, .017, .445), (-.384, .168, -.065), 1), ((.022, .024, .470), (.382, -.177, -.050), .8), ((.022, .024, .425), (-.382, -.177, -.095), .8), ((.402, .024, .020), (0, -.177, -.512), .8), ((.402, .017, .020), (0, .168, -.512), 1)): V, N, T, T2, q = al.bloque(sm, lambda P: P + v3(c0), .008); V, N, T, T2, _ = al.parte_caras(V, N, T, .48, 2.0); pon(V, N, T, T2, pi(V, N, .2 + 0 * V[:, 0], 0) * t, 'moldura')
    for (x0, z0), (x1, z1), an in (((-.372, -.488), (-.372, .345), .015), ((.372, -.440), (.372, .335), .015), ((-.372, -.496), (.318, -.496), .015), ((-.335, -.455), (-.335, .360), .009), ((.335, -.420), (.335, .345), .009)): a, b_ = v3(x0, .2592, z0), v3(x1, .2592, z1); l_ = uni(np.cross(b_ - a, UP)) * an / 2; Q = np.array([a - l_, a + l_, b_ + l_, b_ - l_]); T = np.array([(0, 1, 2), (0, 2, 3)], np.int32); T = T if (np.cross(Q[1] - Q[0], Q[2] - Q[0]) @ UP) > 0 else T[:, ::-1].copy(); pon(Q, np.tile(UP, (4, 1)), T, T, C['costra'], 'nicho')
    # los nichos: el marco claro, el hueco negro y un doliente encapuchado en cada uno
    for s in (1, -1):
        x = lambda P, k: np.array([(s * (.365 + k), y, z) for z, y in P]); no = v3(s, 0, 0)
        for j, z in enumerate((-.360, -.125, .110) + ((.300,) if s > 0 else ())):
            for P, k, co in ((ojiva(z, -.146, .142, .104), .008, C['clara'] * .92), (ojiva(z, -.140, .114, .080), .0125, C['costra'] * .6), ([(z - .050, -.138), (z + .050, -.138), (z + .040, -.02), (z + .028, .045), (z + .006, .070), (z - .024, .045), (z - .038, -.02)], .0170, C['piedra'] * (.98 - .10 * (j % 2)))): Q = x(P, k); T = np.array(al.triangula(P), np.int32); T = T if (np.cross(Q[T[0, 1]] - Q[T[0, 0]], Q[T[0, 2]] - Q[T[0, 0]]) @ no) > 0 else T[:, ::-1].copy(); pon(Q, np.tile(no, (len(Q), 1)), T, T, capa(tono(len(Q), co), C['costra'], .45 * sua(-.05, -.14, Q[:, 1])), 'nicho')
            P = x([(z - .012, .030), (z + .020, .030), (z + .014, .052), (z - .010, .050)], .0195); T = np.array([(0, 1, 2), (0, 2, 3)], np.int32); T = T if (np.cross(P[1] - P[0], P[2] - P[0]) @ no) > 0 else T[:, ::-1].copy(); pon(P, np.tile(no, (4, 1)), T, T, C['costra'], 'nicho')
    # la cruz de la cabecera y las raíces que le quedaron colgando del fondo
    for sm, c0 in (((.030, .150, .014), (0, -.005, -.512)), ((.105, .028, .014), (0, .055, -.512))): V, N, T, T2, q = al.bloque(sm, lambda P: P + v3(c0), .007, lejos='-zxy'); pon(V, N, T, T2, capa(tono(len(V), C['clara']), C['costra2'] if 'costra2' in C else C['costra'], .3 * (q != 4)), 'cruz')
    P, D, la = [], [], []
    for _ in range(22): P.append(v3(d.uniform(-.33, .33), -.195, d.uniform(-.48, .30))); D.append(uni(v3(d.normal(0, .5), -.8, d.normal(-.3, .5)))); la.append(d.uniform(.07, .20))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .020, None, 2); pone(E, L, V, N, T, capa(tono(len(V), C['tierra'] * .8), C['tierra'] * 1.5, pu), (.95, 0, 0, 0), 'piedra', T2, nombre='raiz', mapa=ma_)
    P, D, la = [], [], []
    for cx, cz, n in ((.345, -.44, 7), (-.37, -.15, 6), (-.16, -.505, 6), (.385, .05, 5)):
        for _ in range(n): P.append(v3(cx + d.normal(0, .028), .255, cz + d.normal(0, .028))); D.append(uni(v3(d.normal(0, .55), 1, d.normal(.15, .55)))); la.append(d.uniform(.06, .13))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .022, None, 2); pone(E, L, V, N, T, capa(tono(len(V), C['musgo'] * .7), hexa('#8b8f4c'), pu), (.9, 0, .4, 0), 'piedra', T2, nombre='pasto', mapa=ma_)
def difunto(b):
    b.caja((0, .292, -.300), (.205, .040, .150), .030, k=.012); [b.huevo((s * .222, .280, z), (.030, .026, .030), k=.010) for s in (1, -1) for z in (-.445, -.165)]      # la almohada con sus borlas
    b.lonja((0, .262, .02), (0, .262, .62), .205, .240, (0, 1, 0), .46, k=.03); b.huevo((0, .300, .02), (.165, .090, .150), k=.05); b.huevo((.165, .300, -.055), (.082, .070, .090), k=.04, par=True); b.hueso((0, .33, -.10), (0, .35, -.17), .080, .066, k=.03)
    b.tubo([(.200, .318, -.02), (.232, .312, .110), (.150, .368, .205), (.045, .400, .160)], (.056, .058, .060, .036), k=.016, par=True); b.lonja((.150, .345, .205), (.175, .285, .300), .055, .030, (.3, 1, 0), .5, k=.02, par=True)      # las mangas anchas
    b.lonja((.020, .392, .165), (.014, .492, -.015), .046, .022, (1, 0, 0), .50, k=.010, par=True); b.tubo([(0, .52, -.03), (0, .40, .19)], (0, 0), op='surco', am=.016, k=.008)      # las manos juntas
    for x, a in ((.030, .036), (.085, .040), (.140, .042), (.195, .036)): b.tubo([(x, .400, .250), (x * 1.08, .380, .40), (x * 1.16, .360, .60)], (0, 0), op='surco', am=a, k=.020, par=True)
    b.tubo([(-.20, .33, .215), (0, .372, .235), (.20, .33, .215)], (.016, .018, .016), k=.010)
    b.caja((0, .32, .855), (.45, .30, .330), .01, k=.004, op='-')
    for c, r in (((.10, .32, .555), (.13, .14, .09)), ((-.13, .32, .590), (.15, .14, .09)), ((.0, .32, .60), (.09, .14, .08)), ((.24, .30, .50), (.06, .12, .08)), ((-.25, .30, .54), (.05, .12, .08))): b.huevo(c, r, cb.eje(uni(v3(c[0], .3, 1))), k=.004, op='-')
RH = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float); OH = v3(0, .400, -.300)      # la cara: sus ejes (x, coronilla, frente) en los de la piedra (filas)
def cara(b):
    b.huevo((0, .030, -.010), (.098, .128, .100), k=.03); b.huevo((0, -.025, .030), (.082, .118, .082), k=.03); b.hueso((0, .040, .104), (0, -.022, .134), .011, .022, k=.012); b.huevo((.016, -.028, .112), (.014, .012, .014), k=.008, par=True); b.tubo([(.014, .046, .104), (.044, .056, .098), (.076, .036, .072)], (.012, .013, .009), k=.012, par=True)
    b.huevo((.038, .018, .112), (.030, .019, .022), k=.010, op='-', par=True); b.huevo((.038, .013, .092), (.024, .016, .016), k=.006, par=True); b.tubo([(.016, .008, .108), (.038, .002, .110), (.062, .010, .094)], (0, 0), op='surco', am=.014, k=.007, par=True); b.huevo((.058, -.034, .078), (.030, .040, .030), k=.02, op='hincha', am=-.014, par=True)
    b.huevo((0, -.064, .098), (.034, .016, .022), k=.010); b.tubo([(-.036, -.068, .104), (0, -.064, .124), (.036, -.068, .104)], (0, 0), op='surco', am=.016, k=.007); b.huevo((0, -.110, .080), (.034, .028, .030), k=.016)
def caballero(b):
    cara(b); b.huevo((0, .045, -.025), (.122, .142, .112), k=.012); b.huevo((0, .0, .115), (.080, .108, .075), k=.010, op='-'); b.huevo((0, -.005, .038), (.080, .118, .076), k=.006); cara(b); b.tubo([(-.100, .060, .055), (-.050, .118, .080), (0, .130, .088), (.050, .118, .080), (.100, .060, .055)], (.016, .018, .018, .018, .016), k=.008)      # la cofia de malla y su cinta
    b.tubo([(.0, -.046, .118), (.034, -.056, .108), (.052, -.098, .082)], (.014, .013, .007), k=.008, par=True); b.hueso((0, -.100, .085), (0, -.215, .075), .054, .022, k=.02); [b.tubo([(x, -.10, .115), (x * 1.1, -.20, .098)], (0, 0), op='surco', am=.012, k=.008) for x in (-.030, -.010, .010, .030)]
def dama(b):
    cara(b); b.lonja((0, .120, -.020), (0, .040, -.060), .150, .165, (0, 0, 1), .62, k=.02); b.huevo((0, .0, .115), (.078, .112, .078), k=.010, op='-'); b.huevo((0, -.005, .036), (.078, .114, .074), k=.006); cara(b); b.tubo([(-.108, -.090, .030), (-.112, .040, .046), (-.066, .128, .062), (0, .150, .066), (.066, .128, .062), (.112, .040, .046), (.108, -.090, .030)], (.018, .020, .020, .020, .020, .020, .018), k=.010)      # el velo
    b.tubo([(-.092, -.050, .050), (-.060, -.130, .076), (0, -.152, .084), (.060, -.130, .076), (.092, -.050, .050)], (.022, .024, .026, .024, .022), k=.012); b.lonja((.120, .02, -.02), (.175, -.170, -.045), .055, .070, (.3, 0, 1), .40, k=.02, par=True); [b.tubo([(.125 + .02 * j, -.01, .02), (.155 + .025 * j, -.18, -.01)], (0, 0), op='surco', am=.014, k=.010, par=True) for j in range(2)]
def abad(b):
    cara(b); b.lonja((0, .100, -.005), (0, .330, -.020), .118, .020, (0, 0, 1), .56, k=.012); b.tubo([(-.108, .078, .040), (-.050, .092, .084), (0, .096, .094), (.050, .092, .084), (.108, .078, .040)], (.016, .017, .017, .017, .016), k=.008); b.tubo([(0, .11, .075), (0, .29, .010)], (.012, .009), k=.006); b.huevo((0, .195, .058), (.020, .024, .012), k=.006); b.huevo((.098, -.01, -.005), (.020, .038, .022), k=.012, par=True)      # la mitra
    [b.tubo([(.040 * s, -.135, .070), (.052 * s, -.020, .092)], (0, 0), op='surco', am=.008, k=.008) for s in (1, -1)]; b.tubo([(-.105, -.150, .020), (0, -.172, .070), (.105, -.150, .020)], (.030, .034, .030), k=.012); b.huevo((.012, -.012, .150), (.020, .018, .014), k=.004, op='-')      # (la nariz rota)
def pinta_s(que):
    """La piedra: la lluvia de la cripta, la tierra de donde la sacaron y lo que queda de la policromía."""
    def f(V, N, hon, g):
        n1, n2, n3 = ru(V, 5, 3, 1), ru(V, 15, 2, 4), ru(V, 42, 2, 9); arr = sua(-.2, .8, N[:, 1]); c = capa(tono(len(V), C['piedra']), C['clara'], np.clip(.55 * arr + 1.1 * hon + .5 * n1 + .15 * (que == 'cara'), 0, 1))
        if que == 'difunto': alm = (V[:, 2] < -.14) & (V[:, 1] < .345); gas = sua(.10, -.18, n2 + .8 * n1); c = capa(c, C['rojo'], .62 * alm * gas); c = capa(c, C['azul'], .62 * (~alm) * (V[:, 1] < .40) * gas)
        if que == 'cajon': c = capa(c, C['oro'], .55 * sua(.02, .012, np.abs(V[:, 1] - .222)) * (np.abs(N[:, 1]) < .5) * sua(.05, -.15, n2 + n1)); c = capa(c, C['tierra'], .85 * sua(-.02, -.17, V[:, 1] + .10 * n1)); den = (np.abs(V[:, 0]) < .315) & (np.abs(V[:, 1]) < .160) & (V[:, 2] > -.385); c = capa(c, C['costra'] * .45, .94 * den); rot = sua(.42, .52, V[:, 2] + .06 * n2) * (~den); c = capa(c, C['clara'], .5 * rot)
        c = capa(c, C['costra'], np.clip(-hon * 1.7 - .04, 0, .92)); c = capa(c, C['costra'], .60 * sua(.08, .24, ru(V * [1, .16, 1], 9, 2, 21)) * sua(.7, .2, N[:, 1])); c = capa(c, C['musgo'], .70 * sua(.16, .32, ru(V, 6, 2, 33)) * arr * (que != 'cara')); return np.clip(c * (.86 if que != 'cajon' else .94) * (1 + .10 * n3 + .08 * n2)[:, None], 0, 1)
    return f
def piedra(E, L):
    ma_ = (RB, OB); q = dict(mat=(.90, 0, 0, 0), nombre='piedra', mapa=ma_); cajon(E, L); duro(E, L, difunto, 'piedra', 420, 250, pinta_s('difunto'), h=.0085, ang=34, **q)
    for g, f in ((1, caballero), (2, dama), (3, abad)):
        def con(b, f=f): b.entra(RH.T if False else RH_, OH + v3(0, 0, .05 * (g == 3))); b.entra(np.eye(3), v3(0, 0, 0), 1.18); f(b); b.sale(); b.sale()
        duro(E, L, con, 'piedra', 560, 400, pinta_s('cara'), h=.0065, grupo=g, ang=34, fino=lambda V: 1 + .8 * sua(.42, .48, V[:, 1]), **q); b = Barro(); con(b); OG = OH + v3(0, 0, .05 * (g == 3))
        for s_ in (1, -1):
            for pts, an, co in (([(.012, .007, .13), (.030, .010, .14), (.050, .006, .13), (.071, -.005, .11)], .016, .9), ([(.012, .056, .13), (.036, .057, .12), (.060, .047, .10), (.082, .025, .08)], .014, .7), ([(.0, -.066, .14), (.022, -.068, .13), (.046, -.080, .11)], .015, .95), ([(.018, .033, .12), (.040, .036, .11), (.062, .026, .10)], .022, .75), ([(.016, -.020, .13), (.022, -.032, .13)], .012, .7), ([(.030, -.030, .12), (.044, -.052, .11), (.050, -.082, .10)], .010, .55)):
                X = np.array([OG + RH_.T @ (1.18 * v3(p_) * [s_, 1, 1]) for p_ in pts])
                for _ in range(8): X = X - b.n(X) * b.d(X)[:, None]
                n = b.n(X); t = uni(np.gradient(X, axis=0)); l_ = uni(np.cross(t, n)); m = len(X); w = an * np.interp(np.linspace(0, 1, m), [0, .4, 1], [.8, 1, .45]); V = np.stack([X - l_ * w[:, None] / 2, X + l_ * w[:, None] / 2], 1).reshape(-1, 3) + np.repeat(n, 2, 0) * .0035; T = np.array([f_ for i in range(m - 1) for f_ in ((2 * i, 2 * i + 1, 2 * i + 3), (2 * i, 2 * i + 3, 2 * i + 2))], np.int32); N = np.repeat(n, 2, 0); mal = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1) < 0; T[mal] = T[mal][:, ::-1]; pone(E, L, V, N, T, capa(tono(len(V), C['piedra'] * .6), C['costra'], co), (.95, 0, 0, 0), 'piedra', T, grupo=g, nombre='raya', mapa=ma_)
    # las velas consumidas, con la cera corrida; las del campeón están prendidas
    d = np.random.default_rng(6)
    for i, (p, h, s) in enumerate(VELAS):
        p = v3(p); V, N, T, T2, ix, an = al.manga([p - v3(0, .01, 0), p + v3(0, .012, 0), p + v3(0, h * .5, 0), p + v3(0, h * .86, 0), p + v3(0, h, 0)], [.050, .031, .026, .025, .021], 7, (1, 0, 0), [0, 1, 4], 2, .15, pellizca=lambda s_, a: 1 + .22 * np.sin(a * 3 + 7 * s_ + i)); pone(E, L, V, N, T, capa(tono(len(V), C['cera']), C['cera2'], sua(2.5, .5, ix) + .3 * ru(V, 30, 2, i)), (.5, 0, .35, 0), 'piedra', T2, nombre='vela', mapa=ma_)
        a = p + v3(0, h, 0); V, N, T = cb.cono(a - v3(0, .004, 0), a + v3(0, .020, 0), .0045, 3, .6); pone(E, L, V, N, T, C['punta'], (.9, 0, 0, 0), 'piedra', T[::2], nombre='pabilo', mapa=ma_)
        a = E.pos(f'llama_{i}'); V, N, T = cb.esfera(5, 6); V = V[:, [0, 2, 1]] * [1, 1, -1]; N = N[:, [0, 2, 1]] * [1, 1, -1]; u = V[:, 1]; X = a + V * [.017, .046, .017] * np.stack([1 - .45 * u, 1 + 0 * u, 1 - .45 * u], 1) + v3(0, .034, 0); pone(E, L, X, N, T, capa(tono(len(V), C['llama']), hexa('#fff0c0'), sua(.4, -.7, u)), al.brillo(.55 + .35 * sua(.5, -.6, u), .9), f'llama_{i}', cb.colapsa(X, N, T, 16), grupo=3, nombre='llama')
    # el rosario enganchado en el borde
    Q = [ped((.030, .475, .16))[0], ped((.17, .46, .20))[0], ped((.33, .345, .15))[0], ROS[0]]; V, N, T, u, an = cb.cordon(cb.curva(Q, 6), .008, 3); pone(E, L, V, N, T, C['soga'], (.9, 0, 0, 0), 'piedra', cb.colapsa(V, N, T, 8), nombre='rosario')
    for k, a in enumerate(cb.curva(Q, 9)[1:]): V, N, T = cb.esfera(3, 5); pone(E, L, a + V * .019, N, T, C['cuenta'], (.45, 0, 0, 0), 'piedra', T[::3] if k % 2 else T[:0], nombre='cuenta')
    for j in range(3):
        a, b = ROS[j], ROS[j + 1]; V, N, T, u, an = cb.cordon([a, b], .008, 3); pone(E, L, V, N, T, C['soga'], (.9, 0, 0, 0), f'cuelga_ros_{j + 1}', T[::2], nombre='rosario')
        for t in (.2, .5, .8): V, N, T = cb.esfera(3, 5); pone(E, L, mez(a, b, t) + V * .019, N, T, C['cuenta'], (.45, 0, 0, 0), f'cuelga_ros_{j + 1}', T[::2] if t == .5 else T[:0], nombre='cuenta')
    a = ROS[3]; [pone(E, L, *al.bloque(s, lambda P, c=c: P + a + c, .003)[:3], C['hierro'], (.4, .7, 0, 0), 'cuelga_ros_3', nombre='cruz') for s, c in (((.011, .055, .007), v3(0, -.045, 0)), ((.034, .010, .007), v3(0, -.028, 0)))]
RH_ = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)

def malla():
    E = esqueleto(); L = []; cangrejo(E, L); piedra(E, L); al.oclusion([p for p in L if p.nombre not in ('llama', 'ojo', 'raya', 'nicho')], [[1], [2], [3]], .012, .26); return E, L
VARIANTES = {'caballero': [1], 'dama': [2], 'abad': [3]}

# ------------------------------------------------------------------ cómo se mueve
PINZA = [('pinza_r_1', 'pinza_r_2', 'pinza_r_3'), ('pinza_l_1', 'pinza_l_2', 'pinza_l_3')]
def bicho(E):
    P = [al.Zanca(E, f'{l}{i}', [f'pata_{l}{i}_{j}' for j in (1, 2, 3, 4)], (v3 if l == 'l' else esp)(M.J[i][4])) for l in 'lr' for i in (1, 2, 3)]
    su = [('piedra', 'pi_y', 'y'), ('piedra', 'pi_p', 'x'), ('piedra', 'pi_r', 'z'), ('boca', 'bo', 'x'), ('blando', 'bl_p', 'x'), ('blando', 'bl_r', 'z')] + [(f'ojo_{l}', f'o{l}_{k}', e) for l in 'lr' for k, e in (('y', 'y'), ('p', 'x'), ('r', 'z'))]
    for n, q, D, F in ((PINZA[0], 'g', DIR, FD), (PINZA[1], 'c', DIR2, FD2)): su += [(n[0], q + 'a_y', 'y'), (n[0], q + 'a_p', 'x'), (n[0], q + 'a_r', 'z'), (n[1], q + 'm_y', 'y'), (n[1], q + 'm_p', 'x'), (n[1], q + 'm_r', tuple(D)), (n[2], q + 'd', tuple(F[0]))]
    for l in 'lr': su += [(f'pelo_{l}_1', f'a{l}_y', 'y'), (f'pelo_{l}_1', f'a{l}_p', 'x'), (f'pelo_{l}_2', f'a{l}_q', 'x'), (f'pelo_{l}_3', f'a{l}_q', 'x')]
    e = [(n, n) for q in PINZA for n in q] + [(f'llama_{i}', f'll{i}') for i in range(3)] + [(f'ojo_{l}', f'o{l}') for l in 'lr'] + [(f'pelo_{l}_{j}', f'a{l}') for l in 'lr' for j in (1, 2, 3)] + [('blando', 'bla')]
    return al.Zancudo(E, P, cabeza=None, panza=(), sueltos=su, plomada=[(f'llama_{i}', 1.0) for i in range(3)] + [('cuelga_ros_1', 1.0)], pistas=[('piedra', 'pi')] + [(n, n) for q in PINZA for n in q], escalas=e, piso=.012)
def tapa(p):
    """La piedra por su cuenta cuando no la lleva puesta: st_w cuánto manda, st_x _y _z su centro en el mundo, st_t cuánto va parada (0 acostada, 52 a la espalda), st_r ladeada, st_g girada."""
    w = p.get('st_w', 0.0)
    if w > 1e-4:
        g = lambda k, d=0.0: p.get('st_' + k, d); G = ry(gr(g('g'))) @ rz(gr(g('r'))) @ rx(gr(g('t') - TIL)); p['_sueltas'] = {'piedra': (v3(g('x'), g('y'), g('z')) - G @ (OB - PIV), G, min(1.0, w))}
        if not p.get('_afuera'): p['bl_p'] = p.get('bl_p', 0) + w * (g('t') - TIL) * 1.0
    return p
PUNTAS = {}      # los puntos que más salen de cada pinza (para que no crucen el piso)
def puntas(L):
    for k, h in (('g', ('pinza_r_2', 'pinza_r_3')), ('c', ('pinza_l_2', 'pinza_l_3'))): PUNTAS[k] = {n: (lambda V: V[np.unique(np.concatenate([(V @ uni(d)).argsort()[-2:] for d in np.random.default_rng(1).normal(size=(40, 3))]))])(np.concatenate([p.V for p in L if getattr(p, 'hueso', '') == n and p.nombre == 'cascara'])) for n in h}
def firme(B, p):
    """Si una pinza cruza el piso, alza el brazo lo que haga falta."""
    if p.get('hondo') or p.get('_adentro'): return p
    guarda = B.anota, B.anotaE; B.anota, B.anotaE = [], []
    for k in 'gc':
        for _ in range(7):
            B.posar(p); y = min(float((B.O[B.E[n]] + (V - B.E.a[B.E[n]]) @ B.R[B.E[n]].T)[:, 1].min()) for n, V in PUNTAS[k].items())
            if y > .008: break
            p[k + 'a_p'] = p.get(k + 'a_p', 0) - min(16, 2 + (.014 - y) * (52 if k == 'g' else 80)); p[k + 'm_p'] = p.get(k + 'm_p', 0) - min(5, (.014 - y) * 22)
    B.anota, B.anotaE = guarda; return p
def encoge(p, k, E):
    """Las pinzas recogidas adentro de la piedra (no caben enteras: se achican cuando ya nadie las ve)."""
    for q in PINZA:
        for a, n in enumerate(q):
            for x in 'xyz': p[f'{n}_e{x}'] = k
            if a:
                d = (E.a[E[n]] - E.a[E[q[a - 1]]]) * (k - 1)
                for x, v in zip('xyz', d): p[f'{n}_{x}'] = p.get(f'{n}_{x}', 0) + float(v)
    return p
def ojos(p, l=(0, 0, 0), r=None):
    for q, t in (('l', l), ('r', l if r is None else r)): p.update({f'o{q}_y': t[0], f'o{q}_p': t[1], f'o{q}_r': t[2]})
    return p
def antenas(p, f, k=1.0, baja=0.0): q = PI2 * f; p.update(al_y=9 * k * math.sin(q), al_p=baja + 7 * k * math.sin(2 * q + .6), al_q=6 * k * math.sin(2 * q - .5), ar_y=-8 * k * math.sin(q + 1.1), ar_p=baja + 8 * k * math.sin(2 * q + 2.0), ar_q=6 * k * math.sin(2 * q + .9)); return p
def fuego(p, f, n=3):
    for i in range(3): q = PI2 * (f * n + .31 * i); p.update({f'll{i}_ex': 1 - .10 * math.sin(q), f'll{i}_ey': 1 + .20 * math.sin(q) + .08 * math.sin(3 * q), f'll{i}_ez': 1 - .10 * math.sin(q)})
    return p
FI = lambda **k: k
REPOSO = dict(y=-.015, pecho=2, ga_y=12, ga_p=4, gm_y=16, gm_p=6, gd=5, ca_y=-6, ca_p=6, cm_y=-8, cm_p=12, cd=4, bo=0, pi_p=0, pi_r=0, pi_y=0)
CERO = dict(bla_ex=1.0, bla_ey=1.0, bla_ez=1.0, bl_p=0, bl_r=0, x=0, z=0, guinada=0, cabeceo=0, alabeo=0, pecho_y=0, pecho_r=0, ga_r=0, gm_r=0, ca_r=0, cm_r=0, ol_y=0, ol_p=0, ol_r=0, or_y=0, or_p=0, or_r=0, al_y=0, al_p=0, al_q=0, ar_y=0, ar_p=0, ar_q=0, st_w=0, st_x=0, st_y=OB[1], st_z=OB[2], st_t=TIL, st_r=0, st_g=0, **{f'{k}_{q}': 0 for k in PATAS for q in ('x', 'y', 'z', 's', 'ca', 'de', 'p')}, **{f'{k}_w': 0 for k in PATAS}, **{f'{k}_a': 30 for k in PATAS}, **{f'{k}_b': 90 for k in PATAS}, **{f'{k}_d': 20 for k in PATAS}, **{f'{k}_e': 10 for k in PATAS})
b0 = {**CERO, **REPOSO}
def quieto(f):
    """Mastica el aire. Cada ojo mira por su lado, la pinza grande se abre y se cierra sola, y la piedra se mece apenas."""
    q = PI2 * f; p = dict(b0); cl = max(0, math.sin(q * 2 - .4)) ** 6; p.update(y=-.015 + .010 * math.sin(2 * q), x=.008 * math.sin(q), alabeo=.8 * math.sin(q), pecho=2 + 1.2 * math.sin(2 * q + .5), pi_p=1.4 * math.sin(2 * q - .9), pi_r=1.5 * math.sin(q - .8), ga_y=12 + 3 * math.sin(q), ga_p=4 - 3 * math.sin(2 * q), gm_p=6 + 3 * math.sin(q + 1), gd=5 - 16 * cl + 6 * max(0, math.sin(q * 2 - 1.2)) ** 8, ca_p=6 - 10 * max(0, math.sin(q + 2)) ** 2, cm_p=12 - 14 * max(0, math.sin(q + 2)) ** 2, cd=4 - 14 * max(0, math.sin(3 * q)) ** 3, bo=9 * math.sin(6 * q))
    ojos(p, (16 * math.sin(q), 6 * math.sin(2 * q), 0), (-14 * math.sin(q + 1.3), 7 * math.sin(2 * q + 1), 0)); return fuego(antenas(p, f), f, 5)
GIRO = 72.0
def de_costado(giro, k=.96):
    """Dónde pisa cada pata cuando el cuerpo va girado: el mismo sitio respecto de él."""
    c = v3(0, 0, -.02); o_ = {}
    for l, m in (('l', v3), ('r', esp)):
        for i in (1, 2, 3): F = m(PIE[i]); X = c + ry(gr(giro)) @ ((F - c) * k); o_[f'{l}{i}'] = (float(X[0] - F[0]), float(X[2] - F[2]))
    return o_
FASES = dict(r1=0.0, l2=.04, r3=.08, l1=.5, r2=.54, l3=.58)
def paso():
    """De lado, con la pinza grande por delante como quien empuja una puerta."""
    def cuerpo(f): return fuego(antenas(ojos(dict(b0, guinada=GIRO + 2.5 * o(f, .10), y=-.030 + .014 * o(f, .08, 2), x=.010 * o(f, .3), alabeo=2.4 * o(f, .28), cabeceo=1.5 * o(f, .15, 2), pecho=3 + 1.5 * o(f, .2, 2), pi_p=2.2 * o(f, .22, 2), pi_r=-3.4 * o(f, .42), ga_y=-34 + 5 * o(f, .1), ga_p=-4 + 3 * o(f, .15, 2), gm_y=-6 + 4 * o(f, .2), gm_p=4 + 4 * o(f, .25, 2), gd=0 + 5 * o(f, .3), ca_p=2 + 4 * o(f, .3, 2), cm_y=-14, bo=6 * o(f, 0, 3)), (-34, 0, 0), (-30, 4, 0)), f, .8, 6), f, 1)
    return al.Compas(.66, .68, FASES, .60, .115, cuerpo, de_costado(GIRO), cuelga=(10, -22))
def corrida():
    def cuerpo(f): return fuego(antenas(ojos(dict(b0, guinada=GIRO + 4 * o(f, .10), y=-.055 + .022 * o(f, .08, 2), x=.014 * o(f, .3), alabeo=-4 + 3.6 * o(f, .28), cabeceo=2 * o(f, .15, 2), pecho=4 + 2 * o(f, .2, 2), pi_p=3 * o(f, .24, 2), pi_r=5 - 5 * o(f, .44), ga_y=-46 + 6 * o(f, .1), ga_p=-10 + 4 * o(f, .15, 2), gm_y=-14 + 4 * o(f, .2), gm_p=0 + 5 * o(f, .25, 2), gd=-12 + 8 * o(f, .3), ca_p=-4 + 5 * o(f, .3, 2), cm_y=-20, bo=8 * o(f, 0, 2)), (-40, 8, 0), (-36, 8, 0)), f, 1.2, 14), f, 1)
    return al.Compas(.44, 1.08, FASES, .46, .15, cuerpo, de_costado(GIRO, .92), cuelga=(14, -26))
def ladeo(sg):      # sg: + a su izquierda. De frente a vos, para el costado: lo suyo
    def cuerpo(f): return fuego(antenas(ojos(dict(b0, y=-.030 + .014 * o(f, .08, 2), alabeo=-2 * sg + 2.0 * o(f, .28), pecho=3 + 1.5 * o(f, .2, 2), pi_p=1.6 * o(f, .22, 2), pi_r=2.5 * sg - 3.0 * o(f, .42), ga_y=6 + 4 * o(f, .1), ga_p=-8 + 3 * o(f, .15, 2), gm_y=20 + 4 * o(f, .2), gd=-8 + 6 * o(f, .3), ca_p=-4 + 4 * o(f, .3, 2), bo=6 * o(f, 0, 3)), (6 * sg, 0, 0)), f, .8), f, 1)
    return al.Compas(.66, .66, FASES, .60, .115, cuerpo, de_costado(0, .97), cuelga=(10, -22), rumbo=90 * sg)
METIDO = dict(st_w=1, st_x=0, st_y=.205, st_z=0, st_t=0, st_r=0, st_g=0, y=-.275, z=-.10, pecho=0, ga_y=70, ga_p=0, gm_y=60, gm_p=0, gd=14, ca_y=-60, ca_p=0, cm_y=-50, cm_p=0, cd=14, al_p=-50, ar_p=-50, al_y=0, ar_y=0, al_q=-60, ar_q=-60, pi_p=0, pi_r=0, **{f'{l}{i}_{q}': v for l in 'lr' for i, w in ((1, -127), (2, 87), (3, 115)) for q, v in (('s', 1), ('w', w), ('a', 0), ('b', 172), ('d', 6), ('e', 170))}, **{f'bla_e{x}': .55 for x in 'xyz'})
def clips(B):
    E = B.E; L = []; PE = dict(pi_p=(2.6, .34), pi_r=(2.3, .34), pecho=(4.0, .6))
    def H(n, dur, f, bucle=False, fps=24, **k): L.append(al.hornear(B, n, dur, lambda t: firme(B, tapa(f(t))), bucle, fps, **k))
    def g(dur, claves, extra=None, base=b0, llamas=3.0): G = ma.Gesto(dur, claves, (), base, extra=extra); return lambda t: fuego(G(t), t / dur, dur * llamas)
    def pasos(p, t, L_):
        """Pasos sueltos en el lugar: [(pata, sale, llega, x, z, alto)] corridos respecto de su sitio."""
        for k, a, b, x, z, h in L_:
            if t > a: u = min(1.0, (t - a) / (b - a)); e = u * u * (3 - 2 * u); p[k + '_x'] = p.get(k + '_x', 0) * (1 - e) + x * e; p[k + '_z'] = p.get(k + '_z', 0) * (1 - e) + z * e; p[k + '_y'] = p.get(k + '_y', 0) + h * math.sin(math.pi * u)
    H('quieto', 4.0, quieto, True, 15)
    # se le corrió la piedra: se agacha, pega un respingo y la deja caer en su sitio
    H('quieto_2', 2.2, g(2.2, [(0, b0), (.20, dict(pi_r=5, alabeo=-2)), (.45, dict(pi_r=9, pi_p=3, y=-.05, alabeo=-3, ol_y=-30, or_y=-40, ol_p=-14, or_p=-14)), (.80, dict(y=-.12, pi_r=9, pi_p=5, pecho=-3)), (.94, dict(y=.075, pi_r=2, pi_p=-9, pecho=6)), (1.06, dict(y=.03, pi_r=-3, pi_p=-4)), (1.16, dict(y=-.065, pi_r=0, pi_p=4, pecho=0, ol_y=0, or_y=0, ol_p=8, or_p=8)), (1.34, dict(y=-.01, pi_p=-1)), (1.55, dict(ol_p=0, or_p=0, gd=-14)), (1.66, dict(gd=13)), (2.2, b0)]), fps=20, ev=dict(piedra=1.12))
    P1, P2 = paso(), corrida()
    for n, M_, fps in (('caminar', P1, 24), ('correr', P2, 30), ('rodear_l', ladeo(1), 24), ('rodear_r', ladeo(-1), 24)): H(n, M_.dur, M_, True, fps, zancada=M_.largo, ev=M_.pisadas(round(M_.dur * fps) / fps, dict(pie_dl='l1', pie_dr='r1', pie_tl='l3', pie_tr='r3')))
    # te vio: alza las dos pinzas, la piedra se le va para atrás y castañetea
    ARRIBA = dict(ga_p=-52, ga_y=-6, gm_p=-34, gm_y=10, ca_p=-46, cm_p=-30)
    H('alerta', 1.2, g(1.2, [(0, b0), (.10, dict(y=-.07, ga_p=14, gm_p=16, gd=12)), (.34, dict(y=.07, pecho=13, cabeceo=-4, gd=-30, cd=-24, pi_p=-6, ol_p=-10, or_p=-10, bo=12, **ARRIBA)), (.44, dict(gd=-32, y=.06)), (.50, dict(gd=14)), (.60, dict(gd=-30)), (.66, dict(gd=14, pi_p=2)), (.86, dict(y=.05, pecho=11, gd=-10, **ARRIBA)), (1.2, b0)], lambda p, t: pasos(p, t, [('l1', .06, .26, .08, .12, .10), ('r1', .10, .30, -.08, .12, .10), ('l1', .92, 1.10, 0, 0, .05), ('r1', .96, 1.14, 0, 0, .05)])), peso=PE, ev=dict(ve=.08, clac=.50, clac2=.66))
    # el martillo: la pinza cerrada para atrás por encima del ojo y abajo con todo
    H('atacar_1', 1.05, g(1.05, [(0, b0), (.12, dict(y=-.05, ga_p=12, gd=13)), (.36, dict(y=.05, z=-.06, pecho=15, pecho_r=-6, guinada=-8, ga_p=-74, ga_y=8, gm_p=-52, gm_y=6, gd=14, pi_p=-7, pi_r=-3, ca_p=-14, ol_p=-8, or_p=-8)), (.43, dict(ga_p=-78, gm_p=-56, y=.06)), (.52, dict(y=-.09, z=.14, pecho=-12, pecho_r=4, guinada=6, ga_p=30, ga_y=16, gm_p=18, gm_y=16, pi_p=8, pi_r=2, ol_p=6, or_p=6)), (.58, dict(y=-.07, ga_p=25, gm_p=17)), (.74, dict(y=-.08, z=.13, pecho=-10, ga_p=27, gm_p=18, gd=10)), (1.05, b0)], lambda p, t: pasos(p, t, [('r1', .30, .48, -.02, .20, .12), ('l1', .36, .52, .02, .16, .08), ('r1', .80, .96, 0, 0, .06), ('l1', .84, 1.0, 0, 0, .05)])), peso=PE, ev=dict(golpe=.52))
    # la tijera: abre, entra con todo el cuerpo de lado a lado y cierra
    H('atacar_2', .95, g(.95, [(0, b0), (.28, dict(y=-.05, z=-.08, guinada=-24, pecho_y=-10, ga_y=-40, ga_p=-6, gm_y=-14, gm_p=0, gd=-34, pi_r=5, ol_y=22, or_y=22, ca_y=-20)), (.34, dict(gd=-38, guinada=-26)), (.45, dict(y=-.03, z=.22, guinada=16, pecho_y=10, pecho=-3, ga_y=22, ga_p=-4, gm_y=26, gd=-30, pi_r=-6, pi_p=6, ol_y=-10, or_y=-10)), (.49, dict(gd=15, z=.23)), (.62, dict(guinada=19, ga_y=26, gm_y=30, z=.21, gd=14)), (.95, b0)], lambda p, t: pasos(p, t, [('r1', .26, .42, .04, .30, .11), ('l1', .30, .46, .10, .24, .10), ('r2', .32, .47, .02, .18, .08), ('l2', .34, .48, .0, .18, .08), ('r1', .66, .80, 0, 0, .06), ('l1', .72, .86, 0, 0, .05), ('r2', .70, .84, 0, 0, .05), ('l2', .76, .90, 0, 0, .05)])), peso=PE, ev=dict(golpe=.48, clac=.48))
    # se alza sobre las puntas y se deja caer con piedra y todo
    H('golpe_piso', 1.5, g(1.5, [(0, b0), (.24, dict(y=-.10, pecho=0, ga_p=10)), (.62, dict(y=.27, pecho=9, cabeceo=-4, ga_p=-40, gm_p=-20, gd=-28, ca_p=-36, pi_p=-8)), (.80, dict(y=.31, pecho=12, ga_p=-50, gm_p=-30, gd=-32, pi_p=-10)), (.92, dict(y=-.24, pecho=-2, cabeceo=2, ga_p=22, gm_p=4, gd=12, ca_p=16, pi_p=9, ol_p=16, or_p=16)), (.99, dict(y=-.20, pi_p=-3)), (1.06, dict(y=-.235, pi_p=2)), (1.22, dict(y=-.18, ol_p=0, or_p=0)), (1.5, b0)], lambda p, t: [p.__setitem__(f'{l}{i}_x', p.get(f'{l}{i}_x', 0) + (1 if l == 'l' else -1) * (-.16 * S(.30, .62, t) * (1 - S(.84, .92, t)) + .06 * S(.86, .94, t) * (1 - S(1.2, 1.4, t)))) for l in 'lr' for i in (1, 2, 3)] and None), peso=dict(pi_p=(3.2, .4)), fps=30, ev=dict(alza=.40, golpe=.92))
    # come: la pinza chica va del piso a la boca, sin apuro
    def comer(f): q = PI2 * f; u = .5 - .5 * math.cos(3 * q); p = quieto(f); p.update(y=-.07 + .01 * math.sin(3 * q), pecho=-7 + 2 * u, ca_y=-26 + 16 * u, ca_p=34 - 48 * u, cm_p=30 - 62 * u, cm_y=-16 - 34 * u, cd=12 - 30 * max(0, 1 - 3 * u), bo=16 * math.sin(12 * q), ga_p=10, gm_p=10, gd=8); ojos(p, (6 * math.sin(q), 10 - 6 * u, 0), (-20 * math.sin(q), 4, 0)); return p
    H('comer', 3.0, comer, True, 16)
    # escondido: un sepulcro roto. Cada tanto, en lo oscuro, dos ojos
    def adentro(p, ojo=1.0):
        encoge(p, .02, E); p.update(pinza_r_1_z=-.10, pinza_l_1_z=-.10, _adentro=1)
        for l in 'lr': p.update({f'o{l}_e{x}': ojo for x in 'xyz'}, **{f'a{l}_e{x}': .02 for x in 'xyz'}, **{f'o{l}_p': 72})
        return p
    HI = {**b0, **METIDO, 'ol_p': 72, 'or_p': 72}
    def oculto(f): return fuego(adentro(dict(HI), max(.02, S(.66, .70, f) - S(.90, .93, f)) if f < 1 else .02), f, 6)
    H('escondido', 4.0, oculto, True, 8)
    def mete(p, t): p['_adentro'] = t > .36; k = 1 - .58 * S(.34, .47, t) - .40 * S(.47, .56, t); encoge(p, k, E) if k < .999 else None; [p.update({f'a{l}_e{x}': 1 - .98 * S(.24, .42, t) for x in 'xyz'}) for l in 'lr']; p['pinza_r_1_z'] = p['pinza_l_1_z'] = -.10 * S(.34, .5, t); e = 1 - .98 * S(.44, .56, t); [p.update({f'o{l}_e{x}': e for x in 'xyz'}) for l in 'lr']
    cla = lambda **k: k; PAT = lambda t0: [(k, t0 + .03 * i) for i, k in enumerate(('l3', 'r3', 'l2', 'r2', 'l1', 'r1'))]
    def recoge(p, t): mete(p, t); [p.__setitem__(k + '_s', S(a, a + .20, t)) for k, a in PAT(.18)]; [p.__setitem__(k + '_y', .10 * math.sin(math.pi * min(1, max(0, (t - a) / .20)))) for k, a in PAT(.18)]
    H('esconderse', .85, g(.85, [(0, dict(b0, **{k: v for k, v in METIDO.items() if k[-2:] in ('_w', '_a', '_b', '_d', '_e') and k[:2] in PATAS})), (.13, dict(y=-.05, pecho=-4, ol_p=30, or_p=30, ga_y=48, ga_p=6, gm_y=36, gd=13, ca_y=-34, cm_y=-26, pi_p=4, st_w=0, st_y=OB[1], st_z=OB[2], st_t=TIL)), (.30, dict(y=-.17, z=-.05, st_w=.70, st_y=.62, st_z=-.17, st_t=36, st_r=4)), (.44, dict({k: v for k, v in METIDO.items() if k[:2] not in PATAS and k not in ('st_y', 'st_t', 'st_r', 'st_z')}, st_y=.33, st_t=11, st_z=-.03, st_r=2)), (.50, dict(st_y=.203, st_t=0, st_r=0, st_z=0)), (.56, dict(st_y=.226, st_t=1.5, st_r=-1)), (.62, dict(st_y=.205, st_t=0, st_r=0)), (.85, dict({k: v for k, v in METIDO.items() if k[:2] not in PATAS}))], recoge), fps=30, ev=dict(cierra=.50))
    def saca(p, t):
        p['_adentro'] = t < .46
        k = 1 - .58 * (1 - S(.36, .52, t)) - .40 * (1 - S(.24, .36, t)); encoge(p, k, E) if k < .999 else None; [p.update({f'a{l}_e{x}': .02 + .98 * S(.46, .62, t) for x in 'xyz'}) for l in 'lr']; p['pinza_r_1_z'] = p['pinza_l_1_z'] = -.10 * (1 - S(.30, .45, t)); e = .02 + .98 * S(.06, .14, t); [p.update({f'o{l}_e{x}': e for x in 'xyz'}) for l in 'lr']; w = S(.10, .20, t) * (1 - S(.30, .36, t)); p['st_x'] = .008 * w * math.sin(PI2 * 17 * t); p['st_g'] = 1.2 * w * math.sin(PI2 * 13 * t)
        for k_, a in PAT(.30): u = S(a, a + .20, t); p[k_ + '_s'] = 1 - u; p[k_ + '_y'] = .16 * math.sin(math.pi * min(1, max(0, (t - a) / .24)))
    H('asomar', 1.05, g(1.05, [(0, HI), (.28, dict(st_y=.208, st_t=0, y=-.27, z=-.09, ol_p=72, or_p=72)), (.42, dict(st_w=1, st_y=.46, st_z=-.09, st_t=20, y=-.17, z=-.03, pecho=6, ga_y=40, gm_y=30, ca_y=-30, cm_y=-20)), (.60, dict(st_w=.5, st_y=.88, st_z=-.29, st_t=54, y=.05, z=.02, pecho=10, ga_y=0, ga_p=-34, gm_p=-20, gm_y=10, gd=-26, ca_p=-28, cd=-20, al_p=0, ar_p=0, al_q=0, ar_q=0, ol_p=-8, or_p=-8)), (.68, dict(st_w=0, pi_p=-5, y=.045)), (.78, dict(y=-.05, pi_p=5, gd=13, ga_p=-10)), (.90, dict(y=-.01, pi_p=0, ga_p=2, gm_p=4)), (1.05, dict(b0, **{k: v for k, v in METIDO.items() if k[-2:] in ('_w', '_a', '_b', '_d', '_e') and k[:2] in PATAS}))], saca, base=HI), fps=30, ev=dict(tiembla=.12, sale=.34, clac=.78))
    H('herido_f', .45, g(.45, [(0, b0), (.06, dict(z=-.10, y=-.07, pecho=9, pi_p=-9, ga_y=30, ga_p=-14, gm_p=-10, ol_p=34, or_p=30, ca_y=-22)), (.20, dict(z=-.08, y=-.05, pecho=-3, pi_p=6, ol_p=12, or_p=8)), (.45, b0)], lambda p, t: pasos(p, t, [('l3', .03, .15, 0, -.10, .06), ('r3', .05, .17, 0, -.10, .06), ('l3', .26, .40, 0, 0, .04), ('r3', .28, .42, 0, 0, .04)])), peso=dict(pi_p=(3.4, .4))); H('herido_b', .45, g(.45, [(0, b0), (.06, dict(z=.11, y=-.08, pecho=-9, pi_p=11, pi_r=4, ga_p=-16, gd=-20, ol_p=-20, or_p=-24)), (.20, dict(z=.09, y=-.05, pecho=3, pi_p=-5, pi_r=-2)), (.45, b0)], lambda p, t: pasos(p, t, [('l1', .03, .15, 0, .12, .06), ('r1', .05, .17, 0, .12, .06), ('l1', .26, .40, 0, 0, .04), ('r1', .28, .42, 0, 0, .04)])), peso=dict(pi_p=(3.4, .4)))
    def aturdido(f): q = PI2 * f; p = dict(b0); p.update(y=-.10 + .012 * math.sin(2 * q), x=.045 * math.sin(q), z=.02 * math.cos(q), alabeo=5 * math.sin(q - .3), cabeceo=2 * math.cos(q), pi_r=9 * math.sin(q - 1.1), pi_p=4 * math.cos(q - .8), ga_p=24 + 4 * math.sin(q), gm_p=16, gd=-16 + 8 * math.sin(q), ca_p=24 + 4 * math.sin(q + 1), cm_p=18, cd=-12, bo=8 * math.sin(3 * q)); ojos(p, (30 * math.sin(2 * q), 26 * math.cos(2 * q), 0), (30 * math.sin(2 * q + 2.4), 26 * math.cos(2 * q + 2.4), 0)); return fuego(antenas(p, f, 1.6, 20), f, 3)
    H('aturdido', 2.0, aturdido, True, 14)
    # la muerte: le fallan las patas y la piedra le cae encima. Vuelve a ser un sepulcro
    def abre(p, t, a, b, k): u = S(a, b, t); [p.__setitem__(f'{l}{i}_x', p.get(f'{l}{i}_x', 0) + (1 if l == 'l' else -1) * k * u * (1.0 if i != 3 else .8)) for l in 'lr' for i in (1, 2, 3)]
    def aplasta(p, t):
        abre(p, t, .36, .56, .13); w = math.exp(-max(0, t - .60) * 2.6) * S(.58, .62, t)
        for j, (k, a) in enumerate(PAT(.95)): u = S(a + .05 * j, a + .05 * j + .55, t); p[k + '_s'] = .86 * u; p[k + '_a'] = 46 + 10 * math.sin(j * 2.1); p[k + '_b'] = 96 + 12 * math.sin(j); p[k + '_d'] = 58; p[k + '_e'] = 46; p[k + '_y'] = p.get(k + '_y', 0) + .05 * w * abs(math.sin(t * 34 + j * 1.7))
        f = 1 - .98 * S(.60, .74, t); [p.update({f'll{i}_e{x}': f for x in 'xyz'}) for i in range(3)]
    def con(dur, claves, extra, base=b0): G = ma.Gesto(dur, claves, (), base); return lambda t: (lambda p: (extra(p, t), p)[1])(fuego(G(t), t / dur, dur * 3))
    H('morir_1', 2.1, con(2.1, [(0, b0), (.08, dict(z=-.08, y=-.04, pecho=10, pi_p=-9, ga_p=-40, gd=-34, ol_p=-20, or_p=-24)), (.26, dict(y=.03, x=.04, alabeo=5, pecho=4, pi_p=-3, pi_r=8, ga_p=-48, gm_p=-24)), (.40, dict(y=-.12, st_w=0, st_x=0, st_y=OB[1], st_z=OB[2], st_t=TIL)), (.52, dict(st_w=.8, st_y=.56, st_z=-.12, st_t=26, st_r=7)), (.60, dict(y=-.335, x=.03, z=.0, alabeo=2, pecho=-3, st_w=1, st_x=.02, st_y=.262, st_z=.03, st_t=-6, st_r=4, st_g=5, pi_p=0, pi_r=0, ga_p=-8, ga_y=2, gm_p=6, gm_y=4, gm_r=70, gd=14, ca_p=10, cm_p=6, cm_r=-60, ol_p=24, or_p=24, al_p=30, ar_p=34)), (.68, dict(st_y=.30, st_t=-9, st_r=2)), (.76, dict(st_y=.262, st_t=-6.5, st_r=4)), (1.10, dict(gd=-34)), (1.30, dict(gd=10)), (1.70, dict(gd=-20, gm_r=80, ol_p=40, or_p=52, ol_r=-20, or_r=16)), (2.1, dict(gd=-22, gm_r=82, cm_r=-70, y=-.340, z=0, x=.03, st_y=.262, st_t=-6.5, al_p=40, ar_p=44, al_q=14, ar_q=16))], aplasta), fps=30, ev=dict(cae=.60, apaga=.70))
    # la otra: el golpe le arranca la piedra, que cae atrás; sin ella es una cosa blanda panza arriba
    def vuelca(p, t):
        for j, (k, a) in enumerate(PAT(.24)): u = S(a, a + .16, t); v = S(.78 + .05 * j, 1.5 + .05 * j, t); te = math.exp(-max(0, t - .62) * 2.2) * math.sin(t * 30 + j * 2); p[k + '_s'] = u; p[k + '_a'] = 34 + 22 * v + 9 * te; p[k + '_b'] = 40 + 66 * v + 10 * te; p[k + '_d'] = 24 + 44 * v; p[k + '_e'] = 16 + 40 * v; p[k + '_w'] = 0
        p['hondo'] = p['_afuera'] = 1; f = 1 - .98 * S(.56, .70, t); [p.update({f'll{i}_e{x}': f for x in 'xyz'}) for i in range(3)]; p['bl_p'] = p.get('bl_p', 0) + 5 * S(.8, 1.0, t) * math.sin(t * 7)
    H('morir_2', 2.0, con(2.0, [(0, b0), (.08, dict(z=-.06, y=.02, pecho=14, pi_p=-14, ga_p=-50, gd=-34, st_w=0, st_x=0, st_y=OB[1], st_z=OB[2], st_t=TIL)), (.20, dict(y=.12, z=-.04, cabeceo=-14, ga_p=-40, st_w=.7, st_y=.92, st_z=-.46, st_t=70)), (.36, dict(y=.16, z=.0, cabeceo=-70, st_w=1, st_x=.08, st_y=.66, st_z=-.92, st_t=44, st_r=-6, st_g=6, bl_p=-10)), (.52, dict(y=-.16, z=.10, cabeceo=-150, ga_p=-10, gm_p=0, gd=12, alabeo=4, st_x=.16, st_y=.235, st_z=-1.16, st_t=3, st_r=-3, st_g=11, bl_p=-46)), (.60, dict(y=-.12, cabeceo=-160, st_y=.27, st_t=5)), (.70, dict(y=-.165, cabeceo=-166, st_x=.18, st_y=.206, st_z=-1.20, st_t=0, st_r=0, st_g=12, bl_p=-58)), (1.2, dict(gd=-30, ga_p=-4, bl_p=-50)), (1.5, dict(gd=6)), (2.0, dict(y=-.165, z=.11, cabeceo=-166, alabeo=5, gd=-16, ga_p=8, gm_p=14, ca_p=14, ol_p=30, or_p=36, al_p=30, ar_p=26, pi_p=0, bl_p=-56, st_x=.18, st_y=.206, st_z=-1.20))], vuelca), fps=30, ev=dict(suelta_piedra=.16, cae=.52, cae_piedra=.60, apaga=.66))
    return L

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); quien = dict(caballero='el difunto es un caballero de barba', dama='la difunta es una dama con velo', abad='el campeón: un abad con mitra y las tres velas prendidas')
    return dict(id=ID, talla=1.0, alto=ALTO, peso=2.4, nota='El ermitaño que se mudó a la cabecera de un sarcófago. Camina de lado: los clips caminar y correr ya traen el cuerpo girado (el actor mira para donde va).', cortes=False, notaCortes='al morir corre morir_1 entero: le fallan las patas y la piedra le cae encima (evento cae)', variantes=[dict(n=n, grupos=g, peso=0 if n == 'abad' else 1, nota=quien[n], **(dict(talla=1.15) if n == 'abad' else {})) for n, g in VARIANTES.items()], cadenas=[dict(huesos=[f'cuelga_ros_{j}' for j in (1, 2, 3)], rigidez=2, peso=1.0, viento=.15, freno=.10)], luces={}, mira=dict(huesos=dict(ojo_l=.5, ojo_r=.5), giroMax=50, alzaMax=25),
        acciones=dict(quieto=ac('quieto', .25), espera=[ac('quieto_2', .2, cada=[8, 18], nota='se acomoda la piedra (evento piedra: un golpe sordo)')], esconderse=ac('esconderse', .08, sigue='escondido', nota='.85 s: se mete entero y la piedra cae (cierra)'), escondido=ac('escondido', .1, nota='parece un sepulcro roto; cada 4 s se le ven los ojos adentro. También con los nombres dormida y dormir'), asomar=ac('asomar', .05, nota='1,05 s: la piedra tiembla, salen las patas y se alza (tiembla, sale, clac). También con el nombre despertar'), comer=ac('comer', .3), alerta=ac('alerta', .1, nota='castañetea (clac, clac2)'), atacar=[ac('atacar_1', .08, nota='martillo (golpe)'), ac('atacar_2', .08, nota='tijera (golpe)')], golpe_piso=ac('golpe_piso', .1, nota='se alza y se deja caer con la piedra (alza, golpe)'), herido=dict(frente=ac('herido_f', .04), espalda=ac('herido_b', .04)), aturdido=ac('aturdido', .15), morir=[ac('morir_1', .06, queda=True), ac('morir_2', .06, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=1.6), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=1.6), dict(clip='rodear_l', zancada=z('rodear_l'), natural=v('rodear_l'), lado=1), dict(clip='rodear_r', zancada=z('rodear_r'), natural=v('rodear_r'), lado=-1)], mezclaMarchas=.16)
HUESOS = ['pelvis', 'lomo_2', 'boca', 'ojo_l', 'pinza_r_1', 'pinza_r_2', 'pinza_r_3', 'pinza_l_2', 'piedra', 'llama_0', 'cuelga_ros_2', 'pelo_l_2', 'pata_l1_1', 'pata_r3_4']
CLIPS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'golpe_piso', 'comer', 'esconderse', 'escondido', 'dormida', 'asomar', 'despertar', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
def exportar(E, L):
    puntas(L); K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=d['cadenas'], peso=d['peso'], mira=d['mira']), alias=dict(dormida='escondido', dormir='escondido', despertar='asomar')); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos'); [print(n, sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + g)) for n, g in VARIANTES.items()]; print({k: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])})
        if 'lejos' in sys.argv: P.T = P.T2
        if q == 'ver': I = [cb.foto(P, az, el, 300, (640, 620), (0, .66, .10), 2, 'taller', grupos=VARIANTES[g]) for g, az, el in (('caballero', 20, 24), ('dama', -40, 22), ('abad', 0, 30), ('caballero', 150, 24))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/ca_ver.png')
        else: I = [cb.foto(P, az, el, pp, (640, 560), ce, 2, 'taller', grupos=VARIANTES[g]) for g, az, el, pp, ce in (('caballero', 10, 30, 900, (0, 1.25, -.1)), ('dama', 10, 30, 900, (0, 1.25, -.1)), ('abad', 10, 30, 900, (0, 1.25, -.1)), ('dama', 25, 16, 700, (-.1, .5, .6)))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/ca_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); puntas(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 else 35; el = float(sys.argv[4]) if len(sys.argv) > 4 else 24; nc = int(sys.argv[5]) if len(sys.argv) > 5 else 9; F = []; print('  no llega', {k: round(v, 3) for k, v in B.lejos.items()})
        for n in cu:
            k = K[n]; m = len(k['q']) - 1; h = al.mas_hondo(E, P, k, [1], 2)
            if h[0] < -.03: print('  se hunde', n, h)
            if n in ('caminar', 'correr', 'rodear_l', 'rodear_r'): print('  resbala', n, al.patina(E, k, B, dict(caminar=paso, correr=corrida, rodear_l=lambda: ladeo(1), rodear_r=lambda: ladeo(-1))[n]()))
            F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=88, tam=(290, 200), centro=(0, .62, .1), col=nc, grupos=[1], lejos='lejos' in sys.argv))
        cb.guardar(np.concatenate(F), cb.TMP + '/ca_clips.png'); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
