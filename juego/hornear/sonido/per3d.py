"""El personaje, subir de nivel y caer (1 ene 2027): la cera que sube y chorrea, la mecha que se aviva, el dedo en la cera, la losa que se da vuelta, el soplo que apaga, la Marca que prende y la Marca que susurra. No baja nada: todo por código, con las
mismas piezas del inventario (inv3d.py), y medido contra la pelea.
  python juego/hornear/sonido/per3d.py      escribe juego/acto1/sonido/per.bin y juego/src/mundo3d/per_banco.json (y los wav en $SAL si se pide)"""
from inv3d import *
def env(x, a, c=1.0): t = np.linspace(0, 1, len(x)); return (x * (np.minimum(1, t / a) * np.maximum(0, 1 - t) ** c)).astype(np.float32)
def sube(r, i): # la cera tibia que crece: tres borbotones que suben de tono, un roce blando y la gota que llega abajo
    f = [190, 215, 176][i]; return sala(mez(*[(burbuja(r, f * (1 + .22 * k) * U(r, .95, 1.06), .075), .05 * k + U(r, 0, .012), -2 - k) for k in range(3)], (env(lp(roce(r, .30, 160, 1100, 7, .1, .2), 950), .2, 1.2), 0, -5), (burbuja(r, f * 2.3, .035), .27 + U(r, 0, .04), -7), (sordo(r, 150, .06), .285, -10)), .4, -20, 2000)
def mecha(r, i): return sala(mez((prende(r, [1, 1.15, .9][i]), 0, 0), (env(lp(cruda(r, .42), 620), .08, 2.2), .02, -5), (chispas(r, .4, 9, 2100, 7000), .04, -9)), .5, -18, 2400)
def roza(r, i): return mez((env(lp(roce(r, .085, 320, 1700, 4, .1, .2), 1500), .25, 1.4), 0, 0), (sordo(r, [228, 210, 246][i], .045), .004, -5))
def vuelta(r, i): # pesa: cruje al soltarse, gruñe mientras gira, y cae en su sitio con su arenilla
    return sala(mez((sordo(r, [118, 110][i], .09), 0, -5), (losa(r, .30, [.85, .78][i]), .02, 0), (env(lp(cruda(r, .30), 420), .5, 1), .03, -7), (sordo(r, [84, 78][i], .20), .305, 2), (chispas(r, .45, 20, 900, 4200), .31, -12)), .9, -16, 2200)
def apaga(r, i): # un soplo corto, la llama que se corta y el hilo de la mecha
    so = env(bp(cruda(r, .26), 380, 2300), .22, .9); hi = env(bp(cruda(r, 1.25), 2600, 6800), .02, 2.6) * .5; return sala(mez((so / (np.abs(so).max() + 1e-9), 0, 0), (env(lp(cruda(r, .2), 300), .4, 1), .10, -3), (hi / (np.abs(hi).max() + 1e-9), .22, -11), (chispas(r, .9, 7, 2400, 6600), .26, -14), (seno(58, 41, 1.1) * np.linspace(1, 0, int(1.1 * SR)).astype(np.float32) ** 1.6, .20, -9)), 1.5, -13, 2000)
def prende_marca(r, i): # un latido, la brasa que sube y la llama que agarra
    su0 = env(bp(cruda(r, .34), 220, 900), .85, .35); return sala(mez((sordo(r, 62, .22), 0, 0), (su0 / (np.abs(su0).max() + 1e-9), .03, -7), (prende(r, [.9, 1][i]), .29, 1), (env(lp(cruda(r, .85), 720), .06, 1.9), .30, -3), (chispas(r, 1.0, 20, 1700, 6600), .32, -9), (seno(66, 99, .9) * np.sin(np.linspace(0, np.pi, int(.9 * SR))).astype(np.float32), .26, -6)), 1.3, -14, 2400)
def susurro(r, i): # una voz sin voz: aire por una boca que cambia de forma, en dos o tres golpes de sílaba
    d = [1.05, .95, 1.15][i]; n = int(d * SR); x = cruda(r, d); t = np.linspace(0, 1, n); S = [[.06, .30, .52], [.05, .34, .70], [.08, .27, .46, .74]][i]; y = np.zeros(n, np.float32); V = [(520, 1180, 2500), (340, 2050, 2900), (640, 1020, 2450), (400, 880, 2300)]
    for k, a in enumerate(S): e = np.exp(-((t - a - .07) / .062) ** 2).astype(np.float32); F1, F2, F3 = V[(k + i) % 4]; y += e * (bp(x, F1 * .82, F1 * 1.22) * 1.2 + bp(x, F2 * .88, F2 * 1.14) * 1.5 + bp(x, F3 * .92, F3 * 1.10) * .9)[:n]; s = np.exp(-((t - a + .012) / .020) ** 2).astype(np.float32); y += s * bp(x, 4300, 8200)[:n] * .75
    return sala(mez((y / (np.abs(y).max() + 1e-9), 0, 0), (seno(49, 46, d) * np.sin(np.linspace(0, np.pi, n)).astype(np.float32), 0, -12)), 1.6, -9, 3400)
def aviva(r, i): # todas las llamas de golpe, una detrás de otra, y el aire que se llevan
    w = env(lp(cruda(r, .95), 540), .10, 1.7); return sala(mez((w / (np.abs(w).max() + 1e-9), 0, 0), *[(prende(r, U(r, .8, 1.3)), .035 * k + U(r, 0, .02), -3 - k * .8) for k in range(5)], (chispas(r, .9, 22, 1600, 7000), .05, -8), (seno(72, 108, .8) * np.sin(np.linspace(0, np.pi, int(.8 * SR))).astype(np.float32), .02, -5)), 1.1, -14, 2400)
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('sube', sube, 3, -24.5), ('mecha', mecha, 3, -24), ('roza', roza, 3, -30), ('vuelta', vuelta, 2, -21), ('apaga', apaga, 2, -21), ('prende', prende_marca, 2, -19.5), ('susurro', susurro, 3, -23.5), ('aviva', aviva, 2, -20.5)):
        for i in range(n):
            x = listo(f(azar(f'per{id}{i}'), i), nv, fin=.06); q = mp3(x); B.setdefault('per3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/per3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/per.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/per_banco.json', 'w'), separators=(',', ':')); pelea = {k: round(float(np.mean([fuerza(toma(k, i) * 1.0) for i in range(len(F[k][1]))])), 1) for k in ('golpe_carne', 'golpe_metal', 'tajo')}
    print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza (dB con oído):', {k: round(float(np.mean(v)), 1) for k, v in med.items()}, 'pelea a pico 1:', pelea); print('segundos:', {k: [q[2] for q in v] for k, v in B.items()})
