// Los poderes del druida rehechos (6 dic 2026, en el modo B). Como los del templario, la arcanista, el nigromante, la cazadora y el
// monje: cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo claro), lo que
// queda en el piso un rato y su luz en luces.ts. Tres materias, una por rama:
// - Bestias: las fauces que se cierran (Mordida, el lobo), las cuatro garras con su surco en el piso (Zarpazo, el oso), la luna de
//   plata y los aullidos (Piel de lobo, Llamar lobos, Frenesí de la luna), la pisada que raja el piso (Piel de oso, Oso espíritu) y
//   la cabeza del oso del primer bosque que ruge sobre el héroe (Rugido primigenio). Los cuervos dejan su remolino de plumas.
// - Tormenta: el aliento helado en volutas con su cristal, la nube negra que suelta granizo de verdad (las piedras caen, rebotan y
//   quedan), los rayos que bajan de su nube (Trueno del valle), el remolino de polvo con sus bandas y lo que levanta, la galerna de
//   nieve que gira alrededor y la grieta de la tierra que escupe fuego. **El fuego de Doom de la casa se queda entero con su brillo**
//   (la Grieta ardiente y la Ira de la estación): lo de este módulo va encima, la roca que cae y la grieta.
// - Raíces: las lanzas de raíz que brotan del piso (corteza, nudos, espinas, terrones), las raíces que se enroscan en los pies de los
//   atrapados, la raíz madre que sale y se hunde en arco, la zarza que gira, las esporas del corro, las placas de corteza que se le
//   cierran al héroe, el espíritu del roble detrás de él y el bosque que despierta.
// `__druidaVieja` vuelve a todo lo de antes. Solo es dibujo, luz y sonido: daño, alcance, tiempos y la partida no cambian.
import { colorDePaletas, fluidoDe, nubarron, llamasListas, pintaFx, cuadroLazo, bolaEn, polvoEn, nubeEn, sitioFx } from './llamas';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { cajasDe, type Caja, poderesEncima } from './bajo_lo_alto';
import { hayRaices, raizViva, raizArco, placaCorteza, lajaRoca } from './raices';
import { hayHielo, escarchaPiso, puaHielo } from './hielo';
import { conFormaLuz, lunaDeLuz, pintaLuz } from './forma_luz';
import { ondaAire, hayAire } from './aire';
import { hayPilaresDeSello, selloVivo } from './sello_vivo';
import { hayBestias, mordisco, garraDeLuz, osoDeLuz, dibRoble, loboCorre } from './bestias_luz';
import { spriteAve } from './presencias';
import { coronaEn } from './corona';
import { Lote, aro, grietasDe, pintaGrietas, pega, pintaMat, type Pal, type Grieta } from './templario';
import { prender } from './fuego_especial';
import { HABILIDADES } from '../datos/clases';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('druida'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const druidaVivo = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__druidaVieja; };
const HABS_D = new Set(['invocar_lobo', 'forma_lobo', 'cuervos', 'mordida_rabiosa', 'forma_oso', 'oso_espiritu', 'zarpazo_oso', 'frenesi_luna', 'rugido_primigenio',
  'rafaga_artica', 'relampago_canada', 'granizada', 'fisura', 'tornado', 'trueno_valle', 'huracan', 'ira_estacion',
  'enredadera', 'zarzas', 'piel_corteza', 'lanzas_raiz', 'corro_hongos', 'roble_sabio', 'raiz_madre', 'despertar_bosque']);
export const esDruida = (hab: string | undefined) => !!hab && HABS_D.has(hab);
// (los de fuego: el fuego de Doom de la casa y su brillo sumado se quedan enteros; lo de este módulo va encima)
const FUEGO_D = new Set(['fisura', 'ira_estacion']);
const PROY_D = new Set(['rafaga_artica', 'zarzas', 'tornado']);
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
const mio = () => jRef?.heroe?.d?.clase === 'druida';
export const heroeDruida = () => druidaVivo() && mio();
(globalThis as any).__heroeDruida = heroeDruida;

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
// (ningún filo pasa de 222 en su canal más bajo, salvo lo del fuego: se lee claro sin contar como blanco)
const PAL: Record<string, Pal> = {
  bosque: { o: '#08180a', c: '#3c8a2c', l: '#a6d47a', e: '#1c4a16', rgb: [110, 210, 110] },
  corteza: { o: '#140c04', c: '#6c4a28', l: '#ae8a5c', e: '#3a2614', rgb: [190, 150, 90] },
  tierra: { o: '#160f08', c: '#7a6248', l: '#bea078', e: '#4a3a28', rgb: [190, 160, 120] },
  luna: { o: '#10141e', c: '#8090aa', l: '#cdd6e6', e: '#46506a', rgb: [180, 200, 235] },
  sangre: { o: '#220303', c: '#9a1010', l: '#de4a3a', e: '#560808', rgb: [220, 60, 50] },
  diente: { o: '#1c140c', c: '#c4b490', l: '#e2d6b6', e: '#7a6c52', rgb: [230, 215, 180] },
  oso: { o: '#160e06', c: '#86602e', l: '#c89c5e', e: '#4a3418', rgb: [210, 160, 90] },
  primal: { o: '#0e1406', c: '#7a8a2a', l: '#cad27a', e: '#3e4a14', rgb: [200, 210, 110] },
  frio: { o: '#0c1a2c', c: '#5a9ccc', l: '#c2e0f2', e: '#2a5682', rgb: [140, 200, 255] },
  nieve: { o: '#1a2632', c: '#9ab6c8', l: '#d6e2ea', e: '#5a7484', rgb: [200, 225, 240] },
  rayo: { o: '#0a1236', c: '#3a5ad8', l: '#9ab4ff', e: '#1a2a86', rgb: [90, 130, 255] },
  nube: { o: '#0a0c12', c: '#2e3442', l: '#5e6678', e: '#1a1e28', rgb: [90, 100, 120] },
  veneno: { o: '#0a1604', c: '#5a9a20', l: '#b4dc5e', e: '#2a5010', rgb: [140, 220, 80] },
  espora: { o: '#121c06', c: '#8aaa3a', l: '#cce086', e: '#4a6018', rgb: [190, 220, 110] },
  polvo: { o: '#1a140c', c: '#8c7a5e', l: '#c2ac86', e: '#5a4c38', rgb: [200, 180, 140] },
  fuego: { o: '#3a0a04', c: '#e0500e', l: '#ffcc66', e: '#ff8a1c', rgb: [255, 120, 30] },
  lava: { o: '#1a0804', c: '#a8200a', l: '#ff9a30', e: '#5a1006', rgb: [255, 90, 20] },
  basalto: { o: '#0a0806', c: '#2e2620', l: '#5e5044', e: '#1a1410', rgb: [90, 70, 60] },
  garra: { o: '#1a0404', c: '#a81c18', l: '#e4c8a0', e: '#5a0a08', rgb: [230, 80, 60] },
  lunaS: { o: '#4a5672', c: '#8a9ab4', l: '#cfd8e8', e: '#6a7894', rgb: [180, 200, 235] },
  raja: { o: '#120a04', c: '#3a2414', l: '#8a6a48', e: '#24160c', rgb: [150, 110, 70] },
  espiritu: { o: '#081006', c: '#3e5a24', l: '#9cbc6c', e: '#22341a', rgb: [170, 210, 120] },
  remolino: { o: '#120c06', c: '#6a5a44', l: '#bca886', e: '#3a2e22', rgb: [190, 170, 130] },
  piedra: { o: '#120e0a', c: '#6e6254', l: '#ae9e84', e: '#463c32', rgb: [180, 160, 130] },
  pluma: { o: '#04040a', c: '#1e1e2a', l: '#5a5a70', e: '#121218', rgb: [60, 60, 80] },
};
const C_TIERRA = ['#7a6248', '#5a4632', '#9a8060', '#3e3022'], C_HOJA = ['#3c8a2c', '#6aa83c', '#2a5a1c', '#9ab44a', '#7a5a22'], C_CORTEZA = ['#6c4a28', '#4a321a', '#8a6a40', '#2e2010'];
const C_FRIO = ['#c2e0f2', '#8ac0e4', '#5a9ccc', '#c4dcee'], C_SANGRE = ['#9a1010', '#6a0808', '#c02020', '#4a0606'], C_LUNA = ['#cdd6e6', '#a8b4cc', '#8090aa'];
const C_ESPORA = ['#cce086', '#8aaa3a', '#b4dc5e', '#e0d48a'], C_PLUMA = ['#1e1e2a', '#2e2e3e', '#0c0c14', '#4a4a5e'], C_BASALTO = ['#2e2620', '#3e3630', '#1a1612', '#5a4e44'], C_BRASA = ['#ffcc66', '#ff8a1c', '#e0500e', '#a8200a'];
const LA = new Lote();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const rx = (r: number) => r * 22.6, ry = (r: number) => r * 11.3;
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));
void altoCuerpo;
const enPant = (ux: number, uy: number): [number, number] => { const x = ux - uy, y = (ux + uy) / 2, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const angPant = (ux: number, uy: number) => { const [sx, sy] = enPant(ux, uy); return Math.atan2(sy, sx); };

// la carga en la mano (render/peso_poder.ts): el color hondo de cada poder; los de fuego, como siempre
const TINTE: Record<string, RGB> = { fisico: [150, 110, 60], frio: [80, 150, 210], rayo: [70, 110, 240], veneno: [80, 150, 40], luz: [90, 170, 70] };
(globalThis as any).__tinteDruida = (j: any, hab: string | undefined, col: RGB | null) => { if (!druidaVivo() || j?.heroe?.d?.clase !== 'druida' || !hab || FUEGO_D.has(hab) || !esDruida(hab)) return false;
  if (col) { const c = TINTE[HAB.get(hab)?.elem ?? 'fisico'] ?? TINTE.fisico; col[0] = c[0]; col[1] = c[1]; col[2] = c[2]; } return true; };

// ---------------------------------------------------------------- formas de pixel que giran (armadas una vez por rumbo y tamaño)
// 0 nada, 1 cuerpo oscuro, 2 color, 3 filo claro, 4 el emblema, 5 el color en sombra
type FnForma = (u: number, v: number) => number;
const linea = (u: number, v: number, u0: number, v0: number, u1: number, v1: number) => { const du = u1 - u0, dv = v1 - v0, l2 = du * du + dv * dv, k = Math.max(0, Math.min(1, ((u - u0) * du + (v - v0) * dv) / l2)); return Math.hypot(u - u0 - du * k, v - v0 - dv * k); };
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // la zarza: un ovillo de tallos con espinas que salen, una hoja y el nudo del medio
  zarza: { R: 11, f: (u, v) => { const d = Math.hypot(u, v), an = Math.atan2(v, u);
    if (d < 6.2) { const anillo = Math.abs(Math.sin(an * 3 + d * 0.9)); if (d < 2) return 4; if (anillo < 0.28) return 1; return (u < -1 && v < 0) ? 3 : anillo > 0.8 ? 5 : 2; }
    for (let k = 0; k < 7; k++) { const a = k * 0.8976 + 0.3, ca = Math.cos(a), sa = Math.sin(a), l = u * ca + v * sa, w = Math.abs(-u * sa + v * ca); if (l > 5.5 && l < 10 && w < (10 - l) * 0.32) return l > 8.5 ? 3 : 2; }
    return 0; } },
  // el cristal del aliento helado: un rombo largo con su veta
  cristal: { R: 9, f: (u, v) => { const a = Math.abs(u) / 8 + Math.abs(v) / 3.2; if (a > 1) return 0; if (Math.abs(v) < 0.5 && u > -5) return 3; return v < 0 ? 3 : a > 0.75 ? 5 : 2; } },
  // la roca de la Ira: basalto en lajas con las grietas al rojo (el emblema es la lava)
  roca: { R: 14, f: (u, v) => { const an = Math.atan2(v, u), r = 9.5 + 1.6 * Math.sin(an * 3 + 1) + 1.1 * Math.sin(an * 5); const d = Math.hypot(u, v); if (d > r) return 0;
    if (Math.abs(Math.sin(an * 2.2 + d * 0.55)) < 0.12 && d > 2) return 4; if (Math.abs(u * 0.6 - v + 1.5) < 0.6 && d < r - 1.5) return 4; return (u < -2 && v < 1) ? 3 : d > r - 1.6 ? 5 : 2; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = PAL.bosque.l) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s; if (sprites.size > 600) sprites.clear();
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
// las de frente (no giran): la cabeza del oso del primer bosque, el espíritu del roble, la luna, la huella
const FRENTE: Record<string, { w: number; h: number; f: (x: number, y: number) => number }> = {
  // la cabeza del oso que ruge, de frente: las orejas redondas, la frente, los ojos que arden, el hocico claro y las fauces abiertas
  oso: { w: 64, h: 60, f: (x, y) => { const a = Math.abs(x);
    // (de frente y con el ceño: la frente ancha que se angosta al hocico, las orejas chicas, los ojos rasgados que arden, las fauces abiertas)
    if (Math.hypot(a - 18, y - 6) < 5) return Math.hypot(a - 18, y - 6.5) < 2.4 ? 1 : (x < 0 ? 3 : 2);
    const ancho = y < 10 ? 16 + y * 0.6 : y < 28 ? 22 - (y - 10) * 0.05 + (y > 22 ? Math.abs(Math.sin(y * 1.9)) * 4 : 0) : y < 38 ? 21 - (y - 28) * 0.9 : 12 - (y - 38) * 0.15;
    if (y < 3 || y > 56 || a > ancho) return 0;
    // la boca abierta: el hueco oscuro y los colmillos
    if (y > 37 && a < 9.5 - (y > 50 ? (y - 50) * 0.8 : 0)) { if (a > 5.4 && a < 7.4 && y < 46 - (a - 5.4)) return 3; if (a > 3.4 && a < 5 && y > 47 + (a - 3.4) * 0.8) return 3; if (y < 39) return 2; return 1; }
    if (y > 50) return x < 0 ? 3 : 5;
    // el ceño: una V oscura que baja al medio, los ojos rasgados debajo
    if (Math.abs(y - (16 + a * 0.28)) < 1.2 && a < 15) return 1;
    if (a > 5 && a < 12.5 && Math.abs(y - (20.5 + (12.5 - a) * 0.25)) < 1.1) return 4;
    // el lomo del hocico y la trufa
    if (Math.hypot(x, (y - 33) * 1.2) < 3.4) return 1;
    if (a < 5 && y > 19 && y < 31) return 3;
    if (a > ancho - 1.6) return y < 14 ? 3 : 5;
    if (y > 26 && (Math.round(x * 0.8 + y) % 5 === 0)) return 5;
    return x < -4 ? 3 : x > 6 ? 5 : 2; } },
  // el espíritu del roble: el tronco con la cara (dos ojos y la boca), dos ramas como brazos y la copa en bultos de hojas
  roble: { w: 76, h: 104, f: (x, y) => { const a = Math.abs(x);
    for (const [cx, cy, r] of [[0, 18, 17], [-20, 28, 13], [20, 28, 13], [-12, 10, 11], [13, 9, 11], [0, 36, 10]] as [number, number, number][]) { const d = Math.hypot(x - cx, y - cy); if (d < r) { const k = Math.sin(x * 0.9 + y * 0.7) + Math.sin(x * 0.4 - y * 1.1); return d > r - 1.6 ? (y < cy ? 3 : 1) : k > 1.1 ? 3 : k < -0.9 ? 5 : 4; } }
    if (linea(a, y, 6, 58, 27, 40) < 2.6) return linea(a, y, 6, 58, 27, 40) < 1 ? 3 : 2;
    if (y >= 40 && y <= 104) { const w = 9 + Math.max(0, y - 88) * 0.9 + Math.sin(y * 0.3) * 0.8; if (a > w) return 0;
      if (y > 52 && y < 60 && Math.hypot(a - 4, y - 56) < 2.4) return 4; if (y > 66 && y < 72 && a < 4 - (y - 66) * 0.2) return 1;
      if (Math.abs(((x + y * 0.15) % 4 + 4) % 4) < 0.9) return 5; return x < -w + 2 ? 3 : x > w - 2 ? 5 : 2; } return 0; } },
  // la luna de plata: el disco con sus mares y el canto
  luna: { w: 40, h: 40, f: (x, y) => { const d = Math.hypot(x, y - 18); if (d > 17) return 0; if (d > 15.6) return 1;
    for (const [cx, cy, r] of [[-5, 13, 4.2], [6, 22, 3.4], [-2, 26, 2.4], [8, 11, 2]] as [number, number, number][]) if (Math.hypot(x - cx, y - cy) < r) return 5;
    return x + y * 0.4 < -4 ? 3 : 2; } },
};
function spriteFrente(nom: string, esc: number, p: Pal, emb = PAL.bosque.l) {
  const ek = Math.round(esc * 4) / 4, lz = conFormaLuz() && nom !== 'luna', M = lz ? 8 : 2, k = `F|${nom}|${ek}|${p.c}|${emb}|${lz}`;
  let s = sprites.get(k); if (s) return s;
  const F = FRENTE[nom], W = Math.ceil(F.w * ek) + M * 2, H = Math.ceil(F.h * ek) + M * 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!, mat = new Uint8Array(W * H);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) mat[py * W + px] = F.f((px - W / 2 + 0.5) / ek, (py - M + 0.5) / ek);
  if (lz) pintaLuz(x, mat, W, H, nom === 'oso' ? 'oro' : 'verde', { aire: 7, calor: 0.3, llama: [0, -1], fase: 1 }); else pintaMat(x, mat, W, H, p, emb); s = { c, ox: W / 2, oy: H - M }; sprites.set(k, s); return s;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'arbol' | 'estrella' | 'onda' | 'grietas' | 'quemado' | 'polvo' | 'escarcha' | 'cristales' | 'rayo' | 'zarpa' | 'surco' | 'fauces' | 'luna' | 'aullido'
  | 'huellas' | 'raices' | 'enreda' | 'esporas' | 'nube' | 'falla' | 'roca' | 'crater' | 'corteza' | 'cabeza' | 'tentaculo' | 'sello' | 'remolino' | 'lluvia' | 'hilos' | 'parvada' | 'corre';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; ang?: number; x2?: number; y2?: number; z2?: number;
  g?: Grieta[]; m?: any; pts?: number[][]; id?: string; sigue?: boolean; n?: number; hecho?: boolean }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 70 : 140);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { bosque: 'hoja', corteza: 'tierra', tierra: 'tierra', polvo: 'tierra', sangre: 'sangre', oso: 'tierra', primal: 'tierra', frio: 'frio', nieve: 'nieve', rayo: 'rayo', veneno: 'veneno', espora: 'veneno', fuego: 'fuego', lava: 'fuego', basalto: 'ceniza', espiritu: 'hoja', remolino: 'tierra', piedra: 'piedra', lunaS: 'nieve', raja: 'tierra' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (fluidoDe(o as any, fluido((o as any).p ?? PAL.tierra))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.tierra, ...o } as Fx; fxs.push(f); return f; }
