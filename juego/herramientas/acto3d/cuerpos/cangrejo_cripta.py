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
C = {k: hexa(v) for k, v in dict(cascara='#4e1f1b', alta='#93412a', cresta='#c98652', hondo='#1d0c0e', coyuntura='#c39a70', panza='#a98a6c', punta='#17100f', muela='#d8cbab', percebe='#b9b19c', piedra='#7f8178', clara='#b9b7a6', costra='#20211e', tierra='#43362a', musgo='#48532f', azul='#33506f', rojo='#6e2c27', oro='#a8833a', cera='#cfc3a0', cera2='#8e8162', soga='#3b2a22', cuenta='#5d4433', hierro='#6b665c', llama='#ffb54a').items()}

# ------------------------------------------------------------------ las medidas
TIL = 52.0; RB = rx(gr(TIL)); OB = v3(0, .854, -.288); PIV = v3(0, .50, -.05)      # la piedra: cuánto va parada a la espalda, dónde queda su centro y de dónde se mece
ped = lambda P: OB + (RB @ np.atleast_2d(np.asarray(P, float)).T).T
CAD = {1: (.185, .420, .200), 2: (.215, .420, .070), 3: (.195, .430, -.070)}; PIE = {1: (.80, 0, .64), 2: (1.00, 0, .12), 3: (.86, 0, -.46)}; TRA = (.40, .17, .34, .30)
class M: k = 1.0; J = {i: al.Zanca.reposo(CAD[i], PIE[i], [q * (1.06 if i == 2 else 1.0) for q in TRA], -40, -74) for i in (1, 2, 3)}
PATAS = [l + str(i) for l in 'lr' for i in (1, 2, 3)]
HOM, COD, MUN, DIR = v3(-.170, .430, .260), v3(-.360, .505, .400), v3(-.460, .435, .545), uni(v3(.25, -.06, .97)); FD = cb.eje(DIR); GOZ = v3(0, .095, .36)      # la pinza grande: hombro, codo, muñeca y hacia dónde va; dónde gira el dedo
HOM2, COD2, MUN2, DIR2, K2 = v3(.165, .420, .280), v3(.300, .450, .390), v3(.340, .390, .510), uni(v3(-.20, -.10, .97)), .44; FD2 = cb.eje(DIR2)
VELAS = [((.315, .272, -.395), .115, 2), ((-.325, .272, -.330), .062, 5), ((-.275, .272, -.430), .150, 8)]      # dónde, alto (en el sitio de la piedra)
ROS = [ped((.418, .285, .10))[0]]; ROS += [ROS[0] - v3(0, .115 * j, 0) for j in (1, 2, 3)]
def esqueleto():
    E = cb.Esqueleto(); E.pon('pelvis', None, (0, .46, -.02)); E.pon('lomo_2', 'pelvis', (0, .46, .06)); E.pon('boca', 'lomo_2', (0, .43, .33)); [E.pon(f'ojo_{l}', 'lomo_2', m((.078, .525, .315))) for l, m in (('l', v3), ('r', esp))]
    E.pon('pinza_r_1', 'lomo_2', HOM); E.pon('pinza_r_2', 'pinza_r_1', MUN); E.pon('pinza_r_3', 'pinza_r_2', MUN + FD.T @ GOZ); E.pon('pinza_l_1', 'lomo_2', HOM2); E.pon('pinza_l_2', 'pinza_l_1', MUN2); E.pon('pinza_l_3', 'pinza_l_2', MUN2 + FD2.T @ GOZ * K2)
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
    g = (.046, .013, .013, lambda V, N: sua(.72, .60, V[:, 2]) * sua(.55, .35, V[:, 2] + .4 * (np.abs(V[:, 0]) < .02)) + .02); q = dict(mat=(.40, 0, .05, 0)); duro(E, L, palma, 'pinza_r_2', 420, 270, pinta_z(0), granos=g, mapa=(FD.T, MUN), **q); duro(E, L, dedo, 'pinza_r_3', 170, 110, pinta_z(0), mapa=(FD.T, MUN), **q)
    duro(E, L, lambda b: brazo(b, HOM2, COD2, MUN2, .56), 'pinza_l_1', 80, 40, pinta_c, **q); duro(E, L, palma, 'pinza_l_2', 150, 70, pinta_z(0), h=.012, mapa=(FD2.T * K2, MUN2), **q); duro(E, L, dedo, 'pinza_l_3', 70, 34, pinta_z(0), h=.012, mapa=(FD2.T * K2, MUN2), **q)
    for p in L[-2:]: p.N = uni(p.N)
    duro(E, L, lambda b: (b.hueso((.042, .425, .325), (.034, .350, .400), .034, .020, k=.012, par=True), b.hueso((.034, .350, .400), (.012, .392, .432), .020, .010, k=.010, par=True)), 'boca', 80, 40, lambda V, N, hon, g: capa(pinta_c(V, N, hon, g), C['coyuntura'], .45), h=.006, **q)
    # las muelas y las puntas de la pinza, los percebes del dorso
    d = np.random.default_rng(4); P = [(-.092, .055, .16, .030), (-.102, .015, .21, .024), (-.086, .080, .22, .022), (-.105, .040, .11, .021), (-.098, -.035, .17, .018), (-.070, .125, .17, .024)]
    for x, y, z, r in P: a = v3(x, y, z); n = uni(v3(x, y * .4, (z - .2) * .5)); V, N, T = cb.cono(a - n * .012, a + n * r * 1.15, r, 6, .5); V[12] = a + n * r * .55; pone(E, L, V, N, T, capa(tono(len(V), C['percebe']), C['punta'], np.r_[np.zeros(12), 1]), (.8, 0, 0, 0), 'pinza_r_2', T[::2], nombre='percebe', mapa=(FD.T, MUN))
    # los ojos en sus varas
    for l, m in (('l', v3), ('r', esp)): a, b = m((.078, .520, .310)), m((.112, .672, .395)); V, N, T, u, an = cb.cordon([a, mez(a, b, .5) + v3(0, .006, 0), b], [.026, .018, .022], 5); pone(E, L, V, N, T, capa(tono(len(V), C['cascara']), C['coyuntura'], u), (.4, 0, .1, 0), f'ojo_{l}', cb.colapsa(V, N, T, 10), nombre='vara'); L += ar.ojo(E, b + v3(0, .018, .006), .040, v3(m((.3, .35, 1))), '#f2b64c', .34, f'ojo_{l}', lejos=1.15)
    # las antenas
    for l, m in (('l', v3), ('r', esp)): Q = cb.curva([m(q) for q in ANT], 7); V, N, T, u, an = cb.cordon(Q, [.015, .012, .010, .008, .005], 3); s = u * 3; H = np.zeros((len(V), 4), int); W = np.zeros((len(V), 4)); j = np.clip(s.astype(int), 0, 2); H[:, 0] = [E[f'pelo_{l}_{k + 1}'] for k in j]; W[:, 0] = 1; L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['alta']), C['coyuntura'], u), (.5, 0, .1, 0), H, W, 0, 0, T2=cb.colapsa(V, N, T, 10), nombre='antena'))
    # las patas
    def pinta_p(tr, tt, arr_, V, N): n1 = ru(V, 14, 2, 6); c = capa(tono(len(V), C['cascara']), C['alta'], np.clip(.35 + .45 * arr_ + .8 * n1, 0, 1)); c = capa(c, C['coyuntura'], .85 * np.maximum(sua(.14, .02, tt), sua(.88, .97, tt)) * (tr < 3)); c = capa(c, C['hondo'], .55 * sua(-.3, -.9, arr_)); c = capa(c, C['cresta'], .55 * np.exp(-((tt - .5) / .10) ** 2) * (tr == 2)); return capa(c, C['punta'], (tr == 3) * sua(.45, .75, tt)), np.tile([.42, 0, .05, 0], (len(V), 1))
    for l in 'lr':
        for i in (1, 2, 3):
            q, Q = ar.pata(E, M, l, i, pinta_p, lados=8, anillos=ANILLOS, blando=.022, codo=.014, punta=.012); L.append(q); L.append(ar.plantar(Q, [(0, .30, 0, .050, .030, .6), (0, .55, 0, .062, .034, .6), (0, .80, 0, .070, .036, .6), (1, .45, 0, .060, .034, .5), (2, .22, 0, .046, .026, .6), (2, .48, 0, .050, .026, .6), (2, .74, 0, .040, .022, .6)], C['cresta'], q.parte[0], una=1))
