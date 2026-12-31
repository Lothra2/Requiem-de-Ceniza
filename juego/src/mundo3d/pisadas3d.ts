// Las pisadas que quedan en un piso de piedra (31 dic 2026): el pie descalzo y mojado, con sus dedos, y la bota con polvo. En la arena ya las guarda desierto3d.ts. Son una sola malla con sitio para unas decenas, apenas por encima del
// piso, y se secan como se seca el agua: primero los dedos, después el puente, y al final el talón. Las usa el que te estudia (estudia3d.ts).
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { Movil } from './guion3d';
import { calidad } from './luz';

/** Las manchas de una pisada izquierda, en celdas y mirando a +z: [x, z, medio ancho, medio largo, cuánto dura]. */
const PIE: number[][] = [[0.02, -0.25, 0.085, 0.105, 1], [0.05, -0.08, 0.05, 0.13, 0.62], [0.01, 0.11, 0.115, 0.105, 0.94], [-0.075, 0.275, 0.046, 0.058, 0.55], [-0.012, 0.315, 0.03, 0.04, 0.46], [0.038, 0.297, 0.027, 0.035, 0.42], [0.08, 0.262, 0.024, 0.031, 0.38], [0.115, 0.215, 0.021, 0.028, 0.34]];
const BOTA: number[][] = [[0, -0.21, 0.078, 0.075, 0.9], [0.01, 0.045, 0.1, 0.14, 1]];
const LADOS = 7, MANCHAS = 8, PUNTOS = MANCHAS * (LADOS + 1);
interface Pisada { x: number; y: number; z: number; g: number; l: number; pie: boolean; t: number; dura: number; ta: number }

export class Pisadas3D {
  L: (Pisada | null)[]; private i = 0; private v: Movil; private pos: T.BufferAttribute; private col: T.BufferAttribute; private n: number; private espera = 0;
  constructor(public M: Mundo3D) {
    const n = (this.n = calidad.movil ? 44 : 84), nv = n * PUNTOS, i: number[] = [], c = new Uint8Array(nv * 4).fill(255), nor: number[] = []; for (let k = 0; k < nv; k++) nor.push(0, 1, 0); for (let k = 0; k < n * MANCHAS; k++) for (let e = 0; e < LADOS; e++) i.push(k * (LADOS + 1), k * (LADOS + 1) + 1 + ((e + 1) % LADOS), k * (LADOS + 1) + 1 + e);
    const mt = new Uint8Array(nv * 4); for (let k = 0; k < nv; k++) mt[k * 4] = 44; this.v = new Movil(M, { p: new Array(nv * 3).fill(-99), n: nor, uv: new Array(nv * 2).fill(0), d: new Array(nv * 2).fill(0), c, i, s: [], mt } as any); this.v.o.frustumCulled = false; this.v.o.userData.lanza = false; this.v.o.visible = false; this.pos = this.v.o.geometry.getAttribute('position') as T.BufferAttribute; this.col = this.v.o.geometry.getAttribute('color') as T.BufferAttribute; this.pos.setUsage(T.DynamicDrawUsage); this.L = new Array(n).fill(null);
  }
  /** Deja una. `giro`: hacia dónde camina. `lado`: 1 la izquierda. `seco`: el color del piso apenas más claro (polvo) en vez de mojado. */
  pon(x: number, z: number, giro: number, lado: number, op: { pie?: boolean; dura?: number; talla?: number } = {}): void {
    const pie = op.pie ?? true, k = this.i++ % this.n, y = this.M.altura(x, z) + 0.022; this.L[k] = { x, y, z, g: giro, l: lado, pie, t: 0, dura: op.dura ?? 16, ta: op.talla ?? 1 }; const c = pie ? [17, 14, 12] : [58, 51, 44], a = this.col.array as Uint8Array; for (let q = k * PUNTOS; q < (k + 1) * PUNTOS; q++) { a[q * 4] = c[0]; a[q * 4 + 1] = c[1]; a[q * 4 + 2] = c[2]; a[q * 4 + 3] = 255; } this.col.needsUpdate = true; this.v.o.visible = true; this.arma(k);
  }
  private arma(k: number): void {
    const s = this.L[k], P = this.pos.array as Float32Array, o0 = k * PUNTOS * 3; if (!s) { P.fill(-99, o0, o0 + PUNTOS * 3); this.pos.needsUpdate = true; return; } const f = s.t / s.dura, F = s.pie ? PIE : BOTA, cg = Math.cos(s.g), sg = Math.sin(s.g);
    for (let m = 0; m < MANCHAS; m++) { const q = F[m], vi = q ? Math.max(0, Math.min(1, (q[4] - f) / 0.22)) : 0, o = o0 + m * (LADOS + 1) * 3; for (let e = 0; e <= LADOS; e++) { const u = o + e * 3; if (!q || vi <= 0) { P[u] = P[u + 1] = P[u + 2] = -99; continue; } const a = (e / LADOS) * 6.2832, r = e ? 0.35 + 0.65 * vi : 0, lx = (-q[0] * s.l + Math.cos(a) * q[2] * r * (e ? 1 : 0)) * s.ta, lz = (q[1] + Math.sin(a) * q[3] * r * (e ? 1 : 0)) * s.ta; P[u] = s.x + lx * cg + lz * sg; P[u + 1] = s.y; P[u + 2] = s.z - lx * sg + lz * cg; } }
    this.pos.needsUpdate = true;
  }
  /** Cuántas quedan a la vista. */ get vivas(): number { return this.L.reduce((a, s) => a + (s ? 1 : 0), 0); }
  paso(dt: number): void { if (!this.v.o.visible) return; this.espera -= dt; const toca = this.espera <= 0; if (toca) this.espera = 0.3; let hay = false; this.L.forEach((s, k) => { if (!s) return; hay = true; s.t += dt; if (s.t >= s.dura) { this.L[k] = null; this.arma(k); } else if (toca && s.t / s.dura > 0.1) this.arma(k); }); if (!hay) this.v.o.visible = false; }
  tira(): void { this.v.tira(); }
}
