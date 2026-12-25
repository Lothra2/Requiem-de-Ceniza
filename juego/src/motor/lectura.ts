// Leer dibujos sin parar el juego a esperar a la tarjeta (25 dic 2026, Rick en su PC: unos 20 cuadros por segundo peleando en el acto 4).
//
// En un PC con tarjeta los atlas y los cuerpos viven en lienzos de la tarjeta (`aLienzo` en assets.ts): pintar desde ahí es gratis, pero LEER no.
// `getImageData` (y `getBufferSubData`, aunque su aviso ya haya llegado) para el hilo del juego hasta que la tarjeta termina todo lo que tiene en
// cola. Eran unas diez lecturas por cuadro en una pelea del acto 4: qué tan claro es cada cuerpo (`claveRealce`), qué tan parecidas son dos poses
// (`huella`), qué puntos son cuerpo (`mascaraDe`), el contorno de los enemigos en el hielo (`contornoDe`) y la silueta del héroe al vuelo. Medido con
// una tarjeta simulada (GPU=2 en las pruebas): el 77 % del tiempo del juego se iba en esas esperas. En la nube de siempre no se veía: ahí el lienzo
// vive en el procesador.
//
// Ahora lee un hilo aparte (lectura.worker.ts) y el juego pregunta sin esperar:
//  - los atlas de los cuerpos pasan al hilo apenas bajan, antes de soltarlos (`leerEnHilo`): una sola vez y sin tocar la tarjeta;
//  - lo suelto que vive en la tarjeta (un cuadro inclinado, una pieza del mapa) se pide la primera vez que hace falta (`lecturaDe`, `puntosDe`) y la
//    respuesta llega uno o dos cuadros después;
//  - la silueta del héroe al vuelo sale por `leerImagen` (motor/vuelo_b.ts).
// Mientras no llega, quien pregunta recibe `null` y vuelve a preguntar; `undefined` quiere decir «no vive en la tarjeta: léelo directo, no cuesta». Sin
// tarjeta o en el teléfono todo sigue como estaba. `__lecturaVieja` lo de antes.
import type { Cuadro } from './assets';

const G = globalThis as any;
/** Lo leído: `a` un bit por punto (hay cuerpo), `l` la luz de 1 a 255 a la mitad de resolución (0 donde no hay cuerpo), y desde qué punto de la imagen arranca. */
export interface Lectura { w: number; h: number; a: Uint8Array; l: Uint8Array; lw: number; x0: number; y0: number }
type Respuesta = { w: number; h: number; a?: Uint8Array; l?: Uint8Array; lw?: number; d?: Uint8ClampedArray | Uint8Array } | null;
const espera = new Map<number, (r: Respuesta) => void>();
let obrero: Worker | null | undefined, n = 0, tarjeta = false;
/** (pruebas) lo pedido al hilo: atlas, sueltos, tablas del héroe, y lo que falló. */
export const medidasHilo = { atlas: 0, sueltos: 0, imagenes: 0, listos: 0, mal: 0 };
G.__lectura = medidasHilo;
function hilo(): Worker | null {
  if (obrero !== undefined) return obrero;
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return (obrero = null);
  try {
    obrero = new Worker(new URL('./lectura.worker.ts', import.meta.url), { type: 'module' });
    obrero.onmessage = (e) => { const f = espera.get(e.data.id); espera.delete(e.data.id); const ok = !!(e.data.a || e.data.d); if (ok) medidasHilo.listos++; else medidasHilo.mal++; f?.(ok ? e.data : null); };
    obrero.onerror = () => { obrero?.terminate(); obrero = null; const L = [...espera.values()]; espera.clear(); for (const f of L) f(null); }; // (sin hilo: se lee como antes)
  } catch { obrero = null; }
  return obrero;
}
function pasar(b: ImageBitmap, que: 'mascara' | 'puntos' | 'indices', f: (r: Respuesta) => void): boolean {
  const h = hilo(); if (!h) return false; const id = ++n; espera.set(id, f);
  try { h.postMessage({ id, b, que }, [b]); return true; } catch { espera.delete(id); return false; }
}

