"""Las letras del nombre del juego, dibujadas a mano para él (24 dic 2026, Rick: "mejora el nombre para que quede mucho más imponente"). Nada de una fuente: cada letra es una
hoja de hierro forjado. Las astas se afinan en la cintura y se abren en espolones, los brazos terminan en picos, a media altura llevan una espina, la R y la M bajan como dos
hojas que enmarcan el segundo renglón, y la Q es el eclipse con la brasa adentro: su cola es la que separa DE de CENIZA.
Unidades: la versal mide 1000 de alto, el renglón está en y=0 y la y sube. Cada letra devuelve (poner, sacar): listas de contornos."""
import numpy as np
P = np.array
def cur(*cmd):
    """Un contorno: el primer elemento es el punto de salida, después ('L',x,y), ('Q',cx,cy,x,y) o ('C',ax,ay,bx,by,x,y)."""
    p = P(cmd[0], float); out = [p]
    for c in cmd[1:]:
        k = c[0]; v = P(c[1:], float).reshape(-1, 2)
        if k == 'L': out.append(v[0])
        else:
            t = np.linspace(0, 1, 28)[1:, None]
            out += list((1-t)**2*p + 2*(1-t)*t*v[0] + t*t*v[1]) if k == 'Q' else list((1-t)**3*p + 3*(1-t)**2*t*v[0] + 3*(1-t)*t*t*v[1] + t**3*v[2])
        p = v[-1]
    return np.array(out)
def trazo(pts, w, n=26):
    """Una hoja que sigue una curva: pasa por los puntos y su ancho cambia de uno a otro (0 en las puntas)."""
    q = P(pts, float); q = np.vstack([2*q[0]-q[1], q, 2*q[-1]-q[-2]]); c, a = [], []
    for i in range(1, len(q)-2):
        t = np.linspace(0, 1, n, endpoint=i == len(q)-3)[:, None]; p0, p1, p2, p3 = q[i-1:i+3]
        c.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3)); u = t[:, 0]; u = u*u*(3-2*u); a.append(w[i-1]*(1-u)+w[i]*u)
    c = np.vstack(c); a = np.concatenate(a); d = np.gradient(c, axis=0); d /= np.hypot(*d.T)[:, None]+1e-9; N = np.stack([-d[:, 1], d[:, 0]], 1); return np.vstack([c+N*a[:, None]/2, (c-N*a[:, None]/2)[::-1]])
def hoja(p0, c1, c2, p3, an, n=90):
    """Una hoja sobre una cúbica: `an` son pares (dónde, ancho) y entre ellos el ancho corre suave (monótono, sin quiebres)."""
    from scipy.interpolate import PchipInterpolator
    t = np.linspace(0, 1, n)[:, None]; A, B, Cc, D_ = [P(v, float) for v in (p0, c1, c2, p3)]; c = (1-t)**3*A+3*(1-t)**2*t*B+3*(1-t)*t*t*Cc+t**3*D_
    d = 3*(1-t)**2*(B-A)+6*(1-t)*t*(Cc-B)+3*t*t*(D_-Cc); d /= np.hypot(*d.T)[:, None]+1e-9; N = np.stack([-d[:, 1], d[:, 0]], 1); w = PchipInterpolator(*zip(*an))(t[:, 0])[:, None]/2; return np.vstack([c+N*w, (c-N*w)[::-1]])
def esp(x, y, dx, alto=58, cae=0):
    """La espina: sale del canto de un asta hacia `dx`."""
    return cur((x, y+alto), ('Q', x+dx*.18, y+alto*.30, x+dx, y+cae), ('Q', x+dx*.20, y-alto*.22, x, y-alto*.86), ('L', x-dx*.6, y))
