// El fuego simulado (23 dic 2026). Rick: "el fuego sea fuego imponente". El fuego del juego era un autómata de Doom de unas pocas celdas
// agrandadas y bolas hechas con círculos. Ahora cada llama, bola, estallido, columna, onda, nube y golpe de polvo sale de una simulación de
// fluidos en 3D (hornear/fuego3d: combustión, flotación, vorticidad) pasada a pixel art a la escala exacta del juego, en índices de una rampa:
// acá se pinta del color de cada elemento (fuego, sombra, escarcha, veneno, luz, sangre, tierra...) la primera vez que hace falta.
// Las hojas pesan de 8 a 200 KB y van en mov/fx. `__fuegoDoomViejo` vuelve al autómata y a las bolas de antes en todo.
import type { Caja } from './bajo_lo_alto';
import { E } from '../nucleo/lienzo';
import { leerIndices } from '../motor/lectura';
import { impactoEn } from './impacto';
import { cortinaEn, estallaHielo, estallaLuz, estallaSombra } from './reventones';
import { coronaEn, hayCorona } from './corona';
import { calentarHielo, novaHielo } from './hielo';
import { fijarZonaFx, regadosFx, sitioFx } from '../mundo/tapa';
export { regadosFx, sitioFx, tocaFx } from '../mundo/tapa';

const G = globalThis as any;
type Cu = [number, number, number, number, number, number];
/** `planos`: la hoja nueva (27 dic 2026, hornear/fuego3d/volumen.py), tres planos en gris uno debajo del otro: calor, luz del humo y cuánto tapa. `f` su archivo y `den` los puntos de hoja por punto del juego. */
interface Hoja { w: number; h: number; fps: number; cu: Cu[][]; lazo?: number; capas?: number; rumbos?: number; f?: string; planos?: number; den?: number }
/** En el teléfono el lienzo va a un punto por punto del juego: sus hojas (volumen1.json) van a esa medida y pesan la cuarta parte. */
const esTel = () => E.tactil && Math.min(innerWidth, innerHeight) < 500;
let man: Record<string, Hoja> | null = null, pidiendo = false;
/** ¿Están las hojas? (se piden solas la primera vez; mientras, cada quien dibuja lo de antes) */
export function llamasListas(): boolean {
  if (G.__fuegoDoomViejo || G.__modoAnim !== 'b') return false; if (man) return true;
  if (!pidiendo) { pidiendo = true; const pide = (u: string) => fetch(u, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)); Promise.all([pide('./mov/fx/fx.json'), G.__fuegoPalomita ? null : pide(esTel() ? './mov/fx/volumen1.json' : './mov/fx/volumen.json').catch(() => null)]).then(([j, v]) => { man = j && v ? { ...j, ...v } : j; if (j) calentarHielo(); if (j) for (const n of ['estallido_m1', 'estallido_c1', 'hoguera_c1', 'bola_m']) traer(n); }).catch(() => { /* sin hojas: lo de antes */ }); }
  return false;
}
export const hojaDe = (n: string): Hoja | null => (man ? man[n] ?? null : null);

