"""La loma de las antorchas (27 dic 2026): el suelo que le faltaba al óleo `gente` (cuadro `gt`, la gente del Refugio que recibe con antorchas al rey sin calor). La gente sube una cuesta, pero la niebla
del óleo se comió la cuesta y las diez figuras quedaban colgadas en el aire. La cuesta va hecha de verdad (Blender, Cycles): la perspectiva de la pintura es de una sola cámara, así que de los pies de cada uno
sale dónde está parado, y por esos pies pasa el terreno. Tiene su camino con dos huellas de carro en el barro, hierba seca, piedras, lápidas y nieve en lo hondo, y lo alumbran las diez antorchas pintadas y la
niebla encendida de la cresta. Encima se monta a la gente de la pintura: la hierba de adelante le tapa los pies, y la niebla es la de la propia pintura.
El rey no va pintado: es una figura suelta que baja por el camino, esculpida acá mismo (hábito, esclavina y capucha vacía), en ocho instantes de sus dos pasos y con su sombra aparte.

  <python con bpy> juego/hornear/loma_antorchas.py suelo [ancho]   paso 1: el terreno, el rey y su luz (unos 10 min con dos hilos; deja los .npy en /tmp/w/loma). Con 688, una prueba de 25 s sin el rey suelto
  python3 juego/hornear/loma_antorchas.py montar [prueba]          paso 2: la gente encima. Deja gente_loma.png (y _f, los charcos de luz), lo cerca que está cada punto, y gt_rey.webp y gt_sombra.webp en su sitio
  python3 juego/hornear/cuadros_vivos.py gt                        y los tres webp del cuadro
PASES=fuego,bruma,aire,rey,solo,hondo elige qué se pinta en el paso 1; `K` es cuánto de cada luz va en el paso 2 (no hay que volver a pintar nada para cambiarlo); VER=1 deja las láminas en /tmp/w/loma.

Medidas en metros y en puntos de la pintura (1376 de ancho): para un punto (px, py) a distancia d, X = (px - 688) d / 1900 y Z = 1.7 - (py - 366) d / 1900 (la cámara a la altura de los ojos, mirando derecho)."""
import os, sys, math, numpy as np
TMP = '/tmp/w/loma'; ORI = '/tmp/requiem-pruebas/finales_hf/gente.png'; FIN = '/tmp/requiem-pruebas/finales_hf/gente_loma.png'; HON = '/tmp/depth/out/gente_loma.npy'
AN, AL, F, X0, Y0, OJO = 1376, 640, 1900., 688., 366., 1.70
# cada uno: los pies (px, py), a cuántos metros está, y su llama (px, py)
IZQ = [(80, 603, 14.0, 126, 330), (296, 486, 16.7, 332, 258), (497, 382, 20.9, 525, 205), (697, 287, 26.8, 719, 145), (944, 231, 29.7, 914, 100)]
DER = [(1100, 603, 13.7, 1042, 335), (1146, 450, 21.6, 1097, 265), (1186, 362, 25.4, 1147, 212), (1229, 282, 27.9, 1206, 150), (1272, 226, 30.5, 1250, 96)]
REY = (830, 430, 21.0)
mundo = lambda px, py, d: ((px - X0) * d / F, d, OJO - (py - Y0) * d / F)
sua = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))


