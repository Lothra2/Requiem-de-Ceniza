"""El templario (1 ene 2027): el quinto héroe en 3D. Un hombre de cincuenta y tantos que ya enterró a toda su orden y sigue de guardia: el yelmo de balde abierto adelante, las hombreras de láminas, la sobreveste blanca con su cruz hasta media pierna, la capa roja
deshecha en tiras, el escudo en el brazo y la espada larga. Lo que lo define es el peso.

El traje es el de su hoja de diseño (../../b3d/referencias/templario_hoja.jpg). Lo que se le sumó tiene para qué: en el cinto cuelga la lámpara de la vigilia, la que no se apagaba nunca en la capilla de su orden. La lleva él porque ya no queda nadie que le
ponga aceite, y es la luz que lleva encima.

    $PY heroe_templario.py armar | clips [clip,...] | escribe        (el contrato: notas/acto1_3d_heroes.md, sección «El templario»)

Sale del taller de la gente (gente.py) con las costuras de heroe_alquimista.py. La cabeza, en heroe_templario_cara.py; el yelmo, las láminas, la espada y el escudo, en heroe_templario_acero.py; la cota, la sobreveste, los cintos y la capa, en
heroe_templario_tela.py; los movimientos, en heroe_templario_clips.py. Con PRUEBA=1 el archivo se escribe en la carpeta temporal."""
import os, sys, math, json, pickle
os.environ.setdefault('TMP3D', '/tmp/w/acto3d/templario/taller'); os.environ.setdefault('NUMBA_NUM_THREADS', '2')
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, q) for q in (AQUI, os.path.dirname(AQUI), os.path.abspath(f'{AQUI}/../../forja3d')) if q not in sys.path]
import gente as G, gente_ropa as R, ropero as RO, heroe_alquimista as HA, heroina_cazadora_capa as CP
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qnor, sm, mez, rn, campo_de, dice
from heroe_alquimista import GR
n3 = lambda *a: np.array(a, float); ID = 'templario'
HA.CONJUNTOS = (({0, 1, 3, 4, 16, 19, 25, 28}, None), ({0, 2}, {2}), ({0, 1, 3, 4, 16, 20, 25, 28}, {20}), ({44}, None), ({45}, None))      # qué se ve junto (para la sombra de unas piezas en otras). La espada y el escudo van aparte: se mueven, y su sombra pintada en la pierna quedaría ahí siempre

# ================================================================ el cuerpo: ancho de hombros, pecho hondo, cuello corto. Cincuenta años de cargar hierro
def persona():
    p = HA.Heroe(ID, alto=1.86, kc=.975, km=1.20, hombros=1.17, semilla=53, baja=.012, largos={'neck_01': .94}, postura=dict(spine_01=(0, 0, 0), spine_02=(1, 0, 0), spine_03=(4, 0, 0), neck_01=(9, 0, 0), Head=(-13, 0, 0), clavicle_l=(0, -3, 0), clavicle_r=(0, 3, 0)),
                 brazos=dict(l=((.37, -.93, .02), (.23, -.94, .26), (.10, -.97, .20), (-.24, .16, .95)), r=((-.37, -.93, .02), (-.23, -.94, .26), (-.10, -.97, .20), (.24, .16, .95))), pies=dict(l=(.190, .030, 16), r=(-.190, -.035, -19)))
    p.aprieta = True; p.cinto_mas = .007; p.cinto_abre = .013; p.ceñido = dict(brazo=[(.16, .28, .0040)], pierna=[(.03, .13, .0075)]); p.boca_manga = dict(l=.54, r=.74); return p      # para el ropero (ropero.py): el brazal y las grebas son suyos y van por fuera, el cinto le queda sobre la barriga y la manga del escudo, recogida
def talle(c, g=1.0):
    R.talle(c, [('pelvis', .915, -.006, .138, 1.30), ('spine_01', 1.050, .006, .130, 1.24), ('spine_02', 1.180, .008, .132, 1.32), ('spine_03', 1.320, -.004, .136, 1.42), ('spine_03', 1.440, -.030, .104, 1.62)], gordo=g); R.hombros(c, .060 * g); e, w = c.e * g, c.w
    for s in (1, -1): c.huevo(w('spine_03', (.086, 1.360, .070), s), n3(.088, .066, .046) * e, c.giro_w('spine_03'), k=.04); c.huevo(w('spine_03', (.112, 1.290, -.070), s), n3(.066, .130, .060) * e, c.giro_w('spine_03'), k=.05); c.huevo(w('pelvis', (.070, .915, -.062), s), n3(.078, .088, .070) * e, c.giro_w('pelvis'), k=.04); c.cap(w('spine_03', (.030, 1.530, -.050), s), w('clavicle', (.150, 1.475, -.060), s), .040 * e, .036 * e, k=.045)
