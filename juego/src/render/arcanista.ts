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
import type { Juego, Efecto } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { chispasLibres } from './energia';
import { prender } from './fuego_especial';
import { Sonido } from '../audio/sonido';
import { Lote, aro, grietasDe, pintaGrietas, aura, pega, mezcla, pintaMat, type Pal, type Grieta } from './templario';
import { manoAhora, puntaAhora } from './peso_poder';
import { HABILIDADES } from '../datos/clases';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void }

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
  hielo: { o: '#0e2440', c: '#78c4f4', l: '#d6eefc', e: '#3a78b8', rgb: [150, 210, 255] },
  escarcha: { o: '#24425e', c: '#a8d0ec', l: '#d4eaf8', e: '#6aa2cc', rgb: [190, 225, 255] },
  rayo: { o: '#0a1040', c: '#6c8cff', l: '#c8d6ff', e: '#3a50d0', rgb: [130, 160, 255] },
  volt: { o: '#180836', c: '#a47cff', l: '#dcc6ff', e: '#6a4ad0', rgb: [170, 120, 255] },
  arcano: { o: '#1a0a30', c: '#b070ff', l: '#dcc4ff', e: '#7040d0', rgb: [180, 120, 255] },
};
const palElem = (el: string | undefined): Pal => el === 'fuego' ? PAL.fuego : el === 'frio' ? PAL.hielo : el === 'rayo' ? PAL.rayo : PAL.arcano;
const C_FUEGO: RGB[] = [[255, 230, 140], [255, 140, 40], [220, 60, 16]];
const C_HIELO: RGB[] = [[210, 236, 252], [150, 205, 250], [100, 160, 225]];
const C_RAYO: RGB[] = [[190, 208, 255], [130, 160, 255], [90, 110, 240]];
const C_NEGRO: RGB[] = [[255, 140, 60], [180, 40, 20], [40, 14, 30]];
const C_VOLT: RGB[] = [[240, 220, 255], [180, 130, 255], [110, 70, 230]];
const LA = new Lote(), LB = new Lote();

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
  // la astilla de escarcha: chica, dos caras
  astilla: { R: 12, f: (u, v) => { if (u < -7 || u > 9) return 0; const hw = u > -2 ? 2.6 * (9 - u) / 11 : 2.6 * (u + 7) / 5; const a = Math.abs(v); if (a > hw) return 0; if (a > hw - 0.8) return v < 0 ? 3 : 1; return v < 0 ? 2 : 5; } },
};
const sprites = new Map<string, { c: HTMLCanvasElement; ox: number; oy: number }>();
function spriteGira(nom: string, ang: number, esc: number, p: Pal) {
  const st = ((Math.round(ang / (Math.PI / 16)) % 32) + 32) % 32, ek = Math.round(esc * 4) / 4, k = `${nom}|${st}|${ek}|${p.c}`;
  let s = sprites.get(k); if (s) return s;
  const F = FORMAS[nom], R0 = Math.ceil(F.R * ek) + 3, W = R0 * 2, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d')!, an = (st * Math.PI) / 16, ca = Math.cos(an), sa = Math.sin(an), mat = new Uint8Array(W * W);
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) { const dx = (px - R0 + 0.5) / ek, dy = (py - R0 + 0.5) / ek; mat[py * W + px] = F.f(dx * ca + dy * sa, -dx * sa + dy * ca); }
  pintaMat(x, mat, W, W, p, p.l); s = { c, ox: R0, oy: R0 }; sprites.set(k, s); return s;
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
  | 'sombraCae' | 'solNegro' | 'estatica' | 'prisma' | 'chispaArcana' | 'nova';
interface Fx { k: K; x: number; y: number; z: number; t: number; d: number; s: number; r: number; sem: number; p: Pal; g?: Grieta[]; m?: any; vz?: number; pts?: number[][]; hecho?: boolean; ang?: number; fr?: number }
const fxs: Fx[] = [];
const tope = () => (E.tactil ? 70 : 140);
function fx(o: Partial<Fx> & { k: K; x: number; y: number; d: number }) { if (fxs.length >= tope()) return null; const f: Fx = { z: 0, t: 0, s: 1, r: 1, sem: Math.floor(R() * 1e6), p: PAL.fuego, ...o } as Fx; fxs.push(f); return f; }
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
  if (r >= 0.9) prender(x, y, r, false, p === PAL.negro ? 'sombra' : 'infierno', d + 0.6);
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
  j.efectos.push({ id: 'arco_cadena', x, y, x2, y2, t: 0, dir: 0, escala: 1, z: 0, dur: 0.36, za, zb, suelo: true, suave: true, sem: Math.floor(R() * 1e6), ...o } as any);
}
const cerca = (j: Juego, x: number, y: number) => { let b: any = null, bd = 0.9; for (const m of j.monstruos as any[]) { if (m.muerto || m.dueno) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = m; } } return b; };

