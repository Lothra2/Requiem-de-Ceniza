"""Quién es cada uno, de cerca (1 ene 2027): los rasgos, la edad y el oficio en la cara de la gente que habla y vende. Uno por función; cada archivo de persona (brannoc.py, ysolde.py...) llama a la suya y le pone encima su gorro, sus aros y su ropa.

Se miran todos juntos sin armar el cuerpo, con la luz de la charla: `PY mira_cabezas.py <salida.png> brannoc,ysolde ...`. Milímetros de la cabeza (ver gente_rostro.py)."""
import math, numpy as np
import gente as G, gente_rostro as RS, gente_pelo as PE, cara_vida as CV, comun_cuerpos as C
from comun_cuerpos import u_, sm, mez, rn, cel, qnor
c3 = n3 = lambda *a: np.array(a, float)
ROJOS = (c3(.235, .112, .066), c3(.475, .262, .145), c3(.690, .455, .270)); CASTANO = (c3(.095, .058, .040), c3(.215, .135, .085), c3(.370, .245, .155)); PLATA = (c3(.620, .615, .600), c3(.860, .855, .835), c3(.985, .980, .955)); NEGRO = (c3(.040, .032, .032), c3(.088, .070, .066), c3(.215, .180, .165))
# ---------------------------------------------------------------- por dónde nace la barba
def cachete_en(ax, q, sube=0.0): return np.interp(ax, [0, 14, 24, 32, 42, 52, 60, 67, 72], n3(q['yb'] - 11, q['yb'] - 9, q['yb'] + 2, q['yb'] + 14, q['yb'] + 25, q['yb'] + 38, q['yb'] + 54, q['yb'] + 76, q['yb'] + 82)) + sube
def zona_barba(q, sube=0.0, abajo=-8.0, atras=-16.0, patilla=6.0):
    """La barba entera: los cachetes desde la patilla, el mentón y bajo la quijada (sin el bigote)."""
    def w(P, N): x, y, z = P.T; ax = np.abs(x); return sm(2.0, -7.0, y - cachete_en(ax, q, sube)) * sm(q['yc'] + abajo - 6, q['yc'] + abajo + 6, y + .35 * np.maximum(0, 40 - z)) * sm(atras, atras + 10, z) * (y < patilla) * ((ax > 8) | (y < q['yb'] - 13))
    return w
def zona_bigote(q, medio=None, hueco=2.2):
    b = medio or q['boca']['medio'] + 3.0
    def w(P, N): x, y, z = P.T; ax = np.abs(x); u = np.clip(ax / b, 0, 1); return (z > 60) * (ax > hueco) * sm(b + 1.5, b - 3, ax) * sm(q['yn'] + 1 - 6 * u, q['yn'] - 3 - 6 * u, y) * sm(q['yb'] + 4.5 - 4 * u, q['yb'] + 7.5 - 4 * u, y)
    return w
def tapa_bigote(q, largo=26.0, ancho=5.0, **k):
    """El bigote: nace bajo la nariz, se abre hacia los lados y cae por las comisuras."""
    bo = q['boca']['medio']
    def hacia(P, t): x = P[:, 0]; s = np.where(x >= 0, 1.0, -1.0); return u_(np.stack([s * np.interp(np.abs(x), [0, bo * .6, bo * 1.15, bo * 1.5], [1.0, .95, .35, .05]), -np.interp(np.abs(x), [0, bo * .6, bo * 1.15], [.30, .50, 1.0]), np.interp(np.abs(x), [0, bo], [.12, -.10])], 1))
    return dict(dict(raiz=zona_bigote(q), largo=lambda P: largo * np.interp(np.abs(P[:, 0]), [0, bo], [1.05, .85]), ancho=ancho, sentido=lambda P, N: N * .75 + hacia(P, 0) * 1.0, hacia=hacia, cae=.45, sep=3.6, n=6, pega=2.0, aire=3.0, junta=.45, revuelto=.6, adentro=.1), **k)
def bajo_pelo(col, m=.75, **k): return [(lambda q: zona_barba(q, **k), col, m), (lambda q: zona_bigote(q), col, m)]             # la piel oscura debajo de la barba: lo que se ve entre mechón y mechón
def zona_pelo(q, sube=0.0, hasta=None, frente=None):
    """El cuero cabelludo: por encima de la línea del pelo (`sube`: cuánto se le fue para atrás)."""
    def w(P, N): x, y, z = P.T; li = np.interp(z, [-100, -50, -12, 30, 60, 84], [-45, -36, 8, 34, 56, 64]) + sube * sm(-20, 50, z); k = sm(-5, 4, y - li); k = k if hasta is None else k * sm(hasta + 5, hasta - 5, y); return k if frente is None else k * sm(frente + 8, frente - 8, z)
    return w
por_la_piel = lambda D, N, sale=.25: u_(D - N * (D * N).sum(1)[:, None]) + N * sale                     # un rumbo acostado sobre la piel, que apenas despega
abajo = lambda P: np.tile([0, -1.0, 0], (len(P), 1))
def brannoc(p, ropa=None):
    """El herrero: cuarenta y tantos, la cabeza de piedra rapada, la nariz rota dos veces, los ojos chicos de mirar la fragua, las chispas marcadas en la cara y la barba roja con dos hebras de ceniza."""
    ROJO_H, ROJO, ROJO_C = ROJOS
    q = RS.cara(p, c3(.600, .448, .375), yn=-49, yb=-70, yc=-120, ancho=1.05, quijada=1.10, menton=1.14, frente=5.5, ceno=3.4, ceno_baja=2.6, hundido=1.2, pomulo=1.6, cachete=2.2, craneo=1.02, craneo_alto=.92, arruga=.72, bolsa=.75, surco=.6, oreja=.98, cuello=1.55, asim=(1.7, 1.0), rugoso=.4,
        ojos=dict(alto=4.0, bajo=4.7, sube=-.2, carga=2.0, pega=3.4), nariz=dict(sale=21, puente=1.5, giba=2.4, grueso=1.16, punta=8.6, aleta=19.2, torcida=2.8, fosa=1.1), boca=dict(medio=25, arriba=.72, abajo=.92, baja=1.0), iris=c3(.360, .440, .500), ojera=1.0, rubor=1.25, rapado=(c3(.400, .290, .240), .30),
        ceja=dict(col=ROJO * .74, g=1.35, largo=1.25, ceno=.65, claro=ROJO_C * .9), piel_pelo=bajo_pelo(ROJO_H * .9, .8, sube=-5, patilla=-2), extra=CV.ensucia(tizne=.42, ceniza=.10, quema=(((-.034, .056, .060), .015, .75), ((.050, -.028, .050), .012, .55), ((.012, .070, .070), .008, .5))), cicatriz=(((( -21, 48), (-38, 22), (-43, 8)), 1.8, .8),), trazos=(([(-21, 48), (-38, 22), (-43, 8)], 1.6, .9, .1, 9),))
    col = (ROJO_H, ROJO, ROJO_C); M = n3(24, -152, 62)
    def hacia(P, t): s = np.where(P[:, 0] >= 0, 1.0, -1.0)[:, None]; k = sm(-62, -98, P[:, 1])[:, None]; a = u_(np.stack([-.10 * s[:, 0], -1.0 + 0 * P[:, 0], .34 + 0 * P[:, 0]], 1)); return u_(a * (1 - k) + u_(M * np.concatenate([s, s * 0 + 1, s * 0 + 1], 1) - P) * k)
    PE.mechones(p, q, 'barba', zona_barba(q, sube=-5, patilla=-2), lambda P: np.interp(P[:, 1], [-130, -105, -75, -35], [46, 64, 60, 44]), 6.3, col, sep=7.9, alma=(22, 10, 220), dado=8, n=5, sentido=lambda P, N: por_la_piel(hacia(P, 0), N, .30), hacia=hacia, cae=.40, aire=7.5, rizo=2.0, vueltas=1.2, junta=.60, cada=6, sombra=.84, canas=lambda P: .5 * np.exp(-((np.abs(P[:, 0]) - 28) / 7) ** 2) * sm(-70, -90, P[:, 1]) + .03)
    PE.mechones(p, q, 'bigote', col=col, dado=9, canas=lambda P: .06 + 0 * P[:, 0], **tapa_bigote(q, 36, 5.6)); q['trenza_de'] = M; return q
