"""La tela de quien anda (29 dic 2026, Rick: «no tiene movimiento en ropas»). La falda del molde (`ropero.Molde`) tira a su lugar con fuerza para no darse vuelta al agacharse, y por eso al andar iba pegada al muslo, a la par: una tabla.
Acá la misma red se suelta con su peso y el aire de lo que avanza: el muslo la empuja y ella llega tarde, cada eslabón después que el de arriba.

Un clip en bucle la pide con `clip['tela'] = {'falda': dict(...)}` (lo leen `gente_ropa.mueve` y `cambia_clips.py`); el que no la pide sale como siempre. Lo que se le puede decir:
    forma        cuánto tira a su lugar (1/s²; el molde de siempre, 50)                          freno     cuánto la frena el aire (1/s)
    aire         (adelante, a los lados, atrás): cuántas veces el viento de lo que avanza le da a cada parte. Lo de adelante, poco: si no se mete entre las piernas
    golpe, cae   el rebufo de cada pierna: cuando la de su lado se va atrás la cola de ese lado sube (m/s) y cuando vuelve, cae. `cae`: en qué momento del ciclo pega el de la izquierda (el de la derecha, medio ciclo después)
    late, ola    la ola que baja de la cadera al ruedo, una por paso (m/s²), y cuántas olas caben en el paño          abre   cuánto se aparta a los lados (m/s²)
    corte        [(u, desde qué v, cuánto agarra todavía)]: por dónde está abierta. La casaca de Lavit no es un aro: sin esto la rodilla empuja lo de adelante y la falda entera se va con ella, como una campana
    ciclos       cuántos ciclos de andar trae el clip
    La capa también: toda ella cuenta como «atrás». Si los faldones vuelan, la capa tiene que volar más que ellos o le asoman por la espalda."""
import math, numpy as np
from gente_ropa import _choca, _piso, _tensa, cierra, cu, n3, qmat, qinv, sm
def partes(u):
    """De la vuelta de la falda (u: 0 adelante, un cuarto su izquierda): cuánto es adelante, a los lados y atrás, y de qué lado (1 su izquierda, -1 su derecha)."""
    th = 2 * math.pi * np.asarray(u, float); c = np.cos(th); ad, at = sm(.30, .88, c), sm(.25, .85, -c); return ad, np.clip(1 - ad - at, 0, 1), at, np.sin(th)
def de_espalda(pa):
    """Una capa: toda ella va atrás. De qué lado cae cada punto, por dónde está en la espalda."""
    x = pa.X0[:, 0] - pa.X0[:, 0].mean(); return 0 * x, 0 * x, 1 + 0 * x, np.clip(x / max(np.abs(x).max(), 1e-6), -1, 1)
def abierta(pa, corte):
    """Los hilos del paño con lo que sostiene cada uno, después de abrirlo por donde diga `corte`."""
    kt, kc = pa.kt.copy(), pa.kc.copy() if np.ndim(pa.kc) else np.full(len(pa.E), float(pa.kc)); a, b = pa.u[pa.E[:, 0]], pa.u[pa.E[:, 1]]; vm = (pa.v[pa.E[:, 0]] + pa.v[pa.E[:, 1]]) / 2
    for u, v0, queda in corte: x, y = (a - u + .5) % 1 - .5, (b - u + .5) % 1 - .5; k = (x * y <= 0) & (np.abs(x - y) > 1e-6) & (np.abs(x - y) < .25) & (vm > v0); kt[k] *= queda; kc[k] *= queda
    return kt, kc
