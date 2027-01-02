"""Cambia unos movimientos en el `.c3d` ya publicado de un héroe y no toca nada más: ni la malla, ni los pesos, ni un byte de los otros clips (29 dic 2026).

    TMP3D=<lo intermedio del héroe> PYTHON cambia_clips.py <monje|alquimista> <clip,clip> [sale.c3d]        sin `sale`, en su sitio, con la ficha (`DE=otro.c3d`: de dónde salen los demás movimientos)

Los clips salen de su guión (`heroe_<id>_clips.py`) y la ropa se suelta con los paños ya armados. Hace falta porque el archivo de Lavit que se juega trae cinco movimientos arreglados después de escribirlo (tira_alto, tira_bajo, tira_salto, planta y
fogata: los codos) que el guión no repite: con `escribe` se pierden. Además deja los clips nuevos en `clips.pkl`, para el día que se vuelva a armar entero."""
import os, sys, json, pickle, struct, numpy as np
A = sys.argv[1:]; ID = A[0]; os.environ.setdefault('TMP3D', '/tmp/w/acto3d/' + dict(monje='rick', alquimista='lavit')[ID]); sys.argv = ['cambia_clips.py', 'nada']
import gente as G, gente_ropa as R, tela_viva as TV
from gente import C, cu, qnor, dice
def heroe(id_):
    """El héroe armado y su guión."""
    if id_ == 'alquimista': import heroe_alquimista as H, heroe_alquimista_clips as L; p = H.Heroe.__new__(H.Heroe)
    else: import heroe_monje as H, heroe_monje_clips as L; sys.modules['__main__'].Monje = H.Monje if hasattr(H, 'Monje') else None; p = G.Persona.__new__(G.Persona)
    p.D = f'{C.TMP}/{id_}'; p.vuelve(); return p, L
def viste(p, c):
    """Las cadenas de tela de un clip, con los paños de siempre y sin volver a repartir los pesos."""
    q = np.array(c['q'], float); T, Q = p.esq.mundo(q, c['r']); n = len(p.post.n); F = (T[:, :n], Q[:, :n]); v = c.get('zancada', 0) / 2.19 / c['dur'] if c.get('zancada') else 0.0
    for k, pa in p.panos.items(): pa.reposo = (p.Tp, p.Qp); par = (c.get('tela') or {}).get(k); q = pa.encadena(p.esq, q, c['r'], TV.corre(pa, F, c['fps'], v, **par) if par else pa.corre(F, bool(c.get('bucle')), c['fps'], c.get('piso_tela', .012), pa.aire * c.get('aire', 1.0), v))
    c = {**c, 'q': cu.qseguido(qnor(q))}
    if c.get('bucle'): c['q'][-1] = c['q'][0] * np.where((c['q'][-1] * c['q'][0]).sum(-1, keepdims=True) < 0, -1, 1)
    return c
def mete(ruta, sale, K):
    """Los clips de K en el lugar de los que se llaman igual. Lo que va antes de los movimientos se copia tal cual."""
    d = __import__('c3d_corto').lee(ruta); n = struct.unpack('<I', d[4:8])[0]; J = json.loads(d[8:8 + n]); b = d[8 + n:]; nh = len(J['huesos']); paso = 12 + nh * 8; D = {c['n']: c for c in K}; falta = set(D) - {c['n'] for c in J['clips']}; assert not falta, falta; o = bytearray(b[:min(c['off'] for c in J['clips'])]); L = []
    def pon(x):
        while len(o) % 4: o.append(0)
        a = len(o); o.extend(x); return a
    for c in J['clips']:
        k = D.get(c['n'])
        if k is None: L.append({**c, 'off': pon(b[c['off']:c['off'] + c['cuadros'] * paso]), **({'pistas': [{**p, 't': pon(b[p['t']:p['t'] + c['cuadros'] * 12])} for p in c['pistas']]} if c.get('pistas') else {})}); assert all(set(p) <= {'hueso', 't'} for p in c.get('pistas', [])); continue
        assert np.shape(k['q'])[1] == nh; z = np.zeros(len(k['q']), dtype=[('r', '<f4', 3), ('q', '<i2', (nh, 4))]); z['r'] = k['r']; z['q'] = np.round(cu.qseguido(qnor(k['q'])) * 32767); e = dict(n=c['n'], dur=round(float(k['dur']), 5), fps=round(float(k['fps']), 4), cuadros=len(k['q']), bucle=bool(k.get('bucle')), ev={a: round(float(v), 4) for a, v in k.get('ev', {}).items()}, **({'zancada': round(float(k['zancada']), 4)} if k.get('zancada') else {}), off=pon(z.tobytes()))
        if k.get('pistas'): e['pistas'] = [dict(hueso=h, t=pon(np.asarray(t, '<f4').tobytes())) for h, t in k['pistas'].items()]
        L.append(e)
    J['clips'] = L; j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    while len(o) % 4: o.append(0)
    open(sale, 'wb').write(b'C3D1' + struct.pack('<I', len(j)) + j + bytes(o)); print(f'{sale}: {len(d) / 1024:.0f} KB, ahora {(8 + len(j) + len(o)) / 1024:.0f}'); return J
def ficha(ruta, K):
    F = json.load(open(ruta)); D = {c['n']: c for c in K}
    for m in F.get('marchas', []):
        if m['clip'] in D: k = D[m['clip']]; m['zancada'] = round(float(k['zancada']), 3); m['natural'] = round(float(k['zancada']) / float(k['dur']), 2)
    open(ruta, 'w').write(json.dumps(F, ensure_ascii=False, indent=1) + '\n')
if __name__ == '__main__':
    solo = A[1].split(','); p, L = heroe(ID); K = [viste(p, c) for c in L.clips(p, solo)]; dice('movidos y vestidos:', {c['n']: len(c['q']) for c in K}); su = f'{C.RAIZ}/acto1/cuerpos/{ID}.c3d'; mete(os.environ.get('DE', su), A[2] if len(A) > 2 else su, K)
    if len(A) < 3:
        ficha(f'{C.RAIZ}/src/mundo3d/cuerpos/{ID}.json', K); ru = f'{p.D}/clips.pkl'
        if os.path.exists(ru): V = pickle.load(open(ru, 'rb')); N = {c['n']: c for c in L.clips(p, solo)}; pickle.dump([N.get(v['n'], v) for v in V], open(ru, 'wb'))
