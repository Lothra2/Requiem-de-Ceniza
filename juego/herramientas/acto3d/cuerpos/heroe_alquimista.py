"""Lavit el alquimista (28 dic 2026): el tercer héroe del acto 1 en 3D. Flaco y nervudo, el pelo cobrizo quemado en las puntas, las gafas de latón en la frente y una media sonrisa de quien sabe lo que lleva en los frascos.
El traje es el de su hoja de diseño (herramientas/b3d/referencias/alquimista_hoja.jpg): casaca de cuero de cuello alto con el ruedo roto, camisa arremangada, delantal quemado, bandolera con seis frascos, el fuego embotellado al cinto.

    $PY heroe_alquimista.py armar [pieza,...] | clips [clip,...] | escribe | tira clip:f:rumbo,... | cerca        (el contrato: notas/acto1_3d_heroes.md)

Sale del taller de la gente (gente.py). Lo propio de un héroe está acá: tres niveles (el de cerca se ve en la película y en el inventario), las prendas por grupos y la oclusión de cada conjunto por separado. Los movimientos, en
heroe_alquimista_clips.py. Con PRUEBA=1 el archivo se escribe en la carpeta temporal y no en su sitio."""
import os, sys, math, time, json, pickle, struct, hashlib
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/lavit'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
import gente as G, gente_cara as CA, gente_ropa as R, ropero as RO
from gente import C, cu, f, UNE, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, ondas, campo_de, junta, curva, pega, cerco, hondo, manto, CENIZA, c3, dice
n3 = lambda *a: np.array(a, float)
ID = 'alquimista'
# ---------------------------------------------------------------- lo que ya está hecho no se vuelve a hacer: las mallas densas, los pesos y las reducciones se guardan por la huella de lo que las hizo
def recuerda(fn, clave, nom):
    D = f'{C.TMP}/memo'; os.makedirs(D, exist_ok=True)
    def g(*a, **k):
        ru = f'{D}/{nom}_{hashlib.md5(pickle.dumps(clave(*a, **k), 4)).hexdigest()}.pkl'
        if os.path.exists(ru): os.utime(ru); return pickle.load(open(ru, 'rb'))
        o = fn(*a, **k); pickle.dump(o, open(ru, 'wb'), 4); return o
    return g
def limpia_memo(tope=90e6):
    """Deja lo último que se usó."""
    D = f'{C.TMP}/memo'; L = sorted(((os.path.getmtime(f'{D}/{x}'), os.path.getsize(f'{D}/{x}'), x) for x in os.listdir(D)), reverse=True) if os.path.isdir(D) else []; s = 0
    for _, n, x in L:
        s += n
        if s > tope: os.remove(f'{D}/{x}')
_flo = lambda o: tuple(np.asarray(x, np.float32) if np.asarray(x).dtype.kind == 'f' else x for x in o)
if not hasattr(C, '_lavit'):
    C._lavit = True; _malla, _pesos, _cuaja, _suelta = C.Carne.malla, C.pesos_carne, C.Masa.cuaja, R.suelta; q_ = lambda x: None if x is None else np.round(np.asarray(x, float), 6).tobytes()
    _m = recuerda(lambda s, *a, **k: _flo(_malla(s, *a, **k)), lambda s, *a, **k: ([q_(x) if np.ndim(x) else x for x in s.tabla()], a, sorted(k.items())), 'malla'); C.Carne.malla = lambda s, *a, **k: tuple(np.asarray(x, float) if np.asarray(x).dtype.kind == 'f' else x for x in _m(s, *a, **k))
    C.pesos_carne = recuerda(lambda *a, **k: _flo(_pesos(*a, **k)), lambda P, c, h, **k: (q_(P), [q_(x) if np.ndim(x) else x for x in c.tabla()], q_(c.T), list(h), sorted(k.items()), len(c.esq.n)), 'pesos')
    def _j(s): _cuaja(s); return s.j
    _r = recuerda(_j, lambda s: (q_(s.V), s.T.tobytes(), q_(s.C), q_(s.M), q_(s.W), s.I.tobytes(), s.parte.tobytes(), s.grupo.tobytes(), s.meta, q_(s.cuida), s.color, s.borde), 'cuaja')
    def _c(s): s.j = _r(s); return s
    C.Masa.cuaja = _c; R.suelta = recuerda(_suelta, lambda X, n, ce, fi, ta, off, capas=(), **k: (q_(X), n, ce, q_(fi), [q_(x) if np.ndim(x) else x for x in ta], off, repr(capas), sorted((a, repr(b)) for a, b in k.items())), 'suelta')

# ---------------------------------------------------------------- el contrato (notas/acto1_3d_heroes.md)
GR = {n: i for i, n in enumerate('siempre pelo pelo_bajo propio_torso piel_torso tela camisa cuero tachas malla placas tabardo hueso puas pieles capa propio_piernas calzas quijotes propio_manos piel_manos manos_cuero manos_placas manos_vendas hombreras propio_pies pies_cuero pies_placas propio_cinto cinto_cuero cinto_placas cinto_tela capucha turbante gorro nasal abierto celada gran_yelmo cuernos mascara calavera ciervo corona arma escudo libro orbe talisman arma_2 arma_3 frasco flechas venablo trago correa_a correa_b correa_c lobo lobo_alto lobo_correas cuerno'.split())}
ZO = dict(torso=4, cabeza=8, manos=12, pies=16, cinto=20, arma=24, capa=28)
# ---------------------------------------------------------------- los colores: tibios y a media altura (en la lluvia del Páramo un cuero de 0,2 se ve negro, y contra el sol de las Dunas también: los cantos claros separan cada pieza)
PIEL = c3(.625, .462, .376); COBRE = (c3(.268, .096, .046), c3(.500, .216, .102), c3(.074, .026, .018)); QUEMADO = c3(.062, .040, .034)
CUERO = (c3(.285, .208, .154), c3(.560, .436, .326), c3(.086, .059, .045)); DELANTAL = (c3(.450, .378, .284), c3(.612, .530, .418), c3(.150, .114, .086)); CORREA = (c3(.262, .164, .106), c3(.452, .312, .206), c3(.080, .050, .034)); LINO = (c3(.455, .430, .380), c3(.620, .590, .530), c3(.185, .170, .152))
PANA = (c3(.252, .258, .226), c3(.404, .408, .362), c3(.088, .091, .081)); BOTA = (c3(.326, .224, .154), c3(.512, .384, .276), c3(.100, .066, .048)); GUANTE = (c3(.334, .226, .152), c3(.526, .388, .274), c3(.100, .066, .048))
LATON, LATON_C, LATON_H = c3(.620, .458, .208), c3(.930, .780, .450), c3(.180, .118, .052); BRONCE = (.30, .90, 0, 0); HIERRO, HIERRO_C = c3(.250, .250, .265), c3(.470, .480, .500); METAL = (.40, .88, 0, 0)

# ================================================================ el cuerpo
class Heroe(G.Persona):
    fina = 2.4
    def __init__(s, *a, **k): super().__init__(*a, **k); s.cercas = {}; s.cuelgan = {}
def persona():
    return Heroe(ID, alto=1.78, kc=1.15, km=1.20, hombros=.96, semilla=31, baja=.016, largos={'neck_01': 1.05}, postura=dict(spine_01=(1, 0, 0), spine_02=(3, 0, 0), spine_03=(7, 0, 0), neck_01=(15, 0, 0), Head=(-19, 0, 0), clavicle_l=(0, -5, 0), clavicle_r=(0, 5, 0)),
                 brazos=dict(l=((.27, -.96, .02), (.12, -.95, .28), (.05, -.98, .20), (-.24, .16, .95)), r=((-.27, -.96, .02), (-.12, -.95, .28), (-.05, -.98, .20), (.24, .16, .95))), pies=dict(l=(.105, .030, 14), r=(-.108, -.035, -17)))
# el cuerpo sin ropa (de acá salen también las prendas del ropero): flaco de verdad
def talle(c, g=1.0): R.talle(c, [('pelvis', .915, -.004, .130, 1.26), ('spine_01', 1.050, .000, .106, 1.24), ('spine_02', 1.20, .002, .114, 1.30), ('spine_03', 1.345, -.006, .130, 1.42), ('spine_03', 1.445, -.032, .104, 1.58)], gordo=g); R.hombros(c, .054 * g)
def brazo(c, s, g=1.0):
    m, e = c.m, c.e * g; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(m('upperarm', (.002, .10, 0), s), n3(.047, .092, .049) * e, U, k=.03); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .0400 * e, .0340 * e, k=.03); c.huevo(m('upperarm', (-.004, .56, .012), s), n3(.031, .090, .033) * e, U, k=.02); c.huevo(m('lowerarm', (0, 0, -.004), s), n3(.0350, .0360, .0350) * e, A, k=.02)
    c.huevo(m('lowerarm', (.010, .22, .008), s), n3(.0290, .092, .0320) * e, A, k=.02); c.huevo(m('lowerarm', (-.010, .24, -.006), s), n3(.0270, .086, .0300) * e, A, k=.02); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .0335 * e, .0232 * e, k=.02); c.cap(m('lowerarm', (0, .55, .012), s), m('lowerarm', (0, 1.0, .010), s), .0130 * e, .0095 * e, k=.012)
def pierna(c, s, g=1.0):
    m, e = c.m, c.e * g; T, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.012, .0, -.004), s), n3(.068, .090, .074) * e, T, k=.05); c.cap(m('thigh', (.002, .04, 0), s), m('thigh', (0, 1, .002), s), .0690 * e, .0460 * e, k=.04); c.huevo(m('calf', (0, .0, .006), s), n3(.0465, .0480, .0470) * e, A, k=.03); c.cap(m('calf', (0, .04, 0), s), m('calf', (0, .98, -.004), s), .0440 * e, .0330 * e, k=.03); c.huevo(m('calf', (.002, .27, -.018), s), n3(.0440, .098, .0450) * e, A, k=.03)

# ================================================================ la cara
ROSTRO = dict(ancho=.92, largo=1.06, craneo=.98, craneo_alto=.95, ceno=.9, parpado=.30, nariz=1.06, nariz_sale=1.12, nariz_ancho=.90, pomulo=1.15, quijada=.95, cuello=.90)       # lo que miran de su cabeza las piezas comunes (cascos, pelo que cae): el molde de siempre a su medida
LADO = 1                                                                                                # de qué lado sonríe (su izquierda); del otro lleva la quemadura
def rostro(c, kc):
    """La cabeza sin pelo, esculpida para él: el arco de la ceja, el caballete largo con su joroba, los párpados de verdad (una cáscara alrededor del globo cortada por dos planos), los labios, la oreja con su borde y el cuello nervudo.
    Lugares en el sentido de la cabeza, como en gente_cara.py. Etiquetas: 1 labios, 2 párpados, 3 ojos, 4 lo oscuro, 9 lo hondo."""
    h, R, k, loc = CA.marco(c, kc); r3 = lambda r: np.asarray(r, float) * k
    H = lambda p, r, s=1, G=None, **q: c.huevo(h(p, s), r3(r), R if G is None else R @ G, **q); T = lambda P, r, s=1, **q: c.tubo([h(p, s) for p in P], np.broadcast_to(np.asarray(r, float), (len(P),)) * k, **q)
    # el cráneo y la masa de la cara
    H((0, .030, -.014), (.0725, .0850, .0950), k=.03); H((0, .044, .028), (.0590, .0500, .0500), k=.045); H((0, .012, -.066), (.0540, .0530, .0380), k=.04); H((0, -.036, .020), (.0510, .0580, .0570), k=.04); H((0, -.0610, .0490), (.0350, .0300, .0375), k=.024); H((0, -.0520, .0655), (.0230, .0125, .0205), k=.014)
    Q = lambda P, n=13: C.curva(np.array(P, float), n)
    for s in (1, -1):
        T(((.0070, .0125, .0812), (.0210, .0168, .0830), (.0390, .0174, .0738), (.0570, .0085, .0475)), (.0056, .0074, .0070, .0046), s, k=.026)                                          # el arco de la ceja
        T(((.0250, -.0240, .0700), (.0450, -.0195, .0628), (.0620, -.0115, .0395), (.0690, -.0045, .0080)), (.0092, .0120, .0090, .0056), s, k=.030)                                     # el pómulo
        H((.0850, .0300, .0330), (.0150, .0300, .0330), s, k=.034, op=QUITA)                                                                                                                # la sien
        T(((.0560, -.0190, -.0060), (.0550, -.0560, .0010), (.0425, -.0890, .0320), (.0200, -.1055, .0590)), (.0098, .0112, .0106, .0112), s, k=.026)                                     # la quijada
        H((.0500, -.0440, .0140), (.0110, .0300, .0200), s, k=.028); H((.0420, -.0480, .0400), (.0140, .0250, .0230), s, k=.034)                                                          # el músculo de morder y el cachete magro
        # el ojo: la cuenca, el globo y los dos párpados de verdad (una cáscara alrededor del globo, cortada por dos planos que se juntan en las comisuras)
        O = n3(.0325, -.0040, .0652); H((.0325, -.0025, .0895), (.0200, .0140, .0215), s, k=.012, op=QUITA, tag=9); H(O, .0150, s, k=.0, tag=3)
        for n, (q, mira, ca) in enumerate((((0, .0026, .0152), 1, 3), ((0, -.0074, .0136), -1, 4))):
            a, b, m_ = n3(-.0158, -.0058, .0060), n3(.0162, -.0022, .0000), n3(*q); nn = u_(np.cross(b - a, m_ - a)); nn = nn * np.sign(nn[1]) * mira; H(O, .0176 if n == 0 else .0170, s, k=.0, capa=ca, tag=2); y = nn; x = u_(np.cross(y, [0, 0, 1.0])); z = np.cross(x, y); B = np.stack([x, y, z], 1); S = np.diag([s, 1, 1.0]); ce = O + m_ + nn * .030
            Bm = S @ B; c.caja(h(ce, s), n3(.040, .030, .040) * k, R @ Bm, r=.0, k=.0008 * k, op=C.CRUZA, capa=ca); c.junta(ca, 0, k=.0035 * k)
        T(((.0165, .0045, .0790), (.0250, .0106, .0818), (.0345, .0118, .0790), (.0470, .0060, .0692), (.0520, .0000, .0630)), (.0024, .0034, .0038, .0034, .0024), s, k=.007)            # el pliegue sobre el párpado
        T(((.0200, -.0165, .0772), (.0320, -.0205, .0782), (.0450, -.0165, .0705)), (.0026, .0032, .0024), s, k=.010)                                                                       # la bolsa
        # la nariz: aletas y narinas
        H((.0100, -.0370, .0935), (.0050, .0060, .0084), s, k=.006); H((.0060, -.0422, .0980), (.0028, .0030, .0056), s, k=.0018, op=QUITA, tag=4); T(((.0158, -.0300, .0880), (.0164, -.0372, .0880)), (.0014, .0016), s, k=.006, op=QUITA)
        T(((.0175, -.0370, .0890), (.0285, -.0510, .0805), (.0350, -.0640, .0735), (.0350, -.0740, .0670)), (.0010, .0018, .0018, .0010), s, k=.013, op=QUITA)                             # el surco de la sonrisa
        # la oreja: el plato, el borde, el pliegue y el lóbulo
        Go = f.rot((0, 1, 0), .36 * s) @ f.rot((1, 0, 0), -.16); H((.0750, -.0050, -.0150), (.0062, .0275, .0165), s, Go, k=.007); H((.0828, -.0010, -.0110), (.0058, .0170, .0095), s, Go, k=.005, op=QUITA, tag=9)
        T(Q(((.0725, .0090, -.0010), (.0775, .0200, -.0080), (.0830, .0225, -.0190), (.0850, .0110, -.0285), (.0840, -.0060, -.0280), (.0800, -.0200, -.0200), (.0765, -.0300, -.0110))), np.interp(np.linspace(0, 1, 13), [0, .3, .7, 1], [.0026, .0034, .0032, .0034]), s, k=.0035); T(Q(((.0765, .0050, -.0100), (.0805, .0080, -.0190), (.0805, -.0060, -.0200), (.0775, -.0170, -.0140)), 9), .0022, s, k=.004); T(((.0735, -.0060, .001), (.0742, -.0120, .002)), .0032, s, k=.005); H((.0762, -.0315, -.0105), (.0044, .0074, .0062), s, k=.007)
    # el caballete largo con su joroba y la punta
    T(((0, .0130, .0800), (.0004, -.0010, .0918), (.0008, -.0180, .0992), (.0010, -.0330, .1080)), (.0056, .0058, .0062, .0074), k=.012); T(((0, .0060, .0780), (.0004, -.0170, .0860), (.0008, -.0320, .0915)), (.0076, .0098, .0106), k=.013); T(((.0008, -.0395, .1035), (.0006, -.0450, .0920)), (.0034, .0036), k=.006)
    # la boca: los dos labios, la raya, el surco de arriba y el mentón
    yb = -.0636; T(((-.0270, yb - .0004, .0715), (-.0140, yb + .0046, .0826), (-.0042, yb + .0060, .0858), (0, yb + .0048, .0862), (.0042, yb + .0060, .0858), (.0140, yb + .0046, .0826), (.0270, yb - .0004, .0715)), (.0018, .0032, .0036, .0036, .0036, .0032, .0018), k=.0065, tag=1); T(((-.0245, yb - .0030, .0715), (-.0120, yb - .0080, .0818), (0, yb - .0090, .0842), (.0120, yb - .0080, .0818), (.0245, yb - .0030, .0715)), (.0022, .0044, .0048, .0044, .0022), k=.0065, tag=1)
    T(((-.0290, yb - .0010, .0745), (-.0145, yb - .0006, .0885), (-.0040, yb - .0002, .0918), (0, yb - .0014, .0922), (.0040, yb - .0002, .0918), (.0145, yb - .0006, .0885), (.0290, yb - .0010, .0745)), .0013, k=.0022, op=QUITA, tag=4)
    for s in (1, -1): T(((.0032, -.0475, .0868), (.0036, yb + .0085, .0856)), .0014, s, k=.005)
    T(((0, -.0478, .0888), (0, yb + .0095, .0878)), .0016, k=.004, op=QUITA); T(((-.0170, -.0800, .0820), (0, -.0785, .0870), (.0170, -.0800, .0820)), (.0024, .0036, .0024), k=.013, op=QUITA)
    H((0, -.1010, .0680), (.0195, .0165, .0180), k=.024); T(((0, -.0960, .0880), (0, -.1050, .0850)), .0008, k=.007, op=QUITA); T(((.0036, .0170, .0900), (.0040, .0270, .0880)), .0004, k=.006, op=QUITA)
    # el cuello: nervudo
    e = c.e; c.cap(h((0, -.045, -.030)), c.w('neck_01', (0, 1.560, -.020)), .0440 * k, .0480 * e, k=.04); c.cap(c.w('neck_01', (0, 1.570, -.018)), c.w('spine_03', (0, 1.450, -.030)), .0475 * e, .0600 * e, k=.05); c.huevo(c.w('neck_01', (0, 1.556, .030)), n3(.0100, .0140, .0115) * e, c.giro_w('neck_01'), k=.014)
    for s in (1, -1): c.tubo([c.w('spine_03', (.014, 1.470, .034), s), c.w('neck_01', (.027, 1.545, .024), s), h((.050, -.050, -.014), s)], n3(.0070, .0086, .0100) * e, k=.026); c.tubo([c.w('spine_03', (.066, 1.462, -.066), s), c.w('neck_01', (.034, 1.560, -.045), s), h((.032, -.040, -.064), s)], n3(.0130, .0120, .0150) * e, k=.04)
    return h, R, k, loc

