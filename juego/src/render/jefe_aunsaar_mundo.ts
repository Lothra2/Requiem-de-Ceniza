// Lo que se ve de la pelea de Aun-Saar (juego/jefe_aunsaar.ts): la copa de oro sobre su cabeza que se llena con lo que te sangra (y la barra
// fina que dice cuánto le falta para rebosar), el trago, el dios saciado, la gloria del piso desde la fase 2 (oro reseco con sus grietas
// rectas, las mismas que se apagan cuando cae en la película), los halos que salen rodando y vuelven, el dedo de oro que baja, y la Escalera
// que cae en caracol (losas de oro que bajan de afuera hacia el héroe). Oro, blanco y la sangre que sube a la copa: no la brasa de siempre.
// Todo a puntos enteros con canto oscuro, en el orden del mundo, como render/jefes_mundo.ts (que lo llama). Lo quieto (la gloria, cada
// sello) va horneado una vez y se pega. `__avisosViejos` lo apaga con todo lo demás.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Ataque, Marca } from '../juego/jefes';
import { aro, rellena, pt } from './jefes_mundo';
import { curva, disco, flecha, franja, grabando, materia, recta } from './marcas3';
import { llamaDePie, llamasListas } from './llamas';
import { calizOro } from './bulto';
import { ctx as ctxUI, E, W } from '../nucleo/lienzo';
import { estadoDe } from '../juego/jefes';
import { copaDe, saciado, haloS, R_HALO, R_ESPIRAL, type Halo } from '../juego/jefe_aunsaar';
import { itemsAunVivo, cimaAun, aunDe } from './aun_escena';
import { aunListo } from './aun_vivo';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; heroe?: boolean; sala?: boolean }
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const OSC = '#0a0604';
const ORO = '#ffd860', ORO2 = '#c89a30', ORO3 = '#7a5418', BLANCO = '#fff6d8', SANGRE = '#c8101a';

