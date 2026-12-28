"""La Madre del Pozo, jefa de la Guarida. Creció adentro del pozo del pueblo y cuando salió se trajo el brocal puesto, como un cangrejo ermitaño: la viga torcida, la roldana, la soga y el balde le siguen colgando. Adentro ya no hay agua: hay ceniza tibia, y las crías se asoman.
Es la misma araña de pozo a otra escala (esqueleto, ojos y marchas de `aranas.py`), con patas como troncos y ropa de vieja: el pañolón de seda atado debajo de la viga, con las monedas de los deseos cosidas en la frente, y los palpos que son dos manos de anciana que nunca se quedan quietas.
    $PY arana_reina.py ver | cerca | clips <nombres|todos> [lado] [alto] | exportar | comprobar      ('misma' no la vuelve a esculpir)
Todo en el grupo 0: hay una sola Madre. El brocal ya viene rajado en tres pedazos (trozo_1 las dos terceras partes, trozo_2 el gajo de su izquierda, trozo_3 la tapa de adelante): al morir se parte y rueda.
"""
import sys, math, pickle, os, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar, arana_cueva as ac
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
from aranas import PI2, S, o, PATAS, cara, esp
ID = 'arana_reina'; ALTO = 2.10; KM = 3.2

M = ar.Medidas(KM, cadera={1: (.34, .80, .42), 2: (.43, .78, .18), 3: (.44, .78, -.08), 4: (.37, .80, -.30)}, pie={1: (1.02, 0, 1.72), 2: (2.02, 0, .80), 3: (2.00, 0, -.64), 4: (1.30, 0, -1.92)}, tramos=(.98, .68, .72, .32), factor={1: .92, 2: 1.0, 3: 1.0, 4: 1.08},
    cana={1: -70, 2: -72, 3: -73, 4: -70}, dedo={1: -48, 2: -50, 3: -50, 4: -48}, pelvis=(0, .86, -.16), pecho=(0, .85, -.06), cabeza=(0, .84, .50), panza=((0, .90, -.24), (0, .92, -.74)), quelicero=(.13, .74, .94), colmillo=(.155, .44, 1.13), palpo=((.25, .68, .84), (.45, .66, 1.08), (.285, .60, 1.37)))
C = {k: hexa(v) for k, v in dict(corteza='#4a4036', corteza2='#655747', carbon='#2b2521', negra='#120f0e', ceniza='#968c78', hueso='#c6b998', musgo='#3a4322', musgo2='#5b6638', piedra='#8d8575', piedra2='#aaa08a', piedra3='#6c675b', mortero='#241f1b', seda='#a69e88', seda2='#7a725f', mugre='#544a3b', piel='#b39c80', piel2='#8a6d58', roja='#7d4a3d', una='#2a1d16', vino='#4a2420', colmillo='#170e0b', ojo='#e4e39a', ciego='#aab3a2',
    madera='#51443a', madera2='#74675a', hierro='#4a4440', oxido='#7a4a2c', soga='#a08a5e', oro='#d9a94a', cinta='#742620', brasa='#ff8a30', brasa2='#ffc060', ceniza2='#4a4039', panza='#5a5544', bilis='#4c5228').items()}

# ------------------------------------------------------------------ el pecho, la cabeza y la panza
def pecho(b):
    b.huevo((0, .85, .16), (.54, .23, .54), k=.06, n='caparazon'); b.huevo((0, .98, .02), (.36, .16, .34), k=.10, n='joroba'); b.huevo((0, .885, .72), (.365, .245, .36), k=.10, n='cefalo'); b.huevo((0, 1.000, .92), (.290, .075, .110), k=.07, n='ceja')
    b.huevo((.200, .810, .97), (.125, .110, .130), k=.06, par=True, n='carrillo'); b.huevo((0, .66, .22), (.28, .13, .46), k=.06, n='esternon'); b.huevo((0, .64, .80), (.17, .11, .18), k=.06, n='labio')
    for z, zz in ((.34, .62), (.22, .32), (.10, .02), (.02, -.24)): b.tubo([(.02, 1.09, z), (.27, 1.03, mez(z, zz, .5)), (.52, .87, zz)], (0, 0), op='surco', am=.036, k=.045, par=True, n='surco')
    for i in (1, 2, 3, 4): h = v3(M.cadera[i]); b.hueso(h * [.42, 1, .92] + v3(0, -.03, .01), h + v3(.05, .03, 0), .145, .152, k=.05, par=True, n='coxa')
    b.hueso((0, .85, -.14), (0, .90, -.36), .16, .24, k=.08, n='pedicelo')
    for x, y in ((.06, 1.040), (.20, 1.015)): b.tubo([(x, y, 1.010), (x * 1.5, y - .045, 1.035), (x * 1.8, y - .13, 1.02)], (0, 0), op='surco', am=.015, k=.020, par=True, n='arruga')
def pinta_pecho(V, N, hon):
    n1, n2 = ru(V, 5.0, 3, 1), ru(V, 15, 2, 4); X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; arr = sua(-.1, .75, N[:, 1]); c = tono(len(V), C['carbon']); c = capa(c, C['corteza'], .80 * arr * (.75 + .6 * n1)); c = capa(c, C['ceniza'], .60 * arr * np.clip(hon * 1.4, 0, 1)); c = capa(c, C['negra'], .85 * np.clip(-hon * 1.5, 0, 1)); c = capa(c, C['musgo'], .85 * arr * sua(.05, .35, n1 + .3 * n2) * sua(.62, .40, z)); c = capa(c, C['musgo2'], .5 * arr * sua(.25, .5, n1 + .4 * n2) * sua(.62, .40, z))
    fa = sua(.84, .98, z) * sua(.68, .80, y); c = capa(c, C['negra'], .55 * fa); c = capa(c, C['roja'] * .55, .50 * fa * sua(-.1, .4, n2)); c = capa(c, C['negra'], .7 * sua(.0, -.6, N[:, 1])); return np.clip(c * (1 + .12 * n1 + .10 * n2)[:, None], 0, 1), np.stack([np.clip(.58 + .12 * n1 - .20 * fa, .2, .9), 0 * y, .05 + 0 * y, 0 * y], 1)
PZ = ac.Panza((0, .86, -.68), (0, .10, -1), (.57, .44, .68))
VUELTAS = [((.10, .06, 1), -.62, .11, .020, .10), ((-.25, .10, 1), .50, .12, .022, .12), ((.55, .25, 1), -.10, .10, .024, .10), ((-.62, .30, 1), .10, .11, .026, .12), ((.15, -.5, 1), .22, .09, .022, .10), ((-.30, .85, .75), .05, .08, .024, .08), ((.85, .30, .35), .30, .08, .024, .08), ((-.80, -.2, .5), .34, .08, .024, .10)]
def panza(b):
    b.huevo(PZ.c, PZ.semi, PZ.R, k=.05, n='panza'); b.huevo((0, .70, -.80), (.44, .28, .50), k=.12, n='panza'); b.hueso((0, .86, -.16), (0, .90, -.42), .16, .28, k=.10, n='panza')
    for x, y in ((0, .10), (.10, -.03), (-.10, -.03)): b.hueso((x, .64 + y, -1.26), (x * 1.3, .60 + y, -1.44), .062, .034, k=.04, n='hilera')
def malla_panza(E):
    dado = {}
    def corre(V, N): q = PZ.q(V); h, cual, ca = al.fajas(q, VUELTAS); dado['c'], dado['ca'] = cual * 0 - 1, ca; return .016 * ru(V, 5, 3, 5) - .030 * sua(.16, .0, np.abs(np.sin(q[:, 2] * 7 + 1.2 * q[:, 1]))) * sua(1.0, .7, np.abs(q[:, 2]))
    b = Barro(); panza(b); V, N, T = al.bulto(b, .0130, corre); q = PZ.q(V); cual, ca = dado['c'], dado['ca']; hon = cb.hondura(V, N, T); n1, n2 = ru(V, 3.6, 3, 1), ru(V, 11, 2, 4); arr = sua(-.35, .75, N[:, 1]); d = np.random.default_rng(4); to = np.r_[d.uniform(.70, 1.05, len(VUELTAS)), 1.0][cual]; en = (cual >= 0) * sua(.0, .35, ca) * sua(1.0, .88, q[:, 2])
    ver = np.clip(sua(.35, -.75, q[:, 1]) * .8 + .35 * n1 + .25, 0, 1); c = capa(tono(len(V), C['carbon']), C['bilis'], .85 * ver); c = capa(c, hexa('#75853a'), .55 * ver * sua(-.1, .5, n1 + .2)); c = capa(c, C['negra'], .6 * sua(.06, .015, np.abs(ru(V, 4.2, 3, 31))))
    se = capa(tono(len(V), C['seda2']) * to[:, None], C['mugre'], .7 * sua(.0, .45, n2 + .5 * n1)); se = capa(se, C['seda'], .55 * arr * sua(-.2, .4, n1)); se = capa(se, C['mugre'] * .7, .7 * sua(.55, .05, ca)); c = capa(c, se, en); c = capa(c, C['negra'], .65 * np.clip(-hon * 1.4, 0, 1)); c = capa(c, C['negra'], .8 * sua(-1.24, -1.36, V[:, 2])); mat = np.stack([.70 + .10 * n2, 0 * n1, .30 + .25 * en, 0 * n1], 1); return V, N, T, np.clip(c * (1 + .10 * n2)[:, None], 0, 1), mat
def quelicero(b): b.hueso((.13, .78, .92), (.165, .60, 1.10), .150, .138, k=.05, n='quel'); b.hueso((.165, .60, 1.10), (.162, .45, 1.13), .132, .090, k=.05, n='quel'); b.tubo([(.20, .80, 1.05), (.24, .64, 1.22), (.21, .49, 1.23)], (0, 0), op='surco', am=-.018, k=.04, n='quel'); b.tubo([(.09, .75, 1.10), (.12, .60, 1.23), (.13, .48, 1.22)], (0, 0), op='surco', am=.018, k=.026, n='quel')

# ------------------------------------------------------------------ el brocal: tres hiladas y la tapa, rajado y cosido con seda
BR = v3(0, 1.04, -.50); RB = rz(gr(-5)) @ rx(gr(4)); HIL = .165; TAPA = 3 * HIL + .100      # (de qué cuelga, cuánto está ladeado, alto de cada hilada y del borde)
def bro(P): return BR + np.asarray(P, float) @ RB.T
def ronda(a, r, y): a = np.asarray(a, float); return bro(np.stack(np.broadcast_arrays(r * np.sin(a), y, r * np.cos(a)), -1))
RAJA = (30, 150)      # el gajo que se suelta (grados: 0 adelante, 90 a su izquierda)
def sillar(a0, a1, r0, r1, y0, y1, canto, d, lejos, sale=0.0, vira=0.0):
    m, h = gr((a0 + a1) / 2), gr((a1 - a0) / 2); rm = (r0 + r1) / 2 + sale; se = (h * r1 * .985, (y1 - y0) / 2, (r1 - r0) / 2)
    def mapa(P): u = P[:, 0] / (h * r1); r = rm + P[:, 2]; x = r * math.tan(h) * u * (1 - .0 * u) if h < .5 else r * np.sin(h * u) / math.cos(h) ** .5; q = np.stack([x * math.cos(vira) + 0 * r, P[:, 1] + (y0 + y1) / 2 + x * math.sin(vira), np.where(True, r * (1 if h < .5 else 1) - x * x * .0, r)], 1); w = np.stack([q[:, 0] * math.cos(m) + q[:, 2] * math.sin(m), q[:, 1], -q[:, 0] * math.sin(m) + q[:, 2] * math.cos(m)], 1); return bro(w)
    return al.bloque(se, mapa, canto, lejos, d, .006)
def pinta_piedra(V, N, Cq, d, moj=0.0, base=None):
    """Caliza vieja: cada piedra de su tono, el lomo claro, el musgo arriba y en lo húmedo, los chorretes."""
    n1, n2 = ru(V, 4.0, 2, 7), ru(V, 13, 2, 9); c = tono(len(V), C['piedra'] if base is None else base) * d.uniform(.78, 1.16); c = capa(c, C['piedra3'], d.uniform(0, .5)); arr = sua(.2, .9, N[:, 1]); c = capa(c, C['piedra2'], .65 * arr); mu = sua(.02, .30, n1 + .35 * n2 + .25 * arr + moj); c = capa(c, C['musgo'], .85 * mu); c = capa(c, C['musgo2'], .55 * mu * arr); return np.clip(c * (1 + .22 * n2)[:, None], 0, 1)
def brocal(E):
    L = []; d = np.random.default_rng(12); pe = {t: [[], [], [], [], []] for t in ('trozo_1', 'trozo_2', 'trozo_3')}; ax = {}
    def mete(t, V, N, T, T2, c): q = pe[t]; k = sum(len(v) for v in q[0]); [a.append(x) for a, x in zip(q, (V, N, T + k, T2 + k, c))]
    a, b = RAJA
    for j, co in enumerate(((1.0, 1.0, 1.0), (.55, 1.05, .9, .5), (1.05, .95, 1.0))):
        for t, x0, x1, pa in (('trozo_2', a, b, co), ('trozo_1', b, a + 360, [(1.0, 1.0, 1.0, 1.0, 1.0, 1.0), (.6, 1, 1, 1, 1, .9, .5), (1.1, .9, 1, 1, .95, 1.05)][j])):
            pa = np.array(pa) * d.uniform(.88, 1.12, len(pa)); s = x0 + np.r_[0, np.cumsum(pa)] / pa.sum() * (x1 - x0)
            for u0, u1 in zip(s[:-1], s[1:]):
                V, N, T, T2, cq = sillar(u0 + .7, u1 - .7, .475, .655 + d.uniform(-.008, .010), j * HIL + .004, (j + 1) * HIL - .004, .022, d, 'z' if j < 2 else 'z', d.uniform(-.010, .012), d.uniform(-.03, .03)); c = pinta_piedra(V, N, cq, d, .08 - .13 * j)
                if t == 'trozo_1' and j == 1 and abs(u0 % 360 - 330) < 38: c = capa(c, C['piedra2'], .5)
                mete(t, V, N, T, T2, c)
    for t, x0, x1, y in (('trozo_3', -29, 29, 0), ('trozo_2', 31, 89, 0), ('trozo_2', 91, 149, .012), ('trozo_1', 151, 196, 0), ('trozo_1', 238, 283, .006), ('trozo_1', 285, 330, -.006)):      # la tapa gastada (a la de atrás le falta una piedra)
        V, N, T, T2, cq = sillar(x0, x1, .445, .705 + d.uniform(-.012, .012), 3 * HIL + .004 + y, TAPA + y, .030, d, '+yz', 0, d.uniform(-.03, .03)); mete(t, V, N, T, T2, pinta_piedra(V, N, cq, d, -.24, C['piedra2'] * .98))
    for t, q in pe.items(): V, N, T, T2, c = (np.concatenate(x) for x in q); L.append(cb.Trozo(V, N, T, c, (.88, 0, 0, 0), *cb.pegado(len(V), E[t]), 0, 0, T2=T2, nombre='piedra'))
    for t, x0, x1 in (('trozo_2', a, b), ('trozo_1', b, a + 360)):      # el mortero: lo negro de las juntas
        an = np.radians(np.linspace(x0, x1, int((x1 - x0) / 20) + 1)); m = len(an)
        for r, s, y1 in ((.630, 1, 3 * HIL + .02), (.500, -1, 3 * HIL + .02)): V = np.concatenate([ronda(an, r, -.03), ronda(an, r, y1)]); T = np.array([q for i in range(m - 1) for q in ((i, i + 1, m + i + 1), (i, m + i + 1, m + i))], np.int32); T = T if s > 0 else T[:, ::-1]; T2 = np.array([q for i in range(0, m - 1, 2) for q in ((i, min(i + 2, m - 1), m + min(i + 2, m - 1)), (i, m + min(i + 2, m - 1), m + i))], np.int32); T2 = T2 if s > 0 else T2[:, ::-1]; N = np.concatenate([uni(ronda(an, 1, 0) - ronda(an, 0, 0))] * 2) * s; L.append(cb.Trozo(V, N, T, C['mortero'], (.95, 0, 0, 0), *cb.pegado(len(V), E[t]), 0, 0, T2=T2, nombre='mortero'))
    # el musgo que cuelga de la tapa y de las juntas
    P, D, la, an_, hu = [], [], [], [], []
    for k in range(74):
        a_ = d.uniform(0, 360); j = d.choice([3, 3, 3, 1, 2]); t = 'trozo_2' if a < a_ < b else 'trozo_3' if (j == 3 and (a_ < 29 or a_ > 331)) else 'trozo_1'
        if j == 3 and 196 < a_ < 238: continue
        q = gr(a_); y = TAPA - .008 if j == 3 else j * HIL; r = .700 if j == 3 else .662; P.append(ronda(q, r, y)); e = uni(ronda(q, 1, 0) - ronda(q, 0, 0)); D.append(uni(e * .45 + v3(0, -1, 0) + v3(*d.normal(0, .2, 3)))); la.append(d.uniform(.06, .15)); an_.append(d.uniform(.035, .060)); hu.append(E[t])
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), np.array(an_), None, 2); L.append(cb.Trozo(V, uni(N + np.repeat(uni(np.array(P) - BR - v3(0, .3, 0)), 5, 0)), T, capa(tono(len(V), C['musgo'] * .9), C['musgo2'], pu), (.9, 0, .25, 0), np.array(hu)[cu][:, None] * [1, 0, 0, 0], np.tile([1.0, 0, 0, 0], (len(V), 1)), 0, 0, T2=T2, nombre='musgo'))
    # la seda que cose las dos rajas
    for a_, t in ((a, 'trozo_1'), (b, 'trozo_1')):
        for j in range(5): y = .05 + j * .108; g = 13 + 5 * ((j * 7) % 3); Q = ronda(np.radians(np.linspace(a_ - g, a_ + g, 5)), .672, np.array([y, y + .02, y + .035, y + .045, y + .05]) + (.03 if j % 2 else -.02) * np.linspace(-1, 1, 5)); V, N, T, u, an = cb.cordon(Q, .0125, 3); p = cb.Trozo(V, N, T, C['seda'] * d.uniform(.8, 1.05), (.6, 0, .5, 0), *cb.pegado(len(V), E[t]), 0, 0, nombre='puntada'); p.T2 = cb.colapsa(V, N, T, 8); L.append(p)
    return L
