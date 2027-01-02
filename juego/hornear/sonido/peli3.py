"""Los sonidos de la película del acto 3 (cierre_acto3.ts). El tambor es el mismo tronco de la ciudad (hundida3d.py) y el mismo toque de la Selva, largo y corto: se afloja, y se calla. Después, lo que se oye cuando por fin no suena: un pájaro que pica el cuero, el río que se
va, una mañana con goteras, una mecha, un pestillo, dos palos que se dejan, un banco, unas llaves. Y al final el frío: el aliento, un viento que no es de la selva, y unos pasos muy grandes, muy lejos.
    python juego/hornear/sonido/peli3.py      deja acto1/sonido/pe.bin y src/mundo3d/pe_banco.json.   SAL=<carpeta> guarda además cada uno en wav."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from hundida3d import *
def t_(d): return np.arange(int(d * SR)) / SR
def bom(r, i): # de cerca: el cuero enorme, el aire que empuja, las sogas que se quejan después
    return sala(mez((tronco(r, 47, 2.6), 0, 0), (tronco(r, 70, 1.0), .004, -8), (palma(r, .12), 0, -8), (sordo(r, 78, .3), 0, -5), (uno(env(bp(cruda(r, 1.1), 90, 380), .02, 2.4)), .01, -12), *[(modal(r, [U(r, 300, 460), U(r, 700, 950)], [.014, .008], .05, golpe=.5), .22 + n * .09 + U(r, 0, .03), -25 - n * 2) for n in range(5)]), 3.0, -11, 1300, .03)
def bom_corto(r, i): return sala(mez((tronco(r, 88, 1.1), 0, 0), (parche(r, 150, .3), 0, -9), (palma(r, .07), 0, -9)), 2.2, -13, 1500, .03)
def bom_lejos(r, i): # por la tierra: no tiene golpe, solo el empujón, y el agua que tiembla
    return sala(mez((lp(tronco(r, 47, 2.6), 105), .0, 0), (lp(cruda(r, 1.4), 60) * np.exp(-t_(1.4) / .4).astype(np.float32) * 2, .02, -8), (uno(env(bp(cruda(r, 1.2), 1500, 4200) * ronda(r, 1.2, 30), .25, 2)), .12, -30)), 3.4, -8, 300, .05)
def toc(r, i): # el pico en el cuero: el tambor más grande del mundo, apenas
    return sala(mez((modal(r, [1450, 2900], [.006, .004], .04, golpe=.6), 0, -4), (tronco(r, 62, .9), .002, -7), (parche(r, 128, .25), .002, -9)), 1.8, -13, 1500, .02)
def alitas(r, i): # cinco aletazos chicos
    d = .6; x = np.zeros(int(d * SR), np.float32)
    for n in range(9): k = int((.02 + n * .055 + U(r, 0, .006)) * SR); q = env(bp(cruda(r, .045), 700, 4800), .25, 1.4) * (1 - n * .08); q = q[:len(x) - k]; x[k:k + len(q)] += q.astype(np.float32)
    return sala(mez((uno(x), 0, 0)), 1.0, -18, 4000)
def silbo(f0, f1, d, vib=0.0): t = np.linspace(0, 1, int(d * SR)); f = f0 + (f1 - f0) * t + vib * np.sin(2 * np.pi * 26 * t * d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t) ** .7).astype(np.float32)
def pajaro(r, i): return sala(mez((silbo(3900, 5200, .07), 0, 0), (silbo(5300, 3600, .10), .075, -1), (silbo(4700, 5600, .05), .19, -4)), 1.6, -14, 6000)
def agua_va(r, i): # el agua que se retira sobre piedra: no cae, se arrastra, y atrás queda el burbujeo de las juntas
    d = 8.6; t = np.linspace(0, 1, int(d * SR)); e = np.minimum(1, t / .08) * np.maximum(0, 1 - t) ** .8; a = uno(bp(cruda(r, d), 420, 2600) * (.45 + .6 * ronda(r, d, 15))) * e; b = uno(bp(cruda(r, d), 3200, 9000) * ronda(r, d, 46) ** 1.5) * np.minimum(1, t / .2) * np.maximum(0, 1 - t) ** 1.3; g = [(burbuja(r, U(r, 480, 1500), U(r, .02, .06)), U(r, .8, d - .3), -14 - U(r, 0, 12)) for _ in range(54)]; return sala(mez((a.astype(np.float32), 0, 0), (b.astype(np.float32), 0, -8), *g), 1.6, -13, 4200)
def gotera(r): return (burbuja(r, U(r, 900, 2300), U(r, .03, .05)), -12 - U(r, 0, 10))
def manana(r, i): # una ciudad despertándose: goteras, pájaros lejos que se contestan, alguien que barre, una tos, nadie que grite
    d = 24.0; t = np.linspace(0, 1, int(d * SR)); base = uno(lp(bp(cruda(r, d), 120, 900), 900) * (.6 + .4 * ronda(r, d, 9))) * np.minimum(1, t / .12) * np.minimum(1, (1 - t) / .1); L = []
    for _ in range(38): x, g = gotera(r); L.append((x, U(r, .5, d - .3), g))
    for n in range(15): f = U(r, 2300, 3900); T0 = .8 + n * 1.5 + U(r, 0, .7); L += [(lp(silbo(f, f * U(r, 1.05, 1.3), U(r, .09, .16)), 4200), T0, -20 - U(r, 0, 9)), (lp(silbo(f * 1.2, f * .9, .12), 4200), T0 + .2, -22 - U(r, 0, 9))]
    for n in range(9): L.append((env(bp(cruda(r, .5), 1400, 5200) * ronda(r, .5, 12), .3, 1.2), 5.2 + n * 1.05 + U(r, 0, .1), -25))
    L += [(habla(r, 1.6, 150, .03, 1500, 2.6), 9.6, -27), (habla(r, 1.1, 232, .03, 1700, 3), 12.0, -29)]; return sala(mez((base.astype(np.float32), 0, -17), *L), 2.4, -9, 3600)
def sopla(r, i): # el aire entre los labios, y la mecha
    d = .55; t = np.linspace(0, 1, int(d * SR)); a = uno(bp(cruda(r, d), 500, 3800)) * np.minimum(1, t / .08) * np.maximum(0, 1 - t) ** 1.6; return sala(mez((a.astype(np.float32), 0, 0), (env(hp(cruda(r, .3), 4200), .05, 3), .10, -9), (chispas(r, .5, 9), .12, -17)), .8, -19, 4200)
def gozne(r, i): return sala(mez((cruje(r, 1.35, 21, 62, (410, 930, 1720)), 0, 0), (cruje(r, 1.1, 34, 18, (620, 1380, 2350)), .2, -8)), 1.0, -16, 2800)
def puerta(r, i): # encaja, y el pestillo de palo
    return sala(mez((sordo(r, 84, .26), 0, 0), (modal(r, [172, 391, 655], [.10, .06, .03], .4, golpe=.5, br=1500), 0, -3), (palo(r, 520), .16, -7), (palo(r, 410), .205, -9)), 1.5, -13, 2400, .03)
def palo_(r, i): return sala(mez((palo(r, [610, 540][i]), 0, -3), (parche(r, 118, .5), .002, 0), (palo(r, 760), .09, -14), (palo(r, 720), .14, -19)), 1.3, -14, 2400)
def banco(r, i): return sala(mez((sordo(r, 104, .18), 0, 0), (palo(r, 300), 0, -4), (sordo(r, 118, .16), .07, -4), (palo(r, 340), .07, -7), (roce(r, .2, 300, 1900, 9), .10, -17)), 1.1, -15, 2600)
def llaves(r, i): c = [(modal(r, [f, f * 2.41, f * 3.9], [.16, .07, .03], .5, golpe=.15), .0 + n * .034 + U(r, 0, .012), -4 - n * 1.6) for n, f in enumerate((2210, 2950, 1830, 3320, 2480))]; return sala(mez((palo(r, 420), 0, -7), *c), 1.1, -16, 6000)
def tela(r, i): d = 1.0; t = np.linspace(0, 1, int(d * SR)); return sala(mez((uno(bp(cruda(r, d), 160, 1700) * (.2 + ronda(r, d, 9) ** 2)) * np.sin(np.pi * t) ** .8).astype(np.float32) if False else ((uno(bp(cruda(r, d), 160, 1700) * (.2 + ronda(r, d, 9) ** 2)) * np.sin(np.pi * t) ** .8).astype(np.float32), 0, 0), (sordo(r, 72, .14), .42, -8)), .6, -20, 2200)
def nada(r, i): # donde había gente respirando deja de haber: el cuarto que queda. Se nota porque baja
    d = 4.2; t = np.linspace(0, 1, int(d * SR)); return sala(mez(((uno(lp(cruda(r, d), 220)) * np.minimum(1, t / .3) * np.maximum(0, 1 - t)).astype(np.float32), 0, -6), (burbuja(r, 1320, .05), 1.2, -8), (burbuja(r, 980, .05), 2.9, -11)), 3.0, -6, 1600)
def seca(r, i): d = 1.9; t = np.linspace(0, 1, int(d * SR)); return sala(mez(((uno(hp(cruda(r, d), 2600) * (.4 + .6 * ronda(r, d, 20))) * np.sin(np.pi * t) ** 1.2).astype(np.float32), 0, 0), *[(burbuja(r, U(r, 700, 2200), .03), U(r, 0, 1.2), -12 - n) for n in range(7)]), 1.2, -13, 5200)
def rio(r, i): # el río quieto, la barca que crujió una vez
    d = 13.5; t = np.linspace(0, 1, int(d * SR)); a = uno(bp(cruda(r, d), 200, 1100) * (.3 + .7 * ronda(r, d, 11))) * np.minimum(1, t / .08) * np.minimum(1, (1 - t) / .2); L = [(burbuja(r, U(r, 260, 700), U(r, .05, .1)), U(r, .2, 9), -10 - U(r, 0, 9)) for _ in range(22)]; return sala(mez((a.astype(np.float32), 0, -12), (cruje(r, .9, 16, 30, (260, 610, 1100)), 1.5, -9), (cruje(r, .5, 24, 15, (300, 700, 1200)), 6.1, -15), *L), 1.4, -13, 2600)
def aliento(r, i): d = 1.25; t = np.linspace(0, 1, int(d * SR)); return sala(mez(((uno(bp(cruda(r, d), 420, 2400)) * np.minimum(1, t / .22) * np.maximum(0, 1 - t) ** 1.5).astype(np.float32), 0, 0)), .5, -20, 3200)
def viento(r, i): # uno que no es de la selva: fino, parejo, con una nota que va y viene
    d = 11.0; t = np.linspace(0, 1, int(d * SR)); w = ronda(r, d, 7); e = np.minimum(1, t / .45) ** 1.6 * np.minimum(1, (1 - t) / .12); n = cruda(r, d); a = uno(bp(n, 240, 760) * (.3 + .7 * w)) * e; b = uno(bp(cruda(r, d), 1180, 1420) * w ** 2) * e; c = uno(bp(cruda(r, d), 640, 700) * ronda(r, d, 5) ** 2) * e; return sala(mez((a.astype(np.float32), 0, 0), (b.astype(np.float32), 0, -11), (c.astype(np.float32), 0, -6)), 2.6, -9, 2600)
def paso(r, i): # no es un cuero: no tiene nota ni rebote. Es peso. Nieve que se aprieta, hielo que se queja, y la tierra, que llega después
    d = 2.6; t = t_(d); baja = np.sin(2 * np.pi * np.cumsum(31 - 7 * np.minimum(1, t / .5)) / SR) * np.exp(-t / .62) * np.minimum(1, t / .018); k = uno(lp(cruda(r, d), 74)) * np.exp(-t / .5); q = uno(bp(cruda(r, .5), 300, 1500) * ronda(r, .5, 26) ** 2); return sala(mez((baja.astype(np.float32), 0, 0), (k.astype(np.float32), 0, -3), (env(lp(q, 900), .12, 1.6), .03, -15), (cruje(r, 1.3, 9, 5, (210, 470, 880)), .28, -17)), 4.6, -6, 420, .07)
def campana(r, i): return sala(mez((modal(r, [392, 786, 941, 1180, 1568, 2110], [3.6, 2.4, 1.9, 1.3, .8, .4], 5.0, amps=[1, .5, .45, .25, .14, .06], golpe=.0), .06, 0)) if True else None, 2.4, -12, 3800)
def apaga2(r, i): d = .7; t = np.linspace(0, 1, int(d * SR)); return sala(mez(((uno(hp(cruda(r, d), 3000)) * np.minimum(1, t / .02) * np.maximum(0, 1 - t) ** 3.4).astype(np.float32), 0, 0), (burbuja(r, 900, .05), .02, -9)), .8, -16, 6000)
if __name__ == '__main__':
    B, b, SAL, med = {}, bytearray(), os.environ.get('SAL'), {}
    for id, f, n, nv in (('bom', bom, 1, -9), ('bom_corto', bom_corto, 1, -13), ('bom_lejos', bom_lejos, 2, -12), ('toc', toc, 2, -22), ('alitas', alitas, 1, -27), ('pajaro', pajaro, 1, -24), ('agua_va', agua_va, 1, -20), ('manana', manana, 1, -24), ('sopla', sopla, 1, -21), ('gozne', gozne, 1, -25), ('puerta', puerta, 1, -16), ('palo', palo_, 2, -19), ('banco', banco, 1, -18), ('llaves', llaves, 1, -22), ('tela', tela, 2, -25), ('nada', nada, 1, -27), ('seca', seca, 1, -27), ('rio', rio, 1, -25), ('aliento', aliento, 2, -28), ('viento', viento, 1, -22), ('paso', paso, 2, -9), ('campana', campana, 1, -24), ('apaga', apaga2, 1, -27)):
        for i in range(n):
            x = listo(f(azar(f'pe{id}{i}'), i), nv, fin=.25 if id[:3] in ('bom', 'pas', 'cam') else .08); q = mp3(x); B.setdefault('pe3_' + id, []).append([len(b), len(q), round(len(x) / SR, 3)]); b += q; med.setdefault(id, []).append(fuerza(x))
            if SAL: from scipy.io import wavfile; os.makedirs(SAL, exist_ok=True); wavfile.write(f'{SAL}/pe3_{id}_{i}.wav', SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
    open(AQ + 'acto1/sonido/pe.bin', 'wb').write(b); json.dump(B, open(AQ + 'src/mundo3d/pe_banco.json', 'w'), separators=(',', ':')); print(len(b) // 1024, 'KB', sum(len(v) for v in B.values()), 'tomas'); print('fuerza:', {k: round(float(np.mean(v)), 1) for k, v in med.items()}); print('segundos:', {k: [q[2] for q in v] for k, v in B.items()})
