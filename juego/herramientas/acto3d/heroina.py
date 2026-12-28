"""La heroína del acto 1, esculpida: arma cada pieza a la medida de su hoja de diseño, la pega al esqueleto y a los clips que sacó exportar_heroe.cjs y escribe el `.c3d` con tres niveles: [0] el de jugar, [1] el
liviano y [2] el de cerca (la toma de entrada). Uso: python heroina.py <base.c3d> <salida.c3d> [--ficha] (con --ficha pone al día arcanista.json: los dos archivos van siempre juntos). La base es lo que deja exportar_heroe.cjs: de ahí salen huesos, clips, cadenas y la ficha.
El reposo del archivo pasa a ser la postura en que se esculpió (parada, los brazos caídos): los clips guardan giros enteros de cada hueso, así que se ven igual y la malla no se deforma dos veces."""
import sys; from heroina_base import *
import heroina_tela as H, heroina_vuelo as VU, heroina_piezas as Z, heroina_cara as K, heroina_pelo as P, heroina_pinta as X
f.CACHE = os.environ['TMP3D'] + '/cache'
MM = lambda V: V * 1.1 / 1000 + [0, 1.617, -.003]                                                       # de los milímetros de la cabeza a los metros del cuerpo
COLA = [(0, -39, -93), (0, -62, -132), (4, -170, -196), (0, -290, -205), (2, -390, -185), (0, -440, -178)]
G = Z.G; DE_NIVEL = {2: 0, 0: 1, 1: 2}; FINO = {2: 2, 0: 1, 1: 0}                                          # [0] el de jugar, [1] el liviano, [2] el de cerca
class Pieza:
    """Una malla pintada con sus pesos (puntos x huesos) y lo que se lleva de triángulos en cada nivel: (de cerca, de jugar, liviano). `a`: 255 lo que arde en la vara, 128 lo que siempre arde."""
    def __init__(s, nombre, m, w, metas, parte=10, a=0, rig=1.0, color=.010, borde=60.0, cuida=None, minimo=.0): s.nombre, s.m, s.w, s.metas, s.parte, s.a, s.rig, s.color, s.borde, s.cuida, s.minimo = nombre, m[:5], w, metas, parte, a, rig, color, borde, cuida, minimo

# ---------------------------------------------------------------- los pesos
def tramo(x, X_, F): return np.stack([np.interp(x, X_, np.eye(len(X_))[i]) for i in range(len(X_))], 1) @ F
class Pesos:
    def __init__(s, b): s.b = b; s.n = len(b.n)
    def cero(s, m): return np.zeros((m, s.n))
    def uno(s, m, h): W = s.cero(m); W[:, s.b.i[h]] = 1; return W
    def tela(s, P, *cuales):
        """Los pesos que salieron de la simulación (heroina_vuelo.py), en cualquier lugar de esos paños."""
        from scipy.spatial import cKDTree
        X0, W = np.concatenate([s.b.ropa[k][0][~s.b.ropa[k][2]] for k in cuales]), np.concatenate([s.b.ropa[k][1][~s.b.ropa[k][2]] for k in cuales])
        if 'molde' in cuales: ci = lambda V: (lambda a: np.stack([np.sin(a) * .22, V[:, 1], np.cos(a) * .22], 1))(np.arctan2(V[:, 0], V[:, 2] + .045)); X0, P = ci(X0), ci(P)                # la falda, por su vuelta y su alto: el pliegue no cuenta
        d, j = cKDTree(X0).query(P, k=6); w = 1 / (d + .004) ** 2; w /= w.sum(1, keepdims=True); return np.einsum('pk,pkb->pb', w, W[j])
    def columna(s, y, tope='spine_03'):
        """El tronco: de la cadera al cuello, por alto."""
        W = s.cero(len(y)); L = [('pelvis', .985), ('spine_01', 1.085), ('spine_02', 1.205), ('spine_03', 1.330), ('neck_01', 1.505), ('Head', 1.575)]; k = [n for n, _ in L].index(tope) + 1; L = L[:k]; q = np.interp(y, [v for _, v in L], np.arange(k)); i = np.clip(np.floor(q).astype(int), 0, k - 2) if k > 1 else np.zeros(len(y), int); t = sm(0, 1, q - i); ix = np.array([s.b.i[n] for n, _ in L]); r = np.arange(len(y)); W[r, ix[i]] += 1 - t; W[r, ix[np.minimum(i + 1, k - 1)]] += t; return W
    def falda(s, P):
        """El abrigo y el vestido: de la cintura cuelgan ocho cadenas de tres huesos."""
        b = s.b; x, y, z = P.T; W = s.columna(y) if len(y) else s.cero(0); an = np.degrees(np.arctan2(x, z + .055)) % 360; L = 'abcdefgh'; A = []
        for l in L: q = b.TS[b.i[f'tela_falda_{l}_2']]; A.append(math.degrees(math.atan2(q[0], q[2] + .055)) % 360)
        A = np.array(A); A[0] = A[0] - 360 if A[0] > 180 else A[0]; o = np.argsort(A); A = A[o]; L = [L[i] for i in o]; A2 = np.concatenate([A, [A[0] + 360]]); an = np.where(an < A[0], an + 360, an); j = np.clip(np.searchsorted(A2, an, 'right') - 1, 0, 7); t = sm(0, 1, (an - A2[j]) / (A2[j + 1] - A2[j])); nivel = np.interp(y, [.475, .625, .680, .830, .895, .985], [3, 2, 2, 1, 1, 0]); r = np.arange(len(y)); F = s.cero(len(y)); base = W * np.clip(1 - nivel, 0, 1)[:, None]
        for q in (1, 2, 3):
            w = np.clip(1 - np.abs(nivel - q), 0, 1); w = sm(0, 1, w)
            for m, p in ((j, 1 - t), ((j + 1) % 8, t)): F[r, np.array([b.i[f'tela_falda_{l}_{q}'] for l in L])[m]] += w * p
        w0 = sm(0, 1, np.clip(1 - nivel, 0, 1)); W = W * w0[:, None] + F; return W / W.sum(1, keepdims=True)
    def manto(s, P, alto=1.40, arriba=.35):
        """Lo que cae de los hombros: arriba sigue al pecho y a la clavícula, al costado al brazo que lo levanta, y el ruedo a sus cadenas."""
        b = s.b; x, y, z = P.T; m = len(P); W = s.columna(np.minimum(y, 1.44) * 0 + 1.36); an = np.degrees(np.arctan2(np.abs(x), z + .035)); sg = np.where(x > 0, 0, 1); lado = np.exp(-((an - 92) / 40.0) ** 2) * sm(.085, .150, np.abs(x)); ba = sm(1.455, 1.33, y); r = np.arange(m)
        cl, br = np.array([b.i['clavicle_l'], b.i['clavicle_r']])[sg], np.array([b.i['upperarm_l'], b.i['upperarm_r']])[sg]; wc = .55 * sm(.045, .125, np.abs(x)) * (1 - .5 * ba * lado); wb = .78 * lado * sm(.02, .85, ba); cu = (1 - lado) * sm(1.40, 1.26, y) * .75 + lado * sm(1.33, 1.17, y) * .15; F = s.cero(m); A = [(b.TS[b.i[f'tela_manto_{l}_1']], l) for l in 'abcde']; a2 = np.degrees(np.arctan2(x, z + .035)) % 360; An = np.array([math.degrees(math.atan2(q[0], q[2] + .035)) % 360 for q, _ in A]); D = np.abs((a2[:, None] - An[None] + 180) % 360 - 180); w = np.exp(-(D / 34) ** 2); w /= w.sum(1, keepdims=True) + 1e-9; t2 = sm(1.30, 1.19, y)
        for i, (_, l) in enumerate(A): F[:, b.i[f'tela_manto_{l}_1']] += w[:, i] * (1 - t2); F[:, b.i[f'tela_manto_{l}_2']] += w[:, i] * t2
        O = W * ((1 - wc) * (1 - wb) * (1 - cu))[:, None] + F * (cu * (1 - wb))[:, None]; O[r, cl] += wc * (1 - wb) * (1 - cu); O[r, br] += wb; return O / O.sum(1, keepdims=True)
    def brazo(s, P, l, manga=0.0, cadena=False):
        """El brazo, el antebrazo y la mano, por dónde va cada punto a lo largo."""
        b = s.b; S, E, M = (b.TS[b.i[f'{x}_{l}']] for x in ('upperarm', 'lowerarm', 'hand')); a, c = u_(E - S), u_(M - E); t = (P - S) @ a; q = (P - E) @ c; W = s.cero(len(P)); wh = sm(-.075, .060, t); W[:, b.i[f'clavicle_{l}']] = (1 - wh) * .6; W[:, b.i['spine_03']] = (1 - wh) * .4; e = sm(-.055 - manga, .050 + manga, q); m = sm(-.022, .018, (P - M) @ c); W[:, b.i[f'upperarm_{l}']] = wh * (1 - e); lo = wh * e * (1 - m)
        if cadena: g = np.linalg.norm(M - E); z = sm(.16, .62, q / g); k = sm(.62, 1.05, q / g); W[:, b.i[f'tela_manga_{l}_1']] = wh * e * z * (1 - k); W[:, b.i[f'tela_manga_{l}_2']] = wh * e * z * k; W[:, b.i[f'lowerarm_{l}']] = wh * e * (1 - z); return W
        W[:, b.i[f'lowerarm_{l}']] = lo; W[:, b.i[f'hand_{l}']] = wh * e * m; return W
    def mano(s, q, l, pul):
        b = s.b; a, k, _ = q.T; nudo = np.interp(k, [-.035, -.0115, .008, .027], [.092, .101, .105, .100]); d = np.where(pul < .0135, 0, 1) * 1.0; w1 = sm(-.009, .010, a - nudo) * d; w2 = sm(.032, .046, (a - nudo) / np.interp(k, [-.035, 0], [.80, 1.0])) * d; W = s.cero(len(q)); W[:, b.i[f'middle_01_{l}']] = w1 * (1 - w2); W[:, b.i[f'middle_02_{l}']] = w1 * w2; W[:, b.i[f'hand_{l}']] = 1 - w1; return W
    def cola(s, P):
        b = s.b; y = P[:, 1]; H_ = [b.TS[b.i[f'pelo_cola_{i}']][1] for i in (1, 2, 3, 4)]; W = s.cero(len(P)); q = np.interp(y, [H_[3] - .055, H_[3] + .03, H_[2] - .03, H_[2] + .03, H_[1] - .03, H_[1] + .03, H_[0] - .035, H_[0] + .045], [4, 4, 3, 3, 2, 2, 1, 0]); i = np.floor(q).astype(int); t = sm(0, 1, q - i); ix = np.array([b.i['Head']] + [b.i[f'pelo_cola_{k}'] for k in (1, 2, 3, 4)]); r = np.arange(len(P)); W[r, ix[i]] += 1 - t; W[r, ix[np.minimum(i + 1, 4)]] += t; return W
    def sueltas(s, P):
        b = s.b; y = P[:, 1]; W = s.cero(len(P)); sg = np.where(P[:, 0] > 0, 0, 1); r = np.arange(len(P)); a = sm(1.575, 1.525, y); c = sm(1.520, 1.450, y); h = [np.array([b.i[f'pelo_lado_{l}_{k}'] for l in 'lr'])[sg] for k in (1, 2)]; W[:, b.i['Head']] = 1 - a; W[r, h[0]] += a * (1 - c); W[r, h[1]] += a * c; return W