ANILLOS = [(0, .00, .036, .046, 1), (0, .14, .034, .044, 0), (0, .46, .042, .056, 1), (0, .84, .040, .050, 1), (0, .965, .046, .052, 0), (1, .10, .038, .042, 1), (1, .50, .044, .049, 1), (1, .93, .034, .038, 0), (2, .07, .030, .034, 1), (2, .34, .035, .042, 1), (2, .74, .029, .033, 0), (2, .95, .028, .030, 1), (3, .08, .023, .026, 0), (3, .42, .021, .025, 1), (3, .82, .012, .014, 1)]

# ------------------------------------------------------------------ la cabecera del sarcófago (acostada: x a lo ancho, y para arriba, z hacia los pies)
def cajon(b):
    b.caja((0, 0, 0), (.365, .200, .500), .010, k=.004); b.caja((0, -.176, 0), (.392, .026, .520), .010, k=.006); b.caja((0, .172, 0), (.385, .020, .515), .008, k=.006); b.caja((0, .222, 0), (.415, .028, .535), .012, k=.004); b.caja((0, .254, 0), (.380, .012, .500), .010, k=.012)
    for s in (1, -1):
        for z in (-.335, -.095, .145): b.huevo((s * .400, -.040, z), (.055, .100, .078), k=.010, op='-'); b.huevo((s * .400, .045, z), (.055, .066, .050), k=.010, op='-'); b.tubo([(s * .368, -.140, z - .098), (s * .368, .020, z - .098), (s * .368, .125, z), (s * .368, .020, z + .098), (s * .368, -.140, z + .098)], (.012, .012), k=.008, pasos=2)
    b.tubo([(0, -.12, -.500), (0, .13, -.500)], (.020, .020), k=.008, pasos=1); b.tubo([(-.09, .055, -.500), (.09, .055, -.500)], (.020, .020), k=.008, pasos=1); [b.huevo((s * .22, .0, -.52), (.085, .115, .045), k=.010, op='-') for s in (1, -1)]
    b.caja((0, .000, .130), (.295, .150, .510), .03, k=.010, op='-')      # el hueco donde se mete
    for c, r in (((.33, .24, .575), (.17, .14, .14)), ((-.38, .10, .555), (.12, .17, .11)), ((.04, .28, .61), (.24, .09, .12)), ((.40, -.12, .53), (.11, .11, .09)), ((-.18, -.22, .57), (.24, .07, .10)), ((-.20, .30, .57), (.12, .10, .10))): b.huevo(c, r, cb.eje(uni(v3(c[0], .3, .4))), k=.004, op='-')      # la rotura
    for c, r in (((.43, .25, -.55), .075), ((-.42, -.20, -.54), .070), ((.42, .23, .12), .045), ((-.43, .24, -.12), .040)): b.huevo(c, (r, r * .8, r * 1.2), k=.004, op='-')
