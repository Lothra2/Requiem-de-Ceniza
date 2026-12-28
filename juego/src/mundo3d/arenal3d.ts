// La arena que se mueve de verdad: sube y baja el terreno (lo que se pisa y lo que se ve, con su sombra y su pintura) y el reloj de la tormenta. Lo usan las Dunas (la tormenta tapa y destapa) y el Oasis Muerto (el lomo
// de la Boca, los hoyos que se tragan todo y el agua que vuelve).
import type * as T from 'three';
import type { Mundo3D } from './escena3d';
import { MARGEN, R2, fbm2 } from './terreno';


const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
interface Trozo { P: T.BufferAttribute; N: T.BufferAttribute; W1: T.BufferAttribute; W2: T.BufferAttribute; vs: Int32Array; os: Int32Array }
/** Arena que se puede poner y sacar: cuánta va en cada punto y qué trozos del suelo hay que rehacer. */
export interface Monton { os: Int32Array; hs: Float32Array; tr: Trozo[]; k: number; x: number; z: number; r: number }

export class Arenal {
  /** el terreno sin nada encima */ base: Float32Array; private p1: Uint8Array; private p2: Uint8Array;
  constructor(public M: Mundo3D, /** el hueco de pintura de la arena suelta */ public capa = 0) { this.base = M.t.alto.slice(); this.p1 = M.t.pesos.slice(); this.p2 = M.t.pesos2.slice(); }
  altura0(x: number, z: number) { const t = this.M.t, i = Math.max(0, Math.min(t.GW - 1, Math.round((x + MARGEN) * R2))), j = Math.max(0, Math.min(t.GH - 1, Math.round((z + MARGEN) * R2))); return this.base[j * t.GW + i]; }
  private trozos(x0: number, z0: number, x1: number, z1: number, vale: (o: number) => boolean): Trozo[] {
    const t = this.M.t, out: Trozo[] = []; for (const q of this.M.suelo.mallas) { const g = q.geometry, b = g.boundingBox!; if (b.min.x > x1 + 1 || b.max.x < x0 - 1 || b.min.z > z1 + 1 || b.max.z < z0 - 1) continue; const P = g.getAttribute('position') as T.BufferAttribute, p = P.array as Float32Array, vs: number[] = [], os: number[] = []; for (let v = 0; v < P.count; v++) { const X = p[v * 3], Z = p[v * 3 + 2]; if (X < x0 - 1 || X > x1 + 1 || Z < z0 - 1 || Z > z1 + 1) continue; const o = Math.round((Z + MARGEN) * R2) * t.GW + Math.round((X + MARGEN) * R2); if (vale(o) || vale(o - 1) || vale(o + 1) || vale(o - t.GW) || vale(o + t.GW)) { vs.push(v); os.push(o); } } if (vs.length) { out.push({ P, N: g.getAttribute('normal') as T.BufferAttribute, W1: g.getAttribute('pesos') as T.BufferAttribute, W2: g.getAttribute('pesos2') as T.BufferAttribute, vs: Int32Array.from(vs), os: Int32Array.from(os) }); (q.geometry.boundingSphere as any).radius = Math.max(q.geometry.boundingSphere!.radius, 20); } } return out;
  }
  /** Prepara un montón: `h(x, z)` dice cuántas celdas de arena van encima (0, nada; negativo, un hoyo). */
  monton(x: number, z: number, r: number, h: (x: number, z: number) => number): Monton {
    const t = this.M.t, os: number[] = [], hs: number[] = [], V = new Set<number>(); for (let j = Math.max(1, Math.floor((z - r + MARGEN) * R2)); j <= Math.min(t.GH - 2, Math.ceil((z + r + MARGEN) * R2)); j++) for (let i = Math.max(1, Math.floor((x - r + MARGEN) * R2)); i <= Math.min(t.GW - 2, Math.ceil((x + r + MARGEN) * R2)); i++) { const q = h(i / R2 - MARGEN, j / R2 - MARGEN); if (Math.abs(q) < 0.004) continue; const o = j * t.GW + i; os.push(o); hs.push(q); V.add(o); }
    return { os: Int32Array.from(os), hs: Float32Array.from(hs), tr: this.trozos(x - r, z - r, x + r, z + r, (o) => V.has(o)), k: 0, x, z, r };
  }
  /** Lo deja a `k` (0 sin arena, 1 con toda). Con `f(o, h)` cada punto lleva su propio ritmo. */
  pon(m: Monton, k: number, pinta = true) { if (Math.abs(k - m.k) < 1e-4) return; m.k = k; const A = this.M.t.alto, { os, hs } = m; for (let q = 0; q < os.length; q++) A[os[q]] = this.base[os[q]] + hs[q] * k; if (pinta) { const { p1, p2 } = this, P1 = this.M.t.pesos, P2 = this.M.t.pesos2, c = this.capa; for (let q = 0; q < os.length; q++) { const o = os[q], w = ss(0.03, 0.4, Math.abs(hs[q]) * k); for (let e = 0; e < 4; e++) { P1[o * 4 + e] = p1[o * 4 + e] * (1 - w) + (e === c ? 180 * w : 0); P2[o * 4 + e] = p2[o * 4 + e] * (1 - w) + (e + 4 === c ? 180 * w : 0); } } } this.rehace(m.tr, pinta); }
  /** Arena que se queda: pasa a ser el terreno de todos, y lo que tape después va encima. */
  fija(x: number, z: number, r: number, h: (x: number, z: number) => number, pinta = true) { const m = this.monton(x, z, r, h), t = this.M.t; this.pon(m, 1, pinta); for (const o of m.os) { this.base[o] = t.alto[o]; for (let e = 0; e < 4; e++) { this.p1[o * 4 + e] = t.pesos[o * 4 + e]; this.p2[o * 4 + e] = t.pesos2[o * 4 + e]; } } }
  /** Vuelve a leer del terreno los puntos de estos trozos: alto, hacia dónde miran y con qué se pintan. */
  rehace(tr: Iterable<Trozo>, pinta = false) { const t = this.M.t, A = t.alto, GW = t.GW, P1 = t.pesos, P2 = t.pesos2; for (const q of tr) { const p = q.P.array as Float32Array, n = q.N.array as Int8Array; for (let i = 0; i < q.vs.length; i++) { const v = q.vs[i], o = q.os[i]; p[v * 3 + 1] = A[o]; const nx = -(A[o + 1] - A[o - 1]) * (R2 / 2), nz = -(A[o + GW] - A[o - GW]) * (R2 / 2), le = Math.sqrt(nx * nx + 1 + nz * nz); n[v * 4] = (nx / le) * 127; n[v * 4 + 1] = 127 / le; n[v * 4 + 2] = (nz / le) * 127; } q.P.needsUpdate = true; q.N.needsUpdate = true; if (pinta) { const a = q.W1.array as Uint8Array, b = q.W2.array as Uint8Array; for (let i = 0; i < q.vs.length; i++) { const v = q.vs[i] * 4, o = q.os[i] * 4; for (let e = 0; e < 4; e++) { a[v + e] = P1[o + e]; b[v + e] = P2[o + e]; } } q.W1.needsUpdate = true; q.W2.needsUpdate = true; } } }
  /** Oscurece la arena (empapada, tiznada): `f(x, z)` de 0 a 1. */
  moja(x: number, z: number, r: number, f: (x: number, z: number) => number) {
    for (const q of this.M.suelo.mallas) { const g = q.geometry, b = g.boundingBox!; if (b.min.x > x + r || b.max.x < x - r || b.min.z > z + r || b.max.z < z - r) continue; const p = (g.getAttribute('position') as T.BufferAttribute).array as Float32Array, X = g.getAttribute('extra') as T.BufferAttribute, e = X.array as Uint8Array; for (let v = 0; v < X.count; v++) { const k = f(p[v * 3], p[v * 3 + 2]); if (k > 0) e[v * 4 + 2] = Math.max(e[v * 4 + 2], Math.min(255, Math.round(k * 255))); } X.needsUpdate = true; }
  }
  // ------------------------------------------------------------------ lo que se mueve en cada cuadro (el lomo que pasa por abajo, el hoyo que se abre): se pone encima de lo que haya y al cuadro siguiente se quita
  private pisado = new Map<number, number>(); private mapa: Map<string, Trozo> | null = null;
  private todo(): Map<string, Trozo> { if (this.mapa) return this.mapa; const M = new Map<string, Trozo>(), t = this.M.t; for (const q of this.M.suelo.mallas) { const g = q.geometry, P = g.getAttribute('position') as T.BufferAttribute, p = P.array as Float32Array, os = new Int32Array(P.count), vs = new Int32Array(P.count); for (let v = 0; v < P.count; v++) { vs[v] = v; os[v] = Math.max(t.GW, Math.min(t.alto.length - t.GW - 1, Math.round((p[v * 3 + 2] + MARGEN) * R2) * t.GW + Math.round((p[v * 3] + MARGEN) * R2))); } M.set(Math.floor((p[0] + MARGEN) / 16) + ',' + Math.floor((p[2] + MARGEN) / 16), { P, N: g.getAttribute('normal') as T.BufferAttribute, W1: g.getAttribute('pesos') as T.BufferAttribute, W2: g.getAttribute('pesos2') as T.BufferAttribute, vs, os }); } return (this.mapa = M); }
  /** Las deformaciones de este cuadro: cada una con su sitio, su radio y cuánto levanta en (dx, dz). Llamar una sola vez por cuadro (con la lista vacía deja todo como estaba). */
  vivas(L: { x: number; z: number; r: number; h: (dx: number, dz: number) => number }[]) {
    if (!L.length && !this.pisado.size) return; const t = this.M.t, A = t.alto, sucios = new Set<string>(), marca = (o: number) => { const i = o % t.GW, j = Math.floor(o / t.GW), a = Math.floor(i / 32), b = Math.floor(j / 32); for (const [e, f] of [[a, b], [i % 32 < 2 ? a - 1 : a, b], [a, j % 32 < 2 ? b - 1 : b], [i % 32 < 2 ? a - 1 : a, j % 32 < 2 ? b - 1 : b], [i % 32 > 30 ? a + 1 : a, b], [a, j % 32 > 30 ? b + 1 : b]]) sucios.add(e + ',' + f); };
    for (const [o, d] of this.pisado) { A[o] -= d; } const antes = this.pisado; this.pisado = new Map(); for (const q of L) for (let j = Math.max(1, Math.floor((q.z - q.r + MARGEN) * R2)); j <= Math.min(t.GH - 2, Math.ceil((q.z + q.r + MARGEN) * R2)); j++) for (let i = Math.max(1, Math.floor((q.x - q.r + MARGEN) * R2)); i <= Math.min(t.GW - 2, Math.ceil((q.x + q.r + MARGEN) * R2)); i++) { const d = q.h(i / R2 - MARGEN - q.x, j / R2 - MARGEN - q.z); if (Math.abs(d) < 0.004) continue; const o = j * t.GW + i; A[o] += d; this.pisado.set(o, (this.pisado.get(o) ?? 0) + d); }
    for (const o of antes.keys()) marca(o); for (const o of this.pisado.keys()) marca(o); const T1 = this.todo(), S: Trozo[] = []; for (const c of sucios) { const q = T1.get(c); if (q) S.push(q); } this.rehace(S);
  }
}
/**
 * La duna que tapa un sitio: sube mansa con el viento, llega a una cresta afilada y cae de golpe del otro lado, que es el que mira a la cámara (así nadie queda escondido detrás). `r`: hasta dónde tapa parejo, `H`: cuánto cubre ahí.
 * `largo`: cuánto más ancha a lo largo de la cresta; `cola`: cuánto se arrastra hacia el viento.
 */
