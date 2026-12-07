// Las auras del templario a su radio de verdad (4 dic 2026). A la escala del juego cada aura era un sello del tamaño del héroe bajo
// sus pies y unas piezas de pie alrededor, mientras su efecto llega a 5, 6 o 7 casillas (`radio` en datos/clases.ts). Ahora:
// - El sello en el piso al radio de verdad, del color del aura: el aro de afuera con lo propio de cada una (las puntas de espada
//   del brío, las cruces de la vigilia, las púas del zarzal, los remaches de la firmeza, las lenguas de la brasa santa, los
//   tramos en remolino de la presteza, la cadena de la sentencia), un aro de adentro a trazos, los rayos del centro y un corro de
//   runas que gira. Cada 3 s un latido corre del centro al borde y el borde se enciende al llegar. Tenue, en el piso (lo pisan
//   los cuerpos y lo tapan los muros) y solo sobre el piso explorado: se recorta con una máscara de las casillas pisables.
// - Partículas del material del aura por todo el campo (filos rojos que suben, cruces azules, púas que brotan, escudos que
//   flotan y destellan, brasas y lenguas de fuego, cheurones de viento que dan la vuelta, runas que caen), la mitad en táctil.
// - La marca del aura sobre cada aliado adentro (a lo sumo 6, 3 en táctil); los enemigos de la sentencia ya llevan su grillete.
// - El canto del héroe del color del aura (`rimAura`, lo usa rimHeroe de presencias.ts cuando no hay otra mejora).
// `__aurasChicas` vuelve a lo de antes. No cambia nada del juego ni de la partida. El druida (roble) sigue con lo de siempre.
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { HABILIDADES } from '../datos/clases';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number } }
interface PalA { o: string; c: string; l: string; rgb: RGB }

// (los filos no pasan de 224 en ningún canal: nada de esto cuenta como blanco)
const PA: Record<string, PalA> = {
  aura_fuerza: { o: '#2a0606', c: '#d83a26', l: '#ffa070', rgb: [255, 80, 50] },
  aura_oracion: { o: '#0a1636', c: '#5a8cf0', l: '#b8d0ff', rgb: [110, 160, 255] },
  aura_espinas: { o: '#141a04', c: '#86a826', l: '#cce46c', rgb: [150, 200, 60] },
  aura_firmeza: { o: '#141a2a', c: '#9aa8c4', l: '#d4dcec', rgb: [180, 195, 230] },
  aura_llama: { o: '#4a1004', c: '#ff9a2c', l: '#ffde70', rgb: [255, 150, 50] },
  aura_presteza: { o: '#0e2430', c: '#6ac4e0', l: '#c0ecfa', rgb: [140, 220, 240] },
  aura_conviccion: { o: '#1a0828', c: '#a860f0', l: '#dcbcff', rgb: [180, 110, 255] },
};
// las runas de 7 x 7 de cada aura (también la marca sobre los aliados)
const GL: Record<string, string[]> = {
  aura_fuerza: ['...#...', '...#...', '..###..', '..###..', '.#####.', '...#...', '..###..'],
  aura_oracion: ['...#...', '...#...', '#######', '...#...', '...#...', '...#...', '...#...'],
  aura_espinas: ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '...#...', '...#...'],
  aura_firmeza: ['#######', '#.....#', '#..#..#', '#.###.#', '.#.#.#.', '..#.#..', '...#...'],
  aura_llama: ['...#...', '..##...', '..###..', '.####..', '.#####.', '##.####', '.#####.'],
  aura_presteza: ['#..#...', '.#..#..', '..#..#.', '...#..#', '..#..#.', '.#..#..', '#..#...'],
  aura_conviccion: ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'],
};
const HABS = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const luzDia = () => 0.5 + 0.5 * nochePfx();

/** El aura grande activa del héroe (el id), o null. */
export function auraGrande(j: Juego): string | null {
  const w = window as any; if (w.__aurasChicas || w.__sinPoderesVivos) return null;
  const h = j.heroe as any, id = h.d?.aura as string | null;
  if (!id || h.muerto || h.d.clase !== 'templario' || !PA[id] || !h.buffs?.[id]) return null;
  return id;
}
const radioDe = (id: string) => HABS.get(id)?.radio ?? 6;
const vivaDe = (j: Juego) => { const b = (j.heroe as any).buffs; return b?.aura_avivada || b?.coro_sellos ? 1.3 : 1; };

