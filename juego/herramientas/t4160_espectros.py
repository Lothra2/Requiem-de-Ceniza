"""Lámina de espectrogramas de los sonidos horneados (23 dic 2026): uno por fila de tiempo, 0 a 9 kHz en escala de oído, con la curva de volumen debajo. Sirve para revisarlos sin oídos: huecos,
costuras de un bucle (los `b_` traen dos vueltas: la costura cae justo al medio), zumbidos puros, soplidos, colas cortadas.
  python3 juego/herramientas/t4160_espectros.py <salida.png> <wav...>     COLS=3"""
import sys, os, numpy as np, wave
from scipy import signal
from PIL import Image, ImageDraw
def leer(f): w = wave.open(f); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; return a, w.getframerate()
def una(f, W=520, H=120):
    x, sr = leer(f); n = 1024; hop = max(64, len(x) // W); fr, t, S = signal.stft(x, sr, nperseg=n, noverlap=n - hop if hop < n else 0, boundary=None, padded=True); S = np.abs(S)
    y = np.geomspace(50, 11000, H); idx = np.clip(np.searchsorted(fr, y), 1, len(fr) - 1); M = 20 * np.log10(S[idx][::-1] + 1e-7); M = np.clip((M + 92) / 72, 0, 1); M = np.asarray(Image.fromarray((M * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)) / 255
    c = np.stack([np.clip(M * 2.2, 0, 1), np.clip(M * 2.2 - .7, 0, 1), np.clip(.25 * np.sin(M * 3.1) + np.clip(M * 3 - 2, 0, 1), 0, 1)], -1); im = Image.new('RGB', (W, H + 46), (12, 12, 14)); im.paste(Image.fromarray((c * 255).astype(np.uint8)), (0, 14))
    d = ImageDraw.Draw(im); w = max(1, len(x) // W); e = [20 * np.log10(np.sqrt(np.mean(x[i * w:(i + 1) * w] ** 2)) + 1e-6) for i in range(W)]; d.line([(i, 14 + H + 30 - max(0, min(30, (v + 60) / 2))) for i, v in enumerate(e)], fill=(140, 220, 160)); d.text((3, 1), f'{os.path.basename(f)[:-4]}  {len(x) / sr:.1f}s  pico {np.abs(x).max():.2f}', fill=(230, 220, 190)); return im
if __name__ == '__main__':
    fs = sys.argv[2:]; C = int(os.environ.get('COLS', 3)); I = [una(f) for f in fs]; w, h = I[0].size; o = Image.new('RGB', (w * C, h * ((len(I) + C - 1) // C)));
    for k, i in enumerate(I): o.paste(i, ((k % C) * w, (k // C) * h))
    o.save(sys.argv[1]); print(o.size)
