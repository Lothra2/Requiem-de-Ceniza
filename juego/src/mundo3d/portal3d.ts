// Los portales en el mundo de verdad: el arco de piedra es una pieza más (tira sombra, se moja, se hiela), adentro va la herida con la otra tierra a dos hondos, las llamas del borde lamen por delante y por
// detrás de la piedra, el rosetón arde pegado al terreno y la luz que sale por la boca tira las sombras de las jambas sobre la hierba. El portal del héroe es la misma herida sin arco, con sus vidrios girando.
import * as T from 'three';
import type { Zona, Salida, ObjZ } from '../mundo/zona';
import { puntoSalida } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import { rumboSalida, colorUmbral } from '../mundo/rumbos';
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import type { Luz, Pintor } from './luz';
import { comunes, materia, RUIDO_GLSL, TIPO } from './materia';
import { PPC, PUNTOS_ALTO } from './medidas';
import { NUBE } from './volumen';

const TIERRA = new Set(['paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial']);
export const estiloArco = (tema?: string) => (tema && TIERRA.has(tema) ? tema : 'cementerio');
/** Los arcos de una zona, como piezas del mapa (no tocan las listas del juego). */
export function arcosDe(z: Zona): ObjZ[] { const e = estiloArco((ZONAS[z.id] as any)?.tema), L: ObjZ[] = []; for (const s of z.salidas) { if (s.obj) continue; const [x, y] = puntoSalida(z, s); L.push({ id: 'umbral_arco', v: e, cx: x - 0.5, cy: y - 0.5, hw: 3, hh: 3, bloquea: false, capa: 'umbral' } as any); } return L; }
const lin = (c: number[]) => c.map((v) => Math.pow(v / 255, 2.2)) as [number, number, number];

