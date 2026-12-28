"""El ahogado del estanque: los que tiraron al agua del camposanto con algo pesado atado. Hinchado, gris azul, la piel floja que se le corre de las muñecas como un guante grande, algas y barro, y agua que le sale de la boca
sin parar (el hueso `boca` mira por donde sale). Cada uno arrastra lo que lo hundió: el hombre, una piedra de lápida con cadena al tobillo; la mujer, la rueda de molino al cuello; el de la red, la red con sus plomos.

    $PY ahogado.py carne | armar | exportar [clip,clip] | ver

Grupos: 1 el hombre (cabeza y camisa rota), 2 la mujer (cabeza, pelo y vestido), 3 la cadena con la piedra, 4 la rueda de molino, 5 la red, 6 las algas del hombre."""
import sys, math, numpy as np
import habitos as h_
from habitos import *
D = f'{C.TMP}/ahogado'; os.makedirs(D, exist_ok=True)
ESC, KC, KM = 1.0, 1.26, 1.86                                                                          # talla del cuerpo, de la cabeza y de las manos
SALE = os.environ.get('SALE') or f'{C.RAIZ}/acto1/cuerpos/ahogado.c3d'

# ---------------------------------------------------------------- el esqueleto y la postura: echado para atrás por la panza, la cabeza hundida y caída, los brazos separados porque no le caben, el pie del grillete atrás
PIE_L, PIE_R = (.190, -.150, 30), (-.165, .075, -14)                                                   # dónde queda cada tobillo (x, z y hacia dónde mira)
def esqueleto():
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.04, lowerarm_l=1.10, upperarm_r=1.04, lowerarm_r=1.12, thigh_l=.90, calf_l=.88, thigh_r=.90, calf_r=.88)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a)
    for b, x, z, y in (('pelvis', -5, 3, 6), ('spine_01', 1, -2, 0), ('spine_02', 5, -3, -2), ('spine_03', 12, -2, -3), ('neck_01', 27, 2, 0), ('Head', -35, 10, -4), ('clavicle_l', 5, -7, 0), ('clavicle_r', 5, 3, 4)): q = g(b, X_, x); q = g(b, Z_, z); q = g(b, Y_, y)
    A = lambda b, d, r=0: cu.apunta(e, q, b, u_(d), r); q = A('upperarm_l', (.50, -.85, .04)); q = A('lowerarm_l', (.16, -.90, .40), -10); q = A('hand_l', (.02, -.93, .36)); q = A('upperarm_r', (-.50, -.82, .20)); q = A('lowerarm_r', (-.06, -.66, .75), 12); q = A('hand_r', (.08, -.80, .60)); e.q = q; r = np.array([0, -.150, -.010])
    for s, (x, z, yaw), po in (('l', PIE_L, (.45, 0, 1)), ('r', PIE_R, (-.32, 0, 1))): q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), np.array([x, .104 * ESC, z]), po, raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; return e, base
def nueva(): return C.Carne(*esqueleto(), ESC)

# ---------------------------------------------------------------- la carne hinchada: todo redondo, pesado y caído
DEDOS_L = ((9, 16, 26, 16), (3, 18, 28, 18), (-4, 20, 30, 18), (-11, 24, 32, 20), (0, 0, 0)); DEDOS_R = ((13, 10, 24, 16), (4, 12, 26, 18), (-5, 14, 28, 18), (-14, 18, 30, 20), (0, 0, 0))
def tronco(c, r=0.0):
    """`r`: cuánto más grueso (la ropa mojada va pegada)."""
    w, e = c.w, c.e; o = lambda b, p, q, k=.05, s=1, **z: c.huevo(w(b, p, s), (np.array(q) + r) * e, c.giro_w(b, s), k=k, **z)
    o('pelvis', (0, .950, -.015), (.188, .125, .142)); o('spine_01', (0, 1.115, .036), (.208, .180, .186)); o('spine_01', (0, 1.015, .092), (.180, .108, .142), .045)                                         # la cadera, la panza y lo que le cuelga
    o('spine_03', (0, 1.340, -.018), (.198, .180, .140)); o('spine_03', (0, 1.455, -.085), (.172, .118, .102), .06); o('neck_01', (0, 1.560, -.040), (.098, .078, .086), .06)                                # el pecho, la joroba de agua y la nuca gorda
    for s in (1, -1): o('pelvis', (.090, .880, -.078), (.100, .108, .092), .04, s); o('spine_01', (.160, 1.070, -.015), (.068, .072, .096), .035, s); o('spine_03', (.090, 1.300, .098), (.088, .068, .052), .026, s); o('clavicle', (.164, 1.470, -.024), (.092, .078, .082), .055, s); c.cap(w('neck_01', (.030, 1.590, -.040), s), w('clavicle', (.160, 1.505, -.034), s), (.058 + r) * e, (.056 + r) * e, k=.06)
    if r <= 0: o('spine_01', (0, 1.052, .238), (.017, .023, .028), .014, op=QUITA, tag=9)               # el ombligo hundido
