"""Auren al final de La Vigilia: el mismo encapuchado de figura.py con el hábito cerrado hasta el piso y la Corona tapada contra el pecho (un bulto de tela negra sostenido con los dos brazos, con las puntas marcándose por debajo).
    $PY auren.py tela | exportar | foto"""
import sys, os, math, numpy as np
from numba import njit
import figura as fi, forja as f, tela as tl, exportar as ex, abadesa_tela as at
from forja import une, huevo, hueso, malla_sdf, bola, suave, ruido, fbm, Pieza
# los brazos recogidos: codos pegados al cuerpo, las manos por debajo del bulto
fi.P['codo'] = np.array([.232, -.035, 1.175]); fi.P['mano'] = np.array([.072, -.215, 1.105]); fi._q = np.array([fi.P[k] for k in ('hombro', 'codo', 'mano', 'cadera', 'rodilla', 'pie')])
fi.DIR = DIR = '/tmp/w/forja/auren'; os.makedirs(DIR, exist_ok=True)
CB = (0.0, -.235, 1.200)
@njit(fastmath=True)
def bulto(x, y, z):   # una tela echada encima de la Corona: hace carpa en cada punta, se hunde entre una y otra y se recoge abajo, donde la agarra
    X, Y, Z = x - CB[0], y - CB[1], z - CB[2]; Y2 = Y / .74; a = math.atan2(X, -Y2); r = math.sqrt(X * X + Y2 * Y2)
    pu = abs(math.cos(a * 4.0 + .3)); al = .030 + .046 * pu ** 5 + .006 * math.sin(a * 3 + 1); se = suave(.125, .02, r); top = al - .040 * se * (1 + .35 * math.sin(X * 60 + 1.3 * math.sin(Y * 48)) * .4)        # el filo de arriba y lo que se hunde al medio
    ra = .118 + .010 * pu ** 3 + .020 * suave(.03, -.05, Z) - .060 * suave(-.055, -.155, Z); pl = (math.sin(a * 9 + 1.7 * math.sin(a * 2 + 1) + Z * 9) * .5 + .32 * math.sin(a * 17 - Z * 23 + 1.3) + .22 * math.sin(a * 5 + Z * 44)) * (.0035 + .0085 * suave(.03, -.10, Z)); ra += pl
    d1 = (r - ra) * .72; d2 = (Z - top) * .60; d = -math.log(math.exp(-d1 * 48) + math.exp(-d2 * 48) + 1e-30) / 48 if False else max(d1, d2) + .004 * math.exp(-abs(d1 - d2) * 60)
    d = max(d, -.185 + .018 * math.sin(a * 5 + 1) - Z); return d - .006 + (fbm(x * 24, y * 24, z * 24, 3, 7) - .5) * .004
@njit(fastmath=True)
def cuerpo(x, y, z):   # con el cuello de tela amontonada que tapa donde nace el manto
    a = math.atan2(x, -(y - .012)); r = math.sqrt((x / 1.16) ** 2 + (y - .012) ** 2); zc = 1.470 - .030 * math.cos(a); t = math.sqrt((r - .138) ** 2 + ((z - zc) * .80) ** 2) - .040 - .009 * math.sin(a * 7 + z * 60 + 1.2 * math.sin(a * 3)) - .004 * math.sin(a * 15 - z * 90)
    return une(fi.cuerpo(x, y, z), t * .7, .022)
@njit(fastmath=True)
def solido(x, y, z): return une(une(fi.cuerpo(x, y, z), fi.craneo(x, y, z), .04), bulto(x, y, z), .02)
@njit(fastmath=True)
def botas(x, y, z): return max(fi.piernas(x, y, z), z - .36)
def habito(u, v):   # de la cintura al piso, cerrado, con tablas
    a = u * 2 * math.pi; q = 1 + (.075 * math.sin(a * 11 + .9 * math.sin(a * 3)) + .030 * math.sin(a * 24 + 1)) * min(1, v * 1.8 + .06); r = .176 + .165 * v ** 1.10; return math.sin(a) * r * 1.10 * q, .02 - math.cos(a) * r * q * .96, 1.050 - 1.030 * v
TELAS = {'habito': (14, 7, True, (2.0, 1.05), 1)}
def hacer(solo=()):
    S = malla_sdf(solido, ((-.42, -.40, .72), (.42, .30, 1.90)), .012, 11000); fi.malla_sdf = lambda fn, *k: S; fi.solido = solido; fi.hacer(())       # el manto y la capucha, sueltos sobre el cuerpo que abraza el bulto
    Z = dict(np.load(f'{DIR}/tela.npz')); G = tl.malla_grilla(habito, 132, 74, True); uv = G[3]; C = malla_sdf(une_piernas, ((-.36, -.30, -.01), (.36, .30, 1.10)), .012, 9000); piso = (np.array([[-3, -3, 0], [3, -3, 0], [3, 3, 0], [-3, 3, 0.0]]), np.array([[0, 1, 2], [0, 2, 3]]))
    O = tl.simular({'habito': dict(V=G[0], quads=G[1], fijo=np.where(uv[:, 1] < .02, 1.0, 0.0), masa=.36, doblez=.7, tension=16, dist=.008)}, [C[0::2], piso], 40, [((.25, .6, 0), 5, 1.2)])
    np.savez(f'{DIR}/tela.npz', **Z, habitoV=O['habito'], habitoT=G[2], habitouv=uv)
