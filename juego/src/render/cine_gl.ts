// Imagen de cine (12 dic 2026, rama `movimiento`): una tubería de la tarjeta gráfica ENCIMA del dibujo de siempre.
//
// El mundo se sigue pintando en Canvas 2D como siempre. Con la imagen de cine, dibujarLuz (escena.ts) no echa la oscuridad
// 2D: deja el mundo sin luz (con la niebla de guerra en negro) y acá un pase de WebGL2:
//  1. alumbra cada punto con cada fuente (fuego, antorcha, farol, portal, poder) con su color y cayendo con la distancia,
//     multiplicando el color del dibujo (la luz tiñe lo que toca, no se suma encima). La luz se calcula por PUNTO DEL MUNDO
//     (no de la pantalla): cada pixel del dibujo lleva una sola luz, así el pixel art sigue nítido. Con el relieve horneado
//     (la luz avanzada encendida) usa sus normales y su altura, y con la altura echa la sombra de lo alto hacia afuera de
//     cada fuego (sombra por marcha en pantalla); sin él, un relieve aproximado sale del brillo del dibujo, muy suave.
//  2. atmósfera, a media o a un cuarto de resolución: niebla con volumen que deriva con el viento (anclada al mundo, no a
//     la pantalla), que cada fuego enciende de su color, con haces que salen del fuego y que tapa lo que está delante.
//  3. motas de polvo o ceniza a un punto del mundo que solo se ven al cruzar la luz.
//  4. resplandor (bloom) solo de lo que emite (fuego, brasas, portales, poderes, vitrales), a un cuarto.
//  5. tratamiento de color por zona (tabla de color de 32³ armada acá) y viñeta suave, con trama Bayer al punto del mundo.
// Calidad: baja un escalón solo si va muy lento y si eso de verdad ayuda (la niebla y el resplandor a un cuarto y a un octavo, menos
// luces, sin haces). NUNCA se apaga sola: es lo que eligió el jugador. `__cineCalidad` la fija, `__cineSinGuardia` quita la guardia.
// Nada de la partida: la llave es el campo opcional `opciones.imagen` ('cine'); `?gl=1` (o `?gl=0`) en la dirección manda.
import { volcarLote, olvidarLote, soltarBlancos } from './relieve_lote';
import { lab as labLuz } from './luz_gpu';
import { bajandoAlgo } from '../motor/assets';

type V3 = [number, number, number];
export interface LuzCine { x: number; y: number; h: number; r: number; c: V3; k: number; blanca?: boolean }

/** Estado público (también en `window.__cineGL`). */
export const cineGL = { on: false, soportado: true, calidad: 0, ms: 0, msCuadro: 16, apagadaPorLenta: false, porUrl: null as null | boolean, ultimo: '' };
(window as any).__cineGL = cineGL;
try { const q = new URLSearchParams(location.search).get('gl'); if (q === '1' || q === 'cine') cineGL.porUrl = true; else if (q === '0') cineGL.porUrl = false; } catch { /* nada */ }

/** Lo llama menus.ts al leer las opciones. */
export function fijarImagen(v: string | undefined) { cineGL.on = cineGL.porUrl ?? v === 'cine'; }
/** ¿Se pinta este cuadro con la imagen de cine? */
export const cineActivo = () => {
  const w = window as any; if (w.__cine === false) return false;
  return (w.__cine === true || cineGL.on) && cineGL.soportado;
};

// ------------------------------------------------------------------ cada zona con su película
interface Grado {
  /** Color de las sombras (lo negro sube a esto), de los medios y de las luces altas (multiplica). */
  sombra: V3; medio: V3; alto: V3;
  sat: number; contraste: number;
  /** Saturación de más para los tonos cálidos (las fogatas cortan el frío). */
  calido: number;
  /** Desatura los verdes (lo sucio). */
  verde: number;
}
interface Peli {
  grado: Grado;
  niebla: number; nieblaCol: V3; viento: [number, number];
  motas: number; motasVel: [number, number]; motasCol: V3;
  bloom: number; vin: number;
  /** Cuánto suben los haces dentro de la niebla. */
  haz: number;
  /** El color de la luz de la noche (lo que no alumbra ningún fuego): la luna. */
  luna: V3;
  /** Lo mojado: el piso devuelve cada luz en una estela (la lluvia). */
  moja: number;
  /** Cuánto alumbra la noche (lo lejos de todo fuego se lee al menos como en la Clásica). */
  amb: number;
}
const PELIS: Record<string, Peli> = {
  // el Refugio: cálido y sucio bajo la lluvia, el ámbar de las fogatas y los faroles, sombras pardas
  refugio: { grado: { sombra: [0.045, 0.03, 0.022], medio: [1.04, 0.97, 0.86], alto: [1.06, 0.95, 0.78], sat: 0.86, contraste: 1.1, calido: 1.12, verde: 0.7 },
    niebla: 0.5, nieblaCol: [0.32, 0.29, 0.27], viento: [0.010, 0.0035], motas: 0.22, motasVel: [6, 26], motasCol: [0.85, 0.78, 0.66], bloom: 0.75, vin: 0.32, haz: 1.0, luna: [0.92, 0.95, 1.04], moja: 1, amb: 0.95 },
  // el Páramo: frío y húmedo, sombras verde azuladas, lo medio gris; las fogatas cortan en naranja
  paramo: { grado: { sombra: [0.012, 0.03, 0.042], medio: [0.94, 0.98, 1.02], alto: [0.99, 1.0, 1.01], sat: 0.78, contraste: 1.14, calido: 1.3, verde: 0.8 },
    niebla: 0.62, nieblaCol: [0.26, 0.31, 0.34], viento: [0.014, 0.004], motas: 0.26, motasVel: [10, 5], motasCol: [0.7, 0.72, 0.72], bloom: 0.8, vin: 0.36, haz: 1.15, luna: [0.92, 0.97, 1.04], moja: 0.8, amb: 1.3 },
  // lo demás: neutro, apenas filmado
  base: { grado: { sombra: [0.02, 0.018, 0.022], medio: [1, 0.99, 0.97], alto: [1.02, 1, 0.97], sat: 0.92, contraste: 1.08, calido: 1.1, verde: 0.9 },
    niebla: 0.32, nieblaCol: [0.28, 0.28, 0.3], viento: [0.01, 0.003], motas: 0.16, motasVel: [5, 9], motasCol: [0.8, 0.76, 0.7], bloom: 0.7, vin: 0.3, haz: 0.9, luna: [0.95, 0.97, 1.02], moja: 0, amb: 1.2 },
  // bajo tierra: sin viento, polvo quieto
  hondo: { grado: { sombra: [0.03, 0.022, 0.03], medio: [1.0, 0.97, 0.94], alto: [1.04, 0.97, 0.88], sat: 0.88, contraste: 1.12, calido: 1.15, verde: 0.85 },
    niebla: 0.22, nieblaCol: [0.24, 0.22, 0.22], viento: [0.002, 0.001], motas: 0.3, motasVel: [2, 3], motasCol: [0.85, 0.78, 0.66], bloom: 0.8, vin: 0.38, haz: 1.1, luna: [0.95, 0.93, 0.95], moja: 0, amb: 1.2 },
};
export function peliDe(z: { id: string; tipo: string; tema?: string }): [string, Peli] {
  const w = window as any; if (w.__cinePeli && PELIS[w.__cinePeli]) return [w.__cinePeli, PELIS[w.__cinePeli]];
  if (z.id === 'a1_refugio' || (z.tipo === 'pueblo')) return ['refugio', PELIS.refugio];
  if (z.id === 'a1_paramo' || (z.tipo === 'exterior' && z.tema === 'paramo')) return ['paramo', PELIS.paramo];
  if (z.tipo === 'mazmorra') return ['hondo', PELIS.hondo];
  return ['base', PELIS.base];
}

