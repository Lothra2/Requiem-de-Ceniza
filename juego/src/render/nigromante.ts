// Los poderes del nigromante rehechos (5 dic 2026, en el modo B). Como los del templario (render/templario.ts) y los de la arcanista
// (render/arcanista.ts): cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color y el filo
// claro), lo que queda en el piso un rato y su luz en luces.ts. Tres materias:
// - Hueso: la pica de osario con sus nudos y su punta con barbas, los dientes que giran, las vértebras que buscan con su estela de
//   almas; al pegar, astillas que saltan y quedan clavadas en el piso; púas de hueso que brotan en corro, se quedan y se hunden; la
//   jaula de costillas que sale del piso y se cierra sobre cada blanco; el corro de picas del Lamento.
// - Muerte: el muerto que revienta en carne oscura con su cráneo que salta, el charco y la grieta roja; las almas que vuelven; el
//   hoyo que se abre en el piso, la tierra que salta, la mano de hueso que asoma y el siervo que sube con peso (al terminar, el golpe
//   sordo y el polvo); el coloso de sangre que brota de un charco en chorros; la Legión de hoyos de brasa en corro.
// - Maldición: cada una con su sello en el piso (la herida abierta, la mano marchita, la espiral del pavor, las gotas que beben, el
//   vidrio que se raja, el reloj, la podredumbre, el cráneo de la condena) y una marca oscura con su forma sobre cada maldito mientras
//   dura (el humo morado de siempre no va: cada una se distingue).
// Además: los cadáveres que se pueden usar se leen en el piso (un charco de sombra con el canto de hueso y un alma que sube), y el
// golpe con el cetro suelta astillas y un alma. `__nigromanteVieja` vuelve a todo lo de antes. Solo es dibujo: daño, alcance, tiempos
// y la partida no cambian.
import { colorDePaletas, fluidoDe, regadosFx } from './llamas';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { cajasDe, type Caja, poderesEncima, cubetasPts } from './bajo_lo_alto';
import { Lote, aro, grietasDe, pintaGrietas, pega, mezcla, pintaMat, type Pal, type Grieta } from './templario';
import { HABILIDADES } from '../datos/clases';
import { vivo3b } from './poderes3b';
import { conFormaLuz, glifoDeLuz, calaveraDeLuz } from './forma_luz';
import { hayRaices, raizViva } from './raices';
import { hayPilaresDeSello, selloVivo } from './sello_vivo';
import { hayChorro, chorroVivo } from './chorro';
import { hayBestias, colmilloDeLuz } from './bestias_luz';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('nigromante'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const nigromanteVivo = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__nigromanteVieja; };
const HABS_N = new Set(['lanza_hueso', 'armadura_hueso', 'dientes_tumba', 'explosion_cadaver', 'jaula_costillas', 'espiral_huesos', 'cosecha_osario', 'lamento_osario',
  'alzar_esqueleto', 'festin_tumba', 'sabueso_osario', 'mago_hueso', 'golem_sangre', 'marcha_fosa', 'ofrenda', 'legion_ceniza',
  'amplificar', 'toque_putrido', 'debilidad', 'terror', 'sifon_vida', 'huesos_vidrio', 'decrepitud', 'condena_osario']);
export const esNigromante = (hab: string | undefined) => !!hab && HABS_N.has(hab);
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
export const heroeNigromante = () => nigromanteVivo() && jRef?.heroe?.d?.clase === 'nigromante';
const mio = () => jRef?.heroe?.d?.clase === 'nigromante';

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
// (ningún color pasa de 222 en su canal más bajo: el hueso se lee claro sin contar como blanco)
const PAL: Record<string, Pal> = {
  hueso: { o: '#241c12', c: '#cdbf9c', l: '#ece0c0', e: '#8a7c5e', rgb: [210, 190, 150] },
  alma: { o: '#12081e', c: '#8a52d4', l: '#c8a4ee', e: '#4a2a86', rgb: [150, 90, 230] },
  sangre: { o: '#160204', c: '#9a0c14', l: '#de4434', e: '#560608', rgb: [220, 40, 30] },
  carne: { o: '#1a0606', c: '#6a1a16', l: '#b04a36', e: '#3a0a0a', rgb: [200, 60, 40] },
  tierra: { o: '#120c08', c: '#4a3626', l: '#7a6248', e: '#2a1e14', rgb: [120, 90, 60] },
  brasa: { o: '#1a0a06', c: '#c04a14', l: '#ffb060', e: '#5a1a0a', rgb: [255, 120, 40] },
  // las maldiciones
  amplificar: { o: '#1a0206', c: '#b81830', l: '#ee6a6a', e: '#5a0612', rgb: [220, 40, 60] },
  toque_putrido: { o: '#0c1404', c: '#5e9426', l: '#b4d85a', e: '#2e4a10', rgb: [120, 200, 60] },
  debilidad: { o: '#14061e', c: '#8a3cb0', l: '#c890e0', e: '#4a1a66', rgb: [160, 80, 220] },
  terror: { o: '#08041a', c: '#4a2aa8', l: '#9a84e8', e: '#24126a', rgb: [100, 70, 230] },
  sifon_vida: { o: '#18020c', c: '#a8183e', l: '#e65a7a', e: '#5a0620', rgb: [220, 40, 90] },
  huesos_vidrio: { o: '#141a2a', c: '#9eacd0', l: '#d4dcf2', e: '#56628c', rgb: [170, 190, 240] },
  decrepitud: { o: '#140e06', c: '#9a7c46', l: '#d8be84', e: '#4a3818', rgb: [200, 160, 90] },
  condena_osario: { o: '#0a0410', c: '#4a2a5e', l: '#cdbf9c', e: '#24123a', rgb: [140, 90, 200] },
  jaula_costillas: { o: '#241c12', c: '#cdbf9c', l: '#ece0c0', e: '#8a7c5e', rgb: [210, 190, 150] },
};
const C_HUESO = ['#ece0c0', '#cdbf9c', '#a89a78', '#8a7c5e'], C_TIERRA = ['#4a3626', '#6a5038', '#2e2216', '#7a6248'], C_SANGRE = ['#9a0c14', '#6a0a0e', '#c42a22', '#3a0406'];
const LA = new Lote();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const rx = (r: number) => r * 22.6, ry = (r: number) => r * 11.3;
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));

// ---------------------------------------------------------------- formas de pixel que giran (armadas una vez por rumbo y tamaño)
// 0 nada, 1 cuerpo oscuro, 2 color, 3 filo claro, 4 el alma (la vena morada), 5 el color en sombra
type FnForma = (u: number, v: number) => number;
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // la pica de osario: la epífisis atrás (el nudo del hueso), el asta con un nudo a media vara, la vena de alma y la punta astillada con barbas
  pica: { R: 26, f: (u, v) => { const a = Math.abs(v);
    let hw: number;
    if (u > 10) hw = Math.max(0, (23 - u) * 0.36) + (u < 13.5 ? 1.6 : 0); else if (u > -14) hw = 1.7 + (Math.abs(u + 1) < 2 ? 1.1 * (1 - Math.abs(u + 1) / 2) : 0); else hw = u > -19 ? 2.6 + Math.sin((u + 19) / 5 * Math.PI) * 0.9 : 0;
    if (a > hw) return 0;
    if (u < -14 && Math.abs(v) < 0.8 && u > -18) return 1; // (el hueco de la médula en el nudo)
    if (u > -12 && u < 9 && Math.abs(v + 0.2) < 0.55) return 4;
    if (a > hw - 0.9) return v < 0 ? 3 : 5; return v < 0 ? 2 : (hsh(Math.floor(u / 2), 3) > 0.6 ? 5 : 2); } },
  // el diente: curvo, la raíz oscura y la punta clara
  diente: { R: 11, f: (u, v) => { const vc = v - 0.06 * (u + 4) * (u + 4) * 0.25, a = Math.abs(vc); if (u < -6 || u > 8) return 0; const hw = u < -3 ? 2.2 : (8 - u) * 0.2;
    if (a > hw) return 0; if (u < -4) return 1; if (a > hw - 0.7) return vc < 0 ? 3 : 5; return u > 4 ? 3 : 2; } },
  // la vértebra: el cuerpo redondo, el canal oscuro, las apófisis a los lados y la espina atrás
  vertebra: { R: 12, f: (u, v) => { const d = Math.hypot(u, v); if (d < 1.3) return 1; if (d < 4) return d > 3.2 ? (v < 0 ? 3 : 5) : 2;
    if (Math.abs(u) < 1.2 && Math.abs(v) < 7.5) return Math.abs(v) > 6.5 ? 3 : 2; if (u < 0 && u > -8 && Math.abs(v) < 1.2 - (-u) * 0.08) return u < -6.5 ? 3 : 5; return 0; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = PAL.alma.c) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s;
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
// las marcas de cada maldición (de frente, sobre la cabeza del maldito): 1 hondo, 2 color, 3 filo, 4 lo que brilla, 5 sombra
const GLIFO: Record<string, string[]> = {
  // Carne abierta: la herida abierta como un ojo, con la carne viva adentro
  amplificar: ['...222...', '.2233322.', '233111332', '231444132', '233111332', '.2255522.', '...555...'],
  // Toque pútrido: el hongo de la podredumbre que gotea
  toque_putrido: ['..22222..', '.2233322.', '223222322', '.2522252.', '...252...', '...242...', '...2.2...', '....4....'],
  // Mano marchita: la mano seca con los dedos abiertos
  debilidad: ['.3.3.3...', '.2.2.2.3.', '.2.2.2.2.', '.222222.2', '.22222222', '..222225.', '..25555..', '...555...'],
  // Pavor: la cara que grita con la boca abierta
  terror: ['..2222..', '.233332.', '23133132', '23333332', '.231132.', '.231132.', '..2112..', '...22...'],
  // Sifón de vida: la gota que se bebe hacia adentro
  sifon_vida: ['....3....', '...232...', '..22322..', '.2224222.', '.2224222.', '.2522252.', '..25552..', '...555...'],
  // Huesos de vidrio: la esquirla rajada
  huesos_vidrio: ['....3....', '...323...', '..32123..', '.3221223.', '..22125..', '...215...', '....5....'],
  // Peso de los siglos: el reloj de arena
  decrepitud: ['3333333', '.25552.', '..252..', '...2...', '..242..', '.24442.', '3333333'],
  // Condena del osario: el cráneo con la corona de púas
  condena_osario: ['..3.3.3..', '.3333333.', '333333333', '331333133', '331333133', '333313333', '.3333333.', '.3.3.3.3.'],
};
/** (23 dic 2026) La llama de cada maldición (las rampas de render/forma_luz.ts): el sello que arde en el piso, la marca sobre el maldito y la calavera. */
const RAMPA_MAL: Record<string, string> = { amplificar: 'sangre', sifon_vida: 'sangre', toque_putrido: 'verde', debilidad: 'violeta', condena_osario: 'violeta', terror: 'espectro', huesos_vidrio: 'hielo', decrepitud: 'oro', legion: 'fuego' };
const glifos = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function glifoImg(id: string, esc: number) {
  const k = `${id}|${esc}`; let s = glifos.get(k); if (s) return s;
  const g = GLIFO[id]; if (!g) return null; const gw = Math.max(...g.map((r) => r.length)), gh = g.length, W = gw * esc + 2, H = gh * esc + 2, mat = new Uint8Array(W * H);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const ch = g[y][x]; if (!ch || ch === '.') continue; for (let yy = 0; yy < esc; yy++) for (let xx = 0; xx < esc; xx++) mat[(1 + y * esc + yy) * W + 1 + x * esc + xx] = +ch; }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const p = PAL[id] ?? PAL.alma;
  pintaMat(c.getContext('2d')!, mat, W, H, p, id === 'condena_osario' ? PAL.alma.l : p.l); s = { c, ox: W / 2, oy: H }; glifos.set(k, s); return s;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'puas' | 'astillasPiso' | 'jaula' | 'hoyo' | 'mano' | 'sigilo' | 'reventon' | 'charco' | 'grietas' | 'onda' | 'hilo' | 'humo' | 'craneo' | 'geiser' | 'alma' | 'cae' | 'tajoHueso' | 'velo' | 'glifo' | 'corte' | 'rayas' | 'animas';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; g?: Grieta[]; m?: any; pts?: number[][]; hecho?: boolean; id?: string; ang?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 70 : 140);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { hueso: 'ceniza', alma: 'sombra', sangre: 'sangre', carne: 'sangre', tierra: 'tierra', brasa: 'fuego', putrido: 'veneno', vida: 'sangre', terror: 'sombra', debilidad: 'sombra', osario: 'sombra', costillas: 'ceniza', vidrio: 'nieve' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if ((o as any).pts && (o.k as string === 'llamas' || o.k as string === 'cristales' || o.k as string === 'puas')) (o as any).pts = regadosFx(o.x, o.y, (o as any).pts); if (fluidoDe(o as any, fluido((o as any).p ?? PAL.hueso))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.hueso, ...o } as Fx; fxs.push(f); return f; }