OJO = n3(.0325, -.0040, .0652)
def parpado(q, s_, arriba):
    """A qué distancia del canto del párpado queda cada punto (positivo: del lado del párpado)."""
    a, b, m_ = n3(-.0158, -.0058, .0060), n3(.0162, -.0022, .0000), n3(0, .0026, .0152) if arriba else n3(0, -.0074, .0136); n = u_(np.cross(b - a, m_ - a)); n = n * np.sign(n[1]) * (1 if arriba else -1); return (q * [s_, 1, 1] - OJO - m_) @ n
def piel(V, N, T, tg, q, s0, lejos=False):
    """La cara de Lavit: blanca de pelirrojo, con pecas y rubor, las ojeras del que no duerme, el pómulo quemado, la barba rala, el hollín y la marca que dejan las gafas."""
    x, y, z = q.T; ax = np.abs(x); sg = np.where(x >= 0, 1.0, -1.0); F2 = np.stack([ax, y], 1); ad = sm(.010, .045, z); n1, n2, n3_, n4 = rn(q, 26, s0, 3), rn(q, 70, s0 + 1, 2), rn(q, 11, s0 + 2, 3), rn(q, 170, s0 + 3, 2); cv = hondo(V, N, T, 3); cl = CA.linea; no = tg != 3; os = lambda K, c, m: np.minimum(K, mez(K, c, m)); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
    ROJO, SOMBRA, OJERA = mez(PIEL, c3(.720, .330, .270), .55), PIEL * c3(.600, .475, .455), PIEL * c3(.560, .400, .440); K = np.tile(PIEL, (len(q), 1)); K = mez(K, PIEL * [.93, .88, .82], .55 * sm(-.1, .5, n1)); K = mez(K, np.minimum(PIEL * [1.12, 1.10, 1.06], 1), .55 * sm(.0, .6, -n3_)); K = mez(K, PIEL * [1.05, 1.02, .92], .35 * sm(.030, .060, y) * ad)
    K = mez(K, ROJO, ad * np.clip(.62 * g(.044, -.024, .017, .013) + .80 * np.exp(-(x / .012) ** 2 - ((y + .034) / .011) ** 2) * sm(.085, .100, z) + .45 * np.exp(-(x / .020) ** 2 - ((y + .040) / .008) ** 2) * sm(.080, .092, z) + .30 * g(.0, .040, .030, .020), 0, 1)); K = mez(K, ROJO * .96, .62 * sm(.0700, .0760, ax) * sm(.012, -.004, z) * (np.abs(y + .004) < .042))
    # los ojos hundidos y cansados
    K = os(K, SOMBRA, .62 * sm(1.35, .55, np.hypot((ax - .0325) / .0260, (y - .0010) / .0170)) * sm(.035, .060, z)); K = os(K, OJERA, .95 * np.exp(-((ax - .0290) / .0130) ** 2 - ((y + .0185) / .0052) ** 2) * ad); K = os(K, OJERA * .92, .60 * g(.0165, -.0060, .0050, .0110) * ad); K = os(K, SOMBRA, .30 * sm(.0030, .0010, cl(F2, [(.0200, -.0225), (.0320, -.0262), (.0440, -.0215)])) * ad)
    # los pliegues: sonrisa, frente, patas de gallo, entrecejo; bajo el pómulo, bajo la quijada, bajo el labio
    K = os(K, SOMBRA, .52 * sm(.0044, .0010, cl(F2, [(.0165, -.0360), (.0275, -.0500), (.0345, -.0640), (.0350, -.0760)])) * ad); [K := os(K, SOMBRA, .34 * sm(.0024, .0007, np.abs(y - y0 - .0020 * np.sin(x * 95 + y0 * 400) - .001 * n2)) * sm(w, w * .5, ax) * ad) for y0, w in ((.0390, .032), (.0490, .036))]; [K := os(K, SOMBRA, .42 * sm(.0022, .0007, cl(F2, [a, b])) * sm(0, .02, z)) for a, b in (((.0520, -.0010), (.0640, .0050)), ((.0525, -.0060), (.0660, -.0070)), ((.0515, -.0110), (.0620, -.0180)))]
    K = os(K, SOMBRA, .40 * sm(.0030, .0004, cl(np.stack([x, y], 1), [(.0052, .0165), (.0046, .0270)])) * ad); K = os(K, SOMBRA, .42 * g(.052, -.046, .012, .022) * sm(-.01, .03, z)); K = os(K, SOMBRA, .60 * sm(-.100, -.116, y) * sm(.0, .03, z)); K = os(K, SOMBRA, .45 * np.exp(-(x / .018) ** 2 - ((y + .0800) / .0045) ** 2) * ad)
    # pecas
    pe = cel(q, 210, s0 + 7); K = mez(K, PIEL * [.80, .56, .42], .62 * sm(.34, .16, pe[:, 0]) * (pe[:, 2] > -.1) * np.clip(1.1 * np.exp(-((ax - .026) / .026) ** 2 - ((y + .018) / .017) ** 2) + .55 * np.exp(-((y - .036) / .020) ** 2) + .25, 0, 1) * sm(.0, .03, z) * no)
    # la quemadura vieja: del pómulo a la oreja, tirante y brillosa, con sus vetas
    b = np.hypot((x * -LADO - .0560) / .0190, (y + .0130 + .25 * (x * -LADO - .0560)) / .0135) + .34 * n1 + .16 * n2; qu = sm(1.05, .80, b) * (x * LADO < 0) * no; K = mez(K, c3(.770, .440, .370), .70 * qu); K = mez(K, c3(.880, .680, .590), .80 * sm(.36, .14, cel(q * [1, 1.6, 1], 105, s0 + 8)[:, 0]) * qu); K = os(K, c3(.520, .240, .200), .60 * sm(.16, .03, np.abs(b - 1.0)) * (x * LADO < 0) * no)
    # la barba rala (de cobre) y el pelo rapado debajo del pelo
    hil = .55 + .45 * sm(-.3, .35, rn(q * [1, .32, 1], 230, s0 + 5, 2)); ba, bi = lleva_barba(q); ba = np.maximum(ba, .55 * sm(-.034, -.052, y + .34 * np.maximum(0, .030 - ax) * (ax > .014)) * sm(-.140, -.108, y) * sm(-.020, .006, z) * (1 - .55 * np.exp(-((ax - .036) / .011) ** 2 - ((y + .050) / .013) ** 2))); K = mez(K, BARBA[0], np.clip(.80 * ba * hil + .80 * bi * hil, 0, .88) * (tg != 1)); pa = np.interp(z, [-.10, -.05, -.012, .030, .060, .080], [-.045, -.034, .004, .036, .064, .074]); K = mez(K, COBRE[2] * 1.7, .92 * sm(-.012, .008, y - pa + .006 * n2) * (.7 + .3 * hil))
    # hollín y la marca de las gafas
    go = np.hypot((ax - .0325) / .0335, (y - .0010) / .0275); K = mez(K, np.minimum(K * [1.09, 1.08, 1.05], 1), .75 * sm(1.03, .93, go) * sm(.04, .06, z) * no); ho = c3(.165, .122, .108); K = os(K, ho, .30 * sm(.16, .0, np.abs(go - 1.09)) * sm(-.45, .35, rn(q, 30, s0 + 9, 2)) * sm(.02, .05, z) * no); K = os(K, ho, .46 * sm(.18, .55, n3_ * .6 + .5 * rn(q, 34, s0 + 10, 3) + .42 * np.exp(-((y - .056) / .014) ** 2) + .38 * np.exp(-((x + .010) / .012) ** 2 - ((y + .010) / .020) ** 2)) * sm(.02, .05, z) * no)
    # la boca, las narinas, los párpados con sus pestañas
    yb = -.0636; labio = c3(.510, .310, .262); K[tg == 1] = mez(labio * 1.10, labio * [.86, .80, .82], sm(yb - .005, yb + .003, y) + .25 * n2)[tg == 1]; K = os(K, labio * .40, .75 * sm(.0030, .0008, cl(np.stack([x, y], 1), [(-.0290, yb - .0010), (0, yb - .0008), (.0290, yb - .0010)])) * sm(.060, .072, z)); K[tg == 4] = c3(.120, .052, .046)
    d1, d2 = np.where(x >= 0, parpado(q, 1, True), parpado(q, -1, True)), np.where(x >= 0, parpado(q, 1, False), parpado(q, -1, False)); gl = np.linalg.norm(q * np.stack([sg, 0 * x + 1, 0 * x + 1], 1) - OJO, axis=1); ce = (gl < .0205) & (z > .066) & (np.abs(ax - .0329) < .0158) & no; K = np.where((ce & (d1 > -.0008) & (d1 < .0022))[:, None], c3(.130, .070, .050), K); K = np.where((ce & (d2 > -.0006) & (d2 < .0014))[:, None], mez(K, c3(.640, .330, .300), .7), K); K = np.where((ce & (d1 >= .0022) & (d1 < .0070))[:, None], os(K, SOMBRA, .45), K)
    mi = u_(n3(.02, -.03, 1)); d_ = u_(q * np.stack([sg, 0 * x + 1, 0 * x + 1], 1) - OJO) @ mi; an = np.degrees(np.arccos(np.clip(d_, -1, 1))); ir = c3(.370, .410, .205); co = np.where((an < 10)[:, None], c3(.045, .038, .040), np.where((an < 23)[:, None], ir * (1 + .25 * rn(q, 420, s0 + 11, 1))[:, None], np.where((an < 27)[:, None], ir * .35, mez(c3(.735, .690, .640), c3(.700, .470, .420), sm(38, 62, an))))); K[~no] = (co * (1 - .45 * sm(.0060, .0, d1 * -1))[:, None])[~no]
    if lejos: K = mez(K, SOMBRA * .40, .94 * sm(1.18, .78, np.hypot((ax - .0320) / .0185, (y + .0040) / .0110)) * sm(.045, .060, z)); K = mez(K, labio * .45, .92 * sm(1.18, .78, np.hypot(x / .0265, (y - yb) / .0080)) * sm(.062, .076, z))
    k = sm(-.100, -.125, y - .10 * np.maximum(0, .02 - z)); K = K * mez(np.ones(3), .60 * c3(1.05, .98, .97), k); K = K * (1 - .40 * np.clip(.5 - cv, 0, .5) * 2)[:, None] * (1 + .16 * sm(.55, .80, cv))[:, None]
    M = np.tile([.52, 0, .28, 0.0], (len(q), 1)); M[:, 0] += .08 * n2 - .10 * np.exp(-(x / .014) ** 2 - ((y + .02) / .03) ** 2) * ad - .16 * qu + .16 * ba; M[~no] = (.08, 0, .1, 0); M[tg == 1, 0] = .36; return np.clip(K, 0, 1), np.clip(M, 0, 1)
def sonrie(p, V, arriba=.0052, atras=.0030):
    """La media sonrisa: la comisura de un lado sube y se va para atrás, y arrastra el cachete; la otra apenas baja."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); q = loc(V); o = n3(.0285 * LADO, -.0636, .076); d = np.linalg.norm((q - o) / [.017, .015, .030], axis=1); w = np.exp(-d ** 2) * (q[:, 2] > .02); o2 = o * [-1, 1, 1]; w2 = np.exp(-(np.linalg.norm((q - o2) / [.014, .012, .030], axis=1)) ** 2) * (q[:, 2] > .02)
    ce = np.exp(-(np.linalg.norm((q - n3(.036 * LADO, .021, .078)) / [.024, .010, .03], axis=1)) ** 2) * (q[:, 2] > .02); D = np.outer(w, n3(.0016 * LADO, arriba, -atras)) + np.outer(w2, n3(0, -.0008, 0)) + np.outer(ce, n3(0, .0026, 0)); return V + D @ Rh.T * ke, w
def cara(p):
    """La cabeza en sus tres niveles: la de jugar y la de cerca salen de la misma escultura; la liviana lleva los ojos y la boca pintados más grandes."""
    c = p.masa(); hh, Rh, ke, loc = rostro(c, p.kc); V, N, T, tg = c.malla(.0018); V, T, N, tg = C.recorta(V, T, V[:, 1] - p.w('spine_03', (0, 1.462, 0))[1], N, tg); N, tg = u_(N), np.round(tg[:, 0]).astype(int); q = loc(V); W = p.cabeza_pesos(V); p.piel, p.rasgos = PIEL, dict(ROSTRO); x, y, z = q.T; ax = np.abs(x); g = lambda cx, cy, rx, ry: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
    cui = np.where(z > .030, 1.0, .40) * np.where((y > .045) & (z < .050), .45, 1) + (z > .045) * (3.4 * g(.0325, -.004, .017, .010) + 2.2 * g(0, -.0636, .028, .012) + 1.5 * g(0, -.030, .016, .018)) + 1.2 * (ax > .069) * (np.abs(y + .004) < .034) * (z < .010); V2, _ = sonrie(p, V); ba, bi = lleva_barba(q); V2 = V2 + N * (ke * (.0036 * ba + .0020 * bi) * np.clip(.75 + .9 * rn(q * [1, .5, 1], 85, p.s0 + 21, 2), .1, 1.4))[:, None]; N2 = C.normales_de(V2, T); N2 = N2 * np.sign((N2 * N).sum(1).mean())
    for nv in (0, 1): K, M = piel(V, N, T, tg, q, p.s0 + 10, bool(nv)); p.mete('cara' if not nv else 'cara_lejos', V2, N2, T, K, M, W, (2000, 480)[nv], 1, 0, cui, .034, 1.0, nivel=nv, piso=.60, fina=3.7)
    return hh, Rh, ke, loc
def ojos(p):
    """Los globos de verdad detrás de los párpados: pupila, iris con su borde, el blanco enrojecido en los rincones y una luz. El de cerca va más fino."""
    hh, Rh, ke, _ = CA.marco(p.c, p.kc)
    def hace(anillos, n, r, brillo):
        O_ = []; mi = u_(n3(.02, -.03, 1)); x = u_(np.cross([0, 1.0, 0], mi)); y = np.cross(mi, x); ir = c3(.370, .410, .205)
        for s in (1, -1):
            v, k = [], []
            for a in anillos:
                for j in range(1 if a == 0 else n): b = 2 * math.pi * j / n; t = math.radians(a); d = mi * math.cos(t) + (x * math.cos(b) + y * math.sin(b)) * math.sin(t); q = OJO + d * r; v.append(hh(q, s)); c_ = c3(.040, .034, .036) if a < 10.5 else ir * (1.0 - .40 * math.sin(b)) * np.interp(a, [10, 15, 22], [1.45, 1.15, .75]) if a < 24 else ir * .30 if a < 28 else mez(c3(.745, .700, .650), c3(.660, .420, .370), np.float64(np.interp(a, [34, 60], [0, 1]))); so = float(sm(.0055, -.0005, -parpado(q[None], 1, True)[0])); k.append(np.asarray(c_) * (1 - .50 * so))
            t_ = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [z for i in range(len(anillos) - 2) for j in range(n) for a0, b0 in ((1 + i * n, 1 + (i + 1) * n),) for z in ((a0 + j, b0 + j, b0 + (j + 1) % n), (a0 + j, b0 + (j + 1) % n, a0 + (j + 1) % n))]; O_.append((np.array(v), np.array(t_, np.int32), np.array(k), (.07, 0, .1, 0), 180))
            if brillo: q = OJO + u_(mi + x * .16 * s + y * .20) * (r + .0004); a_, b_ = x * .0016, y * .0016; O_.append((np.array([hh(q + z, s) for z in (-a_ - b_, a_ - b_, a_ + b_, b_ - a_)]), np.array([(0, 1, 2), (0, 2, 3)], np.int32), c3(.95, .95, .92), (.2, 0, 0, .30), 60))
        V, N, T, K, M = C.junta_piezas(O_); T = G.derecho(V, np.tile(Rh @ n3(0, 0, 1), (len(V), 1)), T); ce = np.where((V - hh((0, 0, 0))) @ Rh[:, 0] > 0, 1, -1); N = u_(V - np.where(ce[:, None] > 0, hh(OJO, 1), hh(OJO, -1))); return V, N, T, K, M
    p.mete('ojos', *hace((0, 10, 26, 34, 62), 9, .0158, True), 'Head', 9999, 1, piso=.75, liviana=1.0, nivel=0); p.cercas['ojos'] = hace((0, 9.6, 10.8, 16, 22, 26, 29, 42, 64), 22, .01525, True)
def cejas(p):
    """Pelo por pelo de cerca; de lejos, un trazo. La del lado que sonríe va más alta."""
    hh, Rh, ke, _ = CA.marco(p.c, p.kc); c = p.masa(); rostro(c, p.kc); cb = campo_de(c); X = np.array([.0070, .0150, .0260, .0400, .0560]); Y = np.array([.0118, .0162, .0196, .0192, .0098]); r = np.random.default_rng(11); en = lambda x, y, s, o: pega(np.array([hh((a, b, .092 - 9 * a * a), s) for a, b in zip(np.atleast_1d(x), np.atleast_1d(y))]), cb, o * ke, 24); no = lambda P: u_(np.stack([cb(P + 2e-3 * z)[0] - cb(P - 2e-3 * z)[0] for z in np.eye(3)], 1)); up = lambda x, s: (.0024 if s == LADO else -.0008) * np.interp(x, X, [.3, .8, 1, 1, .4])
    V, T, n, W_ = [], [], 0, np.array([.0021, .0030, .0029, .0022, .0006])
    for s in (1, -1): V.append(np.concatenate([en(X, Y + up(X, s) + W_ * k * .72, s, .0030) for k in (1, -1)])); T += [z for i in range(4) for z in ((n + i, n + 5 + i, n + 6 + i), (n + i, n + 6 + i, n + 1 + i))]; n += 10
    V = np.concatenate(V); T = np.array(T, np.int32); N = no(V); p.mete('cejas', V, N, G.derecho(V, N, T), BARBA[2] * 1.7, (.7, 0, 0, 0), 'Head', 9999, 1, piso=.8, liviana=1.0, nivel=0); V, T, K, n = [], [], [], 0
    for s in (1, -1):
        for i in range(84): x = np.interp(i / 83, [0, 1], [.0068, .0545]) + r.normal(0, .0008); w = np.interp(x, X, W_); y = np.interp(x, X, Y) + up(x, s) + r.uniform(-.9, .7) * w; l = r.uniform(.0055, .0088); a = np.interp(x, [.006, .016, .035, .055], [1.25, .75, .22, -.42]) + r.normal(0, .16); q = en([x, x + math.cos(a) * l * .55, x + math.cos(a) * l], [y, y + math.sin(a) * l * .55, y + math.sin(a) * l * .92], s, .0010); q = q + no(q) * n3(0, .0012, .0016)[:, None] * ke; d = u_(q[2] - q[0]); la = u_(np.cross(no(q[1:2])[0], d)) * .00054 * ke; V.append(np.array([q[0] - la, q[0] + la, q[1] - la * .9, q[1] + la * .9, q[2]])); T += [(n, n + 1, n + 3), (n, n + 3, n + 2), (n + 2, n + 3, n + 4)]; n += 5; K += [mez(BARBA[2] * 1.3, BARBA[0] * 1.15, np.float64(r.random()))] * 5
    V = np.concatenate(V); T = np.array(T, np.int32); N = no(V); p.cercas['cejas'] = (V, N, G.derecho(V, N, T), np.array(K), np.tile([.6, 0, .1, 0.0], (len(V), 1)))
def siembra(V, w, paso, r):
    """Lugares regados parejo donde `w` lo permite: a lo sumo uno cada `paso` metros."""
    from scipy.spatial import cKDTree
    I = np.nonzero(w > r.random(len(w)) * .8 + .12)[0]; I = r.permutation(I); t = cKDTree(V[I]); q = np.zeros(len(I), bool); O = []
    for i in range(len(I)):
        if q[i]: continue
        O.append(I[i]); q[t.query_ball_point(V[I[i]], paso)] = True
    return np.array(O)
BARBA = (c3(.330, .148, .072), c3(.520, .255, .118), c3(.130, .052, .032))
def lleva_barba(q):
    """Cuánta barba hay en cada punto de la cara (quijada y mentón, bigote)."""
    x, y, z = q.T; ax = np.abs(x); return sm(-.046, -.064, y + .30 * np.maximum(0, .030 - ax) * (ax > .014)) * sm(-.132, -.110, y) * sm(-.012, .018, z) * (1 - .85 * np.exp(-((ax - .035) / .012) ** 2 - ((y + .054) / .013) ** 2)), np.exp(-((y + .0540) / .0040) ** 2) * sm(.036, .022, ax) * sm(.0014, .005, ax) * (z > .06)
def barba(p):
    """La barba de una semana sin espejo: pelos cortos y desparejos por la quijada, el mentón y el bigote (el bulto ya lo tiene la cara)."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); m = next(m for m in p.L if m.nombre == 'cara'); q = loc(m.V); x, y, z = q.T; ax = np.abs(x); ba, bi = lleva_barba(q); N = u_(m.N); W = p.cabeza_pesos(m.V)
    def hace(pb, pm, g0, sale, dado):
        r = np.random.default_rng(dado); V, T, K, X, n = [], [], [], [], 0
        for que, w, paso in (('b', ba, pb), ('m', bi, pm)):
            for i in siembra(m.V, w, paso * ke, r):
                s = 1 if x[i] >= 0 else -1; me = sm(.030, .008, ax[i]) * sm(-.080, -.100, y[i]); l = (r.uniform(.0085, .0145) + .0070 * me if que == 'b' else r.uniform(.0080, .0120)) * ke; d = Rh @ (n3(.16 * s + r.normal(0, .26), -1, .16 + .22 * me + r.normal(0, .20)) if que == 'b' else n3(.95 * s, -.46 + r.normal(0, .20), .05)); d = u_(d - N[i] * min(0, d @ N[i]) + N[i] * r.uniform(.10, .34) * sale); o = m.V[i] + N[i] * .0004; la = u_(np.cross(N[i], d)) * g0 * r.uniform(.7, 1.2) * ke
                V.append(np.array([o - la, o + la, o + d * l * .55 + N[i] * .0012 - la * .8, o + d * l * .55 + N[i] * .0012 + la * .8, o + d * l + n3(0, -.0015, 0)])); T += [(n, n + 1, n + 3), (n, n + 3, n + 2), (n + 2, n + 3, n + 4)]; n += 5; c_ = mez(BARBA[0], BARBA[1], np.float64(r.random() ** 1.3)); K += [c_ * .62, c_ * .62, c_, c_, c_ * 1.12]; X += [W[i]] * 5
        V, T, K = np.concatenate(V), np.array(T, np.int32), np.array(K); return V, u_(C.normales_de(V, T) * .15 + np.repeat(np.array([u_(v[2:4].mean(0) - hh((0, -.055, .010))) for v in V.reshape(-1, 5, 3)]), 5, 0)), T, np.clip(K, 0, 1), np.tile([.62, 0, .12, 0.0], (len(V), 1)), np.array(X)
    V, N_, T, K, M, X = hace(.0105, .0085, .00125, 1.1, 5); p.mete('barba', V, N_, G.derecho(V, N_, T), K, M, X, 9999, 1, piso=.6, liviana=1.0, nivel=0); V, N_, T, K, M, X = hace(.0050, .0042, .00062, 1.0, 6); p.cercas['barba'] = (V, N_, G.derecho(V, N_, T), K, M, X)
