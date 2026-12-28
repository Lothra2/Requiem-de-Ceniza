"""La Madre del Pozo, jefa de la Guarida. Creció adentro del pozo del pueblo y cuando salió se trajo el brocal puesto, como un cangrejo ermitaño: la viga torcida, la roldana, la soga y el balde le siguen colgando. Adentro ya no hay agua: hay ceniza tibia, y las crías se asoman.
Es la misma araña de pozo a otra escala (esqueleto, ojos y marchas de `aranas.py`), con patas como troncos y ropa de vieja: el pañolón de seda atado debajo de la viga, con las monedas de los deseos cosidas en la frente, y los palpos que son dos manos de anciana que nunca se quedan quietas.
    $PY arana_reina.py ver | cerca | clips <nombres|todos> [lado] [alto] | exportar | comprobar      ('misma' no la vuelve a esculpir)
Todo en el grupo 0: hay una sola Madre. El brocal ya viene rajado en tres pedazos (trozo_1 las dos terceras partes, trozo_2 el gajo de su izquierda, trozo_3 la tapa de adelante): al morir se parte y rueda.
"""
import sys, math, pickle, os, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, aranas as ar
from comun_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa
from comun_alimanas import capa, tono, UP
from aranas import PI2, S, o, PATAS, cara, esp
ID = 'arana_reina'; ALTO = 2.10; KM = 3.2

M = ar.Medidas(KM, cadera={1: (.25, .77, .38), 2: (.32, .76, .18), 3: (.33, .76, -.04), 4: (.27, .78, -.24)}, pie={1: (1.02, 0, 1.72), 2: (2.02, 0, .80), 3: (2.00, 0, -.64), 4: (1.30, 0, -1.92)}, tramos=(.98, .68, .72, .32), factor={1: .92, 2: 1.0, 3: 1.0, 4: 1.08},
    cana={1: -70, 2: -72, 3: -73, 4: -70}, dedo={1: -48, 2: -50, 3: -50, 4: -48}, pelvis=(0, .86, -.16), pecho=(0, .85, -.06), cabeza=(0, .84, .50), panza=((0, .90, -.24), (0, .92, -.74)), quelicero=(.10, .74, .88), colmillo=(.12, .50, 1.03), palpo=((.17, .69, .80), (.33, .66, 1.00), (.215, .60, 1.23)))
C = {k: hexa(v) for k, v in dict(corteza='#5b5044', corteza2='#7a6c59', carbon='#2b2521', negra='#120f0e', ceniza='#968c78', hueso='#c6b998', musgo='#3f4a22', musgo2='#65733a', piedra='#8d8575', piedra2='#aaa08a', piedra3='#6c675b', mortero='#241f1b', seda='#b9b29d', seda2='#857d6b', mugre='#544a3b', piel='#b39c80', piel2='#8a6d58', roja='#7d4a3d', una='#2a1d16', vino='#4a2420', colmillo='#170e0b', ojo='#e4e39a', ciego='#aab3a2',
    madera='#6a5440', madera2='#8a7258', hierro='#4a4440', oxido='#7a4a2c', soga='#a08a5e', oro='#d9a94a', cinta='#7e2a22', brasa='#ff8a30', brasa2='#ffc060', ceniza2='#4a4039', panza='#5a5544', bilis='#4c5228').items()}

# ------------------------------------------------------------------ el pecho, la cabeza y la panza
def pecho(b):
    b.huevo((0, .84, .20), (.42, .19, .50), k=.06, n='caparazon'); b.huevo((0, .87, .70), (.275, .195, .30), k=.10, n='cefalo'); b.huevo((0, .955, .86), (.215, .060, .090), k=.06, n='ceja')
    b.huevo((.150, .815, .90), (.095, .085, .100), k=.05, par=True, n='carrillo'); b.huevo((0, .67, .24), (.22, .12, .42), k=.06, n='esternon'); b.huevo((0, .66, .74), (.13, .09, .15), k=.06, n='labio')
    for z, zz in ((.30, .56), (.22, .32), (.12, .06), (.04, -.18)): b.tubo([(.02, 1.03, z), (.20, 1.00, mez(z, zz, .5)), (.40, .86, zz)], (0, 0), op='surco', am=.030, k=.040, par=True, n='surco')
    b.huevo((0, 1.03, .14), (.030, .045, .09), k=.04, op='-', n='hoyo')
    for i in (1, 2, 3, 4): h = v3(M.cadera[i]); b.hueso(h * [.42, 1, .92] + v3(0, -.03, .01), h + v3(.05, .03, 0), .120, .125, k=.05, par=True, n='coxa')
    b.hueso((0, .85, -.14), (0, .90, -.36), .13, .20, k=.08, n='pedicelo')
    for x, y in ((.05, .985), (.16, .965)): b.tubo([(x, y, .945), (x * 1.5, y - .035, .965), (x * 1.9, y - .10, .955)], (0, 0), op='surco', am=.012, k=.016, par=True, n='arruga')