// las piezas sueltas (terrones, astillas de corteza, hojas, granizo, plumas, gotas, brasas): caen y rebotan, las hojas y plumas se mecen
interface Pz { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; g: number; piso?: number; quieto?: boolean; suma?: boolean; mece?: boolean; hx?: number; hoja?: boolean; mancha?: string }
const pzs: Pz[] = [];
const topePz = () => (E.tactil ? 110 : 220);
function piezas(x: number, y: number, z: number, n: number, cs: string[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120, d0 = 0.5, d1 = 1.1, s = 2, piso = 0, g = 420) {
  const base = Math.atan2(uy, ux); n = Math.round(n * KT());
  for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1);
    pzs.push({ x, y, z: z + rnd(-3, 3), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), t: 0, d: rnd(d0, d1), c: cs[Math.floor(R() * cs.length)], s: R() < 0.3 ? s + 1 : s, g, piso }); }
}
/** Hojas o plumas que salen y caen meciéndose. */
function hojas(x: number, y: number, z: number, n: number, cs = C_HOJA, v = 2.2, d = 1.4) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, vv = rnd(0.4, v);
    pzs.push({ x, y, z: z + rnd(-4, 8), vx: Math.cos(an) * vv, vy: Math.sin(an) * vv, vz: rnd(30, 90), t: 0, d: rnd(d * 0.7, d * 1.3), c: cs[Math.floor(R() * cs.length)], s: 2, g: 140, hoja: true, mece: true }); }
}
/** Motas que suben despacio, o con `vuelve` acuden al héroe. */
function motas(x: number, y: number, z: number, n: number, cs: string[], r = 0.4, sube = 30, d = 1, vuelve = false) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, v = rnd(0.2, 0.9), rr = Math.sqrt(R()) * r;
    pzs.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: z + rnd(-4, 8), vx: Math.cos(an) * v * (vuelve ? 1 : 0.4), vy: Math.sin(an) * v * (vuelve ? 1 : 0.4), vz: rnd(sube * 0.4, sube), t: -i * 0.012, d: rnd(d * 0.7, d * 1.2), c: cs[i % cs.length], s: 2, g: -6, hx: vuelve ? 1 : 0 }); }
}
function gotas(x: number, y: number, z: number, n: number, cs: string[], ux = 0, uy = 0, v = 2.5, mancha = 'sangre') {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = (ux || uy) ? Math.atan2(uy, ux) + rnd(-0.9, 0.9) : R() * 6.2832, vv = rnd(0.6, v);
    pzs.push({ x, y, z: z + rnd(-4, 4), vx: Math.cos(an) * vv, vy: Math.sin(an) * vv, vz: rnd(20, 110), t: 0, d: 1.6, c: cs[Math.floor(R() * cs.length)], s: R() < 0.3 ? 2 : 1, g: 420, mancha }); }
}
function brasas(x: number, y: number, z: number, n: number, v = 3) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, vv = rnd(0.6, v);
    pzs.push({ x, y, z: z + rnd(-4, 4), vx: Math.cos(an) * vv, vy: Math.sin(an) * vv, vz: rnd(40, 150), t: 0, d: rnd(0.5, 1.1), c: C_BRASA[Math.floor(R() * 4)], s: 2, g: 260, suma: true }); }
}
// manchas del piso que dejan las gotas (sangre, savia envenenada): pocas, planas, que se secan
interface Mn { x: number; y: number; t: number; d: number; c: string; r: number; sem: number }
const manchas: Mn[] = [];
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; pzs.length = 0; manchas.length = 0; diferidos.length = 0; areasVistas = new WeakSet(); efVistos = new WeakSet(); golpeoAnt = false; formaAnt = null; trampas.length = 0; ultimo = { id: "", t: -9 }; cortes.clear(); tBuff = 0; cortezaAnt = -1; robleAnt = false; pendientes.length = 0; });
(window as any).__druidaFx = fxs;
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
// los sonidos que van un poco después (con el reloj del juego)
const diferidos: { t: number; id: string; x: number; y: number; vol: number; tono?: number }[] = [];
function sonLuego(dt: number, id: string, x: number, y: number, vol: number, tono?: number) { if (!jRef || diferidos.length > 40) return; diferidos.push({ t: jRef.t + dt, id, x, y, vol, tono }); }
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); if (golpeHecho.size > 300) golpeHecho.clear(); return true; }
/** Grietas de pocas formas (ocho semillas por tamaño): así el horno las reusa y no arma lienzos nuevos en cada golpe. */
const grs = (n: number, l: number) => { const k = Math.floor(R() * 8), lq = Math.round(l * 4) / 4; return { g: grietasDe(n, lq, k * 7919 + n * 13), sem: k + n * 10 + Math.round(lq * 4) * 1000 }; };
const idDe = (ev: any) => Math.round(ev.x * 3) + ':' + Math.round(ev.y * 3);
// (el golpe de tierra: 'tierra' y 'piedra' son pasos y por efecto() suenan a un pitido; el golpe sordo es la explosión grave y baja)
const golpeTierra = (x: number, y: number, vol = 0.4, tono = 0.55) => son('explosion', x, y, vol, tono);

// ---------------------------------------------------------------- recetas
/** Las lanzas de raíz que brotan del piso: n raíces repartidas en un anillo (r0 a r1 casillas), de a una, con su terrón. */
function lanzasRaiz(x: number, y: number, n: number, r0: number, r1: number, alto: number, d: number, retraso = 0, p = PAL.corteza, conTerron = true) {
  const pts: number[][] = []; n = Math.max(3, Math.round(n * (E.tactil ? 0.7 : 1)));
  for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + rnd(-0.25, 0.25), rr = r0 + (r1 - r0) * R(), sq = sitioFx(x, y, x + Math.cos(an) * rr, y + Math.sin(an) * rr); if (!sq) continue; const [qx, qy] = sq;
    // [x, y, alto, ancho, inclinación hacia afuera (-1 a 1 en pantalla), retraso, semilla]
    const [sx] = enPant(Math.cos(an), Math.sin(an)); pts.push([qx, qy, alto * rnd(0.75, 1.2), rnd(4.2, 6) * Math.min(1.2, alto / 40 + 0.4), sx * rnd(0.3, 0.8), retraso + (rr - r0) / Math.max(0.5, r1 - r0 + 0.5) * 0.12 + R() * 0.04, Math.floor(R() * 1e5)]);
    if (conTerron && R() < 0.35) diferidoPiezas(retraso + 0.02, qx, qy, 2, C_TIERRA); }
  fx({ k: 'raices', x, y, d, pts, p });
}
const pendientes: { t: number; fn: () => void }[] = [];
function despues(dt: number, fn: () => void) { if (!jRef || pendientes.length > 80) return; pendientes.push({ t: jRef.t + dt, fn }); }
function diferidoPiezas(dt: number, x: number, y: number, n: number, cs: string[]) { despues(dt, () => piezas(x, y, 2, n, cs, 0.6, 2, 0, 0, 6.3, 110, 0.4, 0.9, 2, 0.5)); }
/** Las raíces que se enroscan en los pies de un atrapado (lo siguen mientras dura). */
function enredar(m: any, d: number, p = PAL.corteza) { if (!m || fxs.some((f) => f.k === 'enreda' && f.m === m && f.t < f.d - 0.3)) return; fx({ k: 'enreda', x: m.x, y: m.y, d, m, p, s: Math.max(0.8, Math.min(1.6, (m.escala ?? 1))) }); }
/** El sello del bosque en el piso: el aro con sus glifos (hoja, luna, garra o raíz) que se enfría a marca. */
function sello(x: number, y: number, r: number, id: string, p: Pal, d = 2.4) { fx({ k: 'sello', x, y, d, r, p, id }); }
/** La luna de plata que sale detrás (Piel de lobo, Llamar lobos, Frenesí). */
function luna(x: number, y: number, z: number, d: number, s = 1) { fx({ k: 'luna', x, y, z, d, s, p: PAL.luna }); }
/** Los aullidos: arcos de sonido que salen de la cabeza y se abren. */
function aullido(x: number, y: number, z: number, n: number, p: Pal, s = 1, ang = -Math.PI / 2, abre = 1.4) { if (hayAire()) { for (let k = 0; k < n; k++) ondaAire(x, y, (1.5 + k * 0.9) * s, { z, d: 0.5 + k * 0.05, t: -k * 0.13, amp: 1 + 0.15 * k, rgb: p.rgb as any }); return; } for (let k = 0; k < n; k++) fx({ k: 'aullido', x, y, z, d: 0.7, t: -k * 0.12, s: s * (1 + k * 0.25), p, ang, r: abre }); }
/** La pisada que raja el piso: la onda, las grietas, el polvo y los terrones. */
function pisada(x: number, y: number, r: number, p = PAL.tierra) {
  fx({ k: 'onda', x, y, d: 0.45, r, p, s: 1.6 }); fx({ k: 'onda', x, y, d: 0.55, r: r * 0.65, p, t: -0.06 }); fx({ k: 'grietas', x, y, d: 3.4, ...grs(9, r * 0.8), p: PAL.raja });
  fx({ k: 'quemado', x, y, d: 3.4, r: r * 0.34, p: PAL.raja }); fx({ k: 'polvo', x, y, d: 1.1, r: r * 0.8, p: PAL.polvo }); piezas(x, y, 4, 14, C_TIERRA, 1.2, 3.6, 0, 0, 6.3, 170, 0.6, 1.1, 2, 0.45);
}
/** El golpe de una bestia: el destello de carne, la sangre que salta en abanico y las gotas que caen y manchan. */
function sangre(x: number, y: number, z: number, ux: number, uy: number, n: number) { gotas(x, y, z, n, C_SANGRE, ux, uy, 2.8); }
/** Las garras: n rayas curvas que se abren sobre el blanco, y su surco en el piso. */
function garras(x: number, y: number, z: number, ux: number, uy: number, n: number, s: number, p: Pal, surco = 0) {
  const ang = angPant(ux, uy), lado = Math.cos(ang) >= 0 ? 1 : -1; fx({ k: 'zarpa', x, y, z, d: 0.32, ang: lado * (0.62 + rnd(-0.15, 0.15)), p, s, n });
  if (surco > 0) fx({ k: 'surco', x: x - ux * 0.4, y: y - uy * 0.4, x2: x + ux * surco, y2: y + uy * surco, d: 3.4, n, p: PAL.tierra, s });
}

/** Un golpe de un poder del druida en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó (no va la materia de siempre). */
export function golpeDruida(ev: any): boolean {
  if (!druidaVivo() || !jRef || !mio()) return false;
  const hab = ev.hab as string; if (!esDruida(hab) && hab !== 'ataque') return false;
  const j = jRef, h = j.heroe, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, ux = ev.ux ?? 1, uy = ev.uy ?? 0;
  switch (hab) {
    case 'ataque': { // el golpe sin poder de la bestia: el lobo muerde, el oso desgarra (el del bastón lo ve seguir)
      if (h.buffs.forma_oso) { garras(x, y, z, ux, uy, 3, fuerte ? 1.4 : 1.2, PAL.garra, fuerte ? 1.6 : 1.1); sangre(x, y, z, ux, uy, fuerte ? 10 : 6); piezas(x, y, 2, 4, C_TIERRA, 0.8, 2, ux, uy, 1.4, 60, 0.3, 0.6); }
      else if (h.buffs.forma_lobo) { fx({ k: 'fauces', x, y, z, d: 0.26, s: fuerte ? 1.25 : 1.05, p: PAL.diente, ang: angPant(ux, uy) }); sangre(x, y, z, ux, uy, fuerte ? 9 : 5); }
      else return false;
      fx({ k: 'estrella', x, y, z, d: 0.12, s: 0.9, p: PAL.sangre }); return false; // (la media luna de la bestia de tajos.ts sigue)
    }
    case 'mordida_rabiosa': {
      if (!unaVez('mor' + idDe(ev), t, 0.25)) return true;
      // las fauces grandes que se cierran, la carne que salta, la fuente de sangre y los hilos que vuelven al lobo
      fx({ k: 'fauces', x, y, z, d: 0.42, s: fuerte ? 2 : 1.75, p: PAL.diente, ang: angPant(ux, uy) });
      fx({ k: 'estrella', x, y, z, d: 0.16, s: 1.3, p: PAL.sangre }); sangre(x, y, z, ux, uy, 18); piezas(x, y, z, 6, ['#7a1010', '#a03028', '#5a0606'], 1.5, 3.2, ux, uy, 1.6, 120, 0.4, 0.8, 3, 0.4);
      fx({ k: 'hilos', x, y, z, d: 0.7, p: PAL.sangre, t: -0.1 }); fx({ k: 'quemado', x, y, d: 3, r: 0.4, p: PAL.sangre });
      son('desgarro', x, y, 0.55, 0.9); sacude(0.18); return true;
    }
    case 'frenesi_luna': {
      // cada dentellada: un par de fauces de plata que se alternan y las rayas de la luna; la luna crece detrás del blanco
      const k = (ev.parte ?? 0) as number; fx({ k: 'fauces', x, y, z: z + (k % 2 ? -5 : 4), d: 0.24, s: 1.2 + k * 0.1, p: PAL.luna, ang: angPant(ux, uy) + (k % 2 ? 0.5 : -0.5) });
      garras(x, y, z, ux, uy, 2, 0.8 + k * 0.1, PAL.luna); sangre(x, y, z, ux, uy, 6);
      if (hayBestias() && unaVez('frc' + k, t, 0.05)) { const sg = k % 2 ? 1 : -1, l = 2.3; fx({ k: 'corre', x: x + sg * l * 0.72, y: y - sg * l * 0.72 + rnd(-0.3, 0.3), x2: x - sg * l * 0.72, y2: y + sg * l * 0.72 + rnd(-0.3, 0.3), d: 0.5, s: rnd(1, 1.3), p: PAL.luna, z: 0 }); } // (23 dic 2026: con cada dentellada un lobo de luna atraviesa al blanco, de un lado y del otro)
      if (unaVez('frl', t, 0.8)) aullido(h.x, h.y, pecho(30), 3, PAL.luna, 0.9);
      if (unaVez('frs' + k, t, 0.06)) son('desgarro', x, y, 0.35, 1 + k * 0.1);
      return true;
    }
    case 'zarpazo_oso': {
      if (ev.area) { fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.8, p: PAL.oso }); piezas(x, y, z, 4, C_TIERRA, 1.4, 3, ux, uy, 1.6, 80, 0.3, 0.6); sangre(x, y, z, ux, uy, 4); return true; }
      if (!unaVez('zo' + idDe(ev), t, 0.25)) return true;
      // las cuatro garras enormes, el surco largo en el piso hacia adelante, la tierra que salta y la sangre
      garras(x, y, z, ux, uy, 4, fuerte ? 1.9 : 1.7, PAL.garra, 2.6); sangre(x, y, z, ux, uy, 14);
      pisada(x, y, 2, PAL.tierra); piezas(x, y, 6, 10, C_TIERRA, 2, 4.5, ux, uy, 1.2, 160, 0.5, 1, 3, 0.4);
      son('desgarro', x, y, 0.5, 0.75); golpeTierra(x, y, 0.45, 0.5); sacude(0.3); return true;
    }
    case 'cuervos': { hojas(x, y, z + 6, 5, C_PLUMA, 1.5, 1.4); if (unaVez('cvp' + idDe(ev), t, 0.4)) fx({ k: 'estrella', x, y, z, d: 0.12, s: 0.8, p: PAL.sangre }); return false; } // (las plumas y la sangre de siempre siguen)
    case 'rafaga_artica': {
      fx({ k: 'escarcha', x, y, d: 3.2, r: 0.75, p: PAL.frio }); fx({ k: 'cristales', x: x + ux * 0.2, y: y + uy * 0.2, d: 2.6, r: 5, s: 0.75, p: PAL.frio });
      fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.9, p: PAL.frio }); piezas(x, y, z, 7, C_FRIO, 1.2, 3.4, ux, uy, 1.8, 90, 0.4, 0.8, 2, 0.35);
      if (unaVez('raf', t, 0.12)) son('hielo_impacto', x, y, 0.35, 1.2); return true;
    }
    case 'zarzas': {
      // la zarza revienta en espinas que quedan clavadas, la savia que gotea y tres raíces chicas con espinas
      fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.9, p: PAL.veneno }); piezas(x, y, z, 8, C_CORTEZA, 1.4, 3.4, ux, uy, 1.8, 90, 0.4, 0.9, 2, 0.6);
      gotas(x, y, z, 7, ['#5a9a20', '#3a6a14', '#8ac040'], ux, uy, 2, 'veneno'); fx({ k: 'quemado', x, y, d: 3, r: 0.42, p: PAL.veneno });
      lanzasRaiz(x, y, 3, 0.15, 0.5, 18, 1.4, 0, PAL.corteza, false);
      if (unaVez('zz', t, 0.1)) son('golpe_carne', x, y, 0.35, 1.3); return true;
    }
    case 'lanzas_raiz': { // (la raíz grande bajo cada blanco que ensarta; el anillo lo pone efectoDruida)
      if (unaVez('lr' + idDe(ev), t, 0.4)) { lanzasRaiz(x, y, 3, 0, 0.35, 44, 1.5, 0, PAL.corteza); sangre(x, y, z, 0, 0, 8); fx({ k: 'estrella', x, y, z: z * 0.6, d: 0.14, s: 1, p: PAL.corteza }); }
      return true;
    }
    case 'enredadera': case 'raiz_madre': case 'despertar_bosque': { // (raíces que envenenan: la savia que salpica)
      if (unaVez('rv' + idDe(ev), t, 0.5)) { gotas(x, y, z * 0.5, 4, ['#5a9a20', '#8ac040'], 0, 0, 1.6, 'veneno'); motas(x, y, 6, 3, ['#8ac040', '#b4dc5e'], 0.3, 20, 0.8); }
      return true;
    }
    case 'relampago_canada': { // la marca del rayo en estrella en el piso del blanco, con sus ramas
      fx({ k: 'estrella', x, y, z, d: 0.16, s: 1, p: PAL.rayo }); fx({ k: 'quemado', x, y, d: 2.6, r: 0.42, p: PAL.rayo }); fx({ k: 'grietas', x, y, d: 2, ...grs(6, 0.9), p: PAL.rayo });
      piezas(x, y, z, 5, ['#9ab4ff', '#3a5ad8', '#1a2a86'], 2, 4.5, ux, uy, 2, 90, 0.15, 0.3, 2, 0, 200); return true;
    }
    case 'tornado': { piezas(x, y, z * 0.6, 5, [...C_TIERRA, ...C_HOJA], 1.5, 3.5, uy, -ux, 1.2, 120, 0.5, 1, 2, 0.3); fx({ k: 'estrella', x, y, z, d: 0.12, s: 0.8, p: PAL.polvo }); if (unaVez('tor' + idDe(ev), t, 0.3)) son('golpe_carne', x, y, 0.3, 0.8); return true; }
    case 'huracan': { fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.85, p: PAL.frio }); piezas(x, y, z, 5, C_FRIO, 1.4, 3, ux, uy, 2, 80, 0.3, 0.6, 2, 0.3); fx({ k: 'escarcha', x, y, d: 2.4, r: 0.5, p: PAL.frio }); if (unaVez('hur', t, 0.25)) son('hielo_impacto', x, y, 0.3, 1.1); return true; }
    case 'fisura': case 'ira_estacion': return false; // (su materia de fuego de siempre)
    case 'granizada': { piezas(x, y, z, 4, C_FRIO, 1, 2.6, ux, uy, 2, 70, 0.3, 0.6, 2, 0.4); if (unaVez('gzg' + idDe(ev), t, 0.4)) fx({ k: 'estrella', x, y, z, d: 0.12, s: 0.7, p: PAL.frio }); return true; }
    case 'trueno_valle': { piezas(x, y, z, 4, ['#9ab4ff', '#3a5ad8'], 2, 4, ux, uy, 2, 90, 0.15, 0.3, 2, 0, 200); return true; }
    case 'rugido_primigenio': { fx({ k: 'estrella', x, y, z, d: 0.16, s: 1, p: PAL.primal }); piezas(x, y, 3, 5, C_TIERRA, 1.5, 3, ux, uy, 1.5, 120, 0.4, 0.8, 2, 0.4); return true; }
  }
  return true;
}

