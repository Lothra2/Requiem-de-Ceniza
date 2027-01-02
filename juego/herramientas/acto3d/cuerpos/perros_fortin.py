"""Los siete perros de trineo de Orm (2 ene 2027), del Fortín de Vel. **Un solo cuerpo** con siete pelajes, y cada uno distinto de verdad: el que guía ahora, los dos hermanos, el del ojo celeste, el viejo de la oreja partida, la chica y el que cojea. El esqueleto, la forma y casi todo lo
que saben hacer son de `perro_trineo.py` (el taller de la Vieja, que es de quien hizo los Picos). Acá se escribe una sola malla y, al lado, una tabla de colores por perro: el motor le cambia el color y nada más (`capa` en la variante de la ficha, `deCapa` en cuerpo.ts), y las
proporciones van en `forma`: cuánto se estira cada hueso. Así bajan una vez y no siete.
**No ladran nunca**: dejan lo que hacían, se paran y te miran la boca. Nadie los confunde con Thor: él es corto de hocico, rubio y de pecho blanco, y estos son altos de patas, de orejas paradas y cola enroscada.

    grupos     1 y 2 la oreja izquierda (entera, partida), 3 y 4 la derecha (entera, caída), 5 el collar, 6 la venda de la mano del que cojea, 7 la gorguera de más (el viejo y el que guía)
    clips      los de la Vieja menos correr, más `lame` (le lava la cara a otro), `lamido` (se deja), `cojo` y `anda_cojo` (la mano izquierda que no apoya), `pide` (sentado, la cabeza alta, espera) y `rasca`

    $PY perros_fortin.py [ver sal.png]"""
