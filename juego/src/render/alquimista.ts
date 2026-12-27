// Los poderes del alquimista rehechos (6 dic 2026, en el modo B). Como los del templario, la arcanista, el nigromante, la cazadora y el
// monje: cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo claro), la materia
// que queda en el piso un rato (vidrio, lo que se derrama, el residuo) y su luz en luces.ts. Tres materias:
// - La ballesta: virotes de verdad (asta gruesa, punta de bodoque, aletas de cuero) que nacen en la ballesta y se clavan; cada uno con lo
//   suyo: el perforante de acero que atraviesa y raya, el lastrado con su bola de plomo que empuja y deja surcos, el de escarcha con su
//   ampolla azul que revienta en vidrio y hielo, el de pólvora con su saquito y la mecha que chisporrotea, el de cobre con su bobina y los
//   rayos, el envenenado que gotea y el del dragón con su corazón de brasa.
// - Los frascos: el frasco de vidrio que gira en el aire con su líquido, su sombra en el piso y lo que gotea; al romperse, el vidrio que
//   salta y queda brillando en el piso, lo que traía derramado (el charco que se enfría, la escarcha y el hielo que brota, la tormenta que
//   se suelta en rayos violetas, el humo negro que se queda, la peste con sus moscas) y la torreta de relojería que echa vapor al tirar.
// - Las mezclas: la nube tóxica que rueda baja, la lluvia ácida que cae de su nube y quema el piso, el miasma que se arrastra y se pega a los
//   pies, y los tragos (el destilado con sus frascos que se llenan, el elixir de la bestia, el tónico de hierro con sus limaduras, la panacea
//   negra con su icor).
// El fuego (el virote de pólvora, el del dragón, la bomba ígnea, la de racimo y el gran crisol) se queda entero, con su fuego de Doom y su
// brillo sumado de siempre: lo de este módulo va encima, nunca en su lugar. `__alquimistaVieja` vuelve a todo lo de antes. Solo es dibujo,
// luz y sonido: daño, alcance, tiempos y la partida no cambian.
import { bolaDeFuego, colorDePaletas, fluidoDe, llamasListas, nubarron, ondaEn, polvoEn, sitioFx, tocaFx } from './llamas';
import { burbujaL } from './burbujas';
import { coronaEn } from './corona';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { cajasDe, CAJA_TIRO, type Caja, poderesEncima } from './bajo_lo_alto';
import { Lote, aro, grietasDe, pintaGrietas, pega, type Pal, type Grieta } from './templario';
import { manoAhora } from './peso_poder';
import { cometa } from './fuego_especial';
import { HABILIDADES } from '../datos/clases';
import { vivo3b } from './poderes3b';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('alquimista'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)
type Spr = { c: HTMLCanvasElement; ox: number; oy: number };

export const alquimistaViva = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__alquimistaVieja; };
const HABS_A = new Set(['virote_perforante', 'rafaga_virotes', 'virote_lastre', 'virote_escarcha', 'virote_explosivo', 'virote_tormenta', 'tormenta_virotes', 'virote_dragon',
  'bomba_ignea', 'frasco_helado', 'destilar', 'torreta', 'frasco_rayo', 'bomba_humo', 'bomba_cluster', 'gran_crisol',
  'nube_toxica', 'virote_veneno', 'elixir', 'frasco_peste', 'miasma', 'tonico_hierro', 'lluvia_acida', 'panacea_negra']);
export const esAlquimista = (hab: string | undefined) => !!hab && HABS_A.has(hab);
// (los de fuego: su materia, su fuego de Doom y su brillo de siempre se quedan enteros; lo de este módulo va encima)
const FUEGO_A = new Set(['virote_explosivo', 'virote_dragon', 'bomba_ignea', 'bomba_cluster', 'gran_crisol']);
// (los virotes con cometa de la casa: el cometa de Doom se queda; el virote de pixel va encima en su propio paso del orden)
const COMETA_A = new Set(['virote_explosivo', 'virote_dragon', 'virote_escarcha', 'virote_veneno']);
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
const mio = () => jRef?.heroe?.d?.clase === 'alquimista';
export const heroeAlquimista = () => alquimistaViva() && mio();
(globalThis as any).__heroeAlquimista = heroeAlquimista;
// (la carga en la mano, render/peso_poder.ts: el color hondo de cada poder y el núcleo que tapa; los de fuego, como siempre)
const TINTE: Record<string, RGB> = { rayo: [110, 80, 230], frio: [80, 150, 220], veneno: [90, 170, 40], fisico: [190, 150, 90] };
(globalThis as any).__tinteAlquimista = (j: any, hab: string | undefined, col: RGB | null) => { if (!alquimistaViva() || j?.heroe?.d?.clase !== 'alquimista' || !hab || FUEGO_A.has(hab) || !esAlquimista(hab)) return false;
  if (col) { const el = hab === 'tonico_hierro' ? 'fisico' : HAB.get(hab)?.elem ?? 'fisico', c = hab === 'bomba_humo' ? [90, 90, 96] as RGB : hab === 'destilar' ? [200, 140, 50] as RGB : TINTE[el] ?? TINTE.fisico; col[0] = c[0]; col[1] = c[1]; col[2] = c[2]; } return true; };

// (el canto del cuerpo mientras dura un trago, render/presencias.ts: hondo, del color del trago; el gris claro del acero lo lavaba)
const RIM: Record<string, RGB> = { tonico_hierro: [96, 104, 118], elixir: [200, 90, 40], panacea_negra: [40, 110, 30], destilar: [200, 130, 40] };
(globalThis as any).__rimAlquimista = (j: any) => { if (!alquimistaViva() || j?.heroe?.d?.clase !== 'alquimista') return undefined; let mejor: string | null = null, tq = -1; for (const [k, b] of Object.entries(j.heroe.buffs ?? {}) as [string, any][]) if (RIM[k] && b.t < 9000 && b.t > tq) { tq = b.t; mejor = k; }
  return mejor ? [RIM[mejor], 0.42 * Math.min(1, tq / 0.7)] : undefined; };
// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
// (ningún filo pasa de 222 en su canal más bajo salvo lo del fuego: se lee claro sin contar como blanco)
const PAL: Record<string, Pal> = {
  plomo: { o: '#1a1006', c: '#b8884a', l: '#ecc888', e: '#5a4020', rgb: [230, 180, 110] },
  chispa: { o: '#2a1204', c: '#e08a30', l: '#f8d488', e: '#8a4010', rgb: [255, 170, 80] },
  madera: { o: '#1a0e06', c: '#8a6038', l: '#d8b480', e: '#4a3018', rgb: [200, 160, 110] },
  acero: { o: '#14161c', c: '#8a92a2', l: '#d0d4dc', e: '#4a505c', rgb: [200, 205, 220] },
  vidrio: { o: '#0c1a20', c: '#6aa4b4', l: '#c4e2ea', e: '#2e5a68', rgb: [170, 220, 230] },
  fuego: { o: '#3a0a04', c: '#e0500e', l: '#ffcc66', e: '#ff8a1c', rgb: [255, 120, 30] },
  lava: { o: '#1a0804', c: '#a8200a', l: '#ff9a30', e: '#5a1006', rgb: [255, 90, 20] },
  frio: { o: '#0c1a2c', c: '#5a9ccc', l: '#c2e2f4', e: '#2a5682', rgb: [140, 200, 255] },
  rayo: { o: '#0e0a30', c: '#6a52e0', l: '#b8aaff', e: '#2c2290', rgb: [150, 120, 255] },
  cobre: { o: '#0a1236', c: '#3a6ad8', l: '#a8c0ff', e: '#1a2a86', rgb: [100, 140, 255] },
  veneno: { o: '#0a1a06', c: '#4aa020', l: '#b4e870', e: '#22560e', rgb: [120, 220, 70] },
  gasVeneno: { o: '#0a1606', c: '#5a8834', l: '#a4c868', e: '#30501c', rgb: [120, 200, 70] },
  tormentaAcida: { o: '#080c04', c: '#38402a', l: '#a8bc4c', e: '#1e2418', rgb: [160, 190, 80] },
  nubeAcida: { o: '#0a1006', c: '#3a4230', l: '#6e7a54', e: '#20261a', rgb: [120, 140, 80] },
  peste: { o: '#16140a', c: '#8a8a2a', l: '#cec66a', e: '#4a4616', rgb: [200, 190, 90] },
  acido: { o: '#0c1804', c: '#7ac020', l: '#cef070', e: '#3a6a0c', rgb: [170, 240, 80] },
  humo: { o: '#08080a', c: '#36363c', l: '#76767e', e: '#1c1c20', rgb: [110, 110, 118] },
  humoNegro: { o: '#040604', c: '#18201a', l: '#3e5a36', e: '#0a0e0a', rgb: [60, 90, 50] },
  miasma: { o: '#120a18', c: '#4c5a34', l: '#7c8c58', e: '#30243e', rgb: [140, 160, 100] },
  hierro: { o: '#121418', c: '#646a72', l: '#b4bcc6', e: '#383c44', rgb: [180, 186, 196] },
  ambar: { o: '#2a1004', c: '#c86818', l: '#f0b860', e: '#6a300a', rgb: [240, 150, 60] },
  bestia: { o: '#2a0806', c: '#b83a1a', l: '#f0905a', e: '#5a160a', rgb: [230, 100, 60] },
  icor: { o: '#020302', c: '#1a3a12', l: '#68b83c', e: '#0a1a06', rgb: [80, 170, 60] },
  laton: { o: '#2a1a06', c: '#b08a3a', l: '#e8cc80', e: '#6a4a1a', rgb: [230, 190, 110] },
  tierra: { o: '#1a120a', c: '#6a5a44', l: '#a8946e', e: '#3a2e20', rgb: [180, 150, 110] },
};
const C_VIDRIO = ['#c4e2ea', '#8ac0d0', '#5a94a6', '#a8d4e0'], C_MADERA = ['#8a6038', '#b48a58', '#5a3a1c'], C_HIERRO = ['#8a92a2', '#5a606c', '#b4bcc6'];
const C_FRIO = ['#c2e2f4', '#8ac0e4', '#5a9ccc', '#c4dcee'], C_VENENO = ['#8ad040', '#4aa020', '#b4e870'], C_TIERRA = ['#8a7a62', '#a09078', '#5a4e40'];
const LA = new Lote(), LB = new Lote();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const rx = (r: number) => r * 22.6, ry = (r: number) => r * 11.3;
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const enPant = (ux: number, uy: number): [number, number] => { const x = ux - uy, y = (ux + uy) / 2, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const angPant = (vx: number, vy: number) => Math.atan2((vx + vy) / 2, vx - vy);

// ---------------------------------------------------------------- los virotes: formas de pixel que giran (32 rumbos)
// materiales: 2 asta, 3 canto del asta, 4 punta, 5 filo de la punta, 6 aleta, 7 canto de la aleta, 9 atado, 10 la carga, 11 su luz, 12 lo que brilla
interface TipoV { L: number; hl: number; hw: number; fl: number; fw: number; sh: number; o: string; col: Record<number, string>; carga?: 'ampolla' | 'polvora' | 'lastre' | 'brasa' | 'bobina' | 'gota'; cl?: number; cw?: number }
const ASTA = { 2: '#6a4424', 3: '#a87a48', 9: '#2a1a0e' };
const TV: Record<string, TipoV> = {
  basico: { L: 24, hl: 6, hw: 2.6, fl: 6, fw: 2.4, sh: 1, o: '#120a06', col: { ...ASTA, 4: '#70747e', 5: '#c8c8c0', 6: '#7a5030', 7: '#b08050' } },
  perforante: { L: 28, hl: 9, hw: 2, fl: 6, fw: 2.2, sh: 0.9, o: '#0e1016', col: { 2: '#4a4c54', 3: '#8a8e98', 9: '#1a1c22', 4: '#9aa2b2', 5: '#dadce0', 6: '#c8c0b0', 7: '#e0d8c8' } },
  lastre: { L: 26, hl: 6, hw: 3.2, fl: 6, fw: 2.6, sh: 1.3, o: '#0e0a08', carga: 'lastre', cl: 6, cw: 3.4, col: { ...ASTA, 4: '#4a4c52', 5: '#9a9ca2', 6: '#5a3a20', 7: '#8a6038', 10: '#3a3c44', 11: '#8a8e9a' } },
  escarcha: { L: 26, hl: 6, hw: 2.6, fl: 6, fw: 2.4, sh: 1, o: '#0a1424', carga: 'ampolla', cl: 6, cw: 2.6, col: { ...ASTA, 4: '#7a8aa0', 5: '#d0e0ec', 6: '#9ab4c8', 7: '#c8dcec', 10: '#3a7ac8', 11: '#a8d8f8', 12: '#d0ecff' } },
  polvora: { L: 26, hl: 6, hw: 2.6, fl: 6, fw: 2.4, sh: 1, o: '#120604', carga: 'polvora', cl: 6, cw: 2.4, col: { ...ASTA, 4: '#5a5050', 5: '#b0a8a0', 6: '#7a3018', 7: '#b05030', 10: '#2a2018', 11: '#5a4430', 12: '#c83020' } },
  cobre: { L: 28, hl: 7, hw: 2.4, fl: 6, fw: 2.4, sh: 1, o: '#100a06', carga: 'bobina', cl: 10, cw: 1.8, col: { 2: '#8a4a1c', 3: '#d08848', 9: '#2a160a', 4: '#b06a2a', 5: '#ffc890', 6: '#3a4a8a', 7: '#7a9ae0', 10: '#a85a20', 11: '#f0b070' } },
  veneno: { L: 26, hl: 7, hw: 2.8, fl: 6, fw: 2.4, sh: 1, o: '#08120a', carga: 'gota', cl: 4, cw: 1.8, col: { ...ASTA, 4: '#4a6a3a', 5: '#b4e870', 6: '#3a6a2a', 7: '#7ab050', 10: '#4aa020', 11: '#b4e870' } },
  dragon: { L: 40, hl: 10, hw: 4, fl: 9, fw: 3.6, sh: 1.8, o: '#140604', carga: 'brasa', cl: 12, cw: 2.4, col: { 2: '#2a1a14', 3: '#5a3a2a', 9: '#160a06', 4: '#3a3236', 5: '#a89aa0', 6: '#6a1a10', 7: '#b03a1a', 10: '#5a1006', 11: '#ff8a1c', 12: '#ffd060' } },
  rafaga: { L: 24, hl: 6, hw: 2.6, fl: 6, fw: 2.4, sh: 1, o: '#120a06', col: { ...ASTA, 4: '#7a7e88', 5: '#d0d0c8', 6: '#a87a30', 7: '#d8b060' } },
};
const tipoVirote = (id: string | undefined): string => id === 'virote_perforante' ? 'perforante' : id === 'virote_lastre' ? 'lastre' : id === 'virote_escarcha' ? 'escarcha' : id === 'virote_explosivo' ? 'polvora'
  : id === 'virote_tormenta' ? 'cobre' : id === 'virote_veneno' ? 'veneno' : id === 'virote_dragon' ? 'dragon' : id === 'rafaga_virotes' || id === 'tormenta_virotes' ? 'rafaga' : 'basico';
const ESC_V: Record<string, number> = { basico: 1.35, perforante: 1.4, lastre: 1.4, escarcha: 1.45, polvora: 1.45, cobre: 1.4, veneno: 1.45, dragon: 1.5, rafaga: 1.3 };
function matVirote(T: TipoV, u: number, v: number): number {
  const a = Math.abs(v), L2 = T.L / 2, hb = L2 - T.hl;
  if (u > hb && u <= L2) { const k = (u - hb) / T.hl; // la punta de bodoque: el cubo que abraza el asta y la pirámide que se afina
    const hw = k < 0.18 ? T.sh + 0.9 : T.hw * Math.pow(1 - (k - 0.18) / 0.82, 0.85) + 0.3; if (a > hw + 0.1) return 0; if (k > 0.25 && a < 0.5) return 5; return v < 0 ? 5 : 4; }
  if (T.carga && T.cl && T.cw) { const c0 = hb - T.cl - 0.5, c1 = hb - 0.5, cw = T.cw;
    if (u >= c0 && u <= c1) { const m = (c0 + c1) / 2, hl = (c1 - c0) / 2;
      if (T.carga === 'ampolla' || T.carga === 'lastre') { const d = ((u - m) / hl) ** 2 + (v / cw) ** 2; if (d <= 1) { if (T.carga === 'ampolla' && (u < c0 + 0.8 || u > c1 - 0.8) && a <= T.sh + 0.4) return 9; return v < -cw * 0.35 && u < m ? 11 : d < 0.25 && T.carga === 'ampolla' ? 12 : 10; } }
      else if (T.carga === 'polvora') { if (a <= cw) { if (Math.abs(u - m) < 0.8) return 12; if (u < c0 + 0.7 || u > c1 - 0.7) return 9; return v < -cw * 0.4 ? 11 : 10; } }
      else if (T.carga === 'brasa') { if (a <= cw) { if (a < cw * 0.45 && u > c0 + 1.5 && u < c1 - 1.5) return 12; return a < cw * 0.75 ? 11 : 10; } }
      else if (T.carga === 'bobina') { if (a <= cw && Math.floor((u - c0) * 0.9) % 2 === 0) return v < 0 ? 11 : 10; }
      else if (T.carga === 'gota') { if (a <= cw && u > m) return v < 0 ? 11 : 10; } } }
  if (u >= -L2 - 0.5 && u <= hb) { // el asta, el culatín y las aletas de cuero
    if (u < -L2 + 1 && a <= T.sh + 0.3) return 9;
    if (u > -L2 + 0.6 && u < -L2 + 0.6 + T.fl) { const k = (u - (-L2 + 0.6)) / T.fl, fw = T.fw * (0.55 + 0.45 * (1 - Math.abs(k - 0.4))); if (a > T.sh && a <= T.sh + fw) return a > T.sh + fw - 0.8 || k > 0.85 ? 7 : 6; }
    if (a <= T.sh) return v < 0 ? 3 : 2; }
  return 0;
}
const sprites = new Map<string, Spr>();
function sprMat(k: string, R0: number, f: (px: number, py: number) => number, col: Record<number, string>, o: string, luzArriba: number[] = [2, 6]) {
  let s = sprites.get(k); if (s) return s; if (sprites.size > 900) sprites.clear();
  const W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d')!, mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) mat[py * W + px] = f(px - R0 + 0.5, py - R0 + 0.5);
  x.fillStyle = o; x.globalAlpha = 0.92; // el contorno oscuro de un punto: se lee sobre arena, nieve y piso oscuro
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { if (mat[py * W + px]) continue; let b = false; for (const [qx, qy] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) if (qx >= 0 && qy >= 0 && qx < W && qy < W && mat[qy * W + qx]) b = true; if (b) x.fillRect(px, py, 1, 1); }
  x.globalAlpha = 1;
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { let m = mat[py * W + px]; if (!m) continue; if (luzArriba.includes(m) && py > 0 && !mat[(py - 1) * W + px]) m = m + 1; x.fillStyle = col[m] ?? '#ff00ff'; x.fillRect(px, py, 1, 1); }
  s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
/** El virote `tipo` girado (32 rumbos) a `esc`; `clavado` deja solo la mitad de atrás (lo que asoma de lo que se clavó). */
function viroteImg(tipo: string, ang: number, esc: number, clavado = false) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, T = TV[tipo] ?? TV.basico, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an);
  return sprMat(`v|${tipo}|${st}|${ek}|${clavado}`, Math.ceil((T.L / 2 + 3) * ek) + 3, (dx, dy) => { const u = (dx * ca + dy * sa) / ek, v = (-dx * sa + dy * ca) / ek; if (clavado && u > -T.L * 0.08) return 0; return matVirote(T, u, v); }, T.col, T.o);
}