/** El canto del héroe con el aura puesta: [color, fuerza]. */
export function rimAura(j: Juego): [RGB, number] | null {
  const id = auraGrande(j); if (!id) return null;
  return [PA[id].rgb, (0.3 + 0.08 * Math.sin(j.t * 2.6)) * vivaDe(j)];
}

// ---------------------------------------------------------------- dibujo a puntos enteros
function lienzo(w: number, h: number) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
const puntos = new Map<string, number[]>();
function pt(c: string, x: number, y: number, w = 1, h = 1) { let v = puntos.get(c); if (!v) puntos.set(c, (v = [])); v.push(Math.round(x), Math.round(y), w, h); }
function vaciar(x: CanvasRenderingContext2D, a = 1) {
  x.globalAlpha = a; for (const [c, v] of puntos) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < v.length; i += 4) x.rect(v[i], v[i + 1], v[i + 2], v[i + 3]); x.fill(); }
  puntos.clear(); x.globalAlpha = 1;
}
/** Un punto con su sombra oscura debajo (se lee sobre arena y sobre nieve). */
function pto(p: PalA, x: number, y: number, c: string, w = 1, h = 1) { pt(p.o, x, y + 1, w, h); pt(c, x, y, w, h); }
const RX = 22.6, RY = 11.3; // (una casilla de radio en la pantalla)

