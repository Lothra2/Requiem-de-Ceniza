// El espejismo: un agua quieta que refleja OTRA cosa. No es un filtro ni el reflejo de pantalla del agua viva (agua3d.ts): es otra escena, la de abajo, dibujada con la cámara dada vuelta por el agua, a media talla y con su propia luz. Lo que está arriba y lo que está abajo se
// deciden con las capas de three: capa 0, lo de siempre; capa 1 (`CAPA`), lo que se ve en el agua. Una cosa puede estar en una, en la otra o en las dos. Pieza común: el Palacio Ahogado la estrena (palacio_*.ts) y la puede usar cualquier tierra.
//   const e = new Espejismo(M, { W, H, nivel, pisos: [{ r: [x0, z0, x1, z1], sala }], sala: (x, z) => número }); M.extra.push(e);   e.abajo(malla, sala) solo se ve en el agua   e.ambos(objeto) en los dos lados   e.focos.push({...}) la luz de allá
//   e.q (`Quietud`): cuánto está movida el agua en cada sitio. Es pura cuenta (corre sin tarjeta, la usan la lógica y los bots). `e.q.quieta(x, z)` de 0 (rota, no se ve nada) a 1 (un espejo).
// Cuánto cuesta: una pasada de láminas a media talla (419 x 196 en un iPhone) solo con lo de la sala donde uno está, una de luz con 5 texturas, y la superficie con 3. Ningún programa nuevo para los cuerpos ni para las piezas: son los mismos. `__sinEspejismo` lo apaga.
import * as T from 'three';
import { RUIDO_GLSL, comunes } from './materia';
import { calidad, type Pintor } from './luz';
import type { Mundo3D } from './escena3d';
import type { Juego } from '../juego/mundo';
import { F_AGUA2, NG, V_AGUA2, fAlla } from './espejismo_agua';

const G = globalThis as any, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), NF = 8;
/** La capa de three donde vive lo que se ve en el agua. */ export const CAPA = 1;
export type R4 = [number, number, number, number];
/** Una luz de allá abajo: dónde, hasta dónde llega, de qué color, y de qué sala es. */
export interface Foco { x: number; y: number; z: number; r: number; c: [number, number, number]; sala: number; /** cuánto tiembla */ baila?: number }

// ------------------------------------------------------------------ la quietud: cuánto está movida el agua en cada sitio
/** Una grilla gruesa (una celda cada dos). Se agita con lo que pasa encima, se derrama a los lados y se calma sola en poco más de un segundo. */
export class Quietud {
  w: number; h: number; a: Float32Array; private b: Float32Array; private vivo = 0; /** en cuántos segundos se calma (a un tercio) */ calma = 1.05; /** las olas que corren: desde dónde, por dónde va el frente, a qué velocidad, hasta dónde, cuánto rompe */ olas: { x: number; z: number; r: number; v: number; hasta: number; f: number; id: number }[] = []; private n = 0;
  constructor(W: number, H: number, public paso1 = 2) { this.w = Math.ceil(W / paso1 / 4) * 4; /* (de a cuatro: la tarjeta lo pide) */ this.h = Math.ceil(H / paso1); this.a = new Float32Array(this.w * this.h); this.b = new Float32Array(this.w * this.h); }
  /** Algo la rompió ahí: `r` celdas a la redonda, `f` cuánto (1, no se ve nada). */
  agita(x: number, z: number, r: number, f: number) { const p = this.paso1, { w, h, a } = this; this.vivo = Math.max(this.vivo, 3); for (let j = Math.max(0, Math.floor((z - r) / p)); j <= Math.min(h - 1, (z + r) / p); j++) for (let i = Math.max(0, Math.floor((x - r) / p)); i <= Math.min(w - 1, (x + r) / p); i++) { const d = Math.hypot((i + 0.5) * p - x, (j + 0.5) * p - z) / r; if (d < 1.25) { const o = j * w + i; a[o] = Math.min(1.5, Math.max(a[o], f * Math.min(1, 1.25 - d) + a[o] * 0.35)); } } }
  /** Una ola que corre en anillo. Devuelve su número (`frente` dice por dónde va). */
  ola(x: number, z: number, v: number, hasta: number, f = 1) { this.olas.push({ x, z, r: 0.5, v, hasta, f, id: ++this.n }); return this.n; }
  frente(id: number) { return this.olas.find((q) => q.id === id)?.r ?? -1; }
  paso(dt: number) {
    for (const o of this.olas) { o.r += o.v * dt; const n = Math.max(10, Math.ceil((o.r * 6.283) / 3)); for (let i = 0; i < n; i++) { const g = (i / n) * 6.283; this.agita(o.x + Math.cos(g) * o.r, o.z + Math.sin(g) * o.r, 3, o.f); } } this.olas = this.olas.filter((o) => o.r < o.hasta); if (this.vivo <= 0) return; this.vivo -= dt;
    const { w, h, a, b } = this, k = Math.min(0.2, dt * 2.6), q = Math.exp(-dt / this.calma); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, c = a[o], l = i ? a[o - 1] : c, r = i < w - 1 ? a[o + 1] : c, u = j ? a[o - w] : c, d = j < h - 1 ? a[o + w] : c; b[o] = (c + (l + r + u + d - 4 * c) * k) * q; } this.a = b; this.b = a;
  }
  /** Cuánto está movida ahí (0 un espejo, 1 o más rota). */
  en(x: number, z: number) { const p = this.paso1, { w, h, a } = this, u = lim(0, w - 1.001, x / p - 0.5), v = lim(0, h - 1.001, z / p - 0.5), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, o = j * w + i; return (a[o] * (1 - s) + a[o + 1] * s) * (1 - t) + (a[o + w] * (1 - s) + a[o + w + 1] * s) * t; }
  quieta(x: number, z: number) { return lim(0, 1, 1 - (this.en(x, z) - 0.2) / 0.55); }
}

