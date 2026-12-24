"""La música y los golpes de la intro (24 dic 2026, Rick: "Intro video está flojo amigo... la pantalla intro que sabes que es lo que engancha"). Cada toma de ui/peli_intro.ts trae su pista,
escrita para lo que se ve en ella: la orquesta del juego (orquesta.py, instrumentos grabados CC0), los golpes de la fábrica y las grabaciones CC0. Los golpes que tienen que caer justo van
sueltos (el yunque, la caída, la Marca, cada corte) y lo demás es una sola pista por toma.
  El tema es uno solo, el del Réquiem (audio/partitura.ts, tema 1: la si♭ la fa sol fa re): lo toca una flauta en el valle, lo cantan las siete voces para dormir la brasa, lo canta Vesperio para
  llamarla, y al final lo gritan los trombones.
  AGREGA=1 CC0=/tmp/cc0 python3 juego/hornear/sonido/fabrica.py in_invierno,in_sed,...     (se suman al banco en su grupo, `intro`, que se baja aparte: ver banco.ts)"""
import os, sys, json, subprocess, functools, numpy as np
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
import fabrica as F
from fabrica import U, serie, coro, campana, quema, crepita, ruge, sub, soplo, crujido, LARGO, RAPIDO
R = {}
def ef(id, n=1): return lambda f: R.__setitem__(id, (f, n, 'intro', {})) or f
ORQ = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../../public_prueba/mov/extra/audio/orquesta')
@functools.lru_cache(1)
def _ficha(): return json.load(open(ORQ + '/orquesta.json'))['i']
@functools.lru_cache(600)
def _toma(inst, k):
    """Una nota del instrumento ya horneado (mp3), sin el silencio que le pone el mp3 adelante, y su bucle en segundos."""
    m, off, lar, d, a, b = _ficha()[inst][k]
    with open(f'{ORQ}/{inst}.bin', 'rb') as f: f.seek(off); x = f.read(lar)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=x, capture_output=True).stdout, np.float32).copy(); i = int(np.argmax(np.abs(y) > .004)); y = y[max(0, min(i, int(.06 * SR)) - 40):]
    return y / (np.sqrt((y ** 2).mean()) * 5 + 1e-9), m, a, b
def nota(inst, m, d, at=.03, rel=.35, forma=None):
    """La nota `m` (midi) durante `d` segundos: la grabación más cercana corrida de tono, dando vueltas en su bucle si no alcanza. `forma`: [(segundo, volumen)...]."""
    L = _ficha()[inst]; k = min(range(len(L)), key=lambda i: abs(L[i][0] - m)); y, m0, a, b = _toma(inst, k); r = 2 ** ((m - m0) / 12); n = int((d + rel) * r * SR) + 64
    if len(y) < n and b:
        A, Bb = int(a * SR), min(int(b * SR), len(y)); x = min(int(.22 * SR), (Bb - A) // 3); w = np.linspace(0, np.pi / 2, x); z = y[:Bb]
        while len(z) < n: t = y[A - x:Bb]; z = np.concatenate([z[:-x], z[-x:] * np.cos(w) + t[:x] * np.sin(w), t[x:]])
        y = z
    y = tono(y[:n].astype(np.float32), r); y = y[:int((d + rel) * SR)]; t = np.arange(len(y)) / SR; e = np.clip(t / max(at, 1e-3), 0, 1) * np.clip((d + rel - t) / max(rel, 1e-3), 0, 1) ** 1.3
    if forma: e = e * np.interp(t, *zip(*forma))
    return (y * e).astype(np.float32)
def golpe(n): L = _ficha()['golpes']; k = [q[0] for q in L].index(n); m, off, lar, *_ = L[k]; return _suelto(off, lar)
@functools.lru_cache(60)
def _suelto(off, lar):
    with open(f'{ORQ}/golpes.bin', 'rb') as f: f.seek(off); x = f.read(lar)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=x, capture_output=True).stdout, np.float32).copy(); i = int(np.argmax(np.abs(y) > np.abs(y).max() * .05)); return y[max(0, i - 60):] / (np.abs(y).max() + 1e-9)
def acorde(inst, notas, d, g=0.0, **o): return [(nota(inst, m, d, **o), 0, g - 3 * np.log2(len(notas))) for m in notas]
def en(t, capas, g=0.0): return [(x, t + u, v + g) for x, u, v in capas]
def linea(inst, notas, t0, paso, g=0.0, leg=.10, **o):
    """Una melodía: [(midi, corcheas)...]."""
    r, t = [], t0
    for m, l in notas:
        if m is not None: r.append((nota(inst, m, l * paso + leg, **{'at': .05, 'rel': .22, **o}), t, g))
        t += l * paso
    return r
def crece(x, a=-26.0, c=2.0): t = np.linspace(0, 1, len(x)); return (x * db(a * (1 - t ** c))).astype(np.float32)
def aire(r, d, k='wind1.wav', t0=3.0, tn=1.0, a=60, b=5200, rach=5):
    """Viento de verdad, a rachas."""
    x = G(k, t0, t0 + d * tn + .3); x = tono(x, tn); x = np.pad(x, (0, max(0, int(d * SR) - len(x))))[:int(d * SR)]; x = lp(hp(x, a), b); q = np.sqrt(uniform_filter1d(x.astype(np.float64) ** 2, int(.8 * SR)) + 1e-6).astype(np.float32); x = x / q * .16
    return fun((x * np.interp(np.arange(len(x)) / SR, np.linspace(0, d, rach + 2), .45 + .55 * r.random(rach + 2))).astype(np.float32), .35, .8)
