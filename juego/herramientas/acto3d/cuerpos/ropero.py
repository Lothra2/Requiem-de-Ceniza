"""El ropero de los héroes del acto 1 en 3D (28 dic 2026): todas las prendas que caen en el juego, cortadas a la medida de cada cuerpo. Una prenda es un grupo de la malla (`parte.g`): el juego la prende, la apaga y la
tiñe (contrato en notas/acto1_3d_heroes.md, quién prende qué en src/mundo3d/ropa3d.ts).

    import ropero
    ropero.viste(p, dict(talle=talle, brazo=brazo, pierna=pierna, cabeza=pelo_y_gafas))      # al final de `armar`, con la cara y las manos ya puestas en `p`

- `talle(c)`, `brazo(c, s)`, `pierna(c, s)`: las masas del cuerpo DESNUDO sumadas a una Carne (s = 1 su izquierda, -1 su derecha). De ahí salen todas las medidas. `cabeza(c)`, si hay: el pelo entero y lo que lleve en la
  cabeza (la corona y la máscara se cortan por encima de eso).
- `solo=['cuero', 'botas']` cose nada más esas; `solo=()` deja solo los moldes. Lo que no cambió sale de la carpeta temporal (la firma lleva el cuerpo, la postura y el código de cada prenda).
- El molde de la falda (cerrado, hasta el tobillo) y el de la capa son los que se sueltan en cada clip (`gente_ropa.mueve`): mandan las cadenas `tela_falda_<a..h>_<1..3>` y `tela_capa_<a..c>_<1..3>`. Todo lo demás que cuelga se
  ata a ellos con `cuelga(p, nombre, V, N, T, K, M, meta, grupo=, zona=)`: también lo propio de cada héroe.
- `bajo_casco(q)`: por dónde se corta el pelo que asoma con la capucha o con un casco abierto (grupo 2).
- Lo del templario (1 ene 2027): `p.boca_manga = dict(l=, r=)` (cuánto de la boca ancha de la túnica le queda: la del escudo va recogida), y `ROTA` y `CUELLO` (más abajo, en la capa): cómo termina y cómo se junta la que se ponga.
- Lo que un héroe puede traer distinto (la arcanista, heroe_arcanista.py): `p.cinto_mas` (cuánto más afuera va el cinto, si su traje lleva corsé), `p.pesa_mano(V, l)` (los pesos de un guante, si sus dedos no son los del taller) y `p.ceñido` (la cazadora: desde dónde se mete la manga debajo de su brazal y el pantalón debajo de sus botas) y `p.cinto_abre`.
- Un paño con forro: `r.forro(...)`. Es la misma malla ya cuajada, dada vuelta: con la suya propia asomaba en manchas al moverse.

Las costuras que hacen que cualquier mezcla cierre: en la línea del cinto todos los pechos miden lo mismo (`CINTO`), las mangas llegan a la muñeca, el guante y la bota van por encima de lo ceñido y por adentro de lo ancho, y
ningún cuello pasa de 12 cm del eje. Lo que se tiñe se pinta en gris (0,50 la base, 0,72 la luz, 0,16 lo hondo); el barro y la sangre van con su color, bien saturados, y así no se tiñen."""
import os, copy, math, time, hashlib, inspect, pickle, numpy as np
import gente as G, gente_cara as CA, gente_ropa as R, acero as AC, habitos as HA
from gente import C, cu, f, UNE, QUITA, CRUZA, u_, qmat, qmul, qinv, qrot, qnor, sm, mez, rn, ondas, campo_de, junta, curva, pega, cerco, hondo, c3, dice
n3 = lambda *a: np.array(a, float)
GR = dict(pelo=1, pelo_bajo=2, propio_torso=3, piel_torso=4, tela=5, camisa=6, cuero=7, tachas=8, malla=9, placas=10, tabardo=11, hueso=12, puas=13, pieles=14, capa=15, propio_piernas=16, calzas=17, quijotes=18, propio_manos=19, piel_manos=20, manos_cuero=21, manos_placas=22, manos_vendas=23, hombreras=24, propio_pies=25,
          pies_cuero=26, pies_placas=27, propio_cinto=28, cinto_cuero=29, cinto_placas=30, cinto_tela=31, capucha=32, turbante=33, gorro=34, nasal=35, abierto=36, celada=37, gran_yelmo=38, cuernos=39, mascara=40, calavera=41, ciervo=42, corona=43, arma=44, escudo=45, libro=46, orbe=47, talisman=48, arma_2=49, arma_3=50, lobo=58, lobo_alto=59, lobo_correas=60, cuerno=61)
ZO = dict(izq=0, torso=4, cabeza=8, manos=12, pies=16, cinto=20, arma=24, capa=28); PAÑO, OTRO, METAL, RIBETE = 0, 1, 2, 3
VER = 'r2'                                                                                              # subirlo cuando cambia algo común (medidas, pintura): todo lo guardado se vuelve a coser
CINTO, CINTO_G = 1.040, .021                                                                            # la línea del cinto (figura de pie) y cuánto queda ahí la ropa por encima de la piel, sea la que sea
US = [(i + .5) / 8 for i in range(8)]; NUDOS = (.045, .34, .66, .97); BARRO = c3(.215, .130, .062); SANGRE = c3(.200, .040, .034)

# ================================================================ el cuerpo, medido
def engorda(c, g, funde=0.0, tag=0, capa_=None):
    """Las mismas masas, `g` metros más gordas (lo que cava, más flaco) y fundidas al menos `funde`: la prenda pasa por encima de los huecos en vez de meterse. `capa_`: en qué capa de la Carne van."""
    L = []
    for t, op, capa, k, q, esf, ru, tg in c.L:
        q, esf, s = list(q), list(esf), (-g if op == QUITA else g)
        if t == C.CAP: q[6] += s; q[7] += s; mi = min(q[6], q[7])
        elif t == C.CHATA: r, fa = (q[6] + q[7]) / 2, q[11]; q[6] += s; q[7] += s; q[11] = (r + s) / max(r / fa + s, .004); mi = min(q[6], q[7])
        elif t == C.HUEVO: q[12] += s; q[13] += s; q[14] += s; mi = min(q[12:15])
        elif t == C.CAJA: q[12] += s; q[13] += s; q[14] += s; q[15] = max(.002, q[15] + s); mi = min(q[12:15])
        else: mi = 1
        if mi <= .002: continue
        esf[3] += s; L.append((t, op, capa if capa_ is None else capa_, k if op == QUITA else max(k, funde), q, esf, ru, tag))
    c.L = L; c.nc = max([c.nc] + [q[2] + 1 for q in L]); return c
class Medida:
    """El héroe y su cuerpo desnudo: de acá salen los campos (distancia a la piel) y los gruesos."""
    def __init__(s, p, q):
        s.p, s.e = p, p.e; s.q = dict(talle=q.get('talle'), brazo=q.get('brazo') or q.get('brazos'), pierna=q.get('pierna') or q.get('piernas'), cabeza=q.get('cabeza')); s._c, s._r = {}, {}; s.yc = p.w('spine_01', (0, CINTO, 0))[1]
    def masa(s, que='tbp', g=0.0, funde=0.0, tag=0, lados=(1, -1), en=None, capa=None):
        """`que`: t el talle, b los brazos, p las piernas. `en`: la Carne donde se suman."""
        c = s.p.masa()
        if 't' in que: s.q['talle'](c)
        if 'b' in que: [s.q['brazo'](c, l) for l in lados]
        if 'p' in que: [s.q['pierna'](c, l) for l in lados]
        engorda(c, g, funde, tag, capa)
        if en is not None: en.L += c.L; en.nc = max(en.nc, c.nc); return en
        return c
    def campo(s, que='tbp', g=0.0, funde=0.0):
        k = (que, round(g, 4), round(funde, 4))
        if k not in s._c: s._c[k] = campo_de(s.masa(que, g, funde))
        return s._c[k]
    def r(s, b, t, l=1, a=None):
        """Lo que mide de grueso un brazo o una pierna a la altura `t` de su hueso (el promedio de la vuelta, o hacia un lado: `a` en grados, 0 afuera, 90 adelante)."""
        k = (b, round(t, 3), l, a)
        if k not in s._r: c = s.p.c; o, R_ = c.m(b, (0, t, 0), l), c.giro_m(b, l); an = np.radians([a]) if a is not None else np.linspace(0, 2 * math.pi, 13)[:-1]; d = np.cos(an)[:, None] * R_[:, 0] + np.sin(an)[:, None] * R_[:, 2]; s._r[k] = float(alcanza(s.campo('b' if 'arm' in b else 'p'), o, d).mean())
        return s._r[k]
    def campo_pelo(s):
        """La cabeza con su pelo entero (y lo que lleve en ella): lo que la corona y la correa de la máscara tienen que rodear."""
        if 'pelo' not in s._c:
            p = s.p; c = p.masa(); h, R_, k, _ = CA.marco(c, p.kc); c.huevo(h((0, .024, -.012)), n3(.0830, .0930, .1060) * k, R_, k=.0); c.huevo(h((0, -.036, .010)), n3(.0800, .0800, .0880) * k, R_, k=.03); s.q['cabeza'] and s.q['cabeza'](c); s._c['pelo'] = campo_de(c)
        return s._c['pelo']
    def lado(s, y, a, que='t', b=None):
        """Del eje del tronco a la piel, a la altura `y` (figura de pie), hacia `a` grados (0 adelante, 90 a su izquierda)."""
        h = b or ('pelvis' if y < 1.0 else 'spine_01' if y < 1.11 else 'spine_02' if y < 1.24 else 'spine_03'); c = s.p.c; R_ = c.giro_w(h); t = math.radians(a); return float(alcanza(s.campo(que), c.w(h, (0, y, -.012)), (math.sin(t) * R_[:, 0] + math.cos(t) * R_[:, 2])[None])[0])
def alcanza(campo, o, d, off=0.0, r0=.006, r1=.42):
    """Desde `o` hacia `d` (uno o varios), a qué distancia se sale del cuerpo (la última vez que se cruza: con los brazos abiertos no hay otra)."""
    d = np.atleast_2d(d); o = np.broadcast_to(np.asarray(o, float), d.shape); x = np.linspace(r0, r1, 70); q = campo((o[:, None] + d[:, None] * x[None, :, None]).reshape(-1, 3))[0].reshape(len(d), -1) - off; k = np.maximum((q > 0).argmax(1), 1); i = np.arange(len(d)); a, b = q[i, k - 1], q[i, k]; return np.where((q > 0).any(1), x[k - 1] + (x[k] - x[k - 1]) * np.clip(-a / np.where(np.abs(b - a) < 1e-9, 1e-9, b - a), 0, 1), r1)
def bajo_casco(q):
    """Por dónde se corta el pelo que asoma con la capucha, el turbante o un casco abierto. `q`: los puntos en el sentido de la cabeza (el último que da gente_cara.marco). Positivo es lo que se queda."""
    x, y, z = np.asarray(q, float).T; a = np.degrees(np.arctan2(np.abs(x), z + .004)); borde = np.interp(a, [0, 28, 52, 80, 105, 140, 180], [.036, .032, .014, -.012, -.030, -.046, -.050]); r = np.hypot(x / .0830, (z + .010) / np.where(z > -.010, .1030, .0980)); return np.minimum(borde - y, np.where(y > -.095, (1.10 - r) * .09, .05))

# ================================================================ la pintura (en gris: el juego la tiñe)
def gris(t, frio=.045):
    """Un gris con apenas de color: lo hondo tira a frío y lo claro a cálido, para que teñido no quede chato."""
    t = np.clip(np.asarray(t, float), 0, 1)[..., None]; a = sm(.18, .66, t); return np.clip(t * ((1 - a) * n3(1 - frio, 1, 1 + frio) + a * n3(1 + frio * .8, 1, 1 - frio)), 0, 1)
def barro(K, V, n1, alto=.16, fuerza=.75, e=1.0):
    """El barro del camino, de abajo hacia arriba. Va en manchas enteras y bien saturadas: a medias, el juego lo teñiría del color de la prenda."""
    q = sm(alto * e, .02 * e, V[:, 1] + .05 * n1) + .30 * rn(V, 34, 77, 2); return mez(K, BARRO * (1 + .28 * n1)[:, None], fuerza * sm(.34, .62, q))
def mate(n, asp=.90, me=0.0, pasa=.06, em=0.0): return np.tile([asp, me, pasa, em], (n, 1)).astype(float)
def pliegue(V, N, T, it=26, tope=.0045):
    """Lomo (1) o valle (-1) de los pliegues grandes: cuánto sale cada punto de la misma forma alisada. Es lo que hace que un paño se lea de lejos."""
    from scipy.sparse import coo_matrix
    n = len(V); E = np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); A = coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)).tocsr(); A.data[:] = 1; g = np.maximum(np.asarray(A.sum(1)).ravel(), 1); P = V.copy(); d = np.median(np.linalg.norm(V[T[:, 0]] - V[T[:, 1]], axis=1)); it = int(np.clip(it * (.0052 / max(d, 1e-4)) ** 1.6, 6, 160))
    for _ in range(it): P = .3 * P + .7 * (A @ P) / g[:, None]
    q = ((V - P) * N).sum(1); return np.clip(q / tope, -1.4, 1.4)
def _pano(V, N, T, s0, cv=None, base=.42, luz=.70, honda=.13, veta=(30, 5), gasto=.60, mancha=.5, asp=.90, pasa=.07, pl=None):
    """Lana o lino: manchas anchas, el hilo a lo largo, el lomo de cada pliegue pelado y el fondo oscuro."""
    cv = hondo(V, N, T, 5) if cv is None else cv; n1, n2 = rn(V, 7, s0, 3), rn(V * n3(veta[0], veta[1], veta[0]), 5, s0 + 1, 2); k = base + (luz - base) * np.clip(mancha * .55 * sm(-.05, .6, n1) + .25 * sm(0, .6, n2) + gasto * sm(.53, .72, cv), 0, 1); k = k - (k - honda) * np.clip(.38 * sm(.0, -.6, n1) * mancha + .22 * sm(0, -.6, n2) + .82 * sm(.485, .28, cv), 0, .95); pl = pliegue(V, N, T) if pl is None else pl; k = k + (luz - k) * .60 * sm(.15, 1.0, pl) - (k - honda) * .62 * sm(.10, -1.0, pl); return gris(k), mate(len(V), asp, 0, pasa), cv, n1
def _cuero(V, N, T, s0, cv=None, base=.40, luz=.72, honda=.12, gasto=.85, asp=.60):
    """Cuero viejo: mate, con el lomo claro donde roza, grietas finas y lo hondo casi negro."""
    cv = hondo(V, N, T, 4) if cv is None else cv; n1, n2, n4 = rn(V, 8, s0, 3), rn(V, 30, s0 + 1, 2), rn(V, 75, s0 + 2, 2); k = base * (1 + .16 * n1 + .10 * n4); k = k + (luz - k) * np.clip(gasto * sm(.545, .74, cv) + .28 * sm(.15, .6, n2), 0, 1); k = k - (k - honda) * np.clip(.85 * sm(.475, .29, cv) + .30 * sm(.1, -.5, n1), 0, .95); M = mate(len(V), asp, 0, 0); M[:, 0] = np.clip(asp + .10 * n2 - .12 * sm(.56, .74, cv), .3, 1); return gris(k), M, cv, n1
def _chapa(V, N, T, tg, s0, cv=None, base=.50, luz=.86, honda=.12, me=.80, asp=.36, golpes=1.0, oxido=.55):
    """Placa forjada y usada: el canto pelado que corta la luz, manchas de bruñido, rayones, el óxido en lo hondo. Etiquetas de acero.py: 1 el canto, 4 por dentro, 5 correa, 7 hueco."""
    tg = np.asarray(tg); cv = hondo(V, N, T, 4) if cv is None else cv; n1, n2 = rn(V, 7, s0, 3), rn(V, 24, s0 + 1, 2); ra = 1 - np.abs(rn(V @ f.rot((.3, .5, .8), 1.1).T * n3(10, 95, 10), 1, s0 + 3, 2)) * 5; k = base * (1 + .22 * n1 + .14 * n2 * golpes); ca = sm(.56, .77, cv); k = k + (luz - k) * np.clip(ca * .92 + .22 * sm(.1, .55, n1) + .30 * sm(.55, 1.0, ra) * sm(.0, .3, n2), 0, 1); ho = sm(.470, .30, cv); k = k - (k - honda) * np.clip(ho * .88 + .20 * sm(.1, -.5, n1), 0, .95); k = np.where(tg == 1, k * .35 + luz * .62, k)
    her = oxido * np.clip(ho * .9 + .5 * sm(.28, .60, n2 * .6 + n1 * .5) - .6 * ca, 0, 1); K = mez(gris(k, .02), c3(.300, .150, .070) * (1 + .3 * n2)[:, None], her * .55); a = np.clip(asp + .20 * her + .10 * n2 - .10 * ca, .16, 1); m = me * (1 - .6 * her); K = np.where((tg == 4)[:, None], .035, K); K = np.where((tg == 7)[:, None], .012, K); k5 = tg == 5; K = np.where(k5[:, None], c3(.150, .100, .066) * (1 + .5 * sm(.5, .7, cv) - .5 * sm(.48, .3, cv))[:, None], K); no = np.isin(tg, (4, 5, 7)); return K, np.stack([np.where(no, .85, a), np.where(no, 0, m), 0 * a, 0 * a], 1), cv, n1

# ================================================================ lo que cuelga: los dos moldes y cómo se ata cualquier cosa a ellos
def _corte(p, M, b, t, l, n=24):
    """El corte de una pierna a la altura `t` de su hueso: el medio de verdad (los muslos salen hacia adelante) y el radio que la cubre."""
    c = p.c; o, R_ = c.m(b, (0, t, 0), l), c.giro_m(b, l); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; d = np.cos(a)[:, None] * R_[:, 0] + np.sin(a)[:, None] * R_[:, 2]; q = alcanza(M.campo('p'), o, d, 0, .006, .20); q = np.minimum(q, np.median(q) * 1.45); P = o + d * q[:, None]; m = (P.max(0) + P.min(0)) / 2; m = m - R_[:, 1] * ((m - o) @ R_[:, 1]); return m, float(np.quantile(np.linalg.norm(P - m, axis=1), .90))
def _bulto(p, M, g, lista=False):
    """Las piernas de este héroe con el pantalón, las placas o las botas más gruesas que se pueda poner, como huesos gordos."""
    J, e = p.J, p.e; L = [('pelvis', p.w('pelvis', (-.052, .945, -.024)), p.w('pelvis', (.052, .945, -.024)), .125 * e, .125 * e), ('pelvis', p.w('pelvis', (-.050, .925, -.066)), p.w('pelvis', (.050, .925, -.066)), .100 * e, .100 * e)]
    for l, q in (('l', 1), ('r', -1)):
        for h, ts in (('thigh', (.12, .36, .62, .97)), ('calf', (.04, .30, .60, .95))):
            S_ = [_corte(p, M, h, t, q) for t in ts]; L += [(f'{h}_{l}', a[0], b[0], a[1] + g, b[1] + g) for a, b in zip(S_, S_[1:])]
        d, t = J(f'foot_{l}'), J(f'ball_{l}'); L.append((f'foot_{l}', d + [0, -.040 * e, 0], t, .054 * e, .044 * e))
    return L if lista else R.Bulto(p, L)
class BajoCapa(R.Bulto):
    """Lo que empuja una capa. Uno de los huesos gordos hace de falda, la más ancha que se pueda llevar: con el cuerpo tendido se desinfla. Si no, la capa de un caído queda en el aire como una tabla."""
    def __init__(s, p, L, falda): super().__init__(p, L); s.falda = falda; s.arriba = qmat(p.Qp[s.h[falda]])[1].copy(); s.flaca = (.105 * p.e, .060 * p.e)
    def en(s, T, Q):
        A, B = super().en(T, Q); k = s.falda; de = 1 - sm(.35, .80, (qmat(Q[..., s.h[k], :])[..., 1, :] * s.arriba).sum(-1)); A[..., k, 1] -= de * (s.ra[k] - s.flaca[0]); B[..., k, 1] -= de * (s.rb[k] - s.flaca[1]); return A, B
def _bulto_capa(p, M, g=.058):
    """Lo que hay debajo de una capa: el tronco vestido, los hombros con sus láminas, los brazos y las piernas."""
    e, w = p.e, p.w; L = []
    for h, y in (('spine_01', 1.06), ('spine_02', 1.18), ('spine_03', 1.30), ('spine_03', 1.40)): a, b, x = M.lado(y, 0), M.lado(y, 180), (M.lado(y, 90) + M.lado(y, -90)) / 2; r_ = (a + b) / 2; x = max(0.0, x - r_); z = (a - b) / 2 - .012; L.append((h, w(h, (-x, y, z)), w(h, (x, y, z)), r_ + g, r_ + g))
    L.append(('spine_03', w('spine_03', (0, 1.44, -.030)), w('neck_01', (0, 1.53, -.018)), .090 * e, .078 * e))
    for l, s in (('l', 1), ('r', -1)): a, b, d = (p.J(f'{x}_{l}') for x in ('upperarm', 'lowerarm', 'hand')); L += [(f'clavicle_{l}', w('clavicle', (.070, 1.450, -.034), s), a, .066 * e + g * .5, M.r('upperarm', .10, s) + g), (f'upperarm_{l}', a, b, M.r('upperarm', .12, s) + g, M.r('upperarm', .95, s) + g * .7), (f'lowerarm_{l}', b, b + (d - b) * .85, M.r('lowerarm', .10, s) + g * .8, M.r('lowerarm', .85, s) + g * .8)]
    L.append(('pelvis', w('pelvis', (0, .95, -.030)), w('pelvis', (0, .30, -.045)), .180 * e, .275 * e)); return BajoCapa(p, L + _bulto(p, M, .030, True), len(L) - 1)
def alza_pierna(p, T, Q, l, sube):
    """Lo que hace el juego cuando un pie pisa más alto que el otro (`asienta` en cuerpo.ts): el pie sube y la rodilla se dobla sola. La tela del clip no se entera, así que hay que tenerlo en cuenta al repartir los pesos."""
    a, b, c = (p.esq.i[f'{h}_{l}'] for h in ('thigh', 'calf', 'foot')); T, Q = T.copy(), Q.copy(); A, B, D = T[a].copy(), T[b].copy(), T[c].copy(); l1, l2 = np.linalg.norm(B - A), np.linalg.norm(D - B); t = D + [0, sube, 0] - A; d = min(np.linalg.norm(t), (l1 + l2) * .9995); u = u_(t); n = (B - A) - u * ((B - A) @ u); n = u_(n) if np.linalg.norm(n) > 1e-3 else n3(0, 0, 1); co = np.clip((l1 ** 2 + d ** 2 - l2 ** 2) / (2 * l1 * d), -1, 1); K = u * l1 * co + n * l1 * math.sqrt(1 - co ** 2); q1 = C.qentre(u_(B - A), u_(K)); q2 = C.qentre(u_(qrot(q1, D - B)), u_(u * d - K)); Q[a] = qmul(q1, Q[a]); Q[b] = qmul(q2, qmul(q1, Q[b])); T[b] = A + K; T[c] = A + u * d; return T, Q
def afuera(s, p, F, margen=.006, tope=.050, cose=(.03, .13)):
    """Lo que en algún momento queda metido en una pierna sale: cada prenda se corre hacia afuera, en el lugar justo, lo que le falte. Se mide con los pesos de verdad, con los pies parejos y en una cuesta."""
    from scipy.ndimage import gaussian_filter, maximum_filter
    T0, Q0 = p.esq.mundo(); R0 = qmat(qinv(Q0)); n0 = len(p.post.n); Q_ = {}; X0 = s.X0.reshape(*s.nr, 3); N0 = u_(np.cross((np.roll(X0, -1, 0) - np.roll(X0, 1, 0)) if s.cerrada else np.gradient(X0, axis=0), np.gradient(X0, axis=1))); ce = X0.mean(0, keepdims=True) if s.cerrada else (p.Tp[p.post.i['spine_02']] + p.Tp[p.post.i['pelvis']]) / 2; N0 = N0 * np.sign((N0 * (X0 - ce)).sum()); mo = ('wrap' if s.cerrada else 'nearest', 'nearest')
    for m in p.L:
        if getattr(m, 'tela', None) and m.tela[0] == s.nombre: Q_.setdefault(int(m.j[3][0] % 1000), []).append(m)
    Fr = []
    for pe, T, Q, Y in F: j = np.unique(np.linspace(0, len(T) - 1, min(len(T), 12 if pe >= 4 else 5)).astype(int)); Fr += [(T[k], Q[k], pe >= 1.05 and pe != 1.5) for k in j]
    dic = []
    for g, L in Q_.items():
        ga = s.gordo.get(g, 0.0) - s.g + .013 if s.g else 0.0; G_ = np.zeros(s.nr); V = np.concatenate([np.asarray(m.j[0], float) for m in L]); uv = np.concatenate([m.tela[1][m.de_j] for m in L]); I, W = C.mejores(s.pesos(uv[:, 0], uv[:, 1], p), np.arange(p.nb)); I = np.asarray(I, int); ve = [np.zeros((0, len(V))), np.zeros((0, len(V)))]; antes = 0.0
        for vez in range(2):
            D = [[], []]
            for T, Q, si in Fr:
                R_ = np.einsum('bij,bjk->bik', qmat(Q), R0); t = T - np.einsum('bij,bj->bi', R_, T0); X = np.einsum('vk,vki->vi', W, np.einsum('vkij,vj->vki', R_[I], V) + t[I]); A, B = s.b.en(T[:n0], Q[:n0]); d = np.full(len(X), 9.0)
                for a, b, ra, rb in zip(A, B, s.b.ra + ga, s.b.rb + ga): ab = b - a; h = np.clip((X - a) @ ab / max(ab @ ab, 1e-9), 0, 1); d = np.minimum(d, np.linalg.norm(X - a - h[:, None] * ab, axis=1) - (ra + (rb - ra) * h))
                D[0 if si else 1].append(np.clip(margen - d, 0, tope))
            q = np.maximum(np.quantile(np.array(D[0]), .97, axis=0) if D[0] else 0, np.quantile(np.array(D[1]), .80, axis=0) * .8 if D[1] else 0) * sm(*cose, uv[:, 1]); antes = antes or float((np.array(D[0]) > margen + .003).mean()); H_ = np.zeros(s.nr); np.maximum.at(H_, ((np.round(uv[:, 0] * s.nr[0]).astype(int) % s.nr[0]) if s.cerrada else np.argmin(np.abs(s.ur[None] - uv[:, :1]), 1), np.argmin(np.abs(s.vr[None] - uv[:, 1:2]), 1)), q); H_ = maximum_filter(H_, (3, 3), mode=mo); H_ = np.maximum(gaussian_filter(H_, (1.1, .9), mode=mo), H_ * .7); H_ = np.minimum(H_, tope - G_); G_ += H_; V = V + s.en(uv[:, 0], uv[:, 1], H_) * u_(s.en(uv[:, 0], uv[:, 1], N0))
        o = 0
        for m in L: j = list(m.j); n = len(j[0]); j[0] = V[o:o + n].astype(np.asarray(j[0]).dtype); m.j = tuple(j); o += n
        dic.append(f'{ {v: k for k, v in GR.items()}.get(g, g) } {antes:.1%} metido, sale hasta {G_.max() * 100:.1f} cm')
    dic and dice(f'{s.nombre}, lo que se metía en el cuerpo:', '; '.join(dic))
class Capa(R.Pano):
    """La capa: tres cadenas en la espalda. Lo que se mete en los hombros o en las piernas sale hacia atrás."""
    gordo = {}; g = 0.0
    def reparte(s, p, F, dice_=True): F = list(F); super().reparte(p, F, dice_); afuera(s, p, F, .008, .070, (.10, .24))
