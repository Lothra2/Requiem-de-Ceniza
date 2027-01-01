"""Los movimientos de la cazadora (1 ene 2027). Camina sin hacer ruido: el cuerpo no sube ni baja, el pie apoya de costado y rueda, y la cabeza va leyendo el piso y después el viento. El arco va bajo en la izquierda, como parte del brazo.

Suyos: `quieto`, `caminar`, `correr` y `atacar_1` (el tiro, con la cuerda y la flecha de verdad). Lo demás es prestado de la arcanista (`prestados`) hasta que se haga. Los corre heroina_cazadora.py (`clips [clip,...]`).
Lugares en metros, en la figura de pie (mira a +Z, su izquierda es +X). Lo que hay que saber para seguir está en `Caza`: llevar el arco (`arco`), tensar (`tensa`), la mano que tira (`engancha`), los ojos (`ojos`, `parpadea`)."""
import os, json, struct, math, numpy as np
import gente_cara as CA, heroina_cazadora as HC, heroina_cazadora_cara as QC
from gente_gestos import *
from gente_gestos import Acto, H2, at, n3
from gente import C, cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm
from heroe_alquimista_clips import pisadas, tronco, quieta, suelto, lleva1, _c, _1
from heroe_monje_clips import hermite
EN_MANO = dict(atacar_1=[.06, .452])                                                                    # en qué clips, y desde cuándo hasta cuándo, tiene la flecha en la mano (grupo 51): hasta que la suelta
PODERES = {**{h: 'atacar_1' for h in 'flecha_certera flecha_rastro flecha_ignea flecha_helada andanada flecha_racimo flecha_cometa lluvia_flechas'.split()}, **{h: 'atacar_2' for h in 'estocada furia_tormenta'.split()}, **{h: 'atacar_3' for h in 'jabalina_rayo furia_lanza'.split()},
           **{h: 'clavar' for h in 'cepo_dientes trampa_chispas mina_brasa coto_caza'.split()}, **{h: 'al_cielo' for h in 'llamar_halcon espiritu_guardian picada cielo_halcones'.split()}, 'marca_presa': 'lanzar', 'savia_bosque': 'nova', 'caceria_salvaje': 'nova'}
CRUZ = np.array([0, 0, 0, 1.0])
# cómo se suelta la tela al andar (ver tela_viva.py). La capa pesa arriba y casi no tira a su lugar (`forma`): el aire de lo que avanza la echa atrás, los costados se abren y la ola de cada paso baja por ella y llega al ruedo medio paso tarde
ABIERTA = ((0.0, .05, 0), (.17, .10, .15), (.83, .10, .15), (.36, .25, .2), (.64, .25, .2))                # (la falda es de tiras: adelante está abierta y entre tira y tira casi nada la sostiene. Así la rodilla no se la lleva entera)
TELA = dict(caminar=dict(falda=dict(forma=2.2, aire=(1, 1.5, 2.0), golpe=2.2, cae=.98, late=5, ola=1.0, corte=ABIERTA, ciclos=3), capa=dict(forma=1.0, aire=(0, 0, 2.2), golpe=1.5, cae=.98, sube=.35, late=7, ola=1.15, abre=2.5, ciclos=3)),
            correr=dict(falda=dict(forma=2.6, aire=(1, 1.9, 2.5), golpe=5, sube=.3, cae=.75, late=9, ola=1.0, corte=ABIERTA), capa=dict(forma=.9, aire=(0, 0, 2.5), golpe=3.0, cae=.75, sube=.4, late=13, ola=1.2, abre=5)))
def dobla_palas(d):
    """Cuántos grados se doblan las palas con la cuerda `d` metros atrás de su reposo: los que dejan a la cuerda con su largo de siempre."""
    d = np.atleast_1d(np.asarray(d, float)); g = np.radians(np.linspace(0, 26, 105)); y, z = (HC.MUESCA - HC.PIVOTE)[1:]; Y, Z = HC.PIVOTE[1] + y * np.cos(g) - z * np.sin(-g), HC.PIVOTE[2] + y * np.sin(-g) + z * np.cos(g); L = HC.MUESCA[1]; dd = np.sqrt(np.maximum(L * L - Y * Y, 0)) - Z - (-HC.TRAS); dd = np.maximum.accumulate(dd); return np.degrees(np.interp(d, dd, g))
