// Lo que se ve de la pelea de la Madre Ciénaga (juego/jefe_madre.ts): los anillos del tambor (el golpe que viene encendido, los que
// siguen apagados con sus marcas), los huevos de barro con su tiempo y la señal de pisarlos, el barro que vuela y cae, la boca de la
// nana con sus dientes que se cierran y los hilos que tiran del héroe, el tambor de Yhuantl en el medio de la sala y el charco de barro.
// Todo a puntos enteros con canto oscuro, en el orden del mundo, como render/jefes_mundo.ts (que lo llama). `__avisosViejos` lo apaga.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Ataque, Marca, Hijo } from '../juego/jefes';
import { aro, rellena, pt } from './jefes_mundo';
import { curva, disco, flecha, grabando, materia, recta, region } from './marcas3';
import { huevoBarro, pegote } from './bulto';
import { ANILLO, SOLO_ANILLOS, SOLO_AVISO, ENTRE_GOLPES, huevosDe } from '../juego/jefe_madre';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void }
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Un anillo tramado en el piso (de r0 a r casillas), una de cada dos celdas. */
function anilloTramado(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r0: number, r: number, col: string, a: number, paso = 2, fase = 0) {
  if (grabando(c)) { region(cx, cy, r0, r, 0, TAU, col, a); return; }
  c.save(); c.globalAlpha = cl(a); c.fillStyle = col;
  const [ox, oy] = aP(cx, cy), rx = r * 22.6, ry = r * 11.3, ix = r0 * 22.6, iy = r0 * 11.3;
  for (let y = -Math.ceil(ry); y <= ry; y += paso) {
    const w = Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) * rx, wi = r0 > 0 && Math.abs(y) < iy ? Math.sqrt(Math.max(0, 1 - (y / iy) ** 2)) * ix : -1;
    for (let x = -Math.ceil(w); x <= w; x += paso) {
      if (Math.abs(x) < wi) continue;
      if (((x / paso + y / paso + fase) & 1) !== 0) continue;
      c.fillRect(Math.round(ox + x), Math.round(oy + y), paso, paso);
    }
  }
  c.restore();
}
/** Las marcas del golpe (1, 2 o 3 golpecitos de tambor: rombos de pixel) en el canto de adelante del anillo, para que se lea cuál viene. */
function cuenta(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, n: number, col: string, a: number) {
  if (grabando(c)) { for (let i = 0; i < n; i++) { const q = ((i - (n - 1) / 2) * 13) / 32; disco(x + q, y - q, 0.21, '#0a0402', a); disco(x + q, y - q, 0.15, col, a); curva(x + q, y - q, 0.20, col, a, 2); } return; }
  const [px, py] = aP(x, y); c.save(); c.globalAlpha = cl(a);
  for (let i = 0; i < n; i++) { const qx = Math.round(px + (i - (n - 1) / 2) * 11); for (const [dx, dy, cc, g] of [[1, 1, '#0a0605', 7], [0, 0, col, 7]] as [number, number, string, number][]) { c.fillStyle = cc; c.fillRect(qx - 3 + dx, py - 3 + dy, g, g); } c.fillStyle = '#0a0605'; c.fillRect(qx - 1, py - 1, 2, 2); }
  c.restore();
}

