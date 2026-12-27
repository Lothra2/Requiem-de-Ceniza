"""El héroe de las películas: el encapuchado que se ve de espaldas en las pinturas. Capucha, manto largo y esclavina de lana, soltados sobre un cuerpo. Sirve también para Oyá, los monjes y Vesperio de lejos.
    $PY figura.py tela | exportar | foto"""
import sys, os, math, numpy as np
from numba import njit
import forja as f, tela as tl, exportar as ex, abadesa_tela as at
from forja import une, huevo, hueso, malla_sdf, bola, suave, quita, caja, ruido, fbm, Pieza
DIR = '/tmp/w/forja/figura'; os.makedirs(DIR, exist_ok=True)
P = {k: np.array(v, float) for k, v in dict(pelvis=(0, .02, .98), lomo=(0, .015, 1.13), pecho=(0, .01, 1.30), cuello=(0, .0, 1.485), cabeza=(0, -.02, 1.655), hombro=(.195, .015, 1.455), codo=(.262, .03, 1.18), mano=(.245, -.05, .925), cadera=(.10, .02, .95), rodilla=(.125, -.01, .52), pie=(.135, .02, .085)).items()}; KC = 1.06
_q = np.array([P[k] for k in ('hombro', 'codo', 'mano', 'cadera', 'rodilla', 'pie')])
@njit(fastmath=True)
def cuerpo(x, y, z):
    X = abs(x); d = huevo(x, y, z, 0, .01, 1.30, .190, .125, .175); d = une(d, huevo(x, y, z, 0, .02, 1.08, .155, .110, .150), .09); d = une(d, huevo(x, y, z, 0, .02, .95, .165, .120, .110), .07); d = une(d, hueso(X, y, z, .03, .015, 1.445, .185, .015, 1.450, .066, .068), .06); d = une(d, hueso(x, y, z, 0, .01, 1.42, 0, -.01, 1.56, .062, .055), .05)
    d = une(d, hueso(X, y, z, _q[0, 0], _q[0, 1], _q[0, 2], _q[1, 0], _q[1, 1], _q[1, 2], .062, .046), .04); d = une(d, hueso(X, y, z, _q[1, 0], _q[1, 1], _q[1, 2], _q[2, 0], _q[2, 1], _q[2, 2], .046, .036), .02); d = une(d, bola(X, y, z, _q[2, 0], _q[2, 1] - .02, _q[2, 2] - .05, .045), .03); return d
@njit(fastmath=True)
def piernas(x, y, z):
    X = abs(x); d = une(hueso(X, y, z, _q[3, 0], _q[3, 1], _q[3, 2], _q[4, 0], _q[4, 1], _q[4, 2], .090, .066), hueso(X, y, z, _q[4, 0], _q[4, 1], _q[4, 2], _q[5, 0], _q[5, 1], _q[5, 2], .066, .050), .03)
    b = une(hueso(X, y, z, .127, 0.0, .44, .135, .02, .09, .080, .062), hueso(X, y, z, .135, .045, .055, .150, -.135, .040, .058, .046), .035); b = max(b, -z); b = une(b, max(abs(math.sqrt((X - .127) ** 2 + y * y) - .082) - .014, abs(z - .43) - .035), .012); return min(d + .004 * math.sin(z * 60 + 3 * ruido(X * 9, y * 9, z * 9)), b - .003 * math.sin(z * 90 + 5 * ruido(X * 14, y * 14, z * 8)) * suave(.42, .30, z))
@njit(fastmath=True)
def craneo(x, y, z):
    x, y, z = x / 1.06, (y + .02) / 1.06, (z - 1.655) / 1.06; return une(huevo(x, y, z, 0, .012, .022, .098, .116, .126), huevo(x, y, z, 0, -.022, -.064, .074, .082, .082), .05) * 1.06
@njit(fastmath=True)
def solido(x, y, z): return une(cuerpo(x, y, z), craneo(x, y, z), .04)
def _h(x, y, z): return (x * KC, P['cabeza'][1] + y * KC, P['cabeza'][2] + z * KC)
def _red():
    w = lambda x, y, z: (x, y, z); h = _h
    F = [[h(0, -.158, .108), h(.060, -.148, .084), h(.102, -.116, .000), h(.098, -.096, -.100), w(.088, -.135, 1.480), w(.040, -.165, 1.430)],
         [h(0, -.062, .172), h(.074, -.060, .134), h(.120, -.046, .004), h(.120, -.036, -.105), w(.160, -.100, 1.486), w(.178, -.140, 1.392)],
         [h(0, .044, .180), h(.077, .040, .138), h(.125, .030, .002), h(.132, .032, -.110), w(.236, -.020, 1.492), w(.302, -.055, 1.360)],
         [h(0, .146, .124), h(.071, .126, .092), h(.115, .094, -.006), h(.139, .084, -.120), w(.258, .064, 1.474), w(.330, .055, 1.320)],
         [h(0, .182, .000), h(.067, .170, -.022), h(.109, .136, -.080), h(.143, .120, -.162), w(.236, .140, 1.415), w(.300, .155, 1.275)],
         [w(0, .205, 1.50), w(.070, .206, 1.485), w(.132, .198, 1.45), w(.182, .190, 1.40), w(.215, .190, 1.33), w(.248, .195, 1.225)],
         [w(0, .262, 1.28), w(.078, .262, 1.27), w(.146, .252, 1.24), w(.194, .238, 1.195), w(.226, .226, 1.14), w(.252, .214, 1.07)]]
    return np.array([[(-x, y, z) for x, y, z in q[:0:-1]] + list(q) for q in F], float)
