"""Los movimientos de la bruja del manglar (bruja.py): de ave zancuda. Parada en una pata, lo único que se le mueve es la cabeza, y de un tirón. Camina alzando mucho el pie y dejando la cabeza quieta en el aire mientras el cuerpo la alcanza.
`cue` es el cuello: -1 recogido en ese, 1 estirado entero. `len` es la lengua: de 0 (adentro) a 1 (afuera entera, 0,8 m).
Sucesos: pie_l, pie_r, habla, habla_2 (con la voz de otro), ruge, golpe, suelta, llama, plumas, rodillas, cae."""
import math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, andantes as an, sahrim_bestias as sb
from sahrim_bestias import v3, rx, ry, rz, gr, S, o, PI2, mez
from trol_clips import mano_en, agarra, CERO
from bruja import RM, ALTO, ID, VAR, J, CADENAS, LEN
OFF = [LEN[i] - LEN[i - 1] for i in range(1, 5)]
class Garza(an.Andante):
    """El caminante de siempre con un cuello de cuatro huesos y una lengua que se guarda."""
    def posar(s, p):
        p = dict(p); le = p.get('len', .14); p['lg1_z'] = -.17 * max(0.0, 1 - le / .16); p['lg_0'] = p.get('lg_0', 0) * min(1.0, le / .12)      # (guardada va acostada adentro de la cabeza: no se le ve)
        for i in range(2, 6): q = -(1 - le) * OFF[i - 2]; p[f'lg{i}_x'], p[f'lg{i}_y'], p[f'lg{i}_z'] = q
        raiz, Q = super().posar(p); E, c = s.E, p.get('cue', 0.0); a = np.array((38, 6, 10)) * c if c > 0 else np.array((-30, 54, -36)) * -c; n = [E[k] for k in ('neck_01', 'neck_02', 'neck_03')]; R0 = s.R[E.p[n[0]]]; Ry_ = ry(gr(p.get('cu_y', 0) / 3)) @ rz(gr(p.get('cu_r', 0) / 3)); R = s.R[n[0]] @ Ry_ @ rx(gr(a[0] + p.get('cu_p', 0))); Q[n[0]] = R0.T @ R
        for k, g in zip(n[1:], a[1:]): q = Ry_ @ rx(gr(g)); Q[k] = q; R = R @ q; s.R[k] = R
        h = E['Head']; Q[h] = R.T @ s.R[h]; O = s.O
        for a_, b_ in zip(n, n[1:] + [h]): O[b_] = O[a_] + (s.R[n[0]] @ Ry_ @ rx(gr(a[0] + p.get('cu_p', 0))) if a_ == n[0] else s.R[a_]) @ (E.a[b_] - E.a[a_])
        for i in range(len(E)):      # (lo que cuelga de la cabeza, a su lugar nuevo: para medir y para las láminas)
            if i > h and E.p[i] >= 0 and E.n[i].startswith(('quijada', 'lengua', 'parpado')): O[i] = O[E.p[i]] + s.R[E.p[i]] @ (E.a[i] - E.a[E.p[i]])
        return raiz, Q
def ded(l, r=None): return dict(ded_l=l, ded_r=l if r is None else r)
def bicho(E):
    su = [('dedos_l', 'ded_l', tuple(-RM[2])), ('dedos_r', 'ded_r', tuple(RM[2] * [-1, 1, 1])), ('lengua_1', 'lg_0', 'x'), ('lengua_1', 'lg_y', 'y')] + [(f'lengua_{i}', 'lg_p', 'x') for i in range(2, 6)] + [(f'lengua_{i}', 'lg_y', 'y') for i in range(2, 6)]
    return Garza(E, rep=(.30, .34, .36), sueltos=su, pistas=[(f'lengua_{i}', f'lg{i}') for i in range(1, 6)])