def ysolde(p, ropa=None):
    """La vidente: cincuenta bien llevados, morena, el hueso largo, los ojos de gata con kohl que no pestañean primero, media sonrisa de un solo lado que no es de risa."""
    q = RS.cara(p, c3(.535, .388, .300), sexo=.9, yn=-49.5, yb=-69.5, yc=-113.5, ancho=.975, quijada=.95, menton=.93, pomulo=2.8, hueco=1.8, frente=1.0, ceno=0, hundido=.6, arruga=.28, bolsa=.40, surco=.34, oreja=.85, cuello=.80, tendones=.25, asim=(1.5, 1.6),
        ojos=dict(alto=5.0, bajo=4.8, sube=3.2, baja=-3.0, pico=.8, pega=4.6, carga=.2, globo=14.2), nariz=dict(sale=19, puente=2.4, giba=1.5, grueso=.82, punta=6.2, aleta=14.6, cae=1.8, torcida=.4), boca=dict(medio=24, arriba=.95, abajo=1.06, baja=-1.6),
        iris=c3(.45, .34, .11), ojera=.9, rubor=.65, kohl=.9, pestanas=1.0, labio=c3(.400, .175, .165), ceja=dict(col=c3(.055, .040, .038), g=.82, alza=1.0, arco=1.25), lunares=((17.5, -62, 1.6, .9),), extra=CV.ensucia(ceniza=.15))
    PE.mechones(p, q, 'pelo', lambda P, N: sm(-14, -4, P[:, 1]) * sm(34, 22, P[:, 1]) * ((P[:, 2] < 38) & (np.abs(P[:, 0]) > 55) | (P[:, 2] < -50)), lambda P: np.interp(P[:, 2], [-80, 30], [170, 118]), 6.0, (NEGRO[0], NEGRO[1], NEGRO[2] * 1.15), sep=7.5, dado=4, n=7, sentido=lambda P, N: por_la_piel(abajo(P), N, .5), cae=.5, pega=2.0, aire=7, rizo=3.5, vueltas=2.0, junta=.75, cada=6, revuelto=1.2, debajo=ropa, tope=96, sombra=.6); return q
def odran(p, ropa=None, cinto=None):
    """El maestre: setenta y tantos, cuarenta años leyendo con una vela. La nariz de gancho que se le fue cayendo, las orejas que no dejaron de crecer, la piel de papel con sus manchas, los ojos claros y aguados que miran por encima de lo que lees."""
    B = PLATA
    q = RS.cara(p, c3(.610, .487, .415), yn=-52, yb=-71.5, yc=-117, ancho=.965, quijada=.94, menton=.95, frente=6, ceno=2.4, ceno_baja=1.2, hundido=2.4, pomulo=2.4, hueco=3.0, cachete=-1, arruga=1.22, bolsa=1.15, surco=.95, oreja=1.24, cuello=.92, tendones=.9, nuez=.5, asim=(1.3, 1.1), rugoso=.45,
        ojos=dict(alto=4.0, bajo=5.1, sube=-1.6, carga=1.3, pega=3.6), nariz=dict(sale=23.5, puente=2.6, giba=3.0, grueso=1.0, punta=7.9, aleta=17.4, cae=4.2, torcida=-1.2), boca=dict(medio=24, arriba=.55, abajo=.72, baja=1.2), iris=c3(.440, .520, .540), ojera=1.15, rubor=1.05, manchas=1.0, venas=.7,
        ceja=dict(col=c3(.620, .615, .600), g=1.35, largo=1.85, cae=.55, densa=.40, claro=c3(.90, .90, .88)), piel_pelo=bajo_pelo(c3(.400, .350, .315), .55) + [(lambda q: zona_pelo(q, 26, hasta=44), c3(.450, .410, .380), .5)], extra=CV.ensucia(ceniza=.25))
    y1 = (p.w('spine_01', (0, 1.030, 0)) if cinto is None else cinto)[1]; cae_ = lambda P, t: u_(np.stack([-.0024 * P[:, 0], -1.0 + 0 * P[:, 0], .10 * (1 - t) + 0 * P[:, 0]], 1)); baja = lambda P: np.interp(np.abs(P[:, 0]), [0, 30, 60], [430, 360, 235]) * np.interp(P[:, 1], [-118, -60, -20], [1, .95, .62])
    def pesos(V, t, W0, P0):
        X = PE.al_mundo(q, V); yc = q['h'](n3(0, -.100, .06))[1]; u = np.clip((yc - X[:, 1]) / (yc - y1), 0, 1.2); W = p.tabla(len(V), Head=np.clip(1 - u * 2.6, 0, 1), spine_03=np.clip(1 - np.abs(u - .42) / .40, 0, 1), spine_02=np.clip(1 - np.abs(u - .74) / .32, 0, 1), spine_01=np.clip((u - .60) / .40, 0, 1)); k = sm(.0, .10, u)[:, None]; return W0 * (1 - k) + W * k
    PE.mechones(p, q, 'barba', zona_barba(q, sube=-2, patilla=2), baja, 8.2, B, sep=10.4, alma=(18, 12, 380), dado=5, n=7, sombra=1.15, sentido=lambda P, N: por_la_piel(abajo(P) + [0, 0, .5], N, .45), hacia=cae_, cae=.42, aire=9.0, rizo=5.5, vueltas=2.2, junta=.60, cada=5, revuelto=.7, debajo=ropa, pesos=pesos, piso=.70, poca=(.32, 1.25, 6))
    PE.mechones(p, q, 'bigote', col=B, dado=6, **tapa_bigote(q, 74, 6.4, n=7, rizo=1.5, sombra=1.1)); PE.mechones(p, q, 'pelo', zona_pelo(q, 26, hasta=42, frente=26), lambda P: 215 + 30 * np.sin(P[:, 2] * .2), 7.6, B, sep=10.4, alma=(14, 10, 190), dado=7, n=6, sombra=1.15, sentido=lambda P, N: por_la_piel(abajo(P) + N * .3, N, .35), cae=.45, aire=5, rizo=3.5, vueltas=1.6, junta=.78, cada=6, revuelto=.5, debajo=ropa, piso=.68, tope=130, pesos=lambda V, t, W0, P0: cae_al_pecho(p, q, V, W0)); return q