// ---------------------------------------------------------------- los frascos: el frasco de vidrio que gira (16 pasos), con su líquido
// 1 vidrio (el canto), 2 líquido, 3 luz del líquido, 4 corcho, 5 brillo del vidrio, 6 latón, 7 luz del latón, 8 la mecha encendida
interface TipoF { R: number; liq: string; luz: string; banda?: boolean; jaula?: boolean; mecha?: boolean; cuello?: number }
const TF: Record<string, TipoF> = {
  fuego: { R: 5.5, liq: '#c8481a', luz: '#ff9a3a', mecha: true }, helado: { R: 5.5, liq: '#3a80c8', luz: '#9ad0f4' }, rayo: { R: 5.5, liq: '#3a2a9a', luz: '#9a88ff' },
  humo: { R: 5.5, liq: '#26262c', luz: '#5c5c66' }, peste: { R: 5.5, liq: '#6a6a1c', luz: '#bcb44a' }, racimo: { R: 7, liq: '#c8401a', luz: '#ff9030', jaula: true, mecha: true },
  mini: { R: 3.6, liq: '#c8481a', luz: '#ff9a3a', cuello: 0.7 }, crisol: { R: 10, liq: '#d8601a', luz: '#ffb040', banda: true, cuello: 0.6 },
  ambar: { R: 3.4, liq: '#c87018', luz: '#f0b450', cuello: 0.8 }, negro: { R: 4, liq: '#0e1a0a', luz: '#3a7a2a' },
};
const tipoFrasco = (id: string | undefined, mini = false): string => mini ? 'mini' : id === 'frasco_helado' ? 'helado' : id === 'frasco_rayo' ? 'rayo' : id === 'bomba_humo' ? 'humo' : id === 'frasco_peste' ? 'peste'
  : id === 'bomba_cluster' ? 'racimo' : id === 'gran_crisol' ? 'crisol' : 'fuego';
function frascoImg(tipo: string, giro: number, esc: number, nivel = 0.62) {
  const T = TF[tipo] ?? TF.fuego, st = ((Math.round(giro / (Math.PI / 8)) % 16) + 16) % 16, ek = Math.round(esc * 4) / 4, nq = Math.round(nivel * 4) / 4, an = (st * Math.PI) / 8, ca = Math.cos(an), sa = Math.sin(an);
  const Rr = T.R, nl = Rr * (T.cuello ?? 0.55), nw = Math.max(1.2, Rr * 0.3);
  const col: Record<number, string> = { 1: '#4a7a88', 2: T.liq, 3: T.luz, 4: '#7a5030', 5: '#c8e4ec', 6: '#9a7a32', 7: '#e0c070', 8: '#ffd060' };
  return sprMat(`f|${tipo}|${st}|${ek}|${nq}`, Math.ceil((Rr + nl + 4) * ek) + 2, (dx, dy) => {
    // (en el sistema del frasco: v hacia el cuello; el brillo se queda arriba a la izquierda de la pantalla aunque el frasco gire)
    const x = dx / ek, y = dy / ek, u = x * ca + y * sa, v = -x * sa + y * ca, d = Math.hypot(u, v);
    if (T.mecha && v < -(Rr + nl + 1.5) && v > -(Rr + nl + 3.5) && Math.abs(u) < 0.8) return 8;
    if (v < -Rr * 0.6 && v > -(Rr + nl + 1.6) && Math.abs(u) <= nw) { if (v < -(Rr + nl - 0.2)) return 4; return Math.abs(u) > nw - 0.8 ? 1 : (x < -0.3 && y < 0 ? 5 : 0) || 1; }
    if (d > Rr) return 0;
    if (T.banda && (Math.abs(v - Rr * 0.15) < 1 || Math.abs(v + Rr * 0.4) < 1)) return u < 0 ? 7 : 6;
    if (T.jaula && (Math.abs(u) < 0.6 || Math.abs(v) < 0.6) && d > Rr * 0.3) return 6;
    if (d > Rr - 0.9) return 1;
    if ((x + Rr * 0.35) ** 2 + (y + Rr * 0.4) ** 2 < (Rr * 0.18 + 0.4) ** 2) return 5;
    if (v > Rr * (0.9 - 2 * nq) ) return v < Rr * (0.9 - 2 * nq) + 1.2 ? 3 : (Math.hypot(u - Rr * 0.3, v - Rr * 0.45) < Rr * 0.18 ? 3 : 2);
    return 0;
  }, col, '#0a1214', []);
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'golpe' | 'onda' | 'quemado' | 'grietas' | 'estrella' | 'rayo' | 'escarcha' | 'cristales' | 'polvo' | 'charco' | 'nube' | 'lluvia' | 'estatica' | 'clavado' | 'surco'
  | 'frascos' | 'garras' | 'tuercas' | 'icor' | 'columna' | 'raya' | 'pulso' | 'brote';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; ang?: number; x2?: number; y2?: number; z2?: number; g?: Grieta[]; m?: any; id?: string; sigue?: boolean; area?: any; alfa?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 70 : 140);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { fuego: 'fuego', lava: 'fuego', chispa: 'vela', frio: 'frio', rayo: 'rayo', cobre: 'gas', veneno: 'veneno', gasVeneno: 'veneno', tormentaAcida: 'veneno', nubeAcida: 'veneno', peste: 'veneno', acido: 'veneno', humo: 'ceniza', humoNegro: 'ceniza', miasma: 'veneno', ambar: 'vela', bestia: 'sangre', icor: 'veneno', tierra: 'tierra', acero: 'piedra', hierro: 'piedra', laton: 'piedra', plomo: 'piedra', madera: 'tierra' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (fluidoDe(o as any, fluido((o as any).p ?? PAL.vidrio))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.vidrio, ...o } as Fx; fxs.push(f); return f; }
// las piezas sueltas: vidrio que salta y queda brillando, astillas, gotas que manchan, limaduras que acuden, moscas
interface Pz { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; g: number; piso?: number; quieto?: boolean; suma?: boolean; hx?: boolean; brilla?: boolean; mancha?: Pal; w?: number }
const pzs: Pz[] = [];
const topePz = () => (E.tactil ? 110 : 220);
function piezas(x: number, y: number, z: number, n: number, cs: string[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120, d0 = 0.5, d1 = 1.1, s = 2, piso = 0, g = 420, extra: Partial<Pz> = {}) {
  const base = Math.atan2(uy, ux); n = Math.round(n * KT());
  for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1);
    pzs.push({ x, y, z, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.4, sube), t: 0, d: rnd(d0, d1), c: cs[Math.floor(R() * cs.length)], s, g, piso, ...extra }); }
}
/** El vidrio del frasco que revienta: esquirlas que saltan, giran y quedan brillando en el piso un rato. */
function vidrio(x: number, y: number, z: number, n: number, cs = C_VIDRIO, v = 4) { piezas(x, y, z, n, cs, 1.2, v, 0, 0, 6.3, 150, 0.6, 1.0, 2, 0.85, 420, { brilla: true }); }
/** Lo que traía el frasco: gotas que saltan y, al caer, dejan su mancha. */
function salpica(x: number, y: number, z: number, n: number, p: Pal, v = 3.5) { piezas(x, y, z, n, [p.c, p.l, p.e], 1, v, 0, 0, 6.3, 160, 0.5, 1.2, 2, 0, 420, { mancha: p }); }
function motas(x: number, y: number, z: number, n: number, cs: string[], r = 0.4, sube = 30, d = 1, vuelve = false) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, rr = R() * r; pzs.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: z + rnd(0, 20), vx: 0, vy: 0, vz: rnd(sube * 0.5, sube), t: -rnd(0, 0.2), d: d * rnd(0.7, 1.2), c: cs[Math.floor(R() * cs.length)], s: 2, g: 0, hx: vuelve }); }
}
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
const diferidos: { t: number; id: string; x: number; y: number; vol: number; tono?: number }[] = [];
function sonLuego(dt: number, id: string, x: number, y: number, vol: number, tono?: number) { if (!jRef || diferidos.length > 30) return; diferidos.push({ t: jRef.t + dt, id, x, y, vol, tono }); }
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); if (golpeHecho.size > 300) golpeHecho.clear(); return true; }
const idDe = (x: number, y: number) => Math.round(x * 3) + ':' + Math.round(y * 3);
const cercano = (x: number, y: number, r = 1.2) => { let best: any = null, bd = r; for (const m of (jRef?.monstruos ?? []) as any[]) { if (m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = m; } } return best; };
const altoDe = (m: any) => (m ? Math.min(60, 18 + (m.radio ?? 0.4) * 40) : 30);

// ---------------------------------------------------------------- recetas
/** El virote que se clava en el blanco: el destello de su color, las astillas, el polvo y el virote que asoma y tiembla. */
function clavar(x: number, y: number, ux: number, uy: number, tipo: string, fuerte = false, pasa = false) {
  const m = cercano(x, y), z = pecho(altoDe(m)), [sx, sy] = enPant(ux, uy), ang = Math.atan2(sy, sx);
  const p = tipo === 'perforante' ? PAL.acero : tipo === 'cobre' ? PAL.cobre : tipo === 'veneno' ? PAL.veneno : tipo === 'escarcha' ? PAL.frio : tipo === 'lastre' ? PAL.plomo : PAL.chispa;
  const seco3b = (tipo === 'perforante' && vivo3b('virote_perforante')) || (tipo === 'lastre' && vivo3b('virote_lastre')); // (13 dic, tercera vuelta: sin la estrella blanca de rayos ni el peine)
  if (!seco3b) fx({ k: 'estrella', x, y, z, d: 0.14, s: fuerte ? 1.25 : 0.95, p, id: 'flash' });
  // el golpe del virote: rayos de su color que se abren (más largos por donde siguió el virote) y la onda en el piso
  if (!seco3b) fx({ k: 'golpe', x, y, z, d: 0.22, s: (fuerte ? 1.35 : 1.05) * (tipo === 'lastre' || tipo === 'dragon' ? 1.3 : tipo === 'basico' ? 0.9 : 1), p, ang }); fx({ k: 'onda', x, y, d: 0.32, r: fuerte ? 1.2 : 0.85, p, s: 1.1 });
  piezas(x, y, z, fuerte ? 7 : 5, C_MADERA, 1.2, 3.2, -ux, -uy, 1.6, 90, 0.25, 0.6, 2, 0.4, 420);
  piezas(x, y, z, 3, ['#d0c8b0', '#a8a090'], 2, 4.5, ux, uy, 1.2, 50, 0.12, 0.25, 1, 0, 120, { suma: false });
  if (m && !pasa) fx({ k: 'clavado', x, y, z, d: 0.7, m, ang, id: tipo, s: (ESC_V[tipo] ?? 1.35) * (tipo === 'dragon' ? 0.75 : 1), p });
  if (pasa) piezas(x, y, z, 6, [p.l, p.c, '#8a6038'], 2.5, 5.5, ux, uy, 0.6, 50, 0.15, 0.35, 2, 0, 140); // (el que atraviesa: lo que arranca sale por delante)
}
const conFluido = () => !(window as any).__poderesDisco && llamasListas();
/** Lo del frío: la escarcha en estrella del piso, el hielo que brota en corro, la niebla y el agua que queda. */
function frio(x: number, y: number, r: number, k = 1) {
  if (conFluido()) { bolaDeFuego(x, y, 20 + 9 * r, 'frio', { z: 8 }); ondaEn(x, y, Math.max(1.6, r * 1.15), 'frio', 0.6); coronaEn(x, y, r * 0.7, 'escarcha', { alto: 15 + 5 * r }); }
  fx({ k: 'escarcha', x, y, d: 3.6 * k + 0.6, r: r * 0.8, p: PAL.frio }); fx({ k: 'cristales', x, y, d: 2.8, r: Math.round(7 + r * 4), s: Math.max(0.9, r * 0.55), p: PAL.frio });
  fx({ k: 'cristales', x, y, d: 2.4, r: 5, s: 0.55, p: PAL.frio, t: -0.06 }); fx({ k: 'cristales', x, y, d: 2.4, r: Math.round(14 + r * 5), s: r * k, p: PAL.frio, id: 'aro' }); fx({ k: 'escarcha', x, y, d: 3.4 * k + 0.6, r: r * k, p: PAL.frio, id: 'aro' }); // (el aro de prismas y la escarcha en banda a su radio de verdad: se ve hasta dónde llega) fx({ k: 'onda', x, y, d: 0.45, r: r * 1.05, p: PAL.frio, s: 1.5 }); fx({ k: 'onda', x, y, d: 0.5, r: r * 0.6, p: PAL.vidrio, s: 1, t: -0.06 });
  fx({ k: 'nube', x, y, d: 1.6, r: r * 0.7, p: PAL.frio, id: 'niebla', alfa: 0.38 }); fx({ k: 'charco', x, y, d: 4.2, r: r * 0.42, p: PAL.frio, t: -1.2, id: 'agua' });
  piezas(x, y, 20, 9, C_FRIO, 1.5, 4.2, 0, 0, 6.3, 140, 0.5, 1, 2, 0.4);
}
/** La tormenta que se suelta: rayos violetas a cada uno del radio, la estrella en el piso con sus marcas y la estática que queda. */
function tormenta(x: number, y: number, r: number) {
  if (conFluido()) { bolaDeFuego(x, y, 46, 'rayo', { z: 10 }); polvoEn(x, y, r * 1.1, null, 0.8); coronaEn(x, y, r * 0.55, 'mercurio', { alto: 20 }); }
  let n = 0; for (const m of (jRef?.monstruos ?? []) as any[]) { if (m.dueno || m.muerto || Math.hypot(m.x - x, m.y - y) > r + 0.6 || n >= 6 || !tocaFx(x, y, m)) continue; n++; fx({ k: 'rayo', x, y, z: 12, x2: m.x, y2: m.y, z2: pecho(altoDe(m)) * 0.8, d: 0.32, p: PAL.rayo, s: 1.2, t: -n * 0.03 }); }
  for (let k = 0; k < 7; k++) { const an = (k / 7) * 6.2832 + rnd(-0.3, 0.3), l = r * rnd(0.6, 1), sq = sitioFx(x, y, x + Math.cos(an) * l, y + Math.sin(an) * l); if (sq) fx({ k: 'rayo', x, y, z: 6, x2: sq[0], y2: sq[1], z2: 0, d: 0.28, p: PAL.rayo, s: 1, t: -0.04 - k * 0.015 }); }
  fx({ k: 'quemado', x, y, d: 3.2, r: 0.7, p: PAL.rayo }); fx({ k: 'grietas', x, y, d: 2.4, g: grietasDe(8, r * 0.7, Math.floor(R() * 1e6)), p: PAL.rayo });
  fx({ k: 'onda', x, y, d: 0.4, r: r * 1.05, p: PAL.rayo, s: 1.6 }); fx({ k: 'estatica', x, y, d: 1.1, r: r * 0.85, p: PAL.rayo });
}
/** Lo de las bombas de fuego (encima del fuego de siempre, que no se toca): el vidrio, la quemadura, las grietas al rojo, el aceite que
 *  salpica y se queda negro con sus brasas, el humo que sale en anillo y la onda. */