// ---------------------------------------------------------------- el sello quieto (uno por aura y radio)
const sellos = new Map<string, { c: HTMLCanvasElement; cx: number; cy: number }>();
function selloQuieto(id: string, r: number) {
  const k = `${id}|${r}|${E.tactil ? 1 : 0}`; let s = sellos.get(k); if (s) return s;
  const W = Math.ceil(2 * r * RX) + 24, H = Math.ceil(2 * r * RY) + 24, c = lienzo(W, H), x = c.getContext('2d')!, cx = Math.round(W / 2), cy = Math.round(H / 2), p = PA[id];
  const E2 = (rr: number, an: number): [number, number] => [cx + Math.cos(an) * rr * RX, cy + Math.sin(an) * rr * RY];
  const anillo = (rr: number, col: string, paso = 1, hueco = 0, fase = 0) => { const n = Math.round(rr * RX * 6.6); for (let i = 0; i < n; i += paso) { if (hueco && ((i + fase) % hueco) < hueco / 2) continue; const [a, b] = E2(rr, (i / n) * 6.2832); pto(p, a, b, col); } };
  // El campo consagrado, punto por punto, según la distancia al borde en puntos de pantalla (d, de la elipse): un velo que se
  // espesa hacia el borde (trama Bayer 4 x 4, del 4 % en el medio al 55 % junto al borde), el resplandor de adentro del borde que
  // se apaga en 6 puntos, el borde de 3 puntos (el canto de afuera más claro) y su sombra oscura por fuera. Se lee como un área,
  // no como un aro de puntería.
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], rx = r * RX, ry = r * RY;
  const velo: number[] = [], brillo: number[] = [], borde: number[] = [], canto: number[] = [], sombra: number[] = [];
  for (let yy = -Math.ceil(ry) - 2; yy <= ry + 2; yy++) for (let xx = -Math.ceil(rx) - 2; xx <= rx + 2; xx++) {
    const q = Math.sqrt((xx / rx) ** 2 + (yy / ry) ** 2); if (q < 1e-3) continue;
    const g = Math.sqrt((xx / (rx * rx)) ** 2 + (yy / (ry * ry)) ** 2) / q, d = (1 - q) / g; // (puntos de pantalla hacia adentro)
    const px = cx + xx, py = cy + yy, um = BY[((yy & 3) << 2) | (xx & 3)] / 16;
    if (d < -1.2) continue;
    if (d < 0) { sombra.push(px, py); continue; }
    if (d < 1) { canto.push(px, py); continue; }
    if (d < 3) { borde.push(px, py); continue; }
    if (d < 9) { if (um < 0.8 - (d - 3) * 0.11) brillo.push(px, py); continue; }
    if (um < 0.04 + 0.5 * Math.pow(Math.max(0, q - 0.25) / 0.75, 2.2)) velo.push(px, py); }
  const pinta = (v: number[], c: string, a: number) => { for (let i2 = 0; i2 < v.length; i2 += 2) pt(c, v[i2], v[i2 + 1]); vaciar(x, a); };
  pinta(velo, p.c, 0.34); pinta(brillo, p.c, 0.62); pinta(sombra, p.o, 0.85); pinta(borde, p.c, 1); pinta(canto, p.l, 0.95);
  anillo(r - 0.42, p.c, 2);
  // el de adentro a trazos y el chico del centro
  anillo(r * 0.6, p.c, 1, 10); anillo(r * 0.22, p.c, 2);
  // los rayos: del aro chico al de adentro
  for (let b = 0; b < 8; b++) { const an = (b / 8) * 6.2832 + 0.39; for (let q = 0; q < 16; q++) { const [a, bb] = E2(r * (0.24 + (q / 16) * 0.34), an); if (q % 2 === 0) pto(p, a, bb, p.c); } }
  // lo propio de cada aura en el aro de afuera
  const N = Math.round(r * 4);
  switch (id) {
    case 'aura_fuerza': for (let i = 0; i < N; i++) { const an = (i / N) * 6.2832; for (let q = 0; q < 6; q++) { const [a, b] = E2(r + 0.04 + q * 0.04, an); const w = q < 2 ? 3 : q < 4 ? 2 : 1; pto(p, a - (w >> 1), b - q * 0.6, q > 3 ? p.l : p.c, w, 1); } } break;
    case 'aura_oracion': for (let i = 0; i < 8; i++) { const [a, b] = E2(r, (i / 8) * 6.2832); pto(p, a, b - 4, p.l, 1, 9); pto(p, a - 3, b - 1, p.l, 7, 1); } break;
    case 'aura_espinas': for (let i = 0; i < N * 2; i++) { const an = (i / (N * 2)) * 6.2832, afuera = i % 2 === 0; for (let q = 1; q < 5; q++) { const [a, b] = E2(r + (afuera ? q : -q) * 0.05, an + q * 0.012); pto(p, a, b, q === 4 ? p.l : p.c); } } break;
    case 'aura_firmeza': anillo(r - 0.12, p.c); anillo(r + 0.06, p.c, 2); for (let i = 0; i < 12; i++) { const [a, b] = E2(r - 0.03, (i / 12) * 6.2832); pto(p, a - 1, b - 1, p.l, 3, 3); } break;
    case 'aura_llama': for (let i = 0; i < N + 4; i++) { const an = (i / (N + 4)) * 6.2832, al = 4 + ((i * 5) % 4); for (let q = 0; q < al; q++) { const [a, b] = E2(r, an); const w = Math.max(1, 3 - Math.floor((q * 3) / al)); pto(p, a - (w >> 1) + (q > al / 2 ? (i % 2 ? 1 : -1) : 0), b - q, q < 2 ? p.c : p.l, w, 1); } } break;
    case 'aura_presteza': for (let i = 0; i < 6; i++) { const a0 = (i / 6) * 6.2832; for (let q = 0; q < 3; q++) { const [a, b] = E2(r + 0.18, a0 + 0.62 + q * 0.025); pto(p, a, b - 2 + q, p.l); pto(p, a, b + 2 - q, p.l); } for (let q = 0; q < 30; q++) { const [a, b] = E2(r + 0.18, a0 + q * 0.022); pto(p, a, b, q > 22 ? p.l : p.c); } } break;
    case 'aura_conviccion': for (let i = 0; i < N * 2; i++) { const [a, b] = E2(r + 0.12, (i / (N * 2)) * 6.2832); if (i % 2) { pto(p, a - 2, b - 1, p.c, 4, 1); pto(p, a - 2, b + 1, p.c, 4, 1); pto(p, a - 2, b, p.c); pto(p, a + 1, b, p.c); } else pto(p, a - 1, b - 1, p.l, 2, 3); } break;
  }
  vaciar(x);
  s = { c, cx, cy }; sellos.set(k, s); return s;
}