def _spl(R):
    from scipy.interpolate import RectBivariateSpline as S2; a = np.linalg.norm(np.diff(R[:, 5], axis=0), axis=1); fv = np.concatenate([[0], np.cumsum(a)]); fv /= fv[-1]; b = np.linalg.norm(np.diff(R[2], axis=0), axis=1); fu = np.concatenate([[0], np.cumsum(b)]); fu /= fu[-1]; return [S2(fv, fu, R[:, :, k], kx=3, ky=3, s=0) for k in range(3)]
_SP = _spl(_red())
def capucha(u, v):
    x, y, z = (float(q(v, u)[0, 0]) for q in _SP); k = abs(u - .5) * 2; m = float(suave(.40, 1.0, v)) * .020 + float(suave(.55, 1.0, k)) * .012; a = math.atan2(x, .35 + y); o = m * math.sin(u * 2 * math.pi * 7 + 1.7 * math.sin(u * 9 + v * 4)); return x + math.sin(a) * o, y + math.cos(a) * o, z
def manto(u, v):   # del cuello al piso, abierto adelante, con vuelo atrás
    a = (.105 + .79 * u) * 2 * math.pi; q = 1 + .105 * math.sin(a * 9 + 1.1 + .8 * math.sin(a * 2)) * min(1, v * 2.2 + .15) + .03 * math.sin(a * 23) * v; r = .150 + .060 * float(suave(0, .12, v)) + .245 * v ** 1.15; c = math.cos(a); return math.sin(a) * r * 1.22 * q, .02 - c * r * q * 1.02 + .20 * v * v * max(0, -c), 1.492 - .028 * float(suave(0, .06, v)) - 1.43 * v
def hacer(solo=()):
    S = malla_sdf(solido, ((-.42, -.30, .72), (.42, .30, 1.90)), .012, 9000); G = dict(manto=tl.malla_grilla(manto, 118, 84), capucha=tl.malla_grilla(capucha, 84, 58)); uv = {k: q[3] for k, q in G.items()}; O = {}; Z0 = np.load(f'{DIR}/tela.npz') if os.path.exists(f'{DIR}/tela.npz') else {}
    fm = np.where(uv['manto'][:, 1] < .02, 1.0, 0.0); U = uv['capucha']; fc = np.where((U[:, 1] < .40) & (abs(U[:, 0] - .5) < .20 - .12 * np.clip((U[:, 1] - .05) / .35, 0, 1)), 1.0, 0.0); piso = (np.array([[-3, -3, 0], [3, -3, 0], [3, 3, 0], [-3, 3, 0.0]]), np.array([[0, 1, 2], [0, 2, 3]]))
    if 'capucha' in solo and 'mantoV' in Z0: O['manto'] = Z0['mantoV']
    else: O.update(tl.simular({'manto': dict(V=G['manto'][0], quads=G['manto'][1], fijo=fm, masa=.34, doblez=.55, tension=16, dist=.010)}, [S[0::2], piso], 44, [((.35, 1, 0), 9, 1.5)]))
    q = at.apartar(G['capucha'][0], 84, 58, [(O['manto'], G['manto'][2])], .020, 5); O.update(tl.simular({'capucha': dict(V=q, quads=G['capucha'][1], fijo=fc, masa=.34, doblez=.55, tension=16, dist=.010)}, [S[0::2], (O['manto'], G['manto'][2])], 34)); np.savez(f'{DIR}/tela.npz', **{k + 'V': v for k, v in O.items()}, **{k + 'T': G[k][2] for k in G}, **{k + 'uv': uv[k] for k in G})
TELAS = {'manto': (13, 7, False, (2.1, 1.45), 1), 'capucha': (7, 6, False, (1.35, .95), 3)}
def armar():
    Z = np.load(f'{DIR}/tela.npz'); L = []; V, N, T = malla_sdf(cuerpo, ((-.36, -.22, .78), (.36, .20, 1.62)), .009, 9000); L.append(Pieza('cuerpo', V, N, T, 0, uv=V[:, [0, 2]])); V, N, T = malla_sdf(piernas, ((-.28, -.24, -.01), (.28, .16, 1.0)), .008, 12000); L.append(Pieza('piernas', V, N, T, 1, uv=V[:, [0, 2]])); V, N, T = malla_sdf(craneo, ((-.14, -.18, 1.48), (.14, .14, 1.84)), .008, 4000); L.append(Pieza('cara', V, N, T, 2, uv=V[:, [0, 2]]))
    for n in TELAS: V, T = Z[n + 'V'], Z[n + 'T']; L.append(Pieza(n, V, f.normales_malla(V, T), T, 0, uv=Z[n + 'uv']))
    return L
