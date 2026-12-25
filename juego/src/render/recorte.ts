// El recorte de lo alto que tapa al héroe (entrega 6 de mundos). Antes, con el héroe detrás de un hito, un muro o un árbol,
// la pieza entera bajaba a 0,45 de golpe: el hito quedaba como un fantasma y se veía el piso de atrás a través de toda la
// torre. Ahora solo se abre una ventana alrededor del héroe: un óvalo a puntos enteros del dibujo, que en el medio deja un
// velo de la pieza (se sigue leyendo qué hay delante) y hacia el borde vuelve a la pieza entera en escalones tramados
// (Bayer 4 x 4, como el resto del pixel art del juego). La ventana se abre y se cierra en un cuarto de segundo, por pieza.
// `__alfaViejo` vuelve a la pieza entera a 0,45.
import { dibujar, imagenViva, relieveDe, type Cuadro } from '../motor/assets';
import { ganchoVentana } from './luz_gpu';
import { memoriaJusta } from '../motor/memoria_tactil';

/** Medio ancho y medio alto de la ventana, en puntos del dibujo (el héroe mide unos 64 de alto). */
const RX = 38, RY = 50;
export const RX_REC = RX;
/** Lo que queda de la pieza en el medio de la ventana (0 la abriría del todo: el hueco se leía como un error). */
const VELO = 0.26;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let mascara: HTMLCanvasElement | null = null;
/** La máscara una sola vez: alfa = cuánto se quita en cada punto. Escalones de un octavo, tramados entre uno y otro. */
function mascaraVentana(): HTMLCanvasElement {
  if (mascara) return mascara;
  const w = RX * 2, h = RY * 2, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!, im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - RX) / RX, dy = (y + 0.5 - RY) / RY, d = Math.sqrt(dx * dx + dy * dy);
    if (d >= 1) continue;
    // de la pieza queda VELO hasta 0,45 del radio y sube suave (cuadrática) hasta entera en el borde
    const t = d < 0.45 ? 0 : (d - 0.45) / 0.55, queda = VELO + (1 - VELO) * t * t;
    // a escalones de 1/8 con trama entre el de abajo y el de arriba: el borde no es un aro liso ni una línea
    const n = (1 - queda) * 8, piso = Math.floor(n), frac = n - piso, sube = frac * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5 ? 1 : 0;
    im.data[(y * w + x) * 4 + 3] = Math.round(((piso + sube) / 8) * 255);
  }
  g.putImageData(im, 0, 0);
  return (mascara = cv);
}

let mascRel: HTMLCanvasElement | null = null;
/** La misma ventana para el relieve de la luz avanzada, sin los alfas del medio: 0,38 a 0,62 es la marca de lo que brilla solo (`_n`), y
 *  sobre el vacío la ventana quedaba con un aro encendido. Lo que se ve más de la pieza que de atrás lleva 0,65 o más, lo demás su velo. */
function mascaraRelieve(): HTMLCanvasElement {
  if (mascRel) return mascRel;
  const w = RX * 2, h = RY * 2, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d')!, im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - RX) / RX, dy = (y + 0.5 - RY) / RY, d = Math.sqrt(dx * dx + dy * dy);
    if (d >= 1) continue;
    const t = d < 0.45 ? 0 : (d - 0.45) / 0.55, queda = VELO + (1 - VELO) * t * t, corte = 0.42 + 0.16 * ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16);
    im.data[(y * w + x) * 4 + 3] = Math.round((1 - (queda < corte ? VELO : Math.max(0.65, queda))) * 255);
  }
  g.putImageData(im, 0, 0);
  return (mascRel = cv);
}

