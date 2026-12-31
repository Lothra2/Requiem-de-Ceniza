"""Los golpes de cada familia de arma, para cualquier héroe (31 dic 2026): de la cadera a la mano, en tres golpes seguidos por familia. El monje los da enteros (su ataque pega tres veces); los demás, uno por vez.

    /tmp/w/acto3d/py/bin/python clips_armas.py            escribe juego/src/mundo3d/armas3d_golpes.ts
    /tmp/w/acto3d/py/bin/python clips_armas.py hoja x.jpg  los dibuja con palitos (palitos.py, el de la carpeta de trabajo)

Cada golpe es un camino del puño (dónde va, a dónde apunta el arma, hacia dónde mira el filo) más lo que hacen la cadera y el pecho: primero sale la cadera, el brazo llega al final. Las piernas no van acá: siguen siendo las del
movimiento de cada héroe, y en el juego la rodilla se dobla sola para que el pie no se despegue (armas3d_golpe.ts). En metros, para un cuerpo de 1,78: +X es su izquierda, +Z adelante.
"""
import sys, os, math, base64, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import clips_ual as cu
from clips_ual import X_, Y_, Z_, qmul, qrot, unit, qdem
from scipy.interpolate import PchipInterpolator
FPS = 48.0; H = [.17, .41, .67]; HUE = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r']
PAL = {'r': np.array([-.030, .085, 0]), 'l': np.array([.030, .085, 0])}
V = lambda *a: np.array(a, float)
def pasa(K, t):
    """Una curva por claves (tiempo, valores...): sin pasarse, frena en los extremos."""
    a = np.array([k[0] for k in K], float); v = np.array([np.atleast_1d(np.concatenate([np.atleast_1d(np.asarray(x, float)) for x in k[1:]])) for k in K]); return PchipInterpolator(a, v, axis=0)(np.clip(t, a[0], a[-1]))
def giros(K, t):
    a = np.array([k[0] for k in K], float); Q = cu.qseguido(np.array([k[1] for k in K])); return cu.qnor(PchipInterpolator(a, Q, axis=0)(np.clip(t, a[0], a[-1])))
def puno(punta, corte, lado='r'):
    """El giro de la mano que empuña: el arma sale por el lado del pulgar hacia `punta`, los nudillos miran a `corte`."""
    q = cu.empuna(unit(punta), corte); return q if lado == 'r' else q
def palma(dedos, pal, lado):
    """El giro de una mano por sus dedos y su palma (la palma de la derecha es su -x, la de la izquierda su +x)."""
    y = unit(dedos); p = np.asarray(pal, float); p = unit(p - y * (p * y).sum()); x = -p if lado == 'r' else p; return qdem(np.stack([x, y, np.cross(x, y)], -1))
def natural(Qf, u, c, rf=1.0, lo=-14.0, hi=66.0, N=60):
    """Cómo se acomoda el puño para que el arma apunte a `u` sin quebrar la muñeca ni dar la vuelta al antebrazo (`Qf`: su giro). De todas las formas de rodar la mano alrededor del arma, la que menos fuerza hace, la que más respeta el filo pedido (`c`) y la que sigue a la del cuadro de antes. Devuelve el giro de la mano y
    cuánto se le acuesta el arma hacia los nudillos (en una estocada va casi a lo largo del brazo, como se agarra de verdad)."""
    n = len(u); u = unit(u); c = unit(c - u * (c * u).sum(-1, keepdims=True)); b = np.cross(u, c); fi = np.arange(N) / N * 2 * math.pi; C = c[:, None] * np.cos(fi)[None, :, None] + b[:, None] * np.sin(fi)[None, :, None]; f = qrot(Qf, Y_)[:, None]; U = np.broadcast_to(u[:, None], C.shape)
    ta = np.clip(np.arctan2((f * U).sum(-1), (f * C).sum(-1)), lo * cu.G, hi * cu.G); ta = np.where((f * C).sum(-1) < -.2, np.where((f * U).sum(-1) > 0, hi * cu.G, lo * cu.G), ta); y = U * np.sin(ta)[..., None] + C * np.cos(ta)[..., None]; z = U * np.cos(ta)[..., None] - C * np.sin(ta)[..., None]; Q = qdem(np.stack([np.cross(y, z), y, z], -1))
    l = qmul(cu.qinv(np.broadcast_to(Qf[:, None], Q.shape)), Q); tw = 2 * np.arctan2(l[..., 1], l[..., 3]); tw = np.degrees((tw + math.pi) % (2 * math.pi) - math.pi); do = np.degrees(np.arccos(np.clip(qrot(l, Y_)[..., 1], -1, 1))); d = np.degrees(np.minimum(fi, 2 * math.pi - fi))[None]
    co = (np.maximum(do - 22, 0) / 17) ** 2 + (np.maximum(np.abs(tw) - 45, 0) / 38) ** 2 + rf * (d / 75) ** 2; dd = np.abs(fi[:, None] - fi[None]); dd = np.degrees(np.minimum(dd, 2 * math.pi - dd)); S = (dd / 24) ** 2 * .08; A = co[0].copy(); B = []
    for i in range(1, n): m = A[None] + S; k = m.argmin(1); B.append(k); A = m[np.arange(N), k] + co[i]
    k = [int(A.argmin())]
    for q in reversed(B): k.append(int(q[k[-1]]))
    k = np.array(k[::-1]); i = np.arange(n); return Q[i, k], ta[i, k]
def afloja(q, f, tope):
    """La mano que no agarra: si se aparta del antebrazo más que el tope, cede."""
    y = qrot(q, Y_); a = np.arccos(np.clip((y * unit(f)).sum(-1), -1, 1)); k = np.clip(1 - tope * cu.G / np.maximum(a, 1e-6), 0, 1); return qmul(cu.qslerp(np.tile([0, 0, 0, 1.0], (len(q), 1)), cu.qentre(y, f), k), q)
