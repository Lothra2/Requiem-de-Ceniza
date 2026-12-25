// Los poderes de la arcanista rehechos (5 dic 2026, Rick juega la arcanista en el modo B). Como los del templario (render/templario.ts):
// cada poder con su forma, de pixel a puntos enteros y por capas (el cuerpo oscuro que tapa, el color del elemento y el filo claro),
// lo que queda en el piso un rato y su luz en luces.ts. Tres materias:
// - Fuego: el piso que se quema y se enfría de brasa a marca negra, lenguas de fuego de pixel que se quedan ardiendo, humo que sube,
//   la lanza de magma con su costra y las gotas que caen y quedan en charcos, la sombra del astro que crece antes de caer, el sol negro
//   con su corona que se traga el aire y revienta en fuego negro.
// - Escarcha: cristales que crecen del piso y se derriten, la escarcha en estrella que se queda, la niebla fría, el carámbano y la
//   astilla de verdad, el orbe facetado que gira, el sepulcro de hielo que encierra a cada blanco y se rompe, carámbanos que caen en la
//   Tormenta blanca y el glaciar de la Edad del hielo.
// - Rayo: la marca quemada en estrella con las puntas al blanco azul, el piso que chisporrotea en aro, el Arco voltaico violeta y el
//   Rayo saltarín azul (salto a salto, cada uno con su marca), el rayo del cielo del Paso de tormenta, la nube de la Tempestad que
//   descarga sobre cada blanco y la Furia del firmamento.
// Además: las cargas guardadas giran como tres gemas alrededor del pecho y, al gastarse, revientan en su elemento; la gema del báculo
// se enciende del elemento que conjura; en la mano, mientras carga, lo del elemento (lenguas, cristales que se juntan, arcos chicos);
// y el golpe con el báculo suelta su chispa arcana. `__arcanistaVieja` vuelve a todo lo de antes. Solo es dibujo: daño, alcance,
// tiempos y la partida no cambian.
import { bolaDeFuego, colorDePaletas, fluidoDe, llamasListas, polvoEn, ponerFx, regadosFx } from './llamas';
import { nubeGas } from './druida';
import { ZONAS } from '../mundo/actos';
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { chispasLibres } from './energia';
import { prender, bolaFuego, anilloFuego } from './fuego_especial';
import { Sonido } from '../audio/sonido';
import { cajasDe, type Caja, poderesEncima } from './bajo_lo_alto';
import { Lote, aro, grietasDe, pintaGrietas, aura, pega, mezcla, pintaMat, type Pal, type Grieta } from './templario';
import { manoAhora, puntaAhora } from './peso_poder';
import { HABILIDADES } from '../datos/clases';
import { tamanoViejo, kSprite } from './tamano_poder';
import { poderes3b, vivo3b } from './poderes3b';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number }; caja?: Caja; que?: string; mo?: string }
const CJ = cajasDe('arcanista'); // (lo que ocupa cada dibujo, para que lo alto de al lado no lo corte: render/bajo_lo_alto.ts)

export const arcanistaViva = () => { const w = window as any; return !w.__sinPoderesVivos && !w.__sinMateria && !w.__arcanistaVieja; };
const HABS_A = new Set(['saeta_ignea', 'brasas_saltarinas', 'bola_fuego', 'muro_fuego', 'combustion', 'lanza_magma', 'meteoro', 'sol_negro', 'esquirla', 'armadura_escarcha',
  'nova_escarcha', 'carambano', 'sepulcro_hielo', 'orbe_glacial', 'orbe_glacial_esquirla', 'ventisca', 'edad_hielo', 'chispa', 'latido_galvanico', 'arco_voltaico', 'rayo_cadena',
  'descarga_prismatica', 'paso_tormenta', 'tempestad', 'furia_firmamento']);
export const esArcanista = (hab: string | undefined) => !!hab && HABS_A.has(hab);
const HAB = new Map(HABILIDADES.map((h) => [h.id, h]));
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a);
const KT = () => (E.tactil ? 0.5 : 1);
const modoB = () => (window as any).__modoAnim === 'b';
let jRef: Juego | null = null;
export const heroeArcanista = () => arcanistaViva() && jRef?.heroe?.d?.clase === 'arcanista';

// ---------------------------------------------------------------- paletas: cuerpo oscuro, color, filo, el escalón de abajo
const PAL: Record<string, Pal> = {
  fuego: { o: '#3a0c02', c: '#ff7418', l: '#ffe27a', e: '#c42a08', rgb: [255, 130, 40] },
  magma: { o: '#1c0a06', c: '#ff5410', l: '#ffc850', e: '#5a2418', rgb: [255, 100, 30] },
  negro: { o: '#050208', c: '#3a1238', l: '#ff8a3a', e: '#b81c0a', rgb: [200, 70, 40] },
  rajaNegra: { o: '#050208', c: '#8a1c10', l: '#ff7424', e: '#3a0c08', rgb: [255, 90, 30] },
  hielo: { o: '#0e2440', c: '#78c4f4', l: '#d6eefc', e: '#3a78b8', rgb: [150, 210, 255] },
  escarcha: { o: '#24425e', c: '#a8d0ec', l: '#d4eaf8', e: '#6aa2cc', rgb: [190, 225, 255] },
  rayo: { o: '#0a1040', c: '#6c8cff', l: '#a8bcff', e: '#3a50d0', rgb: [130, 160, 255] },
  volt: { o: '#180836', c: '#a47cff', l: '#c4a8ff', e: '#6a4ad0', rgb: [170, 120, 255] },
  arcano: { o: '#1a0a30', c: '#b070ff', l: '#dcc4ff', e: '#7040d0', rgb: [180, 120, 255] },
};
const ROCA: Pal = { o: '#120806', c: '#4a3028', l: '#7a5440', e: '#2c1a12', rgb: [255, 100, 30] };
const palElem = (el: string | undefined): Pal => el === 'fuego' ? PAL.fuego : el === 'frio' ? PAL.hielo : el === 'rayo' ? PAL.rayo : PAL.arcano;
// (las chispas se suman, energia.ts: segunda pasada, un escalón más hondas; de a treinta sobre la heroína o el blanco llegaban a blanco)
const C_FUEGO: RGB[] = [[240, 170, 80], [230, 110, 30], [190, 50, 14]];
const C_HIELO: RGB[] = [[140, 186, 236], [100, 156, 226], [64, 112, 200]];
const C_RAYO: RGB[] = [[120, 140, 250], [96, 120, 240], [66, 84, 220]];
const C_NEGRO: RGB[] = [[255, 140, 60], [180, 40, 20], [40, 14, 30]];
const C_VOLT: RGB[] = [[170, 130, 250], [140, 100, 240], [96, 60, 210]];
const C_BRASA: RGB[] = [[255, 196, 90], [240, 110, 30], [180, 50, 14], [90, 30, 16]];
const LA = new Lote(), LB = new Lote();
/** `__arcanistaVieja2`: lo de la segunda pasada (reventón de capas, nube, sol negro propio, sin lenguas sobre el fuego de Doom) vuelve a la primera. */
const vieja2 = () => !!(window as any).__arcanistaVieja2;