def difunto(b):
    b.caja((0, .292, -.300), (.205, .040, .150), .030, k=.012); [b.huevo((s * .222, .280, z), (.030, .026, .030), k=.010) for s in (1, -1) for z in (-.445, -.165)]      # la almohada con sus borlas
    b.huevo((0, .285, .150), (.225, .100, .330), k=.03); b.huevo((.170, .305, -.055), (.100, .080, .105), k=.04, par=True); b.hueso((0, .33, -.10), (0, .35, -.17), .085, .068, k=.03); b.tubo([(.225, .320, -.03), (.245, .330, .130), (.130, .385, .215), (.030, .425, .170)], (.056, .052, .044, .034), k=.018, par=True)
    b.lonja((.018, .400, .185), (.014, .520, .060), .040, .022, (1, 0, 0), .55, k=.010, par=True); b.tubo([(0, .52, .05), (0, .40, .20)], (0, 0), op='surco', am=.012, k=.008)      # las manos juntas
    for x in (.05, .11, .165): b.tubo([(x, .40, .24), (x * 1.15, .385, .36), (x * 1.3, .36, .50)], (0, 0), op='surco', am=.020, k=.018, par=True)
    b.huevo((.05, .34, .54), (.30, .12, .09), cb.eje((.2, .2, 1)), k=.004, op='-')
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
        if que == 'difunto': alm = (V[:, 2] < -.14) & (V[:, 1] < .345); gas = sua(.10, -.18, n2 + .8 * n1); c = capa(c, C['rojo'], .62 * alm * gas); c = capa(c, C['azul'], .60 * (~alm) * (np.abs(V[:, 0]) > .075) * gas)
        if que == 'cajon': c = capa(c, C['oro'], .55 * sua(.02, .012, np.abs(V[:, 1] - .222)) * (np.abs(N[:, 1]) < .5) * sua(.05, -.15, n2 + n1)); c = capa(c, C['tierra'], .85 * sua(-.02, -.17, V[:, 1] + .10 * n1)); den = (np.abs(V[:, 0]) < .315) & (np.abs(V[:, 1]) < .160) & (V[:, 2] > -.385); c = capa(c, C['costra'] * .45, .94 * den); rot = sua(.42, .52, V[:, 2] + .06 * n2) * (~den); c = capa(c, C['clara'], .5 * rot)
        c = capa(c, C['costra'], np.clip(-hon * 1.7 - .04, 0, .92)); c = capa(c, C['costra'], .60 * sua(.08, .24, ru(V * [1, .16, 1], 9, 2, 21)) * sua(.7, .2, N[:, 1])); c = capa(c, C['musgo'], .70 * sua(.16, .32, ru(V, 6, 2, 33)) * arr * (que != 'cara')); return np.clip(c * (1 + .10 * n3 + .08 * n2)[:, None], 0, 1)
    return f