/** Los anillos del tambor (los de ella o los del tambor de la sala): el que golpea ahora encendido, los que siguen apenas marcados. */
function anillosTambor(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, an: { i: number; cae: number; golpe: number; hecho?: boolean }[], tt: number, t: number, sala = false) {
  const prox = an.filter((q) => !q.hecho).reduce((m, q) => Math.min(m, q.golpe), 99);
  for (const q of an) {
    const r0 = q.i * ANILLO, r = (q.i + 1) * ANILLO, mid = (r0 + r) / 2;
    if (q.hecho) {
      const u = cl((tt - q.cae) / 0.45); if (u >= 1) continue;
      anilloTramado(c, aP, cx, cy, r0, r, '#3a2010', 0.55 * (1 - u), 2);
      aro(c, aP, cx, cy, r0 + (r - r0) * u, '#e0a060', 0.8 * (1 - u), 3);
      continue;
    }
    const falta = q.cae - tt, ahora = q.golpe === prox, k = ahora ? cl(1 - falta / 1.3) : 0;
    if (ahora) {
      // el que golpea ahora: barro rojo oscuro que se llena, cantos de cuero tenso que laten al ritmo y un aro que se cierra sobre el anillo
      const late = falta < 0.3 && Math.floor(t * 16) % 2 === 0;
      anilloTramado(c, aP, cx, cy, r0, r, '#0c0604', 0.35 + 0.25 * k, 2, 1);
      anilloTramado(c, aP, cx, cy, r0, r, sala ? '#ff9a70' : '#f0c070', 0.3 + 0.4 * k, 2, Math.floor(t * 4));
      aro(c, aP, cx, cy, r, late ? '#ffffff' : sala ? '#ffb090' : '#ffd890', 0.8 + 0.2 * k, 3);
      if (r0 > 0) aro(c, aP, cx, cy, r0, late ? '#ffffff' : sala ? '#ffb090' : '#ffd890', 0.8 + 0.2 * k, 3);
      const cierra = r + (1 - k) * 1.6; aro(c, aP, cx, cy, Math.max(mid, cierra), '#ffd080', 0.25 + 0.4 * k, 2, t * 0.4, 9);
      for (let s = 0; s < 3; s++) { const an2 = Math.PI / 4 + (s - 1) * 0.5 / Math.max(1, mid); cuenta(c, aP, cx + Math.cos(an2) * mid, cy + Math.sin(an2) * mid, q.golpe + 1, late ? '#ffffff' : '#ffd890', 0.95); }
    } else {
      // los que siguen: solo el canto a trazos y su número, para leer el orden
      aro(c, aP, cx, cy, r, '#e0b070', 0.6, 2, 0, 7);
      if (r0 > 0) aro(c, aP, cx, cy, r0, '#e0b070', 0.6, 2, 0, 7);
      cuenta(c, aP, cx + Math.cos(Math.PI / 4) * mid, cy + Math.sin(Math.PI / 4) * mid, q.golpe + 1, '#c89060', 0.6);
    }
  }
}

/** El barro (o el huevo) que vuela de su boca al sello y cae: una masa de pixel en parábola en el último tramo del aviso. */
function vuela(c: CanvasRenderingContext2D, aP: AP, ox: number, oy: number, x: number, y: number, u: number, col: string, oscuro: string, tam = 7) {
  const [ax, ay] = aP(ox, oy), [bx, by] = aP(x, y), px = ax + (bx - ax) * u, py = ay + (by - ay) * u - 70 - Math.sin(u * Math.PI) * 90 + u * 70;
  if (!(globalThis as any).__avisosDePuntos) { pegote(c, px, py, tam * 0.85, u * 3 + ox, bx - ax, by - ay - Math.cos(u * Math.PI) * 90 * Math.PI + 70, oscuro === '#2a2a10' ? 1 : 0); return; }
  for (let i = 4; i >= 1; i--) { const v = Math.max(0, u - i * 0.05), qx = ax + (bx - ax) * v, qy = ay + (by - ay) * v - 70 - Math.sin(v * Math.PI) * 90 + v * 70; pt(c, qx, qy, 3, oscuro); }
  pt(c, px - tam / 2 + 1, py - tam / 2 + 1, tam, '#0a0605'); pt(c, px - tam / 2, py - tam / 2, tam, col); pt(c, px - tam / 2 + 1, py - tam / 2 + 1, 2, '#e8e0a0');
}

