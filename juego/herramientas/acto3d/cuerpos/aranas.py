"""La familia de las arañas del pozo (28 dic 2026): el esqueleto, las patas, los ojos y las marchas que comparten `arana_cueva.py` y `arana_reina.py`. La Madre es la misma araña a otra escala, con otras patas y otra ropa.
Idea de la casa: abajo del valle, lo que vive se viste de lo que la gente enterró.
"""
import math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al
from comun_bestias import v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
PI2 = 2 * math.pi; S = ma.suave; o = ma.onda
LADOS = ('l', 'r'); PATAS = tuple(s + str(i) for s in LADOS for i in (1, 2, 3, 4)); esp = lambda p: v3(p) * [-1, 1, 1]
PISA = dict(pie_dl='l1', pie_dr='r1', pie_tl='l4', pie_tr='r4')      # (los cuatro nombres de pisada que oye el motor)

class Medidas:
    """Las de una araña. k: escala de todo lo que son metros en las posturas."""
    def __init__(s, k, cadera, pie, tramos, factor, cana, dedo, pelvis, pecho, cabeza, panza, quelicero, colmillo, palpo):
        s.k, s.cadera, s.pie, s.tramos, s.factor, s.cana, s.dedo = k, cadera, pie, tramos, factor, cana, dedo; s.pelvis, s.pecho, s.cabeza, s.panza, s.quelicero, s.colmillo, s.palpo = pelvis, pecho, cabeza, panza, quelicero, colmillo, palpo
        s.J = {}      # las coyunturas del lado izquierdo, parada
        for i in (1, 2, 3, 4): s.J[i] = al.Zanca.reposo(cadera[i], pie[i], [q * factor[i] for q in tramos], cana[i], dedo[i])
def esqueleto(M, mas=None):
    """pelvis (el pedicelo, de donde se mueve todo), lomo_2 (el pecho, de donde cuelgan las patas), cabeza, quelíceros con su colmillo, palpos, la panza en dos y las ocho patas de cuatro huesos."""
    E = cb.Esqueleto(); E.pon('pelvis', None, M.pelvis); E.pon('lomo_2', 'pelvis', M.pecho); E.pon('cabeza', 'lomo_2', M.cabeza)
    for l, m in (('l', v3), ('r', esp)): E.pon('quel_' + l, 'cabeza', m(M.quelicero)); E.pon('colm_' + l, 'quel_' + l, m(M.colmillo)); E.pon(f'palpo_{l}_1', 'lomo_2', m(M.palpo[0])); E.pon(f'palpo_{l}_2', f'palpo_{l}_1', m(M.palpo[1]), fin=m(M.palpo[2]))
    E.pon('panza_1', 'pelvis', M.panza[0]); E.pon('panza_2', 'panza_1', M.panza[1])
    for l, m in (('l', v3), ('r', esp)):
        for i in (1, 2, 3, 4):
            for j in range(4): E.pon(f'pata_{l}{i}_{j + 1}', 'lomo_2' if j == 0 else f'pata_{l}{i}_{j}', m(M.J[i][j]), fin=m(M.J[i][j + 1]))
    if mas: mas(E)
    return E.cerrar()
def bicho(E, M, **k):
    P = [al.Zanca(E, f'{l}{i}', [f'pata_{l}{i}_{j}' for j in (1, 2, 3, 4)], (v3 if l == 'l' else esp)(M.J[i][4])) for l in LADOS for i in (1, 2, 3, 4)]
    su = [(f'quel_{l}', n, e) for l, g in (('l', 1), ('r', -1)) for n, e in ((f'abre_{l}', 'y'), ('muerde', 'x'))] + [(f'colm_{l}', 'colmillo', 'x') for l in LADOS] + [q for l in LADOS for q in ((f'palpo_{l}_1', f'palpo_{l}_p', 'x'), (f'palpo_{l}_1', f'palpo_{l}_y', 'y'), (f'palpo_{l}_2', f'palpo_{l}_d', 'x'))]
    return al.Zancudo(E, P, sueltos=su + list(k.pop('sueltos', [])), **k)
def cara(p, abre=0.0, muerde=0.0, colmillo=0.0, palpos=0.0, toca=0.0):
    """La boca: los quelíceros que se abren a los lados y se adelantan, el colmillo que se despliega, y los palpos (toca: los mueve de a uno, como quien teclea)."""
    p.update(abre_l=abre, abre_r=-abre, muerde=-muerde, colmillo=-colmillo); [p.update({f'palpo_{l}_p': -palpos - toca * g, f'palpo_{l}_d': palpos * .6 + toca * g * .5}) for l, g in (('l', 1), ('r', -1))]; return p