def ceniza(E):
    """La ceniza tibia: todo brasa por debajo y encima los terrones oscuros, así las grietas brillan con cualquier detalle."""
    L = []; y = .40; d = np.random.default_rng(6); an = np.arange(14) * PI2 / 14; V = np.concatenate([[bro((0, y, 0))], ronda(an, .27, y), ronda(an, .505, y - .02)]); T = np.array([(0, 1 + i, 1 + (i + 1) % 14) for i in range(14)] + [q for i in range(14) for q in ((1 + i, 15 + i, 15 + (i + 1) % 14), (1 + i, 15 + (i + 1) % 14, 1 + (i + 1) % 14))], np.int32); c = capa(tono(29, C['brasa']), C['brasa2'], np.r_[1, np.full(14, .5), np.zeros(14)]); L.append(cb.Trozo(V, tono(29, RB @ UP), T, c, al.brillo(np.r_[.95, np.full(14, .80), np.full(14, .55)], .8), *cb.pegado(29, E['ceniza']), 0, 0, nombre='brasa'))
    P = []
    for _ in range(4000):
        a, r = d.uniform(0, PI2), .47 * math.sqrt(d.uniform()); q = v3(r * math.sin(a), 0, r * math.cos(a)); s = d.uniform(.055, .095)
        if all(np.linalg.norm(q - p) > (s + z) * .93 for p, z in P): P.append((q, s))
        if len(P) >= 32: break
    V, N, T, c = [], [], [], []
    for q, s in P: n = 6; g = d.uniform(0, 6); k = len(V); f = lambda r, h: [bro(q + v3(r * math.sin(g + i * PI2 / n) * d.uniform(.85, 1.12), y + h, r * math.cos(g + i * PI2 / n) * d.uniform(.85, 1.12))) for i in range(n)]; V += f(s, .006) + f(s * .62, .040 + .018 * d.uniform()) ; N += [uni(RB @ (UP * .5 + v3(math.sin(g + i * PI2 / n), 0, math.cos(g + i * PI2 / n)))) for i in range(n)] + [RB @ UP] * n; T += [t for i in range(n) for t in ((k + i, k + (i + 1) % n, k + n + (i + 1) % n), (k + i, k + n + (i + 1) % n, k + n + i))] + [(k + n, k + n + i, k + n + i + 1) for i in range(1, n - 1)]; c += [C['ceniza2'] * .55 + C['brasa'] * .16] * n + [C['ceniza2'] * d.uniform(.8, 1.5)] * n
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); m = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T].mean(1)).sum(1) < 0; T[m] = T[m][:, ::-1]; em = np.tile([.10] * 6 + [0] * 6, len(P)); T2 = np.array([(j * 12 + i, j * 12 + (i + 1) % 6, j * 12 + 6 + j % 6) for j in range(len(P)) for i in range(6)], np.int32); m = (np.cross(V[T2[:, 1]] - V[T2[:, 0]], V[T2[:, 2]] - V[T2[:, 0]]) * (V[T2].mean(1) - np.repeat(np.array([bro(q + v3(0, y - .05, 0)) for q, _ in P]), 6, 0))).sum(1) < 0; T2[m] = T2[m][:, ::-1]; L.append(cb.Trozo(V, N, T, np.array(c), al.brillo(em, .95), *cb.pegado(len(V), E['ceniza']), 0, 0, T2=T2, nombre='terron')); return L

# ------------------------------------------------------------------ la viga, la roldana, la soga, el balde y las cintas
PO = dict(l0=(.50, .40, .30), l1=(.47, 1.12, .34), r0=(-.50, .40, .28), r1=(-.57, .97, .34), v0=(-.76, .95, .355), vm=(.12, 1.150, .330), v1=(1.10, 1.200, .33), ro=(.90, 1.045, .335))
def viga(E):
    L = []; d = np.random.default_rng(3); g = lambda k: bro(PO[k]); h = E['arco']
    def palo(a, b, an, alt, giro=0.0, canto=.016, nombre='madera', tinte=1.0):
        V, N, T, T2, cq = al.madero(a, b, an, alt, canto, giro, lejos='xy', dado=d, tosco=.004); n1 = ru(V, 9, 2, 5); c = capa(tono(len(V), C['madera']), C['madera2'], sua(-.1, .9, N[:, 1])) * tinte; c = capa(c, C['negra'], .45 * sua(.1, .5, n1)); c = capa(c, C['musgo'], .5 * sua(.2, .5, ru(V, 5, 2, 8)) * sua(.2, .9, N[:, 1])); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.85, 0, 0, 0), *cb.pegado(len(V), h), 0, 0, T2=T2, nombre=nombre))
    palo(g('l0'), g('l1'), .095, .090); palo(g('r0'), g('r1'), .095, .090, .15); palo(g('v0'), bro((.22, 1.172, .327)), .105, .110, .10); palo(bro((.02, 1.190, .325)), g('v1'), .110, .105, -.05, tinte=1.12); palo(bro((.49, .86, .315)), bro((.76, 1.15, .325)), .055, .055, tinte=.9)      # (el puntal del voladizo)
    for q, e in ((bro((.475, 1.10, .34)), 1), (bro((-.565, .97, .34)), -1), (bro((.12, 1.17, .33)), 0)):      # las ataduras de soga
        for j in range(3): c0 = q + RB @ (v3(0, .055 * (j - 1), 0) if e else v3(.055 * (j - 1), 0, 0)); V, N, T = cb.anillo(c0, RB @ (UP if e else v3(1, .12, 0)), .082, .082, .034, .016, 8, (0, 0, 1)); p = cb.Trozo(V, N, T, C['soga'] * d.uniform(.75, 1.0), (.8, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='atadura'); p.T2 = cb.colapsa(V, N, T, 14) if j == 1 else p.T[:0]; L.append(p)
    # la roldana, colgada de su horquilla
    ro = g('ro'); ej = RB @ uni(v3(.10, .05, 1)); V, N, T = cb.anillo(ro, ej, .125, .125, .062, .020, 14); c = capa(tono(len(V), C['hierro']), C['oxido'], sua(-.2, .4, ru(V, 14, 2, 3))); p = cb.Trozo(V, N, T, c, (.5, .6, 0, 0), *cb.pegado(len(V), E['roldana']), 0, 0, nombre='roldana'); p.T2 = cb.colapsa(V, N, T, 34); L.append(p)
    F = cb.eje(ej); an = np.arange(8) * PI2 / 8
    for s in (1, -1): V = np.concatenate([[ro + ej * .016 * s], [ro + ej * .020 * s + (F[0] * math.cos(a) + F[1] * math.sin(a)) * .108 for a in an]]); T = np.array([(0, 1 + i, 1 + (i + 1) % 8) for i in range(8)], np.int32); T = T if s > 0 else T[:, ::-1]; c = np.array([C['hierro'] * .8] + [C['oxido'] * (1.0 if i % 2 else .35) for i in range(8)]); L.append(cb.Trozo(V, tono(9, ej * s), T, c, (.6, .4, 0, 0), *cb.pegado(9, E['roldana']), 0, 0, nombre='roldana'))
    for s in (1, -1): V, N, T, T2, cq = al.madero(ro + ej * .046 * s, bro(v3(PO['ro']) + v3(-.02, .16, 0)) + ej * .040 * s, .030, .012, .004, lejos='xy'); L.append(cb.Trozo(V, N, T, C['hierro'], (.5, .7, 0, 0), *cb.pegado(len(V), h), 0, 0, T2=T2, nombre='horquilla'))
    # la soga: de la roldana al fondo del pozo (tirante) y, del otro lado, la que cuelga con el balde
    e = RB @ v3(1, 0, 0); a0 = ro + RB @ v3(-.095, .085, 0); Q = [a0, mez(a0, bro((.20, .42, .10)), .55) + v3(0, -.05, 0), bro((.20, .42, .10))]; V, N, T, u, an = cb.cordon(Q, .0165, 4, 5); p = cb.Trozo(V, N, T, C['soga'], (.85, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='soga'); p.T2 = cb.colapsa(V, N, T, 12); L.append(p)
    Q = np.array([ro + RB @ v3(.127 * math.cos(t), .127 * math.sin(t), 0) for t in np.linspace(2.4, 0, 5)]); V, N, T, u, an = cb.cordon(Q, .0165, 4); p = cb.Trozo(V, N, T, C['soga'], (.85, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='soga'); p.T2 = cb.colapsa(V, N, T, 10); L.append(p)
    S0 = [E.pos(f'cuelga_soga_{i}') for i in (1, 2, 3)]; Q = np.array([S0[0] + v3(0, .02, 0), mez(S0[0], S0[1], .5), S0[1], mez(S0[1], S0[2], .5), S0[2]]); V, N, T, u, an = cb.cordon(Q, .0170, 4); w = np.repeat(np.array([[1, 0, 0, 0], [1, 0, 0, 0], [.5, .5, 0, 0], [0, 1, 0, 0], [0, .5, .5, 0]], float), 4, 0); p = cb.Trozo(V, N, T, C['soga'], (.85, 0, .1, 0), np.tile([E[f'cuelga_soga_{i}'] for i in (1, 2, 3)] + [0], (len(V), 1)), w, 0, 0, nombre='soga'); p.T2 = cb.colapsa(V, N, T, 16); L.append(p)
    # el balde
    b0 = S0[2]; hb = E['cuelga_soga_3']; ba = lambda y, r, n=10: [b0 + v3(r * math.sin(a), y, r * math.cos(a)) for a in np.arange(n) * PI2 / n]; V, N, T, T2, ix, an = al.manga([b0 + v3(0, y, 0) for y in (-.100, -.16, -.28, -.365)], [.128, .124, .108, .100], 10, (1, 0, 0), [0, 3], 2); c = tono(len(V), C['madera']) * np.where(np.tile(np.arange(10), 4) % 2, 1.12, .82)[:, None]; c = capa(c, C['musgo'], .6 * sua(.0, .4, ru(V, 9, 2, 3)) * sua(-.2, -.36, V[:, 1] - b0[1])); L.append(cb.Trozo(V, N, T, c, (.8, 0, 0, 0), *cb.pegado(len(V), hb), 0, 0, T2=T2, nombre='balde'))
    V = np.array([b0 + v3(0, -.150, 0)] + ba(-.150, .122)); T = np.array([(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], np.int32); L.append(cb.Trozo(V, tono(11, UP), T, capa(tono(11, C['negra']), C['ceniza2'], np.r_[1, np.zeros(10)]), (.9, 0, 0, 0), *cb.pegado(11, hb), 0, 0, nombre='balde'))
    V = np.array([b0 + v3(0, -.365, 0)] + ba(-.365, .100)); L.append(cb.Trozo(V, tono(11, -UP), T[:, ::-1].copy(), C['madera'] * .4, (.9, 0, 0, 0), *cb.pegado(11, hb), 0, 0, nombre='balde'))
    for y, r in ((-.135, .129), (-.315, .107)): V, N, T = cb.anillo(b0 + v3(0, y, 0), UP, r, r, .036, .010, 10, (0, 0, 1)); p = cb.Trozo(V, N, T, capa(tono(len(V), C['hierro']), C['oxido'], sua(-.2, .4, ru(V, 14, 2, 3))), (.5, .6, 0, 0), *cb.pegado(len(V), hb), 0, 0, nombre='aro'); p.T2 = cb.colapsa(V, N, T, 24); L.append(p)
    Q = [b0 + v3(.128 * math.cos(t), -.115 + .118 * math.sin(t), 0) for t in np.linspace(0, math.pi, 7)]; V, N, T, u, an = cb.cordon(Q, .0115, 3); p = cb.Trozo(V, N, T, C['hierro'], (.5, .6, 0, 0), *cb.pegado(len(V), hb), 0, 0, nombre='asa'); p.T2 = cb.colapsa(V, N, T, 14); L.append(p)
    # las cintas que ataba la gente para pedir algo
    for n, k in (('a', 0), ('b', 1)):
        a = E.pos(f'tela_{n}_1'); b = E.pos(f'tela_{n}_2'); la = np.linalg.norm(b - a) * 2; f = uni(b - a); e = uni(np.cross(f, (0, 0, 1) if k else (.4, 0, 1))); red = [[a + f * la * w + e * .070 * (i / 2 - .5) * (1 + .25 * w) + np.cross(e, f) * .022 * math.sin(4 * w + i) + f * (.05 if (w > .95 and i == 1) else 0) * -1 for i in range(3)] for w in np.linspace(-.04, 1, 6)]; V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 5], [0, 2]); w2 = sua(.35, .70, uv[:, 1]); c = capa(tono(len(V), C['cinta']), C['mugre'], .6 * sua(.4, 1, uv[:, 1] + .4 * ru(V, 9, 2, 3))) * (1 if k else 1.15); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.85, 0, .3, 0), np.tile([E[f'tela_{n}_1'], E[f'tela_{n}_2'], 0, 0], (len(V), 1)), np.stack([1 - w2, w2, 0 * w2, 0 * w2], 1), 0, 0, 1, T2=T2, nombre='cinta'))
    return L