function fuegoEncima(x: number, y: number, r: number, k = 1, conVidrio = true) {
  if (conFluido()) { bolaDeFuego(x, y, 24 + 13 * k + 4 * r, 'fuego', { z: 10 }); polvoEn(x, y, r * 1.35, null, 0.75, -0.05); if (conVidrio) coronaEn(x, y, r * 0.8, 'lava', { alto: 16 + 6 * k }); }
  if (conVidrio) vidrio(x, y, 24, Math.round(7 + 4 * k), ['#e8b070', '#c87a3a', '#f0d0a0', '#8a5a2a']);
  fx({ k: 'quemado', x, y, d: 4 + k, r: Math.min(2.4, r * 0.55), p: PAL.lava }); fx({ k: 'grietas', x, y, d: 3.2, g: grietasDe(Math.round(7 + 2 * k), r * 0.8, Math.floor(R() * 1e6)), p: PAL.lava });
  if (!conFluido()) { fx({ k: 'onda', x, y, d: 0.42, r: r * 1.1, p: PAL.fuego, s: 1.4 + 0.4 * k }); } if (!conFluido()) fx({ k: 'nube', x, y, d: 1.4 + 0.6 * k, r: r * 0.8, p: PAL.humo, id: 'anillo', alfa: 0.42, t: -0.45 }); // (el humo sale cuando el fuego ya pasó su golpe: encima lo tapaba)
  salpica(x, y, 18, Math.round(4 + 3 * k), { o: '#0a0604', c: '#2a1a10', l: '#ff8a2a', e: '#140c08', rgb: [0, 0, 0] }, 3 + k);
  piezas(x, y, 8, Math.round(5 + 3 * k), ['#3a2a20', '#5a4a3a', '#2a1e16'], 1.5, 4 + k, 0, 0, 6.3, 200, 0.6, 1.2, 3, 0.4);
}

// ---------------------------------------------------------------- los golpes y los efectos de la casa
// (la bomba de racimo: el primer estallido es el grande; los cinco chicos que le siguen en 1 s llevan menos)
let racimoT = -9;
function pendientesCluster(_x: number, _y: number, t: number) { const chica = t - racimoT < 1.2; if (!chica) racimoT = t; return chica; }
const vistos = new WeakSet<object>();
const pendientes: { x: number; y: number; hab: string; t: number }[] = [];
const cura = new Map<any, number>(); // (el miasma sobre cada maldito: hasta cuándo se le pega a los pies)
/** Un golpe de un poder del alquimista en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó (no va la materia de siempre). */
export function golpeAlquimista(ev: any): boolean {
  if (!alquimistaViva() || !esAlquimista(ev.hab) || !jRef || !mio()) return false;
  const j = jRef, x = ev.x, y = ev.y, hab = ev.hab as string, ux = ev.ux ?? 1, uy = ev.uy ?? 0, t = j.t, fuerte = ev.crit || ev.mata, z = pecho(ev.alto ?? 30);
  if (FUEGO_A.has(hab)) { if (!ev.area && (hab === 'virote_dragon' || hab === 'virote_explosivo')) clavar(x, y, ux, uy, tipoVirote(hab), fuerte, hab === 'virote_dragon'); return false; }
  // (lo que reparten las nubes, la lluvia y los frascos que se quedan: un siseo chico de su color en cada uno, de a ratos)
  if (ev.area || /nube_toxica|lluvia_acida|frasco_peste|bomba_humo|miasma/.test(hab)) {
    const p = hab === 'lluvia_acida' ? PAL.acido : hab === 'frasco_peste' ? PAL.peste : hab === 'bomba_humo' ? PAL.humo : hab === 'frasco_helado' || hab === 'virote_escarcha' ? PAL.frio : hab === 'frasco_rayo' ? PAL.rayo : PAL.veneno;
    if (unaVez('a' + idDe(x, y) + hab, t, 0.45)) { piezas(x, y, z * 0.7, 3, [p.c, p.l, p.e], 0.3, 0.9, 0, 0, 6.3, 30, 0.4, 0.8, 2, 0, -25); if (p !== PAL.humo && p !== PAL.rayo && p !== PAL.frio && R() < 0.35) fx({ k: 'charco', x: x + rnd(-0.2, 0.2), y: y + rnd(-0.2, 0.2), d: 2, r: rnd(0.14, 0.22), p, id: 'gota' }); }
    return true; }
  switch (hab) {
    case 'virote_perforante': clavar(x, y, ux, uy, 'perforante', fuerte, true); piezas(x, y, z, 6, ['#dadce0', '#9aa2b2', '#c8a080'], 2.5, 5, ux, uy, 0.7, 60, 0.15, 0.35, 2, 0, 160);
      fx({ k: 'raya', x: x - ux * 0.5, y: y - uy * 0.5, x2: x + ux * 1.6, y2: y + uy * 1.6, z, d: 0.22, p: PAL.acero, s: 1 }); if (unaVez('pf', t, 0.08)) son('golpe_metal', x, y, 0.28, 1.5); return true;
    case 'virote_lastre': { clavar(x, y, ux, uy, 'lastre', true); fx({ k: 'onda', x, y, d: 0.42, r: 1.5, p: PAL.tierra, s: 1.6 }); fx({ k: 'polvo', x: x + ux * 0.3, y: y + uy * 0.3, d: 1.1, r: 1.3, p: PAL.tierra });
      fx({ k: 'surco', x, y, x2: x + ux * 1.5, y2: y + uy * 1.5, d: 3.2, p: PAL.tierra }); piezas(x, y, 6, 10, C_TIERRA, 1.5, 3.8, ux, uy, 1.4, 130, 0.5, 1, 3, 0.4); sacude(0.16); son('golpe_metal', x, y, 0.5, 0.62); return true; }
    case 'virote_tormenta': { clavar(x, y, ux, uy, 'cobre', fuerte, true); if (unaVez('vt' + idDe(x, y), t, 0.2)) { const bx = x + rnd(-0.6, 0.6), by = y + rnd(-0.6, 0.6);
      fx({ k: 'rayo', x, y, z, x2: bx, y2: by, z2: 0, d: 0.26, p: PAL.cobre, s: 1.1 }); fx({ k: 'quemado', x: bx, y: by, d: 2.6, r: 0.4, p: PAL.cobre }); fx({ k: 'grietas', x: bx, y: by, d: 1.8, g: grietasDe(5, 0.7, Math.floor(R() * 1e6)), p: PAL.cobre });
      fx({ k: 'onda', x, y, d: 0.3, r: 0.9, p: PAL.cobre, s: 1.2 }); son('rayo', x, y, 0.32, 1.35); } return true; }
    case 'virote_escarcha': case 'virote_veneno': case 'rafaga_virotes': case 'tormenta_virotes': clavar(x, y, ux, uy, tipoVirote(hab), fuerte); return true;
    case 'torreta': clavar(x, y, ux, uy, 'basico', fuerte); return true;
    case 'frasco_helado': case 'frasco_rayo': fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.8, p: hab === 'frasco_rayo' ? PAL.rayo : PAL.frio, id: 'flash' }); return true;
  }
  return true;
}

/** Cada efecto nuevo de un poder del alquimista. true si se encargó (no va la materia de siempre). Los de fuego devuelven false: su materia
 *  de siempre se queda y lo de acá va encima. */
export function efectoAlquimista(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!alquimistaViva() || !mio()) return false;
  const hab = e.hab as string; if (hab === 'ataque') { atiendeAtaque(j, e); return false; }
  if (!esAlquimista(hab)) return false;
  const fuego = FUEGO_A.has(hab) || /fuego|explosion|llama|brasa|combustion|crater|suelo_ardiente/.test(e.id);
  if (vistos.has(e)) return !fuego; vistos.add(e);
  if (/^(destilar|elixir|tonico_hierro|panacea_negra)$/.test(hab)) { buffNace(j, hab); return !fuego; } // (el destilado trae la llama horneada de la casa: se queda)
  const t = j.t, x = e.x, y = e.y, hb = HAB.get(hab), r = hb?.explota ?? hb?.radio ?? 2.4;
  if (fuego) {
    if (e.id === 'explosion_fuego' && unaVez('ex' + hab + idDe(x, y), t, 0.15)) {
      if (hab === 'bomba_ignea') { fuegoEncima(x, y, r, 1); son('hielo_impacto', x, y, 0.45, 1.6); }
      else if (hab === 'bomba_cluster') { const chica = pendientesCluster(x, y, t); if (chica) { fx({ k: 'quemado', x, y, d: 3.2, r: 0.7, p: PAL.lava }); fx({ k: 'onda', x, y, d: 0.36, r: 1.4, p: PAL.fuego, s: 1.2 }); vidrio(x, y, 16, 4, ['#e8b070', '#c87a3a']); } else fuegoEncima(x, y, r, 1.1); son('hielo_impacto', x, y, chica ? 0.25 : 0.45, 1.6); }
      else if (hab === 'gran_crisol') { fuegoEncima(x, y, r, 2.2); vidrio(x, y, 30, 14, ['#e8cc80', '#b08a3a', '#6a4a1a']); if (!conFluido()) { fx({ k: 'onda', x, y, d: 0.6, r: r * 1.5, p: PAL.fuego, s: 2.2, t: -0.08 }); fx({ k: 'onda', x, y, d: 0.7, r: r * 1.9, p: PAL.lava, s: 1.6, t: -0.18 }); }
        if (!conFluido()) fx({ k: 'columna', x, y, d: 3.4, r: 1.2, p: PAL.humo }); fx({ k: 'quemado', x, y, d: 6, r: Math.min(3.4, r * 0.8), p: PAL.lava }); sacude(0.45); son('hielo_impacto', x, y, 0.6, 1.3); sonLuego(0.12, 'explosion', x, y, 0.5, 0.6); }
      else if (hab === 'virote_dragon') { fuegoEncima(x, y, r, 1.6, false); if (!conFluido()) fx({ k: 'columna', x, y, d: 2.6, r: 0.9, p: PAL.humo }); piezas(x, y, 20, 10, C_HIERRO, 2, 5, 0, 0, 6.3, 180, 0.6, 1.1, 3, 0.4); }
      else if (hab === 'virote_explosivo') { fuegoEncima(x, y, r, 0.8, false); piezas(x, y, 20, 8, C_HIERRO, 2, 5, 0, 0, 6.3, 160, 0.5, 1, 2, 0.4); }
    }
    return false;
  }
  if (e.id === 'pfx:fx_congelar') { const m = cercano(x, y, 0.6); fx({ k: 'cristales', x, y, d: 3.4, r: 5, s: Math.max(0.5, (m?.radio ?? 0.4) * 1.1), p: PAL.frio }); fx({ k: 'escarcha', x, y, d: 3.6, r: 0.5, p: PAL.frio }); return true; }
 switch (e.id) {
    case 'nova_escarcha': // (el frasco helado y la ampolla del virote de escarcha)
      if (hab === 'frasco_helado') { fx({ k: 'estrella', x, y, z: 16, d: 0.16, s: 1.5, p: PAL.frio, id: 'flash' }); vidrio(x, y, 22, 11); frio(x, y, r, 1.1); son('hielo_impacto', x, y, 0.55, 1.5); sonLuego(0.06, 'hielo_impacto', x, y, 0.5, 0.75); sacude(0.18); }
      else { vidrio(x, y, pecho(30), 8, ['#a8d8f8', '#c8e8ff', '#5a9ccc']); frio(x, y, r * 0.8, 0.8); son('hielo_impacto', x, y, 0.4, 1.7); }
      return true;
    case 'impacto_rayo': case 'campo_estatico':
      if (hab === 'frasco_rayo') { fx({ k: 'estrella', x, y, z: 16, d: 0.16, s: 1.5, p: PAL.rayo, id: 'flash' }); vidrio(x, y, 22, 14, ['#b8aaff', '#8a80d0', '#c4e2ea']); tormenta(x, y, r); son('hielo_impacto', x, y, 0.4, 1.7); son('rayo', x, y, 0.55, 0.85); sonLuego(0.05, 'trueno', x, y, 0.35, 1.25); sacude(0.18); }
      return true;
    case 'nube_veneno': {
      if (hab === 'virote_veneno') { salpica(x, y, pecho(28), 12, PAL.veneno, 3); fx({ k: 'charco', x, y, d: 3.4, r: 0.6, p: PAL.veneno, id: 'burbujas' }); fx({ k: 'nube', x, y, d: 1.5, r: 1, p: PAL.gasVeneno, alfa: 0.7 });
        fx({ k: 'onda', x, y, d: 0.36, r: 1.4, p: PAL.veneno, s: 1.2 }); son('veneno', x, y, 0.4, 1.2); return true; }
      if (hab === 'frasco_peste' || hab === 'bomba_humo') { if ((e as any).deArea) return true; const p = hab === 'bomba_humo' ? PAL.humo : PAL.peste;
        if (conFluido()) { bolaDeFuego(x, y, 30, hab === 'bomba_humo' ? 'sombra' : 'veneno', { z: 8 }); polvoEn(x, y, r * 1.05, hab === 'bomba_humo' ? 'ceniza' : 'veneno', 0.8); coronaEn(x, y, r * 0.72, hab === 'bomba_humo' ? 'oscuro' : 'veneno', { alto: 24 }); }
        fx({ k: 'estrella', x, y, z: 16, d: 0.14, s: 1.2, p, id: 'flash' }); vidrio(x, y, 22, 14, hab === 'bomba_humo' ? ['#5a5a64', '#8a8a94', '#c4e2ea'] : ['#cec66a', '#8a8a2a', '#c4e2ea']); salpica(x, y, 20, 12, p, 3);
        fx({ k: 'onda', x, y, d: 0.4, r: r * 1.1, p, s: 1.4 }); if (hab === 'frasco_peste') fx({ k: 'charco', x, y, d: 4.6, r: r * 0.45, p, id: 'burbujas' }); else fx({ k: 'quemado', x, y, d: 4.4, r: r * 0.5, p: PAL.humo });
        pendientes.push({ x, y, hab, t }); son('hielo_impacto', x, y, 0.45, 1.6); son(hab === 'bomba_humo' ? 'sombra' : 'veneno', x, y, 0.5, hab === 'bomba_humo' ? 0.7 : 0.9); sacude(0.12); return true; }
      if (hab === 'miasma') { fx({ k: 'nube', x, y, d: 2.8, r: r * 0.95, p: PAL.miasma, id: 'miasma', alfa: 0.8 }); fx({ k: 'onda', x, y, d: 0.7, r: r, p: PAL.miasma, s: 1.6 }); fx({ k: 'charco', x, y, d: 4, r: r * 0.5, p: PAL.miasma, id: 'burbujas' });
        const dur = hb?.duracion ? hb.duracion[0] + hb.duracion[1] * 8 : 6; for (const m of j.monstruos as any[]) if (!m.dueno && !m.muerto && Math.hypot(m.x - x, m.y - y) < r + 0.4) { cura.set(m, t + dur); if (m.maldicion) m.maldicion.sinHumo = true; }
        son('veneno', x, y, 0.5, 0.65); sonLuego(0.25, 'sombra', x, y, 0.35, 1.2); return true; }
      return true; } // (la nube tóxica y la lluvia: su área, ver seguir)
    case 'chispas_curacion': case 'escudo_divino': buffNace(j, hab); return true;
    case 'glifo_trampa': if (hab === 'torreta') { fx({ k: 'polvo', x, y, d: 0.9, r: 1, p: PAL.tierra }); fx({ k: 'onda', x, y, d: 0.35, r: 1, p: PAL.laton, s: 1.2 }); piezas(x, y, 20, 8, ['#e8cc80', '#b08a3a', '#6a4a1a'], 1, 2.5, 0, 0, 6.3, 120, 0.5, 1, 2, 0.5); son('golpe_metal', x, y, 0.4, 1.3); sonLuego(0.15, 'trampa', x, y, 0.35, 1.1); }
      return true;
  }
  return !/explosion|fuego/.test(e.id);
}
/** El golpe con la ballesta (sin poder): mundo.ts echa el impacto horneado con hab 'ataque' al clavarse; acá va el virote clavado. */
function atiendeAtaque(j: Juego, e: Efecto) { if (vistos.has(e)) return; vistos.add(e); const h = j.heroe as any; if (!h.c?.distancia) return; const ux0 = e.x - h.x, uy0 = e.y - h.y, l = Math.hypot(ux0, uy0) || 1; clavar(e.x, e.y, ux0 / l, uy0 / l, 'basico', false); }
function buffNace(j: Juego, hab: string) {
  const h = j.heroe, x = h.x, y = h.y, t = j.t; if (!unaVez('b' + hab, t, 0.5)) return;
  switch (hab) {
    case 'destilar': fx({ k: 'frascos', x, y, d: 1.05, p: PAL.ambar, sigue: true }); fx({ k: 'onda', x, y, d: 0.5, r: 1.6, p: PAL.ambar, s: 1.2, t: -0.5 }); motas(x, y, 10, 12, ['#f0b860', '#c86818', '#e8d0a0'], 0.8, 36, 1);
      son('transmutar', x, y, 0.45, 1.2); sonLuego(0.55, 'pocion', x, y, 0.5, 1.15); break;
    case 'elixir': fx({ k: 'garras', x, y, d: 2.8, r: 2.6, p: PAL.bestia }); fx({ k: 'onda', x, y, d: 0.6, r: 3, p: PAL.bestia, s: 2.2, t: -0.02 }); fx({ k: 'nube', x, y, d: 1.2, r: 1.3, p: PAL.ambar, id: 'anillo', alfa: 0.5, t: -0.05 }); fx({ k: 'onda', x, y, d: 0.5, r: 2.2, p: PAL.bestia, s: 1.8, t: -0.12 }); fx({ k: 'onda', x, y, d: 0.55, r: 1.4, p: PAL.ambar, s: 1.2, t: -0.2 });
      fx({ k: 'pulso', x, y, z: 0, d: 0.5, r: 1, p: PAL.bestia, sigue: true, t: -0.12 }); motas(x, y, 8, 18, ['#f0905a', '#b83a1a', '#f0b860'], 0.6, 50, 1.1); salpica(x, y, pecho(40), 6, PAL.bestia, 1.4);
      son('antidoto', x, y, 0.5, 0.9); sonLuego(0.18, 'grunido', x, y, 0.5, 0.85); sacude(0.2); break;
    case 'tonico_hierro': fx({ k: 'tuercas', x, y, d: 0.6, r: 1.9, p: PAL.hierro, sigue: true }); fx({ k: 'onda', x, y, d: 0.55, r: 2.6, p: PAL.hierro, s: 2.2, t: -0.5 }); fx({ k: 'onda', x, y, d: 0.5, r: 1.7, p: PAL.laton, s: 1.6, t: -0.56 }); fx({ k: 'golpe', x, y, z: pecho(34), d: 0.28, s: 1.5, p: PAL.laton, ang: 0, t: -0.52 }); fx({ k: 'onda', x, y, d: 0.4, r: 1.2, p: PAL.hierro, s: 1.4 }); for (let i = 0; i < 26 * KT() && pzs.length < topePz(); i++) { const an = R() * 6.2832, d = rnd(1.4, 2.6); pzs.push({ x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, z: rnd(0, 30), vx: 0, vy: 0, vz: 0, t: -rnd(0, 0.15), d: rnd(0.4, 0.55), c: C_HIERRO[Math.floor(R() * 3)], s: 2, g: 0, hx: true }); }
      son('antidoto', x, y, 0.45, 1.05); sonLuego(0.5, 'golpe_metal', x, y, 0.5, 0.85); sonLuego(0.54, 'bloqueo', x, y, 0.35, 1); break;
    case 'panacea_negra': fx({ k: 'icor', x, y, d: 3.4, r: 2.4, p: PAL.icor }); fx({ k: 'nube', x, y, d: 1.6, r: 2, p: PAL.humoNegro, id: 'anillo', alfa: 0.62, t: -0.08 }); fx({ k: 'onda', x, y, d: 0.6, r: 3, p: PAL.icor, s: 2, t: -0.05 }); fx({ k: 'onda', x, y, d: 0.7, r: 2, p: PAL.bestia, s: 1.2, t: -0.25 });
      fx({ k: 'pulso', x, y, z: 0, d: 0.6, r: 1.3, p: PAL.icor, sigue: true }); motas(x, y, 6, 20, ['#68b83c', '#1a3a12', '#0e1a0a'], 1, 55, 1.4); salpica(x, y, pecho(48), 18, PAL.icor, 2.4); for (let i = 0; i < 14 * KT() && pzs.length < topePz(); i++) { const an = R() * 6.2832, d = rnd(1.2, 2.4); pzs.push({ x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, z: rnd(4, 30), vx: 0, vy: 0, vz: 0, t: -rnd(0.2, 0.5), d: rnd(0.6, 0.9), c: R() < 0.5 ? '#c41a14' : '#e04a3a', s: 2, g: 0, hx: true }); }
      son('antidoto', x, y, 0.55, 0.7); sonLuego(0.12, 'sombra', x, y, 0.55, 0.7); sonLuego(0.2, 'explosion', x, y, 0.3, 0.5); sacude(0.3); break;
  }
}