PATA = dict(pr_y=.50, pr_z=.05, pr_x=.03, pr_t=58, pr_g=0, pr_o=10, pl_x=-.055, pl_z=.01, pl_g=6, pl_o=4)      # en una pata: la otra recogida debajo del manto
REPOSO = dict(y=-.006, x=.030, lomo=2, cab_p=4, est=1.0, hom_l=-2, hom_r=-2, ml_x=-.05, mr_x=.05, ml_y=.015, mr_y=.015, ml_z=.05, mr_z=.05, ml_c=8, mr_c=8, boca=2, cue=-.12, len=.02, lg_0=72, lg_p=5, lg_y=0, cu_y=0, cu_r=0, cu_p=0, **PATA, **ded(8, 12))
DOS = dict(pr_y=0, pr_z=-.06, pr_x=.02, pr_t=0, pr_g=10, pr_o=6, pl_x=-.02, pl_z=.06, pl_g=8, x=0)
CERO_ = {k: v for k, v in CERO.items() if not k.startswith(('mlw', 'mrw'))} | dict(mlw_x=.4, mlw_y=.6, mlw_z=.3, mrw_x=-.4, mrw_y=.6, mrw_z=.3)
def tiron(t, *L):
    """Un valor que se queda quieto y cambia de golpe: [(cuándo, a cuánto)]."""
    v = 0.0
    for t0, a in L: v = v + (a - v) * S(t0, t0 + .09, t)
    return v
def quieto(f):
    t = f * 6.6; q = PI2 * f; p = dict(CERO_, **REPOSO); p.update(y=-.006 + .003 * math.sin(2 * q), lomo=2 - .8 * math.sin(2 * q), cab_y=tiron(t, (1.5, 34), (3.3, -12), (5.2, 0)), cab_r=tiron(t, (1.5, -6), (2.2, 15), (3.3, -20), (4.4, 0)), cab_p=4 + tiron(t, (2.2, 7), (3.3, -6), (5.2, 0)), cue=-.12 + tiron(t, (1.5, .16), (3.3, -.14), (5.2, 0)), cu_y=tiron(t, (1.5, 16), (3.3, -8), (5.2, 0)), pr_y=.50 + .01 * math.sin(q), len=.02); return p
def marchas():
    def bobina(f): u = (2 * f) % 1; return .26 - .62 * u / .74 if u < .74 else -.36 + .62 * S(.74, 1.0, u)      # la cabeza se queda donde está mientras el cuerpo la alcanza, y salta
    def anda(f): return dict(y=-.030 + .016 * o(f, .30, 2), x=.030 * o(f, .30), alabeo=-2.4 * o(f, .24), guinada=-3 * o(f, .02), cabeceo=2, lomo=5 + 1.0 * o(f, .1, 2), lado=2 * o(f, .28), gira=4 * o(f, .05), cab_p=5, est=1.0, boca=2, cue=bobina(f), cu_p=-3, hom_l=-1, hom_r=-1, ml_x=-.03, mr_x=.03, ml_y=.07, mr_y=.07, ml_z=.03 - .04 * o(f, .1), mr_z=.03 + .04 * o(f, .1), ml_c=14, mr_c=14, len=.02, lg_0=72, lg_p=5, **ded(20, 20))
    def corre(f): return dict(y=-.085 + .040 * o(f, .40, 2), x=.014 * o(f, .22), alabeo=-3 * o(f, .18), guinada=-5 * o(f, .98), cabeceo=16, lomo=14 + 2 * o(f, .12, 2), gira=6 * o(f, .0), cab_p=3, est=1.0, boca=16, cue=.86 + .05 * o(f, .1, 2), cu_p=6, hom_l=12, hom_r=12, ml_x=.20, mr_x=-.20, ml_y=.34 + .05 * o(f, .3, 2), mr_y=.34 + .05 * o(f, .3, 2), ml_z=-.40, mr_z=-.40, ml_c=26, mr_c=26, len=.30 + .05 * o(f, .2, 2), lg_0=46, lg_p=-4, **ded(-6))
    return an.Paso(1.46, 1.02, .60, .21, anda, ancho=-.02, talon=54, punta=26, gira=6, rodilla=4), an.Paso(.60, 2.05, .40, .26, corre, ancho=-.03, talon=62, punta=18, gira=4, rodilla=4)
MARCHA = {}; DORME = (-1.6, 150, 30)      # el cuello metido en el manto: lo busca `duerme`, que deja la cabeza contra el hombro de atrás
def duerme(B, b0):
    me = (9, DORME)
    for c in np.linspace(-2.2, -.8, 8):
        for y in range(90, 241, 15):
            for p in range(0, 81, 10):
                q = dict(b0, lomo=5, cue=c, cu_y=y, cu_p=p, cab_y=130, cab_p=38, est=.2); B.mundo(q); h = B.O[B.E['Head']]; f = float(np.linalg.norm(h - v3(.11, 1.66, -.10)))
                if f < me[0]: me = (f, (float(c), float(y), float(p)))
    print('  duerme: la cabeza a', round(me[0], 3), me[1]); return me[1]