def lys(p, ropa=None):
    """La novicia: diecinueve, la cara redonda todavía, las pecas, los ojos verdes que no duermen desde la noche de la brasa y las cejas que se le quedaron preguntando."""
    col = CASTANO
    q = RS.cara(p, c3(.685, .548, .475), sexo=1.0, yn=-45.5, yb=-65, yc=-107, ancho=.965, quijada=.96, menton=.88, pomulo=.5, cachete=2.6, frente=1.5, ceno=-1.5, arruga=.06, bolsa=.50, surco=.10, oreja=.78, cuello=.78, asim=(.7, .5), rugoso=.1,
        ojos=dict(alto=5.8, bajo=5.3, sube=1.0, pico=.3, pega=5.2, globo=14.6), nariz=dict(sale=15.5, puente=-.6, giba=-1.2, grueso=.75, punta=5.9, aleta=13.6, cae=-1.0, torcida=.3), boca=dict(medio=21.5, arriba=.98, abajo=1.08, baja=.1), iris=c3(.300, .410, .285), ojera=1.5, rubor=1.15, pecas=.8, pestanas=.7, labio=c3(.520, .275, .240),
        ceja=dict(col=c3(.160, .100, .068), g=.66, alza=.55, ceno=-.40, arco=1.05), piel_pelo=[(lambda q: zona_pelo(q, -2), col[1], .9)], extra=CV.ensucia(ceniza=.20))
    lado = lambda P, t: u_(np.stack([np.sign(P[:, 0]) * (1.0 - .95 * sm(30, 70, np.abs(P[:, 0]))), -.20 - .95 * sm(25, 72, np.abs(P[:, 0])), -.42 + 0 * P[:, 0]], 1))
    PE.mechones(p, q, 'pelo', lambda P, N: zona_pelo(q, -2)(P, N) * sm(-45, -25, P[:, 2]) * (np.abs(P[:, 0]) > 1.5), lambda P: np.interp(np.abs(P[:, 0]), [0, 70], [128, 62]), 8.4, (col[0] * 1.5, col[1] * 1.45, col[2] * 1.25), sep=10.0, dado=3, n=6, sentido=lambda P, N: por_la_piel(lado(P, 0), N, .10), hacia=lado, cae=.55, pega=2.4, aire=2.5, junta=.35, revuelto=.5, tope=170, sombra=.95); return q
def tomas(p, ropa=None):
    """El Mudo: nueve años, los ojos enormes que vieron caer lo que dibuja, la nariz de botón, los cachetes tiznados con sus propios dedos y el pelo rubio que nadie le corta."""
    col = (c3(.420, .310, .175), c3(.700, .560, .330), c3(.930, .800, .540))
    q = RS.cara(p, c3(.695, .550, .475), sexo=.92, yn=-38.5, yb=-54.5, yc=-91, ancho=.985, quijada=.93, menton=.84, frente=4, craneo_alto=.95, ceno=-3, hundido=-1, pomulo=-.5, cachete=4.0, arruga=0, bolsa=.28, surco=0, oreja=1.10, orejas_fuera=2.5, cuello=.62, asim=(.8, .3), rugoso=.05, filtro=.8,
        ojos=dict(alto=6.4, bajo=5.9, sube=.2, pega=4.8, globo=15.0, pliegue=.7), nariz=dict(sale=10.5, puente=-2.5, giba=-1.5, grueso=.72, punta=5.8, aleta=12.6, cae=-2.0, torcida=0), boca=dict(medio=18.5, arriba=.85, abajo=.95, baja=.1), iris=c3(.320, .455, .565), ojera=.9, rubor=1.1, pecas=.85, pestanas=.55, labio=c3(.540, .300, .265),
        ceja=dict(col=c3(.330, .235, .130), g=.62, alza=1.0, ceno=-.5), piel_pelo=[(lambda q: zona_pelo(q), col[1] * .8, .9)], extra=CV.ensucia(tizne=.45, ceniza=.20))
    co = n3(6, 98, -28); fuera = lambda P: u_(P - co)
    PE.mechones(p, q, 'pelo', zona_pelo(q, -3), lambda P: np.interp(P[:, 2], [-90, 20, 75], [92, 78, 54]), 7.6, col, sep=10.6, alma=(26, 9, 220), dado=5, n=6, sentido=lambda P, N: por_la_piel(fuera(P) + [.25, -.2, 0], N, .45), cae=.30, pega=2.5, aire=6, rizo=3.0, vueltas=1.1, junta=.66, cada=6, revuelto=1.3, piso=.70, adentro=.20, sombra=1.15); return q