// ------------------------------------------------------------------ los colores: 9 de llama, 7 de humo, 5 de humo alumbrado, y cuánto se ve el humo ralo
export type ElFx = 'incienso' | 'acido' | 'tormenta' | 'nevada' | 'fuego' | 'vela' | 'animas' | 'frio' | 'veneno' | 'sombra' | 'luz' | 'sangre' | 'rayo' | 'gas' | 'tierra' | 'arena' | 'nieve' | 'ceniza' | 'piedra' | 'agua' | 'hoja' | 'jade';
const R = (s: string) => s.split(' ').map((x) => [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)] as [number, number, number]);
const F_FUEGO = '3a0806 6e1208 a8240a dc480e f87818 ffa62a ffd04a fff08c fffce4', H_FUEGO = '0c090b 171214 241c1e 352a2b 4a3c3b 62524e 7c6a63', L_FUEGO = '2e0f0a 52190c 7c2a10 a64218 cc6426';
const RAMPAS: Record<ElFx, [string, string, string, number]> = {
  fuego: [F_FUEGO, H_FUEGO, L_FUEGO, 110],
  vela: ['3a1206 74280a b04a10 e07818 f8a030 ffc858 ffe488 fff4b8 fffdf0', H_FUEGO, L_FUEGO, 80],
  animas: ['041a24 0a3644 126070 1e90a0 3cc0c8 78e0dc b0f4ea dcfff6 ffffff', '0a1418 12222a 1c343e 2a4a56 3c6470 54808a 74a0a8', '0a2c34 12464e 1c666e 2c8890 48aab0', 100],
  frio: ['071232 0c2460 164494 256cc8 4696ec 76bcfa a4d8ff cdebff f2fbff', '24344e 3a5072 547296 7698ba 9cbcd8 c4dcf0 ecf8ff', '183464 28589a 3e80cc 64a8ee 98d0ff', 120],
  veneno: ['0a1c04 17380a 2a5e10 46901a 6cc028 98e040 c2f46c e4ffa4 faffe0', '0c1806 172c0a 254412 38621a 528424 74aa36 a0d058', '16340a 28560e 408018 60aa24 8cd43c', 120],
  jade: ['02140c 05301c 0a5a34 128c50 26bc70 5ce094 9cf6bc d0ffde f4fff8', '06140e 0c2418 143a28 205640 34765a 549a7a 84c0a0', '0a2c1a 124c30 1e7248 349c66 60c88c', 115], // (el fuego de Khamer-Ul: esmeralda, no veneno)
  sombra: ['0a0410 1c0a2c 34124e 561c80 7e2cb4 a64cdc c880f4 e6b8ff fbeaff', '060309 0e0716 190d28 28163e 3b2258 523276 6e4a98', '1a0830 300e54 4c1a7e 6e2cac 964cd8', 130],
  luz: ['4a2a06 7e4e0c b07016 d8941e f2b43c fccf60 ffe28c fff0bc fffbe8', '2a2418 443a26 625436 84744c a89668 ccba8c f0e2ba', '4e3408 7a5410 aa7c20 d8a83c fcd468', 90],
  sangre: ['1c0204 3c0408 64080c 920e10 c01a14 e03a20 f46a3c ffa078 ffd8c0', '0e0304 1c0608 300a0c 480e10 641616 822220 a23430', '300408 54080a 7c0e0e a41a14 cc2e1e', 130],
  rayo: ['100a38 221470 3a24a8 5a40e0 8068ff a898ff ccc4ff e8e4ff ffffff', '0c0a18 161228 241e40 362e5c 4c427c 685c9e 8a80c2', '180e48 2a1a78 4430ac 664edc 9080ff', 100],
  gas: ['02061a 061450 0c2a96 1c4cd8 3874f0 68a0ff a0c8ff d4e8ff ffffff', '080c18 101828 1a283e 283c58 3a5474 527090 7090ae', '081a48 0e2e78 1c4aac 306cdc 5894ff', 100],
  acido: ['0a1c04 17380a 2a5e10 46901a 6cc028 98e040 c2f46c e4ffa4 faffe0', '0c140a 162014 24341e 36482a 4c6034 667c42 88a058', '1c300e 2c4a14 42681e 5c8a2c 7aa83e', 105], // (la nube de la lluvia ácida: parda y apagada, con la panza verde)
  tormenta: ['0a0f1c 141e34 223456 3a5684 5a80b4 84aad8 b4d0f0 dcecff ffffff', '080a10 10141e 1b212e 2a3242 3c4658 545f74 76839a', '141c30 24324e 3a5074 5a78a0 88a8cc', 115], nevada: ['1a2634 2c3e52 48627c 6c8aa6 94b0c8 bad0e2 dce8f2 f2f8fc ffffff', '1a222c 2a3642 40505e 5a6e7e 7c92a2 a2b6c4 ccdae4', '2a3846 44586a 647e92 8ca4b8 b8ccda', 115], // (23 dic 2026: la nube de tormenta y la de granizo eran violetas)
  tierra: [F_FUEGO, '241a12 3a2c20 54422f 705a42 8e7658 ae9672 ceb890', '3a2614 5a3c20 7c5630 a07444 c4965e', 125],
  arena: [F_FUEGO, '4a3620 6a4e2e 8c6a40 ac8856 c8a672 dec092 f0dab4', '5a3c1c 7e5a2e a47a44 c89c60 e6c088', 125],
  // (27 dic 2026: «nieve» y «agua» tenían los tonos de llama del fuego: lo que volaba con ellas, el aliento de Hjaldur y el chorro de la Campana, salía naranja)
  nieve: ['2c405e 46648c 6488b0 84a8cc a4c4e0 c0d8ee d8e8f6 ecf6fd ffffff', '5a6a80 7c8ca2 9cacc0 bac8d8 d4e0ec eaf2fa ffffff', '5a6a80 7c8ca2 9cacc0 bac8d8 d4e0ec', 140],
  ceniza: [F_FUEGO, '1a1818 2c2a2a 424040 5a5856 747270 908e8a aeaca6', '2e1a14 4a2a20 6a4032 8c5a48 ae7a64', 120],
  incienso: [F_FUEGO, '17120f 2a221d 423730 5e5046 7e6e60 a29080 c6b6a4', '34190c 5a2c12 84461e ae6832 d4925a', 118], // (27 dic 2026: el humo del incensario de la Abadesa, pardo y con la panza encendida por la brasa)
  piedra: [F_FUEGO, '1e2024 30343a 464c54 606872 7e8892 9ea8b0 c2cad0', '2a2c30 42464c 5e646c 7c848c 9ca4ac', 120],
  agua: ['04202c 0a3a48 145664 227684 3a9aa4 62bec2 98deda ccf4f0 ffffff', '1a3448 2c5068 447088 6492a8 8cb6c8 b8d8e4 e8f8fc', '1a3448 2c5068 447088 6492a8 8cb6c8', 130],
  hoja: [F_FUEGO, '10160a 1c2610 2e3c18 465a22 648030 8cac48 bcdc7a', '161c0c 262e12 3a441a 525e26 6c7a38', 120],
};
/** Los nueve tonos del fuego de un elemento, de lo hondo al alma, ya en el orden de un lienzo (ABGR); el más hondo va a medias. */
const TONOS = new Map<string, Uint32Array>(); export function tonosFx(el: ElFx): Uint32Array { let t = TONOS.get(el); if (!t) { t = new Uint32Array(R((RAMPAS[el] ?? RAMPAS.fuego)[0]).map(([r, g, b], i) => (((i === 0 ? 150 : i === 1 ? 225 : 255) << 24) | (b << 16) | (g << 8) | r) >>> 0)); TONOS.set(el, t); } return t; }
/** La paleta del fuego de Doom (fuego_doom.ts) que le toca a cada nombre viejo. */
export const elDePaleta = (p: string | undefined): ElFx => ({ infierno: 'fuego', clasica: 'fuego', vela: 'vela', animas: 'animas', corona_fria: 'frio', veneno: 'veneno', sombra: 'sombra', sagrado: 'luz', gas: 'gas', sangre: 'sangre' } as Record<string, ElFx>)[p ?? 'infierno'] ?? 'fuego';
/** Color de la luz que echa cada uno (r, g, b). */
export const LUZ_FX: Record<string, [number, number, number]> = { fuego: [255, 128, 44], vela: [255, 184, 96], animas: [96, 216, 208], frio: [130, 190, 255], veneno: [128, 222, 64], jade: [72, 226, 138], sombra: [140, 72, 224], luz: [255, 222, 146], sangre: [222, 44, 36], rayo: [168, 156, 255], gas: [96, 146, 255] };
const luts = new Map<ElFx, Uint32Array>();
function lut(el: ElFx): Uint32Array {
  let t = luts.get(el); if (t) return t; t = new Uint32Array(256); const [f, h, l, a] = RAMPAS[el] ?? RAMPAS.fuego, F = R(f), H = R(h), L = R(l), pon = (i: number, c: number[], al = 255) => { t![i * 9] = ((al << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; };
  F.forEach((c, i) => pon(1 + i, c)); H.forEach((c, i) => pon(10 + i, c)); L.forEach((c, i) => pon(17 + i, c)); for (let i = 0; i < 4; i++) pon(22 + i, H[Math.min(6, 1 + i * 2)], a);
  luts.set(el, t); return t;
}
// ------------------------------------------------------------------ las hojas (los índices, y pintadas de cada color)
// Los índices quedan a un byte por punto. Cada color se pinta de a un cuadro, cuando ese cuadro se muestra por primera vez (0,1 a 0,3 ms): pintar la hoja
// entera de una vez trababa 5 a 20 ms justo en el golpe.
interface Indice { d: Uint8Array; w: number; h: number; /** la última vez que se pintó algo con ella */ uso?: number }
interface Pintada { cv: HTMLCanvasElement; g: CanvasRenderingContext2D; hechos: Set<Cu>; uso: number }
const indices = new Map<string, Indice | null>(), pintadas = new Map<string, Pintada>(); let bajando = 0;
function traer(n: string): Indice | null | undefined {
  if (indices.has(n)) return indices.get(n); indices.set(n, null); const url = './mov/fx/' + (man?.[n]?.f ?? n) + '.webp?v=' + (G.__verFx ?? 2);
  // (25 dic 2026: en un PC se descomprime y se lee en el hilo de lectura; en el teléfono sigue la imagen de siempre)
  if (!E.tactil && leerIndices(url, (r) => { bajando--; if (r) indices.set(n, r); else traerEnPagina(n, url); })) { bajando++; return null; }
  traerEnPagina(n, url); return null;
}
function traerEnPagina(n: string, url: string) { const im = new Image(); bajando++;
  if (man?.[n]?.planos) { // (de a un plano por vuelta: leer los tres juntos frenaba el teléfono justo en el estallido)
    const W = man[n].w, H = man[n].h; im.src = url; im.decode().then(() => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true })!, d = new Uint8Array(W * H * 3); let k = 0;
      const paso = () => { g.clearRect(0, 0, W, H); g.drawImage(im, 0, k * H, W, H, 0, 0, W, H); const q = g.getImageData(0, 0, W, H).data, o = k * W * H; for (let i = 0, j = 0; i < W * H; i++, j += 4) d[o + i] = q[j]; if (++k < 3) { setTimeout(paso, 24); return; } bajando--; cv.width = cv.height = 0; indices.set(n, { d, w: W, h: H * 3, uso: performance.now() }); }; setTimeout(paso, 0); }).catch(() => { bajando--; indices.delete(n); }); return; }
  im.onload = () => { bajando--; const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0); const q = g.getImageData(0, 0, im.width, im.height).data, d = new Uint8Array(im.width * im.height); for (let i = 0, k = 0; i < d.length; i++, k += 4) d[i] = q[k]; indices.set(n, { d, w: im.width, h: im.height }); cv.width = cv.height = 0; };
  im.onerror = () => { bajando--; indices.delete(n); }; im.src = url;
}
G.__hojasFx = indices; // (pruebas)
/** La hoja `n` del color `el` con el cuadro `c` ya pintado (null si todavía no bajó). */
function pintada(n: string, el: ElFx, c: Cu): HTMLCanvasElement | null {
  const k = n + '|' + el; let p = pintadas.get(k); if (p && p.hechos.has(c)) { p.uso = performance.now(); return p.cv; } const s = traer(n); if (!s) return null;
  if (!p) { const cv = document.createElement('canvas'); cv.width = s.w; cv.height = man![n]!.planos ? man![n]!.h : s.h; p = { cv, g: cv.getContext('2d')!, hechos: new Set(), uso: 0 }; pintadas.set(k, p); } p.uso = performance.now();
  s.uso = performance.now(); if (man![n]!.planos) return deVolumen(p, s, man![n]!, el, c);
  const [x, y, w, h] = c, im = p.g.createImageData(w, h), o = new Uint32Array(im.data.buffer), t = lut(el), d = s.d; for (let yy = 0, i = 0; yy < h; yy++) { let q = (y + yy) * s.w + x; for (let xx = 0; xx < w; xx++, i++, q++) { const v = d[q]; if (v) o[i] = t[v]; } }
  p.g.putImageData(im, x, y); p.hechos.add(c); return p.cv;
}
/** El fuego de las hojas nuevas, un paso más hondo que el de siempre: la luz de la escena lo multiplica y el ámbar se corría a limón. */
const F_VOL = '2e0604 5c0e06 981e08 cc3a0a e85a0e f47c18 fc9e2c ffc45c ffecc0';
/** Los tonos de las hojas nuevas: 64 de calor por 32 de luz del humo (el humo pasa a brasa donde hay calor). */
const luts2 = new Map<ElFx, Uint32Array>();
function lut2(el: ElFx): Uint32Array {
  let t = luts2.get(el); if (t) return t; t = new Uint32Array(64 * 32); const [f0, h] = RAMPAS[el] ?? RAMPAS.fuego, f = f0 === F_FUEGO ? F_VOL : f0, F0 = R(f), F = [F0[0].map((v) => v * 0.35) as [number, number, number], ...F0], H = R(h);
  const en = (P: number[][], v: number, i: number) => { const e = Math.max(0, Math.min(1, v)) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(e)); return P[k][i] + (P[k + 1][i] - P[k][i]) * (e - k); };
  for (let a = 0; a < 64; a++) { const cal = ((a + 0.5) / 64) * 1.3; let m = Math.max(0, Math.min(1, (cal - 0.06) / 0.26)); m = m * m * (3 - 2 * m); for (let b = 0; b < 32; b++) { const l = (b + 0.5) / 32, c = [0, 1, 2].map((i) => Math.round(en(H, l, i) * (1 - m) + en(F, cal / 1.15, i) * m)); t[a * 32 + b] = ((c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; } }
  luts2.set(el, t); return t;
}
function deVolumen(p: Pintada, s: Indice, hj: Hoja, el: ElFx, c: Cu): HTMLCanvasElement {
  const e = hj.den ?? 1, x = c[0], y = c[1], w = Math.round(c[2] * e), h = Math.round(c[3] * e), im = p.g.createImageData(w, h), o = new Uint32Array(im.data.buffer), t = lut2(el), d = s.d, N = s.w * hj.h;
  for (let yy = 0, i = 0; yy < h; yy++) { let q = (y + yy) * s.w + x; for (let xx = 0; xx < w; xx++, i++, q++) { const a = d[q + 2 * N]; if (a > 5) o[i] = ((a << 24) | t[((d[q] >> 2) << 5) | (d[q + N] >> 3)]) >>> 0; } }
  p.g.putImageData(im, x, y); p.hechos.add(c); return p.cv;
}
/** Baja de antemano, de a una y en los ratos libres, las hojas: la primera explosión ya sale entera. */
let porBajar: string[] | null = null, ultBaja = 0, ultPesa = 0;
export function calentarLlamas(L: string[]) { if (!llamasListas()) return; porBajar = [...L.filter((n) => !indices.has(n)), ...(porBajar ?? [])]; }
/** Una vez por cuadro: baja la que sigue y suelta lo que nadie usa cuando pesa de más. */
function cuidar() {
  // (en el teléfono las gigantes se piden cuando hacen falta; mientras, `talla` usa la más parecida)
  const t = performance.now(); if (man && !porBajar) porBajar = Object.keys(man).filter((n) => !esTel() || man![n].w * man![n].h < 9e5);
  if (porBajar?.length && !bajando && t - ultBaja > 260) { ultBaja = t; traer(porBajar.shift()!); }
  // (los planos sin pintar también pesan: en el teléfono se suelta lo que nadie usó en 15 s cuando pasan de 14 MB)
  if (E.tactil && t - ultPesa > 2000) { ultPesa = t; let b = 0; for (const q of indices.values()) if (q) b += q.d.length; if (b > 14e6) for (const [n, q] of [...indices].filter((x) => x[1]).sort((a, z) => (a[1]!.uso ?? 0) - (z[1]!.uso ?? 0))) { if (b <= 11e6 || t - (q!.uso ?? 0) < 15000) break; if (/estallido_[cm]1|hoguera_[pc]|bola_[cm]/.test(n)) continue; b -= q!.d.length; indices.delete(n); } }
  let px = 0; for (const p of pintadas.values()) px += p.cv.width * p.cv.height; const tope = E.tactil ? 9e6 : 26e6;
  if (px > tope) { let v = '', m = t - 3000; for (const [k, p] of pintadas) if (p.uso < m) { m = p.uso; v = k; } if (v) { const p = pintadas.get(v)!; p.cv.width = p.cv.height = 0; pintadas.delete(v); } }
}

/** Dibuja el cuadro `i` de una hoja con el ancla en (x, y). `serie`: el rumbo (bola) o la capa (onda y polvo: 0 atrás, 1 adelante). */
export function pintaFx(ctx: CanvasRenderingContext2D, n: string, el: ElFx, i: number, x: number, y: number, o: { serie?: number; alfa?: number; esc?: number; espejo?: boolean; tapaY?: number } = {}): boolean {
  const h = hojaDe(n); if (!h) return false; const L = h.cu[o.serie ?? 0]; if (!L) return false;
  const c = L[h.lazo ? ((Math.floor(i) % L.length) + L.length) % L.length : Math.max(0, Math.min(L.length - 1, Math.floor(i)))]; if (!c || !c[2]) return true; const cv = pintada(n, el, c); if (!cv) return false;
  const e = o.esc ?? 1; let hh = c[3]; if (o.tapaY !== undefined) { hh = Math.min(hh, Math.max(0, Math.round(c[5] + o.tapaY / e))); if (hh <= 0) return true; }
  const a0 = ctx.globalAlpha, m0 = ctx.imageSmoothingEnabled; if (o.alfa !== undefined) ctx.globalAlpha = a0 * Math.max(0, Math.min(1, o.alfa)); ctx.imageSmoothingEnabled = !!h.planos; const X = Math.round(x), Y = Math.round(y), n2 = h.den ?? 1, sw = Math.round(c[2] * n2), sh = Math.round(hh * n2);
  if (o.espejo) { ctx.save(); ctx.translate(X, Y); ctx.scale(-1, 1); ctx.drawImage(cv, c[0], c[1], sw, sh, -Math.round(c[4] * e), -Math.round(c[5] * e), Math.round(c[2] * e), Math.round(hh * e)); ctx.restore(); }
  else ctx.drawImage(cv, c[0], c[1], sw, sh, X - Math.round(c[4] * e), Y - Math.round(c[5] * e), Math.round(c[2] * e), Math.round(hh * e));
  ctx.globalAlpha = a0; ctx.imageSmoothingEnabled = m0; return true;
}
export const largoFx = (n: string) => { const h = hojaDe(n); return h ? (h.cu[0].length / h.fps) : 0; };
/** El cuadro de un lazo en el segundo t (cada llama con su fase). */
export const cuadroLazo = (n: string, t: number, fase = 0) => Math.floor(t * (hojaDe(n)?.fps ?? 20) + fase);

// ------------------------------------------------------------------ una llama de pie del tamaño que se pida
/** Anchos de las hogueras horneadas (puntos). */
const HOG: [number, string][] = [[9, 'hoguera_p1'], [11, 'hoguera_p2'], [16, 'hoguera_c1'], [18, 'hoguera_c2'], [27, 'hoguera_m'], [42, 'hoguera_g']];
export function hogueraDe(ancho: number, sem = 0): [string, number] { let k = 0, d = 1e9; HOG.forEach(([w], i) => { const q = Math.abs(Math.log(ancho / w)); if (q < d) { d = q; k = i; } }); if (k < 2) k = sem & 1; else if (k < 4) k = 2 + (sem & 1); return [HOG[k][1], HOG[k][0]]; }
/** Una llama con el pie en (x, y): `ancho` en puntos, `vida` de 0 a 1 (al nacer y al apagarse sale más chica). */
export function llamaDePie(ctx: CanvasRenderingContext2D, el: ElFx, x: number, y: number, ancho: number, t: number, sem = 0, vida = 1, alfa = 1): boolean {
  if (!llamasListas()) return false; const w = Math.max(6, ancho * (0.45 + 0.55 * Math.min(1, vida))), [n, w0] = hogueraDe(w, sem), e = w / w0; return pintaFx(ctx, n, el, cuadroLazo(n, t, sem * 7), x, y, { alfa: alfa * Math.min(1, vida * 3), esc: e > 0.86 && e < 1.18 ? 1 : e, espejo: !!(sem & 2) });
}

// ------------------------------------------------------------------ lo que queda en el mundo
export interface Llama { /** segundos de la hoja que se saltan al empezar */ ini?: number; n: string; el: ElFx; x: number; y: number; z: number; t: number; d: number; esc: number; serie?: number; sigue?: { x: number; y: number } | null; alfa: number; sem: number; espejo: boolean; luz: number; r: number; prof: number; vel: number; vx: number; vy: number; vz: number; tras?: boolean; /** corrido a un lado en la pantalla, en puntos (la estela de lo que cae en diagonal: su pie sigue donde va a pegar) */ ox?: number }
const mundo: Llama[] = []; const TOPE = () => (E.tactil ? 60 : 130);
((window as any).__limpiadores ??= []).push(() => { mundo.length = 0; });
/**
 * Pone algo de las hojas en el mundo (casillas; `z` puntos de alto). Lo que no es lazo dura lo suyo; un lazo, `d` segundos. `r` es su radio en
 * casillas (para el orden de lo que rodea) y `luz` cuánto alumbra (0 nada).
 */
export function ponerFx(n: string, el: ElFx, x: number, y: number, o: Partial<Llama> = {}): Llama | null {
  if (!llamasListas() || !hojaDe(n)) return null; if (mundo.length >= TOPE()) mundo.shift(); const sem = o.sem ?? Math.floor(Math.random() * 1e4);
  const q: Llama = { n, el, x, y, z: 0, t: 0, d: 0, esc: 1, alfa: 1, espejo: !hojaDe(n)!.rumbos && !!(sem & 1), luz: 1, r: 0, prof: 0, vel: 1, vx: 0, vy: 0, vz: 0, ...o, sem }; if (!q.d) q.d = largoFx(n) / q.vel; mundo.push(q); return q;
}
export function moverLlamas(dt: number) { cuidar(); for (let i = mundo.length - 1; i >= 0; i--) { const q = mundo[i]; q.t += dt; if (q.sigue) { q.x = q.sigue.x; q.y = q.sigue.y; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.t >= q.d) mundo.splice(i, 1); } }
type AP = (x: number, y: number) => [number, number];
export interface ItemFx { prof: number; draw: () => void; ax: number; ay: number; mx?: number; caja?: Caja }
const anchos = new Map<string, number>(); const medioAncho = (n: string) => { let v = anchos.get(n); if (v === undefined) { const h = hojaDe(n); if (!h) return 24; v = 0; for (const L of h.cu) for (const c of L) v = Math.max(v, c[2] / 2); anchos.set(n, v); } return v; };
// (la caja del dibujo entero, de todos sus cuadros, espejada: render/bajo_lo_alto.ts)
const cajasHoja = new Map<string, Caja>(); const cajaHoja = (n: string): Caja => { let v = cajasHoja.get(n); if (!v) { const h = hojaDe(n); if (!h) return [-24, -60, 24, 14]; let m = 0, t = 0, b = 0; for (const L of h.cu) for (const c of L) { if (!c[2]) continue; m = Math.max(m, c[4], c[2] - c[4]); t = Math.max(t, c[5]); b = Math.max(b, c[3] - c[5]); } cajasHoja.set(n, v = [-m, -t, m, b]); } return v; };
export function itemsLlamas(ctx: CanvasRenderingContext2D, aP: AP): ItemFx[] {
  const out: ItemFx[] = []; for (const q of mundo) { if (q.t < 0) continue; const h = hojaDe(q.n); if (!h) continue; const i = h.lazo ? cuadroLazo(q.n, q.t * q.vel, q.sem % 32) : (q.t + (q.ini ?? 0)) * q.vel * h.fps, fin = h.lazo ? Math.min(1, (q.d - q.t) / 0.45, q.t / 0.16 + 0.2) : 1;
    const ox = q.ox ?? 0, dib = (serie: number) => () => { const [px, py] = aP(q.x, q.y); pintaFx(ctx, q.n, q.el, i, px + ox, py - q.z, { serie, alfa: q.alfa * (h.lazo ? Math.min(1, fin * 1.6) : 1), esc: q.esc * (h.lazo && fin < 1 ? 0.6 + 0.4 * fin : 1), espejo: h.capas ? false : q.espejo }); };
    const c0 = cajaHoja(q.n), cj: Caja = [c0[0] * q.esc - 10 + ox, c0[1] * q.esc - q.z - 10, c0[2] * q.esc + 10 + ox, c0[3] * q.esc - q.z + 10];
    if (h.capas) { out.push({ prof: q.x + q.y - q.r * 0.75 + q.prof, ax: q.x, ay: q.y, caja: cj, draw: dib(0) }, { prof: q.x + q.y + q.r * 0.75 + q.prof, ax: q.x, ay: q.y, caja: cj, draw: dib(1) }); }
    else out.push({ prof: q.x + q.y + (q.tras ? -0.3 : 0.3) + q.prof, ax: q.x, ay: q.y, caja: cj, mx: medioAncho(q.n) * q.esc, draw: dib(q.serie ?? 0) }); }
  return out;
}
/** Las luces de lo que arde (luces.ts). Un estallido pega fuerte y se apaga con su fuego. */
export function lucesLlamas(aP: AP): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number }[] {
  const out: any[] = []; mundo.forEach((q, i) => { const c = LUZ_FX[q.el]; if (!c || q.luz <= 0 || q.t < 0) return; const h = hojaDe(q.n); if (!h) return; const u = q.t / q.d, k = h.lazo ? Math.min(1, (q.d - q.t) / 0.5, q.t / 0.1) * (0.82 + 0.18 * Math.sin(q.t * 23 + q.sem)) : u < 0.08 ? u / 0.08 : Math.max(0, 1 - (u - 0.08) / 0.55) ** 1.4; if (k < 0.03) return;
    const [x, y] = aP(q.x, q.y), g = /estallido_x|onda_[gxl]/.test(q.n) ? 330 : /_[gl]|estallido_[ms]|onda_[ms]/.test(q.n) ? 230 : /_m|estallido_c|onda_c|columna/.test(q.n) ? 150 : 84; out.push({ id: 'fx' + q.sem + '_' + i, x: x + (q.ox ?? 0), y, h: 26 + q.z, r: g * Math.sqrt(q.esc), c, k: k * q.luz }); }); return out;
}
G.__llamas = { mundo, pintadas, listo: () => !!man, poner: ponerFx, hojas: () => man, calentar: calentarLlamas };