# ------------------------------------------------------------------ las crías que se asoman
CRIAS = [(18, 1.0, 0), (112, .9, 1), (217, 1.15, 2), (308, .95, 3)]
def crias(E):
    L = []
    for i, (a, k, _) in enumerate(CRIAS):
        q = gr(a); e = uni(ronda(q, 1, 0) - ronda(q, 0, 0)); u = RB @ UP; t = np.cross(u, e); y0 = TAPA - (.10 if i == 2 else 0); c0 = ronda(q, .47, y0); P = lambda r, h, s: c0 + (e * r + u * h + t * s) * k; h = E[f'cria_{i + 1}']; F = np.stack([t, u, e]); V0, N0, T0 = cb.esfera(5, 7)
        for ce, se in ((P(-.045, .020, 0), (.075, .070, .085)), (P(.035, .045, 0), (.052, .046, .060))): V = ce + V0 * se * k @ F; N = uni(V0 / np.array(se)) @ F; L.append(cb.Trozo(V, N, T0, capa(tono(len(V), C['carbon']), C['corteza2'], .8 * sua(.2, 1, V0[:, 1])), (.6, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='cria')); L[-1].T2 = cb.colapsa(V, N, T0, 18)
        for s in (1, -1):
            for j, (sa, la) in enumerate(((.10, 1.0), (.055, 1.15), (.145, .85))): Q = [P(.02 - .03 * j, .04, s * .035), P(.06 - .02 * j, .125 - .012 * j, s * sa * .7), P(.13 * la, .055, s * sa), P(.20 * la, -.030 - .03 * (j == 1), s * sa * 1.12)]; V, N, T, uu, an = cb.cordon(Q, (.0165, .015, .0125, .009), 3); p = cb.Trozo(V, N, T, capa(tono(len(V), C['corteza2']), C['hueso'], sua(.28, .33, uu) * sua(.42, .36, uu)), (.6, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='cria'); p.T2 = cb.colapsa(V, N, T, 10); L.append(p)
            L += ar.ojo(E, P(.082, .062, s * .024), .0170 * k, F[2] + F[0] * .4 * s + F[1] * .4, '#e4e39a', .24, f'cria_{i + 1}', lejos=1.3, filas=3, gajos=5, chico=(2, 4))
    return L

# ------------------------------------------------------------------ la seda: el cuello que ata el brocal, el pañolón con las monedas y los jirones
def seda_col(V, uv_, d=0.0): n1, n2 = ru(V, 7, 2, 2), ru(V, 21, 2, 5); return np.clip(capa(tono(len(V), C['seda']), C['seda2'], sua(-.1, .5, n1 + d)) * (1 + .22 * n2)[:, None], 0, 1)
def cuello(E):
    L = []; d = np.random.default_rng(9); n = 25; red = []
    for j, (r, y) in enumerate(((.672, .155), (.690, .040), (.655, -.10), (.575, -.255))): red.append([ronda(gr(i * 360 / (n - 1)), r + .018 * math.sin(i * 2.6 + j), y + (.055 * math.sin(i * 1.9) + .035 * math.sin(i * 4.3) if j == 0 else 0)) + v3(0, 0, -.06 * (j == 3)) for i in range(n)])
    V, N, T, T2, uv = al.jiron(red, [0, 1, 3], list(range(0, n, 2))); s = 1 if (N * (V - BR) * [1, 0, 1]).sum() > 0 else -1; N = N * s; T, T2 = (T, T2) if s > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); w = sua(.45, .80, uv[:, 1]); c = seda_col(V, uv); c = capa(c, C['mugre'], .75 * sua(.35, 1.0, uv[:, 1] + .3 * ru(V, 6, 2, 8))); L.append(cb.Trozo(V, N, T, c, (.85, 0, .45, 0), np.tile([E['brocal'], E['panza_1'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), 0, 0, T2=T2, nombre='cuello'))
    for a, y0, p1, h in ((8, .30, (.24, 1.00, .30), 'lomo_2'), (-22, .34, (-.30, .96, .26), 'lomo_2'), (40, .30, (.42, .90, .10), 'lomo_2'), (-50, .28, (-.44, .88, .06), 'lomo_2'), (128, .30, (.50, .80, -.92), 'panza_2'), (170, .33, (.10, .92, -1.30), 'panza_2'), (222, .28, (-.44, .74, -1.02), 'panza_2'), (75, .32, (.52, .84, -.30), 'panza_1'), (-84, .30, (-.54, .84, -.36), 'panza_1')):      # tirantes: del brocal al cuerpo
        a0 = ronda(gr(a), .668, y0); p1 = v3(p1); Q = np.array([a0, mez(a0, p1, .35) + uni(a0 - BR) * [.05, 0, .05], mez(a0, p1, .7) + uni(a0 - BR) * [.05, 0, .05], p1]); V, N, T, u, an = cb.cordon(Q, (.024, .014, .015, .028), 3); w = sua(.2, .9, u); p = cb.Trozo(V, N, T, C['seda'] * d.uniform(.75, 1.05), (.6, 0, .6, 0), np.tile([E['brocal'], E[h], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1), 0, 0, nombre='tirante'); p.T2 = cb.colapsa(V, N, T, 10); L.append(p)
    return L
def lomo_panolon(u, v):
    """El pañolón: v de 0 (atado al brocal) a 1 (la frente), u de -1 a 1 a lo ancho. Cae sobre los hombros, se cierra en capucha y cuelga a los lados de la cara."""
    ye = np.interp(v, [0, .3, .55, .8, 1], [1.300, 1.235, 1.175, 1.165, 1.115]); z = np.interp(v, [0, .3, .55, .8, 1], [.130, .37, .60, .84, 1.015]); a = np.interp(v, [0, .30, .55, .75, 1], [.60, .60, .50, .445, .425]); b = np.interp(v, [0, .3, .55, .75, 1], [.30, .34, .33, .35, .38]); A = gr(np.interp(v, [0, .30, .55, .75, 1], [62, 78, 84, 116, 128])); g = u * A; q = max(0, abs(g) - gr(90))
    x = a * (1 + .08 * q) * (math.sin(g) if q == 0 else math.copysign(1, g)); y = ye - b * (1 - math.cos(g)) if q == 0 else ye - b - q * b * 1.10; pli = math.cos((u + 1) * 5 * math.pi) * (.35 + .65 * sua(.05, .5, v)); return v3(x * (1 + .055 * pli), y + .040 * pli * (1 - .7 * abs(math.sin(g))), z + .05 * math.cos(g) * sua(.85, 1, v) - .13 * max(0, abs(u) - .55) * sua(.65, 1, v))
def panolon(E):
    L = []; nu, nv = 21, 10; vs = np.linspace(0, 1, nv); red = [[lomo_panolon(u, v) for u in np.linspace(-1, 1, nu)] for v in vs]; d = np.random.default_rng(4)
    for i in range(nu): red[-1][i] = red[-1][i] + v3(0, 0, .022 * ((i * 5) % 3 - 1)) * (abs(i / 10 - 1) > .5)
    V, N, T, T2, uv = al.jiron(red, [0, 3, 5, 7, 8, 9], list(range(0, 21, 2))); s = 1 if (N * (V - v3(0, .8, .5))).sum() > 0 else -1; N = N * s; T, T2 = (T, T2) if s > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); c = seda_col(V, uv, .05); cre = .5 + .5 * np.cos(uv[:, 0] * 10 * math.pi); c = c * (.50 + .52 * cre)[:, None]; c = capa(c, C['vino'] * 1.25, .80 * np.exp(-((uv[:, 1] - .889) / .05) ** 2)); bor = np.minimum(sua(.80, 1.0, uv[:, 1]), 1); c = capa(c, C['mugre'], .55 * sua(.2, .5, ru(V, 5, 2, 12))); c = capa(c, C['mugre'] * .8, .55 * sua(.75, 1.0, np.abs(uv[:, 0] * 2 - 1)))
    w = sua(.30, .75, uv[:, 1]); w0 = sua(.22, .0, uv[:, 1]); H = np.tile([E['lomo_2'], E['cabeza'], E['brocal'], 0], (len(V), 1)); W = np.stack([(1 - w) * (1 - w0), w * (1 - w0), w0, 0 * w], 1); L.append(cb.Trozo(V, N, T, c, (.85, 0, .40, 0), H, W, 1, 0, T2=T2, nombre='panolon'))
    # las monedas de los deseos, cosidas en la frente
    for k, u in enumerate(np.linspace(-.50, .50, 9)):
        p = lomo_panolon(u, .985) + v3(0, -.016, .036); g = u * gr(120); no = uni(v3(math.sin(g) * .8, .22 + .10 * math.sin(k * 2.2), 1)); F = cb.eje(no); r = .0500 * (1 + .10 * math.sin(k * 3.1)); n = 7; an = np.arange(n) * PI2 / n + k; V = np.array([p + no * .010] + [p + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r for a in an]); T = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], np.int32); g_ = np.cross(V[T[0, 1]] - V[0], V[T[0, 2]] - V[0]) @ no; T = T if g_ > 0 else T[:, ::-1].copy(); c = tono(n + 1, C['oro']) * (.55 if k in (2, 7) else .80); c[1:] *= .72; c = capa(c, hexa('#5c7a5a'), .55 if k in (2, 7) else 0.0); L.append(cb.Trozo(V, uni(np.concatenate([[no], no + (V[1:] - p) / r * .55])), T, c, (.32, .85, 0, .0), *cb.pegado(n + 1, E['cabeza']), 1, 0, nombre='moneda'))
    # flecos a los lados de la cara
    P, D, la = [], [], []
    for u in np.r_[np.linspace(-1, -.80, 6), np.linspace(.80, 1, 6)]:
        for v in (.80, .90, .99): P.append(lomo_panolon(u, v)); D.append(uni(v3(.10 * np.sign(u), -1, .08) + d.normal(0, .12, 3))); la.append(d.uniform(.09, .20))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .050, None, 2); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['seda2']), C['mugre'], pu), (.85, 0, .5, 0), *cb.pegado(len(V), E['cabeza']), 1, 0, T2=T2, nombre='fleco')); return L

def tiras(E):
    """La seda dada vueltas a la panza, en tiras de verdad: a tamaño de juego una faja pintada se perdía."""
    L = []; d = np.random.default_rng(14)
    for k, (n, o_, w, g, on) in enumerate(VUELTAS):
        n = uni(v3(n)); F = cb.eje(n); m = 16; red = []; r0 = d.uniform(0, 6)
        for j in (-1, 0, 1):
            fi = []
            for i in range(m + 1): a = i * PI2 / m; h = o_ + on * math.sin(a * 2 + r0) * .8 + j * w * (1 + .35 * math.sin(3 * a + r0 + j)); q = n * h + (F[0] * math.cos(a) + F[1] * math.sin(a)) * math.sqrt(max(.02, 1 - h * h)); fi.append(PZ.piel(q, .020 + .012 * (j == 0) + .006 * k * .5)[0])
            red.append(fi)
        V, N, T, T2, uv = al.jiron(red, [0, 2], list(range(0, m + 1, 2))); s_ = 1 if (N * (V - PZ.c)).sum() > 0 else -1; N = N * s_; T, T2 = (T, T2) if s_ > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); ve = lambda t: t[(V[t].mean(1)[:, 1] < BR[1] + .02) & (V[t].mean(1)[:, 2] < -.12)]; T, T2 = ve(T), ve(T2)
        c = seda_col(V, uv) * d.uniform(.62, .95); c = capa(c, C['mugre'], .55 * sua(.2, .6, ru(V, 5, 2, 30 + k))); c = c * (.72 + .28 * (np.abs(uv[:, 1] - .5) < .1))[:, None]; q = PZ.q(V); w_ = sua(-.30, -.74, V[:, 2]); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.8, 0, .5, 0), np.tile([E['panza_1'], E['panza_2'], 0, 0], (len(V), 1)), np.stack([1 - w_, w_, 0 * w_, 0 * w_], 1), 0, 0, T2=T2, nombre='tira'))
    return L

# ------------------------------------------------------------------ las manos de vieja
def manos(E):
    """Los palpos: brazo flaco de dos huesos, muñeca nudosa y una mano que cuelga con los cinco dedos abiertos y las uñas crecidas."""
    L = []; a, b, w = (v3(q) for q in M.palpo); kn = w + v3(-.012, -.055, .135); Q = np.array([a - v3(.02, 0, .05), mez(a, b, .30) + v3(0, .025, 0), mez(a, b, .75) + v3(0, .015, 0), b + v3(.012, .012, 0), mez(b, w, .25), mez(b, w, .70) + v3(0, .008, 0), w - uni(w - b) * .02, w + v3(0, 0, .03)]); R = [(.060, .062), (.056, .060), (.046, .048), (.058, .058), (.042, .044), (.034, .036), (.043, .038), (.040, .032)]
    V, N, T, T2, ix, an = al.manga(Q, R, 8, None, [0, 2, 3, 5, 7], 2); s = ix / 7; n1 = ru(V, 13, 2, 3); c = capa(tono(len(V), C['corteza']), C['piel'], sua(.30, .52, s)); c = capa(c, C['piel2'], .6 * sua(.0, .4, n1) * sua(.3, .5, s)); c = capa(c, C['hueso'], .55 * sua(.36, .42, s) * sua(.52, .44, s)); c = capa(c, C['negra'], .5 * sua(.2, .0, s)); pi = [(V, N, T, T2, np.clip(c * (1 + .12 * n1)[:, None], 0, 1), 'brazo', s)]
    b_ = Barro(); b_.lonja(w + v3(0, -.002, .015), kn + v3(0, .004, -.02), .050, .078, (0, 1, .45), .42, k=.02, n='palma'); [b_.huevo(kn + v3(x, .012 - .20 * abs(x), -.004), (.0215, .020, .024), k=.016, n='nudillo') for x in (-.069, -.023, .023, .069)]; [b_.tubo([w + v3(x * .3, .028, .03), kn + v3(x, .022, -.02)], (0, 0), op='surco', am=-.008, k=.012, n='tendon') for x in (-.069, -.023, .023, .069)]; b_.hueso(w + v3(-.03, -.012, .03), w + v3(-.075, -.03, .075), .030, .024, k=.02, n='pulpejo')
    V, N, T = b_.cocer(.0045); hon = cb.hondura(V, N, T); n1 = ru(V, 20, 2, 5); c = capa(tono(len(V), C['piel']), C['piel2'], .8 * np.clip(-hon * 1.3 + .3 * n1, 0, 1)); c = capa(c, C['hueso'], .5 * np.clip(hon, 0, 1)); c = capa(c, C['piel2'] * .6, .8 * sua(.1, -.7, N[:, 1])); X, Nn, F, D = cb.pareja(V, N, T, 92, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); pi.append((X, Nn, F, cb.colapsa(X, Nn, F, 56), cb.srgb(D['c']), 'palma', None))
    for j, (x, la, ab, bone) in enumerate(((-.069, .215, -.16, 1), (-.023, .250, -.05, 1), (.023, .240, .05, 2), (.069, .195, .17, 2), (None, .150, -.62, 3))):
        o0 = kn + v3(x, -.012 * (abs(x) > .05), 0) if x is not None else w + v3(-.078, -.03, .078); g = 0; p = o0 - v3(0, 0, .015) * (x is not None); Q, R = [p], [.0225]
        for q, (f, dob, r) in enumerate(((.42, -24, .0205), (.33, -62, .0190), (.25, -92, .0150))): d_ = v3(math.sin(ab) * math.cos(gr(dob)), math.sin(gr(dob)), math.cos(ab) * math.cos(gr(dob))); p = p + d_ * la * f; Q += [p - d_ * la * f * .45, p]; R += [r * .80, r * (1.12 if q < 2 else .85)]
        V, N, T, T2, ix, an = al.manga(Q, R, 5, None, [0, 2, 4, 6], 2, False, gira=.3); u = ix / 6; c = capa(tono(len(V), C['piel']), C['roja'], .45 * sua(.25, .33, u) * sua(.42, .34, u) + .45 * sua(.58, .66, u) * sua(.75, .67, u)); c = capa(c, C['piel2'], .5 * sua(.5, 1, u)); pi.append((V, N, T, T2, c, f'dedo{bone}', u)); e = uni(Q[-1] - Q[-2]); V, N, T = cb.cono(p - e * .012, p + e * .070 + v3(0, 0, -.012), .0150, 4, curva_=v3(0, 0, .010)); pi.append((V, N, T, cb.colapsa(V, N, T, 7), tono(len(V), C['una']), f'una{bone}', None))
        if j == 2: rg = mez(Q[0], Q[2], .55); V, N, T = cb.anillo(rg, Q[2] - Q[0], .0245, .0245, .020, .008, 6); pi.append((V, N, T, T[::1], tono(len(V), C['oro']), f'anillo{bone}', None))      # (el anillo de alguien)
    for l, s_ in (('l', 1), ('r', -1)):
        for V, N, T, T2, c, q, u in pi:
            n = len(V); mat = (.62, 0, .30, 0)
            if q == 'brazo': w1, w2 = sua(.36, .50, u), sua(.88, 1.0, u); w0 = sua(.12, .0, u); H = np.tile([E[f'palpo_{l}_1'], E[f'palpo_{l}_2'], E[f'mano_{l}'], E['cabeza']], (n, 1)); W = np.stack([(1 - w1) * (1 - w0), w1 * (1 - w2), w2, w0 * (1 - w1)], 1); W = W / W.sum(1, keepdims=True)
            elif q == 'palma': H, W = cb.pegado(n, E[f'mano_{l}'])
            else: h = E[f'dedos_{l}_{q[-1]}']; k = np.ones(n) if u is None else sua(-.02, .16, u); H = np.tile([h, E[f'mano_{l}'], 0, 0], (n, 1)); W = np.stack([k, 1 - k, 0 * k, 0 * k], 1)
            if q[:3] == 'una': mat = (.35, 0, 0, 0)
            if q[:6] == 'anillo': mat = (.3, .9, 0, 0)
            if s_ < 0 and q[:6] == 'anillo': continue
            Vq, Nq, Tq = (V, N, T) if s_ > 0 else cb.espejar(V, N, T); L.append(cb.Trozo(Vq, Nq, Tq, c, mat, H, W, 1, 0, T2=T2 if s_ > 0 else T2[:, ::-1].copy(), nombre='mano'))
    return L