def brazos(c, r=0.0, hasta=1.0):
    m, e = c.m, c.e
    for s in (1, -1):
        U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.cap(m('upperarm', (0, .02, 0), s), m('upperarm', (0, 1, 0), s), (.072 + r) * e, (.060 + r) * e, k=.03); c.huevo(m('upperarm', (.008, .20, .002), s), (np.array([.078, .115, .078]) + r) * e, U, k=.03); c.huevo(m('upperarm', (-.014, .66, -.008), s), (np.array([.068, .095, .074]) + r) * e, U, k=.03)
        if hasta < 1: continue
        c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, .92, 0), s), .058 * e, .044 * e, k=.025); c.huevo(m('lowerarm', (.004, .36, .002), s), np.array([.074, .108, .069]) * e, A, k=.03)
def piernas(c, r=0.0, hasta=1.0):
    m, e = c.m, c.e
    for s in (1, -1):
        R, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.cap(m('thigh', (.008, .02, 0), s), m('thigh', (0, 1, 0), s), (.112 + r) * e, (.080 + r) * e, k=.04); c.huevo(m('thigh', (-.004, .34, .004), s), (np.array([.108, .150, .108]) + r) * e, R, k=.04)
        if hasta < 1: c.cap(m('calf', (0, 0, 0), s), m('calf', (0, hasta, 0), s), (.082 + r) * e, (.084 + r) * e, k=.03); continue
        c.huevo(m('calf', (0, .02, .010), s), np.array([.080, .074, .078]) * e, A, k=.03); c.cap(m('calf', (0, .05, 0), s), m('calf', (0, .97, -.004), s), .075 * e, .054 * e, k=.025); c.huevo(m('calf', (.002, .40, -.016), s), np.array([.080, .110, .078]) * e, A, k=.03); c.huevo(m('calf', (0, .92, -.004), s), np.array([.066, .046, .064]) * e, A, k=.02)
        C.pie_desnudo(c, s, 1.52)
def manos(c): C.mano(c, 1, DEDOS_L, KM, .2, una=.006, gordo=1.40); C.mano(c, -1, DEDOS_R, KM, .2, una=.006, gordo=1.40)
def cuerpo(c): tronco(c); brazos(c); piernas(c); manos(c)

# ---------------------------------------------------------------- la cabeza (medidas de persona): cachetes y papada de agua, los párpados como bolsas, los ojos blancos que no cierran y la boca redonda
BISAGRA = (0, -.022, .000); BOCA = (0, -.070, .088)
def cabeza(c, mujer=False):
    h, R, e, H, T = herr(c, KC); d = .95 if mujer else 1.0; g = lambda a: f.rot((0, 0, 1), math.radians(a))
    H((0, .026, -.014), (.0740 * d, .0860, .0940), k=.03); H((0, -.030, .008), (.0700 * d, .0740, .0740), k=.04); H((0, -.112, .032), (.0560 * d, .0400, .0540), k=.03); H((0, -.132, -.006), (.074 * d, .042, .068), k=.045)       # el cráneo, la cara, la quijada vencida y la papada
    for s in (1, -1):
        H((.0480 * d, -.0700, .0350), (.0320, .0480, .0370), s, k=.022); T(((.0050, .0190, .0820), (.0270, .0230, .0800), (.0560, .0040, .0560)), (.0070, .0095, .0070), s, k=.026)                            # el cachete colgando y la ceja de pena
        H((.0330 * d, -.0060, .0900), (.0225, .0205, .0215), s, g(-10 * s), k=.012, op=QUITA, tag=9); H((.0330 * d, -.0060, .0715), (.0165, .0165, .0165), s, k=.003, tag=3); T([(.0330 * d + .0215 * math.cos(x), -.0290 + .0085 * math.sin(x) - .0050 * math.cos(x), .0800 - .010 * abs(math.cos(x))) for x in np.linspace(.2, math.pi - .2, 6)], .0062, s, k=.010)      # la cuenca, el globo y la bolsa de abajo
        H((.0800 * d, -.0060, -.0120), (.0090, .0260, .0180), s, k=.010); H((.0875 * d, -.0040, -.0060), (.0055, .0150, .0095), s, k=.004, op=QUITA, tag=9); H((.0062, -.0290, .0930), (.0048, .0090, .0110), s, k=.004, op=QUITA, tag=4)
    if not mujer: H((-.0350, .0090, .0800), (.0270, .0165, .0190), G=g(14), k=.010); T(((-.052, .004, .066), (-.058, -.022, .054)), (.0085, .0050), k=.010)                                                       # la frente del hombre se le corrió y le tapa medio ojo
    T(((0, .0120, .0830), (0, -.0100, .0920)), (.0075, .0080), k=.014); a = np.linspace(0, VUELTA, 21); T([(.0265 * math.cos(x), -.0820 + .0395 * math.sin(x), .0810 - .0070 * abs(math.cos(x)) - .0100 * max(0, -math.sin(x))) for x in a], .0072, k=.010, tag=2)                    # la nariz comida y los labios estirados
    H((0, -.0820, .0760), (.0220, .0345, .0480), k=.005, op=QUITA, tag=4); H((.002, -.1050, .0600), (.0140, .0080, .0200), k=.004, capa=6, tag=7); c.junta(6, 0, k=.002)                                                    # lo negro y la lengua
    for i in range(6): x = (i - 2.5) * .0076; T(((x, -.0480, .0790 - 9 * x * x), (x, -.0590 + .0025 * (i % 2), .0775 - 9 * x * x)), (.0044, .0036), k=.0015, tag=6)
    c.cap(h((0, -.075, -.030)), c.w('neck_01', (0, 1.540, -.030)), .068 * e, .092 * c.e, k=.05); return h
