// De qué están hechas las trampas de la cazadora (y el aire que corta su lanza): el cepo de dientes, su cadena y su estaca, el palo de roble con espiras de cobre, el cántaro de brasas, la varilla y las hojas que tapan todo.
// · `Molde`: una forma y sus copias, en las mismas láminas que el resto del mundo (reciben la luz, tiran sombra, se mojan). Todas comparten un material: un solo programa, armado en la carga.
// · `Suelos`: la tierra removida y lo que arde debajo, un parche apoyado en el relieve de cada lugar. Oscurece y se agrieta, nunca dibuja un borde redondo.
// · `Agujas`: el tajo de aire, una lanza hueca que avanza, se abre y se deshace.
// Las usa poderes_cazadora3d_b.ts. Medidas en celdas (2,19 por metro): el cepo abierto mide medio metro, el palo un metro diez.
import * as T from 'three';
import { calidad, type Lanza } from './luz';
import { comunes, mojado, RUIDO_GLSL, TIPO } from './materia';
import type { Mundo3D } from './escena3d';
import { BRASA, COMUN, Copias, pintorDe, QIX, QUAD, Talla, uFino, type V3 } from './poderes_alquimista3d_b';

const TAU = Math.PI * 2;
/** De qué es cada cara. */
const H = 1, HP = 2, RO = 3, CO = 4, BA = 5, BR = 6, HI = 7, HO = 8, CU = 9;
/** El color de la tierra de este lugar: lo que se le pega a lo enterrado. */ export const uSuelo = { value: new T.Vector3(0.12, 0.09, 0.06) };

