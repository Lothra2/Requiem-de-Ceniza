#!/usr/bin/env python3
"""Hornea el fuego, el humo y el polvo del juego: corre `fluido.cpp` (simulación 3D), pasa cada cuadro a pixel art con `hojas.py` y arma las hojas en
juego/public_prueba/mov/fx (una imagen de índices por hoja y fx.json con sus cuadros). El juego las pinta del color de cada elemento.
  g++ -O3 -march=native -ffast-math -fopenmp juego/hornear/fuego3d/fluido.cpp -o /tmp/fluido
  python3 juego/hornear/fuego3d/hornear.py [solo,estas]      (unos 12 min las 26, 4 núcleos; `SIN_SIM=1` usa lo ya simulado en /tmp/fx)"""
import sys, os, json, subprocess
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hojas
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); SAL = os.path.join(RAIZ, 'public_prueba', 'mov', 'fx'); TMP = '/tmp/fx'; os.makedirs(SAL, exist_ok=True); os.makedirs(TMP, exist_ok=True)
# nombre: escena, semilla, tamaño en puntos, agrandado, y cómo se pasa a índices
F = dict(tope=1.0); H = {
    'estallido_c1': ('estallido', 1, 15, 1, F), 'estallido_c2': ('estallido', 2, 15, 1, F), 'estallido_c3': ('estallido', 5, 17, 1, F),
    'estallido_s1': ('estallido', 8, 21, 1, F), 'estallido_s2': ('estallido', 11, 22, 1, F), 'estallido_l1': ('estallido', 9, 38, 1, F),
    'estallido_m1': ('estallido', 3, 28, 1, F), 'estallido_m2': ('estallido', 4, 30, 1, F), 'estallido_g1': ('estallido', 1, 48, 1, F), 'estallido_g2': ('estallido', 7, 52, 1.1, F), 'estallido_x': ('estallido', 6, 86, 1.75, F),
    'hoguera_p1': ('hoguera', 1, 9, 1, dict(tope=0.72)), 'hoguera_p2': ('hoguera', 2, 11, 1, dict(tope=0.74)), 'hoguera_c1': ('hoguera', 3, 16, 1, dict(tope=0.8)), 'hoguera_c2': ('hoguera', 4, 18, 1, dict(tope=0.8)), 'hoguera_m': ('hoguera', 5, 27, 1, dict(tope=0.86)), 'hoguera_g': ('hoguera', 6, 42, 1, dict(tope=0.92)),
    'bola_c': ('bola', 1, 5, 1, dict(tope=0.85)), 'bola_m': ('bola', 2, 8, 1, F), 'bola_g': ('bola', 3, 13, 1, F),
    'columna_c': ('columna', 1, 16, 1, F), 'columna_g': ('columna', 2, 32, 1.1, F),
    'onda_s': ('onda', 5, 58, 1, F), 'onda_l': ('onda', 6, 99, 1.15, F),
    'onda_c': ('onda', 1, 42, 1, F), 'onda_m': ('onda', 2, 76, 1, F), 'onda_g': ('onda', 3, 124, 1.35, F), 'onda_x': ('onda', 4, 164, 1.8, F),
    'nube_m': ('nube', 1, 46, 1, dict(tapa=0.8)), 'nube_g': ('nube', 2, 78, 1.25, dict(tapa=0.8)),
    'remolino_c': ('remolino', 1, 18, 1, {}), 'remolino_m': ('remolino', 2, 30, 1, {}),
    'vortice_m': ('vortice', 1, 40, 1, dict(tapa=0.7)), 'vortice_g': ('vortice', 2, 80, 1.3, dict(tapa=0.7)),
    'nubarron_m': ('nubarron', 1, 62, 1.1, dict(tapa=0.5)), 'nubarron_g': ('nubarron', 2, 92, 1.5, dict(tapa=0.5)),
    'polvo_c': ('polvo', 1, 24, 1, {}), 'polvo_m': ('polvo', 2, 44, 1, {}), 'polvo_g': ('polvo', 3, 76, 1.2, {}),
}
FPS = dict(estallido=24, hoguera=20, bola=24, columna=30, onda=24, nube=12, nubarron=12, polvo=20, remolino=20, remolino_f=20, vortice=20)
# (cuánto relieve lleva el fuego de cada escena: hojas.modela)
MODELA = dict(estallido=(1.15, 0.92, 0.32), columna=(1.3, 0.92, 0.3), onda=(1.0, 0.95, 0.12), bola=(0.7, 0.96, 0.15), hoguera=(0.5, 1.0, 0.08), remolino_f=(1.0, 0.92, 0.2))
LAZO = dict(hoguera=(32, 1), bola=(16, 1), nube=(32, 1), nubarron=(32, 1), remolino=(32, 1), remolino_f=(32, 1), vortice=(32, 1))
def contraste(b):
    """La luz del humo abierta de punta a punta (el gas y el polvo salían todos del mismo gris)."""
    A = b[:, 1]; L = b[:, 2]; v = L[A > 0.2]; 
    if len(v) < 50: return b
    lo, hi = np.percentile(v, 4), np.percentile(v, 97); b = b.copy(); b[:, 2] = np.clip((L - lo) / max(1e-3, hi - lo), 0, 1) * 0.74 + 0.03; return b
