"""Los movimientos de un `.c3d`, sin lo que no se mueve (2 ene 2027). Cada cuadro guardaba los giros de todos los huesos, también los que no cambian en todo el clip (los resortes de la barba, las trenzas, lo que cuelga, casi todos los dedos): en el berserker, uno de cada tres.
`aprieta(bytes)` los guarda una sola vez (`mv`: los huesos que sí se mueven, `fijo`: dónde está el cuadro con todos), y de cada punto sus tres medidas sin la cuarta, que iba vacía (`n`: 3); `abre(bytes)` da el archivo de siempre. El juego lo arma igual al cargar (cuerpo.ts), así que nada más se entera. Las herramientas que leen los clips pasan por `abre`.

    python c3d_corto.py <cuerpo.c3d>        lo aprieta en su lugar y dice cuánto bajó (si ya estaba, no hace nada)"""
import struct, json, sys
import numpy as np
def _parte(d): n = struct.unpack('<I', d[4:8])[0]; return json.loads(d[8:8 + n]), d[8 + n:]
def _junta(J, L):
    """`L`: [(de dónde viene, bytes, cómo anotar su lugar nuevo)]."""
    b = bytearray()
    for _, x, pon in sorted(L, key=lambda q: q[0]):
        while len(b) % 4: b.append(0)
        pon(len(b)); b.extend(x)
    while len(b) % 4: b.append(0)
    j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4); return b'C3D1' + struct.pack('<I', len(j)) + j + bytes(b)
def _bloques(J, B, n_=None):
    """Todo lo que no son los cuadros de los clips. `n_`: de a cuántos quedan los puntos (3 corto, 4 el de siempre)."""
    nh, m = len(J['huesos']), J['vertices']; L = []; a = lambda o, k, tam: L.append((o[k], B[o[k]:o[k] + tam], lambda q, o=o, k=k: o.__setitem__(k, q)))
    for k, q in J['atr'].items():
        if q['tipo'] != 'i16': a(q, 'off', m * (12 if q['tipo'] == 'f32' else 4)); continue
        c = q.pop('n', 4); x = np.zeros((m, 4), '<i2'); x[:, :min(c, 4)] = np.frombuffer(B, '<i2', m * c, q['off']).reshape(m, c); x = x[:, :n_ or c]; L.append((q['off'], x.tobytes(), lambda o, q=q: q.__setitem__('off', o)))
        if (n_ or c) != 4: q['n'] = n_ or c
    for l in J['lods']: a(l, 'off', l['n'] * (4 if l.get('t') == 'u32' else 2))
    a(J, 'inv', nh * 64)
    for c in J['clips']:
        for p in c.get('pistas') or []: [a(p, k, c['cuadros'] * 12) for k in 'te' if k in p]
    return L
def _aux(J): return {k: v for k, v in J.items() if isinstance(v, dict) and 'off' in v}
def aprieta(d, tope=4):
    J, B = _parte(d); nh = len(J['huesos'])
    if any('mv' in c for c in J['clips']): return d
    L = _bloques(J, B, 3)
    for i, c in enumerate(J['clips']):
        paso = c.pop('paso', 12 + nh * 8); f = c['cuadros']; z = np.frombuffer(B, 'u1', f * paso, c['off']).reshape(f, paso); q = z[:, 12:12 + nh * 8].copy().view('<i2').reshape(f, nh, 4); mv = np.nonzero(np.abs(q.astype(int) - q[:1]).max((0, 2)) > tope)[0]; o = np.concatenate([z[:, :12], q[:, mv].reshape(f, -1).copy().view('u1').reshape(f, -1)], 1).tobytes(); c['mv'] = [int(x) for x in mv]
        L += [(c['off'], o, lambda x, c=c: c.__setitem__('off', x)), (c['off'] + 1, q[0].tobytes(), lambda x, c=c: c.__setitem__('fijo', x))]
    return _junta(J, L)
def abre(d):
    J, B = _parte(d); nh = len(J['huesos'])
    if not any('mv' in c for c in J['clips']): return d
    L = _bloques(J, B, 4)
    for c in J['clips']:
        mv = c.pop('mv'); fi = c.pop('fijo'); f = c['cuadros']; n = len(mv); z = np.frombuffer(B, 'u1', f * (12 + n * 8), c['off']).reshape(f, -1); q = np.repeat(np.frombuffer(B, '<i2', nh * 4, fi).reshape(1, nh, 4), f, 0); q[:, mv] = z[:, 12:].copy().view('<i2').reshape(f, n, 4); L.append((c['off'], np.concatenate([z[:, :12], q.reshape(f, -1).copy().view('u1').reshape(f, -1)], 1).tobytes(), lambda x, c=c: c.__setitem__('off', x)))
    return _junta(J, L)
def lee(ruta): return abre(open(ruta, 'rb').read())
if __name__ == '__main__':
    for r in sys.argv[1:]: d = open(r, 'rb').read(); x = aprieta(d); open(r, 'wb').write(x); print(r, f'{len(d) / 1024:.0f} a {len(x) / 1024:.0f} KB')