// ------------------------------------------------------------------ las formas
export type Forma = 'base' | 'quijada' | 'eslabon' | 'estaca' | 'hoja' | 'cantaro' | 'palo' | 'varilla';
/** Un alambre que sube dando vueltas: de `y0` a `y1`, `v` vueltas, del radio `r0` al `r1`. */
function espira(t: Talla, y0: number, y1: number, v: number, r0: number, r1: number, g: number, paso: number, lados: number) { const n = Math.round(v * paso); let a: V3 | null = null; for (let i = 0; i <= n; i++) { const u = i / n, w = u * v * TAU, r = r0 + (r1 - r0) * u, p: V3 = [Math.cos(w) * r, y0 + (y1 - y0) * u, Math.sin(w) * r]; if (a) t.palo(a, p, g, g, CO, lados, false); a = p; } }
function forma(k: Forma): Talla {
  const t = new Talla(), m = calidad.movil, s = m ? 5 : 7;
  if (k === 'base') { /* el piso del cepo: la cruz, el plato que dispara y los dos muelles de hoja */
    t.palo([-0.62, 0.03, 0], [0.62, 0.03, 0], 0.045, 0.045, H, 4).palo([0, 0.025, -0.24], [0, 0.025, 0.24], 0.034, 0.034, H, 4).torno([[0, 0.05, H], [0.16, 0.05, H], [0.19, 0.068, HP], [0.17, 0.092, H], [0, 0.08, H]], m ? 7 : 10);
    for (const l of [-1, 1]) { t.palo([l * 0.5, 0.02, 0], [l * 0.5, 0.15, 0], 0.042, 0.034, H, 5); for (const w of [-1, 1]) t.palo([l * 0.46, 0.06, w * 0.085], [l * 0.88, 0.05, w * 0.035], 0.034, 0.045, H, 4); t.palo([l * 0.9, 0.05, 0.075], [l * 0.9, 0.05, -0.075], 0.05, 0.05, H, 5); } return t;
  }
  if (k === 'quijada') { /* medio aro de hierro: abierto, acostado hacia +z con los dientes para arriba. La bisagra, el eje x */
    const n = m ? 7 : 11, p = (a: number, r = 0.5): V3 => [Math.cos(a) * r, 0, Math.sin(a) * r]; for (let i = 0; i < n; i++) { const u = (Math.PI * i) / n, w = (Math.PI * (i + 1)) / n; t.palo(p(u), p(w), 0.062, 0.062, H, 4, false).palo([p(u, 0.475)[0], 0.05, p(u, 0.475)[2]], [p(w, 0.475)[0], 0.05, p(w, 0.475)[2]], 0.032, 0.032, HP, 3, false); } /* (el canto de adentro, pulido de tanto cerrar) */
    for (let i = 0; i < 6; i++) { const a = (Math.PI * (i + 0.5)) / 6, b = p(a), c = p(a, 0.42), l = 0.27 + 0.07 * (i % 2); t.palo([b[0], 0.02, b[2]], [(b[0] + c[0]) / 2, l, (b[2] + c[2]) / 2], 0.082, 0, HP, 4, false); } return t;
  }
  if (k === 'eslabon') { const n = 7, p = (i: number): V3 => { const a = (i / n) * TAU; return [Math.cos(a) * 0.04, Math.sin(a) * 0.088, 0]; }; for (let i = 0; i < n; i++) t.palo(p(i), p(i + 1), 0.0155, 0.0155, H, 3, false); return t; }
  if (k === 'estaca') { t.palo([0, -0.5, 0], [0, 0.16, 0], 0.03, 0.045, H, 5).palo([0, 0.13, 0], [0, 0.19, 0], 0.075, 0.07, H, 6); const n = 7; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; t.palo([0.05 + Math.cos(a) * 0.07, 0.08 + Math.sin(a) * 0.07, 0], [0.05 + Math.cos(b) * 0.07, 0.08 + Math.sin(b) * 0.07, 0], 0.016, 0.016, H, 3, false); } return t; }
  if (k === 'hoja') { /* una hoja seca: el nervio arqueado y las dos mitades levantadas */ const n = 4, c = (i: number): V3 => { const u = i / n; return [(u - 0.5) * 0.34, 0.05 * Math.sin(u * Math.PI), 0.02 * Math.sin(u * 5)]; }, w = (i: number) => 0.082 * Math.pow(Math.sin((0.06 + 0.94 * (i / n)) * Math.PI), 0.7); for (let i = 0; i < n; i++) for (const l of [-1, 1]) { const a = c(i), b = c(i + 1), e = (q: V3, r: number): V3 => [q[0] - 0.02, q[1] + r * 0.45, q[2] + l * r]; if (l > 0) t.cuad(a, e(a, w(i)), e(b, i + 1 === n ? 0.004 : w(i + 1)), b, HO); else t.cuad(a, b, e(b, i + 1 === n ? 0.004 : w(i + 1)), e(a, w(i)), HO); } t.palo([-0.17, 0, 0], [-0.25, 0.03, 0.02], 0.007, 0.005, HO, 3, false); return t; }
  if (k === 'cantaro') { /* enterrado hasta el cuello. Adentro, las brasas */ t.torno([[0, -0.78, BA], [0.2, -0.76, BA], [0.35, -0.56, BA], [0.38, -0.36, BA], [0.3, -0.12, BA], [0.17, 0, BA], [0.145, 0.09, BA], [0.17, 0.17, BA], [0.225, 0.2, BA], [0.205, 0.245, BA], [0.14, 0.215, BA], [0.125, 0.13, BA], [0, 0.125, BR]], m ? 8 : 12).torno([[0.14, 0.05, HI], [0.178, 0.065, HI], [0.178, 0.1, HI], [0.14, 0.115, HI]], m ? 7 : 10); for (let i = 0; i < 5; i++) { const a = i * 2.4, r = 0.05 + 0.02 * (i % 2); t.bola(Math.cos(a) * r, 0.15, Math.sin(a) * r, 0.045, BR, 0.8, 5); } t.palo([0.17, 0.08, 0.03], [0.24, -0.02, 0.08], 0.016, 0.01, HI, 3, false).palo([0.17, 0.08, 0], [0.26, 0, -0.03], 0.016, 0.01, HI, 3, false); return t; }
  if (k === 'varilla') { t.palo([0, -0.35, 0], [0, 0.56, 0], 0.045, 0.036, CO, s).bola(0, 0.68, 0, 0.115, CO, 1, s + 1); espira(t, 0.08, 0.5, 3.5, 0.13, 0.095, 0.024, m ? 7 : 10, m ? 3 : 4); t.torno([[0.045, 0.02, HI], [0.075, 0.03, HI], [0.075, 0.07, HI], [0.045, 0.08, HI]], 6); return t; }
  /* el palo: roble con corteza, dos argollas, la espira que sube y la bola con sus cuatro púas */
  t.palo([0, -0.75, 0], [0, 0.45, 0], 0.085, 0.105, RO, s).palo([0, 0.45, 0], [0, 1.9, 0], 0.105, 0.075, RO, s); for (const [y, r] of [[0.46, 0.128], [1.88, 0.1]] as const) t.torno([[r - 0.03, y - 0.05, H], [r, y - 0.035, HP], [r, y + 0.035, H], [r - 0.03, y + 0.05, H]], s + 1);
  espira(t, 0.62, 1.78, 6, 0.215, 0.15, 0.033, m ? 7 : 11, m ? 3 : 5); t.palo([0, 1.9, 0], [0, 2.14, 0], 0.042, 0.036, CO, s).bola(0, 2.28, 0, 0.17, CO, 1, m ? 7 : 11).palo([0.13, 1.78, 0], [0.02, 2.1, 0], 0.02, 0.016, CO, 4, false);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4, c = Math.cos(a), q = Math.sin(a); t.palo([c * 0.03, 2.08, q * 0.03], [c * 0.24, 2.3, q * 0.24], 0.018, 0.014, CO, 4, false).palo([c * 0.24, 2.3, q * 0.24], [c * 0.22, 2.5, q * 0.22], 0.014, 0, CO, 4, false); }
  t.torno([[0.1, 0.53, HI], [0.135, 0.54, HI], [0.135, 0.585, HI], [0.1, 0.595, HI]], s).palo([0.12, 0.56, 0.03], [0.2, 0.34, 0.07], 0.017, 0.01, HI, 3, false).palo([0.12, 0.56, 0], [0.17, 0.38, -0.04], 0.017, 0.01, HI, 3, false); t.palo([-0.02, 0.2, -0.24], [0.02, 0.26, 0.24], 0.032, 0.028, RO, 4).torno([[0.1, 0.19, CU], [0.125, 0.2, CU], [0.12, 0.27, CU], [0.1, 0.28, CU]], s); return t;
}

