// De qué están hechos los de esa noche: agua con forma de persona y una llama adentro (encargo de la gente de la noche, 2 ene 2027). No es un fantasma celeste: se dibuja después de la luz, encima del cuadro ya alumbrado, y lo de atrás se ve torcido a través de ella.
// Son dos pinturas del mismo cuerpo con los mismos huesos. El agua (`agua`) va en lo que todavía no volvió, y la de siempre (`pintada`, la de materia.ts con un corte) en lo que ya se pintó: las separa el mismo borde de tinta, así que el color le sube de los pies a la cabeza sin que se vea un cambio de modelo.
//
// Cuántas texturas usa el agua: dos (los huesos y el cuadro de atrás). Lo demás es cuenta. En el teléfono el cuadro de atrás va a la mitad y lo de adentro lleva una onda en vez de dos.
// Lo que dejan en el piso (pisadas que se secan, el charco debajo, el aro de cada gota) y las gotas que caen son una sola malla cada cosa, para los once.
import * as T from 'three';
import { calidad, type Pintor } from './luz';
import { materia, TIPO } from './materia';

const RUI = /* glsl */ `
float h3(vec3 p) { p = fract(p * vec3(.1031, .1130, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float on3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;
/** Hasta dónde llegó la tinta: cuánto le falta a este punto (negativo: ya se pintó). Por altura, o desde donde lo tocaron (el abrazo). */
const TINTA = /* glsl */ `
uniform vec4 uTinta, uTintaM; /* de dónde sale (x, y, z) y hasta dónde llegó; uTintaM.x: 0 por altura, 1 desde un punto */
float falta(vec3 p) { float q = on3(p * vec3(3.1, 2.1, 3.1)) * .30 + on3(p * 9.) * .10 - .2; return (uTintaM.x > .5 ? distance(p, uTinta.xyz) : p.y - uTinta.y) + q - uTinta.w; }`;
const V_AGUA = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;
in vec3 position, normal; in vec4 color, mat, skinIndex, skinWeight; uniform mat4 viewMatrix, projectionMatrix; uniform sampler2D boneTexture; out vec3 vN, vW, vR, vC; out float vB, vMe;
mat4 hueso(float i) { int s = textureSize(boneTexture, 0).x, j = int(i) * 4, x = j % s, y = j / s; return mat4(texelFetch(boneTexture, ivec2(x, y), 0), texelFetch(boneTexture, ivec2(x + 1, y), 0), texelFetch(boneTexture, ivec2(x + 2, y), 0), texelFetch(boneTexture, ivec2(x + 3, y), 0)); }
void main() { mat4 m = hueso(skinIndex.x) * skinWeight.x + hueso(skinIndex.y) * skinWeight.y + hueso(skinIndex.z) * skinWeight.z + hueso(skinIndex.w) * skinWeight.w; vec4 w = m * vec4(position, 1.); w /= w.w; vN = normalize(mat3(m) * normal); vW = w.xyz; vR = position; vC = color.rgb * (.4 + .6 * color.a); vB = mat.w; vMe = mat.y; gl_Position = projectionMatrix * viewMatrix * w; }`;
const F_AGUA = /* glsl */ `precision highp float; precision highp sampler2D;
in vec3 vN, vW, vR, vC; in float vB, vMe; layout(location = 0) out vec4 o; uniform mat4 viewMatrix; uniform sampler2D uFondo; uniform vec4 uPx; /* uno sobre el ancho y el alto, y cuántos puntos mide una celda */ uniform float uT; uniform vec3 uLunaD, uLunaC, uCielo; uniform vec4 uCam;
uniform vec4 uLlama; /* dónde tiene la llama, y cuánta le queda */ uniform vec4 uRio; /* a qué altura está el río, cuánto hay de él (0 a 1), el piso, y cuánto mide */ uniform vec4 uSuyo; /* su azar, cuánto lo apagó el agua, qué tan cerca se mira, y cuánto se ve */
${RUI}${TINTA}
void main() {
  float al = vW.y - uRio.x; if (al < 0.) discard; /* (lo que tapó el río ya es río) */
  float sube = (vW.y - uRio.z) - (uRio.w * 1.12 + .3 + step(.995, uRio.y) * 40.) * uRio.y + on3(vec3(vW.xz * 4., uT * 1.7)) * .5 - .1; if (sube > 0.) discard; /* se arman del piso para arriba, como un chorro */
  float fa = falta(vW); if (fa < 0.) discard;
  vec3 V = uCam.w > .5 ? normalize(uCam.xyz - vW) : normalize(uCam.xyz), n = normalize(vN); if (dot(n, V) < 0.) n = -n;
  vec3 q = vR * vec3(7.5, 2.6, 7.5) + vec3(uSuyo.x * 7., uT * 1.15, 0.); float a = on3(q);
#ifndef MOVIL
  float b = on3(q * vec3(2.1, 1.7, 2.1) + vec3(3.7, uT * .9, 1.3)); vec3 on = vec3(a - .5, (b - .5) * .35, b - .5);
#else
  float b = a; vec3 on = vec3(a - .5, 0., fract(a * 7.) * .5 - .25);
#endif
  vec3 m = normalize(n + on * .62); float de = clamp(dot(m, V), 0., 1.), ca = 1. - de, ba = 1. - uSuyo.y; vec3 nv = mat3(viewMatrix) * m;
  vec2 uv = gl_FragCoord.xy * uPx.xy; vec4 f0 = texture(uFondo, uv); vec2 co = vec2(-nv.x, -nv.y) * uPx.zz * .34 * (.35 + .65 * de); vec3 f = texture(uFondo, uv + co * uPx.xy).rgb;
  vec3 tr = exp(-vec3(1.45, .52, .46) * (.30 + .95 * de)); /* lo de atrás: torcido, y más verde donde hay más agua */
  float hi = 1. - abs(a * 2. - 1.); hi = hi * hi * hi; hi *= hi; float h2 = 1. - abs(b * 2. - 1.); h2 *= h2 * h2; f *= (1. - .66 * ca * sqrt(ca)) * (.60 + .95 * hi + .30 * h2); /* (contra lo claro se ve por lo oscuro: el canto no deja pasar la luz, y lo que baja la junta en hebras) */ float ml = dot(m, uLunaD); vec3 lu = uLunaC * (.42 + .58 * ml) * step(-.72, ml) + uCielo * .9; float hr = (vW.y - uRio.z) / uRio.w; ba = 1. - clamp(uSuyo.y * 2.3 - hr * 1.25, 0., 1.); /* (se apaga de abajo hacia arriba) */ vec3 c = f * tr * 1.12 + vec3(.014, .062, .072) * max(lu, 0.) * (.30 + .70 * de) * ba;
  c += vC * vC * (lu * .21 + .018) * (.4 + .6 * de) * ba; /* de qué color era: apenas, como algo que se ve en el fondo */
  c += vec3(.26, .62, .66) * (hi * .26 + h2 * h2 * .12) * (lu * .30 + .02) * ba; /* lo que baja por adentro */
  float bo = ca * ca * ca; c += (uLunaC * .50 + uCielo * .7) * bo * (.20 + .80 * smoothstep(-.35, .65, ml)) * (.22 + .78 * ba); /* el borde agarra la luna */
  vec3 H = normalize(uLunaD + V); c += uLunaC * pow(max(dot(m, H), 0.), 80.) * 1.1 * (.2 + .8 * ba);
  if (uLlama.w > .004) { vec3 d = vW - uLlama.xyz; d -= V * dot(d, V); float x = d.x * viewMatrix[0][0] + d.y * viewMatrix[1][0] + d.z * viewMatrix[2][0] + nv.x * .05, y = d.x * viewMatrix[0][1] + d.y * viewMatrix[1][1] + d.z * viewMatrix[2][1] + nv.y * .05; x += sin(uT * 7.3 + y * 9. + uSuyo.x) * .035 * max(y + .1, 0.); float l = length(vec2(x * (1. + max(y, 0.) * 2.6), y * (y > 0. ? .46 : .95))) / .098, l2 = length(vec2(x, y * .8)); float pu = .86 + .14 * sin(uT * 5.1 + uSuyo.x * 9.) + .08 * sin(uT * 13.7 + uSuyo.x);
    c += uLlama.w * pu * (vec3(3.5, 1.75, .50) * exp(-l * l * 1.1) + vec3(.62, .20, .038) * exp(-l2 * l2 * 9.) * (.45 + 1.1 * hi + .5 * bo) + vec3(.085, .023, .004) * exp(-l2 * l2 * 1.3) * (.4 + 1.6 * bo)); }
  { float me = smoothstep(.42, .55, vMe); c = mix(c, vC * (max(dot(n, uLunaD), 0.) * uLunaC * .9 + uCielo * 1.2 + .03) + uLunaC * pow(max(dot(n, H), 0.), 26.) * .5, me * (.3 + .7 * ba)); } /* (lo de hierro y lo de oro no se hizo agua: los grilletes, las llaves) */
  c += vB * vec3(3.6, 1.7, .42); /* (la llamita de la farolera arde de verdad) */
  c += vec3(.55, .80, .82) * (smoothstep(.13, .0, al) * .55 + smoothstep(-.16, .0, sube) * .6) * (uLunaC * .5 + .05); /* la raya del río y la cresta con que se arman */
  c += vec3(1.5, 1.0, .46) * smoothstep(.13, .0, fa) * step(.001, uTinta.w); /* donde viene la tinta */
  o = vec4(mix(f0.rgb, c, uSuyo.w), f0.a);
}`;

