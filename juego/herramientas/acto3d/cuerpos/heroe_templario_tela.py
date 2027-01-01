"""La tela, la malla y el cuero del templario (1 ene 2027): la cota (mangas, cuello y lo que asoma debajo de la falda), la sobreveste de lino blanco con su cruz pintada a mano, rota en picos hasta media pierna, la capa roja pesada arriba y deshecha en tiras
abajo, los tres cintos cruzados y la lámpara de la vigilia, que es su luz. Lo usa heroe_templario.py.

La capa se suelta en cada clip con el molde de siempre (`tela_capa_a..c`): va cosida a la espalda hasta la cintura, donde la aprieta el cinto de atrás (como en su hoja), y de ahí para abajo vuela. Las tiras van además con dos huesos, `tela_tira_a` y `_b`, como las
de la cazadora (heroina_cazadora_capa.py: `bate` y `ata`)."""
import math, numpy as np
import gente as G, gente_cara as CA, gente_ropa as R, ropero as RO, heroe_alquimista as HA, heroina_cazadora_capa as CP
from gente import C, cu, UNE, QUITA, u_, qmat, qnor, sm, mez, rn, cel, ondas, campo_de, parejo, hondo, c3, dice
from heroe_alquimista import GR, cose, lana, sin_islas, pon, cinta
import heroe_templario_acero as AC
from heroe_templario_acero import n3, ACERO, LATON, CUERO, NEGRO, SANGRE, SANGRE_C, BARRO, ROJO, OXIDO, acera, clavos, parejos, en_linea, cuerito, pinta_laton, pinta_acero, ribete
LINO = (c3(.478, .456, .416), c3(.682, .658, .608), c3(.224, .206, .184)); PANO = (c3(.232, .108, .098), c3(.352, .186, .164), c3(.092, .045, .042)); FORRO = (c3(.262, .196, .156), c3(.420, .328, .262), c3(.104, .072, .060)); COTA, COTA_C = (.84, .50, .36), (.72, .56, .48); MALLA = .17; BARRO_GRIS = c3(.196, .186, .172)      # (MALLA: en `mat.pasa` de un metal, la marca de que es cota: de cerca el juego le dibuja las anillas, cota_glsl.ts)
# ================================================================ la cota de malla
def anillada(G_, s0, dentro, abierta=False, tonos=COTA_C):
    """Una rejilla (columnas dobles x filas x 3) vestida de cota. Da V, N, T, K, M y (columna, fila)."""
    V, N, T, K, M, J = RO.anillas(G_, s0, tonos, dentro); n, m = G_.shape[0] // 2, G_.shape[1]; I = np.repeat(np.arange(n), m)
    if abierta: d = I[T].max(1) - I[T].min(1); T = T[d <= 1]
    L_ = C.normales_de(V, T); L_ = L_ * np.sign((L_ * N).sum()); N = u_(N + L_ * .9)                      # (jugando, cada fila apenas acostada para su lado: si no, de lejos son rayas de cebra)
    if tonos is COTA_C: N = C.normales_de(V, T); N = N * np.sign((N * (V - (V.mean(0) if dentro is None else np.asarray(dentro, float)))).sum())      # (de cerca las anillas las dibuja el juego: la malla va lisa)
    M = np.array(M); M[:, 1] = np.maximum(M[:, 1], .62); M[:, 2] = MALLA; return V, N, T, K, M, I, J
def pinta_cota(V, N, T, s0, claro=1.0):
    """Cota sobre una malla cualquiera (lo que casi no se ve: el costado, las piernas)."""
    n1, n2, n4 = rn(V, 7, s0, 3), rn(V, 60, s0 + 1, 2), rn(V * [1, 2.2, 1], 34, s0 + 2, 2); cv = hondo(V, N, T, 4); k = (.54 + .12 * n1 + .20 * n2 + .12 * n4) * claro; k = k * (1 - .55 * sm(.47, .30, cv)); ox = sm(.3, .7, n1 + .3 * n2); K = mez(np.clip(k, .06, .9)[:, None] * n3(1.0, .99, .97), OXIDO * .8, .45 * ox); return np.clip(K, 0, 1), np.stack([.46 + .2 * ox, .78 - .16 * ox, 0 * k + MALLA, 0 * k], 1), cv, n1
def cota(p, M):
    """Las mangas hasta la muñeca, el cuello enrollado, el costado que se ve por la sisa de la sobreveste y las calzas."""
    e, c = p.e, p.c; r_ = RO.Ropero(p, M); w = p.w; F = M.campo('tb', .0225, .035)
    for l, s in (('l', 1), ('r', -1)):
        def manga(fi):
            n, paso = ((11, .0335), (16, .0250))[fi]; A = [RO.vuelta(r_, 'upperarm', t, s, F, 2 * n)[0] for t in np.linspace(-.20, .97, 22)] + [RO.vuelta(r_, 'lowerarm', t, s, F, 2 * n)[0] for t in np.linspace(.05, .93, 15)]; P = np.stack(A, 1); m = int(round(np.median(np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1)) / (paso * e))) + 1; V, N, T, K, Mm, I, J = anillada(RO.filas(P, m), p.s0 + 520 + s, None, tonos=COTA_C if fi else COTA); o = c.m('upperarm', (0, .5, 0), s); q = V - o; ax = c.giro_m('upperarm', s)[:, 1]; q = q - (q @ ax)[:, None] * ax
            if (q * N).sum() < 0: N, T = -N, T[:, ::-1]
            pl = .0026 * rn(V, 15, p.s0 + 525, 2) * e; return V + N * pl[:, None], N, G.derecho(V, N, T), K, Mm, p.carne_pesos(V, M.masa('tb', .0225), RO.ARMS + ['spine_03'])
        p.cercas[f'cota_manga_{l}'] = manga(1); p.mete(f'cota_manga_{l}', *manga(0), 9999, 0, GR['propio_torso'], piso=.44, liviana=.34)
    def cuello(fi):
        n, m = ((15, 9), (27, 17))[fi]; a = np.linspace(0, 2 * math.pi, 2 * n + 1)[:-1]; FC = M.campo('t', .040, .06); pf = np.array([(.0700, 1.538), (.0800, 1.560), (.0905, 1.561), (.0985, 1.546), (.0985, 1.528), (.1060, 1.512), (.1230, 1.496), (.1400, 1.482)]); L = []
        for r, y in C.curva(np.c_[pf, 0 * pf[:, :1]], 24)[:, :2]:
            k = sm(1.56, 1.50, y); L.append(np.array([w('spine_03', (math.sin(t) * r * 1.05, y - (.046 - .012 * k) * max(0, math.cos(t)) - .004 * (1 - math.cos(t)) * 0, -.022 + math.cos(t) * r * (1.0 if math.cos(t) > 0 else .96))) for t in a]))
        for j in range(15, len(L)): d, Nn = FC(L[j]); L[j] = L[j] + Nn * np.maximum(.004 - d, 0)[:, None]
        V, N, T, K, Mm, I, J = anillada(RO.filas(np.stack(L, 1), m), p.s0 + 540, w('spine_03', (0, 1.50, -.02)), tonos=COTA_C if fi else COTA); q = V - w('spine_03', (0, 1.49, -.02)); W = p.torso_pesos(V, M.masa('t')); k = (.55 * sm(1.515, 1.560, (V[:, 1] / e)))[:, None]; W = W * (1 - k) + p.tabla(len(V), neck_01=1.0) * k; V = V + N * (.0030 * e * np.sin(I * 2.4 + J * 1.7))[:, None]; return V, N, G.derecho(V, N, T), K, Mm, W
    p.cercas['cota_cuello'] = cuello(1); p.mete('cota_cuello', *cuello(0), 9999, 0, GR['propio_torso'], piso=.44, liviana=.40)
    pc = lambda V, N, T, tg, s0: pinta_cota(V, N, T, s0); jo = lambda l: p.J(f'upperarm_{l}')
    def lado_(V, tg): x = np.abs(V[:, 0] - p.J('spine_02')[0]); return np.minimum.reduce([x - (.070 + .095 * sm(1.38, 1.46, V[:, 1] / e)) * e, V[:, 1] - 1.150 * e, 1.414 * e + .12 * sm(.245, .285, np.abs(V[:, 0])) - V[:, 1]])                                                                                      # (del hombro para arriba lo tapan el cuello de paño y la hombrera: con malla ahí, al bajar el brazo salía por encima del paño)
    cose(p, 'cota_costado', lambda c: M.masa('tb', .0220, .05, 0, en=c), 300, 'propio_torso', 545, h=.0062, pinta=pc, corta=lambda V, tg: np.minimum(lado_(V, tg), (.16 - np.maximum(HA.a_lo(p, V, 'upperarm', 'lowerarm'), 0)) * .28), pesos='mangas', piso=.44, liviana=.30, fina=1.4)
    def calzas(c):
        M.masa('p', .0125, .045, 0, en=c); c.huevo(w('pelvis', (0, .940, -.018)), n3(.150, .098, .124) * e, p.c.giro_w('pelvis'), k=.06)
    cose(p, 'calzas', calzas, 420, 'propio_piernas', 548, h=.0064, pinta=pc, pesos=RO.LEGS, corta=lambda V, tg: np.minimum(w('pelvis', (0, .960, 0))[1] - V[:, 1], (.42 - HA.a_lo(p, V, 'calf', 'foot')) * .4), piso=.44, liviana=.34, fina=1.2)