// ------------------------------------------------------------------ el material
const V_MOLDE = /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; in vec3 position, normal; in float aM; in vec4 iP, iQ, iE, iV; /* dónde y su semilla; el giro; tamaño y tono; calor, carga, tierra pegada y cuánto se ve */ out vec3 vN, vW, vL; flat out int vM; flat out vec4 vV; flat out float vS, vT;
vec3 gira(vec4 q, vec3 v) { vec3 t = 2. * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
void main() { vL = position; vN = gira(iQ, normal / max(iE.xyz, vec3(1e-3))); vW = iP.xyz + gira(iQ, position * iE.xyz); vM = int(aM + .5); vV = iV; vS = iP.w; vT = iE.w; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const F_MOLDE = /* glsl */ `precision highp float; precision highp int; in vec3 vN, vW, vL; flat in int vM; flat in vec4 vV; flat in float vS, vT; uniform float uT, uMojado; uniform vec3 uSuelo; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
${RUIDO_GLSL}
void main() { vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; if (vV.w < 1. && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) > vV.w) discard;
  vec3 q = vL + vS * 7.; float r = rn3(q * 23.) * .6 + rn3(q * 61.) * .4, g = rn3(q * 7.); vec3 c; float asp = .7, met = 0., pasa = 0., br = 0.; bool hie = vM == 1 || vM == 2;
  if (hie) { c = vM == 1 ? mix(vec3(.1, .104, .116), vec3(.33, .335, .35), r) : mix(vec3(.5, .49, .49), vec3(.96, .94, .9), r); float o = smoothstep(.5, .74, g) * (vM == 1 ? .6 : .06); c = mix(c, mix(vec3(.17, .06, .024), vec3(.42, .18, .07), r), o); met = mix(vM == 1 ? .42 : .55, .1, o); asp = mix(vM == 1 ? .48 : .25, .85, o); }
  else if (vM == 3) { float f = rn(vec2(vL.y * 5. + vS * 9., atan(vL.z, vL.x) * 4.)); c = mix(vec3(.1, .062, .036), vec3(.4, .27, .16), f * .65 + r * .35) * (.72 + .45 * smoothstep(.3, .62, f)); asp = .84; }
  else if (vM == 4) { c = mix(vec3(.36, .12, .046), vec3(1., .52, .26), r); c = mix(c, vec3(.08, .29, .21), smoothstep(.6, .84, g) * .55); met = .5; asp = .25; }
  else if (vM == 5) { float f = sin(vL.y * 74. + g * 3.) * .5 + .5; c = mix(vec3(.19, .085, .05), vec3(.56, .29, .17), r * .6 + f * .4); asp = .82; }
  else if (vM == 6) { float v = smoothstep(.5, .16, rn3(vL * 19. + vec3(0., uT * .35, 0.))), h = clamp(vV.x * (.5 + .7 * v), 0., 1.); c = mix(vec3(.045, .026, .02), h > .8 ? vec3(1., .74, .3) : h > .45 ? vec3(1., .4, .07) : vec3(.62, .09, .016), smoothstep(.06, .36, h)); br = h * .8; asp = .9; }
  else if (vM == 7) { c = mix(vec3(.34, .035, .022), vec3(.72, .11, .06), r); asp = .85; pasa = .15; }
  else if (vM == 8) { float ner = smoothstep(.014, .0, abs(vL.z - .02 * sin((vL.x / .34 + .5) * 5.))), ve = smoothstep(.75, 1., sin((abs(vL.z) * 1.1 + vL.x) * 105.) * .5 + .5); c = vT < .45 ? mix(vec3(.3, .16, .055), vec3(.62, .39, .14), r) : vT < .8 ? mix(vec3(.24, .065, .028), vec3(.5, .17, .06), r) : mix(vec3(.1, .1, .035), vec3(.27, .27, .1), r); c = mix(c, c * 1.5 + .03, max(ner, ve * .4)); asp = .88; pasa = .5; }
  else { c = mix(vec3(.1, .07, .045), vec3(.42, .32, .21), step(.45, fract(vL.y * 46. + vL.x * 9.)) * .6 + r * .4); asp = .9; }
  if (vV.z > 0. && vM != 6) { float t = smoothstep(.62, .3, rn3(vW * 5.3 + 3.) + (.4 - .55 * vV.z) + .1 * n.y); c = mix(c, uSuelo * (.55 + .8 * r), t * .92); asp = mix(asp, .95, t); met *= 1. - t; }
  if (vV.x > 0. && (hie || vM == 4)) { float k = clamp(vV.x * (.75 + .5 * g) * (1. - .8 * vV.y), 0., 1.); c = mix(c, k > .78 ? vec3(1., .66, .24) : k > .45 ? vec3(1., .33, .045) : vec3(.6, .07, .014), smoothstep(.05, .5, k)); br = max(br, k * .55); } /* al rojo */
  if (vV.y > 0. && (hie || vM == 4)) { float w = smoothstep(.55, 1., fract(vL.y * .8 - uT * 2.6 + vS)) , k = smoothstep(.2, .85, vV.y * (.35 + w)); c = mix(c, k > .7 ? vec3(.62, .76, 1.) : vec3(.24, .4, .9), k * .85); br = max(br, k * .42); } /* la carga que sube por el cobre */
  float L = uMojado * (.45 + .55 * smoothstep(-.2, .7, n.y)); c *= 1. - .28 * L * asp; asp = mix(asp, asp * .45 + .05, L * .85); g0 = vec4(c, asp); g1 = vec4(n * .5 + .5, 1.); g2 = vec4(met, pasa, clamp(br, 0., 1.), ${TIPO.pieza}. / 255.); }`;
const S_MOLDE = 'precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 iP, iQ, iE; vec3 gira(vec4 q, vec3 v) { vec3 t = 2. * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); } void main() { gl_Position = projectionMatrix * viewMatrix * vec4(iP.xyz + gira(iQ, position * iE.xyz), 1.); }';
export interface OpMolde { /** de qué tono (las hojas) */ tono?: number; calor?: number; carga?: number; tierra?: number; al?: number; sem?: number }
/** Una forma y sus copias de este cuadro: una llamada, y otra para su sombra. */
export class Molde {
  malla: T.Mesh; L: Lanza; private c: Copias; private esf = new T.Sphere(); private a = new T.Vector3(); private b = new T.Vector3(); private al = 1;
  constructor(k: Forma, tope: number, m: T.Material, s: T.Material) { const t = forma(k), g = (this.c = new Copias(tope, ['iP', 'iQ', 'iE', 'iV'])).g; g.setAttribute('position', new T.BufferAttribute(new Float32Array(t.P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(t.N), 3)); g.setAttribute('aM', new T.BufferAttribute(new Float32Array(t.A), 1)); for (const v of t.P) this.al = Math.max(this.al, Math.abs(v)); this.malla = new T.Mesh(g, m); this.malla.frustumCulled = false; this.malla.visible = false; this.malla.userData.lanza = true; this.L = { o: this.malla, m, s, esf: this.esf }; }
  empieza() { this.c.n = 0; this.a.setScalar(1e9); this.b.setScalar(-1e9); }
  pon(x: number, y: number, z: number, q: T.Quaternion, e: number, op: OpMolde = {}) { const c = this.c; if (c.n >= c.tope) return; const o = c.n++ * 4, [P, Q, E, V] = c.A.map((k) => k.array as Float32Array), r = this.al * e, a = this.a, b = this.b; P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = op.sem ?? 0.3; Q[o] = q.x; Q[o + 1] = q.y; Q[o + 2] = q.z; Q[o + 3] = q.w; E[o] = E[o + 1] = E[o + 2] = e; E[o + 3] = op.tono ?? 0; V[o] = op.calor ?? 0; V[o + 1] = op.carga ?? 0; V[o + 2] = op.tierra ?? 0; V[o + 3] = op.al ?? 1; a.set(Math.min(a.x, x - r), Math.min(a.y, y - r), Math.min(a.z, z - r)); b.set(Math.max(b.x, x + r), Math.max(b.y, y + r), Math.max(b.z, z + r)); }
  termina() { this.c.sube(this.malla); if (this.c.n) { this.esf.center.addVectors(this.a, this.b).multiplyScalar(0.5); this.esf.radius = this.a.distanceTo(this.b) * 0.5 + 0.3; } }
  tira() { this.malla.parent?.remove(this.malla); this.c.g.dispose(); }
}
/** Todas las formas, talladas una vez, con su único material. */
export class Hierros {
  m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_MOLDE, fragmentShader: F_MOLDE, uniforms: { uT: comunes.uT, uMojado: mojado, uSuelo }, side: T.DoubleSide }); s = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: S_MOLDE, fragmentShader: 'precision highp float; out vec4 o; void main() { o = vec4(1.); }', side: T.DoubleSide, colorWrite: false }); F = {} as Record<Forma, Molde>; L: Molde[];
  constructor() { const k = calidad.movil ? 0.6 : 1, n: Record<Forma, number> = { base: 12, quijada: 40, eslabon: 130, estaca: 12, hoja: 130, cantaro: 20, palo: 6, varilla: 12 }; for (const f in n) this.F[f as Forma] = new Molde(f as Forma, Math.ceil(n[f as Forma] * k), this.m, this.s); this.L = Object.values(this.F); }
  tira() { for (const q of this.L) q.tira(); this.m.dispose(); this.s.dispose(); }
}

