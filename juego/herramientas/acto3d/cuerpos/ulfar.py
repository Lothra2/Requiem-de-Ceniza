"""Ulfar, el que huyó del rey (2 ene 2027), del Fortín de Vel. Un hombre muy grande que se encoge para que no se le note. Siempre está de espaldas, así que lo que cuenta lo cuenta la espalda: la capa de la guardia puesta del revés, el fieltro sin teñir para afuera, y en el medio, las
puntadas del emblema por el lado de atrás: una corona de lana gruesa que fue amarilla y ya es parda, con dos puntas descosidas y el hilo colgando. No se anuncia: se descubre. Nieve en los hombros y en el gorro, que no se sacude porque no se mueve. Un vaso de hueso entre las manos.
Todos sus movimientos son sentado. Si le hablan contesta sin darse vuelta: se le ve media mejilla. De noche, la cara en las manos.

    $PY ulfar.py armar | clips | tira   (ver gente.py, norte.py y norte_espera.py)"""
from norte_espera import *
PIEL = c3(.600, .455, .385); HILO_O = c3(.930, .690, .250); ASIENTO = .505
def persona(): return G.Persona('ulfar', alto=2.00, kc=1.07, km=1.27, hombros=1.13, semilla=87, postura=dict(spine_01=(8, 0, 0), spine_02=(13, 0, 0), spine_03=(19, 0, 0), neck_01=(16, 0, 0), Head=(-22, 0, 0), clavicle_l=(0, 8, -6), clavicle_r=(0, -8, 6)), pies=dict(l=(.120, .040, 14), r=(-.118, -.030, -18)))
def talle(c, g=1.0): R.talle(c, [('pelvis', .90, -.002, .168, 1.24), ('spine_01', 1.050, .006, .160, 1.22), ('spine_02', 1.20, -.004, .172, 1.28), ('spine_03', 1.335, -.026, .186, 1.46), ('spine_03', 1.440, -.060, .150, 1.64)], gordo=g); R.hombros(c, .086 * g, x=.162); c.huevo(c.w('spine_03', (0, 1.385, -.112)), n3(.170, .110, .060) * c.e * g, c.giro_w('spine_03'), k=.06)
def banco_(p): return [('pelvis', p.w('pelvis', (-.42, .872, z)), p.w('pelvis', (.42, .872, z)), .052 * p.e, .052 * p.e) for z in (-.160, -.080, .010)]
def armar():
    p = persona(); p.cuelgan = {}; p.aprieta = True; e = p.e; c0 = p.masa(); talle(c0, 1.10); cdf = campo_de(c0); q_ = CAB.ulfar(p, lambda X: cdf(X)[0] - .020 * e); hh = q_['h']
    for l in 'lr': mano(p, l, meta=430, gordo=1.16, seca=.70, manga=-.055, ceniza=0, fina=1.5, piso=.62, pinta=lambda K, V, N, a, cv: frio(K, V, N, a, cv, PIEL, 8, 1.2))
    V0, W0, ct, cb, t = vestir(p, talle, CARBON, manga=(.078, .070, .062, .060), hasta=.93, vuelta=.0165, cuello=(.096, .020), ruedo=.66, vuelo=.045, frunces=5, hondo_=.010, liso=.4, meta=(620, 300), n=5, nudos=(.045, .55, .97), r_alto=.05, rompe=(.10, .006), nombre=('sayo', 'faldon'), ceniza=0, sucio=NIEVE_C * .6, arruga=.0085, y1=1.020, M_=MLA)
    R.piernas(p, PARDO_O, tuple(x * .70 for x in FOCA), 80, cana=.58, ancho=1.16, g=1.14, gb=1.18, meta=600, arruga=.0095, barro=NIEVE_C * .42, pinta=lambda K, V, N, tg, n1, cv: np.where((tg == 2)[:, None], foca(K, V, 81, .080, (.012, .032), .75), K), M_b=MFO); vellon_cana(p, .090 * 1.18, .420, .040, .0210, .0180)
    # ---- la capa de la guardia, del revés
    def debajo(c): talle(c, 1.06); [R.manga(c, s, (.090, .080, .070, .066), .95, 0, boca=False) for s in (1, -1)]; saya_en(c, .99, .80, .170, .205)
    H0 = .400; CE = {}
    def fieltro_(K, t):
        n = rn(t.V, 9, 8741, 3); K = mez(K, FIELTRO[2], .34 * sm(.0, .6, rn(t.V, 5, 8742, 3))); K = mez(K, FIELTRO[2], .6 * sm(.085, .0, t.h + .03 * n)); return mez(K, NIEVE_C * .97, .72 * sm(.50, .95, t.N[:, 1] + .30 * n))
    tc = R.capa(p, debajo, p.w('neck_01', (0, 1.495, 0))[1], .088, ([0, 60, 105, 150, 180], [.62, .68, .76, .815, .825]), FIELTRO, 47, V0, W0, abre=.60, a0=34, a1=30, frunces=5, hondo_=.016, desde=.4, nu=112, nv=50, us=(.05, .28, .5, .72, .95), nudos=(.22, .58, .98), off=.016, forma=3.2, aire=.20, bulto=R.bulto_torso(p, 1.12, mas=saya(p, .99, .88, .170, .190) + banco_(p)), meta=760, rompe=(.20, .012), nombre='capa', ceniza=0, gasto=.85, veta=(13, 13), piso=.44, M=(.86, 0, .0431, 0), z0=p.w('neck_01', (0, 1.512, -.020))[2], pinta=fieltro_, arrugas=.0060)
    iv = int(np.argmin(np.abs(tc.h.reshape(tc.n)[tc.n[0] // 2] - H0))); an = np.linalg.norm(np.diff(tc.V.reshape(*tc.n, 3)[:, iv], axis=0), axis=1).sum(); uv = lambda L: [(.5 + x / an, H0 + y) for x, y in L]; den = lambda L, n=6: [tuple(np.array(a) * (1 - k / n) + np.array(b) * k / n) for a, b in zip(L, L[1:]) for k in range(n)] + [L[-1]]; gi = math.radians(-7); ro = lambda L: uv([(x * math.cos(gi) - y * math.sin(gi), x * math.sin(gi) + y * math.cos(gi)) for x, y in L])
    # la corona: la base y los dos lados enteros, la punta de la izquierda y la del medio descosidas: queda la sombra de donde estaban, unos hoyitos, y el hilo que cuelga
    LA = [[(-.088, -.070), (.090, -.070)], [(-.086, -.038), (.088, -.038)], [(-.088, -.070), (-.104, .012)], [(.090, -.070), (.112, .066), (.056, .006), (.020, .050)], [(-.066, .012), (-.050, -.004), (-.030, .020)]]; bordado(p, 'emblema', tc, [ro(den(q, 7)) for q in LA], LANA_V[1], .037, .0165, .0290, dado=3, alza=.0052, liviana=.95); bordado(p, 'emblema_b', tc, [ro(den(q, 7)) for q in LA], LANA_V[0], .030, .0120, .0290, dado=8, alza=.0078, liviana=.5)
    bordado(p, 'sombra_corona', tc, [ro(den([(-.104, .012), (-.112, .066), (-.066, .012)], 6)), ro(den([(-.030, .020), (.0, .088), (.020, .050)], 6))], FIELTRO[2] * .94, .012, .0070, .0170, dado=5, alza=.0030, liviana=.5)
    def hilo_(x, y, l, s_): (u0, h0), = ro([(x, y)]); P, N, q = en_tela(tc, [u0], [h0], .006); A = P[0]; X = u_(np.cross(N[0], [0, 1.0, 0])); v, n_, t_, _ = C.tubo_malla([A, A + N[0] * .014 + X * .010 * s_ - n3(0, l * .25, 0), A + N[0] * .010 + X * .022 * s_ - n3(0, l * .62, 0), A + N[0] * .008 + X * .006 * s_ - n3(0, l, 0)], [.0052, .0046, .0042, .0060], 4); return v, n_, t_, np.tile(LANA_V[1] * 1.04, (len(v), 1)), np.tile(q[0], (len(v), 1))
    Hh = [hilo_(-.104, .012, .135, -1), hilo_(.020, .050, .170, 1), hilo_(-.030, .020, .070, 1)]; V, N, T = junta([q[:3] for q in Hh]); R.pon_tela(p, 'hilachas', tc, (V, N, T, np.concatenate([q[3] for q in Hh]), np.tile(list(MLA), (len(V), 1)), np.concatenate([q[4] for q in Hh])), 9999, piso=.5, liviana=.9)
    costura_tela(p, 'costura_c', tc, [(.5, h) for h in np.linspace(.035, H0 - .190, 7)], FIELTRO[2] * .8, .026, .0060, .0035)
    # ---- el cuello parado, el gorro hasta las cejas, y la nieve
    def cuello_(c): [c.tubo(ronda(lambda a: c.w('spine_03', (math.sin(a) * r_, y - .034 * math.cos(a), -.034 + math.cos(a) * r_ * 1.0)), 23), g * e, k=.014) for y, r_, g in ((1.492, .118, .0250), (1.530, .116, .0240), (1.562, .108, .0200))]
    Vc, Wc, _ = p.prenda('cuello', cuello_, tuple(x * .92 for x in FIELTRO), 52, h=.0055, meta=260, pesos=lambda V: p.tabla(len(V), spine_03=1.0), ceniza=0, M=(.86, 0, .0431, 0), piso=.44, pinta=lambda K, V, N, tg, n1, cv: mez(K, NIEVE_C * .97, .8 * sm(.35, .85, N[:, 1] + .3 * n1) * (V[:, 2] < p.w('spine_03', (0, 1.5, .02))[2])))
    GT_ = tuple(x * f for x, f in zip(CRUDO, ([.94, .92, .88], [.94, .92, .88], [.9, .9, .9]))); cpg_, LANA_G = gorro_hundido(p, GT_), GT_[0]; nevado_tela(p, 'nieve', tc, .017, .38, alto=p.w('spine_03', (0, 1.425, 0))[1], dado=2, pano=FIELTRO[0] * 1.02)
    nevado(p, 'nieve_gorro', [(hh((.004, .134, -.046)), .060 * e, .018 * e, .062 * e), (hh((-.030, .116, -.080)), .044 * e, .016 * e, .040 * e)], p_cabeza(p), meta=150, dado=5, parte=1, sobre=(cpg_, LANA_G))
    rz = p.raiz(); o = n3(0, .9, .35); p.esq.agrega('vaso', rz, o); p.suma('vaso', vaso(), 'vaso', o, np.eye(3), parte=11, liviana=.8, piso=.62); p.esconde('piernas', ('faldon', 'sayo'), margen=.10); p.esconde(('sayo', 'faldon'), 'capa', margen=.14); p.esconde('pelo', ('gorro',), hondo=.05, margen=.012, hunde=.003); tapa_craneo(p, 'gorro', .012); return p, None
# ---------------------------------------------------------------- los movimientos: todos sentado, de cara a la montaña
def clips(p, solo=None):
    e = p.e; cu_ = CU(p, caps=[('pelvis', 'spine_01', .19 * e), ('spine_02', 'spine_03', .19 * e), ('thigh_l', 'calf_l', .12 * e), ('thigh_r', 'calf_r', .12 * e)]); V0 = n3(0, .615, .445); LADO = n3(-.330, ASIENTO + .040, .020)
    def asienta(m, n=''): m.sienta(ASIENTO, z=-.015, l=(.165, .395, 13), r=(-.160, .360, -15), abre=.42)
    def vaso_(m, V, w=1.0, cierra=.34):
        """Las dos manos alrededor del vaso, que está en `V` (uno por cuadro o fijo)."""
        V = np.broadcast_to(np.asarray(V, float), (m.n, 3)); m.pon('vaso', V, np.broadcast_to([0, 0, 0, 1.0], (m.n, 4)))
        for l, s in (('l', 1), ('r', -1)): m.mano(l, V + n3(.072 * s, .022, -.098) * e, np.broadcast_to(n3(.80 * s, -.62, -.10), (m.n, 3)), w); m.orienta(f'hand_{l}', np.broadcast_to(punto_mano((-.34 * s, .05, .94), (-.10 * s, .97, -.10)), (m.n, 4)), w); m.dedos(l, cierra, .25)
    def encorva(m, x=15.0, hombro=8.0): m.dobla(1, x=x); m.gira('clavicle_l', Z_, hombro); m.gira('clavicle_r', Z_, -hombro)
    def manos(m, n):
        t, T = m.t, m.D; A2.vive(m, (True if n in ('hablar', 'hablar_2') else None), dado=len(n) + 41, cada=4.8, abre=7.0, duerme=.22); q = lambda *K: np.stack([onda(t, *[(k[0], k[1][j]) for k in K]) for j in range(3)], 1)
        if n == 'hablar': vaso_(m, q((0, V0), (1.4, V0 + n3(.0, -.018, .010)), (3.2, V0 + n3(.0, .006, .0)), (T, V0)))
        elif n == 'hablar_2': vaso_(m, q((0, V0), (1.8, V0 + n3(.0, .030, -.020)), (3.4, V0 + n3(.0, .024, -.020)), (T, V0)))
        elif n == 'asustarse': vaso_(m, q((0, V0), (.22, V0 + n3(.01, .060, -.060)), (1.3, V0 + n3(.0, .045, -.050)), (T, V0)))
        else: vaso_(m, V0 + n3(0, .004, 0) * np.sin(H2 * m.u)[:, None])
    def hecho(n, T, fps, bucle, f_): m = M.Acto(p, T, fps, bucle); ev = f_(m) or {}; O.append(m.listo(n, cuelga=cu_, **ev))
    quiero = lambda n: solo is None or n in solo; O = []
    if quiero('quieto'):
        def q_(m): u = m.u; m.respira(.75, 2); encorva(m, 16 + 1.2 * np.sin(H2 * u)); m.cabeza(3 * np.sin(H2 * u), -9 + 2 * np.sin(H2 * 2 * u + 1), 2 * np.sin(H2 * u + .5)); asienta(m); manos(m, 'quieto')
        hecho('quieto', 6.8, 9, True, q_)
    if quiero('escuchar'):                                                                             # no se da vuelta: levanta un poco la cabeza, para oír mejor
        def q_(m): u = m.u; m.respira(.6, 2); encorva(m, -3, 6); m.cabeza(26 + 2 * np.sin(H2 * u), 7 + 1.5 * np.sin(H2 * u + 1), 6); asienta(m); manos(m, 'escuchar')
        hecho('escuchar', 4.4, 9, True, q_)
    for nom, gi, baja_, sb, ri in (('hablar', 56, -3, 0, ((.6, 1.0), (1.6, .6), (3.0, .9), (4.2, .5))), ('hablar_2', 47, -8, -4, ((.8, .8), (2.2, 1.0), (3.9, .6)))):      # contesta por encima del hombro: se le ve media mejilla, y vuelve al vaso
        if quiero(nom):
            def q_(m, nom=nom, gi=gi, baja_=baja_, ri=ri, sb=sb): t, T = m.t, m.D; a = onda(t, (0, .35), (.7, 1), (T - 1.5, 1), (T - .3, .35), (T, .35)); en = sum(k * onda(t, (g - .22, 0), (g, 1, 'g'), (g + .34, 0)) for g, k in ri); m.respira(.6, 2); encorva(m, 12 - 31 * a + 1.5 * en, 8 - 7 * a); m.gira('spine_02', Y_, 7 * a); m.gira('spine_03', Y_, 11 * a); m.cabeza(gi * a, baja_ * (1 - a) + (13 + sb) * a - 4 * en, 7 * a); asienta(m); manos(m, nom)
            hecho(nom, 5.6, 12, True, q_)
    if quiero('saludar'):                                                                              # alguien llegó: se achica. No mira
        def q_(m): t, T = m.t, m.D; a = onda(t, (0, 0), (.45, 1), (1.5, .8), (T, 0)); m.respira(.5 * (1 - .8 * a), 1); encorva(m, 16 + 5 * a, 8 + 7 * a); m.cabeza(12 * onda(t, (.5, 0), (.9, 1), (1.6, 0)), -9 - 9 * a, 0); asienta(m); manos(m, 'saludar')
        hecho('saludar', 2.6, 14, False, q_)
    if quiero('asustarse'):
        def q_(m): t, T = m.t, m.D; a = onda(t, (0, 0), (.16, 1, 'a'), (1.1, .7), (T, 0)); m.respira(.5, 2); encorva(m, 16 + 7 * a, 8 + 9 * a); m.cabeza(-9 * a, -9 - 8 * a, 0); asienta(m); manos(m, 'asustarse')
        hecho('asustarse', 2.4, 18, False, q_)
    if quiero('quieto_2'):                                                                             # alza el vaso para tomar. A mitad de camino se arrepiente, mira adentro, y lo baja
        def q_(m): t, T = m.t, m.D; a = onda(t, (.4, 0), (1.5, 1), (3.6, 1), (4.8, 0)); m.respira(.7, 2); encorva(m, 16 - 5 * a); m.cabeza(0 * t, -9 - 9 * a, 4 * a); asienta(m); vaso_(m, V0 + n3(0, .175, -.115) * a[:, None]); A2.vive(m, dado=47, cada=5.0, duerme=.22)
        hecho('quieto_2', 5.6, 12, False, q_)
    if quiero('manos_cara'):                                                                           # de noche. El vaso al lado, los codos en las rodillas, la cara en las manos
        def q_(m):
            t, T, u = m.t, m.D, m.u; so = onda(t, (4.6, 0), (4.85, 1), (5.15, .2), (5.40, .8), (5.9, 0)); m.respira(1.1, 2); encorva(m, 20 + 1.5 * np.sin(H2 * u * 2) + 2.2 * so, 9 + 6 * so); m.cabeza(0 * t, -17 - 2 * so, 2 * np.sin(H2 * u)); asienta(m); A2.vive(m, dado=49, cada=99, duerme=1.0); m.pon('vaso', np.broadcast_to(LADO - n3(0, .035, 0), (m.n, 3)), np.broadcast_to([0, 0, 0, 1.0], (m.n, 4))); hh = CA.marco(p.c, p.kc)[0]
            for l, s in (('l', 1), ('r', -1)): g = m.con_q('Head', punto_mano((-.16 * s, .97, -.10), (.80 * s, .10, .10))); P = m.con('Head', hh((.036, -.078, .100), s)); m.mano(l, P, np.broadcast_to(n3(.45 * s, -1.0, .30), (m.n, 3)), 1.0); m.orienta(f'hand_{l}', g, 1.0); m.dedos(l, .10, -.1)
        hecho('manos_cara', 7.4, 10, True, q_)
    if quiero('caminar'): O.append({**next((k for k in O if k['n'] == 'quieto'), O[0]), 'n': 'caminar', 'zancada': 1.0})      # (no anda: es el de estar sentado)
    return ralea(O, (('hablar', 11), ('hablar_2', 11)))
FICHA = ficha2('Ulfar, el que huyó del rey. Todo es sentado (un asiento de 0,505 m) y de espaldas a la calle; no anda. `hablar` contesta por encima del hombro: se le ve media mejilla. `manos_cara`, de noche. `saludar`: se achica.', 1.55, 1.3, 'quieto', 'el vaso entre las manos', espera=(13, 24), mira=(.0, .0), mas=dict(manos_cara=dict(clip='manos_cara', mezcla=1.2)))
FICHA['punto'] = True
if __name__ == '__main__': G.taller(armar, clips, FICHA)