class Molde(R.Pano):
    """El paño de siempre, con los muslos y las canillas entre los huesos que lo pueden llevar: lo que la rodilla empuja se va con ella y no asoma, tampoco cuando el piso está inclinado."""
    forma = property(lambda s: 50.0, lambda s, v: None)                                                # el cuerpo de la tela: cuánto tira a su lugar (1/s²). Sin nada, al agacharse o saltar una falda corta se daba vuelta y quedaba encima de la espalda. (Es de la clase: vale también para lo que ya está armado y guardado)
    def corre(s, F, bucle, fps, piso=.012, viento=0.0, vel=0.0, **k): return super().corre(F, bucle, fps, piso, viento, vel, **{'previa': 1.0, 'quieta': .8, **k})   # (llega a la primera postura sin apuro y se asienta)
    def empuja(s, Y, F0, F1, veces=9):
        """El paño ya caído cuando las piernas pasan de una postura a otra: se corre lo justo."""
        A0, B0 = s.b.en(*F0); A1, B1 = s.b.en(*F1); X = Y.copy(); w = s.w; fijo = X[w == 0].copy()
        for k in range(veces):
            e = (k + 1) / veces; A, B = A0 + (A1 - A0) * e, B0 + (B1 - B0) * e; P = X.copy(); VA = np.zeros_like(A); R._choca(X, P, w, A, B, s.b.ra, s.b.rb, VA, s.off, .0, .06); R._tensa(X, w, s.E, s.L, s.kt, s.kc, 10); R._choca(X, P, w, A, B, s.b.ra, s.b.rb, VA, s.off, .0, .06); X[w == 0] = fijo
        return X
    def cuestas(s, p, F, subes=(.06, .13)):
        """Unos cuadros de cada clip de andar con un pie más alto que el otro: (peso, T, Q, paño)."""
        n0 = len(p.post.n); O = []
        for pe, T, Q, Y in F:
            if pe < 4: continue
            for l in 'lr':
                for su in subes:
                    j = np.linspace(0, len(Y) - 1, 5).astype(int)[:-1]; L = [(lambda f1: (f1[0], f1[1], s.empuja(Y[k], (T[k, :n0], Q[k, :n0]), (f1[0][:n0], f1[1][:n0]))))(alza_pierna(p, T[k], Q[k], l, su * p.e)) for k in j]; O.append((pe * .22, *(np.stack([q[a] for q in L]) for a in range(3))))
        return O
    def reparte(s, p, F, dice_=True):
        nb, i = p.nb, p.esq.i; W0 = s.inicial(nb, i); cos = set(np.nonzero(s.Wc.sum(0) > .5)[0].tolist()); pi = {i[f'{h}_{l}']: (h, 1 if l == 'l' else -1) for h in ('thigh', 'calf') for l in 'lr'}; hu = sorted({i[h] for hs in s.J.values() for h in hs} | cos | set(pi)); n = len(s.X0); ca = np.zeros((n, len(hu)), bool); an = 1.55 / max(1, len(s.ca)); x = s.X0[:, 0] - p.J('pelvis')[0]
        for k, h in enumerate(hu):
            if h in pi: q, l = pi[h]; ca[:, k] = (x * l > -.035 * p.e) & ((s.v > .05) & (s.v < .80) if q == 'thigh' else s.v > .42)
            elif h in cos: ca[:, k] = (s.v < .55) | (s.Wc[:, h] > .02)
            else: a = next(a for a, hs in s.J.items() if p.esq.n[h] in hs); du = np.abs(s.u - s.ca[a][0]); du = np.minimum(du, 1 - du); ca[:, k] = du < an
        F = list(F) + s.cuestas(p, F); T0, Q0 = p.esq.mundo(); R0 = qmat(qinv(Q0))[hu]; HH, GG, f2 = np.zeros((n, len(hu), len(hu))), np.zeros((n, len(hu))), 0.0; Z = []
        for pe, T, Q, Y in F:
            R_ = np.einsum('fbij,bjk->fbik', qmat(Q[:, hu]), R0); t = T[:, hu] - np.einsum('fbij,bj->fbi', R_, T0[hu]); Z.append((R_, t, T, Q, Y))
            for k in range(len(Y)): P_ = np.einsum('bij,vj->vbi', R_[k], s.X0) + t[k] - Y[k][:, None]; HH += pe / len(Y) * np.einsum('vbi,vci->vbc', P_, P_)
            f2 += pe
        W0 = W0[:, hu]; W = W0 * ca + .02 * ca; W /= np.maximum(W.sum(1, keepdims=True), 1e-9); e = lambda W_: np.sqrt(np.maximum(np.einsum('va,vab,vb->v', W_, HH, W_), 0) / f2); e0 = e(W0 / np.maximum(W0.sum(1, keepdims=True), 1e-9)); al = W.copy(); red_ = lambda W: W.reshape(*s.nr, -1); vec = lambda M: [np.roll(M, 1, 0), np.roll(M, -1, 0), np.concatenate([M[:, :1], M[:, :-1]], 1), np.concatenate([M[:, 1:], M[:, -1:]], 1)]
        for lam in (.012, .012, .02, .03): R._resuelve(HH, GG, W, al, ca, lam, 40); M = red_(W); al = (M * 2 + sum(vec(M))).reshape(n, -1) / 6
        c4 = np.zeros_like(ca); np.put_along_axis(c4, np.argsort(-al, 1)[:, :4], True, 1); W = al * c4; W /= W.sum(1, keepdims=True); R._resuelve(HH, GG, W, W.copy(), c4 & (al > .01), .04, 40); W = np.where(s.w[:, None] > 0, W, W0); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
        for _ in range(2): M = red_(W); W = np.where(s.w[:, None] > 0, ((M * 2 + sum(vec(M))) / 6).reshape(n, -1), W)
        W /= np.maximum(W.sum(1, keepdims=True), 1e-9); O = np.zeros((n, nb)); O[:, hu] = W; s.W = O; m = s.w > 0; ma, pe_ = [], []
        for R_, t, T, Q, Y in Z:                                                                       # cuánto se mete en las piernas lo que de verdad se va a ver
            A, B = s.b.en(T[:, :len(p.post.n)], Q[:, :len(p.post.n)])
            for k in range(len(Y)):
                X = np.einsum('vb,vbi->vi', W, np.einsum('bij,vj->vbi', R_[k], s.X0) + t[k]); d = np.full(n, 9.0)
                for a, b, ra, rb in zip(A[k], B[k], s.b.ra, s.b.rb): ab = b - a; h = np.clip((X - a) @ ab / max(ab @ ab, 1e-9), 0, 1); d = np.minimum(d, np.linalg.norm(X - a - h[:, None] * ab, axis=1) - (ra + (rb - ra) * h))
                ma.append((d[m] < -.004).mean()); pe_.append(max(0.0, -float(np.quantile(d[m], .01))))
        if dice_: dice(f'{s.nombre}: se aparta de lo simulado {np.sqrt((e0[m] ** 2).mean()) * 100:.1f} cm con los pesos de entrada y {np.sqrt((e(W)[m] ** 2).mean()) * 100:.1f} con los suyos; metido en las piernas: {np.mean(ma):.1%} del paño, el peor cuadro {max(ma):.1%}, hasta {max(pe_) * 100:.1f} cm')
        s.afuera(p, F)
    gordo = {}                                                                                         # {grupo: lo que miden de más las piernas debajo de esa prenda (los muslos de placa)}
    def afuera(s, p, F): afuera(s, p, F)
def molde(p, M, ruedo=.105, g=.024):
    """La falda cerrada que se suelta en cada clip. No se ve: le dice a todo lo que cuelga de la cintura cómo moverse. Ocho cadenas, corridas medio lugar: la primera y la última van cada una sobre un muslo."""
    if 'falda' in p.panos: return p.panos['falda']
    b = M.masa('p', g, .05); b.huevo(p.w('pelvis', (0, .940, -.030)), n3(.150, .105, .128) * p.e, p.c.giro_w('pelvis'), k=.05); X, u, v, m = R.molde_falda(p, M.campo('tp', CINTO_G, .03), M.yc, ruedo * p.e, vuelo=.150, frunces=11, hondo_=.020, nu=112, nv=40, off=.004, dado=3); X = R.suelta(X, m, True, np.where(v < .030, 1.0, 0), b.tabla(), .012, cuadros=44, viento=(0, 0, -.2))
    pa = Molde(p, 'falda', X, m, True, .03, lambda V: p.altura_pesos(V), {'abcdefgh'[i]: (US[i], list(NUDOS)) for i in range(8)}, 'pelvis', _bulto(p, M, g), off=.020, abre=.45, aire=.20, forma=0.0); pa.g = g; pa.gordo = {GR['cuero']: .030, GR['placas']: .036, GR['tabardo']: .048}; return pa
def molde_capa(p, M):
    """La capa que se suelta en cada clip: angosta entre los hombros, por encima de las láminas de atrás, y ancha en la pantorrilla."""
    if 'capa' in p.panos: return p.panos['capa']
    e = p.e; b = M.masa('t', .061, .08); b.L += M.masa('b', .054, .06).L; b.L += M.masa('p', .026, .05).L
    for s in (1, -1): b.huevo(b.m('upperarm', (.012, .00, -.004), s), n3(M.r('upperarm', .10, s) + .066, .126 * e, M.r('upperarm', .10, s) + .068), b.giro_m('upperarm', s), k=.04)
    b.cap(p.w('pelvis', (0, .97, -.030)), p.w('pelvis', (0, .16, -.050)), .182 * e, .334 * e, k=.05); X, u, v, m = R.molde_manto(p, p.w('neck_01', (0, 1.492, 0))[1], .098 * e, ([0, 100, 140, 180], [1.02 * e, 1.02 * e, 1.06 * e, 1.08 * e]), .40, 117, 117, 8, .018, 64, 34, z0=p.w('neck_01', (0, 1.50, -.020))[2], cae_=.030, campo=campo_de(b), off=.010, desde=.22); X = R.suelta(X, m, False, np.where(v < .055, 1.0, 0), b.tabla(), .010, cuadros=48, viento=(0, 0, -.35))
    pa = Capa(p, 'capa', X, m, False, .06, lambda V: p.torso_pesos(V, M.masa('t')), {'abc'[i]: (q, [.20, .46, .72, .98]) for i, q in enumerate((.14, .5, .86))}, 'spine_03', _bulto_capa(p, M), off=.014, abre=.30, aire=.2402, forma=2.6); return pa
def _uv_falda(p, pa, V):
    """Por dónde del molde va cada punto: por su vuelta y su alto (el pliegue no cuenta)."""
    from scipy.spatial import cKDTree
    if not hasattr(pa, '_fino'): n = pa.n0; P = pa.X.reshape(*n, 3); P = np.concatenate([P[-3:], P, P[:4]]); q = C.afina(P, 4)[12:-13]; u, v = np.arange(len(q)) / len(q), np.linspace(0, 1, q.shape[1]); pa._fino = (q.reshape(-1, 3), np.repeat(u, len(v)), np.tile(v, len(u)))
    Q, u, v = pa._fino; pc, pi = p.w('pelvis', (0, .95, -.012)), (p.Tp[p.post.i['foot_l']] + p.Tp[p.post.i['foot_r']]) / 2
    def ci(X): t = np.clip((pc[1] - X[:, 1]) / (pc[1] - pi[1]), 0, 1)[:, None]; o = pc + (pi - pc) * t * .7; a = np.arctan2(X[:, 0] - o[:, 0], X[:, 2] - o[:, 2]); return np.stack([np.sin(a) * .22, X[:, 1], np.cos(a) * .22], 1)
    j = cKDTree(ci(Q)).query(ci(np.asarray(V, float)))[1]; return np.stack([u[j], v[j]], 1)
def _uv_capa(p, pa, V):
    from scipy.spatial import cKDTree
    if not hasattr(pa, '_fino'): q = C.afina(pa.X.reshape(*pa.n0, 3), 4); u, v = np.linspace(0, 1, q.shape[0]), np.linspace(0, 1, q.shape[1]); pa._fino = (q.reshape(-1, 3), np.repeat(u, len(v)), np.tile(v, len(u)))
    Q, u, v = pa._fino; j = cKDTree(Q).query(np.asarray(V, float))[1]; return np.stack([u[j], v[j]], 1)
def cuelga(p, nombre, V, N, T, K, M, meta, pano='falda', uv=None, **k):
    """Ata una malla cualquiera a un molde (la falda o la capa): en cada clip se mueve con lo que hizo el molde ahí. Da la pieza."""
    pa = p.panos[pano]; uv = (_uv_falda if pano == 'falda' else _uv_capa)(p, pa, V) if uv is None else np.asarray(uv, float); m = p.mete(nombre, V, N, T, K, M, pa.pesos(uv[:, 0], uv[:, 1], p), meta, **{'fina': 1.0, **k}); m.tela = (pano, uv); return m

def en_vuelta(uv): uv = np.asarray(uv, float); a = uv[:, 0] * 2 * math.pi; return np.stack([np.cos(a), np.sin(a), uv[:, 1]], 1)
def de_vuelta(q): return np.stack([(np.arctan2(q[:, 1], q[:, 0]) / (2 * math.pi)) % 1.0, q[:, 2]], 1)
def corta_tela(t, g, K, M):
    """`Tela.corta`, sin que los puntos nuevos de la costura (donde u pasa de 1 a 0) se vayan a la espalda."""
    M = np.broadcast_to(np.asarray(M, float), (len(t.V), 4)); V, T, N, K, M, q = C.recorta(t.V, t.T, g, t.N, K, M, en_vuelta(np.stack([t.u, t.v], 1))); return V, u_(N), T, np.clip(K, 0, 1), M, de_vuelta(q)
class Caida:
    """Un paño que cae una sola vez, en reposo: después lo mueve el molde. Tiene lo que pide `gente_ropa.Tela`."""
    def __init__(s, nombre, X, n, cerrada): s.nombre, s.X, s.n0, s.cerrada = nombre, X, n, cerrada

# ================================================================ la mesa de coser
class Ropero:
    """Lo que tiene a mano cada prenda: el héroe (`p`), su cuerpo medido (`M`) y cómo sumar piezas. Cada prenda es una función `def cuero(r)` que llama a `r.cose`, `r.mete` o `r.cuelga`."""
    def __init__(s, p, M): s.p, s.M, s.e, s.g, s.L = p, M, p.e, 0, []; s.yc = M.yc; s.caidas = {}; s.forros = []
    # ---- sumar piezas
    def _cinto(s, V):
        """En una cadera que se abre rápido (`p.cinto_abre`, la cazadora) el canto de abajo del cinto sale ese tanto: si no, lo tapa el vuelo de la falda."""
        k = getattr(s.p, 'cinto_abre', 0)
        if not k or s.g not in (GR['cinto_cuero'], GR['cinto_placas'], GR['cinto_tela']): return V
        d = (np.asarray(V, float) - s.p.w('spine_01', (0, CINTO, -.012))) * n3(1, 0, 1); return V + u_(d) * (k * np.clip((s.yc - np.asarray(V)[:, 1]) / (.030 * s.e), -.35, 1.15))[:, None]
    def mete(s, nombre, V, N, T, K, M, W, meta, zona=0, liviana=.25, **k):
        V = s._cinto(V); p = s.p; viejo, p.L = p.L, []; m = p.mete(nombre, V, N, T, K, M, W, meta, grupo=s.g, zona=zona, liviana=liviana, **{'fina': 1.0, 'piso': .34, 'color': .016, **k}); p.L = viejo; s.L.append(m); return m
    def cuelga(s, nombre, V, N, T, K, M, meta, zona=0, pano='falda', uv=None, liviana=.25, **k):
        V = s._cinto(V); p = s.p; viejo, p.L = p.L, []; m = cuelga(p, nombre, V, N, T, K, M, meta, pano, uv, grupo=s.g, zona=zona, liviana=liviana, **{'piso': .32, 'borde': 30.0, 'color': .016, **k}); p.L = viejo; s.L.append(m); return m
    def pesos(s, V, c, tg=None, como='mangas'):
        p = s.p
        if callable(como): return como(V)
        if como == 'torso': return p.torso_pesos(V, c)
        if como == 'alto': return p.altura_pesos(V)
        if isinstance(como, (list, tuple)): return p.carne_pesos(V, c, list(como))
        return None
    def cose(s, nombre, esculpe, meta, s0, zona=0, h=.0052, pinta=None, pliega=None, corta=None, pesos='mangas', mover=None, zonas=None, etiqueta=None, **k):
        """Algo cosido: se esculpe, se arruga, se pinta y se ata al cuerpo. `pinta(V, N, T, tg, s0)` da (K, M, cv, n1). `corta(V, tg)`: lo que queda (positivo). `mover(V, N, tg)`: el último empujón a la forma. `zonas`: {etiqueta: (zona, triángulos)}, lo que sale aparte con otro tinte. En `r.ult` quedan V, N, T y W ya cortados."""
        p = s.p; c = p.masa(); esculpe(c); V, N, T, tg = c.malla(h); tg = np.round(tg[:, 0] if np.ndim(tg) > 1 else tg).astype(int)
        if pliega: V, N = C.pliega(V, N, T, pliega(c), 1.0, p.s0 + s0)
        if mover: V = mover(V, N, tg); N = C.normales_de(V, T)
        if etiqueta: tg = np.asarray(etiqueta(V, tg)).astype(int)
        K, M, cv, n1 = (pinta or (lambda V, N, T, tg, s_: _pano(V, N, T, s_)))(V, N, T, tg, p.s0 + s0)
        if pesos == 'mangas': W = G.parejo(np.where(p.es_manga(V, tg)[:, None], p.carne_pesos(V, c), p.torso_pesos(V, c)), T)
        elif pesos == 'carne': W = p.carne_pesos(V, c)
        elif isinstance(pesos, str) and pesos in p.esq.i: W = p.tabla(len(V), **{pesos: 1.0})
        else: W = s.pesos(V, c, tg, pesos)
        if corta: V, T, N, K, W, M, tg = C.recorta(V, T, corta(V, tg), N, K, W, M, tg.astype(float)); N, tg = u_(N), np.round(np.asarray(tg).reshape(len(V), -1)[:, 0]).astype(int)
        s.ult = (V, N, T, W); de = np.zeros(len(T), int)
        for t in (zonas or {}): de[(tg[T] == t).sum(1) >= 2] = t                                        # lo que va en otra zona (el canto de una chapa, un galón esculpido) sale como pieza aparte
        for t in np.unique(de): q = T[de == t]; us = np.unique(q); g = np.full(len(V), -1); g[us] = np.arange(len(us)); z, me = (zona, meta) if t == 0 else zonas[t]; s.mete(nombre if t == 0 else f'{nombre}_{t}', V[us], N[us], g[q].astype(np.int32), K[us], M[us], W[us], me, z, **k)
        return V, W, c
    def forro(s, de, nombre, adentro, pinta, materia, zona):
        """Lo de adentro de un paño: la misma malla ya cuajada, dada vuelta y un pelo más adentro, en los dos niveles y con los mismos pesos. Así nunca asoma por afuera. `pinta(V, v)`: el color, con el alto de cada punto en su paño."""
        s.forros.append((de, nombre, adentro, pinta, materia, zona))
    # ---- medidas de siempre
    def ceñida(s, parte, antes=None):
        """El último empujón de una manga (`brazo`) o un pantalón (`pierna`) en un héroe que lleva lo suyo por fuera (la cazadora: su brazal y sus botas). `p.ceñido = dict(brazo=[(t0, t1, alto), ...], pierna=[...])`: de `t0` a `t1` del antebrazo (o de la canilla) la tela se pega hasta quedar a `alto` de la piel, y sigue así. Solo achica. Nada si el héroe no lo pide."""
        L = (getattr(s.p, 'ceñido', None) or {}).get(parte)
        if not L: return antes
        h, hijo, que = dict(brazo=('lowerarm', 'hand', 'b'), pierna=('calf', 'foot', 'p'))[parte]; F = s.M.campo(que)
        def mueve(V, N, tg):
            V = np.array(antes(V, N, tg) if antes else V); t = np.where(s.lado_de(V) > 0, s.a_lo_largo(V, 'l', h, hijo), s.a_lo_largo(V, 'r', h, hijo))
            for t0, t1, alto in L:
                w = sm(t0, t1, t); k = w > 0; d0 = F(V[k])[0]; meta = d0 + (np.minimum(d0, alto) - d0) * w[k]
                for _ in range(4): d, n = F(V[k])[:2]; V[k] = V[k] - n * np.maximum(d - meta, 0)[:, None]
            return V
        return mueve
    def w(s, b, p, l=1): return s.p.w(b, p, l)
    def a_lo_largo(s, V, l, h='lowerarm', hijo='hand'): return s.p.a_lo_largo(V, f'{h}_{l}', f'{hijo}_{l}')
    def lado_de(s, V): return np.where(V[:, 0] > s.p.J('spine_02')[0], 1, -1)
    def cinturon(s, V, N, alto=.034, g=None, suave=.030):
        """En la línea del cinto todos los pechos miden lo mismo: así cualquier cinto le queda a cualquier pecho."""
        d, n = s.M.campo('tp', 0, .03)(V); n = u_(n * n3(1, .15, 1)); q = np.abs(V[:, 1] - s.yc); w = sm((alto + suave) * s.e, alto * s.e, q) * sm(.105, .075, d); return V + n * ((CINTO_G if g is None else g) - d)[:, None] * w[:, None]
    # ---- paños que cuelgan
    def falda(s, clave, ruedo, vuelo, frunces, hondo_, g=.014, off=.010, nu=112, nv=36, dado=1, liso=0.0, y0=None, sobre=0.0, capas=(), que='p', alza=None, cadera=0.0, viento=-.2):
        """Corta un paño cerrado que nace en la línea del cinto y lo deja caer sobre las piernas (`g`: lo gordo del pantalón de abajo; `sobre`: cuánto más afuera nace). Da la `Tela`."""
        p, M, e = s.p, s.M, s.e; b = M.masa(que, g, .04); b.huevo(p.w('pelvis', (0, .945, -.030)), n3(.146 + cadera, .100, .124 + cadera) * e, p.c.giro_w('pelvis'), k=.05); X, u, v, m = R.molde_falda(p, M.campo('tp', CINTO_G + sobre, .03), s.yc if y0 is None else y0, ruedo, vuelo=vuelo, frunces=frunces, hondo_=hondo_, nu=nu, nv=nv, off=.003, dado=dado, liso=liso, alza=alza); X = R.suelta(X, m, True, np.where(v < .030, 1.0, 0), b.tabla(), off, capas, cuadros=44, viento=(0, 0, viento)); q = Caida('falda', X, m, True); s.caidas[clave] = q; return q
    def ribete(s, nombre, V, N, T, uv, ancho, zona, meta=9999, vale=None, alza=.0032, paso=.034, minimo=.10, base=.56, s0=0, pano='falda', W=None, M=None, **k):
        """La cinta cosida por el borde de un paño ya cortado."""
        atr = en_vuelta(uv) if W is None else W; v, n, t, a, d = HA.orla(V, N, T, atr, ancho=ancho, paso=paso, alza=alza, minimo=minimo, vale=vale); a = de_vuelta(a) if W is None else a; n1 = rn(v, 26, s.p.s0 + 900 + s0, 2); K = gris(base * (1 + .22 * n1 + .16 * (1 - np.abs(2 * d - 1)))); Mm = mate(len(v), .62, .12, 0) if M is None else np.tile(M, (len(v), 1)); f_ = s.cuelga if W is None else s.mete
        return s.cuelga(nombre, v, n, t, K, Mm, meta, zona, pano, a, **{'liviana': .45, 'piso': .5, **k}) if W is None else s.mete(nombre, v, n, t, K, Mm, a, meta, zona, **{'liviana': .45, 'piso': .5, **k})

def _sombra(p, M):
    """El cuerpo desnudo y la cabeza, gruesos: lo que le hace sombra a cualquier prenda."""
    c = M.masa('tbp', 0); CA.rostro(c, p.kc, getattr(p, 'rasgos', {}), False); V, N, T, _ = c.malla(.011); return G.Pieza('desnudo', V, G.u_(N), T, np.full((len(V), 3), .5), pesos=C.uno(len(V), 0))
class PiezaLista(G.Pieza):
    """Una pieza que ya viene bajada a sus triángulos y con su sombra."""
    def cuaja(s): return s
def _lista(m, p):
    """Lo que se guarda de una pieza ya cuajada: nada de lo denso, y los pesos por nombre de hueso."""
    j = list(m.j); I = np.asarray(j[7], int); us = np.unique(I); j[7] = np.searchsorted(us, I); return dict(nombre=m.nombre, j=[np.asarray(x) for x in j], huesos=[p.esq.n[i] for i in us], zona=m.zona, tela=(m.tela[0], m.tela[1][m.de_j]) if m.tela else None, nivel=m.nivel, liviana=m.liviana, piso=m.piso, prende=m.prende, grupo=int(m.j[3][0] % 1000), forro=getattr(m, 'forro', None))
def templa(M, me=.65, mas=.07):
    """El acero a la luz del juego. Con metal de verdad (.85) solo devuelve brillos: negro en la abadía y con puntos blancos al sol. Un tercio menos y la cara menos pulida: se lee gris en lo oscuro y no quema."""
    M = np.array(M, float); k = M[:, 1] > .5; M[k, 1] *= me; M[k, 0] = np.clip(M[k, 0] + mas, 0, 1); return M
def _pieza(q, p):
    """La vuelta: de lo guardado a una pieza de este héroe."""
    x = PiezaLista.__new__(PiezaLista); j = list(q['j']); j[5] = templa(j[5]); ix = np.array([p.esq.i[h] for h in q['huesos']]); j[7] = np.where(j[8] > 0, ix[j[7]], 0); x.__dict__.update(nombre=q['nombre'], j=tuple(j), zona=q['zona'], tela=q['tela'], nivel=q['nivel'], liviana=q['liviana'], piso=q['piso'], prende=q['prende'], fina=1.0, meta=len(j[2]), jf=None, ropero=True); n = len(j[0]); x.zj, x.zjf = np.full(n, q['zona']), None; x.de_j = np.arange(n)
    for a in ('V', 'N', 'T', 'C', 'M', 'I', 'W', 'rig', 'ao', 'parte', 'grupo', 'cuida', 'borde', 'color'): setattr(x, a, None)
    return x
def _cierra(r, sombra, mas=()):
    """Baja las piezas nuevas de una prenda a sus triángulos y les calcula la sombra contra el cuerpo, contra ellas mismas y contra lo que siempre las acompaña (`mas`)."""
    for m in r.L: m.cuaja()
    solo = {m.nombre for m in r.L if m.piso < 1}; C.oclusion_j([sombra, *mas, *r.L], solo)
    for m in r.L: j = list(m.j); j[6] = m.piso + (1 - m.piso) * np.asarray(j[6]) ** .9; m.j = tuple(j)
    for de, nom, ad, pinta, mat, zona in r.forros:
        m = next(x for x in r.L if x.nombre == de); v, N, t, pa, K, Mm, ao, I, W, rg = m.j; L = []; Kf = pinta(v, m.tela[1][m.de_j][:, 1]) if m.tela else pinta(v, np.ones(len(v)))
        for nv, (tt, pp) in enumerate(((t, pa), C.liviana_de(v, t, pa, max(4, int(len(t) * m.liviana))))):
            for fo in (0, 1): x = copy.copy(m); x.nombre = (nom if fo else de) + ('_lejos' if nv else ''); x.nivel, x.liviana = nv, 1.0; x.zona = zona if fo else m.zona; x.j = (v - N * ad, -N, tt[:, ::-1].copy(), pp, Kf, np.broadcast_to(np.asarray(mat, float), (len(v), 4)).copy(), np.asarray(ao) * .85, I, W, rg) if fo else (v, N, tt, pp, K, Mm, ao, I, W, rg); L.append(x)
        i = r.L.index(m); r.L[i:i + 1] = L
    return [_lista(m, r.p) for m in r.L]

class _Vestida:
    """Lo que cambia en una Persona con ropero: sus piezas se cuajan solas y no le hacen sombra a lo demás (nunca van todas juntas)."""
    def cuaja(s, liviana=5400):
        mias = [m for m in s.L if getattr(m, 'ropero', False)]; s.L = [m for m in s.L if not getattr(m, 'ropero', False)]; super().cuaja(liviana); s.L += mias; q = {}
        for m in mias: g = int(m.j[3][0] % 1000); a = q.setdefault(g, [0, 0]); a[0] += len(m.j[2]) * (m.nivel != 1); a[1] += int(len(m.j[2]) * m.liviana) if m.nivel is None else len(m.j[2]) * (m.nivel == 1)
        inv = {v: k for k, v in GR.items()}; dice('el ropero:', {inv[g]: tuple(a) for g, a in sorted(q.items())}, f'= {sum(a[0] for a in q.values())} y {sum(a[1] for a in q.values())} triángulos')
    def aligera(s):
        mias = [m for m in s.L if getattr(m, 'ropero', False)]; s.L = [m for m in s.L if not getattr(m, 'ropero', False)]; super().aligera(); s.L += mias; return s
def _firma(*q): return hashlib.md5(b'|'.join(x if isinstance(x, bytes) else np.asarray(x).tobytes() if isinstance(x, np.ndarray) else repr(x).encode() for x in q)).hexdigest()
def _firma_cuerpo(p, M):
    """El cuerpo, la postura y la cabeza de este héroe: si algo de eso cambia, la ropa se vuelve a cortar."""
    r = np.random.default_rng(5); P = r.uniform([-.45, .05, -.25], [.45, 1.75, .30], (900, 3)); q = [np.round(M.campo(k)(P)[0], 4) for k in ('t', 'b', 'p')]; h = b''
    if M.q['cabeza']: c = p.masa(); M.q['cabeza'](c); h = np.round(campo_de(c)(r.uniform([-.25, 1.35, -.30], [.25, 2.0, .30], (500, 3)))[0], 4).tobytes()
    n = len(p.post.n); return _firma(VER, np.round(p.Tp, 4), np.round(p.Qp, 4), p.kc, p.km, p.e, p.s0, n, sorted((getattr(p, 'rasgos', None) or {}).items()), *q, h, *([repr((p.ceñido, getattr(p, 'cinto_mas', 0), getattr(p, 'cinto_abre', 0)))] if getattr(p, 'ceñido', None) else []))

PRENDAS, SUYAS = {}, {}                                                                                 # nombre del grupo: la función que lo cose. `SUYAS[héroe]`: las que ese héroe se cose a su manera (el berserker, en heroe_berserker_ropa.py)
def prenda(*ayudas, con=()):
    """Anota una prenda. `ayudas`: las funciones de las que depende (entran en su firma). `con`: qué otras prendas le hacen sombra siempre."""
    def pon(fn): PRENDAS[fn.__name__] = (fn, ayudas, con, [inspect.getsource(x) for x in (fn, *ayudas)]); return fn                                       # (el código se lee al importar: se puede seguir escribiendo el archivo mientras otro lo usa)
    return pon
def viste(p, cuerpo, solo=None, dice_=True, sigue=True):
    """Le suma a un héroe todas las prendas del ropero (o las de `solo`), cada una en su grupo, con su zona, sus pesos y su nivel liviano. Deja los moldes de la falda y de la capa en `p.panos`. `sigue`: una prenda que no entra se avisa y se salta (no queda en `ropa_de`)."""
    t0 = time.time(); M = Medida(p, cuerpo)
    if not isinstance(p, _Vestida): p.__class__ = type('Vestida', (_Vestida, type(p)), {})
    dir_ = f'{C.TMP}/ropero_cache'; os.makedirs(dir_, exist_ok=True); fc = _firma_cuerpo(p, M); TODAS = {**PRENDAS, **SUYAS.get(p.id, {})}; quiere = [k for k in GR if k in TODAS and (solo is None or k in solo)]; falta = [k for k in (solo or ()) if k not in TODAS]; assert not falta, ('el ropero no tiene', falta)
    _moldes(p, M, dir_, fc); sombra = None; hechas = 0; no = []
    for k in quiere:
        fn, ay, con, fuente = TODAS[k]; f_ = _firma(fc, k, *fuente, *[np.round(p.panos[h].X0, 3) for h in (('capa',) if k == 'capa' else ('falda',) if k in ('tachas', 'libro', 'talisman') else ())]); ru = f'{dir_}/{p.id}_{k}.pkl'; q = pickle.load(open(ru, 'rb')) if os.path.exists(ru) else None
        if not q or q['firma'] != f_:
            sombra = sombra or _sombra(p, M); r = Ropero(p, M); r.g = GR[k]; n0 = len(p.esq.n); viejo = p.L
            try: fn(r)
            except Exception as x:
                if not sigue: raise
                import traceback; p.L = viejo; no.append(k); t_ = traceback.extract_tb(x.__traceback__); dice(f'NO LE ENTRA {k}: {type(x).__name__}: {x}', *[f'{os.path.basename(q.filename)}:{q.lineno} {q.name}' for q in t_ if 'ropero' in q.filename][-3:]); continue
            q = dict(firma=f_, L=_cierra(r, sombra), huesos=[(p.esq.n[i], p.esq.n[p.esq.p[i]], p.esq.mundo()[0][i], p.esq.mundo()[1][i]) for i in range(n0, len(p.esq.n))], cuelgan={h: v for h, v in getattr(r, 'cuelgan', {}).items()}); pickle.dump(q, open(ru, 'wb')); hechas += 1; dice(f'ropero, {k}:', {x['nombre']: len(x['j'][2]) for x in q['L']})
        for n, pa, T, Q in q['huesos']:
            if n not in p.esq.i: p.esq.agrega(n, pa, T, Q)
        if q['cuelgan']: p.cuelgan.update(q['cuelgan'])
        p.L += [_pieza(x, p) for x in q['L']]
    p.ropero = sorted(set(getattr(p, 'ropero', [])) | (set(quiere) - set(no))); dice_ and dice(f'ropero: {len(quiere) - len(no)} prendas ({hechas} nuevas' + (f', NO ENTRAN {no}' if no else '') + ')'); dice_ and dice(f'ropero: en {time.time() - t0:.0f} s, {p.nb} huesos'); return p
def _moldes(p, M, dir_, fc):
    """El molde de la falda y el de la capa: van siempre, así los huesos son los mismos aunque se cosan pocas prendas."""
    molde(p, M); molde_capa(p, M)
def ropa_de(p, propios=()):
    """Lo que va en la ficha (`ropa=dict(grupos=...)`): los nombres de los grupos que este cuerpo tiene. `propios`: los que puso el héroe."""
    q = set(propios) | set(getattr(p, 'ropero', [])); return dict(grupos=[k for k in GR if k in q])