def piedra(E, L):
    ma_ = (RB, OB); q = dict(mat=(.90, 0, 0, 0), nombre='piedra', mapa=ma_); duro(E, L, cajon, 'piedra', 760, 430, pinta_s('cajon'), h=.0095, cincela=(.075, .35), ang=30, **q); duro(E, L, difunto, 'piedra', 420, 250, pinta_s('difunto'), h=.0085, ang=34, **q)
    for g, f in ((1, caballero), (2, dama), (3, abad)):
        def con(b, f=f): b.entra(RH.T if False else RH_, OH + v3(0, 0, .05 * (g == 3))); b.entra(np.eye(3), v3(0, 0, 0), 1.18); f(b); b.sale(); b.sale()
        duro(E, L, con, 'piedra', 560, 330, pinta_s('cara'), h=.0065, grupo=g, ang=34, fino=lambda V: 1 + .6 * sua(.42, .48, V[:, 1]), **q)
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
    E = esqueleto(); L = []; cangrejo(E, L); piedra(E, L); al.oclusion([p for p in L if p.nombre not in ('llama', 'ojo')], [[1], [2], [3]], .012, .26); return E, L
VARIANTES = {'caballero': [1], 'dama': [2], 'abad': [3]}

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos'); [print(n, sum(v[0] for (g_, _), v in r.items() if g_ in [0] + g), sum(v[1] for (g_, _), v in r.items() if g_ in [0] + g)) for n, g in VARIANTES.items()]; print({k: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])})
        if 'lejos' in sys.argv: P.T = P.T2
        if q == 'ver': I = [cb.foto(P, az, el, 300, (640, 620), (0, .66, .10), 2, 'taller', grupos=VARIANTES[g]) for g, az, el in (('caballero', 20, 24), ('dama', -40, 22), ('abad', 0, 30), ('caballero', 150, 24))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/ca_ver.png')
        else: I = [cb.foto(P, az, el, pp, (640, 560), ce, 2, 'taller', grupos=VARIANTES[g]) for g, az, el, pp, ce in (('caballero', 10, 30, 900, (0, 1.25, -.1)), ('dama', 10, 30, 900, (0, 1.25, -.1)), ('abad', 10, 30, 900, (0, 1.25, -.1)), ('dama', 25, 16, 700, (-.1, .5, .6)))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/ca_cerca.png')
