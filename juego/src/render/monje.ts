// Los poderes del monje rehechos (5 dic 2026, en el modo B). Como los del templario, la arcanista y el nigromante: cada poder con su
// forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo claro), lo que queda en el piso un rato y
// su luz en luces.ts. Cuatro materias:
// - Puño: el impacto de choque (anillos de canto de cara al golpe y rayas), el rayo que atraviesa al blanco y se clava detrás con su
//   quemadura azul, los puños fantasma de la Ráfaga, la losa que se raja bajo el Codo, los ecos del Puño del eco, el cráter de la
//   Patada y el puño gigante del dios dormido sobre el mandala del monasterio; el sello octogonal del remate del combo.
// - Fuego (la Palma del dragón y la Rodilla de volcán): la cabeza de dragón que sale de la palma y la huella que humea, la columna de
//   magma con su basalto y las grietas de lava. El fuego de siempre se queda entero con su brillo sumado (Rick lo quiere como está):
//   lo nuevo va encima.
// - Viento y escarcha: el puño de viento helado que viaja, las medias lunas de escarcha, la navaja que raya el piso, el remolino del
//   Ciclón, la cortina que gira y el tifón con sus paredes de nieve.
// - Espíritu (oro y jade): las palmas de oro de las Mil palmas, la lanza del espíritu, la campana del templo que tañe, el loto que se
//   abre, las tablillas del mantra de piedra, las alas de la grulla, el jade de la Palma serena y el espíritu que se eleva del Ascenso.
// `__monjeVieja` vuelve a todo lo de antes. Solo es dibujo, luz y sonido: daño, alcance, tiempos y la partida no cambian.
import { colorDePaletas, fluidoDe, bolaEn, bolaDeFuego, polvoEn, llamasListas, columnaEn, pintaFx, cuadroLazo, ponerFx, hogueraDe, sitioFx } from './llamas';
import { nochePfx } from './pfx';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { cajasDe, type Caja, poderesEncima } from './bajo_lo_alto';
import { conFormaLuz, pintaLuz, pilarDeLuz, dobleDeLuz } from './forma_luz';
import { hayHielo, escarchaPiso, puaHielo } from './hielo';
import { rayoVivo } from './rayos';
import { hayAire, ondaAire } from './aire';
import { coronaEn, hayCorona } from './corona';
import { hayPilaresDeSello, selloVivo } from './sello_vivo';
import { cortinaEn } from './reventones';
import { Lote, aro, grietasDe, pintaGrietas, pega, mezcla, pintaMat, type Pal, type Grieta } from './templario';
import { HABILIDADES } from '../datos/clases';
import { vivo3b } from './poderes3b';
import { hayLoto, lotoDeLuz } from './loto';
import { hayChoque, choqueAire, rayasVel } from './marcial';
import { broteEn } from './escalones';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('monje'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const monjeVivo = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__monjeVieja; };
const HABS_M = new Set(['puno_rayo', 'rafaga_golpes', 'codo_piedra', 'palma_dragon', 'puno_eco', 'rodilla_volcan', 'patada_voladora', 'puno_dios',
  'puno_vendaval', 'paso_viento', 'ola_escarcha', 'cortina_viento', 'ciclon', 'navaja_viento', 'mil_palmas', 'ojo_tifon',
  'palma_serena', 'mantra_piedra', 'grulla', 'lanza_espiritu', 'campana_interior', 'loto_dorado', 'ascenso_espiritu']);
