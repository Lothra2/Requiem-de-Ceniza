// A dónde vas a llegar: la suela de tu bota en brasa viva, un instante, apuntando hacia donde vas a quedar mirando (puntero3d.ts). Se enfría como se enfría un carbón: primero los cantos, después los surcos y al final el talón. Va pegada al
// piso del mundo, así lo que esté delante la tapa. Nada de aros.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { Movil } from './guion3d';
import { rampa } from './puntero_colores';

const NX = 7, NZ = 17, LARGO = 0.80, ANCHO = 0.36, CUANTAS = 3, DURA = 1.05;
/** Medio ancho de la suela (de 0 a 1) según lo largo: talón, puente, planta y puntera. */
const suela = (v: number) => (v < 0 || v > 1 ? 0 : v < 0.27 ? 0.72 * Math.sqrt(Math.max(0, 1 - ((v - 0.15) / 0.155) ** 2)) : v < 0.40 ? 0.42 : Math.sqrt(Math.max(0, 1 - ((v - 0.68) / 0.33) ** 2)) * 0.98);
interface Una { x: number; z: number; g: number; l: number; t: number }
export class HuellaBrasa3D {
  private v: Movil; private L: (Una | null)[] = Array(CUANTAS).fill(null); private i = 0; private lado = 1; private calor: Float32Array; private pos: T.BufferAttribute; private col: T.BufferAttribute; private mat: T.BufferAttribute; /** cuántas dejó (para las pruebas) */ dejadas = 0;
  constructor(public M: Mundo3D) {
    const n = NX * NZ, nv = n * CUANTAS, i: number[] = [], nor: number[] = []; this.calor = new Float32Array(n); for (let k = 0; k < nv; k++) nor.push(0, 1, 0);
    for (let c = 0; c < CUANTAS; c++) for (let z = 0; z < NZ - 1; z++) for (let x = 0; x < NX - 1; x++) { const a = c * n + z * NX + x; i.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX); /* (de cara al cielo: al revés la tarjeta la descarta) */ }
    // lo que guarda el calor: el medio más que el canto, los surcos menos, y el talón lo último
    for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const v = z / (NZ - 1), u = Math.abs((x / (NX - 1)) * 2 - 1), w = suela(v), d = w > 0 ? 1 - u / w : -1, s = Math.sin(v * 41) > 0.45 && (v > 0.44 || v < 0.24) ? 0.16 : 0; this.calor[z * NX + x] = d <= -0.12 ? -1 : Math.min(1, 0.55 + 0.5 * Math.max(0, d)) - s + 0.10 * Math.sin(x * 12.9 + z * 7.7) + (v < 0.3 ? 0.08 : 0); }
    this.v = new Movil(M, { p: new Array(nv * 3).fill(-99), n: nor, uv: new Array(nv * 2).fill(0), d: new Array(nv * 2).fill(0), c: new Uint8Array(nv * 4).fill(255), i, s: [], mt: new Uint8Array(nv * 4) } as any); const o = this.v.o, g = o.geometry; o.frustumCulled = false; o.userData.lanza = false; o.visible = false; [this.pos, this.col, this.mat] = ['position', 'color', 'mat'].map((k) => g.getAttribute(k) as T.BufferAttribute); for (const a of [this.pos, this.col, this.mat]) a.setUsage(T.DynamicDrawUsage);
  }
  /** Deja una en (x, z), mirando hacia `g`. */
  pon(x: number, z: number, g: number): void {
    this.lado = -this.lado; this.L[this.i++ % CUANTAS] = { x, z, g, l: this.lado, t: 0 }; this.dejadas++; this.v.o.visible = true; const M = this.M, y = M.altura(x, z); this.pinta();
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283, r = Math.random() * 0.26; M.motas.echa({ x: x + Math.cos(a) * r, y: y + 0.06, z: z + Math.sin(a) * r, vx: Math.cos(a) * 0.35, vy: 1.1 + Math.random() * 1.7, vz: Math.sin(a) * 0.35, dur: 0.35 + Math.random() * 0.5, r: 6, g: 2, b: 0.35, ta: 0.024, gr: -0.4, roce: 1.6 }); }
    M.luz(x, y + 0.35, z, 2.6, [3.0, 1.0, 0.2], 0.55);
  }
  private pinta(): void {
    const P = this.pos.array as Float32Array, C = this.col.array as Uint8Array, Q = this.mat.array as Uint8Array, R = rampa('brasa'), n = NX * NZ;
    for (let c = 0; c < CUANTAS; c++) { const s = this.L[c], f = s ? s.t / DURA : 2, ex = s ? Math.cos(s.g) : 0, ez = s ? Math.sin(s.g) : 0; for (let k = 0; k < n; k++) {
      const o = c * n + k, h = this.calor[k], T1 = s && h > 0 ? h * (0.60 + 0.26 * Math.exp(-f * 11)) - Math.max(0, f - 0.22) * 0.86 : -1; if (T1 <= 0.05) { P[o * 3] = P[o * 3 + 1] = P[o * 3 + 2] = -99; continue; }
      const v = (Math.floor(k / NX) / (NZ - 1) - 0.5) * LARGO, u0 = ((k % NX) / (NX - 1)) * 2 - 1, u = (u0 + 0.10 * s!.l * Math.sin((v / LARGO + 0.5) * 3)) * 0.5 * ANCHO, x = s!.x + ex * v - ez * u, z = s!.z + ez * v + ex * u; P[o * 3] = x; P[o * 3 + 1] = this.M.altura(x, z) + 0.045; P[o * 3 + 2] = z;
      const q = Math.max(0, Math.min(255, Math.round(T1 * 255))) * 3, r = R[q], g = R[q + 1] * 0.55, b = R[q + 2] * 0.4, /* (en el piso va más roja: la luz del cuadro la aclara) */ m = Math.max(r, g, b, 0.02); C[o * 4] = Math.round(255 * Math.min(1, r / m)); C[o * 4 + 1] = Math.round(255 * Math.min(1, g / m)); C[o * 4 + 2] = Math.round(255 * Math.min(1, b / m)); C[o * 4 + 3] = 255; Q[o * 4] = 230; Q[o * 4 + 1] = Q[o * 4 + 2] = 0; Q[o * 4 + 3] = Math.round(255 * Math.min(1, 0.05 + m / 7));
    } }
    this.pos.needsUpdate = this.col.needsUpdate = this.mat.needsUpdate = true;
  }
  /** Lo llama el mundo en cada cuadro (`M.extra`). */
  paso(dt: number): void { if (!this.v.o.visible) return; let hay = false; for (let i = 0; i < CUANTAS; i++) { const s = this.L[i]; if (!s) continue; s.t += dt; if (s.t >= DURA) this.L[i] = null; else hay = true; } this.pinta(); if (!hay) this.v.o.visible = false; }
  /** La última (para las pruebas). */ get ultima(): { x: number; z: number } | null { const s = this.L[(this.i + CUANTAS - 1) % CUANTAS]; return s ? { x: s.x, z: s.z } : null; }
  get vivas(): number { return this.L.filter(Boolean).length; }
  tira(): void { this.v.tira(); }
}