def cuero_cabelludo(th, fi):
    """Un lugar del cráneo (0 la frente, + hacia su izquierda; altura, en grados) y hacia dónde sale el pelo."""
    a, b = math.radians(th), math.radians(fi); d = n3(math.sin(a) * math.cos(b), math.sin(b), math.cos(a) * math.cos(b)); return n3(0, .030, -.014) + d * [.0735, .0855, .0940], u_(d / [.0735, .0855, .0940])
def mechas(p, bajo=False):
    """El pelo revuelto: lo de adelante se levanta y se va para atrás, arriba queda parado de cualquier manera, los costados van aplastados por la correa de las gafas y la nuca se le abre. Da el `Pelo` y, por mechón, si está quemado y si asoma debajo de un casco."""
    hh, Rh, ke, _ = CA.marco(p.c, p.kc); k = CA.Pelo(p.c); r = np.random.default_rng(31); bajo or k.k.huevo(hh((0, .029, -.017)), n3(.0752, .0868, .0945) * ke, Rh, k=.02, tag=5); que = []
    def mechon(th, fi, dirs, l, g, baja=False, quema=None):
        o, n = cuero_cabelludo(th, fi); at_ = u_(n3(0, .15, -1) - n * (n3(0, .15, -1) @ n)); lado = np.cross(n, at_); P = [o - n * .003]
        for (ade, sal, cos_, sub), q in zip(dirs, (.34, .33, .33)): v = at_ * ade + n * sal + lado * cos_ + n3(0, 1, 0) * sub; P.append(P[-1] + v / max(1e-6, np.linalg.norm(v)) * l * q)
        k.mechon([hh(q) for q in P], np.array([g * .92, g, g * .74, g * .10]) * ke, funde=.0030 * ke, n=9); que.append((r.random() < .40 if quema is None else quema, baja))
    j = lambda a=.22: r.normal(0, a)
    if bajo:                                                                                           # lo que asoma debajo de un casco o de una capucha: la nuca, las patillas y unos pelos en la frente
        for fi, m, l in ((-18, 13, .050), (-32, 12, .044)):
            for th in np.linspace(122, 238, m): mechon(th + r.uniform(-4, 4), fi + r.uniform(-4, 4), ((.10, .10, j(.2), -1.0), (-.10, .14, j(.3), -1.0), (-.30, .30, j(.4), -.85)), l * r.uniform(.8, 1.2), .0082)
        for s in (1, -1):
            for th, fi, l in ((58, 12, .034), (64, 5, .036), (70, -4, .030), (104, -14, .034), (113, -18, .040)): mechon(s * th, fi, ((.10, .06, 0, -1), (.10, .06, j(.1), -1), (.25, .10, j(.2), -1)), l, .0060)
        for th, l in ((-34, .040), (-24, .050), (-13, .034), (6, .030), (17, .044), (29, .046)): mechon(th, 20, ((-.30, .40, j(.3), -.75), (-.50, .12, j(.4), -1.0), (-.30, .0, j(.5), -1.0)), l, .0050)
        return k, que
    reb = lambda q=.16: float(r.random() < q)                                                          # el que se queda parado
    for f_, m, l in ((37, 13, .066), (46, 14, .080), (56, 14, .090), (67, 11, .094)):                  # adelante: nace detrás de las gafas, sube y se va para atrás y a un lado
        for th in np.linspace(-68, 68, m): x = reb(); mechon(th + r.uniform(-4, 4), f_ - .10 * abs(th) + r.uniform(-3, 3), ((.30, .95, j(.25), .15), (1.0, .46 + .5 * x, j(.35) + .008 * th + .16, .04 + .3 * x), (1.0, .10 + .8 * x, j(.6) + .22, -.14 + .4 * x)), l * r.uniform(.72, 1.2), .0066 * r.uniform(.8, 1.3))
    for i in range(44): th = i * 137.5 % 360 - 180; x = reb(.2); mechon(th, 90 - 27 * math.sqrt((i + .5) / 44) * 1.25, ((.45, .85, j(.5), .0), (.95, .40 + .5 * x, j(.7), .0), (.90, .12 + .85 * x, j(.9), -.12 + .35 * x)), r.uniform(.060, .100), .0068 * r.uniform(.8, 1.3))
    for s in (1, -1):
        for f_, m, l in ((30, 15, .064), (44, 12, .076)):                                              # los costados, encima de la correa: abultan
            for th in np.linspace(37 if f_ < 40 else 50, 142, m): x = reb(); mechon(s * (th + r.uniform(-4, 4)), f_ + r.uniform(-4, 4), ((.45, .85, j(.25), .25), (.95, .55 + .4 * x, j(.35), -.08), (.75, .50 + .5 * x, j(.6), -.50 + .5 * x)), l * r.uniform(.8, 1.25), .0066 * r.uniform(.8, 1.25))
        for th, fi, l in ((62, 14, .038), (69, 22, .046), (76, 13, .048), (84, 22, .052), (92, 14, .054), (101, 21, .056), (109, 9, .056), (118, 18, .058), (127, 3, .056)): mechon(s * (th + r.uniform(-3, 3)), fi + r.uniform(-3, 3), ((.85, .20, 0, -.30), (.75, .34, j(.2), -.60), (.50, .72, j(.4), -.60)), l * r.uniform(.9, 1.25), .0066, True)      # debajo de la correa
        for th, fi in ((60, 3), (65, -2)): mechon(s * th, fi, ((.10, .10, 0, -1), (.10, .08, 0, -1), (.25, .02, 0, -1)), .030, .0054, True, quema=False)                                                                                                                                              # la patilla
    for th in np.linspace(112, 248, 15):                                                               # la coronilla y atrás, encima de la correa: caen
        for fi, l in ((66, .080), (53, .084), (41, .078)): x = reb(.12); mechon(th + r.uniform(-5, 5), fi + r.uniform(-5, 5), ((.50, .70, j(.35), -.10), (.50, .46 + .5 * x, j(.5), -.60 + .5 * x), (.20, .60, j(.7), -.80 + .6 * x)), l * r.uniform(.75, 1.2), .0070 * r.uniform(.85, 1.25))
    for th in np.linspace(130, 230, 13):                                                               # la nuca: se le abre
        for fi, l in ((20, .058), (2, .058), (-14, .052), (-29, .040)): mechon(th + r.uniform(-4, 4), fi + r.uniform(-4, 4), ((.30, .30, j(.25), -.70), (.10, .34, j(.4), -1.0), (-.20, .85, j(.6), -.65)), l * r.uniform(.85, 1.35), .0070, True)
    for th in (-56, -47, -38, -29, -20, -11, 8, 18, 27, 36, 46, 55): l = (.036 + .00072 * abs(th)) * r.uniform(.8, 1.25); mechon(th + r.uniform(-3, 3), 47 + r.uniform(-3, 3), ((-.40, .95, j(.2), .10), (-.95, .55, j(.4) - .006 * th, -.40), (-.55, .06, j(.4) - .008 * th, -1.0)), l, .0052 * r.uniform(.85, 1.2), True)      # lo que se le cae sobre las gafas
    return k, que
CORREA_G = ((.0600, .0560, .0655), (.0715, .0520, .0420), (.0800, .0440, .0080), (.0825, .0350, -.0300), (.0745, .0230, -.0680), (.0480, .0110, -.1000), (0, .0050, -.1150))      # por dónde da la vuelta la correa de las gafas, puestas en la frente (de su izquierda a la nuca)
def aplasta(q):
    """El pelo que queda debajo de la correa se pega al cráneo (en el sentido de la cabeza)."""
    P = C.curva(np.array(CORREA_G), 40); P = np.concatenate([P, P[::-1] * [-1, 1, 1]]); t, d = C.camino(q, P); O = n3(0, .030, -.014); E = n3(.0752, .0868, .0945); v = (q - O) / E; r = np.linalg.norm(v, axis=1); tope = 1 + mez(np.array([.050]), np.array([1.2]), sm(.0065, .0200, d))[:, 0]; return O + v / np.maximum(r, 1e-6)[:, None] * np.minimum(r, tope)[:, None] * E
def hebras(k, que, p, por=4, g0=.00118, dado=8, est=5):
    """Pelos finos encima de cada mechón, siguiéndolo: es lo que de cerca hace que sea pelo y no una masa."""
    r = np.random.default_rng(dado); hh, Rh, ke, loc = CA.marco(p.c, p.kc); ce = hh((0, .015, -.017)); V, N, T, K, n = [], [], [], [], 0
    for (P, g), (qm, _) in zip(k.G, que):
        t = u_(np.gradient(P, axis=0)); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); af = u_(P - ce); x = u_(np.cross(t, af)); y = np.cross(x, t); y = y * np.sign((y * af).sum(1))[:, None]; m = np.arange(len(P)) / (len(P) - 1); en = lambda A, u: np.stack([np.interp(u, m, A[:, c]) for c in range(3)], 1); to = r.uniform(0, 1)
        for _ in range(por):
            a = r.normal(0, .85); u0 = r.uniform(.02, .42); u1 = min(1.0, u0 + r.uniform(.45, .85)); u = np.linspace(u0, u1, est); pasa = max(0, r.normal(.004, .006)) * ke; gr = np.interp(u, m, g) * r.uniform(.86, 1.14) + .0006 * ke; ri = en(y, u) * math.cos(a) + en(x, u) * math.sin(a); Q = en(P, u) + ri * gr[:, None]; Q[-1] += t[-1] * pasa + (r.normal(0, .0030, 3) - n3(0, .0012, 0)) * ke; Q = hh((0, 0, 0)) + (aplasta(loc(Q)) * ke) @ Rh.T; d = u_(np.gradient(Q, axis=0)); la = u_(np.cross(d, ri)) * (g0 * r.uniform(.7, 1.35) * ke * np.interp(np.linspace(0, 1, est), [0, .35, 1], [.55, 1, .0]))[:, None]
            v = np.concatenate([np.stack([Q[:-1] - la[:-1], Q[:-1] + la[:-1]], 1).reshape(-1, 3), Q[-1:]]); V.append(v); N.append(np.concatenate([np.repeat(u_(ri * .85 + en(af, u) * .45), 2, 0)[:-1]])); T += [z for i in range(est - 2) for z in ((n + 2 * i, n + 2 * i + 1, n + 2 * i + 3), (n + 2 * i, n + 2 * i + 3, n + 2 * i + 2))] + [(n + 2 * est - 4, n + 2 * est - 3, n + 2 * est - 2)]; n += 2 * est - 1; c_ = mez(COBRE[0] * .82, COBRE[1], np.float64(np.clip(r.normal(.42 + .28 * (to - .5), .24), 0, 1))); w = np.concatenate([np.repeat(u[:-1], 2), u[-1:]]); kk = c_ * (.55 + .45 * sm(.0, .30, w))[:, None]; K.append(mez(kk, QUEMADO, .9 * qm * sm(.66, .92, w + r.normal(0, .06))))
    V, N, T, K = np.concatenate(V), np.concatenate(N), np.array(T, np.int32), np.concatenate(K); return V, N, G.derecho(V, N, T), np.clip(K, 0, 1), np.tile([.46, 0, .16, 0.0], (len(V), 1))
def pelo(p, grupo='pelo', deja=None):
    k, que = mechas(p); V, N, T, tg, tt = k.malla(.0022); hh, Rh, ke, loc = CA.marco(p.c, p.kc); V = hh((0, 0, 0)) + (aplasta(loc(V)) * ke) @ Rh.T; N = C.normales_de(V, T); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *COBRE, p.s0 + 600, ceniza=.10); i = np.clip(tg - 10, 0, len(que) - 1); qm = np.array([a for a, _ in que])[i] * (tg >= 10); K = mez(K, QUEMADO, .92 * qm * sm(.62, .86, tt + .06 * rn(V, 120, 3201))); K = mez(K, COBRE[1], .35 * sm(.10, .5, rn(loc(V) * [1, .3, 1], 260, 3202, 2)) * sm(.2, .5, tt)); Mb[:, 0] = .62 + .25 * qm * sm(.6, .9, tt); X = p.cabeza_pesos(V)
    p.mete('pelo', V, N, T, K, Mb, 'Head', 1900, 1, GR['pelo'], None, .014, .30, piso=.42, fina=2.3); v, n, t, c_, m = hebras(k, que, p); p.mete('pelo_fino', v[:4], n[:4], t[:1] * 0 + [[0, 1, 2]], c_[:4], m[:4], 'Head', 9999, 1, GR['pelo'], piso=.62, liviana=1.0, nivel=2); p.cercas['pelo_fino'] = (v, n, t, c_, m); return k, que
# ---------------------------------------------------------------- las gafas: un hueso en la nuca; girado hacia abajo las deja delante de los ojos
GAFAS_O, GAFAS_A = n3(0, .0, -.084), math.radians(20.0)
def gafas(p):
    hh, Rh, ke, _ = CA.marco(p.c, p.kc); S = f.rot((1, 0, 0), -GAFAS_A); en = lambda q: GAFAS_O + (np.asarray(q, float) - GAFAS_O) @ S.T; e = p.esq; e.agrega('gafas', 'Head', hh(GAFAS_O), p.Qp[p.post.i['Head']])
    def hace(fi):
        O_ = []; m = (9, 20)[fi]
        for s in (1, -1):
            Y = f.rot((0, 1, 0), math.radians(13) * s); B = np.stack([[1.0, 0, 0], [0, 0, 1.0], [0, -1.0, 0]], 1); o = n3(.0338 * s, -.0010, .0925); pon = lambda v: hh(en(o + (np.asarray(v) @ B.T) @ Y.T)); q = lambda P, c_, M, a=40: O_.append((pon(C.torno([(r_, y) for r_, y in P], m)[0]), C.torno(P, m)[2], c_, M, a))
            q([(.0205, -.0085), (.0268, -.0085), (.0282, -.0050), (.0270, -.0015), (.0292, .0004), (.0292, .0040), (.0262, .0066), (.0226, .0066), (.0216, .0030)] if fi else [(.0268, -.0085), (.0290, .0000), (.0286, .0045), (.0222, .0066), (.0214, .0020)], LATON, (.30, .92, 0, 0), 32); q([(.0272, -.0080), (.0300, -.0140), (.0318, -.0215), (.0300, -.0225)] if fi else [(.0272, -.0080), (.0318, -.0215)], CORREA[0] * .9, (.70, 0, .05, 0), 60)
            v, _, t = C.torno([(.0222, .0022), (.0190, .0046), (.0130, .0064), (.0060, .0073), (0, .0076)] if fi else [(.0222, .0024), (.0130, .0062), (0, .0076)], m); r_ = np.hypot(v[:, 0], v[:, 2]); a = np.arctan2(-v[:, 2], v[:, 0] * s); k_ = mez(c3(.90, .52, .13), c3(.42, .16, .035), sm(.004, .021, r_)); k_ = mez(k_, c3(1.0, .80, .42), .75 * sm(.75, .98, np.cos(a - 2.2)) * sm(.006, .014, r_) * sm(.0215, .017, r_)); O_.append((pon(v), t, k_, (.05, .15, .55, .10), 80))
            for b in np.linspace(0, 2 * math.pi, 7)[:-1] if fi else (): v, _, t = C.torno([(0, .0016), (.0012, .0013), (.0017, 0)], 6); O_.append((pon(v @ f.rot((0, 1, 0), 0).T + n3(math.cos(b) * .0277, .0036, math.sin(b) * .0277)), t, LATON_C, (.30, .9, 0, 0), 40))
            w = lambda x, y, z: hh(en((x * s, y, z))); v, t = C.loft(np.array([[w(.0600 + a * .3, y, .0820 - a), w(.0600 + a * .3, y, .0820 - a - .004), w(.0600 + a * .3, y - .0170, .0820 - a - .004), w(.0600 + a * .3, y - .0170, .0820 - a)] for a, y in ((.0, .0075), (.0120, .0085))])); O_.append((v, t, LATON * .85, (.35, .9, 0, 0), 30))
        P = np.array([hh(en(q)) for q in ((-.0085, .0030, .0935), (0, .0050, .0965), (.0085, .0030, .0935))]); q_ = C.tubo_malla(P, np.array([.0040, .0034, .0040]) * ke, (5, 8)[fi]); O_.append((q_[0], q_[2], LATON * .9, (.32, .9, 0, 0), 60)); return O_
    def correa_(n):
        P = C.curva(np.array(CORREA_G), n); P = np.concatenate([P, P[:-1][::-1] * [-1, 1, 1]]); D = u_((P - n3(0, .030, -.014)) / n3(.075, .087, .0945) ** 2); D[:, 1] *= .35; v, nn, t = C.correa(np.array([hh(q) for q in P]), D @ Rh.T, Rh @ n3(0, 1, 0), .0150 * ke, .0030 * ke, False); return v, nn, t, np.repeat(P, 4, 0)
    for fi in (0, 1):
        V, N, T, K, M = C.junta_piezas(hace(fi)); T = G.derecho(V, N, T); pie_ = (.62, 0, .06, 0); v, nn, t, P = correa_((7, 26)[fi]); lz = P[:, 2]; W = np.concatenate([p.tabla(len(V), gafas=1.0), p.tabla(len(v), gafas=sm(-.045, .050, lz), Head=1 - sm(-.045, .050, lz))]); kk = CORREA[0] * (1 + .25 * rn(v, (60, 160, 60), 41, 2))[:, None]; kk[1::4] = kk[2::4] = CORREA[1] * .95; X = (np.concatenate([V, v]), np.concatenate([N, nn]), np.concatenate([T, G.derecho(v, nn, t) + len(V)]), np.clip(np.concatenate([K, kk]), 0, 1), np.concatenate([M, np.tile(pie_, (len(v), 1))]), W)
        if fi: p.cercas['gafas'] = X
        else: p.mete('gafas', *X, 9999, 1, GR['pelo'], piso=.62, liviana=.55, nivel=None)
