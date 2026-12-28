"""Los movimientos de la gente del acto 1 (taller de gente.py). Un `Acto` es un movimiento en construcción (clips_ual.Mov) que además sabe de la persona: respira, pasa el peso, mira, habla con las manos, agarra cosas de verdad y deja los
pies clavados. De la biblioteca UAL (CC0) sale el fondo (el vaivén de estar parado, el de caminar); la postura, el peso y lo que cada uno hace se ponen acá.

Lugares en metros, en el sentido de la persona (mira a +Z, su izquierda es +X). Un lugar dicho `con` un hueso viaja con él: se dice donde está parada en su reposo."""
import math, numpy as np
import comun_cuerpos as C
from comun_cuerpos import cu, u_, qmat, qmul, qinv, qrot, qeje, qnor, punto_mano
from clips_ual import X_, Y_, Z_, onda, ruido1, empuna, traza, vuelo
TRONCO = ['spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head']; H2 = 2 * math.pi
BRAZO = lambda l: [f'clavicle_{l}', f'upperarm_{l}', f'lowerarm_{l}', f'hand_{l}']
PALMA = np.array([.0285, .0740, 0.0])                                                                  # por dónde pasa lo que se agarra, en la mano cerrada (hacia la palma, a lo largo, hacia el pulgar)
n3 = lambda *a: np.array(a, float)
at = lambda *a: np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in a]), -1)
class Acto(cu.Mov):
    def __init__(s, p, dur, fps=20.0, bucle=False):
        n = int(round(dur * fps)) + 1; super().__init__(p.esq, np.tile(p.esq.q, (n, 1, 1)), np.zeros((n, 3)), (n - 1) / dur); s.p, s.bucle, s.D = p, bucle, dur; s.T0, s.Q0 = p.esq.mundo(); s.pistas = {}; s.fijos = []; s.aire = 1.0; s.pl = {l: list(q) for l, q in p.pies.items()}; s.puestos = False
    @property
    def u(s): return s.t / s.D
    def mundo(s):
        T, Q = super().mundo(); from gente import sin_raiz; return sin_raiz(s.e, T, s.r), Q
    # ---- lo de siempre: respirar, el peso, mirar
    def fondo(s, nombre='Idle_Loop', w=.6, huesos=TRONCO, vueltas=1): cu.suma(s, cu.bucle_n(cu.de_ual(s.e, nombre), s.n, vueltas), w, huesos=huesos); return s
    def respira(s, a=1.0, veces=1, fase=0.0, sube=.006):
        """El pecho se llena más rápido de lo que se vacía."""
        x = (s.u * veces + fase) % 1.0; f_ = np.where(x < .42, .5 - .5 * np.cos(np.pi * x / .42), .5 + .5 * np.cos(np.pi * (x - .42) / .58)); s.gira('spine_02', X_, -1.3 * a * f_); s.gira('spine_03', X_, -2.0 * a * f_); s.gira('neck_01', X_, 1.6 * a * f_); s.gira('Head', X_, 1.2 * a * f_); [s.gira(f'clavicle_{l}', Z_, q * 2.2 * a * f_) for l, q in (('l', 1), ('r', -1))]; s.corre(0, sube * a * (f_ - .5)); s.aliento = f_; return s
    def peso(s, w, corre=.030, k=1.0):
        """Pasa el peso de una pierna a la otra: w de -1 (derecha) a 1 (izquierda)."""
        w = np.broadcast_to(np.asarray(w, float), (s.n,)) * k; s.corre(corre * w, -.006 * np.abs(w)); s.gira('pelvis', Z_, -2.6 * w); s.gira('spine_01', Z_, 1.6 * w); s.gira('spine_03', Z_, 1.8 * w); s.gira('pelvis', Y_, 2.0 * w); s.gira('spine_02', Y_, -2.4 * w); return s
    def cabeza(s, giro=0.0, alza=0.0, ladea=0.0, cuello=.42):
        """Gira la cabeza (grados): giro + a su izquierda, alza + para arriba, ladea + hacia su hombro izquierdo. El cuello pone una parte."""
        for h, k in (('neck_01', cuello), ('Head', 1 - cuello)): s.gira(h, Y_, np.asarray(giro) * k); s.gira(h, X_, -np.asarray(alza) * k); s.gira(h, Z_, -np.asarray(ladea) * k)
        return s
    def dobla(s, a, x=0.0, y=0.0, z=0.0, reparte=(.25, .35, .40)):
        """El tronco: x se agacha, y gira a su izquierda, z se ladea a su izquierda."""
        a = np.broadcast_to(np.asarray(a, float), (s.n,))
        for h, k in zip(TRONCO[:3], reparte):
            for eje, g in ((X_, x), (Y_, y), (Z_, -z)):
                if np.any(g): s.gira(h, eje, a * k * g)
        return s
    def baja(s, y, z=0.0, x=0.0): return s.corre(x, -np.asarray(y, float), z)
    def tiembla(s, hueso, grados, hz=5.0, eje=X_, dado=1): return s.gira(hueso, eje, grados * ruido1(s.t, hz, dado, s.D if s.bucle else None))
    # ---- lugares que viajan con el cuerpo
    def con(s, hueso, lugar): T, q = s.mundo(); i = s.e.i[hueso]; return T[:, i] + qrot(qmul(q[:, i], qinv(s.Q0[i])), np.asarray(lugar, float) - s.T0[i])
    def con_q(s, hueso, giro): T, q = s.mundo(); i = s.e.i[hueso]; return qmul(qmul(q[:, i], qinv(s.Q0[i])), np.broadcast_to(np.asarray(giro, float), (s.n, 4)))
    def hueso(s, h): return s.mundo()[0][:, s.e.i[h]]
    # ---- las manos
    def lleva(s, l, camino_, ritmo=None, codo=None, con='spine_03', w=1.0):
        """La mano por un camino: [(segundo o paso, lugar de la muñeca, (hacia dónde los dedos, hacia dónde el pulgar) o un giro)]. `con`: el hueso con el que viaja (None: fijo en el mundo)."""
        K = [(k, q, g if len(np.shape(g)) == 1 else punto_mano(*g)) for k, q, g in camino_]; P, g = traza(s.t if ritmo is None else ritmo, K); sd = 1 if l == 'l' else -1; codo = n3(.85 * sd, -.75, -.25) if codo is None else np.asarray(codo, float)
        if con: T, q = s.mundo(); i = s.e.i[con]; G = qmul(q[:, i], qinv(s.Q0[i])); P = T[:, i] + qrot(G, P - s.T0[i]); g = qmul(G, g); codo = qrot(G, np.broadcast_to(codo, (s.n, 3)))
        s.mano(l, P, codo, w); s.orienta(f'hand_{l}', g, w); return s
    def dedos(s, l, cierra=0.0, pulgar=None, abre=0.0):
        """cierra: 0 la mano floja del reposo, 1 el puño, negativo la mano tendida."""
        c = np.broadcast_to(np.asarray(cierra, float), (s.n,)); pu = c if pulgar is None else np.broadcast_to(np.asarray(pulgar, float), (s.n,)); s.tuerce(f'dedo_{l}_1', Z_, np.where(c > 0, 56 * c, 22 * c)); s.tuerce(f'dedo_{l}_2', Z_, np.where(c > 0, 62 * c, 26 * c)); s.tuerce(f'dedo_{l}_3', Z_, np.where(pu > 0, 34 * pu, 20 * pu)); return s
    def empuna(s, l, lugar, punta, corte, codo=None, w=1.0, tumba=16.0):
        """La mano cerrada sobre algo que pasa por `lugar` y apunta a `punta` (el lado del pulgar), con los nudillos hacia `corte`. Uno por cuadro o fijo."""
        punta, corte = (np.broadcast_to(np.asarray(x, float), (s.n, 3)) for x in (punta, corte)); g = empuna(punta, corte, tumba); sd = 1 if l == 'l' else -1; T = np.broadcast_to(np.asarray(lugar, float), (s.n, 3)) - np.einsum('fij,j->fi', qmat(g) * n3(sd, 1, 1), PALMA * s.p.km * s.p.e); codo = n3(.85 * sd, -.75, -.25) if codo is None else np.asarray(codo, float); s.mano(l, T, np.broadcast_to(codo, (s.n, 3)), w); s.orienta(f'hand_{l}', g, w); return s
    # ---- lo que lleva en las manos o deja en el piso
    def pon(s, hueso, lugar, giro=None):
        """Deja un hueso de una herramienta donde se le diga en el mundo (uno por cuadro o fijo), esté donde esté la mano de la que cuelga. Se resuelve al final, con el cuerpo ya quieto en su sitio."""
        s.fijos.append((hueso, np.broadcast_to(np.asarray(lugar, float), (s.n, 3)).copy(), None if giro is None else np.broadcast_to(np.asarray(giro, float), (s.n, 4)).copy())); return s
    # ---- los pies
    def pisa_en(s, l=None, r=None, polo=None):
        """Los pies clavados. Sin nada, donde los tiene parada. Claves: (segundo, x, z, hacia dónde mira, alza, talón)."""
        q = {a: b or [(0, *s.pl[a])] for a, b in (('l', l), ('r', r))}; cu.pies(s, s.p.base, q['l'], q['r'], polo or {'l': (.22, 0, 1), 'r': (-.22, 0, 1)}, esc=s.p.e); s.puestos = True; return s
    def hinca(s, una=None, w=1.0, abre=.105, atras=.40, talon=64, alto=.062, z=0.0, x=0.0, punta=6, adelante=.24):
        """De rodillas (con `una`: ese pie queda plantado adelante). `w`: cuánto, por cuadro."""
        e = s.p.e; k = {l: [(0, (x + q * abre) * e, (z - atras) * e, -q * punta, 0, talon)] for l, q in (('l', 1), ('r', -1))}
        if una: q = 1 if una == 'l' else -1; k[una] = [(0, (x + q * (abre + .035)) * e, (z + adelante) * e, q * 14, 0, 0)]
        cu.hinca(s, s.p.base, k['l'], k['r'], {'l': (.12, -.55, 1), 'r': (-.12, -.55, 1)} if una is None else {l: ((.35 if l == 'l' else -.35), .2, 1) if l == una else ((.12 if l == 'l' else -.12), -.55, 1) for l in 'lr'}, esc=e, alto=alto * e, w=w); s.puestos = True; return s
    def sienta(s, alto, z=0.0, l=(.10, .36, 10), r=(-.10, .36, -10), abre=.30):
        """Sentado: `alto` del asiento (m) y dónde van los pies (x, z, hacia dónde miran)."""
        e = s.p.e; s.corre(0, alto + .085 * e - s.T0[0][1], z - s.T0[0][2]); s.pisa_en(l=[(0, *l)], r=[(0, *r)], polo={'l': (abre, .45, 1), 'r': (-abre, .45, 1)}); return s
    def listo(s, nombre, vel=0.0, cuelga=None, piso_tela=.012, cierra=4, **ev):
        """Cierra el bucle, deja caer lo que cuelga y da el clip."""
        if not s.puestos: s.pisa_en()
        if s.bucle: s.cierra(cierra)
        for h, P, Q in s.fijos:                                                                        # (en orden: primero el palo, después lo que va en el palo)
            T, q = s.mundo(); i = s.e.i[h]; pa = s.e.p[i]
            k = pa
            while k >= 0:                                                                              # (lo que ya se corrió la pieza de la que cuelga)
                if s.e.n[k] in s.pistas: pk = s.e.p[k]; T[:, pa] = T[:, pa] + (qrot(q[:, pk], s.pistas[s.e.n[k]]) if pk >= 0 else s.pistas[s.e.n[k]])
                k = s.e.p[k]
            if Q is not None: s.q[:, i] = qmul(qinv(q[:, pa]), Q)
            d = qrot(qinv(q[:, pa]), P - T[:, pa]) - s.e.t[i]; s.pistas[h] = d - (d[-1] - d[0]) * np.linspace(0, 1, s.n)[:, None] if s.bucle else d
            if s.bucle: s.q[-1, i] = s.q[0, i]
        if cuelga: cu.cuelga(s, *cuelga, s.bucle, vel=vel, vueltas=4)
        O = s.dato(nombre, s.bucle, **ev); O['pistas'] = {h: d for h, d in s.pistas.items() if np.abs(d).max() > 1e-4}; O['piso_tela'] = piso_tela; O['aire'] = s.aire; return O