def corre(pa, F, fps, v, forma=5.0, freno=2.73, aire=(1.0, 1.6, 2.6), golpe=0.0, cae=.40, sube=.5, late=0.0, ola=.8, fase=0.0, abre=0.0, corte=(), ciclos=1, piso=.012, off=None, segundos=3.2, veces=12, pesa=1.0):
    """La red suelta sobre un cuerpo que da la vuelta. F: (T, Q) de los huesos del cuerpo por cuadro. Da los puntos de cada cuadro, ya cerrados."""
    T, Q = F; n = len(T); ci = n - 1; D = ci / fps; pasos = max(5, int(round(240 / fps))); dt = 1 / fps / pasos; X = pa.X0.copy(); V = np.zeros_like(X); T0, Q0 = pa.reposo; R0 = qmat(qinv(Q0)); off = pa.off if off is None else off; w = pa.w; kt, kc = abierta(pa, corte); ad, la, at_, si = partes(pa.u) if pa.cerrada else de_espalda(pa); th = 2 * math.pi * pa.u if pa.cerrada else math.pi + 0 * pa.u; ho = np.stack([np.sin(th), 0 * th, np.cos(th)], 1); no = ho * .8 + n3(0, .6, 0); hv = np.clip(pa.v, 0, 1)
    vz = -v * (ad * aire[0] + la * aire[1] + at_ * aire[2]); wl, wr = sm(-.35, .35, si), sm(.35, -.35, si); atras = np.clip(at_ + .75 * la, 0, 1); a = int(1.0 * fps); b = int(.6 * fps); L = [(lambda e: (T0 + (T[0] - T0) * e, cu.qslerp(Q0, Q[0], e)))(float(sm(0, 1, (i + 1) / a))) for i in range(a)] + [(T[0], Q[0])] * b; ini = len(L); vu = max(2, int(math.ceil(segundos / D))) + 1; L += [(T[k % ci], Q[k % ci]) for k in range(ci * vu + 1)]; ant = None; O = []
    for c, (t, q) in enumerate(L):
        en = float(sm(0, ini, c)); fr = 2 * math.pi * ciclos * (c - ini) / ci; A, B = pa.b.en(t, q); R = qmat(q) @ R0; De = np.einsum('vk,vkij,vj->vi', pa.Wi, R[pa.I], pa.X0) + np.einsum('vk,vki->vi', pa.Wi, (t - np.einsum('bij,bj->bi', R, T0))[pa.I])
        if ant is None: ant = (A, B, De)
        g_ = golpe * atras * (wl * math.cos(fr - 2 * math.pi * cae) + wr * math.cos(fr - 2 * math.pi * (cae + .5))); Va = np.stack([0 * g_, sube * np.maximum(g_, 0), vz - g_], 1) * en; Fo = no * (late * hv * np.sin(2 * fr - 2 * math.pi * (ola * hv + fase) + .5 * si))[:, None] * en + ho * (abre * hv * (la + .5 * at_))[:, None] * en
        for k in range(pasos):
            e1 = (k + 1) / pasos; A1, B1 = ant[0] + (A - ant[0]) * e1, ant[1] + (B - ant[1]) * e1; P = X.copy(); D1 = ant[2] + (De - ant[2]) * e1; X = X + (V * dt + ((Va - V) * freno + Fo + n3(0, -9.8 * pesa, 0) + (De - X) * forma) * dt * dt) * w[:, None]; X = np.where((w > 0)[:, None], X, D1); _tensa(X, w, pa.E, pa.L, kt, kc, veces); VA = ((A - ant[0]) + (B - ant[1])) / 2 / pasos
            _choca(X, P, w, A1, B1, pa.b.ra, pa.b.rb, VA, off, .22, .030); _piso(X, w, piso); _tensa(X, w, pa.E, pa.L, kt, kc, 2); _choca(X, P, w, A1, B1, pa.b.ra, pa.b.rb, VA, off, 0.0, .030); V = (X - P) / dt; m = np.linalg.norm(V, axis=1, keepdims=True); V *= np.minimum(1, 9.0 / np.maximum(m, 1e-9))
        ant = (A, B, De); O.append(X.copy())
    return cierra(np.array(O[ini + ci * (vu - 1):]), True)
