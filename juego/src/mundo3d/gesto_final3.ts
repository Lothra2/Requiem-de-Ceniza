// El gesto del héroe en la última toma del acto 3 (Marca3, cierre_acto3.ts): cinco segundos, los cinco héroes, y distinto según cómo dejó la ciudad. Al que les quitó lo suyo se le llena el pecho, suelta el aire largo, y el arma se le baja sola. El otro cierra la mano sobre lo que le cayó, aprieta, y no mira: ni la mano, ni lo que
// entra por el techo. Va encima del movimiento que tenga cada uno (`toca` del cuerpo): se le dice hacia dónde va cada tramo del brazo y cuánto cierran los dedos, en el sentido del cuerpo (+z adelante, +x su izquierda), así que sirve para cualquiera de los cinco esqueletos y con cualquier arma en la mano. `__cierre3Primera` lo apaga.
import * as T from 'three';
import type { Cuerpo } from './cuerpo';

type V3 = [number, number, number];
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mz = (a: number, b: number, k: number) => a + (b - a) * k;
/** En qué mano lleva el arma cada uno (la otra es la que se cierra), y si en esa toma está sentado. */
const QUIEN: Record<string, { arma: 'l' | 'r'; sentado?: boolean }> = { arcanista: { arma: 'r' }, monje: { arma: 'r', sentado: true }, alquimista: { arma: 'r' }, cazadora: { arma: 'l' }, templario: { arma: 'r' }, berserker: { arma: 'r' } };
/** Lo que pide el gesto en un instante: cuánto manda cada brazo, hacia dónde va cada tramo, los dedos, los hombros, la espalda; y la cabeza (cabeceo, positivo para abajo; giro, positivo a su izquierda). */
interface Brazo { w: number; a: V3; b: V3; f: V3; n: V3; cierra: number; wd: number }
interface Gesto { l: Brazo; r: Brazo; hombros: number; pecho: number; /** cuánto manda en la cabeza (lo que mire por su cuenta el que está parado se le va) */ wc: number; cab: number; gi: number; la: number; parpado: number }
const nada = (): Brazo => ({ w: 0, a: [0, -1, 0], b: [0, -1, 0], f: [0, -1, 0], n: [-1, 0, 0], cierra: 0, wd: 0 }), espejo = (v: V3, s: number): V3 => [v[0] * s, v[1], v[2]];

