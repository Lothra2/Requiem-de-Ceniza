"""El camello de Sahrim (acto 2 en 3D, 28 dic 2026): canela oscuro con la lana casi negra en la giba, el cuello y los hombros, el morro pálido y la manta a rayas. Echado rumia, camina de costado a costado (las dos patas de un lado juntas),
carga fardos, cántaros y una alfombra enrollada, y muerto queda tendido como en las Dunas.
    $PY camello.py ver | clips <nombres|todos> [az] | exportar | comprobar      ('misma' no lo vuelve a esculpir)
Grupos: 1 la carga, 2 la cabezada con borlas y el cencerro, 4 el pelo canela, 5 el pelo pardo casi negro.
"""
import sys, math, numpy as np
import comun_bestias as cb, marchas as ma, comun_alimanas as al, sahrim_bestias as sb
from sahrim_bestias import Barro, v3, uni, sua, mez, rx, ry, rz, gr, ru, hexa, capa, tono, UP, PI2, S, o, esp
ID = 'camello'; ALTO = 2.12
C = {k: hexa(v) for k, v in dict(pelo='#7a4f2e', lomo='#482a18', claro='#c49c6c', lana='#2e1a0f', lana2='#5b3820', hondo='#1a0e08', pelo_b='#4a3224', lomo_b='#241811', claro_b='#8f7356', lana_b='#120c09', lana2_b='#35251b', callo='#6f6257', casco='#2b211a', carne='#7a3a34', ojo='#1c0f07', manta='#6e2318', manta2='#b8a074', manta3='#24506a', soga='#8f7146', palo='#5a3a20', cuero='#6a4022', saco='#97794b', saco2='#5c4528', barro='#a9603a', barro2='#6b3520', alfombra='#5c1c22', oro='#8f6c36', borla='#7f2a1b', borla2='#3f6f78').items()}
J = {k: np.array(v, float) for k, v in dict(pelvis=(0, 1.36, -.62), lomo_2=(0, 1.40, -.42), lomo_3=(0, 1.43, -.15), lomo_4=(0, 1.42, .14), lomo_5=(0, 1.34, .42), cuello_1=(0, 1.22, .62), cuello_2=(0, 1.13, .84), cuello_3=(0, 1.24, 1.05), cuello_4=(0, 1.52, 1.18), cabeza=(0, 1.86, 1.23), quijada=(0, 1.80, 1.29), oreja=(.072, 1.945, 1.19),
    esc=(.10, 1.42, .38), hum=(.165, 1.14, .54), rad=(.170, .96, .345), man=(.165, .50, .415), ded=(.165, .115, .395), pun=(.165, .03, .47), fem=(.145, 1.28, -.64), tib=(.200, .97, -.455), met=(.170, .55, -.745), dtr=(.165, .115, -.705), ptr=(.165, .03, -.62)).items()}
COLA = [v3(0, 1.27, -.87), v3(0, 1.10, -.945), v3(0, .92, -.950), v3(0, .72, -.935)]
def esqueleto():
    E = cb.Esqueleto(); q = J; [E.pon(a, b, q[a]) for a, b in zip(('pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3', 'cuello_4', 'cabeza', 'quijada'), (None, 'pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5', 'cuello_1', 'cuello_2', 'cuello_3', 'cuello_4', 'cabeza'))]; E.fin[E['quijada']] = v3(0, 1.72, 1.56)
    [E.pon(f'cola_{i + 1}', 'pelvis' if i == 0 else f'cola_{i}', COLA[i], fin=COLA[i + 1]) for i in range(3)]
    for l, m in (('l', v3), ('r', esp)):
        E.pon('oreja_' + l, 'cabeza', m(q['oreja'])); [E.pon(n, p, m(q[a]), fin=m(q[b])) for n, p, a, b in ((f'pata_d{l}_1', 'lomo_5', 'esc', 'hum'), (f'pata_d{l}_2', f'pata_d{l}_1', 'hum', 'rad'), (f'pata_d{l}_3', f'pata_d{l}_2', 'rad', 'man'), (f'pata_d{l}_4', f'pata_d{l}_3', 'man', 'ded'), (f'dedos_d{l}', f'pata_d{l}_4', 'ded', 'pun'), (f'pata_t{l}_1', 'pelvis', 'fem', 'tib'), (f'pata_t{l}_2', f'pata_t{l}_1', 'tib', 'met'), (f'pata_t{l}_3', f'pata_t{l}_2', 'met', 'dtr'), (f'pata_t{l}_4', f'pata_t{l}_3', 'dtr', 'ptr'))]
    for l, m in (('l', v3), ('r', esp)): sb.cadena_de(E, 'cuelga_borla' + l, 'cabeza', m((.055, 1.80, 1.36)), (0, -1, 0), .20, 2); sb.cadena_de(E, 'tela_fleco' + l, 'lomo_3', m((.335, 1.05, .02)), (0, -1, 0), .30, 2)
    sb.cadena_de(E, 'cuelga_cencerro', 'cuello_3', (0, 1.13, 1.10), (0, -1, 0), .20, 2); sb.cadena_de(E, 'cuelga_cantaro', 'lomo_4', (.40, 1.20, .30), (0, -1, 0), .42, 2); return E.cerrar()

