"""Pelear, recibir y caer (28 dic 2026): lo que le hace falta a la gente que sí pelea (los Cenicientos que se contratan con Hald). Va encima de gente_gestos: el cuerpo lo mueve esto y las manos, con lo que llevan, cada quien en su archivo.

- `corre(p)`: la carrera de un adulto cargado.
- `basicos(p, manos)`: alerta, correr, herido_f, herido_b, aturdido, morir_1 (de espaldas) y morir_2 (de rodillas y de lado). `manos(m, clip)` se llama con el cuerpo ya puesto, como en gente_gestos.comunes; en los que caen, `m.t0` es cuándo se le abre la mano.
- `suelta(m, hueso, t0, dura, lugar, giro)`: lo que se le cae de la mano hasta quedar en el piso.
- `asta(m, H, y, sep)`: las dos manos en un palo largo."""
import math, numpy as np
from gente_gestos import *
from gente_gestos import Acto, camina, anda, H2, at, n3
from gente import cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm
from vecinos import derecho_q
def de(p, nombre, K, n, fps):
    """Un movimiento de la biblioteca leído a otro ritmo: K = [(segundo nuevo, segundo de allá)]."""
    a, b = zip(*K); o = cu.de_ual(p.esq, nombre).tiempo(lambda x: np.interp(x * 30 / fps, a, b), n); o.fps = fps; return o
def corre(p, T=.74, paso=1.78, **k): return camina(p, **{**dict(T=T, paso=paso, abre=.75, alza=.165, talon=56, dobla=14, bamboleo=.8, baja=.055, brazos=.5, fps=30, base='Jog_Fwd_Loop', cabecea=1.2, apoyo=.36, yaw=4), **k})
def suelta(m, hueso, t0, dura, lugar, giro, bota=.05, gira=0.0):
    """Desde t0 cae de la mano hasta `lugar` con el giro `giro` (los dos en el mundo); antes sigue a la mano. Se llama cuando el cuerpo ya está en su sitio definitivo."""
    T, Q = m.mundo(); i = m.e.i[hueso]; k = int(round(t0 * m.fps)); t = m.t; u = np.clip((t - t0) / dura, 0, 1); a, b = T[k, i], np.asarray(lugar, float); P = at(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u ** 2 + bota * np.sin(np.pi * np.clip((t - t0 - dura) / .16, 0, 1)), a[2] + (b[2] - a[2]) * u); g = cu.qslerp(np.broadcast_to(Q[k, i], (m.n, 4)), np.broadcast_to(np.asarray(giro, float), (m.n, 4)), u ** 1.3); s = (t >= t0)[:, None]
    m.pon(hueso, np.where(s, P, T[:, i]), np.where(s, g, Q[:, i])); return m
def asta(m, H, y, sep=.42, corte_r=(-.35, -.55, .75), corte_l=(.45, -.35, .80), codo_r=(-.75, -.60, -.45), codo_l=(.60, -1, -.10), w_l=1.0, w=1.0, hueso=None, mira=(0, 0, 1)):
    """El palo pasa por H (la mano derecha) hacia `y`; la izquierda va `sep` más adelante. Con `hueso`, además lo deja clavado ahí (si no, sigue a la derecha)."""
    H = np.broadcast_to(np.asarray(H, float), (m.n, 3)); y = u_(np.broadcast_to(np.asarray(y, float), (m.n, 3))); m.empuna('r', H, y, corte_r, codo_r, w); m.dedos('r', .92, .8); sep = np.broadcast_to(np.asarray(sep, float), (m.n,)); m.empuna('l', H + y * sep[:, None], y, corte_l, codo_l, w_l); k = np.clip(np.asarray(w_l, float), 0, 1); m.dedos('l', .90 * k + .25 * (1 - k), .8 * k)
    if hueso: m.pon(hueso, H, derecho_q(y, mira))
    return H, y