class Caza:
    """Lo que sabe hacer con el arco. `arriba`: hacia dónde va la pala de arriba; `blanco`: hacia dónde tiraría."""
    PB, UB, FB = n3(.345, .950, .235), n3(.20, .96, .02), n3(.52, -.22, .82)                            # en reposo: bajo, al costado, la cuerda hacia ella
    PA, UA, FA = n3(.300, .905, .165), n3(.10, .46, .88), n3(.22, -.84, .48)                            # andando: acostado, apuntando adelante y abajo
    def __init__(s, p): s.p, s.e = p, p.e; s.nock = p.esq.t[p.esq.i['flecha']]
    def con(s, m, q, h='pelvis'): return m.con(h, s.p.w(h, tuple(q)))
    def sigue(s, m, d, h='spine_03'): T, Q = m.mundo(); i = m.e.i[h]; return qrot(qmul(Q[:, i], qinv(m.Q0[i])), np.broadcast_to(n3(*d) if np.ndim(d) == 1 else d, (m.n, 3)))
    def arco(s, m, P, arriba, blanco, codo=(.72, -.60, -.45), w=1.0):
        """La izquierda cerrada sobre el puño del arco, con su medio en P."""
        m.empuna('l', P, arriba, blanco, codo, w, tumba=4.0); m.dedos('l', .84, .74); return m
    def marco_arco(s, m): T, Q = m.mundo(); i = m.e.i['arco']; return T[:, i], qmat(Q[:, i])
    def engancha(s, m, N, adelante, arriba, codo, w=1.0, dedos=1.0):
        """La derecha con la cuerda en los tres dedos: el medio de la cuerda en N, los nudillos hacia `adelante`, el pulgar hacia `arriba`."""
        g = np.array([punto_mano(a, b) for a, b in zip(np.broadcast_to(u_(adelante), (m.n, 3)), np.broadcast_to(u_(arriba), (m.n, 3)))]); g = cu.qseguido(g); m.mano('r', np.asarray(N, float) - qrot(g, np.broadcast_to(s.nock, (m.n, 3))), codo, w); m.orienta('hand_r', g, w); d = np.broadcast_to(np.asarray(dedos, float), (m.n,)); m.tuerce('dedo_r_1', Z_, HC.GANCHO[0] * d); m.tuerce('dedo_r_2', Z_, HC.GANCHO[1] * d); m.tuerce('dedo_r_3', Z_, 14 * d); return m
    def tensa(s, m, k, tiembla=None):
        """Lo último antes de `listo`, con los brazos ya en su lugar. `k` por cuadro: 0 la cuerda sola, 1 en los dedos. Dobla las palas lo justo, pone la cuerda y apunta la flecha a su descanso. `tiembla`: el segundo en que la suelta."""
        o, B = s.marco_arco(m); k = np.broadcast_to(np.asarray(k, float), (m.n,)); R0 = o + np.einsum('fij,j->fi', B, n3(0, 0, HC.TRAS)); N = m.hueso('flecha'); S = R0 * (1 - _1(k)) + N * _1(k); d = -np.einsum('fi,fi->f', S - o, B[:, :, 2]) + HC.TRAS
        if tiembla is not None: q = np.maximum(m.t - tiembla, 0); v = (q > 0) * (k < .5) * np.exp(-q * 13) * np.sin(q * 118) * .020; S = S + B[:, :, 2] * _1(v); d = d - v
        g = dobla_palas(np.maximum(d, 0)) + np.minimum(d, 0) * 40; m.tuerce('arco_alto', X_, -g); m.tuerce('arco_bajo', X_, g); m.pon('cuerda', S); D = o + np.einsum('fij,j->fi', B, n3(.024, .052, .010)); y = u_(D - N); z = u_(B[:, :, 0] - y * np.einsum('fi,fi->f', B[:, :, 0], y)[:, None]); m.orienta('flecha', cu.qseguido(np.stack([cu.qdem(r_) for r_ in np.stack([np.cross(y, z), y, z], -1)])), np.clip(k * 1.0, 0, 1)); m.tiro = float(np.maximum(d, 0).max()); return m
    def ojos(s, m, giro=0.0, alza=0.0):
        """Hacia dónde miran los ojos dentro de la cara (grados). El párpado acompaña al que mira abajo."""
        al = np.broadcast_to(np.asarray(alza, float), (m.n,)); [(m.tuerce(f'ojo_{l}', Y_, giro), m.tuerce(f'ojo_{l}', X_, -al)) for l in 'lr']; s.baja = np.clip(-al / 30, -.15, .5); return m
    def parpadea(s, m, *ts, entorna=0.0):
        k = np.zeros(m.n) + entorna + getattr(s, 'baja', 0.0)
        for t0 in ts: k = np.maximum(k, onda(m.t, (t0 - .05, 0), (t0, 1, 'a'), (t0 + .03, 1), (t0 + .13, 0)))
        m.tuerce('parpado', X_, QC.CIERRA * np.clip(k, -.12, 1)); s.baja = 0.0; return m