def lumbre(r, d):
    """Fuego que no se acaba: la fogata grabada en pedazos que se funden uno en otro."""
    x = G('fire-1_0'); n = int(d * SR); y = np.zeros(n + SR * 4, np.float32); w = int(2.4 * SR); p = int(1.7 * SR); v = np.minimum(1, np.minimum(np.arange(w), np.arange(w)[::-1]) / (w - p)); i = 0
    while i < n: j = int(r.uniform(0, len(x) - w - 1)); y[i:i + w] += x[j:j + w] * np.sin(v * np.pi / 2).astype(np.float32); i += p
    y = hp(y[:n], 420); return fun(y / (np.abs(y).max() + 1e-9), .03, min(.8, d * .3))
def baja(r, d, f0, f1, an=.5):
    """Algo que cae del cielo: ruido y un tono sucio que bajan juntos y se acercan."""
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = f0 * (f1 / f0) ** (u ** 1.3); w = r.standard_normal(n).astype(np.float32); y = np.zeros(n, np.float32); paso = 1024; z = np.zeros(2)
    from scipy import signal
    zi = None
    for i in range(0, n, paso):
        c = f[min(n - 1, i)]; so = signal.butter(2, np.clip([c * (1 - an * .5) / (SR / 2), c * (1 + an) / (SR / 2)], 1e-4, .98), 'band', output='sos'); zi = np.zeros((so.shape[0], 2)) if zi is None else zi; y[i:i + paso], zi = signal.sosfilt(so, w[i:i + paso], zi=zi)
    ph = np.cumsum(f * .5) / SR; y = y / (np.abs(y).max() + 1e-9) + .25 * sat(np.sin(2 * np.pi * ph) + .5 * np.sin(2 * np.pi * ph * 1.007), 3); return fun((y * (.06 + .94 * u ** 2.2)).astype(np.float32), .1, .02)
def chupa(d, f=500): # (el aire que se va antes de un golpe)
    x = tono(golpe('gong_m'), 1.3)[:int(d * SR)]; x = np.pad(x, (0, max(0, int(d * SR) - len(x)))); return fun(hp(al_reves(cae(x, d * .42)), f), .02, .004)
def pista(x, nivel=-15, techo=-1.4, seg=2.2, eco=-13, brillo=3800, d=None):
    """El final de una pista: la sala, un pelo de cinta y el volumen. No le quita nada adelante (los tiempos quedan donde se escribieron)."""
    x = sala(hp(x, 30), seg, eco, brillo); x = sat(x / (np.abs(x).max() + 1e-9), 1.15)
    if d: x = fun(x[:int(d * SR)], 0, min(1.6, d * .3))
    x = fun(x, .004, .3); f = fuerza(x, .4); x = topa(x * db(nivel - f), techo); x[:int(.02 * SR)] += .008 * np.sin(np.arange(int(.02 * SR)) * .35) * np.hanning(int(.02 * SR)); return x
RE, LA, SIb = 38, 45, 46
TEMA = [(69, 3), (70, 1), (69, 2), (65, 2), (67, 2), (65, 2), (62, 5)]                # la si♭ la fa sol fa re
sube12 = lambda l, k=12: [(None if m is None else m + k, d) for m, d in l]

# ------------------------------------------------------------------ 1. el valle (8,8 s): la nana en una flauta, el viento que crece, y la cara (rayos en 6,77 y 7,02)
@ef('in_invierno')
def _(r, i):
    c = [(aire(r, 10.4, 'wind1.wav', 4, .92), 0, -9), (crece(aire(r, 7.2, 'storm_arwen', 9, 1.0, 90, 6500, 7), -22, 1.6), 1.6, -5)]
    c += [(nota('contrabajo', RE, 6.6, at=1.8, rel=1.6), .1, -9), (nota('chelos', 50, 4.6, at=1.6, rel=1.4), .5, -14), (nota('chelos', 57, 4.6, at=1.8, rel=1.4), .7, -17)]
    c += linea('flauta', sube12(TEMA), .75, .215, -6, at=.06, rel=.4) + linea('arpa', [(50, 4), (57, 4), (53, 4), (50, 5)], .75, .215, -13)
    c += [(campana(r, 587.3, 2.2, .5), .55, -20), (campana(r, 587.3, 2.4, .5), 2.5, -22)]                                    # la campanita de la capilla
    c += [(crece(nota('tremolo_bajo', m, 3.9, at=1.2, rel=.5), -20), 2.9, g) for m, g in ((38, -8), (39, -13), (45, -11))]
    c += [(crece(nota('coro_u', m, 3.6, at=1.4, rel=1.8), -18, 1.4), 3.4, g) for m, g in ((50, -9), (57, -10), (62, -11))]
    c += [(chupa(1.0, 300), 5.74, -10)]
    for t, g in ((6.77, 0), (7.02, -5)): c += [(hp(cae(tono(G('rain-thunder', 21.3, 27.5), .82), 1.2, .5), 40), t, 0 + g), (sub(70, 24, 1.6, .6), t, -4 + g)]
    c += en(6.80, [(golpe('gong_m'), 0, -8), (tono(golpe('bombo_f'), .8), 0, -5)] + acorde('coro_a', (50, 57, 62, 65), 2.0, -4, at=.12, rel=1.5) + acorde('trombones', (38, 45), 1.9, -5, at=.10, rel=1.3) + acorde('contrabajo', (38,), 2.2, -4, at=.05, rel=1.2))
    return pista(mez(*c), -16.5, seg=3.0, eco=-12, d=10.6)