import os, sys, json, math, struct, numpy as np
import perro_trineo as PT, thor as TH, comun_bestias as cb, marchas as ma
from comun_bestias import v3, uni, hexa, mez, Barro, rx, ry, gr
from scipy.spatial import cKDTree
sua, S, PI2, H = cb.sua, ma.suave, 2 * math.pi, hexa; ID = 'perros_fortin'; FLACO, PELO, PUNTOS = .62, 1.0, 1900
# ---------------------------------------------------------------- los siete. `tam` la talla, `forma` cuánto se estira cada hueso, `g` sus grupos, `pinta` lo que es solo suyo
def mancha(V, c, r, n=.25, s=3): return sua(1.10, .90, np.linalg.norm((V - v3(*c)) / v3(*r), axis=1) + n * cb.ru(V, 14, 2, s))
def _guia(K, V, h, en): K = PT.capa(K, H('#e9e2d4'), .95 * sua(.16, .10, V[:, 1] + .02 * cb.ru(V, 22, 2, 5)) * (1 - en)); return PT.capa(K, H('#ece5d8'), en * sua(.0110, .0060, np.abs(h[:, 0])) * sua(.0, .03, h[:, 2]))      # cuatro medias blancas y el lucero que le parte la cara
def _ojo(K, V, h, en): K = PT.capa(K, H('#2f2a28'), .96 * mancha(V, (.10, .60, -.02), (.10, .13, .15), .30, 7)); K = PT.capa(K, H('#2f2a28'), .96 * mancha(V, (-.09, .66, -.27), (.10, .10, .11), .30, 8)); return PT.capa(K, H('#2b2625'), .97 * en * sua(.0, .012, h[:, 0]) * sua(.110, .080, h[:, 2]) * sua(-.030, -.010, h[:, 1]))      # blanco, con dos manchas y media cara negra: el ojo celeste va del lado oscuro
def _chica(K, V, h, en): return PT.capa(K, H('#f1e9da'), .9 * sua(.20, .30, V[:, 2] + .02 * cb.ru(V, 20, 2, 9)) * sua(.62, .52, V[:, 1]) * (1 - en))
def _viejo(K, V, h, en): return PT.capa(K, H('#f2eee6'), .85 * en * sua(.03, .07, h[:, 2] + .01 * cb.ru(V, 40, 2, 4)))
def _cojo(K, V, h, en): return PT.capa(K, H('#2b211c'), .9 * en * sua(-.02, .02, h[:, 1] + .008 * cb.ru(V, 40, 2, 6)) * sua(.115, .09, h[:, 2]))      # el antifaz entero
def _hermano(K, V, h, en): return PT.capa(K, H('#3a3c40'), .9 * (1 - en) * mancha(V, (0, .72, .02), (.09, .09, .30), .25, 11))
P_ = lambda lomo, costado, claro, cara, careta, oreja, ojos, manto, canas=0: dict(lomo=lomo, costado=costado, claro=claro, cara=cara, careta=careta, oreja=oreja, ojos=ojos, manto=manto, canas=canas)
SIETE = [
    dict(n='el que guia', capa=P_('#2b292b', '#3d3a3a', '#8e877b', '#e6ded0', '#2b2829', '#232022', ('#b07a34', '#b07a34'), .05), pinta=_guia, g=[1, 3, 5, 7], talla=1.14, collar='#c98a2c', forma=dict(lomo_4=[1.06, 1.04, 1], cuello_1=[1.06, 1.05, 1.02], cuello_2=[1.04, 1.04, 1.02])),
    dict(n='el hermano', capa=P_('#3e434b', '#7d8287', '#d9d4c8', '#e6e1d6', '#3c4047', '#303339', ('#7a5a34', '#7a5a34'), .50), pinta=None, g=[1, 3, 5], talla=1.04, collar='#3a6f78', forma={}),
    dict(n='el otro hermano', capa=P_('#555b64', '#93979b', '#e4dfd4', '#ece7dc', '#595e66', '#26272b', ('#7a5a34', '#7a5a34'), .40), pinta=_hermano, g=[1, 3, 5], talla=1.02, collar='#3a6f78', forma=dict(cabeza=[1.03, 1.0, 1.0])),
    dict(n='el del ojo celeste', capa=P_('#cfc8ba', '#ded7c9', '#ece6da', '#ece6da', '#d8d0c1', '#332e2c', ('#a9dcf2', '#5f4326'), .40), pinta=_ojo, g=[1, 4, 5], talla=1.06, collar='#7d3f86', forma={**{f'pata_{a}{l}_{i}': [1, 1.05, 1] for a in 'dt' for l in 'lr' for i in (2, 3)}, 'lomo_2': [.96, .97, 1]}),
    dict(n='el viejo de la oreja partida', capa=P_('#6a5439', '#a08660', '#d9ccb2', '#efeae0', '#8b775a', '#5d4a33', ('#4a3826', '#4a3826'), .46, .75), pinta=_viejo, g=[2, 3, 5, 7], talla=1.06, anos=1, collar='#5d6a3a', forma=dict(lomo_2=[1.10, 1.06, 1], lomo_3=[1.08, 1.06, 1], lomo_1=[1.08, 1.03, 1], cabeza=[1.06, 1.05, 1.0])),
    dict(n='la chica', capa=P_('#8f5a30', '#c48c54', '#eadcc4', '#f0e6d4', '#96602f', '#6b4020', ('#6e4f2c', '#6e4f2c'), .44), pinta=_chica, g=[1, 3, 5], talla=.84, collar='#d8a83a', forma=dict(cabeza=[1.12, 1.12, 1.02], cuelga_oreja_l_1=[1.15, 1.2, 1.1], cuelga_oreja_r_1=[1.15, 1.2, 1.1], cuelga_oreja_l_2=[1.15, 1.2, 1.1], cuelga_oreja_r_2=[1.15, 1.2, 1.1])),
    dict(n='el que cojea', capa=P_('#4a3a30', '#7d6654', '#d6c8b2', '#dccfba', '#41332a', '#35291f', ('#8a6a3a', '#8a6a3a'), .36), pinta=_cojo, g=[1, 3, 5, 6], talla=1.00, collar='#4a5f8a', forma=dict(lomo_1=[.94, .96, 1], lomo_2=[.93, .94, 1], lomo_3=[.96, .97, 1]))]
