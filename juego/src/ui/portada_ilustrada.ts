// La portada ilustrada (dic 2026): la ilustración de Santa Oria en llamas (pintada fuera del juego y extendida a lo ancho
// y a lo alto) pasada a pixel en el momento, al tamaño de cada pantalla, con su paleta y trama Bayer, en capas que se corren
// con el ratón, y encima lo vivo en código: los vitrales, la puerta y el techo que laten y arden, el humo, las brasas y la
// ceniza, la niebla en tres bandas (la de la puerta se enciende), la luna con su halo y las nubes que le pasan delante, los
// relámpagos lejanos (por acc.destellos), los ahorcados que se mecen, las urracas que se van y vuelven, y el monje de la
// vela que sube despacio por el camino hasta la puerta.
// Las capas las hornea juego/hornear/portada_ilustrada/ (maestro.py, capas.py, paleta.py) en portada/ilustrada/.
// `__portadaIlustradaVieja` vuelve a la portada de antes entera (la escena de pixel3, portada_pixel.ts).
// Ganchos de prueba: `__relampagoYa`, `__monjeEn` (0 a 1, dónde va el monje), `__urracaYa` (que se vaya una), `__portadaIlustrada`.
import { ctx, E, W, H } from '../nucleo/lienzo';
import { BASE } from '../motor/assets';
import { acc } from '../nucleo/accesible';
import { Sonido } from '../audio/sonido';

// (si la escena o una de sus imágenes no baja, la portada vuelve a la de pixel3 en vez de quedarse esperando para siempre)
let falla = false;
export const ilustrada = () => !(window as any).__portadaIlustradaVieja && !falla;
const RAIZ = () => (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? './mov/extra/portada/' : BASE + 'portada/') + 'ilustrada/';
const RAIZ3 = () => (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? './mov/extra/portada/' : BASE + 'portada/') + 'pixel3/';
let esc: any = null, pidio = false;
const imgs = new Map<string, HTMLImageElement>();
const pedir = (a: string, raiz = RAIZ()) => { const k = raiz + a; let im = imgs.get(k); if (im) return im; im = new Image(); im.decoding = 'async'; im.onerror = () => { falla = true; }; im.src = k; imgs.set(k, im); im.decode?.().catch(() => { /* nada */ }); return im; };
const lista = (a: string, raiz = RAIZ()) => { const im = pedir(a, raiz); return im.complete && im.naturalWidth ? im : null; };
const archivos = (m: any): string[] => [...m.capas.map((c: any) => c.archivo), ...m.fuegos.map((c: any) => c.archivo), ...m.colgados.map((c: any) => c.archivo),
  ...m.urracas.flatMap((u: any) => [u.archivo, u.remiendo]), m.monje.archivo];

export function prepararIlustrada() {
  if (pidio) return; pidio = true;
  const t0 = performance.now();
  fetch(RAIZ() + 'escena.json').then((r) => { if (!r.ok) throw new Error('sin escena'); return r.json(); }).then((m) => { esc = m; for (const a of archivos(m)) pedir(a); pedir('urraca_vuelo.png', RAIZ3()); })
    .catch(() => { falla = true; });
  // (y si en 12 s no terminó de bajar, también: mejor la de antes que una portada en negro)
  setTimeout(() => { if (!ilustradaLista()) falla = true; void t0; }, 12000);
}
export const ilustradaLista = () => !!esc && archivos(esc).every((a) => !!lista(a));

// ------------------------------------------------------------------ la paleta y la trama
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const FUEGO = ['#3a1a0a', '#5e2a0e', '#884414', '#b66a20', '#de9a3e', '#f6cc76', '#ffeebc'];
const fr = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);
/** Cuánto empuja la trama (en niveles de 0 a 255) antes de buscar el color: lo justo para que los degradés del cielo no se
 * hagan escalones, sin volver arena lo oscuro. */
