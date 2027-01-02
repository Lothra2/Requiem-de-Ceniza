"""Los gritos del berserker (2 ene 2027). La voz es la suya: la garganta sale de las frases que el juego ya trae para él (`voz_cuerpo.py`), más grave y a gritar. Los que reman con él son otras cinco gargantas del juego, y una chica.
Alrededor de cada voz va lo que esa voz mueve: el pasto que se acuesta, las piedritas que tiemblan, el polvo que cae, el remo en el tolete. Cada uno se reconoce sin mirar: uno empuja, uno tiembla por abajo, uno sube, uno se rema, uno aprieta los dientes, uno es un cuerno, uno se quiebra y uno casi no se oye.
No baja nada y ninguno se corta: todos terminan solos.
  python juego/hornear/sonido/gritos3d.py      escribe juego/acto1/sonido/gritos.bin y juego/src/mundo3d/gritos_banco.json"""
import caza3d, sys
from caza3d import *
from oso3d import golpe, sordo, terrones, polvo, mango, hierro
import voz_cuerpo as vc
from voz_cuerpo import vocal, garganta, suena, curva, FQ
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
E_ = '/es/'; EL = 'berserker' + E_
@functools.lru_cache(8)
def el(v):
    """Su garganta diciendo A, O, E o U: el promedio de los tramos quietos de sus frases."""
    L = {'a': (('nivel_1', .13, .20), ('no_usar_1', 1.13, 1.20), ('zona_nueva_3', .25, .31), ('sin_furia_2', .74, .80)), 'o': (('zona_nueva_3', 1.40, 1.46), ('cadaver_1', 1.42, 1.53), ('jefe_visto_2', 1.32, 1.39)), 'e': (('nivel_2', .81, .86),), 'u': (('legendario_1', 1.14, 1.22),)}[v]
    return np.mean([vocal(EL + f, a, b).mean(0) for f, a, b in L], 0)
@functools.lru_cache(16)
def otro(clase, v='o'):
    """La misma vocal en la garganta de otro: de sus frases, el tramo que más se le parece."""
    import glob; B = (FQ > 180) & (FQ < 3200); ref = el(v)[B]; ref = ref - ref.mean(); M = []
    for f in sorted(glob.glob(vc.VOZ + clase + E_ + '*.mp3'))[:9]:
        k = f[len(vc.VOZ):-4]
        for a, b, f0, e, F in vc.busca(k, .07)[:6]:
            o = vocal(k, a, b).mean(0); q = o[B] - o[B].mean(); M.append((float(((q - ref) ** 2).mean()), k, a, b))
    M.sort(); return np.mean([vocal(k, a, b).mean(0) for _, k, a, b in M[:2]], 0)
n_ = lambda d: int(d * SR)
def aire(r, d, a, b, e): x = cruda(r, d); return (bp(x, a, b, 1) * curva(np.linspace(0, 1, len(x)), e)).astype(np.float32)
def pasto(r, d, g=1.): return mez((aire(r, d, 900 * g, 3600 * g, ((0, 0), (.22, 1), (.45, .5), (1, 0))), 0, 0), (aire(r, d, 3200, 8200, ((0, 0), (.28, 1), (.5, .35), (1, 0))), 0, -7), (granos(r, 60, d * .8, lambda q: fun(cae(bp(cruda(q, .012), U(q, 1800, 3800), U(q, 4200, 7600)), .003), .0005, .003), 1.1), .03, -9))
def chapa(x, f, k, q=1.): return (x + k * bp(x, f / 1.35, f * 1.35, 1)).astype(np.float32)
def pecho(x, k=.6): return (x + k * lp(x, 260, 1)).astype(np.float32)
def tension(r, d, n, fs): return granos(r, n, d, lambda q: modal(q, [f * U(q, .97, 1.03) for f in fs], (.10, .07, .04, .025), toque=.25), 1.1)
# ---------------------------------------------------------------- 1. el rugido: para adelante, y detrás va el aire
@ef('gr_rugido', 3)
def _(r, i):
    t = U(r, .93, 1.06); d = 1.24; G = (garganta(el('e'), .90, .1, 1.5), garganta(el('a'), .86, .30, 3.2), garganta(el('o'), .86, .22, 1.5))
    v = suena(r, d, [(0, 92 * t), (.07, 118 * t), (.26, 176 * t), (.50, 168 * t), (.86, 120 * t), (1.24, 82 * t)], G, [(0, .0), (.10, .8), (.55, 1.1), (1.1, 1.9)], [(0, 0), (.05, .5), (.18, 1.), (.66, .98), (.98, .46), (1.2, .06), (1.24, 0)], ronca=[(0, .75), (.2, .34), (.6, .42), (1., .7)], tercia=.24, aire=[(0, 1.4), (.3, .8), (1.2, 2.2)], temblor=.02, grano=[(0, .75), (.25, .38), (1., .6)])
    return listo(sala(sat(mez((pecho(norma(v), .35), 0, 0), (aire(r, 1.1, 260, 1700, ((0, 0), (.2, 1), (.5, .7), (1, 0))), .05, -11), (golpe(r, 90, 38, .24), .05, -13)), 1.9), .5, -19, 2600), -12.5, v=.3, fin=.2)