def escarchado(K, V, N, cu=.44): return PT.capa(K, H('#dfe6ee'), cu * sua(.55, 1.0, N[:, 1] + .45 * cb.ru(V, 34, 2, 21)) * sua(.60, .70, V[:, 1]) * sua(.30, .18, V[:, 2]))      # la escarcha que se les queda en el lomo, no en la cara
def collar(E, cu, b, col): z, R_ = PT.cincha(E, cu, b, .268, .712, 38, .036, '#4a3a2c', col, n=18, off=.012); z.nombre = 'collar'; return z
def venda(E, cu, b):
    """La mano izquierda vendada con un trapo de Orm."""
    a, e = PT.J['man'], PT.J['ded']; P = np.array([a + (e - a) * t for t in np.linspace(-.22, .80, 5)]); V, N, T = cb.cordon(P, np.array([.030, .034, .032, .034, .031]), 8)[:3]; z = cb.Trozo(V, N, T, H('#d9cfba') * (.80 + .22 * (np.sin(V[:, 1] * 260) > -.2) + .06 * cb.ru(V, 60, 2, 31))[:, None], (.90, 0, .08, 0), *cb.pesos_de(V, cu.V, cu.H, cu.W), parte=0, nombre='venda'); z.T2 = z.T; z.pelo = np.zeros(len(V)); return z
def raleo(z, k, dado):
    """Menos mechones: se queda con una parte, enteros."""
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc; n = len(z.V); T = z.T; A = sp.coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)); m, q = cc(A, directed=False); ok = np.random.default_rng(dado).random(m) < k; z.T = T[ok[q[T[:, 0]]]]; z.T2 = z.T2[ok[q[z.T2[:, 0]]]] if len(z.T2) else z.T2; us = np.unique(np.r_[z.T.ravel(), z.T2.ravel()]); g = np.full(n, -1); g[us] = np.arange(len(us)); z.T, z.T2 = g[z.T], g[z.T2]
    for a in ('V', 'N', 'col', 'mat', 'H', 'W', 'parte', 'grupo', 'tela', 'ao', 'pelo'):
        x = getattr(z, a, None)
        if x is not None and len(x) == n: setattr(z, a, x[us])
    return z