def sangrado(V, x, y, s0, fuerza=1.0):
    """Sangre vieja sobre el lino: salpicaduras, manchas que corrieron hacia abajo."""
    return AC.sangre_en(V, x, y, s0, fuerza, .36)                                                      # (la hoja lo tiene salpicado de arriba abajo, menudo y corrido)
def lino(V, N, T, s0, cv=None, mugre=.55):
    """Lino grueso blanco sucio: el hilo, la grasa en lo hondo, las manchas de treinta años."""
    K, Mm, cv, n1 = lana(V, N, T, LINO, s0, gasto=.60); n2, a = rn(V, 31, s0 + 21, 2), rn(V * [1, .5, 1], 9, s0 + 22, 3); K = mez(K, LINO[2] * [1.18, 1.06, .96], mugre * sm(.10, .55, a + .3 * n2)); K = mez(K, c3(.52, .44, .35), .34 * sm(.15, .6, -a + .35 * n2)); pi = cel(V, 46, s0 + 23); K = mez(K, c3(.33, .255, .20), .60 * sm(.30, .12, pi[:, 0]) * (pi[:, 2] > .55)); return K, Mm, cv, n1
def mancha(p, nombre, m, g, K, meta, alza, uv=None, W=None):
    """Sangre seca con su orilla, encima de una tela ya cosida (solo en el nivel de cerca: de lejos basta con el color de la tela)."""
    V, N, T = m; A = [N, K] + ([RO.en_vuelta(uv)] if uv is not None else [W]); V, T, N, K, B = C.recorta(V + N * alza, T, g, *A); V, T, N, K, B = sin_islas(V, T, N, K, B, minimo=.004); N = u_(N); a = C.Masa('x', V, N, T, np.clip(K, 0, 1), AC.SECA, C.uno(len(V), 0), 0, 0, 1.0, meta, None, .02, 1.0, 60.0); a.cuaja(); j = a.j; from scipy.spatial import cKDTree; B = B[cKDTree(V).query(j[0])[1]]; Mm = np.tile([*map(float, AC.SECA)], (len(j[0]), 1))
    if uv is not None: q = RO.de_vuelta(B); e_ = RO.cuelga(p, nombre, j[0][:3], j[1][:3], np.array([[0, 1, 2]], np.int32), j[4][:3], Mm[:3], 9999, uv=q[:3], grupo=GR['propio_torso'], piso=.6, liviana=1.0, nivel=2); p.cercas[nombre] = (j[0], j[1], j[2], j[4], Mm, q, 'tela')
    else: e_ = p.mete(nombre, j[0][:3], j[1][:3], np.array([[0, 1, 2]], np.int32), j[4][:3], Mm[:3], B[:3], 9999, 0, GR['propio_torso'], piso=.6, liviana=1.0, nivel=2); p.cercas[nombre] = (j[0], j[1], j[2], j[4], Mm, B)
    return e_
def chorreada(p, nombre, m, g, meta, s0, uv=None, W=None):
    """Los golpes que se ven jugando, encima de una tela ya cosida: una capa con su orilla (ver `AC.golpes_en`)."""
    V, N, T = m; A = [N, AC.parda(V, g, s0)] + ([RO.en_vuelta(uv)] if uv is not None else [W]); V, T, N, K, B = C.recorta(V + N * .0030, T, g, *A); Mm = AC.SECA; k = dict(grupo=GR['propio_torso'], piso=.62, liviana=.42, color=.03, borde=70.0, fina=2.2)
    return RO.cuelga(p, nombre, V, u_(N), T, np.clip(K, 0, 1), Mm, meta, uv=RO.de_vuelta(B), **k) if uv is not None else p.mete(nombre, V, u_(N), T, np.clip(K, 0, 1), Mm, B, meta, parte=0, **k)