# ------------------------------------------------------------------ 2. la sed (6,6 s): se raja en 0,33, el fuego baja, cae desde 1,75 y pega en 4,09 (el golpe va suelto)
@ef('in_sed')
def _(r, i):
    c = [(tono(G('bfh1_rock_breaking_02'), .55), .30, -5), (tono(G('wood_cracking_03'), .42), .33, -6), (sub(64, 30, 1.2, .5), .33, -5), (hp(tono(G('GhostMoan05.wav'), .5), 60), .5, -10)]
    c += [(crece(lumbre(r, 3.7), -14, 1), .4, -9), (crepita(r, 3.6, 60), .4, -15), (ruge(r, 3.7, 60, 460, 6), .4, -9), (tono(G('flame_0'), .5), .62, -8)]
    c += [(crece(nota('tremolo_bajo', m, 3.5, at=.4, rel=.1), -16), .5, g) for m, g in ((38, -5), (39, -8), (45, -9))] + [(crece(nota('tremolo', m, 2.6, at=.4, rel=.08), -22), 1.42, g) for m, g in ((62, -8), (63, -9), (69, -10))]
    c += [(crece(nota('trombones', m, 2.3, at=.6, rel=.08), -20), 1.76, g) for m, g in ((38, -5), (39, -9))] + [(crece(nota('coro_a', m, 2.4, at=.6, rel=.08), -20), 1.66, g) for m, g in ((62, -7), (63, -9), (69, -9))]
    c += [(crece(golpe('redoble')[:int(2.3 * SR)], -20, 1.4), 1.79, -5), (baja(r, 2.34, 1500, 210), 1.75, -5), (crece(golpe('plato_sube')[:int(2.4 * SR)], -12), 1.69, -13)]
    x = mez(*c); x = x[:int(4.12 * SR)]; x = fun(x, .003, .04); return pista(dura(x, 5.2), -16, seg=1.6, eco=-15, d=5.2)
@ef('in_golpe')
def _(r, i):
    c = [(tono(G('explosion1_0'), .5), 0, 0), (tono(G('cannon_fire_1'), .62), 0, -3), (tono(G('explosion3'), .6), .01, -5), (sub(92, 22, 2.2, .75), 0, -1), (golpe('bombo_f'), 0, -3), (tono(golpe('gigante_f'), .7), 0, -4), (golpe('gong_m'), .01, -7)]
    c += [(hp(ruido(1.8, r, .4), 900) * np.exp(-np.arange(int(1.8 * SR)) / (.45 * SR)).astype(np.float32), .02, -15), (tono(G('cave_in', 0, 2.4), .72), .10, -10)]
    c += en(.02, acorde('coro_a', (50, 57, 62, 65, 69), 1.5, -4, at=.04, rel=1.4) + acorde('trombones', (38, 45, 50), 1.3, -4, at=.02, rel=1.1) + acorde('organo_f', (38, 45, 50), 1.2, -9, at=.02, rel=1.2))
    c += [(lumbre(r, 2.6), .3, -14)]
    return listo(sala(sat(mez(*c), 1.7), 3.0, -10, 2600), -9.5, fin=1.4)

# ------------------------------------------------------------------ 3. el yunque (6,0 s; golpes en 0,30 1,44 2,40 3,24 3,96)
Q5 = [.30, 1.44, 2.40, 3.24, 3.96]
@ef('in_yunque_fondo')
def _(r, i):
    c = [(lumbre(r, 6.6), 0, -17), (ruge(r, 6.6, 70, 380, 20), 0, -17), (nota('contrabajo', 38, 5.6, at=.3, rel=1.0), .1, -7)]
    # los chelos corren entre golpe y golpe, cada vez más apretados
    for k, t in enumerate(Q5[:-1]):
        p = (Q5[k + 1] - t) / 6; ns = ([38, 50, 41, 50, 45, 50], [38, 50, 43, 50, 46, 50], [39, 51, 43, 51, 46, 51], [41, 53, 45, 53, 49, 53])[k]
        for q, m in enumerate(ns): c.append((nota(serie(q, 'spic', 'spic2'), m, .5, at=.001, rel=.2), t + q * p, (-5 if q == 0 else -10) + k * 1.2)); c.append((golpe(serie(q, 'mano_m', 'mano_p', 'mano_p')), t + q * p, -13 + k * 1.2)) if q else None
    for k, t in enumerate(Q5): c += en(t, acorde('coro_o', ((38, 50), (41, 53), (43, 55), (45, 57), (38, 50, 57, 62))[k], .55 if k < 4 else 1.7, -5 + k * .8, at=.03, rel=.35 if k < 4 else 1.4))
    c += en(3.96, acorde('organo_f', (38, 45, 50, 57), 1.5, -10, at=.05, rel=1.3) + acorde('trompas', (50, 57, 62), 1.6, -6, at=.12, rel=1.2))
    return pista(mez(*c), -17.5, seg=2.4, eco=-13, d=7.0)
@ef('in_yunque', 4)
def _(r, i): # el martillo, el yunque que canta, el pedazo que salta y se apaga en su sello
    y = campana(r, U(r, 610, 660), 1.5, 1.7) * .9; y = bp(y, 500, 9000)
    c = [(tono(G('hammer_0%d' % (i + 1)), U(r, .55, .62)), 0, 0), (tono(G('metal-ringing'), U(r, .52, .60)), .002, -4), (tono(G(serie(i, 'metal_slam_01', 'metal_hit_04', 'bfh1_metal_hit_02', 'metal_hit_01')), U(r, .6, .75)), 0, -3), (y, .003, -11), (sub(110, 38, .5, .18), 0, -2), (golpe('timbal%d' % (i % 3 + 1)), 0, -6), (golpe('gigante_m'), 0, -6)]
    c += [(hp(tono(G('fire_staff_20', .02, .6), 1.5), 700), .03, -11), (crepita(r, .8, 30), .02, -12), (hp(tono(G('spell_fire_0%d' % (i + 1)), 1.1), 500), .26, -12)]
    return listo(sala(sat(mez(*c), 1.6), 1.8, -14, 4200), -11, fin=.6)

