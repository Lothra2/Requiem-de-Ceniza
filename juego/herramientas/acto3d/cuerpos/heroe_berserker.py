"""El berserker (2 ene 2027): el sexto héroe en 3D. Un hombre del norte, ancho como una puerta, que no está enojado: está de luto, y la furia es lo único que le queda caliente. Lo que lo define es la masa: todo en él pesa y todo se mueve tarde, la piel de
lobo, la barba, la panza, las tiras.

El traje es el de su hoja de diseño (../../b3d/referencias/berserker_hoja.jpg): el casco redondo con su cresta remachada y dos cuernos desparejos, la piel de lobo gris que cae por la espalda en pico, los brazos desnudos con sus nudos azules, el cuero cosido a
mano con las correas cruzadas, el cinto ancho, la falda de tiras y las botas de piel atadas con soga. Cada vuelta de los nudos de los brazos es un barco de los suyos que no volvió, y la última quedó sin cerrar: es el suyo.

    $PY heroe_berserker.py armar | clips [clip,...] | escribe        (el contrato: notas/acto1_3d_heroes.md, sección «El berserker»)

Sale del taller de la gente (gente.py) con las costuras de heroe_alquimista.py y la mesa del herrero de heroe_templario_acero.py. La cabeza, en heroe_berserker_cara.py; todo lo que es pelo (la piel de lobo, la barba, los bordes de las botas), en
heroe_berserker_piel.py; el cuero, el hierro, la falda y el hacha, en heroe_berserker_traje.py; los movimientos, en heroe_berserker_clips.py. Con PRUEBA=1 el archivo se escribe en la carpeta temporal."""
import os, sys, math, json, pickle
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/berserker/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, q) for q in (AQUI, os.path.dirname(AQUI), os.path.abspath(f'{AQUI}/../../forja3d')) if q not in sys.path]
import gente as G, gente_ropa as R, ropero as RO, heroe_alquimista as HA, heroina_cazadora_capa as CP
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qnor, sm, mez, rn, campo_de, dice
from heroe_alquimista import GR
n3 = lambda *a: np.array(a, float); ID = 'berserker'
HA.CONJUNTOS = (({0, 1, 3, 16, 19, 25, 28, 58, 59, 61}, None), ({0, 2, 3, 59}, {2}), ({0, 1, 3, 16, 20, 25, 28, 58, 59, 61}, {20}), ({44}, None))      # qué se ve junto (para la sombra de unas piezas en otras). El hacha va aparte: se mueve

# ================================================================ el cuerpo: una puerta. Hombros de remar, panza de invierno encima del músculo, cuello que no se ve, piernas cortas y abiertas
def persona():
    br = ((.50, -.86, .03), (.16, -.96, .20), (.05, -.98, .17), (-.30, .20, .93)); s = lambda v, k: (v[0] * k, v[1], v[2])
    p = HA.Heroe(ID, alto=2.02, kc=1.09, km=1.30, hombros=1.42, semilla=61, baja=.072, largos={'neck_01': .84, 'thigh_l': .955, 'thigh_r': .955, 'calf_l': .935, 'calf_r': .935}, postura=dict(spine_01=(0, 0, 0), spine_02=(2, 0, 0), spine_03=(5, 0, 0), neck_01=(13, 0, 0), Head=(-17, 0, 0), clavicle_l=(0, -4, 0), clavicle_r=(0, 4, 0)),
                 brazos=dict(l=br, r=tuple(s(v, -1) for v in br)), pies=dict(l=(.250, .020, 25), r=(-.250, -.020, -25)))
    p.aprieta = True; p.cinto_mas = .011; p.cinto_abre = .010; return p                                 # (el cinto que se ponga va un dedo más afuera: la panza lo empuja)
