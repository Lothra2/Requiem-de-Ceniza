// Lo leve del B (19 dic 2026, rama `b3d-visual5`): en el recorrido del B (t3600) los espectros y los caballeros espectrales de tela azul se
// perdían sobre el hielo azul del acto 4 (el Glaciar, la Grieta, las Cuevas del Aliento, el Trono) y los blancos y dorados del acto 7 (el
// suplicante, el ángel, el guardián del halo) sobre el mármol y el oro. No se toca ni el diseño ni el color de nadie: cuando el cuerpo y el
// piso que pisa se parecen, el cuerpo lleva
//  - un contorno POR FUERA de la silueta (no tapa ni un punto del cuerpo), de dos tonos como el canto de los avisos de los jefes: un punto
//    del mundo oscuro pegado al cuerpo y otro claro y frío por fuera, a la fuerza de lo que se parecen. Lo claro del piso de verdad lo da
//    la luz (los peldaños de las Escaleras son de piedra gris y se ven blancos por los haces; la Grieta es oscura), y eso no se sabe sin
//    leer el lienzo: con los dos tonos el cuerpo se despega sobre lo claro y sobre lo oscuro;
//  - y una sombra de contacto a sus pies (pixel, en bandas: el cuerpo pisa, no flota).
// Lo que se parecen sale del color medio del cuerpo (una vez por cuerpo, del primer cuadro que se pinta) contra el del piso de su baldosa
// (una vez por piso); se funde en 0,4 s por monstruo al pasar de una baldosa a otra. Solo en los actos 4 y 7 (ver ZONAS_LEGIBLES). Donde
// se despegan solos no se pinta nada. Nada se guarda. `__monstruoLegibleViejo` lo apaga.
import type { Cuadro } from '../motor/assets';
import type { Juego } from '../juego/mundo';
import { cuadrosPiso, imagenViva } from '../motor/assets';
import { lecturaDe, cuerpoDe, puntosDe } from '../motor/lectura';
import { colorSuelo } from './suelo_vivo';

export const monLegibleViejo = () => !!(window as any).__monstruoLegibleViejo;

type Col = [number, number, number, number, number]; // r, g, b (0 a 1), luminancia media y la de lo claro (el percentil 80, para las pruebas)
const cv8 = typeof document !== 'undefined' ? document.createElement('canvas') : null;
/** El color medio de lo opaco de un pedazo de imagen (a 24 x 24, sin contar lo transparente) y lo claro que tiene. */
function colorMedio(im: CanvasImageSource, x: number, y: number, w: number, h: number, P?: Uint8ClampedArray): Col | null {
  if (!cv8) return null;
  try {
    const N = 24; if (P) return medido(achicado(P, w, h, N)); cv8.width = cv8.height = N; const c = cv8.getContext('2d', { willReadFrequently: true })!; c.imageSmoothingEnabled = true; c.clearRect(0, 0, N, N);
    c.drawImage(im, x, y, w, h, 0, 0, N, N); return medido(c.getImageData(0, 0, N, N).data);
  } catch { return null; }
}
/** Los puntos de un cuadro (del hilo de lectura) a N x N, cada celda con la media de lo suyo. */
function achicado(P: Uint8ClampedArray, w: number, h: number, N: number): Uint8ClampedArray {
  const s = new Float64Array(N * N * 5), d = new Uint8ClampedArray(N * N * 4);
  for (let y = 0, i = 0; y < h; y++) { const f = Math.min(N - 1, Math.floor((y * N) / h)) * N; for (let x = 0; x < w; x++, i += 4) { const o = (f + Math.min(N - 1, Math.floor((x * N) / w))) * 5, a = P[i + 3]!; s[o] += P[i]! * a; s[o + 1] += P[i + 1]! * a; s[o + 2] += P[i + 2]! * a; s[o + 3] += a; s[o + 4]++; } }
  for (let k = 0; k < N * N; k++) { const a = s[k * 5 + 3]!; if (a) { d[k * 4] = s[k * 5]! / a; d[k * 4 + 1] = s[k * 5 + 1]! / a; d[k * 4 + 2] = s[k * 5 + 2]! / a; d[k * 4 + 3] = a / s[k * 5 + 4]!; } }
  return d;
}
function medido(d: Uint8ClampedArray): Col | null {
  { let r = 0, g = 0, b = 0, n = 0; const ls: number[] = [];
    for (let i = 0; i < d.length; i += 4) { const a = d[i + 3]! / 255; if (a < 0.6) continue; r += d[i]! * a; g += d[i + 1]! * a; b += d[i + 2]! * a; n += a; ls.push((0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!) / 255); }
    if (n < 4) return null; r /= n * 255; g /= n * 255; b /= n * 255; ls.sort((p, q) => p - q);
    return [r, g, b, 0.299 * r + 0.587 * g + 0.114 * b, ls[Math.floor(ls.length * 0.8)]!];
  }
}
const colCuerpo = new Map<string, Col | null>(), colPiso = new Map<string, Col | null>();
function colorCuerpo(sp: string, q: Cuadro): Col | null {
  const ya = colCuerpo.get(sp); if (ya !== undefined) return ya;
  const im = imagenViva(q); if (!im) return null; const P = puntosDe(q, true); if (P === null) return null; // (viene del hilo de lectura: uno o dos cuadros)
  const c = colorMedio(im, q.x, q.y, q.w, q.h, P); colCuerpo.set(sp, c); return c;
}
function colorPiso(id: string): Col | null {
  const ya = colPiso.get(id); if (ya !== undefined) return ya;
  const cs = colorSuelo(id); if (cs) { colPiso.set(id, cs as Col); return cs as Col; } // (el piso vivo trae su color: sus baldosas de antes no se cargan)
  const q = cuadrosPiso(id, 0)[0], im = q ? imagenViva(q) : null; if (!q || !im) return null;
  const c = colorMedio(im, q.x, q.y, q.w, q.h); colPiso.set(id, c); return c;
}
(globalThis as any).__colMonstruo = () => ({ cuerpos: Object.fromEntries(colCuerpo), pisos: Object.fromEntries(colPiso) });

