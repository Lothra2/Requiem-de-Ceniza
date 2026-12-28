"""Los dos que juegan a los dados a la sombra (28 dic 2026): lo que comparten al2_dados_a (el joven que gana) y al2_dados_b (el viejo tuerto que fuma y paga). Sentados en el piso con las piernas cruzadas, la camisa, los bombachos, la faja y el turbante de cada uno."""
from al2_ropa import *
import al2_cara as A2
AS, ZS = .085, -.020                                                                                    # la esterilla: a qué alto se sienta y dónde
def asienta(m, n=''): m.gira('pelvis', X_, -7); m.sienta(AS, z=ZS, l=(-.040, .245, 48), r=(.055, .170, -62), abre=2.1)
def viste(p, talle, cam, bom, faj, meta=(950, 1050), pecho=False, panza=.0, g=1.0, manga=(.064, .062, .070, .076), hasta=.80, bolsa=.02, chaleco=None):
    """La camisa hasta la cadera, los bombachos, la faja y las sandalias. Da V0, W0, el campo del cuerpo y el del vestido."""
    e = p.e; xc = p.J('spine_02')[0]; yb = p.w('pelvis', (0, .860, 0))[1]
    def camisa(c): talle(c); [R.manga(c, s, manga, hasta, bolsa, vuelta=.010) for s in (1, -1)]; c.tubo([c.w('spine_03', (math.sin(a) * .082, 1.480 - .036 * math.cos(a), -.020 + math.cos(a) * .080)) for a in np.linspace(0, 2 * math.pi, 17)], .0105 * e, k=.010); c.huevo(c.w('pelvis', (0, .905, -.012)), n3(.176, .105, .150) * e * g, c.giro_w('pelvis'), k=.05)
    def pinta(K, V, N, tg, n1, cv):
        ma = p.es_manga(V, tg); d = np.abs(V[:, 0] - xc) + 9 * (N[:, 2] < .05) + 9 * ma
        if pecho: K = mez(K, p.piel * .96, .95 * sm(.0, .008, np.interp(V[:, 1], [p.w('spine_03', (0, 1.27, 0))[1], p.w('spine_03', (0, 1.44, 0))[1]], [.0, .062]) - d) * (V[:, 1] > p.w('spine_03', (0, 1.27, 0))[1]) * (tg != 3))
        if chaleco is not None: K = mez(K, mez(np.asarray(chaleco[0]), np.asarray(chaleco[2]), .8 * sm(.48, .30, cv)), .95 * (1 - ma) * sm(.058, .066, np.where(N[:, 2] < .05, 1, d))); K = mez(K, ORO_C * .9, .85 * (1 - ma) * sm(.0070, .0040, np.abs(d - .066)))
        return K
    V0, W0, c = p.prenda('camisa', camisa, cam, 30, h=.0052, pliega=lambda c: R.tramos_manga(c, manga[0], .0064, .034) + [(p.w('pelvis', (0, .90, 0)), p.w('spine_03', (0, 1.34, 0)), .18, .0055, .044, .8)], meta=meta[0], pesos='mangas', pinta=pinta, corta=lambda V, tg: np.maximum(V[:, 1] - yb, np.where((tg == 1) | p.es_manga(V, tg), .02, -1)), ceniza=0); ct = p.masa(); talle(ct); cb = campo_de(ct)
    bombacho(p, bom, hasta=.64, g=1.06 * g, meta=meta[1], alto=.0095, cinta=faj[0], sucio=OCRE, tiro=.88); sandalias(p, p.piel, CUERO, g=1.0, gc=1.0, meta=280, sube=.68, polvo=.7); P, d, th = faja(p, cb, 1.030, .105, faj, V0, W0, vueltas=4, off=.017, meta=340); p.esconde('camisa', 'faja', margen=.03); nitido(p, ('camisa',)); return V0, W0, cb, campo_de(c), (P, d)
def dado(l=.0135):
    """Un dado de hueso con sus puntos."""
    v = np.array([(x, y, z) for x in (-l, l) for y in (-l, l) for z in (-l, l)]); t = np.array([(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)], np.int32); O = [(v, t, MARFIL * 1.12, (.35, 0, .1, .04), 30)]; q = l * .30
    for eje, sg, P in ((1, 1, [(0, 0)]), (1, -1, [(.5, .5), (-.5, -.5)]), (0, 1, [(.5, .5), (-.5, -.5), (0, 0)]), (0, -1, [(.5, .5), (-.5, -.5), (.5, -.5), (-.5, .5)]), (2, 1, [(.5, .5), (-.5, -.5), (.5, -.5), (-.5, .5), (0, 0)])):
        a, b = [k for k in range(3) if k != eje]
        for u, w in P: c = np.zeros(3); c[eje] = sg * l * 1.03; c[a], c[b] = u * l, w * l; Q = [c.copy() for _ in range(4)]; Q[0][a] -= q; Q[1][b] -= q; Q[2][a] += q; Q[3][b] += q; O.append((np.array(Q), np.array([(0, 1, 2), (0, 2, 3)], np.int32), GRANATE[2], (.5, 0, 0, 0), 60))
    return O
def monedita(n=6, r=.0125): v, _, t = C.torno([(0, 0), (r, 0), (r, .0032), (0, .0042)], n); return v, t
