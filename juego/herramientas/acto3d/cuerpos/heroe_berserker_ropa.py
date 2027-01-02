"""El ropero del berserker (2 ene 2027): las prendas que caen en el juego, cortadas para un hombre que no entra en lo de nadie. Casi todo sale de ropero.py tal cual; acá está lo que él se cose a su manera (`RO.SUYAS`):

- **Nada tiene mangas.** Los nudos de los brazos son sus barcos y no los tapa nada: a la túnica y a la camisa se las arrancó (queda el canto deshilachado), al jubón no le entran, y la cota y la coraza le llegan al hombro. Todas se cortan por la misma sisa que su peto.
- **Lo de tela no le cierra.** La túnica y la camisa son de otro: se abren adelante, del cuello al cinto, más donde más panza hay, y las cierra con soga de barco, tirante.
- **La piel de lobo no se guarda nunca** (grupos `lobo` y `lobo_alto`, en heroe_berserker_piel.py). Sobre placas va atada con dos correas (`lobo_correas`). Con una capa de verdad el lomo queda debajo y asoman el cuello y los hombros. Con hombreras, tabardo o pieles sale lo justo
  para quedar por fuera: lo hace la tarjeta (`PELO_VM` en pelaje_glsl.ts) y lo repite mezclas_ropa.py (`empuje`).

Lo llama heroe_berserker.py (`ROPA=todas`)."""
import math, inspect, numpy as np
import gente as G, gente_ropa as R, ropero as RO, heroe_berserker_piel as PI, heroe_berserker_traje as TR
from gente import C, u_, sm, mez, rn, campo_de, c3
from ropero import GR, ZO, PAÑO, OTRO, METAL, RIBETE, gris, mate, pega, curva, junta
n3 = lambda *a: np.array(a, float); ID = 'berserker'

def suya(*ayudas, de=None, con=()):
    """Anota una prenda suya. `de`: la del ropero de la que sale (si cambia aquella, esta se vuelve a coser)."""
    def pon(fn): RO.SUYAS.setdefault(ID, {})[fn.__name__] = (fn, ayudas, con, [inspect.getsource(x) for x in (fn, *ayudas)] + (RO.PRENDAS[de][3] if de else [])); return fn
    return pon
class con_otras:
    """Mientras se cose una prenda del ropero le presta otras ayudas: `con con_otras(mangas=nada): RO.cuero(r)`."""
    def __init__(s, **k): s.k = k
    def __enter__(s): s.v = {n: getattr(RO, n) for n in s.k}; [setattr(RO, n, f) for n, f in s.k.items()]
    def __exit__(s, *a): [setattr(RO, n, f) for n, f in s.v.items()]
nada = lambda *a, **k: None

# ================================================================ la sisa: por dónde se corta todo
def sisa(r, k=1.0):
    """La misma boca que su peto: una bola alrededor del hombro. Positivo queda."""
    p, e = r.p, r.e; R3 = p.c.giro_w('spine_03'); return lambda V: np.minimum.reduce([RO.fuera_de(V, p.J(f'upperarm_{l}') + R3 @ n3(.062 * s, -.040, .004) * e, n3(.118, .150, .112) * e * k, R3) for l, s in (('l', 1), ('r', -1))])
def sin_mangas(r, cuales, k=1.0, roto=0.0, off=.005, borde=None):
    """Cambia `r.cose`: las piezas de `cuales` se cortan en la sisa, con el canto metido contra la piel (si no, queda un hueco por donde se ve la prenda por dentro). `roto`: cuánto muerde el desgarro. `borde(r, nombre, V, N, T, W, S)`: con qué se remata."""
    viejo = r.cose; S = sisa(r, k); F = r.M.campo('tb', 0, .02); e = r.e
    def cose(nombre, esculpe, meta, s0, zona=0, h=.0052, corta=None, mover=None, **q):
        if nombre not in cuales: return viejo(nombre, esculpe, meta, s0, zona, h, corta=corta, mover=mover, **q)
        def mu(V, N, tg):
            V = np.array(mover(V, N, tg) if mover else V)
            for _ in range(3): d, n = F(V)[:2]; V = V - n * (np.maximum(d - off * e, 0) * sm(.034 * e, .0, S(V)) * .8)[:, None]
            return V
        def co(V, tg): x = S(V) - (roto * e * np.maximum(0, rn(V * [1, 1, 1], 46, r.p.s0 + s0 + 9, 2)) * 1.8 if roto else 0); return np.minimum(corta(V, tg), x) if corta else x
        o = viejo(nombre, esculpe, meta, s0, zona, h, corta=co, mover=mu, **q); borde and borde(r, nombre, *r.ult, S); return o
    r.cose = cose; return S