def pinta_pecho(V, N, hon):
    n1, n2 = ru(V, 5.0, 3, 1), ru(V, 15, 2, 4); X = np.abs(V[:, 0]); y, z = V[:, 1], V[:, 2]; arr = sua(-.1, .75, N[:, 1]); c = tono(len(V), C['carbon']); c = capa(c, C['corteza'], .80 * arr * (.75 + .6 * n1)); c = capa(c, C['ceniza'], .60 * arr * np.clip(hon * 1.4, 0, 1)); c = capa(c, C['negra'], .85 * np.clip(-hon * 1.5, 0, 1)); c = capa(c, C['musgo'], .85 * arr * sua(.05, .35, n1 + .3 * n2) * sua(.62, .40, z)); c = capa(c, C['musgo2'], .5 * arr * sua(.25, .5, n1 + .4 * n2) * sua(.62, .40, z))
    fa = sua(.80, .92, z) * sua(.70, .80, y); c = capa(c, C['negra'], .55 * fa); c = capa(c, C['roja'] * .55, .50 * fa * sua(-.1, .4, n2)); c = capa(c, C['negra'], .7 * sua(.0, -.6, N[:, 1])); return np.clip(c * (1 + .12 * n1 + .10 * n2)[:, None], 0, 1), np.stack([np.clip(.58 + .12 * n1 - .20 * fa, .2, .9), 0 * y, .05 + 0 * y, 0 * y], 1)
def panza(b):
    b.huevo((0, .90, -.66), (.55, .40, .64), k=.05, n='panza'); b.huevo((0, .72, -.78), (.43, .28, .50), k=.12, n='panza'); b.hueso((0, .86, -.16), (0, .90, -.40), .13, .24, k=.10, n='panza')
    for a in (-60, -25, 10, 45, 80): b.tubo([(.60 * math.sin(gr(t)), .62 + .36 * math.cos(gr(t)) * .3, -.68 - .62 * math.sin(gr(a + 5 * math.sin(t))) * .9) for t in (-95, -50, 0, 50, 95)], (0, 0), op='surco', am=.030, k=.045, n='pliegue')
    for x, y in ((0, .10), (.09, -.03), (-.09, -.03)): b.hueso((x, .64 + y, -1.22), (x * 1.3, .60 + y, -1.38), .055, .030, k=.04, n='hilera')
def quelicero(b): b.hueso((.10, .77, .86), (.125, .62, 1.01), .112, .105, k=.04, n='quel'); b.hueso((.125, .62, 1.01), (.125, .51, 1.03), .100, .070, k=.04, n='quel'); b.tubo([(.15, .78, .96), (.18, .65, 1.10), (.16, .54, 1.11)], (0, 0), op='surco', am=-.014, k=.03, n='quel'); b.tubo([(.07, .74, 1.00), (.09, .62, 1.11), (.10, .53, 1.10)], (0, 0), op='surco', am=.014, k=.02, n='quel')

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
                V, N, T, T2, cq = sillar(u0 + .7, u1 - .7, .475, .655 + d.uniform(-.008, .010), j * HIL + .004, (j + 1) * HIL - .004, .022, d, 'z' if j < 2 else 'z', d.uniform(-.010, .012), d.uniform(-.03, .03)); c = pinta_piedra(V, N, cq, d, .20 - .16 * j)
                if t == 'trozo_1' and j == 1 and abs(u0 % 360 - 330) < 38: c = capa(c, C['piedra2'], .5)
                mete(t, V, N, T, T2, c)
    for t, x0, x1, y in (('trozo_3', -29, 29, 0), ('trozo_2', 31, 89, 0), ('trozo_2', 91, 149, .012), ('trozo_1', 151, 196, 0), ('trozo_1', 238, 283, .006), ('trozo_1', 285, 330, -.006)):      # la tapa gastada (a la de atrás le falta una piedra)
        V, N, T, T2, cq = sillar(x0, x1, .445, .705 + d.uniform(-.012, .012), 3 * HIL + .004 + y, TAPA + y, .030, d, '+yz', 0, d.uniform(-.03, .03)); mete(t, V, N, T, T2, pinta_piedra(V, N, cq, d, .06, C['piedra2'] * .95))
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
        if len(P) >= 34: break
    V, N, T, c = [], [], [], []
    for q, s in P: n = 6; g = d.uniform(0, 6); k = len(V); f = lambda r, h: [bro(q + v3(r * math.sin(g + i * PI2 / n) * d.uniform(.85, 1.12), y + h, r * math.cos(g + i * PI2 / n) * d.uniform(.85, 1.12))) for i in range(n)]; V += f(s, .006) + f(s * .62, .040 + .018 * d.uniform()) ; N += [uni(RB @ (UP * .5 + v3(math.sin(g + i * PI2 / n), 0, math.cos(g + i * PI2 / n)))) for i in range(n)] + [RB @ UP] * n; T += [t for i in range(n) for t in ((k + i, k + (i + 1) % n, k + n + (i + 1) % n), (k + i, k + n + (i + 1) % n, k + n + i))] + [(k + n, k + n + i, k + n + i + 1) for i in range(1, n - 1)]; c += [C['ceniza2'] * .55 + C['brasa'] * .16] * n + [C['ceniza2'] * d.uniform(.8, 1.5)] * n
    V, N, T = np.array(V), np.array(N), np.array(T, np.int32); m = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T].mean(1)).sum(1) < 0; T[m] = T[m][:, ::-1]; em = np.tile([.10] * 6 + [0] * 6, len(P)); L.append(cb.Trozo(V, N, T, np.array(c), al.brillo(em, .95), *cb.pegado(len(V), E['ceniza']), 0, 0, nombre='terron')); return L

