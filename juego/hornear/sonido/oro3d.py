"""El oro y los cofres del 3D (29 dic 2026, Rick: "arregla de una el oro, su animación, cofres y su sonido"). Monedas de verdad: se cortan una por una de grabaciones CC0 (los mismos paquetes
de fabrica.py, CREDITOS.md) y cada toma se arma como cae la plata: pega, rebota cada vez más seguido y alguna rueda de canto y tiembla hasta acostarse. Los tres cofres suenan distinto:
madera y soga, hierro y cerrojo, y el noble con su mecanismo. Los tiempos son los de la tapa (cofre3d.ts: TAPA).
  CC0=/tmp/cc0 python3 juego/hornear/sonido/oro3d.py      escribe juego/acto1/sonido/oro.bin y juego/src/mundo3d/oro_banco.json (y los wav en /tmp/requiem-pruebas/sonidos/oro3d)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fabrica import *
from fabrica import R as _viejo
import fabrica
R = {}
def ef(id, n):
    def d(f): R[id] = (f, n); return f
    return d
_M = None
def monedas():
    """Cada moneda suelta que hay en las grabaciones: el golpe y su timbre, hasta que entra la siguiente."""
    global _M
    if _M is None:
        _M = []
        for k in ('coin3', 'coin2', 'coin.wav', 'item_coins_01', 'item_coins_02', 'item_coins_03', 'item_coins_04', 'handleCoins2'):
            x = hp(G(k), 1500); e = lp(np.abs(x), 160); d = np.diff(e, prepend=0); u = d.max() * .3; i = 0
            while i < len(x) - int(.05 * SR):
                if d[i] > u:
                    j = max(0, i + int(np.argmax(d[i:i + 300])) - 90); s = x[j:j + int(.15 * SR)]; n = j + int(.045 * SR); m = d[n:j + int(.15 * SR)]
                    if len(m) and m.max() > u: s = s[:int(.045 * SR) + int(np.argmax(m > u))]
                    if len(s) > .05 * SR: _M.append(fun(s / (np.abs(s).max() + 1e-9), .0004, .03))
                    i = j + int(.05 * SR)
                else: i += 40
    return _M
def moneda(r, k=1.0): m = monedas(); return tono(m[int(r.integers(len(m)))], k * U(r, .86, 1.16))
def rebota(r, t, v=1.0, k=1.0, n=5):
    """Una moneda que cae: pega, y cada rebote llega antes y más bajo."""
    c, h = [], U(r, .13, .22) * v; q = moneda(r, k)
    for i in range(n): c.append((tono(q, 1 + i * .015), t, -i * U(r, 3.0, 4.6) - (1 - v) * 9)); t += h; h *= U(r, .46, .66)
    return c
def rueda(r, t, d=.7, k=1.0):
    """La que rueda de canto y tiembla hasta acostarse: los golpes se aprietan y de pronto se calla."""
    c, q, f = [], moneda(r, k * 1.05), t + d
    while f - t > .008: c.append((tono(corta(q, .035, .02), 1 + .25 * (1 - (f - t) / d)), t, -13 + 5 * (1 - (f - t) / d))); t += max(.0085, .062 * ((f - t) / d) ** .62)
    c.append((q, t, -9)); return c
bolsa = lambda r, k: lp(tono(G('dropLeather'), k), 1100)
@ef('oro3_cae', 5)
def _(r, i):
    c = []
    for q in range(serie(i, 3, 4, 5, 4, 3)): c += rebota(r, q * U(r, .03, .07), U(r, .75, 1), 1, 4)
    if i in (1, 3): c += rueda(r, .3, U(r, .5, .75))
    return listo(sala(mez(*c), .45, -19), -23, v=.06, fin=.06)
@ef('oro3_lluvia', 4)
def _(r, i):
    c = [(tono(G(serie(i, 'item_coins_04', 'handleCoins.', 'item_coins_04', 'item_coins_02')), U(r, .84, .95)), .02, -5)]
    for q in range(serie(i, 15, 18, 13, 20)): c += rebota(r, .62 * U(r, 0, 1) ** 1.35, U(r, .6, 1), U(r, .9, 1.04), 4)
    c += rueda(r, .62, U(r, .7, .95), .94) + (rueda(r, .85, .6, 1.08) if i % 2 else []); c.append((lp(golpe(r, i, 1.1), 480), 0, -15)); return listo(sala(mez(*c), .7, -17), -19.5, fin=.1)
@ef('oro3_junta', 6)
def _(r, i): # el puñado: suben apretándose y caen en el cuero
    n = serie(i, 5, 6, 5, 7, 6, 4); c = [(moneda(r, .92 + .05 * q), .155 * (q / n) ** .8, -7 + q * .8) for q in range(n)]; return listo(mez((bolsa(r, U(r, 1.05, 1.3)), .13, -7), (tono(corta(G(serie(i, 'handleCoins2', 'item_coins_01', 'handleCoins2')), .26, .1), U(r, 1.0, 1.12)), .05, -3), (moneda(r, 1.2), .185, -2), *c), -21, v=.06, fin=.06)
@ef('oro3_junta_mucho', 4)
def _(r, i):
    n = 17; c = [(moneda(r, .84 + .024 * q + U(r, -.03, .03)), .46 * (q / n) ** .75, -8 + q * .34) for q in range(n)]; return listo(sala(mez((tono(G(serie(i, 'item_coins_04', 'handleCoins.')), .96), 0, -3), (bolsa(r, .82), .40, -3), (lp(golpe(r, i, .9), 380), .41, -10), (moneda(r, 1.28), .5, -2), *c), .5, -20), -19, fin=.1)
def oro_dentro(r, t, n, g): return [(x, q, d + g) for _ in range(n) for x, q, d in rebota(r, t + U(r, 0, .2), U(r, .5, .8), .92, 3)]
@ef('cofre3_madera', 4)
def _(r, i): # la aldaba, la soga y la madera que cede, la tapa que da contra el tope (.60) y vuelve un poco (.74)
    return listo(sala(mez((tono(G('metalLatch'), serie(i, .72, .78, .68, .75)), 0, -3), (lp(tono(G('wood_hit_08'), .8), 1500), .02, -7), (tono(G('wood_squeak_0%d' % (i % 2 + 1)), U(r, .68, .8)), .10, -5), (tono(hasta(G(serie(i, 'creak1', 'creak3', 'creak2', 'creak3')), .62), U(r, .74, .86)), .13, -2),
        (lp(tono(G(serie(i, 'wood_slam_02', 'wood_slam_03', 'wood_slam_04', 'wood_slam_02')), .74), 2600), .59, 0), (lp(tono(G('wood_slam_01'), .85), 1800), .735, -9), (sub(96, 48, .3, .1), .59, -7), *oro_dentro(r, .62, 4, -11)), .8, -16), -18, fin=.12)
@ef('cofre3_hierro', 4)
def _(r, i): # el cerrojo que corre, el gozne que se queja, la tapa de hierro contra el tope (.74)
    return listo(sala(mez((tono(G('lock_open_01'), serie(i, .70, .76, .66, .73)), 0, -2), (tono(G('metal_slam_01'), .72), .14, -7), (tono(hasta(G(serie(i, 'creak2', 'creak1', 'creak2', 'creak3')), .8), U(r, .5, .58)), .18, -1), (hp(tono(G('metal-ringing'), .42), 160), .22, -17), (tono(G('chain_0%d' % (i % 2 + 1)), .8), .26, -13),
        (lp(tono(G(serie(i, 'slam_02', 'slam_06', 'slam_03', 'slam_02')), .72), 1700), .73, 0), (tono(G(serie(i, 'bfh1_metal_hit_02', 'bfh1_metal_hit_05', 'metal_hit_03', 'bfh1_metal_hit_03')), .55), .735, -6), (lp(tono(G('metal_slam_01'), .6), 2400), .90, -11), (sub(82, 36, .5, .14), .73, -4), *oro_dentro(r, .78, 6, -11)), 1.1, -14, 3000), -17, fin=.2)
@ef('cofre3_noble', 3)
def _(r, i): # la llave da la vuelta, tres pasadores que caen, la tapa pesada que sube y se asienta (.92), y el oro que se acomoda
    f = serie(i, 146.8, 164.8, 130.8); return listo(sala(mez((tono(G('key_open_0%d' % (i % 2 + 1)), .8), 0, -4), *[(tono(G(serie(k + i, 'metalLatch', 'lock_01', 'lock_03')), .62 + k * .05), .16 + k * .085, -4 + k) for k in range(3)], (lp(tono(hasta(G(serie(i, 'creak2', 'creak1', 'creak2')), .9), U(r, .44, .5)), 2600), .36, -4),
        (coro(r, [50 + serie(i, 0, 2, -2), 57 + serie(i, 0, 2, -2), 62 + serie(i, 0, 2, -2)], 2.0, 'a'), .5, -13), (campana(r, f * 2, 2.2, .5), .92, -9), (campana(r, f * 2.997, 1.6, .4), 1.0, -14), (lp(tono(G('slam_02'), .6), 1300), .91, -1), (lp(tono(G('wood_slam_03'), .62), 2000), .915, -5), (sub(70, 32, .7, .2), .91, -3), *oro_dentro(r, .96, 9, -10), *[(x, t, g - 9) for x, t, g in rueda(r, 1.25, .7)]), 1.7, -12, 3400), -16.5, fin=.35)
if __name__ == '__main__':
    fabrica.R.clear(); fabrica.R.update({k: (f, n, 'oro', {}) for k, (f, n) in R.items()}); B = {}; b = bytearray(); AQ = os.path.dirname(os.path.abspath(__file__)) + '/../../'
    for id in R:
        _, g, o = hornea(id)[:3]; L = []
        for q in o: L.append([len(b), len(q[0]), round(float(q[1]), 3)]); b += q[0]
        B[id] = L; print(f'{id:18s}', ' '.join(f'{q[1]:.2f}s/{q[3]:.1f}' for q in o))
    os.makedirs(AQ + 'acto1/sonido', exist_ok=True); open(AQ + 'acto1/sonido/oro.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/oro_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', len(monedas()), 'monedas sueltas')