// ---------------------------------------------------------------- la máscara del piso explorado (se rehace al cambiar de casilla)
// La máscara del piso explorado, por casilla: se rehace solo cuando el héroe cambia de casilla o se explora algo nuevo cerca.
// Va a media resolución y erosionada medio paso (lo que el héroe se corre dentro de su casilla): el sello se arma centrado en la
// casilla y se pega corrido con el héroe, así que el recorte puede correrse hasta media casilla y nunca se pasa al muro.
interface Masc { c: HTMLCanvasElement; ax: number; ay: number; ox: number; oy: number; firma: string; zona: string; K: number; lleno: boolean; n: number }
let masc: Masc | null = null, mascN = 0;
function firmaExplorado(j: Juego, ax: number, ay: number, K: number) {
  const z = j.zona as any; if (!z.explorado) return '';
  let f = 0; for (let by = Math.floor((ay - K - 1) / 5); by <= Math.floor((ay + K + 1) / 5); by++) for (let bx = Math.floor((ax - K - 1) / 5); bx <= Math.floor((ax + K + 1) / 5); bx++) { f = f * 2 + (bx >= 0 && by >= 0 && bx < z.tw && by < z.th && z.explorado[by * z.tw + bx] ? 1 : 0); f %= 1e9; }
  return '' + f;
}
function mascara(j: Juego, K: number): Masc {
  const h = j.heroe, ax = Math.floor(h.x), ay = Math.floor(h.y), z = j.zona as any, firma = firmaExplorado(j, ax, ay, K);
  if (masc && masc.ax === ax && masc.ay === ay && masc.zona === z.id && masc.K === K && masc.firma === firma) return masc;
  const W = 2 * K * 16 + 40, H = 2 * K * 8 + 24, ox = Math.round(W / 2), oy = Math.round(H / 2); // (a media resolución)
  const c = masc && masc.c.width === W && masc.c.height === H ? masc.c : lienzo(W, H), x = c.getContext('2d')!;
  const libre = (cx: number, cy: number) => !(cx < 0 || cy < 0 || cx >= z.W || cy >= z.H || z.bloq[cy * z.W + cx]) && (!z.explorado || !!z.explorado[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)]);
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); x.fillStyle = '#fff'; x.beginPath(); let lleno = true;
  const malos: [number, number][] = [];
  for (let cy = ay - K - 1; cy <= ay + K + 1; cy++) for (let cx = ax - K - 1; cx <= ax + K + 1; cx++) {
    const dx = cx - ax, dy = cy - ay, sx = ox + (dx - dy) * 8, sy = oy + (dx + dy) * 4;
    if (dx * dx + dy * dy > (K + 0.8) * (K + 0.8)) continue; // (solo el círculo que toca el sello: las esquinas del cuadrado no se ven)
    if (!libre(cx, cy)) { malos.push([sx, sy]); if (Math.hypot(cx + 0.5 - ax, cy + 0.5 - ay) < K + 0.3) lleno = false; continue; }
    x.moveTo(sx, sy - 0.5); x.lineTo(sx + 8.5, sy + 4); x.lineTo(sx, sy + 8.5); x.lineTo(sx - 8.5, sy + 4); x.closePath(); }
  x.fill();
  // la erosión: lo que no es piso se come medio paso alrededor (el rombo al doble)
  if (malos.length) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); for (const [sx, sy] of malos) { x.moveTo(sx, sy - 4); x.lineTo(sx + 16, sy + 4); x.lineTo(sx, sy + 12); x.lineTo(sx - 16, sy + 4); x.closePath(); } x.fill(); x.globalCompositeOperation = 'source-over'; }
  masc = { c, ax, ay, ox, oy, firma, zona: z.id, K, lleno, n: ++mascN }; return masc;
}
function enPiso(j: Juego, x: number, y: number) {
  const z = j.zona as any, cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H || z.bloq[cy * z.W + cx]) return false;
  return !z.explorado || !!z.explorado[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)];
}

// ---------------------------------------------------------------- partículas por todo el campo
interface Pt { k: string; x: number; y: number; z: number; t: number; d: number; a?: number; r?: number; s: number }
const pts: Pt[] = [];
let tAnt = -1, zonaAnt = '', idAnt = '', latido = 0;
const KIND: Record<string, { k: string; d: number; n: number }> = {
  aura_fuerza: { k: 'filo', d: 1.1, n: 26 }, aura_oracion: { k: 'cruz', d: 1.7, n: 22 }, aura_espinas: { k: 'pua', d: 1.0, n: 24 },
  aura_firmeza: { k: 'escudo', d: 1.7, n: 18 }, aura_llama: { k: 'brasa', d: 1.0, n: 38 }, aura_presteza: { k: 'cheuron', d: 0.9, n: 22 },
  aura_conviccion: { k: 'runa', d: 1.4, n: 22 },
};
((window as any).__limpiadores ??= []).push(() => { pts.length = 0; masc = null; });

