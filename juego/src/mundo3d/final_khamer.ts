// Cómo despierta y cómo se muere Khamer-Ul. Dormido es una estatua más, de pie sobre el ojo cerrado del sol, con mil años de arena encima: te oye, prende la lámpara, levanta la cara y descarga el cetro en el piso. Al morir, el oro se le
// raja por dentro, suelta el cetro, cae de rodillas y se le cae la máscara. La sombra que vendió sale del piso a su lado, se acuesta a sus pies y por un instante la luz del techo lo encuentra entero, con sombra, como a cualquiera. Después es
// arena. Quedan la rueda de lapislázuli clavada en el montón como un sol que se puso, la máscara, el cetro apagado, el manto sin nadie y la sombra, que por fin se quedó acostada. Y la segunda brasa, latiendo encima. Nada se guarda.
import * as T from 'three';
import type { Juego, Monstruo } from '../juego/mundo';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import type { Khamer3D, V3 } from './khamer3d';
import type { Molde3 } from './cuerpo_fj';
import type { AvisosKhamer } from './avisos_khamer';
import type { Hojas } from './luz_khamer';
import { calidad, type Pintor } from './luz';
import { AM, type Entrada } from '../render/jefes3d/tipos';
import { materia, TIPO } from './materia';
import { pintaBrasa } from './final_abadesa';
import { DE } from './solidos';
import { NUBE } from './volumen';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), TAU = Math.PI * 2, cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sua = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mez = (a: number, b: number, t: number) => a + (b - a) * t, SO = (n: number) => (calidad.movil ? 0 : n), KM = () => (calidad.movil ? 0.45 : 1);
const ORO: V3 = [6, 4.1, 1.5], VERDE: V3 = [1.2, 5.6, 1.6], ARENA: V3 = [0.42, 0.29, 0.155];
const suena = (id: string, vol = 1, tono = 1) => { try { Sonido.efecto(id, { vol, tono }); } catch { /* sin sonido */ } };
/** Al despertar (segundos desde que te oye): cuándo prende la lámpara, cuándo se le cae la arena, cuándo alza el cetro, cuándo lo descarga y cuándo pelea. */
export const DESP = { prende: 0.4, cara: 0.95, alza: 2.15, cae: 2.72, golpe: 2.9, pelea: 3.75 };
/** Segundos de verdad que dura su caída antes de la película (main.ts lo lee del monstruo), y cuándo pasa cada cosa. */
export const DUR_MUERTE = 5.6; const T_MASCARA = 1.28, T_VIENE = 1.35, T_ACUESTA = 1.95, T_LUZ = 2.25, T_POLVO = 2.75, T_RUEDA = 3.25, T_BRASA = 3.55, T_ALTA = 4.75;
/** Hacia dónde se acuesta la sombra (en el piso: x, z): a la derecha de la vista y un poco hacia uno, que es donde se lee entera. */
export const RUMBO: [number, number] = [0.93, 0.37]; const LARGO = 0.86;

const DER = new T.Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0), FON = new T.Vector3(-Math.SQRT1_2, -Math.SQRT1_2, 0), ARR = new T.Vector3(0, 0, 1), GRA = Math.PI / 180;
/** El frente y el arriba de algo que quedó en el piso. `par`: qué tan parado (90, de pie de cara a la vista; 0, acostado boca arriba), `tumba` hacia un costado y `gira` en su sitio (grados). */
const pose = (par: number, tumba: number, gira: number): [T.Vector3, T.Vector3] => { const a = par * GRA, n = FON.clone().multiplyScalar(-Math.sin(a)).addScaledVector(ARR, Math.cos(a)), u = FON.clone().multiplyScalar(Math.cos(a)).addScaledVector(ARR, Math.sin(a)).applyAxisAngle(n, tumba * GRA); return [n.applyAxisAngle(ARR, gira * GRA), u.applyAxisAngle(ARR, gira * GRA)]; };
const base = (n: T.Vector3, u: T.Vector3) => { const z = n.clone().normalize(), y = u.clone().addScaledVector(z, -u.dot(z)).normalize(); return new T.Matrix4().makeBasis(y.clone().cross(z), y, z); };
const vira = (a: [T.Vector3, T.Vector3], b: [T.Vector3, T.Vector3]) => new T.Quaternion().setFromRotationMatrix(base(...b).multiply(base(...a).transpose()));
interface Sitio { d: number; f: number; en: [number, number, number]; sube: number; vueltas: number; hunde?: number; clava?: boolean; meneo: number }
/** Dónde queda cada cosa: celdas a la derecha y al fondo de donde cayó. */
const RESTOS: Record<'mascara' | 'rueda', Sitio> = { mascara: { d: -0.55, f: -1.15, en: [50, -9, -16], sube: 1.5, vueltas: 1, meneo: 0.12 }, rueda: { d: 0.1, f: 0.42, en: [76, 9, 8], sube: 0.35, vueltas: 0, hunde: 0.2, clava: true, meneo: 0.07 } };
/** La brasa espera encima de ellos (celdas: a la derecha, al fondo y para arriba). */
const ALTA = { d: 0, f: 0.05, h: 6.6 };

