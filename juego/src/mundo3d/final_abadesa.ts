// Cómo despierta y cómo se muere la Abadesa. Al llegar está rezando de espaldas a la puerta: las velas se avivan, se da vuelta con todo el peso de la tela y, cuando se va su retrato, grita. Al morir, la grieta de la cara se abre en rayos, la
// máscara se parte en dos y cae, la corona se le resbala y se clava en el piso, el hábito arde de abajo hacia arriba y la brasa sale de ella y queda latiendo encima (la suelta la película del cierre, cierre3d.ts). Quedan la máscara rota, la corona y el incensario, siempre en el mismo cuadro. Nada se guarda.
import * as T from 'three';
import type { Juego, Monstruo } from '../juego/mundo';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import type { Abadesa3D } from './abadesa3d';
import type { Molde3 } from './cuerpo_fj';
import { calidad } from './luz';
import { AM } from '../render/jefes3d/tipos';
import { DE, type Resto } from './solidos';
import { NUBE, type Nube } from './volumen';

type V3 = [number, number, number];
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), TAU = Math.PI * 2, cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sua = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mez = (a: number, b: number, t: number) => a + (b - a) * t, /** Los fogonazos cortos no tiran sombra en el teléfono: cada uno que entraba rehacía cinco caras de golpe en ese mismo cuadro. */ SO = (n: number) => (calidad.movil ? 0 : n), KM = () => (calidad.movil ? 0.45 : 1);
const lar3 = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const BRASA: V3 = [6, 2.2, 0.5], ORO: V3 = [6, 4.2, 1.6];
const suena = (id: string, vol = 1, tono = 1) => { try { Sonido.efecto(id, { vol, tono }); } catch { /* sin sonido */ } };
/** Segundos de verdad que dura su caída antes de la película (main.ts lo lee del monstruo), y cuándo pasa cada cosa. */
export const DUR_MUERTE = 4.5; const T_PARTE = 0.62, T_CORONA = 0.95, T_SALE = 1.6, T_SUBE = 3.1;
/** ¿La brasa se queda latiendo encima de los restos? Sí: la película del cierre empieza en ese mismo punto y es la que la suelta (cierre3d.ts). Sin película, se va sola por el tiro. */
const seQueda = (M: Mundo3D) => M.z.id === 'a1_pozo' && !(globalThis as any).__cierre3dViejo && !(globalThis as any).__cineViejo;
/** Al despertar: cuándo empieza a darse vuelta, cuándo queda de frente, cuándo grita y cuándo pelea. */
export const DESP = { gira: 0.35, frente: 1.8, grita: 2.62, pelea: 3.75 };

/** La escena de sus restos, en el plano de la fragua (x columna, y fila, z arriba): la derecha de la vista y el fondo. Siempre igual, mire ella a donde mire: así se lee en la vista de siempre y en la toma a ras del piso (cierre3d.ts). */
const DER = new T.Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0), FON = new T.Vector3(-Math.SQRT1_2, -Math.SQRT1_2, 0), ARR = new T.Vector3(0, 0, 1), GRA = Math.PI / 180;
/** El frente y el arriba de algo que quedó en el piso. `par`: qué tan parado (90, de pie de cara a la vista; 0, acostado boca arriba), `tumba` hacia un costado y `gira` en su sitio (grados). */
const pose = (par: number, tumba: number, gira: number): [T.Vector3, T.Vector3] => { const a = par * GRA, n = FON.clone().multiplyScalar(-Math.sin(a)).addScaledVector(ARR, Math.cos(a)), u = FON.clone().multiplyScalar(Math.cos(a)).addScaledVector(ARR, Math.sin(a)).applyAxisAngle(n, tumba * GRA); return [n.applyAxisAngle(ARR, gira * GRA), u.applyAxisAngle(ARR, gira * GRA)]; };
const base = (n: T.Vector3, u: T.Vector3) => { const z = n.clone().normalize(), y = u.clone().addScaledVector(z, -u.dot(z)).normalize(); return new T.Matrix4().makeBasis(y.clone().cross(z), y, z); };
/** El giro que lleva un frente y un arriba a otros. */
const vira = (a: [T.Vector3, T.Vector3], b: [T.Vector3, T.Vector3]) => new T.Quaternion().setFromRotationMatrix(base(...b).multiply(base(...a).transpose()));
/** Dónde queda cada cosa: celdas a la derecha y al fondo de donde cayó, cómo, con cuánta fuerza salta, cuántas vueltas da, cuánto se hunde (metros) y cuánto tiembla al quedarse. */
interface Sitio { d: number; f: number; en: [number, number, number]; sube: number; vueltas: number; hunde?: number; clava?: boolean; meneo: number }
const RESTOS: Record<'izq' | 'der' | 'corona' | 'incensario', Sitio> = {
  izq: { d: -1.02, f: -0.72, en: [26, 4, -24], sube: 2.3, vueltas: 1, meneo: 0.2 }, der: { d: 0.84, f: -0.14, en: [62, -12, 30], sube: 1.7, vueltas: -1, meneo: 0.05 },
  corona: { d: -0.12, f: 0.4, en: [78, 7, 13], sube: 0.7, vueltas: 0, hunde: 0.09, clava: true, meneo: 0.085 }, incensario: { d: -0.2, f: -0.32, en: [0, 0, 0], sube: 0, vueltas: 0, meneo: 0 },
};
/** La brasa espera encima de ellos (celdas: a la derecha, al fondo y para arriba). */
const ALTA = { d: -0.1, f: 0.05, h: 6.4 };

