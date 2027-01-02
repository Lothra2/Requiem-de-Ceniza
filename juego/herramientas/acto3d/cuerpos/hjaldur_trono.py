"""El trono de Hjaldur, vacío (2 ene 2027): de madera negra, con el respaldo arrancado, porque se lo llevó él a la espalda. Los dos postes que quedan son los pedazos de abajo de los suyos: cuando vuelve a sentarse, encajan.
El lugar, contado desde el piso y debajo de sus caderas (metros de la figura, se agranda con él): el asiento a ASIENTO (1,12 m en el juego, lo que piden los héroes para sentarse), los brazos en x ±.405 con el lomo a BRAZO, los postes a ±.300 atrás.
El hielo lo tomó entero menos donde estaba él: ahí la madera está seca y gastada. Y en el piso, entre los pies, lo que levantó trescientos años la gota de la barba.
  hjaldur_trono.py armar [mirar salida.png]"""
import sys
from hjaldur import *
from hjaldur_clips import ASIENTO, TZ
BRAZO = ASIENTO + .300; MAD = c3(.150, .100, .066); MAD_S = c3(.245, .165, .105); AT = -.256
def arma(gota=None):
    p = persona(); p.L = []; p.id = 'trono_hjaldur'; A = ASIENTO; en = lambda z0: (lambda x, y, z: n3(x, y, z - HI.ZT + z0)); ru, k = (.0045, 15, 3), .012
    c = p.masa(); w = en(AT); HI.trenza3(c, w, HI.POSTE, 0, A + .070, fa=.3); HI.trenza3(c, w, -HI.POSTE, 0, A + .165, fa=.9); HI.corta_en(c, w, HI.POSTE, A + .070, (.35, 1, .45)); HI.corta_en(c, w, -HI.POSTE, A + .165, (-.5, 1, .25))          # los dos pedazos, quebrados
    for s in (1, -1):
        v = en(.275); HI.trenza3(c, v, s * .405, 0, BRAZO - .055, r=.029, fa=s); c.huevo((s * .405, BRAZO - .006, .292), (.054, .050, .062), k=.02); c.huevo((s * .405, BRAZO - .002, .340), (.032, .030, .030), k=.02)       # el pomo de adelante, redondo de tanta mano
        c.caja((s * .405, BRAZO - .030, .015), (.046, .026, .290), r=.018, k=.01, ru=ru); c.caja((s * .405, .345, .010), (.017, .300, .255), r=.006, ru=ru); [c.tubo([(s * .424, .13, z0), (s * .428, .36, z0 + .035 * s_), (s * .424, .62, z0)], .011, k=.008) for z0, s_ in ((-.13, 1), (-.13, -1), (.10, 1), (.10, -1))]      # los costados, con su trenza
        c.cap((s * .405, .085, .275), (s * .405, .085, AT), .034, .034, k=k, ru=ru)
    c.cap((-.405, A - .050, .262), (.405, A - .050, .262), .042, .042, k=k, ru=ru); c.cap((-.405, .085, .268), (.405, .085, .268), .030, .030, k=k, ru=ru); c.cap((-.30, A - .05, AT), (.30, A - .05, AT), .036, .036, k=k, ru=ru); c.caja((0, .26, .262), (.385, .165, .012), r=.005, ru=ru)
    for i in range(4): c.caja((-.279 + .186 * i, A - .030 + .004 * (i % 2), .004), (.0905, .026, .262), r=.010, k=.004, ru=(.003, 20, 3))                              # cuatro tablas
    c.tubo([(-.20, .30, .276), (-.10, .345, .278), (0, .30, .280), (.10, .345, .278), (.20, .30, .276)], .012, k=.008); c.tubo([(-.20, .30, .276), (-.10, .255, .278), (0, .30, .280), (.10, .255, .278), (.20, .30, .276)], .012, k=.008)
    V, N, T, _ = c.malla(.0078)
    def suyo(q):                                                                                       # donde estaba él (y las manos): 1 limpio
        x, y, z = q.T; n = .030 * rn(q, 12, 5, 3); as_ = sm(.03, -.03, np.maximum(np.abs(x) - .285 + n, np.maximum(-.17 - z, z - .30 + n))) * sm(A - .075, A - .030, y) * (np.abs(x) < .33); ma = lambda o, r: np.exp(-(np.linalg.norm((q - o) * [1, .8, .55], axis=1) / r) ** 4); return np.clip(as_ + ma(n3(.405, BRAZO, .20), .085) + ma(n3(-.405, BRAZO, .25), .085), 0, 1)
    def gordo(q): return np.clip((.34 + .30 * sm(.35, .05, q[:, 1]) + .34 * rn(q, 7, 31, 3) + .22 * sm(-.1, -.28, q[:, 2])) * (1 - suyo(q)), .02, .85)
    def color(q): return mez(np.tile(MAD, (len(q), 1)) * (1 + .5 * rn(q * [1, 1, .15], 40, 7, 3))[:, None], MAD_S, suyo(q) * .85)
    puesto(p, 'trono_madera', V, N, T, 'pelvis', 2300, 45, bajo=color, gordo=gordo, liviana=.32)
    # el hielo: lo que corrió por las patas, lo que cuelga del asiento y de los brazos, y atrás, quebrado, lo que lo soldaba a la pared de su espalda
    g = np.random.default_rng(12); c = p.masa(); ri = (.006, 20, 4)
    for s in (1, -1):
        for x, z0, h_ in ((s * .405, .275, .22), (s * .300, AT, .34), (s * .41, .02, .12)): c.cap((x, -.01, z0), (x + g.normal(0, .012), h_, z0 + .01), .078, .034, k=.03, ru=ri); c.huevo((x, .0, z0), (.125, .035, .115), k=.04, ru=ri)
    for i in range(15):                                                                                # del canto del asiento, menos donde le caían las piernas
        x = -.39 + .78 * (i + g.uniform(.2, .8)) / 15; l = g.uniform(.05, .11) + .20 * g.random() ** 2; 0 if .10 < abs(x) < .25 else c.tubo([(x, A - .045, .302), (x + g.normal(0, .006), A - .05 - l * .5, .312), (x, A - .05 - l, .314)], [.020, .014, .0035], k=.018, ru=(.003, 24, 3))
    for s in (1, -1):
        for i in range(6): z0 = -.24 + .46 * (i + g.uniform(.2, .8)) / 6; l = g.uniform(.05, .10) + .16 * g.random() ** 2; c.tubo([(s * .445, BRAZO - .035, z0), (s * .452, BRAZO - .05 - l * .5, z0), (s * .452, BRAZO - .05 - l, z0 + .004)], [.018, .012, .003], k=.016, ru=(.003, 24, 3))
    for x, h_, a in ((.16, .60, -.10), (.02, .50, .05), (-.13, .74, .12), (.37, .55, .18), (-.385, .68, -.2)): c.cap((x, .02, AT - .075), (x + a * .18, h_, AT - .070), .088, .030, k=.03, ru=(.012, 9, 5)); HI.corta_en(c, lambda x_, y_, z_: n3(x_, y_, z_ - HI.ZT + AT - .07), x + a * .18, h_ - .02, (a, 1, .5), .10)
    c.cap((-.36, .06, AT - .07), (.36, .06, AT - .07), .10, .10, k=.05, ru=ri)
    V, N, T, _ = c.malla(.0078); puesto(p, 'trono_hielo', V, N, T, 'pelvis', 1500, 46, bajo=c3(.13, .15, .15), gordo=lambda q: np.clip(.62 + .25 * rn(q, 9, 41, 3), .2, .84), liviana=.32)
    if gota is not None:                                                                               # lo que levantó la gota, y su charquito
        c = p.masa(); x, z = gota; c.cap((x, -.01, z), (x + .006, .070, z + .002), .052, .024, k=.03, ru=(.004, 26, 4)); c.cap((x + .006, .06, z), (x + .004, .118, z), .024, .012, k=.02, ru=(.003, 30, 3)); c.huevo((x + .01, -.004, z + .01), (.135, .020, .110), k=.03, ru=(.008, 14, 4)); V, N, T, _ = c.malla(.0062); puesto(p, 'trono_gota', V, N, T, 'pelvis', 260, 46, bajo=c3(.22, .27, .28), gordo=.72, liviana=.4)
    c = p.masa(); [c.huevo((x, y, z), r, k=.03, ru=(.010, 18, 6)) for x, y, z, r in ((.405, BRAZO + .004, -.19, (.055, .030, .115)), (-.405, BRAZO + .004, -.16, (.052, .034, .14)), (-.302, A + .175, AT, (.050, .022, .045)), (.300, A + .072, AT, (.046, .020, .044)), (.02, A + .004, -.235, (.30, .034, .050)), (.345, A + .002, .03, (.030, .022, .20)), (-.345, A + .002, -.02, (.028, .024, .22)), (-.50, -.01, .02, (.17, .050, .40)), (.50, -.01, -.05, (.17, .058, .42)), (.1, .0, AT - .15, (.52, .12, .16)))]; V, N, T, _ = c.malla(.0100); m = p.mete('trono_nieve', V, N, T, np.tile(c3(.86, .89, .92), (len(V), 1)), (.8, 0, 0, 0), 'pelvis', 620, 10, piso=.6, liviana=.36); m.zona = 135
    p.cuaja(); return p
