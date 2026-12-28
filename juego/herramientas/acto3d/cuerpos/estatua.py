"""Las estatuas del Páramo: `caida`, un santo de piedra de tamaño natural tumbado en el barro y partido, con la cabeza rodada, el libro contra el pecho y una mano que todavía pide; y `velada`, una doliente de pie bajo
un velo de piedra que cae hasta el piso.
    $PY estatua.py ver <caida|velada> [luz] | cabeza <triángulos> (la cabeza sola, de cuatro lados) | exportar
Escenografía: un solo hueso `root` y un clip `quieto` de un cuadro. Miran a +Z y se hunden bajo el piso. La piedra, los pliegues y la reducción son los de la Gran Cruz (cruz_paramo.py).
"""
import sys, math, time, numpy as np
import comun_bestias as cb, cruz_paramo as cp
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, eje, ru, hexa
from cruz_paramo import C, capa, tono, piedra, Obra, Manto, DE_PIE, talla_fina, losa_tallada, orilla, mata, piedrita, cose_aros

def pinta_talla(W, M, ho, ad, dado, suelo=0.0, claro=.85, musgo=1.1, canal=1.9):
    """La piedra de una figura: los lomos lavados, las canales negras de lluvia, liquen en los hombros y musgo abajo."""
    c, r = piedra(W, M, dado, np.clip(-ho * canal, 0, 1), musgo=musgo, suelo=suelo); c = capa(c * claro, C['clara'] * .95, .42 * np.clip(ho * 1.3, 0, 1)); q = ru(W * [1, .14, 1] + dado, 8.5, 3, 501); c = capa(c, C['agua'] * .52, .80 * sua(.02, .30, q) * sua(1.05, .55, M[:, 1])); c = capa(c, C['liquen'] * 1.05, .75 * sua(.30, .44, ru(W + dado, 7.5, 3, 502)) * sua(-.5, .1, M[:, 1])); return capa(c, C['negro'], .88 * ad), np.clip(r - .14 * sua(.02, .30, q), .4, .95)
def losange_base(s, hx, hz, y0, y1, dado, R=None, boca=.03, n=2):
    """Una losa de pedestal con su canto redondeado (la cara de arriba partida para que la mancha se lea)."""
    cp.sillar(s, -hx, hx, -hz, hz, y0, y1, dado, R, boca, 'pedestal', max(.12, hx / n), True)
def velada(grupo=2):
    s = Obra(grupo); R = rz(gr(-1.6)) @ rx(gr(-1.0)); losange_base(s, .40, .37, -.10, .10, 201, R, .025, 3); losange_base(s, .33, .30, .06, .27, 202, R, .022, 2); losange_base(s, .37, .34, .25, .33, 203, R, .020, 3)
    V, N, T, ho, ad, q = talla_fina(cp.velada(), 2250, .0072, 9000, lambda V, q: 1 + 2.2 * sua(1.42, 1.48, V[:, 1]) * (V[:, 2] > .07) + .5 * sua(.95, 1.1, V[:, 1]) * (V[:, 2] > .05), 12, peso=lambda X: 1 + 40 * sua(1.42, 1.47, X[:, 1]) * sua(.075, .105, X[:, 2]) + 3 * sua(.98, 1.04, X[:, 1]) * sua(.17, .19, X[:, 2])); G = rz(gr(-2.4)) @ ry(gr(-5)); W, M = V * .972 @ G.T + [.0, .325, 0], N @ G.T; W = W + M * (.004 * ru(W, 15, 3, 510))[:, None]; c, r = pinta_talla(W, M, ho, ad, 211, .30, .70, 1.5); s.pon(W, M, T, c, r, 'figura')
    for i, (x, y, z, k, al) in enumerate([(.27, .325, .24, .11, .026), (-.30, .325, .19, .10, .024), (-.35, .10, .31, .11, .028), (.33, .095, .32, .09, .024), (.17, 1.60, -.03, .060, .020)]): mata(s, (x, y, z), k, al, 30 + i, sube=.03 if y < 1 else .12)
    for i, (x, z, k) in enumerate([(.46, .36, .06), (-.50, .22, .05), (-.36, .47, .04)]): piedrita(s, (x, .005, z), k, 20 + i)
    return s