# ================================================================ lo prestado
BASICOS = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'] + [f'{h}_{l}' for l in 'lr' for h in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball')]
def prestados(p, nombres, de='arcanista'):
    """Los clips de otro cuerpo puestos en el suyo, hueso por hueso (los ejes son los mismos), con la cadera a la medida de sus piernas."""
    b = open(f'{C.RAIZ}/acto1/cuerpos/{de}.c3d', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; J = json.loads(b[8:8 + n]); B = b[8 + n:]; H = J['huesos']; ix = {h['n']: i for i, h in enumerate(H)}; L = lambda ts: sum(np.linalg.norm(t) for t in ts); k = L([p.esq.t[p.esq.i[h]] for h in ('calf_l', 'foot_l')]) / L([H[ix[h]]['t'] for h in ('calf_l', 'foot_l')]); t0 = np.array(H[ix['pelvis']]['t']); O = {}
    for c in J['clips']:
        if c['n'] not in nombres: continue
        z = np.frombuffer(B, dtype=[('r', '<f4', 3), ('q', '<i2', (len(H), 4))], count=c['cuadros'], offset=c['off']); m = Acto(p, c['dur'], (c['cuadros'] - 1) / c['dur'], bool(c.get('bucle'))); q = z['q'].astype(float) / 32767
        for h in BASICOS: m.q[:, p.esq.i[h]] = qnor(q[:, ix[h]])
        m.r = (t0 + z['r'].astype(float)) * k - p.esq.t[0]; m.puestos = True; m.evs = dict(c.get('ev', {})); m.q = np.array(m.q); O[c['n']] = m
    return O
def clips(p, solo=None):
    Z, e = Caza(p), p.e; O = []; quiero = lambda *n: solo is None or any(x in solo for x in n); PL, PR = (.118 * e, .078 * e, 18), (-.120 * e, -.064 * e, -30); hh = CA.marco(p.c, p.kc)[0]
    # ================================================================ estar: el peso en una pierna, el arco bajo, los ojos en todo
    if quiero('quieto'):
        m = Acto(p, 5.6, 20, True); m.aire = 1.9; m.pl = {'l': list(PL), 'r': list(PR)}; t, u = m.t, m.u; m.fondo('Idle_Loop', .30); m.respira(1.0, 2); m.peso(-.58 + .22 * np.sin(H2 * (u - .1)), .036); m.dobla(1, x=-1.5 + .8 * np.sin(2 * H2 * u + .6), y=-12 + 2.5 * np.sin(H2 * (u - .08)), z=1)
        gi = lambda d: onda(t + d, (0, 0), (.55, 0), (1.05, 1), (2.15, 1), (2.85, -.9), (4.30, -.9), (4.95, 0), (6.5, 0)); al = lambda d: onda(t + d, (0, 0), (.55, 0), (1.05, -.6), (2.15, -.6), (2.95, .9), (4.10, .7), (4.95, 0), (6.5, 0)); g0, a0 = gi(0), al(0); m.cabeza(12 + 21 * g0, 1 + 7 * a0, -2.5 * g0); m.pisa_en(); Z.ojos(m, 17 * (gi(.20) - g0) + 5 * g0, 8 * (al(.20) - a0) + 3 * a0); Z.parpadea(m, .66, 2.42, 2.66, 4.52)
        s_ = at(.006 * np.sin(H2 * (u - .07)), .008 * np.sin(2 * H2 * (u - .16)), .008 * np.sin(H2 * u + 1)) * e; Z.arco(m, Z.con(m, Z.PB) + s_, Z.UB + at(.02 * np.sin(H2 * (u - .1)), 0, .03 * np.sin(H2 * u + .8)), Z.FB); lleva1(m, 'r', p.w('pelvis', (-.172, 1.075, .142)), ((.30, -.94, .14), (.90, .28, -.30)), (-1.0, -.22, -.42), con='pelvis'); m.dedos('r', .26 + .05 * np.sin(H2 * u), .05); O.append(m.listo('quieto', cierra=6))
    # ================================================================ andar: tres pasos dobles: lee el piso a su izquierda, busca el viento a su derecha, sigue
    if quiero('caminar'):
        v = 1.36; to = (0, .520, 1.045, 1.560, 2.085, 2.610, 3.130); D = to[-1]; m = Acto(p, D, 30, True); t = m.t; u = hermite(t, (to[-2] - D, *to, D + to[1]), np.arange(-1, 8) / 2, [''] * 9)[:, 0]; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * D * 2.19; m.aire = 1.0
        ba = onda(t, (0, .3), (.35, 1), (.95, 1), (1.40, .15), (2.10, .15), (2.60, .45), (D, .3)); m.corre((-c(.019, .30)) * e, (-.040 - .012 * ba + c(.0085, .62, 2)) * e, (.006 + c(.006, .10, 2)) * e); tronco(m, (c(6.5, .99), 4.0 + 2.0 * ba + c(.8, .12, 2), c(3.0, .13)), (-c(10, .01) - 5, 4.0 + 4.0 * ba + c(1.0, .20, 2), .6 - c(3.2, .16)))
        pisadas(m, dict(r=[(to[0], .635, .455, .052, 6), (to[2], .630, .460, .048, 4), (to[4], .640, .455, .054, 6)], l=[(to[1], .635, .450, .052, 7), (to[3], .630, .455, .056, 8), (to[5], .635, .450, .050, 6)]), v, [(.12, .03, .046, 50, 0), (.38, .36, .108, 34, 2), (.64, .77, .078, 4, 6), (.87, 1.02, .034, -6, 9)], [(0, -4, 10), (.12, 0, 6), (.26, 0, 2), (.50, 3, 0), (.66, 10, 0), (.83, 24, 0), (1, 47, 0)], rod=.05)
        gi = lambda d: onda(np.mod(t + d, D), (0, .1), (.30, 1), (.95, .8), (1.40, -1), (2.05, -.9), (2.55, .1), (D, .1)); al = lambda d: onda(np.mod(t + d, D), (0, -.55), (.35, -1), (.95, -1), (1.45, .55), (2.05, .45), (2.60, -.45), (D, -.55)); g0, a0 = gi(0), al(0); quieta(m, 3 + 19 * g0 + c(1.0, .95), 1 + 14 * a0 + c(.8, .30, 2), 2.5 * g0, .010); Z.ojos(m, 16 * (gi(.16) - g0) + 6 * g0, 10 * (al(.16) - a0) + 7 * a0); Z.parpadea(m, 1.16, 2.30)
        b = np.cos(H2 * (u - .98)); P = Z.con(m, Z.PA) * [1, 0, 1] + at(.004 * b, Z.PA[1] * e - .020 * e + .006 * b, .040 * b); Z.arco(m, P, Z.UA + at(0, .03 * b + c(.02, .3, 2), 0), Z.FA + at(0, 0, .05 * b), codo=(.80, -.35, -.75)); m.gira('clavicle_l', Z_, 2)
        b = np.cos(H2 * (u - .48)); P = m.con('spine_03', p.w('spine_03', (-.262, 1.005, .115))) + Z.sigue(m, at(.020 * np.maximum(b, 0), .030 * np.maximum(b, 0), .105 * b) * e); suelto(m, 'r', P, Z.sigue(m, (-.72, -.45, -.95)), 8 + c(8, .62)); m.gira('clavicle_r', Y_, c(3, .48))
        O.append({**m.listo('caminar', m.vel, pie_r=.01, **{n_: round(x, 3) for n_, x in zip(('pie_l', 'pie_dr', 'pie_dl', 'pie_tr', 'pie_tl'), to[1:])}), 'tela': TELA['caminar']})
    if quiero('correr'):                                                                               # inclinada, a zancada larga, el arco quieto y bajo, el otro brazo que empuja
        T, v = .74, 2.262; m = Acto(p, T, 40, True); u = m.u; c = lambda a, f_, n=1: _c(u, a, f_, n); m.vel = v; m.zancada = v * T * 2.19; m.aire = 1.5; ap = .37 * T; m.corre((-c(.012, .17)) * e, (-.050 + c(.0210, .86, 2)) * e, (.030 + c(.010, .04, 2)) * e); tronco(m, (c(10, .94), 8.0 + c(1.6, .12, 2), c(3.6, .14)), (-c(21, .97) - 4, 8.0 + c(2.0, .22, 2), 1.0 - c(5.0, .18)))
        pisadas(m, dict(r=[(0, ap, .250, .050, 3)], l=[(T / 2, ap, .255, .050, 4)]), v, [(.12, -.21, .100, 68, 0), (.35, .10, .225, 84, 0), (.61, .80, .150, 30, 0), (.83, 1.22, .078, -1, 3), (.95, 1.12, .024, -7, 4)], [(0, -5, 6), (.12, -1, 3), (.36, 2, 0), (.70, 22, 0), (1, 60, 0)]); quieta(m, 2 + c(1.5, .95), 7.0 + c(1.0, .30, 2), c(1.0, .20), .012); Z.ojos(m, 0, 3); Z.parpadea(m)
        b = np.cos(H2 * (u - .97)); P = Z.con(m, (.315, .945, .120)) * [1, 0, 1] + at(.006 * b, .895 * e + .016 * b, .085 * b); Z.arco(m, P, Z.UA + at(0, -.10 + .05 * b + c(.03, .3, 2), .05), Z.FA + at(0, 0, .08 * b), codo=(.85, -.30, -.80)); m.gira('clavicle_l', Y_, -c(3, .97))
        b = np.cos(H2 * (u - .47)); ab, at_ = np.maximum(b, 0), np.maximum(-b, 0); P = m.con('spine_03', p.w('spine_03', (-.262, 1.050, .050))) + Z.sigue(m, at(.105 * ab - .010 * at_, .185 * ab ** 1.2 + .030 * at_, .225 * b + .02) * e); suelto(m, 'r', P, Z.sigue(m, (-.62, -.50, -1)), c(13, .62), dobla=c(.10, .60)); m.gira('clavicle_r', Y_, c(7, .47))
        O.append({**m.listo('correr', m.vel, pie_r=.01, pie_l=round(.5 * T, 3)), 'tela': TELA['correr']})
    # ================================================================ el tiro: la flecha sube en la mano, muerde la cuerda, el cuerpo se abre, suelta y la mano se va atrás de la oreja
    if quiero('atacar_1'):
        D, su = .96, .45; m = Acto(p, D, 40); m.pl = {'l': list(PL), 'r': list(PR)}; t = m.t; a = onda(t, (0, 0), (.20, 1), (.64, 1), (D - .02, 0)); dr = onda(t, (.14, 0), (.37, 1), (su, 1.03, 'l')) * (t <= su + 1e-6); ma = onda(t, (0, 0), (.13, 1), (.60, 1), (D - .04, 0)); go = onda(t, (su, 0), (su + .05, 1, 'a'), (su + .22, .35), (D - .04, 0))
        m.fondo('Idle_Loop', .25); m.corre(at(0, -.022 * a - .006 * go, -.030 * a + .018 * go) @ n3(1, 0, 0) * 0, -.022 * a * e, (-.034 * a + .016 * go) * e); m.peso(-.58 * (1 - a) - .20 * a, .034); m.gira('pelvis', Y_, -26 * a); m.dobla(1, x=-1.5 + 3.0 * a - 2.0 * dr, y=-12 * (1 - a) - 36 * a - 5 * dr, z=1 - 3 * a); m.gira('clavicle_r', Y_, 9 * dr + 5 * go); m.cabeza(12 * (1 - a) + 62 * a, 1 - 1 * a, 5 * a)
        m.pisa_en(r=[(0, *PR), (.10, -.128 * e, -.130 * e, -52, .030 * e, 16), (.19, -.130 * e, -.190 * e, -66, 0, 0), (.66, -.130 * e, -.190 * e, -66, 0, 0), (.80, -.126 * e, -.120 * e, -46, .026 * e, 14), (D - .03, *PR)]); T_, Q_ = m.mundo(); S = T_[:, m.e.i['upperarm_l']]; L = (np.linalg.norm(p.esq.t[p.esq.i['lowerarm_l']]) + np.linalg.norm(p.esq.t[p.esq.i['hand_l']])) * .985 + .080 * e; fw = u_(n3(.02, -.03, 1.0)); up = u_(n3(-.13, 1, .03)); P1 = S + fw * L; P0 = Z.con(m, Z.PB); k = _1(a); P = P0 * (1 - k) + P1 * k + n3(.5, .1, .3) * .10 * np.sin(np.pi * k); q0, q1 = (cu.empuna(n3(*x), n3(*y), 4.0) for x, y in ((Z.UB, Z.FB), (up, fw - n3(0, .0, 0)))); g = cu.qslerp(np.tile(q0, (m.n, 1)), np.tile(q1 if q0 @ q1 > 0 else -q1, (m.n, 1)), a); R_ = qmat(g); an = math.radians(4.0); Yb = R_[:, :, 2] * math.cos(an) + R_[:, :, 1] * math.sin(an); Zb = R_[:, :, 1] * math.cos(an) - R_[:, :, 2] * math.sin(an)
        Zb = u_(Zb + at(0, -.24, 0) * _1(go)); Z.arco(m, P, Yb, Zb, codo=(.95, -.35, -.10)); m.dedos('l', -.10 * go, 0); o, B = Z.marco_arco(m); R0 = o + np.einsum('fij,j->fi', B, n3(0, 0, HC.TRAS)); anc = m.con('Head', hh((-.034, -.072, .060))); N = R0 * (1 - _1(dr)) + anc * _1(dr); aire = anc + n3(-.45, .05, -1) * .135 * e; N = np.where((t > su)[:, None], anc * (1 - _1(go)) + aire * _1(go), N)
        lleva1(m, 'r', p.w('pelvis', (-.172, 1.075, .142)), ((.30, -.94, .14), (.90, .28, -.30)), (-1.0, -.22, -.42), con='pelvis'); ded = onda(t, (0, .2), (.10, 1), (su, 1), (su + .03, .15, 'a'), (D, .3)); Z.engancha(m, N, (.06, -.02, 1), (-.20, 1, .05), (-.75, .10 + .25, -1), ma, ded); ag = (t <= su + 1e-6) * onda(t, (.10, 0), (.15, 1), (su, 1)); Z.ojos(m, 0, 0); Z.parpadea(m, su + .10, entorna=.10 * a); Z.tensa(m, ag, su); O.append(m.listo('atacar_1', golpe=su)); print(f'    el tiro: la cuerda se va {m.tiro * 100:.0f} cm atrás')
    # ================================================================ lo que falta, prestado de la arcanista
    PR_ = ['atacar_2', 'atacar_3', 'lanzar', 'abanico', 'nova', 'clavar', 'al_cielo', 'canalizar', 'herido_f', 'herido_b', 'herido_l', 'herido_r', 'aturdido', 'morir_1', 'rodar', 'levantarse', 'entrada']
    for n, m in prestados(p, [x for x in PR_ if quiero(x)]).items():
        if n in ('herido_f', 'herido_b', 'herido_l', 'herido_r', 'aturdido', 'lanzar', 'abanico', 'nova', 'clavar', 'al_cielo', 'canalizar', 'entrada'): w = .92; Z.arco(m, Z.con(m, Z.PB), Z.sigue(m, Z.UB, 'pelvis'), Z.sigue(m, Z.FB, 'pelvis'), w=w)
        else: m.dedos('l', .84, .74)
        m.dedos('r', .25 if not n.startswith('atacar') else .8, .15); O.append({**m.listo(n, **m.evs)})
    orden = ['quieto', 'caminar', 'correr', 'atacar_1']; return sorted(O, key=lambda k: orden.index(k['n']) if k['n'] in orden else 9)