export const esMonje = (hab: string | undefined) => !!hab && HABS_M.has(hab);
// (los de fuego: su materia de siempre se queda entera, con su brillo sumado; lo de este módulo va encima)
const FUEGO_M = new Set(['palma_dragon', 'rodilla_volcan']);
const PROY_M = new Set(['puno_vendaval', 'ola_escarcha', 'navaja_viento', 'mil_palmas', 'lanza_espiritu']);
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
const mio = () => jRef?.heroe?.d?.clase === 'monje';
export const heroeMonje = () => monjeVivo() && mio();
(globalThis as any).__heroeMonje = heroeMonje;
// (la carga en la mano, render/peso_poder.ts: el color hondo de cada poder y el núcleo que tapa; los de fuego, como siempre)
const TINTE: Record<string, RGB> = { rayo: [70, 110, 240], frio: [90, 160, 220], luz: [220, 160, 50], fisico: [200, 150, 90] };
(globalThis as any).__tinteMonje = (j: any, hab: string | undefined, col: RGB | null) => { if (!monjeVivo() || j?.heroe?.d?.clase !== 'monje' || !hab || FUEGO_M.has(hab) || !esMonje(hab)) return false;
  if (col) { const el = hab === 'puno_eco' ? 'eco' : hab === 'palma_serena' ? 'jade' : HAB.get(hab)?.elem ?? 'fisico', c = el === 'eco' ? PAL.eco.rgb : el === 'jade' ? PAL.jade.rgb : TINTE[el] ?? TINTE.fisico; col[0] = c[0]; col[1] = c[1]; col[2] = c[2]; } return true; };

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
// (ningún filo pasa de 222 en su canal más bajo, salvo lo del fuego: se lee claro sin contar como blanco)
const PAL: Record<string, Pal> = {
  rayo: { o: '#0a1236', c: '#3a5ad8', l: '#9ab4ff', e: '#1a2a86', rgb: [90, 130, 255] },
  eco: { o: '#14102a', c: '#8480d0', l: '#cdc6f2', e: '#3e3a7a', rgb: [170, 160, 240] },
  puno: { o: '#2a1a10', c: '#c49a68', l: '#e8cc9c', e: '#7a5a3a', rgb: [230, 190, 140] },
  piedra: { o: '#1c160e', c: '#8a7a62', l: '#cbb692', e: '#4a3e30', rgb: [190, 160, 120] },
  fuego: { o: '#3a0a04', c: '#e0500e', l: '#ffcc66', e: '#ff8a1c', rgb: [255, 120, 30] },
  lava: { o: '#1a0804', c: '#a8200a', l: '#ff9a30', e: '#5a1006', rgb: [255, 90, 20] },
  frio: { o: '#0c1a2c', c: '#5a9ccc', l: '#c2e2f4', e: '#2a5682', rgb: [140, 200, 255] },
  viento: { o: '#1a2630', c: '#98b6c6', l: '#d8e6ec', e: '#5a7484', rgb: [200, 225, 240] },
  oro: { o: '#2e1c04', c: '#d29a30', l: '#f0d488', e: '#7a5410', rgb: [255, 200, 100] },
  jade: { o: '#06180e', c: '#3a9c62', l: '#a2e0b2', e: '#1a5634', rgb: [110, 220, 150] },
  espectro: { o: '#101c50', c: '#6a8ae8', l: '#c4d2ff', e: '#3a52b0', rgb: [130, 160, 255] },
  grulla: { o: '#1a1a1e', c: '#c4c8c4', l: '#dcdcd4', e: '#7a7c7a', rgb: [220, 225, 220] },
  hondo: { o: '#040a2a', c: '#2442b4', l: '#7c98ee', e: '#122478', rgb: [60, 100, 240] },
  acero: { o: '#1c1e26', c: '#a8aebc', l: '#dadee6', e: '#5a5e6a', rgb: [210, 215, 230] },
};
const C_PIEDRA = ['#8a7a62', '#a09078', '#5a4e40', '#c0ac8a'], C_FRIO = ['#c2e2f4', '#8ac0e4', '#5a9ccc', '#c4dcee'], C_ORO = ['#f0d488', '#d29a30', '#a87420'], C_JADE = ['#a2e0b2', '#3a9c62', '#6ac08a'];
const C_BASALTO = ['#2a2420', '#3e3630', '#1a1612', '#5a4e44'], C_BRASA = ['#ffcc66', '#ff8a1c', '#e0500e', '#a8200a'], C_PLUMA = ['#d8dcd8', '#b8bcb8', '#1e1e22'];
const LA = new Lote();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const rx = (r: number) => r * 22.6, ry = (r: number) => r * 11.3;
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));
const enPant = (ux: number, uy: number): [number, number] => { const x = ux - uy, y = (ux + uy) / 2, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

// ---------------------------------------------------------------- formas de pixel que giran (armadas una vez por rumbo y tamaño)
// 0 nada, 1 cuerpo oscuro, 2 color, 3 filo claro, 4 el emblema, 5 el color en sombra
type FnForma = (u: number, v: number) => number;
const linea = (u: number, v: number, u0: number, v0: number, u1: number, v1: number) => { const du = u1 - u0, dv = v1 - v0, l2 = du * du + dv * dv, k = Math.max(0, Math.min(1, ((u - u0) * du + (v - v0) * dv) / l2)); return Math.hypot(u - u0 - du * k, v - v0 - dv * k); };
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // el puño cerrado: la muñeca vendada atrás, los cuatro dedos doblados con sus surcos, los nudillos claros adelante y el pulgar
  puno: { R: 12, f: (u, v) => { const a = Math.abs(v);
    // el puño cerrado de perfil (rehecho: el de antes era una caja con fajas): los cuatro nudillos redondos adelante, la masa del
    // puño redondeada con dos surcos de los dedos, el pulgar que cruza por arriba y la muñeca corta con una sola venda
    for (const vc of [-3.5, -1.15, 1.15, 3.5]) { const d = Math.hypot((u - 4.4) / 1.2, (v - vc) / 1.15); if (d < 1.3) return u > 4.9 ? 3 : 2; }
    if (linea(u, v, -0.6, -4.9, 2.9, -2.1) < 1.15) return u > 1.6 ? 3 : 2;
    const e = ((u - 0.6) / 4.4) ** 4 + (v / 4.9) ** 4; if (e <= 1) { if (u > 1.6 && (Math.abs(v + 1.2) < 0.35 || Math.abs(v - 1.2) < 0.35)) return 5; return v > 3 ? 5 : 2; }
    if (u >= -7.5 && u < -2.8 && a <= 2.5 - (u < -6 ? (-6 - u) * 0.3 : 0)) return Math.abs(u + 5) < 0.6 ? 4 : a > 1.8 ? 5 : 2; return 0; } },
  // la palma abierta: la palma, cuatro dedos de largo distinto, el pulgar abierto y el ojo en el medio
  palma: { R: 14, f: (u, v) => { const d = Math.hypot(u / 5, v / 4.6);
    if (d <= 1) { const e = Math.hypot(u - 0.5, v); if (e < 1.7 && e > 0.8) return 4; return d > 0.82 ? (u > 0 ? 3 : 5) : 2; }
    const vs = [-3.3, -1.1, 1.1, 3.3], ls = [6.6, 8.2, 7.7, 6]; for (let k = 0; k < 4; k++) if (u >= 3 && u <= 3 + ls[k] && Math.abs(v - vs[k]) <= 0.95) return u > 1.8 + ls[k] ? 3 : 2;
    if (linea(u, v, 0, -4, 4.2, -7.6) < 1.15) return 2; return 0; } },
  // la media luna de escarcha: el filo de adelante claro, el de adentro en sombra
  media: { R: 12, f: (u, v) => { const d1 = Math.hypot(u + 2, v), d2 = Math.hypot(u + 5.8, v); if (d1 > 9 || d2 <= 8.4) return 0; if (d1 > 7.9) return 3; if (d2 < 9.5) return 5; return 2; } },
  // la navaja de viento: una media luna larga y finísima
  navaja: { R: 18, f: (u, v) => { const a = ((u + 0.5) / 3) ** 2 + (v / 15.5) ** 2, b = ((u + 2.6) / 3) ** 2 + (v / 15) ** 2; if (a > 1 || b <= 1) return 0; return a > 0.55 ? 3 : 2; } },
  // la lanza del espíritu: el asta con su hilo de jade, dos cuentas, la hoja en hoja de sauce
  lanza: { R: 26, f: (u, v) => { const a = Math.abs(v);
    if (u >= 8 && u <= 23) { const hw = u < 12 ? 1 + (u - 8) * 0.6 : (23 - u) * 0.31; if (a <= hw) return a < 0.5 ? 3 : v < 0 ? 3 : 2; }
    if (Math.hypot(u + 17, v) < 1.9 || Math.hypot(u + 10, v) < 1.6) return 4;
    if (u >= -24 && u < 8 && a <= 0.9) return a < 0.4 && u > -21 ? 4 : 2; return 0; } },
  // la cabeza del dragón de fuego (rehecha el 23 dic: la de antes era un cocodrilo chato): el hocico con su nariz, las fauces abiertas con los colmillos, la
  // garganta al blanco, el ojo hundido bajo la ceja, los cuernos que se echan atrás y se parten, y la melena que ondea
  dragon: { R: 30, f: (u, v) => {
    if (Math.hypot(u - 6.6, v + 4) < 0.9) return 4; if (Math.hypot((u - 6.4) / 1.35, v + 3.9) < 1.75) return 1;
    // los colmillos
    const dn = (u0: number, l: number, v0: number) => v >= v0 && v <= v0 + l && Math.abs(u - u0 + (v - v0) * 0.12) < 1.25 * (1 - (v - v0) / l) + 0.2, up = (u0: number, l: number, v0: number) => v <= v0 && v >= v0 - l && Math.abs(u - u0 - (v0 - v) * 0.1) < 1.15 * (1 - (v0 - v) / l) + 0.2;
    if (dn(17.6, 5, -1) || dn(13.6, 3, -0.8) || dn(10.4, 2.6, -0.4) || up(16, 4.4, 7.4) || up(12.4, 2.8, 6.4)) return 3;
    // la mandíbula de arriba: la ceja, el lomo del hocico que baja y vuelve a subir en la nariz
    const lomo = u < 9 ? -7.4 + (u - 1) * 0.16 : u < 15 ? -6.1 + (u - 9) * 0.42 : -3.6 - Math.sqrt(Math.max(0, 9 - (u - 18.2) ** 2)) * 0.95; if (u > 1 && u < 21.2 && v > lomo && v < 0.9 - (u - 4) * 0.12 + (u > 18 ? (u - 18) * -0.35 : 0)) { if (Math.hypot(u - 18.6, v + 4) < 1) return 1; if (v < lomo + 1.1) return 3; if (u < 9.5 && u > 3 && v < -5.6 + (u - 3) * 0.1) return 3; return v > -1 ? 5 : 2; }
    // la de abajo, con su barbilla
    const s0 = 2.6 + (u - 3) * 0.32, s1 = 6 + (u - 3) * 0.26 - Math.max(0, u - 15) * 0.7; if (u > 2 && u < 18.4 && v > s0 && v < s1 + 1) return v > s1 ? 5 : v < s0 + 0.9 ? 3 : 2; if (linea(u, v, 14, 9, 10.5, 13.5) < 1 - (v - 9) * 0.12) return 2;
    // la garganta: lo más caliente, hasta media boca
    if (u > 1.5 && u < 11 && v >= 0.2 && v <= 5 && Math.abs(v - 2 - (u - 3) * 0.1) < 2.6 - (u - 1.5) * 0.2) return 4;
    // los cuernos, con su punta partida
    const c1 = Math.min(linea(u, v, 1, -6.5, -7, -12), linea(u, v, -7, -12, -17, -13.2) + Math.max(0, -7 - u) * 0.07); if (c1 < 1.6 || linea(u, v, -7.5, -12, -11.5, -17) < 0.9) return v < -11.5 - (u + 7) * -0.05 && c1 < 0.9 ? 3 : 2; const c2 = Math.min(linea(u, v, -1, -5, -8, -8.2), linea(u, v, -8, -8.2, -17.5, -8.4) + Math.max(0, -8 - u) * 0.08); if (c2 < 1.3) return 5;
    // el cráneo y el cachete
    const d = Math.hypot((u + 0.5) / 7.6, (v + 0.8) / 6.4); if (d <= 1) return linea(u, v, 1.5, 4.5, -2, -1) < 0.6 ? 5 : 2; if (Math.hypot(u - 0.5, v - 4) < 3) return 2;
    // la melena: mechones largos que se abren hacia atrás
    if (u < -2 && u > -28) { const k = -2 - u; for (let i = 0; i < 6; i++) { const a = -0.42 + i * 0.2, vc = -5 + i * 2.6 + k * a * 0.62 + Math.sin(k * 0.33 + i * 1.7) * 1.7, w = (2.3 - k * 0.075 - (i % 2) * k * 0.02) * (k < 4 ? 1.2 : 1); if (w > 0.25 && Math.abs(v - vc) < w) return Math.abs(v - vc) < w * 0.35 ? 3 : (i + Math.floor(k / 5)) % 2 ? 5 : 2; } } return 0; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
/** (23 dic 2026) Las figuras hechas de luz, viento o fuego se pintan por calor (render/forma_luz.ts); las de piedra, como recorte. `fase`: la llama que se deshilacha. */
const RAMPA_PAL = new Map<Pal, string>();
function RAMPA_M(nom: string, p: Pal): string | null { if (!conFormaLuz() || nom === 'tablilla' || p === PAL.piedra || p === PAL.acero) return null; if (!RAMPA_PAL.size) for (const [q, r] of Object.entries({ rayo: 'azul', eco: 'violeta', puno: 'chi', fuego: 'fuego', lava: 'fuego', frio: 'hielo', viento: 'viento', oro: 'oro', jade: 'jade', espectro: 'espectro', hondo: 'azul', grulla: 'viento' })) if (PAL[q]) RAMPA_PAL.set(PAL[q], r); return RAMPA_PAL.get(p) ?? null; }
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = PAL.oro.l, fase = -1) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}|${fase}|${conFormaLuz()}`;
  let s = sprites.get(k); if (s) return s; if (sprites.size > 700) sprites.clear();
  const lz = RAMPA_M(nom, p), F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + (lz ? 9 : 3), W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, (-dx * sa + dy * ca) * (nom === 'dragon' && ca < -0.01 ? -1 : 1)); }
  if (lz) pintaLuz(x, mat, W, W, lz, { aire: 6, calor: nom === 'puno' || nom === 'palma' ? 0.4 : nom === 'dragon' ? 0.5 : 0.6, llama: nom === 'dragon' || nom === 'media' || nom === 'navaja' || fase >= 0 ? [-ca, -sa] : undefined, fase: Math.max(0, fase) }); else pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
// las de frente (no giran): la campana del templo, la tablilla del mantra, el ala de la grulla, el espíritu sentado
let giroAla = 0; // (cuánto está alzada el ala: se arma una por cada pose del aleteo)
const FRENTE: Record<string, { w: number; h: number; f: (x: number, y: number) => number }> = {
  // el puño que cae (visto de frente, con los nudillos abajo): el antebrazo con sus vendas, el dorso, los dedos doblados y el pulgar
  punoCae: { w: 34, h: 50, f: (x, y) => { const a = Math.abs(x);
    if (y < 22) { const w = 6.5 + y * 0.08; if (a > w) return 0; if (Math.abs(y - 8) < 0.9 || Math.abs(y - 15) < 0.9) return 4; return x < -w + 1.5 ? 3 : x > w - 1.8 ? 5 : 2; }
    if (y < 46) { const w = 13 - Math.max(0, y - 40) * 0.6; if (x < -w - 3.5 && x > -w - 6 && y > 24 && y < 38) return x < -w - 5 ? 3 : 2; if (a > w) return 0;
      if (y > 36) { const k = ((x + 13) % 6.5 + 6.5) % 6.5; if (k < 0.9) return 1; return y > 43 ? 3 : 2; } if (y > 33 && y < 36) return 5; return x < -w + 2 ? 3 : x > w - 2.5 ? 5 : 2; }
    return 0; } },
  // la campana del templo: el asa del dragón, el cuerpo alto y recto con sus fajas, las tetillas, el loto donde se golpea y la boca
  campana: { w: 40, h: 52, f: (x, y) => { const a = Math.abs(x);
    if (y < 7) { const d = Math.hypot(x, (y - 5) * 1.2); return d < 4.4 && d > 2.2 ? 3 : 0; }
    let w = 13.5 + (y > 40 ? (y - 40) * 0.5 : 0); if (y < 11) w = 6 + Math.sqrt(Math.max(0, 1 - ((11 - y) / 4) ** 2)) * 7.5; if (y > 48) return 0;
    if (a > w) return 0; if (y >= 46) return a > w - 2 ? 3 : 1;
    if (Math.abs(y - 14) < 0.7 || Math.abs(y - 29) < 0.7 || Math.abs(y - 43) < 0.6 || (a < 0.7 && y > 29 && y < 43)) return 4;
    if (y > 16 && y < 27 && a > 3 && (Math.round(x) % 3 === 0) && (Math.round(y) % 3 === 0)) return 3;
    if (Math.hypot(x - 6.5, y - 36) < 2.4) return Math.hypot(x - 6.5, y - 36) < 1.2 ? 4 : 3;
    return conFormaLuz() ? 2 : x < -w * 0.55 ? 3 : x > w * 0.45 ? 5 : 2; } },
  // la tablilla de piedra del mantra: la cabeza redonda y los trazos cavados que se encienden
  tablilla: { w: 18, h: 40, f: (x, y) => { const a = Math.abs(x); if (y > 39 || y < 0) return 0;
    if (y < 4) return a <= 8 ? (y < 1.3 ? 3 : 5) : 0; if (a > 6.5) return 0;
    if ((a < 0.7 && y > 8 && y < 33) || (a < 3.4 && (Math.abs(y - 11) < 0.7 || Math.abs(y - 18) < 0.7 || Math.abs(y - 25) < 0.7)) || (Math.abs(x - 2.2) < 0.6 && y > 27 && y < 32)) return 4;
    return a > 5.3 ? (x < 0 ? 3 : 5) : 2; } },
  // el ala de la grulla (la derecha; la izquierda se espeja): el brazo del hombro a la muñeca, nueve primarias en abanico, siete secundarias que cuelgan y las cubiertas encima
  ala: { w: 72, h: 100, f: (x0, y0) => { if (x0 < 0) return 0; const cg = Math.cos(giroAla), sg = Math.sin(giroAla), x = x0 * cg - (y0 - 62) * sg, y = x0 * sg + (y0 - 62) * cg + 32; if (x < 0) return 0; const MX = 25, MY = 17, HX = 0, HY = 32, b = linea(x, y, HX, HY, MX, MY), up = (y - HY) - (x - HX) * (MY - HY) / (MX - HX); if (b < 3.2) return up < -1.2 ? 3 : 2;
    const pluma = (bx: number, by: number, a: number, l: number, w: number): number => { const ca = Math.cos(a), sa = Math.sin(a), u = (x - bx) * ca + (y - by) * sa, v = Math.abs(-(x - bx) * sa + (y - by) * ca); if (u < 0 || u > l) return 0; const hw = w * Math.min(1, 0.45 + u / 7) * Math.sqrt(Math.max(0, 1 - (u / l) ** 5)); if (v > hw) return 0; return v > hw - 0.7 ? 5 : v < 0.45 && u < l * 0.86 ? 3 : 2; };
    for (let i = 0; i < 12; i++) { const k = i / 11, r = pluma(MX - 24 * Math.max(0, k - 0.35) * 1.5, MY + 14 * Math.max(0, k - 0.35) * 1.5, -0.95 + k * 2.4, 13 - 3 * k, 2.6); if (r) return r; }
    for (let i = 0; i < 9; i++) { const r = pluma(MX, MY, -1.12 + i * 0.235, 38 - 1.9 * Math.abs(i - 2.5) ** 1.15, 2.9); if (r) return r; }
    for (let i = 0; i < 7; i++) { const k = i / 6, r = pluma(MX - 23 * k, MY + 14 * k, 1.05 + k * 0.42, 25 - 7 * k, 2.9); if (r) return r; } return 0; } },
  // el espíritu sentado en el loto: la cabeza, los hombros, las manos juntas y las piernas cruzadas
  espiritu: { w: 44, h: 44, f: (x, y) => { const a = Math.abs(x);
    // la cabeza con su cuello, el torso angosto, los brazos que bajan en rombo hasta las manos juntas (con el hueco entre brazo y torso) y las piernas cruzadas con sus rodillas
    const dc = Math.hypot(x, (y - 5.5) * 1.05); if (dc < 4.4) return dc > 3.5 ? 3 : 2; if (y >= 9.5 && y < 12 && a < 1.8) return 5;
    const brazo = Math.min(linea(a, y, 6.5, 13.5, 13.5, 22), linea(a, y, 13.5, 22, 1.5, 27)); if (brazo < 1.6) return brazo < 0.7 && x < 0 ? 3 : 2;
    if (y >= 12 && y < 28) { const w = y < 15 ? 3.5 + (y - 12) * 1.2 : 6.5 - (y - 15) * 0.15; if (a <= w) return a > w - 1 ? (x < 0 ? 3 : 5) : (Math.hypot(x, y - 26.5) < 2 ? 4 : 2); }
    if (Math.hypot((a - 12) / 5, (y - 30) / 3.5) <= 1) return y < 28.5 ? 3 : 2;
    const dl = Math.hypot(x / 18, (y - 32.5) / 5); if (dl <= 1) return dl > 0.84 ? 3 : (a < 1 ? 5 : 2); return 0; } },
};
function spriteFrente(nom: string, esc: number, p: Pal, emb = PAL.oro.l, espejo = false, giro = 0) { giroAla = giro;
  const ek = Math.round(esc * 4) / 4, lz = RAMPA_M(nom, p), M = lz ? 8 : 2, k = `F|${nom}|${ek}|${p.c}|${emb}|${espejo}|${!!lz}|${giro}`;
  let s = sprites.get(k); if (s) return s;
  const F = FRENTE[nom], W = Math.ceil(F.w * ek) + M * 2, H = Math.ceil(F.h * ek) + M * 2, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!, mat = new Uint8Array(W * H), ala = nom === 'ala';
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { let fx = (px - (ala ? M : W / 2) + 0.5) / ek; if (espejo) fx = ala ? ((W - 1 - px) - M + 0.5) / ek : -fx; mat[py * W + px] = F.f(fx, (py - M + 0.5) / ek); }
  if (lz) pintaLuz(x, mat, W, H, lz, { aire: 6, calor: ala ? 0.32 : 0.36, cuerpo: nom === 'campana' ? 0.7 : 0.92, sombra: nom === 'campana' ? (X, Y) => { const yy = (Y - M) / ek, xx = (X - W / 2) / ek, w = yy < 11 ? 12 : 13.5 + Math.max(0, yy - 40) * 0.5, q = Math.max(-1, Math.min(1, xx / w)); return Math.sqrt(1 - q * q) * 0.7 - q * 0.75 - 0.62 + Math.exp(-((q + 0.52) ** 2) * 60) * 0.55; } : undefined }); else pintaMat(x, mat, W, H, p, emb); s = { c, ox: ala ? (espejo ? W - M : M) : W / 2, oy: H - M }; sprites.set(k, s); return s;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'impacto' | 'rayo' | 'quemado' | 'grietas' | 'onda' | 'fantasma' | 'mandala' | 'dragon' | 'huella' | 'geiser' | 'puno_dios' | 'eco'
  | 'arcos' | 'choque' | 'remolino' | 'cortina' | 'tifon' | 'campana' | 'loto' | 'tablillas' | 'alas' | 'espiritu' | 'pilar' | 'sello' | 'tajoAire' | 'raya' | 'estrella' | 'escarcha' | 'zarpa' | 'polvo' | 'cristales';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; ang?: number; x2?: number; y2?: number; z2?: number; g?: Grieta[]; m?: any; pts?: number[][]; id?: string; hecho?: boolean; sigue?: boolean }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 60 : 120);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { rayo: 'rayo', eco: 'rayo', piedra: 'piedra', puno: 'piedra', fuego: 'fuego', lava: 'fuego', frio: 'frio', viento: 'nieve', oro: 'luz', jade: 'animas', hondo: 'gas', espectro: 'gas', acero: 'piedra' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (fluidoDe(o as any, fluido((o as any).p ?? PAL.puno))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.puno, ...o } as Fx; fxs.push(f); return f; }
// las piezas sueltas (piedra, escarcha, oro, plumas, brasas): no se suman (salvo las brasas del fuego), caen y rebotan
interface Pz { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; g: number; piso?: number; quieto?: boolean; suma?: boolean; mece?: boolean; hx?: number }
const pzs: Pz[] = [];
const topePz = () => (E.tactil ? 90 : 180);
function piezas(x: number, y: number, z: number, n: number, cs: string[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120, d0 = 0.5, d1 = 1.1, s = 2, piso = 0, g = 420) {
  const base = Math.atan2(uy, ux); n = Math.round(n * KT());
  for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1);
    pzs.push({ x, y, z: z + rnd(-3, 3), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), t: 0, d: rnd(d0, d1), c: cs[Math.floor(R() * cs.length)], s: R() < 0.3 ? s + 1 : s, g, piso }); }
}
/** Motas de luz o de viento: suben despacio (g negativa), o con `vuelve` acuden al héroe. */
function motas(x: number, y: number, z: number, n: number, cs: string[], r = 0.4, sube = 30, d = 1, vuelve = false, mece = false) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, v = rnd(0.2, 0.9), rr = Math.sqrt(R()) * r;
    pzs.push({ x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr, z: z + rnd(-4, 8), vx: Math.cos(an) * v * (vuelve ? 1 : 0.4), vy: Math.sin(an) * v * (vuelve ? 1 : 0.4), vz: rnd(sube * 0.4, sube), t: -i * 0.015, d: rnd(d * 0.7, d * 1.2), c: cs[i % cs.length], s: 2, g: mece ? 30 : -6, hx: vuelve ? 1 : 0, mece }); }
}
function brasas(x: number, y: number, z: number, n: number, v = 3) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, vv = rnd(0.6, v);
    pzs.push({ x, y, z: z + rnd(-4, 4), vx: Math.cos(an) * vv, vy: Math.sin(an) * vv, vz: rnd(40, 150), t: 0, d: rnd(0.5, 1.1), c: C_BRASA[Math.floor(R() * 4)], s: 2, g: 260, suma: true }); }
}
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; pzs.length = 0; diferidos.length = 0; areasVistas = new WeakSet(); c3Ant = -1; golpeoAnt = false; saltoAnt = null; cortes.clear(); });
(window as any).__monjeFx = fxs;
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
// los sonidos que van un poco después (los ecos, el tañido, el golpe al caer el puño): con el reloj del juego
const diferidos: { t: number; id: string; x: number; y: number; vol: number; tono?: number }[] = [];
function sonLuego(dt: number, id: string, x: number, y: number, vol: number, tono?: number) { if (!jRef || diferidos.length > 30) return; diferidos.push({ t: jRef.t + dt, id, x, y, vol, tono }); }
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); if (golpeHecho.size > 300) golpeHecho.clear(); return true; }
const idDe = (ev: any) => Math.round(ev.x * 3) + ':' + Math.round(ev.y * 3);

// ---------------------------------------------------------------- recetas
/** El impacto de un puño: dos o tres anillos de choque de cara al golpe, las rayas que salen detrás del blanco y el aro en el piso. */
function impacto(x: number, y: number, z: number, ux: number, uy: number, p: Pal, s = 1, n = 2, retraso = 0) {
  const [sx, sy] = enPant(ux, uy), ang = Math.atan2(sy, sx), cx = x - ux * 0.3, cy = y - uy * 0.3;
  fx({ k: 'estrella', x: cx, y: cy, z, d: 0.12, t: -retraso, s: 1.2 * s, p, id: 'flash' });
  for (let i = 0; i < n; i++) fx({ k: 'impacto', x: cx, y: cy, z, d: 0.26 + i * 0.06, t: -retraso - i * 0.045, s: s * (1 - i * 0.14), p, ang });
  fx({ k: 'onda', x, y, d: 0.36, r: 1.3 * s, p, t: -retraso, s: 1 });
}
/** El remate del combo: el sello octogonal del monasterio en el piso, del color del golpe, que se enfría a marca. */
function remate(x: number, y: number, p: Pal, s = 1) {
  (window as any).__monjeRem = ((window as any).__monjeRem ?? 0) + 1;
  fx({ k: 'mandala', x, y, d: 2.4, r: 1.5 * s, p, id: 'remate' }); fx({ k: 'onda', x, y, d: 0.5, r: 2.6 * s, p, s: 1.4 }); fx({ k: 'onda', x, y, d: 0.45, r: 1.7 * s, p: PAL.puno, t: -0.06 });
  piezas(x, y, 4, 10, C_PIEDRA, 1, 3, 0, 0, 6.3, 80, 0.4, 0.9, 2, 0.3); sacude(0.22);
}
/** La quemadura del rayo en el piso, con sus ramas que brillan azul y se enfrían. */
function quemaduraRayo(x: number, y: number, s = 1) {
  fx({ k: 'quemado', x, y, d: 3.2, r: 0.55 * s, p: PAL.rayo }); fx({ k: 'grietas', x, y, d: 2.4, g: grietasDe(7, 1.1 * s, Math.floor(R() * 1e6)), p: PAL.rayo });
}
/** El rayo que atraviesa al blanco y se clava detrás en el piso (o que cae del cielo con `cielo`). */
function rayo(x: number, y: number, z: number, x2: number, y2: number, z2: number, d = 0.22, p = PAL.rayo, s = 1, t = 0) { fx({ k: 'rayo', x, y, z, x2, y2, z2, d: conVivo() ? Math.max(0.34, d) : d, p, s, t }); }
/** (23 dic 2026) Lo del monje con los rayos, el viento, el hielo y las figuras de luz nuevas. `__monjePlano` vuelve a lo de antes. */
const conVivo = () => !(window as any).__monjePlano && conFormaLuz() && llamasListas();
const halosM = new Map<Pal, HTMLCanvasElement>();
function haloDe(p: Pal) { let c = halosM.get(p); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32), [r, v, b] = p.rgb; g.addColorStop(0, '#ffffff'); g.addColorStop(0.22, `rgba(${r},${v},${b},0.85)`); g.addColorStop(0.6, `rgba(${r},${v},${b},0.2)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); halosM.set(p, c); return c; }

