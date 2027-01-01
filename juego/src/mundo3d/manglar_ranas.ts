// Las ranas del Manglar, vivas. Cada una está en el sitio que le tocó (`ranas`, manglar_forma.ts). Cuando canta se le infla la garganta, que es clara y deja pasar la luz: el que juega sin sonido ve el coro. Cuando se calla se achata contra la raíz y no respira.
// A uno que va corriendo le saltan; a ella no: se congelan. Solo viven las que entran en la pantalla.
import * as T from 'three';
import type { AguaViva } from './agua3d';
import { Repite, type Matriz } from './arboleda3d';
import type { Guion3D } from './guion3d';
import { calidad, type Pintor } from './luz';
import type { Coro } from './manglar_forma';
import { materia, TIPO } from './materia';
import { Cantero, type V3 } from './moldes3d';
import { ru } from './manglar_ruido';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const LOMO: V3 = [58, 76, 46], ANCA: V3 = [46, 62, 38], PANZA: V3 = [196, 198, 140], OJO: V3 = [255, 196, 70], claro = <M extends { d: number[] }>(m: M): M => { for (let i = 0; i < m.d.length; i += 2) if (m.d[i] === 0) m.d[i] = 9; return m; };
const ojos = (k: Cantero, y: number, z: number) => { for (const s of [1, -1]) { k.usa(0, OJO); k.brilla = 70; k.bola([s * 0.12, y + 0.015, z], 0.086, calidad.movil ? 4 : 6); k.brilla = 0; k.usa(0, [10, 12, 8]); k.bola([s * 0.155, y + 0.03, z + 0.05], [0.034, 0.05, 0.034], 4); } };
/** Sentada, mirando a +z: el lomo con sus dos pliegues, las ancas dobladas a los lados, las manos adelante. */
const sentada = () => { const k = new Cantero(3), mo = calidad.movil; k.asp = 46; k.usa(0, LOMO); k.bola([0, 0.19, -0.02], [0.21, 0.155, 0.28], mo ? 6 : 9, { deforma: (d) => (d[2] < 0 ? 1 - 0.18 * d[2] * d[2] : 1) }); k.bola([0, 0.22, 0.2], [0.17, 0.11, 0.15], mo ? 5 : 8); k.usa(0, PANZA); k.bola([0, 0.12, 0.16], [0.16, 0.09, 0.17], mo ? 4 : 6); k.usa(0, ANCA); for (const s of [1, -1]) { k.tubo([[s * 0.13, 0.15, -0.14], [s * 0.33, 0.2, 0.02], [s * 0.26, 0.05, -0.22], [s * 0.37, 0.02, -0.06]], [0.1, 0.085, 0.045, 0.03], mo ? 3 : 5); if (!mo) { k.tubo([[s * 0.15, 0.13, 0.16], [s * 0.21, 0.02, 0.26], [s * 0.26, 0.015, 0.34]], [0.045, 0.035, 0.02], 4); k.usa(0, [150, 178, 92]); k.tubo([[s * 0.1, 0.33, 0.1], [s * 0.13, 0.32, -0.08], [s * 0.09, 0.25, -0.24]], [0.016, 0.02, 0.01], 3); k.usa(0, ANCA); } } ojos(k, 0.325, 0.19); return claro(k.m); };
/** La garganta: una bola de luz. Se dibuja aparte para que crezca sola. El origen es donde se une. */
const saco = () => { const k = new Cantero(5); k.usa(0, [236, 226, 142]); k.asp = 60; k.pasa = 200; k.brilla = 46; k.bola([0, -0.03, 0.1], [0.2, 0.17, 0.17], calidad.movil ? 6 : 9); return claro(k.m); };
/** En el aire: las patas de atrás estiradas del todo. */
const salta = () => { const k = new Cantero(7); k.asp = 46; k.usa(0, LOMO); k.bola([0, 0.16, 0.05], [0.16, 0.11, 0.3], 7); k.usa(0, ANCA); for (const s of [1, -1]) { k.tubo([[s * 0.1, 0.14, -0.14], [s * 0.2, 0.12, -0.44], [s * 0.13, 0.08, -0.72], [s * 0.2, 0.03, -0.94]], [0.085, 0.065, 0.04, 0.045], 4); k.tubo([[s * 0.11, 0.13, 0.2], [s * 0.19, 0.03, 0.06]], [0.04, 0.03], 3); } ojos(k, 0.26, 0.28); return claro(k.m); };