// las piezas sueltas (hueso, tierra, sangre, dientes): no se suman, caen y rebotan; algunas quedan en el piso un rato
interface Pz { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; c: string; s: number; g: number; piso?: number; quieto?: boolean; alma?: boolean; hx?: number; hy?: number }
const pzs: Pz[] = [];
const topePz = () => (E.tactil ? 80 : 160);
function piezas(x: number, y: number, z: number, n: number, cs: string[], v0: number, v1: number, ux = 0, uy = 0, abre = 6.3, sube = 120, d0 = 0.5, d1 = 1.1, s = 2, piso = 0) {
  const base = Math.atan2(uy, ux); n = Math.round(n * KT());
  for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = (ux || uy) ? base + (R() - 0.5) * abre : R() * 6.2832, v = rnd(v0, v1);
    pzs.push({ x, y, z: z + rnd(-3, 3), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(sube * 0.3, sube), t: 0, d: rnd(d0, d1), c: cs[Math.floor(R() * cs.length)], s: R() < 0.3 ? s + 1 : s, g: 420, piso }); }
}
/** Almas: motas moradas que suben despacio y, con `hacia`, vuelven al héroe. */
function almas(x: number, y: number, z: number, n: number, vuelve = false) {
  n = Math.round(n * KT()); for (let i = 0; i < n && pzs.length < topePz(); i++) { const an = R() * 6.2832, v = rnd(0.2, 0.9);
    pzs.push({ x: x + Math.cos(an) * 0.2, y: y + Math.sin(an) * 0.2, z: z + rnd(-4, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: rnd(14, 40), t: -i * 0.02, d: vuelve ? rnd(0.8, 1.1) : rnd(0.7, 1.3), c: i % 3 ? PAL.alma.c : PAL.alma.l, s: 2, g: -10, alma: true, hx: vuelve ? 1 : 0 }); }
}
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; pzs.length = 0; marcas.clear(); invVistos = new WeakSet(); golpeoAnt = false; });
(window as any).__nigromanteFx = fxs;
function son(id: string, x: number, y: number, vol: number, tono?: number) {
  const h = jRef?.heroe; let pan = 0, d = 0; if (h) { pan = Math.max(-1, Math.min(1, ((x - y) - (h.x - h.y)) / 14)); d = Math.max(0, Math.min(1, Math.hypot(x - h.x, y - h.y) / 22)); }
  try { Sonido.efecto(id, { pan, dist: d, vol, tono }); } catch { /* sin audio */ }
}
const sacude = (v: number) => { if (jRef) jRef.sacudida = Math.max(jRef.sacudida, v); };
const golpeHecho = new Map<string, number>();
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); if (golpeHecho.size > 300) golpeHecho.clear(); return true; }
/** Púas de hueso en corro (o regadas): cada una [dx, dy, alto, retraso, inclina]. */
function corroPuas(n: number, r0: number, r1: number, alto: number, retraso = 0, por = 0, haciaAfuera = true) {
  const pts: number[][] = []; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.5, rr = rnd(r0, r1); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, alto * rnd(0.55, 1.15), retraso + por * (rr / Math.max(0.01, r1)), haciaAfuera ? (Math.cos(an) - Math.sin(an)) * 0.18 : rnd(-0.2, 0.2)]); }
  return pts;
}
function puasEn(x: number, y: number, n: number, r0: number, r1: number, alto: number, d: number, retraso = 0, por = 0) { fx({ k: 'puas', x, y, d, r: r1, pts: corroPuas(Math.round(n * (E.tactil ? 0.6 : 1)), r0, r1, alto, retraso, por) }); }
function astillasPiso(x: number, y: number, n: number, r: number, d = 3, ux = 0, uy = 0) {
  const pts: number[][] = []; for (let i = 0; i < Math.round(n * KT()); i++) { const an = (ux || uy) ? Math.atan2(uy, ux) + rnd(-0.9, 0.9) : R() * 6.2832, rr = Math.sqrt(R()) * r; pts.push([Math.cos(an) * rr, Math.sin(an) * rr, R() * 6.28, rnd(3, 7)]); }
  fx({ k: 'astillasPiso', x, y, d, r, pts });
}

// ---------------------------------------------------------------- recetas: cada poder
/** Un muerto que revienta (Estallido fúnebre, Cosecha, Ofrenda): carne oscura, el cráneo que salta, el corro de púas, el charco, la grieta. */
function reventar(x: number, y: number, s: number, ofrenda = false) {
  const p = ofrenda ? PAL.alma : PAL.carne;
  fx({ k: 'reventon', x, y, z: 14, d: 0.42, s, p });
  fx({ k: 'onda', x, y, d: 0.42, r: 1.6 * s, p: ofrenda ? PAL.alma : PAL.sangre });
  if (!ofrenda) fx({ k: 'charco', x, y, d: 6, r: 0.75 * s, p: PAL.sangre });
  fx({ k: 'grietas', x, y, d: 2.4, g: grietasDe(6, 1.3 * s, Math.floor(R() * 1e6)), p: ofrenda ? PAL.alma : PAL.sangre });
  puasEn(x, y, 9, 0.35 * s, 1.15 * s, 30 * s, 1.6, 0.03, 0.12);
  piezas(x, y, 14, 12, C_HUESO, 1.5, 4.5, 0, 0, 6.3, 160, 0.6, 1.2, 2, 0.35);
  if (!ofrenda) piezas(x, y, 12, 10, C_SANGRE, 1.2, 4, 0, 0, 6.3, 120, 0.5, 1, 2, 0.4);
  else almas(x, y, 14, 12);
  fx({ k: 'craneo', x, y, z: 16, d: 0.9, s, ang: rnd(-1, 1) });
  astillasPiso(x, y, 10, 1.1 * s, 4);
  sacude(0.26 * s); son('reventon', x, y, 0.55); son('hueso_cruje', x, y, 0.5, 0.9);
}