/** La tabla de color de 32³ (en una tira de 1024 x 32, el azul por rebanadas) para un grado. */
function armarLut(g: Grado): Uint8Array {
  const N = 32, d = new Uint8Array(N * N * N * 4);
  const s3 = (x: number) => x * x * (3 - 2 * x);
  for (let b = 0; b < N; b++) for (let gg = 0; gg < N; gg++) for (let r = 0; r < N; r++) {
    let R = r / (N - 1), G = gg / (N - 1), B = b / (N - 1);
    const lum0 = 0.2126 * R + 0.7152 * G + 0.0722 * B;
    // saturación: los cálidos (rojo naranja amarillo con color) se guardan y suben; los verdes bajan (lo sucio)
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat0 = mx > 0 ? (mx - mn) / mx : 0;
    let hue = 0; if (mx > mn) { if (mx === R) hue = ((G - B) / (mx - mn) + 6) % 6; else if (mx === G) hue = (B - R) / (mx - mn) + 2; else hue = (R - G) / (mx - mn) + 4; } hue *= 60;
    const calido = sat0 > 0.25 && (hue < 55 || hue > 340) ? Math.min(1, (sat0 - 0.25) / 0.3) : 0;
    const verde = hue > 70 && hue < 170 ? 1 : 0;
    const ks = g.sat * (1 + (g.calido - 1) * calido) * (verde ? g.verde : 1);
    R = lum0 + (R - lum0) * ks; G = lum0 + (G - lum0) * ks; B = lum0 + (B - lum0) * ks;
    // contraste: curva en S alrededor de 0,42 (la clave baja del juego), sin tocar los extremos
    const curva = (x: number) => { x = Math.max(0, Math.min(1, x)); const p = 0.42; const y = x < p ? x : 1 - (1 - p) * Math.pow((1 - x) / (1 - p), g.contraste); return y; };
    R = curva(R); G = curva(G); B = curva(B);
    // tono partido: sombras, medios y altos (por el brillo)
    const L = 0.2126 * R + 0.7152 * G + 0.0722 * B;
    const wS = 1 - s3(Math.min(1, L / 0.35)), wA = s3(Math.max(0, (L - 0.45) / 0.55)), wM = 1 - wA;
    const tono = (c: number, i: 0 | 1 | 2) => { const m = wM * g.medio[i] + wA * g.alto[i]; return c * m + g.sombra[i] * wS * (1 - c); };
    R = tono(R, 0); G = tono(G, 1); B = tono(B, 2);
    const o = ((gg * N * N) + b * N + r) * 4;
    d[o] = Math.round(Math.max(0, Math.min(1, R)) * 255); d[o + 1] = Math.round(Math.max(0, Math.min(1, G)) * 255); d[o + 2] = Math.round(Math.max(0, Math.min(1, B)) * 255); d[o + 3] = 255;
  }
  return d;
}

// ------------------------------------------------------------------ WebGL
let gl: WebGL2RenderingContext | null = null, glCv: HTMLCanvasElement | null = null;
const P: Record<string, WebGLProgram> = {};
const T: Record<string, WebGLTexture> = {};
const F: Record<string, { f: WebGLFramebuffer; t: WebGLTexture; w: number; h: number; t2?: WebGLTexture }> = {};
let lutDe = '', hdr = false;
const MAXL = 32;