def talle(c, g=1.0):
    """Un barril: el pecho ancho, la panza adelante que se apoya en el cinto, la espalda de remero."""
    R.talle(c, [('pelvis', .905, -.010, .150, 1.36), ('spine_01', 1.040, -.004, .170, 1.28), ('spine_02', 1.180, -.002, .176, 1.30), ('spine_03', 1.330, -.014, .168, 1.44), ('spine_03', 1.440, -.040, .122, 1.82)], gordo=g); R.hombros(c, .078 * g, x=.185); e, w = c.e * g, c.w
    c.huevo(w('spine_01', (0, 1.090, .078)), n3(.176, .120, .128) * e, c.giro_w('spine_01'), k=.06); c.huevo(w('spine_02', (0, 1.210, .060)), n3(.178, .110, .110) * e, c.giro_w('spine_02'), k=.06)                                                                   # la panza
    for s in (1, -1):
        c.huevo(w('spine_03', (.100, 1.350, .078), s), n3(.108, .074, .058) * e, c.giro_w('spine_03'), k=.04); c.huevo(w('spine_03', (.140, 1.290, -.078), s), n3(.078, .140, .072) * e, c.giro_w('spine_03'), k=.05); c.huevo(w('pelvis', (.086, .905, -.066), s), n3(.090, .092, .078) * e, c.giro_w('pelvis'), k=.04)
        c.cap(w('spine_03', (.036, 1.530, -.060), s), w('clavicle', (.190, 1.470, -.066), s), .052 * e, .046 * e, k=.05)
def brazo(c, s, g=1.0):
    """Músculo debajo de grasa: las masas son grandes y se funden. Hombro de remo, bíceps corto y lleno, el tríceps que cuelga, el antebrazo de quien cuelga todo el día un hacha. `m`: hacia afuera, a lo largo, hacia adelante."""
    m, e = c.m, c.e * g; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); B = lambda b, p, r, **k: c.huevo(m(b, p, s), n3(*r) * e, U if b == 'upperarm' else A, **k); K = lambda b, p, q, ra, rb, **k: c.cap(m(b, p, s), m(b, q, s), ra * e, rb * e, **k)
    B('upperarm', (.004, .04, 0), (.082, .086, .082), k=.035); B('upperarm', (.026, .20, .002), (.058, .104, .066), k=.026); B('upperarm', (.004, .17, .040), (.050, .094, .040), k=.024); B('upperarm', (.004, .17, -.042), (.050, .094, .040), k=.024)                # el hombro, sus tres cabezas
    K('upperarm', (0, .06, 0), (0, 1, 0), .064, .050, k=.03); B('upperarm', (-.010, .60, .034), (.050, .094, .046), k=.022); B('upperarm', (.018, .52, -.034), (.046, .104, .042), k=.024); B('upperarm', (-.020, .58, -.036), (.044, .100, .040), k=.024); B('upperarm', (.026, .72, .004), (.032, .070, .038), k=.022)
    B('lowerarm', (0, 0, -.004), (.0540, .0520, .0510), k=.026); B('lowerarm', (.002, -.02, -.040), (.022, .030, .019), k=.014); B('lowerarm', (.028, .17, .016), (.041, .096, .044), k=.022); B('lowerarm', (-.020, .20, .006), (.040, .100, .046), k=.022); B('lowerarm', (.004, .26, -.018), (.038, .100, .034), k=.022); K('lowerarm', (0, .04, 0), (0, .98, 0), .050, .0345, k=.026)
def pierna(c, s, g=1.0):
    m, e = c.m, c.e * g; T, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.012, .0, -.004), s), n3(.104, .106, .106) * e, T, k=.05); c.cap(m('thigh', (.002, .04, 0), s), m('thigh', (0, 1, .002), s), .102 * e, .070 * e, k=.04); c.huevo(m('thigh', (.006, .42, .022), s), n3(.086, .170, .082) * e, T, k=.05); c.huevo(m('thigh', (-.026, .86, .024), s), n3(.040, .052, .038) * e, T, k=.03)
    c.huevo(m('calf', (0, .0, .008), s), n3(.0670, .0660, .0660) * e, A, k=.03); c.huevo(m('calf', (0, -.03, .046), s), n3(.034, .040, .022) * e, A, k=.02); c.cap(m('calf', (0, .04, 0), s), m('calf', (0, .98, -.004), s), .0620 * e, .0460 * e, k=.03); c.huevo(m('calf', (.004, .28, -.026), s), n3(.0640, .116, .0640) * e, A, k=.03)