# ---------------------------------------------------------------- el esqueleto: el reposo nuevo y lo que se mudó
def mundo_de(b, t, q, r=None):
    """Dónde queda cada hueso con los corrimientos de reposo `t`."""
    T, Q = np.zeros((len(b.n), 3)), np.zeros((len(b.n), 4))
    for i, p in enumerate(b.p):
        if p < 0: T[i], Q[i] = t[i] + (0 if r is None else r), q[i]
        else: T[i], Q[i] = T[p] + qrot(Q[p], t[i]), qmul(Q[p], q[i])
    return T, Q
def muda(b):
    """Los huesos en la postura en que se esculpe. La cadena de cada manga ahora cuelga del antebrazo hacia abajo con el brazo caído (antes, de la palma con el brazo en cruz): se rehace su giro en cada clip para que
    vaya hacia el mismo lado. Las mechas de la cara nacen donde nacen las de ahora, la luz de la vara va en el medio del cristal y la segunda coyuntura de los dedos, en su lugar."""
    b.postura(); T, Q = b.TS.copy(), b.QS.copy(); t, q = b.t.copy(), None; viejo = b.t.copy(); i = b.i
    for l, sg in (('l', 1), ('r', -1)):
        e, h = i[f'lowerarm_{l}'], i[f'hand_{l}']; c1, c2 = i[f'tela_manga_{l}_1'], i[f'tela_manga_{l}_2']; J1 = T[e] + (T[h] - T[e]) * .42 + v3(.004 * sg, 0, -.012); J2 = T[h] + v3(.004 * sg, .010, -.040); Q[c1] = Q[c2] = Q[e]; T[c1], T[c2] = J1, J2; t[c1] = qrot(qinv(Q[e]), J1 - T[e]); t[c2] = qrot(qinv(Q[e]), J2 - J1)
        p1, p2 = i[f'pelo_lado_{l}_1'], i[f'pelo_lado_{l}_2']; hd = i['Head']; T[p1] = v3(.070 * sg, 1.572, .040); t[p1] = qrot(qinv(Q[hd]), T[p1] - T[hd]); T[p2] = T[p1] + qrot(Q[p1], t[p2]); m1, m2 = i[f'middle_01_{l}'], i[f'middle_02_{l}']; t[m2] = t[m2] * (.0405 / np.linalg.norm(t[m2])); T[m2] = T[m1] + qrot(Q[m1], t[m2])
    lu = i['luz_vara']; t[lu] = Z.CRISTAL; T[lu] = T[i['arma']] + qrot(Q[i['arma']], t[lu]); b.TS, b.QS, b.tN = T, Q, t; b.qN = np.array([Q[k] if p < 0 else qnor(qmul(qinv(Q[p]), Q[k])) for k, p in enumerate(b.p)])
    b.mundo_n = lambda q, r=None: mundo_de(b, t, q, r); n = len(b.n); b.clips = []
    for c in b.J['clips']:
        paso = 12 + n * 8; z = np.frombuffer(b.B, dtype=[('r', '<f4', 3), ('q', '<i2', (n, 4))], count=c['cuadros'], offset=c['off']).copy(); q = z['q'].astype(float) / 32767; q = qnor(q)
        for k in range(c['cuadros']):
            TT, QQ = b.mundo(q[k], None)
            for l in 'lr': e, c1, c2 = i[f'lowerarm_{l}'], i[f'tela_manga_{l}_1'], i[f'tela_manga_{l}_2']; d1 = u_(TT[c2] - TT[c1]); d2 = qrot(QQ[c2], u_(viejo[c2])); r = u_(t[c2]); q1 = qentre(r, qrot(qinv(QQ[e]), d1)); q2 = qentre(r, qrot(qinv(qmul(QQ[e], q1)), d2)); q[k, c1], q[k, c2] = q1, q2
        z['q'] = np.round(C.cu.qseguido(q) * 32767); b.clips.append((c, z))
    return b