// ------------------------------------------------------------------ la tierra removida y lo que arde debajo
const ANI = 5, GAJ = 15, VER = 1 + ANI * GAJ;
const V_SUELO = (n: number) => /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; uniform vec4 uS[${n}]; in vec3 position; in vec3 aQ; out vec2 vQ; flat out vec4 vS; flat out float vI; void main() { int i = int(aQ.z + .5); vS = uS[i]; vI = aQ.z; vQ = aQ.xy; vec3 F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]); gl_Position = vS.w <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(position + F * .05, 1.); }`;
const F_SUELO = /* glsl */ `${COMUN} in vec2 vQ; flat in vec4 vS; flat in float vI; layout(location = 0) out vec4 o; ${BRASA}
vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
/* a cuánto está la grieta más cercana: los bordes de un puzle de terrones */
float raja(vec2 p) { vec2 i = floor(p), f = p - i, mr = vec2(0.), mg = vec2(0.); float md = 8.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), r = g + h2(i + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } } md = 8.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = mg + vec2(x, y), r = g + h2(i + g) - f; vec2 e = r - mr; if (dot(e, e) > 1e-4) md = min(md, dot(.5 * (mr + r), normalize(e))); } return md; }
/* vS: qué es (0 tierra removida, 1 brasa, 2 cobre), cuánto respira, el aliento que sale del medio (0 a 1) y cuánto se ve */
void main() { float r = length(vQ), s = vI * 7.31; vec3 n = ru(vec3(vQ * 1.5 + s, s)).rgb, n2 = ru(vec3(vQ * 5. - s, s * .7)).rgb; float al = vS.w, bo = 1. - smoothstep(.34, .94, r + (n.r - .5) * .72), tie = bo * (.3 + .32 * n2.r); int k = int(vS.x + .5); vec3 c = vec3(0.); float a = tie;
  if (k == 0) a = min(a * (1. + .4 * vS.y), .58); if (k > 0) { vec2 p = vQ * (k == 1 ? 3.3 : 4.6) + s + (n2.rg - .5) * .34; float g = raja(p), an = (k == 1 ? mix(.115, .018, r) : .045) * (.55 + .6 * vS.y) * (.35 + 1.3 * n2.g) * smoothstep(1.02, .55, r + (n.g - .5) * .5), li = an < .008 ? 0. : 1. - smoothstep(an * .35, an, g), ola = exp(-14. * (r - vS.z) * (r - vS.z));
    if (k == 1) { float te = clamp((.24 + .44 * vS.y + .22 * ola) * (1.1 - .8 * r) + (n.b - .5) * .26, 0., mix(.68, .5, smoothstep(.1, .42, r + (n2.b - .5) * .3))); /* (amarilla solo pegada al cuello) */ c = brasa(te, 0) * li * step(.17, te); c += vec3(.55, .13, .016) * exp(-g * 13.) * vS.y * vS.y * .2 * (1. - r) * bo; a = max(tie, li * .9); }
    else { float q = li * clamp(vS.y * (.35 + 1.5 * ola), 0., 1.); c = vec3(.34, .58, 1.5) * q; a = max(tie * .8, q * .6); } }
  if (a * al < .01) discard; o = vec4(c * al, a * al); }`;
/** Parches de suelo: cada uno apoyado en el relieve de su lugar. Una sola llamada para todos. */
export class Suelos {
  N = calidad.movil ? 14 : 26; malla: T.Mesh; private g = new T.BufferGeometry(); private p: T.BufferAttribute; private u: T.Vector4[]; private usa: boolean[];
  constructor(ru: T.Texture) {
    const N = this.N, P = new Float32Array(N * VER * 3), Q = new Float32Array(N * VER * 3), I: number[] = []; this.u = Array.from({ length: N }, () => new T.Vector4(0, 0, 0, 0)); this.usa = Array(N).fill(false);
    for (let i = 0; i < N; i++) { const b = i * VER; Q[b * 3 + 2] = i; for (let a = 0; a < ANI; a++) for (let j = 0; j < GAJ; j++) { const v = b + 1 + a * GAJ + j, w = (j / GAJ) * TAU, r = (a + 1) / ANI, nx = b + 1 + a * GAJ + ((j + 1) % GAJ); Q[v * 3] = Math.cos(w) * r; Q[v * 3 + 1] = Math.sin(w) * r; Q[v * 3 + 2] = i; if (!a) I.push(b, nx, v); else I.push(v - GAJ, nx - GAJ, v, nx - GAJ, nx, v); } }
    this.p = new T.BufferAttribute(P, 3); this.p.setUsage(T.DynamicDrawUsage); this.g.setAttribute('position', this.p); this.g.setAttribute('aQ', new T.BufferAttribute(Q, 3)); this.g.setIndex(I);
    this.malla = new T.Mesh(this.g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_SUELO(N), fragmentShader: F_SUELO, uniforms: { uT: comunes.uT, uRu: { value: ru }, uCa: { value: null }, uPix: (pintorDe() as any).u.uPix, uFino, uS: { value: this.u } }, transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.malla.frustumCulled = false; this.malla.renderOrder = 3; this.malla.visible = false;
  }
  /** Pide un parche y lo apoya en el suelo (-1: no queda ninguno). */
  toma(M: Mundo3D, x: number, z: number, r: number): number { const i = this.usa.indexOf(false); if (i < 0) return -1; this.usa[i] = true; const Q = this.g.getAttribute('aQ').array as Float32Array, P = this.p.array as Float32Array; for (let v = i * VER; v < (i + 1) * VER; v++) { const X = x + Q[v * 3] * r, Z = z + Q[v * 3 + 1] * r; P[v * 3] = X; P[v * 3 + 1] = M.altura(X, Z) + 0.03; P[v * 3 + 2] = Z; } this.p.addUpdateRange(i * VER * 3, VER * 3); this.p.needsUpdate = true; return i; }
  pon(i: number, que: number, k: number, ola: number, al: number) { if (i >= 0) this.u[i].set(que, k, ola, al); }
  suelta(i: number) { if (i >= 0) { this.usa[i] = false; this.u[i].set(0, 0, 0, 0); } }
  termina() { this.malla.visible = this.u.some((q) => q.w > 0); }
  limpia() { for (let i = 0; i < this.N; i++) this.suelta(i); }
  tira() { this.malla.parent?.remove(this.malla); this.g.dispose(); (this.malla.material as T.Material).dispose(); }
}

// ------------------------------------------------------------------ el tajo de aire
const V_AGUJA = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; in vec4 iA, iB, iC; out vec2 vU; flat out vec4 vA, vB, vC; void main() { vec3 F = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), a = iB.xyz, s = normalize(cross(a, F)); float v = position.y * .5 + .5; vU = vec2(position.x, v); vA = iA; vB = iB; vC = iC; gl_Position = projectionMatrix * viewMatrix * vec4(iA.xyz + a * v * iB.w + s * position.x * iA.w + F * .12, 1.); }`;
const F_AGUJA = /* glsl */ `${COMUN} in vec2 vU; flat in vec4 vA, vB, vC; layout(location = 0) out vec4 o;
/* vC: semilla, edad (0 a 1), cuánto se ve, si es de arena */
void main() { float u = vU.y, t = vC.y, s = vC.x * 31., L = vB.w, ca = min(1., t * 4.6 + .1), co = max(0., (t - .18) * 1.35); if (u > ca) discard; float w = u / ca, r = 2.2 * sqrt(w) * pow(1. - w, 1.15) * (.42 + .7 * t) + .02, n = ru(vec3(vU.x * 1.4 + s, u * L * .8 - uT * 6., s)).r, n2 = ru(vec3(u * L * 1.9 - uT * 11., s * 2., vU.x > 0. ? 3. : 8.)).g; float x = vU.x + (n - .5) * .3 * t * u, q = x / r, e = abs(q); if (e > 1.) discard;
  /* los hilos del aire: nacen en el asta y se juntan todos en la punta; el borde va roto, no es un vidrio */ float hi = pow(.5 + .5 * sin(q * 11. + n * 5. + s), 5.) * smoothstep(.3, .62, ru(vec3(q * 4., u * L * .55 - uT * 8., s + 4.)).b), bo = smoothstep(.62, .93, e) * (1. - smoothstep(.93, 1., e)) * smoothstep(.36, .7, n2), pu = smoothstep(.8, 1., w) * (1. - t) * (1. - e * .6);
  float al = (hi * .8 + bo * .62 + pu * .8 + .2 * (1. - e * .7) * smoothstep(.2, .7, n2)) * pow(1. - t, .9) * smoothstep(co - .1, co + .2, u) * vC.z; al = mix(al, min(.95, al * 1.9 + .16 * (1. - e) * (1. - t)), vC.w); if (al < .02) discard; vec3 c = mix(vec3(.4, .44, .5), vec3(.74, .78, .84), max(hi, pu)); c = mix(c, mix(vec3(.17, .105, .05), vec3(.36, .245, .13), n2), vC.w); o = vec4(c * al, al * mix(.45, .95, vC.w)); } /* (en el desierto el aire no se ve contra la arena clara: el tajo es de arena levantada) */`;
