// Lo que se ve de la pelea de Hjaldur (juego/jefe_hjaldur.ts): las placas de hielo del piso (azul pálido con su canto de escarcha, los
// cristales del borde y el brillo que corre; en el quiebre las grietas que se abren, el borde blanco que late y las flechas al piso
// firme), el cono del aliento, el sello del hachazo con su mitad de adelante encima del cuerpo, la barra del quiebre sobre la cabeza y
// el rastro del que patina. Todo a puntos enteros con canto oscuro, en el orden del mundo, como render/jefes_mundo.ts (que lo llama).
// `__avisosViejos` lo apaga con todo lo demás.
import type { Juego, Monstruo } from '../juego/mundo';
import type { Estado, Ataque, Marca } from '../juego/jefes';
import { barraForja, signoJefe, TONOS } from './bulto';
import { aro, rellena, pt, sobre3d, TOPE_BARRA } from './jefes_mundo';
import { flecha, grabando, materia, recta, region } from './marcas3';
import { hielosDe, salidaHielo, enHielo, R0_ALIENTO, QUIEBRE_AVISO, type Hielo } from '../juego/jefe_hjaldur';

type AP = (x: number, y: number) => [number, number];
interface Item { prof: number; draw: () => void; sala?: boolean }
const TAU = Math.PI * 2;
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Un número fijo por placa (para que sus grietas y cristales no salten de un cuadro a otro). */
const sem = (hl: { x: number; y: number }) => Math.abs(Math.sin(hl.x * 12.9898 + hl.y * 78.233) * 43758.5453) % 1;

/** Relleno tramado de un sector (de r0 a r, de a0 a a1) en el piso. */
function rellenaSector(c: CanvasRenderingContext2D, aP: AP, cx: number, cy: number, r0: number, r: number, a0: number, a1: number, col: string, a: number, paso = 2, fase = 0) {
  if (grabando(c)) { region(cx, cy, r0, r, a0, a1, col, a); return; }
  c.save(); c.globalAlpha = cl(a); c.fillStyle = col;
  const [ox, oy] = aP(cx, cy), rx = r * 22.6, ry = r * 11.3, mid = (a0 + a1) / 2, w = (a1 - a0) / 2;
  for (let y = -Math.ceil(ry); y <= ry; y += paso) for (let x = -Math.ceil(rx); x <= rx; x += paso) {
    if (((x / paso + y / paso + fase) & 1) !== 0) continue;
    // de pantalla al piso: x = (wx - wy) * 16, y = (wx + wy) * 8 (en unidades de casilla)
    const wx = (x / 16 + y / 8) / 2, wy = (y / 8 - x / 16) / 2, d = Math.hypot(wx, wy); if (d > r || d < r0) continue;
    let da = Math.atan2(wy, wx) - mid; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (Math.abs(da) > w) continue;
    c.fillRect(Math.round(ox + x), Math.round(oy + y), paso, paso);
  }
  c.restore();
}
/** Una línea de puntos del piso entre dos puntos del mundo (con su canto oscuro). */
function trazo(c: CanvasRenderingContext2D, aP: AP, x0: number, y0: number, x1: number, y1: number, col: string, a: number, g = 2) {
  if (grabando(c)) { recta(x0, y0, x1, y1, col, a, g); return; }
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) * 9)); c.save(); c.globalAlpha = cl(a);
  for (const [dx, dy, cc] of [[1, 1, '#06080c'], [0, 0, col]] as [number, number, string][]) for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = aP(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); c.fillStyle = cc; c.fillRect(Math.round(x) + dx, Math.round(y) + dy, g, g); }
  c.restore();
}
/** Un punto del borde de la placa (ángulo an) y hacia dónde mira. */
function bordeDe(hl: Hielo, an: number): [number, number] { return [hl.x + Math.cos(an) * hl.r, hl.y + Math.sin(an) * hl.r]; }

