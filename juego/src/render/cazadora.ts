// Los poderes de la cazadora rehechos (5 dic 2026, modo B). Como los del templario y la arcanista (render/templario.ts,
// render/arcanista.ts): cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo
// claro), lo que queda en el piso un rato y su luz en luces.ts. La cazadora es arco, lanza y bosque:
// - Las flechas se leen en el aire: asta de madera con su canto, la punta de acero (o de brasa, de hielo, de esquirlas), las plumas
//   del color de cada una (pardas, blancas con oro, de halcón con bandas, rojas, blancas azuladas) y la estela de cada materia (el
//   aire que corta, plumas que caen, escarcha, brasas y humo, chispas). Las de fuego llevan además el cometa de fuego de Doom de
//   siempre, con su brillo. Al pegar se clavan en el cuerpo (y tiemblan) o en el piso, con su astilla y su estrella.
// - La flecha nace en el arco: mientras tensa, la flecha montada en el arco (la punta en la mano del arco, encendida del poder) y al
//   soltar sale de ahí. El Abanico de plumas sale en abanico y el Cielo de astas es una andanada que sube y cae a su radio y se queda
//   clavada en el piso.
// - La lanza: la estocada que atraviesa al blanco y sale por detrás; la Furia de lanza, cinco estocadas de a una; el Venablo de
//   trueno, una jabalina de verdad con los rayos que le corren por el asta; la Ira del cielo, la jabalina que vuela al primero y
//   descarga en cada uno.
// - Las trampas son aparatos: el cepo de hierro con sus dientes que se cierra de golpe y muerde; el tótem de cobre con su bobina que
//   chisporrotea y dispara; la vasija de brasas enterrada que respira por sus grietas y revienta en tiestos y fuego; el coto, seis
//   aparatos unidos por un hilo de runas, con las semillas que vuelan de la mano a su sitio.
// - El halcón es un halcón (no el murciélago teñido): grande, de pixel, que ronda en lo alto con su sombra y baja a pegar; la Picada
//   cae desde arriba con las garras; las marcas de presa se leen sobre la cabeza (una mira de cuatro cuñas y la pluma) y en el piso.
// - Bosque: la savia brota en raíces y gotas de ámbar; la Cacería salvaje suena con el cuerno, ondas de oro hasta su radio y la
//   cornamenta sobre la cazadora.
// `__cazadoraVieja` vuelve a todo lo de antes. Solo es dibujo: daño, alcance, tiempos y la partida no cambian.
import { cajasDe, type Caja } from './bajo_lo_alto';
import { bolaDeFuego, colorDePaletas, fluidoDe, ondaEn, polvoEn, regadosFx } from './llamas';
import { choqueEn, hayChoque, rayasVel } from './marcial';
import { conFormaLuz, pintaLuz } from './forma_luz';
import { ciervoDeLuz, hayBestias, loboCorre, mordisco } from './bestias_luz';
import { hayPilaresDeSello, selloVivo } from './sello_vivo';
import { ondaAire } from './aire';
import { hayRaices, raizArco } from './raices';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { chispasLibres } from './energia';
import { prender } from './fuego_especial';
import { Sonido } from '../audio/sonido';
import { Lote, aro, grietasDe, pintaGrietas, aura, pega, mezcla, type Pal, type Grieta } from './templario';
import { manoAhora } from './peso_poder';
import { HABILIDADES } from '../datos/clases';
import { poderes3b, vivo3b } from './poderes3b';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('cazadora'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)
const W_ = () => window as any;

export const cazadoraViva = () => { const w = W_(); return !w.__sinPoderesVivos && !w.__sinMateria && !w.__cazadoraVieja; };
const HABS_C = new Set(['flecha_certera', 'flecha_rastro', 'flecha_ignea', 'flecha_helada', 'andanada', 'flecha_racimo', 'lluvia_flechas', 'flecha_cometa', 'estocada', 'jabalina_rayo',
  'cepo_dientes', 'trampa_chispas', 'furia_lanza', 'mina_brasa', 'furia_tormenta', 'coto_caza', 'llamar_halcon', 'marca_presa', 'espiritu_guardian', 'savia_bosque', 'picada', 'cielo_halcones', 'caceria_salvaje']);
export const esCazadora = (hab: string | undefined) => !!hab && HABS_C.has(hab);
/** Sus poderes de fuego: su fuego de Doom, su color y su resplandor sumado quedan como siempre (regla del fuego). */
const fuegoC = (hab: string | undefined) => hab === 'flecha_ignea' || hab === 'flecha_cometa' || hab === 'mina_brasa' || hab === 'coto_caza';
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => W_().__modoAnim === 'b';
let jRef: Juego | null = null;
/** El héroe de ahora es la cazadora y lo suyo está vivo. */
export const heroeCazadora = () => cazadoraViva() && jRef?.heroe?.d?.clase === 'cazadora';

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
const PAL: Record<string, Pal> = {
  acero: { o: '#1a1c24', c: '#a4acbc', l: '#e8e4d4', e: '#5a6070', rgb: [210, 215, 230] },
  oro: { o: '#2e1c06', c: '#d8a236', l: '#ffe08a', e: '#9a5a14', rgb: [255, 200, 100] },
  presa: { o: '#2a0606', c: '#d8402a', l: '#ffc070', e: '#8a1a10', rgb: [255, 110, 70] },
  fuego: { o: '#3a0c02', c: '#ff7418', l: '#ffe27a', e: '#c42a08', rgb: [255, 130, 40] },
  hielo: { o: '#0e2440', c: '#78c4f4', l: '#d6eefc', e: '#3a78b8', rgb: [150, 210, 255] },
  escarcha: { o: '#24425e', c: '#a8d0ec', l: '#d4eaf8', e: '#6aa2cc', rgb: [190, 225, 255] },
  rayo: { o: '#0a1040', c: '#6c8cff', l: '#a8bcff', e: '#3a50d0', rgb: [130, 160, 255] },
  cobre: { o: '#1e0e06', c: '#c06a2c', l: '#f0b070', e: '#6a3010', rgb: [240, 150, 80] },
  tierra: { o: '#1a120a', c: '#6a5a44', l: '#a8946e', e: '#3a2e20', rgb: [180, 150, 110] },
  bosque: { o: '#0c200e', c: '#5aa040', l: '#c8f080', e: '#2a6020', rgb: [140, 220, 110] },
  savia: { o: '#2a1404', c: '#d8902a', l: '#ffd890', e: '#8a4a10', rgb: [255, 180, 80] },
  espiritu: { o: '#0a2a1e', c: '#6ad8a8', l: '#d0ffe8', e: '#2a8a6a', rgb: [140, 255, 200] },
  madera: { o: '#1a0e06', c: '#8a6038', l: '#d0a870', e: '#4a3018', rgb: [200, 160, 110] },
  sangre: { o: '#1a0202', c: '#8a1208', l: '#c8301c', e: '#4a0804', rgb: [200, 40, 30] },
};
const C_FUEGO: RGB[] = [[240, 170, 80], [230, 110, 30], [190, 50, 14]];
const C_HIELO: RGB[] = [[140, 186, 236], [100, 156, 226], [64, 112, 200]];
const C_RAYO: RGB[] = [[120, 140, 250], [96, 120, 240], [66, 84, 220]];
const C_MADERA: RGB[] = [[160, 120, 70], [110, 80, 46], [200, 168, 120]];
const C_ACERO: RGB[] = [[200, 200, 190], [150, 156, 170], [230, 210, 150]];
const C_TIERRA: RGB[] = [[140, 120, 90], [110, 92, 68], [170, 150, 116]];
const LA = new Lote(), LB = new Lote();

// ---------------------------------------------------------------- las flechas (y la jabalina): formas de pixel que giran
// materiales: 0 nada, 2 madera, 3 canto de la madera, 4 punta, 5 filo de la punta, 6 pluma, 7 banda o canto de la pluma, 8 alma
// encendida de la punta, 9 el atado (cuero y cuerda)
interface TipoFlecha { L: number; hl: number; hw: number; fl: number; fw: number; col: Record<number, string>; o: string; cabeza?: 'racimo' | 'hoja'; sinPluma?: boolean }
const MADERA = { 2: '#7a5430', 3: '#b48a58', 9: '#3a2a1a' };
const TIPOS: Record<string, TipoFlecha> = {
  basica: { L: 30, hl: 7, hw: 2.6, fl: 8, fw: 2.6, o: '#140e08', col: { ...MADERA, 4: '#8a909c', 5: '#e4e2d8', 6: '#8a7a64', 7: '#c8b896', 8: '#e4e2d8' } },
  certera: { L: 32, hl: 8, hw: 2.6, fl: 9, fw: 2.8, o: '#140e08', col: { ...MADERA, 4: '#b0b8c8', 5: '#fff6dc', 6: '#ece4d0', 7: '#d8a236', 8: '#fff2b8' } },
  rastro: { L: 32, hl: 7, hw: 2.8, fl: 10, fw: 3.4, o: '#140e08', col: { ...MADERA, 4: '#b07a34', 5: '#ffd890', 6: '#7a5028', 7: '#e8d8b0', 8: '#ffe08a' } },
  ignea: { L: 31, hl: 7, hw: 3, fl: 8, fw: 2.6, o: '#140604', col: { 2: '#3a2416', 3: '#6a4026', 9: '#2a1408', 4: '#5a1c08', 5: '#ffb040', 6: '#a8301a', 7: '#ff7a2a', 8: '#ffd060' } },
  helada: { L: 31, hl: 8, hw: 3, fl: 8, fw: 2.6, o: '#0a1a2e', col: { 2: '#6a7a86', 3: '#c8dcec', 9: '#3a4a5a', 4: '#5a9ad8', 5: '#e0f4ff', 6: '#d8e8f4', 7: '#78c4f4', 8: '#c8ecff' } },
  racimo: { L: 31, hl: 6, hw: 4.2, fl: 8, fw: 2.6, o: '#100c0a', cabeza: 'racimo', col: { ...MADERA, 4: '#4a4c54', 5: '#c8c4b8', 6: '#5a5048', 7: '#a89a84', 8: '#ffb050' } },
  abanico: { L: 29, hl: 6, hw: 2.4, fl: 8, fw: 2.6, o: '#140e08', col: { ...MADERA, 4: '#9a9ca4', 5: '#ece8dc', 6: '#d8c8a0', 7: '#8a6a40', 8: '#ece8dc' } },
  cometa: { L: 40, hl: 10, hw: 3.6, fl: 11, fw: 3.6, o: '#140604', col: { 2: '#3a2416', 3: '#7a4a28', 9: '#2a1408', 4: '#7a2a0a', 5: '#ffd060', 6: '#c83a1a', 7: '#ffa040', 8: '#ffe890' } },
  jabalina: { L: 52, hl: 11, hw: 3, fl: 0, fw: 0, o: '#0c0e16', cabeza: 'hoja', sinPluma: true, col: { 2: '#5a4430', 3: '#9a7a54', 9: '#2a3a6a', 4: '#8a94b0', 5: '#e0e8ff', 6: '#000000', 7: '#6c8cff', 8: '#c8d8ff' } },
};
const tipoDe = (id: string | undefined, el?: string): string => id === 'flecha_certera' ? 'certera' : id === 'flecha_rastro' ? 'rastro' : id === 'flecha_ignea' ? 'ignea' : id === 'flecha_helada' ? 'helada'
  : id === 'flecha_racimo' ? 'racimo' : id === 'andanada' ? 'abanico' : id === 'flecha_cometa' ? 'cometa' : id === 'jabalina_rayo' || id === 'furia_tormenta' ? 'jabalina' : el === 'fuego' ? 'ignea' : el === 'frio' ? 'helada' : 'basica';