def ciro(p, ropa=None):
    """El penitente: cuarenta mal comidos, los pómulos que le sostienen la cara, la barba de una semana, los ojos hundidos que se te van a las manos y una costra donde se rascó."""
    col = (c3(.080, .062, .054), c3(.170, .132, .108), c3(.300, .250, .210))
    q = RS.cara(p, c3(.590, .482, .412), yn=-50.5, yb=-71.5, yc=-119, ancho=.95, quijada=.95, menton=.92, frente=1, ceno=1.8, ceno_baja=1.4, hundido=2.6, pomulo=3.0, hueco=4.0, cachete=-1.5, arruga=.58, bolsa=1.0, surco=.55, cuello=.84, tendones=.6, nuez=.7, asim=(1.8, 1.3), rugoso=.4,
        ojos=dict(alto=4.5, bajo=5.2, sube=-.6, carga=.5, pega=3.8), nariz=dict(sale=22, puente=1.6, giba=1.8, grueso=.90, punta=7.0, aleta=15.6, cae=2.0, torcida=1.4), boca=dict(medio=23.5, arriba=.62, abajo=.80, baja=1.1), iris=c3(.400, .385, .260), ojera=1.8, rubor=.6, barba=.95, barba_c=col[0] * 1.35,
        ceja=dict(col=c3(.105, .080, .065), g=1.05, alza=-.1, ceno=.35, cae=.3), cicatriz=((((20, 52), (30, 32), (27, 20)), 1.6, .8), (((-36, -40), (-32, -47)), 2.4, .7)), extra=CV.ensucia(ceniza=.15))
    PE.mechones(p, q, 'barba', lambda P, N: zona_barba(q, sube=-14, patilla=-30)(P, N) * (np.abs(P[:, 0]) < 34) + .9 * zona_bigote(q)(P, N), lambda P: 12 + 0 * P[:, 0], 3.6, col, sep=6.0, dado=4, n=4, sentido=lambda P, N: por_la_piel(abajo(P) + [0, 0, .2], N, .55), cae=.25, pega=.8, aire=3, junta=.35, cada=4, revuelto=.6, canas=lambda P: .12 + 0 * P[:, 0], adentro=.3, poca=(.45, 1.3, 3))
    PE.mechones(p, q, 'pelo', lambda P, N: zona_pelo(q, 4)(P, N) * sm(30, 48, P[:, 2]), lambda P: 44 + 0 * P[:, 0], 4.4, col, sep=6.5, dado=6, n=6, sentido=lambda P, N: por_la_piel(u_(P - n3(-20, 100, 20)), N, .25), cae=.35, pega=1.5, aire=3, junta=.7, cada=5, revuelto=1.5); return q
def hald(p, ropa=None):
    """El capitán: cuarenta campañas. El gris al rape, la raya de un tajo que le cruzó el ojo y lo dejó, la quijada que no afloja, las arrugas de mirar lejos con sol y los ojos de acero que ya te midieron."""
    col = (c3(.190, .182, .176), c3(.350, .342, .332), c3(.580, .570, .550))
    q = RS.cara(p, c3(.595, .458, .385), yn=-49.5, yb=-70.5, yc=-120, ancho=1.01, quijada=1.06, menton=1.07, menton_sale=1.0, hoyuelo=.9, frente=5.5, ceno=3.0, ceno_baja=1.6, hundido=1.6, pomulo=2.4, hueco=1.8, arruga=.95, bolsa=.8, surco=.7, oreja=1.0, cuello=1.16, tendones=.7, nuez=.6, asim=(1.4, 1.2), rugoso=.4,
        ojos=dict(alto=4.2, bajo=4.9, sube=-.5, carga=1.2, pega=3.5), nariz=dict(sale=22, puente=2.4, giba=2.0, grueso=1.04, punta=7.7, aleta=17.0, cae=1.0, torcida=-1.6), boca=dict(medio=25, arriba=.65, abajo=.84, baja=1.0), iris=c3(.460, .530, .600), ojera=1.0, rubor=1.05, rapado=(c3(.300, .290, .282), .80),
        ceja=dict(col=c3(.290, .280, .270), g=1.15, largo=1.15, ceno=.30, claro=c3(.56, .55, .53), canas=.35), piel_pelo=bajo_pelo(col[0], .62, sube=-7, patilla=0), cicatriz=((((45, 50), (38, 24), (36, 12)), 2.0, .95), (((33, -18), (36, -32), (43, -48)), 2.2, .95), (((-52, -62), (-34, -84)), 1.8, .8)), trazos=(([(46, 52), (38, 24), (36, 10)], 1.7, 1.3, .1, 9), ([(32, -17), (36, -32), (44, -50)], 1.8, 1.4, .1, 9)), extra=CV.ensucia(ceniza=.22))
    PE.mechones(p, q, 'barba', zona_barba(q, sube=-7, patilla=0), lambda P: np.interp(P[:, 1], [-125, -95, -60, -20], [24, 27, 19, 12]), 4.6, col, sep=6.9, dado=4, n=4, sentido=lambda P, N: por_la_piel(abajo(P) + [0, 0, .35], N, .50), cae=.30, pega=1.0, aire=4, junta=.45, cada=5, revuelto=.7, canas=lambda P: .18 + .5 * np.exp(-(P[:, 0] / 16) ** 2) * sm(-85, -100, P[:, 1]), poca=(.42, 1.3, 3)); PE.mechones(p, q, 'bigote', col=col, dado=9, canas=lambda P: .2 + 0 * P[:, 0], **tapa_bigote(q, 20, 4.4, n=5)); return q
def cae_al_pecho(p, q, V, W0):
    """El pelo largo: arriba va con la cabeza y de la quijada para abajo se queda con el pecho (si no, cuando alza la cara, el pelo vuela con ella)."""
    u = sm(q['h'](n3(0, -.030, 0))[1], q['h'](n3(0, -.115, 0))[1], PE.al_mundo(q, V)[:, 1])[:, None]; return W0 * (1 - u) + p.tabla(len(V), spine_03=1.0)[:, :W0.shape[1]] * u
# ================================================================ Sahrim
def qadir(p, ropa=None):
    """El aguador: cincuenta, el que manda sin levantar la voz. El hueso fino del desierto, la nariz de halcón, los ojos hondos que te miden la sed y la frente marcada de sol."""
    return RS.cara(p, c3(.430, .312, .240), yn=-51, yb=-72, yc=-119, ancho=.99, frente=.5, ceno=2.3, ceno_baja=.5, hundido=1.8, pomulo=2.2, hueco=1.4, cachete=.3, arruga=.68, bolsa=.6, surco=.55, oreja=.96, cuello=1.0, tendones=.4, asim=(1.0, .7), rugoso=.3,
        ojos=dict(alto=4.9, bajo=5.1, sube=.9, carga=.4, pega=4.0), nariz=dict(sale=24, puente=3.4, giba=2.8, grueso=.98, punta=7.3, aleta=17.2, cae=2.6, torcida=.5), boca=dict(medio=25, arriba=.85, abajo=1.0, baja=.3), iris=c3(.300, .165, .070), ojera=.8, rubor=.6, kohl=.25, labio=c3(.330, .165, .135),
        ceja=dict(col=c3(.050, .038, .034), g=1.15, ceno=.18, largo=1.1, claro=c3(.17, .14, .12)), piel_pelo=bajo_pelo(NEGRO[1], .85, sube=2, patilla=8))