def clips(E):
    global DORME; B = bicho(E); L = []; b0 = dict(quieto(0)); DORME = duerme(B, b0); PE = dict(lomo=(3.4, .5))
    def H(n, dur, f, bucle=False, fps=24, **k): L.append(an.vivo(B, n, dur, f, bucle, fps, **k))
    def g(dur, claves, pasos=(), extra=None, base=b0): return ma.Gesto(dur, agarra(claves, base), pasos, base, extra=extra)
    H('quieto', 6.6, quieto, True, 15)
    for n, M in zip(('caminar', 'correr'), marchas()): fps = 24 if n == 'caminar' else 30; H(n, M.dur, M, True, fps, zancada=M.largo, ev=M.pisadas(round(M.dur * fps) / fps)); MARCHA[n] = M
    ALAS = dict(hom_l=16, hom_r=16, ml_x=.44, mr_x=-.44, ml_y=.62, mr_y=.62, ml_z=-.06, mr_z=-.06, ml_c=34, mr_c=34, **ded(-10))      # los brazos abiertos: las plumas de los antebrazos hacen el ala
    # habla con la voz de otro: la cara no se entera, la boca se mueve sola y la lengua dibuja las palabras
    def voz(p, t): w = S(.7, 1.1, t) - S(3.4, 3.8, t); p['boca'] = p['boca'] + w * (10 + 9 * math.sin(t * 15) * math.sin(t * 4.1)); p['lg_0'] += w * 9 * math.sin(t * 11 + 1); p['lg_p'] += w * 10 * math.sin(t * 8.3); p['lg_y'] = w * 9 * math.sin(t * 6.7 + .6); return p
    H('quieto_2', 4.4, g(4.4, [(0, b0), (.55, dict(cab_r=0)), (.64, dict(cab_r=-16, cab_p=0, cue=-.02)), (1.1, dict(len=.42, lg_0=34, lg_p=-9)), (2.3, dict(len=.50, lg_0=28, lg_p=-12)), (2.42, dict(cab_r=-16)), (2.51, dict(cab_r=12)), (3.3, dict(len=.46, lg_0=34, cab_r=12)), (3.8, dict(len=.12, lg_0=70, lg_p=5)), (4.0, dict(cab_r=12, cue=-.02)), (4.09, dict(cab_r=0, cue=-.12)), (4.4, b0)], extra=voz), fps=20, ev=dict(habla=.9, habla_2=2.5))
    H('alerta', 1.3, g(1.3, [(0, b0), (.10, dict(cab_r=-34, cab_y=6, cue=.10, cu_p=-12, cab_p=-2)), (.44, dict(cab_r=-34)), (.53, dict(cab_r=30, cab_y=-6)), (.62, dict(DOS, y=-.05, **ALAS, boca=10)), (.90, dict(cab_r=30, boca=26, len=.34, lg_0=40, cue=.16)), (1.02, dict(cab_r=0, cab_y=0)), (1.3, b0)], extra=lambda p, t: p.update(len=p['len']) or p), fps=30, ev=dict(ruge=.66))
    # el picotazo: recoge el cuello hasta que no le queda, espera, y ya está
    H('atacar_1', 1.1, g(1.1, [(0, b0), (.22, dict(DOS, y=-.10, z=-.06, lomo=-5, cue=-1.0, cab_p=6, boca=0, len=.02, ml_y=.30, mr_y=.30, ml_x=.14, mr_x=-.14, ml_z=-.20, mr_z=-.20, hom_l=6, hom_r=6)), (.43, dict(cue=-1.06, y=-.115, lomo=-7, z=-.07)), (.51, dict(y=-.13, z=.20, lomo=22, cabeceo=9, cue=1.15, cu_p=10, cab_p=10, boca=34, ml_z=-.36, mr_z=-.36, ml_y=.44, mr_y=.44)), (.60, dict(z=.21, cue=1.1, boca=4)), (.80, dict(z=.06, lomo=6, cabeceo=2, cue=-.5, cu_p=0, cab_p=4)), (1.1, b0)], [('pl', .40, .51, -.01, .42, .06), ('pl', .74, .94, b0['pl_x'], b0['pl_z'], .05)]), fps=30, ev=dict(golpe=.51))
    # la lengua: sale entera como un látigo
    H('atacar_2', 1.25, g(1.25, [(0, b0), (.26, dict(DOS, y=-.06, z=-.05, lomo=-8, cue=-.7, cab_p=-26, boca=18, len=.05, **ALAS)), (.48, dict(cab_p=-30, boca=30, cue=-.8)), (.57, dict(z=.10, lomo=14, cue=.7, cab_p=10, boca=46, len=1.0, lg_0=-6, lg_p=-3, ml_z=-.34, mr_z=-.34)), (.66, dict(len=1.05, lg_0=8, lg_p=5, lg_y=9)), (.78, dict(len=.8, lg_0=30, lg_p=14, lg_y=-8)), (.95, dict(len=.14, lg_0=70, lg_p=5, lg_y=0, boca=8, cue=.1, lomo=6, z=.02)), (1.25, b0)]), fps=30, ev=dict(golpe=.58))
    ES = lambda a, te, dur: g(dur, [(0, b0), (.20, dict(DOS, y=-.04, cue=-.3)), (te - .14, dict(z=-.05, lomo=-10, cue=-.95, cab_p=-34, boca=2, len=.02, **a)), (te - .06, dict(lomo=-11, cue=-1.0, cab_p=-36)), (te, dict(z=.07, lomo=13, cue=.8, cab_p=2, boca=44, len=.30, lg_0=16, lg_p=0)), (te + .16, dict(lomo=12, cue=.72, boca=30)), (dur - .22, dict(cue=-.2, boca=6, len=.02, lg_0=72, lomo=4, z=0)), (dur, b0)], extra=lambda p, t: p.update(cab_r=p['cab_r'] + 5 * math.sin(t * 46) * (S(te - .36, te - .28, t) - S(te - .08, te - .04, t))) or p)
    H('lanzar', 1.2, ES(dict(ml_y=.24, mr_y=.24, ml_x=.10, mr_x=-.10, ml_z=-.14, mr_z=-.14), .56, 1.2), fps=30, ev=dict(suelta=.56)); H('man_charcos', 1.7, ES(ALAS, .92, 1.7), ev=dict(ruge=.40, golpe=.92)); H('man_abanico', 1.5, ES(ALAS, .70, 1.5), ev=dict(ruge=.25, golpe=.70))
    # llama: el cuello derecho para arriba, las alas abiertas, y la lengua temblando contra el cielo
    H('llamar', 2.4, g(2.4, [(0, b0), (.30, dict(DOS, y=-.06, cue=-.6, cab_p=20)), (.62, dict(**ALAS, y=.01, lomo=-9, cue=.02, cu_p=-16, cab_p=-58, boca=40, len=.55, lg_0=-16, lg_p=-8)), (1.9, dict(**ALAS, lomo=-11, cab_p=-62, boca=44, len=.62)), (2.05, dict(cab_p=-20, boca=8, len=.14, lg_0=60, lg_p=5, cu_p=0)), (2.4, b0)], extra=lambda p, t: p.update(lg_y=(S(.6, .7, t) - S(1.9, 2.0, t)) * 7 * math.sin(t * 52), lg_p=p['lg_p'] + (S(.6, .7, t) - S(1.9, 2.0, t)) * 6 * math.sin(t * 44 + 1), cab_y=(S(.6, .8, t) - S(1.8, 2.0, t)) * 16 * math.sin(t * 3.6)) or p), ev=dict(llama=.66))
    for n, s in (('herido_f', -1), ('herido_b', 1)): H(n, .42, g(.42, [(0, b0), (.06, dict(DOS, z=.05 * s, lomo=2 + 16 * s, cue=-.5 if s < 0 else .5, cab_p=-20 * s, gira=-12 * s, boca=24, ml_y=.30, mr_y=.24, ml_x=.16, mr_x=-.16, y=-.04)), (.20, dict(lomo=2 - 5 * s, cue=-.2, cab_p=10)), (.42, b0)]), fps=30)
    def atur(f): q = PI2 * f; p = dict(b0, **DOS); p.update(y=-.10, x=.035 * math.sin(q), alabeo=-3 * math.sin(q), lomo=15 + 3 * math.sin(q + 1), cue=.42 + .08 * math.sin(q + 2), cu_p=22, cu_r=16 * math.sin(q - .6), cab_p=32, cab_r=20 * math.sin(q - 1.1), est=.4, boca=14, len=.42, lg_0=60, pl_g=20, pr_g=20, pl_x=.05, pr_x=-.05, ml_z=.12, mr_z=.12); return p
    H('aturdido', 2.2, atur, True, 15)
    # duerme en una pata con la cabeza metida en el manto
    DU = dict(cue=DORME[0], cu_y=DORME[1], cu_p=DORME[2], cu_r=0, cab_y=130, cab_p=38, est=.2, lomo=5, boca=0, len=.02); dorm = lambda f: dict(b0, **DU) | dict(y=-.012 + .004 * math.sin(PI2 * f), lomo=5 - 1.2 * math.sin(PI2 * f)); H('dormir', 4.0, dorm, True, 6); d0 = dorm(0); H('dormir_sale', .9, g(.9, [(0, d0), (.30, dict(DU, cab_p=30)), (.44, dict(cu_p=0, cu_y=10, cab_y=14, cab_p=0, cue=.05, est=1.0)), (.62, dict(cab_r=-22)), (.9, b0)], base=d0), fps=30)
    # como una garza herida: se pone rígida, se le doblan las patas, cae de lado y el cuello cae de último, como una soga. La lengua sale sola
    H('morir_1', 2.9, g(2.9, [(0, b0), (.10, dict(DOS, **ALAS, y=-.02, lomo=-12, cue=.05, cu_p=-18, cab_p=-40, boca=44)), (.46, dict(**ALAS, y=-.12, lomo=-8, cab_p=-34, cab_r=10)), (.82, dict(y=-.66, lomo=6, cabeceo=4, cue=-.2, cu_p=0, cab_p=0, ml_y=.50, mr_y=.50, pl_z=.10, pr_z=.02, pl_t=30, pr_t=40, pl_o=34, pr_o=34)), (1.02, dict(y=-.68, x=.06, alabeo=-14, cue=-.1)), (1.34, dict(y=-.945, x=.34, alabeo=-82, lomo=8, cabeceo=0, cue=.0, cu_r=54, cu_p=-10, est=.1, cab_p=0, cab_r=0, ml_x=-.10, ml_y=.10, ml_z=.34, mr_x=-.06, mr_y=.16, mr_z=.22, hom_l=0, hom_r=0, pl_y=.02, pr_y=.10, pl_x=.10, pr_x=.28, pl_z=.20, pr_z=-.12, pl_t=60, pr_t=64, pl_o=10, pr_o=0, boca=20)), (1.46, dict(y=-.925, cu_r=40)), (1.72, dict(y=-.955, cu_r=-12, cu_p=6)), (1.84, dict(cu_r=-4)), (2.0, dict(cu_r=-9, len=.14, lg_0=40)), (2.6, dict(len=.72, lg_0=12, lg_p=3, boca=26)), (2.9, dict(y=-.96, **ded(26, 20)))]), fps=24, ev=dict(plumas=.08, rodillas=.84, cae=1.34, plumas_2=1.36)); import bruja_tela; return bruja_tela.viste(E, L)      # (la tela, las mangas, el pelo y los párpados, encima)