# ------------------------------------------------------------------ 4. las siete voces (5,6 s): la nana a capela en la cripta, y la brasa que se va calmando
@ef('in_voces')
def _(r, i):
    p = .285; c = linea('coro_u', sube12(TEMA, 0), .55, p, -2, leg=.22, at=.16, rel=.55) + linea('coro_o', sube12(TEMA, -12), .55, p, -6, leg=.22, at=.18, rel=.6)
    for t, ns, d in ((.55, (50, 57), 1.7), (2.26, (46, 53, 58), 1.1), (3.40, (43, 50, 58), 1.1), (4.55, (38, 50, 57, 62), 1.0)): c += en(t, acorde('coro_u', ns, d, -7, at=.35, rel=.8))
    c += [(campana(r, 146.8, 4.2, .8), .5, -13), (campana(r, 146.8, 3.4, .8), 3.4, -15), (nota('organo_pedal', 38, 4.8, at=.8, rel=1.2), .3, -12)]
    q = lumbre(r, 5.4); q = q + dura(ruge(r, 5.4, 60, 420, 30), len(q) / SR + 1e-4)[:len(q)] * .8; c += [(q * np.interp(np.arange(len(q)) / SR, [0, .8, 2.4, 4.8, 5.4], [.9, 1, .7, .12, .05]).astype(np.float32), 0, -11), (hp(tono(G('horrorbreathing.wav', .2, 1.4), .8), 500), 0, -22)]
    return pista(mez(*c), -17, seg=4.2, eco=-7, brillo=3000, d=7.2)

# ------------------------------------------------------------------ 5. el que cantó de noche (6,2 s): la misma nana, sola y torcida; el cielo contesta en 4,09
def solo(r, notas, t0, paso, vocal=('a', 'o')):
    """Una voz sola de hombre que canta de corrido: pulsos con vibrato que entra tarde, portamento y la boca que cambia de vocal."""
    d = sum(l for _, l in notas) * paso; n = int((d + .5) * SR); t = np.arange(n) / SR; ts, ms, u = [], [], 0.0
    for m, l in notas: ts += [u, u + max(.02, l * paso - .07)]; ms += [m, m]; u += l * paso
    m = np.interp(t, ts, ms); lar = np.interp(t, *zip(*[(a, b) for k, (_, l) in enumerate(notas) for a, b in ((sum(x for _, x in notas[:k]) * paso, 0), (sum(x for _, x in notas[:k]) * paso + l * paso * .9, 1))]))
    f = 440 * 2 ** ((m - 69 + .28 * lar * np.sin(2 * np.pi * 5.3 * t + .5 * np.sin(t * 2.1)) + .06 * np.interp(t, np.linspace(0, d + .5, 30), r.standard_normal(30))) / 12); ph = np.cumsum(f) / SR; y = 2 * (ph % 1) - 1; y = lp(y.astype(np.float32), 3800)
    A = {'a': ((700, 1.0), (1120, .60), (2600, .34), (3100, .22)), 'o': ((460, 1.0), (840, .50), (2550, .22), (3000, .16))}; w = .5 + .5 * np.sin(2 * np.pi * t / (paso * 5) - 1.2); z = np.zeros(n, np.float32)
    for v, k in ((vocal[0], w), (vocal[1], 1 - w)): z += (sum(bp(y, q * .90, q * 1.12, 1) * g for q, g in A[v]) * k).astype(np.float32)
    z += bp(ruido((d + .5), r), 2200, 7000)[:n] * .05; e = np.clip(t / .12, 0, 1) * np.clip((d + .35 - t) / .5, 0, 1) * (.72 + .28 * np.sin(np.pi * np.clip(lar, 0, 1))); return (z * e / (np.abs(z).max() + 1e-9)).astype(np.float32)
@ef('in_noche')
def _(r, i):
    torc = [(69, 3), (70, 1), (69, 2), (65, 2), (68, 2), (65, 2), (61, 5)]                                                # la si♭ la fa la♭ fa do♯: la misma, con el suelo corrido
    p = .215; v = solo(r, torc, 0, p); c = [(v, .30, -7), (sala(hp(v, 300), 3.4, 4, 2600)[:int(5.6 * SR)], .42, -14)] + linea('violin', torc, .30, p, -4, leg=.16, at=.08, rel=.4) + linea('violas', [(m - 12, l) for m, l in torc], .30, p, -8, leg=.16, at=.10, rel=.4) # (la voz es sintética: manda el violín y ella lo tiñe)
    c += [(aire(r, 6.6, 'wind4', 10, .8, 80, 4200, 6), 0, -11), (nota('contrabajo', 37, 4.2, at=1.2, rel=.6), .1, -8)] + [(crece(nota('tremolo', m, 3.2, at=.5, rel=.3), -20), .9, g) for m, g in ((61, -12), (62, -13), (68, -13))]
    c += [(hp(tono(G('paper_0%d' % (k % 4 + 1)), U(r, .8, 1.2)), 500), .3 + k * .62, -19) for k in range(8)]
    c += en(4.09, [(hp(cae(tono(G('rain-thunder', 21.3, 26.5), .66), 1.0, .6), 40), 0, 0), (hp(tono(G('creature_roar_02'), .42), 45), .04, -4), (sub(66, 24, 1.8, .7), 0, -3), (tono(G('bfh1_rock_breaking_01'), .5), 0, -7), (golpe('gong_m'), 0, -9)] + acorde('trombones', (37, 38, 44), 1.5, -4, at=.03, rel=.5) + acorde('coro_a', (61, 62, 68), 1.5, -8, at=.05, rel=.5))
    c += [(chupa(.62, 400), 5.56, -4)]; x = mez(*c); x = fun(x[:int(6.2 * SR)], .003, .02); return pista(dura(x, 6.9), -15.5, seg=1.4, eco=-15, d=6.9)