// ------------------------------------------------------------------ los atlas de los cuerpos
const leidos = new WeakMap<object, Lectura | null>();
/** Pasa al hilo el atlas recién bajado que ya quedó copiado en `cv`. Devuelve false si no se pudo (y entonces `b` sigue siendo de quien llama). */
export function leerEnHilo(cv: HTMLCanvasElement, b: ImageBitmap): boolean {
  tarjeta = true; if (G.__lecturaVieja) return false;
  leidos.set(cv, null); if (pasar(b, 'mascara', (r) => { if (r) leidos.set(cv, { ...(r as any), x0: 0, y0: 0 }); else leidos.delete(cv); })) { medidasHilo.atlas++; return true; }
  leidos.delete(cv); return false;
}

// ------------------------------------------------------------------ lo suelto que vive en la tarjeta
const TOPE = 8; let enCamino = 0;
const vive = new WeakMap<object, boolean>();
/** ¿Esta imagen es un lienzo de la tarjeta? (los de lectura, `willReadFrequently`, viven en el procesador: leerlos no cuesta). */
function enTarjeta(im: unknown): im is HTMLCanvasElement {
  if (!tarjeta || !(im instanceof HTMLCanvasElement) || !im.width || !im.height) return false; let v = vive.get(im); if (v !== undefined) return v;
  try { const c = im.getContext('2d'); v = !!c && !(c.getContextAttributes?.() as any)?.willReadFrequently; } catch { v = false; } vive.set(im, v); return v;
}
/** Con qué se guarda lo de un cuadro: su lienzo si es solo suyo, o el cuadro mismo si es un pedazo. */
const claveDe = (q: Cuadro, im: HTMLCanvasElement): object => (q.x === 0 && q.y === 0 && im.width === q.w && im.height === q.h ? im : q);
const sueltos = new WeakMap<object, Lectura | null>(), puntos = new WeakMap<object, Uint8ClampedArray | null>(), malos = new WeakSet<object>();
function pide(q: Cuadro, im: HTMLCanvasElement, que: 'mascara' | 'puntos', f: (r: Respuesta) => void): boolean {
  if (enCamino >= TOPE || !hilo()) return false; enCamino++; medidasHilo.sueltos++; const fin = (r: Respuesta) => { enCamino--; f(r); };
  createImageBitmap(im, q.x, q.y, q.w, q.h).then((b) => { if (!pasar(b, que, fin)) { b.close(); fin(null); } }, () => fin(null)); return true;
}
/** Lo leído de este cuadro. `null`: viene en camino (no leer: preguntar otra vez). `undefined`: no vive en la tarjeta, se puede leer directo. */
export function lecturaDe(q: Cuadro): Lectura | null | undefined {
  const im = q.img; if (!im || G.__lecturaVieja) return undefined;
  const L = leidos.get(im as object); if (L !== undefined) return L && (q.x + q.w > L.w || q.y + q.h > L.h) ? undefined : L;
  if (!enTarjeta(im) || q.w < 1 || q.h < 1) return undefined; const k = claveDe(q, im), S = sueltos.get(k); if (S !== undefined) return S; if (malos.has(k) || !hilo()) return undefined;
  if (pide(q, im, 'mascara', (r) => { if (r) sueltos.set(k, { ...(r as any), x0: q.x, y0: q.y }); else { sueltos.delete(k); malos.add(k); } })) sueltos.set(k, null);
  return null;
}
/** Los cuatro canales de este cuadro, leídos en el hilo. `null` y `undefined`, como `lecturaDe`. Con `suelta` se olvida lo guardado (quien lo pidió ya hizo lo suyo). */
export function puntosDe(q: Cuadro, suelta = false): Uint8ClampedArray | null | undefined {
  const im = q.img; if (!im || G.__lecturaVieja || !enTarjeta(im) || q.w < 1 || q.h < 1) return undefined; const k = claveDe(q, im), D = puntos.get(k);
  if (D !== undefined) { if (D && suelta) puntos.delete(k); return D; } if (malos.has(k) || !hilo()) return undefined;
  if (pide(q, im, 'puntos', (r) => { if (r?.d) puntos.set(k, r.d as Uint8ClampedArray); else { puntos.delete(k); malos.add(k); } })) puntos.set(k, null);
  return null;
}
/**
 * Los puntos de este cuadro tal como está AHORA, una sola vez: `f` los recibe uno o dos cuadros después (o `null` si no se pudo). Para lo que cambia a cada rato, como el héroe al vuelo.
 * Devuelve `undefined` si no vive en la tarjeta (leerlo directo no cuesta) y `false` si hay demasiado en camino: probar más tarde.
 */