# ---------------------------------------------------------------- los que todos tienen, según la edad y el peso
def camina(p, T=1.15, paso=1.10, abre=1.0, alza=.075, talon=26, dobla=.0, bamboleo=1.0, baja=.030, brazos=.6, fps=30, base='Walk_Loop', arrastra=None, cabecea=1.0, apoyo=.62, yaw=9):
    """Un ciclo de caminar. T segundos, `paso` metros por ciclo a la talla de la persona. `arrastra`: el lado que levanta menos. Da el Acto (los brazos vienen de UAL con `brazos` de fuerza) y a cuánto va."""
    m = Acto(p, T, fps, True); u = m.u; z = paso * p.e / .96; v = z / T; m.fondo(base, .7); m.mezcla(cu.bucle_n(cu.de_ual(p.esq, base), m.n, 1), brazos, [h for l in 'lr' for h in BRAZO(l)[1:3]]); la = np.cos(H2 * (u - .30)); e = p.e
    P = {l: vuelo(u, f0, apoyo + (.04 if arrastra == l else 0), sd * .088 * abre * e, z * apoyo * .48, 0, v, sd * yaw, alza * (.5 if arrastra == l else 1) * e, talon, T, 8) for l, f0, sd in (('l', .5, 1), ('r', .0, -1))}
    m.corre(-.030 * bamboleo * la * e, (-baja + .015 * np.cos(H2 * (2 * u - .60))) * e, .010 * np.cos(H2 * (2 * u - .2))); m.gira('pelvis', Y_, 7 * np.cos(H2 * (u - .02))); m.gira('pelvis', Z_, 3.6 * bamboleo * la); m.gira('spine_01', X_, 2 + dobla * .3); m.gira('spine_02', X_, dobla * .35 + 1.5 * np.cos(H2 * (2 * u - .3))); m.gira('spine_03', X_, dobla * .35); m.gira('spine_03', Y_, -9 * np.cos(H2 * (u - .06))); m.gira('spine_03', Z_, -4.6 * bamboleo * np.cos(H2 * (u - .36))); m.gira('Head', X_, -dobla * .8 + 2.2 * cabecea * np.cos(H2 * (2 * u - .45))); m.gira('Head', Y_, 3 * np.cos(H2 * (u - .10))); m.gira('Head', Z_, 2.6 * bamboleo * np.cos(H2 * (u - .42)))
    m.zancada = z * 2.19; m.vel = v; m.marcha = P; return m