def malla7():
    """La malla una sola vez, y los siete colores de cada punto."""
    cap, n7 = {}, len(SIETE); pin0, par0 = PT.pintar, cb.pareja
    def suyo(i, V, N, hon): K, m, pe = pin0(SIETE[i]['capa'], V, N, hon); h = PT.a_cab(V); en = sua(-.045, .0, h[:, 2]) * sua(-.10, -.06, h[:, 1]); K = SIETE[i]['pinta'](K, V, h, en) if SIETE[i]['pinta'] else K; return escarchado(K * (1 - .45 * sua(.50, .30, hon) * 0)[:, None], V, N)
    def pintar_(P, V, N, hon): cap['h'] = (len(V), hon); return pin0(P, V, N, hon)
    def pareja_(V, N, T, n, fino=None, datos=None, semilla=3):
        mio = datos is not None and 'pelo' in datos and cap.get('h', (0,))[0] == len(V)
        if mio: datos = {**datos, **{f'c{i}': cb.lineal(np.clip(suyo(i, V, N, cap['h'][1]), 0, 1)) for i in range(n7)}}
        r = par0(V, N, T, n, fino, datos, semilla); cap['D'] = r[3] if mio else cap.get('D'); return r
    PT.PELAJES['_siete'] = SIETE[1]['capa']; PT.pintar, cb.pareja = pintar_, pareja_
    try: E, L = PT.malla(FLACO, '_siete', 'paradas', 'rosca', None, PELO, PUNTOS)
    finally: PT.pintar, cb.pareja = pin0, par0
    b = Barro(); [g(b) for g in (PT.tronco(FLACO), PT.cuello, PT.pata_del, PT.pata_tra, PT.cabeza)]; cu = L[0]; cuerpos = []
    for i in range(n7): q = cb.Trozo(cu.V, cu.N, cu.T, np.clip(cb.srgb(cap['D'][f'c{i}']), 0, 1), cu.mat, cu.H, cu.W, nombre='cuerpo'); cuerpos.append(q)
    def resto(i):
        """Lo demás, con los colores del perro `i`: siempre en el mismo orden y con los mismos puntos."""
        c, q = SIETE[i]['capa'], cuerpos[i]; O = list(PT.ojos(E, c)); ore = [PT.orejas(E, c, k) for k in ('paradas', 'mordida', 'una_caida')]; A = [(ore[0][0], 1), (ore[1][0], 2), (ore[0][1], 3), (ore[2][1], 4)]
        for z, g in A: z.grupo = np.full(len(z.V), g); O.append(z)
        co = PT.cola_(E, c, 'rosca', PELO); la = PT.lanudo(E, q, b, PELO); mas = PT.lanudo(E, q, b, 1.42, sem=17)[0]; mas.grupo = np.full(len(mas.V), 7)
        for z in [*co[1:], *la]: z.col = escarchado(z.col, z.V, z.N, .42)
        cl, ve = collar(E, q, b, SIETE[i]['collar']), venda(E, q, b); cl.grupo = np.full(len(cl.V), 5); ve.grupo = np.full(len(ve.V), 6); k = [.62, .7, .6, .5, .55, .6]; return O + co[:1] + [raleo(z, .55, 50) for z in co[1:]] + [raleo(z, k[j], 60 + j) for j, z in enumerate(la)] + [raleo(mas, .40, 70), cl, ve]
    R_ = [resto(i) for i in range(n7)]; tr = next(p for p in L if p.nombre == 'trufa'); L = [cu, tr] + R_[1]
    for q in L:
        if not hasattr(q, 'pelo'): q.pelo = np.zeros(len(q.V))
        if getattr(q, 'pelo', None) is not None and len(q.pelo) != len(q.V): q.pelo = np.full(len(q.V), float(np.mean(q.pelo)))
    for q, ao in zip(L, cb.oclusion([(q.V, q.N, q.T) for q in L], .012, .30)): q.ao = np.maximum(ao, .8) if q.nombre == 'ojo' else np.maximum(ao, .55) if q.nombre == 'mechon' else ao
    return E, L, [[cuerpos[i].col, np.tile(tr.col[:1], (len(tr.V), 1))] + [z.col for z in R_[i]] for i in range(n7)]
def junta_capas(L, capas):
    """La tabla de cada perro, en el orden del archivo. (El nivel liviano le suma puntos a alguna pieza: copian al que tienen más cerca.)"""
    de = [cKDTree(p.V[:len(c)]).query(p.V[len(c):])[1] if len(p.V) > len(c) else None for p, c in zip(L, capas[0])]; return [np.concatenate([c if d is None else np.concatenate([c, c[d]]) for c, d in zip(ca, de)]) for ca in capas]
