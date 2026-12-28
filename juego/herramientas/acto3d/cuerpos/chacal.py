"""El sacerdote chacal: el perro que enterraron parado para que cuidara al rey. Alto y seco, la piel pegada con resina negra, patas de perro, manos de cavar, las orejas más grandes que la cara (una mordida),
el collar de placas de oro partido que le cuelga de un hombro, vendas sueltas y una cola que azota. En la mano, el cetro del oficio: dos manos de bronce que tapan una brasa verde.
    $PY chacal.py ver | cabeza | silueta | clips <nombres|todos> [lado] [alto] | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos: 1 el collar partido, 2 el cetro con su brasa, 3 la cabeza vendada (el viejo), 4 lo del guardián mayor (el collar entero, las puntas de las orejas en oro y el manto).
Sobre la arena del mediodía manda el valor: el lomo y los brazos casi negros, las vendas y el vientre claros, y el oro.
"""
import sys, math, os, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa, capa, tono, UP, PI2, S, o, esp
ID = 'chacal'; ALTO = 2.10

J = {k: np.array(v, float) for k, v in dict(
    pel=(0, 1.02, -.05), sp1=(0, 1.12, -.060), sp2=(0, 1.25, -.060), sp3=(0, 1.39, -.050), cu1=(0, 1.565, .005), cu2=(0, 1.690, .060), cab=(0, 1.800, .110),
    cla=(.045, 1.515, .020), hom=(.185, 1.485, -.030), cod=(.262, 1.180, -.075), mun=(.300, .885, .000), ded=(.312, .770, .020), de2=(.316, .692, .026), pun=(.318, .615, .030),
    fem=(.088, 1.000, -.055), tib=(.118, .665, .105), met=(.120, .350, -.175), dtr=(.126, .052, .020), ptr=(.130, .018, .150)).items()}
COLA = np.array([(0, 1.050, -.125), (0, 1.020, -.235), (0, .915, -.345), (0, .775, -.400), (0, .630, -.405), (0, .470, -.350)], float)
INCL = gr(4); KC = 1.30; Rc = rx(-INCL)
def cab(p): return J['cab'] + np.asarray(p, float) * KC @ Rc
def a_cab(V): return (np.asarray(V, float) - J['cab']) @ Rc.T / KC
def en_cabeza(b): return b.entra(Rc, J['cab'], KC)
C = {k: hexa(v) for k, v in dict(resina='#241a15', piel='#3b2a20', alta='#614733', hondo='#0d0807', polvo='#a88a5e', venda='#cdb585', venda2='#94784e', nudo='#4a3820', oro='#d8a042', oro2='#8e6026', lapis='#2a4f80', lapis2='#16283f', ocre='#a5552a', diente='#dcc99a', encia='#4a2320', una='#1a1410', ojo='#dff07a', oreja='#8a5a3e', brasa='#9dff62', bronce='#94692e', palo='#3a2a1d', manto='#1f3148', manto2='#0f1826', hueso='#cdb88c').items()}
OJO = v3(.0335, .0300, .1010); MIRA = uni(v3(.70, .22, 1))

# ------------------------------------------------------------------ el barro
RT = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)      # (un perfil parado: a lo largo sube y su «arriba» es la espalda)
TORSO = [(.900, -.100, .000, -.045, .058), (.950, -.130, .022, -.055, .092), (1.020, -.143, .034, -.058, .106), (1.080, -.134, .020, -.060, .088), (1.140, -.118, -.006, -.062, .064), (1.200, -.118, .004, -.058, .066), (1.260, -.130, .058, -.040, .096), (1.330, -.144, .106, -.028, .126), (1.410, -.150, .124, -.022, .136), (1.480, -.140, .104, -.018, .126), (1.540, -.104, .070, -.010, .086), (1.600, -.060, .058, .002, .054)]
def atras(h): T = np.array(TORSO); return float(np.interp(h, T[:, 0], T[:, 1]))
def torso(b):
    b.perfil([(h, -a, -f, -w, an, 1.9, 1.8) for h, a, f, w, an in TORSO], (0, 0, 0), RT, k=.03, n='torso')
    for h in np.linspace(1.00, 1.56, 13): b.huevo((0, h, atras(h) - .002), (.0130, .0170, .0125), k=.015, n='vertebra')
    for i in range(9):      # la reja, costilla por costilla
        h = 1.500 - .031 * i; q = 1 - .30 * max(0, i - 5) / 3; b.tubo([(.026, h + .030, atras(h) + .004), (.088, h + .014, atras(h) + .034), (.128 * q, h - .012, -.026), (.112 * q, h - .044, .052 * q), (.052 * q, h - .040 + .010 * i * .3, .108 * q)], (0, 0), op='surco', am=-.0062, k=.0098, par=True, n='costilla')
    b.tubo([(.010, 1.515, .086), (.070, 1.520, .066), (.140, 1.512, .020), (.182, 1.505, -.020)], (.013, .012, .012, .014), k=.016, par=True, n='clavicula'); b.tubo([(0, 1.500, .108), (0, 1.400, .128), (0, 1.300, .098)], (0, 0), op='surco', am=.0070, k=.014, n='esternon')
    b.huevo((.072, 1.076, -.052), (.026, .024, .052), k=.022, par=True, n='cadera'); b.huevo((.050, .960, -.120), (.040, .050, .040), k=.03, par=True, n='nalga'); b.lonja((.060, 1.455, -.118), (.105, 1.330, -.116), .030, .022, (0, 0, 1), .45, k=.018, par=True, n='escapula'); b.lonja((.075, 1.440, .070), (.150, 1.470, .000), .034, .030, (0, .3, 1), .55, k=.030, par=True, n='pecho')
def cuello(b):
    b.hueso((0, 1.530, -.012), (0, 1.700, .055), .064, .048, k=.045, n='cuello'); b.hueso((0, 1.690, .050), (0, 1.800, .100), .049, .046, k=.03, n='cuello'); b.tubo([(.030, 1.530, .062), (.030, 1.640, .078), (.026, 1.745, .125)], (.014, .012, .012), k=.012, par=True, n='tendon'); b.tubo([(.050, 1.560, -.030), (.044, 1.680, .020), (.040, 1.790, .070)], (.015, .014, .014), k=.016, par=True, n='tendon'); b.tubo([(0, 1.560, .070), (0, 1.660, .098), (0, 1.750, .140)], (.016, .017, .016), k=.012, n='gaznate')
    for h, z in ((1.590, -.058), (1.640, -.036), (1.690, -.012), (1.738, .012)): b.huevo((0, h, z), (.013, .018, .014), k=.016, n='vertebra')
def cabeza(b):
    """Larga y angosta como una pala: la frente seguida del hocico, las sienes comidas, el labio seco que ya no tapa los dientes."""
    en_cabeza(b); b.lineas((.050, .010), (1, 0), [(-.060, .026), (-.046, .050), (-.015, .066), (.030, .070), (.070, .062), (.100, .050), (.125, .041), (.150, .036)], [(-.060, -.004), (-.046, -.030), (-.015, -.046), (.030, -.050), (.070, -.044), (.100, -.033), (.125, -.021), (.150, -.012)], [(0, .022, .55, 1.9, 2.0), (.12, .040, .55, 1.8, 2.0), (.38, .050, .50, 1.7, 2.0), (.58, .049, .52, 1.8, 2.0), (.78, .037, .55, 1.9, 2.0), (1, .026, .55, 2.0, 2.0)], k=.02, n='craneo')
    b.huevo((.034, .056, .002), (.026, .024, .026), k=.016, par=True, n='raiz_oreja'); b.huevo((0, .066, .008), (.008, .012, .044), k=.014, n='cresta'); b.tubo([(.050, -.008, .008), (.057, .004, .044), (.050, .008, .078), (.036, .008, .106)], (.0090, .0105, .0100, .0075), k=.012, par=True, n='pomulo'); b.huevo((.040, -.026, .040), (.018, .026, .032), k=.018, par=True, n='cachete')
    b.huevo((.047, .040, .026), (.018, .022, .034), k=.012, op='-', par=True, n='sien'); b.huevo((.037, -.008, .120), (.013, .012, .026), k=.010, op='-', par=True, n='sien')
    b.lineas((.210, .012), (1, 0), [(.100, .050), (.130, .0405), (.165, .0350), (.205, .0320), (.250, .0300), (.295, .0275), (.322, .0215), (.334, .008)], [(.100, -.026), (.130, -.0190), (.165, -.0155), (.205, -.0140), (.250, -.0135), (.295, -.0115), (.322, -.007), (.334, .002)], [(0, .0285, .55, 2.2, 2.4), (.25, .0245, .50, 2.5, 2.5), (.60, .0210, .46, 2.7, 2.6), (.90, .0195, .44, 2.6, 2.4), (1, .013, .4, 2.2, 2.2)], k=.014, n='hocico')
    b.huevo((0, .0215, .3280), (.0165, .0125, .0125), k=.006, n='trufa'); b.huevo((.0080, .0200, .3385), (.0045, .0042, .0050), k=.002, op='-', par=True, n='nariz'); b.lonja((.0195, -.0060, .300), (.0250, -.0040, .180), .0105, .0095, (1, 0, .1), .55, k=.008, par=True, n='labio'); b.lonja((.0250, -.0040, .180), (.0340, -.0150, .110), .0095, .0110, (1, 0, .1), .6, k=.010, par=True, n='labio')
    b.huevo((.0260, .0450, .0960), (.0190, .0080, .0220), rz(gr(-22)), k=.012, par=True, n='ceja'); b.huevo(OJO, (.0150,) * 3, k=.008, par=True, n='parpado'); b.huevo(OJO + MIRA * .0125, (.0155, .0100, .0150), cb.eje(MIRA), k=.003, op='-', par=True, n='cuenca')
    for y0, z0 in ((.030, .150), (.027, .178), (.025, .206), (.023, .236)): b.tubo([(.003, y0 + .006, z0 - .004), (.014, y0, z0), (.022, y0 - .018, z0 + .010)], (0, 0), op='surco', am=.0034, k=.0045, par=True, n='arruga')
    b.lonja((0, -.030, .080), (0, -.026, .290), .018, .0150, (0, 1, 0), .60, k=.006, op='-', n='boca'); b.sale()
QUIJ = v3(.036, -.012, .030); ABRE = gr(13)
def en_quijada(b): b.entra(rx(ABRE).T, v3(0, QUIJ[1], QUIJ[2])); q = v3(0, QUIJ[1], QUIJ[2]); return lambda *a: v3(*a) - q
def quijada(b):
    en_cabeza(b); p = en_quijada(b); b.hueso(p(.031, -.032, .044), p(.0145, -.038, .270), .0130, .0105, k=.012, par=True, n='mandibula'); b.lonja(p(0, -.040, .080), p(0, -.040, .276), .022, .0160, (0, 1, 0), .56, k=.012, n='mandibula'); b.huevo(p(0, -.0350, .2960), (.0150, .0125, .0170), k=.012, n='menton'); b.lonja(p(0, -.020, .090), p(0, -.021, .284), .0155, .0105, (0, 1, 0), .42, k=.005, op='-', n='cuna'); b.sale(); b.sale()