# ---------------------------------------------------------------- 2. el bramido: por abajo, la boca casi cerrada. El piso lo repite
@ef('gr_bramido', 2)
def _(r, i):
    t = U(r, .95, 1.05); d = 1.75; G = (garganta(el('u'), .82, 0, 0, 5200), garganta(el('o'), .80, .12, 1, 5200), garganta(el('u'), .80, 0, -2, 4200)); f = [(0, 58 * t), (.2, 74 * t), (.8, 69 * t), (1.3, 58 * t), (1.75, 46 * t)]
    v = suena(r, d, f, G, [(0, 0), (.3, 1), (.9, 1), (1.5, 2)], [(0, 0), (.10, .8), (.3, 1), (1.0, .85), (1.5, .3), (1.75, 0)], ronca=.58, tercia=.1, aire=.35, temblor=.014, grano=[(0, .2), (.5, .55), (1.5, .8)]); n = len(v); T = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(curva(T, f)) / SR
    bajo = (np.sin(ph / 2) * .8 + np.sin(ph) * .5).astype(np.float32) * curva(T, [(0, 0), (.15, 1), (1.1, .8), (1.75, 0)]).astype(np.float32)
    return listo(sat(mez((chapa(norma(lp(hp(v, 90), 2300)), 420, .9), 0, 0), (bajo, 0, -9)), 2.2), -13, v=.3, fin=.25)
@ef('gr_tiembla', 4)
def _(r, i):  # lo chico que salta en el piso al compás: piedritas, un hueso, una moneda
    d = 1.15; f = U(r, 15, 19); L = []
    for k in range(int(d * f)):
        u = k / (d * f); a = np.sin(np.pi * min(1, u * 1.15)) ** .6
        for _ in range(2 + (r.random() < .5)):
            b = r.random(); x = modal(r, (U(r, 1100, 1900), U(r, 2300, 3900)), (.011, .006), toque=1.7) if b < .62 else modal(r, (U(r, 640, 980), U(r, 1500, 2100)), (.02, .011), toque=1.3) if b < .9 else modal(r, (U(r, 3900, 4700), U(r, 6100, 7300)), (.05, .03), toque=.3); L.append((x, max(0, k / f + U(r, -.012, .012)), 20 * np.log10(a + .05) + U(r, -9, 0) - (8 if b >= .9 else 0)))
    return listo(mez(*L), -21, v=.3, fin=.1)
# ---------------------------------------------------------------- 3. el clamor: hacia arriba, limpio, y el hierro que se enciende
@ef('gr_clamor', 2)
def _(r, i):
    t = U(r, .96, 1.05); d = 1.5; G = (garganta(el('o'), .90, .2, 1), garganta(el('e'), .90, .24, 2), garganta(el('a'), .88, .30, 2.6))
    v = suena(r, d, [(0, 128 * t), (.05, 150 * t), (.17, 146 * t), (.24, 158 * t), (.42, 214 * t), (.90, 222 * t), (1.08, 204 * t), (1.5, 140 * t)], G, [(0, 0), (.16, .1), (.27, .9), (.46, 1.9), (1.2, 2)], [(0, 0), (.03, .9), (.13, .85), (.175, .06), (.215, .1), (.27, .9), (.45, 1), (.95, .95), (1.14, .5), (1.45, .04), (1.5, 0)], ronca=[(0, .4), (.3, .06), (.9, .10), (1.4, .6)], aire=[(0, .8), (.5, .5), (1.4, 2.)], temblor=.012, vib=(5.2, .008), grano=[(0, .3), (.3, .10), (1.2, .4)])
    return listo(sala(sat(mez((pecho(norma(v), .45), 0, 0), (hierro(r, .62, .5) * .7, .30, -17), (aire(r, 1.1, 500, 5200, ((0, 0), (.3, .5), (.6, 1), (1, 0))), .1, -19)), 1.5), .9, -15, 3600), -12.5, v=.3, fin=.3)