@njit(fastmath=True)
def une_piernas(x, y, z): return une(fi.piernas(x, y, z), huevo(x, y, z, 0, .02, 1.0, .165, .120, .10), .06)
def armar():
    Z = np.load(f'{DIR}/tela.npz'); L = []; V, N, T = malla_sdf(cuerpo, ((-.36, -.36, .78), (.36, .22, 1.62)), .008, 12000); L.append(Pieza('cuerpo', V, N, T, 0, uv=V[:, [0, 2]])); V, N, T = malla_sdf(botas, ((-.28, -.24, -.01), (.28, .16, .40)), .009, 5000); L.append(Pieza('piernas', V, N, T, 1, uv=V[:, [0, 2]])); V, N, T = malla_sdf(fi.craneo, ((-.14, -.18, 1.48), (.14, .14, 1.84)), .008, 4000); L.append(Pieza('cara', V, N, T, 2, uv=V[:, [0, 2]]))
    V, N, T = malla_sdf(bulto, ((-.24, -.42, .98), (.24, -.05, 1.40)), .0055, 16000); L.append(Pieza('bulto', V, N, T, 3, uv=V[:, [0, 2]]))
    for n in (*fi.TELAS, *TELAS): V, T = Z[n + 'V'], Z[n + 'T']; L.append(Pieza(n, V, f.normales_malla(V, T), T, 0, uv=Z[n + 'uv']))
    return L
def montar(L):
    Q = {p.nombre: p for p in L}; hab = Q['habito']; bul = Q['bulto']; guarda = {}; ex_ = ex.escribir; ex.escribir = lambda ruta, l, h, meta: guarda.update(H=h, telas=meta['telas']); fi.montar([p for p in L if p not in (hab, bul)]); ex.escribir = ex_; H, telas = guarda['H'], guarda['telas']
    ix = {}; [ix.setdefault(h['n'], i) for i, h in enumerate(H)]; bul.huesos = np.tile([[ix['pecho'], ix['lomo'], 0, 0]], (len(bul.V), 1)); bul.pesos = np.tile([[.75, .25, 0, 0]], (len(bul.V), 1)); r = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
    for n, (nu, nv, ce, me, fj) in TELAS.items():
        p = Q[n]; base = len(H); N, p.huesos, p.pesos = ex.rejilla(p.V, p.uv, nu, nv, ce, base); fila = np.tile(np.arange(nv), nu) / (nv - 1); iz = r(N[:, 0], -.10, .10); w = r(fila, .1, .75) * .55 * r(-N[:, 1], -.16, .10)     # adelante la empujan las rodillas
        bi = np.tile([[ix['pelvis'], ix['rodilla_i'], ix['rodilla_d'], 0]], (len(N), 1)); bw = np.stack([1 - w, w * iz, w * (1 - iz), w * 0], 1)
        for k in range(len(N)): H.append(dict(n=n, p=-2, a=[round(float(x), 4) for x in N[k]]))
        telas.append(dict(n=n, base=base, nu=nu, nv=nv, ce=int(ce), fi=fj, b=[[int(x) for x in q] for q in bi], w=[[round(float(x), 3) for x in q] for q in bw])); p.var = r(p.uv[:, 1], .86, 1.0) ** 1.4 * .5; p.uv = p.uv * me
    f.hornear_oclusion(L)
    for p in L: f.curvatura(p)
    ex.escribir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public_prueba/mov/forja/auren.fj'), L, H, dict(id='auren', telas=telas))
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'foto'
    if q == 'tela': hacer(); q = 'foto'
    L = armar()
    if q == 'exportar': montar(L)
    if q == 'foto':
        import ver; from PIL import Image; C = {0: (.09, .09, .10), 1: (.10, .07, .05), 2: (.02, .02, .02), 3: (.16, .13, .10)}; I = []
        for i, (o, m) in enumerate([((.7, -3.2, 1.5), (0, .0, .92)), ((-2.6, -2.0, 1.6), (0, .0, .92)), ((.25, -1.5, 1.45), (0, -.1, 1.22))]): ver.foto([(p.V, p.N, p.T, C[int(p.mat[0])], 0, .85) for p in L], f'{DIR}/_{i}.png', ojo=o, mira=m, tam=(460, 760), lente=52, muestras=10, luces=[((-2, -3, 3.2), (1, .95, .9), 260, 1.2), ((2.5, 1.5, 2.6), (.7, .8, 1), 200, 1.0)]); I.append(Image.open(f'{DIR}/_{i}.png').convert('RGB'))
        O = Image.new('RGB', (1380, 760)); [O.paste(a, (460 * i, 0)) for i, a in enumerate(I)]; O.save(f'{DIR}/auren.png')
