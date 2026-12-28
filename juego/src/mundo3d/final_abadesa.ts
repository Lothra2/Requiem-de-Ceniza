// Cómo despierta y cómo se muere la Abadesa. Al llegar está rezando de espaldas a la puerta: las velas se avivan, se da vuelta con todo el peso de la tela y, cuando se va su retrato, grita. Al morir, la grieta de la cara se abre en rayos, la
// máscara se parte en dos y cae, la corona se le resbala, el hábito arde de abajo hacia arriba y la brasa sale de ella, late y se va por el hoyo del techo. En el piso quedan la máscara rota, la corona y el incensario. Nada se guarda.
import * as T from 'three';
import type { Juego, Monstruo } from '../juego/mundo';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import type { Abadesa3D } from './abadesa3d';
import type { Molde3 } from './cuerpo_fj';
import { calidad } from './luz';
import { DE } from './solidos';
import { NUBE } from './volumen';

type V3 = [number, number, number];
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), TAU = Math.PI * 2, cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sua = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mez = (a: number, b: number, t: number) => a + (b - a) * t, KM = () => (calidad.movil ? 0.45 : 1);
const BRASA: V3 = [6, 2.2, 0.5], ORO: V3 = [6, 4.2, 1.6];
const suena = (id: string, vol = 1, tono = 1) => { try { Sonido.efecto(id, { vol, tono }); } catch { /* sin sonido */ } };
/** Segundos de verdad que dura su caída antes de la película (main.ts lo lee del monstruo), y cuándo pasa cada cosa. */
export const DUR_MUERTE = 4.5; const T_PARTE = 0.62, T_CORONA = 0.95, T_SALE = 1.6, T_SUBE = 3.1;
/** Al despertar: cuándo empieza a darse vuelta, cuándo queda de frente, cuándo grita y cuándo pelea. */
export const DESP = { gira: 0.35, frente: 1.8, grita: 2.62, pelea: 3.75 };

/** Un pedazo duro que se suelta de ella: cae, golpea, rueda y se queda (metros de la fragua, Z para arriba). */
class Pieza {
  p = new T.Vector3(); v = new T.Vector3(); q = new T.Quaternion(); w = new T.Vector3(); private c0 = new T.Vector3(); private L: T.Vector3[]; private I: number; private quieta = 0; golpes = 0; m = new T.Matrix4();
  constructor(private M0: T.Matrix4, centro: V3, puntos: V3[]) { this.c0.set(...centro).applyMatrix4(M0); this.p.copy(this.c0); this.L = puntos.map((q) => new T.Vector3(...q).applyMatrix4(M0).sub(this.c0)); this.I = 0.42 * Math.max(1e-4, this.L.reduce((s, q) => s + q.lengthSq(), 0) / Math.max(1, this.L.length)); this.arma(); }
  private arma() { this.m.makeRotationFromQuaternion(this.q).setPosition(this.p); this.m.multiply(new T.Matrix4().makeTranslation(-this.c0.x, -this.c0.y, -this.c0.z)).multiply(this.M0); }
  /** Un paso; `toca` avisa cada golpe contra el piso (con cuánta fuerza). */
  paso(dt: number, toca: (k: number) => void) {
    if (this.quieta > 0.35) return; const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, r = new T.Vector3(), u = new T.Vector3(), a = new T.Vector3(), dq = new T.Quaternion(); let gol = 0;
    for (let i = 0; i < n; i++) {
      this.v.z -= 9.8 * h; this.p.addScaledVector(this.v, h); const g = this.w.length(); if (g > 1e-4) { dq.setFromAxisAngle(a.copy(this.w).divideScalar(g), g * h); this.q.premultiply(dq).normalize(); } let hondo = 0;
      for (const l of this.L) { r.copy(l).applyQuaternion(this.q); const z = this.p.z + r.z; if (z > 0.012) continue; hondo = Math.max(hondo, 0.012 - z); u.crossVectors(this.w, r).add(this.v); if (u.z >= 0) continue; const kn = 1 + (r.x * r.x + r.y * r.y) / this.I, J = (-(u.z < -0.5 ? 1.34 : 1) * u.z) / kn; if (-u.z > gol) gol = -u.z; this.v.z += J; a.set(0, 0, J); this.w.add(a.crossVectors(r, a.clone()).divideScalar(this.I)); const vt = Math.hypot(u.x, u.y); if (vt > 1e-4) { const f = Math.min(0.5 * J, vt / (1 + r.lengthSq() / this.I)), b = new T.Vector3((-u.x / vt) * f, (-u.y / vt) * f, 0); this.v.add(b); this.w.add(new T.Vector3().crossVectors(r, b).divideScalar(this.I)); } }
      this.p.z += hondo * 0.6; const ro = Math.exp(-h * (hondo > 0 ? 5 : 0.4)); this.w.multiplyScalar(ro); if (hondo > 0) { this.v.x *= ro; this.v.y *= ro; }
    }
    if (gol > 0.7) { this.golpes++; toca(gol); } this.quieta = this.v.lengthSq() < 0.02 && this.w.lengthSq() < 0.12 && this.p.z < 0.6 ? this.quieta + dt : 0; this.arma();
  }
}