const VS = `#version 300 es
in vec2 p; out vec2 uv; void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// lo común: las luces, el relieve, la luz de un punto
const COMUN = `#version 300 es
precision highp float; in vec2 uv; layout(location = 0) out vec4 o;
uniform sampler2D tC, tN, tA;
uniform vec2 res; uniform vec3 tr; uniform vec2 org;
uniform int nl; uniform vec4 lp[${MAXL}]; uniform vec4 lc[${MAXL}];
uniform float amb, osc, rel, pseudo, t, oscH; uniform vec3 tinta, luna;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p) { float a = h21(p); return vec2(a, h21(p + a * 17.0)); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
// del lienzo (puntos del aparato, arriba a la izquierda) al pase del mundo, y de vuelta
vec2 aPase(vec2 px) { return (px - tr.yz) / tr.x; }
vec2 aLienzo(vec2 pw) { return pw * tr.x + tr.yz; }
float lumi(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// lo que emite: claro y con color (fuego, portal), o casi blanco (el rayo)
float emite(vec3 c) { float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); float s = mx > 0.0 ? (mx - mn) / mx : 0.0;
  return smoothstep(0.62, 0.97, mx) * (0.18 + 0.82 * smoothstep(0.3, 0.65, s)); }
// la luz que le llega a un punto del mundo (pxs: el centro del punto en el lienzo). n: normal en el espacio del piso
// (x pantalla, y hacia abajo en el piso, z arriba), z: alto del punto en puntos del lienzo
vec3 luzEn(vec2 pxs, vec3 nf, float z, float heroe, float sombraOn) {
  vec3 P = vec3(pxs.x, (pxs.y + z) * 2.0, z * 1.15);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < ${MAXL}; i++) {
    if (i >= nl) break;
    vec3 L = vec3(lp[i].x, lp[i].y * 2.0, lp[i].z * 1.15);
    vec3 d = L - P;
    float ds = length(vec2(d.x, d.y * 0.5)), r = lp[i].w;
    float a = clamp(1.0 - ds / r, 0.0, 1.0);
    if (a <= 0.0) continue;
    // cae como una luz de verdad: suave cerca del fuego y larga en la cola
    float att = lc[i].a < 0.0 ? a * a * (3.0 - 2.0 * a) * 0.8 + a * 0.2 : a * (0.25 + 0.75 * a) * (0.55 + 0.45 * a);
    float dif = dot(nf, normalize(d));
    float k = abs(lc[i].a);
    float lado = lc[i].a < 0.0 ? max(dif, 0.0) * 0.2 + 0.8 : max(dif, 0.0) * 0.85 + 0.15;
    if (heroe > 0.5) lado = max(lado, 0.55);
    acc += lc[i].rgb * k * att * lado;
  }
  return acc;
}
vec3 normalDe(vec2 st, vec3 cx, out float z, out float heroe) {
  z = 0.0; heroe = 0.0;
  if (rel > 0.5) {
    vec4 N = texture(tN, st), A = texture(tA, st);
    if (N.a > 0.3 && !(N.a < 0.62 && N.a > 0.38)) {
      vec3 n = N.rgb * 2.0 - 1.0;
      z = (A.r * 255.0 + A.g) * step(0.5, A.a) * oscH; heroe = step(0.5, A.b);
      return normalize(vec3((n.x - n.y) * 0.7071, (n.x + n.y) * 0.7071, n.z));
    }
  }
  // sin relieve: lo saca del brillo del dibujo, a un punto del mundo y muy suave (si no, se lee como un filtro de relieve)
  vec2 d = vec2(tr.x / res.x, tr.x / res.y);
  float l0 = lumi(cx), lx = lumi(texture(tC, st + vec2(d.x, 0.0)).rgb), ly = lumi(texture(tC, st + vec2(0.0, d.y)).rgb);
  return normalize(vec3(-(lx - l0) * pseudo, -(ly - l0) * pseudo, 1.0));
}
`;

// 1. la luz de cada punto (resolución entera)
// 1. la luz de cada punto DEL MUNDO (una textura del tamaño del mundo visible: en el teléfono, 9 a 16 veces menos puntos que
//    la pantalla). Guarda la luz que multiplica (/4) y, aparte, el reflejo del piso mojado.
const FS_LUZ = COMUN + `
layout(location = 1) out vec4 o2;
uniform float sombras, moja, escL, kAmb, gan, rod, tope; uniform vec2 base, dimL;
// lo mojado: cada luz se refleja en el piso como una estela que baja desde su pie (la lluvia); más en los charcos (oscuros y fríos)
vec3 reflejos(vec2 pxs, vec3 col) {
  float l = lumi(col);
  float charco = clamp(1.0 - l * 3.2, 0.0, 1.0) * (0.55 + 0.45 * smoothstep(-0.02, 0.06, col.b - col.r));
  float m = moja * (0.25 + 0.75 * charco);
  if (m <= 0.0) return vec3(0.0);
  vec3 acc = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    if (i >= nl) break;
    if (lc[i].a < 0.0) continue;
    vec2 d = pxs - lp[i].xy; float r = lp[i].w;
    if (d.y < -4.0 * tr.x || d.y > r * 0.75) continue;
    float w = r * 0.075 + abs(d.y) * 0.05;
    float ola = 0.75 + 0.25 * sin(pxs.y * 0.35 / tr.x + t * 2.3 + pxs.x * 0.02);
    float e = exp(-(d.x * d.x) / (w * w)) * exp(-max(d.y, 0.0) / (r * 0.22)) * ola;
    acc += lc[i].rgb * abs(lc[i].a) * e;
  }
  return acc * m * 0.42;
}
// sombra de lo alto (con la altura del relieve): marcha del punto hacia la luz en el lienzo
float sombraDe(vec2 pxs, float z) {
  float s = 1.0;
  for (int i = 0; i < 4; i++) {
    if (i >= nl) break;
    if (lc[i].a < 0.0) continue;
    vec2 L = lp[i].xy - vec2(0.0, lp[i].z); vec2 d = L - pxs; float ds = length(d);
    if (ds > lp[i].w || ds < 2.0) continue;
    float occ = 0.0;
    for (int j = 1; j <= 10; j++) {
      float u = float(j) / 11.0; vec2 q = pxs + d * u;
      vec4 A = texture(tA, q / res); float zq = (A.r * 255.0 + A.g) * step(0.5, A.a) * oscH;
      float zr = z + (lp[i].z - z) * u;
      occ = max(occ, smoothstep(2.0, 10.0, zq - zr - 3.0) * (1.0 - u * 0.6));
    }
    float a = clamp(1.0 - ds / lp[i].w, 0.0, 1.0);
    s *= 1.0 - occ * 0.75 * a;
  }
  return s;
}
void main() {
  vec2 ij = floor(gl_FragCoord.xy); ij.y = dimL.y - 1.0 - ij.y;
  vec2 pw = base + ij + 0.5, pxs = aLienzo(pw), st = pxs / res;
  vec3 col = texture(tC, st).rgb;
  float z, heroe; vec3 nf = normalDe(st, col, z, heroe);
  vec3 Ls = luzEn(pxs, nf, z, heroe, 1.0);
  if (sombras > 0.5 && rel > 0.5) Ls *= sombraDe(pxs, z);
  // (26 dic 2026) la exposición: hasta rod la luz va entera y de ahí se frena sin pasar nunca de tope. La antorcha del héroe sola multiplicaba el piso por 2,5 y cada fogata sumaba dos más:
  // sobre un piso claro (el Bastión, el Oasis) una quinta parte de la pantalla salía en blanco (Rick en su iPhone)
  vec3 L = amb * kAmb * luna + Ls * gan; float mL = max(L.r, max(L.g, L.b));
  if (mL > rod) L *= (rod + (tope - rod) * (1.0 - exp(-(mL - rod) / (tope - rod)))) / mL;
  o = vec4(L * escL, lumi(Ls) * escL);
  o2 = vec4(reflejos(pxs, col) * escL, 1.0);
}`;

// 2. todo junto (resolución entera): el color del dibujo por la luz de su punto, la atmósfera, las motas, el resplandor y la película
const FS_FIN = COMUN + `
uniform sampler2D tAt, tB, tLut, tL, tR;
uniform float kAtm, kBloom, kVig, kMot, cell, escL, lluvia; uniform vec2 motVel; uniform vec3 motCol; uniform vec2 base, dimL;
vec3 lut(vec3 c) {
  c = clamp(c, 0.0, 1.0); float b = c.b * 31.0, b0 = floor(b), b1 = min(b0 + 1.0, 31.0), f = b - b0;
  float x = c.r * 31.0 + 0.5, y = (c.g * 31.0 + 0.5) / 32.0;
  return mix(texture(tLut, vec2((b0 * 32.0 + x) / 1024.0, y)).rgb, texture(tLut, vec2((b1 * 32.0 + x) / 1024.0, y)).rgb, f);
}
// tono suave arriba (las luces altas se curvan hacia el amarillo, como la película)
vec3 tono(vec3 x) { vec3 k = 0.78 + 0.22 * (1.0 - exp(-(x - 0.78) / 0.22)); return mix(x, k, step(0.78, x)); }
float bayer(vec2 p) { ivec2 q = ivec2(mod(p, 4.0)); int i = q.x + q.y * 4;
  float m[16] = float[](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0); return m[i] / 16.0 - 0.47; }