# ================================================================ el traje
CUERPO = dict(talle=talle, brazo=brazo, pierna=pierna)
MANCHA = c3(.118, .062, .044); ACIDO = c3(.135, .255, .066); ACIDO_C = c3(.400, .460, .190); SANGRE = c3(.165, .036, .030); TIZNE = c3(.070, .056, .052)
def cuero_viejo(V, N, T, tonos, s0, it=5, gasto=.80, mugre=.70, pelado=.45, asp=.60, raya=1.0):
    """Cuero de veinte años: grasa en manchas grandes, pelado donde roza, cuarteado y con el canto claro."""
    base, claro, honda = (np.asarray(x, float) for x in tonos); K, n1, n2, cv = manto(V, N, T, base, claro, honda, s0, it, gasto, .30); a, b = rn(V, 11, s0 + 3, 3), rn(V, 55, s0 + 4, 2); K = mez(K, base * [.56, .52, .52], mugre * sm(-.02, .34, a + .35 * b)); m1, m2 = rn(V, 27, s0 + 8, 3), rn(V, 54, s0 + 9, 2); K = mez(K, honda * [1.25, 1.2, 1.15], .50 * sm(.05, .36, m1 + .40 * m2)); K = mez(K, claro, .50 * sm(.12, .42, -m1 + .45 * m2)); K = mez(K, claro * [1.04, 1.0, .94], pelado * sm(.06, .40, -a + .55 * b) * (.35 + .65 * sm(.46, .60, cv)))
    K = mez(K, claro * [1.24, 1.25, 1.26], .82 * sm(.550, .69, cv)); g = cel(V, 82, s0 + 5); K = mez(K, honda, .50 * raya * sm(.12, .02, g[:, 1] - g[:, 0]) * sm(-.15, .30, a)); r = rn(V * [1, .22, 1], 120, s0 + 6, 2); K = mez(K, claro * 1.05, .30 * raya * sm(.40, .62, r) * sm(-.3, .2, n1)); M = np.stack([np.clip(asp + .16 * a - .12 * sm(.52, .7, cv), .3, 1), 0 * a, 0 * a + .03, 0 * a], 1); return np.clip(K, 0, 1), M, cv, n1
def lana(V, N, T, tonos, s0, it=4, gasto=.55):
    K, n1, n2, cv = manto(V, N, T, *tonos, s0, it, gasto, .55); h = rn(V * [1, .30, 1], 210, s0 + 7, 2); return np.clip(K * (1 + .13 * h)[:, None], 0, 1), np.tile([.92, 0, .08, 0.0], (len(V), 1)), cv, n1
def sin_islas(V, T, *A, minimo=.03):
    """Saca los pedacitos que quedan sueltos al cortar un borde roto."""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    m = len(V); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); c = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (m, m)), directed=False)[1]; a = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); S = np.bincount(c[T[:, 0]], a, c.max() + 1); q = S[c[T[:, 0]]] > minimo * S.max(); T = T[q]; us = np.unique(T); j = np.full(m, -1); j[us] = np.arange(len(us)); return (V[us], j[T].astype(np.int32), *[x[us] for x in A])
def cose(p, nombre, esculpe, meta, grupo, s0, h=.0048, pinta=None, pliega=None, corta=None, mover=None, pesos='mangas', fina=1.9, atr=None, **k):
    """Algo cosido: se esculpe, se arruga, se pinta y se ata al cuerpo. `pinta(V, N, T, tg, s0)` da (K, M, cv, n1), `corta(V, tg)` lo que queda (positivo), `mover(V, N, tg)` el último empujón a la forma."""
    c = p.masa(); esculpe(c); V, N, T, tg = c.malla(h); tg = np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)
    if pliega: V, N = C.pliega(V, N, T, pliega(c), 1.0, p.s0 + s0)
    if mover: V = mover(V, N, tg); N = C.normales_de(V, T)
    K, M, cv, n1 = pinta(V, N, T, tg, p.s0 + s0); W = pesos(V) if callable(pesos) else parejo_(p, V, T, tg, c) if pesos == 'mangas' else p.torso_pesos(V, c) if pesos == 'torso' else p.carne_pesos(V, c, None if pesos == 'carne' else list(pesos))
    if corta: V, T, N, K, W, M = sin_islas(*C.recorta(V, T, corta(V, tg), N, K, W, M)); N = u_(N)
    p.mete(nombre, V, N, T, K, M, W, meta, k.pop('parte', 0), GR[grupo], **{'fina': fina, 'piso': .34, 'color': .016, 'liviana': .30, **k}); return V, W, c
def parejo_(p, V, T, tg, c): return G.parejo(np.where(p.es_manga(V, tg)[:, None], p.carne_pesos(V, c), p.torso_pesos(V, c)), T)
def duro(p, nombre, hace, hueso, grupo, **k):
    """Lo hecho de piezas sueltas (latón, vidrio, hebillas): `hace(0)` para jugar, `hace(1)` con todo su detalle para el nivel de cerca. `hueso`: un nombre o una función de los puntos."""
    V, N, T, K, M = C.junta_piezas(hace(1)); p.cercas[nombre] = (V, N, G.derecho(V, N, T), np.clip(K, 0, 1), M, hueso(V) if callable(hueso) else p.tabla(len(V), **{hueso: 1.0})); V, N, T, K, M = C.junta_piezas(hace(0)); return p.mete(nombre, V, N, T, K, M, hueso(V) if callable(hueso) else hueso, 9999, k.pop('parte', 10), GR[grupo], **{'piso': .5, 'liviana': .5, 'color': .02, **k})
def ejes(x, y): x, y = u_(x), u_(y); z = u_(np.cross(x, y)); return np.stack([u_(np.cross(y, z)), y, z], 1)
def pon(O, o, R_=None): return [(np.asarray(v) @ (np.eye(3) if R_ is None else R_).T + o, *q) for v, *q in O]
def hebilla(ancho, alto, g, fi, col=LATON): O = R.marco_metal(ancho, alto, g, col, LATON_C, (.32, .90, 0, 0)); return O if fi else O[:1]
def lado(p, V): return np.where(V[:, 0] > p.J('spine_02')[0], 1, -1)
def a_lo(p, V, a, b): return np.where(lado(p, V) > 0, p.a_lo_largo(V, f'{a}_l', f'{b}_l'), p.a_lo_largo(V, f'{a}_r', f'{b}_r'))
MANGA = {-1: .90, 1: .56}                                                                              # hasta dónde llega cada manga de la casaca (la izquierda está arrancada)
def casaca(p, M):
    """El cuerpo de la casaca de cuero: ceñida, con su costura en la espalda y en la sisa, la V del pecho, una manga hasta el codo y la otra arrancada a medio brazo."""
    e, w = p.e, p.w; up = lambda q: p.c.giro_w(q)
    def esculpe(c):
        m = c.m; M.masa('t', .0165, .05, 0, en=c); c.huevo(w('spine_03', (0, 1.375, -.078)), n3(.128, .110, .050) * e, up('spine_03'), k=.05); c.cap(w('spine_01', (0, .985, -.004)), w('spine_01', (0, 1.06, -.002)), .117 * e, .112 * e, k=.04, chata=(up('spine_01')[:, 2], 1.22))
        for s, t in MANGA.items():
            U = c.giro_m('upperarm', s); c.huevo(m('upperarm', (.004, .03, 0), s), n3(.0640, .080, .0650) * e, U, k=.045, tag=1); c.cap(m('upperarm', (0, .06, 0), s), m('upperarm', (0, t + .05, 0), s), .0590 * e, (.0535 if s < 0 else .0600) * e, k=.03, tag=1); c.cap(m('upperarm', (0, t - .20, 0), s), m('upperarm', (0, t + .30, 0), s), .034 * e, (.0520 if s < 0 else .0600) * e, k=.002, op=QUITA, tag=4)
            A = [m('upperarm', (math.cos(a) * .066, .02 + .10 * max(0, -math.cos(a)), math.sin(a) * .070), s) for a in np.linspace(0, 2 * math.pi, 25)]; c.tubo(A, .0024 * e, k=.0030, op=QUITA)                                                     # la sisa
        c.cap(w('spine_03', (0, 1.535, .020)), w('spine_03', (0, 1.330, .150)), .0800 * e, .0260 * e, k=.010, op=QUITA, tag=4); c.tubo([w('spine_03', (0, 1.46, -.150)), w('spine_03', (0, 1.36, -.146)), w('spine_02', (0, 1.22, -.128)), w('spine_01', (0, 1.03, -.118))], .0030 * e, k=.004, op=QUITA)
    def corta(V, tg):
        t = a_lo(p, V, 'upperarm', 'lowerarm'); s = lado(p, V); an = rn(V, 24, p.s0 + 77, 2) * .5 + rn(V, 60, p.s0 + 78, 1) * .22; man = np.where(s < 0, MANGA[-1] - t + .012 * an, MANGA[1] - t + .24 * an) * .27; dentro = np.abs(V[:, 0] - p.J('spine_02')[0]) > .155 * e; return np.where(dentro & (t > .2), man, np.minimum(.06, V[:, 1] - (M.yc - .014 * e)))
    def pinta(V, N, T, tg, s0):
        K, Mm, cv, n1 = cuero_viejo(V, N, T, CUERO, s0); y = V[:, 1] / e; K = mez(K, CUERO[1] * [1.14, 1.11, 1.06], .72 * sm(1.33, 1.45, y + .03 * n1) * sm(.05, .60, N[:, 1])); K = mez(K, TIZNE, .42 * sm(.12, .42, rn(V, 13, s0 + 21, 3) + .5 * sm(1.25, 1.05, y) - .15)); t = a_lo(p, V, 'upperarm', 'lowerarm'); K = mez(K, TIZNE, .75 * sm(.17, .02, MANGA[1] - t + .05 * n1) * (lado(p, V) > 0) * (tg == 1)); K[tg == 4] = CUERO[2] * .55; return K, Mm, cv, n1
    return cose(p, 'casaca', esculpe, 1500, 'propio_torso', 200, h=.0050, pinta=pinta, corta=corta, zona=0, piso=.32, pliega=lambda c: [q for s, t in MANGA.items() for q in ((c.m('upperarm', (0, .16, 0), s), c.m('upperarm', (0, t, 0), s), .062, .0062, .036, .9),)] + [(p.w('spine_01', (0, 1.03, 0)), p.w('spine_02', (0, 1.20, 0)), .150, .0065, .044, .7), (p.w('spine_02', (.055, 1.20, .02), 1), p.w('clavicle', (.150, 1.41, .02), 1), .085, .0055, .040, .8), (p.w('spine_02', (.055, 1.20, .02), -1), p.w('clavicle', (.150, 1.41, .02), -1), .085, .0055, .040, .8)])
CUELLO = dict(b=((0, 1.470, -.098), (.062, 1.472, -.084), (.090, 1.462, -.030), (.087, 1.446, .024), (.077, 1.424, .064), (.054, 1.388, .098)),             # de dónde nace, el doblez y el canto: medio cuello, de la nuca al pecho
              d=((0, 1.552, -.110), (.070, 1.555, -.091), (.103, 1.550, -.030), (.104, 1.543, .026), (.096, 1.520, .074), (.062, 1.412, .117)),
              c=((0, 1.624, -.128), (.080, 1.628, -.106), (.124, 1.612, -.038), (.150, 1.576, .022), (.198, 1.474, .088), (.078, 1.404, .126)))
def cuello(p, V0, W0):
    """El cuello de la casaca: alto en la nuca y a los lados, y adelante doblado, con las dos solapas caídas y su punta. Es lo primero de su silueta."""
    e = p.e; wf = R.cose_de(p, V0, W0)
    def hace(fi):
        k1, k2, nv = ((11, 4, 5), (17, 6, 11))[fi]
        def f_(L): L = np.array(L, float); a = C.curva(L[:5], k1); b = C.curva(L[3:], 40); b = b[int(np.linalg.norm(b - L[4], axis=1).argmin()):]; P = np.concatenate([a[:-1], b[np.linspace(0, len(b) - 1, k2).round().astype(int)]]); return np.concatenate([(P * [-1, 1, 1])[::-1][:-1], P])
        A, D, B = f_(CUELLO['b']), f_(CUELLO['d']), f_(CUELLO['c']); n = len(A); v = (np.array([0, .32, .56, .86, 1]) if not fi else np.sort(np.r_[np.linspace(0, 1, nv - 1), .86]))[:, None, None]; X = A[None] * (1 - v) * (1 - 2 * v) + D[None] * 4 * v * (1 - v) + B[None] * v * (2 * v - 1); af = u_((B - A) * [1, 0, 1] + (A - [0, 0, -.03]) * [1, 0, 1] * .4); on = rn(np.stack([np.arange(n) / n * 9, 0 * A[:, 0], 0 * A[:, 0]], 1), 1, 5, 2); X[..., 1] += (v[..., 0] ** 2) * (.009 * on)[None]; X = X.transpose(1, 0, 2)
        Q = np.array([p.w('spine_03', q) for q in X.reshape(-1, 3)]); NN = C.normales_de(Q, C.caras(n, nv)[1]).reshape(n, nv, 3); Q = Q.reshape(n, nv, 3); NN = NN * np.sign((NN[:, :2] * np.array([p.c.giro_w('spine_03') @ q for q in af])[:, None]).sum(-1).mean()); g = .0040 * e; an = np.concatenate([Q + NN * g, (Q - NN * g)[:, ::-1]], 1); V, T = C.loft(an); return V, T, np.tile(np.r_[v.ravel(), v.ravel()[::-1]], n), np.tile(np.r_[np.ones(nv), np.zeros(nv)], n), np.repeat(np.abs(np.linspace(-1, 1, n)), 2 * nv)
    for fi in (1, 0):
        V, T, v, fu, a = hace(fi); V_, N, T, q = C.cantos(V, T, 50, np.stack([v, fu, a], 1)); K, Mm, cv, n1 = cuero_viejo(V_, N, T, tuple(x * 1.10 for x in CUERO), p.s0 + 220, 1 + fi); de = q[:, 1] < .5; K = mez(K, mez(CUERO[2] * .9, CUERO[1] * [.74, .70, .65] * (1 + .34 * n1)[:, None], sm(.10, .62, q[:, 0])), .92 * de); K = mez(K, DELANTAL[1] * [1.02, .97, .90] * (1 + .25 * n1)[:, None], .86 * sm(.88, .94, q[:, 0]) + .35 * sm(.95, 1.0, q[:, 2]) * (q[:, 0] < .90)); K = mez(K, CUERO[2], .75 * sm(.030, .012, np.abs(q[:, 0] - .84)) * (fi == 1)); W = wf(V_); i = p.esq.i; k = (.30 * sm(.2, 1, q[:, 0]) * sm(.80, .50, q[:, 2]))[:, None]; W = W * (1 - k) + p.tabla(len(V_), neck_01=1.0) * k
        if fi: p.cercas['cuello'] = (V_, N, G.derecho(V_, N, T), K, Mm, W)
        else: p.mete('cuello', V_, N, T, K, Mm, W, 9999, 0, GR['propio_torso'], piso=.45, liviana=.50, color=.02)