def anda(m, polo=None): cu.pisa(m, m.p.base, m.marcha, polo or {'l': (.20, 0, 1), 'r': (-.20, 0, 1)}, esc=m.p.e); m.puestos = True; return m
def susto(p, dur=2.2, fps=24, baja_=.16, dobla=26, golpe=.16, sigue=1.15):
    """El trueno: el cuerpo entero se encoge de un tirón, se queda un momento y vuelve de a poco. Da el Acto y la curva (0 a 1)."""
    m = Acto(p, dur, fps); t = m.t; a = onda(t, (.04, 0), (golpe, 1.06, 'a'), (golpe + .16, .96), (sigue, .90), (dur - .08, 0)); m.baja(baja_ * a * p.e, -.030 * a); m.dobla(a, x=dobla); m.cabeza(0, -16 * a, 0); m.gira('clavicle_l', Z_, 15 * a); m.gira('clavicle_r', Z_, -15 * a); m.tiembla('spine_03', .9 * onda(t, (golpe, 0), (golpe + .2, 1), (sigue, .7), (dur - .3, 0)), 8.0, X_, 4); return m, a

# ================================================================ los siete de siempre, con el carácter de cada uno
CAR = dict(sin=(), fondo='Idle_Loop', fondo_w=.5, aire=1.0, resp=2, vaiven=.5, lado=0.0, dobla=1.0, mira=1.0, largo=1.0, ritmo=((.9, .7), (1.8, .9), (2.9, 1.0), (4.2, .7)), asiente=3, oreja=12.0, atiende=4.0, susto={}, anda={}, temblor=0.0, habla_y=4.0)
def comunes(p, manos, car=None, solo=None, cuelga=None, cuelga_g=None, asienta=None):
    """`car`: el carácter (CAR). `manos(m, clip)`: dónde van las manos (y lo que llevan) en cada uno; se llama con el cuerpo ya puesto y los pies clavados. `cuelga`, `cuelga_g`: lo que cuelga, en los clips tranquilos y en los movidos. `asienta(m, clip)`: para el que está sentado o tendido, en vez de clavar los pies donde está parado."""
    PI = lambda m, n: asienta(m, n) if asienta else m.pisa_en(); q = {**CAR, **(car or {})}; O = []; quiero = lambda n: (solo is None or n in solo) and n not in q['sin']; L = q['largo']; tie = lambda m: m.tiembla('Head', q['temblor'], 4.4, Y_, 3) if q['temblor'] else None; cuelga_g = cuelga_g or cuelga; mi = q['mira']
    if quiero('quieto'): m = Acto(p, 4.2 * L, 15, True); u = m.u; m.fondo(q['fondo'], q['fondo_w'], vueltas=2); m.respira(q['aire'], q['resp']); m.peso(q['vaiven'] * np.sin(H2 * u) + q['lado'], .022); m.dobla(1, x=1.2 * q['dobla'] * np.sin(H2 * u + .6)); m.cabeza(mi * (6 * np.sin(H2 * u + 1.0) + 3 * np.sin(H2 * 2 * u)), mi * 2.2 * np.sin(H2 * u + 2.2), mi * 2.4 * np.sin(H2 * u + .4)); tie(m); PI(m, 'quieto'); ev = manos(m, 'quieto') or {}; O.append(m.listo('quieto', cuelga=cuelga, **ev))
    if quiero('hablar'): m = Acto(p, 5.6 * L, 18, True); t, u = m.t, m.u; m.fondo('Idle_Talking_Loop', .45, vueltas=2); m.respira(.7 * q['aire'], q['resp']); m.en = en = sum(k * onda(t, (g * L - .22, 0), (g * L, 1, 'g'), (g * L + .34, 0)) for g, k in q['ritmo']); m.peso(q['vaiven'] * 1.1 * np.sin(H2 * u + .5) + q['lado'] * .5, .026); m.dobla(1, x=(1 + 3.6 * en) * q['dobla'], y=q['habla_y'] * np.sin(H2 * u + 2)); m.cabeza(mi * 8 * np.sin(H2 * u + .8), -7 * en + 2, mi * 5 * np.sin(H2 * u * 2 + .2)); tie(m); PI(m, 'hablar'); ev = manos(m, 'hablar') or {}; O.append(m.listo('hablar', cuelga=cuelga, **ev))
    if quiero('escuchar'): m = Acto(p, 4.0 * L, 15, True); u = m.u; m.fondo(q['fondo'], q['fondo_w'] * .8, vueltas=2); m.respira(.9 * q['aire'], q['resp']); m.peso(-q['vaiven'] * .8 + q['lado'] + .2 * np.sin(H2 * u), .022); m.dobla(1, x=q['atiende'] * q['dobla'], y=-3); si = np.maximum(0, np.sin(H2 * q['asiente'] * u)) * np.maximum(0, np.sin(H2 * u + .3)); m.cabeza(mi * (-6 + 2 * np.sin(H2 * u)), 2 - 8 * si, q['oreja'] + 2 * np.sin(H2 * u + 1)); tie(m); PI(m, 'escuchar'); ev = manos(m, 'escuchar') or {}; O.append(m.listo('escuchar', cuelga=cuelga, **ev))
    if quiero('saludar'): m = Acto(p, 2.3 * L ** .5, 20); t = m.t; T = m.D; m.a = a = onda(t, (0, 0), (.20 * T, 1, 'a'), (.45 * T, .45), (.95 * T, 0)); m.b = onda(t, (.10 * T, 0), (.32 * T, 1), (.70 * T, 1), (.96 * T, 0)); m.respira(.6, 1); m.dobla(a, x=9 * q['dobla']); m.baja(.010 * a); m.cabeza(3 * m.b, -13 * a + 5 * m.b * (1 - a), 5 * m.b); PI(m, 'saludar'); ev = manos(m, 'saludar') or {}; O.append(m.listo('saludar', cuelga=cuelga_g, **ev))
    if quiero('asustarse'): m, a = susto(p, **{**dict(dur=2.2, fps=22, baja_=.13, dobla=20), **q['susto']}); m.a = a; m.cabeza(9 * a, -5 * a, 7 * a); m.gira('spine_03', Y_, -8 * a); PI(m, 'asustarse'); ev = manos(m, 'asustarse') or {}; O.append(m.listo('asustarse', cuelga=cuelga_g, **ev))
    if quiero('caminar'): k = {**q['anda']}; m = camina(p, **k); tie(m); anda(m); ev = manos(m, 'caminar') or {}; ap = k.get('apoyo', .62); O.append(m.listo('caminar', m.vel, cuelga_g, **{'pie_r': .01, 'pie_l': round(.5 * m.D, 3), **ev}))
    return O