void main() {
  vec2 st = vec2(uv.x, 1.0 - uv.y), px = st * res;
  vec3 col = texture(tC, st).rgb;
  // la luz va por punto del mundo: la del punto que cae acá
  vec2 pw = floor(aPase(px)) + 0.5;
  ivec2 ij = ivec2(clamp(floor(pw - base), vec2(0.0), dimL - 1.0)); ij.y = int(dimL.y) - 1 - ij.y;
  vec4 LL = texelFetch(tL, ij, 0) / escL; vec3 L = LL.rgb; float lsL = LL.a;
  vec3 lit = col * L + tinta * osc * 0.55 * (1.0 - min(1.0, lsL));
  lit += texelFetch(tR, ij, 0).rgb / escL;
  // lo que emite guarda su brillo (la noche no apaga el fuego)
  float e = emite(col); lit = max(lit, col * e * 1.08);
  lit = tono(lit);
  // atmósfera (media resolución): niebla que se aclara de la luz y apaga un poco lo de atrás
  vec4 at = texture(tAt, uv);
  lit = lit * (1.0 - at.a * 0.32 * kAtm) + at.rgb * kAtm;
  // motas: una por celda del mundo, a un punto, que se ven al cruzar la luz
  if (kMot > 0.0) {
    vec2 q = pw - org, c = floor(q / cell); vec2 h = h22(c);
    if (h.x < 0.55) {
      vec2 f = fract(h + vec2(h.y * 3.1, h.x * 1.7) + motVel * t / cell * (0.6 + h.y));
      vec2 m = floor(c * cell + f * cell);
      if (floor(q) == m) {
        float borde = clamp(min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 6.0, 0.0, 1.0);
        float tw = 0.55 + 0.45 * sin(t * (2.0 + h.y * 5.0) + h.x * 40.0);
        vec3 lz = at.rgb * 3.2 + max(L - amb, 0.0) * 0.35;
        lit += motCol * min(vec3(1.2), lz) * kMot * borde * tw + motCol * 0.012 * borde;
      }
    }
  }
  // la lluvia que brilla al cruzar la luz: gotas de un punto del mundo, en diagonal como las del juego, que solo se ven donde alumbra algo
  if (lluvia > 0.0) {
    vec2 q = pw - org; vec2 r2 = vec2(q.x + q.y * 0.42, q.y);
    float cx = floor(r2.x / 5.0), hh = h21(vec2(cx, 3.7));
    if (hh < 0.5 && floor(fract(r2.x / 5.0) * 5.0) == floor(hh * 9.99)) {
      float seg = 52.0 + hh * 40.0, y = r2.y - t * (300.0 + hh * 140.0) + hh * 700.0, fy = fract(y / seg);
      float largo = 0.16 + hh * 0.08;
      if (fy < largo) {
        vec3 luzA = at.rgb * 3.4;
        lit += min(luzA, vec3(1.0)) * lluvia * (1.0 - fy / largo) * 0.8;
      }
    }
  }
  // resplandor: solo lo que emite
  vec3 bl = texture(tB, uv).rgb * kBloom; lit = 1.0 - (1.0 - min(lit, vec3(1.0))) * (1.0 - min(bl, vec3(1.0))) + max(lit - 1.0, 0.0);
  // la película
  vec3 g = lut(lit);
  vec2 vc = (st - 0.5) * vec2(1.0, res.y / res.x) * 1.6; float vg = 1.0 - kVig * smoothstep(0.35, 1.05, dot(vc, vc));
  g *= vg;
  g += bayer(pw) * (1.6 / 255.0);
  o = vec4(g, 1.0);
}`;

// 2. lo que emite, a un cuarto (con la luz de su punto)
const FS_BRILLO = COMUN + `
uniform vec2 pxIn;
void main() {
  vec3 s = vec3(0.0);
  for (int y = 0; y < 2; y++) for (int x = 0; x < 2; x++) {
    vec2 st = vec2(uv.x, 1.0 - uv.y) + (vec2(float(x), float(y)) - 0.5) * pxIn;
    vec3 c = texture(tC, st).rgb; float e = emite(c);
    if (rel > 0.5) { float em = texture(tN, st).a; e = max(e, step(0.38, em) * step(em, 0.62)); }
    s += c * c * e * 1.6;
  }
  o = vec4(s / 4.0, 1.0);
}`;
const FS_BLUR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 dir;
void main() { float w[5] = float[](0.227, 0.194, 0.121, 0.054, 0.016); vec3 s = texture(t, uv).rgb * w[0];
  for (int i = 1; i < 5; i++) { s += texture(t, uv + dir * float(i)).rgb * w[i]; s += texture(t, uv - dir * float(i)).rgb * w[i]; } o = vec4(s, 1.0); }`;