/** Una vez por cuadro (lo llama seguirPresencias). */
export function seguirAuraGrande(j: Juego) {
  const dt = tAnt < 0 ? 0 : Math.max(0, Math.min(0.05, j.t - tAnt)); tAnt = j.t;
  const id = auraGrande(j);
  if (!id || j.zona.id !== zonaAnt || id !== idAnt) { pts.length = 0; zonaAnt = j.zona.id; idAnt = id ?? ''; latido = 0; if (!id) return; }
  const t0 = performance.now(), h = j.heroe, r = radioDe(id), kd = KIND[id], n = kd.n * KT() * Math.min(1.4, r / 6), viva = vivaDe(j);
  latido += dt * viva;
  // (nacen al ritmo que mantiene n vivas)
  let nacer = (n / kd.d) * dt * viva + (R() < ((n / kd.d) * dt * viva) % 1 ? 1 : 0); nacer = Math.floor(nacer);
  for (let i = 0; i < nacer && pts.length < n * 1.5; i++) {
    const an = R() * 6.2832, rr = Math.sqrt(R()) * r * 0.95 + (kd.k === 'cheuron' ? 0.6 : 0), x = h.x + Math.cos(an) * rr, y = h.y + Math.sin(an) * rr;
    if (rr < 0.7 && kd.k !== 'cheuron') continue; // (lo del medio lo tapa el héroe)
    if (!enPiso(j, x, y)) continue;
    pts.push({ k: kd.k === 'brasa' && R() < 0.3 ? 'lengua' : kd.k, x, y, z: kd.k === 'runa' ? rnd(26, 40) : kd.k === 'escudo' ? rnd(6, 12) : 0, t: 0, d: kd.d * rnd(0.8, 1.2), a: an, r: rr, s: R() });
  }
  for (let i = pts.length - 1; i >= 0; i--) { const q = pts[i]; q.t += dt;
    if (q.k === 'cheuron') { q.a! += dt * 1.7; q.x = h.x + Math.cos(q.a!) * q.r!; q.y = h.y + Math.sin(q.a!) * q.r!; }
    if (q.t > q.d || (q.k === 'cheuron' && !enPiso(j, q.x, q.y))) { pts[i] = pts[pts.length - 1]; pts.pop(); } }
  medir(performance.now() - t0, 0, 'seguir');
}
function medir(ms: number, cuadro: number, k = 'otro') { const w = window as any; if (!w.__medirAura) return; w.__auraMs ??= { ms: 0, cuadros: 0 }; w.__auraMs.ms += ms; w.__auraMs.cuadros += cuadro; if (ms) { const por = (w.__auraMs.por ??= {}); por[k] = (por[k] ?? 0) + ms; } }