# ------------------------------------------------------------------ las patas: troncos con musgo y piedras
GR = (1.24, 1.26, 1.32, 1.30)      # (gruesas como troncos)
ANILLOS = [(a, b, r / KM * GR[a], q / KM * GR[a], l) for a, b, r, q, l in ((0, .00, .118, .122, 1), (0, .07, .104, .110, 0), (0, .16, .124, .136, 1), (0, .31, .132, .144, 0), (0, .46, .126, .136, 1), (0, .61, .112, .120, 0), (0, .77, .100, .105, 1), (0, .89, .100, .104, 0), (0, .955, .104, .110, 1), (1, .035, .110, .116, 0), (1, .11, .103, .108, 1), (1, .21, .092, .096, 0), (1, .40, .100, .108, 1), (1, .60, .092, .098, 0), (1, .80, .080, .084, 1), (1, .93, .088, .092, 0), (2, .04, .092, .096, 1), (2, .13, .070, .074, 0), (2, .34, .074, .078, 1), (2, .60, .066, .070, 0), (2, .84, .060, .062, 1), (2, .96, .066, .068, 0), (3, .08, .064, .066, 1), (3, .28, .052, .054, 0), (3, .55, .046, .048, 1), (3, .84, .032, .032, 0))]
def corteza(l, i): return lambda s, an: 1 + .085 * np.asarray(ru(np.stack(np.broadcast_arrays(np.cos(an) * 1.0, np.sin(an) * 1.0, s * 5.0 + i * 3.1 + (l == 'r') * 7), -1).reshape(-1, 3), 1.9, 2, 11)).reshape(np.broadcast(s, an).shape) * 2.0
def pinta_pata(tr, t, arr, V, N):
    u = tr + t; n1, n2 = ru(V, 6.5, 3, 7), ru(V, 17, 2, 9); an = lambda a, b, w=.04: sua(a - w, a + w, u) * sua(b + w, b - w, u); c = capa(tono(len(V), C['corteza']), C['corteza2'], sua(-.1, .5, n1)); c = capa(c, C['carbon'], .85 * sua(.22, .02, u)); c = capa(c, C['carbon'], .55 * sua(.05, .4, n2)); c = capa(c, C['hueso'], .62 * an(.94, 1.08, .025) * sua(-.45, .25, n1 + .4 * arr)); c = capa(c, C['carbon'], .85 * an(1.38, 1.60)); c = capa(c, C['hueso'], .45 * an(1.94, 2.05, .025)); c = capa(c, C['ceniza'], .30 * an(2.12, 2.60) * sua(-.2, .3, n1)); c = capa(c, C['negra'], .85 * sua(3.0, 3.35, u))
    mu = sua(.05, .55, arr) * sua(-.02, .26, n1 + .4 * n2) * (an(.10, .86) + an(1.16, 1.40) + .55 * an(1.62, 1.9)); c = capa(c, C['musgo'], .92 * np.clip(mu, 0, 1)); c = capa(c, C['musgo2'], .62 * np.clip(mu, 0, 1) * sua(.0, .4, n2 + .3 * arr)); c = c * (1 + .16 * sua(.1, .9, arr) - .42 * sua(-.1, -.9, arr))[:, None]; return np.clip(c * (1 + .14 * n2)[:, None], 0, 1), np.stack([.78 + .10 * n1, 0 * t, .04 + 0 * t, 0 * t], 1)
def patas(E):
    L = []; d = np.random.default_rng(21)
    for l in 'lr':
        for i in (1, 2, 3, 4):
            p, Q = ar.pata(E, M, l, i, pinta_pata, 0, 1.0, 12, ANILLOS, .026, .010, .013, pellizca=corteza(l, i)); L.append(p); pa = int(p.parte[0])
            li = [(0, d.uniform(.30, .42), d.uniform(60, 100) * d.choice([-1, 1]), .15, .032, .8), (0, d.uniform(.62, .74), d.uniform(-40, 40), .16, .032, .8), (1, .28, d.uniform(20, 60), .17, .034, .9), (1, .50, d.uniform(-70, -20), .18, .034, .9), (1, .74, d.uniform(10, 60), .16, .032, 1.0), (2, .20, d.uniform(-60, 0), .15, .030, 1.0), (2, .44, d.uniform(0, 70), .14, .030, 1.1), (2, .70, d.uniform(-60, 60), .12, .028, 1.1), (1, .60, 180 + d.uniform(-40, 40), .14, .030, .8), (2, .30, 180 + d.uniform(-40, 40), .12, .028, .9)]; L.append(ar.plantar(Q, li, C['negra'] * 1.8, pa, 0, 2))
            # el musgo largo que le cuelga del muslo y las piedras del pozo que se le metieron en la carne
            P, D, la, H, W = [], [], [], [], []
            for _ in range(9): tr, t = (0, d.uniform(.2, .8)) if d.random() < .7 else (1, d.uniform(.15, .4)); c, dd, lo, no, r, h, we = ar.en_pata(Q, tr, t); an = gr(d.uniform(35, 100) * d.choice([-1, 1])); f = lo * math.cos(an) + no * math.sin(an); P.append(c + f * r * .92); D.append(uni(f * .5 + v3(0, -1, 0))); la.append(d.uniform(.09, .19)); H.append(h); W.append(we)
            V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .060, None, 2); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['musgo']), C['musgo2'], pu), (.9, 0, .25, 0), np.array(H)[cu], np.array(W)[cu], pa, 0, T2=T2, nombre='musgo'))
            for tr, t, an, s in ((0, d.uniform(.22, .34), d.uniform(-60, 60), .085), (0, d.uniform(.48, .66), d.uniform(-70, 70), .070), (1, d.uniform(.24, .44), d.uniform(-50, 50), .060)):
                c, dd, lo, no, r, h, we = ar.en_pata(Q, tr, t); an = gr(an); f = lo * math.cos(an) + no * math.sin(an); F = cb.eje(uni(f + d.normal(0, .25, 3)), dd + d.normal(0, .3, 3)); V, N, T, T2, cq = al.bloque((s * d.uniform(.8, 1.2), s * d.uniform(.55, .8), .050), lambda P, F=F, c=c, f=f, r=r: c + f * (r * .82) + P @ F, .016, '+zxy' if s > .08 else '+z', d, .004); k = np.argsort(-we)[:1]; L.append(cb.Trozo(V, N, T, pinta_piedra(V, N, cq, d, -.05), (.88, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), pa, 0, T2=T2, nombre='piedra_pata'))
            # la corteza que se le levanta en láminas
            V, H, W, T, T2, co, k = [], [], [], [], [], [], 0
            for tr, t0, t1, m in ((0, .12, .80, 6), (1, .14, .78, 4), (2, .10, .62, 3)):
                for j in range(m):
                    t = mez(t0, t1, (j + d.uniform(.1, .9)) / m); an = gr(d.uniform(-20, 20) + (55 if j % 2 else -55) * d.uniform(.5, 1.6)); c, dd, lo, no, r, h, we = ar.en_pata(Q, tr, t); f = lo * math.cos(an) + no * math.sin(an); si = np.cross(dd, f); la, w = d.uniform(.17, .29) * (1 if tr < 2 else .75), d.uniform(.12, .19) * (1 if tr < 2 else .62); a0, a1 = r * .90, r + d.uniform(.018, .040)
                    q = [(-.34 * w, 0, a0), (.34 * w, .04 * la, a0), (.5 * w, .66 * la, a1), (d.uniform(-.2, .2) * w, la, a1 + .010), (-.5 * w, d.uniform(.5, .74) * la, a1), (0, .46 * la, a1 + .016)]; V += [c + si * x + dd * y + f * z for x, y, z in q]; T += [(k + 5, k + i, k + (i + 1) % 5) for i in range(5)]; T2 += [(k, k + 1, k + 2), (k, k + 2, k + 4), (k + 4, k + 2, k + 3)]; H += [h] * 6; W += [we] * 6; b = capa(C['corteza2'] * d.uniform(.8, 1.35), C['musgo'], .8 * (d.random() < .38) * (abs(an) < 1.2)); co += [b * .55, b * .55, b * 1.12, b * 1.30, b * 1.05, b]; k += 6
            V, T, T2 = np.array(V), np.array(T, np.int32), np.array(T2, np.int32); N = cb.normales_malla(V, T); ref = np.repeat(np.array([V[i * 6 + 5] - V[i * 6:i * 6 + 5].mean(0) for i in range(k // 6)]), 6, 0)
            if (N * ref).sum() < 0: T, N = T[:, ::-1].copy(), -N
            if (np.cross(V[T2[:, 1]] - V[T2[:, 0]], V[T2[:, 2]] - V[T2[:, 0]]) * N[T2[:, 0]]).sum() < 0: T2 = T2[:, ::-1].copy()
            L.append(cb.Trozo(V, N, T, np.clip(np.array(co), 0, 1), (.85, 0, .05, 0), np.array(H), np.array(W), pa, 0, T2=T2, nombre='lamina'))
            # las dos uñas con que se clava
            for s in (1, -1): c, dd, lo, no, r, h, we = ar.en_pata(Q, 3, .70); a = c + no * .022 * s + lo * .012; V, N, T = cb.cono(a, a + dd * .100 + no * .040 * s + lo * .020, .027, 4, curva_=lo * .026); L.append(cb.Trozo(V, N, T, C['colmillo'], (.35, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), pa, 0, T2=T[::2], nombre='una_pata'))
    return L

# ------------------------------------------------------------------ el velo de telaraña de cuando duerme (de fábrica va encogido adentro de la panza)
G0 = v3(0, 0, -.50); V0 = v3(0, .90, -.56); ENC = 20.0
def velo(E):
    """La telaraña de la tapa al piso: hilos que bajan, hilos en ronda que se hunden entre uno y otro, y la tela vieja que quedó tapando algunos huecos. Se modela donde va (el piso en y = 0, el brocal hundido) y se guarda 20 veces más chica en el hueso `velo`: en `dormida` la escala la abre."""
    d = np.random.default_rng(23); n = 15; aa = np.radians((np.arange(n) + d.uniform(-.24, .24, n)) * 360 / n); ra = d.uniform(1.30, 2.05, n); V, N, T, T2, C_ = [], [], [], [], []
    def lugar(a, R, v): r = mez(.705, R, v); return v3(r * math.sin(a), .010 + .515 * (1 - v) ** 1.9, r * math.cos(a) - .50)
    def en(i, v, f=0.0):      # (entre el hilo i y el que sigue: el hilo en ronda se hunde y se arrima al brocal)
        j = (i + 1) % n; a1 = aa[j] + (PI2 if j == 0 else 0); q = mez(lugar(aa[i], ra[i], v), lugar(a1, ra[j], v), f); h = 4 * f * (1 - f); c = v3(0, 0, -.50); return q - (q - c) * [1, 0, 1] * .075 * h - v3(0, .035 * h * min(1, q[1] / .06), 0)
    def cinta(Q, w, col, lejos=None):
        Q = np.array(Q); k = sum(len(x) for x in V); t = uni(np.gradient(Q, axis=0)); no = uni(uni(Q - v3(0, 0, -.50)) * [1, 0, 1] * .5 + UP); l = uni(np.cross(t, no)); m = len(Q); ww = np.broadcast_to(w, (m,))[:, None] / 2; V.append(np.stack([Q - l * ww, Q + l * ww], 1).reshape(-1, 3)); N.append(np.repeat(no, 2, 0)); f = lambda I: [q for a, b in zip(I[:-1], I[1:]) for q in ((k + 2 * a, k + 2 * a + 1, k + 2 * b + 1), (k + 2 * a, k + 2 * b + 1, k + 2 * b))]; T.extend(f(range(m))); T2.extend(f(lejos if lejos is not None else [0, m // 2, m - 1])); C_.append(tono(2 * m, col))
    for i in range(n): cinta([lugar(aa[i], ra[i], v) + v3(0, .008, 0) for v in np.linspace(0, 1, 6)], np.interp(np.linspace(0, 1, 6), [0, .5, 1], [.050, .026, .060]), C['seda'] * d.uniform(.85, 1.1), [0, 2, 5])
    VR = (.0, .20, .38, .57, .77)
    for j, v in enumerate(VR[1:]):
        for i in range(n):
            if d.random() < .14: continue      # (los que se cortaron)
            vi = v + d.uniform(-.03, .03); cinta([en(i, vi, f) + v3(0, .005, 0) for f in (0, .25, .5, .75, 1)], .024, C['seda'] * d.uniform(.65, .95), [0, 2, 4] if j < 3 else [0, 4])
    for j, (v0, v1) in enumerate(zip(VR[:-1], VR[1:])):
        for i in range(n):
            if d.random() > (.95, .62, .38, .20)[j]: continue
            k = sum(len(x) for x in V); F = (0, .5, 1); q = [en(i, v0, f) for f in F] + [en(i, v1, f) for f in F]; V.append(np.array(q)); no = uni(uni(np.array(q) - v3(0, 0, -.50)) * [1, 0, 1] * .6 + UP); N.append(no); T.extend([(k, k + 1, k + 4), (k, k + 4, k + 3), (k + 1, k + 2, k + 5), (k + 1, k + 5, k + 4)]); T2.extend([(k, k + 2, k + 5), (k, k + 5, k + 3)]); C_.append(tono(6, C['seda2'] * d.uniform(.42, .72)) * np.array([1, .8, 1, 1.05, .85, 1.05])[:, None])
    for k in range(9):      # hilos sueltos que bajan de la viga
        a, r1 = d.uniform(0, PI2), d.uniform(1.1, 1.9); p0 = bro(mez(v3(PO['v0']), v3(PO['v1']), (k + .5) / 9)) - v3(0, 1.06, 0); p1 = v3(r1 * math.sin(a), 0, r1 * math.cos(a) - .50) if k % 3 else ronda(a, .69, TAPA) - v3(0, 1.055, 0); cinta([mez(p0, p1, t) - v3(0, .16 * math.sin(math.pi * t), 0) for t in (0, .25, .5, .75, 1)], .022, C['seda'] * d.uniform(.6, .9), [0, 2, 4])
    V, N, C_, T, T2 = np.concatenate(V), np.concatenate(N), np.concatenate(C_), np.array(T, np.int32), np.array(T2, np.int32)
    for t in (T, T2): m = (np.cross(V[t[:, 1]] - V[t[:, 0]], V[t[:, 2]] - V[t[:, 0]]) * N[t[:, 0]]).sum(1) < 0; t[m] = t[m][:, ::-1]
    return [cb.Trozo(V0 + (V - G0) / ENC, N, T, np.clip(C_, 0, 1), (.8, 0, .7, 0), *cb.pegado(len(V), E['velo']), 0, 0, T2=T2, nombre='velo')]

# ------------------------------------------------------------------ todo junto
def huesos_mas(E):
    for l, m in (('l', v3), ('r', esp)): w = v3(M.palpo[2]); kn = w + v3(-.012, -.055, .135); E.pon(f'mano_{l}', f'palpo_{l}_2', m(w), fin=m(kn)); [E.pon(f'dedos_{l}_{j}', f'mano_{l}', m(q)) for j, q in ((1, kn + v3(-.046, 0, 0)), (2, kn + v3(.046, 0, 0)), (3, w + v3(-.078, -.03, .078)))]
    E.pon('brocal', 'panza_1', bro((0, 0, 0))); [E.pon(f'trozo_{j}', 'brocal', q) for j, q in ((1, CEN[1]), (2, CEN[2]), (3, CEN[3]))]; E.pon('ceniza', 'brocal', bro((0, .40, 0))); E.pon('luz_pozo', 'brocal', bro((0, TAPA + .05, 0))); [E.pon(f'cria_{i + 1}', 'brocal', ronda(gr(a), .47, TAPA)) for i, (a, _, _) in enumerate(CRIAS)]
    E.pon('arco', 'brocal', CEN[4]); E.pon('roldana', 'arco', bro(PO['ro'])); s0 = bro(PO['ro']) + RB @ v3(.127, 0, 0); E.pon('cuelga_soga_1', 'arco', s0); E.pon('cuelga_soga_2', 'cuelga_soga_1', s0 - v3(0, .17, 0)); E.pon('cuelga_soga_3', 'cuelga_soga_2', s0 - v3(0, .34, 0), fin=s0 - v3(0, .70, 0))
    for n, a, f in (('a', bro((-.70, .98, .36)), (-.05, -.22, .02)), ('b', bro((.30, 1.07, .40)), (.02, -.19, .03))): E.pon(f'tela_{n}_1', 'arco', a); E.pon(f'tela_{n}_2', f'tela_{n}_1', a + v3(f), fin=a + v3(f) * 2)
    E.pon('velo', 'pelvis', V0); E.pon('hilo', 'panza_2', (0, .62, -1.42))
def centro(a0, a1, r=.57, y=.27): m, h = gr((a0 + a1) / 2), gr((a1 - a0) / 2); return ronda(m, r * math.sin(h) / h, y)
CEN = {1: centro(150, 390), 2: centro(30, 150), 3: centro(-29, 29, .575, TAPA - .05), 4: bro((.10, .92, .33))}
def esqueleto(): return ar.esqueleto(M, huesos_mas)
OJOS = [(-15, 17, .088, 1), (18, 9, .070, 1), (3, 39, .046, 1), (-37, 30, .054, 1), (38, 31, .040, 1), (-42, 3, .038, 1), (3, -5, .034, 1), (44, 6, .052, 0), (-62, 18, .040, 1), (64, 24, .036, 1), (24, 47, .030, 1), (-19, 50, .033, 1)]      # rumbo, alto, radio, si todavía ve
def malla():
    E = esqueleto(); L = []
    b = Barro(); pecho(b); V, N, T = b.cocer(.0115); hon = cb.hondura(V, N, T); c, m = pinta_pecho(V, N, hon); X, Nn, F, D = cb.pareja(V, N, T, 1150, 1 + .9 * sua(.66, .86, V[:, 2]) * sua(.62, .74, V[:, 1]), dict(c=cb.lineal(c), m=m)); wc = sua(.36, .60, X[:, 2]); wp = sua(-.10, -.26, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], np.tile([E['lomo_2'], E['cabeza'], E['panza_1'], 0], (len(X), 1)), np.stack([(1 - wc) * (1 - wp), wc, wp * (1 - wc), 0 * wc], 1), 0, 0, nombre='pecho'))
    cen = v3(0, .86, .74)
    for az, alt, r, ve in OJOS: di = v3(math.sin(gr(az)) * math.cos(gr(alt)), math.sin(gr(alt)), math.cos(gr(az)) * math.cos(gr(alt))); t = float(cb.rayos(b.d, cen, di, .5)[0]); L += ar.ojo(E, cen + di * (t - r * .18), r, di * [1, .8, 1] + v3(0, .05, .25), '#e4e39a' if ve else '#aab3a2', (.13 if r > .06 else .20) if ve else .01, lejos=1.18 if r < .06 else 1.0, filas=5 if r > .06 else 4, gajos=9 if r > .06 else 7, chico=(3, 5) if r < .06 else (4, 7))
    V, N, T, c, m = malla_panza(E); X, Nn, F, D = cb.pareja(V, N, T, 760, None, dict(c=cb.lineal(c), m=m)); w = sua(-.30, -.74, X[:, 2]); w0 = sua(-.30, -.16, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], np.tile([E['panza_1'], E['panza_2'], E['pelvis'], 0], (len(X), 1)), np.stack([(1 - w) * (1 - w0), w, w0 * (1 - w), 0 * w], 1), 0, 0, nombre='panza'))
    P, D_, la = [], [], []; d = np.random.default_rng(5)      # los pelos duros de la panza y de la joroba
    for k in cb.siembra(X, Nn, sua(.5, -.4, Nn[:, 1]) * sua(-.35, -.6, X[:, 2]) + .1, .13, 46): P.append(X[k]); D_.append(uni(Nn[k] + v3(0, -.35, -.55))); la.append(d.uniform(.10, .19))
    V, N, T, T2, cu, pu = al.puas(P, D_, np.array(la), .034, None, 3); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['negra'] * 1.6), C['corteza'], pu), (.8, 0, .1, 0), *cb.pegado(len(V), E['panza_2']), 0, 0, T2=T2, nombre='pelo'))
    b3 = Barro(); quelicero(b3); V, N, T = b3.cocer(.0085); n1 = ru(V, 13, 2, 3); hon = cb.hondura(V, N, T); c = capa(tono(len(V), C['carbon']), C['vino'], .80 * sua(.66, .52, V[:, 1] + .03 * n1)); c = capa(c, C['ceniza'], .50 * sua(0, .8, N[:, 1] + N[:, 2] * .4) * sua(.58, .72, V[:, 1])); c = capa(c, C['negra'], .7 * np.clip(-hon * 1.4, 0, 1)); X, Nn, F, D = cb.pareja(V, N, T, 170, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); d = np.random.default_rng(2); k = cb.siembra(X, Nn, sua(.2, .7, Nn[:, 2] + .4 * Nn[:, 0]), .055, 16)
    for l, s in (('l', 1), ('r', -1)):
        g = lambda Vq, Nq, Tq: (Vq, Nq, Tq) if s > 0 else cb.espejar(Vq, Nq, Tq); L.append(cb.Trozo(*g(X, Nn, F), cb.srgb(D['c']), (.42, 0, .05, 0), *cb.pegado(len(X), E['quel_' + l]), 1, 0, nombre='quelicero')); a = v3(M.colmillo); Vq, Nq, Tq, T2, ix, an = al.manga([a + v3(0, .04, -.01), a + v3(-.005, -.09, .045), a + v3(-.030, -.20, .035), a + v3(-.060, -.30, -.020)], [.064, .054, .036, .015], 6, (1, 0, 0), [0, 1, 3], 2, 1.4); cc = capa(tono(len(Vq), C['colmillo']), C['vino'] * 1.5, sua(-.12, -.27, Vq[:, 1] - a[1])); q = g(Vq, Nq, Tq); L.append(cb.Trozo(*q, cc, (.16, 0, .2, 0), *cb.pegado(len(Vq), E['colm_' + l]), 1, 0, T2=T2 if s > 0 else T2[:, ::-1].copy(), nombre='colmillo'))
        Vq, Nq, Tq, T2, cu, pu = al.puas(X[k] * [s, 1, 1], uni(Nn[k] + v3(0, -.9, .1)) * [s, 1, 1], d.uniform(.07, .13, len(k)), .030, None, 3); L.append(cb.Trozo(Vq, Nq, Tq, capa(tono(len(Vq), C['negra'] * 1.6), C['corteza2'], pu), (.8, 0, .1, 0), *cb.pegado(len(Vq), E['quel_' + l]), 1, 0, T2=T2, nombre='pelo'))
    L += patas(E) + manos(E) + brocal(E) + ceniza(E) + viga(E) + crias(E) + cuello(E) + tiras(E) + panolon(E) + velo(E)
    a = E.pos('hilo'); V = np.array([a + v3(math.cos(q) * .016, math.sin(q) * .016, -.03 * j) for j in (0, 1) for q in (.5, .5 + PI2 / 3, .5 + 2 * PI2 / 3)]); T = np.array([q for i in range(3) for q in ((i, (i + 1) % 3, 3 + (i + 1) % 3), (i, 3 + (i + 1) % 3, 3 + i))], np.int32); L.append(cb.Trozo(V, uni(V - a), T, C['seda'] * 1.1, (.5, 0, .7, .03), np.array([[E['panza_2']]] * 3 + [[E['hilo']]] * 3) * [1, 0, 0, 0], np.tile([1.0, 0, 0, 0], (6, 1)), 10, 0, nombre='hilo'))
    for p in L:
        if p.nombre == 'pecho': al.ligera(p, 590)
        if p.nombre == 'panza': al.ligera(p, 280)
        if p.nombre == 'quelicero': al.ligera(p, 100)
    ve = [p for p in L if p.nombre == 'velo']; al.oclusion([p for p in L if p.nombre != 'velo'], [[]], .022, .50)
    for p in ve: p.ao = np.ones(len(p.V))
    return E, L