def camisa(p, M):
    """La camisa de lino: lo que asoma en la V del pecho, con su cuello abierto, y las mangas sueltas y remangadas en el codo."""
    e, w = p.e, p.w
    def pecho(c):
        M.masa('t', .0095, .05, 0, en=c); c.cap(w('spine_03', (0, 1.545, .010)), w('spine_03', (0, 1.375, .135)), .0600 * e, .0150 * e, k=.006, op=QUITA, tag=4)
        for s in (1, -1): c.tubo([w('spine_03', q, s) for q in ((.066, 1.490, -.030), (.072, 1.478, .020), (.056, 1.448, .066), (.032, 1.408, .100), (.012, 1.374, .120))], n3(.0070, .0085, .0095, .0085, .0050) * e, k=.006, tag=3)
    pl = lambda V, N, T, tg, s0: (lambda q: (np.where((tg == 4)[:, None], LINO[2] * .5, mez(q[0], c3(.330, .270, .215), .55 * sm(.02, .5, rn(V, 15, s0 + 31, 3)))), *q[1:]))(lana(V, N, T, LINO, s0))
    cose(p, 'camisa_pecho', pecho, 190, 'propio_torso', 240, h=.0042, pinta=pl, corta=lambda V, tg: np.minimum.reduce([.105 * e - np.abs(V[:, 0] - p.J('spine_03')[0]), V[:, 1] - w('spine_03', (0, 1.300, .1))[1], w('spine_03', (0, 1.500, 0))[1] - V[:, 1], (V - w('spine_03', (0, 1.40, -.035))) @ p.c.giro_w('spine_03')[:, 2]]), pesos='torso', piso=.45)
    for l, s in (('l', 1), ('r', -1)):
        t0 = MANGA[s] - (.16 if s > 0 else .10)
        def manga_(c):
            m = c.m; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.cap(m('upperarm', (0, t0 - .06, 0), s), m('upperarm', (0, 1.0, 0), s), .0480 * e, .0500 * e, k=.02, tag=1); c.huevo(m('lowerarm', (.0, .0, -.004), s), n3(.0500, .052, .0500) * e, A, k=.02, tag=1); s > 0 and c.huevo(m('upperarm', (-.004, .80, -.010), s), n3(.0560, .070, .0560) * e, U, k=.03, tag=1)
            for t, r_, g in ((.045, .0470, .0120), (.120, .0465, .0125)): c.tubo([m('lowerarm', (math.cos(a) * r_, t + .018 * math.sin(a + 1.0) + .010 * math.sin(3 * a), math.sin(a) * r_), s) for a in np.linspace(0, 2 * math.pi, 19)], g * e, k=.004, tag=3)
            c.cap(m('lowerarm', (0, .06, 0), s), m('lowerarm', (0, .36, 0), s), .0365 * e, .0400 * e, k=.004, op=QUITA, tag=4)
        cose(p, f'camisa_{l}', manga_, 230 if s < 0 else 330, 'propio_torso', 246 + s, h=.0042, pinta=pl, corta=lambda V, tg: np.maximum(p.a_lo_largo(V, f'upperarm_{l}', f'lowerarm_{l}') - t0, .0) * .27 - .001, pesos=[f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}'], piso=.45, pliega=lambda c: [(c.m('upperarm', (0, t0, 0), s), c.m('upperarm', (0, 1.02, 0), s), .056, .0062, .024, 1.1), (c.m('lowerarm', (0, -.02, 0), s), c.m('lowerarm', (0, .16, 0), s), .056, .0030, .016, .8)])
# ---- el delantal y la bandolera
def cinta(p, P, campo, ancho, off, n, nu=3, comba=.0, cerrada=False, grueso=.0045):
    """Una correa que sigue el cuerpo por P (figura de pie: (hueso, x, y, z)). Da V, T, por dónde va (0 a 1), el costado (-1 a 1) y, por fila, el lugar, hacia afuera y hacia adelante."""
    Q = np.array([p.w(*q[:1], q[1:]) for q in P]); Q = np.concatenate([Q[-3:], Q, Q[:3]]) if cerrada else Q; m = len(P); q = C.curva(Q, 160); q = pega(q, campo, off, 26)
    if cerrada: L = np.linalg.norm(q[:, None] - np.array([Q[3], Q[3 + m]])[None], axis=2); a = int(L[:80, 0].argmin()); z = 80 + int(L[80:, 1].argmin()); q = q[a:z + 1]; q[-1] = q[0]
    from scipy.ndimage import gaussian_filter1d as gf
    for _ in range(2): q = gf(q, 2.2, axis=0, mode='wrap' if cerrada else 'nearest'); q = pega(q, campo, off, 6)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; x = np.linspace(0, l[-1], n + (1 if cerrada else 0)); q = np.stack([np.interp(x, l, q[:, k]) for k in range(3)], 1); q = q[:-1] if cerrada else q; N = gf(campo(q)[1], 1.5, axis=0, mode='wrap' if cerrada else 'nearest'); t = u_(np.roll(q, -1, 0) - np.roll(q, 1, 0)) if cerrada else u_(np.gradient(q, axis=0)); N = u_(N - t * (N * t).sum(1)[:, None]); lad = u_(np.cross(t, N)); y = np.linspace(-1, 1, nu)
    F = np.stack([q + lad * (ancho / 2 * a) + N * (grueso + comba * (1 - a * a)) for a in y] + [q + lad * (ancho / 2 * a) - N * .001 for a in y[::-1]], 1); k = F.shape[1]; V = F.reshape(-1, 3); T = []
    for i in range(n if cerrada else n - 1):
        for j in range(k): a, b_, c_, d_ = i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k; T += [(a, b_, c_), (a, c_, d_)] if j < nu - 1 or j in (nu - 1, k - 1) else []
    T = np.array(T, np.int32); Nn = C.normales_de(V, T); T = T if (Nn.reshape(n, k, 3)[:, :nu].mean(1) * N).sum() > 0 else T[:, ::-1]; return V, T, np.repeat(np.arange(n) / max(1, n - (0 if cerrada else 1)), k), np.tile(np.r_[y, y[::-1]], n), q, N, t
def pinta_correa(V, u, y, s0, fi, tono=CORREA, puntadas=True):
    K = mez(tono[0], tono[1], np.clip(.25 + .55 * rn(V, 38, s0, 2) + .5 * sm(.70, 1.0, np.abs(y)), 0, 1)); K = mez(K, tono[2], .55 * sm(.0, .45, rn(V, 17, s0 + 1, 3))); return K
def delantal_peto(p, M, campo, V0, W0):
    """El peto del delantal: cuero quemado y manchado de ácidos, con sus dos tirantes y sus hebillas de latón."""
    e = p.e; wf = R.cose_de(p, V0, W0); y0, y1 = 1.022, 1.352
    def red(nu, nv, off):
        b, a = np.meshgrid(np.linspace(0, 1, nv), np.linspace(-1, 1, nu)); a, b = a.ravel(), b.ravel(); an = np.interp(b, [0, .25, .7, 1], [.128, .132, .110, .092]) + .0030 * ondas(b, 9, 3); y = y0 + (y1 - y0) * b - .010 * (1 - a * a) * sm(.7, 1, b) + .004 * ondas(a, 3, 4) * (b > .9); x = a * an; h = ['spine_01' if q < 1.11 else 'spine_02' if q < 1.24 else 'spine_03' for q in y]; P = np.array([p.w(h_, (x_, y_, .085 + .085 * math.sqrt(max(0, 1 - (x_ / .16) ** 2)))) for h_, x_, y_ in zip(h, x, y)])
        for _ in range(26): d_, _n = campo(P); P = P - p.c.giro_w('spine_02')[:, 2] * np.clip(d_ - off, -.02, .02)[:, None] * .85
        return P, a, b, C.caras(nu, nv)[1]
    for fi in (1, 0):
        nu, nv = ((9, 9), (22, 28))[fi]; V, a, b, T = red(nu, nv, .0055 * e); N = C.normales_de(V, T); si = np.sign((N @ p.c.giro_w('spine_02')[:, 2]).mean()); T = T if si > 0 else T[:, ::-1]; N = N * si; hu = rn(np.stack([a * 2.2, b * 2.6, 0 * a], 1), 1, 8, 3); V = V + N * (.0042 * e * hu * (.3 + .7 * (np.abs(a) < .95)))[:, None]; N = C.normales_de(V, T); K, Mm, cv, n1 = cuero_viejo(V, N, T, DELANTAL, p.s0 + 260, 1 + 2 * fi, pelado=.55); K = mancha_delantal(K, V, p.s0, a, 1 - b); K = mez(K, DELANTAL[1] * 1.15, .7 * sm(.93, 1.0, np.maximum(np.abs(a), b))); K = mez(K, DELANTAL[2] * .7, .55 * fi * sm(.022, .006, np.abs(np.maximum(np.abs(a), b) - .90))); W = wf(V)
        if fi: p.cercas['peto'] = (V, N, T, K, Mm, W)
        else: p.mete('peto', V, N, T, K, Mm, W, 9999, 0, GR['propio_torso'], piso=.55, liviana=.5, color=.02)
    T_ = {s: [('spine_03', s * .082, 1.318, .13), ('spine_03', s * .094, 1.380, .115), ('spine_03', s * .098, 1.440, .070), ('spine_03', s * .092, 1.486, .0), ('spine_03', s * .078, 1.478, -.070), ('spine_03', s * .064, 1.440, -.115)] for s in (1, -1)}
    def tir(fi):
        O_ = []
        for s in (1, -1):
            V, T, u, y, q, N, t = cinta(p, T_[s], campo, .026 * e, .0030 * e, (8, 26)[fi], (2, 3)[fi], .0008, grueso=.0038 * e); O_.append((V, T, pinta_correa(V, u, y, p.s0 + 270, fi), (.58, 0, .02, 0), 45)); k = (1, 4)[fi]; o, z, x = q[k], N[k], u_(np.cross(t[k], N[k])); O_ += pon(hebilla(.036 * e, .034 * e, .0032 * e, fi), o + z * .0065 * e, np.stack([x, np.cross(z, x), z], 1))
            for g in ((.028, .30),) if fi else (): v, _, tt = C.torno([(0, .0030), (.0030, .0024), (.0045, 0)], 8); O_.append((v @ np.stack([x, z, np.cross(x, z)], 1).T + q[0] + z * .005, tt, LATON_C, BRONCE, 40))
        return O_
    duro(p, 'tirantes', tir, wf, 'propio_torso', piso=.62, liviana=.5)
def mancha_delantal(K, V, s0, a, baja):
    """Lo que le cayó encima en veinte años: quemaduras, ácido que lo dejó blanco, una mancha vieja de sangre y tizne. `a`: el costado (-1 a 1), `baja`: 0 arriba, crece hacia abajo."""
    n1, n2 = rn(V, 12, s0 + 280, 3), rn(V, 40, s0 + 281, 2); K = mez(K, MANCHA, .62 * sm(.20, .48, n1 + .3 * n2)); q = cel(V, 13, s0 + 282); an = q[:, 0] + .10 * n2; K = mez(K, TIZNE, .88 * sm(.40, .28, an) * (q[:, 2] > .55)); K = mez(K, DELANTAL[1] * [1.15, .98, .80], .55 * sm(.05, .0, np.abs(an - .42)) * (q[:, 2] > .55)); z = cel(V, 9.5, s0 + 283); g = z[:, 0] + .16 * n2; q = z[:, 2] > .42; K = mez(K, ACIDO_C, .60 * sm(.40, .33, g) * q); K = mez(K, ACIDO, .86 * sm(.34, .24, g) * q); z = cel(V, 26, s0 + 284); K = mez(K, ACIDO, .75 * sm(.34, .18, z[:, 0]) * (z[:, 2] > .78)); return K      # el ácido verde: dos o tres charcos con el borde claro, y gotas
VIDRIOS = (c3(.095, .500, .170), c3(.860, .400, .055), c3(.800, .170, .050), c3(.400, .640, .095), c3(.860, .560, .100), c3(.080, .300, .760))                                    # verde, ámbar, brasa, lima, oro, azul
def vial(r, h, col, fi, dado=1, brillo=.130, nivel_=.12):
    """Un frasco con su corcho y su aro de latón: Y arriba, el medio en el origen. El líquido llega hasta `nivel_` y arriba queda el vidrio vacío."""
    m = (7, 13)[fi]; q = np.random.default_rng(dado); P = [(0, -.50), (.74, -.50), (.96, -.45), (1, -.38), (1, nivel_), (1, .20), (.90, .27), (.52, .335), (.48, .40)] if fi else [(0, -.50), (.92, -.48), (1, nivel_), (.94, .22), (.50, .34)]; P = np.array(P) * [r, h]; v, _, t = C.torno([tuple(x) for x in P], m); y = v[:, 1] / h; a = np.arctan2(v[:, 2], v[:, 0]); lu = sm(.55, .95, np.cos(a - 1.9)); so = sm(.2, .95, np.cos(a + 1.2)); vac = c3(.250, .275, .240)
    K = mez(col * .62, np.minimum(col * 1.18 + .05, 1), sm(-.50, .05, y + .06 * rn(v, 90, dado, 2))); K = mez(K, col * .40, .55 * so); K = np.where((y > nivel_ + .01)[:, None], mez(vac, vac * .5, .6 * so), K); K = mez(K, c3(.82, .88, .80), (.20, .34)[fi] * sm(.35, .95, lu) * sm(-.46, -.36, y) * sm(.30, .20, y)); em = brillo * (y <= nivel_ + .01) * (1 - .5 * so); Mm = np.stack([np.full(len(v), .07), 0 * y, np.full(len(v), .55), em], 1); O_ = [(v, t, np.clip(K, 0, 1), Mm, 60)]
    if fi: w, _, x = C.torno([(r * .955, h * (nivel_ + .004)), (0, h * (nivel_ + .008))], m); O_.append((w, x, np.minimum(col * 1.3 + .08, 1), (.10, 0, .4, brillo * 1.4), 60)); O_[0] = (v, t, np.clip(K, 0, 1), Mm, 60)
    w, _, x = C.torno([(r * .50, h * .325), (r * .66, h * .335), (r * .66, h * .395), (r * .52, h * .41)] if fi else [(r * .66, h * .325), (r * .66, h * .40), (0, h * .405)], m); O_.append((w, x, LATON, BRONCE, 35)); w, _, x = C.torno([(r * .46, h * .39), (r * .50, h * .47), (r * .44, h * .50), (0, h * .50)] if fi else [(r * .48, h * .39), (r * .44, h * .50), (0, h * .50)], (5, 8)[fi]); O_.append((w, x, c3(.520, .385, .235) * (1 + .25 * rn(w, 160, dado + 9, 2))[:, None], (.88, 0, .05, 0), 45)); return O_
BANDA = [('spine_01', -.130, 1.088, .055), ('spine_01', -.098, 1.118, .100), ('spine_02', -.050, 1.178, .125), ('spine_02', .006, 1.242, .130), ('spine_03', .058, 1.308, .120), ('spine_03', .104, 1.386, .095), ('spine_03', .134, 1.452, .045), ('spine_03', .140, 1.482, -.015), ('spine_03', .118, 1.450, -.090), ('spine_03', .070, 1.370, -.130), ('spine_02', .010, 1.255, -.130), ('spine_01', -.060, 1.150, -.110), ('spine_01', -.118, 1.095, -.075), ('spine_01', -.146, 1.075, -.010)]
FRASCO_T = (.098, .139, .180, .221, .262, .303)                                                        # por dónde de la bandolera va cada frasco
def bandolera(p, campo, wf, grupo='propio_torso', off=.0092, nombre='bandolera'):
    """La correa cruzada con sus seis frascos: de la cadera derecha al hombro izquierdo. Los frascos van en un hueso con resorte: llegan tarde."""
    e = p.e; sitios = []
    def hace(fi):
        V, T, u, y, q, N, t = cinta(p, BANDA, campo, .046 * e, off * e, (34, 60)[fi], (2, 3)[fi], .0014, True, grueso=.0055 * e); O_ = [(V, T, pinta_correa(V, u, y, p.s0 + 300, fi), (.55, 0, .02, 0), 40)]; n = len(q); sitios.clear()
        if fi: W_, T2, u2, y2, *_ = cinta(p, BANDA, campo, .0385 * e, (off + .0058) * e, 60, 2, 0, True, grueso=.0007 * e); O_.append((W_, T2, CORREA[0] * .80, (.6, 0, 0, 0), 40))
        for k, (x, col) in enumerate(zip(FRASCO_T, VIDRIOS)):
            i = x * n; a = int(i); o = q[a] + (q[(a + 1) % n] - q[a]) * (i - a); z, d = N[a], t[a]; g = math.radians(8 * math.sin(k * 2.4)); ar = u_(np.cross(z, d)); ar = ar * np.sign(ar[1]); ar = u_(ar * math.cos(g) + d * math.sin(g)); B = np.stack([u_(np.cross(ar, z)), ar, z], 1); r = .0188 * e; h = .108 * e; c_ = o + z * (.0058 * e + r * .92) + ar * .010 * e; sitios.append((c_, ar, col)); O_ += pon(vial(r, h, col, fi, 40 + k), c_, B)
            m = (7, 13)[fi]; w, _, x_ = C.torno([(r * 1.02, -.030 * e), (r * 1.15, -.029 * e), (r * 1.15, -.006 * e), (r * 1.02, -.005 * e)] if fi else [(r * 1.13, -.030 * e), (r * 1.13, -.006 * e)], m); O_ += pon([(w, x_, CORREA[1] * .78, (.6, 0, 0, 0), 40)], c_, B)
        a = int(.60 * n); o, z, x = q[a], N[a], u_(np.cross(t[a], N[a])); O_ += pon(hebilla(.060 * e, .050 * e, .0046 * e, fi), o + z * .0085 * e, np.stack([x, np.cross(z, x), z], 1)); return O_
    hace(0); a, z = sitios[5][0], sitios[0][0]; hb = 'cuelga_frascos_1'
    if hb not in p.esq.i: p.esq.cadena('cuelga_frascos', 'spine_03', np.array([a, z])); p.cuelgan['cuelga_frascos'] = dict(rigidez=170, peso=1.2, viento=.0, freno=.55)
    from scipy.spatial import cKDTree
    kd = cKDTree(np.array([s_[0] for s_ in sitios])); arr = np.array([s_[0] for s_ in sitios]); afu = [u_(np.cross(s_[1], a - z)) for s_ in sitios]; afu = np.array([v * np.sign(v @ (arr.mean(0) - p.J('spine_02'))) for v in afu]); Wc = wf(arr); Wc = np.pad(Wc, ((0, 0), (0, p.nb - Wc.shape[1])))
    def pesos(V):
        W = wf(V); W = np.pad(W, ((0, 0), (0, p.nb - W.shape[1]))); d, j = kd.query(V); al = ((V - arr[j]) * afu[j]).sum(1); k = (d < .062 * e) & (al > -.0195 * e); W[k] = Wc[j[k]] * .45; W[k, p.esq.i[hb]] = .55; return W
    duro(p, nombre, hace, pesos, grupo, piso=.66, liviana=.42, color=.03); return [(c_.copy(), ar, col) for c_, ar, col in sitios]
# ---- los faldones
def faldones(p, M):
    """La casaca abierta y rota hasta media pierna, y encima el delantal. Se cortan y caen una vez; en los clips los mueve el molde del ropero (`tela_falda_a..h`)."""
    e = p.e; r_ = RO.Ropero(p, M); q = r_.falda('casaca', .425 * e, .205, 8, .034, g=.016, off=.012, nu=132, nv=42, dado=6, cadera=.004); t = R.Tela(q, 2, arrugas=.0060, s0=p.s0 + 5); V, u, v, h, s_ = t.V, t.u, t.v, t.h, t.s; du = np.minimum(u, 1 - u); la = s_.max()
    rg = rn(np.stack([s_ * 22, h * 7, 0 * h], 1), 1, 41, 2); g = h - R.filo(s_, 12, .085, .150, .22) - .012 * rg; g = np.minimum(g, (du - (.076 + .030 * v)) * 1.2 + .006 * rg); g = np.minimum(g, (np.abs(u - .505) - .052 * sm(.16, 1.0, v) + .002) * 1.2 + .012 * sm(.22, .10, v))      # el ruedo roto, abierta adelante y el tajo de atrás
    for x, al, an in ((.185, .20, .016), (.30, .29, .020), (.395, .17, .014), (.62, .24, .018), (.725, .33, .022), (.83, .19, .016)): g = np.minimum(g, (np.abs(u - x - .010 * np.sin(h * 24 + x * 40)) * la - an * np.clip(1 - h / al, 0, 1) - np.where(h < al, 0, 9) * 0) + np.where(h < al, 0, 1.0))      # los desgarrones
    ce = cel(np.stack([s_ * 9, h * 9, 0 * h], 1), 1, 44); g = np.minimum(g, (ce[:, 0] - .17 - .05 * rg) * .10 + np.where((ce[:, 2] > .72) & (h < .30) & (h > .10), 0, 1.0)); K = t.pinta(*CUERO, p.s0 + 320, .8, (22, 5), ruedo=c3(.205, .150, .108), r_alto=.17, r_f=.75); K2, Mm, _, _ = cuero_viejo(V, t.N, t.T, CUERO, p.s0 + 330, 4); K = K * .45 + K2 * .55; K = mez(K, TIZNE, .55 * sm(.080, .020, g) * sm(.42, .20, h)); K = mez(K, TIZNE, .30 * sm(.10, .5, rn(V, 9, p.s0 + 331, 3)) * sm(.5, .1, h)); K = mez(K, CUERO[1] * [1.20, 1.18, 1.16], .88 * sm(.032, .010, g))
    v_, n_, t_, k_, m_, uv = t.corta(g, K, Mm); RO.cuelga(p, 'faldones', v_, n_, t_, k_, m_, 1500, grupo=GR['propio_torso'], piso=.32, liviana=.34, color=.016, borde=36.0, fina=1.8)
    X0, N0 = t.V, t.N; q = r_.falda('delantal', .480 * e, .100, 5, .012, g=.030, off=.020, nu=112, nv=38, dado=4, liso=.75, sobre=.0065, cadera=.012, capas=[(X0, N0, .010)]); t = R.Tela(q, 2, arrugas=.0050, s0=p.s0 + 9); V, u, v, h, s_ = t.V, t.u, t.v, t.h, t.s; a = np.where(u > .5, u - 1, u); rg = rn(np.stack([a * 40, h * 9, 0 * h], 1), 1, 51, 2); an = .125 - .022 * v; g = np.minimum(h - R.filo(s_, 27, .070, .115, .25) - .012 * rg, (an - np.abs(a)) * .95 + .005 * rg); g = np.minimum(g, (np.abs(a - .030 - .004 * np.sin(h * 30)) * s_.max() - .013 * np.clip(1 - h / .17, 0, 1)) + np.where(h < .17, 0, 1.0))
    K, Mm, _, _ = cuero_viejo(V, t.N, t.T, DELANTAL, p.s0 + 340, 4, pelado=.5); K = mancha_delantal(K, V, p.s0 + 60, a / .125, v); K = mez(K, SANGRE, .72 * sm(.10, .34, rn(V, 8, p.s0 + 345, 3) + .25 * sm(.02, .10, a) - .10)); K = mez(K, c3(.205, .150, .108), .60 * sm(.15, .02, h + .05 * rg)); K = mez(K, DELANTAL[1] * 1.12, .6 * sm(.014, .004, g)); v_, n_, t_, k_, m_, uv = t.corta(g, K, Mm); RO.cuelga(p, 'delantal', v_, n_, t_, k_, m_, 620, grupo=GR['propio_torso'], piso=.40, liviana=.40, color=.018, borde=36.0, fina=1.8)
# ---- la piel, las manos, los guantes
def pinta_piel(p, V, N, T, s0, vello=0.0):
    """La piel del cuerpo: la misma blanca con pecas de la cara, con las venas y los nudillos más rojos."""
    n1, n2 = rn(V, 16, s0, 3), rn(V, 60, s0 + 1, 2); cv = hondo(V, N, T, 4); K = np.tile(PIEL * [.97, .95, .93], (len(V), 1)); K = mez(K, PIEL * [.90, .80, .74], .55 * sm(-.1, .5, n1)); K = mez(K, np.minimum(PIEL * [1.10, 1.08, 1.04], 1), .45 * sm(.52, .70, cv)); K = mez(K, PIEL * [.62, .46, .42], .80 * sm(.48, .28, cv)); q = cel(V, 95, s0 + 2); K = mez(K, PIEL * [.80, .58, .44], .60 * sm(.34, .16, q[:, 0]) * (q[:, 2] > .15)); K = mez(K, TIZNE * 2.2, .40 * sm(.12, .45, rn(V, 13, s0 + 3, 3))); return np.clip(K, 0, 1), np.tile([.52, 0, .26, 0.0], (len(V), 1)), cv, n1
def escote(p, M):
    """El pecho flaco que asoma por la camisa abierta: las clavículas y algo de vello cobrizo."""
    e, w = p.e, p.w
    def esculpe(c):
        M.masa('t', .0, .04, 0, en=c)
        for s in (1, -1): c.tubo([w('spine_03', q, s) for q in ((.012, 1.447, .058), (.050, 1.458, .050), (.095, 1.470, .010))], n3(.0100, .0085, .0080) * e, k=.012); c.tubo([w('spine_03', q, s) for q in ((.012, 1.442, .064), (.030, 1.475, .050))], .0075 * e, k=.012)
        c.huevo(w('spine_03', (0, 1.455, .066)), n3(.0085, .010, .012) * e, k=.010, op=QUITA)
    def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = pinta_piel(p, V, N, T, s0); q = V - w('spine_03', (0, 1.385, .11)); h = rn(V * [1, .35, 1], 230, s0 + 9, 2); return mez(K, COBRE[0] * 1.05, .62 * np.exp(-(q[:, 0] / .030) ** 2 - (q[:, 1] / .040) ** 2) * sm(-.1, .35, h)), Mm, cv, n1
    F = p.c.giro_w('spine_03')[:, 2]; cose(p, 'escote', esculpe, 130, 'piel_torso', 400, h=.0044, pinta=pinta, corta=lambda V, tg: np.minimum.reduce([w('spine_03', (0, 1.478, 0))[1] - V[:, 1], V[:, 1] - w('spine_03', (0, 1.325, .1))[1], (V - w('spine_03', (0, 1.40, -.020))) @ F, .098 * e - np.abs(V[:, 0] - p.J('spine_03')[0])]), pesos='torso', piso=.45, zona=0, fina=2.2)
def manos(p, M):
    """Las manos largas y manchadas con su antebrazo desnudo (grupo 20) y el mismo antebrazo, un milímetro más flaco, para debajo del guante propio (grupo 4)."""
    e = p.e
    def antebrazo(c, sd): c.huevo(c.m('lowerarm', (0, 0, -.004), sd), n3(.0350, .0360, .0350) * e, c.giro_m('lowerarm', sd), k=.02); brazo(c, sd); [c.cap(c.m('lowerarm', (x, .52, z), sd), c.m('lowerarm', (x * .8, 1.0, z), sd), .0048 * e, .0036 * e, k=.007) for x, z in ((.004, .0150), (-.004, .0160))]
    for l, s in (('l', 1), ('r', -1)):
        i = p.post.i[f'lowerarm_{l}']
        def manchas(K, V, N, a, cv):
            O = p.manos[l]; K_ = np.array(K); tip = np.min([np.linalg.norm(V - np.asarray(O[n][3]), axis=1) for n in range(5)], 0); nu = np.min([np.linalg.norm(V - np.asarray(O[n][k]), axis=1) for n in range(5) for k in (1, 2)], 0); r_ = rn(V, 42, p.s0 + 412, 2); K_ = mez(K_, PIEL * [.96, .70, .62], .45 * sm(.013, .006, nu)); K_ = mez(K_, c3(.200, .130, .070), .80 * sm(.026, .010, tip + .010 * r_)); K_ = mez(K_, c3(.350, .300, .090), .55 * sm(.10, .4, rn(V, 24, p.s0 + 413 + s, 2)) * sm(.02, .06, a)); q = cel(V, 30, p.s0 + 414); K_ = mez(K_, c3(.760, .420, .350), .65 * sm(.34, .18, q[:, 0]) * (q[:, 2] > .66)); pe = cel(V, 95, p.s0 + 415); K_ = mez(K_, PIEL * [.80, .58, .44], .55 * sm(.34, .16, pe[:, 0]) * (pe[:, 2] > .1) * (a < .05))
            for n in range(5): d = u_(np.asarray(O[n][3]) - np.asarray(O[n][2])); o = np.asarray(O[n][3]) + d * .001; v = V - o; al = v @ d; pr = v - al[:, None] * d; di = np.linalg.norm(pr, axis=1); dor = -qmat(p.Qp[p.post.i[f'hand_{l}']])[:, 0] * s; k = (np.abs(al) < .0085) & ((u_(pr) @ dor) > .62) & (di < .014); K_[k] = K_[k] * .4 + c3(.560, .440, .360) * .6
            return K_
        a0 = p.Tp[i]; ax = u_(p.Tp[p.post.i[f'hand_{l}']] - a0); L = np.linalg.norm(p.Tp[p.post.i[f'hand_{l}']] - a0); t_ = lambda V: (V - a0) @ ax / L
        m = p.mano(l, PIEL * [.99, .97, .95], 440, brazo=antebrazo, manga=lambda V: (t_(V) + .10) * .2, pinta=manchas, ceniza=.15, seca=.75, piso=.55); m.nombre = f'mano_{l}'; m.grupo = np.full(len(m.T), GR['piel_manos']); m.fina = 2.6; m.liviana = .40
        V, N, T, W = m.V - m.N * .0012, m.N, m.T, np.zeros((len(m.V), p.nb)); np.put_along_axis(W, np.asarray(m.I, int), np.asarray(m.W), 1); V, T, N, K, W = C.recorta(V, T, np.minimum((t_(V) + .10), .70 - t_(V)) * .2, N, m.C, W); p.mete(f'antebrazo_{l}', V, u_(N), T, K, (.52, 0, .26, 0), W, 90, 0, GR['piel_torso'], piso=.5, liviana=.5, fina=2.2)
def guantes(p, M):
    """Los guantes largos: cuero ceñido con las yemas quemadas, tres costuras en el dorso, la boca acampanada y su correa con hebilla."""
    e = p.e; r_ = RO.Ropero(p, M)
    for l, s in (('l', 1), ('r', -1)):
        O = [[np.asarray(x) for x in O_] for O_ in p.manos[l].values()] if isinstance(p.manos[l], dict) else p.manos[l]; H = p.post.i[f'hand_{l}']; R_ = qmat(p.Qp[H]) * n3(s, 1, 1); dor = -R_[:, 0]
        def guante(c): RO.palma_(c, p, l, .0021, 1.04, 0); c.cap(c.m('lowerarm', (0, .74, 0), s), c.m('hand', (0, 0, 0), s), M.r('lowerarm', .78, s) + .0085, .0232 * p.km * e, k=.012, tag=0); RO.boca_guante(r_, c, l, .80, .40, .0095, .0300, .0060, 3)
        def pinta(V, N, T, tg, s0):
            K, Mm, cv, n1 = cuero_viejo(V, N, T, GUANTE, s0, 3, .85, .6, .5, .56); tip = np.min([np.linalg.norm(V - O[n][3], axis=1) for n in range(5)], 0); K = mez(K, TIZNE, .82 * sm(.030, .008, tip + .010 * n1)); K = mez(K, ACIDO, .45 * sm(.24, .10, cel(V, 34, s0 + 5)[:, 0]) * (cel(V, 34, s0 + 5)[:, 2] > .7)); d_ = np.full(len(V), 9.0)
            for n, z in ((0, .030), (1, .0095), (2, -.012)):
                a, b_ = p.Tp[H] + R_ @ (n3(-.012, .030, z * .75) * p.km * e), O[n][0] + dor * .010; v = b_ - a; t = np.clip((V - a) @ v / (v @ v), 0, 1); di = V - a - t[:, None] * v; di = di - np.outer(di @ dor, dor); d_ = np.minimum(d_, np.where((N @ dor) > .30, np.linalg.norm(di, axis=1), 9))
            K = mez(K, GUANTE[2] * .8, .85 * sm(.0026, .0010, d_)); K = mez(K, GUANTE[1] * 1.08, .5 * sm(.0010, .0028, d_) * sm(.0052, .0034, d_)); t = p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}'); K = mez(K, GUANTE[1] * 1.10, .7 * (tg == 3) * sm(.425, .400, t)); K = mez(K, GUANTE[2] * .7, .7 * (tg == 3) * sm(.008, .002, np.abs(t - .435))); K[tg == 4] = GUANTE[2] * .55; return K, Mm, cv, n1
        V, W, c = cose(p, f'guante_{l}', guante, 560, 'propio_manos', 420 + s, h=.0029, pinta=pinta, pesos=lambda V: RO.pesa_mano(p, V, l), parte=3 if l == 'l' else 5, piso=.46, liviana=.34, fina=2.1, pliega=lambda c: [(c.m('lowerarm', (0, .62, 0), s), c.m('hand', (0, .02, 0), s), .045, .0030, .013, .9)]); cb = campo_de(c); wf = R.cose_de(p, V, W)
        def correa_(fi):
            P, D, eje = RO.vuelta(r_, 'lowerarm', .90, s, cb, (9, 24)[fi]); V_, N_, T_, x = RO.aro(P, D, eje, .020 * e, .0012, .0022); O_ = [(V_, T_, CORREA[0] * (1 + .3 * rn(V_, 40, p.s0 + 431, 2))[:, None], (.58, 0, 0, 0), 60)]; k = int(np.argmax(D @ (dor * .8 + R_[:, 2] * .6))); return O_ + pon(hebilla(.026 * e, .024 * e, .0026 * e, fi), P[k] + D[k] * .006 * e, np.stack([u_(np.cross(eje, D[k])), eje, D[k]], 1))
        duro(p, f'correa_guante_{l}', correa_, wf, 'propio_manos', parte=3 if l == 'l' else 5, piso=.6)
