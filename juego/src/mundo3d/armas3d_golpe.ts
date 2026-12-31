// Cómo pega cada familia de arma, encima del movimiento de cada héroe (31 dic 2026). De la cadera a la mano manda el golpe de la familia (armas3d_golpes.ts, hecho en el taller); las piernas y la ropa siguen siendo las del héroe,
// y cuando la cadera gira o baja, las rodillas se doblan solas para que ningún pie se despegue ni patine. Acá también está la cinemática de los brazos: el puño que se acomoda al arma sin quebrar la muñeca y la mano izquierda que
// agarra el asta donde esté.
import * as T from 'three';
import { GOLPES_CRUDOS, HUESOS_GOLPE } from './armas3d_golpes';
import type { Clip, Hueso } from './cuerpo';

export interface Golpe { n: number; fps: number; dur: number; h: number[]; zurdo: boolean; d: Int16Array }
const LISTOS = new Map<string, Golpe | null>(), NG = HUESOS_GOLPE.length, PASO = 5 + NG * 4;
export function golpeDe(n: string): Golpe | null { let g = LISTOS.get(n); if (g === undefined) { const c = GOLPES_CRUDOS[n]; if (!c) g = null; else { const s = atob(c.d), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); g = { ...c, d: new Int16Array(b.buffer) }; } LISTOS.set(n, g); } return g; }
/** Un momento de un golpe: la cadera, por dónde agarra la izquierda (metros; 0.99 va suelta), cuánto va acostada el arma en el puño y los giros. */
export interface Momento { p: T.Vector3; iz: number; ta: number; q: T.Quaternion[] }
export const momentoVacio = (): Momento => ({ p: new T.Vector3(), iz: 0.99, ta: 0, q: Array.from({ length: NG }, () => new T.Quaternion()) });
const Qa = new T.Quaternion(), Qb = new T.Quaternion();
export function momento(g: Golpe, t: number, o: Momento): Momento {
  const f = Math.max(0, Math.min(g.n - 1, t * g.fps)), a = Math.floor(f), b = Math.min(g.n - 1, a + 1), e = f - a, D = g.d, i = a * PASO, j = b * PASO, m = (k: number) => (D[i + k] + (D[j + k] - D[i + k]) * e) / 10000; o.p.set(m(0), m(1), m(2)); o.iz = m(3); o.ta = m(4);
  for (let h = 0; h < NG; h++) { const x = i + 5 + h * 4, y = j + 5 + h * 4; Qa.set(D[x], D[x + 1], D[x + 2], D[x + 3]).normalize(); Qb.set(D[y], D[y + 1], D[y + 2], D[y + 3]).normalize(); o.q[h].copy(Qa).slerp(Qb, e); } return o;
}
/** Qué momento del golpe toca en el momento `t` del clip del héroe: cae con sus mismos eventos. `i`: cuál de los tres (los que pegan una vez), o -1 los tres seguidos (el monje). */
export function relojDe(g: Golpe, k: Clip, t: number, i: number, peso = 0.3): number {
  const e = k.ev, H = g.h; let A: number[], B: number[], tres = i < 0 && e.golpe_2 !== undefined && H.length > 1; if (tres) { A = [0, e.golpe, e.golpe_2, e.golpe_3 ?? e.golpe_2 + 0.12, k.dur]; B = [0, H[0], H[1], H[2], g.dur]; } else { const j = Math.max(0, i) % H.length, x = e.golpe ?? e.suelta ?? k.dur * 0.45, u = H.length === 1; A = [0, x, x + 0.10 + 0.05 * peso, k.dur]; B = [j ? H[j - 1] + 0.075 : 0, H[j], H[j] + 0.07, u ? g.dur : H[j] + 0.10]; }
  let q = 0; while (q < A.length - 2 && t >= A[q + 1]) q++; let u = Math.max(0, Math.min(1, (t - A[q]) / Math.max(1e-4, A[q + 1] - A[q]))); /* (se carga despacio y llega con todo: lo pesado, más) */ if (q === 0 || (tres && q < 3)) { const c = 0.35 + 0.35 * peso; u = u * (1 - c) + u * u * c; } return B[q] + (B[q + 1] - B[q]) * u;
}
const suave = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Cuánto manda el golpe en ese momento del clip: entra apenas arranca y suelta cuando el brazo ya vuelve a como lo lleva (lo pesado tarda más en volver). */
export const mandaGolpe = (k: Clip, t: number, peso = 0.3) => { const g = k.ev.golpe ?? k.ev.suelta ?? k.dur * 0.45, x = k.ev.golpe_3 ?? k.ev.golpe_2 ?? g, a = Math.min(k.dur - 0.20, x + 0.13 + 0.26 * peso); return suave(0, Math.min(0.10, g * 0.6), t) * (1 - suave(a, Math.min(k.dur - 0.01, a + 0.24 + 0.14 * peso), t)); };