def con_cadena(p, q, largo, clave='barba'):
    """La barba larga cuelga de dos huesos: se queda atrás cuando gira la cabeza y se mece al hablar."""
    y0 = q['yc'] + 4; hs = p.esq.cadena(f'pelo_{clave}', 'Head', np.array([q['h'](n3(0, y0 - largo * f, 66 + 4 * (f == .5)) / 1000) for f in (0, .5, 1.0)])); from al2_ropa import anota; anota(p, f'pelo_{clave}', dict(rigidez=52, peso=1.0, viento=.14, freno=.5), n=2, dureza=.50, freno=2.6, radio=.020, punta=.10)
    def pesos(V, t, W0, P0): u = np.clip((y0 - V[:, 1]) / largo, 0, 1.2); a = sm(0, .24, u); b = sm(.30, .78, u); X = p.tabla(len(V)); X[:, :W0.shape[1]] += W0 * (1 - a)[:, None]; X[:, hs[0]] += a * (1 - b); X[:, hs[1]] += a * b; return X
    return pesos
def barba_de(p, q, col, largo, fin=.4, ancho=6.8, sep=8.6, canas=None, n=7, alma=(20, 10, 420), debajo=None, dado=5, sube=0.0, patilla=6.0, rizo=3.0, vueltas=1.8, bigote=34, aire=9.0, blanco=c3(.74, .73, .70), zona=1.0, cuelga=False, **k):
    """Una barba que cuelga: del cachete corta, del mentón entera (`largo`, mm), y se va juntando hacia la punta (`fin`)."""
    L = lambda P: largo * np.interp(np.abs(P[:, 0]), [0, 26, 48, 64], [1.0, .92, .62, .34]) * np.interp(P[:, 1], [q['yc'], q['yb'] - 14, q['yb'] + 30], [1, 1, .62]) + 10; cae_ = lambda P, t: u_(np.stack([-P[:, 0] * (1 - fin) / max(40.0, largo) * 1.4 * sm(q['yb'] - 10, q['yc'] - 10, P[:, 1]), -1.0 + 0 * P[:, 0], .22 * sm(.6, 0, t) + 0 * P[:, 0]], 1))
    if cuelga: k['pesos'] = con_cadena(p, q, largo)
    PE.mechones(p, q, 'barba', lambda P, N: zona * zona_barba(q, sube=sube, patilla=patilla)(P, N), L, ancho, col, sep=sep, dado=dado, n=n, sentido=lambda P, N: por_la_piel(abajo(P) + [0, 0, .4], N, .40), hacia=cae_, cae=.42, aire=aire, rizo=rizo, vueltas=vueltas, junta=.62, cada=6, canas=canas, blanco=blanco, debajo=debajo, alma=alma, **k)
    if bigote: PE.mechones(p, q, 'bigote', col=col, dado=dado + 3, canas=None if canas is None else lambda P: .5 * canas(P), blanco=blanco, **tapa_bigote(q, bigote, ancho * .85))
def barzin(p, ropa=None):
    """El forjador: el hombre más grande del oasis. La cara ancha de buena gente, la nariz que se rompió por defender a alguien, el sudor de la arena caliente y los cachetes que se le suben cuando la hoja sale buena."""
    return RS.cara(p, c3(.405, .282, .212), yn=-49.5, yb=-71, yc=-119, ancho=1.075, quijada=1.12, menton=1.12, papada=3.2, frente=1.5, craneo=1.02, craneo_alto=.94, ceno=2.4, ceno_baja=.6, hundido=.4, pomulo=1.8, cachete=3.8, arruga=.50, bolsa=.55, surco=.62, oreja=.95, cuello=1.60, asim=(1.2, .8), rugoso=.3,
        ojos=dict(alto=4.6, bajo=4.9, sube=.3, carga=1.3, pega=3.6), nariz=dict(sale=21, puente=1.0, giba=3.0, grueso=1.18, punta=9.0, aleta=20.5, torcida=3.4), boca=dict(medio=26, arriba=.85, abajo=1.15, baja=-.6), iris=c3(.215, .120, .055), ojera=.7, rubor=.9, sudor=1.0, barba=.45, barba_c=c3(.120, .085, .072), labio=c3(.345, .165, .135),
        cicatriz=((((24, 48), (40, -14)), 2.0, .75),), trazos=(([(24, 48), (40, -14)], 1.7, 1.0, .1, 9),), ceja=dict(col=c3(.046, .034, .030), g=1.5, ceno=.35, largo=1.25, claro=c3(.13, .10, .09)))
def nahla(p, ropa=None, llanto=None):
    """La ungüentera: cuarenta y cinco, la que cura a todos y no pudo con su hija. Los ojos grandes que ya lloraron lo que había, el kohl que nadie le limpió, la boca que se le fue para abajo."""
    return RS.cara(p, c3(.490, .342, .258), sexo=1.0, yn=-48, yb=-68, yc=-110.5, ancho=.965, quijada=.95, menton=.90, pomulo=1.4, hueco=.8, cachete=1.0, frente=1.0, ceno=-.8, hundido=.8, arruga=.34, bolsa=.85, surco=.38, oreja=.76, cuello=.80, asim=(.9, .7),
        ojos=dict(alto=5.0, bajo=5.3, sube=.4, baja=-2.6, pico=-.6, carga=.5, pega=4.8, globo=14.4), nariz=dict(sale=18, puente=1.4, giba=.9, grueso=.80, punta=6.2, aleta=14.4, cae=.8), boca=dict(medio=22, arriba=.92, abajo=1.05, baja=1.1), iris=c3(.265, .155, .085), ojera=1.5, rubor=.55, kohl=.80, pestanas=.9, lagrima=1.0, labio=c3(.390, .195, .170), extra=llanto,
        ceja=dict(col=c3(.052, .038, .036), g=.72, alza=.25, ceno=-.60, cae=.55, arco=1.1, claro=c3(.12, .09, .085)))
def cartografo(p, ropa=None):
    """El ciego: ochenta, la cara larga y seca como un odre vacío, los ojos de nube levantados hacia el calor de tu voz y la sonrisa del que encontró el camino con los dedos."""
    return RS.cara(p, c3(.470, .335, .250), yn=-52, yb=-73, yc=-120, ancho=.95, quijada=.92, menton=.94, craneo=.99, craneo_alto=1.0, frente=2, ceno=1.5, hundido=2.6, pomulo=2.8, hueco=3.4, cachete=-1, arruga=1.35, bolsa=1.15, surco=1.0, oreja=1.24, cuello=.80, tendones=1.2, nuez=1.2, asim=(1.2, .8), rugoso=.45,
        ojos=dict(alto=4.9, bajo=5.2, sube=-.8, carga=.8, pega=3.8), nariz=dict(sale=23.5, puente=2.6, giba=2.2, grueso=1.0, punta=7.6, aleta=17.4, cae=4.0), boca=dict(medio=26, arriba=.55, abajo=.72, baja=-1.6), iris=c3(.500, .560, .600), blanco=c3(.730, .720, .690), ciego=True, mira=(0, .10), ojera=.9, rubor=.7, manchas=1.0, venas=.5,
        ceja=dict(col=c3(.600, .590, .570), g=1.3, alza=.4, cae=.5, largo=1.85, claro=c3(.88, .87, .84), densa=.35), piel_pelo=bajo_pelo(c3(.400, .320, .260), .5))
