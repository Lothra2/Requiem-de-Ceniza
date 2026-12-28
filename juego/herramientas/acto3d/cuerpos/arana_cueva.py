"""La araña de pozo: un cuerpo chico y tenso colgado entre ocho patas demasiado largas, con las rodillas por encima del lomo; el racimo de ojos que devuelve la luz y la panza envuelta en su propia seda sucia de ceniza,
con el veneno verde que se le ve a contraluz.
    $PY arana_cueva.py ver [taller|noche] | silueta | clips <nombres|todos> [luz] [lado] | exportar | comprobar
Grupos: 1 la panza de siempre, 2 la preñada (las crías se le mueven adentro), 3 la flaca (panza seca, patas más finas; va a talla 1,16 y así las patas quedan más largas), 4 las patas de todas menos la flaca, 5 lo de la vieja (el cráneo del perro).
"""
import sys, math, pickle, os, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
from aranas import PI2, S, o, PATAS, cara, esp
ID = 'arana_cueva'; ALTO = .72

M = ar.Medidas(1.0, cadera={1: (.060, .290, .142), 2: (.079, .286, .090), 3: (.081, .286, .030), 4: (.068, .291, -.022)}, pie={1: (.405, 0, .600), 2: (.655, 0, .262), 3: (.612, 0, -.180), 4: (.430, 0, -.610)}, tramos=(.400, .350, .255, .115), factor={1: 1.08, 2: 1.0, 3: .93, 4: 1.10},
    cana={1: -74, 2: -76, 3: -77, 4: -74}, dedo={1: -46, 2: -48, 3: -48, 4: -46}, pelvis=(0, .322, -.046), pecho=(0, .318, -.030), cabeza=(0, .322, .128), panza=((0, .336, -.062), (0, .388, -.232)), quelicero=(.021, .306, .184), colmillo=(.030, .226, .232), palpo=((.034, .286, .182), (.062, .262, .270), (.056, .190, .318)))

C = {k: hexa(v) for k, v in dict(ceniza='#9c927c', pata='#7f7665', parda='#534a3f', clara='#c2b9a4', cuero='#2b211b', cuero2='#4d3a2c', craneo='#c0a468', media='#625b50', carbon='#2f2926', negra='#141110', hueso='#cfc4a6', seda='#bdb6a2', seda2='#8a8270', mugre='#5b5243', veneno='#75853a', bilis='#454d24', panza='#77734a', hondo='#20231a', ojo='#e4e39a', ojo2='#c9b866', vino='#4a2420', colmillo='#1a100d', diente='#c9b98f').items()}

# ------------------------------------------------------------------ el pecho y la boca
def pecho(b):
    b.huevo((0, .318, .060), (.090, .050, .116), k=.02, n='caparazon'); b.huevo((0, .332, .136), (.060, .047, .066), k=.045, n='cefalo'); b.huevo((0, .347, .180), (.040, .022, .026), k=.022, n='frente')
    for z, zz, y in ((.072, .150, .322), (.058, .098, .312), (.040, .034, .310), (.022, -.026, .314)): b.tubo([(.006, .371, z), (.046, .362, mez(z, zz, .5)), (.098, y, zz)], (0, 0), op='surco', am=.0085, k=.0125, par=True, n='surco')      # los surcos que se abren desde el hoyo del lomo
    b.huevo((0, .374, .046), (.008, .012, .024), k=.012, op='-', n='hoyo'); b.tubo([(.030, .372, .100), (.050, .352, .150), (.046, .330, .196)], (0, 0), op='surco', am=.006, k=.010, par=True, n='surco')
    for i in (1, 2, 3, 4): h = v3(M.cadera[i]); b.hueso(h * [.42, 1, .92] + v3(0, -.012, .004), h + v3(.012, .008, 0), .0290, .0265, k=.012, par=True, n='coxa')      # las raíces de las patas, apretadas como nudillos
    b.huevo((0, .270, .066), (.046, .026, .088), k=.014, n='esternon'); b.hueso((0, .318, -.030), (0, .334, -.076), .024, .021, k=.018, n='pedicelo'); b.huevo((0, .262, .160), (.026, .016, .026), k=.014, n='labio')
def quelicero(b): b.hueso((.023, .312, .178), (.027, .262, .216), .0290, .0275, k=.012, n='quel'); b.hueso((.027, .262, .216), (.029, .232, .226), .0270, .0190, k=.012, n='quel'); b.tubo([(.032, .318, .200), (.038, .270, .240), (.036, .236, .244)], (0, 0), op='surco', am=-.004, k=.008, n='quel')
def pinta_pecho(V, N, hon):
    n1, n2 = ru(V, 16, 3, 1), ru(V, 46, 2, 4); X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; arr = sua(-.1, .75, N[:, 1]); c = tono(len(V), C['carbon']); c = capa(c, C['media'], .85 * arr * (.75 + .6 * n1)); c = capa(c, C['ceniza'], .70 * arr * np.clip(hon * 1.4 + .1, 0, 1)); c = capa(c, C['negra'], .85 * np.clip(-hon * 1.5, 0, 1))
    c = capa(c, C['clara'], .75 * arr * sua(.018, .006, np.abs(X - .012 - .10 * np.clip(z - .05, -.05, .1)) + .004 * n2) * sua(-.05, .0, z) * sua(.155, .120, z)); cx = np.min([np.linalg.norm(V * [1, 1, 1] - v3(np.array(M.cadera[i]) + (.012, .008, 0)) * s, axis=1) for i in (1, 2, 3, 4) for s in ([1, 1, 1], [-1, 1, 1])], 0); c = capa(c, C['ceniza'] * .8, .7 * sua(.036, .020, cx))      # (dos rayas pálidas en el lomo y las raíces cenicientas)
    c = capa(c, C['negra'], .9 * sua(.150, .185, z) * sua(.30, .33, y)); c = capa(c, C['negra'], .7 * sua(.0, -.6, N[:, 1])); return np.clip(c * (1 + .12 * n1 + .10 * n2)[:, None], 0, 1), np.stack([np.clip(.52 + .12 * n1 - .10 * arr, .2, .9), 0 * y, .06 + 0 * y, 0 * y], 1)
def pinta_pata(fina=False):
    """Ceniza con anillos de carbón y la rótula de hueso: a tamaño de juego la pata se cuenta por sus anillos."""
    def f(tr, t, arr, V, N):
        u = tr + t; n1 = ru(V, 21, 2, 7); an = lambda a, b, w=.04: sua(a - w, a + w, u) * sua(b + w, b - w, u); c = tono(len(V), C['pata']); c = capa(c, C['carbon'], .92 * sua(.40, .10, u)); c = capa(c, C['parda'], .80 * an(.72, .90)); c = capa(c, C['hueso'], .92 * an(.925, 1.10, .02)); c = capa(c, C['ceniza'], .8 * an(1.12, 1.36)); c = capa(c, C['carbon'], .82 * an(1.42, 1.62)); c = capa(c, C['ceniza'], .8 * an(1.70, 1.90)); c = capa(c, C['parda'], .80 * an(1.93, 2.07, .03)); c = capa(c, C['ceniza'], .9 * an(2.13, 2.66)); c = capa(c, C['parda'], .85 * sua(2.74, 2.94, u))
        c = c * (1 + .18 * sua(.1, .9, arr) - .45 * sua(-.1, -.9, arr))[:, None]; return np.clip(c * (1 + .16 * n1)[:, None], 0, 1), np.stack([.62 + .10 * n1, 0 * t, .18 * an(.92, 1.10) + .10, 0 * t], 1)
    return f

# ------------------------------------------------------------------ la panza: un huso con la seda dada vueltas encima
class Panza:
    """centro, ejes (filas: ancho, alto, largo hacia atrás) y medio tamaño. `a` lleva del bulto a escala 1 al mundo."""
    def __init__(s, c, d, semi): s.c, s.R, s.semi = v3(c), cb.eje(uni(v3(d))), np.array(semi, float)
    def q(s, V): return (np.asarray(V, float) - s.c) @ s.R.T / s.semi
    def a(s, Q): return s.c + np.asarray(Q, float) * s.semi @ s.R
    def piel(s, D, sale=0.0): D = uni(np.asarray(D, float)); P = s.a(D); n = uni(D / s.semi @ s.R); return P + n * np.asarray(sale)[..., None] if np.ndim(sale) else P + n * sale, n