# ================================================================ mirar sin el motor: la persona vestida, teñida y movida
def _tinta(K, z, tintes):
    """Lo mismo que hace el juego con lo pintado en gris (materia.ts): por el color de la pieza, por dos."""
    K = K.copy()
    for cas, L in (tintes or {}).items():
        for i, c in enumerate(L):
            if not c: continue
            q = np.array([int(c[1 + 2 * a:3 + 2 * a], 16) / 255 for a in range(3)]); k = z == ZO[cas] + i
            if k.any(): x = K[k]; mx = x.max(1); sa = (mx - x.min(1)) / np.maximum(mx, .02); K[k] = mez(x, np.clip(x * q * 2, 0, 1), 1 - sm(.34, .60, sa))
    return K
def viste_malla(p, grupos, tintes=None, clip=None, f_=0.0, nivel=0):
    """Una malla entera con esas prendas puestas (y el grupo 0), en un momento de un clip: lista para `C.pinta` o `C.juega`."""
    ids = {0} | {GR[g] for g in grupos}; T0, Q0 = p.esq.mundo(); mv = None
    if clip is not None:
        i = int(round(f_ * (len(clip['q']) - 1))); e = p.esq.copia()
        for h, t in (clip.get('pistas') or {}).items(): e.t[e.i[h]] = e.t[e.i[h]] + np.asarray(t[i], float)
        T1, Q1 = e.mundo(clip['q'][i], clip['r'][i]); T1 = G.sin_raiz(e, T1, clip['r'][i]); R_ = qmat(qmul(Q1, qinv(Q0))); mv = (R_, T1 - np.einsum('bij,bj->bi', R_, T0))
    O, o = [[] for _ in range(5)], 0
    for m in p.L:
        if m.nivel not in (None, nivel): continue
        v, n, t, pa, c, mm, ao, I, W = m.j[:9]; q = np.isin(pa % 1000, list(ids))
        if not q.any(): continue
        t = t[q]; pa = pa[q]
        if nivel and m.nivel is None and m.liviana < 1: t, pa = C.liviana_de(v, t, pa, max(4, int(len(m.j[2]) * m.liviana)))
        z = getattr(m, 'zj', None); z = np.zeros(len(v), int) if z is None else z; K = _tinta(np.asarray(c, float), z, tintes)
        if mv: I = np.asarray(I, int); v = np.einsum('vk,vkij,vj->vi', W, mv[0][I], v) + np.einsum('vk,vki->vi', W, mv[1][I]); n = u_(np.einsum('vk,vkij,vj->vi', W, mv[0][I], n))
        for a, x in zip(O, (v, n, t + o, np.concatenate([K, np.asarray(ao)[:, None]], 1), mm)): a.append(x)
        o += len(v)
    return tuple(np.concatenate(x) for x in O)