def asta(cx, w, y0=0, y1=1000, ci=.17, ct=(78, 78), cb=(78, 78), sube=(16, 16), baja=(14, 14), hoja=None, cort=26):
    """Un asta de hierro: cintura, espolones arriba y abajo (`ct`, `cb` cuánto salen a cada lado) y, si `hoja`, la punta que baja hasta ahí."""
    h = w/2; m = h*(1-ci); q = h*(1-ci*.42); L = y1-y0; a = min(230, L*.24); ym = (y0+y1)/2
    c = [(cx-h-ct[0], y1+sube[0]), ('Q', cx-h*.2, y1-cort, cx+h*.1, y1-cort*.55), ('Q', cx+h*.7, y1-cort*.2, cx+h+ct[1], y1+sube[1]), ('Q', cx+h+8, y1-46, cx+q, y1-a), ('Q', cx+m, ym+a*.5, cx+m, ym)]
    if hoja is None: c += [('Q', cx+m, ym-a*.5, cx+q, y0+a), ('Q', cx+h+8, y0+46, cx+h+cb[1], y0-baja[1]), ('Q', cx+h*.4, y0+cort*.7, cx, y0+cort*.4), ('Q', cx-h*.5, y0+cort*.5, cx-h-cb[0], y0-baja[0]), ('Q', cx-h-8, y0+46, cx-q, y0+a)]
    else:
        px, py, dv = hoja; c += [('Q', cx+m, ym-a*.5, cx+q*.98, y0+a), ('C', cx+h*1.02, y0-40, cx+h*.86+dv*.3, (y0+py)/2, px, py), ('C', cx-h*.60+dv*.3, (y0+py)/2+40, cx-h*1.10, y0-20, cx-q, y0+a)]
    c += [('Q', cx-m, ym-a*.5, cx-m, ym), ('Q', cx-m, ym+a*.5, cx-q, y1-a), ('Q', cx-h-8, y1-46, cx-h-ct[0], y1+sube[0])]; return cur(*c)
def brazo_alto(x, X, y=1000, g=96, pico=258, sale=30):  # el de arriba de E, F, T: la hoja que termina en pico hacia abajo
    return cur((x, y-6), ('Q', (x+X)/2, y-20, X-6, y+26), ('Q', X-6, y-120, X+sale, y-pico), ('Q', X-74, y-g*1.62, X-140, y-g*1.04), ('Q', (x+X)/2, y-g*.78, x, y-g*1.12))
def brazo_bajo(x, X, y=0, g=100, pico=330, sale=46):    # el de abajo: el pico sube
    return cur((x, y+8), ('Q', (x+X)/2, y+22, X-20, y-24), ('Q', X-4, y+120, X+sale, y+pico), ('Q', X-86, y+g*1.86, X-170, y+g*1.12), ('Q', (x+X)/2, y+g*.80, x, y+g*1.2))
def brazo_medio(x, X, y=512, g=74, ala=118):            # el del medio: corto, con la punta de lanza
    return cur((x, y+g*.62), ('Q', (x+X)/2, y+g*.36, X-52, y+g*.52), ('Q', X-34, y+ala*.7, X-16, y+ala*1.16), ('Q', X-8, y+ala*.34, X+46, y+4), ('Q', X-8, y-ala*.30, X-20, y-ala*1.10), ('Q', X-36, y-ala*.6, X-52, y-g*.46), ('Q', (x+X)/2, y-g*.30, x, y-g*.58))
def aro(cx, rx, ry, cy=500, k=.56, pun=1.0):            # el ojal: dos arcos que se encuentran arriba y abajo en una punta apenas marcada
    a = rx*k; b = ry*k; e = rx*.20*pun
    return cur((cx, cy+ry), ('C', cx-a*.9-e*.2, cy+ry-ry*.05*pun, cx-rx, cy+b, cx-rx, cy), ('C', cx-rx, cy-b, cx-a*.9-e*.2, cy-ry+ry*.05*pun, cx, cy-ry), ('C', cx+a*.9+e*.2, cy-ry+ry*.05*pun, cx+rx, cy-b, cx+rx, cy), ('C', cx+rx, cy+b, cx+a*.9+e*.2, cy+ry-ry*.05*pun, cx, cy+ry))

# ------------------------------------------------------------------ el renglón grande
def R():
    p = [asta(178, 208, 40, 1000, ct=(120, 0), sube=(44, 0), hoja=(146, -812, -10)), esp(84, 498, -78),
         cur((170, 1004), ('L', 400, 1000), ('C', 690, 1006, 838, 902, 836, 742), ('C', 830, 590, 690, 500, 470, 462), ('L', 170, 440)),
         hoja((330, 520), (640, 420), (640, 60), (1090, -168), [(0, 130), (.25, 176), (.5, 190), (.75, 120), (1, 0)]), esp(818, 742, 62, 50)]
    return p, [cur((282, 902), ('L', 392, 904), ('C', 552, 902, 626, 834, 624, 742), ('C', 616, 640, 530, 566, 400, 546), ('L', 282, 540))]
def E(ac=False):
    p = [asta(156, 200, ct=(92, 30), cb=(92, 30), sube=(26, 0), baja=(20, 0)), esp(72, 512, -66), brazo_alto(150, 612), brazo_medio(200, 486), brazo_bajo(150, 640)]
    if ac: p += [hoja((286, 1078), (420, 1120), (560, 1250), (836, 1500), [(0, 0), (.18, 74), (.42, 104), (.7, 66), (1, 0)])]
    return p, []