/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). Lo que arde se queda entero. */
export function ocultoAlquimista(e: any): boolean {
  if (!alquimistaViva() || !mio() || !esAlquimista(e?.hab) || FUEGO_A.has(e.hab)) return false;
  if (/fuego|explosion|llama|brasa|combustion|crater|suelo_ardiente/.test(e.id ?? '')) return false; // (lo que arde, de cualquiera: con su brillo)
  return true;
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
const nubesArea = new WeakMap<object, Fx>();
const vistosProy = new WeakMap<object, { x: number; y: number }>();
const torretas = new WeakMap<object, number>();
let tBuff = 0;
export function seguirAlquimista(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirAlquimista && w.__alquimistaMs) { const d = performance.now() - t0; w.__alquimistaMs.ms += d; const pk = (w.__alquimistaKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!alquimistaViva() || !mio()) { fxs.length = 0; pzs.length = 0; return; }
  const h = j.heroe as any;
  for (let i = diferidos.length - 1; i >= 0; i--) if (j.t >= diferidos[i].t) { const s = diferidos[i]; diferidos.splice(i, 1); son(s.id, s.x, s.y, s.vol, s.tono); }
  for (let i = pendientes.length - 1; i >= 0; i--) if (j.t - pendientes[i].t > 1) pendientes.splice(i, 1);
  // las nubes de las áreas (la nube tóxica, la lluvia ácida, el humo y la peste que deja el frasco): su forma sigue al área mientras dure
  for (const a of j.areas as any[]) { if (!a.deHeroe || nubesArea.has(a) || a.retraso > 0.2) continue;
    let hab: string | null = a.hab ?? null;
    if (!hab && a.efecto === 'nube_veneno') { const p = pendientes.find((q) => Math.hypot(q.x - a.x, q.y - a.y) < 0.6); if (p) hab = p.hab; }
    if (!hab || !/^(nube_toxica|lluvia_acida|frasco_peste|bomba_humo)$/.test(hab)) continue;
    (a as any).habDibujo = hab;
    const f = hab === 'lluvia_acida' ? fx({ k: 'lluvia', x: a.x, y: a.y, d: a.dur + 0.9, r: a.radio, p: PAL.acido, area: a })
      : fx({ k: 'nube', x: a.x, y: a.y, d: a.dur + 0.8, r: a.radio * (hab === 'bomba_humo' ? 0.95 : 1), p: hab === 'bomba_humo' ? PAL.humo : hab === 'frasco_peste' ? PAL.peste : PAL.gasVeneno, id: hab === 'bomba_humo' ? 'humo' : hab === 'frasco_peste' ? 'peste' : 'toxica', area: a, alfa: hab === 'bomba_humo' ? 0.92 : 0.82 });
    if (f || conFluido()) { nubesArea.set(a, f ?? true as any); if (hab === 'nube_toxica') /* (la del fluido no vuelve como Fx: sin anotarla nacía otra en cada cuadro) */ { fx({ k: 'charco', x: a.x, y: a.y, d: a.dur + 1.2, r: a.radio * 0.55, p: PAL.veneno, id: 'burbujas' }); fx({ k: 'onda', x: a.x, y: a.y, d: 0.5, r: a.radio, p: PAL.veneno, s: 1.4 }); sonLuego(0.1, 'veneno', a.x, a.y, 0.35, 0.8); }
      if (hab === 'lluvia_acida') { fx({ k: 'charco', x: a.x, y: a.y, d: a.dur + 1.6, r: a.radio * 0.85, p: PAL.acido, id: 'acido', t: -0.3 }); fx({ k: 'quemado', x: a.x, y: a.y, d: a.dur + 2, r: a.radio * 0.8, p: PAL.acido, t: -0.6 }); for (let k = 1; k < Math.floor(a.dur); k++) sonLuego(k, 'veneno', a.x, a.y, 0.25, 1.4 + k * 0.05); } } }
  for (const e of j.efectos as any[]) if (e.id === 'pfx:fx_congelar' && !e.hab && e.t < 0.3) e.hab = 'frasco_helado'; // (el bloque de hielo horneado del congelado, casi blanco: va el hielo de este módulo)
  // (los efectos de esas áreas no traen su poder: se les pone, solo para el dibujo, así no sale la nube verde horneada)
  for (const e of j.efectos as any[]) { if (e.hab || e.t > 0.3 || e.id !== 'nube_veneno') continue; const a = (j.areas as any[]).find((q) => q.habDibujo && Math.hypot(q.x - e.x, q.y - e.y) < 0.3); if (a) { e.hab = a.habDibujo; e.deArea = true; } }
  // lo que vuela: los virotes y los frascos sueltan lo suyo; el que se clava en una pared deja sus astillas
  for (const p of j.proyectiles as any[]) { const tp = tipoProy(p); if (!tp) continue; vistosProy.set(p, { x: p.x, y: p.y });
    if (tp === 'frasco') { const ft = tipoFrasco(p.hab?.id, !!p.arco?.mini || (p.arco && p.arco.n === 0 && p.hab?.id === 'bomba_cluster' && p.arco.T < 0.5));
      if (R() < 0.5 * KT() && pzs.length < topePz()) { const T = TF[ft], z = (p.z ?? 30) * 1.2 - 4; const pal = ft === 'helado' ? PAL.frio : ft === 'rayo' ? PAL.rayo : ft === 'humo' ? PAL.humo : ft === 'peste' ? PAL.peste : PAL.fuego;
        if (ft === 'humo' || ft === 'crisol') pzs.push({ x: p.x, y: p.y, z: z + 4, vx: 0, vy: 0, vz: 14, t: 0, d: 0.5, c: '#4a4a52', s: 3, g: 0 });
        else if (T?.mecha) pzs.push({ x: p.x, y: p.y, z: z + 10, vx: rnd(-0.6, 0.6), vy: rnd(-0.6, 0.6), vz: rnd(20, 50), t: 0, d: 0.22, c: R() < 0.5 ? '#ffc040' : '#ff7a1a', s: 1, g: 120, suma: true });
        else pzs.push({ x: p.x, y: p.y, z, vx: 0, vy: 0, vz: -10, t: 0, d: 0.8, c: pal.c, s: 1, g: 300, mancha: ft === 'rayo' ? undefined : pal }); } }
    else if (tp === 'polvora' && R() < 0.7 * KT() && pzs.length < topePz()) pzs.push({ x: p.x, y: p.y, z: (p.z ?? 30) + (modoB() ? 12 : 4), vx: rnd(-0.8, 0.8) - p.vx * 0.04, vy: rnd(-0.8, 0.8) - p.vy * 0.04, vz: rnd(10, 40), t: 0, d: 0.2, c: R() < 0.5 ? '#ffc040' : '#ff6a1a', s: 1, g: 100, suma: true });
    else if (tp === 'veneno' && R() < 0.35 * KT() && pzs.length < topePz()) pzs.push({ x: p.x, y: p.y, z: (p.z ?? 30) + (modoB() ? 8 : 2), vx: 0, vy: 0, vz: 0, t: 0, d: 0.7, c: R() < 0.5 ? '#8ad040' : '#4aa020', s: 1, g: 300, mancha: PAL.veneno });
    else if (tp === 'escarcha' && R() < 0.35 * KT() && pzs.length < topePz()) pzs.push({ x: p.x, y: p.y, z: (p.z ?? 30) + 6, vx: 0, vy: 0, vz: 0, t: 0, d: 0.5, c: C_FRIO[Math.floor(R() * 3)], s: 1, g: 160 }); }
  for (const [p, v] of iterVistos()) if (!(j.proyectiles as any[]).includes(p)) { vistosProyLista.delete(p); const tp = tipoProy(p, true);
    if (tp && tp !== 'frasco' && !cercano(v.x, v.y, 1.1) && (p.vida ?? 0) > 0.05) { piezas(v.x, v.y, 30, 5, C_MADERA, 1, 2.6, -p.vx, -p.vy, 1.6, 80, 0.3, 0.6, 2, 0.5); fx({ k: 'estrella', x: v.x, y: v.y, z: pecho(26), d: 0.1, s: 0.8, p: PAL.madera, id: 'flash' }); } }
  for (const p of j.proyectiles as any[]) if (tipoProy(p)) vistosProyLista.add(p);
  // la torreta de relojería: al tirar echa vapor por la caldera y chispas de latón; al plantarla, el polvo
  for (const tr of j.torretas as any[]) { if ((tr.hab ?? 'torreta') !== 'torreta') continue; const ult = torretas.get(tr) ?? -9; if (tr.tiro && tr.tiro !== ult) { torretas.set(tr, tr.tiro);
    const an = tr.ang ?? 0; piezas(tr.x - Math.cos(an) * 0.2, tr.y - Math.sin(an) * 0.2, 30, 2, ['#9a9aa2', '#6a6a72', '#c0c0c8'], 0.1, 0.4, 0, 0, 6.3, 30, 0.6, 1, 3, 0, -10);
    piezas(tr.x + Math.cos(an) * 0.35, tr.y + Math.sin(an) * 0.35, 24, 3, ['#e8cc80', '#ffd890'], 1.5, 3, Math.cos(an), Math.sin(an), 0.8, 50, 0.1, 0.22, 1, 0, 200, { suma: true }); } }
  // las mejoras que duran: el vapor del destilado, el latido del elixir, el anillo del tónico, el humo negro de la panacea
  tBuff -= dt; if (tBuff <= 0) { tBuff = E.tactil ? 0.5 : 0.25; const b = h.buffs ?? {};
    if (b.destilar && R() < 0.5) pzs.length < topePz() && pzs.push({ x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), z: pecho(44), vx: 0, vy: 0, vz: rnd(14, 24), t: 0, d: 0.9, c: R() < 0.5 ? '#e8c890' : '#c89060', s: 2, g: 0 });
    if (b.elixir && R() < 0.35) motas(h.x, h.y, pecho(30), 1, ['#f0905a', '#f0b860'], 0.3, 24, 0.8);
    if (b.panacea_negra && R() < 0.6) pzs.length < topePz() && pzs.push({ x: h.x + rnd(-0.3, 0.3), y: h.y + rnd(-0.3, 0.3), z: rnd(4, 20), vx: 0, vy: 0, vz: rnd(12, 22), t: 0, d: 1, c: R() < 0.6 ? '#1a2a14' : '#3a6a2a', s: 3, g: 0 }); }
  // el miasma que se le pega a cada maldito: el pozo verde a los pies y el vapor que sube
  for (const [m, hasta] of cura) { if (m.muerto || j.t > hasta) { cura.delete(m); continue; } if (R() < 0.18 * KT() && pzs.length < topePz()) pzs.push({ x: m.x + rnd(-0.25, 0.25), y: m.y + rnd(-0.25, 0.25), z: rnd(2, 10), vx: 0, vy: 0, vz: rnd(8, 16), t: 0, d: 0.9, c: R() < 0.5 ? '#5a6a3a' : '#3a2a4a', s: 3, g: 0 }); }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t > f.d) { fxs.splice(i, 1); continue; } if (f.sigue) { f.x = h.x; f.y = h.y; } if (f.k === 'clavado' && f.m?.muerto && f.t < f.d - 0.15) f.t = f.d - 0.15; }
  for (let i = pzs.length - 1; i >= 0; i--) { const q = pzs[i]; q.t += dt; if (q.t > q.d) { pzs.splice(i, 1); continue; } if (q.t < 0) continue;
    if (q.hx) { const u = Math.min(1, q.t / q.d); q.x += (h.x - q.x) * Math.min(1, dt * 7 * u * u + dt * 1.5); q.y += (h.y - q.y) * Math.min(1, dt * 7 * u * u + dt * 1.5); q.z += (pecho(36) - q.z) * Math.min(1, dt * 4); continue; }
    if (q.quieto) continue;
    q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= q.g * dt; q.z += q.vz * dt;
    if (q.z <= 0 && q.g > 0) { q.z = 0;
      if (q.mancha) { if (fxs.length < tope() - 10 && charcosVivos() < (E.tactil ? 14 : 28)) fx({ k: 'charco', x: q.x, y: q.y, d: rnd(1.6, 2.6), r: rnd(0.08, 0.16), p: q.mancha, id: 'gota' }); pzs.splice(i, 1); continue; }
      if (q.piso && R() < q.piso) { q.quieto = true; q.d = q.t + (q.brilla ? rnd(2.4, 3.6) : rnd(1.2, 2)); } else { q.vz *= -0.3; q.vx *= 0.5; q.vy *= 0.5; if (Math.abs(q.vz) < 20) { q.vz = 0; q.vx *= 0.6; q.vy *= 0.6; } } } }
}
const vistosProyLista = new Set<any>();
const charcosVivos = () => { let n = 0; for (const f of fxs) if (f.k === 'charco' && f.id === 'gota') n++; return n; };
function iterVistos(): [any, { x: number; y: number }][] { const out: [any, { x: number; y: number }][] = []; for (const p of vistosProyLista) { const v = vistosProy.get(p); if (v) out.push([p, v]); } return out; }