# ---------------------------------------------------------------- los paños soltados, ya vestidos
FUERA = lambda V: V * [0, 1, 0] + [0, 0, -.034]
def pano_listo(t, k, cerrada=False, eje=None):
    X, u, v, n = Z.fina(t[0], t[3], k, cerrada); T = C.caras(*n, cerrada=cerrada)[1]; N = C.normales_de(X, T); X, N, T = Z.giradas(X, N, T, fuera=FUERA(X) if eje is None else eje(X)); return X, N, T, u, v, n
def arrugado(X, N, T, s, h, que, semilla):
    """Lo que la red no alcanza a mostrar: el fruncido que baja del cinto, las quiebras a lo largo de un paño pesado y las arrugas de una lana vieja."""
    if que == 'manto': d = .0042 * (.42 - np.abs(rn(X * [1, .62, 1] + .02 * rn(X, 9, semilla + 1, 2)[:, None], 15, semilla, 2))) * 1.6 + .0016 * rn(X, 34, semilla + 2, 2)
    else: a = rn(np.stack([s * 17 + .5 * np.sin(h * 7), h * 1.9, 0 * s + semilla], 1), 1, semilla, 2); fr = rn(np.stack([s * 38, h * 2.6, 0 * s + semilla], 1), 1, semilla + 3, 2); d = .0062 * a * sm(1.0, .75, h / max(h.max(), .1)) + .0040 * fr * sm(.55, .86, h / h.max()) * sm(1.0, .97, h / h.max()) + .0020 * rn(X * [1, .5, 1], 26, semilla + 4, 2)
    X = X + N * d[:, None]; return X, C.normales_de(X, T)
def corta(X, N, T, K_, M_, *g):
    g = np.minimum.reduce([np.asarray(x, float) for x in g]); V, T2, n, k, m = C.recorta(X, T, g, N, K_, M_); return V, u_(n), T2, np.clip(k, 0, 1), m