export class Agujas {
  malla: T.Mesh; private c: Copias;
  constructor(ru: T.Texture) { this.c = new Copias(16, ['iA', 'iB', 'iC']); this.c.g.setAttribute('position', QUAD()); this.c.g.setIndex(QIX()); this.malla = new T.Mesh(this.c.g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_AGUJA, fragmentShader: F_AGUJA, uniforms: { uT: comunes.uT, uRu: { value: ru }, uCa: { value: null }, uPix: (pintorDe() as any).u.uPix, uFino }, transparent: true, depthTest: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.malla.frustumCulled = false; this.malla.renderOrder = 6; this.malla.visible = false; }
  empieza() { this.c.n = 0; }
  /** Sale de (x, y, z) hacia `d`: largo, medio ancho, semilla, edad de 0 a 1. */
  pon(x: number, y: number, z: number, d: V3, la: number, an: number, sem: number, t: number, al = 1, arena = 0) { const c = this.c; if (c.n >= c.tope) return; const o = c.n++ * 4, [A, B, C] = c.A.map((q) => q.array as Float32Array); A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = an; B[o] = d[0]; B[o + 1] = d[1]; B[o + 2] = d[2]; B[o + 3] = la; C[o] = sem; C[o + 1] = t; C[o + 2] = al; C[o + 3] = arena; }
  termina() { this.c.sube(this.malla); }
  tira() { this.malla.parent?.remove(this.malla); this.c.g.dispose(); (this.malla.material as T.Material).dispose(); }
}