# ------------------------------------------------------------------ cómo se mueve
class Madre(al.Zancudo): pass
def bicho(E):
    su = [(f'{h}_{l}{j}'.replace('mano_l', 'mano_l').rstrip('0'), f'{q}_{l}{j}'.rstrip('0') + z, e) for l in 'lr' for h, q, j, L in (('mano', 'mano', 0, (('_p', 'x'), ('_y', 'y'), ('_r', 'z'))),) for z, e in L] + [(f'dedos_{l}_{j}', f'ded_{l}{j}', 'x') for l in 'lr' for j in (1, 2, 3)] + [(f'palpo_{l}_2', f'palpo_{l}_dy', 'y') for l in 'lr'] + [('brocal', 'bro_y', 'y'), ('brocal', 'bro_p', 'x'), ('brocal', 'bro_r', 'z'), ('arco', 'arco_p', 'x'), ('arco', 'arco_r', 'z'), ('roldana', 'rol', 'z')] + [(f'cria_{i + 1}', f'cri{i}_{q}', e) for i in range(4) for q, e in (('a', 'y'), ('p', 'x'))]
    return ar.bicho(E, M, sueltos=su, plomada=[('cuelga_soga_1', 1.0), ('tela_a_1', .8), ('tela_b_1', .8)], tras=[('cuelga_soga_1', 'so_p', 'x'), ('cuelga_soga_1', 'so_r', 'z'), ('cuelga_soga_3', 'ba_p', 'x'), ('cuelga_soga_3', 'ba_r', 'z')], pistas=[(f'cria_{i + 1}', f'cri{i}') for i in range(4)] + [('velo', 'velo'), ('hilo', 'hilo'), ('trozo_1', 't1'), ('trozo_2', 't2'), ('trozo_3', 't3'), ('arco', 'arco'), ('ceniza', 'cen')], escalas=[('velo', 'velo'), ('ceniza', 'cen'), ('panza_2', 'panza')] + [(f'cria_{i + 1}', f'cri{i}') for i in range(4)], firme=.75, piso=.03)
def vivo(B, n, dur, f, bucle=False, fps=24, **k):
    """Hornea en dos vueltas: en la primera se ve por dónde pasan el lomo y la roldana, y con eso el balde se mece y el brocal, que pesa, llega tarde."""
    E = B.E; m = max(2, int(round(dur * fps)) + 1); du = (m - 1) / fps; T = np.arange(m) / fps; P = [dict(f((i / (m - 1)) % 1.0 if bucle else T[i])) for i in range(m)]; pe = k.pop('peso', None)
    if pe: ma.con_peso(P, 1 / fps, pe, bucle)
    if n not in ('dormida', 'despertar'):
        a0 = np.array([p.get('colmillo', 0.0) for p in P]); a1 = []
        for p in P:
            O, R = _mundo(B, p); f = 0
            for l, s_ in (('l', 1), ('r', -1)):
                i = E['quel_' + l]; j = E['colm_' + l]; c = O[j]; pu = v3(-.060 * s_, -.32, -.020)
                for d in (0, 8, 16, 24, 32, 40, 50, 60, 70, 80, 90, 100):
                    if (c + R[i] @ rx(gr(p.get('colmillo', 0.0) + d)) @ pu)[1] > .025: break
                f = max(f, d)
            a1.append(f)
        a1 = np.array(a1, float); m1 = len(a1); a1 = np.array([a1[max(0, i - 2):i + 3].max() for i in range(m1)]); K_ = np.array([.25, .5, .25])
        for _ in range(3): a1 = np.convolve(np.pad(a1, 1, mode='edge'), K_, 'valid')
        if bucle: a1[-1] = a1[0]
        for p, a, b in zip(P, a0, a1): p['colmillo'] = a + b
        for l, s_ in (('l', 1), ('r', -1)):
            ds = []
            for p in P:
                for d in (0, 6, 12, 18, 24, 30, 38, 46, 56, 68, 80):
                    O, R = _mundo(B, dict(p, **{f'palpo_{l}_p': p.get(f'palpo_{l}_p', 0) - d})); j = E[f'dedos_{l}_1']; m_ = E[f'mano_{l}']
                    if min((O[j] + R[j] @ v3(0, -.20, .13))[1], (O[m_] + R[m_] @ v3(0, -.03, .10))[1]) > .035: break
                ds.append(d)
            ds = np.array(ds, float)
            if ds.max() > 0:
                ds = np.array([ds[max(0, i - 2):i + 3].max() for i in range(len(ds))])
                for _ in range(3): ds = np.convolve(np.pad(ds, 1, mode='edge'), K_, 'valid')
                if bucle: ds[-1] = ds[0]
                for p, d in zip(P, ds): p[f'palpo_{l}_p'] = p.get(f'palpo_{l}_p', 0) - d
    X, Y = [], []
    for p in P: ra, Q = B.posar(p); O, R = np.empty((len(E), 3)), np.empty((len(E), 3, 3)); ex = {i: B.anota[-1][j] for j, (i, _) in enumerate(B.pistas)}; [(R.__setitem__(i, Q[i] if E.p[i] < 0 else R[E.p[i]] @ Q[i]), O.__setitem__(i, E.a[i] + ra if E.p[i] < 0 else O[E.p[i]] + R[E.p[i]] @ (E.a[i] - E.a[E.p[i]] + ex.get(i, 0)))) for i in range(len(E))]; X.append(O[E['cuelga_soga_1']]); Y.append(O[E['brocal']])
    if k.get('zancada'): d = np.array([0, 0, k['zancada']]) / (m - 1); X, Y = (np.array(q) + np.arange(m)[:, None] * d for q in (X, Y))      # (en las marchas el suelo corre: el lomo avanza parejo)
    so = al.pendulo(X, 1 / fps, .78, .10, bucle, .9); ba = al.pendulo(X, 1 / fps, 1.7, .16, bucle, .5); br = al.pendulo(Y, 1 / fps, 1.5, .32, bucle, .16)
    for p, a, b, c in zip(P, so, ba, br):
        w = p.pop('_quieta', 0.0); p.update(so_p=p.get('so_p', 0) - math.degrees(math.atan(a[1])) * (1 - w), so_r=p.get('so_r', 0) + math.degrees(math.atan(a[0])) * (1 - w), ba_p=p.get('ba_p', 0) - math.degrees(.55 * b[1]) * (1 - w), ba_r=p.get('ba_r', 0) + math.degrees(.55 * b[0]) * (1 - w)); p['bro_p'] = p.get('bro_p', 0) + math.degrees(.42 * c[1]) * (1 - w); p['bro_r'] = p.get('bro_r', 0) - math.degrees(.42 * c[0]) * (1 - w)
    for p, x in zip(P, X):      # (la roldana muy abajo: la soga afloja y el balde se arrastra)
        if x[1] < .78 and n not in ('dormida', 'despertar', 'morir_1'): th = math.degrees(math.acos(np.clip((x[1] - .14) / .64, -.1, 1))); p['so_r'] = p['so_r'] * .3 + th * .85; p['ba_r'] = p['ba_r'] * .3 + th * .15
    return al.hornear(B, n, du, (lambda q: P[int(round(q * (m - 1))) % (m - 1)]) if bucle else (lambda t: P[min(m - 1, int(round(t * fps)))]), bucle, fps, **k)