// ---------------------------------------------------------------- formas de pixel que giran (armadas una vez por rumbo y tamaño)
// 0 nada, 1 cuerpo oscuro, 2 color, 3 filo claro, 4 lo encendido (grietas de lava, el alma del hielo), 5 el color en sombra
type FnForma = (u: number, v: number) => number;
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const FORMAS: Record<string, { f: FnForma; R: number }> = {
  // la lanza de magma: la punta de roca, el asta gruesa de costra con las grietas al rojo y la cola que se deshace
  lanza: { R: 26, f: (u, v) => { const a = Math.abs(v);
    let hw: number; if (u > 10) hw = Math.max(0, (22 - u) * 0.5); else if (u > -16) hw = 3.2 + Math.sin(u * 0.9) * 0.5; else hw = Math.max(0, 3.2 - (-16 - u) * 0.6);
    if (a > hw) return 0; const gr = hsh(Math.floor(u / 2), Math.floor(v / 1.5));
    if (Math.abs(v - Math.sin(u * 0.55) * 1.2) < 0.7 && u > -18 && u < 18) return u > 4 ? 3 : 4;
    if (gr > 0.86) return 4; if (a > hw - 1) return v < 0 ? 5 : 1; return gr > 0.5 ? 1 : 5; } },
  // el carámbano: largo, facetado (la cara de la luz y la de la sombra), el alma clara y la cola quebrada
  carambano: { R: 26, f: (u, v) => { if (u < -18 || u > 22) return 0; const hw = u > -12 ? 4.6 * (22 - u) / 34 : 4.6 * (1 - (-12 - u) / 10) + (hsh(Math.floor(v), 3) > 0.5 ? 1 : 0); const a = Math.abs(v);
    if (a > hw) return 0; if (a < 0.6 && u > -10) return 4; if (a > hw - 0.9) return v < 0 ? 3 : 1; return v < 0 ? 2 : 5; } },
  // la roca del Astro: un canto rodado irregular con la costra oscura y las grietas al rojo
  roca: { R: 14, f: (u, v) => { const an = Math.atan2(v, u), d = Math.hypot(u, v), rr = 9.5 + 2.2 * Math.sin(an * 3 + 1) + 1.3 * Math.sin(an * 5 + 2.4); if (d > rr) return 0;
    if (Math.abs(Math.sin(an * 4 + d * 0.5)) < 0.12 && d < rr - 1.5) return 4; if (Math.abs(u * 0.6 + v * 0.8 - 2 + Math.sin(u * 0.7) * 1.5) < 0.6) return 4; if (d > rr - 1.4) return v < 0 ? 3 : 1; return hsh(Math.floor(u / 2.5), Math.floor(v / 2.5)) > 0.55 ? 5 : 2; } },
  // la astilla de escarcha: chica, dos caras
  astilla: { R: 12, f: (u, v) => { if (u < -7 || u > 9) return 0; const hw = u > -2 ? 2.6 * (9 - u) / 11 : 2.6 * (u + 7) / 5; const a = Math.abs(v); if (a > hw) return 0; if (a > hw - 0.8) return v < 0 ? 3 : 1; return v < 0 ? 2 : 5; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function spriteGira(nom: string, ang: number, esc: number, p: Pal, emb = p.l) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}|${emb}`;
  let s = sprites.get(k); if (s) return s;
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, emb); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
}
/** El orbe glacial de frente: una esfera facetada (las caras giran con el cuadro), el canto oscuro, la luz arriba a la izquierda. */
function orbeImg(fr: number, esc: number) {
  const ek = Math.round(esc * 4) / 4, k = `orbe|${fr}|${ek}`; let s = sprites.get(k); if (s) return s;
  const r = 9 * ek, W = Math.ceil(r * 2) + 6, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d')!, mat = new Uint8Array(W * W), cx = W / 2, cy = W / 2, rot = (fr / 8) * Math.PI / 3;
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px + 0.5 - cx) / r, dy = (py + 0.5 - cy) / r, d = Math.hypot(dx, dy); if (d > 1) continue;
    const an = Math.atan2(dy, dx) + rot, cara = Math.floor(((an + Math.PI) / (Math.PI / 3)) % 6), anillo = d < 0.45 ? 0 : 1, luz = -dx * 0.6 - dy * 0.8;
    mat[py * W + px] = d > 0.88 ? 1 : d < 0.22 ? 4 : (cara + anillo) % 2 ? (luz > 0.1 ? 3 : 2) : (luz > 0.3 ? 2 : 5); }
  pintaMat(x, mat, W, W, PAL.hielo, '#ffffff'); s = { c, ox: W / 2, oy: W / 2 }; sprites.set(k, s); return s;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
type K = 'quema' | 'quemaRayo' | 'llamas' | 'humo' | 'onda' | 'grietas' | 'estallido' | 'cristales' | 'escarcha' | 'niebla' | 'sepulcro' | 'charco' | 'gota' | 'cae'
  | 'sombraCae' | 'solNegro' | 'estatica' | 'prisma' | 'chispaArcana' | 'nova' | 'reventon' | 'atrae' | 'astro' | 'critico';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; g?: Grieta[]; m?: any; vz?: number; pts?: number[][]; hecho?: boolean; ang?: number; fr?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 70 : 140);
/** (23 dic 2026) El fluido de cada paleta: los reventones, ondas, humos y nubes de la clase salen de la simulación (render/llamas.ts); null, lo de siempre. */
const fluido = colorDePaletas(PAL, { fuego: 'fuego', magma: 'fuego', negro: 'sombra', rajaNegra: 'sombra', hielo: 'frio', escarcha: 'frio', rayo: 'rayo', volt: 'rayo', arcano: 'sombra' });
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if ((o as any).pts && (o.k as string === 'llamas' || o.k as string === 'cristales' || o.k as string === 'puas')) (o as any).pts = regadosFx(o.x, o.y, (o as any).pts); if (fluidoDe(o as any, fluido((o as any).p ?? PAL.fuego))) return null; if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.fuego, ...o } as Fx; fxs.push(f); return f; }
((window as any).__limpiadores ??= []).push(() => { fxs.length = 0; cargasAnt = 0; nubeT = 0; });
(window as any).__arcanistaFx = fxs;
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
function unaVez(clave: string, t: number, ventana: number) { const u = golpeHecho.get(clave) ?? -9; if (t - u < ventana) return false; golpeHecho.set(clave, t); return true; }
/** Cristales en corro (o regados) alrededor de un punto: cada uno [dx, dy, alto, retraso]. */
function corroCristales(n: number, r0: number, r1: number, alto: number, retraso = 0, por = 0) {
  const pts: number[][] = []; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.5, rr = rnd(r0, r1); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, alto * rnd(0.55, 1.15), retraso + por * (rr / Math.max(0.01, r1))]); }
  return pts;
}
/** El pecho de un cuerpo en pantalla (el B tiene los cuerpos más altos). */
const pecho = (alto: number) => (modoB() ? alto * 1.25 : alto);

// ---------------------------------------------------------------- recetas: cada poder en el blanco
function fuegoQueda(x: number, y: number, r: number, d: number, n: number, p = PAL.fuego) {
  fx({ k: 'quema', x, y, d: d + 2.5, r, p });
  // (lo grande deja además el piso ardiendo con el fuego de Doom de la casa, render/fuego_especial.ts)
  // (con su alfa, sin sumarse: sumado sobre el blanco lo lavaba a blanco; y sobre el fuego de Doom las lenguas de pixel no se leían: no van)
  if (r >= 0.9) { prender(x, y, r, false, p === PAL.negro ? 'sombra' : 'infierno', d + 0.6, !vieja2() && (p === PAL.negro || !!(window as any).__fuegoTapa)); if (!vieja2()) return; }
  if (n <= 0) return;
  const pts: number[][] = []; for (let i = 0; i < n; i++) { const an = R() * 6.2832, rr = Math.sqrt(R()) * r * 0.9; pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.6, 1.2), rnd(0, 0.25)]); }
  fx({ k: 'llamas', x, y, d, r, p, pts });
}
function estallidoFuego(x: number, y: number, z: number, s: number, p = PAL.fuego) {
  fx({ k: 'estallido', x, y, z, d: 0.32 + 0.08 * s, s, p });
  fx({ k: 'onda', x, y, d: 0.36, r: 1.2 * s, p });
  chispas(x, y, z, 10 + 10 * s, p === PAL.negro ? C_NEGRO : C_FUEGO, 1.5, 3 + 2.5 * s, 0, 0, 6.3, 150, 1, 0.3, 0.7);
}
function hieloQueda(x: number, y: number, r: number, n: number, alto: number, d: number, retraso = 0, por = 0) {
  fx({ k: 'escarcha', x, y, d: d + 1.5, r: r * 1.15, p: PAL.escarcha });
  fx({ k: 'cristales', x, y, d, r, p: PAL.hielo, pts: corroCristales(n, r * 0.25, r, alto, retraso, por) });
}
function rayoQueda(x: number, y: number, r: number, p = PAL.rayo) { fx({ k: 'quemaRayo', x, y, d: 3.2, r, p }); }
/** Un rayo de pixel de (x, y) en el aire a (x2, y2): lo dibuja el arco del Rayo saltarín (poderes_vivos.ts). */
function rayoDe(j: Juego, x: number, y: number, za: number, x2: number, y2: number, zb: number, o: Record<string, unknown> = {}) {
  // (`arca`: luces.ts lo cuenta entre lo de la arcanista, a media luz y con el filo suave)
  j.efectos.push({ id: 'arco_cadena', x, y, x2, y2, t: 0, dir: 0, escala: 1, z: 0, dur: 0.36, za, zb, suelo: true, suave: true, arca: true, sem: Math.floor(R() * 1e6), ...o } as any);
}
const cerca = (j: Juego, x: number, y: number) => { let b: any = null, bd = 0.9; for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } return b; };

/** Un golpe de un poder de la arcanista en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeArcanista(ev: any): boolean {
  if (!arcanistaViva() || !esArcanista(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, hab = ev.hab as string;
  // el crítico: la estrella del color del poder (la horneada `fx_critico` es blanca: con los rayos de a varios llegaba a blanco, va oculta)
  if (ev.crit && !vieja2() && unaVez('crit' + Math.round(x * 3) + Math.round(y * 3), t, 0.2)) { const hb = HAB.get(hab); fx({ k: 'critico', x, y, z, d: 0.22, p: hab === 'sol_negro' ? PAL.negro : hab === 'arco_voltaico' ? PAL.volt : palElem(hb?.elem) }); }
  switch (hab) {
    case 'saeta_ignea': case 'brasas_saltarinas': {
      const s = hab === 'saeta_ignea' ? 0.8 : 0.6;
      estallidoFuego(x, y, z, s * (fuerte ? 1.3 : 1));
      fuegoQueda(x, y, hab === 'saeta_ignea' ? 0.45 : 0.35, 0.9, 3);
      return true;
    }
    case 'bola_fuego': case 'descarga_prismatica': {
      if (hab === 'descarga_prismatica') return golpePrisma(j, ev, z);
      if (ev.area) { if (unaVez('bolaA' + Math.round(x * 4) + Math.round(y * 4), t, 0.2)) chispas(x, y, z, 4, C_FUEGO, 1, 2.5); return true; }
      // (el reventón grande va con el efecto de la explosión, en efectoArcanista: revienta aunque choque contra un muro; aquí, lo del blanco)
      if (vieja2()) { if (!unaVez('bola', t, 0.12)) return true; estallidoFuego(x, y, z, 1.6); fx({ k: 'onda', x, y, d: 0.42, r: 2.1, p: PAL.fuego, t: -0.04 }); fuegoQueda(x, y, 1.2, 1.6, 8);
        fx({ k: 'humo', x, y, z: z * 0.6, d: 1.6, s: 1, p: PAL.fuego }); fx({ k: 'grietas', x, y, d: 2.2, g: grietasDe(6, 1.4, Math.floor(R() * 1e6)), p: PAL.fuego }); sacude(fuerte ? 0.32 : 0.24); son('explosion', x, y, 0.35, 1.25); return true; }
      chispas(x, y, z, fuerte ? 8 : 5, C_BRASA, 1.5, 3.5, ev.ux, ev.uy, 2.4, 110, 1, 0.3, 0.6);
      return true;
    }
    case 'lanza_magma': {
      chispas(x, y, z, 12, [[255, 200, 90], [255, 90, 20], [90, 30, 14]], 2, 5, ev.ux, ev.uy, 1.8, 120, 2, 0.4, 0.9);
      fx({ k: 'estallido', x, y, z, d: 0.3, s: 0.9, p: PAL.magma });
      fx({ k: 'charco', x: x + ev.ux * 0.3, y: y + ev.uy * 0.3, d: 4, r: 0.55 });
      fx({ k: 'quema', x, y, d: 3.5, r: 0.6, p: PAL.magma });
      sacude(0.12); return true;
    }
    case 'combustion': {
      if (!unaVez('comb', t, 0.3)) return true;
      fx({ k: 'quema', x, y, d: 5, r: 1.7, p: PAL.fuego });
      fx({ k: 'grietas', x, y, d: 2.4, g: grietasDe(9, 1.9, Math.floor(R() * 1e6)), p: PAL.fuego });
      // (el corro de lenguas va solo en la primera pasada: la Combustión ya deja su fuego de Doom y encima no se leían)
      if (vieja2()) { const pts: number[][] = []; for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.2832 + R() * 0.3, rr = rnd(0.9, 1.7); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.7, 1.3), 0.05 + rr * 0.08]); } fx({ k: 'llamas', x, y, d: 2.2, r: 1.7, p: PAL.fuego, pts }); }
      return true;
    }
    case 'meteoro': case 'sol_negro': {
      // (lo de donde cae va con el área, en seguir: cae aunque no haya nadie)
      chispas(x, y, z, 6, hab === 'sol_negro' ? C_NEGRO : C_FUEGO, 1, 3); return true;
    }
    case 'muro_fuego': { if (unaVez('muroG' + Math.round(x * 3) + Math.round(y * 3), t, 0.45)) chispas(x, y, z * 0.5, 5, C_FUEGO, 0.8, 2, 0, 0, 6.3, 120); return true; }
    case 'esquirla': case 'orbe_glacial_esquirla': {
      chispas(x, y, z, 8, C_HIELO, 1.5, 4, ev.ux, ev.uy, 2.2, 90, 1, 0.3, 0.6);
      fx({ k: 'estallido', x, y, z, d: 0.22, s: hab === 'esquirla' ? 0.6 : 0.45, p: PAL.hielo });
      hieloQueda(x, y, 0.45, hab === 'esquirla' ? 4 : 2, 12, 1.4);
      return true;
    }
    case 'carambano': {
      chispas(x, y, z, 14, C_HIELO, 2, 5.5, ev.ux, ev.uy, 1.6, 110, 1, 0.3, 0.7);
      fx({ k: 'estallido', x, y, z, d: 0.26, s: 0.85, p: PAL.hielo });
      hieloQueda(x, y, 0.7, 6, 20, 1.8);
      sacude(0.1); return true;
    }
    case 'orbe_glacial': { chispas(x, y, z, 5, C_HIELO, 1, 3); if (!ev.area) hieloQueda(x, y, 0.4, 3, 12, 1.2); return true; }
    case 'nova_escarcha': case 'edad_hielo': {
      // cada uno que toca queda con su escarcha y unos cristales a los pies (la Edad del hielo: encerrado en su sepulcro)
      const m = cerca(j, x, y);
      if (hab === 'edad_hielo' && m) ponerSepulcro(m, Math.min(3.5, Math.max(1.4, m.congelado || 2)));
      hieloQueda(x, y, 0.5, 4, 14, 2);
      chispas(x, y, z, 6, C_HIELO, 1, 3, ev.ux, ev.uy, 2, 90);
      return true;
    }
    case 'sepulcro_hielo': {
      const m = cerca(j, x, y);
      if (m && unaVez('sep' + m.id, t, 0.3)) { ponerSepulcro(m, Math.min(3.5, Math.max(1.2, m.congelado || 2))); hieloQueda(x, y, 0.8, 7, 18, Math.min(3.5, Math.max(1.2, m.congelado || 2)) + 0.3); }
      chispas(x, y, z, 10, C_HIELO, 1.5, 3.5, 0, 0, 6.3, 120);
      return true;
    }
    case 'ventisca': { if (unaVez('vent' + Math.round(x * 3) + Math.round(y * 3), t, 0.45)) { fx({ k: 'escarcha', x, y, d: 2, r: 0.5, p: PAL.escarcha }); chispas(x, y, z, 4, C_HIELO, 1, 2.5); } return true; }
    case 'chispa': { rayoQueda(x, y, 0.35); chispas(x, y, z, 8, C_RAYO, 1.5, 4, 0, 0, 6.3, 110, 1, 0.15, 0.35); fx({ k: 'estallido', x, y, z, d: 0.18, s: 0.5, p: PAL.rayo }); return true; }
    case 'latido_galvanico': { rayoQueda(x, y, 0.4); chispas(x, y, z, 6, C_RAYO, 1.5, 3.5, ev.ux, ev.uy, 2, 100, 1, 0.15, 0.35); return true; }
    case 'arco_voltaico': case 'rayo_cadena': {
      const v = hab === 'arco_voltaico', p = v ? PAL.volt : PAL.rayo;
      rayoQueda(x, y, v ? 0.45 : 0.6, p);
      fx({ k: 'estallido', x, y, z, d: 0.2, s: v ? 0.6 : 0.85, p });
      fx({ k: 'onda', x, y, d: 0.28, r: v ? 0.8 : 1.1, p });
      chispas(x, y, z, v ? 8 : 12, v ? C_VOLT : C_RAYO, 2, 5, ev.ux, ev.uy, 2.6, 120, 1, 0.15, 0.4);
      return true;
    }
    case 'tempestad': { rayoQueda(x, y, 0.7); fx({ k: 'onda', x, y, d: 0.3, r: 1.2, p: PAL.rayo }); chispas(x, y, z, 10, C_RAYO, 2, 5, 0, 0, 6.3, 140, 1, 0.15, 0.4); return true; }
    case 'furia_firmamento': { chispas(x, y, z, 6, C_RAYO, 2, 4.5, 0, 0, 6.3, 120, 1, 0.15, 0.35); return true; }
    case 'paso_tormenta': case 'armadura_escarcha': return true;
  }
  return false;
}
const conFluido = () => !(window as any).__poderesDisco && llamasListas();
/** La cola del Astro: por donde pasa deja estallidos simulados que nacen blancos, se enfrían a rojo y se van en humo (el mismo recorrido de `astro`). */
function colaAstro(x: number, y: number, d: number) {
  const n = E.tactil ? 11 : 20; for (let i = 0; i < n; i++) { const tt = d * ((i + 0.4) / n), q = (tt / d) ** 1.5, dx = 100 * (1 - q), z = 250 * (1 - q); ponerFx(i > n * 0.55 ? (i & 1 ? 'estallido_s1' : 'estallido_s2') : 'estallido_c' + (1 + (i % 3)), 'fuego', x, y, { ox: dx + rnd(-2.5, 2.5), z: Math.max(0, z - 6 + rnd(-1.3, 1.3)), t: -tt, vel: 1.35, luz: i % 4 ? 0 : 0.6, prof: 0.2 }); } // (el pie de cada bocanada es donde va a pegar: corrido por el piso caía adentro de la estatua de al lado)
}
/** Donde cae el Astro o el Sol negro: el cráter quemado, las grietas al rojo, el fuego que queda, dos ondas, el reventón, el humo y la roca que salta. */
function impactoAstro(cx: number, cy: number, sol: boolean) {
  const p = sol ? PAL.negro : PAL.fuego; if (conFluido()) { polvoEn(cx, cy, 4, null, 0.95); if (!sol) bolaDeFuego(cx, cy, 80, 'fuego', { z: 4 }); }
  const solChico = sol && vivo3b('sol_negro') && !(window as any).__solNegroViejo; // (13 dic: el fuego morado de 2,8 casillas lavaba la pantalla entera)
  if (!solChico) prender(cx, cy, sol ? 2.8 : 2.2, false, sol ? 'sombra' : 'infierno', sol ? 4 : 3.2, !vieja2() && (sol || !!(window as any).__fuegoTapa));
  else anilloFuego(cx, cy, 1.85, 2.4, 'sombra', 14); // (13 dic, tercera vuelta: ni el manchón morado ni las púas en hilera: un aro bajo de fuego de Doom negro alrededor del cráter)
    fx({ k: 'quema', x: cx, y: cy, d: sol ? 7 : 6, r: sol ? 3.3 : 2.5, p });
    fx({ k: 'grietas', x: cx, y: cy, d: sol ? 3.6 : 3, g: grietasDe(sol ? 14 : 10, sol ? 3.4 : 2.6, Math.floor(R() * 1e6)), p });
    if (vieja2()) { const pts: number[][] = []; const n = Math.round((sol ? 13 : 10) * KT()), rr0 = sol ? 3 : 2.2; for (let i = 0; i < n; i++) { const an = R() * 6.2832, rr = Math.sqrt(R()) * rr0; pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.8, 1.6), rr * 0.06]); } fx({ k: 'llamas', x: cx, y: cy, d: sol ? 3.6 : 3, r: rr0, p, pts }); }
    if (!solChico) for (let i = 0; i < 2; i++) fx({ k: 'onda', x: cx, y: cy, d: 0.55, r: (sol ? 4.4 : 3.4) - i * 1.1, t: -i * 0.1, p, s: 1.6 }); // (13 dic: el doble aro naranja no va con el Sol negro)
    if (vieja2()) fx({ k: 'estallido', x: cx, y: cy, z: 24, d: 0.45, s: sol ? 2.6 : 2.2, p });
    else if (!solChico && !(conFluido() && !sol)) fx({ k: 'reventon', x: cx, y: cy, z: 30, d: 1.8, s: sol ? 1.9 : 1.6, p, m: { sinBola: true } }); // (sin la bola de Doom: ya arde el cráter con el fuego de Doom)
    fx({ k: 'humo', x: cx, y: cy, z: 20, d: 2.6, s: sol ? 2 : 1.6, p });
    chispas(cx, cy, 10, 26, sol ? C_NEGRO : [[255, 200, 90], [255, 110, 30], [70, 40, 30], [40, 30, 26]], 2, 7, 0, 0, 6.3, 240, 2, 0.5, 1.1);
    sacude(sol ? 0.7 : 0.55); if (sol) son('explosion', cx, cy, 0.6, 0.6);
}
/** La Esfera ígnea revienta: un núcleo caliente un instante, el fuego de Doom de la casa (con su alfa, sin sumarse), las bocanadas de
 *  fuego que se enfrían por capas a humo oscuro que sube, la onda en el piso, la marca, el piso ardiendo y las grietas al rojo. */
function reventonEsfera(x: number, y: number, z: number, s = 1) {
  fx({ k: 'reventon', x, y, z, d: 1.6, s, p: PAL.fuego });
  fx({ k: 'onda', x, y, d: 0.42, r: 2.1 * s, p: PAL.fuego, t: -0.03 });
  fuegoQueda(x, y, 1.2 * s, 1.6, 0);
  fx({ k: 'grietas', x, y, d: 2.2, g: grietasDe(6, 1.4 * s, Math.floor(R() * 1e6)), p: PAL.fuego });
  chispas(x, y, z, 14 * s, C_BRASA, 1.5, 4.5, 0, 0, 6.3, 150, 1, 0.35, 0.8);
  sacude(0.26 * s); son('explosion', x, y, 0.35, 1.25);
}
/** El Sol negro cae: el disco con su corona que baja y se traga el aire (dibFx 'solNegro'), y el piso que se raja bajo él antes de
 *  que pegue (las grietas se abren en dos tandas, la segunda más larga). Lo de cuando pega va en impactoAstro. */
function solNegroCae(x: number, y: number) {
  fx({ k: 'solNegro', x, y, d: 0.95, p: PAL.negro });
  fx({ k: 'grietas', x, y, d: 4.2, t: -0.08, s: 2.5, g: grietasDe(7, 1.6, Math.floor(R() * 1e6)), p: PAL.rajaNegra });
  fx({ k: 'grietas', x, y, d: 4.0, t: -0.24, s: 2, g: grietasDe(9, 3.2, Math.floor(R() * 1e6)), p: PAL.rajaNegra });
  son('trueno', x, y, 0.25, 0.5);
}
/** La Descarga prismática: cada proyectil revienta en su elemento. */
function golpePrisma(j: Juego, ev: any, z: number): boolean {
  const x = ev.x, y = ev.y, el = ev.elem as string;
  if (!unaVez('pr' + el, j.t, 0.15)) { chispas(x, y, z, 4, el === 'fuego' ? C_FUEGO : el === 'frio' ? C_HIELO : C_RAYO, 1, 3); return true; }
  if (el === 'fuego') { if (vieja2()) estallidoFuego(x, y, z, 1.1); else { fx({ k: 'reventon', x, y, z, d: 1.2, s: 0.7, p: PAL.fuego, m: { sinBola: true } }); chispas(x, y, z, 8, C_BRASA, 1.5, 3.5); } fuegoQueda(x, y, 0.7, 1.2, 5); }
  else if (el === 'frio') { fx({ k: 'nova', x, y, d: 0.4, r: 1.2, p: PAL.hielo }); hieloQueda(x, y, 0.8, 7, 18, 1.8); chispas(x, y, z, 10, C_HIELO, 1.5, 4); }
  else { rayoQueda(x, y, 0.7); fx({ k: 'estatica', x, y, d: 0.5, r: 1.2, p: PAL.rayo }); chispas(x, y, z, 10, C_RAYO, 2, 4.5); }
  sacude(0.14); return true;
}

/** Un efecto nuevo de un poder de la arcanista: true si se encargó. */
export function efectoArcanista(j: Juego, e: Efecto & { hab?: string }): boolean {
  if (!arcanistaViva() || !esArcanista(e.hab)) return false;
  const h = j.heroe, x = e.x, y = e.y, t = j.t, id = e.id, enH = Math.hypot(x - h.x, y - h.y) < 0.7;
  switch (e.hab) {
    case 'nova_escarcha': if (!enH || !unaVez('nova', t, 0.3)) return true;
      fx({ k: 'nova', x: h.x, y: h.y, d: 0.55, r: 5, p: PAL.hielo });
      hieloQueda(h.x, h.y, 4.6, Math.round(26 * (E.tactil ? 0.6 : 1)), 26, 2.4, 0, 0.4);
      fx({ k: 'niebla', x: h.x, y: h.y, d: 3, r: 4.2, p: PAL.escarcha });
      sacude(0.2); return true;
    case 'edad_hielo': if (!enH || !unaVez('edad', t, 0.6)) return true;
      // el glaciar: la escarcha a todo el radio, cristales altos que salen en olas hacia afuera, dos novas y la niebla
      fx({ k: 'nova', x: h.x, y: h.y, d: 0.7, r: 7, p: PAL.hielo, s: 1.6 }); fx({ k: 'nova', x: h.x, y: h.y, d: 0.8, r: 4.6, p: PAL.escarcha, t: -0.12 });
      fx({ k: 'escarcha', x: h.x, y: h.y, d: 5, r: 7.2, p: PAL.escarcha });
      fx({ k: 'cristales', x: h.x, y: h.y, d: 3.6, r: 7, p: PAL.hielo, pts: corroCristales(Math.round((vieja2() ? 34 : 26) * (E.tactil ? 0.6 : 1)), 1.4, 6.6, 54, 0.02, 0.55) });
      fx({ k: 'niebla', x: h.x, y: h.y, d: 4, r: 6, p: PAL.escarcha });
      chispas(h.x, h.y, 30, 30, C_HIELO, 2, 7, 0, 0, 6.3, 200, 1, 0.5, 1);
      sacude(0.6); son('hielo_impacto', h.x, h.y, 0.6, 0.7); return true;
    case 'armadura_escarcha': if (!unaVez('arm', t, 0.5)) return true;
      if (!poderes3b()) { hieloQueda(h.x, h.y, 1.3, 12, 30, 1.6, 0, 0.15); fx({ k: 'nova', x: h.x, y: h.y, d: 0.45, r: 1.8, p: PAL.hielo }); } chispas(h.x, h.y, 40, 14, C_HIELO, 1, 3, 0, 0, 6.3, 100); return true;
    case 'ventisca': return true; // (la tormenta la lleva seguir: los carámbanos caen mientras dura el área)
    case 'orbe_glacial': return true;
    case 'latido_galvanico': if (!enH || !unaVez('latido', t, 0.25)) return true;
      fx({ k: 'estatica', x: h.x, y: h.y, d: 0.55, r: 3.1, p: PAL.rayo });
      for (let i = 0, n = Math.round(5 * KT()); i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.4, d = rnd(1.4, 2.8); rayoDe(j, h.x, h.y, 4, h.x + Math.cos(an) * d, h.y + Math.sin(an) * d, 2, { chico: true, dur: 0.24, sinLuz: true, t: -i * 0.02 }); }
      return true;
    case 'paso_tormenta': if (id !== 'destello_teleporte' && !/aparecer|desaparecer/.test(id)) return true;
      if (!unaVez('paso' + Math.round(x * 2) + Math.round(y * 2), t, 0.3)) return true;
      // donde sale y donde llega: el rayo del cielo, la marca quemada, el aro que chisporrotea y las chispas
      rayoDe(j, x + 0.4, y - 0.6, 300, x, y, 0, { dur: 0.32 });
      rayoQueda(x, y, 0.9); fx({ k: 'estatica', x, y, d: 0.4, r: 1.4, p: PAL.rayo }); fx({ k: 'onda', x, y, d: 0.3, r: 1.5, p: PAL.rayo });
      chispas(x, y, 30, 14, C_RAYO, 2, 5, 0, 0, 6.3, 160, 1, 0.15, 0.4); sacude(0.16); return true;
    case 'tempestad': if (enH) { fx({ k: 'onda', x: h.x, y: h.y, d: 0.4, r: 1.6, p: PAL.rayo }); nubeLuz = 0.25; return true; }
      if (id === 'relampago' || /relampago/.test(id)) {
      // la nube descarga sobre el blanco: el rayo sale de la nube sobre el héroe
      rayoDe(j, h.x - 0.3, h.y - 0.3, (modoB() ? 125 : 100), x, y, 0, { dur: 0.3 });
      fx({ k: 'onda', x, y, d: 0.3, r: 1.1, p: PAL.rayo }); rayoQueda(x, y, 0.75); nubeLuz = 0.2;
    } return true;
    case 'furia_firmamento': if (/relampago/.test(id)) {
      rayoDe(j, x + rnd(-0.6, 0.6), y - 0.8, 340, x, y, 0, { dur: 0.34 });
      if (vieja2()) rayoQueda(x, y, 0.9); else fx({ k: 'quemaRayo', x, y, d: 2, r: 0.9, p: PAL.rayo }); fx({ k: 'onda', x, y, d: 0.32, r: 1.4, p: PAL.rayo });
      if (unaVez('furiaG', t, 0.3)) fx({ k: 'grietas', x, y, d: 1.6, g: grietasDe(4, 1, Math.floor(R() * 1e6)), p: PAL.rayo }); sacude(0.18);
    } else if (enH && unaVez('furia', t, 0.8)) { fx({ k: 'estatica', x: h.x, y: h.y, d: 0.7, r: 5, p: PAL.rayo }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.7, r: 7, p: PAL.rayo, s: 1.5 }); }
      return true;
    case 'descarga_prismatica': if (enH && unaVez('prisma', t, 0.3)) { const mn = manoAhora(); fx({ k: 'prisma', x: h.x, y: h.y, d: 0.42, m: mn ? { x: mn.x, y: mn.y } : null }); } return true;
    case 'bola_fuego': if (!vieja2() && /explosion_fuego/.test(id) && unaVez('bolaR' + Math.round(x * 2) + Math.round(y * 2), t, 0.15)) reventonEsfera(x, y, pecho(30)); return true;
    case 'sol_negro': // (la primera pasada: el agujero horneado de la Forja; ahora el sol negro propio que cae, se traga el aire y raja el piso)
      if (!vieja2() && /agujero_negro/.test(id) && unaVez('sol', t, 0.5)) solNegroCae(x, y);
      return true;
    case 'meteoro': if (/meteoro/.test(id) && unaVez('met', t, 0.5)) { fx({ k: 'sombraCae', x, y, d: 0.66, r: 2.6, p: PAL.fuego }); if (!vieja2()) fx({ k: 'astro', x, y, d: 0.64, p: PAL.magma }); if (conFluido()) colaAstro(x, y, 0.64); } return true;
    case 'muro_fuego': case 'combustion': return false; // (su fuego de Doom y la combustión de siempre siguen: lo de aquí va encima)
  }
  return true;
}
/** Lo horneado que estos poderes reemplazan (no se pinta, no revienta en energia.ts ni alumbra). */
const OCULTO = /^(destello_teleporte|pfx:fx_desaparecer|pfx:fx_aparecer|relampago|pfx:fx_relampago|pfx:fx_estallido_copos|pfx:fx_nova_escarcha|pfx:fx_latido_galvanico|pfx:fx_trueno|trueno|pfx:fx_estallido_galvanico|pfx:fx_congelar|pfx:fx_carga_rayo|impacto_rayo|pfx:fx_tempestad_arcos|pfx:fx_nube_tormenta)$/;
export function ocultoArcanista(e: any): boolean {
  if (!arcanistaViva() || !esArcanista(e?.hab)) return false;
  if (e.hab === 'nova_escarcha' || e.hab === 'edad_hielo' || e.hab === 'sepulcro_hielo' || e.hab === 'orbe_glacial') return /nova|congelar|estallido_hielo/.test(e.id);
  if (e.hab === 'descarga_prismatica' && /explosion_chica|explosion_fuego|estallido_hielo/.test(e.id)) return true;
  if (e.hab === 'sol_negro' && /explosion_oscura|gran_explosion/.test(e.id)) return true;
  if (!vieja2() && e.hab === 'sol_negro' && /agujero_negro/.test(e.id)) return true;
  if (!vieja2() && (e.hab === 'meteoro' || e.hab === 'sol_negro') && /crater_ardiente/.test(e.id)) return true; // (el cráter horneado sumado encima del fuego de Doom: lavaba al blanco)
  if (!vieja2() && e.hab === 'meteoro' && /fx_meteoro/.test(e.id)) return true;
  if (!vieja2() && /fx_critico/.test(e.id)) return true; // (la estrella blanca del crítico: va la del color del poder, 'critico') // (la roca horneada y su impacto blanco: ahora la roca de pixel y el reventón por capas)
  if (!vieja2() && e.hab === 'bola_fuego' && /explosion_fuego|suelo_ardiente/.test(e.id)) return true;
  if (/^(esquirla|carambano|orbe_glacial|orbe_glacial_esquirla)$/.test(e.hab) && /estallido_hielo|muerte_helada/.test(e.id)) return true;
  return OCULTO.test(e.id);
}

// ---------------------------------------------------------------- lo que sigue cada cuadro: las cargas, la nube, la ventisca, el golpe con el báculo
let cargasAnt = 0, cargasPrev: string[] = [], nubeT = 0, nubeLuz = 0, golpeoAnt = false, tVent = 0, tGota = 0, tChispa = 0;
const areasVistas = new WeakSet<object>();
export function seguirArcanista(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirArcanista && w.__arcanistaMs) { const d = performance.now() - t0; w.__arcanistaMs.ms += d; const pk = (w.__arcanistaKind ??= {}); pk.seguir = (pk.seguir ?? 0) + d; }
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
  (window as any).__electroSuave = heroeArcanista() && !vieja2(); // (electro.ts y luces.ts: el cuerpo sacudido por sus rayos, más hondo y a media luz)
  if (!arcanistaViva()) { fxs.length = 0; return; }
  const h = j.heroe as any, mia = h.d.clase === 'arcanista';
  if (mia) {
    // las cargas que se gastan revientan en la mano, cada una de su elemento
    const cs: string[] = h.cargas ?? [];
    if (cs.length < cargasAnt) { const mn = manoAhora(), [hx, hy] = [h.x, h.y], quedan = cs.slice(), gastadas: string[] = [];
      for (const c of cargasPrev) { const k = quedan.indexOf(c); if (k >= 0) quedan.splice(k, 1); else gastadas.push(c); }
      gastadas.forEach((el, i) => { const p = palElem(el); fx({ k: 'estallido', x: hx, y: hy, z: 50, d: 0.3, s: 0.7, p, t: -i * 0.05, m: mn ? { x: mn.x, y: mn.y } : null }); chispas(hx, hy, 50, 8, el === 'fuego' ? C_FUEGO : el === 'frio' ? C_HIELO : C_RAYO, 1.5, 3.5, 0, 0, 6.3, 120); }); }
    cargasAnt = cs.length; cargasPrev = cs.slice();
    // la nube de la Tempestad mientras dura
    nubeT = h.tempestad > 0 ? Math.min(1, nubeT + dt * 3) : Math.max(0, nubeT - dt * 2); nubeLuz = Math.max(0, nubeLuz - dt);
    // el golpe con el báculo: la chispa arcana en el blanco
    const ahora = !!h.golpeo && h.acc === 'atacar' && (h.habActual === 'ataque' || !h.habActual);
    if (ahora && !golpeoAnt && !h.c?.distancia) { const m = h.tobj; if (m && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) < 3) {
      const ux = m.x - h.x, uy = m.y - h.y, l = Math.hypot(ux, uy) || 1, z = pecho(Math.min(60, 18 + (m.radio ?? 0.4) * 40)), el = (h.cargas ?? [])[(h.cargas?.length ?? 1) - 1] as string | undefined;
      fx({ k: 'chispaArcana', x: m.x, y: m.y, z, d: 0.3, p: el ? palElem(el) : PAL.arcano, ang: Math.atan2((ux + uy) / 2, ux - uy) });
      chispas(m.x, m.y, z, 9, el === 'fuego' ? C_FUEGO : el === 'frio' ? C_HIELO : el === 'rayo' ? C_RAYO : C_VOLT, 2, 4.5, ux / l, uy / l, 1.8, 90, 1, 0.2, 0.45); } }
    golpeoAnt = ahora;
  }
  // las áreas: el Astro y el Sol negro donde caen; la Tormenta blanca suelta carámbanos; el Cerco de llamas, al nacer, quema su anillo
  for (const a of j.areas as any[]) {
    if ((a.hab === 'meteoro' || a.hab === 'sol_negro') && a.caida && a.retraso <= 0 && !areasVistas.has(a) && !(a.hab === 'sol_negro' && (globalThis as any).__vivo7?.('sol_negro'))) { areasVistas.add(a); impactoAstro(a.x, a.y, a.hab === 'sol_negro'); }
    // (el cráter que queda ardiendo al terminar el área: con su alfa, y el del Sol negro en fuego negro; sumado lavaba al blanco a blanco)
    if ((a.hab === 'sol_negro' || ((a.hab === 'meteoro' || a.hab === 'muro_fuego') && (window as any).__fuegoTapa)) && !vieja2() && !a.tapaFuego) { a.tapaFuego = true; if (a.hab === 'sol_negro') { a.paletaFuego = 'sombra'; } } // (Rick: el fuego con su brillo se queda; `__fuegoTapa` lo pinta sin sumar)
    if (a.hab === 'ventisca' && a.retraso <= 0 && a.t < a.dur) {
      if (!areasVistas.has(a)) { areasVistas.add(a); fx({ k: 'escarcha', x: a.x, y: a.y, d: a.dur + 1.5, r: a.radio * 1.05, p: PAL.escarcha }); fx({ k: 'niebla', x: a.x, y: a.y, d: a.dur + 0.5, r: a.radio, p: PAL.escarcha }); }
      tVent -= dt; while (tVent <= 0) { tVent += E.tactil ? 0.16 : 0.08; const an = R() * 6.2832, rr = Math.sqrt(R()) * a.radio; fx({ k: 'cae', x: a.x + Math.cos(an) * rr, y: a.y + Math.sin(an) * rr, z: rnd(150, 200), vz: rnd(380, 480), d: 1.3, p: PAL.hielo, ang: rnd(-0.3, 0.3) }); }
    }
    if (a.hab === 'muro_fuego' && a.retraso <= 0 && !areasVistas.has(a) && !(globalThis as any).__vivo7?.('muro_fuego')) { areasVistas.add(a);
      fx({ k: 'quema', x: a.x, y: a.y, d: a.dur + 3, r: a.radio * 1.1, p: PAL.fuego, s: 0.6 });
      // (las lenguas de pixel encima del fuego de Doom del cerco no se leían: en la segunda pasada no van; el borde lo marcan las brasas del anillo)
      if (vieja2()) { const pts: number[][] = []; const n = Math.round(15 * KT()); for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.15, rr = a.radio * rnd(0.82, 1.02); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.9, 1.5), (i / n) * 0.25]); }
        fx({ k: 'llamas', x: a.x, y: a.y, d: a.dur, r: a.radio, p: PAL.fuego, pts, s: 1.25 }); }
      else { fx({ k: 'quema', x: a.x, y: a.y, d: a.dur + 2, r: a.radio * 1.02, p: PAL.fuego, s: 0, m: { anillo: true } });
        // la cerca: pocas lenguas grandes con su canto oscuro grueso, solo en el borde (adentro el fuego de Doom ya llena y ahí no se leían)
        if (vivo3b('muro_fuego')) anilloFuego(a.x, a.y, a.radio * 1.02, a.dur, 'infierno', 18); // (13 dic, tercera vuelta: el cerco es fuego de Doom de pixel, bajo, que no tapa a nadie de adentro)
        else { const pts: number[][] = []; const n = Math.round(10 * KT()); for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.2, rr = a.radio * rnd(0.98, 1.08); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(1.0, 1.4), (i / n) * 0.2]); }
        fx({ k: 'llamas', x: a.x, y: a.y, d: a.dur, r: a.radio, p: PAL.fuego, pts, s: 1.4, m: { uno: true } }); } }
      if (vieja2()) fx({ k: 'humo', x: a.x, y: a.y, z: 30, d: a.dur, s: 1.4, p: PAL.fuego }); } // (el humo del cerco ya lo echa su fuego de Doom)
  }
  // lo que vuela: la lanza de magma gotea, las chispas errantes queman el piso por donde corren; el orbe glacial que se va revienta
  tGota -= dt; tChispa -= dt; gemaT = Math.max(0, gemaT - dt);
  for (const [p, xy] of orbes) if (!(j.proyectiles as any[]).includes(p)) { orbes.delete(p); burstOrbe(j, xy[0], xy[1]); }
  for (const p of j.proyectiles as any[]) { if (!p.deHeroe) continue; const id = p.hab?.id;
    if (id === 'orbe_glacial') orbes.set(p, [p.x, p.y]);
    if (id === 'lanza_magma' && tGota <= 0 && R() < 0.7) fx({ k: 'gota', x: p.x + rnd(-0.1, 0.1), y: p.y + rnd(-0.1, 0.1), z: (p.z ?? 20) + (modoB() ? 18 : 10), vz: 0, d: 4.2, p: PAL.magma });
    if (id === 'chispa' && tChispa <= 0 && R() < 0.5) fx({ k: 'quemaRayo', x: p.x, y: p.y, d: 1.6, r: 0.18, p: PAL.rayo }); }
  if (tGota <= 0) tGota = E.tactil ? 0.09 : 0.045; if (tChispa <= 0) tChispa = 0.06;
  for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.t > f.d) { if (f.k === 'sepulcro') romperSepulcro(f); fxs.splice(i, 1); continue; }
    if (f.k === 'gota' && f.t >= 0 && !f.hecho) { f.vz = (f.vz ?? 0) + 520 * dt; f.z -= f.vz * dt; if (f.z <= 0) { f.z = 0; f.hecho = true; f.t = 0; f.d = 3.2; chispas(f.x, f.y, 2, 2, [[255, 180, 70], [255, 90, 20]], 0.5, 1.2, 0, 0, 6.3, 50); } }
    if (f.k === 'cae' && f.t >= 0 && !f.hecho) { f.z -= (f.vz ?? 400) * dt; if (f.z <= 0) { f.z = 0; f.hecho = true; f.t = 0; f.d = 1.1; chispas(f.x, f.y, 4, 4, C_HIELO, 0.8, 2.2, 0, 0, 6.3, 70, 0, 0.2, 0.4); } }
    // el sepulcro va con su blanco: si se murió o se descongeló antes, se rompe ya
    if (f.k === 'sepulcro' && f.m && (f.m.muerto && f.t > 0.15 || (!(f.m.congelado > 0) && f.t > 0.3))) f.d = Math.min(f.d, f.t + 0.02); }
}
const orbes = new Map<object, [number, number]>();
/** El orbe glacial revienta al final de su vuelo: la nova, los cristales en corro, la escarcha, la niebla y las esquirlas. */
function burstOrbe(j: Juego, x: number, y: number) {
  if (!unaVez('orbeF', j.t, 0.15)) return;
  fx({ k: 'nova', x, y, d: 0.5, r: 2.6, p: PAL.hielo });
  hieloQueda(x, y, 2.2, 14, 24, 2.2, 0.02, 0.18);
  fx({ k: 'niebla', x, y, d: 2.6, r: 2.4, p: PAL.escarcha });
  chispas(x, y, 30, 22, C_HIELO, 2, 6, 0, 0, 6.3, 160, 1, 0.4, 0.8);
  sacude(0.22); son('hielo_impacto', x, y, 0.4, 1.1);
}
/** El que se congela con la arcanista queda en su sepulcro de hielo (en vez del bloque horneado de siempre, que dejaba al blanco en blanco). */
export function congelaArcanista(m: any): boolean {
  if (!heroeArcanista() || !jRef) return false;
  // (13 dic, segunda vuelta) el que se congela al pegarle al Manto de escarcha queda con el hielo hasta las rodillas: el prisma entero
  // delante del héroe era una vitrina sobre su cuerpo
  const bajo = poderes3b() && !!jRef.heroe.buffs?.armadura_escarcha && (m.congelado ?? 0) <= 0.85;
  if (bajo) return true; // (13 dic, tercera vuelta: ni prisma ni bloques a los pies: el que pega queda con la escarcha del cuerpo y nada más)
  ponerSepulcro(m, Math.min(3.5, Math.max(0.8, m.congelado || 1.5)), bajo);
  return true;
}
function ponerSepulcro(m: any, d: number, bajo = false) { const f = fxs.find((q) => q.k === 'sepulcro' && q.m === m); if (f) { f.d = Math.max(f.d, f.t + d); if (!bajo) f.r = 1; } else fx({ k: 'sepulcro', x: m.x, y: m.y, d, m, p: PAL.hielo, r: bajo ? 0.36 : 1 }); }
function romperSepulcro(f: Fx) {
  const m = f.m; const x = m ? m.x : f.x, y = m ? m.y : f.y, alto = altoCuerpo(m);
  chispas(x, y, alto * 0.5, 18, C_HIELO, 1.5, 4.5, 0, 0, 6.3, 140, 1, 0.4, 0.8); son('hielo_impacto', x, y, 0.3, 1.3);
}
const altoCuerpo = (m: any) => (modoB() ? 78 : 58) * Math.max(0.7, Math.min(2.4, m?.escala ?? 1));

// ---------------------------------------------------------------- el dibujo de cada cosa
const ry = (r: number) => r * 11.3, rx = (r: number) => r * 22.6;
// (lo que no cambia de un cuadro al otro se hornea una vez en su lienzo y se pega: armarlo con rectángulos cada cuadro costaba
// varios ms con la Edad del hielo y el Cerco de llamas)
const horno = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function hornea(k: string, w: number, h: number, ox: number, oy: number, fn: (L: Lote, ox: number, oy: number) => void) {
  let s = horno.get(k); if (s) return s; if (horno.size > 1400) horno.clear();
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const L = new Lote(); fn(L, ox, oy); L.pinta(c.getContext('2d')!);
  s = { c, ox, oy }; horno.set(k, s); return s;
}
/** La mancha horneada (r casillas, cuantizada), pegada con su alfa. */
function manchaP(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  if (a <= 0.03 || r <= 0.02) return; const rq = Math.round(r * 16) / 16, W = Math.ceil(rx(rq) * 2) + 4, H = Math.ceil(ry(rq) * 2) + 4;
  pegaL(ctx, hornea(`m|${rq}|${c}|${sem % 997}|${rugo}`, W, H, W / 2, H / 2, (L, ox, oy) => mancha(L, ox, oy, rq, c, 1, sem, rugo)), cx, cy, a);
}
/** Una mancha llena con el borde comido (el piso quemado, la escarcha, el charco): filas enteras. */
function mancha(L: Lote, cx: number, cy: number, r: number, c: string, a: number, sem: number, rugo = 0.22) {
  const RX = rx(r), RY = ry(r); for (let y = -Math.floor(RY); y <= RY; y++) { const k = Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (k <= 0) continue;
    const w1 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.37, 1)), w0 = RX * k * (1 - rugo + rugo * hsh(sem + y * 0.41, 2)); L.r(cx - w0, cy + y, Math.max(1, Math.round(w0 + w1)), 1, c, a); }
}
let ctxL: CanvasRenderingContext2D | null = null; // (el lienzo donde se pegan las lenguas horneadas)
function lengua1(L: Lote, x: number, y: number, al: number, an: number, t: number, sem: number, p: Pal, a: number, forma = 0) {
  // una lengua de fuego de pixel: la base redonda del color hondo, el cuerpo, el alma clara adentro y la punta que se suelta.
  // Horneada por alto (de a 2 puntos), ancho y uno de 8 cuadros del vaivén.
  const h = Math.max(4, 2 * Math.round(al * (0.82 + 0.22 * Math.sin(t * 11 + sem)) / 2)), w0 = Math.max(1, Math.round(an)), fr = (((Math.floor(t * 8 + sem) % 8) + 8) % 8);
  // (segunda pasada: el canto oscuro más grueso y entero, así la lengua se recorta sobre la arena y sobre lo que arde detrás)
  const v2 = !vieja2(), W = w0 + 16, img = hornea(`l|${h}|${w0}|${fr}|${p.c}|${v2 ? 2 : 1}|${forma}`, W, h + 3, W / 2, h + 1, (Lq, ox, oy) => {
    // (13 dic, forma 1 a 3: la franja del Cerco con lenguas distintas: más gorda y corta, partida en dos puntas, flaca y torcida)
    const ex = forma === 1 ? 0.5 : forma === 3 ? 1.25 : 0.75, amp = forma === 3 ? 6 : forma === 1 ? 2 : 3.5, fq = forma === 2 ? 0.55 : 0.35;
    for (let k = 0; k < h; k++) { const u = k / h, w = Math.max(1, Math.round(w0 * (u < 0.18 ? 0.7 + u * 1.7 : 1.0 * (1 - u) ** ex))), sw = Math.round(Math.sin(fr * 0.785 + k * fq + forma) * u * u * amp), xx = ox - (w >> 1) + sw;
      if (forma === 2 && u > 0.55 && w > 2) { const g = Math.max(1, w >> 2); Lq.r(xx - 1, oy - k, w + 2, 1, p.o, 0.9); Lq.r(xx, oy - k, (w >> 1) - (g >> 1), 1, p.c, 1); Lq.r(xx + (w >> 1) + (g >> 1) + 1, oy - k, w - (w >> 1) - (g >> 1) - 1, 1, p.c, 1); continue; } // (la lengua que se parte en dos)
      if (v2) { Lq.r(xx - 2, oy - k, w + 4, 1, p.o, 0.55); Lq.r(xx - 1, oy - k, w + 2, 1, p.o, 0.9); if (k === h - 1) Lq.r(xx - 1, oy - k - 1, w + 2, 1, p.o, 0.9); } else Lq.r(xx - 1, oy - k, w + 2, 1, p.o, 0.6);
      Lq.r(xx, oy - k, w, 1, u < 0.12 ? p.e : p.c, 1);
      if (u < 0.6 && w > 2) { const wi = Math.max(1, Math.round(w * 0.45)); Lq.r(ox - (wi >> 1) + sw, oy - k, wi, 1, p.l, 1); } } });
  if (ctxL) pegaL(ctxL, img, x, y, a);
  // la punta que se suelta y sube
  const v = (t * 2.2 + hsh(sem, 3)) % 1; L.r(x + Math.round(Math.sin(t * 7 + sem) * 2), y - h - 2 - Math.round(v * h * 0.4), 2, 2, v < 0.5 ? p.c : p.e, a * (1 - v));
}
function lengua(L: Lote, x: number, y: number, al: number, an: number, t: number, sem: number, p: Pal, a: number) {
  // un fuego: la lengua del medio y dos más bajas a los lados, que arden a destiempo
  lengua1(L, x - Math.round(an * 0.55), y + 1, al * (0.55 + 0.12 * Math.sin(t * 9 + sem * 1.3)), Math.round(an * 0.75), t, sem + 11, p, a);
  lengua1(L, x + Math.round(an * 0.55), y + 1, al * (0.6 + 0.12 * Math.sin(t * 10 + sem * 0.7)), Math.round(an * 0.75), t, sem + 23, p, a);
  lengua1(L, x, y, al, an, t, sem, p, a);
}
function cristal(L: Lote, x: number, y: number, al: number, an: number, p: Pal, a: number, inclina: number) {
  // un cristal de hielo de pie: el canto oscuro, la cara de la luz, la de la sombra, el alma clara y la punta (horneado por alto y ancho)
  // (de a dos puntos de alto y la inclinación en quintos: menos hornadas distintas mientras crecen y se derriten)
  const h = Math.round(al / 2) * 2; if (h < 2) return;
  if (ctxL) { const iq = Math.round(inclina * 5) / 5, W = an * 2 + Math.ceil(Math.abs(iq) * h) * 2 + 6;
    pegaL(ctxL, hornea(`c|${h}|${an}|${iq}|${p.c}`, W, h + 3, W / 2, h + 1, (Lq, ox, oy) => cristal0(Lq, ox, oy, h, an, p, 1, iq)), x, y, a); return; }
  cristal0(L, x, y, h, an, p, a, inclina);
}
function cristal0(L: Lote, x: number, y: number, h: number, an: number, p: Pal, a: number, inclina: number) {
  { for (let k = 0; k < h; k++) { const u = k / h, w = Math.max(1, Math.round(an * (u < 0.7 ? 1 - u * 0.25 : (1 - u) * 2.5))), ox = Math.round(inclina * k);
    L.r(x - w - 1 + ox, y - k, 1, 1, p.o, a * 0.8); L.r(x + w + ox, y - k, 1, 1, p.o, a * 0.8);
    L.r(x - w + ox, y - k, w, 1, u > 0.85 ? p.l : p.c, a); L.r(x + ox, y - k, w, 1, mezcla(p.c, p.o, 0.42), a);
    if (k > 1 && u < 0.8) L.r(x - 1 + ox, y - k, 1, 1, p.l, a * 0.85); }
  L.r(x - an - 1, y, an * 2 + 2, 1, p.o, a * 0.6); }
}
/** Una bocanada redonda de pixel: el canto oscuro, el cuerpo y el tercio de arriba más claro, con el borde que hierve. Horneada por radio y colores. */
function bocanada(r: number, cuerpo: string, luz: string, canto: string) {
  const rq = Math.max(1, Math.round(r)), W = rq * 2 + 4;
  return hornea(`bo|${rq}|${cuerpo}|${luz}|${canto}`, W, W, W / 2, W / 2, (Lq, ox, oy) => {
    const ry2 = rq * 0.86; for (let yy = -Math.ceil(ry2) - 1; yy <= ry2 + 1; yy++) { const k = 1 - (yy / (ry2 + 1)) ** 2; if (k <= 0) continue; const w = Math.round((rq + 1) * Math.sqrt(k) * (0.88 + 0.12 * hsh(rq + yy, 4))); Lq.r(ox - w, oy + yy, w * 2, 1, canto, 0.85); }
    for (let yy = -Math.floor(ry2); yy <= ry2; yy++) { const k = 1 - (yy / ry2) ** 2; if (k <= 0) continue; const w = Math.round(rq * Math.sqrt(k) * (0.86 + 0.14 * hsh(rq + yy, 2))); if (w <= 0) continue;
      Lq.r(ox - w, oy + yy, w * 2, 1, cuerpo, 1); if (yy < -ry2 * 0.3) Lq.r(ox - Math.round(w * 0.8), oy + yy, Math.round(w * 1.1), 1, luz, 1); }
  });
}
/** La corona del sol negro: lenguas de fuego oscuro que salen del disco (violeta negro, rojo hondo y la punta naranja), el halo
 *  oscuro, el disco apagado con su canto rojo y el creciente morado. Horneada por radio y cuadro del vaivén. */
function coronaNegra(R0: number, fr: number, sinRayos = false) {
  const Rq = Math.max(8, Math.round(R0 / 4) * 4), M = Math.ceil(Rq * 2.4) + 4, W = M * 2; // (de a 4 puntos: menos hornadas mientras baja)
  return hornea(`sn|${Rq}|${fr}|${sinRayos ? 1 : 0}`, W, W, M, M, (Lq, ox, oy) => {
    const p = PAL.negro;
    // el halo oscuro que se come el aire alrededor
    for (let yy = -Math.floor(Rq * 1.55); yy <= Rq * 1.55; yy++) { const w = Math.round(Rq * 1.55 * Math.sqrt(Math.max(0, 1 - (yy / (Rq * 1.55)) ** 2))); Lq.r(ox - w, oy + Math.round(yy * 0.85), w * 2, 1, '#14061a', 0.45); }
    // las lenguas: cada una del disco hacia afuera, gruesas al pie, con el vaivén del cuadro
    const n = sinRayos ? 0 : 26; for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(i, 5) * 0.2, l = Rq * (0.5 + 0.6 * hsh(i, fr + 1)) * (0.8 + 0.3 * Math.sin(fr * 0.785 + i * 1.9)), bend = (hsh(i, 9) - 0.5) * 0.5 + Math.sin(fr * 0.785 + i) * 0.12;
      for (let k = 0; k < l; k++) { const u = k / l, a2 = an + bend * u * u, x = ox + Math.cos(a2) * (Rq + k - 1), y = oy + Math.sin(a2) * (Rq + k - 1) * 0.85, w = Math.max(1, Math.round(4.2 * (1 - u)));
        Lq.r(x - w / 2 - 1, y - 1, w + 2, 3, '#060208', 0.7); Lq.r(x - w / 2, y, w, 2, u < 0.3 ? '#2a0c34' : u < 0.5 ? '#5a1440' : u < 0.82 ? p.e : p.l, 1); } }
    // el aro de fuego oscuro pegado al disco (lo que arde de verdad: rojo hondo y morado)
    for (let i = 0; i < 64; i++) { const an = (i / 64) * 6.2832, rr = Rq + 1 + (i % 3 === 0 ? 1 : 0); Lq.r(ox + Math.cos(an) * rr - 1, oy + Math.sin(an) * rr * 0.92 - 1, 3, 2, i % 2 ? '#8a1c30' : '#b81c0a', 0.9); }
    // el disco apagado: el canto rojo de eclipse, el negro y el creciente morado arriba a la izquierda
    for (let yy = -Rq; yy <= Rq; yy++) { const w = Math.round(Rq * Math.sqrt(1 - (yy / Rq) ** 2)), y = oy + Math.round(yy * 0.92); if (w <= 0) continue;
      Lq.r(ox - w - 1, y, w * 2 + 2, 1, p.e, 1); Lq.r(ox - w, y, w * 2, 1, p.o, 1);
      if (yy < -Rq * 0.25) { const c0 = Math.round(w * 0.9); Lq.r(ox - c0, y, Math.max(1, Math.round(c0 * 0.35)), 1, '#3e1a3c', 1); } }
    Lq.r(ox - Math.round(Rq * 0.55), oy - Math.round(Rq * 0.62), Math.max(2, Math.round(Rq * 0.3)), 1, '#6a3460', 1);
  });
}
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, mitad = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = false; pegaLigero = true; const w = window as any, t0 = w.__medirArcanista ? performance.now() : 0;
  try { dibFx0(ctx, f, aP, j, mitad); } finally { pegaLigero = false; ctx.restore(); if (t0) { const pk = (w.__arcanistaKind ??= {}); pk[f.k] = (pk[f.k] ?? 0) + performance.now() - t0; } }
}
let pegaLigero = false;
/** (6 dic) Solo esos elementos de las lenguas y los cristales (la cubeta de profundidad que se pinta). */
let soloEl: Set<number> | null = null;
/** Pegar sin guardar el estado del lienzo (dentro de dibFx ya se guardó una vez). */
function pegaL(ctx: CanvasRenderingContext2D, s: { c: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  if (!pegaLigero) { pega(ctx, s, x, y, a); return; } if (a <= 0.03) return; ctx.globalAlpha = Math.min(1, a); ctx.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy)); ctx.globalAlpha = 1;
}
function dibFx0(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, mitad = 0) {
  const [px, py] = aP(f.x, f.y), u = Math.max(0, f.t / f.d), p = f.p, L = LA, t = f.t;
  ctxL = ctx;
  switch (f.k) {
    case 'quema': { // el piso quemado: la marca negra comida en el borde, el anillo chamuscado y brasas que se enfrían
      const a = Math.min(1, (1 - u) * 2.5) * Math.min(1, t / 0.08), r = f.r * Math.min(1, 0.4 + t / 0.15);
      const ani = !!f.m?.anillo;
      if (!ani) { manchaP(ctx, px, py, r * 1.08, '#1a0e08', a * 0.32 * f.s, f.sem, 0.3); manchaP(ctx, px, py, r * 0.86, '#0c0604', a * 0.5 * f.s, f.sem + 9, 0.25); manchaP(ctx, px, py, r * 0.42, p.o, a * 0.45, f.sem + 3, 0.3); }
      const calor = ani ? Math.max(0, 1 - t / (f.d - 1.5)) : Math.max(0, 1 - t / 2.2), n = Math.max(4, Math.min(vieja2() ? 999 : ani ? 12 : 16, Math.round(f.r * (ani ? 10 : 14) * KT())));
      // (el anillo del Cerco: brasas gordas con su canto oscuro a lo largo del borde, que marcan hasta dónde quema)
      if (ani) { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(f.sem, i) * 0.3, rr = r * (0.9 + 0.14 * hsh(i, f.sem)), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr), late = 0.65 + 0.35 * Math.sin(t * 5 + i * 1.7);
          L.r(x - 2, y - 1, 5, 3, '#0c0604', a * 0.8); L.r(x - 1, y - 1, 3, 2, calor > 0.3 ? p.c : p.e, a * (late > 0.8 ? 1 : 0.7)); } L.pinta(ctx); break; }
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832, rr = Math.sqrt(hsh(i, f.sem)) * r * 0.95, x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr), late = 0.6 + 0.4 * Math.sin(t * 6 + i);
        if (calor > 0) L.r(x, y, 2, 1, calor > 0.6 ? p.l : calor > 0.25 ? p.c : p.e, a * late * Math.min(1, calor * 1.6)); else L.r(x, y, 2, 1, '#3a2a20', a * 0.6); }
      L.pinta(ctx); break; }
    case 'quemaRayo': { // la marca del rayo: estrella de rayas negras con las puntas al blanco azul que se enfrían
      const a = Math.min(1, (1 - u) * 2.5), calor = Math.max(0, 1 - t / 0.6), n = 9, nk = Math.max(8, Math.round(f.r * 18));
      const v2 = !vieja2(), rr = Math.round(f.r * 8) / 8, W = Math.ceil(rx(rr * 2)) * 2 + 8, H = Math.ceil(ry(rr * 2)) * 2 + 8, sm = f.sem % 64;
      // (segunda pasada: la mancha oscura va en la misma hornada que la estrella; con la Furia eran 20 a 30 marcas a la vez, cuatro pegadas cada una)
      if (!v2) { manchaP(ctx, px, py, f.r * 0.55, '#0c0a10', a * 0.6, f.sem, 0.35); manchaP(ctx, px, py, f.r * 1.05, '#1a1622', a * 0.25, f.sem + 7, 0.4); }
      pegaL(ctx, hornea(`qr|${rr}|${sm}|${v2 ? 2 : 1}`, W, H, W / 2, H / 2, (Lq, ox, oy) => { if (v2) { mancha(Lq, ox, oy, rr * 1.05, '#1a1622', 0.25, sm + 7, 0.4); mancha(Lq, ox, oy, rr * 0.55, '#0c0a10', 0.6, sm, 0.35); } for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(sm, i) * 0.7, l = rr * (1.0 + 0.8 * hsh(i, sm)); let x = 0, y = 0; for (let k = 0; k < nk; k++) { const ang = an + (hsh(i, k + sm) - 0.5) * 1.1; x += Math.cos(ang) * rx(l) / nk; y += Math.sin(ang) * ry(l) / nk; Lq.r(ox + x - 1, oy + y, k < nk * 0.5 ? 3 : 2, 1, '#08060c', 0.75 * (1 - k / (nk + 2))); } } }), px, py, a);
      // (las puntas calientes horneadas una vez por marca y color; antes se trazaban punto por punto cada cuadro: con la Furia, ocho marcas a la vez)
      if (calor > 0) { const cc = calor > 0.55 ? p.l : p.c; pegaL(ctx, hornea(`qrc|${rr}|${sm}|${cc}`, W, H, W / 2, H / 2, (Lq, ox, oy) => { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(sm, i) * 0.7, l = rr * (1.0 + 0.8 * hsh(i, sm)); let x = 0, y = 0; for (let k = 0; k < nk; k++) { const ang = an + (hsh(i, k + sm) - 0.5) * 1.1; x += Math.cos(ang) * rx(l) / nk; y += Math.sin(ang) * ry(l) / nk;
        if (k > nk * 0.45) Lq.r(ox + x, oy + y - 1, 2, 1, cc, 1); } } }), px, py, a * calor); }
      if (calor > 0 && v2) { const cq = calor > 0.66 ? 1 : calor > 0.33 ? 0.8 : 0.65; pegaL(ctx, hornea(`qrn|${rr}|${cq}|${p.c}`, W, H, W / 2, H / 2, (Lq, ox, oy) => { mancha(Lq, ox, oy, rr * 0.28 * cq, p.c, 0.9, 1, 0.3); mancha(Lq, ox, oy, rr * 0.13, p.l, 1, 2, 0.3); }), px, py, a * calor); }
      else if (calor > 0) { mancha(L, px, py, f.r * 0.28 * (0.6 + calor * 0.4), p.c, a * calor * 0.9, f.sem + 1, 0.3); mancha(L, px, py, f.r * 0.13, p.l, a * calor, f.sem + 2, 0.3); }
      L.pinta(ctx); break; }
    case 'llamas': { // lenguas de fuego de pixel que se quedan ardiendo: crecen, arden y se apagan; mitad de atrás y de adelante
      const vive = Math.min(1, t / 0.12) * (u > 0.75 ? Math.max(0, (1 - u) / 0.25) : 1), n = f.pts!.length;
      for (let i = 0; i < n; i++) { const [dx, dy, k, ret] = f.pts![i]; if (t < ret || (mitad && Math.sign(dy + dx * 0.001 || 1) !== mitad) || (soloEl && !soloEl.has(i))) continue; const x = px + (dx - dy) * 16, y = py + (dx + dy) * 8, h = (modoB() ? 30 : 22) * k * f.s * vive;
        if (f.m?.franja) { const pt = f.pts![i], an = Math.max(2, Math.round(4 * (pt[5] ?? 1) + k * 2)); // (13 dic, segunda vuelta: la franja de lenguas de alturas y formas distintas, con la base encendida)
          L.r(Math.round(x) - an - 1, Math.round(y) - 1, an * 2 + 3, 3, p.o, 0.6 * vive); L.r(Math.round(x) - an, Math.round(y) - 1, an * 2 + 1, 2, p.e, 0.95 * vive); L.r(Math.round(x) - (an >> 1), Math.round(y) - 1, an + 1, 1, p.l, 0.9 * vive);
          lengua1(L, Math.round(x), Math.round(y), h * 1.15, an, j.t, f.sem + i * 7, p, Math.min(1, vive * 1.3), (pt[4] ?? 0) | 0); }
        else if (f.m?.uno) lengua1(L, Math.round(x), Math.round(y), h * 1.1, Math.round(6 * f.s + k * 2), j.t, f.sem + i * 7, p, Math.min(1, vive * 1.3)); // (la cerca: una lengua sola, más ancha)
        else lengua(L, Math.round(x), Math.round(y), h, Math.round(5 * f.s + k * 2), j.t, f.sem + i * 7, p, Math.min(1, vive * 1.3)); }
      L.pinta(ctx); break; }
    case 'humo': { // humo que sube en bocanadas oscuras que se abren y se aclaran
      const n = Math.min(vieja2() ? 99 : 6, Math.round(9 * f.s * KT())), vive = u < 0.8 ? 1 : (1 - u) / 0.2;
      for (let i = 0; i < n; i++) { const v = ((t * 0.55 + i / n) % 1), r = Math.round((5 + v * 14) * f.s), x = px + Math.sin(i * 2.3 + t) * 8 * f.s + v * 10, y = py - f.z - v * 90 * f.s, aa = (1 - v) * 0.34 * vive * Math.min(1, t / 0.2);
        // (cada bocanada horneada por radio: el canto de arriba más claro)
        pegaL(ctx, hornea(`hu|${r}`, r * 2 + 2, Math.ceil(r * 1.5) + 2, r + 1, Math.ceil(r * 0.75) + 1, (Lq, ox, oy) => { for (let yy = -Math.floor(r * 0.7); yy <= r * 0.7; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r * 0.7)) ** 2))); if (w > 0) Lq.r(ox - w, oy + yy, w * 2, 1, yy < -r * 0.3 ? '#4a4038' : '#221c18', 1); } }), x, y, aa); }
      break; }
    case 'onda': { if (t < 0) break; const e = 1 - (1 - u) ** 2.2, r = f.r * (0.15 + 0.85 * e), a = (1 - u) ** 0.8; aro(L, px, py, r, Math.round(2 * f.s) + 2, p, a); aro(L, px, py, r * 0.88, 2, p, a * 0.5, false, 0, 6.2832, false); L.pinta(ctx); break; }
    case 'nova': { // la nova de hielo: el frente grueso de cristal con su canto y el aro de adentro a trazos
      if (t < 0) break; const e = 1 - (1 - u) ** 2, r = f.r * (0.1 + 0.9 * e), a = (1 - u) ** 0.7;
      aro(L, px, py, r, 4 + Math.round(f.s), p, a); aro(L, px, py, r * 0.93, 2, PAL.escarcha, a * 0.7, true, 0, 6.2832, false);
      const nn = Math.round((vieja2() ? 28 : 20) * KT()); for (let i = 0; i < nn; i++) { if (i % 2) continue; const an = (i / nn) * 6.2832, x = px + Math.cos(an) * rx(r) * 1.02, y = py + Math.sin(an) * ry(r) * 1.02; cristal(L, Math.round(x), Math.round(y), 7 + (i % 3) * 3, 2, p, a * 0.9, 0); }
      L.pinta(ctx); break; }
    case 'grietas': { // horneadas por cuánto se abrieron (6 pasos) y su calor (al rojo, tibia, fría)
      const ab = Math.ceil(Math.min(1, t / (0.12 * f.s)) * 6) / 6, cr = Math.max(0, 1 - t / (f.d * 0.55)), calor = cr > 0.5 ? 1 : cr > 0.15 ? 0.4 : 0, R0 = 4.2;
      const W = Math.ceil(rx(R0) * 2), H = Math.ceil(ry(R0) * 2), g = f.g!;
      pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}|${p.c}`, W, H, W / 2, H / 2, (Lq, ox, oy) => pintaGrietas(Lq, ox, oy, g, ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2)); break; }
    case 'reventon': { // la Esfera ígnea revienta por capas: el fuego de Doom de la casa con su alfa, bocanadas de fuego que se enfrían a humo oscuro que sube y un núcleo caliente solo un instante
      if (t < 0) break; const s = f.s, cy = Math.round(py - f.z), sem = f.sem, dtl = Math.max(0, Math.min(0.1, j.t - (f.fr ?? j.t))), negro = p === PAL.negro, P = negro ? PAL.negro : PAL.fuego; f.fr = j.t;
      const e = 1 - (1 - Math.min(1, t / 0.22)) ** 2, Rb = (11 + 17 * s) * e, sube = t * 46 * s, n = Math.min(9, Math.round(9 * s * (E.tactil ? 0.7 : 1)));
      // 1) el humo: bocanadas oscuras con el canto de arriba más claro que suben, se abren y se apagan (lo de atrás)
      for (let i = 0, nS = Math.max(4, n - 2); i < nS; i++) { const an = hsh(sem, i) * 6.2832, dd = 0.3 + 0.6 * hsh(i, sem), tl = t - 0.07 - 0.08 * hsh(i, 3); if (tl < 0) continue;
        const x = px + Math.cos(an) * Rb * dd * 1.1, y = cy - 5 * s + Math.sin(an) * Rb * dd * 0.55 - sube * (0.8 + 0.6 * hsh(i, 7)), r = Math.round((5 + 6 * hsh(i, 11)) * s * (0.7 + e * 0.5 + t * 1.1));
        const a = Math.min(1, tl / 0.08) * Math.max(0, 1 - u * 1.05) * 0.92; if (a > 0.05) pegaL(ctx, negro ? bocanada(r, '#1a0c1c', '#34183a', '#060208') : bocanada(r, '#1e1410', '#3a2c24', '#0a0604'), x, y, a); }
      // 2) (la bola de fuego de Doom en el aire costaba más de medio ms por reventón: el fuego de Doom de la casa va en el piso, `prender` con su alfa; `m.conBola` la vuelve a poner)
      if (t < 1.5 && !negro && !(window as any).__sinBolaFuego) bolaFuego(ctx, f, t, px, cy + 24 * 0.85 * s, 0.85 * s, dtl, !!(window as any).__fuegoTapa); // (la bola de fuego vivo vuelve con su brillo, como la quiere Rick)
      // 3) las bocanadas de fuego: cada una con su canto oscuro, rojo hondo, naranja y, al principio, el alma amarilla; se enfrían de adentro afuera
      for (let i = 0; i < n; i++) { const an = hsh(sem + 1, i) * 6.2832, dd = 0.2 + 0.8 * hsh(i, sem + 2), calor = 1 - t / (0.34 + 0.22 * hsh(i, 5)); if (calor <= 0) continue;
        const x = px + Math.cos(an) * Rb * dd, y = cy + Math.sin(an) * Rb * dd * 0.68 - sube * 0.6, r = Math.round((4.5 + 5 * hsh(i, 13)) * s * (0.75 + 0.5 * e));
        pegaL(ctx, bocanada(r, calor > 0.55 ? P.c : P.e, calor > 0.7 && t < 0.16 ? P.l : P.c, P.o), x, y, Math.min(1, calor * 2.2)); }
      // 4) el núcleo caliente: solo los primeros cuadros, chico
      if (t < 0.09) { const k = 1 - t / 0.09, r = Math.round((4 + 6 * Math.min(1, t / 0.03)) * s); pegaL(ctx, bocanada(r + 2, P.c, P.c, P.e), px, cy, k); pegaL(ctx, bocanada(r, P.l, P.l, P.c), px, cy, k); }
      // 5) los pedazos de fuego que salen despedidos: rayas cortas que se enfrían a brasa
      if (t < 0.4) { const k = t / 0.4; for (let i = 0; i < 10 * s; i++) { const an = (i / (10 * s)) * 6.2832 + hsh(sem, i + 30), l = Rb * (1 + 0.9 * k); L.r(px + Math.cos(an) * l, cy + Math.sin(an) * l * 0.7 + k * k * 14, 2, 2, k < 0.4 ? P.c : P.e, 1 - k); } L.pinta(ctx); }
      break; }
    case 'astro': { // el Astro cae: la roca de pixel que gira con su cola de fuego que se enfría a humo, desde arriba a la derecha, acelerando
      const pos = (tt: number) => { const k = Math.max(0, Math.min(1, tt / f.d)), q = k ** 1.5; return [px + 100 * (1 - q), py - 250 * (1 - q)] as [number, number]; };
      // la cola: bocanadas seguidas por donde pasó (las de recién, calientes; las de antes, rojo hondo y al final humo)
      const nC = conFluido() ? 0 : E.tactil ? 10 : 16, paso = E.tactil ? 0.024 : 0.016;
      for (let i = nC; i >= 1; i--) { const tt = t - i * paso; if (tt < 0) continue; const [qx, qy] = pos(tt), v = i / nC, r = Math.round(6 + v * 10), sm = hsh(f.sem, i), ox = (sm - 0.5) * 5 + Math.sin(t * 20 + i) * 1.5;
        const c = v < 0.18 ? bocanada(r, PAL.fuego.c, PAL.fuego.l, PAL.fuego.o) : v < 0.45 ? bocanada(r, PAL.fuego.e, PAL.fuego.c, PAL.fuego.o) : bocanada(r, '#2c1e18', '#46362c', '#0e0806');
        pegaL(ctx, c, qx + ox, qy - i * 0.4, v < 0.45 ? 1 : 0.85 * (1 - (v - 0.45) / 0.55)); }
      const [rx0, ry0] = pos(t); pega(ctx, spriteGira('roca', t * 9, 1.8, ROCA, '#ff7a20'), rx0, ry0, 1);
      // el filo de abajo encendido por el roce con el aire
      L.r(rx0 - 9, ry0 + 13, 18, 2, PAL.fuego.c, 0.9); L.r(rx0 - 6, ry0 + 15, 12, 1, PAL.fuego.e, 0.8); L.pinta(ctx); break; }
    case 'estallido': { // el reventón en el blanco: el disco del elemento que nace grande y se enfría por capas de afuera adentro
      if (t < 0) break; const [cx, cy] = f.m ? [f.m.x, f.m.y] : [px, py - f.z], e = Math.min(1, t / (f.d * 0.35)), R0 = (8 + 13 * f.s) * (0.5 + 0.5 * e), a = Math.min(1, (1 - u) * 1.8);
      // (el centro claro solo en el fuego: en el hielo y el rayo, el color aclarado; con la luz encima llegaba a blanco)
      const capas: [number, string, number][] = [[1, p.o, 0.55], [0.82, p.e, 0.85], [0.6, p.c, 0.9], [0.32 * (1 - u), p === PAL.fuego || p === PAL.magma || p === PAL.negro ? p.l : mezcla(p.c, p.l, 0.5), 0.9]];
      for (const [k, c, aa] of capas) { const rr = R0 * k * (1 - u * 0.25); if (rr < 1) continue; for (let yy = -Math.floor(rr * 0.8); yy <= rr * 0.8; yy++) { const w = Math.round(rr * Math.sqrt(Math.max(0, 1 - (yy / (rr * 0.8)) ** 2)) * (0.85 + 0.15 * hsh(f.sem + yy, k))); if (w > 0) L.r(cx - w, cy + yy, w * 2, 1, c, a * aa); } }
      // los pétalos: rayas cortas que salen
      for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + hsh(f.sem, i), l0 = R0 * 0.8, l1 = R0 * (1.1 + 0.5 * e); for (let k = l0; k < l1; k += 1.5) L.r(cx + Math.cos(an) * k, cy + Math.sin(an) * k * 0.8, 2, 1, (k - l0) / (l1 - l0) < 0.4 ? p.l : p.c, a * 0.8 * (1 - (k - l0) / (l1 - l0))); }
      L.pinta(ctx); break; }
    case 'cristales': { // cristales que crecen del piso, se quedan y se derriten (bajan y gotean); mitad de atrás y de adelante
      const fin = u > 0.7 ? (1 - u) / 0.3 : 1, n = f.pts!.length;
      for (let i = 0; i < n; i++) { const [dx, dy, al, ret] = f.pts![i]; if (t < ret) continue; if (mitad && Math.sign(dy + dx * 0.001 || 1) !== mitad) continue; if (soloEl && !soloEl.has(i)) continue; const cre = Math.min(1, (t - ret) / 0.12), x = Math.round(px + (dx - dy) * 16), y = Math.round(py + (dx + dy) * 8);
        const h = al * (modoB() ? 1.15 : 1) * cre * (0.35 + 0.65 * fin); cristal(L, x, y, h, Math.max(1, Math.round(h / 7)), p, Math.min(1, 0.4 + fin), (hsh(i, f.sem) - 0.5) * 0.3);
        if (fin < 1 && hsh(i, 5) > 0.5) L.r(x, y + 1, 2, 1, PAL.escarcha.l, (1 - fin) * 0.7); }
      L.pinta(ctx); break; }
    case 'escarcha': { // la escarcha del piso: la mancha pálida y las estrellas de hielo que se ramifican
      const a = Math.min(1, t / 0.15) * Math.min(1, (1 - u) * 3), r = f.r * Math.min(1, 0.3 + t / 0.25);
      const rq = Math.round(r * 8) / 8, sm = f.sem % 32, W = Math.ceil(rx(rq) * 2) + 30, H = Math.ceil(ry(rq) * 2) + 16;
      pegaL(ctx, hornea(`es|${rq}|${sm}|${p.c}`, W, H, W / 2, H / 2, (Lq, ox, oy) => { mancha(Lq, ox, oy, rq, p.e, 0.22, sm, 0.3); mancha(Lq, ox, oy, rq * 0.7, p.c, 0.18, sm + 4, 0.35);
        const n = Math.max(3, Math.round(rq * 4));
        for (let i = 0; i < n; i++) { const an = hsh(sm, i) * 6.2832, rr = Math.sqrt(hsh(i, sm + 1)) * rq * 0.8, x0 = ox + Math.cos(an) * rx(rr), y0 = oy + Math.sin(an) * ry(rr), l = 4 + hsh(i, 3) * 6;
          for (let b = 0; b < 6; b++) { const ab = (b / 6) * 6.2832; for (let k = 0; k < l; k++) Lq.r(x0 + Math.cos(ab) * k, y0 + Math.sin(ab) * k * 0.5, 1, 1, k < 2 ? p.l : p.c, 0.75 * (1 - k / (l + 1))); } } }), px, py, a);
      break; }
    case 'niebla': { // la niebla fría a ras del piso: bocanadas pálidas que se abren y derivan hacia afuera
      const a = Math.min(1, t / 0.4) * Math.min(1, (1 - u) * 2.2), n = Math.min(vieja2() ? 99 : 10, Math.round(10 * KT() * Math.min(1.6, f.r / 3 + 0.5)));
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832 + t * 0.15, rr = (0.3 + 0.7 * hsh(i, f.sem)) * f.r * (0.7 + u * 0.4), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 6, w = 10 + hsh(i, 2) * 14;
        // (cada bocanada horneada por ancho: antes siete filas por bocanada en cada cuadro)
        const wq = Math.round(w); pegaL(ctx, hornea(`nf|${wq}|${p.c}`, wq * 2 + 2, 9, wq + 1, 4, (Lq, ox, oy) => { for (let yy = -3; yy <= 3; yy++) { const ww = Math.round(wq * Math.sqrt(1 - (yy / 4) ** 2)); Lq.r(ox - ww, oy + yy, ww * 2, 1, yy < 0 ? p.l : p.c, 1); } }), x, y, a * 0.13); }
      break; }
    case 'sepulcro': { // el sepulcro de hielo sobre el blanco de verdad: un prisma facetado translúcido, cantos claros y destellos
      const m = f.m, [mx, my] = m ? aP(m.x, m.y) : [px, py], bajo = f.r < 1, al = altoCuerpo(m) * 1.08 * f.r, an = 13 * Math.max(0.8, Math.min(2, m?.escala ?? 1)) * (modoB() ? 1.15 : 1), cre = Math.min(1, t / 0.14), h = al * cre;
      const a = 0.9 * (u > 0.9 ? (1 - u) / 0.1 : 1);
      const hq = Math.round(h / 2) * 2, alq = Math.round(al), anq = Math.round(an), W = anq * 2 + 8;
      pegaL(ctx, hornea(`sp|${hq}|${alq}|${anq}|${p.c}`, W, hq + 4, W / 2, hq + 1, (Lq, ox, oy) => { for (let k = 0; k < hq; k++) { const v = k / alq, w = Math.round(anq * (v < 0.82 ? 1 - v * 0.15 : (1 - v) * 4.7)), x0 = ox, y = oy - k;
        if (w <= 0) continue; Lq.r(x0 - w - 1, y, 1, 1, p.o, 0.9); Lq.r(x0 + w, y, 1, 1, p.o, 0.9);
        Lq.r(x0 - w, y, Math.max(1, Math.round(w * 0.5)), 1, p.l, 0.2); Lq.r(x0 - Math.round(w * 0.5), y, Math.round(w * 0.9), 1, p.c, 0.18); Lq.r(x0 + Math.round(w * 0.4), y, Math.max(1, w - Math.round(w * 0.4)), 1, p.e, 0.3);
        Lq.r(x0 - w, y, 1, 1, p.l, 0.9); if ((k + anq) % 9 === 0) Lq.r(x0 - w, y, w * 2, 1, p.c, 0.3); }
        Lq.r(ox - anq - 2, oy, anq * 2 + 4, 2, p.l, 0.7); }), mx, my, a * (bajo ? 0.75 : 1));
      if (bajo) { for (let i = 0; i < 5; i++) { const dx = Math.round((i / 4 - 0.5) * an * 1.7), alto = Math.round(h * (0.35 + 0.5 * hsh(f.sem, i)) * cre); cristal(L, mx + dx, my - Math.round(h * 0.55), alto, 2, p, a, (i - 2) * 0.12); } } // (el canto mellado de cristales)
      for (let i = 0; i < 3; i++) { const dx = (hsh(f.sem, i) - 0.5) * an * 1.4, dy = hsh(i, f.sem) * h * 0.9, tw = Math.sin(j.t * 7 + i * 2) > 0.6; if (tw) { L.r(mx + dx - 2, my - dy, 5, 1, p.l, a); L.r(mx + dx, my - dy - 2, 1, 5, p.l, a); } }
      L.pinta(ctx); break; }
    case 'charco': { // el charco de magma: naranja vivo que se enfría a costra negra con grietas rojas
      const calor = Math.max(0, 1 - t / (f.d * 0.6)), a = Math.min(1, (1 - u) * 3) * Math.min(1, t / 0.08), r = f.r * Math.min(1, 0.3 + t / 0.2);
      manchaP(ctx, px, py, r, '#140806', a * 0.7, f.sem, 0.3);
      if (calor > 0) { manchaP(ctx, px, py, r * 0.8, calor > 0.5 ? PAL.magma.c : PAL.magma.e, a * calor, f.sem + 2, 0.35); manchaP(ctx, px, py, r * 0.4, PAL.magma.l, a * Math.max(0, calor - 0.4), f.sem + 5, 0.4); }
      else for (let i = 0; i < 5; i++) { const an = hsh(f.sem, i) * 6.28; L.r(px + Math.cos(an) * rx(r) * 0.5, py + Math.sin(an) * ry(r) * 0.5, 2, 1, '#8a2a10', a * 0.8); }
      L.pinta(ctx); break; }
    case 'gota': { if (!f.hecho) { L.r(px - 1, py - f.z - 1, 3, 3, PAL.magma.o, 0.8); L.r(px - 1, py - f.z - 1, 2, 2, PAL.magma.c, 1); L.r(px, py - f.z - 3, 1, 2, PAL.magma.e, 0.7); }
      else { const calor = Math.max(0, 1 - f.t / 1.4), a = Math.min(1, (1 - u) * 2.5); L.r(px - 2, py, 5, 2, '#140806', a * 0.7); L.r(px - 1, py, 3, 1, calor > 0.4 ? PAL.magma.c : calor > 0 ? PAL.magma.e : '#3a2018', a); }
      L.pinta(ctx); break; }
    case 'cae': { // un carámbano que cae de la Tormenta blanca y se rompe en el piso
      if (!f.hecho) { pega(ctx, spriteGira('carambano', Math.PI / 2 + (f.ang ?? 0), 0.7, PAL.hielo), px, py - f.z, 0.95); L.r(px - 3, py, 7, 2, '#0a1420', 0.25 * (1 - f.z / 200)); L.pinta(ctx); }
      else { const a = 1 - u; for (let i = 0; i < 5; i++) { const an = (i / 5) * 6.28 + f.sem; cristal(L, Math.round(px + Math.cos(an) * 5), Math.round(py + Math.sin(an) * 2.5), 4 * (1 - u * 0.5), 1, PAL.hielo, a, 0); } L.r(px - 4, py, 9, 1, PAL.escarcha.l, a * 0.6); L.pinta(ctx); }
      break; }
    case 'sombraCae': { // la sombra del astro que crece en el piso hasta que cae, con la mira que se cierra
      const k = Math.min(1, t / f.d), a = 0.2 + 0.55 * k; mancha(L, px, py, f.r * (0.25 + 0.75 * k), '#0c0604', a * 0.6, f.sem, 0.12);
      aro(L, px, py, f.r * (1.5 - k * 0.5), 1, p, 0.35 + 0.5 * k, false); L.pinta(ctx); break; }
    case 'solNegro': { // el sol negro: un disco apagado que baja con su corona de fuego negro, se traga el aire y el polvo, y raja el piso
      const PEGA = 0.34, cae = Math.min(1, t / PEGA), ee = cae * cae, sem = f.sem, tic = Math.floor(t * 16);
      const z = t < PEGA ? 150 * (1 - ee) + 44 : 44 - Math.min(30, (t - PEGA) * 70), cy = Math.round(py - z), fin = t < PEGA ? 1 : Math.max(0, 1 - (t - PEGA) / (f.d - PEGA));
      const R0 = Math.round((t < PEGA ? 20 + 18 * cae : 38 + 8 * (1 - fin)) * (fin < 1 ? 0.55 + 0.45 * fin : 1));
      // la sombra que crece en el piso y la mira que se cierra
      manchaP(ctx, px, py, 0.5 + 2.2 * cae, '#08030a', (0.15 + 0.2 * cae) * (0.4 + 0.6 * fin), sem, 0.15);
      if (t < PEGA) { aro(L, px, py, 3.2 - cae * 1.6, 2, PAL.rajaNegra, 0.35 + 0.55 * cae, false); L.pinta(ctx); }
      // el aire que se traga: motas y hebras de polvo que caen en espiral hacia el sol (cada una con su cola)
      if (fin > 0.05) { const n = Math.round(26 * KT()); for (let i = 0; i < n; i++) { const v = (t * 1.9 + hsh(i, sem)) % 1, an = hsh(sem, i) * 6.2832 + v * 2.6, rr = (R0 + 4) + 120 * (1 - v) ** 1.5, c = i % 3 === 0 ? PAL.negro.l : i % 3 === 1 ? '#a03a2a' : '#7a3a6a';
        for (let k = 0; k < 4; k++) { const an2 = an - k * 0.08, r2 = rr + k * 5; L.r(px + Math.cos(an2) * r2 - 1, cy + Math.sin(an2) * r2 * 0.72 - 1, k ? 2 : 3, 2, k === 0 ? '#120408' : k < 3 ? c : '#3a1430', (0.45 + 0.55 * v) * fin * (1 - k * 0.14));
          if (!k) L.r(px + Math.cos(an2) * r2, cy + Math.sin(an2) * r2 * 0.72 - 1, 2, 1, c, (0.45 + 0.55 * v) * fin); } } L.pinta(ctx); }
      // la corona de fuego negro (horneada por radio y uno de 8 cuadros) y el disco apagado con su canto rojo de eclipse
      pegaL(ctx, coronaNegra(R0, (tic >> 1) % 4 * 2, vivo3b('sol_negro') && !(window as any).__solNegroViejo), px, cy, Math.min(1, fin * 1.4));
      break; }
    case 'estatica': { // el piso que chisporrotea: un aro quebrado que se abre, con los dientes que cambian 24 veces por segundo
      const e = 1 - (1 - u) ** 2.5, r = f.r * (0.15 + 0.85 * e), a = Math.min(1, (1 - u) ** 0.6 * 1.2), tic = Math.floor(j.t * 24);
      // el aro quebrado de tramos que se unen (dos puntos de grueso) con las chispas que saltan. Segunda pasada: horneado por radio (de a
      // un cuarto de casilla) y uno de 4 dientes; antes se trazaba punto por punto cada cuadro (la Furia, a 5 casillas, pasaba de 1 ms)
      const aroE = (Lq: Lote, cx: number, cy: number, rr: number, tk: number, al: number, v1: boolean) => { const n = Math.max(20, Math.min(v1 ? 999 : 26, Math.round(rx(rr) * 0.32))); let x0 = 0, y0 = 0;
        for (let i = 0; i <= n; i++) { const an = (i / n) * 6.2832, j2 = (hsh(tk * 7 + (i % n), f.sem % 16) - 0.5) * 14, x = cx + Math.cos(an) * (rx(rr) + j2), y = cy + Math.sin(an) * (ry(rr) + j2 * 0.5);
          if (i) { const pasos = Math.max(1, Math.round(Math.max(Math.abs(x - x0), Math.abs(y - y0)))), br = hsh(i, tk) > 0.75, paso = v1 ? 2 : 4; for (let q = 0; q <= pasos; q += paso) { const xx = x0 + ((x - x0) * q) / pasos, yy = y0 + ((y - y0) * q) / pasos; if (v1 || q % 8 === 0) Lq.r(xx - 3, yy - 2, 7, 5, p.e, al * 0.22); Lq.r(xx - 1, yy + 2, 4, 1, p.o, al * 0.75); Lq.r(xx - 1, yy - 1, paso + 1, 3, p.c, al); if (br) Lq.r(xx, yy, 1, 1, p.l, al); } }
          if (hsh(i + 9, tk) > 0.82) for (let k = 0; k < 7; k++) Lq.r(x + Math.round((hsh(k, i + tk) - 0.5) * 3), y - k * 1.5, 1, 2, k < 3 ? p.l : p.c, al * (1 - k / 8));
          x0 = x; y0 = y; } };
      // (horneado por radio de a media casilla y dos dientes que se turnan 12 veces por segundo: se hornea en el primer lanzamiento y después es una sola pegada)
      if (vieja2()) aroE(L, px, py, r, tic, a, true);
      else { const rq = Math.max(0.5, Math.round(r * 2) / 2), tk = (tic >> 1) % 2, W = Math.ceil(rx(rq) * 2) + 40, H = Math.ceil(ry(rq) * 2) + 40; pegaL(ctx, hornea(`et|${rq}|${tk}|${f.sem % 16}|${p.c}`, W, H, W / 2, H / 2 + 6, (Lq, ox, oy) => aroE(Lq, ox, oy, rq, tk, 1, false)), px, py, a); }
      for (let i = 0; i < 10 * KT(); i++) { const an = hsh(i, tic) * 6.2832, rr = hsh(tic, i) * r * 0.9; L.r(px + Math.cos(an) * rx(rr), py + Math.sin(an) * ry(rr), 2, 1, p.l, a * 0.7); }
      L.pinta(ctx); break; }
    case 'prisma': { // la Descarga prismática sale de la mano: tres aros de los tres colores que se abren corridos y las chispas
      const h = j.heroe, [hx, hy] = aP(h.x, h.y), cx = f.m ? f.m.x : hx, cy = f.m ? f.m.y : hy - 50, a = 1 - u;
      [PAL.fuego, PAL.hielo, PAL.rayo].forEach((q, i) => { const r = 4 + u * (22 + i * 6); for (let k = 0; k < 24; k++) { const an = (k / 24) * 6.2832 + i * 0.5; L.r(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.8, 2, 2, k % 3 ? q.c : q.l, a * 0.9); } });
      L.pinta(ctx); break; }
    case 'critico': { // la estrella del crítico: cuatro puntas del color del poder con su canto oscuro y el centro claro de un punto (tapa, no se suma)
      if (t < 0) break; const a = (1 - u) ** 0.8, cy = Math.round(py - f.z), l = Math.round(5 + 7 * Math.min(1, t / 0.04));
      L.r(px - l - 1, cy - 1, l * 2 + 3, 3, p.o, a * 0.8); L.r(px - 1, cy - Math.round(l * 0.8) - 1, 3, Math.round(l * 1.6) + 3, p.o, a * 0.8);
      L.r(px - l, cy, l * 2 + 1, 1, p.c, a); L.r(px, cy - Math.round(l * 0.8), 1, Math.round(l * 1.6) + 1, p.c, a); L.r(px - 1, cy - 1, 3, 3, p.c, a); L.r(px, cy, 1, 1, p.l, a);
      L.pinta(ctx); break; }
    case 'chispaArcana': { // el golpe con el báculo: la estrella arcana del color de la última carga y su media luna corta
      if (t < 0) break; const a = (1 - u) ** 1.2, cy = py - f.z, l = 6 + 10 * Math.min(1, t / 0.05);
      for (let k = -l; k <= l; k++) { L.r(px + k, cy, 1, 1, Math.abs(k) < 3 ? p.l : p.c, a * (1 - Math.abs(k) / l)); L.r(px, cy + k * 0.8, 1, 1, Math.abs(k) < 3 ? p.l : p.c, a * (1 - Math.abs(k) / l)); }
      const an0 = (f.ang ?? 0) + Math.PI / 2; for (let k = -10; k <= 10; k++) { const an = an0 + k * 0.08, r = 14; L.r(px + Math.cos(an) * r - 6 * Math.cos(f.ang ?? 0), cy + Math.sin(an) * r * 0.7, 2, 1, p.c, a * (1 - Math.abs(k) / 11)); }
      L.pinta(ctx, true); break; }
  }
}