def al_molde(X, n, b, deja=.012):
    """El abrigo, abierto adelante, cuelga más pegado a las piernas que el molde cerrado con que se simuló: al andar cortaba camino por la esquina y la bota lo atravesaba. Se lo lleva hasta `deja` del molde, sin
    tocar sus pliegues (solo lo ancho de la diferencia)."""
    from scipy.spatial import cKDTree
    from scipy.ndimage import gaussian_filter
    M0, _, fu = b.ropa['molde']; T = C.caras(66, len(M0) // 66, cerrada=True)[1]; Nm = C.normales_de(M0, T); Nm = Nm * np.sign((Nm * (M0 - FUERA(M0))).sum(1).mean()); ci = lambda V: np.stack([np.arctan2(V[:, 0], V[:, 2] + .055) * .20, V[:, 1]], 1); A = ci(M0); A = np.concatenate([A, A + [2 * np.pi * .2, 0], A - [2 * np.pi * .2, 0]]); d, j = cKDTree(A).query(ci(X), k=4); j = j % len(M0); w = 1 / (d + .004) ** 2; w /= w.sum(1, keepdims=True)
    m, q = np.einsum('pk,pkc->pc', w, M0[j]), u_(np.einsum('pk,pkc->pc', w, Nm[j])); an = np.abs(np.degrees(np.arctan2(X[:, 0], X[:, 2] + .055))); si = (n[0] * .035 / 1.6, n[1] * .035 / .72); h = gaussian_filter(((m - X) * q).sum(1).reshape(n), si, mode='nearest').ravel()
    pu = q * (np.clip(h - deja, 0, .055) * sm(.90, .74, X[:, 1]) * sm(150, 105, an))[:, None]; return X + np.stack([gaussian_filter(pu[:, k].reshape(n), si, mode='nearest').ravel() for k in range(3)], 1)
def abrigo(t, nivel, b=None):
    X, N, T, u, v, n = pano_listo(t, 3); X = al_molde(X, n, b) if b is not None and hasattr(b, 'ropa') else X; h, s = Z.largos(X, n); X, N = arrugado(X, N, T, s, h, 'falda', 400); e = np.minimum(s, s.max() - s); cv = C.hondo(X, N, T, 5); K_ = Z.tela_c(X, N, T, Z.SANGRE, Z.SANGRE_C, Z.SANGRE_O, 40, .75, (30, 3), cv); K_ = mez(K_, Z.SANGRE_O * [1.0, 1.15, 1.05], .62 * sm(.36, .02, h + .10 * rn(X * [1, .35, 1], 12, 41, 3))); K_ = mez(K_, Z.c3(.30, .235, .185), .55 * sm(.20, .0, h + .09 * rn(X, 16, 42, 3))); K_ = mez(K_, Z.HILO * .80, sm(.013, .008, e) * sm(.16, .24, h) * (.4 if nivel == 2 else 1.0)); K_ = mez(K_, Z.SANGRE_O * .8, sm(.012, .0145, e) * sm(.026, .018, e) * .55); M = Z.mate(len(X), .86, 0, .16)
    g = h - (Z.filo(s, 3, .092, .185, .10) + (Z.filo(s, 4, .034, .050, .2) if nivel else 0) + (.010 + .010 * rn(X * [1, .1, 1], 70, 43, 2) if nivel == 2 else 0)); g2 = (Z.rotos(X, h, .34, 44, .30) * .06 if nivel == 2 else np.full(len(X), 1.0)); g3 = e - .0002 - np.maximum(0, Z.filo(h, 5, .05, .016, .1)) * sm(.40, .10, h); return corta(X, N, T, K_, M, g, g2, g3), (X, N, T, n, h, s)
def adentro(P, X, N, T, orilla=.006, hondo=.020, ancho=16.0):
    """El vestido por debajo del abrigo: lo que el abrigo tapa se mete hasta quedarle holgura, más cuanto más lejos de la orilla (si no, al andar se cruzaban y asomaban retazos)."""
    from scipy.spatial import cKDTree
    an = lambda V: np.degrees(np.arctan2(V[:, 0], V[:, 2] + .055)); us = np.unique(T); t = cKDTree(X[us]); a, y = an(X[us]), X[us][:, 1]; bo = {}; al = np.arange(.24, .97, .03)
    for q in (1, -1): bo[q] = np.array([np.min(np.abs(a[(np.abs(y - h) < .025) & (a * q > 0)]), initial=40.0) for h in al])
    ap = an(P); de = np.abs(ap) - np.where(ap > 0, np.interp(P[:, 1], al, bo[1]), np.interp(P[:, 1], al, bo[-1])); d, j = t.query(P, k=6); w = 1 / (d + .003) ** 2; w /= w.sum(1, keepdims=True); n = u_(np.einsum('pk,pkc->pc', w, N[us][j])); g = (np.einsum('pk,pkc->pc', w, X[us][j]) - P); g = (g * n).sum(1); pide = orilla + (hondo - orilla) * sm(0, ancho, de); m = np.maximum(0, pide - g) * sm(-4, 2, de) * sm(.09, .06, d[:, 0]); return P - n * m[:, None]
def pano(t, nivel, ab=None):
    X, N, T, u, v, n = pano_listo(t, 3); h, s = Z.largos(X, n); X, N = arrugado(X, N, T, s, h, 'falda', 420)
    if ab is not None: X = adentro(X, *ab); N = u_(C.normales_de(X, T)); N = N * np.sign((N * (X - FUERA(X))).sum(1).mean())
    K_ = Z.tela_c(X, N, T, Z.GRIS, Z.GRIS_C, Z.GRIS_O, 50, .8, (34, 3)); K_ = mez(K_, Z.GRIS_O * [1.05, 1, .95], .60 * sm(.34, .02, h + .10 * rn(X * [1, .35, 1], 12, 51, 3))); M = Z.mate(len(X), .84, 0, .20); g = h - (Z.filo(s, 13, .078, .150, .1) + (Z.filo(s, 14, .030, .042, .2) if nivel else 0) + (.008 * rn(X * [1, .1, 1], 70, 53, 2) + .008 if nivel == 2 else 0)); g2 = Z.rotos(X, h, .26, 54, .34) * .06 if nivel == 2 else np.full(len(X), 1.0); g3 = (43 - np.abs(np.degrees(np.arctan2(X[:, 0], X[:, 2] + .055)))) * .004; return corta(X, N, T, K_, M, g, g2, g3), (X, N, T, n, h, s)                                                       # lo que tapa el abrigo no va: asomaba por los pliegues
def manga(b, t, l, nivel):
    """Abierta adelante desde el codo: el antebrazo vendado sale por el tajo y atrás cuelgan los jirones."""
    ax = lambda V: np.stack([np.interp(-V[:, 1], [-1.40, -1.138, -.884], [b.TS[b.i[f'{q}_{l}']][k] for q in ('upperarm', 'lowerarm', 'hand')]) if k != 1 else V[:, 1] for k in range(3)], 1); X, N, T, u, v, n = pano_listo(t, 3, True, ax); h, s = Z.largos(X, n); s = u * .62; X, N = arrugado(X, N, T, s, h, 'manto', 440 if l == 'l' else 450); y = X[:, 1]; d = np.abs((u * 360 - 270 + 180) % 360 - 180); cv = C.hondo(X, N, T, 5); K_ = Z.tela_c(X, N, T, Z.SANGRE, Z.SANGRE_C, Z.SANGRE_O, 60 if l == 'l' else 65, .75, (30, 6), cv); K_ = mez(K_, Z.SANGRE_O, .55 * sm(1.03, .88, y + .05 * rn(X, 14, 61, 3))); M = Z.mate(len(X), .86, 0, .18); ang = 104 * np.clip((1.178 - y) / .235, 0, 1) ** .62; tajo = np.radians(d - ang) * .085 + .004 * (rn(X, 60, 62, 2) if nivel == 2 else 0) - .006 * (nivel < 2); K_ = mez(K_, Z.SANGRE_C * .95, sm(.012, .003, tajo) * .6 * (y < 1.18)); K_ = mez(K_, Z.SANGRE_C * 1.02, sm(.010, .002, tajo) * .4 * (y < 1.18)); se = 23 if l == 'l' else 33
    g = h - (Z.filo(s, se, .066, .135, .08) + (Z.filo(s, se + 1, .024, .036, .2) if nivel else 0)); g2 = Z.rotos(X, h, .30, se + 2, .36) * .05 if nivel == 2 else np.full(len(X), 1.0); tj = np.where(ang > 0, tajo - (Z.filo(y, se + 3, .045, .018, .1) * sm(1.17, 1.10, y) if nivel else 0), 1.0); return corta(X, N, T, K_, M, g, g2, tj)
def capa(t, nivel, que):
    """Los dos vuelos del manto: el de abajo con su fleco, el de arriba con la orilla cosida."""
    X, N, T, u, v, n = pano_listo(t, 3); h, s = Z.largos(X, n); X, N = arrugado(X, N, T, s, h, 'manto', 460 if que == 'capa' else 470); e = np.minimum(s, s.max() - s); b_ = que == 'capa'; cv = C.hondo(X, N, T, 5); K_ = Z.tela_c(X, N, T, Z.CARBON * (1.0 if b_ else 1.10), Z.CARBON_C * (1.0 if b_ else 1.06), Z.CARBON_O, 70 if b_ else 75, .85, (22, 8), cv); hz = .024 if b_ else .006; an = .0085 if nivel == 2 else .013; K_ = mez(K_, Z.CARBON_O, (sm(.0, .020, h - hz) * sm(.055, .02, h - hz) * .35)); K_ = mez(K_, Z.HILO * .92, np.maximum(sm(an, an * .6, np.abs(h - hz - .003)), sm(an, an * .6, e)) * (.35 if nivel == 2 else 1.0))
    if b_: K_ = mez(K_, Z.CARBON_O * 1.3, sm(hz - .002, hz - .009, h) * .8)
    else: K_ = K_ * (1 - .42 * sm(.105, .078, np.hypot(X[:, 0], X[:, 2] + .024)))[:, None]                      # lo que queda adentro del cuello alto
    M = Z.mate(len(X), .83, 0, .10); g = h - ((Z.filo(s, 83, .030, .020, .3) + Z.filo(s, 84, .011, .010, .3) * (nivel == 2)) * (nivel > 0) + (.004 * rn(X, 90, 84, 2) + .003 if nivel == 2 else 0) + (.010 if nivel == 0 else 0) if b_ else .0002); return corta(X, N, T, K_, M, g), (X, N, T, n, h, s, hz)
def tapado(P, capas, cerca=.055, orilla=.080):
    """Qué puntos quedan debajo del manto y lejos de sus orillas: esos no se ven nunca y, si están, asoman cuando el brazo se levanta."""
    from scipy.spatial import cKDTree
    O = np.zeros(len(P), bool)
    for X, N, T, n, h, s, _ in capas: e = np.minimum(s, s.max() - s); k = (h > orilla) & (e > .045); t = cKDTree(X[k]); d, j = t.query(P, distance_upper_bound=cerca); m = np.isfinite(d); O[m] |= ((X[k][j[m]] - P[m]) * N[k][j[m]]).sum(1) > -.004
    return O
def sin_tapar(m, capas): V, N, T, K_, M_ = m; o = tapado(V, capas); T = T[~o[T].all(1)]; us, inv = np.unique(T, return_inverse=True); return V[us], N[us], inv.reshape(-1, 3).astype(np.int32), K_[us], M_[us]
def metida(m, capas):
    """La chaqueta debajo del manto: lo tapado se mete un poco y los hombros, que son de la manga, se quitan."""
    V, N, T, K_, M_ = m; o = tapado(V, capas, orilla=.030); V = V - N * (.010 * o)[:, None]; q = (np.abs(V[:, 0]) > .125) & (V[:, 1] > 1.335) & o; T = T[~q[T].all(1)]; us, inv = np.unique(T, return_inverse=True); return V[us], N[us], inv.reshape(-1, 3).astype(np.int32), K_[us], M_[us]
def ribetes(L, r):
    O = []
    for i, (P_, N_) in enumerate(L): Q = Z.parejo(P_, .0135); O.append(Z.ribete(Q, r, s=170 + i, lados=4))
    return Z.cose(O)
def cuello_alto(nivel):
    P_ = Z.cuello(); P_ = C.afina(P_, 3); nu, nv = P_.shape[:2]; V = P_.reshape(-1, 3); T = C.caras(nu, nv)[1]; N = C.normales_de(V, T); V, N, T = Z.giradas(V, N, T, fuera=V * [0, 1, 0] + [0, 0, -.03]); u, v = np.repeat(np.linspace(0, 1, nu), nv), np.tile(np.linspace(0, 1, nv), nu); K_ = Z.tela_c(V, N, T, Z.CARBON * .84, Z.CARBON_C * .72, Z.CARBON_O * .92, 90, .8, (20, 20)); K_ = K_ * (1 - .22 * sm(.75, .1, v))[:, None]; bo = np.minimum((1 - v) * .118, np.minimum(u, 1 - u) * .56); K_ = mez(K_, Z.HILO, sm(.0105, .0065, bo) * (.35 if nivel == 2 else 1.0)); return (V, N, T, np.clip(K_, 0, 1), Z.mate(len(V), .74, 0, .06)), (P_, V, N)
def rayos(V, N, sitios, off, semilla):
    """La escarcha que se le metió en el cuello del manto: grietas de luz azul pegadas a la tela. `sitios`: [(centro, largo, cuántas)]."""
    from scipy.spatial import cKDTree
    t = cKDTree(V); R = np.random.default_rng(semilla); L = []
    def pega(P_): j = t.query(P_)[1]; n = N[j]; return P_ - n * (((P_ - V[j]) * n).sum(1) - off)[:, None], n
    for c, largo, k, d0 in sitios:
        c = np.array(c, float); _, n = pega(c[None]); n = n[0]; d0 = u_(np.array(d0, float) - n * (np.array(d0, float) @ n)); P1, w1 = Z.rama(c - d0 * largo / 2, d0, n, largo, .0042, .42, 10, R); T_ = [(P1, np.interp(np.linspace(0, 1, 11), [0, .3, .7, 1], [.0010, .0050, .0044, .0008]), 1.0)]
        for i in range(k): j = R.integers(2, 9); sg = 1 if i % 2 else -1; q = math.radians(R.uniform(32, 72)) * sg; d = u_(P1[j + 1] - P1[j]); d = d * math.cos(q) + np.cross(n, d) * math.sin(q); P2, w2 = Z.rama(P1[j], d, n, largo * R.uniform(.25, .55), .0034, .38, 6, R); T_.append((P2, w2, .8))
        for P2, w, br in T_: P2, n2 = pega(P2); v, nn, tt = Z.cinta_plana(P2, n2, w); cc = np.tile([0, 1, 0], len(P2)); M = Z.mate(len(v), .4); M[:, 3] = .30 * br * (.55 + .45 * cc); L.append((v, nn, tt, mez(Z.RAYO, Z.RAYO_C, .85 * cc), M))
    return Z.cose(L)

# ---------------------------------------------------------------- todas las piezas de un nivel
class Heroina:
    def __init__(s, base, tela, vuelo=None): s.b = muda(Base(base)); s.R = H.cargada(s.b, tela); s.p = Pesos(s.b); s.vuelo = VU.hornea(s.b, s.R, s.p, vuelo) if vuelo else None; s.ct = C.campo_de(H.solido(s.b, brazos=False, piernas=False)); s.g = {}
    def una(s, k, fn):
        if k not in s.g: t = time.time(); s.g[k] = fn(); print(f'  {k}: {time.time() - t:.1f} s', flush=True)
        return s.g[k]
    def cabeza(s):
        def f_():
            V, N, T = f.malla_sdf(K.cabeza, ((-94, -236, -100), (94, 125, 140)), 1.35, None, 3); cu = C.hondo(V, N, T, 2); c, m = X.cara(V, N, cu); c, m, k = X.casco(V, c, m); c2 = X.casco(V, X.cara(V, N, cu, True)[0], m)[0]; W = MM(V); g = W[:, 1] - (1.366 + np.abs(W[:, 0]) * .80); g = np.minimum(g, .115 - np.abs(W[:, 0])); D = np.concatenate([V, k[:, None], c2], 1); W, T, N, c, m, D = C.recorta(W, T, g, N, c, m, D); N = u_(N); x, y, z, k = D[:, :4].T; ax = np.abs(x)
            cu_ = .16 + .5 * (1 - k) + 5.0 * np.exp(-(((ax - 30) / 17) ** 2 + ((y - 2) / 12) ** 2)) * (z > 60) + 4.0 * np.exp(-((ax / 24) ** 2 + ((y + 62) / 13) ** 2)) * (z > 70) + 2.6 * np.exp(-((ax / 17) ** 2 + ((y + 34) / 15) ** 2)) * (z > 80) + 1.2 * np.exp(-((ax / 50) ** 2 + ((y + 70) / 36) ** 2)) * (z > 30); cu_ = np.where((k > .9) | (y < -190), .10, cu_); yq = -50 - .52 * np.maximum(z, 0) - .08 * np.maximum(-z, 0); hd = sm(-20, 7, y - yq); ne = sm(-205, -140, y); w = s.p.uno(len(W), 'Head') * hd[:, None] + (s.p.uno(len(W), 'neck_01') * ne[:, None] + s.p.uno(len(W), 'spine_03') * (1 - ne)[:, None]) * (1 - hd)[:, None]; return (W, N, T, c, m), w, cu_, np.clip(D[:, 4:], 0, 1)                                                                 # la quijada entera va con la cabeza: el doblez cae en la garganta
        return s.una('cabeza', f_)
    def ojos(s):
        Vo, To, rr = K.globos(); ex, ey, ez, _ = K.OJO; L = []
        for q in (1, -1): n = u_(Vo); c, m = X.ojos(rr); c = c * (1 - .35 * sm(1, 5, Vo[:, 1]))[:, None]; L.append((MM(Vo + [ex * q, ey, ez]), n, To, c, m))
        return Z.cose(L)
    def pelo(s, fino):
        V, N, T, w, t, k, z = P.peinado(fino, cola=COLA); c, m = X.pelo(V, w, t, k, z); V = MM(V); W = np.where((z == 3)[:, None], s.p.cola(V), np.where((z == 2)[:, None], s.p.sueltas(V), s.p.uno(len(V), 'Head'))); return (V, N, T, c, m), W
    def mano(s, l):
        def f_():
            V, N, T, tg, q, D, Pu = Z.mano(s.b, l); c, m = Z.pinta_mano(V, N, T, tg, q, l == 'l', X.PIEL); d, tp = np.full(len(V), 9.0), np.zeros(len(V))
            for i in range(3): a, b_ = Pu[i], Pu[i + 1]; u = np.clip(((V - a) @ (b_ - a)) / ((b_ - a) @ (b_ - a)), 0, 1); e = np.linalg.norm(V - a - (b_ - a) * u[:, None], axis=1); k = e < d; d[k] = e[k]; tp[k] = (i + u[k]) / 3
            de = np.min([np.linalg.norm(V - (A + (B - A) * np.clip(((V - A) @ (B - A)) / ((B - A) @ (B - A)), 0, 1)[:, None]), axis=1) for Q_ in D for A, B in zip(Q_[:-1], Q_[1:])], 0); W = s.p.mano(q, l, np.full(len(V), 9.0)); wt = sm(.024, .012, d) * sm(.06, .34, tp) * (d < de + .002); W *= (1 - wt)[:, None]; W[:, s.b.i[f'thumb_01_{l}']] += wt; cu_ = .5 + 1.4 * sm(.085, .11, q[:, 0]) + .8 * (wt > .3); return (V, N, T, c, m), W, cu_
        return s.una('mano_' + l, f_)
    def bota(s, sg):
        def f_():
            c = Z.bota(s.b, sg); V, N, T, _ = c.malla(.0036, m=3); y = V[:, 1]; an = np.arctan2(V[:, 0] - .077 * sg, V[:, 2] + .02); ar = np.abs(rn(np.stack([np.cos(an) * .9, y * 27 + np.sin(an) * .5, np.sin(an) * .9], 1), 1.0, 180 + sg, 2)); d = (.0052 * (.42 - ar) * sm(.045, .10, y) * sm(.46, .40, y) * (.45 + .55 * sm(.26, .12, y)) + .0010 * rn(V, 60, 183, 2)); V = V + N * d[:, None]; N = C.normales_de(V, T); k_, m = Z.pinta_bota(V, N, T, sg); l = 'l' if sg > 0 else 'r'; W = s.p.cero(len(V)); a = sm(.145, .075, y + .10 * sm(-.02, .06, V[:, 2]) * 0); bo = sm(.038, .092, V[:, 2]) * sm(.10, .06, y); W[:, s.b.i[f'calf_{l}']] = 1 - a; W[:, s.b.i[f'foot_{l}']] = a * (1 - bo); W[:, s.b.i[f'ball_{l}']] = a * bo; return (V, N, T, k_, m), W, C.campo_de(c)
        return s.una(f'bota_{sg}', f_)
    def piezas(s, nivel):
        b, p, R, L = s.b, s.p, s.R, []; fi = FINO[nivel]; de = DE_NIVEL[nivel]; pon = lambda n, m, w, metas, **k: L.append(Pieza(n, m, w, metas, **k)) if metas[de] else None; U = lambda m, h: p.uno(len(m[0]), h)
        m, w, cu_, c2 = s.cabeza(); m = (*m[:3], c2, m[4]) if nivel == 1 else m; pon('cabeza', m, w, (4800, 1900, 700), parte=1, cuida=cu_, color=.030); m = s.ojos(); m = (*m[:3], m[3] * .32, m[4]) if nivel == 1 else m; pon('ojos', m, U(m, 'Head'), (460, 110, 24), parte=1, color=.020); m, w = s.pelo(fi); pon('pelo', m, w, (99999,) * 3, parte=1); m = Z.lazo(MM(np.array([0, -39, -93.0])), v3(0, -.50, -.86)); pon('lazo', m, s.p.cola(m[0]) * .3 + U(m, 'Head') * .7, (200, 70, 0), parte=1)
        # el pecho
        def hombro(V): w = p.columna(V[:, 1]); h = sm(.105, .165, np.abs(V[:, 0])) * sm(1.27, 1.37, V[:, 1]); sg = V[:, 0] > 0; w = w * (1 - h * .75)[:, None]; w[:, b.i['clavicle_l']] += h * .45 * sg; w[:, b.i['clavicle_r']] += h * .45 * ~sg; w[:, b.i['upperarm_l']] += h * .30 * sg; w[:, b.i['upperarm_r']] += h * .30 * ~sg; return w
        ma, ea = capa(R['capa'], fi, 'capa'); mb, eb = capa(R['capucha'], fi, 'capucha')
        m = s.una('vestido', lambda: Z.vestido(s.ct)); m = (*m[:3], m[3] * mez(np.ones(1), .62, sm(1.20, 1.34, m[0][:, 1]) * (1 - np.clip(m[4][:, 3] / .055, 0, 1) * .6)), m[4]); pon('vestido', m, hombro(m[0]), (620, 260, 80), color=.018); m, orl = s.una('chaqueta', lambda: Z.chaqueta(s.ct)); m = s.una('chaqueta_vista', lambda: metida(m, [ea, eb])); pon('chaqueta', m, hombro(m[0]), (1000, 420, 130), color=.018)                                    # la V del pecho, en la sombra del manto
        if fi == 2: m = ribetes([(q, 0) for q in orl], .0030); pon('ribete_chaqueta', m, hombro(m[0]), (300, 0, 0))
        m = Z.grieta(s.ct); pon('grieta', m, p.columna(m[0][:, 1]), (600, 240, 70), a=128, parte=0, color=.0)
        # el cuello, los dos vuelos del manto y sus orillas
        (m, (Pc, Vc, Nc)) = cuello_alto(fi); wc = lambda V: (lambda k: p.uno(len(V), 'spine_03') * (1 - k)[:, None] + p.uno(len(V), 'neck_01') * k[:, None])(.42 * sm(1.46, 1.55, V[:, 1])); pon('cuello', m, wc(m[0]), (800, 420, 150), color=.020); mt_ = lambda V: p.tela(V, 'capa') if s.vuelo else p.manto(V); pon('capa', ma, mt_(ma[0]), (1900, 980, 330), color=.022); pon('capucha', mb, mt_(mb[0]), (1300, 760, 250), color=.022)
        if nivel == 2:
            G_ = Pc; nv = G_.shape[1]; Nq = Nc.reshape(G_.shape); O = [(G_[:, -1], 0), (G_[0], 0), (G_[-1], 0)]; m = ribetes(O, .0030); pon('ribete_cuello', m, wc(m[0]), (460, 0, 0))
            for e in (ea, eb): Xe, Ne, _, n, he, se, hz = e; Xq, hq = Xe.reshape(*n, 3), he.reshape(n); j = np.abs(hq - hz - .003).argmin(1); O = [(Xq[np.arange(n[0]), j] + Ne.reshape(*n, 3)[np.arange(n[0]), j] * .0012, 0), (Xq[0, 3:j[0]], 0), (Xq[-1, 3:j[-1]], 0)]; m = ribetes(O, .0030); pon('ribete_manto', m, mt_(m[0]), (640, 0, 0))
        # la escarcha azul del cuello, y el cordón que cierra el manto
        Vm, Nm = eb[0], eb[1]; m = rayos(Vc, Nc, [((.112, 1.492, .045), .062, 7, (.35, 1, .1))], .0024, 5); pon('rayo_cuello', m, wc(m[0]), (420, 170, 40), a=128, color=.0); m = rayos(Vm, Nm, [((.105, 1.405, .07), .040, 4, (.9, .5, 0)), ((.074, 1.388, .08), .026, 2, (-.2, 1, 0))], .0024, 8); pon('rayo_manto', m, mt_(m[0]), (300, 120, 30), a=128, color=.0)
        x = np.linspace(-.070, .072, 24); Pq = np.stack([x, 1.404 - .007 * np.cos(x / .072 * np.pi / 2), np.full(24, .1)], 1); Pq = Z._pega(Pq, s.ct, .0165); O = [Z.cordon(Pq, .0030, 3), Z.aro(Pq[0] + [-.004, -.004, .003], v3(1, 0, .1), v3(0, 1, 0), .0095, .0105, .0022, 16, 5)]; m = Z.cose(O); pon('broche', m, p.uno(len(m[0]), 'spine_03'), (180, 60, 0))
        # el abrigo, el vestido y las mangas
        m, ab = abrigo(R['abrigo'], fi, b); ab_ = pa_ = lambda V: p.tela(V, 'molde') if s.vuelo else p.falda(V); pon('abrigo', m, ab_(m[0]), (4700, 2620, 880), color=.016); m, _ = pano(R['pano'], fi, m[:3]); pon('paño', m, pa_(m[0]), (1350, 640, 210), color=.016)
        if nivel == 2: Xe, Ne, _, n, he, se = ab; Xq, hq = Xe.reshape(*n, 3), he.reshape(n); m = ribetes([(Xq[i, 4:int((hq[i] > .235).sum())], 0) for i in (0, -1)], .0032); pon('ribete_abrigo', m, ab_(m[0]), (440, 0, 0))
        for l in 'lr': m = sin_tapar(manga(b, R['manga_' + l], l, fi), [ea, eb]); pon('manga_' + l, m, p.tela(m[0], 'manga_' + l) if s.vuelo else p.brazo(m[0], l, .03, True), (1200, 640, 210), color=.016); q = Z.vendas(b, l); pon('vendas_' + l, q, p.brazo(q[0], l), (560, 260, 90), parte=3 if l == 'l' else 5, color=.020); m, w, cu_ = s.mano(l); pon('mano_' + l, m, w, (1350, 560, 150), parte=3 if l == 'l' else 5, cuida=cu_, color=.020)
        q = Z.plumas(b, [16, 30, 64][fi]); me = q[0].reshape(-1, 5, 3).mean(1).repeat(5, 0); pon('plumas', q, p.brazo(me, 'l'), (99999,) * 3, parte=3)
        # la cintura y lo que cuelga
        en = Z.sobre(ab[0], ab[1])
        for n_, m, donde in s.una(f'cintura_{fi}', lambda: Z.cintura(b, s.ct, en, C.campo_de(H.solido(b, brazos=False, falda=True)), fi)):
            q = n_.split('_')[0]; w = p.columna(m[0][:, 1]) if donde is None else (ab_(m[0]) if q == 'cordon' else np.repeat(ab_(en([[donde[0], donde[1]]])[0]), len(m[0]), 0)); pon(n_, m, w, dict(cintura=(2700, 800, 200), libro=(640, 200, 70), bolsa=(420, 170, 56), estuche=(150, 60, 20), cordon=(230, 90, 24))[q], color=.014)
        # las piernas y las botas
        c = Z.piernas(b); V, N, T, _ = s.una('piernas', lambda: c.malla(.007, m=3)); y = V[:, 1]; t = sm(.60, .46, y); w = p.cero(len(V)); sg = V[:, 0] > 0; w[:, b.i['thigh_l']] = sg * (1 - t); w[:, b.i['calf_l']] = sg * t; w[:, b.i['thigh_r']] = ~sg * (1 - t); w[:, b.i['calf_r']] = ~sg * t; Kp = Z.tela_c(V, N, T, Z.c3(.235, .128, .122), Z.c3(.33, .195, .180), Z.c3(.128, .078, .078), 190)                  # calzas granates: si la rodilla roza el abrigo, no se nota
        for l, k, pa in (('l', sg, 6), ('r', ~sg, 8)): Tk = T[k[T].all(1)]; us, inv = np.unique(Tk, return_inverse=True); pon('muslo_' + l, (V[us], N[us], inv.reshape(-1, 3).astype(np.int32), Kp[us], Z.mate(len(us), .82)), w[us], (130, 100, 40), parte=pa)
        for sg, l in ((1, 'l'), (-1, 'r')):
            m, w, campo = s.bota(sg); pon('bota_' + l, m, w, (600, 360, 140), parte=7 if l == 'l' else 9, color=.020); q = Z.correas_bota(b, sg, campo); y = q[0][:, 1]; w = p.cero(len(y)); a = sm(.145, .075, y); w[:, b.i['calf_' + l]] = 1 - a; w[:, b.i['foot_' + l]] = a; pon('correas_' + l, q, w, (240, 90, 0), parte=7 if l == 'l' else 9)
        # la vara, en el sitio de su hueso
        a = b.i['arma']; Ra = qmat(b.QS[a]); me = dict(palo=(560, 210, 60), agarre=(240, 90, 0), aro=(80, 40, 0), contera=(70, 40, 12), nudo=(1700, 480, 130), cuerno=(290, 130, 44), ojos=(30, 20, 8), cristal=(99,) * 3, esquirla=(99,) * 3)
        for n_, m in Z.vara(): m = (m[0] @ Ra.T + b.TS[a], m[1] @ Ra.T, *m[2:]); pon('vara_' + n_, m, U(m, 'arma'), me[n_], parte=11, a=255 if n_ in ('ojos', 'cristal', 'esquirla') else 0, color=.016)
        return L

# ---------------------------------------------------------------- de lo esculpido al archivo
def derecho(V, N, T):
    """Cada cara del lado de su normal: el juego da vuelta la normal según la cara, y al revés la pieza saldría alumbrada por dentro."""
    g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); k = (g * N[T].sum(1)).sum(1) < 0; T = T.copy(); T[k] = T[k][:, ::-1]; return T, float((np.linalg.norm(g, axis=1) * k).sum() / max(1e-12, np.linalg.norm(g, axis=1).sum()))