def ficha(K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ca = lambda n, r, w, p=.5, t=2: dict(huesos=[f'{n}_{i + 1}' for i in range(t)], rigidez=r, peso=p, viento=w, freno=.3)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=.9, giraMax=7, tipo=172, cortes=False, nota='La bruja del manglar. La blanca, con el collar de bocas, es La que Llama (peso 0: el motor la escoge para la que tiene nombre). La lengua son cinco huesos que los clips guardan con pistas. El vestido, las mangas y el pelo vienen acomodados en cada clip (bruja_tela.py) y el resorte los persigue.', variantes=[dict(n='ceniza', grupos=VAR['ceniza'], peso=3, talla=.93), dict(n='parda', grupos=VAR['parda'], peso=2, talla=.89), dict(n='llama', grupos=VAR['llama'], peso=0, talla=1.08, unica=True, nota='La que Llama. unica: todas iguales, sin tinte ni talla al azar (las del Espejo)')], eligeVariante='al azar por peso; la blanca si tiene nombre', cadenas=[ca(n, {'tela': 34, 'manga': 26, 'pelo': 95}[t], {'tela': .7, 'manga': .9, 'pelo': .5}[t], .5, len(P) - 1) for t, n, _, P in CADENAS], luces=[], mira=dict(huesos=dict(neck_01=.12, neck_02=.14, neck_03=.14, Head=.5), giroMax=80, alzaMax=30),
        acciones=dict(quieto=ac('quieto', .14), espera=[ac('quieto_2', .25, cada=[6, 14], nota='habla con la voz de otro')], alerta=ac('alerta', .06), atacar=[ac('atacar_1', .07, nota='el picotazo'), ac('atacar_2', .07, nota='la lengua')], lanzar=ac('lanzar', .07), llamar=ac('llamar', .1), dormir=ac('dormir', .5, sale='dormir_sale'), dormir_sale=ac('dormir_sale', .06), man_charcos=ac('man_charcos', .08), man_abanico=ac('man_abanico', .08), herido=dict(frente=ac('herido_f', .04), espalda=ac('herido_b', .04)), aturdido=ac('aturdido', .15), morir=[ac('morir_1', .06, queda=True)]), marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=3.2), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=3.2)], mezclaMarchas=.14)
