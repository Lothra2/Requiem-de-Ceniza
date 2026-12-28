"""Los colores de la arcanista, punto por punto: la piel con sus cejas, labios y ojeras, y el pelo de cobre. sRGB de 0 a 1, sin luz (lo hondo solo un poco más oscuro). Los valores son los de su ficha: la cara es
lo más claro, el pelo vivo, nada negro del todo."""
import math, numpy as np
from heroina_cara import OJO, almendra
from comun_cuerpos import rn, sm, mez
c3 = lambda *x: np.array(x, float)
PIEL, RUBOR, OJERA, LABIO_A, LABIO_B, CEJA, PESTA = c3(.805, .712, .665), c3(.780, .555, .505), c3(.505, .370, .372), c3(.415, .165, .165), c3(.560, .245, .235), c3(.205, .108, .080), c3(.120, .078, .074)
PELO, PELO_C, PELO_O = c3(.640, .300, .165), c3(.780, .465, .280), c3(.290, .124, .086)
def seg(P, a, b):
    a, b = np.asarray(a, float), np.asarray(b, float); t = np.clip(((P - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(P - a - (b - a) * t[:, None], axis=1), t
def linea(P, pts):
    """Distancia a una quebrada y por dónde va (0 a 1)."""
    d, s = np.full(len(P), 1e9), np.zeros(len(P)); n = len(pts) - 1
    for i in range(n): e, t = seg(P, pts[i], pts[i + 1]); k = e < d; d[k] = e[k]; s[k] = (i + t[k]) / n
    return d, s
def cuello(P):
    """0 en la cara, 1 debajo de la quijada: el cuello y el escote. Y cuánto le toca de la sombra de la quijada."""
    x, y, z = P.T; q = y + 50 + .52 * np.maximum(z, 0) + .08 * np.maximum(-z, 0); return sm(.5, -6, q), np.exp(-((q + 15) / 17) ** 2)
def cara(P, N, hueco, lejos=False):
    """P en milímetros de la cabeza; `hueco`: 0 lo hondo, 0,5 liso, 1 el canto. `lejos`: la del nivel liviano, que se ve a un punto cada 2 cm: los ojos y la boca más grandes y oscuros, que si no la cara es un manchón."""
    x, y, z = P.T; ax = np.abs(x); F = np.stack([ax, y], 1); C = np.tile(PIEL, (len(P), 1)); fr = sm(20, 60, z)
    C = mez(C, PIEL * [.90, .885, .885], sm(-.1, .6, rn(P, .06, 3, 3)) * .5); C = mez(C, PIEL * [1.05, 1.03, 1.01], sm(.1, .7, rn(P, .035, 8, 2)) * .5)
    C = mez(C, RUBOR, .42 * np.exp(-(((ax - 41) / 13) ** 2 + ((y + 21) / 9) ** 2)) * fr); C = mez(C, RUBOR, .38 * np.exp(-((x / 8) ** 2 + ((y + 34) / 7) ** 2)) * sm(105, 118, z)); C = mez(C, RUBOR * .95, .25 * np.exp(-((x / 14) ** 2 + ((y + 88) / 9) ** 2)) * fr)
    C = mez(C, RUBOR * .92, .55 * sm(58, 66, ax) * sm(20, 8, z) * sm(-34, -28, y) * sm(26, 20, y))                                                        # las orejas
    C = mez(C, OJERA, .60 * np.exp(-(((ax - 27) / 14) ** 2 + ((y + 7.5) / 5.0) ** 2)) * fr); C = mez(C, OJERA * .92, .62 * np.exp(-(((ax - 30) / 15) ** 2 + ((y - 8) / 5.5) ** 2)) * fr); C = mez(C, OJERA, .45 * np.exp(-(((ax - 15.5) / 5) ** 2 + ((y - 3) / 7) ** 2)) * fr)     # la sombra de los ojos
    C = mez(C, PIEL * [.80, .74, .74], .50 * np.exp(-(((ax - 47) / 9) ** 2 + ((y + 48) / 17) ** 2)) * fr); C = mez(C, PIEL * [.78, .72, .72], .55 * sm(-88, -99, y) * sm(10, 40, z)); C = mez(C, PIEL * [.86, .82, .82], .7 * sm(-96, -112, y))              # la mejilla hundida, bajo la quijada y el cuello
    # cejas: gruesas adentro, en punta afuera, hechas de pelitos
    d, t = linea(F, [(7.5, 11.6), (16, 14.4), (27, 17.8), (37, 18.8), (50, 11.2)]); g = np.interp(t, [0, .12, .5, .8, 1], [2.7, 4.0, 3.8, 2.6, .7]); pel = .88 + .12 * np.sin((ax * .8 + y * 2.0) * 2.6); C = mez(C, CEJA, np.clip(sm(g + .9, g - .9, d) * pel, 0, 1) * .93 * sm(70, 84, z))
    # ojos: la línea de las pestañas, el borde húmedo y el lagrimal
    al = np.array([almendra(a, b) for a, b in zip(ax - OJO[0], y - OJO[1])]) if len(P) else ax; cerca = (z > 74) & (al > -3) & (al < 9) & (y > -9) & (y < 11); arr = sm(-2.0, 1.2, y - (ax - 30) * .02); C = mez(C, PESTA, np.where(cerca, np.clip(sm(2.4, .5, al) * (.35 + .65 * arr), 0, 1), 0)); C = mez(C, PESTA, np.where(cerca & (ax > 42) & (y > -3), sm(3.4, .8, al) * .8, 0)); C = mez(C, c3(.62, .36, .34), np.where((z > 74) & (al < .6), .75 * sm(-.4, .3, -al + .2) * (1 - arr), 0)); C = mez(C, c3(.70, .42, .40), .8 * np.exp(-(((ax - 15.4) / 1.9) ** 2 + ((y + 1.0) / 1.7) ** 2)) * fr)
    # labios
    arriba, _ = linea(F, [(0, -59.2), (5, -58.2), (13.5, -59.8), (23.5, -62.4)]); abajo, _ = linea(F, [(0, -67.2), (9, -66.8), (17, -64.8), (23.2, -62.8)]); u = np.clip(ax / 24, 0, 1); lz = sm(88, 94, z); C = mez(C, LABIO_A, sm(1.2, -.4, arriba - np.interp(u, [0, .2, .6, 1], [3.1, 4.1, 3.1, .7])) * lz * sm(-64.4, -61.4, y)); C = mez(C, LABIO_B, sm(1.2, -.5, abajo - np.interp(u, [0, .4, .8, 1], [5.4, 5.0, 2.9, .7])) * lz * sm(-61.4, -63.6, y))
    d, _ = linea(F, [(0, -62.4), (11.5, -62.1), (24.5, -62.9)]); C = mez(C, c3(.235, .110, .110), sm(1.5, .3, d) * lz * .92); d = np.hypot((ax - 6.0) / 3.0, (y + 42.8) / 2.6); C = mez(C, c3(.200, .100, .095), sm(1.15, .55, d) * sm(100, 106, z) * sm(.2, -.3, N[:, 1]) * .95)            # la línea de la boca y los hoyos de la nariz
    # lo que le dejó el camino: dos rasguños en el pómulo izquierdo, pecas y tierra
    for a, b in (((36, -25), (43.5, -29.5)), ((38.5, -30.5), (44.5, -33.0))): d, _ = linea(np.stack([x, y], 1), [a, b]); C = mez(C, c3(.560, .190, .165), sm(1.1, .2, d) * .75 * fr)
    pe = sm(.42, .62, rn(P, .42, 21, 1)) * np.exp(-(((ax - 24) / 22) ** 2 + ((y + 17) / 12) ** 2)) * fr; C = mez(C, PIEL * [.80, .66, .58], pe * .5); C = mez(C, c3(.46, .37, .32), sm(.25, .75, rn(P, .05, 33, 4)) * .30 * sm(30, -110, y))
    if lejos:
        C = mez(C, c3(.180, .105, .098), .96 * sm(1.22, .80, np.hypot((ax - 29.5) / 17.5, (y - 6.0) / 12.0)) * sm(60, 72, z)); C = mez(C, c3(.440, .115, .118), .97 * sm(1.20, .80, np.hypot(x / 24.5, (y + 62.8) / 9.5)) * sm(80, 90, z))
    # el cuello y el escote, a la mitad de luz que la cara, con la sombra de la quijada encima y la del cuello alto a los lados: de lejos la cara es la única mancha clara (si no, se leía como una barba)
    k, so = cuello(P); C = C * mez(np.ones(3), c3(.715, .655, .635), k) * (1 - k * (.20 * so + .10 * sm(-125, -165, y) + .16 * sm(34, 58, ax)))[:, None]
    C = C * (1 - .30 * np.clip(.5 - hueco, 0, .5) * 2)[:, None]; M = np.tile([.52, 0, .28, 0.0], (len(P), 1)); M[:, 2] *= 1 - .5 * k; lab = sm(.2, .8, sm(-56, -59, y) * sm(-73, -70, y) * lz * sm(25, 21, ax)); M[:, 0] = np.where(lab > .1, .38, .52 - .10 * np.exp(-((x / 12) ** 2 + ((y + 20) / 26) ** 2)) * fr); return np.clip(C, 0, 1), M
def casco(P, C, M, raya=True):
    """Bajo las mechas el cráneo va del color hondo del pelo: así entre mecha y mecha nunca se ve la piel. La raya queda clara."""
    x, y, z = P.T; ax = np.abs(x); linea_ = np.interp(ax, [0, 10, 26, 44, 56, 64, 80], [66, 64, 57, 40, 20, 2, -2]); hue = sm(-2.5, 3.5, y - linea_) * sm(-4, 4, y + 62 - np.clip(z + 10, 0, 90) * 1.2); atras = sm(6, -8, z) * sm(-46, -30, y) * sm(60, 48, ax + np.maximum(0, -y) * .1); k = np.clip(np.maximum(hue, atras), 0, 1) * (1 - sm(56, 62, ax) * sm(26, 20, y) * sm(-26, -16, z)); C = mez(C, PELO_O * 1.05, k)
    if raya: C = mez(C, PIEL * [.88, .80, .77], sm(1.9, .6, ax) * sm(63, 69, y) * sm(-8, 6, z))
    M = mez(M, c3(.55, 0, .1, 0), k); return C, M, k
def ojos(r):
    C = np.where(r[:, None] < 1.85, [[.045, .045, .050]], np.where(r[:, None] < 2.6, [[.270, .300, .265]], np.where(r[:, None] < 5.0, [[.350, .405, .375]], np.where(r[:, None] < 6.1, [[.110, .125, .125]], [[.690, .640, .615]])))); C = np.where(r[:, None] > 9.5, C * [[.86, .76, .74]], C); return C, np.tile([.07, 0, .15, 0.0], (len(r), 1))
def pelo(P, w, t, k, z, raiz=None):
    """El color de cada mecha: la raíz honda, una franja de luz donde el peinado dobla, las orillas oscuras y cada mecha con su tono."""
    R = np.random.default_rng(11); T = R.uniform(-1, 1, 400)[k.astype(int) % 400]; T2 = R.uniform(-1, 1, 400)[(k.astype(int) * 7 + 3) % 400]; hebra = np.sin(w * 9 + k * 3.1 + 2.2 * np.sin(t * 5 + k)) * .5 + .5; luz = np.where(z < 2, np.exp(-((t - .33 - .05 * T) / .15) ** 2) + .55 * np.exp(-((t - .70 + .05 * T2) / .12) ** 2), np.where(z == 2, np.exp(-((t - .26) / .13) ** 2) + .4 * t, np.exp(-((t - .20 - .05 * T) / .10) ** 2) + .45 * np.exp(-((t - .52) / .16) ** 2)))
    s = .30 + .34 * luz + .13 * T + .13 * (hebra - .5) - .26 * np.abs(w) ** 2.2 - .30 * sm(.10, 0, t) * (z != 2) + .10 * sm(.75, 1, t) * (z >= 2); C = np.where((s < .30)[:, None], mez(PELO_O, PELO, np.clip(s / .30, 0, 1)), mez(PELO, PELO_C, np.clip((s - .30) / .60, 0, 1))); C = C * (1 + .05 * T2[:, None] * [[.6, 1, 1.2]]); return np.clip(C, 0, 1), np.stack([.40 + .1 * hebra, 0 * t, .30 + 0 * t, 0 * t], 1)