/** El sello del barro que cae: una mancha que crece con su canto de lodo y el borde que se enciende al final (pega poco: sin borde blanco). */
function selloBarro(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tAv: number, aviso: number, t: number, m: Monstruo) {
  const k = cl((tAv - mk.ini) / Math.max(0.2, mk.cae - mk.ini)); if (tAv < mk.ini) return;
  // (sobre el piso de carne roja del Vientre: lodo oscuro abajo y la trama verde amarilla encima, cantos firmes)
  if (grabando(c)) { materia('sombra', mk.x, mk.y, 0, mk.r, 0, TAU, 0.35 + 0.35 * k, 0); disco(mk.x, mk.y, mk.r * Math.max(0.3, k), '#c8c840', 0.45 + 0.45 * k); curva(mk.x, mk.y, mk.r, tAv > aviso - 0.25 ? '#ffffc0' : '#e0e060', 0.75 + 0.25 * k, 3); if (tAv > aviso - 0.55) vuela(c, aP, mk.ox ?? m.x, mk.oy ?? m.y, mk.x, mk.y, cl((tAv - (aviso - 0.55)) / 0.55), '#7a7020', '#2a2408', 11); return; }
  rellena(c, aP, mk.x, mk.y, mk.r, 1, '#0c0a04', 0.35 + 0.25 * k, 2);
  rellena(c, aP, mk.x, mk.y, mk.r, Math.max(0.3, k), '#c8c840', 0.35 + 0.35 * k, 2);
  aro(c, aP, mk.x, mk.y, mk.r, tAv > aviso - 0.25 ? '#ffffc0' : '#e0e060', 0.75 + 0.25 * k, 3);
  for (let i = 0; i < 6; i++) { const an = (i / 6) * TAU + t * 0.6, [x, y] = aP(mk.x + Math.cos(an) * mk.r * 0.6, mk.y + Math.sin(an) * mk.r * 0.6); pt(c, x + 1, y + 1, 2, '#0a0605'); pt(c, x, y, 2, '#c8c060'); }
  if (tAv > aviso - 0.55) vuela(c, aP, mk.ox ?? m.x, mk.oy ?? m.y, mk.x, mk.y, cl((tAv - (aviso - 0.55)) / 0.55), '#7a7020', '#2a2408', 11);
}

/** La boca de la nana: un disco de carne oscura alrededor de ella con una corona de dientes que se cierran hacia adentro mientras canta y
 *  el borde blanco que late al final (es lo que más pega). Va en tres partes: lo de atrás en el piso (`atras`), la mitad de adelante del
 *  borde y sus dientes encima del cuerpo de ella (`frente`: si no, su cuerpo tapa justo lo que hay que leer) y los hilos de la nana con
 *  las flechas que dicen «sal» encima del héroe (`hilos`). */