# ------------------------------------------------------------------ la viga, la roldana, la soga, el balde y las cintas
PO = dict(l0=(.50, .40, .30), l1=(.47, 1.12, .34), r0=(-.50, .40, .28), r1=(-.57, .97, .34), v0=(-.76, .98, .345), v1=(1.10, 1.225, .33), ro=(.90, 1.045, .335))
def viga(E):
    L = []; d = np.random.default_rng(3); g = lambda k: bro(PO[k]); h = E['arco']
    def palo(a, b, an, alt, giro=0.0, canto=.016, nombre='madera', tinte=1.0):
        V, N, T, T2, cq = al.madero(a, b, an, alt, canto, giro, lejos='xy', dado=d, tosco=.004); n1 = ru(V, 9, 2, 5); c = capa(tono(len(V), C['madera']), C['madera2'], sua(-.1, .9, N[:, 1])) * tinte; c = capa(c, C['negra'], .45 * sua(.1, .5, n1)); c = capa(c, C['musgo'], .5 * sua(.2, .5, ru(V, 5, 2, 8)) * sua(.2, .9, N[:, 1])); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.85, 0, 0, 0), *cb.pegado(len(V), h), 0, 0, T2=T2, nombre=nombre))
    palo(g('l0'), g('l1'), .095, .090); palo(g('r0'), g('r1'), .095, .090, .15); palo(g('v0'), g('v1'), .105, .115, .06, tinte=1.08); palo(bro((.49, .86, .315)), bro((.76, 1.15, .325)), .055, .055, tinte=.9)      # (el puntal del voladizo)
    for q, e in ((bro((.475, 1.10, .34)), 1), (bro((-.565, .99, .34)), -1)):      # las ataduras de soga
        for j in range(3): c0 = q + RB @ v3(0, .055 * (j - 1), 0); V, N, T = cb.anillo(c0, RB @ UP, .082, .082, .034, .016, 8, (0, 0, 1)); p = cb.Trozo(V, N, T, C['soga'] * d.uniform(.75, 1.0), (.8, 0, .1, 0), *cb.pegado(len(V), h), 0, 0, nombre='atadura'); p.T2 = cb.colapsa(V, N, T, 14) if j == 1 else p.T[:0]; L.append(p)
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
        a = E.pos(f'tela_{n}_1'); b = E.pos(f'tela_{n}_2'); la = np.linalg.norm(b - a) * 2; f = uni(b - a); e = uni(np.cross(f, (0, 0, 1) if k else (.4, 0, 1))); red = [[a + f * la * w + e * .085 * (i / 2 - .5) * (1 + .25 * w) + np.cross(e, f) * .022 * math.sin(4 * w + i) + f * (.05 if (w > .95 and i == 1) else 0) * -1 for i in range(3)] for w in np.linspace(-.04, 1, 6)]; V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 5], [0, 2]); w2 = sua(.35, .70, uv[:, 1]); c = capa(tono(len(V), C['cinta']), C['mugre'], .6 * sua(.4, 1, uv[:, 1] + .4 * ru(V, 9, 2, 3))) * (1 if k else 1.15); L.append(cb.Trozo(V, N, T, np.clip(c, 0, 1), (.85, 0, .6, 0), np.tile([E[f'tela_{n}_1'], E[f'tela_{n}_2'], 0, 0], (len(V), 1)), np.stack([1 - w2, w2, 0 * w2, 0 * w2], 1), 0, 0, 1, T2=T2, nombre='cinta'))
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
            L += ar.ojo(E, P(.082, .062, s * .024), .0170 * k, F[2] + F[0] * .4 * s + F[1] * .4, '#e4e39a', .42, f'cria_{i + 1}', lejos=1.25, filas=3, gajos=5)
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
    """El pañolón: v de 0 (atado al brocal) a 1 (la frente), u de -1 a 1 a lo ancho. Tirante en la joroba, suelto a los lados de la cara."""
    ye = np.interp(v, [0, .3, .6, .85, 1], [1.250, 1.170, 1.110, 1.085, 1.050]); z = np.interp(v, [0, .3, .6, .85, 1], [.135, .36, .61, .80, .925]); a = np.interp(v, [0, .35, .7, 1], [.44, .40, .345, .325]); b = np.interp(v, [0, .35, .7, 1], [.26, .27, .29, .30]); A = gr(np.interp(v, [0, .5, .72, 1], [52, 60, 112, 126])); g = u * A
    x = a * math.sin(g) if abs(g) < gr(90) else a * (1 + .10 * (abs(g) - gr(90))) * math.copysign(1, g); y = ye - b * (1 - math.cos(g)) if abs(g) < gr(90) else ye - b - (abs(g) - gr(90)) * b * 1.15; pli = .012 * math.sin(u * 17 + 3 * v) * (.3 + .7 * abs(u)); return v3(x * (1 + pli * 2), y + pli, z + .03 * math.cos(g) * (v > .9) - .10 * max(0, abs(u) - .55) * sua(.6, 1, v))