function trazo(c: CanvasRenderingContext2D, aP: AP, x0: number, y0: number, x1: number, y1: number, col: string, a: number, g = 2) {
  if (grabando(c)) { recta(x0, y0, x1, y1, col, a, g, g > 2); return; }
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 9)); c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, cc] of [[1, 1, OSC], [0, 0, col]] as [number, number, string][]) for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = aP(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); c.fillStyle = cc; c.fillRect(Math.round(x) + dx, Math.round(y) + dy, g, g); }
  c.restore();
}
function cheuron(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, an: number, col: string, a: number) {
  if (grabando(c)) { flecha(x, y, an, col, a); return; }
  c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, color] of [[1, 1, OSC], [0, 0, col]] as [number, number, string][]) {
    c.fillStyle = color;
    for (let i = -3; i <= 3; i++) { const bx = x + Math.cos(an) * (0.45 - Math.abs(i) * 0.14) - Math.sin(an) * i * 0.2, by = y + Math.sin(an) * (0.45 - Math.abs(i) * 0.14) + Math.cos(an) * i * 0.2; const [px, py] = aP(bx, by); c.fillRect(Math.round(px) + dx - 1, Math.round(py) + dy - 1, 3, 3); }
  }
  c.restore();
}
const HORNO = new Map<string, { cv: HTMLCanvasElement; ox: number; oy: number }>();
function hornear(clave: string, r: number, pinta: (c: CanvasRenderingContext2D, aP: AP) => void) {
  let L = HORNO.get(clave); if (L) return L;
  if (HORNO.size > 120) HORNO.clear();
  const w = Math.ceil(r * 22.6) * 2 + 28, h = Math.ceil(r * 11.3) * 2 + 28, ox = Math.round(w / 2), oy = Math.round(h / 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!;
  const aP: AP = (x, y) => [ox + (x - y) * 16, oy + (x + y) * 8];
  pinta(c, aP); L = { cv, ox, oy }; HORNO.set(clave, L); return L;
}
function pegar(c: CanvasRenderingContext2D, aP: AP, L: { cv: HTMLCanvasElement; ox: number; oy: number }, x: number, y: number, a: number) {
  const [px, py] = aP(x, y); c.save(); c.globalAlpha = cl(a); c.drawImage(L.cv, Math.round(px - L.ox), Math.round(py - L.oy)); c.restore();
}
function cima(o: any, py: number, reserva: number): number { const cv = cimaAun(o); if (cv !== null) return Math.round(py - cv); const dc = o.__dibCuerpo; return dc ? Math.round(dc.py - (dc.alto ?? dc.q.ay * dc.esc)) : Math.round(py - reserva); }

// ------------------------------------------------------------------ la gloria del piso (fase 2 en adelante)
export function gloriaSala(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const [cx, cy] = e.pozo, k = e.pozoK, tarde = !!e.d.nombre;
  if (grabando(c)) { // (el oro reseco del piso: se abre en rayos rectos por donde sale la luz, y en la última fase sangra)
    const v = 0.80 + 0.20 * Math.sin(t * 1.6); disco(cx, cy, 4.2 * k, ORO3, 0.80 * k); disco(cx, cy, 3.0 * k, ORO2, 0.42 * k); disco(cx, cy, 1.4 * k, ORO, 0.26 * k * v); if (tarde) materia('sangre', cx, cy, 0, 1.25 * k, 0, TAU, 0.85 * k, 0.6 + 0.4 * v);
    for (let i = 0; i < 14; i++) { const an = (i / 14) * TAU + (i % 2) * 0.13, largo = (2.4 + (i % 3) * 0.8) * k, x = Math.cos(an), y = Math.sin(an), l = 0.55 + 0.45 * Math.sin(t * 2.1 + i * 1.9), r2 = largo * 0.6, a2 = an + (i % 2 ? 0.35 : -0.35); recta(cx + x * 0.5, cy + y * 0.5, cx + x * largo, cy + y * largo, tarde ? '#ff8a50' : '#ffd684', (0.30 + 0.34 * l) * k, 1.8); recta(cx + x * r2, cy + y * r2, cx + Math.cos(a2) * (r2 + 0.9 * k), cy + Math.sin(a2) * (r2 + 0.9 * k), tarde ? '#c83a2a' : ORO, (0.28 + 0.3 * l) * k, 1.5); }
    curva(cx, cy, 4.2 * k, ORO2, 0.85 * k, 3, t * 0.05, 9); curva(cx, cy, 3.2 * k, ORO, 0.4 * k, 1.6, -t * 0.08, 24); return;
  }
  const L = hornear('gloria' + (tarde ? 1 : 0), 4.6, (cc, ap) => {
    // oro reseco: placas que se despegan, y las grietas rectas que salen del medio (las de la película cuando cae)
    rellena(cc, ap, 0, 0, 4.2, 1, ORO3, 0.55, 2);
    rellena(cc, ap, 0, 0, 3.4, 1, ORO2, 0.35, 2);
    rellena(cc, ap, 0, 0, 2.0, 1, ORO, 0.25, 2);
    for (let i = 0; i < 14; i++) {
      const an = (i / 14) * TAU + (i % 2) * 0.13, largo = 2.4 + (i % 3) * 0.8;
      trazo(cc, ap, Math.cos(an) * 0.5, Math.sin(an) * 0.5, Math.cos(an) * largo, Math.sin(an) * largo, tarde ? '#ff9a60' : BLANCO, 0.85, 2);
      const r2 = largo * 0.6, a2 = an + (i % 2 ? 0.35 : -0.35); trazo(cc, ap, Math.cos(an) * r2, Math.sin(an) * r2, Math.cos(a2) * (r2 + 0.9), Math.sin(a2) * (r2 + 0.9), tarde ? '#c83a2a' : ORO, 0.75, 2);
    }
    aro(cc, ap, 0, 0, 4.2, ORO2, 0.8, 3, 0, 9);
  });
  pegar(c, aP, L, cx, cy, k * (0.75 + 0.15 * Math.sin(t * 1.6)));
  // la luz que respira por las grietas
  for (let i = 0; i < 10; i++) { const u = (t * 0.5 + i * 0.1) % 1, an = (i / 10) * TAU * 1.4, rr = 0.6 + u * 3.2, [x, y] = aP(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); c.save(); c.globalAlpha = k * Math.sin(u * Math.PI) * 0.8; pt(c, x, y, 3, tarde ? '#ffb070' : BLANCO); c.restore(); }
}

// ------------------------------------------------------------------ la copa sobre la cabeza
/** La copa de oro de pixel (cáliz: boca, cuenco, nudo, tallo y pie), con la sangre hasta `lleno` y ladeada `ladeo` (para beber). */
function caliz(c: CanvasRenderingContext2D, x: number, y: number, lleno: number, ladeo: number, brilla: number, t: number) {
  if (!(globalThis as any).__avisosDePuntos) { calizOro(c, x, y, lleno, ladeo, brilla, t); return; }
  const filas: [number, number][] = [[11, 0], [11, 2], [10, 4], [10, 6], [9, 8], [8, 10], [6, 12], [3, 14], [2, 16], [2, 18], [4, 20], [6, 22], [8, 24]];
  const sh = (yy: number) => Math.round(ladeo * (24 - yy) * 0.25);
  // el canto oscuro y el oro
  for (const [w, yy] of filas) { c.fillStyle = OSC; c.fillRect(Math.round(x - w - 1) + sh(yy), Math.round(y - 24 + yy) - 1, w * 2 + 2, 4); }
  for (const [w, yy] of filas) { c.fillStyle = yy < 13 ? ORO2 : ORO; c.fillRect(Math.round(x - w) + sh(yy), Math.round(y - 24 + yy), w * 2, 2); c.fillStyle = BLANCO; c.fillRect(Math.round(x - w) + sh(yy), Math.round(y - 24 + yy), 2, 2); }
  // la sangre adentro del cuenco (de abajo arriba hasta `lleno`)
  const alto = 12, n = Math.round(alto * cl(lleno));
  for (let yy = 12 - n; yy < 12; yy += 2) { const w = (filas.find((f) => f[1] >= yy)?.[0] ?? 6) - 2; c.fillStyle = yy === 12 - n ? '#ff5a4a' : SANGRE; c.fillRect(Math.round(x - w) + sh(yy), Math.round(y - 24 + yy + 1), w * 2, 2); }
  if (lleno >= 1) for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i * 0.5) % 1; pt(c, x + 10 + sh(0), y - 24 + u * 16, 2, SANGRE); }
  if (brilla > 0) { c.save(); c.globalAlpha = brilla; for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + t * 1.5; pt(c, x + Math.cos(an) * 16, y - 14 + Math.sin(an) * 8, 2, BLANCO); } c.restore(); }
}
function copaCabeza(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, e: Estado, t: number) {
  // (sobre la cabeza; si la cabeza queda arriba de la pantalla, la copa baja hasta el borde: siempre se ve)
  const [px, py] = aP(m.x, m.y), y0 = Math.max(46, cima(m, py, 150) - 8), k = copaDe(e), a = e.at, bebe = a && a.def.id === 'trago';
  const ladeo = bebe ? (a!.fase === 'aviso' ? cl(a!.t / a!.aviso) * 1.6 : 1.6) : 0;
  // (el cuerpo vivo lleva su copa en una mano, con la sangre que sube: solo va la barra fina, debajo de ella)
  const vi = aunListo() ? aunDe(m) : null, sc = vi?.A.sitio.copa; if (!vi) caliz(c, px, y0, k, ladeo, saciado(e) > 0 ? 0.8 : k >= 0.85 ? 0.6 : 0, t);
  // la barra fina de lo que le falta para rebosar (con la marca del borde)
  const w = vi ? 34 : 46, x = Math.round((vi && sc ? px + sc[0] - sc[1] : px) - w / 2), y = vi && sc ? Math.round(py - 1.2247 * sc[2] + 0.5 * (sc[0] + sc[1]) + 25) : y0 + 4;
  c.fillStyle = OSC; c.fillRect(x - 2, y - 1, w + 4, 6); c.fillStyle = '#2a0a08'; c.fillRect(x, y, w, 4);
  c.fillStyle = k >= 0.85 && Math.floor(t * 8) % 2 === 0 ? '#ff8a70' : SANGRE; c.fillRect(x, y, Math.round(w * cl(k)), 4); c.fillStyle = '#ff6a5a'; c.fillRect(x, y, Math.round(w * cl(k)), 1);
  if (bebe && a!.fase === 'aviso') {
    // el trago: la barra de oro del aviso (no se corta: es lo que pasa cuando le dejas llenar la copa)
    const kk = cl(a!.t / a!.aviso); c.fillStyle = OSC; c.fillRect(x - 2, y + 6, w + 4, 6); c.fillStyle = '#2a2008'; c.fillRect(x, y + 7, w, 4); c.fillStyle = ORO; c.fillRect(x, y + 7, Math.round(w * kk), 4);
  }
}
/** La copa también junto a la barra del jefe (en la interfaz, a la derecha del dintel): con el dios tan alto, su cabeza suele quedar fuera
 *  de la pantalla y lo central de la pelea tiene que leerse siempre. Una línea en juego_ui.ts. `__avisosViejos` la apaga. */