function matFlecha(T: TipoFlecha, u: number, v: number): number {
  // u a lo largo (la punta hacia +u), v a lo ancho; la flecha va de -L/2 (el culatín) a L/2 (la punta)
  const a = Math.abs(v), L2 = T.L / 2, hb = L2 - T.hl;
  if (u > hb && u <= L2) { // la punta
    const k = (u - hb) / T.hl;
    if (T.cabeza === 'racimo') { const d = Math.hypot(u - (hb + T.hl * 0.45), v); if (d <= T.hw) { const sp = Math.abs(Math.sin(Math.atan2(v, u - hb) * 4)) > 0.7 && d > T.hw - 1.4; return sp ? 5 : d < 1.2 ? 8 : v < -0.3 ? 5 : 4; } if (k > 0.85 && a < 1) return 5; return 0; }
    const hw = T.cabeza === 'hoja' ? T.hw * Math.sin(Math.min(1, k * 1.3) * Math.PI) * (1 - k * 0.2) + (k < 0.15 ? 0.8 : 0) : T.hw * (1 - k) + (k < 0.12 ? 0.6 : 0);
    if (a > hw + 0.15) return 0; if (a < 0.55 && k < 0.7) return 8; return v < 0 ? 5 : 4; }
  if (u >= -L2 - 1 && u <= hb) { // el asta, el culatín y las plumas
    if (u < -L2 + 1 && a <= 1) return 9;
    if (!T.sinPluma && u > -L2 + 0.5 && u < -L2 + 0.5 + T.fl) { const k = (u - (-L2 + 0.5)) / T.fl, fw = T.fw * (0.5 + 0.5 * k) * (k > 0.82 ? (1 - k) / 0.18 : 1); if (a > 0.6 && a <= fw + 0.6) return (Math.floor(u * 0.9) % 3 === 0 || a > fw - 0.3) ? 7 : 6; }
    if (T.sinPluma && u > -L2 * 0.25 && u < -L2 * 0.05 && a <= 1.2) return 9; // el atado de la jabalina
    if (a <= 0.65) return v < 0 ? 3 : 2;
    if (T.sinPluma && u < -L2 + 4 && a <= 1.3) return 9;
  }
  return 0;
}
/** El tamaño de cada flecha en el aire (a la escala del juego una de 30 puntos se perdía). */
const ESC_F: Record<string, number> = { basica: 1.25, certera: 1.55, rastro: 1.5, ignea: 1.3, helada: 1.65, racimo: 1.3, abanico: 1.2, cometa: 1.5, jabalina: 1.2 };
const sprFlecha = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
/** La flecha `tipo` girada (32 rumbos) a `esc`: la forma con su contorno oscuro y la luz arriba. */
function flechaImg(tipo: string, ang: number, esc: number) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${tipo}|${st}|${ek}`;
  let s = sprFlecha.get(k); if (s) return s;
  const T = TIPOS[tipo], R0 = Math.ceil((T.L / 2 + 3) * ek) + 3, Wd = R0 * 2, c = document.createElement('canvas'); c.width = c.height = Wd;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(Wd * Wd);
  for (let py = 0; py < Wd; py++) for (let px = 0; px < Wd; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * Wd + px] = matFlecha(T, dx * ca + dy * sa, -dx * sa + dy * ca); }
  // el contorno oscuro de un punto, para que se lea sobre arena, nieve y piso oscuro
  x.fillStyle = T.o; x.globalAlpha = 0.9;
  for (let py = 0; py < Wd; py++) for (let px = 0; px < Wd; px++) { if (mat[py * Wd + px]) continue; let b = false; for (const [qx, qy] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) if (qx >= 0 && qy >= 0 && qx < Wd && qy < Wd && mat[qy * Wd + qx]) b = true; if (b) x.fillRect(px, py, 1, 1); }
  x.globalAlpha = 1;
  for (let py = 0; py < Wd; py++) for (let px = 0; px < Wd; px++) { let m = mat[py * Wd + px]; if (!m) continue;
    // lo de arriba de la madera y de la pluma toma el canto claro (la luz de arriba a la izquierda)
    if ((m === 2 || m === 6) && py > 0 && !mat[(py - 1) * Wd + px]) m = m === 2 ? 3 : 7;
    x.fillStyle = T.col[m] ?? '#ff00ff'; x.fillRect(px, py, 1, 1); }
  s = { c, ox: R0, oy: R0 }; if (sprFlecha.size > 900) sprFlecha.clear(); sprFlecha.set(k, s); return s;
}
/** Solo la mitad de atrás de la flecha (lo que asoma de lo que se clavó): el asta y las plumas, el resto adentro. */
function flechaClavadaImg(tipo: string, ang: number, esc: number) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `cl|${tipo}|${st}|${ek}`;
  let s = sprFlecha.get(k); if (s) return s;
  const T = TIPOS[tipo], full = flechaImg(tipo, ang, esc), Wd = full.c.width, c = document.createElement('canvas'); c.width = c.height = Wd;
  const x = c.getContext('2d')!; x.drawImage(full.c, 0, 0);
  // se borra lo que quedó adentro: de la mitad (un poco pasada) a la punta
  const an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), corte = -T.L * 0.02; x.globalCompositeOperation = 'destination-out';
  for (let py = 0; py < Wd; py++) for (let px = 0; px < Wd; px++) { const dx = (px - full.ox + 0.5) / ek, dy = (py - full.oy + 0.5) / ek; if (dx * ca + dy * sa > corte) x.fillRect(px, py, 1, 1); }
  s = { c, ox: full.ox, oy: full.oy }; sprFlecha.set(k, s); return s;
}

// ---------------------------------------------------------------- el halcón de pixel, grande (adaptado de spriteAve de presencias.ts)
interface PalAve { o: string; d: string; m: string; l: string; s: string; p: string; b: string; pico: string; picoL: string; ojo: string; ojoD: string }
const AVE: PalAve = { o: '#140a04', d: '#3a2412', m: '#6a4826', l: '#9c7446', s: '#caa068', p: '#ecdcb8', b: '#2a1a0c', pico: '#e0a838', picoL: '#fff0b0', ojo: '#ffd040', ojoD: '#140a04' };
const avesHechas = new Map<string, HTMLCanvasElement>();
/** El halcón: rumbo de pantalla (16), aleteo (0..7), plegado (0 a 1) y su escala (1 son unos 22 puntos de envergadura). */
function halconImg(ang: number, fase: number, plegado: number, esc: number): HTMLCanvasElement {
  const ai = ((Math.round(ang / (Math.PI / 8)) % 16) + 16) % 16, pl = Math.round(plegado * 4) / 4, ek = Math.round(esc * 4) / 4, k = `${ai}|${fase}|${pl}|${ek}`;
  let c = avesHechas.get(k); if (c) return c;
  // visto desde arriba (la cámara mira desde lo alto): el rumbo hacia +x, las alas abiertas a los lados en una M baja. El aleteo
  // acorta el ala (escorzo) y la lleva atrás; plegado (la picada), las alas pegadas al cuerpo.
  const N = Math.ceil(30 * ek) | 1, C = N / 2, h = (ai * Math.PI) / 8, ca = Math.cos(h), sa = Math.sin(h);
  const fl = Math.cos((fase / 8) * Math.PI * 2), sp = (0.62 + 0.38 * Math.abs(fl)) * (1 - 0.75 * pl), atras = (fl < 0 ? 1.2 : 0) + pl * 5;
  const enPol = (x: number, y: number, P: number[][]) => { let d = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [xa, ya] = P[a], [xb, yb] = P[b]; if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) d = !d; } return d; };
  const ala = (s2: number) => [[2, 1.2 * s2], [1.6, 6.5 * sp * s2], [-0.6 - atras * 0.6, 11.5 * sp * s2], [-2.6 - atras, 13 * sp * s2], [-3.6 - atras, 11.8 * sp * s2], [-3.4 - atras * 0.7, 6.5 * sp * s2], [-2.2, 1.4 * s2]];
  const AL = [ala(1), ala(-1)], COLA = [[-3.4, 1.1], [-8.6, 2.6], [-9.2, 0], [-8.6, -2.6], [-3.4, -1.1]];
  const lab = new Uint8Array(N * N), tt = new Float32Array(N * N);
  for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
    const sx = (xx + 0.5 - C) / ek, sy = (yy + 0.5 - C) / ek, lx = sx * ca + sy * sa, ly = -sx * sa + sy * ca; let v = 0, tv = 0;
    for (const A of AL) if (enPol(lx, ly, A)) { v = 5; tv = Math.abs(ly) / (13 * sp + 0.01); }
    if (enPol(lx, ly, COLA)) { v = 4; tv = (-lx - 3.4) / 5.8; }
    if ((lx / 4.6) ** 2 + (ly / 1.9) ** 2 < 1) v = 1;
    if ((lx - 4.9) ** 2 + ly ** 2 < 3.4) v = 2;
    if (lx > 6.3 && lx < 7.9 && Math.abs(ly) < 0.9 - (lx - 6.3) * 0.5) v = 3;
    lab[yy * N + xx] = v; tt[yy * N + xx] = tv;
  }
  c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, img = g.createImageData(N, N), d = img.data;
  const hex = (s3: string) => [parseInt(s3.slice(1, 3), 16), parseInt(s3.slice(3, 5), 16), parseInt(s3.slice(5, 7), 16)];
  const pon = (i2: number, col: string) => { const [r, gg, b] = hex(col); d[i2 * 4] = r; d[i2 * 4 + 1] = gg; d[i2 * 4 + 2] = b; d[i2 * 4 + 3] = 255; };
  const en = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && lab[y * N + x] > 0;
  for (let yy = 0; yy < N; yy++) for (let xx = 0; xx < N; xx++) {
    const i2 = yy * N + xx, v = lab[i2];
    if (!v) { if (en(xx - 1, yy) || en(xx + 1, yy) || en(xx, yy - 1) || en(xx, yy + 1)) pon(i2, AVE.o); continue; }
    const arriba = !en(xx, yy - 1), abajo = !en(xx, yy + 1), tv = tt[i2], sx = (xx + 0.5 - C) / ek, sy = (yy + 0.5 - C) / ek, lx = sx * ca + sy * sa;
    if (v === 3) { pon(i2, arriba ? AVE.picoL : AVE.pico); continue; }
    if (v === 2) { pon(i2, lx > 5.3 && lx < 6 ? AVE.ojo : arriba ? AVE.p : AVE.s); continue; } // (la cabeza clara del halcón de la ceniza, con el ojo de oro)
    if (v === 1) { pon(i2, arriba ? AVE.l : abajo ? AVE.d : (xx + yy) % 4 === 0 ? AVE.s : AVE.m); continue; }
    if (v === 4) { pon(i2, tv > 0.85 ? AVE.p : Math.floor(tv * 6) % 2 ? AVE.b : AVE.m); continue; }
    // el ala: el borde de ataque claro, las cobijas, las secundarias más oscuras atrás y las primarias negras en la punta, con sus dedos
    const borde = lx > 0.6 - tv * 2.6, punta = tv > 0.74, trasero = lx < -2.4 - tv * 1.2;
    pon(i2, punta ? ((Math.floor(lx * 1.3 + tv * 9) % 2) ? AVE.b : AVE.o) : borde ? (arriba ? AVE.s : AVE.l) : trasero ? AVE.d : (Math.floor(tv * 7) % 3 === 2 ? AVE.d : AVE.m));
  }
  g.putImageData(img, 0, 0); if (avesHechas.size > 600) avesHechas.clear(); avesHechas.set(k, c); return c;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'impacto' | 'cristales' | 'humo' | 'clavada' | 'estrella' | 'polvo' | 'quema' | 'escarcha' | 'quemaRayo' | 'onda' | 'grietas' | 'metralla' | 'estocada' | 'cae' | 'mira' | 'sigilo' | 'raices' | 'cuerno'
  | 'jauria' | 'muerde' | 'jabalinaVuela' | 'tiesto' | 'garras' | 'picada' | 'semilla' | 'pluma' | 'cepoMuerde' | 'motaFria' | 'chispaArco' | 'sube' | 'cornamenta';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; ang?: number; tipo?: string; m?: any; pts?: number[][]; ox?: number; oy?: number; vx?: number; vy?: number; vz?: number;
  x2?: number; y2?: number; z2?: number; g?: Grieta[]; hecho?: boolean; cuelga?: boolean; luz?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 90 : 180);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { fuego: 'fuego', hielo: 'frio', escarcha: 'frio', rayo: 'rayo', cobre: 'tierra', tierra: 'tierra', bosque: 'hoja', savia: 'vela', espiritu: 'animas', sangre: 'sangre', acero: 'piedra', madera: 'tierra', presa: 'sangre' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if ((o as any).pts && (o.k as string === 'llamas' || o.k as string === 'cristales' || o.k as string === 'puas')) (o as any).pts = regadosFx(o.x, o.y, (o as any).pts); if (fluidoDe(o as any, fluido((o as any).p ?? PAL.acero))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.acero, ...o } as Fx; fxs.push(f); return f; }
(W_().__limpiadores ??= []).push(() => { fxs.length = 0; vistas.clear(); trampas.clear(); });
W_().__cazadoraFx = fxs;
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
function chispas(x: number, y: number, z: number, n: number, cs: RGB[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120, reb = 1, d0 = 0.25, d1 = 0.55) {
  const base = Math.atan2(uy, ux);
  chispasLibres(Math.round(n * KT()), () => { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1); return { x, y, z: z + rnd(-4, 4), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), t: 0, d: rnd(d0, d1), c: cs[Math.floor(R() * cs.length)], s: 2, reb }; });
}
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); if (golpeHecho.size > 400) golpeHecho.clear(); return true; }
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));
const cerca = (j: Juego, x: number, y: number, r = 0.9) => { let b: any = null, bd = r; for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } return b; };
/** El ángulo de pantalla de un rumbo del mundo. */
const angPant = (vx: number, vy: number) => Math.atan2((vx + vy) / 2, vx - vy);

// ---------------------------------------------------------------- recetas: cada flecha en el blanco
/** La flecha que pega: se clava en el cuerpo (o en el piso si no hay a quién), la estrella del color, astillas y sangre. */
let ev0: { ux?: number; uy?: number } = {};
function pegaFlecha(j: Juego, m: any, x: number, y: number, z: number, ang: number, tipo: string, fuerte: boolean, clavar = true) {
  const T = TIPOS[tipo], p = tipo === 'ignea' || tipo === 'cometa' ? PAL.fuego : tipo === 'helada' ? PAL.hielo : tipo === 'rastro' || tipo === 'certera' ? PAL.oro : PAL.acero, ux = Math.cos(ang), uy = Math.sin(ang);
  const certera3b = tipo === 'certera' && vivo3b('flecha_certera'); // (13 dic, segunda vuelta: la certera sin el sol de rayos ni el aro del piso)
  if (!certera3b) fx({ k: 'impacto', x, y, z, d: 0.22 + (fuerte ? 0.06 : 0), s: (fuerte ? 1.6 : 1.3) * (tipo === 'certera' ? 1.15 : 1), p });
  if (tipo !== 'basica' && tipo !== 'abanico' && !certera3b) fx({ k: 'onda', x, y, d: 0.28, r: tipo === 'certera' ? 0.9 : 0.7, p, s: 1.2 });
  chispas(x, y, z, fuerte ? 7 : 4, tipo === 'helada' ? C_HIELO : tipo === 'ignea' ? C_FUEGO : C_MADERA, 1.2, 3, ux - uy * 0.0, uy, 2.4, 80, 1, 0.25, 0.5);
  const wx = (ev0.ux ?? 1), wy = (ev0.uy ?? 0);
  for (let i = 0; i < Math.round((fuerte ? 4 : 2) * KT()); i++) { const an = Math.atan2(wy, wx) + Math.PI + rnd(-1, 1), v = rnd(1, 2.5); fx({ k: 'tiesto', x, y, z, d: 1, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 130), ang: rnd(0, 6.28), p: PAL.madera }); }
  if (m && !m.huesos) for (let i = 0; i < Math.round((fuerte ? 5 : 3) * KT()); i++) { const an = Math.atan2(wy, wx) + rnd(-0.7, 0.7), v = rnd(1.2, 3); fx({ k: 'tiesto', x, y, z, d: 1.6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(20, 90), ang: 0, p: PAL.sangre }); }
  if (clavar && T && m && !m.muerto) {
    // dónde queda en el cuerpo, relativo a sus pies en pantalla (un poco al azar alrededor del pecho)
    const ox = Math.round(rnd(-4, 4) - ux * 3), oy = -Math.round(z + rnd(-6, 4)), f = fx({ k: 'clavada', x: m.x, y: m.y, z, d: 2.6, m, ox, oy, ang: ang + rnd(-0.25, 0.25), tipo, p });
    if (f && (W_().__cazadoraClavadas ?? 0) > 6) f.d = 1.4;
  } else if (clavar) fx({ k: 'clavada', x, y, z: 0, d: 2.2, ang: ang + 0.6, tipo, p });
  if (fuerte && m && !m.huesos) chispas(x, y, z, 5, [[160, 20, 14], [110, 10, 8]], 1, 2.5, ux, uy, 1.4, 60, 0, 0.3, 0.6);
}

/** Un golpe de un poder de la cazadora en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeCazadora(ev: any): boolean {
  if (!cazadoraViva() || !esCazadora(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, hab = ev.hab as string, m = cerca(j, x, y, 0.4);
  const ang = angPant(ev.ux ?? 1, ev.uy ?? 0); ev0 = ev; if (m && (fuegoC(hab) || hab === 'flecha_racimo') && ev.elem !== 'rayo') golpeFuego.set(m, t);
  if (m && TINTE_FLECHA[hab]) golpeTinte.set(m, [TINTE_FLECHA[hab], 0.55, t]);
  switch (hab) {
    case 'flecha_certera': case 'flecha_rastro': case 'andanada': {
      pegaFlecha(j, m, x, y, z, ang, tipoDe(hab), fuerte); choqueEn(x, y, z, ang, hab === 'andanada' ? 0.55 : fuerte ? 1 : 0.8, { rampa: hab === 'flecha_rastro' ? 'sangre' : 'chi', raya: 40 });
      if (hab === 'flecha_certera' && vivo3b('flecha_certera')) return true; // (13 dic, segunda vuelta: sin el sol de rayos ni el aro; el impacto puntual es de render/poderes3b.ts)
      if (hab === 'flecha_certera' && fuerte) fx({ k: 'onda', x, y, d: 0.25, r: 0.6, p: PAL.oro });
      if (hab === 'flecha_rastro' && m) ponerMira(m, 0);
      // (a la escala del juego se leían finas: el golpe de la de poder se abre grande, con su estrella y su onda en el piso)
      if (hab === 'flecha_certera') { fx({ k: 'impacto', x, y, z, d: 0.34, s: 3.4, p: PAL.oro }); fx({ k: 'onda', x, y, d: 0.4, r: 1.3, t: -0.04, p: PAL.oro, s: 1.5 }); fx({ k: 'estrella', x, y, z, d: 0.18, s: 1.5, p: PAL.oro }); fx({ k: 'onda', x, y, d: 0.32, r: 0.85, p: PAL.oro, s: 1.4 }); chispas(x, y, z, 8, [[230, 170, 70], [190, 120, 40]], 2, 5, ev.ux ?? 0, ev.uy ?? 0, 1.4, 90, 1, 0.2, 0.45); }
      if (hab === 'flecha_rastro') { fx({ k: 'impacto', x, y, z, d: 0.36, s: 3.6, p: PAL.presa }); fx({ k: 'impacto', x, y, z, d: 0.3, s: 2.3, p: PAL.sangre }); fx({ k: 'estrella', x, y, z, d: 0.2, s: 1.6, p: PAL.presa }); fx({ k: 'onda', x, y, d: 0.36, r: 1.15, p: PAL.presa, s: 1.6 }); fx({ k: 'onda', x, y, d: 0.3, r: 0.7, t: -0.06, p: PAL.sangre, s: 1.2 }); chispas(x, y, z, 18, [[170, 22, 14], [120, 12, 8], [210, 60, 40]], 2, 5, ev.ux ?? 0, ev.uy ?? 0, 1.3, 80, 0, 0.3, 0.7); }
      return hab === 'andanada'; // (la certera y la de rastro dejan además la materia de la casa)
    }
    case 'flecha_ignea': {
      pegaFlecha(j, m, x, y, z, ang, 'ignea', fuerte); choqueEn(x, y, z, ang, 0.8, { rampa: 'fuego', raya: 36 }); if (unaVez('ignB' + Math.round(x * 2) + Math.round(y * 2), t, 0.1)) bolaDeFuego(x, y, fuerte ? 27 : 21, 'fuego', { z: z * 0.8 });
      if (unaVez('ign' + Math.round(x * 3) + Math.round(y * 3), t, 0.15)) { fx({ k: 'quema', x, y, d: 3, r: 0.75, p: PAL.fuego }); chispas(x, y, z, 10, C_FUEGO, 1.5, 4, 0, 0, 6.3, 140, 1, 0.3, 0.7); }
      return false; // (la materia de fuego de la casa queda: lo de aquí va encima)
    }
    case 'flecha_helada': {
      pegaFlecha(j, m, x, y, z, ang, 'helada', fuerte); choqueEn(x, y, z, ang, 0.8, { rampa: 'hielo', raya: 36 });
      fx({ k: 'escarcha', x, y, d: 2.6, r: 0.9, p: PAL.escarcha }); fx({ k: 'onda', x, y, d: 0.3, r: 1, p: PAL.hielo });
      if (unaVez('hel' + Math.round(x * 3) + Math.round(y * 3), t, 0.3)) { const pts: number[][] = []; for (let i = 0; i < Math.round(7 * KT() + 2); i++) { const an = (i / 7) * 6.28 + R() * 0.5, rr = rnd(0.35, 0.75); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(12, 26), Math.round(rnd(4, 6)), Math.cos(an) * 0.2]); } fx({ k: 'cristales', x, y, d: 1.8, pts }); }
      for (let i = 0; i < Math.round(5 * KT()); i++) { const an = R() * 6.28, v = rnd(1.5, 3.5); fx({ k: 'tiesto', x, y, z, d: 1, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(60, 140), ang: rnd(0, 6.28), p: PAL.hielo }); }
      chispas(x, y, z, 12, C_HIELO, 1.5, 4.5, 0, 0, 6.3, 110, 1, 0.3, 0.6);
      fx({ k: 'impacto', x, y, z, d: 0.34, s: 3.4, p: PAL.hielo }); fx({ k: 'estrella', x, y, z, d: 0.2, s: 1.7, p: PAL.hielo }); fx({ k: 'onda', x, y, d: 0.4, r: 1.5, t: -0.04, p: PAL.hielo, s: 1.6 }); // (el golpe que se lee de lejos)
      for (let i = 0; i < 5 * KT(); i++) fx({ k: 'motaFria', x: x + rnd(-0.4, 0.4), y: y + rnd(-0.4, 0.4), z: rnd(10, z + 10), d: rnd(0.6, 1.1), vz: rnd(-10, 10), p: PAL.hielo });
      return false; // (y la materia de hielo de la casa)
    }
    case 'flecha_racimo': {
      // la metralla: la punta revienta en esquirlas que salen en corro, el polvo y el piso picado a su radio
      if (ev.area) { if (unaVez('rac' + Math.round(x * 4) + Math.round(y * 4), t, 0.2)) { chispas(x, y, z * 0.6, 3, C_ACERO, 1, 2.5); fx({ k: 'estrella', x, y, z: z * 0.7, d: 0.12, s: 0.7, p: PAL.acero }); } return true; }
      if (!unaVez('racimo', t, 0.12)) return true;
      metralla(x, y, z, 2.2, fuerte); if (hayChoque()) for (let i = 0; i < (E.tactil ? 3 : 5); i++) { const an = (i / 5) * 6.2832 + R() * 0.7, q = i ? rnd(0.7, 1.5) : 0; bolaDeFuego(x + Math.cos(an) * q, y + Math.sin(an) * q, i ? rnd(13, 19) : 26, 'fuego', { z: i ? 4 : z * 0.7, t: -0.05 * i, luz: i ? 0.4 : 1 }); } return true;
    }
    case 'flecha_cometa': {
      chispas(x, y, z, fuerte ? 12 : 8, C_FUEGO, 2, 5, ev.ux, ev.uy, 1.6, 140, 1, 0.3, 0.7);
      fx({ k: 'estrella', x, y, z, d: 0.2, s: 1.4, p: PAL.fuego });
      if (!ev.area && unaVez('cmq' + Math.round(x * 3) + Math.round(y * 3), t, 0.2)) fx({ k: 'quema', x, y, d: 3.5, r: 0.7, p: PAL.fuego });
      return false; // (el fuego de la casa queda)
    }
    case 'jabalina_rayo': {
      fx({ k: 'quemaRayo', x, y, d: 2.8, r: 0.7, p: PAL.rayo }); fx({ k: 'onda', x, y, d: 0.28, r: 0.9, p: PAL.rayo });
      fx({ k: 'chispaArco', x, y, z, d: 0.22, p: PAL.rayo });
      if (hayChoque()) { const hh = j.heroe as any; choqueEn(x, y, z, ang, 1.1, { rampa: 'azul', raya: 52 }); ondaEn(x, y, fuerte ? 1.9 : 1.5, 'rayo'); if (unaVez('jabR', t, 0.12)) for (const q of [0, 1]) (j.efectos as any[]).push({ id: 'arco_cadena', x: hh.x, y: hh.y, x2: x, y2: y, t: -0.04 * q, dir: 0, escala: 1, z: 0, dur: 0.36, za: 40, zb: z, suave: q > 0, sem: Math.floor(R() * 1e6) }); }
      chispas(x, y, z, 12, C_RAYO, 2, 5, ev.ux, ev.uy, 2.2, 120, 1, 0.15, 0.4); return true;
    }
    case 'furia_tormenta': {
      fx({ k: 'quemaRayo', x, y, d: 3.2, r: 0.85, p: PAL.rayo }); fx({ k: 'onda', x, y, d: 0.3, r: 1.1, p: PAL.rayo });
      fx({ k: 'chispaArco', x, y, z, d: 0.26, p: PAL.rayo }); chispas(x, y, z, 12, C_RAYO, 2, 5, 0, 0, 6.3, 140, 1, 0.15, 0.4); sacude(0.1); return true;
    }
    case 'estocada': case 'furia_lanza': {
      if (hab === 'estocada' && poderes3b()) return true; // (13 dic, segunda vuelta: la línea, las chispas y la punta van en render/poderes3b.ts)
      // (la estocada misma va con el golpe del héroe, en seguir: aquí lo que sale por detrás del blanco)
      const ux = ev.ux ?? 1, uy = ev.uy ?? 0;
      chispas(x + ux * 0.2, y + uy * 0.2, z, fuerte ? 9 : 5, m?.huesos ? [[230, 220, 190], [180, 170, 150]] : [[170, 22, 14], [120, 12, 8], [210, 60, 40]], 2, 5, ux, uy, 0.9, 70, 0, 0.3, 0.6);
      fx({ k: 'estrella', x, y, z, d: 0.14, s: hab === 'estocada' ? 1.1 : 0.85, p: hab === 'estocada' ? PAL.acero : PAL.oro });
      if (hab === 'furia_lanza' && unaVez('fur' + Math.round(x * 3) + Math.round(y * 3), t, 0.06)) { fx({ k: 'impacto', x, y, z, d: 0.26, s: 2.6, p: PAL.oro }); fx({ k: 'onda', x, y, d: 0.3, r: 0.9, p: PAL.oro, s: 1.5 }); chispas(x, y, z, 6, [[255, 190, 90], [230, 130, 40]], 2, 5, ux, uy, 1.2, 90, 1, 0.2, 0.4); } // (cada estocada de la Furia revienta en el blanco: pesaba menos que antes)
      return false; // (el tajo de la casa en el blanco queda, con su peso: lo de aquí va encima)
    }
    case 'lluvia_flechas': { if (unaVez('ll' + Math.round(x * 3) + Math.round(y * 3), t, 0.3)) chispas(x, y, z * 0.7, 3, C_MADERA, 1, 2.5); return true; }
    case 'picada': { if (m) ponerMira(m, 0.1); chispas(x, y, z, 6, [[170, 22, 14], [120, 12, 8]], 1.5, 3.5, 0, 0, 6.3, 80, 0, 0.3, 0.6); for (let i = 0; i < 3 * KT(); i++) pluma(x, y, z); return true; }
    case 'cielo_halcones': { if (m && unaVez('cielo' + m.id, t, 0.5)) ponerMira(m, 0); if (R() < 0.5 * KT()) pluma(x, y, z); chispas(x, y, z, 3, [[170, 22, 14], [120, 12, 8]], 1, 2.5, 0, 0, 6.3, 60, 0, 0.3, 0.5); return true; }
    case 'cepo_dientes': { chispas(x, y, z * 0.5, 6, [[170, 22, 14], [120, 12, 8]], 1, 3, 0, 0, 6.3, 70, 0, 0.3, 0.6); return true; }
    case 'mina_brasa': case 'coto_caza': { chispas(x, y, z, 5, ev.elem === 'rayo' ? C_RAYO : C_FUEGO, 1.5, 3.5); if (ev.elem === 'rayo') fx({ k: 'quemaRayo', x, y, d: 2.4, r: 0.6, p: PAL.rayo }); return ev.elem === 'rayo'; } // (el golpe de fuego deja su materia de la casa)
    case 'trampa_chispas': { fx({ k: 'quemaRayo', x, y, d: 1.8, r: 0.45, p: PAL.rayo }); chispas(x, y, z, 6, C_RAYO, 1.5, 3.5, 0, 0, 6.3, 100, 1, 0.15, 0.35); return true; }
  }
  return true;
}
/** La metralla de la Flecha de metralla: esquirlas en corro que pican el piso, la estrella de acero, el polvo y la onda. */
function metralla(x: number, y: number, z: number, r: number, fuerte: boolean) {
  // (a la escala del juego se leía chico: el reventón de cobre, el de acero y una bocanada de humo más grande)
  fx({ k: 'impacto', x, y, z, d: 0.3, s: 3.4, p: PAL.cobre }); fx({ k: 'impacto', x, y, z, d: 0.24, s: 2.2, p: PAL.acero }); fx({ k: 'humo', x, y, z: z * 0.6, d: 1.6, t: -0.35, s: 2.3, p: PAL.tierra }); // (el humo sale cuando el fuego de la casa se apaga: encima lo tapaba)
  fx({ k: 'onda', x, y, d: 0.35, r: r * 0.95, p: PAL.tierra, s: 1.6 }); fx({ k: 'onda', x, y, d: 0.3, r: r * 0.6, t: -0.05, p: PAL.acero, s: 1.2 });
  fx({ k: 'metralla', x, y, d: 2.8, r, p: PAL.tierra });
  fx({ k: 'polvo', x, y, d: 0.9, r: 1.1, p: PAL.tierra });
  chispas(x, y, z, fuerte ? 30 : 24, C_ACERO, 3, 7, 0, 0, 6.3, 90, 2, 0.25, 0.55);
  for (let i = 0; i < Math.round(20 * KT()); i++) { const an = (i / 20) * 6.28 + R() * 0.4, v = rnd(3, 6.5); fx({ k: 'tiesto', x, y, z, d: 1.2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(30, 140), ang: rnd(0, 6.28), p: PAL.acero }); }
  chispas(x, y, z * 0.5, 10, [[60, 54, 50], [90, 84, 76]], 1.5, 3.5, 0, 0, 6.3, 160, 1, 0.4, 0.8);
  sacude(fuerte ? 0.22 : 0.16); son('golpe_metal', x, y, 0.35, 1.4);
}
/** La flecha cometa revienta al final: el fuego de Doom de la casa (con su brillo), el cráter, las grietas al rojo, dos ondas y brasas. */
function revientaCometa(x: number, y: number) {
  prender(x, y, 2.2, false, 'infierno', 3.2);
  fx({ k: 'quema', x, y, d: 6, r: 2.5, p: PAL.fuego });
  fx({ k: 'grietas', x, y, d: 3, g: grietasDe(10, 2.6, Math.floor(R() * 1e6)), p: PAL.fuego });
  for (let i = 0; i < 2; i++) fx({ k: 'onda', x, y, d: 0.55, r: 3.3 - i * 1.1, t: -i * 0.1, p: PAL.fuego, s: 1.6 });
  chispas(x, y, 16, 26, [[255, 200, 90], [255, 110, 30], [70, 40, 30]], 2, 7, 0, 0, 6.3, 240, 2, 0.5, 1.1);
  sacude(0.5);
}
function pluma(x: number, y: number, z: number) { fx({ k: 'pluma', x: x + rnd(-0.3, 0.3), y: y + rnd(-0.3, 0.3), z: z + rnd(-6, 10), d: rnd(1, 1.8), vz: -rnd(14, 26), ang: rnd(0, 6.28), p: PAL.oro }); }
/** La mira de la presa que se cierra sobre un blanco (y queda su marca encima mientras dure). */
function ponerMira(m: any, retraso: number) { const f = fxs.find((q) => q.k === 'mira' && q.m === m && q.t < q.d - 0.1); if (f) return; fx({ k: 'mira', x: m.x, y: m.y, d: 0.42, t: -retraso, m, p: PAL.presa }); }

/** Un efecto nuevo de un poder de la cazadora: true si se encargó. */
export function efectoCazadora(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!cazadoraViva() || !esCazadora(e.hab)) return false;
  const h = j.heroe, x = e.x, y = e.y, t = j.t, id = e.id;
  switch (e.hab) {
    case 'flecha_cometa': if (/explosion|bola_fuego|fuego/.test(id) && unaVez('cmt' + Math.round(x * 2) + Math.round(y * 2), t, 0.3)) revientaCometa(x, y); return false; // (el estallido de fuego horneado sigue: es fuego)
    case 'flecha_ignea': return false;
    case 'flecha_racimo': if (unaVez('racE' + Math.round(x * 2) + Math.round(y * 2), t, 0.15)) metralla(x, y, 30, 2.2, false); return true;
    case 'marca_presa': if (!unaVez('marca', t, 0.3)) return true;
      // el coto de la presa en el piso a su radio, y la mira que se cierra sobre cada uno de adentro (de a poco, del centro afuera)
      fx({ k: 'sigilo', x, y, d: 1.6, r: HAB.get('marca_presa')?.radio ?? 3, p: PAL.presa });
      for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < (HAB.get('marca_presa')?.radio ?? 3) + 0.4) ponerMira(m, d * 0.05); }
      son('flecha', x, y, 0.2, 1.6); return true;
    case 'savia_bosque': if (!unaVez('savia', t, 0.5)) return true;
      fx({ k: 'raices', x: h.x, y: h.y, d: 2.6, r: 2.1, p: PAL.bosque }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.5, r: 2.2, p: PAL.bosque, s: 1.5 }); fx({ k: 'sigilo', x: h.x, y: h.y, d: 1.4, r: 1.3, p: PAL.savia, s: 0.7 });
      for (let i = 0; i < 22 * KT(); i++) fx({ k: 'sube', x: h.x + rnd(-0.5, 0.5), y: h.y + rnd(-0.5, 0.5), z: rnd(0, 20), d: rnd(0.8, 1.5), vz: rnd(24, 50), p: i % 3 ? PAL.savia : PAL.bosque });
      return true;
    case 'caceria_salvaje': if (!unaVez('caceria', t, 0.5)) return true;
      { const r = HAB.get('caceria_salvaje')?.radio ?? 9;
        for (let i = 0; i < 3; i++) fx({ k: 'cuerno', x: h.x, y: h.y, d: 0.8 + i * 0.12, t: -i * 0.14, r, p: PAL.oro, s: 0 });
        fx({ k: 'cornamenta', x: h.x, y: h.y, d: hayBestias() ? 1.7 : 1.4, p: PAL.oro }); ondaAire(h.x, h.y, r * 0.8, { z: 26, d: 0.7, amp: 1.1, n: 2, cada: 0.16 });
        if (hayBestias()) { // (23 dic 2026) la jauría: los lobos de la cacería salen de la cazadora, primero hacia cada presa y los demás para todos lados
          const presas = (j.monstruos as any[]).filter((m) => !m.muerto && !m.dueno && Math.hypot(m.x - h.x, m.y - h.y) < r).slice(0, 7), n = E.tactil ? 7 : 11, base = R() * 6.28; for (let i = 0; i < n; i++) { const m = presas[i], an = m ? Math.atan2(m.y - h.y, m.x - h.x) : base + (i / n) * 6.2832 + rnd(-0.2, 0.2), l = m ? Math.max(2.4, Math.hypot(m.x - h.x, m.y - h.y) + 0.9) : r * rnd(0.6, 0.85); fx({ k: 'jauria', x: h.x + Math.cos(an) * 0.4, y: h.y + Math.sin(an) * 0.4, x2: h.x + Math.cos(an) * l, y2: h.y + Math.sin(an) * l, d: 0.32 + l / 7.2, t: -0.12 - 0.05 * (i % 5), s: rnd(1, 1.3), p: PAL.savia, m: m ?? undefined }); } }
        fx({ k: 'sigilo', x: h.x, y: h.y, d: 1.2, r: 1.8, p: PAL.oro });
        for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < r) ponerMira(m, 0.1 + d * 0.06); }
        chispas(h.x, h.y, 70, 8, [[190, 130, 50], [150, 90, 30]], 1.5, 4, 0, 0, 6.3, 120, 1, 0.4, 0.8); sacude(0.3); try { Sonido.cine('cuerno', { vol: 0.8 }); } catch { /* sin audio */ } }
      return true;
    case 'picada': if (/garras/.test(id) && unaVez('picada' + Math.round(x * 2) + Math.round(y * 2), t, 0.3)) picada(x, y); return true;
    case 'furia_tormenta': return false;
    case 'llamar_halcon': case 'espiritu_guardian': return false; // (la llegada de los invocados es de presencias.ts)
    case 'coto_caza': return false; // (la bola de fuego de la casa y su materia quedan: es fuego)
  }
  return false;
}
function picada(x: number, y: number) {
  fx({ k: 'picada', x, y, d: 0.62, p: PAL.oro });
  fx({ k: 'garras', x, y, z: 30, d: 0.4, t: -0.32, p: PAL.oro });
  fx({ k: 'onda', x, y, d: 0.4, t: -0.32, r: 1.6, p: PAL.tierra, s: 1.2 });
  fx({ k: 'polvo', x, y, d: 0.9, t: -0.32, r: 1.2, p: PAL.tierra });
}
/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). */
// (el rayo del pilar de chispas: la torreta tira sin poder en curso y su impacto llega sin el hab del pilar; el estallido horneado y el de
// energía dejaban un disco blanco en el piso a los pies del blanco. Va con la marca del rayo y sus chispas, una vez)
const pilarVisto = new WeakSet<object>();
function pilarPega(e: any): boolean {
  // (la torreta tira con el `habEnCurso` que quedó, casi siempre 'ataque': su impacto y su crítico llegan como del golpe del arco)
  if ((e?.hab && e.hab !== 'ataque') || typeof e?.id !== 'string' || !heroeCazadora()) return false;
  if (!(e.id === 'impacto_rayo' || (e.id === 'pfx:fx_critico' && jRef?.heroe?.acc !== 'atacar'))) return false;
  let cerca = false; for (const [, q] of trampas) if ((q.hab === 'trampa_chispas' || (q.hab === 'coto_caza' && q.elem === 'rayo')) && Math.hypot(q.x - e.x, q.y - e.y) < 10) { cerca = true; break; }
  if (!cerca) return false;
  if (!pilarVisto.has(e)) { pilarVisto.add(e); fx({ k: 'quemaRayo', x: e.x, y: e.y, d: 1.4, r: 0.35, p: PAL.rayo }); chispas(e.x, e.y, 26, 4, C_RAYO, 1.2, 3, 0, 0, 6.3, 90, 1, 0.12, 0.3); }
  return true;
}
export function ocultoCazadora(e: any): boolean {
  if (cazadoraViva() && pilarPega(e)) return true;
  if (!cazadoraViva() || !esCazadora(e?.hab)) return false;
  const id = e.id as string;
  if (/presa_marcada/.test(id)) return true;
  if (e.hab === 'marca_presa') return /maldicion/.test(id);
  if (e.hab === 'picada') return /garras/.test(id);
  if (e.hab === 'flecha_racimo') return /onda/.test(id); // (el estallido naranja de la casa queda, la metralla va encima)
  if (e.hab === 'caceria_salvaje') return /grito_guerra/.test(id);
  if (e.hab === 'trampa_chispas' && /impacto_rayo|chispa_cargada/.test(id)) return true; // (el pilar pega con su marca de rayo y sus chispas; el estallido horneado era un disco blanco en el piso)
  if (e.hab === 'mina_brasa') return /glifo_trampa/.test(id);
  if (e.hab === 'coto_caza') return false; // (el coto es fuego: su glifo y su estallido quedan como siempre) // (de las de fuego solo el glifo de la puesta: su estallido de fuego queda como siempre)
  if (e.hab === 'cepo_dientes' || e.hab === 'trampa_chispas') return /glifo_trampa|onda_aterrizaje|campo_estatico/.test(id);
  if (e.hab === 'jabalina_rayo') return /chispa_cargada|impacto_rayo/.test(id);
  if (e.hab === 'furia_tormenta') return /relampago|trueno|impacto_rayo/.test(id);
  if (e.hab === 'lluvia_flechas') return /lluvia_flechas/.test(id);
  return false;
}

// ---------------------------------------------------------------- las trampas: aparatos que se ven y se disparan
interface Trampa { tr: any; x: number; y: number; hab: string; elem: string; t0: number; ang: number }
const trampas = new Map<any, Trampa>();
const vistas = new Map<object, { x: number; y: number; ang: number; tipo: string; z: number; m: any }>();
export function trampaCazadora(hab: string | undefined): boolean { return heroeCazadora() && (hab === 'cepo_dientes' || hab === 'trampa_chispas' || hab === 'mina_brasa' || hab === 'coto_caza'); }
function saltaTrampa(j: Juego, q: Trampa) {
  const x = q.x, y = q.y, r = q.tr.mina ?? 1.6;
  if (q.hab === 'cepo_dientes') {
    // las mandíbulas se cierran de golpe: muerde lo que está encima, chispas de hierro, polvo y sangre
    const m = cerca(j, x, y, 1.2); fx({ k: 'cepoMuerde', x, y, d: 2.2, m, p: PAL.acero, ang: q.ang });
    chispas(x, y, 6, 12, [[255, 230, 170], [200, 200, 190]], 1.5, 4, 0, 0, 6.3, 120, 1, 0.2, 0.4);
    fx({ k: 'polvo', x, y, d: 0.8, r: 0.8, p: PAL.tierra }); fx({ k: 'estrella', x, y, z: 10, d: 0.14, s: 1.2, p: PAL.acero });
    if (m) chispas(x, y, 14, 8, [[170, 22, 14], [120, 12, 8]], 1, 2.5, 0, 0, 6.3, 80, 0, 0.3, 0.7);
    sacude(0.2); return;
  }
  if (q.elem === 'rayo') {
    // la runa de cobre del coto: un rayo a cada uno de adentro, la marca y las chispas
    for (const m of (j.monstruos as any[]).filter((mm) => !mm.muerto && !mm.dueno && Math.hypot(mm.x - x, mm.y - y) < r).slice(0, 5))
      j.efectos.push({ id: 'arco_cadena', x, y, x2: m.x, y2: m.y, t: 0, dir: 0, escala: 1, z: 0, dur: 0.3, za: 26, zb: 30, suave: true, sem: Math.floor(R() * 1e6) } as any);
    fx({ k: 'quemaRayo', x, y, d: 3, r: 1, p: PAL.rayo }); fx({ k: 'onda', x, y, d: 0.35, r, p: PAL.rayo });
    chispas(x, y, 20, 16, C_RAYO, 2, 5, 0, 0, 6.3, 140, 1, 0.15, 0.4); sacude(0.18); return;
  }
  // la vasija de brasas revienta: los tiestos, la bola de fuego de la casa (con su brillo), el piso quemado y las grietas al rojo
  // (la bola de fuego de Doom la echa la casa a su hora, render/presencias.ts, igual que con `__cazadoraVieja`: aquí solo lo de encima)
  for (let i = 0; i < Math.round(9 * KT()); i++) { const an = R() * 6.28, v = rnd(1.5, 3.5); fx({ k: 'tiesto', x, y, z: 6, d: 1.6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(120, 220), ang: rnd(0, 6.28), p: PAL.tierra }); }
  fx({ k: 'quema', x, y, d: 4, r: 1.2, p: PAL.fuego }); fx({ k: 'grietas', x, y, d: 2.4, g: grietasDe(7, 1.6, Math.floor(R() * 1e6)), p: PAL.fuego });
  fx({ k: 'onda', x, y, d: 0.4, r: r * 0.9, p: PAL.fuego }); sacude(0.24);
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
let tFuria = -9, golpeoAnt = false, tLluvia = 0, dtUlt = 1 / 60, tAntJ = -1, furiaPend: { t: number; x: number; y: number; ux: number; uy: number; z: number; i: number }[] = [];
const areasVistas = new WeakSet<object>(), proyVistos = new WeakSet<object>();
export function seguirCazadora(j: Juego, dt: number) {
  const t0 = performance.now(); try { seguir0(j, dt); } catch (e) { console.warn('cazadora', e); }
  const w = W_(); if (w.__medirCazadora && w.__cazadoraMs) { const d = performance.now() - t0; w.__cazadoraMs.ms += d; const pk = (w.__cazadoraKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j; dtUlt = tAntJ < 0 ? 1 / 60 : Math.max(0, Math.min(0.05, j.t - tAntJ)); tAntJ = j.t;
  if (!cazadoraViva()) { fxs.length = 0; return; }
  // (electro.ts: el cuerpo sacudido por sus rayos, el venablo y la Ira del cielo, más hondo y a media luz, como con la arcanista)
  if (j.heroe.d.clase === 'cazadora') W_().__electroSuave = true;
  const h = j.heroe as any, mia = h.d.clase === 'cazadora';
  if (mia) {
    // el golpe de los poderes de lanza: la estocada que atraviesa (la Furia, cinco de a una)
    const ahora = !!h.golpeo && h.acc === 'atacar';
    if (ahora && !golpeoAnt && (h.habActual === 'estocada' || h.habActual === 'furia_lanza')) { const m = h.tobj ?? h.objetivo, tx = m && !m.muerto ? m.x : h.tx ?? h.x + 1, ty = m && !m.muerto ? m.y : h.ty ?? h.y;
      const ux0 = tx - h.x, uy0 = ty - h.y, l = Math.hypot(ux0, uy0) || 1, ux = ux0 / l, uy = uy0 / l, z = pecho(Math.min(60, 18 + (m?.radio ?? 0.4) * 40));
      if (h.habActual === 'estocada' && poderes3b()) son('golpe_metal', tx, ty, 0.25, 1.3);
      else if (h.habActual === 'estocada') { fx({ k: 'estocada', x: h.x, y: h.y, z, d: 0.24, x2: h.x + ux * 3.2, y2: h.y + uy * 3.2, p: PAL.acero, s: 1.4 }); son('golpe_metal', tx, ty, 0.25, 1.3); fx({ k: 'onda', x: tx, y: ty, d: 0.25, r: 0.7, p: PAL.acero }); }
      else for (let i = 0; i < 5; i++) furiaPend.push({ t: j.t + i * 0.065, x: h.x, y: h.y, ux, uy, z, i }); }
    // la Ira del cielo: la jabalina vuela del arco al primero y descarga (los saltos del rayo van con la cadena de siempre)
    if (ahora && !golpeoAnt && h.habActual === 'furia_tormenta') { const m = h.tobj ?? h.objetivo, tx = m && !m.muerto ? m.x : h.tx ?? h.x + 2, ty = m && !m.muerto ? m.y : h.ty ?? h.y;
      fx({ k: 'jabalinaVuela', x: h.x, y: h.y, z: modoB() ? 60 : 44, d: 0.14, x2: tx, y2: ty, z2: pecho(Math.min(60, 18 + (m?.radio ?? 0.4) * 40)), p: PAL.rayo }); }
    if (ahora && !golpeoAnt && h.habActual === 'furia_tormenta') { tFuria = j.t; son('flecha', h.x, h.y, 0.45, 0.8); son('trueno', h.x, h.y, 0.25, 1.4); }
    if (j.t - tFuria < 1.2) for (const e of j.efectos as any[]) if (e.id === 'arco_cadena' && !e.suave && e.t < 0.05) { e.suave = true; e.arca = true; }
    golpeoAnt = ahora;
    // el halcón que llega: baja en picada desde lo alto (el halcón grande de pixel) a su sitio, con plumas
    for (const m of j.monstruos as any[]) if (m.dueno && m.invocaId === 'halcon' && !m.muerto && j.t - (m.nace ?? -9) < 0.1 && unaVez('hal' + m.id, j.t, 5)) { fx({ k: 'picada', x: m.x, y: m.y, d: 0.5, p: PAL.oro, s: 0 }); son('chillido', m.x, m.y, 0.3, 1.1); }
  }
  for (let i = furiaPend.length - 1; i >= 0; i--) { const q = furiaPend[i]; if (j.t < q.t) continue; furiaPend.splice(i, 1);
    const an = (q.i - 2) * 0.09 + rnd(-0.04, 0.04), ux = q.ux * Math.cos(an) - q.uy * Math.sin(an), uy = q.ux * Math.sin(an) + q.uy * Math.cos(an);
    fx({ k: 'estocada', x: q.x, y: q.y, z: q.z + (q.i % 2 ? 6 : -4), d: q.i === 4 ? 0.3 : 0.22, x2: q.x + ux * 3.3, y2: q.y + uy * 3.3, p: PAL.oro, s: q.i === 4 ? 1.9 : 1.4, luz: 1 }); // (más gruesas, de oro y con su filo sumado: la Furia pesaba menos que antes)
    if (q.i) son('tajo', q.x, q.y, 0.25, 1.1 + q.i * 0.06); }
  // las flechas que vuelan: la estela que queda (plumas, escarcha, brasas, humo, chispas) y, al irse, dónde se clavan
  const vivos = new Set(j.proyectiles as any[]);
  for (const [p, v] of vistas) if (!vivos.has(p)) { vistas.delete(p); flechaSeFue(j, p, v); }
  for (const p of j.proyectiles as any[]) { const tipo = tipoProy(p); if (!tipo) continue;
    const ang = angPant(p.vx, p.vy), v0 = vistas.get(p);
    if (!v0) { vistas.set(p, { x: p.x, y: p.y, ang, tipo, z: 34, m: null }); if (!proyVistos.has(p)) { proyVistos.add(p); nacerFlecha(j, p, tipo); } }
    else { v0.x = p.x; v0.y = p.y; v0.ang = ang; }
    estela(p, tipo, dtUlt); }
  // las áreas: el Cielo de astas
  for (const a of j.areas as any[]) {
    if (a.hab === 'lluvia_flechas' && a.retraso <= 0 && a.t < a.dur) {
      if (!areasVistas.has(a)) { areasVistas.add(a); fx({ k: 'sigilo', x: a.x, y: a.y, d: a.dur + 0.4, r: a.radio, p: PAL.tierra, s: 0.6 });
        // la andanada que sube del arco
        son('flecha', h.x, h.y, 0.5, 0.85); son('flecha', h.x, h.y, 0.35, 1.1);
        for (let i = 0; i < 6; i++) fx({ k: 'cae', x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), z: 50, d: 0.45, t: -i * 0.03, vz: -520, tipo: 'abanico', ang: -Math.PI / 2 + rnd(-0.3, 0.3), hecho: false, cuelga: true }); }
      tLluvia -= dtUlt; let n = 0; while (tLluvia <= 0 && n++ < 6) { tLluvia += E.tactil ? 0.05 : 0.02; const an = R() * 6.2832, rr = Math.sqrt(R()) * a.radio;
        fx({ k: 'cae', x: a.x + Math.cos(an) * rr, y: a.y + Math.sin(an) * rr, z: rnd(170, 230), vz: rnd(560, 700), d: 1.2, tipo: 'abanico', ang: Math.PI / 2 + rnd(-0.35, 0.15) }); }
    }
  }
  // las trampas: puestas, disparadas y gastadas
  if (mia) {
    for (const tr of j.torretas as any[]) if (trampaCazadora(tr.hab) && !trampas.has(tr)) { const q: Trampa = { tr, x: tr.x, y: tr.y, hab: tr.hab, elem: tr.elem ?? 'fisico', t0: j.t, ang: R() * 6.28 }; trampas.set(tr, q);
      fx({ k: 'polvo', x: tr.x, y: tr.y, d: 0.6, r: 0.6, p: PAL.tierra });
      // el coto: las semillas vuelan de la mano a su sitio
      if (tr.hab === 'coto_caza') fx({ k: 'semilla', x: h.x, y: h.y, z: 50, d: 0.35 + Math.hypot(tr.x - h.x, tr.y - h.y) * 0.03, x2: tr.x, y2: tr.y, p: tr.elem === 'rayo' ? PAL.rayo : PAL.oro }); }
    for (const [tr, q] of trampas) if (!(j.torretas as any[]).includes(tr)) { trampas.delete(tr); if (tr.disparo) saltaTrampa(j, q); else fx({ k: 'polvo', x: q.x, y: q.y, d: 0.5, r: 0.5, p: PAL.tierra }); }
  }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dtUlt; if (f.t > f.d) { fxs.splice(i, 1); continue; } if (f.t < 0) continue;
    if (f.k === 'cae' && !f.hecho) { f.z -= (f.vz ?? 600) * dtUlt; if (f.cuelga) { if (f.z > 260) f.d = Math.min(f.d, f.t); continue; }
      if (f.z <= 0) { f.z = 0; f.hecho = true; f.t = 0; f.d = rnd(1.4, 2.2); if (hayChoque() && R() < 0.3) polvoEn(f.x, f.y, 0.5, null, 0.5); if (R() < 0.35 * KT()) chispas(f.x, f.y, 2, 2, C_TIERRA, 0.5, 1.4, 0, 0, 6.3, 50, 0, 0.2, 0.4); if (R() < 0.08) son('flecha', f.x, f.y, 0.08, 0.7); } }
    if (f.k === 'tiesto' && !f.hecho) { f.x += (f.vx ?? 0) * dtUlt; f.y += (f.vy ?? 0) * dtUlt; f.vz = (f.vz ?? 0) - 520 * dtUlt; f.z += f.vz * dtUlt; f.ang = (f.ang ?? 0) + dtUlt * 9; if (f.z <= 0) { f.z = 0; f.hecho = true; } }
    if (f.k === 'pluma' || f.k === 'motaFria' || f.k === 'sube') { f.z = Math.max(0, f.z + (f.vz ?? 0) * dtUlt); if (f.k === 'pluma') f.ang = (f.ang ?? 0) + dtUlt * 3; }
    if (f.k === 'clavada' && f.m && f.m.muerto && !f.hecho) { f.hecho = true; f.x = f.m.x; f.y = f.m.y; f.z = 0; f.m = null; f.d = Math.min(f.d, f.t + 1.2); } }
  if (mia && fxs.some((f) => f.k === 'cepoMuerde')) for (const e of j.efectos as any[]) if (e.id === 'pfx:fx_raices_atrapan' && fxs.some((f) => f.k === 'cepoMuerde' && Math.hypot(f.x - e.x, f.y - e.y) < 1.6)) e.t = Math.max(e.t, e.dur ?? 9);
  W_().__cazadoraClavadas = fxs.reduce((n, f) => n + (f.k === 'clavada' ? 1 : 0), 0);
}
/** De qué tipo es la flecha que vuela (las del héroe cazadora: sus poderes y el golpe con el arco). */
function tipoProy(p: any): string | null {
  if (!p.deHeroe || p.arco) return null; const id = p.hab?.id;
  if (id) return HABS_C.has(id) && /flecha|andanada|racimo|cometa|jabalina/.test(id) ? tipoDe(id, p.elem) : null;
  if (jRef?.heroe?.d?.clase === 'cazadora' && /^(flecha|flecha_fuego|flecha_hielo)$/.test(p.efecto ?? '')) return tipoDe(undefined, p.elem);
  return null;
}
export function proyCazadora(p: any): boolean { return cazadoraViva() && !!tipoProy(p); }
/** La chispa que tira el pilar (sin poder en curso): su luz de casa, en el arranque sobre el tótem, era un disco blanco. */
export function rayoTrampaCazadora(p: any): boolean { return cazadoraViva() && heroeCazadora() && !!p?.deHeroe && !p.hab && !p.arco && p.elem === 'rayo'; }
function nacerFlecha(j: Juego, p: any, tipo: string) {
  // al soltar: el chasquido del arco en la mano (un aro chico y astillas de aire); la cometa y la jabalina pesan más
  const mn = manoAhora(); const k = tipo === 'cometa' ? 1.6 : tipo === 'jabalina' ? 1.3 : 1;
  if (mn && j.t - mn.t < 0.2 && unaVez('suelta', j.t, 0.04)) fx({ k: 'onda', x: j.heroe.x, y: j.heroe.y, d: 0.18, r: 0.35 * k, p: tipo === 'ignea' || tipo === 'cometa' ? PAL.fuego : tipo === 'helada' ? PAL.hielo : tipo === 'jabalina' ? PAL.rayo : PAL.acero });
}
function flechaSeFue(j: Juego, p: any, v: { x: number; y: number; ang: number; tipo: string }) {
  if (v.tipo === 'cometa' || v.tipo === 'racimo' || v.tipo === 'jabalina') return; // (revientan o atraviesan: lo suyo va en golpe y efecto)
  const m = cerca(j, v.x, v.y, 1.1), lv = Math.hypot(p.vx, p.vy) || 1; ev0 = { ux: p.vx / lv, uy: p.vy / lv };
  // el golpe con el arco (sin poder) no trae golpe anotado: la flecha se clava aquí; las de poder ya se clavaron en golpeCazadora
  if (!p.hab) { if (m) pegaFlecha(j, m, m.x, m.y, pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40)), v.ang, v.tipo, false); else if (p.vida <= 0.05 || p.t > 1.5) fx({ k: 'clavada', x: v.x, y: v.y, z: 0, d: 2, ang: v.ang + 0.6, tipo: v.tipo, p: PAL.acero }); return; }
  if (!m && (p.vida <= 0.05 || p.t > 1.5)) fx({ k: 'clavada', x: v.x, y: v.y, z: 0, d: 2, ang: v.ang + 0.6, tipo: v.tipo, p: PAL.acero });
}
let tEst = 0;
/** La estela de cada flecha en el mundo (lo que queda atrás: plumas, escarcha, brasas, humo y chispas). */
function estela(p: any, tipo: string, dt: number) {
  tEst += dt; const z = 34 + (modoB() ? 10 : 0);
  if (tipo === 'rastro' && R() < dt * 9 * KT()) pluma(p.x, p.y, z);
  else if (tipo === 'helada' && R() < dt * 26 * KT()) fx({ k: 'motaFria', x: p.x + rnd(-0.1, 0.1), y: p.y + rnd(-0.1, 0.1), z: z + rnd(-3, 3), d: rnd(0.4, 0.8), vz: -rnd(4, 14), p: PAL.hielo });
  else if ((tipo === 'ignea' || tipo === 'cometa') && R() < dt * (tipo === 'cometa' ? 40 : 18) * KT()) chispas(p.x, p.y, z, 1, C_FUEGO, 0.2, 0.8, 0, 0, 6.3, 30, 0, 0.3, 0.6);
  else if (tipo === 'racimo' && R() < dt * 14 * KT()) chispas(p.x, p.y, z, 1, [[120, 110, 100], [255, 170, 70]], 0.1, 0.5, 0, 0, 6.3, 20, 0, 0.25, 0.5);
  else if (tipo === 'jabalina' && R() < dt * 30 * KT()) chispas(p.x, p.y, z, 1, C_RAYO, 0.3, 1.2, 0, 0, 6.3, 40, 0, 0.12, 0.3);
}

// ---------------------------------------------------------------- el dibujo
const ry = (r: number) => r * 11.3, rx = (r: number) => r * 22.6;
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 900) horno.clear();
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; horno.set(k, s); return s;
}
function mancha(L: Lote, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  const RX = rx(r), RY = ry(r); for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue;
    const w1 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.37, 1)), w0 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.41, 2)); L.r(cx - w0, cy + y, Math.max(1, Math.round(w0 + w1)), 1, c, a); }
}
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.round(r * 5) / 5, // (a quintos y siete formas: con dieciseisavos y 97 cada mancha que crecía se horneaba de nuevo cada cuadro)
    Wd = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4;
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 7}|${rugo}`, Wd, H, Wd / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem % 7, rugo)), cx, cy, a);
}
function pegaL(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  if (a <= 0.03) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1;
}
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego) {
  ctx.save(); ctx.imageSmoothingEnabled = false; const w = W_(), t0 = w.__medirCazadora ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j); } catch (e) { console.warn('cazadora', f.k, e); } finally { ctx.restore(); if (t0) { const pk = (w.__cazadoraKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
}
/** Una estrella de cuatro puntas del color (tapa, no se suma: con varias flechas en el mismo blanco se iba a blanco). */
function estrellaP(L: Lote, x: number, y: number, l: number, p: Pal, a: number) {
  const lv = Math.round(l * 0.75);
  L.r(x - l - 1, y - 1, l * 2 + 3, 3, p.o, a * 0.75); L.r(x - 1, y - lv - 1, 3, lv * 2 + 3, p.o, a * 0.75);
  L.r(x - l, y, l * 2 + 1, 1, p.c, a); L.r(x, y - lv, 1, lv * 2 + 1, p.c, a); L.r(x - 1, y - 1, 3, 3, p.c, a); L.r(x, y, 1, 1, p.l, a);
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego) {
  const [px, py] = aP(f.x, f.y), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  switch (f.k) {
    case 'clavada': { // la flecha clavada: lo de atrás asoma, tiembla al clavarse; en el piso, de canto y medio enterrada
      const a = Math.min(1, (1 - u) * 4); let x = px, y = py - f.z;
      if (f.m) { const [mx, my] = aP(f.m.x, f.m.y); x = mx + (f.ox ?? 0); y = my + (f.oy ?? 0); }
      const tiembla = t < 0.3 ? Math.sin(t * 70) * (1 - t / 0.3) * 0.18 : 0;
      const s = f.m ? flechaClavadaImg(f.tipo ?? 'basica', (f.ang ?? 0) + tiembla, f.tipo === 'cometa' ? 1.2 : 1) : flechaClavadaImg(f.tipo ?? 'basica', -Math.PI / 2 + ((f.ang ?? 0) % 0.8) - 0.4, 0.9);
      // (la de cuerpo: corrida hacia atrás de la flecha para que la mitad que quedó adentro esté en el pecho)
      const T = TIPOS[f.tipo ?? 'basica'], an = f.m ? (f.ang ?? 0) : -Math.PI / 2 + ((f.ang ?? 0) % 0.8) - 0.4, back = T.L * 0.12;
      pegaL(ctx, s, x - Math.cos(an) * back, y - Math.sin(an) * back - (f.m ? 0 : 3), a);
      if (f.tipo === 'ignea' && t < 1.2 && f.m) { const k = 1 - t / 1.2; L.r(x - Math.cos(an) * 5 - 1, y - Math.sin(an) * 5 - 3 - (Math.floor(t * 20) % 2), 3, 3, PAL.fuego.c, k); L.r(x - Math.cos(an) * 5, y - Math.sin(an) * 5 - 4, 1, 2, PAL.fuego.l, k); L.pinta(ctx); }
      if (f.tipo === 'helada' && f.m) { L.r(x - 2, y - 2, 4, 4, PAL.escarcha.c, a * 0.7); L.r(x - 1, y - 1, 2, 2, PAL.escarcha.l, a * 0.8); L.pinta(ctx); }
      if (!f.m) { L.r(x - 3, y, 7, 2, '#1a120a', a * 0.4); L.pinta(ctx); }
      break; }
    case 'impacto': { // el golpe de la flecha: rayos cortos que salen del punto (canto oscuro, color, filo) y se abren y se apagan
      if (t < 0) break; const a = (1 - u) ** 0.9, ab = Math.min(1, t / 0.05), n = 8, cx = Math.round(px), cy = Math.round(py - f.z);
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + (f.sem % 7) * 0.2, l0 = (2 + 3 * u) * f.s, l1 = (4 + (i % 2 ? 4 : 8) * ab) * f.s + 2 * u * f.s, ca = Math.cos(an), sa = Math.sin(an) * 0.8;
        linea(L, cx + ca * l0 + 1, cy + sa * l0 + 1, cx + ca * l1 + 1, cy + sa * l1 + 1, p.o, a * 0.7, 2); linea(L, cx + ca * l0, cy + sa * l0, cx + ca * l1, cy + sa * l1, i % 2 ? p.c : p.l, a, i % 2 ? 1 : 2); }
      if (t < 0.06) { L.r(cx - 2, cy - 2, 5, 5, p.o, 0.6); L.r(cx - 1, cy - 1, 3, 3, p.c, 1); L.r(cx, cy, 1, 1, p.l, 1); }
      L.pinta(ctx); break; }
    case 'cristales': { // los cristales de hielo que crecen alrededor del blanco, se quedan y se derriten
      const a = Math.min(1, (1 - u) * 3), cre = Math.min(1, t / 0.08), der = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
      for (let i = 0; i < (f.pts?.length ?? 0); i++) { const q = f.pts![i]; cristal(L, Math.round(px + q[0] * 22.6 - q[1] * 22.6 * 0), Math.round(py + q[1] * 11.3), Math.max(2, Math.round(q[2] * cre * der)), q[3], a, q[4] ?? 0); }
      L.pinta(ctx); break; }
    case 'humo': { // humo gris que sube en bocanadas
      const a = Math.min(1, (1 - u) * 1.6) * Math.min(1, t / 0.08) * 0.7;
      for (let i = 0; i < 6; i++) { const v = (u + i * 0.13) % 1, r = Math.round((3 + 6 * v) * f.s), x = Math.round(px + (hsh(i, f.sem) - 0.5) * 18 * f.s + Math.sin(t * 2 + i) * 3), y = Math.round(py - f.z - v * 40 * f.s);
        for (let yy = -r; yy <= r; yy++) { const w = Math.round(Math.sqrt(r * r - yy * yy)); L.r(x - w, y + yy, w * 2, 1, yy < -r * 0.3 ? '#8a8278' : '#4a4440', a * (1 - v)); } }
      L.pinta(ctx); break; }
    case 'estrella': { if (t < 0) break; const a = (1 - u) ** 0.8, l = Math.round((4 + 6 * f.s) * Math.min(1, t / 0.04 + 0.4)); estrellaP(L, Math.round(px), Math.round(py - f.z), l, p, a); L.pinta(ctx); break; }
    case 'polvo': { // el polvo que sale en anillo bajo y se asienta
      const a = (1 - u) * 0.55, r = f.r * (0.4 + 0.8 * Math.sqrt(u)), n = Math.round(14 * KT());
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(f.sem, i), rr = r * (0.7 + 0.4 * hsh(i, f.sem)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - u * 6 * hsh(i, 3);
        L.r(x - 2, y - 1, 4, 3, p.e, a * 0.7); L.r(x - 1, y - 2, 3, 2, p.l, a * 0.5); }
      L.pinta(ctx); break; }
    case 'quema': { const a = Math.min(1, (1 - u) * 2.5) * Math.min(1, t / 0.08), r = f.r * Math.min(1, 0.4 + t / 0.15);
      if (p !== PAL.fuego) { manchaP(ctx, px, py, r * 1.08, '#1a0e08', a * 0.32, f.sem, 0.3); manchaP(ctx, px, py, r * 0.8, '#0c0604', a * 0.45, f.sem + 9, 0.25); } // (sobre el fuego de Doom del piso la mancha negra lo tapaba: en lo de fuego quedan solo las brasas)
      const calor = Math.max(0, 1 - t / 2), n = Math.max(4, Math.round(f.r * 12 * KT()));
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832, rr = Math.sqrt(hsh(i, f.sem)) * r * 0.95, x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr), late = 0.6 + 0.4 * Math.sin(t * 6 + i);
        if (calor > 0) L.r(x, y, 2, 1, calor > 0.6 ? p.l : calor > 0.25 ? p.c : p.e, a * late * Math.min(1, calor * 1.6)); else L.r(x, y, 2, 1, '#3a2a20', a * 0.6); }
      L.pinta(ctx); break; }
    case 'escarcha': { // la escarcha en estrellas que se queda en el piso
      const a = Math.min(1, (1 - u) * 2.5) * Math.min(1, t / 0.1), rq = Math.round(f.r * 8) / 8, sm = f.sem % 32, Wd = Math.ceil(rx(rq)) * 2 + 8, H = Math.ceil(ry(rq)) * 2 + 8;
      pegaL(ctx, hornea(`esc|${rq}|${sm}`, Wd, H, Wd / 2, H / 2, (Lq, ox, oy) => { mancha(Lq, ox, oy, rq, '#c8e0f4', 0.22, sm, 0.35); mancha(Lq, ox, oy, rq * 0.55, '#e8f4ff', 0.18, sm + 3, 0.3);
        for (let i = 0; i < Math.round(rq * 14); i++) { const an = hsh(sm, i) * 6.2832, rr = Math.sqrt(hsh(i, sm)) * rq, x = ox + Math.cos(an) * rx(rr), y = oy + Math.sin(an) * ry(rr), l = 2 + Math.round(hsh(i, 7) * 2);
          Lq.r(x - l, y, l * 2 + 1, 1, PAL.escarcha.l, 0.8); Lq.r(x, y - 1, 1, 3, PAL.escarcha.l, 0.8); Lq.r(x, y, 1, 1, '#ffffff', 0.7); } }), px, py, a);
      break; }
    case 'quemaRayo': { // la marca del rayo: estrella de rayas negras con las puntas azules que se enfrían
      const a = Math.min(1, (1 - u) * 2.5), calor = Math.max(0, 1 - t / 0.6), rq = Math.round(f.r * 8) / 8, sm = f.sem % 32, Wd = Math.ceil(rx(rq * 2)) * 2 + 8, H = Math.ceil(ry(rq * 2)) * 2 + 8;
      pegaL(ctx, hornea(`qr|${rq}|${sm}`, Wd, H, Wd / 2, H / 2, (Lq, ox, oy) => { mancha(Lq, ox, oy, rq * 1.05, '#1a1622', 0.25, sm + 7, 0.4); mancha(Lq, ox, oy, rq * 0.55, '#0c0a10', 0.6, sm, 0.35);
        for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + hsh(sm, i) * 0.7, l = rq * (0.8 + 0.6 * hsh(i, sm)); let x = ox, y = oy; for (let s = 0; s < 8; s++) { const a2 = an + (hsh(s, i + sm) - 0.5) * 0.9; x += Math.cos(a2) * rx(l) / 8; y += Math.sin(a2) * ry(l) / 8; Lq.r(x, y, 2, 1, '#0a0810', 0.85); } } }), px, py, a);
      if (calor > 0) { for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + hsh(sm, i) * 0.7, l = rq * (0.8 + 0.6 * hsh(i, sm)); L.r(px + Math.cos(an) * rx(l) - 1, py + Math.sin(an) * ry(l), 2, 1, calor > 0.5 ? p.l : p.c, a * calor); } L.pinta(ctx); }
      break; }
    case 'onda': { if (t < 0) break; const a = (1 - u) ** 1.2, r = f.r * (0.25 + 0.75 * Math.sqrt(u)); aro(L, px, py, r, Math.max(1, Math.round(2 * f.s * (1 - u * 0.5))), p, a * 0.9, u < 0.5); L.pinta(ctx); break; }
    case 'grietas': { if (t < 0) break; const a = Math.min(1, (1 - u) * 2), abre = Math.min(1, t / 0.15), calor = Math.max(0, 1 - t / 1.2); pintaGrietas(L, px, py, f.g!, abre, calor, p, a); L.pinta(ctx); break; }
    case 'metralla': { // el piso picado: las esquirlas caen en corro y dejan su hoyo con un brillo de acero
      const a = Math.min(1, (1 - u) * 2.5), rq = Math.round(f.r * 8) / 8, sm = f.sem % 24, Wd = Math.ceil(rx(rq)) * 2 + 8, H = Math.ceil(ry(rq)) * 2 + 8, ab = Math.min(1, t / 0.25);
      pegaL(ctx, hornea(`met|${rq}|${sm}`, Wd, H, Wd / 2, H / 2, (Lq, ox, oy) => { mancha(Lq, ox, oy, rq * 0.35, '#1a140e', 0.35, sm, 0.35);
        for (let i = 0; i < 26; i++) { const an = hsh(sm, i) * 6.2832, rr = (0.3 + 0.7 * Math.sqrt(hsh(i, sm))) * rq, x = ox + Math.cos(an) * rx(rr), y = oy + Math.sin(an) * ry(rr);
          Lq.r(x - 1, y, 3, 2, '#120c08', 0.85); Lq.r(x, y, 1, 1, '#c8c4b8', 0.9); Lq.r(x + Math.round(Math.cos(an) * 2), y + Math.round(Math.sin(an)), 2, 1, '#3a2e22', 0.6); } }), px, py, a * ab);
      break; }
    case 'estocada': { // la estocada: una cuña larga y angosta del pecho a través del blanco (rayas paralelas que se afinan hacia la punta), con la punta encendida, que se apaga desde atrás
      if (t < 0) break; const [qx, qy] = aP(f.x2!, f.y2!), x0 = px, y0 = py - f.z, x1 = qx, y1 = qy - f.z, a = (1 - u) ** 0.8, ext = Math.min(1, t / 0.05), cola = Math.max(0, (u - 0.2) / 0.8);
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, ini = 18 + l * cola * 0.8, fin = l * ext, W0 = Math.round(3.2 * f.s);
      if (fin > ini) { const capa = (o: number, c: string, al: number, largo: number) => { const ox = nx * o, oy = ny * o, e = ini + (fin - ini) * largo; linea(L, x0 + ux * ini + ox, y0 + uy * ini + oy, x0 + ux * e + ox, y0 + uy * e + oy, c, al); };
        for (let o = -W0 - 1; o <= W0 + 1; o++) capa(o, p.o, a * 0.6, 1 - Math.abs(o) / (W0 + 2) * 0.55);
        for (let o = -W0; o <= W0; o++) capa(o, Math.abs(o) <= 0 ? p.l : p.c, a, 1 - Math.abs(o) / (W0 + 1) * 0.6);
        // las rayas del aire a los lados y la punta que brilla
        for (const sg of [-1, 1]) linea(L, x0 + ux * (ini + 8) + nx * sg * (W0 + 5), y0 + uy * (ini + 8) + ny * sg * (W0 + 5), x0 + ux * (fin - 14) + nx * sg * (W0 + 5), y0 + uy * (fin - 14) + ny * sg * (W0 + 5), p.l, a * 0.4);
        L.r(x0 + ux * fin - 1, y0 + uy * fin - 1, 3, 3, p.l, a);
        if (f.luz) { L.pinta(ctx); for (let o = -1; o <= 1; o++) linea(LB, x0 + ux * ini + nx * o, y0 + uy * ini + ny * o, x0 + ux * fin + nx * o, y0 + uy * fin + ny * o, p.c, a * 0.45 * f.luz * (o ? 0.6 : 1)); aura(LB, x0 + ux * fin, y0 + uy * fin, 10, 7, p.c, a * 0.5 * f.luz); LB.pinta(ctx, true); } }
      L.pinta(ctx); break; }
    case 'cae': { // una flecha del Cielo de astas que cae (o sube en la andanada) y, clavada, asoma del piso
      if (t < 0) break; if (f.hecho) { const a = Math.min(1, (1 - u) * 3); pegaL(ctx, flechaClavadaImg(f.tipo ?? 'abanico', f.ang ?? Math.PI / 2, 1.05), px - Math.cos(f.ang ?? 1.57) * 3, py - Math.sin(f.ang ?? 1.57) * 3 - 2, a); break; }
      const s = flechaImg(f.tipo ?? 'abanico', f.ang ?? Math.PI / 2, 1.05); pegaL(ctx, s, px, py - f.z, 1);
      // la raya que deja al caer y su sombra que se acerca en el piso
      if (hayChoque()) rayasVel(ctx, px, py - f.z, f.ang ?? 1.57, 58, 1.6, 0.75, f.sem, 'chi');
      for (let k = 1; k < 6; k++) L.r(px - Math.cos(f.ang ?? 1.57) * (12 + k * 3), py - f.z - Math.sin(f.ang ?? 1.57) * (12 + k * 3), 1, 2, '#e8e0cc', 0.45 - k * 0.07);
      if (!f.cuelga) L.r(px - 2, py, 5, 1, '#000000', 0.25 * Math.max(0, 1 - f.z / 240));
      L.pinta(ctx); break; }
    case 'mira': { // la mira de la presa que se cierra sobre la cabeza: llega grande y girando, golpea y queda la marca
      if (t < 0 || !f.m) break; const [mx, my] = aP(f.m.x, f.m.y), cy = Math.round(my - altoCuerpo(f.m) - 12), cx = Math.round(mx), k = Math.min(1, t / 0.24), r = Math.round(30 - 22 * k * k), gi = (1 - k) * 1.8, a = Math.min(1, (1 - u) * 3 + 0.3);
      for (let i = 0; i < 4; i++) { const an = gi + i * Math.PI / 2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; cuna(L, Math.round(x), Math.round(y), an + Math.PI, PAL.presa, a, 6); }
      if (k >= 1) { const g = Math.max(0, 1 - (t - 0.24) / 0.15); if (g > 0) { aro2(L, cx, cy, 8 + (1 - g) * 8, PAL.presa, g); } }
      aro(L, mx, my, 0.55 * k, 1, PAL.presa, a * 0.75, false);
      L.pinta(ctx); break; }
    case 'sigilo': { // el coto de la presa: un aro a su radio con cuatro flechas que apuntan adentro, que se dibuja y se borra
      if (t < 0) break; if (hayPilaresDeSello()) { const [ds, ra] = p === PAL.presa ? ['presa', 'sangre'] : p === PAL.savia ? ['savia', 'verde'] : p === PAL.oro ? ['caza', 'oro'] : ['coto', 'bronce']; selloVivo(ctx, ds, px, py, f.r, ra, t, f.d, p === PAL.tierra ? 0.6 : 0.95); break; }
      const a = Math.min(1, t / 0.15) * Math.min(1, (1 - u) * 3), ab = Math.min(1, t / 0.3);
      aro(L, px, py, f.r, 2, p, a * 0.85, true, -Math.PI / 2, -Math.PI / 2 + 6.2832 * ab); aro(L, px, py, f.r * 0.92, 1, p, a * 0.45, false);
      for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + t * 0.6, x = px + Math.cos(an) * rx(f.r * 0.9), y = py + Math.sin(an) * ry(f.r * 0.9); cuna(L, Math.round(x), Math.round(y), Math.atan2(-Math.sin(an) * 0.5, -Math.cos(an)), p, a * (i % 2 ? 0.6 : 1) * f.s); }
      L.pinta(ctx); break; }
    case 'raices': { // la savia: raíces que salen de los pies en corro, gotas de ámbar en las puntas y hojas
      if (hayRaices()) { const c2 = 1 - (1 - Math.min(1, t / 0.4)) ** 2, a2 = Math.min(1, (1 - u) * 3), a0 = ctx.globalAlpha; ctx.save(); ctx.beginPath(); ctx.ellipse(Math.round(px), Math.round(py), rx(f.r * 1.25) * c2 + 4, ry(f.r * 1.25) * c2 + 26, 0, 0, 6.2832); ctx.clip(); ctx.globalAlpha = a0 * a2; for (let i = 0; i < 8; i++) { const an = ((i * 3) % 8) / 8 * 6.2832 + hsh(f.sem, i) * 0.5, l = f.r * (0.7 + 0.45 * hsh(i, f.sem)), s = raizArco(Math.cos(an) * rx(l), Math.sin(an) * ry(l), 9 + 7 * hsh(i, 3), 2.6, i, i * 0.8, { savia: 0.9 }); ctx.drawImage(s.c, Math.round(px + Math.cos(an) * 5 - s.ox), Math.round(py + Math.sin(an) * 3 - s.oy)); } ctx.restore(); break; }
      const a = Math.min(1, (1 - u) * 3), cre = Math.min(1, t / 0.35), n = 9;
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(f.sem, i) * 0.5, l = f.r * (0.6 + 0.5 * hsh(i, f.sem)) * cre; let x = px, y = py;
        for (let s = 0; s < 10; s++) { const v = s / 10; if (v > cre) break; const a2 = an + Math.sin(s * 0.9 + i) * 0.35; x += Math.cos(a2) * rx(l) / 10; y += Math.sin(a2) * ry(l) / 10; const w = Math.max(1, Math.round(4 * (1 - v)));
          L.r(x - 1, y - 1, w + 2, 3, PAL.tierra.o, a * 0.85); L.r(x, y - 1, w, 2, v > 0.7 ? PAL.bosque.c : '#6a4426', a); L.r(x, y - 1, w, 1, v > 0.7 ? PAL.bosque.l : '#9a6a3a', a); }
        if (cre >= 1) { const go = Math.sin(t * 5 + i) > 0.3; L.r(x - 2, y - 3, 5, 5, PAL.savia.o, a * 0.85); L.r(x - 1, y - 2, 3, 3, PAL.savia.c, a); L.r(x - 1, y - 2, 1, 1, go ? PAL.savia.l : PAL.savia.c, a); L.r(x + 2, y - 4, 3, 2, PAL.bosque.c, a); L.r(x + 3, y - 5, 1, 1, PAL.bosque.l, a); } }
      L.pinta(ctx); break; }
    case 'sube': { const a = Math.min(1, (1 - u) * 2.5) * Math.min(1, t / 0.1), y = Math.round(py - f.z); if (p === PAL.bosque) { L.r(px - 2, y, 4, 2, p.o, a * 0.7); L.r(px - 1, y, 3, 1, p.c, a); L.r(px + 1, y - 1, 1, 1, p.l, a); } else { L.r(px - 1, y - 1, 3, 3, p.o, a * 0.7); L.r(px - 1, y - 1, 2, 2, p.c, a); L.r(px - 1, y - 1, 1, 1, p.l, a); } L.pinta(ctx); break; }
    case 'cuerno': { // la llamada del cuerno: un aro de oro que corre hasta el radio de la Cacería, con su sombra y rayas de viento
      if (t < 0) break; const a = (1 - u) ** 1.1 * 0.9, r = f.r * Math.sqrt(u) + 1.4;
      aro(L, px, py, r, 2, p, a, true); aro(L, px, py, r * 0.9, 1, p, a * 0.4, false);
      for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.2832 + f.sem, x = px + Math.cos(an) * rx(r), y = py + Math.sin(an) * ry(r); L.r(x - Math.cos(an) * 6, y - Math.sin(an) * 3 - 6, 3, 1, p.l, a * 0.6); }
      L.pinta(ctx); break; }
    case 'jauria': { // un lobo de la jauría: galopa hasta su presa (o hasta donde se pierde), con su sombra, el polvo de las patas y el cuerpo que se le va quedando atrás
      const en = (k: number) => aP(f.x + (f.x2! - f.x) * k, f.y + (f.y2! - f.y) * k), k = Math.min(1, t / f.d), lado = en(1)[0] - px >= 0 ? 1 : -1, a = Math.min(1, t / 0.1) * Math.min(1, (f.d - t) / 0.2), a0 = ctx.globalAlpha; if (a <= 0.02) break;
      const w = Math.floor(t / 0.13); if ((f as any).pol !== w) { (f as any).pol = w; polvoEn(f.x + (f.x2! - f.x) * k, f.y + (f.y2! - f.y) * k, 0.45, null, 0.4); } if (!f.hecho && f.m && t > f.d - 0.24) { f.hecho = true; fx({ k: 'muerde', x: f.m.x, y: f.m.y, z: 30, d: 0.42, ang: lado > 0 ? 0 : Math.PI, p: f.p }); }
      const [bx, by] = en(k), sm = Math.round(14 * f.s); ctx.globalAlpha = a0 * a * 0.34; ctx.fillStyle = '#000'; ctx.fillRect(Math.round(bx) - sm, Math.round(by) - 1, sm * 2, 3); ctx.fillRect(Math.round(bx) - sm + 4, Math.round(by) - 2, sm * 2 - 8, 5);
      for (let g = 3; g >= 0; g--) { const kg = k - (g * 0.045) / f.d; if (kg < 0) continue; const [gx, gy] = en(kg), s = loboCorre((t - g * 0.045) * 2.7 + (f.sem % 8) / 8, f.s, 'animas'); ctx.globalAlpha = a0 * a * (g ? 0.3 - 0.07 * g : 0.96); if (lado > 0) ctx.drawImage(s.c, Math.round(gx) - s.ox, Math.round(gy) - s.oy); else { ctx.save(); ctx.translate(Math.round(gx), Math.round(gy)); ctx.scale(-1, 1); ctx.drawImage(s.c, -s.ox, -s.oy); ctx.restore(); } }
      ctx.globalAlpha = a0; break; }
    case 'muerde': mordisco(ctx, px, py - f.z, f.ang ?? 0, u, 1.05, 'animas', t); break;
    case 'cornamenta': { // la cornamenta del ciervo de oro sobre la cazadora: se alza, brilla y se deshace en motas
      if (t >= 0 && hayBestias()) { const [qx, qy] = aP(j.heroe.x, j.heroe.y), e = 1 - (1 - Math.min(1, t / 0.28)) ** 3, a2 = Math.min(1, t / 0.14) * Math.min(1, (f.d - t) / 0.5), s = ciervoDeLuz(1.3, 'oro', t * 12), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a2; ctx.drawImage(s.c, Math.round(qx - s.ox), Math.round(qy - 86 - 26 - 20 * e - Math.max(0, t - 1) * 16 - s.oy)); ctx.globalAlpha = a0; break; }
      if (t < 0) break; const [hx, hy] = aP(j.heroe.x, j.heroe.y), cab = modoB() ? 86 : 64, a = Math.min(1, t / 0.12) * Math.min(1, (1 - u) * 2.5), sub = Math.round(10 * Math.min(1, t / 0.3)), x0 = Math.round(hx), y0 = Math.round(hy - cab - 6 - sub);
      for (const s of [-1, 1]) { let x = x0 + s * 3, y = y0; const pts: [number, number][] = [];
        for (let k = 0; k < 18; k++) { x += s * (k < 7 ? 1.7 : 0.9); y -= k < 12 ? 2 : 1; pts.push([x, y]); }
        for (const [qx, qy] of pts) { L.r(qx - 1, qy - 1, 4, 4, p.o, a * 0.7); L.r(qx, qy, 2, 2, p.c, a); L.r(qx, qy, 1, 1, p.l, a); }
        for (const [k, l] of [[4, 9], [9, 8], [13, 6]] as [number, number][]) { const [qx, qy] = pts[k]; for (let q = 1; q <= l; q++) { L.r(qx - s * q * 0.5 - 1, qy - q - 1, 3, 3, p.o, a * 0.6); L.r(qx - s * q * 0.5, qy - q, 2, 1, q === l ? p.l : p.c, a); } } }
      L.pinta(ctx); break; }
    case 'jabalinaVuela': { // la jabalina de la Ira del cielo: del arco al blanco en un parpadeo, con los rayos por el asta y la estela
      if (t < 0) break; const [qx, qy] = aP(f.x2!, f.y2!), v = Math.min(1, t / (f.d * 0.85)), x = px + (qx - px) * v, y = py - f.z + (qy - (f.z2 ?? 30) - (py - f.z)) * v, ang = Math.atan2(qy - (f.z2 ?? 30) - (py - f.z), qx - px), tic = Math.floor(t * 40);
      for (let q = 0; q < 40 * v; q++) { const xx = x - Math.cos(ang) * (20 + q * 1.5) + (hsh(q, tic) - 0.5) * 4, yy = y - Math.sin(ang) * (20 + q * 1.5) + (hsh(tic, q) - 0.5) * 4; L.r(xx, yy, 1, 1, q < 10 ? p.l : p.c, 0.9 * (1 - q / 40)); }
      L.pinta(ctx); if (v < 1) pega(ctx, flechaImg('jabalina', ang, 1.35), x, y, 1); break; }
    case 'tiesto': { const a = Math.min(1, (1 - u) * 3), x = Math.round(px), y = Math.round(py - f.z), an = f.ang ?? 0, c = Math.cos(an) > 0;
      if (p === PAL.hielo) { if (f.hecho) break; L.r(x - 2, y - 1, c ? 4 : 2, c ? 2 : 4, PAL.hielo.o, a * 0.85); L.r(x - 1, y - 1, c ? 2 : 1, c ? 1 : 2, PAL.escarcha.l, a); L.pinta(ctx); break; }
      if (p === PAL.madera) { if (f.hecho) { L.r(x - 1, y, 3, 1, '#4a3018', a * 0.8); L.pinta(ctx); break; } L.r(x - 2, y - 1, c ? 5 : 2, c ? 2 : 4, '#1a0e06', a * 0.85); L.r(x - 1, y - 1, c ? 3 : 1, c ? 1 : 2, '#c09868', a); L.pinta(ctx); break; }
      if (p === PAL.sangre) { if (f.hecho) { L.r(x - 1, y, 3, 1, '#4a0804', a * 0.7); L.r(x, y - 1, 1, 1, '#6a0c06', a * 0.6); L.pinta(ctx); break; } L.r(x - 1, y - 1, 2, 2, '#8a1208', a); L.r(x - 1, y - 1, 1, 1, '#c8301c', a); L.pinta(ctx); break; }
      if (p === PAL.acero) { // una esquirla de hierro que gira, con su raya mientras vuela
        if (!f.hecho) for (let q = 1; q < 4; q++) L.r(x - Math.round((f.vx ?? 0) * q * 1.6 - (f.vy ?? 0) * q * 1.6), y - Math.round(((f.vx ?? 0) + (f.vy ?? 0)) * q * 0.8), 1, 1, '#c8c4b8', 0.4 * a);
        L.r(x - 2, y - 1, c ? 5 : 3, c ? 2 : 4, '#14141a', a * 0.9); L.r(x - 1, y - 1, c ? 3 : 1, c ? 1 : 3, '#b8bcc8', a); L.r(x - 1, y - 1, 1, 1, '#f4f0e0', a); L.pinta(ctx); break; }
      L.r(x - 2, y - 1, 5, 3, '#1a0e06', a * 0.8); L.r(x - 1, y - 1, c ? 3 : 2, 2, '#9a5a30', a); L.r(x - 1, y - 1, 1, 1, '#d8925a', a); L.pinta(ctx); break; }
    case 'garras': { // tres rayas de garra que bajan sobre el blanco, del oro del halcón
      if (t < 0) break; const a = (1 - u) ** 0.9, ext = Math.min(1, t / 0.07), x0 = Math.round(px), y0 = Math.round(py - f.z);
      for (let i = -1; i <= 1; i++) for (let k = 0; k < 22 * ext; k++) { const x = x0 + i * 6 + k * 0.55 - 6, y = y0 - 10 + k; L.r(x - 1, y - 1, 4, 3, PAL.oro.o, a * 0.6); L.r(x, y, 2, 1, k > 14 ? PAL.oro.l : PAL.oro.c, a); }
      L.pinta(ctx); break; }
    case 'picada': { // el halcón cae en picada desde lo alto, plegado, con su estela; la sombra crece y abre las alas al pegar
      if (t < 0) break; const LL = 0.32, q = Math.min(1, t / LL), qq = q * q, x = Math.round(px - 110 * (1 - qq)), y = Math.round(py - 30 - 190 * (1 - qq));
      const ab = t < LL ? 0 : Math.min(1, (t - LL) / 0.2), sp = halconImg(t < LL ? Math.atan2(190, 110) : -0.6, t < LL ? 2 : Math.floor(t * 18) & 7, t < LL ? 1 : 1 - ab, 2.2);
      const a = t < LL ? 1 : Math.max(0, 1 - (t - LL) / 0.3), yy = t < LL ? y : Math.round(py - 30 - (t - LL) * 160), xx = t < LL ? x : Math.round(px + (t - LL) * 120);
      if (t < LL) for (let k = 1; k < 10; k++) L.r(x - k * 5, y - k * 9, 2, 3, '#f0e4c8', 0.55 * (1 - k / 10));
      const sw = Math.round(6 + 14 * q); L.r(px - sw, py - 1, sw * 2, 3, '#000000', 0.22 * q); L.pinta(ctx);
      ctx.globalAlpha = a; ctx.drawImage(sp, Math.round(xx - sp.width / 2), Math.round(yy - sp.height / 2)); ctx.globalAlpha = 1;
      break; }
    case 'semilla': { // la semilla del coto que vuela en arco de la mano a su sitio y se clava
      if (t < 0) break; const [qx, qy] = aP(f.x2!, f.y2!), v = Math.min(1, t / (f.d * 0.8)), x = px + (qx - px) * v, y = py + (qy - py) * v - (1 - v) * f.z - Math.sin(v * Math.PI) * 50;
      if (v < 1) { for (let k = 1; k < 5; k++) { const v2 = Math.max(0, v - k * 0.04), x2 = px + (qx - px) * v2, y2 = py + (qy - py) * v2 - (1 - v2) * f.z - Math.sin(v2 * Math.PI) * 50; L.r(x2, y2, 2, 2, p.c, 0.6 - k * 0.12); }
        L.r(x - 2, y - 2, 5, 5, p.o, 0.9); L.r(x - 1, y - 1, 3, 3, p.c, 1); L.r(x - 1, y - 1, 1, 1, p.l, 1); }
      else { const g = Math.max(0, 1 - (t - f.d * 0.8) / (f.d * 0.2)); aro(L, qx, qy, 0.4 + (1 - g) * 0.4, 1, p, g, true); }
      L.pinta(ctx); break; }
    case 'pluma': { // una pluma de halcón que cae meciéndose
      const a = Math.min(1, (1 - u) * 2.5), x = Math.round(px + Math.sin(t * 4 + f.sem) * 4), y = Math.round(py - f.z), d = Math.cos(f.ang ?? 0) > 0 ? 1 : -1;
      L.r(x - 3, y - 1, 7, 3, '#1a0f06', a * 0.6); L.r(x - 2, y, 5, 1, '#9c7446', a); L.r(x - 2 * d, y - 1, 2, 1, '#ecdcb8', a); L.r(x + d, y, 1, 1, '#3a2412', a); L.pinta(ctx); break; }
    case 'motaFria': { const a = Math.min(1, (1 - u) * 2), x = Math.round(px), y = Math.round(py - f.z), tw = Math.sin(t * 20 + f.sem) > 0.6; L.r(x, y, 1, 1, tw ? '#ffffff' : PAL.escarcha.l, a); if (tw) { L.r(x - 1, y, 3, 1, PAL.hielo.c, a * 0.6); L.r(x, y - 1, 1, 3, PAL.hielo.c, a * 0.6); } L.pinta(ctx); break; }
    case 'chispaArco': { // arcos chicos que saltan del blanco a tierra (el rayo de la jabalina)
      if (t < 0) break; const tic = Math.floor(t * 30), x0 = Math.round(px), y0 = Math.round(py - f.z), a = 1 - u;
      for (let i = 0; i < 3; i++) { let x = x0, y = y0; for (let s = 0; s < 8; s++) { const nx = x + (hsh(s + i * 9, tic) - 0.5) * 8, ny = y + (py - y0) / 8; L.r(Math.min(x, nx), Math.min(y, ny), Math.max(1, Math.abs(nx - x)), Math.max(1, Math.abs(ny - y)), s < 3 ? p.l : p.c, a); x = nx; y = ny; } }
      L.pinta(ctx); break; }
    case 'cepoMuerde': { // el cepo cerrado: las dos mandíbulas de pie que muerden, los dientes cruzados, la cadena y la sangre que gotea
      const a = Math.min(1, (1 - u) * 3), k = Math.min(1, t / 0.07); dibCepo(L, ctx, px, py, k, a, t, f.sem, !!f.m); L.pinta(ctx); break; }
  }
}
/** Una cuña que apunta a `an` (la mira de la presa): punta clara, cuerpo del color, canto oscuro. */
function cuna(L: Lote, x: number, y: number, an: number, p: Pal, a: number, l = 5) {
  // un cheurón: dos rayas de un punto que se juntan en la punta (hacia an), con el canto oscuro detrás
  const ux = Math.cos(an), uy = Math.sin(an), tx = x + ux * l, ty = y + uy * l;
  for (const s2 of [-1, 1]) { const bx = x + Math.cos(an + s2 * 2.3) * l * 0.2 - ux * 1, by = y + Math.sin(an + s2 * 2.3) * l * 0.2 - uy * 1, ex = tx - Math.cos(an - s2 * 0.75) * l, ey = ty - Math.sin(an - s2 * 0.75) * l;
    linea(L, ex + 1, ey + 1, tx + 1, ty + 1, p.o, a * 0.8); linea(L, ex, ey, tx, ty, p.c, a); void bx; void by; }
  L.r(tx, ty, 1, 1, p.l, a);
}
/** Un aro redondo de pantalla de un punto con su canto oscuro. */
function aro2(L: Lote, cx: number, cy: number, r: number, p: Pal, a: number) { const n = Math.max(16, Math.round(r * 5)); for (let k = 0; k < n; k++) { const an = (k / n) * 6.2832, x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r); L.r(x, y + 1, 1, 1, p.o, a * 0.7); L.r(x, y, 1, 1, Math.sin(an) < 0 ? p.l : p.c, a); } }
/** Una raya de pixel de un punto (Bresenham). */
function linea(L: Lote, x0: number, y0: number, x1: number, y1: number, c: string, a: number, w = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
  for (;;) { L.r(x0, y0, w, w, c, a); if ((x0 === x1 && y0 === y1) || n++ > 400) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
/** Un cristal de hielo de pie (prisma con la cara de la luz, la de la sombra, el canto y la punta). */
function cristal(L: Lote, x: number, y: number, h: number, w: number, a: number, inc: number) {
  for (let k = 0; k < h; k++) { const v = k / h, ww = Math.max(1, Math.round(w * (v < 0.7 ? 1 : (1 - v) / 0.3))), xx = Math.round(x + inc * k - ww / 2), yy = Math.round(y - k);
    L.r(xx - 1, yy, ww + 2, 1, PAL.hielo.o, a * 0.85); L.r(xx, yy, Math.max(1, ww >> 1), 1, PAL.escarcha.l, a); if (ww > 1) L.r(xx + (ww >> 1), yy, ww - (ww >> 1), 1, PAL.hielo.c, a); if (k === h - 1) L.r(xx, yy - 1, 1, 1, PAL.hielo.o, a * 0.8); }
  L.r(Math.round(x + inc * h * 0.5), Math.round(y - h * 0.5), 1, Math.max(1, Math.round(h * 0.3)), '#ffffff', a * 0.7);
}
/** El cepo: k 0 abierto (las dos medias lunas de dientes tendidas en el piso) a 1 cerrado (de pie, los dientes cruzados). */
function dibCepo(L: Lote, ctx: CanvasRenderingContext2D, px: number, py: number, k: number, a: number, t: number, sem: number, mordio: boolean) {
  const x0 = Math.round(px), y0 = Math.round(py), R0 = 18;
  // la estaca y la cadena
  L.r(x0 + 21, y0 - 3, 4, 8, '#20160e', a); L.r(x0 + 22, y0 - 4, 2, 8, '#6a5a44', a); L.r(x0 + 21, y0 - 5, 4, 2, '#8a7a64', a);
  for (let i = 0; i < 6; i++) { L.r(x0 + 19 - i * 2, y0 + 2 + (i % 2), 3, 2, '#14161c', a); L.r(x0 + 19 - i * 2, y0 + 2 + (i % 2), 2, 1, i % 2 ? '#9a9eaa' : '#5a5e68', a); }
  // la sombra y el plato
  L.r(x0 - R0 - 1, y0 - 1, R0 * 2 + 3, 5, '#000000', a * 0.25);
  if (k < 0.5) { L.r(x0 - 5, y0 - 2, 11, 5, '#14161c', a); L.r(x0 - 4, y0 - 2, 9, 3, '#4a4e5a', a); L.r(x0 - 4, y0 - 2, 9, 1, '#a8acb8', a); }
  for (const s of [-1, 1]) { // cada mandíbula: un arco de hierro con los dientes que se alza al cerrar
    const alto = Math.round(k * 14);
    for (let i = -R0; i <= R0; i++) { const v = i / R0, w = Math.sqrt(Math.max(0, 1 - v * v)), x = x0 + i, yb = y0 + Math.round(s * w * 6 * (1 - k)), yt = yb - Math.round(alto * w);
      L.r(x, yt - 1, 1, 4 + (k > 0.5 ? 1 : 0), '#14161c', a * 0.95); L.r(x, yt, 1, 2, s < 0 ? '#c4c8d4' : '#7a7e8a', a); if (s < 0) L.r(x, yt, 1, 1, '#eceae0', a);
      if (i % 3 === 0 && Math.abs(v) < 0.92) { const dl = 4 + (Math.abs(i) % 2); for (let q = 1; q <= dl; q++) { const yy = yt - s * q * (1 - k) - q * k * 0.9; L.r(x - 1, yy, 3, 1, '#14161c', a * 0.6); L.r(x, yy, 1, 1, q >= dl - 1 ? '#f4f0e4' : '#b0b4c0', a); } } }
    // el canto claro de arriba
  }
  if (k > 0.9 && mordio) { const g = Math.min(1, t / 0.4); for (let i = 0; i < 6; i++) { const x = x0 - 10 + i * 4, l = Math.round(2 + 6 * g * hsh(i, sem)); L.r(x, y0 - 14, 1, l, '#7a1008', a); L.r(x, y0 - 14 + l, 1, 1, '#a81a10', a); } L.r(x0 - 12, y0 + 1, 24, 2, '#4a0804', a * 0.5 * g); }
  // el brillo que corre por los dientes (armado)
  if (k === 0) { const v = (t * 0.7 + hsh(sem, 1)) % 1; if (v < 0.25) { const i = Math.round(-R0 + v / 0.25 * R0 * 2); L.r(x0 + i, y0 - 7, 1, 2, '#ffffff', a * 0.8); } }
  void ctx;
}

/** Cada cuadro, lo que está en curso: la flecha montada en el arco, el halcón, las trampas, las marcas, el espíritu. */
function itemsEnCurso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any, t = j.t;
  // la flecha montada en el arco mientras tensa (la punta en la mano del arco, encendida del poder)
  const av = W_().__arcoVisto, mn = av && av.f && Math.abs(av.t - j.t) < 0.2 ? { x: av.f[0], y: av.f[1] } : null;
  if (h.d.clase === 'cazadora' && !h.muerto && h.acc === 'atacar' && h.c?.distancia && !h.golpeo && mn) {
    const hb = HAB.get(h.habActual ?? ''), tipo = hb && (/estocada|furia_lanza/.test(hb.id)) ? null : tipoDe(hb?.id, hb?.elem), m = h.tobj ?? h.objetivo;
    if (tipo) { const tx = m && !m.muerto ? m.x : h.tx ?? h.x + 1, ty = m && !m.muerto ? m.y : h.ty ?? h.y, ang = angPant(tx - h.x, ty - h.y), k = Math.min(1, h.t / Math.max(0.05, h.golpeEn));
      out.push({ ax: h.x, ay: h.y, prof: h.x + h.y + 0.37, draw: () => { const T = TIPOS[tipo], ca = Math.cos(ang), sa = Math.sin(ang), e2 = ESC_F[tipo] ?? 1.25, tira = (1 + 4 * k) * e2, x = mn.x - ca * ((T.L / 2 - T.hl * 0.5) * e2 + tira), y = mn.y - sa * ((T.L / 2 - T.hl * 0.5) * e2 + tira);
        pega(ctx, flechaImg(tipo, ang, ESC_F[tipo] ?? 1.25), x, y, 1);
        // la punta tensa: el destello del acero, la llama, el hielo o los arcos en la punta
        const hx = Math.round(mn.x + ca * 2), hy = Math.round(mn.y + sa * 2), L = LA;
        if (tipo === 'ignea' || tipo === 'cometa') { for (let i = 0; i < 3; i++) { const l = Math.round((3 + 5 * k) * (0.7 + 0.3 * Math.sin(t * 20 + i))); L.r(hx - 1 + i - 1, hy - l, 2, l, i === 1 ? PAL.fuego.l : PAL.fuego.c, 0.9); } }
        else if (tipo === 'helada') { L.r(hx - 2, hy - 2, 5, 5, PAL.hielo.o, 0.6); L.r(hx - 1, hy - 1, 3, 3, PAL.hielo.c, 0.9); if (Math.sin(t * 18) > 0) L.r(hx, hy - 3, 1, 7, PAL.escarcha.l, 0.8); }
        else if (tipo === 'jabalina') { const tic = Math.floor(t * 24); for (let i = 0; i < 2; i++) { let x2 = hx, y2 = hy; for (let s = 0; s < 6; s++) { x2 += (hsh(s, tic + i) - 0.5) * 5; y2 -= 1.5; L.r(x2, y2, 1, 1, PAL.rayo.l, 0.9); } } }
        else if (k > 0.85 && Math.sin(t * 30) > 0) { L.r(hx - 2, hy, 5, 1, '#fff6dc', 0.85); L.r(hx, hy - 2, 1, 5, '#fff6dc', 0.85); }
        L.pinta(ctx); } }); }
  }
  // el halcón (el invocado de la cazadora): un halcón de pixel grande que ronda en lo alto con su sombra y baja a pegar
  for (const m of j.monstruos as any[]) { if (!halconCazadora(m)) continue; const ent = m;
    out.push({ prof: -1e6 + m.x + m.y + 0.62, draw: () => { const [x, y] = aP(ent.x, ent.y), al = altoHalcon(ent, t), k = Math.max(0.5, 1 - al / 110), w = Math.round(13 * k), a = ent.muerto ? 0 : 0.32 * k;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#000000'; ctx.fillRect(Math.round(x) - w, Math.round(y), w * 2 + 1, 2); ctx.fillRect(Math.round(x) - (w >> 1), Math.round(y) - 1, w + 1, 4); ctx.restore(); } });
    out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.5, draw: () => dibHalcon(ctx, j, aP, ent, t) }); }
  // los halcones del Cielo de halcones: los mismos de pixel, un poco más chicos, con su sombra; bajan a picotear
  for (const c of j.cuervos as any[]) { if (!c.marca) continue; const cv = c;
    out.push({ prof: -1e6 + c.x + c.y + 0.62, draw: () => { const [x, y] = aP(cv.x, cv.y), al = altoAve(j, cv), k = Math.max(0.5, 1 - al / 100), w = Math.round(10 * k), a = Math.min(1, cv.t * 4) * Math.min(1, (cv.dur - cv.t) * 3); ctx.save(); ctx.globalAlpha = 0.3 * k * a; ctx.fillStyle = '#000000'; ctx.fillRect(Math.round(x) - w, Math.round(y), w * 2 + 1, 2); ctx.fillRect(Math.round(x) - (w >> 1), Math.round(y) - 1, w + 1, 4); ctx.restore(); } });
    out.push({ ax: c.x, ay: c.y, prof: c.x + c.y + 0.4, draw: () => { const [x0, y0] = aP(cv.x, cv.y), pv = avePrev.get(cv) ?? [x0, y0, 0]; let ang = pv[2]; if (Math.hypot(x0 - pv[0], y0 - pv[1]) > 0.3) ang = Math.atan2((y0 - pv[1]) * 0.6, x0 - pv[0]); avePrev.set(cv, [x0, y0, ang]);
      const pica = cv.pica !== undefined ? Math.max(0, 1 - (j.t - cv.pica) / 0.18) : 0, fase = Math.floor(t * 18 + cv.ang * 5) & 7, sp = halconImg(ang + pica * 0.8, fase, pica > 0.3 ? 0.75 : 0, 1.8), a = Math.min(1, cv.t * 4) * Math.min(1, (cv.dur - cv.t) * 3);
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = a; ctx.drawImage(sp, Math.round(x0 - sp.width / 2), Math.round(y0 - altoAve(j, cv) - sp.height / 2)); ctx.restore(); } }); }
  // las trampas armadas de la cazadora
  for (const [tr, q] of trampas) { if (q.hab === 'coto_caza' && q.elem !== 'rayo') continue; const plano = q.hab === 'cepo_dientes';
    out.push({ prof: plano ? -1e6 + tr.x + tr.y + 0.64 : tr.x + tr.y, draw: () => dibTrampa(ctx, j, q, aP, t) }); }
  // (el hilo de runas de oro del coto lo dibuja la casa como siempre, render/presencias.ts: es fuego y brasa)
  // las marcas de la presa: sobre la cabeza de cada marcado y su aro en el piso
  for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno || !(m.marca > 0)) continue; const ent = m;
    if (fxs.some((f) => f.k === 'mira' && f.m === ent && f.t < 0.24)) continue;
    out.push({ prof: -1e6 + m.x + m.y + 0.63, draw: () => { const [x, y] = aP(ent.x, ent.y), L = LA, a = Math.min(1, ent.marca * 2); for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + t * 0.8; aro(L, x, y, 0.6, 2, PAL.presa, a * 0.8, true, an, an + 1.1); } L.pinta(ctx); } });
    out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.09, draw: () => dibMarca(ctx, aP, ent, t) }); }
  // el espíritu guardián: las motas del bosque que suben alrededor y su resplandor en el piso
  for (const m of j.monstruos as any[]) { if (m.muerto || m.invocaId !== 'espiritu' || h.d.clase !== 'cazadora') continue; const ent = m;
    out.push({ prof: -1e6 + m.x + m.y + 0.61, draw: () => { const [x, y] = aP(ent.x, ent.y), L = LA; aro(L, x, y, 0.55, 1, PAL.espiritu, 0.5 + 0.2 * Math.sin(t * 3), false); for (let i = 0; i < 6; i++) { const v = (t * 0.5 + i / 6) % 1, an = i * 1.7 + t, xx = x + Math.cos(an) * 12, yy = y - v * (modoB() ? 80 : 60) + Math.sin(an) * 4; L.r(xx, yy, 2, 2, PAL.espiritu.c, (1 - v) * 0.8); L.r(xx, yy, 1, 1, PAL.espiritu.l, (1 - v)); } L.pinta(ctx); } }); }
  // la Cacería salvaje mientras dura: los cheurones de oro a los pies de la cazadora
  if (h.buffs?.caceria_salvaje && !h.muerto) out.push({ prof: -1e6 + h.x + h.y + 0.6, draw: () => { const [x, y] = aP(h.x, h.y), L = LA; for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832 + t * 1.4; cuna(L, Math.round(x + Math.cos(an) * 26), Math.round(y + Math.sin(an) * 13), an + Math.PI, PAL.oro, 0.55); } L.pinta(ctx); } });
  // la savia mientras dura: dos hojas que dan vueltas y una gota de ámbar que sube de vez en cuando
  if (h.buffs?.savia_bosque && !h.muerto) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1, lado }, prof: h.x + h.y + lado * 0.3, draw: () => { const [x, y] = aP(h.x, h.y), L = LA, cab = modoB() ? 86 : 64;
    for (let i = 0; i < 2; i++) { const an = t * 2 + i * Math.PI, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue; const xx = Math.round(x + Math.cos(an) * 18), yy = Math.round(y - cab * 0.4 + sy * 6); L.r(xx - 2, yy, 5, 2, PAL.bosque.o, 0.7); L.r(xx - 1, yy, 3, 1, PAL.bosque.c, 0.95); L.r(xx + 1, yy - 1, 1, 1, PAL.bosque.l, 0.95); }
    L.pinta(ctx); } });
}
const avePrev = new WeakMap<object, [number, number, number]>();
function altoAve(j: Juego, c: any): number { const cer = c.objetivo && !c.objetivo.muerto && Math.hypot(c.objetivo.x - c.x, c.objetivo.y - c.y) < 0.8, pica = c.pica !== undefined ? Math.max(0, 1 - (j.t - c.pica) / 0.18) : 0;
  return (modoB() ? 12 : 0) + (cer ? 34 : 56) - pica * 20 + Math.sin(j.t * 9 + c.ang) * (cer ? 3 : 6); }