def torso():
    """El santo de la cintura para arriba, como si estuviera de pie (la cintura en y = 0, mira a +Z): el manto cruzado, el libro contra el pecho y el otro brazo estirado hacia adelante, que tumbado queda pidiendo al cielo."""
    b = Barro(); b.perfil([(-.20, .150, -.135, .0, .205, 2.1, 2.1), (-.08, .142, -.125, .0, .190, 2.1, 2.1), (.06, .140, -.125, .0, .186, 2.1, 2.1), (.22, .152, -.135, .0, .200, 2.1, 2.1), (.36, .150, -.138, .0, .218, 2.2, 2.1), (.45, .128, -.132, .0, .215, 2.2, 2.1), (.51, .095, -.108, -.005, .165, 2, 2), (.56, .068, -.080, -.005, .092, 2, 2), (.61, .060, -.066, .0, .066, 2, 2), (.66, .058, -.060, .0, .062, 2, 2)], R=DE_PIE, k=.02, n='manto'); b.hueso((-.175, .455, -.005), (.175, .455, -.005), .082, .082, k=.05, n='manto')
    b.hueso((.215, .445, .01), (.262, .190, .055), .076, .070, k=.045, n='manto'); b.hueso((.262, .185, .06), (.085, .225, .190), .070, .050, k=.035, n='manto'); b.huevo((.190, .150, .125), (.085, .085, .070), rz(gr(-14)), k=.04, n='manto')      # el brazo del libro y su manga
    S, E, W = v3(-.200, .455, .015), v3(-.325, .530, .100), v3(-.425, .735, .205); d = uni(W - E); e = E + d * .075; F = eje(d)
    b.hueso(S, E, .082, .070, k=.05, n='manto'); b.hueso(E, e, .068, .060, k=.03, n='manto'); b.huevo(E + [.012, -.062, .010], (.062, .092, .070), rz(gr(-20)), k=.04, n='manto'); b.huevo(e - d * .006 + [0, -.014, 0], (.066, .072, .030), F, k=.016, n='manto'); b.huevo(e + d * .026 + [0, -.012, 0], (.051, .057, .038), F, k=.006, op='-'); b.hueso(e - d * .04, W, .037, .0275, k=.003, n='manos')      # el que pide
    m = Manto(b); L, K = m.lomo, m.canal; f = [((.190, .420, .080), (.170, .260, .130), (.090, .040, .148), (-.010, -.120, .150)), ((.150, .500, .070), (.070, .360, .150), (-.050, .190, .150), (-.165, .020, .095)), ((.110, .515, .070), (.020, .370, .152), (-.095, .220, .140), (-.190, .080, .060)), ((.185, .470, .070), (.120, .320, .150), (.010, .130, .148), (-.120, -.060, .110)), ((.060, .525, .072), (-.030, .400, .148), (-.130, .280, .125))]
    for q, r in zip(f, ((.012, .024, .030, .032), (.018, .028, .034, .036), (.014, .024, .028, .026), (.014, .024, .028, .032), (.012, .020, .016))): L(q, r)
    K(((.130, .500, .075), (.045, .365, .152), (-.072, .205, .146), (-.180, .050, .080)), .022, .024); K(((.165, .480, .072), (.095, .340, .151), (-.020, .160, .150), (-.140, -.020, .105)), .022, .024); K(((.200, .300, .110), (.130, .120, .145), (.050, -.060, .145)), .024, .024)
    for x, z in ((.165, .085), (.110, .128), (.045, .142), (-.030, .142), (-.105, .122)): L(((x * .9, .10, z), (x, -.05, z + .004), (x * 1.08, -.20, z + .01)), (.008, .018, .024))
    for e, x in ((1, .10), (1, .02), (-1, .06), (-1, .14)): L(((x * e * .8, .46, -.125), (x * e, .20, -.135), (x * e * 1.15, -.20, -.135)), (.010, .022, .030))
    L(((-.150, .500, .075), (-.250, .500, .130), (-.345, .455, .140)), (.010, .018, .012)); L(((-.150, .430, .110), (-.245, .420, .140), (-.330, .425, .130)), (.010, .020, .012)); L(((-.210, .520, -.02), (-.290, .565, .070), (-.360, .560, .120)), (.008, .014, .010)); K(((-.160, .460, .105), (-.250, .460, .145), (-.340, .440, .150)), .022, .024); m.cose()
    b.tubo([(-.195, .020, .055), (-.120, -.010, .125), (.0, -.022, .152), (.120, -.010, .128), (.195, .020, .060)], [.016], k=.008, n='manos'); b.huevo((.045, -.025, .165), (.030, .026, .022), k=.008, n='manos'); b.tubo([(.045, -.030, .168), (.055, -.110, .168), (.050, -.190, .170)], [.012, .011, .014], k=.006, n='manos')      # el cordón de monje con su nudo
    b.caja((.015, .275, .182), (.082, .108, .030), .006, rz(gr(12)) @ rx(gr(-6)), k=.006, n='manos'); b.caja((.020, .275, .182), (.086, .102, .018), .003, rz(gr(12)) @ rx(gr(-6)), k=.002, op='+', n='manos')      # el libro
    b.lonja((.085, .228, .205), (.030, .262, .226), .034, .032, (.2, .3, 1), .50, k=.010, n='manos')
    for i in range(4): b.tubo([(.028, .238 + .019 * i, .228), (-.012, .246 + .021 * i, .230), (-.046, .246 + .021 * i, .222)], [.0125, .0115, .0095], k=.004, n='manos')
    # la mano que pide, más grande que la de verdad: abierta contra el cielo. n mira a la palma, u va hacia el índice
    n = uni(v3(.50, -.10, .86)); n = uni(n - d * (n @ d)); u = np.cross(d, n); H = lambda x, y, z: W + u * x + d * y + n * z
    b.lonja(H(0, .000, 0), H(0, .115, .004), .036, .058, n, .46, k=.012, n='manos')
    for x, y, a, lg in ((.045, .112, 17, .112), (.016, .122, 5, .130), (-.014, .119, -7, .120), (-.043, .106, -21, .062)): q = uni(u * math.sin(gr(a)) + d * math.cos(gr(a))); b.tubo([H(x, y - .02, .002), H(x, y, .003) + q * lg * .50 + n * .004, H(x, y, .003) + q * lg + n * .026], [.0180, .0165, .0120], k=.005, n='manos')      # (al meñique le falta la mitad)
    b.tubo([H(.036, .020, .010), H(.078, .058, .022), H(.094, .112, .030)], [.0205, .0180, .0135], k=.008, n='manos'); b.tubo([(-.10, .515, .065), (-.05, .480, .105), (.0, .468, .118), (.05, .480, .108), (.10, .515, .070)], [.014], k=.010, n='manto'); return b