/** Los cinco segundos. `suelta`: el que suelta el aire; si no, el que cierra la mano. */
function gestoEn(clase: string, suelta: boolean, t: number): Gesto {
  const q = QUIEN[clase] ?? QUIEN.arcanista, G: Gesto = { l: nada(), r: nada(), hombros: 0, pecho: 0, wc: 0.94 * ss(0.15, 1.0, t) * (1 - ss(6.8, 8.2, t)), cab: 0, gi: 0, la: 0, parpado: 0 }, fin = 1 - ss(6.0, 7.6, t), libre = q.arma === 'r' ? 'l' : 'r', sa = q.arma === 'l' ? 1 : -1, sl = -sa;
  if (suelta) {
    // el aire que no había soltado en todo el acto
    const ll = ss(0.5, 1.55, t) * (1 - ss(1.7, 3.1, t)), va = ss(1.7, 3.1, t) * fin, b2 = 0.35 * Math.sin((t - 3.1) * 1.9) * ss(3.1, 3.6, t) * fin; G.hombros = 0.20 * ll - 0.13 * va + 0.03 * b2; G.pecho = -0.13 * ll + 0.085 * va - 0.02 * b2; G.cab = -0.10 * ll + 0.20 * va * (1 - ss(4.1, 4.9, t)) - 0.34 * ss(4.2, 5.1, t) * (1 - ss(6.6, 8, t)); G.gi = -0.30 * ss(4.2, 5.1, t) * (1 - ss(6.6, 8, t)); G.la = 0.06 * va; G.parpado = ss(1.5, 2.1, t) * (1 - ss(3.5, 3.9, t));
    const ba = ss(1.85, 3.35, t) * fin, A = G[q.arma], L = G[libre]; if (!q.sentado) { Object.assign(A, { w: ba, a: espejo([0.20, -0.98, 0.03], sa), b: espejo([0.10, -0.96, 0.27], sa), f: espejo([0.02, -0.97, 0.24], sa), n: [-sa, -0.05, 0.10] } as Partial<Brazo>); Object.assign(L, { w: 0.9 * ss(2.0, 3.6, t) * fin, a: espejo([0.24, -0.97, 0.06], sl), b: espejo([0.14, -0.93, 0.34], sl), f: espejo([0.05, -0.90, 0.42], sl), n: [-sl * 0.9, 0.1, 0.25], cierra: 0.16, wd: ss(2.0, 3.2, t) * fin } as Partial<Brazo>); }
    else { for (const k of ['l', 'r'] as const) { G[k].wd = ss(1.9, 3.1, t) * fin; G[k].cierra = 0.08; } }
  } else {
    // le cae en la palma, y cierra. Aprieta. La cara se le va para el otro lado y no vuelve, ni cuando eso da el segundo paso
    const su = ss(0.35, 1.45, t) * (1 - ss(5.7, 7.0, t)), ci = ss(2.28, 2.86, t), ap = ss(2.86, 3.5, t) * (1 - ss(5.6, 6.4, t)), tr = Math.sin(t * 47) * 0.010 * ap + Math.sin(t * 29) * 0.008 * ap, v = ss(0.9, 1.9, t) * (1 - ss(6.4, 7.8, t)); G.hombros = 0.05 * su + 0.10 * ap; G.pecho = 0.05 * ap + 0.02 * v; G.cab = 0.17 * v + 0.13 * ap * (1 - ss(6.4, 7.6, t)) + 0.04 * Math.exp(-(((t - 4.2) / 0.13) ** 2)); G.gi = -sl * (0.52 * v + 0.10 * ap); G.la = -sl * 0.07 * v; G.parpado = ss(2.3, 2.75, t) * (1 - ss(6.0, 6.6, t)) * 0.95;
    const L = G[libre]; Object.assign(L, { w: su, a: espejo([0.34 + tr, -0.86, 0.38], sl), b: espejo([-0.10 + tr, mz(0.28, 0.40, ci), mz(0.95, 0.86, ci)], sl), f: espejo([mz(0.06, -0.16, ci), mz(0.24, 0.52, ci), 0.90], sl), n: [mz(-0.18, -0.40, ci) * sl, mz(0.96, 0.70, ci), mz(-0.22, -0.55, ci)], cierra: mz(0.10, 1.0, ci) + 0.06 * ap, wd: ss(0.35, 1.1, t) * (1 - ss(5.9, 6.9, t)) } as Partial<Brazo>);
  }
  return G;
}