// ---------------------------------------------------------------- cada cuadro: las cargas, la gema, la mano, la nube
/** Bajo techo: las mazmorras de obra, las cuevas y las minas (las islas del abismo y del cielo están a cielo abierto). */
function bajoTecho(j: Juego): boolean {
  if ((window as any).__tempestadLlueveViejo) return false;
  const z: any = j.zona; if (z.tipo !== 'mazmorra') return false;
  const tema = String((ZONAS as any)[z.id]?.tema ?? '');
  return !/abismo|islas/.test(tema);
}
function itemsEnCurso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any; if (h.muerto) return;
  const [hx, hy] = aP(h.x, h.y), pr = h.x + h.y, cab = modoB() ? 86 : 64, t = j.t;
  // las cargas guardadas: tres gemas que giran alrededor del pecho (la de atrás detrás del cuerpo)
  const cs: string[] = h.cargas ?? [];
  if (cs.length) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 0.8, lado }, prof: pr + lado * 0.3, draw: () => { const L = LA;
    cs.forEach((el, i) => { const an = t * 2.4 + (i / cs.length) * 6.2832, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) return; const p = palElem(el), x = Math.round(hx + Math.cos(an) * 17), y = Math.round(hy - cab * 0.55 + sy * 6 + Math.sin(t * 3 + i) * 1.5);
      gema(L, x, y, p, 1); }); L.pinta(ctx); } });
  // la armadura de escarcha: tres astillas de hielo que dan vueltas a la altura del pecho mientras dura
  if (h.buffs?.armadura_escarcha && !poderes3b()) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 1, lado }, prof: pr + lado * 0.32, draw: () => {
    for (let i = 0; i < 3; i++) { const an = -t * 1.5 + (i / 3) * 6.2832, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue; const tg = Math.atan2(Math.cos(an) * 0.4, -Math.sin(an));
      pega(ctx, spriteGira('astilla', tg, 1.5, PAL.hielo), hx + Math.cos(an) * 26, hy - cab * 0.45 + sy * 10, 0.95); } } });
  // la nube de la Tempestad sobre la cabeza (segunda pasada: con volumen, el borde que rueda, relámpagos adentro y la lluvia debajo)
  if (nubeT > 0.01 && !vieja2()) { const techo = bajoTecho(j), cy = hy - cab - (techo ? 40 : 62), k = nubeT;
    // la lluvia y las chispas que caen de la panza hasta el piso alrededor de ella (lo de atrás va antes que ella)
    // la sombra de la nube en el piso (le da peso y altura) y la lluvia de atrás y de adelante
    // (bajo techo, en las mazmorras de obra y las cuevas, no llueve: la nube es una carga de tormenta apretada contra el techo, sin sombra
    //  ni lluvia, que suelta sus rayos igual. `__tempestadLlueveViejo` vuelve a la lluvia en todas partes)
    if (!techo) out.push({ prof: -1e6 + pr + 0.5, draw: () => { ctx.save(); ctx.imageSmoothingEnabled = false; manchaP(ctx, hx, hy + 2, 3.2, '#0a0c18', 0.22 * k, 77, 0.12); ctx.restore(); } });
    if (!techo) for (const lado of [-1, 1]) out.push({ ax: h.x, ay: h.y, rodea: { r: 3.1, lado }, prof: pr + lado * 0.5, draw: () => { lluviaNube(LA, hx, hy, cy + 20, t, k, lado, nubeLuz > 0.05); LA.pinta(ctx); } });
    out.push({ ax: h.x, ay: h.y, prof: pr + 0.45, draw: () => { const tic = Math.floor(t * 10), luz = nubeLuz > 0.05 ? 1 + (Math.floor(t * 12) % 3) : Math.sin(t * 23) > 0.93 ? 1 + (tic % 3) : 0;
      if (!(window as any).__nubeArcaVieja) { nubeGas(ctx, Math.round(hx), Math.round(cy), techo ? 1.45 : 2.1, techo ? 2 : 3, t, Math.min(1, k * (techo ? 0.95 : 1.2)), luz ? 0.8 : 0); return; } // (la nube de gas de render/druida.ts: la de bolas con canto duro se leía de caricatura)
      pega(ctx, nubeImg(tic % 16, luz), Math.round(hx), Math.round(cy), Math.min(1, k * 1.2)); } }); }
  if (nubeT > 0.01 && vieja2()) out.push({ ax: h.x, ay: h.y, prof: pr + 0.45, draw: () => { const L = LA, cy = hy - cab - 50, k = nubeT, fl = nubeLuz > 0.05 ? 1 : Math.sin(t * 23) > 0.94 ? 0.5 : 0;
    // tres filas de bocanadas: la de atrás más alta y clara, la del medio, la panza oscura que cuelga; giran despacio
    const filas: [number, number, number, string, string][] = [[-16, 3, 13, '#5a6080', '#8088aa'], [-7, 5, 13, '#3a3e5a', '#5a6080'], [3, 6, 11, '#22253c', '#363a56'], [10, 4, 8, '#14162a', '#22253c']];
    for (const [dy, n, r0, c, cl] of filas) for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * (r0 * 1.15) + Math.sin(t * 0.7 + i * 1.3 + dy) * 3 + (hsh(i, dy) - 0.5) * 6, r = Math.round(r0 * (0.7 + 0.45 * hsh(i, dy + 9)) * (0.9 + 0.1 * Math.sin(t * 1.1 + i))), ody = Math.round((hsh(dy, i) - 0.5) * 6);
      for (let yy = -r; yy <= r * 0.75; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / r) ** 2))); L.r(hx + ox - w - 1, cy + dy + ody + yy, w * 2 + 2, 1, '#0c0d18', 0.5 * k); L.r(hx + ox - w, cy + dy + ody + yy, w * 2, 1, yy < -r * 0.45 ? cl : c, 0.94 * k); } }
    // la luz que late adentro y las hebras que cuelgan
    if (fl) { for (let i = 0; i < 7; i++) L.r(hx - 36 + i * 11 + (hsh(i, Math.floor(t * 20)) - 0.5) * 6, cy + 2 + (i % 2) * 4, 6, 2, PAL.rayo.c, 0.8 * k * fl); L.r(hx - 10, cy + 6, 20, 1, PAL.rayo.l, 0.7 * k * fl); }
    for (let i = 0; i < 9; i++) { const x = hx - 40 + i * 10, l = 4 + Math.round(4 * hsh(i, 2)); for (let q = 0; q < l; q++) L.r(x + Math.round(Math.sin(q * 0.8 + t * 3 + i) * 1), cy + 14 + q * 2, 1, 1, '#4a5070', 0.5 * k * (1 - q / l)); }
    L.pinta(ctx); } });
  // la gema del báculo se enciende del elemento que conjura (y queda tibia un momento después de soltar)
  const hb = HAB.get(h.habActual ?? ''), conj = (h.acc === 'lanzar' || h.acc === 'atacar') && hb && esArcanista(hb.id);
  if (conj) { gemaEl = hb!.elem; gemaT = 0.6; }
  const pt = puntaAhora();
  if (pt && gemaT > 0 && gemaEl && Math.abs(pt.t - j.t) < 0.2) { const p = palElem(gemaEl), k = Math.min(1, gemaT / 0.3), x = Math.round(pt.x), y = Math.round(pt.y);
    out.push({ ax: h.x, ay: h.y, prof: pr + 0.36, draw: () => { aura(LB, x, y, 9, 8, p.c, 0.8 * k); LB.pinta(ctx, true); LA.r(x - 1, y - 1, 3, 3, p.l, k); LA.r(x - 2, y, 5, 1, p.c, 0.8 * k); LA.r(x, y - 2, 1, 5, p.c, 0.8 * k); LA.pinta(ctx);
      if (gemaEl === 'fuego') { lengua(LA, x, y - 1, 6 + 2 * k, 3, t, 3, PAL.fuego, k); LA.pinta(ctx); } } }); }
  // la carga en la mano: lo de cada elemento (lenguas, cristales que se juntan, arcos chicos que chisporrotean)
  const mn = manoAhora();
  if (conj && mn && !h.golpeo && Math.abs(mn.t - j.t) < 0.2 && hb!.tipo !== 'buff') {
    const x0 = Math.round(mn.x), y0 = Math.round(mn.y), k = Math.min(1, h.t / Math.max(0.05, h.golpeEn)), el = hb!.elem;
    out.push({ ax: h.x, ay: h.y, prof: pr + 0.38, draw: () => { const L = LA;
      if (el === 'fuego') { for (let i = 0; i < 4; i++) lengua(L, x0 + (i - 1.5) * 3, y0 + 2, (5 + 6 * k) * (i % 2 ? 0.8 : 1), 2, t, i * 5, hb!.id === 'sol_negro' ? PAL.negro : PAL.fuego, 0.6 + 0.4 * k); }
      else if (el === 'frio') { for (let i = 0; i < 5; i++) { const an = t * 4 + (i / 5) * 6.2832, r = 14 * (1 - k) + 4; pega(ctx, spriteGira('astilla', an + Math.PI, 0.6, PAL.hielo), x0 + Math.cos(an) * r, y0 + Math.sin(an) * r * 0.7, 0.5 + 0.5 * k); } }
      else { const tic = Math.floor(t * 24); for (let i = 0; i < 3; i++) { let x = x0, y = y0; const an = hsh(tic, i) * 6.2832, l = 6 + 10 * k; for (let s = 0; s < l; s += 2) { x += Math.cos(an + (hsh(s, tic + i) - 0.5) * 1.6) * 2; y += Math.sin(an + (hsh(s + 3, tic) - 0.5) * 1.6) * 2; L.r(x, y, 1, 1, s < 4 ? PAL.rayo.l : PAL.rayo.c, 0.9); } } }
      L.pinta(ctx); } });
  }
}
let gemaEl: string | undefined, gemaT = 0;
// la nube de la Tempestad: bocanadas en tres pisos con volumen (luz arriba a la izquierda, la panza en sombra, el canto oscuro), que
// ruedan por el borde en 16 cuadros; con relámpago (luz 1 a 3) las de cerca del rayo se encienden de azul y el rayo se ve adentro
const NUBE: [number, number, number, number][] = (() => { const o: [number, number, number, number][] = [];
  // [x, y, radio, piso] en puntos desde el centro de la nube: el piso 0 arriba y atrás (las torres que suben), 1 el medio, 2 la panza que cuelga
  const filas: [number, number, number, number][] = [[-20, 4, 15, 0], [-8, 7, 16, 1], [5, 7, 12, 2]];
  for (const [dy, n, r0, piso] of filas) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, w = piso === 2 ? 96 : piso === 1 ? 124 : 74; o.push([t * w + (hsh(i, dy) - 0.5) * 8, dy + (hsh(dy, i) - 0.5) * 6 + Math.abs(t) * (piso === 2 ? -6 : 12), r0 * (0.78 + 0.42 * hsh(i, dy + 3)) * (1 - Math.abs(t) * 0.45), piso]); }
  return o; })();