def montar(L):
    Q = {p.nombre: p for p in L}; H = []; hu = lambda n, p, a: (H.append(dict(n=n, p=p, a=[round(float(x), 5) for x in a])), len(H) - 1)[1]; hu('raiz', -1, (0, 0, 0)); a = hu('pelvis', 0, P['pelvis']); b = hu('lomo', a, P['lomo']); c = hu('pecho', b, P['pecho']); d = hu('cuello', c, P['cuello']); e = hu('cabeza', d, P['cabeza'] + [0, .03, -.07]); ix = {}
    for l, s in (('i', 1), ('d', -1)): m = [s, 1, 1]; ix['cadera_' + l] = hu('cadera_' + l, a, P['cadera'] * m); ix['rodilla_' + l] = hu('rodilla_' + l, len(H) - 1, P['rodilla'] * m); ix['pie_' + l] = hu('pie_' + l, len(H) - 1, P['pie'] * m)
    tor = [(a, H[a]['a'], H[b]['a'], .15), (b, H[b]['a'], H[c]['a'], .15), (c, H[c]['a'], H[d]['a'], .17)]; r = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); Q['cuerpo'].huesos, Q['cuerpo'].pesos = ex.pesos_tramos(Q['cuerpo'].V, tor, .06); Q['cara'].huesos = np.tile([[e, 0, 0, 0]], (len(Q['cara'].V), 1)); Q['cara'].pesos = np.tile([[1.0, 0, 0, 0]], (len(Q['cara'].V), 1))
    Q['piernas'].huesos, Q['piernas'].pesos = ex.pesos_tramos(Q['piernas'].V, [x for l, s in (('i', 1), ('d', -1)) for x in ((ix['cadera_' + l], P['cadera'] * [s, 1, 1], P['rodilla'] * [s, 1, 1], .07), (ix['rodilla_' + l], P['rodilla'] * [s, 1, 1], P['pie'] * [s, 1, 1], .05), (ix['pie_' + l], P['pie'] * [s, 1, 1], P['pie'] * [s, 1, 1] + [0, -.12, -.04], .04))], .04); telas = []
    for n, (nu, nv, ce, me, fi) in TELAS.items():
        p = Q[n]; base = len(H); N, p.huesos, p.pesos = ex.rejilla(p.V, p.uv, nu, nv, ce, base)
        if n == 'capucha': w = np.clip((N[:, 2] - 1.50) / .12, 0, 1); bi, bw = np.tile([[e, c, 0, 0]], (len(N), 1)), np.stack([w, 1 - w, w * 0, w * 0], 1)
        else: fila = np.tile(np.arange(nv), nu) / (nv - 1); bi, bw = np.tile([[c, a, 0, 0]], (len(N), 1)), np.stack([1 - r(fila, .1, .6), r(fila, .1, .6), fila * 0, fila * 0], 1)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base, nu=nu, nv=nv, ce=int(ce), fi=fi, b=[[int(x) for x in q] for q in bi], w=[[round(float(x), 3) for x in q] for q in bw])); v = p.uv[:, 1]; p.var = r(v, .80, 1.0) ** 1.4 * .75; p.uv = p.uv * me
    f.hornear_oclusion(L)
    for p in L: f.curvatura(p)
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/figura.fj'), L, H, dict(id='figura', telas=telas))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'foto'
    if q == 'tela': hacer(tuple(sys.argv[2:])); q = 'foto'
    L = armar()
    if q == 'exportar': montar(L)
    if q == 'foto':
        import ver; from PIL import Image; C = {0: (.05, .05, .055), 1: (.10, .07, .05), 2: (.02, .02, .02)}; I = []
        for i, (o, m) in enumerate([((.9, 3.2, 1.7), (0, .05, .92)), ((-.9, -3.2, 1.6), (0, .05, .92))]): ver.foto([(p.V, p.N, p.T, C[int(p.mat[0])], 0, .85) for p in L], f'{DIR}/_{i}.png', ojo=o, mira=m, tam=(460, 760), lente=52, muestras=10, luces=[((-2, 3, 3.4), (1, .92, .82), 260, .5), ((2.2, -2.5, 2.4), (.6, .7, 1), 170, .6), ((2, 3, 1.5), (1, .6, .4), 60, .5)]); I.append(Image.open(f'{DIR}/_{i}.png').convert('RGB'))
        O = Image.new('RGB', (920, 760)); O.paste(I[0], (0, 0)); O.paste(I[1], (460, 0)); O.save(f'{DIR}/figura.png')