/** Un golpe de un poder del nigromante en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeNigromante(ev: any): boolean {
  if (!nigromanteVivo() || !esNigromante(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, hab = ev.hab as string;
  switch (hab) {
    case 'lanza_hueso': case 'lamento_osario': {
      piezas(x, y, z, fuerte ? 16 : 11, C_HUESO, 1.5, 4.5, ev.ux, ev.uy, 1.6, 90, 0.5, 1, 2, 0.5);
      if (!ev.hueso) piezas(x, y, z, 6, C_SANGRE, 1, 3, ev.ux, ev.uy, 1.4, 80, 0.4, 0.8, 2, 0.4);
      astillasPiso(x + ev.ux * 0.4, y + ev.uy * 0.4, 6, 0.8, 3, ev.ux, ev.uy);
      if (hab === 'lanza_hueso' && unaVez('pica' + Math.round(x * 2) + Math.round(y * 2), t, 0.2)) { puasEn(x, y, 4, 0.2, 0.55, 20, 1.1); son('golpe_hueso', x, y, 0.45, 1.1); }
      return true;
    }
    case 'dientes_tumba': {
      piezas(x, y, z, 7, C_HUESO, 1.2, 3.5, ev.ux, ev.uy, 1.8, 70, 0.4, 0.8, 1, 0.4);
      if (!ev.hueso) piezas(x, y, z, 5, C_SANGRE, 1, 2.6, ev.ux, ev.uy, 1.6, 70, 0.4, 0.8, 2, 0.4);
      astillasPiso(x + ev.ux * 0.3, y + ev.uy * 0.3, 3, 0.5, 2.5, ev.ux, ev.uy);
      if (unaVez('diente', t, 0.1)) son('golpe_hueso', x, y, 0.3, 1.4);
      return true;
    }
    case 'espiral_huesos': {
      piezas(x, y, z, vivo3b('espiral_huesos') ? 4 : 10, C_HUESO, 1.5, 4, ev.ux, ev.uy, 2.2, 100, 0.5, 1, 2, 0.4); almas(x, y, z, vivo3b('espiral_huesos') ? 3 : 6); // (13 dic: menos confeti, la hélice de render/poderes3b.ts manda)
      fx({ k: 'onda', x, y, d: 0.3, r: 0.9, p: PAL.alma });
      if (unaVez('vert', t, 0.12)) son('golpe_hueso', x, y, 0.4, 0.9);
      return true;
    }
    case 'explosion_cadaver': case 'cosecha_osario': case 'ofrenda': {
      // (el reventón va con el efecto del muerto que revienta, en efectoNigromante; aquí, lo del blanco)
      piezas(x, y, z, 5, hab === 'ofrenda' ? C_HUESO : C_SANGRE, 1, 3, ev.ux, ev.uy, 1.6, 90, 0.4, 0.8);
      return true;
    }
    case 'jaula_costillas': case 'condena_osario': case 'toque_putrido': return true;
  }
  return true;
}

/** Cada efecto nuevo de un poder del nigromante. true si se encargó (no va la materia de siempre). */
export function efectoNigromante(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!nigromanteVivo() || !esNigromante(e.hab)) return false;
  const h = j.heroe, x = e.x, y = e.y, t = j.t, id = e.id, hab = e.hab as string, enH = Math.hypot(x - h.x, y - h.y) < 0.7;
  switch (hab) {
    case 'explosion_cadaver': if (/estallido_cadaver/.test(id) && unaVez('rev' + Math.round(x * 3) + Math.round(y * 3), t, 0.15)) reventar(x, y, 1.2); return true;
    case 'cosecha_osario': if (/estallido_cadaver/.test(id) && unaVez('rev' + Math.round(x * 3) + Math.round(y * 3), t, 0.15)) { reventar(x, y, 1); almas(x, y, 16, 10, true); } return true;
    case 'ofrenda': if (/estallido_cadaver/.test(id) && unaVez('rev' + Math.round(x * 3) + Math.round(y * 3), t, 0.1)) reventar(x, y, 1.1, true); return true;
    case 'festin_tumba': return false; // (el festín de siempre: el muerto que se seca y el chorro que le llega al héroe, render/poderes_vivos.ts)
    case 'lamento_osario':
      if (/llanto_animas/.test(id) && unaVez('lam', t, 0.5)) {
        // el corro de picas que brota en dos olas hacia afuera, las almas y la grieta morada
        fx({ k: 'onda', x: h.x, y: h.y, d: 0.6, r: 5.5, p: PAL.alma, s: 1.5 }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.5, r: 3, p: PAL.hueso, t: -0.08 });
        puasEn(h.x, h.y, 15, 1.4, 3.2, 46, 2.2, 0.02, 0.35); puasEn(h.x, h.y, 12, 3.2, 5.2, 36, 2, 0.22, 0.25);
        fx({ k: 'grietas', x: h.x, y: h.y, d: 3, g: grietasDe(8, 3.2, Math.floor(R() * 1e6)), p: PAL.alma });
        almas(h.x, h.y, 20, 24); piezas(h.x, h.y, 10, 24, C_HUESO, 2, 6, 0, 0, 6.3, 180, 0.6, 1.2, 2, 0.4);
        if (conFormaLuz()) { fx({ k: 'animas', x: h.x, y: h.y, d: 1.7, r: 6.2, pts: Array.from({ length: E.tactil ? 9 : 13 }, (_, i, ) => [(i / (E.tactil ? 9 : 13)) * 6.2832 + rnd(-0.12, 0.12), i % 3 === 0 ? 0 : i % 3 === 1 ? 0.12 : 0.26, rnd(1.1, 1.9), rnd(20, 40), i % 4 === 0 ? 1.7 : rnd(1.05, 1.4)]) }); }
        sacude(0.55); son('hueso_cruje', h.x, h.y, 0.75, 0.75); son('golpe_hueso', h.x, h.y, 0.6, 0.7);
      } else if (/prision_hueso/.test(id) && unaVez('lamC' + Math.round(x * 3) + Math.round(y * 3), t, 0.15)) { reventar(x, y, 0.9); puasEn(x, y, 8, 0.2, 1.1, 40, 1.8); }
      return true;
    case 'jaula_costillas': case 'condena_osario':
      if (unaVez('jaula' + hab, t, 0.4)) { const hb = HAB.get(hab), r = hb?.radio ?? 2.5;
        if (hab === 'condena_osario') { sigilo(j, 'condena_osario', x, y, r); puasEn(x, y, 20, r * 0.75, r * 1.0, 40, 2.4, 0.05, 0.2); fx({ k: 'craneo', x, y, z: 70, d: 1.6, s: 1.6, id: 'condena' }); sacude(0.5); son('hueso_cruje', x, y, 0.7, 0.7); son('susurro', x, y, 0.5); }
        else { fx({ k: 'onda', x, y, d: 0.4, r: r * 1.1, p: PAL.hueso }); fx({ k: 'grietas', x, y, d: 2, g: grietasDe(7, r, Math.floor(R() * 1e6)), p: PAL.hueso }); son('hueso_cruje', x, y, 0.65); }
        // la jaula de costillas sobre cada uno que quedó clavado
        for (const m of j.monstruos as any[]) if (!m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) <= r + 0.3) { const d = Math.max(1.2, Math.min(4, m.congelado || (hb?.duracion?.[0] ?? 2)));
          if (!fxs.some((f) => f.k === 'jaula' && f.m === m)) fx({ k: 'jaula', x: m.x, y: m.y, d, m, p: PAL.hueso }); marcar(m, hab, d + 0.5); }
        if (hab === 'condena_osario') for (const m of j.monstruos as any[]) if (!m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) <= r + 0.3) marcar(m, hab, m.maldicion?.t ?? 10);
      }
      return true;
    case 'amplificar': case 'toque_putrido': case 'debilidad': case 'terror': case 'sifon_vida': case 'huesos_vidrio': case 'decrepitud':
      if (unaVez('mal' + hab, t, 0.4)) { const hb = HAB.get(hab), r = hb?.radio ?? 3, d = (hb?.duracion?.[0] ?? 6) + 2;
        sigilo(j, hab, x, y, r);
        for (const m of j.monstruos as any[]) if (!m.muerto && !m.dueno && Math.hypot(m.x - x, m.y - y) <= r + 0.3) { marcar(m, hab, m.maldicion?.t ?? d);
          if (!hayPilaresDeSello()) fx({ k: 'velo', x: m.x, y: m.y, d: 1.0, m, p: PAL[hab], t: -R() * 0.12 });
          if (hab === 'amplificar') { fx({ k: 'corte', x: m.x, y: m.y, d: 0.7, m, p: PAL.amplificar, t: -R() * 0.1 }); piezas(m.x, m.y, pecho(30), 6, C_SANGRE, 0.6, 2, 0, 0, 6.3, 60, 0.4, 0.8, 2, 0.4); }
          if (hab === 'huesos_vidrio') piezas(m.x, m.y, pecho(34), 8, ['#d4dcf2', '#9eacd0', '#56628c'], 1, 3, 0, 0, 6.3, 110, 0.4, 0.8, 2, 0.3);
          if (hab === 'decrepitud') piezas(m.x, m.y, pecho(40), 8, ['#d8be84', '#9a7c46', '#4a3818'], 0.2, 0.8, 0, 0, 6.3, 10, 0.8, 1.3, 1);
          if (hab === 'sifon_vida') fx({ k: 'hilo', x: m.x, y: m.y, d: 0.9, m, p: PAL.sifon_vida, t: -R() * 0.15 }); }
        son(hab === 'terror' ? 'susurro' : hab === 'toque_putrido' ? 'veneno' : 'sombra', x, y, 0.55, hab === 'huesos_vidrio' ? 1.4 : hab === 'decrepitud' ? 0.7 : 1); }
      return true;
    case 'armadura_hueso':
      if (enH && unaVez('arm', t, 0.5)) { puasEn(h.x, h.y, 10, 0.5, 0.95, 26, 1.2, 0, 0.15); if (!vivo3b('armadura_hueso')) fx({ k: 'onda', x: h.x, y: h.y, d: 0.4, r: 1.3, p: PAL.hueso }); /* (13 dic: el aro del piso se leía genérico) */ piezas(h.x, h.y, 6, 14, C_HUESO, 0.3, 1, 0, 0, 6.3, 160, 0.5, 0.8, 2); son('hueso_cruje', h.x, h.y, 0.45, 1.1); }
      return true;
    case 'alzar_esqueleto': case 'mago_hueso': case 'sabueso_osario': case 'marcha_fosa': case 'golem_sangre': case 'legion_ceniza':
      if (hab === 'legion_ceniza' && enH && unaVez('legion', t, 1)) { sigilo(j, 'legion', h.x, h.y, 3); fx({ k: 'onda', x: h.x, y: h.y, d: 0.6, r: 3.4, p: PAL.brasa, s: 1.4 }); sacude(0.4); son('hueso_cruje', h.x, h.y, 0.6, 0.8); }
      return true; // (lo de cada siervo que sube va en seguir, al verlo nacer)
  }
  return true;
}

/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). */
export function ocultoNigromante(e: any): boolean {
  if (!nigromanteVivo() || !esNigromante(e?.hab)) return false;
  if (e.hab === 'festin_tumba') return /estallido_cadaver|chispas_curacion/.test(e.id); // (el festín de siempre sigue con su chorro)
  if (e.hab === 'explosion_cadaver' || e.hab === 'cosecha_osario') return false;
  if (/fx_grieta_invocacion|fx_surge_del_piso/.test(e.id)) return false; // (la grieta morada horneada de donde sube el siervo se lee bien y no lava: queda, el hoyo de tierra y las manos van encima) // (son de fuego: su estallido horneado con su brillo sumado se queda; Rick quiere el fuego como está)
  return true;
}

// ---------------------------------------------------------------- las maldiciones: el sello y la marca
const marcas = new Map<any, { id: string; hasta: number; t0: number }>();
function marcar(m: any, id: string, d: number) { if (!jRef) return; marcas.set(m, { id, hasta: jRef.t + d, t0: jRef.t }); if (m.maldicion) m.maldicion.sinHumo = true; }
function sigilo(j: Juego, id: string, x: number, y: number, r: number) {
  fx({ k: 'sigilo', x, y, d: id === 'condena_osario' ? 3.2 : 2.4, r, id, p: PAL[id] ?? PAL.alma });
  const p = PAL[id] ?? PAL.alma; fx({ k: 'onda', x, y, d: 0.45, r: r * 1.15, p });
  if (id === 'toque_putrido') fx({ k: 'humo', x, y, d: 2.2, r, p });
  if (id === 'terror') { fx({ k: 'craneo', x, y, z: 40, d: 1.1, s: 1.2, id: 'terror' }); fx({ k: 'rayas', x, y, d: 0.7, r: r * 1.3, p }); }
  // la marca grande de la maldición que baja sobre el sello, se clava y se apaga (cada una con su forma)
  else if (GLIFO[id]) fx({ k: 'glifo', x, y, z: 64, d: 1.0, id, p });
  void j;
}