# ------------------------------------------------------------------ las patas
#   tramo (0 muslo, 1 canilla, 2 caña, 3 dedo), dónde (0 a 1), radio a lo ancho, radio a lo alto, y si va en la liviana
ANILLOS = [(0, .00, .026, .028, 1), (0, .09, .021, .023, 0), (0, .24, .0225, .0262, 1), (0, .44, .0225, .0250, 0), (0, .66, .0195, .0205, 0), (0, .84, .0170, .0174, 1), (0, .945, .0196, .0205, 1), (1, .035, .0212, .0222, 0), (1, .095, .0190, .0200, 1), (1, .17, .0160, .0168, 0), (1, .34, .0168, .0186, 1), (1, .53, .0162, .0174, 1), (1, .76, .0140, .0144, 0), (1, .93, .0146, .0150, 1), (2, .05, .0150, .0154, 0), (2, .16, .0126, .0130, 1), (2, .50, .0126, .0130, 1), (2, .90, .0124, .0126, 1), (3, .12, .0128, .0130, 0), (3, .50, .0122, .0126, 1), (3, .86, .0096, .0100, 0)]
def pata(E, M, l, i, pinta, grupo=0, gordo=1.0, lados=8, anillos=ANILLOS, blando=.030, codo=.012, punta=.010, hincha=None, pellizca=None):
    """Una pata entera por anillos, con la rótula redonda, pintada por `pinta(tramo, t, arriba, V, N)` (arriba: 1 el lomo de la pata, -1 la panza). Devuelve el Trozo y dónde quedó cada anillo (centro, hacia dónde va y hacia dónde es su lomo) para plantarle púas."""
    J = [np.array(q) for q in M.J[i]]; d = [uni(b - a) for a, b in zip(J[:-1], J[1:])]; L = [float(np.linalg.norm(b - a)) for a, b in zip(J[:-1], J[1:])]; e = uni((J[4] - J[0]) * [1, 0, 1]); n = uni(np.cross(UP, e)); k = M.k; bl = blando * k; ac = np.r_[0, np.cumsum(L)]; C, R, s, tr, tt = [], [], [], [], []
    for g, t, a, b, _ in anillos:
        c = J[g] + d[g] * L[g] * t; u = ac[g] + L[g] * t
        for q, z in ((1, 1.0), (2, .5), (3, .4)):      # la coyuntura redonda: el anillo se corre hacia afuera del codo
            x = (u - ac[q]) / (codo * k * 3); c = c + uni(d[q - 1] - d[q]) * codo * k * z * math.exp(-x * x)
        C.append(c); R.append((a * gordo * k, b * gordo * k)); s.append(u); tr.append(g); tt.append(t)
    if hincha: R = [hincha(g, t, q) for g, t, q in zip(tr, tt, R)]
    V, N, T, T2, ix, an = al.manga(C, R, lados, n, [q for q, a in enumerate(anillos) if a[4]], 2, punta * k / np.mean(R[-1]) / gordo, gira=math.pi / 2, pellizca=pellizca)
    s = np.array(s)[ix]; tr, tt = np.array(tr)[ix].astype(float), np.array(tt)[ix]; s[-1] = ac[4]; tt[-1] = 1.0; g = [sua(ac[q] - bl * z, ac[q] + bl * z, s) for q, z in ((1, 1.0), (2, .7), (3, .5))]; W = np.stack([1 - g[0], g[0] * (1 - g[1]), g[1] * (1 - g[2]), g[2]], 1)
    H = np.tile([E[f'pata_{l}{i}_{j}'] for j in (1, 2, 3, 4)], (len(V), 1)); ra = np.where(s < .035 * k)[0]; w0 = sua(.040 * k, 0, s) * .8; ar = np.sin(an); ar[-1] = 0; col, mat = pinta(tr, tt, ar, V, N)
    # (la raíz va con el pecho: se cambia el hueso que menos pesa)
    for q in ra: j = 3; H[q, j] = E['lomo_2']; W[q] = W[q] * (1 - w0[q]); W[q, j] = w0[q]
    if l == 'r': V, N, T, T2 = V * [-1, 1, 1], N * [-1, 1, 1], T[:, ::-1].copy(), T2[:, ::-1].copy()
    C = np.array(C); t = uni(np.gradient(C, axis=0)); lomo = np.cross(t, n); no = np.tile(n, (len(C), 1)); r = np.array([q[1] for q in R])
    if l == 'r': C, t, lomo, no = (q * [-1, 1, 1] for q in (C, t, lomo, no))
    return cb.Trozo(V, N, T, col, mat, H, W, {1: 2, 2: 3, 3: 6, 4: 7}[i] + (2 if l == 'r' else 0), grupo, T2=T2, nombre='pata'), dict(C=C, t=t, lomo=lomo, n=no, r=r, H=H[np.searchsorted(ix, np.arange(len(C)))], W=W[np.searchsorted(ix, np.arange(len(C)))], tr=[a[0] for a in anillos], tt=[a[1] for a in anillos])