// (en lotes por color: un fillRect por punto costaba el triple en el lienzo por software)
function dpt(c: string, x: number, y: number, w = 1, h = 1) { pt(c, x, y, w, h); }
function dpto(p: PalA, x: number, y: number, c: string, w = 1, h = 1) { dpt(p.o, x, y + 1, w, h); dpt(c, x, y, w, h); }
function dibPt(ctx: CanvasRenderingContext2D, q: Pt, p: PalA, aP: AP, kd: number) {
  const [x0, y0] = aP(q.x, q.y), x = Math.round(x0), u = q.t / q.d, ent = Math.min(1, u / 0.15) * Math.min(1, (1 - u) / 0.25);
  let y = Math.round(y0);
  // (las de pie a media fuerza: dicen el campo sin tapar la pelea; directo al lienzo, sin lotes: son pocas y chicas)
  const alfa = 0.78 * ent * (0.75 + 0.25 * kd);
  switch (q.k) {
    case 'filo': { y -= Math.round(4 + u * 26); dpto(p, x, y, p.l); dpto(p, x, y + 1, p.c, 1, 4); dpto(p, x - 1, y + 4, p.c, 3, 1); dpt(p.o, x, y + 5, 1, 2); break; }
    case 'cruz': { y -= Math.round(6 + u * 30); dpto(p, x, y - 3, p.c, 1, 7); dpto(p, x - 2, y - 1, p.c, 5, 1); dpt(p.l, x, y - 1); break; }
    case 'pua': { const al = Math.round(9 * Math.sin(Math.PI * Math.min(1, u * 1.4))); for (let k = 0; k < al; k++) { const w = k < al - 3 ? 2 : 1; dpt(p.o, x + 1, y - k, w, 1); dpt(k > al - 3 ? p.l : p.c, x, y - k, w, 1); } if (al > 5) { dpt(p.c, x + 2, y - al + 4, 2, 1); dpt(p.c, x - 2, y - al + 6, 2, 1); }dpt(p.o, x - 1, y + 1, 4, 1); break; }
    case 'escudo': { y -= Math.round(q.z + Math.sin(q.t * 3 + q.s * 6) * 2);
      dpt(p.o, x - 3, y - 4, 7, 1); dpt(p.o, x - 3, y - 3, 1, 4); dpt(p.o, x + 3, y - 3, 1, 4); dpt(p.o, x - 2, y + 1, 1, 2); dpt(p.o, x + 2, y + 1, 1, 2); dpt(p.o, x - 1, y + 3, 3, 1); dpt(p.o, x, y + 4);
      dpt(p.c, x - 2, y - 3, 5, 4); dpt(p.c, x - 1, y + 1, 3, 2); dpt(p.c, x, y + 3); dpt(p.l, x - 2, y - 3, 1, 3);
      if (Math.abs(u - 0.5) < 0.12) { dpt(p.l, x - 1, y - 2); dpt(p.l, x, y - 1); dpt(p.l, x + 1, y); } break; }
    case 'brasa': { y -= Math.round(3 + u * 34); const sx = Math.round(Math.sin(q.t * 7 + q.s * 9) * 2), cc = u < 0.4 ? p.l : u < 0.75 ? p.c : '#c03a0c'; dpt(p.o, x + sx - 1, y + 1, 4, 3); dpt('#c03a0c', x + sx, y + 2, 2, 2); dpt(cc, x + sx, y, 2, u < 0.6 ? 2 : 1); break; }
    case 'lengua': { const al = Math.round(7 * Math.sin(Math.PI * u) * (0.75 + 0.25 * Math.sin(q.t * 18 + q.s * 7))); for (let k = 0; k < al; k++) { const w = Math.max(1, Math.round(3 * (1 - k / al))), sw = Math.round(Math.sin(q.t * 11 + k * 0.8) * (k / Math.max(1, al)) * 1.5); dpt(k < 2 ? '#a02a08' : k < al * 0.6 ? p.c : p.l, x - 1 + sw, y - k, w, 1); } break; }
    case 'cheuron': { y -= 6; const tx = -Math.sin(q.a!), ty = Math.cos(q.a!), sx = tx * RX - 0, sy = ty * RY, l = Math.hypot(sx, sy) || 1, ux = sx / l, uy = sy / l, nx = -uy, ny = ux;
      for (let k = 0; k < 4; k++) { dpt(p.l, x + ux * (-k) + nx * k, y + uy * (-k) + ny * k); dpt(p.l, x + ux * (-k) - nx * k, y + uy * (-k) - ny * k); }
      for (let k = 2; k < 9; k++) dpt(p.c, x - ux * (k + 2), y - uy * (k + 2)); dpt(p.o, x, y + 2, 1, 1); break; }
    case 'runa': { const z = Math.max(0, q.z * (1 - u * 1.25)); y -= Math.round(z); if (z > 0) { dpto(p, x - 1, y - 2, p.c, 3, 1); dpto(p, x, y - 1, p.c, 1, 3); dpto(p, x - 1, y + 2, p.c, 3, 1); dpt(p.l, x, y); } else { dpt(p.c, x - 2, y, 5, 1); dpt(p.l, x, y - 1); } break; }
  }
  vaciar(ctx, alfa);
}

