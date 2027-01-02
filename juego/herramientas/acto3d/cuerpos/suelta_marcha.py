"""Los movimientos sueltos del templario (la embestida, la carrera y el paso), en su propio módulo y no en el cuerpo (2 ene 2027): por cuatro gestos no se vuelven a bajar 5,9 MB.

    TMP3D=<lo intermedio> PYTHON suelta_marcha.py <sale.ts> [clip,...]        sin la lista, los cuatro

Salen de heroe_templario_marcha.py con la tela suelta y el escudo apartado de lo que lleve puesto, como los demás. El hueso que no se mueve en todo el clip (los dedos, casi siempre) va una sola vez."""
import sys, os, json, base64, numpy as np
A = sys.argv[1:]; sys.argv = ['suelta_marcha.py', 'nada']
import heroe_templario as HT, heroe_templario_clips as TK, heroe_templario_marcha as MA, gente_ropa as R
from gente import cu, qnor, dice
p = HT.vuelve(); Z = TK.Temple(p); S = A[1].split(',') if len(A) > 1 else None; K = MA.marcha(Z, lambda n: S is None or n in S); dice('hechos', [k['n'] for k in K]); K = HT.aparta(p, R.mueve(p, HT.completa(p, K))); N = list(p.esq.n); O = []
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
for k in K:
    q = np.round(cu.qseguido(qnor(np.asarray(k['q'], float))) * 32767).astype('<i2'); n = len(q); va = (np.ptp(q.astype(int), axis=0).max(1) > 24); ix = np.nonzero(va)[0]; pi = [(h if isinstance(h, str) else N[h], b64(np.asarray(t, '<f4'))) for h, t in (k.get('pistas') or {}).items()]
    O.append(dict(n=k['n'], d=round(float(k['dur']), 5), f=round(float(k['fps']), 4), c=n, b=bool(k.get('bucle')), e={a: round(float(v), 4) for a, v in k['ev'].items()}, z=round(float(k.get('zancada') or 0), 4), r=b64(np.asarray(k['r'], '<f4')), va=b64(ix.astype('<i2')), fijo=b64(q[0]), q=b64(q[:, ix]), p=pi)); dice(k['n'], q.shape, 'se mueven', len(ix), 'pistas', [x[0] for x in pi], 'ev', O[-1]['e'], 'zancada', O[-1]['z'])
open(A[0], 'w').write(f"""// Cómo avanza el templario: la embestida, la carrera y el paso (2 ene 2027). Lo escribe herramientas/acto3d/cuerpos/suelta_marcha.py desde heroe_templario_marcha.py: no tocar a mano. Van sueltos para no volver a bajar el cuerpo entero.
import type {{ Clip, Modelo }} from './cuerpo';
interface Suelto {{ n: string; d: number; f: number; c: number; b: boolean; e: Record<string, number>; z: number; r: string; va: string; fijo: string; q: string; p: [string, string][] }}
const H = {json.dumps(N, separators=(',', ':')).replace(chr(34), chr(39))};
const L: Suelto[] = {json.dumps(O, separators=(',', ':')).replace(chr(34), chr(39))} as any;
const lee = (s: string) => {{ const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }};
/** Los suma a los movimientos de su cuerpo: los de antes que se llamaban igual quedan como `<nombre>_viejo`. El hueso que no traigan queda como en `quieto`; si al cuerpo le falta alguno de los de acá no entra ninguno y se queda con los suyos. */
export function mete(md: Modelo, cuales: (n: string) => boolean): boolean {{
  const g = md.clips.get('quieto'); if (!g || H.some((h) => !md.ix.has(h))) return false; const nh = md.huesos.length;
  for (const s of L) {{ if (!cuales(s.n)) continue; const q = new Int16Array(s.c * nh * 4), va = new Int16Array(lee(s.va)), fi = new Int16Array(lee(s.fijo)), de = new Int16Array(lee(s.q)); for (let f = 0; f < s.c; f++) {{ q.set(g.q.subarray(0, nh * 4), f * nh * 4); H.forEach((h, i) => {{ const o = (f * nh + md.ix.get(h)!) * 4; for (let e = 0; e < 4; e++) q[o + e] = fi[i * 4 + e]; }}); va.forEach((i, j) => {{ const o = (f * nh + md.ix.get(H[i])!) * 4; for (let e = 0; e < 4; e++) q[o + e] = de[(f * va.length + j) * 4 + e]; }}); }}
    const a = md.clips.get(s.n), k: Clip = {{ n: s.n, dur: s.d, fps: s.f, cuadros: s.c, bucle: s.b, ev: {{ ...s.e }}, zancada: s.z, raiz: new Float32Array(lee(s.r)), q }}; if (s.p.length) k.pistas = s.p.map(([h, t]) => ({{ hueso: md.ix.get(h)!, t: new Float32Array(lee(t)) }})); if (a && !md.clips.has(s.n + '_viejo')) md.clips.set(s.n + '_viejo', a); md.clips.set(s.n, k); }}
  return true;
}}
"""); print(A[0], os.path.getsize(A[0]) // 1024, 'KB')
