"""El taller de sonido (23 dic 2026, Rick: "llevarlo a AAA todo"): las herramientas con que `fabrica.py` arma los efectos y los ambientes del juego por capas a partir de
grabaciones CC0 (ver CREDITOS.md). Todo en mono, 44,1 kHz, float. Las grabaciones se leen de $CC0/w (wav pasados a .npy por pasa.py), una por nombre."""
import os, glob, functools, zlib, re, numpy as np
from scipy import signal
SR = 44100; W = os.environ.get('CC0', '/tmp/cc0') + '/w/'
@functools.lru_cache(4000)
def _todos(): return sorted(os.path.basename(f)[:-4] for f in glob.glob(W + '*.npy'))
@functools.lru_cache(4000)
def nombre(k):
    r = [n for n in _todos() if k in n]
    if not r: raise KeyError(k)
    return min(r, key=len)
@functools.lru_cache(300)
def _lee(n): a = np.load(W + n + '.npy').astype(np.float32); a = a - a.mean(); return a / (np.abs(a).max() + 1e-9)
SUAVE = re.compile(r'swosh|swish|air_|yell|death|mnstr|ogre|giant|shade|grunt|roar|troll|monster|scream|alien|howl|moan|breath|growl|snarl|grumble|bark|wolf|burble|loop|gong|bell|creak|squeak|doorOpen|door_0|unsheathe|cave_in|fire|flame|spell|thunder|rustle|ghost|burp|zombie|human|book|paper|coin|cloth|belt|chain', re.I)
@functools.lru_cache(900)
def _golpe(n): # (lo que golpea arranca en el golpe: se le saca lo de antes, si no el tajo llega tarde al cuerpo)
    a = _lee(n)
    if len(a) > SR * 1.7 or SUAVE.search(n): return a
    w = int(.004 * SR); e = np.convolve(np.abs(a), np.ones(w) / w, 'same'); i = max(0, int(np.argmax(e > e.max() * .34)) - int(.0025 * SR)); b = a[i:].copy(); m = min(len(b), int(.0015 * SR)); b[:m] *= np.linspace(0, 1, m); return b
def G(k, t0=0.0, t1=None):
    """Una grabación (el nombre más corto que contiene `k`), a pico 1, de t0 a t1 segundos."""
    a = _golpe(nombre(k)); a = a[int(t0 * SR):None if t1 is None else int(t1 * SR)].copy(); return a / (np.abs(a).max() + 1e-9)
def azar(s): return np.random.default_rng(zlib.crc32(s.encode()))
def db(v): return 10 ** (v / 20)
def tono(x, r):
    """Cambia el tono y el largo juntos (como una cinta): r > 1 más agudo y corto."""
    if abs(r - 1) < 1e-3 or len(x) < 8: return x
    n = max(4, int(len(x) / r)); y = lp(x, SR * 0.46 / r, 4) if r > 1.02 else x; return np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y).astype(np.float32)
def _f(t, f, o): return signal.butter(o, np.clip(np.array(f) / (SR / 2), 1e-4, 0.995), t, output='sos')
def lp(x, f, o=2): return signal.sosfilt(_f('low', f, o), x).astype(np.float32)
def hp(x, f, o=2): return signal.sosfilt(_f('high', f, o), x).astype(np.float32)
def bp(x, a, b, o=2): return signal.sosfilt(_f('band', [a, b], o), x).astype(np.float32)
def pico(x, f, g, q=1.0):
    """Un realce (dB) en campana."""
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w); b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A]); return signal.lfilter(b / a[0], a / a[0], x).astype(np.float32)
def fun(x, a=0.002, b=0.02):
    x = x.copy(); n, m = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if n > 1: x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    if m > 1: x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    return x
def cae(x, tau, t0=0.0):
    """Caída exponencial desde t0 (segundos) con constante tau."""
    t = np.arange(len(x)) / SR; return (x * np.where(t < t0, 1, np.exp(-(t - t0) / tau))).astype(np.float32)
def sube(x, tau): t = np.arange(len(x)) / SR; return (x * (1 - np.exp(-t / tau))).astype(np.float32)
def corta(x, d, fin=0.03): return fun(x[:int(d * SR)], 0, fin)
def hasta(x, d):
    """Los primeros `d` segundos, y el último tramo se va apagando (24 dic 2026, Rick: "que no se corten de golpe". Antes era un recorte a tijera y la explosión se callaba en seco)."""
    n = int(d * SR); return x if len(x) <= n else fun(x[:n], 0, min(1.4, d * .45))
def suelta(x, r=70.0, tope=11.0, t0=.12):
    """Nada se desploma: si el volumen cae más rápido que `r` dB por segundo levanta lo que quedó de cola (hasta `tope` dB), como un compresor que suelta despacio."""
    w = int(.012 * SR); m = len(x) // w
    if m < 12: return x
    e = 10 * np.log10((x[:m * w].reshape(m, w).astype(np.float64) ** 2).mean(1) + 1e-10); k = r * .012; q = e.copy()
    for i in range(1, m): q[i] = max(e[i], q[i - 1] - k)
    g = np.clip(q - e, 0, tope) * (e > e.max() - 58) * (np.arange(m) * .012 > t0); g = np.convolve(np.pad(g, 3, mode='edge'), np.hanning(9)[1:-1] / np.hanning(9)[1:-1].sum(), 'valid'); return (x * db(np.interp(np.arange(len(x)), (np.arange(m) + .5) * w, g))).astype(np.float32)