def panolon(E):
    L = []; nu, nv = 21, 9; vs = np.linspace(0, 1, nv); red = [[lomo_panolon(u, v) for u in np.linspace(-1, 1, nu)] for v in vs]; d = np.random.default_rng(4)
    for i in range(nu): red[-1][i] = red[-1][i] + v3(0, 0, .022 * ((i * 5) % 3 - 1)) * (abs(i / 10 - 1) > .5)
    V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 6, 8], [0, 2, 4, 7, 10, 13, 16, 18, 20]); s = 1 if (N * (V - v3(0, .8, .5))).sum() > 0 else -1; N = N * s; T, T2 = (T, T2) if s > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); c = seda_col(V, uv, -.12); bor = np.minimum(sua(.80, 1.0, uv[:, 1]), 1); c = capa(c, C['mugre'], .55 * sua(.2, .5, ru(V, 5, 2, 12))); c = capa(c, C['mugre'] * .8, .55 * sua(.75, 1.0, np.abs(uv[:, 0] * 2 - 1)))
    w = sua(.30, .75, uv[:, 1]); w0 = sua(.22, .0, uv[:, 1]); H = np.tile([E['lomo_2'], E['cabeza'], E['brocal'], 0], (len(V), 1)); W = np.stack([(1 - w) * (1 - w0), w * (1 - w0), w0, 0 * w], 1); L.append(cb.Trozo(V, N, T, c, (.85, 0, .40, 0), H, W, 1, 0, T2=T2, nombre='panolon'))
    # las monedas de los deseos, cosidas en la frente
    for k, u in enumerate(np.linspace(-.52, .52, 9)):
        p = lomo_panolon(u, .985) + v3(0, -.012, .030); g = u * gr(118); no = uni(v3(math.sin(g) * .8, .22 + .10 * math.sin(k * 2.2), 1)); F = cb.eje(no); r = .0390 * (1 + .10 * math.sin(k * 3.1)); n = 7; an = np.arange(n) * PI2 / n + k; V = np.array([p + no * .010] + [p + (F[0] * math.cos(a) + F[1] * math.sin(a)) * r for a in an]); T = np.array([(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], np.int32); g_ = np.cross(V[T[0, 1]] - V[0], V[T[0, 2]] - V[0]) @ no; T = T if g_ > 0 else T[:, ::-1].copy(); c = tono(n + 1, C['oro']) * (.75 if k in (2, 7) else 1.05); c[1:] *= .72; c = capa(c, hexa('#5c7a5a'), .55 if k in (2, 7) else 0.0); L.append(cb.Trozo(V, uni(np.concatenate([[no], no + (V[1:] - p) / r * .55])), T, c, (.32, .85, 0, .0), *cb.pegado(n + 1, E['cabeza']), 1, 0, nombre='moneda'))
    # flecos a los lados de la cara
    P, D, la = [], [], []
    for u in np.r_[np.linspace(-1, -.80, 6), np.linspace(.80, 1, 6)]:
        for v in (.80, .90, .99): P.append(lomo_panolon(u, v)); D.append(uni(v3(.10 * np.sign(u), -1, .08) + d.normal(0, .12, 3))); la.append(d.uniform(.07, .16))
    V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .040, None, 2); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['seda2']), C['mugre'], pu), (.85, 0, .5, 0), *cb.pegado(len(V), E['cabeza']), 1, 0, T2=T2, nombre='fleco')); return L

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
        V, N, T, T2, ix, an = al.manga(Q, R, 5, None, [0, 2, 4, 6], 2, False, gira=.3); u = ix / 6; c = capa(tono(len(V), C['piel']), C['roja'], .45 * sua(.25, .33, u) * sua(.42, .34, u) + .45 * sua(.58, .66, u) * sua(.75, .67, u)); c = capa(c, C['piel2'], .5 * sua(.5, 1, u)); pi.append((V, N, T, T2, c, f'dedo{bone}', u)); e = uni(Q[-1] - Q[-2]); V, N, T = cb.cono(p - e * .012, p + e * .070 + v3(0, 0, -.012), .0150, 4, curva_=v3(0, 0, .010)); pi.append((V, N, T, T, tono(len(V), C['una']), f'una{bone}', None))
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
ANILLOS = [(a, b, r / KM, q / KM, l) for a, b, r, q, l in ((0, .00, .118, .122, 1), (0, .07, .104, .110, 0), (0, .16, .124, .136, 1), (0, .31, .132, .144, 0), (0, .46, .126, .136, 1), (0, .61, .112, .120, 0), (0, .77, .100, .105, 1), (0, .89, .100, .104, 0), (0, .955, .118, .124, 1), (1, .035, .128, .132, 0), (1, .11, .114, .118, 1), (1, .21, .092, .096, 0), (1, .40, .100, .108, 1), (1, .60, .092, .098, 0), (1, .80, .080, .084, 1), (1, .93, .088, .092, 0), (2, .04, .092, .096, 1), (2, .13, .070, .074, 0), (2, .34, .074, .078, 1), (2, .60, .066, .070, 0), (2, .84, .060, .062, 1), (2, .96, .066, .068, 0), (3, .08, .064, .066, 1), (3, .28, .052, .054, 0), (3, .55, .046, .048, 1), (3, .84, .032, .032, 0))]
def corteza(l, i): return lambda s, an: 1 + .085 * np.asarray(ru(np.stack(np.broadcast_arrays(np.cos(an) * 1.0, np.sin(an) * 1.0, s * 5.0 + i * 3.1 + (l == 'r') * 7), -1).reshape(-1, 3), 1.9, 2, 11)).reshape(np.broadcast(s, an).shape) * 2.0
def pinta_pata(tr, t, arr, V, N):
    u = tr + t; n1, n2 = ru(V, 6.5, 3, 7), ru(V, 17, 2, 9); an = lambda a, b, w=.04: sua(a - w, a + w, u) * sua(b + w, b - w, u); c = capa(tono(len(V), C['corteza']), C['corteza2'], sua(-.1, .5, n1)); c = capa(c, C['carbon'], .85 * sua(.22, .02, u)); c = capa(c, C['carbon'], .55 * sua(.05, .4, n2)); c = capa(c, C['hueso'], .88 * an(.93, 1.11, .025)); c = capa(c, C['carbon'], .85 * an(1.38, 1.60)); c = capa(c, C['hueso'], .70 * an(1.93, 2.06, .025)); c = capa(c, C['ceniza'], .55 * an(2.12, 2.70)); c = capa(c, C['negra'], .85 * sua(3.0, 3.35, u))
    mu = sua(.05, .55, arr) * sua(-.12, .22, n1 + .4 * n2) * (an(.10, .86) + an(1.16, 1.40) + .55 * an(1.62, 1.9)); c = capa(c, C['musgo'], .92 * np.clip(mu, 0, 1)); c = capa(c, C['musgo2'], .62 * np.clip(mu, 0, 1) * sua(.0, .4, n2 + .3 * arr)); c = c * (1 + .16 * sua(.1, .9, arr) - .42 * sua(-.1, -.9, arr))[:, None]; return np.clip(c * (1 + .14 * n2)[:, None], 0, 1), np.stack([.78 + .10 * n1, 0 * t, .04 + 0 * t, 0 * t], 1)