def saca(p):
    import c3d_corto
    L = []
    for m in p.L: x = G.Pieza.__new__(G.Pieza); x.__dict__.update(m.__dict__); j = list(m.j); j[0] = j[0] * S; j[7] = np.zeros_like(j[7]); W = np.zeros_like(j[8]); W[:, 0] = 1; j[8] = W; x.j = tuple(j); x.jf = x.zjf = None; L.append(x)
    q = G.Persona.__new__(G.Persona); q.__dict__.update(p.__dict__); q.L = L; q.cuelgan = {}; e = p.esq.copia(); e.n = ['root']; e.p = np.array([-1]); e.t = np.zeros((1, 3)); e.q = np.array([[0, 0, 0, 1.0]]); e.i = {'root': 0}; q.esq = e
    k = dict(n='quieto', dur=1.0, fps=1.0, q=np.tile(e.q[None], (2, 1, 1)), r=np.zeros((2, 3)), bucle=True); G.escribe(q, [k], dict(talla=1.0, alto=2.0, peso=9.0, nota='El trono de Hjaldur, vacío (hjaldur_trono.py). Va quieto, con la materia de hjaldur_glsl.ts.', cortes=False, variantes=[dict(n='solo', grupos=[], peso=1, talla=1.0, unica=True)], luces={}, acciones={}, marchas=[])); r = f'{C.RAIZ}/acto1/cuerpos/{p.id}.c3d'; d = c3d_corto.aprieta(open(r, 'rb').read()); open(r, 'wb').write(d); print(len(d) // 1024, 'KB')
    X = list(G.junta_nivel(L, 0)); X[0] = X[0].copy(); pickle.dump(X, open(f'{C.TMP}/trono.pkl', 'wb')); return X
if __name__ == '__main__':
    a = sys.argv[1:]; g = None
    if os.path.exists(f'{C.TMP}/gota.txt'): g = tuple(float(x) for x in open(f'{C.TMP}/gota.txt').read().split())
    X = saca(arma(g))
    if 'mirar' in a: C.hoja([C.pinta(X[0], X[1], X[3], X[4], X[2], ru_, 1.5, (420, 400), luz=C.DIA, pie=(210, 330)) for ru_ in (0, 45, 215)], 3, 1, a[a.index('mirar') + 1])