function nubeImg(fr: number, luz: number) {
  const W = 184, H = 112, ox = 92, oy = 56;
  return hornea(`nb|${fr}|${luz}`, W, H, ox, oy, (Lq) => {
    const fa = (fr / 16) * 6.2832, rayoX = luz ? [-30, 8, 32][luz - 1] : 0;
    // [cuerpo, la cara de la luz, la sombra, el canto encendido por el rayo] por piso
    const TON: [string, string, string, string][] = [['#4c5476', '#7c86ae', '#323854', '#a4b0dc'], ['#323852', '#5a6488', '#1e2238', '#8090c4'], ['#1c2034', '#2e3450', '#0e1120', '#5a6696']];
    const ps = NUBE.map(([x, y, r, piso], i) => { const ro = Math.sin(fa + i * 1.7) * 2.6, x2 = x + Math.sin(fa + i * 0.9) * 3 * (piso === 1 ? 1 : -1), r2 = Math.round(r + ro * 0.7); return [x2, y + ro * 0.5, r2, piso] as [number, number, number, number]; });
    // la silueta: abajo y a los lados el canto casi negro; arriba un canto del cuerpo (la nube no se recorta en negro contra el cielo)
    for (const [x, y, r, piso] of ps) for (let yy = -r - 1; yy <= r * 0.82 + 1; yy++) { const w = Math.round((r + 1) * Math.sqrt(Math.max(0, 1 - (yy / (r + 1)) ** 2))); if (w > 0) Lq.r(ox + x - w, oy + y + yy, w * 2, 1, yy < -r * 0.3 ? TON[piso][2] : '#080912', 0.9); }
    for (const [x, y, r, piso] of ps) { const [c, cl, cs, ce] = TON[piso], cerca = luz ? Math.max(0, 1 - Math.abs(x - rayoX) / 30) : 0;
      for (let yy = -r; yy <= r * 0.82; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / r) ** 2))); if (w <= 0) continue; const v = yy / r;
        // volumen por filas: la cara de la luz arriba a la izquierda, el cuerpo y la sombra abajo a la derecha; el rayo enciende lo de cerca
        const cuerpo = cerca > 0.45 ? ce : c, claro = cerca > 0.45 ? '#b4c2ee' : cl, sombra = cerca > 0.6 ? c : cs;
        Lq.r(ox + x - w, oy + y + yy, w * 2, 1, v > 0.3 ? sombra : cuerpo, 1);
        if (v < -0.15) Lq.r(ox + x - w + 1, oy + y + yy, Math.max(1, Math.round(w * (0.95 + v * 0.9))), 1, claro, 1);
        if (v < -0.55) Lq.r(ox + x - Math.round(w * 0.7), oy + y + yy, Math.max(1, Math.round(w * 0.6)), 1, cerca > 0.45 ? '#d0dcff' : mezcla(cl, '#c8d0ec', 0.35), 1);
        else if (v > -0.15 && v < 0.3) Lq.r(ox + x + Math.round(w * 0.35), oy + y + yy, Math.max(1, w - Math.round(w * 0.35)), 1, sombra, 0.7); } }
    // la panza: una banda oscura y chata que cuelga, con la base rota
    for (let x = -50; x <= 50; x += 2) { const h = 3 + Math.round(3 * hsh(x, fr >> 2)); Lq.r(ox + x, oy + 15, 2, h, '#0c0e1a', 0.9); }
    // el rayo adentro: quebrado, de la panza hacia arriba, con su halo azul
    if (luz) { let x = rayoX, y = 16; const sm = luz * 7 + fr; for (let k = 0; k < 11; k++) { const nx = x + (hsh(k, sm) - 0.5) * 11, ny = y - 3.6; for (let q = 0; q < 4; q++) { const xx = x + (nx - x) * q / 4, yy = y + (ny - y) * q / 4; Lq.r(ox + xx - 2, oy + yy - 1, 5, 3, PAL.rayo.e, 0.55); Lq.r(ox + xx, oy + yy, 2, 1, k < 7 ? PAL.rayo.l : PAL.rayo.c, 1); } x = nx; y = ny; } }
    // hebras de lluvia que cuelgan de la panza
    for (let i = 0; i < 16; i++) { const x = -58 + i * 8 + Math.round(hsh(i, 2) * 4), l = 3 + Math.round(6 * hsh(i, fr)); for (let q = 0; q < l; q++) Lq.r(ox + x, oy + 19 + q * 2, 1, 1, '#3a4264', 0.7 * (1 - q / l)); }
  });
}
/** La lluvia de la Tempestad: rayas que caen de la panza de la nube al piso alrededor de ella, el golpe en el piso y, con relámpago, chispas azules. */
function lluviaNube(L: Lote, hx: number, hy: number, y0: number, t: number, k: number, lado: number, luz: boolean) {
  const n = Math.round(40 * KT());
  for (let i = 0; i < n; i++) { const fy = hsh(i, 41) * 2 - 1; if ((fy > 0 ? 1 : -1) !== lado) continue; const x = hx + (hsh(41, i) * 2 - 1) * 70, yp = hy + fy * 20, v = (t * (1.7 + 0.5 * hsh(i, 7)) + hsh(i, 9)) % 1, y = y0 + (yp - y0) * v;
    // (dos tonos: el cuerpo gris azul oscuro se lee sobre la arena y la nieve, la cabeza clara sobre el piso oscuro)
    if (v < 0.92) { const xx = x - Math.round(v * 4); L.r(xx, y, 1, 6, '#3c4a70', 0.75 * k); L.r(xx, y + 5, 1, 2, '#a8b6dc', 0.7 * k); }
    else { L.r(x - 3, yp, 2, 1, '#3c4a70', 0.7 * k); L.r(x + 1, yp - 1, 2, 1, '#a8b6dc', 0.6 * k); L.r(x - 1, yp - 2, 1, 1, '#a8b6dc', 0.5 * k); }
    if (luz && i % 3 === 0) L.r(x + Math.round(Math.sin(t * 40 + i) * 2), y + 3, 1, 1, PAL.rayo.c, 0.9 * k); }
}
function gema(L: Lote, x: number, y: number, p: Pal, a: number) {
  // una gema de 5 x 7: el canto oscuro, la cara clara arriba a la izquierda y el color
  L.r(x - 3, y - 3, 7, 7, p.o, a * 0.7); L.r(x - 2, y - 4, 5, 9, p.o, a * 0.7);
  L.r(x - 2, y - 2, 5, 5, p.c, a); L.r(x - 1, y - 3, 3, 7, p.c, a); L.r(x - 1, y - 2, 2, 2, p.l, a); L.r(x + 1, y + 1, 1, 2, p.e, a);
}