def golpe(R, pecho, cad, L=None, iz=None, dur=1.08, zurdo=None, codoR=None, codoL=None, mira=(0, -.10, 1), manos=None, sig=1.0, rf=1.0):
    """R: [(t, lugar, giro)] del puño derecho. pecho: [(t, gira, cabecea, ladea)] en grados. cad: [(t, gira, x, y, z)]. L: lo mismo para la izquierda libre (el giro puede faltar). iz: [(t, dm)] por dónde agarra la izquierda del arma (`sig`: con el pulgar hacia la punta, 1, o hacia el pie, -1)."""
    n = int(round(dur * FPS)) + 1; t = np.arange(n) / FPS; e = cu.humanoide(1.0); m = cu.quieto_en(e, n, FPS); P = pasa(pecho, t); C = pasa(cad, t); m.r = C[:, 1:4].copy()
    m.gira('pelvis', Y_, C[:, 0]); m.gira('pelvis', X_, P[:, 1] * .22)
    for h, k in (('spine_01', .30), ('spine_02', .34), ('spine_03', .36)): m.gira(h, Y_, (P[:, 0] - C[:, 0]) * k); m.gira(h, X_, P[:, 1] * .26); m.gira(h, Z_, P[:, 2] * k)
    pr = pasa([(k[0], k[1]) for k in R], t); qr = giros([(k[0], k[2]) for k in R], t); s16, c16 = math.sin(16 * cu.G), math.cos(16 * cu.G); tiene = iz is not None; z = pasa(iz, t)[:, 0] if tiene else None; m.ta = np.zeros(n); agarra = {'r': manos is None and not zurdo, 'l': bool(zurdo)}
    u = qrot(qr, V(0, s16, c16)); lugar = {'r': pr}; giro = {'r': qr}; filo = {'r': qrot(qr, V(0, c16, -s16))}; punta = {'r': u}
    if tiene: lugar['l'] = pr + u * z[:, None] * .1; punta['l'] = u * sig; filo['l'] = filo['r']; agarra['l'] = True; giro['l'] = qr
    elif L is not None:
        lugar['l'] = pasa([(k[0], k[1]) for k in L], t); giro['l'] = giros([(k[0], k[2]) for k in L], t) if len(L[0]) > 2 else None
        if zurdo: punta['l'] = qrot(giro['l'], V(0, s16, c16)); filo['l'] = qrot(giro['l'], V(0, c16, -s16))
    m.maxi = {}
    for l, s in (('r', -1), ('l', 1)):
        p, q = lugar[l], giro[l]; T, _ = m.mundo(); al = (p - T[:, e.i['upperarm_' + l]]) / .6; m.gira('clavicle_' + l, Y_, -s * 20 * np.clip(al[:, 2], -.7, 1)); m.gira('clavicle_' + l, Z_, s * 17 * np.clip(al[:, 1] + .1, -.3, 1.1))
        co = (codoR if l == 'r' else codoL); co = pasa(co, t) if co else np.array([s * .62, -.70, -.35]); hombro = m.mundo()[0][:, e.i['upperarm_' + l]]
        if q is None: m.mano(l, p, co); continue
        w = p - qrot(q, PAL[l]); base = m.q.copy()
        for _ in range(5):
            m.q = base.copy(); m.mano(l, w, co); T, _q = m.mundo(); f = unit(T[:, e.i['hand_' + l]] - T[:, e.i['lowerarm_' + l]])
            if agarra[l]: qh, ta = natural(_q[:, e.i['lowerarm_' + l]], punta[l], filo[l], rf if l == 'r' or zurdo else .1)
            else: qh = afloja(q, f, 42)
            w = p - qrot(qh, PAL[l])
        qh = cu.qseguido(qh); G5 = np.exp(-.5 * (np.arange(-4, 5) / 1.5) ** 2); G5 /= G5.sum(); qh = cu.qnor(np.stack([np.convolve(np.pad(qh[:, i], 4, 'edge'), G5, 'valid') for i in range(4)], 1)); w = p - qrot(qh, PAL[l]); eje_ = unit(w - hombro); mejor = None
        for k_ in (0, -.45, .45, -.8, .8):
            m.q = base.copy(); m.mano(l, w, co); T, _q = m.mundo(); lq = qmul(cu.qinv(_q[:, e.i['lowerarm_' + l]]), qh); tw = np.degrees(2 * np.arctan2(lq[:, 1], lq[:, 3])); tw = (tw + 180) % 360 - 180; ex = np.sign(tw) * np.clip(np.abs(tw) - 35, 0, 90) * k_; ex = np.convolve(np.pad(ex, 4, 'edge'), G5, 'valid'); c2 = qrot(cu.qeje(eje_, ex * cu.G), np.broadcast_to(co, w.shape)); m.q = base.copy(); m.mano(l, w, c2); _q = m.mundo()[1]; lq = qmul(cu.qinv(_q[:, e.i['lowerarm_' + l]]), qh); t2 = np.degrees(2 * np.arctan2(lq[:, 1], lq[:, 3])); t2 = np.abs((t2 + 180) % 360 - 180); nota = (np.maximum(t2 - 60, 0) ** 2).mean() + .2 * np.abs(ex).mean()
            if mejor is None or nota < mejor[0]: mejor = (nota, c2)
        m.q = base.copy(); m.mano(l, w, mejor[1])
        if agarra[l] and (l == 'r' or zurdo): ul = np.stack([np.zeros(n), (qrot(qh, Y_) * punta[l]).sum(1), (qrot(qh, Z_) * punta[l]).sum(1)], 1); m.ta = np.arctan2(ul[:, 1], ul[:, 2])
        m.orienta('hand_' + l, qh); i = e.i['hand_' + l]; h = m.q[:, i]; tw = 2 * np.arctan2(h[:, 1], h[:, 3]); tw = (tw + math.pi) % (2 * math.pi) - math.pi; m.tuerce('lowerarm_' + l, Y_, np.degrees(tw) * .55); m.orienta('hand_' + l, qh); y = qrot(m.q[:, i], Y_); a = np.degrees(np.arccos(np.clip(y[:, 1], -1, 1))); m.maxi[l] = (a.max(), a.argmax() / FPS, np.abs(np.degrees(tw)).max(), np.linalg.norm(p - hombro, axis=1).max())
    m.mira(np.asarray(mira, float), .85); m.iz = z if tiene else np.full(n, 99.0); m.r0 = C[:, 1:4]; m.zurdo = bool(zurdo); return m