def patas(E):
    L = []; d = np.random.default_rng(21)
    for l in 'lr':
        for i in (1, 2, 3, 4):
            p, Q = ar.pata(E, M, l, i, pinta_pata, 0, 1.0, 10, ANILLOS, .026, .010, .035, pellizca=corteza(l, i)); L.append(p); pa = int(p.parte[0])
            li = [(0, d.uniform(.30, .42), d.uniform(60, 100) * d.choice([-1, 1]), .15, .032, .8), (0, d.uniform(.62, .74), d.uniform(-40, 40), .16, .032, .8), (1, .28, d.uniform(20, 60), .17, .034, .9), (1, .50, d.uniform(-70, -20), .18, .034, .9), (1, .74, d.uniform(10, 60), .16, .032, 1.0), (2, .20, d.uniform(-60, 0), .15, .030, 1.0), (2, .44, d.uniform(0, 70), .14, .030, 1.1), (2, .70, d.uniform(-60, 60), .12, .028, 1.1), (1, .60, 180 + d.uniform(-40, 40), .14, .030, .8), (2, .30, 180 + d.uniform(-40, 40), .12, .028, .9)]; L.append(ar.plantar(Q, li, C['negra'] * 1.8, pa, 0, 2))
            # el musgo largo que le cuelga del muslo y las piedras del pozo que se le metieron en la carne
            P, D, la, H, W = [], [], [], [], []
            for _ in range(9): tr, t = (0, d.uniform(.2, .8)) if d.random() < .7 else (1, d.uniform(.15, .4)); c, dd, lo, no, r, h, we = ar.en_pata(Q, tr, t); an = gr(d.uniform(35, 100) * d.choice([-1, 1])); f = lo * math.cos(an) + no * math.sin(an); P.append(c + f * r * .92); D.append(uni(f * .5 + v3(0, -1, 0))); la.append(d.uniform(.09, .19)); H.append(h); W.append(we)
            V, N, T, T2, cu, pu = al.puas(P, D, np.array(la), .060, None, 2); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['musgo']), C['musgo2'], pu), (.9, 0, .25, 0), np.array(H)[cu], np.array(W)[cu], pa, 0, T2=T2, nombre='musgo'))
            for tr, t, an, s in ((0, d.uniform(.22, .34), d.uniform(-60, 60), .085), (0, d.uniform(.48, .66), d.uniform(-70, 70), .070), (1, d.uniform(.24, .44), d.uniform(-50, 50), .060)):
                c, dd, lo, no, r, h, we = ar.en_pata(Q, tr, t); an = gr(an); f = lo * math.cos(an) + no * math.sin(an); F = cb.eje(uni(f + d.normal(0, .25, 3)), dd + d.normal(0, .3, 3)); V, N, T, T2, cq = al.bloque((s * d.uniform(.8, 1.2), s * d.uniform(.55, .8), .050), lambda P, F=F, c=c, f=f, r=r: c + f * (r * .82) + P @ F, .016, '+zxy' if s > .08 else '+z', d, .004); k = np.argsort(-we)[:1]; L.append(cb.Trozo(V, N, T, pinta_piedra(V, N, cq, d, -.05), (.88, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), pa, 0, T2=T2, nombre='piedra_pata'))
            # las dos uñas con que se clava
            for s in (1, -1): c, dd, lo, no, r, h, we = ar.en_pata(Q, 3, .82); a = c + no * .020 * s; V, N, T = cb.cono(a, a + dd * .115 + no * .035 * s, .026, 4, curva_=lo * .022); L.append(cb.Trozo(V, N, T, C['colmillo'], (.35, 0, 0, 0), np.tile(h, (len(V), 1)), np.tile(we, (len(V), 1)), pa, 0, T2=T[::2], nombre='una_pata'))
    return L