/** Las copias del cuadro de atrás y los datos de la luz, uno para todos. */
const comunA = { uFondo: { value: null as T.Texture | null }, uPx: { value: new T.Vector4(1, 1, 10, 0) } };
let copia: T.WebGLRenderTarget | null = null, hecho = -1;
/** El cuadro ya alumbrado, sin ellos: se copia una vez por cuadro, justo antes del primero que se dibuja. */
function copiaFondo(r: T.WebGLRenderer, cam: T.Camera) {
  const q = r.info.render.frame; if (q === hecho) return; hecho = q; const rt = r.getRenderTarget() as T.WebGLRenderTarget | null; if (!rt) return; const k = calidad.movil ? 2 : 1, w = Math.max(2, Math.floor(rt.width / k)), h = Math.max(2, Math.floor(rt.height / k));
  if (!copia || copia.width !== w || copia.height !== h || copia.texture.type !== rt.texture.type) { copia?.dispose(); copia = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: rt.texture.type, format: rt.texture.format as T.PixelFormat, depthBuffer: false, generateMipmaps: false }); r.initRenderTarget(copia); }
  const gl = r.getContext() as WebGL2RenderingContext, pr = r.properties as any, a = pr.get(rt).__webglFramebuffer, b = pr.get(copia).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, rt.width, rt.height, 0, 0, w, h, gl.COLOR_BUFFER_BIT, k > 1 ? gl.LINEAR : gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, a);
  comunA.uFondo.value = copia.texture; const e = cam.projectionMatrix.elements; comunA.uPx.value.set(1 / rt.width, 1 / rt.height, e[15] > 0.5 ? e[5] * rt.height * 0.5 : rt.height * 0.05, 0);
}
export interface Suyos { uTinta: { value: T.Vector4 }; uTintaM: { value: T.Vector4 }; uLlama: { value: T.Vector4 }; uRio: { value: T.Vector4 }; uSuyo: { value: T.Vector4 }; boneTexture: { value: T.Texture | null } }
export const suyos = (bt: T.Texture | null, azar: number): Suyos => ({ uTinta: { value: new T.Vector4(0, 0, 0, 0) }, uTintaM: { value: new T.Vector4() }, uLlama: { value: new T.Vector4() }, uRio: { value: new T.Vector4(-99, 1, 0, 4) }, uSuyo: { value: new T.Vector4(azar, 0, 0, 1) }, boneTexture: { value: bt } });
/** El cuerpo de agua. `P`: el pintor, del que toma la luna y el cielo de la tierra. */
export function agua(g: T.BufferGeometry, s: Suyos, P: Pintor): T.Mesh {
  const u = P.u as any, m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_AGUA, fragmentShader: F_AGUA, defines: calidad.movil ? { MOVIL: 1 } : {}, side: T.DoubleSide, uniforms: { ...s, ...comunA, uT: u.uT, uLunaD: u.uLunaD, uLunaC: u.uLunaC, uCielo: u.uCielo, uCam: u.uCam } as any });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.onBeforeRender = (r, _e, c) => { copiaFondo(r, c); m.uniformsNeedUpdate = true; }; return o;
}
/** La pintura de siempre, con el mismo borde: se ve solo lo que la tinta ya alcanzó, y en el borde brilla. */
export function pintada(s: Suyos): { m: T.RawShaderMaterial; s: T.RawShaderMaterial } {
  const q = materia({ piel: true, partes: true, cuerpo: true, tipo: TIPO.cuerpo, dos: true, uniforms: { bindMatrix: { value: new T.Matrix4() }, bindMatrixInverse: { value: new T.Matrix4() }, ...(s as any) } }), F = q.m.fragmentShader, i = F.lastIndexOf('void main() {'), j = F.lastIndexOf('g0 = vec4(c.rgb, m.x)');
  if (i > 0 && j > i) q.m.fragmentShader = F.slice(0, i) + RUI + TINTA + 'void main() { float faltaT = falta(vW); if (faltaT > 0.) discard; ' + F.slice(i + 13, j) + '{ float bT = smoothstep(-.20, -.01, faltaT) * step(uTinta.w, 900.); c.rgb = mix(c.rgb, vec3(1., .84, .55), bT * .7); m.w = max(m.w, bT * bT * bT * .34); } ' + F.slice(j); return q;
}

