"""Los seis que remaban con él (2 ene 2027): los cuerpos de niebla de los gritos del berserker (`Clan` en mundo3d/grito3d.ts). Marineros del norte en invierno, de espaldas y sin cara, y cada uno es alguien: el grande del capote de foca, el viejo encorvado debajo de su manta,
la de la trenza, el de la capucha puesta, el del gorro caído y el cuello alto, y el chico, abrigado como los demás con ropa que le queda grande. Las prendas son las del guardarropa del norte (norte.py) en versión liviana: lo que se lee de lejos es la silueta.
Van todos en un solo archivo chico, sin movimientos: la postura la pone el juego hueso por hueso.

    $PY remeros.py [mira sal.png]      escribe juego/acto1/cuerpos/remeros.bin"""
import json, struct, sys
from norte import *
p = G.Persona('remeros', alto=1.83, kc=1.0, km=1.0, hombros=1.04, semilla=91); e = p.e
W = lambda b, x, y, z: p.w(b, (x, y, z)); ANG = lambda n, a0=0.0, a1=2 * math.pi: np.linspace(a0, a1, n)
# los colores: lo que se alcanza a saber de cada ropa debajo de la lluvia (foca gris parda, lana azul, oveja, liquen). Sin saturar: los termina de pintar la niebla
FOCA = (.36, .35, .36); FOCA2 = (.52, .50, .48); LANA_A = (.34, .42, .52); LANA_O = (.52, .44, .32); OVEJA_ = (.66, .62, .54); CANA = (.74, .74, .72); CASTANO = (.44, .33, .24); PARDA = (.38, .31, .26); CUERO = (.30, .25, .22); MUSGO_ = (.42, .45, .36)
def mancha(V, col, col2, s, um=.56, f=34): n = rn(V, f, s, 2); return np.where((n > um)[:, None], np.array(col2, float), np.array(col, float)) * (1 + .22 * rn(V, 12, s + 1, 2))[:, None]
def cierra(O, c, h, tris, pinta, pesos, lana=0.0, s=5):
    """La masa hecha malla: `pinta` da el color de cada punto, `pesos` de qué hueso cuelga, `lana` cuánto se le despeina el borde."""
    V, N, T, tg = c.malla(h, tris=tris)[:4]; L = lana(tg) if callable(lana) else np.full(len(V), lana)
    if np.any(L): V = V + N * (L * (rn(V, 46, s, 2) * 1.0 + .5 * rn(V, 95, s + 1, 1)))[:, None]
    O.append((V, N, T, np.clip(pinta(V, N, tg), 0, 1), pesos(V, tg)))
def unido(h): return lambda V, tg: p.tabla(len(V), **{h: 1.0})
def por_carne(c, huesos=None): return lambda V, tg: p.carne_pesos(V, c, huesos)
def mangas(c, r0=.074, r1=.066, r2=.050, tag=1, hombro=.088):
    for s in (1, -1): c.huevo(c.m('upperarm', (.0, .05, 0), s), n3(hombro, .105, hombro) * e, c.giro_m('upperarm', s), k=.05, tag=tag); c.cap(c.m('upperarm', (0, .05, 0), s), c.m('upperarm', (0, 1, 0), s), r0 * e, r1 * e, k=.04, tag=tag); c.cap(c.m('lowerarm', (0, 0, 0), s), c.m('lowerarm', (0, .93, 0), s), r1 * e, r2 * e, k=.03, tag=tag); c.cap(c.m('lowerarm', (0, 1.0, 0), s), c.m('lowerarm', (0, 1.36, .02), s), .044 * e, .040 * e, k=.006, tag=3)
def piernas_(c, r=.086):
    for s in (1, -1): c.cap(c.m('thigh', (0, .05, 0), s), c.m('thigh', (0, 1, 0), s), (r + .012) * e, r * e, k=.03, tag=4); c.cap(c.m('calf', (0, 0, 0), s), c.m('calf', (0, .5, 0), s), r * .92 * e, .066 * e, k=.02, tag=4); c.cap(c.m('calf', (0, .46, 0), s), c.m('calf', (0, .97, 0), s), .074 * e, .062 * e, k=.006, tag=5); a = c.m('calf', (0, 1.0, -.02), s); c.cap(a, a + n3(.02 * s, -.055, .165) * e, .056 * e, .046 * e, k=.02, tag=5)
