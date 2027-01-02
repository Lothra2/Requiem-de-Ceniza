"""Los movimientos de Hjaldur (2 ene 2027), en metros de la figura de 1,83. Ver actua.py (las posturas clave) y gente_gestos.py (`Acto`).

La pierna derecha casi no dobla: da la vuelta por afuera y el hacha le sirve de bastón. La mano izquierda no se abre nunca, salvo la última vez: cuando necesita las dos, empuja el palo con el puño."""
from actua import *
from norte_espera import *
from comun_cuerpos import u_, sm, mez, qmat, qmul, qinv, qrot, qeje, qnor, cu
import hjaldur_hielo as HI
ASIENTO = .448
def en_palo(u, f):
    """El giro del hacha: el palo hacia `u`, el filo hacia `f`."""
    u = u_(np.asarray(u, float)); f = np.asarray(f, float); f = u_(f - u * (f * u).sum(-1, keepdims=True)); return qnor(cu.qdem(np.stack([f, u, np.cross(f, u)], -1)))
CIERRA = dict(l=((48, 58, 34), (48, 58, 34), (47, 57, 34), (44, 57, 34)), r=((38, 54, 30), (38, 52, 30), (37, 52, 30), (34, 52, 30)))      # lo que le falta a cada falange (desde la mano a medio cerrar en que se esculpió) para el puño de la zurda, y para envolver el palo con la derecha: la punta de los dedos vuelve hacia la palma
ABRE_D = (33, 36, 26)                                                                                    # y lo que se le quita a cada una para la palma abierta
PULGAR = dict(l=((.62, .77, .04), (.74, .56, -.37), (.08, -.06, -.99)), r=((.70, .70, .14), (.66, .30, -.69), (.20, .02, -.98)))      # el pulgar cerrado, cruzado por encima de los otros: hacia dónde va cada falange (hacia la palma, a lo largo, hacia su lado)
class Acto(M.Acto):
    """El `Acto` de la gente, con sus manos: un hueso por falange."""
    def dedos(s, l, cierra=0.0, pulgar=None, abre=0.0):
        """`cierra`: 1 cerrada (el puño, o el palo), 0 como se esculpió, -1 abierta. Puede ser uno por dedo (del índice al pulgar)."""
        uno = lambda k: np.broadcast_to(np.asarray(cierra[k] if isinstance(cierra, (list, tuple)) else cierra if k < 4 or pulgar is None else pulgar, float), (s.n,))
        for k, A in enumerate(CIERRA[l]): c = uno(k); [s.tuerce(f'dedo_{l}{k + 1}_{j + 1}', Z_, np.where(c > 0, a, b) * c) for j, (a, b) in enumerate(zip(A, ABRE_D))]
        w = np.clip(uno(4), -.45, 1); sd = 1 if l == 'l' else -1; antes = np.array([0, 0, 0, 1.0]); giro = antes
        for j, D in enumerate(PULGAR[l]): i = s.e.i[f'dedo_{l}5_{j + 1}']; r0 = s.p.esq.q[i]; a = cu.qentre(u_(qrot(r0, Y_)), qrot(qinv(giro), u_(n3(D[0] * sd, D[1], D[2])))); giro = qmul(giro, qmul(a, r0)); s.q[:, i] = qmul(_parte(a, w), np.broadcast_to(r0, (s.n, 4)))
        return s
def _parte(q, w):
    """Un pedazo de un giro (negativo: para el otro lado)."""
    q = np.asarray(q, float) * (1 if q[3] >= 0 else -1); a = 2 * math.acos(min(1, q[3])); e = q[:3] / max(1e-9, math.sin(a / 2)); return qeje(np.broadcast_to(u_(e + 1e-12), (len(w), 3)), a * w)
def en_palo(u, f):
    """El giro del hacha: el palo hacia `u`, el filo hacia `f`."""
    u = u_(np.asarray(u, float)); f = np.asarray(f, float); f = u_(f - u * (f * u).sum(-1, keepdims=True)); return qnor(cu.qdem(np.stack([f, u, np.cross(f, u)], -1)))
def _tp(m, v, d=3):
    """Un valor fijo, uno por cuadro, o unas claves [(segundo, valor[, 'g']), ...]."""
    if isinstance(v, list): return pista(m.t, *v)
    return np.broadcast_to(np.asarray(v, float), (m.n, d) if d > 1 else (m.n,))