# ------------------------------------------------------------------ el barro
def cuerpo(b):
    b.perfil([(-.93, 1.27, 1.15, 1.20, .035, 2, 2), (-.86, 1.36, 1.02, 1.18, .140, 2, 2), (-.70, 1.43, .97, 1.17, .215, 2, 2), (-.48, 1.47, .985, 1.17, .235, 2, 2), (-.22, 1.49, .93, 1.15, .280, 2, 2), (.06, 1.49, .87, 1.13, .300, 2, 2), (.30, 1.46, .84, 1.11, .270, 2, 2), (.50, 1.38, .85, 1.09, .205, 2, 2), (.64, 1.28, .94, 1.09, .125, 2, 2), (.72, 1.18, 1.02, 1.10, .05, 2, 2)], k=.06)
    b.huevo((0, 1.56, -.13), (.165, .30, .31), rx(gr(-6)), k=.14); b.huevo((0, 1.83, -.10), (.075, .10, .12), k=.12); b.huevo((0, 1.45, .36), (.10, .09, .20), k=.10)      # la giba y la cruz
    b.tubo([(0, 1.20, .50), (0, 1.11, .76), (0, 1.17, 1.00), (0, 1.43, 1.155), (0, 1.76, 1.205)], (.205, .150, .118, .098, .088), k=.07); b.tubo([(0, 1.06, .62), (0, .98, .80), (0, 1.03, .96), (0, 1.22, 1.13)], (.085, .075, .062, .045), k=.08)      # el cuello en S, con su papada
    b.huevo((0, .845, .35), (.10, .045, .13), k=.04); b.huevo((.150, 1.16, .43), (.085, .24, .165), rz(gr(-4)), k=.07, par=True); b.hueso(J['hum'] + v3(-.01, .04, -.04), J['rad'], .105, .080, k=.06, par=True); b.hueso(J['rad'], J['man'] + v3(0, .06, 0), .076, .046, k=.04, par=True); b.huevo(J['man'], (.058, .078, .062), k=.03, par=True)
    b.huevo((.150, 1.14, -.62), (.105, .26, .20), k=.08, par=True); b.lonja(J['fem'], J['tib'], .150, .098, (1, 0, 0), .72, k=.07, par=True); b.hueso(J['tib'], J['met'] + v3(0, .05, .02), .088, .046, k=.05, par=True); b.huevo(J['met'] + v3(0, .01, -.01), (.050, .075, .060), k=.03, par=True); b.hueso((.150, 1.05, -.36), (.185, .97, -.43), .05, .07, k=.06, par=True)
    for a, c in (('man', 'ded'), ('met', 'dtr')): b.hueso(J[a], J[c], .044, .040, k=.025, par=True); b.huevo(J[c] + v3(0, 0, .01), (.050, .052, .055), k=.02, par=True)
    for c in ('pun', 'ptr'): b.huevo(J[c] * [1, 0, 1] + v3(0, .040, -.012), (.082, .042, .112), k=.02, par=True); b.hueso(J[c] * [1, 0, 1] + v3(0, .06, -.07), J[c] * [1, 0, 1] + v3(0, .05, .03), .050, .050, k=.03, par=True); b.tubo([J[c] * [1, 0, 1] + v3(0, .09, .04), J[c] * [1, 0, 1] + v3(0, .02, .105)], (0, 0), op='surco', am=.020, k=.016, par=True)
    # la cabeza: larga, la ceja que tapa el sol y el labio partido que cuelga
    b.huevo((0, 1.875, 1.235), (.082, .088, .110), k=.04); b.huevo((0, 1.930, 1.215), (.050, .045, .070), k=.05); b.hueso((0, 1.865, 1.30), (0, 1.800, 1.545), .073, .050, k=.045); b.huevo((0, 1.785, 1.590), (.050, .048, .060), k=.03); b.huevo((.018, 1.752, 1.625), (.030, .036, .036), k=.02, par=True); b.huevo((.066, 1.905, 1.300), (.028, .022, .050), rx(gr(12)), k=.02, par=True); b.huevo((.076, 1.872, 1.318), (.018, .017, .024), k=.012, op='-', par=True); b.huevo((.052, 1.840, 1.300), (.034, .05, .07), k=.03, par=True)
    b.tubo([(.030, 1.822, 1.598), (.041, 1.812, 1.566), (.038, 1.800, 1.545)], (0, 0), op='surco', am=.016, k=.010, par=True); b.tubo([(0, 1.80, 1.655), (0, 1.735, 1.640)], (0, 0), op='surco', am=.018, k=.012); b.lonja((0, 1.742, 1.36), (0, 1.728, 1.62), .06, .05, (0, 1, 0), .30, k=.012, op='-')
def quijada(b): b.hueso((0, 1.790, 1.29), (0, 1.728, 1.535), .046, .032, k=.03); b.huevo((0, 1.712, 1.575), (.036, .030, .046), k=.02); b.huevo((.046, 1.815, 1.275), (.018, .045, .045), k=.03, par=True)
def pinta(pe, lo, cl, la, l2):
    def f(V, N, hon):
        x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]; n1, n2, n3 = ru(V, 3, 3, 1), ru(V, 11, 3, 4), ru(V * [1, .35, 1], 38, 2, 9); c = capa(tono(len(V), pe), lo, np.clip(.85 * sua(.1, .9, N[:, 1]) + .5 * n1, 0, 1)); gi = sua(1.46, 1.62, y + .05 * n2) * sua(.25, .05, np.abs(z + .12) - .12) * (z < .6); cu = sua(.42, .60, z) * sua(1.70, 1.45, y) * sua(1.16, 1.02, y - .9 * np.maximum(0, z - .9)) ; ho = sua(1.10, 1.34, y) * sua(.62, .50, np.abs(z - .42) + .4) * sua(.09, .18, x)
        c = capa(c, la, .92 * np.clip(gi + .85 * cu + .55 * ho + .3 * n2 * (gi > .1), 0, 1)); c = capa(c, l2, .5 * np.clip(gi + cu, 0, 1) * sua(-.1, .4, n3)); aba = sua(.0, -.7, N[:, 1]) * sua(.75, .95, y) * (z < .7); c = capa(c, cl, .75 * aba); c = capa(c, cl, .55 * sua(.62, .30, y) * sua(.10, .2, y)); mo = sua(1.40, 1.56, z) * (y > 1.6); c = capa(c, cl, .85 * mo); c = capa(c, cl, .6 * sua(.05, .025, np.linalg.norm((V * [0, 1, 1] + np.stack([x, 0 * x, 0 * x], 1) - v3(.07, 1.872, 1.318)) * [1, 1, .8], axis=1) - .012) * (y > 1.7))
        c = capa(c, C['callo'], .85 * (sua(.075, .05, np.linalg.norm(V * [0, 1, 1] - v3(0, .52, .45), axis=1)) + sua(.87, .84, y) * sua(.12, .08, np.abs(z - .35)) * (x < .1))); c = capa(c, C['casco'], sua(.055, .025, y)); c = capa(c, C['hondo'], .8 * np.clip(-hon * 1.4, 0, 1)); c = capa(c, cl, .20 * np.clip(hon, 0, 1)); return np.clip(c * (1 + .16 * n3 + .08 * n2)[:, None], 0, 1), np.stack([.86 - .10 * mo, 0 * y, .05 + 0 * y, 0 * y], 1)
    return f