/**
 * Cuánto se pierde un cuerpo en su piso (0 se despega solo, 1 se pierde): la diferencia de luminancia más la del matiz (sin la luminancia),
 * del color medio de los dos. Dos azules de valor parecido (el espectro en el hielo), dos grises (el suplicante en los peldaños) o dos
 * dorados se pierden; desde ~0,3 se despegan solos.
 */
export function parecido(c: Col, p: Col): number {
  const dL = Math.abs(c[3] - p[3]);
  const dC = Math.hypot(c[0] - c[3] - (p[0] - p[3]), c[1] - c[3] - (p[1] - p[3]), c[2] - c[3] - (p[2] - p[3]));
  // (frío sobre frío: azul sobre azul se funde aunque el valor cambie más; el espectro sobre el hielo claro del Glaciar)
  const frio = c[2] - c[0] > 0.06 && p[2] - p[0] > 0.06 ? 0.1 : 0;
  return Math.max(0, Math.min(1, (0.3 + frio - (dL + 0.6 * dC)) / 0.14));
}
/**
 * Dónde va: el acto 4 (el hielo y la nieve) y el acto 7 (el mármol, el oro y la ceniza), las tierras que el recorrido del B marcó. En el
 * resto la cuenta da parecido muchas veces (lo pardo sobre lo pardo del Páramo da la menor diferencia de todas), pero ahí el cuerpo se lee
 * por el realce, el detalle y lo oscuro de la zona: no se toca lo que nadie marcó. `__monstruoLegibleTodo` lo prueba en todas las zonas.
 */
const ZONAS_LEGIBLES = /^a[47]_/;
type Estado = { k: number; t: number };
const estados = new WeakMap<object, Estado>();
const costo = { ms: 0, cuadros: 0, dibujados: 0, armados: 0, msArmar: 0 };
let ultimoCuadro = -1;
(window as any).__monLegible = () => { const n = Math.max(1, costo.cuadros), r = { msCuadro: costo.ms / n, dibujadosCuadro: costo.dibujados / n, armadosCuadro: costo.armados / n, msArmar: costo.msArmar / n, cuadros: costo.cuadros }; for (const k in costo) (costo as any)[k] = 0; return r; };