# ---------------------------------------------------------------- las manos sueltas: lugares de siempre. Dichos para la IZQUIERDA en la figura de pie (x hacia su lado): muñeca, dedos, pulgar, cuánto cierra y el pulgar
LUGAR = dict(
    bajo=((.225, 1.000, .060), (.02, -.96, .28), (-.35, .25, .90), .10, .1), delante=((.135, 1.120, .250), (-.35, -.10, .93), (-.10, .97, .10), .12, .1), junta=((.050, 1.080, .215), (-.80, -.12, .58), (.10, .90, .42), .30, .2), pecho=((.060, 1.300, .175), (-.86, .42, .16), (.40, .90, .10), .0, -.1),
    ofrece=((.215, 1.165, .335), (.08, .10, .99), (.88, .46, -.08), -.35, -.4), corta=((.150, 1.170, .355), (-.02, .12, .99), (-.10, .98, -.10), -.15, .0), senala=((.225, 1.470, .250), (.02, .99, .05), (-.72, .05, -.68), .85, .9), abre=((.300, 1.230, .290), (.45, .22, .86), (.55, .75, -.35), -.4, -.5), alto=((.260, 1.520, .230), (.05, .98, .16), (-.86, .10, .30), -.3, -.3),
    boca=((.070, 1.520, .235), (-.30, .90, -.20), (.60, .20, -.70), .1, .1), cara=((.075, 1.560, .245), (-.42, .90, .02), (.88, .42, -.10), .05, .1), frente=((.090, 1.690, .200), (-.93, .30, -.05), (.28, .92, -.05), .15, .2), nuca=((.105, 1.560, -.105), (-.55, .60, -.55), (.55, .75, .30), .2, .2), oido=((.150, 1.630, .040), (-.15, .97, .12), (.10, .12, -.98), .1, .1),
    cadera=((.235, 1.020, .010), (-.55, -.45, .70), (-.10, .85, .50), .45, .3), ruega=((.045, 1.250, .260), (-.15, .93, .33), (.20, .33, -.92), .0, .0), barbilla=((.050, 1.450, .225), (-.40, .80, -.40), (.55, .60, .55), .7, .3), cruza=((.0, 1.200, .200), (-.95, .16, .10), (.05, .95, .25), .25, .2))