# ---- las piernas y las botas
def pantalon(p, M):
    e = p.e; LEGS = ['pelvis'] + [f'{h}_{l}' for l in 'lr' for h in ('thigh', 'calf')]
    def esculpe(c):
        M.masa('p', .0085, .045, 0, en=c); c.huevo(p.w('pelvis', (0, .945, -.018)), n3(.138, .098, .112) * e, p.c.giro_w('pelvis'), k=.06); c.cap(p.w('pelvis', (0, .985, -.012)), p.w('spine_01', (0, 1.035, -.012)), .118 * e, .110 * e, k=.05, chata=(p.c.giro_w('pelvis')[:, 2], 1.22))
        for l in (1, -1): m = c.m; c.cap(m('thigh', (0, .52, -.004), l), m('thigh', (0, 1.0, 0), l), M.r('thigh', .5, l) + .013, M.r('thigh', .97, l) + .017, k=.05); c.cap(m('calf', (0, -.02, 0), l), m('calf', (0, .34, -.010), l), M.r('calf', .02, l) + .017, M.r('calf', .34, l) + .010, k=.05); c.huevo(m('calf', (0, -.02, .040), l), n3(.036, .055, .018) * e, c.giro_m('calf', l), k=.006, tag=3)
    def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = lana(V, N, T, PANA, s0, gasto=.65); K = mez(K, DELANTAL[1] * .95, .8 * (tg == 3)); K = mez(K, TIZNE, .5 * sm(.1, .5, rn(V, 11, s0 + 5, 3))); return mez(K, c3(.215, .160, .118), .60 * sm(.55, .22, V[:, 1] + .07 * n1)), Mm, cv, n1
    cose(p, 'pantalon', esculpe, 720, 'propio_piernas', 440, h=.0058, pinta=pinta, pesos=LEGS, piso=.32, liviana=.30, fina=1.4, pliega=lambda c: [q for l in (1, -1) for q in ((c.m('thigh', (0, .10, 0), l), c.m('thigh', (0, .95, 0), l), .084, .0068, .048, 1.0), (c.m('calf', (0, -.14, 0), l), c.m('calf', (0, .60, 0), l), .068, .0085, .030, .8))], corta=lambda V, tg: np.minimum(p.w('spine_01', (0, 1.030, 0))[1] - V[:, 1], (.955 - a_lo(p, V, 'calf', 'foot')) * .4))
def botas(p, M):
    """Las botas altas: la caña arrugada, el doblez vuelto, dos correas con hebilla de latón, la suela gruesa con su taco."""
    e = p.e; r_ = RO.Ropero(p, M)
    for l, n in ((1, 'l'), (-1, 'r')):
        def bota(c):
            m = c.m; B = c.giro_w('foot', l); R.zapato(c, l, 1.09, 0.0, 1.10, 2, 6); c.cap(m('calf', (0, .22, -.004), l), m('calf', (0, .62, -.006), l), M.r('calf', .24, l) + .0165, M.r('calf', .62, l) + .0190, k=.02, tag=2); c.cap(m('calf', (0, .60, -.006), l), m('calf', (0, .98, -.002), l), M.r('calf', .62, l) + .0190, M.r('calf', .90, l) + .0200, k=.02, tag=2); W_ = lambda x, y, z: c.w('foot', (.089 + x, y, z), l)
            c.caja(W_(.0, .012, -.062), n3(.0370, .0150, .0330) * e, B, .008, k=.003, tag=6)
            c.caja(m('calf', (0, .20, 0), l), n3(.2, .035, .2), c.giro_m('calf', l), k=.002, op=QUITA, tag=4)
        def pinta(V, N, T, tg, s0):
            K, Mm, cv, n1 = cuero_viejo(V, N, T, BOTA, s0, 4, .85, .55, .5, .54); K = np.where((tg == 6)[:, None], BOTA[2] * .85 * (1 + .3 * n1)[:, None], K); K[tg == 4] = BOTA[2] * .5; y = V[:, 1]; return mez(K, c3(.330, .255, .186), .62 * sm(.115, .015, y + .045 * n1)), Mm, cv, n1
        V, W, c = cose(p, f'bota_{n}', bota, 430, 'propio_pies', 460 + l, h=.0046, pinta=pinta, pesos=[f'{h}_{n}' for h in ('calf', 'foot', 'ball')], piso=.36, liviana=.32, fina=2.0, pliega=lambda c: [(c.m('calf', (0, .34, 0), l), c.m('calf', (0, 1.03, 0), l), .062, .0068, .032, .8)]); cb = campo_de(c); wf = R.cose_de(p, V, W)
        def doblez(c):
            m = c.m; a, b_ = M.r('calf', .18, l), M.r('calf', .36, l); L = c.largo('calf', l); c.cap(m('calf', (0, .165, -.004), l), m('calf', (0, .375, -.004), l), a + .0230, b_ + .0370, k=0); c.caja(m('calf', (0, -.02, 0), l), n3(.2, .19 * L, .2), c.giro_m('calf', l), k=.003, op=QUITA); c.caja(m('calf', (0, .555, 0), l), n3(.2, .19 * L, .2), c.giro_m('calf', l), k=.003, op=QUITA, tag=4); c.cap(m('calf', (0, .10, -.002), l), m('calf', (0, .50, -.002), l), a + .0125, b_ + .0125, k=.002, op=QUITA, tag=4)
        cose(p, f'doblez_{n}', doblez, 170, 'propio_pies', 470 + l, h=.0046, pinta=lambda V, N, T, tg, s0: (lambda q: (np.where((tg == 4)[:, None], BOTA[2] * .5, mez(q[0], BOTA[1] * 1.06, .35)), *q[1:]))(cuero_viejo(V, N, T, BOTA, s0, 3, .85, .4, .5, .54)), pesos=lambda V: p.tabla(len(V), **{f'calf_{n}': 1.0}), piso=.45, liviana=.40, fina=1.8, pliega=lambda c: [(c.m('calf', (0, .16, 0), l), c.m('calf', (0, .37, 0), l), .075, .0035, .028, .5)])
        def correas(fi):
            O_ = []
            for t, an in ((.455, .024), (.915, .026)):
                P, D, eje = RO.vuelta(r_, 'calf', t, l, cb, (10, 28)[fi], .001); V_, N_, T_, x = RO.aro(P, D, eje, an * e, .0016, .0026); O_.append((V_, T_, CORREA[0] * (1 + .3 * rn(V_, 40, p.s0 + 480, 2))[:, None], (.58, 0, 0, 0), 60)); k = int(np.argmax(D @ u_(p.c.giro_m('calf', l) @ n3(.85, 0, .50)))); O_ += pon(hebilla(.036 * e, (an + .012) * e, .0036 * e, fi), P[k] + D[k] * .0065 * e, np.stack([u_(np.cross(eje, D[k])), eje, D[k]], 1))
            return O_
        duro(p, f'correas_bota_{n}', correas, wf, 'propio_pies', piso=.6)