// el contorno de cada cuadro (por imagen, pedazo y grosor), armado una vez; como mucho 400 (los cuerpos se repiten): el cuadro crecido dos
// puntos en claro, encima crecido uno en oscuro, y le resta el cuadro mismo
const contornos = new Map<string, HTMLCanvasElement | null>(); const idsImg = new WeakMap<object, number>(); let nImg = 0;
function contornoDe(q: Cuadro, s: number): HTMLCanvasElement | null {
  const im = imagenViva(q); if (!im) return null;
  let ii = idsImg.get(im as object); if (ii === undefined) idsImg.set(im as object, ii = ++nImg);
  const clave = `${ii}|${q.x}|${q.y}|${q.w}|${q.h}|${s}`;
  const ya = contornos.get(clave); if (ya !== undefined) { contornos.delete(clave); contornos.set(clave, ya); return ya; }
  const t0 = performance.now(); costo.armados++;
  // (25 dic 2026) En un PC con tarjeta la silueta ya la leyó un hilo aparte (motor/lectura.ts) y el contorno se arma con números: sacar cada cuadro del atlas para quitarle las chispas
  // paraba el juego a esperar a la tarjeta, 4 o 5 veces por cuadro en una pelea del acto 4. Si todavía no llegó, este cuadro va sin contorno y se vuelve a preguntar.
  const L = lecturaDe(q); if (L === null) return null;
  if (L) { const c = contornoLeido(cuerpoDe(L, q), q.w, q.h, s); contornos.set(clave, c); if (contornos.size > MAX_LEIDOS) contornos.delete(contornos.keys().next().value!); costo.msArmar += performance.now() - t0; return c; }
  let cv: HTMLCanvasElement | null = document.createElement('canvas'); cv.width = q.w + 4 * s; cv.height = q.h + 4 * s; const r = cv.getContext('2d')!;
  try {
    r.imageSmoothingEnabled = false;
    const fuente = (window as any).__contornoChispasViejo ? null : sinSueltos(im, q); // (sin las chispas sueltas del cuadro: no se rodean)
    const crecer = (c: CanvasRenderingContext2D, n: number) => { for (let dy = -n; dy <= n; dy++) for (let dx = -n; dx <= n; dx++) if (dx || dy) { if (fuente) c.drawImage(fuente, 0, 0, q.w, q.h, 2 * s + dx * s, 2 * s + dy * s, q.w, q.h); else c.drawImage(im, q.x, q.y, q.w, q.h, 2 * s + dx * s, 2 * s + dy * s, q.w, q.h); } };
    crecer(r, 2); r.globalCompositeOperation = 'source-in';
    // (el filo claro, más claro arriba: la luz viene de arriba)
    const g = r.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, 'rgba(226,236,255,0.95)'); g.addColorStop(0.5, 'rgba(196,212,240,0.7)'); g.addColorStop(1, 'rgba(160,178,214,0.5)'); r.fillStyle = g; r.fillRect(0, 0, cv.width, cv.height);
    const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const tc = t.getContext('2d')!; tc.imageSmoothingEnabled = false;
    crecer(tc, 1); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = 'rgb(9,10,18)'; tc.fillRect(0, 0, t.width, t.height);
    r.globalCompositeOperation = 'source-over'; r.drawImage(t, 0, 0);
    r.globalCompositeOperation = 'destination-out'; r.drawImage(im, q.x, q.y, q.w, q.h, 2 * s, 2 * s, q.w, q.h); r.globalCompositeOperation = 'source-over';
  } catch { cv = null; }
  contornos.set(clave, cv); if (contornos.size > 400) contornos.delete(contornos.keys().next().value!);
  costo.msArmar += performance.now() - t0;
  return cv;
}
/** (pruebas, t5450) el contorno de un cuadro, para comparar el armado con números y el de siempre. */
(window as any).__contornos = { de: (q: Cuadro, s: number) => contornoDe(q, s), limpia: () => contornos.clear() };
/** Cuántos contornos se guardan en el PC (cada uno, unos 80 KB): 14 enemigos en 8 rumbos pasaban de 400 y se rehacían todo el tiempo. */
const MAX_LEIDOS = 1200;
/**
 * El mismo contorno, armado de la silueta sin tocar la tarjeta: el cuerpo sin sus pedazos sueltos, crecido dos pasos en claro (más claro arriba) y uno en oscuro, y se le resta el cuerpo entero.
 */
