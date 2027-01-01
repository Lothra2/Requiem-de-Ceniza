"""Los diablillos de la fronda y el brujo que los manda (acto 3, 1 ene 2027). Chicos, peludos y pálidos, con la cara pelada y colorada, las manos y los pies de hollín y las orejas que no paran quietas. Lo que llevan es robado: la olla de
sombrero y el cucharón, el saco con el hueso, el farol del Muelle agarrado con la cola (de ahí sale su fuego). El brujo se metió en la calavera de un pájaro grande, lleva una capa de plumas y un sonajero con brasas adentro.

    TMP3D=/tmp/w/acto3d/cuerpos3/tmp $PY diablillos.py diablillo|brujo_diablillo carne | armar | clips [clip,clip]"""
import sys, os, math, pickle, numpy as np
import comun_cuerpos as C, comun_bestias as cb
from comun_cuerpos import cu, f, QUITA, u_, qmat, qmul, qinv, qrot, qeje, qnor, sm, mez, rn, cel, campo_de, curva, hondo, tapa, punto_mano, manto
import vendas as VE, gente as G, bandido as B, cazacabezas as CZ
from momia import Lote, J
from saqueador import remata, Molde, cuenta, guarda
from vendas import n3, gf
QUIEN = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ('diablillo', 'brujo_diablillo') else 'diablillo'; BRUJO = QUIEN != 'diablillo'
D = f'{C.TMP}/{QUIEN}'; os.makedirs(D, exist_ok=True); ESC, KC, KM = (.66 if BRUJO else .61), 1.84, 1.62; B.KC, B.ESC, CZ.KC, CZ.ESC, CZ.KM = KC, ESC, KC, ESC, KM; c3 = n3; SALE = f'{C.RAIZ}/acto1/cuerpos/{QUIEN}.c3d'; TAU = 2 * math.pi; X, Y, Zz = cu.X_, cu.Y_, cu.Z_; at = CZ.at
def agarre(l, P, punta, corte, tumba=16.0): Q = cu.empuna(punta, corte, tumba); s = 1 if l == 'l' else -1; M = qmat(Q) * n3(s, 1, 1); return np.asarray(P, float) - (M @ (n3(.0285, .0740, 0) * KM * ESC)), Q
PL, PR = (.150, .165, 24), (-.155, .035, -36); POLO = {'l': (.95, 0, .55), 'r': (-.95, 0, .45)}; PELV = .375 if not BRUJO else .440
PUNO0, DIR0 = (n3(-.285, .290, .190), u_(n3(-.30, .80, -.50))) if not BRUJO else (n3(-.215, .560, .290), u_(n3(-.10, .92, .36))); CORR = n3(.10, .45, .90) if not BRUJO else n3(.30, -.10, .95); CR, CL = (-1, .05, -.55), (1, .05, -.50); MANO_L = (n3(.215, .105, .300), (.10, -.80, .60), (-.60, -.30, .70)) if not BRUJO else (n3(.230, .300, .330), (-.05, -.15, .99), (-.75, .60, .10))
_E = None
def esqueleto():
    """Encogido, las rodillas para afuera, los brazos largos casi hasta el piso y la cabezota adelante."""
    global _E
    if _E is not None: return _E[0].copia(), _E[1]
    base = cu.esqueleto_ual(); e = cu.humanoide(ESC, dict(upperarm_l=1.26, lowerarm_l=1.32, upperarm_r=1.26, lowerarm_r=1.32, thigh_l=.92, thigh_r=.92, calf_l=.86, calf_r=.86)); q = e.q; g = lambda b, eje, a: cu.gira(e, q, b, eje, a); q = g('pelvis', Y, -12); q = g('pelvis', X, 26 if not BRUJO else 22)
    for b, x, z, y in (('spine_01', 11, 1, 2), ('spine_02', 13, 1, 2), ('spine_03', 12, 0, 3), ('neck_01', 6, 0, 3), ('Head', -58 if not BRUJO else -56, -3, 3), ('clavicle_l', 0, 4, -6), ('clavicle_r', 0, -4, 6)): q = g(b, X, x); q = g(b, Zz, z); q = g(b, Y, y)
    r = n3(0, PELV - e.t[0][1], -.065 * ESC)
    for s, (x, z, yaw) in (('l', PL), ('r', PR)): a = math.radians(yaw); q = cu.alcanza(e, q, (f'thigh_{s}', f'calf_{s}', f'foot_{s}'), n3(x - .150 * ESC * math.sin(a), .104 * ESC, z - .150 * ESC * math.cos(a)), POLO[s], raiz=r); q = cu.orienta(e, q, f'foot_{s}', cu.pie_plano(base, s, yaw), raiz=r)
    e.q = q; e.t[0] = e.t[0] + r; w, Q = agarre('r', PUNO0, DIR0, CORR); q = cu.alcanza(e, q, ('upperarm_r', 'lowerarm_r', 'hand_r'), w, CR); q = cu.orienta(e, q, 'hand_r', Q); q = cu.alcanza(e, q, ('upperarm_l', 'lowerarm_l', 'hand_l'), MANO_L[0], CL); q = cu.orienta(e, q, 'hand_l', punto_mano(MANO_L[1], MANO_L[2])); e.q = q; _E = (e, base); return e.copia(), base
def carne_(): e, b = esqueleto(); return C.Carne(e, b, ESC)
def marco(c): return B.marco_cabeza(c)

# ---------------------------------------------------------------- las masas
def cuerpo(c):
    w, m, e = c.w, c.m, c.e; F = lambda b, k=1.22: (c.giro_w(b) @ n3(0, 0, 1), k)
    for (b0, y0, r0), (b1, y1, r1), z in ((('pelvis', .925, .150), ('spine_01', 1.060, .156), .004), (('spine_01', 1.060, .156), ('spine_02', 1.195, .146), .002), (('spine_02', 1.195, .146), ('spine_03', 1.345, .150), -.016), (('spine_03', 1.345, .150), ('spine_03', 1.450, .124), -.030)): c.cap(w(b0, (0, y0, z)), w(b1, (0, y1, z)), r0 * e, r1 * e, k=.05 * e, chata=F(b0))
    c.huevo(w('spine_01', (0, 1.050, .075)), n3(.120, .105, .085) * e, c.giro_w('spine_01'), k=.05 * e, tag=5); c.cap(w('spine_03', (0, 1.440, -.030)), marco(c)[0]((0, -.030, -.020)), .088 * e, .080 * e, k=.04 * e)          # la panza redonda y el cuello corto
    for s in (1, -1):
        c.huevo(w('clavicle', (.155, 1.452, -.032), s), n3(.066, .060, .064) * e, c.giro_w('clavicle', s), k=.04 * e); C.brazo_seco(c, s, 1.42, 1.42); C.pierna_seca(c, s, 1.42); c.huevo(m('thigh', (.010, .30, .008), s), n3(.066, .140, .066) * e, c.giro_m('thigh', s), k=.04 * e); c.huevo(w('pelvis', (.070, .900, -.072), s), n3(.066, .070, .060) * e, c.giro_w('pelvis'), k=.03 * e, tag=6); C.pie_desnudo(c, s, 1.62)
