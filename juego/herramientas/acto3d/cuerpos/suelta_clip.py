"""Un movimiento suelto del templario, en su propio módulo y no en el cuerpo (2 ene 2027): el cuerpo pesa 5,9 MB y por un gesto no se vuelve a bajar.

    TMP3D=<lo intermedio> PYTHON suelta_clip.py <clip> <sale.ts>

Sale del mismo guión que los demás (heroe_templario_poderes.py), con la ropa suelta y el escudo apartado de lo que lleve puesto. El módulo lo lee `mete` en el mismo archivo."""
import sys, os, json, base64, numpy as np
A = sys.argv[1:]; sys.argv = ['suelta_clip.py', 'nada']
import heroe_templario as HT, heroe_templario_clips as TK, gente_ropa as R
from gente import C, cu, qnor, dice
p = HT.vuelve(); K = TK.clips(p, [A[0]]); K = [k for k in K if k['n'] == A[0]]; assert len(K) == 1, [k['n'] for k in K]
K = HT.aparta(p, R.mueve(p, HT.completa(p, K))); k = K[0]; q = np.round(cu.qseguido(qnor(np.asarray(k['q'], float))) * 32767).astype('<i2'); r = np.asarray(k['r'], '<f4'); b = lambda a: base64.b64encode(a.tobytes()).decode(); N = list(p.esq.n)
pi = [(h if isinstance(h, str) else N[h], b(np.asarray(t, '<f4'))) for h, t in (k.get('pistas') or {}).items()]; n = len(q); dice(A[0], q.shape, 'pistas', [x[0] for x in pi])
open(A[1], 'w').write(f"""// El embate de escudo del templario, el gesto (2 ene 2027). Lo escribe herramientas/acto3d/cuerpos/suelta_clip.py desde heroe_templario_poderes.py: no tocar a mano. Va suelto para no volver a bajar el cuerpo entero por un movimiento.
import type {{ Modelo }} from './cuerpo';
const H = {json.dumps(N, separators=(',', ':')).replace(chr(34), chr(39))}, R = '{b(r)}', Q = '{b(q)}', P: [string, string][] = {json.dumps([list(x) for x in pi]).replace(chr(34), chr(39))};
const lee = (s: string) => {{ const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }};
/** Lo suma a los movimientos de su cuerpo. El hueso que no traiga queda como en el gesto viejo; si al cuerpo le falta alguno no entra, y se usa el de siempre. */
export function mete(md: Modelo): boolean {{ if (md.clips.has('{A[0]}')) return true; const g = md.clips.get('golpe_escudo'); if (!g || H.some((h) => !md.ix.has(h))) return false; const de = new Int16Array(lee(Q)), nh = md.huesos.length, q = new Int16Array({n} * nh * 4); for (let f = 0; f < {n}; f++) {{ q.set(g.q.subarray(0, nh * 4), f * nh * 4); H.forEach((h, k) => {{ const a = (f * H.length + k) * 4; q.set(de.subarray(a, a + 4), (f * nh + md.ix.get(h)!) * 4); }}); }}
  md.clips.set('{A[0]}', {{ n: '{A[0]}', dur: {round(float(k['dur']), 5)}, fps: {round(float(k['fps']), 4)}, cuadros: {n}, bucle: false, ev: {json.dumps({a: round(float(v), 4) for a, v in k['ev'].items()})}, zancada: 0, raiz: new Float32Array(lee(R)), q, pistas: P.length ? P.map(([h, t]) => ({{ hueso: md.ix.get(h)!, t: new Float32Array(lee(t)) }})) : undefined }}); return true; }}
"""); print(A[1], os.path.getsize(A[1]) // 1024, 'KB')
