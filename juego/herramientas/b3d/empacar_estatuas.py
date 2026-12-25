#!/usr/bin/env python3
"""
(25 dic 2026) Las estatuas de los mapas con cuerpos de verdad. Eran muñecos del motor viejo pintados de piedra (cabeza de huevo, hombros de bola) y una, `mon_estatua`, ni siquiera estaba horneada: era un
obstáculo invisible en las abadías. Acá el cuerpo gris de `estatuas_datos.cjs` se talla (pliegues en la tela, grietas, lo que se rompió), pasa a la piedra de su tierra, se gasta con lo que le hace esa
tierra (musgo, arena, nieve, enredadera, brasa, percebes, oro) y se para en su pedestal (`catalogo/pedestales.ts`). Todo son láminas del juego.
  GRANO=0.22 DATOS=./estatuas_datos.cjs SAL=/tmp/w/estatuas/cuadros DIRS=s,so,se node juego/herramientas/b3d/hornear_muertos.cjs     (los cuerpos; con ESC=0.8 SAL=/tmp/w/estatuas/chicos los de una casilla)
  npx tsx juego/herramientas/b3d/estatuas_extra.mts                                      (los pedestales y lo que tienen en la mano)
  python3 juego/herramientas/b3d/empacar_estatuas.py lamina <png> [regex de id|variante]          |      hornear [regex]
Después: `bash juego/hornear/despues.sh`.
"""
import os, sys, json, time, re
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); src = open(os.path.join(AQUI, 'empacar_muertos.py')).read().replace('N0 = 176', 'N0 = 250').split("if __name__ == '__main__':")[0]
g = {'__name__': 'muertos', '__file__': os.path.join(AQUI, 'empacar_muertos.py')}; exec(compile(src, 'empacar_muertos.py', 'exec'), g)
Hoja, A, N0, ALTO, S, rampa, ruido, hexa, borrar, sx, sy, xx, yy = (g[k] for k in ('Hoja', 'A', 'N0', 'ALTO', 'S', 'rampa', 'ruido', 'hexa', 'borrar', 'sx', 'sy', 'xx', 'yy'))
D = '/tmp/w/estatuas/'; CUERPOS = {1.0: D + 'cuadros/', 0.85: D + 'chicos/', 0.7: D + 'minis/'}; g['X'] = D + 'extra/'  # (tres tamaños: ESC=1, 0.85 y 0.7)
ALTO_PED = {'grande': 26, 'medio': 19, 'chico': 12, 'roca': 7}
RU = {k: hexa(v) for k, v in json.load(open(D + 'rampas.json')).items()}
# La piedra de cada figura: la de su tierra un paso más clara que el pedestal, para que la figura se despegue
R_ = {'paramo': ['#14130f', '#26241e', '#3b3830', '#524d43', '#6b6558', '#857d6e', '#a0977f', '#bab094'], 'cementerio': ['#111217', '#1f2229', '#333840', '#4a505a', '#636a74', '#7f868e', '#9ca2a7', '#babfc0'],
      'desierto': ['#28190f', '#452f1f', '#65472f', '#866142', '#a57c57', '#c1986f', '#d8b48a', '#ead0a8'], 'nieve': ['#0f1420', '#1f2838', '#334054', '#4a5a70', '#64768c', '#8293a6', '#a3b2c0', '#c6d2da'],
      'selva': ['#0e140d', '#1c261a', '#2e3b2a', '#43523c', '#5a6b50', '#748566', '#90a07e', '#adba98'], 'infierno': ['#060508', '#0e0d13', '#191820', '#262530', '#373644', '#4d4c5e', '#6a6a80', '#9494ac'],
      'ahogada': ['#0a1114', '#152226', '#24353b', '#354a51', '#4a6269', '#637d83', '#80999c', '#a0b6b6'], 'celestial': ['#312d2c', '#4d4845', '#6c655f', '#8c847a', '#aba194', '#c5bbac', '#dcd2c3', '#eee6d9'],
      'basalto': ['#08080c', '#121319', '#1f2028', '#2f313c', '#434654', '#5b5f70', '#787d90', '#9a9fb2'], 'sal': ['#23282a', '#3b4245', '#596164', '#798183', '#9aa1a0', '#bcc0bc', '#dadcd4', '#eceee8'],
      'caliza': ['#1a1712', '#322d25', '#4d463a', '#6a6152', '#877d6b', '#a39884', '#bdb39d', '#d4cbb5'], 'hielo': ['#0c1a2a', '#1a3148', '#2d4c68', '#456c88', '#648da6', '#89aec0', '#b2cdd8', '#dcecf0']}
R_ = {k: hexa(v) for k, v in R_.items()}
ORO = hexa(['#2a1406', '#55300c', '#865214', '#b57a20', '#dba63a', '#f2cf6a', '#fff0b4']); MUSGO = hexa(['#0e1408', '#1a240e', '#2a3a16', '#3e5320', '#566e2c', '#73893c']); ARENA = hexa(['#6a4c30', '#8a6844', '#a8845a', '#c4a074', '#dcbd92'])
NIEVE, HIELO, SECA, ASCUA = g['NIEVE'], g['HIELO'], g['SECA'], g['ASCUA']; HOJA = hexa(['#101c0a', '#1e3210', '#33501a', '#4d7026', '#6d9034']); ALGA = hexa(['#0c1410', '#16241a', '#243a26', '#385234', '#507046'])

def lee(dis, pose, d, esc=1.0):
    """El cuerpo gris, solo, con su ancla en el medio."""
    g['C'] = CUERPOS[esc]; g['meta'].cache_clear(); return Hoja().cuerpo(dis, pose, d)
def solido(h): return (h.c[..., 3] > 200) & (h.z > -0.5)
def arriba(h): return np.clip(h.n[..., 2] / 127.5 - 1, -1, 1)
def pliegues(h, sem, tope, base=0.0, k=0.2, n=5.2):
    """Los pliegues de la tela por debajo de la cintura: cada fila se envuelve como un cilindro (el ángulo sale de cuánto le falta al borde) y los surcos nacen en la cintura y se abren hacia el ruedo."""
    q = solido(h) & (h.z < tope) & (h.z > base); v = np.zeros((S, S)); rs = np.random.RandomState(sem); f = [(n * (0.8 + 0.5 * rs.rand()), rs.rand() * 6.28, 1.0), (n * 1.9, rs.rand() * 6.28, 0.5), (n * 3.1, rs.rand() * 6.28, 0.28)]
    for y in np.nonzero(q.any(1))[0]:
        x = np.nonzero(q[y])[0]
        if len(x) < 7: continue
        x0, x1 = x.min() - 0.5, x.max() + 0.5; u = np.clip((x - (x0 + x1) / 2) / max(1, (x1 - x0) / 2), -0.985, 0.985); a = np.arcsin(u); zf = np.clip((tope - h.z[y, x]) / max(1, tope - base), 0, 1); d = sum(w * np.cos(a * m + p + zf * 0.5) for m, p, w in f); v[y, x] = -d * k * (0.12 + 0.88 * zf ** 0.7)
    return v
def tallar(h, R, sem, tela=None, contraste=1.0, grietas=1.0, chorrea=1.0, grano=0.12):
    """De cuerpo gris a piedra: su luz, los pliegues, el grano, las manchas del agua que baja y las grietas, a la rampa de esa piedra."""
    q = solido(h); L = h.c[..., 0] * 0.3 + h.c[..., 1] * 0.59 + h.c[..., 2] * 0.11; a, b = np.percentile(L[q], [6, 95]); v = 0.2 + 0.62 * contraste * (L - a) / max(20, b - a); v = np.where(L < a, 0.1 + 0.1 * L / max(1, a), v)
    if tela: v = v + pliegues(h, sem + 40, *tela)
    v = v + (ruido(sem, 2.3, sx, sy) - 0.5) * grano + (ruido(sem + 1, 12, sx, sy) - 0.5) * 0.2 + np.clip(arriba(h), 0, 1) * 0.05
    if chorrea: m = ruido(sem + 2, 2.5, sx, sy * 0.13); v = v - np.clip(m - 0.62, 0, 1) * 0.6 * chorrea * (arriba(h) < 0.55)
    if grietas:
        d = np.abs(ruido(sem + 3, 10, sx, sy) - 0.5); z = ruido(sem + 4, 23, sx, sy) > 0.56; c = q & z & (d < 0.02 * grietas); v = np.where(c, v - 0.42, v); borde = q & np.roll(np.roll(c, 1, 0), 1, 1) & ~c; v = np.where(borde, v + 0.1, v)
    h.c[q, :3] = rampa(R, np.clip(v, 0.0, 1.0), 0.5)[q]; h.v = v; return h