# ------------------------------------------------------------------ el velo de telaraña de cuando duerme (de fábrica va encogido adentro de la panza)
G0 = v3(0, 0, -.50); V0 = v3(0, .90, -.56); ENC = 20.0
def velo(E):
    """Carpas de telaraña del borde del brocal al piso. Se modelan donde van (el piso en y = 0, el brocal hundido) y se guardan 20 veces más chicas en el hueso `velo`: en `dormida` la escala las abre."""
    L = []; d = np.random.default_rng(17); n = 11; aa = np.sort((np.arange(n) + d.uniform(-.22, .22, n)) * 360 / n); al_ = d.uniform(1.45, 2.05, n); co = 4
    for lado in ('velo',):
        red = []; an, ra, es = [], [], []
        for i in range(n):
            a0, a1 = aa[i], aa[(i + 1) % n] + (360 if i == n - 1 else 0)
            for k in range(co): f = k / co; an.append(mez(a0, a1, f)); w = (abs(f - .5) * 2) ** 1.7; r = mez(al_[i], al_[(i + 1) % n], f); ra.append(mez(.98, r, w)); es.append(mez(.24, 0, w))
        an.append(an[0] + 360); ra.append(ra[0]); es.append(es[0]); an, ra, es = np.radians(an), np.array(ra), np.array(es)
        for v in np.linspace(0, 1, 6): r = mez(.695, ra, v ** 1.15); y = es + (.500 - es) * (1 - v) ** 2.1; q = np.stack([r * np.sin(an), y + .006, r * np.cos(an)], -1); red.append(list(q + v3(0, 0, -.50)))
        V, N, T, T2, uv = al.jiron(red, [0, 2, 4, 5], [i for i in range(len(an)) if i % co in (0, 2)]); s = 1 if N[:, 1].sum() > 0 else -1; N = N * s; T, T2 = (T, T2) if s > 0 else (T[:, ::-1].copy(), T2[:, ::-1].copy()); f = np.abs((uv[:, 0] * n * co) % co / co - .5) * 2; c = seda_col(V, uv) * (.62 + .45 * f ** 2)[:, None]; c = capa(c, C['mugre'], .6 * sua(.5, 1, uv[:, 1] + .3 * ru(V, 4, 2, 8))); L.append((V, N, T, T2, c))
        for k in range(16):      # hilos sueltos: de la viga y de la tapa al piso
            a = d.uniform(0, PI2); r1 = d.uniform(1.5, 2.3); p1 = v3(r1 * math.sin(a), 0, r1 * math.cos(a) - .50)
            if k < 6: q = bro(mez(v3(PO['v0']), v3(PO['v1']), (k + .5) / 6)) - v3(0, 1.06, 0); p0 = q
            else: p0 = ronda(a, .70, TAPA) - v3(0, 1.06, 0)
            Q = np.array([mez(p0, p1, t) - v3(0, .10 * math.sin(math.pi * t), 0) for t in (0, .25, .5, .75, 1)]); V, N, T, u, an_ = cb.cordon(Q, .0135, 3); L.append((V, N, T, cb.colapsa(V, N, T, 10), tono(len(V), C['seda']) * d.uniform(.8, 1.1)))
    return [cb.Trozo(V0 + (V - G0) / ENC, N, T, np.clip(c, 0, 1), (.8, 0, .8, 0), *cb.pegado(len(V), E['velo']), 0, 0, T2=T2, nombre='velo') for V, N, T, T2, c in L]

# ------------------------------------------------------------------ todo junto
def huesos_mas(E):
    for l, m in (('l', v3), ('r', esp)): w = v3(M.palpo[2]); kn = w + v3(-.012, -.055, .135); E.pon(f'mano_{l}', f'palpo_{l}_2', m(w), fin=m(kn)); [E.pon(f'dedos_{l}_{j}', f'mano_{l}', m(q)) for j, q in ((1, kn + v3(-.046, 0, 0)), (2, kn + v3(.046, 0, 0)), (3, w + v3(-.078, -.03, .078)))]
    E.pon('brocal', 'panza_1', bro((0, 0, 0))); [E.pon(f'trozo_{j}', 'brocal', q) for j, q in ((1, CEN[1]), (2, CEN[2]), (3, CEN[3]))]; E.pon('ceniza', 'brocal', bro((0, .40, 0))); E.pon('luz_pozo', 'brocal', bro((0, TAPA + .05, 0))); [E.pon(f'cria_{i + 1}', 'brocal', ronda(gr(a), .47, TAPA)) for i, (a, _, _) in enumerate(CRIAS)]
    E.pon('arco', 'brocal', CEN[4]); E.pon('roldana', 'arco', bro(PO['ro'])); s0 = bro(PO['ro']) + RB @ v3(.127, 0, 0); E.pon('cuelga_soga_1', 'arco', s0); E.pon('cuelga_soga_2', 'cuelga_soga_1', s0 - v3(0, .17, 0)); E.pon('cuelga_soga_3', 'cuelga_soga_2', s0 - v3(0, .34, 0), fin=s0 - v3(0, .70, 0))
    for n, a, f in (('a', bro((-.70, .98, .36)), (-.05, -.22, .02)), ('b', bro((.30, 1.07, .40)), (.02, -.19, .03))): E.pon(f'tela_{n}_1', 'arco', a); E.pon(f'tela_{n}_2', f'tela_{n}_1', a + v3(f), fin=a + v3(f) * 2)
    E.pon('velo', 'pelvis', V0); E.pon('hilo', 'panza_2', (0, .62, -1.36))