/** Pinta una parte de la placa en el piso, del `f0` al `f1` de su radio: 'lleno' (todas las celdas), 'trama' (una de cada dos) o 'raya'
 *  (vetas en diagonal, el brillo del hielo pulido). Recorre solo la caja de la placa en pantalla. */
function capa(c: CanvasRenderingContext2D, aP: AP, hl: Hielo, f0: number, f1: number, col: string, a: number, paso: number, patron: 'lleno' | 'trama' | 'raya', s = 0) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = cl(a); c.fillStyle = col;
  const [ox, oy] = aP(hl.x, hl.y), r = hl.r, rx = r * 22.6, ry = r * 11.3, cono = hl.k === 'cono', mid = cono ? ((hl.a0 as number) + (hl.a1 as number)) / 2 : 0, w = cono ? ((hl.a1 as number) - (hl.a0 as number)) / 2 : 0;
  const r0 = cono ? Math.max(R0_ALIENTO, f0 * r) : f0 * r, r1 = f1 * r;
  for (let y = -Math.ceil(ry); y <= ry; y += paso) for (let x = -Math.ceil(rx); x <= rx; x += paso) {
    const ix = x / paso, iy = y / paso;
    if (patron === 'trama' && ((ix + iy) & 1) !== 0) continue;
    if (patron === 'raya' && (((ix + iy * 2 + Math.round(s * 40)) % 11 + 11) % 11) > 0) continue;
    const wx = (x / 16 + y / 8) / 2, wy = (y / 8 - x / 16) / 2, d = Math.hypot(wx, wy); if (d > r1 || d < r0) continue;
    if (cono) { let da = Math.atan2(wy, wx) - mid; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; if (Math.abs(da) > w) continue; }
    c.fillRect(Math.round(ox + x), Math.round(oy + y), paso, paso);
  }
  c.restore();
}
const HORNO = new Map<string, { cv: HTMLCanvasElement; ox: number; oy: number }>();
/** El cuerpo de una placa horneado: hielo de verdad, no un sello. Un azul lleno (el espesor, se lee sobre tablas y sobre piedra), el canto
 *  de adentro más hondo (el grueso del hielo), la trama clara de la escarcha encima, vetas de brillo, el borde claro firme y los cristales
 *  del borde (agujas de escarcha hacia afuera). `v`: 0 quieta, 1 en el quiebre (más blanca y el borde grueso), 2 el último tramo (blanca). */