// ---------------------------------------------------------------- lo que sigue cada cuadro
let invVistos = new WeakSet<object>(), golpeoAnt = false, tAlmaCad = 0, invLegion = 0;
export function seguirNigromante(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirNigromante && w.__nigromanteMs) { const d = performance.now() - t0; w.__nigromanteMs.ms += d; const pk = (w.__nigromanteKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  if (!nigromanteVivo()) { fxs.length = 0; pzs.length = 0; return; }
  const h = j.heroe as any;
  if (mio()) {
    // el golpe con el cetro: astillas de hueso y un alma en el blanco
    const ahora = !!h.golpeo && h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual);
    if (ahora && !golpeoAnt) { const m = h.tobj; if (m && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) < 3) {
      const ux = m.x - h.x, uy = m.y - h.y, l = Math.hypot(ux, uy) || 1, z = pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40));
      fx({ k: 'tajoHueso', x: m.x, y: m.y, z, d: 0.28, ang: Math.atan2((ux + uy) / 2, ux - uy) });
      piezas(m.x, m.y, z, 8, C_HUESO, 1.5, 3.5, ux / l, uy / l, 1.6, 80, 0.4, 0.8); almas(m.x, m.y, z, 3); } }
    golpeoAnt = ahora;
    // los siervos que suben: el hoyo, la tierra que salta, la mano que asoma; al terminar de subir, el golpe sordo
    for (const m of j.monstruos as any[]) { if (!m.dueno || m.invocaId === 'thor' || invVistos.has(m) || !esNigromante(m.habInv)) continue; invVistos.add(m); if (m.muerto || j.t - (m.nace ?? -9) > 0.4) continue; subeSiervo(j, m); }
    // las marcas: se borran al irse la maldición o al morir; el humo morado de siempre no va sobre ellos
    // (la Condena: el maldito revienta al morir, mundo.ts; aquí su reventón de hueso y carne)
    for (const [m, mk] of marcas) if (m.muerto && mk.id === 'condena_osario' && j.t <= mk.hasta) reventar(m.x, m.y, 0.9);
    for (const [m, mk] of marcas) { if (m.muerto || j.t > mk.hasta || (mk.id !== 'toque_putrido' && mk.id !== 'jaula_costillas' && !m.maldicion && j.t - mk.t0 > 0.3)) marcas.delete(m); else if (m.maldicion) m.maldicion.sinHumo = true; }
    // los malditos que se le escaparon al sello (quedaron en el borde del radio): su marca sale de lo que les hace la maldición
    for (const m of j.monstruos as any[]) { const mm = m.maldicion; if (!mm || m.muerto || m.dueno || marcas.has(m) || mm.t <= 0) continue;
      const id = mm.condena ? 'condena_osario' : mm.sifon ? 'sifon_vida' : mm.lento ? 'decrepitud' : mm.res < 0 ? 'huesos_vidrio' : mm.debilitar ? 'debilidad' : mm.amplificar ? 'amplificar' : null; if (id) marcar(m, id, mm.t); }
    // los cadáveres que se pueden usar: un alma que sube de vez en cuando
    tAlmaCad -= dt; if (tAlmaCad <= 0) { tAlmaCad = E.tactil ? 0.9 : 0.45; const cs = (j.monstruos as any[]).filter((m) => cadaverUsable(m) && Math.hypot(m.x - h.x, m.y - h.y) < 13); if (cs.length) { const c = cs[Math.floor(R() * cs.length)]; almas(c.x + rnd(-0.2, 0.2), c.y + rnd(-0.2, 0.2), 4, 1); } }
  }
  // lo que vuela: la pica suelta polvo de hueso, las vértebras su estela de almas
  for (const p of j.proyectiles as any[]) { if (!proyNigromante(p)) continue; const id = p.hab?.id ?? 'lanza_hueso'; if ((globalThis as any).__vivo7?.(id)) continue; // (las vértebras: render/poderes7.ts)
    if (R() < (id === 'espiral_huesos' ? 0.9 : 0.5) * KT() && pzs.length < topePz()) pzs.push({ x: p.x + rnd(-0.08, 0.08), y: p.y + rnd(-0.08, 0.08), z: (p.z ?? 30) + (modoB() ? 10 : 0), vx: -p.vx * 0.04, vy: -p.vy * 0.04, vz: id === 'espiral_huesos' ? rnd(4, 16) : rnd(-10, 10), t: 0, d: rnd(0.3, 0.55), c: id === 'espiral_huesos' ? (R() < 0.5 ? PAL.alma.c : PAL.alma.e) : C_HUESO[Math.floor(R() * 4)], s: 1, g: id === 'espiral_huesos' ? -20 : 200, alma: id === 'espiral_huesos' }); }
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t > f.d) { if (f.k === 'jaula') romperJaula(f); fxs.splice(i, 1); continue; }
    if (f.k === 'jaula' && f.m && (f.m.muerto && f.t > 0.2 || (!(f.m.congelado > 0) && f.t > 0.5))) f.d = Math.min(f.d, f.t + 0.02);
    if (f.k === 'hoyo' && f.m && !f.hecho && j.t - (f.m.nace ?? 0) > (f.m.surgeT ?? 0.75)) { f.hecho = true; llegaSiervo(j, f.m, f.id === 'golem'); } }
  for (let i = pzs.length - 1; i >= 0; i--) { const q = pzs[i]; q.t += dt; if (q.t > q.d) { pzs.splice(i, 1); continue; } if (q.t < 0) continue;
    if (q.alma && q.hx) { const u = Math.min(1, q.t / q.d), e = u * u; q.x += (h.x - q.x) * Math.min(1, dt * 6 * e + dt); q.y += (h.y - q.y) * Math.min(1, dt * 6 * e + dt); q.z += (pecho(40) - q.z) * Math.min(1, dt * 4); continue; }
    if (q.quieto) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= q.g * dt; q.z += q.vz * dt;
    if (q.z <= 0 && q.g > 0) { q.z = 0; if (q.piso && R() < q.piso) { q.quieto = true; q.d = q.t + rnd(1.6, 2.8); } else { q.vz *= -0.3; q.vx *= 0.5; q.vy *= 0.5; if (Math.abs(q.vz) < 20) { q.vz = 0; q.vx *= 0.6; q.vy *= 0.6; } } } }
}
const cadaverUsable = (m: any) => m.muerto && !m.dueno && !m.usado && m.tMuerto < 590 && m.tMuerto > 0.6;
function subeSiervo(j: Juego, m: any) {
  const x = m.x, y = m.y, golem = m.invocaId === 'golem', legion = m.habInv === 'legion_ceniza', esc = Math.max(0.8, m.escala ?? 1);
  if (golem) {
    fx({ k: 'charco', x, y, d: 4, r: 1.1, p: PAL.sangre }); fx({ k: 'geiser', x, y, d: 0.9, s: 1.2, p: PAL.sangre });
    fx({ k: 'hoyo', x, y, d: 1.2, r: 0.9, m, id: 'golem', p: PAL.sangre });
    piezas(x, y, 10, 24, C_SANGRE, 1, 3, 0, 0, 6.3, 220, 0.6, 1.1, 2, 0.5);
    son('reventon', x, y, 0.5, 0.7); return;
  }
  const p = legion ? PAL.brasa : PAL.tierra;
  fx({ k: 'hoyo', x, y, d: 1.35, r: 0.82 * esc, m, p }); if (!legion || invLegion++ % 3 === 0) fx({ k: 'velo', x, y, d: 0.9, p: legion ? PAL.brasa : PAL.alma, s: 1.2 });
  fx({ k: 'mano', x: x + 0.2, y: y + 0.15, d: 0.55, s: esc * 1.3, p: PAL.hueso }); fx({ k: 'mano', x: x - 0.2, y: y - 0.05, d: 0.5, s: esc * 1.1, p: PAL.hueso, t: -0.08 });
  // (la grieta morada ya la abre presencias.ts al llegar: aquí no se repite)
  piezas(x, y, 4, 26, C_TIERRA, 1, 3.4, 0, 0, 6.3, 200, 0.5, 1.1, 2, 0.45); sacude(0.1); piezas(x, y, 4, 6, C_HUESO, 0.8, 2.4, 0, 0, 6.3, 140, 0.5, 0.9, 2, 0.4);
  if (legion) piezas(x, y, 4, 6, ['#ffb060', '#c04a14', '#5a1a0a'], 0.6, 1.6, 0, 0, 6.3, 120, 0.4, 0.8);
  son('hueso_cruje', x, y, legion ? 0.35 : 0.5, 0.9 + R() * 0.2);
}
function llegaSiervo(j: Juego, m: any, golem: boolean) {
  const x = m.x, y = m.y; fx({ k: 'onda', x, y, d: 0.35, r: golem ? 1.8 : 1.1, p: golem ? PAL.sangre : PAL.tierra });
  piezas(x, y, 2, golem ? 14 : 10, golem ? C_SANGRE : C_TIERRA, 0.8, 2.2, 0, 0, 6.3, 60, 0.4, 0.8, 2, 0.3);
  sacude(golem ? 0.3 : 0.12); son('golpe_hueso', x, y, golem ? 0.6 : 0.35, golem ? 0.6 : 1); void j;
}
function romperJaula(f: Fx) {
  const m = f.m, x = m ? m.x : f.x, y = m ? m.y : f.y; piezas(x, y, 30, 14, C_HUESO, 1, 3, 0, 0, 6.3, 100, 0.5, 1, 2, 0.5); astillasPiso(x, y, 8, 0.8, 2.5); son('hueso_cruje', x, y, 0.3, 1.2);
}