def lamina(p, vestidos, sal, clips=None, rumbos=(45, -25, 190), k=5, tam=(58, 86), pie=(29, 80), chico=True, col=None, nivel=0, titulos=True):
    """Una lámina de vestidos: [(nombre, [grupos], {casilla: [colores]}[, clip, f])]. Cada uno grande en sus rumbos y, al lado, a la medida del juego."""
    from PIL import Image, ImageDraw
    F = []
    for q in vestidos:
        n, g, t = q[:3]; cl = next(c for c in clips if c['n'] == q[3]) if len(q) > 3 and q[3] else None; X = viste_malla(p, g, t, cl, q[4] if len(q) > 4 else 0, nivel); A = [C.pinta(X[0], X[1], X[3], X[4], X[2], r, k, tam, luz=C.DIA, pie=pie) for r in rumbos]
        if chico: B = [np.repeat(np.repeat(C.juega(X[0], X[1], X[3], X[4], X[2], r, 1, tam, pie, C.FUEGO), 2, 0), 2, 1) for r in rumbos[:2]]; h = A[0].shape[0]; w = B[0].shape[1]; b = np.zeros((h, w, 3), np.uint8) + 9; y = 0; [b.__setitem__((slice(i * (h // 2), i * (h // 2) + min(h // 2, x.shape[0])),), x[:h // 2]) for i, x in enumerate(B)]; A.append(b)
        im = Image.fromarray(np.concatenate(A, 1)); ImageDraw.Draw(im).text((5, 4), n, fill=(235, 220, 160)); F.append(im)
    col = col or max(1, 2000 // F[0].width); fi = (len(F) + col - 1) // col; O = Image.new('RGB', (col * (F[0].width + 4), fi * (F[0].height + 4)), (6, 7, 9)); [O.paste(a, ((i % col) * (a.width + 4), (i // col) * (a.height + 4))) for i, a in enumerate(F)]; O.save(sal); return sal

# ================================================================ PECHO
ARMS = [f'{h}_{l}' for l in 'lr' for h in ('clavicle', 'upperarm', 'lowerarm')]
def cinta(r, nombre, P, campo, ancho, V0, W0, zona, n=14, nu=3, off=.004, comba=.0035, base=.58, meta=9999, s0=0, M=(.62, .08, 0, 0), color=None, tela=None, borde=.20, **k):
    """Una tira cosida que corre por encima de una prenda (una costura de cuero, un galón, una correa). `tela`: si va sobre algo que cuelga."""
    g, T = C.banda(np.asarray(P, float), campo, ancho, off, nu, n, comba); V = g.reshape(-1, 3); N = C.normales_de(V, T); a = np.abs(np.tile(np.linspace(-1, 1, nu), n)); n1 = rn(V, 30, r.p.s0 + 950 + s0, 2); q = base * (1 + .20 * n1) * (1 - borde * a); K = gris(q) if color is None else np.clip(np.asarray(color, float) * (q / base)[:, None], 0, 1); Mm = np.tile(M, (len(V), 1)).astype(float)
    if tela: return r.cuelga(nombre, V, N, T, K, Mm, meta, zona, tela, **{'liviana': .5, 'piso': .5, **k})
    return r.mete(nombre, V, N, T, K, Mm, R.cose_de(r.p, V0, W0)(V), meta, zona, **{'liviana': .5, 'piso': .5, **k})
def mangas(r, nombre, g, meta, s0, zona, hasta=.95, pinta=None, holgura=(.0, .006, .008, .004), arruga=.0058, boca=.0, piel=.0, vuelta=0.0, **k):
    """Las dos mangas ceñidas, sobre el brazo de verdad: `g` de grueso y `holgura` de más en el hombro, el codo, medio antebrazo y la muñeca."""
    p, M, e = r.p, r.M, r.e
    def esculpe(c):
        for l in (1, -1):
            M.masa('b', g, .03, 1, (l,), c); m = c.m; h0, h1, h2, h3 = holgura; c.cap(m('upperarm', (0, .45, -.004), l), m('upperarm', (0, .98, -.004), l), M.r('upperarm', .5, l) + g + h0, M.r('upperarm', .95, l) + g + h1, k=.03, tag=1); c.cap(m('lowerarm', (0, .02, -.004), l), m('lowerarm', (0, .50, -.002), l), M.r('lowerarm', .05, l) + g + h1, M.r('lowerarm', .50, l) + g + h2, k=.03, tag=1); c.cap(m('lowerarm', (0, .50, 0), l), m('lowerarm', (0, hasta + .05, 0), l), M.r('lowerarm', .50, l) + g + h2, M.r('lowerarm', .92, l) + g + h3, k=.03, tag=1)
            if vuelta: rr = M.r('lowerarm', .92, l) + g + h3 + .004; c.tubo([m('lowerarm', (math.cos(t) * rr, hasta - .03, math.sin(t) * rr), l) for t in np.linspace(0, 2 * math.pi, 15)], vuelta * e, k=.006, tag=3)
    def corta(V, tg): return np.minimum.reduce([hasta - np.where(r.lado_de(V) > 0, r.a_lo_largo(V, 'l'), r.a_lo_largo(V, 'r')), np.where(r.lado_de(V) > 0, r.a_lo_largo(V, 'l', 'upperarm', 'lowerarm'), r.a_lo_largo(V, 'r', 'upperarm', 'lowerarm')) + .16])
    return r.cose(nombre, esculpe, meta, s0, zona, pinta=pinta, pliega=lambda c: R.tramos_manga(c, .070, arruga, .038), corta=corta, pesos=ARMS, mover=r.ceñida('brazo'), **k)
def escote(c, p, alto=1.500, r_=.062, hondo_=.060):
    """El hueco del cuello: por dentro queda oscuro y el cuello del héroe entra con lugar."""
    e = p.e; c.cap(p.w('neck_01', (0, alto - hondo_, -.026)), p.w('neck_01', (0, alto + .12, -.012)), r_ * e, (r_ + .012) * e, k=.004, op=QUITA, tag=4)
def hoyo(K, tg, t=.13): return np.where((tg == 4)[:, None], gris(np.full(len(K), t)), K)
def cuello_en(p, y, r_, n=25, cae_=.030, z=-.020, prof=.96, a0=0.0, a1=2 * math.pi): return [p.w('spine_03', (math.sin(a) * r_, y - cae_ * math.cos(a), z + math.cos(a) * r_ * prof)) for a in np.linspace(a0, a1, n)]
def tapa_hombro(r, c, l, g, t0, t1, tag, capa, alto=.0, gira=0.0):
    """Una pieza dura de hombro: el brazo de verdad más gordo, cortado entre dos alturas."""
    M, e = r.M, r.e; m = c.m; L = c.largo('upperarm', l); M.masa('b', g, .04, tag, (l,), c, capa); c.caja(m('upperarm', (0, (t0 + t1) / 2, 0), l) + n3(0, alto, 0), n3(.20, (t1 - t0) / 2 * L, .20), c.giro_m('upperarm', l) @ f.rot((0, 0, 1), -l * math.radians(gira)), .010, k=.006, op=CRUZA, capa=capa, tag=tag); c.junta(capa, 0, .0)

def aro(P, D, eje, ancho, alza=.004, comba=.003, nu=3):
    """Una cinta cerrada: alrededor de una manga, una bota o el ruedo de algo. `P`: por dónde pasa (el medio), `D`: hacia afuera, `eje`: hacia dónde va el ancho. Da V, N, T y de -1 a 1 dónde cae cada punto."""
    P, D = np.asarray(P, float), u_(D); eje = u_(np.broadcast_to(np.asarray(eje, float), P.shape)); x = np.linspace(-1, 1, nu); V = np.stack([P + eje * a * ancho / 2 + D * (alza + comba * (1 - a * a)) for a in x], 1).reshape(-1, 3); T = C.caras(len(P), nu, cerrada=True)[1]; N = np.stack([u_(D + eje * a * .7) for a in x], 1).reshape(-1, 3); g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return V, N, T if (g * N[T[:, 0]]).sum() > 0 else T[:, ::-1], np.tile(x, len(P))
def vuelta(r, b, t, l, campo, n=14, off=0.0):
    """La vuelta de un brazo o una pierna a la altura `t` sobre un campo: puntos, hacia afuera y el eje del hueso."""
    c = r.p.c; o, R_ = c.m(b, (0, t, 0), l), c.giro_m(b, l); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; d = np.cos(a)[:, None] * R_[:, 0] + np.sin(a)[:, None] * R_[:, 2]; q = alcanza(campo, o, d, off, r1=.30); q = np.minimum(q, np.median(q) * 1.6); return o + d * q[:, None], d, R_[:, 1]
def tira_aro(r, nombre, b, t, l, campo, ancho, zona, W, n=14, off=.002, base=.56, M=(.62, .10, 0, 0), color=None, s0=0, lista=None, **k):
    """Un galón o una correa alrededor de un brazo o una pierna. Con `lista` no la suma: la deja ahí para juntar varias en una pieza."""
    P, D, eje = vuelta(r, b, t, l, campo, n, off); V, N, T, x = aro(P, D, eje, ancho); n1 = rn(V, 30, r.p.s0 + 970 + s0, 2); q = base * (1 + .20 * n1) * (1 - .22 * np.abs(x)); K = gris(q) if color is None else np.clip(np.asarray(color, float) * (q / base)[:, None], 0, 1); Mm = np.tile(M, (len(V), 1)).astype(float)
    if lista is not None: lista.append((V, N, T, K, Mm)); return P, D, eje
    r.mete(nombre, V, N, T, K, Mm, W(V) if callable(W) else W, 9999, zona, **{'liviana': .5, 'piso': .5, **k}); return P, D, eje
def une_piezas(L):
    V, N, T = junta([q[:3] for q in L]); return V, N, T, np.concatenate([q[3] for q in L]), np.concatenate([q[4] for q in L])
def hebilla(o, x, y, z, ancho, alto, g, col=c3(.60, .60, .62), m=(.30, .9, 0, 0)):
    """Una hebilla puesta en `o`: x a lo ancho, y arriba, z hacia afuera. Da piezas para `junta_piezas`."""
    R_ = np.stack([u_(x), u_(y), u_(z)], 1); return [(v @ R_.T + o, t, k, m_, a) for v, t, k, m_, a in R.marco_metal(ancho, alto, g, col, m=m)]
def cose_de(V0, W0): return R.cose_de(None, V0, W0)

# ================================================================ PIERNAS, PIES, MANOS Y CINTURA
LEGS = ['pelvis'] + [f'{h}_{l}' for l in 'lr' for h in ('thigh', 'calf')]
@prenda()
def calzas(r):
    """El pantalón de lana: flojo en la rodilla, ceñido en el tobillo."""
    p, M, e = r.p, r.M, r.e; y0 = r.yc - .012 * e
    def esculpe(c):
        M.masa('p', .010, .045, 0, en=c); c.huevo(p.w('pelvis', (0, .945, -.018)), n3(.150, .098, .122) * e, p.c.giro_w('pelvis'), k=.06); c.cap(p.w('pelvis', (0, 1.0, -.012)), p.w('spine_01', (0, 1.045, -.012)), .132 * e, .130 * e, k=.05, chata=(p.c.giro_w('pelvis')[:, 2], 1.25))
        for l in (1, -1): m = c.m; c.cap(m('thigh', (0, .50, -.004), l), m('thigh', (0, 1.0, 0), l), M.r('thigh', .5, l) + .014, M.r('thigh', .97, l) + .018, k=.05); c.cap(m('calf', (0, -.02, 0), l), m('calf', (0, .46, -.010), l), M.r('calf', .02, l) + .017, M.r('calf', .46, l) + .015, k=.05)
    r.cose('calzas', esculpe, 620, 80, ZO['pies'] + OTRO, h=.0062, pliega=lambda c: [q for l in (1, -1) for q in ((c.m('thigh', (0, .10, 0), l), c.m('thigh', (0, .95, 0), l), .088, .0062, .052, 1.0), (c.m('calf', (0, -.14, 0), l), c.m('calf', (0, .86, 0), l), .072, .0075, .036, .8))],
           pinta=lambda V, N, T, tg, s0: (lambda q: (barro(q[0], V, q[3], .20, .55, e), *q[1:]))(_pano(V, N, T, s0, base=.46)), corta=lambda V, tg: np.minimum(y0 - V[:, 1], .955 - np.where(r.lado_de(V) > 0, r.a_lo_largo(V, 'l', 'calf', 'foot'), r.a_lo_largo(V, 'r', 'calf', 'foot'))), pesos=LEGS, mover=r.ceñida('pierna'))
def pie_(c, l, g, tag=2, suela=6, punta=1.05): R.zapato(c, l, g, 0.0, punta, tag, suela)
def PIES(l): return [f'{h}_{"l" if l > 0 else "r"}' for h in ('calf', 'foot', 'ball')]
@prenda(aro, vuelta, tira_aro, hebilla, pie_)
def pies_cuero(r):
    """Las botas: la caña hasta media canilla, el doblez vuelto hacia afuera, dos correas con hebilla, la suela gruesa y el barro del camino."""
    p, M, e = r.p, r.M, r.e
    for l, n in ((1, 'l'), (-1, 'r')):
        def bota(c):
            m = c.m; pie_(c, l, 1.08); M.masa('p', .018, .03, 2, (l,), c, 1); c.cap(m('calf', (0, .40, -.004), l), m('calf', (0, .97, -.002), l), M.r('calf', .42, l) + .018, M.r('calf', .90, l) + .022, k=.02, capa=1, tag=2); c.caja(m('calf', (0, .74, 0), l), n3(.2, .335 * c.largo('calf', l), .2), c.giro_m('calf', l), k=.004, op=CRUZA, capa=1, tag=2); c.junta(1, 0, .022)
        def pinta(V, N, T, tg, s0): K, Mm, cv, n1 = _cuero(V, N, T, s0, base=.44); K = np.where((tg == 6)[:, None], K * .50, K); return barro(K, V, n1, .17, .80, e), Mm, cv, n1
        V0, W0, c = r.cose(f'bota_{n}', bota, 330, 100 + l, ZO['pies'] + PAÑO, h=.0050, pinta=pinta, pliega=lambda c: [(c.m('calf', (0, .62, 0), l), c.m('calf', (0, 1.02, 0), l), .062, .0060, .030, .7)], pesos=PIES(l)); cb = campo_de(c); wf = cose_de(V0, W0)
        def doblez(c): m = c.m; a, b = M.r('calf', .38, l), M.r('calf', .56, l); c.cap(m('calf', (0, .39, -.004), l), m('calf', (0, .565, -.004), l), a + .025, b + .037, k=.0, chata=None); c.caja(m('calf', (0, .20, 0), l), n3(.2, .19 * c.largo('calf', l), .2), c.giro_m('calf', l), k=.003, op=QUITA); c.caja(m('calf', (0, .75, 0), l), n3(.2, .19 * c.largo('calf', l), .2), c.giro_m('calf', l), k=.003, op=QUITA, tag=4); c.cap(m('calf', (0, .30, -.002), l), m('calf', (0, .70, -.002), l), a + .014, b + .013, k=.002, op=QUITA, tag=4)
        r.cose(f'doblez_{n}', doblez, 110, 110 + l, ZO['pies'] + PAÑO, h=.0045, pinta=lambda V, N, T, tg, s0: (lambda q: (hoyo(q[0], tg, .14), *q[1:]))(_cuero(V, N, T, s0, base=.60, luz=.80)), pesos=f'calf_{n}', liviana=.4); P, D, eje = vuelta(r, 'calf', .555, l, M.campo('p', 0, .03), 14, .030); v, n_, t, x = aro(P, D, eje, .017 * e, .002, .003); r.mete(f'vivo_bota_{n}', v, n_, t, gris(.58 * (1 - .2 * np.abs(x))), mate(len(v), .55, .15, 0), f'calf_{n}', 9999, ZO['pies'] + RIBETE, piso=.55, liviana=.45)
        L = []; B = []
        for t in (.70, .93): P, D, eje = tira_aro(r, '', 'calf', t, l, cb, .024 * e, 0, None, 12, .001, color=c3(.190, .135, .095), lista=L); B += hebilla(P[0] + D[0] * .010, np.cross(eje, D[0]), eje, D[0], .030 * e, .036 * e, .0055)
        V, N, T, K, Mm = une_piezas(L); v, n_, t, k, m_ = C.junta_piezas(B); V, N, T, K, Mm = une_piezas([(V, N, T, K, Mm), (v, n_, t, k, m_)]); r.mete(f'correas_bota_{n}', V, N, T, K, Mm, wf(V), 9999, 0, piso=.5, liviana=.5)

def palma_(c, p, l, g, gordo=1.0, tag=0, dedos=1.0):
    """La mano enguantada: la palma del taller y los dedos por donde los tiene ESTE héroe (`p.manos`), así cierran igual que los suyos."""
    s = 1 if l == 'l' else -1; i = c.esq.i[f'hand_{l}']; T, R_ = c.T[i], qmat(c.Q[i]) * n3(s, 1, 1); q = p.km * c.e; P = lambda v: T + R_ @ (n3(*v) * q); k = q * gordo; O = p.manos[l]
    c.huevo(P((0, .006, 0)), n3(.0165, .026, .0235) * k + g, R_, k=.014, tag=tag); c.huevo(P((.003, .050, .004)), n3(.0125, .046, .0350) * k + g, R_, k=.016, tag=tag); c.huevo(P((.0085, .036, .020)), n3(.0125, .030, .0130) * k + g, R_, k=.012, tag=tag)
    for n in range(4): z = (1.05, 1.08, 1.0, .90)[n] * k * dedos; c.tubo([np.asarray(x) for x in O[n]], n3(.0096, .0090, .0084, .0074) * z + g, k=.004, tag=tag + 1); [c.huevo(np.asarray(O[n][j]), u * z + g, k=.005, tag=tag + 1) for j, u in ((0, .0122), (1, .0112))]
    c.tubo([np.asarray(x) for x in O[4]], n3(.0125, .0108, .0098, .0082) * k + g, k=.006, tag=tag + 1); return P, R_, q
def pesa_mano(p, V, l): return p.pesa_mano(V, l) if hasattr(p, 'pesa_mano') else CA.pesos_mano(V, p.esq, l, p.manos[l], p.nb)
def boca_guante(r, c, l, a, b, g0, g1, grueso=.008, tag=3):
    """La boca acampanada de un guante: de `a` a `b` del antebrazo, de `g0` a `g1` por encima de la piel."""
    M, m = r.M, c.m; s = 1 if l == 'l' else -1; L = c.largo('lowerarm', s); ra, rb = M.r('lowerarm', a, s) + g0, M.r('lowerarm', b, s) + g1; c.cap(m('lowerarm', (0, a, 0), s), m('lowerarm', (0, b, 0), s), ra, rb, k=.004, capa=2, tag=tag); c.caja(m('lowerarm', (0, (a + b) / 2, 0), s), n3(.2, abs(b - a) / 2 * L, .2), c.giro_m('lowerarm', s), .002, k=.002, op=CRUZA, capa=2, tag=tag); c.cap(m('lowerarm', (0, b + .02 * np.sign(b - a), 0), s), m('lowerarm', (0, a + .25 * (b - a), 0), s), rb - grueso, ra - grueso, k=.002, op=QUITA, capa=2, tag=4); c.junta(2, 0, .004)
@prenda(palma_, boca_guante, aro, vuelta, tira_aro)
def manos_cuero(r):
    """Los guantes: cuero ceñido, costuras en los dedos, la boca acampanada con su vivo y una correa en la muñeca."""
    p, M, e = r.p, r.M, r.e
    for l, s in (('l', 1), ('r', -1)):
        def guante(c): palma_(c, p, l, .0026, 1.05, 0); c.cap(c.m('lowerarm', (0, .80, 0), s), c.m('hand', (0, 0, 0), s), M.r('lowerarm', .84, s) + .012, .0240 * p.km * e, k=.012, tag=0); boca_guante(r, c, l, .86, .50, .012, .030, .007, 3)
        V, W, c = r.cose(f'guante_{l}', guante, 260, 120 + s, ZO['manos'] + PAÑO, h=.0034, pinta=lambda V, N, T, tg, s0: (lambda q: (hoyo(np.where((tg == 3)[:, None], q[0] * 1.06, q[0]), tg, .12), *q[1:]))(_cuero(V, N, T, s0, base=.46)), pesos=lambda V: pesa_mano(p, V, l), parte=3 if l == 'l' else 5, piso=.48, liviana=.36); cb = campo_de(c); wf = cose_de(V, W)
        P, D, eje = vuelta(r, 'lowerarm', .515, s, cb, 14); V_, N_, T_, x = aro(P, D, eje, .024 * e, .002, .004); K = gris(.58 * (1 - .2 * np.abs(x)) * (1 + .2 * rn(V_, 30, p.s0 + 971, 2))); r.mete(f'vivo_guante_{l}', V_, N_, T_, K, mate(len(V_), .55, .15, 0), wf(V_), 9999, ZO['manos'] + RIBETE, piso=.55, liviana=.5, parte=3 if l == 'l' else 5)
        tira_aro(r, f'correa_guante_{l}', 'lowerarm', .885, s, cb, .020 * e, 0, wf, 12, .001, color=c3(.180, .125, .088), parte=3 if l == 'l' else 5)
def por_el_cinto(r, n=30, off=.001, y=CINTO, ladea=0.0): return cerco(r.p.c, r.M.campo('tp', CINTO_G + getattr(r.p, 'cinto_mas', 0.0), .03), 'spine_01', y, n, off=off, ladea=ladea)      # (`cinto_mas`: lo que mide de más la cintura del traje propio)
@prenda(por_el_cinto, hebilla)
def cinto_cuero(r):
    """El cinto ancho de cuero: dos cantos cosidos, la hebilla de hierro, la punta que sobra y una bolsita al costado."""
    p, M, e = r.p, r.M, r.e; P, D, th = por_el_cinto(r, 30); up = p.c.giro_w('spine_01') @ n3(0, 1, 0); An, G_ = .062 * e, .010; x5 = n3(-1, -.80, 0, .80, 1); al = n3(0, 1, .72, 1, 0) * G_; V = np.stack([P + up * a * An / 2 + D * h for a, h in zip(x5, al)], 1).reshape(-1, 3); T = C.caras(len(P), 5, cerrada=True)[1]; N = C.normales_de(V, T); T = T if (N * np.repeat(D, 5, 0)).sum() > 0 else T[:, ::-1]; N = N * np.sign((N * np.repeat(D, 5, 0)).sum()); n1 = rn(V, 26, p.s0 + 90, 2); b_ = np.tile(n3(.30, .64, .42, .64, .30), len(P)); r.mete('cinto', V, N, T, gris(b_ * (1 + .22 * n1)), mate(len(V), .56), p.altura_pesos(V), 9999, ZO['cinto'] + PAÑO, piso=.5, liviana=.4)
    f_ = D[0]; x_ = u_(np.cross(up, f_)); o = P[0] + f_ * (G_ + .003); B = hebilla(o, x_, up, f_, .076 * e, .082 * e, .0085, c3(.52, .52, .53)); v, t = C.extruye([(-.050, -.030), (-.036, -.030), (-.036, .030), (-.050, .030)], .010); B.append((v * e @ np.stack([x_, up, f_], 1).T + o, t, c3(.48, .48, .49), (.34, .88, 0, 0), 35)); V, N, T, K, Mm = C.junta_piezas(B); r.mete('hebilla', V, N, T, K, Mm, p.altura_pesos(V), 9999, ZO['cinto'] + METAL, piso=.62, liviana=.7)
    q = np.array([o + x_ * (.040 + .014 * t - .010 * t * t) * e + up * (-.012 - .185 * t) * e + f_ * (.006 + .016 * math.sin(t * 2.4) + .020 * t) for t in np.linspace(0, 1, 6)]); v, n, t = C.correa(q, np.tile(f_, (6, 1)), x_, np.linspace(.040, .034, 6) * e, .006, False); r.cuelga('punta', v, n, t, gris(.50 * (1 + .25 * rn(v, 30, p.s0 + 92, 2))), mate(len(v), .56), 9999, ZO['cinto'] + PAÑO, piso=.5, liviana=.6)
    j = int(round(300 / 360 * len(P))); a, d = P[j], u_(D[j] * n3(1, 0, 1)); O = R.bolsa(.096 * e, .118 * e, .062 * e, c3(.40, .40, .40), 96); R_ = np.stack([u_(np.cross([0, 1.0, 0], d)), n3(0, 1, 0), d], 1); o2 = a + d * .040 * e - up * .030 * e; O = [(v @ R_.T + o2, *q) for v, *q in O]; v, t = C.extruye([(-.034, -.052), (.034, -.052), (.028, .010), (-.028, .010)], .010); O.append((v * e @ R_.T + o2 + d * .034 * e, t, c3(.50, .50, .50), (.6, 0, 0, 0), 40)); V, N, T, K, Mm = C.junta_piezas(O); K = gris(K[:, 0] * (1 + .5 * sm(.5, .7, hondo(V, N, T, 2)) - .45 * sm(-.02, -.10, (V - o2) @ up))); r.cuelga('bolsita', V, N, T, K, Mm, 9999, ZO['cinto'] + PAÑO, piso=.42, liviana=.45); m, _, tm = C.torno([(0, .010), (.010, .007), (.013, 0)], 6); m = m[:, [0, 2, 1]] @ R_.T + o2 + d * .042 * e - up * .030 * e; r.cuelga('broche_bolsita', m, np.tile(d, (len(m), 1)), tm, np.full((len(m), 3), .60), mate(len(m), .3, .9, 0), 9999, ZO['cinto'] + METAL, piso=.7, liviana=1.0)

# ================================================================ PECHO: la tela
def local_de(r, V, b, l): c = r.p.c; q = (V - c.m(b, (0, 0, 0), l)) @ c.giro_m(b, l); return q[:, 0], q[:, 1] / c.largo(b, l), q[:, 2]
def relleno(r, c, g=.018, k=.05, x=0.0):
    """Lo que hace que la ropa pase derecho del pecho al cinto en vez de meterse en el hueco del vientre."""
    M, e = r.M, r.e; a, b = M.lado(1.36, 0), M.lado(1.10, 0); c.cap(c.w('spine_03', (x, 1.33, a - .088 * e + g)), c.w('spine_01', (x, 1.08, b - .080 * e + g)), .080 * e, .076 * e, k=k, chata=(c.giro_w('spine_02')[:, 0], .72))
def manga_suelta(r, nombre, boca, larga, meta, s0, zona, galon, zona_g, hasta=.93, g=.019, arriba=-.30, ancha=1.22):
    """Las mangas de una túnica, cada una por su lado (con los brazos pegados al cuerpo no se funden con él): ceñidas hasta el codo y después abiertas, con el galón en la boca."""
    p, M, e = r.p, r.M, r.e
    boca0, larga0, ancha0 = boca, larga, ancha
    for l, n in ((1, 'l'), (-1, 'r')):
        q_ = (getattr(p, 'boca_manga', None) or {}).get(n, 1.0); boca, larga, ancha = boca0 * q_, larga0 * (q_ if q_ == 1 else 0), 1 + (ancha0 - 1) * (q_ if q_ == 1 else 0); ad_ = 1 if q_ == 1 else .82      # (`p.boca_manga`: el templario, la del escudo va recogida en la correa)
        def esc(c):
            M.masa('b', g, .06, 1, (l,), c); m = c.m; Rl = c.giro_m('lowerarm', l)[:, 0]; c.cap(m('upperarm', (0, .30, -.004), l), m('lowerarm', (0, .06, -.006), l), M.r('upperarm', .4, l) + g + .006, M.r('lowerarm', .06, l) + g + .012, k=.05, tag=1); c.cap(m('lowerarm', (0, .06, -.006), l), m('lowerarm', (0, 1.08, -larga * .55), l), M.r('lowerarm', .06, l) + g + .012, max(boca * e, M.r('lowerarm', .9, l) + g), k=.03, tag=1, chata=(Rl, ancha))
            c.cap(m('lowerarm', (0, .34, -.006), l), m('lowerarm', (0, 1.30, -larga * .62), l), (M.r('lowerarm', .34, l) + g * .8) * ad_, max(boca * e, M.r('lowerarm', .9, l) + g) * 1.06 * ad_, k=.003, op=QUITA, tag=4, chata=(Rl, ancha * 1.015))
        def corta(V, tg): x, t, z = local_de(r, V, 'lowerarm', l); xu, tu, zu = local_de(r, V, 'upperarm', l); return np.minimum((hasta - t) * .25 - (z + larga * .3) * .55 * (larga > 0), (tu - arriba) * .25)
        def pesos(V, c=None): return p.carne_pesos(V, M.masa('b', g, .06, 0, (l,)), [f'clavicle_{n}', f'upperarm_{n}', f'lowerarm_{n}'])
        r.cose(f'{nombre}_{n}', esc, meta, s0 + l, zona, h=.0054, pinta=lambda V, N, T, tg, s_: (lambda q: (hoyo(q[0], tg, .12), *q[1:]))(_pano(V, N, T, s_)), corta=corta, pliega=lambda c: [(c.m('upperarm', (0, .22, 0), l), c.m('upperarm', (0, 1, 0), l), .082, .0080, .042, .9), (c.m('lowerarm', (0, -.05, 0), l), c.m('lowerarm', (0, .86, 0), l), .086, .0080, .036, .7)], pesos=pesos); V, N, T, W = r.ult; r.ribete(f'{nombre}_galon_{n}', V, N, T, None, galon, zona_g, W=W, vale=local_de(r, V, 'lowerarm', l)[1] > .30, alza=.0036, paso=.030, s0=1 + l)
def tunica(r, clave, ruedo, boca, larga, vuelo, frunces, hondo_, galon, s0, raja=0.0, cordon=True, meta=(520, 190, 640), hasta=.93, dado=3, g=.019):
    """Una túnica: el cuerpo que bolsea sobre el cinto, el cuello con su tajo, las mangas que se abren (`boca`: el radio de la punta, `larga`: cuánto cuelga la de atrás) y la falda hasta `ruedo`, con el galón por todos los bordes."""
    p, M, e = r.p, r.M, r.e; w = p.w; S = lambda x, y, z: w('spine_03' if y > 1.24 else 'spine_02' if y > 1.11 else 'spine_01', (x, y, z)); Z = ZO['torso']; bo = cerco(p.c, M.campo('t', 0, .05), 'spine_01', 1.088, 26, off=.004)[0]
    def cuerpo(c):
        M.masa('t', g, .06, 0, en=c); relleno(r, c, g); c.tubo(list(bo) + [bo[0]], .026 * e, k=.05); c.tubo(cuello_en(p, 1.500, .073), .0150 * e, k=.014, tag=2)
        for l in (1, -1): c.huevo(c.m('upperarm', (0, .02, 0), l), n3(1, 1.1, 1) * (M.r('upperarm', .10, l) + g * .8), c.giro_m('upperarm', l), k=.03)
        escote(c, p, 1.500, .057); c.cap(S(0, 1.500, M.lado(1.46, 0) + .034), S(0, 1.350, M.lado(1.35, 0) + g + .012), .0230 * e, .0040 * e, k=.004, op=QUITA, tag=4)
    V0, W0, c = r.cose(f'{clave}_cuerpo', cuerpo, meta[0], s0, Z + PAÑO, h=.0054, pinta=lambda V, N, T, tg, s_: (lambda q: (hoyo(q[0], tg, .12), *q[1:]))(_pano(V, N, T, s_)), corta=lambda V, tg: V[:, 1] - r.yc + .030 * e, mover=lambda V, N, tg: r.cinturon(V, N), pesos='torso',
                       pliega=lambda c: [(w('pelvis', (0, 1.00, 0)), S(0, 1.24, 0), .19, .0085, .048, .8)] + [(S(.10 * q, 1.46, .05), w('spine_01', (.02 * q, 1.06, .10)), .13, .0070, .050, .7) for q in (1, -1)]); cb = campo_de(c)
    manga_suelta(r, f'{clave}_manga', boca, larga, meta[1], s0 + 1, Z + PAÑO, galon, Z + RIBETE, hasta, g + .001)
    zq = M.lado(1.40, 0) + g + .05; [cinta(r, f'{clave}_tajo_{i}', [S(q * .038, 1.500, zq), S(q * .034, 1.455, zq), S(q * .024, 1.400, zq), S(q * .004, 1.335, zq)], cb, .020 * e, V0, W0, Z + RIBETE, n=7, nu=2, base=.56, off=.004, s0=5 + i) for i, q in enumerate((1, -1))]
    P = np.array(cuello_en(p, 1.500, .073, 21)[:-1]); o = P.mean(0); v, n, t, x = aro(P + u_((P - o) * n3(1, 0, 1)) * .012 * e, (P - o) * n3(1, .35, 1), w('spine_03', (0, 1, 0)) - w('spine_03', (0, 0, 0)), .022 * e, .003, .003); r.mete(f'{clave}_cuello', v, n, t, gris(.56 * (1 - .2 * np.abs(x)) * (1 + .2 * rn(v, 30, p.s0 + 3, 2))), mate(len(v), .62, .1, 0), R.cose_de(p, V0, W0)(v), 9999, Z + RIBETE, piso=.55, liviana=.5)
    if cordon:                                                                                         # el cordón que cierra el tajo, cruzado, con las dos puntas sueltas
        L = []
        for i in range(3):
            y = 1.470 - i * .034; a = .026 - i * .005
            for q in (1, -1): L.append(C.tubo_malla(pega(np.array([S(q * a, y, zq), S(0, y - .017, zq + .01), S(-q * (a - .004), y - .034, zq)]), cb, .006, 14) + [0, 0, .004], .0042 * e, 4)[:3])
        [L.append(C.tubo_malla(pega(np.array([S(q * .010, 1.366, zq), S(q * .020, 1.330, zq), S(q * .016, 1.270 - .02 * (q > 0), zq)]), cb, .006, 14), .0046 * e, 4)[:3]) for q in (1, -1)]; v, n, t = junta(L); r.mete(f'{clave}_cordon', v, n, t, gris(np.full(len(v), .66)), mate(len(v), .8), R.cose_de(p, V0, W0)(v), 9999, Z + RIBETE, piso=.6, liviana=0.0)
    # ---- la falda
    q = r.falda(clave, ruedo, vuelo, frunces, hondo_, g=.020, dado=dado, off=.012); t = R.Tela(q, 3, .0050, p.s0 + s0 + 5); K, Mm, cv, n1 = _pano(t.V, t.N, t.T, p.s0 + s0 + 6, t.cv, gasto=.65, pl=pliegue(t.V, t.N, t.T, tope=.0075)); K = K * (1 - .22 * sm(.06, .0, t.baja))[:, None]; L = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, -1], axis=0), axis=1).sum(); d = np.minimum(t.u, 1 - t.u) * L; ab = t.baja / t.baja.max(); cierra_ = d - raja * sm(.30, .95, ab) if raja else np.full(len(d), 1.0); tm = t.h - .004 - .010 * np.abs(ondas(t.s, 6, s0))
    if ruedo < .30 * e: K = barro(K, t.V, n1, .20, .85, e)
    V, N, T, K, Mm, uv = corta_tela(t, np.minimum(tm, cierra_), K, Mm); r.cuelga(f'{clave}_falda', V, N, T, K, Mm, meta[2], Z + PAÑO, uv=uv); r.ribete(f'{clave}_ruedo', V, N, T, uv, galon * 1.25, Z + RIBETE, vale=uv[:, 1] > .32, alza=.0048, paso=.042); return cb, V0, W0
@prenda(tunica, manga_suelta, relleno, local_de, cuello_en, escote, cinta, aro, mangas)
def tela(r):
    """La túnica larga: mangas de boca ancha con otras ceñidas debajo, el tajo del cuello con su cordón y la falda abierta adelante hasta la rodilla."""
    mangas(r, 'tela_abajo', .006, 190, 42, ZO['torso'] + OTRO, holgura=(.0, .002, .003, .002), arruga=.0040); tunica(r, 'tela', .112 * r.e, .105, .055, .165, 12, .028, .030 * r.e, 40, raja=.085)
@prenda(tunica, manga_suelta, relleno, local_de, cuello_en, escote, cinta, aro)
def camisa(r):
    """La túnica corta, a medio muslo, con el galón ancho."""
    tunica(r, 'camisa', r.p.w('pelvis', (0, .690, 0))[1], .046, .0, .080, 10, .014, .034 * r.e, 45, cordon=False, meta=(480, 170, 340), hasta=.90, dado=4, g=.016)

# ================================================================ PECHO: la malla
def red(n, m, media=True):
    """Los triángulos de una rejilla cerrada de `n` columnas y `m` filas con las filas pares corridas media columna (como van las anillas), y de qué tono es cada punto (0, 1, 2: nunca dos vecinos iguales si `n` es múltiplo de 3)."""
    i, j = np.meshgrid(np.arange(n), np.arange(m - 1), indexing='ij'); i, j = i.ravel(), j.ravel(); q = lambda a, b: (a % n) * m + b; par = j % 2 == 0; a = np.where(par, i, i); T = np.concatenate([np.where(par[:, None], np.stack([q(i, j), q(i + 1, j), q(i, j + 1)], 1), np.stack([q(i, j), q(i + 1, j), q(i + 1, j + 1)], 1)), np.where(par[:, None], np.stack([q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], 1), np.stack([q(i, j), q(i + 1, j + 1), q(i, j + 1)], 1))]).astype(np.int32)
    I, J = np.repeat(np.arange(n), m), np.tile(np.arange(m), n); return T, (I - J // 2 - J) % 3, I, J
def anillas(G, s0, tonos=(.76, .37, .25), dentro=None):
    """Viste una rejilla `G` (columnas dobles x filas x 3, dos muestras por columna) de cota: puntos que alumbran, filas que se acuestan una para cada lado. Da V, N, T, K, M y la fila de cada punto."""
    n2, m = G.shape[:2]; n = n2 // 2; T, to, I, J = red(n, m); V = G[(2 * I + J % 2) % n2, J]; N = C.normales_de(V, T); o = np.asarray(dentro, float) if dentro is not None else V.mean(0)
    if ((V - o) * N).sum() < 0: N, T = -N, T[:, ::-1]
    x = u_(G[(2 * I + J % 2 + 1) % n2, J] - G[(2 * I + J % 2 - 1) % n2, J]); lado = np.where(J % 2 == 0, 1.0, -1.0)[:, None]; N2 = u_(N + x * lado * .42); n1, n3_ = rn(V, 6, s0, 3), rn(V, 19, s0 + 1, 2); k = np.asarray(tonos)[to] * (1 + .20 * n1 + .16 * n3_); ox = sm(.34, .75, n1 * .7 + n3_ * .5); K = mez(gris(k, .03), c3(.290, .150, .075), .55 * ox); return V, N2, T, K, np.stack([.40 + .16 * n3_ + .25 * ox, .82 * (1 - .6 * ox), 0 * k, 0 * k], 1), J
def filas(P, m):
    """Columnas densas (n x k x 3) remuestreadas en `m` filas a pasos iguales."""
    d = np.concatenate([np.zeros((len(P), 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); return np.stack([np.stack([np.interp(np.linspace(0, d[i, -1], m), d[i], P[i, :, a]) for a in range(3)], 1) for i in range(len(P))])
def red_tronco(r, campo, n, paso, y1, off=0.0, cuello=.080, alto=1.500):
    """La rejilla del tronco: columnas que bajan del cuello por encima de los hombros hasta la altura `y1`."""
    from scipy.ndimage import gaussian_filter1d
    p, e = r.p, r.e; c = p.c; R_ = c.giro_w('spine_03'); a = np.linspace(0, 2 * math.pi, 2 * n + 1)[:-1]; O = p.w('spine_03', (0, 1.325, -.018)); H = np.sin(a)[:, None] * R_[:, 0] + np.cos(a)[:, None] * R_[:, 2]; L = []; nk = p.w('neck_01', (0, alto, -.022)); q = nk + H * cuello * e; d = q - O; el0 = np.arctan2(d @ R_[:, 1], (d * H).sum(1))
    for t in np.linspace(1, 0, 15): el = el0 * t; D = np.cos(el)[:, None] * H + np.sin(el)[:, None] * R_[:, 1]; L.append(O + D * alcanza(campo, O, D, off, .03, .40)[:, None])
    pc = p.w('spine_01', (0, CINTO, -.012))
    for t in np.linspace(0, 1, 14)[1:]: o = O + (pc - O) * t; o = o * [1, 0, 1] + [0, O[1] + (y1 - O[1]) * t, 0]; h = np.stack([np.sin(a), 0 * a, np.cos(a)], 1) * sm(0, .3, t) + H * (1 - sm(0, .3, t)); L.append(o + u_(h) * alcanza(campo, o, u_(h), off, .03, .40)[:, None])
    P = gaussian_filter1d(gaussian_filter1d(np.stack(L, 1), 1.2, axis=0, mode='wrap'), .8, axis=1, mode='nearest'); m = int(round(np.median(np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1)) / paso)) + 1; return filas(P, m)
def red_brazo(r, campo, l, n, ts, off=0.0, paso=.03):
    P = np.stack([vuelta(r, 'upperarm', t, l, campo, 2 * n, off)[0] for t in ts], 1); m = int(round(np.median(np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1)) / paso)) + 1; return filas(P, m)
def manga_malla(r, nombre, g, t0, t1, zona, n=12, paso=.031, tonos=(.76, .37, .25), canto=None, vuelo=0.0, que='tb'):
    """Las dos mangas de cota: del hombro (`t0`) a la altura `t1` del brazo (más de 1: pasa el codo)."""
    p, M, e = r.p, r.M, r.e; F = M.campo(que, g, .035)
    for l, s in (('l', 1), ('r', -1)):
        ts = np.linspace(t0, t1, 18); P = np.stack([(lambda q: q[0] + q[1] * vuelo * sm(.45, t1, t))(vuelta(r, 'upperarm', t, s, F, 2 * n)) if t <= 1 else (lambda q: q[0] + q[1] * vuelo)(vuelta(r, 'lowerarm', (t - 1) * p.c.largo('upperarm', s) / p.c.largo('lowerarm', s), s, F, 2 * n)) for t in ts], 1); m = int(round(np.median(np.linalg.norm(np.diff(P, axis=1), axis=2).sum(1)) / paso)) + 1; G_ = filas(P, m); V, N, T, K, Mm, J = anillas(G_, p.s0 + 520 + s, tonos, None); o = p.c.m('upperarm', (0, .5, 0), s); q = V - o; ax = p.c.giro_m('upperarm', s)[:, 1]; q = q - (q @ ax)[:, None] * ax
        if (q * N).sum() < 0: N, T = -N, T[:, ::-1]
        W = p.carne_pesos(V, M.masa('tb', g), ARMS + ['spine_03']); z = np.full(len(T), zona); fin = (J[T] >= m - 2).all(1) if canto is not None else np.zeros(len(T), bool)
        for q, nom, zo in ((~fin, '', zona), (fin, '_canto', canto)):
            if q.any(): us = np.unique(T[q]); g_ = np.full(len(V), -1); g_[us] = np.arange(len(us)); r.mete(f'{nombre}_{l}{nom}', V[us], N[us], g_[T[q]].astype(np.int32), K[us] * (1.0 if not nom else 1.12), Mm[us], W[us], 9999, zo, piso=.34, liviana=.25 if not nom else .5)
@prenda(red, anillas, filas, red_tronco, red_brazo, manga_malla, mangas, cuello_en, vuelta)
def malla(r):
    """La cota: del cuello a medio muslo, las mangas al codo, la última vuelta de anillas de otro metal y el gambesón que asoma en el cuello, en el antebrazo y por debajo."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso']; F = M.campo('t', .021, .055); n = 36
    mangas(r, 'gambeson_mangas', .008, 240, 70, Z + PAÑO, holgura=(.0, .003, .005, .004), arruga=.0045, vuelta=.0050); manga_malla(r, 'cota_manga', .016, -.24, 1.10, Z + METAL, canto=Z + RIBETE, vuelo=.012 * e)
    G_ = red_tronco(r, F, n, .031 * e, r.yc - .045 * e); V, N, T, K, Mm, J = anillas(G_, p.s0 + 500, dentro=p.w('spine_03', (0, 1.25, -.018))); V = r.cinturon(V, N); W = p.torso_pesos(V, M.masa('tb', .012)); r.mete('cota', V, N, T, K, Mm, W, 9999, Z + METAL, piso=.36, liviana=.25)
    P = np.array(cuello_en(p, 1.500, .070, 22)[:-1]); c = p.masa(); c.tubo(list(P) + [P[0]], .0165 * e, k=.01); c.tubo([x + p.c.giro_w('spine_03') @ n3(0, .020, 0) * e for x in list(P) + [P[0]]], .0125 * e, k=.012); v, n_, t, _ = c.malla(.0050); K_, m_, _, _ = _pano(v, n_, t, p.s0 + 75, base=.46); r.mete('gambeson_cuello', v, n_, t, K_, m_, p.torso_pesos(v, M.masa('t')), 130, Z + PAÑO, piso=.45, liviana=.35)
    # ---- lo que cuelga: doce filas más de anillas y, debajo, el ruedo del gambesón
    y1 = p.w('pelvis', (0, .655, 0))[1]; q = r.falda('malla', y1, .060, 8, .010, g=.024, dado=7, nu=96, nv=26); t = R.Tela(q, 2, .0, p.s0 + 76); co = .86; m = int(round(t.baja.max() * co / (.031 * e))) + 1; U = (np.arange(2 * n) / (2 * n))[:, None] + np.zeros((1, m)); V_ = np.linspace(0, co, m)[None] + np.zeros((2 * n, 1)); G2 = R.lee(t, t.V, U.ravel(), V_.ravel()).reshape(2 * n, m, 3); V, N, T, K, Mm, J = anillas(G2, p.s0 + 510, dentro=p.w('pelvis', (0, .85, -.02))); I = np.repeat(np.arange(n), m); uv = np.stack([((2 * I + J % 2) % (2 * n)) / (2 * n), np.linspace(0, co, m)[J]], 1); K = K * (1 - .30 * sm(.05, 0, uv[:, 1]))[:, None]; fin = (J[T] >= m - 2).all(1)
    for q_, nom, zo in ((~fin, 'cota_falda', Z + METAL), (fin, 'cota_ruedo', Z + RIBETE)): us = np.unique(T[q_]); g_ = np.full(len(V), -1); g_[us] = np.arange(len(us)); r.cuelga(nom, V[us], N[us], g_[T[q_]].astype(np.int32), K[us] * (1.12 if nom == 'cota_ruedo' else 1), Mm[us], 9999, zo, uv=uv[us], liviana=.25 if zo != Z + RIBETE else .5, piso=.34)
    v, n_, tt, uv, a, b, _ = R.encima(t, 0, 1, .74, .985, alza=-.006, nu=73, nv=5); K_, m_, _, n1 = _pano(v, n_, tt, p.s0 + 77, base=.44); K_ = K_ * (1 - .35 * sm(.5, .1, b) - .20 * (np.abs(np.sin(uv[:, 0] * math.pi * 26)) < .30))[:, None]; r.cuelga('gambeson_ruedo', v, n_, tt, K_, m_, 220, Z + PAÑO, uv=uv, piso=.4)

# ================================================================ el acero: cáscaras cortadas del cuerpo de verdad, con su canto enrollado y sus nervios
def fuera_de(V, o, radios, R_): q = (V - o) @ R_ / np.asarray(radios, float); return (np.linalg.norm(q, axis=1) - 1) * float(np.min(radios))
def canto(r, nombre, ancho, alto, zona, vale=None, paso=.034, minimo=.09, de=None, base=.62, M=(.32, .88, 0, 0), W=None, uv=None, pano='falda', tira=-.003, **k):
    """El canto enrollado de una chapa: un cordón por cada borde de lo último que se cortó (o de `de`: V, N, T, W)."""
    from scipy.ndimage import gaussian_filter1d
    V, N, T, W0 = de or r.ult; W0 = W0 if W is None else W; atr = en_vuelta(uv) if uv is not None else W0; c_ = V[T].mean(1); hacia = np.zeros_like(V); [np.add.at(hacia, T[:, i], c_ - V[T[:, i]]) for i in range(3)]; G_, S_ = [], []; ok = np.ones(len(V), bool) if vale is None else np.asarray(vale)
    for L in HA.orillas(T):
        L = np.array(L); ce = L[0] == L[-1] and ok[L].all(); q = np.nonzero(np.diff(np.r_[False, ok[L], False].astype(int)))[0].reshape(-1, 2)
        for a, b in q:
            t = L[a:b]
            if len(t) < 4: continue
            P = V[t]; l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
            if l[-1] < minimo: continue
            n = max(4, int(l[-1] / paso) + 1); x = np.linspace(0, l[-1], n * 4 + 1); mo = 'wrap' if ce else 'nearest'; I = lambda A, si: gaussian_filter1d(np.stack([np.interp(x, l, A[t][:, j]) for j in range(A.shape[1])], 1)[:(-1 if ce else None)], si, axis=0, mode=mo); p, m, h = I(V, 1.6), u_(I(N, 3.0)), I(hacia, 3.0); at = I(np.asarray(atr, float), 1.0); ta = u_((np.roll(p, -1, 0) - np.roll(p, 1, 0)) if ce else np.gradient(p, axis=0)); d = np.cross(m, ta); d = u_(d) * np.sign((d * h).sum(1).mean()); j = np.arange(0, n * 4, 4) if ce else np.arange(0, n * 4 + 1, 4); p, m, d, at = p[j], m[j], d[j], at[j]
            X = np.stack([p + d * tira + m * -.001, p + d * ancho * .30 + m * alto, p + d * ancho + m * .0015], 1).reshape(-1, 3); f_ = C.caras(len(j), 3, cerrada=bool(ce))[1]; z = C.normales_de(X, f_); s_ = np.sign((z * np.repeat(m, 3, 0)).sum()); G_.append((X, z * s_, f_ if s_ > 0 else f_[:, ::-1])); S_.append(np.repeat(at, 3, 0))
    if not G_: return None
    v, n_, t = junta(G_); at = np.concatenate(S_); at = de_vuelta(at) if uv is not None else at; per = np.tile([.50, 1.18, .62], len(v) // 3); n1 = rn(v, 28, r.p.s0 + 960 + len(v), 2); K = gris(base * per * (1 + .18 * n1)); Mm = np.tile(M, (len(v), 1)).astype(float); k = {'piso': .5, 'liviana': .4, **k}
    return r.cuelga(nombre, v, n_, t, K, Mm, 9999, zona, pano, at, **k) if uv is not None else r.mete(nombre, v, n_, t, K, Mm, at, 9999, zona, **k)
def nervio(r, nombre, L, campo, ancho, alto, zona, V0, W0, n=8, base=.42, lados=.78, cresta=1.45, off=-.0015, M=(.32, .86, 0, 0), punta=.25, **k):
    """Lomos que corren por una chapa (el nervio del peto, las acanaladuras): el filo claro, los costados del color de la chapa y las puntas que mueren en ella. `L`: una lista de caminos, o de (camino, ancho)."""
    G_ = []
    for q in L:
        P, an = q if isinstance(q, tuple) else (q, ancho); g, T = C.banda(np.asarray(P, float), campo, an, off, 3, n, alto); x = np.linspace(0, 1, n); af = np.minimum(sm(-.02, punta, x), sm(1.02, 1 - punta, x)); me = g[:, 1:2]; D = campo(g[:, 1])[1][:, None]; g = me + (g - me) * (.25 + .75 * af)[:, None, None] - D * ((1 - af) * (alto + .001))[:, None, None]; v = g.reshape(-1, 3); G_.append((v, C.normales_de(v, T), T, (np.tile([lados, cresta, lados * .85], n) - 1) * np.repeat(.35 + .65 * af, 3) + 1))
    V, N, T = junta([q[:3] for q in G_]); K = gris(base * np.concatenate([q[3] for q in G_]) * (1 + .12 * rn(V, 30, r.p.s0 + 940, 2))); return r.mete(nombre, V, N, T, K, np.tile(M, (len(V), 1)).astype(float), R.cose_de(r.p, V0, W0)(V) if W0 is not None and not isinstance(W0, str) else W0, 9999, zona, **{'piso': .5, 'liviana': .45, **k})
def anillos(L, cerrada=True, adentro=None):
    """Una chapa armada con vueltas (cada una n x 3), de una a otra. Da V, N, T, la fila y el lugar en la vuelta."""
    P = np.stack(L, 1); n, m = P.shape[:2]; V = P.reshape(-1, 3); T = C.caras(n, m, cerrada=cerrada)[1]; N = C.normales_de(V, T); o = P.mean(1).mean(0) if adentro is None else np.asarray(adentro, float)
    if ((V - o) * N).sum() < 0: N, T = -N, T[:, ::-1]
    return V, N, T, np.tile(np.arange(m), n), np.repeat(np.arange(n), m)
def acero(r, V, N, T, s0, fila=None, tono=1.0, **k):
    """La pintura de una chapa armada con vueltas: `fila` (0 a 1) clarea hacia el borde de abajo y oscurece donde la tapa la de arriba."""
    K, M, cv, n1 = _chapa(V, N, T, np.zeros(len(V)), r.p.s0 + s0, cv=np.full(len(V), .5), **k)
    if fila is not None: K = K * (1 - .52 * sm(.30, .0, fila) + .45 * sm(.72, .95, fila))[:, None]
    return np.clip(K * tono, 0, 1), M
def cascara(r, nombre, que, g, funde, corta, meta, s0, zona, pesos, mas=None, mover=None, h=.0058, lados=(1, -1), base=.44, pinta=None, **k):
    """Una chapa: el cuerpo de verdad `g` más gordo, y de eso lo que deja `corta`."""
    def esculpe(c): r.M.masa(que, g, funde, 0, lados, c); mas and mas(c)
    return r.cose(nombre, esculpe, meta, s0, zona, h=h, pinta=pinta or (lambda V, N, T, tg, s_: _chapa(V, N, T, tg, s_, base=base)), corta=corta, pesos=pesos, mover=mover, **{'piso': .42, 'liviana': .27, **k})
def remaches(r, nombre, P, campo, zona, V0, W0, radio=.0085, alto=.007, base=.74, **k):
    """Clavos de cabeza redonda, cada uno una pirámide chica con luz propia."""
    P = sobre(P, campo, .0); D = campo(P)[1]; O = []
    for i, (x, d) in enumerate(zip(P, u_(D))): v, n, t = C.cu.lentejas(1) if False else _clavo(radio, alto); R_ = C.u_rot(d, i * 1.3); O.append((v @ R_.T + x, n @ R_.T, t))
    V, N, T = junta(O); K = gris(np.tile(np.r_[1.25, np.full(5, .62)], len(P)) * base); return r.mete(nombre, V, N, T, K, mate(len(V), .32, .85, 0), W0 if isinstance(W0, str) or W0 is None else R.cose_de(r.p, V0, W0)(V), 9999, zona, **{'piso': .6, 'liviana': .0, **k})
def _clavo(radio, alto, n=5): a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; v = np.concatenate([[[0, alto, 0]], np.stack([np.cos(a) * radio, 0 * a - .001, np.sin(a) * radio], 1)]); t = np.array([[0, 1 + (i + 1) % n, 1 + i] for i in range(n)], np.int32); q = u_(np.concatenate([[[0, 1.0, 0]], np.stack([np.cos(a), .8 + 0 * a, np.sin(a)], 1)])); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); return v, q, t if (g * q[t].mean(1)).sum() > 0 else t[:, ::-1]
def sobre(P, campo, d=0.0, veces=22): return pega(np.asarray(P, float), campo, d, veces)

# ================================================================ PECHO: las placas
ACERO_ = (fuera_de, canto, nervio, anillos, acero, cascara, remaches, _clavo, sobre)
@prenda(*ACERO_, relleno, manga_malla, red, anillas, filas, mangas, cuello_en, vuelta)
def placas(r):
    """La coraza: el peto con su nervio y las acanaladuras que se abren, la gola, tres láminas en la cadera y las escarcelas. Debajo, mangas de cota y el gambesón."""
    p, M, e = r.p, r.M, r.e; w = p.w; Z = ZO['torso']; g = .028; S = lambda x, y, z, l=1: w('spine_03' if y > 1.24 else 'spine_02' if y > 1.11 else 'spine_01', (x, y, z), l); R3 = p.c.giro_w('spine_03'); jo = lambda l: p.J('upperarm_l' if l > 0 else 'upperarm_r')
    mangas(r, 'gambeson_mangas', .008, 210, 80, Z + PAÑO, holgura=(.0, .003, .005, .004), arruga=.0045, vuelta=.0050); manga_malla(r, 'cota_manga', .015, -.30, 1.06, Z + METAL, tonos=(.56, .29, .19), vuelo=.010 * e, paso=.034)
    def corta(V, tg): return np.minimum.reduce([V[:, 1] - r.yc + .036 * e, fuera_de(V, w('neck_01', (0, 1.540, .010)), n3(.118, .132, .128) * e, R3)] + [fuera_de(V, jo(l) + R3 @ n3(.060 * l, -.004, .004) * e, n3(.118, .092, .100) * e, R3) for l in (1, -1)])
    V0, W0, c = cascara(r, 'peto', 't', g, .10, corta, 400, 82, Z + METAL, lambda V: p.altura_pesos(V), mas=lambda c: relleno(r, c, g + .012, .06), mover=lambda V, N, tg: r.cinturon(V, N, g=CINTO_G - .002)); Fc = campo_de(c); canto(r, 'peto_canto', .017 * e, .0085, Z + RIBETE, vale=r.ult[0][:, 1] > r.yc + .02 * e)
    L = [([S(0, 1.420, .30), S(0, 1.33, .34), S(0, 1.20, .34), S(0, 1.066, .30)], .040 * e)] + [([S(a0, 1.070, .30, l), S((a0 * .5 + a1 * .5), 1.20, .30, l), S(a1, y1, .30, l)], .026 * e) for l in (1, -1) for a0, a1, y1 in ((.030, .070, 1.350), (.060, .128, 1.330))]; nervio(r, 'peto_nervios', L, Fc, .024 * e, .0085, Z + METAL, V0, W0, 7)
    nervio(r, 'espaldar_nervios', [[S(a0, 1.42, -.30, l), S(a0 * .7, 1.28, -.30, l), S(a1, 1.09, -.30, l)] for l in (1, -1) for a0, a1 in ((.034, .016), (.100, .050))], Fc, .026 * e, .0075, Z + METAL, V0, W0, 6)
    # ---- la gola: el cuello parado y la pechera corta que pisa el peto
    G2 = M.campo('t', g + .009, .06); n = 24; a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; ce = lambda y, rr, cae_, z=-.020: np.array([w('spine_03', (math.sin(t) * rr, y - cae_ * math.cos(t), z + math.cos(t) * rr)) for t in a]); L = [ce(1.536, .0930, .012), ce(1.522, .0880, .013), ce(1.488, .0920, .020), sobre(ce(1.468, .1140, .034, -.012), G2), sobre(ce(1.448, .1420, .046, -.002), G2)]; V, N, T, j, i = anillos(L, adentro=w('spine_03', (0, 1.45, -.02))); K, Mm = acero(r, V, N, T, 84, None); K = K * n3(1.35, .75, .62, .95, 1.10)[j][:, None]; Wg = p.torso_pesos(V, M.masa('t')); r.mete('gola', V, N, T, K, Mm, Wg, 9999, Z + METAL, piso=.45, liviana=.4); canto(r, 'gola_canto', .014 * e, .0075, Z + RIBETE, de=(V, N, T, Wg), paso=.04, vale=j < 2)
    # ---- las láminas de la cadera, una debajo de la otra, y las escarcelas sobre los muslos
    y1 = w('pelvis', (0, .690, 0))[1]; q = r.falda('placas', y1, .075, 2, .0, g=.032, dado=9, nu=96, nv=24, off=.013); t = R.Tela(q, 2, .0, 0); al = t.baja.max(); L = []
    for i in range(3): a, b = (.004 + .062 * i) * e / al, (.080 + .064 * i) * e / al; v, n_, tt, uv, x, y, _ = R.encima(t, 0, 1, a, b, alza=lambda x, y: .003 + .009 * y ** .8 + .004 * sm(.6, .80, y) * sm(1.02, .93, y), nu=31, nv=4); K, Mm = acero(r, v, n_, tt, 86 + i, y, base=.40); L.append((v, n_, tt, K, Mm, uv))
    V, N, T = junta([x[:3] for x in L]); r.cuelga('faldar', V, N, T, np.concatenate([x[3] for x in L]), np.concatenate([x[4] for x in L]), 9999, Z + METAL, uv=np.concatenate([x[5] for x in L]), piso=.40, liviana=.25); L = []; D = []
    for l in (1, -1):
        for uc, me, v0, v1 in ((.112, .066, .185, .350), (.222, .046, .185, .300)):
            uc = uc if l > 0 else 1 - uc; _, _, tt, uv, x, y, _ = R.encima(t, uc - me, uc + me, v0 * e / al, min(.99, v1 * e / al), nu=7, nv=5); f_ = .5 + (x - .5) * (1 - .34 * y ** 2.2); uv[:, 0] = (uc - me + 2 * me * f_) % 1.0; n2 = u_(R.lee(t, t.N, uv[:, 0], uv[:, 1])); v = R.lee(t, t.V, uv[:, 0], uv[:, 1]) + n2 * (.009 + .010 * (1 - np.abs(2 * x - 1)) + .002 * y)[:, None]; n_ = C.normales_de(v, tt); s_ = np.sign((n_ * n2).sum()); n_ = n_ * s_; tt = tt if s_ > 0 else tt[:, ::-1]; K, Mm = acero(r, v, n_, tt, 90 + l, base=.42); K = np.clip(K * (1 + .45 * (np.abs(x - .5) < .02) - .45 * sm(.20, .0, y))[:, None], 0, 1); L.append((v, n_, tt, K, Mm, uv)); D.append(y > .02)
    V, N, T = junta([x[:3] for x in L]); uv = np.concatenate([x[5] for x in L]); r.cuelga('escarcelas', V, N, T, np.concatenate([x[3] for x in L]), np.concatenate([x[4] for x in L]), 9999, Z + METAL, uv=uv, piso=.42, liviana=.4)
    for k, x in enumerate(L): canto(r, f'escarcela_canto_{k}', .016 * e, .007, Z + RIBETE, de=(x[0], x[1], x[2], None), uv=x[5], vale=D[k], paso=.05)
def laminas_hombro(r, nombre, ga, gb, zona, zona_c, s0, pinta=None, abre=1.0, metas=(230, 130), t1=(.175, .375), **c):
    """Dos láminas por hombro: la de arriba nace junto al cuello y se abre, la de abajo sigue al brazo. `c`: cómo es su canto. Da, por lado, el campo de la de arriba, sus puntos y sus pesos."""
    p, M, e = r.p, r.M, r.e; w = p.w; R3 = p.c.giro_w('spine_03'); O = {}
    for l, s in (('l', 1), ('r', -1)):
        t_ = lambda V: local_de(r, V, 'upperarm', s); cu = lambda V: fuera_de(V, w('neck_01', (0, 1.52, -.02)), n3(.108, .30, .118) * e, R3)
        def corta1(V, tg): x, t, z = t_(V); return np.minimum.reduce([(t1[0] + .030 * sm(.02, .07, x) - t) * .28, cu(V), (V - w('clavicle', (.060, 1.45, -.03), s)) @ R3[:, 0] * s, (t + .62) * .28, fuera_de(V, p.J(f'upperarm_{l}') + R3 @ n3(-.085 * s, -.150, .0) * e, n3(.115, .115, .30) * e, R3), V[:, 1] - (p.J(f'upperarm_{l}')[1] - .085 * e)])
        def corta2(V, tg): x, t, z = t_(V); return np.minimum.reduce([(t1[1] + .035 * sm(.02, .07, x) - t) * .28, (t - .10) * .28, x + .034])
        def abre1(V, N, tg): x, t, z = t_(V); return V + N * (.013 * sm(-.05, t1[0], t) + .010 * sm(.0, -.35, t))[:, None] * e * abre
        def abre2(V, N, tg): x, t, z = t_(V); return V + N * (.012 * sm(.16, t1[1], t))[:, None] * e * abre
        Wa = lambda V, l=l: p.tabla(len(V), **{f'clavicle_{l}': .5, f'upperarm_{l}': .5}); mas = lambda c: c.huevo(c.m('upperarm', (.012, -.02, .0), s) + n3(0, .010, 0), n3(.082, .078, .092) * e, c.giro_m('upperarm', s), k=.05)
        cascara(r, f'{nombre}_b_{l}', 'b', gb, .05, corta2, metas[1], s0 + s, zona, f'upperarm_{l}', mover=abre2, lados=(s,), pinta=pinta); canto(r, f'{nombre}_b_canto_{l}', zona=zona_c, vale=t_(r.ult[0])[1] > t1[1] - .135, **{'ancho': .016 * e, 'alto': .0080, 'paso': .040, **c})
        V1, W1, c1 = cascara(r, f'{nombre}_a_{l}', 'tb', ga, .06, corta1, metas[0], s0 + 4 + s, zona, Wa, mas=mas, mover=abre1, lados=(s,), pinta=pinta); canto(r, f'{nombre}_a_canto_{l}', zona=zona_c, **{'ancho': .019 * e, 'alto': .0095, 'paso': .040, **c}); O[l] = (campo_de(c1), V1, W1)
    return O
@prenda(*ACERO_, cinta, laminas_hombro)
def hombreras(r):
    """Las hombreras: dos láminas por lado, la de arriba con el ala que se abre, la de abajo que sigue al brazo. Van por encima del cuero, la cota o la coraza."""
    p, e = r.p, r.e; Z = ZO['torso']; O = laminas_hombro(r, 'hombrera', .042, .034, Z + METAL, Z + RIBETE, 100)
    for l, s in (('l', 1), ('r', -1)): q = lambda t, a, d=.2: p.c.m('upperarm', (0, t, 0), s) + (p.c.giro_m('upperarm', s)[:, 0] * math.cos(a) + p.c.giro_m('upperarm', s)[:, 2] * math.sin(a)) * d; remaches(r, f'hombrera_clavos_{l}', [q(.085, a) for a in (-1.15, -.40, .40, 1.15)], O[l][0], Z + RIBETE, O[l][1], O[l][2], .0085 * e, .009)

# ================================================================ PIERNAS, MANOS Y PIES de placa
def pantalon(r, nombre, meta, s0, zona, base=.46, y0=None, hasta=.955, g=.010, suelto=1.0, pinta=None):
    """La tela o el cuero de las piernas: ceñido arriba, flojo en la rodilla y cerrado en el tobillo."""
    p, M, e = r.p, r.M, r.e; y0 = r.yc - .012 * e if y0 is None else y0
    def esculpe(c):
        M.masa('p', g, .045, 0, en=c); c.huevo(p.w('pelvis', (0, .945, -.018)), n3(.150, .098, .122) * e, p.c.giro_w('pelvis'), k=.06); c.cap(p.w('pelvis', (0, 1.0, -.012)), p.w('spine_01', (0, 1.045, -.012)), .132 * e, .130 * e, k=.05, chata=(p.c.giro_w('pelvis')[:, 2], 1.25))
        for l in (1, -1): m = c.m; c.cap(m('thigh', (0, .50, -.004), l), m('thigh', (0, 1.0, 0), l), M.r('thigh', .5, l) + g + .004 * suelto, M.r('thigh', .97, l) + g + .008 * suelto, k=.05); c.cap(m('calf', (0, -.02, 0), l), m('calf', (0, .46, -.010), l), M.r('calf', .02, l) + g + .007 * suelto, M.r('calf', .46, l) + g - .002, k=.05)
    def cine(V, N, tg): t = np.where(r.lado_de(V) > 0, r.a_lo_largo(V, 'l', 'calf', 'foot'), r.a_lo_largo(V, 'r', 'calf', 'foot')); return V - N * (.0062 * sm(.08, .20, t))[:, None]              # de la canilla para abajo va pegado: entra en cualquier bota
    return r.cose(nombre, esculpe, meta, s0, zona, h=.0062, pliega=lambda c: [q for l in (1, -1) for q in ((c.m('thigh', (0, .10, 0), l), c.m('thigh', (0, .95, 0), l), .088, .0062 * suelto, .052, 1.0), (c.m('calf', (0, -.14, 0), l), c.m('calf', (0, .55, 0), l), .072, .0070 * suelto, .036, .8))],
                  pinta=pinta or (lambda V, N, T, tg, s0: (lambda q: (barro(q[0], V, q[3], .20, .8, e), *q[1:]))(_pano(V, N, T, s0, base=base))), corta=lambda V, tg: np.minimum(y0 - V[:, 1], hasta - np.where(r.lado_de(V) > 0, r.a_lo_largo(V, 'l', 'calf', 'foot'), r.a_lo_largo(V, 'r', 'calf', 'foot'))), pesos=LEGS, mover=r.ceñida('pierna', cine))
@prenda(*ACERO_, pantalon, local_de, tira_aro, vuelta, aro)
def quijotes(r):
    """Los muslos y las rodillas de placa sobre un pantalón de cuero: el quijote abierto por atrás con su correa, el lomo al frente y la rodillera con su ala."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso']; pantalon(r, 'quijotes_cuero', 440, 120, Z + PAÑO, .36, suelto=.55, pinta=lambda V, N, T, tg, s0: (lambda q: (barro(q[0], V, q[3], .20, .8, e), *q[1:]))(_cuero(V, N, T, s0, base=.36)))
    for l, s in (('l', 1), ('r', -1)):
        th = lambda V: local_de(r, V, 'thigh', s); ca = lambda V: local_de(r, V, 'calf', s)
        def corta(V, tg): x, t, z = th(V); a = np.degrees(np.arctan2(z, x)); return np.minimum.reduce([(t - .20 - .05 * sm(.0, -.06, x)) * .40, (.80 - t) * .40, (118 - np.abs((a - 58 + 180) % 360 - 180)) * .0012])
        V0, W0, c = cascara(r, f'quijote_{l}', 'p', .029, .06, corta, 150, 122 + s, Z + METAL, f'thigh_{l}', lados=(s,)); canto(r, f'quijote_canto_{l}', .016 * e, .0080, Z + RIBETE, paso=.05); m = p.c.m; nervio(r, f'quijote_lomo_{l}', [([m('thigh', (.03, t, .25), s) for t in (.24, .5, .78)], .036 * e)], campo_de(c), .036, .010, Z + METAL, V0, W0, 6)
        # la rodillera: la copa en punta y el ala de afuera; sigue a mitad de camino entre el muslo y la canilla
        k_ = M.r('calf', .0, s); Wk = lambda V, l=l: (lambda q: p.tabla(len(V), **{f'thigh_{l}': 1 - q, f'calf_{l}': q}))(sm(-.16, .16, ca(V)[1])); A = np.radians(np.linspace(-46, 158, 11)); L = []
        for t, g, pu in ((-.185, .021, 0), (-.120, .030, .006), (-.020, .033, .024), (.090, .030, .008), (.165, .020, 0)): al = np.exp(-((A - math.radians(80)) / .42) ** 2); la = np.exp(-(A / .46) ** 2); L.append(np.array([p.c.m('calf', ((k_ + g * e + pu * h * e + .012 * e * b * (abs(t + .01) < .12)) * math.cos(x), t * (1 + .28 * b), (k_ + g * e + pu * h * e) * math.sin(x)), s) for x, h, b in zip(A, al, la)]))
        V, N, T, j, i = anillos(L, False, p.J(f'calf_{l}')); K, Mm = acero(r, V, N, T, 126 + s, base=.40, luz=.72); K = np.clip(K * n3(.75, 1.0, 1.35, .95, .70)[j][:, None], 0, 1); Wq = Wk(V); r.mete(f'rodillera_{l}', V, N, T, K, Mm, Wq, 9999, Z + METAL, piso=.45, liviana=.4); canto(r, f'rodillera_canto_{l}', .014 * e, .0070, Z + RIBETE, de=(V, N, T, Wq), paso=.045); tira_aro(r, f'quijote_correa_{l}', 'thigh', .60, s, M.campo('p', .012, .045), .022 * e, 0, f'thigh_{l}', 12, .003, color=c3(.165, .115, .082))
@prenda(*ACERO_, pie_, local_de, vuelta, aro, tira_aro)
def pies_placas(r):
    """La greba cerrada con su lomo y el escarpe en láminas, de punta larga, sobre un zapato de cuero."""
    p, M, e = r.p, r.M, r.e; Z = ZO['pies']
    for l, n in ((1, 'l'), (-1, 'r')):
        Pn = PIES(l); FT = lambda V: (V - p.w('foot', (.089, 0, 0), l)) @ p.c.giro_w('foot', l)
        def zap(c): pie_(c, l, 1.06, 0, 6)
        r.cose(f'suela_{n}', zap, 90, 130 + l, Z + PAÑO, h=.0056, pinta=lambda V, N, T, tg, s0: (lambda q: (barro(q[0], V, q[3], .06, .8, e), *q[1:]))(_cuero(V, N, T, s0, base=.32)), corta=lambda V, tg: .034 * e - (V[:, 1] - 0), pesos=Pn, liviana=.4)
        def esc(c): pie_(c, l, 1.17, 0, 6); c.cap(p.w('ball', (.092, .030, .10), l), p.w('ball', (.096, .020, .185), l), .036 * e, .010 * e, k=.02, tag=0)
        V0, W0, c = r.cose(f'escarpe_{n}', esc, 210, 132 + l, Z + METAL, h=.0052, pinta=lambda V, N, T, tg, s0: (lambda q: (barro(q[0], V, q[3], .045, .8, e), *q[1:]))(_chapa(V, N, T, np.zeros(len(V)), s0, base=.40, luz=.72)), corta=lambda V, tg: V[:, 1] - .012 * e, pesos=Pn, liviana=.34); Fc = campo_de(c); L = []
        for z, y in ((.010, .20), (.052, .20), (.094, .16), (.132, .14)): L.append(([p.w('foot' if z < .06 else 'ball', (.089 + .012 * (z > .1) + x, y * (1 - (abs(x) / .11) ** 2) + .01, z - .025 * (abs(x) / .06) ** 1.6), l) for x in (-.070, -.045, .0, .045, .070)], .020 * e))
        nervio(r, f'escarpe_laminas_{n}', L, Fc, .02, .0065, Z + METAL, V0, W0, 6, base=.46, punta=.12, lados=.55)
        tc = lambda V: local_de(r, V, 'calf', l)
        def corta(V, tg): x, t, z = tc(V); return np.minimum((t - .235 + .07 * sm(.02, .07, z)) * .40, (.965 - t) * .40)
        V1, W1, c1 = cascara(r, f'greba_{n}', 'p', .024, .05, corta, 230, 134 + l, Z + METAL, f'calf_{n}', lados=(l,), mover=lambda V, N, tg: V + N * (.010 * sm(.34, .22, tc(V)[1]) + .010 * sm(.84, .97, tc(V)[1]))[:, None] * e); canto(r, f'greba_canto_{n}', .017 * e, .0085, Z + RIBETE, paso=.045); mm = p.c.m; nervio(r, f'greba_lomo_{n}', [([mm('calf', (.0, t, .25), l) for t in (.20, .5, .94)], .036 * e)], campo_de(c1), .036, .011, Z + METAL, V1, W1, 7)
        O = []; [tira_aro(r, '', 'calf', t, l, campo_de(c1), .019 * e, 0, None, 12, .0005, color=c3(.160, .110, .078), lista=O) for t in (.40, .72)]; v, n_, t, k, m_ = une_piezas(O); r.mete(f'correas_greba_{n}', v, n_, t, k, m_, f'calf_{n}', 9999, 0, piso=.45, liviana=.5)
@prenda(*ACERO_, palma_, local_de, vuelta, une_piezas)
def manos_placas(r):
    """El guantelete: los dedos en láminas, la chapa del dorso, los nudillos y la campana del antebrazo que termina en punta."""
    p, M, e = r.p, r.M, r.e; Z = ZO['manos']
    for l, s in (('l', 1), ('r', -1)):
        def mano(c):
            P, R_, q = palma_(c, p, l, .0028, 1.05, 0); c.cap(c.m('lowerarm', (0, .84, 0), s), c.m('hand', (0, 0, 0), s), M.r('lowerarm', .88, s) + .014, .0250 * p.km * e, k=.012, tag=0); c.huevo(P((-.0105, .044, .003)), n3(.0135, .052, .0425) * q, R_, k=.004, tag=5); c.huevo(P((-.0110, .086, .001)), n3(.0140, .0135, .0430) * q, R_, k=.004, tag=5)
        V0, W0, c = r.cose(f'guantelete_{l}', mano, 130, 140 + s, Z + PAÑO, h=.0034, pinta=lambda V, N, T, tg, s0: (lambda a, b: (np.where((tg[:, None] % 6 == 1) | (tg[:, None] == 5), b[0], a[0]), np.where((tg[:, None] == 1) | (tg[:, None] == 5), b[1], a[1]), a[2], a[3]))(_cuero(V, N, T, s0, base=.40), _chapa(V, N, T, np.zeros(len(V)), s0, base=.38, luz=.66)), pesos=lambda V: pesa_mano(p, V, l), parte=3 if l == 'l' else 5, piso=.46, liviana=.36, zonas={1: (Z + METAL, 170), 5: (Z + METAL, 60)})
        # la campana: vueltas alrededor del antebrazo, abierta, con la punta del lado de afuera
        F = M.campo('b', 0, .02); n = 16; L = []
        for t, g in ((.985, .021), (.90, .0185), (.80, .0215), (.66, .028), (.505, .038)):
            P, D, eje = vuelta(r, 'lowerarm', t, s, F, n); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; pico = (np.clip(np.cos(a), 0, 1) ** 3 * .075 - .012) * (t < .6) * p.c.largo('lowerarm', s); L.append(P + D * g * 1.0 - eje * pico[:, None])
        V, N, T, j, i = anillos(L, adentro=p.c.m('lowerarm', (0, .75, 0), s)); K, Mm = acero(r, V, N, T, 144 + s, base=.42); K = np.clip(K * n3(.80, .62, 1.05, .95, 1.05)[j][:, None], 0, 1); r.mete(f'campana_{l}', V, N, T, K, Mm, f'lowerarm_{l}', 9999, Z + METAL, piso=.42, liviana=.4, parte=3 if l == 'l' else 5); W_ = p.tabla(len(V), **{f'lowerarm_{l}': 1.0}); canto(r, f'campana_canto_{l}', .016 * e, .0080, Z + RIBETE, de=(V, N, T, W_), vale=j > 2, paso=.045, parte=3 if l == 'l' else 5)
        mm = p.c.m; Fc = lambda P: (lambda q: (q[0] - .024, q[1]))(F(P)); nervio(r, f'campana_lomos_{l}', [([mm('lowerarm', (.2 * math.cos(a), t, .2 * math.sin(a)), s) for t in (.88, .70, .53 - .05 * (a == 0))], .024 * e) for a in (0.0, .95, -.95)], Fc, .02, .007, Z + METAL, None, f'lowerarm_{l}', 5, off=.002, parte=3 if l == 'l' else 5)

# ================================================================ LA CABEZA (en las medidas de gente_cara.marco: x de lado, y arriba, z adelante; el medio de los ojos cerca de 0, la coronilla en .108, la nariz en .115)
def vueltas(h, filas, n=20, a0=0.0, a1=360.0, quilla=0.0):
    """Las vueltas de un casco: cada fila es (alto, medio ancho, adelante, atrás[, cuánto baja atrás[, corrimiento en z]]). De `a0` a `a1` grados (0 adelante). `quilla`: el filo del frente."""
    ce = abs(a1 - a0) >= 359.9; a = np.radians(np.linspace(a0, a1, n + 1)[:-1] if ce else np.linspace(a0, a1, n)); O = []
    for f_ in filas:
        y, x, zf, zb = f_[:4]; ca = f_[4] if len(f_) > 4 else 0.0; z0 = f_[5] if len(f_) > 5 else 0.0; c_, s_ = np.cos(a), np.sin(a); q = 1 + quilla * np.exp(-(np.arctan2(s_, c_) / .20) ** 2); O.append(np.stack([x * s_, y - ca * sm(.35, -1, c_), z0 + np.where(c_ > 0, zf, zb) * c_ * q], 1))
    return [h(o) for o in O]
def cabezal(r): p = r.p; h, R_, k, loc = CA.marco(p.c, p.kc); return p, h, R_, k, loc
def mete_casco(r, nombre, V, N, T, K, M, zona, **k): return r.mete(nombre, V, N, T, K, M, 'Head', 9999, zona, **{'piso': .42, 'liviana': .35, 'parte': 2, **k})
def fleje(r, nombre, P, D, ancho, zona, alza=.003, comba=.003, base=.60, M=(.32, .88, 0, 0), color=None, cerrada=False, eje=None, **k):
    """Una tira de chapa o de cuero que sigue unos puntos `P` con su `D` (hacia afuera): el fleje de un casco."""
    P, D = np.asarray(P, float), u_(D); t = u_(np.gradient(P, axis=0) if not cerrada else np.roll(P, -1, 0) - np.roll(P, 1, 0)); la = u_(np.cross(t, D)) if eje is None else np.broadcast_to(np.asarray(eje, float), P.shape); an = np.broadcast_to(np.asarray(ancho, float), (len(P),))[:, None]; g = np.stack([P + la * an * x / 2 + D * (alza + comba * (1 - x * x) - .003 * abs(x)) for x in (-1, 0, 1)], 1); V = g.reshape(-1, 3); T = C.caras(len(P), 3, cerrada=cerrada)[1]; N = C.normales_de(V, T)
    if (N * np.repeat(D, 3, 0)).sum() < 0: N, T = -N, T[:, ::-1]
    q = np.tile([.72, 1.18, .72], len(P)) * (1 + .15 * rn(V, 40, r.p.s0 + 1200 + len(V), 2)); K = gris(base * q) if color is None else np.clip(np.asarray(color, float) * q[:, None], 0, 1); return mete_casco(r, nombre, V, N, T, K, np.tile(M, (len(V), 1)).astype(float), zona, **{'piso': .52, 'liviana': .5, **k})
def oscuro(r, nombre, V, T, N, **k): return mete_casco(r, nombre, V, N, T, np.full((len(V), 3), .014), mate(len(V), .95), 0, **{'piso': 1.0, 'liviana': 1.0, **k})
CASCO_ = (vueltas, cabezal, mete_casco, fleje, oscuro, anillos, acero, canto)
@prenda(*CASCO_, remaches, _clavo)
def gran_yelmo(r):
    """El balde: caras planas con la quilla al frente, la ranura larga, la cruz remachada, los respiros de un lado y un golpe viejo."""
    p, h, R_, k, loc = cabezal(r); n = 22; F = [(-.186, .110, .142, .120, -.062), (-.150, .1095, .1425, .1205, -.036), (-.060, .1065, .1400, .1195), (-.012, .1050, .1375, .1185), (.014, .1045, .1360, .1180), (.076, .1020, .1270, .1150), (.112, .0860, .1010, .0970), (.128, .0480, .0560, .0550), (.131, .0001, .0001, .0001)]; L = vueltas(h, F, n, quilla=.055); V, N, T, j, i = anillos(L, adentro=h((0, -.02, 0))); q = loc(V); go = np.exp(-(((q - n3(.088, .070, .080)) / n3(.034, .034, .040)) ** 2).sum(1)); V = V - N * (.016 * go * k)[:, None]; N = C.normales_de(V, T); N = N * np.sign((N * (V - h((0, -.02, 0)))).sum()); K, M = acero(r, V, N, T, 200, None, base=.44); K = K * n3(.62, .80, .95, .90, 1.05, 1.15, 1.35, .95, .85)[j][:, None] * (1 - .35 * go)[:, None]; mete_casco(r, 'yelmo', V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + METAL, liviana=.42)
    canto(r, 'yelmo_canto', .016 * k, .0085, ZO['cabeza'] + RIBETE, de=(V, N, T, p.tabla(len(V), Head=1.0)), paso=.045, parte=2); cam = lambda a, y, rx, rf: h((rx * math.sin(a), y, rf * math.cos(a) * (1 + .055 * math.exp(-(a / .20) ** 2))))
    A = np.radians(np.linspace(-64, 64, 13)); y0, al = .001, .0125; P = np.array([cam(a, y0, .1055, .1372) for a in A]); D = u_(P - h((0, y0, -.02))); up = R_[:, 1]; v = np.concatenate([P + D * .0022 - up * al * k * np.minimum(1, np.abs(np.abs(np.degrees(A)) - 64) / 8 + .35)[:, None], P + D * .0022 + up * al * k * np.minimum(1, np.abs(np.abs(np.degrees(A)) - 64) / 8 + .35)[:, None]]); m = len(A); t = np.array([x for q_ in range(m - 1) for x in ([q_, q_ + 1, m + q_ + 1], [q_, m + q_ + 1, m + q_])], np.int32); oscuro(r, 'yelmo_ranura', v, t, np.tile(D, (2, 1)))
    for s_, nom in ((1, 'a'), (-1, 'b')): fleje(r, f'yelmo_fleje_{nom}', [cam(a, y0 + s_ * .0225, .1055, .1372) for a in np.radians(np.linspace(-74, 74, 13))], [u_(cam(a, y0, .1055, .1372) - h((0, y0, -.02))) for a in np.radians(np.linspace(-74, 74, 13))], .0175 * k, ZO['cabeza'] + RIBETE, eje=up)
    Y = [.118, .076, .040, .0135]; Z_ = [.1005, .1345, .1420, .1440]; fw = R_[:, 2]; [fleje(r, f'yelmo_cruz_{o}', [h((0, y, z)) for y, z in zip(ys, zs)], np.tile(fw, (len(ys), 1)) + up * np.array(in_)[:, None], .026 * k, ZO['cabeza'] + RIBETE, eje=R_[:, 0]) for o, ys, zs, in_ in (('arriba', Y, Z_, (.9, .35, .1, 0)), ('abajo', [-.0115, -.060, -.115, -.176], [.1452, .1478, .1500, .1505], (0, 0, 0, -.1)))]
    v, t = [], []                                                                                      # los respiros, del lado derecho
    for x, y in ((.052, -.066), (.052, -.092), (.052, -.118), (.076, -.076), (.076, -.102), (.076, -.128)):
        a = -math.asin(x / .108); c_ = cam(a, y, .1085, .1408); d = u_(c_ - h((0, y, -.01))); sx = u_(np.cross(up, d)); b = len(v) * 4; v.append(np.stack([c_ + d * .002 + (sx * ax * .0070 + up * ay * .0088) * k for ax, ay in ((-1, -1), (1, -1), (1, 1), (-1, 1))])); t += [[b, b + 1, b + 2], [b, b + 2, b + 3]]
    v = np.concatenate(v); t = np.array(t, np.int32); nn = np.repeat(u_(v.reshape(-1, 4, 3).mean(1) - h((0, -.1, -.01))), 4, 0); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t if (g * nn[t[:, 0]]).sum() > 0 else t[:, ::-1]; oscuro(r, 'yelmo_respiros', v, t, nn, liviana=.0)
def cuerno(P, ra, lados=7, dado=1, claro=c3(.640, .555, .420), oscuro_=c3(.155, .118, .088), anillas_=16, n=10):
    """Un asta o un cuerno: el tubo que se afina, los anillos de crecer y la punta clara."""
    P = curva(np.asarray(P, float), n); x = np.linspace(0, 1, n); rr = np.interp(x, np.linspace(0, 1, len(ra)), ra); V, N, T, _ = C.tubo_malla(P, rr, lados); d = np.repeat(x, lados) if len(V) >= n * lados else np.zeros(len(V)); d = np.concatenate([d, np.ones(len(V) - len(d))]) if len(V) > len(d) else d[:len(V)]; K = mez(oscuro_, claro, sm(.05, .85, d)) * (1 + .26 * np.sign(np.sin(d * anillas_ * math.pi)) * (d < .8) + .18 * rn(V, 40, dado, 2))[:, None]; return V, N, T, np.clip(K, 0, 1)
@prenda(*CASCO_, cuerno)
def cuernos(r):
    """Los cuernos del yelmo: nacen en las sienes, salen de lado y suben hacia adelante."""
    p, h, R_, k, loc = cabezal(r); O = []; B = []
    for s in (1, -1): P = [h((x, y, z), s) for x, y, z in ((.094, .070, -.004), (.150, .082, -.014), (.205, .130, -.010), (.226, .205, .018), (.205, .285, .052))]; O.append(cuerno(P, n3(.031, .029, .023, .014, .003) * k, 7, 20 + s, n=11)); D = u_(P[1] - P[0]); a = np.linspace(0, 2 * math.pi, 9)[:-1]; x_ = u_(np.cross(D, R_[:, 2])); y_ = np.cross(D, x_); o = P[0] + D * .012 * k; Q = np.array([o + (x_ * math.cos(t) + y_ * math.sin(t)) * .031 * k for t in a]); B.append(aro(Q, Q - o, D, .024 * k, .002, .004)[:3])
    V, N, T = junta([q[:3] for q in O]); mete_casco(r, 'cuernos', V, N, T, np.concatenate([q[3] for q in O]), mate(len(V), .52), 0, piso=.5, liviana=.4); V, N, T = junta(B); mete_casco(r, 'cuernos_base', V, N, T, gris(np.tile([.42, .68, .42], len(V) // 3)), mate(len(V), .34, .86, 0), ZO['cabeza'] + RIBETE, piso=.55, liviana=.5)
def cupula(r, nombre, F, n, s0, quilla=0.0, tonos=None, zona=METAL, base=.44, **k):
    p, h, R_, kk, loc = cabezal(r); L = vueltas(h, F, n, quilla=quilla); V, N, T, j, i = anillos(L, adentro=h((0, .02, 0))); K, M = acero(r, V, N, T, s0, None, base=base); K = K * np.asarray(tonos or np.linspace(.85, 1.35, len(F)))[j][:, None]; mete_casco(r, nombre, V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + zona, **k); return V, N, T, j
@prenda(*CASCO_, cupula)
def nasal(r):
    """El casco de los del norte: cónico, con su banda, cuatro flejes que suben a la punta, la barra de la nariz y el barbiquejo."""
    p, h, R_, k, loc = cabezal(r); up, fw = R_[:, 1], R_[:, 2]; F = [(.010, .0975, .1190, .1240, .040), (.044, .0960, .1165, .1215, .018), (.084, .0820, .0960, .1000, .004), (.122, .0530, .0590, .0610), (.152, .0200, .0215, .0215), (.166, .0001, .0001, .0001)]; cupula(r, 'casco', F, 20, 210, tonos=(.62, .90, 1.0, 1.15, 1.3, 1.4)); a = np.linspace(0, 2 * math.pi, 23)[:-1]
    P = np.array([h((.0985 * math.sin(t), .026 - .034 * float(sm(.35, -1, math.cos(t))), (.1200 if math.cos(t) > 0 else .1245) * math.cos(t))) for t in a]); fleje(r, 'casco_banda', P, P - h((0, .02, 0)), .034 * k, ZO['cabeza'] + RIBETE, eje=up, cerrada=True, alza=.0035)
    for i, t in enumerate((0, math.pi / 2, math.pi, -math.pi / 2)): Q = [h((x * math.sin(t), y, (zf if math.cos(t) > .1 else zb) * math.cos(t))) for y, x, zf, zb in ((.040, .0965, .1175, .1225), (.084, .0822, .0962, .1002), (.122, .0535, .0595, .0615), (.158, .0140, .0140, .0140))]; fleje(r, f'casco_fleje_{i}', Q, [u_(q - h((0, .02, 0))) for q in Q], n3(.026, .023, .019, .012) * k, ZO['cabeza'] + RIBETE)
    fleje(r, 'casco_nasal', [h((0, y, z)) for y, z in ((.050, .1180), (.022, .1245), (-.006, .1300), (-.034, .1340), (-.050, .1345))], np.tile(fw, (5, 1)), n3(.044, .034, .030, .034, .040) * k, ZO['cabeza'] + METAL, comba=.006, base=.60, eje=R_[:, 0])
    B = [h((x, y, z), s) for s, L_ in ((1, ((.0950, .012, .012), (.0930, -.040, .024), (.0790, -.090, .040))),) for x, y, z in L_] + [h((.040, -.134, .062)), h((0, -.144, .070)), h((-.040, -.134, .062))] + [h((x, y, z), -1) for x, y, z in ((.0790, -.090, .040), (.0930, -.040, .024), (.0950, .012, .012))]; fleje(r, 'casco_barbiquejo', curva(np.array(B), 14), curva(np.array(B), 14) - h((0, -.04, .01)), .014 * k, ZO['cabeza'] + OTRO, base=.42, M=(.6, 0, 0, 0))
@prenda(*CASCO_, cupula)
def abierto(r):
    """El casco abierto con carrilleras: la cresta baja, el guardanuca que se abre y las chapas que bajan por los cachetes. La cara queda a la vista."""
    p, h, R_, k, loc = cabezal(r); up = R_[:, 1]; n = 23; f0 = [(.040, .0970, .1185, .1225, .0), (.080, .0860, .1020, .1070, .0), (.112, .0600, .0690, .0740), (.128, .0240, .0280, .0300), (.131, .0001, .0001, .0001)]; cupula(r, 'casco', f0, 20, 220, tonos=(.70, .95, 1.10, 1.25, 1.3)); L = []
    for y, x, zf, zb, ab in ((.040, .0972, .1187, .1227, 30), (.008, .0985, .1170, .1235, 44), (-.040, .0965, .1130, .1230, 38), (-.085, .0910, .1080, .1290, 30), (-.112, .0850, .0980, .1470, 40)):
        a = np.radians(np.linspace(ab, 360 - ab, n)); c_ = np.cos(a); L.append(h(np.stack([x * np.sin(a), y - .010 * sm(.0, -1, c_) * (y < 0), np.where(c_ > 0, zf, zb) * c_], 1)))
    V, N, T, j, i = anillos(L, False, h((0, -.03, 0))); K, M = acero(r, V, N, T, 222, None, base=.42); K = K * n3(.80, .95, 1.0, .92, 1.10)[j][:, None]; mete_casco(r, 'casco_carrilleras', V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + METAL, liviana=.42); canto(r, 'casco_canto', .0165 * k, .0090, ZO['cabeza'] + RIBETE, de=(V, N, T, p.tabla(len(V), Head=1.0)), vale=j > 0, paso=.036, parte=2)
    a = np.radians(np.linspace(-34, 34, 9)); P = np.array([h((.0985 * math.sin(t), .034 + .010 * math.cos(t * 2.4), .1195 * math.cos(t))) for t in a]); fleje(r, 'casco_visera', P, P - h((0, .02, 0)), .024 * k, ZO['cabeza'] + RIBETE, eje=up, alza=.005, comba=.006)
    Q = [h((0, y, z)) for y, z in ((.046, .1200), (.086, .1050), (.122, .0600), (.137, .0), (.122, -.0640), (.080, -.1100), (.036, -.1250))]; D = [q - h((0, .03, 0)) for q in Q]; fleje(r, 'casco_cresta', curva(np.array(Q), 12), curva(np.array(Q), 12) - h((0, .03, 0)), .022 * k, ZO['cabeza'] + METAL, comba=.013, base=.62)
@prenda(*CASCO_, cupula, remaches, _clavo)
def celada(r):
    """La celada: la cola larga que cuida la nuca, el visor en punta con su ranura y los pernos donde gira."""
    p, h, R_, k, loc = cabezal(r); up, fw = R_[:, 1], R_[:, 2]; F = [(-.052, .1090, .1000, .1980, .034, -.010), (-.022, .1045, .1090, .1520, .014, -.004), (.022, .1010, .1180, .1300, .004), (.066, .0925, .1090, .1170), (.102, .0680, .0790, .0850), (.121, .0320, .0370, .0400), (.125, .0001, .0001, .0001)]; V, N, T, j = cupula(r, 'casco', F, 22, 230, tonos=(1.05, .85, .88, .98, 1.12, 1.25, 1.3)); canto(r, 'casco_canto', .015 * k, .0080, ZO['cabeza'] + RIBETE, de=(V, N, T, p.tabla(len(V), Head=1.0)), paso=.045, parte=2)
    Q = curva(np.array([h((0, y, z)) for y, z in ((.040, .1190), (.080, .1040), (.112, .0660), (.130, .0), (.112, -.0700), (.070, -.1160), (.010, -.1420), (-.050, -.1900))]), 13); fleje(r, 'casco_cresta', Q, Q - h((0, .02, -.01)), .024 * k, ZO['cabeza'] + METAL, comba=.012, base=.60)
    A = 21
    def tramo(nom, filas, s0, tonos): L = [h(np.stack([x * np.sin(a), 0 * a + y, zz * np.cos(a) * (1 + qu * np.exp(-(a / .30) ** 2))], 1)) for y, x, zz, qu, gr in filas for a in [np.radians(np.linspace(-gr, gr, A))]]; V, N, T, j, i = anillos(L, False, h((0, -.02, -.02))); K, M = acero(r, V, N, T, s0, None, base=.46); K = K * np.asarray(tonos)[j][:, None]; mete_casco(r, nom, V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + METAL, liviana=.42); return V, N, T, j
    a_ = tramo('visor_alto', ((.050, .1060, .1230, .02, 92), (.034, .1080, .1290, .06, 94), (.0135, .1095, .1330, .11, 96)), 232, (.80, 1.1, 1.3)); b_ = tramo('visor_bajo', ((-.0125, .1100, .1345, .15, 96), (-.040, .1085, .1350, .19, 92), (-.080, .0990, .1290, .16, 84), (-.120, .0820, .1130, .08, 72)), 234, (1.25, 1.0, .88, .75)); canto(r, 'visor_canto', .013 * k, .0075, ZO['cabeza'] + RIBETE, de=(b_[0], b_[1], b_[2], p.tabla(len(b_[0]), Head=1.0)), paso=.040, parte=2)
    a = np.radians(np.linspace(-94, 94, 13)); P = np.array([h((.1040 * math.sin(t), 0, .1290 * math.cos(t) * (1 + .12 * math.exp(-(t / .30) ** 2)))) for t in a]); v = np.concatenate([P - up * .0165 * k, P + up * .0165 * k]); m = len(a); t = np.array([x for q in range(m - 1) for x in ([q, q + 1, m + q + 1], [q, m + q + 1, m + q])], np.int32); oscuro(r, 'visor_ranura', v, t, np.tile(u_(P - h((0, 0, -.02))), (2, 1)))
    for s in (1, -1): o = h((.1085, .020, -.004), s); v, n_, t = _clavo(.0175 * k, .012 * k, 7); G_ = C.u_rot(u_(R_[:, 0] * s), .3); mete_casco(r, f'visor_perno_{s}', v @ G_.T + o, n_ @ G_.T, t, gris(np.r_[.78, np.full(7, .40)]), mate(8, .32, .88, 0), ZO['cabeza'] + RIBETE, piso=.6, liviana=1.0)
def de_tela(r, nombre, esculpe, meta, s0, zona, corta=None, pliega=None, cuero_=False, base=None, pesos='Head', mover=None, h=.0048, hondo_=.09, **k):
    """Una prenda de cabeza cosida (de tela o de cuero): se esculpe con las medidas de la cabeza."""
    p, hh, R_, kk, loc = cabezal(r); H = lambda c: (lambda q, rr, s=1, G=None, **o: c.huevo(hh(q, s), np.asarray(rr, float) * kk, R_ if G is None else R_ @ G, **o)); Tu = lambda c: (lambda P, rr, s=1, **o: c.tubo([hh(q, s) for q in P], np.asarray(rr, float) * kk, **o)); pin = (lambda V, N, T, tg, s_: (lambda q: (hoyo(q[0], tg, hondo_), *q[1:]))(_cuero(V, N, T, s_, luz=.56, **({'base': base} if base else {})))) if cuero_ else (lambda V, N, T, tg, s_: (lambda q: (hoyo(q[0], tg, hondo_), *q[1:]))(_pano(V, N, T, s_, luz=.58, **({'base': base} if base else {}))))
    return r.cose(nombre, lambda c: esculpe(c, H(c), Tu(c), hh, kk), meta, s0, ZO['cabeza'] + zona, h=h, pinta=pin, pliega=pliega, corta=corta, pesos=pesos, mover=mover, **{'piso': .36, 'liviana': .3, 'parte': 2, **k})
@prenda(*CASCO_, de_tela, cuello_en)
def capucha(r):
    """La capucha puesta: el pico que cae atrás, la boca con su vivo, la cara adentro en penumbra y la esclavina corta sobre los hombros."""
    p, h, R_, k, loc = cabezal(r); M, e = r.M, r.e; F = M.campo('t', 0, .06); boca = (.0640, .0900, -.014)
    def esc(c, H, Tu, hh, kk):
        H((0, .030, -.018), (.0930, .1060, .1120), k=.02); H((0, -.050, -.010), (.0890, .0960, .1000), k=.035); Tu(((0, .066, -.066), (0, .066, -.128), (0, .012, -.176), (0, -.056, -.192)), (.080, .054, .032, .015), k=.045); Tu(((0, -.095, -.006), (0, -.160, .000)), (.0860, .0900), k=.035); Tu([(.0700 * math.sin(a), -.012 + .098 * math.cos(a), .082 - .020 * abs(math.sin(a))) for a in np.linspace(0, 2 * math.pi, 21)], .0125, k=.014)
        c.cap(h((0, -.150, -.004)), p.w('spine_03', (0, 1.466, -.008)), .092 * k, .118 * e, k=.05); M.masa('tb', .036, .05, en=c); a, b, y = boca; H((0, y, .108), (a, b, .066), k=.010, op=QUITA, tag=4); H((0, y - .004, .046), (a * .96, b * .95, .070), k=.012, op=QUITA, tag=4)
    nk, R3 = p.w('neck_01', (0, 1.50, -.024)), p.c.giro_w('spine_03')
    def largo(V): q = (V - nk) @ R3; a = np.abs(np.degrees(np.arctan2(q[:, 0], q[:, 2]))); return np.interp(a, [0, 25, 60, 95, 140, 180], [.156, .164, .184, .194, .188, .178]) * e - np.linalg.norm(q * n3(1, .9, 1), axis=1)      # la esclavina: hasta dónde baja, medido desde la nuca (sirve con los hombros altos o caídos)
    def mover(V, N, tg): d, n = F(V); w = sm(-.150, -.200, loc(V)[:, 1]); return V + n * (np.maximum(.036 * e - d, 0) * w * (tg != 4))[:, None]
    def pesos(V): W = p.cabeza_pesos(V); return W
    V0, W0, c = de_tela(r, 'capucha', esc, 620, 250, PAÑO, corta=lambda V, tg: np.where(loc(V)[:, 1] < -.150, largo(V), np.maximum(largo(V), .02)), pliega=lambda c: [(h((0, .06, -.02)), p.w('spine_03', (0, 1.42, -.01)), .100, .0060, .045, .8), (h((.05, -.13, .06)), h((-.05, -.16, .07)), .06, .0060, .026, .9)], mover=mover, pesos=pesos, hondo_=.085); V, N, T, W = r.ult; cb = campo_de(c)
    r.ribete('capucha_ruedo', V, N, T, None, .026 * e, ZO['cabeza'] + RIBETE, W=W, vale=loc(V)[:, 1] < -.14, alza=.004, paso=.035, parte=2); a, b, y = boca; an = np.linspace(0, 2 * math.pi, 23)[:-1]; P = pega(np.array([h(((a + .012) * math.sin(t), y + (b + .011) * math.cos(t), .100 - .030 * abs(math.sin(t)))) for t in an]), cb, .001, 22); fleje(r, 'capucha_vivo', P, cb(P)[1], .018 * k, ZO['cabeza'] + RIBETE, cerrada=True, alza=.0015, comba=.004, M=(.62, .1, 0, 0))
@prenda(*CASCO_, de_tela)
def turbante(r):
    """El turbante: las vueltas de tela cruzadas, el broche al frente y la punta que cae detrás de la oreja."""
    p, h, R_, k, loc = cabezal(r); VU = [((0, .046, -.006), 0, .0, .102, .122, .0265), ((0, .066, -.008), 17, .4, .099, .119, .0255), ((0, .066, -.008), -17, -.4, .099, .119, .0255), ((0, .092, -.012), 9, 1.2, .084, .102, .0245), ((0, .094, -.012), -10, -1.2, .084, .101, .0240)]
    def anillo_(q): c0, gx, _, rx, rz, g = q; G_ = f.rot((0, 0, 1), math.radians(gx)); return [np.asarray(c0) + G_ @ n3(rx * math.sin(a), 0, (rz if math.cos(a) > 0 else rz * 1.02) * math.cos(a)) for a in np.linspace(0, 2 * math.pi, 25)]
    def esc(c, H, Tu, hh, kk): H((0, .062, -.012), (.0880, .0700, .1060), k=.01); [Tu(anillo_(q), q[5], k=.006) for q in VU]; H((0, .118, -.016), (.046, .026, .054), k=.02)
    def pinta_(V, N, T, tg, s_): return None
    V0, W0, c = de_tela(r, 'turbante', esc, 460, 260, PAÑO, corta=lambda V, tg: loc(V)[:, 1] - .016 + .040 * sm(.35, -1, loc(V)[:, 2] / .11), pliega=lambda c: [(h((0, .02, -.01)), h((0, .13, -.01)), .10, .0040, .018, .7)], base=.40); cb = campo_de(c)
    Q = [h(q) for q in ((-.086, .040, -.060), (-.098, -.010, -.066), (-.094, -.080, -.060), (-.080, -.160, -.050), (-.070, -.225, -.046))]; fleje(r, 'turbante_punta', curva(np.array(Q), 8), [u_(-R_[:, 0] * .8 - R_[:, 2] * .55)] * 8, np.linspace(.040, .060, 8) * k, ZO['cabeza'] + PAÑO, comba=.010, base=.44, M=(.9, 0, .06, 0)); o = pega(np.array([h((0, .062, .145))]), cb, .001, 24)[0]; fr = u_(o - h((0, .05, 0))); v, n_, t = _clavo(.0185 * k, .017 * k, 6); G_ = C.u_rot(fr, .5); mete_casco(r, 'turbante_broche', v @ G_.T + o + fr * .004, n_ @ G_.T, t, gris(np.r_[.90, np.full(6, .52)]), mate(7, .20, .5, 0, .05), ZO['cabeza'] + RIBETE, piso=.7, liviana=1.0)
@prenda(*CASCO_, de_tela)
def gorro(r):
    """La cofia de cuero: gajos cosidos, las orejeras y la correa que cierra bajo el mentón."""
    p, h, R_, k, loc = cabezal(r)
    def esc(c, H, Tu, hh, kk): H((0, .026, -.014), (.0890, .0990, .1130), k=.02); H((0, -.036, -.010), (.0890, .0700, .0900), k=.03)
    def corta(V, tg): q = loc(V); a = np.degrees(np.arctan2(np.abs(q[:, 0]), q[:, 2] + .005)); y0 = np.interp(a, [0, 34, 52, 70, 96, 122, 180], [.040, .032, .004, -.066, -.082, -.062, -.074]); return q[:, 1] - y0
    V0, W0, c = de_tela(r, 'gorro', esc, 260, 270, PAÑO, corta=corta, cuero_=True, base=.36); V, N, T, W = r.ult; cb = campo_de(c); canto(r, 'gorro_canto', .014 * k, .0065, ZO['cabeza'] + RIBETE, paso=.032, parte=2, M=(.6, .1, 0, 0), base=.56)
    for i, (t0, y1) in enumerate(((0, .040), (math.pi, -.060), (1.25, .0), (-1.25, .0))): Q = pega(np.array([h((.12 * math.sin(t0) * math.cos(u), .026 + .12 * math.sin(u), .13 * math.cos(t0) * math.cos(u))) for u in np.linspace(math.asin(np.clip((y1 - .026) / .12, -1, 1)), math.pi / 2, 8)]), cb, .0, 22); fleje(r, f'gorro_costura_{i}', Q, cb(Q)[1], .016 * k, ZO['cabeza'] + RIBETE, alza=.001, comba=.0045, M=(.6, .1, 0, 0), base=.48)
    B = curva(np.array([h((.0860, -.070, .012)), h((.0790, -.098, .040)), h((.040, -.137, .062)), h((0, -.146, .070)), h((-.040, -.137, .062)), h((-.0790, -.098, .040)), h((-.0860, -.070, .012))]), 12); fleje(r, 'gorro_correa', B, B - h((0, -.04, .01)), .016 * k, ZO['cabeza'] + OTRO, base=.46, M=(.6, 0, 0, 0))
@prenda(*CASCO_)
def mascara(r):
    """La máscara de hierro: la frente partida, los ojos hundidos, la nariz en filo y la boca cosida de ranuras. Se ata por encima del pelo."""
    p, h, R_, k, loc = cabezal(r); up, fw = R_[:, 1], R_[:, 2]; nx, ny = 17, 13; X = np.linspace(-1, 1, nx); Y = np.linspace(.060, -.132, ny); O = []
    for y in Y:
        an = float(np.interp(y, [-.132, -.105, -.06, 0, .06], [.036, .062, .080, .088, .082])); z0 = float(np.interp(y, [-.132, -.10, -.05, 0, .03, .06], [.098, .112, .119, .117, .116, .104])); fila = []
        for x in X: a = x * an; z = z0 - .074 * (abs(x) ** 2.4); z += .0220 * math.exp(-(a / .0105) ** 2) * float(sm(.020, -.012, y) * sm(-.058, -.036, y)); z -= .0130 * math.exp(-((abs(a) - .034) / .0150) ** 2 - ((y + .001) / .0125) ** 2); z += .0080 * math.exp(-((abs(a) - .034) / .024) ** 2 - ((y - .023) / .008) ** 2); z += .0060 * math.exp(-((abs(a) - .046) / .016) ** 2 - ((y + .034) / .012) ** 2); z += .0055 * math.exp(-(a / .030) ** 2 - ((y + .112) / .013) ** 2); fila.append((a, y, z))
        O.append(h(np.array(fila)))
    P = np.stack(O, 1); V = P.reshape(-1, 3); T = C.caras(nx, ny)[1]; N = C.normales_de(V, T); s_ = np.sign((N @ fw).sum()); N, T = N * s_, T if s_ > 0 else T[:, ::-1]; q = loc(V); K, M, cv, n1 = _chapa(V, N, T, np.zeros(len(V)), p.s0 + 280, base=.50); K = K * (1 - .60 * np.exp(-((np.abs(q[:, 0]) - .034) / .019) ** 2 - ((q[:, 1] + .001) / .015) ** 2))[:, None]; mete_casco(r, 'mascara', V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + METAL, liviana=.4); canto(r, 'mascara_canto', .013 * k, .0070, ZO['cabeza'] + RIBETE, de=(V, N, T, p.tabla(len(V), Head=1.0)), paso=.034, parte=2)
    v, t = [], []                                                                                      # los ojos y las ranuras de la boca
    for s in (1, -1): o = h((.0345, -.0010, .1130), s); v.append(np.array([o + (R_[:, 0] * x * s + up * y + fw * (.0015 + z)) * k for x, y, z in ((-.0175, -.0030, .004), (-.004, .0075, .003), (.0175, .0060, -.007), (.0150, -.0045, -.006), (-.002, -.0085, .003))]) + fw * .0048 * k); b = len(t) and max(max(x) for x in t) + 1 or 0; t += [[b, b + 1, b + 4], [b + 1, b + 2, b + 4], [b + 2, b + 3, b + 4]]
    for x in (-.026, -.013, 0, .013, .026): b = max(max(q_) for q_ in t) + 1; z = .1235 - 7.0 * x * x; v.append(np.array([h((x + dx * .0032, -.074 + dy, z + .0035)) for dx, dy in ((-1, -.011), (1, -.011), (1, .011), (-1, .011))])); t += [[b, b + 1, b + 2], [b, b + 2, b + 3]]
    v = np.concatenate(v); t = np.array(t, np.int32); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) @ fw; t[g < 0] = t[g < 0][:, ::-1]; oscuro(r, 'mascara_ojos', v, t, np.tile(fw, (len(v), 1)))
    Fp = r.M.campo_pelo(); a = np.radians(np.linspace(62, 298, 17)); o = h((0, .012, -.008)); D = np.array([R_ @ u_([math.sin(t_), .10 * math.cos(t_), math.cos(t_)]) for t_ in a]); q = np.maximum(alcanza(Fp, o, D, .004, .05, .22), 0); Q = o + D * q[:, None]; fleje(r, 'mascara_correa', Q, D, .020 * k, ZO['cabeza'] + OTRO, base=.44, M=(.6, 0, 0, 0))
@prenda(*CASCO_, cuerno, _clavo)
def corona(r):
    """La corona: el aro ancho con sus dos filetes, las puntas desparejas y las piedras. Va sobre el pelo."""
    p, h, R_, k, loc = cabezal(r); up = R_[:, 1]; Fp = r.M.campo_pelo(); n = 32; a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; ti = lambda t: .046 + .012 * math.cos(t); G_ = f.rot((1, 0, 0), math.radians(-6)); D = np.array([R_ @ u_([math.sin(t), 0, math.cos(t)]) for t in a]); al = n3(*[(1.0 if i % 8 == 0 else .62 if i % 4 == 0 else 0) for i in range(n)]); L = []
    def rad(dy): O_ = np.array([h((0, ti(t) + dy, -.008)) for t in a]); q = np.array([alcanza(Fp, O_[i], D[i], .004, .03, .22)[0] for i in range(n)]); return O_, q
    O_, q = rad(.0); _, q2 = rad(.026); q = np.maximum(q, q2); q = np.maximum(q, (np.roll(q, 1) + np.roll(q, -1)) / 2); ab = lambda dy, sale: O_ + up * dy * k + D * (q + sale * k)[:, None]
    L = [ab(-.004, .0), ab(.004, .0035), ab(.022, .0035), ab(.029, .0020), O_ + up * ((.031 + .044 * al) * k)[:, None] + D * (q + (.002 + .010 * al) * k)[:, None]]; V, N, T, j, i = anillos(L, adentro=h((0, .03, -.01))); K, M = acero(r, V, N, T, 290, None, base=.52, oxido=.25); K = K * n3(.80, 1.25, .92, 1.30, 1.0)[j][:, None] * np.where((j == 4), .85 + .75 * al[i], 1)[:, None]; mete_casco(r, 'corona', V, N, T, np.clip(K, 0, 1), M, ZO['cabeza'] + METAL, liviana=.45)
    V2, N2, T2 = [], [], []; O2 = []
    for m in range(0, n, 4): d = D[m]; o = O_[m] + up * .013 * k + d * (q[m] + .003 * k); v, n_, t = _clavo((.0115 if m % 8 == 0 else .0080) * k, .010 * k, 5); g = C.u_rot(d, .3); O2.append((v @ g.T + o, n_ @ g.T, t))
    v, n_, t = junta(O2); mete_casco(r, 'corona_piedras', v, n_, t, gris(np.tile(np.r_[1.0, np.full(5, .42)], len(O2))), mate(len(v), .12, .2, 0, .06), ZO['cabeza'] + RIBETE, piso=.75, liviana=.6)
@prenda(*CASCO_, de_tela, cuerno)
def calavera(r):
    """La cabeza de una bestia por casco: el cráneo encima del suyo, el hocico que asoma con los colmillos, las cuencas vacías y la piel que cuelga atrás."""
    p, h, R_, k, loc = cabezal(r); M, e = r.M, r.e
    def esc(c, H, Tu, hh, kk):
        H((0, .064, -.010), (.0960, .0760, .1240), k=.02); H((0, .076, .070), (.0720, .0460, .0600), k=.03); Tu(((0, .066, .090), (0, .050, .150), (0, .036, .205), (0, .030, .228)), (.050, .039, .032, .025), k=.022); Tu(((0, .112, .060), (0, .090, .140), (0, .064, .205)), (.014, .012, .010), k=.02); Tu(((0, .140, -.080), (0, .148, -.010), (0, .122, .060)), (.012, .014, .010), k=.018)
        for s in (1, -1): Tu(((.072, .098, .072), (.086, .084, .040), (.098, .056, .010), (.102, .034, -.030)), (.014, .016, .016, .013), s, k=.012); Tu(((.060, .108, .088), (.080, .092, .070)), (.015, .012), s, k=.012); H((.0560, .072, .096), (.0260, .0215, .0300), s, k=.006, op=QUITA, tag=4); H((.0120, .046, .232), (.0085, .0110, .0160), s, k=.003, op=QUITA, tag=4); Tu(((.030, .032, .120), (.027, .020, .205)), (.012, .010), s, k=.010)
        c.caja(hh((0, -.062, .10)), n3(.2, .074, .24) * kk, R_, k=.004, op=QUITA)
    def pin(V, N, T, tg, s_): cv = hondo(V, N, T, 4); n1, n2 = rn(V, 9, s_, 3), rn(V, 44, s_ + 1, 2); k_ = .355 * (1 + .16 * n1); k_ = k_ + (.56 - k_) * np.clip(.8 * sm(.54, .72, cv) + .2 * sm(.1, .6, n2), 0, 1); k_ = k_ - (k_ - .10) * np.clip(.9 * sm(.475, .28, cv) + .5 * sm(.35, .75, n2) * sm(.52, .46, cv), 0, .95); return hoyo(gris(k_, .07), tg, .035), mate(len(V), .72), cv, n1
    r.cose('calavera', lambda c: esc(c, lambda q, rr, s=1, **o: c.huevo(h(q, s), np.asarray(rr, float) * k, R_, **o), lambda P, rr, s=1, **o: c.tubo([h(q, s) for q in P], np.asarray(rr, float) * k, **o), h, k), 560, 300, ZO['cabeza'] + METAL, h=.0046, pinta=pin, corta=lambda V, tg: loc(V)[:, 1] - np.interp(loc(V)[:, 2], [-.12, -.02, .05, .09], [-.030, -.012, .012, -.02]), pesos='Head', piso=.36, liviana=.3, parte=2); O = []
    for s in (1, -1):
        for x, z, l_, g in ((.026, .214, .040, .0080), (.030, .186, .017, .0062), (.032, .164, .018, .0066), (.034, .142, .018, .0068), (.036, .120, .016, .0066)): P = [h((x, .026, z), s), h((x * 1.02, .026 - l_ * .6, z + .003), s), h((x * .94, .026 - l_, z - .002 + .006 * (l_ > .03)), s)]; v, n_, t, _ = C.tubo_malla(np.array(P), n3(g, g * .72, .0012) * k, 5); O.append((v, n_, t))
    v, n_, t = junta(O); y = loc(v)[:, 1]; mete_casco(r, 'calavera_dientes', v, n_, t, gris(.33 + .27 * sm(.028, .006, y), .08), mate(len(v), .45), ZO['cabeza'] + METAL, piso=.5, liviana=.3)
    P0 = [h((x, y, z)) for x, y, z in ((0, .100, -.110), (.050, .080, -.104), (-.050, .080, -.104), (.082, .040, -.070), (-.082, .040, -.070), (0, .050, -.126), (.045, .025, -.116), (-.045, .025, -.116), (.080, -.012, -.070), (-.080, -.012, -.070), (.030, -.030, -.108), (-.030, -.030, -.108), (.066, -.060, -.082), (-.066, -.060, -.082), (0, -.070, -.104))]; mechones(r, 'calavera_piel', P0, [u_(q - h((0, .04, 0))) for q in P0], ZO['cabeza'] + OTRO, 'Head', largo=.085 * k, ancho=.046 * k, dado=31, parte=2)
@prenda(*CASCO_, cuerno)
def ciervo(r):
    """La cornamenta sobre la calavera: dos varas con tres puntas cada una."""
    p, h, R_, k, loc = cabezal(r); O = []; bo, bc = c3(.170, .128, .092), c3(.700, .610, .460)
    for s, q in ((1, 1.0), (-1, .94)):
        B = [(.052, .118, -.020), (.092, .176, -.050), (.150, .238, -.056), (.188, .318, -.030), (.176, .404, .012)]; O.append(cuerno([h((x * q, y * q + .118 * (1 - q), z), s) for x, y, z in B], n3(.019, .0165, .0145, .0105, .0030) * k, 6, 40, bc, bo, 9, 10))
        for a, b, m, g in (((.086, .168, -.048), (.082, .212, .072), (.092, .180, .020), .0120), ((.142, .228, -.056), (.226, .262, .024), (.196, .232, -.030), .0112), ((.182, .300, -.038), (.252, .374, -.020), (.226, .322, -.042), .0098)): O.append(cuerno([h((x * q, y * q + .118 * (1 - q), z), s) for x, y, z in (a, m, b)], n3(g, g * .8, .0026) * k, 5, 41, bc, bo, 6, 6))
    V, N, T = junta([q[:3] for q in O]); mete_casco(r, 'cornamenta', V, N, T, np.concatenate([q[3] for q in O]), mate(len(V), .62), 0, piso=.5, liviana=.4)

def mechones(r, nombre, P, D, zona, W, largo=.07, ancho=.04, cae_=.55, dado=1, base=.46, filas_=3, des=.35, meta=9999, **k):
    """Pelo grueso de verdad: cada mechón es una hoja de tres filas que nace en la prenda, se levanta y cae en punta. En el contorno se leen de a uno."""
    g = np.random.default_rng(dado); O = []; ab = n3(0, -1, 0)
    for o, d in zip(np.asarray(P, float), u_(np.asarray(D, float))):
        l_ = largo * g.uniform(.75, 1.25); an = ancho * g.uniform(.8, 1.15); lado = u_(np.cross(ab, d) + g.normal(0, des, 3)); t = u_(d * (1 - cae_) + ab * cae_ + g.normal(0, des * .5, 3)); v = [o - lado * an / 2 - d * .008, o + lado * an / 2 - d * .008, o + d * (.012 + an * .22)]; m = o + t * l_ * .50 + d * .014; v += [m - lado * an * .36, m + lado * an * .36, m + d * (.006 + an * .16)]; v += [o + t * l_ + ab * l_ * .22 * cae_]; v = np.array(v); f_ = np.array([[0, 2, 3], [2, 5, 3], [2, 1, 5], [1, 4, 5], [3, 5, 6], [5, 4, 6]], np.int32); n_ = C.normales_de(v, f_); s_ = np.sign((n_ @ d).sum()); q = g.uniform(.80, 1.22); O.append((v, u_(n_ * s_ + d * .35), f_ if s_ > 0 else f_[:, ::-1], n3(.36, .36, .74, .62, .62, 1.10, 1.36) * q))
    V, N, T = junta([q[:3] for q in O]); K = gris(base * np.concatenate([q[3] for q in O]), .06); W = W(V) if callable(W) else W; return r.mete(nombre, V, N, T, K, mate(len(V), .92, 0, .08), W, meta, zona, **{'piso': .50, 'liviana': .34, 'borde': 5.0, **k})

# ================================================================ PECHO: el cuero
def costura(r, nombre, L, campo, ancho, zona, V0, W0, n=8, base=.60, **k): return nervio(r, nombre, L, campo, ancho, .0085, zona, V0, W0, n, base=base, lados=.42, cresta=1.22, M=(.72, .04, 0, 0), punta=.04, **k)
def angulo(r, V, b='spine_02'): q = (V - r.p.w(b, (0, 1.2, -.012))) @ r.p.c.giro_w(b); return np.degrees(np.arctan2(q[:, 0], q[:, 2]))
@prenda(cinta, mangas, escote, cuello_en, laminas_hombro, costura, angulo, relleno, nervio, canto, cascara, corta_tela)
def cuero(r):
    """El jubón de cuero: ceñido, de paneles (los de los costados más oscuros) con costuras gruesas, el coselete de la cintura, dos láminas en los hombros con el canto claro, las tres correas con su hebilla y el faldón en tiras. Las mangas son de lana."""
    p, M, e = r.p, r.M, r.e; w = p.w; Z = ZO['torso']; mangas(r, 'jubon_mangas', .011, 330, 31, Z + OTRO, vuelta=.0050, holgura=(.0, .004, .006, .002), arruga=.0050); S = lambda x, y, z: w('spine_03' if y > 1.24 else 'spine_02' if y > 1.11 else 'spine_01', (x, y, z)); polar = lambda y, a, d=.34: S(math.sin(math.radians(a)) * d, y, -.012 + math.cos(math.radians(a)) * d); Pc = lambda b: (lambda V, N, T, tg, s0: (lambda q: (hoyo(q[0], tg), *q[1:]))(_cuero(V, N, T, s0, base=b, asp=.74)))
    def cuerpo(c):
        M.masa('t', .017, .055, 0, en=c); relleno(r, c, .017)
        for l in (1, -1): c.huevo(c.m('upperarm', (0, .0, 0), l), n3(1, 1.1, 1) * (M.r('upperarm', .10, l) + .013), c.giro_m('upperarm', l), k=.03)
        c.caja(S(.012, 1.36, M.lado(1.36, 0) + .012), n3(.036, .120, .016) * e, c.giro_w('spine_03'), .006, k=.010, tag=3); c.cap(S(.012, 1.25, M.lado(1.25, 0) + .010), S(.012, 1.06, M.lado(1.06, 0) + .008), .036 * e, .034 * e, k=.010, tag=3, chata=(c.giro_w('spine_02')[:, 2], 1.7)); escote(c, p, 1.500, .062)
    def etiqueta(V, tg): a = np.abs(angulo(r, V)); return np.where((tg == 0) & (a > 42) & (a < 138) & (V[:, 1] < S(0, 1.43, 0)[1]), 8, tg)
    V0, W0, c = r.cose('jubon', cuerpo, 520, 30, Z + PAÑO, pinta=lambda V, N, T, tg, s0: (lambda q: (np.where((tg == 3)[:, None], q[0] * 1.12, q[0]), *q[1:]))(Pc(.40)(V, N, T, tg, s0)), pliega=lambda c: [(w('pelvis', (0, .98, 0)), w('spine_03', (0, 1.22, 0)), .19, .0045, .040, .8)], corta=lambda V, tg: V[:, 1] - r.yc + .030 * e, mover=lambda V, N, tg: r.cinturon(V, N), pesos='torso', etiqueta=etiqueta, zonas={8: (Z + OTRO, 260)}); cb = campo_de(c)
    costura(r, 'jubon_costuras', [[polar(y, a * l) for y in (1.425, 1.34, 1.24, 1.14, 1.05)] for l in (1, -1) for a in (42, 138)] + [[polar(1.425 - .02 * abs(a) / 42, a) for a in np.linspace(30 * l, 74 * l, 4)] for l in (1, -1)], cb, .027 * e, Z + RIBETE, V0, W0, 8)
    # el cuello parado, con el canto claro
    n = 20; a = np.linspace(math.radians(16), math.radians(344), n); ce = lambda y, rr, cae_: np.array([w('neck_01', (math.sin(t) * rr, y - cae_ * math.cos(t), -.020 + math.cos(t) * rr)) for t in a]); L = [ce(1.472, .0900, .030), ce(1.502, .0830, .026), ce(1.536, .0870, .022)]; V, N, T, j, i = anillos(L, False, w('neck_01', (0, 1.50, -.02))); K = gris(n3(.26, .40, .56)[j] * (1 + .15 * rn(V, 24, p.s0 + 33, 2))); Wc = p.torso_pesos(V, M.masa('t')); r.mete('jubon_cuello', V, N, T, K, mate(len(V), .74), Wc, 9999, Z + PAÑO, piso=.5, liviana=.4); canto(r, 'jubon_cuello_canto', .015 * e, .0070, Z + RIBETE, de=(V, N, T, Wc), vale=(j > 1) | ((i == 0) | (i == n - 1)), paso=.04, M=(.7, .04, 0, 0), base=.60)
    # el coselete: una faja ancha de cuero que aprieta la cintura, con el borde en punta adelante
    def corta(V, tg): return np.minimum(V[:, 1] - r.yc + .034 * e, S(0, 1.158, 0)[1] + .028 * e * np.clip(1 - np.abs(angulo(r, V)) / 40, 0, 1) - V[:, 1])
    V1, W1, c1 = cascara(r, 'coselete', 't', .0240, .055, corta, 240, 34, Z + OTRO, lambda V: p.altura_pesos(V), mas=lambda c: relleno(r, c, .0245), mover=lambda V, N, tg: r.cinturon(V, N, g=CINTO_G - .0005), pinta=Pc(.46)); canto(r, 'coselete_canto', .018 * e, .0085, Z + RIBETE, vale=r.ult[0][:, 1] > r.yc + .02 * e, paso=.05, M=(.7, .04, 0, 0), base=.62); c1b = campo_de(c1); costura(r, 'coselete_varas', [[polar(y, a) for y in (1.140, 1.10, 1.058)] for a in (-28, 28, -62, 62, -100, 100, -140, 140, 180)], c1b, .021 * e, Z + PAÑO, V1, W1, 4, base=.50)
    laminas_hombro(r, 'jubon_hombro', .031, .025, Z + PAÑO, Z + RIBETE, 36, Pc(.44), .8, (170, 100), (.150, .330), M=(.7, .04, 0, 0), base=.62, ancho=.018 * e, alto=.0085)
    O = []
    for y, cc in ((1.385, cb), (1.300, cb), (1.215, cb)):                                              # las correas que cierran: cada una con su hebilla
        q = pega(np.array([S(x, y + .010 * x / .07, .30) for x in np.linspace(-.074, .090, 7)]), cc, .007, 30); N_ = cc(q)[1]; v, n_, t = C.correa(q, N_, [0, 1.0, 0], .030 * e, .007, False); O.append((v, t, c3(.150, .105, .074), (.72, 0, 0, 0), 40)); o = q[2] + N_[2] * .009; x_ = u_(q[3] - q[1]); y_ = u_(np.cross(N_[2], x_)); O += hebilla(o, x_, y_, N_[2], .046 * e, .052 * e, .0078, c3(.62, .62, .64))
    V, N, T, K, Mm = C.junta_piezas(O); r.mete('correas', V, N, T, K, Mm, R.cose_de(p, V0, W0)(V), 9999, 0, piso=.55, liviana=.5)
    # ---- el faldón: once tiras de cuero hasta medio muslo, cada una con su canto claro
    q = r.falda('cuero', p.w('pelvis', (0, .660, 0))[1], .085, 6, .008, g=.030, off=.014, dado=5, nu=88, nv=22); t = R.Tela(q, 3, .0022, p.s0 + 60); L = t.s.max(); a = t.s / L * 11; d = np.abs(a - np.round(a)) * L / 11; K, Mm, cv, n1 = _cuero(t.V, t.N, t.T, p.s0 + 61, t.cv, base=.40, asp=.74); K = K * (.90 + .20 * np.mod(np.floor(a) * 3, 2))[:, None]; K = mez(K, gris(np.full(len(K), .74)), .85 * sm(.0190, .0110, np.minimum(d - .004, t.h - .004))); K = mez(K, gris(np.full(len(K), .12)), .55 * sm(.0190, .026, np.minimum(d - .004, t.h - .004)) * sm(.036, .028, np.minimum(d - .004, t.h - .004))); K = mez(K, gris(np.full(len(K), .12)), .7 * sm(.05, .0, t.baja)); g = np.where(t.baja > .045 * e, np.minimum(d - .0060, t.h - .012 * np.abs(np.sin(np.round(a - .5) * 2.4)) - .001), .01); V, N, T, K, Mm, uv = corta_tela(t, g, K, Mm); r.cuelga('faldon', V, N, T, K, Mm, 640, Z + PAÑO, uv=uv)

# ================================================================ encima del pecho: tachas, tabardo, hueso, púas, pieles y la capa
def en_talle(r, y, a, d=.34): h = 'spine_03' if y > 1.24 else 'spine_02' if y > 1.11 else 'spine_01'; t = math.radians(a); return r.p.w(h, (math.sin(t) * d, y, -.012 + math.cos(t) * d))
def campo_pecho(r, g=.017, funde=.055):
    """La superficie del jubón de cuero, para lo que se clava o se ata encima."""
    k = ('jubon', g)
    if k not in r.M._c: c = r.M.masa('t', g, funde); relleno(r, c, g); r.M._c[k] = campo_de(c)
    return r.M._c[k]
@prenda(remaches, _clavo, sobre, en_talle, campo_pecho, relleno)
def tachas(r):
    """Las tachas de hierro: en hileras por los paneles del jubón, en el borde de las hombreras de cuero y en la punta de cada tira del faldón."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso'] + METAL; Fj = campo_pecho(r); L = [en_talle(r, y, a) for y in (1.42, 1.345, 1.27, 1.195, 1.12) for a in (-26, 26, -58 - 6 * (y < 1.3), 58 + 6 * (y < 1.3))] + [en_talle(r, y, a) for y in (1.41, 1.32, 1.23, 1.14) for a in (150, 180, 210)]; P = sobre(L, Fj); remaches(r, 'tachas_pecho', P, Fj, Z, P, p.torso_pesos(P, M.masa('tb', .012)), .0118 * e, .011 * e, base=.80)
    for l, s in (('l', 1), ('r', -1)): F = M.campo('tb', .040, .05); m = lambda t, a: p.c.m('upperarm', (0, t, 0), s) + (p.c.giro_m('upperarm', s)[:, 0] * math.cos(a) + p.c.giro_m('upperarm', s)[:, 2] * math.sin(a)) * .2; Q = sobre([m(t, a) for t, A in ((.085, (-1.2, -.6, 0, .6, 1.2)), (-.12, (-.8, 0, .8))) for a in A], F); remaches(r, f'tachas_hombro_{l}', Q, F, Z, Q, p.tabla(len(Q), **{f'clavicle_{l}': .5, f'upperarm_{l}': .5}), .0118 * e, .011 * e, base=.80)
    q = p.panos['falda']; al = np.linalg.norm(np.diff(q.X0.reshape(*q.nr, 3)[0], axis=0), axis=1).sum(); O, U = [], []
    for i in range(11):
        for b in (.10, .235): u, v = (i + .5) / 11, b * e / al; X = q.en(np.array([u]), np.array([v]), q.X0)[0]; ce = q.X0.mean(0); d = u_((X - ce) * n3(1, .15, 1)); c_, n_, t = _clavo(.0125 * e, .011 * e); G_ = C.u_rot(d, i); O.append((c_ @ G_.T + X + d * .004, n_ @ G_.T, t)); U.append(np.tile([u, v], (len(c_), 1)))
    V, N, T = junta(O); r.cuelga('tachas_faldon', V, N, T, gris(np.tile(np.r_[1.25, np.full(5, .62)], len(O)) * .80), mate(len(V), .32, .85, 0), 9999, Z, uv=np.concatenate(U), piso=.6, liviana=.0)
def cruz(x, y, r_):
    """El emblema: la cruz de brazos que se abren con el rombo del medio. Positivo adentro."""
    x, y = np.asarray(x, float) / r_, np.asarray(y, float) / r_; br = lambda a, b: np.minimum(.150 + .30 * np.clip(np.abs(b), 0, 1) ** 2.2 - np.abs(a), np.where(b > 0, 1.0, 1.32) - np.abs(b)); return np.maximum(np.maximum(br(x, y), np.minimum(.150 + .30 * np.clip(np.abs(y * 0 + x), 0, 1) ** 2.2 - np.abs(y), .84 - np.abs(x))), .40 - np.abs(x) - np.abs(y)) * r_
@prenda(cascara, canto, corta_tela, en_vuelta, de_vuelta, relleno, cruz)
def tabardo(r):
    """El tabardo sobre la cota o la coraza: un paño adelante y otro atrás, ceñidos por el cinto, con el galón y la cruz cosida en el pecho."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso']; w = p.w; R3 = p.c.giro_w('spine_03'); an = lambda V: np.interp(V[:, 1], [r.yc - .05 * e, r.yc + .12 * e, w('spine_03', (0, 1.36, 0))[1], w('spine_03', (0, 1.47, 0))[1]], [.150, .142, .138, .128]) * e
    def corta(V, tg): return np.minimum.reduce([V[:, 1] - r.yc + .034 * e, an(V) - np.abs((V - w('spine_03', (0, 1.3, 0))) @ R3[:, 0]), fuera_de(V, w('neck_01', (0, 1.545, .008)), n3(.100, .112, .116) * e, R3)])
    def mas(c): relleno(r, c, .054, .05)
    V0, W0, c = cascara(r, 'tabardo_pecho', 't', .047, .10, corta, 330, 310, Z + OTRO, lambda V: p.altura_pesos(V), mas=mas, mover=lambda V, N, tg: r.cinturon(V, N, g=CINTO_G + .0030)); V, N, T, W = r.ult; K, Mm, cv, n1 = _pano(V, N, T, p.s0 + 311, base=.44); m = r.L[-1]; m.C, m.M = np.clip(K, 0, 1), Mm; cb = campo_de(c); r.ribete('tabardo_vivo', V, N, T, None, .024 * e, Z + RIBETE, W=W, vale=V[:, 1] > r.yc - .02 * e, alza=.0036, paso=.05)
    # la cruz, recortada de la misma superficie y levantada un pelo
    q = (V - w('spine_03', (0, 1.325, 0))) @ R3; g = np.where(q[:, 2] > 0, cruz(q[:, 0], q[:, 1], .100 * e), -1.0); v, t, n_, w_ = C.recorta(V, T, g, N, W); n_ = u_(n_); r.mete('tabardo_cruz', v + n_ * .0042, n_, t, gris(.60 * (1 + .20 * rn(v, 30, p.s0 + 312, 2))), mate(len(v), .7, .08, 0), w_, 170, Z + RIBETE, piso=.55, liviana=.4)
    # las dos caídas, hasta debajo de la rodilla
    q = r.falda('tabardo', w('pelvis', (0, .470, 0))[1], .135, 5, .008, g=.068, off=.018, dado=11, nu=104, nv=34, liso=.4, cadera=.034, sobre=.006); X = q.X.reshape(*q.n0, 3); d = u_((X - X.mean((0, 1))) * n3(1, 0, 1)); q.X = (X + d * (.026 * e * sm(.05, -.65, d[..., 2]) * sm(.02, .28, np.linspace(0, 1, q.n0[1])))[..., None]).reshape(-1, 3)      # (atrás, por fuera de las láminas de la cadera)
    t = R.Tela(q, 3, .0036, p.s0 + 313); K, Mm, cv, n1 = _pano(t.V, t.N, t.T, p.s0 + 314, t.cv, base=.44, pl=pliegue(t.V, t.N, t.T, tope=.0065)); L_ = np.linalg.norm(np.diff(t.V.reshape(*t.n, 3)[:, 3], axis=0), axis=1).sum(); du = np.minimum(np.minimum(t.u, 1 - t.u), np.abs(t.u - .5)); K = K * (1 - .20 * sm(.06, .0, t.baja))[:, None]; K = barro(K, t.V, n1, .42, .7, e); V, N, T, K, Mm, uv = corta_tela(t, np.minimum(.158 - du - .004 * np.sin(t.baja * 30), t.h - .004 - .020 * np.abs(ondas(t.s, 9, 314))), K, Mm); r.cuelga('tabardo_caidas', V, N, T, K, Mm, 420, Z + OTRO, uv=uv); r.ribete('tabardo_ruedo', V, N, T, uv, .028 * e, Z + RIBETE, vale=uv[:, 1] > .05, alza=.0045, paso=.045)
@prenda(cascara, sobre, en_talle, campo_pecho, relleno, cinta)
def hueso(r):
    """La armadura de huesos sobre el cuero: el esternón y cinco costillas por lado, las clavículas, un cráneo chico en cada hombro y las tiras de cuero que lo atan."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso'] + METAL; Fj = campo_pecho(r); O = []; Wt = lambda V: p.torso_pesos(V, M.masa('tb', .012)); pin = lambda V, N, T, s_, x=None: gris(.45 * (1 + .18 * rn(V, 16, s_, 3)) * (1 if x is None else x), .07)
    for l in (1, -1):
        for i, (y0, y1, a1, a2) in enumerate(((1.412, 1.385, 72, 128), (1.352, 1.310, 80, 140), (1.292, 1.238, 84, 146), (1.232, 1.168, 84, 144), (1.176, 1.108, 70, 104))):
            A = np.linspace(9, a2, 9); P = sobre([en_talle(r, y0 + (y1 - y0) * sm(0, 1, t) - .018 * math.sin(math.pi * t) + .030 * t * t, a * l) for a, t in zip(A, np.linspace(0, 1, 9))], Fj, .009 * e); rr = np.interp(np.linspace(0, 1, 9), [0, .15, .6, 1], [.0125, .0150, .0130, .0050]) * e; v, n_, t, _ = C.tubo_malla(P, rr, 5); O.append((v, n_, t, pin(v, n_, t, i, .72 + .55 * sm(-.3, .9, (n_ * Fj(v)[1]).sum(1)))))
        P = sobre([p.w('spine_03', (.018 * l, 1.448, .20)), p.w('clavicle', (.070, 1.468, .16), l), p.w('clavicle', (.130, 1.480, .06), l)], M.campo('t', .017, .055), .010 * e); v, n_, t, _ = C.tubo_malla(curva(P, 7), n3(.0165, .0120, .0105, .0105, .0110, .0135, .0165) * e, 5); O.append((v, n_, t, pin(v, n_, t, 9)))
    P = sobre([en_talle(r, y, 0) for y in (1.440, 1.40, 1.33, 1.25, 1.175, 1.140)], Fj, .008 * e); v, n_, t, _ = C.tubo_malla(P, n3(.024, .021, .019, .020, .017, .008) * e, 6); O.append((v, n_, t, pin(v, n_, t, 10, 1.05))); V, N, T = junta([q[:3] for q in O]); r.mete('costillar', V, N, T, np.concatenate([q[3] for q in O]), mate(len(V), .66), Wt(V), 9999, Z, piso=.40, liviana=.30)
    for l, s in (('l', 1), ('r', -1)):                                                                 # el cráneo del hombro: mira hacia adelante y afuera
        R_ = p.c.giro_m('upperarm', s); up = p.c.giro_w('clavicle', s)[:, 1]; ra = M.r('upperarm', .08, s); fz = u_(R_[:, 0] * .80 + p.c.giro_w('spine_03')[:, 2] * .62 + up * .10); G_ = np.stack([u_(np.cross(up, fz)), u_(np.cross(fz, u_(np.cross(up, fz)))), fz], 1); o = p.c.m('upperarm', (0, .0, 0), s) + fz * (ra + .012) + up * .030 * e; q = lambda x, y, z: o + G_ @ n3(x, y, z) * e
        def craneo(c): H = lambda P_, rr, **k: c.huevo(q(*P_), n3(*rr) * e, G_, **k); H((0, .020, -.012), (.062, .058, .066), k=.01); H((0, -.020, .022), (.044, .034, .036), k=.02); H((0, -.046, .020), (.032, .020, .030), k=.014); [H((.0225 * a, .000, .050), (.0165, .0150, .0200), k=.004, op=QUITA, tag=4) for a in (1, -1)]; H((0, -.024, .058), (.0075, .0105, .0140), k=.003, op=QUITA, tag=4); [H((.0095 * a, -.056, .050), (.0022, .0130, .0120), k=.001, op=QUITA, tag=4) for a in (-1.5, -.5, .5, 1.5)]
        F0 = M.campo('tb', .020, .04); r.cose(f'craneo_{l}', craneo, 230, 330 + s, Z, h=.0036, pinta=lambda V, N, T, tg, s_: (lambda cv: (hoyo(gris(.43 * (1 + .15 * rn(V, 20, s_, 3)) * (1 - .55 * sm(.47, .30, cv) + .30 * sm(.55, .74, cv)), .07), tg, .035), mate(len(V), .66), cv, cv))(hondo(V, N, T, 4)), corta=lambda V, tg: F0(V)[0], pesos=lambda V, l=l: p.tabla(len(V), **{f'clavicle_{l}': .45, f'upperarm_{l}': .55}), piso=.40, liviana=.36)
    L = []
    for l in (1, -1):
        for y0, a0, y1, a1 in ((1.455, 30, 1.20, 104), (1.40, 24, 1.10, 60), (1.33, 100, 1.09, 40)): P = sobre([en_talle(r, y0 + (y1 - y0) * t, (a0 + (a1 - a0) * t) * l) for t in np.linspace(0, 1, 7)], Fj); g_, t = C.banda(P, Fj, .014 * e, .002, 2, 7, 0); v = g_.reshape(-1, 3); L.append((v, C.normales_de(v, t), t))
    V, N, T = junta(L); D = Fj(V)[1]; k = (N * D).sum(1) < 0; N[k] *= -1; r.mete('ataduras', V, N, T, c3(.150, .098, .066) * (1 + .3 * rn(V, 40, 5, 2))[:, None], mate(len(V), .7), Wt(V), 9999, 0, piso=.5, liviana=.4)
@prenda(sobre)
def puas(r):
    """Las púas: van clavadas en las hombreras, las más largas arriba."""
    p, M, e = r.p, r.M, r.e; Z = ZO['torso'] + METAL
    for l, s in (('l', 1), ('r', -1)):
        F = M.campo('tb', .046, .06); R_ = p.c.giro_m('upperarm', s); up = p.c.giro_w('clavicle', s)[:, 1]; O = []
        for t, a, la, g in ((-.36, .20, .090, .0165), (-.14, .10, .125, .0195), (.09, .05, .100, .0170), (-.16, .85, .078, .0150), (.10, .85, .062, .0135), (-.02, -.42, .070, .0140)):
            o = p.c.m('upperarm', (0, t, 0), s); d0 = R_[:, 0] * math.cos(a) + R_[:, 2] * math.sin(a); x = sobre([o + d0 * .15], F)[0]; d = u_(F(x[None])[1][0] * .75 + up * .40 + d0 * .25); P = np.array([x - d * .008 * e, x + d * la * .5 * e, x + (d + up * .10) * la * e]); v, n_, tt, _ = C.tubo_malla(P, n3(g, g * .62, .0010) * e, 5); y = (v - x) @ d / (la * e); O.append((v, n_, tt, gris(.34 + .50 * sm(.0, .9, y) + .10 * rn(v, 30, 4, 2), .02)))
        V, N, T = junta([q[:3] for q in O]); r.mete(f'puas_{l}', V, N, T, np.concatenate([q[3] for q in O]), mate(len(V), .30, .85, 0), p.tabla(len(V), **{f'clavicle_{l}': .5, f'upperarm_{l}': .5}), 9999, Z, piso=.5, liviana=.5)
@prenda(cascara, sobre, mechones)
def pieles(r):
    """El cuello y los hombros de pelo grueso: el manto corto y, encima, los mechones que se leen de a uno en el contorno."""
    p, M, e = r.p, r.M, r.e; Z = ZO['capa'] + OTRO; w = p.w; R3 = p.c.giro_w('spine_03'); nk = w('neck_01', (0, 1.50, -.024)); g = .050; F = M.campo('tb', g, .07); W = lambda V: p.carne_pesos(V, M.masa('tb', .02), ['spine_03', 'neck_01', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r'])
    def largo(V): q = (V - nk) @ R3; a = np.abs(np.degrees(np.arctan2(q[:, 0], q[:, 2]))); return np.interp(a, [0, 16, 45, 90, 135, 180], [.140, .158, .212, .268, .228, .196]) * e - np.linalg.norm(q * n3(1, .9, 1), axis=1), np.linalg.norm(q * n3(1, 0, 1), axis=1) - .083 * e, q
    def corta(V, tg): a, b, q = largo(V); return np.minimum(a, b)
    V0, W0, c = cascara(r, 'pieles_manto', 'tb', g, .07, corta, 260, 340, Z, W); m = r.L[-1]; n1, n2 = rn(m.V, 12, p.s0 + 341, 3), rn(m.V * n3(60, 14, 60), 1, p.s0 + 342, 2); m.C = gris(.34 * (1 + .30 * n1 + .30 * n2), .06); m.M = mate(len(m.V), .94, 0, .06); P, D, L = [], [], []; rg = np.random.default_rng(9)
    for fila, (f_, n) in enumerate(((.10, 15), (.42, 19), (.72, 23), (.96, 27))):                                # por vueltas, del cuello hacia afuera
        for i in range(n):
            a = 2 * math.pi * (i + .5 * (fila % 2) + rg.uniform(-.2, .2)) / n; d = R3 @ n3(math.sin(a), 0, math.cos(a)); lar = np.interp(abs(math.degrees(math.atan2(math.sin(a), math.cos(a)))), [0, 16, 45, 90, 135, 180], [.140, .158, .212, .268, .228, .196]) * e; q = .083 * e + (lar - .083 * e) * f_; x = nk + d * q + R3[:, 1] * (.10 * e - q * .55); P.append(x); D.append(R3[:, 1] * (1 - f_ * .7) + d * (.35 + f_)); L.append(fila)
    P = sobre(P, F, -.004); D = u_(F(P)[1] + np.array(D) * .5); L = np.array(L)
    for k, (la, an, ca) in enumerate(((.062, .050, .35), (.070, .052, .55), (.078, .054, .65), (.098, .054, .78))): q = L == k; mechones(r, f'pieles_{k}', P[q], D[q], Z, W, la * e, an * e, ca, 40 + k, base=(.40, .46, .50, .56)[k])
ROTA, CUELLO = {}, {}                                                                                  # lo que un héroe le cambia a la capa que se ponga, por su nombre: cómo termina el ruedo y cómo se junta en el cuello (el templario, en heroe_templario_tela.py). Si cambia una de estas, borrar `ropero_cache/<héroe>_capa.pkl`
@prenda(corta_tela, _uv_capa)
def capa(r):
    """La capa: nace en un cuello enrollado, se cierra adelante con dos broches y su cadena, y cae por la espalda hasta la pantorrilla con su forro."""
    p, M, e = r.p, r.M, r.e; Z = ZO['capa']; pa = p.panos['capa']; q = Caida('capa', pa.X.copy(), pa.n0, False); t = R.Tela(q, 3, .0050, p.s0 + 350, hacia=(p.Tp[p.post.i['spine_02']] + p.Tp[p.post.i['pelvis']]) / 2 * n3(1, 0, 1)); K, Mm, cv, n1 = _pano(t.V, t.N, t.T, p.s0 + 351, t.cv, base=.42, veta=(18, 5), gasto=.7, pl=pliegue(t.V, t.N, t.T, tope=.0085)); K = K * (1 - .18 * sm(.10, .0, t.baja))[:, None]; K = barro(K, t.V, n1, .52, .85, e); la = np.minimum(t.s, t.s.max() - t.s); g = np.minimum(la - .002, t.h - .004 - R.filo(t.s, 352, .10, .030)); V_ = t.V; g, K, V_ = ROTA[p.id](p, t, la, K) if p.id in ROTA else (g, K, V_); M4 = np.broadcast_to(np.asarray(Mm, float), (len(t.V), 4)); V, T, N, K, m4, uv = C.recorta(V_, t.T, g, t.N, K, M4, np.stack([t.u, t.v], 1)); N = u_(N)
    r.cuelga('capa_pano', V, N, T, K, m4, 520, Z + PAÑO, 'capa', uv, piso=.34, liviana=.36); r.forro('capa_pano', 'capa_forro', .0080, lambda V, h: np.clip(gris(.30 * (1 + .25 * rn(V, 9, p.s0 + 353, 3))) * (1 - .35 * sm(.2, .0, h))[:, None], 0, 1), (.88, 0, .06, 0), Z + RIBETE)
    # el cuello enrollado y el cierre
    F = M.campo('t', .044, .06); nk = lambda a, rr, y: p.w('neck_01', (math.sin(a) * rr, y - .030 * math.cos(a), -.018 + math.cos(a) * rr)); A = np.radians(np.linspace(52, 308, 15)); P = np.array([nk(a, .118 + .014 * (1 - abs(math.cos(a))), 1.508) for a in A]); F2 = M.campo('t', .064, .06); P = curva(np.array([x if F2(x[None])[0][0] > 0 else sobre([x], F2)[0] for x in P]), 15); c = p.masa(); su = CUELLO.get(p.id); P = su(r, c, F2) if su else P; su or (c.tubo(P, np.interp(np.linspace(0, 1, 15), [0, .12, .5, .88, 1], [.012, .022, .027, .022, .012]) * e, k=.02), c.tubo(P + n3(0, .020, 0) * e, np.interp(np.linspace(0, 1, 15), [0, .5, 1], [.008, .019, .008]) * e, k=.012)); v, n_, tt, _ = c.malla(.0050); v, n_ = C.pliega(v, n_, tt, [(P[3], P[11], .07, .0050, .030, 1.0)], 1.0, p.s0 + 354); K, m_, _, _ = _pano(v, n_, tt, p.s0 + 355, base=.44); Wc = p.torso_pesos(v, M.masa('t')); r.mete('capa_cuello', v, n_, tt, K, m_, Wc, 200, Z + PAÑO, piso=.42, liviana=.35); B = []
    for i in (0, -1): o = P[i]; d = u_(p.c.giro_w('spine_03') @ n3(math.sin(A[i]) * .5, .25, 1)); v, n_, tt = _clavo(.0250 * e, .014 * e, 7); G_ = C.u_rot(d, .4); B.append((v @ G_.T + o + d * .010, n_ @ G_.T, tt, gris(np.r_[.92, np.full(7, .48)])))
    a, b = P[0], P[-1]; m = (a + b) / 2 + p.c.giro_w('spine_03') @ n3(0, -.030, .050) * e; Q = curva(np.array([a, (a + m) / 2 + [0, -.012, .022], m, (b + m) / 2 + [0, -.012, .022], b]), 9); Q = np.array([x if F(x[None])[0][0] > .004 else sobre([x], F, .006)[0] for x in Q]); v, n_, tt, _ = C.tubo_malla(Q, np.tile([.0080, .0052], 5)[:9] * e, 5); B.append((v, n_, tt, gris(np.full(len(v), .62)))); V, N, T = junta([x[:3] for x in B]); r.mete('capa_cierre', V, N, T, np.concatenate([x[3] for x in B]), mate(len(V), .30, .85, 0), p.tabla(len(V), spine_03=1.0), 9999, Z + RIBETE, piso=.6, liviana=.4)

# ================================================================ MANOS y CINTURA: lo que faltaba
@prenda(palma_, vuelta, aro, une_piezas)
def manos_vendas(r):
    """Las vendas: vueltas cruzadas en la palma y el antebrazo, con una punta suelta. Los dedos quedan desnudos."""
    p, M, e = r.p, r.M, r.e; Z = ZO['manos'] + PAÑO
    for l, s in (('l', 1), ('r', -1)):
        def mano(c):
            i = c.esq.i[f'hand_{l}']; T, R_ = c.T[i], qmat(c.Q[i]) * n3(s, 1, 1); q = p.km * c.e; P = lambda v: T + R_ @ (n3(*v) * q); g = .0036; c.huevo(P((0, .006, 0)), n3(.0165, .026, .0235) * q + g, R_, k=.014); c.huevo(P((.003, .050, .004)), n3(.0125, .040, .0350) * q + g, R_, k=.016); [c.tubo([P((.002 + math.cos(a) * .0165, y + .010 * math.sin(a) * gi, .003 + math.sin(a) * .0355)) for a in np.linspace(0, 2 * math.pi, 15)], .0056 * q + .002, k=.004) for y, gi in ((.022, 1), (.044, -1), (.066, .6))]
        r.cose(f'venda_mano_{l}', mano, 170, 360 + s, Z, h=.0034, pinta=lambda V, N, T, tg, s0: _pano(V, N, T, s0, base=.50, luz=.78, honda=.14, asp=.92), pesos=lambda V: p.tabla(len(V), **{f'hand_{l}': 1.0}), parte=3 if l == 'l' else 5, piso=.44, liviana=.36)
        F = M.campo('b', 0, .015); n = 12; ts = np.linspace(1.03, .46, 19); L = []; k = []
        for i, t in enumerate(ts): x = (i % 3) / 2.0; g = .0185 + .0055 * (1 - x) if 0 < i < 18 else .0025; P, D, eje = vuelta(r, 'lowerarm', t, s, F, n); a = np.linspace(0, 2 * math.pi, n + 1)[:-1]; L.append(P + D * (g * float(sm(1.05, .95, t)) + .004) + eje * (.012 * np.sin(a + (i // 3) * 2.1))[:, None] * e); k.append(.80 - .46 * x)
        V, N, T, j, i = anillos(L, adentro=p.c.m('lowerarm', (0, .75, 0), s)); K = gris(np.array(k)[j] * .80 * (1 + .18 * rn(V, 24, p.s0 + 365, 3)), .06); mu = sm(.25, .6, rn(V, 13, p.s0 + 366, 3)); K = mez(K, SANGRE * 1.15, .85 * sm(.55, .75, mu) * (s > 0)); r.mete(f'venda_brazo_{l}', V, N, T, K, mate(len(V), .92, 0, .06), p.tabla(len(V), **{f'lowerarm_{l}': 1.0}), 9999, Z, piso=.42, liviana=.35, parte=3 if l == 'l' else 5)
        P0 = p.c.m('lowerarm', (.0, .52, -M.r('lowerarm', .52, s) - .022), s); d = u_(-p.c.giro_m('lowerarm', s)[:, 2] * .5 + n3(0, -1, 0)); la = p.c.giro_m('lowerarm', s)[:, 0]; q = np.array([P0 + d * x * e + la * .010 * math.sin(x * 40) for x in np.linspace(-.012, .115, 6)]); v = np.stack([q - la * .013 * e, q + la * .013 * e], 1).reshape(-1, 3); tt = C.caras(6, 2)[1]; r.mete(f'venda_punta_{l}', v, C.normales_de(v, tt), tt, gris(np.repeat(np.linspace(.40, .62, 6), 2), .06), mate(len(v), .92, 0, .08), f'lowerarm_{l}', 9999, Z, piso=.5, liviana=.0)
@prenda(por_el_cinto, hebilla, anillos, acero, _clavo)
def cinto_placas(r):
    """El cinto pesado: una chapa al lado de la otra sobre cuero, cada una con su reborde, y al frente la grande con la piedra."""
    p, M, e = r.p, r.M, r.e; Z = ZO['cinto']; n = 14; P, D, th = por_el_cinto(r, n * 4); up = p.c.giro_w('spine_01') @ n3(0, 1, 0); An = .070 * e; x5 = n3(-1, -.7, .7, 1); V = np.stack([P + up * a * An * .42 + D * h for a, h in zip(x5, (0, .008, .008, 0))], 1).reshape(-1, 3); T = C.caras(len(P), 4, cerrada=True)[1]; N = C.normales_de(V, T)
    if (N * np.repeat(D, 4, 0)).sum() < 0: N, T = -N, T[:, ::-1]
    r.mete('cinto_cuero', V, N, T, gris(np.tile([.24, .40, .40, .24], len(P))), mate(len(V), .6), p.altura_pesos(V), 9999, Z + PAÑO, piso=.4, liviana=.3); O, B = [], []
    for i in range(1, n):
        j = i * 4; a0, a1 = P[(j - 2) % len(P)], P[(j + 2) % len(P)]; d = u_(D[j]); x_ = u_(a1 - a0); o = (a0 + a1) / 2 + d * .011; w_ = np.linalg.norm(a1 - a0) * .43; h_ = An * (.50 if i % 2 else .58); c_ = lambda a, b, z: o + x_ * a * w_ + up * b * h_ + d * z; v = np.array([c_(-1, -1, 0), c_(1, -1, 0), c_(1, 1, 0), c_(-1, 1, 0), c_(-.72, -.74, .007), c_(.72, -.74, .007), c_(.72, .74, .007), c_(-.72, .74, .007), c_(0, 0, .0125)]); t = np.array([[a, (a + 1) % 4, 4 + (a + 1) % 4] for a in range(4)] + [[a, 4 + (a + 1) % 4, 4 + a] for a in range(4)] + [[4 + a, 4 + (a + 1) % 4, 8] for a in range(4)], np.int32); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) @ d; t[g < 0] = t[g < 0][:, ::-1]; nn = u_(np.array([d * .5 + x_ * sx + up * sy for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [d + (x_ * sx + up * sy) * .35 for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [d])); O.append((v, nn, t, gris(n3(.26, .26, .34, .34, .50, .50, .66, .66, .80) * (1 + .12 * math.sin(i * 7.3)), .02)))
    V, N, T = junta([q[:3] for q in O]); r.mete('cinto_chapas', V, N, T, np.concatenate([q[3] for q in O]), mate(len(V), .34, .85, 0), p.altura_pesos(V), 9999, Z + METAL, piso=.5, liviana=.35); f_ = D[0]; x_ = u_(np.cross(up, f_)); o = P[0] + f_ * .010; L = [np.array([o + (x_ * math.cos(a) * rx + up * math.sin(a) * ry) * e + f_ * z * e for a in np.linspace(0, 2 * math.pi, 13)[:-1]]) for rx, ry, z in ((.060, .058, .0), (.056, .054, .010), (.044, .042, .013), (.036, .034, .009), (.0001, .0001, .011))]; V, N, T, j, i = anillos(L, adentro=o - f_ * .05); r.mete('cinto_disco', V, N, T, gris(n3(.30, .84, .55, .36, .46)[j], .02), mate(len(V), .32, .88, 0), p.altura_pesos(V), 9999, Z + METAL, piso=.6, liviana=.5); v, n_, t = _clavo(.021 * e, .017 * e, 6); G_ = C.u_rot(f_, .3); r.mete('cinto_piedra', v @ G_.T + o + f_ * .010 * e, n_ @ G_.T, t, gris(np.r_[1.0, np.full(6, .46)]), mate(7, .14, .2, 0, .04), p.altura_pesos(v @ G_.T + o), 9999, Z + RIBETE, piso=.7, liviana=1.0)
@prenda(por_el_cinto)
def cinto_tela(r):
    """La faja: varias vueltas de tela torcida, el nudo sobre la cadera izquierda y las dos puntas que cuelgan con su fleco."""
    p, M, e = r.p, r.M, r.e; Z = ZO['cinto']; up = p.c.giro_w('spine_01') @ n3(0, 1, 0); P, D, th = por_el_cinto(r, 30); P2, D2 = np.r_[P, P[:1]], np.r_[D, D[:1]]; a = np.linspace(0, 2 * math.pi, 31)
    def faja(c): [c.tubo(P2 + up * (dy + am * np.sin(a + fa))[:, None] * e + D2 * (.006 + dz) * e, g * e, k=.007) for dy, am, fa, dz, g in ((.026, .006, .3, .002, .0160), (.0, .007, 2.1, .005, .0175), (-.027, .006, 4.0, .001, .0165), (.010, .016, 1.0, .006, .0110))]
    F0 = M.campo('tp', CINTO_G + getattr(p, 'cinto_mas', 0.0) - .006, .03); V0, W0, c = r.cose('faja', faja, 400, 380, Z + PAÑO, h=.0050, pliega=lambda c: [(p.w('spine_01', (0, .98, 0)), p.w('spine_01', (0, 1.12, 0)), .15, .0035, .020, .9)], corta=lambda V, tg: F0(V)[0], pesos=lambda V: p.altura_pesos(V)); j = int(round(38 / 360 * 30)); o, d = P[j] + D[j] * .022 * e, u_(D[j]); x_ = u_(np.cross(up, d))
    def nudo(c): R_ = np.stack([x_, up, d], 1); c.huevo(o, n3(.034, .030, .026) * e, R_, k=.0); c.huevo(o + (x_ * .026 + up * .012) * e, n3(.026, .020, .018) * e, R_ @ f.rot((0, 0, 1), .5), k=.008); c.huevo(o + (-x_ * .022 - up * .018) * e, n3(.024, .020, .018) * e, R_ @ f.rot((0, 0, 1), -.6), k=.008)
    r.cose('faja_nudo', nudo, 90, 382, Z + PAÑO, h=.0045, pesos=lambda V: p.altura_pesos(V), piso=.45)
    for i, (la, dx, an) in enumerate(((.330, .012, .052), (.255, -.024, .046))): t = np.linspace(0, 1, 8); q = np.array([o + (x_ * (dx + .020 * math.sin(k * 3 + i)) - up * (.010 + la * k) + d * (.004 + .030 * math.sin(k * 2.2) + .008 * i)) * e for k in t]); w_ = an * e * (.55 + .45 * sm(0, .35, t)); g = np.stack([q + x_ * (x * w_ / 2)[:, None] + d * ((.007 * (1 - x * x) + .005 * math.sin(x * 5)) * e) for x in (-1, -.35, .35, 1)], 1); v = g.reshape(-1, 3); tt = C.caras(8, 4)[1]; n_ = C.normales_de(v, tt); s_ = np.sign((n_ @ d).sum()); n_, tt = n_ * s_, tt if s_ > 0 else tt[:, ::-1]; K = gris(np.tile([.34, .56, .42, .60], 8) * np.repeat(1 - .35 * sm(.12, 0, t), 4) * (1 + .15 * rn(v, 30, 8, 2))); r.cuelga(f'faja_punta_{i}', v, n_, tt, K, mate(32, .92, 0, .08), 9999, Z + PAÑO, piso=.45, liviana=.45); b = g[-1]; fr = []; [fr.append(np.array([b[0] + (b[-1] - b[0]) * (m + .08) / 5, b[0] + (b[-1] - b[0]) * (m + .92) / 5, b[0] + (b[-1] - b[0]) * (m + .5) / 5 - up * .036 * e])) for m in range(5)]; v = np.concatenate(fr); tt = np.arange(15).reshape(-1, 3).astype(np.int32); gg = np.cross(v[tt[:, 1]] - v[tt[:, 0]], v[tt[:, 2]] - v[tt[:, 0]]) @ d; tt[gg < 0] = tt[gg < 0][:, ::-1]; r.cuelga(f'faja_fleco_{i}', v, np.tile(d, (15, 1)), tt, gris(np.tile([.50, .50, .72], 5)), mate(15, .9), 9999, Z + RIBETE, piso=.6, liviana=.4)

# ================================================================ LA MANO IZQUIERDA
@prenda(cruz)
def escudo(r):
    """El escudo en el antebrazo: tablas forradas, el canto de hierro, la bocha del medio y la cruz. Por atrás, las dos correas."""
    p, M, e = r.p, r.M, r.e; R_ = p.c.giro_m('lowerarm', 1); al, an, cb = .66, .50, .075; Zs = u_(R_[:, 0] * .96 + R_[:, 2] * .10); Y = -R_[:, 1] * .80 + R_[:, 2] * .60; Y = u_(Y - Zs * (Y @ Zs)); X_ = np.cross(Y, Zs); G_ = np.stack([X_, Y, Zs], 1); o = p.c.m('lowerarm', (0, .52, 0), 1) + Zs * (M.r('lowerarm', .5, 1) + .062) - Y * .02 * e; at = lambda v: np.asarray(v, float) * e @ G_.T + o
    nx, ny = 11, 13; y = np.linspace(-.5, .5, ny); t = y + .5; w_ = an / 2 * np.minimum(1, (np.maximum(t, .004) / .60)) ** .58; x = np.linspace(-1, 1, nx); XX = x[:, None] * w_[None]; YY = np.broadcast_to(y[None] * al, (nx, ny)); hz = lambda X, Y_: -cb * (X / (an / 2)) ** 2 - .022 * (2 * Y_ / al) ** 2; F = np.stack([XX, YY, hz(XX, YY)], -1); V = F.reshape(-1, 3); T = C.caras(nx, ny)[1]; N = C.normales_de(V, T); s_ = np.sign(N[:, 2].sum()); N, T = N * s_, T if s_ > 0 else T[:, ::-1]; n1 = rn(V, 9, p.s0 + 400, 3); n2 = rn(V * n3(60, 7, 1), 1, p.s0 + 401, 2); tab = np.abs(np.sin(V[:, 0] / an * math.pi * 6)) < .16; ho = rn(V * n3(30, 30, 1), 1, p.s0 + 402, 2); k = .46 * (1 + .18 * n1 + .16 * n2) * (1 - .35 * tab); k = k + (.72 - k) * .8 * sm(.35, .6, ho); W = f'lowerarm_l'; r.mete('escudo_cara', at(V), N @ G_.T, T, gris(k), mate(len(V), .70), W, 9999, 1, piso=.42, liviana=.35, parte=5); r.mete('escudo_atras', at(V - n3(0, 0, .016)), -N @ G_.T, T[:, ::-1], c3(.165, .120, .085) * (1 + .3 * n2 - .35 * tab)[:, None], mate(len(V), .85), W, 9999, 0, piso=.42, liviana=.3, parte=5)
    bo = np.concatenate([F[0], F[1:, -1], F[-1, ::-1][1:], F[1:-1, 0][::-1]]); bo = curva(np.concatenate([bo, bo[:1]]), 33)[:-1]; d = u_(bo * n3(1, 1, 0)); L = [bo + d * a + n3(0, 0, z) for a, z in ((-.030, .004), (-.012, .012), (.006, .006), (.006, -.020), (-.014, -.020))]; v = np.stack(L, 1).reshape(-1, 3); tt = C.caras(32, 5, cerrada=True)[1]; n_ = C.normales_de(v, tt); s_ = np.sign((n_ * (v - np.repeat(bo * n3(.9, .9, 1) - n3(0, 0, .01), 5, 0))).sum()); n_, tt = n_ * s_, tt if s_ > 0 else tt[:, ::-1]; r.mete('escudo_canto', at(v), n_ @ G_.T, tt, gris(np.tile([.34, .84, .66, .40, .22], 32) * (1 + .15 * rn(v, 26, 4, 2)), .02), mate(len(v), .34, .86, 0), W, 9999, 2, piso=.5, liviana=.35, parte=5)
    gx, gy = np.meshgrid(np.linspace(-.17, .17, 61), np.linspace(-.24, .20, 77), indexing='ij'); q = np.stack([gx.ravel(), gy.ravel(), hz(gx.ravel(), gy.ravel()) + .0060], 1); v, tt = C.recorta(q, C.caras(61, 77)[1], cruz(q[:, 0], q[:, 1] - .02, .150))[:2]; n_ = C.normales_de(v, tt); s_ = np.sign(n_[:, 2].sum()); n_, tt = n_ * s_, tt if s_ > 0 else tt[:, ::-1]; r.mete('escudo_cruz', at(v), n_ @ G_.T, tt, gris(.60 * (1 + .22 * rn(v, 24, 6, 2)), .02), mate(len(v), .42, .7, 0), W, 120, 3, piso=.55, liviana=.4, parte=5); L = [np.array([[math.cos(a) * rr, .02 + math.sin(a) * rr, z] for a in np.linspace(0, 2 * math.pi, 13)[:-1]]) for rr, z in ((.066, .004), (.060, .016), (.046, .020), (.034, .040), (.0001, .050))]; v, n_, tt, j, _ = anillos(L, adentro=n3(0, .02, -.05)); r.mete('escudo_bocha', at(v), n_ @ G_.T, tt, gris(n3(.30, .80, .40, .66, .92)[j], .02), mate(len(v), .30, .88, 0), W, 9999, 2, piso=.55, liviana=.45, parte=5)
@prenda(hebilla)
def libro(r):
    """El libro colgado del cinto: tapas de cuero con cantoneras, el lomo con sus nervios, las hojas gastadas y la cadena."""
    p, M, e = r.p, r.M, r.e; pa = p.panos['falda']; u, v0 = .235, .02; X = lambda v: pa.en(np.array([u]), np.array([v]), pa.X0)[0]; ce = pa.X0.mean(0); at = X(.04); al = np.linalg.norm(np.diff(pa.X0.reshape(*pa.nr, 3)[0], axis=0), axis=1).sum(); d = u_((at - ce) * n3(1, 0, 1)); up = n3(0, 1.0, 0); x_ = np.cross(up, d); G_ = np.stack([x_, up, d], 1) @ f.rot((0, 0, 1), math.radians(-7)); o = X(.20 * e / al) + d * .046 * e; w_, h_, g_ = .082, .112, .026; cj = lambda x0, x1, y0, y1, z0, z1: (np.array([[x, y, z] for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)], float), np.array([[0, 2, 1], [1, 2, 3], [4, 5, 6], [5, 7, 6], [0, 1, 4], [1, 5, 4], [2, 6, 3], [3, 6, 7], [0, 4, 2], [2, 4, 6], [1, 3, 5], [3, 7, 5]], np.int32)); L = dict(tapa=[], met=[], hoja=[])
    for z in (-g_, g_): L['tapa'].append(cj(-w_, w_, -h_, h_, z - .006, z + .006)); [L['met'].append(cj(sx * w_ * .74 - .021 * 1, sx * w_ * .74 + .021 * 1 + .002 * sx, sy * h_ * .82 - .021, sy * h_ * .82 + .021 + .002 * sy, z - .009, z + .009)) for sx in (-1, 1) for sy in (-1, 1)]
    L['tapa'].append(cj(-w_ - .010, -w_ + .008, -h_, h_, -g_ - .004, g_ + .004)); [L['tapa'].append(cj(-w_ - .015, -w_ + .004, y - .006, y + .006, -g_ - .006, g_ + .006)) for y in (-.06, 0, .06)]; L['hoja'].append(cj(-w_ + .004, w_ - .008, -h_ + .008, h_ - .008, -g_ + .005, g_ - .005)); L['met'].append(cj(w_ - .012, w_ + .012, -.014, .014, -g_ - .010, g_ + .010)); L['met'].append((lambda v: v)(cj(-.026, .026, -.030, .030, g_ + .004, g_ + .0125)))
    for nom, zo, col, m_ in (('tapa', 1, None, (.62, 0, 0, 0)), ('met', 2, None, (.32, .86, 0, 0)), ('hoja', 0, c3(.560, .480, .330), (.95, 0, .1, 0))):
        Vs, Ns, Ts = [], [], []; k = 0
        for v, t in L[nom]: v, _, t = (lambda q: q)(C.cantos(v * e, t, 30))[:3] if False else (v * e, None, t); g = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); q = v[t].reshape(-1, 3); nn = np.repeat(u_(g), 3, 0); s_ = np.sign((nn * (q - v.mean(0))).sum(1))[:, None]; Vs.append(q); Ns.append(nn * s_); Ts.append(np.arange(len(q)).reshape(-1, 3) + k); k += len(q)
        V, N, T = np.concatenate(Vs), np.concatenate(Ns), np.concatenate(Ts).astype(np.int32); n1 = rn(V, 30, 9, 2); b = {'tapa': .46, 'met': .62}.get(nom); K = gris(b * (1 + .25 * n1) * (1 + .35 * (np.abs(V[:, 2]) > (g_ + .004) * e))) if b else col * (1 + .30 * np.sin(V[:, 2] / e * 700))[:, None]; W = p.tabla(len(V), **{}) if False else None; r.cuelga(f'libro_{nom}', V @ G_.T + o, N @ G_.T, T, K, np.tile(m_, (len(V), 1)).astype(float), 9999, zo, uv=np.tile([u, .20 * e / al], (len(V), 1)), piso=.42, liviana=.5 if nom != 'met' else .3)
    P = np.array([X(.0) + d * .020 * e + x_ * sx * .0 for sx in (0,)] + [o + G_ @ n3(sx * .05, h_ + .004, 0) * e for sx in (0,)]); O = []
    for sx in (-1, 1): q = np.linspace(X(.0) + d * .022 * e + x_ * sx * .020 * e, o + G_ @ n3(sx * .056, h_ + .004, 0) * e, 5); v, n_, t, _ = C.tubo_malla(q, np.tile([.0066, .0042], 3)[:5] * e, 4); O.append((v, n_, t))
    v, n_, t = junta(O); r.cuelga('libro_cadena', v, n_, t, gris(np.full(len(v), .55), .02), mate(len(v), .35, .85, 0), 9999, 2, uv=np.stack([np.full(len(v), u), np.interp(v[:, 1], [o[1], X(0)[1]], [.20 * e / al, .0])], 1), piso=.5, liviana=.4)
@prenda(cuerno, mechones)
def talisman(r):
    """El talismán: un cráneo chico atado al cinto con cuerdas, plumas y dos cuentas."""
    p, M, e = r.p, r.M, r.e; pa = p.panos['falda']; u = .125; X = lambda v: pa.en(np.array([u]), np.array([v]), pa.X0)[0]; al = np.linalg.norm(np.diff(pa.X0.reshape(*pa.nr, 3)[0], axis=0), axis=1).sum(); d = u_((X(.04) - pa.X0.mean(0)) * n3(1, 0, 1)); up = n3(0, 1.0, 0); x_ = np.cross(up, d); G_ = np.stack([x_, up, d], 1); vz = .135 * e / al; o = X(vz) + d * .034 * e; q = lambda *a: o + G_ @ n3(*a) * e; k_ = 1.0
    def craneo(c): H = lambda P_, rr, **k: c.huevo(q(*P_), n3(*rr) * e, G_, **k); H((0, .014, -.004), (.040, .037, .036), k=.01); H((0, -.016, .010), (.028, .023, .022), k=.014); H((0, -.036, .010), (.021, .012, .018), k=.010); [H((.0150 * a, .000, .030), (.0112, .0100, .0130), k=.003, op=QUITA, tag=4) for a in (1, -1)]; H((0, -.016, .034), (.0052, .0072, .0100), k=.002, op=QUITA, tag=4)
    uvs = lambda V: np.stack([np.full(len(V), u), np.full(len(V), vz)], 1); c = p.masa(); craneo(c); V, N, T, tg = c.malla(.0030); tg = np.round(np.asarray(tg).reshape(len(V), -1)[:, 0]).astype(int); cv = hondo(V, N, T, 3); K = hoyo(gris(.54 * (1 + .15 * rn(V, 30, 7, 2)) * (1 - .5 * sm(.47, .30, cv) + .3 * sm(.55, .74, cv)), .06), tg, .03); r.cuelga('talisman_craneo', V, N, T, K, mate(len(V), .62), 210, 1, uv=uvs(V), piso=.42, liviana=.4); O = []
    for a, b in ((X(.0) + d * .016 * e - x_ * .014 * e, q(-.012, .050, -.004)), (X(.0) + d * .016 * e + x_ * .014 * e, q(.012, .050, -.004)), (q(-.018, -.036, .0), q(-.026, -.098, .002)), (q(.016, -.036, .0), q(.020, -.088, .004)), (q(0, -.040, .0), q(-.002, -.112, .006))): v, n_, t, _ = C.tubo_malla(np.linspace(a, b, 4), .0042 * e, 4); O.append((v, n_, t))
    v, n_, t = junta(O); r.cuelga('talisman_cuerdas', v, n_, t, np.tile(c3(.190, .130, .085), (len(v), 1)), mate(len(v), .85), 9999, 0, uv=np.stack([np.full(len(v), u), np.interp(v[:, 1], [o[1] - .1 * e, X(0)[1]], [vz, .0])], 1), piso=.5, liviana=.4); O = []
    for x, y, z, la, an, gi in ((-.030, -.090, .004, .075, .020, .20), (.024, -.082, .006, .066, .018, -.16), (-.004, -.106, .008, .084, .021, .03)): t_ = np.linspace(0, 1, 5); m = np.array([q(x + math.sin(gi) * la * a, y - la * a, z + .006 * math.sin(a * 3)) for a in t_]); wi = an * e * np.array([.25, .85, 1.0, .70, .05]); g = np.stack([m - x_ * wi[:, None] / 2, m + d * .003 * e, m + x_ * wi[:, None] / 2], 1); v = g.reshape(-1, 3); tt = C.caras(5, 3)[1]; n_ = C.normales_de(v, tt); s_ = np.sign((n_ @ d).sum()); O.append((v, n_ * s_, tt if s_ > 0 else tt[:, ::-1], np.repeat(mez(c3(.105, .100, .115), c3(.420, .390, .360), sm(.55, .95, t_)), 3, 0) * np.tile([.8, 1.3, .8], 5)[:, None]))
    V, N, T = junta([x[:3] for x in O]); r.cuelga('talisman_plumas', V, N, T, np.concatenate([x[3] for x in O]), mate(len(V), .7, 0, .1), 9999, 0, uv=uvs(V), piso=.5, liviana=.5)
@prenda()
def orbe(r):
    """El orbe que flota junto a la mano izquierda: el vidrio con su remolino de luz, el aro partido que lo guarda y tres astillas alrededor. Lleva su hueso, `luz_orbe`."""
    p, M, e = r.p, r.M, r.e; i = p.esq.i['hand_l']; T_, Q_ = p.esq.mundo(); R_ = qmat(Q_[i]); o = T_[i] + R_[:, 1] * .085 * e + p.c.giro_m('lowerarm', 1)[:, 0] * .125 * e + n3(0, .045, 0) * e; ih = p.esq.agrega('luz_orbe', 'hand_l', o, Q_[i]); ra = .060 * e; L = []
    for b in np.linspace(-90, 90, 9): a = np.linspace(0, 2 * math.pi, 15)[:-1]; cb, sb = max(1e-4, math.cos(math.radians(b))), math.sin(math.radians(b)); L.append(np.stack([np.cos(a) * cb, 0 * a + sb, np.sin(a) * cb], 1) * ra + o)
    V, N, T, j, k = anillos(L[::-1], adentro=o); N = u_(V - o); q = (V - o) / ra; re = np.sin(np.arctan2(q[:, 2], q[:, 0]) * 2 + q[:, 1] * 5.5 + 1.2 * rn(q, 2.0, 5, 2)); br = sm(-.1, .9, re); W = p.tabla(len(V), luz_orbe=1.0); r.mete('orbe_vidrio', V, N, T, gris(.42 + .52 * br, .0), np.stack([np.full(len(V), .10), 0 * br, np.full(len(V), .35), .35 + .60 * br], 1), W, 9999, 3, piso=1.0, liviana=.5, parte=5); O = []
    for gi, a0, a1, rr in ((25, 20, 200, 1.34), (-35, 210, 350, 1.46)): G_ = f.rot((1, 0, .3), math.radians(gi)); P = np.array([o + G_ @ n3(math.cos(t) * rr, 0, math.sin(t) * rr) * ra for t in np.radians(np.linspace(a0, a1, 12))]); v, n_, t, _ = C.tubo_malla(P, np.interp(np.linspace(0, 1, 12), [0, .12, .5, .88, 1], [.0012, .0052, .0068, .0052, .0012]) * e, 5); O.append((v, n_, t))
    V, N, T = junta(O); r.mete('orbe_aro', V, N, T, gris(.40 + .30 * sm(0, .02, V[:, 1] - o[1]), .02), mate(len(V), .30, .88, 0), p.tabla(len(V), luz_orbe=1.0), 9999, 2, piso=.8, liviana=.5, parte=5); O = []
    for a, y, rr, g in ((.4, .9, 1.55, .020), (2.6, -.2, 1.75, .016), (4.5, .3, 1.62, .018)): x = o + n3(math.cos(a) * rr, y, math.sin(a) * rr) * ra; v = np.array([[0, 1.5, 0], [.5, 0, 0], [0, 0, .5], [-.5, 0, 0], [0, 0, -.5], [0, -1.2, 0]]) * g * e @ f.rot((1, 0, .5), a) + x; t = np.array([[0, 2, 1], [0, 3, 2], [0, 4, 3], [0, 1, 4], [5, 1, 2], [5, 2, 3], [5, 3, 4], [5, 4, 1]], np.int32); q = v[t].reshape(-1, 3); nn = np.repeat(u_(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])), 3, 0); s_ = np.sign((nn * (q - x)).sum(1))[:, None]; O.append((q, nn * s_, np.arange(24).reshape(-1, 3).astype(np.int32)))
    V, N, T = junta(O); r.mete('orbe_astillas', V, N, T, gris(np.full(len(V), .80), .0), np.tile([.2, 0, .2, .75], (len(V), 1)).astype(float), p.tabla(len(V), luz_orbe=1.0), 9999, 3, piso=1.0, liviana=.4, parte=5)