def canto_cosido(ancho, zona, base=.56, M=None):
    def fn(r, nombre, V, N, T, W, S): r.ribete(f'{nombre}_sisa', V, N, T, None, ancho * r.e, zona, W=W, vale=S(V) < .016 * r.e, alza=.0030, paso=.034, base=base, **({'M': M} if M else {}))
    return fn
def orilla(V, T):
    """Las aristas del borde de una malla."""
    E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); q = np.sort(E, 1); _, i, n = np.unique(q, axis=0, return_index=True, return_counts=True); return E[i[n == 1]]
def flecos(r, nombre, V, N, T, W, vale, zona, hacia, largo=(.016, .046), ancho=.007, paso=.017, dado=5, cae=.5):
    """La tela arrancada: hilachas y tiritas que salen del borde, cada una de su largo. `vale`: en qué puntos. `hacia(V)`: para dónde se fue la manga."""
    e = r.e; B = orilla(V, T); B = B[vale[B[:, 0]] & vale[B[:, 1]]]; g = np.random.default_rng(dado); B = B[g.permutation(len(B))]; P = []; X = []; Y = []; Z = []; I = []
    for a, b in B:
        o = (V[a] + V[b]) / 2
        if P and np.linalg.norm(np.array(P) - o, axis=1).min() < paso * e * g.uniform(.6, 1.3): continue
        P.append(o); n = u_(N[a]); d = u_(hacia(o[None])[0] * (1 - cae) + n3(0, -cae, 0) + g.normal(0, .25, 3)); t = u_(np.cross(n, d)); l = e * (largo[0] + (largo[1] - largo[0]) * g.random() ** 1.8); w = e * ancho * g.uniform(.5, 1.3); q = o - d * .004 * e; x = np.array([q - t * w / 2, q + t * w / 2, q + d * l * .55 - t * w * .36 + n * .003 * e, q + d * l * .55 + t * w * .36 + n * .003 * e, q + d * l + n3(0, -cae * .3, 0) * l]); k = len(X) * 5
        X.append(x); Y.append(np.tile(n, (5, 1))); Z.append([[k, k + 1, k + 3], [k, k + 3, k + 2], [k + 2, k + 3, k + 4]]); I += [a] * 5
    if not X: return
    v, n_, t = np.concatenate(X), np.concatenate(Y), np.concatenate(Z).astype(np.int32); K = gris(np.tile([.40, .44, .56, .60, .72], len(X)) * np.repeat(g.uniform(.8, 1.15, len(X)), 5)); r.mete(nombre, v, n_, t, K, mate(len(v), .92, 0, .08), W[np.array(I)], 9999, zona, piso=.6, liviana=0.0)
def hacia_el_brazo(r):
    p = r.p; A = {s: u_(p.J(f'lowerarm_{l}') - p.J(f'upperarm_{l}')) for l, s in (('l', 1), ('r', -1))}; return lambda V: np.where((r.lado_de(V) > 0)[:, None], A[1], A[-1])

# ================================================================ lo de tela: le queda chico
CLARA = dict(base=.50, luz=.84, honda=.20); BORDE = dict(base=.78, M=(.46, .30, .04, 0))                # la lana de él va un 18 % más clara que la de los demás (de noche la parda se perdía contra el piso) y el galón es de hilo que agarra la luz
ABRE = ([1.00, 1.06, 1.12, 1.18, 1.26, 1.36, 1.46, 1.54], [.026, .050, .076, .074, .054, .042, .058, .094])      # a cada altura, la mitad de lo que no cierra (m)
def abierta(r):
    """Lo que no le cierra adelante. Positivo: tela; negativo: la panza al aire."""
    p, e = r.p, r.e; x0, zc = p.J('spine_02')[0], p.w('spine_02', (0, 1.2, -.02))[2]; me = lambda y: np.interp(y, *ABRE) * e
    def g(V): y = V[:, 1] / e; return np.where(V[:, 2] > zc, np.abs(V[:, 0] - x0 + .004 * e * np.sin(y * 13)) - me(y) - .003 * e * rn(V, 40, 21, 2), .2)
    g.medio = me; g.x0 = x0; return g