/** Cada efecto nuevo de un poder del druida. true si se encargó (no va la materia de siempre). */
export function efectoDruida(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!druidaVivo() || !esDruida(e.hab) || j.heroe?.d?.clase !== 'druida') return false;
  jRef = j; const h = j.heroe, t = j.t, hab = e.hab as string, hb = HAB.get(hab);
  if (FUEGO_D.has(hab)) return false; // (la Grieta ardiente y la Ira: su materia de siempre, con su fuego; lo de acá va con el área)
  switch (hab) {
    case 'invocar_lobo': if (unaVez('il', t, 0.5)) { const x = e.x, y = e.y;
      // el sello de la luna donde llega el lobo, la luna chica encima, el aullido y las huellas que llegan desde el druida
      sello(x, y, 1.6, 'luna', PAL.luna, 2.8); fx({ k: 'polvo', x, y, d: 1.2, r: 1.4, p: PAL.lunaS }); aullido(x, y, 30, 3, PAL.luna, 1.1); motas(x, y, 6, 14, C_LUNA, 0.8, 40, 1.2);
      fx({ k: 'huellas', x: h.x, y: h.y, x2: x, y2: y, d: 3.2, p: PAL.tierra }); hojas(x, y, 10, 10); sonLuego(0.15, 'chillido', x, y, 0.25, 0.55); }
      return true;
    case 'oso_espiritu': if (unaVez('oe', t, 0.5)) { const x = e.x, y = e.y;
      // la tierra se abre donde sale el oso: el sello de la garra, la pisada que raja, la columna de polvo y el rugido que se ve
      sello(x, y, 1.5, 'garra', PAL.oso, 3); pisada(x, y, 2.4, PAL.tierra); fx({ k: 'polvo', x, y, d: 1.5, r: 1.6, p: PAL.polvo, t: -0.1 }); aullido(x, y, 54, 3, PAL.oso, 1.1);
      piezas(x, y, 6, 12, C_TIERRA, 1.5, 4, 0, 0, 6.3, 220, 0.6, 1.2, 3, 0.4); golpeTierra(x, y, 0.5, 0.45); sacude(0.3); }
      return true;
    case 'despertar_bosque': if (unaVez('db', t, 1)) { const x = e.x, y = e.y, r = hb?.radio ?? 6;
      // el árbol se arranca de la tierra: la erupción de terrones, dos olas de raíces en corro alrededor del druida y todos atrapados
      pisada(x, y, 3, PAL.tierra); sello(x, y, 2.2, 'raiz', PAL.bosque, 4); hojas(x, y, 30, 20, C_HOJA, 3.2, 2); piezas(x, y, 10, 14, C_TIERRA, 2, 5, 0, 0, 6.3, 260, 0.7, 1.3, 3, 0.4);
      lanzasRaiz(h.x, h.y, 12, 1.4, r * 0.55, 48, 1.8, 0.05); lanzasRaiz(h.x, h.y, 16, r * 0.6, r * 0.95, 40, 1.6, 0.2);
      fx({ k: 'onda', x: h.x, y: h.y, d: 0.6, r, p: PAL.bosque, s: 1.8 }); fx({ k: 'grietas', x: h.x, y: h.y, d: 3.4, ...grs(10, r * 0.7), p: PAL.veneno });
      for (const m of j.monstruos) if (!m.muerto && !m.dueno && Math.hypot(m.x - h.x, m.y - h.y) < r) enredar(m, 5.5);
      if (hayBestias()) [[-0.62, -0.62, 0], [-0.86, 0.16, 0.12], [0.16, -0.86, 0.18]].forEach(([ax, ay, te], i) => { fx({ k: 'arbol', x: h.x + ax * r * 0.82, y: h.y + ay * r * 0.82, d: 3.4, t: -0.1 - te, p: PAL.bosque, sem: i * 37 }); if (hayRaices()) polvoEn(h.x + ax * r * 0.82, h.y + ay * r * 0.82, 1.1, 'tierra', 0.7); }); // (23 dic 2026: tres robles del bosque que se levantan detrás)
      golpeTierra(x, y, 0.6, 0.4); sonLuego(0.2, 'explosion', h.x, h.y, 0.4, 0.5); sacude(0.4); }
      return true;
    case 'rugido_primigenio': if (unaVez('rp', t, 1)) { const x = h.x, y = h.y, r = hb?.radio ?? 6;
      // la cabeza del oso del primer bosque que ruge sobre el druida, los rugidos que se abren, la tierra que se levanta a su radio
      if (hayAire()) for (let k = 0; k < 3; k++) ondaAire(x, y, r * (0.5 + 0.28 * k), { z: pecho(34), d: 0.55 + k * 0.08, t: -k * 0.12, amp: 1.5, rgb: [236, 214, 170], n: 30 }); else for (let k = 0; k < 3; k++) fx({ k: 'aullido', x, y, z: pecho(40), d: 0.8, t: -k * 0.12, s: 1.7 + k * 0.6, p: PAL.primal, ang: 0, r: 6.2832 });
      lanzasRaiz(x, y, 9, 1.1, 2.2, 30, 1.4, 0.03, PAL.piedra); lanzasRaiz(x, y, 14, r * 0.6, r * 0.92, 24, 1.5, 0.14, PAL.piedra); fx({ k: 'polvo', x, y, d: 1.2, r: r * 0.45, p: PAL.polvo, t: -0.05 });
      fx({ k: 'onda', x, y, d: 0.7, r, p: PAL.primal, s: 2 }); fx({ k: 'onda', x, y, d: 0.6, r: r * 0.7, p: PAL.tierra, t: -0.12, s: 1.6 }); fx({ k: 'onda', x, y, d: 0.5, r: r * 0.4, p: PAL.primal, t: -0.24 });
      fx({ k: 'polvo', x, y, d: 1.3, r: r * 0.8, p: PAL.polvo }); fx({ k: 'grietas', x, y, d: 3, ...grs(10, r * 0.6), p: PAL.tierra });
      piezas(x, y, 4, 14, C_TIERRA, 2, 5.5, 0, 0, 6.3, 180, 0.6, 1.2, 3, 0.4); hojas(x, y, 20, 16, C_HOJA, 3.5, 1.6);
      if (hayBestias()) fx({ k: 'cabeza', x, y, z: pecho(96), d: 1.15, p: PAL.primal });
      sonLuego(0.18, 'explosion', x, y, 0.5, 0.42); sonLuego(0.3, 'trueno', x, y, 0.3, 0.6); sacude(0.38); }
      return true;
    case 'enredadera': if (unaVez('en', t, 0.4)) { const x = e.x, y = e.y, r = hb?.radio ?? 3, dur = 5;
      // las raíces brotan donde apuntó y se enroscan en cada uno: lento y atrapado (sin el humo morado del maldito)
      sello(x, y, r * 0.85, 'raiz', PAL.bosque, dur); lanzasRaiz(x, y, 10, 0.3, r * 0.85, 30, 1.6, 0, PAL.bosque); if (hayRaices()) polvoEn(x, y, r * 0.9, 'tierra', 0.7);
      for (const m of j.monstruos) if (!m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) < r + 0.4) { enredar(m, dur); if ((m as any).maldicion) (m as any).maldicion.sinHumo = true; }
      piezas(x, y, 4, 10, C_TIERRA, 1, 3, 0, 0, 6.3, 120, 0.5, 1, 2, 0.5); golpeTierra(x, y, 0.32, 0.65); }
      return true;
    case 'lanzas_raiz': if (unaVez('lz', t, 0.4)) { const x = h.x, y = h.y, r = hb?.radio ?? 3.5;
      // las lanzas de raíz brotan en dos anillos alrededor del druida, con sus terrones; las grietas y el polvo
      lanzasRaiz(x, y, 9, 0.9, 1.6, 38, 1.3, 0.02); lanzasRaiz(x, y, 15, r * 0.6, r * 0.98, 46, 1.4, 0.1);
      fx({ k: 'grietas', x, y, d: 2.6, ...grs(9, r * 0.8), p: PAL.tierra }); fx({ k: 'polvo', x, y, d: 1, r: r * 0.85, p: PAL.polvo }); fx({ k: 'onda', x, y, d: 0.45, r, p: PAL.corteza, s: 1.4 });
      golpeTierra(x, y, 0.45, 0.6); sonLuego(0.1, 'golpe_carne', x, y, 0.35, 0.6); sacude(0.25); }
      return true;
    case 'huracan': if (unaVez('hu', t, 0.8)) { const x = h.x, y = h.y;
      fx({ k: 'onda', x, y, d: 0.6, r: hb?.radio ?? 5, p: PAL.frio, s: 1.6 }); fx({ k: 'escarcha', x, y, d: 4, r: 2.4, p: PAL.frio }); fx({ k: 'remolino', x, y, d: 0.8, r: 3, p: PAL.nieve, s: 1, sigue: true });
      piezas(x, y, 10, 22, C_FRIO, 2, 5.5, 0, 0, 6.3, 90, 0.5, 1, 2, 0.3); sonLuego(0.1, 'hielo_impacto', x, y, 0.5, 0.7); sacude(0.2); }
      return true;
    case 'cuervos': if (unaVez('cu', t, 0.6)) { const x = h.x, y = h.y;
      // la bandada sale del druida en un remolino de plumas negras (ver `salenCuervos`: este poder no pide ningún efecto sobre el héroe)
      if (hayBestias()) return true;
      fx({ k: 'remolino', x, y, d: 1, r: 2.2, p: PAL.pluma, z: 36, s: 1, sigue: true }); fx({ k: 'remolino', x, y, d: 0.8, r: 1.4, p: PAL.pluma, s: 1, t: -0.1, sigue: true }); hojas(x, y, 40, 30, C_PLUMA, 3, 2); sonLuego(0.1, 'chillido', x, y, 0.3, 0.8);
      fx({ k: 'parvada', x, y, z: 34, d: 1.25, n: E.tactil ? 11 : 18, p: PAL.pluma }); } // (y revienta en cuervos: salen en todas direcciones y se pierden hacia arriba)
      return true;
    case 'relampago_canada': return true; // (los arcos de la casa, `suave`; la marca en cada blanco va en golpeDruida)
    case 'forma_lobo': case 'forma_oso': case 'piel_corteza': case 'roble_sabio': return true; // (en seguir: cuando nace la forma o la mejora)
    case 'corro_hongos': return true;
  }
  return true;
}