/** (23 dic 2026) La Ráfaga: una lluvia de puños de luz. Cinco por golpe, de un lado y del otro, y el último, el más grande, empuja el aire. `n` cuál de la seguidilla. (La pide render/poderes7.ts.) */
export function rafagaChi(x: number, y: number, z: number, ux: number, uy: number, n0: number) {
  const [sx, sy] = enPant(ux, uy), ang = Math.atan2(sy, sx), n = E.tactil ? 4 : 5; for (let k = 0; k < n; k++) { const lado = (k + n0) % 2 ? 1 : -1, da = lado * (0.14 + 0.13 * k), dl = k * 0.048 + n0 * 0.05, ult = k === n - 1; fx({ k: 'fantasma', x, y, z: z + lado * (4 + k * 2.4), d: 0.34, t: -dl, p: PAL.puno, ang: ang + (ult ? 0 : da), s: ult ? 1.7 : 1.1 + 0.12 * (k % 3), id: 'chi' }); impacto(x, y, z + lado * (3 + k * 2), Math.cos(ang + da), Math.sin(ang + da), PAL.puno, ult ? 1.25 : 0.75, 1, dl + 0.07); sonLuego(dl + 0.06, 'golpe_carne', x, y, 0.36, 0.95 + k * 0.09); }
  if (hayAire()) ondaAire(x, y, 1.5, { z: z * 0.8, amp: 0.9, t: -0.2 - n0 * 0.05, rgb: [240, 222, 184] }); piezas(x, y, 2, 8, C_PIEDRA, 0.8, 2.6, ux, uy, 2, 70, 0.3, 0.8, 2, 0.3);
}
/** Un golpe de un poder del monje en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó (no va la materia de siempre). */
export function golpeMonje(ev: any): boolean {
  if (!monjeVivo() || !esMonje(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, hab = ev.hab as string, ux = ev.ux ?? 1, uy = ev.uy ?? 0;
  const ultimo = ev.parte === undefined || ev.parte >= 2 || ev.mata, h = j.heroe;
  // (lo que reparten los aros del remate o la onda: chico en cada uno, el golpe grande ya se vio)
  if (ev.area && hab !== 'puno_dios') { if (FUEGO_M.has(hab)) return false; const p = hab === 'puno_eco' ? PAL.eco : HAB.get(hab)?.elem === 'rayo' ? PAL.rayo : HAB.get(hab)?.elem === 'frio' ? PAL.frio : HAB.get(hab)?.elem === 'luz' ? PAL.oro : PAL.puno;
    fx({ k: 'estrella', x, y, z, d: 0.14, s: 0.8, p, id: 'flash' }); piezas(x, y, z, 3, [p.l, p.c], 1.5, 3.5, ux, uy, 1.6, 70, 0.2, 0.4, 2, 0, 250); return true; }
  switch (hab) {
    case 'puno_rayo': {
      impacto(x, y, z, ux, uy, PAL.rayo, fuerte ? 1.15 : 0.85, 2);
      piezas(x, y, z, 5, ['#9ab4ff', '#3a5ad8', '#1a2a86'], 2, 5, ux, uy, 1.4, 90, 0.15, 0.3, 2, 0, 200);
      if (ultimo && unaVez('pr' + idDe(ev), t, 0.25)) { const bx = x + ux * 2.4, by = y + uy * 2.4;
        rayo(x - ux * 0.3, y - uy * 0.3, z + 4, bx, by, 0, 0.3, PAL.rayo, 0.9); rayo(x - ux * 0.2, y - uy * 0.2, z, bx + uy * 0.3, by - ux * 0.3, 0, 0.22, PAL.espectro, 0.6); fx({ k: 'onda', x, y, d: 0.5, r: 2.2, p: PAL.rayo, s: 1.6 }); for (let k = 0; k < 3; k++) { const an = Math.atan2(uy, ux) + (k - 1) * 1.1 + Math.PI; rayo(x, y, 4, x + Math.cos(an) * 1.4, y + Math.sin(an) * 1.4, 0, 0.18, PAL.rayo, 0.8); } rayo(x, y, z, x + ux * 1.6 + uy * 0.8, y + uy * 1.6 - ux * 0.8, 0, 0.2, PAL.rayo, 0.8); quemaduraRayo(bx, by, 1.4); fx({ k: 'arcos', x, y, d: 0.35, m: ev.m ?? null, p: PAL.rayo, s: 1, z });
        son('rayo', x, y, 0.55, 1.15); sacude(0.18); }
      return true;
    }
    case 'puno_eco': {
      impacto(x, y, z, ux, uy, PAL.eco, fuerte ? 1.2 : 0.95, 2);
      if ((ultimo || ev.parte >= 1) && unaVez('eco' + idDe(ev), t, 0.3)) { // (el eco cuenta dos pasos del combo: a veces no llega a la tercera parte)
        if (conVivo()) { // (23 dic) el puño que retumba: dos latidos, y en cada uno el aire se abre, el polvo salta y los rayos corren por el piso desde el blanco
          { const [sx, sy] = enPant(ux, uy); fx({ k: 'eco', x: x - ux * 0.35, y: y - uy * 0.35, z, d: 0.52, p: PAL.eco, ang: Math.atan2(sy, sx) }); } for (let k = 0; k < 2; k++) rayo(x, y, z, x + rnd(-0.6, 0.6), y + rnd(-0.6, 0.6), z + rnd(46, 66), 0.36, PAL.eco, 0.8);
          for (let q = 1; q <= 2; q++) { const tt = -0.16 * q, n = E.tactil ? 4 : 4 + q; ondaAire(x, y, 1.6 + q * 1.3, { z: 8, d: 0.42 + q * 0.06, t: tt, amp: 0.8 + 0.2 * q, rgb: PAL.eco.rgb }); polvoEn(x, y, 1.2 + q * 0.9, null, 0.6, tt); impacto(x, y, z, ux, uy, PAL.eco, 1.4 + q * 0.5, 1, -tt);
            for (let k = 0; k < n; k++) { const an = (k / n) * 6.2832 + rnd(-0.35, 0.35), l = rnd(1.4, 2) + q * 0.75; rayo(x, y, 5, x + Math.cos(an) * l, y + Math.sin(an) * l, 0, 0.36, PAL.eco, 0.8, tt); } sonLuego(-tt, 'golpe_carne', x, y, 0.45, 0.62 - q * 0.08); }
          fx({ k: 'grietas', x, y, d: 1.6, t: -0.16, g: grietasDe(7, 1.5, Math.floor(R() * 1e6)), p: PAL.eco }); fx({ k: 'mandala', x, y, d: 1.6, r: 1.9, p: PAL.eco, id: 'eco', t: -0.32 }); son('rayo', x, y, 0.45, 0.8); sacude(0.22); return true; }
        // el puño retumba: el puño fantasma se queda sobre el blanco y late dos veces, y cada latido abre sus anillos y su onda
        { const [sx, sy] = enPant(ux, uy); fx({ k: 'eco', x: x - ux * 0.35, y: y - uy * 0.35, z, d: 0.52, p: PAL.eco, ang: Math.atan2(sy, sx) }); }
        for (let k = 0; k < 3; k++) rayo(x, y, z, x + rnd(-0.5, 0.5), y + rnd(-0.5, 0.5), z + rnd(45, 70), 0.24, PAL.eco, 0.8);
        for (let k = 1; k <= 2; k++) { impacto(x, y, z, ux, uy, PAL.eco, 1.6 + k * 0.5, 2, k * 0.16); fx({ k: 'onda', x, y, d: 0.55, r: 2 + k * 1.3, p: PAL.eco, t: -k * 0.16, s: 1.8 }); fx({ k: 'grietas', x, y, d: 1.4, t: -k * 0.16, g: grietasDe(5, 0.9 + k * 0.5, Math.floor(R() * 1e6)), p: PAL.eco }); sonLuego(k * 0.16, 'golpe_carne', x, y, 0.45, 0.62 - k * 0.08); }
        for (let k = 0; k < 5; k++) { const an = Math.atan2(uy, ux) + (k - 2) * 0.7; rayo(x, y, 6, x + Math.cos(an) * 2.8, y + Math.sin(an) * 2.8, 0, 0.26, PAL.eco, 1); } fx({ k: 'onda', x, y, d: 0.7, r: 4.6, p: PAL.eco, s: 2.4, t: -0.32 });
        // la nova del eco: diez rayos que corren por el piso hasta 3 a 4,5 casillas en cada latido (cuerpo oscuro, color y alma: no se suman)
        for (let q = 0; q < 2; q++) for (let k = 0; k < 7 + q * 3; k++) { const an = (k / (7 + q * 3)) * 6.2832 + rnd(-0.25, 0.25), l = (q ? rnd(3.2, 4.6) : rnd(2, 3)); fx({ k: 'rayo', x, y, z: 3, x2: x + Math.cos(an) * l, y2: y + Math.sin(an) * l, z2: 0, d: 0.34, p: PAL.eco, s: q ? 1.3 : 1, t: -0.16 * (q + 1) }); } fx({ k: 'mandala', x, y, d: 2, r: 2.2, p: PAL.eco, id: 'eco', t: -0.16 }); fx({ k: 'grietas', x, y, d: 1.8, g: grietasDe(6, 1, Math.floor(R() * 1e6)), p: PAL.eco });
        son('rayo', x, y, 0.45, 0.8); sacude(0.22); }
      return true;
    }
    case 'rafaga_golpes': {
      if (vivo3b('rafaga_golpes')) return true; // (13 dic, tercera vuelta: los puños rápidos van en render/poderes3b.ts)
      if (unaVez('raf' + idDe(ev), t, 0.25)) {
        // tres puños fantasma que llegan de a uno desde ángulos distintos, cada vez más rápido, con sus rayas de velocidad
        const [sx, sy] = enPant(ux, uy), ang = Math.atan2(sy, sx);
        if (hayChoque()) { rafagaChi(x, y, z, ux, uy, 0); return true; }
        for (let k = 0; k < 3; k++) { const da = (k - 1) * 0.42, dl = [0, 0.085, 0.15][k];
          fx({ k: 'fantasma', x, y, z: z + (k - 1) * 6, d: 0.2, t: -dl, p: PAL.puno, ang: ang + da, s: 1.5 - k * 0.05 });
          impacto(x, y, z + (k - 1) * 6, Math.cos(ang + da), Math.sin(ang + da), PAL.puno, 0.7 + k * 0.12, 1, dl + 0.06);
          sonLuego(dl + 0.06, 'golpe_carne', x, y, 0.4, 1 + k * 0.12); }
        piezas(x, y, 2, 8, C_PIEDRA, 0.8, 2.2, ux, uy, 2, 50, 0.3, 0.7, 2, 0.3); }
      return true;
    }
    case 'codo_piedra': {
      impacto(x, y, z, ux, uy, PAL.piedra, fuerte ? 1.1 : 0.85, 2);
      if (hayChoque()) { // (23 dic 2026) el codo levanta la tierra: dos lajas por golpe y, en el último, una hilera que corre detrás del blanco
        const [sx, sy] = enPant(ux, uy); fx({ k: 'choque', x, y, z, d: 0.3, p: PAL.puno, ang: Math.atan2(sy, sx), s: ultimo ? 1.7 : 1.15 }); const pe = [-uy, ux]; if (!ultimo) for (let i = 0; i < 2; i++) { const l = (i ? 1 : -1) * rnd(0.35, 0.6); broteEn('piedra', x + ux * 0.4 + pe[0] * l, y + uy * 0.4 + pe[1] * l, rnd(16, 24), 0.02 * i, l * 0.6, 0.5); }
        else { for (let i = 0; i < (E.tactil ? 7 : 11); i++) { const q = 0.35 + (i >> 1) * 0.36, l = (i & 1 ? 1 : -1) * (0.18 + q * 0.32) * rnd(0.8, 1.2); broteEn('piedra', x + ux * q + pe[0] * l, y + uy * q + pe[1] * l, (46 - q * 9) * rnd(0.75, 1.1), 0.02 + q * 0.07, l * 0.7, 0.95); } if (hayAire()) ondaAire(x, y, 2, { z: 12, amp: 1.2, rgb: [226, 206, 170] }); } }
      if (ultimo && unaVez('codo' + idDe(ev), t, 0.25)) {
        // la losa se raja bajo el blanco: el pozo, las grietas de piedra, las lajas que saltan y el polvo que rueda
        fx({ k: 'quemado', x, y, d: 3.4, r: 0.7, p: PAL.piedra }); fx({ k: 'grietas', x, y, d: 3, g: grietasDe(8, 1.4, Math.floor(R() * 1e6)), p: PAL.piedra });
        fx({ k: 'onda', x, y, d: 0.42, r: 1.9, p: PAL.piedra, s: 1.5 }); fx({ k: 'polvo', x, y, d: 1.2, r: 1.4, p: PAL.piedra });
        piezas(x, y, 6, 16, C_PIEDRA, 1.2, 3.6, 0, 0, 6.3, 170, 0.6, 1.1, 3, 0.45); piezas(x, y, z * 0.5, 8, ['#a89070', '#8a7a62', '#cbb692'], 1.5, 3.5, ux, uy, 1.4, 220, 0.8, 1.3, 5, 0.6); impacto(x, y, z, ux, uy, PAL.piedra, 1.5, 2, 0.04);
        son('piedra', x, y, 0.6, 0.8); son('golpe_carne', x, y, 0.45, 0.7); sacude(0.28); }
      return true;
    }
    case 'patada_voladora': {
      impacto(x, y, z * 0.8, ux, uy, PAL.puno, 1.1, 2); piezas(x, y, z * 0.6, 6, C_PIEDRA, 1, 3, ux, uy, 1.6, 90, 0.4, 0.8);
      return true;
    }
    case 'puno_dios': {
      if (ev.area) return false; // (la onda triple de siempre: render/poderes_vivos.ts)
      impacto(x, y, z, ux, uy, PAL.rayo, 1.5, 3);
      if (unaVez('dios', t, 0.6)) {
        // el puño del dios dormido: un puño enorme de luz azul y oro que cae de lo alto sobre el blanco, el mandala del monasterio
        fx({ k: 'puno_dios', x, y, z, d: 0.62, p: PAL.hondo, ang: Math.atan2(uy, ux) });
        fx({ k: 'mandala', x, y, d: 3.2, r: 2.6, p: PAL.oro, id: 'dios', t: -0.2 });
        fx({ k: 'quemado', x, y, d: 3.6, r: 1, p: PAL.rayo, t: -0.2 });
        piezas(x, y, 6, 20, C_PIEDRA, 1.5, 4.5, 0, 0, 6.3, 200, 0.6, 1.2, 3, 0.4);
        sonLuego(0.2, 'trueno', x, y, 0.7, 0.8); sonLuego(0.3, 'campana', x, y, 0.55, 0.55); sacude(0.3); }
      return true;
    }
    case 'palma_dragon': { // (el fuego de siempre se queda: esto va encima)
      if (unaVez('pal' + idDe(ev), t, 0.3) && ultimo) { const ang = Math.atan2(...(enPant(ux, uy).reverse() as [number, number]));
        if (conVivo()) { const X = x + ux * 1.7, Y = y + uy * 1.7, lx = X - h.x, ly = Y - h.y; fx({ k: 'dragon', x: h.x + ux * 0.5, y: h.y + uy * 0.5, x2: X, y2: Y, z: pecho(34), d: 0.6, p: PAL.fuego, ang }); bolaDeFuego(X, Y, 36, 'fuego', { z: 26, t: -0.3 }); coronaEn(X, Y, 1.1, 'lava', { alto: 26, t: -0.32 }); ondaAire(X, Y, 3, { z: 20, t: -0.3, amp: 1.15, rgb: PAL.fuego.rgb });
          for (let k = 1; k <= 7; k++) { const q = k / 7.5, sd = (k % 2 ? 1 : -1) * 0.16, [hg] = hogueraDe(10 + 9 * R(), k), sq = sitioFx(h.x, h.y, h.x + lx * q - ly * 0.12 * sd * 4, h.y + ly * q + lx * 0.12 * sd * 4); if (sq) ponerFx(hg, 'fuego', sq[0], sq[1], { t: -0.05 - q * 0.26, d: 0.9 + R() * 0.9, luz: k % 3 ? 0 : 0.7, sem: k * 41 }); } }
        else fx({ k: 'dragon', x: h.x, y: h.y, x2: x + ux * 2.2, y2: y + uy * 2.2, z: pecho(34), d: 0.42, p: PAL.fuego, ang });
        fx({ k: 'huella', x: x + ux * 0.5, y: y + uy * 0.5, d: 3.4, p: PAL.fuego, ang: Math.atan2(uy, ux), s: 1.1 });
        brasas(x, y, z, 14, 3.5); son('fuego_lanzar', x, y, 0.5, 0.8); }
      return false;
    }
    case 'rodilla_volcan': { // (el fuego de siempre se queda: esto va encima)
      if (unaVez('rod' + idDe(ev), t, 0.3) && ultimo) {
        if (conVivo()) { columnaEn(x, y, true, 'fuego'); coronaEn(x, y, 1.25, 'lava', { alto: 44 }); coronaEn(x, y, 0.7, 'lava', { alto: 58, t: -0.1 }); ondaAire(x, y, 3.2, { z: 6, amp: 1.15, rgb: PAL.fuego.rgb }); polvoEn(x, y, 2.4, 'ceniza', 0.8); for (let k = 0; k < 6; k++) { const an = (k / 6) * 6.28 + R(), rr = 0.7 + 0.8 * R(), [hg] = hogueraDe(10 + 10 * R(), k); ponerFx(hg, 'fuego', x + Math.cos(an) * rr, y + Math.sin(an) * rr, { t: -0.1 - R() * 0.15, d: 1 + R(), luz: k % 3 ? 0 : 0.6, sem: k * 31 }); } }
        else fx({ k: 'geiser', x, y, d: 0.75, p: PAL.fuego, s: 1.1 }); fx({ k: 'grietas', x, y, d: 3, g: grietasDe(9, 2.2, Math.floor(R() * 1e6)), p: PAL.lava });
        fx({ k: 'quemado', x, y, d: 3.6, r: 0.9, p: PAL.lava }); piezas(x, y, 10, 14, C_BASALTO, 1.5, 4, 0, 0, 6.3, 230, 0.7, 1.3, 3, 0.4); brasas(x, y, 20, 18, 3);
        son('explosion', x, y, 0.45, 0.7); sacude(0.3); }
      return false;
    }
    case 'puno_vendaval': {
      if (conVivo()) { bolaDeFuego(x, y, 21, 'frio', { z: z * 0.6 }); ondaAire(x, y, 2.4, { z: z * 0.7, amp: 1.15, rgb: [200, 226, 240] }); }
      fx({ k: 'remolino', x, y, d: 0.55, r: 1.4, p: PAL.viento, z, s: 0.7 }); fx({ k: 'remolino', x, y, d: 0.7, r: 1.6, p: PAL.frio, s: 0.6 }); fx({ k: 'escarcha', x, y, d: 3.4, r: 0.95, p: PAL.frio });
      fx({ k: 'cristales', x: x + ux * 0.3, y: y + uy * 0.3, d: 2.6, r: 5, s: 0.8, p: PAL.frio }); for (let k = -1; k <= 1; k++) fx({ k: 'raya', x: x + uy * k * 0.35, y: y - ux * k * 0.35, x2: x + ux * 2 + uy * k * 0.5, y2: y + uy * 2 - ux * k * 0.5, d: 1.2, p: PAL.viento, z: 0, id: 'piso' });
      piezas(x, y, z, 8, C_FRIO, 1.2, 3.5, ux, uy, 1.6, 80, 0.4, 0.8, 2, 0.3);
      return true;
    }
    case 'ola_escarcha': {
      if (conVivo()) { bolaDeFuego(x, y, 18, 'frio', { z: z * 0.5 }); coronaEn(x, y, 0.8, 'escarcha', { alto: 20, dir: 0.7, ux, uy }); }
      fx({ k: 'tajoAire', x, y, z, d: 0.3, p: PAL.frio, ang: Math.atan2(...(enPant(ux, uy).reverse() as [number, number])) + Math.PI / 2, s: 1 });
      fx({ k: 'escarcha', x, y, d: 3.6, r: 1, p: PAL.frio }); fx({ k: 'cristales', x, y, d: 3, r: 7, s: 1.05, p: PAL.frio }); piezas(x, y, z, 9, C_FRIO, 1.2, 3.8, ux, uy, 1.8, 90, 0.4, 0.8, 2, 0.35);
      return true;
    }
    case 'navaja_viento': {
      fx({ k: 'tajoAire', x, y, z, d: 0.26, p: PAL.viento, ang: Math.atan2(...(enPant(ux, uy).reverse() as [number, number])) + 0.9, s: 1.25 });
      piezas(x, y, z, 6, ['#d8e6ec', '#98b6c6', '#5a7484'], 1.5, 4, ux, uy, 1.2, 70, 0.3, 0.6);
      return true;
    }
    case 'mil_palmas': {
      fx({ k: 'sello', x, y, z, d: 0.5, p: PAL.oro, id: 'palma', ang: Math.atan2(...(enPant(ux, uy).reverse() as [number, number])) });
      motas(x, y, z, 6, C_ORO, 0.3, 30, 0.7);
      if (unaVez('mp', t, 0.08)) son('golpe_carne', x, y, 0.35, 1.25);
      return true;
    }
    case 'lanza_espiritu': {
      fx({ k: 'estrella', x, y, z, d: 0.24, p: PAL.oro, s: 1.1 }); motas(x, y, z, 5, [...C_ORO, ...C_JADE], 0.25, 35, 0.7);
      fx({ k: 'onda', x, y, d: 0.3, r: 0.8, p: PAL.oro });
      return true;
    }
    case 'ciclon': piezas(x, y, z, 6, C_FRIO, 1, 3, ux, uy, 2, 80, 0.4, 0.8, 2, 0.3); fx({ k: 'escarcha', x, y, d: 2.2, r: 0.5, p: PAL.frio }); return true;
    case 'campana_interior': fx({ k: 'estrella', x, y, z, d: 0.2, p: PAL.oro, s: 0.9 }); motas(x, y, z, 4, C_ORO, 0.3, 30, 0.6); return true;
    case 'paso_viento': fx({ k: 'remolino', x, y, d: 0.4, r: 0.8, p: PAL.viento, z, s: 0.5 }); piezas(x, y, z, 6, C_FRIO, 1, 3, ux, uy, 1.8, 90, 0.4, 0.8, 2, 0.3); return true;
    case 'ascenso_espiritu': fx({ k: 'estrella', x, y, z, d: 0.22, p: PAL.oro, s: 0.9 }); motas(x, y, z, 5, C_ORO, 0.3, 40, 0.8); return true;
  }
  return true;
}

/** Cada efecto nuevo de un poder del monje. true si se encargó (no va la materia de siempre). */
export function efectoMonje(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!monjeVivo() || !esMonje(e.hab)) return false;
  const h = j.heroe, t = j.t, hab = e.hab as string;
  if (FUEGO_M.has(hab)) return false; // (los de fuego: su materia de siempre)
  if (hab === 'puno_dios') return false; // (los cinco rayos en corro de la definitiva, render/poderes_vivos.ts)
  const hb = HAB.get(hab), r = hb?.radio ?? 3, x = h.x, y = h.y;
  switch (hab) {
    case 'ciclon': if (unaVez('cic', t, 0.6)) {
      fx({ k: 'remolino', x, y, d: 1.1, r, p: PAL.frio, s: 1, sigue: true }); fx({ k: 'remolino', x, y, d: 0.9, r: r * 0.6, p: PAL.viento, s: 1, t: -0.08, sigue: true });
      fx({ k: 'escarcha', x, y, d: 3.4, r: r * 0.75, p: PAL.frio }); fx({ k: 'onda', x, y, d: 0.5, r: r * 1.05, p: PAL.frio, s: 1.3 });
      if (conVivo()) { coronaEn(x, y, r * 0.8, 'escarcha', { alto: 20 }); ondaAire(x, y, r * 1.05, { z: 14, amp: 1, rgb: [200, 226, 240] }); }
      piezas(x, y, 10, 22, C_FRIO, 2, 5.5, 0, 0, 6.3, 90, 0.5, 1, 2, 0.3); sonLuego(0.12, 'hielo_impacto', x, y, 0.5, 0.8); sacude(0.18); }
      return true;
    case 'campana_interior': if (unaVez('camp', t, 0.6)) {
      fx({ k: 'campana', x, y, d: 1.25, p: PAL.oro, sigue: true });
      for (let k = 0; k < 3; k++) fx({ k: 'onda', x, y, d: 0.7, r: r * (0.75 + k * 0.18), p: PAL.oro, t: -0.14 - k * 0.12, s: 1.5 - k * 0.3 });
      if (conVivo()) for (let k = 0; k < 3; k++) ondaAire(x, y, r * (0.7 + k * 0.2), { z: 26, d: 0.55 + k * 0.08, t: -0.13 - k * 0.15, amp: 1.3 - 0.2 * k, rgb: PAL.oro.rgb, n: 26 });
      fx({ k: 'mandala', x, y, d: 2.2, r: 1.6, p: PAL.oro, id: 'campana', t: -0.12 });
      piezas(x, y, 4, 12, C_PIEDRA, 1, 3, 0, 0, 6.3, 70, 0.4, 0.8, 2, 0.3);
      sonLuego(0.13, 'campana', x, y, 0.75, 0.75); sonLuego(0.45, 'campana', x, y, 0.35, 0.74); sacude(0.25); }
      return true;
    case 'cortina_viento': if (unaVez('cort', t, 0.6)) {
      fx({ k: 'cortina', x, y, d: 1.3, r: 1.2, p: PAL.viento, s: 1.4, sigue: true }); fx({ k: 'onda', x, y, d: 0.5, r: 2, p: PAL.viento });
      piezas(x, y, 6, 10, ['#8a7a5a', '#a89a70', '#6a5a3a'], 1, 2.5, 0, 0, 6.3, 120, 0.8, 1.3, 2, 0, 120); sonLuego(0.05, 'tajo', x, y, 0.4, 0.7); }
      return true;
    case 'ojo_tifon': if (unaVez('tif', t, 1)) {
      if (conVivo()) { coronaEn(x, y, r * 0.8, 'escarcha', { alto: 34 }); ondaAire(x, y, r * 1.1, { z: 16, d: 0.6, amp: 1.3, rgb: [200, 226, 240] }); }
      fx({ k: 'tifon', x, y, d: 1.6, r: r * 0.85, p: PAL.frio, s: 1.6, sigue: true }); fx({ k: 'onda', x, y, d: 0.6, r: r * 1.1, p: PAL.frio, s: 1.6 }); fx({ k: 'onda', x, y, d: 0.5, r: r * 0.7, p: PAL.viento, t: -0.1 });
      fx({ k: 'escarcha', x, y, d: 4, r: r * 0.7, p: PAL.frio }); piezas(x, y, 10, 26, C_FRIO, 2, 6, 0, 0, 6.3, 120, 0.6, 1.2, 2, 0.3); sonLuego(0.1, 'hielo_impacto', x, y, 0.6, 0.7); sacude(0.3); }
      return true;
    case 'palma_serena': if (unaVez('pser', t, 0.6)) {
      fx({ k: 'loto', x, y, d: 1.6, r: 1.7, p: PAL.jade, sigue: true }); fx({ k: 'onda', x, y, d: 0.6, r: 2.2, p: PAL.jade, s: 1.4 }); motas(x, y, 4, 16, C_JADE, 1.4, 50, 1.3);
      motas(x, y, 10, 18, C_JADE, 0.8, 40, 1.2); }
      return true;
    case 'mantra_piedra': if (unaVez('mant', t, 0.6)) {
      fx({ k: 'tablillas', x, y, d: 1.7, r: 1.55, p: PAL.piedra, sigue: true }); fx({ k: 'onda', x, y, d: 0.5, r: 2, p: PAL.piedra, s: 1.3 });
      fx({ k: 'grietas', x, y, d: 2, g: grietasDe(8, 1.7, Math.floor(R() * 1e6)), p: PAL.piedra });
      piezas(x, y, 4, 14, C_PIEDRA, 0.8, 2.5, 0, 0, 6.3, 120, 0.5, 1, 2, 0.4); son('piedra', x, y, 0.55, 0.7); sonLuego(0.25, 'tierra', x, y, 0.4); }
      return true;
    case 'grulla': if (unaVez('gru', t, 0.6)) {
      fx({ k: 'alas', x, y, d: 1.0, p: PAL.grulla, sigue: true }); fx({ k: 'onda', x, y, d: 0.5, r: 1.8, p: PAL.viento });
      motas(x, y, 50, 14, C_PLUMA, 0.6, 20, 1.6, false, true); sonLuego(0.08, 'tajo', x, y, 0.45, 0.6); }
      return true;
    case 'loto_dorado': if (unaVez('loto', t, 0.6)) {
      fx({ k: 'loto', x, y, d: 2.2, r: 2.3, p: PAL.oro, sigue: true }); fx({ k: 'onda', x, y, d: 0.6, r: 2.8, p: PAL.oro, s: 1.4 });
      motas(x, y, 6, 20, ['#f0d488', '#d29a30', '#e8a0b0'], 1, 40, 1.4); sonLuego(0.15, 'campana', x, y, 0.3, 1.4); }
      return true;
    case 'ascenso_espiritu': if (unaVez('asc', t, 1)) {
      fx({ k: 'loto', x, y, d: 2.6, r: 2.6, p: PAL.oro }); fx({ k: 'mandala', x, y, d: 3, r: 3.6, p: PAL.oro, id: 'asc' });
      fx({ k: 'espiritu', x, y, d: 1.9, p: PAL.oro, sigue: true, m: conVivo() ? dobleDeLuz((j as any).cuadroHeroe, 'oro') : null }); if (conVivo()) ondaAire(x, y, r * 0.8, { z: 30, d: 0.6, amp: 1.15, rgb: PAL.oro.rgb });
      for (let k = 0; k < 2; k++) fx({ k: 'onda', x, y, d: 0.8, r: r * (0.7 + k * 0.3), p: PAL.oro, t: -0.15 - k * 0.15, s: 1.6 });
      // los pilares de luz alrededor (nunca en la columna de pantalla del héroe: lo cruzaban)
      for (let i = 0; i < 6; i++) { let an = 0, d = 0; for (let k = 0; k < 12; k++) { an = (i / 6) * 6.2832 + R() * 0.6; d = rnd(2.2, Math.min(4.5, r * 0.75)); if (Math.abs(Math.cos(an) * d - Math.sin(an) * d) > 1.6) break; }
        fx({ k: 'pilar', x: x + Math.cos(an) * d, y: y + Math.sin(an) * d, d: 1.1, p: PAL.oro, t: -0.12 - i * 0.07, s: rnd(0.8, 1.1) }); }
      motas(x, y, 10, 30, C_ORO, 2.5, 50, 1.6); sonLuego(0.2, 'campana', x, y, 0.6, 0.6); sonLuego(0.5, 'luz', x, y, 0.5, 0.8); sacude(0.3); }
      return true;
    case 'patada_voladora': case 'paso_viento': return true; // (la llegada: en seguir, al terminar el salto)
  }
  return true;
}

/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). Los de fuego se quedan enteros. */
export function ocultoMonje(e: any): boolean {
  if (!monjeVivo() || !esMonje(e?.hab) || FUEGO_M.has(e.hab)) return false;
  if (e.id === 'arco_cadena') return false;
  if (/fuego|explosion|llama|brasa|combustion/.test(e.id ?? '')) return false; // (lo que arde, de cualquiera: con su brillo)
  return true;
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
let areasVistas = new WeakSet<object>(), c3Ant = -1, golpeoAnt = false, saltoAnt: any = null, tBuff = 0;
const cortes = new Map<any, Fx>();
export function seguirMonje(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirMonje && w.__monjeMs) { const d = performance.now() - t0; w.__monjeMs.ms += d; const pk = (w.__monjeKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!monjeVivo()) { fxs.length = 0; pzs.length = 0; return; }
  const h = j.heroe as any;
  for (let i = diferidos.length - 1; i >= 0; i--) if (j.t >= diferidos[i].t) { const s = diferidos[i]; diferidos.splice(i, 1); son(s.id, s.x, s.y, s.vol, s.tono); }
  if (mio()) {
    // el golpe con los puños o las garras (el combo de tres): en cada golpe del combo, su impacto; las garras, tres rayas de acero
    const c3 = h.combo3, ataque = h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual);
    const pega = ataque && ((c3 && c3.i !== c3Ant && c3.i > 0) || (!c3 && h.golpeo && !golpeoAnt));
    if (pega) { const m = h.tobj; if (m && Math.hypot(m.x - h.x, m.y - h.y) < 3) { const ux0 = m.x - h.x, uy0 = m.y - h.y, l = Math.hypot(ux0, uy0) || 1, ux = ux0 / l, uy = uy0 / l, z = pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40)), k = c3 ? c3.i : 1;
      const [sx, sy] = enPant(ux, uy), ang = Math.atan2(sy, sx);
      if (h.c?.tipoArma === 'garras') fx({ k: 'zarpa', x: m.x, y: m.y, z: z + (k === 2 ? -4 : 0), d: 0.26, p: PAL.acero, ang: ang + (k % 2 ? 0.7 : -0.7) + Math.PI / 2, s: k >= 3 ? 1.25 : 1 });
      impacto(m.x, m.y, z, ux, uy, PAL.puno, k >= 3 ? 0.9 : 0.6, k >= 3 ? 2 : 1);
      piezas(m.x, m.y, z, k >= 3 ? 7 : 4, ['#e8cc9c', '#c49a68', '#7a5a3a'], 1.2, 3, ux, uy, 1.4, 70, 0.25, 0.5, 2, 0, 300); } }
    c3Ant = c3 ? c3.i : -1; golpeoAnt = !!h.golpeo;
    // el remate del combo (rematar en mundo.ts pone sus tres aros con el poder): el sello octogonal y lo del elemento
    for (const a of j.areas as any[]) { if (!a.hab || areasVistas.has(a)) continue; areasVistas.add(a);
      if (!(esMonje(a.hab) || a.hab === 'ataque') || a.hab === 'puno_dios' || a.dur !== 0.1 || a.radio < 2.39 || a.radio > 2.41) continue;
      const hb = HAB.get(a.hab), el = a.hab === 'ataque' ? 'fisico' : hb?.elem ?? 'fisico', p = el === 'rayo' ? (a.hab === 'puno_eco' ? PAL.eco : PAL.rayo) : el === 'fuego' ? PAL.fuego : a.hab === 'codo_piedra' ? PAL.piedra : PAL.puno;
      remate(a.x, a.y, p, 1.1);
      if (el === 'rayo') { rayo(a.x + 0.4, a.y - 0.6, 230, a.x, a.y, 0, 0.26, p, 1.3); quemaduraRayo(a.x, a.y, 1.3); sonLuego(0.02, 'trueno', a.x, a.y, 0.55, 1.1); }
      else if (el !== 'fuego') { fx({ k: 'grietas', x: a.x, y: a.y, d: 2.4, g: grietasDe(8, 1.8, Math.floor(R() * 1e6)), p: PAL.piedra }); fx({ k: 'polvo', x: a.x, y: a.y, d: 1.1, r: 1.8, p: PAL.piedra }); son('tierra', a.x, a.y, 0.5, 0.8); } }
    // la Patada del milano y el Paso del viento: en el aire, las cintas de viento detrás; al caer, el cráter (o la ráfaga)
    const s = h.salto && (h.salto.hab?.id === 'patada_voladora' || h.salto.hab?.id === 'paso_viento') ? h.salto : null;
    if (s) { const id = s.hab.id; if (R() < 0.9 * KT()) pzs.length < topePz() && pzs.push({ x: h.x + rnd(-0.15, 0.15), y: h.y + rnd(-0.15, 0.15), z: id === 'paso_viento' ? rnd(10, 50) : 30 + 40 * Math.sin(Math.PI * Math.min(1, s.t / s.T)) + rnd(-6, 6), vx: 0, vy: 0, vz: 0, t: 0, d: rnd(0.25, 0.45), c: id === 'paso_viento' ? C_FRIO[Math.floor(R() * 3)] : '#d8e6ec', s: 2, g: 0 });
      if (id === 'paso_viento' && R() < 0.7 * KT()) fx({ k: 'escarcha', x: h.x + rnd(-0.2, 0.2), y: h.y + rnd(-0.2, 0.2), d: 2, r: rnd(0.2, 0.35), p: PAL.frio });
      if (!saltoAnt) { fx({ k: 'onda', x: s.x0, y: s.y0, d: 0.4, r: 1.2, p: PAL.viento }); fx({ k: 'raya', x: s.x0, y: s.y0, x2: s.x1, y2: s.y1, d: 0.5, p: id === 'paso_viento' ? PAL.frio : PAL.viento, s: id === 'paso_viento' ? 1.2 : 0.8, z: id === 'paso_viento' ? 20 : 60 }); } }
    if (!s && saltoAnt) { const x = h.x, y = h.y;
      if (saltoAnt.hab?.id === 'patada_voladora') { if (hayChoque()) { const an = Math.atan2(saltoAnt.y1 - saltoAnt.y0, saltoAnt.x1 - saltoAnt.x0), n = E.tactil ? 8 : 13; for (let i = 0; i < n; i++) { const a = an + (i / n) * 6.2832 + rnd(-0.16, 0.16), q = rnd(1, 1.75), del = Math.cos(a - an); broteEn('piedra', x + Math.cos(a) * q, y + Math.sin(a) * q, (22 + 16 * Math.max(0, del)) * rnd(0.7, 1.15), 0.015 + 0.04 * q, Math.cos(a) - Math.sin(a), 0.85); } if (hayAire()) ondaAire(x, y, 2.6, { z: 6, amp: 1.35, rgb: [232, 214, 178] }); const [sx, sy] = enPant(Math.cos(an), Math.sin(an)); fx({ k: 'choque', x, y, z: 34, d: 0.34, p: PAL.puno, ang: Math.atan2(sy, sx), s: 2.1 }); }
        fx({ k: 'quemado', x, y, d: 3.4, r: 0.85, p: PAL.piedra }); fx({ k: 'huella', x, y, d: 3.4, p: PAL.piedra, ang: Math.atan2(saltoAnt.y1 - saltoAnt.y0, saltoAnt.x1 - saltoAnt.x0), s: 1.3, id: 'pie' });
        fx({ k: 'grietas', x, y, d: 3, g: grietasDe(9, 1.8, Math.floor(R() * 1e6)), p: PAL.piedra }); fx({ k: 'onda', x, y, d: 0.5, r: 2.4, p: PAL.piedra, s: 1.6 }); fx({ k: 'polvo', x, y, d: 1.3, r: 2, p: PAL.piedra });
        piezas(x, y, 4, 18, C_PIEDRA, 1.5, 4.5, 0, 0, 6.3, 200, 0.6, 1.2, 3, 0.4); son('tierra', x, y, 0.65, 0.75); sacude(0.35); }
      else { fx({ k: 'remolino', x, y, d: 0.6, r: 1.6, p: PAL.frio, s: 0.8 }); fx({ k: 'onda', x, y, d: 0.45, r: 1.8, p: PAL.frio, s: 1.2 }); fx({ k: 'escarcha', x, y, d: 2.6, r: 0.9, p: PAL.frio }); piezas(x, y, 10, 12, C_FRIO, 1.5, 4, 0, 0, 6.3, 80, 0.4, 0.9, 2, 0.3); son('hielo_impacto', x, y, 0.45, 0.8); } }
    saltoAnt = s ? { ...s } : null;
    // las mejoras que duran: el viento de la cortina, la nieve del tifón, el loto bajo los pies, el polvo del mantra, las plumas
    tBuff -= dt; if (tBuff <= 0) { tBuff = E.tactil ? 0.5 : 0.25; const b = h.buffs ?? {};
      if (b.mantra_piedra && R() < 0.5) piezas(h.x, h.y, rnd(10, 60), 1, C_PIEDRA, 0.2, 0.6, 0, 0, 6.3, 10, 0.6, 1, 2);
      if (b.grulla && R() < 0.4) motas(h.x, h.y, rnd(40, 70), 1, C_PLUMA, 0.5, 10, 1.6, false, true);
      if (b.loto_dorado) motas(h.x, h.y, 6, 1, ['#f0d488', '#e8a0b0'], 0.6, 25, 1);
      if (b.cortina_viento) motas(h.x, h.y, rnd(10, 50), 1, ['#d8e6ec', '#98b6c6'], 0.9, 6, 0.6); }
  }
  // lo que vuela: el puño de viento suelta escarcha, las palmas y la lanza su oro, la navaja raya el piso
  for (const p of j.proyectiles as any[]) { if (!proyMonje(p)) continue; const id = p.hab.id, z = (p.z ?? 30) + (modoB() ? 10 : 0);
    if (R() < 0.6 * KT() && pzs.length < topePz()) pzs.push({ x: p.x + rnd(-0.08, 0.08), y: p.y + rnd(-0.08, 0.08), z: z + rnd(-4, 4), vx: -p.vx * 0.03, vy: -p.vy * 0.03, vz: rnd(-6, 12), t: 0, d: rnd(0.3, 0.55), c: id === 'mil_palmas' || id === 'lanza_espiritu' ? C_ORO[Math.floor(R() * 3)] : C_FRIO[Math.floor(R() * 4)], s: 2, g: id === 'mil_palmas' || id === 'lanza_espiritu' ? -20 : 120 });
    if (id === 'ola_escarcha' && R() < 0.18 * KT()) fx({ k: 'escarcha', x: p.x, y: p.y, d: 2.4, r: 0.4, p: PAL.frio });
    if (id === 'navaja_viento' || id === 'puno_vendaval') { let c = cortes.get(p); if (!c) { c = fx({ k: 'raya', x: p.x, y: p.y, x2: p.x, y2: p.y, d: id === 'navaja_viento' ? 1.4 : 1.1, p: id === 'navaja_viento' ? PAL.viento : PAL.frio, s: 1, z: 0, id: 'piso' }) ?? undefined; if (c) cortes.set(p, c); } if (c) { c.x2 = p.x; c.y2 = p.y; c.t = 0; } } }
  if (cortes.size) for (const p of cortes.keys()) if (!(j.proyectiles as any[]).includes(p)) cortes.delete(p);
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t > f.d) { fxs.splice(i, 1); continue; } if (f.sigue && mio()) { f.x = h.x; f.y = h.y; } }
  for (let i = pzs.length - 1; i >= 0; i--) { const q = pzs[i]; q.t += dt; if (q.t > q.d) { pzs.splice(i, 1); continue; } if (q.t < 0) continue;
    if (q.hx) { const u = Math.min(1, q.t / q.d); q.x += (h.x - q.x) * Math.min(1, dt * 6 * u * u + dt); q.y += (h.y - q.y) * Math.min(1, dt * 6 * u * u + dt); q.z += (pecho(40) - q.z) * Math.min(1, dt * 4); continue; }
    if (q.quieto) continue; if (q.mece) { q.x += Math.sin(q.t * 5 + q.d * 9) * dt * 0.8; q.vz = -12; }
    q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= q.g * dt; q.z += q.vz * dt;
    if (q.z <= 0 && q.g > 0) { q.z = 0; if (q.piso && R() < q.piso) { q.quieto = true; q.d = q.t + rnd(1.4, 2.4); } else { q.vz *= -0.3; q.vx *= 0.5; q.vy *= 0.5; if (Math.abs(q.vz) < 20) { q.vz = 0; q.vx *= 0.6; q.vy *= 0.6; } } } }
}

