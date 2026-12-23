// La portada de pixel fino: Santa Oria abandonada bajo un cielo de gas, el árbol de la horca con sus ahorcados, las urracas,
// el camposanto y, cada tanto, la brasa que cae de la grieta casi cerrada del cielo (canon: la segunda brasa cae en el
// claustro). La escena se arma en un lienzo chico (un punto por punto de la escena, unos 960 x 540 a la vista: 2 x 2 en
// 1080) y se pega agrandada por enteros, sin suavizar, como el título de fuego.
// Las capas las hornea juego/hornear/portada_pixel/pixel.py (paleta de abandono y trama Bayer). Acá va lo que se mueve: el
// gas que deriva a distintas velocidades, los rayos que respiran, la grieta que late débil, los vitrales, el humo, los
// ahorcados que se mecen, las urracas (posadas: sacuden la cola y picotean; una bandada que cruza), el caminante, la ceniza.
// `__portadaVieja` vuelve a la portada de antes. `__brasaYa` hace caer la brasa ahora, `__bandadaYa` la bandada (pruebas).
// Los ahorcados (dic 2026) son cuerpos del motor pintados de costado, en dos partes (arriba desde la rama y las piernas
// desde la cadera) y en cinco giros sobre la soga: cada uno tiene su péndulo (las piernas van con retraso, el viento
// sopla en ráfagas y los hace girar despacio) y de cada parte se elige el cuadro horneado de su ángulo, a medio grado.
// `__portadaAnterior` vuelve a la escena de pixel de antes de eso (portada_pixel_anterior.ts, capas en portada/pixel/).
import { ctx, E, W, H } from '../nucleo/lienzo';
import { BASE } from '../motor/assets';
import { acc } from '../nucleo/accesible';
import { Sonido } from '../audio/sonido';
import * as anterior from './portada_pixel_anterior';
import * as ilus from './portada_ilustrada';
import * as pviva from './portada_viva';

/** (la prueba de movimiento lee los assets del juego publicado: las capas nuevas van en su carpeta extra) */
// (dic 2026, la portada AAA: la escena de pixel3, encuadrada para cualquier pantalla; `__portadaAAAViejo` vuelve a pixel2 y
//  a la cámara de antes, entera)
const aaaViejo = () => !!(window as any).__portadaAAAViejo;
const CARPETA = () => (aaaViejo() ? 'pixel2/' : 'pixel3/');
const RAIZ = () => (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? './mov/extra/portada/' : BASE + 'portada/') + CARPETA();
const usarAnterior = () => !!(window as any).__portadaAnterior;
let esc: any = null, pidio = false;
const imgs = new Map<string, HTMLImageElement>();
const pedir = (a: string) => { let im = imgs.get(a); if (im) return im; im = new Image(); im.decoding = 'async'; im.src = RAIZ() + a; imgs.set(a, im); im.decode?.().catch(() => { /* nada */ }); return im; };
const lista = (a: string) => { const im = pedir(a); return im.complete && im.naturalWidth ? im : null; };
const archivos = (m: any): string[] => [...m.capas.map((c: any) => c.archivo), ...(m.colgados ?? []).map((c: any) => c.archivo), 'caminante.png', 'urraca.png', 'urraca_vuelo.png', ...(m.molino ? ['molino.png'] : []), ...(m.luna ? [m.luna.archivo] : [])];

export function prepararPixel() {
  if (usarAnterior()) { anterior.prepararPixel(); return; }
  // (23 dic 2026: la portada viva, pintada con la tarjeta; sin tarjeta o si falla, la ilustrada)
  if (ilus.ilustrada() && pviva.viva()) { pviva.prepararViva(); return; }
  // (dic 2026: la portada ilustrada; `__portadaIlustradaVieja` vuelve a esta)
  if (ilus.ilustrada()) { ilus.prepararIlustrada(); return; }
  if (pidio) return; pidio = true;
  fetch(RAIZ() + 'escena.json').then((r) => r.json()).then((m) => { esc = m; for (const a of archivos(m)) pedir(a); })
    .catch(() => { pidio = false; });
}
export const pixelLista = () => (usarAnterior() ? anterior.pixelLista() : ilus.ilustrada() && pviva.viva() ? pviva.vivaLista() : ilus.ilustrada() ? ilus.ilustradaLista() : !!esc && archivos(esc).every((a) => !!lista(a)));
export const portadaPixel = () => !(window as any).__portadaVieja;

// ------------------------------------------------------------------ la paleta de lo que se pinta en vivo
const FUEGO = ['#3a1a0a', '#5e2a0e', '#884414', '#b66a20', '#de9a3e', '#f6cc76', '#ffeebc'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const fr = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453);