def torso_(c, g=1.0, hombro=.17, rh=.088, baja=.80, vuelo=.20): R.talle(c, [('pelvis', .92, .000, .176, 1.18), ('spine_01', 1.050, .008, .170, 1.16), ('spine_02', 1.20, .002, .172, 1.20), ('spine_03', 1.345, -.010, .170, 1.34), ('spine_03', 1.445, -.034, .128, 1.54)], gordo=g); R.hombros(c, rh * g, x=hombro); c.cap(W('pelvis', 0, baja, -.010), W('pelvis', 0, .97, 0), vuelo * g * e, .186 * g * e, k=.04, chata=(c.giro_w('pelvis') @ n3(0, 0, 1), 1.16))
def cabeza_(c, tag=2): c.huevo(W('Head', 0, 1.665, .004), n3(.082, .112, .100) * e, c.giro_w('Head'), k=.02, tag=tag); c.cap(W('neck_01', 0, 1.49, -.03), W('Head', 0, 1.60, -.01), .060 * e, .056 * e, k=.03, tag=tag)
def aro_(c, b, y, r, rz, z, g, tag, n=17, sube=0.0, onda_=.0): c.tubo([W(b, math.sin(a) * r, y + sube * math.cos(a) + onda_ * math.sin(5 * a), z + math.cos(a) * rz) for a in ANG(n)], g * e, k=.012, tag=tag)
def faldon(V, X):
    """Lo que cuelga del abrigo por delante de la cadera se va con los muslos al sentarse. Lo de atrás queda en el banco."""
    y0 = W('pelvis', 0, .93, 0)[1]; z0 = p.J('pelvis')[2]; k = sm(0, .10, y0 - V[:, 1]) * sm(-.02, .09, V[:, 2] - z0); q = X * (1 - k)[:, None]; l = V[:, 0] > p.J('pelvis')[0]; q[:, p.esq.i['thigh_l']] += k * l; q[:, p.esq.i['thigh_r']] += k * ~l; return q
def abrigo(O, c, h, tris, pinta, lana=0.0, s=5): cierra(O, c, h, tris, pinta, lambda V, tg: faldon(V, p.carne_pesos(V, c)), lana, s)
def tonos(base, base2, s, otros, um=.56):
    def pinta(V, N, tg):
        K = mancha(V, base, base2, s, um); m = {3: CUERO, 4: PARDA, 5: CUERO, **otros}
        for t, q in m.items(): K = np.where((tg == t)[:, None], np.array(q, float) * (1 + .25 * rn(V, 26, s + t, 2))[:, None], K)
        return K
    return pinta
def grande():
    O = []; c = p.masa(); torso_(c, 1.16, .195, .104, .76, .222); mangas(c, .092, .080, .060, hombro=.108); piernas_(c, .096); abrigo(O, c, .0230, 1500, tonos(FOCA, FOCA2, 11, {}), s=12)
    # la esclavina de foca: le cae de los hombros a los codos, cortada a mano, y la capucha caida en la espalda
    c = p.masa(); R.talle(c, [('spine_02', 1.17, -.010, .228, 1.16), ('spine_03', 1.32, -.020, .226, 1.30), ('spine_03', 1.45, -.040, .158, 1.48)], gordo=1.0); [c.huevo(c.m('upperarm', (.0, .20, -.01), s), n3(.112, .190, .118) * e, c.giro_m('upperarm', s), k=.06) for s in (1, -1)]; aro_(c, 'spine_03', 1.475, .128, .118, -.050, .052, 2, sube=-.030); c.huevo(W('spine_03', 0, 1.400, -.190), n3(.130, .110, .070) * e, c.giro_w('spine_03'), k=.05, tag=2); cierra(O, c, .0230, 720, tonos(FOCA2, FOCA, 13, {2: OVEJA_}, .50), por_carne(c, ['spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r']), lambda tg: np.where(tg == 2, .020, .007), 14)
    c = p.masa(); cabeza_(c, 2); c.huevo(W('Head', 0, 1.735, -.012), n3(.100, .080, .112) * e, c.giro_w('Head'), k=.012, tag=1); aro_(c, 'Head', 1.692, .096, .108, -.010, .022, 1, sube=.012); cierra(O, c, .0165, 420, tonos(LANA_O, LANA_O, 15, {2: CASTANO}), unido('Head'), .004, 16); return O