def en_pata(Q, tramo, t):
    """Entre qué anillos cae un lugar de la pata: centro, rumbo, lomo, costado, radio y pesos."""
    x = np.array(Q['tr']) + np.array(Q['tt']); u = tramo + t; j = int(np.clip(np.searchsorted(x, u) - 1, 0, len(x) - 2)); f = (u - x[j]) / (x[j + 1] - x[j]); m = lambda a: a[j] * (1 - f) + a[j + 1] * f; k = j if f < .5 else j + 1; return m(Q['C']), uni(m(Q['t'])), uni(m(Q['lomo'])), Q['n'][j], float(m(Q['r'])), Q['H'][k], Q['W'][k]
def plantar(Q, lista, col, parte, grupo=0, una=2, k=1.0, asp=.55):
    """Púas en una pata. lista: [(tramo, t, ángulo respecto del lomo, largo, ancho, cuánto se acuesta hacia la punta)]."""
    P, D, L, A, H, W = [], [], [], [], [], []
    for tr, t, an, la, w, ec in lista: c, d, lo, no, r, h, we = en_pata(Q, tr, t); f = lo * math.cos(gr(an)) + no * math.sin(gr(an)); P.append(c + f * r * .7); D.append(uni(f + d * ec)); L.append(la * k); A.append(w * k); H.append(h); W.append(we)
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(L), np.array(A), D, una); H, W = np.array(H)[cu], np.array(W)[cu]; c = capa(tono(len(V), col), np.asarray(col) * .45, pu); return cb.Trozo(V, N, T, c, (asp, 0, 0, 0), H, W, parte, grupo, T2=T2, nombre='pua')
def ojo(E, c, r, mira, col, em, hueso='cabeza', grupo=0, lejos=0.0, borde='#0b0a08', filas=4, gajos=7, chico=(3, 5)):
    """Una cuenta que devuelve la luz, con su aro negro. lejos: cuántas veces más grande va en la liviana (0: la misma)."""
    F = cb.eje(uni(mira)); L = []
    for esc, (fi, ga), solo in ([(1.0, (filas, gajos), 'cerca'), (lejos, chico, 'lejos')] if lejos else [(1.0, (filas, gajos), '')]):
        V, N, T = cb.esfera(fi, ga); z = V[:, 2]; k = sua(-.10, .35, z); q = cb.Trozo(v3(c) + V * r * esc @ F, N @ F, T, capa(tono(len(V), hexa(borde)), hexa(col), k), al.brillo(em * k ** 1.5, .12, .2), *cb.pegado(len(V), E[hueso]), parte=1, grupo=grupo, nombre='ojo')
        if solo == 'cerca': q.T2 = q.T[:0]
        if solo == 'lejos': al.solo_lejos(q)
        L.append(q)
    return L

# ------------------------------------------------------------------ las marchas (en metros de una araña de escala 1; `Medidas.k` las agranda)
def andar(M, dur=.60, largo=.50, apoyo=.62, alto=.075, hundido=-.012, junta=0.0, **k):
    """A paso de acecho: el cuerpo va quieto y bajo, las patas salen rápido y se clavan."""
    e = M.k
    def cuerpo(f): return cara(dict(x=.006 * e * o(f, .30), y=(hundido + .005 * o(f, .10, 2)) * e, cabeceo=2 + 1.0 * o(f, .22, 2), alabeo=2.0 * o(f, .05), guinada=1.6 * o(f, .30), panza=3 + 3 * o(f, .30, 2), panza_y=4 * o(f, .42), cabeza_y=-1.6 * o(f, .30)), abre=4, palpos=10, toca=16 * o(f, 0, 2))
    return al.Compas(dur, largo * e, al.tetrapodos(.035), apoyo, dict({q: alto * e for q in PATAS}, l1=alto * 1.7 * e, r1=alto * 1.7 * e), cuerpo, {q: ((-1 if q[0] == 'l' else 1) * junta * e, dict(l1=.03, r1=.03, l4=.02, r4=.02).get(q, 0) * e) for q in PATAS}, desde=0.0, pico=.34, **k)
def lanzada(M, dur=.40, largo=.78, apoyo=.44, alto=.085, hundido=-.045, **k):
    """La corrida: se achata, las patas van más adelante de lo que se alcanza a ver y la panza queda atrás."""
    e = M.k
    def cuerpo(f): return cara(dict(x=.010 * e * o(f, .28), y=(hundido + .010 * o(f, .12, 2)) * e, cabeceo=-1 + 2.2 * o(f, .30, 2), alabeo=3.4 * o(f, .06), guinada=3.2 * o(f, .30), panza=8 + 5 * o(f, .40, 2), panza_y=8 * o(f, .52), cabeza_y=-3.2 * o(f, .30)), abre=12, muerde=6, colmillo=20, palpos=22, toca=10 * o(f, 0, 2))
    return al.Compas(dur, largo * e, al.tetrapodos(.025), apoyo, dict({q: alto * e for q in PATAS}, l1=alto * 1.5 * e, r1=alto * 1.5 * e), cuerpo, {q: ((1 if q[0] == 'l' else -1) * .015 * e, dict(l1=.05, r1=.05, l4=.03, r4=.03).get(q, 0) * e) for q in PATAS}, pico=.32, **k)
def eventos(M, C, dur): return C.pisadas(dur, PISA)