// ------------------------------------------------------------------ la herida
const CAB = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D;`;
const V_HERIDA = /* glsl */ `${CAB} uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; out vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position.x / ${PPC.toFixed(4)}, -position.y / ${PUNTOS_ALTO.toFixed(4)}, 0., 1.); }`;
/** La boca de antes, blanca y plana. */ const EST = !!(globalThis as any).__portalEstampa;
const F_HERIDA = /* glsl */ `${CAB} in vec2 vP; uniform float uT, uAbre, uVida, uForma, uHay; uniform vec2 uPar, uCorr; uniform vec3 uC; uniform sampler2D uVistas; uniform vec3 uTile; layout(location = 0) out vec4 o;
${RUIDO_GLSL}
const float B4[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.);
vec3 aLin(vec3 c) { return c * c * (c * .305306 + .682171) + c * .012523; }
float ng(vec2 p) { return smoothstep(.12, .88, rn(p / 21.) * .6 + rn(p / 9.8 + 7.) * .4); }
float nf(vec2 p) { return smoothstep(.14, .86, rn(p / 8.) * .5 + rn(p / 4. + 3.) * .32 + rn(p / 2. + 9.) * .18); }
/* distancia al borde en puntos (negativa adentro): la ojiva del arco, o la mandorla del héroe */
float borde(vec2 p) { if (uForma > .5) { float yy = (p.y + 53.) * .56; return max(length(vec2(p.x + 14.5, yy)) - 38.5, length(vec2(p.x - 14.5, yy)) - 38.5) * 1.12; } float u = p.x / 1.414, z = -p.y / 1.2247, zz = z - 45., a = 18.2; float s = zz > 0. ? max(length(vec2(u + a, zz)) - 2. * a, length(vec2(u - a, zz)) - 2. * a) : abs(u) - a; return max(s * 1.34, -z * 1.2 - 1.); }
void main() {
  float an = max(.02, uAbre), t = uT, t1 = t * 9., t2 = t * 46.; vec2 p = floor(vP) + .5; float x = an < 1. ? p.x / an : p.x, y = p.y; float sd0 = borde(vec2(x, y)); if (sd0 > 19.) discard; ivec2 b = ivec2(floor(vP + 512.)) & 3; float tr = (B4[b.y * 4 + b.x] + .5) / 16.;
  float n1 = ng(vec2(x * 1.4 + 300. + t1, y * 1.4 - t1 * 1.7)), sd = sd0 + (n1 - .5) * 4.2;
  if (sd < -1.5) {
    /* adentro: la otra tierra en dos hondos, corrida por donde camina el héroe y por la onda que entra desde el borde */
    float d = -sd, on = sin(d * .42 - t * 4.2) * max(0., 1.9 - d * .07), n2 = nf(vec2(x * 1.2 + 200., y + t1)), q = max(.12, 1. - d / 13.); vec2 dz = vec2((n2 - .5) * 5. * q + on, (n1 - .5) * 5. * q); float bo = max(0., 1. - d / 9.), ve = max(0., ng(vec2(x * 1.9 + 90. - t1, y * .8 + t1 * 2.6)) - .82) * 1.9 * uVida; vec3 c = uC * .05;
    if (uHay > .5) { vec2 w = vec2(x + 44., y + 120.) + dz; vec2 f = clamp(floor(w + uPar), vec2(0.), vec2(87., 127.)), g = clamp(floor(w + uPar * .36), vec2(0.), vec2(87., 127.)); vec4 F = texelFetch(uVistas, ivec2(uTile.xz + f), 0); c = aLin(F.a < .5 ? texelFetch(uVistas, ivec2(uTile.xy + g), 0).rgb : F.rgb) * (1.25 + .6 * uVida); c = mix(c, c * uC * 1.6 + uC * .02, .16); }
    ${EST ? 'float e = clamp(bo * bo * bo * .95 + ve, 0., .94); c = mix(c, uC * (.7 + bo * 1.3), e) + bo * bo * bo * uC * .7;' : 'float ho = smoothstep(1., 15., d), bm = max(0., 1. - d / 5.), e = clamp(bm * bm * .6 + ve * .7, 0., .9); c *= mix(.16, .92, ho) * (1. - .45 * smoothstep(-40., -112., y)); c = mix(c, uC * (.5 + bm * .8), e) + uC * .05 * (1. - ho);'} o = vec4(c, 1.); return;
  }
  if (sd < 1.3) { float w = 1. - abs(sd) / 1.5; o = vec4(${EST ? 'mix(uC * 1.9, vec3(1.9, 1.8, 1.65), .12 + .5 * w * w)' : 'mix(uC * 1.35, vec3(1.5, 1.42, 1.3), .03 + .26 * w * w)'} * (.7 + .4 * uVida), 1.); return; }
  /* afuera: las lenguas del borde, que lamen hacia arriba en cinco colores */
  float ff = nf(vec2(x * 1.25 + 256. + (n1 - .5) * 9., y * .85 + t2)) * 1.42 - sd / (6.5 + 6.5 * uVida) - .34 + (y < -60. ? .1 : 0.); if (ff <= 0.) discard; float q = floor(ff * 9. + tr * .7); if (q < 1. && tr > .55) discard;
  vec3 c = q < 1. ? uC * uC * .3 : q < 2. ? uC * mix(uC, vec3(1.), .4) * .75 : q < 3. ? uC * 1.15 : q < 4. ? uC * 1.7 : mix(uC * 1.9, vec3(1.8), .4); o = vec4(c, 1.);
}`;
/** El rosetón del piso: la tracería, clavada al terreno, que arde en olas desde el medio. */
const V_PISO = /* glsl */ `${CAB} uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec2 uv; out vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const F_PISO = /* glsl */ `${CAB} in vec2 vU; uniform float uT, uVida, uAbre; uniform vec3 uC; layout(location = 0) out vec4 o;
${RUIDO_GLSL}
float li(float d, float w) { return max(0., 1. - abs(d) / w); }
void main() { vec2 p = vU; float r = length(p), th = atan(p.y, p.x); if (r > 1.95) discard; float k = max(max(li(r - 1.84, .062), li(r - 1.5, .056)), li(r - .42, .06)); float q = fract(th / 6.2832 * 8. + 8.5) - .5, lx = q * 6.2832 / 8. * r, h = r - .42;
  if (r > .42 && r < 1.5) { float w = .4 * min(1., h / .36) * (r < 1.02 ? 1. : sqrt(max(0., 1. - ((r - 1.02) / .46) * ((r - 1.02) / .46)))); k = max(k, li(abs(lx) - w, .055)); if (r < .95) k = max(k, li(lx, .036) * .7); k = max(k, li(length(vec2(lx, r - 1.12)) - .13, .05)); }
  if (r > 1.56 && r < 1.79) { float a = th / 6.2832 * 28. + 56., c = fract(a), i = mod(floor(a), 28.), v = (r - 1.56) / .23, g = h12(vec2(i, 71.)); if (abs(c - .5) < .09) k = max(k, .95); if (g < .6 && abs(v - (.3 + g * .6)) < .16 && c > .3 && c < .78) k = max(k, .9); }
  if (r < .3) k = max(k, li(r - .2, .055) * .8); if (k < .2) discard; float ola = max(0., sin(r * 4.2 - uT * 2.6)), gi = .5 + .5 * sin(th * 3. + uT * .8 - r * 2.); float f = k * (.2 + .75 * ola * ola + .22 * gi) * (.35 + .65 * uVida) * uAbre; vec3 c = mix(uC, vec3(1.), max(0., f - .7) * .7) * f * 1.5; o = vec4(c, k * .55); }`;