@ef('gr_brasa', 2)
def _(r, i): return listo(mez((aire(r, .9, 1800, 7000, ((0, 0), (.08, 1), (.3, .35), (1, 0))), 0, 0), (granos(r, 26, .8, lambda q: fun(cae(hp(cruda(q, .012), 1900), .0016), .0003, .004), 1.6), .04, -1), (aire(r, .8, 160, 700, ((0, 0), (.2, 1), (1, 0))), 0, -3)), -23, v=.2, fin=.2)
# ---------------------------------------------------------------- 4. el canto del remero: dos remadas. Él, los cinco, el remo, y el que se queda un poco más
NOTA = ((146.8, 110.), (130.8, 98.))
def frase_(r, a, b, d, G, *, ve=.9, aire_=.5, ronca=.1, tarde=0., corre=1., tembl=.012): return suena(r, d, [(0, a * .90 * corre), (.09 + tarde, a * corre), (.44, a * .995 * corre), (.60, b * corre), (d, b * .965 * corre)], G, [(0, 0), (.3, .35), (.62, 1.), (d, 1.)], [(0, 0), (.07 + tarde, ve), (.36, ve * .9), (.62, ve * .52), (d - .22, ve * .28), (d, 0)], ronca=ronca, aire=aire_, temblor=tembl, vib=(4.6, .006))
for _k in (0, 1):
  @ef(f'gr_rema_el{_k + 1}', 1)
  def _(r, i, k=_k):
    a, b = NOTA[k]; v = frase_(r, a, b, 1.12, (garganta(el('a'), .90, .1, .5), garganta(el('o'), .90, 0, -1)), aire_=.9, ronca=.22, tembl=.016); return listo(sala(pecho(norma(v), .7), .6, -17, 2200), -15.5, v=.3, fin=.2)
CLAN = (('templario', .5, .90), ('monje', .5, .98), ('druida', 1., .92), ('nigromante', .5, .95), ('arcanista_h', .75, 1.0))
for _k in (0, 1):
  @ef(f'gr_rema_ellos{_k + 1}', 1)
  def _(r, i, k=_k):
    a, b = NOTA[k]; L = []
    for c, q, ta in CLAN:
        for u in range(2): g = garganta(otro(c), ta * U(r, .98, 1.03), 0, -2, 4200); L.append((norma(frase_(r, a * q, b * q, 1.34 + U(r, 0, .1), (g, g), aire_=.9, ronca=.08, tarde=U(r, 0, .05), corre=U(r, .992, 1.008), tembl=.02)), U(r, 0, .05), U(r, -4, 0) - (2 if q == 1. else 0)))
    return listo(sala(lp(mez(*L), 1900), 2.2, -7, 1500, .05), -18.5, v=.4, fin=.7)
@ef('gr_rema_palo', 3)
def _(r, i):  # el tolete que cruje, la pala que entra, el tirón, y lo que gotea al salir
    g = U(r, .92, 1.08); return listo(sala(mez((cruje(r, .46, 30, 64, (210 * g, 520 * g, 1180 * g), 9), .02, -1), (modal(r, (118 * g, 290 * g, 640 * g), (.05, .03, .015), toque=.8), .0, -2), (aire(r, .62, 240, 1500, ((0, 0), (.25, 1), (.7, .45), (1, 0))), .06, -6), (fun(cae(lp(cruda(r, .4), 420), .11), .02, .2), .05, -2), (granos(r, 13, .5, lambda q: fun(seno(U(q, 700, 1500), U(q, 1300, 2600), .03, -2), .001, .014), 1.1), .52, -13)), 1.1, -12, 1800, .03), -21, v=.3, fin=.35)
@ef('gr_rema_solo', 2)
def _(r, i):  # el chico: una octava más arriba, sin fuerza, y la última no llega a terminarla
    g = garganta(otro('cazadora'), 1.06, 0, -1.5, 6000); d = 1.9; a, b = (220., 174.6) if i % 2 == 0 else (196., 164.8)
    v = suena(r, d, [(0, a * .93), (.16, a), (.72, a * .992), (.98, b), (1.5, b * .985), (1.9, b * .95)], (g, g), [(0, 0), (d, 0)], [(0, 0), (.14, .8), (.7, .62), (1.0, .42), (1.45, .2), (1.9, 0)], ronca=.0, aire=[(0, 1.2), (1., 1.8), (1.9, 4.)], temblor=.012, vib=(5.4, .009)); return listo(sala(lp(norma(v), 3000), 2.4, -9, 2000, .05), -20.5, v=.4, fin=.8)