/** Un golpe de un poder de la arcanista en un blanco (lo anota mundo.ts en golpesPoder). true si se encargó. */
export function golpeArcanista(ev: any): boolean {
  if (!arcanistaViva() || !esArcanista(ev.hab) || !jRef) return false;
  const j = jRef, x = ev.x, y = ev.y, z = pecho(ev.alto ?? 30), fuerte = ev.crit || ev.mata, t = j.t, hab = ev.hab as string;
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
      if (!unaVez('bola', t, 0.12)) return true;
      estallidoFuego(x, y, z, 1.6);
      fx({ k: 'onda', x, y, d: 0.42, r: 2.1, p: PAL.fuego, t: -0.04 });
      fuegoQueda(x, y, 1.2, 1.6, 8);
      fx({ k: 'humo', x, y, z: z * 0.6, d: 1.6, s: 1, p: PAL.fuego });
      fx({ k: 'grietas', x, y, d: 2.2, g: grietasDe(6, 1.4, Math.floor(R() * 1e6)), p: PAL.fuego });
      sacude(fuerte ? 0.32 : 0.24); son('explosion', x, y, 0.35, 1.25); return true;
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
      { const pts: number[][] = []; for (let i = 0; i < 9; i++) { const an = (i / 9) * 6.2832 + R() * 0.3, rr = rnd(0.9, 1.7); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.7, 1.3), 0.05 + rr * 0.08]); } fx({ k: 'llamas', x, y, d: 2.2, r: 1.7, p: PAL.fuego, pts }); }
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
/** Donde cae el Astro o el Sol negro: el cráter quemado, las grietas al rojo, el fuego que queda, dos ondas, el reventón, el humo y la roca que salta. */
function impactoAstro(cx: number, cy: number, sol: boolean) {
  const p = sol ? PAL.negro : PAL.fuego;
  prender(cx, cy, sol ? 2.8 : 2.2, false, sol ? 'sombra' : 'infierno', sol ? 4 : 3.2);
    fx({ k: 'quema', x: cx, y: cy, d: sol ? 7 : 6, r: sol ? 3.3 : 2.5, p });
    fx({ k: 'grietas', x: cx, y: cy, d: sol ? 3.6 : 3, g: grietasDe(sol ? 14 : 10, sol ? 3.4 : 2.6, Math.floor(R() * 1e6)), p });
    { const pts: number[][] = []; const n = Math.round((sol ? 13 : 10) * KT()), rr0 = sol ? 3 : 2.2; for (let i = 0; i < n; i++) { const an = R() * 6.2832, rr = Math.sqrt(R()) * rr0; pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.8, 1.6), rr * 0.06]); } fx({ k: 'llamas', x: cx, y: cy, d: sol ? 3.6 : 3, r: rr0, p, pts }); }
    for (let i = 0; i < 2; i++) fx({ k: 'onda', x: cx, y: cy, d: 0.55, r: (sol ? 4.4 : 3.4) - i * 1.1, t: -i * 0.1, p, s: 1.6 });
    fx({ k: 'estallido', x: cx, y: cy, z: 24, d: 0.45, s: sol ? 2.6 : 2.2, p });
    fx({ k: 'humo', x: cx, y: cy, z: 20, d: 2.6, s: sol ? 2 : 1.6, p });
    chispas(cx, cy, 10, 26, sol ? C_NEGRO : [[255, 200, 90], [255, 110, 30], [70, 40, 30], [40, 30, 26]], 2, 7, 0, 0, 6.3, 240, 2, 0.5, 1.1);
    sacude(sol ? 0.7 : 0.55); if (sol) son('explosion', cx, cy, 0.6, 0.6);
}
/** La Descarga prismática: cada proyectil revienta en su elemento. */
function golpePrisma(j: Juego, ev: any, z: number): boolean {
  const x = ev.x, y = ev.y, el = ev.elem as string;
  if (!unaVez('pr' + el, j.t, 0.15)) { chispas(x, y, z, 4, el === 'fuego' ? C_FUEGO : el === 'frio' ? C_HIELO : C_RAYO, 1, 3); return true; }
  if (el === 'fuego') { estallidoFuego(x, y, z, 1.1); fuegoQueda(x, y, 0.7, 1.2, 5); }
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
      fx({ k: 'cristales', x: h.x, y: h.y, d: 3.6, r: 7, p: PAL.hielo, pts: corroCristales(Math.round(34 * (E.tactil ? 0.6 : 1)), 1.4, 6.6, 54, 0.02, 0.55) });
      fx({ k: 'niebla', x: h.x, y: h.y, d: 4, r: 6, p: PAL.escarcha });
      chispas(h.x, h.y, 30, 30, C_HIELO, 2, 7, 0, 0, 6.3, 200, 1, 0.5, 1);
      sacude(0.6); son('hielo_impacto', h.x, h.y, 0.6, 0.7); return true;
    case 'armadura_escarcha': if (!unaVez('arm', t, 0.5)) return true;
      hieloQueda(h.x, h.y, 1.3, 12, 30, 1.6, 0, 0.15); fx({ k: 'nova', x: h.x, y: h.y, d: 0.45, r: 1.8, p: PAL.hielo }); chispas(h.x, h.y, 40, 14, C_HIELO, 1, 3, 0, 0, 6.3, 100); return true;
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
      rayoQueda(x, y, 0.9); fx({ k: 'onda', x, y, d: 0.32, r: 1.4, p: PAL.rayo });
      if (unaVez('furiaG', t, 0.3)) fx({ k: 'grietas', x, y, d: 1.6, g: grietasDe(4, 1, Math.floor(R() * 1e6)), p: PAL.rayo }); sacude(0.18);
    } else if (enH && unaVez('furia', t, 0.8)) { fx({ k: 'estatica', x: h.x, y: h.y, d: 0.7, r: 5, p: PAL.rayo }); fx({ k: 'onda', x: h.x, y: h.y, d: 0.7, r: 7, p: PAL.rayo, s: 1.5 }); }
      return true;
    case 'descarga_prismatica': if (enH && unaVez('prisma', t, 0.3)) { const mn = manoAhora(); fx({ k: 'prisma', x: h.x, y: h.y, d: 0.42, m: mn ? { x: mn.x, y: mn.y } : null }); } return true;
    case 'sol_negro': return true; // (el sol que se traga el aire es el horneado de la Forja, que se lee bien; lo de aquí es donde cae)
    case 'meteoro': if (/meteoro/.test(id) && unaVez('met', t, 0.5)) fx({ k: 'sombraCae', x, y, d: 0.66, r: 2.6, p: PAL.fuego }); return true;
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
  if (/^(esquirla|carambano|orbe_glacial|orbe_glacial_esquirla)$/.test(e.hab) && /estallido_hielo|muerte_helada/.test(e.id)) return true;
  return OCULTO.test(e.id);
}