def lugar(p, l, q):
    """Un lugar de LUGAR (o uno propio) del lado que toca, listo para `Acto.lleva`."""
    P, d, g, *r = LUGAR[q] if isinstance(q, str) else q; s = 1 if l == 'l' else -1; return p.w('spine_03', (P[0] * s, P[1], P[2])), ((d[0] * s, d[1], d[2]), (g[0] * s, g[1], g[2])), (r + [0.0, 0.0])[0], (r + [0.0, 0.0])[1]
def mueve_mano(m, l, K, codo=None, con='spine_03', w=1.0, corre=None):
    """La mano de lugar en lugar: K = [(segundo, lugar[, (dx, dy, dz)])]. Cierra y abre los dedos de paso. En un bucle se cierra sola."""
    K = [(k[0], *lugar(m.p, l, k[1]), np.asarray(k[2], float) * m.p.e if len(k) > 2 else np.zeros(3)) for k in K]
    if (m.bucle and K[-1][0] < m.D - 1e-6) or len(K) == 1: K.append((m.D, *K[0][1:]))
    m.lleva(l, [(k[0], k[1] + k[5], k[2]) for k in K], codo=codo or ((.42 if l == 'l' else -.42), -1.0, -.38), con=con, w=w); a = [(k[0], k[3]) for k in K]; b = [(k[0], k[4]) for k in K]; m.dedos(l, onda(m.t, *a) if len(a) > 1 else a[0][1], onda(m.t, *b) if len(b) > 1 else b[0][1]); return m