// ---------------------------------------------------------------- el dibujo
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 900) horno.clear();
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; horno.set(k, s); return s;
}
let pegaLigero = false;
function pegaL(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  if (!pegaLigero) { pega(ctx, s, x, y, a); return; } if (a <= 0.03) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1;
}
function mancha(L: Lote, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  const RX = rx(r), RY = ry(r); for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue;
    const w1 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.37, 1)), w0 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.41, 2)); L.r(cx - w0, cy + y, Math.max(1, Math.round(w0 + w1)), 1, c, a); }
}
/** Un anillo de pixel liso (elipse de radio r casillas, g puntos de grueso): por filas, sin escalones sueltos. */
function anillo(L: Lote, cx: number, cy: number, r: number, g: number, c: string, a: number, dy = 0) {
  const RX = rx(r), RY = ry(r), rxi = RX - g * 1.6, ryi = RY - g * 0.8;
  for (let y = -Math.ceil(RY); y <= RY; y++) { const wo = RX * Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (wo <= 0) continue; const wi = Math.abs(y) < ryi ? rxi * Math.sqrt(Math.max(0, 1 - (y / ryi) ** 2)) : 0;
    const a0 = Math.round(wo), a1 = Math.round(wi); if (a0 - a1 < 1) continue; L.r(cx - a0, cy + y + dy, a0 - a1, 1, c, a); L.r(cx + a1, cy + y + dy, a0 - a1, 1, c, a); }
}
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.round(r * 16) / 16, W = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4;
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 97}|${rugo}`, W, H, W / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem, rugo)), cx, cy, a);
}
/** Una púa de hueso de pie: el canto oscuro, la cara de la luz, la de la sombra, el nudo al pie y la punta astillada. Horneada por alto (de a 2), ancho e inclinación. */
function pua(ctx: CanvasRenderingContext2D, x: number, y: number, al: number, an: number, a: number, inclina: number, sem = 0) {
  if (hayRaices()) { if (al >= 6) pegaL(ctx, raizViva(al * 1.12, an * 1.05 + 0.9, Math.max(-1, Math.min(1, inclina * 2.4)), sem, { mad: 'hueso', musgo: 0, espinas: al > 24 ? 13 : 0 }), x, y, a); return; } // (23 dic 2026: hueso torcido con sus vetas y sus barbas, render/raices.ts)
  const h = Math.round(al / 4) * 4; if (h < 4) return; const iq = Math.round(inclina * 5) / 5, W = an * 2 + Math.ceil(Math.abs(iq) * h) * 2 + 8, p = PAL.hueso;
  pegaL(ctx, hornea(`p|${h}|${an}|${iq}`, W, h + 4, W / 2, h + 2, (L, ox, oy) => {
    L.r(ox - an - 2, oy, an * 2 + 4, 2, '#140e08', 0.55); // la sombra al pie
    for (let k = 0; k < h; k++) { const u = k / h, w = Math.max(1, Math.round(an * (u < 0.12 ? 1.25 - u : u < 0.7 ? 1 - u * 0.35 : (1 - u) * 2.5))), xo = ox + Math.round(iq * k);
      L.r(xo - w - 1, oy - k, 1, 1, p.o, 0.9); L.r(xo + w, oy - k, 1, 1, p.o, 0.9);
      L.r(xo - w, oy - k, w, 1, u > 0.86 ? p.l : p.c, 1); L.r(xo, oy - k, w, 1, u < 0.15 ? p.e : mezcla(p.c, p.o, 0.38), 1);
      if (k > 2 && u < 0.8 && w > 1) L.r(xo - w + 1, oy - k, 1, 1, p.l, 0.9);
      if (k % 7 === 3 && u < 0.7) L.r(xo - w, oy - k, w * 2, 1, p.e, 0.7); } // (los anillos del hueso)
    L.r(ox + Math.round(iq * h) - 1, oy - h - 1, 2, 1, p.o, 0.9); }), x, y, a);
}
/** Una costilla de la jaula: sale del piso y se curva hacia el centro (lado -1 o 1), de canto o de frente. Horneada por alto, lado y cuánto subió. */
function costilla(ctx: CanvasRenderingContext2D, x: number, y: number, h: number, curva: number, a: number, osc = 0, sem = 0) {
  if (hayRaices()) { if (h >= 8) pegaL(ctx, raizViva(h * 1.08, 2.9, Math.max(-1, Math.min(1, curva / (h * 0.5))), sem, { mad: osc ? 'huesoh' : 'hueso', musgo: 0, espinas: 0 }), x, y, a); return; }
  const hq = Math.max(4, Math.round(h / 3) * 3), cq = Math.round(curva * 4) / 4, W = Math.ceil(Math.abs(cq)) + 10, p0 = PAL.hueso, p: Pal = osc ? { ...p0, c: mezcla(p0.c, p0.o, osc), l: mezcla(p0.l, p0.o, osc * 0.8) } : p0, ox0 = cq < 0 ? W - 5 : 5;
  pegaL(ctx, hornea(`co|${hq}|${cq}|${osc}`, W, hq + 4, ox0, hq + 2, (L, ox, oy) => {
    L.r(ox - 3, oy, 6, 2, '#140e08', 0.5);
    for (let k = 0; k < hq; k++) { const u = k / hq, dx = Math.round(cq * u * u), w = u < 0.12 ? 4 : u > 0.92 ? 1 : u > 0.75 ? 2 : 3, xx = ox + dx - (w >> 1);
      L.r(xx - 1, oy - k, w + 2, 1, p.o, 0.92); L.r(xx, oy - k, w, 1, u > 0.8 ? p.l : p.c, 1); if (w > 2) { L.r(xx, oy - k, 1, 1, p.l, 0.9); L.r(xx + w - 1, oy - k, 1, 1, mezcla(p.c, p.o, 0.45), 1); }
      if (k % 9 === 4 && u < 0.7) L.r(xx, oy - k, w, 1, p.e, 0.8); } }), x, y, a);
}
/** El sello de una maldición en el piso, horneado por maldición, radio y calor (2 recién puesto, 1 vivo, 0 la marca fría). */
function sigiloImg(id: string, r: number, nivel: number) {
  const rq = Math.round(r * 4) / 4, k = `sg|${id}|${rq}|${nivel}`, W = Math.ceil(rx(rq) * 2.3) + 10, H = Math.ceil(ry(rq) * 2.3) + 10;
  return hornea(k, W, H, W / 2, H / 2, (L, cx, cy) => {
    const p0 = PAL[id] ?? (id === 'legion' ? PAL.brasa : PAL.alma), q: Pal = nivel >= 1 ? p0 : { ...p0, c: p0.e, l: p0.c }, RX = rx(rq), RY = ry(rq);
    mancha(L, cx, cy, rq * 1.06, '#0a0608', nivel ? 0.62 : 0.4, 7, 0.08); mancha(L, cx, cy, rq * 0.8, p0.o, nivel ? 0.5 : 0.3, 11, 0.12); mancha(L, cx, cy, rq * 0.45, '#050306', nivel ? 0.45 : 0.25, 13, 0.15);
    anillo(L, cx, cy, rq * 1.02, 3, q.o, 0.85, 1); anillo(L, cx, cy, rq, 2, q.c, nivel ? 1 : 0.75); anillo(L, cx, cy, rq * 0.985, 1, nivel >= 1 ? q.l : q.c, nivel ? 0.9 : 0.5, -1); anillo(L, cx, cy, rq * 0.84, 1, q.c, 0.75);
    const P = (an: number, k2: number): [number, number] => [cx + Math.cos(an) * RX * k2, cy + Math.sin(an) * RY * k2];
    const raya = (a0: number, k0: number, a1: number, k1: number, g = 2, c = q.c, al = 0.9) => { const n = 14; for (let i = 0; i <= n; i++) { const u = i / n, [xx, yy] = P(a0 + (a1 - a0) * u, k0 + (k1 - k0) * u); L.r(xx - 1, yy, g + 1, 1, q.o, al * 0.7); L.r(xx, yy - 1, g, 1, c, al); } };
    switch (id) {
      case 'amplificar': for (let i = 0; i < 7; i++) { const an = (i / 7) * 6.2832; raya(an - 0.12, 0.42, an + 0.12, 0.74, 2, i % 2 ? q.l : q.c); } // las heridas abiertas en corro
        for (let i = -6; i <= 6; i++) { const w = Math.round((1 - (i / 7) ** 2) * RX * 0.22); L.r(cx - w, cy + i * 0.9, w * 2, 1, i === 0 ? q.l : q.c, 0.85); } L.r(cx - 2, cy - 3, 4, 6, q.o, 1); break; // el ojo de carne
      case 'toque_putrido': for (let i = 0; i < 14; i++) { const an = hsh(i, 3) * 6.2832, k2 = 0.2 + 0.65 * hsh(i, 5), [xx, yy] = P(an, k2); mancha(L, xx, yy, 0.12 + 0.18 * hsh(i, 7), i % 3 ? q.c : q.e, 0.8, i, 0.4); if (i % 3 === 0) L.r(xx - 1, yy - 3, 2, 2, q.l, 0.9); } break;
      case 'debilidad': for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.55; raya(an, 0.12, an + 0.35, 0.8, 2); raya(an + 0.35, 0.8, an + 0.5, 0.9, 1, q.l); } mancha(L, cx, cy, rq * 0.22, q.c, 0.7, 3); break; // la mano seca
      case 'terror': for (let s = 0; s < 3; s++) { const a0 = (s / 3) * 6.2832; for (let i = 0; i < 24; i++) { const u = i / 24, [xx, yy] = P(a0 + u * 3.6, 0.85 - u * 0.75); L.r(xx - 1, yy, 3, 2, q.o, 0.7); L.r(xx, yy - 1, 2, 1, u > 0.7 ? q.l : q.c, 0.9); } } break; // la espiral
      case 'sifon_vida': for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832; for (let k2 = 0; k2 < 6; k2++) { const u = k2 / 6, [xx, yy] = P(an, 0.75 - u * 0.4); const w = Math.max(1, Math.round(3 * (1 - u))); L.r(xx - w, yy - 1, w * 2, 2, k2 < 2 ? q.l : q.c, 0.9); } } break; // las gotas que beben hacia adentro
      case 'huesos_vidrio': for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.2832 + hsh(i, 2) * 0.4; raya(an, 0.05, an + (hsh(i, 4) - 0.5) * 0.3, 0.95, 1, i % 2 ? q.l : q.c, 1); raya(an + 0.1, 0.5, an + 0.45, 0.75, 1, q.c, 0.8); } break; // el vidrio rajado
      case 'decrepitud': for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.2832; raya(an, 0.68, an, i % 3 ? 0.76 : 0.8, i % 3 ? 1 : 2, i % 3 ? q.c : q.l); } raya(-1.2, 0, -1.2, 0.55, 2, q.l); raya(0.6, 0, 0.6, 0.38, 2, q.c); break; // el reloj
      case 'condena_osario': anillo(L, cx, cy, rq * 0.63, 3, q.o, 0.8, 1); anillo(L, cx, cy, rq * 0.62, 2, q.l, 0.9); for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.2832, [xx, yy] = P(an, 0.73); L.r(xx - 2, yy - 1, 5, 1, q.l, 0.9); L.r(xx, yy - 3, 1, 5, q.l, 0.9); }
        for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + 0.2; raya(an, 0.1, an, 0.6, 2, i % 2 ? q.c : q.l); } break; // la condena: dos aros, las cruces y los rayos
      case 'legion': for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.2832; raya(an, 0.15, an + 1.05, 0.85, 2, q.c); } break;
    }
  });
}
/** El hoyo de donde sube un siervo: la boca negra, el borde de tierra levantada y la luz de adentro (morada, brasa o sangre). */
function hoyo(ctx: CanvasRenderingContext2D, px: number, py: number, r: number, a: number, p: Pal, sem: number) {
  const rq = Math.round(r * 16) / 16, W = Math.ceil(rx(rq) * 2.6) + 6, H = Math.ceil(ry(rq) * 2.6) + 8;
  pegaL(ctx, hornea(`h|${rq}|${p.c}|${sem % 7}`, W, H, W / 2, H / 2, (L, cx, cy) => {
    mancha(L, cx, cy + 1, rq * 1.25, PAL.tierra.c, 1, sem, 0.35); mancha(L, cx, cy, rq * 1.08, PAL.tierra.l, 0.9, sem + 3, 0.3);
    mancha(L, cx, cy, rq * 0.92, '#060406', 1, sem + 5, 0.25); mancha(L, cx, cy + 2, rq * 0.5, p === PAL.tierra ? PAL.alma.e : p.e, 0.8, sem + 7, 0.3);
    for (let i = 0; i < 10; i++) { const an = (i / 10) * 6.2832 + hsh(sem, i), xx = cx + Math.cos(an) * rx(rq) * 1.12, yy = cy + Math.sin(an) * ry(rq) * 1.12; L.r(xx - 2, yy - 2, 4, 3, PAL.tierra.o, 0.9); L.r(xx - 1, yy - 2, 3, 2, i % 2 ? PAL.tierra.l : PAL.tierra.c, 1); } }), px, py, a);
}
/** Dónde va la ánima `i` del Lamento: sale del héroe, da su vuelta y se abre; con su rumbo de pantalla (la llama le queda atrás). */
function animaEn(f: Fx, i: number): { x: number; y: number; z: number; dx: number; dy: number; esc: number; a: number } | null {
  const q = f.pts![i], tt = f.t - q[1], D = f.d - q[1]; if (tt <= 0 || tt >= D) return null; const u = tt / D, pos = (v: number) => { const r = 0.35 + (f.r - 0.35) * (1 - (1 - v) ** 1.7), an = q[0] + q[2] * v; return [f.x + Math.cos(an) * r, f.y + Math.sin(an) * r, q[3] * (0.5 + 0.9 * v) + Math.sin(v * 9 + i) * 5]; };
  const a = pos(u), b = pos(Math.min(1, u + 0.03)), ex = b[0] - a[0], ey = b[1] - a[1]; return { x: a[0], y: a[1], z: a[2], dx: (ex - ey) * 16, dy: (ex + ey) * 8 - (b[2] - a[2]), esc: q[4] * (0.5 + 0.5 * Math.min(1, u / 0.18)), a: Math.min(1, u / 0.06) * Math.min(1, (1 - u) / 0.28) };
}
/** (6 dic) Solo esas púas (la cubeta de profundidad que se pinta). */
let soloEl: Set<number> | null = null;
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = false; pegaLigero = true; const w = window as any, t0 = w.__medirNigromante ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j, parte); } finally { pegaLigero = false; ctx.restore(); if (t0) { const pk = (w.__nigromanteKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, parte = 0) {
  const [px0, py0] = aP(f.m && (f.k === 'jaula') ? f.m.x : f.x, f.m && f.k === 'jaula' ? f.m.y : f.y), px = Math.round(px0), py = Math.round(py0), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  switch (f.k) {
    case 'puas': { // las púas de hueso: brotan de golpe (con su anillo de tierra), se quedan y se hunden
      const pts = f.pts ?? []; const orden = pts.map((q, i) => [q[1] + q[0], i]).sort((a, b) => a[0] - b[0]);
      // (parte 1: las de atrás del centro, 2: las de adelante; 0: todas)
      for (const [, i] of orden) { const q = pts[i]; if (parte === 1 && q[0] + q[1] > 0) continue; if (parte === 2 && q[0] + q[1] <= 0) continue; if (soloEl && !soloEl.has(i)) continue;
        const tt = t - q[3]; if (tt < 0) continue; const sale = Math.min(1, tt / 0.09), se = f.d - t < 0.5 ? Math.max(0, (f.d - t) / 0.5) : 1, h = q[2] * (sale < 1 ? sale * 1.15 : 1) * (0.35 + 0.65 * se);
        const x = px + (q[0] - q[1]) * 16, y = py + (q[0] + q[1]) * 8;
        if (tt < 0.2) { L.r(x - 5, y, 10, 2, PAL.tierra.l, 0.7 * (1 - tt / 0.2)); L.r(x - 3, y - 1, 6, 1, PAL.tierra.c, 0.8 * (1 - tt / 0.2)); }
        pua(ctx, x, y, h, Math.max(2, Math.round(q[2] / 14)), Math.min(1, se * 1.4), q[4], i + f.sem); }
      L.pinta(ctx); break; }
    case 'astillasPiso': { // astillas de hueso caídas: cada una una raya corta con su canto oscuro
      // (horneadas una vez por puñado: de a muchas se armaban rectángulo por rectángulo cada cuadro)
      const a = Math.min(1, (1 - u) * 3), W = Math.ceil(rx(f.r) * 2) + 24, H = Math.ceil(ry(f.r) * 2) + 16;
      pegaL(ctx, hornea(`as|${f.sem}`, W, H, W / 2, H / 2, (Lq, cx, cy) => { for (const q of f.pts ?? []) { const x = cx + (q[0] - q[1]) * 16, y = cy + (q[0] + q[1]) * 8, l = q[3], dx = Math.cos(q[2]), dy = Math.sin(q[2]) * 0.5;
        for (let k = 0; k < l; k++) { const xx = Math.round(x + dx * k), yy = Math.round(y + dy * k); Lq.r(xx, yy + 1, 2, 1, '#140e08', 0.6); Lq.r(xx, yy, 2, 1, k < l - 2 ? PAL.hueso.c : PAL.hueso.l, 1); } } }), px, py, a); break; }
    case 'jaula': { // la jaula de costillas: suben curvándose hacia el centro, se quedan clavadas y se parten al irse
      const m = f.m, al = altoCuerpo(m) * 0.95, sube = Math.min(1, t / 0.18), se = f.d - t < 0.25 ? Math.max(0, (f.d - t) / 0.25) : 1, n = 7, R0 = 0.55 * Math.max(0.8, Math.min(1.8, m?.escala ?? 1));
      for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + 0.3, sx = Math.cos(an) - Math.sin(an), sy = (Math.cos(an) + Math.sin(an)) * 0.5, frente = sy > 0;
        if (parte === 1 && frente) continue; if (parte === 2 && !frente) continue;
        const x = px + sx * 16 * R0 * 1.3, y = py + sy * 16 * R0 * 1.3, hh = al * (0.8 + 0.25 * hsh(f.sem, i)) * sube * (sube < 1 ? 1 : 1) * (0.6 + 0.4 * se);
        costilla(ctx, x, y, hh, -sx * 16 * R0 * 1.15, se, frente ? 0 : 0.4, i + f.sem); }
      if (parte === 1) manchaP(ctx, px, py, 0.75, '#0c0806', 0.55 * se, f.sem, 0.3); // (la tierra removida y oscura al pie de la jaula)
      if (parte !== 1 && t < 0.25) { L.r(px - 18, py, 36, 2, PAL.tierra.l, 0.6 * (1 - t / 0.25)); L.pinta(ctx); }
      break; }
    case 'hoyo': { const ab = Math.min(1, t / 0.15), ci = f.d - t < 0.35 ? Math.max(0, (f.d - t) / 0.35) : 1; hoyo(ctx, px, py, f.r * (0.4 + 0.6 * ab) * (0.5 + 0.5 * ci), Math.min(1, ci * 1.5), p, f.sem); break; }
    case 'mano': { // la mano de hueso que asoma del hoyo y se agarra al borde antes de que suba el cuerpo
      const s = Math.min(1, t / 0.18), se = f.d - t < 0.15 ? (f.d - t) / 0.15 : 1, h = Math.round(16 * s * f.s), q = PAL.hueso, x = px, y = py;
      for (let k = 0; k < h; k++) { const w = k > h - 6 ? 4 : 2; L.r(x - 1, y - k, w + 2, 1, q.o, se * 0.9); L.r(x, y - k, w, 1, k > h - 6 ? q.l : q.c, se); }
      if (h > 8) for (let d = 0; d < 4; d++) { L.r(x - 2 + d * 2, y - h - 3, 1, 4, q.o, se); L.r(x - 2 + d * 2, y - h - 4 + (d % 2), 1, 3, q.l, se); }
      L.pinta(ctx); break; }
    case 'sigilo': { // el sello de la maldición: crece en 0,2 s al rojo de su color, queda vivo y se enfría a marca
      const id = f.id ?? 'amplificar', cre = Math.min(1, t / 0.2), r = f.r * (0.6 + 0.4 * cre), a = Math.min(1, (1 - u) * 2.2), nivel = t < 0.35 ? 2 : u < 0.7 ? 1 : 0;
      if (hayPilaresDeSello()) { selloVivo(ctx, id, px, py, f.r, RAMPA_MAL[id] ?? 'violeta', t, f.d); break; } // (23 dic 2026: el sello que arde, render/sello_vivo.ts)
      pegaL(ctx, sigiloImg(id, r, nivel), px, py, a * (id === 'condena_osario' ? 1 : 0.9));
      if (t < 0.3) { L.r(px - 1, py - 1, 3, 2, p.l, 1 - t / 0.3); L.pinta(ctx); }
      break; }
    case 'reventon': { // el reventón del muerto: bocanadas de carne oscura que se abren, el rojo adentro y el núcleo un instante
      const s = f.s, k = Math.min(1, t / 0.12), se = 1 - u, R0 = Math.round((8 + 14 * s) * (0.4 + 0.6 * k)), y0 = py - f.z;
      for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.2832 + f.sem, rr = R0 * (0.55 + 0.35 * hsh(f.sem, i)), bx = px + Math.cos(an) * rr, by = y0 + Math.sin(an) * rr * 0.7, br = Math.max(2, Math.round(R0 * 0.42 * se));
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(bx - w - 1, by + yy, w * 2 + 2, 1, p.o, se); L.r(bx - w, by + yy, w * 2, 1, yy < -br * 0.3 ? p.l : p.c, se * (t < 0.2 ? 1 : 0.85)); } }
      if (t < 0.08) { L.r(px - 4, y0 - 3, 8, 6, p.l, 1 - t / 0.08); }
      L.pinta(ctx); break; }
    case 'charco': { const a = Math.min(1, (1 - u) * 2.5), r = Math.round(f.r * Math.min(1, 0.3 + t / 0.4) * 6) / 6; manchaP(ctx, px, py, r, p.e, a * 0.85, f.sem, 0.3); manchaP(ctx, px, py, r * 0.7, p.o, a * 0.7, f.sem + 3, 0.3);
      if (t < 1) { L.r(px - Math.round(rx(r) * 0.3), py - 1, Math.round(rx(r) * 0.25), 1, p.c, a * (1 - t)); L.pinta(ctx); } break; }
    case 'grietas': { // (horneadas por cuánto se abrieron y su calor, de a cuartos: pintarlas punto por punto cada cuadro costaba)
      const ab = Math.ceil(Math.min(1, t / 0.15) * 4) / 4, calor = Math.round(Math.max(0, 1 - t / 1.2) * 3) / 3;
      let ex = 0, ey = 0; for (const g of f.g ?? []) for (const [a0, b0] of g.pts) { ex = Math.max(ex, Math.abs(a0 - b0) * 16); ey = Math.max(ey, Math.abs(a0 + b0) * 8); } const W = Math.ceil(ex) * 2 + 12, H = Math.ceil(ey) * 2 + 12;
      if (ab > 0) pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}`, W, H, W / 2, H / 2, (Lq, cx, cy) => pintaGrietas(Lq, cx, cy, f.g ?? [], ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2)); break; }
    case 'onda': { if (t < 0) break; aro(L, px, py, f.r * (0.2 + 0.8 * Math.sqrt(u)), Math.max(1, Math.round(3 * f.s * (1 - u))), p, (1 - u) * 0.9); L.pinta(ctx); break; }
    case 'hilo': { // el sifón: un hilo de sangre del maldito al héroe, con gotas que corren hacia él
      if (t < 0 || !f.m || !jRef) break; const [hx, hy] = aP(jRef.heroe.x, jRef.heroe.y), z0 = pecho(30), z1 = pecho(36), x0 = px, y0 = py - z0, x1 = Math.round(hx), y1 = Math.round(hy) - z1, a = Math.min(1, (1 - u) * 2.5), n = 26;
      if (hayChorro()) { const cab = Math.min(1, t / 0.28), cola = Math.max(0, (t - 0.5) / Math.max(0.1, f.d - 0.5)); ctx.globalAlpha = Math.min(1, a * 1.4); if (cab > cola) chorroVivo(ctx, (v) => [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 24], cola, cab, t, 2.3, 'sangre', f.sem % 19, 5); ctx.globalAlpha = 1; break; }
      for (let i = 0; i <= n; i++) { const v = i / n, x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 18 + Math.sin(v * 9 + t * 14) * 1.5; L.r(x - 1, y, 3, 1, p.o, a * 0.7); L.r(x, y - 1, 1, 2, p.c, a); }
      for (let g = 0; g < 4; g++) { const v = ((t * 1.6 + g / 4) % 1), x = x0 + (x1 - x0) * v, y = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 18; L.r(x - 1, y - 1, 3, 3, p.o, a); L.r(x, y - 1, 2, 2, p.l, a); }
      L.pinta(ctx); break; }
    case 'humo': { // el miasma de la podredumbre: bocanadas verdes oscuras que suben despacio desde el sello
      const a = Math.min(1, t / 0.2) * (1 - u); for (let i = 0; i < Math.round(9 * KT()); i++) { const an = hsh(f.sem, i) * 6.2832, rr = Math.sqrt(hsh(i, f.sem)) * f.r * 0.8, v = ((t * 0.5 + hsh(i, 9)) % 1), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - v * 40, br = Math.round(3 + 4 * v);
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w, y + yy, w * 2, 1, yy < 0 ? p.c : p.e, a * 0.55 * (1 - v)); } }
      L.pinta(ctx); break; }
    case 'craneo': { // el cráneo: salta del muerto que revienta (gira y cae), o asoma sobre el sello del pavor o de la condena
      const q = PAL.hueso; let x = px, y = py - f.z, al = 1;
      if (f.id === 'terror' || f.id === 'condena') { const sube = Math.min(1, t / 0.25); y = py - f.z * sube - Math.round(Math.sin(t * 6) * 2); al = Math.min(1, (1 - u) * 3) * sube; }
      else { const vz = 220, z = f.z + vz * t - 420 * t * t; if (z < 0) { if (!f.hecho) f.hecho = true; } x = px + Math.round((f.ang ?? 0) * 30 * t); y = py - Math.max(0, z); al = Math.min(1, (1 - u) * 3); }
      if (conFormaLuz()) { // (23 dic 2026: la calavera de llama que grita sobre el sello; la del muerto que revienta sale girando)
        if (f.id === 'terror' || f.id === 'condena') { const na = Math.min(1, t / 0.28), gr = f.id === 'condena' ? 3 : 2.5, s = calaveraDeLuz(Math.sin(t * 2.2) * 0.4, 1, gr * (0.45 + 0.55 * na * (2 - na)) * (1 + 0.06 * Math.sin(t * 17)), f.id === 'condena' ? 'violeta' : 'espectro', t * 11, t < 0.2 ? 0 : 0.6 + 0.6 * Math.abs(Math.sin(t * 7))); pegaL(ctx, s, x, y, al); break; }
        const an = (f.ang ?? 0) * 7 * t - 1.57, s = calaveraDeLuz(Math.cos(an), Math.sin(an), 0.75, 'hueso', t * 9, 1); pegaL(ctx, s, x, y, al); break; }
      const g = glifoImg(f.id === 'terror' ? 'terror' : 'condena_osario', f.id === 'condena' ? 3 : f.id === 'terror' ? 2 : 1); if (g) pegaL(ctx, g, x, y, al);
      void q; break; }
    case 'geiser': { // el coloso de sangre: chorros que suben de su charco y caen
      const n = 5; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + f.sem, rr = 0.35 * (i ? 1 : 0), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr), tt = t - i * 0.06; if (tt < 0) continue;
        const h = Math.round(70 * f.s * Math.sin(Math.min(1, tt / 0.7) * Math.PI) * (i ? 0.6 : 1)), w = i ? 3 : 5;
        for (let k = 0; k < h; k++) { const ww = Math.max(1, Math.round(w * (1 - k / (h + 4)) + Math.sin(k * 0.6 + t * 20))); L.r(x - ww - 1, y - k, ww * 2 + 2, 1, p.o, 0.85); L.r(x - ww, y - k, ww * 2, 1, k > h - 4 ? p.l : p.c, 1); if (ww > 2) L.r(x - ww + 1, y - k, 1, 1, p.l, 0.8); } }
      L.pinta(ctx); break; }
    case 'velo': { // el humo de la maldición que sube del maldito (o del hoyo): bocanadas oscuras de su color que se deshacen
      const m = f.m, [qx, qy] = m ? aP(m.x, m.y) : [px, py], x0 = Math.round(qx), y0 = Math.round(qy), a = Math.min(1, t / 0.12) * (1 - u), al = m ? altoCuerpo(m) : 40 * f.s;
      for (let i = 0; i < Math.round(7 * KT()); i++) { const v = ((t * 0.9 + i / 7) % 1), x = x0 + Math.round(Math.sin(i * 2.3 + t * 3) * 9), y = y0 - Math.round(v * al * 1.15) - 4, br = Math.round(4 + 7 * v);
        for (let yy = -br; yy <= br; yy++) { const w = Math.round(br * Math.sqrt(1 - (yy / (br + 0.5)) ** 2)); L.r(x - w - 1, y + yy, w * 2 + 2, 1, p.o, a * 0.65 * (1 - v)); L.r(x - w, y + yy, w * 2, 1, yy < -br * 0.3 ? p.c : p.e, a * 0.7 * (1 - v)); } }
      L.pinta(ctx); break; }
    case 'glifo': { // la marca grande que baja sobre el sello: grande y lejos, se clava a su tamaño con un aro y se apaga
      const id = f.id ?? 'amplificar', k = Math.min(1, t / 0.22), esc = k < 1 ? 5 - Math.round(2 * k) : 3, g = conFormaLuz() && GLIFO[id] ? glifoDeLuz(id, GLIFO[id], esc * 1.15, RAMPA_MAL[id] ?? 'violeta', t * 12) : glifoImg(id, esc); if (!g) break;
      const y = py - Math.round(f.z * (0.6 + 0.4 * (1 - k))) - Math.round(Math.sin(t * 5) * 2), a = Math.min(1, (1 - u) * 2.5) * Math.min(1, t / 0.08);
      if (k >= 1 && t < 0.45) { const R0 = Math.round(10 + 40 * (t - 0.22)); for (let i = 0; i < 24; i++) { const an = (i / 24) * 6.2832; L.r(px + Math.cos(an) * R0, y - g.c.height / 2 + Math.sin(an) * R0 * 0.6, 2, 2, f.p.c, (1 - (t - 0.22) / 0.23) * 0.9); } L.pinta(ctx); }
      pegaL(ctx, g, px, y, a); break; }
    case 'corte': { // Carne abierta: dos tajos que se abren en el pecho del maldito, rojos con el canto oscuro
      const m = f.m; if (!m) break; const [qx, qy] = aP(m.x, m.y), x0 = Math.round(qx), y0 = Math.round(qy - altoCuerpo(m) * 0.55), ab = Math.min(1, t / 0.08), a = Math.min(1, (1 - u) * 2);
      for (const [dx, sg] of [[-3, 1], [4, -1]] as [number, number][]) for (let k = 0; k < Math.round(14 * ab); k++) { const x = x0 + dx + (k - 7) * sg, y = y0 + (k - 7); L.r(x - 1, y - 1, 3, 3, p.o, a * 0.8); L.r(x, y, 2, 1, k > 4 && k < 10 ? p.l : p.c, a); }
      L.pinta(ctx); break; }
    case 'animas': { // el Lamento: las ánimas salen gritando en espiral desde el héroe (cada una con su profundidad, en itemsNigromante)
      for (let i = 0; i < (f.pts?.length ?? 0); i++) { if (soloEl && !soloEl.has(i)) continue; const s = animaEn(f, i); if (!s) continue; const [ax, ay] = aP(s.x, s.y), im = calaveraDeLuz(s.dx, s.dy, s.esc, i % 4 === 0 ? 'animas' : 'violeta', t * 13 + i * 1.7, 0.5 + 0.5 * Math.abs(Math.sin(t * 6 + i))); pegaL(ctx, im, Math.round(ax), Math.round(ay - s.z), s.a); }
      break; }
    case 'rayas': { // el pavor: rayas que salen del centro por el piso, como gente que huye
      const a = 1 - u; for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.2832 + hsh(f.sem, i) * 0.3, r0 = f.r * (0.2 + 0.7 * u), r1 = r0 + 0.6; for (let k = 0; k < 6; k++) { const rr = r0 + (r1 - r0) * k / 6; L.r(px + Math.cos(an) * rx(rr), py + Math.sin(an) * ry(rr), 2, 1, k < 2 ? p.l : p.c, a * (1 - k / 7)); } }
      L.pinta(ctx); break; }
    case 'tajoHueso': { // el golpe con el cetro: una media luna de hueso con el canto morado y la estrella del alma
      const a = 1 - u, ang = f.ang ?? 0, R0 = 16 + 10 * u, y0 = py - f.z;
      for (let i = 0; i <= 14; i++) { const v = i / 14, an = ang - 1.2 + v * 2.4, x = px + Math.cos(an) * R0, y = y0 + Math.sin(an) * R0 * 0.6, w = Math.max(1, Math.round(3 * Math.sin(v * Math.PI)));
        L.r(x - 1, y - 1, w + 2, w + 1, PAL.alma.o, a * 0.8); L.r(x, y - 1, w, w, v > 0.3 && v < 0.7 ? PAL.hueso.l : PAL.hueso.c, a); }
      L.r(px - 1, y0 - 4, 2, 8, PAL.alma.l, a); L.r(px - 4, y0 - 1, 8, 2, PAL.alma.l, a);
      L.pinta(ctx); break; }
  }
}
// las piezas sueltas, por franjas de hondura (no se suman: tapan)
function dibPiezas(ctx: CanvasRenderingContext2D, aP: AP, lista: Pz[]) {
  const L = LA; for (const q of lista) { if (q.t < 0) continue; const [x0, y0] = aP(q.x, q.y), x = Math.round(x0), y = Math.round(y0 - q.z), u = q.t / q.d, a = Math.ceil((q.quieto ? Math.min(1, (q.d - q.t) * 1.5) : q.alma ? Math.min(1, (1 - u) * 2) : 1) * 4) / 4; // (de a cuartos: menos colores distintos, menos rellenos)
    if (q.alma) { L.r(x - 1, y, q.s + 2, q.s, PAL.alma.o, a * 0.6); L.r(x, y - 1, q.s, q.s, q.c, a); continue; }
    L.r(x - 1, y - 1, q.s + 2, q.s + 1, '#120c08', a * 0.8); L.r(x, y - 1, q.s, q.s, q.c, a); }
  L.pinta(ctx);
}