CUERPO = dict(talle=talle, brazo=brazo, pierna=pierna)
import heroe_berserker_piel as PI, heroe_berserker_cara as BC, heroe_berserker_traje as TR, heroe_berserker_ropa as RP

# ================================================================ armarlo todo
def panza(p, i, cuanto, nombres):
    """Lo que va encima de la panza se reparte con su hueso: así el cuero, las correas y la hebilla bajan con ella."""
    def con(V, X): X = np.pad(X, ((0, 0), (0, p.nb - X.shape[1]))) * 1.0; k = cuanto(V)[:, None]; X = X / np.maximum(X.sum(1, keepdims=True), 1e-9) * (1 - k); X[:, i] += k[:, 0]; return X
    for m in p.L:
        if m.nombre in nombres: X = np.zeros((len(m.V), p.nb)); np.put_along_axis(X, np.asarray(m.I, int), np.asarray(m.W, float), 1); m.I, m.W = C.mejores(con(m.V, X), np.arange(p.nb))
    for n in nombres:
        if n in p.cercas and len(p.cercas[n]) == 6: q = list(p.cercas[n]); q[5] = con(q[0], np.asarray(q[5], float)); p.cercas[n] = tuple(q)
def armar(ropa=None, solo=None):
    """Todo el cuerpo con su traje. `ropa`: qué prendas del ropero se le cosen (None ninguna, 'todas' o una lista)."""
    p = persona(); M = RO.Medida(p, {**CUERPO, 'cabeza': None}); BC.pon_cara(p); BC.pon_ojos(p); BC.pon_cejas(p); TR.casco(p); dice('la cabeza y el casco'); TR.peto(p, M); TR.cordones(p, M); TR.sisas(p); TR.correas(p, M); i, cu_ = TR.panza(p, M); dice('el cuero')
    RO.molde(p, M); t = TR.faldas(p, M); TR.cinto(p, M, t); panza(p, i, cu_, ('peto', 'cordones', 'correa_l', 'correa_r', 'cinto', 'forro_alto', 'forro_alto_lejos')); dice('la falda y el cinto'); PI.lobo(p, M); dice('la piel de lobo'); pecho = campo_de(M.masa('t', .040, .05)); BC.pon_barba(p, pecho); BC.pon_melena(p); BC.pon_ceniza(p); BC.pon_trenzas(p, campo_de(M.masa('t', .075, .06))); dice('la barba y el pelo')
    Qs = TR.brazos(p, M, brazo); TR.nudos(p, Qs); TR.munequeras(p, M, Qs); dice('los brazos'); TR.piernas(p, M, pierna); TR.armas(p); dice('las botas y el hacha'); p.esconde('peto', ['piel_cuero'], hondo=.09, margen=.045, hunde=.006, menos=(), margen_b=.05)
    RP.panza(p, M)
    if ropa is not None: RP.molde_capa(p, M); RO.viste(p, {**CUERPO, 'cabeza': cabeza(p)}, list({**RO.PRENDAS, **RO.SUYAS[ID]}) if ropa == 'todas' else ropa); dice('el ropero:', len(p.ropero), 'no entran:', [k for k in {**RO.PRENDAS, **RO.SUYAS[ID]} if k not in p.ropero])
    return p
def cabeza(p):
    """Para el ropero: lo que ocupa su cabeza con el pelo (sin el casco, que se va con cualquier otro)."""
    def fn(c): hh, Rh, ke, _ = G.CA.marco(p.c, p.kc); c.huevo(hh((0, .036, -.022)), n3(.088, .094, .108) * ke, Rh, k=.02); c.huevo(hh((0, -.110, .070)), n3(.060, .060, .050) * ke, Rh, k=.03)
    return fn