def panza(p, M):
    """La panza y el pecho al aire por donde no le cierra lo de tela. Va siempre (grupo 0), debajo de todo: así la foto de la túnica en la bolsa es una túnica y no un pedazo de él."""
    r = RO.Ropero(p, M); r.g = 0; e, w, ab = r.e, p.w, abierta(r)
    def piel(V, N, T, tg, s_): K, Mm = TR.pinta_brazo(p, V, N, T); x = np.abs(V[:, 0] - ab.x0) / e; y = V[:, 1] / e; pe = sm(-.10, .45, rn(V * [1, .34, 1], 74, s_ + 3, 2)) * sm(.085, .012, x + .05 * np.abs(rn(V, 20, s_ + 4, 2))) * (.55 + .45 * sm(1.22, 1.34, y)); K = mez(K, c3(.150, .098, .066), .82 * pe); q = np.zeros(len(V)); return K, Mm, q, q
    r.cose('panza_piel', lambda c: M.masa('t', .0015, .03, 0, en=c), 130, 61, 0, h=.0066, pinta=piel, corta=lambda V, tg: np.minimum.reduce([.026 * e - ab(V), V[:, 1] - r.yc - .004 * e, w('spine_03', (0, 1.47, 0))[1] - V[:, 1]]), pesos='torso', piso=.86, liviana=.4)
    p.L += r.L
def soga_de(r, P, grueso, W, dado=0):
    v, n_, t, uv = C.tubo_malla(np.asarray(P, float), grueso, 4); ra = np.clip(.42 + .50 * np.sin(uv[:, 0] * 210 + uv[:, 1] * 2) + .35 * rn(v, 60, dado, 2), 0, 1); return v, n_, t, mez(TR.SOGA[0], TR.SOGA[1] * 1.08, ra), W(v)