# ================================================================ El Muelle de Kesh
def oya(p, ropa=None):
    """La capitana: cuarenta, los pómulos altos de su gente, la piel que el río no le pudo, los ojos que leen el agua y la boca que aprendió a dar órdenes sin gritar."""
    return RS.cara(p, c3(.372, .258, .196), sexo=.92, yn=-48, yb=-69.5, yc=-112.5, ancho=.99, quijada=.98, menton=.94, pomulo=3.0, cachete=1.0, hueco=.9, frente=-1.0, ceno=.2, hundido=.3, arruga=.18, bolsa=.28, surco=.30, oreja=.78, cuello=.82, tendones=.2, asim=(1.1, .8),
        ojos=dict(alto=5.2, bajo=5.0, sube=2.0, pico=.5, pega=4.6, globo=14.5), nariz=dict(sale=16.5, puente=-.6, giba=.2, grueso=.96, punta=7.3, aleta=18.0, cae=0), boca=dict(medio=24.5, arriba=1.20, abajo=1.30, baja=.2), iris=c3(.245, .135, .060), ojera=.6, rubor=.8, kohl=.30, pestanas=1.0, labio=c3(.300, .140, .118),
        ceja=dict(col=c3(.050, .036, .032), g=.78, alza=.45, arco=1.15, claro=c3(.12, .085, .070)), sudor=.25, piel_pelo=[(lambda q: zona_pelo(q, -9), c3(.060, .044, .038), .97)], tapado=lambda q: zona_pelo(q, -9))
def tlalli(p, ropa=None):
    """La yerbera: más vieja que el muelle. La cara de nuez, los pómulos anchos, la boca metida de quien perdió los dientes y no la risa, un ojo de nube y el otro que no se le escapa nada."""
    return RS.cara(p, c3(.440, .305, .228), sexo=.72, yn=-48, yb=-67.5, yc=-110.5, ancho=1.0, quijada=.96, menton=1.02, menton_sale=2.5, pomulo=3.6, hueco=3.2, cachete=-.5, papada=1.5, frente=.5, ceno=.2, hundido=1.4, arruga=1.45, bolsa=1.15, surco=1.0, oreja=1.14, cuello=.78, tendones=.8, asim=(1.3, 1.0), rugoso=.5,
        ojos=dict(alto=4.3, bajo=4.9, sube=-.4, carga=1.7, pega=3.7, globo=14.0), nariz=dict(sale=18, puente=.8, giba=1.2, grueso=1.06, punta=8.0, aleta=18.4, cae=1.6), boca=dict(medio=23.5, arriba=.50, abajo=.62, baja=-.9), iris=c3(.205, .115, .052), ciego='l', nube=(c3(.560, .610, .620), c3(.760, .765, .740)), ojera=.8, rubor=.9, manchas=.85,
        ceja=dict(col=c3(.56, .55, .53), g=.80, alza=.30, cae=.7, largo=1.5, densa=.45, claro=c3(.84, .83, .80)))
def jorun(p, ropa=None):
    """El remendón: cincuenta y pico, el que vino por oro y se quedó por la gente. Los cachetes colorados, la nariz de papa quemada por el sol de otros, las pecas, y los ojos celestes que se ríen antes que él."""
    return RS.cara(p, c3(.640, .470, .385), yn=-49, yb=-70, yc=-118, ancho=1.05, quijada=1.06, menton=1.05, papada=2.5, pomulo=2.4, cachete=4.2, frente=.5, ceno=1.3, hundido=.2, arruga=.66, bolsa=.80, surco=.66, oreja=1.06, cuello=1.18, asim=(1.3, .9), rugoso=.35,
        ojos=dict(alto=4.8, bajo=4.4, sube=.1, carga=.9, pega=3.8), nariz=dict(sale=20.5, puente=-.4, giba=.5, grueso=1.14, punta=9.8, aleta=20.0, cae=-.4, torcida=1.0), boca=dict(medio=26, arriba=.75, abajo=1.0, baja=-1.5), iris=c3(.260, .410, .500), ojera=.5, rubor=1.9, pecas=.8, sudor=.5,
        ceja=dict(col=ROJOS[1] * .8, g=1.3, alza=.5, arco=1.15, largo=1.35, claro=c3(.78, .70, .60)), piel_pelo=bajo_pelo(ROJOS[0], .75, sube=0))
def ixel(p, ropa=None):
    """El copista: cuarenta y cinco de estar sentado. La coronilla pelada por el sol, los anteojos de alambre, los ojos cansados de letra chica, la nuez que le sube cuando traga y la mancha de tinta que nadie le dice."""
    return RS.cara(p, c3(.655, .472, .385), yn=-50.5, yb=-71, yc=-117, ancho=.92, quijada=.89, menton=.88, frente=4, ceno=.3, hundido=1.8, pomulo=1.9, hueco=2.8, cachete=-1.2, arruga=.62, bolsa=1.0, surco=.55, oreja=1.24, orejas_fuera=3, cuello=.80, nuez=1.0, tendones=.5, asim=(1.1, .8), rugoso=.3,
        ojos=dict(alto=5.2, bajo=5.3, sube=-.8, pega=4.4), nariz=dict(sale=22.5, puente=1.6, giba=1.2, grueso=.80, punta=6.7, aleta=14.4, cae=1.4, torcida=-.6), boca=dict(medio=22, arriba=.62, abajo=.80, baja=.1), iris=c3(.260, .225, .140), ojera=1.2, rubor=1.1, barba=.50, barba_c=c3(.24, .195, .165), sudor=.3,
        ceja=dict(col=c3(.110, .080, .060), g=.82, alza=.75, ceno=-.15, arco=1.25, claro=c3(.27, .21, .17)))