// ---------------------------------------------------------------- el dibujo
const horno = new Map<string, Spr>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 600) horno.clear();
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; horno.set(k, s); return s;
}
function pegaL(ctx: CanvasRenderingContext2D, s: Spr, x: number, y: number, a: number, suma = false) {
  if (a <= 0.03) return; const op = ctx.globalCompositeOperation; if (suma) ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = op;
}
function mancha(L: Lote, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  const RX = rx(r), RY = ry(r); for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue;
    const w1 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.37, 1)), w0 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.41, 2)); L.r(cx - w0, cy + y, Math.max(1, Math.round(w0 + w1)), 1, c, a); }
}
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.max(0.0625, Math.round(r * 8) / 8), W = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4; // (de a octavos y seis formas: con cada tamaño que crecía se horneaba un lienzo por cuadro)
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 6}|${rugo}`, W, H, W / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem % 6, rugo)), cx, cy, a);
}
/** El charco de lo que se derramó: el borde oscuro, el cuerpo de su color, la luz del líquido arriba y la orilla seca. */
function charcoImg(r: number, p: Pal, sem: number, hondo = false) {
  const rq = Math.round(r * 8) / 8, W = Math.ceil(rx(rq) * 2.2) + 6, H = Math.ceil(ry(rq) * 2.2) + 6;
  return hornea(`ch|${rq}|${p.c}|${sem % 7}|${hondo}`, W, H, W / 2, H / 2, (L, cx, cy) => { mancha(L, cx, cy + 1, rq * 1.06, p.o, 0.7, sem, 0.3); mancha(L, cx, cy, rq, p.e, 0.85, sem + 1, 0.3); mancha(L, cx - 1, cy - 1, rq * (hondo ? 0.45 : 0.72), p.c, hondo ? 0.55 : 0.85, sem + 2, 0.32);
    const RX = rx(rq * 0.5), RY = ry(rq * 0.5); for (let i = 0; i < Math.max(2, Math.round(rq * 10)); i++) { const an = -2.2 + hsh(sem, i) * 1.2, xx = cx + Math.cos(an) * RX, yy = cy + Math.sin(an) * RY; L.r(xx, yy, 2 + Math.round(hsh(i, sem) * 3), 1, p.l, 0.8); } });
}
/** Una bocanada de nube (veneno, peste, humo, miasma, niebla): no es una bola, es gas. El centro lleno con la cara de luz arriba a la
 *  izquierda y la panza en su sombra; hacia afuera se deshace en trama (de a dos puntos y de a cuatro), sin contorno. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bocanadaImg(p: Pal, r: number, sem = 0) {
  const rq = Math.max(3, Math.round(r / 2) * 2), sq = sem % 5, W = rq * 2 + 4, H = Math.round(rq * 1.7) + 4;
  return hornea(`bo|${p.c}|${rq}|${sq}`, W, H, W / 2, H / 2, (L, cx, cy) => { const ry0 = rq * 0.8;
    for (let y = -Math.ceil(ry0); y <= ry0; y++) for (let x = -rq; x <= rq; x++) {
      const an = Math.atan2(y, x), bor = 1 + 0.06 * Math.sin(an * 3 + sq * 1.7) + 0.04 * Math.sin(an * 5 + sq), d = Math.hypot(x / rq, y / ry0) / bor; if (d > 1) continue;
      const th = BAYER[((y + 64) % 4) * 4 + ((x + 64) % 4)] / 16, dens = d < 0.68 ? 1 : (1 - d) / 0.32; if (dens < th) continue;
      const dl = Math.hypot(x / rq + 0.32, y / ry0 + 0.42), c = dl < 0.42 ? p.l : dl > 1.05 || y > ry0 * 0.35 ? p.e : p.c; L.r(cx + x, cy + y, 1, 1, c, 0.95); } });
}
/** Una bocanada chata y ancha de la nube de tormenta ácida: arriba oscura, la panza encendida por donde cae la lluvia, y el borde que
 *  se deshace en trama y en jirones a lo ancho. */
function nubeChataImg(p: Pal, w: number, sem = 0) {
  const rq = Math.max(6, Math.round(w / 2) * 2), sq = sem % 5, ry0 = Math.round(rq * 0.42), W = rq * 2 + 4, H = ry0 * 2 + 6;
  return hornea(`nc|${p.c}|${rq}|${sq}`, W, H, W / 2, H / 2, (L, cx, cy) => {
    for (let y = -ry0 - 1; y <= ry0 + 1; y++) for (let x = -rq; x <= rq; x++) {
      const an = Math.atan2(y, x), bor = 1 + 0.08 * Math.sin(an * 4 + sq * 1.3), d = Math.hypot(x / rq, y / ry0) / bor; if (d > 1.05) continue;
      const jiron = 0.5 + 0.5 * Math.sin(y * 1.9 + sq * 2.1 + x * 0.12), th = BAYER[((y + 64) % 4) * 4 + ((x + 64) % 4)] / 16, dens = d < 0.5 ? 1 : ((1.05 - d) / 0.55) * (0.55 + 0.45 * jiron); if (dens < th) continue;
      const k = y / ry0, c = k > 0.3 ? p.l : k > -0.05 ? p.c : k > -0.6 ? p.e : p.c; L.r(cx + x, cy + y, 1, 1, c, 0.95); } });
}
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = false; const w = window as any, t0 = w.__medirAlquimista ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j, parte); } finally { ctx.restore(); if (t0) { const pk = (w.__alquimistaKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
}
/** Un rayo quebrado de pixel entre dos puntos de pantalla: cuerpo oscuro, color y alma; se vuelve a quebrar 20 veces por segundo. */
function rayoPx(L: Lote, x0: number, y0: number, x1: number, y1: number, sem: number, p: Pal, a: number, g = 1) {
  const pts: [number, number][] = [[x0, y0], [x1, y1]], l = Math.hypot(x1 - x0, y1 - y0);
  let s = sem; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff - 0.5; };
  for (let it = 0, desv = l * 0.22; it < 4; it++, desv *= 0.55) { for (let i = pts.length - 1; i > 0; i--) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1, k = r() * desv; pts.splice(i, 0, [(ax + bx) / 2 + nx / nl * k, (ay + by) / 2 + ny / nl * k]); } }
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
    for (let k = 0; k < n; k++) { const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); L.r(x - g - 1, y - g, g * 2 + 3, g * 2 + 1, p.o, a * 0.8); L.r(x - g, y - g, g * 2 + 1, g * 2, p.c, a); L.r(x, y - Math.max(0, g - 1), 1, Math.max(1, g), p.l, a); } }
  const m = pts[Math.floor(pts.length * 0.45)]; if (m && g >= 1) { const an = Math.atan2(y1 - y0, x1 - x0) + (r() > 0 ? 0.9 : -0.9); let bx = m[0], by = m[1]; for (let k = 0; k < l * 0.18; k++) { bx += Math.cos(an + r() * 0.8); by += Math.sin(an + r() * 0.8); L.r(Math.round(bx), Math.round(by), 2, 1, k < 3 ? p.l : p.c, a * 0.85); } }
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  const [px0, py0] = aP(f.x, f.y), px = Math.round(px0), py = Math.round(py0), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  if (t < 0) return;
  switch (f.k) {
    case 'golpe': { const a = u < 0.3 ? 1 : (1 - u) / 0.7, y0 = py - f.z, ang = f.ang ?? 0, n = 9;
      for (let i = 0; i < n; i++) { const an = ang + Math.PI + (i / n) * 6.2832 + hsh(f.sem, i) * 0.4, dir = Math.max(0, Math.cos(an - ang)), l = (7 + 10 * hsh(i, f.sem) + 14 * dir) * f.s * (0.45 + 0.55 * Math.sqrt(u)), l0 = l * Math.min(0.75, u * 1.4), ca = Math.cos(an), sa = Math.sin(an) * 0.8;
        for (let q = l0; q <= l; q += 1) { const xx = Math.round(px + ca * q), yy = Math.round(y0 + sa * q), w = q < l * 0.6 ? 2 : 1; L.r(xx - 1, yy - 1, w + 2, w + 1, p.o, a * 0.7); } }
      for (let i = 0; i < n; i++) { const an = ang + Math.PI + (i / n) * 6.2832 + hsh(f.sem, i) * 0.4, dir = Math.max(0, Math.cos(an - ang)), l = (7 + 10 * hsh(i, f.sem) + 14 * dir) * f.s * (0.45 + 0.55 * Math.sqrt(u)), l0 = l * Math.min(0.75, u * 1.4), ca = Math.cos(an), sa = Math.sin(an) * 0.8;
        for (let q = l0; q <= l; q += 1) { const xx = Math.round(px + ca * q), yy = Math.round(y0 + sa * q), w = q < l * 0.6 ? 2 : 1; L.r(xx, yy, w, w, q > l * 0.7 ? p.l : p.c, a); } }
      L.pinta(ctx); break; }
    case 'rayo': { const [qx, qy] = aP(f.x2!, f.y2!), x0 = px, y0 = py - f.z, x1 = Math.round(qx), y1 = Math.round(qy) - (f.z2 ?? 0), a = Math.min(1, (1 - u) * 1.8), sem = f.sem + Math.floor(t * 20) * 7;
      rayoPx(L, x0, y0, x1, y1, sem, p, a, Math.max(1, Math.round(1.4 * f.s))); if (u < 0.5 && !f.z2) { L.r(x1 - 5, y1, 11, 1, p.l, a); L.r(x1, y1 - 3, 1, 7, p.l, a); L.r(x1 - 2, y1 - 1, 5, 3, p.c, a * 0.8); }
      L.pinta(ctx); break; }
    case 'quemado': { const a = Math.min(1, (1 - u) * 2.5), r = f.r * Math.min(1, 0.4 + t / 0.15); manchaP(ctx, px, py, r, '#0c0a08', a * 0.6, f.sem, 0.3); manchaP(ctx, px, py, r * 0.6, p.o, a * 0.7, f.sem + 3, 0.3);
      if (t < 0.6) manchaP(ctx, px, py - 1, r * 0.35, p.c, (1 - t / 0.6) * 0.8, f.sem + 5, 0.3); break; }
    case 'grietas': { const ab = Math.ceil(Math.min(1, t / 0.15) * 4) / 4, calor = Math.round(Math.max(0, 1 - t / 1.4) * 3) / 3;
      let ex = 0, ey = 0; for (const g of f.g ?? []) for (const [a0, b0] of g.pts) { ex = Math.max(ex, Math.abs(a0 - b0) * 16); ey = Math.max(ey, Math.abs(a0 + b0) * 8); } const W = Math.ceil(ex) * 2 + 12, H = Math.ceil(ey) * 2 + 12;
      if (ab > 0) pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}|${p.c}`, W, H, W / 2, H / 2, (Lq, cx, cy) => pintaGrietas(Lq, cx, cy, f.g ?? [], ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2), p === PAL.lava && calor > 0.3); break; }
    case 'onda': { aro(L, px, py, f.r * (0.2 + 0.8 * Math.sqrt(u)), Math.max(1, Math.round(3 * f.s * (1 - u))), p, (1 - u) * 0.9); L.pinta(ctx); break; }
    case 'estrella': { const a = (1 - u) * (u < 0.5 ? 1 : 0.6), r = Math.round((3 + 4 * u) * Math.min(1.5, f.s)), y0 = py - f.z;
      for (let yy = -r - 1; yy <= r + 1; yy++) { const w = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (yy / (r + 1.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, p.o, a * 0.8); }
      for (let yy = -r; yy <= r; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r + 0.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, Math.abs(yy) < r * 0.45 ? p.l : p.c, a); }
      const R2 = r * 2 + 5; L.r(px - R2, y0, R2 * 2, 1, p.l, a); L.r(px, y0 - R2, 1, R2 * 2, p.l, a); L.pinta(ctx); break; }
    case 'escarcha': if (f.id === 'aro') { // la banda de escarcha a su radio: el canto oscuro afuera, el hielo y las agujas que apuntan hacia afuera
        const a = Math.min(1, (1 - u) * 2), rq = Math.round(f.r * Math.min(1, 0.3 + t / 0.18) * 8) / 8, W = Math.ceil(rx(rq) * 2.3) + 10, H = Math.ceil(ry(rq) * 2.3) + 10;
        pegaL(ctx, hornea(`esa|${rq}`, W, H, W / 2, H / 2, (Lq, cx, cy) => { const n = Math.max(40, Math.round(rq * 34));
          for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832, ca = Math.cos(an), sa = Math.sin(an), b = 0.9 + 0.06 * Math.sin(i * 1.7);
            Lq.r(cx + ca * rx(rq) * (b + 0.08) - 1, cy + sa * ry(rq) * (b + 0.08) + 1, 3, 1, PAL.frio.o, 0.7);
            for (let k = 0; k < 4; k++) { const kk = b - 0.12 + k * 0.05; Lq.r(cx + ca * rx(rq) * kk, cy + sa * ry(rq) * kk, 2, 1, k === 3 ? '#c2e2f4' : k === 2 ? '#8ac0e4' : '#4a7ca0', 0.8); }
            if (i % 3 === 0) for (let k = 0; k < 5; k++) Lq.r(cx + ca * rx(rq) * (b + 0.1 + k * 0.03), cy + sa * ry(rq) * (b + 0.1 + k * 0.03), 1, 1, k < 2 ? '#c2e2f4' : '#8ac0e4', 0.85); } }), px, py, a * 0.9); break; }
      { const a = Math.min(1, (1 - u) * 2), r = f.r * Math.min(1, 0.4 + t / 0.2), W = Math.ceil(rx(r) * 2.2) + 8, H = Math.ceil(ry(r) * 2.2) + 8, rq = Math.round(r * 8) / 8;
      pegaL(ctx, hornea(`es|${rq}|${f.sem % 13}`, W, H, W / 2, H / 2, (Lq, cx, cy) => { mancha(Lq, cx, cy, rq, '#4a7ca0', 0.32, f.sem, 0.35); mancha(Lq, cx, cy, rq * 0.6, '#8ab8d8', 0.34, f.sem + 2, 0.4);
        for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.2832 + hsh(f.sem, i) * 0.4, rr = rq * (0.55 + 0.45 * hsh(i, f.sem)); for (let k = 0; k < 9; k++) { const kk = 0.2 + k * 0.09; Lq.r(cx + Math.cos(an) * rx(rr) * kk, cy + Math.sin(an) * ry(rr) * kk, k < 5 ? 2 : 1, 1, k < 4 ? '#c2e2f4' : '#8ac0e4', 0.9); } } }), px, py, a * 0.9); break; }
    case 'cristales': { // el hielo que brota del piso: prismas con el canto de luz a la izquierda y el cuerpo oscuro alrededor; se hunden al final
      const crece = Math.min(1, t / 0.1) * (u > 0.75 ? (1 - u) / 0.25 : 1), a = Math.min(1, (1 - u) * 3), n = Math.round(f.r * (E.tactil ? 0.6 : 1)), pts: [number, number, number, number][] = [];
      const aroH = f.id === 'aro'; for (let i = 0; i < n; i++) { const an = aroH ? (i / n) * 6.2832 + hsh(f.sem, i) * 0.2 : hsh(f.sem, i) * 6.2832, rr = aroH ? (0.3 + 0.7 * Math.min(1, t / 0.18)) * (0.93 + 0.08 * hsh(i, f.sem)) : 0.25 + 0.75 * hsh(i, f.sem), sq = sitioFx(f.x, f.y, f.x + Math.cos(an) * rr * f.s, f.y + Math.sin(an) * rr * f.s); if (!sq) continue; const [qx, qy] = aP(sq[0], sq[1]); pts.push([Math.round(qx), Math.round(qy), Math.round((aroH ? 14 + 14 * hsh(i + 7, f.sem) : (9 + 15 * hsh(i + 7, f.sem)) * Math.min(1.4, f.s)) * crece), 1 + Math.round(2 * hsh(i + 3, f.sem))]); }
      pts.sort((A, B) => A[1] - B[1]);
      // (cada prisma sale de su lienzo, por alto de a dos puntos: dibujarlos fila por fila cada cuadro costaba más de 1 ms con el aro)
      for (const [x, y, hk0, w] of pts) { const hk = hk0 & ~3; if (hk < 4) continue; const inc = (((x % 3) + 3) % 3) - 1;
        pegaL(ctx, hornea(`cr|${hk}|${w}|${inc}|${p.c}`, w * 2 + 8, hk + 3, w + 4, hk + 1, (Lq, ox, oy) => { for (let yy = 0; yy <= hk; yy++) { const hw = Math.round(w * yy / hk), xx = ox + Math.round(inc * (hk - yy) * 0.15), ry0 = oy - hk + yy;
          Lq.r(xx - hw - 1, ry0 - (yy === 0 ? 1 : 0), hw * 2 + 3, 1, p.o, 0.85); if (hw > 0) Lq.r(xx - hw, ry0, hw, 1, p.l, 1); Lq.r(xx, ry0, hw + 1, 1, yy > hk * 0.8 ? p.e : p.c, 1); } }), x, y, a); }
      break; }
    case 'polvo': { const a = Math.min(1, t / 0.08) * (1 - u); for (let i = 0; i < Math.round(10 * KT()); i++) { const an = (i / 10) * 6.2832 + hsh(f.sem, i), rr = f.r * (0.3 + 0.8 * u) * (0.7 + 0.3 * hsh(i, 3)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 4 - u * 8, br = Math.round(4 + 6 * u);
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w, y + yy, w * 2, 1, yy < -br * 0.3 ? p.l : p.c, a * 0.4); } }
      L.pinta(ctx); break; }
    case 'charco': { // lo que se derramó: crece, se queda con su brillo y, si hierve, sus burbujas; al final se seca
      const cre = Math.min(1, t / (f.id === 'gota' ? 0.08 : 0.3)), a = Math.min(1, (1 - u) * 2.2) * (f.id === 'agua' ? 0.75 : f.id === 'acido' ? 0.85 * Math.min(1, t / 0.8) : 0.92), r = f.r * (0.4 + 0.6 * cre);
      pegaL(ctx, charcoImg(r, p, f.sem, f.id === 'burbujas' || f.id === 'acido'), px, py, f.id === 'burbujas' ? a * 0.7 : a);
      if ((f.id === 'burbujas' || f.id === 'acido') && u < 0.85) { const nb = Math.round((3 + f.r * 5) * KT()); for (let i = 0; i < nb; i++) { const ph = (t * (1.3 + hsh(i, f.sem)) + hsh(f.sem, i)) % 1, an = hsh(i, f.sem + 3) * 6.2832, rr = f.r * 0.8 * hsh(f.sem + 5, i), bx = Math.round(px + Math.cos(an) * rx(rr)), by = Math.round(py + Math.sin(an) * ry(rr)), br = ph < 0.8 ? Math.round(1 + ph * 2.5) : 0;
          if (br) burbujaL(L, bx, by - br, br, p.c, p.l, p.o, a); else { L.r(bx - 2, by - 3, 1, 1, p.l, a * 0.8); L.r(bx + 2, by - 4, 1, 1, p.l, a * 0.8); } }
        if (f.id === 'acido' && R() < 0.3) pzs.length < topePz() && pzs.push({ x: f.x + rnd(-f.r, f.r) * 0.8, y: f.y + rnd(-f.r, f.r) * 0.8, z: 2, vx: 0, vy: 0, vz: rnd(10, 20), t: 0, d: 0.6, c: '#7a8a6a', s: 2, g: 0 });
        L.pinta(ctx); }
      break; }
    case 'nube': { // la nube que rueda baja (de bocanadas que giran despacio y suben y bajan), con su sombra en el piso; la peste con sus moscas
      const ent = Math.min(1, t / (f.id === 'anillo' ? 0.12 : 0.35)), sal = f.area ? (f.area.t >= f.area.dur ? Math.max(0, 1 - (f.area.t - f.area.dur + 0.01) / 0.6) : 1) : Math.min(1, (1 - u) * 2.5), a = ent * sal * (f.alfa ?? 0.85);
      if (a <= 0.03) break; const humo = f.id === 'humo', mia = f.id === 'miasma', ani = f.id === 'anillo', R0 = rx(f.r) * (ani ? 0.6 + 0.7 * Math.sqrt(u) : 0.6 + 0.4 * ent) * (ani ? 1 : 0.95 + 0.08 * Math.sin(t * 0.9)), n = Math.round((ani ? 10 : 8 + f.r * 3.6) * KT()), pts: [number, number, number][] = [];
      if (!ani) manchaP(ctx, px, py + 2, f.r * 0.9 * ent, p.o, a * 0.35, f.sem, 0.3);
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832 + t * (0.18 + 0.12 * hsh(i, 2)) * (i % 2 ? 1 : -1), rr = (ani ? 0.85 + 0.15 * hsh(i, 5) : Math.sqrt(hsh(i, f.sem))) * R0, zz = (mia ? 3 + 5 * hsh(i, 7) : humo ? 10 + 36 * hsh(i, 7) : 8 + 26 * hsh(i, 7)) + Math.sin(t * 1.5 + i) * 2 + (ani ? 6 + u * 40 * (0.6 + 0.4 * hsh(i, 3)) : t * 3 * hsh(i, 9));
        pts.push([Math.round(px + Math.cos(an) * rr), Math.round(py + Math.sin(an) * rr * 0.5 - zz), Math.round(((mia ? 10 : humo ? 16 : ani ? 7 : 14) + 10 * hsh(i, 11)) * (ani ? 0.7 + 0.6 * u : 1) * (f.r > 1.4 && !ani ? 1.25 : 1))]); }
      pts.sort((A, B) => A[1] - B[1]); { let q = 0; for (const [x, y, b] of pts) pegaL(ctx, bocanadaImg(p, b, f.sem + q++), x, y, a); }
      if (f.id === 'peste') for (let i = 0; i < Math.round(9 * KT()); i++) { const ph = t * (2.5 + hsh(i, 3)), an = ph + i * 1.7, rr = rx(f.r) * 0.6 * (0.4 + 0.6 * hsh(i, 9)), x = Math.round(px + Math.cos(an) * rr + Math.sin(ph * 3.1) * 4), y = Math.round(py - 14 - 12 * hsh(i, 4) + Math.sin(an) * rr * 0.4 + Math.cos(ph * 2.3) * 3);
        L.r(x - 1, y, 3, 2, '#0a0a08', a); L.r(Math.floor(ph * 12) % 2 ? x - 2 : x + 1, y - 1, 2, 1, '#8a8a7a', a * 0.8); }
      L.pinta(ctx); break; }
    case 'lluvia': { // la nube de tormenta ácida chata y ancha, con la panza clara por donde cae; las gotas, sus salpicaduras y su siseo
      const ent = Math.min(1, t / 0.4), sal = f.area ? (f.area.t >= f.area.dur ? Math.max(0, 1 - (f.area.t - f.area.dur) / 0.7) : 1) : Math.min(1, (1 - u) * 3), a = ent * sal, R0 = rx(f.r) * 1.08, alta = conFluido(), zN = alta ? 146 : 104; // (la nube simulada tiene cuerpo: más alta, que no se siente encima de quien pelea)
      if (a <= 0.03) break;
      manchaP(ctx, px, py + 2, f.r * 1.0, '#0a1004', a * 0.36, f.sem, 0.25);
      const nd = Math.round(46 * KT() * Math.min(1.4, f.r / 3)); for (let i = 0; i < nd; i++) { const ph = (t * 2.6 + hsh(i, f.sem)) % 1, cic = Math.floor(t * 2.6 + hsh(i, f.sem)), an = hsh(f.sem + i, 3) * 6.2832 + cic * 1.3, rr = Math.sqrt(hsh(i, cic + 7)) * R0 * 0.92, x = Math.round(px + Math.cos(an) * rr), yb = Math.round(py + Math.sin(an) * rr * 0.5);
        if (ph < 0.8) { const y = Math.round(yb - zN * (1 - ph / 0.8)); if (y < yb - 2 && (!alta || rr < R0 * 0.8)) { L.r(x, y - 1, 2, 7, '#1a2a08', a * 0.7); L.r(x, y, 1, 6, ph < 0.4 ? '#cef070' : '#9ad030', a); } }
        else { const k = (ph - 0.8) / 0.2, w = Math.round(3 + k * 6); L.r(x - w - 1, yb + 1, w * 2 + 3, 1, '#0e1806', a * (1 - k) * 0.6); L.r(x - w, yb, w, 1, '#9ad030', a * (1 - k)); L.r(x + 1, yb, w, 1, '#9ad030', a * (1 - k));
          L.r(x - 2, yb - Math.round(5 * k * (1 - k) * 4) - 1, 1, 1, '#cef070', a * (1 - k)); L.r(x + 2, yb - Math.round(4 * k * (1 - k) * 4) - 1, 1, 1, '#cef070', a * (1 - k)); } }
      L.pinta(ctx);
      // la nube: bocanadas chatas y anchas (arriba oscuras, la panza encendida de amarillo verdoso), y los jirones que se le deshacen por el borde
      const nb = Math.round((13 + f.r * 4) * KT()), pts: [number, number, number][] = []; for (let i = 0; i < nb; i++) { const an = hsh(f.sem, i) * 6.2832 + t * 0.12 * (i % 2 ? 1 : -1), rr = Math.pow(hsh(i, f.sem), 0.6) * R0 * 0.85; pts.push([Math.round(px + Math.cos(an) * rr), Math.round(py + Math.sin(an) * rr * 0.32 - zN - 5 * hsh(i, 3) - (i % 3 === 0 && rr < R0 * 0.6 ? 9 + 6 * hsh(i, 8) : 0) + Math.sin(t * 1.3 + i) * 1.5), Math.round((i % 3 === 0 && rr < R0 * 0.6 ? 18 : 26) + 16 * hsh(i, 5))]); } // (algunas más chicas arriba en el medio: la nube tiene alto)
      if (!(window as any).__poderesDisco && llamasListas() && nubarron(ctx, px, py - zN + 6, R0 * 0.86, t, 'acido', Math.min(0.86, a), Math.sin(t * 9 + f.sem) > 0.96 ? 0.35 : 0, f.sem % 32)) { L.pinta(ctx); break; } // (la nube simulada: la de bocanadas chatas era un disco)
      pts.sort((A, B) => A[1] - B[1]); { let q = 0; for (const [x, y, b] of pts) pegaL(ctx, nubeChataImg(PAL.tormentaAcida, b, q++), x, y, a * 0.94); }
      for (let i = 0; i < Math.round(12 * KT()); i++) { const ph = (t * 0.5 + hsh(i, f.sem + 9)) % 1, an = hsh(i, f.sem + 4) * 6.2832, rr = R0 * (0.85 + 0.3 * ph), x = Math.round(px + Math.cos(an) * rr), y = Math.round(py + Math.sin(an) * rr * 0.32 - zN + (hsh(i, 2) - 0.5) * 10), w = Math.round(12 - ph * 7);
        L.r(x - w, y, w * 2, 1, PAL.tormentaAcida.c, a * (1 - ph) * 0.7); L.r(x - w + 3, y + 1, w * 2 - 6, 1, PAL.tormentaAcida.l, a * (1 - ph) * 0.45); }
      L.pinta(ctx); break; }
    case 'estatica': { const a = (1 - u) * 0.9, sem = f.sem + Math.floor(t * 14) * 13; for (let k = 0; k < Math.round(4 * KT()); k++) { const an = hsh(sem, k) * 6.2832, rr = f.r * (0.3 + 0.7 * hsh(k, sem)), [qx, qy] = aP(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), an2 = an + (hsh(k, sem + 1) - 0.5) * 1.5, [q2x, q2y] = aP(f.x + Math.cos(an2) * rr * 0.6, f.y + Math.sin(an2) * rr * 0.6);
        rayoPx(L, Math.round(qx), Math.round(qy) - 2, Math.round(q2x), Math.round(q2y) - 2, sem + k, p, a, 1); } L.pinta(ctx); break; }
    case 'clavado': { const m = f.m; if (!m) break; const [mx, my] = aP(m.x, m.y), tiembla = t < 0.22 ? Math.round(Math.sin(t * 90) * 2 * (1 - t / 0.22)) : 0, a = Math.min(1, (1 - u) * 4);
      pega(ctx, viroteImg(f.id ?? 'basico', (f.ang ?? 0) + tiembla * 0.06, f.s, true), Math.round(mx) - Math.round(Math.cos(f.ang ?? 0) * 4), Math.round(my - f.z) - Math.round(Math.sin(f.ang ?? 0) * 4), a); break; }
    case 'surco': { const [qx, qy] = aP(f.x2!, f.y2!), a = Math.min(1, (1 - u) * 2.5), n = Math.max(2, Math.round(Math.hypot(qx - px, qy - py))), dx = (qx - px) / n, dy = (qy - py) / n, nx = -dy, ny = dx, cre = Math.min(1, t / 0.12);
      for (let s = 0; s <= n * cre; s++) for (const o of [-3, 3]) { const x = Math.round(px + dx * s + nx * o), y = Math.round(py + dy * s + ny * o * 0.5); L.r(x, y + 1, 2, 1, p.o, a * 0.8); L.r(x, y, 2, 1, s > n * 0.7 ? p.c : p.e, a * 0.8); if (s % 3 === 0) L.r(x + Math.round(nx * 2), y - 1, 1, 1, p.l, a * 0.6); }
      L.pinta(ctx); break; }
    case 'raya': { const [qx, qy] = aP(f.x2!, f.y2!), a = (1 - u), n = Math.max(2, Math.round(Math.hypot(qx - px, qy - py) / 2)); for (let s = 0; s <= n; s++) { const k = s / n, x = Math.round(px + (qx - px) * k), y = Math.round(py + (qy - py) * k - f.z); L.r(x - 1, y, 3, 2, p.o, a * 0.6 * k); L.r(x, y, 2, 1, k > 0.6 ? p.l : p.c, a * k); } L.pinta(ctx); break; }
    case 'frascos': { // el destilado: seis frascos chicos que nacen en corro alrededor, se llenan burbujeando y entran al héroe
      const n = 6, ent = Math.min(1, t / 0.15); for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + t * 2.2; if (parte && (Math.sin(an) + Math.cos(an) > 0) !== (parte === 2)) continue; const va = u > 0.62 ? Math.max(0, 1 - (u - 0.62) / 0.38) : 1, rr = 1.05 * va * ent, [qx, qy] = aP(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), z = pecho(26) + Math.sin(t * 6 + i) * 3 + (1 - va) * 12, lv = Math.min(1, u / 0.55);
        pega(ctx, frascoImg('ambar', Math.sin(t * 5 + i) * 0.4, 1.7, lv), Math.round(qx), Math.round(qy - z), Math.min(1, va * 3) * ent); if (lv < 1 && hsh(i, Math.floor(t * 10)) > 0.6) L.r(Math.round(qx) + 1, Math.round(qy - z) - 9, 1, 1, '#f0d8a0', 0.9); }
      L.pinta(ctx); break; }
    case 'garras': { // el elixir de la bestia: tres zarpazos que raja en el piso alrededor, del ámbar al rojo, que se enfrían
      const ab = Math.min(1, t / 0.18), a = Math.min(1, (1 - u) * 2); for (let g = 0; g < 3; g++) { const an0 = (g / 3) * 6.2832 + hsh(f.sem, g) * 0.6; for (let k = -1; k <= 1; k++) { const an = an0 + k * 0.13; for (let s = 0; s < 22 * ab; s++) { const rr = 0.6 + s * f.r / 22, x = Math.round(px + Math.cos(an) * rx(rr)), y = Math.round(py + Math.sin(an) * ry(rr)); L.r(x - 1, y + 1, 4, 2, p.o, a * 0.85); L.r(x, y, 3, 1, t < 0.5 && s > 10 * ab ? p.l : s > 7 ? p.c : p.e, a); } } }
      L.pinta(ctx); break; }
    case 'tuercas': { // el tónico de hierro: ocho tuercas en corro que suben y se cierran sobre el pecho, con su chispa al llegar
      const k = Math.min(1, t / (f.d * 0.85)), rr = f.r * (1 - k * 0.8), a = u > 0.88 ? (1 - u) / 0.12 : Math.min(1, t / 0.1); for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 - t * 4, [qx, qy] = aP(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), x = Math.round(qx), y = Math.round(qy - (6 + k * pecho(30)));
        L.r(x - 5, y - 3, 11, 7, p.o, a); L.r(x - 4, y - 3, 9, 6, p.c, a); L.r(x - 4, y - 3, 8, 1, p.l, a); L.r(x - 4, y - 2, 1, 4, p.l, a); L.r(x - 1, y - 1, 3, 2, p.o, a); L.r(x - 3, y + 2, 7, 1, PAL.laton.c, a); if (u > 0.82) { L.r(x - 4, y, 9, 1, '#e8cc80', a * 0.8); L.r(x, y - 4, 1, 9, '#e8cc80', a * 0.8); } }
      L.pinta(ctx); break; }
    case 'icor': { // la panacea negra: el icor que se derrama en hilos por el piso, negro con el brillo verde, que se seca
      const ab = Math.min(1, t / 0.3), a = Math.min(1, (1 - u) * 1.8); for (let g = 0; g < 9; g++) { let an = (g / 9) * 6.2832 + hsh(f.sem, g) * 0.5, rr = 0.3; for (let s = 0; s < 40 * ab; s++) { an += (hsh(g, s + f.sem) - 0.5) * 0.14; rr += f.r / 40 * (0.6 + 0.6 * hsh(s, g)); const x = Math.round(px + Math.cos(an) * rx(rr)), y = Math.round(py + Math.sin(an) * ry(rr)), w = s < 14 ? 3 : s < 28 ? 2 : 1;
        L.r(x - 1, y, w + 2, 2, p.o, a * 0.9); L.r(x, y, w, 1, p.c, a); if (s % 6 === 2) L.r(x, y, 1, 1, p.l, a); } }
      manchaP(ctx, px, py, 0.6 * ab, p.o, a * 0.85, f.sem, 0.3); L.pinta(ctx); break; }
    case 'columna': { // la columna de humo negro que sube del cráter del gran crisol (y del virote del dragón)
      const a = Math.min(1, t / 0.2) * Math.min(1, (1 - u) * 2), n = Math.round(14 * KT()), pts: [number, number, number][] = [];
      for (let i = 0; i < n; i++) { const ph = (t * 0.35 + hsh(i, f.sem)) % 1, zz = 10 + ph * 150 * Math.min(1, t / 0.6 + 0.2), x = Math.round(px + Math.sin(ph * 5 + i) * (6 + ph * 22) * f.r), y = Math.round(py - zz); pts.push([x, y, Math.round(8 + ph * 14 * f.r)]); }
      pts.sort((A, B) => A[1] - B[1]); { let q = 0; for (const [x, y, b] of pts) pegaL(ctx, bocanadaImg(p, b, q++), x, y, a * 0.8); } break; }
    case 'pulso': { const a = (1 - u) * 0.9; aro(L, px, py, f.r * (0.3 + 0.9 * u), Math.max(1, Math.round(3 * (1 - u))), p, a); L.pinta(ctx); break; }
  }
}
function dibPiezas(ctx: CanvasRenderingContext2D, aP: AP, lista: Pz[], t: number) {
  const L = LA, Ls = LB; for (const q of lista) { if (q.t < 0) continue; const [x0, y0] = aP(q.x, q.y), x = Math.round(x0), y = Math.round(y0 - q.z), u = q.t / q.d, a = Math.ceil((q.quieto ? Math.min(1, (q.d - q.t) * 1.5) : q.g <= 0 ? Math.min(1, (1 - u) * 2) : 1) * 4) / 4;
    if (q.suma) { Ls.r(x, y, q.s, q.s, q.c, a); continue; }
    if (q.g <= 0 && q.s >= 3) { L.r(x - 1, y, q.s + 2, q.s - 1, '#08080a', a * 0.4); L.r(x, y - 1, q.s, q.s - 1, q.c, a * 0.85); continue; }
    if (q.g <= 0) { L.r(x - 1, y, q.s + 2, q.s, '#140c06', a * 0.35); L.r(x, y - 1, q.s, q.s, q.c, a); continue; }
    if (q.brilla) { // el vidrio: una esquirla de dos tonos; en el piso destella de a ratos
      const w = q.quieto ? 3 : 2; L.r(x - 1, y - 1, w + 2, 3, '#0c1a20', a * 0.8); L.r(x, y - 1, w, 1, q.c, a); L.r(x, y, w - 1, 1, '#4a7a88', a);
      if (q.quieto && hsh(Math.floor(t * 6), q.x * 7 + q.y) > 0.86) { L.r(x - 1, y - 1, w + 2, 1, '#d4ecf2', a); L.r(x + 1, y - 3, 1, 5, '#c4e2ea', a * 0.8); } continue; }
    if (q.s === 1) { L.r(x, y, 1, 2, q.c, a); continue; }
    L.r(x - 1, y - 1, q.s + 2, q.s + 1, '#120c08', a * 0.8); L.r(x, y - 1, q.s, q.s, q.c, a); }
  L.pinta(ctx); Ls.pinta(ctx, true);
}