# ---- la cintura, el farol, la ballesta y lo que lleva en la mano
def cinturon(p, M):
    """Dos cintos (el de arriba ciñe, el de abajo cae hacia la derecha con lo pesado), dos bolsas grandes atrás, la chica adelante."""
    e = p.e; r_ = RO.Ropero(p, M); up = p.c.giro_w('spine_01') @ n3(0, 1, 0); alto = lambda V: p.altura_pesos(V); pa = p.panos['falda']
    def camino_(n, y, g, off, ladea=0.0, lado_=0.0): return cerco(p.c, M.campo('tp', g, .03), 'spine_01' if y > 1.02 else 'pelvis', y, n, off=off, ladea=ladea, lado=lado_)
    def banda(P, D, an, gr, fi, tono, s0):
        x = np.array([-1, -.82, 0, .82, 1.0]) if fi else np.array([-1, 0, 1.0]); al = (np.array([0, 1, .80, 1, 0]) if fi else np.array([0, 1, 0])) * gr; V = np.stack([P + up * a * an / 2 + D * h for a, h in zip(x, al)], 1).reshape(-1, 3); T = C.caras(len(P), len(x), cerrada=True)[1]; N = C.normales_de(V, T); T = T if (N * np.repeat(D, len(x), 0)).sum() > 0 else T[:, ::-1]; k = mez(tono[0], tono[1], np.clip(.25 + .5 * rn(V, 34, s0, 2) + .45 * (np.abs(np.tile(x, len(P))) > .8), 0, 1)); return (V, T, mez(k, tono[2], .6 * sm(.0, .45, rn(V, 14, s0 + 1, 3))), (.54, 0, .02, 0), 50)
    def hace(fi):
        n = (26, 48)[fi]; O_ = []; P, D, th = camino_(n, 1.042, RO.CINTO_G, .0015); O_.append(banda(P, D, .050 * e, .0085 * e, fi, CORREA, p.s0 + 500)); f_ = D[0]; x_ = u_(np.cross(up, f_)); o = P[0] + f_ * .0105 * e + x_ * .010 * e; B = np.stack([x_, np.cross(f_, x_), f_], 1); O_ += pon(hebilla(.066 * e, .066 * e, .0056 * e, fi), o, B)
        q = np.array([o + x_ * (.044 + .010 * t) * e + up * (.004 - .150 * t) * e + f_ * (.004 + .014 * math.sin(t * 2.4) + .018 * t) for t in np.linspace(0, 1, (4, 10)[fi])]); v, nn, t = C.correa(q, np.tile(f_, (len(q), 1)), x_, np.linspace(.034, .028, len(q)) * e, .0048 * e, False); O_.append((v, t, CORREA[0] * .92, (.56, 0, 0, 0), 45))
        P2, D2, th2 = camino_(n, .994, .040, .0020, 0.0, .024); O_.append(banda(P2, D2, .036 * e, .0075 * e, fi, (CORREA[0] * 1.18, CORREA[1] * 1.05, CORREA[2]), p.s0 + 510)); k = int(n * (22 / 360)); f_, a = D2[k], P2[k]; x_ = u_(np.cross(up, f_)); O_ += pon(hebilla(.046 * e, .048 * e, .0044 * e, fi), a + f_ * .0095 * e, np.stack([x_, np.cross(f_, x_), f_], 1))
        for g in (range(24) if fi else ()): j = int((g + .5) * n / 24) % n; v, _, t = C.torno([(0, .0030), (.0030, .0022), (.0044, 0)], 7); O_.append((v * e @ np.stack([u_(np.cross(up, D[j])), D[j], up], 1).T + P[j] + D[j] * .0085 * e, t, LATON_C * .9, BRONCE, 40)) if abs(((g + .5) / 24 + .5) % 1 - .5) > .07 else None
        return O_
    duro(p, 'cintos', hace, alto, 'propio_cinto', piso=.5, liviana=.42)
    def bolsa_(w, h, g, fi, dado):
        """Una alforja de cuero: el cuerpo inflado, la tapa con su punta, la correa y la hebilla. Y arriba; el origen, donde cuelga."""
        w, h, g = w * e, h * e, g * e; tris = (150, 330)[fi]
        def cu_(k): k.caja((0, -h * .55, g * .40), (w * .43, h * .40, g * .30), None, .016, k=.02); k.huevo((0, -h * .66, g * .56), (w * .44, h * .30, g * .42), k=.03); k.cap((-w * .30, -h * .93, g * .36), (w * .30, -h * .93, g * .36), g * .22, k=.02)
        def tapa(k): k.caja((0, -h * .30, g * .74), (w * .485, h * .27, .0036), f.rot((1, 0, 0), -.10), .003, k=.012); k.cap((-w * .44, -h * .045, g * .40), (w * .44, -h * .045, g * .40), g * .40, k=.012, chata=((0, 1.0, 0), 2.2)); k.huevo((0, -h * .56, g * .92), (w * .24, h * .10, .0050), k=.02)
        col = lambda t: (lambda V: mez(t[0], t[1], np.clip(.3 + .6 * rn(V, 24, 520 + dado, 2) + .5 * sm(-.2, .1, V[:, 1] / h + .1), 0, 1)) * (1 - .45 * sm(-.75, -1.0, V[:, 1] / h))[:, None])
        O_ = [R.masita(cu_, tris, col(BOTA), (.62, 0, .02, 0), h=.0045, dado=dado), R.masita(tapa, int(tris * .62), col((CUERO[0] * .92, CUERO[1] * .92, CUERO[2])), (.56, 0, .02, 0), h=.0036, dado=dado + 1)]
        for x in (-.26, .26): v, t = C.loft(np.array([[(x * w - .0075 * e, y, z), (x * w + .0075 * e, y, z), (x * w + .0075 * e, y, z + .004 * e), (x * w - .0075 * e, y, z + .004 * e)] for y, z in ((.030 * e, g * .10), (-h * .02, g * .66), (-h * .30, g * .80), (-h * .66, g * 1.06), (-h * .78, g * 1.02))])); O_.append((v, t, CORREA[0], (.55, 0, 0, 0), 40)); O_ += pon(hebilla(.024 * e, .022 * e, .0026 * e, fi), n3(x * w, -h * .60, g * 1.09))
        return O_
    uv = lambda q: RO._uv_falda(p, pa, np.asarray(q)[None])[0]
    for nom, an, y, w, h, g, dado, lad in (('bolsa_r', -108, .992, .128, .140, .062, 1, 0), ('bolsa_l', 112, .996, .134, .146, .066, 2, 0), ('estuche', 47, .996, .056, .110, .030, 3, 0)):
        P, D, th = camino_(72, y, .040, .008, 0.0, .024); k = int(round((an % 360) / 360 * 72)) % 72; a, f_ = P[k], u_(D[k] * [1, 0, 1]); x_ = u_(np.cross([0, 1.0, 0], f_)); B = np.stack([x_, n3(0, 1, 0), f_], 1); c_ = uv(a - n3(0, h * .5 * e, 0))
        for fi in (1, 0):
            V, N, T, K, Mm = C.junta_piezas(pon(bolsa_(w, h, g, fi, dado * 10), a + n3(0, .004, 0), B)); u2 = np.tile(c_, (len(V), 1))
            if fi: p.cercas[nom] = (V, N, G.derecho(V, N, T), np.clip(K, 0, 1), Mm, u2, 'tela')
            else: RO.cuelga(p, nom, V, N, G.derecho(V, N, T), K, Mm, 9999, uv=u2, grupo=GR['propio_cinto'], piso=.42, liviana=.36, color=.02)
def pinta_llama(v, h, r, s0):
    """El fuego embotellado, pintado en el vidrio: el corazón blanco amarillo abajo, las lenguas y el vidrio ahumado alrededor. Da color y cuánto brilla."""
    y = v[:, 1] / h; a = np.arctan2(v[:, 2], v[:, 0]); le = .16 + .10 * np.sin(a * 3 + .7) + .06 * np.sin(a * 5 + 2.1); q = sm(le + .16, le - .20, y) * sm(-.50, -.38, y); c_ = sm(le - .10, le - .34, y) * sm(-.48, -.34, y); K = mez(c3(.300, .130, .045), c3(1.0, .420, .070), q); K = mez(K, c3(1.0, .860, .420), c_); K = mez(K, c3(.110, .070, .050), .8 * sm(.16, .42, y)); return K, np.clip(.10 + .62 * q + .28 * c_, 0, 1) * sm(.40, .10, y)
def farol(p, M):
    """El fuego embotellado al cinto: una botella con su jaula de latón y su cadena. Va en un hueso que se bambolea y alumbra (`luz_farol`)."""
    e = p.e; P, D, th = cerco(p.c, M.campo('tp', .040, .03), 'pelvis', .994, 72, off=.012, lado=.024); k = int(round((-37 % 360) / 360 * 72)); a, f_ = P[k], u_(D[k] * [1, 0, 1]); at = a + f_ * .046 * e; o = at - n3(0, .148 * e, 0); x_ = u_(np.cross([0, 1.0, 0], f_)); B = np.stack([x_, n3(0, 1, 0), f_], 1); h, r = .150 * e, .0365 * e
    p.esq.cadena('cuelga_farol', 'pelvis', np.array([at, at - n3(0, .24 * e, 0)])); p.cuelgan['cuelga_farol'] = dict(rigidez=52, peso=2.6, viento=.03, freno=.42); p.esq.agrega('luz_farol', 'cuelga_farol_1', o - n3(0, .030 * e, 0), n3(0, 0, 0, 1))
    def vidrio(fi):
        m = (8, 22)[fi]; v, _, t = C.torno([(0, -.50 * h), (.80 * r, -.50 * h), (.97 * r, -.46 * h), (r, -.38 * h), (r, .02 * h), (.94 * r, .12 * h), (.66 * r, .23 * h), (.40 * r, .30 * h), (.36 * r, .43 * h)] if fi else [(.92 * r, -.49 * h), (r, -.05 * h), (.72 * r, .20 * h), (.38 * r, .30 * h), (.36 * r, .43 * h)], m); K, em = pinta_llama(v, h, r, 1); return pon([(v, t, K, np.stack([0 * em + .10, 0 * em, 0 * em + .5, em], 1), 70)], o, B)
    def jaula(fi):
        m = (8, 13)[fi]; O_ = []; tor = lambda P_, c_, M_, k_=m: O_.append((lambda q: (q[0], q[2], c_, M_, 40))(C.torno(P_, k_))); tor([(0, -.545 * h), (1.10 * r, -.545 * h), (1.16 * r, -.50 * h), (1.10 * r, -.435 * h), (.98 * r, -.43 * h)], LATON, BRONCE); tor([(1.02 * r, .02 * h), (1.09 * r, .035 * h), (1.02 * r, .055 * h)] if not fi else [(1.0 * r, .010 * h), (1.10 * r, .018 * h), (1.10 * r, .050 * h), (.99 * r, .058 * h)], LATON, BRONCE); tor([(.38 * r, .37 * h), (.52 * r, .38 * h), (.52 * r, .45 * h), (.38 * r, .46 * h)], LATON, BRONCE); tor([(.34 * r, .44 * h), (.38 * r, .54 * h), (0, .55 * h)], c3(.450, .325, .200), (.88, 0, .05, 0))
        for j in range(4): b_ = j * math.pi / 2 + .5; q = np.array([(math.cos(b_) * r_ * r, y * h, math.sin(b_) * r_ * r) for r_, y in ((1.08, -.46), (1.07, -.10), (1.06, .04), (.76, .24), (.48, .40))]); v, _, t, _ = C.tubo_malla(q if fi else q[[0, 2, 4]], .0026 * e, (3, 6)[fi]); O_.append((v, t, LATON * .85, BRONCE, 60))
        q = np.array([(math.cos(b_) * .62 * r, (.46 + .30 * math.sin(b_)) * h, 0) for b_ in np.linspace(-.35, math.pi + .35, (5, 14)[fi])]); v, _, t, _ = C.tubo_malla(q, .0024 * e, (3, 6)[fi]); O_.append((v, t, HIERRO_C * .8, METAL, 60)); O_ = pon(O_, o, B); y0 = o[1] + .755 * h; ne = (3, 5)[fi]
        for j in range(ne): v, _, t, _ = C.tubo_malla(np.array([n3(math.cos(b_) * .0065, math.sin(b_) * .0125, 0) * e for b_ in np.linspace(0, 2 * math.pi, (5, 9)[fi])[:-1]]), .0022 * e, (3, 4)[fi], abierto=False); g = f.rot((0, 1, 0), (j % 2) * 1.5); u = (j + .3) / ne; O_.append((v @ g.T @ B.T + n3(o[0], y0 + (at[1] + .010 - y0) * u, o[2]) - f_ * .030 * e * u, t, HIERRO_C * .8, METAL, 60))
        return O_
    for gr, su in (('propio_torso', ''), ('arma_3', '_50')): duro(p, 'farol_vidrio' + su, vidrio, 'cuelga_farol_1', gr, piso=1.0, liviana=.7, prende=True); duro(p, 'farol_jaula' + su, jaula, 'cuelga_farol_1', gr, piso=.7, liviana=.45)
def ballesta(p):
    """La ballesta que ya existe en el juego, tal cual (se guardó de su cuerpo provisorio): solo cambian los colores, y cada parte lleva su zona de tinte."""
    ru = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroe_alquimista_ballesta.npz'); ru = ru if os.path.exists(ru) else f'{C.TMP}/ballesta_prov.npz'; D = np.load(ru); V, N, T = D['V'].astype(float), D['N'].astype(float), D['T']; x, y, z = V.T; ax = np.abs(x)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    I = np.ravel(np.unique(np.round(V * 2e3), axis=0, return_inverse=True)[1]); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]]]); m = I.max() + 1; isla = connected_components(coo_matrix((np.ones(len(E)), (I[E[:, 0]], I[E[:, 1]])), (m, m)), directed=False)[1][I]; K = np.zeros((len(V), 3)); Mm = np.zeros((len(V), 4)); zo = np.zeros(len(V), int); n1, n2 = rn(V * [3, 1, 3], 22, 61, 3), rn(V, 60, 62, 2)
    for k in range(isla.max() + 1):
        q = isla == k; a, b = V[q].min(0), V[q].max(0); an = b - a; madera = an[1] > .15 and an[0] < .08 and b[2] - a[2] > .055; hilo = an[0] > .15 and an[1] > .1 and q.sum() < 12; punta = an[0] < .05 and ax[q].min() > .2; pala = an[0] > .4; estribo = a[1] > .33 and not punta
        c_, m_, zz = (mez(c3(.300, .238, .182), c3(.520, .432, .344), sm(-.3, .5, n1 + .3 * n2)), (.62, 0, .04, 0), ZO['arma']) if madera else (np.tile(c3(.330, .285, .215), (len(V), 1)), (.85, 0, .1, 0), 0) if hilo else (np.tile(LATON, (len(V), 1)) * (1 + .3 * n2)[:, None], BRONCE, 0) if punta else (mez(c3(.265, .265, .285), c3(.540, .545, .565), sm(-.3, .6, n1 + .4 * n2)), (.38, .86, 0, 0), ZO['arma'] + 2) if pala or estribo else (np.tile(c3(.430, .355, .285), (len(V), 1)) * (1 + .3 * n2)[:, None], (.34, .82, 0, 0), ZO['arma'] + 3) if an[1] < .045 and a[1] > .1 else (mez(c3(.230, .230, .245), c3(.460, .460, .475), sm(-.3, .6, n2)), (.38, .86, 0, 0), ZO['arma'] + 2); K[q] = np.asarray(c_)[q]; Mm[q] = m_; zo[q] = zz
    o, A = C.lugar_puno(p.c, -1, p.km); B = np.stack([-A[:, 0], A[:, 2], A[:, 1]], 1); p.esq.agrega('arma', 'hand_r', o, qnor(cu.qdem(B))); Vw = o + V @ B.T
    m = p.mete('ballesta', Vw, N @ B.T, T, np.clip(K, 0, 1), Mm, 'arma', 9999, 11, GR['arma'], piso=.6, liviana=.62, zona=lambda v, n, k: zo[_cerca(Vw, v)]); return o, B
def _cerca(A, B):
    from scipy.spatial import cKDTree
    return cKDTree(A).query(B)[1]
MANO_F = {}
def frasco_en_mano(p):
    """El frasco que saca de la bandolera: en la mano izquierda (grupo 51, lo prende el juego en los clips de `enMano`). `luz_frasco` va en el medio de la panza, con Y hacia el corcho: ahí dibuja el suyo cada poder. `luz_frasco_r`, en la derecha."""
    e = p.e
    for l, s, n in (('l', 1, 'luz_frasco'), ('r', -1, 'luz_frasco_r')): o, A = C.lugar_puno(p.c, s, p.km, 8); o = o + A[:, 1] * .012 * e; B = np.stack([A[:, 0], A[:, 1], np.cross(A[:, 0], A[:, 1])], 1); p.esq.agrega(n, f'hand_{l}', o, qnor(cu.qdem(B))); MANO_F[l] = (o, B)
    o, B = MANO_F['l']; duro(p, 'frasco_mano', lambda fi: pon(vial(.0235 * e, .120 * e, c3(.880, .330, .050), fi, 77, .20), o, B), 'luz_frasco', 'frasco', piso=.8, liviana=.7)
def pinza(p):
    """La pinza de hierro con que calienta los frascos junto al fuego (grupo 51). Su hueso duerme adentro del pecho: solo sale en `fogata` y `elegido`."""
    e = p.e; o = p.w('spine_02', (0, 1.060, -.010)); p.esq.agrega('pinza', 'spine_02', o, p.Qp[p.post.i['spine_02']])
    def hace(fi):
        O_ = []; m = (4, 7)[fi]
        for s in (1, -1): q = np.array([(s * .014, -.075, 0), (s * .011, .0, 0), (s * .004, .115, 0), (-s * .012, .215, 0), (-s * .026, .285, 0), (-s * .030, .335, .0), (-s * .0215, .362, 0)]) * e; q[:, 2] += s * .0035 * e; q = C.curva(q, (7, 16)[fi]); v, _, t, _ = C.tubo_malla(q, np.linspace(.0050, .0036, len(q)) * e, m); O_.append((v, t, HIERRO * 1.05 * (1 + .3 * rn(v, 70, 91, 2))[:, None], (.52, .80, 0, 0), 60)); v, _, t, _ = C.tubo_malla(np.array([(s * .012, -.078, 0), (s * .012, .015, 0)]) * e, .0072 * e, m + 1); O_.append((v, t, CORREA[0], (.7, 0, 0, 0), 60))
        v, _, t = C.torno([(0, .0105), (.0075, .0090), (.0085, -.0090), (0, -.0105)], m + 2); O_.append((v[:, [0, 2, 1]] * e * n3(1, 1, 1) + n3(-.002, .135, 0) * e, t, LATON, BRONCE, 40)); return pon(O_, o, qmat(p.Qp[p.post.i['spine_02']]))
    duro(p, 'pinza', hace, 'pinza', 'frasco', piso=.8, liviana=.7)
def cabeza(p):
    """Para el ropero: las masas del pelo y de las gafas (la corona y la máscara se cortan por encima)."""
    def fn(c):
        k, _ = mechas(p); c.L += k.k.L; c.nc = max(c.nc, k.k.nc); hh, Rh, ke, _ = CA.marco(p.c, p.kc)
        for s in (1, -1): c.huevo(hh((.0345 * s, .0600, .0790)), n3(.030, .030, .022) * ke, Rh, k=.01)
    return fn