def K(*F): return [(t, V(*p), puno(u, c)) for t, p, u, c in F]
def A(*F): return [(t, V(*p), palma(d, q, 'r')) for t, p, d, q in F]
def espejo(F, d=0.0): return [(t + d, V(-p[0], p[1], p[2]), palma((-u[0], u[1], u[2]), (-c[0], c[1], c[2]), 'l')) for t, p, u, c in F]
G0 = (.24, 1.14, .30); LIB = [(0, V(*G0)), (.10, V(.30, 1.20, .22)), (.17, V(.34, 1.10, -.02)), (.30, V(.20, 1.20, .34)), (.41, V(.36, 1.12, .06)), (.55, V(.16, 1.42, .36)), (.67, V(.36, 1.00, -.12)), (.82, V(.34, 1.02, .02)), (1.08, V(*G0))]

def tajos():
    """Lo de una mano con filo: de derecha a izquierda, de vuelta, y de arriba en diagonal."""
    return golpe(K((0, (-.26, 1.08, .26), (.12, .80, .58), (0, -.5, .8)), (.075, (-.42, 1.50, -.10), (-.42, .58, -.70), (-.3, .6, .7)), (.13, (-.30, 1.42, .30), (-.55, .42, .72), (.7, -.4, .5)), (.17, (-.03, 1.24, .53), (.12, .06, 1), (1, -.45, -.1)), (.225, (.30, 1.00, .26), (.92, -.22, .22), (.1, -.5, -1)), (.31, (.35, 1.10, .10), (.72, .30, -.62), (.6, .1, .8)),
        (.365, (.24, 1.18, .40), (.80, .10, .60), (-.6, .1, .8)), (.41, (.0, 1.24, .54), (-.05, .08, 1), (-1, .15, 0)), (.465, (-.38, 1.32, .26), (-.95, .22, .10), (-.1, .3, -1)), (.56, (-.24, 1.72, -.04), (-.12, .42, -.90), (0, .9, .42)), (.625, (-.18, 1.66, .34), (-.08, .72, .69), (.1, -.6, .8)), (.67, (-.04, 1.14, .56), (.06, -.10, 1), (.2, -1, -.1)), (.725, (.10, .82, .36), (.42, -.78, .46), (.1, -.5, -.9)), (.86, (.10, .84, .32), (.42, -.70, .56), (.1, -.6, -.8)), (1.08, (-.26, 1.08, .26), (.12, .80, .58), (0, -.5, .8))),
        [(0, -12, 6, 0), (.08, -40, -2, 4), (.17, 8, 14, -3), (.235, 34, 16, -6), (.32, 40, 8, -5), (.41, -2, 12, 3), (.47, -34, 8, 6), (.56, -30, -10, 6), (.67, 10, 26, -4), (.74, 26, 32, -6), (.88, 22, 24, -4), (1.08, -12, 6, 0)],
        [(0, -14, 0, -.03, 0), (.06, -26, -.02, -.05, -.04), (.17, 14, .02, -.07, .06), (.24, 22, .02, -.07, .05), (.34, 18, .02, -.06, .02), (.41, -10, -.01, -.07, .06), (.50, -22, -.02, -.02, 0), (.56, -20, -.01, .02, -.03), (.67, 16, .02, -.13, .09), (.76, 20, .02, -.15, .08), (.9, 14, .01, -.10, .05), (1.08, -14, 0, -.03, 0)], L=LIB)
def mazazos():
    """Lo que pesa en una mano: de costado, de vuelta subiendo, y el que cae con todo el cuerpo y tarda en volver."""
    return golpe(K((0, (-.26, 1.10, .24), (.12, .92, .36), (0, -.35, .9)), (.085, (-.50, 1.36, -.18), (-.62, .55, -.56), (-.5, .2, .8)), (.135, (-.38, 1.28, .22), (-.86, .22, .46), (.5, 0, .9)), (.17, (-.06, 1.14, .50), (-.10, .08, 1), (1, -.1, .1)), (.235, (.32, .98, .34), (.97, -.12, .16), (.3, 0, -1)), (.32, (.40, .90, .16), (.80, -.38, -.46), (.7, .2, .6)),
        (.37, (.30, 1.00, .42), (.88, -.22, .42), (-.5, .5, .7)), (.41, (.02, 1.24, .52), (.0, .25, 1), (-.9, .5, 0)), (.475, (-.36, 1.58, .16), (-.58, .80, -.10), (-.4, -.1, -.9)), (.575, (-.17, 1.80, -.13), (.02, .22, -.97), (0, 1, .2)), (.63, (-.14, 1.74, .30), (.0, .74, .68), (0, -.6, .8)), (.67, (-.03, .98, .56), (.02, -.20, 1), (0, -1, -.2)), (.71, (.0, .74, .47), (.05, -.62, .78), (0, -.8, -.6)), (.90, (.0, .78, .50), (.06, -.46, .88), (0, -.8, -.6)), (1.18, (-.26, 1.10, .24), (.12, .92, .36), (0, -.35, .9))),
        [(0, -12, 6, 0), (.09, -46, -4, 7), (.17, 10, 14, -4), (.245, 40, 16, -8), (.33, 46, 14, -8), (.41, 0, 10, 4), (.485, -36, 0, 8), (.58, -24, -18, 4), (.67, 8, 34, -2), (.73, 16, 44, -4), (.92, 14, 38, -3), (1.18, -12, 6, 0)],
        [(0, -14, 0, -.03, 0), (.07, -32, -.03, -.05, -.05), (.17, 18, .03, -.08, .07), (.25, 26, .03, -.08, .06), (.35, 22, .02, -.10, .02), (.41, -12, -.01, -.04, .06), (.50, -24, -.02, .0, .0), (.58, -14, -.01, .04, -.06), (.67, 12, .02, -.17, .11), (.76, 14, .02, -.21, .10), (.95, 12, .01, -.17, .07), (1.18, -14, 0, -.03, 0)], L=[*LIB[:-2], (.90, V(.38, 1.05, -.02)), (1.18, V(*G0))], dur=1.18)
