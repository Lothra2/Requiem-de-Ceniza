"""Nahue, la Novia Ahogada (acto 3, 2 ene 2027). Se casó con el agua para que la ciudad no se hundiera, y el agua le mintió. Una mujer de la ciudad: treinta y pocos, los pómulos anchos de su gente, los párpados que no durmieron, y en cada cachete las dos rayas
de jade con que se pinta a la que va a casarse, que son también por dónde lloró. Arriba, algodón blanco bordado en jade y un pectoral de oro viejo. En la cabeza, un abanico de plumas de garza y tres nenúfares, más ancho que los hombros: es lo que se reconoce de lejos.

De la cintura para abajo este archivo no tiene nada, a propósito: la falda, la cola, el pelo que flota, el velo y las mangas de agua se sueltan jugando (novia_tela.ts), con su peso de agua y no horneados en cada clip. Acá va la mujer y lo que lleva cosido.

    $PY nahue.py armar | clips [clip,clip] | tira clip:f:rumbo,...        (gente.py; los movimientos, en nahue_clips.py)

La clase de cada punto (`zona`) la lee novia_glsl.ts: 1 piel, 2 pelo, 3 algodón, 4 oro, 5 pluma, 6 pétalo, 7 jade, 8 el velo abierto del retrato. Lo que se dobla solo en el agua (pluma y pétalo) lleva cuánto se dobla en `parte.z`; el algodón, a cuánto está de su orilla."""
import os, sys
os.environ['TMP3D'] = '/tmp/w/acto3d/novia/taller'
from al2_ropa import *
from comun_cuerpos import junta_piezas, pega, campo_de, u_rot
import gente_cabezas as CAB, gente_pelo as PE, gente_rostro as RS, json, struct
PIEL = c3(.440, .316, .232); COTON = (c3(.740, .720, .665), c3(.900, .890, .845), c3(.330, .385, .370)); JADE, JADE_C, JADE_H = c3(.085, .330, .270), c3(.300, .640, .520), c3(.030, .125, .110); ORO, ORO_C, ORO_H = c3(.520, .380, .165), c3(.840, .660, .330), c3(.190, .130, .060)
NEGRO = (c3(.022, .022, .030), c3(.050, .052, .068), c3(.155, .175, .205)); GARZA, GARZA_P = c3(.930, .945, .930), c3(.420, .520, .560); PETALO, PETALO_B, POLEN, HOJA = c3(.870, .872, .835), c3(.760, .860, .700), c3(.900, .700, .210), c3(.130, .360, .230)
M_ORO, M_JADE, M_TELA, M_PLUMA, M_FLOR = (.36, .92, 0, 0), (.20, .05, .22, 0), (.90, 0, .14, 0), (.74, 0, .42, 0), (.50, 0, .45, 0); PI2 = 2 * math.pi
ANDA = dict(l=((.42, -.90, .06), (.20, -.92, .34), (.05, -.97, .24), (-.25, .20, .95)), r=((-.42, -.90, .06), (-.20, -.92, .34), (-.05, -.97, .24), (.25, .20, .95)))
def persona(): return G.Persona('nahue', alto=1.755, kc=1.17, km=1.14, hombros=.90, semilla=71, baja=.004, largos=dict(neck_01=1.10, spine_02=1.02, thigh_l=1.03, thigh_r=1.03, calf_l=1.04, calf_r=1.04), postura=dict(spine_01=(-2, 0, 0), spine_03=(-2, 0, 0), neck_01=(3, 0, 0), Head=(-1, 0, 0)), brazos=ANDA, pies=dict(l=(.070, .018, 8), r=(-.070, -.018, -10)))