def brazo(c, s, g=1.09):
    m, e = c.m, c.e * g; U, A = c.giro_m('upperarm', s), c.giro_m('lowerarm', s); c.huevo(m('upperarm', (.006, .12, 0), s), n3(.062, .108, .066) * e, U, k=.03); c.cap(m('upperarm', (0, .04, 0), s), m('upperarm', (0, 1, 0), s), .0480 * e, .0410 * e, k=.03); c.huevo(m('upperarm', (-.006, .55, .016), s), n3(.041, .096, .043) * e, U, k=.02); c.huevo(m('upperarm', (.006, .52, -.018), s), n3(.040, .110, .040) * e, U, k=.02)
    c.huevo(m('lowerarm', (0, 0, -.004), s), n3(.0420, .0430, .0420) * e, A, k=.02); c.huevo(m('lowerarm', (.012, .20, .010), s), n3(.0375, .092, .0400) * e, A, k=.02); c.huevo(m('lowerarm', (-.012, .22, -.006), s), n3(.0345, .090, .0370) * e, A, k=.02); c.cap(m('lowerarm', (0, 0, 0), s), m('lowerarm', (0, 1, 0), s), .0400 * e, .0285 * e, k=.02)
def pierna(c, s, g=1.05):
    m, e = c.m, c.e * g; T, A = c.giro_m('thigh', s), c.giro_m('calf', s); c.huevo(m('thigh', (.012, .0, -.004), s), n3(.088, .096, .092) * e, T, k=.05); c.cap(m('thigh', (.002, .04, 0), s), m('thigh', (0, 1, .002), s), .0860 * e, .0560 * e, k=.04); c.huevo(m('thigh', (.006, .40, .020), s), n3(.072, .160, .068) * e, T, k=.05); c.huevo(m('calf', (0, .0, .008), s), n3(.0540, .0560, .0540) * e, A, k=.03); c.cap(m('calf', (0, .04, 0), s), m('calf', (0, .98, -.004), s), .0500 * e, .0365 * e, k=.03); c.huevo(m('calf', (.004, .26, -.020), s), n3(.0530, .104, .0540) * e, A, k=.03)
CUERPO = dict(talle=talle, brazo=brazo, pierna=pierna)
import heroe_templario_cara as TC, heroe_templario_acero as AC, heroe_templario_tela as TT

# ================================================================ armarlo todo
LUZ = .0
def filo_de_luz(p, luz=None, metal=0.0):
    """Un resto de luz propia en la tela, el cuero y la piel (y otro, chico, en el metal): con eso de noche su silueta brilla lo que la de la arcanista, y un poco más. Medido con `templario.cjs claridad`."""
    L = LUZ if luz is None else luz
    def q(V, M): M = np.broadcast_to(np.asarray(M, float), (len(V), 4)).copy(); M[:, 3] = np.maximum(M[:, 3], np.where(M[:, 1] < .5, L, metal)); return M
    for m in p.L: m.M = q(m.V, m.M)
    for k, X in p.cercas.items(): p.cercas[k] = (*X[:4], q(X[0], X[4]), *X[5:])