// ---------------------------------------------------------------- el dibujo
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 600) horno.clear();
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
function anillo(L: Lote, cx: number, cy: number, r: number, g: number, c: string, a: number, dy = 0) {
  const RX = rx(r), RY = ry(r), rxi = RX - g * 1.6, ryi = RY - g * 0.8;
  for (let y = -Math.ceil(RY); y <= RY; y++) { const wo = RX * Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (wo <= 0) continue; const wi = Math.abs(y) < ryi ? rxi * Math.sqrt(Math.max(0, 1 - (y / ryi) ** 2)) : 0;
    const a0 = Math.round(wo), a1 = Math.round(wi); if (a0 - a1 < 1) continue; L.r(cx - a0, cy + y + dy, a0 - a1, 1, c, a); L.r(cx + a1, cy + y + dy, a0 - a1, 1, c, a); }
}
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.round(r * 16) / 16, W = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4;
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 97}|${rugo}`, W, H, W / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem, rugo)), cx, cy, a);
}
/** El mandala octogonal del monasterio en el piso (el remate, la campana, el puño del dios, el ascenso): nivel 2 al rojo de su color, 1 vivo, 0 marca. */
function mandalaImg(id: string, r: number, nivel: number, p: Pal) {
  const rq = Math.round(r * 4) / 4, W = Math.ceil(rx(rq) * 2.3) + 10, H = Math.ceil(ry(rq) * 2.3) + 10;
  return hornea(`md|${id}|${rq}|${nivel}|${p.c}`, W, H, W / 2, H / 2, (L, cx, cy) => {
    const q: Pal = nivel >= 1 ? p : { ...p, c: p.e, l: p.c }, RX = rx(rq), RY = ry(rq);
    const P = (an: number, k: number): [number, number] => [cx + Math.cos(an) * RX * k, cy + Math.sin(an) * RY * k];
    mancha(L, cx, cy, rq * 1.04, '#0c0806', nivel ? 0.5 : 0.32, 5, 0.06); mancha(L, cx, cy, rq * 0.55, q.o, nivel ? 0.45 : 0.25, 9, 0.1);
    // el octógono: ocho lados rectos (de punta a punta), dos veces
    const lado = (k: number, g: number, c: string, al: number) => { for (let i = 0; i < 8; i++) { const a0 = (i / 8) * 6.2832 + Math.PI / 8, a1 = ((i + 1) / 8) * 6.2832 + Math.PI / 8, [x0, y0] = P(a0, k), [x1, y1] = P(a1, k), n = Math.max(4, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.5));
      for (let s = 0; s <= n; s++) { const u = s / n, xx = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u; L.r(xx - 1, yy + 1, g + 1, 1, q.o, al * 0.8); L.r(xx, yy, g, 1, c, al); } } };
    lado(1, 3, q.c, nivel ? 1 : 0.7); lado(0.97, 1, nivel >= 1 ? q.l : q.c, nivel ? 0.9 : 0.5); lado(0.72, 2, q.c, 0.85);
    // los ocho trigramas: tres trazos (enteros o partidos) en cada lado
    for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832, [tx, ty] = P(an, 0.85); for (let b = 0; b < 3; b++) { const roto = (i >> b) & 1, yy = ty - 3 + b * 3, w = 7;
      if (roto) { L.r(tx - w, yy, 3, 1, q.l, 0.9); L.r(tx + w - 3, yy, 3, 1, q.l, 0.9); } else L.r(tx - w, yy, w * 2, 1, nivel >= 1 ? q.l : q.c, 0.9); } }
    // el centro: el aro y la gota doble que gira
    anillo(L, cx, cy, rq * 0.32, 2, q.c, 0.9); for (let k = 0; k < 18; k++) { const u = k / 18, an = u * 3.4, [xx, yy] = [cx + Math.cos(an) * RX * 0.28 * (1 - u), cy + Math.sin(an) * RY * 0.28 * (1 - u)]; L.r(xx - 1, yy, 3, 1, q.l, 0.85); L.r(2 * cx - xx - 1, 2 * cy - yy, 3, 1, q.c, 0.85); }
    if (id === 'dios' || id === 'asc') for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.2832, [x0, y0] = P(an, 0.36), [x1, y1] = P(an, 0.68); for (let s = 0; s <= 10; s++) { const u = s / 10; L.r(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 2, 1, i % 2 ? q.c : q.l, 0.8); } }
  });
}
/** El loto que se abre en el piso: ocho pétalos de afuera y ocho de adentro, de pixel, por cuánto se abrió (de a cuartos). */
function lotoImg(r: number, abre: number, p: Pal) {
  const rq = Math.round(r * 4) / 4, aq = Math.round(abre * 4) / 4, W = Math.ceil(rx(rq) * 2.4) + 10, H = Math.ceil(ry(rq) * 2.4) + 24;
  return hornea(`lo|${rq}|${aq}|${p.c}`, W, H, W / 2, H / 2 + 6, (L, cx, cy) => {
    mancha(L, cx, cy, rq * 0.95, p.o, 0.35, 3, 0.1);
    for (const [n, k0, larg, desf, alto] of [[8, 0.45, 0.62, 0, 1], [8, 0.22, 0.5, Math.PI / 8, 1.6]] as [number, number, number, number, number][]) for (let i = 0; i < n; i++) {
      const an = (i / n) * 6.2832 + desf, ca = Math.cos(an), sa = Math.sin(an), L0 = rq * larg * (0.45 + 0.55 * aq);
      for (let s = 0; s <= 12; s++) { const u = s / 12, rr = rq * k0 * aq + L0 * u, w = Math.max(1, Math.round(Math.sin(Math.PI * Math.min(1, u * 1.05)) * rx(rq) * 0.12 * (0.6 + 0.4 * aq))), xx = cx + ca * rx(rr), yy = cy + sa * ry(rr) - u * alto * 6 * aq;
        L.r(xx - w - 1, yy, w * 2 + 2, 2, p.o, 0.85); L.r(xx - w, yy - 1, w * 2, 2, u > 0.75 ? p.l : u < 0.25 ? p.e : p.c, 1); } }
    mancha(L, cx, cy - 3, rq * 0.16, p.l, 0.9, 7, 0.2);
  });
}
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = false; const w = window as any, t0 = w.__medirMonje ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j, parte); } finally { ctx.restore(); if (t0) { const pk = (w.__monjeKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
}
/** Un rayo quebrado de pixel entre dos puntos de pantalla: cuerpo oscuro, color y alma; se vuelve a quebrar 20 veces por segundo. */
function rayoPx(L: Lote, x0: number, y0: number, x1: number, y1: number, sem: number, p: Pal, a: number, g = 1) {
  const pts: [number, number][] = [[x0, y0], [x1, y1]], l = Math.hypot(x1 - x0, y1 - y0);
  let s = sem; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff - 0.5; };
  for (let it = 0, desv = l * 0.22; it < 4; it++, desv *= 0.55) { for (let i = pts.length - 1; i > 0; i--) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1, k = r() * desv; pts.splice(i, 0, [(ax + bx) / 2 + nx / nl * k, (ay + by) / 2 + ny / nl * k]); } }
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay)));
    for (let k = 0; k < n; k++) { const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); L.r(x - g - 1, y - g, g * 2 + 3, g * 2 + 1, p.o, a * 0.8); L.r(x - g, y - g, g * 2 + 1, g * 2, p.c, a); L.r(x, y - Math.max(0, g - 1), 1, Math.max(1, g), p.l, a); } }
  // una rama que sale del medio
  const m = pts[Math.floor(pts.length * 0.45)]; if (m && g >= 1) { const an = Math.atan2(y1 - y0, x1 - x0) + (r() > 0 ? 0.9 : -0.9); let bx = m[0], by = m[1]; for (let k = 0; k < l * 0.18; k++) { bx += Math.cos(an + r() * 0.8); by += Math.sin(an + r() * 0.8); L.r(Math.round(bx), Math.round(by), 2, 1, k < 3 ? p.l : p.c, a * 0.85); } }
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  const [px0, py0] = aP(f.x, f.y), px = Math.round(px0), py = Math.round(py0), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  if (t < 0) return;
  switch (f.k) {
    case 'impacto': { // los anillos de choque de cara al golpe: un óvalo alto perpendicular al golpe que se abre, y las rayas de detrás
      const ang = f.ang ?? 0, ca = Math.cos(ang), sa = Math.sin(ang), R0 = (8 + 24 * Math.sqrt(u)) * Math.min(1.7, f.s), a = (1 - u) * (u < 0.15 ? 1 : 0.92), y0 = py - f.z, g = Math.max(1, Math.min(2, Math.round(2.6 * f.s * (1 - u * 0.7))));
      const n = Math.max(16, Math.round(R0 * 1.6 / (E.tactil ? 2 : 1)));
      for (let i = 0; i < n; i++) { const th = (i / n) * 6.2832, lx = Math.cos(th) * R0 * 0.32, ly = Math.sin(th) * R0, x = Math.round(px + lx * ca - ly * sa * 0.5), y = Math.round(y0 + lx * sa + ly * ca * 0.5 + ly * 0.5 * (1 - Math.abs(ca))), frente = Math.cos(th) > 0;
        // (solo la media luna de adelante y un poco de los cantos: el anillo entero se leía como un escudo o un disco)
        if (Math.cos(th) < -0.25) continue; L.r(x - 1, y - 1, g + 1, g + 1, p.o, a * 0.6); L.r(x, y - 1, g, g, frente ? p.l : p.c, a); }
      if (u < 0.6) for (let i = 0; i < 6; i++) { const da = (i - 2.5) * 0.18, r0 = R0 * 0.6, l = 10 + 14 * f.s * (1 - u); for (let k = 0; k < l; k += E.tactil ? 2 : 1) { const rr = r0 + k + u * 18, x = Math.round(px + Math.cos(ang + da) * rr), y = Math.round(y0 + Math.sin(ang + da) * rr); L.r(x, y, 2, 1, k < 3 ? p.l : p.c, a * (1 - k / l)); } }
      L.pinta(ctx); break; }
    case 'rayo': { // de (x, y, z) a (x2, y2, z2); se quiebra 20 veces por segundo; al llegar al piso, la estrella del clavo
      const [qx, qy] = aP(f.x2!, f.y2!), x0 = px, y0 = py - f.z, x1 = Math.round(qx), y1 = Math.round(qy) - (f.z2 ?? 0), a = Math.min(1, (1 - u) * 1.8), sem = f.sem + Math.floor(t * 20) * 7;
      if (conVivo() && !(window as any).__rayoViejo) { const lg = Math.hypot(x1 - x0, y1 - y0), e = (f.m ??= { dur: f.d, sem: f.sem, el: p === PAL.eco ? 'violeta' : 'rayo', cielo: f.z > 150, chico: f.z <= 150 && (lg < 74 || f.s < 0.85), suelo: !((f.z2 ?? 0) > 6), quieto: true, suave: true }); e.t = t; rayoVivo(ctx, e, [x0, y0], [x1, y1], haloDe(p), 0, nochePfx()); break; }
      rayoPx(L, x0, y0, x1, y1, sem, p, a, Math.max(1, Math.round(1.6 * f.s))); if (u < 0.5) { L.r(x1 - 6, y1, 13, 1, p.l, a); L.r(x1, y1 - 4, 1, 9, p.l, a); L.r(x1 - 3, y1 - 1, 7, 3, p.c, a * 0.8); }
      L.pinta(ctx); break; }
    case 'quemado': { const a = Math.min(1, (1 - u) * 2.5), r = f.r * Math.min(1, 0.4 + t / 0.15); manchaP(ctx, px, py, r, '#0c0a08', a * 0.6, f.sem, 0.3); manchaP(ctx, px, py, r * 0.6, p.o, a * 0.7, f.sem + 3, 0.3);
      if (t < 0.6) { manchaP(ctx, px, py - 1, r * 0.35, p.c, (1 - t / 0.6) * 0.8, f.sem + 5, 0.3); } break; }
    case 'grietas': { const ab = Math.ceil(Math.min(1, t / 0.15) * 4) / 4, calor = Math.round(Math.max(0, 1 - t / 1.4) * 3) / 3;
      let ex = 0, ey = 0; for (const g of f.g ?? []) for (const [a0, b0] of g.pts) { ex = Math.max(ex, Math.abs(a0 - b0) * 16); ey = Math.max(ey, Math.abs(a0 + b0) * 8); } const W = Math.ceil(ex) * 2 + 12, H = Math.ceil(ey) * 2 + 12;
      if (ab > 0) pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}|${p.c}`, W, H, W / 2, H / 2, (Lq, cx, cy) => pintaGrietas(Lq, cx, cy, f.g ?? [], ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2), p === PAL.lava && calor > 0.3); break; }
    case 'onda': { aro(L, px, py, f.r * (0.2 + 0.8 * Math.sqrt(u)), Math.max(1, Math.round(3 * f.s * (1 - u))), p, (1 - u) * 0.9); L.pinta(ctx); break; }
    case 'choque': choqueAire(ctx, px, py - f.z, f.ang ?? 0, u, f.s, RAMPA_M('puno', p) ?? 'viento'); break; // (las medias lunas de aire delante de un golpe: render/marcial.ts)
    case 'fantasma': if (f.id === 'chi') { const ang = f.ang ?? 0, ca = Math.cos(ang), sa = Math.sin(ang), k = Math.min(1, t / 0.075), e = k * k, lej = 32 * (1 - e), x = px - ca * (lej + 3 * f.s), y = py - f.z - sa * (lej + 3 * f.s) * 0.8, a = k < 1 ? 0.35 + 0.65 * k : Math.max(0, 1 - (t - 0.075) / 0.12), r = RAMPA_M('puno', p) ?? 'viento';
        if (a > 0.02) { rayasVel(ctx, x, y, ang, 34 * (k < 1 ? 1 : a), 5 * f.s, a * 0.8, f.sem, r); if (k < 1) for (const [dd, aa] of [[20, 0.16], [12, 0.28], [6, 0.45]]) pegaL(ctx, spriteGira('puno', ang, f.s, p, PAL.puno.e), x - ca * dd, y - sa * dd, a * aa); pegaL(ctx, spriteGira('puno', ang, f.s * (k < 1 ? 1 : 1 + 0.25 * (1 - a)), p, PAL.puno.e), x, y, a); }
        if (t > 0.06) choqueAire(ctx, px, py - f.z, ang, (t - 0.06) / 0.26, 0.62 * f.s, r, 2); break; }
      { // el puño fantasma de la Ráfaga: llega de atrás hacia el blanco con sus rayas y se deshace al pegar
      // (llega desde 20 puntos antes del blanco, no desde el héroe, chico y con dos imágenes que se quedan atrás: el de antes era una caja junto al héroe)
      const ang = f.ang ?? 0, ca = Math.cos(ang), sa = Math.sin(ang), k = Math.min(1, t / 0.07), dist0 = 20 * (1 - k), y0 = py - f.z, x = px - ca * (dist0 + 4), y = y0 - sa * (dist0 + 4), a = k < 1 ? 0.92 : Math.max(0, 1 - (t - 0.07) / 0.13), esc = 0.8 * f.s;
      for (let i = 0; i < 5; i++) { const off = (i - 2) * 2.5, l = 14 + i * 2; for (let s = 0; s < l; s += 2) L.r(Math.round(x - ca * (s + 9) - sa * off), Math.round(y - sa * (s + 9) + ca * off), 2, 1, s < 4 ? p.l : p.c, a * 0.75 * (1 - s / l)); }
      L.pinta(ctx); if (k < 1) for (const [dd, aa] of [[9, 0.3], [5, 0.5]]) pegaL(ctx, spriteGira('puno', ang, esc, p, PAL.puno.e), x - ca * dd, y - sa * dd, a * aa);
      pegaL(ctx, spriteGira('puno', ang, esc, p, PAL.puno.e), x, y, a); break; }
    case 'eco': { // el puño que retumba: se queda sobre el blanco, crece y late dos veces
      const lat = Math.max(Math.max(0, 1 - Math.abs(t - 0.16) / 0.07), Math.max(0, 1 - Math.abs(t - 0.32) / 0.07)), esc = 1.35 + 0.5 * u + lat * 0.45, a = Math.min(1, (1 - u) * 1.8) * 0.8;
      pegaL(ctx, spriteGira('puno', f.ang ?? 0, esc, p, PAL.eco.l), px, py - f.z, a); break; }
    case 'mandala': { const cre = Math.min(1, t / 0.18), r = f.r * (0.55 + 0.45 * cre), a = Math.min(1, (1 - u) * 2.2), nivel = t < 0.3 ? 2 : u < 0.65 ? 1 : 0;
      if (hayPilaresDeSello()) { selloVivo(ctx, f.id ?? 'remate', px, py, f.r * 1.08, RAMPA_M('mandala', p) ?? 'oro', t, f.d); break; } // (23 dic 2026: el sello que arde, render/sello_vivo.ts)
      pegaL(ctx, mandalaImg(f.id ?? 'remate', r, nivel, p), px, py, a); break; }
    case 'dragon': if (conVivo()) { // (23 dic) el dragón entero: la cabeza de llama adelante y el cuerpo, bolas de fuego de la simulación, que serpentea detrás
      const [qx, qy] = aP(f.x2!, f.y2!), dx = qx - px, dy = qy - py, lg = Math.hypot(dx, dy) || 1, nx = -dy / lg, ny = dx / lg, k = Math.min(1, t / (f.d * 0.55)), e = 1 - (1 - k) ** 1.5, fin = Math.max(0, 1 - (u - 0.55) / 0.35), n = 9, en = (v: number, i: number): [number, number] => { const o = Math.sin(v * 8.5 - t * 24) * Math.min(1, i / 3) * (5 + i * 0.9); return [px + dx * v + nx * o, py + dy * v + ny * o - f.z]; };
      for (let i = n; i >= 1; i--) { const v = e - i * 11 / lg; if (v < -0.04) continue; const [bx, by] = en(v, i); bolaEn(ctx, 'fuego', bx, by, f.x2! - f.x, f.y2! - f.y, 14 - i * 1.05, t + i * 0.11, u < 0.55 ? 1 : fin); }
      if (fin > 0.05) pegaL(ctx, spriteGira('dragon', f.ang ?? 0, 1.2, p, '#ffe070', Math.floor(t * 18) % 5), px + dx * e, py + dy * e - f.z, Math.min(1, t / 0.05) * (u < 0.55 ? 1 : fin)); break; }
      { // la cabeza de dragón de fuego sale de la palma, cruza al blanco y se deshace en llamas (con su brillo sumado)
      const [qx, qy] = aP(f.x2!, f.y2!), k = Math.min(1, t / (f.d * 0.7)), e = 1 - (1 - k) ** 2, x = Math.round(px + (qx - px) * e), y = Math.round(py + (qy - py) * e - f.z), a = u < 0.7 ? 1 : (1 - u) / 0.3, ang = f.ang ?? 0;
      // la estela de llama que deja (bocanadas que se enfrían hacia atrás, sumadas)
      for (let i = 1; i < 9; i++) { const v = Math.max(0, e - i * 0.07), bx = px + (qx - px) * v, by = py + (qy - py) * v - f.z + Math.sin(i * 1.7 + t * 30) * 2, br = Math.max(1, Math.round((9 - i) * 0.9 * (1 - u * 0.5)));
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(bx - w, by + yy, w * 2, 1, i < 3 ? '#ff9a30' : i < 6 ? '#e0500e' : '#7a1608', a * 0.6); } }
      L.pinta(ctx, true);
      pegaL(ctx, spriteGira('dragon', ang, 1.35, p, '#ffe070'), x, y, a);
      ctx.globalCompositeOperation = 'lighter'; { const Lq = new Lote(); for (const [rr, aa] of [[22, 0.12], [15, 0.14], [9, 0.18]] as [number, number][]) for (let yy = -rr * 0.7; yy <= rr * 0.7; yy++) { const w = Math.round(rr * Math.sqrt(Math.max(0, 1 - (yy / (rr * 0.7)) ** 2))); if (w > 0) Lq.r(x - w, y + yy, w * 2, 1, '#ff8a1c', aa * a); } Lq.pinta(ctx, true); }
      ctx.globalCompositeOperation = 'source-over'; break; }
    case 'huella': { // la huella en el piso: la palma que humea (fuego) o el talón del milano (piedra)
      const a = Math.min(1, (1 - u) * 2.5), ang = f.ang ?? 0, pie = f.id === 'pie', calor = Math.max(0, 1 - t / 1.6);
      const s = hornea(`hu|${pie}|${Math.round(((ang % 6.2832) + 6.2832) % 6.2832 / 0.3927)}|${p.c}`, 90, 50, 45, 25, (Lq, cx, cy) => {
        const an = Math.round(((ang % 6.2832) + 6.2832) % 6.2832 / 0.3927) * 0.3927, ca = Math.cos(an), sa = Math.sin(an), W2 = (a2: number, b2: number): [number, number] => [cx + (a2 * ca - b2 * sa - (a2 * sa + b2 * ca)) * 16 * 0.5, cy + (a2 * ca - b2 * sa + (a2 * sa + b2 * ca)) * 8 * 0.5];
        if (pie) { for (let yy = -6; yy <= 6; yy++) for (let xx = -3; xx <= 3; xx++) { const d = (yy / 6) ** 2 + (xx / (yy < 0 ? 2.6 : 3.2)) ** 2; if (d > 1) continue; const [qx, qy] = W2(yy * 0.18, xx * 0.18); Lq.r(qx, qy, 2, 1, d > 0.7 ? p.o : '#0e0a06', 0.85); } }
        else { for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { if ((yy / 5) ** 2 + (xx / 4.6) ** 2 > 1) continue; const [qx, qy] = W2(yy * 0.1, xx * 0.1); Lq.r(qx, qy, 2, 1, '#120804', 0.85); }
          for (const [vs, ls] of [[-3.3, 6.6], [-1.1, 8.2], [1.1, 7.7], [3.3, 6], [-6, 4.5]] as [number, number][]) for (let k = 0; k < ls; k++) { const [qx, qy] = W2((4 + k) * 0.1, (vs + (vs === -6 ? -k * 0.5 : 0)) * 0.1); Lq.r(qx, qy, 2, 1, '#1a0a04', 0.9); } } });
      pegaL(ctx, s, px, py, a * 0.9);
      if (!pie && calor > 0.05) { const Lq = new Lote(); for (let i = 0; i < 10; i++) { const an = hsh(f.sem, i) * 6.28, rr = hsh(i, f.sem) * 0.4; Lq.r(px + Math.cos(an) * rx(rr), py + Math.sin(an) * ry(rr), 2, 1, i % 3 ? '#ff8a1c' : '#ffcc66', calor * (0.5 + 0.5 * Math.sin(t * 9 + i))); } Lq.pinta(ctx, true); }
      break; }
    case 'geiser': { // la columna de magma de la Rodilla: bocanadas de lava que suben, se abren arriba en lluvia y caen (sumada: es fuego)
      const a = Math.min(1, (1 - u) * 2.2), sube = Math.min(1, t / 0.18), h = Math.round(100 * f.s * sube * (u < 0.55 ? 1 : (1 - u) / 0.45)), paso = E.tactil ? 2 : 1;
      { const Lq = new Lote(); mancha(Lq, px, py, 0.7 * f.s, '#1a1612', a * 0.85, f.sem, 0.45); mancha(Lq, px, py - 1, 0.42 * f.s, '#5a1006', a * 0.9, f.sem + 1, 0.4); Lq.pinta(ctx); }
      for (let k = 0; k < h; k += paso) { const v = k / Math.max(1, h), bocan = 0.5 + 0.5 * Math.sin(k * 0.16 - t * 22), ww = Math.max(2, Math.round((6 + 4 * bocan) * f.s * (1 - v * 0.5))), dx = Math.round(Math.sin(k * 0.07 + t * 9) * 2 + Math.sin(k * 0.23 + f.sem) * 3 * v);
        if (v > 0.45 && bocan < 0.25 + v * 0.3) continue; L.r(px + dx - ww, py - k, ww * 2, paso, v < 0.2 ? '#a8200a' : bocan > 0.6 ? '#ff9a30' : '#e0500e', a * 0.9); if (ww > 4) L.r(px + dx - 2, py - k, 4, paso, bocan > 0.5 && v > 0.55 ? '#ffb040' : '#c85010', a * 0.7); }
      // la corona de arriba que se abre en gotas
      if (h > 30) for (let i = 0; i < 12; i++) { const an = hsh(f.sem, i) * 6.2832, rr = (4 + 26 * hsh(i, f.sem)) * Math.min(1, t / 0.5), gx = px + Math.cos(an) * rr, gy = py - h * (0.7 + 0.3 * hsh(i + 3, f.sem)) + Math.sin(an) * rr * 0.6 + t * t * 160; /* (gotas regadas, no en aro: el aro arriba se leía como una aureola) */ L.r(gx - 1, gy - 1, 3, 3, i % 3 ? '#ff8a1c' : '#ffcc66', a); }
      L.pinta(ctx, true); break; }
    case 'puno_dios': { // el puño enorme de luz que cae de lo alto sobre el blanco, se clava y se deshace hacia arriba
      const TC = 0.2, cae = Math.min(1, (t / TC) ** 1.6), z = (1 - cae) * 120 + f.z * 0.4, a = t < TC ? 0.85 : Math.max(0, 0.85 * (1 - (t - TC) / (f.d - TC))), y = py - z + (t > TC ? Math.round((t - TC) * 24) : 0), q = PAL.hondo;
      // (cae de verdad sobre el blanco desde 120 puntos, con su trayecto: una columna honda que lo sigue desde arriba; la de antes aparecía arriba de la pantalla como un ícono)
      if (conVivo()) { if (t < TC + 0.16) pilarDeLuz(ctx, px, y - 26, 8, 210, t, 'azul', (t < TC ? 1 : 1 - (t - TC) / 0.16) * 0.8); pegaL(ctx, spriteGira('puno', Math.PI / 2, 2.75, q, q.l, Math.floor(t * 20) % 5), px, y - 12, a * 1.1); break; }
      if (t < TC + 0.08) { const ar = t < TC ? 1 : 1 - (t - TC) / 0.08, top = py - 150 - f.z * 0.4; for (let i = -3; i <= 3; i++) { const xx = px + i * 4, y1 = y - 20 - Math.abs(i) * 3; for (let yy = Math.round(top); yy < y1; yy += 2) { const v = (yy - top) / Math.max(1, y1 - top); L.r(xx - 1, yy, 3, 2, q.o, ar * 0.5 * v); L.r(xx, yy, 1, 2, Math.abs(i) < 2 ? q.l : q.c, ar * 0.8 * v); } } L.pinta(ctx); }
      // las rayas de la caída
      
      L.pinta(ctx); // (el puño de perfil, con los nudillos abajo, de luz azul honda: el de frente de antes era un bloque que se leía como un ícono)
      pegaL(ctx, spriteGira('puno', Math.PI / 2, 2.3, q, q.l), px, y - 10, a);
      if (t >= TC && t < TC + 0.2) { aro(L, px, py, 1.4 + (t - TC) * 14, 3, q, 1 - (t - TC) / 0.2); aro(L, px, py, 0.8 + (t - TC) * 9, 2, PAL.oro, 1 - (t - TC) / 0.2); L.pinta(ctx); } break; }
    case 'arcos': { // los arcos que le corren por el cuerpo al blanco del Puño de rayo
      const m = f.m, [qx, qy] = m ? aP(m.x, m.y) : [px0, py0], x = Math.round(qx), al = m ? altoCuerpo(m) : 60, a = 1 - u, sem = f.sem + Math.floor(t * 24) * 13;
      for (let i = 0; i < 3; i++) { const y0 = Math.round(qy) - al * (0.2 + 0.25 * i), dx = 9 + 3 * i; rayoPx(L, x - dx, y0 - 4 * hsh(sem, i), x + dx, y0 + 6 * hsh(i, sem), sem + i, p, a * 0.9, 1); }
      L.pinta(ctx); break; }
    case 'remolino': if (conVivo()) { const [n, w] = f.r > 2.4 ? ['vortice_g', 80] : ['vortice_m', 40], e = f.r * 22.6 * (0.6 + 0.4 * Math.min(1, t / 0.16)) / (w as number); pintaFx(ctx, n as string, 'nieve', cuadroLazo(n as string, t * 1.4, f.sem % 32), px, py - (f.z ?? 0) * 0.5, { serie: parte === 2 ? 1 : 0, alfa: Math.min(1, (1 - u) * 2.2) * 0.9, esc: e > 0.85 && e < 1.2 ? 1 : e }); break; }
      { // el remolino: brazos en espiral por el piso (o en el aire, a la altura z) que giran y se abren
      const brazos = f.z ? 3 : 4, gir = t * 7, rr = f.r * (0.35 + 0.65 * Math.min(1, t / 0.25)), a = Math.min(1, (1 - u) * 2), y0 = py - (f.z ?? 0) * 0.6, paso = E.tactil ? 2 : 1;
      for (let b = 0; b < brazos; b++) for (let k = 0; k < 26; k += paso) { const v = k / 26, an = gir + (b / brazos) * 6.2832 + v * 3.2, rk = rr * (0.15 + 0.85 * v), x = Math.round(px + Math.cos(an) * rx(rk)), y = Math.round(y0 + Math.sin(an) * ry(rk) - (f.z ? 0 : v * 6 * f.s));
        if (parte === 1 && Math.sin(an) > 0) continue; if (parte === 2 && Math.sin(an) <= 0) continue;
        L.r(x - 1, y, 4, 2, p.o, a * 0.5 * (1 - v * 0.5)); L.r(x, y - 1, 3, 1, v > 0.7 ? p.l : p.c, a * (0.4 + 0.6 * v)); }
      L.pinta(ctx); break; }
    case 'cortina': case 'tifon': if (conVivo()) { // (23 dic) el viento de la simulación, con la nieve que arrastra; el tifón, dos: el que barre el piso y el de arriba, más angosto y al revés
      const tif = f.k === 'tifon', a0 = Math.min(1, t / 0.15) * Math.min(1, (f.d - t) / 0.35), nn = f.r > 2.4 ? 'vortice_g' : 'vortice_m', w = f.r > 2.4 ? 80 : 40, e = Math.max(0.8, f.r * 22.6 / w), se = parte === 2 ? 1 : 0; pintaFx(ctx, nn, 'nieve', cuadroLazo(nn, t * 1.25, 3), px, py, { serie: se, alfa: a0 * 0.92, esc: e < 1.25 ? 1 : e });
      if (tif) pintaFx(ctx, 'vortice_m', 'nieve', cuadroLazo('vortice_m', t * 1.6, 17), px, py - 44, { serie: se, alfa: a0 * 0.75, esc: 1, espejo: true }); break; }
      { // las bandas de viento que giran alrededor del héroe a varias alturas (la de adelante y la de atrás por separado)
      const tif = f.k === 'tifon', nb = tif ? 6 : 4, a0 = Math.min(1, t / 0.15) * Math.min(1, (f.d - t) / 0.35), paso = E.tactil ? 2 : 1;
      for (let b = 0; b < nb; b++) { const hz = (tif ? 12 : 16) + b * (tif ? 22 : 20) * (0.5 + 0.5 * Math.min(1, t / 0.4)), rr = f.r * (tif ? 0.5 + b * 0.22 : 0.7 + 0.12 * Math.sin(b)) * (0.6 + 0.4 * Math.min(1, t / 0.3)), gir = t * (tif ? 6 : 8) * (b % 2 ? -1 : 1) + b * 1.3;
        for (let k = 0; k < 30; k += paso) { const an = gir + (k / 30) * (tif ? 4.6 : 3.4), fr = Math.sin(an) > 0; if (parte === 1 && fr) continue; if (parte === 2 && !fr) continue;
          const x = Math.round(px + Math.cos(an) * rx(rr)), y = Math.round(py + Math.sin(an) * ry(rr) - hz), v = k / 30, aa = a0 * Math.sin(v * Math.PI) * (fr ? 0.95 : 0.6);
          L.r(x - 1, y + 1, 5, 2, p.o, aa * 0.55); L.r(x, y, 4, 2, v > 0.6 ? p.l : p.c, aa); if (tif && k % 6 === 0) L.r(x + 2, y - 2, 2, 2, '#c4dcee', aa); } }
      L.pinta(ctx); break; }
    case 'campana': { // la campana de luz del templo que baja sobre el héroe y lo envuelve (a media luz: se lo ve adentro), la viga que la golpea, el tañido
      const ap = Math.min(1, t / 0.12), a = Math.min(1, (f.d - t) / 0.45) * 0.36, golpe = t > 0.12 ? Math.max(0, 1 - (t - 0.12) / 0.35) : 0, temb = Math.round(Math.sin(t * 60) * 3 * golpe), y = py + 8 - (1 - ap) * 70;
      if (parte !== 2) {
        const vx = px + 50 - Math.round(Math.max(0, Math.cos(ap * Math.PI / 2)) * 30); for (let k = 0; k < 30; k++) { L.r(vx + k, y - 70, 1, 6, '#2a1a08', a * 1.6); L.r(vx + k, y - 70, 1, 2, '#8a6438', a * 1.6); } L.pinta(ctx);
        pegaL(ctx, spriteFrente('campana', 2.2, p, PAL.oro.e), px + temb, y, a * (1 + golpe * 0.4) * (conVivo() ? 1.7 : 1)); if (conVivo()) break;
        if (golpe > 0) { for (let k = 0; k < 3; k++) { const R0 = 50 + k * 18 + (1 - golpe) * 40; aro(L, px, y - 56, R0 / 22.6, 2, p, golpe * (1 - k * 0.25)); } L.pinta(ctx); } }
      break; }
    case 'loto': if (hayLoto()) { lotoDeLuz(ctx, px, py, f.r, RAMPA_M('loto', p) ?? 'oro', t, f.d, parte); break; } // (23 dic 2026: la flor entera, con el monje parado adentro, render/loto.ts)
      { const abre = Math.min(1, t / 0.45), a = Math.min(1, (1 - u) * 2.4); pegaL(ctx, lotoImg(f.r, abre, p), px, py, a * 0.95); break; }
    case 'tablillas': { // las ocho tablillas del mantra que suben del piso en corro, con su trazo encendido, y se hunden
      const n = 8; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + 0.2, sx = Math.cos(an) * rx(f.r), sy = Math.sin(an) * ry(f.r), fr = sy > 0; if (parte === 1 && fr) continue; if (parte === 2 && !fr) continue;
        const tt = t - i * 0.03, sube = Math.min(1, Math.max(0, tt) / 0.2), baja = f.d - t < 0.45 ? Math.max(0, (f.d - t) / 0.45) : 1, h = Math.round(sube * baja * 40) ; if (h <= 0) continue;
        const s = spriteFrente('tablilla', 1, f.p, t < 0.9 ? PAL.oro.l : PAL.oro.c), x = Math.round(px + sx), y = Math.round(py + sy);
        ctx.save(); ctx.beginPath(); ctx.rect(x - 14, y - h - 2, 28, h + 2); ctx.clip(); pegaL(ctx, s, x, y + (40 - h), fr ? 0.95 : 0.85); ctx.restore();
        if (sube < 1) { L.r(x - 6, y, 12, 2, PAL.piedra.l, 0.7); L.pinta(ctx); } }
      break; }
    case 'alas': { // las alas de la grulla que se abren detrás del héroe, baten una vez y se pliegan
      const ab = Math.min(1, t / 0.16), bat = Math.sin(Math.min(1, t / 0.5) * Math.PI), a = Math.min(1, (f.d - t) / 0.3) * 0.92, y = py - 30 + Math.round(bat * 10), esc = 0.5 + 0.8 * ab;
      if (conVivo()) { if (parte !== 2) { const e2 = 0.75 + 0.5 * Math.min(1, t / 0.14), al = t < 0.16 ? 0.5 - 0.9 * (t / 0.16) : t < 0.34 ? -0.4 + 1.1 * ((t - 0.16) / 0.18) : t < 0.5 ? 0.7 - 0.8 * ((t - 0.34) / 0.16) : -0.1 + 0.1 * Math.sin(t * 7), g0 = Math.round(al * 8) / 8, yy = py - 50 + 38 * e2; for (const es of [false, true]) pegaL(ctx, spriteFrente('ala', e2, p, p.l, es, -g0), px + (es ? -3 : 3), yy, a); } break; }
      if (parte !== 2) { pegaL(ctx, spriteFrente('ala', esc, p, p.l, false), px + 4, y, a); pegaL(ctx, spriteFrente('ala', esc, p, p.l, true), px - 4, y, a); }
      break; }
    case 'espiritu': { // el espíritu sentado en el loto que se eleva del héroe y se deshace arriba (de oro, a media luz)
      const sube = Math.min(1, t / f.d), z = 10 + 130 * (1 - (1 - sube) ** 2), a = Math.min(1, t / 0.2) * (sube < 0.7 ? 0.72 : 0.72 * (1 - sube) / 0.3);
      if (f.m?.c) { if (parte !== 2) { const zz = 150 * (1 - (1 - sube) ** 1.7), aa = Math.min(1, t / 0.12) * (sube < 0.6 ? 0.95 : 0.95 * (1 - sube) / 0.4); pilarDeLuz(ctx, px, py, 11, Math.min(230, zz + 90), t, 'oro', aa * 0.5); for (let i = 3; i >= 0; i--) { const q = Math.max(0, zz - i * 15 * (1 - sube * 0.6)); pegaL(ctx, f.m, px, py - q, aa * (i ? 0.34 - i * 0.07 : 1)); } } break; }
      if (parte !== 2) { pegaL(ctx, spriteFrente('espiritu', 2, p, PAL.jade.l), px, py - z, a); aro(L, px, py - z - 86, 0.6, 2, p, a * 0.9); L.pinta(ctx); }
      break; }
    case 'pilar': { // un pilar de luz de oro que baja (canto oscuro, cuerpo de oro, alma clara de un punto) y su sello en el piso
      const cae = Math.min(1, t / 0.1), a = Math.min(1, (1 - u) * 1.8), w = Math.round(5 * f.s * (1 - u * 0.5)), alto = Math.round(230 * cae); if (conVivo()) { pilarDeLuz(ctx, px, py, w + 1, alto + 20, t, 'oro', a); break; }
      for (let k = 0; k < alto; k += E.tactil ? 2 : 1) { const v = k / 230, aa = a * (1 - v * 0.6); L.r(px - w - 1, py - k, 1, 1, p.o, aa * 0.6); L.r(px + w, py - k, 1, 1, p.o, aa * 0.6); L.r(px - w, py - k, w * 2, 1, p.c, aa * 0.55); L.r(px, py - k, 1, 1, p.l, aa * 0.8); }
      anillo(L, px, py, 0.55 * f.s, 2, p.c, a * 0.8); L.pinta(ctx); break; }
    case 'sello': { // la palma de oro que queda estampada sobre el blanco un instante
      const a = Math.min(1, (1 - u) * 2.2), esc = conVivo() ? 1.15 + u * 0.5 : 1.4 + u * 0.4; pegaL(ctx, spriteGira('palma', f.ang ?? 0, esc, p, PAL.oro.l), px, py - f.z, a); break; }
    case 'tajoAire': { // la media luna del aire que corta (escarcha, navaja) sobre el blanco
      if (conVivo()) { pegaL(ctx, spriteGira('media', f.ang ?? 0, (1.5 + 1.3 * Math.sqrt(u)) * f.s, p, p.l, Math.floor(t * 20) % 4), px, py - f.z, Math.min(1, (1 - u) * 2)); break; }
      const ang = f.ang ?? 0, a = 1 - u, R0 = (14 + 10 * u) * f.s, y0 = py - f.z;
      for (let i = 0; i <= 18; i++) { const v = i / 18, an = ang - 1.1 + v * 2.2, x = Math.round(px + Math.cos(an) * R0), y = Math.round(y0 + Math.sin(an) * R0 * 0.55), w = Math.max(1, Math.round(3 * Math.sin(v * Math.PI) * f.s));
        L.r(x - 1, y - 1, w + 2, w + 1, p.o, a * 0.75); L.r(x, y - 1, w, w, v > 0.3 && v < 0.7 ? p.l : p.c, a); }
      L.pinta(ctx); break; }
    case 'zarpa': { // tres rayas de acero de las garras, paralelas, que se abren sobre el blanco
      const ang = f.ang ?? 0, ca = Math.cos(ang), sa = Math.sin(ang), a = 1 - u, l = Math.round(34 * f.s * Math.min(1, t / 0.05)), y0 = py - f.z;
      for (let r = -1; r <= 1; r++) for (let k = -l / 2; k < l / 2; k++) { const w = Math.abs(k) < l * 0.3 ? 3 : 2, x = Math.round(px + ca * k - sa * r * 6), y = Math.round(y0 + sa * k * 0.8 + ca * r * 6); L.r(x - 1, y, w + 2, 2, p.o, a * 0.8); L.r(x, y, w, 1, Math.abs(k) < l * 0.2 ? p.l : p.c, a); }
      L.pinta(ctx); break; }
    case 'raya': { // la cinta de viento (o la raya en el piso de la navaja) entre dos puntos
      const [qx, qy] = aP(f.x2!, f.y2!), a = Math.min(1, (1 - u) * 1.6), n = Math.max(2, Math.round(Math.hypot(qx - px, qy - py) / 2)), z = f.z ?? 0;
      for (let i = 0; i <= n; i++) { const v = i / n, x = Math.round(px + (qx - px) * v), y = Math.round(py + (qy - py) * v - z * Math.sin(v * Math.PI) * (f.id === 'piso' ? 0 : 1));
        if (f.id === 'piso') { L.r(x - 1, y + 1, 3, 1, p.o, a * 0.55); L.r(x, y, 2, 1, p.l, a * 0.6 * v); } else { L.r(x, y, 2, 1 + Math.round(f.s), v > 0.5 ? p.l : p.c, a * v * 0.8); } }
      L.pinta(ctx); break; }
    case 'estrella': { if (f.id === 'flash') { const a = (1 - u) * (u < 0.5 ? 1 : 0.6), r = Math.round((4 + 4 * u) * Math.min(1.35, f.s)), y0 = py - f.z; /* (tope: con los latidos del eco el disco lleno crecía a 37 puntos y se leía como un escudo) */ for (let yy = -r - 1; yy <= r + 1; yy++) { const w = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (yy / (r + 1.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, p.o, a * 0.8); } for (let yy = -r; yy <= r; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r + 0.5)) ** 2))); L.r(px - w, y0 + yy, w * 2, 1, Math.abs(yy) < r * 0.45 ? p.l : p.c, a); } const R2 = r * 2 + 6; L.r(px - R2, y0, R2 * 2, 1, p.l, a); L.r(px, y0 - R2, 1, R2 * 2, p.l, a); L.r(px - r - 3, y0 - r - 3, 2, 2, p.l, a * 0.8); L.r(px + r + 2, y0 + r + 2, 2, 2, p.l, a * 0.8); L.r(px + r + 2, y0 - r - 3, 2, 2, p.l, a * 0.8); L.r(px - r - 3, y0 + r + 2, 2, 2, p.l, a * 0.8); L.pinta(ctx); break; }
      const a = 1 - u, r = Math.round((6 + 8 * u) * f.s), y0 = py - f.z; L.r(px - r, y0, r * 2 + 1, 1, p.l, a); L.r(px, y0 - r, 1, r * 2 + 1, p.l, a); L.r(px - 2, y0 - 2, 5, 5, p.c, a * 0.8); L.pinta(ctx); break; }
    case 'escarcha': { // la escarcha en el piso: manchas claras de hielo con sus agujas, que se derriten
      if (hayHielo()) { escarchaPiso(ctx, px, py, f.r * 1.1, t, Math.min(1, (1 - u) * 2.4), f.sem); break; }
      const a = Math.min(1, (1 - u) * 2), r = f.r * Math.min(1, 0.4 + t / 0.2), W = Math.ceil(rx(r) * 2.2) + 8, H = Math.ceil(ry(r) * 2.2) + 8, rq = Math.round(r * 8) / 8;
      pegaL(ctx, hornea(`es|${rq}|${f.sem % 13}`, W, H, W / 2, H / 2, (Lq, cx, cy) => { mancha(Lq, cx, cy, rq, '#6a9cc0', 0.3, f.sem, 0.35); mancha(Lq, cx, cy, rq * 0.6, '#9ac4e0', 0.32, f.sem + 2, 0.4);
        for (let i = 0; i < 10; i++) { const an = hsh(f.sem, i) * 6.28, rr = rq * (0.4 + 0.6 * hsh(i, f.sem)); for (let k = 0; k < 6; k++) Lq.r(cx + Math.cos(an) * rx(rr) * (0.6 + k * 0.07), cy + Math.sin(an) * ry(rr) * (0.6 + k * 0.07), 1, 1, '#c4dcee', 0.9); } }), px, py, a * 0.85); break; }
    case 'cristales': { // el hielo que brota del piso: prismas finos con el canto de luz a la izquierda, el cuerpo oscuro alrededor; se hunden al final
      const crece = Math.min(1, t / 0.1) * (u > 0.75 ? (1 - u) / 0.25 : 1), a = Math.min(1, (1 - u) * 3), n = Math.round(f.r * (E.tactil ? 0.6 : 1)), pts: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832, rr = 0.15 + 0.55 * hsh(i, f.sem), sq = sitioFx(f.x, f.y, f.x + Math.cos(an) * rr * f.s, f.y + Math.sin(an) * rr * f.s); if (!sq) continue; const [qx, qy] = aP(sq[0], sq[1]); pts.push([Math.round(qx), Math.round(qy), Math.round((9 + 15 * hsh(i + 7, f.sem)) * f.s * crece), 1 + Math.round(2 * hsh(i + 3, f.sem))]); }
      pts.sort((A, B) => A[1] - B[1]);
      if (hayHielo()) { pts.forEach(([x, y, hk], i) => puaHielo(ctx, x, y, (12 + 17 * hsh(i + 7, f.sem)) * f.s, Math.max(-0.45, Math.min(0.45, (x - px) / 34)), i * 5 + f.sem, a, (hk > 0 ? crece : 0) * (t < 0.14 ? Math.min(1, t / 0.09) * (1 + 0.12 * Math.sin(t * 22)) : 1))); break; }
      for (const [x, y, hk, w] of pts) { if (hk < 2) continue; const inc = (x % 3) - 1;
        for (let yy = 0; yy <= hk; yy++) { const hw = Math.round(w * yy / hk), xx = x + Math.round(inc * (hk - yy) * 0.15), ry0 = y - hk + yy;
          L.r(xx - hw - 1, ry0 - (yy === 0 ? 1 : 0), hw * 2 + 3, 1, p.o, a * 0.85); if (hw > 0) L.r(xx - hw, ry0, hw, 1, p.l, a); L.r(xx, ry0, hw + 1, 1, yy > hk * 0.8 ? p.e : p.c, a); } }
      L.pinta(ctx); break; }
    case 'polvo': { // el polvo que rueda por el piso desde el golpe: bocanadas pardas que se abren
      const a = Math.min(1, t / 0.08) * (1 - u); for (let i = 0; i < Math.round(10 * KT()); i++) { const an = (i / 10) * 6.2832 + hsh(f.sem, i), rr = f.r * (0.3 + 0.8 * u) * (0.7 + 0.3 * hsh(i, 3)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 4 - u * 8, br = Math.round(4 + 6 * u);
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w, y + yy, w * 2, 1, yy < -br * 0.3 ? p.l : p.c, a * 0.4); } }
      L.pinta(ctx); break; }
  }
}
function dibPiezas(ctx: CanvasRenderingContext2D, aP: AP, lista: Pz[]) {
  const L = LA, Ls = new Lote(); for (const q of lista) { if (q.t < 0) continue; const [x0, y0] = aP(q.x, q.y), x = Math.round(x0), y = Math.round(y0 - q.z), u = q.t / q.d, a = Math.ceil((q.quieto ? Math.min(1, (q.d - q.t) * 1.5) : q.g <= 0 || q.mece ? Math.min(1, (1 - u) * 2) : 1) * 4) / 4;
    if (q.suma) { Ls.r(x, y, q.s, q.s, q.c, a); continue; }
    if (q.g <= 0) { L.r(x - 1, y, q.s + 2, q.s, '#140c06', a * 0.35); L.r(x, y - 1, q.s, q.s, q.c, a); continue; }
    if (q.s >= 4 && !(window as any).__cascoteCuadrado) { const s = q.s, g = q.hx ? 0 : Math.floor(q.vx * 7 + s) & 1; // (23 dic) el cascote con forma: las puntas comidas, la cara de luz arriba, la sombra abajo y un quiebre (era un cuadrito liso)
      L.r(x, y - 2, s - 1, s + 2, '#120c08', a * 0.85); L.r(x - 1, y - 1, s + 2, s, '#120c08', a * 0.85); L.r(x + (g ? 1 : 0), y - 1, s - 1, s, q.c, a); L.r(x, y, s, s - 2, q.c, a); L.r(x + (g ? 1 : 0), y - 1, s - 2, 1, '#e4d4b0', a * 0.9); L.r(x + 1, y + s - 2, s - 1, 1, '#4a3c2a', a * 0.85); L.r(x + s - 1, y, 1, s - 2, '#5e4e38', a * 0.8); L.r(x + 1 + g, y + 1, 1, 2, '#5e4e38', a * 0.7); continue; }
    L.r(x - 1, y - 1, q.s + 2, q.s + 1, '#120c08', a * 0.8); L.r(x, y - 1, q.s, q.s, q.c, a); }
  L.pinta(ctx); Ls.pinta(ctx, true);
}