def empuja(m, lugar, u, hacia, codo, w=1.0):
    """La zurda no agarra: el puño cerrado aprieta contra el palo, por detrás de hacia donde va."""
    X = u_(hacia - u * (hacia * u).sum(-1, keepdims=True)); y = np.cross(u, X); m.mano('l', lugar - X * .112 - y * .095, codo, w); m.orienta('hand_l', qnor(cu.qdem(np.stack([X, y, u], -1))), w); m.dedos('l', 1)
def hacha(m, B, u, f, r=None, l=None, wr=1.0, wl=1.0, rc=(-.2, .2, 1), lc=(.3, .2, 1), codo_r=(-.9, -.5, -.3), codo_l=(.9, -.5, -.2)):
    """El hacha con su punta de abajo en `B`, el palo hacia `u` y el filo hacia `f`. `r`: a qué alto del palo va la derecha; `l`: dónde empuja el puño de la izquierda (o None); `rc`: hacia dónde los nudillos; `lc`: hacia dónde empuja; `wr`, `wl`: cuánto la tiene cada una. Todo fijo o por claves."""
    B, u, f = _tp(m, B), u_(_tp(m, u)), _tp(m, f); m.pon('hacha', B, en_palo(u, f)); m.palo = (B, u, f)
    if r is not None: w = _tp(m, wr, 1); m.empuna('r', B + u * _tp(m, r, 1)[:, None], u, _tp(m, rc), _tp(m, codo_r), w); m.dedos('r', np.where(w > .5, 1.0, .25) if np.min(w) < 1 else 1)
    if l is not None: empuja(m, B + u * _tp(m, l, 1)[:, None], u, _tp(m, lc), _tp(m, codo_l), _tp(m, wl, 1))
def cara(m, pena=.6, parp=.16, boca=0.0, mira=(0.0, 0.0), ceno=0.0):
    """La cara: `pena`, las puntas de adentro de las cejas para arriba; `parp`, cuánto le pesan los párpados (1 cerrados); `boca`, cuánto abre; `mira`, los ojos (a su izquierda, para arriba), en grados. Todo puede ser por cuadro."""
    for l, s in (('l', 1), ('r', -1)): m.tuerce(f'ceja_{l}', Z_, -s * (17 * np.asarray(pena) - 12 * np.asarray(ceno))); m.tuerce(f'parpado_{l}', X_, 37 * np.clip(parp, 0, 1)); m.tuerce(f'ojo_{l}', Y_, mira[0]); m.tuerce(f'ojo_{l}', X_, -np.asarray(mira[1]))
    m.tuerce('quijada', X_, 12.0 * np.asarray(boca)); return m
DENTRO = ((-.965, .215, .05), (-.16, -.63, .76)); CODO_L = (1.0, -.25, -.10)                            # la zurda con la palma para arriba y hacia uno: hacia dónde los dedos, hacia dónde el pulgar y hacia dónde el codo
def puno_en(m, *K, codo=CODO_L):
    """El puño contra el cuerpo: claves (segundo, lugar de la muñeca en la figura de pie[, (dedos, pulgar)]), viajando con el pecho. Siempre con la palma a la vista, como quien lleva algo adentro (del revés no se lee que está cerrado)."""
    mano_en(m, 'l', [(k[0], 'c', k[1], *(k[2] if len(k) > 2 and not isinstance(k[2], str) else DENTRO), codo, 1, *(k[-1:] if isinstance(k[-1], str) else ())) for k in K]); return m
VIENTRE = (.135, 1.120, .262)                                                                            # donde la lleva siempre
def parpadea(m, *cuando, peso=.14):
    """Los párpados: pesados, y un pestañeo lento en cada segundo de `cuando`."""
    b = np.zeros(m.n)
    for s in cuando: b = np.maximum(b, onda(m.t, (s - .10, 0), (s, 1), (s + .06, 1), (s + .26, 0)))
    return peso + (1 - peso) * b
def hombros(m, k): m.gira('clavicle_l', Z_, 15 * np.asarray(k)); m.gira('clavicle_r', Z_, -15 * np.asarray(k))
def tiembla(m, k, hz=7.0, dado=3):
    """Tirita (o hace fuerza): `k` por cuadro, en grados."""
    for i, (h, e) in enumerate((('spine_02', Z_), ('spine_03', X_), ('Head', Z_), ('clavicle_r', Z_))): m.gira(h, e, np.asarray(k) * ruido1(m.t, hz + i * .7, dado + i, m.D if m.bucle else None))