let lz: HTMLCanvasElement | null = null, g: CanvasRenderingContext2D | null = null;
/** Un sprite de luz redonda hecho a trama (sin degradé liso): se suma. Uno por color y radio, una sola vez. */
const luces = new Map<string, HTMLCanvasElement>();
function luzTrama(r: number, rgb: [number, number, number], k = 1.6): HTMLCanvasElement {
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
/** El haz del rosetón (hecho una vez): de 16 de ancho en el vidrio a 120 en el suelo, 150 abajo y a la izquierda. */
let hazC: HTMLCanvasElement | null = null;
const HAZ_X = 150;
function haz() {
  if (hazC) return hazC;
  const w = 190, h = 170; hazC = document.createElement('canvas'); hazC.width = w; hazC.height = h;
  const q = hazC.getContext('2d')!, im = q.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = y / h, cx = HAZ_X - v * 105, an = 8 + v * 58;
    for (let x = 0; x < w; x++) {
      const l = (x - cx) / an; if (Math.abs(l) >= 1) continue;
      const hebra = 0.6 + 0.4 * Math.sin(l * 9 + 1.3) * Math.sin(l * 4.1 + v * 3);
      const val = Math.pow(1 - Math.abs(l), 1.4) * Math.pow(1 - v, 1.3) * Math.min(1, v * 8) * hebra;
      const lv = Math.min(3, Math.floor(val * 3.4 + BAYER[(y % 4) * 4 + (x % 4)]));
      if (lv <= 0) continue; const i = (y * w + x) * 4;
      im.data[i] = 150 + 50 * (1 - v); im.data[i + 1] = 52 + 40 * v; im.data[i + 2] = 22; im.data[i + 3] = [0, 0.3, 0.6, 1][lv] * 255;
    }
  }
  q.putImageData(im, 0, 0); return hazC;
}
/** La viñeta a trama, del tamaño del lienzo (se rehace si cambia): las esquinas y arriba más oscuros (el título se lee). */
let vin: HTMLCanvasElement | null = null;
function vineta(w: number, h: number) {
  if (vin && vin.width === w && vin.height === h) return vin;
  vin = document.createElement('canvas'); vin.width = w; vin.height = h; const q = vin.getContext('2d')!, im = q.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x / w - 0.5) * 2, dy = (y / h - 0.45) * 2, d = Math.max(0, Math.hypot(dx * 0.82, dy) - 0.66) / 0.55;
    const abajo = Math.max(0, y / h - 0.86) / 0.14 * 0.45;
    const v = Math.min(1, d * d + abajo), lv = Math.floor(v * 4 + BAYER[(y % 4) * 4 + (x % 4)]);
    if (lv <= 0) continue; const i = (y * w + x) * 4; im.data[i + 3] = Math.min(4, lv) / 4 * 230; im.data[i] = 4; im.data[i + 1] = 4; im.data[i + 2] = 5;
  }
  q.putImageData(im, 0, 0); return vin;
}

// ------------------------------------------------------------------ estado
interface Px { x: number; y: number; vx: number; vy: number; v: number; d: number; c: number }
const ceniza: Px[] = [], brasas: Px[] = [], chispas: Px[] = [];
let camX = 0, camY = 0, tPrev = -1;
/** Dónde quedó la puerta de la catedral en puntos del aparato en el último cuadro (la transición a la vigilia entra por ahí). */
export let puertaPant: [number, number] | null = null;
/** (AAA) Dónde quedó la catedral entera en la pantalla (en puntos lógicos, como W y H): el título y el héroe del menú la
 * esquivan. null con la portada de antes. */
export let catedralPant: number[] | null = null;
let brasa = { t0: -1, prox: 7.5, golpe: -1 };
let bandada = { t0: -1, prox: 3.5, y: 0, n: 5, dir: -1 };
let rayo = { t0: -1, prox: 5.5, x: 0, y: 0, pts: [] as [number, number][], bolt: false, trueno: false };
interface Rastro { x: number; y: number; t: number }
let colgadosVistos: number[][] = [];

/** El viento: ráfagas cada 11 a 20 s (sube en 1,8 s y se calma en unos 3); 0 en calma, hasta 1. Sale del tiempo (cuadro
 * a cuadro da lo mismo, como pide la prueba con el reloj fijo). */
function rafaga(t: number): number {
  let g = 0;
  const k0 = Math.floor((t - 6) / 15);
  for (let kk = k0 - 2; kk <= k0 + 1; kk++) {
    if (kk < 0) continue;
    const u = t - (6 + kk * 15 + hsh(kk + 3) * 6), f = 0.55 + 0.45 * hsh(kk + 11);
    if (u > 0) g += f * (u < 1.8 ? 0.5 - 0.5 * Math.cos(Math.PI * u / 1.8) : Math.exp(-(u - 1.8) / 3.2));
  }
  return Math.min(1, g);
}
const giroCol: number[] = [];
/**
 * El péndulo de cada ahorcado: el cuerpo (desde la rama) se mece con su período y su amplitud sube con la ráfaga, que
 * además lo empuja al lado del viento; las piernas siguen al cuerpo con retraso y se pasan un poco; y gira despacio sobre
 * la soga (cinco giros horneados, con histéresis para que no titile). Devuelve el giro y el cuadro de cada parte.
 */
function mece(t: number, i: number, c: any) {
  const T = [4.3, 5.1, 4.7][i % 3], w = (2 * Math.PI) / T, f0 = [0.3, 2.2, 4.1][i % 3];
  const r = rafaga(t - i * 0.35), rL = rafaga(t - i * 0.35 - 0.45);
  const A = 2.3 + 3.1 * r, AL = 2.3 + 3.1 * rL;
  const empuje = 1.4 * r;
  // (en el horneado el ángulo positivo lleva los pies a la izquierda; el viento sopla a la derecha)
  const th = -(A * Math.sin(w * t + f0) + empuje);
  const ph = -(1.3 * AL * Math.sin(w * t + f0 - 0.7) + 1.6 * empuje + 0.35 * Math.sin(w * 2.7 * t + i));
  const [t0, tp, tn] = c.th, [p0, pp, pn] = c.ph;
  const ja = Math.max(0, Math.min(tn - 1, Math.round((th - t0) / tp)));
  const jp = Math.max(0, Math.min(pn - 1, Math.round((ph - p0) / pp)));
  // el giro: lento y propio, y la ráfaga lo empuja
  const ng = c.arriba.length, psi = 13 * Math.sin((2 * Math.PI * t) / (16 + 3.5 * i) + 2 * i) + 9 * r * Math.sin((2 * Math.PI * t) / 5.3 + i);
  const gv = Math.max(0, Math.min(ng - 1, (psi + 24) / 12));
  let g = giroCol[i] ?? Math.round(gv);
  if (Math.abs(gv - g) > 0.65) g = Math.round(gv);
  giroCol[i] = g;
  return { g, ja, jp, cede: Math.round(Math.abs(th) / 6) };
}
let rastro: Rastro[] = [];