const TRAMA = 13;
let lut: Uint8Array | null = null, pal: number[][] = [];
// (64 niveles por canal con la raíz: más pasos en lo oscuro, que es casi toda la escena)
const NIV = 64, bin = (v: number) => Math.min(NIV - 1, Math.round(Math.sqrt(Math.max(0, v) / 255) * (NIV - 1)));
function lab(r: number, g: number, b: number): [number, number, number] {
  const f = (c: number) => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const h = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = h(x), fy = h(y), fz = h(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
/** El color de la paleta más cercano (en Lab) para cada caja de color: se busca la primera vez que hace falta (255 = sin
 * buscar todavía; de las 262 mil cajas una portada usa unas decenas de miles). */
let pl: [number, number, number][] = [];
const CEN = Array.from({ length: NIV }, (_, i) => 255 * Math.pow(i / (NIV - 1), 2));
function armarLut() {
  if (lut) return lut;
  pal = esc.paleta.map((h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  pl = pal.map((c) => lab(c[0], c[1], c[2]));
  lut = new Uint8Array(NIV * NIV * NIV).fill(255);
  return lut;
}
function cercano(i: number): number {
  const b = i % NIV, g = Math.floor(i / NIV) % NIV, r = Math.floor(i / (NIV * NIV));
  const [L, A, B] = lab(CEN[r], CEN[g], CEN[b]); let m = 0, md = 1e9;
  for (let k = 0; k < pl.length; k++) { const p = pl[k], d = (p[0] - L) ** 2 + (p[1] - A) ** 2 + (p[2] - B) ** 2; if (d < md) { md = d; m = k; } }
  lut![i] = m; return m;
}
/** Achica una imagen a (w, h) con buen filtro (de a mitades, como un mipmap, y al final el resto). */
function achicar(im: CanvasImageSource, sw: number, sh: number, w: number, h: number): HTMLCanvasElement {
  let src: CanvasImageSource = im, cw = sw, ch = sh;
  while (cw / 2 >= w * 1.0001 && ch / 2 >= h * 1.0001) {
    const c = document.createElement('canvas'); c.width = Math.ceil(cw / 2); c.height = Math.ceil(ch / 2);
    const q = c.getContext('2d')!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, cw, ch, 0, 0, c.width, c.height);
    src = c; cw = c.width; ch = c.height;
  }
  const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
  const q = c.getContext('2d', { willReadFrequently: true })!; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high';
  q.drawImage(src, 0, 0, cw, ch, 0, 0, c.width, c.height); return c;
}
/**
 * Pasa una imagen a pixel: la achica a (w, h) y lleva cada punto al color de la paleta con la trama Bayer (anclada a la
 * escena con ox, oy, para que las capas no tiemblen entre sí). El alfa también va a trama: entero o nada. `nivel` (0 a 1)
 * deja pasar solo esa parte del alfa (los fuegos que laten en cuatro escalones, siempre colores de la paleta).
 */
function aPixel(im: CanvasImageSource, sw: number, sh: number, w: number, h: number, ox = 0, oy = 0, nivel = 1, chico?: HTMLCanvasElement): HTMLCanvasElement {
  const c = chico ?? achicar(im, sw, sh, w, h), q = c.getContext('2d', { willReadFrequently: true })!;
  const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
  const d = q.getImageData(0, 0, c.width, c.height), o = new ImageData(c.width, c.height), L = armarLut();
  const s = d.data, t = o.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4, bz = BAYER[(((y + oy) & 3) << 2) | ((x + ox) & 3)];
    const a = s[i + 3] / 255 * nivel; if (a <= bz) continue;
    const e = (bz - 0.5) * TRAMA, r = s[i] + e, g = s[i + 1] + e, b = s[i + 2] + e;
    const j = (bin(r) * NIV + bin(g)) * NIV + bin(b), li = L[j], p = pal[li === 255 ? cercano(j) : li];
    t[i] = p[0]; t[i + 1] = p[1]; t[i + 2] = p[2]; t[i + 3] = 255;
  }
  out.getContext('2d')!.putImageData(o, 0, 0); return out;
}

// ------------------------------------------------------------------ lo armado para una escala (se rehace si cambia)
interface Hecho { ms: number; capas: Map<string, { c: HTMLCanvasElement; x: number; y: number }>; fuegos: { id: string; capa: string; x: number; y: number; niv: HTMLCanvasElement[] }[];
  colgados: { c: HTMLCanvasElement; x: number; y: number; nudo: [number, number]; cuello: [number, number] }[];
  urracas: { c: HTMLCanvasElement; rem: HTMLCanvasElement; x: number; y: number; rx: number; ry: number; pata: [number, number] }[];
  monje: Map<number, HTMLCanvasElement>; ms0: number }
let hecho: Hecho | null = null, msVisto = 0, tVisto = 0;
function armar(ms: number): Hecho {
  if (hecho && Math.abs(hecho.ms - ms) < 1e-6) return hecho;
  const t0 = performance.now();
  const capas = new Map<string, { c: HTMLCanvasElement; x: number; y: number }>();
  const caja = (b: number[]) => { const x = Math.round(b[0] * ms), y = Math.round(b[1] * ms); return { x, y, w: Math.max(1, Math.round((b[0] + b[2]) * ms) - x), h: Math.max(1, Math.round((b[1] + b[3]) * ms) - y) }; };
  for (const cp of esc.capas) {
    const im = lista(cp.archivo)!, k = caja(cp.caja);
    capas.set(cp.id, { c: aPixel(im, im.naturalWidth, im.naturalHeight, k.w, k.h, k.x, k.y), x: k.x, y: k.y });
  }
  const fuegos = esc.fuegos.map((f: any) => {
    const im = lista(f.archivo)!, k = caja(f.caja), ch = achicar(im, im.naturalWidth, im.naturalHeight, k.w, k.h);
    return { id: f.id, capa: f.capa, x: k.x, y: k.y, niv: [0.25, 0.5, 0.75, 1].map((n) => aPixel(im, 0, 0, k.w, k.h, k.x, k.y, n, ch)) };
  });
  const colgados = esc.colgados.map((g: any) => {
    const im = lista(g.archivo)!, k = caja([g.x, g.y, g.w, g.h]);
    return { c: aPixel(im, im.naturalWidth, im.naturalHeight, k.w, k.h, k.x, k.y), x: k.x, y: k.y, nudo: [Math.round(g.nudo[0] * ms), Math.round(g.nudo[1] * ms)], cuello: [Math.round(g.cuello[0] * ms), Math.round(g.cuello[1] * ms)] };
  });
  const urracas = esc.urracas.map((u: any) => {
    const im = lista(u.archivo)!, rm = lista(u.remiendo)!, k = caja([u.x, u.y, u.w, u.h]), kr = caja([u.rx, u.ry, rm.naturalWidth, rm.naturalHeight]);
    return { c: aPixel(im, im.naturalWidth, im.naturalHeight, k.w, k.h, k.x, k.y), rem: aPixel(rm, rm.naturalWidth, rm.naturalHeight, kr.w, kr.h, kr.x, kr.y), x: k.x, y: k.y, rx: kr.x, ry: kr.y, pata: [u.pata[0] * ms, u.pata[1] * ms] };
  });
  hecho = { ms, capas, fuegos, colgados, urracas, monje: new Map(), ms0: ms };
  (window as any).__ilustradaArmar = Math.round(performance.now() - t0);
  return hecho;
}
/** El monje a la altura que pide (en puntos de la escena), pasado a pixel la primera vez (se guardan unas 16 alturas). */
function monjeA(hh: number): HTMLCanvasElement | null {
  const m = esc.monje, im = lista(m.archivo); if (!im || !hecho) return null;
  const alto = Math.max(6, Math.round(hh)); let c = hecho.monje.get(alto); if (c) return c;
  const w = Math.max(2, Math.round(m.w * alto / m.h));
  c = aPixel(im, im.naturalWidth, im.naturalHeight, w, alto, 0, 0); hecho.monje.set(alto, c); return c;
}

/** Un sprite de luz redonda hecho a trama (sin degradé liso): se suma. Uno por color y radio, una sola vez. */
const luces = new Map<string, HTMLCanvasElement>();
function luzTrama(r: number, rgb: [number, number, number], k = 1.6): HTMLCanvasElement {
  r = Math.max(2, Math.round(r));
  const key = r + ':' + rgb.join(',') + ':' + k; let c = luces.get(key); if (c) return c;
  const n = r * 2 + 1; c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d')!, im = q.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x - r, y - r) / r; if (d >= 1) continue;
    const v = Math.pow(1 - d, k), lv = Math.min(3, Math.floor(v * 3 + BAYER[(y % 4) * 4 + (x % 4)]));
    if (lv <= 0) continue; const i = (y * n + x) * 4, a = [0, 0.33, 0.62, 1][lv];
    im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = 255 * a;
  }
  q.putImageData(im, 0, 0); luces.set(key, c); return c;
}
/** Una tira de niebla que se repite a lo ancho (ruido de valor en dos octavas), a trama de tres escalones. Una por clave. */
const nieblas = new Map<string, HTMLCanvasElement>();
function tiraNiebla(w: number, h: number, rgb: [number, number, number], semilla: number, densa: number, suelta = false): HTMLCanvasElement {
  const key = [w, h, rgb.join(','), semilla, densa, suelta].join(':'); let c = nieblas.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d')!, im = q.createImageData(w, h);
  const per = 8, vr = (x: number, y: number, s: number, p: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const v = (a: number, b: number) => hsh(((a % p) + p) % p * 57 + b * 131 + s * 17);
    const A = v(ix, iy), B = v(ix + 1, iy), C = v(ix, iy + 1), D = v(ix + 1, iy + 1); return A + (B - A) * ux + (C - A) * uy + (A - B - C + D) * ux * uy;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    let f = 0.62 * vr(u * per, v * 2.2, semilla, per) + 0.38 * vr(u * per * 2.5, v * 5, semilla + 9, per * 2.5);
    // la banda: densa en el medio, se deshace arriba y abajo
    // (suelta: un jirón que se deshace también a los lados, no una tira que se repite)
    const banda = Math.max(0, 1 - Math.abs(v - 0.55) / 0.45) * (suelta ? Math.min(1, Math.sin(Math.PI * u) * 1.6) : 1);
    f = (f - 0.42) * 2.2 * banda * banda * (3 - 2 * banda) * densa;
    const lv = Math.min(3, Math.floor(f * 3 + BAYER[(y % 4) * 4 + (x % 4)]));
    if (lv <= 0) continue; const i = (y * w + x) * 4;
    im.data[i] = rgb[0]; im.data[i + 1] = rgb[1]; im.data[i + 2] = rgb[2]; im.data[i + 3] = [0, 0.3, 0.55, 0.8][lv] * 255;
  }
  q.putImageData(im, 0, 0); nieblas.set(key, c); return c;
}
/** El velo que hace leer el título (arriba) y el menú (a la izquierda), a trama, del tamaño de la vista. */
let velo: HTMLCanvasElement | null = null, veloK = '';
function veloDe(w: number, h: number, vertical: boolean, catX: number) {
  const key = [w, h, vertical, Math.round(catX)].join(':');
  if (velo && veloK === key) return velo;
  veloK = key; velo = velo ?? document.createElement('canvas'); velo.width = w; velo.height = h;
  const q = velo.getContext('2d')!, im = q.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    // arriba (el título) y la izquierda de abajo (el menú); las esquinas como viñeta
    const arriba = Math.max(0, 1 - v / (vertical ? 0.34 : 0.42)) * (vertical ? 0.75 : 0.6) * Math.min(1, Math.max(0.35, (catX - x) / (w * 0.12) + 0.35));
    const menu = vertical ? Math.max(0, (v - 0.62) / 0.38) * 0.8 : Math.max(0, 1 - u / 0.4) * Math.max(0, (v - 0.4) / 0.6) * 0.72;
    const dx = (u - 0.5) * 2, dy = (v - 0.48) * 2, vin = Math.max(0, Math.hypot(dx * 0.8, dy) - 0.78) / 0.5;
    const val = Math.min(0.92, Math.max(arriba, menu) + vin * vin * 0.6);
    const lv = Math.floor(val * 5 + BAYER[(y % 4) * 4 + (x % 4)]);
    if (lv <= 0) continue; const i = (y * w + x) * 4; im.data[i] = 3; im.data[i + 1] = 3; im.data[i + 2] = 5; im.data[i + 3] = Math.min(5, lv) / 5 * 235;
  }
  q.putImageData(im, 0, 0); return velo;
}