def armar(ropa=None, solo=None):
    """Todo el cuerpo con su traje. `ropa`: qué prendas del ropero se le cosen (None ninguna, 'todas' o una lista)."""
    p = persona(); M = RO.Medida(p, {**CUERPO, 'cabeza': None}); TC.pon_cara(p); TC.pon_ojos(p); TC.pon_pelos(p, GR); AC.yelmo(p, M); dice('la cabeza y el yelmo')
    AC.guanteletes(p, M); TT.cota(p, M); dice('la cota'); V0, W0, c = TT.sobreveste(p, M); TT.ribete_cuello(p, M, V0, W0, c); TT.cuello_capa(p, M); dice('la sobreveste'); AC.hombreras(p, M); AC.codales(p, M); AC.brazales(p, M); AC.piernas(p, M); AC.escarpes(p, M); dice('el acero', {q: sum(a[2] == q for a in AC.AFINO) for q in sorted({a[2] for a in AC.AFINO})})
    RO.molde(p, M); t = TT.faldas(p, M); TT.cintos(p, M, t); TT.capa(p, M); dice('lo que cuelga'); AC.armas(p); p.esconde('cota_costado', ['sobreveste', 'cuello_capa', 'hombrera_l', 'hombrera_r', 'cota_cuello'], hondo=.09, margen=.030, hunde=.012, menos=(), margen_b=.03); filo_de_luz(p)
    if ropa is not None: RO.viste(p, {**CUERPO, 'cabeza': cabeza(p)}, [q for q in RO.PRENDAS if q != 'escudo'] if ropa == 'todas' else ropa); dice('el ropero:', [k for k in RO.GR if k in p.ropero], 'no entran:', [k for k in RO.PRENDAS if k not in p.ropero])
    return p
def cabeza(p):
    """Para el ropero: lo que ocupa su cabeza con el pelo corto y la barba (sin el yelmo, que se va con cualquier casco)."""
    def fn(c): hh, Rh, ke, _ = G.CA.marco(p.c, p.kc); c.huevo(hh((0, .036, -.018)), n3(.082, .090, .102) * ke, Rh, k=.02); c.huevo(hh((0, -.100, .066)), n3(.046, .050, .046) * ke, Rh, k=.03)
    return fn