def cerquillo(p, q):
    """Lo que le quedó alrededor de la coronilla: mechas cortas, sin peinar, que se paran encima de las orejas."""
    PE.mechones(p, q, 'pelo', lambda P, N: sm(-26, -14, P[:, 1]) * sm(44, 30, P[:, 1]) * sm(46, 30, P[:, 2]) * ((np.abs(P[:, 0]) > 50) | (P[:, 2] < -45)), lambda P: 27 + 6 * np.sin(P[:, 2] * .3), 5.6, (c3(.072, .052, .040), c3(.155, .115, .085), c3(.300, .235, .175)), sep=6.6, dado=7, n=5, sentido=lambda P, N: por_la_piel(abajo(P) + [0, .15, -.45], N, .45), cae=.28, pega=1.4, aire=5, rizo=2.0, vueltas=1.0, junta=.6, cada=5, revuelto=1.4, sombra=.8)
# ================================================================ El Fortín de Vel (2 ene 2027)
CENIZO = (c3(.430, .360, .250), c3(.730, .640, .475), c3(.930, .870, .720)); NIVEO = (c3(.560, .575, .605), c3(.860, .872, .890), c3(.990, .992, 1.0))
def peina_atras(juntos=()):
    """El pelo tirante para atrás: de la frente a la coronilla y de ahí a la nuca, donde se junta en `juntos` (las x de cada trenza, mm)."""
    def f(P, t):
        x, y, z = P.T; j = np.asarray(juntos or (0.0,), float); d = j[np.argmin(np.abs(x[:, None] - j[None]), 1)] - x; return u_(np.stack([d * .030 * sm(-35, -85, z) - .10 * np.sign(x) * sm(58, 74, np.abs(x)), np.interp(z, [-100, -70, -20, 40, 80], [-1.0, -.85, -.28, .02, .50]), np.interp(z, [-104, -82, -20, 80], [.10, -.45, -1.0, -.85])], 1))
    return f
def sigrun(p, ropa=None):
    """La jarla: cincuenta años de viento en contra. El hueso ancho de quien remó, los ojos claros con las ojeras de la que no duerme, la nariz y los cachetes que el frío dejó colorados para siempre, y una boca que manda sin abrirse."""
    q = RS.cara(p, c3(.640, .482, .402), sexo=.84, yn=-49, yb=-69.5, yc=-115.5, ancho=1.0, quijada=1.07, menton=1.04, menton_sale=1.0, papada=1.4, pomulo=3.0, hueco=2.6, cachete=-.8, frente=1.0, ceno=1.3, ceno_baja=.6, hundido=1.7, arruga=1.25, bolsa=1.20, surco=1.05, oreja=.94, cuello=.94, tendones=1.05, asim=(1.4, 1.1), rugoso=.45,
        ojos=dict(alto=4.2, bajo=5.1, sube=-.3, baja=-2.9, pico=-.5, carga=1.9, pega=3.8, globo=14.1), nariz=dict(sale=20, puente=1.8, giba=1.4, grueso=.94, punta=7.0, aleta=15.8, cae=.6, torcida=.9), boca=dict(medio=25, arriba=.54, abajo=.74, baja=1.5), iris=c3(.380, .500, .590), ojera=1.45, rubor=1.45, manchas=.75, venas=.35, pestanas=.30, labio=c3(.475, .305, .272),
        ceja=dict(col=c3(.430, .335, .215), g=.95, alza=.15, ceno=.20, arco=1.0, largo=1.1, claro=c3(.72, .62, .46)), piel_pelo=[(lambda q: zona_pelo(q, -6), CENIZO[1] * .80, .92)], cicatriz=((((-44, 20), (-50, 4), (-49, -14)), 1.5, .7),))
    at_ = peina_atras((-37.0, 0.0, 37.0)); PE.mechones(p, q, 'pelo', zona_pelo(q, -6), lambda P: np.interp(P[:, 2], [-95, -40, 30, 80], [58, 92, 138, 172]), 10.2, CENIZO, sep=9.2, dado=3, n=6, sentido=lambda P, N: por_la_piel(at_(P, 0), N, .08), hacia=at_, cae=.60, pega=2.2, aire=1.6, junta=.40, revuelto=.5, tope=190, sombra=1.0, canas=lambda P: .26 + .45 * np.exp(-((np.abs(P[:, 0]) - 50) / 16) ** 2) * sm(-10, 40, P[:, 2]), blanco=c3(.90, .89, .86)); return q
def vigdis(p, ropa=None):
    """La curandera: cuarenta y cinco que parecen más. La cara fina que se le fue quedando sin carne, los párpados gastados de no dormir, las cejas todavía castañas debajo del pelo que se le puso blanco en una noche, y una calma que no es calma."""
    q = RS.cara(p, c3(.690, .545, .470), sexo=1.0, yn=-48.5, yb=-68.5, yc=-112, ancho=.962, quijada=.94, menton=.90, pomulo=2.0, hueco=2.3, cachete=-.3, frente=1.2, ceno=-.6, hundido=1.5, arruga=.46, bolsa=.95, surco=.46, oreja=.80, cuello=.78, tendones=.5, asim=(1.0, .9), rugoso=.18,
        ojos=dict(alto=5.0, bajo=5.3, sube=-.5, baja=-2.9, pico=-.5, carga=.7, pega=4.5, globo=14.6), nariz=dict(sale=18, puente=.9, giba=.8, grueso=.78, punta=6.1, aleta=14.0, cae=.4, torcida=.4), boca=dict(medio=22, arriba=.80, abajo=.98, baja=.8), iris=c3(.300, .420, .470), ojera=1.35, rubor=1.35, pestanas=.55, labio=c3(.475, .315, .290), lagrima=.35,
        ceja=dict(col=c3(.300, .225, .155), g=.70, alza=.35, ceno=-.50, cae=.35, arco=1.05, claro=c3(.56, .50, .44), canas=.25), piel_pelo=[(lambda q: zona_pelo(q, 2), NIVEO[1] * .86, .92)])
    def co(P, t):                                                                                      # partido al medio: de la frente se va para los lados, y recién detrás de la sien cae (encima de la cara, nada)
        x, y, z = P.T; s = np.where(x >= 0, 1.0, -1.0); ax = np.abs(x); fr = sm(-25, 22, z) * sm(68, 54, ax); return u_(np.stack([s * (1.15 * fr + .30 * (1 - fr) * sm(60, 20, ax) * sm(40, 90, y)), -1.0 * (1 - fr) - .30 * fr, -.66 * fr - .40 * (1 - fr) * sm(30, 100, y) - .05], 1))
    PE.mechones(p, q, 'pelo', zona_pelo(q, 2), lambda P: np.interp(P[:, 2], [-95, -40, 20, 80], [205, 250, 275, 255]), 9.2, NIVEO, sep=10.4, dado=5, n=7, sentido=lambda P, N: por_la_piel(co(P, 0), N, .06), hacia=co, cae=.70, pega=2.6, aire=3, rizo=3.2, vueltas=1.5, junta=.55, cada=6, revuelto=1.3, debajo=ropa, tope=230, sombra=1.05, piso=.74, poca=(.36, 1.3, 6), pesos=lambda V, t, W0, P0: cae_al_pecho(p, q, V, W0)); return q