# ---------------------------------------------------------------- lo que hacen entre ellos
def clips7(B, E):
    HO = lambda *a, **k: ma.hornear(B, *a, **k); mz = TH.mezcla; K = [k for k in PT.clips(B, .35) if k['n'] not in ('correr', 'galopar', 'senala', 'apoya')]; q0 = dict(PT.PIE, cuello=-4, cabeza_p=2)
    sen = B.pon(dict(cabeceo=-44, arco=22, estable=.92, cuello=-6, cabeza_p=4, oreja=8, cola=-10, dl_x=.014, dr_x=-.014, dl_g=8, dr_g=-8, tl_z=.255, tr_z=.255, tl_x=.034, tr_x=-.034, tl_l=-68, tr_l=-68, tl_lw=1, tr_lw=1, tl_p=40, tr_p=40, tl_o=16, tr_o=16, tl_g=10, tr_g=-10, dl_z=-.006, dr_z=-.006), 'raiz', y=.235, z=-.205)
    def lame(f):
        q = PI2 * f; pa = S(.0, .06, f) - S(.62, .70, f); g = math.sin(PI2 * 11 * f); return dict(q0, y=-.016 * pa, z=.022 * pa, cuello=6 + 4 * pa + 5.0 * g * pa, cabeza_p=-10 * pa - 13 * g * pa, cabeza_r=18 * pa * math.sin(q), cuello_y=5 * math.sin(q * 2) * pa + 24 * (S(.72, .78, f) - S(.90, .97, f)), cabeza_y=-4 * math.sin(q * 2) * pa + 20 * (S(.72, .78, f) - S(.90, .97, f)), oreja=-6 * pa + 26 * (S(.72, .78, f) - S(.90, .97, f)), cola_y=9 * math.sin(q * 3), arco=.8 * math.cos(3 * q))      # once lengüetazos, para, mira si queda algo, y sigue
    K.append(HO('lame', 5.2, lame, True, fps=15))
    def lamido(f): q = PI2 * f; pa = S(.0, .06, f) - S(.62, .72, f); g = math.sin(PI2 * 11 * f - .9); return dict(sen, cuello=sen['cuello'] + 9 * pa + 2.2 * g * pa, cabeza_p=-15 * pa, cabeza_r=-16 * pa + 2.5 * g * pa, cuello_y=-6 * pa, oreja=-30 * pa + 12 * (1 - pa), arco=sen['arco'] + .9 * math.cos(3 * q), cola_y=5 * math.sin(q * 2))      # las orejas para atrás y los ojos al cielo: se deja
    K.append(HO('lamido', 5.2, lamido, True, fps=15))
    COJO = dict(dl_y=.078, dl_z=.052, dl_t=46, dl_c=50, dl_v=1, x=-.010, y=-.010, cabeceo=2.5)
    def cojo(f): q = PI2 * f; t_ = S(.52, .58, f) - S(.74, .82, f); p = dict(q0, **COJO); p['dl_y'] = .078 - .066 * t_; p['dl_z'] = .052 - .030 * t_; p['dl_t'] = 46 - 34 * t_; p['dl_c'] = 50 - 40 * t_; p.update(cuello=-10 - 8 * t_ + 1.2 * math.cos(3 * q), cabeza_p=6 + 5 * t_, cabeza_y=10 * math.sin(q), oreja=4 + 10 * (S(.2, .24, f) - S(.34, .4, f)), arco=.8 * math.cos(3 * q)); return p      # la mano en el aire; prueba a apoyarla, y no
    K.append(HO('cojo', 5.0, cojo, True, fps=12)); M_ = TH.MARCHAS['caminar']
    def co(f): a = PI2 * (f - .24); sa = .5 + .5 * math.cos(a - .5); return {**TH.paso(f), **dict(cuello=-16 + 24 * sa, cabeza_p=8 - 12 * sa, y=-.012 + .020 * sa, x=-.014, cabeceo=-3.5 * sa, oreja=2 - 8 * sa, cola=-14, cola_y=6 * math.sin(a))}      # cuando le toca a la mano mala, la cabeza se va para arriba y se la saca de encima
    z = ma.Marcha(1.04, .56, M_.fases, dict(d=.60, t=.68), dict(d=.050, t=.040), M_.centro, M_.junta, M_.dobla, co, M_.empuja, M_.desde); K.append(HO('anda_cojo', z.dur, z, True, fps=24, ev=z.pisadas(z.dur), zancada=.56))
    def pide(f): q = PI2 * f; l = S(.30, .36, f) - S(.66, .74, f); return dict(sen, cuello=sen['cuello'] + 15 + 1.0 * math.cos(3 * q), cabeza_p=-9, cabeza_r=17 * l, oreja=36, cola_y=2 * math.sin(q), arco=sen['arco'] + .9 * math.cos(3 * q), dl_y=.030 * (S(.80, .84, f) - S(.88, .94, f)))
    K.append(HO('pide', 4.4, pide, True, fps=12))
    def rasca(t):
        u = S(.10, .45, t) - S(1.9, 2.3, t); g = math.sin(PI2 * 7.0 * t) * u; p = dict(sen); p.update(alabeo=9 * u, cuello=sen['cuello'] - 8 * u, cabeza_r=26 * u, cabeza_y=16 * u, cuello_r=10 * u, oreja=-26 * u, tl_y=.235 * u + .020 * g, tl_z=.255 + .175 * u + .030 * g, tl_x=.034 + .030 * u, tl_l=-68 * (1 - u), tl_lw=1 - u, tl_p=40 + 20 * u, tl_g=10 - 14 * u); return p
    K.append(HO('rasca', 2.4, rasca, fps=20, ev=dict(rasca=.6))); return K