/** Un pedazo duro que se suelta de ella y cae en su sitio: vuela dando vueltas, pica dos veces (la corona no: se clava) y termina de acostarse temblando. La altura sale siempre de su punta más baja, así nunca se mete en el piso (metros de la fragua, Z para arriba). */
class Pieza {
  m = new T.Matrix4(); p = new T.Vector3(); golpes = 0; private c0 = new T.Vector3(); private L: T.Vector3[]; private t = 0; private T: [number, number, number]; private v: [number, number, number]; private h0: number; private vi: number; private fin: T.Quaternion; private pf = new T.Vector3(); private eje = new T.Vector3(); private q = new T.Quaternion(); private r = new T.Vector3();
  constructor(private M0: T.Matrix4, centro: V3, puntos: V3[], private s: Sitio, /** el piso de donde salió y el de donde va a quedar */ z0: number, private z1: number, a: T.Vector3) {
    this.c0.set(...centro).applyMatrix4(M0); this.p.copy(this.c0); this.L = puntos.map((q) => new T.Vector3(...q).applyMatrix4(M0).sub(this.c0)); const e = M0.elements, de: [T.Vector3, T.Vector3] = [new T.Vector3(-e[4], -e[5], -e[6]).normalize(), new T.Vector3(e[8], e[9], e[10]).normalize()], q0 = vira(de, pose(...s.en)); this.fin = q0; if (s.clava) { const q1 = vira(de, pose(180 - s.en[0], -s.en[1], s.en[2] + 180)); if (Math.abs(q1.w) > Math.abs(q0.w)) this.fin = q1; } /* (la corona es igual de los dos lados: que gire lo menos posible) */
    this.pf.set(a.x, a.y, z1 + this.apoyo(this.fin) - (s.hunde ?? 0)); const g = 9.8, bajo = z0 - z1; this.h0 = Math.max(0.05, this.c0.z - z0 - this.apoyo(this.q)) + bajo; this.vi = Math.sqrt(s.sube ** 2 + 2 * g * (this.h0 + (s.hunde ?? 0))); const v1 = s.clava ? 0 : this.vi * 0.26, v2 = v1 * 0.36; this.v = [s.sube, v1, v2]; this.T = [(s.sube + this.vi) / g, (2 * v1) / g, (2 * v2) / g]; this.eje.set(a.x - this.c0.x, a.y - this.c0.y, 0).cross(ARR).normalize(); if (this.eje.lengthSq() < 0.5) this.eje.copy(DER); this.arma();
  }
  /** Lo que baja desde el medio hasta su punta más baja, con ese giro. */
  private apoyo(q: T.Quaternion) { let b = 0; for (const l of this.L) { this.r.copy(l).applyQuaternion(q); if (-this.r.z > b) b = -this.r.z; } return b; }
  private arma() { this.m.makeRotationFromQuaternion(this.q).setPosition(this.p); this.m.multiply(new T.Matrix4().makeTranslation(-this.c0.x, -this.c0.y, -this.c0.z)).multiply(this.M0); }
  get quieta() { return this.t > this.T[0] + this.T[1] + this.T[2] + 1; }
  /** Un paso; `toca` avisa cada golpe contra el piso (con cuánta fuerza, metros por segundo). */
  paso(dt: number, toca: (k: number) => void) {
    if (this.quieta) return; const [a, b, c] = this.T, t0 = this.t, t = (this.t += dt), S = this.s, tt = a + b + c; [a, a + b, tt].forEach((q, i) => { if (t0 < q && t >= q && (i === 0 || !S.clava)) { this.golpes++; toca(i === 0 ? this.vi : this.v[i]); } });
    const u1 = Math.min(t, a), u2 = cl(t - a, 0, b), u3 = cl(t - a - b, 0, c), s = (u1 + 0.5 * u2 + 0.25 * u3) / (a + 0.5 * b + 0.25 * c), w = (u1 + 0.7 * u2 + 0.4 * u3) / (a + 0.7 * b + 0.4 * c), cae = (h: number, v: number, q: number) => h + v * q - 4.9 * q * q, h = t < a ? cae(this.h0, this.v[0], t) : t < a + b ? cae(0, this.v[1], t - a) : t < tt ? cae(0, this.v[2], t - a - b) : 0;
    this.q.set(0, 0, 0, 1).slerp(this.fin, w); if (S.vueltas && w < 1) this.q.premultiply(new T.Quaternion().setFromAxisAngle(this.eje, TAU * S.vueltas * (1 - w))); this.p.set(mez(this.c0.x, this.pf.x, s), mez(this.c0.y, this.pf.y, s), (S.clava ? h : Math.max(0, h)) + this.z1 + this.apoyo(this.q));
    if (t >= tt) { const u = t - tt, q = new T.Quaternion().setFromAxisAngle(S.clava ? DER : FON, S.meneo * Math.exp(-u * 6) * Math.sin(u * (S.clava ? 38 : 24)) * (1 - sua(0.6, 1, u))), k = this.r.set(this.pf.x, this.pf.y, this.z1).clone(); this.q.copy(this.fin).premultiply(q); this.p.copy(this.pf).sub(k).applyQuaternion(q).add(k); if (!S.clava) this.p.z = this.z1 + this.apoyo(this.q); }
    this.arma();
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
  /** dónde quedó el incensario suelto (en el mundo) y la última altura de la brasa */ inc: V3 | null = null; arriba: V3 | null = null; private Z: { c: V3; L: V3[] }[] = []; private tela: { p: V3; h: number }[] = []; private pz: (Pieza | null)[] = [null, null, null]; private hizo = new Set<string>(); rayos = new Rayos(); private mano: V3 | null = null; private sale: V3 | null = null; private velas: V3[] = []; private apagadas = false; private focos: { x: number; y: number; z: number; d: number }[] | null = null; private zs: [number, number] = [0, 1];
  constructor(public M: Mundo3D, public ab: Abadesa3D) {}
  /** Corre sin verse ni oírse (cuando vuelves y ella ya había caído). */ mudo = false;
  private una(q: string) { return this.hizo.has(q) ? false : (this.hizo.add(q), true); }
  /** Del molde: el medio y las puntas de cada pedazo que se va a soltar (las dos mitades de la máscara y la corona), y puntos de la tela para sus llamas. */
  siembra(md: Molde3) {
    const v = md.v, c = md.cab, A = this.ab.A!, ic = A.c.ix.corona, ii = A.c.ix.incensario, G: V3[][] = [[], [], [], []]; this.zs = [c.zz?.[0] ?? 0, c.zz?.[1] ?? 2];
    for (let i = 0; i < md.n; i++) { const o = i * 32, mt = v.getInt16(o + 6, true), p = [0, 1, 2].map((q) => (v.getInt16(o + q * 2, true) / 32767) * c.e + c.c[q]) as V3; let h = 0, w = -1; for (let q = 0; q < 4; q++) if (v.getUint8(o + 20 + q) > w) { w = v.getUint8(o + 20 + q); h = v.getUint16(o + 12 + q * 2, true); } if (mt === 1) { const u = (v.getUint16(o + 28, true) / 65535) * c.ue[0] + c.ua[0], y = (v.getUint16(o + 30, true) / 65535) * c.ue[1] + c.ua[1]; G[u > 0.0034 + 0.152 * y + 0.004 * Math.sin(y * 90) ? 1 : 0].push(p); } else if (h === ic) G[2].push(p); else if (h === ii) G[3].push(p); else if ((mt === 0 || mt === 2) && i % 23 === 0) this.tela.push({ p, h }); }
    this.Z = G.map((L) => { if (!L.length) return { c: [0, 0, 0] as V3, L: [] }; const m = [0, 1, 2].map((k) => L.reduce((s, q) => s + q[k], 0) / L.length) as V3, E: V3[] = []; for (let i = 0; i < 18; i++) { const z = 1 - (2 * (i + 0.5)) / 18, r = Math.sqrt(1 - z * z), a = i * 2.39996, d = [Math.cos(a) * r, Math.sin(a) * r, z]; let b = -1e9, e = L[0]; for (const q of L) { const s = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (s > b) { b = s; e = q; } } if (!E.includes(e)) E.push(e); } return { c: m, L: E }; });
  }
  reinicia() { this.pz = [null, null, null]; this.hizo.clear(); this.mano = this.sale = this.inc = this.arriba = null; this.velas = []; this.apagadas = false; this.rayos.malla.visible = false; if (this.ab.c) this.ab.c.u.uParte.value = 0; }
  tira() { this.rayos.tira(); }

  /** El hueso `h` tal como está ahora, en una matriz. */
  private hueso(h: number): T.Matrix4 { const H = this.ab.A!.c.H, b = h * 12; return new T.Matrix4().set(H[b], H[b + 1], H[b + 2], H[b + 3], H[b + 4], H[b + 5], H[b + 6], H[b + 7], H[b + 8], H[b + 9], H[b + 10], H[b + 11], 0, 0, 0, 1); }
  private pon(h: number, m: T.Matrix4) { const e = m.elements, H = this.ab.A!.c.H, b = h * 12; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) H[b + r * 4 + q] = e[q * 4 + r]; }
  /** Un punto de la escena de sus restos (celdas a la derecha y al fondo), en el plano de la fragua y con su propio piso: si ahí quedó un cráter, baja. */
  private donde(s: { d: number; f: number }): T.Vector3 { const m = this.ab.m!, k = Math.SQRT1_2, X = m.x + (s.d - s.f) * k, Y = m.y + (-s.d - s.f) * k; return new T.Vector3(X * AM, Y * AM, (this.M.altura(X, Y) - this.ab.piso) * AM); }
  private suelta(k: number, h: number, s: Sitio) { const Z = this.Z[k]; if (!Z?.L.length) return; const a = this.donde(s); this.pz[k] = new Pieza(this.hueso(h), Z.c, Z.L, s, 0, a.z, a); }
  /** El incensario se le escapa de la mano, rueda y queda tumbado, con las cadenas tiradas en el piso. */
  private rueda(t: number) {
    const e = sua(T_PARTE, 1.55, t), A = this.ab.A!, ix = A.c.ix, Z = this.Z[3]; if (e <= 0 || !Z?.L.length) return; const M0 = this.hueso(ix.incensario), c = new T.Vector3(...Z.c).applyMatrix4(M0), el = M0.elements, de: [T.Vector3, T.Vector3] = [new T.Vector3(-el[4], -el[5], -el[6]).normalize(), new T.Vector3(el[8], el[9], el[10]).normalize()], S = RESTOS.incensario, a = this.donde(S), u = DER.clone().multiplyScalar(0.62).addScaledVector(FON, -0.76).addScaledVector(ARR, 0.16).normalize(), q1 = vira(de, [ARR.clone().addScaledVector(DER, 0.3), u]), q = new T.Quaternion().slerp(q1, e);
    let ap = 0; const v = new T.Vector3(); for (const l of Z.L) { v.set(...l).applyMatrix4(M0).sub(c).applyQuaternion(q1); if (-v.z > ap) ap = -v.z; } const f = new T.Vector3(mez(c.x, a.x, e), mez(c.y, a.y, e), mez(c.z, a.z + ap - 0.012, e)), G = new T.Matrix4().makeRotationFromQuaternion(q).setPosition(f).multiply(new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z)); this.inc = this.mundo(f);
    const or = A.m.cab.cad as V3[], M1 = G.clone().multiply(M0); for (let k = 0; k < 3; k++) { const h = ix['cadena' + k], C0 = this.hueso(h), x0 = new T.Vector3(...(A.c.r[h] as V3)).applyMatrix4(C0), x1 = new T.Vector3(...or[k]).applyMatrix4(M0), y1 = new T.Vector3(...or[k]).applyMatrix4(M1), an = (k - 1) * 0.16 - 0.1, d = u.clone().setZ(0).normalize().applyAxisAngle(ARR, an), la = lar3(A.c.r[h] as V3, or[k]) * A.k, y0 = y1.clone().addScaledVector(d, la * 0.97).setZ(a.z + 0.03); y0.set(mez(x0.x, y0.x, e), mez(x0.y, y0.y, e), mez(x0.z, y0.z, e * e));
      const p = x1.clone().sub(x0), n = y1.clone().sub(y0), lp = p.length() || 1e-3, ln = n.length() || 1e-3; p.divideScalar(lp); n.divideScalar(ln); const E = ln / lp - 1, es = new T.Matrix4().set(1 + E * p.x * p.x, E * p.x * p.y, E * p.x * p.z, 0, E * p.y * p.x, 1 + E * p.y * p.y, E * p.y * p.z, 0, E * p.z * p.x, E * p.z * p.y, 1 + E * p.z * p.z, 0, 0, 0, 0, 1); this.pon(h, new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(p, n)).setPosition(y0).multiply(es).multiply(new T.Matrix4().makeTranslation(-x0.x, -x0.y, -x0.z)).multiply(C0)); }
    this.pon(ix.incensario, M1); if (e > 0.62 && !this.mudo && this.una('rueda')) { suena('jefe_cadena', 0.7, 0.95); suena('golpe_metal', 0.35, 0.7); const w = this.inc; this.M.poder.chispas(w[0], this.ab.piso + 0.15, w[2], 14, 3, BRASA, { gr: 9, dur: 0.4 }); }
  }
  /** Lo que se le suelta en este cuadro (va después de sus huesos y antes de llevarlos a la tarjeta). `dr`: segundos de verdad. */
  pedazos(dr: number, j: Juego) {
    const ab = this.ab, A = ab.A!, c = ab.c!, t = ab.tm, M = this.M, P = M.poder, ix = A.c.ix; if (t < 0.02 && this.hizo.size) this.reinicia();
    if (t >= T_PARTE && !this.pz[0] && this.una('parte')) { // la máscara
      const lado = Math.sign(this.hueso(ix.cabeza).determinant()), me = (this.Z[0].c[0] + this.Z[1].c[0]) / 2; for (const k of [0, 1]) this.suelta(k, ix.cabeza, (this.Z[k].c[0] - me) * lado > 0 ? RESTOS.izq : RESTOS.der); /* (cada mitad cae del lado que le toca: así desde la vista todavía se lee una cara) */
      c.u.uParte.value = 1; if (!this.mudo) { const f = this.cara(); P.chispas(f[0], f[1], f[2], 46, 6.5, ORO, { dur: 0.5, gr: 6, sube: 0.5 }); P.sol.revienta(f[0], f[1], f[2], Math.round(9 * KM()), DE.hueso, 3.4, 0.055, { dur: 60 }); P.onda(f[0], f[1], f[2], 7, 5, 0.12); M.luz(f[0], f[1], f[2], 20, [26, 13, 4], 0.14, SO(12)); j.sacudida = Math.max(j.sacudida, 0.55); suena('inmune_quiebra', 0.9, 0.7); suena('jefe_oro_quiebra', 0.7, 0.85); }
    }
    if (t >= T_CORONA && !this.pz[2] && this.una('corona')) { const o = this.ab.S!.llamas.slice(0, 9).map((f) => new T.Vector3(...(f.p as V3))), H = this.hueso(ix.corona).invert(); this.velas = o.map((q) => q.applyMatrix4(H).toArray() as V3); this.suelta(2, ix.corona, RESTOS.corona); }
    this.pz.forEach((q, k) => { if (!q) return; q.paso(Math.min(dr, 0.05), (g) => { if (this.mudo) { if (k === 2) this.apagadas = true; return; } const p = this.mundo(q.p); if (g > 1) { M.motas.echa({ x: p[0], y: p[1], z: p[2], vy: 1, dur: 0.2, r: 5, g: 3.6, b: 1.4, ta: 0.03 }); P.chispas(p[0], Math.max(ab.piso + 0.1, p[1]), p[2], 5 + g * 3, 2.6 + g, k === 2 ? BRASA : ORO, { dur: 0.3, gr: 9 }); } if (k === 2 && q.golpes === 1) { this.apagaVelas(); suena('jefe_cadena', 0.8, 1.25); suena('golpe_metal', 0.8, 0.62); P.onda(p[0], ab.piso + 0.4, p[2], 3.4, 2, 0.14); for (let i = 0; i < 5; i++) P.nubes.echa({ x: p[0] + rnd(-0.8, 0.8), y: ab.piso + 0.2, z: p[2] + rnd(-0.5, 0.5), r: rnd(0.3, 0.5), dur: 0.16, cl: NUBE.polvo, k: 0.8, crece: 1.2, vx: rnd(-1, 1), vz: rnd(-1, 1), toma: 0.3 }); j.sacudida = Math.max(j.sacudida, 0.35); } else if (g > 1.1) suena(k === 2 ? 'jefe_cadena' : 'golpe_hueso', cl(g * 0.16, 0.15, 0.6), k === 2 ? 1.5 : 1.7); }); });
    if (c.u.uParte.value > 0.5) for (const k of [0, 1]) if (this.pz[k]) (c.u.uMitad.value[k] as T.Matrix4).copy(this.pz[k]!.m);
    if (this.pz[2]) this.pon(ix.corona, this.pz[2]!.m); this.rueda(t);
  }
  private mundo(p: T.Vector3): V3 { return this.ab.aqui([p.x, p.y, p.z]); }
  /** La grieta de la máscara (o el hueco que deja). */ private cara(): V3 { const A = this.ab.A!, a = this.Z[0]?.c, b = this.Z[1]?.c; return a && b ? this.ab.aqui(A.c.punto(A.c.ix.cabeza, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2])) : this.ab.hueso('cabeza')!; }
  private apagaVelas() { if (this.apagadas) return; this.apagadas = true; const e = this.pz[2]?.m; if (e) for (const q of this.velas) { const p = this.mundo(new T.Vector3(...q).applyMatrix4(e)); this.M.poder.nubes.echa({ x: p[0], y: p[1] + 0.1, z: p[2], r: 0.17, dur: 0.3, cl: NUBE.humo, k: 0.8, crece: 1.7, vy: 2.6, toma: 0.4 }); } }
  /** Las velas de la corona suelta (abadesa3d.ts no las pinta desde que se le cae). */
  get sueltas(): boolean { return !!this.pz[2] || this.apagadas; }

  // ------------------------------------------------------------------ la muerte
  /** Todo lo que se ve mientras cae. `dt` es el del mundo (en cámara lenta) y `dr` el de verdad. Devuelve dónde va la brasa y su tamaño. */
  muere(dt: number, dr: number, j: Juego, m: Monstruo, brasa: V3 | null, pozo: [number, number]): { p: V3; g: number; est: number } | null {
    const ab = this.ab, M = this.M, P = M.poder, t = ab.tm, y0 = ab.piso; if (t > DUR_MUERTE) { this.rayos.malla.visible = false; return null; } const f = this.cara(), lento = (globalThis as any).__caeJefe ? 1 : 0.4; if (brasa && !this.mano) this.mano = [...brasa] as V3;
    if (this.una('ay')) { const q = j as any; if (q.caidas) q.caidas = q.caidas.filter((c: any) => Math.hypot(c.x - m.x, c.y - m.y) > 1.5); /* (los estallidos de siempre alrededor de un jefe que cae: acá le caían encima a su muerte) */ P.onda(f[0], f[1], f[2], 8, 6, 0.16); P.soplo(m.x, m.y, 9, 0.5); M.luz(f[0], f[1], f[2], 18, [18, 9, 2.6], 0.1, SO(11)); j.sacudida = Math.max(j.sacudida, 0.8); }
    // la grieta se abre en rayos hasta que la máscara no aguanta
    const ra = t < T_SALE ? sua(0.06, 0.3, t) * (1 - sua(T_SALE - 0.5, T_SALE, t)) : 0; if (ra > 0.01) { const k = t < T_PARTE ? 0.75 + 0.6 * (t / T_PARTE) : 1.9 - sua(T_PARTE, T_SALE, t); this.rayos.pon(f, ra * k * 0.62, t < T_PARTE ? 4 + 6 * t : 9.5 - 3 * sua(T_PARTE, T_SALE, t), t * 1.5, 0.15, [1.35, 0.5, 0.1]); } else this.rayos.malla.visible = false;
    if (t < T_SALE + 0.4) { const k = (0.35 + 1.1 * sua(0, T_PARTE, t)) * (1 - sua(T_SALE, T_SALE + 0.4, t)); const l = ab.luz('cara', [f[0] + 0.5, f[1] + 0.2, f[2] + 0.5], calidad.movil ? 11 : 17, [9 * k, 3.6 * k, 0.8 * k], 9, 1); (l as any).sin = ab.c!.sinSombra; }
    // la corona en el aire todavía prende
    if (this.pz[2] && !this.apagadas) for (const [i, q] of this.velas.entries()) { const p = this.mundo(new T.Vector3(...q).applyMatrix4(this.pz[2]!.m)); M.llamas.pon(p[0], p[1] - 0.05, p[2], 0.42, (i * 0.31) % 1, 3, 0.6); }
    // el hábito arde de abajo hacia arriba: las llamas van con el frente que se lo come
    const des = ab.S!.deshace; if (des > 0.01 && des < 0.995) { const A = ab.A!, n = calidad.movil ? 12 : 30, z0 = this.zs[0], kz = 1 / Math.max(0.1, this.zs[1] - z0); for (let i = 0; i < n; i++) { const s0 = Math.floor(t * 5 + i * 0.37) * 131 + i * 977; for (let q = 0; q < 14; q++) { const s = this.tela[(s0 + q * 389) % this.tela.length]; if (!s) break; const d = des * 1.9 - 0.45 - (s.p[2] - z0) * kz * 0.86; if (d < -0.13 || d > 0.05) continue; const p = ab.aqui(A.c.punto(s.h, s.p)), u = (t * 5 + i * 0.37) % 1; M.llamas.pon(p[0], p[1] - 0.12, p[2], (0.45 + 0.65 * Math.abs(Math.sin(i * 7.3))) * Math.min(1, u * 5) * (1.1 - u * 0.5), (i * 0.37) % 1, 0, 1.05); if (R() < dr * 9) P.chispas(p[0], p[1], p[2], 1, 1.6, BRASA, { gr: -1.6, dur: 0.5 }); break; } } const k = Math.sin(Math.PI * cl(des)); ab.luz('arde', [m.x + 0.8, y0 + 1.6 + des * 1.4, m.y + 0.8], 14, [10 * k, 3.7 * k, 0.75 * k], 0, 1.5); }
    if (t > 1.9 && this.una('quema')) { M.estado.quema(m.x, m.y, 1.5, 1); M.estado.quema(m.x + 0.8, m.y + 0.5, 0.9, 0.8); }
    if (t > 2 && t < 3.3 && R() < dr * 7) P.nubes.echa({ x: m.x + rnd(-0.8, 0.8), y: y0 + 0.3, z: m.y + rnd(-0.8, 0.8), r: rnd(0.3, 0.55), dur: rnd(0.24, 0.36), cl: NUBE.humo, k: 0.7, crece: 1.4, vy: 4, toma: 0.4 }); /* (corto: al final los restos tienen que leerse limpios) */
    // la brasa: de la mano a la grieta, de la grieta afuera, y arriba
    if (t < T_SALE) { if (!this.mano || t > 0.5) return null; const u = sua(0.05, 0.5, t); return { p: [mez(this.mano[0], f[0], u), mez(this.mano[1], f[1], u) + Math.sin(u * Math.PI) * 0.8, mez(this.mano[2], f[2], u)], g: 1 - 0.45 * u, est: 0 }; }
    if (!this.sale) { this.sale = [...f] as V3; P.chispas(f[0], f[1], f[2], 24, 3.6, BRASA, { dur: 0.6 }); suena('jefe_quema', 0.9, 0.8); } if (t > T_SUBE + 1.5) { this.rayos.malla.visible = false; return null; }
    const s = this.sale, u = sua(T_SALE, T_SUBE - 0.25, t), w = seQueda(M) ? 0 : cl((t - T_SUBE) / 1.3), late = 1 + 0.2 * Math.max(0, Math.sin(t * 7.2)) + 0.1 * Math.max(0, Math.sin(t * 7.2 + 1)), al = this.mundo(this.donde(ALTA)), p: V3 = [mez(mez(s[0], al[0], u), pozo[0], w * w) + Math.sin(t * 2.4) * 0.22 * u * (1 - w), mez(s[1], y0 + ALTA.h, u) + 34 * w ** 2.3 + Math.sin(t * 3.1) * 0.12 * u, mez(mez(s[2], al[2], u), pozo[1], w * w) + Math.cos(t * 2.1) * 0.2 * u * (1 - w)], g = (0.5 + 0.85 * u) * late * (1 + 0.25 * sua(T_SUBE - 0.4, T_SUBE, t) * (1 - (seQueda(M) ? 1 : 0) * sua(T_SUBE + 0.1, T_SUBE + 0.7, t))); this.arriba = p;
    // la ceniza de ella acude a la brasa dando vueltas, y se va detrás
    if (t < T_SUBE + 0.2) for (let i = 0, n = Math.floor(dr * 90 * KM() + R()); i < n; i++) { const a = R() * TAU, d = rnd(1.2, 3), q = rnd(0.16, 0.3) * (lento === 1 ? 1 : 2.4), x = m.x + Math.cos(a) * d, z = m.y + Math.sin(a) * d, y = y0 + rnd(0.1, 1.6); M.motas.echa({ x, y, z, vx: (p[0] - x) / q - Math.sin(a) * 4, vy: (p[1] - y) / q, vz: (p[2] - z) / q + Math.cos(a) * 4, dur: q, r: 5, g: 1.9, b: 0.4, ta: rnd(0.018, 0.034), gr: 0, roce: 0 }); }
    if (t > T_SUBE - 0.5 && t < T_SUBE + 0.7) { const k = sua(T_SUBE - 0.5, T_SUBE, t) * (1 - sua(T_SUBE + 0.2, T_SUBE + 0.7, t)); this.rayos.pon(p, k * 0.95, 7 + 6 * k, t * 1.3, 0.17, [1.35, 0.5, 0.1]); } else if (t >= T_SUBE + 0.7) this.rayos.malla.visible = false;
    if (t > T_SUBE && this.una('sube')) { const h = (globalThis as any).__pozo3d; if (h) h.viva = 0.34; /* (con ella se apaga el foso: guion_pozo.ts lo sigue) */ P.onda(p[0], p[1], p[2], 12, 8, 0.2); P.soplo(m.x, m.y, 12, 0.7); M.luz(p[0], p[1], p[2], 26, [26, 10, 2.4], 0.16, SO(14)); P.chispas(p[0], p[1], p[2], 60, 8, BRASA, { dur: 0.5, gr: 7 }); j.sacudida = Math.max(j.sacudida, 0.9); suena('jefe_nova', 0.8, 0.8); suena('jefe_salto', 0.7, 0.7); }
    if (t > T_SUBE + 0.9 && seQueda(M) && this.una('late')) { P.onda(p[0], p[1], p[2], 7, 5, 0.16); M.luz(p[0], p[1], p[2], 20, [12, 4.6, 1.1], 0.1, SO(11)); P.chispas(p[0], p[1], p[2], 16, 3.4, BRASA, { dur: 0.3, gr: 6 }); suena('jefe_salto', 0.45, 0.5); }
    if (w > 0) for (let i = 0; i < (calidad.movil ? 1 : 3); i++) { P.nubes.echa({ x: p[0] + rnd(-0.15, 0.15), y: p[1] - rnd(0.2, 1.8), z: p[2] + rnd(-0.15, 0.15), r: rnd(0.35, 0.6), dur: 0.12 + 0.1 * R(), cl: NUBE.fuego, k: 1, crece: 0.3, vy: -2, est: 0.8 }); P.chispas(p[0], p[1] - 0.6, p[2], 2, 1.6, BRASA, { gr: 5, dur: 0.4 }); }
    void dt; return { p, g, est: w > 0 ? 2.2 * sua(0, 0.3, w) : 0 };
  }

  /** Se acabó: lo que quedaba suyo en el aire se apaga, así lo que sigue empieza limpio. */
  calla(m: Monstruo) { const cerca = (q: { x: number; z: number }) => Math.hypot(q.x - m.x, q.z - m.y) < 11, P = this.M.poder; for (const q of this.M.motas.L) if (q.cl === 0 && cerca(q)) q.dur = Math.min(q.dur, q.vida + 0.12); for (const q of P.nubes.L) if (!q.fija && cerca(q)) q.dur = Math.min(q.dur, q.t + 0.12); }

  // ------------------------------------------------------------------ el despertar
  /** `d`: segundos de verdad desde que te oyó. */
  despierta(d: number, dr: number, j: Juego, m: Monstruo) {
    const ab = this.ab, focos = (this.focos ??= (this.M.pz.focos as any[]).filter((q) => !q.queda && Math.hypot(q.x - m.x, q.z - m.y) < 24).map((q) => ({ x: q.x, y: q.y, z: q.z, d: Math.hypot(q.x - m.x, q.z - m.y) }))), M = this.M, P = M.poder, f = this.cara(), y = ab.piso; if (d < DESP.frente && R() < dr * 30 * KM()) { const a = R() * TAU, q = rnd(0.6, 2.6); M.motas.echa({ x: m.x + Math.cos(a) * q, y: y + 0.05, z: m.y + Math.sin(a) * q, vx: -Math.sin(a) * 1.4, vy: rnd(1, 2.6), vz: Math.cos(a) * 1.4, dur: rnd(0.7, 1.3), r: 5, g: 1.8, b: 0.4, ta: 0.026, gr: -0.6, roce: 0.4 }); }
    if (d > DESP.gira && this.una('oye')) { P.onda(m.x, y + 0.5, m.y, 5, 2.4, 0.5); suena('jefe_canto', 0.35, 0.8); }
    const t = d - DESP.grita; if (t < 0) return; if (t < 0.36) { if (R() < dr * 60 * KM()) { const a = R() * TAU, q = rnd(2, 6), x = m.x + Math.cos(a) * q, z = m.y + Math.sin(a) * q; M.motas.echa({ x, y: y + 0.1, z, vx: (f[0] - x) / 0.4, vy: (f[1] - y) / 0.4, vz: (f[2] - z) / 0.4, dur: 0.4, r: 5, g: 2, b: 0.5, ta: 0.026, gr: 0, roce: 0 }); } return; }
    if (this.una('grito')) { P.onda(f[0], f[1], f[2], 15, 8, 0.6); P.onda(m.x, y + 0.5, m.y, 17, 9, 0.7); P.soplo(m.x, m.y, 13, 1); M.luz(f[0], f[1], f[2], 22, [17, 7, 1.8], 0.9, SO(12)); j.sacudida = Math.max(j.sacudida, 1); suena('jefe_fase', 0.9); suena('rugido_jefe', 0.6, 1.25); for (let i = 0, n = Math.round(14 * KM() + 4); i < n; i++) { const a = (i / n) * TAU; P.nubes.echa({ x: m.x + Math.cos(a) * 1.4, y: y + 0.25, z: m.y + Math.sin(a) * 1.4, r: 0.7, dur: 1.1, cl: NUBE.polvo, k: 1, crece: 0.9, vx: Math.cos(a) * 9, vy: 0.4, vz: Math.sin(a) * 9, lento: 2.6, toma: 0.34 }); } for (let i = 0; i < 26 * KM(); i++) { const a = R() * TAU, q = rnd(3, 14); M.motas.echa({ x: m.x + Math.cos(a) * q, y: y + rnd(9, 15), z: m.y + Math.sin(a) * q, vy: -3, dur: 1.8, r: 0.24, g: 0.2, b: 0.17, ta: rnd(0.03, 0.05), gr: 9, roce: 0.3, cl: 1, rebota: 0.2 }); } }
    if (t < 1.1) { this.rayos.pon(f, sua(0.36, 0.5, t) * (1 - sua(0.7, 1.1, t)) * 0.6, 6.5, d * 1.4, 0.14, [1.35, 0.5, 0.1]); if (R() < dr * 8) { const c = this.cara(); P.onda(c[0], c[1], c[2], 5, 3, 0.3); } } else this.rayos.malla.visible = false;
    for (const q of focos) if ((t - 0.36) * 24 > q.d && this.una('f' + q.x + '_' + q.z)) { P.nubes.echa({ x: q.x, y: q.y + 0.7, z: q.z, r: 0.8, dur: 0.6, cl: NUBE.fuego, k: 1.2, crece: 0.6, vy: 3.4 }); P.chispas(q.x, q.y + 0.5, q.z, 16, 4.6, BRASA, { sube: 1.3 }); }
  }
}

