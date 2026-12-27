// Lo que se ve de la pelea de Ozmaren (juego/jefe_ozmaren.ts): el piso que se calienta bajo el que se queda (grietas que se encienden de
// rojo a blanco y el borde que late blanco al final), los rescoldos que quedan, la Herida del medio de la sala, el chorro del aliento que
// gira, el sello del martillo con su mitad de adelante encima del cuerpo y sus grietas, y la Sed (la boca alrededor de él, las venas que se
// abren, los hilos de brasa que corren hacia él, la barra sobre la cabeza y las flechas al sitio a salvo). Los colores son los suyos:
// carmesí de la Herida y brasa al blanco, no el naranja de siempre. Todo a puntos enteros con canto oscuro, en el orden del mundo, como
// render/jefes_mundo.ts (que lo llama). Lo quieto (rescoldos, grietas del calor, la Herida) va horneado una vez y se pega.
// (27 dic 2026) Con el pincel de la tarjeta (render/marcas3.ts) nada de eso va a puntos: mientras se graba, cada función deja su pedido (placas
// de brasa que se rajan, venas que corren hacia él, líneas con su canto) y las llamas son fuego simulado (render/llamas.ts), cada una en su
// lugar del orden del mundo (`arde`, `llamasOz`). Mismos tamaños y tiempos, y el blanco sigue siendo solo del último cuarto de segundo. La Herida está esculpida aparte (`heridaViva`). `__avisosDePuntos` vuelve a los puntos.
// Y la costra (27 dic 2026): la lava que tiene debajo se le apaga porque se la bebe (`costraOzmaren`, `__costraVieja` la quita).
// `__avisosViejos` lo apaga con todo lo demás.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Ataque, Marca } from '../juego/jefes';
import { aro, rellena, pt, sobre3d, TOPE_BARRA } from './jefes_mundo';
import { curva, disco, flecha, franja, grabando, materia, recta, region } from './marcas3';
import { bolaEn, llamaDePie, llamasListas, type ElFx } from './llamas';
import { barraForja, eslabon, signoJefe, TONOS } from './bulto';
import { E } from '../nucleo/lienzo';
import { calorDe, rescoldosDe, salidaSed, quemaSed, LLENA, R_BEBE, SED_AVISO, type Rescoldo } from '../juego/jefe_ozmaren';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; heroe?: boolean; sala?: boolean; /** se pinta solo, sin marcas de la tarjeta alrededor (jefes_mundo.ts, itemsJefes) */ solo?: boolean }
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sem = (x: number, y: number) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
const OSC = '#0a0405';
/** De rojo oscuro a brasa al blanco según k (0 a 1): la paleta de Ozmaren. */
function calorCol(k: number): string {
  const P: [number, number, number][] = [[90, 14, 12], [190, 26, 30], [255, 64, 48], [255, 150, 90], [255, 236, 200]];
  const u = cl(k) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i, a = P[i]!, b = P[i + 1]!;
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}

/** El borde de sus avisos con el pincel de la tarjeta: brasa. (El rosa pálido de los puntos, sumando luz, salía blanco y se confundía con el blanco del último cuarto de segundo.) */
const ARO_OZ = '#ff6c40';
/** Cuánta fuerza lleva el filo de cada marca: con más de tres a la vez se suman las luces de todas y el rojo de adentro se iba al rosado. */
const filoDe = (a: Ataque) => (a.marcas.length > 3 ? 0.55 : 1);
/** El último cuarto de segundo, cuando el borde late: su color y su fuerza. Con pocas marcas, blanco. Con muchas juntas las luces blancas se suman y lo de adentro se ve rosado: late en oro de brasa. */
const lateDe = (f: number): [string, number] => (f < 1 ? ['#ffce8c', 0.74] : ['#ffffff', 1]);
/** Relleno tramado de un sector (de r0 a r, de a0 a a1) en el piso. */
function rellenaSector(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r0: number, r: number, a0: number, a1: number, col: string, a: number, paso = 2, fase = 0) {
  if (grabando(c)) { region(cx, cy, r0, r, a0, a1, col, a); return; }
  c.save(); c.globalAlpha = cl(a); c.fillStyle = col;
  const [ox, oy] = aP(cx, cy), rx = r * 22.6, ry = r * 11.3, mid = (a0 + a1) / 2, w = (a1 - a0) / 2;
  for (let y = -Math.ceil(ry); y <= ry; y += paso) for (let x = -Math.ceil(rx); x <= rx; x += paso) {
    if (((x / paso + y / paso + fase) & 1) !== 0) continue;
    const wx = (x / 16 + y / 8) / 2, wy = (y / 8 - x / 16) / 2, d = Math.hypot(wx, wy); if (d > r || d < r0) continue;
    let da = Math.atan2(wy, wx) - mid; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (Math.abs(da) > w) continue;
    c.fillRect(Math.round(ox + x), Math.round(oy + y), paso, paso);
  }
  c.restore();
}
/** Una línea de puntos del piso entre dos puntos del mundo (con su canto oscuro). */
function trazo(c: CanvasRenderingContext2D, aP: AP, x0: number, y0: number, x1: number, y1: number, col: string, a: number, g = 2, aura = false) {
  if (grabando(c)) { recta(x0, y0, x1, y1, col, a, g, aura); return; }
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 9)); c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, cc] of [[1, 1, OSC], [0, 0, col]] as [number, number, string][]) for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = aP(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); c.fillStyle = cc; c.fillRect(Math.round(x) + dx, Math.round(y) + dy, g, g); }
  c.restore();
}
/** Grietas que salen de (cx, cy): `n` ramas quebradas de largo `largo`, con la semilla `s` (no saltan de un cuadro a otro). */
function grietas(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, n: number, largo: number, s: number, col: string, a: number, g = 2) {
  for (let i = 0; i < n; i++) {
    let an = (i / n) * TAU + s * 5, x = cx, y = cy; const pasos = 4;
    for (let k = 0; k < pasos; k++) { const an2 = an + Math.sin(i * 7 + k * 3 + s * 10) * 0.5, nx = x + Math.cos(an2) * largo / pasos, ny = y + Math.sin(an2) * largo / pasos; trazo(c, aP, x, y, nx, ny, col, a, g); x = nx; y = ny; an = an2; }
  }
}

// ------------------------------------------------------------------ las llamas (fuego simulado, render/llamas.ts)
/** ¿Va el fuego simulado? (si no, los cuadritos de siempre) */
const fuegoOz = () => !(globalThis as any).__avisosDePuntos && llamasListas();
/** Una llama de pie en la casilla (x, y), en su lugar del orden del mundo: `w` puntos de ancho, `vida` de 0 a 1. */
function arde(out: Item[], c: CanvasRenderingContext2D, aP: AP, el: ElFx, x: number, y: number, w: number, t: number, s: number, vida: number, alfa = 1) {
  w *= 1 + 0.45 * cl((18 - w) / 10); // (las chicas son lenguas finas: sobre el piso al rojo se perdían)
  if (vida > 0.03) out.push({ prof: x + y + 0.04, solo: true, draw: () => { const [px, py] = aP(x, y); llamaDePie(c, el, px, py + 2, w, t, s, vida, alfa * tapaHeroe(x, y)); } });
}
/** El fuego que queda delante del héroe y lo cubre va a media fuerza: se tiene que ver dónde está parado. */
let HX = -99, HY = -99;
function tapaHeroe(x: number, y: number) { const dx = (x - HX - (y - HY)) * 16, dy = (x - HX + y - HY) * 8; return dy < -1 || dy > 42 ? 1 : 0.34 + 0.66 * cl((Math.abs(dx) - 11) / 12); }

