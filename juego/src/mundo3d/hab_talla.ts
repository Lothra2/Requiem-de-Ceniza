// El cincel: con lo que se talla el dibujo de cada clase en la losa de las habilidades. Todo es una altura que se suma a la de la piedra (mesa_piedra.ts, QUE 4) y de qué está hecho cada punto; y aparte, por dónde corre la sangre:
// de quién es cada canal, cuándo le llega y qué tan al medio está cada punto. Se hace una vez por clase y por pantalla, sin tarjeta, en unas pocas centésimas.
import * as T from 'three';
import type { Habilidad } from '../datos/clases';
import { relieve } from './hab_sello';

export type V2 = [number, number];
/** Un punto de un miembro: dónde, qué tan grueso (puntos) y cuánto se levanta (unidades; si falta, lo redondo que es). */
export type Hueso = [number, number, number, number?];
/** Por qué clase de punto corre (o arde) algo. Los del sello están en hab_sello.ts. */
export const CANAL = 1, TUBO = 5, ADORNO = 7;
export const MAT = { piedra: 0, brasa: 7, cobre: 10, vidrio: 11, pulida: 12, sello: 13, canal: 14, hollin: 15, hierro: 3 } as const;
/** Cuántos dueños caben (canales y sellos) en la lámina de estados. */
export const DUENOS = 128;
const smax = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
export const azar = (s: number) => () => { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d); s = Math.imul(s ^ (s >>> 12), 0x297a2d39); s ^= s >>> 15; return (s >>> 0) / 4294967296; };
interface Op { k?: number; mat?: number; /** cuánta textura de la piedra le queda (1 toda) */ b?: number; ang?: number; pot?: number }
/** Una curva suave que pasa por todos los puntos. */
export function curva(P: V2[], paso = 3): V2[] {
  if (P.length < 3) return P; const o: V2[] = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso)); for (let q = 0; q < n; q++) { const t = q / n, t2 = t * t, t3 = t2 * t, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o;
}
/** Una quebrada: el camino de un rayo o de una grieta entre esos puntos. */
export function quebrada(P: V2[], sem: number, amp: number, fino = 4.5): V2[] {
  const r = azar(sem), o: V2[] = []; const parte = (a: V2, b: V2, k: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < fino) { o.push(a); return; } const t = 0.36 + 0.28 * r(), e = (r() - 0.5) * 2 * k * Math.min(l, 46), m: V2 = [a[0] + dx * t - (dy / l) * e, a[1] + dy * t + (dx / l) * e]; parte(a, m, k * 0.92); parte(m, b, k * 0.92); }; for (let i = 0; i < P.length - 1; i++) parte(P[i], P[i + 1], amp); o.push(P[P.length - 1]); return o;
}
/** Le saca a un camino lo que queda adentro del que lo manda y del que lo recibe. */
export function recorta(P: V2[], a: V2, ra: number, b: V2, rb: number): V2[] {
  const F: V2[] = []; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]))); for (let q = 0; q < n; q++) F.push([P[i][0] + ((P[i + 1][0] - P[i][0]) * q) / n, P[i][1] + ((P[i + 1][1] - P[i][1]) * q) / n]); } F.push(P[P.length - 1]); let i0 = 0, i1 = F.length - 1; for (let i = 0; i < F.length; i++) if (Math.hypot(F[i][0] - a[0], F[i][1] - a[1]) < ra) i0 = i; for (let i = F.length - 1; i > i0; i--) if (Math.hypot(F[i][0] - b[0], F[i][1] - b[1]) < rb) i1 = i; return F.slice(i0, Math.max(i0 + 2, i1 + 1));
}
export class Cincel {
  readonly n: number; H: Float32Array; B: Float32Array; M: Uint8Array; /** lo que late con la brasa (las venas alrededor de la Marca) */ V: Float32Array; /** dueño, cuándo le llega, qué tan al medio, qué es */ T4: Uint8Array; private cava: Float32Array; private D: Float32Array; private L: Float32Array;
  /** `w` y `h`: los puntos de la lámina (con el borde que sobra afuera). `A`: puntos por unidad. `o`: cuántos puntos sobran a la izquierda y arriba. */
  constructor(readonly w: number, readonly h: number, readonly A: number, readonly o: number) { const n = (this.n = w * h); this.H = new Float32Array(n); this.B = new Float32Array(n).fill(1); this.M = new Uint8Array(n); this.V = new Float32Array(n); this.T4 = new Uint8Array(n * 4); this.cava = new Float32Array(n); this.D = new Float32Array(n).fill(1e9); this.L = new Float32Array(n); }
  /** Recorre una caja (puntos del panel). */
  caja(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, i: number) => void) { const { w, h, o } = this, a = Math.max(0, Math.floor(x0 + o)), b = Math.min(w - 1, Math.ceil(x1 + o)), c = Math.max(0, Math.floor(y0 + o)), d = Math.min(h - 1, Math.ceil(y1 + o)); for (let j = c; j <= d; j++) for (let i = a, k = j * w + a; i <= b; i++, k++) f(i + 0.5 - o, j + 0.5 - o, k); }
  private pon(i: number, z: number, op: Op) { const H = this.H, a = H[i], k = op.k ?? 0.14; if (z <= a - k) return; H[i] = a > 0.015 ? smax(a, z, k) : Math.max(a, z); if (z > a * 0.8) { if (op.mat !== undefined) this.M[i] = op.mat; this.B[i] = op.b ?? 0.35; } }
  /** Un bulto redondo (media elipse): un músculo, una frente, una panza de vidrio. */
  bulto(cx: number, cy: number, rx: number, ry: number, h: number, op: Op = {}) { const an = op.ang ?? 0, c = Math.cos(an), s = Math.sin(an), R = Math.max(rx, ry) + 1, po = op.pot ?? 0.5; this.caja(cx - R, cy - R, cx + R, cy + R, (x, y, i) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, q = 1 - u * u - v * v; if (q > 0) this.pon(i, h * Math.pow(q, po), op); }); }
  /** Un miembro: huesos seguidos, cada uno con su grueso. Un brazo, un asta, un tubo. `veta`: surcos a lo largo. */
  miembro(P: Hueso[], op: Op & { veta?: number; nudos?: number } = {}) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, rm = 0; for (const [x, y, r] of P) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); rm = Math.max(rm, r); } const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    this.caja(x0, y0, x1, y1, (x, y, i) => { let m = -1, lat = 0, lar = 0; for (let k = 0; k < P.length - 1 || (k === 0 && P.length === 1); k++) { const a = P[k], b = P[k + 1] ?? a, vx = b[0] - a[0], vy = b[1] - a[1], ll = vx * vx + vy * vy, t = ll ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / ll)) : 0, dx = x - a[0] - vx * t, dy = y - a[1] - vy * t, r = a[2] + (b[2] - a[2]) * t, q = 1 - (dx * dx + dy * dy) / (r * r); if (q <= 0) continue; const ha = a[3] ?? (a[2] / this.A) * 0.95, hb = b[3] ?? (b[2] / this.A) * 0.95, z = (ha + (hb - ha) * t) * Math.sqrt(q); if (z > m) { m = z; lat = ((dx * vy - dy * vx) / Math.sqrt(ll || 1)) / r; lar = L[k] + Math.sqrt(ll) * t; } } if (m < 0) return; if (op.veta) m -= op.veta * Math.pow(Math.abs(Math.sin(lat * 5.2 + Math.sin(lar * 0.11) * 1.3)), 3); if (op.nudos) m += op.nudos * Math.max(0, Math.sin(lar * 0.9 + Math.sin(lar * 0.37 + lat * 2) * 2)) * (1 - lat * lat); this.pon(i, m, op); });
  }
  /** Lo que se hunde: una cuenca, una boca, un nicho. */
  hunde(cx: number, cy: number, rx: number, ry: number, h: number, ang = 0, mat?: number) { const c = Math.cos(ang), s = Math.sin(ang), R = Math.max(rx, ry) + 1; this.caja(cx - R, cy - R, cx + R, cy + R, (x, y, i) => { const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (-dx * s + dy * c) / ry, q = 1 - u * u - v * v; if (q > 0) { this.H[i] -= h * Math.pow(q, 0.7); if (mat !== undefined && q > 0.2) this.M[i] = mat; } }); }
  /** Una raya hundida, fina: una boca cerrada, el pelo, la junta de un ladrillo. */
  raya(P: V2[], an: number, h: number, op: { mat?: number; vena?: number; puntas?: boolean } = {}) { this.linea(P, an * 0.5 + 0.8, (d, t, i) => { const q = op.puntas ? Math.min(1, Math.min(t, 1 - t) * 5) : 1, u = d / (an * 0.5 * Math.max(0.3, q) + 0.35); if (u >= 1) return; const z = h * q * Math.sqrt(1 - u * u); this.cava[i] = Math.max(this.cava[i], z); if (op.mat !== undefined && u < 0.75) this.M[i] = op.mat; if (op.vena) this.V[i] = Math.max(this.V[i], op.vena * (1 - u * u) * q); }); }
  /** Un cordón que sobresale: una moldura, una ceja, el canto de un arco. */
  cordon(P: V2[], an: number, h: number, op: Op = {}) { this.linea(P, an * 0.5 + 0.5, (d, _t, i) => { const u = d / (an * 0.5); if (u < 1) this.pon(i, h * Math.sqrt(1 - u * u), { k: 0.05, ...op }); }); }
  /** Para cada punto a menos de `an` de la línea: a cuánto está, y en qué parte de ella (0 a 1). */
  private linea(P: V2[], an: number, f: (d: number, t: number, i: number) => void) {
    const { D, L } = this, toca: number[] = []; let lar = 0; const S = [0]; for (let i = 1; i < P.length; i++) { lar += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); S.push(lar); } for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], vx = b[0] - a[0], vy = b[1] - a[1], ll = vx * vx + vy * vy; this.caja(Math.min(a[0], b[0]) - an, Math.min(a[1], b[1]) - an, Math.max(a[0], b[0]) + an, Math.max(a[1], b[1]) + an, (x, y, i) => { const t = ll ? Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / ll)) : 0, d = Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t); if (d > an || d >= D[i]) return; if (D[i] > 1e8) toca.push(i); D[i] = d; L[i] = (S[k] + Math.sqrt(ll) * t) / Math.max(1e-3, lar); }); } for (const i of toca) { f(D[i], L[i], i); D[i] = 1e9; }
  }
  /** Un canal: por donde corre la sangre de un sello al que sigue. `an`: su ancho. `due`: de quién es. */
  canal(P: V2[], an: number, hondo: number, due: number, op: { labio?: number } = {}) {
    const la = op.labio ?? 0.05, r = an * 0.5; this.linea(P, r + 2.6, (d, t, i) => { if (d >= r) { /* el labio que dejó el cincel */ const u = (d - r) / 2.4; if (u < 1 && this.M[i] !== MAT.canal) this.H[i] += la * Math.sin(Math.PI * u); return; } const u = d / r, z = hondo * Math.pow(1 - u * u, 0.42); if (z <= this.cava[i]) return; this.cava[i] = z; this.M[i] = MAT.canal; this.B[i] = Math.min(this.B[i], 0.5); this.marca(i, due, t, 1 - u, CANAL); });
  }
  /** Un tubo de vidrio: sale de la piedra, y lo que corre se ve adentro. */
  tubo(P: V2[], an: number, h: number, due: number) { const r = an * 0.5; this.linea(P, r + 0.6, (d, t, i) => { const u = d / r; if (u >= 1) return; const z = h * Math.sqrt(1 - u * u); if (z < this.H[i] - 0.05) return; this.H[i] = z; this.M[i] = MAT.vidrio; this.B[i] = 0; this.marca(i, due, t, 1 - u, TUBO); }); }
  marca(i: number, due: number, s: number, g: number, k: number) { const q = this.T4; q[i * 4] = due; q[i * 4 + 1] = Math.round(Math.max(0, Math.min(1, s)) * 250); q[i * 4 + 2] = Math.round(Math.max(0, Math.min(1, g)) * 255); q[i * 4 + 3] = k; }
  /** Un sello en su sitio, encima de lo que haya: aplana alrededor, abre su foso y pone la medalla. */
  sello(hb: Habilidad, x: number, y: number, R: number, due: number, puerta: number) {
    const q = relieve(hb, R, puerta), X = Math.round(x), Y = Math.round(y); { /* que la piedra llegue pareja hasta el foso */ const r1 = q.c + 3; this.caja(X - r1, Y - r1, X + r1, Y + r1, (px, py, i) => { const d = Math.hypot(px - X, py - Y), k = Math.max(0, Math.min(1, (r1 - d) / 5)); this.H[i] *= 1 - 0.72 * k * k; }); }
    for (let j = 0; j < q.n; j++) for (let i = 0; i < q.n; i++) { const p = j * q.n + i, k = q.K[p]; if (!k) continue; const a = X - q.c + i + this.o, b = Y - q.c + j + this.o; if (a < 0 || b < 0 || a >= this.w || b >= this.h) continue; const t = Math.round(b) * this.w + Math.round(a); this.H[t] = q.Z[p]; this.cava[t] = 0; this.B[t] = k === 3 ? 0.10 : 0.22; this.M[t] = k === 6 ? MAT.canal : MAT.sello; this.V[t] = 0; this.marca(t, due, q.S[p] / 250, q.G[p] / 255, k); }
  }
  /** Textura de cincel por dentro de una figura: pelo, tela, corteza. `f` dice cuánto se hunde cada punto. */
  textura(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, h: number) => number) { this.caja(x0, y0, x1, y1, (x, y, i) => { if (this.H[i] > 0.05 && this.M[i] !== MAT.sello) this.H[i] += f(x, y, this.H[i]); }); }
  /** Las dos láminas, listas para la tarjeta: lo tallado, y por dónde corre. */
  termina(): { tal: T.DataTexture; tid: T.DataTexture } {
    const { w, h, n, H, B, M, V, cava, T4 } = this, o = new Float32Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = H[i] - cava[i]; o[i * 4 + 1] = M[i]; o[i * 4 + 2] = B[i]; o[i * 4 + 3] = V[i]; } const pone = (t: T.DataTexture) => { t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }; return { tal: pone(new T.DataTexture(o, w, h, T.RGBAFormat, T.FloatType)), tid: pone(new T.DataTexture(T4, w, h, T.RGBAFormat, T.UnsignedByteType)) };
  }
}