// ---------------------------------------------------------------- los proyectiles: los virotes y los frascos
/** De qué es el proyectil: 'frasco', el tipo de virote o null si no es del alquimista. */
function tipoProy(p: any, aunqueMuerto = false): string | null {
  if (!p?.deHeroe || (!aunqueMuerto && !alquimistaViva()) || !mio()) return null;
  if (p.arco) return p.hab && (p.hab.clase === 'alquimista') ? 'frasco' : null;
  if (p.hab) return esAlquimista(p.hab.id) && p.hab.tipo === 'proyectil' ? tipoVirote(p.hab.id) : null;
  if (p.habVivo) return null;
  return p.efecto === 'virote' || p.efecto === 'flecha' ? 'basico' : null;
}
/** Si el proyectil es del alquimista y lo dibuja entero este módulo (los de fuego y los que llevan el cometa de la casa: no). */
export function proyAlquimista(p: any): boolean { const tp = tipoProy(p); if (!tp) return false; return !FUEGO_A.has(p.hab?.id) && p.hab?.id !== 'virote_escarcha' && p.hab?.id !== 'virote_veneno'; }
const desvio = new WeakMap<object, [number, number]>();
const vistoCasa = new WeakMap<object, [number, number, number]>();
/** La estela del frasco: por donde pasó queda la luz de lo que lleva (guardada en casillas: la cámara puede moverse), y un halo alrededor del vidrio. */
const huellas = new WeakMap<object, [number, number, number][]>();
const LUZ_F: Record<string, [string, string]> = { helado: ['#2e6cc8', '#9cd8ff'], rayo: ['#4a30c8', '#c0b0ff'], humo: ['#3a3a44', '#8a8a96'], peste: ['#5a7a18', '#d0f070'], fuego: ['#c83c08', '#ffc050'], racimo: ['#c83c08', '#ffc050'], crisol: ['#d85008', '#ffe080'], mini: ['#c83c08', '#ffb040'] };
function estelaFrasco(ctx: CanvasRenderingContext2D, p: any, x: number, y: number, ft: string) {
  let h = huellas.get(p); if (!h) huellas.set(p, h = []); const z = (p.z ?? 30) * 1.2, u = h[h.length - 1]; if (!u || Math.abs(u[0] - p.x) + Math.abs(u[1] - p.y) + Math.abs(u[2] - z) / 20 > 0.14) h.push([p.x, p.y, z]); if (h.length > 15) h.shift();
  const [c, l] = LUZ_F[ft] ?? LUZ_F.fuego, R0 = (TF[ft]?.R ?? 5) * (ft === 'mini' ? 0.8 : 1.15), a0 = ctx.globalAlpha, op = ctx.globalCompositeOperation, disco = (cx: number, cy: number, r: number) => { for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(Math.max(0, (r + 0.4) ** 2 - yy * yy))); ctx.fillRect(cx - w, cy + yy, w * 2 + 1, 1); } };
  ctx.globalCompositeOperation = ft === 'humo' ? 'source-over' : 'lighter';
  h.forEach(([qx, qy, qz], i) => { const k = (i + 1) / h!.length, dx = qx - p.x, dy = qy - p.y, X = Math.round(x + (dx - dy) * 16), Y = Math.round(y + (dx + dy) * 8 - (qz - z)), r = Math.max(0, Math.round(R0 * 0.85 * k)); ctx.fillStyle = c; ctx.globalAlpha = 0.08 + 0.26 * k * k; disco(X, Y, r); if (k > 0.45) { ctx.fillStyle = l; ctx.globalAlpha = 0.3 * k * k; disco(X, Y, Math.max(0, Math.round(r * 0.5))); } });
  const lat = 1 + 0.12 * Math.sin((p.t ?? 0) * 31); for (const [q, a] of [[2.1, 0.13], [1.6, 0.2], [1.25, 0.26]] as [number, number][]) { ctx.fillStyle = c; ctx.globalAlpha = a; disco(Math.round(x), Math.round(y), Math.round(R0 * q * lat)); }
  ctx.globalAlpha = a0; ctx.globalCompositeOperation = op;
}
export function proyectilAlquimista(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  const tp = tipoProy(p); if (!tp) return false;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; const L = LA;
  try {
    if (tp === 'frasco') { // el frasco que gira en arco: su sombra en el piso, el frasco con su líquido y, el de fuego, su mecha
      const id = p.hab?.id, mini = id === 'bomba_cluster' && p.arco && p.arco.n === 0 && p.arco.T < 0.5, ft = tipoFrasco(id, mini), z = (p.z ?? 30) * 1.2, k = Math.min(1, (p.arco?.t ?? 0) / (p.arco?.T || 0.6));
      const sr = (TF[ft]?.R ?? 5) * (1.2 - Math.min(0.6, z / 160)); for (let yy = -Math.ceil(sr * 0.5); yy <= sr * 0.5; yy++) { const w = Math.round(sr * 1.3 * Math.sqrt(Math.max(0, 1 - (yy / (sr * 0.5 + 0.5)) ** 2))); L.r(Math.round(px) - w, Math.round(py) + yy, w * 2, 1, '#06080a', 0.42); } L.pinta(ctx);
      if (FUEGO_A.has(id)) { vistoCasa.set(p, [Math.round(px), Math.round(py - z), (p.t ?? 0) * (ft === 'crisol' ? 7 : 13)]); return false; } // (el de fuego: lo dibuja encima en su paso del orden, la casa pone lo suyo)
      const giro = (p.t ?? 0) * 13 + (p.x + p.y); if (conFluido()) estelaFrasco(ctx, p, Math.round(px), Math.round(py - z), ft); pega(ctx, frascoImg(ft, giro, ft === 'mini' ? 1.25 : 1.5), Math.round(px), Math.round(py - z), 1);
      if (ft === 'rayo' && hsh(Math.floor((p.t ?? 0) * 18), 3) > 0.45) { const x = Math.round(px), y = Math.round(py - z); rayoPx(L, x - 4, y + 1, x + 3, y - 3, Math.floor((p.t ?? 0) * 30), PAL.rayo, 0.9, 0); L.pinta(ctx); }
      void k; return true; }
    const T = TV[tp] ?? TV.basico, e = ESC_V[tp] ?? 1.35, ang = angPant(p.vx, p.vy), kk = 1 - Math.min(1, (p.t ?? 0) / 0.16), s = kk * kk * (3 - 2 * kk), zb = modoB() ? 10 : 0;
    let d = desvio.get(p); if (!d) { const mn = manoAhora(), h = jRef?.heroe; d = [0, 0]; if (mn && h && jRef && jRef.t - mn.t < 0.15 && (p.t ?? 0) < 0.07 && Math.hypot(p.x - h.x, p.y - h.y) < 1.2) { d = [mn.x - Math.cos(ang) * T.L * 0.3 * e - px, mn.y - Math.sin(ang) * T.L * 0.3 * e - (py - zb - 34)]; if (Math.hypot(d[0], d[1]) > 120) d = [0, 0]; } desvio.set(p, d); }
    const x = Math.round(px + d[0] * s), y = Math.round(py - zb * (1 - s) + d[1] * s - 34);
    if (COMETA_A.has(p.hab?.id) && FUEGO_A.has(p.hab?.id)) { vistoCasa.set(p, [x, y, ang]); return false; } // (los de fuego: el cometa de la casa y lo suyo enteros; el virote va encima en itemsAlquimista)
    if (COMETA_A.has(p.hab?.id)) { const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; cometa(ctx, p, px, py, 1 / 60); ctx.globalCompositeOperation = op; } // (el de escarcha y el envenenado: el cometa de Doom de la casa tal cual, sin la lanza horneada gigante que pasaba por encima del héroe)
    estela(ctx, p, tp, x, y, ang); pega(ctx, viroteImg(tp, ang, e), x, y, 1);
    if (tp === 'cobre') { const tic = Math.floor((p.t ?? 0) * 26), ca = Math.cos(ang), sa = Math.sin(ang); for (let i = 0; i < 3; i++) { let xx = x + ca * (hsh(i, tic) * 2 - 1) * 14, yy = y + sa * (hsh(i, tic) * 2 - 1) * 14; for (let s2 = 0; s2 < 6; s2++) { xx += (hsh(s2 + i, tic) - 0.5) * 5; yy += (hsh(tic, s2 + i) - 0.5) * 5 - 0.5; L.r(xx, yy, 1, 1, s2 < 2 ? PAL.cobre.l : PAL.cobre.c, 0.95); } } L.pinta(ctx); }
    return true;
  } finally { ctx.restore(); }
}
/** La estela de pixel detrás de cada virote. */
function estela(ctx: CanvasRenderingContext2D, p: any, tp: string, x: number, y: number, ang: number) {
  const L = LA, ca = Math.cos(ang), sa = Math.sin(ang), T = TV[tp] ?? TV.basico, cola = Math.min(1, (p.t ?? 0) / 0.12), atras = T.L / 2 * (ESC_V[tp] ?? 1.35);
  const n = Math.round((tp === 'perforante' ? 46 : tp === 'lastre' ? 26 : tp === 'cobre' ? 30 : 22) * cola), c0 = tp === 'perforante' ? '#d0d4dc' : tp === 'cobre' ? '#7a9ae0' : tp === 'lastre' ? '#8a7a62' : '#d8c8a8', gr = tp === 'perforante' || tp === 'lastre' ? 2 : 1;
  for (let q = 0; q < n; q++) { const dd = atras + q, al = (1 - q / Math.max(1, n)); L.r(x - ca * dd - 1, y - sa * dd + 1, gr + 2, gr, '#1a140c', al * 0.45); L.r(x - ca * dd, y - sa * dd, gr, gr, c0, al * 0.75); if (q % 3 === 0 && tp === 'perforante') { L.r(x - ca * dd - sa * 3, y - sa * dd + ca * 3, 1, 1, c0, al * 0.45); L.r(x - ca * dd + sa * 3, y - sa * dd - ca * 3, 1, 1, c0, al * 0.45); } }
  if (tp === 'lastre') for (let r2 = 0; r2 < 2; r2++) { const dd = atras + 6 + r2 * 9 + ((p.t ?? 0) * 70) % 9; for (let q = -4; q <= 4; q++) L.r(x - ca * dd - sa * q, y - sa * dd + ca * q * 0.6, 1, 1, '#a89878', 0.35 * cola); }
  L.pinta(ctx);
}

