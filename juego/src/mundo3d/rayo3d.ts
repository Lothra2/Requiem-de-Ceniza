// Los rayos en 3D: cada uno es una rama quebrada en el espacio (se parte por la mitad una y otra vez) con sus bifurcaciones, se vuelve a quebrar muchas veces por segundo y pasa por detrás de lo que tiene delante.
import * as T from 'three';
import { calidad } from './luz';
import { PPC } from './medidas';

type V3 = [number, number, number];
export interface Rayo { a: V3 | (() => V3); b: V3 | (() => V3); t: number; dur: number; /** color del cuerpo (lineal, encandila) */ c: V3; /** puntos de ancho del cuerpo */ ancho: number; /** cuánto se quiebra (parte del largo) */ q: number; ramas: number; /** veces por segundo que se vuelve a quebrar */ hz: number; ult: number; seg: number[]; /** pegado al piso: la altura en cada punto */ piso?: (x: number, z: number) => number; k: number }

const VERT = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 pa, pb, tono; out vec4 vC; out vec2 vU;
void main() { vec3 F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); vec3 d = pb.xyz - pa.xyz; vec3 l = normalize(cross(F, d) + vec3(1e-5)); float e = position.y < .5 ? pa.w : pb.w; vec3 w = mix(pa.xyz, pb.xyz, position.y) + l * position.x * e + normalize(d) * (position.y - .5) * e * .9 + F * .12; vC = tono; vU = vec2(position.x, position.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const FRAG = /* glsl */ `precision highp float; in vec4 vC; in vec2 vU; layout(location = 0) out vec4 o; void main() { o = vec4(vC.rgb, vC.a); }`;
const QUAD = new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3), IX = new T.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1);

export class Rayos {
  L: Rayo[] = []; /** láminas de este cuadro, una por una (la estela de las armas, armas3d_viva.ts): de dónde y a dónde con su medio ancho, y su tono; se vacía sola */ sueltas: number[] = []; malla: T.Mesh; private g = new T.InstancedBufferGeometry(); private A: T.InstancedBufferAttribute[]; tope: number; n = 0;
  constructor() {
    this.tope = calidad.movil ? 700 : 2200; this.g.setAttribute('position', QUAD); this.g.setIndex(IX); this.A = ['pa', 'pb', 'tono'].map((n) => { const a = new T.InstancedBufferAttribute(new Float32Array(this.tope * 4), 4); a.setUsage(T.DynamicDrawUsage); this.g.setAttribute(n, a); return a; }); this.g.instanceCount = 0;
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }); this.malla = new T.Mesh(this.g, m); this.malla.frustumCulled = false; this.malla.renderOrder = 7;
  }
  echa(r: Partial<Rayo> & { a: Rayo['a']; b: Rayo['b'] }): Rayo { const q: Rayo = { t: 0, dur: 0.3, c: [2.4, 3.4, 9], ancho: 1.6, q: 0.16, ramas: 3, hz: 22, ult: -9, seg: [], k: 1, ...r }; if (this.L.length > 60) this.L.shift(); this.L.push(q); return q; }
  /** Rompe la línea: `seg` queda con tramos (x0 y0 z0 x1 y1 z1 grueso) */
  private quiebra(r: Rayo) {
    const a = typeof r.a === 'function' ? r.a() : r.a, b = typeof r.b === 'function' ? r.b() : r.b, S = r.seg; S.length = 0; const parte = (p: V3, q: V3, am: number, nv: number, g: number, ramas: number) => {
      let P: V3[] = [p, q]; for (let i = 0; i < nv; i++) { const N: V3[] = [P[0]]; for (let k = 1; k < P.length; k++) { const u = P[k - 1], v = P[k]; N.push([(u[0] + v[0]) / 2 + (Math.random() - 0.5) * am, (u[1] + v[1]) / 2 + (Math.random() - 0.5) * am * (r.piso ? 0.2 : 0.8), (u[2] + v[2]) / 2 + (Math.random() - 0.5) * am], v); } P = N; am *= 0.54; }
      if (r.piso) for (const u of P) u[1] = r.piso(u[0], u[2]) + 0.07; for (let k = 1; k < P.length; k++) S.push(...P[k - 1], ...P[k], g * (1 - (k / P.length) * (ramas ? 0.25 : 0.75)));
      for (let k = 0; k < ramas; k++) { const i = 1 + Math.floor(Math.random() * (P.length - 2)), o = P[i], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) * (0.14 + Math.random() * 0.26), d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e = Math.hypot(...d) || 1; const w: V3 = [o[0] + (d[0] / e) * l * 0.75 + (Math.random() - 0.5) * l * 1.5, o[1] + (d[1] / e) * l * 0.75 + (Math.random() - 0.5) * l * (r.piso ? 0 : 1), o[2] + (d[2] / e) * l * 0.75 + (Math.random() - 0.5) * l * 1.5]; parte(o, w, l * 0.4, 3, g * 0.55, 0); }
    }; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); parte([...a] as V3, [...b] as V3, l * r.q, l > 12 ? 6 : l > 4 ? 5 : 4, 1, r.ramas);
  }
  mueve(dt: number) {
    const L = this.L, [A, B, C] = this.A.map((a) => a.array as Float32Array); let k = 0, n = 0; const uno = 0.5 / PPC;
    for (const r of L) { r.t += dt; if (r.t >= r.dur) continue; L[k++] = r; if (r.t - r.ult > 1 / r.hz) { r.ult = r.t; this.quiebra(r); } const f = 1 - r.t / r.dur, vivo = (Math.random() < 0.12 ? 0.35 : 1) * r.k * Math.min(1, f * 2.2), S = r.seg;
      for (let i = 0; i < S.length && n < this.tope - 1; i += 7) { const g = S[i + 6] * (0.55 + f * 0.6); for (const cuerpo of [1, 0]) { if (cuerpo && S[i + 6] < 0.3) continue; const o = n++ * 4, w = uno * (cuerpo ? Math.max(1.5, r.ancho * 1.9 * g) : Math.max(1, r.ancho * 0.72 * g)); A[o] = S[i]; A[o + 1] = S[i + 1]; A[o + 2] = S[i + 2]; A[o + 3] = w; B[o] = S[i + 3]; B[o + 1] = S[i + 4]; B[o + 2] = S[i + 5]; B[o + 3] = w; const q = cuerpo ? vivo * 0.8 : vivo; C[o] = (cuerpo ? r.c[0] * 0.3 : 1.25 + r.c[0] * 0.22) * q; C[o + 1] = (cuerpo ? r.c[1] * 0.3 : 1.45 + r.c[1] * 0.24) * q; C[o + 2] = (cuerpo ? r.c[2] * 0.34 : 1.9 + r.c[2] * 0.2) * q; C[o + 3] = cuerpo ? 0.35 * vivo : 0.9 * vivo; } } }
    { const S = this.sueltas; for (let i = 0; i < S.length && n < this.tope - 1; i += 12) { const o = n++ * 4; for (let e = 0; e < 4; e++) { A[o + e] = S[i + e]; B[o + e] = S[i + 4 + e]; C[o + e] = S[i + 8 + e]; } } S.length = 0; }
    L.length = k; this.n = n; this.g.instanceCount = n; this.malla.visible = n > 0; for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  tira() { this.g.dispose(); (this.malla.material as T.Material).dispose(); }
}