P1 = Panza((0, .392, -.236), (0, .24, -1), (.128, .120, .186)); P2 = Panza((0, .452, -.300), (0, .20, -1), (.212, .194, .268)); P3 = Panza((0, .374, -.196), (0, .30, -1), (.066, .062, .142))
def barro_panza(P, seca=False):
    b = Barro(); R = P.R; b.huevo(P.c, P.semi, R, k=.03, n='panza'); b.huevo(P.c + v3(0, .10, -.30) * P.semi[2] @ np.eye(3) * [0, 1, 1], P.semi * [.80, .86, .66], R, k=.05, n='panza'); b.hueso((0, .334, -.060), P.a((0, -.1, -.78)), .024, .042, k=.040, n='panza')
    for x, y in ((0, .10), (.16, -.08), (-.16, -.08)): b.hueso(P.a((x, y, .90)), P.a((x * 1.5, y * 1.4 + .10, 1.14)), .0150, .0085, k=.012, n='hilera')
    if seca:
        for a in np.linspace(0, PI2, 9)[:-1]: b.tubo([P.a(uni(v3(math.cos(a) * math.sin(t), math.sin(a) * math.sin(t), -math.cos(t)))) for t in (.55, 1.1, 1.6, 2.1, 2.6)], (0, 0), op='surco', am=.0085, k=.0105, n='arruga')
    return b
VUELTAS = [((.10, .06, 1), -.62, .15, .0060, .10), ((-.25, .10, 1), .50, .17, .0065, .12), ((.55, .25, 1), -.10, .15, .0070, .10), ((-.62, .30, 1), .10, .15, .0075, .12), ((.15, -.5, 1), .22, .13, .0065, .10), ((-.30, .85, .75), .05, .11, .0070, .08), ((.85, .30, .35), .30, .10, .0075, .08), ((.05, .15, 1), -.28, .12, .0080, .10), ((-.80, -.2, .5), .34, .10, .0070, .10)]
def malla_panza(E, P, grupo, puntos, vueltas=VUELTAS, seca=False, llena=0.0, fino=None):
    """La seda va en manchas grandes (a tamaño de juego una faja son tres puntos): fajas pálidas de ceniza y, entre una y otra, el verde que lleva adentro."""
    dado = {}
    def corre(V, N): q = P.q(V); h, cual, ca = al.fajas(q, vueltas); dado['c'], dado['ca'] = cual, ca; k = sua(-.97, -.80, q[:, 2]) * sua(1.02, .90, q[:, 2]); return h * k * (P.semi[0] / .128) ** .5 + .0030 * ru(V, 17, 3, 5) + .0014 * ru(V, 55, 2, 8)
    V, N, T = al.bulto(barro_panza(P, seca), .0044 if P.semi[0] < .2 else .0062, corre); q = P.q(V); cual, ca = dado['c'], dado['ca']; hon = cb.hondura(V, N, T); n1, n2, n3 = ru(V, 11, 3, 1), ru(V, 34, 2, 4), ru(V, 80, 2, 9); arr = sua(-.35, .75, N[:, 1]); d = np.random.default_rng(4); to = np.r_[d.uniform(.72, 1.12, len(vueltas)), 1.0][cual]; mu = np.r_[d.uniform(0, .55, len(vueltas)), 0][cual]; en = (cual >= 0) * sua(0, .35, ca + .25 * n2)
    ver = np.clip(sua(.35, -.75, q[:, 1]) * .8 + .35 * n1 + .25 + llena, 0, 1); c = capa(tono(len(V), C['hondo']), C['bilis'], .9 * ver); c = capa(c, C['veneno'], (.90 - .5 * llena) * ver * sua(-.1, .5, n1 + .35 + llena)); c = capa(c, C['panza'], 1.3 * llena * sua(-.5, .6, n1 + q[:, 1])); ve = np.abs(ru(V, 13, 3, 31)); c = capa(c, C['hondo'], .7 * sua(.05, .012, ve))      # lo de abajo: la bilis, con sus venas
    se = capa(tono(len(V), C['seda']) * to[:, None], C['seda2'], mu); se = capa(se, C['clara'], .55 * arr * sua(-.2, .4, n1)); se = capa(se, C['mugre'], .75 * sua(.05, .40, n2 + .4 * n1) * (1 - .55 * arr)); se = capa(se, C['mugre'] * .7, .7 * sua(.55, .05, ca)); se = capa(se, C['veneno'] * .8, .30 * sua(.2, -.7, q[:, 1])); c = capa(c, se, en); c = capa(c, C['negra'], .55 * np.clip(-hon * 1.3, 0, 1)); c = capa(c, C['clara'], .35 * np.clip(hon * 1.2, 0, 1) * en); c = capa(c, C['carbon'], .85 * sua(-.86, -.98, q[:, 2] + .04 * n2)); c = capa(c, C['negra'], .9 * sua(.93, 1.02, q[:, 2]) * (np.linalg.norm(q[:, :2], axis=1) < .5))
    if seca: c = capa(c, C['media'] * .8, .45 + .3 * n1)
    em = (1 - en) * ver * .05 * sua(-.2, .4, n1 + .3); mat = np.stack([.72 + .10 * n2 - .28 * (1 - en), 0 * em, .55 + .30 * en, em], 1)
    X, Nn, F, D = cb.pareja(V, N, T, puntos, None if fino is None else fino(q), dict(c=cb.lineal(np.clip(c * (1 + .08 * n3)[:, None], 0, 1)), m=mat)); q = P.q(X); w = sua(-.55, .05, q[:, 2]); H = np.tile([E['panza_1'], E['panza_2'], E['pelvis'], 0], (len(X), 1)); w0 = sua(-.86, -1.10, q[:, 2]); W = np.stack([(1 - w) * (1 - w0), w * (1 - w0), w0, 0 * w], 1); return cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], H, W, 0, grupo, nombre='panza')
def crias(E, P, grupo=2):
    """Las que lleva adentro: sombras de araña chiquita pegadas por debajo de la piel, que se corren cuando se les da vuelta el hueso (gira en el medio de la panza)."""
    L = []; d = np.random.default_rng(3)
    for i, (az, alt, tam, gi) in enumerate(CRIAS):
        D = v3(math.sin(gr(az)) * math.cos(gr(alt)), math.sin(gr(alt)), -math.cos(gr(az)) * math.cos(gr(alt))); D = v3(D[0], D[1], -D[2]); F = cb.eje(D, (0, 0, 1)); V, T, T2 = [], [], []
        def pon(Q, tr, lejos=True): k = sum(len(q) for q in V); V.append(np.array(Q, float)); t = [(a + k, b + k, c + k) for a, b, c in tr]; T.extend(t); T2.extend(t if lejos else [])
        disco = lambda x, y, a, b, n: ([(x, y)] + [(x + a * math.cos(q), y + b * math.sin(q)) for q in np.linspace(0, PI2, n + 1)[:-1]], [(0, j + 1, (j + 1) % n + 1) for j in range(n)]); pon(*disco(0, .18, .16, .20, 6)); pon(*disco(0, -.26, .24, .30, 7))
        for s in (1, -1):
            for j, (a0, a1, l) in enumerate(((62, 88, 1.0), (24, 40, .92), (-14, -36, .9), (-46, -78, 1.05))):
                a0 += d.uniform(-9, 9); p0 = v3(s * .10, .16, 0); p1 = p0 + v3(s * math.cos(gr(a0)), math.sin(gr(a0)), 0) * .44 * l; p2 = p1 + v3(s * math.cos(gr(a1)), math.sin(gr(a1)), 0) * .52 * l; Q = []
                for p, w, t in ((p0, .095, p1 - p0), (p1, .090, p2 - p0), (p2, .030, p2 - p1)): u = uni(np.cross(t, (0, 0, 1))); Q += [p + u * w, p - u * w]
                pon(np.array(Q)[:, :2], [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)], j in (0, 1, 3))
        Q = np.concatenate(V) * tam @ rz(gr(gi))[:2, :2]; X, n = P.piel(D + (Q[:, :1] * F[0] + Q[:, 1:] * F[1]) / P.semi.mean(), .0155); T = np.array(T, np.int32); m = (np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]) * n[T[:, 0]]).sum() < 0; T, T2 = (np.array(t, np.int32)[:, ::-1] if m else np.array(t, np.int32) for t in (T, T2)); L.append(cb.Trozo(X, n, T, hexa('#0f140a'), (.7, 0, .3, 0), *cb.pegado(len(X), E[f'cria_{i + 1}']), 0, grupo, T2=T2, nombre='cria'))
    return L