def Q():
    cx = 500
    p = [aro(cx, 500, 556), esp(6, 500, -84, 62), esp(994, 500, 84, 62)]; s = [aro(cx, 298, 452)]
    q = [esp(cx-302, 500, 92, 52), esp(cx+302, 500, -92, 52), hoja((330, 452), (620, 220), (980, -260), (846, -850), [(0, 0), (.16, 84), (.4, 166), (.62, 150), (.85, 74), (1, 0)]), esp(852, -262, 84, 46, -30)]
    return p, s, q
def U():
    return [cur((-36, 1030), ('Q', 100, 976, 170, 984), ('Q', 240, 994, 330, 1010), ('Q', 262, 956, 252, 790), ('Q', 238, 640, 238, 500), ('C', 238, 250, 300, 110, 440, 104), ('C', 560, 100, 634, 200, 640, 360), ('Q', 644, 640, 632, 790), ('Q', 628, 950, 548, 1008), ('Q', 690, 976, 828, 1032),
        ('Q', 748, 960, 744, 790), ('Q', 738, 560, 742, 360), ('Q', 744, 160, 842, -34), ('Q', 740, 20, 664, 40), ('Q', 560, -36, 472, -44), ('Q', 448, -80, 434, -160), ('Q', 420, -78, 388, -46), ('C', 190, -36, 58, 110, 56, 400), ('Q', 52, 640, 50, 790), ('Q', 40, 950, -36, 1030)), esp(58, 540, -72)], []
def I():
    return [asta(176, 210, ct=(88, 88), cb=(88, 88), sube=(22, 22), baja=(22, 22)), esp(88, 512, -74, 64), esp(264, 512, 74, 64)], []
def M():
    p = [asta(150, 104, 0, 940, ct=(-20, -20), cb=(74, 74), sube=(0, 0), baja=(18, 18), ci=.12), asta(1064, 214, 40, 1000, ct=(0, 124), sube=(0, 44), hoja=(1096, -812, 10)), esp(1160, 498, 78),
         cur((20, 1040), ('Q', 150, 978, 300, 1002), ('Q', 420, 640, 640, 262), ('L', 596, -70), ('Q', 560, 20, 520, 120), ('Q', 330, 520, 178, 800), ('Q', 100, 900, 98, 900), ('Q', 80, 980, 20, 1040)),
         cur((960, 1004), ('L', 1100, 1000), ('L', 1064, 820), ('Q', 830, 420, 596, -70), ('L', 566, 132), ('Q', 760, 560, 960, 1004))]
    return p, []
# ------------------------------------------------------------------ el renglón chico
def D():
    return [asta(156, 210, ct=(80, 0), cb=(80, 0), sube=(22, 0), baja=(22, 0)), cur((150, 1002), ('L', 360, 1000), ('C', 660, 1000, 836, 800, 836, 500), ('C', 836, 200, 660, 0, 360, 0), ('L', 150, -2)), esp(820, 500, 70, 60)], [cur((262, 896), ('L', 360, 896), ('C', 540, 890, 620, 730, 620, 500), ('C', 620, 270, 540, 110, 360, 104), ('L', 262, 104))]
def C():
    return [cur((742, 700), ('Q', 700, 800, 716, 1046), ('Q', 640, 978, 560, 1018), ('C', 240, 1080, 0, 850, 0, 500), ('C', 0, 150, 230, -80, 540, -36), ('Q', 660, -6, 764, 96), ('Q', 800, 180, 806, 322), ('Q', 700, 130, 560, 96), ('C', 350, 70, 226, 250, 226, 500), ('C', 226, 760, 350, 930, 540, 904), ('Q', 660, 880, 742, 700)), esp(8, 500, -72, 60)], []
def N():
    return [asta(140, 112, 0, 980, ct=(86, 0), cb=(70, 70), sube=(40, 0), baja=(16, 16), ci=.12), asta(780, 112, 0, 1000, ct=(80, 74), cb=(0, 0), sube=(16, 24), baja=(0, 0), ci=.12), cur((40, 1020), ('Q', 150, 980, 296, 1002), ('Q', 520, 560, 836, 190), ('L', 826, -110), ('Q', 760, 10, 700, 90), ('Q', 420, 480, 150, 850))], []
def Z():
    return [cur((92, 1000), ('Q', 60, 860, 18, 700), ('Q', 130, 850, 240, 900), ('L', 500, 900), ('Q', 330, 560, 20, 60), ('L', -10, -16), ('Q', 300, 24, 676, -20), ('Q', 700, 150, 752, 322), ('Q', 640, 160, 520, 104), ('L', 262, 108), ('Q', 420, 440, 720, 900), ('L', 762, 1022), ('Q', 420, 980, 92, 1000)), trazo([(190, 512), (382, 520), (590, 500)], [0, 66, 0])], []