def centro(a0, a1, r=.57, y=.27): m, h = gr((a0 + a1) / 2), gr((a1 - a0) / 2); return ronda(m, r * math.sin(h) / h, y)
CEN = {1: centro(150, 390), 2: centro(30, 150), 3: centro(-29, 29, .575, TAPA - .05), 4: bro((.10, .92, .33))}
def esqueleto(): return ar.esqueleto(M, huesos_mas)
OJOS = [(-15, 20, .066, 1), (17, 13, .054, 1), (2, 43, .036, 1), (-37, 33, .042, 1), (38, 35, .032, 1), (-41, 6, .030, 1), (3, 0, .027, 1), (43, 10, .040, 0), (-62, 20, .031, 1), (64, 26, .028, 1), (24, 52, .024, 1), (-20, 56, .026, 1)]      # rumbo, alto, radio, si todavía ve
def malla():
    E = esqueleto(); L = []
    b = Barro(); pecho(b); V, N, T = b.cocer(.0115); hon = cb.hondura(V, N, T); c, m = pinta_pecho(V, N, hon); X, Nn, F, D = cb.pareja(V, N, T, 1150, 1 + .9 * sua(.66, .86, V[:, 2]) * sua(.62, .74, V[:, 1]), dict(c=cb.lineal(c), m=m)); wc = sua(.36, .60, X[:, 2]); wp = sua(-.10, -.26, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), D['m'], np.tile([E['lomo_2'], E['cabeza'], E['panza_1'], 0], (len(X), 1)), np.stack([(1 - wc) * (1 - wp), wc, wp * (1 - wc), 0 * wc], 1), 0, 0, nombre='pecho'))
    cen = v3(0, .84, .72)
    for az, alt, r, ve in OJOS: di = v3(math.sin(gr(az)) * math.cos(gr(alt)), math.sin(gr(alt)), math.cos(gr(az)) * math.cos(gr(alt))); t = float(cb.rayos(b.d, cen, di, .5)[0]); L += ar.ojo(E, cen + di * (t - r * .18), r, di * [1, .8, 1] + v3(0, .05, .25), '#e4e39a' if ve else '#aab3a2', .42 if ve else .02, lejos=1.18 if r < .045 else 0, filas=5 if r > .05 else 4, gajos=9 if r > .05 else 7, chico=(3, 5))
    b2 = Barro(); panza(b2); V, N, T = b2.cocer(.0135); hon = cb.hondura(V, N, T); n1, n2 = ru(V, 4.5, 3, 1), ru(V, 13, 2, 4); arr = sua(-.35, .75, N[:, 1]); c = capa(tono(len(V), C['carbon']), C['panza'], sua(-.2, .4, n1 + .2)); c = capa(c, C['bilis'], .7 * sua(0, .45, n2) * sua(.2, -.8, N[:, 1])); c = capa(c, C['ceniza'], .45 * np.clip(hon * 1.3, 0, 1)); c = capa(c, C['negra'], .8 * np.clip(-hon * 1.4, 0, 1)); c = capa(c, C['negra'], .6 * sua(-1.20, -1.32, V[:, 2])); X, Nn, F, D = cb.pareja(V, N, T, 640, None, dict(c=cb.lineal(np.clip(c * (1 + .12 * n2)[:, None], 0, 1)))); w = sua(-.30, -.74, X[:, 2]); w0 = sua(-.30, -.16, X[:, 2]); L.append(cb.Trozo(X, Nn, F, cb.srgb(D['c']), (.55, 0, .35, 0), np.tile([E['panza_1'], E['panza_2'], E['pelvis'], 0], (len(X), 1)), np.stack([(1 - w) * (1 - w0), w, w0 * (1 - w), 0 * w], 1), 0, 0, nombre='panza'))
    P, D_, la = [], [], []; d = np.random.default_rng(5)      # los pelos duros de la panza y de la joroba
    for k in cb.siembra(X, Nn, sua(.5, -.4, Nn[:, 1]) * sua(-.35, -.6, X[:, 2]) + .1, .13, 46): P.append(X[k]); D_.append(uni(Nn[k] + v3(0, -.35, -.55))); la.append(d.uniform(.10, .19))
    V, N, T, T2, cu, pu = al.puas(P, D_, np.array(la), .034, None, 3); L.append(cb.Trozo(V, N, T, capa(tono(len(V), C['negra'] * 1.6), C['corteza'], pu), (.8, 0, .1, 0), *cb.pegado(len(V), E['panza_2']), 0, 0, T2=T2, nombre='pelo'))
    b3 = Barro(); quelicero(b3); V, N, T = b3.cocer(.0085); n1 = ru(V, 13, 2, 3); hon = cb.hondura(V, N, T); c = capa(tono(len(V), C['carbon']), C['vino'], .80 * sua(.66, .52, V[:, 1] + .03 * n1)); c = capa(c, C['ceniza'], .50 * sua(0, .8, N[:, 1] + N[:, 2] * .4) * sua(.58, .72, V[:, 1])); c = capa(c, C['negra'], .7 * np.clip(-hon * 1.4, 0, 1)); X, Nn, F, D = cb.pareja(V, N, T, 170, None, dict(c=cb.lineal(np.clip(c, 0, 1)))); d = np.random.default_rng(2); k = cb.siembra(X, Nn, sua(.2, .7, Nn[:, 2] + .4 * Nn[:, 0]), .055, 16)
    for l, s in (('l', 1), ('r', -1)):
        g = lambda Vq, Nq, Tq: (Vq, Nq, Tq) if s > 0 else cb.espejar(Vq, Nq, Tq); L.append(cb.Trozo(*g(X, Nn, F), cb.srgb(D['c']), (.42, 0, .05, 0), *cb.pegado(len(X), E['quel_' + l]), 1, 0, nombre='quelicero')); a = v3(M.colmillo); Vq, Nq, Tq, T2, ix, an = al.manga([a + v3(0, .03, -.01), a + v3(-.005, -.07, .035), a + v3(-.022, -.16, .030), a + v3(-.045, -.24, -.010)], [.050, .042, .028, .012], 6, (1, 0, 0), [0, 1, 3], 2, 1.4); cc = capa(tono(len(Vq), C['colmillo']), C['vino'] * 1.5, sua(-.12, -.27, Vq[:, 1] - a[1])); q = g(Vq, Nq, Tq); L.append(cb.Trozo(*q, cc, (.16, 0, .2, 0), *cb.pegado(len(Vq), E['colm_' + l]), 1, 0, T2=T2 if s > 0 else T2[:, ::-1].copy(), nombre='colmillo'))
        Vq, Nq, Tq, T2, cu, pu = al.puas(X[k] * [s, 1, 1], uni(Nn[k] + v3(0, -.9, .1)) * [s, 1, 1], d.uniform(.07, .13, len(k)), .030, None, 3); L.append(cb.Trozo(Vq, Nq, Tq, capa(tono(len(Vq), C['negra'] * 1.6), C['corteza2'], pu), (.8, 0, .1, 0), *cb.pegado(len(Vq), E['quel_' + l]), 1, 0, T2=T2, nombre='pelo'))
    L += patas(E) + manos(E) + brocal(E) + ceniza(E) + viga(E) + crias(E) + cuello(E) + panolon(E) + velo(E)
    a = E.pos('hilo'); V = np.array([a + v3(math.cos(q) * .016, math.sin(q) * .016, -.03 * j) for j in (0, 1) for q in (.5, .5 + PI2 / 3, .5 + 2 * PI2 / 3)]); T = np.array([q for i in range(3) for q in ((i, (i + 1) % 3, 3 + (i + 1) % 3), (i, 3 + (i + 1) % 3, 3 + i))], np.int32); L.append(cb.Trozo(V, uni(V - a), T, C['seda'] * 1.1, (.5, 0, .7, .03), np.array([[E['panza_2']]] * 3 + [[E['hilo']]] * 3) * [1, 0, 0, 0], np.tile([1.0, 0, 0, 0], (6, 1)), 10, 0, nombre='hilo'))
    for p in L:
        if p.nombre == 'pecho': al.ligera(p, 640)
        if p.nombre == 'panza': al.ligera(p, 330)
        if p.nombre == 'quelicero': al.ligera(p, 100)
    ve = [p for p in L if p.nombre == 'velo']; al.oclusion([p for p in L if p.nombre != 'velo'], [[]], .022, .50)
    for p in ve: p.ao = np.ones(len(p.V))
    return E, L