/** Un pedazo duro que se suelta de él y cae en su sitio (el mismo oficio de la máscara de la Abadesa): vuela dando vueltas, pica dos veces (lo que se clava, no) y termina de acostarse temblando. Metros de la fragua, Z para arriba. */
class Pieza {
  m = new T.Matrix4(); p = new T.Vector3(); golpes = 0; private c0 = new T.Vector3(); private L: T.Vector3[]; private t = 0; private T: [number, number, number]; private v: [number, number, number]; private h0: number; private vi: number; private fin: T.Quaternion; private pf = new T.Vector3(); private eje = new T.Vector3(); private q = new T.Quaternion(); private r = new T.Vector3();
  constructor(private M0: T.Matrix4, centro: V3, puntos: V3[], private s: Sitio, private z1: number, a: T.Vector3) {
    this.c0.set(...centro).applyMatrix4(M0); this.p.copy(this.c0); this.L = puntos.map((q) => new T.Vector3(...q).applyMatrix4(M0).sub(this.c0)); const e = M0.elements, de: [T.Vector3, T.Vector3] = [new T.Vector3(-e[4], -e[5], -e[6]).normalize(), new T.Vector3(e[8], e[9], e[10]).normalize()]; this.fin = vira(de, pose(...s.en)); this.pf.set(a.x, a.y, z1 + this.apoyo(this.fin) - (s.hunde ?? 0)); const g = 9.8; this.h0 = Math.max(0.05, this.c0.z - this.apoyo(this.q) - z1); this.vi = Math.sqrt(s.sube ** 2 + 2 * g * (this.h0 + (s.hunde ?? 0))); const v1 = s.clava ? 0 : this.vi * 0.24, v2 = v1 * 0.36; this.v = [s.sube, v1, v2]; this.T = [(s.sube + this.vi) / g, (2 * v1) / g, (2 * v2) / g]; this.eje.set(a.x - this.c0.x, a.y - this.c0.y, 0).cross(ARR).normalize(); if (this.eje.lengthSq() < 0.5) this.eje.copy(DER); this.arma();
  }
  private apoyo(q: T.Quaternion) { let b = 0; for (const l of this.L) { this.r.copy(l).applyQuaternion(q); if (-this.r.z > b) b = -this.r.z; } return b; }
  private arma() { this.m.makeRotationFromQuaternion(this.q).setPosition(this.p); this.m.multiply(new T.Matrix4().makeTranslation(-this.c0.x, -this.c0.y, -this.c0.z)).multiply(this.M0); }
  get quieta() { return this.t > this.T[0] + this.T[1] + this.T[2] + 1; }
  paso(dt: number, toca: (k: number) => void) {
    if (this.quieta) return; const [a, b, c] = this.T, t0 = this.t, t = (this.t += dt), S = this.s, tt = a + b + c; [a, a + b, tt].forEach((q, i) => { if (t0 < q && t >= q && (i === 0 || !S.clava)) { this.golpes++; toca(i === 0 ? this.vi : this.v[i]); } });
    const u1 = Math.min(t, a), u2 = cl(t - a, 0, b), u3 = cl(t - a - b, 0, c), s = (u1 + 0.5 * u2 + 0.25 * u3) / (a + 0.5 * b + 0.25 * c), w = (u1 + 0.7 * u2 + 0.4 * u3) / (a + 0.7 * b + 0.4 * c), cae = (h: number, v: number, q: number) => h + v * q - 4.9 * q * q, h = t < a ? cae(this.h0, this.v[0], t) : t < a + b ? cae(0, this.v[1], t - a) : t < tt ? cae(0, this.v[2], t - a - b) : 0;
    this.q.set(0, 0, 0, 1).slerp(this.fin, w); if (S.vueltas && w < 1) this.q.premultiply(new T.Quaternion().setFromAxisAngle(this.eje, TAU * S.vueltas * (1 - w))); this.p.set(mez(this.c0.x, this.pf.x, s), mez(this.c0.y, this.pf.y, s), (S.clava ? h : Math.max(0, h)) + this.z1 + this.apoyo(this.q));
    if (t >= tt) { const u = t - tt, q = new T.Quaternion().setFromAxisAngle(S.clava ? DER : FON, S.meneo * Math.exp(-u * 6) * Math.sin(u * (S.clava ? 34 : 24)) * (1 - sua(0.6, 1, u))), k = this.r.set(this.pf.x, this.pf.y, this.z1).clone(); this.q.copy(this.fin).premultiply(q); this.p.copy(this.pf).sub(k).applyQuaternion(q).add(k); if (!S.clava) this.p.z = this.z1 + this.apoyo(this.q); }
    this.arma();
  }
}