GOLPES_TORSO = ((-.118, 1.352, .030, (.004, .125, .0085), (-.016, .070, .0065)), (.126, 1.255, .035, (-.004, .120, .0090), (.020, .065, .0065)), (-.050, 1.150, .020, (0, .055, .0065)), (.098, 1.405, .016, (0, .050, .006)))
GOLPES_FALDA = ((-.155, .830, .036, (.004, .175, .0090), (-.021, .090, .0070)), (.205, .770, .044, (-.012, .205, .0100), (.019, .120, .0075), (.033, .060, .0065)), (.085, .610, .025, (0, .115, .0075)), (-.300, .665, .040, (.010, .150, .0090), (-.017, .085, .0070)), (.395, .850, .030, (0, .200, .0085)), (-.480, .720, .046, (.010, .170, .0095), (-.020, .080, .0070)), (.560, .640, .035, (0, .120, .0085)), (-.070, .520, .020, (0, .070, .0065)))
def sobreveste(p, M):
    """El cuerpo de la sobreveste: sin mangas, la sisa honda, la tela que se abomba por encima del cinto. La cruz, encima, descascarada."""
    e, w = p.e, p.w; gw = p.c.giro_w; jo = {l: p.J(f'upperarm_{l}') for l in 'lr'}; R3 = gw('spine_03')
    def esculpe(c):
        M.masa('t', .0330, .075, 0, en=c); c.huevo(w('spine_01', (0, 1.096, .010)), n3(.184, .052, .158) * e, gw('spine_01'), k=.05); c.huevo(w('spine_03', (0, 1.330, .030)), n3(.150, .110, .130) * e, R3, k=.05); c.huevo(w('spine_03', (0, 1.53, .016)), n3(.122, .074, .120) * e, R3, k=.010, op=QUITA, tag=4)
        for s in (1, -1): c.cap(w('spine_03', (.100, 1.436, -.020), s), w('clavicle', (.170, 1.452, -.034), s), .046 * e, .040 * e, k=.05)
    def corta(V, tg): q = [RO.fuera_de(V, jo[l] + R3 @ n3(.055 * s, -.045, .004) * e, n3(.112, .150, .104) * e, R3) for l, s in (('l', 1), ('r', -1))]; zz = (V - w('spine_03', (0, 1.44, -.02))) @ R3[:, 2] / e; return np.minimum.reduce([V[:, 1] - (M.yc - .016 * e), w('spine_03', (0, 1.452, 0))[1] + .030 * e * sm(-.02, .08, zz) - .030 * e * sm(.0, -.10, zz) - V[:, 1], *q])
    def mueve(V, N, tg):
        y = V[:, 1] / e; a = np.arctan2(V[:, 0] - p.J('spine_01')[0], V[:, 2] - p.J('spine_01')[2]); fr = np.cos(a * 15 + 1.8 * np.sin(a * 2.0 + .7) + 9 * (y - 1.1)) + .5 * np.cos(a * 27 + 2.0); V = V + N * (.0058 * e * fr * sm(1.20, 1.085, y) * sm(1.02, 1.05, y))[:, None]; q = rn(np.stack([V[:, 0] * 13 + V[:, 1] * 5 * np.sign(V[:, 0]), V[:, 1] * 3.4, V[:, 2] * 6], 1), 1, p.s0 + 561, 2); return V + N * (.0052 * e * q * sm(1.12, 1.22, y))[:, None]
    def pinta(V, N, T, tg, s0):
        K, Mm, cv, n1 = lino(V, N, T, s0, None, .80); su = rn(V * [1, .6, 1], 13, s0 + 41, 3); K = mez(K, LINO[2] * [1.16, 1.14, 1.12], .62 * sm(-.02, .50, su + .5 * sm(1.18, 1.06, V[:, 1] / e) - .15)); K = mez(K, LINO[2], .45 * sm(1.10, 1.045, V[:, 1] / e)); K[tg == 4] = LINO[2] * .6; return K, Mm, cv, n1
    V0, W0, c = cose(p, 'sobreveste', esculpe, 1150, 'propio_torso', 560, h=.0050, pinta=pinta, corta=corta, mover=mueve, pesos='torso', piso=.58, liviana=.36, color=.045, fina=1.44, pliega=lambda c: [(w('spine_01', (.02, 1.06, .0)), w('spine_02', (.05, 1.20, .0)), .170, .0055, .046, .7), (w('spine_02', (.06, 1.22, .03)), w('clavicle', (.150, 1.42, .03), 1), .090, .0050, .044, .8), (w('spine_02', (.06, 1.22, .03), -1), w('clavicle', (.150, 1.42, .03), -1), .090, .0050, .044, .8)])
    m = p.L[-1]; X = np.zeros((len(m.V), p.nb)); np.put_along_axis(X, np.asarray(m.I, int), np.asarray(m.W), 1); sg = sangrado(m.V, m.V[:, 0], m.V[:, 1], p.s0 + 563) * (m.N[:, 2] > -.2); mancha(p, 'sangre_torso', (m.V, m.N, m.T), (sg - .62 + .30 * rn(m.V, 70, p.s0 + 569, 2)) * .02, mez(*AC.PARDA, sm(-.2, .6, rn(m.V, 34, p.s0 + 571, 2))), 450, .0026, W=X); fr = (m.N[:, 2] > .05); chorreada(p, 'golpes_torso', (m.V, m.N, m.T), np.where(fr, AC.golpes_en(m.V, m.V[:, 0], m.V[:, 1], p.s0 + 573, GOLPES_TORSO), -1.0), 260, p.s0 + 575, W=X); q = (m.V - w('spine_02', (0, 1.300, 0))) @ gw('spine_02') / e; x, y = q[:, 0], q[:, 1]; ax, ay = np.abs(x), np.abs(y); L = np.where(y > 0, .132, .176); ro = rn(m.V, 34, p.s0 + 565, 2)
    ve = np.minimum(.0205 + .030 * (ay / L) ** 2.0 - ax, L - ay); ho = np.minimum(.0205 + .029 * (ax / .130) ** 2.0 - ay, .130 - ax); g = np.maximum(ve, ho) + .0016 * ro; g = np.where(m.N[:, 2] > .1, g, -1); g = np.minimum(g, (.50 - rn(m.V, 19, p.s0 + 566, 3) - .2 * ro) * .045); K = mez(ROJO[0], ROJO[1], np.clip(.30 + .55 * rn(m.V, 12, p.s0 + 567, 3) + .35 * ro, 0, 1)); K = mez(K, ROJO[2], .55 * sm(.1, .55, -rn(m.V * [3, 1, 3], 22, p.s0 + 568, 2)));  Mm = np.tile([.90, 0, .08, 0.0], (len(K), 1)); V, T, N, K, Mm, W = C.recorta(m.V + m.N * .0019, m.T, g, m.N, K, Mm, X); V, T, N, K, Mm, W = sin_islas(V, T, N, K, Mm, W, minimo=.01); p.mete('cruz', V, u_(N), T, np.clip(K, 0, 1), Mm, W, 190, 0, GR['propio_torso'], piso=.62, liviana=.40, color=.02, borde=70.0, fina=2.5); return V0, W0, c
def ribete_cuello(p, M, V0, W0, c):
    """La tira de cuero con tachas que sujeta la capa, de broche a broche, por encima de la sobreveste."""
    e = p.e; F = campo_de(c); wf = R.cose_de(p, V0, W0); P_ = [('spine_03', -.126, 1.486, .060), ('spine_03', -.098, 1.462, .100), ('spine_03', -.052, 1.440, .135), ('spine_03', 0, 1.430, .150), ('spine_03', .052, 1.440, .135), ('spine_03', .098, 1.462, .100), ('spine_03', .126, 1.486, .060)]
    def hace(fi):
        V, T, u, y, q, N, t = cinta(p, P_, F, .030 * e, .0015 * e, (15, 33)[fi], (2, 3)[fi], .0014, False, grueso=.0048 * e); O = [(V, T, cuerito(V, p.s0 + 570, CUERO, .5 * (np.abs(y) > .9)), (.60, 0, .02, 0), 45, wf)]; i = parejos(q, .024 if fi else .055); O += [(*x, wf) for x in clavos(en_linea(q + N * .0052 * e, i), en_linea(N, i), .0046 * e * (1 if fi else 1.3), .0036 * e, fi)]
        for j in (1, -2):                                                                                # los broches: un disco de latón con su cruz hundida
            o = q[j] + N[j] * .0060 * e; B = C.u_rot(N[j], .0); v, _, t_ = C.torno([(0, .0085), (.0100, .0078), (.0165, .0050), (.0205, .0052), (.0220, 0)] if fi else [(0, .0090), (.0165, .0060), (.0220, 0)], (8, 20)[fi]); v = v * 1.08 * e @ B.T + o; O.append((v, t_, *pinta_laton(v, 572, 1.0, .3), 50, wf))
        return O
    acera(p, 'tira_capa', hace, 'propio_torso', 10, piso=.60, liviana=.42)