# ------------------------------------------------------------------ 6. la última cosecha (11,4 s; se raja en 1,48, vuela desde 2,28, cae en 6,84 y las campanas después)
@ef('in_cosecha')
def _(r, i):
    c = [(aire(r, 12.2, 'wind1.wav', 20, .8, 60, 3600, 8), 0, -11), (fun(lp(tono(G('cricket_1', .5, 3.6), .9), 5200), .6, .6), 0, -24), (hp(tono(G('crow_0'), .85), 300), .5, -17), (tono(G('wood_squeak_01'), .5), .9, -22)]
    c += [(nota('contrabajo', 38, 6.2, at=1.2, rel=.4), .1, -7), (nota('chelos', 50, 4.2, at=1.2, rel=.4), 2.3, -12)] + linea('fagot', [(57, 3), (58, 1), (57, 2), (53, 3)], .35, .24, -14)
    for k in range(6): t = 2.4 + k * .74; c += [(tono(golpe('bombo_p'), .9), t, -8 + k * 1.1), (tono(golpe('bombo_p'), .85), t + .24, -13 + k * 1.1)]           # el corazón
    c += [(crece(nota('tremolo', m, 3.9, at=.6, rel=.05), -24, 1.6), 2.64, g) for m, g in ((62, -8), (65, -10), (69, -10), (74, -11))] + [(crece(nota('coro_u', m, 3.8, at=1.0, rel=.05), -18, 1.5), 2.72, g) for m, g in ((57, -9), (62, -10), (65, -11))]
    c += [(crece(golpe('redoble')[:int(1.9 * SR)], -22, 1.3), 4.62, -6)]
    x = mez(*c); n = len(x); t = np.arange(n) / SR; x = x * np.where((t > 6.52) & (t < 6.84), np.interp(t, [6.52, 6.60, 6.84], [1, .02, 0]), 1).astype(np.float32); x[int(6.84 * SR):] *= .55                       # (el mundo se calla justo antes)
    c = [(x, 0, 0), (chupa(.30, 500), 6.54, -9), (lumbre(r, 4.8), 7.1, -18), (ruge(r, 4.8, 60, 420, 20), 7.0, -15), (crepita(r, 4.6, 70), 7.2, -20)]
    for t, ns, d in ((7.3, (38, 50, 57, 62), 1.5), (8.8, (36, 48, 55, 60), 1.3), (10.1, (34, 46, 53, 58), 1.6)): c += en(t, acorde('coro_o', ns, d, -6, at=.35, rel=.8) + acorde('chelos_f', ns[:2], d, -8, at=.2, rel=.6))
    c += [(hp(tono(G('crow_caw'), U(r, .8, 1.1)), 300), 7.5 + k * .55, -20 - k) for k in range(4)]
    return pista(mez(*c), -17, seg=3.0, eco=-12, d=12.6)
@ef('in_grieta')
def _(r, i):
    c = [(hp(cae(tono(G('rain-thunder', 21.3, 26.0), .9), .9, .5), 45), 0, 0), (tono(G('bfh1_rock_breaking_01'), .62), 0, -5), (tono(G('sfx100v2_glass_05'), .42), .0, -9), (sub(76, 28, 1.2, .45), 0, -4), (hp(tono(G('creature_roar_01'), .45), 50), .05, -9), (golpe('plato_arco2')[:int(2.4 * SR)], 0, -14)] + acorde('trombones', (38, 39, 44), .8, -5, at=.02, rel=.6)
    return listo(sala(sat(mez(*c), 1.5), 2.4, -11, 3000), -12.5, fin=.9)
@ef('in_busca')
def _(r, i): # la brasa que vuela y busca: pasa, se aleja, se queda quieta un momento y se tira (4,56 s)
    d = 4.56; n = int(d * SR); t = np.arange(n) / SR; q = hp(lumbre(r, d), 200)[:n]; w = np.interp(t, [0, .5, 1.5, 2.6, 3.4, 3.8, 4.1, 4.56], [.2, .7, .35, .9, .5, .28, .35, 1]); dop = np.interp(t, [0, .6, 1.6, 2.7, 3.5, 4.0, 4.56], [1.2, 1.0, .82, 1.08, .92, .9, .55]); ph = np.cumsum(dop) / SR
    y = np.interp(ph, np.arange(len(q)) / SR, q).astype(np.float32) * w; f = 196 * dop; a = np.cumsum(f) / SR; can = (np.sin(2 * np.pi * a) + .6 * np.sin(2 * np.pi * a * 1.498) + .4 * np.sin(2 * np.pi * a * 2.004)) * w * .22
    c = [(y.astype(np.float32), 0, 0), (can.astype(np.float32), 0, -6), (baja(r, .52, 1400, 240), 4.04, -3), (fun(hp(tono(G('ghostbreath', .2, 2.4), .8), 300), .3, .5), 2.6, -10)] + linea('trompas', [(57, 3), (58, 1), (57, 2), (53, 2), (55, 2), (53, 2)], .5, .24, -8, at=.10, rel=.3)
    x = mez(*c); return pista(fun(x[:int(4.56 * SR)], .003, .03), -16.5, seg=1.8, eco=-12, d=4.9)
@ef('in_impacto')
def _(r, i):
    c = [(tono(G('explosion1_0'), .55), 0, 0), (tono(G('cannon_hit_wall_1'), .6), 0, -1), (tono(G('explosions4'), .7), .01, -3), (sub(88, 21, 2.4, .8), 0, 0), (golpe('bombo_f'), 0, -2), (tono(golpe('gong_m'), .7), 0, -6)]
    c += [(tono(G('bfh1_glass_breaking_0%d' % (k + 1)), U(r, .7, 1.0)), .04 + k * .07, -9 - k) for k in range(5)] + [(tono(G('bfh1_glass_falling_0%d' % (k + 1)), U(r, .8, 1)), .35 + k * .22, -13) for k in range(3)] + [(tono(G('cave_in', .1, 3.2), .62), .12, -5), (tono(G('bfh1_rock_breaking_02'), .6), .05, -5), (tono(G('sfx100v2_stones_0%d' % (i % 3 + 1)), .6), .7, -9)]
    c += en(.0, acorde('organo_f', (38, 44, 45, 50, 56), .9, -4, at=.004, rel=1.6) + acorde('coro_a', (50, 57, 62, 65, 69, 74), 1.6, -4, at=.03, rel=1.6) + acorde('trombones', (38, 45, 50), 1.4, -3, at=.01, rel=1.2))
    return listo(sala(sat(mez(*c), 1.8), 3.4, -9, 2600), -9, fin=1.6)

