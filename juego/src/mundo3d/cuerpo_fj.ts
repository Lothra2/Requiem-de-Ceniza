// Los cuerpos esculpidos de la fragua (.fj, motor/forja) dentro del mundo en 3D: la malla, los huesos y la materia por punto de siempre, pero escrita en las tres láminas de luz.ts. Así los alumbran y los sombrean los fuegos de la sala
// como a todos los demás, y salen con el mismo acabado de pixel. El movimiento lo hace su propia clase (render/jefes3d/<jefe>.ts).
import * as T from 'three';
import { BIBLIOTECA, COMUN, F_RUIDO, type Materia } from '../motor/forja/materia';
import type { CabF, ModeloF } from '../motor/forja/modelo';
import { comunes, TIPO } from './materia';
import type { Lanza } from './luz';

export interface Molde3 { cab: CabF; m: ModeloF; lods: T.BufferGeometry[]; /** los puntos tal cual (32 bytes cada uno), para sacar de ahí brasas y heridas */ v: DataView; n: number }
const PASO = 32;
/** Trae un cuerpo empacado con herramientas/acto3d/abadesa_empaca.mjs (malla liviana, la del teléfono y la de la sombra). */
export async function abrirFj(url: string): Promise<Molde3> {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); let b = await r.arrayBuffer(); { const u = new Uint8Array(b, 0, 2); if (u[0] === 0x1f && u[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  const lj = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lj))) as CabF & { lods: [number, number][] }, o = 4 + lj, n = cab.nv, v = new DataView(b, o, n * PASO), ind = new Uint16Array(b.slice(o + n * PASO, o + n * PASO + cab.ni * 2));
  const P = new Int16Array(n * 4), N = new Int16Array(n * 2), B = new Uint16Array(n * 4), W = new Uint8Array(n * 4), X = new Uint8Array(n * 4), U = new Uint16Array(n * 2); for (let i = 0; i < n; i++) { const e = i * PASO; for (let k = 0; k < 4; k++) { P[i * 4 + k] = v.getInt16(e + k * 2, true); B[i * 4 + k] = v.getUint16(e + 12 + k * 2, true); W[i * 4 + k] = v.getUint8(e + 20 + k); X[i * 4 + k] = v.getUint8(e + 24 + k); } for (let k = 0; k < 2; k++) { N[i * 2 + k] = v.getInt16(e + 8 + k * 2, true); U[i * 2 + k] = v.getUint16(e + 28 + k * 2, true); } }
  const at: Record<string, T.BufferAttribute> = { position: new T.BufferAttribute(P, 4), aN: new T.BufferAttribute(N, 2, true), aB: new T.BufferAttribute(B, 4), aW: new T.BufferAttribute(W, 4, true), aX: new T.BufferAttribute(X, 4, true), aU: new T.BufferAttribute(U, 2, true) };
  const lods = cab.lods.map(([a, c]) => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(new T.BufferAttribute(ind.subarray(a, a + c), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 9); return g; }); return { cab, m: { cab, vert: new Uint8Array(b, o, n * PASO), ind: new Uint32Array(0) }, lods, v, n };
}

/** El ruido de la fragua en la tarjeta de este mundo: un cubo de 64 con sus tamaños (de lejos lo fino se empareja solo, sin puntitos que titilan). Uno por tarjeta. */
const ruidos = new WeakMap<T.WebGLRenderer, T.WebGL3DRenderTarget>();
export function ruidoFragua(r: T.WebGLRenderer): T.Texture {
  let c = ruidos.get(r); if (c) return c.texture; const L = 64; c = new T.WebGL3DRenderTarget(L, L, L, { format: T.RGBAFormat, type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, depthBuffer: false, generateMipmaps: false }); const x = c.texture; x.wrapS = x.wrapT = T.RepeatWrapping; (x as any).wrapR = T.RepeatWrapping;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const u = { uZ: { value: 0 } }, m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'in vec3 position; void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: F_RUIDO.replace(/^#version 300 es\s*/, ''), uniforms: u, depthTest: false, depthWrite: false }), q = new T.Mesh(g, m), e = new T.Scene(), k = new T.Camera(); q.frustumCulled = false; e.add(q);
  const t0 = r.getRenderTarget(); for (let z = 0; z < L; z++) { u.uZ.value = z / L; r.setRenderTarget(c, z); r.render(e, k); } r.setRenderTarget(t0); g.dispose(); m.dispose(); const gl = r.getContext() as WebGL2RenderingContext, t = (r.properties.get(x) as any).__webglTexture; r.state.activeTexture(gl.TEXTURE0); r.state.bindTexture(gl.TEXTURE_3D, t); gl.generateMipmap(gl.TEXTURE_3D); r.state.unbindTexture(); ruidos.set(r, c); return x;
}