def cabeza():
    """La cabeza que rodó: el pelo partido al medio, la barba en mechones, los ojos cerrados, la nariz partida y el cuello roto. El centro del cráneo en el origen, mira a +Z."""
    b = Barro(); q = dict(par=True); b.huevo((0, .030, -.036), (.096, .102, .100), k=.02, n='pelo'); b.hueso((.074, .010, -.034), (.070, -.110, -.048), .036, .032, k=.03, n='pelo', **q); b.hueso((0, -.04, -.040), (0, -.175, -.045), .060, .066, k=.03, n='cabeza')
    b.huevo((0, .016, .026), (.073, .096, .080), k=.010, n='cara'); b.huevo((0, -.052, .044), (.060, .062, .056), k=.024, n='cara'); b.huevo((.043, -.024, .078), (.024, .018, .022), k=.018, n='cara', **q)
    b.tubo([(-.058, .022, .078), (-.030, .032, .101), (0, .026, .106), (.030, .032, .101), (.058, .022, .078)], [.010, .013, .009, .013, .010], k=.016, n='cara'); b.huevo((.0305, .003, .110), (.0240, .0165, .0215), rz(gr(-8)), k=.010, op='-', **q); b.huevo((.0305, -.002, .082), (.0215, .0140, .0150), k=.009, n='cara', **q); b.tubo([(.013, -.006, .094), (.0305, -.010, .098), (.048, -.005, .090)], [.0025], k=.005, op='surco', am=.004, **q)
    b.tubo([(0, .026, .102), (0, -.004, .121), (0, -.024, .128)], [.0100, .0120, .0155], k=.012, n='cara'); b.huevo((0, -.031, .115), (.0230, .0115, .0165), k=.008, n='cara'); b.huevo((.006, -.030, .147), (.018, .014, .011), k=.003, op='-')      # (la punta de la nariz, partida)
    b.huevo((0, -.108, .066), (.064, .072, .050), rx(gr(10)), k=.024, n='pelo'); b.huevo((0, -.172, .060), (.042, .056, .034), k=.030, n='pelo')
    for e in (1, -1): b.lonja((.006 * e, -.052, .117), (.046 * e, -.080, .088), .0140, .0090, (0, .3, 1), .75, k=.010, n='pelo')
    b.huevo((0, -.0685, .118), (.0200, .0065, .014), k=.004, op='-'); b.huevo((0, -.0770, .108), (.0170, .0060, .010), k=.005, n='cara')
    m = Manto(b)
    for x0, x1, x2 in ((.004, .008, .004), (.022, .030, .018), (.040, .050, .030), (.056, .064, .048)):
        for e in (1, -1): m.lomo(((x0 * e, -.090, .110 - x0 * .3), (x1 * e, -.135, .112 - x0 * .4), (x2 * e, -.195, .090)), (.006, .0110, .005)); m.canal((((x0 + .009) * e, -.095, .108 - x0 * .3), ((x1 + .010) * e, -.135, .108 - x0 * .4), ((x2 + .006) * e, -.190, .088)), .011, .0055)
    for g in (52, 74, 98, 124, 152):
        for e in (1, -1): a = gr(g) * e; r = v3(math.sin(a), 0, math.cos(a)); m.lomo((v3(.006 * e, .130, -.03) + r * .012, v3(0, .096, -.034) + r * [.068, 0, .072], v3(0, .030, -.036) + r * [.096, 0, .100], v3(0, -.050, -.040) + r * [.102, 0, .094], v3(0, -.130, -.046) + r * [.094, 0, .080]), (.005, .010, .013, .013, .006)); a = gr(g + 11) * e; r = v3(math.sin(a), 0, math.cos(a)); m.canal((v3(0, .104, -.034) + r * [.060, 0, .066], v3(0, .030, -.036) + r * [.096, 0, .100], v3(0, -.060, -.040) + r * [.100, 0, .092]), .013, .0060)
    return m.cose()