def cuaja(L, huesos):
    """Cada pieza con los triángulos que le tocan. Da masas de la biblioteca (`j` = lo que va al juego)."""
    O = []
    for q in L: V, N, T, c, m = q.m; T, mal = derecho(V, N, T); (print(f'    {q.nombre}: {mal * 100:.0f} % de las caras venía al revés', flush=True) if mal > .02 else None); c, m = np.broadcast_to(c, (len(V), 3)), np.broadcast_to(m, (len(V), 4)); w = q.w / np.maximum(q.w.sum(1, keepdims=True), 1e-9); o = C.Masa(q.nombre, V, N, T, c, m, pesos=C.mejores(w, np.arange(huesos)), parte=q.parte, meta=q.metas[q.nivel], cuida=q.cuida, color=q.color, borde=q.borde); o.a = q.a; o.cuaja(); j = list(o.j); j[2], _ = derecho(j[0], j[1], j[2]); o.j = tuple(j); O.append(o)
    return O
def oclusion(todas, densas, h=.013, largo=.36, rayos=140):
    """Cuánto cielo ve cada punto de cada nivel, contra lo denso del nivel de cerca."""
    from scipy import ndimage
    P_ = np.concatenate([m.V for m in densas]); a, b_ = P_.min(0) - .12, P_.max(0) + .12; n = np.ceil((b_ - a) / h).astype(int) + 1; S = np.ones(n, bool)
    for m in densas:
        A, B, K_ = m.V[m.T[:, 0]], m.V[m.T[:, 1]], m.V[m.T[:, 2]]; k = max(2, int(np.ceil(np.percentile(np.linalg.norm(B - A, axis=1), 95) / h * 1.5)))
        for i in range(k + 1):
            for j in range(k + 1 - i): q = np.floor((A + (B - A) * i / k + (K_ - A) * j / k - a) / h + .5).astype(int); S[q[:, 0], q[:, 1], q[:, 2]] = False
    G_ = (ndimage.distance_transform_edt(S) * h).astype(np.float64); g = (1 + 5 ** .5) / 2; i = np.arange(rayos) + .5; z = 1 - 2 * i / rayos; r = np.sqrt(1 - z * z); fi = 2 * np.pi * i / g; Di = np.stack([r * np.cos(fi), r * np.sin(fi), z], 1)
    for m in todas: q = list(m.j); ao = np.clip(f._ao(q[0], q[1], G_, a, h, Di, largo), 0, 1); piso = .76 - .40 * X.cuello((q[0] - [0, 1.617, -.003]) * 1000 / 1.1)[0] if m.nombre == 'cabeza' else .76 if m.nombre == 'ojos' else (.72 if m.nombre == 'pelo' else .58 if m.nombre in ('mano_l', 'mano_r') else .32); q[6] = piso + (1 - piso) * ao ** .9 if not m.a else np.ones(len(ao)); m.j = tuple(q)