CRIAS = [(-26, 60, .118, 20), (56, 32, .124, 140), (-8, 4, .112, -70), (-92, 22, .122, 60), (112, 14, .116, 200), (178, 64, .104, 100)]      # (rumbo desde la punta de la panza, alto, tamaño, giro)

# ------------------------------------------------------------------ el cráneo del perro (la vieja): mira para atrás, pegado con seda
def craneo(b):
    """De un mastín, en sus propios ejes: el hocico a +z, arriba +y, de 23 cm."""
    b.huevo((0, .020, -.050), (.050, .046, .066), k=.02, n='caja'); b.hueso((0, .064, -.092), (0, .058, -.020), .008, .006, k=.016, n='cresta'); b.perfil([(-.030, .058, -.012, .018, .046, 2.2, 2.2), (.010, .046, -.016, .012, .040, 2.3, 2.3), (.050, .030, -.018, .004, .029, 2.4, 2.4), (.100, .020, -.020, .000, .025, 2.4, 2.4), (.122, .010, -.018, -.004, .018, 2.2, 2.2)], k=.016, n='hocico')
    b.tubo([(.028, .006, .040), (.062, .000, .010), (.070, .004, -.030), (.048, .010, -.066)], (.010, .0095, .0085, .008), k=.010, par=True, n='arco'); b.huevo((.036, .030, .012), (.021, .019, .023), k=.006, op='-', par=True, n='orbita'); b.huevo((.050, .020, -.030), (.014, .026, .034), k=.012, op='-', par=True, n='sien'); b.huevo((0, .012, .122), (.013, .012, .020), k=.005, op='-', n='nariz')
    b.tubo([(.030, .040, .034), (.034, .050, .012), (.032, .046, -.012)], (.007, .0075, .006), k=.008, par=True, n='ceja'); b.tubo([(.004, .070, -.070), (.016, .058, -.040), (.012, .050, -.010), (.022, .040, .010)], (0, 0), op='surco', am=.004, k=.0045, n='raja')
RC = cb.eje(uni(v3(0, .10, -1)), (0, 1, 0)) @ np.eye(3); OC = P1.piel((0, 1, .10), .046)[0] + v3(0, 0, -.015); KC = 1.5
def perro(E, grupo=5):
    b = Barro(); craneo(b); V, N, T = b.cocer(.0030); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 24, 3, 1), ru(V, 70, 2, 6); c = tono(len(V), C['craneo']); c = capa(c, C['hueso'], .6 * sua(0, .8, N[:, 1])); c = capa(c, C['mugre'], .50 * sua(-.05, .4, n1)); c = capa(c, C['negra'], .95 * np.clip(-hon * 1.3, 0, 1)); d = np.linalg.norm((np.abs(V) * [1, 1, 0] + V * [0, 0, 1] - v3(.036, .030, .012)) / [.021, .019, .023], axis=1); hue = sua(1.12, .92, d); nz = sua(1.15, .9, np.linalg.norm((V - v3(0, .012, .122)) / [.013, .012, .020], axis=1)); c = capa(c, C['negra'], np.clip(hue + nz, 0, 1)); c = capa(c, C['veneno'], .85 * sua(.62, .30, d)); em = .10 * sua(.60, .25, d)
    X, Nn, F, D = cb.pareja(V, N, T, 420, 1 + .8 * sua(1.7, .9, d) + .5 * (V[:, 2] > .02), dict(c=cb.lineal(np.clip(c, 0, 1)), m=np.stack([.62 + .1 * n1, 0 * em, .10 + 0 * em, em], 1))); mu = lambda Q: OC + np.asarray(Q, float) * KC @ RC; pg = lambda n: cb.pegado(n, E['panza_2']); L = [cb.Trozo(mu(X), Nn @ RC, F, cb.srgb(D['c']), D['m'], *pg(len(X)), 0, grupo, nombre='perro')]
    for s in (1, -1):
        for x, z, l, r in ((.019, .112, .036, .0075), (.026, .078, .016, .0085), (.030, .050, .017, .0095)): a = v3(x * s, -.012, z); V, N, T = cb.cono(mu(a), mu(a + v3(0, -l, .004)), r * KC, 4); L.append(cb.Trozo(V, N, T, C['diente'], (.35, 0, .1, 0), *pg(len(V)), 0, grupo, nombre='colmillo_p'))
    d = np.random.default_rng(8)      # las hebras que lo pegan
    cr = Barro(); craneo(cr)
    for a0, a1 in (((.095, -.030, -.03), (-.090, -.030, -.06)), ((.080, -.030, .045), (-.085, -.030, .010)), ((.070, -.030, -.10), (-.060, -.030, .09))):
        a0, a1 = v3(a0), v3(a1); t = np.linspace(0, 1, 9); Q = a0 + (a1 - a0) * t[:, None] + v3(0, .13, 0) * np.sin(math.pi * t)[:, None]; e = .002
        for _ in range(14): dq = cr.d(Q); gq = np.stack([cr.d(Q + e * u) - cr.d(Q - e * u) for u in np.eye(3)], 1); Q[1:-1] -= (uni(gq) * np.clip(dq - .0035, -.012, .012)[:, None])[1:-1] * .8      # (ceñidas al hueso)
        V, N, T, u, an = cb.cordon(mu(Q), .0046 * d.uniform(.8, 1.3), 3); L.append(cb.Trozo(V, N, T, C['seda'] * d.uniform(.75, 1.05), (.6, 0, .6, 0), *pg(len(V)), 0, grupo, nombre='hebra'))
    # el cuero del perro, con el pelo todavía: le tapa el lomo y contra eso se recorta el cráneo
    nu, nv = 17, 8; red = []
    for j, w in enumerate(np.linspace(0, 1, nv)):
        fila = []
        for i, u in enumerate(np.linspace(-1, 1, nu)): ab = .92 + .26 * math.sin(i * 2.7 + 1) * (abs(u) > .8) + .10 * math.sin(i * 1.3); an = u * 1.62 * ab * (1 - .30 * abs(2 * w - 1) ** 3); z = mez(-.86, .84 + .10 * math.sin(i * 3.1), w); D = v3(math.sin(an) * math.sqrt(1 - z * z), math.cos(an) * math.sqrt(1 - z * z), z); fila.append(P1.piel(D, .036 + .004 * math.sin(i * 2.1 + j * 1.7) - .012 * (abs(u) > .95))[0])
        red.append(fila)
    V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 6, 7], [0, 2, 4, 6, 8, 10, 12, 14, 16]); s_ = 1 if (N * (V - P1.c)).sum() > 0 else -1; N = N * s_; T, T2 = (T, T2) if s_ > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); n1 = ru(V * [1, 1, .4], 40, 3, 21); c = capa(tono(len(V), C['cuero']), C['cuero2'], sua(-.1, .5, n1)); q = P1.q(V); w = sua(-.55, .05, q[:, 2]); L.append(cb.Trozo(V, N, T, c, (.85, 0, .05, 0), np.tile([E['panza_1'], E['panza_2'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), 0, grupo, T2=T2, nombre='cuero'))
    P, D, la = [], [], []
    for k in range(46): i = int(d.integers(0, nu)) if k > 22 else (0 if k % 2 else nu - 1); j = int(d.integers(0, nv)) if k < 34 else nv - 1; p = np.array(red[j][i]); n = uni(p - P1.c); P.append(p - n * .004); D.append(uni(v3(0, -.35, -1) * .9 + n * .45 + v3(d.normal(0, .25), -.4 * (i in (0, nu - 1)), 0))); la.append(d.uniform(.035, .062))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .021, None, 2); L.append(cb.Trozo(V, uni(N + np.repeat(uni(np.array(P) - P1.c), 5, 0)), T, capa(tono(len(V), C['cuero']), C['cuero2'] * 1.25, pu), (.8, 0, .1, 0), *pg(len(V)), 0, grupo, T2=T2, nombre='pelo'))
    return L

# ------------------------------------------------------------------ todo junto
def huesos_mas(E):
    for i in range(len(CRIAS)): E.pon(f'cria_{i + 1}', 'panza_2', P2.c, fin=P2.c + v3(0, .02, 0))
    E.pon('hilo', 'panza_2', (0, .418, -.330))
    for n, a, d in (('a', P1.a((0, .15, 1.0)), (0, -.085, -.030)), ('b', P1.a((.86, -.42, .25)), (.012, -.080, -.012)), ('c', P1.a((-.88, -.30, -.10)), (-.012, -.075, -.004))): [E.pon(f'cuelga_{n}_{j + 1}', 'panza_2' if j == 0 else f'cuelga_{n}_{j}', a + v3(d) * j, fin=a + v3(d) * (j + 1)) for j in range(2)]
def esqueleto(): return ar.esqueleto(M, huesos_mas)
def colgajos(E):
    """Jirones de la seda que se le soltó, con lo que se fue pegando: cortan el contorno por abajo y se mecen."""
    L = []; d = np.random.default_rng(5)
    for n, an, la, eje in (('a', .105, .185, (1, 0, .1)), ('b', .125, .170, (.15, 0, 1)), ('c', .110, .150, (.1, 0, 1))):
        a = E.pos(f'cuelga_{n}_1'); f = uni(E.pos(f'cuelga_{n}_2') - a); e = uni(v3(eje)); red = []
        for j, w in enumerate(np.linspace(-.18, 1, 6)): red.append([a + f * la * w * (1 - (.30 * ((i * 2 + 1) % 3) / 2 if j == 5 else 0)) + e * an * (i / 3 - .5) * (1 - .50 * max(w, 0)) + uni(np.cross(e, f)) * .012 * math.sin(i * 2.4 + j * 1.3) for i in range(4)])
        V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 5], [0, 2, 3]); w = uv[:, 1] * 1.18 - .18; r0 = sua(.12, -.05, w); w2 = sua(.35, .75, w) * (1 - r0); c = capa(tono(len(V), C['seda']) * (1 + .25 * ru(V, 30, 2, 3))[:, None], C['mugre'], sua(.3, 1.0, w + .3 * ru(V, 19, 2, 5))); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.85, 0, .85, 0), np.tile([E['panza_2'], E[f'cuelga_{n}_1'], E[f'cuelga_{n}_2'], 0], (len(V), 1)), np.stack([r0, 1 - r0 - w2, w2, 0 * w], 1), 10, 1, .6 * np.clip(w, 0, 1), T2=T2, nombre='jiron'))
    return L