def fin(s):
    """Como `Hoja.fin`, con la sombra de las piezas del motor: casi acostada hacia la derecha, más floja cuanto más lejos del pie."""
    m = s.z > 0.6; som = np.zeros((S, S)); ys, xs = np.nonzero(m & (s.c[..., 3] > 200)); z = s.z[ys, xs]
    for t in (0.0, 0.2, 0.4, 0.6, 0.8, 1.0):
        Y = np.round(ys + z * ALTO + z * 0.1 * t).astype(int); X = np.round(xs + z * 0.8 * t).astype(int); ok = (Y >= 0) & (Y < S) & (X >= 0) & (X < S); np.maximum.at(som, (Y[ok], X[ok]), 1 - 0.55 * np.clip(z[ok] * t / 100, 0, 1))
    if getattr(s, 'flota', False): som[:] = 0  # (la isla no echa sombra en la nada)
    som = borrar(som, 2); a = np.clip(som * 1.25, 0, 1) * 116; libre = s.c[..., 3] == 0; q = libre & (a > 12); s.c[q, :3] = 4; s.c[q, 3] = a[q]; tend = (s.z > 0) & (s.z < 0.3) & (som > 0.2); s.c[tend, :3] *= (1 - som[tend] * 0.42)[:, None]
    al = s.c[..., 3] > 0; ys, xs = np.nonzero(al); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); q = np.s_[y0:y1 + 1, x0:x1 + 1]; c = np.clip(np.round(s.c[q]), 0, 255).astype(np.uint8); n = np.clip(np.round(s.n[q]), 0, 255).astype(np.uint8); z = np.clip(s.z[q], 0, 255.9); h = np.zeros(c.shape, np.uint8); so = s.z[q] > 0; h[..., 0] = np.floor(z); h[..., 1] = np.floor((z % 1) * 255); h[..., 3] = np.where(so, 255, 0); n[~so] = 0
    return dict(c=c, n=n, h=h, ax=int(N0 - x0), ay=int(N0 - y0))
def limpiar(h, minimo=60):
    """Fuera los pedacitos que quedaron en el aire después de un corte: se queda lo que está unido a lo grande."""
    q = solido(h); lab = np.zeros((S, S), int); n = 0; tam = [0]
    for y0, x0 in zip(*np.nonzero(q)):
        if lab[y0, x0]: continue
        n += 1; pila = [(y0, x0)]; lab[y0, x0] = n; c = 0
        while pila:
            y, x = pila.pop(); c += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                Y, X = y + dy, x + dx
                if 0 <= Y < S and 0 <= X < S and q[Y, X] and not lab[Y, X]: lab[Y, X] = n; pila.append((Y, X))
        tam.append(c)
    f = q & (np.array(tam)[lab] < minimo); h.c[f] = 0; h.n[f] = 0; h.z[f] = -1; return h
# ---- lo que le hace cada tierra
def musgo(h, sem, k=0.5, R=MUSGO):
    q = solido(h); u = arriba(h); m = q & (ruido(sem, 5, sx, sy) * 0.7 + ruido(sem + 1, 2, sx, sy) * 0.3 + np.clip(u, -0.4, 1) * 0.24 > 1.05 - k * 0.52); h.c[m, :3] = rampa(R, np.clip(h.v * 0.7 + u * 0.22 + (ruido(sem + 2, 1.7, sx, sy) - 0.5) * 0.5, 0, 1))[m]; return h
def liquen(h, sem, c=((150, 148, 118), (176, 142, 70)), k=0.93):
    q = solido(h);
    for i, col in enumerate(c): m = q & (ruido(sem + i, 2.6, sx, sy) > k - 0.02 * i) & (ruido(sem + 7 + i, 15, sx, sy) > 0.5); h.c[m, :3] = h.c[m, :3] * 0.35 + np.array(col) * 0.65
    return h
def nevar(h, sem, k=0.6):
    """La nieve se queda en lo que mira arriba: la cabeza, los hombros, los brazos, los pliegues."""
    q = solido(h); u = arriba(h); m = q & (u + (ruido(sem, 5, sx, sy) - 0.5) * 0.5 > 1.02 - k * 0.62); up = np.roll(m, 1, 0) & q & ~m; h.c[m, :3] = rampa(NIEVE, np.clip(0.52 + u * 0.4 + (ruido(sem + 1, 2, sx, sy) - 0.5) * 0.3, 0, 0.97))[m]; h.c[up, :3] *= 0.7
    return h