def viejo():
    O = []; c = p.masa(); torso_(c, .96, .158, .078, .82, .184); mangas(c, .070, .060, .046); piernas_(c, .076); abrigo(O, c, .0230, 1100, tonos(PARDA, MUSGO_, 21, {}), s=22)
    # la manta doblada sobre los hombros, con el pico en la espalda y las puntas adelante
    c = p.masa(); c.tubo([W('spine_03', x, y, z) for x, y, z in ((-.235, 1.30, .05), (-.215, 1.43, -.01), (-.11, 1.50, -.075), (0, 1.505, -.105), (.11, 1.50, -.075), (.215, 1.43, -.01), (.235, 1.30, .05))], .072 * e, k=.05)
    for x, y in ((0, 1.00), (-.10, 1.12), (.10, 1.12), (-.17, 1.24), (.17, 1.24)): c.cap(W('spine_03', x * .8, 1.45, -.095), W('spine_02', x, y, -.140), .070 * e, .040 * e, k=.07)
    cierra(O, c, .0230, 620, tonos(LANA_A, GRIS, 23, {}, .52), por_carne(c, ['spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r']), .012, 24)
    c = p.masa(); cabeza_(c, 2); c.huevo(W('Head', 0, 1.728, -.008), n3(.104, .086, .116) * e, c.giro_w('Head'), k=.012, tag=1)
    for s in (1, -1): c.cap(W('Head', s * .094, 1.690, .004), W('Head', s * .112, 1.545, .012), .030 * e, .026 * e, k=.02, tag=1); c.cap(W('Head', s * .112, 1.545, .012), W('Head', s * .118, 1.455, .020), .008 * e, .007 * e, k=.004, tag=1)   # (las orejeras sueltas, con sus cordones)
    for i, x in enumerate((-.066, -.030, .008, .044, .074)): c.cap(W('Head', x, 1.640, -.088), W('Head', x * 1.25, 1.455 - .025 * (i % 2), -.118), .026 * e, .012 * e, k=.016, tag=2)
    cierra(O, c, .0165, 520, tonos(PARDA, OVEJA_, 25, {2: CANA}, .62), unido('Head'), lambda tg: np.where(tg == 2, .010, .005), 26); return O
def trenza():
    O = []; c = p.masa(); torso_(c, .90, .146, .074, .74, .196); mangas(c, .066, .056, .044); piernas_(c, .078); [c.tubo([W('pelvis', math.sin(a) * .205, .775 + .01 * math.sin(4 * a), -.008 + math.cos(a) * .172) for a in ANG(21)], .024 * e, k=.02, tag=6)]; aro_(c, 'spine_03', 1.485, .078, .074, -.036, .030, 6, sube=-.014); abrigo(O, c, .0220, 1250, tonos(LANA_A, LANA_A, 31, {6: OVEJA_}), lambda tg: np.where(tg == 6, .015, .0), 32)
    c = p.masa(); cabeza_(c, 2); c.huevo(W('Head', 0, 1.690, -.022), n3(.096, .104, .106) * e, c.giro_w('Head'), k=.015, tag=2); aro_(c, 'Head', 1.705, .094, .106, -.012, .016, 1, sube=.020); cierra(O, c, .0165, 380, tonos(LANA_O, LANA_O, 33, {2: CASTANO}), unido('Head'), .004, 34)
    # la trenza: tres cabos, gruesa, hasta la cintura, con su plomo
    c = p.masa()
    for k in range(3): c.tubo([W('spine_03', .026 * math.sin(u * 15 + k * 2.094), 1.620 - .60 * u, -.128 - .034 * math.sin(u * 2.6) + .016 * math.cos(u * 15 + k * 2.094)) for u in np.linspace(0, 1, 26)], .027 * e, k=.006, tag=2)
    c.cap(W('spine_03', 0, 1.020, -.150), W('spine_03', 0, .965, -.150), .022 * e, .024 * e, k=.004, tag=1); cierra(O, c, .0120, 420, tonos((.60, .60, .62), (.60, .60, .62), 35, {2: CASTANO}), lambda V, tg: (lambda q: p.tabla(len(V), Head=np.clip(1 - q * 3.2, 0, 1), spine_03=np.clip(np.minimum(q * 3.2, 2.1 - q * 2.1), 0, 1), spine_02=np.clip(q * 2.1 - 1.1, 0, 1)))(np.clip((W('spine_03', 0, 1.62, 0)[1] - V[:, 1]) / .6, 0, 1)), .004, 36); return O