def escribe():
    E, L, capas = malla7(); B = PT.bicho(E); K = clips7(B, E); N = {k['n']: k for k in K}; cb.liviana_de([p for p in L if p.nombre == 'cuerpo'], 1050); cb.liviana_de([p for p in L if p.nombre in ('trufa', 'cola')], 110); P = cb.juntar(L); capas = junta_capas(L, capas); assert all(len(k) == len(P.V) for k in capas); ru = f'{cb.SALIDA}/{ID}.c3d'; no = {k: N['caminar'] for k in ('correr', 'galopar')}; d = PT.ficha(ID, {**N, **no}, E, 'Los siete perros de Orm: un cuerpo, siete pelajes (`capa`), siete formas (`forma`).')
    d['marchas'] = [q for q in d['marchas'] if q['clip'] in ('caminar', 'olfatear')]; d['marchas'][0].pop('hasta', None); d['acciones'].update(lame=dict(clip='lame', mezcla=.3), lamido=dict(clip='lamido', mezcla=.3)); d['acciones']['espera'] = [dict(clip='sacudirse', mezcla=.2, cada=[18, 40])]
    d['variantes'] = [dict(n=q['n'], grupos=q['g'], peso=1, capa=i, talla=q['talla'], forma=q['forma'], collar=q['collar']) for i, q in enumerate(SIETE)]; cb.escribir_c3d(ru, ID, d['alto'], P, E, K, extra=dict(cadenas=d['cadenas'])); TH.pelaje(ru, L)
    b = open(ru, 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; k = json.loads(b[8:8 + n]); B_ = bytearray(b[8 + n:]); k['capas'] = []
    for c in capas:
        while len(B_) % 4: B_.append(0)
        k['capas'].append(len(B_)); B_.extend(cb._u8(c).tobytes())
    J = json.dumps(k, separators=(',', ':'), ensure_ascii=False).encode(); J += b' ' * (-len(J) % 4); open(ru, 'wb').write(b'C3D1' + struct.pack('<I', len(J)) + J + bytes(B_)); cb.escribir_ficha(ID, d); print(ID, sum(len(p.T) for p in L), 'triángulos,', sum(len(p.T2) for p in L), 'el liviano,', len(P.V), 'puntos,', len(E.n), 'huesos,', len(K), 'clips,', os.path.getsize(ru) // 1024, 'KB'); return E, L, capas, K
def ver(sal, E, L, capas, K):
    """Los siete en fila, de costado y de tres cuartos, sin navegador."""
    from PIL import Image; N = {k['n']: k for k in K}; O = []
    for az in (62, 20):
        for i, q in enumerate(SIETE):
            o = 0; M_ = []
            for p in L:
                z = cb.Trozo(p.V, p.N, p.T, capas[i][o:o + len(p.V)], p.mat, p.H, p.W, p.parte, 0, p.tela, p.ao, nombre=p.nombre); o += len(p.V); g = int(np.ravel(p.grupo)[0])
                if g == 0 or g in q['g']: M_.append(z)
            k = N['cojo' if 6 in q['g'] else 'quieto']; O.append(cb.tira(cb.juntar(M_), E, k, [3], az=az, el=16, ppm=215, tam=(224, 250), centro=(0, .42, 0)))
    im = [x if isinstance(x, Image.Image) else Image.fromarray(np.asarray(x)[..., :3].astype(np.uint8)) for x in O]; w, h = im[0].size; o = Image.new('RGB', (w * 7, h * 2)); [o.paste(x, ((i % 7) * w, (i // 7) * h)) for i, x in enumerate(im)]; o = o.resize((900, int(o.height * 900 / o.width))); o.save(sal); print(sal, o.size)
if __name__ == '__main__': q = escribe(); len(sys.argv) > 2 and sys.argv[1] == 'ver' and ver(sys.argv[2], *q)