def punzadas():
    """Lo corto y lo fino: entra derecho, entra de abajo, y se hunde."""
    return golpe(K((0, (-.20, 1.10, .28), (.10, .30, .95), (0, -1, .3)), (.08, (-.31, 1.14, .02), (.14, .10, .98), (0, -1, .1)), (.17, (-.03, 1.30, .63), (.02, .02, 1), (.2, -1, 0)), (.25, (-.22, 1.16, .24), (.16, .18, .97), (0, -1, .2)), (.33, (-.36, .90, .06), (.18, .22, .95), (0, -1, .2)), (.41, (-.02, 1.10, .62), (.0, .44, .90), (0, -.9, .44)), (.485, (-.20, 1.24, .26), (.10, .34, .93), (0, -1, .3)),
        (.58, (-.33, 1.46, -.04), (.14, -.16, .97), (.1, -1, -.2)), (.67, (.02, 1.20, .68), (.0, -.10, 1), (.4, -1, -.1)), (.75, (.02, 1.18, .67), (.0, -.12, 1), (.8, -.7, -.1)), (.86, (-.12, 1.12, .42), (.06, .10, 1), (.2, -1, .1)), (1.08, (-.20, 1.10, .28), (.10, .30, .95), (0, -1, .3))),
        [(0, -16, 8, 0), (.08, -34, 4, 2), (.17, 30, 15, -3), (.25, -4, 10, 0), (.33, -36, 14, 4), (.41, 26, 8, -3), (.49, -8, 8, 0), (.58, -42, 0, 4), (.67, 38, 20, -5), (.76, 40, 22, -5), (1.08, -16, 8, 0)],
        [(0, -16, 0, -.04, 0), (.07, -24, -.01, -.06, -.04), (.17, 18, .01, -.07, .11), (.25, 0, 0, -.05, .04), (.33, -24, -.02, -.12, .0), (.41, 16, .01, -.05, .11), (.50, -6, 0, -.05, .03), (.58, -30, -.01, -.04, -.06), (.67, 24, .02, -.12, .17), (.76, 24, .02, -.12, .17), (1.08, -16, 0, -.04, 0)], L=LIB, rf=.05, codoR=[(0, -.85, -.5, -.2), (1.08, -.85, -.5, -.2)])
def lanzas():
    """Lo largo empuja: la estocada, el barrido y la estocada larga. La izquierda guía y el asta le corre por la mano."""
    return golpe(K((0, (-.24, 1.02, .0), (.22, .24, .94), (0, -1, .3)), (.085, (-.30, 1.08, -.24), (.20, .08, .97), (0, -1, .1)), (.17, (-.10, 1.20, .36), (.05, .0, 1), (0, -1, 0)), (.26, (-.26, 1.10, -.04), (.16, .12, .97), (0, -1, .1)), (.335, (-.34, 1.12, .02), (-.74, .10, .66), (.6, -.2, .8)), (.41, (-.16, 1.08, .32), (.04, -.04, 1), (1, -.2, 0)), (.475, (.0, 1.04, .26), (.80, -.10, .58), (.5, 0, -.9)),
        (.58, (-.32, 1.18, -.30), (.18, .02, .98), (0, -1, 0)), (.67, (-.05, 1.22, .50), (.03, -.05, 1), (0, -1, 0)), (.76, (-.05, 1.20, .49), (.03, -.07, 1), (0, -1, 0)), (1.08, (-.24, 1.02, .0), (.22, .24, .94), (0, -1, .3))),
        [(0, -34, 6, 0), (.085, -48, 2, 3), (.17, 20, 17, -3), (.26, -30, 8, 0), (.335, -44, 6, 4), (.41, 0, 14, -2), (.475, 34, 14, -5), (.58, -54, 0, 4), (.67, 32, 24, -4), (.77, 30, 24, -4), (1.08, -34, 6, 0)],
        [(0, -26, 0, -.05, 0), (.08, -34, -.01, -.07, -.06), (.17, 10, .01, -.08, .13), (.26, -20, 0, -.05, .02), (.34, -30, -.01, -.07, -.02), (.41, 4, .01, -.09, .06), (.48, 20, .01, -.08, .05), (.58, -38, -.01, -.06, -.10), (.67, 20, .02, -.13, .20), (.78, 18, .02, -.13, .19), (1.08, -26, 0, -.05, 0)],
        rf=.1, iz=[(0, 4.2), (.085, 5.0), (.17, 1.9), (.26, 4.0), (.335, 3.2), (.475, 3.0), (.58, 5.2), (.67, 1.5), (.76, 1.6), (1.08, 4.2)])
def barridos():
    """El asta con hoja: siega de un lado, siega del otro, y el hachazo que baja."""
    return golpe(K((0, (-.22, 1.16, .20), (-.20, .92, .34), (0, -.3, 1)), (.085, (-.46, 1.25, .12), (-.94, .32, -.10), (-.4, 0, .9)), (.135, (-.34, 1.14, .32), (-.93, .08, .36), (.4, 0, .9)), (.17, (-.14, 1.08, .45), (-.30, .02, .95), (1, 0, .3)), (.245, (.24, 1.04, .38), (.98, .0, .20), (.4, 0, -.9)), (.325, (.30, 1.18, .20), (.95, .27, -.14), (.3, 0, .95)), (.37, (.20, 1.14, .32), (.90, .10, .42), (-.4, 0, .9)), (.41, (.0, 1.12, .46), (.26, .04, .96), (-1, 0, .25)), (.485, (-.36, 1.20, .36), (-.97, .20, .10), (-.3, 0, -.9)), (.535, (-.34, 1.42, .20), (-.70, .70, -.14), (-.2, .3, .9)),
        (.58, (-.18, 1.64, -.04), (-.06, .66, -.75), (0, .75, .66)), (.63, (-.14, 1.56, .28), (-.04, .82, .57), (0, -.57, .82)), (.67, (-.05, 1.08, .50), (.0, -.02, 1), (0, -1, 0)), (.73, (.0, .88, .50), (.06, -.38, .92), (0, -.9, -.44)), (.90, (-.02, .92, .48), (.04, -.28, .96), (0, -.9, -.3)), (1.18, (-.22, 1.16, .20), (-.20, .92, .34), (0, -.3, 1))),
        [(0, -14, 6, 0), (.085, -56, 0, 6), (.17, -4, 14, -2), (.25, 44, 14, -6), (.33, 50, 8, -6), (.41, 4, 14, 2), (.495, -46, 10, 6), (.58, -26, -14, 4), (.67, 6, 28, -2), (.74, 16, 36, -4), (.92, 14, 30, -3), (1.18, -14, 6, 0)],
        [(0, -14, 0, -.05, 0), (.07, -40, -.03, -.08, -.04), (.17, 6, .02, -.11, .06), (.25, 30, .03, -.10, .04), (.34, 30, .02, -.08, .0), (.41, -4, -.01, -.11, .06), (.50, -32, -.03, -.08, .02), (.58, -18, -.01, .03, -.05), (.67, 10, .02, -.16, .10), (.76, 14, .02, -.19, .09), (.95, 10, .01, -.15, .06), (1.18, -14, 0, -.05, 0)], iz=[(0, -3.2), (.58, -3.2), (.67, -3.6), (1.18, -3.2)], dur=1.18)