// ---------------------------------------------------------------- los proyectiles: el puño de viento, las medias lunas, la navaja, las palmas y la lanza
/** Si el proyectil es del monje y lo dibuja este módulo. */
export function proyMonje(p: any): boolean { return !!p?.deHeroe && PROY_M.has(p.hab?.id) && monjeVivo(); }
export function proyectilMonje(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  if (!proyMonje(p)) return false;
  const id = p.hab.id, sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, ang = Math.atan2(sy, sx), z = modoB() ? 40 : 32, y = Math.round(py - z), x = Math.round(px), nace = Math.min(1, p.t / 0.06), L = LA;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  if (id === 'puno_vendaval') { // el puño de viento helado: el puño claro a media luz, tres remolinos que lo envuelven y las rayas de detrás
    for (let i = 0; i < 3; i++) { const g0 = p.t * 18 + i * 2.1; for (let k = 0; k < 14; k++) { const an = g0 + k * 0.45, r = 11 + i * 3, lx = -6 - k * 1.6, ly = Math.cos(an) * r, xx = Math.round(x + ca * lx - sa * ly * 0.8), yy = Math.round(y + sa * lx + ca * ly * 0.8); L.r(xx, yy, 2, 1, k < 3 ? PAL.viento.l : PAL.frio.c, (0.8 - k * 0.07) * nace); } }
    for (let k = 0; k < 7; k++) L.r(Math.round(x - ca * (14 + k * 4) + sa * ((k % 3) - 1) * 5), Math.round(y - sa * (14 + k * 4) - ca * ((k % 3) - 1) * 5), 3, 1, PAL.viento.l, (0.6 - k * 0.07) * nace);
    L.pinta(ctx); pega(ctx, spriteGira('puno', ang, 1.75, PAL.frio, PAL.viento.l), x, y, 0.92 * nace); }
  else if (id === 'ola_escarcha') { for (let k = 1; k < 8; k++) L.r(Math.round(x - ca * k * 3), Math.round(y - sa * k * 3), 2, 1, k < 3 ? PAL.frio.l : PAL.frio.c, (0.7 - k * 0.08) * nace); L.pinta(ctx); pega(ctx, spriteGira('media', ang, 2.1, PAL.frio, PAL.frio.l), x, y, nace); }
  else if (id === 'navaja_viento') { for (let k = 1; k < 14; k++) L.r(Math.round(x - ca * k * 3), Math.round(y - sa * k * 3), 2, 1, k < 4 ? PAL.viento.l : PAL.viento.c, (0.6 - k * 0.04) * nace); L.pinta(ctx); pega(ctx, spriteGira('navaja', ang, 1.8, PAL.viento, PAL.viento.l), x, y, nace); }
  else if (id === 'mil_palmas') { // la palma de oro: su aire encendido apenas, la estela de motas y la palma
    for (let k = 1; k < 7; k++) L.r(Math.round(x - ca * k * 3.5 + Math.sin(k + p.t * 20)), Math.round(y - sa * k * 3.5), 2, 2, k < 3 ? PAL.oro.l : PAL.oro.c, (0.7 - k * 0.09) * nace); L.pinta(ctx);
    for (const [rr, aa] of [[11, 0.08], [7, 0.1]] as [number, number][]) for (let yy = -rr * 0.6; yy <= rr * 0.6; yy++) { const w = Math.round(rr * Math.sqrt(Math.max(0, 1 - (yy / (rr * 0.6)) ** 2))); if (w > 0) L.r(x - w, y + yy, w * 2, 1, '#ffc860', aa * nace); } L.pinta(ctx, true);
    pega(ctx, spriteGira('palma', ang, 1.65, PAL.oro, PAL.jade.l), x, y, nace); }
  else { // la lanza del espíritu: la estela de oro y jade y la lanza
    for (let k = 1; k < 12; k++) L.r(Math.round(x - ca * (20 + k * 2.6)), Math.round(y - sa * (20 + k * 2.6) + Math.sin(k * 1.3 + p.t * 30)), 2, 1, k % 3 ? PAL.oro.c : PAL.jade.l, (0.75 - k * 0.06) * nace); L.pinta(ctx);
    pega(ctx, spriteGira('lanza', ang, 2.1, PAL.oro, PAL.jade.l), x, y, nace); }
  ctx.restore(); return true;
}