function cuerpoPlaca(hl: Hielo, v: number) {
  const r = Math.round(hl.r * 10) / 10, a0 = hl.k === 'cono' ? Math.round((hl.a0 as number) * 100) / 100 : 0, a1 = hl.k === 'cono' ? Math.round((hl.a1 as number) * 100) / 100 : 0, s = sem(hl);
  const clave = hl.k + r + '|' + a0 + '|' + a1 + '|' + v + '|' + s.toFixed(3);
  let L = HORNO.get(clave); if (L) return L;
  if (HORNO.size > 64) HORNO.clear();
  const w = Math.ceil(r * 22.6) * 2 + 24, h = Math.ceil(r * 11.3) * 2 + 24, ox = Math.round(w / 2), oy = Math.round(h / 2);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d')!;
  const q: Hielo = { ...hl, r, a0: hl.k === 'cono' ? a0 : undefined, a1: hl.k === 'cono' ? a1 : undefined };
  const aP: AP = (x, y) => [ox + ((x - q.x) - (y - q.y)) * 16, oy + ((x - q.x) + (y - q.y)) * 8];
  const claro = v === 2 ? '#ffffff' : v === 1 ? '#eef8ff' : '#dcf0ff', ac = v === 2 ? 0.8 : v === 1 ? 0.64 : 0.46, borde = v === 2 ? '#ffffff' : '#e8f6ff', g = v ? 3 : 2;
  capa(c, aP, q, 0, 1, '#5d94c8', 0.5, 2, 'lleno');
  capa(c, aP, q, 0.84, 1, '#14304e', 0.55, 2, 'lleno');
  capa(c, aP, q, 0, 0.88, claro, ac, 2, 'trama');
  capa(c, aP, q, 0.1, 0.8, '#ffffff', 0.4, 2, 'raya', s);
  if (q.k === 'disco') aro(c, aP, q.x, q.y, r, borde, v ? 1 : 0.85, g);
  else {
    aro(c, aP, q.x, q.y, r, borde, v ? 1 : 0.85, g, 0, 0, a0, a1);
    for (const an of [a0, a1]) trazo(c, aP, q.x + Math.cos(an) * R0_ALIENTO, q.y + Math.sin(an) * R0_ALIENTO, q.x + Math.cos(an) * r, q.y + Math.sin(an) * r, borde, v ? 1 : 0.8, g);
  }
  const n = q.k === 'disco' ? Math.round(r * 6) : Math.round(r * 3);
  for (let i = 0; i < n; i++) {
    const an = q.k === 'disco' ? (i / n) * TAU + s : a0 + ((i + 0.5) / n) * (a1 - a0), [bx, by] = bordeDe(q, an), lg = 0.18 + 0.2 * ((i * 0.37 + s) % 1);
    trazo(c, aP, bx, by, bx + Math.cos(an) * lg, by + Math.sin(an) * lg, '#f0faff', 0.8, 2);
  }
  L = { cv, ox, oy }; HORNO.set(clave, L); return L;
}
/** Una placa de hielo en el piso. `q` es lo que lleva el aviso del quiebre (0 a 1, -1 si no hay quiebre). */
function placa(c: CanvasRenderingContext2D, aP: AP, hl: Hielo, t: number, q: number) {
  const s = sem(hl), forma = cl(hl.t / 0.35), funde = hl.dur < 1e8 ? cl((hl.dur - hl.t) / 1.0) : 1, a = forma * funde;
  if (hl.roto !== undefined) {
    // partida: los pedazos que se separan y se apagan
    const u = cl(hl.roto / 0.7);
    if (grabando(c)) { // (los pedazos que se separan: astillas gruesas que corren hacia afuera, y el agua que queda)
      const disco = hl.k === 'disco', mid = disco ? 0 : ((hl.a0 as number) + (hl.a1 as number)) / 2, cx = disco ? hl.x : hl.x + Math.cos(mid) * hl.r * 0.55, cy = disco ? hl.y : hl.y + Math.sin(mid) * hl.r * 0.55;
      materia('agua', hl.x, hl.y, disco ? 0 : R0_ALIENTO, hl.r, disco ? 0 : (hl.a0 as number), disco ? TAU : (hl.a1 as number), 0.45 * (1 - u), 0, s);
      for (let i = 0; i < 22; i++) { const an = (i / 22) * TAU + s * 6, rr = (disco ? hl.r : hl.r * 0.6) * (0.25 + 0.65 * ((i * 0.618 + s) % 1)) * (1 + u * 0.55), b = an + ((i * 0.37 + s) % 1) * 3 + u * 1.5, lg = (0.16 + 0.30 * ((i * 0.71 + s) % 1)) * (1 - u * 0.4), x = cx + Math.cos(an) * rr - u * 0.4, y = cy + Math.sin(an) * rr - u * 0.4; recta(x - Math.cos(b) * lg, y - Math.sin(b) * lg, x + Math.cos(b) * lg, y + Math.sin(b) * lg, i % 3 ? '#cfe8ff' : '#7aa8d8', 1 - u, 5 - u * 2); }
      return;
    }
    for (let i = 0; i < 18; i++) {
      const an = (i / 18) * TAU + s * 6, rr = (hl.k === 'disco' ? hl.r : hl.r * 0.6) * (0.3 + 0.6 * ((i * 0.618 + s) % 1)), cx = hl.k === 'disco' ? hl.x : hl.x + Math.cos(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.55, cy = hl.k === 'disco' ? hl.y : hl.y + Math.sin(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.55;
      const [x, y] = aP(cx + Math.cos(an) * rr * (1 + u * 0.5), cy + Math.sin(an) * rr * (1 + u * 0.5)); c.save(); c.globalAlpha = 1 - u; pt(c, x + 1, y + 1 - u * 10, 4, '#06080c'); pt(c, x, y - u * 10, 4, i % 3 ? '#cfe8ff' : '#7aa8d8'); c.restore();
    }
    return;
  }
  const late = q > 0 && QUIEBRE_AVISO * (1 - q) < 0.32 && Math.floor(t * 18) % 2 === 0;
  if (grabando(c)) { const cono = hl.k === 'cono'; materia('hielo', hl.x, hl.y, cono ? R0_ALIENTO : 0, hl.r, cono ? (hl.a0 as number) : 0, cono ? (hl.a1 as number) : TAU, a * 0.95, late ? 1.4 : q > 0 ? 0.3 + 0.7 * q : 0, s); }
  // el cuerpo de la placa (lo quieto) va horneado en un lienzo por forma y estado: pintarlo punto por punto en cada cuadro costaba
  // unos 30 ms con ocho placas y tres conos en la nube. Se pega a puntos enteros con su alfa.
  else { const L = cuerpoPlaca(hl, late ? 2 : q > 0 ? 1 : 0), [px, py] = aP(hl.x, hl.y);
  c.save(); c.globalAlpha = cl(a); c.drawImage(L.cv, Math.round(px - L.ox), Math.round(py - L.oy)); c.restore(); }
  // el brillo que corre por la placa (se lee como hielo pulido, no como agua)
  if (!grabando(c)) { const u = (t * 0.35 + s) % 1, an = s * TAU, cx = hl.k === 'disco' ? hl.x : hl.x + Math.cos(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.55, cy = hl.k === 'disco' ? hl.y : hl.y + Math.sin(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.55, rr = hl.k === 'disco' ? hl.r * 0.7 : hl.r * 0.3;
    const x0 = cx + Math.cos(an) * rr * (u * 2 - 1) - Math.sin(an) * 0.5, y0 = cy + Math.sin(an) * rr * (u * 2 - 1) + Math.cos(an) * 0.5; trazo(c, aP, x0, y0, x0 + Math.sin(an) * 1.0, y0 - Math.cos(an) * 1.0, '#ffffff', 0.5 * a * Math.sin(u * Math.PI), 2); }
  // el quiebre: grietas blancas que salen del medio de la placa y crecen hasta el borde (cuánto falta); al final, todo el borde late blanco
  if (q > 0) {
    const cx = hl.k === 'disco' ? hl.x : hl.x + Math.cos(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.5, cy = hl.k === 'disco' ? hl.y : hl.y + Math.sin(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.5;
    const ramas = hl.k === 'disco' ? 7 : 6, largo = (hl.k === 'disco' ? hl.r : hl.r * 0.55) * cl(q * 1.15);
    for (let i = 0; i < ramas; i++) {
      let an = (i / ramas) * TAU + s * 3, x = cx, y = cy; const pasos = 5;
      for (let k = 0; k < pasos; k++) { const an2 = an + Math.sin(i * 7 + k * 3 + s * 10) * 0.45, nx = x + Math.cos(an2) * largo / pasos, ny = y + Math.sin(an2) * largo / pasos; trazo(c, aP, x, y, nx, ny, late ? '#ffffff' : '#f4fbff', 0.6 + 0.4 * q, q > 0.6 ? 3 : 2); x = nx; y = ny; an = an2; }
    }
  }
}

/** El cono del aliento mientras avisa: escarcha que sopla (trama azul blanca, bordes con canto oscuro, copos que corren hacia afuera); los
 *  bordes se ponen firmes cuando se clava. Pega poco: sin borde blanco. */
function conoAliento(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number) {
  const a0 = mk.a0 as number, a1 = mk.a1 as number, k = cl(a.t / a.aviso), clavado = !!a.d.clavado;
  if (!(globalThis as any).__alientoPalido) { conoAlientoLegible(c, aP, mk, a0, a1, k, clavado, t); return; }
  rellenaSector(c, aP, mk.x, mk.y, R0_ALIENTO, mk.r, a0, a1, '#081420', 0.3 + 0.2 * k, 2, 0);
  rellenaSector(c, aP, mk.x, mk.y, R0_ALIENTO, mk.r * (0.35 + 0.65 * k), a0, a1, '#a8d8ff', 0.28 + 0.35 * k, 2, 1);
  for (const an of [a0, a1]) trazo(c, aP, mk.x + Math.cos(an) * R0_ALIENTO, mk.y + Math.sin(an) * R0_ALIENTO, mk.x + Math.cos(an) * mk.r, mk.y + Math.sin(an) * mk.r, clavado ? '#e8f6ff' : '#9cc8f0', 0.75 + 0.25 * k, clavado ? 3 : 2);
  aro(c, aP, mk.x, mk.y, mk.r, clavado ? '#e8f6ff' : '#9cc8f0', 0.7 + 0.3 * k, clavado ? 3 : 2, 0, 0, a0, a1);
  // los copos que corren hacia afuera (por dónde sopla)
  for (let i = 0; i < 14; i++) {
    const u = ((i * 0.27 + t * 1.3) % 1), an = a0 + ((i * 0.61) % 1) * (a1 - a0), rr = R0_ALIENTO + u * (mk.r - R0_ALIENTO), [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr);
    c.save(); c.globalAlpha = (0.5 + 0.5 * k) * Math.sin(u * Math.PI); pt(c, x + 1, y + 1, 3, '#06080c'); pt(c, x, y, 3, '#ffffff'); c.restore();
  }
}

/** (jefes flojo, 18 dic) El cono del aliento sobre el hielo azul de la sala: el azul claro sobre azul se perdía. Ahora el cono es una
 *  sombra honda (casi negra, más tupida) que se recorta contra el piso claro, con bandas de escarcha blanca que corren hacia afuera (por
 *  dónde sopla), los bordes blancos con canto negro grueso y, clavado, un segundo canto que late. `__alientoPalido` vuelve al de antes. */
function conoAlientoLegible(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a0: number, a1: number, k: number, clavado: boolean, t: number) {
  const r = mk.r, late = clavado && Math.floor(t * 14) % 2 === 0, borde = late ? '#ffffff' : clavado ? '#f4fbff' : '#cfe8ff';
  rellenaSector(c, aP, mk.x, mk.y, R0_ALIENTO, r, a0, a1, '#02060c', 0.5 + 0.2 * k, 2, 0);
  rellenaSector(c, aP, mk.x, mk.y, R0_ALIENTO, r, a0, a1, '#0a1626', 0.45 + 0.2 * k, 2, 1);
  // bandas de escarcha que salen de la boca hacia afuera (tres a la vez), más tupidas cuanto más cerca está de soplar
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.9 + i / 3) % 1), rr = R0_ALIENTO + u * (r - R0_ALIENTO), ancho = 0.22 + 0.2 * k;
    rellenaSector(c, aP, mk.x, mk.y, Math.max(R0_ALIENTO, rr - ancho), rr, a0, a1, '#e8f6ff', (0.35 + 0.45 * k) * Math.sin(u * Math.PI), 2, 0);
  }
  // los bordes: canto negro de 4 puntos y la línea blanca encima (se lee sobre hielo claro y sobre tablas)
  for (const an of [a0, a1]) {
    const x0 = mk.x + Math.cos(an) * R0_ALIENTO, y0 = mk.y + Math.sin(an) * R0_ALIENTO, x1 = mk.x + Math.cos(an) * r, y1 = mk.y + Math.sin(an) * r;
    if (grabando(c)) { recta(x0, y0, x1, y1, borde, 0.85 + 0.15 * k, clavado ? 3 : 2, true); continue; }
    trazo(c, aP, x0, y0, x1, y1, '#02060c', 0.9, 5); trazo(c, aP, x0, y0, x1, y1, borde, 0.85 + 0.15 * k, clavado ? 3 : 2);
  }
  if (!grabando(c)) aro(c, aP, mk.x, mk.y, r + 0.08, '#02060c', 0.9, 4, 0, 0, a0, a1); aro(c, aP, mk.x, mk.y, r, borde, 0.85 + 0.15 * k, clavado ? 3 : 2, 0, 0, a0, a1);
  if (clavado) aro(c, aP, mk.x, mk.y, r * 0.62, borde, 0.55, 2, 0, 5, a0, a1);
  if (grabando(c)) { for (let i = 0; i < 26; i++) { const u = (i * 0.27 + t * (1.1 + 0.5 * ((i * 0.43) % 1))) % 1, an = a0 + ((i * 0.61) % 1) * (a1 - a0), rr = R0_ALIENTO + u * (r - R0_ALIENTO), l = 0.18 + 0.5 * u; recta(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr, mk.x + Math.cos(an) * Math.min(r, rr + l), mk.y + Math.sin(an) * Math.min(r, rr + l), '#f4fbff', (0.45 + 0.55 * k) * Math.sin(u * Math.PI) * 0.8, 1.6); } return; }
  // los copos que corren hacia afuera
  for (let i = 0; i < 16; i++) {
    const u = ((i * 0.27 + t * 1.3) % 1), an = a0 + ((i * 0.61) % 1) * (a1 - a0), rr = R0_ALIENTO + u * (r - R0_ALIENTO), [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr);
    c.save(); c.globalAlpha = (0.6 + 0.4 * k) * Math.sin(u * Math.PI); pt(c, x + 1, y + 1, 3, '#02060c'); pt(c, x, y, 3, '#ffffff'); c.restore();
  }
}

/** El sello del hachazo: un disco de acero azulado con la marca del filo (una cruz de dos trazos), el aro que se cierra y el borde blanco
 *  que late al final (pega casi un cuarto de la vida). En dos partes: la de atrás en el piso y la mitad de adelante encima del cuerpo. */
function selloHacha(c: CanvasRenderingContext2D, aP: AP, mk: Marca, a: Ataque, t: number, parte: 'atras' | 'frente') {
  const k = cl(a.t / a.aviso), final = a.t > a.aviso - 0.32, late = final && Math.floor(t * 18) % 2 === 0;
  const F0 = -Math.PI / 4, F1 = (3 * Math.PI) / 4, borde = late ? '#ffffff' : '#bfe0ff';
  if (parte === 'atras') {
    rellena(c, aP, mk.x, mk.y, mk.r, 1, '#06101c', 0.45 + 0.2 * k, 2);
    rellena(c, aP, mk.x, mk.y, mk.r, k, '#7ab0e0', 0.35 + 0.35 * k, 2);
    aro(c, aP, mk.x, mk.y, mk.r, borde, 0.85 + 0.15 * k, final ? 3 : 2, 0, 0, F1 - TAU, F0);
    // la marca del filo: el tajo largo en el rumbo del golpe y uno corto que lo cruza
    const an = (mk.ang as number) ?? 0, ux = Math.cos(an), uy = Math.sin(an);
    trazo(c, aP, mk.x - ux * mk.r * 0.75, mk.y - uy * mk.r * 0.75, mk.x + ux * mk.r * 0.75, mk.y + uy * mk.r * 0.75, late ? '#ffffff' : '#e8f4ff', 0.5 + 0.5 * k, 3);
    trazo(c, aP, mk.x - uy * mk.r * 0.35, mk.y + ux * mk.r * 0.35, mk.x + uy * mk.r * 0.35, mk.y - ux * mk.r * 0.35, late ? '#ffffff' : '#e8f4ff', 0.4 + 0.5 * k, 2);
    return;
  }
  aro(c, aP, mk.x, mk.y, mk.r, borde, 0.95, final ? 3 : 2, 0, 0, F0, F1);
  aro(c, aP, mk.x, mk.y, mk.r + (1 - k) * 1.8, '#d8ecff', 0.35 + 0.45 * k, 2, 0, 6, F0, F1);
}

/** Sobre la cabeza del rey mientras llama al quiebre: la barra de hielo que se llena (no se corta: hay que salir del hielo). */
function barraQuiebre(c: CanvasRenderingContext2D, aP: AP, m: Monstruo, a: Ataque, t: number) {
  const [px, py] = aP(m.x, m.y), esc = m.escala ?? 1, alto = sobre3d(m, esc, ((m as any).alto ?? 0) as number), k = cl(a.t / a.aviso), late = a.t > a.aviso - 0.32 && Math.floor(t * 18) % 2 === 0;
  const w = 64, h = 7, x = Math.round(px - w / 2), y = Math.max(TOPE_BARRA(), Math.round(py - 104 * esc - alto));
  if (!(globalThis as any).__avisosDePuntos) { barraForja(c, px, y, k, TONOS.hielo, late, t); signoJefe(c, 'cristal', px, y - 20, k, t); return; }
  c.save(); c.fillStyle = '#06080c'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = '#0c1a2a'; c.fillRect(x, y, w, h);
  c.fillStyle = late ? '#ffffff' : '#9cd0ff'; c.fillRect(x, y, Math.round(w * k), h); c.fillStyle = '#eaf6ff'; c.fillRect(x, y, Math.round(w * k), 2);
  for (let i = 1; i < 8; i++) { c.fillStyle = '#06080c'; c.fillRect(x + Math.round((w * i) / 8), y, 1, h); }
  // un cristal que crece y se raja sobre la barra
  const rr = Math.round(4 + 6 * k), cy = y - 14;
  for (const [r2, col] of [[rr + 2, '#06080c'], [rr, '#9cd0ff'], [Math.max(1, rr - 3), '#ffffff']] as [number, string][]) { c.fillStyle = col; for (let yy = -r2; yy <= r2; yy++) { const ww = Math.round(r2 - Math.abs(yy) * 0.6); c.fillRect(Math.round(px) - ww, cy + yy, ww * 2 + 1, 1); } }
  if (k > 0.5) { c.fillStyle = '#06080c'; for (let q = 0; q < rr; q++) c.fillRect(Math.round(px) - 2 + (q % 2), cy - rr + q * 2, 1, 2); }
  c.restore();
}
/** Las flechas a los pies del héroe que está sobre hielo durante el quiebre: tres cheurones blancos hacia el piso firme más cercano. */
function flechasFirme(c: CanvasRenderingContext2D, aP: AP, j: Juego, e: Estado, a: Ataque, t: number) {
  const h = j.heroe, q = salidaHielo(j, e, h.x, h.y); if (!q) return;
  const an = Math.atan2(q[1] - h.y, q[0] - h.x), k = cl(a.t / a.aviso);
  for (let i = 0; i < 3; i++) {
    const s2 = 0.8 + i * 0.6 + ((t * 1.5) % 1) * 0.4, bx = h.x + Math.cos(an) * s2, by = h.y + Math.sin(an) * s2;
    if (grabando(c)) { flecha(bx, by, an, '#ffffff', (0.6 + 0.4 * k) * (1 - i * 0.2), 1.25); continue; }
    c.save(); c.globalAlpha = (0.6 + 0.4 * k) * (1 - i * 0.2);
    for (const [dx, dy, col] of [[1, 1, '#06080c'], [0, 0, '#ffffff']] as [number, number, string][]) { c.fillStyle = col; for (let p = -4; p <= 4; p++) { const qx = bx + Math.cos(an) * (0.5 - Math.abs(p) * 0.12) - Math.sin(an) * p * 0.16, qy = by + Math.sin(an) * (0.5 - Math.abs(p) * 0.12) + Math.cos(an) * p * 0.16, [px, py] = aP(qx, qy); c.fillRect(Math.round(px) + dx - 2, Math.round(py) + dy - 2, 4, 4); } }
    c.restore();
  }
}

/** Todo lo de Hjaldur que va en el orden del mundo (lo llama itemsJefes). */
export function itemsHjaldur(c: CanvasRenderingContext2D, j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, out: Item[]) {
  const suelo = -1e6 + m.x + m.y, a = e.at;
  const q = a && a.def.id === 'quiebre' && a.fase === 'aviso' ? cl(a.t / a.aviso) : -1;
  // las placas de hielo, debajo de todo lo demás del piso
  for (const hl of hielosDe(e)) out.push({ prof: suelo - 0.3, sala: q < 0, draw: () => placa(c, aP, hl, t, q) }); // (`sala`: el hielo quieto no se pinta sobre el cuerpo; en el quiebre sí, es el aviso)
  if (!a || a.fase === 'ir') return;
  if (a.def.id === 'quiebre' && a.fase === 'aviso') {
    out.push({ prof: m.x + m.y + 0.72, draw: () => barraQuiebre(c, aP, m, a, t) });
    if (enHielo(e, j.heroe.x, j.heroe.y, 0.05)) out.push({ prof: j.heroe.x + j.heroe.y + 0.6, draw: () => flechasFirme(c, aP, j, e, a, t) });
  }
  if (a.fase !== 'aviso') return;
  for (const mk of a.marcas) {
    if (mk.hecho) continue;
    if (mk.est === 'aliento') out.push({ prof: suelo + 0.1, draw: () => conoAliento(c, aP, mk, a, t) });
    else if (mk.est === 'hacha') { out.push({ prof: suelo + 0.1, draw: () => selloHacha(c, aP, mk, a, t, 'atras') }); out.push({ prof: m.x + m.y + 0.65, draw: () => selloHacha(c, aP, mk, a, t, 'frente') }); }
  }
}

type Luz = { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean };
/** Las luces de Hjaldur: el hielo que da un frío tenue (más fuerte en el quiebre) y el aliento y el hacha que se cargan. */
export function lucesHjaldur(j: Juego, aP: AP, t: number, m: Monstruo, e: Estado, L: Luz[]) {
  const a = e.at, q = a && a.def.id === 'quiebre' && a.fase === 'aviso' ? cl(a.t / a.aviso) : 0;
  let i = 0;
  for (const hl of hielosDe(e)) {
    if (hl.roto !== undefined || i++ > 8) continue;
    const cx = hl.k === 'disco' ? hl.x : hl.x + Math.cos(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.5, cy = hl.k === 'disco' ? hl.y : hl.y + Math.sin(((hl.a0 as number) + (hl.a1 as number)) / 2) * hl.r * 0.5, [x, y] = aP(cx, cy);
    L.push({ id: 'hielo' + hl.x.toFixed(1) + hl.y.toFixed(1) + hl.k, x, y, h: 6, r: 60 + hl.r * 22, c: [150, 200, 255], k: (0.2 + 0.45 * q) * cl(hl.t / 0.35), sinSombra: true });
  }
  if (a && a.fase === 'aviso') for (const mk of a.marcas) {
    const k = cl(a.t / a.aviso);
    if (mk.est === 'hacha') { const [x, y] = aP(mk.x, mk.y); L.push({ id: 'hacha', x, y, h: 8, r: 110, c: [170, 210, 255], k: 0.3 + 0.4 * k, sinSombra: true }); }
    else if (mk.est === 'aliento') { const an = ((mk.a0 as number) + (mk.a1 as number)) / 2; for (let n = 0; n < 3; n++) { const rr = 1.8 + n * 1.8, [x, y] = aP(mk.x + Math.cos(an) * rr, mk.y + Math.sin(an) * rr); L.push({ id: 'aliento' + n, x, y, h: 8, r: 90, c: [170, 215, 255], k: 0.2 + 0.35 * k, sinSombra: true }); } }
  }
}