// ---------------------------------------------------------------- los proyectiles: la pica, los dientes y las vértebras
/** Si el proyectil es del nigromante y lo dibuja este módulo. */
export function proyNigromante(p: any): boolean {
  if (!p?.deHeroe || !nigromanteVivo()) return false; const id = p.hab?.id;
  return id === 'lanza_hueso' || id === 'dientes_tumba' || id === 'espiral_huesos' || (!id && p.efecto === 'lanza_hueso' && mio());
}
export function proyectilNigromante(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  if (!proyNigromante(p)) return false;
  const id = p.hab?.id ?? 'lamento', sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, ang = Math.atan2(sy, sx), z = (modoB() ? 40 : 32), y = py - z, nace = Math.min(1, p.t / 0.06);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
  if (id === 'dientes_tumba' && hayBestias()) { const tb = Math.sin(p.t * 30 + p.x * 5) * 0.16, s = colmilloDeLuz(ang + tb, 1.35, 'hueso', p.t * 22 + p.x, (Math.round(p.vx * 7 + p.vy * 3) & 1) ? 1 : -1), s2 = colmilloDeLuz(ang + tb, 1, 'violeta', p.t * 22 + 2, 1); for (let g = 2; g >= 1; g--) pega(ctx, s2, px - Math.cos(ang) * g * 9, y - Math.sin(ang) * g * 9, nace * (0.5 - g * 0.16)); pega(ctx, s, px, y, nace); } // (23 dic 2026: colmillos de verdad con su llama, render/bestias_luz.ts)
  else if (id === 'dientes_tumba') { { const L = LA; for (let k = 1; k < 7; k++) L.r(px - Math.cos(ang) * k * 3, y - Math.sin(ang) * k * 3, 2, 1, k < 3 ? PAL.sangre.c : PAL.sangre.e, (0.7 - k * 0.1) * nace); L.pinta(ctx); } pega(ctx, spriteGira('diente', p.t * 22 + p.x * 3, 1.7, PAL.hueso), px, y, nace); }
  else if (id === 'espiral_huesos') { const giro = p.t * 18;
    for (let g = 3; g >= 1; g--) { const gx = px - Math.cos(ang) * g * 6, gy = y - Math.sin(ang) * g * 6; pega(ctx, spriteGira('vertebra', giro - g * 0.6, 1.5, PAL.alma, PAL.alma.l), gx, gy, nace * 0.3 * (4 - g)); }
    pega(ctx, spriteGira('vertebra', giro, 1.7, PAL.hueso), px, y, nace); }
  else { // la pica: la estela de polvo de hueso detrás y la pica entera
    const L = LA; for (let k = 1; k < 12; k++) { const x = px - Math.cos(ang) * (22 + k * 2.4), yy = y - Math.sin(ang) * (22 + k * 2.4) + Math.round(Math.sin(k * 1.7 + p.t * 30)); L.r(x, yy, 2, 1, k < 5 ? PAL.hueso.c : PAL.hueso.e, (0.8 - k * 0.06) * nace); }
    L.pinta(ctx); pega(ctx, spriteGira('pica', ang, id === 'lamento' ? 1.25 : 1.7, PAL.hueso), px, y, nace); }
  ctx.restore(); return true;
}