def tunica(r, clave, ruedo, vuelo, frunces, hondo_, galon, s0, raja=0.0, meta=(520, 640), dado=3, g=.016, roto=.0):
    """La túnica de otro hombre: sin mangas, abierta adelante y atada con soga sobre la panza."""
    p, M, e = r.p, r.M, r.e; w = p.w; S = lambda x, y, z: w('spine_03' if y > 1.24 else 'spine_02' if y > 1.11 else 'spine_01', (x, y, z)); Z = ZO['torso']; ab = abierta(r); bo = RO.cerco(p.c, M.campo('t', 0, .05), 'spine_01', 1.088, 26, off=.004)[0]; ha = hacia_el_brazo(r); Si = sisa(r, .94)
    def cuerpo(c): M.masa('t', g, .06, 0, en=c); RO.relleno(r, c, g); c.tubo(list(bo) + [bo[0]], .020 * e, k=.05); RO.escote(c, p, 1.500, .070)
    sin_mangas(r, (f'{clave}_cuerpo',), .94, .011, .006)
    V0, W0, c = r.cose(f'{clave}_cuerpo', cuerpo, meta[0], s0, Z + PAÑO, h=.0054, pinta=lambda V, N, T, tg, s_: (lambda q: (RO.hoyo(q[0], tg, .14), *q[1:]))(RO._pano(V, N, T, s_, **CLARA)), corta=lambda V, tg: np.minimum(V[:, 1] - r.yc + .030 * e, ab(V)), mover=lambda V, N, tg: r.cinturon(V, N), pesos='torso',
                       pliega=lambda c: [(w('pelvis', (0, 1.00, 0)), S(0, 1.24, 0), .19, .0085, .048, .8)] + [(S(.12 * q, 1.44, .05), w('spine_01', (.03 * q, 1.06, .10)), .13, .0075, .050, .8) for q in (1, -1)]); V, N, T, W = r.ult; cb = campo_de(c)
    flecos(r, f'{clave}_hilachas', V, N, T, W, Si(V) < .022 * e, Z + PAÑO, ha, dado=s0); r.ribete(f'{clave}_canto', V, N, T, None, .016 * e, Z + RIBETE, W=W, vale=(ab(V) < .010 * e) | ((V[:, 1] / e > 1.46) & (Si(V) > .03 * e)), alza=.0034, paso=.040, **BORDE)
    # la soga: cruzada de lado a lado, tirante sobre la panza, con las dos puntas
    Wc = R.cose_de(p, V0, W0); ys = np.array([1.432, 1.376, 1.318, 1.258, 1.196, 1.134, 1.078]); pu = lambda s, y: S(s * (np.interp(y, *ABRE) + .013), y, M.lado(y, 0) + g + .05); O = []
    for i in range(len(ys) - 1):
        for s in (1, -1): a, b = pu(s, ys[i]), pu(-s, ys[i + 1]); P = pega(np.array([a, a + (b - a) * .33, (a + b) / 2, a + (b - a) * .67, b]), cb, .0065 * e, 16) + n3(0, 0, .0026 * (1 + s)) * e; O.append(soga_de(r, P, .0062 * e, Wc, i * 2 + s))
    O.append(soga_de(r, pega(np.array([pu(-1, ys[0]), S(0, ys[0] + .006, M.lado(1.43, 0) + .05), pu(1, ys[0])]), cb, .0075 * e, 14), .0060 * e, Wc, 30)); no = pega(S(.006, 1.070, M.lado(1.07, 0) + .05)[None], cb, .016 * e, 14)[0]
    for s, la in ((1, .150), (-1, .112)): x = np.linspace(0, 1, 6); O.append(soga_de(r, np.array([no + n3(s * (.012 + .030 * q + .006 * math.sin(q * 7)), -la * q * 1.0, .012 * math.sin(q * 3.1) + .018 * (q > 0)) * e for q in x]), .0058 * e, lambda v: np.tile(Wc(no[None]), (len(v), 1)), 40 + s))
    V, N, T = junta([q[:3] for q in O]); r.mete(f'{clave}_soga', V, N, T, np.clip(np.concatenate([q[3] for q in O]), 0, 1), mate(len(V), .84, 0, .05), np.concatenate([q[4] for q in O]), 9999, 0, piso=.62, liviana=.4)
    # ---- la falda, como la de los demás
    q = r.falda(clave, ruedo, vuelo, frunces, hondo_, g=.020, dado=dado, off=.012); t = R.Tela(q, 3, .0050, p.s0 + s0 + 5); K, Mm, cv, n1 = RO._pano(t.V, t.N, t.T, p.s0 + s0 + 6, t.cv, gasto=.65, pl=RO.pliegue(t.V, t.N, t.T, tope=.0075), **CLARA); K = K * (1 - .22 * sm(.06, .0, t.baja))[:, None]; L = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, -1], axis=0), axis=1).sum(); d = np.minimum(t.u, 1 - t.u) * L; al = t.baja / t.baja.max(); cierra_ = d - raja * sm(.18, .95, al) if raja else np.full(len(d), 1.0); tm = t.h - .004 - .010 * np.abs(RO.ondas(t.s, 6, s0)) - (roto * R.filo(t.s, s0 + 3, .11, .8, .2) if roto else 0)
    if ruedo < .30 * e: K = RO.barro(K, t.V, n1, .20, .85, e)
    V, N, T, K, Mm, uv = RO.corta_tela(t, np.minimum(tm, cierra_), K, Mm); r.cuelga(f'{clave}_falda', V, N, T, K, Mm, meta[1], Z + PAÑO, uv=uv); r.ribete(f'{clave}_ruedo', V, N, T, uv, galon, Z + RIBETE, vale=uv[:, 1] > .32, alza=.0052, paso=.042, **BORDE)
AYUDAS = (suya, sisa, sin_mangas, canto_cosido, orilla, flecos, hacia_el_brazo, abierta, soga_de, tunica)
@suya(*AYUDAS, de='tela')
def tela(r):
    """La túnica larga: le arrancó las mangas y no le cierra."""
    tunica(r, 'tela', .125 * r.e, .165, 12, .028, .036 * r.e, 40, raja=.11, dado=3, g=.017)
@suya(*AYUDAS, de='camisa')
def camisa(r):
    """La camisa, a medio muslo: lo mismo, más corta y más rota."""
    tunica(r, 'camisa', r.p.w('pelvis', (0, .690, 0))[1], .085, 10, .014, .040 * r.e, 45, meta=(480, 340), dado=4, g=.015)