def manos(c): C.mano(c, 1, ((20, 14, 34, 26), (7, 8, 38, 28), (-6, 12, 42, 30), (-20, 18, 40, 32), (0, 0, 0)), KM, .8, una=.022, gordo=1.05); C.mano(c, -1, B.PUNO, KM, .8, una=.016, gordo=1.05, pulgar=B.PULGAR_P)
def cara(c):
    """Ancha, aplastada, toda boca: la ceja como un alero, los ojos chicos y juntos, la nariz chata y una sonrisa de oreja a oreja."""
    h, R = marco(c); e = KC * c.e; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.asarray(r, float) * e, **k); a = 1.0
    H((0, .030, -.012), (.084, .086, .088), k=.02 * a, tag=1); H((0, -.030, .046), (.070, .046, .050), k=.022); H((0, -.034, .084), (.046, .030, .030), k=.018); H((0, -.078, .052), (.040, .020, .034), k=.018)
    T([(-.068, .034, .052), (-.040, .050, .084), (0, .036, .098), (.040, .050, .084), (.068, .034, .052)], (.014, .019, .016, .019, .014), k=.010); H((0, .004, .104), (.024, .015, .016), k=.010); T([(0, .034, .096), (0, .008, .112)], (.010, .012), k=.008)
    for s in (1, -1): H((.050, -.008, .070), (.023, .021, .021), s, k=.012); H((.0315, .0200, .0930), (.0165, .0135, .016), s, k=.005, op=QUITA, tag=3); H((.010, .001, .121), (.0055, .0045, .008), s, k=.003, op=QUITA, tag=3); T([(.030, -.012, .100), (.052, -.030, .088), (.066, -.022, .066)], (.0045, .006, .004), s, k=.004, op=QUITA)
    T([(-.072, -.022, .058), (-.050, -.044, .092), (-.022, -.055, .112), (0, -.058, .116), (.022, -.055, .112), (.050, -.044, .092), (.072, -.022, .058)], (.007, .013, .0155, .0165, .0155, .013, .007), k=.004, op=QUITA, tag=4)
def linea_boca(u): x = .066 * u; return n3(x, -.050 + .030 * u * u, .114 - .052 * abs(u) ** 1.6)
def calavera(c):
    """La calavera de un pájaro de pico grande, puesta de capucha: por debajo del pico asoma la cara."""
    h, R = marco(c); e = KC * c.e; H = lambda p, r, s=1, **k: c.huevo(h(p, s), n3(*r) * e, R, **k); T = lambda P, r, s=1, **k: c.tubo([h(p, s) for p in P], np.asarray(r, float) * e, **k)
    H((0, .088, -.006), (.104, .088, .116), k=.01); T([(0, .092, .070), (0, .100, .150), (0, .074, .235), (0, .018, .310), (0, -.050, .345)], (.056, .052, .042, .027, .007), k=.012, tag=1); T([(0, .150, -.02), (0, .178, .060), (0, .158, .140), (0, .120, .200)], (.022, .034, .028, .010), k=.014, tag=2); T([(.050, .070, .060), (.040, .056, .150), (.022, .036, .230)], (.016, .013, .006), 1, k=.010, tag=1); T([(.050, .070, .060), (.040, .056, .150), (.022, .036, .230)], (.016, .013, .006), -1, k=.010, tag=1)
    H((0, .000, -.02), (.094, .115, .120), k=.006, op=QUITA, tag=6); c.caja(h((0, -.105, 0)), n3(.20, .115, .30) * e, R, k=.008, op=QUITA, tag=6)
    for s in (1, -1): H((.082, .098, .040), (.030, .034, .034), s, k=.006, op=QUITA, tag=3); H((.026, .112, .128), (.008, .009, .020), s, k=.004, op=QUITA, tag=3); T([(.086, .140, .030), (.100, .128, .060), (.096, .096, .080)], (.008, .010, .007), s, k=.006)
    T([(-.02, .165, -.085), (.01, .130, -.100), (.0, .100, -.118)], (.004, .005, .004), k=.003, op=QUITA, tag=3)
CARNES = dict(cuerpo=(cuerpo, 1), cara=(cara, .62), manos=(manos, .66), **(dict(calavera=(calavera, .66)) if BRUJO else {}))
def carne(h=.0030):
    O = {}
    for n, (fn, k) in CARNES.items(): c = carne_(); fn(c); V, N, T, tg = c.malla(h * k); O.update({f'V_{n}': V, f'N_{n}': N, f'T_{n}': T, f'g_{n}': np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)})
    np.savez(f'{D}/carne.npz', **O)