/** Todo lo del nigromante en el orden del mundo. */
export function itemsNigromante(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!nigromanteVivo()) return [];
  const out: Item[] = [];
  for (const f of fxs) { if (f.t < 0 && f.k !== 'puas') continue;
    const fxp = f.m && f.k === 'jaula' ? f.m.x + f.m.y : f.x + f.y;
    // (6 dic) cada púa con la profundidad de donde brota (de a cubetas): la mitad de adelante iba con la del centro más 0,9 del radio
    // y las de un costado se pintaban encima del muro o la casa que tenían delante (bajo_lo_alto.ts, `__poderesEncima`)
    if (f.k === 'puas' && f.pts && !poderesEncima()) { cubetasPts(f.x, f.y, f.pts, out, (s) => () => { soloEl = s; try { dibFx(ctx, f, aP, j, 0); } finally { soloEl = null; } }); continue; }
    if (f.k === 'puas') { out.push({ que: f.k, mo: 'nigromante', caja: CJ[f.k], ax: f.x, ay: f.y, prof: fxp - 0.02, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'nigromante', caja: CJ[f.k], ax: f.x, ay: f.y, prof: fxp + (f.r ?? 1) * 0.9, draw: () => dibFx(ctx, f, aP, j, 2) }); continue; }
    if (f.k === 'animas') { for (let i = 0; i < (f.pts?.length ?? 0); i++) { const s = animaEn(f, i); if (!s) continue; const solo = new Set([i]); out.push({ ax: s.x, ay: s.y, prof: s.x + s.y + 0.12, draw: () => { soloEl = solo; try { dibFx(ctx, f, aP, j, 0); } finally { soloEl = null; } } }); } continue; }
    if (f.k === 'jaula') { out.push({ que: f.k, mo: 'nigromante', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: 0.9, lado: -1 }, prof: fxp - 0.04, draw: () => dibFx(ctx, f, aP, j, 1) }); out.push({ que: f.k, mo: 'nigromante', caja: CJ[f.k], ax: f.x, ay: f.y, rodea: { r: 0.9, lado: 1 }, prof: fxp + 0.06, draw: () => dibFx(ctx, f, aP, j, 2) }); continue; }
    const plano = f.k === 'sigilo' || f.k === 'rayas' || f.k === 'charco' || f.k === 'grietas' || f.k === 'onda' || f.k === 'astillasPiso' || f.k === 'hoyo';
    out.push({ que: f.k, mo: 'nigromante', caja: CJ[f.k], ax: f.x, ay: f.y, prof: plano ? -1e6 + fxp + (f.k === 'hoyo' ? 0.7 : 0.5) : fxp + (f.k === 'mano' ? 0.02 : f.k === 'tajoHueso' ? 0.3 : 0.1), draw: () => dibFx(ctx, f, aP, j) });
  }
  // las piezas en franjas de media casilla
  if (pzs.length) { const cub = new Map<number, Pz[]>(), fino = !poderesEncima(); // (6 dic: con `fino`, cubetas de media casilla y a lo ancho, cada una con su ancla: bajo_lo_alto.ts)
    for (const q of pzs) { if (q.t < 0) continue; const k = fino ? Math.round((q.x + q.y) * 2) * 1000 + Math.round((q.x - q.y) * 0.4) : Math.round(q.x + q.y); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
    for (const [k, v] of cub) out.push({ ...(fino ? { ax: v[0].x, ay: v[0].y, prof: Math.round((v[0].x + v[0].y) * 2) / 2 + 0.15 } : { prof: k + 0.15 }), draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; dibPiezas(ctx, aP, v); ctx.restore(); } }); }
  // las marcas de las maldiciones sobre cada maldito
  for (const [m, mk] of marcas) { const id = mk.id === 'jaula_costillas' ? null : mk.id; if (!id || m.muerto) continue;
    // (el aro de su color a los pies: de lejos se sabe quién está maldito y con qué)
    out.push({ prof: -1e6 + m.x + m.y + 0.45, draw: () => { const [x0, y0] = aP(m.x, m.y), p = PAL[id] ?? PAL.alma, ap = Math.min(1, (j.t - mk.t0) / 0.2) * Math.min(1, (mk.hasta - j.t) / 0.4), rr = 0.42 * Math.max(0.8, Math.min(1.8, m.escala ?? 1));
      ctx.save(); ctx.imageSmoothingEnabled = false; pegaL(ctx, hornea(`ap|${id}|${rr}`, 50, 26, 25, 13, (L, cx, cy) => { anillo(L, cx, cy, rr, 2, p.o, 0.8, 1); anillo(L, cx, cy, rr, 1, p.c, 0.95); }), Math.round(x0), Math.round(y0), ap * (0.75 + 0.25 * Math.sin(j.t * 4 + m.id))); ctx.restore(); } });
    out.push({ ax: m.x, ay: m.y, prof: m.x + m.y + 0.08, draw: () => { const [x0, y0] = aP(m.x, m.y), ed = j.t - mk.t0, ap = Math.min(1, ed / 0.2), se = Math.min(1, (mk.hasta - j.t) / 0.4), esc = E.tactil ? 2 : 2, g = conFormaLuz() && GLIFO[id] ? glifoDeLuz(id, GLIFO[id], 1.9, RAMPA_MAL[id] ?? 'violeta', j.t * 9 + m.id) : glifoImg(id, esc); if (!g) return;
      const y = Math.round(y0 - altoCuerpo(m) - 10 - Math.round(Math.sin(j.t * 3 + m.id) * 1.5) - (ap < 1 ? (1 - ap) * 8 : 0)), x = Math.round(x0);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      // (el velo oscuro detrás: la marca se lee sobre la arena y sobre la nieve)
      pega(ctx, g, x, y, ap * se);
      // lo que suelta cada marca: la gota del pútrido y del sifón, la grieta del vidrio que brilla, el polvo de los siglos
      if (id === 'toque_putrido' || id === 'sifon_vida' || id === 'amplificar') { const v = (ed * 1.3 + m.id * 0.17) % 1, p = PAL[id]; ctx.globalAlpha = ap * se * (1 - v); ctx.fillStyle = p.o; ctx.fillRect(x - 1, y + 1 + Math.round(v * 22), 3, 3); ctx.fillStyle = p.c; ctx.fillRect(x, y + 1 + Math.round(v * 22), 2, 2); }
      ctx.restore(); } });
  }
  // los cadáveres que se pueden usar: un charco de sombra con el canto de hueso a trazos (se leen en el piso entre lo demás)
  if (mio()) for (const m of j.monstruos as any[]) { if (!cadaverUsable(m) || Math.hypot(m.x - j.heroe.x, m.y - j.heroe.y) > 14) continue;
    out.push({ prof: -1e6 + m.x + m.y + 0.4, draw: () => { const [x0, y0] = aP(m.x, m.y), x = Math.round(x0), y = Math.round(y0), a = Math.min(1, (m.tMuerto - 0.6) / 0.5) * (0.85 + 0.15 * Math.sin(j.t * 2 + m.id));
      ctx.save(); ctx.imageSmoothingEnabled = false; pegaL(ctx, hornea('cad', 52, 22, 26, 11, (L, cx, cy) => { mancha(L, cx, cy, 0.95, '#0c0612', 0.42, 3, 0.15); for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.2832, xx = cx + Math.cos(an) * 21, yy = cy + Math.sin(an) * 9; L.r(xx - 1, yy, 3, 1, i % 3 ? PAL.alma.e : PAL.hueso.e, 0.9); } }), x, y, a); ctx.restore(); } }); }
  // (`__medirNigromante`: lo que cuesta el dibujo por cuadro en `__nigromanteMs`, para t2984)
  const w = window as any; if (w.__medirNigromante) { w.__nigromanteMs ??= { ms: 0, cuadros: 0 }; w.__nigromanteMs.cuadros++; for (const it of out) { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); w.__nigromanteMs.ms += performance.now() - t0; }; } }
  return out;
}