# ------------------------------------------------------------------ 7. la astilla (5,8 s; entra en 2,44)
@ef('in_astilla')
def _(r, i):
    c = [(aire(r, 6.2, 'wind3', 6, .6, 60, 1500, 5), 0, -17), (golpe('plato_arco1')[:int(4.4 * SR)], .1, -15), (fun(hp(tono(G('horrorbreathing.wav', .1, 2.3), .72), 200), .3, .4), .1, -16)]
    c += [(campana(r, f, 1.8, .35), t, -21) for t, f in ((.5, 1174.7), (1.05, 1396.9), (1.55, 1108.7), (1.95, 1760))] + [(baja(r, 2.1, 5200, 1500, .16), .34, -13), (nota('violines', 86, 1.9, at=.7, rel=.1), .5, -17), (nota('violines', 87, 1.5, at=.7, rel=.1), .9, -19)]
    c += en(2.436, [(F.carne(r, 0), 0, -2), (hp(tono(G('fire_staff_20', 0, .8), .8), 200), 0, -5), (sub(96, 30, 1.1, .36), 0, 0), (golpe('gigante_f'), 0, -3), (tono(G('hurt_05'), .74), .05, -9), (golpe('gong_p'), .0, -8)] + acorde('trombones', (38, 45), .7, -6, at=.01, rel=.9) + acorde('coro_u', (50, 57, 62), 2.6, -9, at=.5, rel=.8))
    c += [(crepita(r, 3.0, 40), 2.5, -20), (nota('contrabajo', 38, 2.6, at=.1, rel=.7), 2.5, -7), (chupa(.6, 400), 5.18, -7)]
    x = mez(*c); return pista(dura(fun(x[:int(5.8 * SR)], .003, .02), 6.4), -16.5, seg=2.2, eco=-13, d=6.4)

# ------------------------------------------------------------------ 8. los ocho (0,62 por latido, el último dura 1,18)
@ef('in_ocho')
def _(r, i):
    b = .62; c = []; ac = ((38, 50, 57, 62), (38, 50, 57, 65), (34, 46, 58, 62), (34, 46, 58, 65), (43, 50, 58, 67), (43, 50, 58, 70), (45, 52, 61, 69), (45, 57, 61, 73))
    for k in range(8):
        t = k * b; g = k * .9; d = b * .72 if k < 7 else 1.0; c += en(t, acorde('coro_a', ac[k][1:], d, -8 + g, at=.015, rel=.14 if k < 7 else .2) + acorde('trombones', ac[k][:2], d, -8 + g, at=.01, rel=.12) + acorde('trompas', ac[k][1:3], d, -11 + g, at=.02, rel=.12))
        for q in range(4 if k < 6 else 8): u = b / (4 if k < 6 else 8); c.append((nota(serie(q, 'spic', 'spic2'), ac[k][0] + (12 if q % 2 else 0), .4, at=.001, rel=.12), t + q * u, -9 + g * .7 + (3 if q == 0 else 0))); c.append((golpe(serie(q, 'mano_f', 'aro', 'mano_m', 'aro')), t + q * u, -16 + g))
    c += [(crece(nota('tremolo', m, 1.7, at=.2, rel=.05), -16), 3.8, g) for m, g in ((69, -8), (73, -9), (76, -10))] + [(crece(golpe('redoble')[:int(1.7 * SR)], -16, 1.2), 3.8, -5), (chupa(.8, 350), 4.72, -3)]
    x = mez(*c); return pista(dura(fun(x[:int(5.52 * SR)], .002, .02), 6.0), -15, seg=1.5, eco=-15, d=6.0)
@ef('in_marca', 3)
def _(r, i): # la Marca que late: el golpe hondo, el segundo latido y el soplo de brasa
    c = [(golpe('gigante_f'), 0, 0), (tono(golpe('bombo_f'), .85), 0, -2), (sub(82, 30, .55, .2), 0, 0), (F.golpe(r, i, .7), .0, -4), (tono(G('flame_0'), U(r, .9, 1.1)), .0, -9), (hp(tono(G('fire_staff_20', 0, .5), 1.2), 400), .0, -9), (tono(golpe('bombo_m'), .8), .23, -8), (tono(G(serie(i, 'metal_hit_04', 'bfh1_metal_hit_02', 'metal_hit_01')), .5), 0, -14)]
    return listo(sala(sat(mez(*c), 1.7), 1.0, -16, 2400), -11, fin=.3)