// ------------------------------------------------------------------ estado
interface Px { x: number; y: number; vx: number; vy: number; v: number; d: number; c: number }
const ceniza: Px[] = [], brasas: Px[] = [], humo: Px[] = [];
let camX = 0, camY = 0, tPrev = -1;
let lz: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null;
let rayo = { t0: -1, prox: 6.5, x: 0, y: 0, pts: [] as [number, number][], bolt: false, trueno: false };
const vuelo = [{ t0: -1, prox: 9 }, { t0: -1, prox: 23 }, { t0: -1, prox: 37 }];
/** La urraca en vuelo de la escena de pixel (pixel3) llevada a la noche de la ilustración: más oscura y fría. */
let vueloO: HTMLCanvasElement | null = null;
function vueloOscuro() {
  if (vueloO) return vueloO; const im = lista('urraca_vuelo.png', RAIZ3()); if (!im) return null;
  vueloO = document.createElement('canvas'); vueloO.width = im.naturalWidth; vueloO.height = im.naturalHeight;
  const q = vueloO.getContext('2d')!; q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.55; q.fillStyle = '#0a0b10'; q.fillRect(0, 0, vueloO.width, vueloO.height);
  return vueloO;
}
/** El viento: ráfagas cada 11 a 20 s (sube en 1,8 s y se calma en unos 3). Sale del tiempo. */
function rafaga(t: number): number {
  let gg = 0; const k0 = Math.floor((t - 6) / 15);
  for (let kk = k0 - 2; kk <= k0 + 1; kk++) {
    if (kk < 0) continue;
    const u = t - (6 + kk * 15 + hsh(kk + 3) * 6), f = 0.55 + 0.45 * hsh(kk + 11);
    if (u > 0) gg += f * (u < 1.8 ? 0.5 - 0.5 * Math.cos(Math.PI * u / 1.8) : Math.exp(-(u - 1.8) / 3.2));
  }
  return Math.min(1, gg);
}
/** El camino del monje (los pies, en puntos de la maestra) y su tamaño en cada tramo: sube del camino a la escalinata. */
const CAMINO: [number, number, number][] = [[1628, 1300, 1.62], [1672, 1120, 1.3], [1700, 1010, 1.1], [1708, 953, 1.0], [1738, 905, 0.86], [1768, 850, 0.72], [1800, 796, 0.58]];
function enCamino(u: number): [number, number, number] {
  // la distancia del camino por tramos (u de 0 a 1 = de abajo a la puerta)
  const lens = CAMINO.slice(1).map((p, i) => Math.hypot(p[0] - CAMINO[i][0], p[1] - CAMINO[i][1]));
  let d = u * lens.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) { const k = Math.min(1, d / lens[i]), a = CAMINO[i], b = CAMINO[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    d -= lens[i];
  }
  return CAMINO[CAMINO.length - 1];
}