export function copaAunUI(j: Juego, rect: [number, number, number, number] | null | undefined) {
  if ((globalThis as any).__avisosViejos || !rect) return;
  const m = (j as any).kitM as Monstruo | undefined; if (!m || m.muerto || !j.monstruos.includes(m) || m.def.id !== 'aun_saar') return;
  const e = estadoDe(m); if (!e) return;
  const t = performance.now() / 1000, k = copaDe(e), a = e.at, bebe = a && a.def.id === 'trago', [x, y, w] = rect;
  // (en PC a la derecha del dintel; en el táctil ahí van los botones de arriba: debajo del dintel, en su punta derecha)
  // (en pelea la fila de arriba del teléfono se recoge: si al lado del dintel hay sitio, va ahí; debajo le caía encima a la frase del dios)
  const h = rect[3], tac = !!E.tactil, bajo = tac && x + w + 64 > W - 96;
  ctxUI.save(); ctxUI.translate(Math.round(bajo ? x + w - 16 : tac ? x + w + 32 : x + w + 18), Math.round(bajo ? y + h + 2 : tac ? y + h / 2 - 20 : y + 2)); ctxUI.scale(tac ? 1.2 : 1.5, tac ? 1.2 : 1.5);
  caliz(ctxUI, 0, 26, k, bebe ? 1.2 : 0, saciado(e) > 0 ? 0.9 : k >= 0.85 ? 0.7 : 0, t);
  ctxUI.restore();
}
/** Saciado: un aro de oro que late a los pies y lenguas de luz que le suben. */
function saciadoDib(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, e: Estado, t: number) {
  const s = saciado(e); if (s <= 0) return;
  const k = cl(Math.min(s / 0.6, 1)), [px, py] = aP(m.x, m.y), top = cima(m, py, 150), h = py - top;
  aro(c, aP, m.x, m.y, 1.8 + 0.15 * Math.sin(t * 6), ORO, 0.7 * k, 3, t * 0.7, 8);
  if (!(globalThis as any).__avisosDePuntos && llamasListas()) { for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.3, r3 = 1.35 + 0.25 * (i % 2), [qx, qy] = aP(m.x + Math.cos(an) * r3, m.y + Math.sin(an) * r3); llamaDePie(c, 'luz', qx, qy + 2, 15 + (i * 5) % 9, t, i * 3 + 2, k, 0.85); } return; }
  c.save();
  for (let i = 0; i < 18; i++) { const u = (t * 1.3 + i * 0.137) % 1, lado = (i % 2 ? 1 : -1) * (8 + ((i * 7) % 16)), x = px + lado + Math.sin(t * 5 + i) * 2, y = py - u * h * 0.9; c.globalAlpha = 0.8 * k * (1 - u); pt(c, x + 1, y + 1, 3, OSC); pt(c, x, y, 3, u < 0.4 ? BLANCO : ORO); }
  c.restore();
}

