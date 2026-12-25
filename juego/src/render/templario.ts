// Los poderes del templario rehechos (4 dic 2026, Rick jugando el modo B: "pasamos a 3D, todo debería verse mejor").
// A la escala del juego los poderes del templario se veían casi iguales entre sí y modestos: un arco fino de oro, una columna fina,
// la Embestida casi sin nada, las Espadas votivas que lavaban la pantalla a blanco y el Veredicto y la Sentencia como montones de
// luz con números. Aquí cada uno tiene su forma propia, de pixel a puntos enteros, por capas (el cuerpo oscuro que tapa, el color y
// el filo encendido), con lo que queda en el piso un rato y su luz en luces.ts:
// - Golpe sagrado: un mazo de luz que cae sobre el blanco, el sello de la orden marcado a fuego en el piso, la onda y las grietas
//   que brillan, y la luz que le sale al blanco de adentro.
// - Racha devota: tres tajos rectos de acero que se ven de a uno (el daño cae junto, como siempre; los tajos se escalonan).
// - Filo del alba: el sol que sale detrás del blanco sobre una raya de horizonte, rosa y naranja, y la vida que vuelve en motas.
// - Embestida: el escudo por delante, la luz que queda atrás en franjas, polvo en el camino; al llegar el choque del escudo, la
//   cuña de aire y el blanco que se arrastra hacia atrás.
// - Corte del sello: el sello de la orden queda grabado en el aire sobre el blanco, gira como una moneda y vuela al héroe.
// - Veredicto: una espada de luz enorme que cae y se clava en el blanco, el círculo del juicio del radio del estallido.
// - Espadas votivas: seis espadas de luz que se forman alrededor del héroe, giran y salen; en el blanco se clavan.
// - Sentencia final: la campana de bronce que cae sobre el lugar, tres ondas, el sello grande y ocho espadas que se clavan en corro.
// - Saeta de fe: una lanza de luz con cabeza de cruz. Mazo de la vigilia: un mazo que gira. Campana de penitencia: la campana
//   sobre el héroe que tañe y sus ondas. Cielo abierto: cada columna con su mira y su sello. Coro de los sellos: siete sellos que
//   suben en corro. Juramento, rezo y égida: la espada clavada, la cruz verde y el escudo grande. Embate de escudo: el escudo
//   que golpea y empuja. Las auras: cada una con lo suyo de pie alrededor del héroe (espadas, halo, zarza, escudos, llamas, viento,
//   el ojo con los grilletes).
// Lo horneado de estos poderes (el castigo, la columna, el pilar, las saetas sagradas, la lluvia de astros) no se pinta ni alumbra,
// y los golpes de los poderes que no sonaban su sonido (Veredicto, Sentencia, Embate) lo suenan al pegar.
// `__templarioViejo` vuelve a todo lo de antes. No cambia daño, alcance, tiempos ni nada que se guarde.
import { cajasDe, type Caja } from './bajo_lo_alto';
import { colorDePaletas, fluidoDe, llamaDePie } from './llamas';
import { conFormaLuz, dobleDeLuz, pilarDeLuz } from './forma_luz';
import { hayPilaresDeSello, selloVivo } from './sello_vivo';
import { choqueEn, rayasVel } from './marcial';
import { ondaAire } from './aire';
import { estallaLuz } from './reventones';
import { raizViva } from './raices';
import { albaDeLuz, frenteLuz, giraLuz, haloDeLuz, pegaLuz } from './orden_luz';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { chispasLibres, anilloPiso } from './energia';
import { Sonido } from '../audio/sonido';
import { acc as accesible } from '../nucleo/accesible';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('templario'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const templarioVivo = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__templarioViejo; };
const HABS_T = new Set(['golpe_sagrado', 'celo', 'filo_alba', 'carga', 'corte_sello', 'juicio', 'espadas_votivas', 'sentencia_final', 'aura_fuerza', 'aura_oracion', 'aura_espinas',
  'aura_firmeza', 'aura_llama', 'aura_presteza', 'aura_conviccion', 'juramento_renovado', 'coro_sellos', 'rezo_alivio', 'golpe_escudo', 'saeta_fe', 'martillo_bendito', 'egida_alba',
  'campana_penitencia', 'cielo_abierto']);
export const esTemplario = (hab: string | undefined) => !!hab && HABS_T.has(hab);
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo
export interface Pal { o: string; c: string; l: string; e: string; rgb: RGB }
const PAL: Record<string, Pal> = {
  oro: { o: '#3a2206', c: '#e0a632', l: '#ffe88a', e: '#b8401c', rgb: [255, 196, 90] },
  bronce: { o: '#2a1606', c: '#c07a2a', l: '#ffd27a', e: '#6a3010', rgb: [240, 160, 70] },
  acero: { o: '#1c2030', c: '#a8b4cc', l: '#f4f0e0', e: '#c8a040', rgb: [210, 220, 255] },
  alba: { o: '#3a1008', c: '#ff8a4a', l: '#ffe0a8', e: '#ff5a7a', rgb: [255, 150, 90] },
  verde: { o: '#0e2a12', c: '#8ad060', l: '#eaffc0', e: '#e0c050', rgb: [170, 240, 140] },
  rojo: { o: '#2a0606', c: '#d23a28', l: '#ffb48a', e: '#ffd060', rgb: [255, 90, 60] },
  azul: { o: '#0c1838', c: '#7aa8ff', l: '#e8f0ff', e: '#ffe08a', rgb: [130, 170, 255] },
  gris: { o: '#1a1a1e', c: '#8a8a92', l: '#e0dcd0', e: '#5a7a28', rgb: [200, 200, 200] },
  fuego: { o: '#3a0c02', c: '#ff7a1c', l: '#ffe080', e: '#ff3a10', rgb: [255, 130, 40] },
  viento: { o: '#1a2a3a', c: '#b8dcff', l: '#ffffff', e: '#8ab0d0', rgb: [190, 220, 255] },
  morado: { o: '#1a0828', c: '#a860f0', l: '#f0d8ff', e: '#ff60a0', rgb: [180, 110, 255] },
};

/** La rampa de luz de cada paleta, para lo que va hecho de luz (render/orden_luz.ts). */
const RAMPA_T = new Map<Pal, string>([[PAL.oro, 'oro'], [PAL.bronce, 'bronce'], [PAL.acero, 'acero'], [PAL.alba, 'alba'], [PAL.verde, 'verde'], [PAL.rojo, 'sangre'], [PAL.azul, 'azul'], [PAL.gris, 'hueso'], [PAL.fuego, 'fuego'], [PAL.viento, 'viento'], [PAL.morado, 'violeta']]);
const rampaT = (p: Pal) => RAMPA_T.get(p) ?? 'oro';

// ---------------------------------------------------------------- dibujo a puntos enteros en lotes por color
const cols = new Map<string, string[]>();
function rgba(hex: string, a: number): string {
  const q = a >= 0.94 ? 8 : Math.max(0, Math.round(a * 8)); let v = cols.get(hex);
  if (!v) { const n = parseInt(hex.slice(1), 16); v = []; for (let i = 0; i <= 8; i++) v.push(i === 8 ? hex : `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${i / 8})`); cols.set(hex, v); }
  return v[q];
}
export class Lote {
  m = new Map<string, number[]>();
  r(x: number, y: number, w: number, h: number, c: string, a = 1) { if (a <= 0.06) return; const k = rgba(c, a); let v = this.m.get(k); if (!v) this.m.set(k, (v = [])); v.push(Math.round(x), Math.round(y), w, h); }
  pinta(ctx: CanvasRenderingContext2D, suma = false) {
    if (!this.m.size) return; const op = ctx.globalCompositeOperation; if (suma) ctx.globalCompositeOperation = 'lighter';
    for (const [c, v] of this.m) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < v.length; i += 4) ctx.rect(v[i], v[i + 1], v[i + 2], v[i + 3]); ctx.fill(); }
    this.m.clear(); ctx.globalCompositeOperation = op;
  }
}
const LA = new Lote(), LB = new Lote();

const h1 = (n: number) => { let k = Math.imul(n ^ 0x5bd1e995, 1540483477); k ^= k >>> 13; k = Math.imul(k, 1540483477); return ((k ^ (k >>> 15)) >>> 0) / 4294967296; };
/** (23 dic 2026) El mismo aro trazado punto a punto, como una línea que arde: engorda y se afina, se corta en alguna hebra, con lo más vivo al blanco y lo flaco en brasa. En tramos rectos los aros grandes se veían como rayas sueltas. */
function aroVivo(L: Lote, cx: number, cy: number, r: number, g: number, p: Pal, a: number, conFilo: boolean, desde: number, hasta: number, oscuro: boolean) {
  const rx = r * 22.6, ry = r * 11.3, giro = hasta - desde, n = Math.max(12, Math.min(E.tactil ? 230 : 420, Math.ceil(Math.abs(giro) * rx * 0.4))), fr = Math.max(9, Math.round(rx * 0.42)), sem = Math.round(rx * 1.7);
  for (let i = 0; i <= n; i++) { const an = desde + (giro * i) / n, s = Math.sin(an), c = Math.cos(an), q0 = (an / 6.2832) * fr + 40, k = Math.floor(q0), f = q0 - k, m = f * f * (3 - 2 * f), q = h1(k + sem) * (1 - m) + h1(k + 1 + sem) * m; if (q < 0.12) continue;
    const hor = Math.abs(s) * rx >= Math.abs(c) * ry * 1.2, gr = Math.max(1, Math.round(g * (0.42 + 0.85 * q))), w = hor ? 3 : gr, h = hor ? gr : 2, x = cx + c * rx - (hor ? 1 : gr / 2), y = cy + s * ry - (hor ? gr / 2 : 1);
    if (oscuro) L.r(x, y + (hor ? gr : 1), w, 1, p.o, a * 0.7); L.r(x, y, w, h, q < 0.3 ? p.e : p.c, a * (0.55 + 0.45 * q)); if (conFilo && q > 0.5) L.r(x, y + (hor ? (gr - 1) >> 1 : 0), hor ? w : 1, 1, p.l, a * Math.min(1, q * 1.2)); }
}
/** Un aro en el piso (radio en casillas), por capas: el cuerpo oscuro abajo, el color y el filo arriba. */
export function aro(L: Lote, cx: number, cy: number, r: number, g: number, p: Pal, a: number, conFilo = true, desde = 0, hasta = 6.2832, oscuro = true) {
  if ((window as any).__modoAnim === 'b' && !(window as any).__aroPlano) { aroVivo(L, cx, cy, r, g, p, a, conFilo, desde, hasta, oscuro); return; }
  // (por tramos: cada rectángulo cubre de un punto al siguiente; en los aros grandes son menos y más largos)
  const rx = r * 22.6, ry = r * 11.3, n = Math.max(14, Math.min(E.tactil ? 32 : 48, Math.round(rx * 0.45)));
  let x0 = cx + Math.cos(desde) * rx, y0 = cy + Math.sin(desde) * ry;
  for (let i = 1; i <= n; i++) { const an = desde + ((hasta - desde) * i) / n, x1 = cx + Math.cos(an) * rx, y1 = cy + Math.sin(an) * ry, frente = Math.sin(an) > 0;
    const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.max(1, Math.round(Math.abs(x1 - x0))), h = Math.max(1, Math.round(Math.abs(y1 - y0)));
    const hor = w >= h, ww = hor ? w + 1 : g, hh = hor ? g : h + 1;
    if (oscuro) L.r(x - 1, y + 1, ww + 1, hh, p.o, a * 0.75);
    L.r(x - 1, y - 1, ww, hh, p.c, a);
    if (conFilo && frente) L.r(x - 1, y - 1, hor ? ww : 1, hor ? 1 : hh, p.l, a);
    x0 = x1; y0 = y1; }
}
/** Rayas que salen del centro por el piso y se quiebran (grietas que brillan). */
export interface Grieta { pts: [number, number][] }
export function grietasDe(n: number, largo: number, sem: number): Grieta[] {
  let s = sem | 0; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const gs: Grieta[] = [];
  for (let i = 0; i < n; i++) { let an = (i / n) * 6.2832 + r() * 0.6, x = 0, y = 0; const pts: [number, number][] = [[0, 0]], tramos = 4 + Math.floor(r() * 3), l = largo * (0.6 + r() * 0.5);
    for (let k = 0; k < tramos; k++) { an += (r() - 0.5) * 0.9; const d = l / tramos; x += Math.cos(an) * d; y += Math.sin(an) * d; pts.push([x, y]); }
    gs.push({ pts }); }
  return gs;
}
export function pintaGrietas(L: Lote, cx: number, cy: number, gs: Grieta[], u: number, calor: number, p: Pal, a: number) {
  // u: cuánto se abrió (0 a 1); calor 1 recién abierta (filo claro), 0 fría (la marca oscura)
  for (const g of gs) { const tope = Math.max(1, Math.round((g.pts.length - 1) * u));
    for (let k = 0; k < tope; k++) { const [x0, y0] = g.pts[k], [x1, y1] = g.pts[k + 1]; const sx0 = (x0 - y0) * 16, sy0 = (x0 + y0) * 8, sx1 = (x1 - y1) * 16, sy1 = (x1 + y1) * 8;
      const pasos = Math.max(1, Math.round(Math.max(Math.abs(sx1 - sx0), Math.abs(sy1 - sy0))));
      for (let q = 0; q <= pasos; q += 2) { const x = cx + sx0 + ((sx1 - sx0) * q) / pasos, y = cy + sy0 + ((sy1 - sy0) * q) / pasos, fin = k / Math.max(1, tope);
        L.r(x - 1, y + 1, 4, 1, p.o, a * 0.8);
        L.r(x, y, 3, 1, calor > 0.5 && fin < 0.6 ? p.l : calor > 0.15 ? p.c : p.e, a * (calor > 0.15 ? 1 : 0.55) * (1 - fin * 0.4)); } } }
}