def sat(x, k): return (np.tanh(k * x) / np.tanh(k)).astype(np.float32)
def al_reves(x): return x[::-1].copy()
def dura(x, d):
    n = int(d * SR); return x[:n] if len(x) >= n else np.concatenate([x, np.zeros(n - len(x), np.float32)])
def mez(*capas):
    """Capas (sonido, segundo en que entra, dB)."""
    n = max(int(t * SR) + len(x) for x, t, _ in capas); y = np.zeros(n, np.float32)
    for x, t, g in capas: i = int(t * SR); y[i:i + len(x)] += x * db(g)
    return y
def seno(f0, f1, d, curva=5.0):
    """Un golpe de seno que cae de f0 a f1 (el peso de abajo)."""
    t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-curva * t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR).astype(np.float32)
def ruido(d, r, color=0.0):
    n = int(d * SR); w = r.standard_normal(n).astype(np.float32)
    if color: X = np.fft.rfft(w); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 20); w = np.fft.irfft(X * (f / 1000) ** (-color / 2), n).astype(np.float32); w /= np.abs(w).max()
    return w / 3 if not color else w
@functools.lru_cache(40)
def _ir(seg, brillo, pre, s):
    r = azar(f'ir{s}'); n = int(seg * 1.4 * SR); t = np.arange(n) / SR; w = r.standard_normal(n); a = signal.sosfilt(_f('low', brillo, 1), w) * np.exp(-6.9 * t / seg); g = signal.sosfilt(_f('low', brillo * 0.25, 1), r.standard_normal(n)) * np.exp(-6.9 * t / (seg * 1.35)) * 1.4; y = signal.sosfilt(_f('high', 110, 2), a + g); k = int(0.012 * SR); y[:k] *= np.linspace(0, 1, k)
    for _ in range(9): i = int(r.uniform(0.004, 0.05) * SR); y[i] += r.uniform(-1, 1) * 6
    y = np.concatenate([np.zeros(int(pre * SR)), y]); return (y / np.sqrt((y ** 2).sum())).astype(np.float32)
def sala(x, seg=1.0, nivel=-14, brillo=3500, pre=0.012, s=1, cola=None):
    """Reverberación de piedra: `seg` lo que tarda en apagarse, `nivel` en dB respecto del seco."""
    y = signal.fftconvolve(x, _ir(seg, brillo, pre, s)).astype(np.float32); e = np.sqrt((x ** 2).max()) / (np.abs(y).max() + 1e-9); y = y * e * db(nivel); y[:len(x)] += x; return fun(y if cola is None else y[:int((len(x) / SR + cola) * SR)], 0, 0.08)
def rms(x, v=0.05): w = max(2, int(v * SR)); c = np.concatenate([[0], np.cumsum(x.astype(np.float64) ** 2)]); return np.sqrt(np.maximum(1e-12, (c[w:] - c[:-w]) / w)) if len(x) > w else np.array([np.sqrt((x ** 2).mean() + 1e-12)])
def _K(x): return hp(pico(x, 2600, 3.5, 0.7), 60, 2)
def fuerza(x, v=0.1): return 20 * np.log10(rms(_K(x), v).max() + 1e-12)
def topa(x, techo=-1.0):
    """Limitador con anticipación (2 ms) y una pizca de saturación: nunca pasa del techo."""
    T = db(techo); a = np.abs(x)
    if a.max() <= T: return x
    n = int(0.002 * SR); g = np.minimum(1, T / np.maximum(a, 1e-9)); g = -signal.order_filter(-g, np.ones(2 * n + 1), 2 * n) if len(x) < SR * 3 else np.minimum.reduce([np.roll(g, k) for k in range(-n, n + 1, 11)]); h = np.hanning(2 * n + 1); h /= h.sum(); g = np.convolve(np.pad(g, n, mode='edge'), h, 'valid'); y = x * g; return (np.clip(y, -T, T)).astype(np.float32)
def listo(x, nivel=-13, techo=-1.2, v=0.1, fin=0.02):
    """Deja el sonido con su ventana más fuerte de `v` segundos a `nivel` dB (con oído: realce en los medios altos), sin silencio al principio y sin pasarse del techo."""
    x = suelta(hp(x, 32, 2)); q = np.abs(x) > np.abs(x).max() * 0.006; i = max(0, int(np.argmax(q)) - int(0.001 * SR)); j = len(q) - int(np.argmax(q[::-1])); x = x[i:min(len(x), j + int(0.01 * SR))]; x = fun(x, 0.0008, max(fin, min(.12, len(x) / SR * .34))) # (el final nunca más corto que un tercio del sonido: un paso o un puño que termina a tijera se oye como un chasquido)
    for _ in range(3): x = topa(x * db(nivel - fuerza(x, v)), techo)
    return x