// ------------------------------------------------------------------ las dos pasadas
const TRI = new T.BufferGeometry(); TRI.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const V_PLENO = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
/** La luz de allá: la de una fiesta. Lámparas sin sombra, el cielo raso que devuelve el calor, y lo que brilla solo. */
const F_ALLA = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec2 vUv; layout(location = 0) out vec4 o; uniform sampler2D uG0, uG1, uG2, uD; uniform mat4 uInv; uniform vec4 uFp[${NF}]; uniform vec3 uFc[${NF}], uPiso, uTecho, uCieloE; uniform float uT, uFiesta;
${RUIDO_GLSL}
vec3 lin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
void main() { ivec2 px = ivec2(gl_FragCoord.xy); float d = texelFetch(uD, px, 0).r; vec4 q = uInv * vec4(vec3(vUv, d) * 2. - 1., 1.); vec3 P = q.xyz / q.w;
  if (d >= 1.) { /* donde no hay techo: la noche de la fiesta, con sus luces subiendo */ vec2 s = vec2(P.x - P.z, P.x + P.z) * .7071; vec2 i = floor(s * 1.1), f = fract(s * 1.1) - .5 - (vec2(h12(i + 3.), h12(i + 9.)) - .5) * .6; float h = h12(i), e = step(.9, h) * smoothstep(.02 + .05 * h12(i + 5.), 0., length(f)), n = rn(s * .11 + uT * .01) * .6 + rn(s * .31) * .4; o = vec4(uCieloE * (.45 + .9 * n) + vec3(1., .86, .6) * e * (.4 + .4 * sin(uT * 2. + h * 90.)), 1.); return; }
  vec4 A = texelFetch(uG0, px, 0), B = texelFetch(uG1, px, 0), C = texelFetch(uG2, px, 0); vec3 a = lin(A.rgb), n = normalize(B.xyz * 2. - 1.), c = a * mix(uTecho, uPiso, n.y * .5 + .5) * B.a;
  for (int i = 0; i < ${NF}; i++) { float r = uFp[i].w; if (r <= 0.) break; vec3 v = uFp[i].xyz - P; float l = dot(v, v), f = max(0., 1. - l / (r * r)); if (f <= 0.) continue; c += a * uFc[i] * f * f * max(0., dot(n, v) / sqrt(l) + .42) / (1.42 + l * .05); }
  if (C.a > .588) { /* la gente se tiene que leer: más luz de la sala, y el filo de las lámparas por detrás */ vec3 h = a + .05; c = c * 1.5 + h * (uPiso + uTecho) * .55 + h * vec3(1.5, .95, .5) * pow(1. - abs(dot(n, normalize(vec3(.61, -.5, .61)))), 2.5) * .5; } c += a * C.b * 4.6; o = vec4(mix(vec3(dot(c, vec3(.3, .59, .11))) * vec3(.5, .62, .7), c, uFiesta), 1.); }`;
const V_AGUA = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in float sala; out vec3 vW; flat out float vS; void main() { vW = position; vS = sala; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const F_AGUA = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; in vec3 vW; flat in float vS; layout(location = 0) out vec4 o; uniform sampler2D uAlla, uOndas, uCalma; uniform vec2 uTam, uCalmaM; uniform vec4 uVent, uSala, uOlas[3]; uniform vec3 uNegra; uniform float uT, uLlega, uFina;
${RUIDO_GLSL}
void main() { vec2 ab = vec2(vW.x - vW.z, vW.x + vW.z) * .70710678, u = (ab - uVent.xy) / max(uVent.z, 1e-3) + .5, g = vec2(0.); float e = uVent.w;
  /* uSala: la sala de ahora, la de antes, cuánto entró la de ahora, y la sala que no se mueve (la pintada) */ float ve = vS == uSala.x ? uSala.z : vS == uSala.y ? 1. - uSala.z : 0., pinta = step(abs(vS - uSala.w), .1);
  if (uVent.z > 0. && all(greaterThan(u, vec2(.01))) && all(lessThan(u, vec2(.99)))) g = vec2(texture(uOndas, u + vec2(e, 0.)).r - texture(uOndas, u - vec2(e, 0.)).r, texture(uOndas, u + vec2(0., e)).r - texture(uOndas, u - vec2(0., e)).r);
  float a = texture(uCalma, vW.xz * uCalmaM).r * 1.5, cr = 0.; for (int i = 0; i < 3; i++) { float s = length(vW.xz - uOlas[i].xy) - uOlas[i].z; if (uOlas[i].w > 0.) { float k = exp(-s * s * (s > 0. ? 5. : .55)) * uOlas[i].w; cr = max(cr, k); g += normalize(vec2(vW.x - vW.z, vW.x + vW.z) + 1e-3) * k * .16; } }
  a *= 1. - pinta; g *= 1. - pinta; cr *= 1. - pinta; float ro = smoothstep(.2, .78, a);
  vec2 w = vec2(rn(ab * vec2(1.5, 2.6) + vec2(0., uT * 2.1)), rn(ab * vec2(2.1, 1.7) + vec2(uT * 1.8, 9.))) - .5, v = vec2(rn(ab * .5 + uT * .13), rn(ab.yx * .55 - uT * .11)) - .5;
  vec2 uv = gl_FragCoord.xy / uTam, of = vec2(g.x, -g.y * .6) * .34 + v * .0035 * (1. - pinta) + w * vec2(.30, .42) * ro; uv.x = 1. - uv.x; vec3 c = texture(uAlla, clamp(uv + vec2(-of.x, of.y), .002, .998)).rgb;
  /* rota: se va a pedazos de luz que no dicen nada, y debajo queda lo negro */ float pe = smoothstep(.45, .8, rn(ab * vec2(2.4, 5.2) + w * 3. + uT * .9)); c = mix(c, c * (.16 + 1.15 * pe), ro); float k = mix(.93, .74, ro);
  c = mix(uNegra, c, ve * uLlega); float l = length(g); c += (vec3(.30, .34, .34) + c * .6) * smoothstep(.012, .11, l) * .34 * (1. - .6 * ro) + vec3(.42, .50, .50) * cr * .5; o = vec4(c * k, k); }`;