/** ¿Conviene dibujar una vez, vacío, lo que recién se va a usar en la pelea? La tarjeta termina de armar cada programa la primera vez que lo dibuja: si no, el tirón caía en el primer ataque. Sin tarjeta de verdad no: ahí armar cada uno tarda segundos (`__calienta3d` lo fuerza). */
export const calienta3d = (r: T.WebGLRenderer): boolean => { const f = (globalThis as any).__calienta3d; if (f !== undefined) return !!f; const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return !/swiftshader|llvmpipe|software/i.test(String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '')); };

const VERT = (sombra: boolean) => /* glsl */ `precision highp float; precision highp int; uniform highp sampler2D uHu; uniform vec4 uC, uUv, uDonde; /* de los puntos: su centro y su medio lado; de la tela: desde y cuánto; el piso y cuántas celdas mide un metro */ uniform mat4 viewMatrix, projectionMatrix; uniform float uTapa, uParte; uniform mat4 uMitad[2];
in vec4 position, aB, aW, aX; in vec2 aN, aU; ${sombra ? 'vec3 vN;' : 'out vec3 vN;'} out vec3 vW, vR; out vec2 vU; out vec4 vX; out float vLado; flat out int vM;
void main() { vec3 p = position.xyz / 32767. * uC.w + uC.xyz, n = vec3(aN, 1. - abs(aN.x) - abs(aN.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x >= 0. ? 1. : -1., n.y >= 0. ? 1. : -1.); n = normalize(n); vM = int(position.w + .5); vR = p; vU = aU * uUv.zw + uUv.xy; vX = aX; vLado = 1.;
  vec4 a = vec4(0.), b = a, c = a, q = vec4(p, 1.); float s = 0.; for (int i = 0; i < 4; i++) { if (aW[i] < .002) continue; int x = int(aB[i] + .5) * 3; s += aW[i]; a += aW[i] * texelFetch(uHu, ivec2(x, 0), 0); b += aW[i] * texelFetch(uHu, ivec2(x + 1, 0), 0); c += aW[i] * texelFetch(uHu, ivec2(x + 2, 0), 0); } s = 1. / max(s, .001); a *= s; b *= s; c *= s; vec3 w = vec3(dot(a, q), dot(b, q), dot(c, q)), v = vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n));
  /* la máscara que se parte: cada mitad cae por su cuenta */
  if (uParte > .5 && vM == 1) { float cor = .0034 + .152 * vU.y + .004 * sin(vU.y * 90.); vLado = vU.x > cor ? 1. : -1.; mat4 k = uMitad[vLado > 0. ? 1 : 0]; w = (k * q).xyz; v = mat3(k) * n; }
  vW = vec3(w.x, w.z, w.y) * uDonde.y + vec3(0., uDonde.x, 0.); vN = vec3(v.x, v.z, v.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); ${sombra ? 'if (uTapa > .5) gl_Position = vec4(2., 2., 2., 1.);' : ''} }`;