/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). Los de fuego se quedan enteros. */
export function ocultoDruida(e: any): boolean {
  if (!druidaVivo() || !mio()) return false;
  if (e?.id === 'pfx:fx_raices_atrapan') return true;
  if (e?.id === 'pfx:fx_congelar') return true; // (el bloque horneado del congelado dejaba al blanco en blanco: va la escarcha y el hielo que crece en sus pies, seguir) // (las raíces horneadas del atrapado: van las de este módulo, enroscadas en sus pies)
  const hab = e?.hab ?? e?.habD; if (!esDruida(hab) || FUEGO_D.has(hab)) return false;
  if (e.id === 'arco_cadena') return false;
  if (/fuego|explosion|llama|brasa|combustion|meteoro|crater/.test(e.id ?? '')) return false; // (lo que arde: con su brillo)
  if (hab === 'cuervos' && e.id !== 'pfx:fx_torbellino_hojas') return false; // (los picotazos de siempre)
  if (/^(invocar_lobo|oso_espiritu|despertar_bosque|corro_hongos)$/.test(hab) && e.id !== 'estallido_enredaderas') return false; // (el torbellino de hojas de la llegada y la nube del corro se quedan: lo de acá va encima)
  return true;
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
let cortezaAnt = -1, robleAnt = false, robleT0 = -1;
let areasVistas = new WeakSet<object>(), efVistos = new WeakSet<object>(), golpeoAnt = false, formaAnt: string | null = null, tBuff = 0, ultimo = { id: '', t: -9 };
const trampas: { tr: any; x: number; y: number; r: number }[] = [];
const estArea = new WeakMap<object, { hab: string; prox: number; hecho?: boolean }>();
let rocasIra = 0;
const cortes = new Map<any, Fx>(), helados = new WeakMap<object, number>();
/** Los cuervos recién llamados: el druida revienta en una bandada que sale para todos lados y se pierde hacia arriba, entre plumas. */
let cuervoAnt: object | null = null;
function salenCuervos(j: Juego) { const l = j.cuervos as any[], c = l.length ? l[l.length - 1] : null; if (!c || c === cuervoAnt || c.marca) { if (!c) cuervoAnt = null; return; } cuervoAnt = c; if (c.t > 0.3 || !hayBestias()) return; const x = c.x, y = c.y;
  fx({ k: 'remolino', x, y, d: 0.9, r: 1.9, p: PAL.pluma, z: 30, s: 1, sigue: true }); hojas(x, y, 40, 30, C_PLUMA, 3, 2); fx({ k: 'parvada', x, y, z: 34, d: 1.25, n: E.tactil ? 11 : 18, p: PAL.pluma }); sonLuego(0.05, 'chillido', x, y, 0.4, 0.8); sonLuego(0.3, 'chillido', x, y, 0.25, 0.65); }
export function seguirDruida(j: Juego, dt: number) {
  salenCuervos(j);
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirDruida && w.__druidaMs) { const d = performance.now() - t0; w.__druidaMs.ms += d; const pk = (w.__druidaKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!druidaVivo() || !mio()) { if (fxs.length || pzs.length) { fxs.length = 0; pzs.length = 0; manchas.length = 0; } return; }
  const h = j.heroe as any, t = j.t;
  for (let i = diferidos.length - 1; i >= 0; i--) if (t >= diferidos[i].t) { const s = diferidos[i]; diferidos.splice(i, 1); son(s.id, s.x, s.y, s.vol, s.tono); }
  for (let i = pendientes.length - 1; i >= 0; i--) if (t >= pendientes[i].t) { const p = pendientes.splice(i, 1)[0]; p.fn(); }
  // el último poder pedido (las áreas y los rayos que vienen después no traen de quién son)
  if ((h.acc === 'lanzar' || h.acc === 'atacar') && esDruida(h.habActual)) ultimo = { id: h.habActual, t };
  // el golpe con el bastón (sin forma): la raíz del bastón revienta en hojas y astillas de corteza sobre el blanco
  const forma = h.buffs.forma_oso ? 'oso' : h.buffs.forma_lobo ? 'lobo' : null;
  const pega = h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual) && h.golpeo && !golpeoAnt;
  if (pega && !forma) { const m = h.tobj; if (m && Math.hypot(m.x - h.x, m.y - h.y) < 3.2) { const ux0 = m.x - h.x, uy0 = m.y - h.y, l = Math.hypot(ux0, uy0) || 1, ux = ux0 / l, uy = uy0 / l, z = pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40));
    fx({ k: 'estrella', x: m.x - ux * 0.25, y: m.y - uy * 0.25, z, d: 0.14, s: 1.15, p: PAL.bosque }); fx({ k: 'onda', x: m.x, y: m.y, d: 0.36, r: 1.2, p: PAL.bosque, s: 1.3 });
    fx({ k: 'zarpa', x: m.x, y: m.y, z, d: 0.24, ang: (Math.cos(angPant(ux, uy)) >= 0 ? 1 : -1) * 0.5, p: PAL.corteza, s: 1.1, n: 2 }); fx({ k: 'quemado', x: m.x, y: m.y, d: 2, r: 0.35, p: PAL.bosque });
    hojas(m.x, m.y, z, 6, C_HOJA, 2.4, 1); piezas(m.x, m.y, z, 5, C_CORTEZA, 1.2, 3, ux, uy, 1.4, 80, 0.3, 0.6, 2, 0, 300); } }
  golpeoAnt = !!h.golpeo;
  // las formas: la luna y el aullido del lobo, la pisada del oso (el estallido de pelo y luz verde es de presencias.ts)
  if (forma !== formaAnt && (!forma || (ultimo.id === 'forma_' + forma && t - ultimo.t < 1.2))) { const x = h.x, y = h.y;
    if (forma === 'lobo') { luna(x, y, pecho(70), 1.1, 0.85); aullido(x, y, pecho(34), 3, PAL.luna, 1); motas(x, y, 10, 16, C_LUNA, 1, 40, 1.3); sello(x, y, 1.3, 'luna', PAL.luna, 2.2); }
    else if (forma === 'oso') { pisada(x, y, 2.6, PAL.tierra); aullido(x, y, pecho(40), 3, PAL.oso, 1.2); sello(x, y, 1.4, 'garra', PAL.oso, 2.6); sonLuego(0.2, 'explosion', x, y, 0.4, 0.45); sacude(0.3); }
    else if (formaAnt) hojas(x, y, 20, 12, C_HOJA, 2, 1.2);
    formaAnt = forma; } else if (forma !== formaAnt) formaAnt = forma;
  // las mejoras que nacen: la corteza que se cierra, el espíritu del roble
  const b = h.buffs ?? {};
  const tc = b.piel_corteza?.t ?? -1; if (tc > 0 && (cortezaAnt < 0 || tc > cortezaAnt + 0.5)) {
    fx({ k: 'corteza', x: h.x, y: h.y, d: 0.75, p: PAL.corteza, sigue: true }); sello(h.x, h.y, 1.1, 'hoja', PAL.corteza, 2); hojas(h.x, h.y, 30, 10, C_HOJA, 1.8, 1.2);
    sonLuego(0.32, 'bloqueo', h.x, h.y, 0.4, 0.55); sonLuego(0.34, 'explosion', h.x, h.y, 0.25, 0.7); }
  cortezaAnt = tc;
  const rob = !!b.roble_sabio; if (rob && !robleAnt) { sello(h.x, h.y, 1.6, 'hoja', PAL.bosque, 2.4); hojas(h.x, h.y, 60, 20, C_HOJA, 2.6, 1.8); motas(h.x, h.y, 10, 14, ['#a6d47a', '#3c8a2c'], 1.2, 40, 1.2); robleT0 = j.t; } robleAnt = rob; if (!rob) robleT0 = -1;
  tBuff -= dt; if (tBuff <= 0) { tBuff = E.tactil ? 0.5 : 0.25;
    if (b.piel_corteza && R() < 0.6) piezas(h.x + rnd(-0.2, 0.2), h.y + rnd(-0.2, 0.2), rnd(20, 60), 1, C_CORTEZA, 0.2, 0.6, 0, 0, 6.3, 10, 0.6, 1, 2, 0.3);
    if (b.roble_sabio && R() < 0.6) hojas(h.x + rnd(-1, 1), h.y + rnd(-1, 1), rnd(60, 100), 1, C_HOJA, 0.5, 2.2);
    if (h.huracan > 0 && h.huracanHab === 'huracan') { for (let k = 0; k < 3 * KT(); k++) { const an = R() * 6.2832, rr = rnd(1.2, 2.8); pzs.length < topePz() && pzs.push({ x: h.x + Math.cos(an) * rr, y: h.y + Math.sin(an) * rr, z: rnd(6, 60), vx: -Math.sin(an) * 4, vy: Math.cos(an) * 4, vz: rnd(-10, 10), t: 0, d: rnd(0.4, 0.7), c: C_FRIO[k % 4], s: 2, g: 0 }); }
      if (R() < 0.5) fx({ k: 'escarcha', x: h.x + rnd(-2, 2), y: h.y + rnd(-2, 2), d: 2.2, r: rnd(0.3, 0.6), p: PAL.frio }); } }
  (window as any).__electroSuave = true; // (electro.ts: el cuerpo sacudido por sus rayos, más hondo y a media luz, como el de la arcanista)
  // los rayos de la cañada: los arcos que salen ahora son los del druida (alma celeste, tapan en vez de sumarse)
  if (ultimo.id === 'relampago_canada' && t - ultimo.t < 1.4) for (const e of j.efectos as any[]) if (e.id === 'arco_cadena' && !efVistos.has(e)) { efVistos.add(e); e.suave = true; }
  // las áreas: de quién son (el último poder pedido) y lo suyo mientras duran
  for (const a of j.areas as any[]) { if (!a.deHeroe) continue; let st = estArea.get(a);
    if (!st && !areasVistas.has(a)) { areasVistas.add(a); const ha = esDruida(a.hab) ? a.hab : (!a.hab && esDruida(ultimo.id) && t - ultimo.t < 0.7 ? ultimo.id : null); if (ha) { st = { hab: ha, prox: 0 }; estArea.set(a, st); a.habD = ha; nace(j, a, st); } }
    if (st) vivaArea(j, a, st, dt); }
  // lo que nace de un área (el horneado de la ventisca, del rayo): es de quien la pidió
  for (const e of j.efectos as any[]) { if (efVistos.has(e) || e.t > 0.25) continue; if (e.hab) { efVistos.add(e); continue; }
    for (const a of j.areas as any[]) if (a.habD && Math.abs(a.x - e.x) < 0.6 && Math.abs(a.y - e.y) < 0.6) { e.habD = a.habD; break; } efVistos.add(e); }
  // el corro de hongos: se planta con sus esporas; al saltar, la nube
  for (const tr of j.torretas as any[]) if (tr.hab === 'corro_hongos' && !trampas.some((q) => q.tr === tr)) { trampas.push({ tr, x: tr.x, y: tr.y, r: (HAB.get('corro_hongos')?.explota ?? 2.6) }); motas(tr.x, tr.y, 4, 8, C_ESPORA, 0.6, 20, 1); sello(tr.x, tr.y, 0.9, 'hongo', PAL.espora, 1.6); }
  for (let i = trampas.length - 1; i >= 0; i--) { const q = trampas[i]; if ((j.torretas as any[]).includes(q.tr)) continue; trampas.splice(i, 1);
    if (q.tr.disparo) { if (conFormaLuz() && llamasListas()) { nubeEn(q.x, q.y, q.r, 1.9, 'veneno', 0.8); coronaEn(q.x, q.y, 1, 'veneno', { alto: 34 }); } else fx({ k: 'esporas', x: q.x, y: q.y, d: 1.8, r: q.r, p: PAL.espora }); fx({ k: 'quemado', x: q.x, y: q.y, d: 3.4, r: q.r * 0.5, p: PAL.veneno });
      motas(q.x, q.y, 6, 22, C_ESPORA, q.r * 0.6, 30, 1.6); gotas(q.x, q.y, 10, 8, ['#5a9a20', '#8ac040'], 0, 0, 2, 'veneno'); son('veneno', q.x, q.y, 0.5, 0.7); sonLuego(0.05, 'chapoteo', q.x, q.y, 0.35, 0.8); } }
  // lo que vuela: el aliento suelta escarcha, la zarza su savia, el remolino levanta polvo y raya el piso
  for (const p of j.proyectiles as any[]) { if (!proyEncima(p)) continue; const id = p.hab.id, z = (p.z ?? 30) + (modoB() ? 10 : 0);
    if (id === 'rafaga_artica' && R() < 0.6 * KT() && pzs.length < topePz()) pzs.push({ x: p.x + rnd(-0.1, 0.1), y: p.y + rnd(-0.1, 0.1), z: z + rnd(-4, 4), vx: -p.vx * 0.04, vy: -p.vy * 0.04, vz: rnd(-8, 8), t: 0, d: rnd(0.3, 0.5), c: C_FRIO[Math.floor(R() * 4)], s: 2, g: 60 });
    if (id === 'zarzas' && R() < 0.3 * KT() && pzs.length < topePz()) pzs.push({ x: p.x, y: p.y, z: z - 4, vx: p.vx * 0.05, vy: p.vy * 0.05, vz: 0, t: 0, d: 1.2, c: R() < 0.5 ? '#5a9a20' : '#8ac040', s: 1, g: 300, mancha: 'veneno' });
    if (id === 'tornado') { if (R() < 0.8 * KT()) piezas(p.x, p.y, 4, 1, [...C_TIERRA, ...C_HOJA], 0.8, 2.2, 0, 0, 6.3, 140, 0.4, 0.8, 2, 0.2, 260);
      let c = cortes.get(p); if (!c) { c = fx({ k: 'surco', x: p.x, y: p.y, x2: p.x, y2: p.y, d: 2.2, n: 1, p: PAL.polvo, s: 1.4, id: 'rastro' }) ?? undefined; if (c) cortes.set(p, c); } if (c) { c.x2 = p.x; c.y2 = p.y; c.t = 0; } } }
  if (cortes.size) for (const p of cortes.keys()) if (!(j.proyectiles as any[]).includes(p)) cortes.delete(p);
  // el congelado por la galerna, el aliento o el granizo: el hielo que le crece en los pies y la escarcha (en vez del bloque blanco)
  for (const m of j.monstruos as any[]) { if (m.muerto || !(m.congelado > 0) || m.preso) continue; const d = Math.min(3, m.congelado + 0.3); if (t < (helados.get(m) ?? -9)) continue; helados.set(m, t + d - 0.2); fx({ k: 'cristales', x: m.x, y: m.y, d, r: 8, s: Math.max(0.7, Math.min(1.5, m.escala ?? 1)) * 0.75, p: PAL.frio }); fx({ k: 'escarcha', x: m.x, y: m.y, d: d + 1, r: 0.55, p: PAL.frio }); }
  // las raíces del atrapado siguen a su cuerpo y se van cuando él se suelta o muere
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt;
    if (f.k === 'enreda' && f.m) { f.x = f.m.x; f.y = f.m.y; if (f.m.muerto && f.t < f.d - 0.3) f.t = f.d - 0.3; }
    if (f.t > f.d) { fxs.splice(i, 1); continue; } if (f.sigue) { f.x = h.x; f.y = h.y; } }
  for (let i = pzs.length - 1; i >= 0; i--) { const q = pzs[i]; q.t += dt; if (q.t > q.d) { pzs.splice(i, 1); continue; } if (q.t < 0) continue;
    if (q.hx) { const u = Math.min(1, q.t / q.d); q.x += (h.x - q.x) * Math.min(1, dt * 6 * u * u + dt); q.y += (h.y - q.y) * Math.min(1, dt * 6 * u * u + dt); q.z += (pecho(40) - q.z) * Math.min(1, dt * 4); continue; }
    if (q.quieto) continue; if (q.mece) { q.vx *= Math.exp(-2.2 * dt); q.vy *= Math.exp(-2.2 * dt); q.x += Math.sin(q.t * 5 + q.d * 9) * dt * 0.7; if (q.vz < -26) q.vz = -26; }
    q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= q.g * dt; q.z += q.vz * dt;
    if (q.z <= 0 && q.g > 0) { q.z = 0;
      if (q.mancha) { if (R() < 0.5 && manchas.length < 60) manchas.push({ x: q.x, y: q.y, t: 0, d: rnd(2.4, 3.4), c: q.mancha === 'veneno' ? '#2a5a10' : '#5a0808', r: q.s > 1 ? rnd(0.1, 0.16) : rnd(0.06, 0.1), sem: Math.floor(R() * 99) }); pzs.splice(i, 1); continue; }
      if (q.hoja) { q.quieto = true; q.d = q.t + rnd(0.8, 1.4); continue; }
      if (q.piso && R() < q.piso) { q.quieto = true; q.d = q.t + rnd(1.2, 2.2); } else { q.vz *= -0.3; q.vx *= 0.5; q.vy *= 0.5; if (Math.abs(q.vz) < 20) { q.vz = 0; q.vx *= 0.6; q.vy *= 0.6; } } } }
  for (let i = manchas.length - 1; i >= 0; i--) { const m = manchas[i]; m.t += dt; if (m.t > m.d) manchas.splice(i, 1); }
}
/** Cuando el área nace: la nube, la grieta, el sello de la raíz madre o la roca que empieza a caer. */
function nace(j: Juego, a: any, st: { hab: string; prox: number }) {
  const x = a.x, y = a.y, r = a.radio ?? 2;
  switch (st.hab) {
    case 'granizada': fx({ k: 'nube', x, y, z: 118, d: (a.dur ?? 2) + 0.7, r: r * 1.15, p: PAL.nube, id: 'nevada' }); fx({ k: 'escarcha', x, y, d: (a.dur ?? 2) + 3, r: r * 1.0, p: PAL.frio, t: -0.25 }); fx({ k: 'lluvia', x, y, d: (a.dur ?? 2) + 0.2, r, p: PAL.frio, z: 115 });
      fx({ k: 'cristales', x, y, d: (a.dur ?? 2) + 2.6, r: 22, s: r * 1.25, p: PAL.frio, t: -0.5 }); fx({ k: 'onda', x, y, d: 0.6, r, p: PAL.frio, s: 1.4, t: -0.2 }); break;
    case 'trueno_valle': if (unaVez('tvn', j.t, 0.6)) { const hb = HAB.get('trueno_valle'), h = j.heroe as any, cx = h.tx ?? x, cy = h.ty ?? y; fx({ k: 'nube', x: cx, y: cy, z: 175, d: 1.6, r: (hb?.radio ?? 3) * 1.2, p: PAL.nube, id: 'trueno' }); } break;
    case 'raiz_madre': fx({ k: 'quemado', x, y, d: (a.dur ?? 5) + 1.5, r: r * 0.62, p: PAL.veneno }); fx({ k: 'grietas', x, y, d: (a.dur ?? 5) + 1, ...grs(11, r * 0.85), p: PAL.veneno });
      sello(x, y, r * 0.8, 'raiz', PAL.veneno, (a.dur ?? 5) + 0.8); golpeTierra(x, y, 0.45, 0.5); sacude(0.22); break;
    case 'fisura': if (unaVez('fis' + Math.round(x) + Math.round(y), j.t, 0.5)) {
      fx({ k: 'falla', x, y, d: (a.dur ?? 3) + 1.6, r: r * 0.95, p: PAL.lava, ang: R() * 3.1416 }); fx({ k: 'grietas', x, y, d: (a.dur ?? 3) + 1.5, ...grs(9, r * 0.8), p: PAL.lava });
      piezas(x, y, 4, 16, C_BASALTO, 1.5, 4, 0, 0, 6.3, 200, 0.6, 1.2, 3, 0.4); brasas(x, y, 6, 16, 3); golpeTierra(x, y, 0.5, 0.5); sonLuego(0.08, 'fuego_impacto', x, y, 0.4, 0.7); sacude(0.28); } break;
    case 'ira_estacion': fx({ k: 'roca', x, y, z: 260, d: Math.max(0.2, a.retraso ?? 0.4) + 0.02, p: PAL.basalto, s: rnd(0.95, 1.25), ang: R() * 6.28 }); break;
  }
}
/** Mientras dura el área. */
function vivaArea(j: Juego, a: any, st: { hab: string; prox: number; hecho?: boolean }, dt: number) {
  const x = a.x, y = a.y, r = a.radio ?? 2; st.prox -= dt;
  if (st.hab === 'granizada' && a.t < a.dur && st.prox <= 0) { st.prox = E.tactil ? 0.05 : 0.025;
    // el granizo: piedras blancas y celestes que bajan de la nube, pegan, rebotan y quedan un rato
    const an = R() * 6.2832, rr = Math.sqrt(R()) * r; if (pzs.length < topePz()) pzs.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: 105, vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0.3), vz: -rnd(240, 320), t: 0, d: 1.8, c: R() < 0.6 ? '#c2e0f2' : '#8ac0e4', s: R() < 0.5 ? 4 : 3, g: 600, piso: 0.6 });
    if (unaVez('gz', j.t, 0.28)) son('hielo_impacto', x, y, 0.22, rnd(1.2, 1.5)); }
  if (st.hab === 'raiz_madre' && a.t < a.dur && st.prox <= 0) { st.prox = E.tactil ? 0.6 : 0.4;
    // la raíz madre sale en arco por el piso y se vuelve a hundir; los que están encima quedan enredados
    const an = R() * 6.2832, rr = Math.sqrt(R()) * r * 0.85, cx = x + Math.cos(an) * rr, cy = y + Math.sin(an) * rr, a2 = R() * 6.2832, l = rnd(0.9, 1.6);
    fx({ k: 'tentaculo', x: cx - Math.cos(a2) * l, y: cy - Math.sin(a2) * l, x2: cx + Math.cos(a2) * l, y2: cy + Math.sin(a2) * l, d: rnd(1.1, 1.5), s: rnd(0.9, 1.25), p: PAL.corteza });
    piezas(cx, cy, 2, 4, C_TIERRA, 0.6, 1.8, 0, 0, 6.3, 100, 0.4, 0.8, 2, 0.5); if (unaVez('rmz', j.t, 0.6)) golpeTierra(cx, cy, 0.25, 0.6);
    for (const m of j.monstruos) if (!m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) < r) enredar(m, Math.max(1, a.dur - a.t + 0.5), PAL.corteza); }
  if (st.hab === 'trueno_valle' && !st.hecho && (a.retraso ?? 0) <= 0) { st.hecho = true;
    // cada rayo baja de la nube y se clava: la marca en estrella, las grietas que brillan azules, el polvo y su trueno
    // (el relámpago de pixel de la casa, el de la Tempestad: rama quebrada, hebras y alma clara, `suave` para que tape y no lave)
    (j.efectos as any[]).push({ id: 'arco_cadena', x: x + rnd(-0.3, 0.3), y: y - rnd(0.5, 0.8), x2: x, y2: y, t: 0, dir: 0, escala: 1, z: 0, dur: 0.32, za: 175, zb: 0, cielo: true, suave: true, sem: Math.floor(R() * 1e6) });
    { const nb = fxs.find((q) => q.k === 'nube' && q.id === 'trueno'); if (nb) nb.n = j.t; }
    fx({ k: 'estrella', x, y, z: 4, d: 0.18, s: 1.3, p: PAL.rayo }); fx({ k: 'quemado', x, y, d: 3, r: 0.55, p: PAL.rayo }); fx({ k: 'grietas', x, y, d: 2.4, ...grs(7, 1.2), p: PAL.rayo });
    fx({ k: 'onda', x, y, d: 0.4, r: 1.6, p: PAL.rayo, s: 1.3 }); piezas(x, y, 4, 8, C_TIERRA, 1.5, 3.5, 0, 0, 6.3, 160, 0.4, 0.9, 2, 0.4);
    if (unaVez('tvs', j.t, 0.12)) son('trueno', x, y, 0.4, rnd(0.9, 1.2)); sacude(0.18); }
  if (st.hab === 'ira_estacion' && !st.hecho && (a.retraso ?? 0) <= 0) { st.hecho = true;
    // la roca pega: el cráter, el basalto que salta, las brasas, el fuego de Doom de la casa que queda ardiendo encima
    // (de a siete rocas encimadas: las grietas y el polvo una de cada dos, y menos piedras, para no pasar de un milisegundo y medio)
    const par = (rocasIra = (rocasIra + 1) % 2) === 0; fx({ k: 'crater', x, y, d: 4.2, r: 1.1, p: PAL.lava }); if (par) fx({ k: 'grietas', x, y, d: 3.4, ...grs(7, 1.8), p: PAL.lava });
    fx({ k: 'onda', x, y, d: 0.5, r: 2.4, p: PAL.basalto, s: 1.6 }); if (!par) fx({ k: 'polvo', x, y, d: 1.1, r: 1.8, p: PAL.basalto });
    piezas(x, y, 6, 8, C_BASALTO, 1.5, 4.5, 0, 0, 6.3, 240, 0.6, 1.2, 3, 0.4); brasas(x, y, 10, 8, 3.5);
    try { prender(x, y, 1, false, undefined, 2.4); } catch { /* sin fuego */ } }
}