def cinta(E, V, H, W):
    """La panza no es de las patas: por dentro queda más cerca del antebrazo que del lomo, y al echarse la jalaba por debajo de la arena. Lo que una pata agarra lejos de su hueso pasa al lomo que tiene encima."""
    n = len(E); D = np.zeros((len(V), n)); np.add.at(D, (np.arange(len(V))[:, None].repeat(H.shape[1], 1), H), W); LO = ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5']; zs = np.array([(E.pos(a)[2] + E.pos(b)[2]) / 2 for a, b in zip(LO, LO[1:] + ['cuello_1'])]); u = np.interp(V[:, 2], zs, range(5)); i = np.minimum(u.astype(int), 3); f = u - i; caen = np.zeros(len(V))
    for b, q in enumerate(E.n):
        if q[:4] not in ('pata', 'dedo'): continue
        r0, r1 = {'1': (.24, .34), '2': (.13, .23), '3': (.11, .18), '4': (.10, .17), 'l': (.16, .24), 'r': (.16, .24)}[q[-1]]; a, e = E.a[b], np.asarray(E.fin[b] if E.fin[b] is not None else E.a[b], float); k = np.clip(((V - a) @ (e - a)) / max(1e-9, (e - a) @ (e - a)), 0, 1); d = np.linalg.norm(V - a - k[:, None] * (e - a), axis=1); g = D[:, b] * (1 - sua(r1, r0, d)); D[:, b] -= g; caen += g
    for w, j in ((1 - f, i), (f, i + 1)): np.add.at(D, (np.arange(len(V)), np.array([E[q] for q in LO])[j]), caen * w)
    H = np.argsort(-D, axis=1)[:, :4]; W = np.take_along_axis(D, H, 1); return H, W / W.sum(1, keepdims=True)