# ---------------------------------------------------------------- 5. la piel de yunque: los dientes apretados y el hierro que se enfría
@ef('gr_hierro', 2)
def _(r, i):
    t = U(r, .95, 1.05); d = .86; g = garganta(el('u'), .84, 0, -6, 2600); v = suena(r, d, [(0, 104 * t), (.14, 122 * t), (.6, 96 * t), (.86, 84 * t)], (g, g), [(0, 0), (d, 0)], [(0, 0), (.03, 1), (.4, .8), (.7, .2), (.86, 0)], ronca=.45, tercia=.2, aire=1.5, temblor=.025, grano=.7)
    return listo(sala(mez((pecho(norma(lp(v, 1300)), 1.2), 0, -2), (modal(r, (233, 611, 1207, 1994, 2930), (.55, .42, .26, .15, .08), toque=.35), .03, -7), (tension(r, 1.1, 12, (1460, 2210, 3370, 4900)), .25, -13), (aire(r, 1.2, 2600, 9000, ((0, 0), (.1, 1), (.35, .4), (1, 0))), .06, -15)), .8, -17, 4200), -14, v=.25, fin=.3)
@ef('gr_yunque', 3)
def _(r, i): g = U(r, .96, 1.05); return listo(sala(mez((modal(r, (418 * g, 1046 * g, 1871 * g, 2790 * g, 3985 * g, 5410 * g), (.50, .62, .44, .30, .18, .10), (.5, 1., .8, .6, .35, .2), toque=.9, br=12000), 0, 0), (modal(r, (1052 * g, 1862 * g), (.58, .4), toque=.1), .0, -6), (golpe(r, 190, 84, .12), 0, -7), (modal(r, (1046 * g, 2790 * g), (.2, .12), toque=.5), .135, -15)), 1.1, -17, 5200), -12.5, v=.2, fin=.3)
# ---------------------------------------------------------------- 6. el cuerno, y los que contestan
def cuerno(r, f, d, fz=1., quiebra=0., asp=.05):
    """Un cuerno de verdad: los labios que empiezan flojos y suben al tono, más brillo cuanto más fuerte se sopla, y el aire que se escapa."""
    n = n_(d); t = np.arange(n) / SR; am = curva(t, [(0, 0), (.09, .45), (.32, .8), (d * .55, 1.), (d * .80, .92), (d * .93, .3), (d, 0)]); fm = f * curva(t, [(0, .90), (.07, .965), (.20, 1.), (d * .78, 1.012), (d, .93)]) * (1 + .004 * np.sin(2 * np.pi * 4.7 * t) * np.clip(t / .6, 0, 1) + .006 * np.interp(t, np.linspace(0, d, 14), r.standard_normal(14)))
    if quiebra: fm = fm * np.interp(t, [0, d * .34, d * .36, d * .47, d * .49, d * .74, d * .77, d], [1, 1, 1 + .5 * quiebra, 1 + .5 * quiebra, 1, 1, 1 - .26 * quiebra, 1 - .3 * quiebra])
    ph = 2 * np.pi * np.cumsum(fm) / SR + .10 * np.cumsum(r.standard_normal(n)) / np.sqrt(SR); y = np.zeros(n); cen = (2.4 + 4.6 * am * fz)
    for k in range(1, 26):
        if k * f > 7000: break
        y += np.sin(k * ph + k * .7) * np.exp(-((k - 1) / cen) ** 1.25) * (1 + .7 * np.exp(-((k * f - 420) / 190) ** 2) + .5 * np.exp(-((k * f - 980) / 260) ** 2))
    y = norma((y * am).astype(np.float32)); w = bp(cruda(r, d), 500, 2600) * (am * (.6 + .4 * np.sin(ph)) * asp * 6).astype(np.float32); return (y + w).astype(np.float32)