function altoHalcon(m: any, t: number): number { const ataca = m.acc === 'atacar' ? Math.sin(Math.min(1, m.t / Math.max(0.1, m.dur || 0.5)) * Math.PI) : 0; return (modoB() ? 62 : 50) - ataca * 36 + Math.sin(t * 4 + m.id) * 5; }
const halconPrev = new WeakMap<object, [number, number, number]>();
function dibHalcon(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, m: any, t: number) {
  if (m.muerto) return; const [x0, y0] = aP(m.x, m.y), pv = halconPrev.get(m) ?? [x0, y0, 0];
  let ang = pv[2]; const dx = x0 - pv[0], dy = y0 - pv[1]; if (Math.hypot(dx, dy) > 0.4) ang = Math.atan2(dy * 0.6, dx); else if (m.objetivo && !m.objetivo.muerto) { const [ox, oy] = aP(m.objetivo.x, m.objetivo.y); ang = Math.atan2((oy - y0) * 0.3, ox - x0); }
  halconPrev.set(m, [x0, y0, ang]);
  const ataca = m.acc === 'atacar', fase = Math.floor(t * (ataca ? 22 : 12) + m.id) & 7, pl = ataca && m.t < (m.golpeEn || 0.3) ? 0.6 : 0, a = Math.min(1, (j.t - (m.nace ?? -9)) * 3);
  const sp = halconImg(ang, fase, pl, 2.2); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = a; ctx.drawImage(sp, Math.round(x0 - sp.width / 2), Math.round(y0 - altoHalcon(m, t) - sp.height / 2)); ctx.restore();
}
/** La marca de la presa sobre la cabeza: cuatro cuñas rojas que apuntan al medio (giran despacio) y la pluma de halcón en el centro. */
function dibMarca(ctx: CanvasRenderingContext2D, aP: AP, m: any, t: number) {
  const [x, y] = aP(m.x, m.y), cx = Math.round(x), cy = Math.round(y - altoCuerpo(m) - 12), a = Math.min(1, m.marca * 2), late = Math.sin(t * 5 + m.id) > 0.6 ? 1 : 0;
  pegaL(ctx, miraImg(late), cx, cy, a);
}
/** La mira de la presa horneada: el aro rojo con su canto, cuatro muescas hacia adentro y la pluma de halcón en el medio. */
function miraImg(late: number) {
  return hornea(`mira|${late}`, 25, 25, 12, 12, (L, ox, oy) => {
    const r = 8;
    for (let k = 0; k < 40; k++) { const an = (k / 40) * 6.2832, x = Math.round(ox + Math.cos(an) * r), y = Math.round(oy + Math.sin(an) * r); L.r(x - 1, y - 1, 3, 3, PAL.presa.o, 0.85); }
    for (let k = 0; k < 40; k++) { const an = (k / 40) * 6.2832, x = Math.round(ox + Math.cos(an) * r), y = Math.round(oy + Math.sin(an) * r); L.r(x, y, 1, 1, Math.sin(an) < -0.3 ? PAL.presa.l : PAL.presa.c, 1); }
    for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2, ux = Math.cos(an), uy = Math.sin(an); for (let q = 0; q < 4; q++) { const x = Math.round(ox + ux * (r + 3 - q)), y = Math.round(oy + uy * (r + 3 - q)); L.r(x - 1, y - 1, 3, 3, PAL.presa.o, 0.85); } for (let q = 0; q < 4; q++) L.r(Math.round(ox + ux * (r + 3 - q)), Math.round(oy + uy * (r + 3 - q)), 1, 1, late ? PAL.presa.l : PAL.presa.c, 1); }
    // la pluma: el raquis claro y las barbas pardas en diagonal
    for (let q = -4; q <= 4; q++) { L.r(ox + Math.round(q * 0.4) - 1, oy + q - 1, 3, 3, '#140a04', 0.8); }
    for (let q = -4; q <= 4; q++) { L.r(ox + Math.round(q * 0.4) - 1, oy + q, 1, 1, q < 2 ? '#9c7446' : '#6a4826', 1); L.r(ox + Math.round(q * 0.4) + 1, oy + q, 1, 1, q < 2 ? '#caa068' : '#6a4826', 1); L.r(ox + Math.round(q * 0.4), oy + q, 1, 1, '#ecdcb8', 1); }
  });
}
/** El cristal de la aguja: un rombo tallado de luz, cinco chispeos. */
const cristales5: HTMLCanvasElement[] = [];
function cristalLuz(f: number) { const i = ((f % 5) + 5) % 5; if (cristales5[i]) return cristales5[i]; const W = 27, H = 33, mat = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x + 0.5 - W / 2, v = y + 0.5 - H / 2, d = Math.abs(u) / 4.6 + Math.abs(v) / (v < 0 ? 8.4 : 10); if (d > 1) continue; mat[y * W + x] = Math.abs(u + v * 0.08) < 0.7 ? 4 : Math.abs(v + 1.5 + Math.abs(u) * 0.35) < 0.6 ? 3 : u < 0 ? 3 : v > 0 ? 5 : 2; } const c = document.createElement('canvas'); c.width = W; c.height = H; pintaLuz(c.getContext('2d')!, mat, W, H, 'azul', { aire: 6, calor: 0.5, llama: [0, -1], fase: i * 0.7 }); return (cristales5[i] = c); }
function dibTrampa(ctx: CanvasRenderingContext2D, j: Juego, q: Trampa, aP: AP, t: number) {
  const [px, py] = aP(q.x, q.y), L = LA, e = t - q.t0, sale = Math.min(1, e / 0.18), a = Math.min(1, sale + 0.2), cae = Math.round((1 - sale) * 18);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (q.hab === 'cepo_dientes') { dibCepo(L, ctx, px, py - cae, 0, a, t, q.ang * 1000 | 0, false); L.pinta(ctx); ctx.restore(); return; }
  const rayo = q.elem === 'rayo', x0 = Math.round(px), y0 = Math.round(py - cae);
  if (q.hab === 'trampa_chispas' || (q.hab === 'coto_caza' && rayo)) {
    // el tótem de cobre: el poste con la bobina de vueltas, el capuchón y el orbe que chisporrotea; al tirar, el arco y el fogonazo
    const alto = q.hab === 'coto_caza' ? 28 : 40, tiro = j.t - (q.tr.tiro ?? -9), dispara = tiro < 0.15;
    if (conFormaLuz()) { // (23 dic 2026) la aguja de la tormenta: una púa de hierro negro con sus muescas encendidas y arriba, suelto en el aire, el cristal que junta el rayo (el poste de cobre se leía como una regla)
      const h1 = q.hab === 'coto_caza' ? 24 : 34, lat = 0.6 + 0.4 * Math.sin(t * 6 + q.ang * 9), fl = Math.round(Math.sin(t * 3 + q.ang * 5) * 1.6), cy = y0 - h1 - 13 - fl;
      pegaL(ctx, hornea(`aguja|${h1}`, 34, h1 + 14, 17, h1 + 6, (Lq, ox, oy) => { Lq.r(ox - 12, oy - 1, 25, 5, '#000000', 0.34); for (const [dx, w, hh] of [[-9, 5, 6], [4, 6, 7], [-4, 7, 5], [8, 4, 4]] as number[][]) { Lq.r(ox + dx, oy - hh + 2, w, hh, '#0c0a10', 1); Lq.r(ox + dx + 1, oy - hh + 3, w - 2, hh - 2, '#3c3a48', 1); Lq.r(ox + dx + 1, oy - hh + 3, w - 3, 1, '#8a889c', 1); }
        for (let yy = 0; yy <= h1; yy++) { const v = yy / h1, w = Math.max(0, Math.round(4.6 * (1 - v) ** 0.72 + (yy % 9 === 4 ? 1.4 : 0))); Lq.r(ox - w - 1, oy - yy, w * 2 + 3, 1, '#08070c', 1); Lq.r(ox - w, oy - yy, w * 2 + 1, 1, '#2c2a38', 1); Lq.r(ox - w, oy - yy, Math.max(1, Math.round(w * 0.7)), 1, '#74728c', 1); if (w > 1) Lq.r(ox - w, oy - yy, 1, 1, '#c0c0d8', 1); } }), x0, y0, a);
      for (let k = 0; k < 4; k++) { const yy = y0 - 6 - k * Math.round(h1 / 4.6), on = (Math.sin(t * 9 - k * 1.3) + 1) / 2; L.r(x0 - 1, yy, 3, 3, PAL.rayo.o, a); L.r(x0, yy, 1, 3, on > 0.45 ? '#e8f4ff' : PAL.rayo.c, a); } L.pinta(ctx);
      const cr = cristalLuz(Math.floor(t * 10 + q.ang * 7)), k1 = dispara ? 1.35 : 1; ctx.globalAlpha = a; ctx.drawImage(cr, Math.round(x0 - cr.width * k1 / 2), Math.round(cy - cr.height * k1 / 2), Math.round(cr.width * k1), Math.round(cr.height * k1)); ctx.globalAlpha = 1;
      LB.r(x0 - 9, cy - 11, 19, 23, PAL.rayo.c, 0.1 * lat + (dispara ? 0.3 : 0)); LB.r(x0 - 5, cy - 7, 11, 15, PAL.rayo.c, 0.16 * lat); LB.pinta(ctx, true);
      const tic = Math.floor(j.t * 5 + q.ang * 3); if ((q as any).tic !== tic && !(j as any).pausa) { (q as any).tic = tic; const an = hsh(tic, q.ang) * 6.283, l = 0.5 + 0.7 * hsh(tic + 3, q.ang); if (hsh(tic + 9, q.ang) > 0.25) (j.efectos as any[]).push({ id: 'arco_cadena', x: q.x, y: q.y, x2: q.x + Math.cos(an) * l, y2: q.y + Math.sin(an) * l, t: 0, dir: 0, escala: 1, z: 0, dur: 0.2, za: h1 + 12, zb: 0, chico: true, sinLuz: true, quieto: true, suave: true, sem: Math.floor(R() * 1e6) }); }
      if (q.hab === 'coto_caza') { for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + t * 1.2; L.r(x0 + Math.cos(an) * 10 - 1, y0 + Math.sin(an) * 5, 3, 1, PAL.rayo.c, 0.6 * a); } L.pinta(ctx); } ctx.restore(); return; }
    L.r(x0 - 7, y0 - 1, 15, 4, '#000000', 0.28 * a);
    L.r(x0 - 4, y0 - 3, 9, 4, '#2a1a10', a); L.r(x0 - 3, y0 - 3, 7, 1, '#6a4a30', a);
    L.r(x0 - 2, y0 - alto, 5, alto - 2, '#1e0e06', a); L.r(x0 - 1, y0 - alto, 3, alto - 2, PAL.cobre.c, a); L.r(x0 - 1, y0 - alto, 1, alto - 2, PAL.cobre.l, a);
    for (let k = 0; k < (q.hab === 'coto_caza' ? 4 : 6); k++) { const yy = y0 - 9 - k * 5; L.r(x0 - 4, yy, 9, 2, '#1e0e06', a); L.r(x0 - 3, yy, 7, 1, k % 2 ? PAL.cobre.l : PAL.cobre.c, a); }
    L.r(x0 - 4, y0 - alto - 3, 9, 3, '#1e0e06', a); L.r(x0 - 3, y0 - alto - 3, 7, 1, PAL.cobre.l, a);
    const oy = y0 - alto - 7, late = 0.6 + 0.4 * Math.sin(t * 7 + q.ang * 10);
    L.r(x0 - 3, oy - 2, 7, 6, PAL.rayo.o, a); L.r(x0 - 2, oy - 1, 5, 4, dispara ? PAL.rayo.l : PAL.rayo.c, a); L.r(x0 - 1, oy - 1, 2, 2, PAL.rayo.l, a * late);
    L.pinta(ctx);
    // los arcos chicos que corren por la bobina y, al tirar, el arco hacia el blanco
    const tic = Math.floor(t * 20); LB.r(x0 - 5, oy - 4, 11, 10, PAL.rayo.c, 0.12 * late + (dispara ? 0.2 : 0)); LB.pinta(ctx, true);
    if (hsh(tic, q.ang) > 0.5 || dispara) { let x = x0, y = oy; const an = hsh(q.ang, tic) * 6.28, l = dispara ? 14 : 7; for (let s = 0; s < l; s++) { x += Math.cos(an + (hsh(s, tic) - 0.5) * 1.6) * 1.6; y += Math.sin(an + (hsh(s + 2, tic) - 0.5) * 1.6) * 1.6; L.r(x, y, 1, 1, s < 3 ? PAL.rayo.l : PAL.rayo.c, 0.9); } L.pinta(ctx); }
    if (q.hab === 'coto_caza') { for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + t * 1.2; L.r(x0 + Math.cos(an) * 10 - 1, y0 + Math.sin(an) * 5, 3, 1, PAL.rayo.c, 0.6 * a); } L.pinta(ctx); }
    ctx.restore(); return;
  }
  // la vasija de brasas enterrada: el cuello y la panza de barro asoman, las grietas respiran al rojo, un hilo de humo y la tapa de cuero
  const oro = q.hab === 'coto_caza', late = 0.55 + 0.45 * Math.sin(t * 3.2 + q.ang * 7), sem = (q.ang * 1000) | 0;
  pegaL(ctx, hornea(`vas|${oro ? 1 : 0}`, 36, 30, 18, 24, (Lq, ox, oy) => {
    Lq.r(ox - 14, oy - 1, 29, 6, '#000000', 0.3); mancha(Lq, ox, oy + 1, 0.7, '#2a1c10', 0.6, 3, 0.3);
    for (let yy = -17; yy <= 0; yy++) { const w = Math.round(yy < -12 ? 5 : 11 * Math.sqrt(Math.max(0, 1 - ((yy + 4) / 14) ** 2))); Lq.r(ox - w - 1, oy + yy, w * 2 + 2, 1, '#1a0c06', 1); Lq.r(ox - w, oy + yy, w * 2, 1, yy < -7 ? '#8a4a24' : '#6a3618', 1); Lq.r(ox - w, oy + yy, Math.max(1, Math.round(w * 0.55)), 1, '#b0683a', 1); }
    Lq.r(ox - 7, oy - 20, 15, 4, '#1a0c06', 1); Lq.r(ox - 6, oy - 20, 13, 3, oro ? '#d8a236' : '#5a3a20', 1); Lq.r(ox - 6, oy - 20, 13, 1, oro ? '#ffe08a' : '#8a6038', 1);
    for (let i = -6; i <= 6; i += 3) Lq.r(ox + i, oy - 17, 1, 3, '#2a1a0c', 1);
    if (oro) { Lq.r(ox - 11, oy - 8, 23, 2, '#1a0c06', 1); Lq.r(ox - 10, oy - 8, 21, 1, '#ffd060', 1); } }), x0, y0, a);
  // las grietas al rojo que respiran
  for (const [gx, gy, gl] of [[-6, -11, 6], [3, -7, 7], [-2, -3, 4], [6, -12, 4]] as [number, number, number][]) for (let k = 0; k < gl; k++) { L.r(x0 + gx + (k % 2) - 1, y0 + gy + k, 3, 1, '#2a0602', a * 0.7); L.r(x0 + gx + (k % 2), y0 + gy + k, 1, 1, late > 0.75 ? PAL.fuego.l : PAL.fuego.c, a * Math.max(0.5, late)); }
  L.pinta(ctx); LB.r(x0 - 6, y0 - 14, 13, 12, PAL.fuego.c, 0.18 * late * a); LB.pinta(ctx, true);
  { const v = (t * 0.6 + hsh(sem, 2)) % 1; L.r(x0 + Math.round(Math.sin(t * 2 + sem) * 2), y0 - 24 - Math.round(v * 16), 3, 3, '#5a5048', (1 - v) * 0.5 * a); L.pinta(ctx); }
  ctx.restore();
}
/** El halcón de la cazadora no se pinta con el cuerpo de siempre (el murciélago teñido): lo pinta render/cazadora.ts. */
export function halconCazadora(e: any): boolean { return !!e && e.invocaId === 'halcon' && !!e.dueno && heroeCazadora(); }
/** La marca de la presa sobre la cabeza la pinta render/cazadora.ts (no la de electro.ts). */
// (los golpes de fuego (y la metralla, que revienta en el fuego naranja de la casa) dejan el destello de la casa entero en el blanco: el fuego no se baja, ver golpeCazadora)
const golpeFuego = new WeakMap<object, number>();
// (la certera, la de rastro y la helada: el blanco se tiñe fuerte del color de la flecha al pegar, sin blanquear; de lejos se leía fino)
const golpeTinte = new WeakMap<object, [string, number, number]>();
const TINTE_FLECHA: Record<string, string> = { flecha_certera: '#e8a830', flecha_rastro: '#d02818', flecha_helada: '#58a8f0', furia_lanza: '#f0a040' };
export function tinteGolpeCazadora(e: any): [string, number] { if (jRef) for (const q of ((jRef as any).golpesPoder ?? []) as any[]) if (TINTE_FLECHA[q.hab] && Math.abs(q.x - e.x) < 0.3 && Math.abs(q.y - e.y) < 0.3) golpeTinte.set(e, [TINTE_FLECHA[q.hab], 0.55, jRef.t]);
  const g = golpeTinte.get(e); return g && jRef && jRef.t - g[2] < 0.4 && !W_().__golpeFino ? [g[0], g[1]] : ['#d8ccb8', 0.16]; }