def aq(p): q = v3(0, QUIJ[1], QUIJ[2]); return cab(q + (v3(p) - q) @ rx(ABRE).T)
def brazo(b):
    h, c, m, d, e, f = (J[k] for k in ('hom', 'cod', 'mun', 'ded', 'de2', 'pun'))
    b.huevo(h + v3(-.004, .004, 0), (.050, .050, .050), k=.034, par=True, n='hombro'); b.hueso(h + v3(-.02, -.010, 0), c, .044, .029, k=.026, par=True, n='brazo'); b.lonja(h + v3(.006, -.06, .020), c + v3(-.004, .08, .022), .034, .026, (1, 0, .2), .7, k=.022, par=True, n='brazo'); b.tubo([h + v3(.012, -.05, -.030), h + v3(.040, -.16, -.050), c + v3(.002, .03, -.020)], (.022, .020, .014), k=.018, par=True, n='brazo'); b.huevo(c + v3(.002, 0, -.014), (.022, .030, .024), k=.012, par=True, n='codo')
    b.hueso(c, m, .035, .023, k=.020, par=True, n='antebrazo'); b.lonja(c + v3(.004, -.02, .010), c + v3(.022, -.16, .036), .032, .018, (1, 0, 0), .7, k=.018, par=True, n='antebrazo'); b.huevo(m + v3(.010, .012, -.006), (.018, .020, .020), k=.010, par=True, n='muneca')
    b.lonja(m + v3(0, -.012, 0), d + v3(0, .004, .004), .036, .050, (1, 0, 0), .46, k=.012, par=True, n='mano')
    for z, l, r in ((-.040, .88, .90), (-.014, 1.0, 1.0), (.014, 1.0, 1.0), (.041, .92, .95)): a, q, u = d + v3(.002, 0, z * .92), e + v3(.004, (1 - l) * .07, z * 1.06), f + v3(-.004, (1 - l) * .15, z * 1.10); b.huevo(a + v3(.006, 0, 0), (.0170 * r, .0170, .0160 * r), k=.008, par=True, n='nudillo'); b.hueso(a, q, .0150 * r, .0138 * r, k=.004, par=True, n='dedo'); b.hueso(q, u, .0142 * r, .0110 * r, k=.003, par=True, n='dedo')
    b.hueso(m + v3(-.004, -.030, .030), m + v3(-.010, -.086, .062), .0170, .0140, k=.010, par=True, n='pulgar'); b.hueso(m + v3(-.010, -.086, .062), m + v3(-.016, -.142, .066), .0140, .0100, k=.004, par=True, n='pulgar')
def pierna(b):
    q, t, m, d = (J[k] for k in ('fem', 'tib', 'met', 'dtr'))
    b.lonja((.064, 1.040, -.070), (.112, .800, .010), .098, .076, (1, 0, 0), .58, k=.045, par=True, n='muslo'); b.lonja((.108, .860, -.010), t + v3(0, .02, -.004), .076, .040, (1, 0, 0), .60, k=.03, par=True, n='muslo'); b.lonja((.070, .990, .010), t + v3(-.004, .04, .010), .040, .028, (1, 0, 0), .66, k=.028, par=True, n='muslo'); b.tubo([(.092, 1.010, -.110), (.128, .880, -.060), (.126, .740, .010)], (0, 0), op='surco', am=.0075, k=.016, par=True, n='muslo'); b.tubo([(.110, 1.030, -.030), (.140, .880, .010), (.138, .740, .062)], (0, 0), op='surco', am=.0060, k=.013, par=True, n='muslo')
    b.huevo(t + v3(0, .004, .012), (.029, .038, .030), k=.014, par=True, n='rodilla'); b.hueso(t + v3(-.002, -.02, -.012), m + v3(0, .036, .020), .042, .024, k=.026, par=True, n='canilla'); b.lonja(t + v3(.002, -.020, -.050), t + v3(0, -.150, -.150), .044, .020, (1, 0, 0), .70, k=.022, par=True, n='gemelo'); b.tubo([t + v3(-.002, -.12, -.135), t + v3(0, -.21, -.225), m + v3(0, .040, -.030)], (.018, .0125, .0130), k=.014, par=True, n='aquiles')
    b.hueso(m + v3(0, .040, -.028), m + v3(0, -.002, -.010), .0170, .0230, k=.012, par=True, n='corvejon'); b.huevo(m, (.026, .032, .028), k=.012, par=True, n='corvejon'); b.hueso(m, d + v3(0, .014, -.006), .0240, .0260, k=.010, par=True, n='cana'); b.tubo([m + v3(.004, -.03, .022), m + v3(.004, -.16, .125), d + v3(.004, .04, .02)], (.010, .010, .010), k=.010, par=True, n='tendon')
    b.huevo((d[0], .040, d[2] + .014), (.044, .030, .050), k=.014, par=True, n='pata'); b.huevo((d[0], .016, d[2] + .014), (.034, .016, .038), k=.008, par=True, n='yema')
    for x, z, r in ((-.034, .052, .0170), (-.012, .086, .0190), (.013, .086, .0190), (.035, .052, .0170)): b.hueso((d[0] + x * .75, .050, d[2] + z - .040), (d[0] + x, .042, d[2] + z - .004), r * .74, r * .95, k=.004, par=True, n='dedo_p'); b.hueso((d[0] + x, .042, d[2] + z - .004), (d[0] + x * 1.04, .016, d[2] + z + .020), r * .95, r * .84, k=.003, par=True, n='dedo_p')
def cola(b): b.tubo(COLA, (.026, .021, .0175, .0155, .0140, .0100), k=.020, pasos=6, n='cola'); b.huevo(COLA[5] + v3(0, .02, -.004), (.018, .040, .018), k=.014, n='borla')
CUERPO = (torso, cuello, brazo, pierna, cola, cabeza)
def barro(*fs):
    b = Barro(); [f(b) for f in fs]; return b

# ------------------------------------------------------------------ las vendas pegadas (van en el esculpido) y la pintura
VEN = [dict(C=lambda s: [J['cod'] * s + v3(0, -.045, 0), J['mun'] * s, J['ded'] * s + v3(0, .020, 0)], r=.062, paso=.066, g=.0085, a=0, b=.43, ralo=.10), dict(C=lambda s: [J['tib'] * s + v3(0, -.13, -.11), J['met'] * s, J['dtr'] * s + v3(0, .03, 0)], r=.066, paso=.072, g=.0085, a=0, b=.50, ralo=.14)]
def vendaje(V):
    """Cuánta venda tiene cada punto, su fase, su vuelta y cuánto se levanta."""
    H, F, NV, G = np.zeros(len(V)), np.zeros(len(V)), np.zeros(len(V)), np.zeros(len(V))
    for i, q in enumerate(VEN):
        for j, s in enumerate((v3(1, 1, 1), v3(-1, 1, 1))):
            if i == 1 and j == 0: continue      # (la canilla izquierda la perdió)
            _, _, _, d = sb.por_linea(V, q['C'](s)); h, f, n = sb.fajas_de(V, q['C'](s), q['paso'], q['a'], q['b'] - .10 * (i == 0 and j == 0), sg=s[0], semilla=3 + i * 7 + j, ralo=q['ralo']); h = h * sua(q['r'] + .008, q['r'] - .008, d); u = h > H; H, F, NV, G = np.where(u, h, H), np.where(u, f, F), np.where(u, n + 50 * i + 20 * j, NV), np.where(u, q['g'], G)
    d = np.linalg.norm((V - v3(0, 0, -.055)) * [1, 0, 1], axis=1); h, f, n = sb.fajas_de(V, [(0, .96, -.055), (0, 1.27, -.050)], .064, .03, .245, cruce=.05, semilla=21, ralo=.08); h = h * (d < .19) * (np.abs(V[:, 0]) < .13) * (V[:, 1] < 1.262) * (V[:, 1] > .955); u = h > H; H, F, NV, G = np.where(u, h, H), np.where(u, f, F), np.where(u, n + 200, NV), np.where(u, .0085, G)
    # la banda que le cruza el pecho del hombro izquierdo a la cadera derecha
    n_ = uni(v3(.62, .78, 0)); s = (V - v3(0, 1.36, 0)) @ n_; b_ = np.abs(s - .012 * np.sin(V[:, 2] * 14)); h = sua(.036, .028, b_) * (V[:, 1] > 1.20) * (V[:, 1] < 1.56) * (np.abs(V[:, 0]) < .19) * (np.linalg.norm(V - J['hom'], axis=1) > .072) * (np.linalg.norm(V - J['hom'] * [-1, 1, 1], axis=1) > .055); u = h > H; return np.where(u, h, H), np.where(u, np.clip((s + .036) / .072, .16, .84), F), np.where(u, 333, NV), np.where(u, .0085, G)
def levanta(V, N): h, f, n, g = vendaje(V); return h * g * sb.alto_faja(f) + (1 - h) * (.0010 * ru(V, 60, 2, 4) + .0016 * ru(V, (30, 14, 30), 3, 8))
def pinta(V, N, hon):
    y, z = V[:, 1], V[:, 2]; X = np.abs(V[:, 0]); n1, n2, n3 = ru(V, 8, 3, 1), ru(V, 26, 2, 4), ru(V, (70, 30, 70), 2, 7); arr = sua(.05, .85, N[:, 1]); h = a_cab(V); hx, hy, hz = np.abs(h[:, 0]), h[:, 1], h[:, 2]; ec = (hz > -.075) * (hy > -.075) * (y > 1.66)
    c = capa(tono(len(V), C['resina']), C['piel'], np.clip(.34 + .55 * hon + .35 * n1, 0, 1)); c = capa(c, C['alta'], np.clip(.75 * hon - .08, 0, .8)); c = capa(c, C['hondo'], np.clip(-hon * 1.5 - .05, 0, .92)); c = capa(c, C['polvo'], .60 * sua(.20, .02, y + .05 * n1)); c = capa(c, C['alta'], .55 * sua(-.1, -.8, N[:, 1]) + .30 * sua(.2, .9, N[:, 2]) * (y > 1.25) * (y < 1.55))      # (el lomo casi negro, lo de abajo y el pecho más claros)
    # la cara: el hocico negro, el filo del pómulo claro, y las dos rayas de ocre que le pintaron al enterrarlo
    c = capa(c, C['resina'] * .8, .75 * ec * sua(.10, .20, hz)); c = capa(c, C['alta'], .75 * ec * sua(.020, .034, hx) * sua(.028, .006, hy) * sua(-.030, .010, hz) * sua(.130, .095, hz)); ra = ec * sua(.0068, .0036, np.abs(hx - np.interp(hz, [.06, .12, .20, .30], [.030, .0165, .0110, .0095]))) * sua(.115, .130, hz) * sua(.300, .285, hz) * sua(.012, .020, hy); c = capa(c, C['venda'] * 1.05, .92 * ra); do = np.linalg.norm((np.stack([hx, hy, hz], 1) - OJO) * [1, 1.15, .85], axis=1); c = capa(c, C['ocre'], .85 * ec * sua(.034, .028, do)); c = capa(c, C['hondo'], .95 * ec * sua(.025, .017, do)); c = capa(c, C['encia'], .8 * ec * sua(-.004, -.012, hy) * sua(.10, .14, hz))
    hv, f, n, g = vendaje(V); cv = sb.color_faja(hv, f, n, C['venda'], C['venda2'], C['nudo'], V); cv = capa(cv, C['resina'], .60 * sua(.18, .42, n1) * (n < 330)); c = capa(c, cv, hv); c = np.clip(c * (1 + .10 * n1 + .08 * n2 + .07 * n3)[:, None], 0, 1)
    asp = np.where(hv > .5, .90, .42 + .16 * n1 + .10 * arr - .10 * np.clip(hon, 0, 1)); return c, np.stack([np.clip(asp, .24, .95), 0 * y, .06 + .10 * hv, 0 * y], 1)

