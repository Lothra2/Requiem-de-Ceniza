"""La orquesta de la música (23 dic 2026, Rick: "llevarlo a AAA todo"): los instrumentos de la música generativa del juego dejan de ser osciladores y pasan a ser grabaciones de una orquesta de
verdad: VSCO 2 Community Edition (Versilian Studios, dominio público CC0, ver CREDITOS.md), más un coro armado voz por voz (no hay coro CC0 que sirva).
  VSCO=<copia de vsco-2-ce> python3 juego/hornear/sonido/orquesta.py [instrumento,...]    escribe juego/public_prueba/mov/extra/audio/orquesta/<instrumento>.bin y orquesta.json
Cada nota: se afina midiendo su altura de verdad (los nombres de los archivos no usan todos la misma octava), arranca en el ataque, y las que se sostienen traen su bucle: [altura midi, dónde empieza en el
.bin, largo, segundos, inicio del bucle, fin del bucle]. Lo toca `audio/orquesta.ts`."""
import os, sys, re, glob, json, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import *
from fabrica import U, a_mp3
V = os.environ.get('VSCO', '/home/user/sgossner/vsco-2-ce') + '/'
NOM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def lee_wav(f): r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True); a = np.frombuffer(r.stdout, np.float32).copy(); return a - a.mean()
def de_nombre(f): m = re.findall(r'(?<![A-Za-z])([A-G])(#?)(\d)(?!\d)', os.path.basename(f)); n, s, o = m[0]; return NOM[n] + (1 if s else 0) + 12 * (int(o) + 1)
def altura(x, m0=None):
    """La altura midi de verdad: autocorrelación en el medio de la nota, cerca de alguna octava del nombre."""
    s = x[int(.45 * SR):int(1.25 * SR)] if len(x) > 1.3 * SR else x[int(.04 * SR):int(.6 * SR)]; s = hp(s, 25, 2); n = len(s); F = np.fft.rfft(s * np.hanning(n), 2 * n); ac = np.fft.irfft(np.abs(F) ** 2)[:n]; ac /= ac[0]; ac /= np.maximum(.2, 1 - np.arange(n) / n); mejor = []
    for m in ([m0 + 12 * k for k in (-1, 0, 1, 2)] if m0 is not None else range(24, 100)):
        p = SR / (440 * 2 ** ((m - 69) / 12)); a, b = int(p * .955), int(p * 1.047) + 2
        if b >= n - 2 or a < 4: continue
        i = a + int(np.argmax(ac[a:b]))
        if not (ac[i] >= ac[i - 1] and ac[i] >= ac[i + 1] and a < i < b - 1): continue # (tiene que ser un pico de verdad: cerca de cero la autocorrelación siempre es alta)
        d = ac[i - 1] - 2 * ac[i] + ac[i + 1]; j = i + float(np.clip(.5 * (ac[i - 1] - ac[i + 1]) / d if abs(d) > 1e-9 else 0, -1, 1)); mejor.append((ac[i], 69 + 12 * np.log2(SR / j / 440)))
    top = max(q for q, _ in mejor); return max(m for q, m in mejor if q > top * .93) # (la más aguda de las que casi empatan: la de abajo es su subarmónico)