// ------------------------------------------------------------------ la brasa sola, para las películas
interface Sola { nb: Nube | null; ast: Resto | null; ray: Rayos; luz: any; ult: V3 | null; pide: boolean; t: number; debe: number }
const solas = new WeakMap<Mundo3D, Sola>();
function apaga(b: Sola) { if (b.nb) { b.nb.fija = false; b.nb.t = 0; b.nb.dur = 0.2; b.nb = null; } if (b.ast) { b.ast.t = b.ast.dur; b.ast = null; } if (b.luz) { b.luz.vive = 2e9; b.luz = null; } b.ray.malla.visible = false; b.ult = null; b.debe = 0; }
/** La brasa en un punto del mundo, una llamada por cuadro: el cuadro que nadie la pide se apaga sola. `r`: tamaño (1, como sale de ella; 1,35, como queda arriba). `k`: 0 a 1, cuánto arde. Late sola, y la estela sale de lo que se movió desde el cuadro anterior. */
export function pintaBrasa(M: Mundo3D, x: number, y: number, z: number, r: number, k: number, dt: number, op: { rayos?: number; estela?: number } = {}) {
  let b = solas.get(M); if (!b) { const B: Sola = (b = { nb: null, ast: null, ray: new Rayos(), luz: null, ult: null, pide: false, t: 0, debe: 0 }); solas.set(M, B); M.llamas.malla.parent?.add(B.ray.malla); M.extra.push({ paso() { if (B.pide) B.pide = false; else apaga(B); }, entra(p: { humo: T.Scene }) { p.humo.add(B.ray.malla); }, tira() { B.ray.tira(); solas.delete(M); } } as any); }
  b.pide = true; b.t += dt; if (k < 0.02) { apaga(b); return; } const P = M.poder, u = b.ult ?? [x, y, z], l = Math.hypot(x - u[0], y - u[1], z - u[2]), v = l / Math.max(dt, 1e-3), q = l > 1e-4 ? [(x - u[0]) / l, (y - u[1]) / l, (z - u[2]) / l] : [0, 1, 0], late = 1 + 0.16 * Math.max(0, Math.sin(b.t * 6.2)) + 0.08 * Math.max(0, Math.sin(b.t * 6.2 + 1)), g = r * late, es = op.estela ?? 1;
  if (!b.nb || !P.nubes.L.includes(b.nb)) b.nb = P.nubes.echa({ x, y, z, r: 0.6, cl: NUBE.bola, k: 0.4, fija: true }); /* (un carbón rajado al rojo con un velo de llama: la bola llena era una mancha amarilla de cerca) */ Object.assign(b.nb, { x, y, z, r: 0.64 * g * (0.55 + 0.45 * k), k: 0.12 + 0.3 * k, vx: q[0], vy: q[1], vz: q[2], est: Math.min(2.2, v * 0.1) * es }); if (!b.ast) b.ast = P.sol.resto({ x, y, z, cl: DE.astro, forma: 1, ex: 0.36, ey: 0.36, ez: 0.36, dur: 9999, quieto: true }); Object.assign(b.ast, { t: 0, x, y, z, ex: 0.37 * g, ey: 0.34 * g, ez: 0.36 * g }); b.ast.q.setFromEuler(new T.Euler(b.t * 0.9, b.t * 1.3, 0));
  if (!b.luz || !M.luces.includes(b.luz)) b.luz = M.luz(x, y, z, 1, [0, 0, 0], 1e9, SO(9)); Object.assign(b.luz, { x, y, z, r: 15 + 4 * r, c0: [9 * k * late, 3.3 * k * late, 0.7 * k * late], vive: 0, baile: 1 });
  if (es > 0 && v > 1.2) { b.debe += (l / (0.42 * r)) * es; const n = Math.min(10, Math.floor(b.debe)); b.debe -= Math.floor(b.debe); for (let i = 0; i < n; i++) { const w = (i + R()) / n; P.nubes.echa({ x: mez(u[0], x, w) + rnd(-0.1, 0.1) * r, y: mez(u[1], y, w) + rnd(-0.1, 0.1) * r, z: mez(u[2], z, w) + rnd(-0.1, 0.1) * r, r: rnd(0.3, 0.5) * r, dur: rnd(0.2, 0.42), cl: NUBE.fuego, k, crece: 0.25, vy: 0.4, est: 0.7 }); } P.chispas(x, y, z, 2 * KM(), 1.8, BRASA, { gr: 5, dur: 0.6 }); }
  if (R() < dt * 22 * k * KM()) M.motas.echa({ x, y, z, vx: rnd(-0.6, 0.6), vy: rnd(0.8, 2), vz: rnd(-0.6, 0.6), dur: 0.9, r: 6, g: 2.4, b: 0.6, ta: 0.026, gr: -0.6 }); const ra = (op.rayos ?? 0) * k; if (ra > 0.01) b.ray.pon([x, y, z], ra * 0.95, (3.4 + 4 * ra) * r, b.t * 1.3, 0.12, [1.35, 0.5, 0.1]); /* (cortos: con la cámara cerca los largos eran barras) */ else b.ray.malla.visible = false; b.ult = [x, y, z];
}