# ------------------------------------------------------------------ el esqueleto
CETRO = v3(-.284, .752, .020)      # por dónde pasa el palo en el puño derecho (a lo largo de +z)
COAL = CETRO + v3(0, 0, .800)
def esqueleto():
    E = cb.Esqueleto(); q = J
    E.pon('pelvis', None, q['pel'], forma=[((-.04, .98, -.07), (.04, .98, -.07), .04), ((0, 1.00, -.06), (0, 1.08, -.06), .035)]); E.pon('spine_01', 'pelvis', q['sp1'], forma=[((0, 1.13, -.06), (0, 1.22, -.06), .030)]); E.pon('spine_02', 'spine_01', q['sp2'], forma=[((0, 1.27, -.05), (0, 1.36, -.03), .05)]); E.pon('spine_03', 'spine_02', q['sp3'], forma=[((0, 1.41, -.03), (0, 1.52, -.02), .055), ((-.09, 1.45, -.03), (.09, 1.45, -.03), .04)])
    E.pon('neck_01', 'spine_03', q['cu1'], forma=[((0, 1.585, .012), (0, 1.665, .045), .030)]); E.pon('neck_02', 'neck_01', q['cu2'], forma=[((0, 1.705, .068), (0, 1.765, .095), .028)]); E.pon('Head', 'neck_02', q['cab'], fin=cab((0, .01, .32)), forma=[(cab((0, .02, .00)), cab((0, .015, .28)), .024)]); E.pon('quijada', 'Head', cab((0, QUIJ[1], QUIJ[2])), fin=aq((0, -.03, .28)))
    for l, m in (('l', v3), ('r', esp)): R = red_oreja(); E.pon(f'oreja_{l}_1', 'Head', m(cab(R[0, 1:3].mean(0)))); E.pon(f'oreja_{l}_2', f'oreja_{l}_1', m(cab(R[2, 1:3].mean(0))), fin=m(cab(R[5, 1])))
    for l, m in (('l', v3), ('r', esp)):
        E.pon(f'clavicle_{l}', 'spine_03', m(q['cla']), forma=[(m((.06, 1.515, .01)), m((.14, 1.51, .00)), .016)]); E.pon(f'upperarm_{l}', f'clavicle_{l}', m(q['hom']), forma=[(m(q['hom'] + v3(.006, -.04, -.004)), m(q['cod'] + v3(-.004, .03, 0)), .018)]); E.pon(f'lowerarm_{l}', f'upperarm_{l}', m(q['cod']), forma=[(m(q['cod'] + v3(.004, -.025, .006)), m(q['mun'] + v3(0, .03, 0)), .015)]); E.pon(f'hand_{l}', f'lowerarm_{l}', m(q['mun']), forma=[(m(q['mun'] + v3(.002, -.02, -.012)), m(q['ded'] + v3(0, .012, -.022)), .012), (m(q['mun'] + v3(.002, -.02, .012)), m(q['ded'] + v3(0, .012, .024)), .012), (m(q['mun'] + v3(-.006, -.04, .04)), m(q['mun'] + v3(-.014, -.12, .064)), .009)])
        de = [(-.040, .88), (-.014, 1.0), (.014, 1.0), (.041, .92)]; E.pon(f'dedos_{l}_1', f'hand_{l}', m(q['ded']), forma=[(m(q['ded'] + v3(.002, -.008, z * .92)), m(q['de2'] + v3(.004, (1 - k) * .07 + .008, z * 1.06)), .008) for z, k in de]); E.pon(f'dedos_{l}_2', f'dedos_{l}_1', m(q['de2']), fin=m(q['pun']), forma=[(m(q['de2'] + v3(.004, (1 - k) * .07 - .008, z * 1.06)), m(q['pun'] + v3(-.004, (1 - k) * .15, z * 1.10)), .008) for z, k in de])
    for l, m in (('l', v3), ('r', esp)):
        E.pon(f'thigh_{l}', 'pelvis', m(q['fem']), forma=[(m(q['fem'] + v3(.012, -.05, .005)), m(q['tib'] + v3(-.002, .05, -.02)), .034)]); E.pon(f'calf_{l}', f'thigh_{l}', m(q['tib']), forma=[(m(q['tib'] + v3(0, -.04, -.03)), m(q['met'] + v3(0, .06, .04)), .016)]); E.pon(f'foot_{l}', f'calf_{l}', m(q['met']), forma=[(m(q['met'] + v3(0, .03, -.02)), m(q['met']), .012), (m(q['met']), m(q['dtr'] + v3(0, .03, -.01)), .012)]); E.pon(f'ball_{l}', f'foot_{l}', m(q['dtr']), fin=m(q['ptr']), forma=[(m(q['dtr'] + v3(-.02, -.012, .02)), m(q['dtr'] + v3(-.02, -.020, .08)), .012), (m(q['dtr'] + v3(.02, -.012, .02)), m(q['dtr'] + v3(.02, -.020, .08)), .012)])
    for i in range(5): E.pon(f'cola_{i + 1}', 'pelvis' if i == 0 else f'cola_{i}', COLA[i], fin=COLA[i + 1])
    E.pon('arma', 'hand_r', CETRO); E.pon('luz_cetro', 'arma', COAL, fin=COAL + v3(0, 0, .02))      # (la brasa late en el mismo hueso que alumbra)
    for n, (pa, a, cae, la, k) in COLGAR.items(): sb.cadena_de(E, n, pa, a, cae, la, k)
    return E.cerrar()
COLGAR = dict(tela_f=('pelvis', (.012, 1.045, .066), (0, -1, .10), .50, 3), tela_t=('pelvis', (-.020, 1.050, -.150), (0, -1, -.06), .40, 2), tela_l=('pelvis', (.112, 1.035, -.050), (.10, -1, 0), .30, 2), tela_bl=('lowerarm_l', (.292, .930, -.040), (.02, -1, -.10), .30, 2), tela_br=('lowerarm_r', (-.300, .930, -.040), (-.02, -1, -.10), .34, 2), tela_nuca=('neck_02', (-.010, 1.735, -.020), (0, -1, -.35), .34, 2), cuelga_oro=('spine_03', (.098, 1.430, .098), (.10, -1, .10), .24, 3), tela_capa=('spine_03', (0, 1.520, -.150), (0, -1, -.20), 1.05, 4))

# ------------------------------------------------------------------ orejas, dientes, uñas
def red_oreja(rota=False):
    R = np.array([[(.012, .046, .016), (.030, .050, .028), (.050, .038, .016), (.054, .018, -.012)], [(.012, .102, .020), (.036, .108, .038), (.068, .094, .026), (.080, .066, -.016)], [(.018, .162, .012), (.046, .172, .032), (.084, .156, .018), (.098, .124, -.020)], [(.032, .224, .000), (.060, .232, .016), (.090, .216, .006), (.102, .188, -.018)], [(.056, .276, -.014), (.071, .281, -.006), (.088, .270, -.008), (.094, .252, -.016)], [(.079, .314, -.026), (.080, .314, -.025), (.082, .312, -.025), (.083, .309, -.026)]], float)
    if rota: R[3, 2:] += [(-.014, -.022, -.002), (-.030, -.040, .002)]; R[4] = R[3] * .72 + R[4] * .28 + v3(-.006, .004, -.002); R[4, 2:] += [(-.002, -.004, 0), (.014, .012, 0)]; R[5] = R[4] * .7 + v3(.066, .246, -.020) * .3 + v3(0, .010, 0)
    return R
def orejas(J_, nu=5, nv=7):
    E = J_.E
    for l, s in (('l', 1), ('r', -1)):
        V, N, T, uv, la = cb.lamina(red_oreja(s < 0), nu, nv, .0052, .5, (.35, 0, -1)); V, N = cab(V), N @ Rc
        if s < 0: V, N, T = cb.espejar(V, N, T)
        v = uv[:, 1]; bo = np.minimum(uv[:, 0], 1 - uv[:, 0]) * 2; ad = la < .5; n1 = ru(V, 24, 2, 3); c = capa(tono(len(V), C['piel']), C['resina'], sua(.35, .95, v)); c = capa(c, C['alta'], .6 * sua(.25, .05, bo)); ci = capa(tono(len(V), C['oreja']), C['resina'], np.clip(.75 * sua(.55, 1, v) + .55 * sua(.35, 0, bo) + .5 * sua(.30, .0, v), 0, 1)); ci = capa(ci, C['resina'], .7 * sua(.06, .03, np.abs(bo - .5 - .3 * v + .1 * np.sin(v * 9)))); c = np.where(ad[:, None], ci, c) * (1 + .12 * n1)[:, None]; w = sua(.30, .62, v); H = np.tile([E[f'oreja_{l}_1'], E[f'oreja_{l}_2'], E['Head'], 0], (len(V), 1)); r0 = sua(.10, .0, v) * .7; W = np.stack([(1 - w) * (1 - r0), w * (1 - r0), r0, 0 * w], 1); J_.pone(V, N, T, c, (.55, 0, .55, 0), None, 1, 0, nombre='oreja', HW=(H, W))
        # las puntas en oro del guardián mayor: un capuchón sobre la misma punta
        R = red_oreja(s < 0); t = 3.35 if s > 0 else 3.0; k = int(t); a = R[k] * (1 - (t - k)) + R[k + 1] * (t - k); Q = np.array([a, R[4], R[5]]); Q = Q + (Q - Q.mean(1, keepdims=True)) * .10; V, N, T, uv, la = cb.lamina(Q, 3, 3, .0105, .7, (.35, 0, -1)); V, N = cab(V), N @ Rc
        if s < 0: V, N, T = cb.espejar(V, N, T)
        J_.pone(V, N, T, capa(tono(len(V), C['oro']), C['oro2'], sua(.25, .0, uv[:, 1])), (.30, .42, 0, .06), f'oreja_{l}_2', 1, 4, nombre='punta_oro')
def boca(J_):
    b = barro(quijada); J_.blando(b, 150, lambda V, N, hon: (lambda arr, h: (capa(capa(capa(tono(len(V), C['resina']), C['piel'], np.clip(.4 + .6 * hon, 0, 1)), C['encia'], sua(.55, .85, arr)), C['hondo'], .7 * sua(.75, .95, arr) * (np.abs(h[:, 0]) < .008)), (.42, 0, .05, 0)))(N @ (Rc.T @ (rx(ABRE) @ v3(0, 1, 0))), a_cab(V)), h=.0030, hueso='quijada', parte=1, nombre='quijada')
    for s in (1, -1):
        J_.cono(cab((s * .0145, -.0060, .3020)), cab((s * .0165, -.0400, .3060)), .0068, C['diente'], 'Head', 4, parte=1, nombre='diente', mat=(.3, 0, .1, .015)); J_.cono(aq((s * .0110, -.0240, .2960)), aq((s * .0135, .0060, .3040)), .0060, C['diente'], 'quijada', 4, parte=1, nombre='diente', mat=(.3, 0, .1, .015))
        for i, (z, l) in enumerate(((.272, .011), (.246, .013), (.218, .015), (.188, .018), (.158, .016), (.132, .012))): J_.cono(cab((s * (.0165 + .0018 * i), -.0070, z)), cab((s * (.0185 + .0018 * i), -.0080 - l, z)), .0070, C['diente'], 'Head', 3, parte=1, nombre='diente', mat=(.3, 0, .1, .01), lejos=i % 2 == 1); J_.cono(aq((s * (.0125 + .0028 * i), -.0260, z + .004)), aq((s * (.0140 + .0028 * i), -.0260 + l * .9, z + .004)), .0062, C['diente'], 'quijada', 3, parte=1, nombre='diente', mat=(.3, 0, .1, .01), lejos=False)
    for x in (-.0070, .0, .0070): J_.cono(cab((x, -.0040, .3230)), cab((x, -.0150, .3260)), .0044, C['diente'], 'Head', 3, parte=1, nombre='diente', lejos=False)
    for s in (1, -1): sb.ojo_puesto(J_, cab(OJO * [s, 1, 1] + MIRA * [s, 1, 1] * .004), .0135 * KC, (MIRA * [s, 1, 1]) @ Rc, '#cfe65a', .50, 'Head', lejos=1.45)
def unas(J_):
    for l, m, s in (('l', v3, 1), ('r', esp, -1)):
        f = J['pun']
        for z, k in ((-.040, .88), (-.014, 1.0), (.014, 1.0), (.041, .92)): a = f + v3(-.004, (1 - k) * .15 + .006, z * 1.10); J_.cono(m(a), m(a + v3(-.016, -.058, .002)), .0100, C['una'], f'dedos_{l}_2', 4, curva=m((.010, 0, 0)), parte=3 if s > 0 else 5, nombre='una', mat=(.28, 0, 0, 0))
        a = J['mun'] + v3(-.016, -.140, .066); J_.cono(m(a), m(a + v3(-.018, -.044, .004)), .0095, C['una'], f'hand_{l}', 4, curva=m((.008, 0, .004)), parte=3 if s > 0 else 5, nombre='una', mat=(.28, 0, 0, 0)); d = J['dtr']
        for x, z in ((-.034, .052), (-.012, .086), (.013, .086), (.035, .052)): a = v3(d[0] + x * 1.04, .020, d[2] + z + .026); J_.cono(m(a), m(a + v3(0, -.016, .040)), .0100, C['una'], f'ball_{l}', 3, curva=m((0, .006, 0)), parte=7 if s > 0 else 9, nombre='una', mat=(.28, 0, 0, 0))