def A():
    return [cur((452, 1150), ('Q', 480, 1010, 540, 880), ('Q', 700, 420, 900, 90), ('Q', 930, 30, 1000, -18), ('Q', 830, 20, 610, -18), ('Q', 680, 60, 660, 140), ('Q', 560, 480, 420, 800), ('L', 372, 890)), cur((452, 1150), ('L', 470, 800), ('Q', 300, 420, 196, 120), ('Q', 190, 40, 270, -16), ('Q', 130, 22, -50, -18), ('Q', 50, 40, 90, 130), ('Q', 260, 560, 372, 890)), trazo([(130, 330), (300, 322), (520, 340), (690, 324)], [0, 78, 78, 40])], []
def O():
    return [aro(470, 470, 540), esp(6, 500, -70, 58), esp(934, 500, 70, 58)], [aro(470, 262, 430)]
def F():
    return [asta(156, 210, ct=(88, 30), cb=(80, 80), sube=(24, 0), baja=(18, 18)), esp(66, 512, -66), brazo_alto(150, 620), brazo_medio(200, 500)], []
def S():
    return [trazo([(640, 800), (520, 930), (330, 960), (176, 850), (190, 690), (400, 540), (590, 400), (610, 200), (450, 46), (230, 40), (60, 190)], [60, 96, 120, 176, 216, 226, 216, 176, 120, 100, 60]), cur((590, 850), ('Q', 640, 940, 660, 1040), ('Q', 690, 860, 700, 690), ('Q', 660, 770, 600, 810)), cur((100, 140), ('Q', 60, 40, 30, -46), ('Q', 10, 130, 0, 320), ('Q', 50, 240, 110, 190))], []
def H():
    return [asta(156, 206, ct=(80, 80), cb=(80, 80), sube=(20, 20), baja=(18, 18)), asta(760, 206, ct=(80, 80), cb=(80, 80), sube=(20, 20), baja=(18, 18)), trazo([(200, 500), (458, 520), (720, 500)], [88, 70, 88]), esp(458, 536, 0.001, 1)], []
ANCHO = {'R': 846, 'É': 706, 'E': 706, 'Q': 1000, 'U': 826, 'I': 352, 'M': 1260, 'D': 850, 'C': 800, 'N': 900, 'Z': 760, 'A': 950, 'O': 940, 'F': 680, 'S': 700, 'H': 920}
LETRA = {'R': R, 'É': lambda: E(True), 'E': E, 'Q': Q, 'U': U, 'I': I, 'M': M, 'D': D, 'C': C, 'N': N, 'Z': Z, 'A': A, 'O': O, 'F': F, 'S': S, 'H': H}

def armar(idi='es'):
    """El nombre armado: una lista de (letra, renglón, poner, sacar, encima) en unidades del renglón grande, y su caja."""
    out = []; arriba = 'RÉQUIEM' if idi == 'es' else 'REQUIEM'; x = 0
    par = {('R', 'É'): 34, ('R', 'E'): 34, ('É', 'Q'): 66, ('E', 'Q'): 66, ('Q', 'U'): 112, ('U', 'I'): 104, ('I', 'E'): 112, ('E', 'M'): 54}; pos = {}
    for i, c in enumerate(arriba):
        if i: x += par.get((arriba[i-1], c), 80)
        g = LETRA[c](); mov = lambda L: [q+P([x, 0.]) for q in L]; out.append((c, 0, mov(g[0]), mov(g[1]), mov(g[2]) if len(g) > 2 else [])); pos[i] = x; x += ANCHO[c]
    W = x; qx = pos[2]
    # el segundo renglón: DE entre la hoja de la R y la cola de la Q, CENIZA entre la cola y la hoja de la M
    k = .455; yb = -664
    def chico(t, x0, x1, tr):
        an = [ANCHO[c]*k for c in t]; s = min(tr, (x1-x0-sum(an))/max(1, len(t)-1)); w = sum(an)+s*(len(t)-1); xx = (x0+x1-w)/2; a0 = xx
        for c, a in zip(t, an):
            g = LETRA[c](); f = lambda L: [q*k+P([xx, yb]) for q in L]; out.append((c, 1, f(g[0]), f(g[1]), f(g[2]) if len(g) > 2 else [])); xx += a+s
    chico('DE' if idi == 'es' else 'OF', 372, qx+640, 190); chico('CENIZA' if idi == 'es' else 'ASH', qx+1080, W-372, 210 if idi == 'es' else 480)
    return out, W, qx