export function marcaCazadora(e?: any): boolean {
  if (!heroeCazadora()) return false; if (!e || !jRef) return true; if (jRef.t - (golpeFuego.get(e) ?? -9) < 0.5) return false;
  // (el golpe de fuego que todavía no pasó por golpeCazadora en este cuadro)
  for (const g of ((jRef as any).golpesPoder ?? []) as any[]) if ((fuegoC(g.hab) || g.hab === 'flecha_racimo') && g.elem !== 'rayo' && Math.abs(g.x - e.x) < 0.3 && Math.abs(g.y - e.y) < 0.3) { golpeFuego.set(e, jRef.t); return false; }
  return true;
}

// ---------------------------------------------------------------- los proyectiles
const desvio = new WeakMap<object, [number, number]>();
/** Dibuja una flecha o la jabalina de la cazadora: true si se encargó (no va el sprite horneado). */
export function proyectilCazadora(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  const tipo = cazadoraViva() ? tipoProy(p) : null; if (!tipo) return false;
  const ang0 = angPant(p.vx, p.vy), k = 1 - Math.min(1, p.t / 0.16), s = k * k * (3 - 2 * k), zb = modoB() ? 10 : 0;
  // (nace en el puño del arco del cuadro que se ve y en 0,16 s se funde con su vuelo)
  let d = desvio.get(p); if (!d) { const av = W_().__arcoVisto, h = jRef?.heroe; d = [0, 0]; if (av && av.f && h && jRef && jRef.t - av.t < 0.15 && p.t < 0.07 && Math.hypot(p.x - h.x, p.y - h.y) < 1.2) { const T0 = TIPOS[tipo], e0 = ESC_F[tipo] ?? 1.25, aa = angPant(p.vx, p.vy); d = [av.f[0] - Math.cos(aa) * T0.L * 0.3 * e0 - px, av.f[1] - Math.sin(aa) * T0.L * 0.3 * e0 - (py - zb - 34)]; if (Math.hypot(d[0], d[1]) > 120) d = [0, 0]; } desvio.set(p, d); }
  const ang = ang0, x = px + d[0] * s, y0 = py - zb * (1 - s) + d[1] * s, y = y0 - 34;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; const L = LA, ca = Math.cos(ang), sa = Math.sin(ang), T = TIPOS[tipo];
  // (las de fuego, y la certera, la de rastro y la helada (que de lejos se leían más finas que antes): las dibuja la casa entera, el cometa de fuego de Doom y su sprite sumado como siempre; la flecha de pixel va encima
  // en su propio paso del orden, `itemsCazadora`. Regla del fuego: nada de ese fuego se cambia)
  if (CASA_F.has(tipo)) { ctx.restore(); fuegoVisto.set(p, [x, y, ang]); return false; }
  const atras = T.L / 2;
  estelaFlecha(ctx, p, tipo, x, y, ang);
  pega(ctx, flechaImg(tipo, ang, ESC_F[tipo] ?? 1.25), x, y, 1);
  if (tipo === 'jabalina') { const tic = Math.floor(p.t * 26); for (let i = 0; i < 3; i++) { const v0 = hsh(i, tic) * 2 - 1; let xx = x + ca * v0 * 20, yy = y + sa * v0 * 20; for (let s2 = 0; s2 < 7; s2++) { xx += ca * 2 + (hsh(s2 + i, tic) - 0.5) * 4; yy += sa * 2 + (hsh(tic, s2 + i) - 0.5) * 4; L.r(xx, yy, 1, 1, s2 < 2 ? PAL.rayo.l : PAL.rayo.c, 0.95); } } L.pinta(ctx); }
  if (tipo === 'helada') { const hx = x + ca * (atras - 2), hy = y + sa * (atras - 2); if (Math.sin(p.t * 24) > 0.4) { L.r(hx - 2, hy, 5, 1, '#ffffff', 0.8); L.r(hx, hy - 2, 1, 5, '#ffffff', 0.8); } L.pinta(ctx); }
  ctx.restore(); return true;
}