# ------------------------------------------------------------------ el collar de placas
def escurre(campo, phi, n=14, paso=.0180, y0=1.572, sale=.010):
    """Una línea que baja del cuello pegada al cuerpo, hacia `phi` (0 adelante, 90 a su izquierda)."""
    a = v3(math.sin(phi), 0, math.cos(phi)); c = v3(0, y0, .008); p = c + a * (cb.rayos(campo, c, a, .14, 57)[0] + sale); L = [p]; e = .004; g = lambda X: uni(np.array([campo(np.array([X + u * e]))[0] - campo(np.array([X - u * e]))[0] for u in np.eye(3)]))
    for _ in range(n - 1):
        N = g(p); d = a * .75 - UP; d = uni(d - N * (d @ N)); p = p + d * paso
        for _ in range(3): p = p - g(p) * (campo(np.array([p]))[0] - sale)
        L.append(p)
    return np.array(L)
def collar(J_, campo, cu):
    E = J_.E; n = 34; R = np.array([escurre(campo, PI2 * i / n) for i in range(n)]); fila = lambda i, s: (lambda k, f: R[i % n, k] * (1 - f) + R[i % n, min(k + 1, 13)] * f)(int(min(s, 12.99)), min(s, 12.99) % 1); pesa = lambda V: cb.pesos_de(V, cu.V, cu.H, cu.W)
    def af(i, s): N = np.cross(fila(i + 1, s) - fila(i - 1, s), fila(i, s + .6) - fila(i, max(0, s - .6))); N = uni(N); return N if N @ (fila(i, s) - v3(0, 1.40, -.01)) > 0 else -N
    def banda(ix, s0, s1, gr_, col, cierra):      # el aro de cuentas que carga las placas
        P = np.array([[fila(i, s) + af(i, s) * a for i in ix] for s, a in ((s0, .004), ((s0 + s1) / 2, .012), (s1, .004))]); K = np.array([[C['lapis'] if (i % 3 == 0 and col) else C['oro'] * (.78 + .3 * (i % 2)) for i in ix]] * 3); V, N, T, c = cb.losa(P, K, .008, cierra); J_.pone(V, N, T, c, (.32, .42, 0, .05), None, 0, gr_, T2=cb.colapsa(V, N, T, len(T) // 2), nombre='aro', HW=pesa(V))
    def placa(i, s0, s1, gr_, tuer=0.0, sale=.006):
        a0, a1, b0, b1 = fila(i, s0), fila(i + 1, s0), fila(i, s1), fila(i + 1, s1); me = lambda u, v: (a0 * (1 - u) + a1 * u) * (1 - v) + (b0 * (1 - u) + b1 * u) * v; no = uni(af(i, (s0 + s1) / 2) + af(i + 1, (s0 + s1) / 2)); X = np.array([me(.08, 0), me(.92, 0), me(.98, .62), me(.5, 1.05), me(.02, .62)]); ce = me(.5, .42) + no * (sale + .007); X = X + no * sale
        if tuer: X = ce + (X - ce) @ al.en_eje(no, tuer).T; X[2:5] += no * abs(tuer) * .02
        Vv = np.concatenate([X, [ce], X - no * .008]); T = [(j, (j + 1) % 5, 5) for j in range(5)] + [t for j in range(5) for t in ((j, 6 + j, 6 + (j + 1) % 5), (j, 6 + (j + 1) % 5, (j + 1) % 5))]; T = np.array(T, np.int32); T = T if (np.cross(Vv[T[0, 1]] - Vv[T[0, 0]], Vv[T[0, 2]] - Vv[T[0, 0]]) @ no) > 0 else T[:, ::-1].copy(); lap = (i % 3 == 1); c = np.concatenate([tono(5, C['oro'] * (.86 + .18 * ((i * 7) % 3) / 2)), [C['lapis'] if lap else C['oro'] * 1.18], tono(5, C['oro2'] * .7)]); N = np.concatenate([uni(tono(5, no) + (X - ce) * 9), [no], uni((X - ce))]); m = np.tile([.28, .42, 0, .06], (11, 1)); m[5] = [.30, .2, 0, 0] if lap else m[5]
        J_.pone(Vv, N, T, c, m, None, 0, gr_, T2=T[:5], nombre='placa', HW=pesa(Vv))
    ph = lambda i: (360 * i / n + 180) % 360 - 180      # grados: + a su izquierda
    falta = [i for i in range(n) if 14 < ph(i) < 104]; hay = [i for i in range(n) if i not in falta]; orden = sorted(hay, key=lambda i: (i - max(falta)) % n); banda(orden, 0, 3.4, 1, True, False); banda(list(range(n)), 0, 3.6, 4, True, True)
    for i in orden[:-1]:
        if (i * 13) % 9 == 4: continue      # (las que ya se perdieron)
        placa(i, 3.7, 10.8 - 1.4 * abs(math.sin(math.radians(ph(i)))), 1, tuer=.0 if i not in (orden[0], orden[-2]) else .5)
    for i in range(n): placa(i, 3.8, 12.0 - 1.8 * abs(math.sin(math.radians(ph(i)))), 4)
    # el pedazo que se le suelta: tres placas en una hebra, del borde roto
    for j in range(3): a, b_ = E.pos(f'cuelga_oro_{j + 1}'), E.fin[E[f'cuelga_oro_{j + 1}']]; f = uni(b_ - a); la = uni(np.cross(f, v3(.5, 0, 1))); no = np.cross(la, f); no = no if no @ v3(.4, 0, 1) > 0 else -no; w = .030 - .003 * j; X = np.array([a + la * w * .8, a - la * w * .8, a + f * .050 - la * w, a + f * .078, a + f * .050 + la * w]); ce = a + f * .036 + no * .012; Vv = np.concatenate([X, [ce], X - no * .010]); T = np.array([(k, (k + 1) % 5, 5) for k in range(5)] + [t for k in range(5) for t in ((k, 6 + k, 6 + (k + 1) % 5), (k, 6 + (k + 1) % 5, (k + 1) % 5))] + [(6, 8, 7), (6, 9, 8), (6, 10, 9)], np.int32); T = T if (np.cross(Vv[T[0, 1]] - Vv[T[0, 0]], Vv[T[0, 2]] - Vv[T[0, 0]]) @ no) > 0 else T[:, ::-1].copy(); J_.pone(Vv, cb.normales_malla(Vv, T), T, np.concatenate([tono(5, C['oro']), [C['oro'] * 1.2 if j != 1 else C['lapis']], tono(5, C['oro2'])]), (.28, .42, 0, .06), f'cuelga_oro_{j + 1}', 0, 1, nombre='colgante')

# ------------------------------------------------------------------ el cetro: dos manos de bronce que tapan una brasa
def cetro(J_):
    Z = lambda z: CETRO + v3(0, 0, z); V, N, T, T2, ix, an = al.manga([Z(z) for z in (-.31, -.29, -.24, -.23, -.02, .06, .40, .42, .66)], [.006, .020, .018, .012, .0125, .0125, .012, .0125, .012], 7, (1, 0, 0), [0, 1, 3, 8], 2); J_.pone(V, N, T, capa(tono(len(V), C['palo']), C['bronce'], np.isin(ix, (0, 1, 2)) * 1.0), (.5, .3, 0, 0), 'arma', 11, 2, T2, 'palo')
    for z, r in ((.115, .0185), (.40, .0175), (.655, .0220), (.685, .0265)): V, N, T = cb.anillo(Z(z), (0, 0, 1), r * .86, r * .86, .020, r * .30, 7); J_.pone(V, N, T, C['bronce'] * 1.1, (.34, .85, 0, 0), 'arma', 11, 2, T[::1] if z > .6 else T[:0], 'virola')
    for s in (1, -1):
        for j, (ab, la, r) in enumerate(((-62, .92, .0095), (-22, 1.06, .0105), (18, 1.08, .0105), (56, .98, .0098))):      # los cuatro dedos de cada mano, que se juntan arriba
            w = gr(ab) + (0 if s > 0 else math.pi); d = v3(math.cos(w), math.sin(w), 0); P = [Z(.690) + d * .018, Z(.735) + d * .062, Z(.790) + d * .072, Z(.845 + .01 * la) + d * .054, Z(.880 * 1.0 + .012 * la) + d * .020]; V, N, T, u, an = cb.cordon(cb.curva(P, 6), (r * 1.25, r * 1.2, r, r * .9, r * .55), 5, punta=True); J_.pone(V, N, T, capa(tono(len(V), C['bronce']), C['oro'], .6 * sua(.2, .9, u)), (.36, .85, 0, 0), 'arma', 11, 2, cb.colapsa(V, N, T, 14), 'mano_bronce')
        w = gr(100) if s > 0 else gr(-80); d = v3(math.cos(w), math.sin(w), 0); P = [Z(.688) + d * .018, Z(.722) + d * .056, Z(.772) + d * .066, Z(.812) + d * .050]; V, N, T, u, an = cb.cordon(cb.curva(P, 5), (.012, .012, .010, .007), 5, punta=True); J_.pone(V, N, T, C['bronce'], (.36, .85, 0, 0), 'arma', 11, 2, cb.colapsa(V, N, T, 12), 'mano_bronce')
    V, N, T = cb.esfera(6, 9); X = V * (1 + .16 * ru(V, 2.3, 2, 9))[:, None]; J_.pone(COAL + X * .050, N, T, capa(tono(len(V), C['brasa']), hexa('#e9ffd0'), sua(.2, .9, ru(V, 3, 2, 4) + .5)), al.brillo(np.full(len(V), .72), .5, .4), 'luz_cetro', 11, 2, nombre='luz')

# ------------------------------------------------------------------ las telas
def telas(J_, campo, cu):
    E = J_.E
    def pinta_v(cl, su, s=1): return lambda u, v, V: capa(capa(tono(len(V), cl) * (1 + .20 * ru(V, 22, 2, s))[:, None], su, sua(.15, 1.0, v + .4 * ru(V, 9, 2, s + 3))), C['nudo'], .55 * sua(.12, .0, np.minimum(u, 1 - u)) + .4 * sua(.8, 1, v))
    def cuelga(n, ancho, lado, filas, cols, punta, dado, cl=C['venda'], su=C['venda2'], grupo=0, ondea=.010, largo=None, nombre='tela', roto=.26, desde=-.08):
        pa, a, cae, la, k = COLGAR[n]; red, w = sb.tira_red(a, cae, (largo or la), ancho, lado, filas, cols, punta, ondea, roto, dado, desde); J_.L.append(sb.colgajo(E, red, w, pa, [f'{n}_{i + 1}' for i in range(k)], pinta_v(cl, su, dado), 10, grupo, nombre=nombre))
    cuelga('tela_f', .125, (1, 0, 0), 9, 5, .74, 3, ondea=.014, roto=.34); cuelga('tela_t', .110, (1, 0, 0), 7, 4, .7, 5); cuelga('tela_l', .070, (0, 0, 1), 6, 3, .6, 7); cuelga('tela_bl', .052, (0, 0, 1), 6, 3, .55, 9); cuelga('tela_br', .056, (0, 0, 1), 7, 3, .5, 11); cuelga('tela_nuca', .075, (1, 0, .2), 6, 3, .6, 13, grupo=3)
    # la soga de la cintura con su nudo
    Q = []; n = 20
    for i in range(n): a = PI2 * i / n; c = v3(0, 1.045 + .012 * math.sin(a * 2 + 1), -.052); d = v3(math.sin(a), 0, math.cos(a)); Q.append(c + d * (cb.rayos(campo, c, d, .17)[0] + .014))
    Q = np.array(Q + Q[:1]); V, N, T, u, an = cb.cordon(Q, .0125, 5); J_.pone(V, N, T, capa(tono(len(V), C['nudo'] * 1.5), C['venda2'], .5 + .5 * np.sin(u * 180 + an * 2)), (.9, 0, .1, 0), None, 10, 0, cb.colapsa(V, N, T, 70), 'soga', HW=cb.pesos_de(V, cu.V, cu.H, cu.W)); V, N, T = cb.esfera(4, 6); J_.pone(Q[1] + V * [.024, .020, .018], N, T, C['nudo'] * 1.4, (.9, 0, .1, 0), 'pelvis', 10, 0, nombre='nudo')
    # el manto del guardián mayor: de hombro a hombro, abierto adelante
    filas = 10; cols = 13; red = []; pa, a, cae, la, k = COLGAR['tela_capa']
    for j, w in enumerate(np.linspace(-.06, 1, filas)):
        fila = []
        for i in range(cols): u = i / (cols - 1) * 2 - 1; an = u * mez(1.62, 1.12, max(0, w)); r = mez(.215, .235, max(0, w)) + .032 * math.cos(u * 14.5) * sua(0, .5, w); y = 1.555 - .055 * abs(u) ** 2 - la * w * (1 - .05 * ((i * 5) % 3) * (j == filas - 1)); fila.append(v3(math.sin(an) * r * (1.0 if w > .05 else .96), y, -.030 - math.cos(an) * r * .84 - .10 * max(0, w)))
        red.append(fila)
    red = np.array(red)
    for j in range(3):      # (nada adentro de los hombros)
        for i in range(cols):
            for _ in range(8): dd = campo(red[j, i][None])[0]; red[j, i] += uni(red[j, i] - v3(0, 1.45, -.03)) * max(0, .020 - dd)
    w = np.linspace(-.06, 1, filas); J_.L.append(sb.colgajo(E, red, w, pa, [f'tela_capa_{i + 1}' for i in range(k)], lambda u, v, V: capa(capa(tono(len(V), C['manto']) * (1 + .42 * np.cos((u * 2 - 1) * 14.5) * sua(.0, .4, v))[:, None], C['manto2'], sua(.5, 1, v + .3 * ru(V, 9, 2, 5))), C['oro'] * .8, .9 * sua(.035, .02, np.abs(v - .90)) + .9 * sua(.05, .03, np.minimum(u, 1 - u))), 10, 4, (.85, 0, .30, 0), nombre='manto'))
def hombros(J_):
    """Lo que le ensancha la espalda al mayor: tres láminas por hombro, como un ala de halcón cerrada, que se abren hacia afuera."""
    E = J_.E
    for l, sg in (('l', 1), ('r', -1)):
        a = E.pos(f'upperarm_{l}') * [sg, 1, 1]
        for j, (r, f0, f1, an, gu) in enumerate(((.112, -46, 50, .150, .052), (.120, 8, 88, .138, .058), (.116, 52, 124, .118, .050))):
            nu, nv = 9, 5; P, K = [], []
            for v in np.linspace(0, 1, nv):
                f_, c_ = [], []
                for u in np.linspace(-1, 1, nu):
                    pico = (1 - abs(u)) ** .7; f = gr(f0 + (f1 - f0) * v * (.66 + .34 * pico)); R = r + gu * v ** 1.6 * (.6 + .7 * pico); f_.append(a + v3(math.sin(f) * R, math.cos(f) * R * .92, u * an * (1 - .24 * v) - .012)); bo = max(v, abs(u) ** 3); c_.append(capa(capa((C['lapis'] if j != 1 else C['ocre'])[None], C['oro'], sua(.62, .74, bo)), C['oro2'], .5 * sua(.12, .0, v))[0])
                P.append(f_); K.append(c_)
            V, N, T, c = cb.losa(np.array(P), np.array(K), .010, hacia=(1, .5, 0)); w = np.tile([.62, .38, 0, 0], (len(V), 1)); H = np.tile([E[f'clavicle_{l}'], E[f'upperarm_{l}'], 0, 0], (len(V), 1)); T2 = cb.colapsa(V, N, T, 24); m = np.tile([.30, .40, 0, .05], (len(V), 1)); m[:, 3] = np.where(c[:, 2] > c[:, 0], .02, .05)
            if sg < 0: V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
            J_.pone(V, N, T, c, m, None, 2 if sg > 0 else 4, 4, T2, 'hombrera', HW=(H, w))
def vendada(J_, campo):
    """El viejo: tres vueltas de venda le tapan un ojo y la frente."""
    for ce, ej, an_ in ((cab((0, .034, .050)), v3(0, 1, -.34), .040), (cab((0, .020, .040)), v3(.36, 1, -.10), .036), (cab((0, .004, .055)), v3(-.10, .45, 1), .034)):
        n = 18; F = cb.eje(uni(ej), (0, 0, 1)); A = np.linspace(0, PI2, n + 1)[:-1]; D = np.cos(A)[:, None] * F[0] + np.sin(A)[:, None] * F[1]; P = []
        for s in (-.5, 0, .5): c = ce + F[2] * s * an_; r = cb.rayos(campo, np.tile(c, (n, 1)), D, .13); P.append(c + D * (r + .010 + .004 * (s == 0))[:, None])
        V, N, T, K = cb.losa(np.array(P), np.tile(C['venda'], (3, n, 1)) * np.array([.72, 1.04, .80])[:, None, None], .006, True); J_.pone(V, N, T, np.clip(K * (1 + .3 * ru(V, 18, 2, 7))[:, None], 0, 1), (.9, 0, .15, 0), 'Head', 1, 3, cb.colapsa(V, N, T, 60), 'venda')

# ------------------------------------------------------------------ todo junto
QUITA = {1: (0, 1, .4), 2: (.4, -1, 0), 3: (.1, -1, 0), 4: (-.4, -1, 0), 5: (-.1, -1, 0), 6: (.2, -1, .3), 7: (0, -1, -.6), 8: (-.2, -1, .3), 9: (0, -1, -.6)}
VARIANTES = {'guardian': [1, 2], 'vendado': [2, 3], 'mayor': [2, 4]}
def malla(h=.0048, puntos=3500):
    E = esqueleto(); J_ = sb.Junta(E); b = barro(*CUERPO); campo = b.d; quien = [n for n in E.n if not n.startswith(('quijada', 'oreja', 'tela', 'cuelga', 'arma', 'luz'))]
    def fino(V): hc = a_cab(V); m = J['mun']; return 1 + .95 * sua(-.03, .03, hc[:, 2]) * (V[:, 1] > 1.70) + .75 * sua(-.02, -.06, V[:, 1] - m[1]) * (np.abs(V[:, 0]) > .22) * (V[:, 1] > .5) + .45 * sua(.10, .05, V[:, 1]) + .55 * vendaje(V)[0]
    cu = J_.blando(b, puntos, pinta, h, fino, lambda X, F: cb.pesos_por_dentro(E, campo, X, F, quien, h=.0105, blando=.46, base=.005), parte=sb.parte_humana, nombre='cuerpo', sale=levanta); cb.separa_partes(cu)
    orejas(J_); boca(J_); unas(J_); collar(J_, campo, cu); cetro(J_); telas(J_, campo, cu); hombros(J_); vendada(J_, campo); sb.aire(J_, VARIANTES.values(), .012, .30); ta = [t for pa, ha in QUITA.items() for t in cb.tapa(cu, pa, ha)]; J_.L += ta; return E, J_.L
def aliviana(L):
    cu = next(p for p in L if p.nombre == 'cuerpo'); cb.liviana_soldada(cu, 1900)
    for p in L:
        if p.nombre == 'quijada': al.ligera(p, 70)
        if p.nombre == 'oreja': p.T2 = cb.colapsa(p.V, p.N, p.T, 56)
        if p.nombre == 'punta_oro': p.T2 = cb.colapsa(p.V, p.N, p.T, 16)
    return L

# ------------------------------------------------------------------ cómo se mueve
def bicho(E):
    su = [(f'oreja_{l}_1', f'o{l}_{e}', x) for l in 'lr' for e, x in (('p', 'x'), ('r', 'z'), ('y', 'y'))] + [(f'oreja_{l}_2', f'o{l}_q', 'x') for l in 'lr'] + [(f'cola_{i}', q, x) for i in range(1, 6) for q, x in ((f'c{i}_y', 'y'), (f'c{i}_p', 'x'))]
    return sb.Erguido(E, J['ptr'], sueltos=su, estira=[('luz_cetro', 'brasa')], plomada=[(f'{n}_1', k) for n, k in (('tela_f', .80), ('tela_t', .75), ('tela_l', .85), ('tela_bl', .85), ('tela_br', .85), ('tela_nuca', .7), ('cuelga_oro', .75), ('tela_capa', .62))])
def orejas_(p, a=0.0, l=0.0, r=0.0, abre=0.0, punta=0.0):
    """+ hacia adelante, - echadas atrás; l y r lo suyo de cada una; abre: a los lados."""
    for k, sg, x in (('l', 1, l), ('r', -1, r)): v = a + x; p.update({f'o{k}_p': v, f'o{k}_r': -sg * (abre + max(0, -v) * .25), f'o{k}_q': punta + min(0, v) * .25, f'o{k}_y': -sg * max(0, -v) * .5})
    return p
def cola_(p, f, alza=0.0, lado=0.0, k=1.0, vueltas=1):
    """La cola nunca está quieta: una onda que baja de la raíz a la punta."""
    for i in range(1, 6): w = PI2 * (f * vueltas - .11 * i); p[f'c{i}_y'] = k * (3 + 3.4 * i) * math.sin(w) + lado * (.6 + .2 * i); p[f'c{i}_p'] = alza * (1.0 - .10 * i) + k * 3 * math.sin(2 * w)
    return p
def brasa_(p, t, k=1.0): p['brasa_e'] = k * (1 + .07 * math.sin(t * 23) + .05 * math.sin(t * 37 + 1)); return p
CERRADA = -15
B0 = dict(x=0, y=-.055, z=0, guinada=0, cabeceo=13, alabeo=0, arco=15, lado=0, tuerce=0, cuello=30, cuello_y=0, cuello_r=0, cabeza_p=6, cabeza_y=0, cabeza_r=0, estable=.55, boca=CERRADA, tl_x=.035, tl_y=0, tl_z=.085, tr_x=-.050, tr_y=0, tr_z=-.115, tl_t=0, tr_t=0, tl_c=0, tr_c=0,
    al_a=8, al_d=17, al_w=0, al_t=8, al_b=36, al_tw=0, al_m=-6, al_n=0, al_f=26, al_h=0, al_k=0, ar_a=22, ar_d=20, ar_w=0, ar_t=6, ar_b=62, ar_tw=0, ar_m=0, ar_n=0, ar_f=84, ar_h=0, ar_k=0, ol_p=0, or_p=0, ol_r=0, or_r=0, ol_q=0, or_q=0, ol_y=0, or_y=0, brasa_e=1.0)
for _i in range(1, 6): B0.update({f'c{_i}_y': 0.0, f'c{_i}_p': 0.0})
def quieto(f):
    """Vela. No respira: escucha. La cabeza va de golpe a donde oyó algo, cada oreja por su lado, y la cola que no para."""
    q = PI2 * f; e = lambda *L: sum(v * (S(a, a + .025, f) - S(b, b + .04, f)) for a, b, v in L); p = dict(B0); m = e((.10, .30, 30), (.30, .52, -12), (.62, .88, -34)); p.update(y=-.055 + .006 * math.sin(2 * q), x=.010 * math.sin(q), arco=15 + 1.2 * math.sin(2 * q), cuello_y=.40 * m, cabeza_y=.60 * m, cabeza_r=e((.12, .27, 13), (.65, .80, -15)), cabeza_p=6 - .10 * abs(m), cuello=30 + e((.09, .30, 5), (.61, .88, 7)), tuerce=.16 * m, al_f=26 + 16 * max(0, math.sin(q * 3)) ** 3, al_b=36 + 3 * math.sin(q), ar_b=62 + 2 * math.sin(2 * q), ar_a=22 + 1.5 * math.sin(q), boca=CERRADA + e((.63, .86, 7)))
    return brasa_(cola_(orejas_(p, 2, e((.06, .28, 16), (.40, .46, -30), (.70, .74, -22)), e((.33, .39, -34), (.58, .86, 18), (.93, .97, -20)), 3), f, 6, 0, 1.0), f * 4.2)
def olfatea(t):
    """Se dobla entero, pasa el hocico por el piso de un lado al otro y se alza de golpe."""
    u = S(.10, .55, t) * (1 - S(2.20, 2.45, t)); z = math.sin((t - .5) * 3.6) * S(.45, .75, t) * (1 - S(2.0, 2.25, t)); sn = math.sin(t * 38) * u; al_ = S(2.25, 2.45, t) * (1 - S(2.75, 3.0, t)); p = dict(B0); p.update(y=-.055 - .30 * u, z=-.08 * u, cabeceo=13 + 34 * u - 8 * al_, arco=15 + 30 * u - 8 * al_, cuello=30 - 44 * u + 14 * al_, cabeza_p=6 + 14 * u - 10 * al_ + 1.6 * sn, cuello_y=30 * z, cabeza_y=16 * z, estable=.55 - .35 * u, tuerce=12 * z, lado=-5 * z, al_a=8 + 40 * u, al_b=36 - 14 * u, al_d=17 + 10 * u, ar_a=22 - 34 * u, ar_d=20 + 22 * u, ar_b=62 + 20 * u, boca=CERRADA + 4 * u + 12 * al_, tl_z=.085 + .06 * u, tl_x=.035 + .03 * u, tr_x=-.05 - .03 * u); return brasa_(cola_(orejas_(p, -14 * u + 22 * al_, 10 * z, -10 * z, 6 * u), t / 3, 6 + 26 * u, 0, 1.2, 2), t)
def anda(f):
    """Al acecho, en puntas: la cabeza clavada en lo que mira y los hombros que pasan por debajo."""
    p = dict(B0); [p.pop(k) for k in list(p) if k[:3] in ('tl_', 'tr_')]; p.update(x=.024 * o(f, .28), y=-.075 + .020 * o(f, .32, 2), cabeceo=17 + 2 * o(f, .10, 2), arco=17 - 2 * o(f, .12, 2), guinada=-8 * o(f, .02), tuerce=14 * o(f, .04), alabeo=3.5 * o(f, .28), lado=-4 * o(f, .28), cuello=33 + 2 * o(f, .1, 2), cabeza_p=5, cabeza_y=-1.5 * o(f, .02), estable=.72, al_a=2 - 17 * o(f, .06), al_b=30 - 9 * o(f, .12), al_d=16, ar_a=22 + 9 * o(f, .06), ar_b=62 + 5 * o(f, .10), ar_d=20, al_f=22); return brasa_(cola_(orejas_(p, 9 + 2 * o(f, .1, 2), 0, 0, 0), f, 10, 0, 1.0), f)
def corre(f):
    p = dict(B0); [p.pop(k) for k in list(p) if k[:3] in ('tl_', 'tr_')]; p.update(x=.018 * o(f, .20), y=-.115 + .040 * o(f, .42, 2), cabeceo=33 + 3 * o(f, .15, 2), arco=20 - 4 * o(f, .15, 2), guinada=-12 * o(f, .0), tuerce=22 * o(f, .02), alabeo=4 * o(f, .2), cuello=44 + 3 * o(f, .15, 2), cabeza_p=-2, estable=.74, boca=2 + 4 * o(f, .3, 2), al_a=-22 - 34 * o(f, .04), al_b=48 - 22 * o(f, .10), al_d=22, ar_a=-8 + 24 * o(f, .04), ar_b=58 + 12 * o(f, .12), ar_d=26, al_f=34); return brasa_(cola_(orejas_(p, -34 + 4 * o(f, .2, 2), 0, 0, 4), f, 34, 0, 1.0), f)
def cuatro(f):
    """Huye como lo que es: en cuatro patas, el lomo que se dobla y se estira, el cetro en el puño."""
    p = dict(B0); [p.pop(k) for k in list(p) if k[:3] in ('tl_', 'tr_')]; b = o(f, .62); p.update(x=0, y=-.470 + .050 * o(f, .30) + .015 * o(f, .8, 2), z=-.10, cabeceo=70 - 11 * o(f, .30), arco=18 + 22 * b, cuello=46 - 8 * b, cabeza_p=-6, estable=.70, boca=6 + 6 * o(f, .5), al_k=1, ar_k=1, al_f=8, ar_f=84, al_p=30, ar_p=26, al_ap=0, al_o=.30, ar_o=.42)
    for k, f0, sg in (('al', .0, 1), ('ar', .12, -1)): z, y, u = ma.pisada(f - f0, .32, 1.62 * .32, .16, .45, .42, .42); p[k + '_x'] = sg * .165; p[k + '_z'] = z + .40; p[k + '_y'] = y + .050; p[k + '_p'] = (30 if k == 'al' else 24) + (30 * math.sin(math.pi * u) if u >= 0 else 0)
    return brasa_(cola_(orejas_(p, -46 + 6 * o(f, .3)), f, 62 + 14 * o(f, .4), 0, .8), f)
LARGO = dict(caminar=1.24, correr=1.62, huir=1.62, retroceder=-.86)
MARCHAS = dict(caminar=ma.Marcha(1.0667, LARGO['caminar'], dict(tl=0, tr=.5), dict(t=.61), dict(t=.135), dict(t=.030), dict(t=.045), dict(t=(26, 40)), anda, dict(t=(24, 16))), correr=ma.Marcha(.6, LARGO['correr'], dict(tl=0, tr=.5), dict(t=.40), dict(t=.250), dict(t=.040), dict(t=.050), dict(t=(40, 52)), corre, dict(t=(30, 22))),
    huir=ma.Marcha(.4333, LARGO['huir'], dict(tl=.50, tr=.60), dict(t=.30), dict(t=.150), dict(t=.060), dict(t=.010), dict(t=(26, 30)), cuatro, dict(t=(28, 16))),
    retroceder=ma.Marcha(1.0, LARGO['retroceder'], dict(tl=0, tr=.5), dict(t=.62), dict(t=.110), dict(t=-.010), dict(t=.030), dict(t=(20, 30)), lambda f: dict(anda(f), cabeceo=9, cuello=26, boca=-2, al_a=26 + 6 * o(f, .1), al_d=30, al_b=52, ar_a=34, ar_b=70, guinada=6 * o(f, .02), tuerce=-8 * o(f, .04)), dict(t=(10, 10))))
def de_lado(sg):
    """Rodea a la presa sin quitarle el ojo: cruza las patas, bajo, con los brazos abiertos."""
    fa = {'tl': 0.0, 'tr': .5} if sg > 0 else {'tl': .5, 'tr': 0.0}
    def f_(f):
        p = dict(B0); p.update(y=-.130 + .018 * o(f, .30, 2), x=.016 * sg * o(f, .3, 2), cabeceo=20, arco=20, cuello=40, cabeza_p=4, estable=.75, alabeo=-3 * sg + 2.5 * o(f, .28), tuerce=-7 * sg + 4 * o(f, .1), guinada=6 * sg, boca=-1 + 3 * o(f, .4), al_a=30 + 6 * o(f, .1), al_d=44, al_b=50, al_f=14, ar_a=26 - 6 * o(f, .1), ar_d=46, ar_b=72)
        for k, f0 in fa.items(): z, y, u = ma.pisada(f - f0, .60, .92 * .60, .10, .45, .42, .42); p[k + '_x'] = sg * z + (.050 if k == 'tl' else -.050); p[k + '_y'] = y; p[k + '_z'] = .115 if k == 'tl' else -.125; b = math.sin(math.pi * u) if u >= 0 else 0; p[k + '_t'] = 22 * b; p[k + '_c'] = 18 * b; p[k + '_v'] = 1.0 if 0 <= u < .97 else 0.0
        return brasa_(cola_(orejas_(p, 14, 0, 0, 2), f, 14, -16 * sg, 1.0), f)
    return f_, fa
def clips(B):
    L = []; q0 = dict(quieto(0)); PE = dict(arco=(4.2, .5), cabeza_p=(5.5, .5), ol_p=(4.5, .30), or_p=(4.2, .30), ol_q=(5.0, .25), or_q=(4.8, .25))
    def H(n, dur, f, bucle=False, fps=30, **k): L.append(al.hornear(B, n, dur, f, bucle, fps, **k))
    G = lambda dur, claves, pasos=(), extra=None, base=q0, cola=8.0, k=1.0: ma.Gesto(dur, claves, pasos, base, extra=lambda p, t: brasa_(cola_((extra(p, t) or p) if extra else p, t / 1.6, p.get('_cola', cola), p.get('_colal', 0), k), t, p.get('_br', 1.0)))
    ore = lambda a=0, l=0, r=0, abre=0, punta=0: {k: v for k, v in orejas_({}, a, l, r, abre, punta).items()}
    H('quieto', 4.2, quieto, True, 20); H('quieto_2', 3.0, olfatea, fps=24, ev=dict(huele=.8))
    # te oyó: las orejas primero, se agacha, y se estira entero mostrando los dientes
    ame = dict(y=-.095, z=.03, cabeceo=22, arco=10, cuello=48, cabeza_p=8, boca=17, estable=.7, al_a=34, al_d=48, al_b=58, al_f=6, ar_a=30, ar_d=42, ar_b=84, tuerce=0, **ore(26, 0, 0, 4))
    H('alerta', 1.0, G(1.0, [(0, q0), (.06, dict(ore(30, 0, 0, 0), cuello_y=0, cabeza_y=0, cabeza_r=0)), (.20, dict(y=-.190, z=-.05, cabeceo=30, arco=26, cuello=26, boca=CERRADA)), (.40, dict(ame, y=-.015, cuello=56)), (.52, ame), (.70, dict(cabeza_r=-9, boca=22)), (.82, dict(cabeza_r=6, boca=14)), (1.0, dict(ame, cabeza_r=0))], [('tl', .18, .36, .055, .170, .07)], cola=22), peso=PE, ev=dict(gruñe=.42))
    # el aullido: junta aire abajo y lo suelta con la cabeza al cielo, el cetro en alto y los brazos abiertos
    def tiembla(p, t): w = S(.62, .74, t) * (1 - S(1.75, 1.95, t)); p['cabeza_r'] = p.get('cabeza_r', 0) + 2.2 * w * math.sin(t * 44); p['boca'] = p.get('boca', 0) + 2.5 * w * math.sin(t * 27); p['_br'] = 1 + .55 * w; p['_cola'] = 8 + 30 * w
    au = dict(y=.015, z=-.02, cabeceo=-4, arco=-20, cuello=52, cabeza_p=-58, boca=24, estable=.25, al_a=30, al_d=72, al_b=34, al_f=-4, al_m=-22, ar_a=104, ar_d=44, ar_b=36, ar_m=-42, cuello_y=0, cabeza_y=0, **ore(-52, 0, 0, 0))
    H('llamar', 2.3, G(2.3, [(0, q0), (.30, dict(y=-.200, cabeceo=30, arco=36, cuello=4, cabeza_p=26, boca=CERRADA, estable=.3, al_a=26, al_b=70, al_f=60, ar_a=18, ar_b=78, cuello_y=0, cabeza_y=0, cabeza_r=0, **ore(-10))), (.46, dict(y=-.215, arco=38)), (.70, au), (1.20, dict(au, cabeza_p=-64, arco=-23, boca=27)), (1.70, au), (1.92, dict(boca=6, cabeza_p=-30, arco=-6)), (2.3, q0)], extra=tiembla), peso=PE, ev=dict(aulla=.62), fps=24)
    M = MARCHAS
    for n, fps in (('caminar', 30), ('correr', 30), ('huir', 30), ('retroceder', 24)): d = M[n].dur; H(n, d, M[n], True, fps, zancada=abs(LARGO[n]), ev={'pie_l': M[n].fases['tl'] * d, 'pie_r': M[n].fases['tr'] * d})
    for n, sg in (('rodear_l', 1), ('rodear_r', -1)): f_, fa = de_lado(sg); H(n, .8667, f_, True, 30, zancada=.92, ev={'pie_l': fa['tl'] * .8667, 'pie_r': fa['tr'] * .8667})
    # el mazazo: el cetro por detrás de la oreja y abajo con todo el lomo
    H('atacar_1', .90, G(.90, [(0, q0), (.14, dict(y=-.110, z=-.04, tuerce=-14, arco=20, ar_a=60, ar_b=104, ar_d=34, boca=-4, **ore(-20))), (.32, dict(y=-.030, z=-.07, cabeceo=2, arco=-15, tuerce=-30, cuello=40, cabeza_p=4, ar_a=164, ar_b=66, ar_d=26, ar_m=16, al_a=52, al_d=30, al_b=40, al_f=8, boca=8)), (.37, dict(ar_a=168, arco=-17)), (.45, dict(y=-.215, z=.17, cabeceo=34, arco=36, tuerce=22, cuello=22, cabeza_p=-4, ar_a=66, ar_b=16, ar_d=10, ar_m=-20, al_a=-24, al_d=36, al_b=52, boca=22, **ore(-46))), (.54, dict(y=-.225, z=.17, ar_a=60, ar_b=20, arco=37)), (.66, dict(y=-.17, z=.11, arco=30, boca=6)), (.90, q0)], [('tl', .22, .40, .040, .330, .10), ('tr', .30, .46, -.050, -.050, .05), ('tr', .60, .74, -.050, -.115, .04), ('tl', .66, .84, .035, .085, .07)]), peso=PE, ev=dict(golpe=.44))
    # el zarpazo con la libre, y la dentellada detrás
    H('atacar_2', .85, G(.85, [(0, q0), (.12, dict(y=-.130, z=-.05, arco=22)), (.27, dict(y=-.120, z=-.06, tuerce=34, cabeceo=16, arco=8, al_a=62, al_d=88, al_w=34, al_b=64, al_f=2, al_m=-26, ar_a=-6, ar_b=70, cuello=36, cabeza_p=0, boca=4, **ore(-24))), (.31, dict(tuerce=37)), (.39, dict(y=-.170, z=.18, tuerce=-30, cabeceo=30, arco=24, al_a=78, al_d=22, al_w=-48, al_b=22, al_f=22, al_m=10, boca=24, cuello=44, cabeza_p=-10, **ore(-40))), (.47, dict(z=.26, tuerce=-20, al_a=40, al_w=-66, al_b=58, cuello=30, cabeza_p=10, boca=26)), (.52, dict(boca=CERRADA, cabeza_p=16, z=.27)), (.60, dict(cabeza_r=16, cabeza_y=-10, z=.20)), (.85, q0)], [('tr', .22, .38, -.040, .230, .11), ('tl', .32, .46, .05, .130, .05), ('tr', .60, .78, -.050, -.115, .07), ('tl', .66, .80, .035, .085, .03)]), peso=PE, ev=dict(golpe=.39, muerde=.52))
    # tira la peste: el cetro barre de atrás hacia arriba, la brasa crece y sale por delante
    def crece(p, t): p['_br'] = 1 + .75 * S(.10, .42, t) * (1 - S(.47, .56, t)) - .45 * S(.47, .52, t) * (1 - S(.60, .95, t))
    H('lanzar', 1.0, G(1.0, [(0, q0), (.18, dict(y=-.140, tuerce=-26, arco=24, cabeceo=18, ar_a=-34, ar_d=40, ar_b=46, ar_m=0, al_a=44, al_d=26, al_b=34, al_f=4, cuello=40, boca=0, cuello_y=0, cabeza_y=0, cabeza_r=0, **ore(18))), (.36, dict(y=-.030, tuerce=-18, arco=-6, cabeceo=6, ar_a=150, ar_d=34, ar_b=34, al_a=66, al_b=22, z=-.05)), (.41, dict(ar_a=152)), (.49, dict(y=-.120, z=.12, tuerce=24, arco=26, cabeceo=22, ar_a=86, ar_d=8, ar_b=6, ar_m=-52, al_a=-16, al_d=38, al_b=40, cuello=46, cabeza_p=0, boca=22, **ore(-34))), (.62, dict(z=.13, ar_a=80, ar_b=8, boca=16)), (.76, dict(boca=-2)), (1.0, q0)], [('tl', .30, .47, .045, .240, .09), ('tl', .70, .90, .035, .085, .06)], crece), peso=PE, ev=dict(suelta=.48))
    # levanta a los muertos: clava el cetro en el piso, escarba con la otra mano y se alza tirando de ellos
    def llama_(p, t): p['_br'] = 1 + .5 * S(.42, .50, t) * (1 - S(.62, .9, t)) + .7 * S(.85, 1.2, t) * (1 - S(1.45, 1.8, t)); w = S(.52, .60, t) * (1 - S(.95, 1.1, t)); p['al_f'] = p.get('al_f', 0) + 34 * w * math.sin(t * 26); p['cabeza_r'] = p.get('cabeza_r', 0) + 5 * w * math.sin(t * 19)
    baja = dict(y=-.500, z=.05, cabeceo=36, arco=36, cuello=14, cabeza_p=18, estable=.4, boca=2, ar_a=62, ar_d=14, ar_b=44, ar_m=-8, al_a=64, al_d=22, al_b=12, al_f=30, cuello_y=0, cabeza_y=0, cabeza_r=0, **ore(-30)); alto_ = dict(y=.030, z=-.02, cabeceo=-2, arco=-22, cuello=46, cabeza_p=-24, estable=.3, boca=26, ar_a=150, ar_d=38, ar_b=24, ar_m=0, al_a=138, al_d=50, al_b=30, al_f=52, al_m=20, **ore(-44))
    H('invocar', 1.9, G(1.9, [(0, q0), (.24, dict(y=-.02, arco=-10, ar_a=112, ar_b=70, al_a=70, al_b=70, cuello=44, cabeza_p=-6, boca=6)), (.46, baja), (.95, dict(baja, y=-.480, al_f=44)), (1.22, alto_), (1.52, dict(alto_, arco=-26, boca=20)), (1.9, q0)], [('tl', .26, .44, .07, .250, .08), ('tr', .28, .44, -.07, -.170, .03), ('tl', 1.55, 1.75, .035, .085, .05), ('tr', 1.62, 1.80, -.050, -.115, .03)], llama_), peso=PE, ev=dict(suelta=.46, alza=1.05), fps=24)
    # reza: una rodilla en tierra, el cetro parado delante y la otra mano tapándole la cara (el gesto de Sahrim)
    def reza(f): q = PI2 * f; p = dict(B0); p.update(y=-.565 + .008 * math.sin(q), z=-.02, cabeceo=20, arco=30 + 1.5 * math.sin(q), cuello=2 + 3 * math.sin(q), cabeza_p=30 + 3 * math.sin(2 * q), estable=.35, tl_z=.30, tl_x=.04, tr_z=-.20, tr_x=-.03, ar_a=52, ar_d=16, ar_b=46, ar_m=-4, al_a=74 + 2 * math.sin(q), al_d=4, al_w=-30, al_b=112, al_tw=-60, al_m=16, al_f=10 + 4 * math.sin(2 * q)); return brasa_(cola_(orejas_(p, -28 + 3 * math.sin(q), 0, 0, 10), f, 26, 0, .5), f * 4)
    H('rezar', 4.0, reza, True, 15)
    H('rezar_sale', .7, G(.7, [(0, reza(0)), (.10, dict(ore(26), cabeza_p=2, cuello=26)), (.40, dict(y=-.18, cabeceo=22, arco=14, al_a=30, al_b=60, al_w=0, al_tw=0)), (.7, dict(q0))], [('tl', .28, .48, .035, .085, .05), ('tr', .34, .54, -.050, -.115, .04)], base=reza(0)))
    # echado como los de las tapas de los sarcófagos: el guardián que no duerme
    def tapa_(f): q = PI2 * f; p = dict(B0); p.update(y=-.735 + .004 * math.sin(q), z=-.25, cabeceo=74, arco=2 + .8 * math.sin(q), cuello=64, cabeza_p=4, cabeza_y=0, estable=.80, boca=CERRADA, tl_x=.090, tr_x=-.080, tl_z=.200, tr_z=.200, tl_t=0, al_k=1, ar_k=1, al_x=.135, ar_x=-.150, al_y=.045, ar_y=.050, al_z=.70, ar_z=.60, al_p=6, ar_p=6, al_o=.5, ar_o=.5, al_f=6); return brasa_(cola_(orejas_(p, 6, 0, 14 * (S(.55, .57, f) - S(.62, .65, f)), 0), f, 44, 26, .35), f * 5)
    H('echado', 5.0, tapa_, True, 12)
    H('echado_sale', 1.0, G(1.0, [(0, tapa_(0)), (.10, dict(ore(28), boca=6)), (.34, dict(y=-.62, z=-.16, cabeceo=58, arco=20, al_k=1, ar_k=1)), (.56, dict(y=-.32, z=-.04, cabeceo=40, arco=30, al_k=0, ar_k=0, cuello=40)), (.78, dict(y=-.02, cabeceo=12, arco=8, boca=14)), (1.0, dict(q0))], [('tl', .40, .60, .035, .085, .05), ('tr', .46, .66, -.050, -.115, .05)], base=tapa_(0)), peso=dict(arco=(4.0, .5)))
    H('finta', .60, G(.60, [(0, q0), (.12, dict(y=-.150, z=-.04, arco=24)), (.24, dict(y=-.130, z=.16, cabeceo=30, cuello=46, boca=24, al_a=70, al_d=40, al_b=30, al_f=4, **ore(-36))), (.31, dict(boca=CERRADA, z=.14)), (.60, q0)], [('tl', .14, .26, .04, .210, .06), ('tl', .36, .52, .035, .085, .05)]), peso=PE)
    H('herido_f', .38, G(.38, [(0, q0), (.06, dict(z=-.10, y=-.03, cabeceo=-10, arco=-12, tuerce=-16, cuello=44, cabeza_p=-26, cabeza_y=18, boca=22, al_a=40, al_d=54, al_b=50, ar_d=44, **ore(-40))), (.16, dict(z=-.11, y=-.13, arco=20, cabeceo=16, cabeza_p=14, boca=6)), (.38, q0)], [('tr', .03, .16, -.055, -.230, .05), ('tr', .24, .37, -.050, -.115, .03)]), peso=dict(ol_p=(5, .3), or_p=(4.6, .3)))
    H('herido_b', .38, G(.38, [(0, q0), (.06, dict(z=.10, y=-.09, cabeceo=30, arco=-22, tuerce=14, cuello=58, cabeza_p=-30, cabeza_y=-16, boca=24, al_a=-30, al_d=50, ar_a=-14, ar_d=46, **ore(-30))), (.17, dict(z=.12, y=-.14, arco=30, cabeza_p=16, boca=4)), (.38, q0)], [('tl', .03, .16, .040, .210, .05), ('tl', .24, .37, .035, .085, .03)]), peso=dict(ol_p=(5, .3), or_p=(4.6, .3)))
    def aturdido(f): q = PI2 * f; p = dict(B0); p.update(x=.055 * math.sin(q), z=.03 * math.cos(q), y=-.170 + .012 * math.cos(2 * q), cabeceo=18 + 4 * math.cos(q), alabeo=-6 * math.sin(q + .4), arco=26 + 4 * math.cos(q - .5), lado=9 * math.sin(q - .5), cuello=6 + 9 * math.cos(q - .7), cuello_y=20 * math.sin(q - .6), cabeza_p=20 + 7 * math.cos(q - 1), cabeza_r=22 * math.sin(q - 1.1), estable=.3, boca=8 + 4 * math.sin(2 * q), al_a=16 + 9 * math.sin(q - 1), al_d=20, al_b=18, ar_a=4 + 8 * math.sin(q - .8), ar_d=26, ar_b=26, al_f=16); p['tl_x'], p['tr_x'] = .075, -.080; return brasa_(cola_(orejas_(p, -20, 16 * math.sin(q - 1.4), -14 * math.sin(q - 1.4), 24, -14), f, -6, 0, 1.2), f * 1.7, .8)
    H('aturdido', 1.7, aturdido, True, 20)
    # sale de la arena: primero las manos, después las orejas
    def hondo_(p, t): w = 1 - S(.62, .84, t); [p.update({k + '_s': w, k + '_a': 14, k + '_b': -30, k + '_gg': 34, k + '_dd': 0}) for k in ('tl', 'tr')]
    H('surgir', 1.35, G(1.35, [(0, dict(q0, y=-2.45, cabeceo=2, arco=4, al_a=172, ar_a=166, al_b=8, ar_b=12, al_d=8, ar_d=10, al_f=10, cuello=10, cabeza_p=-20, **ore(-30))), (.22, dict(y=-1.62, al_f=40)), (.40, dict(y=-1.42, cabeceo=8, arco=16, al_a=120, ar_a=128, al_b=70, ar_b=58, al_f=30)), (.62, dict(y=-.70, cabeceo=20, arco=22, al_a=64, ar_a=86, al_b=54, ar_b=60, al_d=44, ar_d=40, boca=18, cabeza_p=-10, cuello=30)), (.84, dict(y=.055, cabeceo=2, arco=-10, cuello=44, boca=26, al_a=50, al_d=60, al_b=30, ar_a=110, ar_b=50, **ore(-44))), (.98, dict(y=-.170, cabeceo=22, arco=26, cuello=26, boca=6)), (1.35, q0)], (), hondo_), peso=dict(ol_p=(4.5, .3), or_p=(4.2, .3)), ev=dict(asoma=.10, sale=.66))
    # las muertes (casi siempre cae el muñeco; estas son para las películas y los que se quedan)
    suelta = lambda a, b, g_, d, w=0: {f'{k}_{n}': v for k in ('tl', 'tr') for n, v in (('s', 1), ('a', a), ('b', b), ('gg', g_), ('dd', d), ('d', w))}; b1 = dict(q0, **{k: 0 for k in suelta(0, 0, 0, 0)})
    def piso_(p, t): p['_cola'] = 8 - 30 * S(.5, .9, t); p['_br'] = 1 - .97 * S(.35, .85, t)
    H('morir_1', 1.7, G(1.7, [(0, b1), (.08, dict(z=-.06, cabeceo=-8, arco=-20, cuello=50, cabeza_p=-40, boca=26, al_d=60, al_a=30, **ore(-40))), (.36, dict(y=-.500, z=.02, cabeceo=20, arco=30, cuello=6, cabeza_p=20, boca=10, al_a=20, al_d=24, al_b=20, ar_a=10, ar_b=30)), (.62, dict(y=-.700, z=.10, cabeceo=52, arco=26, alabeo=22, cuello=0, estable=.1)), (.82, dict(y=-.900, z=.16, x=.05, cabeceo=80, arco=8, alabeo=34, guinada=14, cuello=10, cabeza_p=0, cabeza_y=30, al_a=120, al_d=24, al_b=40, ar_a=58, ar_d=40, ar_b=50, boca=16, **suelta(-6, -22, 30, 8, 4))), (.92, dict(y=-.875, boca=8)), (1.02, dict(y=-.905)), (1.7, dict(b1, y=-.905, z=.16, x=.05, cabeceo=80, arco=6, alabeo=34, guinada=16, cuello=8, cabeza_p=0, cabeza_y=34, cabeza_r=10, estable=0, boca=4, al_a=122, al_d=26, al_b=44, al_f=40, ar_a=60, ar_d=42, ar_b=54, ar_f=60, **suelta(-6, -26, 34, 8, 5), **ore(-34)))], (), piso_, base=b1), fps=24, ev=dict(cae=.82))
    H('morir_2', 1.5, G(1.5, [(0, b1), (.07, dict(z=-.10, y=.02, cabeceo=-20, arco=-26, cuello=30, cabeza_p=-30, boca=28, al_a=60, al_d=70, ar_a=70, ar_d=60, **ore(-30))), (.30, dict(y=-.300, z=-.26, cabeceo=-46, arco=-8, cuello=40, estable=.2)), (.50, dict(y=-.880, z=-.46, cabeceo=-88, arco=12, cuello=20, cabeza_p=20, al_a=100, al_d=60, al_b=10, ar_a=110, ar_d=64, ar_b=16, **suelta(48, -50, 30, 0, 10))), (.60, dict(y=-.840, arco=18)), (.72, dict(y=-.885, arco=2)), (1.5, dict(b1, y=-.885, z=-.46, cabeceo=-90, arco=0, cuello=4, cabeza_p=-14, cabeza_y=-40, estable=0, boca=10, al_a=60, al_d=74, al_b=20, al_f=34, ar_a=70, ar_d=78, ar_b=30, ar_f=40, **suelta(20, -34, 30, 6, 14), **ore(-10, 0, 0, 20)))], (), piso_, base=b1), fps=24, ev=dict(cae=.52))
    return L

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ca = lambda n, r, p, w, f, **k: dict(huesos=[f'{n}_{i + 1}' for i in range(COLGAR[n][4])], rigidez=r, peso=p, viento=w, freno=f, **k)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=1.0, nota='El perro de tumba que quedó de sacerdote. De pie sobre patas de perro; cuando huye corre en cuatro. Mide 1,95 m y 2,20 con las orejas.', cortes=True, notaCortes='cortar 2, 4, 6 u 8 se lleva también 3, 5, 7 o 9', variantes=[dict(n='guardian', grupos=[1, 2], peso=5, nota='el collar partido'), dict(n='vendado', grupos=[2, 3], peso=3, talla=.96, nota='la frente vendada, sin collar'), dict(n='mayor', grupos=[2, 4], peso=0, talla=1.14, nota='el guardián mayor: collar entero, puntas de oro y manto de lapislázuli (campeones y únicos)')], eligeVariante='al azar por peso; el mayor solo si es campeón o único',
        cadenas=[dict(huesos=[f'cola_{i}' for i in range(1, 6)], rigidez=95, peso=.7, viento=.1, freno=.4), ca('tela_f', 24, .6, .8, .4), ca('tela_t', 24, .6, .8, .4), ca('tela_l', 22, .5, .9, .4), ca('tela_bl', 18, .4, 1.0, .35), ca('tela_br', 18, .4, 1.0, .35), ca('tela_nuca', 20, .4, .9, .4, grupo=[3]), ca('cuelga_oro', 30, 1.4, .1, .25, grupo=[1]), ca('tela_capa', 26, 1.0, .8, .4, grupo=[4])],
        luces=dict(luz_cetro=dict(color=[.55, 1.75, .34], alcance=6.5, grupo=2)), mira=dict(huesos=dict(spine_03=.12, neck_01=.20, neck_02=.24, Head=.40), giroMax=75, alzaMax=35),
        acciones=dict(quieto=ac('quieto', .22, nota='escucha: empezarlo en otro momento en cada uno'), espera=[ac('quieto_2', .25, cada=[7, 16], nota='huele el piso (evento huele)')], alerta=ac('alerta', .08, nota='evento gruñe'), llamar=ac('llamar', .15, nota='el aullido (evento aulla, 0,62 s)'), atacar=[ac('atacar_1', .07, nota='mazazo con el cetro'), ac('atacar_2', .07, nota='zarpazo y dentellada')], lanzar=ac('lanzar', .08, nota='evento suelta'), invocar=ac('invocar', .1, nota='clava el cetro y levanta a los muertos (suelta, alza)'), rezar=ac('rezar', .4, sale='rezar_sale'), rezar_sale=ac('rezar_sale', .05), dormir=ac('echado', .4, sale='echado_sale', nota='echado como los de las tapas de los sarcófagos'), echado_sale=ac('echado_sale', .05), surgir=ac('surgir', 0, nota='sale de la arena (asoma, sale)'), finta=ac('finta', .08), herido=dict(frente=ac('herido_f', .05), espalda=ac('herido_b', .05)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .06, queda=True), ac('morir_2', .06, queda=True)]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.8), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.8), dict(clip='huir', zancada=z('huir'), natural=v('huir'), nota='en cuatro patas'), dict(clip='rodear_l', zancada=z('rodear_l'), natural=v('rodear_l'), lado=1), dict(clip='rodear_r', zancada=z('rodear_r'), natural=v('rodear_r'), lado=-1), dict(clip='retroceder', zancada=z('retroceder'), natural=v('retroceder'))], mezclaMarchas=.16)