# ================================================================ lo que cuelga de la cintura
def faldas(p, M):
    """La sobreveste de la cintura para abajo: abierta adelante, rota en picos largos, con barro y sangre vieja en el ruedo. Por la raja se ve la cota."""
    e = p.e; r_ = RO.Ropero(p, M); q = r_.falda('sobreveste',   .360 * e, .262, 10, .026, g=.034, off=.012, nu=132, nv=40, dado=8, cadera=.010, sobre=.006); t = R.Tela(q, 2, arrugas=.0060, s0=p.s0 + 5); CP.pliegues(t, 13, .0150 * e, 43, .02, .16); V, u, v, h, s_ = t.V, t.u, t.v, t.h, t.s; a = np.where(u > .5, u - 1, u); la = s_.max(); rg = rn(np.stack([np.cos(u * 6.283) * 4, np.sin(u * 6.283) * 4, h * 9], 1), 1.3, 41, 2); g = h - R.filo(s_, 15, .120, .235, .22) - R.filo(s_, 27, .040, .075, .10) - .012 * rg - .016 * np.maximum(0, rn(np.stack([s_ * 1.0, h * .07, 0 * h], 1), 95, 42, 2)) * sm(.20, .0, h)
    g = np.minimum(g, np.abs(a) * la - (.020 + .052 * sm(.0, .8, v)) + .007 * rg); r = np.random.default_rng(12)
    for x, al, an in ((.145, .27, .020), (.36, .30, .024), (.50, .36, .034), (.66, .26, .020), (.865, .28, .020)): g = np.minimum(g, (np.abs(u - x - .008 * np.sin(h * 24 + x * 40)) * la - an * np.clip(1 - h / al, 0, 1)) + np.where(h < al, 0, 1.0))
    ag = cel(np.stack([s_ * 9, h * 8, 0 * h], 1), 1, 51); g = np.minimum(g, (ag[:, 0] - .15 - .16 * rg) * .10 + np.where((ag[:, 2] > .86) & (h < .36) & (h > .10), 0, 1.0))
    K, Mm, cv, n1 = lino(V, t.N, t.T, p.s0 + 580, t.cv, .65); ca = sm(.016, .003, g); ma_ = rn(V * [1, .45, 1], 17, p.s0 + 588, 3); ba = sm(.50, .04, h + .14 * rg + .22 * ma_); K = mez(K, LINO[2] * [1.02, 1.04, 1.06], .68 * sm(-.14, .42, ma_ - 1.0 * h + .28)); K = mez(K, BARRO_GRIS * (1 + .25 * rg)[:, None], .82 * ba); K = mez(K, LINO[1] * [.90, .88, .84], .60 * ca * (1 - .6 * ba)); K = K * (1 - .25 * sm(.06, .0, v))[:, None]
    Mm = np.broadcast_to(Mm, (len(V), 4)); V1, T1, N1, K1, M1, uv = C.recorta(V, t.T, g, t.N, K, Mm, RO.en_vuelta(np.stack([u, v], 1))); uv = RO.de_vuelta(uv); V1, T1, N1, K1, M1, uv = sin_islas(V1, T1, N1, K1, M1, uv, minimo=.01); qs = np.c_[uv]; u1 = uv[:, 0]; a1 = np.where(u1 > .5, u1 - 1, u1); sg1 = sangrado(V1, a1 * la, V1[:, 1], p.s0 + 583); mancha(p, 'sangre_falda', (V1, u_(N1), T1), (sg1 - .66 + .30 * rn(V1, 70, p.s0 + 587, 2)) * .02, mez(*AC.PARDA, sm(-.2, .6, rn(V1, 34, p.s0 + 589, 2))), 520, .0022, uv=uv); chorreada(p, 'golpes_falda', (V1, u_(N1), T1), AC.golpes_en(V1, a1 * la, V1[:, 1], p.s0 + 577, GOLPES_FALDA), 420, p.s0 + 579, uv=uv); RO.cuelga(p, 'falda_lino', V1, u_(N1), T1, np.clip(K1, 0, 1), M1, 1460, uv=uv, grupo=GR['propio_torso'], piso=.58, liviana=.36, color=.040, borde=44.0, fina=1.35)
    def malla_(fi):                                                                                    # la cota de abajo: solo lo que deja ver la raja, con su última vuelta de otro metal
        n, m = ((13, 15), (20, 23))[fi]; U = np.linspace(-.170, .170, 2 * n)[:, None] + np.zeros((1, m)); Vv = np.linspace(.015, .640, m)[None] + np.zeros((2 * n, 1)); P = R.lee(t, t.V - t.N * .0150 * e, U.ravel(), Vv.ravel()).reshape(2 * n, m, 3); from scipy.ndimage import gaussian_filter1d as gf; P = gf(P, (1.6, 3.2)[fi], axis=0, mode='nearest'); V, N, T, K, Mm, I, J = anillada(P, p.s0 + 590, p.w('pelvis', (0, .8, -.05)), True, COTA_C if fi else COTA); uv = np.stack([np.interp((2 * I + J % 2) % (2 * n), np.arange(2 * n), np.linspace(-.170, .170, 2 * n)) % 1.0, np.linspace(.015, .640, m)[J]], 1); K = K * (1 - .28 * sm(.08, 0, uv[:, 1]))[:, None]; K = np.where((J >= m - 1 - fi)[:, None], LATON[0] * (.8 + .5 * K.mean(1, keepdims=True)), K); return V, N, G.derecho(V, N, T), np.clip(K, 0, 1), Mm, uv
    V, N, T, K, Mm, uv = malla_(1); p.cercas['cota_falda'] = (V, N, T, K, Mm, uv, 'tela'); V, N, T, K, Mm, uv = malla_(0); RO.cuelga(p, 'cota_falda', V, N, T, K, Mm, 9999, uv=uv, grupo=GR['propio_torso'], piso=.46, liviana=.36); return t
def sobre_falda(t, us, vc, ancho, alza, nx, alisa=5, ej=None, denso=0):
    """Una correa apoyada sobre la falda: por dónde va (u y v de cada lugar), cuánto mide (m) y cuánto sale. Da la grilla (n x nx x 3), hacia afuera y su uv."""
    from scipy.ndimage import gaussian_filter1d as gf, maximum_filter1d as mx
    us, vc = np.asarray(us, float), np.asarray(vc, float); al = t.baja.max(); cer = abs(us[-1] - us[0]) > .98; mo = 'wrap' if cer else 'nearest'; x = np.linspace(-.5, .5, nx); U = np.repeat(us[:, None], nx, 1); Vv = np.clip(vc[:, None] + x[None] * ancho / al, 0, 1); P = R.lee(t, t.V, U.ravel(), Vv.ravel()).reshape(len(us), nx, 3); S = gf(P, alisa, axis=0, mode=mo); ej = n3(np.median(t.V[:, 0]), 0, np.median(t.V[:, 2])) if ej is None else np.asarray(ej, float) * [1, 0, 1]; N = u_((S - ej) * [1, 0, 1]); d = np.maximum(((P - S) * N).sum(2), 0).max(1)
    if denso:                                                                                            # (entre un lugar y el siguiente también hay dobleces: se miran todos, o la tela se come la correa a los lados)
        k = np.linspace(0, len(us) - 1, (len(us) - 1) * denso + 1); z = np.linspace(-.5, .5, 7); i = np.arange(len(us)); D = R.lee(t, t.V, np.repeat(np.interp(k, i, us)[:, None], 7, 1).ravel(), np.clip(np.interp(k, i, vc)[:, None] + z[None] * ancho / al, 0, 1).ravel()).reshape(len(k), 7, 3); a = (z + .5) * (nx - 1); b = np.minimum(a.astype(int), nx - 2); S2 = S[:, b] + (S[:, b + 1] - S[:, b]) * (a - b)[None, :, None]
        for q in i: c = np.abs(k - q) <= 1.3; d[q] = max(d[q], ((D[c] - S2[q][None]) * N[q, :1][None]).sum(2).max())
    d = gf(mx(d, 2 * alisa + 1, mode=mo), alisa * .6, mode=mo); return S + N * (d + alza)[:, None, None], N, np.stack([U % 1.0, Vv], 2)