def empaca(nom, grupos, meta):
    """grupos: lista de listas de cuadros (índices, ax, ay). Cada cuadro recortado, en renglones de hasta 1024."""
    cu = []; X = Y = alto = 0; ANCHO = 1024; pone = []
    for g in grupos:
        fila = []
        for I, ax, ay in g:
            ys, xs = np.nonzero(I)
            if not len(ys): fila.append([0, 0, 0, 0, 0, 0]); continue
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; w, h = int(x1 - x0), int(y1 - y0)
            if X + w > ANCHO: X = 0; Y += alto + 1; alto = 0
            pone.append((I[y0:y1, x0:x1], X, Y)); fila.append([X, Y, w, h, int(ax - x0), int(ay - y0)]); X += w + 1; alto = max(alto, h)
        cu.append(fila)
    im = np.zeros((Y + alto, max(p[1] + p[0].shape[1] for p in pone)), np.uint8)
    for a, x, y in pone: im[y:y + a.shape[0], x:x + a.shape[1]] = a
    # (cada índice por 9: así ni un redondeo del navegador lo confunde con el de al lado)
    Image.fromarray(im * 9, 'L').convert('RGB').save(os.path.join(SAL, nom + '.webp'), lossless=True, quality=100, method=6); return dict(w=int(im.shape[1]), h=int(im.shape[0]), cu=cu, **meta)
def una(nom):
    es, sem, z, ag, k = H[nom]; p = f'{TMP}/{nom}.bin'
    if not (os.environ.get('SIN_SIM') and os.path.exists(p)): subprocess.run(['/tmp/fluido', es, p, str(sem), str(z), str(ag)], check=True)
    V = hojas.leer(p); meta = dict(fps=FPS[es])
    if es in LAZO: n, _ = LAZO[es]; V = [(hojas.lazo(b, n), ax, ay) for b, ax, ay in V]; meta['lazo'] = 1
    if es in MODELA: V = [(hojas.modela(b, z, *MODELA[es]), ax, ay) for b, ax, ay in V]
    if es in ('nube', 'nubarron', 'polvo', 'remolino', 'vortice'): V = [(contraste(b), ax, ay) for b, ax, ay in V]
    if es in ('remolino', 'vortice'): e = estria(V[0][0], es, sem); V = [(np.stack([b[:, 0], b[:, 1], b[:, 2], b[:, 3]], 1), ax, ay) for b, ax, ay in V]; V[0][0][:, 1] *= e[0]; V[0][0][:, 2] = np.clip(V[0][0][:, 2] * e[1], 0, 1)
    if es in ('onda', 'polvo', 'remolino', 'remolino_f', 'vortice'): # todo pintado una vez y partido por lo que está delante del centro: sin costura
        (b, ax, ay), (f, _, _) = V; I = hojas.indices(b, **k); frente = (f[:, 0] > 0.11) | (f[:, 1] > 0.2); n = len(I); I = I if es in LAZO else I[:fin(I)]; frente = frente[:len(I)]; frente = rasga(frente)
        g = [[(np.where(~q, i, 0), ax, ay) for i, q in zip(I, frente)], [(np.where(q, i, 0), ax, ay) for i, q in zip(I, frente)]]; meta['capas'] = 2
    elif es == 'bola': g = [[(i, ax, ay) for i in hojas.indices(b, humo=False, **k)] for b, ax, ay in V]; meta['rumbos'] = 16
    else: b, ax, ay = V[0]; I = hojas.indices(b, humo=es != 'hoguera', **k); I = I if es in LAZO else I[:fin(I)]; g = [[(i, ax, ay) for i in I]]
    return empaca(nom, g, meta)