if __name__ == '__main__':
    q = sys.argv[1] if len(sys.argv) > 1 else 'ver'; ruta = cb.TMP + f'/{ID}.pkl'
    if q in ('ver', 'cerca', 'exportar') and 'misma' not in sys.argv: E, L = malla(); pickle.dump((E, L), open(ruta, 'wb'))
    elif q != 'comprobar': E, L = pickle.load(open(ruta, 'rb'))
    if q in ('ver', 'cerca'):
        P = cb.juntar(L); r = al.cuentas(L); print(len(P.V), 'puntos', len(E), 'huesos', sum(v[0] for v in r.values()), 'triángulos', sum(v[1] for v in r.values()), 'la liviana'); print({k[1]: tuple(v) for k, v in sorted(r.items(), key=lambda e: -e[1][0])}); lej = 'lejos' in sys.argv
        if lej: P.T = P.T2
        if q == 'ver': I = [cb.foto(P, az, el, 170, (900, 620), (0, .95, 0), 2, 'taller') for az, el in ((25, 30), (0, 18), (150, 30), (90, 24))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/re_ver.png')
        else: I = [cb.foto(P, az, el, pp, (820, 620), ce, 2, 'taller') for az, el, pp, ce in ((0, 16, 520, (0, .80, .95)), (40, 24, 480, (0, .85, .85)), (20, 36, 330, (0, 1.4, -.45)), (150, 30, 330, (0, 1.4, -.45)))]; cb.guardar(cb.pegar(I, 2), cb.TMP + '/re_cerca.png')