def sigue(t, K):
    """Una herramienta por un camino con su ritmo: K = [(segundo, lugar, hacia dónde la punta, hacia dónde el filo[, cómo llega: 's', 'g', 'a', 'l'])]. Da lugar, punta y filo por cuadro."""
    P = np.stack([onda(t, *[(k[0], k[1][e], k[4] if len(k) > 4 else 's') for k in K]) for e in range(3)], 1); Q = []
    for k in K: y = u_(n3(*k[2])); z = u_(n3(*k[3]) - y * (n3(*k[3]) @ y)); Q.append(qnor(cu.qdem(np.stack([np.cross(y, z), y, z], 1))))
    Q = cu.qseguido(np.array(Q)); i = onda(t, *[(k[0], j, k[4] if len(k) > 4 else 's') for j, k in enumerate(K)]); a = np.clip(np.floor(i).astype(int), 0, len(K) - 1); b = np.minimum(a + 1, len(K) - 1); R = qmat(cu.qslerp(Q[a], Q[b], i - a)); return P, R[:, :, 1], R[:, :, 2]
def empuna_en(m, l, K, codo=None, con=None, w=1.0):
    """La mano que lleva una herramienta por un camino de `sigue`. `con`: el hueso con el que viaja."""
    if (m.bucle and K[-1][0] < m.D - 1e-6) or len(K) == 1: K = list(K) + [(m.D, *K[0][1:4])]
    P, y, z = sigue(m.t, K)
    if con: T, q = m.mundo(); i = m.e.i[con]; G = qmul(q[:, i], qinv(m.Q0[i])); P = T[:, i] + qrot(G, P - m.T0[i]); y, z = qrot(G, y), qrot(G, z)
    m.empuna(l, P, y, z, codo or ((.50 if l == 'l' else -.50), -1.0, -.40), w); m.dedos(l, .92, .8); return P, y, z