# ================================================================ cuero y hierro: hasta el hombro
@suya(sisa, sin_mangas, canto_cosido, con_otras, de='cuero')
def cuero(r):
    """El jubón, sin mangas: las láminas de arriba se quedan, las que bajaban por el brazo no."""
    sin_mangas(r, ('jubon',), .98, off=.006, borde=canto_cosido(.020, ZO['torso'] + RIBETE, .60, (.70, .04, 0, 0)))
    with con_otras(mangas=nada): RO.cuero(r)
    r.L = [m for m in r.L if '_hombro_b_' not in m.nombre]
@suya(con_otras, de='malla')
def malla(r):
    """La cota le llega a media bola del hombro. (La manga se mide contra el brazo solo, `que='b'`: contra el brazo y el tronco, en un hombro tan ancho el arranque se abría por detrás y se le salía por la capa. Por lo mismo empieza ya en el brazo.)"""
    mm = RO.manga_malla
    with con_otras(mangas=nada, manga_malla=lambda r, n, g, t0, t1, z, **k: mm(r, n, g, .035, .255, z, **{**k, 'vuelo': .005 * r.e, 'que': 'b'})): RO.malla(r)
@suya(con_otras, de='placas')
def placas(r):
    """La coraza sin nada debajo: por la sisa sale él."""
    with con_otras(mangas=nada, manga_malla=nada): RO.placas(r)

@suya(de='hombreras')
def hombreras(r):
    """Las de todos, sin la punta que llega al cuello: la tapa la piel de lobo, y por detrás se salía por la capa."""
    viejo = r.cose
    def cose(nombre, esculpe, meta, s0, zona=0, h=.0052, corta=None, **q):
        if nombre.startswith('hombrera_a_'): c0, s = corta, 1 if nombre.endswith('_l') else -1; corta = lambda V, tg: np.minimum(c0(V, tg), (RO.local_de(r, V, 'upperarm', s)[1] + .27) * .28)
        return viejo(nombre, esculpe, meta, s0, zona, h, corta=corta, **q)
    r.cose = cose; RO.hombreras(r)
# ================================================================ la corona
@suya(con_otras, de='corona')
def corona(r):
    """La corona se la encajó de un manotazo: hundida hasta la frente, torcida, apretándole el pelo. (Como la llevan los otros le quedaba apoyada arriba, como el adorno de una torta.)"""
    viejo = RO.cabezal; G_ = C.f.rot((0, 0, 1), math.radians(7)) @ C.f.rot((1, 0, 0), math.radians(5))
    def cabezal(r): p, h, R_, k, loc = viejo(r); return p, (lambda q: h(tuple(G_ @ n3(*q) + n3(.002, -.040, .004)))), R_ @ G_, k, loc
    with con_otras(cabezal=cabezal): RO.corona(r)
# ================================================================ la capa de verdad, encima del lomo
def molde_capa(p, M):
    """La capa nace angosta entre los hombros, por fuera de la piel, y cae derecha por la espalda hasta la pantorrilla. (El molde de todos le agarraba los hombros, que son el doble de anchos, y se le paraba como dos alas.)"""
    if 'capa' in p.panos: return p.panos['capa']
    e, w = p.e, p.w; b = M.masa('t', .074, .08); b.L += M.masa('p', .030, .05).L; b.cap(w('pelvis', (0, .97, -.030)), w('pelvis', (0, .16, -.050)), .190 * e, .310 * e, k=.05); [b.cap(w('spine_03', (.110, 1.400, -.084), s), w('clavicle', (.235, 1.448, -.092), s), .130 * e, .124 * e, k=.05) for s in (1, -1)]
    X, u, v, m = R.molde_manto(p, w('neck_01', (0, 1.470, 0))[1], .136 * e, ([0, 100, 140, 180], [1.02 * e, 1.02 * e, 1.05 * e, 1.07 * e]), .30, 124, 124, 8, .020, 64, 34, z0=w('neck_01', (0, 1.50, -.030))[2], cae_=.026, campo=campo_de(b), off=.012, desde=.22); X = R.suelta(X, m, False, np.where(v < .055, 1.0, 0), b.tabla(), .012, cuadros=50, viento=(0, 0, -.35))
    bu = RO._bulto_capa(p, M, .072); bu.ra[bu.falda] += .026 * e; bu.rb[bu.falda] += .020 * e          # (las caderas de él con el faldar puesto)
    b2 = R.Bulto(p, [('pelvis', w('pelvis', (.095, .905, -.262)), w('pelvis', (.262, .955, -.150)), .050 * e, .062 * e)]); [setattr(bu, k, np.concatenate([getattr(bu, k), getattr(b2, k)])) for k in ('h', 'ra', 'rb', 'a', 'b')]      # (y el cuerno: la capa le pasa por encima)
    at = lambda u, v: v < .26 * (1 - .45 * np.abs(2 * u - 1) ** 2)                                     # (entre los hombros la aprieta la piel que tiene encima: suelta, el espaldar se le salía por el medio)
    return RO.Capa(p, 'capa', X, m, False, .06, lambda V: p.torso_pesos(V, M.masa('t')), {'abc'[i]: (q, [.25, .48, .73, .98]) for i, q in enumerate((.14, .5, .86))}, 'spine_03', bu, off=.014, abre=.30, aire=.2402, forma=2.4, suelto=at)