// ---------------------------------------------------------------- el dibujo
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 700) horno.clear();
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; horno.set(k, s); return s;
}
function pegaL(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number, suma = false) {
  if (a <= 0.03) return; const op = ctx.globalCompositeOperation; if (suma) ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = op;
}
function mancha(L: Lote, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  const RX = rx(r), RY = ry(r); for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue;
    const w1 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.37, 1)), w0 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.41, 2)); L.r(cx - w0, cy + y, Math.max(1, Math.round(w0 + w1)), 1, c, a); }
}
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.max(0.0625, Math.round(r * 8) / 8), W = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4;
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 7}|${rugo}`, W, H, W / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem, rugo)), cx, cy, a);
}
/** Una raíz de pie: la púa curva de corteza con su contorno oscuro, el filo de luz a la izquierda, los anillos de la corteza y espinas. */
function raizImg(alto: number, ancho: number, curva: number, sem: number, p: Pal) {
  if (hayRaices()) return raizViva(alto, ancho * 0.92, curva, sem, { savia: p === PAL.veneno || p === PAL.bosque ? 1 : 0, musgo: 1 }); // (23 dic 2026: madera de verdad, render/raices.ts)
  const hq = Math.max(6, Math.round(alto / 6) * 6), cq = Math.round(curva * 2) / 2, wq = Math.round(ancho), sm = sem % 4, W = Math.ceil(hq * 0.6 + wq * 2) + 10, H = hq + 6;
  return hornea(`rz|${hq}|${wq}|${cq}|${sm}|${p.c}`, W, H, W / 2, H - 3, (L, cx, cy) => {
    for (let k = 0; k <= hq; k++) { const v = k / hq, xc = cx + cq * hq * 0.42 * v * v + Math.sin(v * 7 + sm) * 0.8, w = Math.max(0.5, wq * Math.pow(1 - v, 0.75) + (v < 0.12 ? (0.12 - v) * 14 : 0)), yy = cy - k;
      const a0 = Math.round(xc - w), a1 = Math.round(xc + w); L.r(a0 - 1, yy, a1 - a0 + 3, 1, p.o, 0.95);
      const anillo = (k + sm * 3) % 7 === 0 && v < 0.85; L.r(a0, yy, Math.max(1, a1 - a0 + 1), 1, anillo ? p.e : p.c, 1); if (a1 - a0 >= 2) L.r(a0, yy, 1, 1, p.l, 1);
      if (v > 0.25 && v < 0.8 && (k + sm * 5) % 9 === 0) { const lado = (k >> 1) % 2 ? 1 : -1, ex = lado > 0 ? a1 + 1 : a0 - 2; L.r(ex, yy - 1, 2, 1, p.o, 0.9); L.r(ex + (lado > 0 ? 1 : -1), yy - 2, 1, 1, p.l, 0.9); } }
    // el terrón al pie
    for (let y = -2; y <= 2; y++) { const w = Math.round((wq + 4) * Math.sqrt(1 - (y / 2.6) ** 2)); L.r(cx - w, cy + y, w * 2, 1, y < 0 ? '#3e3022' : '#2a2016', 0.9); }
  });
}
/** El sello del bosque en el piso: la quemadura, dos aros y seis glifos (hoja, luna, garra, raíz, hongo). Nivel 2 vivo, 1 su color, 0 la marca. */
/** La laja de roca que salta del piso (el Rugido): una piedra en cuña facetada, la cara de la izquierda clara, la de la derecha en
 * sombra, el canto de arriba con luz y su contorno oscuro; tierra suelta al pie. */
function piedraImg(alto: number, ancho: number, inclina: number, sem: number) {
  if (hayRaices()) return lajaRoca(alto, ancho, inclina, sem);
  const hq = Math.max(6, Math.round(alto / 6) * 6), wq = Math.max(3, Math.round(ancho)), iq = Math.round(inclina * 2) / 2, sm = sem % 4, p = PAL.piedra, W = wq * 2 + Math.ceil(hq * 0.5) + 10, H = hq + 6;
  return hornea(`pd|${hq}|${wq}|${iq}|${sm}`, W, H, W / 2, H - 3, (L, cx, cy) => {
    const punta = cx + iq * hq * 0.35 + (sm - 1.5) * 1.2, quiebre = 0.55 + sm * 0.08;
    for (let k = 0; k <= hq; k++) { const v = k / hq, eje = cx + (punta - cx) * v, w = wq * (v < quiebre ? 1 - v * 0.35 : (1 - quiebre * 0.35) * (1 - (v - quiebre) / (1 - quiebre))), a0 = Math.round(eje - w), a1 = Math.round(eje + w * 0.8), mid = Math.round(eje - w * 0.15), yy = cy - k;
      if (a1 < a0) continue; L.r(a0 - 1, yy, a1 - a0 + 3, 1, p.o, 0.95); L.r(a0, yy, Math.max(1, mid - a0), 1, p.l, 1); L.r(mid, yy, Math.max(1, a1 - mid + 1), 1, (k + sm) % 9 === 0 ? p.o : p.e, 1);
      if (k === hq || (v > quiebre - 0.03 && v < quiebre + 0.03)) L.r(a0, yy, a1 - a0 + 1, 1, p.l, 1); if (k % 5 === 2 && w > 2) L.r(mid - 1, yy, 1, 1, p.c, 1); }
    for (let y = -2; y <= 2; y++) { const w = Math.round((wq + 5) * Math.sqrt(1 - (y / 2.6) ** 2)); L.r(cx - w, cy + y, w * 2, 1, y < 0 ? '#5a4c3a' : '#3a2e22', 0.9); }
    for (let i = 0; i < 4; i++) L.r(cx - wq - 4 + i * (wq * 0.7), cy - 3 + (i % 2), 2, 2, i % 2 ? p.c : p.l, 0.95);
  });
}
/** Pega la raíz entera pero solo lo que asoma del piso (h puntos de la punta hacia abajo): sale y se hunde sin rehornear. */
function pegaRaiz(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, h: number, a: number) {
  if (a <= 0.03 || h < 2) return; const hv = Math.min(s.oy, Math.round(h)); ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(s.c, 0, 0, s.c.width, hv, Math.round(x - s.ox), Math.round(y - hv), s.c.width, hv); ctx.globalAlpha = 1;
}
/** La nube de tormenta horneada como gas (la guía es el gas de las mezclas del alquimista): un campo de densidad de bocanadas anchas, sin
 * contorno; el centro lleno con la cara de luz arriba, la panza en pizarra oscura, y el borde que se deshace en jirones con trama Bayer y
 * deja ver el piso. `fase` (0 a 3) corre las bocanadas un poco: la nube deriva y cambia de forma. `luz` 1: la panza encendida por el rayo. */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const PIZARRA: RGB[] = [[18, 21, 29], [30, 35, 45], [44, 50, 62], [62, 70, 84], [86, 95, 110], [112, 120, 134]];
const nubes = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function nubeImg(r: number, sem: number, luz: number, fase = 0) {
  const rq = Math.round(r * 2) / 2, sm = sem % 5, k = `${rq}|${sm}|${luz}|${fase}`; let sp = nubes.get(k); if (sp) return sp; if (nubes.size > 80) nubes.clear();
  const W = Math.ceil(rx(rq) * 2.6) + 40, H = Math.ceil(ry(rq) * 2.2) + 90, cx = W / 2, cy = H / 2 + 10, c = document.createElement('canvas'); c.width = W; c.height = H;
  const n = Math.round(26 + rq * 8), bs: [number, number, number][] = [];
  for (let i = 0; i < n; i++) { const an = hsh(sm + 1, i) * 6.2832 + Math.sin(fase * 1.5708 + i) * 0.12, rr = Math.sqrt(hsh(i, sm + 4)), br = (13 + 15 * hsh(i, 7 + sm)) * (1.15 - rr * 0.45) * Math.min(1.3, 0.7 + rq * 0.15);
    bs.push([cx + Math.cos(an) * rx(rq) * rr * 0.92 + Math.sin(fase * 1.5708 + i * 2.3) * 3, cy + Math.sin(an) * ry(rq) * rr * 0.8 - br * 0.45 * hsh(i, 9) + Math.cos(fase * 1.5708 + i) * 2, br]); }
  const den = new Float32Array(W * H);
  for (const [bx, by, br] of bs) { const x0 = Math.max(0, Math.floor(bx - br * 1.6)), x1 = Math.min(W - 1, Math.ceil(bx + br * 1.6)), y0 = Math.max(0, Math.floor(by - br * 1.3)), y1 = Math.min(H - 1, Math.ceil(by + br * 1.3));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x - bx) / (br * 1.35), dy = (y - by) / br, q = 1 - dx * dx - dy * dy; if (q > 0) den[y * W + x] += q * q * 1.6; } }
  const img = c.getContext('2d')!.createImageData(W, H), px = img.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = den[i] * (0.85 + 0.3 * hsh(x * 0.13 + fase, y * 0.17)); if (d < 0.05) continue;
    const b = (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    // el borde se deshace en trama (la densidad baja decide cuántos puntos quedan), adentro la masa a media luz y el centro lleno
    if (d < 0.9 && (d / 0.9) ** 1.4 < b) continue; const al = d < 0.9 ? 140 : d < 1.4 ? 200 : 240;
    // la cara de luz: lo que tiene poca nube arriba; la panza: lo que tiene poca nube abajo y lo de la mitad de abajo
    const arriba = y > 5 ? den[i - 5 * W] : 0, abajo = y < H - 5 ? den[i + 5 * W] : 0, baja = (y - cy) / (ry(rq) * 0.9);
    let t = 2 + (arriba < d * 0.55 ? 2 : arriba < d * 0.85 ? 1 : 0) - (baja > 0.25 ? 1 : 0) - (abajo < d * 0.5 ? 1 : 0) - (baja > 0.6 ? 1 : 0);
    t = Math.max(0, Math.min(5, t));
    let col = PIZARRA[t];
    if (luz && abajo < d * 0.6 && baja > 0.2) col = d < 0.8 ? [74, 94, 168] : [142, 166, 232];
    px[i * 4] = col[0]; px[i * 4 + 1] = col[1]; px[i * 4 + 2] = col[2]; px[i * 4 + 3] = luz && col[2] > 160 ? 230 : al; }
  c.getContext('2d')!.putImageData(img, 0, 0); sp = { c, ox: cx, oy: cy }; nubes.set(k, sp); return sp;
}
function selloImg(id: string, r: number, nivel: number, p: Pal) {
  const rq = Math.round(r * 4) / 4, W = Math.ceil(rx(rq) * 2.3) + 10, H = Math.ceil(ry(rq) * 2.3) + 10;
  return hornea(`se|${id}|${rq}|${nivel}|${p.c}`, W, H, W / 2, H / 2, (L, cx, cy) => {
    const q: Pal = nivel >= 1 ? p : { ...p, c: p.e, l: p.c }, RX = rx(rq), RY = ry(rq);
    mancha(L, cx, cy, rq * 1.05, '#0a0806', nivel ? 0.45 : 0.3, 5, 0.08); mancha(L, cx, cy, rq * 0.5, q.o, nivel ? 0.4 : 0.22, 9, 0.12);
    aro(L, cx, cy, rq, 2, q, nivel ? 1 : 0.7); aro(L, cx, cy, rq * 0.74, 1, q, 0.85, nivel >= 1);
    for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + 0.3, gx = cx + Math.cos(an) * RX * 0.87, gy = cy + Math.sin(an) * RY * 0.87, c = nivel >= 2 ? q.l : q.c;
      if (id === 'luna') { for (let k = -3; k <= 3; k++) { const w = Math.round(3 * Math.sqrt(1 - (k / 3.5) ** 2)); L.r(gx - w, gy + k * 0.6, 2, 1, c, 0.95); } }
      else if (id === 'garra') { for (let k = -1; k <= 1; k++) for (let s = 0; s < 5; s++) L.r(gx + k * 3 + s * 0.4 - 1, gy - 2 + s, 1, 1, c, 0.95); }
      else if (id === 'raiz') { for (let s = 0; s < 5; s++) { L.r(gx, gy - 2 + s, 1, 1, c, 0.95); } L.r(gx - 2, gy + 2, 2, 1, c, 0.9); L.r(gx + 1, gy + 1, 2, 1, c, 0.9); }
      else if (id === 'hongo') { L.r(gx - 2, gy - 1, 5, 1, c, 0.95); L.r(gx - 1, gy - 2, 3, 1, c, 0.95); L.r(gx, gy, 1, 2, c, 0.9); }
      else { for (let s = -2; s <= 2; s++) { const w = Math.round(2 * Math.sqrt(1 - (s / 2.6) ** 2)); L.r(gx - w, gy + s * 0.7, w * 2 + 1, 1, c, 0.95); } L.r(gx, gy - 2, 1, 4, q.o, 0.7); } }
    // el centro: tres trazos que giran (el nudo del bosque)
    for (let k = 0; k < 3; k++) for (let s = 0; s < 10; s++) { const v = s / 10, an = k * 2.094 + v * 2.2, xx = cx + Math.cos(an) * RX * 0.4 * (1 - v * 0.7), yy = cy + Math.sin(an) * RY * 0.4 * (1 - v * 0.7); L.r(xx - 1, yy, 2, 1, s < 3 ? q.l : q.c, 0.85); }
  });
}
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0, sub = -1) {
  ctx.save(); ctx.imageSmoothingEnabled = false; const w = window as any, t0 = w.__medirDruida ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j, parte, sub); } finally { ctx.restore(); if (t0) { const pk = (w.__druidaKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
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
/** Una púa curva de pixel en el aire (garra, colmillo): de (x0,y0) a lo largo de `ang`, gruesa al medio y fina en las puntas. */
function curva(L: Lote, x0: number, y0: number, ang: number, l: number, comba: number, g: number, p: Pal, a: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang), n = Math.max(4, Math.round(l));
  for (let k = 0; k <= n; k++) { const v = k / n, off = comba * Math.sin(v * Math.PI) * l * 0.18, x = Math.round(x0 + ca * (v - 0.5) * l - sa * off), y = Math.round(y0 + sa * (v - 0.5) * l + ca * off), w = Math.max(1, Math.round(g * Math.sin(Math.PI * Math.min(1, 0.1 + v * 0.9))));
    L.r(x - 1, y - 1, w + 2, w + 2, p.o, a * 0.85); L.r(x, y, w, w, v > 0.3 && v < 0.75 ? p.l : p.c, a); }
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0, sub = -1) {
  const [px0, py0] = aP(f.x, f.y), px = Math.round(px0), py = Math.round(py0), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  if (t < 0) return;
  switch (f.k) {
    case 'estrella': { const a = (1 - u) * (u < 0.5 ? 1 : 0.6), r = Math.round((4 + 4 * u) * Math.min(1.35, f.s)), y0 = py - f.z;
      for (let yy = -r - 1; yy <= r + 1; yy++) { const w = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (yy / (r + 1.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, p.o, a * 0.8); }
      for (let yy = -r; yy <= r; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r + 0.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, Math.abs(yy) < r * 0.45 ? p.l : p.c, a); }
      const R2 = r * 2 + 5; L.r(px - R2, y0, R2 * 2, 1, p.c, a * 0.8); L.r(px, y0 - R2, 1, R2 * 2, p.c, a * 0.8); L.pinta(ctx); break; }
    case 'onda': { aro(L, px, py, f.r * (0.2 + 0.8 * Math.sqrt(u)), Math.max(1, Math.round(3 * f.s * (1 - u))), p, (1 - u) * 0.9); L.pinta(ctx); break; }
    case 'quemado': { const a = Math.min(1, (1 - u) * 2.5), r = f.r * Math.min(1, 0.4 + t / 0.15); manchaP(ctx, px, py, r, '#0c0a08', a * 0.6, f.sem, 0.3); manchaP(ctx, px, py, r * 0.6, p.o, a * 0.7, f.sem + 3, 0.3);
      if (t < 0.6) manchaP(ctx, px, py - 1, r * 0.35, p.c, (1 - t / 0.6) * 0.7, f.sem + 5, 0.3); break; }
    case 'grietas': { const ab = Math.ceil(Math.min(1, t / 0.15) * 4) / 4, calor = Math.round(Math.max(0, 1 - t / 1.4) * 3) / 3;
      let ex = 0, ey = 0; for (const g of f.g ?? []) for (const [a0, b0] of g.pts) { ex = Math.max(ex, Math.abs(a0 - b0) * 16); ey = Math.max(ey, Math.abs(a0 + b0) * 8); } const W = Math.ceil(ex) * 2 + 12, H = Math.ceil(ey) * 2 + 12;
      if (ab > 0) pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}|${p.c}`, W, H, W / 2, H / 2, (Lq, cx, cy) => pintaGrietas(Lq, cx, cy, f.g ?? [], ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2), p === PAL.lava && calor > 0.3); break; }
    case 'polvo': { const a = Math.min(1, t / 0.08) * (1 - u); for (let i = 0; i < Math.round(10 * KT()); i++) { const an = (i / 10) * 6.2832 + hsh(f.sem, i), rr = f.r * (0.3 + 0.8 * u) * (0.7 + 0.3 * hsh(i, 3)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 4 - u * 8, br = Math.round(4 + 6 * u);
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w, y + yy, w * 2, 1, yy < -br * 0.3 ? p.l : p.c, a * 0.42); } }
      L.pinta(ctx); break; }
    case 'escarcha': { if (hayHielo()) { escarchaPiso(ctx, px, py, f.r * 1.08, t, Math.min(1, (1 - u) * 2.4), f.sem); break; } const a = Math.min(1, (1 - u) * 2), r = f.r * Math.min(1, 0.4 + t / 0.2), W = Math.ceil(rx(r) * 2.2) + 8, H = Math.ceil(ry(r) * 2.2) + 8, rq = Math.round(r * 8) / 8;
      pegaL(ctx, hornea(`es|${rq}|${f.sem % 13}`, W, H, W / 2, H / 2, (Lq, cx, cy) => { mancha(Lq, cx, cy, rq, '#6a9cc0', 0.3, f.sem, 0.35); mancha(Lq, cx, cy, rq * 0.6, '#9ac4e0', 0.32, f.sem + 2, 0.4);
        for (let i = 0; i < 10; i++) { const an = hsh(f.sem, i) * 6.28, rr = rq * (0.4 + 0.6 * hsh(i, f.sem)); for (let k = 0; k < 6; k++) Lq.r(cx + Math.cos(an) * rx(rr) * (0.6 + k * 0.07), cy + Math.sin(an) * ry(rr) * (0.6 + k * 0.07), 1, 1, '#c4dcee', 0.9); } }), px, py, a * 0.85); break; }
    case 'cristales': { const crece = Math.min(1, t / 0.1) * (u > 0.75 ? (1 - u) / 0.25 : 1), a = Math.min(1, (1 - u) * 3), n = Math.round(f.r * (E.tactil ? 0.6 : 1)), pts: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832, rr = 0.15 + 0.55 * hsh(i, f.sem), sq = sitioFx(f.x, f.y, f.x + Math.cos(an) * rr * f.s, f.y + Math.sin(an) * rr * f.s); if (!sq) continue; const [qx, qy] = aP(sq[0], sq[1]); pts.push([Math.round(qx), Math.round(qy), Math.round((9 + 15 * hsh(i + 7, f.sem)) * f.s * crece), 1 + Math.round(2 * hsh(i + 3, f.sem))]); }
      pts.sort((A, B) => A[1] - B[1]);
      if (hayHielo()) { const kh = Math.min(1.45, 0.62 + f.s * 0.42), c2 = t < 0.12 ? crece * (1 + 0.15 * Math.sin(t * 26)) : crece; pts.forEach(([x, y], i) => puaHielo(ctx, x, y, (11 + 17 * hsh(i + 7, f.sem)) * kh, Math.max(-0.45, Math.min(0.45, (x - px) / (34 * Math.max(1, f.s)))), i * 5 + f.sem, a, c2)); break; }
      for (const [x, y, hk, w] of pts) { if (hk < 2) continue; const inc = (x % 3) - 1;
        for (let yy = 0; yy <= hk; yy++) { const hw = Math.round(w * yy / hk), xx = x + Math.round(inc * (hk - yy) * 0.15), ry0 = y - hk + yy;
          L.r(xx - hw - 1, ry0 - (yy === 0 ? 1 : 0), hw * 2 + 3, 1, p.o, a * 0.85); if (hw > 0) L.r(xx - hw, ry0, hw, 1, p.l, a); L.r(xx, ry0, hw + 1, 1, yy > hk * 0.8 ? p.e : p.c, a); } }
      L.pinta(ctx); break; }
    case 'rayo': { const [qx, qy] = aP(f.x2!, f.y2!), x0 = px, y0 = py - f.z, x1 = Math.round(qx), y1 = Math.round(qy) - (f.z2 ?? 0), a = Math.min(1, (1 - u) * 1.8), sem = f.sem + Math.floor(t * 20) * 7;
      rayoPx(L, x0, y0, x1, y1, sem, p, a, Math.max(1, Math.round(1.6 * f.s))); if (u < 0.5) { L.r(x1 - 6, y1, 13, 1, p.l, a); L.r(x1, y1 - 4, 1, 9, p.l, a); L.r(x1 - 3, y1 - 1, 7, 3, p.c, a * 0.8); }
      L.pinta(ctx); break; }
    case 'zarpa': { // las garras: n rayas curvas de hueso que se abren sobre el blanco, gruesas al medio, con su canto oscuro
      if (hayBestias()) { garraDeLuz(ctx, px, py - f.z, f.ang ?? 0, f.n ?? 3, f.s * 0.86, u, p === PAL.luna ? 'hielo' : p === PAL.corteza ? 'verde' : 'sangre'); break; } // (23 dic 2026: tajos de luz que quedan abiertos, render/bestias_luz.ts)
      const ang = f.ang ?? 0, n = f.n ?? 3, a = u < 0.7 ? 1 : (1 - u) / 0.3, l = 40 * f.s * Math.min(1, t / 0.05), y0 = py - f.z, ca = Math.cos(ang + Math.PI / 2), sa = Math.sin(ang + Math.PI / 2);
      for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * 7 * f.s; curva(L, px + ca * off * 1.3, y0 + sa * off * 1.3, ang, l * (1 - Math.abs(i - (n - 1) / 2) * 0.12), 0.9, 2, p, a); }
      L.pinta(ctx); break; }
    case 'arbol': { const cr = Math.min(1, t / 0.42), fin = Math.min(1, (f.d - t) / 0.6); if (parte !== 9) dibRoble(ctx, px, py, t + f.sem % 9, 0.82 * fin, cr * (2 - cr)); break; } // (Despertar del bosque: los robles que se levantan)
    case 'surco': { // el surco en el piso: las rayas de las garras que quedan (o el rastro del remolino), oscuras con su labio de luz
      const [qx, qy] = aP(f.x2!, f.y2!), a = Math.min(1, (1 - u) * 2) * Math.min(1, t / 0.06), n = f.n ?? 3, dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, pasos = Math.max(2, Math.round(l / 2));
      const rastro = f.id === 'rastro';
      for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * (rastro ? 0 : 5 * f.s); for (let k = 0; k <= pasos; k++) { const v = k / pasos, w = rastro ? Math.round(6 * f.s * Math.sin(v * Math.PI) + 2) : Math.max(1, Math.round(2.2 * f.s * Math.sin(v * Math.PI) + 0.6)), x = Math.round(px + dx * v + nx * off), y = Math.round(py + dy * v + ny * off);
          if (rastro) { L.r(x - w, y, w * 2, 2, p.c, a * 0.35 * v); continue; } L.r(x - w, y, w * 2 + 1, 2, p.o, a * 0.85); L.r(x - w, y - 1, w * 2, 1, p.l, a * 0.5); } }
      L.pinta(ctx); break; }
    case 'fauces': { // las fauces que se cierran sobre el blanco: la mandíbula de arriba y la de abajo con sus dientes, que muerden y sueltan
      if (hayBestias()) { mordisco(ctx, px, py - f.z, f.ang ?? 0, u, f.s * 0.72, p === PAL.luna ? 'hielo' : 'sangre', t); break; } // (23 dic 2026: la cabeza de lobo de llama que muerde)
      const cierra = Math.min(1, t / 0.08), a = u < 0.7 ? 1 : (1 - u) / 0.3, s = f.s, y0 = py - f.z, gap = Math.round((1 - cierra) * 16 * s + 2), W2 = Math.round(15 * s), tiembla = cierra >= 1 && t < 0.18 ? Math.round(Math.sin(t * 90)) : 0;
      for (const lado of [-1, 1]) { const yb = y0 + lado * gap + tiembla;
        // la encía: un arco ancho, oscuro y rojo
        for (let k = -W2; k <= W2; k++) { const v = k / W2, arc = Math.round((1 - v * v) * 7 * s), yy = yb + lado * arc; L.r(px + k, yy, 1, Math.round(4 * s), '#2a0404', a * 0.9); L.r(px + k, yy + (lado < 0 ? 1 : 0), 1, Math.max(1, Math.round(2 * s)), '#7a1414', a); }
        // los dientes: triángulos que apuntan adentro, los colmillos más largos a los lados
        for (let k = -W2 + 2; k <= W2 - 2; k += Math.max(3, Math.round(4 * s))) { const v = k / W2, arc = Math.round((1 - v * v) * 7 * s), largo = Math.round((Math.abs(v) > 0.55 && Math.abs(v) < 0.8 ? 8 : 4) * s), yy = yb + lado * arc;
          for (let q = 0; q < largo; q++) { const w = Math.max(1, Math.round((largo - q) / largo * 2 * s)), y = yy - lado * q; L.r(px + k - w, y, w * 2 + 1, 1, p.o, a * 0.8); L.r(px + k - w + 1, y, Math.max(1, w * 2 - 1), 1, q < largo * 0.5 ? p.c : p.l, a); } } }
      L.pinta(ctx); break; }
    case 'luna': { const a = Math.min(1, t / 0.2) * Math.min(1, (f.d - t) / 0.4) * 0.85, y0 = py - f.z - Math.round(u * 8);
      if (conFormaLuz()) { lunaDeLuz(ctx, px, y0 - Math.round(17 * f.s * 1.4) + 4, Math.round(21 * f.s), t, a); break; }
      aro(L, px, y0 - Math.round(17 * f.s * 1.4) + 4, 1.9 * f.s, 1, PAL.lunaS, a * 0.3, false, 0, 6.2832, false); aro(L, px, y0 - Math.round(17 * f.s * 1.4) + 4, 2.4 * f.s, 1, PAL.lunaS, a * 0.15, false, 0, 6.2832, false); L.pinta(ctx);
      pegaL(ctx, spriteFrente('luna', f.s * 1.4, PAL.lunaS, '#6a7894'), px, y0 + 4, a * 0.55); break; }
    case 'aullido': { // los arcos del aullido: salen de la cabeza, se abren hacia arriba, de trazo cortado
      const a = (1 - u) * Math.min(1, t / 0.05), R0 = (8 + 46 * Math.sqrt(u)) * f.s, y0 = py - f.z, ang = f.ang ?? -Math.PI / 2, ab = f.r, n = Math.max(10, Math.round(R0 * ab * (ab > 3 ? 0.3 : 0.7) * (E.tactil ? 0.6 : 1)));
      for (let i = 0; i <= n; i++) { if (i % 4 === 3) continue; const an = ang - ab / 2 + (ab * i) / n, x = Math.round(px + Math.cos(an) * R0), y = Math.round(y0 + Math.sin(an) * R0 * 0.62), g = Math.max(2, Math.round(3.4 * (1 - u * 0.6)));
        L.r(x - 1, y, g + 2, g + 1, p.o, a * 0.7); L.r(x, y, g, g, Math.abs(i - n / 2) < n * 0.25 ? p.l : p.c, a); }
      L.pinta(ctx); break; }
    case 'huellas': { // las huellas de pata que llegan del druida al lobo
      const [qx, qy] = aP(f.x2!, f.y2!), n = Math.max(2, Math.round(Math.hypot(f.x2! - f.x, f.y2! - f.y) / 0.42)), a = Math.min(1, (1 - u) * 2.5);
      for (let i = 1; i <= n; i++) { const v = i / n; if (v > t / 0.6 + 0.02) break; const dx = qx - px, dy = qy - py, l = Math.hypot(dx, dy) || 1, lado = i % 2 ? 1 : -1, x = Math.round(px + dx * v - dy / l * lado * 3), y = Math.round(py + dy * v + dx / l * lado * 2);
        L.r(x - 2, y, 4, 2, p.o, a * 0.8); for (const [ox, oy] of [[-3, -2], [-1, -3], [1, -3], [3, -2]]) L.r(x + ox, y + oy, 1, 1, p.o, a * 0.8); }
      L.pinta(ctx); break; }
    case 'raices': { // una raíz del anillo (sub): brota de golpe, se queda y se hunde
      const q = f.pts?.[sub]; if (!q) break; const tl = t - q[5]; if (tl < 0) break; const dl = f.d - q[5], sube = Math.min(1, tl / 0.09), baja = Math.max(0, (tl - (dl - 0.3)) / 0.3), h = q[2] * sube * (1 - baja) * (sube < 1 ? 1 : 1 + 0.08 * Math.sin(tl * 40) * Math.max(0, 1 - tl * 6));
      const [qx, qy] = aP(q[0], q[1]); if (h < 3) break; manchaP(ctx, Math.round(qx), Math.round(qy), 0.22 + q[3] * 0.03, '#120c06', 0.55 * (1 - baja), q[6] % 50, 0.35);
      pegaRaiz(ctx, p === PAL.piedra ? piedraImg(q[2] * 0.8, q[3] * 1.6, q[4], q[6]) : raizImg(q[2], q[3], q[4], q[6], p), qx, qy, h, 1 - baja * 0.5); break; }
    case 'enreda': { // las raíces enroscadas en los pies del atrapado: parte 1 las de atrás, 2 las de adelante
      const m = f.m, sube = Math.min(1, t / 0.14), baja = Math.max(0, (t - (f.d - 0.3)) / 0.3), al = (modoB() ? 30 : 24) * f.s * sube * (1 - baja); if (al < 3) break;
      if (parte === 1) manchaP(ctx, px, py, 0.32 * f.s, '#120c06', 0.5 * (1 - baja), f.sem % 40, 0.3);
      for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + (f.sem % 7) * 0.4, fr = Math.sin(an) > 0; if ((parte === 1) === fr) continue;
        const [qx, qy] = aP(f.x + Math.cos(an) * 0.3 * f.s, f.y + Math.sin(an) * 0.3 * f.s), inward = -Math.sign(Math.cos(an) - Math.sin(an)) * 0.9 * (i % 2 ? 1 : 0.7) + Math.sin(t * 3 + i) * 0.08;
        const hz = (modoB() ? 30 : 24) * f.s * (0.75 + 0.35 * hsh(i, f.sem)); pegaRaiz(ctx, raizImg(hz, 3.4 * f.s, inward, i + (f.sem % 4), p), qx, qy, hz * sube * (1 - baja), 1 - baja * 0.4); }
      void m; break; }
    case 'esporas': { // la nube de esporas del corro: bocanadas verdes que se abren y suben (tapan, no se suman)
      const a = Math.min(1, t / 0.08) * (1 - u) ** 0.8, n = Math.round(14 * (E.tactil ? 0.6 : 1));
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(f.sem, i), rr = f.r * (0.2 + 0.7 * Math.sqrt(u)) * (0.5 + 0.5 * hsh(i, 2)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 8 - u * 26 * hsh(i, 5), br = Math.round((5 + 7 * hsh(i, 9)) * (0.7 + 0.6 * u));
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w - 1, y + yy, w * 2 + 2, 1, p.o, a * 0.25); L.r(x - w, y + yy, w * 2, 1, yy < -br * 0.35 ? p.l : p.c, a * 0.5); } }
      for (let i = 0; i < 16 * KT(); i++) { const an = hsh(i, f.sem) * 6.2832, rr = f.r * u * hsh(f.sem, i), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 10 - u * 40 * hsh(i, 1); L.r(x, y, 2, 2, i % 3 ? p.l : '#e0d48a', a); }
      L.pinta(ctx); break; }
    case 'nube': { // la nube de tormenta (gas horneado en cuatro formas que se funden: deriva y cambia), su sombra y el destello del rayo en la panza
      const a = Math.min(1, t / 0.3) * Math.min(1, (f.d - t) / 0.5), y0 = py - f.z, dx = Math.round(Math.sin(t * 0.9) * 4 + t * 6), ph = t * 1.2, k0 = Math.floor(ph) % 4, mz = ph - Math.floor(ph);
      manchaP(ctx, px, py, f.r, '#000000', a * 0.3, 3, 0.25);
      const fl = f.n ? Math.max(0, 1 - (j.t - f.n) / 0.22) : 0; if (!(window as any).__poderesDisco && nubarron(ctx, px + dx, y0 + 12, f.r * 25, t, f.id === 'nevada' ? 'nevada' : 'tormenta', Math.min(1, a), fl, f.sem % 32)) break;
      pegaL(ctx, nubeImg(f.r, f.sem, 0, k0), px + dx, y0, a * 0.95); pegaL(ctx, nubeImg(f.r, f.sem, 0, (k0 + 1) % 4), px + dx, y0, a * 0.95 * mz);
      if (fl > 0.05) pegaL(ctx, nubeImg(f.r, f.sem, 1, k0), px + dx, y0, a * fl);
      break; }
    case 'lluvia': { // las rayas del granizo que cae (entre la nube y el piso)
      const a = Math.min(1, t / 0.15) * Math.min(1, (f.d - t) / 0.2), n = Math.round(18 * KT());
      for (let i = 0; i < n; i++) { const an = R() * 6.2832, rr = Math.sqrt(R()) * f.r, [qx, qy] = aP(f.x + Math.cos(an) * rr, f.y + Math.sin(an) * rr), z = rnd(10, f.z - 10), x = Math.round(qx), y = Math.round(qy - z);
        L.r(x - 1, y - 6, 3, 7, p.o, a * 0.5); L.r(x, y - 5, 1, 6, p.l, a * 0.85); }
      L.pinta(ctx); break; }
    case 'falla': { // la grieta de la tierra que escupe fuego: el abismo oscuro, el labio de piedra y la lava adentro (sumada: es fuego)
      const ab = Math.min(1, t / 0.25), a = Math.min(1, (1 - u) * 3), ang = f.ang ?? 0, ca = Math.cos(ang), sa = Math.sin(ang), n = 22, calor = Math.max(0, 1 - Math.max(0, t - (f.d - 1.6)) / 1.6);
      const pts: [number, number, number][] = []; for (let i = 0; i <= n; i++) { const v = i / n - 0.5, sx = Math.sin(i * 1.7 + f.sem) * 0.18 + Math.sin(i * 0.6 + f.sem * 2) * 0.12, [qx, qy] = aP(f.x + ca * v * 2 * f.r * ab - sa * sx, f.y + sa * v * 2 * f.r * ab + ca * sx); pts.push([Math.round(qx), Math.round(qy), Math.sin((v + 0.5) * Math.PI)]); }
      for (let i = 1; i < pts.length; i++) { const [x0, y0, w0] = pts[i - 1], [x1, y1] = pts[i], m = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k < m; k++) { const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m), w = Math.max(1, Math.round((2 + 4 * w0) * ab));
          L.r(x - w - 1, y - 1, w * 2 + 2, 3, '#2a1c12', a); L.r(x - w, y, w * 2, 2, '#080302', a); L.r(x - w - 1, y - 2, w * 2 + 2, 1, '#8a6a50', a * 0.8); } }
      L.pinta(ctx);
      if (calor > 0.05) { for (let i = 1; i < pts.length; i++) { const [x0, y0, w0] = pts[i - 1], [x1, y1] = pts[i], m = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))); for (let k = 0; k < m; k++) { const x = Math.round(x0 + (x1 - x0) * k / m), y = Math.round(y0 + (y1 - y0) * k / m), late = 0.65 + 0.35 * Math.sin(t * 8 + i * 0.7), w = Math.max(1, Math.round((1 + 2.4 * w0) * ab));
          L.r(x - w, y, w * 2, 2, '#a8200a', a * calor * late); L.r(x - Math.max(0, w - 1), y, Math.max(1, w * 2 - 2), 1, '#ff8a1c', a * calor * late); if (w0 > 0.6) L.r(x - 1, y, 2, 1, '#ffcc66', a * calor * late); } }
        L.pinta(ctx, true); }
      break; }
    case 'roca': { // la roca de la Ira que cae del cielo con su cola de fuego (sumada), la sombra que crece donde va a pegar
      const k = Math.min(1, t / f.d), z = f.z * (1 - k) ** 1.4, sx = Math.round(-46 * (1 - k)), x = px + sx, y = py - Math.round(z) - 16;
      manchaP(ctx, px, py, Math.round((0.25 + 0.75 * k) * 4) / 4, '#000000', 0.15 + 0.4 * k, 3, 0.2);
      // la cola de fuego (horneada una vez, sumada: es fuego)
      if (llamasListas() && !(window as any).__poderesDisco) { bolaEn(ctx, 'fuego', x, y, 0.35, 0.9, 19, t); pegaL(ctx, spriteGira('roca', Math.round(((f.ang ?? 0) + t * 6) / 0.7854) * 0.7854, 0.95, PAL.basalto, '#ff8a1c'), x + 1, y + 2, 1); break; }
      pegaL(ctx, hornea('colaRoca', 60, 84, 40, 12, (Lq, cx, cy) => { for (let i = 1; i < 10; i++) { const by = cy - i * 7, br = Math.max(1, Math.round((10 - i) * 1.1)); for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); Lq.r(cx - w - i * 2, by + yy + 70, w * 2, 1, i < 3 ? '#ff9a30' : i < 6 ? '#e0500e' : '#7a1608', 0.55); } } }), x, y - 70, 1, true);
      pegaL(ctx, spriteGira('roca', Math.round(((f.ang ?? 0) + t * 6) / 0.7854) * 0.7854, 1.5, PAL.basalto, '#ff8a1c'), x, y, 1); break; }
    case 'crater': { // el cráter de la roca: el borde levantado, el hoyo oscuro y las grietas al rojo que se enfrían
      const a = Math.min(1, (1 - u) * 2.5), r = f.r * Math.min(1, 0.5 + t / 0.12), calor = Math.max(0, 1 - t / 2);
      manchaP(ctx, px, py, r * 1.15, '#2a1c12', a * 0.75, f.sem, 0.25); manchaP(ctx, px, py, r, '#080402', a * 0.9, f.sem + 1, 0.3);
      if (calor > 0.05) { manchaP(ctx, px, py - 1, r * 0.5, '#a8200a', a * calor * 0.8, f.sem + 2, 0.4); manchaP(ctx, px, py - 1, r * 0.25, '#ff8a1c', a * calor * 0.7, f.sem + 3, 0.4); }
      break; }
    case 'corteza': { // las placas de corteza que vuelan al héroe y se le cierran encima (se ve cómo lo cubren y se apagan)
      const y0 = py - (modoB() ? 46 : 36), cierra = Math.min(1, t / 0.32), a = t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.3), n = 22, e = 1 - (1 - cierra) ** 2;
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(f.sem, i) * 0.4, fr = Math.sin(an) > -0.2; if ((parte === 1) === fr) continue;
        const r0 = 46, r1 = hayRaices() ? 9 : 12, rr = r0 + (r1 - r0) * e, hz = (hsh(i, f.sem) - 0.5) * (modoB() ? 60 : 44), x = Math.round(px + Math.cos(an) * rr), y = Math.round(y0 + hz * (0.4 + 0.6 * e) + Math.sin(an) * rr * 0.4);
        if (hayRaices()) { const s = placaCorteza(i, an + (1 - e) * 5 + i); ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, x - s.ox, y - s.oy); ctx.globalAlpha = 1; continue; }
        L.r(x - 5, y - 3, 11, 7, PAL.corteza.o, a * 0.9); L.r(x - 4, y - 2, 9, 5, i % 3 ? PAL.corteza.c : PAL.corteza.e, a); L.r(x - 4, y - 2, 9, 1, PAL.corteza.l, a); L.r(x - 1, y - 1, 1, 3, PAL.corteza.o, a * 0.8); }
      L.pinta(ctx); break; }
    case 'cabeza': { // el rugido: cuatro zarpazos del oso del primer bosque que rajan el aire alrededor del druida, en cruz
      if (hayBestias()) { const cr = Math.min(1, t / 0.18), e = 1.6 * (0.5 + 0.5 * cr * (2 - cr)), s = osoDeLuz(t < 0.1 ? 0 : Math.min(1, (t - 0.1) / 0.12), e, 'oro', t * 11), tb = t > 0.2 && t < 0.8 ? Math.round(Math.sin(t * 88) * 1.6) : 0; ctx.globalAlpha = Math.min(1, t / 0.07) * Math.min(1, (f.d - t) / 0.38) * 0.93; ctx.drawImage(s.c, px - s.ox + tb, Math.round(py - f.z - u * 10) - s.oy); ctx.globalAlpha = 1; break; } // (23 dic 2026: el oso del primer bosque ruge entero sobre el druida)
      const a = u < 0.6 ? 1 : (1 - u) / 0.4, l = 54 * Math.min(1, t / 0.08), y0 = py - f.z;
      for (let k = 0; k < 4; k++) { const an = k * 1.5708 + 0.785, cx = px + Math.cos(an) * 34, cy = y0 + Math.sin(an) * 20, d = t - k * 0.05; if (d < 0) continue;
        for (let i = 0; i < 3; i++) { const off = (i - 1) * 8; curva(L, cx - Math.sin(an) * off, cy + Math.cos(an) * off * 0.6, an + 0.5, l * (i === 1 ? 1 : 0.85), 0.7, 3, PAL.garra, a); } }
      L.pinta(ctx); break; }
    case 'corre': { const en = (k: number) => aP(f.x + (f.x2! - f.x) * k, f.y + (f.y2! - f.y) * k), k = Math.min(1, t / f.d), lado = en(1)[0] - px >= 0 ? 1 : -1, a = Math.min(1, t / 0.07) * Math.min(1, (f.d - t) / 0.16), a0 = ctx.globalAlpha, sal = Math.sin(k * Math.PI) * 13;
      for (let g = 3; g >= 0; g--) { const kg = k - (g * 0.035) / f.d; if (kg < 0) continue; const [gx, gy] = en(kg), s = loboCorre((t - g * 0.035) * 2.9 + (f.sem % 8) / 8, f.s, 'hielo'); ctx.globalAlpha = a0 * a * (g ? 0.32 - 0.07 * g : 0.96); const X = Math.round(gx), Y = Math.round(gy - sal); if (lado > 0) ctx.drawImage(s.c, X - s.ox, Y - s.oy); else { ctx.save(); ctx.translate(X, Y); ctx.scale(-1, 1); ctx.drawImage(s.c, -s.ox, -s.oy); ctx.restore(); } } ctx.globalAlpha = a0; break; }
    case 'parvada': { // la bandada que sale del cuerpo: cada cuervo con su rumbo, su paso y su aleteo
      const n = f.n ?? 14, a0 = ctx.globalAlpha; for (let i = 0; i < n; i++) { const h1 = ((f.sem * 0.137 + i * 0.618) % 1 + 1) % 1, h2 = ((f.sem * 0.071 + i * 0.381) % 1 + 1) % 1, an = (i / n) * 6.2832 + h1 * 0.9, tt = t - h2 * 0.22; if (tt <= 0) continue; const v = 92 + 80 * h2, gira = (h1 - 0.5) * 1.6, pos = (q: number): [number, number] => { const aa = an + gira * q, l = v * (q - 0.22 * q * q); return [px + Math.cos(aa) * l, py - f.z - Math.abs(Math.sin(q * 2.2 + i)) * 5 + Math.sin(aa) * l * 0.55 - 58 * q * q * (0.5 + h1)]; };
        const [x, y] = pos(tt), [xa, ya] = pos(Math.max(0, tt - 0.05)), T = h2 > 0.55 ? 1.45 : 1.15, L0 = Math.min(1, tt / 0.08) * Math.min(1, (f.d - 0.22 - tt) / 0.35); if (L0 <= 0) continue; for (let g = 2; g >= 0; g--) { const [gx, gy] = g ? pos(Math.max(0, tt - g * 0.035)) : [x, y], s = spriteAve('cuervo', Math.atan2(y - ya, x - xa), (Math.floor(t * 19 + i * 2.7) + 8 - g) & 7, 0, T); ctx.globalAlpha = a0 * L0 * (g ? 0.24 - 0.08 * g : 1); ctx.drawImage(s, Math.round(gx) - s.width / 2, Math.round(gy) - s.width / 2); } } ctx.globalAlpha = a0; break; }
    case 'tentaculo': { // la raíz madre: sale del piso en arco, se retuerce y se vuelve a hundir
      const [qx, qy] = aP(f.x2!, f.y2!), sale = Math.min(1, t / 0.28), hunde = Math.max(0, (t - (f.d - 0.35)) / 0.35), H = 34 * f.s * sale * (1 - hunde), n = 16, g = 5.5 * f.s;
      if (H < 2) break; manchaP(ctx, px, py, 0.32, '#120c06', 0.6, f.sem % 30, 0.3); manchaP(ctx, Math.round(qx), Math.round(qy), 0.32, '#120c06', 0.6, (f.sem + 7) % 30, 0.3);
      if (hayRaices()) { const s = raizArco(qx - px, qy - py, H * 1.25, g * 1.25, f.sem, t * 4.6, { savia: 0.8 }), base = Math.max(py, Math.round(qy)) + 2; ctx.save(); ctx.beginPath(); ctx.rect(px - 400, py - 400, 800, 400 + (base - py)); ctx.clip(); ctx.drawImage(s.c, px - s.ox, py - s.oy); ctx.restore(); break; }
      for (let i = 0; i <= n; i++) { const v = i / n, x = Math.round(px + (qx - px) * v + Math.sin(t * 6 + v * 5) * 3 * Math.sin(v * Math.PI)), y = Math.round(py + (qy - py) * v - Math.sin(v * Math.PI) * H), w = Math.max(1, Math.round(g * (1 - Math.abs(v - 0.5) * 0.7)));
        L.r(x - w - 1, y - w - 1, w * 2 + 3, w * 2 + 3, p.o, 0.95); L.r(x - w, y - w, w * 2 + 1, w * 2 + 1, i % 4 === 0 ? p.e : p.c, 1); L.r(x - w, y - w, w * 2 + 1, 1, p.l, 1);
        if (i % 4 === 2) { L.r(x + w + 1, y - 2, 2, 1, p.o, 0.9); L.r(x + w + 2, y - 3, 1, 1, p.l, 0.9); } }
      L.pinta(ctx); break; }
    case 'sello': { const cre = Math.min(1, t / 0.18), r = f.r * (0.6 + 0.4 * cre), a = Math.min(1, (1 - u) * 2.2), nivel = t < 0.3 ? 2 : u < 0.65 ? 1 : 0;
      if (hayPilaresDeSello()) { selloVivo(ctx, f.id ?? 'hoja', px, py, f.r * 1.08, p === PAL.luna ? 'hielo' : p === PAL.oso ? 'oro' : 'verde', t, f.d); break; } // (23 dic 2026: el sello que arde, render/sello_vivo.ts)
      pegaL(ctx, selloImg(f.id ?? 'hoja', r, nivel, p), px, py, a); break; }
    case 'remolino': if (conFormaLuz() && llamasListas()) { const [n, w] = f.r > 2.4 ? ['vortice_g', 80] : ['vortice_m', 40], e = f.r * 22.6 * (0.6 + 0.4 * Math.min(1, t / 0.16)) / (w as number); pintaFx(ctx, n as string, p === PAL.pluma ? 'ceniza' : p === PAL.nieve || p === PAL.frio ? 'nieve' : 'tierra', cuadroLazo(n as string, t * 1.4, f.sem % 32), px, py - (f.z ?? 0) * 0.5, { serie: parte === 2 ? 1 : 0, alfa: Math.min(1, (1 - u) * 2.2) * 0.92, esc: e > 0.85 && e < 1.2 ? 1 : e }); break; }
      { const brazos = f.z ? 3 : 4, gir = t * 7, rr = f.r * (0.35 + 0.65 * Math.min(1, t / 0.25)), a = Math.min(1, (1 - u) * 2), y0 = py - (f.z ?? 0) * 0.6, paso = E.tactil ? 2 : 1;
      for (let b = 0; b < brazos; b++) for (let k = 0; k < 26; k += paso) { const v = k / 26, an = gir + (b / brazos) * 6.2832 + v * 3.2, rk = rr * (0.15 + 0.85 * v), x = Math.round(px + Math.cos(an) * rx(rk)), y = Math.round(y0 + Math.sin(an) * ry(rk) - (f.z ? 0 : v * 6 * f.s));
        if (parte === 1 && Math.sin(an) > 0) continue; if (parte === 2 && Math.sin(an) <= 0) continue;
        L.r(x - 1, y, 4, 2, p.o, a * 0.5 * (1 - v * 0.5)); L.r(x, y - 1, 3, 1, v > 0.7 ? p.l : p.c, a * (0.4 + 0.6 * v)); }
      L.pinta(ctx); break; }
    case 'hilos': { // los hilos de sangre que vuelven del blanco al lobo
      const h = j.heroe, [hx, hy] = aP(h.x, h.y), hz = pecho(38), a = Math.min(1, (1 - u) * 2);
      for (let s = 0; s < 4; s++) for (let k = 0; k < 10; k++) { const v = ((t * 1.8 + k / 10 + s * 0.13) % 1), sw = Math.sin(v * Math.PI) * (10 + s * 4) * (s % 2 ? 1 : -1), x = Math.round(px + (hx - px) * v), y = Math.round(py - f.z + ((hy - hz) - (py - f.z)) * v - sw * 0.6);
        L.r(x - 1, y - 1, 3, 3, p.o, a * 0.6); L.r(x, y, 2, 2, k % 3 ? p.c : p.l, a); }
      L.pinta(ctx); break; }
  }
}
function dibPiezas(ctx: CanvasRenderingContext2D, aP: AP, lista: Pz[]) {
  const L = LA, Ls = new Lote(); for (const q of lista) { if (q.t < 0) continue; const [x0, y0] = aP(q.x, q.y), x = Math.round(x0), y = Math.round(y0 - q.z), u = q.t / q.d, a = Math.ceil((q.quieto ? Math.min(1, (q.d - q.t) * 1.5) : q.g <= 0 ? Math.min(1, (1 - u) * 2) : 1) * 4) / 4;
    if (q.suma) { Ls.r(x, y, q.s, q.s, q.c, a); continue; }
    if (q.hoja) { const fl = Math.sin(q.t * 9 + q.d * 7) > 0; L.r(x - 1, y - 1, fl ? 4 : 2, fl ? 2 : 3, '#0e0a04', a * 0.6); L.r(x, y - 1, fl ? 3 : 1, fl ? 1 : 2, q.c, a); continue; }
    if (q.g <= 0) { L.r(x - 1, y, q.s + 2, q.s, '#0c0a06', a * 0.35); L.r(x, y - 1, q.s, q.s, q.c, a); continue; }
    L.r(x - 1, y - 1, q.s + 2, q.s + 1, '#100c08', a * 0.8); L.r(x, y - 1, q.s, q.s, q.c, a); if (q.g >= 600) L.r(x, y - 1, 1, 1, '#d6e2ea', a * 0.9); }
  L.pinta(ctx); Ls.pinta(ctx, true);
}