/** La estela de pixel de una flecha (detrás de ella) y el aire que se enciende alrededor de las de poder. */
function estelaFlecha(ctx: CanvasRenderingContext2D, p: any, tipo: string, x: number, y: number, ang: number, sobreCasa = false) {
  const L = LA, ca = Math.cos(ang), sa = Math.sin(ang), T = TIPOS[tipo];
  // la estela de cada una, detrás de la flecha
  const cola = Math.min(1, p.t / 0.12), atras = T.L / 2;
  if (tipo === 'basica' || tipo === 'abanico' || tipo === 'certera' || tipo === 'rastro' || tipo === 'racimo') {
    const c0 = tipo === 'certera' ? '#ffe090' : tipo === 'rastro' ? '#e8603c' : tipo === 'racimo' ? '#8a8078' : '#e4dccc', n = Math.round((tipo === 'certera' ? 48 : tipo === 'rastro' ? 40 : 22) * cola), gr = tipo === 'certera' || tipo === 'rastro' ? 3 : 1; // (más larga y gruesa: de lejos se perdía)
    if (gr > 1) for (let q = 0; q < n; q += 1) { const d = atras + q, al = (1 - q / Math.max(1, n)) * 0.5; L.r(x - ca * d - 1, y - sa * d + 1, q < n * 0.5 ? 5 : 3, q < n * 0.35 ? 3 : 2, tipo === 'rastro' ? '#3a0a06' : '#2a1a08', al); } // (el canto oscuro de la estela: sobre la arena de lejos se perdía)
    for (let q = 0; q < n; q += 1) { const d = atras + q, al = (1 - q / Math.max(1, n)) * (tipo === 'certera' ? 0.85 : 0.6); L.r(x - ca * d, y - sa * d, q < n * 0.5 ? gr : gr > 1 ? 2 : 1, q < n * 0.35 && gr > 1 ? 2 : 1, c0, al); if (q % 2 === 0) { L.r(x - ca * d - sa * 3, y - sa * d + ca * 3, 1, 1, c0, al * 0.5); L.r(x - ca * d + sa * 3, y - sa * d - ca * 3, 1, 1, c0, al * 0.35); } }
    if (tipo === 'certera') for (let r = 0; r < 3; r++) { const d = atras + 8 + r * 9 + (p.t * 60) % 9, ox = x - ca * d, oy = y - sa * d, w = 3 + r; for (let q = -w; q <= w; q++) L.r(ox - sa * q, oy + ca * q * 0.6, 1, 1, '#fff6dc', 0.4 * (1 - r / 3) * cola); }
  } else if (tipo === 'helada') { const n = Math.round(42 * cola); for (let q = 0; q < n; q++) { const d = atras + q, al = 1 - q / n; L.r(x - ca * d + Math.sin(q * 0.7 + p.t * 30) * 2, y - sa * d + Math.cos(q * 0.7 + p.t * 30), q < n * 0.4 ? 3 : 2, q < n * 0.4 ? 2 : 1, q % 4 === 0 ? PAL.escarcha.l : PAL.hielo.c, al * 0.8); } }
  else if (tipo === 'jabalina') { // los rayos que corren por el asta y la estela eléctrica
    const tic = Math.floor(p.t * 30); for (let q = 0; q < Math.round(26 * cola); q++) { const d = atras + q; L.r(x - ca * d + (hsh(q, tic) - 0.5) * 3, y - sa * d + (hsh(tic, q) - 0.5) * 3, 1, 1, q < 8 ? PAL.rayo.l : PAL.rayo.c, (1 - q / 26) * 0.85); }
    LB.r(x - 9, y - 6, 18, 12, PAL.rayo.c, 0.14); LB.pinta(ctx, true); }
  L.pinta(ctx);
  // el aire que se enciende alrededor de la de poder (tres escalones de pixel sumados, chicos: no lava a nadie)
  const glo = tipo === 'certera' ? '#e8b040' : tipo === 'rastro' ? '#d89040' : tipo === 'helada' ? '#5aa8f0' : tipo === 'racimo' ? '#d07030' : tipo === 'abanico' ? '#a08060' : null;
  if (glo && !(sobreCasa && tipo === 'helada')) { const gr2 = tipo === 'certera' || tipo === 'rastro' || tipo === 'helada', hel = tipo === 'helada'; aura(LB, x + ca * 6, y + sa * 6, hel ? 30 : gr2 ? 24 : 16, hel ? 16 : gr2 ? 14 : 10, glo, tipo === 'abanico' ? 0.35 : gr2 ? 0.8 : 0.6); if (hel) aura(LB, x - ca * 14, y - sa * 14, 22, 11, '#3a78d0', 0.5); LB.pinta(ctx, true); }
}
const fuegoVisto = new WeakMap<object, [number, number, number]>();
const fuegoTipo = (t: string) => t === 'ignea' || t === 'cometa' || t === 'racimo'; // (la de metralla revienta en el fuego naranja de la casa: su estela sumada también queda)
const CASA_F = new Set(['ignea', 'cometa', 'certera', 'rastro', 'helada', 'racimo']);
/** La flecha que dibuja la casa (con su estela y su brillo de siempre) y la de pixel encima. */
export function flechaCasaCazadora(p: any): boolean { const t = cazadoraViva() ? tipoProy(p) : null; return !!t && CASA_F.has(t); }
/** Todo lo de la cazadora en el orden del mundo. */
export function itemsCazadora(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!cazadoraViva()) return [];
  const out: Item[] = [], hp = j.heroe.x + j.heroe.y;
  // la flecha de pixel de las de fuego, encima de su fuego de Doom (que pinta la casa justo antes)
  for (const p of j.proyectiles as any[]) { const tp = tipoProy(p); if (!tp || !CASA_F.has(tp)) continue; const pp = p, tq = tp; out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.075, draw: () => { const v = fuegoVisto.get(pp); if (!v) return; ctx.save(); ctx.imageSmoothingEnabled = false; if (!fuegoTipo(tq) && !W_().__estelaFina) estelaFlecha(ctx, pp, tq, v[0], v[1], v[2], true); pega(ctx, flechaImg(tq, v[2], ESC_F[tq] ?? 1.25), v[0], v[1], 1); ctx.restore(); } }); }
  for (const f of fxs) { if (f.t < 0 && f.k !== 'mira' && f.k !== 'garras' && f.k !== 'onda') continue; if (f.t < 0) continue; const pr = f.x + f.y;
    const plano = f.k === 'quema' || f.k === 'quemaRayo' || f.k === 'onda' || f.k === 'grietas' || f.k === 'escarcha' || f.k === 'metralla' || f.k === 'sigilo' || f.k === 'cuerno' || f.k === 'raices' || f.k === 'polvo' || (f.k === 'cae' && f.hecho) || (f.k === 'tiesto' && f.hecho) || (f.k === 'clavada' && !f.m);
    const prof = plano ? -1e6 + pr + 0.6 : f.k === 'clavada' && f.m ? f.m.x + f.m.y + 0.05 : f.k === 'cepoMuerde' ? (f.m ? f.m.x + f.m.y + 0.04 : pr) : f.k === 'mira' && f.m ? f.m.x + f.m.y + 0.1 : f.k === 'estocada' ? Math.max(hp, (f.x2 ?? f.x) + (f.y2 ?? f.y)) + 0.5 : f.k === 'cornamenta' ? hp + (hayBestias() ? -0.12 : 0.3) : f.k === 'jauria' ? pr + ((f.x2! + f.y2!) - pr) * Math.min(1, f.t / f.d) + 0.15 : f.k === 'picada' || f.k === 'cae' ? pr + 0.5 : pr + 0.3;
    out.push({ que: f.k, mo: 'cazadora', caja: CJ[f.k], ax: f.x, ay: f.y, prof, draw: () => dibFx(ctx, f, aP, j) }); }
  W_().__nCurso = 0; if (j.heroe.d.clase === 'cazadora') { const n0 = out.length; itemsEnCurso(ctx, j, aP, out); W_().__nCurso = out.length - n0; for (let i = n0; i < out.length; i++) { const d = out[i].draw; out[i].draw = () => { try { d(); } catch (e) { console.warn('cazadora', e); } }; } }
  const w = W_(); if (w.__medirCazadora) { w.__cazadoraMs ??= { ms: 0, cuadros: 0 }; w.__cazadoraMs.cuadros++; const nF = out.length - (w.__nCurso ?? 0); out.forEach((it, i) => { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); const dd = performance.now() - t0; w.__cazadoraMs.ms += dd; if (i >= nF) { const pk = (w.__cazadoraKind ??= {}); pk.enCurso = (pk.enCurso ?? 0) + dd; } }; }); }
  return out;
}