const CABEZA = (q: Materia) => /* glsl */ `${COMUN}in vec3 vW, vR; in vec2 vU; in vec4 vX; in float vLado; flat in int vM; uniform float uDes, uParte; uniform vec2 uZs;
float falta(int m, vec3 R, vec2 u, vec4 x) { ${q.falta ?? 'return 1.0;'} }
/* cuánto falta para que se la coma la brasa (de abajo hacia arriba); la porcelana, el hierro y la cera no arden */
float comida(int m, vec3 R) { float n = ru(R * .9).r * .7 + ru(R * 3.4).r * .3; return uDes * 1.9 - .45 - (R.z - uZs.x) * uZs.y * .86 + (n - .5) * 1.1; }
`;
/** El pincel: la misma materia de la fragua, repartida en las tres láminas. */
const FRAG = (q: Materia, lejos: string) => /* glsl */ `${CABEZA(q)}struct Sup { vec3 c; float a, m; vec3 e; float v, s, h; };
uniform float uFuria, uCalor, uAbierta, uManto, uLuzK, uTono[8]; uniform vec4 uBano, uOjo, uDonde, uGolpes[8], uVent; /* la ventana: el héroe (punto del dibujo y su hondura) y qué tan abierta */ in vec3 vN; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${BIBLIOTECA}${q.mas ?? ''}
Sup materia(int m, vec3 R, vec2 u, vec4 x, vec3 N, float cer) { Sup s; s.c = vec3(.2); s.a = .7; s.m = 0.; s.e = vec3(0.); s.v = 0.; s.s = 0.; s.h = 0.; ${q.hace} return s; }
vec3 bache(vec3 P, vec3 N, float h) { vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, N), b = cross(N, dx); float d = dot(dx, a); vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * N - g + 1e-9); }
void main() { if (abs(vLado) < .97 || falta(vM, vR, vU, vX) < 0.) discard;
  /* si tapa al héroe se le abre un hueco tramado, igual que a los muros y los árboles */
  if (uVent.w > 0.) { vec2 iso = vec2((vW.x - vW.z) * 16., (vW.x + vW.z) * 8. - vW.y * 19.5959), e = (iso - uVent.xy) / vec2(29., 54.); float r = dot(e, e); if (r < 1. && dot(vW, vec3(.61237, .5, .61237)) > uVent.z + .7) { ivec2 q = ivec2(floor(iso)) & 3; float B = float((q.x ^ q.y) & 1) * .5 + float(((q.x >> 1) ^ (q.y >> 1)) & 1) * .125 + float(q.y & 1) * .25 + float((q.y >> 1) & 1) * .0625 + .03; if (B < uVent.w * smoothstep(1., .5, r)) discard; } }
  vec3 V = uOjo.w > .5 ? normalize(uOjo.xyz - vW) : vec3(.61237, .5, .61237), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float de = 0.; bool arde = vM != 1 && (vM < 4 || vM > 6); if (uDes > 0. && arde) { float z = comida(vM, vR); if (z > 0.) discard; de = exp(z * 16.); }
  float px = length(fwidth(vR)), cer = sm(.0016, .0005, px); Sup s = materia(vM, vR, vU, vX, N, cer); s.c *= uTono[vM]; ${lejos} float fh = sm(.02, .003, px); vec3 M = normalize(mix(N, bache(vW, N, s.h * uDonde.y), fh * .95 + .05)); if (dot(M, V) < .02) M = normalize(M + V * (.03 - dot(M, V)));
  float bo = 1. - max(dot(M, V), 0.);
  /* donde le pegaron: se abre al rojo y se va apagando */
  for (int i = 0; i < 8; i++) { float k = uGolpes[i].w; if (k <= 0.) continue; float r = length(vR - uGolpes[i].xyz), n = ru(vR * 5. + float(i) * .37).r, f = sm(.15, .02, r + (n - .5) * .11); s.e += brasa(f * k * 1.5) ; s.c *= 1. - .8 * f * min(1., k * 1.5 + .35); }
  /* el manto de brasa que se echa encima, y el filo de oro cuando queda abierta */
  if (uManto > 0.) { float n = ru(vec3(vR.xy * 1.6, vR.z * .8 - uT * .55)).r, f = sm(.5, .72, n + bo * .16) * uManto; s.e += brasa(f * .66) + vec3(1., .3, .05) * bo * bo * uManto * .5; }
  if (uAbierta > 0.) { float f = sm(.64, .97, 1. - max(dot(N, V), 0.)); s.e += vec3(1., .66, .24) * f * uAbierta * (.7 + .3 * sin(uT * 9.)); }
  s.e = s.e * uLuzK + brasa(de * 1.4); s.c *= 1. - de; s.e += uBano.rgb * uBano.a * (.07 + 1.5 * bo * bo * bo); /* (el golpe le enciende el canto: parejo la dejaba como de papel) */
  /* una sola lámina de color: lo que brilla solo pone el suyo, tan oscuro como se pueda (si no, las luces de la sala lo alumbrarían como si fuera claro) */
  float E = max(s.e.r, max(s.e.g, s.e.b)), k = E / (E + .16); vec3 c = mix(s.c, s.e / max(E, 1e-4) * clamp(E * .22, .035, 1.), k); float mx = max(c.r, max(c.g, c.b)); g0 = vec4(pow(clamp(c, 0., 1.), vec3(.4545)), clamp(s.a, .06, 1.)); g1 = vec4(M * .5 + .5, mix(1., vX.y, .92)); g2 = vec4(s.m, min(1., s.s * .5), clamp(E / (7. * mx / (1. + mx * .75) + .01), 0., 1.), ${TIPO.cuerpo}. / 255.); }`;