VARIANTES = {'carga': [1, 2, 4], 'pardo': [1, 2, 5], 'suelto': [2, 4], 'cimarron': [5]}
def malla(h=.0125, puntos=2300):
    E = esqueleto(); J_ = sb.Junta(E); b = Barro(); cuerpo(b); campo = b.d; quien = [n for n in E.n if not n.startswith(('quijada', 'oreja', 'tela', 'cuelga', 'cola'))]; pes = {}
    def HW(X, F):
        if 'HW' not in pes: pes['HW'] = cinta(E, X, *cb.pesos_por_dentro(E, campo, X, F, quien, h=.024, blando=.5, base=.01))
        return pes['HW']
    fino = lambda V: 1 + 1.1 * sua(1.62, 1.72, V[:, 1]) * (V[:, 2] > 1.0) + .55 * sua(.62, .50, V[:, 1])
    ps = [J_.blando(b, puntos, pinta(*q), h, fino, HW, parte=0, grupo=g, nombre='cuerpo') for g, q in ((4, (C['pelo'], C['lomo'], C['claro'], C['lana'], C['lana2'])), (5, (C['pelo_b'], C['lomo_b'], C['claro_b'], C['lana_b'], C['lana2_b'])))]
    q = Barro(); quijada(q); [J_.blando(q, 90, lambda V, N, hon, a=a, c_=c_: (capa(tono(len(V), a), c_, .85 * sua(1.40, 1.52, V[:, 2])), (.85, 0, .05, 0)), .008, None, None, 'quijada', 1, g, 'quijada') for g, a, c_ in ((4, C['pelo'], C['claro']), (5, C['pelo_b'], C['claro_b']))]
    for l, m, sg in (('l', v3, 1), ('r', esp, -1)):
        sb.ojo_puesto(J_, m((.0705, 1.872, 1.318)), .0195, m((.9, .15, .35)), '#4a2c14', .02, 'cabeza', filas=4, gajos=7, lejos=1.5); P = [m(q_) for q_ in ((.062, 1.888, 1.294), (.082, 1.892, 1.318), (.066, 1.890, 1.346))]; D = [uni(m((1, -.55, z))) for z in (-.3, .2, .7)]; V, N, T, T2, cu, pu = al.puas(P, D, .030, .024, None, 0); J_.pone(V, N, T[::2], C['hondo'], (.8, 0, 0, 0), 'cabeza', 1, 0, T[:0], 'pestana')
        for g, a in ((4, C['pelo']), (5, C['pelo_b'])): V, N, T = cb.cono(m(J['oreja'] - v3(.008, .015, 0)), m((.112, 2.035, 1.155)), .034, 5, .4); J_.pone(V, N, T, capa(tono(len(V), a), C['hondo'], .5 * (N @ v3(0, 0, 1) > .4)), (.85, 0, .1, 0), 'oreja_' + l, 1, g, T[::2], 'oreja')
    d = np.random.default_rng(5); R = []      # la lana: (de dónde sale, hacia dónde, para dónde cae, largo, ancho), que corta el contorno en la giba, la nuca, la papada y los hombros
    EJE = [(0, 1.12, .74), (0, 1.17, 1.00), (0, 1.43, 1.155), (0, 1.70, 1.200)]; EC = cb.curva(EJE, 30)
    for k in range(30): t = (k + d.uniform(0, .9)) / 30; i = min(28, int(t * 29)); c, ta = EC[i], uni(EC[i + 1] - EC[i]); ad = uni(np.cross(v3(1, 0, 0), ta)); ad = ad if ad[2] > ad[1] * 0 and (ad @ v3(0, -.6, 1)) > 0 else -ad; R.append((c, uni(ad + v3(d.normal(0, .42), 0, 0)), v3(d.normal(0, .15), -1, .10), mez(.17, .10, t) * d.uniform(.8, 1.3), .055))
    for k in range(20): t = (k + d.uniform(0, .9)) / 20; i = min(28, int(t * 29)); c, ta = EC[i], uni(EC[i + 1] - EC[i]); ad = uni(np.cross(v3(1, 0, 0), ta)); ad = -ad if (ad @ v3(0, -.6, 1)) > 0 else ad; R.append((c, uni(ad + v3(d.normal(0, .35), 0, 0)), -ta + v3(d.normal(0, .3), 0, 0), .085 * d.uniform(.8, 1.3), .050))
    for k in range(34): an = d.uniform(0, PI2); al_ = d.uniform(.05, 1.25); R.append((v3(0, 1.58, -.13), v3(math.sin(al_) * math.cos(an), math.cos(al_), math.sin(al_) * math.sin(an) * 1.1), v3(d.normal(0, .3), -.6, -1), .105 * d.uniform(.8, 1.35), .065))
    for k in range(26): sg = 1 if k % 2 else -1; R.append((v3(sg * .02, d.uniform(1.10, 1.36), d.uniform(.28, .56)), uni(v3(sg, d.uniform(-.1, .35), d.normal(0, .15))), v3(sg * .1, -1, d.normal(-.15, .25)), .125 * d.uniform(.8, 1.3), .060))
    for k in range(7): R.append((v3(d.normal(0, .012), 1.90, 1.205 + d.normal(0, .02)), uni(v3(d.normal(0, .3), 1, -.1)), v3(d.normal(0, .3), .1, 1), .060, .030))
    for k in range(14): sg = 1 if k % 2 else -1; R.append((v3(sg * .10, d.uniform(1.00, 1.16), d.uniform(-.74, -.52)), uni(v3(sg, .1, -.3)), v3(0, -1, -.2), .075, .045))
    ori, dire = np.array([r[0] for r in R], float), np.array([uni(v3(r[1])) for r in R]); t = cb.rayos(campo, ori, dire, .60, 400); P = ori + dire * t[:, None]; bien = np.where(t < .56)[0]; NN = b.n(P); V, N, T, T2, U = [], [], [], [], []; cual = np.repeat([1.0 if i < 84 else 0.0 for i in bien], 5)[:, None]
    for j, i in enumerate(bien):
        n = uni(NN[i]); f = uni(v3(R[i][2]) - n * (uni(v3(R[i][2])) @ n)); l = np.cross(n, f); la, an = R[i][3], R[i][4]; o_ = 5 * j; V += [P[i] - l * an * .5 - n * .008, P[i] + l * an * .5 - n * .008, P[i] + f * la * .5 - l * an * .40 + n * la * .12, P[i] + f * la * .5 + l * an * .40 + n * la * .12, P[i] + f * la + n * la * .20]; N += [uni(n - l * .5), uni(n + l * .5), uni(n - l * .5), uni(n + l * .5), uni(n + f * .4)]; T += [(o_, o_ + 1, o_ + 3), (o_, o_ + 3, o_ + 2), (o_ + 2, o_ + 3, o_ + 4)]; U += [0, 0, .55, .55, 1]
        if j % 2 == 0: T2.append((o_, o_ + 1, o_ + 4))
    V, N, T, T2, pu = np.array(V), np.array(N), np.array(T, np.int32), np.array(T2, np.int32), np.array(U); g = (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum(1); T[g < 0] = T[g < 0][:, ::-1]; g = (np.cross(V[T2[:, 1]] - V[T2[:, 0]], V[T2[:, 2]] - V[T2[:, 0]]) * N[T2[:, 0]]).sum(1); T2[g < 0] = T2[g < 0][:, ::-1]; H, W = cb.pesos_de(V, ps[0].V, ps[0].H, ps[0].W); q_ = np.repeat(d.uniform(.75, 1.2, len(bien)), 5)[:, None]
    for g, a, c_, pe_ in ((4, C['lana'], C['lana2'], C['pelo']), (5, C['lana_b'], C['lana2_b'], C['pelo_b'])): J_.pone(V, N, T, (capa(tono(len(V), a), c_, .85 * pu) * cual + capa(tono(len(V), pe_), a, .75 * pu) * (1 - cual)) * q_, (.92, 0, .15, 0), None, 0, g, T2, 'lana', HW=(H, W))
    for g, a, c_ in ((4, C['pelo'], C['lana']), (5, C['pelo_b'], C['lana_b'])):
        V, N, T, T2, ix, an = al.manga(cb.curva(COLA, 7), [.040, .034, .028, .024, .026, .034, .012], 5, (1, 0, 0), [0, 2, 4, 6], 2, .8); w = ix / 6 * 3; H = np.tile([E['cola_1'], E['cola_2'], E['cola_3'], 0], (len(V), 1)); W = np.stack([sua(1.4, .8, w), sua(.8, 1.4, w) * sua(2.4, 1.8, w), sua(1.8, 2.4, w), 0 * w], 1) + 1e-6; J_.pone(V, N, T, capa(tono(len(V), a), c_, sua(3, 5, ix)), (.9, 0, .1, 0), None, 0, g, T2, 'cola', HW=(H, W / W.sum(1, keepdims=True)))
    carga(J_, campo, ps[0]); cabezada(J_, campo); sb.aire(J_, VARIANTES.values(), .024, .5); return E, J_.L
def carga(J_, campo, cu):
    E = J_.E; pes = lambda V: cb.pesos_de(V, cu.V, cu.H, cu.W)
    # la manta a rayas, echada sobre el lomo y rodeando la giba: cada franja con sus propios puntos, para que el canto quede nítido
    ZS = np.linspace(-.52, .34, 9); AN = [-108, -98, -94, -78, -72, -62, -56, -30, -24, 24, 30, 56, 62, 72, 78, 94, 98, 108]; COL = ['manta2', 'hondo', 'manta', 'manta2', 'manta3', 'manta2', 'manta', 'oro', 'manta', 'oro', 'manta', 'manta2', 'manta3', 'manta2', 'manta', 'hondo', 'manta2']; G = np.zeros((len(ZS), len(AN), 3))
    for i, z in enumerate(ZS):
        for j, a in enumerate(AN): ce = v3(0, 1.16, z); D = v3(math.sin(gr(a)), math.cos(gr(a)), 0); G[i, j] = ce + D * (float(cb.rayos(campo, ce[None], D[None], 1.1, 300)[0]) + .020) + v3(0, 0, .014 * math.sin(j * 1.7))
    GN = uni(np.cross(np.gradient(G, axis=1), np.gradient(G, axis=0))); GN = GN * np.where((GN * (G - v3(0, 1.1, -.1))).sum(-1, keepdims=True) < 0, -1, 1)
    for j, q in enumerate(COL):
        V = np.concatenate([G[:, j], G[:, j + 1]]); N = np.concatenate([GN[:, j], GN[:, j + 1]]); m = len(ZS); T = np.array([t for i in range(m - 1) for t in ((i, i + 1, m + i + 1), (i, m + i + 1, m + i))], np.int32); T = T[:, ::-1].copy() if (np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]) * N[T[:, 0]]).sum() < 0 else T; co = tono(len(V), C[q]) * (1 + .12 * ru(V, 22, 2, 5))[:, None]; co[[0, m - 1, m, 2 * m - 1]] *= .55; J_.pone(V, N, T, co, (.94, 0, .05, 0), None, 0, 1, T[::3] if j % 2 else T[::2], 'manta', HW=pes(V))
    for l, sg in (('l', 1), ('r', -1)): red, w = sb.tira_red(E.pos(f'tela_fleco{l}_1'), (sg * .10, -1, 0), .30, .62, (0, 0, 1), 5, 8, .96, .02, .30, 3 + sg); J_.L.append(sb.colgajo(E, red, w, 'lomo_3', [f'tela_fleco{l}_1', f'tela_fleco{l}_2'], lambda u, v, V: capa(np.where((np.floor(u * 7.99).astype(int) % 2 == 0)[:, None], C['manta'], C['manta2']) * 1.0, C['manta3'], .8 * sua(.55, .62, v) * sua(.80, .72, v)), 10, 1, (.92, 0, .3, 0), nombre='fleco'))
    def bloque(sm, c0, col, hueso, canto=.05, giro=np.eye(3), nombre='fardo', mat=(.92, 0, 0, 0), lejos='xyz'): V, N, T, T2, ca = al.bloque(sm, lambda P: P @ giro + v3(c0), canto, lejos=lejos); n1 = ru(V, 6, 2, 3); J_.pone(V, N, T, capa(tono(len(V), col), np.asarray(col) * .55, np.clip(.35 + n1, 0, .8)), mat, hueso, 0, 1, T2, nombre)
    # la silla de carga: dos horquillas de palo, adelante y atrás de la giba, y los largueros
    for z, hu in ((.27, 'lomo_4'), (-.50, 'lomo_2')):
        y0 = 1.16 + float(cb.rayos(campo, np.array([[0, 1.16, z]]), np.array([[0, 1.0, 0]]), 1.1, 300)[0])
        for sg in (1, -1): V, N, T, T2, _ = al.madero((sg * .30, y0 - .17, z), (-sg * .09, y0 + .23, z), .05, .06, .010); J_.pone(V, N, T, capa(tono(len(V), C['palo']), C['hondo'], .3 + .3 * ru(V, 9, 2, 5)), (.8, 0, 0, 0), hu, 0, 1, T2, 'palo')
    for sg in (1, -1): V, N, T, T2, _ = al.madero((sg * .335, 1.36, -.62), (sg * .335, 1.36, .40), .045, .05, .010); J_.pone(V, N, T, C['palo'], (.8, 0, 0, 0), 'lomo_3', 0, 1, T2, 'palo')
    # los fardos: uno por lado, gordos y amarrados
    for sg in (1, -1):
        b = Barro(); b.huevo((sg * .50, 1.08, -.13), (.17, .27, .36), k=.05); b.caja((sg * .50, 1.10, -.13), (.13, .20, .28), .05, k=.08); [b.tubo([(sg * .30, 1.36, z), (sg * .70, 1.20, z), (sg * .70, .95, z), (sg * .40, .82, z)], (0, 0), op='surco', am=.045, k=.035) for z in (-.28, .02)]
        J_.blando(b, 150, lambda V, N, hon, sg=sg: (capa(capa(tono(len(V), C['saco']), C['saco2'], np.clip(.4 + 1.1 * ru(V, 5, 3, 7 + sg) + .5 * sua(.2, -.6, N[:, 1]), 0, 1)), C['hondo'], .8 * np.clip(-hon * 1.4, 0, 1)), (.95, 0, 0, 0)), .016, None, None, 'lomo_3', 0, 1, 'fardo')
        for z in (-.28, .02): Q = [(sg * .30, 1.40, z), (sg * .56, 1.36, z), (sg * .672, 1.20, z), (sg * .678, 1.00, z), (sg * .56, .83, z), (sg * .34, .84, z)]; V, N, T, u, an = cb.cordon(np.array(Q), .014, 4); J_.pone(V, N, T, capa(tono(len(V), C['soga']), C['soga'] * .5, .5 + .5 * np.sin(u * 60 + an)), (.95, 0, 0, 0), 'lomo_3', 0, 1, T[::3], 'soga')
    # la alfombra enrollada, atravesada atrás, y los cántaros
    XA = [(-.63, .020, 'borla2'), (-.628, .090, 'oro'), (-.565, .097, 'oro'), (-.564, .098, 'alfombra'), (-.50, .100, 'alfombra'), (-.499, .101, 'manta2'), (-.47, .101, 'manta2'), (-.469, .101, 'alfombra'), (-.13, .104, 'alfombra'), (-.129, .107, 'soga'), (-.10, .107, 'soga'), (-.099, .103, 'alfombra')]; XA = XA + [(-x, r, q) for x, r, q in XA[::-1]]
    V, N, T, T2, ix, an = al.manga([(x, 1.60 - .015 * math.cos(x * 2.4), -.66) for x, r, q in XA], [r for x, r, q in XA], 9, (0, 1, 0), None, 3, .1); J_.pone(V, N, T, np.array([C[q] for x, r, q in XA])[ix] * (1 + .16 * ru(V, 26, 2, 3))[:, None], (.95, 0, 0, 0), 'lomo_2', 0, 1, T2, 'alfombra')
    for sg in (1, -1): bloque((.155, .095, .135), (sg * .20, 1.585, .34), C['cuero'], 'lomo_4', .05, rz(gr(sg * -26)), 'morral', (.6, 0, 0, 0))
    ca = 'cuelga_cantaro_2'; a = E.pos(ca) + v3(0, -.02, 0); V, N, T, T2, ix, an = al.manga([a + v3(0, y, 0) for y in (.115, .085, .05, -.03, -.12, -.19, -.215)], [.050, .040, .058, .100, .096, .055, .012], 9, (1, 0, 0), None, 2, .2); J_.pone(V, N, T, capa(capa(tono(len(V), C['barro']), C['barro2'], np.clip(.3 + ru(V, 9, 2, 3), 0, .7)), C['manta2'], .8 * (ix == 3)), (.7, 0, 0, 0), ca, 10, 1, T2, 'cantaro'); V, N, T, u, an = cb.cordon([E.pos('cuelga_cantaro_1'), E.pos(ca), a + v3(0, .11, 0)], .009, 3); J_.pone(V, N, T, C['soga'], (.95, 0, 0, 0), 'cuelga_cantaro_1', 10, 1, T[::2], 'soga')