// ---------------------------------------------------------------- los proyectiles: el aliento helado, la zarza y el remolino de polvo
export function proyDruida(p: any): boolean { return !!p?.deHeroe && (p.hab?.id === 'tornado' || p.hab?.id === 'rafaga_artica') && druidaVivo() && mio(); }
const proyEncima = (p: any) => !!p?.deHeroe && PROY_D.has(p.hab?.id) && druidaVivo() && mio();
export function proyectilDruida(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean { return proyDruida(p) ? dibProy(ctx, p, px, py) : false; }
/** El proyectil del druida: el remolino reemplaza al de la casa; la zarza y el aliento van encima de su cometa (desde itemsDruida). */
function dibProy(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  if (!proyEncima(p)) return false;
  const id = p.hab.id, sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, ang = Math.atan2(sy, sx), nace = Math.min(1, p.t / 0.06), L = LA, x = Math.round(px), ca = Math.cos(ang), sa = Math.sin(ang);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
  if (id === 'rafaga_artica') { // el aliento del norte: volutas de aire helado que se enroscan alrededor de un cristal
    const y = Math.round(py - (modoB() ? 36 : 28));
    for (let i = 0; i < 4; i++) { const g0 = p.t * 16 + i * 1.57; for (let k = 0; k < 10; k++) { const an = g0 + k * 0.5, r = 6 + i * 1.5, lx = -4 - k * 1.8, ly = Math.cos(an) * r, xx = Math.round(x + ca * lx - sa * ly * 0.8), yy = Math.round(y + sa * lx + ca * ly * 0.8);
      L.r(xx - 1, yy, 3, 2, PAL.frio.o, (0.5 - k * 0.04) * nace); L.r(xx, yy, 2, 1, k < 3 ? PAL.frio.l : PAL.frio.c, (0.85 - k * 0.07) * nace); } }
    for (let k = 0; k < 6; k++) { const br = 5 - (k >> 1); for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(Math.round(x - ca * (8 + k * 4)) - w, Math.round(y - sa * (8 + k * 4)) + yy, w * 2, 1, PAL.nieve.c, (0.3 - k * 0.04) * nace); } }
    for (let k = 0; k < 7; k++) { const br = Math.round(7 + k * 1.6), cx = Math.round(x - ca * (6 + k * 6) + Math.sin(p.t * 9 + k) * 2), cy = Math.round(y - sa * (6 + k * 6) - k); for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * 1.2 * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(cx - w, cy + yy, w * 2, 1, yy < -br * 0.3 ? PAL.nieve.c : PAL.nieve.e, (0.3 - k * 0.035) * nace); } }
    L.pinta(ctx); pega(ctx, spriteGira('cristal', ang + p.t * 8, 1.4, PAL.frio, PAL.frio.l), x, y, nace); }
  else if (id === 'zarzas') { // la zarza que gira con sus espinas, la savia que gotea detrás
    const y = Math.round(py - (modoB() ? 34 : 28)); for (let k = 1; k < 7; k++) L.r(Math.round(x - ca * k * 3.5), Math.round(y - sa * k * 3.5 + Math.sin(k + p.t * 18)), 2, 2, k % 2 ? PAL.veneno.c : PAL.corteza.c, (0.75 - k * 0.1) * nace); L.pinta(ctx);
    pega(ctx, spriteGira('zarza', p.t * 14, 1.85, PAL.corteza, PAL.veneno.l), x, y, nace); }
  else if (conFormaLuz() && llamasListas()) { const y = Math.round(py), i = cuadroLazo('remolino_m', p.t * 1.25, 5); for (const se of [0, 1]) pintaFx(ctx, 'remolino_m', 'tierra', i, x, y, { serie: se, alfa: nace }); for (let q = 0; q < 9; q++) { const v = hsh(q, 3), an = p.t * (11 + 6 * v) + q, k = Math.round(96 * (0.12 + 0.8 * v)), w = 9 + v * 26; L.r(Math.round(x + Math.cos(an) * w) - 1, Math.round(y - 4 - k + Math.sin(an) * w * 0.25) - 1, 4, 3, '#0e0a06', 0.7 * nace); L.r(Math.round(x + Math.cos(an) * w), Math.round(y - 4 - k + Math.sin(an) * w * 0.25), 2, 1, q % 3 ? C_HOJA[q % 5] : C_TIERRA[q % 4], nace); } L.pinta(ctx); }
  else { // el remolino de polvo: el embudo en bandas que giran (oscuro, polvo y el filo), lo que levanta alrededor y la falda de polvo
    const H = modoB() ? 110 : 88, y = Math.round(py), gir = p.t * 16;
    { const Lq = new Lote(); mancha(Lq, x, y, 0.75, '#000000', 0.18 * nace, 3, 0.2); for (let i = 0; i < 12; i++) { const an = gir * 0.7 + i * 0.52, rr = 0.55 + 0.25 * Math.sin(i * 2.1 + p.t * 5); Lq.r(Math.round(x + Math.cos(an) * rx(rr)), Math.round(y + Math.sin(an) * ry(rr) - 3), 4, 2, i % 2 ? PAL.remolino.c : PAL.remolino.l, 0.5 * nace); } Lq.pinta(ctx); }
    // (el embudo son anillos de viento que giran, uno cada tres puntos de alto y cada vez más anchos: trazos cortados, la mitad de atrás
    // oscura y la de adelante clara, el eje que se mece; entre los anillos se ve a través)
    const lejos = Math.min(1, p.t / 0.18);
    // (el cuerpo del embudo, oscuro y a media luz, para que los anillos se lean como un remolino y no como polvo suelto)
    for (let k = 0; k < H; k += 2) { const v = k / H, w = Math.round(3 + v * v * 22 + v * 5), dx = Math.round(Math.sin(p.t * 7 + v * 4) * 5 * v), aa = nace * Math.min(1, p.t / 0.18) * (v > 0.88 ? (1 - v) / 0.12 : 1);
      L.r(x + dx - w, y - 4 - k, w * 2, 2, PAL.remolino.e, aa * 0.55); L.r(x + dx - Math.round(w * 0.45), y - 4 - k, Math.round(w * 0.5), 2, PAL.remolino.c, aa * 0.4); }
    L.pinta(ctx);
    for (let k = 0; k < H; k += E.tactil ? 4 : 3) { const v = k / H, w = 4 + v * v * 24 + v * 6, dx = Math.sin(p.t * 7 + v * 4) * 5 * v, yy = y - 4 - k, aa = nace * lejos * (v > 0.88 ? (1 - v) / 0.12 : 1), fase = gir * (1.4 - v * 0.5) + k * 0.37, n = Math.max(8, Math.round(w * 0.9));
      for (let i = 0; i < n; i++) { const an = fase + (i / n) * 6.2832, tramo = ((i + (k >> 1)) % 7); if (tramo > 4) continue; const fr = Math.sin(an) > 0, xx = Math.round(x + dx + Math.cos(an) * w), y2 = Math.round(yy + Math.sin(an) * w * 0.28);
        if (fr) { L.r(xx - 2, y2 + 1, 5, 2, PAL.remolino.o, aa * 0.75); L.r(xx - 2, y2, 4, 2, tramo === 1 || tramo === 2 ? PAL.remolino.l : PAL.remolino.c, aa); } else { L.r(xx - 1, y2, 3, 2, PAL.remolino.e, aa * 0.85); } } }
    for (let i = 0; i < 10; i++) { const v = hsh(i, 3), an = gir * (1.2 + v) + i, k = Math.round(H * (0.2 + 0.75 * v)), w = 8 + v * v * 30; L.r(Math.round(x + Math.cos(an) * w), Math.round(y - 4 - k + Math.sin(an) * w * 0.25), 2, 2, i % 3 ? C_TIERRA[i % 4] : C_HOJA[i % 5], nace); }
    L.pinta(ctx); }
  ctx.restore(); return true;
}