def malla():
    E = esqueleto(); L = []
    # el pecho
    b = Barro(); pecho(b); V, N, T = b.cocer(.0036); hon = cb.hondura(V, N, T); c, m = pinta_pecho(V, N, hon); X, Nn, F, D = cb.pareja(V, N, T, 760, 1 + .7 * sua(.10, .16, V[:, 2]) * sua(.30, .33, V[:, 1]), dict(c=cb.lineal(c), m=m)); wc = sua(.095, .150, X[:, 2]) * sua(.285, .310, X[:, 1]); wp = sua(-.030, -.060, X[:, 2]); H = np.tile([E['lomo_2'], E['cabeza'], E['panza_1'], 0], (len(X), 1)); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], H, np.stack([(1 - wc) * (1 - wp), wc * (1 - wp), wp, 0 * wc], 1), 1, 0, nombre='pecho'))
    # los quelíceros: dos muslos peludos con el colmillo doblado
    b = Barro(); quelicero(b); V, N, T = b.cocer(.0030); n1 = ru(V, 40, 2, 3); c = capa(tono(len(V), C['carbon']), C['vino'], .75 * sua(.30, .25, V[:, 1] + .01 * n1)); c = capa(c, C['ceniza'], .55 * sua(0, .8, N[:, 1] + N[:, 2] * .4) * sua(.27, .31, V[:, 1])); X, Nn, F, D = cb.pareja(V, N, T, 92, None, dict(c=cb.lineal(np.clip(c, 0, 1))))
    for l, s in (('l', 1), ('r', -1)):
        g = lambda Vq, Nq, Tq: (Vq, Nq, Tq) if s > 0 else cb.espejar(Vq, Nq, Tq); L.append(cb.Trozo(*g(X, Nn, F), cb.srgb(D['c']), (.38, 0, .05, 0), *cb.pegado(len(X), E['quel_' + l]), 1, 0, nombre='quelicero')); a = v3(M.colmillo); Vq, Nq, Tq = cb.cono(a + v3(0, .008, -.004), a + v3(-.012, -.066, -.012), .0130, 6, curva_=v3(.006, -.004, .016)); L.append(cb.Trozo(*g(Vq, Nq, Tq), capa(tono(len(Vq), C['colmillo']), C['veneno'], sua(.176, .160, Vq[:, 1])), np.stack([.18 + 0 * Vq[:, 0], 0 * Vq[:, 0], 0 * Vq[:, 0], .10 * sua(.178, .162, Vq[:, 1])], 1), *cb.pegado(len(Vq), E['colm_' + l]), 1, 0, nombre='colmillo'))
        a, b_, c_ = (v3(q) for q in M.palpo); P = np.array([a - v3(0, 0, .012), mez(a, b_, .45) + v3(0, .010, 0), b_ + v3(0, .006, 0), mez(b_, c_, .5) + v3(0, .004, .010), c_]); Vq, Nq, Tq, T2, ix, an = al.manga(P, (.0150, .0140, .0150, .0165, .0110), 6, (1, 0, 0), [0, 2, 3], 2, .8); u = ix / 4; col = capa(capa(tono(len(Vq), C['media']), C['hueso'], sua(.35, .5, u) * sua(.68, .55, u)), C['negra'], sua(.70, .95, u)); w = sua(.35, .65, u); H, W = np.tile([E[f'palpo_{l}_1'], E[f'palpo_{l}_2'], 0, 0], (len(Vq), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1); Vq, Nq, Tq = g(Vq, Nq, Tq); L.append(cb.Trozo(Vq, Nq, Tq, col, (.55, 0, .1, 0), H, W, 1, 0, T2=T2 if s > 0 else T2[:, ::-1], nombre='palpo'))
    # los ojos: dos que mandan y el racimo alrededor
    OJOS = [((.0185, .3390, .2030), .0180, (.18, .16, 1), 'ojo', .40, 1.30), ((.0440, .3360, .1900), .0105, (.75, .15, 1), 'ojo2', .30, 0), ((.0220, .3670, .1810), .0135, (.25, .75, .8), 'ojo', .34, 1.25), ((.0480, .3580, .1610), .0100, (.9, .55, .35), 'ojo2', .28, 0)]
    for c0, r, mi, col, em, lej in OJOS:
        for s in (1, -1): e = np.array([s, 1, 1.0]); L += ar.ojo(E, v3(c0) * e, r, v3(mi) * e, '#e4e39a' if col == 'ojo' else '#c9b866', em, lejos=lej)
    # las patas (las de siempre y las de la flaca), con sus púas
    for gr_, go, dado in ((4, 1.0, 1), (3, .80, 2)):
        d = np.random.default_rng(dado)
        for l in 'lr':
            for i in (1, 2, 3, 4):
                p, Q = ar.pata(E, M, l, i, pinta_pata(gr_ == 3), gr_, go); L.append(p); li = [(0, d.uniform(.38, .48), d.uniform(-25, 25), .046, .011, .75), (0, d.uniform(.66, .74), d.uniform(-30, 30), .050, .011, .75), (1, .20, d.uniform(20, 50), .052, .011, .85), (1, .44, d.uniform(-50, -20), .056, .011, .85), (1, .66, d.uniform(10, 60), .050, .010, .95), (1, .86, d.uniform(-70, -20), .044, .010, 1.0), (2, .30, d.uniform(-40, 40), .038, .009, 1.1), (1, .55, 180 + d.uniform(-30, 30), .040, .010, .8)]; L.append(ar.plantar(Q, li, C['negra'] * 1.6, int(p.parte[0]), gr_, 2))
    # las tres panzas y lo suyo
    L.append(malla_panza(E, P1, 1, 830)); L += colgajos(E); L.append(malla_panza(E, P2, 2, 1000, [(n, q, w * .62, g * .8, on) for n, q, w, g, on in VUELTAS[:2] + VUELTAS[3:5]], llena=.42)); L += crias(E, P2); L.append(malla_panza(E, P3, 3, 480, [(n, q, w * 1.2, g * .8, on) for n, q, w, g, on in VUELTAS[1:4]], True)); L += perro(E)
    # el hilo: de fábrica está recogido adentro de la panza; en `bajar` la pista lo estira hasta el techo
    a = E.pos('hilo'); V = np.array([a + v3(math.cos(q) * .009, math.sin(q) * .009, -.02 * j) for j in (0, 1) for q in (.5, .5 + PI2 / 3, .5 + 2 * PI2 / 3)]); T = np.array([q for i in range(3) for q in ((i, (i + 1) % 3, 3 + (i + 1) % 3), (i, 3 + (i + 1) % 3, 3 + i))], np.int32); L.append(cb.Trozo(V, uni(V - a - v3(0, 0, -.01)), T, C['clara'] * 1.1, (.5, 0, .7, .05), np.tile([[0, 0, 0, 0]], (6, 1)) + np.array([[E['panza_2']]] * 3 + [[E['hilo']]] * 3) * [1, 0, 0, 0], np.tile([1.0, 0, 0, 0], (6, 1)), 10, 0, nombre='hilo'))
    # la liviana de lo amasado
    for p in L:
        if p.nombre == 'pecho': al.ligera(p, 460)
        if p.nombre == 'panza': al.ligera(p, {1: 760, 2: 900, 3: 420}[int(p.grupo[0])])
        if p.nombre == 'quelicero': al.ligera(p, 60)
        if p.nombre == 'perro': al.ligera(p, 420)
        if p.nombre in ('colmillo_p', 'hebra') and len(p.T) > 12: p.T2 = p.T[::1] if p.nombre == 'colmillo_p' else p.T[::2]
    al.oclusion(L, [[1, 4, 5], [2, 4], [3]], .009, .20); return E, L
VARIANTES = {'arana': [1, 4], 'prenada': [2, 4], 'flaca': [3], 'vieja': [1, 4, 5]}

# ------------------------------------------------------------------ cómo se mueve
def bicho(E): return ar.bicho(E, M, sueltos=[(f'cria_{i + 1}', f'cria{i}_{e}', e) for i in range(len(CRIAS)) for e in 'xy'], plomada=[(f'cuelga_{n}_1', .85) for n in 'abc'], pistas=[('hilo', 'hilo')], escalas=[('panza_2', 'panza')])
def par(i, x=0.0, y=0.0, z=0.0, **k):
    """Las dos patas de un par, en espejo."""
    r = {}
    for l, s_ in (('l', 1), ('r', -1)): r.update({f'{l}{i}_x': s_ * x, f'{l}{i}_y': y, f'{l}{i}_z': z, **{f'{l}{i}_{q}': v for q, v in k.items()}})
    return r
def todas(**k): return {f'{q}_{n}': v for q in PATAS for n, v in k.items()}
def tic(f, *L, sube=.016, baja=.024): return sum(v * (S(a, a + sube, f) - S(b, b + baja, f)) for a, b, v in L)      # (nada de curvas largas: una araña está clavada y de golpe está en otro lado)
def adentro(p, t, k=1.0):
    """Lo que se mueve en la panza llena: cada cría se corre a su ritmo y la panza late."""
    for i in range(len(CRIAS)): p[f'cria{i}_y'] = k * (13 * math.sin(PI2 * t * (1 + i % 2) + i * 1.9) + 5 * math.sin(PI2 * t * 3 + i)); p[f'cria{i}_x'] = k * (9 * math.sin(PI2 * t * (1 + (i + 1) % 2) + i * 2.6))
    a = .016 * k * math.sin(PI2 * t * 2); p.update(panza_ex=1 + a, panza_ey=1 + a, panza_ez=1 - a * .6); return p
def quieto(f):
    """Clavada. Le late la panza, teclea con los palpos, tantea con una pata y cambia de golpe hacia dónde mira."""
    q = PI2 * f; gu = tic(f, (.30, .63, 8), (.63, .92, -5)); p = dict(y=-.004 + .004 * math.sin(q), panza=2 + 1.8 * math.sin(2 * q), guinada=gu, cabeceo=1 + tic(f, (.30, .63, -2.5)), panza_y=-.5 * gu, cabeza_y=tic(f, (.285, .60, 7), (.60, .90, -8)), cabeza_r=tic(f, (.10, .28, 6), (.66, .86, -9)))
    tap = max(0, math.sin(PI2 * 4.5 * (f - .10) / .20)) * (S(.10, .115, f) - S(.285, .30, f)); p.update(l1_y=.070 * tap + .03 * tic(f, (.10, .29, 1)), l1_z=.045 * tic(f, (.10, .29, 1)), l1_x=-.03 * tic(f, (.10, .29, 1)))
    for k, a, b, x, z in (('r2', .315, .66, -.045, .055), ('l3', .33, .68, -.03, -.05), ('r1', .62, .93, .02, .05)): w = S(a, a + .030, f) - S(b, b + .030, f); al_ = math.exp(-((f - a - .015) / .013) ** 2) + math.exp(-((f - b - .015) / .013) ** 2); p.update({k + '_x': x * w, k + '_z': z * w, k + '_y': .050 * al_})
    te = S(.02, .05, f) - S(.26, .29, f) + S(.68, .70, f) - S(.86, .89, f); return adentro(cara(p, abre=4 + 3 * te, palpos=8 + 6 * te, toca=22 * math.sin(PI2 * 14 * f) * te), f)
def limpia(t):
    """Se pasa la pata de adelante por la boca, como un gato, y la vuelve a clavar."""
    u = S(.10, .30, t) * (1 - S(1.70, 1.86, t)); fa = PI2 * (t - .35) / .62; de = .5 - .5 * math.cos(fa) if .35 < t < 1.59 else 0.0; p = dict(y=-.004 - .02 * u, cabeceo=5 * u, guinada=-4 * u, alabeo=-3 * u, cabeza_p=6 * u, cabeza_r=10 * u - 5 * de * u, panza=2 + 3 * u)
    p.update(l1_x=mez(0, -.355 + .055 * de, u), l1_y=mez(0, .215 - .03 * de, u) + .10 * math.sin(math.pi * S(.10, .30, t)) * (t < .3) + .14 * math.exp(-((t - 1.76) / .05) ** 2), l1_z=mez(0, -.335 + .085 * de, u), l1_p=14 * u); return adentro(cara(p, abre=5 + 12 * u * (.5 + .5 * math.sin(fa * 2)), muerde=8 * u, palpos=10 + 14 * u, toca=12 * math.sin(fa * 3) * u), t / 2.2)
def clips(B):
    H = lambda *a, **k: al.hornear(B, *a, **k); G = ma.Gesto; L = []; q0 = quieto(0); b0 = dict(q0, **{k + '_' + e: q0.get(k + '_' + e, 0.0) for k in PATAS for e in 'xyz'}); PESO = dict(panza=(3.4, .30), panza_y=(3.0, .28), cabeza_p=(9, .5))
    def g(dur, claves, pasos=(), extra=None, base=b0): return G(dur, claves, pasos, base, extra=(lambda p, t: adentro((extra(p, t) or p) if extra else p, t)))
    bo = lambda **k: cara({}, **k)
    L.append(H('quieto', 3.6, quieto, True, fps=20)); L.append(H('quieto_2', 2.2, limpia, fps=24))
    # te sintió: se aplasta de golpe y se alza con las dos de adelante abiertas como una puerta
    ame = dict(y=.045, z=-.050, pecho=24, cabeceo=-9, panza=-16, cabeza_p=-6, **par(1, .055, .640, -.130, ca=34, de=26, p=-8), **par(2, .030, .0, .040), **bo(abre=24, muerde=22, colmillo=62, palpos=34))
    L.append(H('alerta', .9, g(.9, [(0, b0), (.07, dict(y=-.150, cabeceo=2, **bo(abre=2, palpos=0))), (.15, dict(y=-.160)), (.27, dict(ame, y=.075)), (.34, ame), (.55, dict(l1_y=.600, r1_y=.665)), (.62, dict(l1_y=.660, r1_y=.610)), (.70, dict(l1_y=.610, r1_y=.655)), (.9, ame)], [('l2', .05, .12, .05, .05, .03), ('r2', .06, .13, -.05, .05, .03), ('l3', .05, .13, .06, -.05, .03), ('r3', .07, .14, -.06, -.05, .03)]), peso=PESO))
    A, C_ = ar.andar(M), ar.lanzada(M); L.append(H('caminar', A.dur, lambda f: adentro(A(f), f), True, zancada=A.largo, ev=A.pisadas(round(A.dur * 30) / 30, ar.PISA))); L.append(H('correr', C_.dur, lambda f: adentro(C_(f), f), True, zancada=C_.largo, ev=C_.pisadas(round(C_.dur * 30) / 30, ar.PISA)))
    # acecha: anda con las dos de adelante en el aire, tanteando
    seis = {k: v for k, v in dict(l4=0, r3=.03, l2=.06, r4=.5, l3=.53, r2=.56).items()}
    def tantea(f): q = PI2 * f; p = dict(x=.008 * o(f, .3), y=-.045 + .006 * o(f, .1, 2), cabeceo=-3, alabeo=2.4 * o(f, .05), guinada=2 * o(f, .3), panza=5 + 3 * o(f, .3, 2), panza_y=5 * o(f, .42), pecho=6); p.update(par(1, -.02, .30, .02, ca=20, de=10)); p['l1_y'] += .085 * math.sin(q); p['l1_z'] += .06 * math.cos(q); p['r1_y'] += .085 * math.sin(q + 2.2); p['r1_z'] += .06 * math.cos(q + 2.2); return adentro(cara(p, abre=10, colmillo=20, palpos=18, toca=10 * o(f, 0, 3)), f)
    X = al.Compas(.733, .46, seis, .62, .070, tantea, pico=.34); L.append(H('acechar', X.dur, X, True, zancada=X.largo, ev=X.pisadas(round(X.dur * 30) / 30, dict(pie_dl='l2', pie_dr='r2', pie_tl='l4', pie_tr='r4'))))
    # clava: se para en las seis de atrás y baja las dos como estacas
    L.append(H('atacar_1', .733, g(.733, [(0, b0), (.09, dict(y=-.075, z=-.060, cabeceo=4)), (.21, dict(y=.085, z=-.075, pecho=30, cabeceo=-14, panza=-20, **par(1, -.015, .720, -.190, ca=26, de=10, p=-10), **bo(abre=20, muerde=18, colmillo=50, palpos=30))), (.27, dict(y=.090, z=-.050, **par(1, -.060, .760, -.060))), (.34, dict(y=-.055, z=.125, pecho=-6, cabeceo=10, panza=18, **par(1, -.215, .005, .270, ca=-6, de=-26), **bo(abre=14, muerde=4, colmillo=30, palpos=20))), (.43, dict(y=-.070, z=.120, pecho=-7)), (.54, dict(y=-.02, z=.03, pecho=6, panza=4, l1_x=-.05, r1_x=.05, l1_y=.16, r1_y=.10, l1_z=.10, r1_z=.12, **bo(abre=6, palpos=10))), (.733, b0)], [('l2', .22, .33, .03, .115, .05), ('r2', .23, .34, -.03, .115, .05), ('l3', .24, .35, .02, .070, .04), ('r3', .25, .36, -.02, .070, .04), ('l2', .47, .58, 0, 0, .04), ('r2', .50, .61, 0, 0, .04), ('l3', .53, .64, 0, 0, .04), ('r3', .56, .67, 0, 0, .04)]), peso=PESO, ev=dict(golpe=.333)))
    # muerde: salta con la cara por delante, abraza y sacude
    L.append(H('atacar_2', .733, g(.733, [(0, b0), (.13, dict(y=-.140, z=-.120, cabeceo=-4, panza=10, pecho=8, **bo(abre=10, palpos=0))), (.23, dict(y=.060, z=.150, cabeceo=-10, pecho=14, panza=-14, **par(1, -.10, .330, .140, ca=16), **bo(abre=34, muerde=26, colmillo=72, palpos=36))), (.30, dict(y=-.030, z=.330, cabeceo=13, pecho=-8, panza=12, cabeza_p=10, **par(1, -.250, .180, .220, ca=-20, de=-40), **bo(abre=4, muerde=-4, colmillo=-6, palpos=30))), (.37, dict(guinada=-11, cabeza_r=-14, y=-.050)), (.44, dict(guinada=11, cabeza_r=14)), (.50, dict(guinada=-5, cabeza_r=-5, z=.270)), (.60, dict(z=.06, y=-.02, guinada=0, l1_y=.10, r1_y=.14)), (.733, b0)], [('l2', .14, .25, .02, .235, .07), ('r2', .15, .26, -.02, .235, .07), ('l3', .16, .28, .02, .200, .06), ('r3', .17, .29, -.02, .200, .06), ('l4', .18, .30, 0, .150, .05), ('r4', .19, .31, 0, .150, .05), ('l4', .50, .60, 0, 0, .05), ('r4', .52, .62, 0, 0, .05), ('l3', .54, .64, 0, 0, .05), ('r3', .56, .66, 0, 0, .05), ('l2', .58, .69, 0, 0, .05), ('r2', .60, .71, 0, 0, .05)]), peso=PESO, ev=dict(golpe=.30)))
    # escupe: traga aire, se le hincha la panza y lo tira con un cabezazo
    def traga(p, t): a = S(.05, .34, t) - S(.38, .46, t); p.update(panza_ex=1 + .09 * a, panza_ey=1 + .09 * a, panza_ez=1 - .05 * a)
    L.append(H('lanzar', .867, G(.867, [(0, b0), (.12, dict(y=-.050, z=-.050, cabeceo=3, pecho=4)), (.36, dict(y=.030, z=-.120, pecho=26, cabeceo=-15, panza=-14, cabeza_p=-14, **par(1, .045, .115, -.050), **bo(abre=12, muerde=0, colmillo=20, palpos=4))), (.42, dict(y=.0, z=.070, pecho=2, cabeceo=3, panza=16, cabeza_p=14, **bo(abre=42, muerde=36, colmillo=80, palpos=40))), (.52, dict(z=.055, **bo(abre=36, muerde=26, colmillo=70, palpos=34))), (.867, b0)], [('l1', .60, .72, 0, 0, .04), ('r1', .64, .76, 0, 0, .04)], b0, extra=traga), peso=PESO, ev=dict(suelta=.433)))
    # heridas
    L.append(H('herido_f', .35, g(.35, [(0, b0), (.05, dict(z=-.105, y=.020, cabeceo=-16, pecho=10, guinada=9, cabeza_p=-16, **par(1, -.100, .230, -.200, ca=-20), **bo(abre=26, muerde=20, colmillo=50, palpos=30))), (.15, dict(z=-.120, y=-.090, cabeceo=2, pecho=0, **par(1, -.03, .05, -.09))), (.35, b0)], [('l2', .02, .11, .03, -.10, .05), ('r3', .03, .12, -.03, -.09, .05), ('l2', .22, .33, 0, 0, .03), ('r3', .23, .34, 0, 0, .03)]))); L.append(H('herido_b', .35, g(.35, [(0, b0), (.05, dict(z=.100, y=-.060, cabeceo=13, panza=26, guinada=-10, **par(4, -.090, .150, .170, ca=-20), **bo(abre=24, muerde=20, colmillo=50, palpos=30))), (.15, dict(z=.110, y=-.100, cabeceo=3, panza=-6, **par(4, -.02, .03, .07))), (.35, b0)], [('r2', .02, .11, -.03, .10, .05), ('l3', .03, .12, .03, .10, .05), ('r2', .22, .33, 0, 0, .03), ('l3', .23, .34, 0, 0, .03)])))
    def aturdido(f):
        q = PI2 * f; p = dict(x=.040 * math.sin(q), z=.026 * math.cos(q), y=-.125 + .012 * math.cos(2 * q), alabeo=-10 * math.sin(q + .5), cabeceo=5 * math.cos(q + .3), guinada=5 * math.sin(q - .6), panza=-10 + 5 * math.sin(q - 1), panza_y=9 * math.sin(q - 1.2), cabeza_r=16 * math.sin(q - .8), cabeza_p=8)
        for j, k in enumerate(PATAS): sg = 1 if k[0] == 'l' else -1; p[k + '_x'] = sg * .055; p[k + '_y'] = .040 * max(0, math.sin(2 * q + j * 2.3)) ** 3; p[k + '_p'] = 6 * math.sin(3 * q + j)
        return adentro(cara(p, abre=16 + 6 * math.sin(3 * q), colmillo=30, palpos=24, toca=8 * math.sin(4 * q)), f)
    L.append(H('aturdido', 1.6, aturdido, True, fps=20))
    # el salto: se encoge, sale con todas las patas abiertas y cae clavando
    def vuela(p, t):
        a = S(.24, .32, t) * (1 - S(.47, .54, t)); h = max(0.0, p.get('y', 0))
        for k in PATAS: ad = k[1] in '12'; sg = 1 if k[0] == 'l' else -1; p[k + '_y'] = p.get(k + '_y', 0) + a * (h + (.20 if ad else .10)); p[k + '_z'] = p.get(k + '_z', 0) + a * (.10 if ad else -.12); p[k + '_x'] = p.get(k + '_x', 0) + sg * .03 * a; p[k + '_ca'] = 24 * a; p[k + '_de'] = 18 * a
    L.append(H('salto', .9, g(.9, [(0, b0), (.14, dict(y=-.145, z=-.070, cabeceo=-4, panza=8, **bo(abre=8, palpos=0))), (.22, dict(y=-.155)), (.31, dict(y=.260, z=.050, cabeceo=-17, pecho=8, panza=-22, **bo(abre=30, muerde=24, colmillo=70, palpos=36))), (.40, dict(y=.390, z=.080, cabeceo=-4)), (.53, dict(y=-.060, z=.080, cabeceo=11, pecho=-4, panza=26)), (.59, dict(y=-.150, cabeceo=2, panza=8, **bo(abre=8, colmillo=30, palpos=10))), (.72, dict(y=.020, z=.03, panza=0)), (.9, b0)], extra=vuela), peso=PESO, ev=dict(salta=.24, golpe=.533)))
    L += del_techo(H, g, b0, PESO, bo) + muertes(H, b0, bo); return L
def del_techo(H, g, b0, PESO, bo):
    """Lo de las emboscadas: baja por su hilo, cae, o sale de un hoyo."""
    L = []; lib = lambda k, ad, at: {**{q + '_' + n: v for q in PATAS if q[1] in '12' for n, v in ad.items()}, **{q + '_' + n: v for q in PATAS if q[1] in '34' for n, v in at.items()}}
    puno = lib(0, dict(s=1, w=18, a=62, b=150, d=44, e=26), dict(s=1, w=-22, a=58, b=146, d=40, e=22)); mano = lib(0, dict(s=1, w=8, a=30, b=54, d=26, e=8), dict(s=1, w=-6, a=36, b=74, d=30, e=8)); toca = lib(0, dict(s=1, w=10, a=26, b=50, d=24, e=2), dict(s=1, w=0, a=34, b=62, d=26, e=4)); col = dict(cabeceo=84, y=.700, z=.03, panza=-6)
    def cuelga(p, t): q = PI2 * t; ab = S(.45, 1.1, t); p.update(guinada=16 * math.sin(q * .55) * (1 - S(.8, 1.15, t)), x=.03 * math.sin(q * .8) * (1 - ab), hilo_my=6.5, hilo_mz=-.02); [p.__setitem__(k + '_a', p[k + '_a'] + 5 * math.sin(q * 1.7 + j * 1.9) * (1 - .6 * ab)) for j, k in enumerate(PATAS)]
    L.append(H('bajar', 1.2, ma.Gesto(1.2, [(0, dict(b0, **col, **puno, **bo(abre=2, palpos=0))), (.42, dict(puno, y=.700)), (.80, dict(mano, **bo(abre=20, muerde=16, colmillo=40, palpos=24))), (1.2, dict(toca, y=.690, cabeceo=80, **bo(abre=34, muerde=26, colmillo=76, palpos=36)))], [], {}, extra=lambda p, t: adentro((cuelga(p, t) or p), t)), ev=dict(abre=.45, toca=1.2)))
    def tiende(p, t): w = 1 - S(.0, .16, t); p['hilo_my'] = 6.5 * w; [p.__setitem__(k + '_s', 1 - S(.015 + .012 * j, .085 + .012 * j, t)) for j, k in enumerate(('l1', 'r1', 'l2', 'r2', 'l3', 'r3', 'l4', 'r4'))]
    abre = {**par(1, .06, 0, .05), **par(2, .075, 0, .03), **par(3, .075, 0, -.03), **par(4, .06, 0, -.05)}; L.append(H('caer', .8, g(.8, [(0, dict(b0, **abre, y=.690, cabeceo=80, z=.03, guinada=0, **{k: v for k, v in toca.items() if not k.endswith('_s')}, **bo(abre=34, muerde=26, colmillo=76, palpos=36))), (.09, dict(y=.190, cabeceo=26, panza=-26)), (.17, dict(y=-.215, cabeceo=2, panza=24)), (.23, dict(y=-.225)), (.36, dict(y=.055, panza=-10, cabeceo=-5, **bo(abre=16, colmillo=30, palpos=14))), (.47, dict(y=-.055, cabeceo=0)), (.62, dict(y=.0, panza=4)), (.8, b0)], [('l1', .50, .60, 0, 0, .05), ('r1', .53, .63, 0, 0, .05), ('l2', .56, .66, 0, 0, .05), ('r3', .58, .68, 0, 0, .05), ('r2', .62, .72, 0, 0, .05), ('l3', .64, .74, 0, 0, .05), ('l4', .67, .77, 0, 0, .04), ('r4', .69, .79, 0, 0, .04)], tiende, base=b0), peso=dict(panza=(4.2, .24)), ev=dict(golpe=.12)))
    # sale de un hoyo: primero dos patas que se enganchan en el borde, después las otras, y al final se saca el cuerpo de un tirón
    def saca(p, t):
        p['hondo'] = 1
        for k, a, b in (('l1', .10, .26), ('r1', .20, .36), ('l2', .34, .48), ('r2', .42, .55), ('l3', .58, .72), ('r3', .62, .76), ('l4', .74, .88), ('r4', .78, .92)):
            w = S(a, b, t); sg = 1 if k[0] == 'l' else -1; z0 = M.pie[int(k[1])]; al_ = math.sin(math.pi * w) ** .8; p[k + '_x'] = p.get(k + '_x', 0) - sg * z0[0] * .80 * (1 - w); p[k + '_z'] = p.get(k + '_z', 0) - z0[2] * .80 * (1 - w); p[k + '_y'] = p.get(k + '_y', 0) - 1.00 * (1 - w) ** 1.6 + .34 * al_
    L.append(H('surgir', 1.2, g(1.2, [(0, dict(b0, y=-1.00, cabeceo=-46, panza=-20, **bo(abre=4, palpos=0))), (.30, dict(y=-.86, cabeceo=-40)), (.56, dict(y=-.40, cabeceo=-34, pecho=10, guinada=-10, **bo(abre=24, muerde=20, colmillo=50, palpos=30))), (.74, dict(y=-.16, cabeceo=-20, guinada=8, panza=-30)), (.90, dict(y=.070, cabeceo=2, guinada=0, pecho=0, panza=20)), (1.0, dict(y=-.07, panza=4, **bo(abre=12, colmillo=20, palpos=12))), (1.2, b0)], extra=saca), peso=dict(panza=(3.6, .3)), ev=dict(asoma=.12, sale=.80))); return L
def muertes(H, b0, bo):
    """Se da vuelta y se cierra: las patas de una araña muerta se doblan solas hacia la panza."""
    L = []; sue = lambda a, b, d, e, w=0.0: {k + '_' + n: v for k in PATAS for n, v in dict(s=1, a=a, b=b, d=d, e=e, w=w * (1 if k[1] in '12' else -1)).items()}; b1 = dict(b0, **todas(s=0, w=0, a=34, b=70, d=30, e=10), panza_ex=1, panza_ey=1, panza_ez=1)
    def cierra(t0, n):      # (cada pata a su ritmo, con un par de estertores)
        def f(p, t):
            for j, k in enumerate(PATAS): r = ((j * 5) % 8) / 8; u = S(t0 + .30 * r, t0 + .62 + .30 * r, t); te = sum(math.exp(-((t - c) / .035) ** 2) for c in (t0 - .10 + .13 * r, t0 + .34 + .2 * r)); p[k + '_a'] += 30 * u + 9 * te; p[k + '_b'] += 92 * u - 34 * te; p[k + '_d'] += 30 * u; p[k + '_e'] += 26 * u
            a = 1 - .10 * S(t0, t0 + .7, t); p.update(panza_ey=a, panza_ex=2 - a)
            for i in range(len(CRIAS)): p[f'cria{i}_y'] = 14 * math.sin(9 * t + i * 1.9) * (1 - .6 * S(t0, t0 + .9, t)); p[f'cria{i}_x'] = 9 * math.sin(7 * t + i * 2.6) * (1 - .6 * S(t0, t0 + .9, t))
        return f
    L.append(H('morir_1', 1.6, ma.Gesto(1.6, [(0, b1), (.07, dict(z=-.10, y=.030, cabeceo=-20, pecho=10, **sue(48, 62, 20, 0, 6), **bo(abre=36, muerde=26, colmillo=70, palpos=36))), (.24, dict(y=.270, z=-.170, cabeceo=-22, alabeo=88, **sue(52, 40, 16, 0, 10))), (.40, dict(y=-.070, z=-.210, cabeceo=-4, alabeo=171, **sue(38, 36, 20, 4, 8))), (.47, dict(y=-.150, alabeo=183, cabeceo=2, panza=10)), (.56, dict(y=-.105, alabeo=177, panza=-4)), (.66, dict(y=-.150, alabeo=181, panza=2, **sue(40, 52, 22, 6, 4), **bo(abre=22, muerde=14, colmillo=40, palpos=24))), (1.6, dict(y=-.150, z=-.215, alabeo=180, cabeceo=0, panza=-2, **sue(38, 62, 26, 10, 0), **bo(abre=10, muerde=2, colmillo=10, palpos=34)))], [], b1, extra=cierra(.62, 1)), fps=24))
    L.append(H('morir_2', 1.4, ma.Gesto(1.4, [(0, b1), (.08, dict(y=-.06, cabeceo=10, guinada=14, **bo(abre=36, muerde=26, colmillo=70, palpos=36))), (.22, dict(y=-.190, x=.04, cabeceo=2, alabeo=14, panza=14, **sue(24, 48, 20, 6, 4))), (.30, dict(y=-.165, alabeo=20)), (.42, dict(y=-.180, x=.06, alabeo=34, guinada=22, **sue(28, 56, 24, 8, 0), **bo(abre=20, muerde=12, colmillo=36, palpos=20))), (1.4, dict(y=-.150, x=.07, alabeo=48, cabeceo=3, guinada=24, panza=-6, **sue(34, 64, 28, 12, 0), **bo(abre=10, muerde=0, colmillo=10, palpos=30)))], [], b1, extra=cierra(.36, 2)), fps=24)); return L

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=.6, nota='Una araña de 1,3 m de pata a pata. Los ojos devuelven la luz (emiten apenas) y la panza deja pasar la luz de atrás.', cortes=False, notaCortes='al morir corre morir_1 entero: se da vuelta y se cierra',
        variantes=[dict(n='arana', grupos=[1, 4], peso=6), dict(n='flaca', grupos=[3], peso=3, talla=1.16, nota='la panza seca y las patas más largas'), dict(n='prenada', grupos=[2, 4], peso=2, talla=1.04, nota='las crías se le mueven adentro'), dict(n='vieja', grupos=[1, 4, 5], peso=0, talla=1.24, nota='la campeona: lleva el cráneo de un perro pegado a la panza, mirando para atrás')], eligeVariante='al azar por peso',
        cadenas=[dict(huesos=[f'cuelga_{n}_1', f'cuelga_{n}_2'], rigidez=22, peso=.4, viento=.9, freno=.4, grupo=[1]) for n in 'abc'], luces={}, mira=dict(huesos=dict(lomo_2=.10, cabeza=.22), giroMax=40, alzaMax=20),
        acciones=dict(quieto=ac('quieto', .10, nota='clavada, con movimientos de golpe: empezarla en otro momento en cada una'), espera=[ac('quieto_2', .12, cada=[6, 15], nota='se limpia una pata con la boca')], alerta=ac('alerta', .06, nota='se aplasta y se alza con las dos de adelante'), atacar=[ac('atacar_1', .05, nota='baja las dos de adelante como estacas'), ac('atacar_2', .05, nota='salta, abraza y muerde')], lanzar=ac('lanzar', .06, nota='escupe (evento suelta)'), salto=ac('salto', .06, nota='despega en 0,24 s y cae en 0,53 s'),
            bajar=ac('bajar', 0, nota='cuelga del hilo cabeza abajo; el origen es el piso de abajo cuando llega. El hilo sube 6,5 m solo. evento abre (0,45 s): empieza a abrir las patas; al final toca'), caer=ac('caer', 0, nota='sigue a bajar desde su último cuadro: se aplasta, rebota y queda en guardia'), surgir=ac('surgir', 0, nota='sale de un hoyo: eventos asoma (0,12 s) y sale (0,80 s)'), herido=dict(frente=ac('herido_f', .03), espalda=ac('herido_b', .03)), aturdido=ac('aturdido', .12), morir=[ac('morir_1', .05, queda=True, nota='se da vuelta y se cierra'), ac('morir_2', .05, queda=True)]),
        marchas=[dict(clip='acechar', zancada=z('acechar'), natural=v('acechar'), hasta=1.9, nota='con las dos de adelante en el aire'), dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=2.9), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=2.9)], mezclaMarchas=.10)
HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'quel_l', 'colm_r', 'palpo_l_2', 'panza_1', 'panza_2', 'hilo'] + [f'pata_{k}_{j}' for k in PATAS for j in (1, 2, 3, 4)]
CLIPS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'acechar', 'atacar_1', 'atacar_2', 'lanzar', 'salto', 'bajar', 'caer', 'surgir', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2']
def exportar(E, L):
    K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=d['cadenas'], variantesDe=d['variantes'], peso=d['peso'], mira=d['mira'])); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS)

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'silueta', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q == 'ver':
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos'); [print(' ', k, v) for k, v in sorted(r.items())]; luz = 'noche' if 'noche' in sys.argv else 'taller'
        I = [cb.foto(P, az, el, 560, (820, 620), (0, .30, 0), 2, luz, grupos=VARIANTES[g]) for g, az, el in (('arana', 35, 18), ('arana', 150, 30), ('prenada', 140, 24), ('flaca', 40, 24), ('vieja', 165, 26), ('arana', 0, 5))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/ar_ver.png')
    if q == 'cerca':
        P = cb.juntar(L); I = [cb.foto(P, az, el, 1150, (820, 620), ce, 2, 'taller', grupos=VARIANTES[g]) for g, az, el, ce in (('vieja', 180, 28, (0, .42, -.24)), ('vieja', 90, 14, (0, .42, -.20)), ('vieja', 215, 30, (0, .42, -.24)), ('prenada', 140, 30, (0, .42, -.26)), ('arana', 25, 14, (0, .30, .10)), ('arana', 100, 20, (0, .36, -.10)))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/ar_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); B = bicho(E); K = {k['n']: k for k in clips(B)}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 else 50; el = float(sys.argv[4]) if len(sys.argv) > 4 else 20; F = []
        for n in cu:
            k = K[n]; m = len(k['q']) - 1; nc = 8 if k['bucle'] else 12; h = al.mas_hondo(E, P, k, [1, 4], 2)
            if h[0] < -.012: print('  se hunde', n, h)
            if n in ('caminar', 'correr'): print('  resbala', n, al.patina(E, k, B, (ar.andar if n == 'caminar' else ar.lanzada)(M)))
            F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=132, tam=(236, 190), centro=(0, .36, 0), col=nc if k['bucle'] else 12, grupos=[1, 4]))
        w = max(f.shape[1] for f in F); cb.guardar(np.concatenate([np.pad(f, ((0, 0), (0, w - f.shape[1]), (0, 0))) for f in F]), cb.TMP + '/ar_clips.png'); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS) else 1)