/** Cuánto sube la arena ahí (celdas desde el medio del montón: x, z). */
const duna = (x: number, z: number) => { const r = Math.hypot(x, z * 1.08), a = Math.atan2(z, x); return Math.max(0, 0.86 * Math.exp(-((r / 1.12) ** 2)) + 0.3 * Math.exp(-(((x - 1) / 0.62) ** 2) - ((z - 0.5) / 0.55) ** 2) + 0.2 * Math.exp(-(((x + 1.05) / 0.66) ** 2) - ((z + 0.2) / 0.6) ** 2) + 0.024 * Math.sin(a * 7 + r * 5) * Math.exp(-r * 0.7) - 0.014); };
/** El montón de arena en que se convierte. */
class Monton {
  o: T.Mesh; L: any; private m: T.Material; private s: T.Material;
  constructor() {
    const N = 48, K = 14, P: number[] = [], C: number[] = [], Q: number[] = [], I: number[] = [], h = duna;
    P.push(0, h(0, 0), 0); C.push(0.5, 0.36, 0.2, 1); Q.push(0.96, 0, 0, 0); for (let k = 1; k <= K; k++) for (let i = 0; i < N; i++) { const a = (i / N) * TAU, r = (k / K) * (2.5 + 0.24 * Math.sin(a * 3 + 1) + 0.13 * Math.sin(a * 7)), x = Math.cos(a) * r, z = Math.sin(a) * r, y = h(x, z) * (k === K ? 0 : 1) - (k === K ? 0.02 : 0), t = 0.82 + 0.3 * Math.abs(Math.sin(i * 12.9898 + k * 78.233)); P.push(x, y, z); C.push(0.5 * t, 0.36 * t, 0.205 * t, 0.75 + 0.25 * Math.min(1, y * 3)); Q.push(0.96, 0, 0, 0); }
    for (let i = 0; i < N; i++) I.push(0, 1 + ((i + 1) % N), 1 + i); for (let k = 1; k < K; k++) for (let i = 0; i < N; i++) { const a = 1 + (k - 1) * N + i, b = 1 + (k - 1) * N + ((i + 1) % N), c = a + N, d = b + N; I.push(a, b, c, b, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 4)); g.setAttribute('mat', new T.BufferAttribute(new Float32Array(Q), 4)); const q = materia({ color: true, tipo: TIPO.pieza, dos: true }); this.m = q.m; this.s = q.s; this.o = new T.Mesh(g, q.m); this.o.visible = false; this.o.frustumCulled = false; this.L = { o: this.o, m: q.m, s: q.s };
  }
  pon(x: number, y: number, z: number, k: number) { this.o.visible = k > 0.01; this.o.position.set(x, y - 0.01, z); this.o.scale.set(0.35 + 0.65 * Math.sqrt(k), Math.max(0.01, k), 0.35 + 0.65 * Math.sqrt(k)); this.o.updateMatrixWorld(true); }
  tira() { this.o.parent?.remove(this.o); this.o.geometry.dispose(); this.m.dispose(); this.s.dispose(); }
}