// 3. la atmósfera (media o un cuarto): niebla con volumen anclada al mundo, encendida por las luces, con haces
const FS_ATM = COMUN + `
uniform float dens, kHaz, aRod, aTope; uniform vec2 viento; uniform vec3 nCol; uniform int nHaz; uniform float la[${MAXL}];
void main() {
  vec2 st = vec2(uv.x, 1.0 - uv.y), px = st * res;
  vec2 q = aPase(px) - org;                        // anclado al mundo
  // dos capas de niebla: bancos grandes que derivan y jirones que se deshacen
  vec2 w = viento * t * 60.0;
  float b1 = fbm(q * vec2(0.0042, 0.0084) + w * 0.004 + vec2(0.0, t * 0.01));
  float b2 = fbm(q * vec2(0.012, 0.022) + w * 0.011 + vec2(b1 * 1.7, t * 0.03));
  float d = clamp((b1 * 0.75 + b2 * 0.6 - 0.5) * 2.4, 0.0, 1.0) * dens;
  d = d * 0.9 + dens * 0.08;
  // donde no hay nada (la niebla de guerra, el borde del mundo) casi no hay aire que alumbrar
  float hay = smoothstep(0.0, 0.05, lumi(texture(tC, st).rgb) + lumi(texture(tC, st + vec2(0.004, 0.0)).rgb));
  vec3 acc = vec3(0.0);
  for (int i = 0; i < ${MAXL}; i++) {
    if (i >= nl) break;
    // el resplandor en el aire va al tamaño de la FUENTE (la llama, el farol), no al alcance de su luz: una vela de alcance largo
    // no arma una nube. La antorcha del héroe y lo que él lleva no encienden la niebla (la = 0)
    float Rg = la[i]; if (Rg <= 0.0) continue;
    vec2 Lc = lp[i].xy - vec2(0.0, min(lp[i].z, 40.0 * tr.x)); vec2 d2 = px - Lc;
    float ds = length(vec2(d2.x, d2.y * 1.15)), lim = min(lp[i].w, Rg * 3.6);
    if (ds > lim) continue;
    float k = abs(lc[i].a);
    float glow = exp(-ds * ds / (Rg * Rg)) * 0.75 + exp(-ds / (Rg * 1.25)) * 0.3;
    glow *= 0.3 + d * 1.7;
    float haz = 0.0;
    if (i < nHaz) {
      // lo que tapa el fuego (cuerpos, postes, muros) le corta la luz al aire
      float vis = 0.0;
      for (int j = 0; j < 8; j++) { vec2 sp = mix(px, Lc, (float(j) + 0.5) / 8.0) / res; vis += smoothstep(0.015, 0.14, lumi(texture(tC, sp).rgb)); }
      vis /= 8.0;
      glow *= mix(1.0, vis, 0.55);
      // haces: el humo y la lluvia parten la luz en rayos anchos que giran muy despacio, desde el borde de la llama hacia afuera
      float ang = atan(d2.y, d2.x);
      // (anchos y blandos, y solo dentro de la niebla: con rayos finos desde el núcleo era una estrella de lente encima de todo)
      float b1 = smoothstep(0.35, 0.85, vnoise(vec2(ang * 3.2 + t * 0.05, float(i) * 7.3 + t * 0.03)));
      float b2 = smoothstep(0.45, 0.95, vnoise(vec2(ang * 6.5 - t * 0.04, float(i) * 3.1)));
      float fall = clamp(1.0 - ds / lim, 0.0, 1.0);
      float niebla = smoothstep(0.05, 0.5, d / max(dens, 0.01));
      haz = (b1 * 0.8 + b2 * 0.3) * fall * sqrt(fall) * vis * kHaz * (0.08 + d * 2.2) * niebla * smoothstep(0.7 * Rg, 1.8 * Rg, ds);
    }
    acc += lc[i].rgb * k * min(1.0, k) * (glow * 0.8 + haz * 1.1);
  }
  // (26 dic 2026) el aire encendido también tiene su techo: pegado a un cuenco de fuego blanco sumaba vez y media el color de la llama y dejaba un manchón blanco alrededor
  float mA = max(acc.r, max(acc.g, acc.b)); if (mA > aRod) acc *= (aRod + (aTope - aRod) * (1.0 - exp(-(mA - aRod) / (aTope - aRod)))) / mA;
  vec3 ambN = nCol * (amb * 0.8 + 0.12) * d * (0.45 + 0.5 * b2);
  o = vec4((acc + ambN) * mix(0.25, 1.0, hay), d * mix(0.3, 1.0, hay));
}`;

function prog(fs: string): WebGLProgram {
  const g = gl!, sh = (ty: number, s: string) => { const x = g.createShader(ty)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x) ?? 'shader'); return x; };
  const p = g.createProgram()!; g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) ?? 'link');
  return p;
}
function textura(filtro: number): WebGLTexture { const g = gl!, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filtro], [g.TEXTURE_MAG_FILTER, filtro], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
function marco(n: string, w: number, h: number, flot = false, f2 = false) {
  const g = gl!; let m = F[n];
  if (m && m.w === w && m.h === h) return m;
  const fmt = (t: WebGLTexture) => { g.bindTexture(g.TEXTURE_2D, t); if (flot) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); };
  const t = m?.t ?? textura(flot || f2 ? g.NEAREST : g.LINEAR); fmt(t);
  const f = m?.f ?? g.createFramebuffer()!; g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
  let t2 = m?.t2; if (f2) { t2 = t2 ?? textura(g.NEAREST); fmt(t2); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, g.TEXTURE_2D, t2, 0); }
  return (F[n] = { f, t, w, h, t2 });
}
function iniciar(): boolean {
  if (gl) return true;
  if (!cineGL.soportado) return false;
  try {
    glCv = document.createElement('canvas');
    gl = glCv.getContext('webgl2', { premultipliedAlpha: false, antialias: false, alpha: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) { cineGL.soportado = false; return false; }
    P.fin = prog(FS_FIN); P.luz = prog(FS_LUZ); hdr = !!gl.getExtension('EXT_color_buffer_float'); P.brillo = prog(FS_BRILLO); P.blur = prog(FS_BLUR); P.atm = prog(FS_ATM);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    T.C = textura(gl.NEAREST); T.N = textura(gl.NEAREST); T.A = textura(gl.NEAREST); T.lut = textura(gl.LINEAR);
    glCv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; olvidarLote(); for (const k of Object.keys(F)) delete F[k]; lutDe = ''; });
    return true;
  } catch (e) { console.warn('imagen de cine:', e); cineGL.soportado = false; gl = null; return false; }
}
const subir = (t: WebGLTexture, src: TexImageSource) => { const g = gl!; g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); };
const usar = (p: WebGLProgram, texs: [string, WebGLTexture][]) => { const g = gl!; g.useProgram(p); texs.forEach(([n, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); const u = g.getUniformLocation(p, n); if (u) g.uniform1i(u, i); }); };
const quad = () => gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
const U = (p: WebGLProgram, n: string) => gl!.getUniformLocation(p, n);