export interface OpEspejismo { W: number; H: number; /** a qué altura está el agua */ nivel: number; /** sus pisos: dónde hay agua y de qué sala es */ pisos: { r: R4; sala: number; /** cuánto se le corta al rincón del fondo */ oc?: number; /** un paso entre dos salas: no tiene canto */ paso?: boolean }[]; /** en qué sala está ese punto (0: en ninguna) */ sala: (x: number, z: number) => number; /** la sala cuya agua no se mueve (no es agua) */ pintada?: number; /** la de espejismo_agua.ts: anillos, faroles con halo, el canto que trepa. Si no, la del gris */ vestida?: boolean }
export class Espejismo {
  q: Quietud; focos: Foco[] = []; malla: T.Mesh | null = null; /** la de ahora, la de antes, y cuánto entró la de ahora */ ahora = 0; antes = 0; entra1 = 1; /** cuánto se ve lo de abajo (1), y cuánto es fiesta (0: lo mismo, apagado y sin color) */ llega = 1; fiesta = 1; /** media talla */ talla = 0.5; cuenta = { dibujos: 0, tris: 0 };
  private cam = new T.Camera(); private g: T.WebGLRenderTarget | null = null; private s: T.WebGLRenderTarget | null = null; private mL: T.RawShaderMaterial; private mA: T.RawShaderMaterial; private esc = new T.Scene(); private cam0 = new T.Camera(); private tex: T.DataTexture; private u8: Uint8Array; private suyas: { o: T.Object3D; sala: number }[] = []; private dentro = false; private pin: Pintor | null = null; private quita: (() => void)[] = [];
  constructor(public M: Mundo3D, public op: OpEspejismo) {
    this.q = new Quietud(op.W, op.H); this.u8 = new Uint8Array(this.q.w * this.q.h); this.tex = new T.DataTexture(this.u8, this.q.w, this.q.h, T.RedFormat, T.UnsignedByteType); this.tex.magFilter = this.tex.minFilter = T.LinearFilter; this.tex.unpackAlignment = 1; this.tex.needsUpdate = true; const v4 = (n: number) => Array.from({ length: n }, () => new T.Vector4());
    this.mL = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_PLENO, fragmentShader: op.vestida ? fAlla(NF) : F_ALLA, depthTest: false, depthWrite: false, uniforms: { uG0: { value: null }, uG1: { value: null }, uG2: { value: null }, uD: { value: null }, uInv: { value: new T.Matrix4() }, uFp: { value: v4(NF) }, uFc: { value: Array.from({ length: NF }, () => new T.Vector3()) }, uPiso: { value: new T.Vector3(0.34, 0.25, 0.16) }, uTecho: { value: new T.Vector3(0.2, 0.15, 0.12) }, uCieloE: { value: new T.Vector3(0.05, 0.05, 0.11) }, uT: comunes.uT, uFiesta: { value: 1 }, uCentro: { value: new T.Vector2() } } }); if (op.vestida) { this.mL.uniforms.uPiso.value.set(0.150, 0.082, 0.046); this.mL.uniforms.uTecho.value.set(0.085, 0.048, 0.034); }
    this.mA = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: op.vestida ? V_AGUA2 : V_AGUA, fragmentShader: op.vestida ? F_AGUA2 : F_AGUA, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { uAlla: { value: null }, uOndas: { value: null }, uCalma: { value: this.tex }, uTam: { value: new T.Vector2() }, uCalmaM: { value: new T.Vector2(1 / (this.q.w * 2), 1 / (this.q.h * 2)) }, uVent: { value: new T.Vector4() }, uSala: { value: new T.Vector4(0, 0, 1, op.pintada ?? -1) }, uOlas: { value: v4(3) }, uNegra: { value: new T.Vector3(0.006, 0.011, 0.011) }, uT: comunes.uT, uLlega: { value: 1 }, uFina: { value: 1 }, uGolpe: { value: v4(NG) }, uLuna: { value: new T.Vector3(0.30, 0.46, 0.50) } } });
    const o = new T.Mesh(TRI, this.mL); o.frustumCulled = false; this.esc.add(o); this.esc.matrixWorldAutoUpdate = false; for (const c of [this.cam, this.cam0]) { c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; } this.cam.layers.set(CAPA);
  }
  /** Algo que solo está en el agua. `sala`: con cuál se dibuja (-1, siempre). No tira sombra arriba. */
  abajo<X extends T.Object3D>(o: X, sala = -1): X { o.traverse((q) => q.layers.set(CAPA)); this.suyas.push({ o, sala }); return o; }
  /** Algo que está en los dos lados. */
  ambos(o: T.Object3D) { o.traverse((q) => q.layers.enable(CAPA)); } /** Algo que ya no se refleja. */ sinReflejo(o: T.Object3D) { o.traverse((q) => q.layers.disable(CAPA)); }
  entra(p: Pintor) {
    if (this.pin && this.pin !== p) { /* (la tarjeta se reinició: el que pinta es otro) */ this.g?.dispose(); this.s?.dispose(); this.g = this.s = null; this.tex.needsUpdate = true; } this.pin = p; if (G.__sinVista3d) return; const u = p.u, U = this.mA.uniforms; U.uOndas = u.uOndas; U.uVent = u.uVent; if (!this.malla) { const g = new T.BufferGeometry(), P: number[] = [], S: number[] = [], I: number[] = [], B: number[] = [], ve = !!this.op.vestida; for (const { r: [a, b, c, d], sala, oc, paso } of this.op.pisos) { const n = P.length / 3, y = this.op.nivel; P.push(a, y, b, a, y, d, c, y, d, c, y, b); for (let k = 0; k < 4; k++) { S.push(sala); if (ve) { S.push(oc ?? 0); if (paso) B.push(-999, -999, 999, 999); else B.push(a, b, c, d); } } I.push(n, n + 1, n + 2, n, n + 2, n + 3); } g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('sala', new T.BufferAttribute(new Float32Array(S), ve ? 2 : 1)); if (ve) g.setAttribute('rect', new T.BufferAttribute(new Float32Array(B), 4)); g.setIndex(I); this.malla = new T.Mesh(g, this.mA); this.malla.frustumCulled = false; this.malla.renderOrder = -5; } p.humo.add(this.malla); try { this.alista(p.r); } catch { /* (se arma con el primer cuadro) */ }
    /* antes de las láminas del cuadro, y con la cámara de ese cuadro (la del juego, la de las películas o la del golpe de gracia): un cuadro tarde, el reflejo temblaba */ if (!this.quita.length) { const e = this.M.escena as any, f0 = e.onBeforeRender; e.onBeforeRender = (r: T.WebGLRenderer, _s: T.Scene, c: T.Camera) => { if (!this.dentro && !G.__sinEspejismo) this.pinta(r, c); }; this.quita.push(() => { e.onBeforeRender = f0; }); } this.engancha();
  }
  private ig = 0; /** Un anillo: una pisada, una gota, un pedazo de pared que cae. `f`: 0,2 una gota, 1 un golpe. */
  golpe(x: number, z: number, f: number) { const q = this.mA.uniforms.uGolpe.value as T.Vector4[]; q[this.ig].set(x, z, comunes.uT.value, f); this.ig = (this.ig + 1) % NG; }
  private ya = false; /** Los pies hacen ondas en toda su agua (Charcos3D las pinta). */
  private engancha() { const P = this.M.poder as any; if (this.ya || !P?.enAgua) return; this.ya = true; const a0 = P.enAgua.bind(P); P.enAgua = (x: number, z: number) => this.moja(x, z) || a0(x, z); }
  /** ¿Hay agua de esta ahí, al ras del piso? */
  moja(x: number, z: number) { return this.op.sala(x, z) !== (this.op.pintada ?? -1) && this.op.pisos.some(({ r }) => x >= r[0] && z >= r[1] && x < r[2] && z < r[3]) && this.M.altura(x, z) < this.op.nivel + 0.1; }
  /** Un paso de la lógica: la sala donde se está y el agua que se calma. Sin nada de la tarjeta. */
  paso(dt: number, j: Juego) {
    const s = this.op.sala(j.heroe.x, j.heroe.y); if (s && s !== this.ahora) { this.antes = this.ahora; this.ahora = s; this.entra1 = this.antes ? 0 : 1; } this.entra1 = Math.min(1, this.entra1 + dt / 0.7); this.q.paso(dt); if (G.__sinVista3d) return;
    const a = this.q.a, d = this.u8; for (let i = 0; i < d.length; i++) d[i] = Math.min(255, a[i] * 170); this.tex.needsUpdate = true; const U = this.mA.uniforms; U.uSala.value.set(this.ahora, this.antes, this.entra1, this.op.pintada ?? -1); U.uLlega.value = this.llega * (G.__sinEspejismo ? 0 : 1); for (let i = 0; i < 3; i++) { const o = this.q.olas[i]; U.uOlas.value[i].set(o?.x ?? 0, o?.z ?? 0, o?.r ?? 0, o ? o.f * Math.min(1, (o.hasta - o.r) / 8) : 0); }
    for (const q of this.suyas) q.o.visible = q.sala < 0 || q.sala === this.ahora || (q.sala === this.antes && this.entra1 < 1); const L = this.focos.filter((f) => f.sala === this.ahora || (f.sala === this.antes && this.entra1 < 1)).sort((p, q) => Math.hypot(p.x - j.heroe.x, p.z - j.heroe.y) - Math.hypot(q.x - j.heroe.x, q.z - j.heroe.y)), t = this.M.tiempo, V = this.mL.uniforms; for (let i = 0; i < NF; i++) { const f = L[i]; if (!f) { V.uFp.value[i].set(0, 0, 0, 0); continue; } const k = 1 + 0.09 * (f.baila ?? 1) * Math.sin(t * 7.1 + f.x * 3 + f.z); V.uFp.value[i].set(f.x, f.y, f.z, f.r); V.uFc.value[i].set(f.c[0] * k, f.c[1] * k, f.c[2] * k); } V.uFiesta.value = this.fiesta; V.uCentro.value.set((j.heroe.x - j.heroe.y) * Math.SQRT1_2, (j.heroe.x + j.heroe.y) * Math.SQRT1_2);
  }
  /** La pasada: la misma cámara, dada vuelta por el agua. (Con el eje x cambiado de signo, para que las caras sigan mirando hacia donde miran: por eso la superficie la lee al revés.) */
  private pinta(r: T.WebGLRenderer, cam: T.Camera) {
    const p = this.pin; if (!p || !this.ahora || this.llega < 0.01) return; const w = Math.max(2, Math.round(p.w * this.talla)), h = Math.max(2, Math.round(p.h * this.talla)); this.mA.uniforms.uTam.value.set(p.w, p.h);
    if (!this.g || this.g.width !== w || this.g.height !== h) { this.g?.dispose(); this.s?.dispose(); const o = { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false } as const; this.g = new T.WebGLRenderTarget(w, h, { ...o, count: 3, type: T.UnsignedByteType, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); this.s = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, type: T.HalfFloatType, depthBuffer: false }); const u = this.mL.uniforms; u.uG0.value = this.g.textures[0]; u.uG1.value = this.g.textures[1]; u.uG2.value = this.g.textures[2]; u.uD.value = this.g.depthTexture; this.mA.uniforms.uAlla.value = this.s.texture; }
    const c = this.cam, n = this.op.nivel; R.set(1, 0, 0, 0, 0, -1, 0, 2 * n, 0, 0, 1, 0, 0, 0, 0, 1); c.matrixWorldInverse.multiplyMatrices(F, cam.matrixWorldInverse).multiply(R); c.matrixWorld.copy(c.matrixWorldInverse).invert(); c.projectionMatrix.multiplyMatrices(F, cam.projectionMatrix).multiply(F); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); this.mL.uniforms.uInv.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse);
    const rt = r.getRenderTarget(), ve = comunes.uVentana.value, v0 = ve.w, co = comunes.uCorta.value, z0 = co.z, c0 = r.info.render.calls, t0 = r.info.render.triangles; ve.w = 0; co.z = 0; /* (la ventana y el corte de lo alto son de la vista de arriba) */ this.dentro = true; r.setRenderTarget(this.g); r.setClearColor(0x000000, 0); r.clear(true, true); r.render(this.M.escena, c); this.dentro = false; ve.w = v0; co.z = z0; this.cuenta.dibujos = r.info.render.calls - c0; this.cuenta.tris = r.info.render.triangles - t0;
    r.setRenderTarget(this.s); r.render(this.esc, this.cam0); r.setRenderTarget(rt);
  }
  /** Con la pantalla de carga puesta: sus dos programas. */
  alista(r: T.WebGLRenderer) { r.compile(this.esc, this.cam0); }
  tira() { for (const f of this.quita) f(); this.g?.dispose(); this.s?.dispose(); this.tex.dispose(); this.mL.dispose(); this.mA.dispose(); this.malla?.geometry.dispose(); this.malla?.parent?.remove(this.malla); }
}
const F = new T.Matrix4().makeScale(-1, 1, 1), R = new T.Matrix4(); void calidad;
