"""La barra de carga (24 dic 2026): una hoja de hierro acostada, con las mismas espinas que las letras del nombre y un canal por donde corre el metal fundido. Sale de la misma forja
(forja.py). Deja <SAL>/barra.webp (el hierro con el canal vacío), barra_l.webp (lo fundido y lo que alumbra alrededor, para sumar encima recortado hasta donde va la carga) y su caja.
Uso: python3 juego/hornear/nombre/barra.py [ver]"""
import sys, os, json, numpy as np, cv2; from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import forja as f, letras; from letras import cur
f.ANCHO, f.MI, f.MD, f.YA, f.YB, f.CANTO = 1800, 330, 330, 290, -300, 30
LAR = 3000
def espiga(x, a, b=46, h=64): return cur((x-b, h), ('Q', x-9, h+24, x, a), ('Q', x+9, h+24, x+b, h), ('L', x+b, -h), ('Q', x+9, -h-24, x, -a), ('Q', x-9, -h-24, x-b, -h), ('L', x-b, h))
cuerpo = cur((-215, 0), ('Q', 40, 20, 130, 66), ('Q', 700, 82, LAR/2, 74), ('Q', LAR-700, 82, LAR-130, 66), ('Q', LAR-40, 20, LAR+215, 0), ('Q', LAR-40, -20, LAR-130, -66), ('Q', LAR-700, -82, LAR/2, -74), ('Q', 700, -82, 130, -66), ('Q', 40, -20, -215, 0))
canal = cur((196, 0), ('Q', 214, 24, 262, 29), ('L', LAR-262, 29), ('Q', LAR-214, 24, LAR-196, 0), ('Q', LAR-214, -24, LAR-262, -29), ('L', 262, -29), ('Q', 214, -24, 196, 0))
P = [cuerpo, espiga(118, 196, 58), espiga(LAR-118, 196, 58), espiga(LAR/2, 150, 50)]+[espiga(LAR*q, 116, 36) for q in (.25, .75)]
F = f.forjar('es', 2, ([('-', 0, P, [canal], [])], LAR)); S = F['S']; k = F['k']; h, w = F['h'], F['w']; un = lambda v: v[..., None]
F['G'] = F['G']*0; F['hondo'] = F['hondo']*.6; F['bajo'] = np.full((h, w), .34, np.float32); c, a = f.pintar(F, brasa=0)
Y, X = F['Y'], F['X']; g = np.zeros((h, w), np.uint8); cv2.fillPoly(g, [np.int32(np.round(np.stack([(canal[:, 0]+f.MI)*k*16, (f.YA-canal[:, 1])*k*16], 1)))], 255, cv2.LINE_AA, 4); m = g.astype(np.float32)/255
fe = f.ruido(h, w, 30*k, 71, 4); so = np.clip(f.des(np.roll(1-m, int(16*k), 0), 9*k), 0, 1); fondo = un(.020+.040*fe*(1-so))*np.array([1.05, .92, .88]); A = np.maximum(a, m); C = c*un(1-m)+fondo*un(m)
sh = np.clip(f.des(A, 30*k)*.75+f.des(A, 80*k)*.35, 0, .72); AT = 1-(1-A)*(1-sh); C = C*un(A)/np.maximum(un(AT), 1e-3)
# lo fundido: corre a lo largo, con costras oscuras que flotan, el centro más blanco y el reflejo en el hierro
wa = (f.ruido(h, w, 40*k, 72)-.5)*60*k, (f.ruido(h, w, 40*k, 73)-.5)*22*k; lar = cv2.resize(f.ruido(h, max(8, w//5), 26*k, 74, 4), (w, h), interpolation=cv2.INTER_CUBIC); _, f21, dd = f.celdas(h, w, 66*k, 75, wa); cos = f.des(f.sua(.62, .86, dd)*f.sua(2, 16, f21/k), 2.4*k)*.62*(.55+.9*f.ruido(h, w, 26*k, 76, 3))
ca = np.clip(1-np.abs(Y)/31, 0, 1); T = np.clip(.48+.50*ca+.50*(lar-.5)-cos*.62, 0, 1.25); lu = lambda t: np.dstack([f.sua(0, .42, t)*1.02, np.clip(t, 0, 1.3)**1.9*.86, np.clip(t-.28, 0, 1)**2.3*.86]); Lz = lu(T)*un(m)
b1, b2, b3 = f.des(m, 10*k), f.des(m, 34*k), f.des(m, 100*k); alb = .25+.75*np.clip(c.mean(2)*3.2, 0, 1); rec = np.clip(1-m, 0, 1); arr = np.clip(-F['N'][..., 1]*np.sign(Y)*1.0, 0, 1)*F['m']; Lz += un(rec*(b1*1.05*arr+b2*.50*alb*np.maximum(F['m'], .35)+b3*.30))*np.array([1.25, .40, .08])
t = lambda v: cv2.resize(np.clip(v, 0, 1).astype(np.float32), (w//S, h//S), interpolation=cv2.INTER_AREA); al = t(AT); rgb = np.dstack([t(C[..., i]*AT) for i in range(3)])/np.maximum(al[..., None], 1e-3)
os.makedirs(f.SAL, exist_ok=True); Image.fromarray((np.dstack([np.clip(rgb, 0, 1), al])*255+.5).astype(np.uint8), 'RGBA').save(f'{f.SAL}/barra.webp', quality=88, method=6, alpha_quality=92); lz = np.dstack([t(Lz[..., i]) for i in range(3)]); Image.fromarray((lz*255+.5).astype(np.uint8)).save(f'{f.SAL}/barra_l.webp', quality=88, method=6)
J = f'{f.SAL}/nombre.json'; D = json.load(open(J)); W0 = LAR+f.MI+f.MD; D['barra'] = dict(w=w//S, h=h//S, canal=[round((f.MI+196)/W0, 4), round((f.MI+LAR-196)/W0, 4)], hoja=[round((f.MI-215)/W0, 4), round((f.MI+LAR+215)/W0, 4)], medio=round(f.YA/(f.YA-f.YB), 4), alto=round(58/(f.YA-f.YB), 4)); json.dump(D, open(J, 'w'), separators=(',', ':'))
print(w//S, h//S, os.path.getsize(f'{f.SAL}/barra.webp')//1024, os.path.getsize(f'{f.SAL}/barra_l.webp')//1024, D['barra'])
if 'ver' in sys.argv:
    fo = np.full_like(rgb, .05); o = fo*(1-al[..., None])+rgb*al[..., None]; q = (np.mgrid[0:h//S, 0:w//S][1]/(w/S)); mk = np.clip((.60-q)/.02, 0, 1)[..., None]; cv2.imwrite('/tmp/w/barra.png', (np.clip(np.vstack([o, o+lz*mk, o+lz]), 0, 1)[..., ::-1]*255).astype(np.uint8))