// ---------------------------------------------------------------- lo que sigue cada cuadro: las cargas, la nube, la ventisca, el golpe con el báculo
let cargasAnt = 0, cargasPrev: string[] = [], nubeT = 0, nubeLuz = 0, golpeoAnt = false, tVent = 0, tGota = 0, tChispa = 0;
const areasVistas = new WeakSet<object>();
export function seguirArcanista(j: Juego, dt: number) {
  const t0 = performance.now(); seguir0(j, dt); const w = window as any; if (w.__medirArcanista && w.__arcanistaMs) w.__arcanistaMs.ms += performance.now() - t0;
}
function seguir0(j: Juego, dt: number) {
  jRef = j;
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
    if ((a.hab === 'meteoro' || a.hab === 'sol_negro') && a.caida && a.retraso <= 0 && !areasVistas.has(a)) { areasVistas.add(a); impactoAstro(a.x, a.y, a.hab === 'sol_negro'); }
    if (a.hab === 'ventisca' && a.retraso <= 0 && a.t < a.dur) {
      if (!areasVistas.has(a)) { areasVistas.add(a); fx({ k: 'escarcha', x: a.x, y: a.y, d: a.dur + 1.5, r: a.radio * 1.05, p: PAL.escarcha }); fx({ k: 'niebla', x: a.x, y: a.y, d: a.dur + 0.5, r: a.radio, p: PAL.escarcha }); }
      tVent -= dt; while (tVent <= 0) { tVent += E.tactil ? 0.16 : 0.08; const an = R() * 6.2832, rr = Math.sqrt(R()) * a.radio; fx({ k: 'cae', x: a.x + Math.cos(an) * rr, y: a.y + Math.sin(an) * rr, z: rnd(150, 200), vz: rnd(380, 480), d: 1.3, p: PAL.hielo, ang: rnd(-0.3, 0.3) }); }
    }
    if (a.hab === 'muro_fuego' && a.retraso <= 0 && !areasVistas.has(a)) { areasVistas.add(a);
      fx({ k: 'quema', x: a.x, y: a.y, d: a.dur + 3, r: a.radio * 1.1, p: PAL.fuego, s: 0.6 });
      const pts: number[][] = []; const n = Math.round(15 * KT()); for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + R() * 0.15, rr = a.radio * rnd(0.82, 1.02); pts.push([Math.cos(an) * rr, Math.sin(an) * rr, rnd(0.9, 1.5), (i / n) * 0.25]); }
      fx({ k: 'llamas', x: a.x, y: a.y, d: a.dur, r: a.radio, p: PAL.fuego, pts, s: 1.25 });
      fx({ k: 'humo', x: a.x, y: a.y, z: 30, d: a.dur, s: 1.4, p: PAL.fuego }); }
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
  ponerSepulcro(m, Math.min(3.5, Math.max(0.8, m.congelado || 1.5)));
  return true;
}
function ponerSepulcro(m: any, d: number) { const f = fxs.find((q) => q.k === 'sepulcro' && q.m === m); if (f) f.d = Math.max(f.d, f.t + d); else fx({ k: 'sepulcro', x: m.x, y: m.y, d, m, p: PAL.hielo }); }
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
  let s = horno.get(k); if (s) return s; if (horno.size > 700) horno.clear();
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
function lengua1(L: Lote, x: number, y: number, al: number, an: number, t: number, sem: number, p: Pal, a: number) {
  // una lengua de fuego de pixel: la base redonda del color hondo, el cuerpo, el alma clara adentro y la punta que se suelta.
  // Horneada por alto (de a 2 puntos), ancho y uno de 8 cuadros del vaivén.
  const h = Math.max(4, 2 * Math.round(al * (0.82 + 0.22 * Math.sin(t * 11 + sem)) / 2)), w0 = Math.max(1, Math.round(an)), fr = (((Math.floor(t * 8 + sem) % 8) + 8) % 8);
  const W = w0 + 12, img = hornea(`l|${h}|${w0}|${fr}|${p.c}`, W, h + 2, W / 2, h + 1, (Lq, ox, oy) => {
    for (let k = 0; k < h; k++) { const u = k / h, w = Math.max(1, Math.round(w0 * (u < 0.18 ? 0.7 + u * 1.7 : 1.0 * (1 - u) ** 0.75))), sw = Math.round(Math.sin(fr * 0.785 + k * 0.35) * u * u * 3.5), xx = ox - (w >> 1) + sw;
      Lq.r(xx - 1, oy - k, w + 2, 1, p.o, 0.6); Lq.r(xx, oy - k, w, 1, u < 0.12 ? p.e : p.c, 1);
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
  const h = Math.round(al); if (h < 2) return;
  if (ctxL) { const iq = Math.round(inclina * 10) / 10, W = an * 2 + Math.ceil(Math.abs(iq) * h) * 2 + 6;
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
function dibFx(ctx: CanvasRenderingContext2D, f: Fx, aP: AP, j: Juego, mitad = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = false; pegaLigero = true;
  try { dibFx0(ctx, f, aP, j, mitad); } finally { pegaLigero = false; ctx.restore(); }
}
let pegaLigero = false;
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
      manchaP(ctx, px, py, r * 1.08, '#1a0e08', a * 0.32 * f.s, f.sem, 0.3); manchaP(ctx, px, py, r * 0.86, '#0c0604', a * 0.5 * f.s, f.sem + 9, 0.25); manchaP(ctx, px, py, r * 0.42, p.o, a * 0.45, f.sem + 3, 0.3);
      const calor = Math.max(0, 1 - t / 2.2), n = Math.max(4, Math.round(f.r * 14 * KT()));
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832, rr = Math.sqrt(hsh(i, f.sem)) * r * 0.95, x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr), late = 0.6 + 0.4 * Math.sin(t * 6 + i);
        if (calor > 0) L.r(x, y, 2, 1, calor > 0.6 ? p.l : calor > 0.25 ? p.c : p.e, a * late * Math.min(1, calor * 1.6)); else L.r(x, y, 2, 1, '#3a2a20', a * 0.6); }
      L.pinta(ctx); break; }
    case 'quemaRayo': { // la marca del rayo: estrella de rayas negras con las puntas al blanco azul que se enfrían
      const a = Math.min(1, (1 - u) * 2.5), calor = Math.max(0, 1 - t / 0.6), n = 9, nk = Math.max(8, Math.round(f.r * 18));
      manchaP(ctx, px, py, f.r * 0.55, '#0c0a10', a * 0.6, f.sem, 0.35); manchaP(ctx, px, py, f.r * 1.05, '#1a1622', a * 0.25, f.sem + 7, 0.4);
      const rr = Math.round(f.r * 8) / 8, W = Math.ceil(rx(rr * 2)) * 2 + 8, H = Math.ceil(ry(rr * 2)) * 2 + 8, sm = f.sem % 64;
      pegaL(ctx, hornea(`qr|${rr}|${sm}`, W, H, W / 2, H / 2, (Lq, ox, oy) => { for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(sm, i) * 0.7, l = rr * (1.0 + 0.8 * hsh(i, sm)); let x = 0, y = 0; for (let k = 0; k < nk; k++) { const ang = an + (hsh(i, k + sm) - 0.5) * 1.1; x += Math.cos(ang) * rx(l) / nk; y += Math.sin(ang) * ry(l) / nk; Lq.r(ox + x - 1, oy + y, k < nk * 0.5 ? 3 : 2, 1, '#08060c', 0.75 * (1 - k / (nk + 2))); } } }), px, py, a);
      if (calor > 0) for (let i = 0; i < n; i++) { const an = (i / n) * 6.2832 + hsh(sm, i) * 0.7, l = rr * (1.0 + 0.8 * hsh(i, sm)); let x = 0, y = 0; for (let k = 0; k < nk; k++) { const ang = an + (hsh(i, k + sm) - 0.5) * 1.1; x += Math.cos(ang) * rx(l) / nk; y += Math.sin(ang) * ry(l) / nk;
        if (k > nk * 0.45) L.r(px + x, py + y - 1, 2, 1, calor > 0.55 ? p.l : p.c, a * calor); } }
      if (calor > 0) { mancha(L, px, py, f.r * 0.28 * (0.6 + calor * 0.4), p.c, a * calor * 0.9, f.sem + 1, 0.3); mancha(L, px, py, f.r * 0.13, p.l, a * calor, f.sem + 2, 0.3); }
      L.pinta(ctx); break; }
    case 'llamas': { // lenguas de fuego de pixel que se quedan ardiendo: crecen, arden y se apagan; mitad de atrás y de adelante
      const vive = Math.min(1, t / 0.12) * (u > 0.75 ? Math.max(0, (1 - u) / 0.25) : 1), n = f.pts!.length;
      for (let i = 0; i < n; i++) { const [dx, dy, k, ret] = f.pts![i]; if (t < ret || (mitad && Math.sign(dy + dx * 0.001 || 1) !== mitad)) continue; const x = px + (dx - dy) * 16, y = py + (dx + dy) * 8, h = (modoB() ? 30 : 22) * k * f.s * vive;
        lengua(L, Math.round(x), Math.round(y), h, Math.round(5 * f.s + k * 2), j.t, f.sem + i * 7, p, Math.min(1, vive * 1.3)); }
      L.pinta(ctx); break; }
    case 'humo': { // humo que sube en bocanadas oscuras que se abren y se aclaran
      const n = Math.round(9 * f.s * KT()), vive = u < 0.8 ? 1 : (1 - u) / 0.2;
      for (let i = 0; i < n; i++) { const v = ((t * 0.55 + i / n) % 1), r = Math.round((5 + v * 14) * f.s), x = px + Math.sin(i * 2.3 + t) * 8 * f.s + v * 10, y = py - f.z - v * 90 * f.s, aa = (1 - v) * 0.34 * vive * Math.min(1, t / 0.2);
        // (cada bocanada horneada por radio: el canto de arriba más claro)
        pegaL(ctx, hornea(`hu|${r}`, r * 2 + 2, Math.ceil(r * 1.5) + 2, r + 1, Math.ceil(r * 0.75) + 1, (Lq, ox, oy) => { for (let yy = -Math.floor(r * 0.7); yy <= r * 0.7; yy++) { const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / (r * 0.7)) ** 2))); if (w > 0) Lq.r(ox - w, oy + yy, w * 2, 1, yy < -r * 0.3 ? '#4a4038' : '#221c18', 1); } }), x, y, aa); }
      break; }
    case 'onda': { if (t < 0) break; const e = 1 - (1 - u) ** 2.2, r = f.r * (0.15 + 0.85 * e), a = (1 - u) ** 0.8; aro(L, px, py, r, Math.round(2 * f.s) + 2, p, a); aro(L, px, py, r * 0.88, 2, p, a * 0.5, false, 0, 6.2832, false); L.pinta(ctx); break; }
    case 'nova': { // la nova de hielo: el frente grueso de cristal con su canto y el aro de adentro a trazos
      if (t < 0) break; const e = 1 - (1 - u) ** 2, r = f.r * (0.1 + 0.9 * e), a = (1 - u) ** 0.7;
      aro(L, px, py, r, 4 + Math.round(f.s), p, a); aro(L, px, py, r * 0.93, 2, PAL.escarcha, a * 0.7, true, 0, 6.2832, false);
      const nn = Math.round(28 * KT()); for (let i = 0; i < nn; i++) { if (i % 2) continue; const an = (i / nn) * 6.2832, x = px + Math.cos(an) * rx(r) * 1.02, y = py + Math.sin(an) * ry(r) * 1.02; cristal(L, Math.round(x), Math.round(y), 7 + (i % 3) * 3, 2, p, a * 0.9, 0); }
      L.pinta(ctx); break; }
    case 'grietas': { // horneadas por cuánto se abrieron (6 pasos) y su calor (al rojo, tibia, fría)
      const ab = Math.ceil(Math.min(1, t / 0.12) * 6) / 6, cr = Math.max(0, 1 - t / (f.d * 0.55)), calor = cr > 0.5 ? 1 : cr > 0.15 ? 0.4 : 0, R0 = 4.2;
      const W = Math.ceil(rx(R0) * 2), H = Math.ceil(ry(R0) * 2), g = f.g!;
      pegaL(ctx, hornea(`gr|${f.sem}|${ab}|${calor}|${p.c}`, W, H, W / 2, H / 2, (Lq, ox, oy) => pintaGrietas(Lq, ox, oy, g, ab, calor, p, 1)), px, py, Math.min(1, (1 - u) * 2)); break; }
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
      for (let i = 0; i < n; i++) { const [dx, dy, al, ret] = f.pts![i]; if (t < ret) continue; if (mitad && Math.sign(dy + dx * 0.001 || 1) !== mitad) continue; const cre = Math.min(1, (t - ret) / 0.12), x = Math.round(px + (dx - dy) * 16), y = Math.round(py + (dx + dy) * 8);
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
      const a = Math.min(1, t / 0.4) * Math.min(1, (1 - u) * 2.2), n = Math.round(10 * KT() * Math.min(1.6, f.r / 3 + 0.5));
      for (let i = 0; i < n; i++) { const an = hsh(f.sem, i) * 6.2832 + t * 0.15, rr = (0.3 + 0.7 * hsh(i, f.sem)) * f.r * (0.7 + u * 0.4), x = px + Math.cos(an) * rx(rr), y = py + Math.sin(an) * ry(rr) - 6, w = 10 + hsh(i, 2) * 14;
        for (let yy = -3; yy <= 3; yy++) { const ww = Math.round(w * Math.sqrt(1 - (yy / 4) ** 2)); L.r(x - ww, y + yy, ww * 2, 1, yy < 0 ? p.l : p.c, a * 0.13); } }
      L.pinta(ctx); break; }
    case 'sepulcro': { // el sepulcro de hielo sobre el blanco de verdad: un prisma facetado translúcido, cantos claros y destellos
      const m = f.m, [mx, my] = m ? aP(m.x, m.y) : [px, py], al = altoCuerpo(m) * 1.08, an = 13 * Math.max(0.8, Math.min(2, m?.escala ?? 1)) * (modoB() ? 1.15 : 1), cre = Math.min(1, t / 0.14), h = al * cre;
      const a = 0.9 * (u > 0.9 ? (1 - u) / 0.1 : 1);
      const hq = Math.round(h / 2) * 2, alq = Math.round(al), anq = Math.round(an), W = anq * 2 + 8;
      pegaL(ctx, hornea(`sp|${hq}|${alq}|${anq}|${p.c}`, W, hq + 4, W / 2, hq + 1, (Lq, ox, oy) => { for (let k = 0; k < hq; k++) { const v = k / alq, w = Math.round(anq * (v < 0.82 ? 1 - v * 0.15 : (1 - v) * 4.7)), x0 = ox, y = oy - k;
        if (w <= 0) continue; Lq.r(x0 - w - 1, y, 1, 1, p.o, 0.9); Lq.r(x0 + w, y, 1, 1, p.o, 0.9);
        Lq.r(x0 - w, y, Math.max(1, Math.round(w * 0.5)), 1, p.l, 0.2); Lq.r(x0 - Math.round(w * 0.5), y, Math.round(w * 0.9), 1, p.c, 0.18); Lq.r(x0 + Math.round(w * 0.4), y, Math.max(1, w - Math.round(w * 0.4)), 1, p.e, 0.3);
        Lq.r(x0 - w, y, 1, 1, p.l, 0.9); if ((k + anq) % 9 === 0) Lq.r(x0 - w, y, w * 2, 1, p.c, 0.3); }
        Lq.r(ox - anq - 2, oy, anq * 2 + 4, 2, p.l, 0.7); }), mx, my, a);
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
    case 'solNegro': { // el sol negro: un disco apagado que baja, la corona de fuego que gira hacia afuera y el aire que se traga
      const cae = Math.min(1, t / f.d), z = 130 * (1 - cae) + 40, cy = py - z, R0 = 13 + 13 * cae, sem = f.sem;
      for (let i = 0, n = Math.round(26 * KT()); i < n; i++) { const an = hsh(sem, i) * 6.2832 + t * 2, v = ((t * 2.2 + hsh(i, sem)) % 1), rr = R0 + 54 * (1 - v); for (let k = 0; k < 4; k++) L.r(px + Math.cos(an) * (rr + k * 2), cy + Math.sin(an) * (rr + k * 2) * 0.8, 1, 1, k ? p.c : p.l, 0.8 * v); }
      L.pinta(ctx, true);
      aura(LB, px, cy, R0 * 2.4, R0 * 2, '#5a1838', 0.9); LB.pinta(ctx);
      for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.2832 + t * 3, l = R0 * (0.35 + 0.25 * Math.sin(t * 17 + i * 1.7)); for (let k = 0; k < l; k++) L.r(px + Math.cos(an) * (R0 + k), cy + Math.sin(an) * (R0 + k) * 0.85, 2, 2, k < l * 0.35 ? p.e : k < l * 0.7 ? p.c : p.l, 1 - k / (l + 1)); }
      for (let yy = -R0; yy <= R0; yy++) { const w = Math.round(R0 * Math.sqrt(1 - (yy / R0) ** 2)); L.r(px - w - 1, cy + yy, 1, 1, p.e, 0.9); L.r(px + w, cy + yy, 1, 1, p.e, 0.9); L.r(px - w, cy + yy, w * 2, 1, p.o, 1); }
      L.r(px - Math.round(R0 * 0.5), cy - Math.round(R0 * 0.6), Math.round(R0 * 0.4), 1, '#5a2a4a', 0.9);
      L.pinta(ctx); mancha(LB, px, py, 0.6 + 1.6 * cae, '#0a0406', 0.5 * cae, sem, 0.1); LB.pinta(ctx); break; }
    case 'estatica': { // el piso que chisporrotea: un aro quebrado que se abre, con los dientes que cambian 24 veces por segundo
      const e = 1 - (1 - u) ** 2.5, r = f.r * (0.15 + 0.85 * e), a = Math.min(1, (1 - u) ** 0.6 * 1.2), tic = Math.floor(j.t * 24), n = Math.max(20, Math.round(rx(r) * 0.32));
      // el aro quebrado de tramos que se unen (dos puntos de grueso), y lo de adentro que chisporrotea
      let x0 = 0, y0 = 0;
      for (let i = 0; i <= n; i++) { const an = (i / n) * 6.2832, j2 = (hsh(tic * 7 + (i % n), f.sem) - 0.5) * 14, x = px + Math.cos(an) * (rx(r) + j2), y = py + Math.sin(an) * (ry(r) + j2 * 0.5);
        if (i) { const pasos = Math.max(1, Math.round(Math.max(Math.abs(x - x0), Math.abs(y - y0)))), br = hsh(i, tic) > 0.75; for (let q = 0; q <= pasos; q += 2) { const xx = x0 + ((x - x0) * q) / pasos, yy = y0 + ((y - y0) * q) / pasos; L.r(xx - 3, yy - 2, 7, 5, p.e, a * 0.22); L.r(xx - 1, yy + 2, 4, 1, p.o, a * 0.75); L.r(xx - 1, yy - 1, 3, 3, p.c, a); if (br) L.r(xx, yy, 1, 1, p.l, a); } }
        if (hsh(i + 9, tic) > 0.82) for (let k = 0; k < 7; k++) L.r(x + Math.round((hsh(k, i + tic) - 0.5) * 3), y - k * 1.5, 1, 2, k < 3 ? p.l : p.c, a * (1 - k / 8));
        x0 = x; y0 = y; }
      for (let i = 0; i < 10 * KT(); i++) { const an = hsh(i, tic) * 6.2832, rr = hsh(tic, i) * r * 0.9; L.r(px + Math.cos(an) * rx(rr), py + Math.sin(an) * ry(rr), 2, 1, p.l, a * 0.7); }
      L.pinta(ctx); break; }
    case 'prisma': { // la Descarga prismática sale de la mano: tres aros de los tres colores que se abren corridos y las chispas
      const h = j.heroe, [hx, hy] = aP(h.x, h.y), cx = f.m ? f.m.x : hx, cy = f.m ? f.m.y : hy - 50, a = 1 - u;
      [PAL.fuego, PAL.hielo, PAL.rayo].forEach((q, i) => { const r = 4 + u * (22 + i * 6); for (let k = 0; k < 24; k++) { const an = (k / 24) * 6.2832 + i * 0.5; L.r(cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.8, 2, 2, k % 3 ? q.c : q.l, a * 0.9); } });
      L.pinta(ctx); break; }
    case 'chispaArcana': { // el golpe con el báculo: la estrella arcana del color de la última carga y su media luna corta
      if (t < 0) break; const a = (1 - u) ** 1.2, cy = py - f.z, l = 6 + 10 * Math.min(1, t / 0.05);
      for (let k = -l; k <= l; k++) { L.r(px + k, cy, 1, 1, Math.abs(k) < 3 ? p.l : p.c, a * (1 - Math.abs(k) / l)); L.r(px, cy + k * 0.8, 1, 1, Math.abs(k) < 3 ? p.l : p.c, a * (1 - Math.abs(k) / l)); }
      const an0 = (f.ang ?? 0) + Math.PI / 2; for (let k = -10; k <= 10; k++) { const an = an0 + k * 0.08, r = 14; L.r(px + Math.cos(an) * r - 6 * Math.cos(f.ang ?? 0), cy + Math.sin(an) * r * 0.7, 2, 1, p.c, a * (1 - Math.abs(k) / 11)); }
      L.pinta(ctx, true); break; }
  }
}