# ------------------------------------------------------------------ la cara
def nahue(p, ropa=None):
    q = RS.cara(p, PIEL, sexo=1.0, yn=-47.5, yb=-68.0, yc=-110.5, ancho=.975, quijada=.93, menton=.90, pomulo=3.0, hueco=1.3, cachete=.9, frente=.4, ceno=-.9, hundido=.5, arruga=.10, bolsa=.52, surco=.22, oreja=.76, cuello=.86, asim=(.9, .6), rugoso=.10,
        ojos=dict(alto=5.1, bajo=5.0, sube=2.2, baja=-2.5, pico=.2, carga=.45, pega=4.9, globo=14.6), nariz=dict(sale=17.0, puente=.4, giba=.5, grueso=.84, punta=6.6, aleta=15.6, cae=.1, torcida=.3), boca=dict(medio=23.0, arriba=1.14, abajo=1.28, baja=.55), iris=c3(.170, .100, .055), ojera=1.25, rubor=.50, kohl=.42, pestanas=1.1, labio=c3(.345, .185, .160),
        ceja=dict(col=c3(.040, .032, .034), g=.64, alza=.30, ceno=-.55, cae=.30, arco=1.15, claro=c3(.10, .085, .085)), piel_pelo=[(lambda q: CAB.zona_pelo(q, -3), c3(.050, .044, .050), .97)], tapado=lambda q: CAB.zona_pelo(q, -3)); loc = CA.marco(p.c, p.kc)[3]
    for m in p.L:                                                                                      # las dos rayas de jade de cada cachete (la que se casa), una más corta que la otra, y el punto de la barbilla
        if m.nombre not in ('cara', 'cara_lejos'): continue
        x, y, z = loc(m.V).T; ax = np.abs(x); g = 1.5 if m.nombre == 'cara_lejos' else 1.0; n = rn(m.V, 120, 711, 2); r = sum(sm(.0021 * g, .0012 * g, np.abs(ax - a - .0012 * np.sin(y * 60))) * sm(-.0215, -.0245, y) * sm(b - .004, b + .002, y) for a, b in ((.0275, -.052), (.0365, -.044))); d = sm(.0030 * g, .0017 * g, np.hypot(x, y + .0935)); k = np.clip((r + d) * (.80 + .3 * n), 0, .94) * (z > .03); m.C = mez(m.C, JADE * 1.05, k); m.M = np.array(np.broadcast_to(m.M, (len(m.V), 4)), float); m.M[:, 0] = np.where(k > .4, .42, m.M[:, 0])
    return q
CAB.nahue = nahue

# ------------------------------------------------------------------ lo que lleva en la cabeza
def rej(m, k, cer=False): return C.caras(m, k, cer)[1]
def pone_rej(p, nombre, X, K, M, hueso, zona, flex=None, grupo=0, dos=0.0, liviana=1.0, nivel=None, piso=.5, cer=False, hacia=None, **q):
    """Una grilla de puntos (m, k, 3) como pieza. `flex` va escondido en lo que brilla (mat.a) hasta que se escribe el archivo."""
    m, k = X.shape[:2]; V = X.reshape(-1, 3); T = rej(m, k, cer); N = C.normales_de(V, T)
    if hacia is not None and (N * (V - hacia)).sum() < 0: T, N = T[:, ::-1], -N
    K = np.broadcast_to(K, (m, k, 3)).reshape(-1, 3); Mm = np.tile(np.asarray(M, float), (len(V), 1))
    if flex is not None: Mm[:, 3] = np.broadcast_to(flex, (m, k)).reshape(-1)
    W = hueso if isinstance(hueso, str) else hueso(V); return p.mete(nombre, V, N, T, K, Mm, W, 9999, 1, grupo, piso=piso, liviana=liviana, zona=zona, nivel=nivel, **q)
def junta_rej(L):
    """Varias grillas en una sola malla: (X, K, flex)."""
    V, T, K, F, o = [], [], [], [], 0
    for X, k_, f_ in L: m, k = X.shape[:2]; V.append(X.reshape(-1, 3)); T.append(rej(m, k) + o); K.append(np.broadcast_to(k_, (m, k, 3)).reshape(-1, 3)); F.append(np.broadcast_to(f_, (m, k)).reshape(-1)); o += m * k
    V, T = np.concatenate(V), np.concatenate(T); return V, C.normales_de(V, T), T, np.concatenate(K), np.concatenate(F)
def mete_rej(p, nombre, L, M, zona, hueso='Head', **q): V, N, T, K, F = junta_rej(L); Mm = np.tile(np.asarray(M, float), (len(V), 1)); Mm[:, 3] = F; return p.mete(nombre, V, N, T, K, Mm, hueso, 9999, 1, q.pop('grupo', 0), zona=zona, piso=q.pop('piso', .55), **q)
def penacho(b, d, atras, largo, ancho, cae, K1, K2, n=10, s=0, roto=None):
    """Una pluma de garza: el raquis que se arquea y se vence en la punta, y las dos barbas en V, comidas en el borde. `roto`: se quiebra ahí y cuelga."""
    r = np.random.default_rng(s); d = u_(n3(*d)); t = np.linspace(0, 1, n); lado = u_(np.cross(d, atras)); up = u_(np.cross(lado, d)); P = [n3(*b)]; g = d.copy(); h = largo / (n - 1)
    for i in range(1, n):
        g = u_(g + n3(0, -1, 0) * cae * (.10 + 1.0 * t[i] ** 2) * .55 + up * .020); 
        if roto and t[i] >= roto and t[i - 1] < roto: g = u_(g * .25 + n3(0, -1.0, 0) + lado * .15)
        P.append(P[-1] + g * h)
    P = np.array(P); w = ancho * np.interp(t, [0, .10, .34, .62, .86, 1], [.14, .38, .88, 1.0, .66, .03]); mu = 1 - .34 * (r.random(n) < .34) * (t > .25); mv = 1 - .34 * (r.random(n) < .34) * (t > .25); X = np.stack([P - lado * (w * mu)[:, None] - up * (w * .30)[:, None], P, P + lado * (w * mv)[:, None] - up * (w * .30)[:, None]], 1); k = mez(np.tile(K1, (n, 1)), K2, sm(.42, 1.0, t)); K = np.stack([k * .90, mez(k, c3(.98, .97, .92), np.full(n, .5)), k * .96], 1); return X, K, np.repeat((t ** 1.5)[:, None], 3, 1)