def hakon(p, ropa=None):
    """El viejo herrero: setenta y tantos. La cabeza de toro cansado, la frente surcada, las cejas como dos pedazos de nieve, la nariz ancha de respirar humo, chispas viejas en los cachetes y los ojos celestes de alguien que espera que se abra una puerta."""
    q = RS.cara(p, c3(.605, .462, .388), yn=-51, yb=-72.5, yc=-121, ancho=1.07, quijada=1.10, menton=1.08, papada=1.8, pomulo=3.0, hueco=1.2, cachete=1.0, frente=2.5, craneo=1.02, ceno=2.6, ceno_baja=1.0, hundido=1.8, arruga=1.25, bolsa=1.25, surco=.95, oreja=1.20, cuello=1.22, tendones=.5, asim=(1.4, 1.1), rugoso=.5,
        ojos=dict(alto=4.4, bajo=5.2, sube=-1.0, baja=-3.0, carga=1.9, pega=3.7), nariz=dict(sale=23, puente=1.8, giba=2.4, grueso=1.22, punta=9.6, aleta=20.5, cae=1.6, torcida=-1.8), boca=dict(medio=26, arriba=.60, abajo=.84, baja=1.2), iris=c3(.400, .520, .600), ojera=1.1, rubor=1.5, manchas=.9, venas=.4,
        ceja=dict(col=c3(.700, .695, .680), g=1.7, alza=-.1, ceno=.10, cae=.7, largo=2.1, arco=1.1, claro=c3(.97, .96, .94), densa=1.0), piel_pelo=bajo_pelo(c3(.560, .470, .420), .6, sube=3, patilla=10) + [(lambda q: zona_pelo(q, 8), NIVEO[1] * .84, .9)], extra=CV.ensucia(tizne=.30, ceniza=0, quema=(((.044, -.020, .070), n3(.012, .010, .014), .9), ((-.030, .050, .074), n3(.008, .007, .010), .8))))
    co = n3(0, 62, -34); ab = lambda P, t: u_(np.stack([.55 * np.sign(P[:, 0]) * sm(15, 60, np.abs(P[:, 0])) * sm(60, 10, P[:, 1]) + .5 * np.sign(P[:, 0]) * sm(6, 30, np.abs(P[:, 0])) * sm(50, 90, P[:, 1]), np.minimum(np.interp(P[:, 1], [-40, 40, 100], [-1.0, -.85, -.15]), -2.4 * sm(72, 92, np.hypot(P[:, 0], P[:, 2] + 14))), np.interp(P[:, 2], [-100, -30, 60], [-.15, -.55, -.85]) * sm(-70, 40, P[:, 1])], 1))
    PE.mechones(p, q, 'pelo', zona_pelo(q, 8), lambda P: np.interp(P[:, 2], [-95, -20, 60], [165, 190, 175]), 9.6, (NIVEO[0] * .96, NIVEO[1] * [1.0, .99, .965], NIVEO[2] * [1.0, .99, .97]), sep=10.4, dado=7, n=7, sentido=lambda P, N: por_la_piel(u_(P - co) * .25 + ab(P, 0), N, .16), hacia=ab, cae=.62, pega=3.0, aire=8, rizo=5.0, vueltas=1.5, junta=.62, cada=6, revuelto=1.6, debajo=ropa, tope=170, sombra=1.05, piso=.72, alma=(22, 10, 240)); return q
def helado(K, q, tg, N):
    """La piel del niño: nada de rojo. Cada tono, el mismo de hielo."""
    l = K @ n3(.30, .55, .15); H = mez(mez(mez(c3(.055, .062, .100), c3(.250, .300, .430), sm(.03, .19, l)), c3(.525, .595, .715), sm(.14, .48, l)), c3(.830, .885, .955), sm(.46, .90, l)); return np.where((tg == 3)[:, None], K, mez(K, H, .86 + 0 * l))
def nino_nieve(p, ropa=None):
    """El niño: siete años. La cara redonda, los ojos grandes que miran para otro lado, la boca chica que dice cosas que no son suyas, y la escarcha en las pestañas y en las cejas, que no se le derrite. No da miedo: da ganas de taparlo."""
    q = RS.cara(p, c3(.690, .715, .765), sexo=.95, yn=-29.5, yb=-41.5, yc=-67, ancho=1.075, quijada=1.03, menton=.82, frente=7, craneo=1.02, craneo_alto=1.0, ceno=-3.8, hundido=-1.8, pomulo=-2.6, cachete=10.0, papada=1.8, arruga=0, bolsa=.10, surco=0, oreja=.98, orejas_fuera=2.6, cuello=.48, asim=(.6, .3), rugoso=.03, filtro=.8,
        ojos=dict(alto=7.5, bajo=7.1, dentro=-13.8, fuera=13.6, baja=-1.6, sube=-.2, pico=0, pega=5.2, globo=15.6, pliegue=.35), nariz=dict(sale=5.0, puente=-4.2, giba=-2.2, grueso=.64, punta=5.9, aleta=11.2, cae=-3.4, torcida=0), boca=dict(medio=13.5, arriba=.95, abajo=1.10, baja=.1), iris=c3(.360, .540, .740), blanco=c3(.760, .800, .850), ojera=.10, rubor=.25, pestanas=.8, labio=c3(.430, .430, .560), extra=helado,
        ceja=dict(col=c3(.700, .740, .800), g=.72, alza=1.1, ceno=-.75, claro=c3(.97, .985, 1.0), largo=1.15), piel_pelo=[(lambda q: zona_pelo(q), NIVEO[1] * .84, .92)])
    for m in p.L:
        if m.nombre.startswith('pestanas'): m.C = np.tile(c3(.86, .91, .97), (len(m.V), 1))
    co = n3(-8, 96, -30); fu = lambda P: u_(P - co)
    PE.mechones(p, q, 'pelo', zona_pelo(q, -3), lambda P: np.interp(P[:, 2], [-90, 20, 75], [84, 74, 56]), 8.0, (NIVEO[0] * [.96, 1.0, 1.06], NIVEO[1], NIVEO[2]), sep=10.4, alma=(26, 9, 200), dado=6, n=6, sentido=lambda P, N: por_la_piel(fu(P) + [-.28, -.1, 0], N, .50), cae=.26, pega=2.5, aire=7, rizo=2.4, vueltas=.9, junta=.70, cada=5, revuelto=1.3, piso=.80, adentro=.18, sombra=1.15, M=(.34, 0, .24, .02)); return q