def par(i, x=0.0, y=0.0, z=0.0, **k):
    r = {}
    for l, s_ in (('l', 1), ('r', -1)): r.update({f'{l}{i}_x': s_ * x, f'{l}{i}_y': y, f'{l}{i}_z': z, **{f'{l}{i}_{q}': v for q, v in k.items()}})
    return r
def pisa(i, x=0.0, z=0.0): return par(i, x, 0.0, z, ca=0, de=0, p=0)
def las(junta=0.0, baja=0.0, codo=0.0, muneca=0.0, abre=0.0, cierra=(0, 0, 0), l=None, r=None):
    """Las dos manos: junta (se arriman al medio), baja (el brazo entero), codo (el antebrazo: + baja), muneca (+ cae), abre (el brazo hacia afuera), cierra: los dedos (los dos de adentro, los dos de afuera, el pulgar). l y r: lo mismo para una sola, encima."""
    p = {}
    for q, s_, mas in (('l', 1, l or {}), ('r', -1, r or {})): v = dict(junta=junta, baja=baja, codo=codo, muneca=muneca, abre=abre, cierra=cierra) | mas; c = v['cierra']; p.update({f'palpo_{q}_p': v['baja'], f'palpo_{q}_y': s_ * (v['abre'] - v['junta'] * .35), f'palpo_{q}_d': v['codo'], f'palpo_{q}_dy': -s_ * v['junta'], f'mano_{q}_p': v['muneca'], f'mano_{q}_y': s_ * v['junta'] * .5, f'mano_{q}_r': v.get('vira', 0) * s_, f'ded_{q}1': c[0], f'ded_{q}2': c[1], f'ded_{q}3': c[2]})
    return p
def boca(abre=3.0, muerde=0.0, colmillo=0.0): return dict(abre_l=abre, abre_r=-abre, muerde=-muerde, colmillo=-colmillo)
def esconde(p, t, *L):
    """Las crías: cada una se asoma, mira para un lado y para el otro, y se mete. L: [(cuál, cuándo se mete, cuándo vuelve)]."""
    for i in range(4): p.setdefault(f'cri{i}_y', 0.0); p[f'cri{i}_a'] = p.get(f'cri{i}_a', 0) + 14 * math.sin(t * (2.1 + .5 * i) + i * 1.7); p[f'cri{i}_p'] = 6 * math.sin(t * 5.3 + i * 2.2)
    for i, a, b in L: w = S(a, a + .10, t) - S(b, b + .28, t); p[f'cri{i}_y'] = min(p[f'cri{i}_y'], -.34 * w)
    return p
def quieto(f):
    """Respira como una vieja: todo el pozo sube y baja. Se frota las manos, ladea la cabeza, cambia el peso de una pata a la otra."""
    q = PI2 * f; re = math.sin(2 * q); u = .5 - .5 * math.cos(q); p = dict(y=-.02 + .020 * re, z=.012 * math.sin(q), x=.030 * math.sin(q - .5), cabeceo=1.2 * math.sin(2 * q - .6), alabeo=1.8 * math.sin(q - .5), guinada=2.6 * math.sin(q + .7), panza=2.0 * math.sin(2 * q - .9), cabeza_y=8 * math.sin(q + 1.5), cabeza_r=9 * math.sin(q + .2), cabeza_p=2 - 3 * math.sin(2 * q + .6), panza_ex=1 + .020 * re, panza_ey=1 + .028 * re, panza_ez=1 + .010 * re)
    fr = 7 * math.sin(6 * q); p.update(las(junta=27 + 3 * math.sin(2 * q), baja=2 - 2 * re, codo=-6 + fr * .5, muneca=6, cierra=(24 + 10 * math.sin(6 * q), 24 + 10 * math.sin(6 * q + 1), 10), l=dict(codo=-9 + fr, vira=16 + 8 * math.sin(6 * q)), r=dict(codo=1 - fr, vira=16 - 8 * math.sin(6 * q)))); p.update(boca(4 + 3 * math.sin(4 * q), 2 * re, 5 + 5 * math.sin(2 * q)))
    for k, a, b, x, z in (('l1', .18, .60, .05, .12), ('r2', .40, .84, -.07, -.09), ('l3', .66, .95, .05, .08)): w = S(a, a + .07, f) - S(b, b + .07, f); al_ = math.exp(-((f - a - .035) / .028) ** 2) + math.exp(-((f - b - .035) / .028) ** 2); p.update({k + '_x': x * w, k + '_z': z * w, k + '_y': .13 * al_})
    for i, a, b in ((0, .30, .52), (2, .70, .92), (3, .08, .22)): w = S(a, a + .025, f) - S(b, b + .06, f); p[f'cri{i}_y'] = -.34 * w
    for i in range(4): p[f'cri{i}_a'] = 16 * math.sin((2 + i % 2) * q + i * 1.7); p[f'cri{i}_p'] = 6 * math.sin(5 * q + i * 2.2)
    return p
def fases(at=.035): return al.tetrapodos(at)
def camina():
    e = dict({q: .24 for q in PATAS}, l1=.34, r1=.34)
    def cuerpo(f): p = dict(x=.045 * o(f, .30), y=-.030 + .026 * o(f, .16, 2), cabeceo=1.5 + 1.6 * o(f, .30, 2), alabeo=2.6 * o(f, .07), guinada=2.2 * o(f, .32), panza=3 + 2.4 * o(f, .42, 2), panza_y=3 * o(f, .46), cabeza_y=-2.0 * o(f, .32), cabeza_r=-2.2 * o(f, .12), cabeza_p=-1.5 * o(f, .42, 2)); p.update(las(junta=16, baja=-4 + 4 * o(f, .35, 2), codo=-10 + 5 * o(f, .45, 2), muneca=14 + 7 * o(f, .55, 2), cierra=(12 + 5 * o(f, .6, 2),) * 2 + (6,), l=dict(abre=3 * o(f, .3)), r=dict(abre=-3 * o(f, .3)))); p.update(boca(6 + 2 * o(f, .2, 2), 2, 10)); return esconde(p, f * PI2)
    return al.Compas(1.25, 1.36, fases(), .68, e, cuerpo, {q: (0, dict(l1=.02, r1=.02).get(q, 0)) for q in PATAS}, cuelga=(0, -20), pico=.42)
def corre():
    e = dict({q: .30 for q in PATAS}, l1=.42, r1=.42)
    def cuerpo(f): p = dict(x=.060 * o(f, .28), y=-.095 + .045 * o(f, .15, 2), cabeceo=-3 + 3.2 * o(f, .30, 2), alabeo=3.6 * o(f, .07), guinada=3.4 * o(f, .30), panza=6 + 4 * o(f, .42, 2), panza_y=5 * o(f, .50), cabeza_y=-3.2 * o(f, .30), cabeza_r=-3 * o(f, .10), cabeza_p=-4); p.update(las(junta=-8, baja=-20 + 6 * o(f, .35, 2), codo=-16 + 8 * o(f, .45, 2), muneca=-8 + 8 * o(f, .55, 2), abre=14, cierra=(-18 + 6 * o(f, .6, 2),) * 2 + (-10,))); p.update(boca(16 + 4 * o(f, .2, 2), 10, 34)); return esconde(p, f * PI2)
    return al.Compas(.80, 1.70, fases(.025), .54, e, cuerpo, {q: ((1 if q[0] == 'l' else -1) * .03, dict(l1=.08, r1=.08, l4=.06, r4=.06).get(q, 0)) for q in PATAS}, cuelga=(0, -24), pico=.38)