// calidades: 0 la mejor, 3 la más baja (en el teléfono arranca en 1)
const CAL = [
  { atm: 2, bloom: 4, luces: 32, haz: 4, sombras: 1 },
  { atm: 2, bloom: 4, luces: 24, haz: 3, sombras: 1 },
  { atm: 4, bloom: 8, luces: 16, haz: 2, sombras: 0 },
  { atm: 4, bloom: 8, luces: 10, haz: 0, sombras: 0 },
];
const telefono = (() => { try { return matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod/.test(navigator.userAgent); } catch { return false; } })();
cineGL.calidad = telefono ? 1 : 0;

// guardia (25 dic 2026, Rick en su PC: «trato de cambiar la imagen a cine y a los 10 segundos vuelve a la clásica»). Antes bajaba la calidad con más de 33 ms por cuadro y en la
// más baja la APAGABA: una pantalla de 60 a 30 cuadros parejos (o el ahorro de energía del navegador, que corta a 30) da justo 33,3. Ahora lo que el jugador eligió NO se le quita
// nunca. Si va por debajo de 24 cuadros por segundo 4 s seguidos (sin contar mientras bajan dibujos) prueba un escalón menos y compara 4 s contra 4 s: si no mejora un 12 %, la
// tarjeta no era el problema, vuelve a la calidad que tenía y no prueba más en toda la sesión. Si con la más liviana sigue por debajo de 14, lo dice una sola vez.
// `__cineGuardiaVieja` la de antes.
type Vista = { t: number; s: number; n: number };
const vista = (t: number): Vista => ({ t, s: 0, n: 0 }), mediaDe = (v: Vista) => v.s / Math.max(1, v.n);
let ultimoT = 0, media = 16, lentoDesde = 0, desdeT = 0, lenta: Vista | null = null, prueba: { de: number; antes: number; v: Vista } | null = null, quieta = false, avisada = false;
let alApagar: ((porque: string) => void) | null = null;
export const fijarAvisoCine = (f: (porque: string) => void) => { alApagar = f; };
function vigilar() {
  const w = window as any, ahora = performance.now();
  const cortar = () => { if (prueba) cineGL.calidad = prueba.de; prueba = null; lenta = null; lentoDesde = 0; desdeT = ahora; };
  if (!ultimoT || ahora - ultimoT > 1500) { ultimoT = ahora; media = 16; cortar(); return; } // (pestaña dormida, menú o zona nueva: se empieza de cero)
  const dt = ahora - ultimoT; ultimoT = ahora; media = media * 0.9 + dt * 0.1; cineGL.msCuadro = media;
  if (w.__cineSinGuardia || w.__cineCalidad != null) return;
  if (w.__cineGuardiaVieja) {
    if (ahora - desdeT < 4000) return;
    if (media > 33) { if (!lentoDesde) lentoDesde = ahora; else if (ahora - lentoDesde > (cineGL.calidad < 3 ? 3000 : 4000)) { lentoDesde = 0; desdeT = ahora; if (cineGL.calidad < 3) cineGL.calidad++; else { cineGL.on = false; cineGL.apagadaPorLenta = true; alApagar?.('lenta'); } } } else lentoDesde = 0;
    return;
  }
  if (quieta) return;
  if (bajandoAlgo()) { cortar(); return; } // (esos cuadros se traban por lo que baja, no por la imagen)
  if (ahora - desdeT < 3000) return;
  if (prueba) { // el primer segundo se arman los lienzos del tamaño nuevo: no cuenta
    if (ahora - prueba.v.t < 1000) return;
    prueba.v.s += dt; prueba.v.n++; if (ahora - prueba.v.t < 5000) return;
    if (mediaDe(prueba.v) > prueba.antes * 0.88) { cineGL.calidad = prueba.de; quieta = true; }
    prueba = null; lenta = null; desdeT = ahora - 3000; return;
  }
  if (media < 42) { lenta = null; return; }
  lenta ??= vista(ahora); lenta.s += dt; lenta.n++; if (ahora - lenta.t < 4000) return;
  const m = mediaDe(lenta); lenta = null;
  if (cineGL.calidad < 3) { prueba = { de: cineGL.calidad, antes: m, v: vista(ahora) }; cineGL.calidad++; }
  else { quieta = true; if (m > 70 && !avisada) { avisada = true; alApagar?.('lenta'); } }
}

export interface ParamCine { zona: { id: string; tipo: string; tema?: string; oscuridad: number }; oscuro: number; tinta?: V3; org: [number, number]; rel: [HTMLCanvasElement, HTMLCanvasElement] | 'lote' | null; t: number; lluvia?: boolean }
/** La tarjeta donde se junta el relieve del cuadro (relieve_lote.ts), o null si va por los dos lienzos de siempre. `__relieveLienzo` lo de antes. */
export function loteCine(): WebGL2RenderingContext | null { const wq = window as any; if (telefono || !cineActivo() || !labLuz.on || wq.__cineSinRelieve || wq.__relieveLienzo || !iniciar()) { wq.__loteUsa = false; return null; } wq.__loteUsa = true; return gl; }
/**
 * Al terminar el mundo (en vez de la oscuridad 2D): alumbra, pone la atmósfera, el resplandor y la película. `tr` es la
 * transformación del pase del mundo (lleva al lienzo). Devuelve false si no se pudo (queda lo de siempre).
 */