def abre_boca(p): return sm(-.062, -.084, p[:, 1] + .06 * np.abs(p[:, 0])) * sm(-.030, .020, p[:, 2]) * sm(-.150, -.115, p[:, 1])

def cadera(c, r): w, e = c.w, c.e; c.huevo(w('pelvis', (0, .950, -.015)), (np.array([.188, .125, .142]) + r) * e, c.giro_w('pelvis'), k=.05); [c.huevo(w('pelvis', (.090, .880, -.078), s), (np.array([.100, .108, .092]) + r) * e, c.giro_w('pelvis'), k=.04) for s in (1, -1)]
def ropa(c): tronco(c, .013); brazos(c, .013, 0)                                                       # lo mojado va pegado: el mismo cuerpo un dedo más grueso
def calzon(c): cadera(c, .010); piernas(c, .012, .30)
def ondula(V, N, c, s0):
    """Los pliegues de la tela empapada: pocos, pegados, tirando hacia abajo."""
    return V + N * (.0050 * (1 - 2 * np.abs(np.sin(9 * V[:, 0] + 26 * V[:, 1] * .35 + 7 * V[:, 2] + 2.2 * rn(V, 7, s0, 2)))) ** 3 + .0022 * rn(V, (24, 10, 24), s0 + 1, 2))[:, None]
def carne(h=.0042):
    O = {}
    def guarda(n, fn, paso, pl=None):
        c = nueva(); fn(c); V, N, T, tg = c.malla(paso)
        if pl: V = ondula(V, N, c, pl); N = C.normales_de(V, T)
        O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': tg})
    guarda('cuerpo', cuerpo, h); guarda('hombre', lambda c: cabeza(c), h * .62); guarda('mujer', lambda c: cabeza(c, True), h * .62); guarda('ropa', ropa, h * 1.15, 40); guarda('calzon', calzon, h * 1.15, 44); np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- los paños: uno le cuelga de la cintura y otro de la cabeza; cada variante corta de ahí lo suyo (la camisa o el vestido, las algas o el pelo, la red)
