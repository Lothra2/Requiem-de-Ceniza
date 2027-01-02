// Los cofres (29 dic 2026, Rick: «mejora cofres y su sonido»). Antes eran la pieza del juego de pixel que cambiaba de forma a saltos. Ahora son de verdad: el cuerpo de tablas por un lado y la tapa por otro, con su bisagra.
// Cuatro: el de madera con sogas, el herrado con candado, el noble (laca, oro y terciopelo) y el maldito. Cerrado, al acercarte, un hilo de luz le corre por la rendija. Al abrirlo salta el pestillo, la tapa sube con peso,
// pega en su tope y vuelve un poco, la luz de adentro alumbra lo de alrededor y el oro sale de la boca. No frena al que juega: el botín cae en el mismo instante de siempre (main.ts). `__cofresViejos` como antes.
import * as T from 'three';
import { sonarEn, type Juego } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import { Movil } from './guion3d';
import { calidad, type Pintor } from './luz';
import { Cantero, CL, type V3 } from './moldes3d';
import type { Puesta } from './piezas';
import { DE } from './solidos';
import { comunes, RUIDO_GLSL } from './materia';

const G = globalThis as any, R = Math.random, ES = /^(com_)?cofre(_(madera|hierro|herrado|noble|ornado|maldito|gg))?$|^camp_baul$/;
/** Los rayos de la boca: un abanico de haces que miran a la cámara, más vivos abajo, cada uno con su temblor. */
const V_RAYO = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; uniform vec3 uO, uL; uniform float uT; out vec2 vU; out float vK;
${RUIDO_GLSL}
void main() { float i = position.x, v = position.z, n = rn(vec2(i * 37., 3.)), a = i * 1.15 + (n - .5) * .3 + .05 * sin(uT * (1.1 + n) + i * 40.); vec3 l = normalize(uL), d = normalize(l * sin(a) + vec3(0., 1., 0.) * cos(a)); vec3 p = uO + uL * i * .92 + d * v * (3.1 + 2.2 * n); vec3 ojo = vec3(viewMatrix[0].z, viewMatrix[1].z, viewMatrix[2].z), r = normalize(cross(d, ojo)); p += r * position.y * mix(.07, .34 + .3 * n, v); vU = vec2(position.y, v); vK = .55 + .45 * sin(uT * (2.3 + 3. * n) + i * 90.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const F_RAYO = /* glsl */ `precision highp float; in vec2 vU; in float vK; uniform vec3 uC; uniform float uF; layout(location = 0) out vec4 o; void main() { float a = pow(1. - vU.y, 1.7) * (1. - vU.x * vU.x) * (1. - vU.x * vU.x) * vK * uF * .85; o = vec4(uC * a, 0.); }`;
type Tipo = 'madera' | 'hierro' | 'noble' | 'maldito';
const TIPO_DE = (id: string): Tipo => (/maldito/.test(id) ? 'maldito' : /noble|ornado/.test(id) ? 'noble' : /herrado|hierro|gg|baul/.test(id) ? 'hierro' : 'madera');
/** Los tiempos de la tapa (los mismos de sus sonidos: hornear/sonido/oro3d.py): cuándo empieza a subir, cuándo pega en el tope, cuánto vuelve y cuándo se queda. */
const TAPA: Record<Tipo, { a: number; b: number; vuelve: number; c: number; max: number; son: string }> = { madera: { a: 0.1, b: 0.6, vuelve: 0.2, c: 0.98, max: 1.92, son: 'cofre3_madera' }, hierro: { a: 0.18, b: 0.74, vuelve: 0.1, c: 1.08, max: 1.84, son: 'cofre3_hierro' }, noble: { a: 0.36, b: 0.92, vuelve: 0.05, c: 1.3, max: 1.95, son: 'cofre3_noble' }, maldito: { a: 0.36, b: 0.92, vuelve: 0.05, c: 1.3, max: 1.95, son: 'cofre3_noble' } };
interface Pal { tabla: V3; veta: number; asp: number; hierro: V3; met: number; asph: number; forro: V3; bandas: number[]; seg: number; alza: number }
const PAL: Record<Tipo, Pal> = {
  madera: { tabla: [156, 112, 74], veta: 26, asp: 205, hierro: [58, 52, 48], met: 150, asph: 140, forro: [40, 26, 16], bandas: [-0.62, 0.62], seg: 6, alza: 0.4 },
  hierro: { tabla: [104, 74, 52], veta: 16, asp: 190, hierro: [112, 106, 102], met: 200, asph: 92, forro: [30, 21, 15], bandas: [-0.9, -0.34, 0.34, 0.9], seg: 6, alza: 0.46 },
  noble: { tabla: [176, 26, 24], veta: 12, asp: 78, hierro: [255, 176, 62], met: 205, asph: 58, forro: [112, 14, 22], bandas: [-0.93, 0, 0.93], seg: 4, alza: 0.5 },
  maldito: { tabla: [66, 46, 86], veta: 10, asp: 110, hierro: [112, 100, 128], met: 215, asph: 84, forro: [46, 12, 60], bandas: [-0.93, 0, 0.93], seg: 4, alza: 0.5 },
};
const fino = () => !calidad.movil, mzz = (a: number, b: number, k: number) => a + (b - a) * k;
/** Las tablas van a lo largo (la pintura trae la veta parada): se le da vuelta a lo que `f` dibuje. */
function larga(c: Cantero, f: () => void) { const u = c.m.uv, i0 = u.length; f(); for (let i = i0; i < u.length; i += 2) { const q = u[i]; u[i] = u[i + 1]; u[i + 1] = q; } }
/** En la nieve, los filos matados de cada tabla miran un poco para arriba y se pintaban de blanco: una raya de un punto por tabla, que titilaba al andar. Con esta marca (nada que se vea: un pelo de brillo) la nieve se junta solo en lo que mira para arriba de verdad (nieve_glsl.ts). */
function sinRayas<M extends { mt: number[] }>(m: M): M { for (let i = 3; i < m.mt.length; i += 4) m.mt[i] ||= 1; return m; }
function tabla(c: Cantero, p: Pal, k = 1) { const d = (c.R() - 0.5) * 2 * p.veta, f = k * (0.86 + c.R() * 0.28); c.usa(CL.tablas, [p.tabla[0] + d, p.tabla[1] + d * 0.7, p.tabla[2] + d * 0.45].map((q) => Math.max(4, Math.min(250, q * f))) as V3); c.asp = p.asp; c.metal = 0; }
/** Hierro forjado: el martillo lo dejó disparejo, y alguna pieza tiene su óxido (el oro solo su pátina). */
function hierro(c: Cantero, p: Pal, k = 1) { const f = k * (0.88 + c.R() * 0.24), ox = p.hierro[0] < 200 && c.R() < 0.3 ? 1 : 0; c.usa(0, (ox ? [1.05, 0.84, 0.7] : [1, 1, 1]).map((q, i) => Math.min(250, p.hierro[i] * f * q)) as V3); /* (pasado de 255 da la vuelta: el oro salía verde) */ c.asp = p.asph; c.metal = p.met; }
/** El cuerpo: tablas de verdad, con su hueco adentro. El frente es +z. */
function cuerpo(t: Tipo, W: number, D: number, H: number, sem: number) {
  const c = new Cantero(sem), p = PAL[t]; c.esc = 26; const x = W / 2, z = D / 2, g = 0.1, n = t === 'noble' || t === 'maldito' ? 2 : 3, y0 = 0.1;
  for (let i = 0; i < n; i++) { const a = y0 + ((H - y0) * i) / n, b = y0 + ((H - y0) * (i + 1)) / n - 0.014; for (const s of [1, -1]) larga(c, () => { tabla(c, p); c.caja(-x, a, s > 0 ? z - g : -z, x, b, s > 0 ? z : -z + g, { b: 0.024, ab: i === 0 }); tabla(c, p, 0.94); c.caja(s > 0 ? x - g : -x, a, -z + g, s > 0 ? x : -x + g, b, z - g, { b: 0.018 }); }); }
  c.usa(0, p.forro, 0.7); c.asp = 235; c.caja(-x + g, 0.12, -z + g, x - g, 0.18, z - g, { b: 0.01 }); // el fondo
  c.sombra = false; for (const s of [1, -1]) { c.cara([[-x + g, 0.18, s * (z - g - 0.004)], [x - g, 0.18, s * (z - g - 0.004)], [x - g, H - 0.03, s * (z - g - 0.004)], [-x + g, H - 0.03, s * (z - g - 0.004)]], [0, 0, -s], [0.35, 0.35, 0.9, 0.9]); c.cara([[s * (x - g - 0.004), 0.18, -z + g], [s * (x - g - 0.004), 0.18, z - g], [s * (x - g - 0.004), H - 0.03, z - g], [s * (x - g - 0.004), H - 0.03, -z + g]], [-s, 0, 0], [0.35, 0.35, 0.9, 0.9]); } c.sombra = true;
  // el zócalo y los pies
  if (t === 'madera') { tabla(c, p, 0.72); c.caja(-x - 0.05, 0, z - 0.1, x + 0.05, 0.13, z + 0.05, { ab: true }); tabla(c, p, 0.72); c.caja(-x - 0.05, 0, -z - 0.05, x + 0.05, 0.13, -z + 0.1); }
  else if (t === 'hierro') { hierro(c, p, 0.8); c.caja(-x - 0.05, 0, -z - 0.05, x + 0.05, 0.12, z + 0.05, { b: 0.03 }); }
  else { hierro(c, p); c.caja(-x - 0.05, 0.08, -z - 0.05, x + 0.05, 0.17, z + 0.05, { b: 0.03 }); for (const a of [-1, 1]) for (const b of [-1, 1]) c.bola([a * (x - 0.03), 0.08, b * (z - 0.03)], [0.13, 0.1, 0.13], fino() ? 8 : 6); }
  // los herrajes: fajas que suben por el frente y por detrás, cantoneras y remaches
  const an = t === 'hierro' ? 0.085 : 0.06; for (const u of p.bandas) { const X = u * (x - an - 0.02); hierro(c, p); c.caja(X - an, 0.06, z - 0.02, X + an, H, z + 0.045, { b: 0.014 }); c.caja(X - an, 0.06, -z - 0.045, X + an, H, -z + 0.02, { b: 0.014 }); if (fino()) for (const y of [0.24, H * 0.55, H - 0.1]) { hierro(c, p, 1.25); c.bola([X, y, z + 0.05], 0.036, 5); } }
  if (t !== 'madera') { hierro(c, p, 1.05); c.caja(-x - 0.03, H - 0.1, -z - 0.03, -x + 0.05, H, z + 0.03, { b: 0.012 }); c.caja(x - 0.05, H - 0.1, -z - 0.03, x + 0.03, H, z + 0.03, { b: 0.012 }); c.caja(-x, H - 0.1, z - 0.04, x, H, z + 0.034, { b: 0.012 }); }
  // las asas de los costados: soga en el de madera, argolla en los demás
  for (const s of [1, -1]) { const L: V3[] = [], m = fino() ? 7 : 5; for (let i = 0; i <= m; i++) { const a = (i / m) * Math.PI; L.push([s * (x + 0.04 + 0.11 * Math.sin(a)), H * 0.66 - 0.17 * Math.sin(a), -0.2 + (i / m) * 0.4]); } if (t === 'madera') { c.usa(0, [112, 86, 52]); c.asp = 245; c.metal = 0; const S = fino() ? 18 : 9; for (const q of [0, Math.PI]) { const K: V3[] = []; for (let i = 0; i <= S; i++) { const u = i / S, a = u * Math.PI, w = q + u * 15; K.push([s * (x + 0.05 + 0.12 * Math.sin(a) + Math.cos(w) * 0.021), H * 0.66 - 0.17 * Math.sin(a) + Math.sin(w) * 0.021, -0.2 + u * 0.4]); } c.ti = q ? [128, 100, 62] : [98, 74, 44]; c.tubo(K, 0.03, 4, { tapa: true }); } } else { hierro(c, p, 0.9); c.tubo(L, 0.034, 6, { tapa: true }); hierro(c, p, 1.1); for (const q of [-0.2, 0.2]) c.caja(s > 0 ? x : -x - 0.06, H * 0.66 - 0.05, q - 0.045, s > 0 ? x + 0.06 : -x, H * 0.66 + 0.05, q + 0.045, { b: 0.012 }); } }
  // los clavos de las tablas, y en el noble la filigrana de oro de cada panel
  if (t === 'madera' && fino()) for (const u of [-0.94, -0.52, -0.72, 0.52, 0.72, 0.94]) for (let i = 0; i < 3; i++) { c.usa(0, [30, 26, 24]); c.metal = 120; c.asp = 150; c.bola([u * x, y0 + ((H - y0) * (i + 0.5)) / 3 + (c.R() - 0.5) * 0.04, z + 0.002], 0.018, 4); }
  if (t === 'noble' || t === 'maldito') for (const u of [-0.47, 0.47]) { const X = u * x, Y = (H - 0.1 + 0.17) / 2, a = x * 0.33, b = H * 0.22, K: V3[] = [], S = fino() ? 16 : 9; for (let i = 0; i <= S; i++) { const w = (i / S) * Math.PI * 2, q = 1 + 0.13 * Math.cos(w * 4); K.push([X + Math.cos(w) * a * q, Y + Math.sin(w) * b * q, z + 0.014]); } hierro(c, p, 1.08); c.tubo(K, 0.017, 4); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.tubo([[X + dx * a * 0.16, Y + dy * b * 0.16, z + 0.014], [X + dx * a * 0.72, Y + dy * b * 0.72, z + 0.012]], [0.022, 0.006], 4); c.usa(0, t === 'noble' ? [196, 16, 26] : [150, 60, 230]); c.metal = 0; c.asp = 30; c.pasa = 110; c.brilla = 20; c.bola([X, Y, z + 0.02], [0.042, 0.042, 0.03], 6); c.pasa = 0; c.brilla = 0; }
  // la cerradura
  if (t === 'madera') { hierro(c, p, 0.9); c.caja(-0.13, H - 0.32, z, 0.13, H - 0.06, z + 0.04, { b: 0.014 }); c.usa(0, [10, 8, 7]); c.metal = 0; c.caja(-0.022, H - 0.25, z + 0.03, 0.022, H - 0.15, z + 0.045, { b: 0.004 }); }
  if (t === 'noble') { hierro(c, p, 1.08); c.torno(0, 0, 0, [[0.0005, 0]], 3); c.caja(-0.17, H - 0.42, z, 0.17, H - 0.06, z + 0.05, { b: 0.03 }); c.usa(0, [14, 8, 6]); c.metal = 0; c.bola([0, H - 0.21, z + 0.05], [0.036, 0.036, 0.012], 6); c.caja(-0.018, H - 0.33, z + 0.04, 0.018, H - 0.21, z + 0.058, { b: 0.004 }); }
  if (t === 'maldito') { c.calavera([0, H - 0.5, z + 0.06], 0.42, 0); }
  return sinRayas(c.m);
}
/** La tapa, con el cero en la bisagra (arriba y atrás): z va de 0 al frente. Se ve por fuera y por dentro. */
function tapa(t: Tipo, W: number, D: number, sem: number) {
  const c = new Cantero(sem + 7), p = PAL[t]; c.esc = 26; const x = W / 2 + 0.02, D2 = D + 0.03, n = p.seg, A = p.alza, P = (i: number, r = 0): [number, number] => { const a = (Math.PI * i) / n; return [Math.sin(a) * (A + r), D2 / 2 - Math.cos(a) * (D2 / 2 + r)]; }, N = (i: number, s = 1): V3 => { const [y0, z0] = P(i), [y1, z1] = P(i + 1), l = Math.hypot(y1 - y0, z1 - z0); return [0, ((z1 - z0) / l) * s, (-(y1 - y0) / l) * s]; };
  for (let i = 0; i < n; i++) { const [y0, z0] = P(i), [y1, z1] = P(i + 1), [a0, b0] = P(i, -0.09), [a1, b1] = P(i + 1, -0.09), h = 0.012, e = c.esc, o1 = c.R() * 400, o2 = c.R() * 400, l1 = Math.hypot(y1 - y0, z1 - z0); tabla(c, p, 1.04); c.corre = [0, 0]; c.cara([[-x, y0, z0 + (i ? h * 0.5 : 0)], [x, y0, z0 + (i ? h * 0.5 : 0)], [x, y1, z1], [-x, y1, z1]], N(i), 1, [[o1, o2], [o1, o2 + 2 * x * e], [o1 + l1 * e, o2 + 2 * x * e], [o1 + l1 * e, o2]]); c.sombra = false; c.usa(0, p.forro); c.asp = 235; c.metal = 0; c.cara([[-x + 0.08, a0, b0], [x - 0.08, a0, b0], [x - 0.08, a1, b1], [-x + 0.08, a1, b1]], N(i, -1), [0.8, 0.8, 0.8, 0.8]); c.sombra = true;
    for (const s of [1, -1]) { tabla(c, p, 0.86); c.cara([[s * x, 0, D2 / 2], [s * x, y0, z0], [s * x, y1, z1]], [s, 0, 0]); c.usa(0, p.forro, 0.7); c.asp = 235; c.sombra = false; c.cara([[s * (x - 0.08), 0, D2 / 2], [s * (x - 0.08), a0, b0], [s * (x - 0.08), a1, b1]], [-s, 0, 0]); c.sombra = true; } }
  // el canto de abajo
  tabla(c, p, 0.7); const b = 0.09; c.cara([[-x, 0, 0], [x, 0, 0], [x, 0, b], [-x, 0, b]], [0, -1, 0]); c.cara([[-x, 0, D2 - b], [x, 0, D2 - b], [x, 0, D2], [-x, 0, D2]], [0, -1, 0]); for (const s of [1, -1]) c.cara([[s * x, 0, b], [s * x, 0, D2 - b], [s * (x - b), 0, D2 - b], [s * (x - b), 0, b]], [0, -1, 0]);
  // las fajas siguen por encima, y el faldón de hierro al frente
  const an = t === 'hierro' ? 0.085 : 0.06, r = 0.042; for (const u of p.bandas) { const X = u * (W / 2 - an - 0.02); for (let i = 0; i < n; i++) { const [y0, z0] = P(i, r), [y1, z1] = P(i + 1, r), [a0, b0] = P(i), [a1, b1] = P(i + 1); hierro(c, p, 1.04); c.cara([[X - an, y0, z0], [X + an, y0, z0], [X + an, y1, z1], [X - an, y1, z1]], N(i)); for (const s of [1, -1]) c.cara([[X + s * an, a0, b0], [X + s * an, y0, z0], [X + s * an, y1, z1], [X + s * an, a1, b1]], [s, 0, 0]); if (fino() && i > 0) { hierro(c, p, 1.25); c.bola([X, y0, z0], 0.036, 5); } } }
  hierro(c, p, 1.02); if (t !== 'madera') { c.caja(-x - 0.012, -0.01, D2 - 0.05, x + 0.012, 0.085, D2 + 0.035, { b: 0.014, ab: true }); for (const s of [1, -1]) c.caja(s > 0 ? x - 0.04 : -x - 0.03, -0.01, 0, s > 0 ? x + 0.03 : -x + 0.04, 0.075, D2, { b: 0.012, ab: true }); }
  // la aldaba que baja sobre la cerradura
  if (t !== 'maldito') { hierro(c, p, 1.1); c.caja(-0.075, -0.2, D2 + 0.012, 0.075, 0.12, D2 + 0.075, { b: 0.016, ab: true }); }
  if (t === 'noble') { hierro(c, p, 1.1); c.torno(0, A + 0.03, D2 / 2, [[0.2, 0], [0.18, 0.05], [0.11, 0.09]], fino() ? 10 : 7); c.usa(0, [190, 14, 22]); c.asp = 28; c.metal = 0; c.pasa = 120; c.brilla = 26; c.bola([0, A + 0.13, D2 / 2], [0.1, 0.075, 0.1], 7); c.pasa = 0; c.brilla = 0; }
  if (t === 'noble' || t === 'maldito') { const [y0, z0] = P(n - 2, 0.012), [y1, z1] = P(n - 1, 0.012); for (const u of [-0.47, 0.47]) { const K: V3[] = [], S = fino() ? 12 : 8; for (let i = 0; i <= S; i++) { const w = (i / S) * Math.PI * 2, v = 0.5 + Math.sin(w) * 0.3; K.push([u * x + Math.cos(w) * x * 0.3, mzz(y0, y1, v), mzz(z0, z1, v)]); } hierro(c, p, 1.08); c.tubo(K, 0.016, 4); } }
  if (t === 'maldito') { hierro(c, p, 0.9); for (const u of [-0.6, -0.2, 0.2, 0.6]) c.torno(u * x, A + 0.02, D2 / 2, [[0.06, 0], [0.045, 0.1], [0.0005, 0.26]], 5); }
  return sinRayas(c.m);
}
/** El candado del herrado: suelto, para que salte. */
function candado() { const c = new Cantero(77), p = PAL.hierro; hierro(c, p, 1.2); c.caja(-0.11, -0.13, -0.045, 0.11, 0.07, 0.045, { b: 0.02, ab: true }); c.usa(0, [10, 9, 8]); c.metal = 0; c.caja(-0.018, -0.07, 0.04, 0.018, 0.01, 0.052, { b: 0.004 }); hierro(c, p, 1.05); const L: V3[] = []; for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI; L.push([Math.cos(a) * 0.065, 0.05 + Math.sin(a) * 0.1, 0]); } c.tubo(L, 0.02, 5); return c.m; }

interface Cofre { o: ObjZ; p: Puesta; t: Tipo; W: number; D: number; H: number; giro: number; b: Movil; l: Movil; k: Movil | null; /** lo que lleva abierto (-1 cerrado) */ s: number; v: string; ve: boolean; ang: number; pego: number; salio: boolean; cierra: number; kv: number[] }
export class Cofres3D {
  L: Cofre[] = []; private de = new Map<ObjZ, Cofre>(); private hilo = 0; private brasa = 0;
  constructor(public M: Mundo3D) {
    { const g = new T.BufferGeometry(), N = calidad.movil ? 6 : 11, p: number[] = []; for (let i = 0; i < N; i++) for (const [s, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) p.push((i + 0.5) / N - 0.5, s, v); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); this.rayos = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V_RAYO, fragmentShader: F_RAYO, uniforms: this.ur, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.rayos.frustumCulled = false; this.rayos.visible = false; }
    if (G.__cofresViejos) return; const pz = M.pz, pon0 = pz.pon, suyos = new Map<number, Cofre>();
    for (const p of [...pz.puestas]) {
      if (!ES.test(p.o.id) || !/^(cerrado|abierto|abriendo|con_oro|vacio)/.test(p.o.v)) continue; const q = pz.libro.piezas[p.o.id + '|cerrado']?.c ?? pz.libro.piezas[p.k]?.c; if (!q) continue; const y = /_y/.test(p.o.v), t = TIPO_DE(p.o.id), W = Math.max(1.7, Math.min(2.7, (q[3] - q[0]) / 16 - 0.1)), D = Math.max(1.2, Math.min(1.75, (q[4] - q[1]) / 16 - 0.1)), H = t === 'hierro' ? 0.84 : t === 'madera' ? 0.76 : 0.84, sem = Math.round(p.x * 31 + p.z * 17);
      const c: Cofre = { o: p.o, p, t, W, D, H, giro: y ? Math.PI / 2 : 0, b: new Movil(M, cuerpo(t, W, D, H, sem)), l: new Movil(M, tapa(t, W, D, sem)), k: t === 'hierro' && !/gg|baul/.test(p.o.id) ? new Movil(M, candado()) : null, s: -1, v: p.o.v, ve: pz.estado.image.data![p.n * 4 + 3] < 128, ang: 0, pego: 0, salio: false, cierra: 0, kv: [] };
      pon0(p.n, 3, 1); suyos.set(p.n, c); this.L.push(c); this.de.set(p.o, c); if (/^(abierto|abriendo|con_oro|vacio)/.test(c.v)) { c.s = 99; c.salio = true; c.pego = 2; } this.pone(c);
    }
    // la hierba no crece debajo de un cofre (se asomaba por adentro)
    for (const q of M.hierba.mallas) { const g = q.geometry, a = g.getAttribute('sitio')?.array as Float32Array | undefined, e = g.boundingSphere; if (!a?.length) continue; for (const c of this.L) { if (e && Math.hypot(e.center.x - c.p.x, e.center.z - c.p.z) > e.radius + 2) continue; const s = Math.sin(c.giro), k = Math.cos(c.giro); for (let i = 0; i < a.length; i += 4) { const dx = a[i] - c.p.x, dz = a[i + 2] - c.p.z; if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue; if (Math.abs(dx * k - dz * s) < c.W / 2 + 0.16 && Math.abs(dx * s + dz * k) < c.D / 2 + 0.16) a[i + 3] = 0; } } }
    pz.pon = (n, k, v) => { const c = k === 3 ? suyos.get(n) : undefined; if (c) { c.ve = v < 0.5; this.pone(c); } else pon0(n, k, v); };
  }
  entra(p: Pintor) { p.humo.add(this.rayos); for (const c of this.L) { p.lanzan.push(c.b.L, c.l.L); if (c.k) p.lanzan.push(c.k.L); } G.__cofre3 = (j: Juego, o: ObjZ) => this.suena(j, o); }
  /** Ese objeto lo lleva este taller (objetos3d.ts no le cambia la pieza). */
  tiene(o: ObjZ) { return this.de.has(o); }
  /** De qué boca sale lo que cae cerca de aquí. */
  /** Los rayos que salen de la boca cuando se abre (uno solo a la vez). */ rayos: T.Mesh; private ur = { uT: comunes.uT, uO: { value: new T.Vector3() }, uL: { value: new T.Vector3() }, uC: { value: new T.Vector3() }, uF: { value: 0 } }; private suyo: Cofre | null = null;
  boca = (x: number, z: number): [number, number, number, number] | null => { for (const c of this.L) if (c.s >= 0 && c.s < 1.6 && Math.hypot(c.p.x - x, c.p.z - z) < 4) { const q = TAPA[c.t]; return [c.p.x, c.p.y + c.H, c.p.z, Math.max(0, q.a + (q.b - q.a) * 0.74 - c.s)]; } return null; }; /* (y cuánto falta para que la tapa deje salir) */
  private suena(j: Juego, o: ObjZ): boolean { const c = this.de.get(o); if (!c) return false; sonarEn(j, TAPA[c.t].son, c.p.x, c.p.z, 1, c.t === 'maldito' ? 0.84 : 1); return true; }
  private pone(c: Cofre, tm = 0) {
    const ve = c.ve; for (const m of [c.b, c.l, c.k]) if (m) m.o.visible = ve; if (!ve) return; const { x, y, z } = c.p, s = Math.sin(c.giro), k = Math.cos(c.giro), r = () => (R() - 0.5) * tm; const X = x + r(), Z = z + r(); c.b.pon(X, y, Z, c.giro); const h = -c.D / 2 - 0.015; c.l.pon(X + s * h, y + c.H + 0.004, Z + k * h, c.giro, -c.ang);
    if (c.k) { if (c.kv.length) c.k.pon(c.kv[0], c.kv[1], c.kv[2], c.giro + c.kv[6], c.kv[7], c.kv[8]); else { const f = c.D / 2 + 0.11; c.k.pon(X + s * f, y + c.H - 0.24, Z + k * f, c.giro); } }
  }
  paso(dt: number, j: Juego) {
    const M = this.M, h = j.heroe; this.hilo += dt; this.brasa -= dt;
    for (const c of this.L) {
      if (!c.ve) continue; const T0 = TAPA[c.t], d = Math.hypot(c.p.x - h.x, c.p.z - h.y), o = c.o;
      if (o.v !== c.v) { const ab = /^abri/.test(o.v), a0 = /^abri/.test(c.v) || c.s >= 0; c.v = o.v; if (ab && c.s < 0) { c.s = 0; c.pego = 0; c.salio = false; c.cierra = 0; this.abre(c, j); } else if (/^cerrado/.test(o.v) && a0) { c.cierra = 0.34; c.s = -1; } }
      if (o.tag === 'baul') { const q = G.__ui?.izq === 'cofre' && d < 7; if (q && c.s < 0 && !c.cierra) { c.s = 0; c.pego = 0; c.salio = true; this.abre(c, j); sonarEn(j, T0.son, c.p.x, c.p.z, 0.8); } else if (!q && c.s >= 0) { c.cierra = 0.34; c.s = -1; sonarEn(j, 'puerta', c.p.x, c.p.z, 0.5, 1.2); } } /* (el baúl del pueblo se abre con su panel y se cierra al irte) */
      if (c.cierra > 0) { c.cierra = Math.max(0, c.cierra - dt); const u = c.cierra / 0.34; c.ang = T0.max * u * u; this.pone(c); if (!c.cierra) { M.oro?.quita(c); M.poder.soplo(c.p.x, c.p.z, 3, 0.3); } continue; }
      if (c.s < 0) { // cerrado y cerca: el hilo de luz que se escapa por la rendija
        if (d < 7 && o.tag && this.brasa <= 0) { const u = ((this.hilo * 0.55 + c.p.x * 0.13) % 1.9) - 0.1; if (u < 1.05) { const a = (u - 0.5) * c.W, f = c.D / 2 + 0.05, s = Math.sin(c.giro), k = Math.cos(c.giro), m = c.t === 'maldito'; M.motas.echa({ x: c.p.x + k * a + s * f, y: c.p.y + c.H + 0.015, z: c.p.z - s * a + k * f, vy: 0.12, dur: 0.42, r: m ? 5 : 9, g: m ? 1.6 : 5.4, b: m ? 9 : 1.4, ta: 0.034, gr: 0, roce: 0 }); } } continue;
      }
      if (c.s > 60) { if (c.ang !== T0.max - 0.02) { c.ang = T0.max - 0.02; this.pone(c); } continue; }
      c.s = Math.max(c.s, 0) + dt; const s = c.s, y = c.p.y + c.H;
      if (s < T0.a) c.ang = 0.05 * Math.max(0, Math.sin((s / T0.a) * Math.PI)); else if (s < T0.b) { const u = (s - T0.a) / (T0.b - T0.a); c.ang = T0.max * (0.35 * u * (2 - u) * u + 0.65 * u ** 2.3) / 1; c.ang = Math.min(T0.max, c.ang); } else { const u = Math.min(1, (s - T0.b) / (T0.c - T0.b)); c.ang = T0.max - T0.vuelve * Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) ** 1.2 - 0.02 * u; }
      if (s >= T0.b && !c.pego) { c.pego = 1; j.sacudida = Math.max(j.sacudida, c.t === 'madera' ? 0.05 : 0.1); this.polvo(c); }
      if (s >= Math.max(0.46, T0.a + (T0.b - T0.a) * 0.74) && !c.salio) { c.salio = true; const n = M.oro ? 2 + Math.floor(R() * 2) : 0; M.oro?.vacia(c, c.p.y + 0.2, n); }
      // la fuente de chispas de oro
      if (s > T0.a && s < T0.b + 1.1 && R() < dt * (s < T0.b + 0.2 ? 70 : 22) * (calidad.movil ? 0.6 : 1)) { const a = R() * 6.28, v = 0.4 + R() * 1.7, m = c.t === 'maldito'; M.motas.echa({ x: c.p.x + (R() - 0.5) * c.W * 0.6, y: y - 0.1, z: c.p.z + (R() - 0.5) * c.D * 0.5, vx: Math.cos(a) * v, vy: 3 + R() * 4.6, vz: Math.sin(a) * v, dur: 0.7 + R() * 0.9, r: m ? 3 : 6.4, g: m ? 0.8 : 4, b: m ? 6.6 : 0.9, ta: 0.024 + R() * 0.016, gr: 8, roce: 1, rebota: 0.4 }); }
      // el candado que salta
      if (c.k && c.kv.length && c.kv[1] > -90) { const q = c.kv; if (q[9] < 90) { q[4] -= 21 * dt; q[0] += q[3] * dt; q[1] += q[4] * dt; q[2] += q[5] * dt; q[7] += q[10] * dt; q[8] += q[11] * dt; const g = M.altura(q[0], q[2]) + 0.06; if (q[1] < g) { q[1] = g; if (q[4] < -2.2) { q[4] *= -0.34; q[3] *= 0.5; q[5] *= 0.5; q[10] *= 0.5; q[11] *= 0.5; sonarEn(j, 'oro3_cae', q[0], q[2], 0.35, 0.62); } else { q[9] = 99; q[7] = Math.PI / 2; q[8] = 0; } } } }
      this.pone(c, s < T0.a ? 0.018 : 0); if (s > T0.c && /^abriendo/.test(o.v) && o.id !== 'cofre_gg') { o.v = o.v.endsWith('_y') ? 'abierto_y' : 'abierto'; c.v = o.v; } if (s > T0.c + 1.3) c.s = 99;
    }
    if (this.brasa <= 0) this.brasa = 0.035;
    // los rayos: nacen con la tapa, se quedan un momento y se van
    { const c = this.suyo, T0 = c && TAPA[c.t]; if (!c || !T0 || c.s < 0 || c.s > T0.b + 1.9) { this.rayos.visible = false; this.suyo = c && c.s >= 0 && c.s < 9 ? c : null; } else { const u = this.ur, f = Math.max(0, Math.min(1, (c.s - T0.a) / (T0.b - T0.a))) * Math.max(0, Math.min(1, (T0.b + 1.9 - c.s) / 1.3)), m = c.t === 'maldito'; this.rayos.visible = c.ve && f > 0.01; u.uO.value.set(c.p.x, c.p.y + c.H * 0.7, c.p.z); u.uL.value.set(Math.cos(c.giro) * c.W * 0.84, 0, -Math.sin(c.giro) * c.W * 0.84); u.uF.value = f * f * (c.t === 'madera' ? 0.4 : c.t === 'hierro' ? 0.6 : 1); if (m) u.uC.value.set(0.55, 0.18, 1); else u.uC.value.set(1, 0.66, 0.24); } }
  }
  /** Empieza a abrirse: adentro ya está el oro, y la luz sube con la tapa. */
  private abre(c: Cofre, j: Juego) { (globalThis as any).__mano3?.('abre', c.p.x, c.p.z); /* (la mano del héroe en la tapa: guardia3d.ts) */
    const M = this.M, m = c.t === 'maldito', rico = c.t !== 'madera'; this.suyo = c; if ((m || c.t === 'noble') && !j.monstruos.some((q) => !q.muerto && !q.dueno && Math.hypot(q.x - c.p.x, q.y - c.p.z) < 12)) M.gracia?.mira(j, c.p.x, c.p.y + 1.1, c.p.z, 1.55, 1.7); M.oro?.cama(c, c.p.x, c.p.y + 0.24, c.p.z, c.giro, c.W * 0.78, c.D * 0.72, Math.round((rico ? 26 : 14) * (calidad.movil ? 0.6 : 1))); M.luz(c.p.x, c.p.y + c.H + 0.55, c.p.z, rico ? 8.5 : 7.5, m ? [5.4, 1.8, 10] : [10.5, 6.4, 1.7], rico ? 2.4 : 1.8, rico ? 5 : 4);
    if (c.k) { const s = Math.sin(c.giro), k = Math.cos(c.giro), f = c.D / 2 + 0.12; c.kv = [c.p.x + s * f, c.p.y + c.H - 0.24, c.p.z + k * f, s * 2.4 + (R() - 0.5), 3.6, k * 2.4 + (R() - 0.5), 0, 0, 0, 0, 9 + R() * 8, (R() - 0.5) * 16]; } void j;
  }
  private polvo(c: Cofre) { const M = this.M, s = Math.sin(c.giro), k = Math.cos(c.giro); M.poder.soplo(c.p.x, c.p.z, 4, 0.4); const n = calidad.movil ? 8 : 18; for (let i = 0; i < n; i++) { const a = (R() - 0.5) * c.W, f = -c.D / 2 - 0.1; M.motas.echa({ x: c.p.x + k * a + s * f, y: c.p.y + c.H + R() * 0.7, z: c.p.z - s * a + k * f, vx: (R() - 0.5) * 1.4, vy: 0.2 + R() * 0.7, vz: (R() - 0.5) * 1.4, dur: 0.9 + R() * 1.1, r: 0.34, g: 0.27, b: 0.18, ta: 0.022 + R() * 0.018, gr: 0.5, roce: 2.4, rebota: 0 }); } if (c.t === 'madera') M.poder.sol.revienta(c.p.x, c.p.y + c.H, c.p.z, 3, DE.madera, 1.6, 0.03, { dur: 8 }); }
  tira() { this.rayos.geometry.dispose(); (this.rayos.material as T.Material).dispose(); for (const c of this.L) { c.b.tira(); c.l.tira(); c.k?.tira(); } this.L.length = 0; this.de.clear(); if (G.__cofre3) G.__cofre3 = undefined; }
}