/** Todo lo del druida en el orden del mundo. */
export function itemsDruida(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!druidaVivo() || !mio()) return [];
  const out: Item[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const fxp = f.x + f.y;
    if (f.k === 'raices') { const pts = f.pts ?? []; for (let i = 0; i < pts.length; i++) { const q = pts[i]; out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, prof: q[0] + q[1] + 0.05, draw: () => dibFx(ctx, f, aP, j, 0, i) }); } continue; }
    if (f.k === 'enreda' || f.k === 'remolino' || f.k === 'corteza') { const rr = f.k === 'enreda' ? 0.6 : f.k === 'corteza' ? 1 : (f.r ?? 1.5); out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: rr, lado: -1 }, prof: fxp - 0.05, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: rr, lado: 1 }, prof: fxp + 0.12, draw: () => dibFx(ctx, f, aP, j, 2) }); continue; }
    if (f.k === 'luna') { out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, prof: fxp - 0.3, draw: () => dibFx(ctx, f, aP, j) }); continue; }
    if (f.k === 'tentaculo') { out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, prof: (f.x + f.x2! + f.y + f.y2!) / 2, draw: () => dibFx(ctx, f, aP, j) }); continue; }
    const plano = f.k === 'quemado' || f.k === 'grietas' || f.k === 'onda' || f.k === 'escarcha' || f.k === 'surco' || f.k === 'huellas' || f.k === 'sello' || f.k === 'falla' || f.k === 'crater';
    out.push({ que: f.k, mo: 'druida', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + fxp + (f.k === 'quemado' || f.k === 'crater' ? 0.4 : f.k === 'sello' ? 0.45 : 0.5) : fxp + (f.k === 'corre' ? ((f.x2! + f.y2!) - fxp) * Math.min(1, f.t / f.d) + 0.6 : f.k === 'zarpa' || f.k === 'fauces' || f.k === 'estrella' || f.k === 'hilos' ? 1.2 : f.k === 'rayo' || f.k === 'nube' || f.k === 'lluvia' || f.k === 'roca' ? 1.3 : f.k === 'cabeza' && hayBestias() ? -0.35 : f.k === 'cabeza' || f.k === 'aullido' ? 0.95 : 0.1), draw: () => dibFx(ctx, f, aP, j) });
  }
  for (const p of j.proyectiles as any[]) if (proyEncima(p) && p.hab.id === 'zarzas') out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.09, draw: () => { const [x0, y0] = aP(p.x, p.y); dibProy(ctx, p, x0, y0); } });
  // lo que dura: la galerna que gira alrededor, el espíritu del roble detrás del druida
  const h = j.heroe as any, hp = h.x + h.y;
  if (h.huracan > 0 && h.huracanHab === 'huracan') { const rr = 2.2; out.push({ ax: h.x, ay: h.y, rodea: { r: rr, lado: -1 }, caja: [-112, -110, 112, 40], prof: hp - 0.05, draw: () => dibGalerna(ctx, j, aP, rr, 1) }); out.push({ ax: h.x, ay: h.y, rodea: { r: rr, lado: 1 }, caja: [-112, -110, 112, 40], prof: hp + 0.9, draw: () => dibGalerna(ctx, j, aP, rr, 2) }); }
  if (h.buffs?.roble_sabio && !h.muerto) out.push({ prof: hp - 0.08, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; const sw = Math.round(Math.sin(j.t * 1.3) * 2);
    if (hayBestias()) { if (robleT0 < 0 || robleT0 > j.t) robleT0 = j.t; const cr = Math.min(1, (j.t - robleT0) / 0.7); dibRoble(ctx, x0 + 30, y0 - 4, j.t, 0.5 + 0.42 * Math.max(0, 1 - Math.max(0, j.t - robleT0 - 1.4) / 0.8) + 0.05 * Math.sin(j.t * 2.2), cr * (2 - cr)); ctx.restore(); return; }
    pegaL(ctx, spriteFrente('roble', modoB() ? 1.35 : 1.1, PAL.espiritu, '#c8d870'), Math.round(x0) + 22 + sw, Math.round(y0) - 6, (conFormaLuz() ? 0.42 : 0.24) + 0.05 * Math.sin(j.t * 2.2)); ctx.restore(); } });
  // las manchas de savia y sangre en el piso
  if (manchas.length) out.push({ prof: -1e6 + hp, draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; for (const m of manchas) { const [x0, y0] = aP(m.x, m.y); manchaP(ctx, Math.round(x0), Math.round(y0), m.r, m.c, Math.min(0.85, (m.d - m.t) * 0.8), m.sem, 0.35); } ctx.restore(); } });
  // las piezas en franjas de media casilla
  if (pzs.length) { const cub = new Map<number, Pz[]>(), fino = !poderesEncima(); // (6 dic: con `fino`, cubetas de media casilla y a lo ancho, cada una con su ancla: bajo_lo_alto.ts)
    for (const q of pzs) { if (q.t < 0) continue; const k = fino ? Math.round((q.x + q.y) * 2) * 1000 + Math.round((q.x - q.y) * 0.4) : Math.round(q.x + q.y); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
    for (const [k, v] of cub) out.push({ ...(fino ? { ax: v[0].x, ay: v[0].y, prof: Math.round((v[0].x + v[0].y) * 2) / 2 + 0.15 } : { prof: k + 0.15 }), draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; dibPiezas(ctx, aP, v); ctx.restore(); } }); }
  const w = window as any; if (w.__medirDruida) { w.__druidaMs ??= { ms: 0, cuadros: 0 }; w.__druidaMs.cuadros++; for (const it of out) { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); w.__druidaMs.ms += performance.now() - t0; }; } }
  return out;
}
/** La galerna: bandas de nieve que giran alrededor del druida a varias alturas (parte 1 la de atrás, 2 la de adelante). */
function dibGalerna(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, r: number, parte: number) {
  const h = j.heroe, [x0, y0] = aP(h.x, h.y), px = Math.round(x0), py = Math.round(y0), t = j.t, L = LA, paso = E.tactil ? 2 : 1, a0 = Math.min(1, (h as any).huracan / 0.6);
  if (conFormaLuz() && llamasListas()) { ctx.save(); ctx.imageSmoothingEnabled = false; const se = parte === 2 ? 1 : 0; pintaFx(ctx, 'vortice_g', 'nieve', cuadroLazo('vortice_g', t * 1.3, 3), px, py, { serie: se, alfa: a0 * 0.9, esc: 1 }); pintaFx(ctx, 'vortice_m', 'nieve', cuadroLazo('vortice_m', t * 1.7, 19), px, py - 46, { serie: se, alfa: a0 * 0.75, esc: 1, espejo: true }); ctx.restore(); return; }
  ctx.save(); ctx.imageSmoothingEnabled = false;
  for (let b = 0; b < 5; b++) { const hz = 10 + b * (modoB() ? 20 : 16), rr = r * (0.55 + b * 0.16), gir = t * 6 * (b % 2 ? -1 : 1) + b * 1.3;
    for (let k = 0; k < 30; k += paso) { const an = gir + (k / 30) * 4.2, fr = Math.sin(an) > 0; if (parte === 1 && fr) continue; if (parte === 2 && !fr) continue;
      const x = Math.round(px + Math.cos(an) * rx(rr)), y = Math.round(py + Math.sin(an) * ry(rr) - hz), v = k / 30, aa = a0 * Math.sin(v * Math.PI) * (fr ? 0.85 : 0.55);
      L.r(x - 1, y + 1, 5, 2, PAL.frio.o, aa * 0.5); L.r(x, y, 4, 2, v > 0.6 ? PAL.nieve.l : PAL.nieve.c, aa); if (k % 6 === 0) L.r(x + 2, y - 2, 2, 2, PAL.frio.l, aa); } }
  L.pinta(ctx); ctx.restore();
}