// ---------------------------------------------------------------- el dibujo en el orden del mundo
let lienzoC: HTMLCanvasElement | null = null, lienzoN: HTMLCanvasElement | null = null, mitad = 0, mitadMt = -1;
/** El sello, las partículas y las marcas de los aliados (lo llama itemsPresencias en vez del sello chico). */
export function itemsAuraGrande(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const n0 = out.length;
  const id = auraGrande(j); if (!id) return;
  const h = j.heroe, p = PA[id], r = radioDe(id), viva = vivaDe(j), t = j.t;
  medir(0, 1);
  out.push({ prof: -1e6 + h.x + h.y + 0.605, draw: () => { const t0 = performance.now(); dibSello(ctx, j, id, r, aP, t, viva); medir(performance.now() - t0, 0, 'sello'); } });
  const kd = luzDia(), mide = !!(window as any).__medirAura;
  for (const q of pts) out.push({ ax: q.x, ay: q.y, prof: q.x + q.y + 0.06, draw: mide ? () => { const t0 = performance.now(); dibPt(ctx, q, p, aP, kd); medir(performance.now() - t0, 0, 'pts'); } : () => dibPt(ctx, q, p, aP, kd) });
  // la marca sobre los aliados adentro (la sentencia es contra los enemigos: su grillete lo pone templario.ts)
  if (id !== 'aura_conviccion') {
    const al = (j.monstruos as any[]).filter((m) => m.dueno && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) <= r).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, E.tactil ? 3 : 6);
    const g = GL[id];
    for (const m of al) out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.3, draw: () => { const t0 = performance.now(), [mx, my] = aP(m.x, m.y), z = Math.round(46 * (m.escala ?? 1) * (W_A().__modoAnim === 'b' ? 1.3 : 1) + 10 + Math.sin(t * 2.4 + m.id) * 1.5); // (los cuerpos del B son más altos)
      const x0 = Math.round(mx) - 3, y0 = Math.round(my) - z;
      for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) if (g[yy][xx] === '#') { pt(p.o, x0 + xx + 1, y0 + yy + 1); pt(p.o, x0 + xx - 1, y0 + yy); }
      for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) if (g[yy][xx] === '#') pt(yy < 2 ? p.l : p.c, x0 + xx, y0 + yy);
      ctx.save(); vaciar(ctx, 0.9); ctx.restore(); medir(performance.now() - t0, 0, 'marcas'); } });
  }
  // (`__auraBanco = n`: en este cuadro repite n veces el seguir y el dibujo de todo lo del aura y deja los ms por vez en
  // `__auraBancoMs`. Mide la CPU sin los saltos del reloj de un cuadro a otro en la nube cargada; lo usa t2966)
  const w = window as any; if (w.__auraBanco > 0) { const n = w.__auraBanco, its = out.slice(n0); w.__auraBanco = 0; const t0 = performance.now();
    for (let i = 0; i < n; i++) { if (w.__auraBancoMover && rec) rec.mt = -1; for (const it of its) it.draw(); } // (`__auraBancoMover`: el recorte se rehace cada vez)
    const tdib = (performance.now() - t0) / n;
    let msk = 0; if (w.__auraBancoMover) { const tm = performance.now(); for (let i = 0; i < n; i++) { masc = null; mascara(j, Math.ceil(r) + 1); } msk = (performance.now() - tm) / n; }
    const t1 = performance.now(); for (let i = 0; i < n; i++) { tAnt = j.t - 1 / 60; seguirAuraGrande(j); }
    w.__auraBancoMs = { mascara: msk, dibujo: tdib, seguir: (performance.now() - t1) / n, items: its.length, pts: pts.length }; }
}

// el sello quieto ya recortado al piso: se rehace solo si cambió la máscara o el héroe se corrió más de unos puntos (entre medio se
// pega corrido con él: el recorte se pasa a lo sumo 6 puntos, y eso cae bajo el muro, que se pinta después, o bajo la niebla)
let rec: { id: string; r: number; hx: number; hy: number; mt: number; cuadro: number } | null = null;
let cuadroN = 0, mascHecha = -1;
const W_A = () => window as any;
const runas = new Map<string, HTMLCanvasElement>();
function runa(id: string, claro: boolean) {
  const k = id + (claro ? 'l' : 'c'); let c = runas.get(k); if (c) return c;
  c = lienzo(9, 10); const x = c.getContext('2d')!, p = PA[id], g = GL[id];
  for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) if (g[yy][xx] === '#') { pt(p.o, xx + 1, yy + 2); pt(p.o, xx + 2, yy + 1); pt(p.o, xx, yy + 1); }
  vaciar(x, 0.9);
  for (let yy = 0; yy < 7; yy++) for (let xx = 0; xx < 7; xx++) if (g[yy][xx] === '#') pt(claro || yy < 2 ? p.l : p.c, xx + 1, yy + 1);
  vaciar(x); runas.set(k, c); return c;
}
// de la pantalla (relativa al héroe) a casillas del mundo
const aMundoRel = (dx: number, dy: number): [number, number] => [(dx / 16 + dy / 8) / 2, (dy / 8 - dx / 16) / 2];