# ------------------------------------------------------------------ paso 1: el terreno, su hierba y su luz
def suelo(ancho=2048):
    import bpy, time
    from numba import njit
    from scipy.interpolate import RBFInterpolator, PchipInterpolator
    from scipy.ndimage import gaussian_filter
    t0 = time.time(); az = np.random.default_rng(41); dice = lambda *a: print(f'[{time.time() - t0:.0f}s]', *a, flush=True); chico = ancho < 1000

    @njit(fastmath=True)
    def _gn(x, y, s):
        o = np.empty(x.size)
        for i in range(x.size):
            xf = math.floor(x[i]); yf = math.floor(y[i]); u = x[i] - xf; v = y[i] - yf; n = [0., 0., 0., 0.]
            for k in range(4):
                a = int(xf) + (k & 1); b = int(yf) + (k >> 1); h = (a * 374761393 + b * 668265263 + s * 974711) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h ^= h >> 16; g = (h & 1023) / 1023. * 6.2831853
                n[k] = math.cos(g) * (u - (k & 1)) + math.sin(g) * (v - (k >> 1))
            U = u * u * u * (u * (u * 6 - 15) + 10); V = v * v * v * (v * (v * 6 - 15) + 10); p = n[0] + (n[1] - n[0]) * U; q = n[2] + (n[3] - n[2]) * U; o[i] = (p + (q - p) * V) * 1.5
        return o
    def rui(x, y, s=0, o=4, g=.5):  # ruido por octavas, de -1 a 1
        x = np.asarray(x, float); f = x.shape; X = x.ravel(); Y = np.broadcast_to(np.asarray(y, float), f).ravel(); r = np.zeros(X.size); a = 1.; t = 0.
        for k in range(o): r += a * _gn(X * 2.03 ** k + 17.3 * k, Y * 2.03 ** k - 9.1 * k, s * 31 + k); t += a; a *= g
        return (r / t * 1.6).reshape(f)

    # la forma grande: pasa por los pies de los diez y del rey
    iz = np.array([mundo(*p[:3]) for p in IZQ]); de = np.array([mundo(*p[:3]) for p in DER]); rey = np.array(mundo(*REY)); pies = np.vstack([iz, de, rey[None]])
    guia = np.array([(-7, 6, -.10), (-3, 6, -.05), (0, 6, 0), (3, 6, 0), (7, 6, .05), (-6.5, 10, -.12), (-2.2, 10.5, -.05), (1, 10.5, -.03), (6.5, 10, .06), (9, 14, .30), (10.5, 18, .85), (11.5, 22, 1.55), (12, 26, 2.75), (13, 30.5, 4.10), (-7.5, 14, 0), (-6.6, 16.7, .70), (-5.2, 20.9, 1.6), (-3, 26.8, 2.9), (.6, 31, 3.95), (-1.05, 14.2, -.03), (.25, 17, .33), (3.35, 25.6, 1.86), (5.1, 28.3, 2.92), (7., 30.3, 3.86), (10, 34, 5.0), (3, 35, 5.0)], float)
    P = np.vstack([pies, guia]); rbf = RBFInterpolator(P[:, :2], P[:, 2], kernel='thin_plate_spline', smoothing=np.r_[np.zeros(len(pies)), np.full(len(guia), .02)])
    cd, cx = CAMINO; eje = PchipInterpolator(cd, cx); ejed = eje.derivative()  # el camino, por debajo del rey
    fi = np.array([(-7.2, 5.), (-6.4, 8.), (-5.4, 11.3), *iz[:, :2], (6.6, 31.2), (9.8, 32.6), (14, 34)]); tt = np.r_[0, np.cumsum(np.hypot(*np.diff(fi, axis=0).T))]; ts = np.linspace(0, tt[-1], 420); filo = np.c_[PchipInterpolator(tt, fi[:, 0])(ts), PchipInterpolator(tt, fi[:, 1])(ts)]; ft = np.gradient(filo, axis=0); ft /= np.hypot(*ft.T)[:, None]

    @njit(fastmath=True)
    def _lado(x, y, f, t):  # a cuántos metros del filo de la izquierda está cada punto (más que cero: del lado que cae)
        o = np.empty(x.size)
        for i in range(x.size):
            m = 1e9; j = 0
            for k in range(f.shape[0]):
                e = (x[i] - f[k, 0]) ** 2 + (y[i] - f[k, 1]) ** 2
                if e < m: m = e; j = k
            o[i] = (y[i] - f[j, 1]) * t[j, 0] - (x[i] - f[j, 0]) * t[j, 1]
        return o
    def terreno(x, d, fino=True):
        """El alto del suelo y qué es cada pedazo: s (metros al medio del camino), l (metros más allá del filo), hu (huella), ca (camino)."""
        f = x.shape; X, D = x.ravel(), d.ravel(); z = np.concatenate([rbf(np.c_[X[i:i + 200000], D[i:i + 200000]]) for i in range(0, X.size, 200000)]); l = _lado(X, D, filo, ft); m = 1 / np.sqrt(1 + ejed(D) ** 2); s = (X - eje(D)) * m
        z -= .50 * np.maximum(0, l - .30 + .18 * rui(X * .7, D * .7, 3, 2)) ** 1.35; z -= .34 * np.maximum(0, D - 31.0) ** 1.5
        cerca = np.zeros(X.size)
        for p in pies: cerca = np.maximum(cerca, np.exp(-((X - p[0]) ** 2 + (D - p[1]) ** 2) / 1.1))
        va = .10 * rui(D * .22, 3.7 + 0 * D, 5, 2); ca = 1 - sua(np.abs(s + va + .22 * rui(X * .9, D * .9, 6, 3)), 1.15, 2.05)
        z += (.105 * rui(X * .42, D * .42, 1, 3) + .045 * rui(X * 1.5, D * 1.5, 2, 3)) * (1 - cerca) * (1 - .55 * ca); z -= .055 * ca * (1 - cerca)
        # las dos huellas: anchas acá, casi borradas allá, con el barro que se levanta a los costados
        hu = np.zeros(X.size); fu = .62 + .55 * rui(D * .55, 1.3 + 0 * D, 7, 3)
        for q, k in ((-.74, 11), (.76, 12)):
            r = s + va - q - .10 * rui(D * .75, k + 0 * D, k, 3) - .03 * rui(X * 5, D * 5, k + 3, 2); v = np.exp(-(r / .135) ** 2) * np.clip(fu + .25 * rui(D * .9, k * 3. + 0 * D, k + 5, 2), .12, 1.15); hu = np.maximum(hu, v); z -= .105 * v * ca; z += .040 * np.exp(-((np.abs(r) - .27) / .085) ** 2) * np.clip(fu, 0, 1) * ca
        if fino:
            te = rui(X * 7, D * 7, 21, 4, .6); z += (.0135 + .010 * ca) * te + .020 * np.maximum(0, rui(X * 3.1, D * 3.1, 22, 3) - .15) * (1 - ca)
            # pisadas: la mitad del camino está toda marcada
            pi = rui(X * 4.2, D * 2.6, 23, 2); z -= .026 * sua(pi, .30, .62) * ca * (1 - hu)
        return z.reshape(f), s.reshape(f), l.reshape(f), hu.reshape(f), ca.reshape(f)

    nu, nd = (520, 420) if chico else (1300, 980); U, V = np.meshgrid(np.linspace(-.44, .47, nu), np.linspace(0, 1, nd)); D = 7.2 * (36. / 7.2) ** V; X = U * D; Z, S, L, HU, CA = terreno(X, D); dice('terreno', Z.shape)
    zf = RBFInterpolator(np.c_[X[::14, ::14].ravel(), D[::14, ::14].ravel()], Z[::14, ::14].ravel(), neighbors=12)
    from scipy.interpolate import RegularGridInterpolator; ga = RegularGridInterpolator((np.log(D[:, 0]), U[0]), Z, bounds_error=False, fill_value=None); alto = lambda x, d: ga(np.c_[np.log(np.maximum(d, 7.2)), x / d]); de_ = lambda A: (lambda q: lambda x, d: q(np.c_[np.log(np.maximum(d, 7.2)), x / d]))(RegularGridInterpolator((np.log(D[:, 0]), U[0]), A, bounds_error=False, fill_value=None)); del zf

    # la nieve fina: en lo hondo, lejos del camino, y un resto en el canto de las huellas
    hon = gaussian_filter(Z, 22 if not chico else 9) - Z; ni = sua(hon / .040 + 1.15 * rui(X * .55, D * .55, 31, 4) + .70 * rui(X * 2.7, D * 2.7, 32, 3) + .55 * rui(X * 8, D * 8, 34, 3) - .92, .10, .95) * (1 - .93 * sua(CA, .25, .8)) * (1 - sua(L, 0, 1)); ni = np.maximum(ni, .55 * sua(rui(X * 2.6, D * 2.6, 33, 4) + hon / .05, 1.0, 1.7) * (1 - HU)); Z = Z + .012 * ni
    ag = sua(HU * (.75 + .6 * rui(X * .8, D * .8, 41, 3)), .52, .80) * (1 - ni)  # el agua que quedó en la huella
    mez = lambda a, b, k: a * (1 - k[..., None]) + np.asarray(b) * k[..., None]; v1 = rui(X * 2.2, D * 2.2, 51, 5, .6); v2 = rui(X * 11, D * 11, 52, 3); c = np.broadcast_to(np.array([.050, .041, .031]), (*X.shape, 3)).copy()
    c = mez(c, [.072, .062, .036], sua(v1, -.1, .6) * (1 - CA)); c = mez(c, [.088, .068, .050], CA * sua(v1 + .4, -.2, .7)); c = mez(c, [.026, .020, .016], sua(HU, .18, .60)); c *= (1 + .34 * v2)[..., None]; c = mez(c, [.40, .44, .50], ni * .90); ru = .93 - .50 * sua(HU, .25, .7) - .16 * CA * sua(v1, 0, .5); ru = ru * (1 - ag) + .07 * ag; ru = ru * (1 - ni) + .62 * ni

    # ---------------- la escena
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.use_persistent_data = True; sc.render.film_transparent = True
    def malla(nom, v, caras, mat, attr=None, liso=False, tri=None):
        me = bpy.data.meshes.new(nom); nc = len(caras); lt = caras.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co', np.float32(v).ravel()); ntri = 0 if tri is None else len(tri)
        idx = np.int32(caras).ravel() if ntri == 0 else np.r_[np.int32(caras).ravel(), np.int32(tri).ravel()]; me.loops.add(len(idx)); me.loops.foreach_set('vertex_index', idx); me.polygons.add(nc + ntri); ini = np.arange(nc) * lt; ini = ini if ntri == 0 else np.r_[ini, nc * lt + np.arange(ntri) * 3]; me.polygons.foreach_set('loop_start', np.int32(ini))
        for k, a in (attr or {}).items():
            if a.ndim == 2: q = me.attributes.new(k, 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', np.float32(np.c_[a, np.ones(len(a))]).ravel())
            else: q = me.attributes.new(k, 'FLOAT', 'POINT'); q.data.foreach_set('value', np.float32(a))
        me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.full(nc + ntri, liso)); ob = bpy.data.objects.new(nom, me); sc.collection.objects.link(ob); me.materials.append(mat); return ob
    def material(nom, arma):
        m = bpy.data.materials.new(nom); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); arma(nt, out); return m
    def _at(nt, n): q = nt.nodes.new('ShaderNodeAttribute'); q.attribute_name = n; return q
    def _pr(nt, out, spec=.35, bump=(), attr='col', rug='ru'):
        p = nt.nodes.new('ShaderNodeBsdfPrincipled'); nt.links.new(_at(nt, attr).outputs['Color'], p.inputs['Base Color']); p.inputs['Specular IOR Level'].default_value = spec; nt.links.new(p.outputs[0], out.inputs[0])
        if isinstance(rug, str): nt.links.new(_at(nt, rug).outputs['Fac'], p.inputs['Roughness'])
        else: p.inputs['Roughness'].default_value = rug
        ant = None
        for esc, dis, fu in bump:
            tc = nt.nodes.new('ShaderNodeNewGeometry'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = esc; no.inputs['Detail'].default_value = 5; no.inputs['Roughness'].default_value = .62; nt.links.new(tc.outputs['Position'], no.inputs['Vector']); b = nt.nodes.new('ShaderNodeBump'); b.inputs['Distance'].default_value = dis; b.inputs['Strength'].default_value = fu; nt.links.new(no.outputs[0], b.inputs['Height'])
            if ant: nt.links.new(ant.outputs[0], b.inputs['Normal'])
            ant = b
        if ant: nt.links.new(ant.outputs[0], p.inputs['Normal'])
        return p
    m_su = material('suelo', lambda nt, o: _pr(nt, o, .45, ((34, .020, .8), (130, .006, .7)))); m_pi = material('piedra', lambda nt, o: _pr(nt, o, .4, ((26, .03, .9), (90, .008, .8)), rug=.85))
    def _hi(nt, o):
        p = _pr(nt, o, .25, rug=.72); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = .38; nt.links.new(_at(nt, 'col').outputs['Color'], t.inputs[0]); nt.links.new(p.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs[0])
    m_hi = material('hierba', _hi); i = np.arange(nu * nd).reshape(nd, nu); malla('suelo', np.c_[X.ravel(), D.ravel(), Z.ravel()], np.c_[i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()], m_su, {'col': c.reshape(-1, 3), 'ru': ru.ravel()}, True)

    # la hierba seca, por matas: tupida a los costados y en el filo, pisada en el camino, nada en las huellas. Toda se inclina con el mismo viento
    f_ca, f_hu, f_l, f_ni = de_(CA), de_(HU), de_(L), de_(ni)
    def matas(n, d0, d1, alto_, hojas, gr, sem, en=None):
        r = np.random.default_rng(sem); d = np.sqrt(r.uniform(d0 ** 2, d1 ** 2, n)); x = r.uniform(-.42, .45, n) * d
        if en is not None: x, d = en.T; n = len(x)
        ca, hu, l, nv = f_ca(x, d), f_hu(x, d), f_l(x, d), f_ni(x, d); de0 = np.clip(.50 + .85 * rui(x * .8, d * .8, 61, 3), .06, 1); de0 *= (1 - .86 * ca) * (1 - np.clip(hu * 2, 0, 1)) * (1 - .5 * nv); de0 = np.where((l > -.8) & (l < .5), np.maximum(de0, .62), de0) * (l < 1.4)
        for p in pies: de0 *= 1 - .50 * np.exp(-((x - p[0]) ** 2 + (d - p[1]) ** 2) / .16)
        q = r.random(n) < (de0 if en is None else 2); x, d, ca = x[q], d[q], ca[q] * (en is None); n = len(x); nh = r.integers(hojas // 2, hojas + 1, n); t = np.repeat(np.arange(n), nh); m = len(t); vig = np.clip(.75 + .5 * rui(x * .5, d * .5, 62, 2), .35, 1.35) * (1 - .55 * ca); an = r.uniform(0, 6.283, m); ab = r.random(m) ** .7
        h = alto_ * vig[t] * r.uniform(.42, 1.15, m); bx = x[t] + np.cos(an) * .055 * ab * r.random(m); bd = d[t] + np.sin(an) * .055 * ab * r.random(m); bz = alto(bx, bd) - .012; vi = .34 + .22 * rui(x * .35, d * .35, 63, 2)[t]; lx = np.cos(an) * ab * .55 + vi + r.normal(0, .10, m); ly = np.sin(an) * ab * .55 + .10 + r.normal(0, .10, m); w = gr * r.uniform(.6, 1.25, m); g = an + r.uniform(-.8, .8, m); wx, wy = -np.sin(g), np.cos(g)
        pts = [];
        for u, a in ((0, 1.), (.38, .86), (.72, .55)): k = u ** 1.8; cx_ = bx + lx * h * k; cy_ = bd + ly * h * k; cz_ = bz + h * u * (1 - .22 * u * np.hypot(lx, ly)); pts += [np.c_[cx_ - wx * w * a / 2, cy_ - wy * w * a / 2, cz_], np.c_[cx_ + wx * w * a / 2, cy_ + wy * w * a / 2, cz_]]
        pts.append(np.c_[bx + lx * h, bd + ly * h, bz + h * (1 - .22 * np.hypot(lx, ly))]); v = np.stack(pts, 1); se = r.random(m); pal = np.array([[.21, .150, .080], [.155, .118, .068], [.105, .082, .055], [.245, .190, .115]])[r.integers(0, 4, m)] * r.uniform(.7, 1.2, m)[:, None]; es = (r.random(m) < .16)[:, None]; pal = np.where(es, [.40, .42, .44], pal); ca_ = np.array([.42, .42, .75, .75, 1.05, 1.05, 1.2])[None, :, None]; co = pal[:, None] * ca_; b = np.arange(m)[:, None] * 7
        return v.reshape(-1, 3), np.vstack([b + [0, 1, 3, 2], b + [2, 3, 5, 4]]), b + [4, 5, 6], co.reshape(-1, 3), m
    grupos = [(2400, 9.0, 12.4, .36, 34, .0085, 71), (15000, 12.0, 19, .30, 30, .0085, 72), (24000, 19, 32.6, .31, 22, .0125, 73), (950, 10.5, 32, .74, 4, .0105, 74)]  # (y unos tallos secos, altos, que rompen el parejo)
    if chico: grupos = [(a // 2, b, c_, d_, e, g * 1.6, h) for a, b, c_, d_, e, g, h in grupos]
    hie = []
    # (y a los pies de cada uno, matas que le tapan el ruedo de la túnica)
    r = np.random.default_rng(8); grupos.append((0, 1, 2, .30, 26 if not chico else 14, .0100 if not chico else .016, 75, np.vstack([np.c_[p[0] + r.normal(0, .27, 22), p[1] - r.uniform(.10, .52, 22)] for p in pies[:-1]])))
    for g in grupos: v, q, t, co, m = matas(*g); hie.append(malla(f'hierba{g[6]}', v, q, m_hi, {'col': co}, False, t)); dice('hierba', m)

    # las piedras: cascajo en el camino y alguna grande a los costados
    def bola(n=3):  # un cubo inflado
        l = np.linspace(-1, 1, 2 ** n + 1); A, B_ = np.meshgrid(l, l); o = np.ones_like(A); k = len(l); vs, fs = [], []
        for j, (a, b, c_) in enumerate(((o, A, B_), (-o, B_, A), (A, B_, o), (B_, A, -o), (B_, o, A), (A, -o, B_))): vs.append(np.c_[a.ravel(), b.ravel(), c_.ravel()]); i = np.arange(k * k).reshape(k, k) + j * k * k; fs.append(np.c_[i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()])
        v = np.vstack(vs); return v / np.linalg.norm(v, axis=1)[:, None], np.vstack(fs)
    def ru3(v, e, s): return rui(v[:, 0] * e + v[:, 2] * e * .71, v[:, 1] * e - v[:, 2] * e * .63, s, 3)
    vb, fb = bola(3); fo = [vb * (1 + .26 * ru3(vb, 1.2, 80 + j) + .08 * ru3(vb, 3.5, 90 + j))[:, None] for j in range(8)]; vs, fs, cs = [], [], []; r = np.random.default_rng(5); npi = 0
    def piedra(x, d, t, hunde=.35):
        nonlocal npi
        v = fo[r.integers(8)] * t * np.array([r.uniform(.8, 1.35), r.uniform(.7, 1.2), r.uniform(.34, .62)]); a = r.uniform(0, 6.28); v = np.c_[v[:, 0] * math.cos(a) - v[:, 1] * math.sin(a), v[:, 0] * math.sin(a) + v[:, 1] * math.cos(a), v[:, 2]]; z = float(alto(np.array([x]), np.array([d]))[0]); vs.append(v + [x, d, z + t * (.5 - hunde)]); fs.append(fb + npi * len(vb)); g = r.uniform(.075, .150); cs.append(np.broadcast_to(np.array([g * 1.03, g, g * .95]), v.shape) * (1 + .5 * np.clip(v[:, 2:] / t, -1, 1) * .4)); npi += 1
    d = np.sqrt(r.uniform(10 ** 2, 31.5 ** 2, 4200)); x = r.uniform(-.40, .43, 4200) * d; ca, hu, l = f_ca(x, d), f_hu(x, d), f_l(x, d); q = (r.random(4200) < .08 + .13 * ca * (1 - hu)) & (l < .5)
    for a, b in zip(x[q], d[q]): piedra(a, b, .014 + .055 * r.random() ** 3.2, .22)
    for a, b, t in ((-2.55, 13.1, .17), (-2.95, 13.5, .10), (1.35, 13.4, .13), (4.7, 13.2, .20), (5.2, 13.5, .12), (-1.75, 17.3, .16), (3.3, 17.8, .20), (3.65, 18.3, .11), (6.6, 20.2, .24), (-.55, 22.6, .15), (5.1, 24.0, .17), (8.9, 24.6, .26), (2.0, 27.2, .16), (8.6, 28.9, .17), (6.0, 15.6, .25), (-3.95, 15.2, .14), (7.4, 17.4, .18), (4.35, 30.6, .16), (10.4, 29.4, .24)): piedra(a, b, t, .42)
    malla('piedras', np.vstack(vs), np.vstack(fs), m_pi, {'col': np.vstack(cs)}, True); dice('piedras', npi)

    # las lápidas y las cruces, a su tamaño, hundidas y torcidas
    def gira(v, rx, ry, rz):
        for a, (i, j) in ((rx, (1, 2)), (ry, (0, 2)), (rz, (0, 1))): c_, s_ = math.cos(a), math.sin(a); p, q_ = v[:, i].copy(), v[:, j].copy(); v[:, i] = p * c_ - q_ * s_; v[:, j] = p * s_ + q_ * c_
        return v
    def caja(a, b, c_, n=(8, 3, 14)):  # una caja fina de caras, para poder gastarle los cantos
        vs, fs, m = [], [], 0
        for e in range(3):
            i, j = [k for k in range(3) if k != e]; A, B_ = np.meshgrid(np.linspace(-1, 1, n[i] + 1), np.linspace(-1, 1, n[j] + 1))
            for sg in (-1, 1): v = np.zeros((A.size, 3)); v[:, e] = sg; v[:, i] = A.ravel(); v[:, j] = B_.ravel(); k = np.arange(A.size).reshape(A.shape) + m; vs.append(v); fs.append(np.c_[k[:-1, :-1].ravel(), k[:-1, 1:].ravel(), k[1:, 1:].ravel(), k[1:, :-1].ravel()]); m += A.size
        v = np.vstack(vs); return v * [a / 2, b / 2, c_ / 2] + [0, 0, c_ / 2], np.vstack(fs)
    def lapida(x, d, an, al, gr, giro, cae, lad, punta=.5, s=0):
        v, f_ = caja(an, gr, al, (22, 6, 34)); u = v[:, 0] / (an / 2); to = np.sqrt(np.clip(1 - np.abs(u) ** (2 if punta > .4 else 1.3), 0, 1)); cu = al * (1 - .30 * punta) + al * .30 * punta * to; v[:, 2] *= cu / al; v += .012 * ru3(v, 5, 100 + s)[:, None] * np.sign(v + 1e-6) + .006 * ru3(v, 17, 110 + s)[:, None]; ro = np.maximum(0, ru3(v, 3.2, 120 + s) - .55); v[:, 1] *= 1 - .5 * ro; v = gira(v, cae, lad, giro); z = float(alto(np.array([x]), np.array([d]))[0]); g = .062 * (1 + .55 * ru3(v, 6, 130 + s)) * (1 - .35 * np.clip(1 - v[:, 2] / .25, 0, 1)); malla(f'lapida{s}', v + [x, d, z - .10], f_, m_pi, {'col': np.c_[g * 1.04, g, g * .92]}, True)
    def cruz(x, d, al, an, gr, giro, cae, lad, s=0):
        z = float(alto(np.array([x]), np.array([d]))[0]); a, f1 = caja(gr, gr * .7, al, (4, 3, 30)); b, f2 = caja(an, gr * .62, gr * .95, (24, 3, 4)); b = gira(b, 0, .07, 0) + [0, -gr * .55, al * .66]; v = np.vstack([a, b]); v += .010 * ru3(v, 6, 140 + s)[:, None] * np.array([1, 1, .6]); v = gira(v, cae, lad, giro); g = .060 * (1 + .5 * ru3(v * [1, 1, .15], 22, 150 + s)); malla(f'cruz{s}', v + [x, d, z - .12], np.vstack([f1, f2 + len(a)]), m_pi, {'col': np.c_[g * 1.2, g, g * .8]}, True)
    lapida(-3.66, 14.7, .50, .82, .13, .55, -.12, .16, .5, 1); lapida(4.75, 15.6, .56, .86, .14, -.35, .08, -.13, .5, 2); cruz(5.95, 18.6, 1.22, .66, .095, -.25, -.05, .15, 3); lapida(8.2, 23.4, .52, .78, .13, -.2, .05, .10, .3, 4); cruz(-1.18, 23.75, 1.14, .62, .09, .30, .04, -.13, 5); lapida(9.3, 26.0, .50, .80, .13, .15, -.06, -.12, .5, 6); lapida(3.02, 9.7, .62, .84, .15, -.42, -.08, .10, .5, 7); lapida(5.05, 30.3, .44, .62, .12, .2, 0, .09, .5, 8)
    dice('lápidas')

    # los cuerpos: no se ven, solo echan sombra (una túnica con su capucha)
    def cuerpo(p, al=1.72):
        pr = np.array([(.02, .36), (.45, .32), (.95, .26), (1.32, .23), (1.44, .19), (1.50, .10), (1.56, .125), (1.66, .125), (1.72, .02)]); a = np.linspace(0, 2 * np.pi, 21)[:-1]; v = np.vstack([np.c_[r_ * np.cos(a) * 1.05, r_ * np.sin(a) * .72, np.full(20, z_ * al / 1.72)] for z_, r_ in pr]) + np.array(p); k = np.arange(len(pr) * 20).reshape(len(pr), 20); o = malla('cuerpo', v, np.c_[k[:-1].ravel(), np.roll(k[:-1], -1, 1).ravel(), np.roll(k[1:], -1, 1).ravel(), k[1:].ravel()], m_pi, {'col': np.full((len(v), 3), .02)}, True); o.visible_camera = False
    for p in pies: cuerpo(p)
    # el rey, esculpido (el del óleo era una mancha plana, y en la película la cámara termina encima de él): hábito con sus pliegues, esclavina, las mangas y la capucha vacía. El contorno es el del óleo
    def pliegue(a, z, n, s, giro=.5): p = np.random.default_rng(s).uniform(0, 6.28, 4); w = a * n + p[0] + giro * z + .9 * np.sin(a * 2 + p[1]) + .5 * np.sin(a * 3 + p[2]); return (.5 + .5 * np.cos(w)) ** 1.7 - .35
    def torno(pr, plie, na=260, nz=120, dx=0., dy=0., aplana=.74, ruedo=None):
        pr = np.array(pr); zz = np.linspace(pr[0, 0], pr[-1, 0], nz); a = np.linspace(0, 2 * np.pi, na, endpoint=False); A_, Z_ = np.meshgrid(a, zz); R_ = PchipInterpolator(pr[:, 0], pr[:, 1])(Z_); R_ = R_ + plie(A_, Z_); k = np.arange(na * nz).reshape(nz, na); Z_ = Z_ if ruedo is None else Z_ + ruedo(A_) * np.clip(1 - (Z_ - pr[0, 0]) / .30, 0, 1); v = np.c_[(R_ * np.cos(A_)).ravel() + dx, (R_ * aplana * np.sin(A_)).ravel() + dy, Z_.ravel()]
        f_ = np.c_[k[:-1].ravel(), np.roll(k[:-1], -1, 1).ravel(), np.roll(k[1:], -1, 1).ravel(), k[1:].ravel()]; n0 = len(v); v = np.vstack([v, v[k[0]].mean(0), v[k[-1]].mean(0)]); t = np.r_[np.c_[np.roll(k[0], -1), k[0], np.full(na, n0)], np.c_[k[-1], np.roll(k[-1], -1), np.full(na, n0 + 1)]]; return v, f_, t
    def tubo(P_, R_, n=28, m=40, aro=.05, lar=.10):  # una manga: por estos puntos, con este grueso
        P_ = np.array(P_, float); t = np.linspace(0, 1, len(P_)); u = np.linspace(0, 1, m); C_ = np.c_[[PchipInterpolator(t, P_[:, i])(u) for i in range(3)]].T; r_ = PchipInterpolator(t, R_)(u); T_ = np.gradient(C_, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None]; b = np.cross(T_, [0, 1, .01]); b /= np.linalg.norm(b, axis=1)[:, None]; q = np.cross(T_, b); a = np.linspace(0, 2 * np.pi, n, endpoint=False)
        pl = 1 + lar * np.cos(a[None] * 5 + 7 * u[:, None]) * u[:, None] + aro * np.sin(u[:, None] * 38 + 2 * np.cos(a[None])); v = (C_[:, None] + (r_[:, None] * pl)[..., None] * (np.cos(a)[None, :, None] * b[:, None] + np.sin(a)[None, :, None] * q[:, None])).reshape(-1, 3); k = np.arange(m * n).reshape(m, n); n0 = len(v)
        return np.vstack([v, C_[:1], C_[-1:]]), np.c_[k[:-1].ravel(), np.roll(k[:-1], -1, 1).ravel(), np.roll(k[1:], -1, 1).ravel(), k[1:].ravel()], np.r_[np.c_[np.roll(k[0], -1), k[0], np.full(n, n0)], np.c_[k[-1], np.roll(k[-1], -1), np.full(n, n0 + 1)]]
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False); f0 = np.linspace(-.5, .5, 48) * np.pi; A_, B_ = np.meshgrid(a, f0); q = np.c_[(np.cos(B_) * np.cos(A_)).ravel(), (np.cos(B_) * np.sin(A_)).ravel(), np.sin(B_).ravel()]; k = np.arange(len(q)).reshape(A_.shape); fc = np.c_[k[:-1].ravel(), np.roll(k[:-1], -1, 1).ravel(), np.roll(k[1:], -1, 1).ravel(), k[1:].ravel()]; pu = np.clip(q[:, 2], 0, 1) ** 2.4
    capu = q * [.124, .150, .150] * (1 + .03 * np.cos(A_.ravel() * 6 + 3 * q[:, 2]))[:, None] + [0, 0, 1.605]; capu[:, 2] += .052 * pu; capu[:, 1] += .040 * pu; capu[:, 0] *= 1 - .30 * pu
    # (el borde de la capucha: un rodete alrededor de la nada)
    u = np.linspace(0, 2 * np.pi, 60, endpoint=False); bo = np.c_[.088 * np.cos(u) * (1 - .22 * np.clip(np.sin(u), 0, 1) ** 2), -.126 + .026 * np.sin(u), 1.598 + .118 * np.sin(u) + .022 * np.clip(np.sin(u), 0, 1) ** 3]; w = np.linspace(0, 2 * np.pi, 12, endpoint=False); Tn = np.roll(bo, -1, 0) - np.roll(bo, 1, 0); Tn /= np.linalg.norm(Tn, axis=1)[:, None]; e1 = np.cross(Tn, [0, 1, 0]); e1 /= np.linalg.norm(e1, axis=1)[:, None]; e2 = np.cross(Tn, e1); rodete = (bo[:, None] + (.013 + .004 * np.cos(3 * u + 1))[:, None, None] * (np.cos(w)[None, :, None] * e1[:, None] + np.sin(w)[None, :, None] * e2[:, None])).reshape(-1, 3); k = np.arange(60 * 12).reshape(60, 12); rfa = np.c_[k.ravel(), np.roll(k, -1, 1).ravel(), np.roll(np.roll(k, -1, 1), -1, 0).ravel(), np.roll(k, -1, 0).ravel()]; vacio = q * [.080, .048, .118] * np.c_[1 - .22 * np.clip(q[:, 2], 0, 1) ** 2, np.ones(len(q)), np.ones(len(q))] + [0, -.112, 1.603]
    def el_rey(f=0.):
        """El rey en un instante de su paso (`f` de 0 a 1: dos pasos). Viene hacia acá: las rodillas empujan el hábito por turno, el peso le pasa de un pie al otro y el ruedo le llega tarde."""
        w = 2 * math.pi * f; c1, s1 = math.cos(w), math.sin(w); la = lambda z: .020 * s1 - .030 * np.clip(1 - z / 1.0, 0, 1) * math.sin(w - .9)
        hab = torno([(-.03, .366), (.10, .356), (.45, .320), (.85, .285), (1.15, .262), (1.34, .235), (1.46, .15), (1.53, .10)], lambda a, z: np.clip((1.22 - z) / 1.2, 0, 1) ** .8 * (.034 * pliegue(a + .07 * s1 * np.clip(1 - z, 0, 1), z, 8, 3) + .020 * pliegue(a - .10 * s1 * np.clip(1 - z, 0, 1), z, 15, 4, 1.2)) + .006 * np.sin(z * 23 + 3 * np.cos(a)))
        esc = torno([(1.115, .372), (1.16, .368), (1.28, .318), (1.39, .245), (1.47, .160), (1.54, .118)], lambda a, z: np.clip((1.46 - z) / .34, 0, 1) * (.026 * pliegue(a, z, 7, 5) + .014 * pliegue(a, z, 13, 6)), dx=-.012, nz=60, aplana=.80, ruedo=lambda a: -.050 * np.cos(2 * a) + .035 * np.sin(a) + .016 * np.sin(5 * a + 1) + .012 * np.sin(9 * a) + .010 * s1 * np.cos(a))
        pierna = lambda x, c_, s_: tubo([(x * .85, -.01, .95), (x, -.09 - .085 * c_, .62 + .015 * s_), (x * 1.04, -.10 - .125 * c_, .30), (x * 1.08, -.09 - .150 * c_, -.05)], [.150, .148, .165, .190], n=64, m=60, aro=.010, lar=.085)
        m_i = tubo([(-.15, 0, 1.33), (-.345, -.01, 1.16), (-.405, -.05 - .015 * c1, 1.035), (-.30, -.20, 1.00), (-.13, -.285, .995)], [.08, .085, .088, .092, .115]); c_i = tubo([(-.16, -.27, 1.0), (-.20 + .012 * s1, -.27, .93), (-.235 + .024 * math.sin(w - .8), -.265, .86)], [.10, .085, .05]); m_d = tubo([(.15, 0, 1.33), (.295, -.01, 1.14), (.335, -.03 - .035 * c1, .95), (.335 + .010 * s1, -.06 - .075 * c1, .72)], [.08, .078, .076, .098])
        arr = lambda v: v + np.c_[.020 * s1 + .012 * s1 * np.clip(v[:, 2] - 1.3, 0, 1), np.zeros(len(v)), np.full(len(v), -.016 * math.cos(2 * w))]; gz = -.05 * c1  # (los hombros giran al revés que las piernas)
        vs, fs, ts, m0 = [], [], [], 0
        for v, f_, t, alto_ in ((*hab, 0), (*pierna(-.10, c1, s1), 0), (*pierna(.10, -c1, -s1), 0), (*esc, 1), (*m_i, 1), (*c_i, 1), (*m_d, 1), (capu, fc, None, 1), (rodete, rfa, None, 1)):
            v = v.copy()
            if alto_: v[:, 0], v[:, 1] = v[:, 0] * math.cos(gz) - v[:, 1] * math.sin(gz), v[:, 0] * math.sin(gz) + v[:, 1] * math.cos(gz); v = arr(v)
            else: v[:, 0] += la(v[:, 2]); v[:, 2] += -.016 * math.cos(2 * w) * np.clip(v[:, 2] / 1.0, 0, 1)
            vs.append(v); fs.append(f_ + m0)
            if t is not None: ts.append(t + m0)
            m0 += len(v)
        n_ = vacio.copy(); n_[:, 0], n_[:, 1] = n_[:, 0] * math.cos(gz) - n_[:, 1] * math.sin(gz), n_[:, 0] * math.sin(gz) + n_[:, 1] * math.cos(gz); return np.vstack(vs), np.vstack(fs), np.vstack(ts), arr(n_)
    def _pa(nt, o): p = nt.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = (.060, .054, .054, 1); p.inputs['Roughness'].default_value = .88; p.inputs['Specular IOR Level'].default_value = .22; nt.links.new(p.outputs[0], o.inputs[0]); tc = nt.nodes.new('ShaderNodeNewGeometry'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 55; no.inputs['Detail'].default_value = 4; b = nt.nodes.new('ShaderNodeBump'); b.inputs['Distance'].default_value = .012; b.inputs['Strength'].default_value = .5; nt.links.new(tc.outputs['Position'], no.inputs['Vector']); nt.links.new(no.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
    def _ne(nt, o): e = nt.nodes.new('ShaderNodeBsdfDiffuse'); e.inputs[0].default_value = (.002, .002, .003, 1); nt.links.new(e.outputs[0], o.inputs[0])
    pr_ = np.array(rey) + [-.075, 0, 0]; v, f_, t, n_ = el_rey(); elr = malla('rey', v + pr_, f_, material('paño', _pa), {}, True, t); mo = elr.modifiers.new('une', 'REMESH'); mo.mode = 'VOXEL'; mo.voxel_size = .011; mo.use_smooth_shade = True; mo = elr.modifiers.new('suave', 'SMOOTH'); mo.factor = .5; mo.iterations = 3; hue = malla('nada', n_ + pr_, fc, material('nada', _ne), {}, True); hue.hide_render = elr.hide_render = True
    fuegos = []
    for i_, (px, py, d_, lx, ly) in enumerate(IZQ + DER):
        l_ = bpy.data.lights.new('fuego', 'POINT'); l_.energy = 170 * (1.10, .85, 1.15, .95, 1.25, 1.15, .95, 1.10, .90, 1.10)[i_]; l_.color = (1., .40, .115); l_.shadow_soft_size = .07
        # (en la niebla la luz del fuego no llega lejos: se apaga con el camino que recorre, y así cada antorcha tiene su charco)
        l_.use_nodes = True; nt = l_.node_tree; em = nt.nodes.get('Emission') or nt.nodes.new('ShaderNodeEmission'); lp = nt.nodes.new('ShaderNodeLightPath'); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = -1 / 2.6; ex = nt.nodes.new('ShaderNodeMath'); ex.operation = 'EXPONENT'; nt.links.new(lp.outputs['Ray Length'], mu.inputs[0]); nt.links.new(mu.outputs[0], ex.inputs[0]); nt.links.new(ex.outputs[0], em.inputs['Strength'])
        ol = next((n for n in nt.nodes if n.type == 'OUTPUT_LIGHT'), None) or nt.nodes.new('ShaderNodeOutputLight'); nt.links.new(em.outputs[0], ol.inputs[0]); o = bpy.data.objects.new('fuego', l_); q = mundo(lx, ly, d_ - .10); o.location = q; sc.collection.objects.link(o); fuegos.append(o)
    so = bpy.data.lights.new('noche', 'SUN'); so.energy = .55; so.angle = math.radians(50); so.color = (.62, .78, 1.); luna = bpy.data.objects.new('noche', so); luna.rotation_euler = (math.radians(-58), math.radians(-34), 0); sc.collection.objects.link(luna)
    # (la niebla de arriba está encendida: es una luz grande y blanda detrás de la cresta. Le echa la sombra al rey para este lado y le saca brillo al barro)
    br = bpy.data.lights.new('bruma', 'AREA'); br.shape = 'ELLIPSE'; br.size = 2.6; br.size_y = 1.5; br.energy = 1000; br.color = (1., .47, .17); bruma = bpy.data.objects.new('bruma', br); bruma.location = (7.0, 33.0, 7.0); sc.collection.objects.link(bruma)
    from mathutils import Vector; bruma.rotation_euler = (Vector((1.2, 18.5, .4)) - bruma.location).to_track_quat('-Z', 'Y').to_euler(); bruma.visible_camera = False
    w = bpy.data.worlds.new('aire'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.66, .78, 1., 1)

    # la cámara de la pintura
    alt = round(ancho * AL / AN / 2) * 2; ca_ = bpy.data.cameras.new('ojo'); ca_.sensor_width = 36; ca_.lens = F / AN * 36; ca_.shift_y = (Y0 - AL / 2) / AN; ca_.clip_end = 200; o = bpy.data.objects.new('ojo', ca_); o.location = (0, 0, OJO); o.rotation_euler = (math.pi / 2, 0, 0); sc.collection.objects.link(o); sc.camera = o; sc.render.resolution_x = ancho; sc.render.resolution_y = alt; sc.render.resolution_percentage = 100
    from bpy_extras.object_utils import world_to_camera_view as wc; bpy.context.view_layer.update()
    for p, q in zip([*IZQ, *DER, REY], pies): v = wc(sc, o, Vector(q)); assert abs(v.x * AN - p[0]) < 1 and abs((1 - v.y) * AL - p[1]) < 1.5, (p, v.x * AN, (1 - v.y) * AL)
    dice('alto del suelo en los pies', np.round(alto(pies[:, 0], pies[:, 1]) - pies[:, 2], 3))
    cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.use_adaptive_sampling = True; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 4; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.color_depth = '32'
    vl = bpy.context.view_layer; solo = os.environ.get('PASES', 'fuego,bruma,aire,hondo' if chico else 'fuego,bruma,aire,rey,solo,hondo').split(',')  # (PASES=bruma: solo esa luz)
    def pinta(nom, mu, umbral):
        if nom.split('_')[1 if chico else 0] not in solo: return
        cy.samples = mu; cy.adaptive_threshold = umbral; sc.render.filepath = f'{TMP}/{nom}.exr'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f'{TMP}/{nom}.exr'); a, b = im.size; q = np.empty(a * b * 4, np.float32); im.pixels.foreach_get(q); q = q.reshape(b, a, 4)[::-1]; np.save(f'{TMP}/{nom}.npy', np.where(q[..., 3] > .5, q[..., 0], 999.).astype(np.float32) if 'hondo' in nom else q); bpy.data.images.remove(im); os.remove(f'{TMP}/{nom}.exr'); dice(nom, a, b)
    pre = 'p_' if chico else ''
    bg.inputs[1].default_value = 0; luna.hide_render = True; bruma.hide_render = True; pinta(pre + 'fuego', 24 if chico else 72, .05 if chico else .03)
    for f_ in fuegos: f_.hide_render = True
    bruma.hide_render = False; pinta(pre + 'bruma', 16 if chico else 56, .05 if chico else .03); bruma.hide_render = True; bg.inputs[1].default_value = .10; luna.hide_render = False
    pinta(pre + 'aire', 16 if chico else 24, .06 if chico else .04)
    # el rey solo, ocho instantes de sus dos pasos, con todas las luces en su medida (lo demás está, y lo tapa, pero no se ve)
    yo = bpy.data.objects['cuerpo.010']; caja = lambda x0, x1, y0, y1: [setattr(sc.render, n, v) for n, v in (('use_border', True), ('use_crop_to_border', False), ('border_min_x', x0 / AN), ('border_max_x', x1 / AN), ('border_min_y', 1 - y1 / AL), ('border_max_y', 1 - y0 / AL))]
    if 'rey' in solo:
        for o_ in sc.objects:
            if o_.type == 'MESH' and o_ not in (elr, hue) and o_.visible_camera: o_.is_holdout = True
        elr.hide_render = hue.hide_render = False; yo.hide_render = True; caja(764, 868, 254, 446); ene = [f_.data.energy for f_ in fuegos]; eb, el = br.energy, so.energy
        for f_, e in zip(fuegos, ene): f_.hide_render = False; f_.data.energy = e * 2.3
        bruma.hide_render = luna.hide_render = False; br.energy = eb * 7; so.energy = el * .8; bg.inputs[1].default_value = .08; pas = 1 if chico else 8
        for i in range(pas):
            v, f_, t, n_ = el_rey(i / pas); elr.data.vertices.foreach_set('co', np.float32(v + pr_).ravel()); elr.data.update(); hue.data.vertices.foreach_set('co', np.float32(n_ + pr_).ravel()); hue.data.update(); pinta(f'{pre}rey_{i}', 200, .008)
        for f_, e in zip(fuegos, ene): f_.data.energy = e
        br.energy, so.energy = eb, el; elr.hide_render = hue.hide_render = True; yo.hide_render = False; sc.render.use_border = False
        for o_ in sc.objects:
            if o_.type == 'MESH': o_.is_holdout = False
    # y el pedazo de camino donde está parado, sin él (él camina, y su sombra va con él)
    if 'solo' in solo:
        yo.hide_render = True; caja(560, 960, 392, 640); bg.inputs[1].default_value = 0; luna.hide_render = bruma.hide_render = True
        for f_ in fuegos: f_.hide_render = False
        pinta(pre + 'solo_fuego', 24 if chico else 72, .03)
        for f_ in fuegos: f_.hide_render = True
        bruma.hide_render = False; pinta(pre + 'solo_bruma', 16 if chico else 56, .03); bruma.hide_render = True; bg.inputs[1].default_value = .10; luna.hide_render = False; pinta(pre + 'solo_aire', 24, .04); yo.hide_render = False; sc.render.use_border = False
    # lo lejos que está cada punto: con la hierba (al doble, para que tape los pies con el canto suave) y sin ella
    def _ho(nt, out): c_ = nt.nodes.new('ShaderNodeCameraData'); e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(c_.outputs['View Z Depth'], e.inputs[0]); nt.links.new(e.outputs[0], out.inputs[0])
    vl.material_override = material('hondo', _ho); cy.use_denoising = False; cy.use_adaptive_sampling = False; cy.pixel_filter_type = 'BOX'; cy.filter_width = .01; cy.max_bounces = 0
    for h in hie: h.hide_render = True
    pinta(pre + 'hondo_suelo', 1, 0)
    for h in hie: h.hide_render = False
    sc.render.resolution_percentage = 200; pinta(pre + 'hondo_todo', 1, 0); dice('listo')


# ------------------------------------------------------------------ paso 2: la gente de la pintura, parada en la loma
# el contorno de cada uno (en puntos de la pintura; de donde el óleo se deshace en la niebla sigue su mismo canto hasta el suelo) y, aparte, lo que sostiene
GENTE = {
    'i1': (14.0, [(36, 545), (34, 570), (45, 581), (70, 589), (72, 600), (74, 625), (92, 625), (90, 590), (114, 587), (116, 570), (115, 500), (112, 462), (122, 448), (128, 424), (130, 404), (128, 386), (136, 371), (117, 371), (125, 386), (122, 404), (112, 432), (103, 418), (100, 402), (105, 384), (103, 370), (92, 364), (82, 370), (74, 392), (66, 412), (56, 440), (46, 500)], [(121.5, 440), (127.5, 440), (126, 612), (122.5, 612)]),
    'i2': (16.7, [(298, 285), (290, 291), (286, 303), (285, 313), (278, 329), (272, 357), (267, 387), (262, 420), (257, 448), (264, 453), (286, 459), (286, 470), (289, 485), (281, 494), (280, 506), (320, 506), (318, 494), (305, 487), (303, 478), (309, 459), (321, 458), (321, 420), (319, 380), (318, 357), (325, 346), (329, 337), (332.5, 331), (332, 324), (327, 321), (324, 328), (320, 335), (313, 335), (308, 323), (311, 313), (312, 300), (308, 289)], [(323, 290), (339, 290), (335, 300), (332.6, 322), (325.6, 347), (323, 457), (320.4, 457), (322.6, 347), (328, 322), (328, 300)]),
    'i3': (20.9, [(497, 222), (490, 229), (487, 246), (481, 260), (475, 284), (471, 317), (467, 347), (475, 354), (485, 360), (484, 394), (514, 394), (513, 384), (507, 376), (509, 357), (518, 354), (517, 313), (515.5, 279), (521, 267), (525.4, 257), (524.4, 247), (518, 246), (516, 256), (513, 262), (509, 255), (507, 240), (504, 226)], [(515, 226), (529, 226), (526, 234), (524.6, 247), (519.6, 280), (518.6, 350), (516.4, 350), (517.4, 280), (519.4, 247), (519, 234)]),
    'i4': (26.8, [(688, 180), (691, 170), (697, 162), (703, 164), (705, 175), (707, 188), (713, 195), (717, 190), (722, 190), (722, 195), (718, 204), (714, 209), (716, 225), (718, 250), (719, 292), (674, 292), (674, 270), (676, 250), (679, 225), (682, 205), (686, 190)], [(717.6, 168), (721, 168), (719.5, 292), (717.4, 292)]),
    'i5': (29.7, [(930, 147), (930, 130), (933, 121), (938, 118), (943, 122), (947, 138), (951, 147), (956, 160), (960, 178), (964, 197), (969, 220), (972, 236), (920, 236), (921, 210), (923, 185), (926, 165), (922, 163), (916, 156), (915, 148), (919, 149), (924, 153)], [(914.2, 126), (917.4, 126), (919.4, 236), (917.4, 236)]),
    'd1': (13.7, [(1073, 400), (1072, 380), (1075, 367), (1082, 361), (1090, 360), (1097, 365), (1101, 380), (1106, 395), (1112, 406), (1115, 418), (1118, 440), (1122, 460), (1126, 485), (1131, 520), (1135, 550), (1139, 580), (1139, 587), (1131, 589), (1131, 597), (1111, 600), (1111, 620), (1091, 620), (1092, 603), (1080, 605), (1065, 605), (1061, 594), (1060.5, 560), (1061.5, 500), (1062.5, 470), (1065, 443), (1060, 440), (1054, 432), (1048, 424), (1044, 418), (1043, 405), (1043, 398), (1049, 398), (1051, 408), (1056, 414), (1064, 419), (1070, 411)], [(1041, 372), (1048.6, 372), (1048.6, 400), (1057, 428), (1056.4, 500), (1054.6, 603), (1050.6, 603), (1052.4, 500), (1052, 428), (1044, 400)]),
    'd2': (21.6, [(1121, 335), (1121, 310), (1126, 301), (1133, 298), (1141, 301), (1146, 311), (1150, 325), (1156, 338), (1160, 350), (1164, 370), (1168, 395), (1172, 420), (1177, 446), (1178, 460), (1113, 460), (1114, 430), (1115, 400), (1117, 380), (1114, 373), (1108, 370), (1102, 362), (1098, 350), (1094, 342), (1095, 336), (1101, 337), (1104, 345), (1110, 352), (1115, 353), (1120, 345)], [(1093.5, 299), (1100.5, 299), (1100, 340), (1095, 340)]),
    'd3': (25.4, [(1169, 258), (1169, 241), (1173, 233), (1180, 230), (1187, 233), (1190, 245), (1193, 258), (1199, 270), (1203, 285), (1208, 310), (1213, 335), (1219, 360), (1220, 370), (1158, 370), (1159, 340), (1161, 310), (1163, 297), (1156, 293), (1151, 285), (1147, 275), (1149, 269), (1155, 275), (1161, 278), (1165, 269)], [(1146, 243), (1151.4, 243), (1150.4, 274), (1147, 274)]),
    'd4': (27.9, [(1215, 192), (1217, 173), (1222, 166), (1228, 164), (1233, 168), (1236, 180), (1239, 193), (1242, 202), (1245, 220), (1249, 245), (1252, 266), (1254, 290), (1204, 290), (1206, 260), (1208, 235), (1210, 212), (1206, 207), (1205, 198), (1208, 196), (1211, 199)], [(1204.6, 177), (1208.4, 177), (1207.6, 200), (1205, 200)]),
    'd5': (30.5, [(1261, 142), (1262, 127), (1265, 119), (1270, 117), (1275, 121), (1279, 135), (1283, 148), (1287, 158), (1290, 175), (1293, 195), (1295, 215), (1296, 233), (1251, 233), (1253, 205), (1255, 180), (1256, 163), (1252, 158), (1249, 147), (1251, 145), (1254, 152), (1258, 154)], [(1249.6, 120), (1252.6, 120), (1252, 148), (1249.4, 148)]),
    'rey': (21.0, [(809, 291), (810, 280), (815, 272), (820, 267), (826, 272), (831, 283), (831, 293), (837, 298), (842, 305), (847, 316), (850, 324), (847, 327), (848, 340), (851, 355), (853, 365), (848, 368), (846, 366), (846, 380), (848, 400), (851, 414), (852, 431), (845, 435), (836, 433), (826, 433.5), (817, 431), (808, 431.5), (800, 428.5), (792, 428.5), (787, 425), (787, 418), (788, 405), (791, 385), (794, 365), (795, 350), (790, 351), (784, 348), (780, 341), (783, 333), (782, 327), (787, 320), (794, 311), (801, 301), (806, 294)], None)}

# cuánto de cada cosa
K = dict(fuego=4.9, bruma=1.15, aire=.80, sat=.95, negro=.085, pincel=.55, niebla=20., hondo=.82, pozo=.90)
CAMINO = np.array([[5, 8, 11, 13.9, 16.7, 21, 25.4, 26.8, 27.9, 29.7, 31.5, 34, 40], [-3.1, -2.5, -1.7, -.75, .19, 1.57, 3.13, 3.74, 4.55, 6.3, 8.2, 11, 18]])  # el medio del camino: a cuántos metros, y cuánto a la derecha
SUE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public_prueba/mov/extra/portada/pelis')
def guarda(n, v):  # una figura suelta, con su alfa (pedirFigura en ui/cuadro_vivo.ts)
    from PIL import Image
    Image.fromarray((np.clip(v[..., [2, 1, 0, 3]], 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{SUE}/{n}.webp', quality=92, method=6, exact=True); print(n, v.shape[1], v.shape[0], os.path.getsize(f'{SUE}/{n}.webp') // 1024, 'KB')
def pincel(v, r):  # Kuwahara de ocho lados: cada punto toma el color del costado más parejo que tiene (se va el grano fino y queda el canto de la pincelada)
    import cv2
    h, w = v.shape[:2]; m = cv2.GaussianBlur(v, (0, 0), r / 1.5); q = np.dstack([m, (cv2.GaussianBlur(v * v, (0, 0), r / 1.5) - m * m).sum(2)]).astype(np.float32); su = np.zeros_like(v); pe = np.zeros((h, w, 1), np.float32)
    for i in range(8): a = i * math.pi / 4 + .3; t = cv2.warpAffine(q, np.float32([[1, 0, r * math.cos(a)], [0, 1, r * math.sin(a)]]), (w, h), borderMode=cv2.BORDER_REFLECT_101); g = 1 / (np.maximum(t[..., 3:], 0) + 4e-5) ** 4; g /= 1e16; su += t[..., :3] * g; pe += g
    return su / np.maximum(pe, 1e-20)

def montar(prueba=False):
    """`prueba`: con la luz de la prueba rápida (suelo 688)."""
    import cv2
    W, H = 2048, round(2048 * AL / AN / 2) * 2; k = W / AN; bl = lambda v, q: cv2.GaussianBlur(v, (0, 0), q); o = cv2.imread(ORI).astype(np.float32) / 255; O = cv2.resize(o, (W, H), interpolation=cv2.INTER_LANCZOS4).clip(0, 1); az = np.random.default_rng(12); Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X = (X + .5) / k; Y = (Y + .5) / k
    lee = lambda n: np.load(f'{TMP}/{"p_" if prueba else ""}{n}.npy'); gde = lambda v: v if v.shape[1] == W else cv2.resize(v, (W, H), interpolation=cv2.INTER_CUBIC)
    def pol(P, b=.35):  # un contorno a cuchillo, con el canto suave
        m = np.zeros((H * 2, W * 2), np.uint8); cv2.fillPoly(m, [np.int32(np.round(np.float32(P) * k * 2 * 16))], 255, cv2.LINE_AA, 4); return bl(cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, b * k)
    lum = lambda v: v @ np.float32([.114, .587, .299])
    # la niebla sola: la pintura sin nadie, sin llamas y sin el montículo de antes, rellenada con lo de alrededor
    qui = np.zeros((AL, AN), np.uint8); en = lambda P: cv2.fillPoly(qui, [np.int32(P)], 1)
    for d, P, q in GENTE.values(): en(P); q and en(q)
    for px, py, d, lx, ly in IZQ + DER: e = 14 / d; cv2.ellipse(qui, (lx, int(ly - 6 * e)), (int(21 * e), int(58 * e)), 0, 0, 360, 1, -1); cv2.line(qui, (lx, ly), (int(lx + (px - lx) * .1), py), 1, 9)
    en([(470, 215), (520, 215), (530, 400), (460, 400)]); en([(262, 280), (340, 280), (330, 510), (250, 510)]); en([(-5, 60), (84, 60), (84, 330), (30, 640), (-5, 640)]); en([(340, 350), (450, 350), (450, 500), (340, 500)])
    viejo = [(200, 470), (440, 430), (520, 380), (640, 348), (780, 350), (900, 350), (960, 366), (1010, 460), (1050, 470), (1180, 500), (1376, 480), (1376, 640), (0, 640), (0, 600), (120, 520)]; en(viejo); qui = cv2.dilate(qui, np.ones((13, 13), np.uint8))
    c = 4; w = cv2.resize(1 - qui.astype(np.float32), (AN // c, AL // c), interpolation=cv2.INTER_AREA); w = (w > .99).astype(np.float32); a = cv2.resize(o, (AN // c, AL // c), interpolation=cv2.INTER_AREA); nie = np.zeros_like(a); pe = np.zeros_like(w)
    for q in (3., 7., 15., 32., 70.): m = bl(w, q); v = bl(a * w[..., None], q) / np.maximum(m, 1e-5)[..., None]; t = np.clip(m * 2.2 - .15, 0, 1) * (1 - pe); nie += v * t[..., None]; pe += t
    nie /= np.maximum(pe, 1e-4)[..., None]; nie = cv2.resize(bl(nie, 3), (W, H), interpolation=cv2.INTER_CUBIC)
    # (los bultos que el óleo dejó en la niebla de la izquierda, justo sobre el filo, se van: al moverse la cámara se ladeaban)
    bu = np.maximum(pol([(336, 480), (343, 400), (357, 360), (386, 360), (398, 392), (403, 350), (431, 348), (449, 392), (449, 440), (404, 480)], 4.5), pol([(208, 548), (210, 500), (227, 474), (247, 474), (260, 498), (264, 540)], 4.5))[..., None]; O = O * (1 - bu) + (nie + bl(az.normal(0, 1, (H, W)).astype(np.float32), .8 * k)[..., None] * .006) * bu
    # el suelo: el fuego, la bruma encendida de la cresta y el aire frío, cada uno en lo suyo, y con los negros de la pintura (que nunca son negros)
    fu, br, ai = [gde(lee(n)) for n in ('fuego', 'bruma', 'aire')]; A = fu[..., 3].clip(0, 1); hs = lee('hondo_suelo'); hs = hs if hs.shape[1] == W else cv2.resize(hs, (W, H), interpolation=cv2.INTER_NEAREST); ht = lee('hondo_todo'); ht = ht if ht.shape[1] == 2 * W else cv2.resize(ht, (2 * W, 2 * H), interpolation=cv2.INTER_NEAREST)
    # (donde camina el rey, el suelo va sin él: él y su sombra son figuras sueltas)
    sin_rey = os.path.exists(f'{TMP}/{"p_" if prueba else ""}solo_fuego.npy'); con = None
    if sin_rey:
        con = (fu, br, ai); w_ = np.clip(np.minimum(np.minimum(X - 561, 959 - X), Y - 393) / 14, 0, 1); w_ = (w_ * w_ * (3 - 2 * w_))[..., None]; fu, br, ai = [a * (1 - w_) + b * w_ for a, b in zip(con, [gde(lee('solo_' + n)) for n in ('fuego', 'bruma', 'aire')])]
    fu, br, ai = [v[..., 2::-1].clip(0, None) / np.maximum(v[..., 3:], .02) for v in (fu, br, ai)]; srgb = lambda v: np.where(v < .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-6) ** (1 / 2.4) - .055); pozo = lambda v: v * (np.clip(lum(v) / .040, .05, 4) ** K['pozo'])[..., None]; fu = pozo(fu)
    def luz(q, fu=fu, br=br, ai=ai): li = fu * q + br * K['bruma'] + ai * np.float32([.92, .84, .76]) * K['aire']; li = li / (1 + li * .55); v = srgb(li).clip(0, 1); g_ = lum(v)[..., None]; v = g_ + (v - g_) * K['sat']; return K['negro'] * np.float32([1.02, .98, .96]) + v * (1 - K['negro'])
    su, sin = luz(K['fuego']), luz(0.)
    # pintado: la ventana más pareja manda (borra el grano del render y deja el canto de la pincelada)
    if K['pincel'] > 0: su = su * (1 - K['pincel']) + pincel(su, 2.6) * K['pincel']
    # (la lápida de este lado está a contraluz: casi negra, con el filo de arriba y de la izquierda prendido)
    la_ = bl((hs < 10.4).astype(np.float32) * (Y > 530) * (X > 1180), .7 * k); fi = np.clip(la_ - cv2.warpAffine(la_, np.float32([[1, 0, 1.3 * k], [0, 1, 1.9 * k]]), (W, H)), 0, 1); te = lum(su) / np.maximum(bl(lum(su), 5 * k), .02); su = su * (1 - la_[..., None]) + (np.float32([.088, .086, .090]) * (te ** 1.6)[..., None] + bl(fi, .5 * k)[..., None] * np.float32([.07, .17, .34])) * la_[..., None]
    # la niebla: la de la pintura, más espesa cuanto más lejos, más baja en las hondonadas y oscura contra el suelo de adelante
    from scipy.ndimage import distance_transform_edt as edt; ix = edt(hs > 900, return_distances=False, return_indices=True); d = bl(hs[ix[0], ix[1]].astype(np.float32), 1.2); r1 = cv2.resize(az.normal(0, 1, (9, 22)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); r2 = cv2.resize(az.normal(0, 1, (22, 34)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); T = np.exp(-np.maximum(0, d - 9.5) / K['niebla'] * (1 + .10 * r1 + .07 * r2)).clip(0, 1); os_ = 1 - K['hondo'] * (1 - sua(d, 12.5, 25)); ni = nie * os_[..., None]; gr = lum(ni)[..., None]; ni = ni + (gr * np.float32([1.04, 1., .98]) - ni) * (.55 * (1 - os_) / K['hondo'])[..., None]; pz = lum(np.clip(su - sin, 0, 1)) * T * A
    out = su * T[..., None] + ni * (1 - T[..., None]); ba = lum(out); out = O * (1 - A[..., None]) + out * A[..., None]; pz = (pz / np.maximum(ba, .05)).clip(0, 1)
    # cerca de cada llama manda la pintura: el aire encendido tapa lo que haya detrás
    for px, py, d_, lx, ly in IZQ + DER: e = 14 / d_; q = np.exp(-((X - lx) / (46 * e)) ** 2 - ((Y - ly + 4 * e) / (62 * e)) ** 2) * 1.25; q = np.clip(q, 0, 1)[..., None]; out = out * (1 - q) + O * q
    if sin_rey:  # su sombra: cuánto más oscuro queda el suelo con él que sin él (sin los agujeros que le deja el suelo de abajo: ella camina)
        f2, b2, a2 = [v[..., 2::-1].clip(0, None) / np.maximum(v[..., 3:], .02) for v in con]; s2 = lum(luz(K['fuego'], pozo(f2), b2, a2)) * T + lum(ni) * (1 - T); s1 = lum(luz(K['fuego'])) * T + lum(ni) * (1 - T); som = bl(np.clip(1 - bl(s2, 1.1 * k) / np.maximum(bl(s1, 1.1 * k), .02), 0, .85) * w_[..., 0], 1.3 * k); som = np.clip((som - .04) * 1.75, 0, .80); som = bl(cv2.morphologyEx(som.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 27))), 2.6 * k) * sua(X, 566, 700); q = som[int(393 * k):, int(561 * k):int(959 * k)]; q = cv2.resize(q, (216, round(216 * q.shape[0] / q.shape[1])), interpolation=cv2.INTER_AREA); bo = np.minimum.reduce(np.meshgrid(np.minimum(np.arange(216), 215 - np.arange(216)), np.minimum(np.arange(len(q)), len(q) - 1 - np.arange(len(q))))) / 8.; q *= np.clip(bo, 0, 1)
        guarda('gt_sombra', np.dstack([0 * q, 0 * q, 0 * q, q])); print('sombra: caja', 561 / 1.376, 393 / 1.376, 398 / 1.376, 247 / 1.376)
    # el suelo oscuro justo debajo de cada uno
    for px, py, d_ in [p[:3] for p in IZQ + DER] + ([] if sin_rey else [REY]): m_ = F / d_; out = out * (1 - .52 * A * np.exp(-((X - px) / (.36 * m_)) ** 2 - ((Y - py - .01 * m_) / (.075 * m_)) ** 2))[..., None]
    # la gente, de lejos a cerca: la hierba y la tierra de adelante la tapan
    relleno = {'rey': (372, 424, (800, 350, 838, 378)), 'i1': (520, 592, (55, 440, 105, 510)), 'i2': (396, 452, (274, 340, 312, 385)), 'i3': (306, 350, (482, 262, 510, 296)), 'd2': (398, 446, (1126, 362, 1160, 402)), 'd3': (308, 350, (1172, 275, 1200, 312)), 'd4': (222, 266, (1216, 195, 1238, 228)), 'd5': (182, 220, (1262, 150, 1284, 188)), 'i4': (232, 274, (684, 195, 710, 232)), 'i5': (182, 222, (930, 150, 952, 188))}; hon = np.where(A > .5, 1 / np.maximum(d, 1), 0); 
    # (lo que se ve detrás de la loma: la torre y las tumbas del borde)
    lej = lambda P, d_: np.maximum(hon, np.where((pol(P, .3) > .5) & (A < .5), 1 / d_, 0)); hon = lej([(24, 66), (33, 120), (36, 134), (78, 198), (67, 201), (67, 640), (-9, 640), (-9, 150), (14, 134), (16, 120)], 60.); hon = lej([(-9, 640), (-9, 480), (20, 482), (28, 520), (42, 540), (42, 640)], 24.)
    if sin_rey:  # los ocho instantes de su paso, en una hoja de cuatro por dos (el atlas de las figuras sueltas da para eso)
        cu = [lee(f'rey_{i}') for i in range(8)]; al_ = np.max([v[..., 3] for v in cu], 0); ys, xs = np.where(al_ > .02); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5; fh = 226; fw = round((x1 - x0) * fh / (y1 - y0)); H_ = np.zeros((2 * fh, 4 * fw, 4), np.float32); d_ = REY[2]; t_ = math.exp(-(d_ - 9.5) / K['niebla'] * .20); fo = ni[int(300 * k):int(420 * k), int(790 * k):int(850 * k)].reshape(-1, 3).mean(0)
        for i, v in enumerate(cu):
            v = v[y0:y1, x0:x1]; a = v[..., 3].clip(0, 1); c_ = v[..., 2::-1] / np.maximum(v[..., 3:], .02); c_ = srgb(c_ / (1 + c_ * .4)).clip(0, 1); lle = bl(c_ * a[..., None], 2) / np.maximum(bl(a, 2), 1e-3)[..., None]; c_ = np.where(a[..., None] > .6, c_, lle); c_ = c_ * .55 + pincel(c_.astype(np.float32), 1.6) * .45; g_ = lum(c_)[..., None]; c_ = (g_ + (c_ - g_) * .92) * np.clip(g_ / .30, .25, 1.35) ** .85; c_ = (K['negro'] * .92 + c_ * (1 - K['negro'])) * t_ + fo * (1 - t_)
            q = np.dstack([c_ * a[..., None], a]).astype(np.float32); q = cv2.resize(q, (fw, fh), interpolation=cv2.INTER_AREA); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); H_[(i // 4) * fh:(i // 4 + 1) * fh, (i % 4) * fw:(i % 4 + 1) * fw] = q
        guarda('gt_rey', H_); e_ = 1 / k / 1.376; print('rey: hoja', 4 * fw, 2 * fh, 'cada uno', fw, fh, 'mide', round((x1 - x0) * e_, 2), round((y1 - y0) * e_, 2), 'pies en', round((REY[0] * k - x0) / (x1 - x0), 4), round((REY[1] * k - y0) / (y1 - y0), 4))
        GENTE.pop('rey', None)  # (y por dónde baja: a cada distancia, el medio del camino, en unidades del cuadro. De ahí sale la cuenta de `reyBaja` en ui/peli_finales.ts)
        for q in (25, 24, 23, 22, 21, 20, 19, 18, 17): px = X0 + float(np.interp(q, CAMINO[0], CAMINO[1])) * F / q; co = hs[:, int(px * k)]; r_ = np.where(co < 900)[0]; r_ = r_[np.argmin(np.abs(co[r_] - q))]; print('   a', q, 'm: pies', round(px / 1.376, 1), round(r_ / k / 1.376, 1))
    for n, (d_, P, q) in sorted(GENTE.items(), key=lambda v: -v[1][0]):
        m = pol(P, .55); m = np.maximum(m, pol(q, .45)) if q else m; v = (ht >= d_ - (.14 if n != 'rey' else .60)).astype(np.float32); v = sua(bl(cv2.resize(v, (W, H), interpolation=cv2.INTER_AREA), .42 * k), .22, .74); m = m * v; f = O.copy()
        if n in relleno: a_, b_, (x0, y0, x1, y1) = relleno[n]; co = np.median(O[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)].reshape(-1, 3), 0); t = sua(Y, a_, b_)[..., None]; f = f * (1 - t) + np.minimum(co * (1 + .05 * r2[..., None]), 1) * t
        if n == 'rey': l_ = lum(f)[..., None]; f = f * np.minimum(1, (.150 + np.maximum(0, l_ - .150) * .28) / np.maximum(l_, 1e-3))  # (los brillitos sueltos del óleo, abajo)
        # (y el canto claro que le dejó el óleo alrededor no es de él: la orilla toma el color de adentro)
        if n == 'rey': mi = (cv2.erode(pol(P, .3), np.ones((9, 9))) > .9).astype(np.float32); ad = bl(f * mi[..., None], 3 * k) / np.maximum(bl(mi, 3 * k), 1e-3)[..., None]; w_ = bl(mi, 1. * k)[..., None]; f = f * w_ + ad * (1 - w_)
        cl = lum(nie) * .80; os2 = 1 - sua(lum(f), cl * .72, cl * 1.02); m = m * np.maximum(os2, sua(pol(P, 2.2), .80, .98)) if n != 'rey' else m; 
        # (el fuego les prende el canto del lado de donde viene)
        mp = pol(P, .5); ro = lambda a_, b_: np.clip(mp - cv2.warpAffine(mp, np.float32([[1, 0, a_ * k], [0, 1, b_ * k]]), (W, H)), 0, 1); e = 21 / d_
        if n == 'rey': f = f + (bl(ro(-1.6, 1.0), .5 * k) * .34 + bl(ro(-4.5, 2.2), 1.6 * k) * .10)[..., None] * np.float32([.20, .50, 1.]) + (bl(ro(1.4, .8), .5 * k) * .15)[..., None] * np.float32([.26, .55, 1.])
        elif n[0] == 'd': f = f + (bl(ro(1.3 * e, .5 * e), .4 * k) * .16 * sua(Y, IZQ[0][1] * 0 + GENTE[n][1][0][1], GENTE[n][1][0][1] + 40))[..., None] * np.float32([.18, .48, 1.])
        out = out * (1 - m[..., None]) + f * m[..., None]; hon = np.where(m > .5, 1 / d_, hon); pz *= 1 - m
        # (y su llama va con él: se corren juntos)
        if n != 'rey':
            lx, ly = {p[2]: p[3:] for p in IZQ + DER}[d_]; e = 14 / d_; r_ = np.abs(Y - ly) < 12 * e; aire_ = np.median(lum(O)[r_ & (np.abs(np.abs(X - lx) - 20 * e) < 4 * e)]); fl = (((X - lx) / (24 * e)) ** 2 + ((Y - ly + 6 * e) / (62 * e)) ** 2 < 1) & (lum(O) > aire_ + .045)
            fl |= ((X - lx) / (7 * e)) ** 2 + ((Y - ly + 36 * e) / (30 * e)) ** 2 < 1; fl = cv2.dilate(cv2.morphologyEx(fl.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))), np.ones((3, 3))) > 0; hon = np.where(fl & (hon < 1 / d_), 1 / d_, hon)
    if os.environ.get('VER'): cv2.imwrite(f'{TMP}/v_todo.png', out.clip(0, 1) * 255); cv2.imwrite(f'{TMP}/v_suelo.jpg', su.clip(0, 1) * 255)
    # lo cerca que está cada punto (9,2 metros es 1). Alrededor de cada uno la hondura baja de a poco hacia lo de atrás, como una falda: la cámara puede moverse y lo que se abre a su lado se estira parejo (la niebla
    # y la tierra lo aguantan sin que se note), en vez de rasgarse. Ninguno cambia de forma: la falda empieza afuera de su canto.
    hn = cv2.resize((9.2 * hon).clip(0, 1).astype(np.float32), (AN, AL), interpolation=cv2.INTER_NEAREST); so = (hn > .02).astype(np.float32); cr, cu = np.uint8([[0, 1, 0], [1, 1, 1], [0, 1, 0]]), np.ones((3, 3), np.uint8); fa = .0145 * 1000 / AN
    for _ in range(80): hn = np.maximum(hn, np.maximum(cv2.dilate(hn, cr) - fa, cv2.dilate(hn, cu) - fa * 1.414))
    np.save(HON, hn); cv2.imwrite(FIN, (out.clip(0, 1) * 255 + .5).astype(np.uint8)); cv2.imwrite(FIN[:-4] + '_f.png', (np.dstack([bl(pz, 3 * k), cv2.resize(so, (W, H)), 0 * pz]).clip(0, 1) * 255 + .5).astype(np.uint8)); return out, hon


if __name__ == '__main__':
    os.makedirs(TMP, exist_ok=True); q = sys.argv[1:]
    if q and q[0] == 'suelo': suelo(int(q[1]) if len(q) > 1 else 2048)
    elif q and q[0] == 'montar': montar('prueba' in q)
    else: print(__doc__)