def cintos(p, M, t):
    """El cinto ancho de la hebilla, los dos que se cruzan y caen a las caderas, el que aprieta la capa por atrás, las puntas que cuelgan y la lámpara."""
    e = p.e; al = t.baja.max(); wf = lambda V: p.altura_pesos(V); F = M.campo('tp', .030, .04); up = n3(0, 1, 0); pa = p.panos['falda']; tela = lambda uv: pa.pesos(uv[..., 0].ravel(), uv[..., 1].ravel(), p)
    def ancho_(fi):
        n = (26, 42)[fi]; P, D, th = C.cerco(p.c, F, 'spine_01', 1.046, n, off=.0030); x = np.linspace(-1, 1, (2, 4)[fi]); Ax = u_(np.cross(D, np.roll(P, -1, 0) - np.roll(P, 1, 0))); Ax = Ax * np.sign(Ax[:, 1].mean()); w = .0295 * e; X = np.stack([P + Ax * w * a + D * (.0078 - .0016 * a * a) * e for a in x] + [P + Ax * w * a for a in (1, -1)], 1); m = X.shape[1]; X = np.concatenate([X, X[:, :1]], 1); V = X.reshape(-1, 3); T = C.caras(n, m + 1, cerrada=True)[1]; T = T if (C.normales_de(V, T).reshape(n, m + 1, 3)[:, :len(x)].mean(1) * D).sum() > 0 else T[:, ::-1]; V, T = AC.suelda(V, T); q = np.abs((V[:, 1] - np.interp(np.arctan2(V[:, 0] - p.J('pelvis')[0], V[:, 2] - p.J('pelvis')[2]) % 6.2832, np.r_[th, 6.2832], np.r_[P[:, 1], P[0, 1]])) / w); O = [(V, T, cuerito(V, p.s0 + 600, CUERO, .6 * sm(.80, 1.0, q)) * (1 - .35 * sm(.10, .04, np.abs(q - .74)) * fi)[:, None], (.56, 0, .02, 0), 45, wf)]; f_ = D[0]; x_ = u_(np.cross(up, f_)); o = P[0] + f_ * .0105 * e; B = np.stack([x_, np.cross(f_, x_), f_], 1); O += [(*z, wf) for z in pon(HA.hebilla(.066 * e, .070 * e, .0058 * e, fi, ACERO[0] * 1.15), o, B)]
        if fi: i = parejos(P, .046, True); O += [(*z, wf) for z in clavos(en_linea(P + D * .0076 * e, i, True), en_linea(D, i, True), .0036 * e, .0026 * e, 1)]; v, t_ = C.extruye(np.array([(-.007, -.032), (.007, -.032), (.007, .032), (-.007, .032)]) * e, .0052 * e); O.append((pon([(v, 0)], o + x_ * .050 * e, B)[0][0], t_, CUERO[0] * .95, (.56, 0, .02, 0), 45, wf))
        return O
    acera(p, 'cinto', ancho_, 'propio_cinto', 10, piso=.58, liviana=.44)
    def cruzados(fi):
        O = []; n = (30, 48)[fi]; us = np.linspace(0, 1, n + 1)
        for k, (s, alza) in enumerate(((1, .0085), (-1, .0135))):
            vc = (.050 + .098 * (.5 - .5 * np.cos(us * 2 * math.pi)) * 0 + (.060 - .088 * s * np.sin(us * 2 * math.pi)) * e) / al; X, N, uv = sobre_falda(t, us, np.maximum(vc, .012), .036 * e, alza * e, (2, 4)[fi], (2, 5)[fi]); n_, m = X.shape[:2]; X2 = np.concatenate([X[:, :1] - N[:, :1] * .004 * e, X, X[:, -1:] - N[:, -1:] * .004 * e], 1); uv2 = np.concatenate([uv[:, :1], uv, uv[:, -1:]], 1); V = X2.reshape(-1, 3); T = C.caras(n_, m + 2)[1]; T = T if (C.normales_de(V, T) * np.repeat(N[:, :1], m + 2, 1).reshape(-1, 3)).sum() > 0 else T[:, ::-1]; xx = np.tile(np.r_[1, np.abs(np.linspace(-1, 1, m)), 1], n_); O.append((V, T, cuerito(V, p.s0 + 605 + k, CUERO, .5 * (xx > .9)) * .96, (.58, 0, .02, 0), 45, tela(uv2))); me = X.mean(1); i = parejos(me, .072 if fi else .15); iu = en_linea(uv.mean(1) * [1, 1] + [0, 0], i); iu[:, 0] = (i / n) % 1.0; O += [(*z, tela(np.repeat(iu[j:j + 1], len(z[0]), 0))) for j, z in enumerate(clavos(en_linea(me, i) + en_linea(N[:, 0], i) * .0006, en_linea(N[:, 0], i), .0050 * e * (1 if fi else 1.25), .0036 * e, fi))]
            j = int(round((.155 if s > 0 else .845) * n)); o, f_ = me[j], N[j, 0]; x_ = u_(me[(j + 1) % n] - me[j - 1]); O += [(*z, tela(np.tile([us[j], vc[j]], (len(z[0]), 1)))) for z in pon(HA.hebilla(.042 * e, .046 * e, .0044 * e, fi), o + f_ * .0024 * e, np.stack([x_, np.cross(f_, x_), f_], 1))]
        for u0, l, w_, v0 in ((.170, .200, .030, .150), (.205, .135, .024, .140), (.822, .165, .030, .150)):          # las puntas que cuelgan de las caderas
            vs = v0 * e / al + np.linspace(0, l * e / al, (4, 10)[fi]); U = u0 + np.linspace(-.5, .5, 3)[None] * (w_ * np.r_[np.ones(len(vs) - 1), .35])[:, None] * e / t.s.max() + .004 * np.sin(vs * 30)[:, None]; Vv = np.repeat(vs[:, None], 3, 1); P = R.lee(t, t.V, U.ravel(), Vv.ravel()).reshape(len(vs), 3, 3); Nn = u_(R.lee(t, t.N, np.full(len(vs), u0), vs) * [1, .2, 1]); from scipy.ndimage import gaussian_filter1d as gf; P = gf(P, .8, axis=0, mode='nearest') + Nn[:, None] * n3(.0070, .0095, .0070)[None, :, None] * e; V = P.reshape(-1, 3); T = C.caras(len(vs), 3)[1]; T = T if (C.normales_de(V, T) * np.repeat(Nn, 3, 0)).sum() > 0 else T[:, ::-1]; W = tela(np.stack([U, Vv], 2)); O.append((V, T, cuerito(V, p.s0 + 612 + int(u0 * 99), CUERO), (.60, 0, .02, 0), 60, W))
        return O
    acera(p, 'cintos_cruzados', cruzados, 'propio_cinto', 10, piso=.58, liviana=.42)
    # ---- la lámpara de la vigilia: la última que quedó encendida en la capilla de su orden. Cuelga del cinto cruzado, a su derecha
    u0, v0 = .880, .135 * e / al; a = R.lee(t, t.V, np.array([u0]), np.array([v0]))[0]; f_ = u_(R.lee(t, t.N, np.array([u0]), np.array([v0]))[0] * [1, 0, 1]); a = a + f_ * .020 * e; x_ = u_(np.cross(up, f_)); B = np.stack([x_, up, f_], 1); ce = a + n3(0, -.125, 0) * e + f_ * .004 * e; p.esq.cadena('cuelga_lampara', 'pelvis', np.array([a, ce])); p.cuelgan['cuelga_lampara'] = dict(rigidez=260, peso=2.0, viento=.04, freno=.36); p.esq.agrega('luz_lampara', 'cuelga_lampara_1', a + B @ n3(0, -.088, 0) * e, qnor(cu.qdem(B)))
    acera(p, 'lampara', lambda fi: [(*q, 'cuelga_lampara_1') for q in pon([(np.asarray(v) * e, *r) for v, *r in lampara(fi)], a, B)], 'propio_cinto', 10, piso=.74, liviana=.5)