def ataque(x, u=.02, pre=.004): p = np.abs(x).max(); i = int(np.argmax(np.abs(x) > p * u)); return x[max(0, i - int(pre * SR)):]
def _k(x): return hp(pico(x, 2600, 3.5, 0.7), 60, 2)
def nivel(x): return 10 * np.log10(np.mean(_k(x).astype(np.float64) ** 2) + 1e-12)
def sostenida(x, L=3.6, a=1.1, X=.5, db_=-20, m=None):
    """La nota con su bucle. El empalme se busca: de todos los pares (principio, fin) cercanos a lo pedido se queda con el que tiene la onda más parecida, y el cruce mide cuánto se parecen para no
    hundirse ni subir (con el cruce de antes las notas largas respiraban en cada vuelta)."""
    if m: x = hp(x, .58 * 440 * 2 ** ((m - 69) / 12), 4) # (lo que retumba por debajo de la nota: el piso de la sala, un golpe con el atril)
    x = ataque(x); e = np.sqrt(np.convolve(x ** 2, np.ones(2205) / 2205, 'same')); p = e[:int(2 * SR)].max(); vivo = np.where(e > p * .3)[0]; fin = min(len(x) / SR - .1, (vivo[-1] / SR if len(vivo) else 1) - .12); b = min(L, fin); a = min(a, b * .42); X = min(X, (b - a) * .45, a - .05); ix = int(X * SR)
    # (el volumen parejo desde el principio del bucle: una nota que se apaga daría un salto en cada vuelta)
    i0, i1 = int(max(X + .02, a - .15) * SR), int(b * SR); g = np.ones(len(x), np.float32); q = np.maximum(e, p * .05); m = np.exp(np.interp(np.arange(len(x)), np.arange(i0, i1, 2205), np.convolve(np.pad(np.log(q[i0:i1:2205]), 4, 'edge'), np.ones(9) / 9, 'valid'))); g[i0:] = np.clip(m[i0] / np.maximum(m[i0:], 1e-6), .35, 2.8); x = x * g
    # (y que no cambie de color de una punta a la otra: si el arco aprieta, el brillo saltaría en cada vuelta)
    h_ = hp(x, 1400, 2); cj = lambda z: np.convolve(z ** 2, np.ones(8820) / 8820, 'same'); br = .5 * np.log10(cj(h_) / np.maximum(cj(x), 1e-10) + 1e-7)
    mejor = (-9, i0, i1, 0); ab = min(1.0, (b - a) * .3); n0 = max(int((a + ab + .3) * SR), int((b - max(.55, ab * 1.4)) * SR))
    for ia in range(i0, int((a + ab) * SR), int(.03 * SR)):
        s_ = x[ia - ix:ia].astype(np.float64); z = x[n0 - ix:i1].astype(np.float64); c = signal.correlate(z, s_, 'valid', 'fft'); cs = np.concatenate([[0], np.cumsum(z ** 2)]); ez = cs[ix:] - cs[:-ix]; r = c / np.sqrt(np.maximum(1e-12, ez[:len(c)] * np.sum(s_ ** 2))); bb = br[n0 - ix // 2:n0 - ix // 2 + len(r)]; pen = r[:len(bb)] - 2.2 * np.abs(bb - br[ia - ix // 2]); k = int(np.argmax(pen))
        if pen[k] > mejor[0]: mejor = (float(pen[k]), ia, n0 + k, float(r[k]))
    _, ia, ib, ro = mejor; y = x[:ib].copy(); w = np.linspace(0, np.pi / 2, ix); nr = 1 / np.sqrt(1 + max(0, ro) * np.sin(2 * w)); y[ib - ix:ib] = (x[ib - ix:ib] * np.cos(w) + x[ia - ix:ia] * np.sin(w)) * nr
    y = np.concatenate([y, y[ia:ia + int(.16 * SR)]]); y = y * db(db_ - nivel(y[ia:ib])); PARECE.append(ro); return fun(topa(hp(y, 28), -1.5), .001, .02), round(ia / SR, 5), round(ib / SR, 5)
PARECE = []
def suelta(x, d, db_=-16, fin=.35): x = ataque(x, .04, .002); x = fun(x[:int(d * SR)].copy(), .0006, min(fin, d * .5)); v = 20 * np.log10(rms(_k(x), .1).max() + 1e-12); return topa(x * db(db_ - v), -1.5)
def coral(r, m, vocal, d=5.2, n=10):
    """Una nota de coro: `n` cantantes, cada uno con su garganta, su vibrato que entra tarde y su afinación, en una nave."""
    muj = m >= 58; F = {'a': ((730, 90, 1), (1130, 110, .5), (2500, 160, .3), (3400, 220, .14)), 'o': ((480, 80, 1), (820, 100, .5), (2500, 170, .12), (3300, 230, .07)), 'u': ((330, 70, 1), (700, 90, .28), (2300, 180, .07), (3200, 240, .04))}[vocal]; N = int(d * SR); t = np.arange(N) / SR; y = np.zeros(N, np.float64); f0 = 440 * 2 ** ((m - 69) / 12)
    for q in range(n):
        ent = U(r, 0, .16); vf, vp = U(r, 4.6, 5.9), U(r, 0, 6.28); vib = .0085 * U(r, .5, 1.2) * np.clip((t - ent - .5) / .9, 0, 1); der = np.interp(t, np.linspace(0, d, 22), r.standard_normal(22)) * .0026; f = f0 * 2 ** (U(r, -9, 9) / 1200) * (1 + vib * np.sin(2 * np.pi * vf * t + vp) + der); ph = np.cumsum(f) / SR + U(r, 0, 1); p = ph % 1
        g = np.where(p < .6, .5 * (1 - np.cos(np.pi * p / .6)), np.where(p < .78, np.cos(np.pi * (p - .6) / .36), 0)); g = np.diff(g, prepend=g[0]) * 60 + r.standard_normal(N) * .018 * (.4 + .6 * (p < .6)); esc = (1.14 if muj else 1.0) * U(r, .95, 1.06); z = sum(bp(g.astype(np.float32), max(60, c * esc - w), c * esc + w, 1) * k for c, w, k in F); y += z * np.clip((t - ent) / U(r, .22, .4), 0, 1) * U(r, .7, 1)
    y = (y / np.abs(y).max()).astype(np.float32); return sala(y, 2.2, -7, 3600, .018, m)
def _cuerda(m, d, r, t60, brillo, beta, cent=0.0):
    """Una cuerda pulsada: la onda va y vuelve por la cuerda y en cada vuelta pierde un poco, más los agudos (guía de ondas). `beta` dónde se pulsa."""
    f = 440 * 2 ** ((m - 69 + cent / 100) / 12); D = SR / f - 1; Ni = int(D) - 1; q = D - Ni; L = np.array([-(q - 1) * (q - 2) * (q - 3) / 6, q * (q - 2) * (q - 3) / 2, -q * (q - 1) * (q - 3) / 2, q * (q - 1) * (q - 2) / 6]); g = 10 ** (-3 / (f * t60)); fir = np.convolve([brillo, 1 - 2 * brillo, brillo], L) * g; a = np.zeros(Ni + len(fir)); a[0] = 1; a[Ni:] -= fir
    n = int(d * SR); e = np.zeros(n); e[0] = 1; k = max(1, int(round(beta * SR / f))); e[k] -= 1; e = signal.lfilter([1], [1, -.982], e); w = int(.0009 * SR * (1.4 if m < 55 else 1)); e = np.convolve(e, np.hanning(w + 2)[1:-1] / (w / 2))[:n]; b = int(.007 * SR); e[:b] += r.standard_normal(b) * np.hanning(b) * .018; return signal.lfilter([1], a, e)
def laud(m, r, d=3.2):
    """Un laúd de órdenes dobles: dos cuerdas casi iguales (en los bajos la segunda va a la octava) que no se pulsan a la vez, en su caja."""
    t60 = float(np.interp(m, [36, 55, 70, 86], [8.0, 6.6, 4.6, 2.8])); br = float(np.interp(m, [36, 60, 86], [.20, .13, .07])); y = np.zeros(int(d * SR))
    for k in range(2):
        mm = m + (12 if k and m < 53 else 0); ini = int(k * U(r, .007, .014) * SR); g = (1, .72)[k] * (1 if mm == m else .62); be = U(r, .12, .17)
        z = _cuerda(mm, d, r, t60 * .5, br * 1.25, be, U(r, -2, 2) + k * U(r, 2.5, 4.5)) * .8 + _cuerda(mm, d, r, t60 * 1.1, br, be, U(r, -2, 2) + k * 3 + .7) * .5; y[ini:] += z[:len(y) - ini] * g
    rc = azar('caja del laud'); t = np.arange(int(.22 * SR)) / SR; ir = np.zeros(len(t))
    for i, fb in enumerate([104, 131, 196, 238, 276, 322, 384, 447, 521, 604, 690, 788, 905, 1040, 1190, 1370, 1580, 1830, 2120, 2450, 2850, 3300, 3900]): fb *= U(rc, .97, 1.03); ir += U(rc, .6, 1.3) * (1 if fb < 600 else (600 / fb) ** .55) * np.exp(-np.pi * fb * t / U(rc, 9, 26)) * np.sin(2 * np.pi * fb * t + U(rc, 0, 6.28))
    y = signal.fftconvolve(y, ir)[:len(y)] / 18 + y * .55; y = hp((y / np.abs(y).max()).astype(np.float32), 70, 2); return cae(y, 2.2, 1.2)
G_ = lambda p: sorted(glob.glob(V + glob.escape(p).replace('[*]', '*').replace('[?]', '?')))
# instrumento: (archivos, clase, opciones). 's' se sostiene, 'c' suena una vez
I = {
    'chelos': (G_('Strings/Cello Section/susvib/*_v1_1.wav'), 's', {'L': 6.0, 'a': 1.2}), 'chelos_f': (G_('Strings/Cello Section/susvib/*_v3_1.wav'), 's', {}), 'violas': (G_('Strings/Viola Section/susvib/*_v1_1.wav'), 's', {}), 'violines': (G_('Strings/Violin Section/susVib/*_v1.wav'), 's', {}),
    'violin': (G_('Strings/Solo Violin/Arco Vib/*_p.wav'), 's', {'L': 3.2}), 'contrabajo': (G_('Strings/Solo Contrabass/SusVib/*_v1_rr1.wav'), 's', {'L': 6.6, 'a': 1.2}), 'tremolo': (G_('Strings/Cello Section/trem/*_v2_1.wav'), 's', {'L': 3.0, 'a': .9}), 'tremolo_bajo': (G_('Strings/Solo Contrabass/Trem/*_v2_rr1.wav'), 's', {'L': 5.4, 'a': .9}),
    'flauta': (G_('Woodwinds/Flute/expvib/*_v1_1.wav'), 's', {'L': 3.0, 'a': 1.0}), 'oboe': (G_('Woodwinds/Oboe/Sus/*v1*.wav'), 's', {'L': 3.0, 'a': 1.0}), 'fagot': (G_('Woodwinds/Bassoon/vib/*_v1_1.wav')[::2], 's', {'L': 3.0, 'a': 1.0}),
    'organo': (G_('Keys/Organ/Quiet/NT5_Man3Quiet_*.wav')[:15:2], 's', {'L': 3.4}), 'organo_pedal': (G_('Keys/Organ/Quiet/NT5_PedalQuiet_*.wav')[::3], 's', {'L': 6.0, 'a': 1.2}), 'organo_f': (G_('Keys/Organ/Loud/Rode_Man3Open_*.wav')[1:15:2], 's', {'L': 3.4}),
    'trompas': (G_('Brass/F Horn/sus/*_v2_1.wav')[::1], 's', {'L': 3.0, 'a': 1.0}), 'trombones': (G_('Brass/Tenor Trombone/sus/*_v2_1.wav'), 's', {'L': 2.8, 'a': .9}),
    'arpa': ([f for f in G_('Strings/Harp/*.wav') if re.search(r'_(G1|D2|A2|E3|B3|F4|C5|G5|D6)_', f)], 'c', {'d': 3.4}), 'pizz': (G_('Strings/Cello Section/pizzT/*_v2_RR1.wav'), 'c', {'d': 1.5}), 'spic': (G_('Strings/Cello Section/spic/*_v2_RR1.wav'), 'c', {'d': .7}), 'spic2': (G_('Strings/Cello Section/spic/*_v2_RR2.wav'), 'c', {'d': .7}), 'glock': (G_('Percussion/Glock/*.wav'), 'c', {'d': 3.0}), 'campanas': (G_('Percussion/TB_hit_*.wav'), 'c', {'d': 6.0}),
}
# los golpes: nombre: (archivo, segundos)
P = {
    'gigante_f': ('VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', 2.6), 'gigante_m': ('VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_mf_1.wav', 2.2), 'gigante_p': ('VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_pp_1.wav', 2.0),
    'mano_f': ('VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_f_1.wav', 1.4), 'mano_m': ('VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_mp_2.wav', 1.2), 'mano_p': ('VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_pp_1.wav', 1.0), 'aro': ('VSCO 1 Percussion/drums/other/ethnic/giant/EthnicLargeStick_rimshot_1.wav', .6),
    'bombo_p': ('Percussion/BDrumNewhit_v1_rr1_Sum.wav', 2.8), 'bombo_m': ('Percussion/BDrumNewhit_v4_rr1_Sum.wav', 3.0), 'bombo_f': ('Percussion/BDrumNewhit_v7_rr1_Sum.wav', 3.2), 'tronco1': ('VSCO 1 Percussion/varWood/log_drum/slitdrum0_mp_1.wav', 1.0), 'tronco2': ('VSCO 1 Percussion/varWood/log_drum/slitdrum1_mp_1.wav', 1.0), 'tronco3': ('VSCO 1 Percussion/varWood/log_drum/slitdrum2_ff_1.wav', 1.0),
    'timbal1': ('Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav', 2.8), 'timbal2': ('Percussion/Timpani/Timpani3_Hit_v3_rr1_Sum.wav', 2.8), 'timbal3': ('Percussion/Timpani/Timpani5_Hit_v3_rr1_Sum.wav', 2.6), 'redoble': ('Percussion/Timpani/Rolls/Timpani2_Roll_v3_rr1_Sum.wav', 4.0),
    'gong_p': ('Percussion/gongHit_p.wav', 5.0), 'gong_m': ('Percussion/gongHit_mf.wav', 6.0), 'plato_sube': ('Percussion/susCymb1-cresc-Median_v1.wav', 5.0), 'plato_arco1': ('Percussion/susCymb1-bow-1.wav', 5.0), 'plato_arco2': ('Percussion/susCymb1-bow-3.wav', 5.0), 'roce1': ('Percussion/bassdrum_rub1_v1.wav', 4.0), 'roce2': ('Percussion/bassdrum_rub3_v1.wav', 4.0), 'raro1': ('Percussion/alien1_pp.wav', 4.0), 'raro2': ('Percussion/alien2_f.wav', 4.0),
}
SAL = os.path.normpath(os.path.dirname(os.path.abspath(__file__)) + '/../../public_prueba/mov/extra/audio/orquesta'); WAV = '/tmp/requiem-pruebas/sonidos/orquesta/'
def wav(x, n):
    import wave; os.makedirs(WAV, exist_ok=True); w = wave.open(f'{WAV}{n}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
def hornea(id):
    out = []; PARECE.clear()
    if id.startswith('coro_'):
        for m in (43, 48, 53, 58, 63, 68, 74): lar = id == 'coro_u'; x = coral(azar(f'{id}{m}'), m, id[5:], 7.4 if lar else 5.4); y, a, b = sostenida(x, 6.4 if lar else 4.6, 1.6, .7); out.append((m, y, a, b))
    elif id == 'laud':
        for m in range(36, 88, 5): out.append((m, suelta(laud(m, azar(f'laud{m}')), 3.1), 0, 0))
    elif id == 'golpes':
        for k, (f, d) in P.items():
            if os.path.exists(V + f): out.append((k, suelta(lee_wav(V + f), d, -14, .6 * d), 0, 0))
            else: print('falta', f)
    else:
        fs, c, o = I[id]
        for f in fs:
            x = lee_wav(f); n0 = None if id.startswith('organo') else de_nombre(f); m = altura(x, n0)
            if c == 's': y, a, b = sostenida(x, m=m, **o)
            else: y, a, b = suelta(x, o['d']), 0, 0
            out.append((round(float(m), 2), y, a, b))
        out.sort(key=lambda q: q[0]); z = [];
        for q in out: # (dos notas casi iguales no hacen falta)
            if not z or q[0] - z[-1][0] > 2.6: z.append(q)
        out = z
    r = []
    for m, y, a, b in out: wav(np.concatenate([y[:int(b * SR)], np.tile(y[int(a * SR):int(b * SR)], 2)]) if b else y, f'{id}_{m}'); r.append((m, a_mp3(y, 64 if id != 'golpes' else 72), round(len(y) / SR, 3), a, b, round(nivel(y), 1)))
    return id, r, [round(q, 2) for q in PARECE]
if __name__ == '__main__':
    todos = list(I) + ['laud', 'coro_a', 'coro_o', 'coro_u', 'golpes']; ids = sys.argv[1].split(',') if len(sys.argv) > 1 else todos; os.makedirs(SAL, exist_ok=True)
    with ProcessPoolExecutor(4) as p: H = list(p.map(hornea, ids))
    J = {}; f = SAL + '/orquesta.json'
    if len(sys.argv) > 1 and os.path.exists(f): J = json.load(open(f))['i']
    for id, r, pa in H:
        b = bytearray(); l = []
        for m, d, s, a, q, v in r: l.append([m, len(b), len(d), s, a, q]); b += d
        J[id] = l; open(f'{SAL}/{id}.bin', 'wb').write(b); print(f'{id:13s} {len(b) // 1024:4d} KB', ' '.join(f'{q[0]}' for q in l), '  parecido', pa)
    json.dump({'v': 1, 'i': J}, open(f, 'w'), separators=(',', ':')); print('total', sum(os.path.getsize(f'{SAL}/{k}.bin') for k in J) // 1024, 'KB')