const FRAG_SOMBRA = (q: Materia) => /* glsl */ `${CABEZA(q)}out vec4 o; void main() { if (abs(vLado) < .97 || falta(vM, vR, vU, vX) < 0.) discard; if (uDes > 0. && vM != 1 && (vM < 4 || vM > 6) && comida(vM, vR) > 0.) discard; o = vec4(1.); }`;

/** Un cuerpo de la fragua puesto en el mundo: `sube(H)` le lleva los huesos (metros del plano del juego, Z para arriba) y `piso` es la altura de donde está parado. */
export class CuerpoFj {
  o: T.Mesh; L: Lanza; u: Record<string, { value: any }>; esf = new T.Sphere(new T.Vector3(), 9); private th: T.DataTexture;
  constructor(public md: Molde3, q: Materia, H: Float32Array, ruido: T.Texture, lod: number, porMetro: number, /** lo que hay que agrandar para que se lea a la escala del juego (GLSL; px: metros por punto) */ lejos = '') {
    const c = md.cab; this.th = new T.DataTexture(H as any, H.length / 4, 1, T.RGBAFormat, T.FloatType); this.th.minFilter = this.th.magFilter = T.NearestFilter; this.th.needsUpdate = true;
    this.u = { uT: comunes.uT, uOjo: comunes.uOjo, tRu: { value: ruido }, tGr: { value: ruido }, uHuella: { value: 0.0125 }, uJ: { value: 0 }, uHu: { value: this.th }, uC: { value: new T.Vector4(c.c[0], c.c[1], c.c[2], c.e) }, uUv: { value: new T.Vector4(c.ua[0], c.ua[1], c.ue[0], c.ue[1]) }, uZs: { value: new T.Vector2(c.zz?.[0] ?? 0, 1 / Math.max(0.1, (c.zz?.[1] ?? 2) - (c.zz?.[0] ?? 0))) }, uDonde: { value: new T.Vector4(0, porMetro, 0, 0) }, uTapa: { value: 0 }, uParte: { value: 0 }, uMitad: { value: [new T.Matrix4(), new T.Matrix4()] }, uDes: { value: 0 }, uFuria: { value: 0 }, uCalor: { value: 0 }, uAbierta: { value: 0 }, uManto: { value: 0 }, uLuzK: { value: 1 }, uTono: { value: [1, 1, 1, 1, 1, 1, 1, 1] }, uBano: { value: new T.Vector4(1, 0.8, 0.6, 0) }, uVent: { value: new T.Vector4(0, 0, 0, 0) }, uGolpes: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0)) } };
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT(false), fragmentShader: FRAG(q, lejos), uniforms: this.u, side: T.DoubleSide }), s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT(true), fragmentShader: FRAG_SOMBRA(q), uniforms: this.u, side: T.DoubleSide, colorWrite: false });
    this.o = new T.Mesh(md.lods[lod], m); this.o.matrixAutoUpdate = false; (this.o as any).boundingSphere = this.esf; this.L = { o: this.o, m, s, gs: md.lods[md.lods.length - 1], esf: this.esf } as Lanza;
  }
  sube(x: number, y: number, z: number, r: number) { this.th.needsUpdate = true; this.esf.center.set(x, y, z); this.esf.radius = r; }
  /** Su propia luz no la tapa ella misma (el gancho `sin` de la luz, luz.ts). */
  sinSombra = (si: boolean) => { this.u.uTapa.value = si ? 1 : 0; (this.L.s as T.RawShaderMaterial).uniformsNeedUpdate = true; };
  tira() { this.th.dispose(); (this.o.material as T.Material).dispose(); (this.L.s as T.Material).dispose(); }
}
