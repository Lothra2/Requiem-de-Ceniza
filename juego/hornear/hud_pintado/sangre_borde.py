#!/usr/bin/env python3
"""La sangre que entra por los bordes con poca vida (23 dic 2026): tres láminas con su grosor de verdad (película fina y clara en el canto, honda y casi negra en las
esquinas), dedos irregulares que avanzan hacia el medio, gotas que salpicaron, chorros finos que se angostan y brillo mojado. Antes eran tubos con una bolita.
Uso: python3 juego/hornear/hud_pintado/sangre_borde.py   (escribe mov/extra/hud/sangre_{1,2,3}.webp, 960 x 540)"""
import os, numpy as np
from PIL import Image, ImageFilter
W, H = 960, 540; rng = np.random.default_rng(77); D = os.path.join(os.path.dirname(__file__), '..', '..', 'public_prueba', 'mov', 'extra', 'hud')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ruido(esc, oct=5, sem=0):
    r = np.random.default_rng(1000 + sem); o = np.zeros((H, W), np.float32); a, tot = 1.0, 0
    for k in range(oct):
        n = max(2, int(esc * 2 ** k)); g = r.random((n + 3, int(n * W / H) + 4), np.float32); im = Image.fromarray(g).resize((W, H), Image.BICUBIC); o += np.asarray(im) * a; tot += a; a *= .52
    return o / tot
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); w1, w2 = ruido(3, 4, 1) - .5, ruido(3, 4, 2) - .5
u, v = np.abs((xx + w1 * 120) / W * 2 - 1), np.abs((yy + w2 * 90) / H * 2 - 1)
borde = (u ** 3.6 + (v * .97) ** 4.4); n1, n2 = ruido(5, 6, 3), ruido(40, 3, 4)
# (los dedos: el ruido estirado hacia abajo en el canto de arriba y hacia afuera en los costados, para que se lea líquido y no nube)
n3 = np.asarray(Image.fromarray(ruido(9, 4, 9)).resize((W, H * 3), Image.BICUBIC))[:H]
f = borde + (n1 - .5) * .92 + (n3 - .5) * .62 * ss(.35, .0, yy / H) + (n2 - .5) * .10
# los chorros: bajan del canto de arriba, se angostan, se tuercen y terminan en gota
ch = np.zeros((H, W), np.float32)
for i in range(26):
    x0 = rng.uniform(0, W); lado = abs(x0 / W * 2 - 1); L = rng.uniform(40, 150) * (.45 + .95 * lado); r0 = rng.uniform(1.6, 4.2) * (.7 + .6 * lado); fase, am = rng.uniform(0, 6), rng.uniform(1, 5)
    for y in range(int(L)):
        q = y / L; x = x0 + np.sin(y * .035 + fase) * am * q; r = r0 * (1 - .62 * q) + (1.5 * np.exp(-((1 - q) * L / 5) ** 2)); a, b = int(max(0, x - r - 2)), int(min(W, x + r + 3))
        if b > a: ch[y, a:b] = np.maximum(ch[y, a:b], np.clip(1 - (np.abs(np.arange(a, b) - x) / r) ** 2, 0, 1) * (1.05 - .5 * q))
# las gotas que salpicaron: más y más grandes hacia el canto, estiradas hacia afuera
go = np.zeros((H, W), np.float32)
for i in range(520):
    an = rng.uniform(0, 2 * np.pi); rr = rng.uniform(.62, 1.05) ** .8; x, y = W / 2 + np.cos(an) * rr * W / 2 * 1.05, H / 2 + np.sin(an) * rr * H / 2 * 1.05; r = rng.pareto(2.6) * 1.5 + .8; r = min(r, 9) * (.6 + .5 * rr); e = rng.uniform(1, 2.3)
    a, b, c, d = int(max(0, x - r * 3)), int(min(W, x + r * 3 + 1)), int(max(0, y - r * 3)), int(min(H, y + r * 3 + 1))
    if b <= a or d <= c: continue
    Y, X = np.mgrid[c:d, a:b]; dx, dy = X - x, Y - y; p, q = dx * np.cos(an) + dy * np.sin(an), -dx * np.sin(an) + dy * np.cos(an); go[c:d, a:b] = np.maximum(go[c:d, a:b], np.clip(1.15 - np.hypot(p / e, q) / r, 0, 1) * min(1, r / 3 + .3))
def sua(a, s):
    k = np.exp(-.5 * (np.arange(-int(s * 3), int(s * 3) + 1) / s) ** 2); k /= k.sum(); n = len(k) // 2
    for ej in (0, 1): p = np.pad(a, [(n, n) if e == ej else (0, 0) for e in (0, 1)], 'edge'); a = np.apply_along_axis(lambda q: np.convolve(q, k, 'valid'), ej, p)
    return a
for n, (thr, kch, kgo) in enumerate([(1.26, .0, .45), (.98, .75, .8), (.76, 1., 1.)], 1):
    cap = np.clip((f - thr) / .62, 0, 1); cu = ss(0, .035, f - thr); men = np.exp(-((f - thr - .035) / .030) ** 2) * cu; cap = np.clip(cap * .8 + men * .20 + .06 * cu, 0, 1); t = np.maximum(np.maximum(cap, ch * .55 * kch * ss(.10, .5, n1 + borde * .4)), go * .42 * kgo * ss(.35, .95, borde + (n1 - .5)))
    cob = np.maximum(np.maximum(cu, ss(.05, .35, ch) * (kch > 0) * ss(.3, .6, kch + (n1 - .5))), ss(.04, .3, go * kgo) * ss(.30, .8, borde + (n1 - .5) * .8))
    g = sua(np.sqrt(np.clip(t, 0, 1)), 1.7); gy, gx = np.gradient(g); nx, ny = -gx * 26, -gy * 26; nz = 1 / np.sqrt(nx * nx + ny * ny + 1); lz = (nx * -.45 + ny * -.62 + .64) * nz
    esp = np.clip(lz, 0, 1) ** 40 * ss(.03, .16, t) * np.clip(np.hypot(nx, ny) * .9, 0, 1); dif = .50 + .66 * np.clip(lz, 0, 1)
    c0, c1, c2 = np.array([150, 10, 10]), np.array([84, 2, 5]), np.array([20, 0, 2]); k1, k2 = ss(.0, .26, t)[..., None], ss(.22, .85, t)[..., None]; col = (c0 * (1 - k1) + c1 * k1) * (1 - k2) + c2 * k2; col = col * dif[..., None] + esp[..., None] * np.array([255, 190, 176]) * 1.05
    al = cob * (.70 + .26 * ss(0, .4, t)); o = np.dstack([np.clip(col, 0, 255), al * 255]).astype(np.uint8); Image.fromarray(o, 'RGBA').save(f'{D}/sangre_{n}.webp', quality=62, alpha_quality=70, method=6); print(n, os.path.getsize(f'{D}/sangre_{n}.webp') // 1024, 'KB', 'tapa', round(float((al > .3).mean()), 3))
    base = Image.open('/tmp/requiem-pruebas/hud4/n5/i932_pelea.png').convert('RGB').resize((W, H)); base.paste(Image.fromarray(o, 'RGBA'), (0, 0), Image.fromarray(o, 'RGBA')); base.save(f'/tmp/requiem-pruebas/hud4/sangre_{n}.png')