def bultos(c, esq):
    w, T, i = c.w, c.T, c.esq.i; P = lambda b, a, z, r, r2=None: (b, w(b, a), w(b, z), r * ESC, (r2 or r) * ESC); H = marco(c, KC)[0]
    L = [P('pelvis', (-.07, .945, -.02), (.07, .945, -.02), .128), P('spine_01', (-.045, 1.110, .036), (.045, 1.110, .036), .172), P('spine_01', (-.06, 1.015, .092), (.06, 1.015, .092), .120), P('spine_03', (-.07, 1.335, -.016), (.07, 1.335, -.016), .138), P('spine_03', (-.075, 1.455, -.085), (.075, 1.455, -.085), .108), P('neck_01', (0, 1.545, -.040), (0, 1.590, -.030), .086)]
    for l in 'lr':
        S, E, W, K, F, A = (T[i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot')); L += [(f'upperarm_{l}', S, E, .082, .068), (f'lowerarm_{l}', E, W, .066, .046), (f'thigh_{l}', K, F, .116, .084), (f'calf_{l}', F, A, .080, .058)]
    return Bulto(esq, L + [('Head', H((0, .024, -.012)), H((0, .024, -.012)) + 1e-4, .100 * KC), ('Head', H((0, -.05, .0)), H((0, -.10, 0)), .076 * KC)])
NF, NVF = 40, 17
def faldon(c, campo):
    P0, d, t = C.cerco(c, campo, 'spine_01', 1.030, NF, z0=.012, off=.016); v = np.linspace(0, 1, NVF)[None]; se, co = np.sin(t)[:, None], np.cos(t)[:, None]; r = .030 * v + (.010 + .016 * v) * np.cos(9 * t[:, None] + .8 * np.sin(3 * v)) * sm(0, .25, v); G = np.stack([P0[:, :1] + se * r, P0[:, 1:2] - .72 * v, P0[:, 2:] + co * r], -1)
    def hueso(u, v, esq): M = np.zeros((len(u), len(esq.n))); M[:, esq.i['pelvis']] = M[:, esq.i['spine_01']] = .5; return M
    return Pano('tela', G, [(f'tela_{"abcdef"[k]}', 'pelvis', (k + .5) / 6, (.05, .36, .68, 1.0)) for k in range(6)], hueso=hueso, cer=True, nace=(.03, .22), peso=1.1, forma=1.0, dn=1.1, dt=.25, off=.012, roce=.35, veces=10, vmax=6.0)
NM, NVM = 25, 19
def chorrera(c, campo):
    """Lo que le cae de la cabeza: nace de sien a sien por la coronilla y baja pegado por la nuca, la joroba y los hombros."""
    h, R = marco(c, KC); a5 = np.radians([-100, -50, 0, 50, 100]); O = h((0, 0, 0)); W = lambda *L: [O + np.array(q) for q in L]; F = [[h((.086 * math.sin(a), .018 + .092 * math.cos(a), .038 + .026 * math.cos(a))) for a in a5], [h((.096 * math.sin(a), .020 + .104 * math.cos(a), -.034)) for a in a5], [h((.104 * math.sin(a), -.030 + .080 * math.cos(a), -.090 - .036 * math.cos(a))) for a in a5],
        W((-.205, -.135, .030), (-.130, -.100, -.160), (0, -.085, -.245), (.130, -.100, -.160), (.205, -.135, .030)), W((-.250, -.300, .085), (-.150, -.280, -.260), (0, -.260, -.330), (.150, -.280, -.260), (.250, -.300, .085)), W((-.225, -.470, .130), (-.140, -.480, -.270), (0, -.470, -.330), (.140, -.480, -.270), (.225, -.470, .130)), W((-.200, -.640, .160), (-.130, -.680, -.250), (0, -.690, -.300), (.130, -.680, -.250), (.200, -.640, .160))]
    P, fu, fv = C.lamina(F, NM, NVM); G = C.aparta(P.reshape(-1, 3), campo, .012).reshape(NM, NVM, 3); v = np.linspace(0, 1, NVM)[None]; cose = np.broadcast_to(np.where(v < fv[1] * 1.15, 1.0, 0), (NM, NVM))
    return Pano('manto', G, [(f'pelo_{"abcd"[k]}', 'Head', (.05, .35, .65, .95)[k], (fv[2], .62, 1.0)) for k in range(4)], hueso='Head', cose=cose, eje='Head', nace=(fv[1], fv[2] + .10), peso=1.1, forma=.6, dn=1.0, dt=.3, off=.012, roce=.35, veces=10, vmax=6.0)
def panos():
    """Los dos paños, ya caídos sobre el cuerpo quieto (se sueltan una vez y se guardan)."""
    c = nueva(); cuerpo(c); cabeza(c); campo = campo_de(c); P = [faldon(c, campo), chorrera(c, campo)]; q = f'{D}/caida.npz'
    if not os.path.exists(q) or os.path.getmtime(q) < os.path.getmtime(f'{D}/carne.npz'):
        esq = c.esq; b = bultos(c, esq); G = {}
        for p in P: y = asienta(p, b, 1.6, 30.0, esq, sub=240).reshape(-1, 3); y = C.aparta(y, campo, .010); G[p.nombre] = y.reshape(*p.n, 3)
        np.savez(q, **G)
    Z = np.load(q); L = []
    for p, fn in zip(P, (faldon, chorrera)):
        k = Pano(p.nombre, Z[p.nombre], p.cad, hueso=p.hueso, cose=p.cose.reshape(p.n), cer=p.cer, eje=p.eje, nace=p.nace, peso=p.peso[0], forma=p.forma[0], dn=p.dn, dt=p.dt, off=p.off[0], roce=p.roce, veces=p.veces, vmax=p.vmax); L.append(k)
    return c, campo, L

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'carne'
    if q == 'carne':
        carne(); Z = np.load(f'{D}/carne.npz'); ge = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); c, campo, P = panos(); L = [(ge(n)) for n in ('cuerpo', 'hombre')] + [(ge('calzon')[0], ge('calzon')[1], ge('calzon')[2], (.35, .30, .26))]
        for p, k in zip(P, ((.45, .25, .25), (.25, .42, .22))): N, T = afuera(p.X0, p.T, campo); L.append((p.X0, N, T, k))
        C.crudo(L, f'{D}/carne.png', k=5, rumbos=(45, 0, -45, 180), col=4, chico=False)