def capucha():
    O = []; c = p.masa(); torso_(c, 1.02, .172, .090, .70, .214); mangas(c, .082, .074, .058); piernas_(c, .084); aro_(c, 'pelvis', .735, .214, .182, -.008, .026, 6, 23, onda_=.006); abrigo(O, c, .0230, 1400, tonos(FOCA2, FOCA, 41, {6: OVEJA_}, .52), lambda tg: np.where(tg == 6, .018, .0), 42)
    c = p.masa(); c.huevo(W('Head', 0, 1.680, -.022), n3(.126, .146, .138) * e, c.giro_w('Head'), k=.02); c.cap(W('Head', 0, 1.74, -.05), W('Head', 0, 1.800, -.110), .070 * e, .030 * e, k=.06); c.cap(W('spine_03', 0, 1.47, -.060), W('Head', 0, 1.60, -.030), .140 * e, .118 * e, k=.05); c.tubo([W('Head', math.sin(a) * .104, 1.668 + math.cos(a) * .128, .092 - .02 * math.cos(a)) for a in ANG(21)], .030 * e, k=.010, tag=2); cierra(O, c, .0190, 640, tonos(FOCA2, FOCA, 43, {2: OVEJA_}, .52), lambda V, tg: (lambda q: p.tabla(len(V), Head=q, spine_03=1 - q))(sm(1.475, 1.585, V[:, 1] / 1.0)), lambda tg: np.where(tg == 2, .024, .003), 44); return O
def gorro():
    O = []; c = p.masa(); torso_(c, 1.0, .172, .084, .86, .186); mangas(c, .070, .061, .047); piernas_(c, .082); abrigo(O, c, .0230, 1150, tonos(LANA_A, LANA_A, 51, {}), s=52)
    c = p.masa(); R.talle(c, [('pelvis', .93, -.002, .202, 1.14), ('spine_01', 1.060, .006, .198, 1.14), ('spine_02', 1.20, .000, .200, 1.18), ('spine_03', 1.345, -.012, .198, 1.30), ('spine_03', 1.440, -.034, .150, 1.46)], gordo=1.0); aro_(c, 'spine_03', 1.510, .112, .110, -.030, .046, 2, sube=-.016); aro_(c, 'spine_03', 1.560, .104, .100, -.026, .036, 2, sube=-.016); cierra(O, c, .0230, 760, tonos(OVEJA_, LANA_O, 53, {2: LANA_O}, .60), por_carne(c, ['pelvis', 'spine_01', 'spine_02', 'spine_03']), lambda tg: np.where(tg == 2, .004, .017), 54)
    c = p.masa(); cabeza_(c, 2); c.huevo(W('Head', 0, 1.735, -.010), n3(.098, .082, .110) * e, c.giro_w('Head'), k=.012, tag=1); aro_(c, 'Head', 1.690, .098, .110, -.008, .026, 6, sube=.012); c.tubo([W('Head', x, y, z) for x, y, z in ((.0, 1.775, -.03), (.055, 1.820, -.055), (.118, 1.800, -.082), (.160, 1.715, -.098), (.172, 1.620, -.100))], .046 * e, k=.03, tag=1); c.huevo(W('Head', .174, 1.585, -.100), n3(.040, .038, .040) * e, c.giro_w('Head'), k=.006, tag=6); cierra(O, c, .0165, 560, tonos((.46, .30, .26), (.46, .30, .26), 55, {2: CASTANO, 6: OVEJA_}), unido('Head'), lambda tg: np.where(tg == 6, .008, .003), 56); return O
def chico():
    O = []; c = p.masa(); torso_(c, 1.10, .168, .098, .66, .232); mangas(c, .096, .092, .078, hombro=.110); piernas_(c, .090); aro_(c, 'pelvis', .690, .232, .200, -.008, .024, 6, 23); abrigo(O, c, .0230, 1350, tonos(PARDA, LANA_O, 61, {6: OVEJA_}, .58), lambda tg: np.where(tg == 6, .016, .0), 62)
    # la bufanda de alguien mas grande: tres vueltas, y la punta que le cuelga por atras
    c = p.masa(); [aro_(c, 'spine_03', 1.490 + .050 * k, .112 - .006 * k, .108, -.026, .040, 2, sube=-.012) for k in range(3)]; c.tubo([W('spine_03', x, y, z) for x, y, z in ((.050, 1.52, -.130), (.070, 1.43, -.185), (.078, 1.30, -.205), (.070, 1.16, -.200), (.076, 1.08, -.205))], .042 * e, k=.02, tag=2); cierra(O, c, .0190, 560, tonos(OVEJA_, OVEJA_, 63, {2: (.62, .56, .46)}), lambda V, tg: p.tabla(len(V), spine_03=1.0), .006, 64)
    c = p.masa(); cabeza_(c, 2); c.huevo(W('Head', 0, 1.728, -.010), n3(.124, .100, .132) * e, c.giro_w('Head'), k=.012, tag=1); [c.cap(W('Head', s * .112, 1.700, .004), W('Head', s * .126, 1.570, .014), .040 * e, .034 * e, k=.03, tag=1) for s in (1, -1)]; aro_(c, 'Head', 1.690, .120, .128, -.006, .030, 6, sube=.016); cierra(O, c, .0165, 560, tonos(FOCA2, FOCA, 65, {2: CASTANO, 6: OVEJA_}, .5), unido('Head'), lambda tg: np.where(tg == 6, .020, .004), 66); return O