// ------------------------------------------------------------------ lo que dejan: pisadas, charco, el aro de cada gota; y las gotas
const V_HUE = /* glsl */ `precision highp float; in vec3 position; in vec4 a, b; uniform mat4 viewMatrix, projectionMatrix; uniform float uT; uniform vec4 uCam; out vec2 vQ; flat out vec4 vB; out vec3 vW; void main() { float ed = uT - b.z, s = b.x < 1.5 ? 1. : 1. + 2.2 * ed / max(b.w, .01), k = b.x < .5 ? 1.42 : 1.; vec2 q = position.xy * vec2(1., k) * b.y * s; float c = cos(a.w), e = sin(a.w); vW = a.xyz + vec3(q.x * c + q.y * e, 0., q.y * c - q.x * e); vQ = position.xy * 2.; vB = vec4(b.x, clamp(ed / max(b.w, .01), 0., 1.), ed, fract(b.z * 7.3 + a.x)); gl_Position = ed < 0. || ed > b.w ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(vW + (uCam.w > .5 ? normalize(uCam.xyz - vW) : normalize(uCam.xyz)) * .22, 1.); /* (corrido hacia el que mira: la piedra tiene relieve y lo plano se le hundía. De arriba no se mueve ni un punto) */ }`;
const F_HUE = /* glsl */ `precision highp float; in vec2 vQ; in vec3 vW; flat in vec4 vB; layout(location = 0) out vec4 o; uniform float uT; uniform vec3 uLunaC, uCielo; ${RUI}
void main() { float e = vB.y, n = on3(vec3(vW.xz * 7., vB.w * 9.)), k = 0., br = 0.;
  if (vB.x < .5) { vec2 q = vQ * vec2(1., 1.42); float d = min(length((q - vec2(0., -.92)) * vec2(1., .86)) - .42, length((q - vec2(.03, .30)) * vec2(1., .82)) - .50); d = min(d, length((q - vec2(0., -.3)) * vec2(1.5, .55)) - .36); for (int i = 0; i < 4; i++) d = min(d, length(q - vec2(-.34 + float(i) * .23, 1.04 - abs(float(i) - 1.) * .07)) - (.15 - float(i) * .015)); k = smoothstep(.12, -.10, d + (n - .35) * .35 + e * e * 1.05); br = smoothstep(.30, .0, abs(d + e * .5)) * k * .4 + n * .2 * k; k *= 1. - e * .3; } /* la planta y los dedos: se seca del borde para adentro */
  else if (vB.x < 1.5) { float r = length(vQ); k = smoothstep(.10, -.25, r - .62 - (n - .5) * .62 - .05 * sin(uT * 1.3 + vB.w * 20.)); br = k * (.20 + .5 * smoothstep(.6, .9, on3(vec3(vW.xz * 5., uT * .6)))); k *= .85; } /* el charco que les corre debajo */
  else { float r = length(vQ), w = .10; k = 0.; br = smoothstep(w, 0., abs(r - .8)) * (1. - e) * 1.5; }
  if (k + br < .01) discard; o = vec4((uLunaC * .34 + uCielo * .46) * br, 1. - .64 * k); }`;