function dibSello(ctx: CanvasRenderingContext2D, j: Juego, id: string, r: number, aP: AP, t: number, viva: number) {
  const h = j.heroe, p = PA[id], s = selloQuieto(id, r), W = s.c.width, H = s.c.height, cx = s.cx, cy = s.cy;
  cuadroN++; const n0 = mascN;
  const [hx0, hy0] = aP(h.x, h.y), hx = Math.round(hx0), hy = Math.round(hy0), M = mascara(j, Math.ceil(r) + 1); if (mascN !== n0) mascHecha = cuadroN;
  if (!lienzoC || lienzoC.width !== W || lienzoC.height !== H) { lienzoC = lienzo(W, H); lienzoN = lienzo(W, H); rec = null; mitad = 0; }
  // (todo piso explorado alrededor: el sello va tal cual, sin recorte ni lienzo de trabajo)
  let img: HTMLCanvasElement = M.lleno ? s.c : lienzoC;
  if (!M.lleno && (!rec || rec.id !== id || rec.r !== r || rec.mt !== M.n)) {
    // El recorte nuevo se arma en el lienzo de reserva en dos cuadros (la mitad de arriba y la de abajo) y recién entonces se
    // cambia: ningún cuadro paga la máscara y el recorte entero juntos. Mientras, se ve el de antes (corrido a lo sumo una casilla).
    if (rec && rec.id === id && rec.r === r && mascHecha === cuadroN && !W_A().__auraBancoMover) { /* la máscara salió en este cuadro: el recorte, en el que sigue */ }
    else {
      if (mitad === 1 && mitadMt !== M.n) mitad = 0; // (la máscara cambió a mitad: se vuelve a empezar)
      const sinViejo = !rec || rec.id !== id || rec.r !== r, x = lienzoN!.getContext('2d')!, y0 = mitad === 0 ? 0 : Math.floor(H / 2), y1 = mitad === 0 && !sinViejo ? Math.floor(H / 2) : H;
      x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip();
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.imageSmoothingEnabled = false; x.clearRect(0, y0, W, y1 - y0); x.drawImage(s.c, 0, 0);
      // la esquina de la casilla del ancla cae a (0, -8) del centro de la casilla, que es el centro del sello armado
      x.globalCompositeOperation = 'destination-in'; x.drawImage(M.c, cx - M.ox * 2, cy - 8 - M.oy * 2, M.c.width * 2, M.c.height * 2);
      x.restore();
      if (y1 === H) { const tmp = lienzoC; lienzoC = lienzoN!; lienzoN = tmp; img = lienzoC; mitad = 0; rec = { id, r, hx: 0, hy: 0, mt: M.n, cuadro: cuadroN }; }
      else { mitad = 1; mitadMt = M.n; if (rec) rec.cuadro = cuadroN; }
    }
  }
  // el latido: un aro que corre del centro al borde cada 3 s; el borde se enciende cuando llega
  const per = 3, u = ((t * viva) % per) / 1.15, flash = u >= 1 && u < 1.35 ? 1 - (u - 1) / 0.35 : u > 0.85 && u < 1 ? (u - 0.85) / 0.15 : 0;
  const lat = 0.85 + 0.15 * Math.sin(t * 2.1);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = Math.min(1, (0.62 + 0.3 * flash) * lat * viva * (id === 'aura_llama' ? 1.25 : 1)); ctx.drawImage(img, hx - cx, hy - cy); // (la brasa santa más fuerte: su naranja se perdía en la arena oscura)
  // el corro de runas que gira (a 0,8 del radio), solo donde hay piso; las del frente más claras
  const nR = Math.max(8, Math.round(r * 1.6)), gir = t * (id === 'aura_presteza' ? 0.5 : 0.18) * (id === 'aura_conviccion' ? -1 : 1);
  ctx.globalAlpha = Math.min(1, 0.75 * lat * viva);
  for (let i = 0; i < nR; i++) { const an = gir + (i / nR) * 6.2832, dx = Math.cos(an) * r * 0.8 * RX, dy = Math.sin(an) * r * 0.8 * RY, [wx, wy] = aMundoRel(dx, dy);
    if (!enPiso(j, h.x + wx, h.y + wy)) continue; ctx.drawImage(runa(id, Math.sin(an) > 0.6), Math.round(hx + dx) - 4, Math.round(hy + dy) - 4); }
  // el aro del latido, de a puntos sobre el piso
  if (u < 1) { const e = 1 - (1 - u) ** 2, rr = r * (0.22 + 0.78 * e), n = Math.round(rr * RX * (E.tactil ? 1.6 : 2.6));
    for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, dx = Math.cos(an) * rr * RX, dy = Math.sin(an) * rr * RY, [wx, wy] = aMundoRel(dx, dy); if (!enPiso(j, h.x + wx, h.y + wy)) continue;
      pt(p.o, hx + dx, hy + dy + 1, 3, 1); pt(u < 0.7 ? p.l : p.c, hx + dx, hy + dy, 3, 1); }
    vaciar(ctx, Math.min(1, (1 - u * 0.6) * 0.85 * viva)); }
  ctx.restore();
}