export function aplicarCine(c: CanvasRenderingContext2D, luces: LuzCine[], tr: DOMMatrix, p: ParamCine): boolean {
  vigilar(); if (!cineActivo()) return false;
  const t0 = performance.now();
  if (!iniciar()) return false;
  const g = gl!, w = c.canvas.width, h = c.canvas.height, wq = window as any;
  const cal = CAL[Math.max(0, Math.min(3, wq.__cineCalidad ?? cineGL.calidad))];
  if (glCv!.width !== w || glCv!.height !== h) { glCv!.width = w; glCv!.height = h; }
  const [nomPeli, peli] = peliDe(p.zona);
  if (lutDe !== nomPeli) { g.bindTexture(g.TEXTURE_2D, T.lut); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1024, 32, 0, g.RGBA, g.UNSIGNED_BYTE, armarLut(peli.grado)); lutDe = nomPeli; }
  subir(T.C, c.canvas);
  // (en el teléfono, sin relieve aunque la luz avanzada esté encendida: el relieve subido son 19 MB más y la memoria manda)
  const conRel = !!p.rel && labLuz.on && !wq.__cineSinRelieve && (!telefono || wq.__cineRelieveTel);
  if (conRel) { if (p.rel === 'lote') { try { volcarLote(T.N, T.A, w, h); g.activeTexture(g.TEXTURE0); } catch (e) { console.warn('relieve en lote:', e); wq.__relieveLienzo = true; return false; } } else { subir(T.N, p.rel![0]); subir(T.A, p.rel![1]); soltarBlancos(); } }
  // las luces al lienzo (las de los fuegos primero para los haces: las más fuertes y cercanas al centro)
  const k = tr.a, lp = new Float32Array(MAXL * 4), lc = new Float32Array(MAXL * 4);
  const ls = luces.map((l) => ({ l, x: tr.a * l.x + tr.c * l.y + tr.e, y: tr.b * l.x + tr.d * l.y + tr.f, r: l.r * k * 1.25 }))
    .filter((q) => q.x > -q.r && q.x < w + q.r && q.y > -q.r && q.y < h + q.r)
    .map((q) => ({ ...q, d: Math.hypot(q.x - w / 2, q.y - h / 2) - q.r, peso: q.l.blanca || (q.l as any).de ? -1 : Math.min(1.4, q.l.k) * q.r / Math.max(60 * k, Math.hypot(q.x - w / 2, q.y - h / 2)) }))
    .sort((a, b) => a.d - b.d).slice(0, cal.luces)
    .sort((a, b) => b.peso - a.peso);
  const kHeroe = p.zona.tipo === 'pueblo' ? 0.75 : p.zona.oscuridad >= 0.9 ? 0.6 : 0.52;
  // (lo que lleva el héroe encima, la llama del arma o su aura, alumbra el piso pero a media fuerza: entero quemaba al héroe y armaba
  //  una nube a su alrededor, como el tinte a 0,3 de la luz clásica)
  ls.forEach((q, i) => { const l = q.l; const ka = l.blanca ? -(0.8 + 0.7 * kHeroe) * l.k : Math.min(1.5, 0.5 + l.k * 0.95) * ((l as any).de ? 0.45 : 1);
    const cc = l.blanca ? [1, 0.88, 0.72] : [l.c[0] / 255, l.c[1] / 255, l.c[2] / 255];
    lp.set([q.x, q.y, l.h * k, q.r], i * 4); lc.set([cc[0], cc[1], cc[2], ka], i * 4); });
  if (wq.__cineDbg) wq.__cineLs = { amb: 1 - p.oscuro, k, w, h, ls: ls.map((q, i) => ({ x: Math.round(q.x), y: Math.round(q.y), r: Math.round(q.r / k), fz: +lc[i * 4 + 3].toFixed(2), h: q.l.h, c: q.l.c, de: !!(q.l as any).de, blanca: !!q.l.blanca })) }; // (pruebas: las luces de este cuadro)
  // el tamaño de la fuente en el aire (canvas px): la llama, no el alcance. Lo que lleva alguien (la mano del héroe, su aura) no
  const la = new Float32Array(MAXL); ls.forEach((q, i) => { const l = q.l as LuzCine & { de?: unknown; sinSombra?: boolean }; la[i] = l.blanca || l.de ? 0 : (18 + 26 * Math.min(1.2, l.k)) * k * Math.min(1.25, Math.max(0.6, l.h / 40)); });
  const nHaz = Math.min(cal.haz, ls.filter((q, i) => la[i] > 0).length);
  const amb = Math.max(0.04, 1 - p.oscuro), tinta = p.tinta ? p.tinta.map((v) => v / 255) : [0, 0, 0];
  const comun = (pr: WebGLProgram) => {
    g.uniform2f(U(pr, 'res'), w, h); g.uniform3f(U(pr, 'tr'), tr.a, tr.e, tr.f); g.uniform2f(U(pr, 'org'), p.org[0], p.org[1]);
    g.uniform1i(U(pr, 'nl'), ls.length); g.uniform4fv(U(pr, 'lp'), lp); g.uniform4fv(U(pr, 'lc'), lc);
    g.uniform1f(U(pr, 'amb'), amb); g.uniform1f(U(pr, 'osc'), p.oscuro); g.uniform3f(U(pr, 'tinta'), tinta[0], tinta[1], tinta[2]); g.uniform3f(U(pr, 'luna'), peli.luna[0], peli.luna[1], peli.luna[2]);
    g.uniform1f(U(pr, 'rel'), conRel ? 1 : 0); g.uniform1f(U(pr, 'pseudo'), wq.__cinePseudo ?? 1.6); g.uniform1f(U(pr, 't'), p.t); g.uniform1f(U(pr, 'oscH'), (75 / 61) * k);
  };
  const texBase: [string, WebGLTexture][] = [['tC', T.C], ['tN', T.N], ['tA', T.A]];
  // atmósfera
  const aw = Math.max(1, Math.round(w / cal.atm)), ah = Math.max(1, Math.round(h / cal.atm)), mA = marco('atm', aw, ah);
  g.bindFramebuffer(g.FRAMEBUFFER, mA.f); g.viewport(0, 0, aw, ah);
  usar(P.atm, texBase); comun(P.atm);
  g.uniform1f(U(P.atm, 'dens'), (wq.__cineNiebla ?? 1) * peli.niebla); g.uniform1f(U(P.atm, 'kHaz'), peli.haz); g.uniform2f(U(P.atm, 'viento'), peli.viento[0], peli.viento[1]);
  { const vieja = !!wq.__cineQuema; g.uniform1f(U(P.atm, 'aRod'), vieja ? 90 : wq.__cineAireRod ?? 0.2); g.uniform1f(U(P.atm, 'aTope'), vieja ? 99 : wq.__cineAireTope ?? 0.42); }
  g.uniform3f(U(P.atm, 'nCol'), peli.nieblaCol[0], peli.nieblaCol[1], peli.nieblaCol[2]); g.uniform1i(U(P.atm, 'nHaz'), nHaz); g.uniform1fv(U(P.atm, 'la'), la);
  quad();
  // resplandor
  const bw = Math.max(1, Math.round(w / cal.bloom)), bh = Math.max(1, Math.round(h / cal.bloom)), mB = marco('b1', bw, bh), mB2 = marco('b2', bw, bh);
  g.bindFramebuffer(g.FRAMEBUFFER, mB.f); g.viewport(0, 0, bw, bh);
  usar(P.brillo, texBase); comun(P.brillo); g.uniform2f(U(P.brillo, 'pxIn'), cal.bloom / 2 / w, cal.bloom / 2 / h); quad();
  for (let pasada = 0; pasada < 2; pasada++) {
    g.bindFramebuffer(g.FRAMEBUFFER, mB2.f); usar(P.blur, [['t', mB.t]]); g.uniform2f(U(P.blur, 'dir'), (1.3 + pasada * 1.4) / bw, 0); quad();
    g.bindFramebuffer(g.FRAMEBUFFER, mB.f); usar(P.blur, [['t', mB2.t]]); g.uniform2f(U(P.blur, 'dir'), 0, (1.3 + pasada * 1.4) / bh); quad();
  }
  // la luz por punto del mundo
  const bx = Math.floor(-tr.e / k) - 1, by = Math.floor(-tr.f / k) - 1, lw = Math.ceil(w / k) + 3, lh = Math.ceil(h / k) + 3;
  const escL = hdr ? 1 : 0.25, mL = marco('luz', lw, lh, hdr, true);
  g.bindFramebuffer(g.FRAMEBUFFER, mL.f); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); g.viewport(0, 0, lw, lh);
  usar(P.luz, texBase); comun(P.luz);
  g.uniform2f(U(P.luz, 'base'), bx, by); g.uniform2f(U(P.luz, 'dimL'), lw, lh); g.uniform1f(U(P.luz, 'escL'), escL); g.uniform1f(U(P.luz, 'kAmb'), wq.__cineAmb ?? peli.amb);
  { const vieja = !!wq.__cineQuema; g.uniform1f(U(P.luz, 'gan'), vieja ? 1.5 : wq.__cineGan ?? 1.5); g.uniform1f(U(P.luz, 'rod'), vieja ? 90 : wq.__cineRod ?? 0.65); g.uniform1f(U(P.luz, 'tope'), vieja ? 99 : wq.__cineTope ?? 1.25); }
  g.uniform1f(U(P.luz, 'moja'), (wq.__cineMoja ?? 1) * (p.lluvia ? peli.moja : peli.moja * 0.25)); g.uniform1f(U(P.luz, 'sombras'), cal.sombras && !wq.__cineSinSombras ? 1 : 0);
  quad();
  g.drawBuffers([g.COLOR_ATTACHMENT0]);
  // todo junto
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h);
  usar(P.fin, [...texBase, ['tAt', mA.t], ['tB', mB.t], ['tLut', T.lut], ['tL', mL.t], ['tR', mL.t2!]]); comun(P.fin);
  g.uniform2f(U(P.fin, 'base'), bx, by); g.uniform1f(U(P.fin, 'lluvia'), p.lluvia ? (wq.__cineLluvia ?? 1) : 0); g.uniform2f(U(P.fin, 'dimL'), lw, lh); g.uniform1f(U(P.fin, 'escL'), escL);
  g.uniform1f(U(P.fin, 'kAtm'), wq.__cineAtm ?? 1); g.uniform1f(U(P.fin, 'kBloom'), (wq.__cineBloom ?? 1) * peli.bloom); g.uniform1f(U(P.fin, 'kVig'), peli.vin);
  g.uniform1f(U(P.fin, 'kMot'), (wq.__cineMotas ?? 1) * peli.motas); g.uniform1f(U(P.fin, 'cell'), 20); g.uniform2f(U(P.fin, 'motVel'), peli.motasVel[0], peli.motasVel[1]);
  g.uniform3f(U(P.fin, 'motCol'), peli.motasCol[0], peli.motasCol[1], peli.motasCol[2]);
  quad();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'copy'; c.drawImage(glCv!, 0, 0); c.restore();
  cineGL.ms = cineGL.ms * 0.9 + (performance.now() - t0) * 0.1;
  cineGL.ultimo = `${nomPeli} cal${CAL.indexOf(cal)} luces${ls.length} haz${nHaz} rel${conRel ? 1 : 0}`;
  return true;
}

/** Memoria de la tarjeta que pide la tubería (MB): el lienzo del WebGL, el cuadro subido, el relieve si va, y los marcos. */
export function memoriaCine(): number {
  if (!gl || !glCv) return 0;
  let b = glCv.width * glCv.height * 4 * 2 /* el lienzo y su copia para pegar */ + glCv.width * glCv.height * 4 /* el cuadro */;
  if (labLuz.on) b += glCv.width * glCv.height * 4 * 2;
  for (const m of Object.values(F)) b += m.w * m.h * (hdr && m.t2 ? 8 : 4) * (m.t2 ? 2 : 1);
  b += 1024 * 32 * 4;
  return b / 1048576;
}
(window as any).__memoriaCine = memoriaCine;
/** (pruebas, t5720) El relieve y el alto con que se alumbró el último cuadro, leídos de la tarjeta. */
(window as any).__cineRelieve = (cual: 'N' | 'A') => { if (!gl || !glCv) return null; const g = gl, f = g.createFramebuffer(), w = glCv.width, h = glCv.height, d = new Uint8Array(w * h * 4); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, T[cual], 0); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, d); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); return { w, h, d }; };
