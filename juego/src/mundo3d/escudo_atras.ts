// La capa debajo del escudo que el templario lleva a la espalda (1 ene 2027). Al correr volaba y le salía en tiras por la cara del escudo. Ahora el escudo la aprieta: cada tramo de la capa que cae debajo de sus tablas se acuesta hasta quedar por adentro, y de la punta del escudo
// para abajo vuela como siempre. Sirve para la suya y para la que se ponga (las dos cuelgan de las mismas cadenas). Lo llama `escudoAtras` (templario3d.ts), con el cuerpo ya armado. `window.__capaSuelta` vuelve a lo de antes.
import * as T from 'three';
import type { Cuerpo, Modelo } from './cuerpo';
import { Armazon } from './armas3d_golpe';

/** Una cadena: sus huesos de arriba abajo, lo que cuelga de cada uno (para llevárselo cuando gira) y hacia dónde termina el último, en su marco. */
interface Cadena { h: number[]; lleva: number[][]; punta: T.Vector3 }
const CADENAS = new WeakMap<Modelo, Cadena[]>(), G = globalThis as any, sua = (a: number, b: number, x: number) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
/** El fondo del escudo (m, en su marco: Z es la cara): la misma curva que `esc_z` en heroe_templario_acero.py, menos las tablas y el grueso del paño. */
const fondo = (x: number, y: number) => -0.062 * Math.pow(Math.min(1, Math.abs(x) / 0.224), 1.9) - 0.02 * Math.pow(Math.max(0, -0.07 - y) / 0.5, 2) - 0.0135 - 0.016;
function cadenas(md: Modelo): Cadena[] {
  let L = CADENAS.get(md); if (L) return L; L = []; const H = md.huesos as any[], re = new Float32Array(H.length * 4); H.forEach((h, n) => re.set(h.q, n * 4)); const Z = new Armazon(md.huesos, re, new Float32Array(3)); Z.cadena(H.map((_, n) => n));
  const todos = (r: number) => { const q = [r]; for (let k = 0; k < q.length; k++) H.forEach((h, n) => { if (h.p === q[k]) q.push(n); }); return q; };
  for (const c of 'abc') { const h = [1, 2, 3].map((n) => md.ix.get(`tela_capa_${c}_${n}`)).filter((n) => n !== undefined) as number[]; if (h.length < 2) continue; const u = h[h.length - 1], a = h[h.length - 2]; L.push({ h, lleva: h.map(todos), punta: Z.P[u].clone().sub(Z.P[a]).applyQuaternion(Z.Q[u].clone().invert()) }); }
  CADENAS.set(md, L); return L;
}
const o = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), l = new T.Vector3(), v = new T.Vector3(), Q0 = new T.Quaternion(), QI = new T.Quaternion(), q = new T.Quaternion(), g = new T.Quaternion();
/** `i`: el hueso del escudo, ya puesto en la espalda. `e`: la escala del cuerpo. */
export function aplasta(c: Cuerpo, e: number, i: number): void {
  if (G.__capaSuelta) return; const P = c.gp, Q = c.gq; o.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); Q0.set(Q[i * 4], Q[i * 4 + 1], Q[i * 4 + 2], Q[i * 4 + 3]); QI.copy(Q0).invert();
  for (const k of cadenas(c.md)) for (let n = 0; n < k.h.length; n++) {
    const h = k.h[n], s = k.h[n + 1]; a.set(P[h * 3], P[h * 3 + 1], P[h * 3 + 2]); if (s !== undefined) b.set(P[s * 3], P[s * 3 + 1], P[s * 3 + 2]); else b.copy(k.punta).multiplyScalar(e).applyQuaternion(q.set(Q[h * 4], Q[h * 4 + 1], Q[h * 4 + 2], Q[h * 4 + 3])).add(a);
    l.copy(b).sub(o).applyQuaternion(QI).divideScalar(e); const w = sua(0.36, 0.24, Math.abs(l.x)) * sua(-0.86, -0.6, l.y) * sua(0.34, 0.2, l.y), sobra = (l.z - fondo(l.x, l.y)) * w; if (sobra <= 0) continue;
    l.z -= sobra; l.multiplyScalar(e).applyQuaternion(Q0).add(o).sub(a).normalize(); v.copy(b).sub(a).normalize(); g.setFromUnitVectors(v, l);      /* (gira desde su nudo, y se lleva lo que cuelga de él) */
    for (const d of k.lleva[n]) { b.set(P[d * 3], P[d * 3 + 1], P[d * 3 + 2]).sub(a).applyQuaternion(g).add(a); P[d * 3] = b.x; P[d * 3 + 1] = b.y; P[d * 3 + 2] = b.z; q.set(Q[d * 4], Q[d * 4 + 1], Q[d * 4 + 2], Q[d * 4 + 3]).premultiply(g); Q[d * 4] = q.x; Q[d * 4 + 1] = q.y; Q[d * 4 + 2] = q.z; Q[d * 4 + 3] = q.w; }
  }
}