def clips(B):
    q0 = quieto(0); b0 = dict(q0, **{k + '_' + e: q0.get(k + '_' + e, 0.0) for k in PATAS for e in 'xyz'}, **{k + '_' + e: 0.0 for k in PATAS for e in ('ca', 'de', 'p')}); PE = dict(panza=(2.2, .30), panza_y=(2.0, .28), cabeza_p=(4.5, .5), cabeza_r=(3.5, .5)); L = []
    H = lambda n, dur, f, bucle=False, fps=24, **k: L.append(vivo(B, n, dur, f, bucle, fps, **k))
    def g(dur, claves, pasos=(), extra=None, base=b0): return ma.Gesto(dur, claves, pasos, base, extra=lambda p, t: (extra(p, t) or p) if extra else esconde(p, t))
    def tiembla(p, t, a, b, k=1.0, hz=17): w = S(a, a + .08, t) * (1 - S(b - .15, b, t)) * k; p['x'] = p.get('x', 0) + .012 * w * math.sin(PI2 * hz * t); p['alabeo'] = p.get('alabeo', 0) + .9 * w * math.sin(PI2 * hz * t + 1); p['cabeza_y'] = p.get('cabeza_y', 0) + 2.2 * w * math.sin(PI2 * hz * .8 * t); return p
    H('quieto', 5.0, quieto, True, 20)
    A, R_ = camina(), corre(); H('caminar', A.dur, A, True, 24, zancada=A.largo, ev=A.pisadas(round(A.dur * 24) / 24, ar.PISA)); H('correr', R_.dur, R_, True, 30, zancada=R_.largo, ev=R_.pisadas(round(R_.dur * 30) / 30, ar.PISA))
    # se alza sobre las cuatro de atrás con las de adelante abiertas y las manos crispadas
    ALZA = dict(cabeceo=-31, y=.33, z=-.30, pecho=7, panza=-8, cabeza_p=6, **par(1, .50, 2.62, -1.02, ca=128, de=110, p=-4), **par(2, .22, 1.42, .52, ca=86, de=70), **las(junta=-26, baja=-34, codo=-22, muneca=-34, abre=30, cierra=(-26, -30, -20)), **boca(24, 20, 58))
    def ruge(p, t): esconde(p, t, (0, .25, 9), (1, .30, 9), (2, .22, 9), (3, .28, 9)); tiembla(p, t, .75, 2.0, 1.0); m = S(.7, .8, t) * (1 - S(1.9, 2.1, t)); p['l1_y'] = p.get('l1_y', 0) + .10 * m * math.sin(PI2 * 2.6 * t); p['r1_y'] = p.get('r1_y', 0) + .10 * m * math.sin(PI2 * 2.6 * t + 1.6); p['panza_ey'] = 1 + .05 * m * math.sin(PI2 * 5 * t)
    H('rugir', 2.8, g(2.8, [(0, b0), (.32, dict(y=-.25, z=-.10, cabeceo=8, pecho=0, cabeza_p=14, **las(junta=30, baja=16, codo=10, muneca=20, cierra=(40, 40, 20)), **boca(0, 0, 0))), (.70, dict(ALZA, y=.42)), (.86, ALZA), (1.95, dict(ALZA, cabeceo=-29)), (2.36, dict(y=-.15, z=.04, cabeceo=5, pecho=0, panza=9, **pisa(1, z=.06), **pisa(2))), (2.52, dict(y=.01, cabeceo=-1)), (2.8, b0)], [('l3', .10, .30, .10, -.06, .08), ('r3', .14, .34, -.10, -.06, .08), ('l4', .18, .38, .06, -.10, .08), ('r4', .22, .42, -.06, -.10, .08), ('l3', 2.40, 2.56, 0, 0, .07), ('r3', 2.46, 2.62, 0, 0, .07), ('l4', 2.52, 2.68, 0, 0, .07), ('r4', 2.58, 2.74, 0, 0, .07)], ruge), peso=PE, ev=dict(ruge=.75, golpe=2.36))
    # te vio: se aplasta con las manos en la boca y se alza a medias
    MEDIA = dict(cabeceo=-15, y=.10, z=-.14, pecho=5, panza=-6, cabeza_p=2, **par(1, .30, 1.55, -.62, ca=70, de=56, p=-6), **las(junta=-10, baja=-24, codo=-26, muneca=-20, abre=20, cierra=(-22, -26, -16)), **boca(20, 14, 44))
    H('alerta', 1.2, g(1.2, [(0, b0), (.16, dict(y=-.24, z=-.06, cabeceo=7, cabeza_p=8, **las(junta=34, baja=-14, codo=-26, muneca=24, cierra=(34, 34, 14)), **boca(0, 0, 0))), (.26, dict(y=-.24)), (.46, dict(MEDIA, y=.15)), (.56, MEDIA), (.86, dict(l1_y=1.42, r1_y=1.62, cabeza_r=10)), (1.05, dict(y=-.08, z=0, cabeceo=3, pecho=0, **pisa(1))), (1.2, b0)]), peso=PE, ev=dict(alza=.46, golpe=1.05))
    # las dos lanzas: se echa atrás, las sube y las deja caer
    H('atacar_1', 1.1, g(1.1, [(0, b0), (.12, dict(y=-.14, z=-.10, cabeceo=6, **las(junta=30, baja=8, codo=0, muneca=16, cierra=(30, 30, 10)))), (.36, dict(y=.15, z=-.34, cabeceo=-21, pecho=6, panza=-12, cabeza_p=5, **par(1, -.16, 2.20, -.78, ca=66, de=40, p=-6), **las(junta=-14, baja=-26, codo=-20, muneca=-24, abre=20, cierra=(-20, -24, -14)), **boca(20, 14, 46))), (.44, dict(y=.17, z=-.30, **par(1, -.20, 2.34, -.60, ca=60, de=36, p=-6))), (.52, dict(y=-.17, z=.20, cabeceo=11, pecho=-3, panza=11, cabeza_p=-6, **par(1, -.36, .0, .34, ca=-10, de=-20, p=0), **las(junta=4, baja=10, codo=6, muneca=20, abre=8, cierra=(10, 10, 4)), **boca(12, 4, 26))), (.60, dict(y=-.13, cabeceo=8)), (.70, dict(y=-.16, z=.18, cabeceo=9)), (.86, dict(y=-.03, z=.06, cabeceo=1, panza=0, l1_x=-.10, l1_y=.42, l1_z=.10, r1_x=.10, r1_y=.26, r1_z=.12, **boca(5, 0, 10))), (1.1, b0)], [('l2', .34, .50, .06, .22, .14), ('r2', .37, .53, -.06, .22, .14), ('l3', .40, .56, .04, .16, .10), ('r3', .43, .58, -.04, .16, .10), ('l2', .74, .90, 0, 0, .10), ('r2', .80, .96, 0, 0, .10), ('l3', .86, 1.0, 0, 0, .08), ('r3', .92, 1.06, 0, 0, .08)]), peso=PE, ev=dict(golpe=.52))
    # el barrido: su pata izquierda pasa rasando por delante, de lado a lado
    H('atacar_2', 1.15, g(1.15, [(0, b0), (.14, dict(y=-.08, guinada=6, alabeo=-3)), (.36, dict(y=.05, z=-.10, x=-.10, guinada=21, alabeo=7, cabeceo=-7, cabeza_y=-16, panza_y=-12, l1_x=.96, l1_y=.86, l1_z=-1.10, l1_ca=26, l1_de=20, **las(junta=10, baja=-16, codo=-14, muneca=0, cierra=(0, 0, 0)), **boca(16, 10, 36))), (.42, dict(guinada=16, l1_x=.78, l1_y=.52, l1_z=-.50)), (.50, dict(y=-.10, x=.02, guinada=-3, alabeo=-2, cabeceo=2, cabeza_y=0, l1_x=-.30, l1_y=.26, l1_z=.34, l1_ca=16, l1_de=8)), (.58, dict(y=-.12, x=.08, guinada=-19, alabeo=-8, cabeza_y=12, panza_y=12, l1_x=-1.62, l1_y=.30, l1_z=.16)), (.68, dict(guinada=-21, l1_x=-1.66, l1_y=.38, l1_z=.02)), (.88, dict(y=.0, x=.02, guinada=-6, alabeo=0, l1_x=-.40, l1_y=.62, l1_z=.10, l1_ca=0, l1_de=0, **boca(6, 0, 12))), (1.02, dict(l1_x=-.05, l1_y=.12, l1_z=0)), (1.15, b0)], [('r2', .10, .26, -.10, .14, .10), ('r1', .16, .32, .10, -.16, .10), ('r1', .78, .94, 0, 0, .10), ('r2', .88, 1.04, 0, 0, .08)]), peso=PE, ev=dict(golpe=.50))
    # escupe: traga, la panza se le hincha y lo tira con todo el cuerpo
    def traga(p, t): a = S(.08, .40, t) - S(.48, .60, t); esconde(p, t); p.update(panza_ex=1 + .08 * a, panza_ey=1 + .10 * a, panza_ez=1 - .04 * a)
    H('lanzar', 1.1, g(1.1, [(0, b0), (.14, dict(y=-.12, z=-.08, cabeceo=4)), (.42, dict(y=.10, z=-.26, cabeceo=-18, pecho=6, panza=-10, cabeza_p=-10, **par(1, .10, .34, -.16), **las(junta=-6, baja=-20, codo=-16, muneca=-10, abre=22, cierra=(-14, -18, -10)), **boca(10, 0, 16))), (.52, dict(y=.0, z=.20, cabeceo=3, pecho=0, panza=11, cabeza_p=12, **las(junta=-16, baja=-6, codo=-10, muneca=-20, abre=34, cierra=(-24, -28, -20)), **boca(36, 30, 74))), (.66, dict(z=.16, **boca(30, 22, 62))), (.88, dict(z=.03, y=-.03, cabeza_p=0, **par(1, 0, .0, 0), **boca(8, 2, 16))), (1.1, b0)], [], traga), peso=PE, ev=dict(suelta=.54))
    # pare: ladea el pozo a su izquierda y se vuelca
    def pare(p, t):
        esconde(p, t); w = S(1.05, 1.35, t) * (1 - S(1.95, 2.25, t)); p['alabeo'] += 1.6 * w * math.sin(PI2 * 4.2 * t); p['bro_r'] = p.get('bro_r', 0) + 2.6 * w * math.sin(PI2 * 4.2 * t + 1); su = {}
        for i, (t0, zz) in enumerate(((1.12, .05), (1.24, -.24), (1.46, .16), (1.62, -.10))):
            if not t0 - .14 < t < t0 + 1.5: continue
            u = t - t0; ca = min(1, max(0, u / .30)); x = 1.12 + .42 * ca + 1.15 * max(0, u - .34); y = .52 - .46 * ca * ca + .05 * abs(math.sin(u * 19)) * (ca >= 1); z = -.46 + zz + .30 * math.sin(i * 2.1) * max(0, u - .3); g_ = ry(math.pi / 2 - .5 * math.sin(i * 2.1) + .3 * math.sin(u * 13)) @ rx(-1.2 * ca * (1 - ca) * 2) @ RB.T @ ry(-gr(CRIAS[i][0])); fi = S(1.02, 1.30, u); su[f'cria_{i + 1}'] = (v3(x, y + .03, z), g_, S(-.14, 0, u) * (1 - S(1.32, 1.5, u))); [p.__setitem__(f'cri{i}_{e}', 1 - .97 * fi * (1 - S(1.36, 1.5, u))) for e in ('ex', 'ey', 'ez')]
        for i, t0 in enumerate((1.12, 1.24, 1.46, 1.62)): p[f'cri{i}_y'] = min(p.get(f'cri{i}_y', 0), -.34 * S(t0 + 1.30, t0 + 1.34, t) * (1 - S(2.95, 3.15, t)))
        p['_sueltas'] = su
    VUEL = dict(y=-.36, x=.18, z=.04, alabeo=-27, bro_r=-25, cabeceo=5, guinada=-7, panza_r=-6, cabeza_y=26, cabeza_r=16, cabeza_p=4, **las(junta=-4, baja=-4, codo=-12, muneca=4, abre=16, cierra=(-6, -8, -4)), **boca(12, 6, 26))
    H('parir', 3.2, g(3.2, [(0, b0), (.40, dict(y=-.22, cabeceo=6, cabeza_p=10, **las(junta=32, baja=6, codo=-4, muneca=20, cierra=(34, 34, 12)))), (.62, dict(y=-.16, x=-.08, alabeo=6, bro_r=5, cabeceo=2)), (1.05, VUEL), (2.0, dict(VUEL, alabeo=-25)), (2.45, dict(y=-.08, x=-.05, alabeo=5, bro_r=4, bro_p=0, cabeceo=2, guinada=0, panza_r=0, cabeza_y=0, cabeza_r=0, cabeza_p=0)), (2.70, dict(y=-.04, x=0, alabeo=-1, bro_r=0)), (3.2, b0)], [('l2', .50, .70, .16, .10, .12), ('l3', .58, .78, .16, -.08, .12), ('r1', .66, .84, -.06, .06, .10), ('l2', 2.40, 2.58, 0, 0, .10), ('l3', 2.50, 2.68, 0, 0, .10), ('r1', 2.62, 2.78, 0, 0, .08)], pare), peso=dict(PE), ev=dict(ladea=.62, suelta=1.15, golpe=2.45))
    # teje: las dos patas de atrás sacan el hilo por turnos, y las manos siguen el punto como quien hace media
    def teje(f):
        q = PI2 * f; p = quieto(0); p.update(y=-.10 + .022 * math.sin(2 * q), z=.05, x=.03 * math.sin(q), cabeceo=-6 + 1.4 * math.sin(2 * q + .4), alabeo=2.2 * math.sin(q), guinada=2 * math.sin(q + 1), panza=11 + 3 * math.sin(2 * q), panza_y=5 * math.sin(q + .5), cabeza_p=13, cabeza_y=7 * math.sin(q), cabeza_r=6 * math.sin(q + 1)); pu = 11 * math.sin(8 * q); p.update(las(junta=25, baja=0, codo=-8, muneca=2, cierra=(26 + 16 * math.sin(8 * q), 26 + 16 * math.sin(8 * q + 1.4), 12 + 10 * math.sin(8 * q + 2)), l=dict(codo=-10 + pu, vira=10), r=dict(codo=-4 - pu, vira=10)))
        for k, s_, fa in (('l4', 1, 0.0), ('r4', -1, .5)): u = (f * 2 + fa) % 1; w = u / .5 if u < .5 else 1 - (u - .5) / .5; w = w * w * (3 - 2 * w); al_ = math.sin(math.pi * (u - .5) / .5) if u > .5 else 0; p.update({k + '_x': s_ * mez(-1.18, -.86, w), k + '_y': mez(.52, .10, w) + .22 * al_, k + '_z': mez(-.02, -.46, w) - .10 * al_, k + '_ca': mez(6, -6, w), k + '_de': mez(-20, 0, w)})
        p.update(hilo_mx=.0, hilo_my=-.50, hilo_mz=-.92); return esconde(p, q, (1, 1.0, 2.6))
    H('tejer', 2.5, teje, True)
    # heridas
    H('herido_f', .45, g(.45, [(0, b0), (.07, dict(z=-.16, y=.03, cabeceo=-10, guinada=6, cabeza_p=-14, **par(1, -.10, .50, -.30, ca=10), **las(junta=26, baja=-30, codo=-30, muneca=10, cierra=(20, 20, 0)), **boca(24, 16, 46))), (.20, dict(z=-.17, y=-.12, cabeceo=2, guinada=3, **par(1, -.04, .10, -.12))), (.45, b0)], [('l2', .04, .17, .04, -.14, .10), ('r3', .06, .19, -.04, -.12, .10), ('l2', .28, .42, 0, 0, .07), ('r3', .30, .43, 0, 0, .07)])); H('herido_b', .45, g(.45, [(0, b0), (.07, dict(z=.16, y=-.10, cabeceo=9, panza=16, guinada=-7, **par(4, -.12, .34, .22, ca=6), **las(junta=-10, baja=-20, codo=-10, abre=20, cierra=(-20, -20, -10)), **boca(24, 16, 46))), (.20, dict(z=.17, y=-.13, cabeceo=2, panza=-4, **par(4, -.03, .06, .08))), (.45, b0)], [('r2', .04, .17, -.04, .14, .10), ('l3', .06, .19, .04, .12, .10), ('r2', .28, .42, 0, 0, .07), ('l3', .30, .43, 0, 0, .07)]))
    def aturdido(f):
        q = PI2 * f; p = dict(x=.11 * math.sin(q), z=.06 * math.cos(q), y=-.26 + .030 * math.cos(2 * q), alabeo=-7 * math.sin(q + .5), cabeceo=4 + 3 * math.cos(q + .3), guinada=4 * math.sin(q - .6), panza=-4 + 4 * math.sin(q - 1), cabeza_r=20 * math.sin(q - .8), cabeza_p=12 + 4 * math.sin(2 * q)); p.update(las(junta=-4 + 6 * math.sin(q), baja=16 + 5 * math.sin(2 * q), codo=14, muneca=26, cierra=(4, 4, 0), l=dict(abre=8), r=dict(abre=-4))); p.update(boca(14 + 5 * math.sin(3 * q), 4, 26))
        for j, k in enumerate(PATAS): sg = 1 if k[0] == 'l' else -1; p[k + '_x'] = sg * .10; p[k + '_y'] = .10 * max(0, math.sin(2 * q + j * 2.3)) ** 3; p[k + '_p'] = 4 * math.sin(3 * q + j)
        for i in range(4): p[f'cri{i}_y'] = -.34; 
        return p
    H('aturdido', 2.0, aturdido, True)
    def vuela(p, t):
        esconde(p, t, (0, .12, 9), (1, .14, 9), (2, .10, 9), (3, .13, 9)); a = S(.30, .40, t) * (1 - S(.56, .64, t)); h = max(0.0, p.get('y', 0))
        for k in PATAS: ad = k[1] in '12'; sg = 1 if k[0] == 'l' else -1; p[k + '_y'] = p.get(k + '_y', 0) + a * (h + (.46 if ad else .26)); p[k + '_z'] = p.get(k + '_z', 0) + a * (.16 if ad else -.26); p[k + '_x'] = p.get(k + '_x', 0) - sg * .16 * a; p[k + '_ca'] = 20 * a; p[k + '_de'] = 14 * a
    H('salto', 1.15, g(1.15, [(0, b0), (.18, dict(y=-.34, z=-.14, cabeceo=-3, panza=6, **boca(8, 0, 10), **las(junta=20, baja=-10, codo=-20, cierra=(20, 20, 0)))), (.28, dict(y=-.37)), (.40, dict(y=.24, z=.10, cabeceo=-12, pecho=4, panza=-12, **boca(26, 18, 60), **las(junta=-14, baja=-30, codo=-20, muneca=-20, abre=26, cierra=(-24, -28, -16)))), (.50, dict(y=.28, z=.14, cabeceo=-3)), (.66, dict(y=-.24, z=.14, cabeceo=8, pecho=-2, panza=14)), (.74, dict(y=-.36, cabeceo=3)), (.90, dict(y=.02, z=.04, panza=0, **boca(6, 0, 10))), (1.02, dict(y=-.05)), (1.15, b0)], [], vuela), peso=PE, ev=dict(salta=.30, golpe=.66))
    del_pozo(B, H, g, b0, PE); muerte(B, H, b0); return L
def del_pozo(B, H, g, b0, PE):
    """Su presentación. Dormida es el pozo del pueblo: el brocal a ras del piso, la telaraña de la tapa al suelo y, abrazadas a la piedra, ocho raíces que no son raíces."""
    HON = -1.055; f0 = {1: (-.13, -1.12, -.26), 2: (-.47, -1.10, -.18), 3: (-.43, -1.12, .15), 4: (-.22, -1.10, .36)}; ABR = {}
    for i, (x, y, z) in f0.items(): ABR.update(par(i, x, y, z, ca=0, de=0, p={1: 6, 2: 3, 3: -4, 4: -6}[i]))
    DU = dict(hondo=1, y=HON, x=0, z=0, cabeceo=0, alabeo=0, guinada=0, panza=0, cabeza_p=26, cabeza_y=0, cabeza_r=0, panza_ex=1, panza_ey=1, panza_ez=1, velo_mx=0, velo_my=-.90 - HON, velo_mz=.06, velo_ex=ENC, velo_ey=ENC, velo_ez=ENC, **ABR, **las(junta=36, baja=-10, codo=-30, muneca=30, cierra=(40, 40, 16)), **boca(0, 0, 0))
    def dormida(f): q = PI2 * f; r = math.sin(2 * q - .5); p = dict(DU); p.update(y=HON + .010 * r, velo_ey=ENC * (1 + .012 * r)); esconde(p, 5 * f); [p.__setitem__(f'cri{i}_y', -.34) for i in range(4)]; p['cri0_y'] = -.34 + .30 * (S(.30, .38, f) - S(.60, .63, f)); p['cri2_y'] = -.34 + .32 * (S(.56, .62, f) - S(.86, .89, f)); p['l2_y'] += .012 * r; p['r4_y'] += .014 * math.sin(2 * q + 1); p['cri0_a'] = 40 * math.sin(3 * q); return p
    H('dormida', 6.0, dormida, True, 15)
    # despierta: tiembla, la tela se raja, las raíces se clavan de a una, y el pozo entero se levanta del piso con ella debajo
    b2 = dict(b0, **DU); T0 = {'r3': .62, 'l3': .74, 'r2': .86, 'l2': .98, 'r4': 1.12, 'l4': 1.22, 'l1': 1.40, 'r1': 1.52}; DE = dict(cabeceo=-26, y=.30, z=-.26, pecho=6, panza=-8, cabeza_p=5, **par(1, .50, 2.50, -1.0, ca=126, de=108, p=-4), **las(junta=-26, baja=-34, codo=-22, muneca=-34, abre=30, cierra=(-26, -30, -20)), **boca(24, 20, 58))
    def sale(p, t):
        for k, t0 in T0.items():
            u = S(t0, t0 + .30, t); sg = 1 if k[0] == 'l' else -1; x, y, z = f0[int(k[1])]; h = math.sin(math.pi * min(1, max(0, (t - t0) / .30))) ** .8
            if t < t0 + .32: p[k + '_x'] = sg * x * (1 - u); p[k + '_y'] = y * (1 - S(t0 - .06, t0 + .16, t)) + .50 * h; p[k + '_z'] = z * (1 - u); p[k + '_ca'] = p[k + '_ca'] * (1 - u) + 14 * h; p[k + '_de'] = p[k + '_de'] * (1 - u); p[k + '_p'] = p[k + '_p'] * (1 - u)
        tm = S(.12, .30, t) * (1 - S(1.50, 1.72, t)); p['x'] += .016 * tm * math.sin(PI2 * 13 * t); p['alabeo'] += 1.1 * tm * math.sin(PI2 * 11 * t + 1); p['bro_r'] = p.get('bro_r', 0) + 1.2 * tm * math.sin(PI2 * 12 * t); p['hondo'] = 1.0 if t < 1.95 else 0.0
        a = S(.95, 1.75, t); b = S(1.2, 1.95, t); e = ENC * (1 - S(1.95, 2.05, t)) + 1 * S(1.95, 2.05, t); p.update(velo_ex=e * (1 + .10 * a), velo_ez=e * (1 + .10 * a), velo_ey=max(.4, e * (1 - .97 * b)), velo_mx=-p['x'], velo_my=-.90 - p['y'] - .06 * b, velo_mz=.06 - p['z'])
        if t > 2.05: p.update(velo_ex=1, velo_ey=1, velo_ez=1, velo_mx=0, velo_my=0, velo_mz=0)
        esconde(p, t); w = S(2.0, 2.5, t); [p.__setitem__(f'cri{i}_y', -.34 * (1 - S(2.5 + .14 * i, 2.85 + .14 * i, t))) for i in range(4)]; m = S(2.42, 2.52, t) * (1 - S(3.30, 3.45, t)); p['x'] += .012 * m * math.sin(PI2 * 17 * t); p['alabeo'] += .9 * m * math.sin(PI2 * 17 * t + 1); p['cabeza_y'] = p.get('cabeza_y', 0) + 2.2 * m * math.sin(PI2 * 13 * t); p['l1_y'] += .10 * m * math.sin(PI2 * 2.6 * t); p['r1_y'] += .10 * m * math.sin(PI2 * 2.6 * t + 1.6)
    H('despertar', 4.2, g(4.2, [(0, b2), (.30, dict(y=HON + .02)), (.60, dict(y=HON - .01)), (1.45, dict(y=HON + .10, alabeo=2)), (1.90, dict(y=-.42, cabeceo=7, alabeo=-3, cabeza_p=18, **{k + '_' + e: 0.0 for k in PATAS for e in ('x', 'y', 'z', 'ca', 'de', 'p')})), (2.12, dict(y=-.16, cabeceo=3, alabeo=2, **par(1, .10, .30, -.10), **las(junta=20, baja=0, codo=-10, muneca=20, cierra=(30, 30, 10)))), (2.50, dict(DE, y=.38, alabeo=0)), (2.64, DE), (3.40, dict(DE, cabeceo=-24)), (3.78, dict(y=-.16, z=.04, cabeceo=5, pecho=0, panza=9, **pisa(1, z=.06))), (3.94, dict(y=.01, cabeceo=-1)), (4.2, b0)], extra=sale, base=b2), peso=dict(panza=(2.2, .30)), ev=dict(tiembla=.15, rompe=.95, alza=1.55, ruge=2.45, golpe=3.78))