# ------------------------------------------------------------------ 9. lo que viene: cortes en 0 0,92 1,66 2,50 3,18 3,94 4,56 5,24 5,82 6,44; en 7,00 se corta todo
CORTES = [0, .92, 1.66, 2.50, 3.18, 3.94, 4.56, 5.24, 5.82, 6.44, 7.00]
@ef('in_tambores')
def _(r, i):
    c = []; raiz = (38, 38, 39, 39, 41, 41, 43, 43, 44, 45)
    for k in range(10):
        a, b = CORTES[k], CORTES[k + 1]; n = 6 if k < 4 else 4; p = (b - a) / n; R0 = raiz[k]; g = k * .7
        for q in range(n): c.append((nota(serie(q, 'spic', 'spic2'), R0 + (0, 12, 7, 12, 3, 12)[q % 6], .4, at=.001, rel=.12), a + q * p, -7 + g + (3 if q == 0 else 0))); c.append((golpe(serie(q + k, 'gigante_m', 'mano_f', 'mano_m')), a + q * p, -13 + g + (4 if q == 0 else 0)))
        c += en(a, acorde('coro_a' if k % 2 else 'coro_o', (R0 + 12, R0 + 19, R0 + 24), (b - a) * .8, -8 + g, at=.02, rel=.15) + acorde('chelos_f', (R0, R0 + 7), (b - a) * .9, -8 + g, at=.01, rel=.1))
        c.append((nota('violines', R0 + 36, (b - a) * .95, at=.02, rel=.06), a, -12 + g))
    c += linea('trombones', [(57, 1.2), (58, .5), (57, .74), (53, .6), (55, .6), (53, .6), (50, 2.6)], .0, 1.02, -5, at=.03, rel=.12)                    # el tema, a los gritos
    c += [(crece(golpe('redoble')[:int(3.0 * SR)], -18, 1.2), 4.0, -4), (crece(golpe('plato_sube')[:int(3.4 * SR)], -14), 3.6, -10)]
    x = mez(*c); return pista(dura(fun(x[:int(7.02 * SR)], .002, .025), 7.5), -14, seg=1.2, eco=-16, d=7.5)
def tierra(r, i): # el corte a cada tierra: el golpe y su aire (arena, selva, nieve, fuego, mar)
    ai = (('wind3', 5, 1.0), ('swamp-environment-audio__cricket_1', 1, 1.0), ('storm_arwen', 9, 1.1), ('fire-1_0', 1, .8), ('wave_03', 0, .8))[i]; a = tono(G(ai[0], ai[1], ai[1] + 1.4), ai[2])
    c = [(tono(golpe('gigante_f'), .8), 0, 0), (golpe('bombo_f'), 0, -2), (sub(76, 28, .7, .26), 0, -1), (soplo(r, i, LARGO, .55, .7), 0, -6), (cae(fun(a / (np.abs(a).max() + 1e-9), .02, .4), .5), 0, -7), (tono(G('cannon_fire_1'), .8), 0, -9)]
    return listo(sala(sat(mez(*c), 1.6), 1.3, -14, 3000), -11.5, fin=.4)
def guarda(r, i): # quien la guarda: el metal que raspa, su voz y el golpe (el rey, la madre, el jarl, el demonio, la campana)
    v = (('GhostMoan02.wav', .8), ('mnstr11', .5), ('giant2', .55), ('creature_roar_02', .62), ('scream_02', .55))[i]; c = [(hp(tono(G(v[0], 0, 1.6), v[1]), 60), 0, 0), (golpe('gigante_f'), 0, -2), (sub(64, 30, .8, .3), 0, -2), (golpe('timbal%d' % (i % 3 + 1)), 0, -6), (tono(G('metal_slam_01'), .5), 0, -9)]
    c += acorde('trombones', ((38, 39), (39, 45), (41, 48), (43, 44), (45, 46))[i], .5, -3, at=.006, rel=.35) + ([(campana(r, 98, 2.0, 1.2), 0, -4)] if i == 4 else [])
    return listo(sala(sat(mez(*c), 1.8), 1.4, -13, 2800), -11, fin=.4)
for _k in range(5): ef(f'in_tierra{_k + 2}')(lambda r, i, k=_k: tierra(r, k)); ef(f'in_guarda{_k + 2}')(lambda r, i, k=_k: guarda(r, k))
@ef('in_trono')
def _(r, i): # 2,5 s: todo se calla, y arriba hay luz
    c = [(golpe('gong_p'), 0, -10), (aire(r, 3.0, 'wind4', 30, 1.5, 500, 8000, 3), 0, -17)] + acorde('coro_u', (62, 69, 74), 2.0, -2, at=.5, rel=.5) + en(.3, acorde('violines', (74, 81, 86), 1.9, -9, at=.7, rel=.4)) + linea('glock', [(93, 1), (98, 1), (101, 1), (105, 1)], .35, .42, -15) + [(nota('coro_a', 78, 1.3, at=.5, rel=.4), 1.1, -9), (chupa(.7, 600), 1.80, -8)]
    x = mez(*c); return pista(dura(fun(x[:int(2.5 * SR)], .003, .03), 3.1), -17.5, seg=3.2, eco=-9, brillo=5200, d=3.1)
@ef('in_corte')
def _(r, i): # 0,78 s: la boca que se abre
    c = [(golpe('gigante_f'), 0, -2), (sub(70, 26, .7, .3), 0, -1), (hp(tono(G('Monster_SFX.wav', 0, 1.6), .62), 50), 0, 0), (crece(tono(G('screams_0', 0, 1.0), .8), -14, 1), .05, -8), (crece(baja(r, .74, 300, 2600), -10, 1), .02, -5)] + acorde('trombones', (44, 45, 50, 51), .72, -2, at=.01, rel=.03) + acorde('tremolo', (68, 69, 74), .72, -5, at=.01, rel=.03)
    x = sat(mez(*c), 2.0); return listo(sala(fun(x[:int(.76 * SR)], .001, .012), .7, -20, 3000), -10, fin=.2)