PROPIOS = 'pelo pelo_bajo propio_torso propio_piernas propio_manos piel_manos propio_pies propio_cinto arma lobo lobo_alto cuerno'.split()          # (los brazos con sus nudos, la barba y la melena van en el 0: se ven siempre)
def medidas(p): return dict(hacha=dict(hueso='arma', mano='hand_r', pomo=TR.MANGO_A, hierro=TR.MANGO_B, filo=list(TR.FILO_Y), sale=TR.FILO_Z))
def ficha(p, K):
    hay = {k['n'] for k in K}; import heroe_berserker_clips as BK
    return dict(nota='El berserker. Lo escriben herramientas/acto3d/cuerpos/heroe_berserker.py y heroe_berserker_clips.py: no tocar a mano.', heroe=True, talla=1.0, alto=1.95, cortes=False, ropa=dict(grupos=RO.ropa_de(p, PROPIOS)['grupos'] if getattr(p, 'ropero', None) else PROPIOS), poderes=BK.PODERES, acciones=dict(espera=[dict(clip=c, cada=[7, 14], veces=[1, 1], mezcla=.34) for c in ('quieto_2', 'quieto_3', 'quieto_4', 'quieto_5') if c in hay]), luces={}, enMano=dict(fogata=[0, 99]), masMano=dict(fogata=[TR.TROZO, 4.34, 8.8]), **medidas(p), marchas=[dict(clip=c) for c in ('caminar', 'correr') if c in hay])
def escribe(p, K, prueba=False):
    """El archivo y su ficha, en su sitio o (de prueba) en la carpeta temporal."""
    for m in p.L:                                                                                      # los pesos simulados, también en el nivel de cerca
        if getattr(m, 'tela', None) and getattr(m, 'jf', None) is not None and getattr(m, 'uvf', None) is not None: j = list(m.jf); j[7], j[8] = C.mejores(p.panos[m.tela[0]].pesos(m.uvf[:, 0], m.uvf[:, 1], p), np.arange(p.nb)); m.jf = tuple(j)
    [p.cuelgan.setdefault(f'tela_{n}_{q}', dict(rigidez=60, peso=1.0, viento=.2, freno=.5, fija=True)) for n, pa in p.panos.items() for q in pa.J]; rz = C.RAIZ
    try:
        if prueba: C.RAIZ = f'{C.TMP}/raiz'
        return G.escribe(p, K, ficha(p, K), f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d')
    finally:
        C.RAIZ = rz
def completa(p, K):
    """Los movimientos se guardan con los huesos que había al hacerlos: si después se cosió algo que trae el suyo, entra en su reposo."""
    for c in K:
        n = c['q'].shape[1]
        if n < p.nb: c['q'] = np.concatenate([c['q'], np.broadcast_to(p.esq.q[n:p.nb], (len(c['q']), p.nb - n, 4))], 1)
    return K
def vuelve(): p = HA.Heroe.__new__(HA.Heroe); p.D = f'{C.TMP}/{ID}'; p.vuelve(); return p
def principal(a):
    prueba = os.environ.get('PRUEBA') == '1'
    if 'armar' in a: p = armar({'': None}.get(os.environ.get('ROPA', ''), 'todas' if os.environ.get('ROPA') == 'todas' else [x for x in os.environ.get('ROPA', '').split(',') if x])); p.cuaja(); p.cercas = {}; p.guarda(); HA.limpia_memo(160e6)
    if 'clips' in a:
        import heroe_berserker_clips as BK
        i = a.index('clips'); solo = a[i + 1].split(',') if len(a) > i + 1 and a[i + 1] != 'escribe' else None; p = vuelve(); K = BK.clips(p, solo); dice('clips:', {k['n']: len(k['q']) for k in K}); ru = f'{p.D}/clips.pkl'
        if solo and os.path.exists(ru): V = pickle.load(open(ru, 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(ru, 'wb'))
    if 'escribe' in a: p = vuelve(); K = completa(p, pickle.load(open(f'{p.D}/clips.pkl', 'rb'))); K = R.mueve(p, K); dice('la ropa, movida'); escribe(p, K, prueba); prueba or G.revisa(ID)
if __name__ == '__main__': principal(sys.argv[1:] or ['armar', 'clips', 'escribe'])