def muerte(B, H, b0):
    """Se alza por última vez, cae, y el brocal que cargó toda la vida se le parte encima: un gajo cae a un lado, la tapa le pasa por la cabeza, y las dos terceras partes se van rodando. Ella se cierra despacio, y lo último que se abre es la mano."""
    E = B.E; T1 = 1.20; DUR = 5.0; sue = lambda a, b, d, e, w=0.0: {k + '_' + n: v for k in PATAS for n, v in dict(a=a, b=b, d=d, e=e, w=w * (1 if k[1] in '12' else -1)).items()}; b1 = dict(b0, **{k + '_s': 0.0 for k in PATAS}, **sue(22, 42, 20, 10, 4), cen_ex=1, cen_ey=1, cen_ez=1, cen_y=0, arco_p=0, arco_r=0)
    CA = dict(y=-.41, z=.02, x=-.06, cabeceo=-2, alabeo=8, pecho=0, panza=4)
    G = ma.Gesto(DUR, [(0, b1), (.10, dict(z=-.18, y=.04, cabeceo=-11, guinada=8, cabeza_p=-14, **las(junta=20, baja=-34, codo=-30, muneca=0, cierra=(-10, -10, -10)), **boca(28, 20, 56))), (.46, dict(cabeceo=-25, y=.24, z=-.26, pecho=6, guinada=-6, alabeo=-5, **par(1, .30, 1.90, -.80, ca=100, de=86), **las(junta=-26, baja=-34, codo=-22, muneca=-34, abre=30, cierra=(-26, -30, -20)))), (.74, dict(cabeceo=-23, y=.20, alabeo=6, guinada=5, cabeza_r=16, **par(1, .20, 1.60, -.60, ca=90, de=76))), (1.00, dict(y=-.16, cabeceo=-6, alabeo=4, **par(1, .20, .30, -.10, ca=10, de=0))), (T1, dict(CA, y=-.44, cabeceo=2, alabeo=8, cabeza_p=0, cabeza_r=6, **par(1, .24, 0, .10, ca=0, de=0), **las(junta=-10, baja=4, codo=22, muneca=-40, abre=22, cierra=(-20, -22, -14)), **boca(16, 26, 30))), (1.36, dict(CA, y=-.36, alabeo=10)), (1.56, dict(CA, cabeza_p=3, cabeza_r=10)), (2.3, dict(CA, alabeo=10, cabeza_p=-4, cabeza_r=-4, guinada=7, **boca(8, 22, 20))), (2.9, dict(CA, cabeza_p=2, cabeza_r=6)), (3.6, dict(CA, y=-.43, cabeza_p=5, cabeza_r=15, **boca(5, 24, 8))), (DUR, dict(CA, y=-.44, cabeza_p=6, cabeza_r=17, **boca(4, 24, 4)))], [('l2', .20, .36, .05, -.14, .12), ('r3', .28, .44, -.05, -.10, .12)], b1)
    def cuerpo(t):
        p = G(t); esconde(p, t, (0, .10, 99), (1, .16, 99), (2, .06, 99), (3, .12, 99))
        for j, k in enumerate(PATAS):      # las patas aflojan, y después se cierran cada una a su ritmo, con estertores
            r = ((j * 5) % 8) / 8; p[k + '_s'] = S(T1 - .10 + .10 * r, T1 + .30 + .16 * r, t); u = S(1.9 + .9 * r, 3.3 + .9 * r, t); te = sum(math.exp(-((t - c) / .05) ** 2) for c in (1.75 + .5 * r, 2.5 + .7 * r, 3.5 + .5 * r)); p[k + '_a'] += 26 * u + 9 * te; p[k + '_b'] += 70 * u - 22 * te; p[k + '_d'] += 26 * u; p[k + '_e'] += 18 * u
        m = S(2.0, 2.5, t) * (1 - S(3.35, 3.60, t)); tr = m * math.sin(PI2 * 7 * t); p['palpo_l_p'] += -34 * m + 2 * tr; p['palpo_l_d'] += -26 * m; p['palpo_l_dy'] += 10 * m; p['mano_l_p'] += 30 * m + 4 * tr      # la mano que se levanta y busca
        for j in (1, 2, 3): p[f'ded_l{j}'] += 30 * m * (.6 + .4 * math.sin(PI2 * 3 * t + j * 1.4)) - 14 * S(3.7, 4.6, t)
        a = S(1.35, 2.3, t); p.update(cen_ex=1 - .55 * a, cen_ez=1 - .55 * a, cen_y=-.30 * a); p['_quieta'] = S(T1, T1 + .15, t); return p
    X, R = _mundo(B, cuerpo(T1 - 1e-3)); X2, _ = _mundo(B, cuerpo(T1 - .05)); de = PIEZAS['V']; so = {}; bolas = [(lambda t: (-.06, .40 - .02 * min(1, max(0, t - T1)), .34), .40), (lambda t: (-.06, .40, -.66), .36)]
    for n, v0, w0, bo in (('trozo_1', (-1.55, 1.5, .30), (1.2, .9, 2.9), []), ('trozo_2', (1.9, .9, .15), (.3, -1.2, -2.6), bolas), ('trozo_3', (.12, 1.5, 1.75), (4.6, .8, .6), bolas), ('arco', (.75, 1.25, 1.35), (2.2, 1.1, -1.0), bolas)):
        i = E[n]; V = de[n] - E.a[i]; c = V.mean(0); vb = (X[i] - X2[i]) / .05 * .25; Xc, Rc = al.piso_plano(V - c, DUR - T1 + .001, X[i] + R[i] @ c, R[i], v3(v0) + vb, w0, 24, bolas=[(b[0] if not callable(b[0]) else (lambda t, f=b[0]: f(t + T1)), b[1]) for b in bo]); so[n] = (np.stack([x - r @ c for x, r in zip(Xc, Rc)]), Rc)
    def f(t):
        p = cuerpo(t)
        if t >= T1:
            u = min((t - T1) * 24, len(so['arco'][0]) - 1.0); a = int(u); b = min(a + 1, len(so['arco'][0]) - 1); w = u - a; p['_sueltas'] = {n: (x[a] * (1 - w) + x[b] * w, ma.slerp(r[a], r[b], w), 1.0) for n, (x, r) in so.items()}; Q, G_, _ = p['_sueltas']['arco']; po = Q + G_ @ (E.pos('cuelga_soga_1') - E.pos('arco')); al_ = po[1]; th = math.degrees(math.acos(np.clip((al_ - .12) / .62, -.2, 1))); la = S(.75, .10, al_); p['so_r'] = th * .75; p['so_p'] = -th * .5; p['ba_r'] = 20 * la
        return p
    H('morir_1', DUR, f, ev=dict(cae=T1, parte=T1 + .04, rueda=T1 + .5))
def _mundo(B, p):
    """Dónde queda cada hueso con esa postura: posición y giro en el mundo."""
    E = B.E; B.anota, B.anotaE = [], []; ra, Q = B.posar(p); O, R = np.empty((len(E), 3)), np.empty((len(E), 3, 3)); ex = {i: B.anota[-1][j] for j, (i, _) in enumerate(B.pistas)}
    for i in range(len(E)): f = E.p[i]; R[i] = Q[i] if f < 0 else R[f] @ Q[i]; O[i] = E.a[i] + ra + ex.get(i, 0) if f < 0 else O[f] + R[f] @ (E.a[i] - E.a[f] + ex.get(i, 0))
    return O, R
PIEZAS = {}      # (los puntos de cada pedazo del brocal y de la viga, para que caigan con su forma)
def piezas(E, L):
    P = cb.juntar([p for p in L if p.nombre in ('piedra', 'madera', 'roldana')]); PIEZAS['V'] = {n: P.V[P.H[:, 0] == E[n]] for n in ('trozo_1', 'trozo_2', 'trozo_3', 'arco')}; return PIEZAS

# ------------------------------------------------------------------ la ficha
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); L = {}
    def si(n, *a, **k): return ac(n, *a, **k) if n in K else None
    d = dict(id=ID, talla=1.0, alto=ALTO, peso=3.2, nota='La Madre del Pozo, jefa de la Guarida: 4,2 m de pata a pata. Una sola, sin variantes.', cortes=False, notaCortes='al morir corre morir_1 entero: el brocal se parte y rueda, y queda así',
        variantes=[dict(n='madre', grupos=[], peso=1)],
        cadenas=[dict(huesos=['cuelga_soga_1', 'cuelga_soga_2', 'cuelga_soga_3'], rigidez=5, peso=1.6, viento=.05, freno=.12, fija=True, nota='la soga con el balde: su vaivén ya viene calculado en cada clip'), dict(huesos=['tela_a_1', 'tela_a_2'], rigidez=12, peso=.3, viento=1.0, freno=.3), dict(huesos=['tela_b_1', 'tela_b_2'], rigidez=12, peso=.3, viento=1.0, freno=.3)],
        luces=dict(luz_pozo=dict(color=[2.3, .80, .19], alcance=8, llama=0, nota='la ceniza tibia del fondo: sale para arriba y alumbra la viga, las crías y el piso de alrededor')), mira=dict(huesos=dict(lomo_2=.06, cabeza=.30), giroMax=42, alzaMax=22),
        acciones=dict(quieto=si('quieto', .3, nota='se frota las manos'), espera=[q for q in (si('tejer', .4, cada=[9, 20], veces=[1, 2], nota='teje con las patas de atrás'),) if q], alerta=si('alerta', .15), atacar=[q for q in (si('atacar_1', .08, nota='las dos patas de adelante como lanzas (golpe)'), si('atacar_2', .08, nota='barrido de su pata izquierda (golpe)')) if q], lanzar=si('lanzar', .08, nota='escupe (suelta)'), salto=si('salto', .08), parir=si('parir', .15, nota='ladea el pozo y se vuelca (suelta: ahí salen las arañas de verdad)'), rugir=si('rugir', .15, nota='evento ruge'), tejer=si('tejer', .3),
            dormir=si('dormida', .0, sale='despertar', nota='bucle: el pozo del pueblo hundido en telaraña'), despertar=si('despertar', .0, nota='su presentación: sigue a dormida desde cualquier momento y termina en quieto. Eventos tiembla, rompe, alza, ruge'), herido=dict(frente=si('herido_f', .05), espalda=si('herido_b', .05)), aturdido=si('aturdido', .2), morir=[q for q in (si('morir_1', .1, queda=True, nota='eventos cae, parte (el brocal se abre), rueda'),) if q]),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.2), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.2)], mezclaMarchas=.18); d['acciones'] = {k: q for k, q in d['acciones'].items() if q}; return d
HUESOS = ['pelvis', 'lomo_2', 'cabeza', 'quel_l', 'colm_r', 'mano_l', 'dedos_r_1', 'panza_1', 'panza_2', 'brocal', 'trozo_1', 'trozo_2', 'trozo_3', 'arco', 'roldana', 'cuelga_soga_3', 'luz_pozo', 'cria_1', 'velo'] + [f'pata_{k}_{j}' for k in PATAS for j in (1, 2, 3, 4)]
CLIPS = ['quieto', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'lanzar', 'salto', 'parir', 'tejer', 'rugir', 'herido_f', 'herido_b', 'aturdido', 'dormida', 'despertar', 'morir_1']
def exportar(E, L):
    piezas(E, L); K = clips(bicho(E)); d = ficha(E, {k['n']: k for k in K}); al.guarda(f'{cb.SALIDA}/{ID}.c3d', ID, ALTO, cb.juntar(L), E, K, extra=dict(cadenas=d['cadenas'], peso=d['peso'], mira=d['mira'], luces=d['luces'])); cb.escribir_ficha(ID, d); return al.comprobar(ID, HUESOS, CLIPS, tope=2048, perdona=('pesa más de 900',))


if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos', sum(v[0] for v in r.values()), 'triángulos', sum(v[1] for v in r.values()), 'la liviana'); print({k[1]: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])}); lej = 'lejos' in sys.argv
        if lej: P.T = P.T2
        if q == 'ver': I = [cb.foto(P, az, el, 170, (900, 620), (0, .95, 0), 2, 'taller') for az, el in ((25, 30), (0, 18), (150, 30), (90, 24))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/re_ver.png')
        else: I = [cb.foto(P, az, el, pp, (820, 620), ce, 2, 'taller') for az, el, pp, ce in ((0, 16, 520, (0, .80, .95)), (40, 24, 480, (0, .85, .85)), (20, 36, 330, (0, 1.4, -.45)), (150, 30, 330, (0, 1.4, -.45)))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/re_cerca.png')
    if q == 'clips':
        P = cb.juntar(L); piezas(E, L); K = {k['n']: k for k in clips(bicho(E))}; cu = [n for n in sys.argv[2].split(',') if n in K] or list(K); az = float(sys.argv[3]) if len(sys.argv) > 3 else 35; el = float(sys.argv[4]) if len(sys.argv) > 4 else 24; nc = int(sys.argv[5]) if len(sys.argv) > 5 else 8; F = []
        for n in cu:
            k = K[n]; m = len(k['q']) - 1; h = al.mas_hondo(E, P, k, None, 3)
            if h[0] < -.03: print('  se hunde', n, h)
            if n in ('caminar', 'correr'): print('  resbala', n, al.patina(E, k, bicho(E), camina() if n == 'caminar' else corre()))
            F.append(al.tira(P, E, k, [int(round(i * m / (nc if k['bucle'] else nc - 1))) for i in range(nc)], az=az, el=el, ppm=62, tam=(330, 236), centro=(0, 1.05, 0), col=nc))
        cb.guardar(np.concatenate(F), cb.TMP + '/re_clips.png'); print({n: (round(k['dur'], 2), len(k['q'])) for n, k in K.items()}, sum(len(k['q']) for k in K.values()), 'cuadros')
    if q == 'exportar': sys.exit(0 if exportar(E, L) else 1)
    if q == 'comprobar': sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, tope=2048, perdona=('pesa más de 900',)) else 1)