/** Lo que la herida se traga: motas en espiral, con volumen, que pasan por delante y por detrás. */
const V_MOTAS = /* glsl */ `${CAB} uniform mat4 viewMatrix, projectionMatrix; uniform float uT, uAbre; uniform vec3 uSitio; in vec3 position; in float cual; out float vA; out float vB; float hh(float a) { return fract(sin(a * 127.1 + 3.7) * 43758.5453); }
void main() { float i = cual, z = mod(i, 3.), n = floor(i / 3.), q = fract(uT * (.2 + hh(n) * .2) + hh(n + 9.)) - z * .012, a = n * 2.4 + q * 5.6, R = max(.06, 1.85 - 1.72 * q), pr = (hh(n + 21.) - .5) * 2.6 * (1. - q); vec3 r = vec3(.7071, 0., -.7071), f = vec3(.7071, 0., .7071); vec3 w = uSitio + r * cos(a) * 1.15 * R * uAbre + vec3(0., 2.65 + sin(a) * 2.45 * R, 0.) + f * (.1 + pr); vec3 R1 = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U1 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float ta = (.03 + .016 * hh(n + 4.)) * (1. - z * .25); vA = sin(clamp(q, 0., 1.) * 3.14159) * (1. - z * .32); vB = z; gl_Position = w.y < uSitio.y + .05 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(w + (R1 * position.x + U1 * (position.y * 2. - 1.)) * ta, 1.); }`;
const F_MOTAS = /* glsl */ `${CAB} in float vA, vB; uniform vec3 uC; uniform float uVida; layout(location = 0) out vec4 o; void main() { if (vA < .12) discard; vec3 c = mix(uC * 1.6, vec3(2.4), vB < .5 ? .45 : .08) * vA * (.5 + .5 * uVida); o = vec4(c, 1.); }`;