// ------------------------------------------------------------------ las frases de siempre (lo que piden los poderes)
/** Puntos de medio ancho en pantalla de un círculo de una casilla de radio. */
const PXC = 22.63;
/** La hoja del tamaño más cercano a `px`, siempre a su escala (agrandar un pixel art por 1,2 deja puntos desparejos). Solo lo que pasa de la más grande se agranda. */
function talla(L: [number, string[]][], px: number): [string, number, number] {
  const cual = (lista: boolean) => { let k = -1, d = 1e9; L.forEach(([w, ns], i) => { if (!hojaDe(ns[0]) || (lista && !ns.some((n) => indices.get(n)))) return; const q = Math.abs(Math.log(px / w)); if (q < d) { d = q; k = i; } }); return k; };
  let k = cual(false); if (k < 0) return ['', 1, 1]; if (!L[k][1].some((n) => indices.get(n))) { traer(L[k][1][0]); const k2 = cual(true); if (k2 >= 0) { const [w2, V2] = L[k2], v = V2.filter((n) => indices.get(n)); return [v[Math.floor(Math.random() * v.length)], Math.max(0.5, Math.min(2.4, px / w2)), w2]; } } // (la suya todavía no bajó: la más parecida, a su tamaño)
  const [w, V] = L[k], e = px / w; return [V[Math.floor(Math.random() * V.length)], e > 1.35 ? Math.min(2, e) : 1, w];
}
const T_ESTALLA: [number, string[]][] = [[15, ['estallido_c1', 'estallido_c2', 'estallido_c3']], [21, ['estallido_s1', 'estallido_s2']], [29, ['estallido_m1', 'estallido_m2']], [38, ['estallido_l1']], [50, ['estallido_g1', 'estallido_g2']], [86, ['estallido_x']]];
const T_ONDA: [number, string[]][] = [[42, ['onda_c']], [58, ['onda_s']], [76, ['onda_m']], [99, ['onda_l']], [124, ['onda_g']], [164, ['onda_x']]];
const T_POLVO: [number, string[]][] = [[24, ['polvo_c']], [44, ['polvo_m']], [76, ['polvo_g']]], T_NUBE: [number, string[]][] = [[46, ['nube_m']], [78, ['nube_g']]], T_NUBARRON: [number, string[]][] = [[62, ['nubarron_m']], [92, ['nubarron_g']]], T_VORTICE: [number, string[]][] = [[40, ['vortice_m']], [80, ['vortice_g']]], T_REMOLINO: [number, string[]][] = [[18, ['remolino_c']], [30, ['remolino_m']]];
/** Un estallido: bola que hincha, sube y se deshace en humo (`px`: el radio de la bola en puntos), sin aro ni lenguas. */
export function bolaDeFuego(x: number, y: number, px: number, el: ElFx = 'fuego', o: { z?: number; luz?: number; t?: number; prof?: number; alfa?: number; vel?: number } = {}): boolean {
  // (la del rayo es un fogonazo de plasma, no una nube: chica y que se apaga en un tercio del tiempo; grande y lenta tapaba el rayo con una coliflor violeta)
  const ra = el === 'rayo' || el === 'gas'; if (ra) px *= 0.62;
  if (!llamasListas()) return false; if (el === 'frio' && !G.__hieloLlama) { if (px > 17) ponerFx(px > 34 ? 'polvo_m' : 'polvo_c', 'nieve', x, y, { r: px / 30, luz: 0, alfa: 0.7, t: o.t ?? 0, z: Math.max(0, (o.z ?? 0) - 14) }); return estallaHielo(x, y, px, o); } if (el === 'luz' && !G.__luzLlama) return estallaLuz(x, y, px, o); if (el === 'sombra' && !G.__sombraLlama) { if (px > 24) polvoEn(x, y, px / 30, 'sombra', 0.6, o.t ?? 0); return estallaSombra(x, y, px, o); } if (el === 'sangre' && hayCorona()) { const z = Math.max(0, (o.z ?? 0) - px * 0.2), r = Math.max(0.45, px / 26); coronaEn(x, y, r, 'sangre', { alto: 14 + px * 1.1, z, t: o.t ?? 0, gotas: Math.round(12 + px * 0.7) }); if (px > 18) coronaEn(x, y, r * 0.62, 'sangre', { alto: 20 + px * 1.5, z, t: (o.t ?? 0) - 0.06 }); return true; } // (el hielo es cristal y la luz es luz, render/reventones.ts)
  const [n, e] = talla(T_ESTALLA, px); return !!n && !!ponerFx(n, el, x, y, { vel: o.vel ?? (ra ? 2.4 : 1), z: Math.max(0, (o.z ?? 0) - px * 0.35), esc: e, luz: o.luz ?? 1, r: px / 54, t: o.t ?? 0, prof: o.prof ?? 0, alfa: o.alfa ?? 1 });
}
/** Un estallido del radio dado en casillas, con su aro en el piso y las lenguas que quedan prendidas. */
export function estallidoEn(x: number, y: number, radio: number, el: ElFx = 'fuego', o: { z?: number; aro?: boolean; quedan?: number; luz?: number; t?: number } = {}): boolean {
  if (!bolaDeFuego(x, y, radio * 15.6, el, o)) return false; const t = o.t ?? 0;
  if (o.aro !== false && radio >= 1.1) ondaEn(x, y, radio, el, 0.5, t);
  const nq = o.quedan ?? Math.min(9, Math.round(radio * 3)); for (let i = 0; i < nq; i++) { const a = (i / nq) * 6.28 + Math.random() * 0.8, r = radio * (0.25 + 0.6 * Math.random()), w = 9 + Math.random() * 9, [h] = hogueraDe(w, i); ponerDesde(h, el, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, { t: t - 0.18 - Math.random() * 0.2, d: 0.7 + Math.random() * 1.1, luz: i % 3 ? 0 : 0.6, sem: i * 37 + Math.floor(x * 11) }); }
  return true;
}
/** De qué color es el polvo de donde se está parado (lo pone escena.ts con la zona). */
let pisoDe: (x: number, y: number) => ElFx = () => 'tierra'; export const fijarPiso = (f: typeof pisoDe) => { pisoDe = f; }; export const elPiso = (x: number, y: number) => pisoDe(x, y);
/** El golpe contra el piso: el aro de polvo (o de nieve, arena, ceniza, agua) del piso de ahí. */
export function polvoEn(x: number, y: number, radio: number, el: ElFx | null = null, alfa = 0.9, t = 0): boolean { if (!llamasListas()) return false; const [n, e] = talla(T_POLVO, radio * PXC); return !!n && !!ponerFx(n, el ?? pisoDe(x, y), x, y, { esc: e, r: radio, luz: 0, alfa, t, ini: 0.1, d: largoFx(n) - 0.1 }); }
/** La onda de un rayo: la corriente que corre por el piso. Dos aros de arcos que saltan de punta a punta, cada uno más afuera, y otros que salen del medio, con el polvo que
 *  levanta (antes era un aro de llamas azules: se leía como hongos). */