export function lomo(cx: number, cz: number, r: number, H: number, sem: number, op: { largo?: number; cola?: number; giro?: number; sube?: number } = {}): (x: number, z: number) => number {
  const a = op.giro ?? (28 * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), T = r * (op.largo ?? 1), co = op.cola ?? 1, su = op.sube ?? 0.24; return (x, z) => {
    const X = x - cx, Z = z - cz, u = X * c + Z * s, v = -X * s + Z * c, t = Math.abs(v) / T; if (t > 1.75) return 0; const la = 1 - ss(0.72, 1.75, t), on = (fbm2(x * 0.09, z * 0.09, sem) - 0.5) * 5 + (fbm2(x * 0.32, z * 0.32, sem + 3) - 0.5) * 1.1, cr = r * (0.86 + 0.3 * t * t) + on, al = H * (1 + su) * la; if (u > cr) return Math.max(0, al - (u - cr) * 0.66); const q0 = -r - r * 0.95 * co, k = ss(q0, -r * 0.72, u), sube = k * (1 + su * ss(-r * 0.72, cr, u)); return H * sube * la;
  };
}

/** A cuántas celdas le queda el piso más cercano a cada punto de peña. */
export function lejosDelPiso(p: { W: number; H: number; cel: ArrayLike<number> }): (x: number, y: number) => number {
  const W = p.W, H = p.H, d = new Float32Array(W * H).fill(99); for (let i = 0; i < W * H; i++) if (p.cel[i] === 1) d[i] = 0; for (const s of [1, -1]) for (let a = 0; a < W * H; a++) { const i = s > 0 ? a : W * H - 1 - a, x = i % W, y = (i / W) | 0; for (const [e, f, c] of [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]] as const) { const X = x + e * s, Y = y + f * s; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; d[i] = Math.min(d[i], d[Y * W + X] + c); } }
  return (x, y) => d[Math.max(0, Math.min(H - 1, Math.floor(y))) * W + Math.max(0, Math.min(W - 1, Math.floor(x)))];
}
/** El reloj de la tormenta de desierto3d.ts, visto desde el mapa: avisa una sola vez, cuando ya nadie ve nada, que es el momento de cambiar lo que haya que cambiar. */
export class Ciclo {
  fase: 'nada' | 'viene' | 'encima' | 'se va' = 'nada'; /** cuánto tapa, de 0 a 1 */ k = 0; private al: (() => void)[] = []; private suya = false; private falta = -1;
  constructor(public M: Mundo3D, /** a los cuántos segundos de entrar viene la primera (0: cuando le toque) */ private primera = 0) {}
  alPasar(f: () => void) { this.al.push(f); }
  apura() { this.M.tormenta?.llama(); }
  paso(dt: number) {
    const T = this.M.tormenta; if (!T) return; if (!this.suya) { this.suya = true; T.alPasar((f) => { if (f === 'dentro') this.falta = 1.1; }); } if (this.primera > 0 && (this.primera -= dt) <= 0) T.llama(); if (this.falta > 0 && (this.falta -= dt) <= 0) for (const f of this.al) f();
    this.fase = T.fase === 'dentro' ? 'encima' : T.fase === 'pasa' ? 'se va' : T.fase === 'calma' ? 'nada' : 'viene'; this.k = T.k;
  }
}