function boca(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, j: Juego, t: number, parte: 'atras' | 'frente' | 'hilos') {
  const k = a.fase === 'aviso' ? cl(a.t / a.aviso) : 1, final = a.fase === 'aviso' && a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  const F0 = -Math.PI / 4, F1 = (3 * Math.PI) / 4; // (la mitad de adelante en pantalla: x + y crece)
  if (a.fase === 'accion') {
    if (parte === 'hilos') return;
    const u = cl(a.t / a.accion);
    if (parte === 'atras') rellena(c, aP, mk.x, mk.y, mk.r, 1, '#7a0a08', 0.6 * (1 - u), 2);
    aro(c, aP, mk.x, mk.y, mk.r * (1 - 0.6 * u), '#ffe0c0', 0.95 * (1 - u), 3, 0, 0, parte === 'frente' ? F0 : 0, parte === 'frente' ? F1 : Math.PI * 2);
    return;
  }
  const borde = late ? '#ffffff' : '#ff8a70', dientes = (a0: number, a1: number) => {
    for (let i = 0; i < 18; i++) {
      const an = (i / 18) * TAU + 0.11; if (an < a0 || an > a1) { const an2 = an - TAU; if (an2 < a0 || an2 > a1) continue; }
      const largo = 0.25 + 0.6 * k;
      if (grabando(c)) { const P = (u: number, d: number): [number, number] => { const rr = mk.r * (1 - u * largo * 0.42); return [mk.x + Math.cos(an + d) * rr, mk.y + Math.sin(an + d) * rr]; }, [x0, y0] = P(0, 0.05), [x1, y1] = P(0.55, 0.02), [x2, y2] = P(1, 0); recta(x0, y0, x1, y1, late ? '#ffffff' : '#d8c8a4', 0.95, 5); recta(x1, y1, x2, y2, late ? '#ffffff' : '#fff2d8', 0.95, 3); continue; }
      for (let q = 0; q < 5; q++) { const u = q / 4, rr = mk.r * (1 - u * largo * 0.42), ancho = (1 - u) * 0.09, [x, y] = aP(mk.x + Math.cos(an + ancho) * rr, mk.y + Math.sin(an + ancho) * rr); pt(c, x + 1, y + 1, 4, '#0a0605'); pt(c, x, y, q === 4 ? 2 : 4, late ? '#ffffff' : q < 2 ? '#e8dcc0' : '#fff6e0'); }
    }
  };
  if (parte === 'atras') {
    rellena(c, aP, mk.x, mk.y, mk.r, 1, '#5a0a10', 0.4 + 0.3 * k, 2);
    rellena(c, aP, mk.x, mk.y, mk.r, 0.55, '#120204', 0.35 + 0.3 * k, 2);
    aro(c, aP, mk.x, mk.y, mk.r, borde, 0.8 + 0.2 * k, final ? 3 : 2);
    dientes(F1 - TAU, F0);
    return;
  }
  if (parte === 'frente') {
    // encima del cuerpo: el borde de adelante bien firme, sus dientes y un segundo canto que se cierra (cuánto falta)
    aro(c, aP, mk.x, mk.y, mk.r, borde, 0.95, 3, 0, 0, F0, F1);
    aro(c, aP, mk.x, mk.y, mk.r + (1 - k) * 2.2, '#ffb0a0', 0.35 + 0.4 * k, 2, 0, 6, F0, F1);
    dientes(F0, F1);
    return;
  }
  // los hilos de la nana: tres trazos ondulados de notas que van del héroe a su boca (por ahí tira)
  const h = j.heroe, d = Math.hypot(h.x - mk.x, h.y - mk.y); if (d < 0.6) return;
  const ux = (mk.x - h.x) / d, uy = (mk.y - h.y) / d;
  if (grabando(c)) { // (tres cintas de canto que ondean del héroe a su boca, con la luz que corre hacia ella)
    for (let s = -1; s <= 1; s++) { let ax = 0, ay = 0; for (let i = 0; i <= 16; i++) { const u = i / 16, w = (Math.sin(u * 9 - t * 4 + s * 2) * 0.28 + s * 0.42 * (1 - u)) * (0.3 + 0.7 * Math.sin(u * Math.PI)), x = h.x + ux * d * u - uy * w - 1.1, y = h.y + uy * d * u + ux * w - 1.1; if (i) recta(ax, ay, x, y, s ? '#c8a8f0' : '#c8ff98', (0.25 + 0.6 * k) * Math.sin(u * Math.PI) * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(u * 12 - t * 10 + s), 2)), 2.4); ax = x; ay = y; } }
    for (let i = 0; i < 3; i++) { const s2 = 0.8 + i * 0.6 + ((t * 1.5) % 1) * 0.4; flecha(h.x - ux * s2, h.y - uy * s2, Math.atan2(-uy, -ux), '#ffffff', (0.55 + 0.45 * k) * (1 - i * 0.2), 1.25); }
    return;
  }
  for (let s = -1; s <= 1; s++) for (let i = 0; i < 10; i++) {
    const u = ((i / 10) + t * 0.55) % 1, w = Math.sin(u * 9 + t * 4 + s) * 0.25 + s * 0.4 * (1 - u), x = h.x + ux * d * u - uy * w, y = h.y + uy * d * u + ux * w, [px, py] = aP(x, y);
    c.save(); c.globalAlpha = (0.45 + 0.5 * k) * Math.sin(u * Math.PI); pt(c, px + 1, py - 18 + 1, 4, '#0a0605'); pt(c, px, py - 18, 4, i % 3 ? '#e8d0ff' : '#c8ff98'); pt(c, px + 3, py - 22, 1, '#0a0605'); c.fillStyle = '#0a0605'; c.fillRect(Math.round(px) + 3, Math.round(py) - 25, 1, 7); c.restore();
  }
  // las flechas que dicen «sal»: tres cheurones a los pies del héroe, en contra del tirón
  for (let i = 0; i < 3; i++) {
    const s2 = 0.8 + i * 0.6 + ((t * 1.5) % 1) * 0.4, bx = h.x - ux * s2, by = h.y - uy * s2, an = Math.atan2(-uy, -ux);
    c.save(); c.globalAlpha = (0.55 + 0.45 * k) * (1 - i * 0.2);
    for (const [dx, dy, col] of [[1, 1, '#0a0605'], [0, 0, '#ffffff']] as [number, number, string][]) { c.fillStyle = col; for (let q = -4; q <= 4; q++) { const qx = bx + Math.cos(an) * (0.5 - Math.abs(q) * 0.12) - Math.sin(an) * q * 0.16, qy = by + Math.sin(an) * (0.5 - Math.abs(q) * 0.12) + Math.cos(an) * q * 0.16, [px, py] = aP(qx, qy); c.fillRect(Math.round(px) + dx - 2, Math.round(py) + dy - 2, 4, 4); } }
    c.restore();
  }
}