def pesados():
    """Las dos manos: se carga con la cadera, cruza, vuelve de abajo, y cae desde atrás de la cabeza."""
    return golpe(K((0, (-.16, 1.06, .28), (-.10, .86, .50), (0, -.5, .86)), (.09, (-.40, 1.30, -.14), (-.48, .62, -.62), (-.4, .5, .75)), (.135, (-.30, 1.24, .22), (-.72, .42, .55), (.6, -.3, .8)), (.17, (-.02, 1.04, .50), (.04, .0, 1), (.85, -.55, 0)), (.24, (.30, .88, .36), (.94, -.30, .16), (.2, -.6, -.8)), (.325, (.36, .96, .22), (.88, -.10, -.46), (.7, 0, .7)), (.37, (.26, .98, .34), (.82, -.05, .57), (-.5, .4, .8)), (.41, (.02, 1.20, .50), (.02, .18, 1), (-.85, .55, 0)), (.485, (-.28, 1.56, .10), (-.48, .86, -.14), (-.5, -.2, -.85)),
        (.585, (-.10, 1.76, -.12), (.0, .24, -.97), (0, .97, .24)), (.632, (-.08, 1.72, .28), (.0, .76, .65), (0, -.65, .76)), (.67, (-.02, .96, .54), (.0, -.14, 1), (0, -1, -.1)), (.72, (.0, .76, .56), (.02, -.44, .90), (0, -.8, -.6)), (.93, (.0, .80, .54), (.02, -.34, .94), (0, -.86, -.5)), (1.10, (-.12, 1.0, .42), (-.30, .60, .74), (0, -.6, .8)), (1.24, (-.20, 1.08, .32), (-.34, .90, .26), (0, -.3, .95))),
        [(0, -12, 6, 0), (.09, -54, -4, 7), (.17, 4, 16, -3), (.25, 46, 20, -8), (.335, 52, 16, -8), (.41, 2, 12, 3), (.495, -40, 0, 8), (.585, -14, -22, 2), (.67, 4, 36, 0), (.74, 10, 48, -2), (.95, 10, 42, -2), (1.24, -12, 6, 0)],
        [(0, -12, 0, -.05, 0), (.07, -40, -.04, -.08, -.05), (.17, 12, .03, -.11, .08), (.25, 32, .04, -.13, .06), (.35, 28, .02, -.13, .02), (.41, -8, -.01, -.06, .07), (.50, -28, -.03, -.01, .0), (.585, -8, 0, .05, -.08), (.67, 8, .02, -.20, .12), (.77, 10, .02, -.25, .11), (.98, 8, .01, -.21, .08), (1.24, -12, 0, -.05, 0)], iz=[(0, -2.3), (1.24, -2.3)], dur=1.24)
def bordon():
    """El palo de pelear: pega una punta, pega la otra, y gira por encima de la cabeza."""
    return golpe(K((0, (-.22, 1.00, .20), (.46, .80, .38), (0, -.4, .9)), (.08, (-.34, 1.18, -.04), (-.30, .78, -.55), (-.3, .5, .8)), (.13, (-.28, 1.14, .16), (-.45, .60, .66), (.6, -.3, .8)), (.17, (-.18, 1.06, .28), (.02, .22, .97), (.95, -.3, 0)), (.235, (-.06, .98, .20), (.78, -.10, .62), (.4, -.4, -.8)), (.325, (.02, 1.10, .32), (.92, .26, -.28), (.3, .2, .9)), (.41, (.08, 1.16, .50), (.52, .18, -.84), (.9, 0, .1)), (.475, (.06, 1.20, .46), (.30, .62, -.72), (.8, .1, -.4)),
        (.575, (-.14, 1.62, .0), (-.10, .62, -.78), (0, .78, .62)), (.63, (-.12, 1.54, .22), (-.05, .84, .54), (0, -.54, .84)), (.67, (-.07, 1.00, .34), (.02, -.02, 1), (0, -1, 0)), (.74, (-.05, .82, .28), (.05, -.36, .93), (0, -.93, -.36)), (.88, (-.08, .84, .26), (.08, -.26, .96), (0, -.9, -.3)), (1.08, (-.22, 1.00, .20), (.46, .80, .38), (0, -.4, .9))),
        [(0, -20, 6, 0), (.08, -44, 0, 4), (.17, 4, 14, -3), (.24, 26, 14, -4), (.325, 18, 8, 0), (.41, 40, 14, -4), (.48, 46, 10, -4), (.575, -16, -12, 3), (.67, 8, 26, -2), (.75, 14, 32, -3), (1.08, -20, 6, 0)],
        [(0, -20, 0, -.05, 0), (.07, -30, -.02, -.07, -.04), (.17, 8, .02, -.10, .07), (.25, 16, .02, -.09, .05), (.33, 10, .01, -.06, .02), (.41, 28, .02, -.09, .09), (.49, 26, .02, -.06, .05), (.58, -12, 0, .02, -.05), (.67, 10, .02, -.15, .10), (.78, 12, .02, -.17, .09), (1.08, -20, 0, -.05, 0)], rf=.1, iz=[(0, 3.6), (.17, 3.4), (.325, 3.6), (.41, 3.2), (.575, 3.0), (.67, 3.4), (1.08, 3.6)])