def parte(s, b, tris, h, medio, dado, va, k=1.0, claro=.85, cortes=(), peso=None, n='figura', musgo=1.0, canal=1.1, tinta=None, mancha=None):
    """Una parte del santo, puesta en su sitio. cortes: (punto, normal, medio ancho) de cada plano por donde se rompió, en su propio sistema; ahí la piedra va clara y a golpes."""
    d = np.random.default_rng(700 + dado)
    for c0, no, w in cortes:
        c0, no = v3(c0), uni(v3(no)); F = eje(no); b.caja(c0 + no * w, (w, w, w), .002, F, k=.006, op='-', n=None); g = min(1.0, w / .30)
        for i in range(3 if w < .2 else 0): a = d.uniform(0, 6.3); b.caja(c0 + no * (w + .004) + (F[0] * math.cos(a) + F[1] * math.sin(a)) * .02, (w, w, w), .001, eje(uni(no + (F[0] * math.cos(a) + F[1] * math.sin(a)) * .42)), k=.002, op='-', n=None)      # (lo angosto quiebra en caras, no en bollos)
        for i in range(8 if w >= .2 else 3): x, y = d.uniform(-.16, .16, 2) * g; b.huevo(c0 + F[0] * x + F[1] * y + no * d.uniform(.004, .014) * g, (.080 * g, .080 * g, .024 * g), rx(d.uniform(-.5, .5)) @ F, k=.003, op='-', n=None)
    V, N, T, ho, ad, _ = talla_fina(b, tris, h, medio, None, 12, False, peso); W, M = va(V * k, N); W = W + M * (.0035 * ru(W, 17, 3, 711 + dado))[:, None]; c, r = pinta_talla(W, M, ho, ad, dado, -.05, claro, musgo, canal)
    for c0, no, w in cortes: c0, no = v3(c0), uni(v3(no)); q = sua(.05, .012, np.abs((V - c0) @ no) * min(3.0, .30 / w)) * sua(.1, .5, N @ no) * (np.linalg.norm(V - c0, axis=1) < w); c = capa(c, C['rota'] * (1 + .3 * ru(W, 24, 2, 712))[:, None], .85 * q)
    if tinta is not None: c = capa(c, C['negro'], tinta(V))
    if mancha is not None: c = capa(c, C['oxido'], mancha(V))
    c = capa(c, C['barro'] * 1.1, .92 * sua(.075, -.01, W[:, 1] + .035 * ru(W, 9, 3, 713))); s.pon(W, M, T, c, r, n)      # (el barro que ya se lo está tragando)