def tapa_oidos(m, w=1.0, aprieta=0.0, codo=.55):
    """Las dos manos sobre las orejas (`w` por cuadro)."""
    from gente_cara import marco
    h = marco(m.p.c, m.p.kc)[0]; w = np.broadcast_to(np.asarray(w, float), (m.n,)); o = m.p.rasgos.get('ancho', 1.0)
    for l, s in (('l', 1), ('r', -1)): q = m.con_q('Head', punto_mano((-.12 * s, .82, -.56), (.0, -.55, -.83))); P = m.con('Head', h((.092 * o - .004, -.002, -.012), s)) - np.einsum('fij,j->fi', qmat(q) * n3(s, 1, 1), n3(.006, .082, .0) * m.p.km * m.p.e); m.mano(l, P, np.broadcast_to(n3(s * codo, -1, .55), (m.n, 3)), w); m.orienta(f'hand_{l}', q, w); m.dedos(l, .10 * w + .08 * aprieta, .0)
    return m
def cuelga_brazo(m, l, amp=1.6, fase=0.0, sale=0.0):
    """El brazo suelto al costado, que acompaña."""
    s = 1 if l == 'l' else -1; u = m.u; m.gira(f'upperarm_{l}', X_, amp * np.sin(H2 * u + fase)); m.gira(f'upperarm_{l}', Z_, s * (sale + .6 * amp * np.sin(H2 * u + fase + 1))); m.gira(f'lowerarm_{l}', X_, -amp * (1 + np.sin(H2 * u + fase + .7))); m.dedos(l, .14 + .06 * np.sin(H2 * u + fase)); return m