// ---------------------------------------------------------------- los proyectiles: lanza de magma, carámbano, astilla, orbe; la Descarga con su prisma
export function proyArcanista(p: any): boolean { const id = p?.hab?.id ?? p?.habVivo; return !!p?.deHeroe && (id === 'lanza_magma' || id === 'carambano' || id === 'esquirla' || id === 'orbe_glacial' || id === 'orbe_glacial_esquirla' || id === 'chispa' || id === 'descarga_prismatica') && arcanistaViva(); }
/** Dibuja un proyectil de la arcanista: true si se encargó (no va el cometa ni el sprite horneado). La Descarga solo suma su prisma. */
export function proyectilArcanista(ctx: CanvasRenderingContext2D, p: any, px: number, py: number): boolean {
  const id = p.hab?.id ?? p.habVivo; if (!arcanistaViva() || !p.deHeroe || !id) return false;
  const sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, ang = Math.atan2(sy, sx), z = (p.z ?? 20) + (modoB() ? 14 : 6), x = px, y = py - z;
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; const L = LA;
  let hecho = true;
  if (id === 'lanza_magma') {
    for (let k = 1; k < 14; k++) { const qx = x - Math.cos(ang) * (16 + k * 2.4), qy = y - Math.sin(ang) * (16 + k * 2.4) + Math.sin(p.t * 30 + k) * 0.8; L.r(qx, qy, 3, 2, k < 4 ? PAL.magma.l : k < 8 ? PAL.magma.c : '#3a1a10', 0.9 - k * 0.06); }
    L.pinta(ctx); aura(LB, x, y, 16, 10, '#ff6a20', 0.6); LB.pinta(ctx, true); pega(ctx, spriteGira('lanza', ang, 1.25, PAL.magma), x, y, 1);
  } else if (id === 'carambano' || id === 'esquirla' || id === 'orbe_glacial_esquirla') {
    const gr = id === 'carambano', ch = id === 'orbe_glacial_esquirla';
    for (let k = 1; k < (gr ? 12 : 7); k++) { const qx = x - Math.cos(ang) * ((gr ? 16 : 7) + k * 2), qy = y - Math.sin(ang) * ((gr ? 16 : 7) + k * 2); L.r(qx, qy, 2, 1, k < 3 ? PAL.escarcha.l : PAL.hielo.c, 0.8 - k * 0.07); if (k % 3 === 0) L.r(qx + rnd(-3, 3), qy + rnd(-3, 3), 1, 1, '#ffffff', 0.7); }
    const ks = id === 'esquirla' ? kSprite(id) : 1; if (ks > 1) { aura(LB, x, y, 16, 10, PAL.hielo.c, 0.8); LB.pinta(ctx, true); for (let k = 1; k < 9; k++) { const qx = x - Math.cos(ang) * (10 + k * 2.4), qy = y - Math.sin(ang) * (10 + k * 2.4); L.r(qx, qy - 1, 2, 2, k < 4 ? PAL.escarcha.l : PAL.hielo.c, 0.75 - k * 0.07); } }
    L.pinta(ctx); pega(ctx, spriteGira(gr ? 'carambano' : 'astilla', ang, (gr ? 1.2 : ch ? 0.75 : 1.1) * ks, PAL.hielo), x, y, 1);
  } else if (id === 'orbe_glacial') {
    aura(LB, x, y, 22, 18, '#78c4f4', 0.55); LB.pinta(ctx, true);
    for (let i = 0; i < 6; i++) { const an = p.t * 5 + (i / 6) * 6.2832; pega(ctx, spriteGira('astilla', an + Math.PI / 2, 0.7, PAL.hielo), x + Math.cos(an) * 17, y + Math.sin(an) * 9, 0.85); }
    pega(ctx, orbeImg(Math.floor(p.t * 10) % 8, 1.3), x, y, 1);
    if (R() < 0.5) chispas(p.x, p.y, z, 1, C_HIELO, 0.3, 1, 0, 0, 6.3, 20, 0, 0.3, 0.6);
  } else if (id === 'chispa' && !tamanoViejo('arcanista')) {
    // (los poderes a su tamaño: la chispa pega en 0,5 casilla más el radio del blanco, unos 42 puntos de ancho, y se dibujaba como un
    // nudo de 5 puntos. Ahora el nudo es de unos 13 (una cabeza del héroe) con su canto oscuro, los arcos llegan al borde de la caja
    // de golpe y el aire azul se enciende hasta ahí; nunca blanco: el alma es el celeste claro)
    const tic = Math.floor(p.t * 24), q = PAL.rayo, rr = 4.8 + (hsh(tic, 7) - 0.5) * 1.4; // (el nudo claro: con el canto oscuro ancho tres juntas se leían como una mancha azul marino)
    aura(LB, x, y, 21, 13, q.c, 0.55); LB.pinta(ctx, true); // (el aire, bajo: con el aura honda de la primera vuelta se leía como un borrón azul)
    for (let k = 1; k < 13; k++) { const qx = x - Math.cos(ang) * (4 + k * 2.6) + (hsh(k, tic) - 0.5) * 6, qy = y - Math.sin(ang) * (4 + k * 2.6) + (hsh(tic, k) - 0.5) * 5; L.r(qx - 1, qy - 1, k < 5 ? 4 : 3, k < 5 ? 3 : 2, q.o, 0.55 - k * 0.035); L.r(qx, qy, k < 5 ? 3 : 2, k < 7 ? 2 : 1, k < 4 ? q.l : q.c, 0.95 - k * 0.065); }
    for (let i = 0; i < 5; i++) { let ax = x, ay = y; const an = hsh(i, tic) * 6.2832; for (let s = 0; s < 12; s++) { ax += Math.cos(an + (hsh(s, tic + i) - 0.5) * 1.6) * 1.8; ay += Math.sin(an + (hsh(s + 2, tic) - 0.5) * 1.6) * 1.15; if (s < 4) L.r(ax - 1, ay - 1, 3, 3, q.o, 0.28); L.r(ax, ay, s < 4 ? 2 : 1, s < 4 ? 2 : 1, s < 5 ? q.l : q.c, s < 9 ? 0.95 : 0.6); } }
    for (const [r, c, a] of [[rr + 0.8, q.o, 0.45], [rr, q.c, 0.95], [rr * 0.68, q.l, 1], [rr * 0.3, '#e4ecff', 1]] as [number, string, number][]) for (let yy = -Math.floor(r * 0.85); yy <= r * 0.85; yy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (yy / 0.85) ** 2)) * (0.62 + 0.38 * hsh(tic + yy * 3, r))); if (w > 0) L.r(x - w + Math.round((hsh(yy, tic) - 0.5) * 2), y + yy, w * 2, 1, c, a); }
    // (cuatro púas del nudo, que cambian cada tic: se lee como un rayo trabado y no como una bola)
    for (let i = 0; i < 4; i++) { const an = (i / 4) * 6.2832 + hsh(tic, i + 9) * 1.4, l = rr + 3 + hsh(i, tic) * 4; for (let s = rr * 0.5; s < l; s += 1) L.r(x + Math.cos(an) * s, y + Math.sin(an) * s * 0.8, 2, 1, s < l - 2 ? q.l : q.c, 1); }
    L.pinta(ctx);
  } else if (id === 'chispa' || (id === 'descarga_prismatica' && p.elem === 'rayo')) {
    // la chispa: un nudo de rayo de pixel que chisporrotea (sin la bola blanca horneada), su cola quebrada y los arcos chicos
    const tic = Math.floor(p.t * 24), gr = id === 'chispa' ? 1 : 1.5, q = PAL.rayo;
    aura(LB, x, y, 10 * gr, 8 * gr, q.e, 0.6); LB.pinta(ctx, true);
    for (let k = 1; k < 9; k++) { const qx = x - Math.cos(ang) * k * 2.4 + (hsh(k, tic) - 0.5) * 4, qy = y - Math.sin(ang) * k * 2.4 + (hsh(tic, k) - 0.5) * 4; L.r(qx, qy, 2, 1, k < 3 ? q.l : q.c, 0.9 - k * 0.09); }
    for (let i = 0; i < 4; i++) { let ax = x, ay = y; const an = hsh(i, tic) * 6.2832; for (let s = 0; s < 6 * gr; s++) { ax += Math.cos(an + (hsh(s, tic + i) - 0.5) * 1.8) * 1.6; ay += Math.sin(an + (hsh(s + 2, tic) - 0.5) * 1.8) * 1.6; L.r(ax, ay, 1, 1, s < 2 ? q.l : q.c, 0.9); } }
    L.r(x - 2 * gr, y - 2 * gr, 4 * gr + 1, 4 * gr + 1, q.o, 0.8); L.r(x - 1.5 * gr, y - 1.5 * gr, 3 * gr, 3 * gr, q.c, 1); L.r(x - 1, y - 1, 2, 2, q.l, 1);
    L.pinta(ctx);
    if (id === 'descarga_prismatica') { for (let k = 0; k < 14; k++) { const an = (k / 14) * 6.2832 + p.t * 9; L.r(x + Math.cos(an) * 10, y + Math.sin(an) * 6, 2, 2, k % 2 ? q.c : q.l, 0.85); } L.pinta(ctx); }
  } else if (id === 'descarga_prismatica' && p.elem === 'frio') {
    for (let k = 1; k < 8; k++) { const qx = x - Math.cos(ang) * (8 + k * 2), qy = y - Math.sin(ang) * (8 + k * 2); L.r(qx, qy, 2, 1, k < 3 ? PAL.escarcha.l : PAL.hielo.c, 0.8 - k * 0.09); }
    for (let k = 0; k < 14; k++) { const an = (k / 14) * 6.2832 + p.t * 9; L.r(x + Math.cos(an) * 10, y + Math.sin(an) * 6, 2, 2, k % 2 ? PAL.hielo.c : PAL.hielo.l, 0.85); }
    L.pinta(ctx); pega(ctx, spriteGira('carambano', ang, 0.85, PAL.hielo), x, y, 1);
  } else if (id === 'descarga_prismatica' && p.elem === 'fuego') {
    // la bola de la Descarga: un racimo de pixel por capas (rojo hondo, naranja y el centro amarillo, nunca blanco) con su cola
    const q = PAL.fuego, sem = Math.floor(p.t * 30);
    for (let k = 6; k >= 1; k--) { const qx = x - Math.cos(ang) * k * 3.2, qy = y - Math.sin(ang) * k * 3.2 + Math.sin(p.t * 40 + k), r = 6 - k * 0.7; for (let yy = -Math.floor(r); yy <= r; yy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy))); L.r(qx - w, qy + yy, w * 2, 1, k > 3 ? q.o : q.e, 0.75 - k * 0.08); } }
    for (const [r, c] of [[7, q.o], [6, q.e], [4.5, q.c], [2.5, q.l]] as [number, string][]) for (let yy = -Math.floor(r); yy <= r; yy++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy)) * (0.85 + 0.15 * hsh(sem + yy, r))); L.r(x - w, y + yy, w * 2, 1, c, 1); }
    for (let k = 0; k < 14; k++) { const an = (k / 14) * 6.2832 + p.t * 9; L.r(x + Math.cos(an) * 11, y + Math.sin(an) * 7, 2, 2, k % 2 ? q.c : q.e, 0.85); }
    L.pinta(ctx);
  } else if (id === 'descarga_prismatica') {
    // el prisma: el aro del color de su elemento que gira alrededor de la cabeza (lo demás, el cometa o el horneado, sigue)
    const q = palElem(p.elem); for (let k = 0; k < 14; k++) { const an = (k / 14) * 6.2832 + p.t * 9; L.r(x + Math.cos(an) * 10, y + Math.sin(an) * 6, 2, 2, k % 2 ? q.c : q.l, 0.85); }
    L.pinta(ctx); hecho = false;
  } else hecho = false;
  ctx.restore(); return hecho;
}