def pelo_bajo(p):
    """Lo que asoma con capucha o con casco abierto: la nuca, las patillas y el flequillo."""
    k, que = mechas(p, True); V, N, T, tg, tt = k.malla(.0022); hh, Rh, ke, loc = CA.marco(p.c, p.kc); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, *COBRE, p.s0 + 620, ceniza=.10); V, T, N, K, Mb = C.recorta(V, T, RO.bajo_casco(loc(V) * [.93, 1, .93]), N, K, Mb); p.mete('pelo_bajo', V, u_(N), T, K, Mb, 'Head', 420, 1, GR['pelo_bajo'], None, .014, .30, piso=.42, fina=2.4); v, n, t, c_, m = hebras(k, que, p, 6); g = RO.bajo_casco(loc(v) * [.82, 1, .82]); q = (g[t] > -.004).all(1); us = np.unique(t[q]); j = np.full(len(v), -1); j[us] = np.arange(len(us)); tri = (v[us][:3], n[us][:3], np.array([[0, 1, 2]], np.int32), c_[us][:3], m[us][:3]); p.mete('pelo_bajo_fino', *tri, 'Head', 9999, 1, GR['pelo_bajo'], piso=.62, liviana=1.0, nivel=2); p.cercas['pelo_bajo_fino'] = (v[us], n[us], j[t[q]].astype(np.int32), c_[us], m[us])
# ================================================================ armarlo todo
CONJUNTOS = (({0, 1, 3, 4, 16, 19, 25, 28, 44, 51}, None), ({0, 2}, {2}), ({0, 1, 3, 4, 16, 20, 25, 28}, {20}), ({0, 1, 16, 50}, {50}))      # qué se ve junto (para la sombra de unas piezas en otras) y a quién se le calcula en cada uno
def cuaja(s, liviana=5500):
    """Los tres niveles de cada pieza. La sombra de unas en otras se calcula por conjuntos: la mano desnuda no se oscurece por el guante que no lleva."""
    P = G.Pieza; g_ = lambda m: int(m.grupo[0]) if m.grupo is not None and len(m.grupo) else int(m.j[3][0] % 1000)
    for m in s.L: m.cuaja(); m.jf, m.uvf = None, None
    for m in s.L:
        if m.nivel == 1: continue
        if m.nombre in s.cercas:
            V, N, T, K, M, *W = s.cercas[m.nombre]; te = len(W) > 1; uv = W[0] if te else None; W = s.panos['falda'].pesos(uv[:, 0], uv[:, 1], s) if te else W[0] if W else s.tabla(len(V), Head=1.0); W = np.pad(W, ((0, 0), (0, s.nb - W.shape[1]))); x = P(m.nombre, V, N, T, np.clip(np.broadcast_to(K, (len(V), 3)), 0, 1), np.broadcast_to(np.asarray(M, float), (len(V), 4)).copy(), C.mejores(W / np.maximum(W.sum(1, keepdims=True), 1e-9), np.arange(s.nb)), int(m.parte[0]), int(m.grupo[0]), 1.0, 10 ** 6, None, .02); x.cuaja(); m.jf = x.j; m.uvf = uv[_cerca(V, x.j[0])] if te else None
        elif m.fina > 1.02 and len(m.T) > m.meta: x = P.__new__(P); x.__dict__.update({k: v for k, v in m.__dict__.items() if k not in ('j', 'jf', 'uvf')}); x.meta = int(m.meta * m.fina); x.cuaja(); m.jf = x.j; m.uvf = m.tela[1][x.de_j] if m.tela else None
    for con, quien in CONJUNTOS:
        L_ = [m for m in s.L if g_(m) in con]; Y = []
        for m in L_:
            if m.jf is not None: x = P.__new__(P); x.__dict__.update(m.__dict__); x.j = m.jf; x.de = m; Y.append(x)
        solo = {m.nombre for m in L_ if (quien is None or g_(m) in quien) and m.piso < 1}
        if solo: C.oclusion_j(L_ + Y, solo)
        for x in Y: x.de.jf = x.j
    pi = lambda m, j: (lambda q: tuple(q[:6]) + (m.piso + (1 - m.piso) * np.clip(q[6], 0, 1) ** .9,) + tuple(q[7:]))(list(j)); z = lambda m, j: np.full(len(j[0]), m.zona) if not callable(m.zona) else np.asarray(m.zona(j[0], j[1], j[4])).astype(int)
    for m in s.L: m.gru = g_(m); m.j = pi(m, m.j); m.jf = None if m.jf is None else pi(m, m.jf); m.zj, m.zjf = z(m, m.j), None if m.jf is None else z(m, m.jf); m.zona = 0 if callable(m.zona) else m.zona
    mio = [m for m in s.L if m.gru in CONJUNTOS[0][0] and m.nivel != 2]; fi = sum(len(m.j[2]) for m in mio if m.nivel == 1 or (m.nivel is None and m.liviana >= 1)); su = sum(len(m.j[2]) * m.liviana for m in mio if m.nivel is None and m.liviana < 1); q = min(1.0, max(.3, (liviana - fi) / max(su, 1)))
    for m in s.L: m.liviana = m.liviana * q if m.nivel is None and m.liviana < 1 else m.liviana
    n0, n1, n2 = (sum(f_(m) for m in mio + [m for m in s.L if m.nivel == 2 and m.gru in CONJUNTOS[0][0]]) for f_ in (lambda m: len(m.j[2]) * (m.nivel in (None, 0)), lambda m: len(m.j[2]) * (1 if m.nivel == 1 else m.liviana if m.nivel is None else 0), lambda m: 0 if m.nivel == 1 else len(m.j[2] if m.jf is None else m.jf[2]))); dice(s.id, 'cuajado:', {m.nombre: (len(m.j[2]) * (m.nivel != 2), 0 if m.jf is None else len(m.jf[2])) for m in s.L}, f'= con lo suyo puesto {int(n0)}, {int(n1)} y de cerca {int(n2)} triángulos, {s.nb} huesos')
Heroe.cuaja = cuaja
def armar(ropa=None):
    """Todo el cuerpo con su traje. `ropa`: qué prendas del ropero se le cosen (None ninguna, 'todas' o una lista)."""
    p = persona(); M = RO.Medida(p, {**CUERPO, 'cabeza': None}); cara(p); ojos(p); cejas(p); barba(p); pelo(p); pelo_bajo(p); gafas(p); dice('la cabeza')
    V0, W0, c = casaca(p, M); ca, wf = campo_de(c), R.cose_de(p, V0, W0); cuello(p, V0, W0); camisa(p, M); delantal_peto(p, M, ca, V0, W0); fr = bandolera(p, ca, wf); escote(p, M); manos(p, M); guantes(p, M); pantalon(p, M); botas(p, M); dice('la ropa')
    RO.molde(p, M); faldones(p, M); cinturon(p, M); farol(p, M); ballesta(p); frasco_en_mano(p); pinza(p); c5 = M.masa('t', .044, .05); V, N, T, _ = c5.malla(.012); W5 = p.torso_pesos(V, c5); fr50 = bandolera(p, campo_de(c5), R.cose_de(p, V, W5), 'arma_3', .0030, 'bandolera_50'); dice('lo que cuelga')
    i = p.esq.i['cuelga_frascos_1']; T_, Q_ = p.esq.mundo(); p.bandolera = [dict(hueso='cuelga_frascos_1', p=[round(float(x), 4) for x in qrot(qinv(Q_[i]), c_ - T_[i])], color=[round(float(x), 3) for x in col]) for c_, _, col in fr]
    if ropa is not None: RO.viste(p, {**CUERPO, 'cabeza': cabeza(p)}, None if ropa == 'todas' else ropa); dice('el ropero:', [k for k in RO.GR if k in p.ropero], 'no entran:', [k for k in RO.PRENDAS if k not in p.ropero])
    return p
# ---------------------------------------------------------------- la ficha
PROPIOS = 'pelo pelo_bajo propio_torso piel_torso propio_piernas propio_manos piel_manos propio_pies propio_cinto arma arma_3 frasco'.split()
PODERES = dict(virote_perforante='atacar_1', rafaga_virotes='tiro_rafaga', virote_lastre='tiro_pesado', virote_escarcha='atacar_2', virote_explosivo='tiro_pesado', virote_tormenta='atacar_3', tormenta_virotes='tiro_abanico', virote_dragon='tiro_dragon', virote_veneno='atacar_2', bomba_ignea=['tira_alto', 'tira_reves'], frasco_helado='tira_bajo', destilar='mezcla', torreta='planta', frasco_rayo='tira_giro', bomba_humo='tira_bajo', bomba_cluster='tira_salto', gran_crisol='tira_crisol', nube_toxica='tira_dos', elixir='bebe_fuerte', frasco_peste='tira_reves', miasma='sopla', tonico_hierro='bebe', lluvia_acida='al_cielo', panacea_negra='bebe_fuerte')
def ficha(p, K):
    hay = {k['n'] for k in K}; por = lambda c: c if c in hay else ('tira_alto' if 'tira_alto' in hay and c.startswith(('tira', 'al_', 'planta', 'mezcla', 'sopla', 'bebe')) else 'atacar_1'); q = {h: ([por(x) for x in c] if isinstance(c, list) else por(c)) for h, c in PODERES.items()}
    import heroe_alquimista_clips as LC
    return dict(nota='Lavit el alquimista. Lo escribe herramientas/acto3d/cuerpos/heroe_alquimista.py: no tocar a mano.', heroe=True, talla=1.0, alto=1.78, cortes=False, tallaDeHoy=1.09, ropa=RO.ropa_de(p, PROPIOS), poderes=q, acciones=dict(espera=[dict(clip=c, cada=[6, 13], veces=[1, 1], mezcla=.25) for c in ('quieto_2', 'quieto_3', 'quieto_4', 'quieto_5', 'quieto_6') if c in hay]), luces={'luz_farol': dict(color=[2.3, 1.24, .54], alcance=7), 'luz_frasco': dict(color=[1.5, .66, .18], alcance=2.4, grupo=GR['frasco']), 'luz_frasco_r': dict(color=[0, 0, 0], alcance=.01, grupo=63), **({'luz_orbe': dict(color=[1.3, .8, 3.2], alcance=4.5, grupo=47)} if 'luz_orbe' in p.esq.i else {})}, vara=dict(hueso='arma', mano='hand_r', largo=.41, punta=[0, .405, .028], pie=[0, -.20, 0], luz='luz_farol'), bandolera=p.bandolera, mano_frasco=LC.MANO_FRASCO, enMano={k: v for k, v in LC.EN_MANO.items() if k in hay}, marchas=[dict(clip=c) for c in ('caminar', 'correr') if c in hay])
GRADO = {3: (.92, .86, .27, .60, .64), 19: (.94, .90, .27, .56, .64), 25: (.90, .88, .27, .52, .64), 28: (.94, .90, .27, .60, .70)}
def gradua(ruta, G=None):
    """El último toque de luz, sobre los colores ya escritos. Por grupo: cuánto se aclara, cuánto contraste le queda alrededor de su medio, hasta dónde puede llegar y cuánto color le queda al cuero (con las velas de la abadía uno muy vivo se
    ponía naranja). No toca metales, ni lo que brilla, ni las manchas de ácido y de sangre."""
    G = GRADO if G is None else G
    if not G: return
    d = bytearray(open(ruta, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; j = json.loads(bytes(d[8:8 + n])); A, N = j['atr'], j['vertices']; de = lambda k: np.frombuffer(d, 'u1', N * 4, 8 + n + A[k]['off']).reshape(N, 4); K, M, P = de('color') / 255.0, de('mat') / 255.0, de('parte'); q = K.copy()
    for g, (gana, contraste, medio, techo, vivo) in G.items():
        m = (P[:, 1] == g) & (M[:, 1] < .5) & (M[:, 3] < .05); k = K[m, :3]; y = np.maximum(k @ [.2126, .7152, .0722], 1e-3); t = (k[:, 0] - k[:, 1]) / (k[:, 0] - k[:, 2] + 1e-3); pardo = sm(.05, .20, t) * sm(.86, .70, t) * (k[:, 0] > k[:, 1]) * (k[:, 1] > k[:, 2]); k = y[:, None] + (k - y[:, None]) * (1 - (1 - vivo) * pardo)[:, None]
        z = gana * medio * (y / medio) ** contraste; z = np.where(z > techo * .8, techo * .8 + techo * .2 * np.tanh((z - techo * .8) / (techo * .2)), z); q[m, :3] = np.clip(k * (z / y)[:, None], 0, 1)
    o = 8 + n + A['color']['off']; d[o:o + N * 4] = np.round(q * 255).astype('u1').tobytes(); open(ruta, 'wb').write(d)
def escribe(p, K, prueba=False):
    """El archivo y su ficha, en su sitio o (de prueba) en la carpeta temporal, donde solo los ve quien los pida."""
    for m in p.L:                                                                                      # los pesos simulados, también en el nivel de cerca
        if getattr(m, 'tela', None) and getattr(m, 'jf', None) is not None and getattr(m, 'uvf', None) is not None: j = list(m.jf); j[7], j[8] = C.mejores(p.panos[m.tela[0]].pesos(m.uvf[:, 0], m.uvf[:, 1], p), np.arange(p.nb)); m.jf = tuple(j)
    [p.cuelgan.setdefault(f'tela_{n}_{q}', dict(rigidez=60, peso=1.0, viento=.2, freno=.5, fija=True)) for n, pa in p.panos.items() for q in pa.J]; rz = C.RAIZ
    try:
        if prueba: C.RAIZ = f'{C.TMP}/raiz'
        ru = f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d'; o = G.escribe(p, K, ficha(p, K), ru); gradua(ru); return o
    finally: C.RAIZ = rz
def asienta(p, K, cuales={'levantarse': (.80, 1.42), 'rodar': (.40, .70), 'elegido': (.80, 1.30, 1.55, 2.05)}):
    """Después de rodar o de levantarse del piso los faldones quedan dados vuelta o enganchados en una rodilla: vuelven a su caída de siempre entre los dos primeros segundos (y entre los otros dos se los devuelve a lo suyo)."""
    q0 = next((np.asarray(k['q'][0]) for k in K if k['n'] == 'quieto'), None); te = [i for i, n in enumerate(p.esq.n) if n.startswith('tela_')]
    for k in K:
        if q0 is None or k['n'] not in cuales: continue
        c_, t = cuales[k['n']], np.arange(len(k['q'])) / k['fps']; w = sm(*c_[:2], t) * (sm(c_[3], c_[2], t) if len(c_) > 2 else 1); k['q'] = np.array(k['q']); A = k['q'][:, te]; B = np.broadcast_to(q0[te], A.shape); B = np.where(((A * B).sum(-1) < 0)[..., None], -B, B); k['q'][:, te] = cu.qslerp(A, B, np.repeat(w[:, None], len(te), 1))
    return K
def abre_casaca(p):
    """La casaca va abierta: el borde de adelante de sus faldones cuelga de la cadena del costado y no de la de adelante, que es la del delantal. Así el muslo sale por la abertura y los faldones se quedan atrás."""
    for m in p.L:
        if m.nombre != 'faldones': continue
        n, uv = m.tela; u = uv[:, 0]; a = np.where(u > .5, u - 1, u); d = np.abs(a); m.tela = (n, np.stack([(np.sign(a) * (d + .075 * np.exp(-((d - .085) / .08) ** 2))) % 1.0, uv[:, 1]], 1))
def al_viento(p, K, cuales={'correr': ((15, 24, 33), .22, 5, 15), 'caminar': ((4, 8, 13), .30, 7, 7)}):
    """La red de los faldones es un aro cerrado: al correr la rodilla empuja lo de adelante y el aro entero se va con ella, como una campana. Acá la cola se queda atrás con el viento (grados de cada eslabón, cuánto late con el paso), lo de adelante no pasa del muslo que lo empuja (más los grados de margen) y el costado se abre para dejarlo salir (los últimos grados)."""
    i = p.esq.i; ca = p.panos['falda'].ca; gira = lambda e, g, q: qmul(cu.qeje(e, np.radians(g)), q); lisa = lambda x: np.convolve(np.r_[x[-3:-1], x, x[1:3]], (.06, .24, .40, .24, .06), 'valid')
    for k in K:
        if k['n'] not in cuales or k.get('tela'): continue                                              # (el que ya trae su tela suelta no la necesita)
        A, late, mar, sale = cuales[k['n']]; k['q'] = q = np.array(k['q'], float); T, Q = p.esq.mundo(q, k['r']); n = len(q); fa = np.arange(n) / (n - 1) * 2 * math.pi; ade = lambda d: np.degrees(np.arctan2(d[..., 2], -d[..., 1]))
        for a, (u, _) in ca.items():
            th = 2 * math.pi * u; g = math.degrees(min(th, 2 * math.pi - th)); atras = float(sm(30, 112, g)); lado = float(sm(35, 60, g) * sm(125, 85, g)); l = 'l' if th < math.pi else 'r'; hs = [i[f'tela_falda_{a}_{j}'] for j in (1, 2, 3)]; Qa = Q[:, i['pelvis']]; mu = ade(T[:, i[f'calf_{l}']] - T[:, i[f'thigh_{l}']]); fase = fa if l == 'l' else fa + math.pi; N = []
            for j, h in enumerate(hs):
                on = 1 + late * np.sin(2 * fa - .9 * j + (.6 if l == 'l' else 0)) + .5 * late * np.sin(fase - .9 * j); fi = ade(qrot(Q[:, h], n3(0, 1, 0)))
                tope = np.maximum(mu * (1, .92, .62)[j] + mar * (.6, .3, 0)[j], mar * (1.2, .8, .3)[j]) * (1 - lado) + 2 * lado; sobra = np.maximum(fi - tope, 0) * .94 * (g < 95)
                N.append(gira(n3(0, 0, 1), lisa(sale * lado * sm(5, 45, mu)) * (1 if l == 'l' else -1), gira(n3(1, 0, 0), A[j] * atras * on + lisa(sobra), Q[:, h])))
            for h, Qn in zip(hs, N): q[:, h] = qnor(qmul(qinv(Qa), Qn)); Qa = Qn
        k['q'] = cu.qseguido(q); k['q'][-1] = k['q'][0] * np.where((k['q'][-1] * k['q'][0]).sum(-1, keepdims=True) < 0, -1, 1)
    return K
def principal(a):
    prueba = os.environ.get('PRUEBA') == '1'
    if 'armar' in a:
        p = armar({'': None}.get(os.environ.get('ROPA', ''), 'todas' if os.environ.get('ROPA') == 'todas' else [x for x in os.environ.get('ROPA', '').split(',') if x])); p.cuaja(); p.cercas = {}; p.guarda(); limpia_memo()
    if 'clips' in a:
        import heroe_alquimista_clips as LC
        i = a.index('clips'); solo = a[i + 1].split(',') if len(a) > i + 1 and a[i + 1] not in ('escribe', 'tira') else None; p = Heroe.__new__(Heroe); p.D = f'{C.TMP}/{ID}'; p.vuelve(); K = LC.clips(p, solo); dice('clips:', {k['n']: len(k['q']) for k in K}); ru = f'{p.D}/clips.pkl'
        if solo and os.path.exists(ru): V = pickle.load(open(ru, 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(ru, 'wb'))
    if 'escribe' in a:
        p = Heroe.__new__(Heroe); p.D = f'{C.TMP}/{ID}'; p.vuelve(); K = pickle.load(open(f'{p.D}/clips.pkl', 'rb')); abre_casaca(p); K = al_viento(p, asienta(p, R.mueve(p, K))); dice('la ropa, movida'); escribe(p, K, prueba)
        if not prueba: G.revisa(ID)
if __name__ == '__main__': principal(sys.argv[1:] or ['armar', 'clips', 'escribe'])