interface Lote { o: T.Mesh; a: T.InstancedBufferAttribute; b: T.InstancedBufferAttribute; g: T.InstancedBufferGeometry; n: number }
export class Ranas {
  private L: Lote[] = []; private RE: any; private tope = calidad.movil ? 190 : 360; private r = calidad.movil ? 27 : 31;
  private gi: Float32Array; private ta: Float32Array; private fa: Float32Array; /** cuánto hace que empezó a cantar (en segundos, 9 callada), cuánto tiene de inflada, cuánto de achatada */ private can: Float32Array; private inf: Float32Array; private ch: Float32Array;
  private sal = new Map<number, { t: number; x0: number; z0: number; x1: number; z1: number; y0: number; y1: number; agua: boolean; fin: boolean; vuelve: number }>();
  constructor(private g: Guion3D, private C: Coro, private ag: AguaViva, private G8: Map<number, number[]>) {
    const M = g.M, pz = M.pz, { m, s } = materia({ uv: true, pieza: true, tipo: TIPO.pieza, copias: true }); m.uniforms.uObjetos.value = pz.estado; m.side = T.DoubleSide; const nu = pz.puestas.length; pz.puestas.push({ o: { id: 'm3_rana', v: '', cx: -50, cy: -50, hw: 1, hh: 1, bloquea: false } as any, k: 'm3_rana', x: -50, y: -50, z: -50, n: nu } as any);
    this.RE = Object.assign(Object.create(Repite.prototype), { pz, grupo: pz.grupo, lz: [], mallas: [], bases: [], tris: 0, P: null, m, s }); const L0 = Array.from({ length: this.tope }, () => ({ x: 0, y: -60, z: 0, giro: 0, talla: 1, n: nu })); for (const k of [sentada(), saco(), salta()]) { const q: Matriz = this.RE.matriz(k), o: T.Mesh = this.RE.pon(q, L0, false), ge = o.geometry as T.InstancedBufferGeometry, a = ge.getAttribute('copia') as T.InstancedBufferAttribute, b = ge.getAttribute('copia2') as T.InstancedBufferAttribute; a.setUsage(T.DynamicDrawUsage); b.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; ge.instanceCount = 0; this.L.push({ o, a, b, g: ge, n: 0 }); }
    this.gi = Float32Array.from({ length: C.n }, () => R() * TAU); this.ta = Float32Array.from({ length: C.n }, (_, i) => 0.95 + 1.15 * ru(C.x[i] * 0.16 + 3, C.y[i] * 0.16) ** 1.5 + rnd(0, 0.3)); /* (juntas las grandes, juntas las chicas: un piso de ranas parejas parecía pasto) */ this.fa = Float32Array.from({ length: C.n }, () => R() * 20); this.can = new Float32Array(C.n).fill(9); this.inf = new Float32Array(C.n); this.ch = new Float32Array(C.n);
    M.extra.push({ paso() { /* las mueve el coro */ }, entra: (p: Pintor) => this.RE.entra(p), tira: () => this.RE.tira() } as any);
  }
  canta(i: number) { this.can[i] = 0; }
  private pon(l: Lote, x: number, y: number, z: number, gi: number, ta: number, lx = 0, lz = 0) { const A = l.a.array as Float32Array, B = l.b.array as Float32Array, i = l.n++ * 4; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = gi; B[i] = ta; B[i + 2] = lx; B[i + 3] = lz; }
  /** `v`: a qué velocidad va el héroe. `calla`: cuánto silencio hay en un sitio. */
  paso(dt: number, hx: number, hy: number, v: number, T0: number, alta: boolean, calla: (x: number, y: number) => number) {
    const { C } = this, [A, B, S] = this.L, nivel = this.ag.nivel; for (const l of this.L) l.n = 0; const c0x = Math.floor((hx - this.r) / 8), c1x = Math.floor((hx + this.r) / 8), c0y = Math.floor((hy - this.r) / 8), c1y = Math.floor((hy + this.r) / 8);
    for (let cy = c0y; cy <= c1y; cy++) for (let cx = c0x; cx <= c1x; cx++) for (const i of this.G8.get(cy * 64 + cx) ?? []) { if (A.n >= this.tope - 1) break; const con = C.con[i]; if ((con === 1 && !alta) || (con === 2 && alta)) continue; let x = C.x[i], z = C.y[i], y = C.h[i], gi = this.gi[i]; const dx = x - hx, dz = z - hy, d = Math.hypot(dx, dz), va = Math.abs(dx - dz) * 0.7071, vb = Math.abs(dx + dz) * 0.7071; if (va > 24 || vb > 27) continue; const q = this.sal.get(i);
      if (con === 1) y = nivel + 0.5;
      if (q) { q.t += dt; if (q.t < 0.52) { const f = q.t / 0.52; x = q.x0 + (q.x1 - q.x0) * f; z = q.z0 + (q.z1 - q.z0) * f; y = q.y0 + (q.y1 - q.y0) * f + Math.sin(f * Math.PI) * 1.05; this.pon(S, x, y, z, Math.atan2(q.x1 - q.x0, q.z1 - q.z0), this.ta[i], 0, 0); continue; } if (!q.fin) { q.fin = true; if (q.agua) { this.ag.anillo(q.x1, q.z1, 0.75); if (R() < 0.5) this.g.suena('s_burbuja', q.x1, q.z1, 0.3, rnd(1.2, 1.7)); } } if (q.agua) { if (q.t > q.vuelve && d > 8) this.sal.delete(i); continue; } x = q.x1; z = q.z1; y = q.y1; gi = Math.atan2(q.x1 - q.x0, q.z1 - q.z0); if (q.t > q.vuelve + 9 && d > 11) this.sal.delete(i); }
      else if (d < 2.9 && (v > 4.2 || d < 0.9) && R() < dt * (v > 4.2 ? 16 : 7)) { /* le saltan de los pies: siempre para el lado del agua si hay */ let me = -9, X = x, Z = z, ag = false, Y = y; for (let k = 0; k < 7; k++) { const a = Math.atan2(dz, dx) + rnd(-1.1, 1.1), l = rnd(1.5, 3), px = x + Math.cos(a) * l, pz = z + Math.sin(a) * l, ho = this.ag.hondo(px, pz) > 0.35, e = (ho ? 2 : 0) + R(); if (e > me) { me = e; X = px; Z = pz; ag = ho; Y = ho ? nivel - 0.1 : this.g.M.altura(px, pz); } } if (Math.abs(Y - y) < 2.6) { this.sal.set(i, { t: 0, x0: x, z0: z, x1: X, z1: Z, y0: y, y1: Y, agua: ag, fin: false, vuelve: rnd(5, 10) }); continue; } }
      const ca = calla(x, z), mu = ca > 0.45 ? 1 : 0; this.ch[i] += (mu - this.ch[i]) * Math.min(1, dt * (mu ? 9 : 1.6)); let c = this.can[i]; if (!mu) { if (c > 1.1 && R() < dt * 0.55) c = 0; } else c = 9; this.can[i] = c + dt; const k = c < 0.95 ? Math.sin(lim(0, 1, c / 0.95) * Math.PI) ** 0.6 * (0.82 + 0.18 * Math.sin(c * 26)) : 0; this.inf[i] += (k - this.inf[i]) * Math.min(1, dt * 22); const f = this.inf[i], ta = this.ta[i], ba = this.ch[i], re = Math.sin(T0 * 2.6 + this.fa[i]) * 0.012 * (1 - ba);
      this.pon(A, x, y - ba * 0.055 * ta + re - 0.02, z, gi, ta * (1 - ba * 0.06), 0, 0); if (f > 0.05 || !calidad.movil) { const s = ta * (0.42 + 0.95 * f); if (f > 0.04) this.pon(B, x + Math.sin(gi) * 0.2 * ta, y + 0.15 * ta, z + Math.cos(gi) * 0.2 * ta, gi, s); } }
    for (const l of this.L) { l.g.instanceCount = l.n; l.o.visible = l.n > 0; if (l.n) { l.a.needsUpdate = l.b.needsUpdate = true; l.a.clearUpdateRanges(); l.b.clearUpdateRanges(); l.a.addUpdateRange(0, l.n * 4); l.b.addUpdateRange(0, l.n * 4); } }
  }
  get cuantas() { return this.L[0].n; }
}