/** Todo lo de la arcanista en el orden del mundo. */
export function itemsArcanista(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  if (!arcanistaViva()) return [];
  const out: Item[] = [], hp = j.heroe.x + j.heroe.y;
  for (const f of fxs) { if (f.t < 0 && f.k !== 'llamas' && f.k !== 'cristales') continue; const pr = f.x + f.y;
    const plano = f.k === 'quema' || f.k === 'quemaRayo' || f.k === 'onda' || f.k === 'nova' || f.k === 'grietas' || f.k === 'escarcha' || f.k === 'charco' || f.k === 'sombraCae' || f.k === 'estatica' || (f.k === 'gota' && f.hecho) || (f.k === 'cae' && f.hecho);
    // (6 dic) cada lengua y cada cristal con la profundidad de donde nace (de a cubetas): las dos mitades iban con la del centro ±0,6 y
    // las de un costado se pintaban encima del muro o la casa que tenían delante (bajo_lo_alto.ts, `__poderesEncima`)
    if ((f.k === 'llamas' || f.k === 'cristales') && !poderesEncima() && f.pts) { const cub = new Map<number, { x: number; y: number; s: Set<number> }>();
      f.pts.forEach((q, i) => { const k = Math.round((q[0] + q[1]) * 2) * 1000 + Math.round((q[0] - q[1]) * 0.7); let c = cub.get(k); if (!c) cub.set(k, c = { x: f.x + q[0], y: f.y + q[1], s: new Set() }); c.s.add(i); });
      for (const c of cub.values()) out.push({ ax: c.x, ay: c.y, prof: c.x + c.y + 0.05, draw: () => { soloEl = c.s; try { dibFx(ctx, f, aP, j, 0); } finally { soloEl = null; } } });
      continue; }
    if (f.k === 'llamas' || f.k === 'cristales') { out.push({ que: f.k, mo: 'arcanista', caja: CJ[f.k], ax: f.x, ay: f.y, prof: pr - 0.6, draw: () => dibFx(ctx, f, aP, j, -1) }); out.push({ que: f.k, mo: 'arcanista', caja: CJ[f.k], ax: f.x, ay: f.y, prof: pr + 0.6, draw: () => dibFx(ctx, f, aP, j, 1) }); continue; }
    const prof = plano ? -1e6 + pr + 0.6 : f.k === 'sepulcro' ? (f.m ? f.m.x + f.m.y : pr) + 0.08 : f.k === 'prisma' || (f.k === 'estallido' && f.m) ? hp + 0.4 : f.k === 'niebla' ? pr + 0.9 : pr + 0.3;
    out.push({ que: f.k, mo: 'arcanista', caja: CJ[f.k], ax: f.x, ay: f.y, prof, draw: () => dibFx(ctx, f, aP, j) }); }
  for (const it of out) { const d = it.draw; it.draw = () => { try { d(); } catch (e) { console.warn('arcanista', e); } }; }
  if (j.heroe.d.clase === 'arcanista') itemsEnCurso(ctx, j, aP, out);
  const w = window as any; if (w.__medirArcanista) { w.__arcanistaMs ??= { ms: 0, cuadros: 0 }; w.__arcanistaMs.cuadros++; for (const it of out) { const d = it.draw; it.draw = () => { const t0 = performance.now(); d(); w.__arcanistaMs.ms += performance.now() - t0; }; } }
  return out;
}