def basicos(p, manos, car=None, solo=None, cuelga=None, cuelga_g=None):
    q = {**dict(corre={}, peso=1.0, mareo=1.0), **(car or {})}; O = []; quiero = lambda n: solo is None or n in solo; cg = cuelga_g or cuelga; e = p.e
    if quiero('alerta'):                                                                               # se le endereza el cuerpo, da medio paso y baja la cabeza detrás del arma
        m = Acto(p, .95, 24); t = m.t; a = onda(t, (0, 0), (.16, 1.12, 'a'), (.34, .92), (.95, .88)); m.a = a; m.respira(.8, 1); m.baja(.050 * a * e, .020 * a * e); m.dobla(a, x=8); m.cabeza(0, 7 * a, 0); m.gira('clavicle_l', Z_, 6 * a); m.gira('clavicle_r', Z_, -6 * a); m.pisa_en(); manos(m, 'alerta'); O.append(m.listo('alerta', cuelga=cg, planta=.16))
    if quiero('correr'): m = corre(p, **q['corre']); anda(m); manos(m, 'correr'); O.append(m.listo('correr', m.vel, cg, pie_r=.01, pie_l=round(.5 * m.D, 3)))
    for n, s in (('herido_f', -1), ('herido_b', 1)):
        if not quiero(n): continue
        m = Acto(p, .42, 30); t = m.t; a = onda(t, (0, 0), (.07, 1, 'a'), (.19, .62), (.42, 0)) / q['peso']; m.a = a; m.corre(.012 * a, -.022 * a, .045 * s * a); m.gira('pelvis', X_, 4 * s * a); m.dobla(a, x=15 * s, y=11, z=-4); m.cabeza(9 * a, -13 * s * a, -8 * a); m.gira('clavicle_l', Z_, 8 * a); m.gira('clavicle_r', Z_, -8 * a); m.pisa_en(); manos(m, n); O.append(m.listo(n, cuelga=cg))
    if quiero('aturdido'):                                                                             # las rodillas flojas, la cabeza que da vueltas
        T = 2.0; m = Acto(p, T, 24, True); u = m.u; c, z = np.cos(H2 * u), np.sin(H2 * u); k = q['mareo']; m.a = c; m.corre(.040 * k * c, (-.060 + .010 * np.cos(2 * H2 * u)) * e, .022 * k * z); m.gira('pelvis', Z_, -4 * k * c); m.gira('pelvis', X_, 4 + 2 * z); m.dobla(1, x=15 + 4 * z, y=6 * z, z=5 * k * c); m.cabeza(13 * k * c, -17 + 9 * k * z, 12 * k * np.cos(H2 * (u - .14))); m.pisa_en(); manos(m, 'aturdido'); O.append(m.listo('aturdido', cuelga=cuelga))
    if quiero('morir_1'):                                                                              # de espaldas: el golpe lo levanta, se le van los pies y cae entero
        m = Acto(p, 1.75, 26); t = m.t; m.t0 = .34; b = de(p, 'Death01', [(0, .10), (.34, .62), (.80, 1.12), (1.20, 1.80), (1.75, 2.35)], m.n, 26); m.mezcla(b, onda(t, (0, 0), (.22, 1))); m.puestos = True; m.a = onda(t, (0, 0), (.12, 1, 'a'), (.5, 1)); manos(m, 'morir_1'); O.append(m.listo('morir_1', cuelga=cg, suelta_arma=.36, golpe_piso=.84))
    if quiero('morir_2'):                                                                              # se le doblan las rodillas, aguanta un momento, y se va de lado
        m = Acto(p, 2.05, 26); t = m.t; m.t0 = 1.05; a = onda(t, (0, 0), (.12, 1, 'a'), (.40, .55), (.8, .5)); k = onda(t, (.18, 0), (.62, 1, 'g'), (.70, .96, 'a'), (.80, 1)); c = onda(t, (1.02, 0), (1.52, 1, 'g'), (1.60, .965, 'a'), (1.70, 1)); m.a, m.k, m.c_ = a, k, c; m.gira('pelvis', X_, 5 * a + 6 * k); m.dobla(1, x=15 * a + 10 * k - 8 * c, y=-6 * k - 12 * c, z=9 * c); m.cabeza(-6 * c, -11 * a - 13 * k + 10 * c, 14 * k - 20 * c); m.hinca(w=k)
        fi = np.radians(-80 * c); r0 = m.r.copy(); T0 = m.T0[0]; h = (T0 + r0)[:, 1]; m.gira('pelvis', Z_, np.degrees(fi)); m.gira('pelvis', Y_, 12 * c); m.r = r0 + at(.40 * c * e, -(h - .175 * e) * c, .04 * c); m.puestos = True; manos(m, 'morir_2'); O.append(m.listo('morir_2', cuelga=cg, rodillas=.60, suelta_arma=1.06, golpe_piso=1.52))
    return O
PEDIDOS = ('quieto', 'quieto_2', 'alerta', 'caminar', 'correr', 'atacar_1', 'atacar_2', 'herido_f', 'herido_b', 'aturdido', 'morir_1', 'morir_2')
def agarrado(m, H0, Y0, GR, pie, hacia=(-.55, 0, .84), sep=.12, t1=1.12, t2=1.66, mano=(.700, .065, .430)):
    """Las manos en `morir_2` del que lleva un palo largo: lo clava, se agarra mientras se le doblan las piernas, lo suelta y el palo cae solo hacia `hacia`. H0, Y0: por dónde lo traía agarrado; GR: de la mano a la contera; pie: dónde lo clava."""
    t = m.t; cae = onda(t, (t1, 0), (t2, 1, 'g'), (t2 + .07, .985, 'a'), (t2 + .14, 1)); a = (cae * math.pi / 2)[:, None]; y = u_(n3(.02, 1, .06))[None] * np.cos(a) + u_(np.asarray(hacia, float))[None] * np.sin(a); en = onda(t, (0, 0), (.30, 1))[:, None]; H = np.asarray(pie, float) + y * GR + at(0, .016 * cae, 0); Y = u_(np.asarray(Y0) * (1 - en) + y * en); P = H0 * (1 - en) + H * en; w = onda(t, (0, 1), (1.0, 1), (1.18, 0)); dy = onda(t, (0, 0), (.30, .30), (.62, -.10), (1.0, -.16))
    for l, s, q in (('r', -1, 0.0), ('l', 1, sep)): m.empuna(l, P + Y * (dy + q)[:, None], Y, n3(.30 * s, 0, .95), (.60 * s, -1, -.20), w); m.dedos(l, .92 * w + .2 * (1 - w), .8 * w)
    m.pon('arma_r', P, derecho_q(Y, n3(0, .3, 1))); f_ = onda(t, (1.16, 0), (1.56, 1, 'g')); m.mano('r', np.asarray(mano) * m.p.e, np.broadcast_to(n3(.2, .9, .6), (m.n, 3)), f_); m.orienta('hand_r', np.broadcast_to(punto_mano((.10, -.18, .97), (-.95, .25, .10)), (m.n, 4)), f_); return P, Y