def escribe(ruta, b, niveles):
    """Los tres niveles en un archivo: puntos propios de cada uno (los colores ya promediados a su tamaño), los índices, y del cuerpo base los huesos, clips y cadenas."""
    B = dict(p=[], n=[], c=[], m=[], i=[], w=[], q=[]); Ts = []; o = 0
    for L in niveles:
        T = []
        for m in L: v, N, t, _, c, mm, ao, I, W, r = m.j; us, inv = np.unique(t, return_inverse=True); k = len(us); B['p'].append(v[us]); B['n'].append(N[us]); B['c'].append(np.concatenate([c[us], ao[us, None]], 1)); B['m'].append(mm[us]); B['i'].append(I[us]); B['w'].append(W[us]); tela = np.array([n.startswith(('tela_', 'pelo_')) for n in b.n]); cu = (W[us] * tela[I[us]]).sum(1); B['q'].append(np.stack([np.full(k, m.parte[0] if len(m.parte) else 0), np.zeros(k), 255 - np.round(cu * 204), np.full(k, m.a)], 1)); T.append(inv.reshape(-1, 3) + o); o += k
        Ts.append(np.concatenate(T))
    V, N, c, M, I, W, Q = (np.concatenate(B[k]) for k in 'pncmiwq'); n = len(V); assert n < 65536, n; z = bytearray(); at = {}
    def pon(x):
        while len(z) % 4: z.append(0)
        a = len(z); z.extend(x); return a
    lo, hi = V.min(0), V.max(0); esc = np.maximum((hi - lo) / 65000, 1e-7); ori = (lo + hi) / 2; q = np.zeros((n, 4), '<i2'); q[:, :3] = np.round((V - ori) / esc); at['position'] = dict(off=pon(q.tobytes()), tipo='i16', esc=[float(x) for x in esc], ori=[float(x) for x in ori]); q = np.zeros((n, 4), 'i1'); q[:, :3] = np.round(u_(N) * 127); at['normal'] = dict(off=pon(q.tobytes()), tipo='i8'); u8 = lambda x: np.round(np.clip(x, 0, 1) * 255).astype('u1'); at['color'] = dict(off=pon(u8(c).tobytes()), tipo='u8'); at['mat'] = dict(off=pon(u8(M).tobytes()), tipo='u8')
    w = np.round(W / W.sum(1, keepdims=True) * 255).astype(int); w[np.arange(n), w.argmax(1)] += 255 - w.sum(1); at['skinIndex'] = dict(off=pon(np.where(w > 0, I, 0).astype('u1').tobytes()), tipo='u8'); at['skinWeight'] = dict(off=pon(w.astype('u1').tobytes()), tipo='u8'); at['parte'] = dict(off=pon(Q.astype('u1').tobytes()), tipo='u8'); lods = [dict(off=pon(T.astype('<u2').tobytes()), n=int(T.size), t='u16') for T in Ts]
    nh = len(b.n); R = qmat(b.QS); inv = np.zeros((nh, 4, 4)); inv[:, :3, :3] = R.transpose(0, 2, 1); inv[:, :3, 3] = -np.einsum('bji,bj->bi', R, b.TS); inv[:, 3, 3] = 1; oi = pon(inv.transpose(0, 2, 1).astype('<f4').tobytes()); clips = []
    for c_, dat in b.clips:
        k = {q: v for q, v in c_.items() if q not in ('off', 'pistas')}; k['off'] = pon(dat.tobytes())
        if c_.get('pistas'): k['pistas'] = [{**{q: v for q, v in p.items() if q not in 'te'}, **{q: pon(b.B[p[q]:p[q] + c_['cuadros'] * 12]) for q in 'te' if q in p}} for p in c_['pistas']]
        clips.append(k)
    RIG = dict(tela_falda=66, tela_manto=105, tela_manga=62); [k.update(rigidez=v) for k in b.J['cadenas'] for q, v in RIG.items() if k['n'].startswith(q)]                 # cuánto se sueltan en el juego: lo grande ya viene en los clips
    [k.update(fija=True) for k in b.J['cadenas'] if k['n'].startswith('tela_falda')]                      # la falda sigue su clip tal cual (ya viene simulada con el viento de la marcha): con el resorte llegaba un cuarto de paso tarde y las rodillas la atravesaban
    J = {**{k: v for k, v in b.J.items() if k not in ('vertices', 'atr', 'lods', 'huesos', 'inv', 'clips')}, 'vertices': n, 'atr': at, 'lods': lods, 'huesos': [dict(n=a, p=int(p), t=[round(float(x), 6) for x in t], q=[round(float(x), 7) for x in q]) for a, p, t, q in zip(b.n, b.p, b.tN, b.qN)], 'inv': oi, 'clips': clips}; j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    while len(z) % 4: z.append(0)
    os.makedirs(os.path.dirname(os.path.abspath(ruta)), exist_ok=True); open(ruta, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(z)); print(f'{ruta}: {n} puntos, triángulos {[len(T) for T in Ts]}, {(len(j) + len(z) + 8) / 1024:.0f} KB', flush=True); return J