HUESOS = ['pelvis', 'spine_03', 'neck_02', 'neck_03', 'Head', 'quijada', 'lengua_5', 'hand_l', 'dedos_r', 'foot_l', 'ball_r', 'tela_falda0_2', 'pelo_mata_3']; CLIPS = ['quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'lanzar', 'llamar', 'man_charcos', 'man_abanico', 'herido_f', 'herido_b', 'aturdido', 'dormir', 'dormir_sale', 'morir_1']
def comprobar(): return al.comprobar(ID, HUESOS, CLIPS, .12, 900, ())
def exportar(E, L): K = clips(E); return sb.entrega(ID, ALTO, E, L, K, ficha({k['n']: k for k in K}), HUESOS, CLIPS, hundido=.12, tope=900, alias=dict(llama='llamar'))      # (`llama`: así lo pide el guion del Espejo, para las cuatro)
def examina(E, L, K):
    s = cb.juntar([p for p in L if p.nombre not in ('pluma', 'lengua')])
    for c in K: h = al.mas_hondo(E, s, K[c], VAR['ceniza'], 2); (print('  se hunde', c, h) if h[0] < -.05 else None)
    for c in ('caminar', 'correr'): print('  resbala', c, an.patina(bicho(E), K[c], MARCHA[c], E))
def lamina(E, L):
    """La escultura y seis momentos, en una sola imagen."""
    K = {k['n']: k for k in clips(E)}; examina(E, L, K); P = cb.juntar(L); q = K['quieto']; f = lambda g, az, el, c, t, pp=118, tam=(225, 320), ce=(0, 1.20, .03), l_='desierto': al.tira(P, E, K[c], [int(round(t * (len(K[c]['q']) - 1)))], az=az, el=el, ppm=pp, tam=tam, centro=ce, col=1, grupos=VAR[g], luz=l_, ss=1)
    A = [f('ceniza', 0, 8, 'quieto', .02), f('llama', 38, 20, 'quieto', .30), f('parda', 90, 8, 'caminar', .15), f('ceniza', 155, 20, 'quieto', .6), f('llama', 8, 6, 'quieto_2', .5, 560, (225, 320), (0, 2.16, .1)), f('ceniza', 60, 10, 'atacar_1', .47), f('llama', 65, 10, 'atacar_2', .53), f('ceniza', 30, 14, 'llamar', .5), f('ceniza', 40, 18, 'correr', .3), f('ceniza', 30, 24, 'dormir', .5), f('ceniza', 30, 24, 'morir_1', .30), f('ceniza', 30, 30, 'morir_1', 1.0)]; cb.guardar(cb.pegar(A, 4), f'{cb.TMP}/{ID}_ver.png')
def mira(E, L, args): K = {k['n']: k for k in clips(E)}; cu = [n for n in args if n in K] or list(K); examina(E, L, K); sb.hojas(cb.juntar(L), E, K, cu, f'{cb.TMP}/{ID}_clips.png', VAR['ceniza'], 35, 16, 40, (112, 116), (0, 1.1, .05), 8); print(sum(len(k['q']) for k in K.values()), 'cuadros')