def astilla(s, o, tam, dado, puntos=9):
    """Un pedazo de piedra partida: pocas caras planas, unas de la piel vieja y otras de la rotura."""
    from scipy.spatial import ConvexHull
    d = np.random.default_rng(740 + dado); P = d.normal(size=(puntos, 3)); P = P / np.linalg.norm(P, axis=1, keepdims=True) * d.uniform(.75, 1.0, (puntos, 1)) * v3(tam) @ (ry(d.uniform(0, 6)) @ rx(d.uniform(-.35, .35)) @ rz(d.uniform(-.35, .35))).T; H = ConvexHull(P); T = H.simplices; g = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); f = (g * H.equations[:, :3]).sum(1) < 0; T[f] = T[f][:, ::-1]; V = P[T].reshape(-1, 3) + v3(o); N = np.repeat(H.equations[:, :3], 3, 0); vieja = np.repeat((H.equations[:, :3] @ uni(d.normal(size=3))) > -.1, 3); c, r = piedra(V, N, 260 + dado, 0, musgo=.5); c = np.where(vieja[:, None], c * .85, C['rota'] * .8 * (1 + .3 * ru(V, 24, 2, 741))[:, None]); c = capa(c, C['barro'], .9 * sua(.045, .0, V[:, 1])); s.pon(V, N, np.arange(len(V)).reshape(-1, 3), c, r, 'cascote')
def lodo(s, c, ax, az, dado=0, n=18):
    """El barro revuelto que se traga la piedra: sube en labios contra lo caído y el borde se pierde en la tierra sin dibujar un óvalo."""
    A = np.arange(n) * 2 * math.pi / n; d = np.random.default_rng(760 + dado); ra = 1 + .20 * np.sin(2 * A + 1.1) * .5 + d.uniform(-.07, .07, n); V = [[0, .07, 0]]
    for i, (q, y) in enumerate(((.34, .060), (.60, .050), (.80, .012), (.96, -.035), (1.12, -.105))): r = q * (1 + (ra - 1) * min(1, q * q * 1.3)); a = A + i * math.pi / n; V += np.stack([np.cos(a) * ax * r, y + (.026 if i < 3 else .012) * d.uniform(-1, 1, n) * (i < 4), np.sin(a) * az * r], 1).tolist()
    V = np.array(V) + v3(c); T = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)] + [t for j in range(4) for t in cose_aros(np.arange(1 + j * n, 1 + (j + 1) * n), np.arange(1 + (j + 1) * n, 1 + (j + 2) * n))], np.int32); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T[g[:, 1] < 0] = T[g[:, 1] < 0][:, ::-1]; k = ru(V, 9, 3, 761 + dado); s.pon(V, cb.normales_malla(V, T), T, C['barro'] * (1 + .45 * k)[:, None], np.clip(.52 + .5 * k, .34, .8), 'barro')