IZQ, DER = (.165, .035, 16), (-.190, .130, -30)                                                           # dónde planta los pies: el derecho afuera y adelante, porque no dobla
PIE = (.030, .955, -.010); TZ = -.42                                                                      # la cadera de pie; y a cuánto detrás de él queda el asiento
PALO0 = ((-.480, 0, .240), (.035, 1, .01), (-.75, 0, .66), 1.100)                                         # el hacha de bastón: punta, hacia dónde va, el filo, y a qué alto la agarra
def quietos(m): return dict(l=[(0, *IZQ)], r=[(0, *DER)])
def al_rededor(*K, base=PIE): return [(k[0], tuple(np.add(base, k[1])), *k[2:]) for k in K]
def baston(m, **k): hacha(m, *PALO0[:3], r=PALO0[3], rc=(.25, .1, 1), **k)
def espera(m, x=7.0, z=-2.5, gi=4.0, al=12.0, la=3.0, pena=.75, ojos=(0, -6), parp=.16, boca=.05): cara(m, pena, parp, boca, ojos); m.dobla(1, x=x, z=z); m.cabeza(gi, al, la)
# ---------------------------------------------------------------- andar: la derecha da la vuelta por afuera, tiesa, y el hacha va con ella
def anda(m, paso=.986, con=True, k=1.0, cojea=1.0):
    """Un ciclo entero. Los pies van clavados: mientras uno pisa corre para atrás justo lo que avanza el cuerpo."""
    e, Q0 = m.p.e, m.p.base.mundo()[1]; u = m.u; ap = .62; H, la = .104 * e, .150 * e; f = lambda u0: (u - u0) % 1.0; suave = lambda s: s * s * (3 - 2 * s)
    def pie(u0, x, yaw, alza, afuera, talon):
        v = f(u0); s = np.clip((v - ap) / (1 - ap), 0, 1); z = np.where(v < ap, paso * (ap / 2 - v), paso * (-ap / 2 + ap * suave(s))); y = alza * np.sin(np.pi * s) ** .8 * (v >= ap); ta = talon * onda(v, (ap - .12, 0), (ap, 1), (ap + .10, .55), (ap + .26, 0)); return x + afuera * np.sin(np.pi * s) * (v >= ap), y, z + .03, yaw, ta
    P = dict(l=pie(0, .150, 12, .085 * k, .015, 34), r=pie(.5, -.185, -27, .030 * k, -.085 * cojea, 9)); b = np.cos(2 * np.pi * (u - .30)); cae_ = onda(f(.5), (0, 0), (.07, 1), (.30, .1), (1, 0))
    m.corre(.048 * b - .012, -.038 - .018 * cae_ + .012 * np.sin(4 * np.pi * (u - .18)), .020); m.gira('pelvis', Z_, 3.4 * b); m.gira('pelvis', Y_, -5 * np.cos(2 * np.pi * u)); m.dobla(1, x=10 + 3.0 * cae_, y=5 * np.cos(2 * np.pi * u), z=-(2.2 + 4.6 * b)); m.cabeza(3 + 2 * b, 12 - 3 * cae_, 2.5 * b)
    for l, (X, y, z, g, ta) in P.items():
        a = np.radians(ta); gr = math.radians(g); fd = n3(math.sin(gr), 0, math.cos(gr)); pa = np.stack([X, y, z], 1) + fd * (la - la * np.cos(a) + H * np.sin(a))[:, None] + Y_ * (la * np.sin(a) + H * np.cos(a))[:, None]; G_ = np.stack([qmul(euler(g, t_), Q0[m.p.base.i[f'foot_{l}']]) for t_ in ta]); m.alcanza((f'thigh_{l}', f'calf_{l}', f'foot_{l}'), pa, np.broadcast_to(n3(.22 if l == 'l' else -.30, 0, 1), (m.n, 3))); m.orienta(f'foot_{l}', G_)
    m.puestos = True
    if con: v = f(.47); s = np.clip((v - ap) / (1 - ap), 0, 1); z = np.where(v < ap, paso * (ap / 2 - v), paso * (-ap / 2 + ap * suave(s))); B = np.stack([-.50 - .03 * np.sin(np.pi * s), .070 * np.sin(np.pi * s), z + .24], 1); hacha(m, B, np.stack([.05 + 0 * s, 1 + 0 * s, -.55 * (z / 1.1)], 1), (-.75, 0, .66), r=1.100, rc=(.25, .1, 1))          # el bastón se planta con la pierna mala y avanza con ella
    return dict(zancada=paso * 2.19, ev=dict(pisa_l=0.0, pisa_r=.5 * m.D, baston=.47 * m.D))