def nenufar(c, n, r, giro=0.0, abre=1.0, s=0):
    """Un nenúfar abierto: tres vueltas de pétalos en cuchara, cada una más parada que la otra, y el polen adentro."""
    n = u_(n3(*n)); x = u_(np.cross(n, [.03, .2, 1.0])); z = np.cross(x, n); R_ = np.random.default_rng(s); L = []
    for cu_, (m, l, w, alza, y0) in enumerate(((9, 1.0, .30, .16, 0), (8, .84, .27, .58, .05), (6, .62, .22, 1.10, .09))):
        for i in range(m):
            a = giro + (i + .5 * cu_) / m * PI2 + R_.normal(0, .05); o = x * math.cos(a) + z * math.sin(a); la = np.cross(n, o); t = np.linspace(0, 1, 5); e = alza * abre + R_.normal(0, .05); P = np.array([c + n * (r * (y0 + l * (math.sin(e) * q + .16 * q * q))) + o * (r * l * (math.cos(e) * q)) for q in t]); ww = r * w * np.interp(t, [0, .3, .62, .88, 1], [.34, .86, 1.0, .58, .05]); X = np.stack([P - la * ww[:, None] + n * (ww * .42)[:, None], P, P + la * ww[:, None] + n * (ww * .42)[:, None]], 1); k = mez(np.tile(PETALO_B, (5, 1)), PETALO, sm(.05, .55, t)) * (1 - .05 * cu_); L.append((X, np.stack([k, k * .93, k], 1), np.repeat((.22 * t ** 2)[:, None], 3, 1)))
    a = np.linspace(0, PI2, 8); X = np.stack([np.array([c + n * r * h + (x * math.cos(q) + z * math.sin(q)) * r * g for q in a]) for h, g in ((.10, .20), (.30, .17), (.36, .02))]); L.append((X, np.stack([np.tile(k, (8, 1)) for k in (POLEN * .7, POLEN, POLEN * 1.08)]), np.zeros((3, 8)))); return L
def hoja_agua(c, n, r, s=0, K=HOJA):
    """La hoja redonda con su tajo y el borde apenas levantado."""
    n = u_(n3(*n)); x = u_(np.cross(n, [.03, .2, 1.0])); z = np.cross(x, n); a = np.linspace(.22, PI2 - .22, 13) + s; X = np.stack([np.array([c + (x * math.cos(q) + z * math.sin(q)) * r * g * (1 + .05 * math.sin(5 * q + s)) + n * r * h * (1 + .6 * math.sin(3 * q + s)) for q in a]) for g, h in ((.02, .0), (.60, .03), (1.0, .12))]); return X, np.stack([np.tile(K * k, (13, 1)) for k in (1.45, 1.0, .72)]), np.zeros((3, 13))
