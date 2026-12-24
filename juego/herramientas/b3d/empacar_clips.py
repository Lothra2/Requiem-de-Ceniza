"""Los movimientos del 3D del juego, apretados (24 dic 2026, entrar más rápido en el teléfono). La página del pintor (pintar_b.html) bajaba las dos bibliotecas enteras (UAL1 y UAL2, 15,7 MB, 6 comprimidos) y armaba
sus 86 movimientos al abrir. Aquí quedan los que se usan (los que nombra el código o una receta), con cada giro en 16 bits y guardado como diferencia con el anterior, y lo que no se mueve con un solo valor.
Uso: python3 juego/herramientas/b3d/empacar_clips.py     (escribe mov/b3d/clips_b.bin y mov/b3d/Mannequin_M.glb, el maniquí de UAL1 sin sus movimientos. Correrlo si un golpe o un andar usa un clip nuevo)
La página los lee si están y arma cada movimiento la primera vez que se pide; si no, abre las bibliotecas de siempre (el laboratorio)."""
import glob, json, os, re, struct, zlib, sys, numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../'); D = R + 'juego/public_prueba/mov/b3d/'; FUENTE = os.environ.get('UAL', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuentes'))
def lee(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]; return j, b[o + 8:o + 8 + m]
def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; assert a['componentType'] == 5126 and 'byteStride' not in v; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(b, np.float32, a['count'] * k, o).reshape(-1, k).copy()
def sin_clips(f, sale):
    """El mismo glb sin animaciones: solo los pedazos que usan la malla y el esqueleto."""
    j, b = lee(f); j.pop('animations', None); usa = set()
    for m in j['meshes']:
        for p in m['primitives']: usa |= set(p['attributes'].values()) | ({p['indices']} if 'indices' in p else set())
    for s in j.get('skins', []): usa.add(s['inverseBindMatrices'])
    usa = sorted(usa); vs = sorted({j['accessors'][i]['bufferView'] for i in usa} | {i['bufferView'] for i in j.get('images', []) if 'bufferView' in i}); nv = {v: k for k, v in enumerate(vs)}; na = {a: k for k, a in enumerate(usa)}; B = b''; bv = []
    for v in vs: q = dict(j['bufferViews'][v]); o = q.get('byteOffset', 0); d = b[o:o + q['byteLength']]; B += b'\0' * (-len(B) % 4); q['byteOffset'] = len(B); q['buffer'] = 0; bv.append(q); B += d
    B += b'\0' * (-len(B) % 4); ac = []
    for a in usa: q = dict(j['accessors'][a]); q['bufferView'] = nv[q['bufferView']]; ac.append(q)
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes'] = {k: na[v] for k, v in p['attributes'].items()}
            if 'indices' in p: p['indices'] = na[p['indices']]
    for s in j.get('skins', []): s['inverseBindMatrices'] = na[s['inverseBindMatrices']]
    for i in j.get('images', []):
        if 'bufferView' in i: i['bufferView'] = nv[i['bufferView']]
    j['accessors'] = ac; j['bufferViews'] = bv; j['buffers'] = [{'byteLength': len(B)}]; t = json.dumps(j, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    open(sale, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(B)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(B), 0x004E4942) + B); return os.path.getsize(sale)
if __name__ == '__main__':
    src = ''.join(open(f, encoding='utf-8').read() for f in [os.path.dirname(os.path.abspath(__file__)) + '/pintar_b.html', R + 'juego/public_prueba/mov/b/poses_poder.json'] + glob.glob(R + 'juego/src/**/*.ts', recursive=True)); m = json.load(open(R + 'juego/public_prueba/mov/b/manifiesto.json')); src += json.dumps(m.get('recetas', {})) + json.dumps(m.get('disenos', {}))
    huesos, hi = [], {}; C = []; datos = []; peso = [0]; peor = 0.
    def mete(x): x = np.asarray(x, np.int16); o = peso[0]; datos.append(x.tobytes()); peso[0] += x.size; return o
    vistos = set()
    for f in ('UAL1_Standard_RM.glb', 'UAL2_Standard_RM.glb'):
        j, b = lee(FUENTE + '/' + f)
        for a in j['animations']:
            n = a['name']
            if n in vistos or not re.search(r'(?<![A-Za-z0-9_])' + re.escape(n) + r'(?![A-Za-z0-9_])', src): continue
            vistos.add(n); ts, ti, P, K, dur = [], {}, [], [], 0.
            for c in a['channels']:
                s = a['samplers'][c['sampler']]; assert s.get('interpolation', 'LINEAR') == 'LINEAR'; t = acc(j, b, s['input'])[:, 0]; v = acc(j, b, s['output']).astype(np.float64); hu = j['nodes'][c['target']['node']]['name']; p = {'rotation': 0, 'translation': 1, 'scale': 2}[c['target']['path']]; dur = max(dur, float(t[-1]))
                if hu not in hi: hi[hu] = len(huesos); huesos.append(hu)
                if hu == 'root' and p == 1: v[:, 0] = 0; v[:, 2] = 0  # (sin desplazamiento de la raíz en el piso: el juego mueve al personaje)
                if p == 0: v /= np.linalg.norm(v, axis=1, keepdims=True)
                if np.abs(v - v[0]).max() < 2e-6: K.append([hi[hu], p, [float(np.float32(x)) for x in v[0]]]); continue
                k = t.tobytes()
                if k not in ti:
                    ti[k] = len(ts); u = np.round(t * 30); ts.append([len(t), 0] if np.abs(u / 30 - t).max() < 2e-5 and (np.diff(u) == 1).all() and u[0] == 0 else [len(t), [float(np.float32(x)) for x in t]])
                lo, hi_ = (np.full(4, -1.), np.full(4, 1.)) if p == 0 else (v.min(0), v.max(0)); r = np.where(hi_ - lo < 1e-9, 1., hi_ - lo); q = np.round((v - lo) / r * 65534).astype(np.int64) - 32767; peor = max(peor, float(np.abs((q + 32767) / 65534 * r + lo - v).max()))
                d = np.diff(q, axis=0, prepend=0); d = ((d + 32768) % 65536 - 32768).T; o = mete(d.reshape(-1)); P.append([hi[hu], p, ti[k], o] + ([] if p == 0 else [[float(x) for x in lo], [float(x) for x in r]]))
            C.append(dict(n=n, d=float(np.float32(dur)), t=ts, p=P, k=K))
    h = json.dumps(dict(huesos=huesos, clips=C), separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); B = struct.pack('<I', len(h)) + h + b''.join(datos); open(D + 'clips_b.bin', 'wb').write(B)
    print(len(C), 'movimientos', 'cabeza', len(h) // 1024, 'KB, total', round(len(B) / 1e6, 2), 'MB, comprimido', round(len(zlib.compress(B, 6)) / 1e6, 2), 'MB; peor error', peor); print('maniquí', sin_clips(FUENTE + '/UAL1_Standard_RM.glb', D + 'Mannequin_M.glb') // 1024, 'KB')