/** Todo lo del monje en el orden del mundo. */
export function itemsMonje(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!monjeVivo()) return [];
  const out: Item[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const fxp = f.x + f.y;
    // (lo que rodea al héroe: la parte de atrás antes que él, la de adelante después)
    if (f.k === 'remolino' || f.k === 'cortina' || f.k === 'tifon' || f.k === 'tablillas' || (f.k === 'loto' && hayLoto())) { const rr = f.r ?? 1.2; out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: rr, lado: -1 }, prof: fxp - 0.05, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: rr, lado: 1 }, prof: fxp + 0.9, draw: () => dibFx(ctx, f, aP, j, 2) }); continue; }
    if (f.k === 'campana' || f.k === 'alas' || f.k === 'espiritu') { out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, ...(f.k === 'campana' ? { rodea: { r: f.r ?? 1.1, lado: 1 } } : {}), prof: fxp + (f.k === 'campana' ? 0.9 : -0.04), draw: () => dibFx(ctx, f, aP, j, 1) }); continue; }
    const plano = f.k === 'quemado' || f.k === 'grietas' || f.k === 'onda' || f.k === 'mandala' || f.k === 'huella' || f.k === 'loto' || f.k === 'escarcha' || (f.k === 'raya' && f.id === 'piso');
    out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + fxp + (f.k === 'quemado' ? 0.4 : f.k === 'mandala' || f.k === 'loto' ? 0.45 : 0.5) : fxp + (f.k === 'impacto' || f.k === 'choque' || f.k === 'fantasma' || f.k === 'zarpa' || f.k === 'tajoAire' || f.k === 'sello' || f.k === 'eco' || f.k === 'estrella' || f.k === 'arcos' ? 1.2 : f.k === 'rayo' ? 1.3 : f.k === 'dragon' || f.k === 'raya' ? 0.9 : 0.1), draw: () => dibFx(ctx, f, aP, j) });
  }
  // las mejoras que duran: la cortina gira, el tifón ruge, el loto queda bajo los pies
  if (mio()) { const h = j.heroe as any, b = h.buffs ?? {}, hp = h.x + h.y;
    if (b.cortina_viento && b.cortina_viento.t < 9000) { const f: Fx = { k: 'cortina', x: h.x, y: h.y, z: 0, t: 0.5 + (j.t % 1000), d: 1e9, s: 1, r: 1.05, sem: 1, p: PAL.viento }; out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: f.r, lado: -1 }, prof: hp - 0.05, draw: () => { ctx.save(); ctx.globalAlpha = 0.55; dibFx(ctx, f, aP, j, 1); ctx.restore(); } }); out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: f.r, lado: 1 }, prof: hp + 0.9, draw: () => { ctx.save(); ctx.globalAlpha = 0.45; dibFx(ctx, f, aP, j, 2); ctx.restore(); } }); }
    if (h.huracan > 0) { const f: Fx = { k: 'tifon', x: h.x, y: h.y, z: 0, t: 0.5 + (j.t % 1000), d: 1e9, s: 1, r: (HAB.get('ojo_tifon')?.radio ?? 5) * 0.75, sem: 2, p: PAL.frio }; out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: f.r, lado: -1 }, prof: hp - 0.05, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'monje', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: f.r, lado: 1 }, prof: hp + 0.9, draw: () => { ctx.save(); ctx.globalAlpha = 0.6; dibFx(ctx, f, aP, j, 2); ctx.restore(); } }); }
    if (b.loto_dorado && b.loto_dorado.t < 9000) out.push({ prof: -1e6 + hp + 0.44, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; if (hayLoto()) lotoDeLuz(ctx, x0, y0, 0.75, 'oro', 1 + (j.t % 100), 1e9, 0, 0.4 + 0.08 * Math.sin(j.t * 3)); else pegaL(ctx, lotoImg(0.9, 1, PAL.oro), Math.round(x0), Math.round(y0), 0.45 + 0.1 * Math.sin(j.t * 3)); ctx.restore(); } });
    if (b.mantra_piedra && b.mantra_piedra.t < 9000) out.push({ prof: -1e6 + hp + 0.43, draw: () => { const [x0, y0] = aP(h.x, h.y); ctx.save(); ctx.imageSmoothingEnabled = false; pegaL(ctx, hornea('mant', 70, 34, 35, 17, (L, cx, cy) => { anillo(L, cx, cy, 1.25, 2, PAL.piedra.o, 0.7, 1); for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + 0.2; L.r(cx + Math.cos(an) * rx(1.25) - 2, cy + Math.sin(an) * ry(1.25) - 1, 4, 2, PAL.piedra.c, 0.9); L.r(cx + Math.cos(an) * rx(1.25) - 1, cy + Math.sin(an) * ry(1.25) - 2, 2, 1, PAL.oro.c, 0.8); } }), Math.round(x0), Math.round(y0), 0.6); ctx.restore(); } });
  }
  // las piezas en franjas de media casilla
  if (pzs.length) { const cub = new Map<number, Pz[]>(), fino = !poderesEncima(); // (6 dic: con `fino`, cubetas de media casilla y a lo ancho, cada una con su ancla: bajo_lo_alto.ts)
    for (const q of pzs) { if (q.t < 0) continue; const k = fino ? Math.round((q.x + q.y) * 2) * 1000 + Math.round((q.x - q.y) * 0.4) : Math.round(q.x + q.y); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
    for (const [k, v] of cub) out.push({ ...(fino ? { ax: v[0].x, ay: v[0].y, prof: Math.round((v[0].x + v[0].y) * 2) / 2 + 0.15 } : { prof: k + 0.15 }), draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; dibPiezas(ctx, aP, v); ctx.restore(); } }); }
  const w = window as any; if (w.__medirMonje) { w.__monjeMs ??= { ms: 0, cuadros: 0 }; w.__monjeMs.cuadros++; for (const it of out) { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); w.__monjeMs.ms += performance.now() - t0; }; } }
  return out;
}