/** Las luces de la cazadora: las flechas de fuego, la jabalina, los tótems, las vasijas, lo que arde. */
export function lucesCazadora(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!cazadoraViva()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'quema' && f.t < 1.5) out.push({ x: px, y: py, h: 8, r: 40 + f.r * 30, c: PAL.fuego.rgb, k: 0.35 * (1 - f.t / 1.5) });
    else if (f.k === 'estrella' && f.p !== PAL.acero) out.push({ x: px, y: py, h: f.z, r: 40, c: f.p.rgb, k: 0.25 * (1 - u) });
    else if (f.k === 'cuerno' && u < 0.5) out.push({ x: px, y: py, h: 20, r: 120, c: PAL.oro.rgb, k: 0.07 * (1 - u * 2) });
    else if (f.k === 'cornamenta') out.push({ x: px, y: py, h: 130, r: 50, c: PAL.oro.rgb, k: 0.06 * (1 - u) });
    else if (f.k === 'chispaArco') out.push({ x: px, y: py, h: f.z, r: 50, c: PAL.rayo.rgb, k: 0.15 * (1 - u) }); }
  for (const [, q] of trampas) { const [x, y] = aP(q.x, q.y); if (q.hab === 'cepo_dientes') continue; const rayo = q.hab === 'trampa_chispas' || q.elem === 'rayo';
    out.push({ x, y, h: rayo ? 36 : 10, r: rayo ? 50 : 40, c: rayo ? PAL.rayo.rgb : PAL.fuego.rgb, k: 0.3 + 0.1 * Math.sin(j.t * 3 + q.ang * 7) }); }
  for (const p of j.proyectiles as any[]) if (rayoTrampaCazadora(p)) { const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: p.z ?? 34, r: 34, c: PAL.rayo.rgb, k: 0.16 }); }
  for (const p of j.proyectiles as any[]) { const tipo = tipoProy(p); if (!tipo || (tipo !== 'jabalina' && tipo !== 'helada')) continue; const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: 40, r: tipo === 'jabalina' ? 60 : 40, c: tipo === 'jabalina' ? PAL.rayo.rgb : PAL.hielo.rgb, k: 0.3 }); }
  return out.slice(0, 16);
}
// (peso_poder.ts: la carga y el fogonazo de la mano de sus poderes en el color hondo de cada uno, y tapan en vez de sumarse; con los
// colores del poder, casi blancos, el pecho le quedaba blanco al soltar la Cacería o la Ira del cielo)
W_().__tinteCazadora = (j: Juego, hab: string | undefined, col: number[] | null): boolean => {
  if (!cazadoraViva() || j.heroe.d.clase !== 'cazadora' || fuegoC(hab) || hab === 'furia_lanza') return false; // (el fuego no se toca: sigue sumado y con su color; la Furia de lanza tampoco: su fogonazo de oro es su peso, y no pasa de 1 % de blanco)
  if (col) { const hb = HAB.get(hab ?? ''), el = hb?.elem, p = el === 'fuego' ? PAL.fuego : el === 'frio' ? PAL.hielo : el === 'rayo' ? PAL.rayo : el === 'veneno' ? PAL.bosque : el === 'luz' ? PAL.espiritu : hab === 'marca_presa' ? PAL.presa : PAL.oro;
    col[0] = p.rgb[0] * 0.85; col[1] = p.rgb[1] * 0.85; col[2] = p.rgb[2] * 0.85; }
  return true;
};
// (energia.ts: las motas que acuden, el anillo del pie y el fogonazo del pecho de sus conjuros; con el color del poder (la Ira del cielo
// es '#ffffff', la Cacería '#ffd080') sumados sobre la arena le dejaban el pecho y las piernas blancos)
W_().__colorConjuroCazadora = (j: Juego, hab: string | undefined): RGB | null => {
  if (!cazadoraViva() || j.heroe.d.clase !== 'cazadora' || !esCazadora(hab) || fuegoC(hab) || hab === 'furia_lanza') return null;
  const hb = HAB.get(hab ?? ''), el = hb?.elem, p = el === 'fuego' ? PAL.fuego : el === 'frio' ? PAL.hielo : el === 'rayo' ? PAL.rayo : el === 'veneno' ? PAL.bosque : el === 'luz' ? PAL.espiritu : hab === 'marca_presa' ? PAL.presa : PAL.oro;
  return [Math.round(p.rgb[0] * 0.7), Math.round(p.rgb[1] * 0.7), Math.round(p.rgb[2] * 0.7)];
};
// (para las pruebas)
W_().__cazadoraPrueba = { fx, flechaImg, halconImg, PAL, metralla, revientaCometa };
void mezcla; void aura;