def estria(b, es, sem):
    """Las estrías que giran: el embudo salía liso como una trompeta de barro y el remolino como un plato. Rayas en hélice (o brazos en espiral) que dan vueltas
    enteras en el bucle, con huecos por donde se ve lo de atrás, y el borde de la caja de la simulación que se deshace (cortaba a cuchillo)."""
    T, _, H, W = b.shape; M = b[:, 1].mean(0); ys, xs = np.indices((H, W)).astype(np.float32); r = np.random.default_rng(sem + 40); t = np.arange(T)[:, None, None] / T; tau = 2 * np.pi
    caja = np.clip(np.minimum(np.minimum(xs, W - 1 - xs), ys + 3) / 9, 0, 1)
    if es == 'remolino':
        m = M > 0.1; c = np.full(H, W / 2.0); R = np.full(H, 4.0)
        for y in range(H):
            q = np.nonzero(m[y])[0]
            if len(q) > 3: c[y] = (q[0] + q[-1]) / 2; R[y] = max(4, (q[-1] - q[0]) / 2)
        k = np.ones(9) / 9; c = np.convolve(np.pad(c, 4, 'edge'), k, 'valid'); R = np.convolve(np.pad(R, 4, 'edge'), k, 'valid')
        th = np.arcsin(np.clip((xs - c[:, None]) / R[:, None], -0.99, 0.99)); ph = th - 2 * tau * t + 0.15 * ys; ps = r.random(6) * tau; lento = np.interp(ys, np.arange(0, H + 12, 12), r.random(len(range(0, H + 12, 12)))) * 2.2
        s = 0.5 + 0.26 * np.cos(2 * ph + ps[0] + lento) + 0.24 * np.cos(3 * ph + ps[1] - lento) + 0.18 * np.cos(4 * ph + ps[2]) + 0.12 * np.cos(th * 3 - 3 * tau * t + 0.42 * ys + ps[3]); s = np.clip(s, 0, 1)
        return (0.52 + 0.72 * s) * caja, 0.52 + 0.9 * s
    cx = (M * xs).sum() / M.sum(); cy = (M * ys).sum() / M.sum(); dx = xs - cx; dy = (ys - cy) * 1.9; ro = np.hypot(dx, dy) / (W * 0.5); ph = np.arctan2(dy, dx) + tau * t + 1.9 * np.log(ro + 0.14); ps = r.random(6) * tau
    s = 0.5 + 0.24 * np.cos(3 * ph + ps[0]) + 0.22 * np.cos(5 * ph + ps[1] + 5 * ro) + 0.2 * np.cos(8 * ph + ps[2] - 7 * ro) + 0.14 * np.cos(13 * ph + ps[3] + 9 * ro); s = np.clip(s, 0, 1)
    return (0.2 + 1.0 * s) * caja * np.clip(1.25 - 0.55 * ro, 0.4, 1), 0.5 + 0.85 * s
def rasga(F):
    """El borde de arriba de la mitad de adelante, deshilachado: era un corte recto y, con un cuerpo parado en el medio, se veía como una falda cortada a tijera."""
    al, an = F.shape[1:]; r = np.random.default_rng(5); q = np.interp(np.arange(an), np.arange(0, an + 7, 7), r.random(len(range(0, an + 7, 7)))) * 9 + np.interp(np.arange(an), np.arange(0, an + 3, 3), r.random(len(range(0, an + 3, 3)))) * 4; pun = r.random((al, an)); ys = np.arange(al)[:, None]; out = F.copy()
    for i in range(len(F)):
        m = F[i]; hay = m.any(0); y0 = np.where(hay, m.argmax(0), al)[None, :]; d = ys - y0; out[i] = m & (d + (pun - 0.5) * 4 >= q[None, :])
    return out
def fin(I):
    """Hasta el último cuadro que todavía dice algo."""
    n = [(i > 0).sum() for i in I]; m = max(n); q = len(n)
    while q > 1 and n[q - 1] < m * 0.012: q -= 1
    return q
if __name__ == '__main__':
    solo = sys.argv[1].split(',') if len(sys.argv) > 1 else list(H); J = os.path.join(SAL, 'fx.json'); M = json.load(open(J)) if os.path.exists(J) else {}
    for nom in [h for h in H if any(h == s or h.startswith(s) for s in solo)]:
        M[nom] = una(nom); m = M[nom]; print(nom, m['w'], 'x', m['h'], 'cuadros', sum(len(g) for g in m['cu']), os.path.getsize(os.path.join(SAL, nom + '.webp')) // 1024, 'KB', flush=True); json.dump(M, open(J, 'w'), separators=(',', ':'))