# ---------------------------------------------------------------- los colores y lo robado
PELO = (c3(.640, .545, .400), c3(.880, .800, .640), c3(.300, .215, .140)) if not BRUJO else (c3(.400, .405, .420), c3(.640, .650, .650), c3(.165, .165, .190)); ROJO = (c3(.700, .150, .095), c3(.930, .400, .270), c3(.300, .045, .040)); HOLLIN = (c3(.150, .115, .115), c3(.300, .240, .230), c3(.060, .045, .050)); CUERNO = (c3(.480, .400, .300), c3(.860, .780, .610)); DIENTE = c3(.930, .870, .640); HIERRO, HIERRO_C = c3(.215, .205, .210), c3(.440, .420, .410); LATON, LATON_C = c3(.560, .400, .170), c3(.900, .720, .400); PALO = (c3(.400, .260, .150), c3(.620, .450, .290), c3(.170, .100, .060)); SACO = (c3(.560, .440, .270), c3(.740, .620, .430), c3(.270, .195, .115)); HUESO, HUESO_H = CZ.HUESO, CZ.HUESO_H; CAL = CZ.CAL; SOGA = CZ.SOGA; BRASA = c3(1.0, .560, .160)
VERDE = (c3(.060, .250, .215), c3(.140, .520, .420)); AZUL = (c3(.055, .130, .290), c3(.130, .330, .560))
GRUPOS = {1: 'la olla de sombrero y el cucharón', 2: 'el saco de lo robado y el hueso', 3: 'el farol del Muelle en la cola', 4: 'la corona de cucharas y el collar de llaves del que más robó', 51: 'la liana (solo mientras baja)'} if not BRUJO else {1: 'las plumas largas', 2: 'el collar de cráneos del campeón', 51: 'la liana (solo mientras baja)'}
VARIANTES = [dict(n='olla', grupos=[1], peso=4), dict(n='saco', grupos=[2], peso=4, talla=1.04), dict(n='farol', grupos=[3], peso=3, talla=.95), dict(n='cacique', grupos=[2, 3, 4], peso=0, talla=1.06)] if not BRUJO else [dict(n='brujo', grupos=[1], peso=1), dict(n='viejo', grupos=[1, 2], peso=0, talla=1.02)]
CAPS = [('thigh_l', 'calf_l', .060), ('calf_l', 'foot_l', .038), ('thigh_r', 'calf_r', .060), ('calf_r', 'foot_r', .038), ('pelvis', 'spine_02', .085), ('spine_02', 'neck_01', .085)]; zy = lambda q: (q[0][:, [2, 1, 0]], q[1][:, ::-1]); mk = lambda M, n: np.broadcast_to(np.asarray(M, float), (n, 4)) * [1, 1, 0, 1]
def torno_(P, n, col, mat, a=60): V, _, T = C.torno(P, n); return V, T, col(V) if callable(col) else col, mat, a
def olla():
    """La olla de hierro puesta de sombrero, con un asa caída. Se piensa boca abajo sobre la cabeza."""
    P = [(.0, .118), (.050, .112), (.086, .086), (.100, .040), (.096, .000), (.108, -.006), (.108, -.018), (.090, -.014), (.088, .030), (.074, .074), (.0, .100)]; O = [torno_(P, 12, lambda V: mez(mez(HIERRO, HIERRO_C, sm(.0, .5, rn(V, 30, 11, 2))), c3(.420, .200, .100), sm(.15, .6, rn(V, 17, 12, 3)) * .6), (.50, .55, 0, 0), 35)]
    for s in (1, -1): V, _, T, _ = C.tubo_malla([(.100 * s, .050, -.026), (.134 * s, .040, -.022), (.134 * s, .040, .022), (.100 * s, .050, .026)], .0080, 5); O.append((V, T, HIERRO, (.5, .6, 0, 0), 60))
    return O
def cucharon():
    V, _, T, _ = C.tubo_malla([(0, -.10, 0), (0, .06, .004), (0, .26, .0), (.0, .31, .016)], [.0125, .0100, .0090, .0085], 6); O = [(V, T, mez(PALO[0], PALO[1], sm(.0, .5, rn(V, (60, 9, 60), 21, 2))), (.7, 0, 0, 0), 60)]; A = C.torno([(0, -.052), (.030, -.046), (.052, -.020), (.058, .010), (.050, .010), (.044, -.014), (.022, -.036), (0, -.042)], 10); V = A[0] @ f.rot((1, 0, 0), 1.9).T + n3(0, .345, .050); O.append((V, A[2], mez(HIERRO, HIERRO_C * 1.15, sm(-.1, .5, rn(V, 40, 22, 2))), (.40, .7, 0, 0), 40)); return O
def hueso_():
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.tubo([(0, -.12, 0), (.004, .08, .004), (0, .27, 0)], [.016, .0125, .017], k=.01); [k.huevo((x, y, 0), (.019, .020, .018), k=.012) for x in (.016, -.016) for y in (-.135, .295)]; V, N, T, _ = k.malla(.0050); V, T, _, _ = C.reduce(V, T, 190); return [(V, T, mez(HUESO, HUESO_H, sm(.05, .6, rn(V, (30, 14, 30), 31, 3))), (.55, 0, .05, 0), 75)]
def farol():
    """Uno de los faroles del Muelle: la jaula de latón, el vidrio sucio y la llama. Cuelga de su argolla (el origen)."""
    O = [torno_([(0, -.030), (.026, -.040), (.044, -.060), (.030, -.066), (0, -.066)], 8, LATON, (.35, .85, 0, 0), 35), torno_([(0, -.215), (.040, -.215), (.044, -.196), (.032, -.186), (0, -.186)], 8, LATON * .85, (.38, .85, 0, 0), 35), torno_([(0, -.184), (.027, -.180), (.032, -.140), (.027, -.080), (0, -.072)], 8, c3(1, .66, .26), (.16, 0, .3, .62), 75)]
    for a in np.arange(4) * TAU / 4 + .4: V, _, T, _ = C.tubo_malla([(.038 * math.cos(a), -.060, .038 * math.sin(a)), (.043 * math.cos(a), -.125, .043 * math.sin(a)), (.038 * math.cos(a), -.198, .038 * math.sin(a))], .0042, 4); O.append((V, T, LATON_C * .8, (.35, .85, 0, 0), 60))
    V, _, T, _ = C.tubo_malla([(.022 * math.cos(a), -.012 + .022 * math.sin(a), 0) for a in np.linspace(-.6, math.pi + .6, 9)], .0042, 4); O.append((V, T, LATON_C, (.35, .85, 0, 0), 60)); return O
def sonajero():
    """Una calabaza con agujeros y brasas adentro, el mango forrado, plumas y dos cascabeles de uña."""
    k = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k.huevo((0, .300, 0), (.082, .078, .082), k=.02); k.huevo((0, .385, 0), (.026, .030, .026), k=.03); ag = [(a, y) for a, y in ((.2, .300), (1.4, .320), (2.6, .285), (3.7, .320), (5.0, .295), (.8, .265), (4.4, .262))]; [k.huevo((.082 * math.cos(a), y, .082 * math.sin(a)), (.017, .020, .017), k=.003, op=QUITA, tag=1) for a, y in ag]; V, N, T, tg = k.malla(.0046); tg = np.round(tg[:, 0] if np.ndim(tg) > 1 else tg); br = (tg == 1); K = np.where(br[:, None], BRASA, mez(c3(.560, .330, .140), c3(.820, .580, .290), sm(-.1, .5, rn(V, 14, 41, 3)))); K = mez(K, CAL, (np.abs(V[:, 1] - .340) < .007) * .9 * ~br); K = mez(K, CZ.NEGRO, (np.abs(V[:, 1] - .252) < .007) * .9 * ~br); V, T, _, a = C.reduce(V, T, 560, np.c_[K, br] * .03, 1 + 2.0 * br); O = [(V, T, a[:, :3] / .03, np.stack([.45 + 0 * V[:, 0], 0 * V[:, 0], .05 + 0 * V[:, 0], .75 * np.clip(a[:, 3] / .03, 0, 1)], 1), 75)]
    V, _, T, _ = C.tubo_malla([(0, -.20, 0), (.004, .0, 0), (0, .23, 0)], [.0155, .0125, .0150], 6); O.append((V, T, mez(PALO[0], PALO[2], sm(0, .5, rn(V, (50, 9, 50), 42, 2))), (.75, 0, 0, 0), 60)); O += [(t[0], t[1], t[2], t[3], t[4]) for t in CZ.ata(.205, .0185, .0070, CZ.OCRE, 3, .014)]
    for a in (.3, 1.9, 3.5, 5.1): O.append((lambda t: (t[0], t[1], t[2], mk(t[3], len(t[0])) + [0, 0, .1, 0], t[4]))(CZ.pluma([(.016 * math.cos(a), .205, .016 * math.sin(a)), (.060 * math.cos(a), .130, .060 * math.sin(a)), (.066 * math.cos(a), .030, .066 * math.sin(a))], (-math.sin(a), 0, math.cos(a)), .040, CAL, .0030, tono=1.6)))
    return O