/** Un huevo de barro en el piso: un saco ovalado de lodo con venas que late más rápido cuando le falta poco, el aro de su tiempo (de
 *  verde a rojo) y, encima, una flecha que baja (písalo). Roto: la cáscara aplastada. Nacido: el saco abierto. */
function huevo(c: CanvasRenderingContext2D, aP: AP, hv: { x: number; y: number; t: number; dur: number; roto?: number; nacio?: number }, t: number) {
  const [px, py] = aP(hv.x, hv.y);
  if (hv.roto !== undefined || hv.nacio !== undefined) {
    const u = cl((hv.roto ?? hv.nacio ?? 0) / 0.8), col = hv.roto !== undefined ? '#6a6a2a' : '#5a1a10';
    if (grabando(c)) { materia(hv.roto !== undefined ? 'barro' : 'sangre', hv.x, hv.y, 0, 0.55 + 0.5 * Math.sqrt(u), 0, TAU, 0.95 * (1 - u * u), 0.4); return; }
    rellena(c, aP, hv.x, hv.y, 0.8, 1, col, 0.6 * (1 - u), 2);
    for (let i = 0; i < 6; i++) { const an = i * 1.05, rr = 6 + u * 8; pt(c, px + Math.cos(an) * rr, py + Math.sin(an) * rr * 0.5 - 2, 3, hv.roto !== undefined ? '#8a8a40' : '#a03a20'); }
    return;
  }
  const k = cl(hv.t / hv.dur), late = 0.5 + 0.5 * Math.sin(t * (4 + k * 14)), w = Math.round(11 + 4 * k + late), h = Math.round(15 + 6 * k + late);
  if (grabando(c)) {
    materia('sombra', hv.x, hv.y, 0, 0.72, 0, TAU, 0.6, 0); const col = k < 0.5 ? '#a0d060' : k < 0.8 ? '#e0c040' : '#ff5030', al = huevoBarro(c, px, py, k, late, Math.abs(Math.sin(hv.x * 3.1 + hv.y * 7.7))), d = (al + 10 + ((t * 2) % 1) * 6) / 16;
    curva(hv.x, hv.y, 0.95, '#2a2a10', 0.8, 3); curva(hv.x, hv.y, 0.95, col, 1, 3, -Math.PI / 2, 0, 0, Math.max(0.05, TAU * k)); for (const s of [0, 0.42]) flecha(hv.x - d + s, hv.y - d + s, Math.PI / 4, '#f0ffb0', s ? 0.95 : 0.55, 0.9); return;
  }
  // la sombra y el saco
  c.save(); c.globalAlpha = 0.55; c.fillStyle = '#000'; for (let y = -3; y <= 3; y++) { const ww = Math.round(Math.sqrt(1 - (y / 3.5) ** 2) * (w + 3)); c.fillRect(px - ww, py + y, ww * 2, 1); } c.restore();
  for (const [pad, col] of [[1, '#0a0605'], [0, k > 0.7 && late > 0.6 ? '#7a3a1a' : '#4a4a1c']] as [number, string][]) { c.fillStyle = col; for (let y = -h - pad; y <= pad; y++) { const u = (y + h / 2) / (h / 2 + pad), ww = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * (w + pad)); c.fillRect(px - ww, py - h / 2 + y, ww * 2, 1); } }
  // venas y brillo
  for (let i = 0; i < 4; i++) for (let q = 0; q < 4; q++) pt(c, px - w + 2 + i * Math.round(w / 2) + Math.round(Math.sin(q + i) * 1.5), py - h + 3 + q * Math.round(h / 4), 1, k > 0.6 ? '#c83a20' : '#7a8a30');
  pt(c, px - Math.round(w / 2), py - h + 2, 2, '#c8c890');
  // el aro del tiempo: se llena de verde a rojo
  const col = k < 0.5 ? '#a0d060' : k < 0.8 ? '#e0c040' : '#ff5030';
  aro(c, aP, hv.x, hv.y, 0.95, '#2a2a10', 0.75, 3); aro(c, aP, hv.x, hv.y, 0.95, col, 1, 3, -Math.PI / 2, 0, 0, TAU * k);
  // la flecha que baja: písalo
  const by = py - h - 18 - Math.round(((t * 2) % 1) * 6);
  for (let q = 0; q < 6; q++) { pt(c, px - 7 + q + 1, by + q + 1, 3, '#0a0605'); pt(c, px + 5 - q + 1, by + q + 1, 3, '#0a0605'); pt(c, px - 7 + q, by + q, 3, '#f0ffb0'); pt(c, px + 5 - q, by + q, 3, '#f0ffb0'); }
}