def alto_en(s, x, z, n='barro'):
    """La altura del barro en (x, z)."""
    h = -.1
    for p in s.L:
        if p.nombre != n: continue
        A, B, D = (p.V[p.T[:, i]] for i in range(3)); a, b, o = (B - A)[:, [0, 2]], (D - A)[:, [0, 2]], v3(x, z, 0)[:2] - A[:, [0, 2]]; q = cp.cr2(a, b); q = np.where(np.abs(q) < 1e-9, 1e-9, q); u, w = cp.cr2(o, b) / q, cp.cr2(a, o) / q; k = (u >= 0) & (w >= 0) & (u + w <= 1); h = max(h, *(A[:, 1] + u * (B - A)[:, 1] + w * (D - A)[:, 1])[k], -.1)
    return h
def lloro(V):
    """Las cuencas negras y los dos regueros que bajan de los ojos a la barba: siglos de lluvia. De lejos es lo que hace cara."""
    x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; o = sua(1.25, .75, np.linalg.norm((np.stack([x, y, z], 1) - [.0290, .0095, .092]) / [.0225, .0095, .030], axis=1)); o = np.maximum(o, .8 * sua(1.2, .7, np.linalg.norm((np.stack([x, y, z], 1) - [.030, -.0105, .098]) / [.0190, .0045, .020], axis=1))); r = sua(.012, .004, np.abs(x - .031 - .10 * np.clip(-y - .02, 0, .2)) + .004 * ru(V, 30, 2, 731)) * sua(-.150, -.060, y) * (y < .0) * (z > .045); return np.maximum(.90 * o, .72 * r)