def lampara(fi):
    """Una linternita de hierro: la argolla, el techo con su cruz calada, cuatro barrotes, el vidrio ámbar con la llama adentro y el plato."""
    O = []; HI = (c3(.340, .310, .280), c3(.66, .60, .52), c3(.12, .10, .085)); Y = lambda s, x: (lambda v: v)(x)
    def tor(pf, n, K, M, ang=60): v, _, t = C.torno(pf, n); O.append((v, t, K(v) if callable(K) else K, M, ang))
    hierro = lambda v: mez(HI[0], HI[1], np.clip(.35 + .7 * rn(v, 90, 640, 2), 0, 1)); MH = (.46, .80, 0, 0); n = (6, 12)[fi]
    for k in range(3 if fi else 1): a = np.linspace(0, 2 * math.pi, (6, 12)[fi] + 1)[:-1]; P = np.stack([np.cos(a) * .0058 * (k % 2 == 0), -.006 - .0115 * k + np.sin(a) * .0085, np.cos(a) * .0058 * (k % 2 == 1)], 1) if fi else np.array([(0, .002, 0), (0, -.018, 0), (0, -.040, 0)]); v, _, t, _ = C.tubo_malla(P, .0019 if fi else .0024, (5, 3)[1 - fi], abierto=not fi); O.append((v, t, HI[0] * 1.1, MH, 70))
    tor([(0, -.034), (.0055, -.036), (.0075, -.044), (.0210, -.056), (.0262, -.060), (.0262, -.063)] if fi else [(0, -.034), (.0080, -.044), (.0262, -.060)], n, hierro, MH); tor([(.0255, -.108), (.0262, -.112), (.0180, -.119), (.0060, -.124), (0, -.126)] if fi else [(.0262, -.108), (.0180, -.119), (0, -.126)], n, hierro, MH)
    v, _, t = C.torno([(.0172, -.062), (.0200, -.074), (.0205, -.090), (.0180, -.108)] if fi else [(.0185, -.061), (.0205, -.086), (.0185, -.109)], n); k = np.exp(-((v[:, 1] + .092) / .017) ** 2)[:, None]; O.append((v, t, mez(c3(.72, .30, .10), c3(1.0, .74, .36), k[:, 0]), np.concatenate([0 * k + .25, 0 * k, 0 * k + .2, .30 + .62 * k], 1), 180))
    for j in range(4): a = math.pi / 4 + j * math.pi / 2; v, _, t, _ = C.tubo_malla(np.array([(math.cos(a) * .0232, y, math.sin(a) * .0232) for y in (-.060, -.110)]), .0021 if fi else .0026, (5, 3)[1 - fi]); O.append((v, t, HI[0], MH, 70))
    return O

# ================================================================ la capa
AROS = (((0, .95, -.060), (0, .20, -.170), .150, .205), ((.080, .90, -.040), (.345, .16, -.070), .140, .215), ((-.080, .90, -.040), (-.345, .16, -.070), .140, .215))      # los que la tienen abierta: de dónde a dónde (en la pelvis) y su gordo
def _bulto(p, M, g=.060):
    e, w = p.e, p.w; L = []
    for h, y in (('spine_01', 1.06), ('spine_02', 1.18), ('spine_03', 1.30), ('spine_03', 1.40)): a, b, x = M.lado(y, 0), M.lado(y, 180), (M.lado(y, 90) + M.lado(y, -90)) / 2; r_ = (a + b) / 2; x = max(0.0, x - r_); z = (a - b) / 2 - .012; L.append((h, w(h, (-x, y, z)), w(h, (x, y, z)), r_ + g * .62, r_ + g * .62))
    L.append(('spine_03', w('spine_03', (0, 1.44, -.030)), w('neck_01', (0, 1.53, -.018)), .105 * e, .092 * e))
    for l, s in (('l', 1), ('r', -1)): a, b, d = (p.J(f'{x}_{l}') for x in ('upperarm', 'lowerarm', 'hand')); L += [(f'clavicle_{l}', w('clavicle', (.070, 1.450, -.034), s), a, .070 * e + g * .5, M.r('upperarm', .10, s) + g), (f'upperarm_{l}', a, b, M.r('upperarm', .12, s) + g, M.r('upperarm', .95, s) + g * .8), (f'lowerarm_{l}', b, b + (d - b) * .85, M.r('lowerarm', .10, s) + g * .8, M.r('lowerarm', .85, s) + g * .6)]
    i = len(L); L += [('pelvis', w('pelvis', a), w('pelvis', b), ra * e, rb * e) for a, b, ra, rb in AROS]; return CP.BajoManto(p, L + RO._bulto(p, M, .030, True), [i, i + 1, i + 2])
ATADA = (.335, .30)                                                                                    # hasta qué v la sujeta el cinto de atrás, y cuánto a cada lado del medio
def molde(p, M):
    """La capa que se suelta en cada clip (queda en `p.panos['capa']`: la que se ponga del ropero sale de la misma)."""
    if 'capa' in p.panos: return p.panos['capa']
    e = p.e; b = M.masa('t', .050, .08)
    for a, z, ra, rb in AROS: b.cap(p.w('pelvis', a), p.w('pelvis', z), (ra + .004) * e, (rb + .004) * e, k=.06)
    X, u, v, m = R.molde_manto(p, p.w('neck_01', (0, 1.500, 0))[1], .104 * e, ([0, 100, 140, 180], [1.46 * e, 1.46 * e, 1.44 * e, 1.42 * e]), .27, 120, 120, 8, .026, 72, 46, z0=p.w('neck_01', (0, 1.50, -.020))[2], cae_=.030, campo=campo_de(b), off=.010, desde=.24); at = lambda u, v: (v < .055) | ((v < ATADA[0]) & (np.abs(u - .5) < ATADA[1] * (1 - .15 * sm(.1, .3, v)))); X = R.suelta(X, m, False, np.where(at(u, v), 1.0, 0), b.tabla(), .010, cuadros=50, viento=(0, 0, -.35))
    pa = RO.Capa(p, 'capa', X, m, False, .055, lambda V: p.torso_pesos(V, M.masa('t')), {'abc'[i]: (q, [.22, .48, .73, .98]) for i, q in enumerate((.13, .5, .87))}, 'spine_03', _bulto(p, M), off=.014, abre=.32, aire=.2402, forma=2.0, suelto=at)
    for a, u0 in (('a', .26), ('b', .74)): N = pa.en(np.array([u0, u0]), np.array([.66, .985]), pa.X0); nom = f'tela_tira_{a}'; p.esq.cadena(nom, f'tela_capa_{"a" if a == "a" else "c"}_2', N); p.cuelgan[nom] = dict(rigidez=60, peso=1.1, viento=.45, freno=.4, fija=True)
    return pa