@ef('gr_cuerno', 2)
def _(r, i): return listo(sala(sat(mez((cuerno(r, 92.5 * U(r, .985, 1.015), 1.62, 1.1), 0, 0), (aire(r, .22, 700, 3400, ((0, 0), (.4, 1), (1, 0))), 0, -14)), 1.25), 1.8, -12, 2400, .03), -13, v=.4, fin=.5)
for _k, (_f, _d, _q) in enumerate(((82.4, 1.9, 0), (98., 1.75, 0), (77.8, 2.0, 0), (87.3, 1.8, 0), (103.8, 1.7, 0), (138.6, 1.45, .55))):
    @ef(f'gr_lejos{_k + 1}', 1)
    def _(r, i, f=_f, d=_d, q=_q, k=_k): x = cuerno(r, f, d, .6 if k < 5 else .35, q, .03 if k < 5 else .12); return listo(corta(lp(sala(lp(hp(x, 90), 760 if k < 5 else 980), 2.8, -4, 1000, .09), 1300 if k < 5 else 1700), d + 1.5, 1.2), -22.5, v=.5, fin=.05)
# ---------------------------------------------------------------- 7. el alarido: la voz se quiebra, y lo que hay también
@ef('gr_alarido', 2)
def _(r, i):
    t = U(r, .96, 1.05); d = 1.5; G = (garganta(el('a'), .94, .34, 5), garganta(el('e'), .96, .5, 7)); cu = [(0, 168 * t), (.18, 292 * t), (.40, 330 * t), (.405, 560 * t), (.62, 598 * t), (.66, 372 * t), (.95, 330 * t), (1.5, 210 * t)]; am = [(0, 0), (.05, .7), (.3, 1), (.9, .85), (1.15, .4), (1.5, 0)]
    v = suena(r, d, cu, G, [(0, 0), (.35, .8), (.7, .6), (1.3, .1)], am, ronca=[(0, .2), (.38, .15), (.42, .55), (.6, .7), (1.5, .8)], tercia=[(0, 0), (.4, .0), (.45, .45), (.8, .2), (1.5, .3)], aire=[(0, .5), (.4, 1.6), (1.5, 3)], temblor=[(0, 0)][0][1] + .018, grano=[(0, .1), (.4, .45), (1., .5)])
    v2 = suena(r, .5, [(0, 282 * t), (.5, 262 * t)], G, [(0, .8), (.5, .6)], [(0, 0), (.04, .8), (.3, .6), (.5, 0)], ronca=.5, aire=2., temblor=.04)  # (las dos voces a la vez, un instante: eso es lo que se oye quebrarse)
    T = np.arange(n_(1.5)) / SR; zum = sum(np.sin(2 * np.pi * f * U(r, .98, 1.02) * T + U(r, 0, 6)) * k for f, k in ((1872, 1), (2634, .8), (3911, .6), (5236, .4))).astype(np.float32) * curva(T, [(0, 0), (.25, .1), (.42, 1), (.5, .2), (1.5, 0)]).astype(np.float32)
    return listo(sala(sat(mez((chapa(norma(v), 3000, .7), 0, 0), (norma(v2), .40, -6), (norma(zum), 0, -17)), 1.9), 1.1, -15, 4600), -12.5, v=.3, fin=.3)
@ef('gr_quiebra', 4)
def _(r, i): g = U(r, .86, 1.16); return listo(mez((fun(cae(hp(cruda(r, .09), 1700), .012), .0003, .03), 0, 0), (modal(r, (1630 * g, 2710 * g, 4130 * g, 6220 * g), (.05, .035, .022, .014), toque=1.4, br=12000), 0, -1), (granos(r, 24, .75, lambda q: modal(q, (U(q, 2100, 4600), U(q, 4700, 8600)), (.022, .012), toque=.8, br=12000), 1.5), .03, -4), (golpe(r, 210, 110, .07), 0, -12)), -17, v=.2, fin=.2)
# ---------------------------------------------------------------- 8. el canto del último invierno: bajito, un tono abajo y un silbido que sale del mismo pecho. Crece, y se corta
@ef('gr_invierno', 1)
def _(r, i):
    d = 2.85; f = 77.8; n = n_(d); T = np.arange(n) / SR; g = garganta(el('u'), .84, 0, -7, 3000); amp = [(0, 0), (.25, .30), (1.0, .38), (1.3, .42), (2.05, 1.), (2.60, .96), (2.70, .0), (d, 0)]
    v = suena(r, d, [(0, f * .97), (.3, f), (1.3, f), (2.0, f * 1.122), (2.7, f * 1.122)], (g, g), [(0, 0), (d, 0)], amp, ronca=.10, aire=.5, temblor=.008, grano=.12); H = [(0, 8), (.5, 8), (.56, 9), (1.0, 9), (1.06, 10), (1.5, 10), (1.58, 9), (1.95, 9), (2.05, 12), (2.45, 12), (2.52, 10), (2.7, 10)]; y = np.zeros(n); ph = 2 * np.pi * np.cumsum(curva(T, [(0, f * .97), (.3, f), (1.3, f), (2.0, f * 1.122), (2.7, f * 1.122)]) * curva(T, H)) / SR
    y = np.sin(ph + .5 * np.sin(2 * np.pi * 5.1 * T) * .25) * curva(T, [(0, 0), (.4, .25), (1.3, .5), (2.05, 1), (2.6, .9), (2.7, 0), (d, 0)]); vi = aire(r, d, 300, 1400, ((0, 0), (.4, .4), (.74, 1), (.93, .9), (.95, .0), (1, 0)))
    return listo(sala(mez((pecho(norma(v), .9), 0, 0), (y.astype(np.float32), 0, -11), (norma(vi), 0, -15)), 2.6, -9, 2000, .04), -16, v=.4, fin=.9)
