// La catedral de Santa Oria ardiendo al fondo del páramo: la misma de la portada, en 3D, sobre su colina, al otro lado del valle. Solo existe en la vista de cine (desde arriba no hay horizonte).
import * as T from 'three';
import { comunes, RUIDO_GLSL, TIPO } from './materia';
import { inflar } from './piezas';
import { NUBE, type Nube, type Nubes } from './volumen';
import { calidad } from './luz';

const VERT = /* glsl */ `precision highp float; precision highp int; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec3 normal; in vec3 cual; in vec4 sitio; out vec3 vL, vN; out vec2 vU; flat out vec4 vC; flat out vec2 vD; void main() { vL = position; vN = normalize(mat3(modelMatrix) * normal); vC = vec4(cual, 0.); vU = sitio.xy * 2.; vD = sitio.zw; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); }`;
const FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vL, vN; in vec2 vU; flat in vec4 vC; flat in vec2 vD; uniform float uT, uArde, uGolpe; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { int m = int(vC.x * 255. + .5); vec3 n = normalize(vN), c; float br = 0., asp = .9; float late = .82 + .18 * rn(vec2(uT * 3.1, 7.)) + .1 * rn(vec2(uT * 9., 3.));
  if (m == 3) { c = vec3(.01, .008, .009); }
  else if (m == 4 || m == 8) { vec2 u = vU * vD * vec2(12.7, 25.4); float id = floor(vC.y * 255. + .5); vec2 q = m == 8 ? vec2(floor(length(vU) * 4.), floor(atan(vU.y, vU.x) * 3.8)) : floor(u / vec2(1., 1.5)); float h = h12(q + id * 7.3), abre = m == 8 ? step(.09, fract(length(vU) * 4.)) : step(.12, fract(u.x)) * step(.1, fract(u.y / 1.5)); vec3 k = h < .3 ? vec3(1., .2, .04) : h < .55 ? vec3(1., .42, .07) : h < .72 ? vec3(1., .66, .2) : h < .86 ? vec3(.7, .05, .06) : vec3(.35, .1, .4); float f = vC.z * (.55 + .75 * rn(vec2(uT * 2.3 + id, q.y * .6)) ) * uArde; c = k; br = abre * f * .62; if (abre < .5) c = vec3(.02); }
  else if (m == 5) { c = vec3(1., .42, .08); br = vC.z * uArde * .8 * late; }
  else { float al = m == 1 ? .5 : 1.; vec2 t = vec2(abs(n.x) > abs(n.z) ? vL.z : vL.x, vL.y) / vec2(1.7, 1.1); float fila = floor(t.y), h = h12(vec2(floor(t.x + mod(fila, 2.) * .5), fila)); float mu = fb(vec2(vL.x + vL.z, vL.y * .4) * .22); c = m == 2 ? mix(vec3(.05, .052, .04), vec3(.13, .125, .085), fb(vL.xz * .12)) : vec3(.21, .2, .215) * al * (.62 + .3 * h + .5 * mu) * (m == 6 ? 1.35 : 1.);
    /* el incendio la pinta desde la puerta y desde la nave rota */
    vec3 a = vec3(0., 5., 5.) - vL, b = vec3(-10.6, 62., -4.6) - vL, e = vec3(0., 48., -46.) - vL; float ka = max(dot(n, normalize(a)), 0.) * 340. / (dot(a, a) + 70.), kb = max(dot(n, normalize(b)) * .7 + .3, 0.) * 300. / (dot(b, b) + 90.), ke = max(dot(n, normalize(e)) * .7 + .3, 0.) * (420. + 1600. * uGolpe) / (dot(e, e) + 130.); float pie = exp(-max(vL.y, 0.) / 20.) * .22; float l = (ka + kb + ke + pie) * uArde * late * (m == 2 ? .5 : 1.); br = min(.95, l * .17); c = mix(c, c * vec3(1.9, .74, .26), clamp(l * 1.5, 0., 1.)); }
  g0 = vec4(c, asp); g1 = vec4(n * .5 + .5, 1.); g2 = vec4(0., 0., br, ${TIPO.pieza}. / 255.); }`;

export class Catedral3D {
  o = new T.Group(); aguja!: T.Mesh; private u = { uT: comunes.uT, uArde: { value: 1 }, uGolpe: { value: 0 } }; private m: T.RawShaderMaterial; private nubes: Nube[] = []; private K: number; cae = -1;
  private constructor(b: ArrayBuffer, x: number, y: number, z: number, k: number, giro: number) {
    const d = new DataView(b), n = d.getUint32(0, true), ns = d.getUint32(4, true), po = new Float32Array(n * 3), no = new Int8Array(n * 4), cu = new Uint8Array(n * 4), si = new Int8Array(n * 4); for (let i = 0; i < n; i++) { const o = 8 + i * 16; po[i * 3] = d.getInt16(o, true) / 128; po[i * 3 + 1] = d.getInt16(o + 2, true) / 128; po[i * 3 + 2] = -d.getInt16(o + 4, true) / 128; no[i * 4] = d.getInt8(o + 6); no[i * 4 + 1] = d.getInt8(o + 7); no[i * 4 + 2] = -d.getInt8(o + 8); cu[i * 4] = d.getUint8(o + 9); cu[i * 4 + 1] = d.getUint8(o + 10); cu[i * 4 + 2] = d.getUint8(o + 11); si[i * 4] = d.getInt8(o + 12); si[i * 4 + 1] = d.getInt8(o + 13); si[i * 4 + 2] = Math.min(127, d.getUint8(o + 14)); si[i * 4 + 3] = Math.min(127, d.getUint8(o + 15) / 2); }
    this.m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, side: T.DoubleSide }); const trozo = (a: number, c: number) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(po.slice(a * 3, c * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(no.slice(a * 4, c * 4), 4, true)); g.setAttribute('cual', new T.BufferAttribute(cu.slice(a * 4, c * 4), 4, true)); g.setAttribute('sitio', new T.BufferAttribute(si.slice(a * 4, c * 4), 4, true)); const q = new T.Mesh(g, this.m); q.frustumCulled = false; return q; };
    this.aguja = trozo(ns, n); this.o.add(trozo(0, ns), this.aguja); this.o.position.set(x, y, z); this.o.scale.setScalar(k); this.o.rotation.y = giro; this.o.updateMatrixWorld(true); this.K = k;
  }
  static async trae(url: string, x: number, y: number, z: number, k = 1.25, giro = 0.142) { return new Catedral3D(await inflar(await (await fetch(url)).arrayBuffer()), x, y, z, k, giro); }
  /** De su medida (metros de la portada) al mundo. */
  punto(x: number, y: number, z: number) { return new T.Vector3(x, y, -z).applyMatrix4(this.o.matrixWorld); }
  /** El fuego que la come: por la torre rota, por el techo de la nave y por la puerta, con su humo. */
  prende(N: Nubes) { const K = this.K, pon = (x: number, y: number, z: number, r: number, cl: number, k: number, est = 0.55) => { const p = this.punto(x, y, z), n = N.echa({ x: p.x, y: p.y, z: p.z, r: r * K, cl, k, est, vy: 1, dur: 1e9, fija: true }); this.nubes.push(n); return n; }; pon(-10.6, 66, 4.6, 7.5, NUBE.bola, 1.1, 0.9); pon(-9, 73, 5, 5, NUBE.bola, 1, 1); pon(0, 39, 24, 6.5, NUBE.bola, 1); pon(-2, 40, 34, 7.5, NUBE.bola, 1, 0.7); pon(1, 39, 57, 6, NUBE.bola, 0.9); pon(-6, 34, 15, 4.5, NUBE.bola, 0.9); pon(0, 6, -3, 4, NUBE.bola, 0.8); }
  private humoSig = 0;
  paso(dt: number, N: Nubes) {
    this.u.uGolpe.value *= Math.exp(-dt * 1.3); this.humoSig -= dt; if (this.humoSig <= 0) { this.humoSig = calidad.movil ? 0.55 : 0.34; for (const [x, y, z, r] of (calidad.movil ? [[-9, 72, 5, 8]] : [[-9.6, 74, 5, 6.5], [1, 42, 38, 8.5]]) as [number, number, number, number][]) { const p = this.punto(x + (Math.random() - 0.5) * 4, y, z + (Math.random() - 0.5) * 6); N.echa({ x: p.x, y: p.y, z: p.z, r: r * this.K, dur: 8.5 + Math.random() * 2, cl: NUBE.incendio, k: 0.62, crece: 2.3, vx: 3, vy: 15 + Math.random() * 5, vz: 1, lento: 0.22 }); } }
    if (this.cae >= 0) { this.cae += dt; const t = this.cae, a = t < 0.5 ? 0 : Math.min(1.75, 0.16 * (t - 0.5) ** 2.5); this.aguja.position.set(0, 41.5, -46); this.aguja.rotation.set(0, 0, 0); this.aguja.rotation.x = a * 0.55; this.aguja.rotation.z = -a; const q = this.aguja.matrix.compose(this.aguja.position, this.aguja.quaternion, U1); q.multiply(M0); this.aguja.matrixAutoUpdate = false; this.aguja.updateMatrixWorld(true); if (a >= 1.75) this.aguja.visible = false; }
  }
  /** El rayo que la parte. */
  golpe() { this.u.uGolpe.value = 1; this.cae = 0; }
  tira(N: Nubes) { for (const n of this.nubes) { const i = N.L.indexOf(n); if (i >= 0) N.L.splice(i, 1); } for (const q of this.o.children) (q as T.Mesh).geometry.dispose(); this.m.dispose(); }
}
const U1 = new T.Vector3(1, 1, 1), M0 = new T.Matrix4().makeTranslation(0, -41.5, 46);
