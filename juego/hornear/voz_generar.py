# La voz del héroe: genera con FishAudio (TTS) cada línea de voz/lineas.json que falte, la recorta, la iguala y la guarda
# en juego/public/assets/voz/<clase>/<idioma>/<momento>_<n>.mp3, y escribe el índice (assets/voz/indice.json).
#
#   python3 juego/hornear/voz_generar.py                       # lo que falte
#   SOLO=berserker:es:nivel:1 python3 juego/hornear/voz_generar.py   # rehacer una (o varias, separadas por coma)
#   SOLO_INDICE=1 python3 juego/hornear/voz_generar.py          # solo rearmar el índice con lo que hay
#   REPROCESAR=1 ...  # vuelve a recortar e igualar desde los wav que quedaron en el temporal, sin pedir nada a la API
#
# La clave: FISH_API_KEY en el entorno (en la nube de Claude la pone el proxy, y basta cualquier valor). Nunca en el código.
import json, os, sys, subprocess, tempfile, wave, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np

RAIZ = os.path.dirname(os.path.abspath(__file__))
SAL = os.path.join(RAIZ, '..', 'public', 'assets', 'voz')
D = json.load(open(os.path.join(RAIZ, 'voz', 'lineas.json')))
MODELO = os.environ.get('MODELO', 's2.1-pro')
CLAVE = os.environ.get('FISH_API_KEY', 'x')

def tts(texto, ref, salida):
    cuerpo = json.dumps({'text': texto, 'reference_id': ref, 'format': 'wav', 'sample_rate': 44100, 'normalize': True,
                         'latency': 'normal', 'prosody': {'speed': 1, 'volume': 0, 'normalize_loudness': True}}).encode()
    req = urllib.request.Request('https://api.fish.audio/v1/tts', data=cuerpo, method='POST',
        headers={'Authorization': 'Bearer ' + CLAVE, 'Content-Type': 'application/json', 'model': MODELO})
    with urllib.request.urlopen(req, timeout=180) as r: open(salida, 'wb').write(r.read())

def leer(p):
    w = wave.open(p); n = w.getnframes(); sr = w.getframerate(); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    return (a.reshape(-1, ch).mean(1) if ch > 1 else a), sr

def procesar(wav, mp3):
    """Recorta el silencio (umbral -45 dB en ventanas de 20 ms, deja 30 ms antes y 110 después), lleva el habla a -19 dB
    RMS con el pico a -1,5 dB como mucho, funde las puntas y la pasa a mp3 mono de 32 kHz a 48 kbps."""
    a, sr = leer(wav); win = int(sr * 0.02)
    e = np.array([np.sqrt(np.mean(a[i:i + win] ** 2) + 1e-12) for i in range(0, max(1, len(a) - win), win)])
    act = np.where(20 * np.log10(e + 1e-9) > -45)[0]
    if not len(act): raise RuntimeError('sin voz')
    i0 = max(0, act[0] * win - int(sr * 0.03)); i1 = min(len(a), (act[-1] + 1) * win + int(sr * 0.11))
    x = a[i0:i1].copy()
    # las pausas de adentro (el punto entre dos frases) de más de 0,45 s se acortan a 0,4: en la pelea una pausa larga se lee
    # como que la línea terminó
    db = 20 * np.log10(np.array([np.sqrt(np.mean(x[i:i + win] ** 2) + 1e-12) for i in range(0, max(1, len(x) - win), win)]) + 1e-9)
    tramos, k = [], 0
    while k < len(db):
        if db[k] <= -45:
            j = k
            while j < len(db) and db[j] <= -45: j += 1
            if k > 0 and j < len(db) and (j - k) * 0.02 > 0.45: tramos.append((k * win, j * win))
            k = j
        else: k += 1
    for s0, s1 in reversed(tramos):
        q = int(sr * 0.4); x = np.concatenate([x[:s0 + q // 2], x[s1 - q // 2:]])
    rms = np.sqrt(np.mean(x[np.abs(x) > 0.003] ** 2) + 1e-12); g = 10 ** (-19 / 20) / rms
    pico = np.max(np.abs(x)) * g
    if pico > 10 ** (-1.5 / 20): g *= 10 ** (-1.5 / 20) / pico
    x *= g
    fi, fo = int(sr * 0.008), int(sr * 0.04); x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as t: tmp = t.name
    w = wave.open(tmp, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    os.makedirs(os.path.dirname(mp3), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'highpass=f=70', '-ac', '1', '-ar', '32000',
                    '-c:a', 'libmp3lame', '-b:a', '48k', mp3], check=True)
    os.unlink(tmp)
    return round(len(x) / sr, 2)

def trabajos():
    solo = [s for s in os.environ.get('SOLO', '').split(',') if s]
    for cl, ms in D['lineas'].items():
        for m, vs in ms.items():
            for n, l in enumerate(vs, 1):
                for idi in ('es', 'en'):
                    clave = f'{cl}:{idi}:{m}:{n}'; rel = f'{cl}/{idi}/{m}_{n}.mp3'
                    if solo and clave not in solo: continue
                    if not solo and not os.environ.get('REPROCESAR') and os.path.exists(os.path.join(SAL, rel)): continue
                    tono = l.get('tono_' + idi, D['tono'].get(m))
                    yield clave, rel, (f'[{tono}] ' if tono else '') + l[idi], D['voces'][idi][cl]['id']

def uno(t):
    clave, rel, texto, ref = t
    wav = os.path.join(tempfile.gettempdir(), 'voz_' + clave.replace(':', '_') + '.wav')
    try:
        if not (os.environ.get('REPROCESAR') and os.path.exists(wav)): tts(texto, ref, wav)
        dur = procesar(wav, os.path.join(SAL, rel)); return clave, dur
    except Exception as ex: return clave, 'ERROR ' + str(ex)

def indice():
    I = {'v': 1, 'clases': {}}
    for cl, ms in D['lineas'].items():
        for idi in ('es', 'en'):
            for m, vs in ms.items():
                for n, l in enumerate(vs, 1):
                    rel = f'{cl}/{idi}/{m}_{n}.mp3'
                    if os.path.exists(os.path.join(SAL, rel)):
                        I['clases'].setdefault(cl, {}).setdefault(idi, {}).setdefault(m, []).append({'a': rel, 't': l[idi]})
    json.dump(I, open(os.path.join(SAL, 'indice.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(SAL) for f in fs)
    print('índice escrito,', sum(len(v) for c in I['clases'].values() for i in c.values() for v in i.values()), 'archivos,', round(tot / 1e6, 2), 'MB')

if __name__ == '__main__':
    if not os.environ.get('SOLO_INDICE'):
        lista = list(trabajos()); print('a generar:', len(lista))
        with ThreadPoolExecutor(int(os.environ.get('HILOS', '4'))) as ex:
            for r in ex.map(uno, lista): print(*r)
    indice()