export function puntosLuego(q: Cuadro, f: (d: Uint8ClampedArray | null) => void): boolean | undefined {
  const im = q.img; if (!im || G.__lecturaVieja || !enTarjeta(im) || q.w < 1 || q.h < 1 || !hilo()) return undefined;
  return pide(q, im, 'puntos', (r) => f((r?.d as Uint8ClampedArray | undefined) ?? null));
}
/** ¿Se puede leer sin esperar? (hay tarjeta y hay hilo) */
export const leeEnHilo = () => tarjeta && !G.__lecturaVieja && !!hilo();
/** Los puntos de una imagen ya sacada (la tabla del héroe al vuelo): llegan cuando la tarjeta puede. */
export function leerImagen(P: Promise<ImageBitmap>, f: (d: Uint8ClampedArray | null) => void): void {
  medidasHilo.imagenes++; P.then((b) => { if (!pasar(b, 'puntos', (r) => f((r?.d as Uint8ClampedArray | undefined) ?? null))) { b.close(); f(null); } }, () => f(null));
}

/**
 * Una hoja de índices (opaca, un número por punto): baja, se descomprime y se lee fuera del hilo del juego. En un PC cada hoja de fuego que bajaba al arrancar era un tirón. Devuelve `false` si no hay hilo.
 */
export function leerIndices(url: string, f: (r: { d: Uint8Array; w: number; h: number } | null) => void): boolean {
  if (G.__lecturaVieja || !hilo()) return false;
  fetch(url).then((r) => (r.ok ? r.blob() : Promise.reject(new Error('hoja ' + r.status)))).then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then((b) => { if (!pasar(b, 'indices', (r) => f(r?.d ? { d: r.d as Uint8Array, w: r.w, h: r.h } : null))) { b.close(); f(null); } }, () => f(null)); return true;
}

// ------------------------------------------------------------------ las respuestas
/** Los puntos del cuadro que son cuerpo (1) o no (0). */
export function cuerpoDe(L: Lectura, q: Cuadro): Uint8Array {
  const { w, h } = q, r = new Uint8Array(w * h), x0 = q.x - L.x0, y0 = q.y - L.y0;
  for (let y = 0, o = 0; y < h; y++) { let i = (y0 + y) * L.w + x0; for (let x = 0; x < w; x++, i++, o++) r[o] = (L.a[i >> 3]! >> (i & 7)) & 1; }
  return r;
}
/** La luz (0 a 255) de cada punto del cuadro. */
export function luzPuntos(L: Lectura, q: Cuadro): Uint8Array {
  const { w, h } = q, r = new Uint8Array(w * h), x0 = q.x - L.x0, y0 = q.y - L.y0;
  for (let y = 0, o = 0; y < h; y++) { const f = ((y0 + y) >> 1) * L.lw; for (let x = 0; x < w; x++, o++) r[o] = L.l[f + ((x0 + x) >> 1)]!; }
  return r;
}
/** La luz media del cuerpo en el cuadro (0 a 1). */
export function luzMedia(L: Lectura, q: Cuadro): number {
  const X = q.x - L.x0, Y = q.y - L.y0, x0 = (X + 1) >> 1, y0 = (Y + 1) >> 1, x1 = (X + q.w) >> 1, y1 = (Y + q.h) >> 1; let s = 0, m = 0;
  for (let y = y0; y < y1; y++) for (let x = x0, i = y * L.lw + x0; x < x1; x++, i++) { const v = L.l[i]!; if (v) { s += v; m++; } }
  return m ? s / m / 255 : 0;
}