def cabezada(J_, campo):
    E = J_.E
    def aro(ce, nn, r, n=12, hueso='cabeza', col=C['manta'], gr_=.011): F = cb.eje(uni(v3(nn)), (0, 1, .1)); D = [F[0] * math.cos(t) + F[1] * math.sin(t) for t in np.linspace(0, PI2, n + 1)]; t = cb.rayos(campo, np.tile(v3(ce), (n + 1, 1)), np.array(D), r, 200); Q = [v3(ce) + d * (q + .010) for d, q in zip(D, t)]; V, N, T, u, an = cb.cordon(np.array(Q), gr_, 4); J_.pone(V, N, T, capa(tono(len(V), col), C['oro'], .8 * ((np.floor(u * n) % 3) == 0)), (.8, 0, 0, 0), hueso, 1, 2, T[::3], 'cabezada')
    aro((0, 1.815, 1.47), (0, -.25, 1), .13); aro((0, 1.865, 1.235), (0, .55, 1), .16); aro((0, 1.30, 1.10), (0, .75, .65), .26, 14, 'cuello_3', C['borla2'], .017)
    for l, m in (('l', v3), ('r', esp)):
        V, N, T, u, an = cb.cordon([m((.075, 1.835, 1.44)), m((.086, 1.858, 1.34)), m((.084, 1.90, 1.24))], .010, 3); J_.pone(V, N, T, C['manta'], (.8, 0, 0, 0), 'cabeza', 1, 2, T[::2], 'cabezada'); a = E.pos(f'cuelga_borla{l}_1')
        V, N, T, T2, ix, an = al.manga([a + v3(0, y, 0) for y in (.01, -.05, -.09, -.12, -.20)], [.006, .006, .024, .018, .034], 5, (1, 0, 0), None, 2, .2); w = sua(1.4, 2.6, ix); J_.pone(V, N, T, np.array([C['soga'], C['soga'], C['oro'], C['borla'], C['borla']])[ix], (.9, 0, .1, 0), None, 10, 2, T2, 'borla', HW=(np.tile([E[f'cuelga_borla{l}_1'], E[f'cuelga_borla{l}_2'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)))
    a = E.pos('cuelga_cencerro_1'); V, N, T, T2, ix, an = al.manga([a + v3(0, y, 0) for y in (0, -.08, -.10, -.17, -.20)], [.007, .008, .030, .048, .056], 7, (1, 0, 0), None, 2, .0); w = sua(.6, 1.6, ix); J_.pone(V, N, T, np.where((ix < 2)[:, None], C['soga'], capa(tono(len(V), C['oro']), C['hondo'], .5 * (ix == 3))), (.35, .4, 0, .02), None, 10, 2, T2, 'cencerro', HW=(np.tile([E['cuelga_cencerro_1'], E['cuelga_cencerro_2'], 0, 0], (len(V), 1)), np.stack([1 - w, w, 0 * w, 0 * w], 1)))
def aliviana(L):
    for p in L:
        if p.nombre == 'cuerpo': p.T2 = cb.liviana(p.V, p.N, p.T, 1250, 1 + .8 * sua(1.62, 1.72, p.V[:, 1]) * (p.V[:, 2] > 1.0))
        if p.nombre == 'quijada': al.ligera(p, 50)
        if p.nombre == 'fardo' and len(p.T) > 80: al.ligera(p, 80)
    return L

# ------------------------------------------------------------------ cómo se mueve
def bicho(E):
    P = []
    for l, m in (('l', v3), ('r', esp)): P.append(ma.Pata(E, 'd' + l, [f'pata_d{l}_{i}' for i in (1, 2, 3, 4)] + [f'dedos_d{l}'], True, m(J['pun']))); P.append(ma.Pata(E, 't' + l, [f'pata_t{l}_{i}' for i in (1, 2, 3, 4)], False, m(J['ptr'])))
    return ma.Bicho(E, P, ['pelvis', 'lomo_2', 'lomo_3', 'lomo_4', 'lomo_5'], ['cuello_1', 'cuello_2', 'cuello_3', 'cuello_4'], 'cabeza', 'quijada', ['cola_1', 'cola_2', 'cola_3'], None, sueltos=[('oreja_l', 'ol', 'x'), ('oreja_r', 'or', 'x')], plomada=[(n, .8) for n in E.n if n.startswith(('tela', 'cuelga')) and n.endswith('_1')])
def rumia(p, t, k=1.0): f = PI2 * t * 1.25; p['boca'] = p.get('boca', 0) + k * (5 + 5 * math.sin(f)); p['boca_y'] = k * 9 * math.cos(f); return p
def colea(p, t, k=1.0): p['cola_y'] = p.get('cola_y', 0) + k * 26 * math.sin(PI2 * .8 * t) * max(0, math.sin(PI2 * .11 * t + .6)); return p
TIC = lambda t, a, w=.10: math.exp(-((t - a) / w) ** 2)
def quieto(f): t = 5 * f; q = PI2 * f; p = dict(y=-.006 + .006 * math.sin(2 * q), cuello=2 + 2 * math.sin(q), cuello_y=7 * math.sin(q) + 5 * math.sin(2 * q), cabeza_p=2 * math.sin(q + 1), cabeza_y=5 * math.sin(q + .5), ol=-26 * TIC(t, 1.3) - 16 * TIC(t, 3.6), **{'or': -26 * TIC(t, 2.7)}, alabeo=.8 * math.sin(q)); return colea(rumia(p, t), t)
DOB = dict(dl_s=1, dr_s=1, tl_s=1, tr_s=1, **{f'd{l}_{k}': v for l in 'lr' for k, v in dict(a=14, b=64, gg=-161, dd=-80, d=5).items()}, **{f't{l}_{k}': v for l in 'lr' for k, v in dict(a=-11, b=-36, gg=137.5, dd=-91, d=8).items()}); PIE_ = {k: 0.0 for k in DOB}
ECH = dict(y=-.785, z=-.02, cabeceo=2, arco=-2, cuello=-4, cabeza_p=2)
RODI = dict(s=1, a=20, b=-22, gg=-66, dd=-60, d=5)      # de rodillas: la mano doblada con la caña para atrás
def mezcla(a, b, w): return {k: mez(a.get(k, 0.0), b.get(k, 0.0), w) for k in set(a) | set(b)}
def echado(f): t = 6 * f; q = PI2 * f; p = dict(DOB, **ECH); p.update(y=ECH['y'] + .008 * math.sin(3 * q), cuello=-4 + 3 * math.sin(q), cuello_y=16 * math.sin(q) + 6 * math.sin(2 * q), cabeza_y=10 * math.sin(q + .4), cabeza_p=3 + 2 * math.sin(2 * q), ol=-26 * TIC(t, 1.1) - 20 * TIC(t, 4.4), **{'or': -26 * TIC(t, 3.0)}); return colea(rumia(p, t), t, .5)
AMBL = dict(tl=0.0, dl=.16, tr=.5, dr=.66)
def cuerpo_anda(k=1.0): return lambda f: dict(x=.045 * k * o(f, .36), y=-.028 * k ** 1.8 + .016 * k * o(f, .12, 2), alabeo=-3.6 * k * o(f, .33), cabeceo=1.6 * k * o(f, .30, 2), guinada=1.4 * k * o(f, .55), lado=4 * k * o(f, .10), arco=1.4 * k * o(f, .1, 2), cuello=1 + 5.5 * k * o(f, .42, 2), cabeza_p=-2 - 4 * k * o(f, .36, 2), cuello_y=2.5 * k * o(f, .2), cola_y=10 * k * o(f, .1), cola=-3, boca=3, boca_y=0, estable=.72)
def clips(B):
    L = []; H = lambda *a, **k: L.append(ma.hornear(B, *a, **k)) or L[-1]; q0 = quieto(0); H('quieto', 5.0, quieto, True, fps=15)
    def mira_(t): w = S(.25, .8, t) * (1 - S(2.0, 2.7, t)); p = dict(quieto(0)); p.update(cuello=2 + 9 * w, cuello_y=46 * w, cabeza_y=22 * w, cabeza_p=-6 * w, ol=14 * w - 30 * TIC(t, 1.4), **{'or': 14 * w - 30 * TIC(t, 1.7)}, alabeo=1.2 * w); return colea(rumia(p, t, 1 - w), t)
    H('quieto_2', 3.0, mira_, fps=20)
    M = ma.Marcha(1.25, 1.50, AMBL, dict(d=.66, t=.64), dict(d=.085, t=.075), dobla=dict(d=(24, 26), t=(20, 30)), empuja=dict(d=(20, 10), t=(18, 10)), cuerpo=cuerpo_anda()); H('caminar', M.dur, M, True, fps=24, zancada=M.largo, ev=M.pisadas(M.dur)); R = ma.Marcha(.70, 2.15, dict(tl=0.0, dl=.12, tr=.5, dr=.62), dict(d=.42, t=.42), dict(d=.16, t=.13), dobla=dict(d=(40, 34), t=(34, 40)), empuja=dict(d=(24, 12), t=(24, 12)), cuerpo=cuerpo_anda(1.7)); H('correr', R.dur, R, True, zancada=R.largo, ev=R.pisadas(R.dur))
    CO = dict(cuello=-134, cabeza_p=20, y=-.03, cabeceo=3, estable=.35)
    def baja(p, w): p.update({k: mez(p.get(k, .72 if k == 'estable' else 0), v, w) for k, v in CO.items()}); return p
    def come(f): t = 3.2 * f; q = PI2 * f; p = baja(dict(quieto(0)), 1.0); p.update(cuello=CO['cuello'] + 3 * math.sin(q), cuello_y=10 * math.sin(q), cabeza_p=CO['cabeza_p'] + 4 * math.sin(3 * q), ol=-20 * TIC(t, 1.2), **{'or': 0}); return colea(rumia(p, t, 1.2), t)
    H('comer', 3.2, come, True, fps=20); med = dict(q0, y=-.30, cabeceo=17, z=.05, cuello=16, cabeza_p=-6, **{f'd{l}_{k}': v for l in 'lr' for k, v in RODI.items()}); ech = echado(0); e0 = dict(q0, estable=.75, **{k: (0.0 if k.endswith('_s') else v) for k, v in DOB.items()})
    PU = {l: (B.E[f'dedos_d{l}'], B.E.fin[B.E[f'dedos_d{l}']]) for l in 'lr'}
    def limpia(p):      # (la mano que se dobla no entra en la arena: se cierra la caña lo que haga falta)
        for _ in range(7):
            raiz, Q = B.posar(p); W, X = [None] * len(B.E), [None] * len(B.E); hecho = True
            for i in range(len(B.E)): W[i] = Q[i] if B.E.p[i] < 0 else W[B.E.p[i]] @ Q[i]; X[i] = B.E.a[i] + raiz if B.E.p[i] < 0 else X[B.E.p[i]] + W[B.E.p[i]] @ (B.E.a[i] - B.E.a[B.E.p[i]])
            for l in 'lr':
                i, fi = PU[l]; f = min(X[i][1] - .060, (X[i] + W[i] @ (fi - B.E.a[i]))[1] - .045)
                if f < -.004 and p.get(f'd{l}_s', 0) > .03: de = math.degrees(f / .42) / max(.5, p[f'd{l}_s']); p[f'd{l}_gg'] = p.get(f'd{l}_gg', 0) + de; p[f'd{l}_dd'] = p.get(f'd{l}_dd', 0) - de; hecho = False
            if hecho: break
        return p
    def manos(p, hasta, desde, w):      # (las manos se doblan antes de que baje el pecho y se abren después de que sube)
        for l in 'lr': p.update({f'd{l}_{k}': mez(desde.get(f'd{l}_{k}', 0), hasta.get(f'd{l}_{k}', 0), w) for k in ('a', 'b', 'gg', 'dd', 'd')})
        return p
    def echarse(t): a, b = S(.15, 1.05, t), S(1.0, 1.95, t); p = mezcla(mezcla(e0, dict(e0, **med), a), ech, b); p = manos(p, ech, med, S(.92, 1.42, t)) if t > .92 else manos(p, med, e0, S(.12, .72, t)); p['cuello'] += 12 * math.sin(math.pi * S(.1, 1.0, t)); p['cabeceo'] += 3 * math.sin(math.pi * b); p['boca'] = 14 * TIC(t, 1.1, .3); return limpia(p)
    H('echado', 6.0, echado, True, fps=12); H('echarse', 2.3, echarse, fps=20, ev=dict(rodillas=.95, baja=1.85)); alza = dict(e0, **{**med, 'y': -.29, 'cabeceo': 20, 'z': .08, 'cuello': 20, 'cabeza_p': -8, 'tl_s': 0.0, 'tr_s': 0.0})
    def pararse(t): a, b = S(.10, .85, t), S(.85, 1.65, t); p = mezcla(mezcla(ech, alza, a), e0, b); p = manos(p, alza, ech, S(.42, .92, t)) if t < .92 else manos(p, e0, alza, S(1.05, 1.60, t)); p['cabeceo'] += 4 * math.sin(math.pi * a); p['boca'] = 20 * TIC(t, .5, .25); p['cuello'] += 8 * math.sin(math.pi * b); return limpia(p)
    H('pararse', 2.0, pararse, fps=20, ev=dict(brama=.35))
    def brama(t): w = S(.15, .45, t) * (1 - S(1.35, 1.75, t)); v = math.sin(t * 52) * w; p = dict(quieto(0)); p.update(cuello=2 + 16 * w, cabeza_p=-24 * w + .8 * v, boca=30 * w, boca_y=0, cuello_y=8 * w, y=-.006 - .01 * w, ol=-30 * w, **{'or': -30 * w}); return p
    H('bramar', 1.8, brama, fps=24, ev=dict(brama=.32))
    def echado_brama(t): w = S(.15, .45, t) * (1 - S(1.35, 1.75, t)); p = dict(echado(0)); p.update(cuello=p['cuello'] + 14 * w, cabeza_p=-24 * w + .8 * math.sin(t * 52) * w, boca=30 * w, boca_y=0, ol=-30 * w, **{'or': -30 * w}); return p
    H('echado_2', 1.8, echado_brama, fps=24, ev=dict(brama=.32))
    # herido de muerte: se vence de adelante, cae de costado y estira el cuello
    TI = dict(y=-1.06, x=-.10, alabeo=84, cabeceo=0, lado=8, cuello=-30, cuello_y=-17, cabeza_y=-4, cabeza_p=10, cabeza_r=0, boca=12, boca_y=0, estable=0, cola=10, **{f'd{l}_{k}': v for l, e_ in (('l', 0), ('r', 1)) for k, v in dict(s=1, a=14 + 18 * e_, b=14, gg=-30 - 16 * e_, dd=-14, d=(-15, -5)[e_]).items()}, **{f't{l}_{k}': v for l, e_ in (('l', 0), ('r', 1)) for k, v in dict(s=1, a=-6 + 16 * e_, b=-18, gg=30, dd=18, d=(-14, -5)[e_]).items()})
    def muere(t):       # se vence de manos, se le va la grupa y recién entonces se vuelca de costado
        a, b, c, e_ = S(.05, .50, t), S(.42, .92, t), S(.84, 1.40, t) ** 1.4, S(.98, 1.62, t); p = mezcla(mezcla(e0, dict(e0, **med), a), ech, b); p = manos(p, ech, med, S(.44, .84, t)) if t > .44 else p; q = mezcla(p, dict(e0, **TI), c); th = gr(84 * c); q['y'] = mez(p['y'], TI['y'], (1 - math.cos(th)) / (1 - math.cos(gr(84))))
        for l in 'lr': q.update({f'{k}{l}_{v}': mez(p.get(f'{k}{l}_{v}', 0), TI[f'{k}{l}_{v}'], e_) for k in 'dt' for v in ('a', 'b', 'gg', 'dd', 'd')}); q.update({f'{k}{l}_s': max(p.get(f'{k}{l}_s', 0), c) for k in 'dt'})
        for k in 'dt': q[f'{k}r_d'] = mez(q[f'{k}r_d'], min(q[f'{k}r_d'], 84 * c - 90), S(0, .30, e_))      # las de abajo salen a ras de la arena
        re = math.exp(-(t - 1.40) * 5) * math.sin((t - 1.40) * 18) if t > 1.40 else 0; q['y'] += .014 * abs(re); q['cuello'] += 7 * re + 10 * math.sin(math.pi * S(.1, .9, t)); q['estable'] = .75 * (1 - c); q['boca'] = 6 + 20 * TIC(t, .3, .2) + 6 * c; return limpia(q) if t < .9 else q
    H('morir_1', 2.2, muere, fps=24, ev=dict(rodillas=.48, cae=1.32)); H('muerto', .2, lambda f: dict(e0, **TI), True, fps=15); return L
def ficha(E, K):
    ac = lambda c, m, **k: dict(clip=c, mezcla=m, **k); z = lambda n: round(K[n]['zancada'], 3); v = lambda n: round(K[n]['zancada'] / K[n]['dur'], 2); ca = lambda n, r, p, **k: dict(huesos=[f'{n}_1', f'{n}_2'], rigidez=r, peso=p, viento=k.pop('viento', .3), freno=.35, **k)
    return dict(id=ID, talla=1.0, alto=ALTO, peso=4, nota='1,94 m a la giba y 2,1 con la cabeza. Echado mide 1,2 m. Las cuatro variantes son el mismo animal: con carga, pardo con carga, suelto con cabezada y cimarrón sin nada.', cortes=False, variantes=[dict(n='carga', grupos=[1, 2, 4], peso=3), dict(n='pardo', grupos=[1, 2, 5], peso=2, talla=1.04), dict(n='suelto', grupos=[2, 4], peso=2, talla=.97), dict(n='cimarron', grupos=[5], peso=1, talla=1.0)], eligeVariante='al azar por peso, o por su nombre con variante3d',
        cadenas=[ca('cuelga_borlal', 26, .6, grupo=[2]), ca('cuelga_borlar', 26, .6, grupo=[2]), ca('cuelga_cencerro', 34, 1.4, grupo=[2], viento=.05), ca('cuelga_cantaro', 30, 1.8, grupo=[1], viento=.05), ca('tela_flecol', 22, .5, grupo=[1], viento=.8), ca('tela_flecor', 22, .5, grupo=[1], viento=.8)], luces={}, mira=dict(huesos=dict(cuello_3=.12, cuello_4=.18, cabeza=.35), giroMax=70, alzaMax=25),
        acciones=dict(quieto=ac('quieto', .3, nota='rumia: empezarlo en otro momento en cada uno'), espera=[ac('quieto_2', .3, cada=[9, 22], nota='mira de costado'), ac('bramar', .25, cada=[25, 60], nota='evento brama')], comer=ac('comer', .6), echado=ac('echado', .4, entra='echarse', sale='pararse', nota='bucle de 6 s'), echado_2=ac('echado_2', .25, nota='brama echado'), echarse=ac('echarse', .25, nota='eventos rodillas y baja'), pararse=ac('pararse', .2), morir=[ac('morir_1', .1, queda=True)], muerto=ac('muerto', 0, nota='tendido de costado, para las caravanas de las Dunas')),
        marchas=[dict(clip='caminar', zancada=z('caminar'), natural=v('caminar'), hasta=4.6), dict(clip='correr', zancada=z('correr'), natural=v('correr'), desde=4.6)], mezclaMarchas=.35)
HUESOS = ['pelvis', 'lomo_2', 'lomo_5', 'cuello_4', 'cabeza', 'quijada', 'cola_3', 'pata_dl_4', 'pata_tr_3', 'oreja_l']; CLIPS = ['quieto', 'quieto_2', 'caminar', 'correr', 'comer', 'echarse', 'echado', 'echado_2', 'pararse', 'bramar', 'morir_1', 'muerto']
def exportar(E, L): K = clips(bicho(E)); return sb.entrega(ID, ALTO, E, L, K, ficha(E, {k['n']: k for k in K}), HUESOS, CLIPS, alias=dict(dormir='echado', dormir_sale='pararse', beber='comer'), hundido=.06, tope=1100)
if __name__ == '__main__':
    ruta = cb.TMP + f'/{ID}.pkl'
    if 'comprobar' in sys.argv: sys.exit(0 if al.comprobar(ID, HUESOS, CLIPS, .06) else 1)
    if 'misma' in sys.argv: E, L = sb.saca_pasta(ruta)
    else: E, L = malla(); aliviana(L); sb.guarda_pasta(ruta, E, L)
    P = cb.juntar(L); sb.cuenta(L, VARIANTES); print(len(E), 'huesos')
    if 'ver' in sys.argv:
        I = [cb.foto(P, az, el, 215, (640, 560), (0, 1.12, .15), 1, 'desierto', grupos=VARIANTES[g]) for g, az, el in (('carga', 40, 16), ('suelto', 90, 6), ('pardo', 150, 26), ('cimarron', -50, 14), ('carga', 0, 10), ('carga', 220, 34))]; cb.guardar(cb.pegar(I, 3), cb.TMP + '/cam_ver.png'); cb.guardar(np.concatenate([sb.rumbos(P, VARIANTES[g], 'desierto', tam=(150, 130), centro=(0, 1.05, .1)) for g in ('carga', 'cimarron')]), cb.TMP + '/cam_rumbos.png', 2)
    if 'clips' in sys.argv: K = {k['n']: k for k in clips(bicho(E))}; sb.hundidos(E, P, K, [2, 4], -.05); sb.hojas(P, E, K, [k for k in K if k != 'muerto'], cb.TMP + '/cam_clips.png', [1, 2, 4], 60, 14, 62, (200, 160), (0, 1.0, .15), 9)
    if 'exportar' in sys.argv: sys.exit(0 if exportar(E, L) else 1)