// Lienzos propios de las ventanas. Las franjas de un muro se pintan repartidas por todo el cuadro (cada una con su número) y todas salen del
// mismo recorte: en la rueda de 160 de motor/lienzos.ts, con una pelea grande entre franja y franja, otro podía tomar ese lienzo y la franja
// salía con la sombra de un monstruo adentro. Van aparte: ocho piezas abiertas a la vez sobran.
const NP = 8, propios: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D }[] = []; let ip = 0;
function lienzoVentana(w: number, h: number) {
  let t = propios[ip]; if (!t) { const cv = document.createElement('canvas'); t = propios[ip] = { cv, c: cv.getContext('2d')! }; t.cv.width = w; t.cv.height = h; }
  ip = (ip + 1) % NP;
  if (t.cv.width < w || t.cv.height < h) { t.cv.width = Math.max(t.cv.width, w); t.cv.height = Math.max(t.cv.height, h); }
  else if (memoriaJusta() && t.cv.width * t.cv.height > 65536 && t.cv.width * t.cv.height > 6 * w * h) { t.cv.width = w; t.cv.height = h; } // (en el teléfono, el que quedó enorme para una pieza chica)
  return t;
}
const NR = 48, deRelieve: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D }[] = []; let ir = 0;
/** Los lienzos chicos del relieve de la ventana (a lo sumo del tamaño del óvalo), en su propia rueda. */
function lienzoRelieve(_n: number, w: number, h: number) {
  let t = deRelieve[ir]; if (!t) { const cv = document.createElement('canvas'); cv.width = RX * 2; cv.height = RY * 2; t = deRelieve[ir] = { cv, c: cv.getContext('2d')! }; }
  ir = (ir + 1) % NR; if (t.cv.width < w || t.cv.height < h) { t.cv.width = Math.max(t.cv.width, w); t.cv.height = Math.max(t.cv.height, h); }
  return t;
}
/** El relieve de una parte (`x`, `y`, `w`, `h` del cuadro) de la pieza abierta: entero afuera del óvalo, recortado adentro. `hx`, `hy`: como en
 *  piezaRecortada. La ventana del relieve entra cuando la del dibujo va por la mitad. `__ventanaMedia` vuelve a la franja entera a media fuerza. */
export function relieveRecortado(c: CanvasRenderingContext2D, q: Cuadro, parte: [number, number, number, number], px: number, py: number, hx: number, hy: number, k: number) {
  const [X, Y, w, h] = parte, sub = { ...q, x: q.x + X, y: q.y + Y, w, h, ax: q.ax - X, ay: q.ay - Y } as Cuadro;
  if ((globalThis as any).__ventanaMedia) { const a0 = c.globalAlpha; c.globalAlpha = a0 * (1 - 0.5 * k); relieveDe(c, sub, px, py); c.globalAlpha = a0; return; }
  if (k < 0.5) { relieveDe(c, sub, px, py); return; }
  const im = imagenViva(q); if (im) ganchoVentana(c, q, im, px, py, parte, mascaraRelieve(), Math.round(hx - (px - q.ax) - RX), Math.round(hy - (py - q.ay) - RY), lienzoRelieve);
}

const fuerza = new WeakMap<object, { k: number; t: number }>();
/** Cuánto está abierta la ventana de una pieza (0 a 1), que sube o baja hacia `quiere` en 0,25 s. */
export function aperturaRecorte(o: object, quiere: boolean, tiempo: number): number {
  if ((globalThis as any).__sinVentana) return 0; // (pruebas, 7 dic: sin la ventana de lo alto, t3205 ve lo que de verdad tapa)
  let s = fuerza.get(o); if (!s) { if (!quiere) return 0; s = { k: 0, t: tiempo }; fuerza.set(o, s); }
  const dt = Math.max(0, Math.min(0.1, tiempo - s.t)); s.t = tiempo;
  s.k = Math.max(0, Math.min(1, s.k + (quiere ? 4 : -4) * dt));
  return s.k;
}

/** La pieza (o su versión con bruma) con la ventana abierta donde está el héroe, en un lienzo de la rueda del tamaño del cuadro.
 *  `hx`, `hy`: el centro del cuerpo del héroe en pantalla; `px`, `py`: el ancla de la pieza. */
export function piezaRecortada(q: Cuadro, br: HTMLCanvasElement | null, px: number, py: number, hx: number, hy: number, k: number): HTMLCanvasElement | null {
  const { cv, c } = lienzoVentana(q.w, q.h);
  c.globalCompositeOperation = 'copy';
  if (br) c.drawImage(br, 0, 0, q.w, q.h, 0, 0, q.w, q.h);
  else { c.clearRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; if (!dibujar(c, q, q.ax, q.ay)) return null; }
  c.globalCompositeOperation = 'destination-out'; c.globalAlpha = k;
  // a puntos enteros del dibujo: la trama queda pegada a la grilla de la pieza
  c.drawImage(mascaraVentana(), Math.round(hx - (px - q.ax) - RX), Math.round(hy - (py - q.ay) - RY));
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  return cv;
}
/** El centro de la ventana: el pecho del héroe (sus pies en pantalla menos medio cuerpo). */
export const ALTO_PECHO = 32;
