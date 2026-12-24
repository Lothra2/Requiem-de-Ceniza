"""Forja el nombre del juego (letras.py): del dibujo saca el relieve a cincel, el canto grueso, las grietas con la brasa adentro, lo gastado y lo que el juego necesita para darle vida
(ui/nombre_vivo.ts): <idi>_a.webp (R G hacia dónde mira, B cuánto lo tapa lo de al lado), <idi>_b.webp (R el hierro, G las grietas, B lo grueso que es, que manda cómo se enfría),
<idi>_c.webp (R la figura, G la distancia hacia afuera, B si es canto) y <idi>.webp, el nombre ya pintado, para las pantallas sin tarjeta y las de carga.
Uso: python3 juego/hornear/nombre/forja.py [es,en] [ver]"""
import os, sys, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import letras
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQUI, '../../public_prueba/mov/extra/portada/nombre')
BR, OY = 112, 606  # la brasa de la Q: radio y alto en el dibujo
CANTO = 66
ANCHO = 2048; MI, MD, YA, YB = 300, 300, 1640, -1010  # el borde de aire (para el resplandor y las llamas)

def ruido(h, w, paso, sem, oct=4):
    r = np.random.default_rng(sem); o = np.zeros((h, w), np.float32); a, t = 1., 0.
    for i in range(oct):
        p = max(2., paso/2**i); g = r.random((int(h/p)+3, int(w/p)+3)).astype(np.float32); M = np.float32([[p, 0, -p*r.random()], [0, p, -p*r.random()]]); o += a*cv2.warpAffine(g, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT); t += a; a *= .5
    return o/t
def celdas(h, w, paso, sem, warp=None):
    """La distancia al canto entre dos piedras vecinas (Voronoi): de ahí salen las grietas y los golpes del martillo. Devuelve F1, F2-F1 en puntos y un dado por celda."""
    r = np.random.default_rng(sem); gh, gw = int(h/paso)+3, int(w/paso)+3; P = np.stack(np.meshgrid(np.arange(gw), np.arange(gh)), -1)+r.random((gh, gw, 2))*.9; D = r.random((gh, gw)); Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    if warp is not None: X = X+warp[0]; Y = Y+warp[1]
    U, V = X/paso+.5, Y/paso+.5; iu, iv = np.floor(U).astype(int), np.floor(V).astype(int); f1 = np.full((h, w), 9e9, np.float32); f2 = f1.copy(); dd = np.zeros((h, w), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            a, b = np.clip(iv+dy, 0, gh-1), np.clip(iu+dx, 0, gw-1); q = P[a, b]; d = np.hypot(q[..., 0]-U, q[..., 1]-V).astype(np.float32); m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); dd = np.where(m, D[a, b], dd); f1 = np.minimum(f1, d)
    return f1*paso, (f2-f1)*paso, dd
sua = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
des = lambda m, s: cv2.GaussianBlur(m, (0, 0), max(.3, s))
norm = lambda v: np.asarray(v, float)/np.linalg.norm(v)