// ------------------------------------------------------------------ los halos
/** Un halo de pie rodando: el aro de oro visto de canto (más alto que ancho), sus rayos que giran y su sombra en el piso. */
function haloRueda(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, giro: number, a: number) {
  const [px, py] = aP(x, y); c.save(); c.globalAlpha = cl(a);
  rellena(c, aP, x, y, 0.55, 1, '#000000', 0.35, 2);
  const R = 21, cxp = px, cyp = py - 24;
  for (const [g, col] of [[6, OSC], [3, ORO]] as [number, string][]) for (let i = 0; i < 40; i++) { const an = (i / 40) * TAU, qx = cxp + Math.cos(an) * R * 0.45, qy = cyp + Math.sin(an) * R; c.fillStyle = col; c.fillRect(Math.round(qx) - g / 2, Math.round(qy) - g / 2, g, g); }
  for (let i = 0; i < 6; i++) { const an = giro + (i / 6) * TAU; for (let s = 0.2; s < 1; s += 0.2) { const qx = cxp + Math.cos(an) * R * 0.45 * s, qy = cyp + Math.sin(an) * R * s; pt(c, qx, qy, 2, i % 2 ? BLANCO : ORO2); } }
  pt(c, cxp - 3, cyp - R + 2, 3, BLANCO);
  c.restore();
}
function halos(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, hl: Halo | undefined, t: number) {
  const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), w = mk.w as number;
  const k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1, late = a.fase === 'aviso' && a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0;
  // el camino de ida y vuelta: dos cantos de oro punteados, el tope donde da la vuelta y cheurones que van y vuelven
  const al = a.fase === 'aviso' ? 0.6 + 0.4 * k : 0.4;
  // la franja por donde rueda (tramada de oro oscuro) y sus dos cantos firmes
  const gl = grabando(c), borde = late ? '#ffffff' : ORO; if (gl) { const an = mk.ang as number; franja(mk.x, mk.y, an, 0.8, mk.r, w, ORO3, a.fase === 'aviso' ? 0.55 + 0.3 * k : 0.4); franja(mk.x, mk.y, an, 0.8, 0.8 + (mk.r - 0.8) * k, w * 0.92, ORO2, a.fase === 'aviso' ? 0.35 + 0.45 * k : 0.3); for (const q of [-w, w]) recta(mk.x + ux * 0.8 - uy * q, mk.y + uy * 0.8 + ux * q, mk.x + ux * mk.r - uy * q, mk.y + uy * mk.r + ux * q, borde, al, 3, true); }
  else { c.save(); c.globalAlpha = (a.fase === 'aviso' ? 0.2 + 0.3 * k : 0.15); c.fillStyle = ORO2;
  for (let s = 0.8; s <= mk.r; s += 0.3) for (let q = -w; q <= w; q += 0.28) { const [x, y] = aP(mk.x + ux * s - uy * q, mk.y + uy * s + ux * q); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; c.fillRect(Math.round(x), Math.round(y), 2, 2); }
  c.restore();
  for (const q of [-w, w]) { c.save(); c.globalAlpha = al; for (let s = 0.8; s <= mk.r; s += 0.3) { const [x, y] = aP(mk.x + ux * s - uy * q, mk.y + uy * s + ux * q); pt(c, x + 1, y + 1, 3, OSC); pt(c, x, y, 3, late ? '#ffffff' : ORO); } c.restore(); } }
  trazo(c, aP, mk.x + ux * mk.r - uy * w, mk.y + uy * mk.r + ux * w, mk.x + ux * mk.r + uy * w, mk.y + uy * mk.r - ux * w, late ? '#ffffff' : BLANCO, al, 3);
  if (a.fase === 'aviso') for (let i = 0; i < 3; i++) { const s = 1.2 + ((i / 3 + t * 0.9) % 1) * (mk.r - 1.6); cheuron(c, aP, mk.x + ux * s, mk.y + uy * s, (mk.ang as number) + (i === 1 ? Math.PI : 0), late ? '#ffffff' : BLANCO, 0.5 + 0.45 * k); }
  if (aunListo()) return; // (con el cuerpo vivo la corona gira en su cabeza y sus arcos salen rodando de verdad: itemsAunVivo)
  if (a.fase === 'accion' && hl) { const [s, va] = haloS(hl, a.t); haloRueda(c, aP, mk.x + ux * s, mk.y + uy * s, t * (va ? 9 : -9), 1); }
  else if (a.fase === 'aviso') haloRueda(c, aP, mk.x + ux * 0.9, mk.y + uy * 0.9, t * 3, 0.4 + 0.6 * k);
}