def caida(grupo=1):
    s = Obra(grupo); Y = uni(v3(.86, .34, .27)); Z = uni(v3(-.30, .82, .50)); Z = uni(Z - Y * (Z @ Y)); X = np.cross(Y, Z); R = np.stack([X, Y, Z], 1); o = v3(-.24, .085, -.12)
    parte(s, torso(), 1630, .0070, 9000, 221, lambda V, N: (V @ R.T + o, N @ R.T), 1.0, .80, [((0, -.150, 0), (.30, -.85, .50), .60), ((0, .612, -.02), (.25, 1, .30), .13)], lambda X: 1 + 9 * ((X[:, 0] < -.33) & (X[:, 1] > .66)) + 3 * ((np.abs(X[:, 0]) < .12) & (X[:, 2] > .15) & (X[:, 1] > .15)), mancha=lambda V: .60 * sua(.030, .010, np.abs(V[:, 0] - .004) + .010 * ru(V, 40, 2, 752)) * sua(-.03, .01, V[:, 2]) * (V[:, 1] > .57))
    cp.sillar(s, -.21, .23, -.20, .21, -.13, .115, 225, None, .022, 'pedestal', .16, True); q = s.L[-1]; Q = ry(gr(-31)) @ rz(gr(-9)) @ rx(gr(7)); q.V[:] = q.V @ Q.T + [.150, .055, -.015]; q.N[:] = q.N @ Q.T; q.V[:, 1] = np.maximum(q.V[:, 1], -.115)      # (la esquina de su propio pedestal, donde cayó de espaldas)
    Zf = uni(v3(-.16, .42, .89)); Yh = v3(.36, .86, -.36); Yh = uni(Yh - Zf * (Yh @ Zf)); Rh = np.stack([np.cross(Yh, Zf), Yh, Zf], 1); parte(s, cabeza(), 860, .0034, 7000, 231, lambda V, N: (V @ Rh.T + [.475, .140, .330], N @ Rh.T), 1.36, .92, [((0, -.140, -.05), (0, -1, -.30), .14)], lambda X: 1 + 9 * (X[:, 2] > .078) * (X[:, 1] > -.07) * (np.abs(X[:, 0]) < .06), tinta=lloro)      # (quedó casi parada, hundida hasta la barba)
    # la espiga de hierro que sujetaba la cabeza, con su óxido chorreado
    A = np.arange(6) * math.pi / 3; V = np.concatenate([np.stack([np.cos(A) * r, np.full(6, y), np.sin(A) * r], 1) for r, y in ((.0125, .56), (.0120, .640), (.0105, .672))] + [[[0, .674, 0]]]); T = np.array([t for j in range(2) for t in cose_aros(np.arange(j * 6, j * 6 + 6), np.arange(j * 6 + 6, j * 6 + 12))] + [(12 + i, 12 + (i + 1) % 6, 18) for i in range(6)], np.int32); V[:, 0] += .10 * np.clip(V[:, 1] - .62, 0, 1); V = V + [.004, 0, -.004]; W = V @ R.T + o; g = cb.normales_malla(W, T); g = g * np.sign((g * (W - W.mean(0))).sum(1).sum()); s.pon(W, g, T, C['hierro'] * (1 + .5 * ru(W, 40, 2, 751))[:, None], .8, 'hierro', .25)
    # el nimbo, un disco de piedra con rayos, clavado de canto en el barro
    a = np.radians(np.linspace(-14, 205, 13)); r = .205 * (1 + .07 * (np.arange(13) % 2)); L = np.concatenate([np.stack([r * np.cos(a), r * np.sin(a)], 1), [[-.10, -.05], [.02, -.02], [.09, -.07]]]); V, N, T, h, cl = losa_tallada(cp.en_contra(L), -.020, .022, [np.stack([.128 * np.cos(np.arange(10) * math.pi / 5), .045 + .128 * np.sin(np.arange(10) * math.pi / 5)], 1)], .10, .008, .012, .003, 31); Q = ry(gr(9)) @ rx(gr(-17)) @ rz(gr(-14)); W, M = V @ Q.T + [.545, .080, -.03], N @ Q.T; c, ro = piedra(W, M, 241, .7 * h); s.pon(W, M, T, c * .92, ro, 'nimbo')
    # el barro que se lo traga, los pedazos y el musgo
    lodo(s, (.05, 0, .06), .64, .52, 1)
    for i, (x, z, t) in enumerate([(-.56, .13, (.090, .045, .060)), (-.50, -.04, (.050, .034, .042)), (.20, .40, (.072, .036, .050)), (.40, .56, (.036, .026, .030)), (.64, .10, (.062, .036, .046)), (-.18, .46, (.046, .030, .036))]): astilla(s, (x, alto_en(s, x, z) + t[1] * .35, z), t, i)
    return s
PIEZAS = dict(caida=caida, velada=velada)
def arma(n):
    s = PIEZAS[n](); L = [(p.V, p.N, p.T) for p in s.L]
    for p, a, b in zip(s.L, cb.oclusion(L, .014, .45), cb.oclusion(L, .008, .10)): p.ao = np.clip(.10 + .90 * a * (.35 + .65 * b), 0, 1) if p.nombre != 'musgo' else np.clip(.5 + .5 * a, 0, 1)
    return s