/** Las luces del druida: contenidas (la luna, el rayo, el bosque, las esporas); las del fuego enteras. */
export function lucesDruida(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!druidaVivo() || !mio()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'rayo') { const [qx, qy] = aP(f.x2!, f.y2!); out.push({ x: qx, y: qy, h: 10, r: 70 * f.s, c: f.p.rgb, k: 0.42 * (1 - u) }); }
    else if (f.k === 'luna') out.push({ x: px, y: py, h: f.z, r: 90, c: PAL.luna.rgb, k: 0.22 * Math.min(1, (f.d - f.t) / 0.4) });
    else if (f.k === 'falla') out.push({ x: px, y: py, h: 6, r: 90 + f.r * 20, c: PAL.lava.rgb, k: 0.5 * Math.max(0, 1 - Math.max(0, f.t - (f.d - 1.6)) / 1.6) });
    else if (f.k === 'crater' && f.t < 2) out.push({ x: px, y: py, h: 8, r: 80, c: PAL.lava.rgb, k: 0.45 * (1 - f.t / 2) });
    else if (f.k === 'roca') out.push({ x: px, y: py, h: f.z * (1 - Math.min(1, f.t / f.d)) ** 1.4, r: 80, c: PAL.fuego.rgb, k: 0.45 });
    else if (f.k === 'arbol') out.push({ x: px, y: py, h: 90, r: 110, c: PAL.bosque.rgb, k: 0.3 * Math.min(1, f.t / 0.4) * Math.min(1, (f.d - f.t) / 0.6) });
    else if (f.k === 'esporas') out.push({ x: px, y: py, h: 14, r: 70, c: PAL.espora.rgb, k: 0.2 * (1 - u) });
    else if (f.k === 'cabeza') out.push({ x: px, y: py, h: f.z + 30, r: 100, c: PAL.primal.rgb, k: 0.24 * (1 - u) });
    else if (f.k === 'sello' && u < 0.5) out.push({ x: px, y: py, h: 4, r: 40 + f.r * 18, c: f.p.rgb, k: 0.16 * (1 - u * 2) });
    else if (f.k === 'estrella' && f.t < 0.1) out.push({ x: px, y: py, h: f.z, r: 50, c: f.p.rgb, k: 0.25 });
  }
  const h = j.heroe as any, [hx, hy] = aP(h.x, h.y);
  if (h.buffs?.roble_sabio) out.push({ x: hx + 16, y: hy, h: 80, r: 90, c: PAL.bosque.rgb, k: 0.16 });
  if (h.huracan > 0 && h.huracanHab === 'huracan') out.push({ x: hx, y: hy, h: 30, r: 90, c: PAL.frio.rgb, k: 0.14 });
  for (const p of j.proyectiles as any[]) { if (!proyEncima(p)) continue; const [px, py] = aP(p.x, p.y), id = p.hab.id; if (id === 'rafaga_artica') out.push({ x: px, y: py, h: 34, r: 30, c: PAL.frio.rgb, k: 0.18 }); else if (id === 'zarzas') out.push({ x: px, y: py, h: 30, r: 26, c: PAL.veneno.rgb, k: 0.14 }); }
  return out.slice(0, 16);
}
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__druidaPrueba = { fx, PAL, lanzasRaiz, enredar };

/** La nube de gas de la tormenta, para quien la pida (la Tempestad de la arcanista la usa: su nube de bolas se leía de caricatura).
 * `t` el reloj, `a` la fuerza (0 a 1), `luz` 0 a 1 el destello del rayo en la panza. (x, y) es el centro de la nube en pantalla. */
export function nubeGas(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, sem: number, t: number, a: number, luz = 0) {
  if (!(window as any).__poderesDisco && nubarron(ctx, x, y + 14, r * 26, t, 'tormenta', Math.min(1, a), luz * 0.8, sem % 32)) return; // (23 dic 2026: la nube de tormenta simulada, con copete y panza)
  const ph = t * 1.2, k0 = Math.floor(ph) % 4, mz = ph - Math.floor(ph), dx = Math.round(Math.sin(t * 0.9) * 3);
  pegaL(ctx, nubeImg(r, sem, 0, k0), x + dx, y, a * 0.95); pegaL(ctx, nubeImg(r, sem, 0, (k0 + 1) % 4), x + dx, y, a * 0.95 * mz);
  if (luz > 0.05) pegaL(ctx, nubeImg(r, sem, 1, k0), x + dx, y, a * luz);
}