/** Las luces del monje: contenidas (el rayo, el eco, el oro, el jade); las del fuego enteras. */
export function lucesMonje(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!monjeVivo()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'rayo') { const [qx, qy] = aP(f.x2!, f.y2!); out.push({ x: qx, y: qy, h: 10, r: 60 * f.s, c: f.p.rgb, k: (f.p === PAL.eco ? 0.18 : 0.4) * (1 - u) }); } /* (la nova del eco son diez rayos: su luz junta lavaba al héroe) */
    else if (f.k === 'mandala' && f.t < 0.8) out.push({ x: px, y: py, h: 8, r: 40 + f.r * 22, c: f.p.rgb, k: 0.4 * (1 - f.t / 0.8) });
    else if (f.k === 'dragon') { const [qx, qy] = aP(f.x2!, f.y2!), e = Math.min(1, f.t / (f.d * 0.7)); out.push({ x: px + (qx - px) * e, y: py + (qy - py) * e, h: f.z, r: 100, c: PAL.fuego.rgb, k: 0.4 * (1 - u * 0.6) }); /* (contenida: sobre el fuego de siempre lo quemaba a blanco) */ }
    else if (f.k === 'geiser') out.push({ x: px, y: py, h: 50, r: 120, c: PAL.fuego.rgb, k: 0.45 * (1 - u * 0.5) });
    else if (f.k === 'puno_dios' && f.t < 0.4) out.push({ x: px, y: py, h: 40, r: 120, c: PAL.rayo.rgb, k: 0.5 * (1 - f.t / 0.4) });
    else if (f.k === 'campana' && f.t < 0.6) out.push({ x: px, y: py, h: 90, r: 90, c: PAL.oro.rgb, k: 0.35 * (1 - f.t / 0.6) });
    else if (f.k === 'loto' && f.t < 1) out.push({ x: px, y: py, h: 6, r: 60 + f.r * 15, c: f.p.rgb, k: 0.3 * (1 - f.t) });
    else if (f.k === 'pilar') out.push({ x: px, y: py, h: 60, r: 70, c: PAL.oro.rgb, k: 0.3 * (1 - u) });
    else if (f.k === 'espiritu') out.push({ x: px, y: py, h: 80 + f.t * 50, r: 80, c: PAL.oro.rgb, k: 0.25 * (1 - u) });
    else if (f.k === 'eco' && f.t < 0.4) out.push({ x: px, y: py, h: f.z, r: 70, c: PAL.eco.rgb, k: 0.3 * (1 - f.t / 0.4) });
    else if (f.k === 'remolino' && !f.z) out.push({ x: px, y: py, h: 10, r: 40 + f.r * 15, c: f.p.rgb, k: 0.22 * (1 - u) });
  }
  for (const p of j.proyectiles as any[]) { if (!proyMonje(p)) continue; const [px, py] = aP(p.x, p.y), oro = p.hab.id === 'mil_palmas' || p.hab.id === 'lanza_espiritu'; out.push({ x: px, y: py, h: 36, r: oro ? 40 : 34, c: oro ? PAL.oro.rgb : PAL.frio.rgb, k: oro ? 0.28 : 0.22 }); }
  return out.slice(0, 16);
}
// (para las pruebas: poner cosas sueltas a mano)
void cortinaEn; void hayAire; void hayCorona;
(window as any).__monjePrueba = { fx, remate, impacto, PAL, spriteGira, spriteFrente };
void mezcla;