/** Los rayos que le salen por la grieta (y los de la brasa cuando se va): tiras de luz de cara a la cámara que nacen en un punto. */
const NR = 22;
class Rayos {
  malla: T.Mesh; u = { uC: { value: new T.Vector3() }, uK: { value: new T.Vector4(0, 0, 0, 0) }, uCol: { value: new T.Vector3(1, 0.62, 0.2) } };
  constructor() { const P: number[] = [], I: number[] = []; for (let i = 0; i < NR; i++) { const o = i * 4; P.push(-1, 0, i, 1, 0, i, 1, 1, i, -1, 1, i); I.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
    this.malla = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uC; uniform vec4 uK; /* cuánto, largo, vuelta, ancho */ in vec3 position; out vec2 vU; out float vF; float h(float n) { return fract(sin(n * 91.7) * 4373.3); } void main() { float i = position.z, a = i * 2.39996 + uK.z * (.4 + h(i)) * (h(i + 3.) < .5 ? 1. : -1.), t = .5 + .5 * sin(uK.z * (5. + 6. * h(i + 5.)) + i * 2.1), l = uK.y * (.35 + .65 * h(i + 1.)) * (.6 + .4 * t); vec3 X = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), Z = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), D = X * cos(a) + Y * sin(a), N = Y * cos(a) - X * sin(a); float an = .45 + 4. * pow(h(i + 2.), 4.); vU = position.xy; vF = uK.x * (.45 + .55 * t) / (.7 + an * .42); gl_Position = projectionMatrix * viewMatrix * vec4(uC + D * position.y * l + N * position.x * uK.w * (.12 + position.y * an) + Z * .8, 1.); }`, fragmentShader: `precision highp float; in vec2 vU; in float vF; uniform vec3 uCol; layout(location = 0) out vec4 o; void main() { float a = (1. - vU.x * vU.x) * pow(1. - vU.y, 2.2) * smoothstep(.02, .16, vU.y) * vF; a = floor(a * 14. + fract(dot(floor(gl_FragCoord.xy), vec2(.5, .25)))) / 14.; if (a <= 0.) discard; o = vec4(uCol * a, 0.); }`, uniforms: this.u, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor })); this.malla.frustumCulled = false; this.malla.visible = false; this.malla.renderOrder = 6; }
  pon(p: V3, k: number, largo: number, t: number, ancho: number, c: V3) { this.malla.visible = k > 0.01; this.u.uC.value.set(...p); this.u.uK.value.set(k, largo, t, ancho); this.u.uCol.value.set(...c); }
  tira() { this.malla.parent?.remove(this.malla); this.malla.geometry.dispose(); (this.malla.material as T.Material).dispose(); }
}

export class FinalAbadesa {
  private Z: { c: V3; L: V3[] }[] = []; private tela: { p: V3; h: number }[] = []; private pz: (Pieza | null)[] = [null, null, null]; private hizo = new Set<string>(); rayos = new Rayos(); private mano: V3 | null = null; private sale: V3 | null = null; private velas: V3[] = []; private apagadas = false; private focos: { x: number; y: number; z: number; d: number }[] | null = null; private zs: [number, number] = [0, 1];
  constructor(public M: Mundo3D, public ab: Abadesa3D) {}
  private una(q: string) { return this.hizo.has(q) ? false : (this.hizo.add(q), true); }
  /** Del molde: el medio y las puntas de cada pedazo que se va a soltar (las dos mitades de la máscara y la corona), y puntos de la tela para sus llamas. */
  siembra(md: Molde3) {
    const v = md.v, c = md.cab, A = this.ab.A!, ic = A.c.ix.corona, G: V3[][] = [[], [], []]; this.zs = [c.zz?.[0] ?? 0, c.zz?.[1] ?? 2];
    for (let i = 0; i < md.n; i++) { const o = i * 32, mt = v.getInt16(o + 6, true), p = [0, 1, 2].map((q) => (v.getInt16(o + q * 2, true) / 32767) * c.e + c.c[q]) as V3; let h = 0, w = -1; for (let q = 0; q < 4; q++) if (v.getUint8(o + 20 + q) > w) { w = v.getUint8(o + 20 + q); h = v.getUint16(o + 12 + q * 2, true); } if (mt === 1) { const u = (v.getUint16(o + 28, true) / 65535) * c.ue[0] + c.ua[0], y = (v.getUint16(o + 30, true) / 65535) * c.ue[1] + c.ua[1]; G[u > 0.0034 + 0.152 * y + 0.004 * Math.sin(y * 90) ? 1 : 0].push(p); } else if (h === ic) G[2].push(p); else if ((mt === 0 || mt === 2) && i % 23 === 0) this.tela.push({ p, h }); }
    this.Z = G.map((L) => { if (!L.length) return { c: [0, 0, 0] as V3, L: [] }; const m = [0, 1, 2].map((k) => L.reduce((s, q) => s + q[k], 0) / L.length) as V3, E: V3[] = []; for (let i = 0; i < 18; i++) { const z = 1 - (2 * (i + 0.5)) / 18, r = Math.sqrt(1 - z * z), a = i * 2.39996, d = [Math.cos(a) * r, Math.sin(a) * r, z]; let b = -1e9, e = L[0]; for (const q of L) { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > b) { b = s; e = q; } } if (!E.includes(e)) E.push(e); } return { c: m, L: E }; });
  }
  reinicia() { this.pz = [null, null, null]; this.hizo.clear(); this.mano = this.sale = null; this.velas = []; this.apagadas = false; this.rayos.malla.visible = false; if (this.ab.c) this.ab.c.u.uParte.value = 0; }
  tira() { this.rayos.tira(); }

  /** El hueso `h` tal como está ahora, en una matriz. */
  private hueso(h: number): T.Matrix4 { const H = this.ab.A!.c.H, b = h * 12; return new T.Matrix4().set(H[b], H[b + 1], H[b + 2], H[b + 3], H[b + 4], H[b + 5], H[b + 6], H[b + 7], H[b + 8], H[b + 9], H[b + 10], H[b + 11], 0, 0, 0, 1); }
  private suelta(k: number, h: number, v: V3, w: V3) { const Z = this.Z[k]; if (!Z?.L.length) return; const q = (this.pz[k] = new Pieza(this.hueso(h), Z.c, Z.L)); q.v.set(...v); q.w.set(...w); }
  /** Lo que se le suelta en este cuadro (va después de sus huesos y antes de llevarlos a la tarjeta). `dr`: segundos de verdad. */
  pedazos(dr: number, j: Juego) {
    const ab = this.ab, A = ab.A!, c = ab.c!, t = ab.tm, M = this.M, P = M.poder, ix = A.c.ix; if (t < 0.02 && this.hizo.size) this.reinicia();
    if (t >= T_PARTE && !this.pz[0] && this.una('parte')) { // la máscara
      const H = this.hueso(ix.cabeza), e = H.elements, l = Math.hypot(e[0], e[1], e[2]) || 1, X: V3 = [e[0] / l, e[1] / l, e[2] / l], F: V3 = [-e[4] / l, -e[5] / l, -e[6] / l]; for (const k of [0, 1]) { const s = Math.sign(this.Z[k].c[0] - (this.Z[0].c[0] + this.Z[1].c[0]) / 2) || (k ? 1 : -1); this.suelta(k, ix.cabeza, [X[0] * s * 1.25 + F[0] * 1.5, X[1] * s * 1.25 + F[1] * 1.5, 1.9 + k * 0.5], [F[0] * s * 5 + rnd(-2, 2), F[1] * s * 5 + rnd(-2, 2), s * rnd(2, 5)]); }
      c.u.uParte.value = 1; const f = this.cara(); P.chispas(f[0], f[1], f[2], 46, 6.5, ORO, { dur: 0.5, gr: 6, sube: 0.5 }); P.sol.revienta(f[0], f[1], f[2], Math.round(9 * KM()), DE.hueso, 4.6, 0.055, { dur: 9 }); P.onda(f[0], f[1], f[2], 7, 5, 0.12); M.luz(f[0], f[1], f[2], 20, [26, 13, 4], 0.14, 12); j.sacudida = Math.max(j.sacudida, 0.55); suena('inmune_quiebra', 0.9, 0.7); suena('jefe_oro_quiebra', 0.7, 0.85);
    }
    if (t >= T_CORONA && !this.pz[2] && this.una('corona')) { const o = this.ab.S!.llamas.slice(0, 9).map((f) => new T.Vector3(...(f.p as V3))), H = this.hueso(ix.corona).invert(); this.velas = o.map((q) => q.applyMatrix4(H).toArray() as V3); const e = this.hueso(ix.cabeza).elements, l = Math.hypot(e[4], e[5], e[6]) || 1; this.suelta(2, ix.corona, [(e[4] / l) * 0.9, (e[5] / l) * 0.9, 0.9], [rnd(-1.6, 1.6), rnd(-1.6, 1.6), rnd(-0.8, 0.8)]); }
    this.pz.forEach((q, k) => { if (!q) return; q.paso(Math.min(dr, 0.05), (g) => { const p = this.mundo(q.p); if (g > 1) { M.motas.echa({ x: p[0], y: p[1], z: p[2], vy: 1, dur: 0.2, r: 5, g: 3.6, b: 1.4, ta: 0.03 }); P.chispas(p[0], Math.max(ab.piso + 0.1, p[1]), p[2], 5 + g * 3, 2.6 + g, k === 2 ? BRASA : ORO, { dur: 0.3, gr: 9 }); } if (k === 2 && q.golpes === 1) { this.apagaVelas(); suena('jefe_cadena', 0.8, 1.25); } else if (g > 1.1) suena(k === 2 ? 'jefe_cadena' : 'golpe_hueso', cl(g * 0.16, 0.15, 0.6), k === 2 ? 1.5 : 1.7); }); });
    if (c.u.uParte.value > 0.5) for (const k of [0, 1]) if (this.pz[k]) (c.u.uMitad.value[k] as T.Matrix4).copy(this.pz[k]!.m);
    if (this.pz[2]) { const e = this.pz[2]!.m.elements, H = A.c.H, b = ix.corona * 12; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) H[b + r * 4 + q] = e[q * 4 + r]; }
  }
  private mundo(p: T.Vector3): V3 { return this.ab.aqui([p.x, p.y, p.z]); }
  /** La grieta de la máscara (o el hueco que deja). */ private cara(): V3 { const A = this.ab.A!, a = this.Z[0]?.c, b = this.Z[1]?.c; return a && b ? this.ab.aqui(A.c.punto(A.c.ix.cabeza, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2])) : this.ab.hueso('cabeza')!; }
  private apagaVelas() { if (this.apagadas) return; this.apagadas = true; const e = this.pz[2]?.m; if (e) for (const q of this.velas) { const p = this.mundo(new T.Vector3(...q).applyMatrix4(e)); this.M.poder.nubes.echa({ x: p[0], y: p[1] + 0.1, z: p[2], r: 0.2, dur: 0.7, cl: NUBE.humo, k: 0.9, crece: 2.4, vy: 1.4, toma: 0.5 }); } }
  /** Las velas de la corona suelta (abadesa3d.ts no las pinta desde que se le cae). */
  get sueltas(): boolean { return !!this.pz[2] || this.apagadas; }

  // ------------------------------------------------------------------ la muerte
  /** Todo lo que se ve mientras cae. `dt` es el del mundo (en cámara lenta) y `dr` el de verdad. Devuelve dónde va la brasa y su tamaño. */
  muere(dt: number, dr: number, j: Juego, m: Monstruo, brasa: V3 | null, pozo: [number, number]): { p: V3; g: number; est: number } | null {
    const ab = this.ab, M = this.M, P = M.poder, t = ab.tm, y0 = ab.piso; if (t > 9) { this.rayos.malla.visible = false; return null; } const f = this.cara(), lento = (globalThis as any).__caeJefe ? 1 : 0.4; if (brasa && !this.mano) this.mano = [...brasa] as V3;
    if (this.una('ay')) { P.onda(f[0], f[1], f[2], 8, 6, 0.16); P.soplo(m.x, m.y, 9, 0.5); M.luz(f[0], f[1], f[2], 18, [18, 9, 2.6], 0.1, 11); j.sacudida = Math.max(j.sacudida, 0.8); }
    // la grieta se abre en rayos hasta que la máscara no aguanta
    const ra = t < T_SALE ? sua(0.06, 0.3, t) * (1 - sua(T_SALE - 0.5, T_SALE, t)) : 0; if (ra > 0.01) { const k = t < T_PARTE ? 0.75 + 0.6 * (t / T_PARTE) : 1.9 - sua(T_PARTE, T_SALE, t); this.rayos.pon(f, ra * k * 0.62, t < T_PARTE ? 4 + 6 * t : 9.5 - 3 * sua(T_PARTE, T_SALE, t), t * 1.5, 0.15, [1.35, 0.5, 0.1]); } else this.rayos.malla.visible = false;
    if (t < T_SALE + 0.4) { const k = (0.35 + 1.1 * sua(0, T_PARTE, t)) * (1 - sua(T_SALE, T_SALE + 0.4, t)); const l = ab.luz('cara', [f[0] + 0.5, f[1] + 0.2, f[2] + 0.5], 17, [9 * k, 3.6 * k, 0.8 * k], 9, 1); (l as any).sin = ab.c!.sinSombra; }
    // la corona en el aire todavía prende
    if (this.pz[2] && !this.apagadas) for (const [i, q] of this.velas.entries()) { const p = this.mundo(new T.Vector3(...q).applyMatrix4(this.pz[2]!.m)); M.llamas.pon(p[0], p[1] - 0.05, p[2], 0.42, (i * 0.31) % 1, 3, 0.6); }
    // el hábito arde de abajo hacia arriba: las llamas van con el frente que se lo come
    const des = ab.S!.deshace; if (des > 0.01 && des < 0.995) { const A = ab.A!, n = calidad.movil ? 12 : 30, z0 = this.zs[0], kz = 1 / Math.max(0.1, this.zs[1] - z0); for (let i = 0; i < n; i++) { const s0 = Math.floor(t * 5 + i * 0.37) * 131 + i * 977; for (let q = 0; q < 14; q++) { const s = this.tela[(s0 + q * 389) % this.tela.length]; if (!s) break; const d = des * 1.9 - 0.45 - (s.p[2] - z0) * kz * 0.86; if (d < -0.13 || d > 0.05) continue; const p = ab.aqui(A.c.punto(s.h, s.p)), u = (t * 5 + i * 0.37) % 1; M.llamas.pon(p[0], p[1] - 0.12, p[2], (0.45 + 0.65 * Math.abs(Math.sin(i * 7.3))) * Math.min(1, u * 5) * (1.1 - u * 0.5), (i * 0.37) % 1, 0, 1.05); if (R() < dr * 9) P.chispas(p[0], p[1], p[2], 1, 1.6, BRASA, { gr: -1.6, dur: 0.5 }); break; } } const k = Math.sin(Math.PI * cl(des)); ab.luz('arde', [m.x + 0.8, y0 + 1.6 + des * 1.4, m.y + 0.8], 14, [10 * k, 3.7 * k, 0.75 * k], 0, 1.5); }
    if (t > 1.9 && this.una('quema')) { M.estado.quema(m.x, m.y, 1.5, 1); M.estado.quema(m.x + 0.8, m.y + 0.5, 0.9, 0.8); }
    if (t > 2.2 && R() < dr * 5 * (1 - (t - 2.2) / 7)) P.nubes.echa({ x: m.x + rnd(-0.8, 0.8), y: y0 + 0.3, z: m.y + rnd(-0.8, 0.8), r: rnd(0.3, 0.55), dur: rnd(1, 1.7) * (lento ? 0.6 : 1), cl: NUBE.humo, k: 0.75, crece: 1.6, vy: 1.6, toma: 0.5 });
    // la brasa: de la mano a la grieta, de la grieta afuera, y arriba
    if (t < T_SALE) { if (!this.mano || t > 0.5) return null; const u = sua(0.05, 0.5, t); return { p: [mez(this.mano[0], f[0], u), mez(this.mano[1], f[1], u) + Math.sin(u * Math.PI) * 0.8, mez(this.mano[2], f[2], u)], g: 1 - 0.45 * u, est: 0 }; }
    if (!this.sale) { this.sale = [...f] as V3; P.chispas(f[0], f[1], f[2], 24, 3.6, BRASA, { dur: 0.6 }); suena('jefe_quema', 0.9, 0.8); } if (t > T_SUBE + 1.5) { this.rayos.malla.visible = false; return null; }
    const s = this.sale, u = sua(T_SALE, T_SUBE - 0.25, t), w = cl((t - T_SUBE) / 1.3), late = 1 + 0.2 * Math.max(0, Math.sin(t * 7.2)) + 0.1 * Math.max(0, Math.sin(t * 7.2 + 1)), p: V3 = [mez(s[0], pozo[0], w * w) + Math.sin(t * 2.4) * 0.35 * u * (1 - w), s[1] + 2.9 * u + 34 * w ** 2.3 + Math.sin(t * 3.1) * 0.12 * u, mez(s[2], pozo[1], w * w) + Math.cos(t * 2.1) * 0.3 * u * (1 - w)], g = (0.5 + 0.85 * u) * late * (1 + 0.25 * sua(T_SUBE - 0.4, T_SUBE, t));
    // la ceniza de ella acude a la brasa dando vueltas, y se va detrás
    if (t < T_SUBE + 0.2) for (let i = 0, n = Math.floor(dr * 90 * KM() + R()); i < n; i++) { const a = R() * TAU, d = rnd(1.2, 3), q = rnd(0.16, 0.3) * (lento === 1 ? 1 : 2.4), x = m.x + Math.cos(a) * d, z = m.y + Math.sin(a) * d, y = y0 + rnd(0.1, 1.6); M.motas.echa({ x, y, z, vx: (p[0] - x) / q - Math.sin(a) * 4, vy: (p[1] - y) / q, vz: (p[2] - z) / q + Math.cos(a) * 4, dur: q, r: 5, g: 1.9, b: 0.4, ta: rnd(0.018, 0.034), gr: 0, roce: 0 }); }
    if (t > T_SUBE - 0.5 && t < T_SUBE + 0.7) { const k = sua(T_SUBE - 0.5, T_SUBE, t) * (1 - sua(T_SUBE + 0.2, T_SUBE + 0.7, t)); this.rayos.pon(p, k * 0.95, 7 + 6 * k, t * 1.3, 0.17, [1.35, 0.5, 0.1]); } else if (t >= T_SUBE + 0.7) this.rayos.malla.visible = false;
    if (t > T_SUBE && this.una('sube')) { const h = (globalThis as any).__pozo3d; if (h) h.viva = 0.34; /* (con ella se apaga el foso: guion_pozo.ts lo sigue) */ P.onda(p[0], p[1], p[2], 12, 8, 0.2); P.soplo(m.x, m.y, 12, 0.7); M.luz(p[0], p[1], p[2], 26, [26, 10, 2.4], 0.16, 14); P.chispas(p[0], p[1], p[2], 60, 8, BRASA, { dur: 0.5, gr: 7 }); j.sacudida = Math.max(j.sacudida, 0.9); suena('jefe_nova', 0.8, 0.8); suena('jefe_salto', 0.7, 0.7); }
    if (w > 0) for (let i = 0; i < (calidad.movil ? 1 : 3); i++) { P.nubes.echa({ x: p[0] + rnd(-0.15, 0.15), y: p[1] - rnd(0.2, 1.8), z: p[2] + rnd(-0.15, 0.15), r: rnd(0.35, 0.6), dur: 0.12 + 0.1 * R(), cl: NUBE.fuego, k: 1, crece: 0.3, vy: -2, est: 0.8 }); P.chispas(p[0], p[1] - 0.6, p[2], 2, 1.6, BRASA, { gr: 5, dur: 0.4 }); }
    void dt; return { p, g, est: w > 0 ? 2.2 * sua(0, 0.3, w) : 0 };
  }

  // ------------------------------------------------------------------ el despertar
  /** `d`: segundos de verdad desde que te oyó. */
  despierta(d: number, dr: number, j: Juego, m: Monstruo) {
    const ab = this.ab, focos = (this.focos ??= (this.M.pz.focos as any[]).filter((q) => !q.queda && Math.hypot(q.x - m.x, q.z - m.y) < 24).map((q) => ({ x: q.x, y: q.y, z: q.z, d: Math.hypot(q.x - m.x, q.z - m.y) }))), M = this.M, P = M.poder, f = this.cara(), y = ab.piso; if (d < DESP.frente && R() < dr * 30 * KM()) { const a = R() * TAU, q = rnd(0.6, 2.6); M.motas.echa({ x: m.x + Math.cos(a) * q, y: y + 0.05, z: m.y + Math.sin(a) * q, vx: -Math.sin(a) * 1.4, vy: rnd(1, 2.6), vz: Math.cos(a) * 1.4, dur: rnd(0.7, 1.3), r: 5, g: 1.8, b: 0.4, ta: 0.026, gr: -0.6, roce: 0.4 }); }
    if (d > DESP.gira && this.una('oye')) { P.onda(m.x, y + 0.5, m.y, 5, 2.4, 0.5); suena('jefe_canto', 0.35, 0.8); }
    const t = d - DESP.grita; if (t < 0) return; if (t < 0.36) { if (R() < dr * 60 * KM()) { const a = R() * TAU, q = rnd(2, 6), x = m.x + Math.cos(a) * q, z = m.y + Math.sin(a) * q; M.motas.echa({ x, y: y + 0.1, z, vx: (f[0] - x) / 0.4, vy: (f[1] - y) / 0.4, vz: (f[2] - z) / 0.4, dur: 0.4, r: 5, g: 2, b: 0.5, ta: 0.026, gr: 0, roce: 0 }); } return; }
    if (this.una('grito')) { P.onda(f[0], f[1], f[2], 15, 8, 0.6); P.onda(m.x, y + 0.5, m.y, 17, 9, 0.7); P.soplo(m.x, m.y, 13, 1); M.luz(f[0], f[1], f[2], 22, [17, 7, 1.8], 0.9, 12); j.sacudida = Math.max(j.sacudida, 1); suena('jefe_fase', 0.9); suena('rugido_jefe', 0.6, 1.25); for (let i = 0, n = Math.round(14 * KM() + 4); i < n; i++) { const a = (i / n) * TAU; P.nubes.echa({ x: m.x + Math.cos(a) * 1.4, y: y + 0.25, z: m.y + Math.sin(a) * 1.4, r: 0.7, dur: 1.1, cl: NUBE.polvo, k: 1, crece: 0.9, vx: Math.cos(a) * 9, vy: 0.4, vz: Math.sin(a) * 9, lento: 2.6, toma: 0.34 }); } for (let i = 0; i < 26 * KM(); i++) { const a = R() * TAU, q = rnd(3, 14); M.motas.echa({ x: m.x + Math.cos(a) * q, y: y + rnd(9, 15), z: m.y + Math.sin(a) * q, vy: -3, dur: 1.8, r: 0.24, g: 0.2, b: 0.17, ta: rnd(0.03, 0.05), gr: 9, roce: 0.3, cl: 1, rebota: 0.2 }); } }
    if (t < 1.1) { this.rayos.pon(f, sua(0.36, 0.5, t) * (1 - sua(0.7, 1.1, t)) * 0.6, 6.5, d * 1.4, 0.14, [1.35, 0.5, 0.1]); if (R() < dr * 8) { const c = this.cara(); P.onda(c[0], c[1], c[2], 5, 3, 0.3); } } else this.rayos.malla.visible = false;
    for (const q of focos) if ((t - 0.36) * 24 > q.d && this.una('f' + q.x + '_' + q.z)) { P.nubes.echa({ x: q.x, y: q.y + 0.7, z: q.z, r: 0.8, dur: 0.6, cl: NUBE.fuego, k: 1.2, crece: 0.6, vy: 3.4 }); P.chispas(q.x, q.y + 0.5, q.z, 16, 4.6, BRASA, { sube: 1.3 }); }
  }
}