PROPIOS = 'pelo pelo_bajo propio_torso piel_torso propio_piernas propio_manos piel_manos propio_pies propio_cinto arma escudo'.split()
ROZAN = 'propio_torso piel_torso propio_piernas propio_manos pelo tela camisa cuero malla placas tabardo quijotes calzas hombreras pieles manos_placas gran_yelmo'.split()
def aparta(p, K, tope=(.052, 34.0, 20.0)):
    """El escudo descansa sobre lo que lleve puesto: cuadro por cuadro se despega del brazo, abre la punta o gira lo justo para que ni la manga, ni la falda, ni el muslo, ni el yelmo le salgan por la cara (los tres topes: metros, grados, grados). Va en el clip, después de soltar la tela. Donde lo suelta o se cae sobre él no se toca."""
    from scipy.ndimage import gaussian_filter1d as gf, maximum_filter1d as mx
    e = p.esq; i, pa = e.i['escudo'], e.i['lowerarm_l']; T0, Q0 = e.mundo(); R0 = qinv(Q0); A = []; der = np.array([n.endswith('_r') and n.startswith(('clavicle', 'upperarm', 'lowerarm', 'hand', 'dedo', 'index', 'middle', 'pinky', 'ring', 'thumb')) for n in e.n])
    for m in p.L:
        g = int(np.ravel(m.j[3])[0]) % 1000
        if m.nivel not in (None, 0) or g not in [GR[k] for k in ROZAN]: continue
        V, I, W = np.asarray(m.j[0], float), np.asarray(m.j[7], int), np.asarray(m.j[8], float); _, k = np.unique(np.round(V / .018), axis=0, return_index=True); w = (der[I[k]] * W[k]).sum(1); k = k[(w < .3) | (w > .9) & (g in (GR['propio_manos'], GR['manos_placas']))]; A.append((V[k], I[k], W[k] / np.maximum(W[k].sum(1, keepdims=True), 1e-9)))
    V, I, W = (np.concatenate(x) for x in zip(*A)); V1 = np.c_[V, np.ones(len(V))]; dicho = {}; md = (der[I] * W).sum(1) > .5
    for c in K:
        if 'escudo' not in (c.get('pistas') or {}): continue
        q = np.array(c['q'], float); T, Q = e.mundo(q, c['r']); n = len(q); t = np.array(c['pistas']['escudo'], float); T[:, i] += qrot(Q[:, pa], t); B = T[:, e.i['hand_l']] - T[:, pa]; u = np.clip(((T[:, i] - T[:, pa]) * B).sum(1) / (B * B).sum(1), 0, 1); lejos = np.linalg.norm(T[:, i] - T[:, pa] - B * u[:, None], axis=1) > .17 * p.e; paso = 2 if n > 12 else 1; cu_ = np.unique(np.r_[np.arange(0, n, paso), n - 1]); F = np.zeros((len(cu_), 3))
        for w, k in enumerate(cu_):
            if lejos[k]: continue
            R_ = qmat(qmul(Q[k], R0)); M = np.concatenate([R_, (T[k] - np.einsum('bij,bj->bi', R_, T0))[:, :, None]], 2); X = np.einsum('vk,vkij,vj->vi', W, M[I], V1); L = (X - T[k, i]) @ qmat(Q[k, i]); x, y = L[:, 0], L[:, 1]; h = L[:, 2] - AC.esc_z(np.clip(x, -.23, .23), y) + .004; d = (h > -.03) & (h < .115) & (np.abs(x) < AC.esc_ancho(y) + .006) & (y < AC.ESC_P - .05 * np.abs(x) / AC.ESC_W) & (y > AC.ESC_T)
            if d[md].any() and h[md & d].mean() > .012: d &= ~md                                               # (la mano de la espada, cuando le pasa por delante)
            if not (h[d] > 0).any(): continue
            x, y, h = x[d], y[d], h[d]; ce = np.round(x / .04).astype(int) * 100 + np.round(y / .04).astype(int); o = np.lexsort((-h, ce)); _, pr = np.unique(ce[o], return_index=True); o = o[pr]; G = np.stack([np.ones(len(o)), -y[o], x[o]], 1); h = h[o]; z = np.zeros(3); reg = np.diag([.14, .016, .032])                       # (despegarse cuesta más que abrir la punta, y girar, en el medio)
            for _ in range(12): f_ = h - G @ z; a = f_ > 0; z = np.linalg.solve(G[a].T @ G[a] + reg, G[a].T @ h[a]) if a.any() else z * .8
            F[w] = z
        if not np.abs(F).max() > 1e-4: continue
        D = np.stack([np.interp(np.arange(n), cu_, F[:, j]) for j in range(3)], 1); bu = 'wrap' if c.get('bucle') else 'nearest'; top = np.array([tope[0], math.radians(tope[1]), math.radians(tope[2])]); D[:, 0] = np.maximum(D[:, 0], 0); D[:, 1:] = np.arctan(D[:, 1:]); D = top * np.tanh(D / top); s_ = np.sign(D[np.abs(D).argmax(0), range(3)]); D = s_ * mx(np.maximum(D * s_, 0), 5, axis=0, mode=bu); D = gf(D, 2.0, axis=0, mode=bu); D[lejos] = 0
        a, b = -D[:, 1] / 2, -D[:, 2] / 2; gi = qmul(np.stack([np.sin(a), 0 * a, 0 * a, np.cos(a)], 1), np.stack([0 * b, np.sin(b), 0 * b, np.cos(b)], 1)); c['pistas']['escudo'] = t + qrot(qmul(qinv(Q[:, pa]), Q[:, i]), np.c_[0 * a, 0 * a, D[:, 0]]); q[:, i] = qmul(q[:, i], gi); c['q'] = C.cu.qseguido(qnor(q)); dicho[c['n']] = (round(float(D[:, 0].max()) * 100, 1), round(math.degrees(np.abs(D[:, 1]).max())), round(math.degrees(np.abs(D[:, 2]).max())))
        if c.get('bucle'): c['q'][-1] = c['q'][0] * np.where((c['q'][-1] * c['q'][0]).sum(-1, keepdims=True) < 0, -1, 1); c['pistas']['escudo'][-1] = c['pistas']['escudo'][0]
    dice('el escudo se aparta (cm, grados que abre la punta, grados que gira):', dict(sorted(dicho.items(), key=lambda q: -q[1][1])[:16])); return K
def medidas(p):
    """Lo que necesita quien lo mueva: la espada y el escudo, en metros y en el marco de su hueso."""
    return dict(espada=dict(hueso='arma', mano='hand_r', hoja=AC.HOJA, guarda=AC.PUNO_A, punta=round(AC.PUNO_A + .006 + AC.HOJA, 3), pomo=AC.POMO), escudo=dict(hueso='escudo', brazo='lowerarm_l', alto=[AC.ESC_T, AC.ESC_P], ancho=AC.ESC_W))