// ------------------------------------------------------------------ la cinemática, en el marco del héroe (sin su giro)
const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4();
export class Armazon {
  /** dónde queda cada hueso que se pidió */ P: T.Vector3[] = []; Q: T.Quaternion[] = []; constructor(public H: Hueso[], public lq: Float32Array, public raiz: Float32Array) {}
  loc(h: number, q: T.Quaternion) { const L = this.lq, k = h * 4; return q.set(L[k], L[k + 1], L[k + 2], L[k + 3]); }
  pon(h: number, q: T.Quaternion) { const L = this.lq, k = h * 4; L[k] = q.x; L[k + 1] = q.y; L[k + 2] = q.z; L[k + 3] = q.w; }
  /** Arma un hueso a partir de su padre (que ya está armado). */
  arma(h: number) { const b = this.H[h], P = (this.P[h] ??= new T.Vector3()), Q = (this.Q[h] ??= new T.Quaternion()); P.set(b.t[0], b.t[1], b.t[2]); this.loc(h, q1); if (b.p < 0) { P.x += this.raiz[0]; P.y += this.raiz[1]; P.z += this.raiz[2]; Q.copy(q1); } else { P.applyQuaternion(this.Q[b.p]).add(this.P[b.p]); Q.copy(this.Q[b.p]).multiply(q1); } return P; }
  cadena(L: number[]) { for (const h of L) this.arma(h); }
  /** Le fija el giro en el marco del héroe (su padre ya está armado). */
  orienta(h: number, Q: T.Quaternion) { const p = this.H[h].p; q1.copy(this.Q[p]).invert().multiply(Q).normalize(); this.pon(h, q1); (this.Q[h] ??= new T.Quaternion()).copy(Q); }
  /** Dos huesos y una punta: `c` llega a `meta` y la coyuntura dobla hacia `polo` (una dirección). Deja armados los tres; la punta conserva su giro propio. */
  alcanza(a: number, b: number, c: number, meta: T.Vector3, polo: T.Vector3) {
    const S = this.P[a], l1 = Math.hypot(...this.H[b].t), l2 = Math.hypot(...this.H[c].t), d = v1.subVectors(meta, S); let D = d.length() || 1e-4; const tope = (l1 + l2) * 0.997; if (D > tope) { d.multiplyScalar(tope / D); D = tope; } const u = v2.copy(d).divideScalar(D), n = v3.copy(polo).addScaledVector(u, -polo.dot(u)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(u, -u.z); n.normalize(); const co = Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))), E = v4.copy(u).multiplyScalar(l1 * co).addScaledVector(n, l1 * Math.sqrt(1 - co * co)).add(S);
    v5.fromArray(this.H[b].t).applyQuaternion(this.Q[a]).normalize(); q2.setFromUnitVectors(v5, v3.subVectors(E, S).normalize()).multiply(this.Q[a]); this.orienta(a, q2); this.arma(b); v5.fromArray(this.H[c].t).applyQuaternion(this.Q[b]).normalize(); v3.copy(S).add(d).sub(this.P[b]).normalize(); q2.setFromUnitVectors(v5, v3).multiply(this.Q[b]); this.orienta(b, q2); this.arma(c);
  }
  /** La mitad de lo que la mano gira sobre el brazo la pone el antebrazo (si no, la muñeca se retuerce como un trapo). */
  reparte(b: number, c: number, k = 0.5) { const f = v1.fromArray(this.H[c].t).normalize(), q = this.loc(c, q1), s = q.x * f.x + q.y * f.y + q.z * f.z; let tw = 2 * Math.atan2(s, q.w); tw = Math.atan2(Math.sin(tw), Math.cos(tw)); if (Math.abs(tw) < 0.02) return; const Q = new T.Quaternion().copy(this.Q[c]); q2.setFromAxisAngle(f, tw * k); this.pon(b, this.loc(b, q1).multiply(q2)); this.arma(b); this.orienta(c, Q); }
}
/** El puño que agarra: con el antebrazo hacia `f` y el arma hacia `u`, cómo va la mano sin quebrarse (el filo hacia `c`, con fuerza `kc`) y cuánto se le acuesta el arma hacia los nudillos. */
export function agarra(f: T.Vector3, u: T.Vector3, c: T.Vector3 | null, kc: number, Q: T.Quaternion): number {
  const fu = f.dot(u), n = v1.copy(f).addScaledVector(u, -fu), sn = n.length(); if (sn > 1e-4) n.divideScalar(sn); if (c) { v2.copy(c).addScaledVector(u, -c.dot(u)).normalize(); const w = kc + (1 - kc) * (1 - suave(0.1, 0.5, sn)); n.multiplyScalar(1 - w).addScaledVector(v2, w); } n.addScaledVector(u, -n.dot(u)).normalize();
  const ta = Math.max(-0.24, Math.min(1.15, Math.atan2(fu, Math.max(0.02, f.dot(n))))), s = Math.sin(ta), k = Math.cos(ta), y = v2.copy(u).multiplyScalar(s).addScaledVector(n, k), z = v3.copy(u).multiplyScalar(k).addScaledVector(n, -s); Q.setFromRotationMatrix(m1.makeBasis(v4.crossVectors(y, z), y, z)); return ta;
}