/** El tambor de Yhuantl en el medio de la sala (desde la fase 2): el parche de cuero visto desde arriba, el aro de madera con el cordaje en
 *  zigzag y las manos de sangre; en la fase 3 el parche late solo y la sangre está fresca. */
export function tamborSala(c: CanvasRenderingContext2D, aP: AP, e: Estado, t: number) {
  const [cx, cy] = e.pozo, k = e.pozoK, R = 2.0 * k, tarde = e.fase >= 2, s = e.d.solo as { t: number } | undefined, golpe = s ? Math.max(0, 1 - Math.abs(s.t - SOLO_AVISO) / 0.15) : 0;
  const late = tarde ? 0.5 + 0.5 * Math.sin(t * 7.5) : 0;
  if (grabando(c)) { // (el parche de cuero tenso, el cordaje, las manos de sangre y el golpe que le corre)
    materia('sombra', cx, cy, 0, R * 1.34, 0, TAU, 0.75 * cl(k * 2), 0); disco(cx, cy, R * 1.18, '#1c0e06', 1); disco(cx, cy, R * 1.18, '#1c0e06', 1); disco(cx, cy, R * (1 + 0.04 * late + 0.08 * golpe), tarde ? '#b08050' : '#c8a070', 1); disco(cx, cy, R, tarde ? '#9a6a3c' : '#b08a58', 0.9); disco(cx, cy, R * 0.55, '#e0c090', 0.5 + 0.3 * late);
    for (let i = 0; i < 20; i++) { const a0 = (i / 20) * TAU, a1 = ((i + 0.5) / 20) * TAU, a2 = ((i + 1) / 20) * TAU, q = (an: number, rr: number): [number, number] => [cx + Math.cos(an) * rr, cy + Math.sin(an) * rr], [x0, y0] = q(a0, R * 1.17), [x1, y1] = q(a1, R * 1.01), [x2, y2] = q(a2, R * 1.17); recta(x0, y0, x1, y1, '#d8b880', 0.85, 1.8); recta(x1, y1, x2, y2, '#a8875a', 0.85, 1.8); }
    curva(cx, cy, R, '#5a3418', 0.95, 3); curva(cx, cy, R * 1.18, '#7a4a24', 0.95, 4);
    for (let i = 0; i < 4; i++) { const an = i * 1.7 + 0.4, rr = R * (0.35 + (i % 2) * 0.25), x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr; materia('sangre', x, y, 0, 0.23, 0, TAU, 0.95, tarde ? 0.8 : 0); for (let f = 0; f < 4; f++) { const b = an + (f - 1.5) * 0.32; recta(x + Math.cos(b) * 0.16, y + Math.sin(b) * 0.16, x + Math.cos(b) * 0.40, y + Math.sin(b) * 0.40, tarde ? '#b01810' : '#6a1a10', 0.9, 2); } }
    if (golpe > 0) { curva(cx, cy, R * (1.2 + golpe * 0.4), '#ffe0a0', golpe, 3); curva(cx, cy, R * (0.4 + (1 - golpe) * 0.6), '#fff0c8', golpe * 0.8, 2); } return;
  }
  rellena(c, aP, cx, cy, R * 1.18, 1, '#2a160a', 0.85, 2);
  rellena(c, aP, cx, cy, R * (1 + 0.04 * late + 0.08 * golpe), 1, tarde ? '#b08050' : '#c8a070', 0.9, 2);
  rellena(c, aP, cx, cy, R * 0.55, 1, '#e0c090', 0.35 + 0.2 * late, 3);
  aro(c, aP, cx, cy, R, '#3a200c', 0.95, 3); aro(c, aP, cx, cy, R * 1.18, '#5a3418', 0.95, 3);
  // el cordaje en zigzag entre los dos aros
  for (let i = 0; i < 20; i++) { const a0 = (i / 20) * TAU, a1 = ((i + 0.5) / 20) * TAU; for (let q = 0; q < 4; q++) { const u = q / 3, an = a0 + (a1 - a0) * u, rr = R * (i % 2 ? 1 + 0.18 * u : 1.18 - 0.18 * u), [x, y] = aP(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); pt(c, x, y, 2, '#d8b880'); } }
  // las manos de sangre en el parche
  for (let i = 0; i < 4; i++) { const an = i * 1.7 + 0.4, rr = R * (0.35 + (i % 2) * 0.25), [x, y] = aP(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr), col = tarde ? '#b01810' : '#6a1a10'; c.fillStyle = col; c.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 5); for (let f = 0; f < 4; f++) c.fillRect(Math.round(x) - 3 + f * 2, Math.round(y) - 5, 1, 3); c.fillRect(Math.round(x) + 3, Math.round(y) - 1, 2, 1); }
  if (golpe > 0) aro(c, aP, cx, cy, R * (1.2 + golpe * 0.4), '#ffe0a0', golpe, 3);
}