def pinta_pano(V, N, T, s0, tonos=PANO, cv=None):
    K, Mm, cv, n1 = lana(V, N, T, tonos, s0, gasto=.80); a, b = rn(V * [1, .6, 1], 7, s0 + 31, 3), rn(V, 26, s0 + 32, 2); K = mez(K, tonos[2] * 1.1, .68 * sm(.06, .5, a + .35 * b)); K = mez(K, tonos[1], .40 * sm(.14, .5, -a + .4 * b)); return K, Mm, cv, n1
def capa(p, M):
    """Las dos capas del mismo molde: la roja, pesada, con sus pliegues en U entre los hombros y deshecha de la rodilla para abajo, y el forro pardo, que asoma por los rotos y entre las tiras."""
    e = p.e; pa = molde(p, M); ha = (p.Tp[p.post.i['spine_02']] + p.Tp[p.post.i['pelvis']]) / 2 * n3(1, 0, 1)
    for nom, de, tonos, n, dado, nace, acaba, al, desde, meta, liv, pi, k in (('capa_roja', .008, PANO, 19, 71, (.24, .66), (.0, .27), .021, .012, 1460, .34, .54, dict(vaiven=.040, sale=.024, corre=.07)), ('capa_forro', -.016, FORRO, 23, 84, (.18, .52), (.02, .34), .016, .33, 700, .34, .48, dict(vaiven=.046, sale=.028, corre=.10))):
        ro = de > 0; t = R.Tela(RO.Caida('capa', pa.X.copy(), pa.n0, False), 3, .0080, p.s0 + dado, hacia=ha); CP.pliegues(t, 9 if ro else 11, al * e, 37 + (not ro) * 9, .30, .62); x = 2 * t.u - 1
        if ro: f_ = t.baja / e - .16 * (1 - x ** 2) ** 1.5; u_f = (np.abs(np.sin(f_ * 26 + 1.2 * np.sin(x * 2.2 + .6))) ** .7 - .6) * sm(.02, .10, t.baja) * sm(.42, .20, t.baja) * sm(1.0, .70, np.abs(x)); t.V = t.V + t.N * (.0085 * e * u_f)[:, None]
        t.V = t.V + t.N * (de * e * sm(.05, .30, t.v))[:, None]; N2 = C.normales_de(t.V, t.T); t.N = N2 * np.sign((N2 * t.N).sum(1).mean()); ro and cinto_capa(p, t); g, canto, V, uv = CP.tiras(t, n, dado, [q * e for q in nace], [q * e for q in acaba], **k); V0, h, s_ = t.V, t.h, t.s; K, Mm, cv, n1 = pinta_pano(V0, t.N, t.T, p.s0 + 340 + dado, tonos); rg = rn(V0, 30, p.s0 + 341, 2)
        la = np.minimum(s_, s_.max() - s_); bo = la - .003 + .005 * rg - .020 * np.maximum(0, np.sin(h * 17 + dado)) ** 9 * sm(1.0, .8, h); g = np.minimum(np.minimum(g, bo), t.v - desde - .012 * rg * (not ro)); canto = np.minimum(canto, bo); ce = cel(np.stack([s_ * 8, h * 7, 0 * h], 1), 1, 47 + dado); ag = (ce[:, 0] - .16 - .05 * rg) * .10 + np.where((ce[:, 2] > (.66 if ro else .80)) & (h < .74) & (h > .16), 0, 1.0); g = np.minimum(g, ag); canto = np.minimum(canto, np.where(ag < .5, ag, 1))
        K = mez(K, tonos[1] * (1.10 if ro else 1.0), .70 * sm(.0135, .0025, canto) * (.55 + .45 * sm(-.3, .3, rg))); lo, hi = rn(V0 * [1, .30, 1], 15, p.s0 + 371 + dado, 3), rn(np.stack([s_ * 74, h * 5.5, 0 * h], 1), 1, p.s0 + 372 + dado, 2); K = mez(K, tonos[1] * [1.22, 1.42, 1.48], .58 * sm(.02, .42, hi + .5 * lo) * sm(.66, .22, h)); K = mez(K, BARRO * [.94, .98, 1.02], .86 * sm(.06, .40, .34 - h + .62 * lo + .20 * rg)); K = mez(K, BARRO * [1.26, 1.30, 1.34], .72 * sm(.02, .24, .13 - h + .34 * lo + .14 * hi)); K = mez(K, BARRO * 1.5, .5 * sm(.10, .40, rn(V0, 40, p.s0 + 373, 2)) * sm(.40, .06, h)); ma = rn(V0, 21, p.s0 + 360 + dado, 3) + .45 * rn(V0, 62, p.s0 + 361 + dado, 2); K = mez(K, c3(.215, .135, .105), .50 * sm(.20, .55, ma) * sm(1.0, .25, h)); K = mez(K, SANGRE * .8, .5 * sm(.22, .5, rn(V0, 6.5, p.s0 + 343, 3)) * sm(.75, .25, h)); K = K * (1 - .22 * sm(.05, .0, t.v))[:, None]
        V, T, N, K, Mm, uv = C.recorta(V, t.T, g, t.N, K, np.broadcast_to(Mm, (len(V), 4)), uv); V, T, N, K, Mm, uv = sin_islas(V, T, N, K, Mm, uv, minimo=.02); N2 = C.normales_de(V, T); N = N2 * np.sign((N2 * N).sum(1))[:, None]; RO.cuelga(p, nom, V, u_(N), T, np.clip(K, 0, 1), Mm, meta, 'capa', uv, grupo=GR['propio_torso'], piso=pi, liviana=liv, color=.016, borde=46.0, fina=1.35 if ro else 1.0)
def cinto_capa(p, t):
    """El cinto que le aprieta la capa contra la espalda, como en la hoja: va por encima del paño, con su hebilla y su punta."""
    e = p.e; pa = p.panos['capa']; tela = lambda uv: pa.pesos(uv[..., 0].ravel(), uv[..., 1].ravel(), p)
    def hace(fi):
        n, m = (19, 33)[fi], (2, 3)[fi]; us = np.linspace(.045, .955, n); vc = (.455 + .046 * np.linspace(-1, 1, n)) * e / t.baja.max(); X, N, uv = sobre_falda(t, us, vc, .036 * e, .0060 * e, m, (1, 2)[fi], p.J('spine_01'), 8); X = np.concatenate([X[:, :1] - N[:, :1] * .005 * e, X, X[:, -1:] - N[:, -1:] * .005 * e], 1); uv2 = np.concatenate([uv[:, :1], uv, uv[:, -1:]], 1); V = X.reshape(-1, 3); T = C.caras(n, m + 2)[1]; T = T if (C.normales_de(V, T) * np.repeat(N[:, :1], m + 2, 1).reshape(-1, 3)).sum() > 0 else T[:, ::-1]; L = [(V, T, cuerito(V, p.s0 + 620, CUERO), (.58, 0, .02, 0), 45, tela(uv2))]; me = X[:, 1:-1].mean(1)
        j = int(np.abs(us - .37).argmin()); x_ = u_(me[j + 1] - me[j - 1]); f_ = N[j, 0]; w = lambda u, v: (lambda z: tela(np.tile([u, v], (len(z), 1)))); L += [(*z, w(us[j], vc[j])) for z in pon(HA.hebilla(.046 * e, .050 * e, .0046 * e, fi), me[j] + f_ * .0030 * e, np.stack([x_, np.cross(f_, x_), f_], 1))]; i = parejos(me, .036 if fi else .12); L += [(*z, w(float(np.interp(i[q], np.arange(n), us)), float(np.interp(i[q], np.arange(n), vc)))) for q, z in enumerate(clavos(en_linea(me, i) + en_linea(N[:, 0], i) * .0006, en_linea(N[:, 0], i), .0044 * e * (1 if fi else 1.3), .0032 * e, fi))]
        P = np.array([me[j] - x_ * (.030 + .012 * q) * e + n3(0, -.150 * q, 0) * e + f_ * .0060 * e for q in np.linspace(0, 1, (4, 8)[fi])]); V, _, T = C.correa(P, np.tile(f_, (len(P), 1)), x_, np.linspace(.030, .024, len(P)) * e, .0046 * e, False); L.append((V, T, cuerito(V, p.s0 + 622, CUERO), (.58, 0, .02, 0), 45, w(us[j], vc[j]))); return L
    acera(p, 'cinto_capa', hace, 'propio_torso', 10, piso=.58, liviana=.42)
