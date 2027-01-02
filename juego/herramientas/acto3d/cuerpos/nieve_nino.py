"""La nieve con la forma del niño (2 ene 2027), del Fortín de Vel: lo que queda en su sitio cuando le dan el corazón. La misma talla, sin cara, hundida en su montoncito. Y alguien del pueblo, que nunca hablaba de él, le puso una bufanda. No se mueve: va toda
en `root`, y sus movimientos son el mismo cuadro quieto con los nombres que pide el motor.

    $PY nieve_nino.py armar clips   (ver nino_nieve.py)"""
from nino_nieve import *
import nino_nieve as NN
NIEVE_ = (c3(.760, .815, .890), c3(.930, .955, .985), c3(.470, .545, .680))
def armar():
    p = NN.persona('nieve_nino'); p.cuelgan = {}; e = p.e; q_ = CAB.nino_nieve(p); hh = q_['h']; mm = lambda *v: hh(n3(*v) / 1000); p.L = []                # (de él queda la medida)
    rz = p.raiz(); c = p.masa(); saco(c); k_ = q_['k']
    for s in (1, -1): c.cap(c.m('thigh', (0, .10, 0), s), c.m('calf', (0, .30, 0), s), .086 * e, .082 * e, k=.05); c.cap(c.m('calf', (0, .10, 0), s), c.m('calf', (0, 1.0, 0), s), .082 * e, .092 * e, k=.05); c.cap(c.m('lowerarm', (0, .1, .01), s), c.m('hand', (0, .02, 0), s), .066 * e, .050 * e, k=.05)
    c.cap(p.w('pelvis', (0, .20, .01)), p.w('pelvis', (0, .84, 0)), .150 * e, .120 * e, k=.07); [c.cap(c.m('upperarm', (-.03, .2, 0), s), c.m('lowerarm', (-.05, .4, 0), s), .060 * e, .060 * e, k=.05) for s in (1, -1)]
    c.cap(p.w('neck_01', (0, 1.49, -.03)), p.w('Head', (0, 1.60, 0)), .070 * e, .080 * e, k=.05); c.huevo(mm(0, 12, -8), n3(.0770, .0890, .0860) * k_, q_['R'], k=.03); rg = np.random.default_rng(8)
    for x, y, z in ((0, 104, -10), (40, 92, 16), (-44, 88, 8), (62, 62, -30), (-62, 58, -34), (18, 96, -58), (-26, 84, -70), (66, 22, -34), (-68, 18, -36), (10, 92, 42), (-22, 86, 48), (40, 72, 52)): c.huevo(mm(x, y, z), n3(.036, .030, .036) * k_ * rg.uniform(.85, 1.25), q_['R'], k=.012)
    for x, z, r, h in ((0, .02, .34, .105), (.15, .11, .19, .070), (-.17, -.06, .20, .078), (.02, -.19, .22, .062)): c.huevo(n3(x, h * .25, z) * [1, 1, 1], n3(r * .66, h, r * .60), np.eye(3), k=.09)
    V, N, T, *_ = c.malla(.0060); V, T, N = C.recorta(V, T, V[:, 1] + .01, N); N = u_(N); n = rn(V, 13, 7421, 3); V = V + N * (.0165 * n + .0095 * rn(V, 40, 7422, 2))[:, None]; N = C.normales_de(V, T); cv = hondo(V, N, T, 4); q3 = q_['ma'](V); K = mez(mez(NIEVE_[0], NIEVE_[1], np.clip(.35 + .5 * N[:, 1] + .4 * n, 0, 1)), NIEVE_[2], .55 * sm(.50, .30, cv)); [K.__setitem__(slice(None), mez(K, NIEVE_[2] * .92, .62 * sm(1.1, .5, np.hypot((q3[:, 0] - x) / 11, (q3[:, 1] + 3) / 9.5)) * (q3[:, 2] > 40))) for x in (-31, 31)]; p.mete('nieve', V, N, T, K, (.78, 0, .36, .015), rz, 1500, 0, 0, piso=.50, liviana=.42)
    cs = campo_de(c); a = np.linspace(0, 2 * math.pi, 25)[:-1]; O = []
    for i, (y, r, k) in enumerate(((1.478, .0190, AZUL_N[0]), (1.508, .0180, CRUDO[0]), (1.534, .0165, AZUL_N[1]))): P = pega(np.array([p.w('neck_01', (math.sin(x) * .14, y + .010 * math.sin(x + i), -.03 + math.cos(x) * .14)) for x in a[::2]]), cs, r * .55, 24); v, _, t_, _ = C.tubo_malla(P, r, 5, abierto=False); O.append((v, t_, k, MLA, 70))
    PB = pega(np.array([p.w('spine_03', q) for q in ((.060, 1.480, .20), (.078, 1.400, .22), (.086, 1.300, .24), (.082, 1.190, .25), (.086, 1.110, .25))]), cs, .012, 24); cq = curva(PB, 11); v, _, t_ = C.correa(cq, u_(cs(cq)[1]), n3(1, 0, 0), .070, .011, False); s_ = np.repeat(np.arange(11), 4); O.append((v, t_, np.where((s_ % 3 == 1)[:, None], CRUDO[1], AZUL_N[0]), MLA, 50)); [O.append((v + cq[-1] + n3(dx, -.004, .004), *z)) for dx in (-.022, .022) for v, *z in plomo(.62)]; p.suma('bufanda', O, rz, piso=.6, liviana=.6)
    return p, None
def clips(p, solo=None):
    O = []
    for n in ('quieto', 'quieto_2', 'hablar', 'escuchar', 'saludar', 'asustarse', 'caminar'): m = M.Acto(p, .5, 4, n in ('quieto', 'hablar', 'escuchar', 'caminar')); m.pisa_en(); O.append({**m.listo(n), **({'zancada': 1.0} if n == 'caminar' else {})})
    return O
FICHA = ficha('La nieve con la forma del niño, con la bufanda que le pusieron. No se mueve ni se da vuelta.', 1.20, .35, 'quieto', mira=(0, 0), espera=(60, 90), marchas=())
if __name__ == '__main__': G.taller(armar, clips, FICHA)
