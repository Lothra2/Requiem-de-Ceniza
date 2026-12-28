// La sangre del menú: una lámina de líquido simulada en la tarjeta. Las ondas son la ecuación de onda de verdad (con el espeso que las apaga y las paredes de la pila que las devuelven), lo que se arrastra con el dedo mueve también
// la nata (coágulos y vetas, por mapa de flujo: el corrimiento de cada punto se guarda y el dibujo se lee corrido, así nunca se lava), y lo que se ve en ella es otra escena (menu3d.ts): lo que arriba no está.
import * as T from 'three';

/** La pila es un ojo: dos arcos que se cruzan. Medio largo, medio ancho, radio de los arcos y a qué distancia están sus centros. */
export const OJO = (() => { const a = 10.4, b = 5, r = (a * a + b * b) / (2 * b); return { a, b, r, d: r - b }; })();
export const OJO_GLSL = /* glsl */ `
const float OA = ${OJO.a.toFixed(3)}, OB = ${OJO.b.toFixed(3)}, OR = ${OJO.r.toFixed(4)}, OD = ${OJO.d.toFixed(4)};
/* distancia al borde del ojo: negativa adentro */
float sdOjo(vec2 p) { p = abs(p); return ((p.x - OA) * OD > p.y * OA) ? length(p - vec2(OA, 0.)) : length(p - vec2(0., -OD)) - OR; }
vec2 gdOjo(vec2 p) { vec2 q = abs(p), g = ((q.x - OA) * OD > q.y * OA) ? q - vec2(OA, 0.) : q - vec2(0., -OD); return normalize(g + 1e-5) * vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.); }
`;
export const sdOjo = (x: number, z: number) => { x = Math.abs(x); z = Math.abs(z); return (x - OJO.a) * OJO.d > z * OJO.a ? Math.hypot(x - OJO.a, z) : Math.hypot(x, z + OJO.d) - OJO.r; };

const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const V_PLENO = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export const CAB = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv;`;
/** Un pase a pantalla (o a lámina) entera. */
export const pleno = (frag: string, uniforms: any, extra: Partial<T.ShaderMaterialParameters> = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_PLENO, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, ...extra });
export class Pases {
  private m = new T.Mesh<T.BufferGeometry, T.Material>(TRI, new T.MeshBasicMaterial()); private s = new T.Scene(); private c = new T.Camera();
  constructor() { this.m.frustumCulled = false; this.s.add(this.m); this.s.matrixWorldAutoUpdate = false; }
  lleno(r: T.WebGLRenderer, m: T.Material, t: T.WebGLRenderTarget | null) { this.m.material = m; r.setRenderTarget(t); r.render(this.s, this.c); }
  arma(m: T.Material) { this.m.material = m; return this.s; } get cam() { return this.c; }
}

const NG = 8;
/** Un paso de la lámina. r: cuánto sube, g: a qué velocidad, ba: hacia dónde corre la superficie. */
const F_ONDA = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uS; uniform vec2 uP, uCaja; uniform vec4 uG[${NG}]; uniform int uNG; uniform vec4 uA, uAF; uniform float uC2, uDt, uAm, uPared;
${OJO_GLSL}
float dseg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, v = b - a; return length(q - v * clamp(dot(q, v) / max(dot(v, v), 1e-6), 0., 1.)); }
void main() { vec2 p = (vUv * 2. - 1.) * uCaja; float s = uPared > .5 ? sdOjo(p) : -9.; if (s > .12) { o = vec4(0.); return; } vec4 c = texture(uS, vUv); vec2 dp = uP * 2. * uCaja; float L = 0., Lv = 0.; vec2 Lf = vec2(0.);
  for (int i = 0; i < 4; i++) { vec2 e = i == 0 ? vec2(1., 0.) : i == 1 ? vec2(-1., 0.) : i == 2 ? vec2(0., 1.) : vec2(0., -1.); vec2 u = vUv + e * uP; vec4 q = texture(uS, u); if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. || (uPared > .5 && sdOjo(p + e * dp) > .1)) q = vec4(c.rg, 0., 0.); L += q.r - c.r; Lv += q.g - c.g; Lf += q.ba - c.ba; }
  float v = (c.g + L * uC2) + Lv * .055; v *= uAm; float h = (c.r + v) * .9992; vec2 f = (texture(uS, vUv - c.ba * uDt / (2. * uCaja)).ba + Lf * .06) * exp(-uDt * .55);
  for (int i = 0; i < ${NG}; i++) { if (i >= uNG) break; vec2 q = p - uG[i].xy; float r = uG[i].z, k = dot(q, q) / (r * r); v += uG[i].w * (1. - k * .9) * exp(-k * 1.6); }
  if (uAF.y > 0.) { float d = dseg(p, uA.xy, uA.zw), k = exp(-d * d / (uAF.x * uAF.x)); vec2 di = uA.zw - uA.xy; float l = length(di); v -= uAF.y * k * .5; vec2 n = l > 1e-4 ? di / l : vec2(0.); /* (la estela: se levanta adelante y se hunde atrás) */ v += uAF.y * k * dot(p - uA.zw, n) / uAF.x * .55; f += n * uAF.z * k; }
  o = vec4(clamp(h, -2.5, 2.5), clamp(v, -1.5, 1.5), clamp(f, vec2(-6.), vec2(6.))); }`;