def por_debajo(p, nom, sobre, cuanto=.016, cerca=.040):
    """Lo que de `nom` quede encima de `sobre`, o a menos de `cuanto` de salirse, se mete debajo (en la de jugar y en la de cerca): las dos piezas van con huesos distintos y al bajar el brazo la de abajo asomaba en astillas."""
    from scipy.spatial import cKDTree
    A = next(m for m in p.L if m.nombre == sobre); kd = cKDTree(A.V)
    def f(V, N): d, i = kd.query(V); s = ((V - A.V[i]) * A.N[i]).sum(1); return V - N * (np.maximum(s + cuanto * p.e, 0) * sm(.05, .40, (N * A.N[i]).sum(1)) * sm(cerca, cerca * .6, d))[:, None]
    for m in p.L:
        if m.nombre == nom: m.V = f(m.V, m.N)
    if nom in p.cercas: q = list(p.cercas[nom]); q[0] = f(q[0], q[1]); p.cercas[nom] = tuple(q)
def cuello_capa(p, M):
    """La capa junta alrededor del cuello: un rollo de paño con sus dobleces, de broche a broche por la nuca, entre la cota y las crestas de las hombreras."""
    e, w = p.e, p.w; HB = [((.106, 1.478, .088), (.132, 1.505, .040), (.128, 1.528, -.030), (.080, 1.545, -.098), (0, 1.548, -.128)), ((.118, 1.466, .082), (.150, 1.490, .030), (.150, 1.512, -.045), (.096, 1.524, -.118), (0, 1.520, -.150)), ((.112, 1.452, .092), (.160, 1.470, .020), (.168, 1.486, -.055), (.112, 1.492, -.132), (0, 1.486, -.166)), ((.094, 1.492, .078), (.116, 1.522, .034), (.108, 1.546, -.030), (.066, 1.562, -.088), (0, 1.565, -.112))]; ra = [(.0130, .0220, .0250, .0240, .0230), (.0140, .0230, .0270, .0270, .0260), (.0120, .0200, .0250, .0260, .0260), (.0090, .0140, .0170, .0180, .0170)]
    def esculpe(c):
        for P, r in zip(HB, ra):
            for s in (1, -1): c.tubo([w('spine_03', q, s) for q in P], np.array(r) * e, k=.0065)
    wt = lambda V: (lambda W: W)(parejo(p.carne_pesos(V, M.masa('tb'), ['spine_03', 'clavicle_l', 'clavicle_r', 'neck_01']), np.zeros((0, 3), int), 0))
    cose(p, 'cuello_capa', esculpe, 430, 'piel_torso', 600, h=.0046, pinta=lambda V, N, T, tg, s0: pinta_pano(V, N, T, s0), pesos=wt, piso=.56, liviana=.36, fina=1.60, pliega=lambda c: [(w('spine_03', (.105, 1.46, .09), s), w('spine_03', (.10, 1.53, -.09), s), .075, .0045, .022, .9) for s in (1, -1)])
    por_debajo(p, 'cota_cuello', 'cuello_capa')

# ================================================================ la capa que se ponga (ropero.py la corta; acá, lo que la hace suya)
def rompe(p, t, la, K):
    """La capa que se ponga también es la de él: pesada, con los pliegues hondos y el ruedo deshecho en tiras de treinta años, con algún agujero. Se pinta en gris como todo el ropero."""
    e = p.e; CP.pliegues(t, 9, .018 * e, 37, .30, .62); N2 = C.normales_de(t.V, t.T); t.N = N2 * np.sign((N2 * t.N).sum(1).mean()); g, canto, V, _ = CP.tiras(t, 15, 71, [.17 * e, .50 * e], [0, .19 * e], vaiven=.030, sale=.016, corre=.05); h, s_ = t.h, t.s; rg = rn(V, 30, p.s0 + 641, 2); bo = la - .003 + .005 * rg; g = np.minimum(g, bo); ce = cel(np.stack([s_ * 8, h * 7, 0 * h], 1), 1, 118); ag = (ce[:, 0] - .16 - .05 * rg) * .10 + np.where((ce[:, 2] > .78) & (h < .70) & (h > .18), 0, 1.0); g = np.minimum(g, ag)
    ce_ = np.minimum(np.minimum(canto, bo), np.where(ag < .5, ag, 1)); hi = rn(np.stack([s_ * 74, h * 5.5, 0 * h], 1), 1, p.s0 + 642, 2) + .5 * rn(V * [1, .3, 1], 15, p.s0 + 643, 3); K = mez(K, RO.gris(np.full(len(K), .72)), np.clip(.62 * sm(.0135, .0025, ce_) + .40 * sm(.02, .42, hi) * sm(.66, .22, h), 0, .9)); return g, K, V
def junta_cuello(r, c, F):
    """Se le junta en los hombros como la suya: un rollo de paño con sus dobleces, bajo y ancho, encima de lo que lleve. Da la línea de broche a broche por la nuca."""
    p, e, w = r.p, r.e, r.p.w; HB = [((.100, 1.470, .100), (.140, 1.500, .040), (.142, 1.526, -.034), (.090, 1.545, -.104), (0, 1.549, -.132)), ((.112, 1.456, .096), (.166, 1.480, .026), (.172, 1.502, -.050), (.112, 1.518, -.124), (0, 1.518, -.156)), ((.106, 1.442, .102), (.178, 1.456, .012), (.190, 1.474, -.062), (.130, 1.486, -.140), (0, 1.484, -.176))]; ra = [(.0110, .0180, .0210, .0205, .0200), (.0120, .0210, .0240, .0240, .0235), (.0100, .0180, .0220, .0225, .0225)]; L = []
    for P, q in zip(HB, ra):
        Q = RO.curva(np.array([w('spine_03', x, 1) for x in P] + [w('spine_03', x, -1) for x in P[-2::-1]]), 15); q = np.interp(np.linspace(0, 1, 15), np.linspace(0, 1, 9), (*q, *q[-2::-1])) * e
        for _ in range(6): d, n = F(Q)[:2]; Q = Q + n * np.maximum(q * .70 - d, 0)[:, None]                 # apoyado en lo más gordo que pueda llevar
        c.tubo(Q, q, k=.0065); L.append(Q)
    return L[1]
RO.ROTA['templario'], RO.CUELLO['templario'] = rompe, junta_cuello