HUESOS = [n for n in 'pelvis spine_01 spine_02 spine_03 neck_01 neck_02 Head quijada'.split()] + [f'{n}_{l}' for l in 'lr' for n in 'clavicle upperarm lowerarm hand thigh calf foot ball'.split()] + ['cola_1', 'cola_5', 'arma', 'luz_cetro', 'tela_f_3', 'tela_capa_4']
CLIPS = ['quieto', 'quieto_2', 'alerta', 'llamar', 'caminar', 'correr', 'huir', 'retroceder', 'rodear_l', 'rodear_r', 'atacar_1', 'atacar_2', 'lanzar', 'invocar', 'rezar', 'echado', 'surgir', 'finta', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
def exportar(E, L): K = clips(bicho(E)); return sb.entrega(ID, ALTO, E, L, K, ficha(E, {k['n']: k for k in K}), HUESOS, CLIPS, alias=dict(aullar='llamar', dormir='echado', dormir_sale='echado_sale'), tope=1000)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cabeza', 'silueta', 'exportar') and 'misma' not in sys.argv: E, L = malla(); aliviana(L); sb.guarda_pasta(ruta, E, L)
    elif q != 'comprobar': E, L = sb.saca_pasta(ruta)
    if q in ('ver', 'cabeza', 'silueta'):
        P = cb.juntar(L); sb.cuenta(L, VARIANTES); print(len(E), 'huesos')
        I = [cb.foto(P, az, el, 300, (460, 720), (0, 1.08, 0), 2, 'desierto', grupos=VARIANTES[g]) for g, az, el in (('guardian', 35, 14), ('guardian', 90, 8), ('vendado', -35, 20), ('mayor', 180, 24))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/cha_ver.png')
        I = [cb.foto(P, az, el, 1050, (560, 560), (0, 1.86, .12), 2, 'desierto', piso=False, grupos=VARIANTES[g]) for g, az, el in (('guardian', 40, 12), ('guardian', 90, 6), ('vendado', 10, 22), ('mayor', 150, 26))]; cb.guardar(cb.pegar(I, 4), cb.TMP + '/cha_cabeza.png')
        cb.guardar(np.concatenate([sb.rumbos(P, VARIANTES[g], l) for g, l in (('guardian', 'desierto'), ('vendado', 'cueva'), ('mayor', 'desierto'))]), cb.TMP + '/cha_rumbos.png', 2)
    if q == 'clips':
        P = cb.juntar(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] != 'misma' else 40; el = float(sys.argv[4]) if len(sys.argv) > 4 else 20; print('  no llega', {k: round(v, 3) for k, v in B.lejos.items()}); sb.hundidos(E, P, {n: K[n] for n in cu}, [1, 2], -.03, ('surgir',)); sb.hojas(P, E, K, cu, cb.TMP + '/cha_clips.png', [1, 2], az, el, 100, (212, 236), (0, .98, .05), 9); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