// ------------------------------------------------------------------ lo horneado
const HORNO = new Map<string, { cv: HTMLCanvasElement; ox: number; oy: number }>();
function hornear(clave: string, r: number, pinta: (c: CanvasRenderingContext2D, aP: AP) => void) {
  let L = HORNO.get(clave); if (L) return L;
  if (HORNO.size > 160) HORNO.clear();
  const w = Math.ceil(r * 22.6) * 2 + 28, h = Math.ceil(r * 11.3) * 2 + 28, ox = Math.round(w / 2), oy = Math.round(h / 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!;
  const aP: AP = (x, y) => [ox + (x - y) * 16, oy + (x + y) * 8];
  pinta(c, aP); L = { cv, ox, oy }; HORNO.set(clave, L); return L;
}
function pegar(c: CanvasRenderingContext2D, aP: AP, L: { cv: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  const [px, py] = aP(x, y); c.save(); c.globalAlpha = cl(a); c.drawImage(L.cv, Math.round(px - L.ox), Math.round(py - L.oy)); c.restore();
}

/** El piso que bebe bajo el héroe: tierra chamuscada, grietas que se encienden de rojo a blanco y el borde que late al final. */
function calorPiso(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const k = calorDe(e); if (!k || k.c < 0.06) return;
  // (la tierra se seca: placas negras que se rajan de a poco y se encienden, con las venas que corren hacia los pies del que se queda)
  if (grabando(c)) { materia('brasas', k.ax, k.ay, 0, R_BEBE * 1.02, 0, TAU, cl(0.15 + 1.1 * k.c, 0, 0.95), k.c, 0.37); disco(k.ax, k.ay, R_BEBE * (0.35 + 0.65 * k.c), calorCol(k.c * 0.55), 0.2 + 0.45 * k.c); }
  else {
  const q = Math.min(9, Math.floor(k.c * 10)), s = sem(Math.round(k.ax * 2), Math.round(k.ay * 2));
  const L = hornear('calor' + q, R_BEBE + 0.3, (cc, ap) => {
    const u = q / 9;
    rellena(cc, ap, 0, 0, R_BEBE, 1, '#0c0204', 0.35 + 0.5 * u, 2);
    rellena(cc, ap, 0, 0, R_BEBE * 0.92, 1, '#0c0204', 0.2 + 0.4 * u, 2);
    rellena(cc, ap, 0, 0, R_BEBE, 0.25 + 0.6 * u, calorCol(u * 0.55), 0.14 + 0.3 * u, 2);
    grietas(cc, ap, 0, 0, 6, R_BEBE * (0.35 + 0.65 * u), 0.37, calorCol(0.3 + 0.65 * u), 0.55 + 0.45 * u, u > 0.6 ? 3 : 2);
  });
  pegar(c, aP, L, k.ax, k.ay, 1); void s; }
  // el borde: crece en grosor y color, y en el último tramo late blanco (lo que se esquiva)
  const fase = e.fase, rate = 1 / (LLENA[Math.min(fase, LLENA.length - 1)] ?? 6), final = k.c > 1 - rate * 0.38, late = final && Math.floor(t * 18) % 2 === 0;
  aro(c, aP, k.ax, k.ay, R_BEBE + 0.06, OSC, 0.5 + 0.4 * k.c, 3);
  aro(c, aP, k.ax, k.ay, R_BEBE, late ? '#ffffff' : grabando(c) ? (k.c > 0.7 ? '#ffb078' : k.c > 0.35 ? ARO_OZ : calorCol(0.45 + 0.4 * k.c)) : k.c > 0.7 ? '#ffe0c8' : k.c > 0.35 ? '#ffb0a8' : calorCol(0.45 + 0.5 * k.c), 0.55 + 0.45 * k.c, k.c > 0.5 ? 3 : 2);
  if (k.c > 0.45) aro(c, aP, k.ax, k.ay, R_BEBE * (1.35 - 0.35 * ((t * 1.6) % 1)), calorCol(0.5 + 0.4 * k.c), 0.35 * k.c, 2, 0, 6);
  // las brasas que suben del piso cuando ya está caliente (con el fuego simulado, `llamasOz`)
  if (k.c > 0.4 && !fuegoOz()) for (let i = 0; i < 6; i++) {
    const u = (t * 0.9 + i * 0.167) % 1, an = i * 2.4 + Math.floor(t * 0.9 + i * 0.167) * 1.3, rr = R_BEBE * 0.7 * ((i * 0.37) % 1), [x, y] = aP(k.ax + Math.cos(an) * rr, k.ay + Math.sin(an) * rr);
    c.save(); c.globalAlpha = (1 - u) * k.c; pt(c, x + 1, y + 1 - u * 30, 3, OSC); pt(c, x, y - u * 30, 3, calorCol(0.6 + 0.4 * (1 - u))); c.restore();
  }
}
/** Un rescoldo: el sitio donde se quedó y la tierra bebió (tierra negra rajada con fuego carmesí en las grietas y llamitas). */
function rescoldoDib(c: CanvasRenderingContext2D, aP: AP, r: Rescoldo, t: number, blanco: boolean) {
  const s = sem(r.x, r.y), ent = cl(r.t / 0.3), sale = r.dur < 1e8 ? cl((r.dur + 0.6 - r.t) / 1.2) : 1, a = ent * sale;
  if (grabando(c)) { // (tierra rajada que sigue ardiendo por dentro: respira, y sus grietas son carmesí, no del naranja de la sala)
    materia('brasas', r.x, r.y, 0, r.r * 1.06, 0, TAU, 0.95 * a, 0.62 + 0.3 * Math.sin(t * 3 + s * 9), s); disco(r.x, r.y, r.r, blanco ? '#e05a3a' : '#b0141c', 0.62 * a);
    curva(r.x, r.y, r.r, blanco ? '#ff8a60' : '#e0303a', 0.8 * a, 2); if (fuegoOz()) return;
  } else {
  const L = hornear('resc' + (blanco ? 1 : 0) + Math.floor(s * 4), r.r + 0.2, (cc, ap) => {
    rellena(cc, ap, 0, 0, r.r, 1, '#120305', 0.7, 2);
    rellena(cc, ap, 0, 0, r.r, 0.6, blanco ? '#c83a30' : '#8a1418', 0.45, 2);
    grietas(cc, ap, 0, 0, 5, r.r * 0.95, Math.floor(s * 4) * 0.25, blanco ? '#ffb070' : '#ff3a3a', 0.85, 2);
    aro(cc, ap, 0, 0, r.r, blanco ? '#ff8a60' : '#c8242a', 0.8, 2);
  });
  pegar(c, aP, L, r.x, r.y, a); }
  // llamitas que bailan
  for (let i = 0; i < 5; i++) {
    const an = i * 2.4 + s * 6, rr = r.r * (0.2 + 0.6 * ((i * 0.37 + s) % 1)), [x, y] = aP(r.x + Math.cos(an) * rr, r.y + Math.sin(an) * rr), al = 4 + 6 * Math.abs(Math.sin(t * 8 + i * 1.7 + s * 9));
    c.save(); c.globalAlpha = a; pt(c, x, y - al, 2, blanco ? '#fff0c0' : '#ffb080'); pt(c, x, y - al * 0.5, 3, '#ff3a2a'); pt(c, x, y, 3, '#7a0e10'); c.restore();
  }
}
/** La Herida del medio de la sala (desde la fase 2): una raja larga en la roca, abierta como carne, con la brasa viva adentro (carmesí,
 *  y al blanco en la fase 3). No es un pozo redondo (ese es de la Abadesa): es una herida. */
export function heridaSala(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const [cx, cy] = e.pozo, k = e.pozoK, blanco = !!e.d.blanco;
  if (!(globalThis as any).__avisosDePuntos && heridaViva(c, aP, cx, cy, k, blanco, t)) return;
  if (!(globalThis as any).__heridaVieja) { heridaCarne(c, aP, cx, cy, k, blanco, t); return; }
  const L = hornear('herida' + (blanco ? 1 : 0), 4.8, (cc, ap) => {
    // a lo largo de la diagonal x = -y (de pantalla se ve acostada): labios de roca, la carne roja y el núcleo
    const ux = Math.SQRT1_2, uy = -Math.SQRT1_2, vx = -uy, vy = ux;
    for (const [w0, col, al] of [[2.0, '#0c0204', 0.95], [1.6, '#3a0608', 0.95], [1.2, '#8a0c16', 0.95], [0.8, '#d81c26', 1], [0.45, blanco ? '#ffb070' : '#ff5a40', 1], [0.18, blanco ? '#fff6d8' : '#ffc0a0', 1]] as [number, string, number][]) {
      cc.save(); cc.globalAlpha = al; cc.fillStyle = col;
      for (let s = -4.2; s <= 4.2; s += 0.04) {
        const u = (s + 4.2) / 8.4, w = w0 * Math.pow(Math.sin(u * Math.PI), 0.7) * (1 + 0.18 * Math.sin(s * 5.3) + 0.1 * Math.sin(s * 11.7));
        for (let q = -w; q <= w; q += 0.05) { const [x, y] = ap(ux * s + vx * q, uy * s + vy * q); cc.fillRect(Math.round(x), Math.round(y), 2, 2); }
      }
      cc.restore();
    }
    // las grietas que salen de los labios
    for (let i = 0; i < 14; i++) { const s = -3.4 + (i / 13) * 6.8, lado = i % 2 ? 1 : -1, x0 = ux * s + vx * lado * 1.5, y0 = uy * s + vy * lado * 1.5; let x = x0, y = y0; for (let p = 0; p < 4; p++) { const an = Math.atan2(vy * lado, vx * lado) + Math.sin(i * 3 + p) * 0.6, nx = x + Math.cos(an) * 0.35, ny = y + Math.sin(an) * 0.35; trazo(cc, ap, x, y, nx, ny, p < 2 ? (blanco ? '#ff9060' : '#c8242a') : '#4a0e10', 0.9, 2); x = nx; y = ny; } }
  });
  pegar(c, aP, L, cx, cy, k);
  // lo vivo: borbotones que suben del núcleo
  for (let i = 0; i < 10; i++) {
    const u = (t * 0.7 + i * 0.1) % 1, s = -2.8 + ((i * 0.61) % 1) * 5.6, [x, y] = aP(cx + Math.SQRT1_2 * s, cy - Math.SQRT1_2 * s);
    c.save(); c.globalAlpha = k * (1 - u) * 0.9; pt(c, x + 1, y + 1 - u * 34, 3, OSC); pt(c, x, y - u * 34, 3, u < 0.3 ? '#fff0c8' : blanco ? '#ffb070' : '#ff3a3a'); c.restore();
  }
}

// (27 dic 2026) La Herida esculpida (herramientas/forja3d/ozmaren_herida.py): una boca de carne en la roca, con su hondo de verdad, las fibras que cuelgan de labio a labio y la brasa en el fondo. En dos capas: lo que
// tapa y lo que suma. Se abre a tirones en el cambio de fase, respira, late con su lub-dub y en la fase 3 se pone al blanco. Mientras baja la hoja queda la de antes.
interface HojaH { im: HTMLImageElement; w: number; h: number; ax: number; ay: number; abre: [number, number]; late: [number, number]; blanca: [number, number]; por: number; lista: boolean }
let HOJA_H: HojaH | null | undefined;
function hojaHerida(): HojaH | null {
  if (HOJA_H === undefined) { HOJA_H = null; void fetch('./mov/forja/herida_oz.json').then((r) => r.json()).then((q) => { const im = new Image(), H = { ...q, im, lista: false } as HojaH; im.src = './mov/forja/herida_oz.webp?v=2'; return im.decode().then(() => { H.lista = true; HOJA_H = H; }); }).catch(() => { /* queda la de antes */ }); }
  return HOJA_H?.lista ? HOJA_H : null;
}
/** El latido de la Herida (0 a 1). */
const latidoH = (t: number) => Math.min(1, Math.max(0, Math.sin(t * 5.2)) ** 6 + 0.6 * Math.max(0, Math.sin(t * 5.2 - 0.9)) ** 6);
function heridaViva(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, k: number, blanco: boolean, t: number, luz = 1): boolean {
  const H = hojaHerida(); if (!H) return false; if (k <= 0.02) return true;
  const L = blanco ? H.blanca : H.late, i = k < 0.97 ? H.abre[0] + Math.min(H.abre[1] - 1, Math.floor((k / 0.97) * H.abre[1])) : L[0] + (Math.floor(t * 3.4) % L[1]), X = (i % H.por) * H.w, Y = Math.floor(i / H.por) * 2 * H.h, [px, py] = aP(cx, cy), x = Math.round(px) - H.ax, y = Math.round(py) - H.ay;
  c.save(); c.globalAlpha = cl(k * 4); c.drawImage(H.im, X, Y, H.w, H.h, x, y, H.w, H.h); c.globalCompositeOperation = 'lighter'; c.globalAlpha = cl(k * 4) * (0.70 + 0.30 * latidoH(t)) * luz; if (luz > 0.01) c.drawImage(H.im, X, Y + H.h, H.w, H.h, x, y, H.w, H.h); c.restore(); return true;
}
/** (jefes flojo, 18 dic) La Herida que no se lee como una lanza tirada: más corta y mucho más ancha en el medio, con los labios
 *  desgarrados (bordes que se abren y se cierran a dentelladas, no un huso liso), la roca levantada y rota alrededor (lajas que se
 *  despegan), un halo de piso chamuscado, la carne que respira (el ancho late) y el núcleo que late con el lub-dub. `__heridaVieja`
 *  vuelve a la raja de antes. */
function heridaCarne(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, k: number, blanco: boolean, t: number) {
  const ux = Math.SQRT1_2, uy = -Math.SQRT1_2, vx = -uy, vy = ux, L0 = 2.7;
  const lat = Math.max(0, Math.sin(t * 5.2)) ** 6 + 0.6 * Math.max(0, Math.sin(t * 5.2 - 0.9)) ** 6, resp = 0.5 + 0.5 * Math.sin(t * 1.7);
  const borde = (s: number, lado: number) => { const u = (s + L0) / (2 * L0); return Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.42) * (1 + 0.22 * Math.sin(s * 4.1 + lado * 1.7) + 0.16 * Math.sin(s * 9.3 + lado) + 0.08 * Math.sin(s * 17 + lado * 3)); };
  const L = hornear('heridaC2' + (blanco ? 1 : 0), 5.2, (cc, ap) => {
    // el halo de piso chamuscado y las lajas de roca levantadas alrededor
    rellena(cc, ap, 0, 0, 5.0, 1, '#140405', 0.55, 2);
    rellena(cc, ap, 0, 0, 3.6, 1, '#2a0808', 0.4, 2);
    for (let i = 0; i < 22; i++) {
      const s = -L0 * 1.05 + ((i * 0.618) % 1) * 2.1 * L0, lado = i % 2 ? 1 : -1, w = 2.25 * borde(s, lado) + 0.35 + ((i * 0.37) % 1) * 0.5;
      const x = ux * s + vx * lado * w, y = uy * s + vy * lado * w, [px, py] = ap(x, y), lw = 8 + ((i * 7) % 6) * 2, lh = 4 + ((i * 3) % 3) * 2;
      cc.fillStyle = '#0a0304'; cc.fillRect(Math.round(px - lw / 2) + 1, Math.round(py - lh) + 1, lw, lh);
      cc.fillStyle = i % 3 ? '#4a2a26' : '#5e3832'; cc.fillRect(Math.round(px - lw / 2), Math.round(py - lh), lw, lh);
      cc.fillStyle = '#8a5a4a'; cc.fillRect(Math.round(px - lw / 2), Math.round(py - lh), lw, 1);
    }
    // los labios: roca oscura que se abre en carne, a dentelladas
    for (const [f, col] of [[1.0, '#0c0204'], [0.86, '#3a0608'], [0.7, '#7a0c14']] as [number, string][]) {
      cc.fillStyle = col;
      for (let s = -L0; s <= L0; s += 0.035) for (const lado of [-1, 1]) { const w = 3.3 * f * borde(s, lado); for (let q = 0; q <= w; q += 0.05) { const [x, y] = ap(ux * s + vx * lado * q, uy * s + vy * lado * q); cc.fillRect(Math.round(x), Math.round(y), 2, 2); } }
    }
    // fibras de carne que cruzan la raja (tendones que se estiran)
    for (let i = 0; i < 9; i++) { const s = -L0 * 0.75 + (i / 8) * L0 * 1.5, w = 1.4 * borde(s, 1); trazo(cc, ap, ux * s - vx * w, uy * s - vy * w, ux * (s + 0.25) + vx * w, uy * (s + 0.25) + vy * w, '#a01822', 0.8, 2); }
    // las grietas que salen de los labios
    for (let i = 0; i < 16; i++) { const s = -L0 * 0.9 + (i / 15) * L0 * 1.8, lado = i % 2 ? 1 : -1; let x = ux * s + vx * lado * 3.3 * borde(s, lado), y = uy * s + vy * lado * 3.3 * borde(s, lado); for (let p = 0; p < 4; p++) { const an = Math.atan2(vy * lado, vx * lado) + Math.sin(i * 3 + p) * 0.7, nx = x + Math.cos(an) * 0.4, ny = y + Math.sin(an) * 0.4; trazo(cc, ap, x, y, nx, ny, p < 2 ? (blanco ? '#ff9060' : '#c8242a') : '#4a0e10', 0.9, 2); x = nx; y = ny; } }
  });
  pegar(c, aP, L, cx, cy, k);
  // lo vivo: la carne del fondo y el núcleo, que respiran y laten (el ancho cambia: se ve que está viva)
  const vivo = 1 + 0.08 * resp + 0.12 * lat;
  for (const [f, col, al] of [[0.5, '#d81c26', 0.95], [0.3, blanco ? '#ffb070' : '#ff5a40', 1], [0.13, blanco ? '#fff6d8' : '#ffc0a0', 0.6 + 0.4 * lat]] as [number, string, number][]) {
    c.save(); c.globalAlpha = al * k; c.fillStyle = col;
    for (let s = -L0 * 0.92; s <= L0 * 0.92; s += 0.065) { const w = 3.3 * f * vivo * borde(s, 0.5); for (let q = -w; q <= w; q += 0.09) { const [x, y] = aP(cx + ux * s + vx * q, cy + uy * s + vy * q); c.fillRect(Math.round(x), Math.round(y), 2, 2); } }
    c.restore();
  }
  // borbotones que suben del núcleo
  for (let i = 0; i < 10; i++) {
    const u = (t * 0.7 + i * 0.1) % 1, s = -2.2 + ((i * 0.61) % 1) * 4.4, [x, y] = aP(cx + ux * s, cy + uy * s);
    c.save(); c.globalAlpha = k * (1 - u) * 0.9; pt(c, x + 1, y + 1 - u * 34, 3, OSC); pt(c, x, y - u * 34, 3, u < 0.3 ? '#fff0c8' : blanco ? '#ffb070' : '#ff3a3a'); c.restore();
  }
}

// ------------------------------------------------------------------ el aliento de la Herida
function conoAliento(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const a0 = mk.a0 as number, a1 = mk.a1 as number, r0 = (mk.r0 as number) ?? 0.8;
  if (a.fase === 'aviso') {
    const k = cl(a.t / a.aviso), clavado = !!a.d.clavado;
    rellenaSector(c, aP, mk.x, mk.y, r0, mk.r, a0, a1, '#0c0204', 0.45 + 0.25 * k, 2, 0);
    rellenaSector(c, aP, mk.x, mk.y, r0, mk.r * (0.3 + 0.7 * k), a0, a1, '#ff3a48', 0.25 + 0.35 * k, 2, 1);
    const co = clavado ? (grabando(c) ? '#ffd890' : '#fff0c8') : grabando(c) ? ARO_OZ : '#ffb0a8'; for (const an of [a0, a1]) trazo(c, aP, mk.x + Math.cos(an) * r0, mk.y + Math.sin(an) * r0, mk.x + Math.cos(an) * mk.r, mk.y + Math.sin(an) * mk.r, co, 0.75 + 0.25 * k, clavado ? 3 : 2, true);
    aro(c, aP, mk.x, mk.y, mk.r, co, 0.7 + 0.3 * k, clavado ? 3 : 2, 0, 0, a0, a1);
    // la flecha del giro: hacia dónde va a seguir (detrás del héroe): dos cheurones en el borde
    return;
  }
  // el chorro: fuego lleno que gira (lenguas que corren hacia afuera) y los bordes
  const u = cl(1 - (a.t - a.accion + 0.25) / 0.25);
  if (grabando(c)) { // (el piso del cono al rojo vivo, con ondas de fuego que lo recorren hacia afuera. Las lenguas van en `llamasOz`)
    materia('brasas', mk.x, mk.y, r0, mk.r, a0, a1, 0.95 * u, 1, 0.61); region(mk.x, mk.y, r0, mk.r, a0, a1, '#ff5a30', 0.75 * u);
    for (let i = 0; i < 3; i++) { const v = (t * 1.5 + i / 3) % 1, rr = r0 + v * (mk.r - r0); region(mk.x, mk.y, Math.max(r0, rr - 0.9), rr, a0, a1, '#ffd080', 0.75 * u * Math.sin(v * Math.PI)); }
    for (const an of [a0, a1]) recta(mk.x + Math.cos(an) * r0, mk.y + Math.sin(an) * r0, mk.x + Math.cos(an) * mk.r, mk.y + Math.sin(an) * mk.r, '#ffd0a0', 0.8 * u, 2, true);
    curva(mk.x, mk.y, mk.r, '#ffd0a0', 0.8 * u, 2, 0, 0, a0, a1); return;
  }
  rellenaSector(c, aP, mk.x, mk.y, r0, mk.r, a0, a1, '#a0141c', 0.45 * u, 2, 0);
  rellenaSector(c, aP, mk.x, mk.y, r0, mk.r, a0, a1, '#ff6a40', 0.35 * u, 2, 1);
  for (let i = 0; i < 22; i++) {
    const v = (i * 0.27 + t * 1.9) % 1, an = a0 + ((i * 0.61) % 1) * (a1 - a0), rr = r0 + v * (mk.r - r0), [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr);
    c.save(); c.globalAlpha = u * Math.sin(v * Math.PI); pt(c, x + 1, y + 1 - v * 8, 4, OSC); pt(c, x, y - v * 8, 4, v < 0.4 ? '#fff0c8' : v < 0.7 ? '#ff8a50' : '#e0242e'); c.restore();
  }
  for (const an of [a0, a1]) trazo(c, aP, mk.x + Math.cos(an) * r0, mk.y + Math.sin(an) * r0, mk.x + Math.cos(an) * mk.r, mk.y + Math.sin(an) * mk.r, '#ffd0a0', 0.8 * u, 2);
  aro(c, aP, mk.x, mk.y, mk.r, '#ffd0a0', 0.8 * u, 2, 0, 0, a0, a1);
}

// ------------------------------------------------------------------ el martillo y sus grietas
function selloMartillo(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number, parte: 'atras' | 'frente') {
  const k = cl(a.t / a.aviso), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  const F0 = -Math.PI / 4, F1 = (3 * Math.PI) / 4, borde = late ? (grabando(c) ? lateDe(filoDe(a))[0] : '#ffffff') : grabando(c) ? ARO_OZ : '#ffc0b0';
  if (parte === 'atras') {
    if (grabando(c)) materia('brasas', mk.x, mk.y, 0, mk.r, 0, TAU, 0.7 + 0.2 * k, 0.15 + 0.5 * k, 0.23); else {
    rellena(c, aP, mk.x, mk.y, mk.r, 1, '#0c0204', 0.6 + 0.2 * k, 2);
    rellena(c, aP, mk.x, mk.y, mk.r * 0.96, 1, '#0c0204', 0.3, 2); }
    rellena(c, aP, mk.x, mk.y, mk.r, k, grabando(c) ? '#d81824' : '#ff3a48', 0.3 + 0.35 * k, 2);
    aro(c, aP, mk.x, mk.y, mk.r, borde, 0.85 + 0.15 * k, final ? 3 : 2, 0, 0, F1 - TAU, F0);
    // los nudillos: cuatro marcas en fila en el rumbo del golpe (el puño que va a caer)
    const an = (mk.ang as number) ?? 0, ux = Math.cos(an), uy = Math.sin(an);
    for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.42, x = mk.x - uy * q, y = mk.y + ux * q; rellena(c, aP, x, y, 0.22, 1, late ? borde : '#ffb090', 0.5 + 0.5 * k, 2); }
    return;
  }
  aro(c, aP, mk.x, mk.y, mk.r, borde, 0.95, final ? 3 : 2, 0, 0, F0, F1);
  aro(c, aP, mk.x, mk.y, mk.r + (1 - k) * 1.8, '#ff9a80', 0.35 + 0.45 * k, 2, 0, 6, F0, F1);
}
function grietaDib(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), w = mk.w as number, s0 = 2.3 * 0.55;
  const P = (s: number, q: number) => aP(mk.x + ux * s - uy * q, mk.y + uy * s + ux * q);
  const tt = a.fase === 'aviso' ? a.t : a.fase === 'accion' ? a.aviso + a.t : a.aviso + a.accion + a.t, cae = mk.cae, k = cl((tt - mk.ini) / Math.max(0.2, cae - mk.ini)), late = tt > cae - 0.25 && !mk.hecho && Math.floor(t * 18) % 2 === 0;
  const sd = sem(mk.x + (mk.ang as number), mk.y);
  if (!(globalThis as any).__grietasViejas) { grietaLegible(c, aP, mk, tt, t, P, ux, uy, w, s0, sd, filoDe(a)); return; }
  if (!mk.hecho && tt < mk.ini) {
    // mientras el puño sube: apenas la sombra de por dónde va a correr la raja (para leerla antes, sin que grite más que el golpe)
    c.save(); c.globalAlpha = 0.14 + 0.1 * cl(tt / mk.ini); c.fillStyle = '#0c0204';
    for (let s = s0; s <= mk.r; s += 0.3) for (let q = -w * 0.6; q <= w * 0.6; q += 0.28) { const [x, y] = P(s, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore(); return;
  }
  if (!mk.hecho) {
    // la franja que se va a abrir (tramada) y la raja quebrada por el medio, que se enciende hasta que revienta
    c.save(); c.globalAlpha = 0.35 + 0.3 * k; c.fillStyle = '#0c0204';
    for (let s = s0; s <= mk.r; s += 0.3) for (let q = -w; q <= w; q += 0.28) { const [x, y] = P(s, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore();
    let q0 = 0; const n = 10;
    for (let i = 0; i < n; i++) { const sa = s0 + ((mk.r - s0) * i) / n, sb = s0 + ((mk.r - s0) * (i + 1)) / n, q1 = Math.sin(i * 2.3 + sd * 9) * w * 0.55; const [xa, ya] = [mk.x + ux * sa - uy * q0, mk.y + uy * sa + ux * q0], [xb, yb] = [mk.x + ux * sb - uy * q1, mk.y + uy * sb + ux * q1]; if ((i + 0.5) / n <= 0.25 + 0.75 * k) trazo(c, aP, xa, ya, xb, yb, late ? '#ffffff' : k > 0.3 ? '#ffd0b0' : '#ff6a50', 0.7 + 0.3 * k, k > 0.3 ? 3 : 2); q0 = q1; }
    // la punta: un tope corto (hasta acá llega)
    trazo(c, aP, mk.x + ux * mk.r - uy * w, mk.y + uy * mk.r + ux * w, mk.x + ux * mk.r + uy * w, mk.y + uy * mk.r - ux * w, late ? '#ffffff' : '#ffb0a8', 0.8, 2);
    for (const q of [-w, w]) trazo(c, aP, mk.x + ux * s0 - uy * q, mk.y + uy * s0 + ux * q, mk.x + ux * mk.r - uy * q, mk.y + uy * mk.r + ux * q, late ? '#ffffff' : '#ff8a80', 0.45 + 0.4 * k, 2);
    return;
  }
  // abierta: fuego que sale de la raja y se apaga
  const u = cl(1 - (tt - cae) / 0.7); if (u <= 0) return;
  for (let s = s0; s <= mk.r; s += 0.22) { const q = Math.sin(s * 3 + sd * 9) * w * 0.4, [x, y] = P(s, q), al = 6 + 14 * u * Math.abs(Math.sin(t * 11 + s * 3)); c.save(); c.globalAlpha = u; pt(c, x + 1, y + 1 - al, 3, OSC); pt(c, x, y - al, 3, '#fff0c8'); pt(c, x, y - al * 0.5, 3, '#ff5a3a'); pt(c, x, y, 3, '#8a1018'); c.restore(); }
}

/** (jefes flojo, 18 dic) Las grietas del martillo se veían medio segundo y las tapaba el humo del golpe. Ahora: desde que el puño sube
 *  se ve por dónde va a correr cada raja (la franja oscura y la raja quebrada en brasa apagada, sin gritar más que el golpe). Al caer el
 *  puño la raja se enciende de la punta del golpe hacia afuera con su canto negro grueso, el borde blanco late el último cuarto de
 *  segundo y, abierta, el fuego queda 1 s y deja la raja negra humeando otro medio segundo. `__grietasViejas` vuelve a la de antes. */
function grietaLegible(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tt: number, t: number, P: (s: number, q: number) => [number, number], ux: number, uy: number, w: number, s0: number, sd: number, filo: number) {
  const cae = mk.cae, ini = mk.ini, antes = !mk.hecho && tt < ini, k = antes ? cl(tt / ini) : cl((tt - ini) / Math.max(0.2, cae - ini));
  const late = !mk.hecho && tt > cae - 0.25 && Math.floor(t * 18) % 2 === 0, n = 12;
  const qs: number[] = []; for (let i = 0; i <= n; i++) qs.push(i === 0 ? 0 : Math.sin(i * 2.3 + sd * 9) * w * 0.55);
  const punto = (i: number): [number, number] => { const sa = s0 + ((mk.r - s0) * i) / n; return [mk.x + ux * sa - uy * qs[i]!, mk.y + uy * sa + ux * qs[i]!]; };
  if (grabando(c)) { grietaViva(mk, tt, k, antes, late, ux, uy, w, s0, sd, filo); return; }
  if (!mk.hecho) {
    c.save(); c.globalAlpha = antes ? 0.3 + 0.15 * k : 0.5 + 0.3 * k; c.fillStyle = '#0c0204';
    for (let s = s0; s <= mk.r; s += 0.3) for (let q = -w; q <= w; q += 0.28) { const [x, y] = P(s, q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
    c.restore();
    // la raja: canto negro grueso y encima la brasa (apagada mientras el puño sube, encendida y corriendo hacia afuera después)
    const hasta = antes ? n : Math.ceil(n * (0.3 + 0.7 * k));
    for (let i = 0; i < hasta; i++) { const [xa, ya] = punto(i), [xb, yb] = punto(i + 1); trazo(c, aP, xa, ya, xb, yb, OSC, antes ? 0.55 : 0.9, 5); }
    for (let i = 0; i < hasta; i++) { const [xa, ya] = punto(i), [xb, yb] = punto(i + 1); trazo(c, aP, xa, ya, xb, yb, late ? '#ffffff' : antes ? '#a8302a' : k > 0.4 ? '#ffe0c0' : '#ff7a50', antes ? 0.55 + 0.3 * k : 0.9, antes ? 2 : 3); }
    for (const q of [-w, w]) trazo(c, aP, mk.x + ux * s0 - uy * q, mk.y + uy * s0 + ux * q, mk.x + ux * mk.r - uy * q, mk.y + uy * mk.r + ux * q, late ? '#ffffff' : '#ff8a80', antes ? 0.3 : 0.55 + 0.35 * k, 2);
    trazo(c, aP, mk.x + ux * mk.r - uy * w, mk.y + uy * mk.r + ux * w, mk.x + ux * mk.r + uy * w, mk.y + uy * mk.r - ux * w, late ? '#ffffff' : '#ffb0a8', antes ? 0.45 : 0.9, 2);
    return;
  }
  // abierta: el fuego sale de la raja 1 s y después la raja negra humea otro medio segundo
  const u = cl(1 - (tt - cae) / 1.0), u2 = cl(1 - (tt - cae - 1.0) / 0.5);
  if (u2 <= 0) return;
  for (let i = 0; i < n; i++) { const [xa, ya] = punto(i), [xb, yb] = punto(i + 1); trazo(c, aP, xa, ya, xb, yb, OSC, 0.8 * u2, 4); trazo(c, aP, xa, ya, xb, yb, u > 0 ? '#ff5a3a' : '#5a1210', 0.9 * u2, 2); }
  if (u <= 0) return;
  for (let s = s0; s <= mk.r; s += 0.22) { const q = Math.sin(s * 3 + sd * 9) * w * 0.4, [x, y] = P(s, q), al = 6 + 14 * u * Math.abs(Math.sin(t * 11 + s * 3)); c.save(); c.globalAlpha = u; pt(c, x + 1, y + 1 - al, 3, OSC); pt(c, x, y - al, 3, '#fff0c8'); pt(c, x, y - al * 0.5, 3, '#ff5a3a'); pt(c, x, y, 3, '#8a1018'); c.restore(); }
}

/** El recorrido de una raja, igual en todos los cuadros: tramos desparejos que se quiebran sin repetirse. Da los puntos (a lo largo, de costado) y dónde se abre una ramita. */
const RAJAS = new Map<number, [number, number, number][]>();
function rajaDe(sd: number, s0: number, r: number, w: number): [number, number, number][] {
  const id = Math.round(sd * 1e5); let L = RAJAS.get(id); if (L) return L; if (RAJAS.size > 60) RAJAS.clear(); L = [[s0, 0, 0]]; let s = s0, q = 0, i = 0;
  while (s < r - 0.05 && i < 24) { const h = semC(id & 1023, i, 41), g = semC(id & 1023, i, 42), v = semC(id & 1023, i, 43); s = Math.min(r, s + 0.20 + 0.42 * h); q = cl(q * 0.45 + (g - 0.5) * w * 1.75 * (i % 2 ? 1 : 0.55), -w * 0.72, w * 0.72); L.push([s, q, v > 0.45 ? (v - 0.72) * 3.4 : 0]); i++; }
  RAJAS.set(id, L); return L;
}
/** La raja con el pincel de la tarjeta: la franja que se hunde, la grieta quebrada con sus ramitas (más ancha cerca del golpe, en punta al final) que se enciende hacia afuera, y abierta la lava que se enfría hasta quedar negra. */
function grietaViva(mk: Marca, tt: number, k: number, antes: boolean, late: boolean, ux: number, uy: number, w: number, s0: number, sd: number, filo: number) {
  const an = mk.ang as number, u = mk.hecho ? cl(1 - (tt - mk.cae) / 1.0) : 1, u2 = mk.hecho ? cl(1 - (tt - mk.cae - 1.0) / 0.5) : 1; if (u2 <= 0) return; const L = rajaDe(sd, s0, mk.r, w), en = (s: number, q: number): [number, number] => [mk.x + ux * s - uy * q, mk.y + uy * s + ux * q];
  if (!mk.hecho) { franja(mk.x, mk.y, an, s0, mk.r, w, '#0c0204', antes ? 0.45 + 0.25 * k : 0.85 + 0.15 * k); if (!antes) franja(mk.x, mk.y, an, s0, s0 + (mk.r - s0) * (0.3 + 0.7 * k), w, '#e82a14', 0.20 + 0.40 * k); }
  const hasta = antes || mk.hecho ? mk.r : s0 + (mk.r - s0) * (0.3 + 0.7 * k), col = mk.hecho ? (u > 0.72 ? '#ffd090' : u > 0.3 ? '#ff7a3a' : u > 0 ? '#c8301c' : '#4a1410') : late ? lateDe(filo)[0] : antes ? '#c8382c' : k > 0.4 ? '#ffc898' : '#ff7a50', a = (antes ? 0.6 + 0.3 * k : late ? 0.6 : 0.9) * u2;
  for (let i = 1; i < L.length; i++) {
    const [sa, qa] = L[i - 1]!, [sb, qb, ra] = L[i]!; if (sa >= hasta) break; const f = 1 - (sb - s0) / (mk.r - s0), g = (mk.hecho ? 1.8 + 3.4 * u : antes ? 1.8 : 3.2) * (0.45 + 0.75 * f), [xa, ya] = en(sa, qa), [xb, yb] = en(sb, qb); recta(xa, ya, xb, yb, col, a, g);
    if (ra && !late && f > 0.1) { const l = w * (0.5 + 0.35 * Math.abs(ra)), [xc, yc] = en(sb + l * 0.7, qb + Math.sign(ra) * l); recta(xb, yb, xc, yc, mk.hecho ? (u > 0.3 ? '#e0481c' : '#5a1810') : antes ? '#7a2018' : '#ff6034', a * 0.75, 1.4); }
  }
  if (mk.hecho) return;
  // (hasta dónde llega: no es una caja. Los dos labios de la roca que se va a abrir, partidos en tramos que se salen un poco para afuera y nunca para adentro, y se juntan en punta donde termina la raja)
  const [cf, fl] = lateDe(filo), co = late ? cf : '#ff5426', ab = late ? 0.62 * fl : (antes ? 0.36 : 0.55 + 0.35 * k) * filo, id = Math.round(sd * 1e5) & 1023, N = 4;
  const labio = (i: number, l: number): [number, number] => en(s0 + (mk.r - s0) * (i === 0 || i === N ? i / N : (i + 0.5 * (semC(id, i, l > 0 ? 46 : 47) - 0.5)) / N), l * w * (1 + (i % 2 ? 0.34 : 0.10) * semC(id, i, l > 0 ? 44 : 45)));
  const [xp, yp] = en(mk.r + w * 0.95, L[L.length - 1]![1] * 0.5);
  for (const l of [-1, 1]) { let [xa, ya] = labio(0, l); for (let i = 1; i <= N; i++) { const [xb, yb] = labio(i, l); recta(xa, ya, xb, yb, co, ab * (0.82 + 0.18 * (i / N)), 1.7 + 0.5 * (i / N), true); xa = xb; ya = yb; } recta(xa, ya, xp, yp, co, ab, 2, true); }
}

// ------------------------------------------------------------------ la Sed
function boca(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number, parte: 'atras' | 'frente') {
  const k = cl(a.t / a.aviso), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0, borde = late ? '#ffffff' : '#ffb0a8';
  const F0 = -Math.PI / 4, F1 = (3 * Math.PI) / 4;
  if (parte === 'atras' && grabando(c)) { // (el piso alrededor de él se raja y se enciende hacia sus pies, y los colmillos de brasa se cierran)
    materia('brasas', mk.x, mk.y, 0, mk.r, 0, TAU, 0.80 + 0.15 * k, 0.05 + 0.22 * k + (late ? 0.4 : 0), 0.43); disco(mk.x, mk.y, mk.r * (0.3 + 0.7 * k), '#a80814', 0.22 + 0.30 * k); const f = filoDe(a), [lc, lf] = lateDe(f); curva(mk.x, mk.y, mk.r, late ? lc : ARO_OZ, (0.85 + 0.15 * k) * (late ? 0.9 * lf : f), final ? 3 : 2, 0, 0, F1 - TAU, F0);
    for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU + 0.1, l = 0.35 + 0.65 * k, P = (q: number, d: number): [number, number] => [mk.x + Math.cos(an + d) * (mk.r - l * q), mk.y + Math.sin(an + d) * (mk.r - l * q)], col = late ? lc : i % 2 ? '#ff4a28' : '#ff6a3a', a2 = (0.6 + 0.35 * k) * (late ? 0.8 * lf : f); for (const [q0, q1, g] of [[0, 0.4, 4.6], [0.4, 0.72, 3], [0.72, 1, 1.6]] as [number, number, number][]) { const [x0, y0] = P(q0, q0 * q0 * 0.09), [x1, y1] = P(q1, q1 * q1 * 0.09); recta(x0, y0, x1, y1, col, a2, g); } }
    return;
  }
  if (grabando(c)) { const f = filoDe(a), [lc, lf] = lateDe(f); curva(mk.x, mk.y, mk.r, late ? lc : ARO_OZ, 0.95 * (late ? 0.9 * lf : f), final ? 3 : 2, 0, 0, F0, F1); return; }
  if (parte === 'atras') {
    // el cuerpo (relleno, dientes y la mitad de atrás del borde) va horneado por escalón del aviso: pintarlo punto por punto en cada
    // cuadro, con una docena de venas, costaba unos 8 ms en la nube
    const q = Math.round(k * 8), L = hornear('boca' + q + (late ? 'L' : '') + (final ? 'F' : ''), mk.r + 0.4, (cc, ap) => {
      const u = q / 8;
      rellena(cc, ap, 0, 0, mk.r, 1, '#0c0204', 0.6 + 0.2 * u, 2);
      rellena(cc, ap, 0, 0, mk.r * 0.96, 1, '#0c0204', 0.3, 2);
      rellena(cc, ap, 0, 0, mk.r, 0.3 + 0.7 * u, '#e0142a', 0.25 + 0.35 * u, 2);
      aro(cc, ap, 0, 0, mk.r, borde, 0.85 + 0.15 * u, final ? 3 : 2, 0, 0, F1 - TAU, F0);
      // los dientes de brasa del borde, que se cierran hacia él
      for (let i = 0; i < 16; i++) { const an = (i / 16) * TAU, l = 0.25 + 0.55 * u, x0 = Math.cos(an) * mk.r, y0 = Math.sin(an) * mk.r; trazo(cc, ap, x0, y0, x0 - Math.cos(an) * l, y0 - Math.sin(an) * l, late ? '#ffffff' : '#ffb090', 0.6 + 0.4 * u, 2); }
    });
    pegar(c, aP, L, mk.x, mk.y, 1);
    return;
  }
  aro(c, aP, mk.x, mk.y, mk.r, borde, 0.95, final ? 3 : 2, 0, 0, F0, F1);
}
function vena(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  if (a.t < mk.ini - 0.02) return;
  const k = cl((a.t - mk.ini) / Math.max(0.2, mk.cae - mk.ini)), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0, s = Math.floor(sem(mk.x, mk.y) * 4);
  if (grabando(c)) { // (la vena que se abre: la tierra se raja, la sangre de brasa corre hacia adentro y el fuego asoma, `llamasOz`)
    materia('brasas', mk.x, mk.y, 0, mk.r, 0, TAU, 0.6 + 0.35 * k, 0.3 + 0.7 * k, s * 0.25 + 0.07); const f = filoDe(a), [lc, lf] = lateDe(f); disco(mk.x, mk.y, mk.r * (0.3 + 0.7 * k), late ? (f < 1 ? '#f0301c' : '#ff9a80') : '#c80e1a', 0.26 + 0.30 * k);
    curva(mk.x, mk.y, mk.r, late ? lc : ARO_OZ, (0.75 + 0.25 * k) * (late ? 0.85 * lf : f), final ? 3 : 2); curva(mk.x, mk.y, mk.r * (1.5 - 0.5 * k), '#ff7a4c', (0.3 + 0.3 * k) * f, 1.8, t * 0.6, 7); return;
  }
  // horneada por escalón del aviso y por cara (cuatro): solo el aro que gira se pinta en cada cuadro
  const q = Math.round(k * 8), L = hornear('vena' + q + '|' + s + (late ? 'L' : '') + (final ? 'F' : ''), mk.r + 0.3, (cc, ap) => {
    const u = q / 8;
    rellena(cc, ap, 0, 0, mk.r, 1, '#0c0204', 0.6 + 0.2 * u, 2);
    rellena(cc, ap, 0, 0, mk.r * 0.96, 1, '#0c0204', 0.3, 2);
    rellena(cc, ap, 0, 0, mk.r, 0.3 + 0.7 * u, '#ff2a3a', 0.28 + 0.35 * u, 2);
    grietas(cc, ap, 0, 0, 5, mk.r * (0.4 + 0.55 * u), s * 0.25, late ? '#ffffff' : calorCol(0.35 + 0.6 * u), 0.7 + 0.3 * u, u > 0.7 ? 3 : 2);
    aro(cc, ap, 0, 0, mk.r, late ? '#ffffff' : '#ffb0a8', 0.75 + 0.25 * u, final ? 3 : 2);
  });
  pegar(c, aP, L, mk.x, mk.y, 1);
  aro(c, aP, mk.x, mk.y, mk.r * (1.5 - 0.5 * k), '#ffd0c8', 0.3 + 0.4 * k, 2, t * 0.6, 7);
}
/** El cauce de cada vena hasta él: no va derecho, serpentea. Da el punto a la altura u (0 en la vena, 1 en él) y su largo. */
function cauce(m: { x: number; y: number }, mk: Marca): [(u: number) => [number, number], number] {
  const dx = m.x - mk.x, dy = m.y - mk.y, L = Math.hypot(dx, dy) || 1, s = sem(mk.y, mk.x) * 6;
  return [(u) => { const w = (Math.sin(u * L * 1.5 + s) * 0.24 + Math.sin(u * L * 3.7 + s * 2) * 0.10) * Math.sin(u * Math.PI); return [mk.x + dx * u - (dy / L) * w, mk.y + dy * u + (dx / L) * w]; }, L];
}
/** Las hebras de brasa que vuelan sobre cada cauce y se le meten en el pecho (en dos partes: las que vienen de atrás de él y las que vienen de adelante). `z` puntos de alto son z / 16 casillas hacia atrás en cada eje. */
function hebras(m: Monstruo, a: Ataque, t: number, delante: boolean) {
  const k = cl(a.t / a.aviso);
  for (const mk of a.marcas) {
    if (mk.est !== 'vena' || a.t < mk.ini + 0.2 || mk.x + mk.y > m.x + m.y !== delante) continue; const [ca, L] = cauce(m, mk), s0 = Math.floor(sem(mk.x, mk.y) * 997), n = Math.max(2, Math.round(L * (E.tactil ? 0.5 : 0.75))), ent = cl((a.t - mk.ini - 0.2) / 0.4);
    for (let i = 0; i < n; i++) {
      const h = semC(s0, i, 61), g = t * (0.9 + 1.5 * k) * (0.8 + 0.5 * h) / Math.max(1.5, L) + h * 7, u = g % 1, v = Math.floor(g), la = (semC(s0 + i, v, 62) - 0.5) * 0.7, lar = (0.55 + 0.5 * h) / L, al = Math.min(1, u * 7, (1 - u) * 2.6) * ent * (0.42 + 0.33 * k); if (al < 0.06) continue;
      const P = (w: number): [number, number] => { const q = cl(w), [x, y] = ca(q), f = Math.sin(q * Math.PI) * la, dx = (m.y - mk.y) / L, dy = (mk.x - m.x) / L, z = 9 * Math.sin(q * Math.PI) * (0.6 + 0.8 * h) + 78 * q ** 5; return [x + dx * f - z / 16, y + dy * f - z / 16]; }; let [ax, ay] = P(u);
      for (let q = 1; q <= 4; q++) { const [bx, by] = P(u - (lar * q) / 4); recta(ax, ay, bx, by, q === 1 ? '#fff0c8' : q === 2 ? '#ffa050' : q === 3 ? '#ff5a30' : '#a81c18', al * (1.15 - q * 0.22), 1.85 - q * 0.27); ax = bx; ay = by; }
    }
  }
}
/** Donde llama a un carcelero salen de la tierra tres cadenas que se estiran, se tuercen buscando de dónde agarrarse y al final caen de golpe: por ahí sube el que cuidaba el sello. El hierro sale al rojo de abajo y se va enfriando hacia la punta. */
function cadenasCarcelero(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1, cae = a.fase === 'aviso' ? 0 : cl((a.fase === 'accion' ? a.t : a.accion + a.t) / 0.34); if (cae >= 1) return; const [px, py] = aP(mk.x, mk.y), s0 = sem(mk.x, mk.y), P = 5.6;
  for (let i = 0; i < 3; i++) {
    const an = i * 2.094 + 0.6 + s0 * 3, bx = px + Math.cos(an) * 15, by = py + Math.sin(an) * 7.5, L = (58 + 18 * ((i * 0.53 + s0) % 1)) * Math.pow(cl(k * 1.5 - i * 0.14), 0.75), n = Math.floor(L / P); let X = bx, Y = by + 3; if (n < 1) continue;
    if (fuegoOz()) llamaDePie(c, 'fuego', bx, by + 3, 8, t, i * 5 + 2, cl(k * 3) * (1 - cae), 0.9);
    for (let q = 0; q < n; q++) {
      const u = q / 12, r = -Math.PI / 2 - Math.cos(an) * 0.30 * u + Math.sin(t * 5.2 + i * 2.1 - q * 0.42) * (0.10 + 0.55 * u) + cae * cae * (Math.cos(an) < 0 ? -1 : 1) * (0.5 + 1.6 * u), nx = X + Math.cos(r) * P, ny = Math.min(by + 5 + q * 0.3, Y + Math.sin(r) * P), mx = (X + nx) / 2, my = (Y + ny) / 2, rojo = cl(1 - q / 5.5) * (0.75 + 0.25 * Math.sin(t * 9 + i)); eslabon(c, mx, my, r, q % 2 === 1, 4);
      if (rojo > 0.05) { const m = c.globalCompositeOperation, a0 = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.fillStyle = '#ff4a10'; for (const [R, al] of [[2, 0.55], [4, 0.24], [6, 0.10]] as [number, number][]) { c.globalAlpha = a0 * al * rojo; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.fill(); } c.globalCompositeOperation = m; c.globalAlpha = a0; }
      X = nx; Y = ny;
    }
  }
}
/** Los hilos de brasa que corren de cada vena hacia él mientras bebe. */
function hilos(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, a: Ataque, t: number) {
  const k = cl(a.t / a.aviso);
  if (grabando(c)) { // (la vena que corre por el piso de cada boca hasta él, con la luz que se bebe a tirones. Las hebras que vuelan van aparte, `hebras`)
    for (const mk of a.marcas) { if (mk.est !== 'vena' || a.t < mk.ini) continue; const [q, L] = cauce(m, mk), nace = cl((a.t - mk.ini) / 0.45), s = sem(mk.x, mk.y) * 9, n = Math.max(6, Math.round(L * 2.2)), llega = 1 - 2.75 / L; let [ax, ay] = q(0);
      for (let i = 1; i <= n; i++) { const u = i / n; if (u > nace || u > llega) break; const [x, y] = q(u), lu = Math.pow(0.5 + 0.5 * Math.sin(u * L * 2.4 - t * (6 + 8 * k) + s), 3); recta(ax, ay, x, y, lu > 0.6 ? '#ffd8b0' : lu > 0.2 ? '#ff5a3c' : '#b81a20', (0.45 + 0.5 * k) * (0.6 + 0.4 * lu), 2 + 1.8 * lu * k); ax = x; ay = y; } }
    if (fuegoOz()) return;
  }
  for (const mk of a.marcas) {
    if (mk.est !== 'vena' || a.t < mk.ini) continue;
    const d = Math.hypot(m.x - mk.x, m.y - mk.y), n = Math.max(3, Math.round(d * 1.3));
    for (let i = 0; i < n; i++) {
      const u = ((i / n) + t * (0.6 + 0.8 * k)) % 1, x = mk.x + (m.x - mk.x) * u, y = mk.y + (m.y - mk.y) * u, [px, py] = aP(x, y), arco = Math.sin(u * Math.PI) * 14;
      c.save(); c.globalAlpha = (0.4 + 0.5 * k) * Math.sin(u * Math.PI); pt(c, px + 1, py + 1 - arco, 3, OSC); pt(c, px, py - arco, 3, u > 0.7 ? '#fff0c8' : '#ff3a4a'); c.restore();
    }
  }
}
function barraSed(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, a: Ataque, t: number) {
  const [px, py] = aP(m.x, m.y), esc = m.escala ?? 1, alto = sobre3d(m, esc, ((m as any).alto ?? 0) as number), k = cl(a.t / a.aviso), late = a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0;
  const w = 64, h = 7, x = Math.round(px - w / 2), y = Math.max(TOPE_BARRA(), Math.round(py - 104 * esc - alto));
  if (!(globalThis as any).__avisosDePuntos) { barraForja(c, px, y, k, TONOS.sangre, late, t); signoJefe(c, 'gota', px, y - 20, k, t); return; }
  c.save(); c.fillStyle = OSC; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#2a0608'; c.fillRect(x, y, w, h);
  c.fillStyle = late ? '#ffffff' : '#e0202e'; c.fillRect(x, y, Math.round(w * k), h); c.fillStyle = '#ffb0a0'; c.fillRect(x, y, Math.round(w * k), 2);
  for (let i = 1; i < 8; i++) { c.fillStyle = OSC; c.fillRect(x + Math.round((w * i) / 8), y, 1, h); }
  // una gota de brasa que crece sobre la barra (la sed)
  const rr = Math.round(3 + 5 * k), cy = y - 13;
  for (const [r2, col] of [[rr + 2, OSC], [rr, '#e0202e'], [Math.max(1, rr - 3), '#fff0c8']] as [number, string][]) { c.fillStyle = col; for (let yy = -r2; yy <= r2; yy++) { const ww = Math.round(Math.sqrt(Math.max(0, r2 * r2 - yy * yy)) * (yy < 0 ? 0.55 + 0.45 * (1 + yy / r2) : 1)); c.fillRect(Math.round(px) - ww, cy + yy, ww * 2 + 1, 1); } }
  c.restore();
}
/** Flechas a los pies del héroe que está en un sitio que va a quemar: tres cheurones blancos hacia el sitio a salvo más cercano. */
function flechas(c: CanvasRenderingContext2D, aP: AP, j: Juego, a: Ataque, t: number) {
  const h = j.heroe, q = salidaSed(j, a, h.x, h.y); if (!q) return;
  const an = Math.atan2(q[1] - h.y, q[0] - h.x), k = cl(a.t / a.aviso);
  for (let i = 0; i < 3; i++) {
    const s2 = 0.8 + i * 0.6 + ((t * 1.5) % 1) * 0.4, bx = h.x + Math.cos(an) * s2, by = h.y + Math.sin(an) * s2;
    if (grabando(c)) { flecha(bx, by, an, '#ffffff', (0.6 + 0.4 * k) * (1 - i * 0.2), 1.25); continue; }
    c.save(); c.globalAlpha = (0.6 + 0.4 * k) * (1 - i * 0.2);
    for (const [dx, dy, col] of [[1, 1, OSC], [0, 0, '#ffffff']] as [number, number, string][]) { c.fillStyle = col; for (let p = -4; p <= 4; p++) { const qx = bx + Math.cos(an) * (0.5 - Math.abs(p) * 0.12) - Math.sin(an) * p * 0.16, qy = by + Math.sin(an) * (0.5 - Math.abs(p) * 0.12) + Math.cos(an) * p * 0.16, [px, py] = aP(qx, qy); c.fillRect(Math.round(px) + dx - 2, Math.round(py) + dy - 2, 4, 4); } }
    c.restore();
  }
}

// ------------------------------------------------------------------ la costra
/** Una placa de la costra: sus renglones de puntos (x, y, ancho, en puntos del mundo contados desde la casilla 0,0), su medio, su azar, cuánto está apagada (0 a 1) y con qué escalón está pintada. */
interface PlacaC { r: Int16Array; f?: Path2D; x: number; y: number; az: number; k: number; e: number; x0: number; y0: number; x1: number; y1: number }
interface Costra { P: Map<number, PlacaC>; t: number; R: number; tm: number; z: unknown; /** dónde estaba él y hasta dónde llegaba la última vez que se buscaron placas nuevas */ b?: number[]; /** y la última vez que se recorrieron, con la caja que ocupaban (solo si ya estaban todas quietas) */ v?: number[] }
const COSTRAS = new WeakMap<object, Costra>(), PL = 0.72, TW = 512, TH = 512; let hojaC: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; tr: (string | CanvasPattern)[] } | null = null;
const costoC = { ms: 0, n: 0, max: 0, pint: 0 }; (globalThis as any).__costraMs = () => { const q = { ms: costoC.n ? costoC.ms / costoC.n : 0, max: costoC.max, n: costoC.n, pint: costoC.n ? costoC.pint / costoC.n : 0 }; costoC.ms = costoC.n = costoC.max = costoC.pint = 0; return q; };
/** Los escalones de la costra: tramada en la orilla (Bayer de 4 x 4) y entera adentro. El color es el tope: se pega con 'darken', así la roca queda igual y la lava baja a rojo muerto. */
const APAGA: [number, number][] = [[0, 0], [6, 0.80], [11, 0.88], [16, 0.80], [16, 1]], TOPE_C = '64,27,18';
function hojaCostra() {
  if (hojaC) return hojaC; const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const c = cv.getContext('2d')!, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tr = APAGA.map(([n, a], i) => { const col = `rgba(${TOPE_C},${a})`; if (!n || n > 15) return col; if (!(globalThis as any).__avisosDePuntos) return `rgba(${TOPE_C},${[0, 0.30, 0.56, 0.80, 1][i]})`; const p = document.createElement('canvas'); p.width = p.height = 4; const q = p.getContext('2d')!; q.fillStyle = col; for (let i = 0; i < 16; i++) if (B[i]! < n) q.fillRect(i & 3, i >> 2, 1, 1); return c.createPattern(p, 'repeat') ?? col; });
  return (hojaC = { cv, c, tr });
}
const semC = (i: number, j: number, k: number) => { let h = Math.imul(i + 4099, 374761393) ^ Math.imul(j + 7919, 668265263) ^ Math.imul(k + 31, 974634777); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Arma la placa (i, j): una celda partida con el canto roto. Solo donde hay piso. (De a dos puntos a lo ancho, con distancias al cuadrado y contra los vecinos que la pueden cortar, del más cercano al más lejano: se arman una o dos por cuadro cuando él anda.) */
function placaC(j0: Juego, i: number, j: number): PlacaC {
  const z = j0.zona as unknown as { tw: number; W: number; H: number; pisos: unknown[]; bloq: Uint8Array }, S = (a: number, b: number): [number, number] => [(a + 0.5 + (semC(a, b, 1) - 0.5) * 0.8) * PL, (b + 0.5 + (semC(a, b, 2) - 0.5) * 0.8) * PL], [mx, my] = S(i, j), sx = Math.round((mx - my) * 16), sy = Math.round((mx + my) * 8), W: [number, number, number][] = [];
  for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (a || b) { const [vx, vy] = S(i + a, j + b), d = (vx - mx) ** 2 + (vy - my) ** 2; if (d < 4.4) W.push([vx, vy, d]); } W.sort((p, q) => p[2] - q[2]); const n = W.length, V = new Float64Array(n * 2); for (let u = 0; u < n; u++) { V[u * 2] = W[u]![0]; V[u * 2 + 1] = W[u]![1]; }
  const r: number[] = [], xa = (sx - 28) & ~1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let y = sy - 14; y <= sy + 14; y++) { let ini = 1e9; for (let x = xa; x <= xa + 58; x += 2) { let si = false; if (x < xa + 58) { const wx = ((x + 0.5) / 16 + y / 8) / 2, wy = (y / 8 - (x + 0.5) / 16) / 2, ex = wx - mx, ey = wy - my, q = ex * ex + ey * ey; if (q < 1.1) { const d = Math.sqrt(q) + (semC(x >> 1, y, 5) - 0.5) * 0.09, d2 = d > 0 ? d * d : 0; si = d < 1; if (si) for (let u = 0; u < n; u++) { const fx = wx - V[u * 2]!, fy = wy - V[u * 2 + 1]!; if (fx * fx + fy * fy < d2) { si = false; break; } } if (si) { const X = Math.floor(wx), Y = Math.floor(wy); si = X >= 0 && Y >= 0 && X < z.W && Y < z.H && !!z.pisos[Math.floor(Y / 5) * z.tw + Math.floor(X / 5)] && z.bloq[Y * z.W + X] !== 2; } } }
      if (si && ini > 1e8) ini = x; else if (!si && ini < 1e8) { r.push(ini, y, x - ini); x0 = Math.min(x0, ini); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); ini = 1e9; } } }
  return { r: Int16Array.from(r), x: mx, y: my, az: semC(i, j, 3), k: 0, e: 0, x0, y0, x1, y1 };
}
/** Pinta una placa en la hoja, que da la vuelta (512 x 512): el piso no se corre con él, cada placa vive en su sitio. Al apagarse se suma encima (`mas`), al volver a arder se borra primero. */
function pintaC(c: CanvasRenderingContext2D, p: PlacaC, tr: (string | CanvasPattern)[], mas: boolean) {
  let f = p.f; if (!f) { f = p.f = new Path2D(); const r = p.r; for (let i = 0; i < r.length; i += 3) f.rect(r[i]!, r[i + 1]!, r[i + 2]!, 1); }
  for (let v = Math.floor(p.y0 / TH); v <= Math.floor((p.y1 - 1) / TH); v++) for (let u = Math.floor(p.x0 / TW); u <= Math.floor((p.x1 - 1) / TW); u++) { c.setTransform(1, 0, 0, 1, -u * TW, -v * TH); if (!mas) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(f); c.globalCompositeOperation = 'source-over'; } if (p.e) { c.fillStyle = tr[p.e]!; c.fill(f); } }
}
/** La isla de lava muerta, en puntos del mundo y contada desde sus pies: medio ancho, medio alto y cuánto queda corrida hacia arriba. Es alto (230 puntos de pantalla): lo que se ve detrás de su cuerpo es el piso de más atrás. */
const IX = 122, IY = 80, IC = 50, lejosC = (dx: number, dy: number, f: number) => Math.hypot(((dx - dy) * 16) / (IX * f), ((dx + dy) * 8 + IC * f) / (IY * f));
/** La costra: la Sed se bebe la lava que tiene debajo. Las placas se apagan a medida que se acerca y se vuelven a encender 1 a 2 s después de que pasa, y de la lava viva de afuera corren hilos de brasa hacia sus pies. Crece de fase en
 *  fase y al morir él la lava vuelve de afuera hacia adentro. Va debajo de todo lo que se esquiva (`sala`: no es un aviso). */
export function costraOzmaren(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  // (al morir él la Herida se cierra: los labios se juntan, la brasa del fondo se apaga y queda la cicatriz)
  if (m.muerto && e.pozoK > 0.3 && !(globalThis as any).__avisosDePuntos) out.push({ prof: -1e6 + m.x + m.y - 0.5, sala: true, solo: true, draw: () => { const tm = COSTRAS.get(m)?.tm ?? 0, u = cl((tm - 0.35) / 1.5); heridaViva(c, aP, e.pozo[0], e.pozo[1], u > 0 ? Math.max(0.10, 0.96 * (1 - u * u * (3 - 2 * u))) : 1, !!e.d.blanco, t, 1 - cl((tm - 0.5) / 1.7)); } });
  if ((globalThis as any).__costraVieja) return; out.push({ prof: -1e6 + m.x + m.y - 0.55, sala: true, draw: () => {
    const t0 = performance.now(); let q = COSTRAS.get(m); if (!q || q.z !== j.zona) { q = { P: new Map(), t, R: 0, tm: 0, z: j.zona }; COSTRAS.set(m, q); const h = hojaCostra(); h.c.setTransform(1, 0, 0, 1, 0, 0); h.c.clearRect(0, 0, TW, TH); }
    const dt = cl(t - q.t, 0, 0.1); q.t = t; const H = hojaCostra(); if (m.muerto) q.tm += dt; else q.tm = 0; const bebe = e.at?.def.id === 'sed' && e.at.fase === 'aviso' ? cl(e.at.t / e.at.aviso) : 0, R0 = e.fase >= 2 ? 1.18 : 1 + 0.05 * e.fase, Rm = m.muerto ? R0 * (1 - cl((q.tm - 0.7) / 1.5)) : R0 + 0.22 * bebe; q.R += (Rm - q.R) * (1 - Math.exp(-dt * (m.muerto ? 14 : 2.4))); const R = q.R, movio = (o: number[] | undefined, d: number, dR: number) => !o || Math.abs(m.x - o[0]!) + Math.abs(m.y - o[1]!) > d || Math.abs(R - o[2]!) > dR;
    // las que se apagan, las que vuelven a arder
    if (R > 0.08 && !m.muerto && movio(q.b, 0.10, 0.012)) { q.b = [m.x, m.y, R]; const a0 = ((IX + 14) * R) / 16, y0 = (-(IC + IY + 8) * R) / 8, y1 = ((IY - IC + 8) * R) / 8, i0 = Math.floor((m.x + (y0 - a0) / 2) / PL), i1 = Math.floor((m.x + (y1 + a0) / 2) / PL), j0 = Math.floor((m.y + (y0 - a0) / 2) / PL), j1 = Math.floor((m.y + (y1 + a0) / 2) / PL); for (let a = i0; a <= i1; a++) for (let b = j0; b <= j1; b++) { const id = (a + 2048) * 4096 + b + 2048; if (q.P.has(id) || lejosC((a + 0.5) * PL - m.x, (b + 0.5) * PL - m.y, R) > 1.16) continue; q.P.set(id, placaC(j, a, b)); } }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, pint = 0, quietas = true; if (q.v && !movio(q.v, 1e-3, 5e-4)) [, , , x0, y0, x1, y1] = q.v as [number, number, number, number, number, number, number]; else { for (const [id, p] of q.P) { const n = R > 0.04 ? lejosC(p.x - m.x, p.y - m.y, R) : 9, me = cl((1 + (p.az - 0.5) * 0.24 - n) / 0.20); p.k = me > p.k ? Math.min(me, p.k + dt / 0.45) : Math.max(me, p.k - dt / (1.0 + 0.7 * p.az)); if (p.k !== me) quietas = false; const es = Math.round(p.k * 4); if (es !== p.e && p.r.length) { const mas = es > p.e && !!(globalThis as any).__avisosDePuntos; p.e = es; pintaC(H.c, p, H.tr, mas); pint++; } if (p.k <= 0 && n > 1.4) { q.P.delete(id); continue; } if (p.e && p.r.length) { x0 = Math.min(x0, p.x0); y0 = Math.min(y0, p.y0); x1 = Math.max(x1, p.x1); y1 = Math.max(y1, p.y1); } } q.v = quietas ? [m.x, m.y, R, x0, y0, x1, y1] : undefined; }
    const [px, py] = aP(m.x, m.y), ox = Math.round(px - (m.x - m.y) * 16), oy = Math.round(py - (m.x + m.y) * 8); if (x1 - x0 > TW) x0 = x1 - TW; if (y1 - y0 > TH) y0 = y1 - TH;
    const pega = () => { for (let y = y0; y < y1; ) { const Y = ((y % TH) + TH) % TH, h = Math.min(y1 - y, TH - Y); for (let x = x0; x < x1; ) { const X = ((x % TW) + TW) % TW, w = Math.min(x1 - x, TW - X); c.drawImage(H.cv, X, Y, w, h, ox + x, oy + y, w, h); x += w; } y += h; } };
    if (x1 > x0) { c.save(); c.globalCompositeOperation = 'darken'; pega(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.42; pega(); c.restore(); }
    // los hilos: salen de la lava viva de afuera y corren hacia sus pies
    if (R > 0.4 && !m.muerto) { const n = 26, v = 0.30 + 0.40 * bebe; for (let i = 0; i < n; i++) { const g = t * v * (0.8 + 0.4 * semC(i, 3, 7)) + i * 0.618, vu = Math.floor(g), u = g - vu, an = TAU * semC(i, vu, 8), sen = Math.sin(an), cs = Math.cos(an), al = Math.min(1, u * 6, (1 - u) * 5); if (al < 0.15) continue; for (let s = 7; s >= 0; s--) { const w = Math.max(0, u - s * 0.011), q2 = 1.16 * (1 - Math.pow(w, 1.35)), on = 5 * Math.sin(q2 * 9 + i * 1.7) * q2, X = px + cs * IX * R * q2 - sen * on, Y = py - IC * R * q2 + sen * IY * R * q2 + cs * on * 0.5; c.fillStyle = s === 0 ? (al > 0.5 ? '#ffd090' : '#d87030') : s < 3 ? (al > 0.5 ? '#ff8428' : '#b04410') : s < 6 ? '#c43c0c' : '#6a1a08'; c.fillRect(Math.round(X), Math.round(Y), 2, 1); } } }
    const ms = performance.now() - t0; costoC.ms += ms; costoC.n++; costoC.pint += pint; costoC.max = Math.max(costoC.max, ms);
  } });
}
/** El fuego de sus ataques, cada llama en su lugar del orden (la que está detrás de un cuerpo queda detrás): lo que arde en el piso que bebe y en los rescoldos, las lenguas del aliento, las rajas abiertas, las venas y lo que él se bebe. */
function llamasOz(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  if (!fuegoOz()) return; const a = e.at, blanco = !!e.d.blanco, el: ElFx = 'fuego', tel = E.tactil, k = calorDe(e); HX = j.heroe.x; HY = j.heroe.y;
  // la Herida: lenguas que asoman del fondo
  if (e.pozoK > 0.5 && hojaHerida()) { const [hx, hy] = e.pozo, n = tel ? 3 : 5; for (let i = 0; i < n; i++) { const s = -1.8 + (3.6 * i) / (n - 1) + 0.25 * Math.sin(i * 4.1), q = 0.10 + 0.16 * Math.sin(i * 2.3), S = Math.SQRT1_2; arde(out, c, aP, el, hx + S * (s + q), hy + S * (q - s), 7.5 + 2.5 * latidoH(t), t, i * 7 + 3, cl((e.pozoK - 0.5) * 2) * (0.55 + 0.45 * Math.sin(t * 1.3 + i * 2.6)), 0.85); } }
  // el piso que bebe: el fuego asoma por el borde y crece hasta que revienta
  if (k && k.c > 0.4) { const n = tel ? 6 : 8, q = cl((k.c - 0.4) / 0.6); for (let i = 0; i < n; i++) { const an = (i / n) * TAU + 0.5, rr = R_BEBE * (0.86 + 0.10 * ((i * 0.618) % 1)); arde(out, c, aP, k.c > 0.85 ? 'vela' : el, k.ax + Math.cos(an) * rr, k.ay + Math.sin(an) * rr, 7 + 3.5 * q, t, i * 5 + 2, 0.2 + 0.8 * q * (0.7 + 0.3 * Math.sin(t * 7 + i * 2)), 0.5 + 0.5 * q); } }
  const sed = !!a && a.def.id === 'sed' && a.fase === 'aviso';
  if (!sed) for (const r of rescoldosDe(e)) { const s = sem(r.x, r.y), v = cl(r.t / 0.3) * (r.dur < 1e8 ? cl((r.dur + 0.6 - r.t) / 1.2) : 1), n = tel ? 2 : 4; for (let i = 0; i < n; i++) { const an = i * 2.4 + s * 6, rr = r.r * (0.2 + 0.6 * ((i * 0.37 + s) % 1)); arde(out, c, aP, el, r.x + Math.cos(an) * rr, r.y + Math.sin(an) * rr, 7 + 4.5 * ((i * 0.53 + s) % 1), t, i * 5 + Math.floor(s * 31), v); } }
  if (!a || a.fase === 'ir') return;
  const tt = a.fase === 'aviso' ? a.t : a.fase === 'accion' ? a.aviso + a.t : a.aviso + a.accion + a.t;
  for (const mk of a.marcas) {
    if (mk.est === 'aliento_oz' && a.fase === 'accion') { // las lenguas ruedan del pie de él hacia afuera, y detrás queda el piso en llamas
      const a0 = mk.a0 as number, a1 = mk.a1 as number, r0 = (mk.r0 as number) ?? 0.8, u = cl(1 - (a.t - a.accion + 0.25) / 0.25), sube = cl(a.t / 0.22), n = tel ? 12 : 20, f = blanco ? 'vela' : 'fuego';
      for (let i = 0; i < n; i++) { const v = (i * 0.27 + t * 1.9) % 1, an = a0 + (0.06 + 0.88 * ((i * 0.61) % 1)) * (a1 - a0), rr = r0 + v * (mk.r - r0) * sube, x = mk.x + Math.cos(an) * rr, y = mk.y + Math.sin(an) * rr, z = 5 + 16 * (1 - v) * (1 - v), R = 5 + 8 * Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62); out.push({ prof: x + y + 0.1, solo: true, draw: () => { const [px, py] = aP(x, y); bolaEn(c, f, px, py - z, Math.cos(an), Math.sin(an), R, t + i * 0.13, u * Math.min(1, v * 7, (1 - v) * 5) * tapaHeroe(x, y)); } }); }
      const n2 = tel ? 8 : 13; for (let i = 0; i < n2; i++) { const v = 0.22 + 0.76 * ((i * 0.618) % 1), an = a0 + (0.04 + 0.92 * ((i * 0.381 + 0.2) % 1)) * (a1 - a0), rr = r0 + v * (mk.r - r0); if (v > sube + 0.05) continue; arde(out, c, aP, f, mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr, 12 + 14 * v, t, i * 7 + 1, u * (0.75 + 0.25 * Math.sin(t * 9 + i))); }
    } else if (mk.est === 'grieta' && mk.hecho) { // el fuego sale de la raja 1 s
      const u = cl(1 - (tt - mk.cae) / 1.0), an = mk.ang as number, s0 = 2.3 * 0.55, sd = sem(mk.x + an, mk.y), w = mk.w as number; if (u <= 0) continue; const L = rajaDe(sd, s0, mk.r, w), S0 = Math.floor(sd * 997);
      for (let i = 1; i < L.length; i++) { const [sa, qa] = L[i - 1]!, [sb, qb] = L[i]!; for (let n = 0; n < (tel ? 1 : 2); n++) { const h = semC(S0, i * 2 + n, 51), v = semC(S0, i * 2 + n, 52), f = n ? h : 0.5 * h, s2 = sa + (sb - sa) * f, q = qa + (qb - qa) * f + (v - 0.5) * 0.16, lej = s2 / mk.r, nace = cl((tt - mk.cae) / 0.12 - lej * 0.6); arde(out, c, aP, blanco || !n ? 'vela' : 'fuego', mk.x + Math.cos(an) * s2 - Math.sin(an) * q, mk.y + Math.sin(an) * s2 + Math.cos(an) * q, (n ? 6 + 5 * v : 11 + 12 * v * v) * (1.15 - 0.45 * lej), t + v, S0 + i * 11 + n * 3, cl(u * 1.5 - 0.5 * h) * nace * (0.75 + 0.25 * Math.sin(t * 11 + h * 9)), 0.75 + 0.25 * u); } }
    } else if (sed && mk.est === 'vena' && a.t >= mk.ini) { // el fuego asoma por la vena y se le va hacia él
      const q = cl((a.t - mk.ini) / Math.max(0.2, mk.cae - mk.ini)), s = sem(mk.x, mk.y), n = tel ? 2 : 4; for (let i = 0; i < n; i++) { const an = i * 2.3 + s * 6, h = (i * 0.53 + s) % 1, rr = i ? mk.r * (0.42 + 0.30 * h) : 0.12; arde(out, c, aP, i ? el : 'vela', mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr, i ? 7.5 + 3.5 * h : 11 + 10 * q, t + h, i * 7 + Math.floor(s * 29), cl(q * 2.2 - i * 0.18) * (i ? 0.45 + 0.55 * Math.sin(t * (2.2 + h) + i * 2.6) : 0.85 + 0.15 * Math.sin(t * 6)), 0.95); }
    }
  }
}
/** Todo lo de Ozmaren que va en el orden del mundo (lo llama itemsJefes). */
export function itemsOzmaren(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  const suelo = -1e6 + m.x + m.y, a = e.at, blanco = !!e.d.blanco;
  const sedYa = !!a && a.def.id === 'sed' && a.fase === 'aviso';
  hojaHerida(); // (se baja al empezar la pelea: cuando la Herida se abre ya está)
  costraOzmaren(c, j, aP, t, m, e, out); llamasOz(c, j, aP, t, m, e, out);
  // (`sala`: el rescoldo no se pinta sobre el cuerpo salvo cuando la Sed lo va a beber. Todos en un solo item: con el pincel de la tarjeta cada item es una hoja aparte. Mientras la Sed bebe, encima de cada uno va su vena)
  const rs = rescoldosDe(e); if (rs.length) out.push({ prof: suelo - 0.3, sala: !sedYa, draw: () => { if (sedYa && grabando(c) && fuegoOz()) return; for (const r of rs) rescoldoDib(c, aP, r, t, blanco); } });
  out.push({ prof: suelo - 0.2, draw: () => calorPiso(c, aP, e, t), heroe: true });
  if (!a || a.fase === 'ir') return;
  for (const mk of a.marcas) {
    if (mk.est === 'llamada_herida' && !(globalThis as any).__avisosDePuntos) { out.push({ prof: mk.x + mk.y + 0.3, solo: true, draw: () => cadenasCarcelero(c, aP, mk, a, t) }); continue; }
    if (mk.est === 'aliento_oz' && (a.fase === 'aviso' || a.fase === 'accion')) out.push({ prof: suelo + 0.1, draw: () => conoAliento(c, aP, mk, a, t) });
    else if (mk.est === 'martillo' && !mk.hecho && a.fase === 'aviso') { out.push({ prof: suelo + 0.1, draw: () => selloMartillo(c, aP, mk, a, t, 'atras') }); out.push({ prof: m.x + m.y + 0.65, draw: () => selloMartillo(c, aP, mk, a, t, 'frente') }); }
    else if (mk.est === 'grieta') out.push({ prof: suelo + 0.12, draw: () => grietaDib(c, aP, mk, a, t) });
    else if (a.def.id === 'sed' && a.fase === 'aviso') {
      if (mk.est === 'boca') { out.push({ prof: suelo + 0.1, draw: () => boca(c, aP, mk, a, t, 'atras') }); out.push({ prof: m.x + m.y + 0.65, draw: () => { if (grabando(c)) hebras(m, a, t, true); boca(c, aP, mk, a, t, 'frente'); } }); }
      else if (mk.est === 'vena') out.push({ prof: suelo + 0.11, draw: () => vena(c, aP, mk, a, t) });
    }
  }
  if (a.def.id === 'sed' && a.fase !== 'aviso') { // (lo que reventó: el piso queda al rojo vivo hasta donde quemó y se enfría)
    const u = cl(1 - (a.fase === 'accion' ? a.t : a.accion + a.t) / 0.95); if (u > 0) out.push({ prof: suelo + 0.1, draw: () => { if (!grabando(c)) return; for (const mk of a.marcas) { materia('brasas', mk.x, mk.y, 0, mk.r * 1.02, 0, TAU, 0.95 * cl(u * 1.8), u, sem(mk.x, mk.y)); disco(mk.x, mk.y, mk.r, '#ff4a18', 0.6 * u * u); } } });
  }
  if (a.def.id === 'sed' && a.fase === 'aviso') {
    out.push({ prof: suelo + 0.13, draw: () => hilos(c, aP, m, a, t) }); out.push({ prof: suelo + 0.135, draw: () => { if (grabando(c)) hebras(m, a, t, false); } });
    out.push({ prof: m.x + m.y + 0.72, draw: () => barraSed(c, aP, m, a, t) });
    if (quemaSed(a, j.heroe.x, j.heroe.y, 0.15)) out.push({ prof: j.heroe.x + j.heroe.y + 0.6, draw: () => flechas(c, aP, j, a, t) });
  }
  void SED_AVISO;
}

type Luz = { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean };
/** Las luces de Ozmaren: el piso que se calienta, los rescoldos, el chorro, el martillo y la Sed que bebe. */
export function lucesOzmaren(j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, L: Luz[]) {
  const k = calorDe(e);
  if (k && k.c > 0.15) { const [x, y] = aP(k.ax, k.ay); L.push({ id: 'ozCalor', x, y, h: 6, r: 50 + 50 * k.c, c: [255, 70 + Math.round(120 * k.c), 50 + Math.round(90 * k.c)], k: 0.15 + 0.5 * k.c, sinSombra: true }); }
  let i = 0;
  for (const r of rescoldosDe(e)) { if (i++ > 8) break; const [x, y] = aP(r.x, r.y); L.push({ id: 'ozResc' + r.x.toFixed(1) + r.y.toFixed(1), x, y, h: 6, r: 70, c: [255, 50, 45], k: 0.35 * cl(r.t / 0.3), sinSombra: true }); }
  const a = e.at; if (!a || (a.fase !== 'aviso' && a.fase !== 'accion')) return;
  const q = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1;
  for (const mk of a.marcas) {
    if (mk.est === 'aliento_oz') { const an = ((mk.a0 as number) + (mk.a1 as number)) / 2; for (let n = 0; n < 3; n++) { const rr = 1.8 + n * 1.8, [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); L.push({ id: 'ozAl' + n, x, y, h: 10, r: 100, c: [255, 80, 60], k: a.fase === 'accion' ? 0.75 : 0.15 + 0.3 * q, sinSombra: true }); } }
    else if (mk.est === 'martillo' && !mk.hecho) { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'ozMart', x, y, h: 8, r: 110, c: [255, 70, 60], k: 0.3 + 0.4 * q, sinSombra: true }); }
    else if ((mk.est === 'boca' || mk.est === 'vena') && !mk.hecho && a.t >= mk.ini) { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'ozSed' + mk.x.toFixed(1) + mk.y.toFixed(1), x, y, h: 8, r: mk.r * 34 + 30, c: [255, 45, 55], k: 0.3 + 0.45 * q, sinSombra: true }); }
  }
}