export class FinalKhamer {
  /** última altura de la brasa */ arriba: V3 | null = null; /** cuánto alumbra la lámpara mientras cae */ lampara = 1; deshace = 0; quiebra = 0; manto = 0; /** la luz del techo que lo encuentra */ rayoTecho = 0; /** ya tiene sombra */ tiraSombra = false; mudo = false; /** cuánto de su sombra se fue ya con la brasa (la película: cierre_acto2.ts) */ va = 0; rumbo = RUMBO; private hizo = new Set<string>(); private P: Pintor | null = null; private Z: { c: V3; L: V3[] }[] = []; private pz: (Pieza | null)[] = [null, null]; private monton: Monton | null = null; private km = 0; private ocre: { p: V3; h: number }[] = []; private focos: { x: number; y: number; z: number; d: number }[] | null = null; private yaS = false; private pecho: V3 | null = null;
  constructor(public M: Mundo3D, public kh: Khamer3D) {}
  /** cuánta arena hay ya en el piso (0 a 1) */ get arena() { return this.km; }
  private una(q: string) { return this.hizo.has(q) ? false : (this.hizo.add(q), true); }
  entra(P: Pintor) { this.P = P; this.monton ??= new Monton(); if (!this.monton.o.parent) this.M.escena.add(this.monton.o); if (this.monton.o.visible && !P.lanzan.includes(this.monton.L)) P.lanzan.push(this.monton.L); }
  /** Del molde: el medio y las puntas de la máscara y de la rueda, y puntos de todo él para la arena. */
  siembra(md: Molde3) { const v = md.v, c = md.cab, H: V3[][] = [[], []]; for (let i = 0; i < md.n; i++) { const o = i * 32, mt = v.getInt16(o + 6, true), p = [0, 1, 2].map((q) => (v.getInt16(o + q * 2, true) / 32767) * c.e + c.c[q]) as V3; if (mt === 8) H[0].push(p); else if (mt === 4) H[1].push(p); else if (i % 19 === 0 && mt !== 9 && mt !== 6) { let h = 0, w = -1; for (let q = 0; q < 4; q++) if (v.getUint8(o + 20 + q) > w) { w = v.getUint8(o + 20 + q); h = v.getUint16(o + 12 + q * 2, true); } this.ocre.push({ p, h }); } } this.Z = H.map((L) => { const m = [0, 1, 2].map((k) => L.reduce((s, q) => s + q[k], 0) / Math.max(1, L.length)) as V3, E: V3[] = []; for (let i = 0; i < 20; i++) { const z = 1 - (2 * (i + 0.5)) / 20, r = Math.sqrt(1 - z * z), a = i * 2.39996, d = [Math.cos(a) * r, Math.sin(a) * r, z]; let b = -1e9, e = L[0]; for (const q of L) { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > b) { b = s; e = q; } } if (e && !E.includes(e)) E.push(e); } return { c: m, L: E }; }); }
  reinicia() { this.pz = [null, null]; this.hizo.clear(); this.arriba = this.pecho = null; this.lampara = 1; this.deshace = this.quiebra = this.manto = this.rayoTecho = this.km = 0; this.tiraSombra = false; this.va = 0; this.kh.conSombra(false); const c = this.kh.c; if (c) { c.u.uParte.value = 0; c.u.uCae.value = 0; } this.calladita(); }
  calladita() { if (this.monton) { this.monton.o.visible = false; const L = this.P?.lanzan, i = L ? L.indexOf(this.monton.L) : -1; if (i >= 0) L!.splice(i, 1); } this.sinMancha(); }
  tira() { this.calladita(); this.monton?.tira(); this.monton = null; }
  /** Antes de lo suyo en cada cuadro: la mancha del piso solo está si alguien la pide. */
  antes() { if (!this.yaS) this.sinMancha(); this.yaS = false; }
  private sinMancha() { const q = this.kh.acecho?.c?.piso; if (q) q.visible = false; }
  calor(s: number) { return s < 0 ? s : 0; }

  private hueso(h: number): T.Matrix4 { const H = this.kh.A!.c.H, b = h * 12; return new T.Matrix4().set(H[b], H[b + 1], H[b + 2], H[b + 3], H[b + 4], H[b + 5], H[b + 6], H[b + 7], H[b + 8], H[b + 9], H[b + 10], H[b + 11], 0, 0, 0, 1); }
  private pon(h: number, m: T.Matrix4) { const e = m.elements, H = this.kh.A!.c.H, b = h * 12; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) H[b + r * 4 + q] = e[q * 4 + r]; }
  /** Un punto de la escena de sus restos (celdas a la derecha y al fondo), en el plano de la fragua. */
  private donde(s: { d: number; f: number }): T.Vector3 { const m = this.kh.m!, k = Math.SQRT1_2, X = m.x + (s.d - s.f) * k, Y = m.y + (-s.d - s.f) * k; return new T.Vector3(X * AM, Y * AM, (this.M.altura(X, Y) - this.kh.piso) * AM); }
  private mundo(p: T.Vector3): V3 { return this.kh.aqui([p.x, p.y, p.z]); }
  private suelta(k: number, h: number, s: Sitio) { const Z = this.Z[k]; if (!Z?.L.length) return; const a = this.donde(s), m = this.kh.m!; this.pz[k] = new Pieza(this.hueso(h), Z.c, Z.L, s, a.z + 0.015 + duna(a.x / AM - m.x, a.y / AM - m.y) * AM * (k === 1 ? 0.5 : 0.92), a); }
  /** Lo que se le suelta en este cuadro (va después de sus huesos y antes de llevarlos a la tarjeta). `dr`: segundos de verdad. */
  pedazos(dr: number, j: Juego) {
    const kh = this.kh, A = kh.A!, c = kh.c!, t = kh.tm, M = this.M, P = M.poder, ix = A.c.ix, m = kh.m!; if (t < 0.02 && this.hizo.size) this.reinicia(); this.lampara = (1 - sua(0.1, 1.05, t)) * (0.6 + 0.4 * Math.sin(t * 38)); this.quiebra = sua(0.02, 0.9, t) * (1 - sua(T_LUZ, T_LUZ + 0.5, t) * 0.85); this.deshace = cl((t - T_POLVO) / 1.5); this.manto = cl((t - T_POLVO - 0.15) / 0.95); this.rayoTecho = sua(T_LUZ - 0.35, T_LUZ + 0.1, t) * (1 - 0.55 * sua(T_ALTA, DUR_MUERTE, t)); this.km = sua(T_POLVO + 0.1, T_POLVO + 1.6, t); const con = t > T_LUZ - 0.1 && t < T_POLVO + 1.2; if (con !== this.tiraSombra) { this.tiraSombra = con; kh.conSombra(con); }
    { const L = c.u.uLecho.value as T.Vector4; L.set(m.x * AM + 0.02, m.y * AM + 0.05, 1.35, 1.3); }
    if (t >= T_MASCARA && this.una('mascara')) { this.suelta(0, ix.cabeza, RESTOS.mascara); c.u.uParte.value = 1; if (!this.mudo) { const f = kh.hueso('cabeza', [0, -0.12, 0.05])!; P.chispas(f[0], f[1], f[2], 30, 5, ORO, { dur: 0.5, gr: 6, sube: 0.5 }); P.sol.revienta(f[0], f[1], f[2], Math.round(7 * KM()), DE.metal, 3, 0.05, { dur: 60 }); suena('jefe_oro_quiebra', 0.9, 0.85); } }
    if (t >= T_RUEDA && this.una('rueda')) this.suelta(1, ix.abanico, RESTOS.rueda);
    this.pz.forEach((q, k) => { if (!q) return; q.paso(Math.min(dr, 0.05), (g) => { if (this.mudo) return; const p = this.mundo(q.p); if (g > 1) P.chispas(p[0], Math.max(kh.piso + 0.1, p[1]), p[2], 5 + g * 3, 2.2 + g, ORO, { dur: 0.35, gr: 9 }); if (k === 1) { suena('golpe_metal', 0.6, 0.55); for (let i = 0; i < 7 * KM(); i++) P.nubes.echa({ x: p[0] + rnd(-0.7, 0.7), y: kh.piso + 0.4, z: p[2] + rnd(-0.5, 0.5), r: rnd(0.3, 0.5), dur: 0.7, cl: NUBE.polvo, k: 0.8, crece: 1.1, vy: 0.8, toma: 0.5 }); j.sacudida = Math.max(j.sacudida, 0.25); } else if (g > 0.9) suena('golpe_metal', cl(g * 0.16, 0.15, 0.6), 1.5); }); });
    if (c.u.uParte.value > 0.5 && this.pz[0]) (c.u.uMasc.value as T.Matrix4).copy(this.pz[0].m); if (this.pz[1]) this.pon(ix.abanico, this.pz[1].m); this.ponMonton(m.x, m.y);
  }
  private ponMonton(x: number, z: number) { const q = this.monton; if (!q) return; q.pon(x, this.M.altura(x, z), z, this.km); const L = this.P?.lanzan; if (L && q.o.visible && !L.includes(q.L)) L.push(q.L); }

  // ------------------------------------------------------------------ su sombra
  /** La que vendió: `sube` la para a su lado (0 a 1), `tiende` la acuesta a sus pies. */
  sombra(x: number, z: number, sube: number, tiende: number, k: number, dr: number) {
    const ac = this.kh.acecho, c = ac.c, A = ac.A; if (!c || !A || !c.piso) return; if (!c.piso.parent) this.M.escena.add(c.piso); this.yaS = true; const y = this.M.altura(x, z), u = c.u;
    if (dr > 0) { if (this.una('para')) A.reiniciar(); A.trepar(0.1, 1); A.paso({ t: 7 + this.kh.tm, dt: Math.min(dr, 0.05), x: x * AM, y: z * AM, g: 45, acc: 'quieto', u: 0, ta: 0, dur: 0, golpeEn: 0, fase: 2, vida: 1, at: null, trans: 0, vul: 0, rodillas: false, golpe: null, muerto: false, tm: 0, alto: 0, hx: null, hy: null, libre: true } as Entrada); }
    u.uCorta.value.set(y + 0.02, sube < 0.999 ? 1 : 0); u.uDonde.value.x = y - (1 - sube) * 7.6; u.uDes.value = Math.max(0.3 * (1 - sube), this.va); u.uLas.value.set(RUMBO[0], RUMBO[1], tiende, LARGO); u.uK.value = k; c.o.visible = tiende < 0.93 && sube > 0.02; c.piso.visible = tiende >= 0.93 && this.va < 0.985; c.sube(x, y + 3.5, z, 12);
  }
  guardaSombra() { const A = this.kh.acecho.A; return { H: A ? Float32Array.from(A.c.H) : null }; }
  reponeSombra(s: { H: Float32Array | null } | null) { const A = this.kh.acecho.A; this.km = 1; if (!A || !s?.H) return; A.c.H.set(s.H); }
  /** Un cuadro de lo que quedó. */
  quieta(dt: number) { const m = this.kh.m!; this.km = 1; this.rayoTecho = Math.max(0.45, this.rayoTecho); this.ponMonton(m.x, m.y); this.sombra(m.x, m.y, 1, 1, 1, 0); this.yaS = false; void dt; }

  // ------------------------------------------------------------------ la muerte
  muere(dt: number, dr: number, j: Juego, m: Monstruo, hojas: Hojas, F: AvisosKhamer) {
    const kh = this.kh, M = this.M, P = M.poder, t = kh.tm, y0 = kh.piso, ry = kh.suelta.rayos; if (t > DUR_MUERTE || kh.quieta) return; const pe = kh.hueso('pecho', [0, -0.1, 0.02])!; void hojas; void F;
    if (this.una('ay')) { const q = j as any; if (q.caidas) q.caidas = q.caidas.filter((c: any) => Math.hypot(c.x - m.x, c.y - m.y) > 1.5); P.onda(pe[0], pe[1], pe[2], 9, 7, 0.16); P.soplo(m.x, m.y, 9, 0.5); M.luz(pe[0], pe[1], pe[2], 18, [18, 12, 4], 0.12, SO(11)); j.sacudida = Math.max(j.sacudida, 0.8); suena('jefe_oro_quiebra', 1, 0.7); suena('inmune_quiebra', 0.7, 0.8); }
    // el sol que se tragó, buscando por dónde salir
    { const k = sua(0.05, 0.4, t) * (1 - sua(T_MASCARA, T_LUZ, t)); if (k > 0.02) { ry.pon(pe, k * 0.4, 3.4 + 2.6 * sua(0, 1.2, t), t * 0.8, 0.3, [1.1, 0.72, 0.28]); kh.luz('raja', [pe[0] + 1, pe[1] + 0.3, pe[2] + 1], calidad.movil ? 11 : 16, [6.5 * k, 4.2 * k, 1.4 * k], 7, 1); if (R() < dr * 26 * KM()) { const s = this.ocre[Math.floor(R() * this.ocre.length)]; if (s) { const p = kh.aqui(kh.A!.c.punto(s.h, s.p)); P.chispas(p[0], p[1], p[2], 3, 3, ORO, { dur: 0.35 }); } } } }
    if (t > 0.55 && this.una('cetro')) { suena('jefe_cetro_aviso', 0.4, 0.6); } if (t > 1.15 && this.una('rodillas')) { j.sacudida = Math.max(j.sacudida, 0.5); suena('jefe_salto', 0.7, 0.8); for (let i = 0, n = Math.round(12 * KM() + 3); i < n; i++) { const w = (i / n) * TAU; P.nubes.echa({ x: m.x + Math.cos(w) * 0.8, y: y0 + 0.2, z: m.y + Math.sin(w) * 0.8, r: 0.55, dur: 0.4, cl: NUBE.polvo, k: 0.9, crece: 1, vx: Math.cos(w) * 5, vz: Math.sin(w) * 5, lento: 3, toma: 0.4 }); } P.onda(m.x, y0 + 0.4, m.y, 5, 3, 0.14); }
    // su sombra sale del piso a su lado, lo mira un momento, y se acuesta a sus pies
    if (t > T_VIENE) { if (this.una('viene')) { suena('jefe_sombra', 0.8, 0.7); for (let i = 0; i < 9 * KM(); i++) P.nubes.echa({ x: m.x + rnd(-1, 1), y: y0 + 0.3, z: m.y + rnd(-1, 1), r: 0.6, dur: 0.3, cl: NUBE.humo, toma: 0.03, k: 0.8, crece: 1, vy: 1.4 }); } const s = sua(T_VIENE, T_VIENE + 0.5, t), a = sua(T_ACUESTA, T_LUZ, t), u = (1 - a) * 1.7; this.sombra(m.x - 0.7071 * u, m.y - 0.7071 * u, s, a, 1, dr); if (s < 1 || (a > 0 && a < 1)) for (let i = 0; i < 2; i++) M.motas.echa({ x: m.x + rnd(-1.5, 1.5), y: y0 + rnd(0, 5), z: m.y + rnd(-1.5, 1.5), vy: 0.5, dur: 0.2, r: 1.6, g: 1, b: 4, ta: 0.022, gr: 0 }); }
    // la luz del techo lo encuentra: por primera vez en mil años tira sombra
    if (this.rayoTecho > 0.02) { const k = this.rayoTecho; kh.luz('cenit', [m.x - RUMBO[0] * 4.4, y0 + 10, m.y - RUMBO[1] * 4.4 - 0.8], 19, [20 * k, 17.6 * k, 14 * k], 20, 0); if (this.una('luz')) { suena('jefe_hora_cae', 0.55, 1.25); P.onda(m.x, y0 + 3, m.y, 10, 4, 0.25); } if (R() < dr * 40 * KM()) { const w = R() * TAU, d = 2.6 * Math.sqrt(R()); M.motas.echa({ x: m.x + Math.cos(w) * d, y: y0 + rnd(3, 10), z: m.y + Math.sin(w) * d, vy: -0.5, vx: rnd(-0.2, 0.2), vz: rnd(-0.2, 0.2), dur: rnd(0.4, 0.8), r: 1.6, g: 1.35, b: 1, ta: 0.018, gr: 0, roce: 0.2 }); } }
    // y se vuelve arena, de la cabeza a las rodillas
    if (this.deshace > 0.01 && this.deshace < 0.99) { if (this.una('polvo')) { suena('jefe_quema', 0.6, 1.4); suena('surge_arena', 0.7, 0.7); } const A = kh.A!, z0 = kh.md!.cab.zz![0], zk = 1 / (kh.md!.cab.zz![1] - z0), n = Math.round(dr * 900 * KM()) + 1; for (let i = 0; i < n; i++) for (let q = 0; q < 12; q++) { const s = this.ocre[Math.floor(R() * this.ocre.length)]; if (!s) break; const d = this.deshace * 1.95 - 0.45 - (1 - (s.p[2] - z0) * zk) * 0.88; if (d < -0.12 || d > 0.3) continue; const p = kh.aqui(A.c.punto(s.h, s.p)), o = R() < 0.1; M.motas.echa({ x: p[0], y: p[1], z: p[2], vx: rnd(-0.6, 0.6), vy: rnd(-1, 0.4), vz: rnd(-0.6, 0.6), dur: rnd(0.25, 0.55), r: o ? 5 : ARENA[0], g: o ? 3.3 : ARENA[1], b: o ? 1 : ARENA[2], ta: rnd(0.024, 0.044), gr: 30, roce: 0.3, cl: o ? 0 : 1, rebota: 0.1 }); break; } if (R() < dr * 24 * KM()) P.nubes.echa({ x: m.x + rnd(-0.9, 0.9), y: y0 + rnd(0.3, 3.2 * (1 - this.deshace) + 0.6), z: m.y + rnd(-0.9, 0.9), r: rnd(0.4, 0.75), dur: rnd(0.18, 0.34), cl: NUBE.polvo, k: 0.75, crece: 0.9, vy: -1.5, toma: 0.55 }); }
    // la segunda brasa
    if (t > T_BRASA - 0.6 && !this.pecho) this.pecho = [...pe] as V3; if (t > T_BRASA) { if (this.una('brasa')) { const f = this.pecho!; P.chispas(f[0], f[1], f[2], 26, 4, [6, 2.2, 0.5], { dur: 0.6 }); suena('jefe_quema', 0.9, 0.8); } const s = this.pecho!, u = sua(T_BRASA, T_ALTA, t), al = this.mundo(this.donde(ALTA)), se = conPelicula(M), w = se ? 0 : cl((t - T_ALTA) / 0.85), p: V3 = [mez(s[0], al[0], u) + Math.sin(t * 2.4) * 0.22 * u, mez(s[1], y0 + ALTA.h, u) + 34 * w ** 2.2 + Math.sin(t * 3.1) * 0.12 * u, mez(s[2], al[2], u) + Math.cos(t * 2.1) * 0.2 * u]; this.arriba = [p[0], y0 + ALTA.h, p[2]]; pintaBrasa(M, p[0], p[1], p[2], 0.5 + 0.85 * u, 1, dr, { rayos: 0.6 * sua(T_ALTA - 0.5, T_ALTA, t) * (1 - sua(T_ALTA + 0.2, T_ALTA + 0.7, t)), estela: w > 0 ? 1.4 : 0.6 }); if (t > T_ALTA && this.una('late')) { P.onda(p[0], p[1], p[2], 10, 6, 0.2); M.luz(p[0], p[1], p[2], 22, [20, 7.6, 1.8], 0.16, SO(14)); P.chispas(p[0], p[1], p[2], 40, 6, [6, 2.2, 0.5], { dur: 0.5, gr: 7 }); j.sacudida = Math.max(j.sacudida, 0.6); suena('jefe_nova', 0.6, 0.8); suena('jefe_salto', 0.5, 0.6); } } void dt;
  }

  // ------------------------------------------------------------------ el despertar
  /** `d`: segundos de verdad desde que te oyó. */
  despierta(d: number, dr: number, j: Juego, m: Monstruo) {
    const kh = this.kh, M = this.M, P = M.poder, y = kh.piso, la = kh.sitio('cetro')!; this.focos ??= (M.pz.focos as any[]).filter((q) => !q.queda && Math.hypot(q.x - m.x, q.z - m.y) < 22).map((q) => ({ x: q.x, y: q.y, z: q.z, d: Math.hypot(q.x - m.x, q.z - m.y) }));
    if (d > DESP.prende && this.una('lampara')) { P.chispas(la[0], la[1], la[2], 24, 3.4, VERDE, { sube: 1.2, dur: 0.8 }); P.onda(la[0], la[1], la[2], 4, 2, 0.4); M.luz(la[0], la[1], la[2], 15, [4, 13, 4.4], 0.5, SO(10)); suena('jefe_sombra_aviso', 0.5, 1.3); }
    // se le cae la arena de encima
    if (d > DESP.cara && d < DESP.alza + 0.4) { if (this.una('cara')) { suena('surge_arena', 0.7, 0.8); suena('jefe_fase_rey', 0.35, 0.8); } const q = 1 - sua(DESP.cara, DESP.alza + 0.4, d) * 0.7, n = Math.round(dr * 420 * q * KM()) + (R() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) { const s = this.ocre[Math.floor(R() * this.ocre.length)]; if (!s) break; const p = kh.aqui(kh.A!.c.punto(s.h, s.p)); M.motas.echa({ x: p[0], y: p[1], z: p[2], vx: rnd(-0.5, 0.5), vy: rnd(-0.6, 0.3), vz: rnd(-0.5, 0.5), dur: rnd(0.8, 1.4), r: ARENA[0], g: ARENA[1], b: ARENA[2], ta: rnd(0.022, 0.04), gr: 9, roce: 0.4, cl: 1, rebota: 0.1 }); } if (R() < dr * 16 * KM()) P.nubes.echa({ x: m.x + rnd(-0.8, 0.8), y: y + rnd(1.5, 6), z: m.y + rnd(-0.8, 0.8), r: rnd(0.4, 0.7), dur: rnd(0.9, 1.4), cl: NUBE.polvo, k: 0.6, crece: 0.8, vy: -1.2, toma: 0.5 }); }
    if (d > DESP.golpe && this.una('golpe')) { P.onda(m.x, y + 0.5, m.y, 17, 9, 0.6); P.soplo(m.x, m.y, 13, 1); M.luz(m.x, y + 1.4, m.y, 24, [22, 14.5, 5], 0.8, SO(12)); j.sacudida = Math.max(j.sacudida, 1); suena('jefe_cetro', 0.9, 0.7); suena('jefe_fase_rey', 0.9); suena('golpe_metal', 0.6, 0.5); for (let i = 0, n = Math.round(16 * KM() + 4); i < n; i++) { const a = (i / n) * TAU; P.nubes.echa({ x: m.x + Math.cos(a) * 1.4, y: y + 0.25, z: m.y + Math.sin(a) * 1.4, r: 0.75, dur: 1.1, cl: NUBE.polvo, k: 1, crece: 0.9, vx: Math.cos(a) * 9, vy: 0.4, vz: Math.sin(a) * 9, lento: 2.6, toma: 0.5 }); } P.chispas(m.x, y + 0.3, m.y, 50, 9, ORO, { sube: 0.7, dur: 0.8 }); for (let i = 0; i < 40 * KM(); i++) { const a = R() * TAU, q = rnd(2, 15); M.motas.echa({ x: m.x + Math.cos(a) * q, y: y + rnd(9, 15), z: m.y + Math.sin(a) * q, vy: -3, dur: 1.8, r: 0.5, g: 0.36, b: 0.19, ta: rnd(0.026, 0.045), gr: 9, roce: 0.3, cl: 1, rebota: 0.2 }); } }
    const t = d - DESP.golpe; if (t > 0) { for (const q of this.focos) if (t * 26 > q.d && this.una('f' + q.x + '_' + q.z)) { P.nubes.echa({ x: q.x, y: q.y + 0.7, z: q.z, r: 0.8, dur: 0.6, cl: NUBE.fuego, k: 1.2, crece: 0.6, vy: 3.4 }); P.chispas(q.x, q.y + 0.5, q.z, 16, 4.6, [6, 2.2, 0.5], { sube: 1.3 }); } kh.suelta.destello = Math.max(0, 1 - t / 0.55); }
  }
}
/** ¿Viene la película del cierre? Entonces la brasa se queda latiendo donde está: es la que la suelta (cierre_acto2.ts). */
export const conPelicula = (M: Mundo3D) => M.z.id === 'a2_tumbas2' && !!G.__cierreActo2 && !G.__cierre3dViejo && !G.__cineViejo;