// ------------------------------------------------------------------ doblar
const Q = () => new T.Quaternion(), V = () => new T.Vector3();
interface Hueso3 { i: number; p: number; e: T.Vector3 }
interface Lado { cl: Hueso3 | null; a: Hueso3; b: Hueso3; m: Hueso3; f: T.Vector3; n: T.Vector3; /** para dónde queda el pulgar con la mano abierta, y para dónde cerrada: cruzado por delante de los dedos */ pu: T.Vector3; dedos: { i: number; p: number; k: number; r: T.Quaternion }[] }
class Dobla {
  lado: Record<'l' | 'r', Lado> | null = null; g: Gesto | null = null; private es: number[]; private pa: number[]; private cu: { i: number; p: number; k: number; r: T.Quaternion }[] = []; private G0 = Q(); private G1 = Q(); private q = Q(); private q2 = Q(); private v = V(); private M = new T.Matrix4(); private x = V(); private y = V(); private z = V();
  constructor(private c: Cuerpo) {
    const md = c.md, H = md.huesos as any[], ix = (n: string) => md.ix.get(n) ?? -1, de = (i: number) => V().fromArray(H[i].t as number[]).normalize(); this.es = ['spine_02', 'spine_03'].map(ix).filter((i) => i >= 0); this.pa = ['parpado', 'parpados', 'parpado_l', 'parpado_r'].map(ix).filter((i) => i >= 0);
    for (const [n, k] of [['neck_01', 0.42], ['Head', 1]] as const) { const i = ix(n); if (i < 0) continue; const r = Q(), cad: number[] = []; for (let p = i; p >= 0; p = H[p].p) cad.push(p); for (let q = cad.length - 1; q >= 0; q--) r.multiply(this.q2.fromArray(H[cad[q]].q as number[])); this.cu.push({ i, p: H[i].p, k, r }); } /* (cómo tiene el cuello y la cabeza mirando de frente, parado en su reposo) */
    const uno = (s: 'l' | 'r'): Lado | null => { const a = ix('upperarm_' + s), b = ix('lowerarm_' + s), m = ix('hand_' + s), cl = ix('clavicle_' + s); if (a < 0 || b < 0 || m < 0) return null; const hijos = H.map((h, i) => ({ h, i })).filter((o) => o.h.p === m && /dedo|thumb|middle|index|ring|pinky/.test(o.h.n)), pu = hijos.find((o) => /thumb|_3$/.test(o.h.n)), f = V(); let n = 0; for (const o of hijos) if (o !== pu) { f.add(de(o.i)); n++; } if (!n || !pu) return null; f.normalize(); const th = de(pu.i), pal = V().crossVectors(f, th).multiplyScalar(s === 'l' ? 1 : -1).normalize(), dedos: Lado['dedos'] = []; const baja = (i: number, hondo: number, pulgar: boolean) => { dedos.push({ i, p: H[i].p, k: pulgar ? 0.55 : hondo ? 1.72 : 1.38, r: Q().fromArray(H[i].q as number[]) }); H.forEach((h, j) => { if (h.p === i && /dedo|thumb|middle|index|ring|pinky/.test(h.n)) baja(j, hondo + 1, pulgar); }); }; for (const o of hijos) baja(o.i, 0, o === pu); return { cl: cl >= 0 ? { i: cl, p: H[cl].p, e: de(a) } : null, a: { i: a, p: H[a].p, e: de(b) }, b: { i: b, p: H[b].p, e: de(m) }, m: { i: m, p: H[m].p, e: f }, f, n: pal, pu: f.clone().multiplyScalar(0.66).addScaledVector(th.clone().addScaledVector(f, -th.dot(f)).normalize(), -0.10).addScaledVector(pal, 0.62).normalize(), dedos }; };
    const l = uno('l'), r = uno('r'); if (l && r) this.lado = { l, r };
  }
  /** El giro de un hueso en el sentido del cuerpo. */
  private global(L: Float32Array, i: number, o: T.Quaternion) { const H = this.c.md.huesos; o.identity(); const cad: number[] = []; for (let p = i; p >= 0; p = H[p].p) cad.push(p); for (let k = cad.length - 1; k >= 0; k--) { const e = cad[k] * 4; o.multiply(this.q2.set(L[e], L[e + 1], L[e + 2], L[e + 3])); } return o; }
  private pone(L: Float32Array, i: number, p: number, g: T.Quaternion) { const a = p >= 0 ? this.global(L, p, this.G1).invert() : this.G1.identity(); a.multiply(g).normalize(); const e = i * 4; L[e] = a.x; L[e + 1] = a.y; L[e + 2] = a.z; L[e + 3] = a.w; }
  /** Un tramo apuntado hacia `d`. */
  private apunta(L: Float32Array, h: Hueso3, d: V3, w: number) { if (w < 0.002) return; const g = this.global(L, h.i, this.G0), a = this.v.copy(h.e).applyQuaternion(g).normalize(); this.q.setFromUnitVectors(a, this.x.set(d[0], d[1], d[2]).normalize()); this.q.slerp(this.q2.identity(), 1 - w); g.premultiply(this.q); this.pone(L, h.i, h.p, g); }
  /** La mano: hacia dónde los dedos y hacia dónde la palma. */
  private orienta(L: Float32Array, s: Lado, f: V3, n: V3, w: number) { if (w < 0.002) return; const marco = (a: T.Vector3, b: T.Vector3, o: T.Quaternion) => { this.y.copy(a).normalize(); this.z.copy(b).addScaledVector(this.y, -b.dot(this.y)).normalize(); this.x.crossVectors(this.y, this.z); return o.setFromRotationMatrix(this.M.makeBasis(this.x, this.y, this.z)); }, lo = marco(s.f, s.n, Q()), qu = marco(V().set(...f), V().set(...n), Q()).multiply(lo.invert()), g = this.global(L, s.m.i, this.G0).clone(); g.slerp(qu, w); this.pone(L, s.m.i, s.m.p, g); }
  private gira(L: Float32Array, i: number, p: number, e: T.Euler) { if (i < 0) return; const g = this.global(L, i, this.G0).clone(); g.premultiply(this.q.setFromEuler(e)); this.pone(L, i, p, g); }
  aplica(L: Float32Array) {
    const g = this.g, S = this.lado; if (!g || !S) return; const H = this.c.md.huesos, E = new T.Euler(0, 0, 0, 'YXZ'); for (const i of this.es) this.gira(L, i, H[i].p, E.set(g.pecho * 0.5, 0, 0, 'YXZ')); for (const s of ['l', 'r'] as const) { const q = S[s]; if (q.cl && Math.abs(g.hombros) > 1e-3) this.gira(L, q.cl.i, q.cl.p, E.set(0, 0, (s === 'l' ? 1 : -1) * g.hombros, 'YXZ')); }
    for (const s of ['l', 'r'] as const) { const q = S[s], b = g[s]; if (b.w > 0.002) { this.apunta(L, q.a, b.a, b.w); this.apunta(L, q.b, b.b, b.w); this.orienta(L, q, b.f, b.n, b.w); } if (b.wd > 0.002) { /* los dedos: del reposo a cerrar, alrededor del filo de la palma */ const ej = V().crossVectors(q.f, q.n).normalize(); for (const d of q.dedos) { const pul = d.k < 0.6, e = d.i * 4, w = b.wd; if (pul) { /* (el pulgar va a lo largo de su hueso) */ this.q.setFromUnitVectors(V().set(0, 1, 0).applyQuaternion(d.r), q.pu).slerp(this.q2.identity(), 1 - Math.min(1, b.cierra)).multiply(d.r); } else { const lo = d.p === q.m.i ? ej : V().copy(ej).applyQuaternion(this.q2.copy(q.dedos.find((o) => o.i === d.p)!.r).invert()); this.q.setFromAxisAngle(lo, b.cierra * d.k).multiply(d.r); } this.G0.set(L[e], L[e + 1], L[e + 2], L[e + 3]).slerp(this.q, w); L[e] = this.G0.x; L[e + 1] = this.G0.y; L[e + 2] = this.G0.z; L[e + 3] = this.G0.w; } } }
    if (g.wc > 0.01) for (const c of this.cu) { const t0 = Q().setFromEuler(E.set(g.cab * c.k, g.gi * c.k, g.la * c.k, 'YXZ')).multiply(c.r), q = this.global(L, c.i, this.G0).clone(); q.slerp(t0, g.wc); this.pone(L, c.i, c.p, q); }
    if (g.parpado > 0.01) for (const i of this.pa) { const e = i * 4; this.G0.set(L[e], L[e + 1], L[e + 2], L[e + 3]).multiply(this.q.setFromAxisAngle(this.x.set(1, 0, 0), 0.72 * g.parpado)); L[e] = this.G0.x; L[e + 1] = this.G0.y; L[e + 2] = this.G0.z; L[e + 3] = this.G0.w; }
  }
}
/** Un cuadro del gesto sobre el cuerpo del héroe. Da para dónde queda la cara (el aliento sale de ahí) y la mano que se cierra, para lo que le caiga. */
export function gestoFinal(c: Cuerpo, clase: string, suelta: boolean, t: number): { gi: number; mano: string } {
  const C = c as any, d: Dobla = (C.gesto3 ??= (() => { const q = new Dobla(c), antes = c.toca; c.toca = (L: Float32Array, dt: number) => { antes?.(L, dt); q.aplica(L); }; return q; })()); const g = (d.g = gestoEn(clase, suelta, t)); return { gi: g.gi, mano: (QUIEN[clase] ?? QUIEN.arcanista).arma === 'r' ? 'hand_l' : 'hand_r' };
}
/** Le devuelve los brazos. */ export function sueltaGesto(c: Cuerpo | undefined) { const d = (c as any)?.gesto3 as Dobla | undefined; if (d) d.g = null; }