def frascos():
    """El frasco agarrado del cuello: cortito, de muñeca, que no se le salga lo de adentro hasta que toca."""
    return golpe(K((0, (-.20, 1.10, .30), (.10, .96, .22), (0, -.2, 1)), (.07, (-.36, 1.38, .02), (-.36, .84, -.40), (-.2, .4, .9)), (.17, (-.05, 1.24, .52), (.12, .42, .90), (.7, -.6, .4)), (.235, (.12, 1.08, .36), (.66, .34, .66), (.5, -.5, -.6)), (.325, (.20, 1.24, .14), (.48, .80, -.34), (.4, .3, .8)), (.41, (-.04, 1.28, .52), (-.10, .48, .87), (-.8, -.3, .4)), (.48, (-.28, 1.26, .26), (-.56, .76, .30), (-.6, -.4, -.5)), (.575, (-.22, 1.68, -.04), (-.10, .72, -.69), (0, .7, .7)), (.67, (-.04, 1.20, .55), (.0, .16, .98), (0, -1, .1)), (.745, (.0, 1.00, .44), (.08, -.24, .96), (0, -1, -.2)), (1.0, (-.20, 1.10, .30), (.10, .96, .22), (0, -.2, 1))),
        [(0, -10, 6, 0), (.075, -30, 0, 4), (.17, 16, 14, -4), (.24, 28, 14, -4), (.325, 30, 6, -3), (.41, -6, 14, 3), (.485, -22, 8, 4), (.575, -26, -8, 4), (.67, 20, 22, -4), (.75, 24, 26, -4), (1.0, -10, 6, 0)],
        [(0, -10, 0, -.03, 0), (.07, -18, -.01, -.04, -.03), (.17, 12, .01, -.06, .07), (.25, 14, .01, -.05, .05), (.34, 8, .01, -.04, .02), (.41, -8, 0, -.06, .07), (.49, -12, 0, -.03, .02), (.58, -16, 0, .01, -.03), (.67, 14, .01, -.10, .10), (.78, 14, .01, -.10, .09), (1.0, -10, 0, -.03, 0)], L=[*LIB[:-1], (1.0, V(*G0))], dur=1.0)
def jabalinas():
    """La jabalina en una mano: por encima del hombro, por abajo, y por encima con todo."""
    return golpe(K((0, (-.30, 1.46, .06), (.12, .10, .98), (0, -1, .1)), (.085, (-.34, 1.62, -.22), (.12, -.04, .99), (0, -1, 0)), (.17, (-.11, 1.48, .44), (.03, -.16, .98), (0, -1, -.1)), (.26, (-.30, 1.40, -.02), (.12, .0, 1), (0, -1, 0)), (.335, (-.35, 1.04, -.22), (.14, .10, .98), (0, -1, .1)), (.41, (-.08, 1.14, .54), (.02, .06, 1), (0, -1, 0)), (.49, (-.28, 1.30, .02), (.12, .02, 1), (0, -1, 0)), (.58, (-.32, 1.72, -.30), (.12, -.06, .99), (0, -1, 0)), (.67, (-.06, 1.34, .60), (.02, -.24, .97), (0, -1, -.2)), (.76, (-.06, 1.30, .58), (.02, -.26, .96), (0, -1, -.2)), (1.08, (-.30, 1.46, .06), (.12, .10, .98), (0, -1, .1))),
        [(0, -24, 2, 0), (.085, -46, -8, 5), (.17, 26, 18, -4), (.26, -26, 4, 2), (.335, -42, 6, 4), (.41, 28, 15, -4), (.49, -30, 0, 2), (.58, -54, -14, 6), (.67, 36, 28, -5), (.77, 34, 28, -5), (1.08, -24, 2, 0)],
        [(0, -18, 0, -.03, 0), (.08, -30, -.01, -.03, -.06), (.17, 14, .01, -.08, .11), (.26, -16, 0, -.03, .02), (.34, -28, -.01, -.08, -.03), (.41, 16, .01, -.07, .11), (.50, -18, 0, -.03, .0), (.58, -36, -.01, .02, -.09), (.67, 22, .02, -.14, .18), (.78, 20, .02, -.14, .17), (1.08, -18, 0, -.03, 0)], L=LIB, rf=.05, codoR=[(0, -.95, -.1, -.3), (1.08, -.95, -.1, -.3)])
RA = ((0, (-.22, 1.24, .32), (.10, .55, .83), (.35, -.75, .5)), (.08, (-.42, 1.62, .0), (-.25, .95, -.15), (.3, .1, .95)), (.13, (-.30, 1.58, .34), (-.10, .70, .70), (.4, -.6, .7)), (.17, (-.06, 1.26, .54), (.22, .06, .97), (.4, -.9, 0)), (.235, (.18, .92, .32), (.60, -.62, .50), (.1, -.5, -.86)), (.33, (-.10, 1.14, .30), (.10, .50, .86), (.4, -.7, .5)))
def zarpas():
    """Las garras: rasga una, rasga la otra, y las dos se cruzan."""
    R = RA + ((.46, (-.26, 1.26, .20), (.0, .70, .71), (.4, -.6, .7)), (.575, (-.48, 1.52, -.04), (-.65, .72, .10), (.6, .3, .75)), (.63, (-.34, 1.40, .32), (-.42, .40, .81), (.9, -.2, .4)), (.67, (-.04, 1.18, .54), (.40, .0, .92), (.6, -.8, -.2)), (.74, (.20, 1.00, .34), (.90, -.26, .34), (.1, -.5, -.86)), (.86, (.14, 1.04, .34), (.70, -.10, .70), (.2, -.8, -.5)), (1.08, *RA[0][1:]))
    L = espejo(((0, *RA[0][1:]),)) + [(.16, *espejo((RA[0],))[0][1:]), *espejo(RA[1:-1], .24), *espejo(((.575, (-.46, 1.46, .02), (-.60, .75, .15), (.6, .3, .75)), (.63, (-.34, 1.30, .32), (-.42, .30, .85), (.9, -.2, .4)), (.67, (-.06, 1.10, .52), (.40, .0, .92), (.6, -.8, -.2)), (.74, (.16, .94, .36), (.90, -.26, .34), (.1, -.5, -.86)), (.86, (.10, .98, .36), (.70, -.10, .70), (.2, -.8, -.5)), (1.08, *RA[0][1:])))]
    return golpe(A(*R), [(0, -6, 10, 0), (.08, -34, 2, 5), (.17, 14, 18, -4), (.235, 28, 20, -6), (.32, 34, 8, -5), (.41, -14, 18, 4), (.48, -26, 18, 6), (.575, 0, -8, 0), (.67, 6, 26, 0), (.75, 6, 30, 0), (.88, 4, 24, 0), (1.08, -6, 10, 0)],
        [(0, -8, 0, -.06, 0), (.07, -22, -.02, -.07, -.03), (.17, 14, .02, -.10, .08), (.25, 18, .02, -.10, .06), (.33, 18, .02, -.08, .03), (.41, -14, -.02, -.10, .09), (.49, -14, -.02, -.08, .05), (.575, 0, 0, .0, -.05), (.67, 4, 0, -.16, .12), (.77, 4, 0, -.17, .11), (1.08, -8, 0, -.06, 0)], L=L, manos=1)