// ------------------------------------------------------------------ el dedo de oro
function dedo(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const tt = a.fase === 'aviso' ? a.t : a.aviso + a.t, k = cl(tt / mk.cae), fin = tt > mk.cae - 0.32, late = fin && Math.floor(t * 18) % 2 === 0;
  if (grabando(c)) { disco(mk.x, mk.y, mk.r, OSC, 0.55 + 0.25 * k); disco(mk.x, mk.y, mk.r * (0.3 + 0.7 * k), ORO, 0.35 + 0.55 * k); curva(mk.x, mk.y, mk.r, late ? '#ffffff' : BLANCO, 0.8 + 0.2 * k, fin ? 3 : 2); curva(mk.x, mk.y, mk.r * 0.66, ORO, 0.4 + 0.4 * k, 2, t * 0.5, 9); curva(mk.x, mk.y, mk.r * (0.12 + 0.88 * (1 - k)), BLANCO, 0.25 + 0.5 * k, 2); return; }
  const q = Math.round(k * 6), L = hornear('dedo' + q + (late ? 'L' : '') + (fin ? 'F' : ''), mk.r + 0.4, (cc, ap) => {
    const u = q / 6;
    rellena(cc, ap, 0, 0, mk.r, 1, OSC, 0.5 + 0.2 * u, 2);
    rellena(cc, ap, 0, 0, mk.r, 0.3 + 0.7 * u, ORO, 0.22 + 0.4 * u, 2);
    aro(cc, ap, 0, 0, mk.r, late ? '#ffffff' : BLANCO, 0.8 + 0.2 * u, fin ? 3 : 2);
    aro(cc, ap, 0, 0, mk.r * 0.66, ORO, 0.4 + 0.4 * u, 2, 0, 9);
  });
  pegar(c, aP, L, mk.x, mk.y, 1);
  // la luz que baja (una columna que se angosta hasta tocar el piso)
  if (k > 0.45 && !aunListo()) { const [x, y] = aP(mk.x, mk.y), u = cl((k - 0.45) / 0.55), w = Math.round(14 - 8 * u); c.save(); c.globalAlpha = 0.25 + 0.5 * u; for (let yy = 0; yy < 220; yy += 4) { c.fillStyle = yy % 8 ? ORO : BLANCO; c.fillRect(Math.round(x - w / 2), Math.round(y - 220 * u + yy * u - 4), w, 2); } c.restore(); }
}