/** El corrimiento de la nata: cada punto recuerda de dónde viene. */
const F_CORRE = /* glsl */ `${CAB} layout(location = 0) out vec4 o; uniform sampler2D uQ, uS; uniform vec2 uCaja; uniform float uDt; void main() { vec2 f = texture(uS, vUv).ba, d = f * uDt; vec2 q = texture(uQ, vUv - d / (2. * uCaja)).rg - d; o = vec4(q * exp(-uDt * .045), 0., 1.); }`;

export interface GotaS { x: number; z: number; r: number; f: number }
/** La lámina: `ancho` puntos a lo largo, sobre una caja de medio lado `caja`. Con `pila` las paredes son las del ojo; sin ella, el borde de la caja. */
export class Lamina {
  tex: { value: T.Texture | null } = { value: null }; nata: { value: T.Texture | null } = { value: null }; private a: T.WebGLRenderTarget[]; private q: T.WebGLRenderTarget[]; private m: T.RawShaderMaterial; private c: T.RawShaderMaterial; private P = new Pases(); private G: GotaS[] = []; private arr: { a: [number, number]; b: [number, number]; f: number } | null = null; private resto = 0; /** cuánto se mueve (1, recién tocada; 0, un espejo) */ agita = 0; w: number; h: number; private nueva = true;
  constructor(ancho: number, public caja: [number, number], public pila = true) {
    const w = (this.w = ancho), h = (this.h = Math.round((ancho * caja[1]) / caja[0])), o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, generateMipmaps: false } as const; this.a = [0, 1].map(() => new T.WebGLRenderTarget(w, h, o)); this.q = [0, 1].map(() => new T.WebGLRenderTarget(w >> 1, h >> 1, o));
    this.m = pleno(F_ONDA, { uS: { value: null }, uP: { value: new T.Vector2(1 / w, 1 / h) }, uCaja: { value: new T.Vector2(...caja) }, uG: { value: Array.from({ length: NG }, () => new T.Vector4()) }, uNG: { value: 0 }, uA: { value: new T.Vector4() }, uAF: { value: new T.Vector4() }, uC2: { value: 0.2 }, uDt: { value: 1 / 120 }, uAm: { value: 0.99 }, uPared: { value: pila ? 1 : 0 } }); this.c = pleno(F_CORRE, { uQ: { value: null }, uS: { value: null }, uCaja: { value: new T.Vector2(...caja) }, uDt: { value: 1 / 60 } });
    this.tex.value = this.a[0].texture; this.nata.value = this.q[0].texture;
  }
  materiales() { return [this.m, this.c]; }
  /** Algo cae: en qué punto, de qué ancho y con cuánta fuerza. */
  gota(x: number, z: number, r = 0.55, f = 0.5) { this.G.push({ x, z, r, f: -f }); this.agita = Math.min(1.4, this.agita + Math.min(0.9, f * r * 2.4)); }
  /** El dedo que pasa de un punto a otro. */
  arrastra(x0: number, z0: number, x1: number, z1: number, dt: number) { const l = Math.hypot(x1 - x0, z1 - z0); if (l < 1e-4) return; const v = Math.min(26, l / Math.max(dt, 1 / 120)); if (this.arr) { this.arr.b = [x1, z1]; this.arr.f = Math.max(this.arr.f, v); } else this.arr = { a: [x0, z0], b: [x1, z1], f: v }; this.agita = Math.min(1.4, this.agita + Math.min(0.12, v * dt * 0.09)); }
  paso(r: T.WebGLRenderer, dt: number) {
    if (this.nueva) { this.nueva = false; const c = new T.Color(), a = r.getClearAlpha(); r.getClearColor(c); r.setClearColor(0x000000, 0); for (const t of [...this.a, ...this.q]) { r.setRenderTarget(t); r.clear(true, false, false); } r.setClearColor(c, a); }
    this.agita *= Math.exp(-dt * 0.82); if (this.agita < 0.004) this.agita = 0; const u = this.m.uniforms, H = 1 / 120; this.resto = Math.min(this.resto + dt, 6 * H); let n = Math.floor(this.resto / H + 1e-6); if (n < 1) n = this.G.length || this.arr ? 1 : 0; this.resto = Math.max(0, this.resto - n * H); if (!n) return;
    const dx = (2 * this.caja[0]) / this.w; u.uC2.value = Math.min(0.42, ((4.6 * H) / dx) ** 2); u.uAm.value = Math.exp(-H * 1.05); u.uDt.value = H;
    for (let i = 0; i < n; i++) { const L = i === 0 ? this.G.splice(0, NG) : []; L.forEach((g, k) => (u.uG.value[k] as T.Vector4).set(g.x, g.z, g.r, g.f)); u.uNG.value = L.length; const A = i === 0 ? this.arr : null; if (A) { u.uA.value.set(A.a[0], A.a[1], A.b[0], A.b[1]); u.uAF.value.set(0.5, Math.min(0.2, 0.018 + A.f * 0.012), Math.min(2.4, A.f * 0.2), 0); this.arr = null; } else u.uAF.value.set(1, 0, 0, 0); u.uS.value = this.a[0].texture; this.P.lleno(r, this.m, this.a[1]); this.a.reverse(); }
    const c = this.c.uniforms; c.uS.value = this.a[0].texture; c.uQ.value = this.q[0].texture; c.uDt.value = n * H; this.P.lleno(r, this.c, this.q[1]); this.q.reverse(); this.tex.value = this.a[0].texture; this.nata.value = this.q[0].texture; r.setRenderTarget(null);
  }
  /** (la tarjeta se reinició: las láminas nuevas nacen con basura) */ olvida() { this.nueva = true; }
  tira() { for (const t of [...this.a, ...this.q]) t.dispose(); this.m.dispose(); this.c.dispose(); }
}