KA = ((0, (-.20, 1.16, .28), (.10, .25, .96), (1, -.3, 0)), (.085, (-.28, 1.10, -.06), (.10, .08, .99), (.9, .4, 0)), (.17, (-.04, 1.28, .63), (.02, .02, 1), (.5, -.86, 0)), (.26, (-.20, 1.16, .26), (.10, .18, .97), (1, -.3, 0)))
def katares():
    """El katar: el puño es la hoja. Derecha, izquierda, y los dos a fondo."""
    R = KA + ((.46, *KA[0][1:]), (.575, (-.30, 1.06, -.10), (.08, .06, 1), (.9, .4, 0)), (.67, (-.09, 1.24, .60), (.05, .0, 1), (.7, -.7, 0)), (.76, (-.09, 1.23, .59), (.05, -.02, 1), (.8, -.6, 0)), (1.08, *KA[0][1:]))
    L = espejo(((0, *KA[0][1:]),)) + [(.20, *espejo((KA[0],))[0][1:]), *espejo(KA[1:], .24), *espejo(((.575, (-.30, 1.06, -.10), (.08, .06, 1), (.9, .4, 0)), (.67, (-.09, 1.14, .58), (.05, .06, 1), (.7, -.7, 0)), (.76, (-.09, 1.13, .57), (.05, .04, 1), (.8, -.6, 0)), (1.08, *KA[0][1:])))]
    return golpe(A(*R), [(0, -8, 10, 0), (.085, -36, 4, 3), (.17, 34, 17, -4), (.26, 20, 10, 0), (.33, 34, 6, -3), (.41, -34, 17, 4), (.49, -10, 10, 0), (.575, 0, -6, 0), (.67, 0, 26, 0), (.77, 0, 26, 0), (1.08, -8, 10, 0)],
        [(0, -8, 0, -.05, 0), (.08, -26, -.01, -.06, -.04), (.17, 22, .01, -.08, .13), (.26, 14, 0, -.06, .04), (.33, 22, .01, -.06, .0), (.41, -22, -.01, -.08, .13), (.50, -6, 0, -.05, .03), (.575, 0, 0, -.03, -.08), (.67, 0, 0, -.13, .19), (.78, 0, 0, -.13, .18), (1.08, -8, 0, -.05, 0)], L=L, manos=1)
def arco():
    """El arco en la izquierda: sube, abre hasta el pómulo, suelta y la mano se le va para atrás."""
    m = golpe(A((0, (-.24, 1.02, .20), (.2, .2, .95), (.9, -.3, 0)), (.10, (-.02, 1.28, .42), (.1, .0, 1), (.3, 0, -1)), (.17, (-.06, 1.36, .34), (.25, -.05, .97), (.6, 0, -.6)), (.34, (-.15, 1.44, .05), (.35, -.02, .94), (.9, 0, -.3)), (.40, (-.16, 1.44, .03), (.35, -.02, .94), (.9, 0, -.3)), (.46, (-.40, 1.42, -.14), (-.10, .25, .96), (1, 0, .1)), (.70, (-.36, 1.24, .02), (.0, .3, .95), (1, -.2, 0)), (1.0, (-.24, 1.02, .20), (.2, .2, .95), (.9, -.3, 0))),
        [(0, -16, 4, 0), (.14, -46, 4, 0), (.34, -62, 2, 3), (.40, -62, 2, 3), (.47, -56, 5, 2), (.72, -36, 5, 0), (1.0, -16, 4, 0)], [(0, -14, 0, -.03, 0), (.16, -34, 0, -.05, -.02), (.40, -40, 0, -.06, -.03), (.48, -38, 0, -.06, -.02), (1.0, -14, 0, -.03, 0)],
        L=[(t, V(*p), puno(u, c)) for t, p, u, c in ((0, (.26, .98, .24), (-.10, .92, .30), (0, -.3, .95)), (.15, (.08, 1.30, .54), (-.12, .98, .0), (0, 0, 1)), (.30, (.02, 1.40, .64), (-.08, .99, .0), (0, 0, 1)), (.40, (.02, 1.40, .64), (-.08, .99, .0), (0, 0, 1)), (.48, (.03, 1.37, .65), (-.05, .92, .34), (0, -.34, .92)), (.70, (.12, 1.22, .50), (-.12, .92, .25), (0, -.3, .95)), (1.0, (.26, .98, .24), (-.10, .92, .30), (0, -.3, .95)))], dur=1.0, zurdo=True, codoR=[(0, -.7, -.5, -.4), (.2, -.9, .1, -.4), (.42, -.9, .15, -.5), (1.0, -.7, -.5, -.4)], codoL=[(0, .6, -.7, -.3), (.2, .8, -.6, 0), (.42, .8, -.6, 0), (1.0, .6, -.7, -.3)], mira=(.04, -.06, 1)); return m