def gorro(p, q):
    """Todo lo de la cabeza, sin la cara: el pelo partido al medio, la banda de oro, las orejeras, las plumas y los nenúfares."""
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); uno_ = lambda x, y, z: u_(hh((x, y, z)) - hh((0, 0, 0)))
    k = CA.Pelo(p.c); k.k.huevo(hh((0, .026, -.0235)), n3(.0790, .0865, .0920) * ke, Rh, k=.02, tag=5)
    for s in (1, -1):
        for i in range(8): z0 = .064 - .022 * i; k.mechon([hh(a, s) for a in ((.0025, .1050 - .0011 * i * i, z0), (.030, .1015 - .0013 * i * i, z0 - .002), (.058, .078 - .002 * i, z0 - .006), (.0775, .034 - .004 * i, z0 - .015), (.0790, -.006 - .006 * i, z0 - .026 - .002 * i), (.0700, -.040 - .005 * i, z0 - .040 - .003 * i))], np.array([.0050, .0088, .0098, .0100, .0092, .0060]), funde=.0036, n=12)
        k.mechon([hh(a, s) for a in ((.003, .0865, .0790), (.028, .0800, .0775), (.055, .0610, .0610), (.0735, .0260, .0390), (.0785, -.0120, .0210), (.0800, -.0500, .0120))], np.array([.0050, .0086, .0098, .0098, .0090, .0060]), funde=.0034, n=12)
    V, N, T, tg, tt = k.malla(.0034); K, Mb = CA.pinta_pelo(V, N, T, tg, tt, NEGRO[1], NEGRO[2], NEGRO[0], 7140, ceniza=0); m = p.mete('pelo', V, N, T, K, (.34, 0, .10, 0), 'Head', 620, 1, 0, None, .016, .36, piso=.50, zona=2); m.fina = 1.5
    ropa = getattr(p, 'sobre', None)                                                                    # los mechones mojados que se quedan pegados: de la sien al pecho, por delante de los hombros
    PE.mechones(p, q, 'guedejas', lambda P, N: sm(-26, -12, P[:, 1]) * sm(28, 16, P[:, 1]) * ((P[:, 2] < 30) & (np.abs(P[:, 0]) > 58) & (P[:, 2] > -46)), lambda P: np.interp(P[:, 2], [-46, 30], [330, 285]), 8.0, NEGRO, sep=8.0, dado=5, n=9, sentido=lambda P, N: CAB.por_la_piel(CAB.abajo(P), N, .35), cae=.62, pega=2.4, aire=5, rizo=3.0, vueltas=1.6, junta=.85, cada=7, revuelto=1.0, debajo=ropa, tope=46, sombra=.75, M=(.30, 0, .10, 0), pesos=lambda V, t, W0, P0: CAB.cae_al_pecho(p, q, V, np.pad(W0, ((0, 0), (0, max(0, p.nb - W0.shape[1]))))))
    # la banda de oro viejo: dos hilos y un canal con discos de jade
    n = 44; a = np.linspace(0, PI2, n + 1); el = lambda g, dy: np.array([hh((math.sin(q_) * .0885 * g, .0500 + .0150 * math.cos(q_) + dy, -.0060 + math.cos(q_) * .1085 * g)) for q_ in a]); pf = ((.985, -.0135), (1.045, -.0125), (1.060, -.0085), (1.020, -.0055), (1.020, .0055), (1.060, .0085), (1.045, .0125), (.985, .0135)); X = np.stack([el(g, dy) for g, dy in pf]); K = np.stack([np.tile(c, (n + 1, 1)) for c in (ORO_H, ORO, ORO_C, ORO_H, ORO_H, ORO_C, ORO, ORO_H)]); K = K * (1 + .16 * rn(X.reshape(-1, 3), 60, 7150, 2)).reshape(8, n + 1, 1); pone_rej(p, 'banda', X, K, M_ORO, 'Head', 4, hacia=hh((0, .05, -.006)), liviana=.45)
    O = []
    for i in range(13):
        q_ = (i - 6) * .30; c = hh((math.sin(q_) * .0885 * 1.03, .0500 + .0150 * math.cos(q_), -.0060 + math.cos(q_) * .1085 * 1.03)); nn = u_(c - hh((0, .05 + .015 * math.cos(q_), -.006))); g = 1.9 if i == 6 else 1.0; v, _, t = C.torno([(0, .0042 * g), (.0056 * g, .0034 * g), (.0074 * g, 0)], 9 if i == 6 else 7); R_ = C.u_rot(nn, 0.0); O.append((v @ R_.T * ke + c, t, (JADE_C if i % 2 == 0 else JADE) * 1.0, M_JADE, 60))
    p.suma('cuentas', O, 'Head', liviana=.5, parte=1, zona=7)
    # las orejeras: el disco de jade con su aro y el hilo de oro que cuelga
    for s, l in ((1, 'l'), (-1, 'r')):
        c = hh((.0865, -.0330, -.004), s); nn = u_(Rh @ n3(s, -.05, .42)); R_ = C.u_rot(nn, 0.0); O = [(v @ R_.T * ke + c, t, K_, M_, 50) for (v, _, t), K_, M_ in ((C.torno([(0, .0030), (.0130, .0040), (.0135, 0)], 10), JADE_C, M_JADE), (C.torno([(.0135, .0048), (.0190, .0040), (.0195, -.002), (.0135, -.002)], 12), ORO_C, M_ORO))]
        for j, dx in enumerate((-.008, 0, .008)): v, _, t = C.torno([(0, 0), (.0020, -.004), (.0026, -.030 - .006 * (j == 1)), (.0044, -.036 - .006 * (j == 1)), (0, -.042 - .006 * (j == 1))], 5); O.append((v * ke + c + Rh @ n3(dx * .8, -.017, dx * .5) * ke, t, ORO if j != 1 else ORO_C, M_ORO, 50))
        p.suma(f'orejera_{l}', O, 'Head', liviana=.5, parte=1, zona=4)
    # el abanico: dos vueltas de plumas. Las de los lados se van para atrás y se vencen; a su derecha falta una y otra está quebrada
    L = []; rg = np.random.default_rng(717); at = Rh @ n3(0, .25, -1.0)
    for vuelta_, (m, l0, l1, w, K1, K2, z0) in enumerate(((23, .400, .600, .0178, GARZA * .80, GARZA_P * .80, -.052), (15, .250, .385, .0158, GARZA * .97, mez(GARZA, GARZA_P, np.float64(.45)), -.030))):
        for i in range(m):
            f_ = (i / (m - 1) - .5) * 2; an = f_ * math.radians(112 if vuelta_ == 0 else 98) + rg.normal(0, .034)
            if vuelta_ == 0 and i in (4, 5): continue
            b = hh((math.sin(an) * .074, .048 + math.cos(an) * .046, z0 - .020 * abs(f_))); d = Rh @ n3(math.sin(an), math.cos(an) * .98 + .06, -.24 - .62 * abs(f_) ** 1.6); L.append(penacho(b, d, at, (l0 + (l1 - l0) * abs(f_) ** 1.3) * rg.uniform(.93, 1.06), w * rg.uniform(.9, 1.1), (.24 + .80 * abs(f_) ** 1.4) * rg.uniform(.75, 1.3), K1, K2, s=vuelta_ * 40 + i, roto=.50 if (vuelta_, i) == (0, 7) else None))
    z_ = mete_rej(p, 'plumas', L, M_PLUMA, 5, liviana=.5, piso=.66); z_.M = np.array(z_.M, float); z_.M[:, 2] = np.tile([0, .42, 0], len(z_.M) // 3)      # (lo que deja pasar la luz dice a cuánto está del raquis: con eso la tarjeta le dibuja las barbas)
    # los nenúfares: uno en cada sien y otro arriba, corrido, con sus hojas
    L = nenufar(hh((.0830, .0560, .0420)), Rh @ n3(.80, .30, .62), .078, .2, 1.0, 1) + nenufar(hh((-.0840, .0520, .0380)), Rh @ n3(-.84, .26, .58), .066, .5, .92, 2) + nenufar(hh((.0330, .1120, .0420)), Rh @ n3(.30, .78, .62), .050, .9, .80, 3); mete_rej(p, 'nenufares', L, M_FLOR, 6, liviana=.45, piso=.62)
    mete_rej(p, 'hojas', [hoja_agua(hh((.0980, .0250, .0200)), Rh @ n3(.90, .05, .42), .062, .4), hoja_agua(hh((-.0960, .0300, .0100)), Rh @ n3(-.92, .12, .36), .056, 2.1), hoja_agua(hh((-.0620, .0900, .0330)), Rh @ n3(-.52, .62, .58), .046, 3.9, HOJA * 1.25)], (.34, 0, .25, 0), 6, liviana=.7, piso=.55)
    for m in p.L:
        if m.nombre.startswith(('cara', 'ojo', 'muela', 'ceja', 'pestana', 'lagrim', 'mano')): m.zona = 1
        elif m.nombre.startswith('guedejas'): m.zona = 2

# ------------------------------------------------------------------ el cuerpo
def torso(c, g=1.0): R.talle(c, [('pelvis', .930, -.004, .128, 1.20), ('spine_01', 1.045, .004, .104, 1.18), ('spine_02', 1.150, .002, .100, 1.20), ('spine_03', 1.300, -.006, .113, 1.30), ('spine_03', 1.430, -.026, .086, 1.50)], gordo=g); R.hombros(c, .050 * g); [c.huevo(c.w('spine_03', (.050 * s, 1.262, .060)), n3(.050, .052, .038) * c.e * g, c.giro_w('spine_03'), k=.045) for s in (1, -1)]
def marcha(campo, P0, d, paso, m, baja, off):
    """Camina sobre la ropa desde `P0` hacia `d`, pegada a ella y tirando para abajo: por ahí cae un collar."""
    P = [pega(n3(*P0)[None], campo, off, 20)[0]]
    for _ in range(m): _, N = campo(P[-1][None]); N = N[0]; g = d + n3(0, -baja, 0); g = u_(g - N * (g @ N)); P.append(pega((P[-1] + g * paso)[None], campo, off, 8)[0])
    return np.array(P)
def pectoral(p, campo):
    """El pectoral de oro viejo: tres vueltas de placas de hombro a hombro, una de cada dos con su mosaico de jade, y abajo las gotas que cuelgan. El medio es un disco con el agua tallada."""
    e = p.e; cen = p.w('spine_03', (0, 1.462, -.030)); up = p.c.giro_w('spine_03') @ n3(0, 1, 0); O = []; n = 25; ang = np.linspace(-118, 118, n + 1); G4 = []
    for a in ang: r = math.radians(a); d = n3(math.sin(r), 0, math.cos(r)); G4.append(marcha(campo, cen + d * .066 * e + up * .012 * e, d, .0128 * e, 11, .55 + .35 * max(0, math.cos(r)), .0070 * e))
    X = np.stack(G4, 1)                                                                                # (pasos, ángulos, 3)
    def placa(i0, i1, j0, j1, col, mat, alto, mete=.10):
        """De la fila i0 a la i1 y del rayo j0 al j1 (con fracción), con su canto."""
        from scipy.ndimage import map_coordinates as mc
        f = lambda i, j: np.stack([mc(X[:, :, k], [[i], [j]], order=1, mode='nearest') for k in range(3)], 1)[0]; h = mete; I0, I1, J0, J1 = i0 + h, i1 - h, j0 + h * .9, j1 - h * .9; Q = np.array([f(I0, J0), f(I0, (J0 + J1) / 2), f(I0, J1), f(I1, J1), f(I1, (J0 + J1) / 2), f(I1, J0)]); c = Q.mean(0); _, N = campo(Q); N = u_(N); ar = Q + N * alto * e; ar = ar + (c + N.mean(0) * alto * e - ar) * .10; V = np.concatenate([Q - N * .002, ar, (c + N.mean(0) * alto * 1.25 * e)[None]]); T = [(6 + a, 6 + (a + 1) % 6, 12) for a in range(6)] + [t for a in range(6) for t in ((a, (a + 1) % 6, 6 + (a + 1) % 6), (a, 6 + (a + 1) % 6, 6 + a))]; T = np.array(T, np.int32); w = V[T]; nn = np.cross(w[:, 1] - w[:, 0], w[:, 2] - w[:, 0]); T = T if (nn[:6] * N.mean(0)).sum() > 0 else T[:, ::-1]; O.append((V, T, col, mat, 34))
    rg = np.random.default_rng(73)
    for j in range(n):
        placa(0.0, 1.9, j, j + 1, ORO_C * rg.uniform(.80, 1.0), M_ORO, .0045, .06)
        jade = j % 2 == 0; placa(2.0, 5.2, j, j + 1, (JADE_C if jade else ORO) * rg.uniform(.80, 1.08), M_JADE if jade else M_ORO, .0060, .09)
    for j in range(0, n - 1, 2): placa(5.3, 8.2, j + .5 - .5 * (j == 0), min(n, j + 2.5), (ORO_C if (j // 2) % 2 else ORO) * rg.uniform(.82, 1.0), M_ORO, .0070, .09)
    for j in range(1, n, 2):                                                                           # las gotas: jade y oro, alternadas
        a = X[8, j]; _, N = campo(a[None]); N = N[0]; l = .030 + .012 * math.cos(math.radians(ang[j])); v, _, t = C.torno([(0, 0), (.0030, -.003), (.0068, -l * .62), (.0056, -l * .88), (0, -l)], 6); O.append((v * e + a + N * .008 * e, t, JADE_C if (j // 2) % 2 == 0 else ORO_C, M_JADE if (j // 2) % 2 == 0 else M_ORO, 60))
    c = (X[3, n // 2] + X[3, n // 2 + 1]) / 2; _, N = campo(c[None]); R_ = C.u_rot(N[0], 0.0)
    for pf, col, mat in (([(0, .0100), (.0110, .0105), (.0150, .0060)], JADE_C, M_JADE), ([(.0150, .0080), (.0205, .0125), (.0270, .0095), (.0300, .0)], ORO_C, M_ORO)): v, _, t = C.torno(pf, 16); O.append((v @ R_.T * e + c, t, col, mat, 50))
    return O, X
def armar():
    p = persona(); p.cuelgan = {}; e = p.e; yb = lambda y, z=0.0: p.w('spine_03', (0, y, z)); ct = p.masa(); torso(ct, 1.05); [ct.cap(ct.m('upperarm', (0, .0, 0), s), ct.m('upperarm', (0, .7, 0), s), .062 * e, .060 * e, k=.04) for s in (1, -1)]; cb = campo_de(ct); p.sobre = lambda X: cb(X)[0] - .010; q = nahue(p); gorro(p, q)
    for l in 'lr': mano(p, l, meta=470, gordo=.82, seca=.18, manga=lambda V, l=l: p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}') + .30, brazo=brazo_desnudo(p, .76), ceniza=0)
    for m in p.L:
        if m.nombre.startswith('mano'): m.zona = 1
    # ---- el huipil de algodón: ceñido, con la manga ancha hasta el codo. El bordado lo pone la tarjeta: acá va a cuánto está cada punto de su orilla
    nk = p.w('neck_01', (0, 1.52, 0)); eje_ = u_(p.J('Head') - p.J('neck_01')); rad = lambda V: np.linalg.norm((V - p.J('neck_01')) - ((V - p.J('neck_01')) @ eje_)[:, None] * eje_, axis=1); alt = lambda V: (V - p.J('neck_01')) @ eje_
    def arriba(c): torso(c, 1.06); [R.manga(c, s, (.0500, .0520, .0580, .0680), .40, 0, k=.030) for s in (1, -1)]
    brz = lambda V: np.max([p.a_lo_largo(V, f'lowerarm_{l}', f'hand_{l}') for l in 'lr'], 0)
    def sombra(K, V, N, tg, n1, cv): return mez(mez(K, COTON[2], .55 * sm(.50, .32, cv)), COTON[2] * .55, .9 * (tg == 4))
    V0, W0, c0 = p.prenda('huipil', arriba, COTON, 30, h=.0046, pliega=lambda c: R.tramos_manga(c, .066, .0050, .030) + [(p.w('spine_01', (0, 1.02, 0)), yb(1.33), .14, .0042, .034, .8)], meta=1500, pesos='mangas', pinta=sombra, corta=lambda V, tg: np.where((rad(V) < .060 * e) & (alt(V) > -.055 * e), -1.0, np.maximum((V - p.w('spine_01', (0, .985, 0)))[:, 1], np.where((tg == 1) | p.es_manga(V, tg), .02, -1))), ceniza=0, M=M_TELA, fina=1.3, color=.030)
    m = next(x for x in p.L if x.nombre == 'huipil'); m.zona = 3; mg = p.es_manga(m.V, np.zeros(len(m.V))) | (brz(m.V) > -.45) & (np.abs(m.V[:, 0]) > .16 * e); m.M = np.array(np.broadcast_to(m.M, (len(m.V), 4)), float); m.M[:, 3] = np.where(mg, np.clip((.415 - brz(m.V)) * .26 / .30, 0, .49), .5 + .49 * np.clip((m.V[:, 1] - p.w('spine_01', (0, .985, 0))[1]) / .50, 0, 1))      # 0 a 0,49: la manga, de su boca para arriba (0,30 m); 0,5 a 1: el talle, de la cintura para arriba (0,50 m)
    ch = p.masa(); arriba(ch); cH = campo_de(ch); O, X = pectoral(p, cH)
    V, N, T, K, M = junta_piezas(O); K = K * (1 + .20 * rn(V, 70, 7301, 2) - .10 * sm(.2, .8, rn(V, 24, 7302, 2)))[:, None]; W = p.torso_pesos(V, ch); zo = np.where(M[:, 1] > .5, 4, 7); P_ = p.mete('pectoral', V, N, T, K, M, W, 9999, 0, piso=.5, liviana=.40); P_.zona = lambda V, N, K: np.where(K[:, 1] > K[:, 0] * 1.05, 7, 4)
    # ---- la faja: jade tejido, dos cordones de oro y la placa del medio
    n = 36; a = np.linspace(0, PI2, n + 1); yc = p.w('spine_01', (0, 1.000, 0)); fila = lambda y, off: pega(np.array([p.w('spine_01', (math.sin(q_) * .13, y, math.cos(q_) * .11)) for q_ in a]), cH, off, 26); pf = ((.968, .004), (.972, .013), (.984, .0125), (.988, .0165), (1.000, .0150), (1.030, .0150), (1.042, .0165), (1.046, .0125), (1.058, .013), (1.062, .004)); X = np.stack([fila(y, o) for y, o in pf]); co = (ORO_H, ORO_C, ORO_H, JADE_H, JADE, JADE, JADE_H, ORO_H, ORO_C, ORO_H); K = np.stack([np.tile(c, (n + 1, 1)) for c in co]); z_ = (np.arange(n + 1) % 3 == 0)[None, :, None] * np.array([0, 0, 0, 0, 1, 1, 0, 0, 0, 0])[:, None, None]; K = np.where(z_ > 0, JADE_C, K); Wf = lambda V: p.tabla(len(V), pelvis=.5, spine_01=.5); mm = pone_rej(p, 'faja', X, K, (.55, .15, .05, 0), Wf, 7, hacia=yc, liviana=.5); mm.parte[:] = 0; c = pega(p.w('spine_01', (0, 1.016, .12))[None], cH, .017, 26)[0]; R_ = C.u_rot(u_(n3(0, .05, 1)), 0.0); O = [(v @ R_.T * e + c, t, K_, M_, 50) for (v, _, t), K_, M_ in ((C.torno([(0, .011), (.016, .010), (.022, .004)], 14), JADE_C, M_JADE), (C.torno([(.022, .006), (.030, .012), (.041, .009), (.046, 0)], 16), ORO_C, M_ORO))]; V, N, T, K, M = junta_piezas(O); m = p.mete('placa', V, N, T, K, M, Wf(V), 9999, 0, piso=.55, liviana=.5); m.zona = lambda V, N, K: np.where(K[:, 1] > K[:, 0] * 1.05, 7, 4)
    # ---- las pulseras: tres vueltas de cuentas de jade y un puño de oro
    for l, s in (('l', 1), ('r', -1)):
        O = []; cm = p.masa(); brazo_desnudo(p, .76)(cm, s); cm.cap(cm.m('lowerarm', (0, .66, 0), s), cm.m('lowerarm', (0, 1.0, 0), s), .0225 * e, .0178 * e, k=.012); fm_ = campo_de(cm); ax = lambda t_, q_, r_: pega(cm.m('lowerarm', (math.cos(q_) * r_, t_, math.sin(q_) * r_), s)[None], fm_, .0055 * e, 12)[0]
        for f_, t_ in enumerate((.800, .838, .876)):
            for i in range(9): c = ax(t_, (i + .5 * (f_ % 2)) / 9 * PI2, .024); v, _, t = C.torno([(0, .0058), (.0052, .002), (.0052, -.002), (0, -.0058)], 5); O.append((v * e + c, t, (JADE_C, JADE, JADE_C * .85)[(i + f_) % 3], M_JADE, 80))
        B = np.stack([np.array([pega(cm.m('lowerarm', (math.cos(q_) * .024, t_, math.sin(q_) * .024), s)[None], fm_, o * e, 12)[0] for q_ in np.linspace(0, PI2, 13)]) for t_, o in ((.700, .002), (.706, .0075), (.725, .0062), (.752, .0062), (.771, .0075), (.777, .002))]); T = rej(6, 13); v_ = B.reshape(-1, 3); nn = C.normales_de(v_, T); T = T if (nn * (v_ - v_.mean(0))).sum() > 0 else T[:, ::-1]; O.append((v_, T, ORO_C * .92, M_ORO, 40)); V, N, T, K, M = junta_piezas(O); m = p.mete(f'pulsera_{l}', V, N, T, K, M, f'lowerarm_{l}', 9999, 2 if l == 'l' else 4, piso=.6, liviana=.45); m.zona = lambda V, N, K: np.where(K[:, 1] > K[:, 0] * 1.05, 7, 4)
    # ---- de dónde cuelga lo que se suelta jugando (metros, en su reposo)
    hh, Rh, ke, loc = CA.marco(p.c, p.kc); rd = lambda A: [[round(float(x), 4) for x in v] for v in np.asarray(A).reshape(-1, 3)]; cin = fila(.978, .012)[:-1]; ban = np.array([hh((math.sin(q_) * .0905, .0560 + .0150 * math.cos(q_), -.0060 + math.cos(q_) * .1115)) for q_ in np.linspace(math.radians(62), math.radians(298), 15)]); fre = np.array([hh((math.sin(q_) * .0935, .0600 + .0150 * math.cos(q_), -.0060 + math.cos(q_) * .1155)) for q_ in np.linspace(math.radians(-64), math.radians(64), 9)])
    raiz = []
    for i in range(30): u = (i + .5) / 30; an = math.radians(95 + 170 * u); f_ = i % 3; raiz.append(hh((math.sin(an) * .070, (.018, -.018, -.046)[f_], -.022 + math.cos(an) * .074)))
    p.ancla = dict(cintura=rd(cin), velo=rd(ban), frente=rd(fre), pelo=rd(raiz), cabeza=rd([hh((0, .020, -.010))])[0], talla=round(float(e), 4)); p.sobre = None; return p, q
armar.id = 'nahue'
def remata(ruta):
    """Lo que se dobla y la orilla del bordado viajaron en lo que brilla (mat.a): pasan a `parte.z` y el brillo queda en cero, para que en un retrato sin su programa nada se prenda."""
    b = bytearray(open(ruta, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8 + n]); B = 8 + n; m = j['vertices']; M = np.frombuffer(b, 'u1', m * 4, B + j['atr']['mat']['off']).reshape(-1, 4).copy(); Q = np.frombuffer(b, 'u1', m * 4, B + j['atr']['parte']['off']).reshape(-1, 4).copy(); k = np.isin(Q[:, 3], (3, 5, 6)); Q[k, 2] = M[k, 3]; M[k, 3] = 0; a = B + j['atr']['mat']['off']; b[a:a + m * 4] = M.tobytes(); a = B + j['atr']['parte']['off']; b[a:a + m * 4] = Q.tobytes(); open(ruta, 'wb').write(bytes(b)); print('  rematado:', int(k.sum()), 'puntos')
if __name__ == '__main__':
    import nahue_clips as NC
    a = sys.argv[1:] or ['armar', 'clips']
    if 'armar' in a: p, _ = armar(); p.cuaja(); p.guarda()
    if 'clips' in a: NC.corre(a)