def junta_cuello(r, c, F):
    """La junta con un rollo bajo sobre la piel, de hombro a hombro por la nuca: así el cuello del lobo le asoma por encima."""
    p, e, w = r.p, r.e, r.p.w; F3 = r.M.campo('t', .072, .07); L = []
    for y, ra, g in ((1.478, .150, .0150), (1.462, .164, .0170)):
        A = np.radians(np.linspace(74, 286, 15)); P = np.array([w('neck_01', (math.sin(a) * ra, y - .030 * math.cos(a), -.024 + math.cos(a) * ra)) for a in A]); d, n = F3(P)[:2]; P = P + n * np.maximum(.002 - d, 0)[:, None]; c.tubo(P, np.interp(np.linspace(0, 1, 15), [0, .14, .5, .86, 1], [.55, .9, 1, .9, .55]) * g * e, k=.012); L.append(P)
    return L[1]
RO.CUELLO[ID] = junta_cuello
# ================================================================ la piel, atada
@suya()
def lobo_correas(r):
    """Sobre la coraza la piel de lobo resbala: la ata con las dos correas de siempre, cruzadas en el pecho, cada una con su hebilla de hierro."""
    p, M, e = r.p, r.M, r.e; F = M.campo('t', .041, .07); ma = M.masa('tb', .012); O = []; W = lambda V: p.torso_pesos(V, ma)
    for s in (1, -1):
        cam = [('spine_03', .186 * s, 1.470, .030), ('spine_03', .150 * s, 1.424, .140), ('spine_02', .074 * s, 1.315, .24), ('spine_02', -.026 * s, 1.215, .26), ('spine_01', -.128 * s, 1.125, .22), ('spine_01', -.200 * s, 1.062, .12)]
        q = pega(curva(np.array([p.w(h, (x, y, z)) for h, x, y, z in cam]), 15), F, (.0035 if s > 0 else .0105) * e, 30); N_ = F(q)[1]; v, n_, t = C.correa(q, N_, [0, 1.0, 0], .040 * e, .0070 * e, False); a = rn(v, 24, 812 + s, 2); K = mez(TR.CORREA[0], TR.CORREA[1], np.clip(.55 + .8 * a, 0, 1)); O.append((v, t, K, (.60, 0, .02, 0), 40))
        i = 4; o = q[i] + N_[i] * .010 * e; x_ = u_(q[i + 1] - q[i - 1]); O += RO.hebilla(o, x_, u_(np.cross(N_[i], x_)), N_[i], .060 * e, .068 * e, .0095 * e, c3(.66, .65, .64))
        for i in (2, 7, 9, 11): v, n_, t = RO._clavo(.0085 * e, .0070 * e, 5); G_ = C.u_rot(N_[i], .3); O.append((v @ G_.T + q[i] + N_[i] * .0085 * e, t, c3(.60, .585, .56), (.34, .8, 0, 0), 50))
    V, N, T, K, Mm = C.junta_piezas(O); r.mete('lobo_correas', V, N, T, K, Mm, W(V), 9999, 0, piso=.58, liviana=.45)