def apunta():
    """La ballesta en otras manos: a la altura del pómulo, y el culatazo la echa para atrás."""
    def B(*F): return [(t, V(*p), qdem(np.stack([np.cross(unit(d), unit(V(*u) - unit(d) * (V(*u) * unit(d)).sum())), unit(d), unit(V(*u) - unit(d) * (V(*u) * unit(d)).sum())], -1))) for t, p, d, u in F]
    m = golpe(B((0, (-.18, 1.04, .22), (.25, -.25, .93), (0, 1, .2)), (.16, (-.10, 1.34, .28), (.06, .02, 1), (0, 1, 0)), (.30, (-.09, 1.37, .30), (.03, .0, 1), (0, 1, 0)), (.335, (-.10, 1.40, .20), (.03, .20, .98), (0, 1, -.2)), (.46, (-.10, 1.36, .26), (.05, .05, 1), (0, 1, 0)), (.62, (-.14, 1.22, .26), (.12, -.10, .98), (0, 1, .1)), (1.0, (-.18, 1.04, .22), (.25, -.25, .93), (0, 1, .2))),
        [(0, -14, 6, 0), (.18, -26, 6, 0), (.30, -28, 7, 0), (.34, -24, -1, 0), (.5, -24, 5, 0), (1.0, -14, 6, 0)], [(0, -12, 0, -.04, 0), (.2, -18, 0, -.06, .02), (.30, -18, 0, -.06, .03), (.35, -17, 0, -.06, -.02), (1.0, -12, 0, -.04, 0)], manos=1,
        L=[(t, V(*p), palma(d, q, 'l')) for t, p, d, q in ((0, (.02, .98, .42), (-.5, .3, .8), (0, 1, 0)), (.16, (-.01, 1.28, .52), (-.4, .2, .9), (0, 1, 0)), (.30, (.0, 1.31, .54), (-.4, .2, .9), (0, 1, 0)), (.335, (.0, 1.37, .44), (-.4, .3, .9), (0, 1, 0)), (.46, (.0, 1.31, .50), (-.4, .2, .9), (0, 1, 0)), (1.0, (.02, .98, .42), (-.5, .3, .8), (0, 1, 0)))], dur=1.0); return m
TODOS = dict(tajos=(tajos, H), mazazos=(mazazos, H), punzadas=(punzadas, H), lanzas=(lanzas, H), barridos=(barridos, H), pesados=(pesados, H), bordon=(bordon, H), frascos=(frascos, H), jabalinas=(jabalinas, H), zarpas=(zarpas, H), katares=(katares, H), arco=(arco, [.42]), apunta=(apunta, [.30]))
def revisa(n, m):
    """Que ninguna muñeca se quiebre, y que las manos lleguen."""
    print(f"{n:10s} {m.n} cuadros " + ', '.join(f"{'derecha' if l == 'r' else 'izquierda'}: muñeca {v[0]:.0f} en {v[1]:.2f}, se tuerce {v[2]:.0f}, estira {v[3]:.2f} m" for l, v in m.maxi.items()) + f", acostada {np.degrees(m.ta.min()):.0f} a {np.degrees(m.ta.max()):.0f}")
def escribe(sale):
    L = []; tot = 0
    for n, (f, hs) in TODOS.items():
        m = f(); revisa(n, m); q = np.round(cu.qseguido(cu.qnor(m.q[:, [m.e.i[h] for h in HUE]])) * 32767).astype('<i2'); r = np.round(np.concatenate([m.r0, (m.iz / 100)[:, None], m.ta[:, None]], 1) * 10000).clip(-32767, 32767).astype('<i2'); b = np.concatenate([r, q.reshape(m.n, -1)], 1).tobytes(); tot += len(b); L.append(f"  {n}: {{ n: {m.n}, fps: {m.fps:g}, dur: {m.dur:.4f}, h: {hs}, zurdo: {str(m.zurdo).lower()}, d: '{base64.b64encode(b).decode()}' }},")
    open(sale, 'w').write("// Los golpes por familia de arma (31 dic 2026). Lo escribe herramientas/acto3d/cuerpos/clips_armas.py: no tocar a mano. Por cuadro, en enteros de 16 bits: lo que se corre la cadera (x, y, z en décimas de milímetro), por dónde agarra la izquierda (99 dm: va suelta), cuánto va acostada el arma en el puño (radianes)\n// y el giro de cada hueso de `HUESOS_GOLPE` respecto de su padre. Las piernas no van: son las del movimiento de cada héroe (armas3d_golpe.ts).\nexport const HUESOS_GOLPE = " + str(HUE) + " as const;\nexport interface GolpeCrudo { n: number; fps: number; dur: number; /** cuándo pega */ h: number[]; /** el arma va en la izquierda */ zurdo: boolean; d: string }\nexport const GOLPES_CRUDOS: Record<string, GolpeCrudo> = {\n" + '\n'.join(L) + '\n};\n'); print(sale, tot, 'bytes')
if __name__ == '__main__':
    if 'hoja' in sys.argv:
        sys.path.insert(0, '/tmp/w/acto3d/armas2/taller'); import palitos as P; F = []
        for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else TODOS):
            m = TODOS[n][0](); revisa(n, m); K_ = [.08, .17, .235, .41, .575, .67] if n not in ('arco', 'apunta') else [0, .14, .30, .34, .47, .7]; K_ = [k / .67 * m.dur * .62 if 0 else k for k in K_]; a = dict(largo=dict(tajos=.75, mazazos=.6, punzadas=.3, lanzas=1.0, barridos=.95, pesados=.9, bordon=.85, frascos=.25, jabalinas=.7).get(n, .3), atras=dict(lanzas=.7, barridos=.5, pesados=.3, bordon=.7, jabalinas=.6).get(n, .1), palma=[-.03, .085, 0], eje=None); pa = [dict(largo=.3, atras=0, palma=[0, .1, 0], eje=[0, 1, 0]), dict(largo=.3, atras=0, palma=[0, .1, 0], eje=[0, 1, 0], hueso='hand_l')]
            F.append((n[:7], m.e, m.q, m.r, m.ta, [min(m.n - 1, int(round(k * m.fps))) for k in K_], pa if n in ('zarpas', 'katares') else dict(hueso='hand_l', largo=.6, atras=.6, palma=[.03, .085, 0], eje=None) if n == 'arco' else dict(largo=.4, atras=.15, palma=[-.03, .085, 0], eje=[0, .96, -.27]) if n == 'apunta' else a))
        P.hoja(F, sys.argv[2])
    else: escribe(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../src/mundo3d/armas3d_golpes.ts'))