/** Todo lo del alquimista en el orden del mundo. */
export function itemsAlquimista(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!alquimistaViva() || !mio()) return [];
  const out: Item[] = [], tt = j.t;
  // los virotes y los frascos de fuego (y los que llevan el cometa de la casa): encima de lo que pinta la casa justo antes
  for (const p of j.proyectiles as any[]) { const tp = tipoProy(p); if (!tp || proyAlquimista(p)) continue; const pp = p, tq = tp; out.push({ ax: p.x, ay: p.y, caja: CAJA_TIRO, prof: p.x + p.y + 0.075, draw: () => { const v = vistoCasa.get(pp); if (!v) return; ctx.save(); ctx.imageSmoothingEnabled = false;
    if (tq === 'frasco') { const id = pp.hab?.id, mini = id === 'bomba_cluster' && pp.arco && pp.arco.n === 0 && pp.arco.T < 0.5, ft = tipoFrasco(id, mini); if (conFluido()) estelaFrasco(ctx, pp, v[0], v[1], ft); pega(ctx, frascoImg(ft, v[2] + pp.x + pp.y, ft === 'mini' ? 1.25 : ft === 'crisol' ? 1.6 : 1.45), v[0], v[1], 1); }
    else pega(ctx, viroteImg(tq, v[2], ESC_V[tq] ?? 1.4), v[0], v[1], 1);
    ctx.restore(); } }); }
  for (const f of fxs) { if (f.t < 0) continue; const fxp = f.x + f.y;
    const plano = f.k === 'quemado' || f.k === 'grietas' || f.k === 'onda' || f.k === 'escarcha' || f.k === 'charco' || f.k === 'surco' || f.k === 'garras' || f.k === 'icor' || f.k === 'pulso';
    if (f.k === 'frascos') { out.push({ que: f.k, mo: 'alquimista', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: 1, lado: -1 }, prof: fxp - 0.05, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'alquimista', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: 1, lado: 1 }, prof: fxp + 0.5, draw: () => dibFx(ctx, f, aP, j, 2) }); continue; }
    const prof = plano ? -1e6 + fxp + (f.k === 'quemado' ? 0.4 : f.k === 'charco' ? 0.42 : 0.5) : f.k === 'clavado' ? (f.m ? f.m.x + f.m.y + 0.02 : fxp) : fxp + (f.k === 'estrella' || f.k === 'golpe' || f.k === 'rayo' || f.k === 'raya' ? 1.2 : f.k === 'nube' || f.k === 'lluvia' || f.k === 'columna' ? 0.6 : f.k === 'tuercas' ? 0.3 : 0.1);
    out.push({ que: f.k, mo: 'alquimista', caja: CJ[f.k], ax: f.x, ay: f.y, prof, draw: () => dibFx(ctx, f, aP, j) }); }
  // la torreta de relojería (la de la casa no se pinta con el alquimista: render/presencias.ts)
  for (const tr of j.torretas as any[]) if ((tr.hab ?? 'torreta') === 'torreta') { const tq = tr; out.push({ ax: tr.x, ay: tr.y, prof: tr.x + tr.y, draw: () => torreta(ctx, j, tq, aP) }); }
  // las mejoras que duran
  { const h = j.heroe as any, b = h.buffs ?? {}, hp = h.x + h.y;
    if (b.tonico_hierro && b.tonico_hierro.t < 9000) out.push({ prof: -1e6 + hp + 0.44, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; const L = LA, a = 0.55; aro(L, Math.round(x0), Math.round(y0), 0.95, 1, PAL.hierro, a * 0.8);
      for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + tt * 0.8, x = Math.round(x0 + Math.cos(an) * rx(0.95)), y = Math.round(y0 + Math.sin(an) * ry(0.95)); L.r(x - 2, y - 1, 5, 3, PAL.hierro.o, a); L.r(x - 1, y - 1, 3, 2, PAL.hierro.c, a); L.r(x - 1, y - 1, 2, 1, PAL.hierro.l, a); } L.pinta(ctx); ctx.restore(); } });
    if (b.elixir && b.elixir.t < 9000) { const ph = (tt % 1.4) / 1.4; out.push({ prof: -1e6 + hp + 0.44, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; aro(LA, Math.round(x0), Math.round(y0), 0.5 + ph * 0.8, Math.max(1, Math.round(2 * (1 - ph))), PAL.bestia, (1 - ph) * 0.6); LA.pinta(ctx); ctx.restore(); } }); }
    if (b.panacea_negra && b.panacea_negra.t < 9000) out.push({ prof: -1e6 + hp + 0.43, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; manchaP(ctx, Math.round(x0), Math.round(y0), 0.75 + 0.06 * Math.sin(tt * 3), PAL.icor.o, 0.6, 3, 0.3); manchaP(ctx, Math.round(x0), Math.round(y0), 0.4, PAL.icor.c, 0.4 + 0.15 * Math.sin(tt * 4), 5, 0.35); ctx.restore(); } });
    for (const [m] of cura) { const mm = m; out.push({ prof: -1e6 + m.x + m.y + 0.43, draw: () => { const [x0, y0] = aP(mm.x, mm.y); ctx.save(); ctx.imageSmoothingEnabled = false; manchaP(ctx, Math.round(x0), Math.round(y0) + 1, 0.5, PAL.miasma.o, 0.55, 7, 0.35); manchaP(ctx, Math.round(x0), Math.round(y0), 0.34, PAL.miasma.c, 0.55, 9, 0.35); ctx.restore(); } }); } }
  // las piezas en franjas de media casilla
  if (pzs.length) { const cub = new Map<number, Pz[]>(), fino = !poderesEncima(); // (6 dic: con `fino`, cubetas de media casilla y a lo ancho, cada una con su ancla: bajo_lo_alto.ts)
    for (const q of pzs) { if (q.t < 0) continue; const k = fino ? Math.round((q.x + q.y) * 2) * 1000 + Math.round((q.x - q.y) * 0.4) : Math.round(q.x + q.y); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
    for (const [k, v] of cub) out.push({ ...(fino ? { ax: v[0].x, ay: v[0].y, prof: Math.round((v[0].x + v[0].y) * 2) / 2 + 0.15 } : { prof: k + 0.15 }), draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; dibPiezas(ctx, aP, v, tt); ctx.restore(); } }); }
  const w = window as any; if (w.__medirAlquimista) { w.__alquimistaMs ??= { ms: 0, cuadros: 0 }; w.__alquimistaMs.cuadros++; for (const it of out) { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); w.__alquimistaMs.ms += performance.now() - t0; }; } }
  return out;
}