// ---------------------------------------------------------------- cada cuadro: las cargas, la gema, la mano, la nube
function itemsEnCurso(ctx: CanvasRenderingContext2D, j: Juego, aP: AP, out: Item[]) {
  const h = j.heroe as any; if (h.muerto) return;
  const [hx, hy] = aP(h.x, h.y), pr = h.x + h.y, cab = modoB() ? 86 : 64, t = j.t;
  // las cargas guardadas: tres gemas que giran alrededor del pecho (la de atrás detrás del cuerpo)
  const cs: string[] = h.cargas ?? [];
  if (cs.length) for (const lado of [-1, 1]) out.push({ prof: pr + lado * 0.3, draw: () => { const L = LA;
    cs.forEach((el, i) => { const an = t * 2.4 + (i / cs.length) * 6.2832, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) return; const p = palElem(el), x = Math.round(hx + Math.cos(an) * 17), y = Math.round(hy - cab * 0.55 + sy * 6 + Math.sin(t * 3 + i) * 1.5);
      gema(L, x, y, p, 1); }); L.pinta(ctx); } });
  // la armadura de escarcha: tres astillas de hielo que dan vueltas a la altura del pecho mientras dura
  if (h.buffs?.armadura_escarcha) for (const lado of [-1, 1]) out.push({ prof: pr + lado * 0.32, draw: () => {
    for (let i = 0; i < 3; i++) { const an = -t * 1.5 + (i / 3) * 6.2832, sy = Math.sin(an); if ((sy > 0 ? 1 : -1) !== lado) continue; const tg = Math.atan2(Math.cos(an) * 0.4, -Math.sin(an));
      pega(ctx, spriteGira('astilla', tg, 1.5, PAL.hielo), hx + Math.cos(an) * 26, hy - cab * 0.45 + sy * 10, 0.95); } } });
  // la nube de la Tempestad sobre la cabeza: bocanadas oscuras con la luz que late adentro
  if (nubeT > 0.01) out.push({ prof: pr + 0.45, draw: () => { const L = LA, cy = hy - cab - 50, k = nubeT, fl = nubeLuz > 0.05 ? 1 : Math.sin(t * 23) > 0.94 ? 0.5 : 0;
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
    out.push({ prof: pr + 0.36, draw: () => { aura(LB, x, y, 9, 8, p.c, 0.8 * k); LB.pinta(ctx, true); LA.r(x - 1, y - 1, 3, 3, p.l, k); LA.r(x - 2, y, 5, 1, p.c, 0.8 * k); LA.r(x, y - 2, 1, 5, p.c, 0.8 * k); LA.pinta(ctx);
      if (gemaEl === 'fuego') { lengua(LA, x, y - 1, 6 + 2 * k, 3, t, 3, PAL.fuego, k); LA.pinta(ctx); } } }); }
  // la carga en la mano: lo de cada elemento (lenguas, cristales que se juntan, arcos chicos que chisporrotean)
  const mn = manoAhora();
  if (conj && mn && !h.golpeo && Math.abs(mn.t - j.t) < 0.2 && hb!.tipo !== 'buff') {
    const x0 = Math.round(mn.x), y0 = Math.round(mn.y), k = Math.min(1, h.t / Math.max(0.05, h.golpeEn)), el = hb!.elem;
    out.push({ prof: pr + 0.38, draw: () => { const L = LA;
      if (el === 'fuego') { for (let i = 0; i < 4; i++) lengua(L, x0 + (i - 1.5) * 3, y0 + 2, (5 + 6 * k) * (i % 2 ? 0.8 : 1), 2, t, i * 5, hb!.id === 'sol_negro' ? PAL.negro : PAL.fuego, 0.6 + 0.4 * k); }
      else if (el === 'frio') { for (let i = 0; i < 5; i++) { const an = t * 4 + (i / 5) * 6.2832, r = 14 * (1 - k) + 4; pega(ctx, spriteGira('astilla', an + Math.PI, 0.6, PAL.hielo), x0 + Math.cos(an) * r, y0 + Math.sin(an) * r * 0.7, 0.5 + 0.5 * k); } }
      else { const tic = Math.floor(t * 24); for (let i = 0; i < 3; i++) { let x = x0, y = y0; const an = hsh(tic, i) * 6.2832, l = 6 + 10 * k; for (let s = 0; s < l; s += 2) { x += Math.cos(an + (hsh(s, tic + i) - 0.5) * 1.6) * 2; y += Math.sin(an + (hsh(s + 3, tic) - 0.5) * 1.6) * 2; L.r(x, y, 1, 1, s < 4 ? PAL.rayo.l : PAL.rayo.c, 0.9); } } }
      L.pinta(ctx); } });
  }
}
let gemaEl: string | undefined, gemaT = 0;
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
    L.pinta(ctx); pega(ctx, spriteGira(gr ? 'carambano' : 'astilla', ang, gr ? 1.2 : ch ? 0.75 : 1.1, PAL.hielo), x, y, 1);
  } else if (id === 'orbe_glacial') {
    aura(LB, x, y, 22, 18, '#78c4f4', 0.55); LB.pinta(ctx, true);
    for (let i = 0; i < 6; i++) { const an = p.t * 5 + (i / 6) * 6.2832; pega(ctx, spriteGira('astilla', an + Math.PI / 2, 0.7, PAL.hielo), x + Math.cos(an) * 17, y + Math.sin(an) * 9, 0.85); }
    pega(ctx, orbeImg(Math.floor(p.t * 10) % 8, 1.3), x, y, 1);
    if (R() < 0.5) chispas(p.x, p.y, z, 1, C_HIELO, 0.3, 1, 0, 0, 6.3, 20, 0, 0.3, 0.6);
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
    if (f.k === 'llamas' || f.k === 'cristales') { out.push({ prof: pr - 0.6, draw: () => dibFx(ctx, f, aP, j, -1) }); out.push({ prof: pr + 0.6, draw: () => dibFx(ctx, f, aP, j, 1) }); continue; }
    const prof = plano ? -1e6 + pr + 0.6 : f.k === 'sepulcro' ? (f.m ? f.m.x + f.m.y : pr) + 0.08 : f.k === 'prisma' || (f.k === 'estallido' && f.m) ? hp + 0.4 : f.k === 'niebla' ? pr + 0.9 : pr + 0.3;
    out.push({ prof, draw: () => dibFx(ctx, f, aP, j) }); }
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
    else if (f.k === 'solNegro') out.push({ x: px, y: py, h: 120, r: 180, c: [255, 90, 40], k: 0.5 * u });
    else if (f.k === 'charco' && f.t < f.d * 0.5) out.push({ x: px, y: py, h: 6, r: 40, c: PAL.magma.rgb, k: 0.4 * (1 - f.t / (f.d * 0.5)) });
    else if (f.k === 'nova') out.push({ x: px, y: py, h: 10, r: 50 + f.r * 22, c: PAL.hielo.rgb, k: 0.25 * (1 - u) });
 }
  if (nubeLuz > 0) { const [hx, hy] = aP(j.heroe.x, j.heroe.y); out.push({ x: hx, y: hy, h: 140, r: 160, c: PAL.rayo.rgb, k: nubeLuz * 2 }); }
  for (const p of j.proyectiles as any[]) { const id = p.hab?.id ?? p.habVivo; if (!p.deHeroe || !proyArcanista(p)) continue; const [px, py] = aP(p.x, p.y); out.push({ x: px, y: py, h: 30, r: id === 'lanza_magma' ? 80 : id === 'orbe_glacial' ? 90 : 50, c: id === 'lanza_magma' ? PAL.magma.rgb : palElem(p.elem).rgb, k: id === 'lanza_magma' ? 0.7 : 0.45 }); }
  return out.slice(0, 20);
}
// (para las pruebas: poner cosas sueltas a mano)
(window as any).__arcanistaPrueba = { fx, grietasDe, fuegoQueda, hieloQueda, rayoQueda, impactoAstro, estallidoFuego, PAL, corroCristales };