// ---------------------------------------------------------------- formas de pixel (armadas una vez por rumbo y tamaño)
// Cada forma es una función que dice, en unidades del dibujo a lo largo (u) y a lo ancho (v), de qué material es el punto:
// 0 nada, 1 cuerpo oscuro (mango, el hondo de la campana), 2 color, 3 filo claro, 4 el emblema.
type FnForma = (u: number, v: number) => number;
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // la espada de luz: la hoja de 0 a 44 (filos claros, la acanaladura honda), la cruz con sus gavilanes, el puño atado y el pomo
  espada: { R: 30, f: (u, v) => { const a = Math.abs(v);
    if (u >= 0 && u <= 44) { const hw = u < 32 ? 4.4 - u * 0.03 : (4.4 - 32 * 0.03) * (44 - u) / 12; if (a > hw) return 0; if (a > hw - 1.2) return v < 0 ? 3 : 5; if (a < 0.8 && u > 2 && u < 30) return 5; return 2; }
    if (u >= -3 && u < 0) { if (a <= 9) return a > 7.5 ? 3 : u < -1.5 ? 5 : 2; if (a <= 10.5 && u >= -2) return 3; return 0; }
    if (u >= -11 && u < -3) return a <= 1.5 ? ((Math.floor(-u) % 2) ? 1 : 5) : 0;
    if (u >= -15 && u < -11) { const d = Math.hypot(u + 13, v); return d <= 2.6 ? (d < 1.2 ? 4 : 3) : 0; } return 0; } },
  // la saeta: una lanza fina con cabeza de cruz
  saeta: { R: 20, f: (u, v) => { const a = Math.abs(v);
    if (u >= 8 && u <= 18) { const hw = (18 - u) * 0.42; if (a <= hw) return a < 0.6 ? 3 : 2; }
    if (u >= 9 && u <= 11 && a <= 5) return a > 3.6 ? 3 : 2;
    if (u >= -16 && u < 9 && a <= 0.9) return u > -6 ? 3 : 2; return 0; } },
  // el mazo: mango atado, la cabeza ancha con sus dos caras, los cantos claros y la cruz en el medio
  martillo: { R: 26, f: (u, v) => { const a = Math.abs(v);
    if (u >= 6 && u <= 18 && a <= 12) { if (a > 10.5) return u > 7 && u < 17 ? 3 : 0; if (Math.abs(u - 12) < 1.1 && a < 6) return 4; if (a < 1.1 && u > 8 && u < 16) return 4; if (u > 16.6) return 5; if (u < 7.4) return 3; return a > 8.5 ? 5 : 2; }
    if (u >= -18 && u < 6 && a <= 1.4) return (Math.floor(-u / 2) % 2) ? 1 : 5; if (u >= -21 && u < -18 && a <= 2.4) return 3; return 0; } },
};
// las de frente (no giran): el escudo de lágrima, la campana y el sello
const FRENTE: Record<string, { w: number; h: number; f: (x: number, y: number) => number }> = {
  escudo: { w: 30, h: 38, f: (x, y) => { // y de 0 (arriba) a 38 (la punta)
    const ancho = y < 12 ? 14 : 14 * Math.sqrt(Math.max(0, 1 - ((y - 12) / 26) ** 1.6)); if (y < 0 || y > 38) return 0;
    const top = y < 2 ? Math.abs(x) < 14 - (2 - y) * 2 : true; const a = Math.abs(x); if (a > ancho || !top) return 0;
    if (a > ancho - 2 || y < 2) return 3; if ((a < 1.6 && y > 5 && y < 30) || (Math.abs(y - 13) < 1.6 && a < 8)) return 4; return 2; } },
  campana: { w: 44, h: 48, f: (x, y) => { // la corona, el hombro, el cuerpo que se abre, el labio y la boca honda
    const a = Math.abs(x); if (y < 0) return 0;
    if (y < 6) { const d = Math.hypot(x, y - 5); return d < 4.2 && d > 2 ? 3 : 0; }
    let w: number; if (y < 13) w = 6 + Math.sqrt(Math.max(0, 1 - ((13 - y) / 7) ** 2)) * 5.5; else if (y < 38) w = 11.5 + (y - 13) * 0.18; else if (y < 44) w = 16 + (y - 38) * 0.9; else if (y < 47) w = 21.5; else return 0;
    if (a > w) return 0; const k = x / w;
    if (y >= 44) return a > w - 2.2 ? 3 : 1;
    if (Math.abs(y - 16) < 0.8 || Math.abs(y - 36) < 0.8 || Math.abs(y - 40) < 0.6) return 4;
    if (y > 22 && y < 32 && a < 2) return 4;
    return k < -0.55 ? 3 : k > 0.45 ? 5 : 2; } },
  sello: { w: 22, h: 22, f: (x, y) => { const dx = x, dy = y - 11, r = Math.hypot(dx, dy);
    if (r > 11) return 0; if (r > 9.4) return 3; if (r > 8) return 1; if ((Math.abs(dx) < 1.4 && r < 7.5) || (Math.abs(dy + 1.5) < 1.4 && Math.abs(dx) < 5)) return 4; if (r > 6.4 && r < 7.4) return 3; return dx < -2 ? 3 : dx > 3 ? 5 : 2; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function colorMat(m: number, p: Pal, emb: string): string { return m === 1 ? p.o : m === 2 ? p.c : m === 3 ? p.l : m === 5 ? mezcla(p.c, p.o, 0.5) : emb; }
/** La forma `nom` girada (32 rumbos) a `esc`, con su contorno oscuro. El ancla es el origen de la forma. */
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = '#b8401c', fase = -1, ll: [number, number] | null = null) {
  if (conFormaLuz()) return giraLuz(nom, ang, esc, rampaT(p), fase, ll);
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s;
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
function spriteFrente(nom: string, esc: number, p: Pal, emb = '#b8401c', ancho = 1, fase = -1) {
  if (conFormaLuz()) return frenteLuz(nom, esc, rampaT(p), ancho, fase);
  const ek = Math.round(esc * 4) / 4, ak = Math.round(ancho * 8) / 8, k = `${nom}|${ek}|${ak}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s;
  const F = FRENTE[nom], W = Math.ceil(F.w * ek * Math.max(0.15, ak)) + 4, H = Math.ceil(F.h * ek) + 4, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!, mat = new Uint8Array(W * H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) mat[py * W + px] = F.f((px - W / 2 + 0.5) / ek / Math.max(0.15, ak), (py - 2 + 0.5) / ek);
  pintaMat(x, mat, W, H, p, emb); s = { c, ox: W / 2, oy: 2 }; sprites.set(k, s); return s;
}
export function pintaMat(x: CanvasRenderingContext2D, mat: Uint8Array, W: number, H: number, p: Pal, emb: string) {
  // contorno oscuro de un punto alrededor y una sombra corrida abajo a la derecha: se lee sobre arena y sobre nieve
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { if (mat[py * W + px]) continue;
    let borde = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const qx = px + dx, qy = py + dy; if (qx >= 0 && qy >= 0 && qx < W && qy < H && mat[qy * W + qx]) borde = true; }
    if (borde) { x.fillStyle = p.o; x.globalAlpha = 0.85; x.fillRect(px, py, 1, 1); } }
  x.globalAlpha = 1;
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { let m = mat[py * W + px]; if (!m) continue;
    // la luz de arriba a la izquierda: lo de color con nada arriba o a la izquierda es filo
    if (m === 2 && ((py > 0 && !mat[(py - 1) * W + px]) || (px > 0 && !mat[py * W + px - 1]))) m = 3;
    // y lo de abajo a la derecha baja un tono
    const sombra = m === 2 && ((py < H - 1 && !mat[(py + 1) * W + px]) || (px < W - 1 && !mat[py * W + px + 1]));
    x.fillStyle = sombra ? mezcla(p.c, p.o, 0.45) : colorMat(m, p, emb); x.fillRect(px, py, 1, 1); }
}
export function mezcla(a: string, b: string, k: number): string {
  const na = parseInt(a.slice(1), 16), nb = parseInt(b.slice(1), 16), c = (sh: number) => Math.round(((na >> sh) & 255) * (1 - k) + ((nb >> sh) & 255) * k);
  return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0');
}
/** Una mancha llena en el piso (elipse de radio r casillas): la quemadura bajo el sello, para que se lea sobre arena y nieve. */
export function disco(L: Lote, cx: number, cy: number, r: number, c: string, a: number) {
  const rx = r * 22.6, ry = r * 11.3; for (let y = -Math.floor(ry); y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); if (w > 0) L.r(cx - w, cy + y, w * 2, 1, c, a); }
}
/** El aire que se enciende alrededor de algo de luz: tres escalones de elipse sumados (de pixel, no un degradé). */
export function aura(L: Lote, x: number, y: number, rx: number, ry: number, c: string, a: number) {
  for (const [k, aa] of [[1, 0.1], [0.72, 0.12], [0.45, 0.14]] as [number, number][]) { const ex = rx * k, ey = ry * k;
    for (let yy = -Math.floor(ey); yy <= ey; yy++) { const w = Math.round(ex * Math.sqrt(Math.max(0, 1 - (yy / ey) ** 2))); if (w > 0) L.r(x - w, y + yy, w * 2, 1, c, a * aa); } }
}
const sellos = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
/** El sello del piso armado en su lienzo: quemadura, dos aros, la cruz y las marcas (nivel 2 al rojo, 1 oro, 0 la marca fría). */
function selloImg(r: number, nivel: number, p: Pal) {
  const rq = Math.round(r * 8) / 8, k = `${rq}|${nivel}|${p.c}`; let s = sellos.get(k); if (s) return s;
  const W = Math.ceil(rq * 22.6 * 2.3) + 8, H = Math.ceil(rq * 11.3 * 2.3) + 8, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!, L = new Lote(), cx = W / 2, cy = H / 2, q: Pal = nivel >= 1 ? p : { ...p, c: p.o, l: p.e };
  disco(L, cx, cy, rq * 1.08, '#1a0c04', 0.42); disco(L, cx, cy, rq * 0.55, p.o, 0.3);
  aro(L, cx, cy, rq, 3, q, nivel ? 1 : 0.7); aro(L, cx, cy, rq * 0.78, 2, q, 0.85, false);
  const rx = rq * 22.6 * 0.72, ry = rq * 11.3 * 0.72;
  for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + Math.PI / 4; for (let k2 = 0; k2 < 14; k2++) { const v = k2 / 14; L.r(cx + Math.cos(an) * rx * v, cy + Math.sin(an) * ry * v, 3, 2, nivel === 2 && k2 < 3 ? q.l : q.c, 0.9); } }
  const nr = Math.max(6, Math.round(rq * 6)); for (let i = 0; i < nr; i++) { const an = (i / nr) * 6.2832, xx = cx + Math.cos(an) * rq * 22.6 * 0.89, yy = cy + Math.sin(an) * rq * 11.3 * 0.89;
    L.r(xx - 1, yy - 1, 3, 1, q.c, 0.9); L.r(xx, yy - 2, 1, 3, q.c, 0.9); }
  L.pinta(x); s = { c, ox: cx, oy: cy }; if (sellos.size > 80) sellos.clear(); sellos.set(k, s); return s;
}
export function pega(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number, suma = false) {
  if (a <= 0.03) return; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = Math.min(1, a); if (suma) ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.restore();
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'sello' | 'grietas' | 'onda' | 'mazo' | 'adentro' | 'tajo' | 'sol' | 'motas' | 'choqueEscudo' | 'arrastre' | 'selloVuelo' | 'espadaCae' | 'campana' | 'clavada' | 'cruz'
  | 'columna' | 'doble' | 'sellosCoro' | 'juramento' | 'rezo' | 'egida' | 'chispa' | 'estela';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; a: number; s: number; sem: number; p: Pal; r?: number; g?: Grieta[]; x2?: number; y2?: number; sonido?: [string, number, number?]; hecho?: boolean; ang?: number; pts?: [number, number, number][] }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 60 : 120);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { oro: 'luz', bronce: 'vela', alba: 'fuego', acero: 'piedra', verde: 'hoja', rojo: 'sangre', azul: 'gas', gris: 'piedra', fuego: 'fuego', viento: 'nieve', morado: 'sombra' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (fluidoDe(o as any, fluido((o as any).p ?? PAL.oro))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, a: 0, s: 1, sem: Math.floor(R() * 1e6), p: PAL.oro, ...o } as Fx; fxs.push(f); return f; }
let jRef: Juego | null = null;
/** Si el héroe de ahora es el templario (para el tajo de su golpe con el arma en tajos.ts). */
export const heroeTemplario = () => templarioVivo() && jRef?.heroe?.d?.clase === 'templario';
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; rastro.length = 0; });
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
function chispas(x: number, y: number, z: number, n: number, cs: RGB[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120) {
  const base = Math.atan2(uy, ux);
  chispasLibres(Math.round(n * KT()), () => { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1); return { x, y, z: z + rnd(-4, 4), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), t: 0, d: rnd(0.25, 0.55), c: cs[Math.floor(R() * cs.length)], s: 2, reb: 1 }; });
}
const ORO: RGB[] = [[255, 214, 110], [255, 176, 60], [230, 130, 40]];
/** Ángulo en pantalla de un rumbo del mundo. */
const angPant = (ux: number, uy: number) => Math.atan2((ux + uy) / 2, ux - uy);
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); return true; }

/** Un golpe de un poder del templario en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeTemplario(ev: any): boolean {
  if (!templarioVivo() || !esTemplario(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = ev.alto ?? 30, a = angPant(ev.ux, ev.uy), fuerte = ev.crit || ev.mata, t = j.t;
  switch (ev.hab) {
    case 'golpe_sagrado': {
      fx({ k: 'mazo', x, y, z, d: conFormaLuz() ? 0.5 : 0.34, a, s: fuerte ? 1.15 : 1 }); if (conFormaLuz()) { estallaLuz(x, y, fuerte ? 34 : 28, { z, t: -0.07 }); ondaAire(x, y, 1.5, { z: 12, t: -0.07 }); }
      fx({ k: 'sello', x, y, d: 2.6, r: 1.3, s: 1 });
      fx({ k: 'grietas', x, y, d: 1.9, g: grietasDe(7, 1.5, Math.floor(R() * 1e6)) });
      fx({ k: 'onda', x, y, d: 0.34, r: 1.9 }); fx({ k: 'onda', x, y, d: 0.42, r: 1.2, t: -0.06 });
      fx({ k: 'adentro', x, y, z, d: 0.32, p: PAL.oro });
      chispas(x, y, z, 16, ORO, 1.5, 4.5, 0, 0, 6.3, 170); sacude(fuerte ? 0.3 : 0.22);
      son('golpe_metal', x, y, 0.6, 0.85); son('luz', x, y, 0.4, 0.8); return true;
    }
    case 'celo': {
      // los tres golpes caen en el mismo cuadro: los tajos se escalonan para que se vean de a uno
      if (!unaVez('celo' + Math.round(x * 10) + Math.round(y * 10), t, 0.12)) return true;
      const giros = [-0.75, 0.75, 0.05];
      for (let i = 0; i < 3; i++) fx({ k: 'tajo', x, y, z, d: 0.3 + i * 0.09, t: -i * 0.09, a: a + giros[i], s: i === 2 ? 1.2 : 1, p: i === 2 ? PAL.oro : PAL.acero, sonido: i ? ['golpe_metal', 0.4, 1.15 + i * 0.1] : undefined });
      chispas(x, y, z, 10, [[240, 240, 255], [255, 220, 140]], 2.5, 5.5, ev.ux, ev.uy, 1.6, 110); sacude(0.12); return true;
    }
    case 'filo_alba': {
      fx({ k: 'sol', x, y, z, d: 0.62, a, p: PAL.alba, s: fuerte ? 1.2 : 1 });
      const h = j.heroe; for (let i = 0, n = Math.round(10 * KT()); i < n; i++) fx({ k: 'motas', x: x + rnd(-0.3, 0.3), y: y + rnd(-0.3, 0.3), z: z + rnd(-8, 8), d: rnd(0.45, 0.7), t: -0.08 - i * 0.03, p: PAL.alba, x2: h.x, y2: h.y });
      chispas(x, y, z, 12, [[255, 200, 150], [255, 120, 110], [255, 170, 80]], 1.5, 4, 0, 0, 6.3, 140); sacude(0.16);
      son('luz', x, y, 0.45, 0.7); son('curar', h.x, h.y, 0.25); return true;
    }
    case 'carga': case 'golpe_escudo': {
      const esc = ev.hab === 'golpe_escudo';
      if (unaVez('escudo' + ev.hab, t, 0.2)) fx({ k: 'choqueEscudo', x, y, z, d: 0.42, a, p: esc ? PAL.acero : PAL.oro, s: esc ? 1 : 1.2 });
      fx({ k: 'arrastre', x, y, d: 1.4, a: Math.atan2(ev.uy, ev.ux), x2: ev.ux, y2: ev.uy, s: esc ? 0.8 : 1.1 });
      fx({ k: 'onda', x, y, d: 0.36, r: esc ? 1.3 : 1.7, p: esc ? PAL.acero : PAL.oro });
      fx({ k: 'grietas', x, y, d: 1.4, g: grietasDe(5, 1.1, Math.floor(R() * 1e6)), p: esc ? PAL.acero : PAL.bronce });
      if (conFormaLuz()) { choqueEn(x - ev.ux * 0.2, y - ev.uy * 0.2, z, a, esc ? 1.25 : 1.5, { rampa: esc ? 'acero' : 'oro', raya: esc ? 34 : 60, t: -0.045 }); ondaAire(x, y, esc ? 1.3 : 1.7, { z: 20 }); }
      chispas(x, y, z, 18, [[255, 240, 200], [220, 220, 240], [255, 190, 90]], 3, 7, ev.ux, ev.uy, 1.4, 90); sacude(esc ? 0.25 : 0.38);
      son('bloqueo', x, y, 0.8, esc ? 1 : 0.85); if (!esc) son('golpe_metal', x, y, 0.5, 0.7); return true;
    }
    case 'corte_sello': {
      fx({ k: 'selloVuelo', x, y, z: z + 6, d: 1.0, a, p: PAL.oro });
      fx({ k: 'sello', x, y, d: 1.8, r: 0.75, s: 0.8 });
      chispas(x, y, z, 10, ORO, 2, 4.5, ev.ux, ev.uy, 2, 120); sacude(0.14); son('luz', x, y, 0.45, 1.15); return true;
    }
    case 'juicio': {
      if (ev.area) { fx({ k: 'adentro', x, y, z, d: 0.26, p: PAL.oro, s: 0.7 }); return true; }
      if (!unaVez('juicio', t, 0.3)) return true;
      fx({ k: 'espadaCae', x, y, z: 0, d: 0.9, s: 2 });
      fx({ k: 'sello', x, y, d: 3, r: 2.4, s: 1.6 });
      fx({ k: 'onda', x, y, d: 0.42, r: 2.6 }); fx({ k: 'onda', x, y, d: 0.5, r: 1.6, t: -0.08, p: PAL.bronce });
      fx({ k: 'grietas', x, y, d: 2.2, g: grietasDe(10, 2.4, Math.floor(R() * 1e6)) });
      fx({ k: 'adentro', x, y, z, d: 0.36, p: PAL.oro, s: 1.2 });
      chispas(x, y, 20, 24, ORO, 2, 6, 0, 0, 6.3, 200); sacude(0.42);
      son('explosion', x, y, 0.5, 1.1); son('golpe_metal', x, y, 0.8, 0.6); return true;
    }
    case 'sentencia_final': {
      if (ev.area) { fx({ k: 'adentro', x, y, z, d: 0.3, p: PAL.bronce, s: 0.8 }); return true; }
      if (!unaVez('sentencia', t, 0.5)) return true;
      fx({ k: 'campana', x, y, z: 0, d: 1.05, s: 1.75, p: PAL.bronce, r: 1 });
      fx({ k: 'sello', x, y, d: 3.6, r: 2.6, s: 2.2, p: PAL.bronce });
      for (let i = 0; i < 3; i++) fx({ k: 'onda', x, y, d: 0.55, r: 4.2 - i * 0.6, t: -i * 0.13, p: i === 1 ? PAL.oro : PAL.bronce, s: 1.5 });
      const n = Math.round(8 * (E.tactil ? 0.75 : 1)); for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + 0.2; fx({ k: 'clavada', x: x + Math.cos(an) * 2.7, y: y + Math.sin(an) * 2.7, d: 1.1, t: -0.1 - i * 0.04, s: 1, a: Math.PI / 2 + (R() - 0.5) * 0.25, sonido: i % 3 === 0 ? ['golpe_metal', 0.25, 1.3] : undefined }); }
      fx({ k: 'grietas', x, y, d: 2.8, g: grietasDe(14, 3.2, Math.floor(R() * 1e6)), p: PAL.bronce });
      chispas(x, y, 30, 30, [[255, 200, 120], [230, 150, 60], [200, 110, 40]], 2, 7, 0, 0, 6.3, 240); sacude(0.6);
      son('explosion', x, y, 0.6, 0.85); son('campana', x, y, 0.75, 0.75); return true;
    }
    case 'espadas_votivas': {
      { const an = angPant(ev.ux, ev.uy); fx({ k: 'clavada', x, y, d: 0.5, s: 0.62, a: an + (Math.cos(an) > 0 ? 0.45 : -0.45), z: z * 0.7 }); }
      fx({ k: 'cruz', x, y, z, d: 0.24, s: 0.8 });
      chispas(x, y, z, 8, ORO, 2, 4.5, ev.ux, ev.uy, 1.8, 100); return true;
    }
    case 'saeta_fe': {
      fx({ k: 'cruz', x, y, z, d: 0.32, s: 1.1 }); fx({ k: 'onda', x, y, d: 0.3, r: 0.9 });
      chispas(x, y, z, 10, ORO, 2, 4.5, ev.ux, ev.uy, 2.2, 120); return true;
    }
    case 'martillo_bendito': {
      fx({ k: 'onda', x, y, d: 0.3, r: 1.1 }); fx({ k: 'cruz', x, y, z, d: 0.2, s: 0.8 });
      chispas(x, y, z, 10, ORO, 2.5, 5, ev.ux, ev.uy, 2.5, 130); son('golpe_metal', x, y, 0.3, 1.35); return true;
    }
    case 'campana_penitencia': {
      fx({ k: 'onda', x, y, d: 0.3, r: 0.7, p: PAL.bronce }); fx({ k: 'adentro', x, y, z, d: 0.22, p: PAL.bronce, s: 0.6 });
      chispas(x, y, z, 5, [[255, 210, 140], [220, 150, 70]], 1.5, 3, 0, 0, 6.3, 100); return true;
    }
    case 'cielo_abierto': case 'coro_sellos': {
      fx({ k: 'adentro', x, y, z, d: 0.26, p: PAL.oro, s: 0.7 }); chispas(x, y, z, 5, ORO, 1.5, 3.5, 0, 0, 6.3, 120); return true;
    }
  }
  // (las auras y lo demás que pega: un aro chico de oro)
  fx({ k: 'onda', x, y, d: 0.25, r: 0.6 }); return true;
}

/** Un efecto nuevo de un poder del templario: true si se encargó (lo horneado de estos poderes no se pinta). */
export function efectoTemplario(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!templarioVivo() || !esTemplario(e.hab)) return false;
  const h = j.heroe, x = e.x, y = e.y, t = j.t;
  switch (e.hab) {
    case 'campana_penitencia': if (!unaVez('campana', t, 0.4)) return true;
      fx({ k: 'campana', x: h.x, y: h.y, z: 62, d: 1.15, s: 1.15, p: PAL.bronce, r: 0 });
      for (let i = 0; i < 3; i++) fx({ k: 'onda', x: h.x, y: h.y, d: 0.6, r: 4.5 - i * 0.5, t: -0.05 - i * 0.16, p: i ? PAL.bronce : PAL.oro, s: 1.3 });
      sacude(0.3); son('campana', h.x, h.y, 0.6, 1.4); return true;
    case 'cielo_abierto': if (/lluvia_astros/.test(e.id)) { fx({ k: 'columna', x, y, d: 0.8 }); fx({ k: 'sello', x, y, d: 2.2, r: 0.85, s: 0.8 }); fx({ k: 'grietas', x, y, d: 1.1, g: grietasDe(3, 1, Math.floor(R() * 1e6)) });
      chispas(x, y, 6, 8, ORO, 1.5, 4, 0, 0, 6.3, 160); sacude(0.18); son('luz', x, y, 0.35, 0.6); son('golpe_metal', x, y, 0.2, 0.55); } return true;
    case 'coro_sellos': if (!unaVez('coro', t, 0.6)) return true;
      fx({ k: 'sellosCoro', x: h.x, y: h.y, d: 2.0 });
      fx({ k: 'onda', x: h.x, y: h.y, d: 0.7, r: 6, t: -0.35, s: 1.4 }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.75, r: 4.2, t: -0.45, p: PAL.bronce });
      fx({ k: 'sello', x: h.x, y: h.y, d: 2.4, r: 2.1, s: 1.6 });
      son('campana', h.x, h.y, 0.45, 1.8); son('campana', h.x, h.y, 0.3, 2.4); return true;
    case 'juramento_renovado': if (!unaVez('jura', t, 0.4)) return true;
      fx({ k: 'juramento', x: h.x, y: h.y, d: 1.3, p: palAura(h.d.aura) });
      son('golpe_metal', h.x, h.y, 0.5, 0.7); return true;
    case 'rezo_alivio': if (!unaVez('rezo', t, 0.4)) return true;
      fx({ k: 'rezo', x: h.x, y: h.y, d: 1.4, p: PAL.verde }); return true;
    case 'egida_alba': if (!unaVez('egida', t, 0.4)) return true;
      fx({ k: 'egida', x: h.x, y: h.y, d: 1.0, a: angPant(Math.cos(dirAng(h.dir)), Math.sin(dirAng(h.dir))) }); son('luz', h.x, h.y, 0.35, 0.9); return true;
    case 'carga': if (e.id === 'polvo_carga') { fx({ k: 'onda', x, y, d: 0.4, r: 1.4, p: PAL.bronce }); } return true;
  }
  return true;
}
const DV: Record<string, [number, number]> = { s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1], se: [1, 0] };
const dirAng = (d: string) => { const v = DV[d] ?? [1, 0]; return Math.atan2(v[1], v[0]); };
/** Lo horneado de un poder del templario no se pinta, no estalla en energia.ts ni alumbra (lo reemplaza este módulo). */
export function ocultoTemplario(e: any): boolean { return templarioVivo() && esTemplario(e?.hab); }

// ---------------------------------------------------------------- el golpe con el arma del templario (sin poder)
let golpeoAnt = false;
function golpeBasico(j: Juego) {
  const h = j.heroe as any, ahora = !!h.golpeo && h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual);
  if (ahora && !golpeoAnt && h.d.clase === 'templario' && !h.c?.distancia) { const m = h.tobj; if (m && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) < 3) {
    const ux = m.x - h.x, uy = m.y - h.y, l = Math.hypot(ux, uy) || 1, z = Math.min(60, 18 + (m.radio ?? 0.4) * 40);
    fx({ k: 'cruz', x: m.x, y: m.y, z, d: 0.16, s: 0.55, p: PAL.acero }); chispas(m.x, m.y, z, 7, [[240, 240, 255], [255, 220, 150]], 2.5, 5, ux / l, uy / l, 1.5, 90); } }
  golpeoAnt = ahora;
}

// ---------------------------------------------------------------- la Embestida en marcha: el rastro y el escudo por delante
const rastro: [number, number, number][] = [];
let cargaAnt = false, tPolvo = 0, tDoble = 0;
function seguirCarga(j: Juego, dt: number) {
  const h = j.heroe as any, s = h.salto, en = !!s?.hab && s.hab.id === 'carga';
  if (en) { if (!cargaAnt) { rastro.length = 0; tDoble = 0; son('golpe_metal', h.x, h.y, 0.3, 0.6); }
    rastro.push([h.x, h.y, j.t]); if (rastro.length > 24) rastro.shift();
    if (conFormaLuz() && (tDoble -= dt) <= 0) { tDoble = 0.055; const im = dobleDeLuz((j as any).cuadroHeroe, 'oro'), f = im && fx({ k: 'doble', x: h.x, y: h.y, d: 0.34 }); if (f) (f as any).im = im; }
    tPolvo -= dt; if (tPolvo <= 0) { tPolvo = E.tactil ? 0.05 : 0.025; chispasLibres(Math.round(2 * KT()), () => ({ x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), z: 2, vx: rnd(-0.6, 0.6) - Math.cos(Math.atan2(s.y1 - s.y0, s.x1 - s.x0)) * 1.5, vy: rnd(-0.6, 0.6) - Math.sin(Math.atan2(s.y1 - s.y0, s.x1 - s.x0)) * 1.5, vz: rnd(10, 40), t: 0, d: rnd(0.3, 0.5), c: [150, 130, 100], s: 2, reb: 0 })); } }
  else if (cargaAnt && rastro.length) { const pts = rastro.slice(); fx({ k: 'estela', x: h.x, y: h.y, d: 0.35, pts }); rastro.length = 0; }
  cargaAnt = en;
}

/** Una vez por cuadro, con el reloj del juego. */
export function seguirTemplario(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirTemplario && w.__templarioMs) w.__templarioMs.ms += performance.now() - t0;
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!templarioVivo()) { fxs.length = 0; rastro.length = 0; return; }
  if (j.heroe.d.clase === 'templario') { golpeBasico(j); seguirCarga(j, dt); }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i], t0 = f.t; f.t += dt; if (f.t > f.d) { fxs.splice(i, 1); continue; }
    if (t0 < 0 && f.t >= 0) { if (f.sonido) son(f.sonido[0], f.x, f.y, f.sonido[1], f.sonido[2]);
      if (f.k === 'tajo') chispas(f.x, f.y, f.z, 5, [[240, 240, 255], [255, 220, 140]], 2, 4.5, Math.cos(f.a), Math.sin(f.a), 2, 90);
      if (f.k === 'clavada' && f.s >= 0.9) { chispas(f.x, f.y, 4, 4, ORO, 1, 3, 0, 0, 6.3, 80); anilloPiso(f.x, f.y, { d: 0.3, r0: 0.1, r1: 0.7, c: [230, 160, 70], g: 2, a: 0.6 }); } }
    // el sello del Corte vuela al héroe y, al llegar, aviva el aura con un aro a sus pies
    if (f.k === 'selloVuelo' && !f.hecho && f.t > 0.78) { f.hecho = true; const h = j.heroe; fx({ k: 'onda', x: h.x, y: h.y, d: 0.45, r: 1.6, p: palAura(h.d.aura) }); son('luz', h.x, h.y, 0.3, 1.5); } }
}

// ---------------------------------------------------------------- las auras: lo de cada una, de pie alrededor del héroe
function palAura(id: string | null | undefined): Pal {
  return id === 'aura_fuerza' ? PAL.rojo : id === 'aura_oracion' ? PAL.azul : id === 'aura_espinas' ? PAL.gris : id === 'aura_firmeza' ? PAL.acero : id === 'aura_llama' ? PAL.fuego
    : id === 'aura_presteza' ? PAL.viento : id === 'aura_conviccion' ? PAL.morado : PAL.oro;
}
function itemsAura(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any, id = h.d.aura as string | null; if (!id || !h.buffs?.[id] || h.muerto) return;
  const t = j.t, [hx, hy] = aP(h.x, h.y), cab = (window as any).__modoAnim === 'b' ? 86 : 64, p = palAura(id), pr = h.x + h.y, viva = h.buffs.aura_avivada || h.buffs.coro_sellos ? 1.35 : 1;
  // lo de atrás del cuerpo (la mitad de arriba del corro) y lo de adelante van separados en el orden
  const corro = (n: number, r: number, vel: number, f: (x: number, y: number, an: number, i: number, L: Lote) => void) => {
    for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r, lado }, prof: pr + lado * 0.3, draw: () => { const L = LA;
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + t * vel, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue; f(hx + Math.cos(an) * r * 22.6, hy + sy * r * 11.3, an, i, L); }
      L.pinta(ctx); } });
  };
  // (23 dic 2026) hechas de luz: las mismas figuras talladas de los poderes, en chico, y el fuego de la simulación
  if (conFormaLuz() && !(window as any).__aurasPlanas) { const ra = rampaT(p), ronda = (n: number, r: number, vel: number, f: (x: number, y: number, an: number, i: number) => void) => { for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r, lado }, prof: pr + lado * 0.3, draw: () => { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + t * vel, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue; f(hx + Math.cos(an) * r * 22.6, hy + sy * r * 11.3, an, i); } } }); };
    const halo = (y: number, rx: number, ry: number, a: number) => { for (const m of [-1, 1]) out.push({ ax: h.x, ay: h.y, prof: pr + m * 0.31, draw: () => haloDeLuz(ctx, hx, y, rx, ry, ra, t, a, m) }); };
    switch (id) {
      case 'aura_fuerza': ronda(5, 1.6 * viva, 0.9, (x, y, _an, i) => { const z = 34 + Math.sin(t * 3 + i) * 4; pegaLuz(ctx, giraLuz('espada', -Math.PI / 2, 0.6, ra, (Math.floor(t * 15) + i) % 5, [0, 1]), x, y - z + 18, 0.92); }); return;
      case 'aura_oracion': halo(hy - cab - 7, 15, 5, 0.95);
        out.push({ ax: h.x, ay: h.y, prof: pr + 0.32, draw: () => { for (let i = 0; i < 6; i++) { const u = (t * 0.38 + i / 6) % 1, an = i * 2.4 + t * 0.3; pegaLuz(ctx, frenteLuz('cruz', 0.25 + 0.2 * ((i * 7) % 3) / 2, ra, 1, -1, 0.6), hx + Math.cos(an) * 32, hy + Math.sin(an) * 15 - u * 66 - 12, Math.min(1, u * 8) * (1 - u) ** 0.7); } } }); return;
      case 'aura_espinas': ronda(15, 1.6 * viva, 0.12, (x, y, an, i) => { const al = 17 + ((i * 7) % 9), s = raizViva(al, 3.2, ((i * 5) % 7 - 3) * 0.12 + Math.cos(an) * 0.25, 11 + i * 3, { mad: 'negra', savia: 0, musgo: 0.25, espinas: 4.5 }); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy + Math.max(0, Math.sin(t * 2.4 + i * 1.7)) * 3)); }); return;
      case 'aura_firmeza': ronda(6, 1.7 * viva, 0.35, (x, y, an, i) => pegaLuz(ctx, frenteLuz('escudo', 0.6 * viva, ra, 0.3 + 0.7 * Math.abs(Math.sin(an)), -1, 0.42 + 0.14 * Math.max(0, Math.sin(t * 2.2 - i * 1.05))), x, y - 32 * viva, 0.9)); return;
      case 'aura_llama': ronda(11, 1.55 * viva, 0.4, (x, y, _an, i) => { llamaDePie(ctx, 'fuego', x, y + 1, 9 + ((i * 5) % 4) * 1.6, t, i * 3 + 1, 1, 0.95); }); return;
      case 'aura_presteza': ronda(4, 1.65 * viva, 3.4, (x, y, an) => { const tx = -Math.sin(an), ty = Math.cos(an) * 0.5, g = Math.atan2(ty, tx); rayasVel(ctx, x, y - 16, g, 34, 3.4, 0.8, 5, ra); rayasVel(ctx, x, y - 38, g, 26, 2.6, 0.62, 9, ra); }); return;
      case 'aura_conviccion': out.push({ ax: h.x, ay: h.y, prof: pr + 0.31, draw: () => { const ab = Math.sin(t * 0.9) > 0.985 ? 0.3 : 1, sp = frenteLuz('ojo', 0.8, ra, 1, Math.floor(t * 13) % 5, 0.5), cy = hy - cab - 16; ctx.save(); ctx.translate(0, Math.round(cy)); ctx.scale(1, ab); pegaLuz(ctx, sp, hx, -9, 0.95); ctx.restore(); } });
        for (const m of (j.monstruos as any[]).filter((q) => !q.muerto && !q.dueno && Math.hypot(q.x - h.x, q.y - h.y) <= 7).sort((p1, p2) => Math.hypot(p1.x - h.x, p1.y - h.y) - Math.hypot(p2.x - h.x, p2.y - h.y)).slice(0, E.tactil ? 4 : 8)) { const z = () => 50 * (m.escala ?? 1) + 5 + Math.sin(t * 3 + m.id) * 2; for (const q of [-1, 1]) out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + q * 0.3, draw: () => { const [mx, my] = aP(m.x, m.y); haloDeLuz(ctx, mx, my - z(), 11, 4, ra, t + m.id * 0.13, 0.95, q); } }); }
        return;
    } }
  switch (id) {
    case 'aura_fuerza': // espadas rojas de punta arriba que giran
      corro(5, 1.6 * viva, 0.9, (x, y, an, i, L) => { const z = 16 + Math.sin(t * 3 + i) * 4; espadita(L, x, y - z, -1, 22, p, 0.95); for (let k = 0; k < 6; k++) L.r(x, y - z + 4 + k * 2, 1, 1, p.e, 0.5 - k * 0.08); }); break;
    case 'aura_oracion': // el halo sobre la cabeza y cruces que suben
      out.push({ ax: h.x, ay: h.y, prof: pr + 0.31, draw: () => { const L = LA, cy = hy - cab - 6; for (let i = 0; i < 36; i++) { const an = (i / 36) * 6.2832, x = hx + Math.cos(an) * 14, y = cy + Math.sin(an) * 4.5;
        L.r(x, y + 1, 2, 2, p.o, 0.6); L.r(x, y, 2, 2, Math.sin(an) > 0 ? p.l : p.c, 0.9); }
        for (let i = 0; i < 8; i++) { const u = (t * 0.45 + i / 8) % 1, an = i * 2.4 + t * 0.3, x = hx + Math.cos(an) * 30, y = hy + Math.sin(an) * 14 - u * 60; cruzita(L, x, y, p, (1 - u) * 0.95); cruzita(L, x + 1, y, p, (1 - u) * 0.5); }
        L.pinta(ctx); } }); break;
    case 'aura_espinas': // la zarza: púas que salen del piso en corro
      corro(18, 1.55 * viva, 0.15, (x, y, an, i, L) => { const al = 9 + ((i * 7) % 7) + Math.sin(t * 4 + i) * 2; for (let k = 0; k < al; k++) { const w = k < al - 2 ? 2 : 1; L.r(x - w / 2 + 1, y - k, w, 1, p.o, 0.8); L.r(x - w / 2, y - k, w, 1, k > al - 3 ? p.l : p.c, 0.9); }
        L.r(x + 2, y - al + 3, 2, 1, p.c, 0.8); L.r(x - 3, y - al + 5, 2, 1, p.c, 0.8); }); break;
    case 'aura_firmeza': // seis escudos de pie que giran despacio
      for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1.7 * viva, lado }, prof: pr + lado * 0.3, draw: () => { for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + t * 0.35, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue;
        const ancho = 0.35 + 0.65 * Math.abs(Math.sin(an)), s = spriteFrente('escudo', 0.75 * viva, p, '#c8a040', ancho); pega(ctx, s, hx + Math.cos(an) * 38 * viva, hy + sy * 19 * viva - 30, 0.7); } } }); break;
    case 'aura_llama': // lenguas de fuego de pixel en corro
      corro(12, 1.55 * viva, 0.5, (x, y, an, i, L) => { const al = 12 + Math.round(4 * Math.sin(t * 11 + i * 1.7)); for (let k = 0; k < al; k++) { const w = Math.max(1, Math.round(5 * (1 - k / al))), sw = Math.round(Math.sin(t * 9 + i + k * 0.6) * (k / al) * 2);
        L.r(x - 1 + sw, y - k, w, 1, k < 2 ? p.e : k < al * 0.5 ? p.c : p.l, 0.85); } }); break;
    case 'aura_presteza': // cheurones de viento que corren alrededor
      corro(8, 1.6 * viva, 3.2, (x, y, an, i, L) => { const tx = -Math.sin(an), ty = Math.cos(an) * 0.5, l = Math.hypot(tx, ty) || 1; for (const zz of [12, 26]) for (let k = 0; k < 14; k++) { const qx = x - (tx / l) * k * 1.8, qy = y - zz - (ty / l) * k * 1.8; L.r(qx, qy, 2, 2, k < 3 ? p.l : p.c, 0.9 - k * 0.06); } L.r(x - 2, y - 14, 4, 4, p.l, 0.6); }); break;
    case 'aura_conviccion': // el ojo de la sentencia sobre la cabeza y el grillete de runas sobre cada uno que está adentro
      out.push({ ax: h.x, ay: h.y, prof: pr + 0.31, draw: () => { const L = LA, cy = hy - cab - 14, ab = 0.55 + 0.45 * Math.abs(Math.sin(t * 1.3));
        for (let x = -14; x <= 14; x++) { const yy = Math.round(Math.sqrt(Math.max(0, 1 - (x / 14) ** 2)) * 6 * ab); L.r(hx + x, cy - yy - 1, 1, 1, p.o, 0.8); L.r(hx + x, cy + yy + 1, 1, 1, p.o, 0.8); L.r(hx + x, cy - yy, 1, 1, p.c, 0.95); L.r(hx + x, cy + yy, 1, 1, p.c, 0.95); }
        L.r(hx - 3, cy - 3, 6, 6, p.e, 0.95); L.r(hx - 1, cy - 2, 2, 2, p.l, 0.95);
        for (let k = 0; k < 5; k++) L.r(hx - 1, cy + 8 + k * 3, 2, 2, p.c, 0.7 - k * 0.12); L.pinta(ctx); } });
      // (el grillete sobre los ocho más cercanos que están adentro: con más se volvía ruido y costaba)
      for (const m of (j.monstruos as any[]).filter((q) => !q.muerto && !q.dueno && Math.hypot(q.x - h.x, q.y - h.y) <= 7).sort((p1, p2) => Math.hypot(p1.x - h.x, p1.y - h.y) - Math.hypot(p2.x - h.x, p2.y - h.y)).slice(0, E.tactil ? 4 : 8)) {
        out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.3, draw: () => { const L = LA, [mx, my] = aP(m.x, m.y), z = 50 * (m.escala ?? 1) + 6 + Math.sin(t * 3 + m.id) * 2;
          for (let k = 0; k < 10; k++) { const an = (k / 10) * 6.2832 + t * 1.6, x = mx + Math.cos(an) * 10, y = my - z + Math.sin(an) * 3.5; L.r(x - 1, y, 3, 2, p.o, 0.7); L.r(x - 1, y - 1, 2, 2, k % 2 ? p.c : p.l, 0.9); }
          L.r(mx - 1, my - z - 9, 3, 5, p.c, 0.85); L.r(mx - 3, my - z - 7, 7, 1, p.c, 0.85); L.pinta(ctx); } }); }
      break;
  }
}
function espadita(L: Lote, x: number, y: number, dirY: number, largo: number, p: Pal, a: number) {
  for (let k = 0; k < largo; k++) { const w = k > largo - 3 ? 1 : 2; L.r(x + (w === 1 ? 0 : -1) + 1, y + dirY * k, w, 1, p.o, a * 0.8); L.r(x + (w === 1 ? 0 : -1), y + dirY * k, w, 1, k > largo - 4 ? p.l : p.c, a); }
  L.r(x - 3, y - dirY * 1, 7, 1, p.c, a); L.r(x - 3, y - dirY * 1 + 1, 7, 1, p.o, a * 0.7); L.r(x, y - dirY * 4, 1, 3, p.o, a);
}
function cruzita(L: Lote, x: number, y: number, p: Pal, a: number) { L.r(x, y - 3, 1, 7, p.c, a); L.r(x - 2, y - 1, 5, 1, p.c, a); L.r(x, y - 3, 1, 1, p.l, a); }

// ---------------------------------------------------------------- el dibujo de cada cosa
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego) {
  const [px, py] = aP(f.x, f.y), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  switch (f.k) {
    case 'sello': { // el sello de la orden marcado en el piso: oro que quema y se enfría a la marca oscura (armado una vez por tamaño y calor)
      if (hayPilaresDeSello()) { selloVivo(ctx, f.s >= 1.6 ? 'juicio' : 'orden', px, py, f.r ?? 1, rampaT(p), t, f.d, 0.95); break; }
      const r = f.r ?? 1, nace = Math.min(1, t / 0.12), calor = Math.max(0, 1 - t / 0.9), a = Math.min(1, (1 - u) * 1.8);
      const img = selloImg(r * (0.4 + 0.6 * nace), calor > 0.5 ? 2 : calor > 0.05 ? 1 : 0, p);
      pega(ctx, img, px, py, a); if (calor > 0.3) { aro(LB, px, py, r * nace, 1, p, a * calor * 0.5, false, 0, 6.2832, false); LB.pinta(ctx, true); } break; }
    case 'grietas': { const ab = Math.min(1, t / 0.12), calor = Math.max(0, 1 - t / (f.d * 0.55)); pintaGrietas(L, px, py, f.g!, ab, calor, p, Math.min(1, (1 - u) * 2)); L.pinta(ctx); break; }
    case 'onda': { if (t < 0) break; const e = 1 - (1 - u) ** 2.2, r = (f.r ?? 1) * (0.15 + 0.85 * e), a = (1 - u) ** 0.8; aro(L, px, py, r, Math.round(2 * f.s) + 2, p, a); aro(L, px, py, r * 0.88, 2, p, a * 0.5, false, 0, 6.2832, false); L.pinta(ctx); break; }
    case 'mazo': { // el mazo de luz que cae sobre el blanco: ya llegó, con las rayas de lo que bajó encima, y se levanta mientras se apaga
      if (conFormaLuz()) { // baja en arco desde el lado del héroe y queda hundido; después se deshace en llamas hacia arriba
        const lado = Math.cos(f.a) >= 0 ? 1 : -1, k = Math.min(1, t / 0.085), e = k * k * (1.6 - 0.6 * k), esc = 1.8 * f.s, fin = lado > 0 ? 0.12 : Math.PI - 0.12, giro = (q: number) => fin - lado * 1.9 * (1 - q), a = t < 0.2 ? 1 : Math.max(0, 1 - (t - 0.2) / (f.d - 0.2)), sube = Math.max(0, t - 0.2) * 34;
        const cx = px - Math.cos(fin) * 12 * esc + Math.cos(f.a) * 3, cy = py - f.z + 2 - Math.sin(fin) * 12 * esc - sube + (k >= 1 && t < 0.13 ? 2 : 0), fa = k < 1 ? -1 : Math.floor(t * 20) % 5;
        if (k < 1) for (let g = 4; g >= 1; g--) { const q = Math.max(0, e - g * 0.13); pegaLuz(ctx, giraLuz('martillo', giro(q), esc, 'oro'), cx, cy, 0.13 * (5 - g)); }
        pegaLuz(ctx, giraLuz('martillo', giro(e), esc, 'oro', fa, [0, -1], t < 0.16 ? 0.6 : 0.46), cx, cy, a); break; }
      const cae = Math.min(1, t / 0.05), esc = 2.2 * f.s, sube = Math.max(0, t - 0.14) * 70, a = t < 0.14 ? 1 : Math.max(0, 1 - (t - 0.14) / (f.d - 0.14));
      const golpeY = py - f.z + 6 - (1 - cae) * 40 - sube, ancla = golpeY - 16 * esc, s = spriteGira('martillo', Math.PI / 2, esc, PAL.oro);
      for (let k = 1; k <= 6; k++) { const yy = ancla - 14 * esc - k * 8; for (const dx of [-9, -4, 4, 9]) L.r(px + dx * esc * 0.5, yy, 1, 6, Math.abs(dx) > 5 ? p.c : p.l, a * (0.7 - k * 0.1) * (1 - Math.min(1, t / 0.25))); }
      const ox = Math.cos(f.a) * 6; L.pinta(ctx); aura(LB, px + ox, ancla + 15 * esc, 34 * esc * 0.5, 24 * esc * 0.5, '#ffb040', a * (t < 0.2 ? 1 : 0.6)); LB.pinta(ctx, true); pega(ctx, s, px + ox, ancla, a); break; }
    case 'adentro': { // la luz que le sale al blanco de adentro: rayos cortos desde el pecho
      if (t < 0) break; const a = (1 - u) ** 1.3, cy = py - f.z, n = 8, l = (10 + 12 * Math.min(1, t / 0.08)) * f.s;
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + 0.2, ca = Math.cos(an), sa = Math.sin(an) * 0.8, ll = l * (i % 2 ? 0.6 : 1);
        for (let k = 4; k < ll; k++) L.r(px + ca * k, cy + sa * k, 1, 1, k < ll * 0.5 ? p.l : p.c, a * (1 - k / ll) * 0.9); }
      L.r(px - 2, cy - 4, 4, 8, p.c, a * 0.55); L.r(px - 4, cy - 1, 8, 2, p.c, a * 0.55); L.pinta(ctx, true); break; }
    case 'tajo': { // un tajo recto de la Racha: la raya oscura, el acero y el filo, que nace largo y se afina
      if (t < 0) break; const a = Math.min(1, (1 - u) * 1.6), ca = Math.cos(f.a + Math.PI / 2), sa = Math.sin(f.a + Math.PI / 2), l = 40 * f.s * Math.min(1, t / 0.035), cy = py - f.z;
      for (let k = -l; k <= l; k++) { const w = Math.max(1, Math.round(5 * (1 - Math.abs(k) / l))), x = px + ca * k, y = cy + sa * k;
        L.r(x - 1, y + 1, w + 2, 2, p.o, a * 0.85); L.r(x, y, w, 2, p.c, a); if (Math.abs(k) < l * 0.7) L.r(x + 1, y, Math.max(1, w - 2), 1, p.l, a); }
      if (t < 0.06) { for (let k = -9; k <= 9; k++) { L.r(px + k, cy, 1, 1, p.l, 1 - Math.abs(k) / 10); L.r(px, cy + k, 1, 1, p.l, 1 - Math.abs(k) / 10); } }
      L.pinta(ctx); break; }
    case 'sol': { // el alba: la raya de horizonte y el sol que sube detrás del blanco con sus rayos
      if (conFormaLuz()) { albaDeLuz(ctx, px, py + 2, 1.05 * f.s, t, f.d); break; }
      const a = Math.min(1, (1 - u) * 2.2), sube = Math.min(1, t / 0.12), cy = py - 4 - sube * 30 * f.s, rr = 20 * f.s;
      for (let x = -70 * f.s; x <= 70 * f.s; x++) { const k = 1 - Math.abs(x) / (70 * f.s); L.r(px + x, py - 3, 1, 2, k > 0.6 ? p.l : p.c, a * k); L.r(px + x, py - 1, 1, 2, p.o, a * k * 0.7); }
      for (let i = 0; i < 9; i++) { const an = -Math.PI + (i / 8) * Math.PI, ll = (rr + 14 + (i % 2 ? 10 : 24) * f.s) * sube; for (let k = rr + 3; k < ll; k++) L.r(px + Math.cos(an) * k, cy + Math.sin(an) * k * 0.9, 2, 2, k < rr + 8 ? p.l : p.c, a * 0.8 * (1 - (k - rr) / (ll - rr + 1))); }
      for (let y = -rr; y <= 0; y++) { const w = Math.round(Math.sqrt(rr * rr - y * y)); L.r(px - w - 1, cy + y, 1, 1, p.o, a * 0.8); L.r(px + w, cy + y, 1, 1, p.o, a * 0.8); L.r(px - w, cy + y, w * 2, 1, y > -4 ? p.e : y > -rr * 0.5 ? p.c : p.l, a * 0.85); }
      L.pinta(ctx); break; }
    case 'motas': { if (t < 0) break; const e = u * u * (3 - 2 * u), h = j.heroe, x = f.x + ((f.x2 ?? h.x) - f.x) * e, y = f.y + ((f.y2 ?? h.y) - f.y) * e, [mx, my] = aP(x, y), z = f.z + (36 - f.z) * e + Math.sin(u * Math.PI) * 22;
      L.r(mx - 1, my - z - 1, 3, 3, p.o, 0.6); L.r(mx - 1, my - z - 1, 2, 2, u < 0.7 ? p.c : p.l, 0.95); L.pinta(ctx); break; }
    case 'choqueEscudo': { // el escudo que golpea: la placa de frente, la cuña de aire y los cheurones
      if (conFormaLuz()) { const va = t < 0.05 ? -16 + 30 * (t / 0.05) : 14 + 7 * Math.min(1, (t - 0.05) / 0.2), a2 = t < 0.17 ? 1 : Math.max(0, 1 - (t - 0.17) / (f.d - 0.17)), es = 1.05 * f.s * (1 + 0.2 * Math.max(0, 1 - Math.abs(t - 0.05) / 0.06)), c2 = Math.cos(f.a), s2 = Math.sin(f.a) * 0.8, an = 0.55 + 0.45 * Math.abs(c2), sp = frenteLuz('escudo', es, rampaT(p), an, t > 0.1 ? Math.floor(t * 20) % 5 : -1, t < 0.12 ? 0.6 : 0.44), y0 = py - f.z - 21 * es;
        if (t < 0.12) for (const [dd, aa] of [[20, 0.14], [12, 0.26], [6, 0.42]]) pegaLuz(ctx, frenteLuz('escudo', es, rampaT(p), an), px + c2 * (va - dd), y0 + s2 * (va - dd), aa); pegaLuz(ctx, sp, px + c2 * va, y0 + s2 * va - Math.max(0, t - 0.2) * 24, a2); break; }
      const a = Math.min(1, (1 - u) * 1.8), s = spriteFrente('escudo', 0.9 * f.s * (1 + 0.15 * Math.max(0, 0.1 - t) * 10), p, '#b8401c'), ca = Math.cos(f.a), sa = Math.sin(f.a);
      pega(ctx, s, px - ca * (10 - t * 30), py - f.z - 18 - sa * (10 - t * 30), a * 0.85);
      for (let c = 0; c < 3; c++) { const d0 = 10 + c * 7 + t * 90, ab = 10 + c * 3; for (let k = -ab; k <= ab; k++) { const x = px + ca * (d0 - Math.abs(k) * 0.7) - sa * k, y = py - f.z + sa * (d0 - Math.abs(k) * 0.7) + ca * k * 0.6;
        L.r(x, y + 1, 2, 1, p.o, a * 0.6 * (1 - c * 0.25)); L.r(x, y, 2, 1, c === 0 ? p.l : p.c, a * (1 - c * 0.25)); } }
      L.pinta(ctx); break; }
    case 'arrastre': { // el blanco arrastrado: surcos y polvo en el piso hacia atrás del golpe
      const a = Math.min(1, (1 - u) * 1.6), l = 1.4 * f.s * Math.min(1, t / 0.2), ux = f.x2 ?? 1, uy = f.y2 ?? 0;
      for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 18; k++) { const d = (k / 18) * l, ox = -uy * 0.18 * s, oy = ux * 0.18 * s, [x, y] = aP(f.x - ux * d + ox, f.y - uy * d + oy);
        L.r(x, y, 2, 1, '#3a2c1c', a * 0.75 * (1 - k / 18)); L.r(x, y - 1, 1, 1, '#a08a64', a * 0.6 * (1 - k / 18)); }
      L.pinta(ctx); break; }
    case 'selloVuelo': { // el sello grabado en el aire: gira como una moneda sobre el blanco y vuela al héroe
      const h = j.heroe, vuela = Math.max(0, (t - 0.35) / 0.43), e = Math.min(1, vuela) ** 2, x = f.x + (h.x - f.x) * e, y = f.y + (h.y - f.y) * e, [sx, sy] = aP(x, y), z = f.z + (40 - f.z) * e + Math.sin(e * Math.PI) * 18;
      const ancho = Math.max(0.3, Math.abs(Math.cos(t * 5))), esc = (2 - 1.1 * e) * Math.min(1, t / 0.08), a = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.2) : 1;
      if (e > 0) for (let k = 1; k < 6; k++) { const ek = Math.max(0, e - k * 0.05), [qx, qy] = aP(f.x + (h.x - f.x) * ek, f.y + (h.y - f.y) * ek); L.r(qx - 1, qy - (f.z + (40 - f.z) * ek + Math.sin(ek * Math.PI) * 18) - 1, 2, 2, p.c, a * (0.6 - k * 0.1)); }
      L.pinta(ctx); if (conFormaLuz()) { pegaLuz(ctx, frenteLuz('sello', esc * 0.9, 'oro', ancho, Math.floor(t * 14) % 5, t < 0.14 ? 0.7 : 0.44), sx, sy - z - 12.6 * esc, a); break; }
      aura(LB, sx, sy - z, 16 * esc, 14 * esc, '#ffb848', a * 0.8); LB.pinta(ctx, true); pega(ctx, spriteFrente('sello', esc, PAL.oro, '#b8401c', ancho), sx, sy - z - 11 * esc, a); break; }
    case 'espadaCae': { // el Veredicto: la espada de luz que cae y se clava, con la estela de la caída encima
      const cae = Math.min(1, t / 0.07), hund = 10 * f.s, z = (1 - cae) * 140 - hund, a = t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / (f.d - 0.45)), s = spriteGira('espada', Math.PI / 2, f.s, PAL.oro);
      if (conFormaLuz()) { const es = f.s * 0.95, le = 47 * es, y0 = py - z - le, fa = t < 0.05 ? 0 : Math.floor(t * 18) % 5; if (t < 0.34) pilarDeLuz(ctx, px, py - 2, 11 - 14 * t, 240, t, 'oro', (t < 0.06 ? 0.9 : 0.9 * (1 - (t - 0.06) / 0.28)));
        ctx.save(); ctx.beginPath(); ctx.rect(px - 90, py - 500, 180, 500 + 2); ctx.clip(); if (cae < 1) for (let g = 3; g >= 1; g--) pegaLuz(ctx, giraLuz('espada', Math.PI / 2, es, 'oro'), px, y0 - g * 22, 0.16 * (4 - g)); pegaLuz(ctx, giraLuz('espada', Math.PI / 2, es, 'oro', fa, [0, -1], t < 0.16 ? 0.62 : 0.46), px, y0 + (cae >= 1 && t < 0.12 ? ((Math.floor(t * 60) & 1) ? 1 : -1) : 0), a); ctx.restore(); break; }
      if (t < 0.4) for (let k = 0; k < 60; k++) { const yy = py - z - 44 * f.s - 14 * f.s - k * 3, aa = a * (1 - k / 60) * (1 - t / 0.4); L.r(px - 3, yy, 1, 3, p.c, aa * 0.7); L.r(px + 3, yy, 1, 3, p.c, aa * 0.7); L.r(px, yy, 1, 3, p.l, aa * 0.5); }
      L.pinta(ctx);
      // la espada se dibuja de punta abajo: la punta en el piso
      aura(LB, px, py - z - 24 * f.s, 16 * f.s, 34 * f.s, '#ffb848', a * (t < 0.25 ? 1 : 0.5)); LB.pinta(ctx, true);
      ctx.save(); ctx.beginPath(); ctx.rect(px - 60, py - 400, 120, 400 + 2); ctx.clip(); pega(ctx, s, px, py - z - 44 * f.s, a); ctx.restore();
      if (t > 0.45) { const dz = (t - 0.45) * 50; for (let k = 0; k < 10; k++) L.r(px + Math.sin(k * 3.1 + t * 5) * 8, py - 20 - dz - k * 7, 1, 2, p.l, a * 0.7); L.pinta(ctx); }
      break; }
    case 'clavada': { // una espada de luz clavada (las de la Sentencia en el piso; las votivas en el blanco): f.a es hacia donde va la punta
      if (t < 0) break; const cae = Math.min(1, t / 0.06), a = t < f.d * 0.55 ? 1 : Math.max(0, 1 - (t - f.d * 0.55) / (f.d * 0.45)), s = spriteGira('espada', f.a, f.s, PAL.oro);
      const ux = Math.cos(f.a), uy = Math.sin(f.a), largo = 44 * f.s, tx = px - ux * (1 - cae) * 50, ty = py - f.z - uy * (1 - cae) * 50;
      const enPiso = f.z < 1;
      if (conFormaLuz()) { const g2 = giraLuz('espada', f.a, f.s, 'oro', cae >= 1 && t > f.d * 0.45 ? Math.floor(t * 18) % 5 : -1, [0, -1]), l2 = 47 * f.s - (enPiso ? 6 * f.s : 4), sb = Math.max(0, t - f.d * 0.55) * 26; if (enPiso) { ctx.save(); ctx.beginPath(); ctx.rect(px - 90, py - 300, 180, 300 + 2); ctx.clip(); } if (cae < 1) pegaLuz(ctx, g2, tx - ux * (l2 + 22), ty - uy * (l2 + 22), 0.35); pegaLuz(ctx, g2, tx - ux * l2, ty - uy * l2 - sb, a); if (enPiso) ctx.restore(); }
      else pega(ctx, s, tx - ux * largo, ty - uy * largo, a * 0.95);
      if (cae >= 1 && t < 0.2 && enPiso) { L.r(px - 4, py - 1, 9, 2, p.l, (1 - t / 0.2)); L.r(px - 6, py + 1, 13, 1, p.o, (1 - t / 0.2) * 0.6); L.pinta(ctx); }
      break; }
    case 'cruz': { // el destello en cruz: alto y angosto, de oro
      if (t < 0) break; const a = (1 - u) ** 1.2, cy = py - f.z, l = (16 + 10 * Math.min(1, t / 0.05)) * f.s;
      for (let k = -l; k <= l; k++) { const w = Math.abs(k) < 3 ? 2 : 1; L.r(px, cy + k, w, 1, Math.abs(k) < l * 0.35 ? p.l : p.c, a * (1 - Math.abs(k) / l)); }
      for (let k = -l * 0.55; k <= l * 0.55; k++) L.r(px + k, cy - 3, 1, Math.abs(k) < 3 ? 2 : 1, Math.abs(k) < l * 0.2 ? p.l : p.c, a * (1 - Math.abs(k) / (l * 0.55)));
      L.pinta(ctx, true); break; }
    case 'campana': { // la campana: la de la Sentencia cae sobre el lugar; la de la Penitencia cuelga sobre el héroe y tañe
      const enH = f.r === 0, h = j.heroe, [cx, cy] = enH ? aP(h.x, h.y) : [px, py], cae = enH ? 1 : Math.min(1, t / 0.08);
      const vaiven = enH ? Math.sin(t * 14) * Math.max(0, 1 - t / 0.9) * 4 : 0, a = t < f.d * 0.6 ? Math.min(1, t / 0.06 + (enH ? 0 : 1)) : Math.max(0, 1 - (t - f.d * 0.6) / (f.d * 0.4));
      const s = spriteFrente('campana', f.s, PAL.bronce, '#ffd27a'), alto = 48 * f.s, base = enH ? cy - f.z - 8 : cy - (1 - cae) * 120 + 6 - Math.max(0, t - 0.6) * 40;
      if (!enH && t < 0.25) { for (let k = 0; k < 40; k++) { const yy = base - alto - k * 3; L.r(cx - 20 * f.s, yy, 1, 3, p.c, (1 - k / 40) * (1 - t / 0.25) * 0.6); L.r(cx + 20 * f.s, yy, 1, 3, p.c, (1 - k / 40) * (1 - t / 0.25) * 0.6); } L.pinta(ctx); }
      pega(ctx, s, cx + vaiven, base - alto, a * (enH ? 0.92 : 0.82));
      // las ondas del tañido en el aire: arcos que salen del labio
      if (enH) for (let i = 0; i < 3; i++) { const v = ((t * 1.6 + i / 3) % 1), rr = 20 + v * 46, aa = a * (1 - v) * 0.8; for (let k = -10; k <= 10; k++) { const an = -Math.PI / 2 + (k / 10) * 0.9; L.r(cx + Math.cos(an) * rr, base - 6 + Math.sin(an) * rr * 0.45 + rr * 0.45, 2, 1, p.c, aa); } }
      L.pinta(ctx); break; }
    case 'columna': { // una columna del Cielo abierto: el haz con su canto oscuro, el cuerpo, el alma y el destello donde pega
      if (conFormaLuz()) { const a2 = t < 0.2 ? 1 : Math.max(0, 1 - (t - 0.2) / (f.d - 0.2)); pilarDeLuz(ctx, px, py, 10 * (t < 0.05 ? 0.4 + 12 * t : 1) * (1 - 0.7 * Math.max(0, t - 0.2) / f.d), 250, t, 'oro', a2); break; }
      const a = t < 0.18 ? 1 : Math.max(0, 1 - (t - 0.18) / (f.d - 0.18)), ancho = Math.max(1, Math.round(7 * (t < 0.06 ? t / 0.06 : 1) * (1 - Math.max(0, t - 0.25) / f.d))), top = py - 420, alto = py - 2 - top;
      for (let q = 0; q < 3; q++) { const y0 = top + (alto * q) / 3, h0 = Math.ceil(alto / 3), k = (q + 1) / 3;
        L.r(px - ancho - 1, y0, 1, h0, p.o, a * 0.5 * k); L.r(px + ancho, y0, 1, h0, p.o, a * 0.5 * k); L.r(px - ancho, y0, ancho * 2, h0, p.c, a * 0.45 * (0.3 + k)); L.r(px - 1, y0, 2, h0, p.l, a * 0.75 * (0.3 + k)); }
      for (let i = 0; i < 6; i++) { const yy = top + ((t * 900 + i * 70) % alto); L.r(px - ancho + 1, yy, Math.max(1, ancho * 2 - 2), 3, p.l, a * 0.7); }
      L.pinta(ctx, false);
      for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + t * 3; LB.r(px + Math.cos(an) * (8 + t * 20), py - 2 + Math.sin(an) * (4 + t * 10), 2, 1, p.l, a * 0.8); } LB.pinta(ctx, true); break; }
    case 'sellosCoro': { // siete sellos que suben en corro alrededor del héroe y giran: las siete voces
      const h = j.heroe, [cx, cy] = aP(h.x, h.y);
      for (let i = 0; i < 7; i++) { const t0 = i * 0.07, tt = t - t0; if (tt < 0) continue; const an = (i / 7) * 6.2832 + t * 0.6, sy = Math.sin(an), x = cx + Math.cos(an) * 2.1 * 22.6, y = cy + sy * 2.1 * 11.3;
        const sube = Math.min(1, tt / 0.3), z = 20 + sube * 40 + Math.sin(t * 3 + i) * 3, a = Math.min(1, tt / 0.12) * (t > f.d - 0.4 ? Math.max(0, (f.d - t) / 0.4) : 1);
        // el hilo de luz que lo une al piso
        for (let k = 0; k < z; k += 2) L.r(x, y - k, 1, 2, i % 2 ? PAL.oro.c : PAL.bronce.c, a * 0.45 * (k / z));
        L.pinta(ctx); if (conFormaLuz()) pegaLuz(ctx, frenteLuz('sello', 1.2, i % 2 ? 'oro' : 'bronce', 0.35 + 0.65 * Math.abs(Math.cos(t * 2.2 + i)), (Math.floor(t * 13) + i) % 5), x, y - z - 16, a); else pega(ctx, spriteFrente('sello', 1.3, PAL.oro, '#b8401c', 0.35 + 0.65 * Math.abs(Math.cos(t * 2.2 + i))), x, y - z - 14, a * 0.95); }
      break; }
    case 'juramento': { // la espada clavada delante del héroe y los glifos del aura que suben
      const h = j.heroe, [cx, cy] = aP(h.x, h.y), cae = Math.min(1, t / 0.08), a = t < f.d * 0.6 ? 1 : Math.max(0, 1 - (t - f.d * 0.6) / (f.d * 0.4)), x = cx + 18, y = cy + 6;
      const s = spriteGira('espada', Math.PI / 2, 1.45, PAL.oro);
      if (conFormaLuz()) { const g2 = giraLuz('espada', Math.PI / 2, 1.4, rampaT(f.p), Math.floor(t * 16) % 5, [0, -1], t < 0.2 ? 0.62 : 0.46); if (t < 0.3) pilarDeLuz(ctx, x, y, 7, 230, t, rampaT(f.p), 0.8 * (1 - t / 0.3)); ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 300, 120, 302); ctx.clip(); pegaLuz(ctx, g2, x, y - (1 - cae) * 60 - 57, a); ctx.restore(); }
      else { aura(LB, x, y - 34, 18, 40, '#ffb848', a * 0.6); LB.pinta(ctx, true); }
      if (!conFormaLuz()) { ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - 300, 80, 301); ctx.clip(); pega(ctx, s, x, y - (1 - cae) * 50 - 56, a); ctx.restore(); }
      for (let i = 0; i < 8; i++) { const v = (t * 0.8 + i / 8) % 1, an = (i / 8) * 6.2832 + t, gx = cx + Math.cos(an) * 26, gy = cy + Math.sin(an) * 12 - v * 50; cruzita(L, gx, gy, f.p, a * (1 - v)); }
      aro(L, cx, cy, 1.3 * Math.min(1, t / 0.2), 2, f.p, a * 0.8); L.pinta(ctx); break; }
    case 'rezo': { // la cruz verde que sube detrás del héroe y las motas que entran
      const h = j.heroe, [cx, cy] = aP(h.x, h.y), a = t < f.d * 0.5 ? Math.min(1, t / 0.15) : Math.max(0, 1 - (t - f.d * 0.5) / (f.d * 0.5)), z = ((window as any).__modoAnim === 'b' ? 86 : 64) + 22 + t * 16;
      if (conFormaLuz()) { if (t < 0.7) pilarDeLuz(ctx, cx, cy, 13, 200, t, 'verde', 0.55 * Math.min(1, t / 0.1) * (1 - t / 0.7)); pegaLuz(ctx, frenteLuz('cruz', 1, 'verde', 0.45 + 0.55 * Math.abs(Math.cos(t * 1.7)), Math.floor(t * 14) % 5), cx, cy - z - 24, a); }
      else { aura(LB, cx, cy - z, 20, 26, '#8ad060', a * 0.8); LB.pinta(ctx, true); }
      if (!conFormaLuz()) for (let k = -20; k <= 20; k++) { L.r(cx - 3, cy - z + k, 7, 1, p.o, a * 0.6 * (1 - Math.abs(k) / 22)); L.r(cx - 2, cy - z + k, 5, 1, k < -8 ? p.l : p.c, a * 0.95 * (1 - Math.abs(k) / 22)); }
      if (!conFormaLuz()) for (let k = -13; k <= 13; k++) { L.r(cx + k, cy - z - 9, 1, 7, p.o, a * 0.6 * (1 - Math.abs(k) / 15)); L.r(cx + k, cy - z - 8, 1, 5, Math.abs(k) < 4 ? p.l : p.c, a * 0.95 * (1 - Math.abs(k) / 15)); }
      for (let i = 0; i < 10; i++) { const v = (t * 1.1 + i / 10) % 1, an = i * 2.1 + t * 4, r = 26 * (1 - v); L.r(cx + Math.cos(an) * r, cy - 30 + Math.sin(an) * r * 0.5, 2, 2, i % 2 ? p.l : p.e, a * (0.3 + v * 0.6)); }
      aro(L, cx, cy, 1.1, 1, p, a * 0.7); L.pinta(ctx); break; }
    case 'egida': { // el escudo grande de luz delante del héroe, que se achica hacia él
      const h = j.heroe, [cx, cy] = aP(h.x, h.y), cae = Math.min(1, t / 0.1), sale = Math.max(0, (t - 0.45) / 0.55), esc = 1.5 * cae * (1 - sale * 0.6), a = (1 - sale) * 0.85, d = 22 * (1 - sale);
      if (conFormaLuz()) pegaLuz(ctx, frenteLuz('escudo', Math.max(0.3, esc * 1.15), 'oro', 0.6 + 0.4 * Math.abs(Math.cos(f.a)), Math.floor(t * 16) % 5, t < 0.16 ? 0.62 : 0.42), cx + Math.cos(f.a) * d, cy - 36 + Math.sin(f.a) * d * 0.5 - 21 * esc, Math.min(1, a * 1.15));
      else pega(ctx, spriteFrente('escudo', esc, PAL.oro, '#b8401c'), cx + Math.cos(f.a) * d, cy - 30 + Math.sin(f.a) * d * 0.5 - 19 * esc, a);
      aro(L, cx, cy, 1.4 * cae, 2, PAL.oro, a * 0.8); L.pinta(ctx); break; }
    case 'doble': { const im = (f as any).im; if (im) pegaLuz(ctx, im, px, py, 0.62 * (1 - u) ** 1.2); break; }
    case 'estela': { // lo que deja la Embestida al terminar: franjas de luz a lo largo del camino que se apagan
      if (conFormaLuz()) break;
      const pts = f.pts!, a = 1 - u;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = aP(pts[i - 1][0], pts[i - 1][1]), [x1, y1] = aP(pts[i][0], pts[i][1]), k = i / pts.length, n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
        for (let q = 0; q < n; q += 2) { const x = x0 + ((x1 - x0) * q) / n, y = y0 + ((y1 - y0) * q) / n; for (const [zz, c] of [[14, p.c], [28, p.l], [42, p.c]] as [number, string][]) L.r(x, y - zz, 2, 1, c, a * k * 0.7); L.r(x, y, 2, 1, '#3a2c1c', a * k * 0.6); } }
      L.pinta(ctx); break; }
  }
}

/** Lo de la Embestida mientras corre, el corro de espadas votivas que se forma y la mira del Cielo abierto (cada cuadro). */
function itemsEnCurso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any;
  if (rastro.length > 1 && h.salto?.hab?.id === 'carga' && conFormaLuz()) {
    // (hecha de luz: los dobles que va dejando, el escudo que rompe el aire por delante y las rayas de lo rápido que va)
    const s = h.salto, ang = Math.atan2(s.y1 - s.y0, s.x1 - s.x0), ap = angPant(Math.cos(ang), Math.sin(ang)), [px, py] = aP(h.x + Math.cos(ang) * 0.5, h.y + Math.sin(ang) * 0.5);
    out.push({ ax: h.x, ay: h.y, prof: h.x + h.y - 0.05, draw: () => { rayasVel(ctx, px, py - 12, ap, 92, 6, 0.75, 3, 'oro'); rayasVel(ctx, px, py - 34, ap, 120, 9, 0.9, 7, 'oro'); rayasVel(ctx, px, py - 58, ap, 80, 6, 0.6, 5, 'oro'); } });
    out.push({ ax: h.x, ay: h.y, prof: h.x + h.y + 0.4, draw: () => pegaLuz(ctx, frenteLuz('escudo', 1.05, 'oro', 0.55 + 0.45 * Math.abs(Math.cos(ap)), Math.floor(j.t * 20) % 5, 0.5), px + Math.cos(ap) * 8, py - 58 + Math.sin(ap) * 6, 0.92) });
  } else if (rastro.length > 1 && h.salto?.hab?.id === 'carga') {
    out.push({ ax: h.x, ay: h.y, prof: h.x + h.y - 0.05, draw: () => { const L = LA, n = rastro.length;
      for (let i = 1; i < n; i++) { const [x0, y0] = aP(rastro[i - 1][0], rastro[i - 1][1]), [x1, y1] = aP(rastro[i][0], rastro[i][1]), k = i / n;
        for (let q = 0; q < 4; q++) { const x = x0 + ((x1 - x0) * q) / 4, y = y0 + ((y1 - y0) * q) / 4; for (const [zz, c, aa] of [[12, PAL.oro.c, 0.5], [24, PAL.oro.l, 0.7], [36, PAL.oro.c, 0.55], [48, PAL.bronce.c, 0.35]] as [number, string, number][]) L.r(x, y - zz, 2, 2, c, aa * k * k); }
        if (i % 3 === 0 && i < n - 2) { L.r(x1 - 6, y1 - 50, 12, 48, PAL.oro.c, 0.22 * k); L.r(x1 - 6, y1 - 50, 2, 48, PAL.oro.l, 0.4 * k); L.r(x1 - 7, y1 - 2, 14, 2, '#3a2c1c', 0.5 * k); } }
      L.pinta(ctx); } });
    const s = h.salto, ang = Math.atan2(s.y1 - s.y0, s.x1 - s.x0), [px, py] = aP(h.x + Math.cos(ang) * 0.45, h.y + Math.sin(ang) * 0.45);
    out.push({ ax: h.x, ay: h.y, prof: h.x + h.y + 0.4, draw: () => pega(ctx, spriteFrente('escudo', 0.95, PAL.oro, '#b8401c'), px, py - 50, 0.6) });
  }
  // las espadas votivas se forman en corro alrededor del héroe mientras conjura
  if (h.acc === 'lanzar' && h.habActual === 'espadas_votivas' && !h.golpeo && !h.muerto) {
    const k = Math.min(1, h.t / Math.max(0.1, h.golpeEn)), [cx, cy] = aP(h.x, h.y), n = 6;
    for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1.35, lado }, prof: h.x + h.y + lado * 0.3, draw: () => { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + j.t * 2.5 * k, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue;
      const x = cx + Math.cos(an) * 30, y = cy + sy * 15, s = conFormaLuz() ? giraLuz('espada', Math.PI / 2, 0.6, 'oro', (Math.floor(j.t * 16) + i) % 5, [0, -1]) : spriteGira('espada', Math.PI / 2, 0.55, PAL.oro); pega(ctx, s, x, y - 20 - 24 * k - 18, k * 0.9); } } });
  }
  // las columnas del Cielo abierto que todavía no cayeron: su mira en el piso, que se cierra
  for (const ar of j.areas as any[]) { if (ar.hab !== 'cielo_abierto' || !(ar.retraso > 0)) continue; const [px, py] = aP(ar.x, ar.y), k = Math.max(0, Math.min(1, 1 - ar.retraso / 1.2));
    out.push({ prof: -1e6 + ar.x + ar.y + 0.6, draw: () => { aro(LA, px, py, 0.9 * (1.6 - k * 0.6), 1, PAL.oro, 0.35 + 0.5 * k, false); LA.pinta(ctx); } }); }
}

// ---------------------------------------------------------------- los proyectiles: espadas, saeta y mazo
/** Si el proyectil es del templario y lo dibuja este módulo (sin la cinta de energia.ts ni la luz de la Forja). */
export function proyTemplario(p: any): boolean { const id = p?.hab?.id; return (id === 'espadas_votivas' || id === 'saeta_fe' || id === 'martillo_bendito') && templarioVivo(); }
/** Dibuja un proyectil del templario. true si se encargó (no va el cometa ni el sprite horneado). */
export function proyectilTemplario(ctx: CanvasRenderingContext2D, p: any, px: number, py: number, aP: AP): boolean {
  const id = p.hab?.id; if (!templarioVivo() || (id !== 'espadas_votivas' && id !== 'saeta_fe' && id !== 'martillo_bendito') || !jRef) return false;
  const j = jRef, h = j.heroe, sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, ang = Math.atan2(sy, sx), L = LA;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (id === 'espadas_votivas') {
    // las primeras décimas giran alrededor del héroe y después salen por su rumbo
    const T = 0.3, k = Math.min(1, p.t / T), e = k * k * (3 - 2 * k), [hx, hy] = aP(h.x, h.y), an0 = Math.atan2(p.vy, p.vx) - (1 - e) * 2.2;
    const ox = hx + (Math.cos(an0) - Math.sin(an0)) * 16 * 1.25, oy = hy + (Math.cos(an0) + Math.sin(an0)) * 8 * 1.25 - 30;
    const x = ox + (px - ox) * e, y = oy + (py - 30 - oy) * e, angV = k < 1 ? Math.atan2((Math.cos(an0 + 1.57) + Math.sin(an0 + 1.57)) * 8, (Math.cos(an0 + 1.57) - Math.sin(an0 + 1.57)) * 16) * (1 - e) + ang * e : ang;
    const nace = Math.min(1, p.t / 0.08);
    if (conFormaLuz()) { const L2: [number, number] = [-Math.cos(angV), -Math.sin(angV)]; if (k >= 1) rayasVel(ctx, x, y, angV, 40, 3.5, 0.55, (p.id ?? 0) + 3, 'oro'); pegaLuz(ctx, giraLuz('espada', angV, 0.8, 'oro', Math.floor(p.t * 20) % 5, L2, 0.5), x - Math.cos(angV) * 14, y - Math.sin(angV) * 14, nace); ctx.restore(); return true; }
    for (let g = 3; g >= 1; g--) { const [gx, gy] = [x - Math.cos(angV) * g * 7, y - Math.sin(angV) * g * 7]; pega(ctx, spriteGira('espada', angV, 0.8, PAL.oro), gx, gy, nace * 0.18 * (4 - g)); }
    pega(ctx, spriteGira('espada', angV, 0.8, PAL.oro), x - Math.cos(angV) * 12, y - Math.sin(angV) * 12, nace);
  } else if (id === 'saeta_fe') {
    if (conFormaLuz()) { rayasVel(ctx, px, py - 30, ang, 74, 3, 0.85, 4, 'oro'); pegaLuz(ctx, giraLuz('saeta', ang, 1.6, 'oro', Math.floor(p.t * 22) % 5, null, 0.55), px, py - 30, 1); ctx.restore(); return true; }
    for (let k = 1; k < 16; k++) { const x = px - Math.cos(ang) * (8 + k * 2), y = py - 30 - Math.sin(ang) * (8 + k * 2); L.r(x, y, 2, 1, k < 6 ? PAL.oro.l : PAL.oro.c, 0.85 - k * 0.05); }
    L.pinta(ctx); pega(ctx, spriteGira('saeta', ang, 1.45, PAL.oro), px, py - 30, 1);
  } else {
    const giro = p.t * 16, [x, y] = [px, py - 28];
    if (conFormaLuz()) { for (let g = 4; g >= 1; g--) pegaLuz(ctx, giraLuz('martillo', giro - g * 0.42, 1.2, 'oro'), x, y, 0.1 * (5 - g)); pegaLuz(ctx, giraLuz('martillo', giro, 1.2, 'oro', Math.floor(p.t * 20) % 5, [-Math.cos(ang), -Math.sin(ang)], 0.52), x, y, 1); ctx.restore(); return true; }
    for (let g = 1; g <= 3; g++) pega(ctx, spriteGira('martillo', giro - g * 0.5, 1.2, PAL.oro), x, y, 0.22 * (4 - g) / 3);
    pega(ctx, spriteGira('martillo', giro, 1.2, PAL.oro), x, y, 1);
  }
  ctx.restore(); return true;
}

/** Todo lo del templario en el orden del mundo. */
export function itemsTemplario(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!templarioVivo()) return [];
  const out: Item[] = [];
  for (const f of fxs) { if (f.t < 0 && f.k !== 'tajo' && f.k !== 'clavada' && f.k !== 'onda') continue;
    const plano = f.k === 'sello' || f.k === 'grietas' || f.k === 'onda' || f.k === 'arrastre' || f.k === 'estela', pr = f.x + f.y;
    const delante = f.k === 'mazo' || f.k === 'tajo' || f.k === 'cruz' || f.k === 'adentro' || f.k === 'choqueEscudo' || f.k === 'clavada' && f.s < 0.9 ? 0.3 : f.k === 'campana' && f.r !== 0 ? 0.5 : 0.05;
    const hp = j.heroe.x + j.heroe.y;
    out.push({ que: f.k, mo: 'templario', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + pr + 0.6 : f.k === 'juramento' || f.k === 'egida' ? hp + 0.35 : f.k === 'sellosCoro' || f.k === 'rezo' ? hp - 0.1 : f.k === 'motas' || f.k === 'selloVuelo' ? Math.max(pr, hp) + 0.2 : pr + delante, draw: () => dibFx(ctx, f, aP, j), k: f.k } as Item); }
  if (j.heroe.d.clase === 'templario') { itemsEnCurso(ctx, j, aP, out); itemsAura(ctx, j, aP, out); }
  // (`__medirTemplario`: lo que cuesta el dibujo por cuadro en `__templarioMs`, para t2965)
  const w = window as any; if (w.__medirTemplario) { w.__templarioMs ??= { ms: 0, cuadros: 0 }; w.__templarioMs.cuadros++; for (const it of out) { const d = it.draw, k = (it as any).k ?? 'otro'; it.draw = () => { const t0 = performance.now(); d(); const dt = performance.now() - t0; w.__templarioMs.ms += dt; (w.__templarioMs.por ??= {})[k] = ((w.__templarioMs.por[k] ?? 0) + dt); }; } }
  return out;
}

/** Las luces del templario (las del castigo, la columna y las saetas horneadas ya no alumbran). */
export function lucesTemplario(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!templarioVivo()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [], noche = 1;
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'mazo' || f.k === 'adentro') out.push({ x: px, y: py, h: f.z, r: 80 * f.s, c: f.p.rgb, k: 0.5 * (1 - u) * noche });
    else if (f.k === 'espadaCae') out.push({ x: px, y: py, h: 40, r: 170, c: PAL.oro.rgb, k: 0.55 * (1 - u) });
    else if (f.k === 'campana') out.push({ x: px, y: py, h: 40, r: f.r !== 0 ? 220 : 120, c: PAL.bronce.rgb, k: (f.r !== 0 ? 0.6 : 0.4) * (1 - u) });
    else if (f.k === 'columna') out.push({ x: px, y: py, h: 30, r: 110, c: PAL.oro.rgb, k: 0.85 * (1 - u) });
    else if (f.k === 'sol') out.push({ x: px, y: py, h: 26, r: 120, c: PAL.alba.rgb, k: 0.75 * (1 - u) });
    else if (f.k === 'sello' && f.t < 0.6) out.push({ x: px, y: py, h: 6, r: 50 * (f.r ?? 1), c: f.p.rgb, k: 0.4 * (1 - f.t / 0.6) }); }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id; if (id === 'espadas_votivas' || id === 'saeta_fe' || id === 'martillo_bendito') { if (id === 'espadas_votivas' && p.t < 0.3) continue; const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: 30, r: id === 'espadas_votivas' ? 36 : 56, c: PAL.oro.rgb, k: id === 'espadas_votivas' ? 0.22 : 0.4 }); } }
  return out.slice(0, 24);
}
// (los temblores van por la accesibilidad: la sacudida ya la multiplica acc.temblor donde se aplica)
void accesible; void anilloPiso;