// ------------------------------------------------------------------ la Escalera que cae
function losa(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number, sigue: boolean) {
  const tt = a.fase === 'aviso' ? a.t : a.aviso + a.t; if (tt < mk.ini - 0.02 || mk.hecho) return;
  const k = cl((tt - mk.ini) / Math.max(0.2, mk.cae - mk.ini)), fin = tt > mk.cae - 0.3, late = fin && Math.floor(t * 18) % 2 === 0;
  const r = mk.r, P = (u: number, v: number) => aP(mk.x + u * r, mk.y + v * r);
  if (grabando(c)) { // (la sombra de la losa que viene: se cierra y se enciende por los cantos)
    franja(mk.x - r, mk.y, 0, 0, 2 * r, r, OSC, 0.62 + 0.36 * k); franja(mk.x - r * k, mk.y, 0, 0, 2 * r * k, r * k, ORO, 0.25 + 0.5 * k); const e4: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]]; for (let i = 0; i < 4; i++) recta(mk.x + e4[i]![0] * r, mk.y + e4[i]![1] * r, mk.x + e4[i + 1]![0] * r, mk.y + e4[i + 1]![1] * r, late ? '#ffffff' : sigue ? BLANCO : ORO, 0.7 + 0.3 * k, fin || sigue ? 3 : 2, true); return;
  }
  // la sombra de la losa (un rombo de piso) que se oscurece, con el canto blanco al final; la que cae ya, más viva
  const q = Math.round(k * 5), L = hornear('losa' + q + (late ? 'L' : '') + (fin ? 'F' : '') + (sigue ? 'S' : ''), r + 0.4, (cc, ap) => {
    const u = q / 5;
    for (let yy = -r; yy <= r; yy += 0.12) for (let xx = -r; xx <= r; xx += 0.12) { const [x, y] = ap(xx, yy); if (((Math.round(x) >> 1) + (Math.round(y) >> 1)) & 1) continue; cc.fillStyle = OSC; cc.globalAlpha = 0.5 + 0.35 * u; cc.fillRect(Math.round(x), Math.round(y), 2, 2); }
    cc.globalAlpha = 1;
    const esq: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) trazo(cc, ap, esq[i]![0] * r, esq[i]![1] * r, esq[i + 1]![0] * r, esq[i + 1]![1] * r, late ? '#ffffff' : sigue ? BLANCO : ORO, 0.7 + 0.3 * u, fin || sigue ? 3 : 2);
  });
  pegar(c, aP, L, mk.x, mk.y, 1);
  // la losa que baja en el último tramo
  if (tt > mk.cae - 0.38 && !aunListo()) {
    const u = cl((tt - (mk.cae - 0.38)) / 0.38), dy = (1 - u) * (1 - u) * 200;
    c.save();
    const pts = [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)];
    for (let row = 0; row < 3; row++) {
      c.beginPath(); for (let i = 0; i < 4; i++) { const [x, y] = pts[i]!; if (i) c.lineTo(Math.round(x), Math.round(y - dy - 8 + row * 4)); else c.moveTo(Math.round(x), Math.round(y - dy - 8 + row * 4)); }
      c.closePath(); c.fillStyle = row === 0 ? ORO : row === 1 ? ORO2 : ORO3; c.fill();
    }
    c.strokeStyle = OSC; c.lineWidth = 2; c.stroke();
    c.restore();
  }
}

