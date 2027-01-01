# El puntero de verdad, visto desde el servidor X: mueve el ratón (XTest) y lee la imagen y el punto exacto (XFixes). Órdenes por entrada estándar, una por línea; contesta en JSON.
import ctypes as C, sys, json, time, base64, struct
X = C.CDLL('libX11.so.6'); F = C.CDLL('libXfixes.so.3'); T = C.CDLL('libXtst.so.6')
class CI(C.Structure): _fields_ = [('x', C.c_short), ('y', C.c_short), ('w', C.c_ushort), ('h', C.c_ushort), ('xhot', C.c_ushort), ('yhot', C.c_ushort), ('serial', C.c_ulong), ('px', C.POINTER(C.c_ulong)), ('atom', C.c_ulong), ('name', C.c_char_p)]
X.XOpenDisplay.restype = C.c_void_p; X.XOpenDisplay.argtypes = [C.c_char_p]; F.XFixesGetCursorImage.restype = C.POINTER(CI); F.XFixesGetCursorImage.argtypes = [C.c_void_p]; X.XFlush.argtypes = [C.c_void_p]; X.XSync.argtypes = [C.c_void_p, C.c_int]; X.XFree.argtypes = [C.c_void_p]; T.XTestFakeMotionEvent.argtypes = [C.c_void_p, C.c_int, C.c_int, C.c_int, C.c_ulong]; T.XTestFakeButtonEvent.argtypes = [C.c_void_p, C.c_uint, C.c_int, C.c_ulong]
d = X.XOpenDisplay(None); a, b = C.c_int(), C.c_int(); F.XFixesQueryExtension.argtypes = [C.c_void_p, C.POINTER(C.c_int), C.POINTER(C.c_int)]; F.XFixesQueryExtension(d, C.byref(a), C.byref(b))
def lee(pix=False):
    c = F.XFixesGetCursorImage(d).contents; r = dict(x=c.x, y=c.y, w=c.w, h=c.h, hx=c.xhot, hy=c.yhot, s=c.serial, t=time.time())
    n = c.w * c.h; q = [c.px[i] & 0xffffffff for i in range(n)] if pix or n else []; r['suma'] = hash(tuple(q)) & 0xffffff; r['op'] = sum(1 for v in q if v >> 24 > 20)
    if pix: r['px'] = base64.b64encode(struct.pack('<%dI' % n, *q)).decode()
    X.XFree(C.cast(C.pointer(c), C.c_void_p)); return r
def mueve(x, y): T.XTestFakeMotionEvent(d, -1, int(x), int(y), 0); X.XSync(d, 0)
for l in sys.stdin:
    p = l.split(); 
    if not p: continue
    if p[0] == 'm': mueve(p[1], p[2]); print(json.dumps(dict(ok=1)), flush=True)
    elif p[0] == 'c': T.XTestFakeButtonEvent(d, 1, 1, 0); X.XSync(d, 0); time.sleep(float(p[1]) if len(p) > 1 else .03); T.XTestFakeButtonEvent(d, 1, 0, 0); X.XSync(d, 0); print(json.dumps(dict(ok=1)), flush=True)
    elif p[0] == 'l': print(json.dumps(lee(True)), flush=True)
    elif p[0] == 'v': # vigila seg: cada cambio de imagen, con su hora
        f = time.time() + float(p[1]); L = []; u = None
        while time.time() < f:
            r = lee(); k = (r['suma'], r['w'], r['h'], r['hx'], r['hy'])
            if k != u: L.append([round(r['t'], 4), r['w'], r['h'], r['hx'], r['hy'], r['op'], r['suma']]); u = k
            time.sleep(.002)
        print(json.dumps(L), flush=True)
    elif p[0] == 'r': # recorre: x0 y0 x1 y1 seg: mueve a 250 por segundo y lee dónde está el puntero del sistema al momento
        x0, y0, x1, y1, s = map(float, p[1:6]); t0 = time.time(); L = []
        while True:
            f = min(1, (time.time() - t0) / s); x, y = round(x0 + (x1 - x0) * f), round(y0 + (y1 - y0) * f); mueve(x, y); r = lee(); L.append([round(time.time() - t0, 4), x, y, r['x'], r['y'], r['w'], r['op'], r['t']]); 
            if f >= 1: break
            time.sleep(.004)
        print(json.dumps(L), flush=True)