/** Dibuja la escena entera en la pantalla. `t` en segundos desde que arranca la portada, `k` la entrada desde negro. */
export function dibujarPixel(t: number, k: number, sacude: { dx: number; dy: number }) {
  if (usarAnterior()) { anterior.dibujarPixel(t, k, sacude); puertaPant = anterior.puertaPant; return; }
  if (ilus.ilustrada() && pviva.viva()) { const r = pviva.dibujarViva(t, k, sacude); if (r) { puertaPant = r.puerta; catedralPant = r.catedral; } return; }
  if (ilus.ilustrada()) { const r = ilus.dibujarIlustrada(t, k, sacude); if (r) { puertaPant = r.puerta; catedralPant = r.catedral; } return; }
  if (!esc) return;
  const DW = ctx.canvas.width, DH = ctx.canvas.height, aaa = !!esc.aaa;
  // cuántos puntos del aparato por punto de la escena: unos 540 de alto (2 en 1080, 1 en 720 y en el teléfono)
  let s = Math.max(1, Math.floor(DH / 500));
  // (AAA) el más grande que deja ver lo que la catedral entera pide: 440 de alto acostado (920 de pantalla da 2, 1440 da 3)
  // y en vertical 380 de ancho y 600 de alto
  if (aaa) { const [mw, mh] = DH > DW ? [380, 600] : [700, 440]; s = 1; while (DW / (s + 1) >= mw && DH / (s + 1) >= mh) s++; }
  while (DW / s > esc.w || DH / s > esc.h) s++;
  // en el teléfono (acostado el lienzo mide unos 1082 x 500) a 1 punto la escena se veía chica y con media escena de más a
  // los lados: se acerca hasta ver unos 900 x 420 (como la vista de diseño). El navegador ya agranda el lienzo por un
  // número no entero en el teléfono, así que acá no se pierde la nitidez que sí se cuida en el PC (que sigue entero).
  const zf = E.tactil && !(window as any).__portadaLejos ? Math.max(1, (window as any).__portadaCortada ? Math.min(DW / s / 900, DH / s / 420) : Math.min(DW / s / 1000, DH / s / 500)) : 1;
  const sf = s * zf;
  const Wl = Math.ceil(DW / sf), Hl = Math.min(esc.h, Math.ceil(DH / sf));
  if (!lz) { lz = document.createElement('canvas'); g = lz.getContext('2d')!; }
  if (lz.width !== Wl || lz.height !== Hl) { lz.width = Wl; lz.height = Hl; }
  const q = g!; q.imageSmoothingEnabled = false; q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  q.fillStyle = '#08090a'; q.fillRect(0, 0, Wl, Hl);
  const dt = tPrev < 0 ? 1 / 60 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
  // dónde mira: en horizontal el medio de la vista de diseño, en vertical (teléfono parado) la catedral
  const vertical = DH > DW, F = esc.foco;
  // (12 dic 2026, Rick: "en la portada se está cortando la catedral") con la vista de 960 x 540 (1080, 1920 x 1200, iPad,
  // teléfono) el medio de la escena dejaba la catedral cortada a la derecha y la aguja arriba: la cámara se corre lo justo
  // para que entre entera de lado (24 de aire) y, de alto, la aguja manda si entra la puerta; si no, la puerta.
  // `__portadaCortada` lo de antes.
  const Cc = esc.catedral, cortada = (window as any).__portadaCortada;
  let cx0 = (vertical ? F[2] : F[0]) - Wl / 2, cy0 = F[1] - Hl / 2;
  if (aaa && Cc?.vis) {
    // (AAA) la catedral entera en cualquier proporción: pegada a la derecha con su aire, el pie a 84 % del alto y nunca
    // menos de 5 % de cielo sobre la aguja; en vertical, al medio y bajo el título
    const [vx0, vy0, vx1, vy1] = Cc.vis;
    if (vertical) { cx0 = (vx0 + vx1) / 2 - Wl / 2; cy0 = vy0 - Hl * 0.2; }
    else { cx0 = vx1 + Math.max(10, Wl * 0.035) - Wl; cy0 = Math.min(vy1 - Hl * 0.84, vy0 - Hl * 0.05); }
  } else if (!cortada && Cc && !vertical) {
    cx0 = Math.max(cx0, Cc.x + Cc.w + 24 - Wl);
    const arriba = Cc.y - 10, puerta = (Cc.puerta?.[1] ?? Cc.y + Cc.h) + 40;
    cy0 = puerta - arriba <= Hl ? Math.min(cy0, arriba) : Math.max(arriba, puerta - Hl);
  }
  const x0 = Math.round(Math.min(esc.w - Wl, Math.max(0, cx0)));
  const y0 = Math.round(Math.min(esc.h - Hl, Math.max(0, cy0)));
  // la cámara: el ratón la corre un poco (suave) y respira despacio
  const mx = E.x / Math.max(1, W) - 0.5, my = E.y / Math.max(1, H) - 0.5;
  camX += ((Number.isFinite(mx) ? mx : 0) * 2 * 16 + Math.sin(t * 2 * Math.PI / 52) * 6 - camX) * Math.min(1, dt * 2.2);
  camY += ((Number.isFinite(my) ? my : 0) * 2 * 5 - camY) * Math.min(1, dt * 2.2);
  const holgX = Math.min(x0, esc.w - Wl - x0), holgY = Math.min(y0, esc.h - Hl - y0);
  const corr = (par: number): [number, number] => [
    Math.round(-x0 - Math.max(-holgX, Math.min(holgX, camX * par))),
    Math.round(-y0 - Math.max(-holgY, Math.min(holgY, camY * par)))];
  const pega = (arch: string, par: number, x = 0, y = 0, alfa = 1, sumar = false, deriva = 0) => {
    const im = lista(arch); if (!im || alfa <= 0.003) return;
    const [ox, oy] = corr(par);
    q.globalAlpha = Math.min(1, alfa); q.globalCompositeOperation = sumar ? 'lighter' : 'source-over';
    if (deriva) {
      const w = im.naturalWidth, d = Math.round(((t * deriva) % w + w) % w);
      q.drawImage(im, ox + x + d - w, oy + y); q.drawImage(im, ox + x + d, oy + y);
    } else q.drawImage(im, ox + x, oy + y);
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
  };
  const P = (bx: number, by: number, par: number): [number, number] => { const [ox, oy] = corr(par); return [bx + ox, by + oy]; };
  // (AAA) el árbol de la horca se ancla a la izquierda de la vista (en vertical no va): lo que cuelga de él va con él
  const arbolDX = !aaa || !esc.arbol ? 0 : vertical ? -9999 : Math.round(x0 + Wl * 0.075 - esc.arbol.tronco);
  const punto = (x: number, y: number, col: string, a = 1, w = 1, h = 1) => { q.globalAlpha = a; q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), w, h); };
  const w = window as any;

  // ---- la brasa: cuándo cae, y cómo late la grieta (débil: casi cerrada)
  if (w.__brasaYa) { w.__brasaYa = false; brasa = { t0: -1, prox: t, golpe: -1 }; }
  if (brasa.t0 < 0 && t >= brasa.prox) { brasa.t0 = t; rastro = []; Sonido.efecto('fuego_lanzar' as any, { vol: 0.3 }); }
  const CAIDA = 1.5, B0: [number, number] = esc.brasa[0], B1: [number, number] = esc.brasa[1];
  const ub = brasa.t0 >= 0 ? (t - brasa.t0) / CAIDA : -1;
  if (ub >= 1 && brasa.golpe < 0) {
    brasa.golpe = t;
    Sonido.efecto('trueno' as any, { vol: 0.3 });
    for (let i = 0; i < 40; i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()), v = 30 + Math.random() * 100; chispas.push({ x: B1[0], y: B1[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: 0, d: 0.6 + Math.random() * 1.1, c: 1 }); }
  }
  if (brasa.golpe >= 0 && t - brasa.golpe > 9.5) brasa = { t0: -1, prox: t + 12 + Math.random() * 10, golpe: -1 };
  const golpeK = brasa.golpe >= 0 ? Math.max(0, 1 - (t - brasa.golpe) / 2.6) : 0;
  const fase = fr(t / 3.6), lub = Math.exp(-Math.pow((fase - 0.08) / 0.05, 2)) + 0.7 * Math.exp(-Math.pow((fase - 0.22) / 0.05, 2));
  const abre = brasa.t0 >= 0 ? Math.max(0, 1 - Math.abs(ub - 0.05) / 0.4) : (brasa.prox - t < 0.7 && brasa.prox - t > 0 ? 1 - (brasa.prox - t) / 0.7 : 0);

  const C = esc.catedral;
  for (const c of esc.capas) {
    const id = c.id ?? '';
    if (aaa) { if (id === 'colina') contraluz(); if (id === 'frente') caminante(); }
    // antes del primer plano: el caminante (los pies se hunden en el pasto)
    if (id === 'frente' && !aaa) {
      const cm = esc.caminante, im = lista('caminante.png');
      if (im) { const [x, y] = P(cm.x, cm.y, 1), f = Math.floor(t * 7) % cm.n; q.drawImage(im, f * cm.w, 0, cm.w, cm.h, x, y, cm.w, cm.h); }
    }
    let alfa = 1;
    if (id === 'grieta') alfa = (0.22 + 0.3 * lub + 0.9 * abre + 0.3 * golpeK) * k;
    if (id === 'rayos') alfa = (0.55 + 0.25 * Math.sin(t * 0.37) + 0.15 * Math.sin(t * 0.91 + 2)) * k;
    const lat = 0.75 + 0.12 * Math.sin(t * 2.1) + 0.1 * Math.sin(t * 5.3 + 1) * Math.sin(t * 0.7);
    if (id === 'halo') alfa = (0.5 * lat + 0.6 * golpeK) * k;
    if (id === 'vidrios') alfa = (0.45 * lat + 0.9 * golpeK) * k;
    if (c.archivo === 'colina.png' && brasa.t0 >= 0) caeBrasa();
    pega(c.archivo, c.par, (c.x ?? 0) + (c.grupo === 'arbol' ? arbolDX : 0), c.y ?? 0, alfa, !!c.sumar, c.deriva ?? 0);
    if (aaa) {
      // (la luna va delante del gas alto: detrás la tapaban las masas grandes según por dónde iba la deriva)
      if (id === 'gas_alto') { lunaViva(); lunaSobreElGas(); relampago(); }
      if (id === 'vidrios') puertaEnElSuelo();
      if (id === 'niebla_media') { nieblaEncendida(); hazRosa(); }
    }
    // el molino del pueblo vacío: las aspas rotas giran despacio con el viento
    if (id === 'pueblo' && esc.molino) {
      const mo = esc.molino, im = lista('molino.png');
      if (im) { const [x, y] = P(mo.x, mo.y, 0.12), f = Math.floor(t * 1.4) % mo.n; q.drawImage(im, f * mo.w, 0, mo.w, mo.h, x, y, mo.w, mo.h); }
    }
    // con la catedral: humo que sube de la nave y la brasa que cae
    if (id === 'vidrios') {
      const [ox, oy] = corr(0.3);
      for (let i = 0; i < 30; i++) {
        const u = fr(t * (0.035 + hsh(i) * 0.02) + hsh(i + 50)), x = esc.humo[0] + (hsh(i + 9) - 0.5) * 40 + u * u * 170 + Math.sin(t * 0.6 + i) * 4 * u, y = esc.humo[1] - u * 220;
        const r = 1 + Math.floor(u * 8 * (0.6 + hsh(i + 3) * 0.6)), a = Math.min(1, u * 6) * (1 - u) * 0.7;
        q.globalAlpha = a; q.fillStyle = u < 0.15 ? '#2e1a10' : '#141414';
        q.fillRect(Math.round(x + ox - r), Math.round(y + oy - r * 0.7), r * 2, Math.max(1, Math.round(r * 1.4)));
      } q.globalAlpha = 1;
      if (brasa.golpe >= 0) luzSobreLaNave();
    }
  }

  // ---- los ahorcados: un péndulo por cuerpo (arriba desde la rama, las piernas desde la cadera, con retraso) y el giro
  // lento sobre la soga; de cada parte va el cuadro horneado de su ángulo
  colgadosVistos = [];
  (esc.colgados ?? []).forEach((c: any, i: number) => {
    const im = lista(c.archivo); if (!im || !c.arriba) return;
    const m = mece(t, i, c);
    const fa = c.arriba[m.g][m.ja], fl = c.piernas[m.g][m.jp];
    const [px, py] = P(c.x + arbolDX, c.y + m.cede, 1);
    const ux = Math.round(px + fa[4]), uy = Math.round(py + fa[5]);
    const hx = ux - fa[4] + fa[6], hy = uy - fa[5] + fa[7];
    const lx = Math.round(hx + fl[4]), ly = Math.round(hy + fl[5]);
    q.drawImage(im, fl[0], fl[1], fl[2], fl[3], lx, ly, fl[2], fl[3]);
    q.drawImage(im, fa[0], fa[1], fa[2], fa[3], ux, uy, fa[2], fa[3]);
    colgadosVistos.push([m.g, m.ja, m.jp]);
  });
  // ---- las urracas posadas: casi quietas, a ratos sacuden la cola o picotean; cada tanto una se agacha, despega, se va
  // volando y al rato vuelve y se posa en el mismo sitio
  { const im = lista('urraca.png'), iv = lista('urraca_vuelo.png');
    if (im) esc.perchas.forEach(([x0p, y, d, enArbol]: [number, number, number, number?], i: number) => {
      const x = x0p + (enArbol ? arbolDX : 0);
      // el vuelo de cada una: periodo propio de 26 a 40 s; 0..0,3 se agacha, 0,3..6 se va, 6..14 afuera, 14..19 vuelve
      const per = 26 + hsh(i + 40) * 14, u = (t + hsh(i + 41) * per) % per, sale = i % 2 === 0 || i === esc.perchas.length - 1;
      const enVuelo = sale && u >= 0.3 && u < 19 && t > 6, agachada = sale && t > 6 && (u < 0.3 || (u >= 18.7 && u < 19));
      if (enVuelo) {
        if (!iv || (u >= 6 && u < 14)) return;
        // de la percha a un punto alto a un lado y vuelta: curva que sube, y la que vuelve baja frenando
        const ida = u < 6, k2 = ida ? (u - 0.3) / 5.7 : 1 - (u - 14) / 5, e = ida ? k2 * k2 : 1 - (1 - k2) * (1 - k2);
        const lado = d > 0 ? -1 : 1, bx = x + lado * e * 420, by = y - Math.sin(Math.min(1, e) * Math.PI * 0.5) * 210 + Math.sin(e * 12) * 4;
        const [px, py] = P(bx, by, 1), f = (ida ? k2 < 0.06 : k2 < 0.08) ? 0 : Math.floor(t * 10 + i) % 4;
        // mira hacia donde vuela (la hoja mira a la izquierda)
        const haciaIzq = ida ? lado < 0 : lado > 0;
        q.save(); q.translate(Math.round(px), Math.round(py)); if (!haciaIzq) q.scale(-1, 1); q.drawImage(iv, f * 28, 0, 28, 8, -14, 2, 28, 8); q.restore();
        return;
      }
      const ciclo = Math.floor(t / 2.3 + hsh(i) * 7), elige = hsh(ciclo * 13 + i * 7), dentro = fr(t / 2.3 + hsh(i) * 7);
      const f = agachada ? 3 : dentro < 0.18 ? (elige < 0.35 ? 1 : elige < 0.6 ? 2 : 0) : 0;
      const [px, py] = P(x, y, 1);
      q.save(); q.translate(Math.round(px), Math.round(py)); if (d < 0) q.scale(-1, 1); q.drawImage(im, f * 24, 0, 24, 16, -12, 0, 24, 16); q.restore();
    }); }
  // ---- la bandada que cruza el cielo cada tanto
  if (w.__bandadaYa) { w.__bandadaYa = false; bandada.prox = t; }
  if (bandada.t0 < 0 && t >= bandada.prox) bandada = { t0: t, prox: 0, y: esc.foco[1] - 200 + Math.random() * 90, n: 4 + Math.floor(Math.random() * 4), dir: Math.random() < 0.5 ? -1 : 1 };
  if (bandada.t0 >= 0) {
    const im = lista('urraca_vuelo.png'), u = (t - bandada.t0) / 11;
    if (u > 1) bandada = { ...bandada, t0: -1, prox: t + 14 + Math.random() * 12 };
    else if (im) for (let i = 0; i < bandada.n; i++) {
      const xx = bandada.dir < 0 ? esc.foco[0] + 560 - (u * 1200) + i * 26 + hsh(i) * 20 : esc.foco[0] - 560 + u * 1200 - i * 26 - hsh(i) * 20;
      const yy = bandada.y + Math.sin(u * 9 + i * 1.3) * 6 + i * 7 - (i % 2) * 12;
      const [px, py] = P(xx, yy, 0.55), f = Math.floor(t * 9 + i * 1.7) % 4;
      q.save(); q.translate(Math.round(px), Math.round(py)); if (bandada.dir > 0) q.scale(-1, 1); q.drawImage(im, f * 28, 0, 28, 8, -14, -4, 28, 8); q.restore();
    }
  }

  // ---- ceniza que cae con el viento, brasas de la puerta y chispas del golpe
  while (ceniza.length < 130) ceniza.push({ x: Math.random() * esc.w, y: Math.random() * esc.h, vx: 6 + Math.random() * 10, vy: 6 + Math.random() * 12, v: Math.random() * 6, d: 0, c: Math.random() < 0.3 ? 1 : 0 });
  for (const p of ceniza) {
    p.x += (p.vx + Math.sin(t * 0.9 + p.v) * 5) * dt; p.y += p.vy * dt;
    if (p.y > esc.h || p.x > esc.w) { p.x = Math.random() * esc.w - 60; p.y = -4; }
    const [x, y] = P(p.x, p.y, 0.6 + p.c * 0.6); punto(x, y, p.c ? '#7e7a6c' : '#4a4840', 0.85);
  }
  if (Math.random() < dt * 4) brasas.push({ x: C.puerta[0] + (Math.random() - 0.5) * 50, y: C.puerta[1] - Math.random() * 40, vx: (Math.random() - 0.3) * 12, vy: -14 - Math.random() * 18, v: Math.random() * 6, d: 2 + Math.random() * 2.5, c: 0 });
  for (const l of [brasas, chispas]) for (let i = l.length - 1; i >= 0; i--) {
    const p = l[i]; p.v += dt; if (p.v >= p.d) { l[i] = l[l.length - 1]; l.pop(); continue; }
    if (l === chispas) p.vy += 130 * dt; else p.vx += Math.sin(t * 2 + i) * 6 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const [x, y] = P(p.x, p.y, 0.3), u = p.v / p.d; punto(x, y, FUEGO[Math.max(1, 6 - Math.floor(u * 6))], 1);
  }
  q.globalAlpha = 1; q.drawImage(vineta(Wl, Hl), 0, 0);

  // ---- al aparato: puntos enteros, sin suavizar
  const ka = Math.abs(ctx.getTransform().a) || 1;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, DW, DH);
  const ox = Math.floor((DW - Wl * sf) / 2) + Math.round(sacude.dx * ka), oy = Math.floor((DH - Hl * sf) / 2) + Math.round(sacude.dy * ka);
  ctx.globalAlpha = Math.min(1, Math.max(0, k)); ctx.drawImage(lz, 0, 0, Wl, Hl, ox, oy, Wl * sf, Hl * sf);
  ctx.restore();
  { const [px, py] = P(C.puerta[0], C.puerta[1] - 18, 0.3); puertaPant = [ox + px * sf, oy + py * sf]; }
  if (aaa && Cc?.vis) { const V = Cc.vis, [a0, b0] = P(V[0], V[1], 0.3), [a1, b1] = P(V[2], V[3], 0.3); catedralPant = [(ox + a0 * sf) / ka, (oy + b0 * sf) / ka, (ox + a1 * sf) / ka, (oy + b1 * sf) / ka];
    if (V.length > 4) { const [a2] = P(V[4], V[5], 0.3); catedralPant.push((ox + a2 * sf) / ka); } }
  else catedralPant = null;
  w.__portadaPixel = { s, zf: +zf.toFixed(3), Wl, Hl, x0, y0, brasa: brasa.t0 >= 0, bandada: bandada.t0 >= 0, colgados: colgadosVistos };

  // ---- (AAA) lo vivo de la portada nueva: la luna anclada a la vista, su luz en el gas, los relámpagos lejanos, el
  // contraluz de la catedral, la puerta que se derrama en el suelo y en la niebla, y el caminante con su vela
  function lunaPos(): [number, number] {
    // en la vista (no en la escena): arriba a la izquierda, entre el árbol y el título
    // (en las pantallas angostas el título se corre a la izquierda y la taparía: va entre el título y la aguja)
    const angosta = !vertical && Wl / Hl < 1.62;
    const vx = vertical ? Wl * 0.24 : angosta ? Wl * 0.63 : Wl * 0.2, vy = vertical ? Hl * 0.09 : angosta ? Hl * 0.11 : Hl * 0.15;
    return [Math.round(vx), Math.round(vy)];
  }
  function lunaViva() {
    const L = esc.luna, im = lista(L.archivo); if (!im) return;
    const [lx, ly] = lunaPos(), r = L.r;
    q.globalCompositeOperation = 'lighter';
    q.globalAlpha = 0.35 * k; q.drawImage(luzTrama(150, [60, 66, 80], 1.5), lx - 150, ly - 150);
    q.globalAlpha = 0.55 * k; q.drawImage(luzTrama(r + 18, [70, 74, 84], 1.2), lx - r - 18, ly - r - 18);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = k;
    q.drawImage(im, lx - r, ly - r); q.globalAlpha = 1;
  }
  function lunaSobreElGas() {
    // la luna enciende el canto del gas que tiene cerca (se suma sobre las nubes que pasan por delante)
    const [lx, ly] = lunaPos();
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.22 * k;
    q.drawImage(luzTrama(230, [90, 96, 110], 1.8), lx - 230, ly - 230);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function relampago() {
    // lejos, detrás de los montes: cada 8 a 17 s el cielo se enciende dos o tres veces en medio segundo y a veces baja
    // un rayo quebrado (de pixel, de 1 punto); el trueno llega después, bajo
    if (w.__relampagoYa) { w.__relampagoYa = false; rayo.prox = t; }
    if (rayo.t0 < 0 && t >= rayo.prox) {
      const xr = (vertical ? 0.3 + Math.random() * 0.4 : 0.32 + Math.random() * 0.36) * Wl;
      const yt = Math.max(4, Hl * 0.1 + Math.random() * Hl * 0.1), yb = (esc.horizonte ?? 700) - y0 - 6;
      const pts: [number, number][] = [[xr, yt]]; let x = xr, y = yt;
      while (y < yb) { y += 3 + Math.random() * 7; x += (Math.random() - 0.5) * 9; pts.push([x, Math.min(y, yb)]); }
      rayo = { t0: t, prox: t + 8 + Math.random() * 9, x: xr, y: (yt + yb) / 2, pts, bolt: Math.random() < 0.7, trueno: false };
    }
    if (rayo.t0 < 0) return;
    const u = t - rayo.t0;
    if (u > 0.9) { rayo.t0 = -1; return; }
    if (!rayo.trueno && u > 0.5) { rayo.trueno = true; Sonido.efecto('trueno' as any, { vol: 0.14 }); }
    // tres golpes de luz: 0, 0,16 y 0,42 s
    const f = Math.max(0, 1 - u / 0.09) + 0.7 * Math.max(0, 1 - Math.abs(u - 0.2) / 0.07) + 0.45 * Math.max(0, 1 - Math.abs(u - 0.46) / 0.1);
    if (f <= 0.01) return;
    const d = acc.destellos;
    q.globalCompositeOperation = 'lighter';
    q.globalAlpha = Math.min(1, 0.55 * f * d); q.drawImage(luzTrama(200, [110, 120, 150], 1.4), Math.round(rayo.x) - 200, Math.round(rayo.y) - 200);
    q.globalCompositeOperation = 'source-over';
    if (rayo.bolt && (u < 0.12 || Math.abs(u - 0.2) < 0.05)) {
      q.globalAlpha = Math.min(1, f * d + 0.25);
      for (let i = 1; i < rayo.pts.length; i++) {
        const [ax, ay] = rayo.pts[i - 1], [bx, by] = rayo.pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
        for (let j = 0; j < n; j++) { q.fillStyle = j % 3 ? '#e6ecff' : '#9aa8d0'; q.fillRect(Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n), 1, 1); }
      }
    }
    q.globalAlpha = 1;
  }
  function contraluz() {
    // detrás de la catedral el gas brilla apenas con la luna: la silueta se despega del cielo
    const V = Cc.vis, [ox, oy] = corr(0.3), cxv = (V[0] + V[2]) / 2 + ox, cyv = V[1] + (V[3] - V[1]) * 0.32 + oy, r = Math.round((V[3] - V[1]) * 0.62);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.2 * k;
    q.drawImage(luzTrama(r, [70, 76, 92], 1.6), Math.round(cxv - r), Math.round(cyv - r));
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function latPuerta() { return 0.82 + 0.1 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 6.1 + 1) * Math.sin(t * 0.9); }
  function puertaEnElSuelo() {
    // el fuego de la puerta derramado en la escalinata y el camino: un óvalo a trama que late
    const [px, py] = P(C.puerta[0], C.puerta[1], 0.3);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.5 * latPuerta() * k;
    q.drawImage(luzTrama(64, [150, 70, 22], 1.5), Math.round(px - 96), Math.round(py - 6), 192, 52);
    q.globalAlpha = 0.35 * latPuerta() * k;
    q.drawImage(luzTrama(30, [200, 110, 40], 1.2), Math.round(px - 30), Math.round(py - 34), 60, 60);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function nieblaEncendida() {
    // la niebla que pasa delante de la catedral toma la lumbre de la puerta y de los vitrales
    const [px, py] = P(C.puerta[0], C.puerta[1], 0.3), V = Cc.vis, [ox, oy] = corr(0.3);
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.28 * latPuerta() * k;
    q.drawImage(luzTrama(90, [120, 56, 20], 1.7), Math.round(px - 150), Math.round(py - 50), 300, 110);
    q.globalAlpha = 0.12 * k;
    q.drawImage(luzTrama(90, [110, 60, 30], 1.8), Math.round((V[0] + V[2]) / 2 + ox - 160), Math.round(V[1] + (V[3] - V[1]) * 0.55 + oy - 60), 320, 140);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function hazRosa() {
    // el rosetón echa su luz en la niebla: un haz rojo y ámbar que baja hacia el camino, con hebras, a trama
    if (!esc.rosa) return;
    const [rx, ry] = P(esc.rosa[0], esc.rosa[1], 0.3), hz = haz();
    q.globalCompositeOperation = 'lighter'; q.globalAlpha = Math.min(1, 0.95 * latPuerta()) * k;
    q.drawImage(hz, Math.round(rx - HAZ_X), Math.round(ry - 4));
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function caminante() {
    // el monje de la vela cruza la loma despacio hacia la catedral; entra y sale de la bruma, y vuelve a pasar
    const cm = esc.caminante, im = lista(cm.archivo); if (!im || !cm.suelo) return;
    const largo = cm.suelo.length, vel = 13, T = largo / vel, ciclo = T + 6, u = ((t + 3) % ciclo);
    if (u > T) return;
    const sx = cm.x0 + u * vel, i = Math.min(largo - 1, Math.max(0, Math.round(u * vel))), sy = cm.suelo[i] + 2;
    const alfa = Math.min(1, u / 1.5, (T - u) / 2.5) * k; if (alfa <= 0.02) return;
    const f = Math.floor(t * 10) % cm.n, [x, y] = P(sx - cm.pie[0], sy - cm.pie[1], 1);
    const X = Math.round(x), Y = Math.round(y);
    q.globalAlpha = alfa; q.drawImage(im, f * cm.w, 0, cm.w, cm.h, X, Y, cm.w, cm.h);
    const ll = cm.llamas?.[f];
    if (ll) {
      const fl = 0.75 + 0.25 * Math.sin(t * 17 + Math.sin(t * 5)) , lx = X + ll[0], ly = Y + ll[1];
      q.globalCompositeOperation = 'lighter';
      q.globalAlpha = alfa * 0.7 * fl; q.drawImage(luzTrama(26, [170, 90, 30], 1.5), Math.round(lx - 26), Math.round(ly - 26));
      q.globalAlpha = alfa * 0.5 * fl; q.drawImage(luzTrama(7, [255, 200, 110], 1.1), Math.round(lx - 7), Math.round(ly - 8));
      q.globalCompositeOperation = 'source-over';
    }
    q.globalAlpha = 1;
  }
  // la brasa: cabeza blanca, anillo, estela que se enfría; el golpe en la nave y lo que queda ardiendo
  // el incendio del claustro alumbra el techo y los pináculos de la nave (por delante, sumado y suave)
  function luzSobreLaNave() {
    const [ox, oy] = corr(0.3), u = t - brasa.golpe, vida = Math.min(1, u / 0.4) * Math.max(0, 1 - Math.max(0, u - 6) / 3.2);
    q.globalCompositeOperation = 'lighter';
    q.globalAlpha = (0.32 * vida + 0.5 * Math.max(0, 1 - u / 0.6)) * acc.destellos * (0.85 + 0.15 * Math.sin(t * 9));
    q.drawImage(luzTrama(70, [170, 70, 22], 1.7), B1[0] + ox - 70, B1[1] + oy - 80);
    q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
  }
  function caeBrasa() {
    const [ox, oy] = corr(0.3);
    if (ub < 1) {
      const e = ub * ub * (1.4 - 0.4 * ub), x = B0[0] + (B1[0] - B0[0]) * e + Math.sin(e * 3) * 8, y = B0[1] + (B1[1] - B0[1]) * e;
      rastro.push({ x, y, t });
      q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.85; q.drawImage(luzTrama(18, [230, 110, 40], 1.2), Math.round(x + ox) - 18, Math.round(y + oy) - 18);
      q.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) brasas.push({ x, y, vx: (Math.random() - 0.5) * 24, vy: -10 - Math.random() * 24, v: 0, d: 0.4 + Math.random() * 0.7, c: 1 });
    }
    for (let i = 1; i < rastro.length; i++) {
      const a = rastro[i - 1], b = rastro[i], edad = t - b.t; if (edad > 1) continue;
      const banda = Math.max(0, 6 - Math.floor(edad * 8) - (ub >= 1 ? 2 : 0)), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
      for (let j = 0; j < n; j++) { const u = j / n, px = a.x + (b.x - a.x) * u + ox, py = a.y + (b.y - a.y) * u + oy; punto(px, py, FUEGO[banda], 1); if (banda > 2) punto(px + 1, py, FUEGO[banda - 2], 1); if (banda > 4) punto(px - 1, py, FUEGO[banda - 3], 1); }
    }
    if (ub < 1 && rastro.length) {
      const b = rastro[rastro.length - 1], x = Math.round(b.x + ox), y = Math.round(b.y + oy);
      q.globalAlpha = 1; q.fillStyle = FUEGO[3]; q.fillRect(x - 3, y - 1, 7, 3); q.fillRect(x - 1, y - 3, 3, 7);
      q.fillStyle = FUEGO[5]; q.fillRect(x - 2, y - 1, 5, 3); q.fillRect(x - 1, y - 2, 3, 5); q.fillStyle = FUEGO[6]; q.fillRect(x - 1, y - 1, 3, 3);
    }
    if (brasa.golpe >= 0) {
      const u = t - brasa.golpe, gx = B1[0] + ox, gy = B1[1] + oy;
      // detrás de la catedral: el fogonazo que la recorta a contraluz y el resplandor que queda del incendio del claustro
      q.globalCompositeOperation = 'lighter';
      q.globalAlpha = Math.max(0, 1 - u / 1.4) * acc.destellos; q.drawImage(luzTrama(110, [230, 110, 40], 1.6), gx - 110, gy - 110);
      q.globalAlpha = Math.max(0, 1 - u / 0.3) * acc.destellos; q.drawImage(luzTrama(44, [255, 226, 170], 1.1), gx - 44, gy - 44);
      const vida = Math.min(1, u / 0.5) * Math.max(0, 1 - Math.max(0, u - 6) / 3.2);
      q.globalAlpha = 0.55 * vida * (0.85 + 0.15 * Math.sin(t * 11)); q.drawImage(luzTrama(48, [200, 80, 24], 1.4), gx - 48, gy - 60);
      q.globalCompositeOperation = 'source-over';
      // las llamas del claustro que asoman por encima del techo de la nave (lo de abajo lo tapa la catedral)
      for (let c = -26; c <= 26; c++) {
        const n = Math.floor(t * 10 + c * 5), base = Math.abs(c) * 0.25, alto = Math.max(0, Math.round((62 - Math.abs(c) * 2.1) * vida * (0.5 + 0.65 * hsh(n + c * 31))));
        for (let k2 = 0; k2 < alto; k2++) {
          const x = gx + c + Math.round(Math.sin(t * 3 + k2 * 0.3 + c) * (k2 / 14)), y = gy + 6 + base - k2;
          punto(x, y, FUEGO[Math.max(0, 6 - Math.floor(k2 / Math.max(1, alto) * 6) - (Math.abs(c) > 10 ? 2 : Math.abs(c) > 5 ? 1 : 0))], 1);
        }
      }
      // las piedras y tejas que saltan del golpe (oscuras, con su canto encendido)
      if (u < 2.2) for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (0.15 + 0.7 * hsh(i + 3)), v = 70 + hsh(i + 9) * 120, tt = u;
        const x = gx + Math.cos(a) * v * tt, y = gy + Math.sin(a) * v * tt + 110 * tt * tt;
        punto(x, y, '#141416', 1, 2, 2); punto(x, y, FUEGO[Math.max(0, 4 - Math.floor(tt * 3))], 1);
      }
      // la columna de humo que sale del claustro y se tuerce con el viento
      for (let i = 0; i < 40; i++) {
        const w0 = fr(t * 0.11 + hsh(i + 70)), uu = Math.min(w0, u * 0.25);
        if (uu <= 0) continue;
        const x = gx + (hsh(i + 9) - 0.5) * 24 + uu * uu * 260 + Math.sin(t * 0.5 + i) * 6 * uu, y = gy - 20 - uu * 300;
        const r = 3 + Math.floor(uu * 22 * (0.6 + hsh(i + 3) * 0.6)), a = Math.min(1, uu * 8) * (1 - uu) * 0.75 * Math.min(1, vida + 0.4);
        q.globalAlpha = a; q.fillStyle = uu < 0.12 ? '#3a2012' : '#121214';
        q.fillRect(Math.round(x - r), Math.round(y - r * 0.7), r * 2, Math.max(1, Math.round(r * 1.4)));
      }
      q.globalAlpha = 1;
    }
  }
}
(window as any).__brasaYa = false;