let juegoFx: any = null; export const fijarJuegoFx = (j: any) => { juegoFx = j; fijarZonaFx(j?.zona ?? null); };
/** (25 dic 2026) Lo que se riega desde (cx, cy): donde de verdad llega, contra la estatua o el muro que lo frena (mundo/tapa.ts, `__poderesCruzan`). */
const ponerDesde = (n: string, el: ElFx, cx: number, cy: number, x: number, y: number, o: Partial<Llama>) => { const s = sitioFx(cx, cy, x, y); return s ? ponerFx(n, el, s[0], s[1], o) : null; };
function corrienteEn(x: number, y: number, radio: number, t: number): boolean {
  const j = juegoFx; if (!j) return false; const R = Math.random, arco = (a0: number, r0: number, a1: number, r1: number, ta: number) => { const p = sitioFx(x, y, x + Math.cos(a0) * r0, y + Math.sin(a0) * r0), q = sitioFx(x, y, x + Math.cos(a1) * r1, y + Math.sin(a1) * r1); if (p && q && Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.2) j.efectos.push({ id: 'arco_cadena', x: p[0], y: p[1], x2: q[0], y2: q[1], t: t - ta, dir: 0, escala: 1, z: 0, dur: 0.3, za: 3, zb: 3, chico: true, quieto: true, sinLuz: true, suave: true, sem: Math.floor(R() * 1e6) }); };
  const n = E.tactil ? 6 : Math.min(11, Math.round(5 + radio * 1.4)), g = R() * 6.28; for (let i = 0; i < n; i++) { const a = g + (i / n) * 6.2832, b = g + ((i + 1) / n) * 6.2832; if (R() > 0.24) arco(a + (R() - 0.5) * 0.2, radio * (0.84 + 0.2 * R()), b + (R() - 0.5) * 0.3, radio * (0.8 + 0.26 * R()), 0.13 + 0.05 * R()); if (radio > 2 && !E.tactil && R() > 0.42) arco(a + 0.3, radio * (0.42 + 0.2 * R()), b + 0.3, radio * (0.45 + 0.24 * R()), 0.07); if (i % 2 === 0) arco(a, 0.2, a + (R() - 0.5) * 0.5, radio * (0.7 + 0.25 * R()), 0.02 + 0.05 * R()); }
  polvoEn(x, y, radio, null, 0.75, t); return true;
}
/** Una onda de llamas que corre por el piso hasta `radio` casillas. */
export function ondaEn(x: number, y: number, radio: number, el: ElFx = 'fuego', luz = 0.8, t = 0, alfa = 1): boolean { if (!llamasListas()) return false; if (el === 'rayo' && !G.__rayoLlama && corrienteEn(x, y, radio, t)) return true; if (el === 'frio' && !G.__hieloLlama) { polvoEn(x, y, radio, 'nieve', 0.9 * alfa, t); if (radio < 1.4 || !novaHielo(x, y, radio, { t })) coronaEn(x, y, radio * 0.94, 'escarcha', { alto: 9 + 4.5 * Math.sqrt(radio), d: 0.36 + 0.055 * radio, t }); return true; } if (el === 'sombra' && !G.__sombraLlama) { polvoEn(x, y, radio, 'sombra', 0.8 * alfa, t); coronaEn(x, y, radio * 0.8, 'oscuro', { alto: 10 + 5 * Math.sqrt(radio), d: 0.42 + 0.06 * radio, t }); const n = Math.min(14, Math.round(4 + radio * 2.4)), a0 = Math.random() * 6; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, r = radio * (0.62 + 0.3 * Math.random()), [h] = hogueraDe(9 + 8 * Math.random(), i); ponerDesde(h, 'sombra', x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, { t: t - 0.1 - r * 0.03, d: 0.6 + Math.random() * 0.6, luz: i % 4 ? 0 : 0.6, sem: i * 29 }); } return true; } if (el === 'luz' && !G.__luzLlama) { cortinaEn(x, y, radio, 'luz', { t, alfa }); polvoEn(x, y, radio * 0.95, null, 0.45 * alfa, t); return true; } const [n, e] = talla(T_ONDA, radio * PXC); return !!n && !!ponerFx(n, el, x, y, { esc: e, r: radio, luz, t, d: largoFx(n) - 0.085, alfa, ini: 0.085 }); } // (los dos primeros cuadros, donde es una flor de pétalos, no se ven)
/** Una columna que sale del piso. */
export function columnaEn(x: number, y: number, grande = false, el: ElFx = 'fuego', t = 0): boolean { return !!ponerFx(grande ? 'columna_g' : 'columna_c', el, x, y, { luz: 1, t }); }
/** Una nube de gas que se arrastra: varias de su tamaño regadas hasta cubrir `radio` casillas (una sola agrandada se ve a bloques). */
export function nubeEn(x: number, y: number, radio: number, d: number, el: ElFx = 'veneno', alfa = 0.85, t = 0): Llama | null {
  if (!llamasListas()) return null; const w = radio * PXC, n = w < 62 ? 1 : w < 96 ? 1 : Math.min(E.tactil ? 4 : 6, Math.round((w / 62) ** 1.5)), luz = el === 'veneno' ? 0.35 : 0; let r: Llama | null = null; const a0 = Math.random() * 6.28;
  for (let i = 0; i < n; i++) { const [h] = talla(T_NUBE, n > 1 ? 78 : w), a = a0 + (i / n) * 6.28, q = n > 1 ? radio * 0.55 : 0; r = ponerDesde(h, el, x, y, x + Math.cos(a) * q, y + Math.sin(a) * q, { d, r: Math.min(radio, 1.8) * 0.5, luz: i ? 0 : luz, alfa, t: t - i * 0.05 }) ?? r; } return r;
}
/** El viento que da vueltas alrededor de un punto (o de alguien, `sigue`) mientras dura. */
export function vorticeEn(x: number, y: number, radio: number, d: number, el: ElFx, o: Partial<Llama> = {}): Llama | null { if (!llamasListas()) return null; const [n, e] = talla(T_VORTICE, radio * PXC); return n ? ponerFx(n, el, x, y, { d, esc: e, r: radio, luz: 0, ...o }) : null; }
/** La nube de tormenta colgada con la panza en (x, y) de pantalla (`px`, su radio en puntos). `luz` de 0 a 1: el relámpago adentro. */
export function nubarron(ctx: CanvasRenderingContext2D, x: number, y: number, px: number, t: number, el: ElFx, alfa = 1, luz = 0, sem = 0): boolean {
  if (!llamasListas()) return false; const [n] = talla(T_NUBARRON, px); if (!n) return false; const i = cuadroLazo(n, t, sem); if (!pintaFx(ctx, n, el, i, x, y, { alfa })) return false;
  if (luz > 0.03) pintaFx(ctx, n, el === 'tormenta' ? 'rayo' : 'nieve', i, x, y, { alfa: alfa * Math.min(0.85, luz) }); return true;
}
/** El embudo que camina. */
export function remolinoEn(x: number, y: number, px: number, d: number, el: ElFx, o: Partial<Llama> = {}): Llama | null { if (!llamasListas()) return null; const [n, e] = talla(T_REMOLINO, px); return n ? ponerFx(n, el, x, y, { d, esc: e, r: 0.4, luz: 0, ...o }) : null; }