/** La torreta de relojería: tres patas de hierro con pie de latón, la caldera de latón con sus fajas, el manómetro y la chimenea que echa
 *  vapor, la rueda dentada que gira y encima la ballesta que apunta, retrocede al tirar y vuelve a cargar su virote. */
function torreta(ctx: CanvasRenderingContext2D, j: Juego, tr: any, aP: AP) {
  const [x0, y0] = aP(tr.x, tr.y), px = Math.round(x0), py = Math.round(y0), L = LA, nace = Math.min(1, tr.t / 0.3), vida = (tr.dur ?? 15) - tr.t, se = vida < 0.4 ? Math.max(0, vida / 0.4) : 1, k = nace * se;
  if (k <= 0.02) return; const ang = tr.ang ?? 0.6, [sx, sy] = enPant(Math.cos(ang), Math.sin(ang)), ret = tr.tiro !== undefined ? Math.max(0, 1 - (j.t - tr.tiro) / 0.14) : 0, al = Math.round(22 * k), H = PAL.hierro, B = PAL.laton;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let yy = -2; yy <= 2; yy++) { const w = Math.round(17 * Math.sqrt(1 - (yy / 2.6) ** 2)); L.r(px - w, py + yy, w * 2, 1, '#000000', 0.32); }
  for (const [dx, dy] of [[-14, 2], [14, 2], [1, 6]]) { for (let i = 0; i <= al; i++) { const f = i / Math.max(1, al), x = Math.round(px + dx * (1 - f) * k), y = Math.round(py + dy * (1 - f) - i); L.r(x - 1, y, 3, 1, H.o, 1); L.r(x, y, 1, 1, i % 4 === 0 ? H.l : H.c, 1); } L.r(px + dx * k - 2, py + dy, 4, 2, B.e, 1); L.r(px + dx * k - 1, py + dy, 2, 1, B.l, 1); }
  // la caldera
  const bx = px - Math.round(sx * ret * 3), by = py - al - 10 - Math.round(sy * ret * 2);
  for (let yy = -10; yy <= 9; yy++) { const w = Math.round(13 * Math.sqrt(Math.max(0, 1 - (yy / 10.5) ** 2))) + 1; L.r(bx - w - 1, by + yy, w * 2 + 2, 1, B.o, 1); L.r(bx - w, by + yy, w * 2, 1, yy === -4 || yy === 4 ? B.e : yy < -6 ? B.l : yy > 5 ? B.e : B.c, 1); if (yy > -7 && yy < 5) L.r(bx - w, by + yy, 2, 1, B.l, 1); }
  for (const [rx0, ry0] of [[-9, -4], [9, -4], [-9, 4], [9, 4], [-3, -4], [3, -4]]) L.r(bx + rx0, by + ry0, 1, 1, '#f0dca0', 1);
  L.r(bx - 3, by - 2, 7, 6, '#1a1006', 1); L.r(bx - 2, by - 1, 5, 4, '#d8d0b8', 1); L.r(bx, by + Math.round(Math.sin(j.t * 3)), 1, 1, '#a01a10', 1); // el manómetro
  L.r(bx - 10, by - 17, 4, 9, H.o, 1); L.r(bx - 9, by - 17, 2, 9, H.c, 1); L.r(bx - 11, by - 18, 6, 2, H.o, 1); // la chimenea
  // la rueda dentada del costado, que gira
  { const gx = bx + 12, gy = by + 2, gr = 6; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832 + j.t * 5, tx = Math.round(gx + Math.cos(a) * (gr + 1)), ty = Math.round(gy + Math.sin(a) * (gr + 1) * 0.8); L.r(tx - 1, ty - 1, 2, 2, B.o, 1); L.r(tx - 1, ty - 1, 1, 1, B.c, 1); } for (let yy = -3; yy <= 3; yy++) { const w = Math.round(gr * Math.sqrt(1 - (yy / 3.5) ** 2)); L.r(gx - w, gy + yy, w * 2, 1, yy < 0 ? B.c : B.e, 1); } L.r(gx - 1, gy - 1, 2, 2, B.o, 1); }
  // la ballesta de arriba: el riel hacia el blanco, los brazos curvos y la cuerda, y el virote cargado
  const cx = bx, cy = by - 11, nx = -sy, ny = sx, ax = cx + Math.round(sx * 11), ay = cy + Math.round(sy * 11);
  for (let i = -6; i <= 18; i++) { L.r(Math.round(cx + sx * i) - 1, Math.round(cy + sy * i), 4, 3, '#1a0e06', 1); L.r(Math.round(cx + sx * i), Math.round(cy + sy * i), 2, 1, '#8a6038', 1); }
  const tens = ret > 0 ? 1.5 : 4; for (let i = -14; i <= 14; i++) { const cur = (i * i) / 44, xx = Math.round(ax + nx * i - sx * cur), yy = Math.round(ay + ny * i * 0.8 - sy * cur); L.r(xx - 1, yy - 1, 4, 4, H.o, 1); L.r(xx, yy, 2, 1, Math.abs(i) > 11 ? B.l : H.c, 1); const f = 1 - Math.abs(i) / 14; L.r(Math.round(ax + nx * i - sx * (3 + tens * f)), Math.round(ay + ny * i * 0.8 - sy * (3 + tens * f)), 1, 1, '#c8c0a8', 0.9); }
  L.pinta(ctx);
  if (ret <= 0.2) pega(ctx, viroteImg('basico', Math.atan2(sy, sx), 1.35), Math.round(cx + sx * 8), Math.round(cy + sy * 8), 1);
  ctx.restore();
}
/** Las luces del alquimista: contenidas (la tormenta violeta, el hielo, el cobre, el destilado); las del fuego, las de la casa. */
export function lucesAlquimista(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!alquimistaViva() || !mio()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'rayo' && f.t < 0.2) { const [qx, qy] = aP(f.x2!, f.y2!); out.push({ x: qx, y: qy, h: 12, r: 60 * f.s, c: f.p.rgb, k: 0.3 * (1 - u) }); }
    else if (f.k === 'estatica') out.push({ x: px, y: py, h: 10, r: 50 + f.r * 18, c: f.p.rgb, k: 0.3 * (1 - u) });
    else if (f.k === 'estrella' && f.p !== PAL.madera && f.p !== PAL.acero) out.push({ x: px, y: py, h: f.z, r: 50, c: f.p.rgb, k: 0.3 * (1 - u) });
    else if (f.k === 'cristales' && f.t < 0.8) out.push({ x: px, y: py, h: 12, r: 50, c: PAL.frio.rgb, k: 0.22 * (1 - f.t / 0.8) });
    else if (f.k === 'frascos') out.push({ x: px, y: py, h: 40, r: 60, c: PAL.ambar.rgb, k: 0.28 * (1 - u) });
    else if (f.k === 'charco' && f.p === PAL.acido && f.id === 'acido') out.push({ x: px, y: py, h: 6, r: 40 + f.r * 20, c: PAL.acido.rgb, k: 0.14 * (1 - u) });
    else if (f.k === 'pulso' && f.p === PAL.bestia) out.push({ x: px, y: py, h: 10, r: 70, c: PAL.bestia.rgb, k: 0.3 * (1 - u) }); }
  for (const p of j.proyectiles as any[]) { if (!proyAlquimista(p)) continue; const tp = tipoProy(p), [px, py] = aP(p.x, p.y);
    if (tp === 'cobre') out.push({ x: px, y: py, h: 36, r: 36, c: PAL.cobre.rgb, k: 0.24 });
    else if (tp === 'frasco') { const ft = tipoFrasco(p.hab?.id); if (ft === 'rayo') out.push({ x: px, y: py, h: (p.z ?? 30) * 1.2, r: 34, c: PAL.rayo.rgb, k: 0.24 }); else if (ft === 'helado') out.push({ x: px, y: py, h: (p.z ?? 30) * 1.2, r: 28, c: PAL.frio.rgb, k: 0.14 }); } }
  return out.slice(0, 16);
}
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; pzs.length = 0; cura.clear(); pendientes.length = 0; diferidos.length = 0; });
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__alquimistaPrueba = { fxs, pzs,  fx, PAL, viroteImg, frascoImg, frio, tormenta, fuegoEncima };
void grietasDe; void Lote; void C_VENENO;