function contornoLeido(a: Uint8Array, w: number, h: number, s: number): HTMLCanvasElement | null {
  const W = w + 4 * s, H = h + 4 * s, cuerpo = (window as any).__contornoChispasViejo ? a : sinPedazos(a, w, h);
  // crecer: los corrimientos de siempre (de a `s` puntos), primero a lo ancho y después a lo alto
  const crecer = (n: number) => { const x1 = new Uint8Array(W * H), r = new Uint8Array(W * H);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cuerpo[y * w + x]) { const o = (y + 2 * s) * W + x + 2 * s; for (let d = -n; d <= n; d++) x1[o + d * s] = 1; }
    for (let y = 2 * s; y < h + 2 * s; y++) for (let x = 0, i = y * W; x < W; x++, i++) if (x1[i]) for (let d = -n; d <= n; d++) r[i + d * s * W] = 1; return r; };
  const claro = crecer(2), oscuro = crecer(1), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); if (!c) return null;
  const im = c.createImageData(W, H), d = im.data, mez = (p: number, q: number, u: number) => p + (q - p) * u;
  for (let y = 0, i = 0; y < H; y++) {
    const v = (y + 0.5) / H, u = v < 0.5 ? v * 2 : (v - 0.5) * 2, A = v < 0.5 ? [226, 236, 255, 0.95] : [196, 212, 240, 0.7], B = v < 0.5 ? [196, 212, 240, 0.7] : [160, 178, 214, 0.5], R = mez(A[0]!, B[0]!, u), Ve = mez(A[1]!, B[1]!, u), Az = mez(A[2]!, B[2]!, u), al = mez(A[3]!, B[3]!, u) * 255;
    for (let x = 0; x < W; x++, i++) { if (!claro[i]) continue; const bx = x - 2 * s, by = y - 2 * s; if (bx >= 0 && by >= 0 && bx < w && by < h && a[by * w + bx]) continue; const j = i * 4;
      if (oscuro[i]) { d[j] = 9; d[j + 1] = 10; d[j + 2] = 18; d[j + 3] = 255; } else { d[j] = R; d[j + 1] = Ve; d[j + 2] = Az; d[j + 3] = al; } }
  }
  c.putImageData(im, 0, 0); return cv;
}
/** La silueta sin sus pedazos sueltos chicos: queda lo conectado de más de 2 % de los puntos o de 24 puntos. */
function sinPedazos(a: Uint8Array, W: number, H: number): Uint8Array {
  const comp = new Int32Array(W * H).fill(-1), tam: number[] = [], pila: number[] = []; let total = 0;
  for (let i = 0; i < W * H; i++) { if (!a[i] || comp[i]! >= 0) continue; const id = tam.length; let n = 0; comp[i] = id; pila.push(i);
    while (pila.length) { const k = pila.pop()!; n++; const kx = k % W, ky = (k / W) | 0;
      for (let y = Math.max(0, ky - 1); y <= Math.min(H - 1, ky + 1); y++) for (let x = Math.max(0, kx - 1); x <= Math.min(W - 1, kx + 1); x++) { const m = y * W + x; if (a[m] && comp[m]! < 0) { comp[m] = id; pila.push(m); } } }
    tam.push(n); total += n; }
  if (tam.length < 2) return a; const min = Math.max(24, total * 0.02), r = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) if (comp[i]! >= 0 && tam[comp[i]!]! >= min) r[i] = 1; return r;
}
// el cuadro sin los pedazos sueltos chicos (chispas, gotas, motas): solo queda lo conectado de más de 2 % de los puntos o 24 puntos
function sinSueltos(im: CanvasImageSource, q: Cuadro): HTMLCanvasElement | null {
  try {
    const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const x = c.getContext('2d', { willReadFrequently: true })!;
    x.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); const d = x.getImageData(0, 0, q.w, q.h), a = d.data, W = q.w, H = q.h;
    const comp = new Int32Array(W * H).fill(-1), tam: number[] = []; let total = 0; const pila: number[] = [];
    for (let i = 0; i < W * H; i++) { if (a[i * 4 + 3] < 40 || comp[i] >= 0) continue; const id = tam.length; let n = 0; comp[i] = id; pila.push(i);
      while (pila.length) { const k = pila.pop()!; n++; const kx = k % W, ky = (k / W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = kx + dx, ny = ky + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const m = ny * W + nx; if (comp[m] < 0 && a[m * 4 + 3] >= 40) { comp[m] = id; pila.push(m); } } }
      tam.push(n); total += n; }
    if (tam.length < 2) return c;
    const min = Math.max(24, total * 0.02);
    for (let i = 0; i < W * H; i++) { const id = comp[i]; if (id >= 0 && tam[id] < min) a[i * 4 + 3] = 0; else if (id < 0) a[i * 4 + 3] = 0; }
    x.putImageData(d, 0, 0); return c;
  } catch { return null; }
}
// la sombra de contacto: una elipse en tres bandas de pixel (más oscura al centro), hecha una vez a 32 x 10
let sombraCv: HTMLCanvasElement | null = null;
function sombra(): HTMLCanvasElement | null {
  if (sombraCv || typeof document === 'undefined') return sombraCv;
  const cv = document.createElement('canvas'); cv.width = 32; cv.height = 10; const c = cv.getContext('2d')!; const im = c.createImageData(32, 10);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 32; x++) { const u = (x + 0.5 - 16) / 16, v = (y + 0.5 - 5) / 5, d = u * u + v * v; if (d > 1) continue;
    const a = d < 0.3 ? 0.62 : d < 0.65 ? 0.42 : 0.22, i = (y * 32 + x) * 4; im.data[i] = 8; im.data[i + 1] = 10; im.data[i + 2] = 18; im.data[i + 3] = Math.round(a * 255); }
  c.putImageData(im, 0, 0); sombraCv = cv; return cv;
}