def carambanos(h, sem, n=9):
    """Agujas de hielo que cuelgan de lo que sobresale: donde un punto tiene aire abajo."""
    q = solido(h); r = np.random.RandomState(sem); y, x = np.nonzero(q & ~np.roll(q, -1, 0) & (h.z > 26))
    for i in r.permutation(len(y))[:n]:
        l = int(3 + r.rand() * 7); z = h.z[y[i], x[i]]
        for t in range(l):
            yy_ = y[i] + 1 + t
            if yy_ >= S: break
            for k in (0, 1) if t < l * 0.45 else (0,): h.c[yy_, x[i] + k] = [*HIELO[-1 - min(3, t // 3) - k], 255]; h.z[yy_, x[i] + k] = z - t / ALTO; h.n[yy_, x[i] + k] = [90, 128, 220, 255]
    return h
def arena(h, sem, k=0.5):
    q = solido(h); u = arriba(h); m = q & (u + (ruido(sem, 4, sx, sy) - 0.5) * 0.7 > 1.08 - k * 0.45); h.c[m, :3] = rampa(ARENA, np.clip(0.35 + u * 0.4 + (ruido(sem + 1, 2, sx, sy) - 0.5) * 0.4, 0, 1))[m]; return h
def liana(h, sem, vueltas=2.2, z0=0.0, z1=70.0, hojas=1.0):
    """Una enredadera que sube dándole la vuelta al cuerpo, con sus hojas."""
    q = solido(h); r = np.random.RandomState(sem); f0 = r.rand() * 6.28; p = None
    for t in np.linspace(0, 1, 170):
        z = z0 + (z1 - z0) * t; a = f0 + t * vueltas * 6.28; m = q & (np.abs(h.z - z) < 1.4); ys, xs = np.nonzero(m)
        if len(xs) < 3 or np.sin(a) < -0.12: p = None; continue
        x = xs.min() + (xs.max() - xs.min()) * (0.5 + 0.5 * np.cos(a)); k = np.argmin(np.abs(xs - x) + (h.z[ys, xs].max() - h.z[ys, xs]) * 0.01); y, x = ys[k], xs[k]
        h.c[y, x, :3] = HOJA[1]; h.c[min(S - 1, y + 1), x, :3] = HOJA[0]
        if r.rand() < 0.42 * hojas:
            s = 1 if r.rand() < 0.5 else -1
            for dx, dy, t2 in ((s, -1, 4), (2 * s, -1, 3), (2 * s, 0, 2), (s, 0, 3), (3 * s, 0, 1)):
                X, Y = x + dx, y + dy
                if 0 <= X < S and 0 <= Y < S and h.c[Y, X, 3] > 0: h.c[Y, X, :3] = HOJA[t2]
    return h
def marea(h, sem, z, k=1.0):
    """Hasta donde llega el agua: la piel verde, los percebes en racimos y el borde de sal."""
    q = solido(h); nz = z + (ruido(sem, 6, sx, sy * 0.3) - 0.5) * 16; b = q & (h.z < nz); h.c[b, :3] = h.c[b, :3] * 0.4 + rampa(ALGA, np.clip(h.v * 0.75 + (ruido(sem + 1, 1.9, sx, sy) - 0.5) * 0.5, 0, 1))[b] * 0.6; o = q & (np.abs(h.z - nz) < 0.8); h.c[o, :3] = h.c[o, :3] * 0.55 + np.array([170, 178, 168]) * 0.45
    r = np.random.RandomState(sem + 5); ys, xs = np.nonzero(b & (ruido(sem + 2, 7, sx, sy) > 0.55))
    for i in r.permutation(len(ys))[:int(26 * k)]:
        y, x = ys[i], xs[i]
        for dy, dx, c in ((0, 0, (208, 204, 188)), (0, 1, (150, 148, 136)), (1, 0, (120, 120, 112)), (1, 1, (64, 70, 68))):
            if solido(h)[min(S - 1, y + dy), min(S - 1, x + dx)]: h.c[y + dy, x + dx, :3] = c
    return h
def brasa(h, sem, k=1.0):
    """La grieta que todavía arde: quebrada, en unas zonas y no en todas, con su canto tibio."""
    q = solido(h); d = np.abs(ruido(sem, 9, sx + ruido(sem + 3, 5, sx, sy) * 7, sy) - 0.5); w = ruido(sem + 1, 21, sx, sy); m = q & (d < 0.026 * k) & (w > 0.52); v = np.clip((w - 0.52) * 3.4 + (1 - d / 0.03) * 0.35, 0, 1); h.c[m, :3] = rampa(ASCUA, v * 0.9)[m]; o = q & ~m & (d < 0.075 * k) & (w > 0.55); h.c[o, :3] = h.c[o, :3] * 0.55 + np.array([104, 26, 8]) * 0.45; return h
def oro(h, m, sem=0): m = m & solido(h); h.c[m, :3] = rampa(ORO, np.clip(h.v * 0.95 + 0.06 + (ruido(sem, 2, sx, sy) - 0.5) * 0.2, 0, 1), 0.5)[m]; return h
def ruedo(h, a, b): return solido(h) & (h.z >= a) & (h.z < b)
def lagrimas(h, sem, z, R=SECA, n=2, largo=16, abre=4.5):
    """Lo que le corre por la cara: desde los ojos, buscando lo que baja."""
    q = solido(h); ys, xs = np.nonzero(q & (np.abs(h.z - z) < 1.2)); r = np.random.RandomState(sem)
    if not len(xs): return h
    cx = np.median(xs);
    for i in range(n):
        x = int(round(cx + (i - (n - 1) / 2) * abre)); col = np.nonzero(q[:, x])[0]; c2 = [y for y in col if abs(h.z[y, x] - z) < 1.6]
        if not c2: continue
        y = c2[0]
        for t in range(int(largo * (0.7 + 0.6 * r.rand()))):
            if y >= S - 1 or not q[y, x]: break
            h.c[y, x, :3] = R[min(len(R) - 1, 2 + (t % 5 == 0) + (t < 3))]; y += 1; x += (1 if r.rand() < 0.12 else -1 if r.rand() < 0.12 else 0)
    return h
def cabeza(h):
    """Dónde está la cabeza: lo más alto cerca del eje (las alas suben más, pero por los costados). Devuelve su x y su alto."""
    q = solido(h) & (np.abs(sx) <= 13); z = h.z[q].max(); return int(round(np.median(sx[q & (h.z > z - 9)]))), float(z)
def degollar(h, z, sem, R, esc=1.0):
    """Se le cayó la cabeza: el corte sale quebrado y la piedra de adentro es más clara. Solo la cabeza: las alas y los hombros se quedan."""
    kx, kz = h.cab; z = kz - 15 * esc if z == 'cuello' else z; q = solido(h) & (np.abs(sx - kx) <= 12 * esc + 1); c = z + (ruido(sem, 3.4, sx, sy) - 0.5) * 3.4; f = q & (h.z > c); cab = Hoja(); cab.c[f], cab.n[f], cab.z[f] = h.c[f], h.n[f], h.z[f] - z; h.c[f] = 0; h.n[f] = 0; h.z[f] = -1
    q = solido(h) & (np.abs(sx - kx) <= 10 * esc); o = q & (h.z > c - 3.2); h.c[o, :3] = rampa(R, np.clip(0.78 + (ruido(sem + 1, 1.6, sx, sy) - 0.5) * 0.7, 0.2, 1))[o]; limpiar(h, 160); limpiar(cab, 90); return cab
def romper(h, sem, m):
    """Un pedazo que falta (`m`: dónde), con su canto claro."""
    q = solido(h); f = q & m & (ruido(sem, 5, sx, sy) > 0.18); h.c[f] = 0; h.n[f] = 0; h.z[f] = -1; q = solido(h); o = q & (np.roll(f, 1, 0) | np.roll(f, -1, 0) | np.roll(f, 1, 1) | np.roll(f, -1, 1)); h.c[o, :3] = np.minimum(255, h.c[o, :3] * 1.25 + 22); return h
def acostar(cab, k=1):
    """La cabeza que rodó: de costado (se gira el dibujo de a cuartos) y con el alto de algo que está en el piso."""
    ys, xs = np.nonzero(cab.c[..., 3] > 200)
    if not len(ys): return None
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; im, n = np.rot90(cab.c[y0:y1, x0:x1], k), np.rot90(cab.n[y0:y1, x0:x1], k); hh = im.shape[0]; z = np.where(im[..., 3] > 200, (hh - np.arange(hh))[:, None] / ALTO * 0.9, -1); return im, n, z
def pie_oscuro(s, h, dx, dy, dz):
    """La sombra de contacto que la figura le deja a la losa que pisa."""
    ys, xs = np.nonzero(solido(h) & (h.z < 5)); f = np.zeros((S, S)); Y = np.clip(ys + int(round(dy - dz * ALTO)), 0, S - 1); X = np.clip(xs + int(round(dx)), 0, S - 1); f[Y, X] = 1; f = borrar(f, 4); m = (s.z > dz - 2.5) & (s.c[..., 3] > 200); s.c[m, :3] *= (1 - np.clip(f * 1.5, 0, 0.62))[m][:, None]
def pararse(s, h, dx=0, dy=0, dz=0.0): pie_oscuro(s, h, dx, dy, dz); s.pegar(h.c, h.n, np.where(h.z > -0.5, h.z, -99), N0, N0, dx, dy, dz); return s
def halo(h, R=8.5, roto=0.0, sem=0, col=ORO, z=None):
    """El aro de oro detrás de la cabeza: por delante no tapa la cara."""
    q = solido(h); kx, zt = h.cab; m = q & (h.z > zt - 11) & (np.abs(sx - kx) < 10); yc, xc = np.nonzero(m); cx, cy = xc.mean(), yc.mean() - 1; r = np.hypot(xx - cx, (yy - cy) * 1.06); a = np.arctan2(yy - cy, xx - cx); o = (r > R - 1.4) & (r < R + 1.2)
    if roto: o &= ~((a > -0.9 + sem) & (a < -0.9 + sem + roto))
    o &= ~q; v = 0.55 - 0.4 * np.sin(a - 0.8) * -1; h.c[o, :3] = rampa(col, np.clip(0.52 + 0.42 * np.cos(a + 2.35), 0.1, 1), 0.4)[o]; h.c[o, 3] = 255; h.z[o] = zt - 14 - 0.0 * v[o]; h.n[o] = [128, 200, 190, 255]; return h

# ---------------------------------------------------------------- la estatua entera
TELA = {'santo': (52, 0), 'monje': (50, 0), 'doliente': (51, 0), 'angel': (54, 0), 'angel_roto': (54, 0), 'pide_h': (48, 0), 'pide_m': (48, 0), 'rey': (44, 0, 0.12), 'jarl': (0.1, 0), 'escudera': (0.1, 0), 'caballero': (0.1, 0), 'faraon': (0.1, 0), 'guerrero': (0.1, 0), 'demonio': (0.1, 0)}
RODILLAS = {'rodillas_ora': 0.62, 'rodillas_alza': 0.62, 'postrado': 0.4, 'vencido': 0.5, 'sentado': 0.0, 'caido': 0.0, 'yacente': 0.0}
def figura(dis, pose, d, piedra, sem, esc=1.0, gasto=None, **kw):
    """El cuerpo ya vuelto piedra, con lo que le hizo su tierra (`gasto`: qué tierra; por omisión la de la piedra)."""
    h = lee(dis, pose, d, esc); t = TELA[dis]; e = esc * RODILLAS.get(pose, 1.0); h.esc = esc; h.cab = cabeza(h); R = R_[piedra]; tela = (t[0] * e, t[1], t[2] if len(t) > 2 else 0.19) if t[0] * e > 6 else None
    tallar(h, R, sem, tela, kw.get('contraste', 1.0), kw.get('grietas', 1.0), kw.get('chorrea', 1.0), kw.get('grano', 0.12)); ga = gasto if gasto is not None else piedra; alto = h.z.max(); h.alto = alto
    if ga == 'paramo': musgo(h, sem + 10, 0.44); liquen(h, sem + 11)
    elif ga == 'cementerio': musgo(h, sem + 10, 0.24, hexa(['#0c120c', '#17211a', '#253428', '#374a38', '#4c614a', '#667a60'])); liquen(h, sem + 11, ((158, 164, 152), (120, 132, 118)))
    elif ga == 'desierto': arena(h, sem + 10, 0.55)
    elif ga == 'nieve': nevar(h, sem + 10, 0.62); carambanos(h, sem + 12)
    elif ga == 'selva': musgo(h, sem + 10, 0.52); liana(h, sem + 12, 2.0, 0, alto * 0.86); liana(h, sem + 13, 1.4, 0, alto * 0.6)
    elif ga == 'infierno': brasa(h, sem + 10, 1.0)
    elif ga == 'ahogada': marea(h, sem + 10, alto * 0.52)
    elif ga == 'celestial':
        v = np.abs(ruido(sem + 20, 17, sx + ruido(sem + 21, 6, sx, sy) * 9, sy) - 0.5) < 0.022; m = solido(h) & v; h.c[m, :3] = h.c[m, :3] * 0.74
        if t[0] > 6 and pose not in ('caido', 'sentado'): oro(h, (ruedo(h, 5.4 * esc, 6.8 * esc) | ruedo(h, 8.2 * esc, 8.9 * esc)) & (ruido(sem + 22, 4, sx, sy) > 0.22), sem)
    return h
def estatua(dis, pose, d, tierra, tam='grande', sem=1, ped=None, piedra=None, gasto=None, con=None, corta=None, dx=0, dy=0, aro=0.0, esc=None, luego=None, **kw):
    """Pedestal y figura. `con`: [nombre, dx, dy, dz] lo que tiene en la mano; `corta`: a qué alto le falta la cabeza (o 'cuello')."""
    esc = {'grande': 1.0, 'medio': 0.85, 'chico': 0.7}.get(tam, 1.0) if esc is None else esc; s = Hoja(); dz = 0.0
    if tam: s.extra(f'ped_{ped or tierra}_{tam}'); dz = ALTO_PED[tam] - 0.6
    p = piedra or tierra; h = figura(dis, pose, d, p, sem, esc, gasto if gasto is not None else (tierra if tierra in ('paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial') else None), **kw)
    if aro: halo(h, 12.5 * esc, aro if aro > 0.01 else 0, sem % 3)
    if luego: luego(h)
    cab = None
    if corta: cab = degollar(h, corta, sem + 31, R_[p], esc)
    for q in ([con] if con and isinstance(con[0], str) else con or []):
        o = Hoja().extra(q[0], 0, 0, 0); tallar(o, R_[p], sem + 50 + len(q[0]), None, 1.0, 0.6, 0.5); s.pegar(o.c, o.n, np.where(o.z > -0.5, o.z, -99), N0, N0, q[1] * esc + dx, q[2] * esc + dy, q[3] * esc + dz)
    pararse(s, h, dx, dy, dz)
    if cab is not None:
        r = acostar(cab, 1 if sem % 2 else 3)
        if r: im, n, z = r; kx, ky = kw.get('rodo', (24, 16)); s.pegar(im, n, z, im.shape[1] // 2, im.shape[0] - 2, kx, ky, 0)
    return s
E = estatua
def oros(h, sem=0):
    """Los adornos de un rey de oro: el collar, el cinto, los brazaletes y el paño de la cabeza a rayas."""
    a = h.alto; oro(h, ruedo(h, a * 0.79, a * 0.835) | ruedo(h, a * 0.555, a * 0.585) | (ruedo(h, a * 0.42, a * 0.44)), sem); q = ruedo(h, a * 0.85, a * 1.1) & (np.floor(h.z / 1.7) % 2 == 0); return oro(h, q, sem + 1)
def ojos(h, sem, z, c=((255, 150, 90), (255, 60, 36))):
    """Dos brasas en lo hondo de la cara."""
    q = solido(h); ys, xs = np.nonzero(q & (np.abs(h.z - z) < 1.0) & (h.v < 0.42)); 
    if len(xs) < 2: ys, xs = np.nonzero(q & (np.abs(h.z - z) < 1.0))
    cx = int(round(np.median(xs))); cy = int(round(np.median(ys)))
    for d in (-3, 2):
        for k, col in enumerate(((255, 190, 120), (255, 74, 42))): h.c[cy, cx + d + k, :3] = col
    return h
def sangra(h, sem, z, largo=22, n=2): return lagrimas(h, sem, z, hexa(['#2a0304', '#4a0607', '#7a0c0c', '#a81a14', '#d8402c', '#ff7a58']), n, largo)
def charquito(s, sem, x, y, rx, R, k=1.0):
    """Lo que se juntó en el piso."""
    d = np.hypot(sx - x, (sy - y) * 2) / rx + (ruido(sem, 7) - 0.5) * 0.7; m = (d < 1) & (s.z < 0.2); s._piso(m, rampa(R, np.clip(0.2 + (1 - d) * 0.35 * k + (ruido(sem + 1, 4) - 0.5) * 0.3, 0, 0.95)), 0.11, np.clip(160 + (1 - d) * 240, 160, 245)); return s
def baja(s, sem, x, z, R=None, n=3):
    """Lo que sigue bajando por la cara del pedestal hasta el piso."""
    R = hexa(['#2a0304', '#4a0607', '#7a0c0c', '#a81a14', '#d8402c']) if R is None else R; r = np.random.RandomState(sem)
    for i in range(n):
        X = int(N0 + x + (i - (n - 1) / 2) * 3.4 + r.randint(2)); col = np.nonzero((np.abs(s.z[:, X] - z) < 1.5) & (s.c[:, X, 3] > 200))[0]
        if not len(col): continue
        y = col.max(); l = 0
        while y < S - 1 and s.z[y, X] > 0.3 and s.c[y, X, 3] > 200 and l < 60 - i * 9: s.c[y, X, :3] = R[min(len(R) - 1, 1 + (l % 7 == 0) + (l < 5) + (i == 0))]; y += 1; l += 1; X += (1 if r.rand() < 0.07 else -1 if r.rand() < 0.07 else 0)
    return s
def plumas(s, sem, n=9, r=46, R=None):
    """Las plumas de piedra que se le cayeron."""
    r_ = np.random.RandomState(sem); R = R_['celestial'] if R is None else R
    for i in range(n):
        a, d = r_.rand() * 6.28, r * (0.5 + 0.5 * r_.rand()); x, y = int(N0 + np.cos(a) * d), int(N0 + np.sin(a) * d * 0.5); l = 4 + r_.randint(4); e = 1 if r_.rand() < 0.5 else -1
        for t in range(l):
            X, Y = x + t * e, y - t // 2
            if s.z[Y, X] > 0.3: continue
            for k, c in ((0, R[-2 - (t % 2)]), (1, R[2])): s.c[Y + k, X] = [*c, 255]; s.z[Y + k, X] = 0.4; s.n[Y + k, X] = [128, 128, 250, 255]
    return s
def helada(dis, pose, d, sem, k=0.74, cris=(), hoja=None, dx=0, dy=0):
    """Uno al que el frío agarró como estaba: su ropa de verdad bajo la escarcha, los carámbanos y el hielo que le creció al pie."""
    s = hoja or Hoja(); g['C'] = '/tmp/w/muertos/cuadros/'; g['meta'].cache_clear(); h = Hoja().cuerpo(dis, pose, d); h.escarcha(sem, k, 0.9); q_ = solido(h); h.c[q_, :3] = np.clip(h.c[q_, :3] * 1.22 + np.array([6, 12, 18]), 0, 255); L = (h.c[..., 0] * 0.3 + h.c[..., 1] * 0.59 + h.c[..., 2] * 0.11) / 255; h.v = L; nevar(h, sem + 1, 0.5); carambanos(h, sem + 2, 12)
    for nom, x, y, e in cris: s.extra(nom, x + dx, y + dy, e)
    pararse(s, h, dx, dy, 0); return s
def hielo(dis, pose, d, sem, tam='medio', **kw):
    """Tallada en hielo: más luz, el filo que brilla y lo hondo azul."""
    def brilla(h): q = solido(h); u = h.n[..., 0] / 127.5 - 1; b = q & (u < -0.55) & (ruido(sem + 60, 3, sx, sy) > 0.35); h.c[b, :3] = h.c[b, :3] * 0.4 + HIELO[-1] * 0.6; return h
    return E(dis, pose, d, 'nieve', tam, sem, piedra='hielo', luego=lambda h: brilla(h), contraste=1.15, grietas=0.6, chorrea=0.4, **kw)
def yace(ped, dis, d, piedra, sem, gasto=None, flores=False, dx=0, dy=0):
    """El que duerme sobre su tapa."""
    s = Hoja().extra(ped); h = figura(dis, 'yacente', d, piedra, sem, 0.85, gasto); xs = np.nonzero(solido(h).any(0))[0]; ys, xx_ = np.nonzero(solido(h)); gy = ys + h.z[ys, xx_] * ALTO; pararse(s, h, dx + N0 - (xs.min() + xs.max()) / 2, dy + N0 - (gy.min() + gy.max()) / 2, 20.4)
    if flores:
        r = np.random.RandomState(sem)
        for i in range(26):
            x = int(N0 + (r.rand() - 0.5) * 64); y = int(N0 - 26 + (r.rand() - 0.5) * 22 + (x - N0) * 0.2); z = s.z[y, x]
            if z < 18: continue
            for (a, b), c in zip(((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)), ((250, 230, 170), (150, 20, 26), (110, 12, 20), (196, 44, 44), (214, 70, 62))): s.c[y + b, x + a, :3] = c
    return s
def duelo(k, sem, piedra, gasto, corta=None):
    """El ángel del duelo: de rodillas contra la lápida, con la cara escondida."""
    s = Hoja().extra('estela_' + k, -10, -6); h = figura('angel', 'vencido', 'so' if k != 'musgo' else 's', piedra, sem, 0.7, gasto); cab = degollar(h, 'cuello', sem + 31, R_[piedra], 0.7) if corta else None; pararse(s, h, 17, 12, 0)
    if cab is not None:
        r = acostar(cab, 1)
        if r: s.pegar(r[0], r[1], r[2], r[0].shape[1] // 2, r[0].shape[0] - 2, 34, 20, 0)
    return s
def suplica(L, sem, base='roca', extra=None):
    """Los que pidieron antes, vueltos piedra donde estaban, con las grietas llenas de oro."""
    s = Hoja().extra(extra or 'ped_celestial_' + base); z = 0 if extra else ALTO_PED[base] - 0.6
    for i, q in enumerate(L):
        dis, pose, d, x, y = q[:5]; zz = z
        if len(q) > 5: s.extra('ped_celestial_chico', x, y); zz = ALTO_PED['chico'] - 0.6
        h = figura(dis, pose, d, 'caliza', sem + i * 7, 0.85 if len(q) > 5 else 1.0, 'celestial'); m = np.abs(ruido(sem + i * 7 + 70, 13, sx, sy) - 0.5) < 0.02; oro(h, m & (ruido(sem + i, 17, sx, sy) > 0.42), sem); pararse(s, h, x, y, zz)
    return s
def cielo_caido(dis, pose, d, sem, corre=(0, 0), aro=0.0):
    """El ángel que cayó: tendido en el piso, el icor de oro y las plumas alrededor."""
    s = Hoja(); h = figura(dis, pose, d, 'celestial', sem); 
    if aro: halo(h, 12.5, aro, 1)
    xs = np.nonzero(solido(h).any(0))[0]; ys, xx_ = np.nonzero(solido(h)); gy = ys + h.z[ys, xx_] * ALTO; dx, dy = N0 - (xs.min() + xs.max()) / 2, N0 - (gy.min() + gy.max()) / 2; charquito(s, sem, corre[0], corre[1], 40, ORO, 1.1); plumas(s, sem + 1, 12, 60); s.pegar(h.c, h.n, np.where(h.z > -0.5, h.z, -99), N0, N0, dx, dy, 0); return s
def isla(f, base, sem):
    s = Hoja().extra(f'{base}_{f}'); g_ = isla.memo.get((base, sem))
    if g_ is None: h = figura(('pide_m', 'pide_h')[base == 'islita'], ('rodillas_alza', 'encogido')[base == 'islita'], 'so', 'caliza', sem, 0.85 if base == 'islita' else 1.0, 'celestial'); g_ = isla.memo[(base, sem)] = h
    h = g_; y0 = N0; z = s.z[y0 - 30:y0 + 1, N0]; pararse(s, h, 0, 0, float(max(0, s.z[N0, N0]))); s.flota = True; return s
isla.memo = {}

FAROL = [-6, -68]  # (dónde está la llama viva de la pescadora: `lumbre_focos.ts`)
RECETAS = {
  # cuatro por tierra: las que `piedraDeSuTierra` pone donde había una sola; la `d` es la que llora sangre (el misterio de cada mundo)
  'tie_estatua|paramo_a': lambda: E('caballero', 'guardia', 'so', 'paramo', sem=101, con=['losa_cruz', -13, 5, 0]),
  'tie_estatua|paramo_b': lambda: E('monje', 'ora', 'so', 'paramo', sem=102),
  'tie_estatua|paramo_c': lambda: E('rey', 'cetro', 's', 'paramo', sem=103, corta=88),
  'tie_estatua|paramo_d': lambda: E('doliente', 'llora', 's', 'paramo', sem=104, luego=lambda h: sangra(h, 104, h.alto - 20, 40)),
  'tie_estatua|cementerio_a': lambda: E('angel', 'llora', 'so', 'cementerio', sem=111),
  'tie_estatua|cementerio_b': lambda: E('doliente', 'ora', 'se', 'cementerio', sem=112),
  'tie_estatua|cementerio_c': lambda: E('angel', 'ora', 's', 'cementerio', sem=113),
  'tie_estatua|cementerio_d': lambda: E('doliente', 'llora', 'so', 'cementerio', sem=114, luego=lambda h: sangra(h, 114, h.alto - 20, 40)),
  'tie_estatua|desierto_a': lambda: E('faraon', 'cruzados', 'so', 'desierto', sem=121),
  'tie_estatua|desierto_b': lambda: E('faraon', 'lanza', 's', 'desierto', sem=122, con=['asta', -22, 4, 0]),
  'tie_estatua|desierto_c': lambda: E('faraon', 'cruzados', 'se', 'desierto', sem=123, corta='cuello'),
  'tie_estatua|desierto_d': lambda: E('doliente', 'llora', 'so', 'desierto', sem=124, luego=lambda h: sangra(h, 124, h.alto - 20, 40)),
  'tie_estatua|nieve_a': lambda: E('jarl', 'guardia', 'so', 'nieve', sem=131, con=['losa_cruz', -13, 5, 0]),
  'tie_estatua|nieve_b': lambda: E('escudera', 'lanza', 's', 'nieve', sem=132, con=['asta', -22, 4, 0]),
  'tie_estatua|nieve_c': lambda: E('escudera', 'guardia', 'se', 'nieve', sem=133, con=['losa_cruz', 11, 5, 0]),
  'tie_estatua|nieve_d': lambda: E('doliente', 'llora', 's', 'nieve', sem=134, luego=lambda h: sangra(h, 134, h.alto - 20, 40)),
  'tie_estatua|selva_a': lambda: E('guerrero', 'cruzados', 'so', 'selva', sem=141),
  'tie_estatua|selva_b': lambda: E('guerrero', 'lanza', 's', 'selva', sem=142, con=['asta', -22, 4, 0]),
  'tie_estatua|selva_c': lambda: E('guerrero', 'acecha', 'so', 'selva', sem=143),
  'tie_estatua|selva_d': lambda: E('pide_m', 'encogido', 's', 'selva', sem=144, luego=lambda h: sangra(h, 144, h.alto - 18, 40)),
  'tie_estatua|infierno_a': lambda: E('demonio', 'acecha', 'so', 'infierno', sem=151),
  'tie_estatua|infierno_b': lambda: E('demonio', 'cruzados', 's', 'infierno', sem=152),
  'tie_estatua|infierno_c': lambda: E('caballero', 'guardia_vencida', 'so', 'infierno', sem=153, con=['losa_cruz', -13, 5, 0]),
  'tie_estatua|infierno_d': lambda: E('doliente', 'llora', 'so', 'infierno', sem=154, luego=lambda h: sangra(h, 154, h.alto - 20, 44, 3)),
  'tie_estatua|ahogada_a': lambda: E('santo', 'bendice', 'so', 'ahogada', sem=161),
  'tie_estatua|ahogada_b': lambda: E('doliente', 'farol', 'so', 'ahogada', sem=162, con=['farol', -30, 2, 52]),
  'tie_estatua|ahogada_c': lambda: E('monje', 'llora', 'so', 'ahogada', sem=163),
  'tie_estatua|ahogada_d': lambda: E('doliente', 'llora', 's', 'ahogada', sem=164, luego=lambda h: sangra(h, 164, h.alto - 20, 40)),
  'tie_estatua|celestial_a': lambda: E('angel', 'llama', 'so', 'celestial', sem=171, aro=0.9),
  'tie_estatua|celestial_b': lambda: E('angel', 'guardia', 's', 'celestial', sem=172, aro=0.001),
  'tie_estatua|celestial_c': lambda: E('angel', 'llora', 'se', 'celestial', sem=173),
  'tie_estatua|celestial_d': lambda: E('angel_roto', 'llora', 'so', 'celestial', sem=174, luego=lambda h: sangra(h, 174, h.alto - 20, 40)),
  # el misterio
  'mis_estatua_doliente|piedra': lambda: charquito(baja(E('doliente', 'llora', 'so', 'paramo', sem=201, piedra='caliza', luego=lambda h: sangra(h, 201, h.alto - 20, 44, 3)), 201, 0, 26), 201, 3, 19, 19, g['SANGRE']),
  'mis_estatua_doliente|marmol': lambda: charquito(baja(E('doliente', 'llora', 's', 'celestial', sem=202, gasto='', luego=lambda h: sangra(h, 202, h.alto - 20, 44, 3)), 202, 0, 26), 202, 2, 19, 19, g['SANGRE']),
  # el monasterio (no estaba horneada: un estorbo invisible)
  'mon_estatua|monje': lambda: E('monje', 'ora', 'so', 'cementerio', 'medio', 211, gasto=''),
  'mon_estatua|monje_roto': lambda: E('monje', 'ora', 's', 'cementerio', 'medio', 212, corta='cuello', gasto='', rodo=(20, 14)),
  'mon_estatua|caballero': lambda: E('caballero', 'guardia', 'so', 'cementerio', 'medio', 213, con=['losa_cruz', -13, 5, 0], gasto=''),
  'mon_estatua|caballero_roto': lambda: E('caballero', 'guardia', 's', 'cementerio', 'medio', 214, con=['losa_cruz', -1, 9, 0], corta='cuello', gasto='', rodo=(20, 14)),
  # el camposanto
  'cem2_doliente|velada': lambda: E('doliente', 'ora', 'so', 'cementerio', 'chico', 221),
  'cem2_doliente|llorando': lambda: E('doliente', 'llora', 's', 'cementerio', 'chico', 222),
  'cem2_doliente|monje': lambda: E('monje', 'ora', 'so', 'paramo', 'chico', 223),
  'cem2_doliente|abraza_urna': lambda: E('doliente', 'rodillas_ora', 'so', 'cementerio', 'chico', 224, con=['urna', -7, 4, 0]),
  'cem2_doliente|arrodillada': lambda: E('doliente', 'rodillas_ora', 'se', 'paramo', 'chico', 225),
  'cem_angel|intacta': lambda: E('angel', 'ora', 's', 'cementerio', 'chico', 231),
  'cem_angel|con_musgo': lambda: E('angel', 'llora', 'so', 'paramo', 'chico', 232),
  'cem_angel|rota': lambda: E('angel_roto', 'llora', 'so', 'cementerio', 'chico', 233, corta='cuello', rodo=(15, 9)),
  'cem2_lapida_angel|intacta': lambda: duelo('piedra', 241, 'caliza', 'cementerio'),
  'cem2_lapida_angel|decapitada': lambda: duelo('piedra', 242, 'caliza', 'cementerio', True),
  'cem2_lapida_angel|musgo': lambda: duelo('musgo', 243, 'paramo', 'paramo'),
  'cem2_lapida_angel|hiedra': lambda: duelo('hiedra', 244, 'caliza', 'cementerio'),
  'cem_sarcofago|efigie': lambda: yace('ped_cementerio_sepulcro', 'caballero', 'se', 'cementerio', 251),
  'for2_tumba|efigie': lambda: yace('ped_paramo_sepulcro', 'rey', 'se', 'paramo', 252, ''),
  'for2_tumba|flores': lambda: yace('ped_paramo_sepulcro', 'jarl', 'se', 'caliza', 253, '', True),
  # la cripta: los que guardan
  'cri_estatua_guardian|espada': lambda: E('caballero', 'guardia', 'so', 'cementerio', sem=261, con=['losa_cruz', -13, 5, 0]),
  'cri_estatua_guardian|escudo': lambda: E('caballero', 'guardia_vencida', 's', 'cementerio', sem=262, con=['losa_cruz', -1, 9, 0]),
  'cri_estatua_guardian|musgo': lambda: E('caballero', 'guardia', 'se', 'paramo', sem=263, con=['losa_cruz', 11, 5, 0]),
  'cri_estatua_guardian|ojos': lambda: E('caballero', 'guardia', 's', 'cementerio', sem=264, con=['losa_cruz', -1, 9, 0], luego=lambda h: ojos(h, 264, h.alto - 11)),
  'cri_estatua_guardian|roto': lambda: E('caballero', 'guardia', 'so', 'cementerio', sem=265, con=['losa_cruz', -13, 5, 0], corta='cuello'),
  # la fortaleza
  'for2_estatua_rey|espada': lambda: E('rey', 'guardia', 'so', 'paramo', 'medio', 271, con=['losa_cruz', -13, 5, 0], gasto=''),
  'for2_estatua_rey|cetro': lambda: E('rey', 'cetro', 'so', 'paramo', 'medio', 272, piedra='caliza', gasto=''),
  'for2_estatua_rey|escudo': lambda: E('caballero', 'guardia', 's', 'paramo', 'medio', 273, piedra='caliza', con=['losa_cruz', -1, 9, 0], gasto=''),
  'for2_estatua_rey|decapitada': lambda: E('rey', 'guardia', 's', 'paramo', 'medio', 274, con=['losa_cruz', -1, 9, 0], corta='cuello', gasto='', rodo=(20, 14)),
  'for_estatua_angel|espada': lambda: E('angel', 'guardia', 'so', 'celestial', sem=281, con=['losa_cruz', -13, 5, 0], aro=0.001),
  'for_estatua_angel|orando': lambda: E('angel', 'ora', 's', 'celestial', sem=282, aro=0.001),
  'for_estatua_angel|rota': lambda: E('angel_roto', 'llama', 'so', 'celestial', sem=283, corta='cuello'),
  # el norte: el hielo tallado y los que el frío agarró
  'hie2_estatua|guerrera': lambda: hielo('escudera', 'lanza', 's', 291, con=['asta', -22, 4, 0]),
  'hie2_estatua|angel': lambda: hielo('angel', 'ora', 'so', 292),
  'hie2_estatua|rota': lambda: hielo('jarl', 'guardia', 'so', 293, corta='cuello', con=['losa_cruz', -13, 5, 0], rodo=(20, 14)),
  'hie2_estatua|bestia': lambda: hielo('demonio', 'acecha', 'so', 294),
  'nie2_soldado_hielo|barbaro': lambda: helada('barbaro', 'atrapado_a', 'so', 301, cris=[('cris_c', 0, 2, 0)]),
  'nie2_soldado_hielo|atacando': lambda: helada('barbara', 'atrapado_b', 's', 302, cris=[('cris_a', -14, -8, 0)]),
  'nie2_soldado_hielo|arrodillado': lambda: helada('barbaro', 'rodillas_vencido', 'so', 303, cris=[('cris_b', 12, -10, 0)]),
  'nie2_soldado_hielo|de_pie': lambda: helada('barbara', 'atrapado_c', 'so', 304, cris=[('cris_c', 0, 2, 0)]),
  'nie2_soldado_hielo|grupo': lambda: helada('barbaro', 'rodillas_vencido', 's', 307, cris=[], dx=2, dy=20, hoja=helada('barbara', 'atrapado_b', 'so', 306, cris=[('cris_a', 6, -6, 0)], dx=26, dy=2, hoja=helada('barbaro', 'atrapado_a', 's', 305, cris=[('cris_d', -10, -14, 0), ('cris_b', -6, 4, 0)], dx=-24, dy=0))),
  # la arena: el rey sin sombra, de basalto y oro
  'a2_estatua_rey|en_pie': lambda: E('faraon', 'cruzados', 'so', 'desierto', 'medio', 311, piedra='basalto', gasto='', luego=lambda h: oros(h, 311), chorrea=0),
  'a2_estatua_rey|sin_rostro': lambda: E('faraon', 'lanza', 's', 'desierto', 'medio', 312, piedra='basalto', gasto='', luego=lambda h: oros(h, 312), chorrea=0, corta='cuello', con=['asta', -22, 4, 0], rodo=(20, 14)),
  'a2_estatua_rey|caida': lambda: caido_rey(313),
  # la selva: los guerreros jaguar
  'tem_estatua_jaguar|piedra': lambda: E('guerrero', 'acecha', 'so', 'selva', sem=321),
  'tem_estatua_jaguar|jade': lambda: E('guerrero', 'cruzados', 's', 'selva', sem=322, piedra='jade', gasto='', luego=lambda h: oros(h, 322)),
  'tem_estatua_jaguar|rota': lambda: E('guerrero', 'lanza', 'so', 'selva', sem=323, corta='cuello'),
  # el infierno
  'inf2_estatua|alas': lambda: E('demonio', 'cruzados', 'so', 'infierno', 'medio', 331),
  'inf2_estatua|garra': lambda: E('demonio', 'acecha', 's', 'infierno', 'medio', 332),
  'inf2_estatua|rota': lambda: E('demonio', 'cruzados', 's', 'infierno', 'medio', 333, corta='cuello', rodo=(20, 14)),
  'inf2_estatua|diablillos': lambda: E('caballero', 'guardia_vencida', 's', 'infierno', 'medio', 334, con=['losa_cruz', -1, 9, 0]),
  # la costa de Ysmeral
  'ahg_estatua_santo|con_libro': lambda: E('santo', 'bendice', 'so', 'ahogada', 'medio', 341, con=['libro', -6, 2, 60]),
  'ahg_estatua_santo|orante': lambda: E('santo', 'ora', 's', 'ahogada', 'medio', 342),
  'ahg_estatua_santo|con_llave': lambda: E('santo', 'bendice', 's', 'ahogada', 'medio', 343, con=['llave', 6, 8, 44]),
  'ahg_estatua_santo|bendice': lambda: E('santo', 'bendice', 'se', 'ahogada', 'medio', 344),
  'ahg_estatua_santo|decapitado': lambda: E('santo', 'ora', 'so', 'ahogada', 'medio', 345, corta='cuello', rodo=(20, 14)),
  'ahg_pescadora_estatua|con_red': lambda: E('doliente', 'ora', 'so', 'ahogada', 'medio', 351, luego=lambda h: redes(h, 351)),
  # (la llama viva va en [-6, -68] del ancla, `lumbre_focos.ts`: el farol le cuelga de las manos justo ahí)
  'ahg_pescadora_estatua|con_farol': lambda: E('doliente', 'ora', 'so', 'ahogada', 'medio', 352, con=['farol', -7.0, 5, 37.6]),
  'ahg_pescadora_estatua|rota': lambda: E('doliente', 'llora', 'se', 'ahogada', 'medio', 353, corta='cuello', rodo=(20, 14)),
  # el cielo: los que intentaron antes, los ángeles de pie y los que cayeron
  'cel_estatua_suplica|alzados': lambda: suplica([('pide_m', 'alza', 'so', 0, 0)], 361),
  'cel_estatua_suplica|tendiendo': lambda: suplica([('pide_h', 'tiende', 'so', 0, 0)], 362),
  'cel_estatua_suplica|abrazados': lambda: suplica([('pide_h', 'encogido', 'se', -8, -3), ('pide_m', 'encogido', 'so', 7, 3)], 363),
  'cel_estatua_suplica|rodillas': lambda: suplica([('pide_h', 'rodillas_alza', 'so', 0, 0)], 364),
  'cel_estatua_suplica|encogido': lambda: suplica([('pide_m', 'encogido', 's', 0, 0)], 365),
  'cel_estatua_suplica|postrado': lambda: suplica([('pide_h', 'postrado', 'so', 0, 0)], 366),
  'cel_jardin_estatuas|tres': lambda: suplica([('pide_m', 'alza', 'so', 0, -34, 1), ('pide_h', 'rodillas_alza', 'se', -42, 4, 1), ('pide_m', 'encogido', 's', 34, 18, 1)], 371, extra='jardin'),
  'cel_jardin_estatuas|cinco': lambda: suplica([('pide_h', 'tiende', 's', 0, -36, 1), ('pide_m', 'alza', 'so', 44, -8, 1), ('pide_h', 'rodillas_alza', 'se', -46, -6, 1), ('pide_m', 'encogido', 'so', 28, 26, 1), ('pide_h', 'postrado', 'se', -24, 28, 1)], 372, extra='jardin'),
  'cel_jardin_estatuas|en_fila': lambda: suplica([('pide_m', 'alza', 'so', -52, -14, 1), ('pide_h', 'tiende', 'so', -20, 2, 1), ('pide_m', 'encogido', 'so', 12, 18, 1), ('pide_h', 'rodillas_alza', 'so', 44, 34, 1)], 373, extra='jardin'),
  'cel_jardin_estatuas|con_arbol': lambda: suplica([('pide_h', 'rodillas_alza', 'se', -44, 2, 1), ('pide_m', 'alza', 'so', 44, 2, 1), ('pide_m', 'postrado', 'so', 4, 34, 1)], 374, extra='jardin_arbol'),
  'cel_estatua_angel|entera': lambda: E('angel', 'llama', 's', 'celestial', sem=381, aro=0.001),
  'cel_estatua_angel|sin_cabeza': lambda: E('angel', 'llama', 'so', 'celestial', sem=382, corta='cuello'),
  'cel_estatua_angel|con_espada': lambda: E('angel', 'guardia', 's', 'celestial', sem=383, con=['losa_cruz', -1, 9, 0], aro=0.8),
  'cel_estatua_angel|llorando': lambda: E('angel', 'llora', 'so', 'celestial', sem=384, luego=lambda h: lagrimas(h, 384, h.alto - 20, ORO, 2, 34)),
  'cel_angel_caido|sentado': lambda: cielo_caido('angel', 'sentado', 'so', 391, (0, 8), 0.9),
  'cel_angel_caido|de_espaldas': lambda: cielo_caido('angel_roto', 'caido', 'so', 392, (-10, 6)),
  'cel_angel_caido|boca_abajo': lambda: cielo_caido('angel', 'caido', 's', 393, (0, 14)),
  'cel_angel_caido|sin_alas': lambda: cielo_caido('pide_m', 'postrado', 'so', 394, (4, 4)),
  **{'cel_isla_ruinas|' + v: [(lambda f=f, b=b, s_=s_: isla(f, b, s_)) for f in range(8)] for v, b, s_ in (('con_estatua', 'isla', 401), ('chica', 'islita', 402))},
}
R_['jade'] = hexa(['#04140f', '#0a2a20', '#124536', '#1d6550', '#2f8a6e', '#52ae8f', '#8ad0b4', '#cdf2e0'])
def redes(h, sem):
    """La red que le cuelga de los hombros, con sus nudos."""
    q = solido(h) & (h.z < h.alto * 0.72) & (h.z > h.alto * 0.22); u, w = sx + sy * 0.9 + ruido(sem, 9, sx, sy) * 5, sx - sy * 0.9 + ruido(sem + 1, 9, sx, sy) * 5; m = q & ((np.floor(u) % 6 == 0) | (np.floor(w) % 6 == 0)); h.c[m, :3] = np.array([150, 138, 104]) * (0.55 + 0.6 * np.clip(h.v, 0, 1))[m][:, None]; n = q & (np.floor(u) % 6 == 0) & (np.floor(w) % 6 == 0); h.c[n, :3] = [206, 194, 150]; return h
def caido_rey(sem):
    """El rey al que tumbaron: quedan los pies en el pedestal, y él partido en el piso."""
    s = Hoja().extra('ped_desierto_medio', -14, -8); h = figura('faraon', 'cruzados', 'so', 'basalto', sem, 0.85, '', chorrea=0); oros(h, sem); alto = h.alto; pies = Hoja(); pies.v = h.v; q = solido(h) & (h.z < 12 + (ruido(sem, 3, sx, sy) - 0.5) * 5); pies.c[q], pies.n[q], pies.z[q] = h.c[q], h.n[q], h.z[q]; limpiar(pies, 20); pararse(s, pies, -14, -8, ALTO_PED['medio'] - 0.6)
    t = Hoja(); q = solido(h) & (h.z > 34) & (h.z < alto - 14); t.c[q], t.n[q], t.z[q] = h.c[q], h.n[q], h.z[q]; limpiar(t, 60); r = acostar(t, 1); s.pegar(r[0], r[1], r[2], r[0].shape[1] // 2, r[0].shape[0] - 2, 22, 22, 0); c = Hoja(); q = solido(h) & (h.z > alto - 15); c.c[q], c.n[q], c.z[q] = h.c[q], h.n[q], h.z[q]; limpiar(c, 40); r = acostar(c, 3); s.pegar(r[0], r[1], r[2], r[0].shape[1] // 2, r[0].shape[0] - 2, -22, 30, 0); return s

if __name__ == '__main__':
    modo = sys.argv[1]; pat = (sys.argv[3] if modo == 'lamina' else sys.argv[2]) if len(sys.argv) > (3 if modo == 'lamina' else 2) else '.'; ids = [k for k in RECETAS if re.search(pat, k)]; L = [(k, [fin(q()) for q in (RECETAS[k] if isinstance(RECETAS[k], list) else [RECETAS[k]])]) for k in ids]
    if modo == 'lamina':
        Z = int(os.environ.get('Z', '2')); W = int(os.environ.get('ANCHO', '1800')); x = y = rh = 0; o = Image.new('RGB', (W, 6000), tuple(int(v) for v in os.environ.get('FONDO', '70,66,72').split(',')))
        from PIL import ImageDraw
        d = ImageDraw.Draw(o)
        for k, q in ((k, q[0]) for k, q in L):
            im = Image.fromarray(q['c'], 'RGBA'); im = im.resize((im.width * Z, im.height * Z), Image.NEAREST)
            if x + im.width + 10 > W: x = 0; y += rh + 18; rh = 0
            o.paste(im, (x, y + 12), im); d.text((x + 2, y), k.split('|')[0][:14] + '|' + k.split('|')[1], fill=(255, 230, 150)); x += im.width + 10; rh = max(rh, im.height)
        o.crop((0, 0, W, y + rh + 14)).save(sys.argv[2]); print(len(L), 'estatuas', y + rh)
    if modo == 'hornear':
        f = os.path.join(A, 'manifiesto.json'); man = json.load(open(f)); sello = time.strftime('%d%H%M'); O = man['o']; GR = {}
        TIERRA = {'mon': 'cementerio', 'cem': 'cementerio', 'cem2': 'cementerio', 'cri': 'cementerio', 'for2': 'paramo', 'hie2': 'nieve', 'nie2': 'nieve', 'a2': 'desierto', 'tem': 'selva', 'inf2': 'infierno', 'ahg': 'ahogada', 'cel': 'cielo', 'for': 'celestial', 'mis': 'paramo'}
        for k, fs in L: i, v = k.split('|'); GR.setdefault(v.split('_')[0] if i == 'tie_estatua' else TIERRA[i.split('_')[0]], []).append((k, fs))
        for t, qs in GR.items():
            piezas = sorted(((k, j, q) for k, fs in qs for j, q in enumerate(fs)), key=lambda p: -p[2]['c'].shape[0]); W = 1400; x = y = rh = 0; pos = []
            for k, j, q in piezas:
                h, w = q['c'].shape[:2]
                if x + w > W: x = 0; y += rh; rh = 0
                pos.append((k, j, q, x, y)); x += w; rh = max(rh, h)
            H = y + rh; W2 = max(x_ + q['c'].shape[1] for _, _, q, x_, _ in pos); hoja = {s_: np.zeros((H, W2, 4), np.uint8) for s_ in 'cnh'}; nom = 'o_est_' + t
            if pat != '.': nom += '_' + sello
            for k, j, q, x_, y_ in pos:
                h, w = q['c'].shape[:2]
                for s_ in 'cnh': hoja[s_][y_:y_ + h, x_:x_ + w] = q[s_]
                luz = [82, [208, 40, 32], 10]; i, v = k.split('|'); base = O.get(k) or {'t': 3, 'hu': [3, 3] if i == 'tie_estatua' else [2, 2], 'b': 1, 'tema': 'tierras' if i == 'tie_estatua' else 'monasterio', 'luz': luz if v.endswith('_d') and i == 'tie_estatua' else 0, 'plano': 0}
                if j == 0: base['f'] = []; base.pop('caras', None); O[k] = base
                O[k]['f'].append([nom, x_, y_, w, h, q['ax'], q['ay']])
                if k == 'ahg_pescadora_estatua|con_farol' and 'lu_' + k in O: O['lu_' + k]['f'] = [list(O[k]['f'][0])]
            for s_, suf, tabla in (('c', '', 'atlas'), ('n', '_n', 'rel'), ('h', '_h', 'rel')):
                v = man[tabla].get(nom + suf)
                if v and os.path.exists(os.path.join(A, v[0])): os.remove(os.path.join(A, v[0]))
                a = f'{nom}_{sello}{suf}.webp'; Image.fromarray(hoja[s_], 'RGBA').save(os.path.join(A, a), 'WEBP', lossless=True, method=6); man[tabla][nom + suf] = [a, W2, H]
            print(t, len(pos), 'cuadros', W2, 'x', H, os.path.getsize(os.path.join(A, man['atlas'][nom][0])) // 1024, 'KB', flush=True)
        json.dump(man, open(f, 'w'), separators=(',', ':'))