let VIS: { t: T.Texture; z: Record<string, number>; c: number; f: number } | null = null, pedida = false;
async function vistas() { if (pedida) return; pedida = true; try { const r = new URL('./mov/extra/portales/', document.baseURI).href, [j, q] = await Promise.all([fetch(r + 'vistas.json').then((x) => x.json()), fetch(r + 'vistas.webp').then((x) => x.blob())]); let im: any; try { im = await createImageBitmap(q, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { im = new Image(); im.src = URL.createObjectURL(q); await im.decode(); } const t = new T.Texture(im); t.flipY = false; t.premultiplyAlpha = false; t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; VIS = { t, z: j.z, c: j.c, f: j.f }; } catch { /* sin vistas: la herida va de su color */ } }

const RIZO = (() => { const p = new T.BufferAttribute(new Float32Array([-62, -142, 0, 62, -142, 0, 62, 30, 0, -62, 30, 0]), 3), g = new T.BufferGeometry(); g.setAttribute('position', p); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
/** Los que miran desde adentro de una cueva: pares de ojos que se abren en lo negro, parpadean y se van cuando uno se arrima. */
interface Ojo { u: number; y: number; h: number; t: number; dur: number; ab: number }
interface Portal { id: string; destino: string; x: number; y: number; z: number; c: [number, number, number]; u: Record<string, { value: any }>; o: T.Object3D[]; cerca: number; abre: number; meta: number; sueltas: { m: T.Mesh; x: number; y: number; i: number }[]; obj: any; casa: boolean; sal: Salida | null; prox: number; /** cuánto abierto, si lo manda la vista de cine */ manda?: number; ojos?: Ojo[]; boca?: [number, number, number] }

export class Portales3D {
  L: Portal[] = []; private humo = new T.Group(); private P: Pintor; private heroe: Portal | null = null; private vid: Vidrios | null = null;
  constructor(public M: Mundo3D, P: Pintor) {
    this.P = P; void vistas(); const z = M.z, e = estiloArco((ZONAS[z.id] as any)?.tema);
    for (const s of z.salidas) { if ((s as any).cerrada) continue; /* (una boca cerrada no llama: bocas_selva.ts) */ const [x, y] = puntoSalida(z, s), casa = !!(ZONAS[s.destino] as any)?.casa, p = this.nuevo('s' + s.destino, s.destino, x, y, lin(colorUmbral(ZONAS[s.destino], rumboSalida(z.id, s.destino))), 0, !s.obj, !casa && !(s.obj && (/cueva/.test(s.obj.id) || s.obj.id === 'm3_boca'))); p.sal = s; p.obj = s.obj; p.casa = casa; if (s.obj && !casa && /cueva/.test(s.obj.id)) { p.ojos = []; p.boca = this.bocaDe(s.obj); } if (!s.obj) for (let i = 0; i < 4; i++) { const g = M.pz.suelta1('umbral_dovela|' + e + '_' + i); if (!g) continue; const m = new T.Mesh(g, M.pz.m); (m as any).boundingSphere = new T.Sphere(new T.Vector3(0, 0.7, 0), 1.1); m.userData.lanza = true; m.matrixAutoUpdate = false; M.escena.add(m); const S = [[17, -92], [27, -80], [9, -112], [36, -96]][i]; p.sueltas.push({ m, x: S[0] / PPC, y: (-S[1] - 22) / PUNTOS_ALTO, i }); } this.L.push(p); }
  }
  private nuevo(id: string, destino: string, x: number, z: number, c: [number, number, number], forma: 0 | 1, herida: boolean, piso: boolean): Portal {
    const y = this.M.altura(x, z), u: Record<string, { value: any }> = { uT: comunes.uT, uAbre: { value: 1 }, uVida: { value: 0.5 }, uForma: { value: forma }, uHay: { value: 0 }, uPar: { value: new T.Vector2() }, uCorr: { value: new T.Vector2() }, uC: { value: new T.Color(...c) }, uVistas: { value: null }, uTile: { value: new T.Vector3() }, uSitio: { value: new T.Vector3(x, y, z) } }, o: T.Object3D[] = [];
    if (herida) { const m = new T.Mesh(RIZO, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_HERIDA, fragmentShader: F_HERIDA, uniforms: u, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = Math.PI / 4; m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 1; o.push(m); }
    if (herida) { const n = 26 * 3, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('cual', new T.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1)); g.instanceCount = n; const m = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_MOTAS, fragmentShader: F_MOTAS, uniforms: u, side: T.DoubleSide, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 3; o.push(m); }
    if (piso) { const N = 14, R = 2, po: number[] = [], uv: number[] = [], ix: number[] = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * R - R, b = (j / N) * 2 * R - R; po.push(x + a + 0.03, this.M.altura(x + a, z + b) + 0.045, z + b + 0.03); uv.push(a, b); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; ix.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(po, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_PISO, fragmentShader: F_PISO, uniforms: u, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = 0; o.push(m); }
    if (o.length) this.humo.add(...o); return { id, destino, x, y, z, c, u, o, cerca: 0, abre: 1, meta: 1, sueltas: [], obj: null, casa: false, sal: null, prox: 0 };
  }
  /** Dónde está el hueco de una boca de cueva: por delante de lo negro (la boca mira a la cámara). */
  private bocaDe(o: any): [number, number, number] { const x = o.cx - (o.hw - 1) / 2 + o.hw / 2, z = o.cy - (o.hh - 1) / 2 + o.hh / 2; return [x - 0.42, this.M.altura(x, z), z - 0.42]; }
  /** Los ojos: dos puntos que brillan solos, a la altura de algo agachado. */
  private mira(p: Portal, dt: number, d: number) { const L = p.ojos!, B = p.boca!, M = this.M; if (d > 5.2 && d < 20 && L.length < 3 && Math.random() < dt * 0.55) L.push({ u: (Math.random() - 0.5) * 1.3, y: 0.7 + Math.random() * 1.5, h: Math.random() * 0.4, t: 0, dur: 2.5 + Math.random() * 4, ab: 0 }); for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.t += dt; if (d < 5) o.t = Math.max(o.t, o.dur - 0.12); if (o.t > o.dur) { L.splice(i, 1); continue; } const par = Math.sin(o.t * 3.1 + o.u * 9) > 0.965 || Math.abs((o.t % 2.3) - 1.4) < 0.07, k = Math.min(1, o.t * 5, (o.dur - o.t) * 8) * (par ? 0 : 1); if (k <= 0.05) continue; for (const e of [-1, 1]) { const w = o.u + e * 0.115; M.motas.echa({ x: B[0] + 0.7071 * w - o.h, y: B[1] + o.y, z: B[2] - 0.7071 * w - o.h, dur: Math.max(0.002, dt * 1.5), r: 4.2 * k, g: 2.1 * k, b: 0.35 * k, ta: 0.034, gr: 0, roce: 0, cl: 1, rebota: 0 }); } } }
  entra(p: Pintor) { p.humo.add(this.humo); for (const q of this.L) for (const s of q.sueltas) p.lanzan.push({ o: s.m, m: this.M.pz.m, s: this.M.pz.s, gs: s.m.geometry.userData.sombra, lejos: true }); if (this.vid) p.lanzan.push(this.vid.L); }
  private saca(p: Portal) { for (const o of p.o) { this.humo.remove(o); (o as any).geometry !== RIZO && (o as any).geometry.dispose(); (o as any).material.dispose(); } }
  private vista(p: Portal) { if (!VIS || p.u.uHay.value) return; const i = VIS.z[p.destino] ?? VIS.z[p.destino.split('~')[0]]; if (i === undefined) { p.u.uHay.value = 0; return; } p.u.uVistas.value = VIS.t; const y = Math.floor(i / VIS.c) * 128; p.u.uTile.value.set((i % VIS.c) * 88, y, y + VIS.f * 128); p.u.uHay.value = 1; }
  luces(L: Luz[]) { for (const p of [...this.L, ...(this.heroe ? [this.heroe] : [])]) { const d = Math.hypot(p.x - this.hx, p.z - this.hz); if (d > 26 || p.casa) continue; const k = (0.55 + 0.75 * p.cerca) * p.abre * (0.92 + 0.08 * Math.sin(this.t * 6.3 + p.x)), q = p.obj ? 0.45 : 1; const F = EST || p.obj ? 2.7 : 6.4; if (!EST && !p.obj) L.push({ x: p.x + 2.5, y: p.y + 1.1, z: p.z + 2.5, r: 8.5, c: [p.c[0] * 3.4 * k, p.c[1] * 3.4 * k, p.c[2] * 3.4 * k], baile: 0.6, id: 760 + Math.round(p.x) }); /* (la luz de la otra tierra se derrama por el piso) */ L.push({ x: p.x + (p.obj ? 0.5 : 0.95), y: p.y + (p.obj ? 1.4 : EST ? 2.5 : 1.9), z: p.z + (p.obj ? 0.5 : 0.95), r: p.obj ? 7 : EST ? 11 : 15, c: [p.c[0] * F * k * q + 0.08, p.c[1] * F * k * q + 0.08, p.c[2] * F * k * q + 0.08], sombra: p.obj ? 0 : 4.6 - d * 0.08, baile: 0.5, id: 700 + Math.round(p.x) }); } }
  private hx = 0; private hz = 0; private t = 0;
  paso(dt: number, j: Juego, M: Mundo3D) {
    const H = j.heroe; this.hx = H.x; this.hz = H.y; this.t = comunes.uT.value;
    // el del héroe: se abre de golpe y tiembla
    { const q = j.portal && (j as any).portalZona === M.z.id ? j.portal : null; if (!q && this.heroe) { this.saca(this.heroe); this.heroe = null; if (this.vid) this.vid.L.o.visible = false; } if (q && (!this.heroe || Math.abs(this.heroe.x - q.x) + Math.abs(this.heroe.z - q.y) > 0.1)) { if (this.heroe) this.saca(this.heroe); const d = (q.destino as any) === M.z.id ? Object.keys(ZONAS).find((k) => ZONAS[k].tipo === 'pueblo' && ZONAS[k].acto === ZONAS[M.z.id].acto) ?? String(q.destino) : String(q.destino); this.heroe = this.nuevo('heroe', d, q.x, q.y, lin(colorUmbral(ZONAS[d])), 1, true, true); if (!this.vid) { this.vid = new Vidrios(); M.escena.add(this.vid.L.o); this.P.lanzan.push(this.vid.L); } this.vid.L.o.visible = true; M.poder.onda(q.x, this.heroe.y + 2.4, q.y, 6, 5, 0.5); M.poder.soplo(q.x, q.y, 4, 0.6); } if (q && this.heroe) { const k = Math.min(1, q.t / 0.75); this.heroe.abre = Math.max(0.02, 1 - (1 - k) ** 3 * Math.cos(k * 7)); this.vid!.gira(this.heroe, this.t); } }
    for (const p of [...this.L, ...(this.heroe ? [this.heroe] : [])]) {
      const d = Math.hypot(p.x - H.x, p.z - H.y), ve = d < 34; for (const o of p.o) o.visible = ve; for (const s of p.sueltas) s.m.visible = ve; if (!ve) continue; this.vista(p); p.cerca += (Math.max(0, Math.min(1, (13 - d) / 8)) - p.cerca) * Math.min(1, dt * 3.4); const u = p.u, a = Math.max(-13, Math.min(13, ((H.x - H.y) - (p.x - p.z)) * -0.9)), b = Math.max(-6, Math.min(6, ((H.x + H.y) - (p.x + p.z)) * -0.3)); u.uPar.value.set(a, b); u.uVida.value = 0.45 + 0.55 * p.cerca;
      if (p.sal) { const cerrada = !!p.sal.sello && (H.d.misiones[p.sal.sello] ?? 0) === 0; p.abre = p.manda !== undefined ? p.manda : p.abre + ((cerrada ? 0.1 : 1) - p.abre) * Math.min(1, dt * 3); } u.uAbre.value = p.abre;
      // las dovelas que nunca cayeron
      for (const s of p.sueltas) { const t = this.t, ag = s.i * 2.1, y = Math.sin(t * (0.9 + s.i * 0.17) + ag) * 0.14, x = Math.sin(t * 0.5 + s.i * 1.3) * 0.07, w = s.x + x; E1.set(Math.sin(t * 0.4 + ag) * 0.12, Math.sin(t * 0.31 + ag) * 0.2, Math.sin(t * 0.53 + ag) * 0.1); s.m.matrix.makeRotationFromEuler(E1); s.m.matrix.setPosition(p.x + 0.7071 * w, p.y + s.y + y, p.z - 0.7071 * w); s.m.matrixWorld.copy(s.m.matrix); s.m.matrixWorldNeedsUpdate = false; }
      if (p.ojos) this.mira(p, dt, d);
      // el aliento: la niebla de la otra tierra se derrama por el umbral
      p.prox -= dt; if (p.prox <= 0 && !p.casa && d < 18) { p.prox = 0.7 + Math.random() * 0.7; const q = p.obj && !(window as any).__alientoViejo, w = (Math.random() - 0.5) * (q ? 3 : 1.4); if (q) { // de una boca de cueva: niebla baja y repartida que casi no toma la claridad (amontonada delante de esa luz era una pelota blanca)
          const f = 0.5 + Math.random() * 0.7; M.poder.nubes.echa({ x: p.x + 0.7071 * w + 0.2, y: p.y + 0.12 + Math.random() * 0.2, z: p.z - 0.7071 * w + 0.2, r: 0.45 + Math.random() * 0.4, dur: 3 + Math.random() * 1.6, cl: NUBE.humo, k: 0.1, crece: 1.7, toma: 0.32, vx: 1.5 * f, vz: 1.5 * f, vy: 0.02, lento: 0.6 });
        } else M.poder.nubes.echa({ x: p.x + 0.7071 * w + 0.35, y: p.y + 0.35 + Math.random() * 0.3, z: p.z - 0.7071 * w + 0.35, r: 0.75 + Math.random() * 0.4, dur: 2.6 + Math.random(), cl: NUBE.humo, k: p.obj ? 0.3 : 0.16, crece: 0.8, vx: 0.8, vz: 0.8, vy: 0.05 }); }
    }
  }
  tira() { for (const p of this.L) { this.saca(p); for (const s of p.sueltas) s.m.geometry.dispose(); } if (this.heroe) this.saca(this.heroe); this.vid?.tira(); }
}
const E1 = new T.Euler();

/** Los vidrios del portal del héroe: pedazos de vitral con su plomo, con grueso, que dan vueltas alrededor de la mandorla por delante y por detrás. */
class Vidrios {
  L: { o: T.Mesh; m: T.Material; s: T.Material }; private po: Float32Array; private no: Float32Array; private g = new T.BufferGeometry(); private P: { p: [number, number][]; i: number; c: number[] }[] = [];
  constructor(n = 14) {
    const h = (a: number, b: number) => { let q = (a * 374761393 + b * 668265263) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; }, co: number[] = [], ma: number[] = [], ix: number[] = []; let v = 0; const C = [[214, 38, 34], [40, 74, 190], [236, 158, 40], [34, 138, 74], [150, 44, 168]];
    for (let i = 0; i < n; i++) { const k = i % 3 ? 3 : 4, ta = 0.17 + h(i, 4) * 0.17, p = Array.from({ length: k }, (_, q) => { const w = (q / k) * 6.283 + h(i, q + 20) * 0.7, m = ta * (0.7 + h(i, q + 40) * 0.6); return [Math.cos(w) * m, Math.sin(w) * m] as [number, number]; }), c = C[i % 5]; this.P.push({ p, i, c }); for (const [esc, pl] of [[1, 1], [0.72, 0]] as const) { void esc; for (let q = 0; q < k * 2; q++) { co.push(...(pl ? [22, 18, 22, 255] : [...c, 255])); ma.push(...(pl ? [150, 160, 0, 0] : [18, 0, 200, 88])); } for (let q = 1; q + 1 < k; q++) { ix.push(v, v + q, v + q + 1, v + k, v + k + q + 1, v + k + q); } if (pl) for (let q = 0; q < k; q++) { const w = (q + 1) % k; ix.push(v + q, v + w, v + k + q, v + w, v + k + w, v + k + q); } v += k * 2; } }
    this.po = new Float32Array(v * 3); this.no = new Float32Array(v * 3); this.g.setAttribute('position', new T.BufferAttribute(this.po, 3)); this.g.setAttribute('normal', new T.BufferAttribute(this.no, 3)); this.g.setAttribute('color', new T.BufferAttribute(Uint8Array.from(co), 4, true)); this.g.setAttribute('mat', new T.BufferAttribute(Uint8Array.from(ma), 4, true)); this.g.setIndex(ix); const { m, s } = materia({ color: true, tipo: TIPO.pieza, dos: true }), o = new T.Mesh(this.g, m); o.frustumCulled = false; o.userData.lanza = true; this.L = { o, m, s };
  }
  gira(p: Portal, t: number) {
    let v = 0; const an = Math.max(0.05, p.abre); for (const q of this.P) { const i = q.i, a = (i / this.P.length) * 6.283 + t * (0.2 + (i % 3) * 0.03), R = 1.3 + 0.12 * Math.sin(t * 0.9 + i * 1.7) + (1 - an) * 1.4, X = Math.cos(a) * 1.24 * R, Y = 2.7 + Math.sin(a) * 2.35 * R, F = Math.sin(a * 2 + i) * 0.55; M1.makeRotationFromEuler(E1.set(Math.sin(t * 0.5 + i) * 0.7, Math.PI / 4 + t * (0.5 + (i % 4) * 0.13) + i, t * 0.4 + i * 2)); const N = V1.set(0, 0, 1).applyMatrix4(M1).clone(), cx = p.x + 0.7071 * X + 0.7071 * F, cy = Math.max(p.y + 0.2, p.y + Y), cz = p.z - 0.7071 * X + 0.7071 * F;
      for (const [esc, gr] of [[1, 0.018], [0.72, 0.03]] as const) for (const s of [1, -1]) for (const [x, y] of q.p) { V1.set(x * esc, y * esc, gr * s).applyMatrix4(M1); this.po[v * 3] = cx + V1.x; this.po[v * 3 + 1] = cy + V1.y; this.po[v * 3 + 2] = cz + V1.z; this.no[v * 3] = N.x * s; this.no[v * 3 + 1] = N.y * s; this.no[v * 3 + 2] = N.z * s; v++; } }
    this.g.getAttribute('position').needsUpdate = true; this.g.getAttribute('normal').needsUpdate = true;
  }
  tira() { this.g.dispose(); (this.L.m as any).dispose(); (this.L.s as any).dispose(); }
}
const M1 = new T.Matrix4(), V1 = new T.Vector3();