/** Las luces de la arcanista: el fuego que queda, el sol negro, el sepulcro, la nube. */
export function lucesArcanista(j: Juego, aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!arcanistaViva()) return [];
  const out: { x: number; y: number; h: number; r: number; c: RGB; k: number }[] = [];
  for (const f of fxs) { if (f.t < 0) continue; const u = f.t / f.d, [px, py] = aP(f.x, f.y);
    if (f.k === 'llamas') out.push({ x: px, y: py, h: 16, r: 50 + f.r * 30, c: f.p.rgb, k: 0.4 * (u > 0.75 ? (1 - u) / 0.25 : 1) });
    else if (f.k === 'estallido' && !f.m) out.push({ x: px, y: py, h: f.z, r: 40 + 24 * f.s, c: f.p.rgb, k: 0.32 * (1 - u) });
    else if (f.k === 'solNegro') { if (vieja2()) out.push({ x: px, y: py, h: 120, r: 180, c: [255, 90, 40], k: 0.5 * u }); else if (!vivo3b('sol_negro') || (window as any).__solNegroViejo) out.push({ x: px, y: py, h: 60, r: 150, c: [150, 50, 120], k: 0.28 * Math.min(1, f.t / 0.34) }); } // (13 dic: el lavado rosa del Sol negro no va)
    else if (f.k === 'astro') { const q = Math.min(1, f.t / f.d) ** 1.5; out.push({ x: px + 100 * (1 - q), y: py, h: 250 * (1 - q), r: 70, c: PAL.fuego.rgb, k: 0.35 }); }
    else if (f.k === 'reventon') out.push({ x: px, y: py, h: f.z, r: 60 + 30 * f.s, c: f.p.rgb, k: 0.4 * Math.max(0, 1 - f.t / 0.6) });
    else if (f.k === 'charco' && f.t < f.d * 0.5) out.push({ x: px, y: py, h: 6, r: 40, c: PAL.magma.rgb, k: 0.4 * (1 - f.t / (f.d * 0.5)) });
    else if (f.k === 'nova') out.push({ x: px, y: py, h: 10, r: 50 + f.r * 22, c: PAL.hielo.rgb, k: 0.25 * (1 - u) });
 }
  // (la nube que descarga: en la segunda pasada a 0,9 y no 2, alta; de lleno sobre ella la dejaba en blanco)
  if (nubeLuz > 0) { const [hx, hy] = aP(j.heroe.x, j.heroe.y); out.push({ x: hx, y: hy, h: 140, r: 160, c: PAL.rayo.rgb, k: nubeLuz * (vieja2() ? 2 : 0.9) }); }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id ?? p.habVivo; if (!p.deHeroe || !proyArcanista(p)) continue; const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: 30, r: id === 'lanza_magma' ? 80 : id === 'orbe_glacial' ? 90 : 50, c: id === 'lanza_magma' ? PAL.magma.rgb : palElem(p.elem).rgb, k: id === 'lanza_magma' ? 0.7 : 0.45 }); }
  return out.slice(0, 20);
}
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__arcanistaPrueba = { fx, grietasDe, fuegoQueda, hieloQueda, rayoQueda, impactoAstro, estallidoFuego, PAL, corroCristales };