def linea_cola():
    c = carne_(); w = c.w; Rp = c.giro_w('pelvis'); a = w('pelvis', (0, .900, -.128)); return np.array([a, a + n3(0, -.035, -.120), a + n3(-.02, .010, -.260), a + n3(-.05, .150, -.345), a + n3(-.07, .310, -.330), a + n3(-.06, .430, -.235), a + n3(-.03, .455, -.130)]) if not BRUJO else np.array([a, a + n3(0, -.075, -.110), a + n3(-.02, -.110, -.235), a + n3(-.05, -.070, -.360), a + n3(-.08, .030, -.430), a + n3(-.09, .130, -.400)])
def huesos():
    e0, base = esqueleto(); e = e0.copia(); c = carne_(); k = carne_(); cuerpo(k); cf = campo_de(k); h, R = marco(c); LC = linea_cola(); e.cadena('cola', 'pelvis', curva(LC, 6)); O = {}
    for s, l in ((1, 'l'), (-1, 'r')): e.cadena(f'pelo_o{l}', 'Head', np.array([h((.072, .020, -.014), s), h((.140, .058, -.034), s), h((.215, .085, -.062), s)]))
    if BRUJO:
        Rt = c.giro_w('spine_03')
        for n, x, l in (('c', 0, .62), ('l', .120, .54), ('r', -.120, .54)): O[n] = VE.suelta_tira(cf, c.w('spine_03', (x, 1.500, -.120)), Rt @ n3(x * 1.5, -.55, -.85), l, .10, 21, off=.022, sigue=.5, s0=820 + ord(n), ondea=.004)[5]; e.cadena(f'tela_{n}', 'spine_03', curva(O[n], 4))
    for l in 'lr': o, A = B.puno(c, 1 if l == 'l' else -1); e.agrega(f'arma_{l}', f'hand_{l}', o, qnor(cu.qdem(A)))
    e.agrega('liana', 'hand_l', B.puno(c, 1)[0], n3(0, 0, 0, 1))
    if BRUJO: o, A = B.puno(c, -1); e.agrega('luz_sonajero', 'arma_r', o + A @ n3(0, .300, 0))
    else: T_, Q_ = e.mundo(); fin_ = curva(LC, 6)[-1]; e.agrega('farol', 'cola_5', fin_, n3(0, 0, 0, 1)); e.agrega('luz_farol', 'farol', fin_ + n3(0, -.130, 0))
    return e, c, cf, O
def oreja(h, R, s, e):
    """Una oreja de murciélago mordida: dos caras, honda, con el borde peludo."""
    B_ = [(.070, .046, .010), (.120, .092, -.010), (.178, .122, -.034), (.232, .108, -.066), (.205, .072, -.060), (.190, .060, -.050), (.160, .022, -.040), (.118, -.012, -.026), (.074, -.022, -.018)]; M_ = (.128, .046, -.046); P = [h(p, s) for p in B_] + [h(M_, s), h((M_[0], M_[1], M_[2] - .014), s)]; n = len(B_); T = [(i, (i + 1) % n, n) for i in range(n)] + [((i + 1) % n, i, n + 1) for i in range(n)]; T = np.array(T, np.int32); V = np.array(P); T = T if s > 0 else T[:, ::-1]; u = np.clip((np.linalg.norm(V - h((.072, .02, -.014), s), axis=1)) / (.170 * e), 0, 1); K = np.array([PELO[1] * .95] * n + [ROJO[0] * .9, PELO[0]]); return V, T, K, u