@ef('gr_nieva', 1)
def _(r, i):
    d = 5.2; e = ((0, 0), (.25, .8), (.6, 1), (.8, .55), (1, 0)); return listo(mez((aire(r, d, 180, 620, e), 0, 0), (aire(r, d, 2200, 5200, e), 0, -17), (granos(r, 120, d * .9, lambda q: fun(cae(bp(cruda(q, .02), 2600, 6800), .004), .001, .006), 1.), .1, -25)), -25, v=.6, fin=1.)
@ef('gr_deshiela', 2)
def _(r, i): return listo(sala(mez((granos(r, 34, 1.9, lambda q: fun(seno(U(q, 620, 1500), U(q, 1200, 2900), U(q, .02, .045), -2), .0008, .014), 1.2), 0, 0), (aire(r, 2., 500, 2400, ((0, 0), (.2, 1), (1, 0))), 0, -15)), .9, -12, 3600), -23, v=.3, fin=.4)
# ---------------------------------------------------------------- lo que la voz mueve
@ef('gr_pasto', 3)
def _(r, i): return listo(pasto(r, U(r, .9, 1.1), U(r, .9, 1.1)), -21, v=.25, fin=.25)
@ef('gr_sabana', 3)
def _(r, i): return listo(mez((aire(r, 1.3, 240, 1500, ((0, 0), (.18, 1), (.45, .55), (1, 0))), 0, 0), (aire(r, 1.3, 1500, 6200, ((0, 0), (.24, 1), (.5, .4), (1, 0))), 0, -8), (granos(r, 70, 1.2, lambda q: fun(cae(bp(cruda(q, .016), 2400, 6600), .004), .0008, .005), 1.3), .2, -12)), -20, v=.3, fin=.35)
@ef('gr_polvo', 4)
def _(r, i): return listo(mez((aire(r, 1.5, 1400, 6400, ((0, 0), (.1, 1), (.4, .5), (1, 0))), 0, 0), (granos(r, 26, 1.1, lambda q: modal(q, (U(q, 900, 2200), U(q, 2400, 4200)), (.010, .006), toque=1.7), 1.5), .12, -5), (sordo(r, .3, 240, .07), 0, -6)), -23, v=.3, fin=.4)
@ef('gr_vela', 3)
def _(r, i): return listo(mez((fun(cae(bp(cruda(r, .2), 220, 1500), .035), .006, .08), 0, 0), (aire(r, .5, 2600, 7000, ((0, 0), (.1, 1), (1, 0))), .06, -16)), -25, v=.15, fin=.12)
if __name__ == '__main__':
    so = sys.argv[1].split(',') if len(sys.argv) > 1 else list(R); import pickle; GU = '/tmp/w/acto3d/berserker_b/voz/hecho.pkl'; ya = pickle.load(open(GU, 'rb')) if os.path.exists(GU) else {}
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'gritos', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray()
    for id in so: ya[id] = fabrica.hornea(id)[2]; print(f'{id:16s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in ya[id]), flush=True)
    pickle.dump(ya, open(GU, 'wb'))
    for id in R:
        L = []
        for q in ya.get(id, []): L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L
    open(AQ + 'acto1/sonido/gritos.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/gritos_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB')