def ficha(p, K):
    hay = {k['n'] for k in K}; import heroe_templario_clips as TK
    return dict(nota='El templario. Lo escriben herramientas/acto3d/cuerpos/heroe_templario.py y heroe_templario_clips.py: no tocar a mano.', heroe=True, talla=1.0, alto=1.93, cortes=False, ropa=dict(grupos=RO.ropa_de(p, PROPIOS)['grupos'] if getattr(p, 'ropero', None) else PROPIOS), poderes=TK.PODERES, acciones=dict(espera=[dict(clip=c, cada=[7, 14], veces=[1, 1], mezcla=.34) for c in ('quieto_2', 'quieto_3', 'quieto_4', 'quieto_5') if c in hay]), luces={'luz_lampara': dict(color=[4.4, 2.5, 1.05], alcance=8)}, vara=dict(hueso='arma', mano='hand_r', largo=1.05, punta=[0, round(AC.PUNO_A + AC.HOJA, 3), 0], pie=[0, AC.POMO, 0], luz='luz_lampara'), **medidas(p), marchas=[dict(clip=c) for c in ('caminar', 'correr') if c in hay])
def escribe(p, K, prueba=False):
    """El archivo y su ficha, en su sitio o (de prueba) en la carpeta temporal."""
    for m in p.L:                                                                                      # los pesos simulados, también en el nivel de cerca
        if getattr(m, 'tela', None) and getattr(m, 'jf', None) is not None and getattr(m, 'uvf', None) is not None: j = list(m.jf); j[7], j[8] = C.mejores(p.panos[m.tela[0]].pesos(m.uvf[:, 0], m.uvf[:, 1], p), np.arange(p.nb)); m.jf = tuple(j)
    CP.bate(p, K); CP.ata(p); [p.cuelgan.setdefault(f'tela_{n}_{q}', dict(rigidez=60, peso=1.0, viento=.2, freno=.5, fija=True)) for n, pa in p.panos.items() for q in pa.J]; rz = C.RAIZ
    try:
        if prueba: C.RAIZ = f'{C.TMP}/raiz'
        return G.escribe(p, K, ficha(p, K), f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d')
    finally: C.RAIZ = rz
def completa(p, K):
    """Los movimientos se guardan con los huesos que había al hacerlos: si después se cosió una prenda que trae el suyo (lo que cuelga del cinto), entra en su reposo."""
    for c in K:
        n = c['q'].shape[1]
        if n < p.nb: c['q'] = np.concatenate([c['q'], np.broadcast_to(p.esq.q[n:p.nb], (len(c['q']), p.nb - n, 4))], 1)
    return K
def vuelve(): p = HA.Heroe.__new__(HA.Heroe); p.D = f'{C.TMP}/{ID}'; p.vuelve(); return p
def principal(a):
    prueba = os.environ.get('PRUEBA') == '1'
    if 'armar' in a: p = armar({'': None}.get(os.environ.get('ROPA', ''), 'todas' if os.environ.get('ROPA') == 'todas' else [x for x in os.environ.get('ROPA', '').split(',') if x])); p.cuaja(); p.cercas = {}; p.guarda(); HA.limpia_memo(160e6)
    if 'clips' in a:
        import heroe_templario_clips as TK
        i = a.index('clips'); solo = a[i + 1].split(',') if len(a) > i + 1 and a[i + 1] != 'escribe' else None; p = vuelve(); K = TK.clips(p, solo); dice('clips:', {k['n']: len(k['q']) for k in K}); ru = f'{p.D}/clips.pkl'
        if solo and os.path.exists(ru): V = pickle.load(open(ru, 'rb')); K = [next((k for k in K if k['n'] == v['n']), v) for v in V] + [k for k in K if k['n'] not in [v['n'] for v in V]]
        pickle.dump(K, open(ru, 'wb'))
    if 'escribe' in a: p = vuelve(); K = completa(p, pickle.load(open(f'{p.D}/clips.pkl', 'rb'))); K = R.mueve(p, K); dice('la ropa, movida'); K = K if os.environ.get('SIN_APARTA') else aparta(p, K); escribe(p, K, prueba); prueba or G.revisa(ID)
if __name__ == '__main__': principal(sys.argv[1:] or ['armar', 'clips', 'escribe'])