def forjar(idi='es', S=2, otra=None):
    """`otra` = (piezas, ancho): forja con el mismo oficio algo que no es el nombre (la barra de carga, barra.py)."""
    L, W, qx = (otra[0], otra[1], -9e5) if otra else letras.armar(idi); w = ANCHO*S; k = w/(W+MI+MD); h = int(round((YA-YB)*k/S/2))*2*S; f = 16; M = np.zeros((h, w), np.uint8); R1 = M.copy(); AC = M.copy()
    pt = lambda q: np.int32(np.round(np.stack([(q[:, 0]+MI)*k*f, (YA-q[:, 1])*k*f], 1)))
    for c, r, p, q, e in L:
        g = np.zeros_like(M)
        for a in p: cv2.fillPoly(g, [pt(a)], 255, cv2.LINE_AA, 4)
        for a in q: cv2.fillPoly(g, [pt(a)], 0, cv2.LINE_AA, 4)
        for a in e: cv2.fillPoly(g, [pt(a)], 255, cv2.LINE_AA, 4)
        M = np.maximum(M, g)
        if r: R1 = np.maximum(R1, g)
        if c == 'É': gg = np.zeros_like(M); cv2.fillPoly(gg, [pt(p[-1])], 255, cv2.LINE_AA, 4); AC = gg
    # las uniones entre pedazos se funden (sin comerse las puntas): cerrar un pelo y alisar el canto
    e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*r+1, 2*r+1)); r1 = max(2, round(9*k)); C = cv2.morphologyEx(M, cv2.MORPH_CLOSE, e(r1)); B = des(C.astype(np.float32)/255, 5.*k)
    U = lambda v: v*k  # de unidades del dibujo a puntos
    sd = np.where(B > .5, cv2.distanceTransform((B > .5).astype(np.uint8), cv2.DIST_L2, 5), -cv2.distanceTransform((B <= .5).astype(np.uint8), cv2.DIST_L2, 5)).astype(np.float32)/k  # en unidades, + adentro
    # el canto mordido: apenas ondulado, con algún bocado donde el hierro se partió
    n1, n2 = ruido(h, w, U(70), 1), ruido(h, w, U(22), 2, 3); bocado = sua(.70, .80, ruido(h, w, U(120), 3, 2))*sua(.52, .66, n2)
    sd = sd-(n1-.5)*9-(n2-.5)*7*sua(26, 0, np.abs(sd))-bocado*15*sua(40, 0, np.abs(sd)); m = np.clip(sd*k+.5, 0, 1); d = np.maximum(sd, 0)
    gor = des(cv2.dilate(d, e(max(1, round(U(60))))), U(26))  # lo grueso que es el trazo por ahí (medio ancho)
    # ---- el relieve: el bisel ancho del cincel, y encima la cara con su lomo; martillada, no fresada
    bi = np.clip(gor*.52, 12, 58); H = np.where(d < bi, d*1.05, bi*1.05+(d-bi)*.30); wx = (ruido(h, w, U(60), 7)-.5)*U(34), (ruido(h, w, U(60), 8)-.5)*U(34)
    f1, f21, _ = celdas(h, w, U(62), 11, wx); cara = sua(.7, 1.25, d/np.maximum(bi, 1)); H -= cara*(1-sua(0, 40, f1/k))*3.4; H += (ruido(h, w, U(30), 12)-.5)*5*sua(3, 20, d)+(ruido(h, w, U(8), 13, 2)-.5)*2.0*sua(2, 10, d)
    # rayones largos del amolado, a lo ancho
    ray = cv2.resize(np.random.default_rng(5).random((h//2, max(2, w//70))).astype(np.float32), (w, h), interpolation=cv2.INTER_LINEAR); ray = ray-des(ray, 3*S); H += ray*2.6*sua(4, 14, d)*(ruido(h, w, U(200), 14, 2))
    # ---- las grietas: juegan con el dibujo de la piedra rota, en racimos; más abajo y alrededor de la Q
    Y = YA-np.mgrid[0:h, 0:w][0]/k; X = np.mgrid[0:h, 0:w][1]/k-MI; r1 = (cv2.dilate(R1, e(max(1, round(U(12))))) > 90).astype(np.float32); r1 = np.clip(des(r1, U(6)), 0, 1); ac = des((cv2.dilate(AC, e(max(1, round(U(10))))) > 90).astype(np.float32), U(5))
    bajo = np.clip(sua(760, -760, Y)*(1-r1)+sua(-330, -650, Y)*r1, 0, 1); q = np.exp(-(((X-qx-520)/760)**2+((Y-300)/620)**2)); wa = (ruido(h, w, U(46), 21)-.5)*U(96), (ruido(h, w, U(46), 22)-.5)*U(96)
    _, g1, _ = celdas(h, w, U(236), 23, wa); _, g2, _ = celdas(h, w, U(104), 24, wa); don = ruido(h, w, U(380), 25, 3)*.66+.035+bajo*.26+q*.17+ac*.5; an = ruido(h, w, U(120), 26, 3)
    raja = lambda g, a: 1-sua(a*.30, a, g/k); v1, v2 = sua(.52, .70, don), sua(.66, .84, don+an*.14); G = np.maximum(raja(g1, 3.5+10*an)*v1, raja(g2, 2.4+5*an)*v2*.8)*sua(1, 9, d); hondo = np.maximum(raja(g1, 15+16*an)*v1, raja(g2, 8+9*an)*v2*.7)
    # la tilde es la brasa que cae: la cabeza al blanco abajo a la izquierda, la cola que se enfría
    ta = np.clip((X-X[ac > .5].min())/max(1, np.ptp(X[ac > .5])), 0, 1) if (ac > .5).any() else X*0; G = np.maximum(G, ac*(sua(.75, .0, ta)*.62+raja(g2, 12)*.6)*sua(0, 30, d)); H -= hondo*13*sua(0, 14, d)
    # ---- hacia dónde mira cada punto
    Hp = des(H*k, .55*S); gx, gy = cv2.Sobel(Hp, cv2.CV_32F, 1, 0, ksize=3)/8, cv2.Sobel(Hp, cv2.CV_32F, 0, 1, ksize=3)/8; N = np.dstack([-gx, gy, np.ones_like(gx)*.92]); N /= np.linalg.norm(N, axis=2)[..., None]
    curv = np.clip((H-des(H, U(12)))/7, -1, 1); tapa = np.clip(1-np.clip(des(H, U(34))-H, 0, 40)/26, .25, 1)
    # ---- el canto grueso: la figura corrida hacia abajo (se la mira desde abajo: monumental)
    pr = U(CANTO); n = int(pr); cz = np.zeros((h, w), np.float32); hon = np.zeros((h, w), np.float32); nb = np.dstack([-cv2.Sobel(des(m, 2.2*S), cv2.CV_32F, 1, 0), cv2.Sobel(des(m, 2.2*S), cv2.CV_32F, 0, 1)]); nb /= np.linalg.norm(nb, axis=2)[..., None]+1e-4; NC = np.zeros((h, w, 2), np.float32); cx = (MI+W/2)*k
    for i in range(1, n+1, max(1, S//2)):
        t = i/n; T = np.float32([[1-.012*t, 0, cx*.012*t], [0, 1, i]]); mm = cv2.warpAffine(m, T, (w, h)); nu = np.clip(mm-np.maximum(m, cz), 0, 1); nn = cv2.warpAffine(nb, T, (w, h)); sel = nu > .02; NC[sel] = nn[sel]; hon = np.where(sel, t, hon); cz = np.maximum(cz, mm)
    cz = np.maximum(m, sua(.34, .66, des(cz, 1.5*S))); canto = np.clip(cz-m, 0, 1); hz = canto > .02; vac = hz & (hon <= 0)
    if vac.any(): qk = e(3*S); hd, nd = cv2.dilate(hon, qk), cv2.dilate(NC, qk)+cv2.erode(NC, qk); hon = np.where(vac, hd, hon); NC = np.where(vac[..., None], nd, NC)
    fuera = cv2.distanceTransform((np.maximum(m, canto) < .5).astype(np.uint8), cv2.DIST_L2, 5)/k
    roce = ruido(h, w, U(16), 31, 3); oxi = sua(.52, .72, ruido(h, w, U(150), 32, 4)); hierro = np.clip(.34+.20*(ruido(h, w, U(90), 33, 4)-.5)+.16*(roce-.5)+.34*np.maximum(curv, 0)*sua(.35, .6, roce+.12)-.26*np.maximum(-curv, 0)-.10*oxi, .05, 1)
    return dict(k=k, S=S, w=w, h=h, m=m, N=N.astype(np.float32), G=G.astype(np.float32), hondo=hondo, gor=gor, d=d, tapa=tapa, curv=curv, hierro=hierro, oxi=oxi, canto=canto, hon=hon, NC=NC, fuera=fuera, X=X, Y=Y, qx=qx, W=W, sd=sd, bajo=bajo.astype(np.float32), ac=ac)

def pintar(F, brasa=1., noche=1.):
    """El nombre quieto con la misma luz que le pone la tarjeta: la luna fría de arriba, la lumbre de abajo, la catedral que arde a la derecha."""
    N, m, G = F['N'], F['m'], F['G']; h, w = m.shape; k = F['k']; al = lambda v: v[..., None]; Nx, Ny, Nz = N[..., 0], N[..., 1], N[..., 2]; V = (0, 0, 1)
    def luz(L, p):
        L = norm(L); dif = np.clip(Nx*L[0]+Ny*L[1]+Nz*L[2], 0, 1); H = norm(np.array(L)+V); return dif, np.clip(Nx*H[0]+Ny*H[1]+Nz*H[2], 0, 1)**p
    fe = F['hierro']; ox = F['oxi']; base = al(fe)*np.array([.93, .97, 1.05])*(1-al(ox)*.5)+al(fe*ox)*np.array([1.05, .66, .42])*.5
    d1, s1 = luz((-.50, .74, .46), 26); d2, s2 = luz((-.62, .52, .58), 7); d3, s3 = luz((.10, -.86, .50), 9); d4, s4 = luz((.86, .08, .50), 16); bajo = F['bajo']; alto = 1-bajo
    c = base*(al(d1*1.22*(.52+.48*alto))*np.array([.88, .96, 1.12])+al(d3*(.10+.52*bajo**1.4))*np.array([1.5, .52, .16])+al(d4*.22)*np.array([1.3, .62, .30])+np.array([.070, .080, .100]))
    c += al(s1*(.50+.6*fe)*(.50+.50*alto))*np.array([.80, .88, 1.0])*1.25+al(np.clip(F['curv'], 0, 1)*d1*(.4+.6*alto))*np.array([.68, .76, .90])*.30+al(s2*.17)*np.array([.58, .66, .80])+al(s3*(.10+.42*bajo))*np.array([1.2, .46, .13])+al(s4*.20)*np.array([1.2, .60, .28]); c *= al(F['tapa']*.75+.25); c *= al(1-.80*np.clip(F['hondo'], 0, 1)*(1-G))
    # lo que arde adentro
    b2, b3 = des(G, k*13), des(G, k*42); fu = np.clip(G*1.25, 0, 1); br = np.dstack([sua(0, .42, fu)*1.25, sua(.16, .86, fu)*.92, sua(.55, 1.15, fu)*.62]); c += (br*1.25+al(b2)*np.array([1.5, .42, .08])*1.15+al(b3)*np.array([1.2, .24, .04])*1.0)*brasa
    # el canto
    Nc = F['NC']; t = F['hon']; lado = np.clip(-Nc[..., 1], 0, 1); cc = np.array([.030, .032, .040])+al(lado*(.10+.55*bajo)*(.35+.65*t))*np.array([.92, .27, .07])*(.75+.5*al(F['hierro']))+al(np.clip(-Nc[..., 0], 0, 1)*.05)*np.array([.6, .75, 1.]); c = c*al(m)+cc*al(1-m)
    a = np.clip(m+F['canto'], 0, 1)
    # la brasa en el ojo de la Q: un carbón negro partido, con el canto encendido
    ux, uy = (F['X']-F['qx']-500)/BR, (F['Y']-OY)/BR; bo = ruido(h, w, BR*k*.9, 44, 3); rr = np.hypot(ux, uy)*(1+(bo-.5)*.34); zz = np.sqrt(np.clip(1-rr*rr, 0, 1)); wb = (ruido(h, w, BR*k*.7, 42)-.5)*BR*k*.8, (ruido(h, w, BR*k*.7, 43)-.5)*BR*k*.8
    v1 = np.abs(ruido(h, w, BR*k*1.05, 47, 3)-.5+(wb[0]/(BR*k))*.10); v2 = np.abs(ruido(h, w, BR*k*.55, 48, 3)-.5); ve = lambda v, a: 1-sua(a*.2, a, v)
    fg = np.clip(ve(v1, .050)*1.05+ve(v2, .040)*.55*sua(.35, .7, bo+.10-uy*.30)+sua(.78, 1.0, rr)*(.50-.45*uy)+ve(v1, .16)*.24, 0, 1.25); mb = np.clip((1-rr)*BR*k+.5, 0, 1)
    cb = al(.03+.20*np.clip(-ux*.45+uy*.62+zz*.5, 0, 1)*(.5+bo))*np.array([.95, .80, .78])+np.dstack([sua(0, .45, fg)*1.45, sua(.22, .95, fg)*1.0, sua(.75, 1.2, fg)*.6])*brasa; c = c*al(1-mb)+cb*al(mb); a = np.maximum(a, mb); c = np.clip(c, 0, None); c = c/(1+np.maximum(0, c-.72)*.62); return np.clip(c, 0, 1), a
def sobre(c, a, fondo, F, brasa=1.):
    """Encima de un fondo: la sombra ancha que lo despega y el resplandor."""
    al = lambda v: v[..., None]; k = F['k']; so = np.clip(des(a, k*60)*1.0+des(a, k*150)*.55, 0, .86); f = fondo*al(1-so); rb = np.hypot(F['X']-F['qx']-500, F['Y']-OY); gl = np.exp(-rb/90)*.55+np.exp(-rb/260)*.16+des(F['G']*F['m'], k*70)+des(np.roll(a, int(k*40), 0), k*90)*.10*sua(400, -500, F['Y']); f = f+al(gl)*np.array([1.3, .36, .07])*brasa; return np.clip(f*al(1-a)+c*al(a), 0, 1)

def guardar(F, idi):
    from PIL import Image
    import json
    os.makedirs(SAL, exist_ok=True); w2, h2 = F['w']//F['S'], F['h']//F['S']; ch = lambda v, t=(w2, h2): cv2.resize(v.astype(np.float32), t, interpolation=cv2.INTER_AREA)
    m, ca = F['m'], F['canto']; al = np.clip(m+ca, 0, 1); q = np.clip(m/np.maximum(al, 1e-3), 0, 1); mez = lambda u, v: u*q+v*(1-q)
    def rgb(n, r, g, b, cal): im = np.dstack([np.clip(ch(v), 0, 1) for v in (r, g, b)]); Image.fromarray((im*255+.5).astype(np.uint8)).save(f'{SAL}/{idi}_{n}.webp', quality=cal, method=6); return os.path.getsize(f'{SAL}/{idi}_{n}.webp')//1024
    # (la figura y el canto comparten el lugar de la normal: donde es canto, hacia dónde mira la pared y qué tan honda queda)
    ka = rgb('a', mez(F['N'][..., 0], F['NC'][..., 0])*.5+.5, mez(F['N'][..., 1], F['NC'][..., 1])*.5+.5, mez(F['tapa'], F['hon']), 93)
    kb = rgb('b', F['hierro'], F['G'], np.clip(F['gor']/90, 0, 1), 90)
    kc = rgb('c', m, np.where(al > .5, F['bajo'], 1-np.clip(F['fuera']/260, 0, 1)), al, 92)
    # el quieto: con su sombra y su resplandor adentro del alfa
    c, a = pintar(F); k = F['k']; un = lambda v: v[..., None]; so = np.clip(des(a, k*60)*.9+des(a, k*150)*.5, 0, .80); rb = np.hypot(F['X']-F['qx']-500, F['Y']-OY); gl = np.exp(-rb/90)*.55+np.exp(-rb/260)*.16+des(F['G']*m, k*70)*1.1; gc = np.clip(un(gl)*np.array([1.3, .36, .07]), 0, 1); ga = gc.max(2)*.9
    A = 1-(1-a)*(1-ga)*(1-so); C = (c*un(a)+(1-un(a))*(gc*.95))/np.maximum(un(A), 1e-3); t = (1500, round(1500*F['h']/F['w'])); Ap = ch(A, t); Cp = np.dstack([ch(C[..., i]*A, t) for i in range(3)])/np.maximum(Ap[..., None], 1e-3)
    Image.fromarray((np.dstack([np.clip(Cp, 0, 1), np.clip(Ap, 0, 1)])*255+.5).astype(np.uint8), 'RGBA').save(f'{SAL}/{idi}.webp', quality=88, method=6, alpha_quality=92)
    # lo que arde, solo, para que lata encima del quieto
    fu = np.clip(F['G']*1.25*m, 0, 1); b2 = des(F['G']*m, k*13); em = np.dstack([sua(0, .42, fu), sua(.16, .86, fu)*.62, sua(.55, 1.15, fu)*.3])+un(b2)*np.array([1.1, .30, .05])+un(np.exp(-rb/70)*.9+np.exp(-rb/200)*.25)*np.array([1., .36, .08]); t2 = (900, round(900*F['h']/F['w'])); Image.fromarray((np.clip(np.dstack([ch(em[..., i], t2) for i in range(3)]), 0, 1)*255).astype(np.uint8)).save(f'{SAL}/{idi}_g.webp', quality=86, method=6)
    # de dónde saltan las chispas y la ceniza: los cantos de arriba y las grietas
    r = np.random.default_rng(9); S = ch(m) > .5; e = S & ~np.roll(S, 1, 0); gg = ch(F['G']*m) > .55; P = []
    for M, n in ((e, 110), (gg, 90)): y, x = np.nonzero(M); i = r.choice(len(x), n, replace=False); P += [[round(float(x[j])/w2, 4), round(float(y[j])/h2, 4)] for j in i]
    k2 = 1/(F['W']+MI+MD); d = dict(w=w2, h=h2, brasa=[round((F['qx']+500+MI)*k2, 4), round((YA-OY)/(YA-YB), 4), round(BR*k2, 4)], caja=[round((MI-40)*k2, 4), round((YA-1040)/(YA-YB), 4), round((F['W']+MI+40)*k2, 4), round((YA+850)/(YA-YB), 4)], unidad=round(k2, 7), puntos=P)
    print(idi, w2, h2, 'KB', ka, kb, kc, os.path.getsize(f'{SAL}/{idi}.webp')//1024, os.path.getsize(f'{SAL}/{idi}_g.webp')//1024); return d

if __name__ == '__main__':
    import json
    ids = (sys.argv[1] if len(sys.argv) > 1 else 'es,en').split(','); J = f'{SAL}/nombre.json'; D = json.load(open(J)) if os.path.exists(J) else {}
    for idi in ids:
        F = forjar(idi)
        if 'ver' in sys.argv:
            c, a = pintar(F); w2, h2 = F['w']//F['S'], F['h']//F['S']; ch = lambda v: cv2.resize(v.astype(np.float32), (w2, h2), interpolation=cv2.INTER_AREA); Y, X = np.mgrid[0:F['h'], 0:F['w']]; fo = np.dstack([np.full((F['h'], F['w']), v, np.float32) for v in (.050, .056, .070)])*(1.25-.5*Y[..., None]/F['h']); o = sobre(c, a, fo, F); cv2.imwrite(f'/tmp/w/nombre_{idi}.png', (ch(o)[..., ::-1]*255).astype(np.uint8)); print(idi, w2, h2)
        else: D[idi] = guardar(F, idi); json.dump(D, open(J, 'w'), separators=(',', ':'))