/** El charco de barro de la Madre: lodo oscuro verdoso con burbujas que revientan (pega poco mientras se está adentro). */
export function charcoBarro(c: CanvasRenderingContext2D, aP: AP, hj: Hijo, t: number) {
  const a2 = hj.t > hj.dur ? cl(1 - (hj.t - hj.dur) / 0.4) : 1;
  if (grabando(c)) { materia('barro', hj.x, hj.y, 0, hj.r * 1.04, 0, TAU, 0.95 * a2 * cl(hj.t / 0.25), 0.5, (hj.x * 1.7 + hj.y) % 1); curva(hj.x, hj.y, hj.r, '#b8b848', 0.35 * a2, 2, t * 0.3, 9); return; }
  rellena(c, aP, hj.x, hj.y, hj.r, 1, '#2a2a0c', 0.6 * a2, 2);
  aro(c, aP, hj.x, hj.y, hj.r, '#8a8a30', 0.7 * a2, 2, t * 0.3, 9);
  for (let i = 0; i < 7; i++) { const u = (t * 0.8 + i * 0.37) % 1, an = i * 2.4, rr = hj.r * 0.7 * ((i * 0.53) % 1), [x, y] = aP(hj.x + Math.cos(an) * rr, hj.y + Math.sin(an) * rr); c.save(); c.globalAlpha = a2 * (1 - u); const g = 2 + Math.round(u * 3); pt(c, x - g / 2, y - g / 2 - u * 3, g, u > 0.8 ? '#e0e0a0' : '#6a6a28'); c.restore(); }
}

/** Todo lo de la Madre que va en el orden del mundo (lo llama itemsJefes). */
export function itemsMadre(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  const suelo = -1e6 + m.x + m.y, a = e.at;
  // los huevos en el piso
  for (const hv of huevosDe(e)) out.push({ prof: hv.x + hv.y + 0.2, draw: () => huevo(c, aP, hv, t) });
  // el tambor de la sala que toca solo (fase 3)
  const s = e.d.solo as { t: number; an: number[] } | undefined;
  if (s) out.push({ prof: suelo + 0.12, draw: () => anillosTambor(c, aP, e.pozo[0], e.pozo[1], s.an.map((i) => ({ i, cae: SOLO_AVISO, golpe: 0, hecho: s.t >= SOLO_AVISO })), s.t, t, true) });
  if (!a || a.fase === 'ir') return;
  const tt = a.fase === 'aviso' ? a.t : a.fase === 'accion' ? a.aviso + a.t : a.aviso + a.accion + a.t;
  if (a.def.id === 'tambor') {
    if (a.fase === 'recupera' && a.t > 0.5) return;
    const an = a.marcas.map((mk) => ({ i: Math.round((mk.r0 ?? 0) / ANILLO), cae: mk.cae, golpe: mk.golpe ?? 0, hecho: mk.hecho }));
    out.push({ prof: suelo + 0.11, draw: () => anillosTambor(c, aP, a.d.cx, a.d.cy, an, tt, t) });
    return;
  }
  if (a.fase === 'recupera') return;
  for (const mk of a.marcas) {
    if (mk.est === 'barro') { if (!mk.hecho) out.push({ prof: suelo + 0.1, draw: () => selloBarro(c, aP, mk, a.t, a.aviso, t, m) }); }
    else if (mk.est === 'huevo') { if (a.fase === 'aviso') out.push({ prof: suelo + 0.1, draw: () => { const u = cl(a.t / a.aviso); aro(c, aP, mk.x, mk.y, mk.r, '#a0c050', 0.5 + 0.4 * u, 2, t, 5); if (u > 0.35) vuela(c, aP, m.x, m.y, mk.x, mk.y, cl((u - 0.35) / 0.65), '#4a4a1c', '#2a2a10', 9); } }); }
    else if (mk.est === 'boca') {
      out.push({ prof: suelo + 0.1, draw: () => boca(c, aP, mk, a, j, t, 'atras') });
      out.push({ prof: m.x + m.y + 0.65, draw: () => boca(c, aP, mk, a, j, t, 'frente') });
      out.push({ prof: j.heroe.x + j.heroe.y + 0.6, draw: () => boca(c, aP, mk, a, j, t, 'hilos') });
    }
  }
  void ENTRE_GOLPES; void SOLO_ANILLOS;
}