// ------------------------------------------------------------------ los nombres de siempre (cada clase pide 'estallido', 'onda', 'humo'...)
/** Los colores que son polvo y no llama. */
const SECO = new Set<ElFx>(['tierra', 'arena', 'nieve', 'ceniza', 'piedra', 'agua', 'hoja']);
/** La onda de estos es niebla que se abre y no un aro de llamas (de llamas verdes o rojas se leía como hongos). */
const NIEBLA = new Set<ElFx>(['veneno', 'sangre', 'gas', 'animas']);
export interface PideFx { k: string; x: number; y: number; z?: number; t?: number; d: number; s?: number; r?: number; id?: string; alfa?: number; pts?: number[][]; m?: any; ang?: number; p?: object }
/**
 * Lo que las clases piden con los nombres de sus efectos (un reventón, una onda, humo, niebla, una nube, polvo, un géiser, lenguas de fuego), hecho
 * con el fluido y del color que le toca. true si se encargó: el efecto viejo (discos y aros a pulso) ya no se crea. `el` null: queda el de siempre.
 */
export function fluidoDe(f: PideFx, el: ElFx | null): boolean {
  if ((f.k === 'impacto' || f.k === 'golpe') && f.p) return impactoEn(f.x, f.y, f.z ?? 0, f.k === 'golpe' ? (f.s ?? 1) * 1.1 : Math.min(3.2, (f.s ?? 1) * 0.95), f.ang, f.p as any, { t: f.t ?? 0 }); // (render/impacto.ts)
  if (!el || G.__poderesDisco || !llamasListas()) return false; const t = f.t ?? 0, s = f.s ?? 1, r = f.r ?? 1, z = f.z ?? 0, seco = SECO.has(el);
  switch (f.k) {
    case 'estallido': if (seco || f.m || s <= 0.05) return false; if (el === 'fuego' && z > 60) return true; // (el grito que reventaba en fuego encima de la cabeza)
      return bolaDeFuego(f.x, f.y, (8 + 13 * s) * 1.08, el, { z, t, luz: Math.min(1, 0.5 + 0.3 * s) });
    case 'reventon': if (seco) return false; return bolaDeFuego(f.x, f.y, 12 + 20 * s, el, { z, t, luz: 1 });
    case 'onda': if (r < 1.2) return false; if (yaHay(f.x, f.y, r)) return true; if (seco || el === 'rayo') return polvoEn(f.x, f.y, r, el === 'tierra' || el === 'piedra' || el === 'rayo' ? null : el, 0.8, t); // (la onda de un rayo levanta el polvo: un aro de llamas violetas no es un rayo)
      if (NIEBLA.has(el)) return polvoEn(f.x, f.y, r, el, 0.8, t); return ondaEn(f.x, f.y, r, el, 0.55, t, 0.95);
    case 'nova': if (yaHay(f.x, f.y, r)) return true; return ondaEn(f.x, f.y, r, el, 0.8, t);
    case 'humo': return !!nubeEn(f.x, f.y, Math.min(2.4, 1.3 * s), f.d, el === 'fuego' || seco ? 'ceniza' : el, 0.6, t - 0.12);
    case 'niebla': return !!nubeEn(f.x, f.y, r, f.d, el, 0.5, t);
    case 'nube': return !!nubeEn(f.x, f.y, r, f.d, el, f.alfa ?? 0.8, t);
    case 'polvo': return polvoEn(f.x, f.y, Math.max(0.9, r), el === 'tierra' || el === 'piedra' ? null : el, 0.85, t);
    case 'geiser': return columnaEn(f.x, f.y, s > 1.2, el, t);
    case 'llamas': { if (!f.pts || f.m?.franja) return false; regadosFx(f.x, f.y, f.pts).forEach(([dx, dy, k, ret], i) => { const [h] = hogueraDe((9 + 9 * Math.min(1.6, k)) * Math.min(1.3, s), i); ponerFx(h, el, f.x + dx, f.y + dy, { t: t - (ret ?? 0), d: f.d * (0.85 + 0.15 * ((i * 0.618) % 1)), luz: i % 3 ? 0 : 0.7, sem: i * 53 + 7 }); }); return true; }
  }
  return false;
}
/** Una sola onda a la vez en el mismo sitio: los poderes piden dos o tres aros seguidos (así se leían los de línea) y de llamas eran un campo de coliflores. */
const ondas: { x: number; y: number; r: number; t: number }[] = [];
function yaHay(x: number, y: number, r: number) { const t = performance.now(), k = (G.__camaraLenta ?? 1) || 1; while (ondas.length && t - ondas[0].t > 520 / k) ondas.shift(); if (ondas.some((o) => Math.hypot(o.x - x, o.y - y) < 1 && r <= o.r * 1.6)) return true; ondas.push({ x, y, r, t }); return false; }
/** El color de cada paleta de una clase (por identidad del objeto). */
export function colorDePaletas(PAL: Record<string, object>, EL: Record<string, ElFx>): (p: object | undefined) => ElFx | null { const m = new Map<object, ElFx>(); for (const k in EL) if (PAL[k]) m.set(PAL[k], EL[k]); return (p) => (p ? m.get(p) ?? null : null); }
/** El rumbo de la bola (0 a 15) para una velocidad en casillas. */
export const rumboBola = (vx: number, vy: number) => { const a = Math.atan2((vx + vy) / Math.SQRT2, (vx - vy) / Math.SQRT2); return ((Math.round((Math.PI - a) / (Math.PI / 8)) % 16) + 16) % 16; };
/** La que cae derecho desde arriba (la serie 16 de las hojas nuevas: con el rumbo del piso salía un tubo cortado). false si no está. */
export function bolaCayendo(ctx: CanvasRenderingContext2D, el: ElFx, x: number, y: number, r: number, t: number, alfa = 1): boolean { if (!llamasListas()) return false; const [n, w] = r > 10.5 ? ['bola_g', 13] : r > 6.3 ? ['bola_m', 8] : ['bola_c', 5], h = hojaDe(n as string); if (!h || h.cu.length < 17) return false; const e = r / (w as number); return pintaFx(ctx, n as string, el, cuadroLazo(n as string, t), x, y, { serie: 16, alfa, esc: Math.abs(e - 1) < 0.16 ? 1 : e }); }
/** Una bola de fuego en vuelo con el centro en (x, y) de pantalla. `r` radio en puntos. */
export function bolaEn(ctx: CanvasRenderingContext2D, el: ElFx, x: number, y: number, vx: number, vy: number, r: number, t: number, alfa = 1): boolean { if (!llamasListas()) return false; const [n, w] = r > 10.5 ? ['bola_g', 13] : r > 6.3 ? ['bola_m', 8] : ['bola_c', 5], e = r / (w as number); return pintaFx(ctx, n as string, el, cuadroLazo(n as string, t), x, y, { serie: rumboBola(vx, vy), alfa, esc: Math.abs(e - 1) < 0.16 ? 1 : e }); }