GRIS = (.50, .51, .52)
def hecho(f):
    O = f(); V, N, T, K, X, o = [], [], [], [], [], 0
    for v, n, t, k, w in O: V.append(v); N.append(n); T.append(t + o); K.append(k); X.append(w); o += len(v)
    V, N, T, K, X = (np.concatenate(q) for q in (V, N, T, K, X)); ix = np.argsort(-X, 1)[:, :4]; w = np.take_along_axis(X, ix, 1); w = w / np.maximum(1e-9, w.sum(1, keepdims=True)); return V, N, T, K, ix, w
if __name__ == '__main__':
    F = [hecho(f) for f in (grande, viejo, trenza, capucha, gorro, chico)]; TT, QQ = p.esq.mundo(); Rm = qmat(QQ); nh = len(p.esq.n); inv = np.zeros((nh, 4, 4)); inv[:, :3, :3] = Rm.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', Rm, TT); inv[:, 3, 3] = 1; b = bytearray(inv.transpose(0, 2, 1).astype('<f4').tobytes()); H = []
    for V, N, T, K, ix, w in F:
        q = dict(v=len(V), t=len(T), o=len(b)); b += (np.clip(V / 2.2, -1, 1) * 32767).astype('<i2').tobytes(); b += b'\0' * (-len(b) % 4); b += np.concatenate([(N * 127).astype(np.int8), np.zeros((len(V), 1), np.int8)], 1).tobytes(); b += np.concatenate([(K * 255).astype(np.uint8), np.zeros((len(V), 1), np.uint8)], 1).tobytes(); b += ix.astype(np.uint8).tobytes(); iw = np.round(w * 255).astype(int); iw[:, 0] += 255 - iw.sum(1); b += iw.astype(np.uint8).tobytes(); b += T.astype('<u2').tobytes(); b += b'\0' * (-len(b) % 4); H.append(q)
    J = json.dumps(dict(huesos=[dict(n=a, p=int(q), t=[round(float(x), 5) for x in t], q=[round(float(x), 6) for x in k]) for a, q, t, k in zip(p.esq.n, p.esq.p, p.esq.t, qnor(p.esq.q))], hombres=H), separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); ruta = f'{C.RAIZ}/acto1/cuerpos/remeros.bin'; open(ruta, 'wb').write(struct.pack('<I', len(J)) + J + bytes(b)); print(ruta, (len(J) + len(b)) // 1024, 'KB', [(q['v'], q['t']) for q in H], nh, 'huesos')
    if len(sys.argv) > 2:
        from PIL import Image; I = Image.new('RGB', (6 * 150, 2 * 200), (14, 18, 24))
        for i, (V, N, T, K, ix, w) in enumerate(F):
            for r, g in enumerate((180, 135)):
                a = math.radians(g); M = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); P = V @ M.T; n = N @ M.T; z = np.full((200, 150), -9.0); im = np.zeros((200, 150, 3)); s = 96
                for A, B, D in T:
                    q = P[[A, B, D]]; x = q[:, 0] * s + 75; y = 188 - q[:, 1] * s; x0, x1, y0, y1 = int(max(0, x.min())), int(min(149, x.max() + 1)), int(max(0, y.min())), int(min(199, y.max() + 1)); de = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
                    if abs(de) < 1e-6 or x1 < x0 or y1 < y0: continue
                    yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]; u = ((xx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (yy - y[0])) / de; v = ((x[1] - x[0]) * (yy - y[0]) - (xx - x[0]) * (y[1] - y[0])) / de; d = q[0, 2] + u * (q[1, 2] - q[0, 2]) + v * (q[2, 2] - q[0, 2]); m = (u >= -.01) & (v >= -.01) & (u + v <= 1.01) & (d > z[y0:y1 + 1, x0:x1 + 1]); l = .25 + .75 * max(0, float(n[[A, B, D]].mean(0) @ u_(n3(-.4, .7, .6)))); z[y0:y1 + 1, x0:x1 + 1][m] = d[m]; im[y0:y1 + 1, x0:x1 + 1][m] = K[[A, B, D]].mean(0) * l * 255
                I.paste(Image.fromarray(np.clip(im + (im.sum(2, keepdims=True) == 0) * n3(14, 18, 24), 0, 255).astype(np.uint8)), (i * 150, r * 200))
        I.save(sys.argv[2])