/** De qué está hecha la sangre a la vista (lo usan la pila y la pausa): la nata que flota, el espesor y lo que espeja. */
export const SANGRE_GLSL = /* glsl */ `
/* coágulos y vetas: el dibujo gira despacio en dos fases que se turnan (mapa de flujo) y además se corre con lo que arrastró el dedo */
vec2 giro(vec2 p) { vec2 a = p - vec2(-3.4, .6), b = p - vec2(4.1, -.7); return vec2(-a.y, a.x) * .30 / (1. + dot(a, a) * .10) + vec2(b.y, -b.x) * .26 / (1. + dot(b, b) * .12) + vec2(sin(p.y * .7 + 1.), cos(p.x * .5)) * .05; }
vec3 nata1(vec2 p) { vec2 w = vec2(fb(p * .42 + 3.), fb(p * .42 + 17.)) - .5; float veta = 1. - abs(fb(p * vec2(.62, .86) + w * 3.1 + 5.) - .5) * 7.5, fina = 1. - abs(rn(p * vec2(1.7, 2.3) + w * 6. + 31.) - .5) * 5.; float cua = fb(p * .82 + w * 1.6 + 41.); return vec3(max(veta, 0.), max(fina, 0.), cua); }
vec3 nata(vec2 p, vec2 q, float t) { vec2 v = giro(p); float T = 13., a = fract(t / T), b = fract(t / T + .5), k = abs(a * 2. - 1.); return mix(nata1(p + q - v * (a - .5) * T), nata1(p + q - v * (b - .5) * T + 7.3), k); }
/* radiación de cuerpo negro: de los grados al color y su fuerza (rojo hondo a 900 K, blanco a 6000) */
vec3 negro(float K) { float t = K * .01; vec3 c; c.r = K < 6600. ? 1. : 1.29 * pow(t - 60., -.133); c.g = clamp(K < 6600. ? .39 * log(t) - .632 : 1.13 * pow(t - 60., -.0755), 0., 1.); c.b = clamp(K < 1900. ? 0. : K < 6600. ? .543 * log(t - 10.) - 1.196 : 1., 0., 1.); return c * c * c * .55 + c * c * .45; }
`;