/** Las luces del nigromante: contenidas (el alma, la sangre, la brasa de la Legión, la podredumbre). */
export function lucesNigromante(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!nigromanteVivo()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'sigilo' && f.t < 1.2) out.push({ x: px, y: py, h: 8, r: 40 + (f.r ?? 2) * 18, c: f.p.rgb, k: 0.45 * (1 - f.t / 1.2) });
    else if (f.k === 'animas') { for (let i = 0; i < (f.pts?.length ?? 0); i += 3) { const s = animaEn(f, i); if (!s) continue; const [ax, ay] = aP(s.x, s.y); out.push({ x: ax, y: ay, h: s.z, r: 78, c: PAL.alma.rgb, k: 0.42 * s.a }); } }
    else if (f.k === 'reventon') out.push({ x: px, y: py, h: 16, r: 70 * f.s, c: f.p.rgb, k: 0.5 * (1 - u) });
    else if (f.k === 'hoyo' && f.t < 0.8) out.push({ x: px, y: py, h: 6, r: 50, c: f.p === PAL.tierra ? PAL.alma.rgb : f.p.rgb, k: 0.35 * (1 - f.t / 0.8) });
    else if (f.k === 'geiser') out.push({ x: px, y: py, h: 30, r: 80, c: PAL.sangre.rgb, k: 0.4 * (1 - u) });
    else if (f.k === 'craneo' && (f.id === 'condena' || f.id === 'terror')) out.push({ x: px, y: py, h: f.z, r: 70, c: PAL.alma.rgb, k: 0.3 * (1 - u) });
  }
  for (const p of j.proyectiles as any[]) { if (!proyNigromante(p) || p.hab?.id !== 'espiral_huesos' || (globalThis as any).__vivo7?.('espiral_huesos')) continue; const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: 30, r: 40, c: PAL.alma.rgb, k: 0.3 }); }
  return out.slice(0, 16);
}
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__nigromantePrueba = { fx, reventar, puasEn, sigilo, marcar, PAL };