# ---------------------------------------------------------------- armar
def armar():
    Z = np.load(f'{D}/carne.npz'); esq, c, cf, LI = huesos(); S = Lote(esq, c); i = esq.i; w, m = c.w, c.m; h, R = marco(c); e = KC * ESC; R3, Rp = c.giro_w('spine_03'), c.giro_w('pelvis'); de = lambda n: tuple(Z[f'{a}_{n}'] for a in 'VNTg'); pon = lambda O, o, A: C.junta_piezas([(v, t, k_, np.broadcast_to(np.asarray(mm, float), (len(v), 4)), a) for v, t, k_, mm, a in O], np.asarray(o, float), np.asarray(A, float)); X3 = np.eye(3)
    def fijo(V, **q_): M = np.zeros((len(V), S.nb)); [M.__setitem__((slice(None), i[k_]), v) for k_, v in q_.items()]; return M
    peluda = lambda V, N, T, s0: (lambda q: q[0] * (1 + .30 * rn(V, (70, 22, 70), s0 + 7, 2))[:, None])(manto(V, N, T, *PELO, s0, 4, .7, .55))
    # ---- el cuerpo, las manos y los pies de hollín
    k = carne_(); cuerpo(k); V, N, T, g = de('cuerpo'); M = S.tabla(*C.pesos_carne(V, k, ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'] + [f'{b}_{l}' for b in ('clavicle', 'upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot', 'ball') for l in 'lr'], h=.012))
    for l in 'lr': M[:, i[f'lowerarm_{l}']] += M[:, i[f'hand_{l}']]; M[:, i[f'hand_{l}']] = 0
    K = peluda(V, N, T, 801); holl = np.zeros(len(V))
    for l in 'lr': b, d = J(c, f'lowerarm_{l}'), J(c, f'hand_{l}'); t, r = CZ.tramo(V, b, d); holl = np.maximum(holl, sm(.52, .84, t + .06 * rn(V, 30, 803, 2)) * (r < .07)); b, d = J(c, f'calf_{l}'), J(c, f'foot_{l}'); t, r = CZ.tramo(V, b, d); holl = np.maximum(holl, sm(.50, .86, t + .06 * rn(V, 30, 804, 2)) * (r < .12) * (V[:, 1] < .30))
    K = mez(K, manto(V, N, T, *HOLLIN, 805, 4, .5, .5)[0], holl); K = np.where((g == 5)[:, None], mez(K, PELO[1] * 1.03, .55), K); K = np.where((g == 6)[:, None], mez(ROJO[0], ROJO[1], sm(-.2, .5, rn(V, 30, 806, 2))) * .95, K); W = C.mejores(M, S.todos); S.mete('cuerpo', V, N, T, K, np.stack([.82 - .25 * holl, 0 * holl, .10 + 0 * holl, 0 * holl], 1), W, None, 0, 2950, liviana=.27, color=.012, piso=.44, cuida=np.where(holl > .5, 1.2, 1.0)); piel = (V[::4], W[0][::4], W[1][::4]); pesa = lambda V: (lambda M: M / M.sum(1, keepdims=True))(C.copia_pesos(V, *piel, nb=S.nb)); Vc, Nc, Tc = V, N, T
    V, N, T, g = de('manos'); iz = np.linalg.norm(V - J(c, 'hand_l'), axis=1) < np.linalg.norm(V - J(c, 'hand_r'), axis=1); I = np.zeros((len(V), 4), int); I[:, 0] = np.where(iz, i['hand_l'], i['hand_r']); W = np.zeros((len(V), 4)); W[:, 0] = 1; K = manto(V, N, T, *HOLLIN, 811, 4, .6, .5)[0]; K = np.where((g == 5)[:, None], CUERNO[1], K); S.mete('manos', V, N, T, K, (.55, 0, .05, 0), (I, W), np.where(iz[T[:, 0]], 3, 5), 0, 760, liviana=.30, piso=.44)
    # ---- la cara colorada, los dientes, los ojos, los cuernos y las orejas
    V, N, T, g = de('cara'); K, n1, n2, cv = manto(V, N, T, *ROJO, 821, 5, .85, .55); p = (V - h((0, 0, 0))) @ R / e; pel = np.maximum(sm(.018, -.010, p[:, 2]), sm(.064, .080, p[:, 1] + .25 * np.abs(p[:, 0]))); K = mez(K, peluda(V, N, T, 823), np.clip(pel, 0, 1))
    if BRUJO: K = mez(K, CAL, sm(.010, .006, np.abs(np.abs(p[:, 0]) - .031)) * (p[:, 1] < .012) * (p[:, 2] > .05) * .9); K = mez(K, CAL, sm(.055, .030, np.abs(p[:, 0])) * (p[:, 1] < -.066) * (p[:, 2] > .03) * .8)
    K = np.where((g == 3)[:, None], c3(.060, .018, .018), K); K = np.where((g == 4)[:, None], c3(.085, .014, .018), K); S.mete('cara', V, N, T, K, np.stack([.46 + .30 * pel, 0 * pel, .14 + 0 * pel, 0 * pel], 1), 'Head', 1, 0, 1550, liviana=.34, cuida=np.where(np.isin(g, (3, 4)), 2.2, np.where(p[:, 2] > .02, 1.6, .6)), color=.022, piso=.50)
    O = []; q = np.random.default_rng(3)
    for j, u in enumerate(np.linspace(-.86, .86, 11)):
        for ar in (1, -1):
            if (j, ar) in ((4, 1), (8, -1), (1, -1)): continue
            a = linea_boca(u) + n3(0, .0135 * ar, -.012); b = a + n3(.003 * q.normal(), -ar * (.0165 + .008 * q.random()) * (1.35 if abs(abs(u) - .5) < .12 and ar > 0 else 1), .006); r_ = .0072; x = n3(1, 0, 0); z = n3(0, 0, 1); P = np.array([a - x * r_, a + z * r_ * .8, a + x * r_, b]); O.append(((lambda P: np.array([h(q_) for q_ in P]))(P), np.array([(0, 1, 3), (1, 2, 3), (2, 0, 3)], np.int32), DIENTE * (.82 + .2 * q.random()), (.35, 0, .1, .02), 60))
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('dientes', V, N, T, K, M, 'Head', 1, 0, liviana=1.0, piso=.85); O = []
    for s in (1, -1):
        o = h((.0315, .0195, .0880), s); z = u_(R @ n3(.25 * s, .02, 1)); y = u_(R @ n3(0, 1, 0) - z * (z @ (R @ n3(0, 1, 0)))); x = np.cross(y, z); a = np.arange(8) * TAU / 8; rj = .0150 * e * (1.0 if s > 0 else .86); P = np.concatenate([[n3(0, 0, .0075 * e)], np.stack([np.cos(a) * rj, np.sin(a) * rj * .86, 0 * a], 1)]) @ np.stack([x, y, z]) + o; O.append((P, np.array([(0, 1 + j_, 1 + (j_ + 1) % 8) for j_ in range(8)], np.int32), c3(1, .80, .26), (.16, 0, .1, .55), 75)); P = np.concatenate([[n3(0, 0, .0092 * e)], np.stack([np.cos(a) * rj * .34, np.sin(a) * rj * .34, 0 * a + .0084 * e], 1)]) @ np.stack([x, y, z]) + o; O.append((P, np.array([(0, 1 + j_, 1 + (j_ + 1) % 8) for j_ in range(8)], np.int32), c3(.05, .02, .01), (.2, 0, 0, 0), 75))
    V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('ojos', V, N, T, K, M, 'Head', 1, 0, liviana=1.0, piso=1.0); O = []
    for s, pts, ro in ((1, [(.040, .092, .034), (.070, .140, .040), (.078, .196, .016), (.058, .236, -.022)], 0), (-1, [(.040, .092, .034), (.066, .134, .040), (.074, .164, .032)], 1)): P = curva(np.array([h(q_, s) for q_ in pts]), 7 if not ro else 5); V, _, T, _ = C.tubo_malla(P, np.linspace(.0205, .0035 if not ro else .0155, len(P)) * e, 6); t = np.clip(((V - h((0, .09, .03))) @ (R @ n3(0, 1, 0))) / (.10 * e), 0, 1); O.append((V, T, mez(CUERNO[0], CUERNO[1], t), (.45, 0, .05, 0), 60))
    if not BRUJO: V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('cuernos', V, N, T, K, M, 'Head', 1, 0, liviana=.6, piso=.6)
    for s, l in ((1, 'l'), (-1, 'r')): V, T, K, u = oreja(h, R, s, e); N = C.normales_de(V, T); W = VE.pesos_cadena(esq, f'pelo_o{l}', u, S.nb, fijo(V, Head=1), .25); S.mete(f'oreja_{l}', V, N, T, K, (.6, 0, .55, 0), W, 1, 0, liviana=1.0, piso=.6)
    # ---- el pelo: la melena alrededor de la cara, los hombros, los codos, el lomo y la cola
    d = np.random.default_rng(7); P, Nn, Di, L_, An, Al, We = [], [], [], [], [], [], []
    for a in np.linspace(-2.45, 2.45, 27):      # la melena
        for z_, r_, al_ in ((.030, .088, .52), (-.030, .096, .40)): x_, y_ = math.sin(a) * r_, .018 + math.cos(a) * r_ * 1.02; P.append(h((x_, y_, z_))); Nn.append(R @ u_(n3(math.sin(a), math.cos(a), .15))); Di.append(R @ n3(math.sin(a) * .5, math.cos(a) * .4 - .15, -.9)); L_.append((.062 + .030 * d.random()) * e * (1.15 if abs(a) > 1.2 else .9)); An.append(.030 * e); Al.append(al_); We.append('Head')
    nh = len(P); mk_ = (holl_ := None); ar_ = C.area_de(Vc, Tc); M0 = Vc; sel = np.ones(len(Vc), bool)
    for l in 'lr': sel &= np.linalg.norm(Vc - J(c, f'hand_{l}'), axis=1) > .085; sel &= np.linalg.norm(Vc - J(c, f'foot_{l}'), axis=1) > .095
    sel &= (((Vc - w('spine_01', (0, 1.05, .10))) @ (Rp @ n3(0, 0, 1))) < .02) | (Vc[:, 1] > w('spine_03', (0, 1.38, 0))[1]); ix = np.where(sel)[0]; ix = d.choice(ix, 150, False, ar_[ix] / ar_[ix].sum())
    for j in ix: n_ = Nc[j]; t_ = n3(0, -1, -.35) + n3(d.normal(0, .25), 0, d.normal(0, .15)); P.append(Vc[j]); Nn.append(n_); Di.append(t_); L_.append((.085 + .060 * d.random()) * ESC * 1.25); An.append(.040 * ESC * 1.15); Al.append(.26); We.append(None)
    V, N, T, u, cual, T1 = cb.mechones(np.array(P), np.array(Nn), np.array(Di), np.array(L_), np.array(An), np.array(Al), .14, .25, filas=(0, .5), lomo=.30, hunde=.006, semilla=9); to = d.uniform(.82, 1.14, len(P))[cual][:, None]; K = mez(PELO[0] * .92, PELO[1] * 1.04, sm(.15, .95, u)) * to; cab = cual < nh; W = pesa(V); W[cab] = 0; W[cab, i['Head']] = 1
    n_m = len(V) // len(P); Tm = T.reshape(len(P), -1, 3)
    for nom, a, b_, pa, hu in (('melena', 0, nh, 1, 'Head'), ('pelaje', nh, len(P), None, None)): s_ = slice(a * n_m, b_ * n_m); T_ = Tm[a:b_].reshape(-1, 3) - a * n_m; S.mete(nom, V[s_], N[s_], T_, K[s_], (.82, 0, .28, 0), hu or W[s_], pa, 0, liviana=.24, piso=.55)
    LC = curva(linea_cola(), 15); rr = np.interp(np.linspace(0, 1, 15), [0, .15, .7, .92, 1], [.036, .027, .019, .024, .006]) * ESC * 1.6; V, N, T, uv = C.tubo_malla(LC, rr, 6); u = np.array([np.argmin(np.linalg.norm(LC - q_, axis=1)) for q_ in V]) / 14; K = mez(peluda(V, N, T, 841), HOLLIN[0], sm(.72, .86, u)); S.mete('cola', V, N, T, K, (.8, 0, .1, 0), VE.pesos_cadena(esq, 'cola', u, S.nb, fijo(V, pelvis=1), .08), 10, 0, liviana=.5, piso=.5)
    od, Rd = B.puno(c, -1); oi, Ri = B.puno(c, 1); V, _, T, _ = C.tubo_malla([(.006 * math.sin(y * 3), y, .010 * math.cos(y * 2)) for y in np.linspace(-.06, 7.0, 24)], .0150, 5); V, N, T, K, M = pon([(V, T, mez(c3(.240, .300, .120), c3(.420, .480, .220), sm(-.1, .5, rn(V, (20, 6, 20), 851, 2))), (.8, 0, .05, 0), 60)], oi, X3); S.mete('liana', V, N, T, K, M, 'liana', 11, 51, liviana=.5, piso=.8)
    if not BRUJO:
        for nom, O, g in (('cucharon', cucharon(), 1), ('hueso', hueso_(), 2)): V, N, T, K, M = pon(O, od, Rd); S.mete(nom, V, N, T, K, M, 'arma_r', 11, g, liviana=.6, piso=.55)
        V, N, T, K, M = pon([(v * 1.02 * e, t, k_, mm, a) for v, t, k_, mm, a in olla()], h((.010, .070, -.004)), R @ f.rot((0, 0, 1), -.20) @ f.rot((1, 0, 0), .10)); S.mete('olla', V, N, T, K, M, 'Head', 1, 1, liviana=.6, piso=.5)
        fa = esq.mundo()[0][i['farol']]; V, N, T, K, M = pon([(v * 1.0, t, k_, mm, a) for v, t, k_, mm, a in farol()], fa, X3); S.mete('farol', V, N, T, K, M, 'farol', 11, 3, liviana=.65, piso=.7)
        k_ = C.Carne(cu.esqueleto_ual(), cu.esqueleto_ual(), 1.0); k_.huevo((0, -.020, 0), (.115, .120, .095), k=.04); k_.huevo((.05, -.075, .02), (.070, .065, .070), k=.05); k_.huevo((-.055, .020, .03), (.055, .060, .055), k=.05); k_.tubo([(0, .085, 0), (.01, .145, .005)], [.040, .026], k=.03); k_.huevo((.012, .175, .006), (.048, .026, .044), k=.02); V, N, T, _ = k_.malla(.0062); K, *_ = manto(V, N, T, *SACO, 861, 5, .7, .6); K = mez(K, SACO[2], sm(.6, .2, rn(V, 24, 863, 2)) * .2); V, T, _, a_ = C.reduce(V, T, 420, K * .03); O = [(V, T, a_ / .03, (.9, 0, .05, 0), 75)]; V, _, T, _ = C.tubo_malla([(.034 * math.cos(a), .150 + .004 * math.sin(3 * a), .034 * math.sin(a)) for a in np.linspace(0, TAU, 11)], .0085, 4, punta=False); O.append((V, T, SOGA * .7, (.9, 0, 0, 0), 60))
        for a, l_, cc in ((.4, .11, LATON_C), (2.0, .13, HUESO), (3.9, .10, HIERRO_C)): V, _, T, _ = C.tubo_malla([(.02 * math.cos(a), .15, .02 * math.sin(a)), (.045 * math.cos(a), .15 + l_, .045 * math.sin(a))], [.007, .009], 5); O.append((V, T, cc, (.4, .5, 0, 0), 60)); V, _, T = C.torno([(0, -.014), (.018, -.008), (.021, .006), (0, .014)], 7); O.append((V + n3(.046 * math.cos(a), .165 + l_, .046 * math.sin(a)), T, cc, (.4, .5, 0, 0), 60))
        V, N, T, K, M = pon(O, w('spine_03', (.030, 1.330, -.262)), R3 @ f.rot((1, 0, 0), -.25)); S.mete('saco', V, N, T, K, M, 'spine_03', 10, 2, liviana=.55, piso=.5)
        k = carne_(); cuerpo(k); ct = campo_de(k); L = C.pega(curva(np.array([w('spine_03', p) for p in ((-.060, 1.500, -.090), (-.110, 1.440, .060), (-.020, 1.260, .160), (.130, 1.120, .090), (.150, 1.150, -.080), (.060, 1.330, -.170), (-.060, 1.500, -.090))]), 23), ct, .008, 24); V, N, T, uv = C.tubo_malla(L, .0080, 5, .12, 60, punta=False); S.mete('correa', V, N, T, mez(SOGA, SOGA * .5, .5 + .5 * np.sin(uv[:, 0] * 90 + uv[:, 1] * 3)), (.9, 0, 0, 0), pesa(V), 10, 2, liviana=.5, piso=.5); O = []
        for a in np.radians((-60, -30, 0, 30, 60)): p0 = h((.088 * math.sin(a), .030 + .086 * math.cos(a), .020)); di = R @ u_(n3(math.sin(a), math.cos(a), .10)); x = u_(np.cross(di, R @ n3(0, 0, 1))); l_ = .085 * e; V, _, T, _ = C.tubo_malla([p0, p0 + di * l_], [.0055 * e / 1.1, .0050 * e / 1.1], 4); O.append((V, T, LATON, (.35, .85, 0, 0), 60)); Vh, Nh, Th = cb.esfera(3, 7); O.append((p0 + di * (l_ + .018 * e) + (Vh * [.0165, .024, .007]) @ np.stack([x, di, np.cross(x, di)]) * e, Th, LATON_C, (.28, .9, 0, 0), 60))
        V, _, T, _ = C.tubo_malla([h((.090 * math.sin(a), .030 + .086 * math.cos(a), .020)) for a in np.linspace(-1.5, 1.5, 15)], .0060 * e, 5); O.append((V, T, LATON * .8, (.4, .8, 0, 0), 60)); V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('corona', V, N, T, K, M, 'Head', 1, 4, liviana=.6, piso=.7)
    else:
        V, N, T, g = de('calavera'); K, n1, n2, cv = manto(V, N, T, HUESO, CAL * 1.03, HUESO_H, 871, 5, .8, .5); p = (V - h((0, 0, 0))) @ R / e; K = mez(K, c3(.420, .230, .110), sm(.22, .345, p[:, 2]) * .85); K = mez(K, CZ.OCRE, sm(.011, .007, np.abs(p[:, 2] - .118)) * (np.abs(p[:, 0]) < .2) * (g != 3) * .9); K = np.where((g == 2)[:, None], mez(K, c3(.560, .330, .140), .6), K); K = np.where((g == 3)[:, None], c3(.050, .030, .030), K); K = np.where((g == 6)[:, None], HUESO_H * .55, K); S.mete('calavera', V, N, T, K, (.50, 0, .05, 0), 'Head', 1, 0, 1350, liviana=.36, cuida=np.where(g == 3, 2.0, np.where(g == 6, .5, 1.1)), color=.020, piso=.50); k = carne_(); cuerpo(k); ct = campo_de(k); O = []
        for fila, (y, n_, l_, an) in enumerate(((1.325, 9, .50, .100), (1.400, 8, .36, .094), (1.475, 7, .23, .086))):      # la capa: tres vueltas de plumas, las largas abajo
            for j_ in range(n_):
                t_ = (j_ / (n_ - 1) - .5) * 2; a = t_ * 1.55; p0 = C.pega(np.array([w('spine_03', (math.sin(a) * .175, y - .03 * t_ * t_, -.03 - math.cos(a) * .15))]), ct, .012, 24)[0]; Di_ = R3 @ n3(math.sin(a) * .42, -1, -.75 * math.cos(a) * (1 - .25 * fila)); q_ = [p0]; v = u_(Di_)
                for s_ in range(3): v = u_(v + n3(0, -.42, 0)); q_.append(q_[-1] + v * l_ * ESC * 1.45 / 3)
                la = np.cross(u_(n3(math.sin(a), 0, -math.cos(a))), n3(0, 1, 0)); la = R3 @ la if False else la; co = VERDE if (j_ + fila) % 3 else AZUL; V, T, K, M, _ = CZ.pluma(curva(np.array(q_), 5), la, an * 1.5 * ESC, CAL if fila == 0 else co[1] * 1.25, .0040, .86, forma=((0, .10, .55, .90, 1), (.35, .6, 1, .80, .2))); K = np.where((M[:, 2] < .85)[:, None] | (fila > 0), mez(co[0], co[1], np.tile([1, .2, 1, 0], len(V) // 4)) * (.85 + .3 * d.random()), K); O.append((V, T, K, np.stack([.34 + 0 * M[:, 2], 0 * M[:, 2], M[:, 2], np.full(len(V), .0)], 1), 75)); M[:, 1] = 0; O[-1][3][:, 1] = 0; O[-1] = O[-1] + ((l_, t_),)
        for (V, T, K, M, a, (l_, t_)) in O:
            pass
        Vs, Ns, Ts, Ks, Ms, Ws, o_ = [], [], [], [], [], [], 0
        for (V0, T0, K0, M0_, a, (l_, t_)) in O:
            V, N, T, K, M = pon([(V0, T0, K0, M0_, a)], (0, 0, 0), X3); u = np.clip(M[:, 2] * l_ / .50 + (.50 - l_) * .5, 0, 1) * .95; wl, wr = max(0, t_), max(0, -t_); wc = 1 - wl - wr; W = sum(x_ * VE.pesos_cadena(esq, f'tela_{n_}', u, S.nb, fijo(V, spine_03=1), .22) for x_, n_ in ((wc, 'c'), (wl, 'l'), (wr, 'r'))); Vs.append(V); Ns.append(N); Ts.append(T + o_); Ks.append(K); Ms.append(M * [1, 1, 0, 1] + [0, 0, .14, 0]); Ws.append(W); o_ += len(V)
        S.mete('capa', np.concatenate(Vs), np.concatenate(Ns), np.concatenate(Ts), np.concatenate(Ks), np.concatenate(Ms), np.concatenate(Ws), 10, 0, liviana=.45, piso=.55); O = []
        for a, l_ in zip(np.radians((-52, -26, 0, 26, 52)), (.24, .31, .36, .31, .24)): O.append(CZ.pluma(curva(np.array([h((.050 * math.sin(a), .165, -.040)), h((.110 * math.sin(a), .165 + l_ * .45, -.085)), h((.170 * math.sin(a), .165 + l_ * .70, -.180)), h((.200 * math.sin(a), .165 + l_ * .62, -.290))]), 5), R @ n3(math.cos(a), -math.sin(a) * .5, 0), .070 * e / 1.2, CAL, .0042, tono=1.0)); O[-1] = (O[-1][0], O[-1][1], mez(AZUL[0], VERDE[1], np.tile([1, .2, 1, 0], len(O[-1][0]) // 4)) if True else 0, O[-1][3], 75); O[-1] = (O[-1][0], O[-1][1], np.where((O[-1][3][:, 2] > .84)[:, None], CAL, O[-1][2]), mk(O[-1][3], len(O[-1][0])) + [0, 0, .14, 0], 75)
        V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('cresta', V, N, T, K, M, 'Head', 1, 1, liviana=.7, piso=.65); V, N, T, K, M = pon(sonajero(), od, Rd); S.mete('sonajero', V, N, T, K, M, 'arma_r', 11, 0, liviana=.38, piso=.7); O = []
        for a in np.linspace(-1.2, 1.2, 5): o_ = C.pega(np.array([w('spine_03', (math.sin(a) * .15, 1.400 - .11 * math.cos(a), .03 + .16 * math.cos(a)))]), ct, .030, 24)[0]; Vh, Nh, Th = cb.esfera(4, 7); O.append((o_ + Vh * n3(.032, .034, .040), Th, mez(HUESO, c3(.05, .03, .03), ((np.abs(np.abs(Vh[:, 0]) - .5) < .25) & (Vh[:, 2] > .55)) * .95), (.5, 0, .05, 0), 75)); V, _, T, _ = C.tubo_malla([o_ + n3(0, 0, .030), o_ + n3(0, -.014, .075)], [.014, .004], 5); O.append((V, T, CUERNO[1], (.45, 0, 0, 0), 60))
        V, N, T, K, M = pon(O, (0, 0, 0), X3); S.mete('craneos', V, N, T, K, M, pesa(V), 10, 2, liviana=.6, piso=.6)
    E = lambda n: qrot(c.Q[c.esq.i[n]], [0, 1.0, 0]); jj = lambda n: J(c, n); a, b = jj('neck_01'), jj('Head')
    for parte, p, ej_, r, rh, hu in ((1, a + (b - a) * .45, b - a, .070, .018, 'neck_01'), (2, jj('upperarm_l') + E('upperarm_l') * .040, E('upperarm_l'), .052, .015, 'clavicle_l'), (3, jj('lowerarm_l') + E('lowerarm_l') * .02, E('lowerarm_l'), .042, .013, 'upperarm_l'), (4, jj('upperarm_r') + E('upperarm_r') * .040, E('upperarm_r'), .052, .015, 'clavicle_r'), (5, jj('lowerarm_r') + E('lowerarm_r') * .02, E('lowerarm_r'), .042, .013, 'upperarm_r'), (6, jj('thigh_l') + E('thigh_l') * .055, E('thigh_l'), .080, .019, 'pelvis'), (7, jj('calf_l') + E('calf_l') * .02, E('calf_l'), .055, .017, 'thigh_l'), (8, jj('thigh_r') + E('thigh_r') * .055, E('thigh_r'), .080, .019, 'pelvis'), (9, jj('calf_r') + E('calf_r') * .02, E('calf_r'), .055, .017, 'thigh_r')): V, N, T, co = tapa(p, ej_, r * ESC, rh * ESC, parte + 90); S.mete(f'tapa{parte}', V, N, T, co, (.30, 0, .1, 0), hu, 100 + parte, 0, 84, liviana=.45, color=.02)
    remata(S, VARIANTES); CZ.de_cerca(S, VARIANTES, dict(cuerpo=1.9 if not BRUJO else 1.4, cara=1.9 if not BRUJO else 1.6, calavera=1.5)); return S, esq
if __name__ == '__main__':
    a = sys.argv[2:]; q = a[0] if a else 'carne'
    if q == 'carne': carne()
    if q == 'armar':
        S, esq = armar(); guarda(S.L, esq, D); L = [m_ for m_ in S.L if not m_.nombre.startswith(('tapa', 'liana'))]
        for v in VARIANTES: print(v['n'], cuenta(S.L, v['grupos']))
        CZ.mirar(L, f'{D}/hoja.png', VARIANTES[:3], 3, (74, 74), (37, 62))
    if q == 'clips':
        import diablillos_clips as DC
        L, esq = pickle.load(open(f'{D}/armado.pkl', 'rb')); solo = a[1].split(',') if len(a) > 1 else None; f_ = f'{D}/clips.pkl'; vie = pickle.load(open(f_, 'rb')) if solo and os.path.exists(f_) else {}; K = {**vie, **DC.clips(esq, solo)}; pickle.dump(K, open(f_, 'wb')); G.escribe(Molde(QUIEN, esq, L, DC.CUELGAN), list(K.values()), DC.FICHA, SALE); import leer_c3d as lc; print('MAL:', lc.revisa(lc.Cuerpo(QUIEN))); print(round(sum(k['dur'] for k in K.values()), 1), 's de clips', os.path.getsize(SALE) // 1024, 'KB')