/** Todo lo de Aun-Saar que va en el orden del mundo (lo llama itemsJefes). */
export function itemsAunSaar(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  const suelo = -1e6 + m.x + m.y, a = e.at;
  if (e.pozoK > 0) out.push({ prof: suelo - 0.6, sala: true, draw: () => gloriaSala(c, aP, e, t) });
  out.push({ prof: m.x + m.y + 0.66, draw: () => saciadoDib(c, aP, m, e, t) });
  out.push({ prof: m.x + m.y + 0.73, draw: () => copaCabeza(c, aP, m, e, t) });
  if (a && a.fase !== 'ir') itemsAunVivo(c, aP, t, m, a, a.fase === 'aviso' ? a.t : a.fase === 'accion' ? a.aviso + a.t : a.aviso + a.accion + a.t, out);
  if (!a || a.fase === 'ir' || a.fase === 'recupera') return;
  if (a.def.id === 'halos') { const hs = a.d.hs as Halo[]; a.marcas.forEach((mk, i) => out.push({ prof: suelo + 0.1, draw: () => halos(c, aP, mk, a, hs?.[i], t) })); }
  if (a.def.id === 'dedo') for (const mk of a.marcas) if (!mk.hecho) out.push({ prof: suelo + 0.1, draw: () => dedo(c, aP, mk, a, t) });
  if (a.def.id === 'escalera') {
    const tt = a.fase === 'aviso' ? a.t : a.aviso + a.t, sig = a.marcas.filter((q) => !q.hecho).sort((p, q) => p.cae - q.cae)[0];
    for (const mk of a.marcas) out.push({ prof: suelo + 0.1, draw: () => losa(c, aP, mk, a, t, mk === sig && tt > a.aviso - 0.6) });
  }
  void R_HALO; void R_ESPIRAL;
}

type Luz = { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean };
/** Las luces de Aun-Saar: la copa (más roja cuanto más llena), el saciado, los halos, el dedo y las losas. */
export function lucesAunSaar(j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, L: Luz[]) {
  const [px, py] = aP(m.x, m.y), k = copaDe(e);
  const vi = aunListo() ? aunDe(m) : null, sc = vi?.A.sitio.copa;
  L.push({ id: 'auCopa', x: sc ? px + sc[0] - sc[1] : px, y: sc ? py - 1.2247 * sc[2] + 0.5 * (sc[0] + sc[1]) : py - 140, h: 60, ...(sc ? { r: 60 + 40 * k, k: 0.14 + 0.16 * k } : { r: 90 + 60 * k, k: 0.25 + 0.35 * k }), c: [255, Math.round(200 - 140 * k), Math.round(120 - 80 * k)], sinSombra: true });
  if (saciado(e) > 0) L.push({ id: 'auSaciado', x: px, y: py - 40, h: 40, r: 170, c: [255, 215, 120], k: 0.6, sinSombra: true });
  const a = e.at; if (!a || (a.fase !== 'aviso' && a.fase !== 'accion')) return;
  const q = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1;
  if (a.def.id === 'halos' && a.fase === 'accion') (a.d.hs as Halo[]).forEach((hl, i) => { const [s] = haloS(hl, a.t), [x, y] = aP((a.d.ox as number) + Math.cos(hl.ang) * s, (a.d.oy as number) + Math.sin(hl.ang) * s); L.push({ id: 'auHalo' + i, x, y, h: 18, r: 80, c: [255, 220, 130], k: 0.7, sinSombra: true }); });
  for (const mk of a.marcas) {
    if (mk.hecho) continue;
    if (mk.est === 'oro') { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'auDedo' + mk.x.toFixed(1) + mk.y.toFixed(1), x, y, h: 10, r: 110, c: [255, 220, 130], k: 0.3 + 0.5 * q, sinSombra: true }); }
  }
  if (a.def.id === 'escalera') { const [x, y] = aP(a.d.cx as number, a.d.cy as number); L.push({ id: 'auEsc', x, y, h: 20, r: 200, c: [255, 210, 120], k: 0.25 + 0.35 * q, sinSombra: true }); }
}