def todo(base, salida, tela=None, niveles=(0, 1, 2)):
    t0 = time.time(); h = Heroina(base, tela or os.environ['TMP3D'] + '/tela.npz', os.environ.get('VUELO', os.environ['TMP3D'] + '/vuelo.npz')); O = {}
    for n in (2, 0, 1):
        if n not in niveles: continue
        L = h.piezas(n)
        for q in L: q.nivel = DE_NIVEL[n]
        O[n] = cuaja(L, len(h.b.n)); print(f'nivel {n}: {sum(len(m.j[2]) for m in O[n])} triángulos, {time.time() - t0:.0f} s', flush=True)
    d = O[2] if 2 in O else next(iter(O.values())); oclusion([m for L in O.values() for m in L], d); print(f'oclusión {time.time() - t0:.0f} s', flush=True); return h, O, (escribe(salida, h.b, [O[k] for k in sorted(O)]) if salida else None)
def ficha(ruta, J):
    """La ficha del juego la escribe exportar_heroe.cjs con la base: acá se ponen al día los triángulos, el peso, las cadenas y quién la terminó."""
    import re
    r = f'{RAIZ}/src/mundo3d/cuerpos/{J["id"]}.json'; F = json.load(open(r)); n = [l['n'] // 3 for l in J['lods']]; F.update(nota='La escriben herramientas/acto3d/exportar_heroe.cjs (esqueleto y clips) y heroina.py (la malla y la tela): no tocar a mano.', bytes=os.path.getsize(ruta), triangulos=n, cadenas=J['cadenas'], capsulas=J['capsulas'], vara=J['vara'])
    s = re.sub(r'\[\s+([^\[\]{}]+?)\s+\]', lambda m: '[' + re.sub(r'\s+', ' ', m[1]) + ']', json.dumps(F, ensure_ascii=False, indent=1)); assert json.loads(s) == F; open(r, 'w').write(s + '\n'); print(r, n, flush=True)
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; h, O, J = todo(a[0], a[1])
    if '--ficha' in sys.argv: ficha(a[1], J)
    for n in sorted(O): print(n, {m.nombre: len(m.j[2]) for m in O[n]})