/** La nana adormece: un velo verde y morado por los bordes de la pantalla mientras tira (más espeso al final). */
export function veloNana(c: CanvasRenderingContext2D, j: Juego, W: number, H: number, aP: AP) {
  const km = (j as any).kitM as Monstruo | undefined, vivo = !!km && !km.muerto && j.monstruos.includes(km) && !j.heroe.muerto;
  const tir = vivo ? ((j as any).kitTiron as number | undefined) : undefined, o = ((j as any).kitNanaK ?? 0) as number, meta = tir === undefined ? 0 : Math.min(1, 0.35 + tir / 3.2 * 0.65), k = o + (meta - o) * 0.15;
  (j as any).kitNanaK = k; if (k < 0.02) return;
  const [hx, hy] = aP(j.heroe.x, j.heroe.y);
  c.save(); const g = c.createRadialGradient(hx, hy - 20, 60, hx, hy - 20, Math.max(W, H) * 0.6);
  g.addColorStop(0, 'rgba(40,30,50,0)'); g.addColorStop(0.5, `rgba(40,50,30,${0.3 * k})`); g.addColorStop(1, `rgba(30,14,40,${0.75 * k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}

type Luz = { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean };
/** Las luces de la Madre: la boca que se enciende roja, el tambor que golpea, los huevos que laten y el charco. */
export function lucesMadre(j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, L: Luz[]) {
  const a = e.at;
  if (a && a.fase === 'aviso') {
    for (const mk of a.marcas) {
      const [x, y] = aP(mk.x, mk.y), k = Math.min(1, a.t / a.aviso);
      if (mk.est === 'boca') L.push({ id: 'boca', x, y, h: 12, r: 200, c: [230, 60, 40], k: 0.3 + 0.5 * k, sinSombra: true });
      else if (mk.est === 'barro') L.push({ id: 'barro' + mk.x.toFixed(1), x, y, h: 6, r: 80, c: [190, 190, 80], k: 0.35 + 0.4 * k, sinSombra: true });
      else if (mk.est === 'huevo') L.push({ id: 'hv' + mk.x.toFixed(1), x, y, h: 6, r: 60, c: [160, 200, 90], k: 0.4, sinSombra: true });
    }
  }
  if (a && a.def.id === 'tambor' && a.fase !== 'ir' && a.fase !== 'recupera') { const [x, y] = aP(a.d.cx, a.d.cy); L.push({ id: 'tambor', x, y, h: 10, r: 260, c: [230, 140, 70], k: 0.35 + 0.15 * Math.sin(t * 12), sinSombra: true }); }
  for (const hv of huevosDe(e)) if (hv.roto === undefined && hv.nacio === undefined) { const [x, y] = aP(hv.x, hv.y), k = hv.t / hv.dur; L.push({ id: 'huevo' + hv.x.toFixed(1) + hv.y.toFixed(1), x, y: y - 8, h: 8, r: 70, c: k > 0.7 ? [255, 80, 40] : [150, 200, 80], k: 0.45 + 0.2 * Math.sin(t * (4 + k * 14)), sinSombra: true }); }
  const s = e.d.solo as { t: number } | undefined; if (s) { const [x, y] = aP(e.pozo[0], e.pozo[1]); L.push({ id: 'soloTambor', x, y, h: 12, r: 320, c: [220, 60, 40], k: 0.25 + 0.35 * Math.min(1, s.t / SOLO_AVISO), sinSombra: true }); }
}