/** Dibuja la escena. Devuelve dónde quedó la puerta (puntos del aparato) y la catedral (puntos lógicos, como W y H). */
export function dibujarIlustrada(t: number, k: number, sacude: { dx: number; dy: number }): { puerta: [number, number]; catedral: number[] } | null {
  if (!esc) return null;
  const w = window as any, DW = ctx.canvas.width, DH = ctx.canvas.height, vertical = DH > DW, tactil = !!E.tactil;
  // puntos del aparato por punto de la escena: unos 600 de alto como mucho (2 en 1080 y en 720), sin bajar de unos 300 de
  // ancho en el teléfono parado (ahí 1)
  const s = Math.max(1, Math.min(Math.ceil(DH / 600), Math.floor(Math.min(DW, DH) / 300)));
  const Wl = Math.ceil(DW / s), Hl = Math.ceil(DH / s);
  // ---- el encuadre: la catedral (sus agujas y la puerta) entera y grande, a la derecha (al medio en vertical), y la
  // ilustración cubriendo toda la vista (si algo quedara afuera, se acerca)
  const CV = esc.catedral ?? [1600, 425, 2066, 792], cw = CV[2] - CV[0], chh = CV[3] - CV[1];
  const asp = Wl / Hl;
  let ms: number, ox: number, oy: number;
  if (vertical) {
    ms = Math.min(Wl * 0.94 / cw, Hl * 0.42 / chh); ox = Wl / 2 - (CV[0] + cw / 2) * ms; oy = Hl * 0.27 - CV[1] * ms;
  } else {
    // (la catedral pesa más en las pantallas angostas: en 4:3 el título va arriba a la izquierda y ella sube)
    const fc = asp < 1.5 ? 0.5 : asp < 1.9 ? 0.52 : tactil ? 0.5 : 0.56;
    ms = Hl * fc / chh; ox = Wl * (asp < 1.5 ? 0.975 : 0.965) - CV[2] * ms; oy = Hl * (asp < 1.5 ? 0.24 : 0.215) - CV[1] * ms;
  }
  // que la maestra cubra toda la vista
  const MW = esc.w, MH = esc.h, holg = 8;
  ms = Math.max(ms, (Wl + 2 * holg) / MW, (Hl + 2 * holg) / MH);
  ox = Math.min(-holg, Math.max(Wl + holg - MW * ms, ox)); oy = Math.min(-holg, Math.max(Hl + holg - MH * ms, oy));
  // (escala en pasos de 1/200: no se rearma por un punto de diferencia al girar o cambiar el tamaño)
  ms = Math.round(ms * 400) / 400;
  // (al estirar la ventana se pide otra escala en cada cuadro: se rearma cuando se queda quieta un cuarto de segundo)
  const ahora = performance.now();
  if (hecho && hecho.ms !== ms) { if (msVisto !== ms) { msVisto = ms; tVisto = ahora; } if (ahora - tVisto < 250) ms = hecho.ms; }
  const hh = armar(ms);
  if (!lz) { lz = document.createElement('canvas'); g = lz.getContext('2d')!; }
  if (lz.width !== Wl || lz.height !== Hl) { lz.width = Wl; lz.height = Hl; }
  const q = g!; q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  q.fillStyle = '#050506'; q.fillRect(0, 0, Wl, Hl);
  const dt = tPrev < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
  // ---- la cámara: el ratón la corre un poco (suave) y respira despacio; cada capa se corre según lo cerca que está
  const mx = E.x / Math.max(1, W) - 0.5, my = E.y / Math.max(1, H) - 0.5;
  camX += ((Number.isFinite(mx) && !tactil ? mx : 0) * 2 * 5 + Math.sin(t * 2 * Math.PI / 46) * 1.5 - camX) * Math.min(1, dt * 2.2);
  camY += ((Number.isFinite(my) && !tactil ? my : 0) * 2 * 2 + Math.sin(t * 2 * Math.PI / 61) * 0.6 - camY) * Math.min(1, dt * 2.2);
  const X0 = Math.round(ox), Y0 = Math.round(oy);
  const des = (par: number): [number, number] => [X0 + Math.round(-camX * par), Y0 + Math.round(-camY * par)];
  /** Un punto de la maestra en la vista, en la capa de paralaje par. */
  const P = (x: number, y: number, par: number): [number, number] => { const [a, b] = des(par); return [a + x * ms, b + y * ms]; };
  const PAR: Record<string, number> = { lejos: 0.15, catedral: 0.45, cerca: 1 };
  const capa = (id: string) => { const c = hh.capas.get(id); if (!c) return; const [a, b] = des(PAR[id]); q.drawImage(c.c, a + c.x, b + c.y); };
  const punto = (x: number, y: number, col: string, a = 1, ww = 1, h2 = 1) => { q.globalAlpha = a; q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), ww, h2); };
  const sumar = (c: HTMLCanvasElement, x: number, y: number, a: number, ww?: number, h2?: number) => {
    if (a <= 0.004) return; q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, a);
    if (ww) q.drawImage(c, Math.round(x), Math.round(y), Math.round(ww), Math.round(h2 ?? ww)); else q.drawImage(c, Math.round(x), Math.round(y));
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  };
  const r = (v: number) => Math.max(2, Math.round(v * ms));   // un radio de la maestra en la escena
  const lat = (fase: number) => 0.78 + 0.1 * Math.sin(t * 2.3 + fase) + 0.12 * Math.sin(t * 6.1 + fase * 3) * Math.sin(t * 0.9 + fase);

  // ================================================================== lejos: el cielo, la luna, los montes y el pueblo
  capa('lejos');
  const LU = esc.luna ?? [1652, 560, 40];
  {
    const [lx, ly] = P(LU[0], LU[1], 0.15), lr = LU[2] * ms;
    sumar(luzTrama(lr * 3.2, [54, 60, 74], 1.4), lx - lr * 3.2, ly - lr * 3.2, (0.42 + 0.06 * Math.sin(t * 0.4)) * k);
    sumar(luzTrama(lr * 1.6, [70, 76, 90], 1.1), lx - lr * 1.6, ly - lr * 1.6, 0.45 * k);
    // las nubes que pasan delante de la luna: tiras oscuras con el canto encendido, despacio
    const nb = tiraNiebla(Math.max(64, Math.round(lr * 9)), Math.max(8, Math.round(lr * 1.1)), [44, 47, 56], 3, 1.25, true);
    const nbF = tiraNiebla(Math.max(64, Math.round(lr * 9)), Math.max(8, Math.round(lr * 1.1)), [120, 126, 140], 3, 0.8, true);
    for (let i = 0; i < 2; i++) {
      const per = nb.width + lr * 8, u = ((t * (2.2 + i * 1.3) * ms * 4 + i * per * 0.55) % per) - lr * 4 - nb.width / 2;
      const yy = ly - lr * (0.5 - i * 0.9);
      q.globalAlpha = 0.85 * k; q.drawImage(nb, Math.round(lx + u), Math.round(yy));
      sumar(nbF, lx + u, yy - 1, 0.22 * k);
    }
    q.globalAlpha = 1;
  }
  nubesAltas();
  relampago();
  // la niebla de lejos: entre el pueblo y la loma, se corre despacio a la derecha
  banda(esc.nieblas?.[0] ?? [1300, 880, 60], 0.2, [60, 66, 78], 1, 3.5, 0.7);

  // ================================================================== la catedral y su fuego
  capa('catedral');
  fuegos('catedral');
  llamasTecho();
  humoTecho();
  {
    // la puerta echa su luz en la escalinata y la niebla de la loma
    const PU = esc.puerta ?? [1815, 760];
    const [px, py] = P(PU[0], PU[1], 0.45);
    sumar(luzTrama(r(70), [150, 66, 20], 1.5), px - r(70) * 1.6, py - r(20), 0.42 * lat(0) * k, r(70) * 3.2, r(70) * 1.5);
    sumar(luzTrama(r(34), [210, 110, 40], 1.2), px - r(34), py - r(50), 0.3 * lat(1) * k);
  }
  banda(esc.nieblas?.[1] ?? [1500, 925, 70], 0.5, [68, 72, 84], 2, 6, 0.85);
  { // la niebla que pasa delante de la loma toma la lumbre de la puerta
    const PU = esc.puerta ?? [1815, 760], [px, py] = P(PU[0], PU[1] + 150, 0.5);
    sumar(luzTrama(r(120), [120, 52, 18], 1.6), px - r(120) * 1.5, py - r(120) * 0.5, 0.3 * lat(2) * k, r(120) * 3, r(120));
  }

  // ================================================================== cerca: la tierra, el árbol, los ahorcados, el monje
  capa('cerca');
  fuegos('cerca');
  colgados();
  urracas();
  monje();
  brasasYCeniza();
  banda(esc.nieblas?.[2] ?? [1200, 1150, 90], 1.15, [52, 56, 66], 3, 9, 0.55);
  // el velo del título y el menú
  const [cx0] = P(CV[0], 0, 0.45);
  q.globalAlpha = 1; q.drawImage(veloDe(Wl, Hl, vertical, cx0), 0, 0);

  // ---- al aparato: puntos enteros, sin suavizar
  const ka = Math.abs(ctx.getTransform().a) || 1;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DW, DH);
  const dx = Math.floor((DW - Wl * s) / 2) + Math.round(sacude.dx * ka), dy = Math.floor((DH - Hl * s) / 2) + Math.round(sacude.dy * ka);
  ctx.globalAlpha = Math.min(1, Math.max(0, k)); ctx.drawImage(lz, 0, 0, Wl, Hl, dx, dy, Wl * s, Hl * s);
  ctx.restore();
  const PU = esc.puerta ?? [1815, 760], [pxp, pyp] = P(PU[0], PU[1] - 20, 0.45);
  const [a0, b0] = P(CV[0], CV[1], 0.45), [a1, b1] = P(CV[2], CV[3], 0.45);
  // (lo que el título tiene que esquivar a su altura: el borde de la catedral en las filas del título y, menos en el
  //  teléfono, donde el título no tiene a dónde correrse, la luna con su halo)
  let izq = Infinity;
  for (const [py, px] of esc.perfil ?? [[CV[1], CV[0]]]) { const [a, b] = P(px, py, 0.45); if (b < Hl * 0.5) izq = Math.min(izq, a); }
  if (!tactil) { const [lx0, ly0] = P(LU[0] - LU[2] * 1.5, LU[1] - LU[2], 0.15); if (ly0 < Hl * 0.5) izq = Math.min(izq, lx0); }
  if (!Number.isFinite(izq)) izq = a0;
  w.__portadaIlustrada = { s, ms, Wl, Hl, ox: X0, oy: Y0, armar: w.__ilustradaArmar };
  return { puerta: [dx + pxp * s, dy + pyp * s], catedral: [(dx + a0 * s) / ka, (dy + b0 * s) / ka, (dx + a1 * s) / ka, (dy + b1 * s) / ka, (dx + izq * s) / ka] };

  // ------------------------------------------------------------------ lo vivo
  function banda(def: number[], par: number, rgb: [number, number, number], semilla: number, vel: number, alfa: number) {
    // una tira de niebla a lo ancho de la vista, a la altura def[1] de la maestra, que se corre con el viento
    const hB = Math.max(6, Math.round(def[2] * ms)), wB = 256, tira = tiraNiebla(wB, hB, rgb, semilla, 1);
    const [, yy] = P(0, def[1], par), off = ((t * vel * (1 + 0.6 * rafaga(t))) % wB + wB) % wB;
    q.globalAlpha = alfa * k;
    for (let x = -wB + Math.round(off) - Math.round(camX * par) % wB; x < Wl; x += wB) q.drawImage(tira, x, Math.round(yy - hB / 2));
    q.globalAlpha = 1;
  }
  function fuegos(cual: string) {
    // cada parte late a su modo: cuatro escalones a trama, siempre colores de la paleta
    for (const f of hh.fuegos) {
      if (f.capa !== cual) continue;
      const fase = hsh(f.id.length * 7 + f.x) * 6;
      const base = f.id === 'techo' ? 0.85 : f.id === 'puerta' ? 0.7 : f.id === 'suelo' ? 0.45 : 0.55;
      const v = (base * lat(fase) + 0.25 * Math.max(0, Math.sin(t * (f.id === 'techo' ? 7.3 : 3.1) + fase)) - 0.3) * 1.6 * k;
      const n = Math.min(4, Math.floor(v * 4 + 0.5)); if (n <= 0) continue;
      const [a, b] = des(PAR[cual]); q.drawImage(f.niv[n - 1], a + f.x, b + f.y);
    }
  }
  function llamasTecho() {
    // las lenguas de fuego que salen del techo roto de la nave: columnas de pixel que suben, se tuercen y se enfrían
    const TF = esc.techo ?? [1950, 600, 34];
    const [gx, gy] = P(TF[0], TF[1], 0.45), ancho = Math.max(3, Math.round(TF[2] * ms * 0.5)), alto0 = Math.max(4, Math.round(TF[2] * ms * 0.9));
    for (let c = -ancho; c <= ancho; c++) {
      const n = Math.floor(t * 11 + c * 5), lado = Math.abs(c) / ancho;
      const alto = Math.max(0, Math.round(alto0 * (1 - lado * 0.75) * (0.45 + 0.7 * hsh(n + c * 31)) * (0.8 + 0.4 * rafaga(t))));
      for (let k2 = 0; k2 < alto; k2++) {
        const x = gx + c + Math.round(Math.sin(t * 3 + k2 * 0.35 + c) * (k2 / 7)) + Math.round(k2 * 0.18 * (0.5 + rafaga(t))), y = gy - k2;
        punto(x, y, FUEGO[Math.max(0, 6 - Math.floor(k2 / Math.max(1, alto) * 6) - (lado > 0.6 ? 2 : lado > 0.3 ? 1 : 0))], 1);
      }
    }
    q.globalAlpha = 1;
    sumar(luzTrama(r(60), [180, 70, 20], 1.6), gx - r(60), gy - r(60), 0.3 * lat(4) * k);
  }
  function humoTecho() {
    // bocanadas de humo que suben del techo y se van a la derecha con el viento
    const TF = esc.techo ?? [1950, 600, 34], [ox2, oy2] = des(0.42);
    for (let i = 0; i < 34; i++) {
      const u = fr(t * (0.028 + hsh(i) * 0.016) + hsh(i + 50));
      const x = TF[0] * ms + ox2 + (hsh(i + 9) - 0.5) * 14 * ms + u * u * 260 * ms + Math.sin(t * 0.6 + i) * 5 * u * ms, y = TF[1] * ms + oy2 - u * 300 * ms;
      const rr = Math.max(1, Math.round((3 + u * 30 * (0.6 + hsh(i + 3) * 0.6)) * ms)), a = Math.min(1, u * 7) * (1 - u) * 0.6;
      q.globalAlpha = a * k; q.fillStyle = u < 0.08 ? '#4a2614' : u < 0.2 ? '#22180f' : '#121214';
      q.fillRect(Math.round(x - rr), Math.round(y - rr * 0.7), rr * 2, Math.max(1, Math.round(rr * 1.4)));
    }
    q.globalAlpha = 1;
  }
  function nubesAltas() {
    // jirones de nube que cruzan el cielo despacio (cada uno a su altura y su paso), oscuros con el canto de arriba
    // apenas encendido por la luna; dan la vuelta a la maestra entera
    const J: [number, number, number, number, number][] = [[1100, 150, 120, 4.5, 11], [800, 330, 90, 7, 12], [1300, 470, 110, 3.2, 13], [700, 610, 70, 9, 14]];
    const [ax, ay] = des(0.15);
    for (const [jw, jy, jh, vel, sem] of J) {
      const ww = Math.round(jw * ms), h2 = Math.max(6, Math.round(jh * ms));
      const cuerpo = tiraNiebla(ww, h2, [30, 32, 40], sem, 1.15, true), canto = tiraNiebla(ww, h2, [92, 98, 114], sem, 0.75, true);
      const per = esc.w * ms + ww, x = ((t * vel * ms + sem * 977 * ms) % per) - ww, y = jy * ms;
      q.globalAlpha = 0.5 * k; q.drawImage(cuerpo, Math.round(ax + x), Math.round(ay + y));
      sumar(canto, ax + x, ay + y - 1, 0.14 * k);
    }
    q.globalAlpha = 1;
  }
  function relampago() {
    // lejos, detrás de los montes: cada 9 a 18 s el cielo se enciende dos o tres veces en medio segundo y a veces baja
    // un rayo quebrado (de pixel, de 1 punto); el trueno llega después, bajo
    if (w.__relampagoYa) { w.__relampagoYa = false; rayo.prox = t; }
    if (rayo.t0 < 0 && t >= rayo.prox) {
      // (detrás de los montes que se ven: entre el árbol y la catedral, o a la derecha de la catedral si entra; nunca
      //  sobre ella). La cresta de los montes en la maestra, para que el rayo muera detrás.
      const cresta = (x: number) => (x < 1600 ? 770 + Math.max(0, x - 1450) * 0.12 : 760 - Math.min(1, (x - 2080) / 650) * 160);
      const zonas: [number, number][] = [];
      const [z0] = P(1280, 0, 0.15), [z1] = P(1560, 0, 0.15), [z2] = P(2110, 0, 0.15);
      if (z1 > 8 && z0 < Wl - 8) zonas.push([Math.max(8, z0), Math.min(Wl - 8, z1)]);
      if (z2 < Wl - 30) zonas.push([z2, Wl - 10]);
      const zz = zonas.length ? zonas[Math.floor(Math.random() * zonas.length)] : [Wl * 0.3, Wl * 0.5];
      const xr = zz[0] + Math.random() * (zz[1] - zz[0]), xm = (xr - des(0.15)[0]) / ms;
      const [, ybs] = P(xm, cresta(xm), 0.15), yt = Math.max(2, ybs - (200 + Math.random() * 160) * ms);
      const pts: [number, number][] = [[xr, yt]]; let x = xr, y = yt;
      while (y < ybs) { y += 2 + Math.random() * 6; x += (Math.random() - 0.5) * 7; pts.push([x, Math.min(y, ybs)]); }
      rayo = { t0: t, prox: t + 9 + Math.random() * 9, x: xr, y: (yt + ybs) / 2, pts, bolt: Math.random() < 0.7, trueno: false };
    }
    if (rayo.t0 < 0) return;
    const u = t - rayo.t0;
    if (u > 0.9) { rayo.t0 = -1; return; }
    if (!rayo.trueno && u > 0.5) { rayo.trueno = true; Sonido.efecto('trueno' as any, { vol: 0.14 }); }
    const f = Math.max(0, 1 - u / 0.09) + 0.7 * Math.max(0, 1 - Math.abs(u - 0.2) / 0.07) + 0.45 * Math.max(0, 1 - Math.abs(u - 0.46) / 0.1);
    if (f <= 0.01) return;
    const d = acc.destellos, rr = r(260);
    sumar(luzTrama(rr, [96, 108, 140], 1.4), rayo.x - rr, rayo.y - rr, 0.5 * f * d);
    if (rayo.bolt && (u < 0.12 || Math.abs(u - 0.2) < 0.05)) {
      q.globalAlpha = Math.min(1, f * d + 0.25);
      for (let i = 1; i < rayo.pts.length; i++) {
        const [ax, ay] = rayo.pts[i - 1], [bx, by] = rayo.pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j < n; j++) { q.fillStyle = j % 3 ? '#e6ecff' : '#9aa8d0'; q.fillRect(Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n), 1, 1); }
      }
    }
    q.globalAlpha = 1;
  }
  function colgados() {
    // cada ahorcado se mece desde el nudo: las filas se corren según lo lejos que están del nudo (a punto entero), y la
    // soga va de un punto; el viento en ráfagas los empuja y cada uno tiene su período
    const [ax, ay] = des(1);
    hh.colgados.forEach((c, i) => {
      const T = [4.3, 5.1, 4.7][i % 3], rf = rafaga(t - i * 0.35);
      const th = (0.022 + 0.03 * rf) * Math.sin((2 * Math.PI * t) / T + [0.3, 2.2, 4.1][i % 3]) + 0.018 * rf;
      const nx = ax + c.nudo[0], ny = ay + c.nudo[1], tn = Math.tan(th);
      // la soga
      const cy = ay + c.cuello[1];
      q.globalAlpha = k; q.fillStyle = '#1c1c20';
      for (let y = ny; y < cy; y++) q.fillRect(Math.round(nx + tn * (y - ny)), y, 1, 1);
      // el cuerpo por tramos de filas con el mismo corrimiento
      const im = c.c, x0 = ax + c.x, y0 = ay + c.y;
      let fila = 0;
      while (fila < im.height) {
        const off = Math.round(tn * (y0 + fila - ny) + (c.x - c.cuello[0]) * 0); let fin = fila + 1;
        while (fin < im.height && Math.round(tn * (y0 + fin - ny)) === off) fin++;
        q.drawImage(im, 0, fila, im.width, fin - fila, x0 + off, y0 + fila, im.width, fin - fila);
        fila = fin;
      }
    });
    q.globalAlpha = 1;
  }
  function urracas() {
    // las urracas de la rama: casi quietas, a ratos picotean (un punto abajo); cada tanto una se va volando y vuelve
    const [ax, ay] = des(1), iv = vueloOscuro();
    if (w.__urracaYa) { w.__urracaYa = false; const v0 = vuelo.find((v) => v.t0 < 0); if (v0) v0.prox = t; }
    hh.urracas.forEach((u, i) => {
      const v = vuelo[i % vuelo.length];
      if (v.t0 < 0 && t >= v.prox) v.t0 = t;
      const uu = v.t0 >= 0 ? t - v.t0 : -1, DUR = 16;
      if (uu > DUR) { v.t0 = -1; v.prox = t + 22 + Math.random() * 20; }
      const fuera = uu >= 0.35 && uu < DUR - 0.4;
      if (uu >= 0 && uu < DUR) {
        // el hueco de la rama sin el ave
        if (fuera) q.drawImage(u.rem, ax + u.rx, ay + u.ry);
        if (fuera && iv) {
          // sale a un lado y arriba (sube con un arco), se pierde y vuelve frenando a la rama
          const ida = uu < 5, k2 = ida ? (uu - 0.35) / 4.65 : uu > DUR - 5.4 ? 1 - (uu - (DUR - 5.4)) / 5 : 1;
          if (k2 < 1 || ida) {
            const e = ida ? k2 * k2 : 1 - (1 - k2) * (1 - k2), lado = i % 2 ? 1 : -1;
            const bx = ax + u.pata[0] + lado * e * 380 * ms, by = ay + u.pata[1] - Math.sin(Math.min(1, e) * Math.PI * 0.5) * 240 * ms + Math.sin(e * 12) * 3;
            const f = Math.floor(t * 10 + i) % 4, haciaIzq = ida ? lado < 0 : lado > 0;
            q.save(); q.globalAlpha = k; q.translate(Math.round(bx), Math.round(by)); if (!haciaIzq) q.scale(-1, 1);
            q.drawImage(iv, f * 28, 0, 28, 8, -14, -4, 28, 8); q.restore();
          }
        }
        if (fuera) return;
      }
      // posada: a ratos un saltito o agacha la cabeza
      const ciclo = Math.floor(t / 2.7 + hsh(i) * 7), dentro = fr(t / 2.7 + hsh(i) * 7), elige = hsh(ciclo * 13 + i * 7);
      const dy = dentro < 0.12 ? (elige < 0.4 ? -1 : elige < 0.7 ? 1 : 0) : 0;
      q.globalAlpha = k; q.drawImage(u.c, ax + u.x, ay + u.y + dy); q.globalAlpha = 1;
    });
  }
  function monje() {
    // el monje de la vela sube despacio por el camino hasta la puerta (unos 38 s), entra en la luz y, al rato, vuelve a
    // aparecer abajo. A t = 0 está donde lo pintaron.
    const CIC = 52, SUBE = 40, u0 = 0.53;
    const cic = (t / CIC + u0 * SUBE / CIC) % 1, ts = cic * CIC;
    let u = w.__monjeEn ?? ts / SUBE; if (u > 1) return;
    const alfa = Math.min(1, (w.__monjeEn !== undefined ? 1 : ts / 2.2), (1 - u) / 0.07) * k; if (alfa <= 0.02) return;
    const [fx, fy, sc] = enCamino(u), m = esc.monje;
    const paso = t * 1.7 * Math.PI, bob = Math.abs(Math.sin(paso)) > 0.7 ? 1 : 0;
    const alto = m.h * m.k * sc * ms, im = monjeA(alto); if (!im) return;
    const [px, py] = P(fx, fy, 1);
    const X = Math.round(px - im.width / 2 + Math.sin(paso * 0.5) * 0.6), Y = Math.round(py - im.height) - bob;
    // su sombra en el camino, del lado contrario a la puerta
    q.globalAlpha = 0.35 * alfa; q.fillStyle = '#060607'; q.fillRect(X + 1, Math.round(py) - 1, im.width - 1, Math.max(1, Math.round(im.height * 0.05)));
    q.globalAlpha = alfa; q.drawImage(im, X, Y); q.globalAlpha = 1;
    // la vela: titila, alumbra el hábito y las piedras de alrededor
    const vx = X + m.vela[0] * im.width / m.w, vy = Y + m.vela[1] * im.height / m.h;
    const fl = 0.72 + 0.18 * Math.sin(t * 17 + Math.sin(t * 5)) + 0.1 * Math.sin(t * 31);
    const rv = Math.max(6, Math.round(im.height * 0.55));
    sumar(luzTrama(rv, [150, 78, 26], 1.5), vx - rv, vy - rv * 0.7, 0.55 * fl * alfa);
    sumar(luzTrama(Math.max(2, Math.round(im.height * 0.06)), [255, 210, 120], 1.1), vx - Math.max(2, Math.round(im.height * 0.06)), vy - Math.max(2, Math.round(im.height * 0.06)) - 1, 0.6 * fl * alfa);
  }
  function brasasYCeniza() {
    // la ceniza que cae con el viento (dos planos) y las brasas que suben de la puerta y del techo
    while (ceniza.length < 150) ceniza.push({ x: Math.random() * Wl, y: Math.random() * Hl, vx: 4 + Math.random() * 8, vy: 5 + Math.random() * 10, v: Math.random() * 6, d: 0, c: Math.random() < 0.3 ? 1 : 0 });
    for (const p of ceniza) {
      p.x += (p.vx * (1 + rafaga(t)) + Math.sin(t * 0.9 + p.v) * 4) * dt; p.y += p.vy * dt;
      if (p.y > Hl || p.x > Wl + 4) { p.x = Math.random() * Wl * 1.2 - Wl * 0.2; p.y = -3; }
      punto(p.x - camX * (0.5 + p.c), p.y, p.c ? '#7e7a6c' : '#46443e', 0.8 * k);
    }
    const PU = esc.puerta ?? [1815, 760], TF = esc.techo ?? [1950, 600, 34];
    if (Math.random() < dt * 5) { const [x, y] = P(PU[0] + (Math.random() - 0.5) * 50, PU[1] - Math.random() * 30, 0.45); brasas.push({ x, y, vx: (Math.random() - 0.2) * 9, vy: -10 - Math.random() * 14, v: 0, d: 2 + Math.random() * 2.5, c: 0 }); }
    if (Math.random() < dt * 9) { const [x, y] = P(TF[0] + (Math.random() - 0.5) * 40, TF[1] - Math.random() * 20, 0.45); brasas.push({ x, y, vx: 4 + Math.random() * 12, vy: -12 - Math.random() * 18, v: 0, d: 1.6 + Math.random() * 2.6, c: 0 }); }
    for (let i = brasas.length - 1; i >= 0; i--) {
      const p = brasas[i]; p.v += dt; if (p.v >= p.d) { brasas[i] = brasas[brasas.length - 1]; brasas.pop(); continue; }
      p.vx += (Math.sin(t * 2 + i) * 6 + rafaga(t) * 10) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const u = p.v / p.d; punto(p.x, p.y, FUEGO[Math.max(1, 6 - Math.floor(u * 6))], k);
    }
    q.globalAlpha = 1;
    void humo;
  }
}
