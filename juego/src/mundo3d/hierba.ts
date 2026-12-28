// La hierba del páramo: miles de matas de verdad (hoja por hoja, a un punto de grueso) que se doblan con la ráfaga, se apartan de quien pasa, arden y quedan en ceniza, y se ponen tiesas con la escarcha.
import * as T from 'three';
import type { Zona } from '../mundo/zona';
import { comunes, mojado, RUIDO_GLSL, VIENTO_GLSL, TIPO } from './materia';
import { MARGEN, fbm2, ruido, type Terreno } from './terreno';
import { calidad } from './luz';

const h3 = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
type G3 = { p: number[]; d: number[]; i: number[] };
/** Una hoja: de la base a la punta en `n` tramos. d: tono (0 base, 1 punta), clase (0 hoja, 1 espiga, 2 flor), cuánto se dobla, sombra. */
function hoja(g: G3, x: number, z: number, an: number, lar: number, anc: number, cae: number, n: number, cl = 0, y0 = 0) { const dx = Math.cos(an), dz = Math.sin(an), lx = -dz, lz = dx, b = g.p.length / 3; for (let k = 0; k <= n; k++) { const f = k / n, sal = cae * f * f, y = y0 + lar * f * (1 - cae * 0.28 * f), a = anc * (1 - f * 0.85) * 0.5, X = x + dx * sal * lar, Z = z + dz * sal * lar; if (k === n) { g.p.push(X, y, Z); g.d.push(1, cl, f, 1); } else { g.p.push(X - lx * a, y, Z - lz * a, X + lx * a, y, Z + lz * a); g.d.push(f, cl, f, 0, f, cl, f, 1); } } for (let k = 0; k < n - 1; k++) { const o = b + k * 2; g.i.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } const o = b + (n - 1) * 2; g.i.push(o, o + 1, o + 2); }
function bola(g: G3, x: number, y: number, z: number, r: number, cl: number, tono: number, dob: number) { const b = g.p.length / 3; for (const [a, c, e] of [[0, 1.2, 0], [1, 0, 0.3], [-0.5, 0, 0.86], [-0.5, 0, -0.86]]) { g.p.push(x + a * r, y + c * r, z + e * r); g.d.push(tono, cl, dob, 0.5); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 3, b + 1, b + 1, b + 3, b + 2); }
function moldes(): G3[] {
  const L: G3[] = []; const nuevo = () => { const g: G3 = { p: [], d: [], i: [] }; L.push(g); return g; }; const R = (i: number, k: number) => h3(i * 31 + k, 77 + L.length);
  { const g = nuevo(); const n = calidad.movil ? 6 : 9; for (let i = 0; i < n; i++) { const a = R(i, 1) * 6.283, r = Math.sqrt(R(i, 2)) * 0.26; hoja(g, Math.cos(a) * r, Math.sin(a) * r, a + (R(i, 3) - 0.5) * 1.6, 0.3 + R(i, 4) * 0.36, 0.075, 0.25 + R(i, 5) * 0.65, 2); } } // 0 pasto corto
  { const g = nuevo(); const n = calidad.movil ? 7 : 11; for (let i = 0; i < n; i++) { const a = R(i, 1) * 6.283, r = Math.sqrt(R(i, 2)) * 0.24, l = 0.75 + R(i, 4) * 0.8, c = 0.2 + R(i, 5) * 0.6; hoja(g, Math.cos(a) * r, Math.sin(a) * r, a + (R(i, 3) - 0.5) * 1.4, l, 0.085, c, 3, 0); if (R(i, 6) > 0.55) hoja(g, Math.cos(a) * r, Math.sin(a) * r, a, l * 1.22, 0.05, c * 0.6, 3, 1); } } // 1 pasto alto con espigas
  { const g = nuevo(); for (let i = 0; i < 9; i++) { const a = R(i, 1) * 6.283, r = Math.sqrt(R(i, 2)) * 0.34, l = 1.7 + R(i, 4) * 1.3; hoja(g, Math.cos(a) * r, Math.sin(a) * r, a, l, 0.085, 0.08 + R(i, 5) * 0.28, 3, 0); if (R(i, 6) > 0.5) { const f = 0.93; bola(g, Math.cos(a) * r * (1 + 0.1), l * f, Math.sin(a) * r * 1.1, 0.075, 3, 0.4, 0.9); bola(g, Math.cos(a) * r * 1.1, l * f - 0.14, Math.sin(a) * r * 1.1, 0.08, 3, 0.2, 0.88); } } } // 2 juncos
  { const g = nuevo(); const n = calidad.movil ? 16 : 26; for (let i = 0; i < n; i++) { const a = R(i, 1) * 6.283, f = Math.sqrt(R(i, 2)), r = f * 0.42, y = 0.46 * Math.sqrt(1 - f * f * 0.8) * (0.75 + R(i, 3) * 0.5); hoja(g, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, a, y + 0.12, 0.09, r * 1.3, 2, 4); bola(g, Math.cos(a) * r, y + 0.1, Math.sin(a) * r, 0.055 + R(i, 5) * 0.03, 2, R(i, 6), 0.8); } } // 3 brezo
  { const g = nuevo(); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + R(i, 1) * 0.6, l = 0.9 + R(i, 2) * 0.55; for (let k = 1; k <= 6; k++) { const f = k / 7, x = Math.cos(a) * l * f * 0.85, z = Math.sin(a) * l * f * 0.85, y = l * 0.75 * Math.sin(f * 2.5) * 0.8 + 0.05; for (const s of [-1, 1]) hoja(g, x, z, a + s * 1.25, 0.34 * (1.05 - f), 0.09, 1.1, 1, 5, y); } hoja(g, 0, 0, a, l * 0.8, 0.05, 0.9, 3, 5); } } // 4 helecho seco
  return L;
}
const VERT = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D; uniform mat4 viewMatrix, projectionMatrix; uniform float uT; uniform sampler2D uEstado; uniform vec4 uMapa, uPisa[12], uOjo;
in vec3 position; in vec4 d; in vec4 sitio; /* x, y, z, talla */ in vec4 cual; /* giro, tinte, fase, suelo húmedo */ out vec3 vN, vW; flat out vec4 vQ; out vec2 vD; flat out vec3 vE;
${RUIDO_GLSL}
${VIENTO_GLSL}
void main() {
  vec4 E = textureLod(uEstado, (sitio.xz + uMapa.zw) * uMapa.xy, 0.); float quema = smoothstep(.15, .55, E.x), hielo = smoothstep(.25, .6, E.y); float t = floor(uT * 14.) / 14.; /* la hierba va a catorce cuadros por segundo: se lee dibujada, no licuada */
  float c = cos(cual.x), s = sin(cual.x); vec3 p = position; p.xz = mat2(c, s, -s, c) * p.xz; float alto = sitio.w * mix(1., .16 + .2 * cual.z, quema); p *= vec3(sitio.w, alto, sitio.w); if (uOjo.w > .5) { float q = length(sitio.xyz - uOjo.xyz); if (q < (d.y > 1.5 && d.y < 3.5 ? 24. : 2.4)) { gl_Position = vec4(2., 2., 2., 1.); return; } } /* (en la vista de cine lo que queda pegado al lente no se pinta) */ vec3 w = sitio.xyz + p; float k = d.z * d.z;
  vec2 v = vientoEn(sitio.xz, t) * (1. - hielo) * (1. - quema * .8); float tem = sin(t * 7. + cual.z * 6.283 + w.x * 2.) * .06 * length(v); vec2 em = v * .62 + tem; em *= p.y * k;
  for (int i = 0; i < 12; i++) { vec4 q = uPisa[i]; vec2 a = sitio.xz - q.xz; float r = length(a), m = max(0., 1. - r / max(q.w, .01)); if (m > 0. && abs(q.y - sitio.y) < 3.) { em += a / max(r, .05) * m * m * 1.5 * p.y * d.z; w.y -= m * m * p.y * .55; } }
  float l = length(em), L = max(p.y, .001); if (l > L * .95) em *= L * .95 / l; w.xz += em; w.y -= dot(em, em) / L * .42;
  vec2 lado = normalize(vec2(-s, c) + .001); vN = normalize(vec3(em.x * .8 + lado.x * (d.w - .5) * .9, .95, em.y * .8 + lado.y * (d.w - .5) * .9)); vW = w; vQ = cual; vD = d.xy; vE = vec3(quema, hielo, E.w); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
const FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vN, vW; flat in vec4 vQ; in vec2 vD; flat in vec3 vE; uniform float uMojado, uT; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
vec3 r3(vec3 a, vec3 b, vec3 c, float t) { return t < .5 ? mix(a, b, t * 2.) : mix(b, c, t * 2. - 1.); }
void main() {
  float t = vD.x; int cl = int(vD.y + .5); vec3 seco = r3(vec3(.115, .105, .065), vec3(.27, .245, .145), vec3(.43, .385, .245), t), verde = r3(vec3(.07, .09, .06), vec3(.175, .215, .135), vec3(.31, .35, .23), t); vec3 c = mix(seco, verde, vQ.y);
  if (cl == 1) c = mix(vec3(.27, .22, .13), vec3(.5, .42, .28), t); else if (cl == 2) c = mix(vec3(.17, .115, .15), vec3(.35, .25, .315), t); else if (cl == 3) c = mix(vec3(.13, .085, .05), vec3(.28, .18, .1), t); else if (cl == 4) c = mix(vec3(.06, .07, .045), vec3(.17, .2, .12), t); else if (cl == 5) c = mix(vec3(.13, .08, .05), vec3(.31, .19, .11), t * .8 + vQ.y * .25);
  c *= .9 + vQ.z * .2; float br = 0.; c = mix(c, vec3(.045, .04, .038), vE.x * .92); if (vE.z > .05) { float b = vE.z * smoothstep(.1, .9, t + fract(vQ.z * 7.) * .4); c = mix(c, vec3(1., .32, .06), b); br = b * .9; } c = mix(c, vec3(.36, .47, .55) * (.45 + t * .75), vE.y * .8);
  float ao = .42 + .58 * smoothstep(0., .55, t); g0 = vec4(c * (1. - .14 * uMojado), mix(.85, .72, uMojado * t)); g1 = vec4(normalize(vN) * .5 + .5, ao); g2 = vec4(0., .55 * (1. - vE.x), br, ${TIPO.hierba}. / 255.); }`;
export interface Hierba { grupo: T.Group; mallas: T.Mesh[]; n: number; tris: number; suelta(): void }
/** Siembra por trozos según lo que cabe en cada punto del terreno. `densidad` 1 es la del PC. */
export function sembrar(z: Zona, t: Terreno, densidad = calidad.movil ? 0.5 : 1, lado = 16): Hierba {
  const M = moldes().map((g) => { const b = { p: new T.BufferAttribute(Float32Array.from(g.p), 3), d: new T.BufferAttribute(Float32Array.from(g.d), 4), i: new T.BufferAttribute(Uint16Array.from(g.i), 1), t: g.i.length / 3 }; return b; }); const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...comunes, uMojado: mojado }, side: T.DoubleSide });
  const grupo = new T.Group(), mallas: T.Mesh[] = []; let total = 0, tris = 0; const S = (z.semilla | 0) + 900; const ocup = new Uint8Array(z.W * z.H); for (const o of z.objetos) if (o.bloquea && o.hw * o.hh >= 2 && !/arb_|bor_risco|juncos/.test(o.id)) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H) ocup[y * z.W + x] = 1; }
  const NX = Math.ceil((z.W + MARGEN * 2) / lado), NZ = Math.ceil((z.H + MARGEN * 2) / lado);
  for (let cz = 0; cz < NZ; cz++) for (let cx = 0; cx < NX; cx++) {
    const cu: number[][] = [[], [], [], [], []], cq: number[][] = [[], [], [], [], []]; const x0 = cx * lado - MARGEN, z0 = cz * lado - MARGEN; let id = (cz * NX + cx) * 100000;
    for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) {
      const X = x0 + i, Z = z0 + j, d0 = X < -6 || Z < -6 || X > z.W + 6 || Z > z.H + 6 ? 0.35 : 1; if (X >= 0 && Z >= 0 && X < z.W && Z < z.H && ocup[Z * z.W + X]) continue; const n = Math.round(7 * densidad * d0);
      for (let k = 0; k < n; k++) { const q = id++, x = X + h3(q, S), w = Z + h3(q, S + 1), g = t.hierbaEn(x, w), da = h3(q, S + 2); const alta = fbm2(x * 0.13 + 5, w * 0.13, S + 40), mus = t.peso(x, w, 3), a = h3(q, S + 3), f = h3(q, S + 4);
        if (g * 1.15 < da) { if (k === 0 && t.rio.length) { /* juncos en la orilla */ const r = bordeRio(t, x, w); if (r > -0.35 && r < 1.5 && ruido(x * 0.35, w * 0.35, S + 50) > 0.48) { cu[2].push(x, t.altura(x, w) - 0.05, w, 0.75 + a * 0.5); cq[2].push(f * 6.283, 0.5 + a * 0.4, h3(q, S + 6), 0); } } continue; }
        const he = fbm2(x * 0.2 + 30, w * 0.2, S + 44); let c = 0, ta = 0.8 + a * 0.5; if (mus > 0.55 && k < 3 && he < 0.56) { c = 3; ta = 0.85 + a * 0.6; } else if (he > 0.62 && k === 1 && a > 0.35) { c = 4; ta = 0.8 + a * 0.55; } else if (alta > 0.56 && a > 0.8 - (alta - 0.56) * 3.4) { c = 1; ta = 0.75 + a * 0.5 + (alta - 0.56) * 1.2; }
        const p = t.pendiente(x, w); if (Math.hypot(p[0], p[1]) > 1.1) continue; cu[c].push(x, t.altura(x, w) - 0.04, w, ta); const v = Math.max(0, Math.min(1, (fbm2(x * 0.09, w * 0.09, S + 60) - 0.44) * 5 + (a - 0.5) * 0.6)); cq[c].push(f * 6.283, v, h3(q, S + 6), 0); }
    }
    cu.forEach((l, c) => { if (!l.length) return; { /* barajadas: si hay que ralear, se quitan las del final y queda pareja */ const q = cq[c]; for (let i = l.length / 4 - 1; i > 0; i--) { const j = Math.floor(h3(i, S + 71 + c) * (i + 1)) * 4, a = i * 4; for (let k = 0; k < 4; k++) { const u = l[a + k], v = q[a + k]; l[a + k] = l[j + k]; l[j + k] = u; q[a + k] = q[j + k]; q[j + k] = v; } } } const g = new T.InstancedBufferGeometry(), b = M[c], n = l.length / 4; g.setAttribute('position', b.p); g.setAttribute('d', b.d); g.setIndex(b.i); g.setAttribute('sitio', new T.InstancedBufferAttribute(Float32Array.from(l), 4)); g.setAttribute('cual', new T.InstancedBufferAttribute(Float32Array.from(cq[c]), 4)); g.instanceCount = n; let y0 = 1e9, y1 = -1e9; for (let i = 1; i < l.length; i += 4) { y0 = Math.min(y0, l[i]); y1 = Math.max(y1, l[i]); } g.boundingSphere = new T.Sphere(new T.Vector3(x0 + lado / 2, (y0 + y1) / 2, z0 + lado / 2), Math.hypot(lado * 0.72, (y1 - y0) / 2 + 2.5)); const q = new T.Mesh(g, m); q.matrixAutoUpdate = false; grupo.add(q); mallas.push(q); total += n; tris += n * b.t; });
  }
  return { grupo, mallas, n: total, tris, suelta() { for (const q of mallas) q.geometry.dispose(); m.dispose(); } };
}
/** Cuánto falta para la orilla (negativo adentro del agua). */
function bordeRio(t: Terreno, x: number, z: number): number { let m = 99; for (let i = 0; i < t.rio.length; i++) { const p = t.rio[i], d = Math.abs(p.u - x) + Math.abs(p.v - z); if (d > 14) { i += Math.floor((d - 12) / 0.6); continue; } m = Math.min(m, Math.hypot(p.u - x, p.v - z) - p.an); } return m; }