POSES = ('pose_pie', 'pose_sienta', 'pose_alza')
BRAZO_L = (.395, .828, TZ + .120); EN_BRAZO_L = ((-.20, .16, .965), (-.30, .93, -.21), (.9, -.4, -.3)); BRAZO_R = (-.405, .798, TZ + .215); EN_BRAZO_R = ((.02, -.28, .95), (.95, .05, .0), (-.9, -.4, -.3))      # las manos en los brazos del trono: la zurda, cerrada y de costado
def sentado_(m, cabeza=(-6, -16, -9), lugar=(0, ASIENTO + .115, TZ), puno=True, parp=.72):
    cara(m, .55, parp, 0, (0, -14)); m.dobla(1, x=-2, z=-2); m.cabeza(*cabeza); posa(m, [(0, lugar)], [(0, (0, -3, 0))], dict(l=[(0, .165, TZ + .405, 12)], r=[(0, -.210, TZ + .640, -20, 0, (-.2, .9, 1))]), piso=False)
    if puno: mano_en(m, 'l', [(0, 'm', BRAZO_L, *EN_BRAZO_L, 1)])
RECOSTADA = ((-.620, 0, TZ + .560), (.13, 1, -.27), (-.85, 0, .55))                                      # el hacha, apoyada en el brazo del trono
def clips(p, solo=None):
    O = []; quiero = lambda n: solo is None or n in solo
    def hecho(n, T, fps, bucle, f_):
        if not quiero(n): return
        m = Acto(p, T, fps, bucle); ev = f_(m) or {}; m.puestos = True; z = ev.pop('zancada', None); pi = ev.pop('pistas', None); k = m.listo(n, **ev.pop('ev', ev)); k.update({'zancada': z} if z else {}); k.update({'pistas': {**(k.get('pistas') or {}), **pi}} if pi else {}); O.append(k)
    # ---- las tres de la lámina
    def pose_pie(m): espera(m, gi=6, al=12, pena=.8, ojos=(0, -8)); posa(m, [(0, PIE)], [(0, (6, 2, -2))], quietos(m), piso=False); puno_en(m, (0, VIENTRE)); baston(m)
    def pose_sienta(m): sentado_(m, (-4, -6, -3)); mano_en(m, 'r', [(0, 'm', BRAZO_R, *EN_BRAZO_R, .1)]); hacha(m, *RECOSTADA)
    def pose_alza(m): cara(m, 1.0, .05, .35, (0, -14)); m.dobla(1, x=-13, y=-8); m.cabeza(4, -6, 4); posa(m, [(0, (.0, .945, .0))], [(0, (-10, -4, 0))], dict(l=[(0, .190, .250, 14)], r=[(0, -.180, -.170, -34)]), piso=False); hacha(m, (.250, 1.600, .330), (-.36, .74, -.57), (-.1, .60, .80), r=.66, l=.10, rc=(-.2, .7, .7), lc=(.0, .6, .8), codo_r=(-1, .2, .2), codo_l=(1, -.1, .3))
    for n, f_ in (('pose_pie', pose_pie), ('pose_sienta', pose_sienta), ('pose_alza', pose_alza)): solo and n in solo and hecho(n, .1, 10, False, f_)
    # ---- esperar. No respira: el que dejó de respirar y siguió hablando es él
    def quieto(m):
        s, q = np.sin(H2 * m.u), np.sin(H2 * m.u + 1.3); espera(m, x=7 + .9 * s, z=-2.5 + .8 * q, gi=4 + 2.5 * np.sin(H2 * m.u + .6), al=12 + 1.0 * q, la=3 + .8 * s, parp=parpadea(m, 1.6, 4.9)); posa(m, [(t * m.D, (PIE[0] + .012 * math.sin(H2 * t), PIE[1] - .005 * (1 - math.cos(H2 * t)) / 2, PIE[2] + .006 * math.sin(H2 * t + 1) - .006 * math.sin(1))) for t in np.linspace(0, 1, 9)], [(0, (6, 2, -2))], quietos(m), piso=False); puno_en(m, (0, VIENTRE), (m.D * .5, tuple(np.add(VIENTRE, (.004, .010, .002)))), (m.D, VIENTRE)); baston(m)
    hecho('quieto', 6.4, 8, True, quieto)
    def quieto_2(m):                                                                                   # se la acerca a la boca y sopla, como se aviva una brasa. No le sale nada. La mira
        t = m.t; a = onda(t, (.2, 0), (1.3, 1), (4.5, 1), (5.6, 0)); so = onda(t, (1.75, 0), (2.0, 1), (2.35, .9), (2.6, 0)) + onda(t, (2.95, 0), (3.15, 1), (3.4, .9), (3.6, 0)); mi = onda(t, (3.7, 0), (4.0, 1), (4.6, 1), (5.2, 0)); cara(m, .75 + .25 * a, parpadea(m, 1.1, 4.95) + .22 * so + .10 * a, .05 + .32 * so, (0, -6 - 20 * a * (1 - so))); m.dobla(1, x=7 + 9 * a + 3 * so, z=-2.5 + 2 * a); m.cabeza(4 + 8 * a, 12 - 27 * a - 5 * mi + 4 * so, 3 - 6 * a); posa(m, [(0, PIE), (1.6, tuple(np.add(PIE, (0, -.010, .012)))), (4.4, tuple(np.add(PIE, (0, -.010, .012)))), (m.D, PIE)], [(0, (6, 2, -2))], quietos(m), piso=False)
        g = ((-.90, .40, -.05), (.02, -.28, .95)); bo = (.165, 1.395, .285); ba = (.160, 1.325, .300); puno_en(m, (0, VIENTRE), (.2, VIENTRE), (1.45, bo, g), (3.6, bo, g), (4.1, ba, g), (4.6, ba, g), (5.7, VIENTRE), (m.D, VIENTRE)); baston(m); return dict(sopla=1.9)
    hecho('quieto_2', 5.9, 10, False, quieto_2)
    def alerta(m): t = m.t; a = onda(t, (.10, 0), (.55, 1, 'a'), (m.D, 1)); espera(m, x=7 - 6 * a, gi=4 * (1 - a), al=12 - 3 * a, la=3 + 3 * a, pena=.75 + .2 * a, ojos=(0, -6 - 4 * a), parp=parpadea(m, .22, peso=.12) * (1 - .5 * a), boca=.05 + .25 * onda(t, (.8, 0), (1.0, 1), (1.2, .2), (1.35, .8), (1.6, 0))); posa(m, al_rededor((0, (0, 0, 0)), (.6, (0, .014, -.02)), (m.D, (0, .010, -.01))), [(0, (6, 2, -2))], quietos(m), piso=False); puno_en(m, (0, VIENTRE), (.6, (.130, 1.200, .255)), (m.D, (.132, 1.180, .256))); baston(m)
    hecho('alerta', 1.8, 14, False, alerta)
    # ---- el trono. Una gota que le cae cada tanto de la punta de la barba, y nada más
    def sentado(m):
        sentado_(m, parp=.78); mano_en(m, 'r', [(0, 'm', BRAZO_R, *EN_BRAZO_R, .1)]); hacha(m, *RECOSTADA); T_, Q_ = m.mundo(); i = m.e.i['gota']; pa = Q_[0, m.e.p[i]]; y = T_[0, i][1]; g = 3.9; cae_ = np.where(m.t < 5.2, .016 * sm(2.0, 5.2, m.t), .016 + .5 * g * np.maximum(0, m.t - 5.2) ** 2); cae_ = np.where(cae_ > y - .005, 0, cae_); open(f'{C.TMP}/gota.txt', 'w').write(f'{T_[0, i][0]:.4f} {T_[0, i][2] - TZ:.4f}'); return dict(pistas={'gota': qrot(np.broadcast_to(qinv(pa), (m.n, 4)), np.stack([0 * cae_, -cae_, 0 * cae_], 1))}, ev=dict(gota=5.2 + math.sqrt(max(.01, 2 * (y - .02) / g))))
    hecho('sentado', 8.0, 12, True, sentado)
    def levantarse(m):
        t = m.t; D = m.D; cara(m, pista(t, (0, .55), (.9, .7), (2.4, .2), (2.7, 1.0), (D, .8)), np.clip(pista(t, (0, .78), (.35, .78), (.75, .10), (2.2, .25), (2.45, .8), (2.8, .1), (D, .16)), 0, 1), pista(t, (0, 0), (2.2, .05), (2.5, 1.0), (3.1, .5), (4.2, .1), (D, .05)), (0, pista(t, (0, -14), (.9, -2), (D, -6))))
        fz = onda(t, (1.1, 0), (1.5, 1), (1.72, 1), (1.85, 0), (2.1, .2), (2.42, 1.3), (2.6, .2), (3.0, .8), (3.9, .4), (4.5, 0)); m.dobla(1, x=pista(t, (0, -2), (1.0, -2), (1.55, 9), (1.80, -3, 'g'), (2.25, 2), (2.60, 24, 'g'), (3.4, 24), (4.3, 12), (D, 7)), z=-2.3); tiembla(m, 1.5 * fz); m.cabeza(pista(t, (0, -6), (.9, 2), (D, 4)), pista(t, (0, -16), (.35, -16), (1.0, 6), (1.75, 14), (2.6, 4, 'g'), (3.4, 10), (D, 12)), pista(t, (0, -9), (1.0, 0), (D, 3))); S0 = (0, ASIENTO + .115, TZ)
        posa(m, [(0, S0), (1.05, S0), (1.55, (0, ASIENTO + .128, TZ + .035)), (1.80, (0, ASIENTO + .112, TZ - .002), 'g'), (2.25, (0, ASIENTO + .115, TZ + .005)), (2.62, (0, ASIENTO + .180, TZ + .130), 'g'), (3.35, (.01, .800, TZ + .270)), (4.2, (.03, .935, -.060)), (D, PIE)], [(0, (0, -3, 0)), (1.05, (0, -3, 0)), (1.55, (0, 6, 0)), (1.80, (0, -4, 0), 'g'), (2.25, (0, 2, 0)), (2.62, (0, 17, 0), 'g'), (3.35, (2, 20, -3)), (4.2, (5, 7, -3)), (D, (6, 2, -2))], dict(l=[(0, .165, TZ + .405, 12), (D, .165, TZ + .405, 12)], r=[(0, -.210, TZ + .640, -20, 0, (-.2, .9, 1)), (3.30, -.210, TZ + .640, -20, 0, (-.2, .6, 1)), (3.55, 'w', (-.205, .190, .205), (-24, -6, 0), (-.25, .3, 1)), (3.85, -.190, .130, -30, 0, (-.25, 0, 1), 'g'), (D, *DER)]), piso=False)
        mano_en(m, 'l', [(0, 'm', BRAZO_L, *EN_BRAZO_L, 1), (2.9, 'm', BRAZO_L, *EN_BRAZO_L, 1), (4.3, 'c', VIENTRE, *DENTRO, CODO_L, 1), (D, 'c', VIENTRE, *DENTRO, CODO_L, 1)]); mano_en(m, 'r', [(0, 'm', BRAZO_R, *EN_BRAZO_R, .1), (.9, 'm', BRAZO_R, *EN_BRAZO_R, .1), (1.3, 'm', (-.50, .93, TZ + .40), (-.2, .1, .97), (.3, .9, 0), (-.9, -.4, -.3), .2), (D, 'm', (-.50, .95, TZ + .42), (-.2, .1, .97), (.3, .9, 0), (-.9, -.4, -.3), .2)])
        hacha(m, [(0, RECOSTADA[0]), (1.35, RECOSTADA[0]), (2.0, (-.560, 0, .250)), (D, PALO0[0])], [(0, RECOSTADA[1]), (1.35, RECOSTADA[1]), (2.0, (.04, 1, -.10)), (3.4, (.03, 1, -.06)), (D, PALO0[1])], [(0, RECOSTADA[2]), (D, PALO0[2])], r=[(0, .93), (2.2, .93), (3.6, 1.06), (D, PALO0[3])], wr=[(0, 0), (1.15, 0), (1.45, 1), (D, 1)], rc=(.25, .1, 1)); return dict(cruje=1.35, arranca=2.50, piso=3.42, planta=3.85)
    hecho('levantarse', 5.2, 16, False, levantarse)
    def caminar(m): cara(m, .7, .18, .05, (0, -8)); r_ = anda(m); puno_en(m, (0, VIENTRE), (m.D * .55, tuple(np.add(VIENTRE, (0, -.014, .006)))), (m.D, VIENTRE)); return r_
    hecho('caminar', 2.25, 20, True, caminar)
    import hjaldur_pelea as HP; HP.clips(p, hecho)
    return O