SOMBRA = dict(figura=590, pedestal=110, nimbo=34, barro=44)      # (triángulos de la malla de la sombra por clase y por estatua)
def exportar():
    L, pos = [], []
    for n in PIEZAS:
        s = arma(n); m = {}; [m.update({p.nombre: m.get(p.nombre, 0) + len(p.T)}) for p in s.L]
        for p in s.L: q = SOMBRA.get(p.nombre, 0) * len(p.T) / m[p.nombre]; p.T2 = cb.colapsa(p.V, p.N, p.T, max(2, int(q))) if q > 0 else p.T[:0]
        print(n, sum(len(p.T) for p in s.L), 'triángulos,', sum(len(p.T2) for p in s.L), 'la sombra'); L += s.L; V = np.concatenate([p.V for p in s.L if p.nombre == dict(velada='figura', caida='nimbo')[n]]); pos.append(dict(variante=n, p=[round(float(x), 3) for x in V[V[:, 1].argmax()] - [0, .008, 0]]))      # (donde se para un cuervo: la cabeza velada, el canto del nimbo)
    cp.escribe_quieta('estatua', L, [dict(n='caida', grupos=[1], peso=1), dict(n='velada', grupos=[2], peso=1)], [], 'caida: un santo de tamaño natural tumbado y partido, 1,45 x 1,2 m, 0,5 de alto y la mano que pide llega a 0,95 m. velada: la doliente del velo con su pedestal, 2 m. Las dos miran a +Z y se hunden 12 cm. `posaderos`: donde se puede parar un cuervo.', posaderos=pos)
if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'
    if q == 'exportar': exportar()
    if q == 'ver':
        import collections
        n = sys.argv[2]; luz = sys.argv[3] if len(sys.argv) > 3 else 'noche'; t = time.time(); s = arma(n); P = cb.juntar(s.L); cu = collections.Counter(); [cu.update({p.nombre: len(p.T)}) for p in s.L]; print(n, len(P.T), 'triángulos', dict(cu), len(P.V), 'puntos', np.round(P.V.min(0), 2), np.round(P.V.max(0), 2), f'{time.time() - t:.0f} s'); ce = (P.V.min(0) + P.V.max(0)) / 2; ce[1] = max(ce[1], .2); al = np.ptp(P.V, axis=0).max(); pp = 620 / (al * 1.05)
        cb.guardar(cb.pegar([cb.foto(P, a, e, pp, (560, 700) if n == 'velada' else (800, 640), ce, 2, luz) for a, e in ((0, 30), (0, 6), (45, 20), (-50, 20))], 4 if n == 'velada' else 2), cb.TMP + f'/z_{n}_{luz}.png')
        if n == 'caida': cb.guardar(cb.pegar([cb.foto(P, 0, 30, 1250, (640, 600), (.47, .16, .32), 2, luz), cb.foto(P, 25, 35, 1000, (640, 600), (.22, .32, -.0), 2, luz), cb.foto(P, -65, 20, 900, (640, 600), (-.25, .18, .0), 2, luz)], 3), cb.TMP + f'/z_{n}_cara.png')
        if n == 'velada': cb.guardar(cb.foto(P, 12, 12, 1500, (900, 760), (.0, 1.72, .05), 2, luz), cb.TMP + f'/z_{n}_cara.png')
        cb.guardar(cb.pegar([np.kron(cb.foto(P, a, 30, cb.PPM, (int(al * 60) + 26, int(al * 60) + 20), ce, 1, 'noche'), np.ones((5, 5, 1), np.uint8)) for a in (0, 30, -30)], 3), cb.TMP + f'/z_{n}_chico.png')
    if q == 'cabeza': V, N, T, ho, ad, _ = talla_fina(cabeza(), int(sys.argv[2]), .0034, 9000, None, 10, False, lambda X: 1 + 9 * (X[:, 2] > .070) * (X[:, 1] > -.08) * (np.abs(X[:, 0]) < .062)); c, r = pinta_talla(V, N, ho, ad, 231, -9); s = Obra(0); s.pon(V, N, T, c, r, 'x', bajo=-9); P = s.L[0]; P.ao = cb.oclusion([(P.V, P.N, P.T)], .004, .08)[0]; cb.guardar(cb.pegar([cb.foto(P, a, e, 1700, (480, 640), (0, -.03, .02), 2, 'taller', piso=False) for a, e in ((0, 0), (35, 5), (90, 0), (-40, 25))], 4), cb.TMP + '/z_cabeza.png')