# ------------------------------------------------------------------ 10. el fondo del pozo (7,0 s; los ojos en 5,55)
@ef('in_pozo')
def _(r, i):
    c = [(aire(r, 6.4, 'wind2', 10, .45, 40, 900, 4), 0, -10), (lp(G('atmosbasement', 2, 8), 2600), 0, -16), (nota('contrabajo', 38, 5.0, at=1.6, rel=.3), .2, -7), (golpe('roce1'), .2, -12), (golpe('roce2'), 2.4, -11), (golpe('raro1'), 1.2, -15)]
    c += [(sala(tono(G('bubble_0%d' % (k % 3 + 1)), U(r, 1.4, 2.4))[:int(.2 * SR)], 2.6, 0, 3600), t, -17) for k, t in enumerate((.35, 1.5, 2.2, 3.6))] + [(tono(G('chain_03'), .6), 1.0, -21), (hp(tono(G('horrorbreathing.wav', 1.0, 4.4), .62), 120), 1.7, -10)]
    c += linea('coro_u', sube12([(69, 3), (70, 1), (69, 2), (65, 2)], -12), .9, .42, -15, leg=.3, at=.3, rel=.7)
    c += [(crece(nota('tremolo', m, 2.3, at=.4, rel=.03), -26, 1.5), 3.2, g) for m, g in ((68, -9), (69, -9), (74, -11), (75, -11))] + [(crece(nota('coro_a', m, 2.0, at=.6, rel=.03), -24, 1.5), 3.5, g) for m, g in ((61, -9), (62, -10))] + [(crece(golpe('redoble')[:int(1.9 * SR)], -26, 1.5), 3.6, -7), (chupa(.9, 300), 4.62, -7)]
    x = mez(*c); return pista(dura(fun(x[:int(5.53 * SR)], .003, .03), 6.2), -17.5, seg=3.0, eco=-12, brillo=2600, d=6.2)
@ef('in_vela', 4)
def _(r, i): return listo(sala(mez((hp(tono(G('flame_0'), U(r, 1.3, 1.6)), 200), 0, 0), (hp(tono(G('spell_fire_0%d' % (i + 1)), U(r, 1.2, 1.5)), 700)[:int(.5 * SR)], 0, -8), (crepita(r, .5, 10), .05, -10), (lp(F.golpe(r, i, 1.3), 500), 0, -14)), 2.2, -9, 3000), -20, fin=.4)
@ef('in_ojos')
def _(r, i): # 1,45 s: los abre, las velas se apagan de un soplo y te traga
    c = [(golpe('gigante_f'), 0, -1), (golpe('bombo_f'), 0, -2), (sub(84, 22, 1.3, .55), 0, 0), (hp(tono(G('scream_02', 0, 1.6), .5), 70), 0, -2), (hp(tono(G('creature_roar_03', 0, 1.8), .5), 45), .02, -4), (tono(G('bfh1_glass_breaking_03'), .6), 0, -10), (hp(ruido(.5, r, .3), 600) * np.exp(-np.arange(int(.5 * SR)) / (.14 * SR)).astype(np.float32), .14, -13)]
    c += acorde('tremolo', (74, 75, 80, 81), 1.2, -1, at=.004, rel=.1) + acorde('violines', (86, 87), 1.2, -6, at=.004, rel=.1) + acorde('trombones', (38, 39, 45), 1.1, -2, at=.006, rel=.15) + acorde('coro_a', (62, 63, 69, 74), 1.2, -4, at=.01, rel=.1)
    c += [(chupa(.85, 250), .56, -1), (crece(baja(r, .8, 180, 1500), -14, 1), .60, -5)]
    x = sat(mez(*c), 1.7); x = fun(x[:int(1.33 * SR)], .001, .012); return listo(sala(x, 1.2, -19, 3200), -9.5, fin=.4)

# ------------------------------------------------------------------ la llegada al Refugio (PELI_LLEGADA): el nombre del acto sobre su tierra (5,8 s; el nombre prende en 1,50; se levantan en 1,90 2,35 2,75 3,10 3,40 3,65)
@ef('in_acto1')
def _(r, i):
    c = [(aire(r, 7.4, 'wind1.wav', 26, .8, 60, 3400, 6), 0, -11), (lumbre(r, 7.0), 0, -22), (ruge(r, 7.0, 60, 380, 16), 0, -17), (hp(tono(G('crow_caw'), .9), 300), .55, -19), (hp(tono(G('crow_0'), .8), 300), 1.62, -18), (tono(G('wood_squeak_01'), .5), 1.0, -22)]
    c += [(nota('contrabajo', 38, 5.6, at=1.2, rel=1.4), .05, -7), (nota('organo_pedal', 38, 4.2, at=.6, rel=1.4), 1.5, -11)]
    c += linea('chelos', [(57, 3), (58, 1), (57, 2), (53, 2), (55, 2), (53, 2), (50, 4)], .35, .30, -3, leg=.14, at=.10, rel=.5) + linea('fagot', [(45, 3), (46, 1), (45, 2), (41, 2), (43, 2), (41, 2), (38, 4)], .35, .30, -12, leg=.14, at=.12, rel=.5)
    c += en(1.50, [(campana(r, 98, 4.6, 1.0), 0, -4), (tono(golpe('bombo_m'), .85), 0, -4), (golpe('gong_p'), 0, -9), (sub(62, 28, 1.4, .5), 0, -5)] + acorde('trombones', (38, 45), 2.6, -9, at=.5, rel=1.2) + acorde('coro_o', (50, 57, 62, 65), 3.0, -7, at=.7, rel=1.5))
    for k, t in enumerate((1.90, 2.35, 2.75, 3.10, 3.40, 3.65)):                                                           # cada uno: la tierra que se abre, el golpe chico y el aliento
        c += [(tono(G('bfh1_rock_breaking_0%d' % (k % 2 + 1)), U(r, .5, .7))[:int(.9 * SR)], t - .45, -21 + k * .7), (tono(golpe('bombo_p'), .8 + .03 * k), t, -9 + k * .8), (nota(serie(k, 'spic', 'spic2'), 38 + (k % 3), .35, at=.001, rel=.2), t, -9 + k * .6), (hp(tono(G('horrorbreathing.wav', .1 + .4 * k, 1.0 + .4 * k), U(r, .6, .75)), 180), t - .1, -17 + k * .5)]
    c += [(crece(nota('tremolo', m, 2.0, at=.4, rel=.9), -22, 1.4), 2.2, g) for m, g in ((62, -13), (63, -15))] + [(campana(r, 98, 3.0, 1.0), 4.35, -9)]
    return pista(mez(*c), -17, seg=3.2, eco=-11, brillo=3200, d=7.4)