/**
 * Antes de pintar el cuerpo de un monstruo vivo: la sombra a sus pies y su contorno si se pierde en el piso. `cuadro` es el número del
 * cuadro de dibujo (para sumar el costo por cuadro).
 */
export function legibleMonstruo(ctx: CanvasRenderingContext2D, j: Juego, m: any, q: Cuadro, px: number, py: number, esc: number, cuadro: number, luz = 0) {
  if (monLegibleViejo() || !q) return;
  const t0 = performance.now(); if (cuadro !== ultimoCuadro) { ultimoCuadro = cuadro; costo.cuadros++; }
  try {
    const z = j.zona; if (z.tipo === 'pueblo') return;
    const sp = (m.def?.sprite ?? m.def?.id ?? '') as string, cc = colorCuerpo(sp, q); if (!cc) return;
    const bx = Math.floor(m.x / 5), by = Math.floor(m.y / 5), pz = z.pisos?.[by * z.tw + bx] as { id: string } | null | undefined, cp = pz?.id ? colorPiso(pz.id) : null;
    const osc = Math.max(0, Math.min(1, (z as any).oscuridad ?? 0));
    const meta = cp && (ZONAS_LEGIBLES.test(z.id) || (window as any).__monstruoLegibleTodo) ? parecido(cc, cp) : 0;
    let e = estados.get(m); const ahora = performance.now() / 1000;
    if (!e) { e = { k: meta, t: ahora }; estados.set(m, e); }
    const dt = Math.min(0.1, Math.max(0, ahora - e.t)); e.t = ahora; const f = Math.min(1, dt / 0.4);
    e.k += (meta - e.k) * f;
    const dbg = (window as any).__monK; if (dbg) dbg[m.id] = { sp, k: +e.k.toFixed(2), piso: pz?.id, osc }; // (pruebas: t3900)
    const k = e.k; if (k < 0.03) return;
    const su = ctx.imageSmoothingEnabled, ga = ctx.globalAlpha; ctx.imageSmoothingEnabled = false;
    // la sombra de contacto, del ancho del cuerpo a los pies
    { const sv = sombra(); if (sv) { const ancho = Math.max(18, Math.min(70, q.w * 0.55)) * esc, alto = ancho * 0.3;
      ctx.globalAlpha = ga * 0.6 * k; ctx.drawImage(sv, Math.round(px - ancho / 2), Math.round(py - alto / 2), Math.round(ancho), Math.round(alto)); } }
    // el contorno de dos tonos
    const s = Math.max(1, Math.round(1 / Math.max(0.35, esc))), cv = contornoDe(q, s);
    // (25 dic: junto a un fuego el cuerpo ya se despega solo por su lado de luz y su sombra, y el punto claro, encendido por la luz, era un filo blanco de calcomanía)
    const kf = (window as any).__cuerpoLavado ? 1 : 1 - 0.85 * Math.min(1, luz * 1.2);
    if (cv) { ctx.globalAlpha = ga * Math.min(1, 0.95 * k) * kf; ctx.drawImage(cv, 0, 0, cv.width, cv.height, px - (q.ax + 2 * s) * esc, py - (q.ay + 2 * s) * esc, cv.width * esc, cv.height * esc); costo.dibujados++; }
    ctx.globalAlpha = ga; ctx.imageSmoothingEnabled = su;
  } finally { costo.ms += performance.now() - t0; }
}