const V_GOT = /* glsl */ `precision highp float; in vec3 position; in vec4 a; uniform mat4 viewMatrix, projectionMatrix; out vec2 vQ; out float vL; void main() { vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vQ = position.xy * 2.; vL = a.w; float l = .07 + .20 * abs(a.w); gl_Position = projectionMatrix * viewMatrix * vec4(a.xyz + R * position.x * .062 + vec3(0., position.y * l, 0.), 1.); if (a.y < -90.) gl_Position = vec4(0., 0., -9., 1.); }`;
const F_GOT = /* glsl */ `precision highp float; in vec2 vQ; in float vL; layout(location = 0) out vec4 o; uniform vec3 uLunaC, uCielo; void main() { float k = smoothstep(1., .2, length(vQ)); vec3 c = vL < 0. ? vec3(2.6, 1.5, .55) : uLunaC * .55 + uCielo * .8; o = vec4(c * k, 1. - k * .3); }`;
const QUAD = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
/** Lo mojado de los once. */
export class Rastro {
  huellas: T.Mesh; gotas: T.Mesh; private a: Float32Array; private b: Float32Array; private ga: T.InstancedBufferAttribute; private gb: T.InstancedBufferAttribute; private i: number; private n: number; private p: Float32Array; private v: Float32Array; private gp: T.InstancedBufferAttribute; private k = 0; private N: number; private va = false;
  constructor(P: Pintor, private fijos = 12) {
    const u = P.u as any, n = (this.n = calidad.movil ? 110 : 260), N = (this.N = calidad.movil ? 46 : 130); this.i = fijos; this.a = new Float32Array(n * 4); this.b = new Float32Array(n * 4).fill(-99); this.p = new Float32Array(N * 4).fill(-99); this.v = new Float32Array(N * 4); const mez = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor } as const;
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', QUAD.getAttribute('position')); g.setIndex(QUAD.index); this.ga = new T.InstancedBufferAttribute(this.a, 4); this.gb = new T.InstancedBufferAttribute(this.b, 4); this.ga.setUsage(T.DynamicDrawUsage); this.gb.setUsage(T.DynamicDrawUsage); g.setAttribute('a', this.ga); g.setAttribute('b', this.gb); g.instanceCount = n; this.huellas = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_HUE, fragmentShader: F_HUE, ...mez, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uT: u.uT, uLunaC: u.uLunaC, uCielo: u.uCielo, uCam: u.uCam } }));
    const h = new T.InstancedBufferGeometry(); h.setAttribute('position', QUAD.getAttribute('position')); h.setIndex(QUAD.index); this.gp = new T.InstancedBufferAttribute(this.p, 4); this.gp.setUsage(T.DynamicDrawUsage); h.setAttribute('a', this.gp); h.instanceCount = N; this.gotas = new T.Mesh(h, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_GOT, fragmentShader: F_GOT, ...mez, uniforms: { uLunaC: u.uLunaC, uCielo: u.uCielo } })); for (const o of [this.huellas, this.gotas]) { o.frustumCulled = false; o.matrixAutoUpdate = false; }
  }
  /** Una pisada (0), el charco fijo de alguien (1, en su lugar) o el aro de una gota (2). */
  deja(tipo: number, x: number, y: number, z: number, giro: number, ta: number, t: number, dura: number, fijo = -1) { let i = fijo; if (i < 0) { i = this.i; this.i = this.i + 1 >= this.n ? this.fijos : this.i + 1; } this.a.set([x, y, z, giro], i * 4); this.b.set([tipo, ta, t, dura], i * 4); this.va = true; }
  quita(fijo: number) { if (this.b[fijo * 4 + 3] > 0) { this.b[fijo * 4 + 3] = -1; this.va = true; } }
  /** Una gota que se suelta. `calor`: la que salta cuando se le apaga la llama. */
  gota(x: number, y: number, z: number, piso: number, vx = 0, vy = 0, vz = 0, calor = false) { const i = this.k; this.k = (this.k + 1) % this.N; this.p.set([x, y, z, calor ? -0.2 : 0.01], i * 4); this.v.set([vx, vy, vz, piso], i * 4); }
  paso(dt: number, t: number) {
    const p = this.p, v = this.v; for (let i = 0; i < this.N; i++) { const o = i * 4; if (p[o + 1] < -90) continue; v[o + 1] -= 21 * dt; p[o] += v[o] * dt; p[o + 1] += v[o + 1] * dt; p[o + 2] += v[o + 2] * dt; p[o + 3] = (p[o + 3] < 0 ? -1 : 1) * Math.min(1, 0.05 + Math.abs(v[o + 1]) * 0.09); if (p[o + 1] <= v[o + 3] + 0.04) { if (p[o + 3] > 0 && Math.random() < 0.6) this.deja(2, p[o], v[o + 3] + 0.05, p[o + 2], 0, 0.16, t, 0.5); p[o + 1] = -99; } }
    this.gp.needsUpdate = true; if (this.va) { this.ga.needsUpdate = this.gb.needsUpdate = true; this.va = false; }
  }
  suelta() { for (const o of [this.huellas, this.gotas]) { o.parent?.remove(o); o.geometry.dispose(); (o.material as T.Material).dispose(); } }
}
