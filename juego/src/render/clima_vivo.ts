// El clima propio de cada tierra (23 dic 2026). Los de antes eran hojas de una biblioteca pegadas a la pantalla: la ventisca del norte se leía como rayitas de un video roto, la
// ceniza eran flores de cerezo pintadas de gris, y la aurora y las estrellas fugaces iban acostadas encima del piso, como si el cielo estuviera en el suelo. Ahora todo pasa en el
// mundo: el copo cae en un punto, lo empuja la ráfaga y se enciende si pasa cerca de un fuego; la nieve suelta corre a ras del suelo como una culebra; la aurora es la luz que cae
// sobre la nieve; la ceniza da vueltas al caer y las brasas nacen de los fuegos y suben; la estrella cae de verdad, con su golpe; y las nubes pasan por el piso como sombras.
// A puntos enteros del mundo y con dibujos hechos una vez. `__climaViejo` vuelve a los de la biblioteca, `__sinClimaVivo` no pinta ninguno, `__rafagaYa` (0 a 1) deja fija la ráfaga.
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { luces } from './luces';
import { luzEn, hayPiso } from './lluvia';
import { aguaEn } from './suelo_vivo';
import { cineActivo } from './cine_gl';

const G = globalThis as any, R = Math.random, PI2 = Math.PI * 2; type Pant = (x: number, y: number) => [number, number];
export const climaVivo = () => !G.__climaViejo;
/** Lo de la biblioteca que este archivo reemplaza (pfx_mundo.ts no lo dibuja). */
export const CLIMA_PROPIO = new Set(['fx_nieve', 'fx_ventisca', 'fx_aurora', 'fx_ceniza_cae', 'fx_astros_caen', 'fx_nubes', 'fx_niebla']);
const fuera = (...ids: string[]) => { const f = G.__climaFuera as string[] | undefined; return !!f && ids.some((i) => f.includes(i)); };

// ------------------------------------------------------------------ qué lleva cada zona
type Grano = [number, number, number]; const NIEVE: Grano = [12, 13, 14], ARENA: Grano = [13, 11, 8], CENIZA: Grano = [8, 7, 7];
/** Lo que el viento levanta en cada tierra: el grano (color de 0 a 15), cuánto sopla y cuánto de eso anda en el aire. */
interface Sopla { c: Grano; k: number; aire: number }
const SOPLA: Record<string, Sopla> = { a4_glaciar: { c: NIEVE, k: 1, aire: 1 }, a4_picos: { c: NIEVE, k: 0.66, aire: 0.82 }, a4_fortin: { c: NIEVE, k: 0.34, aire: 0.6 }, a2_dunas: { c: ARENA, k: 0.8, aire: 0.3 }, a2_oasis: { c: ARENA, k: 0.45, aire: 0.14 }, a2_ruinas: { c: ARENA, k: 0.55, aire: 0.18 }, a5_llanuras: { c: CENIZA, k: 0.7, aire: 0 } };
const NEVANDO: Sopla = { c: NIEVE, k: 0.34, aire: 0.6 };
const AURORA: Record<string, number> = { a4_picos: 1, a4_glaciar: 0.55, a4_fortin: 0.7 };
const NUBES: Record<string, number> = { a2_dunas: 0.3, a2_oasis: 0.26, a2_ruinas: 0.28, a4_picos: 0.2, a7_cielo: 0.24, a7_jardin: 0.2, a7_campamento: 0.16, a3_selva: 0.2 };
const ASTROS = /^a7_(cielo|islas1|islas2|campamento|jardin)$/;
const soplaEn = (j: Juego): Sopla | null => { const z = j.zona as any, s = SOPLA[z.id]; if (z.tipo === 'mazmorra' || G.__sinSoplo) return null; if (z.nieve) return fuera('fx_nieve', 'fx_ventisca') ? null : s?.c === NIEVE ? s : NEVANDO; return s && s.c !== NIEVE && !fuera('fx_ventisca', 'arena') ? s : null; };
const cenizaDe = (j: Juego) => { const z = j.zona as any; return z.ceniza && z.tipo !== 'mazmorra' && !fuera('fx_ceniza_cae') ? (z.tipo === 'pueblo' ? 0.6 : 1) : 0; };

// ------------------------------------------------------------------ texturas hechas una vez, que se repiten sin costura
export const lz = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const hs = (i: number, k: number) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const md = (a: number, n: number) => ((a % n) + n) % n;
const ruidoP = (x: number, y: number, px: number, py: number, s: number) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (i: number, k: number) => hs(md(i, px) * 57 + md(k, py), s), A = h(X, Y), B = h(X + 1, Y), C = h(X, Y + 1), D = h(X + 1, Y + 1); return A + (B - A) * u + (C - A) * v + (A - B - C + D) * u * v; };
export const fbmP = (x: number, y: number, px: number, py: number, s: number, o = 4) => { let v = 0, a = 0.5, t = 0; for (let k = 0; k < o; k++) { v += a * ruidoP(x, y, px, py, s + k * 13); t += a; x *= 2; y *= 2; px *= 2; py *= 2; a *= 0.5; } return v / t; };
export const sua = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const texs = new Map<string, HTMLCanvasElement>();
function tex(id: string, w: number, h: number, f: (x: number, y: number, o: number, d: Uint8ClampedArray) => void) { let c = texs.get(id); if (c) return c; c = lz(w, h); const g = c.getContext('2d')!, im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f(x, y, (y * w + x) * 4, im.data); g.putImageData(im, 0, 0); texs.set(id, c); return c; }
/** Lo que corre a ras del suelo (nieve, arena, ceniza): granos sueltos, más juntos por dentro de cada hebra. */
const soplo = (c: Grano) => tex('soplo' + c.join(), 256, 128, (x, y, o, d) => { const w = fbmP((x / 256) * 3, (y / 128) * 3, 3, 3, 5, 2), r = 1 - Math.abs(fbmP((x / 256) * 3, (y / 128) * 13 + w * 3, 3, 13, 21, 3) * 2 - 1), k = sua(0.7, 0.97, r), n = hs(x * 131 + y, 3); d[o] = Math.min(255, c[0] * 17 + 20); d[o + 1] = Math.min(255, c[1] * 17 + 12); d[o + 2] = Math.min(255, c[2] * 17 + 6); d[o + 3] = n < k * 0.62 ? 90 + 150 * k * hs(x + y * 977, 9) : k > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 + 0.25 ? 46 : 0; });
/** Manchas grandes y blandas: lo que abre y cierra a las demás capas. */
const mancha = () => tex('mancha', 512, 256, (x, y, o, d) => { d[o + 3] = 255 * sua(0.4, 0.66, fbmP((x / 512) * 4, (y / 256) * 4, 4, 4, 41, 3)); });
const nube = () => tex('nube', 256, 128, (x, y, o, d) => { d[o] = 10; d[o + 1] = 12; d[o + 2] = 22; d[o + 3] = 255 * sua(0.44, 0.7, fbmP((x / 256) * 3, (y / 128) * 3, 3, 3, 61, 4)); });
/** La neblina baja, en ocho pasos con trama. */
const neblina = () => tex('neblina', 512, 256, (x, y, o, d) => { const w = fbmP((x / 512) * 4, (y / 256) * 4, 4, 4, 71, 2) * 2, v = sua(0.36, 0.82, fbmP((x / 512) * 5 + w, (y / 256) * 9, 5, 9, 81, 4)) * 8, q = Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16); d[o] = 168; d[o + 1] = 178; d[o + 2] = 188; d[o + 3] = (q / 8) * 200; });
/** La luz de la aurora en el suelo: cortinas de verde a violeta. */
const aurora = () => tex('aurora', 512, 256, (x, y, o, d) => { const w = fbmP((x / 512) * 3, (y / 256) * 2, 3, 2, 91, 3), c = 1 - Math.abs(fbmP((x / 512) * 4 + w * 2.4, (y / 256) * 2, 4, 2, 95, 2) * 2 - 1), k = sua(0.62, 1, c) * (0.45 + 0.55 * fbmP((x / 512) * 24, (y / 256) * 2, 24, 2, 99, 2)), m = sua(0.36, 0.64, fbmP((x / 512) * 2, (y / 256) * 2, 2, 2, 103, 2)), v = Math.floor(k * 10 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 10; d[o] = 34 + 92 * m; d[o + 1] = 190 - 104 * m; d[o + 2] = 136 + 60 * m; d[o + 3] = 255 * v; });
function mosaico(g: CanvasRenderingContext2D, c: HTMLCanvasElement, ox: number, oy: number, W: number, H: number, e = 1) { const w = c.width * e, h = c.height * e; for (let y = md(Math.round(oy), h) - h; y < H; y += h) for (let x = md(Math.round(ox), w) - w; x < W; x += w) if (e === 1) g.drawImage(c, x, y); else g.drawImage(c, x, y, w, h); }
let capa: HTMLCanvasElement | null = null;
/** Dos texturas que corren distinto, una abierta por la otra: el dibujo nunca se repite. Se pega de una vez. */
function cruzada(ctx: CanvasRenderingContext2D, a: HTMLCanvasElement, ax: number, ay: number, b: HTMLCanvasElement, bx: number, by: number, W: number, H: number, alfa: number, hueco?: (g: CanvasRenderingContext2D) => void) {
  W = Math.ceil(W); H = Math.ceil(H); capa ??= lz(W, H); if (capa.width !== W || capa.height !== H) { capa.width = W; capa.height = H; } const g = capa.getContext('2d')!; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
  mosaico(g, a, ax, ay, W, H); g.globalCompositeOperation = 'destination-in'; unir(g, b, bx, by, W, H); if (hueco) { g.globalCompositeOperation = 'destination-out'; hueco(g); } ctx.save(); ctx.globalAlpha = alfa; ctx.imageSmoothingEnabled = false; ctx.drawImage(capa, 0, 0); ctx.restore();
}
let junta: HTMLCanvasElement | null = null;
/** (la máscara va de una sola pieza: con `destination-in` cada mosaico borraría lo de afuera del suyo) */
function unir(g: CanvasRenderingContext2D, b: HTMLCanvasElement, bx: number, by: number, W: number, H: number) { const w = Math.ceil(W / b.width + 1) * b.width, h = Math.ceil(H / b.height + 1) * b.height; if (!junta || junta.width !== w || junta.height !== h || (junta as any).de !== b) { junta = lz(w, h); (junta as any).de = b; mosaico(junta.getContext('2d')!, b, 0, 0, w, h); } g.drawImage(junta, md(Math.round(bx), b.width) - b.width, md(Math.round(by), b.height) - b.height); }

// ------------------------------------------------------------------ los copos
/** Cada forma: [x, y, fuerza 0 a 9]. Las cuatro primeras quietas, las demás corridas por la ráfaga (cada vez más largas). */
const FORMA: [number, number, number][][] = [
  [[0, 0, 9]], [[0, 0, 9], [1, 0, 5]], [[0, 0, 9], [-1, 0, 4], [1, 0, 4], [0, -1, 4], [0, 1, 3]], [[0, 0, 9], [1, 0, 8], [0, 1, 7], [1, 1, 5]],
  [[0, 0, 9], [1, 0, 6], [2, -1, 3]], [[0, 0, 9], [1, 0, 7], [2, -1, 5], [3, -1, 2]], [[0, 0, 9], [1, 0, 8], [2, -1, 6], [3, -1, 4], [4, -2, 2], [5, -2, 1]],
  // la ceniza, que da vueltas: de plano, de canto, de punta
  [[0, 0, 9], [1, 0, 7], [0, 1, 7], [1, 1, 6], [2, 0, 4]], [[0, 0, 8], [1, 0, 8], [2, 0, 5]], [[0, 0, 7], [0, 1, 6]], [[0, 0, 8], [1, 1, 6], [1, 0, 7]],
];
const dibujos = new Map<number, HTMLCanvasElement>();
function copo(f: number, col: number, lu: number): HTMLCanvasElement { const k = (f * 4096 + col) * 8 + lu; let c = dibujos.get(k); if (c) return c; if (dibujos.size > 900) dibujos.clear(); c = lz(8, 6); const g = c.getContext('2d')!, r = ((col >> 8) & 15) * 17, v = ((col >> 4) & 15) * 17, b = (col & 15) * 17, a = 0.5 + lu * 0.075; for (const [x, y, n] of FORMA[f]) { g.fillStyle = `rgba(${r},${v},${b},${Math.min(1, a * (n / 9)).toFixed(3)})`; g.fillRect(1 + x, 3 + y, 1, 1); } dibujos.set(k, c); return c; }
interface Copo { x: number; y: number; z: number; v: number; w: number; f: number; s: number }
const copos: Copo[] = [], cenizas: Copo[] = []; let deZona = '', corre = 0, corre2 = 0;
export const soplando = { r: 0.4, incl: 0.5 };
/** Un copo en el aire: (x, y) es el punto del piso que tiene debajo ahora, y ese punto lo corre el viento (si se inclinara desde donde va a caer, al arreciar la ráfaga todo se iría contra el viento). */
const nace = (q: Copo, W: number, H: number, aM: Pant, alto: number, como: 'donde sea' | 'arriba' | 'barlovento') => { const sx = como === 'barlovento' ? W + 4 + R() * 16 : R() * (W + 20) - 10, sy = R() * (H + alto) - 4; [q.x, q.y] = aM(sx, sy); q.z = como === 'arriba' ? alto * (0.75 + R() * 0.25) : R() * alto; q.v = 0.7 + R() * 0.7; q.w = 0.8 + R() * 1.6; q.f = R() * PI2; q.s = R(); return q; };
let lejos: HTMLCanvasElement | null = null;
/** El fondo de la nevada: puntos de un pixel, muchos, que no se siguen con la vista. */
function fondo() { if (lejos) return lejos; const n = 224; lejos = lz(n, n); const g = lejos.getContext('2d')!; for (let k = 0; k < 190; k++) { const a = 0.16 + hs(k, 5) * 0.4; g.fillStyle = `rgba(206,220,238,${a.toFixed(3)})`; g.fillRect(Math.floor(hs(k, 1) * n), Math.floor(hs(k, 2) * n), hs(k, 7) < 0.12 ? 2 : 1, 1); } return lejos; }

/** El viento de la zona: ráfagas largas con golpes cortos encima. `k` cuánto sopla la tierra (0 a 1). */
function viento(t: number, dt: number, k: number) { const u = 0.5 + 0.5 * Math.sin(t * 0.21 + 0.6), g = Math.max(0, Math.sin(t * 0.47 + 1.7)) ** 3, r = Math.min(1, k * (0.18 + 0.5 * u + 0.75 * g)); soplando.r += ((G.__rafagaYa ?? r) - soplando.r) * Math.min(1, dt * 1.2); soplando.incl = 0.35 + 2.5 * soplando.r; corre += dt * (90 + 330 * soplando.r); corre2 += dt * (30 + 70 * soplando.r); }

// ------------------------------------------------------------------ las estrellas que caen (acto 7)
interface Astro { x: number; y: number; t: number; lado: number; g: number; n: number }
const astros: Astro[] = []; let proxAstro = 1.5, cuenta = 0;
const CAE = 0.42, ALTO = 300;

/** Lo que va con el piso, debajo de los cuerpos: las sombras de las nubes, la luz de la aurora, la nieve que corre a ras y el golpe de la estrella. */
export function climaSuelo(ctx: CanvasRenderingContext2D, j: Juego, dt: number, t: number, aP: Pant, W: number, H: number) {
  if (!climaVivo() || G.__sinClimaVivo) return; const z = j.zona, id = z.id + ':' + z.semilla; dt = Math.min(dt, 0.05); if (deZona !== id) { deZona = id; copos.length = cenizas.length = astros.length = brasas.length = 0; proxAstro = 1 + R() * 2; }
  const [ox, oy] = aP(0, 0), sp = soplaEn(j), au = AURORA[z.id] ?? 0, nb = NUBES[z.id] ?? 0; if (sp) viento(t, dt, sp.k);
  if (nb && !fuera('fx_nubes')) { ctx.save(); ctx.globalAlpha = nb; ctx.imageSmoothingEnabled = true; mosaico(ctx, nube(), ox - t * 15, oy + t * 5, W, H, 5); ctx.restore(); }
  if (au && !fuera('fx_aurora')) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = au * (0.17 + 0.08 * Math.sin(t * 0.31)); ctx.imageSmoothingEnabled = false; mosaico(ctx, aurora(), ox + t * 9, oy, W, H, 2); ctx.globalAlpha *= 0.7; mosaico(ctx, aurora(), ox * 1 - t * 13 + 311, oy + 97, W, H, 2); ctx.restore(); }
  if (sp) { const a = sp.k * sua(0.16, 0.85, soplando.r); if (a > 0.04) cruzada(ctx, soplo(sp.c), ox - corre, oy, mancha(), ox - corre2, oy + corre2 * 0.12, W, H, Math.min(0.85, a * 0.95)); }
  if (!cineActivo() && !fuera('fx_niebla') && !G.__sinBruma) { const nf = z.tipo === 'mazmorra' ? 0 : Math.max((z as any).niebla ?? 0, NIEBLA[z.id] ?? 0); if (nf > 0.2) { const [hx, hy] = aP(j.heroe.x, j.heroe.y); cruzada(ctx, neblina(), ox - t * 11, oy + t * 2, mancha(), ox + t * 6, oy - t, W, H, Math.min(0.6, nf * 0.85) * (1 - 0.7 * ((G.__cercaMon as number) || 0)), (g) => { g.drawImage(claro(), Math.round(hx) - 72, Math.round(hy) - 38); }); } }
  for (const s of astros) { const e = s.t - CAE; if (e < 0 || e > 1.1) continue; const [px, py] = aP(s.x, s.y), X = Math.round(px), Y = Math.round(py), a = (1 - e / 1.1) ** 2; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.8; ctx.drawImage(halo(), X - 32, Y - 16); ctx.restore(); if (e < 0.4) { const r = 4 + e * 46; ctx.fillStyle = `rgba(255,226,150,${(0.75 * (1 - e / 0.4)).toFixed(3)})`; for (let k = 0; k < 22; k++) { const g = (k / 22) * PI2; ctx.fillRect(Math.round(X + Math.cos(g) * r), Math.round(Y + Math.sin(g) * r * 0.5), 1, 1); } } }
}
const NIEBLA: Record<string, number> = { a6_costa: 0.4, a6_barrio1: 0.45, a6_barrio2: 0.45 };
let cl: HTMLCanvasElement | null = null, hl: HTMLCanvasElement | null = null;
/** El claro que abre el héroe al andar por la neblina. */
function claro() { if (cl) return cl; cl = lz(144, 76); const g = cl.getContext('2d')!, im = g.createImageData(144, 76); for (let y = 0; y < 76; y++) for (let x = 0; x < 144; x++) { const d = Math.hypot((x - 72) / 72, (y - 38) / 38); im.data[(y * 144 + x) * 4 + 3] = 255 * Math.floor(sua(1, 0.35, d) * 8 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 8; } g.putImageData(im, 0, 0); return cl; }
function halo() { if (hl) return hl; hl = lz(64, 32); const g = hl.getContext('2d')!, im = g.createImageData(64, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot((x - 32) / 32, (y - 16) / 16), v = Math.max(0, 1 - d) ** 2, o = (y * 64 + x) * 4; im.data[o] = 255; im.data[o + 1] = 206; im.data[o + 2] = 116; im.data[o + 3] = 230 * Math.floor(v * 7 + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 7; } g.putImageData(im, 0, 0); return hl; }

// ------------------------------------------------------------------ las brasas de la ceniza
interface Brasa { x: number; y: number; z: number; vx: number; vz: number; t: number; d: number; f: number; g: boolean }
const brasas: Brasa[] = []; const CALOR = ['255,240,184', '255,196,92', '255,140,40', '224,78,18', '146,38,14', '74,34,28'];

/** Lo que va en el aire, después de la luz. `k` la calidad (0,5 o 1). */
export function climaAire(ctx: CanvasRenderingContext2D, j: Juego, dt: number, t: number, aP: Pant, aM: Pant, W: number, H: number, k: number) {
  if (!climaVivo() || G.__sinClimaVivo) return; dt = Math.min(dt, 0.05); const z = j.zona, tac = E.tactil, sp = soplaEn(j), nieva = sp?.c === NIEVE, cz = cenizaDe(j), [ox, oy] = aP(0, 0); if (!sp?.aire && !cz && !ASTROS.test(z.id)) return;
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  if (sp?.aire) {
    const r = soplando.r, inc = soplando.incl, vel = 26 + 104 * r, n = Math.round(Math.min(tac ? 140 : 320, (W * H) / (tac ? 1150 : 720)) * k * sp.aire), alto = 150, nv = sp.k;
    // el fondo, dos veces y más lento que lo de cerca
    if (nieva) for (let q = 0; q < (tac ? 1 : 2); q++) { ctx.globalAlpha = (q ? 0.55 : 0.9) * (0.45 + 0.5 * nv); mosaico(ctx, fondo(), ox * 0.92 - corre * (q ? 0.38 : 0.55) + Math.sin(t * 0.7 + q) * 6, oy * 0.92 + t * (q ? 17 : 27) + q * 90, W, H); } ctx.globalAlpha = 1;
    if (!nieva) ctx.globalAlpha = sua(0.3, 0.75, r); // (la arena solo vuela con la ráfaga)
    if (copos.length > n) copos.length = n; while (copos.length < n) copos.push(nace({ x: 0, y: 0, z: 0, v: 1, w: 1, f: 0, s: 0 }, W, H, aM, alto, 'donde sea'));
    for (const c of copos) {
      const cae = c.v * vel * dt, sop = (cae * inc) / 32; c.z -= cae; c.x -= sop; c.y += sop; if (c.z <= 0) nace(c, W, H, aM, alto, 'arriba'); const [px, py] = aP(c.x, c.y); if (px < -14) { nace(c, W, H, aM, alto, 'barlovento'); continue; } if (py < -24 || py > H + alto + 24 || px > W + 40) { nace(c, W, H, aM, alto, 'donde sea'); continue; }
      const X = px + Math.sin(t * c.w + c.f) * 7 * (1 - r * 0.7), Y = py - c.z; if (X < -8 || X > W + 8 || Y < -8 || Y > H + 8) continue; const vx = c.v * vel * inc, f = vx > 210 ? 6 : vx > 130 ? 5 : vx > 74 ? 4 : c.s < 0.5 ? 0 : c.s < 0.74 ? 1 : c.s < 0.92 ? 2 : 3;
      const l = luzEn(X, py, c.z, sp.c); ctx.drawImage(copo(f, l.col, l.lu), Math.round(X) - 1, Math.round(Y) - 3);
    }
    // los de adelante, grandes y fuera de foco: corren más que la cámara
    const m = !nieva ? 0 : tac ? 7 : 14, AW = W + 40, AH = H + 40; ctx.fillStyle = '#dfe8f2'; for (let i = 0; i < m; i++) { const x = md(hs(i, 1) * AW - ox * -1.35 - corre * (1.25 + hs(i, 4) * 0.5) + Math.sin(t * 0.8 + i) * 12, AW) - 20, y = md(hs(i, 2) * AH + oy * 1.35 + t * (46 + hs(i, 3) * 40), AH) - 20, X = Math.round(x), Y = Math.round(y); ctx.globalAlpha = 0.2; ctx.fillRect(X, Y - 1, 3, 5); ctx.fillRect(X - 1, Y, 5, 3); ctx.globalAlpha = 0.24; ctx.fillRect(X, Y, 3, 3); }
    ctx.globalAlpha = 1;
  }
  if (cz) {
    const inc = 0.32 + 0.2 * Math.sin(t * 0.23), alto = 150, n = Math.round((tac ? 46 : 96) * k * cz); if (cenizas.length > n) cenizas.length = n; while (cenizas.length < n) cenizas.push(nace({ x: 0, y: 0, z: 0, v: 1, w: 1, f: 0, s: 0 }, W, H, aM, alto, 'donde sea'));
    for (const c of cenizas) { const cae = c.v * 19 * dt, sop = (cae * inc) / 32; c.z -= cae; c.x -= sop; c.y += sop; if (c.z <= 0) nace(c, W, H, aM, alto, 'arriba'); const [px, py] = aP(c.x, c.y); if (px < -14 || py < -24 || py > H + alto + 24 || px > W + 40) { nace(c, W, H, aM, alto, 'donde sea'); continue; } const X = px + Math.sin(t * c.w * 0.8 + c.f) * 10, Y = py - c.z + Math.sin(t * c.w * 1.6 + c.f) * 2.4; if (X < -8 || X > W + 8 || Y < -8 || Y > H + 8) continue; const l = luzEn(X, py, c.z, CENIZA); ctx.drawImage(copo(c.s < 0.4 ? (Math.floor(t * c.w * 1.4 + c.f) & 1 ? 0 : 9) : 7 + (Math.floor(t * c.w * 2.2 + c.f * 3) & 3), l.col, Math.min(6, l.lu + 1)), Math.round(X) - 1, Math.round(Y) - 3); }
    // las brasas: nacen de los fuegos que se ven (o del suelo que arde), suben dando vueltas y se apagan en gris
    const tope = Math.round((tac ? 26 : 60) * k * cz); if (brasas.length < tope && R() < dt * (tac ? 16 : 34)) { const cal = luces.filter((l) => l.k > 0.25 && l.c[0] > l.c[2] * 1.5 && l.x > -20 && l.x < W + 20 && l.y > 0 && l.y < H + 60), l = cal.length && R() < 0.7 ? cal[Math.floor(R() * cal.length)] : null, [x, y] = l ? aM(l.x + (R() - 0.5) * 14, l.y) : aM(R() * W, R() * (H + 60)); if (l || hayPiso(z, x, y)) brasas.push({ x, y, z: l ? l.h * (0.5 + R() * 0.5) : 0, vx: (R() - 0.6) * 0.5, vz: 26 + R() * 44, t: 0, d: 1.8 + R() * 2.6, f: R() * PI2, g: R() < 0.22 }); }
    for (let i = brasas.length - 1; i >= 0; i--) {
      const b = brasas[i]; b.t += dt; if (b.t >= b.d) { brasas[i] = brasas[brasas.length - 1]; brasas.pop(); continue; } const u = b.t / b.d, sx = Math.sin(t * 2.3 + b.f) * 0.7 + Math.sin(t * 5.1 + b.f * 2) * 0.35; b.x += (b.vx - 0.35 + sx * 0.5) * dt; b.y += (-b.vx + 0.35 - sx * 0.5) * dt; b.z += b.vz * (1 - u * 0.55) * dt;
      const [px, py] = aP(b.x, b.y), X = Math.round(px), Y = Math.round(py - b.z); if (X < -4 || X > W + 4 || Y < -4 || Y > H + 4) continue; const c = CALOR[Math.min(5, Math.floor(u * 5.4 + (Math.sin(t * 13 + b.f) > 0.5 ? 0.7 : 0)))], a = Math.min(1, (1 - u) * 3);
      if (u < 0.55) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${c},${(0.16 * a).toFixed(3)})`; ctx.fillRect(X - 1, Y - 1, 3 + +b.g, 3 + +b.g); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = `rgba(${c},${a.toFixed(3)})`; ctx.fillRect(X, Y, b.g ? 2 : 1, b.g ? 2 : 1); ctx.fillStyle = `rgba(${c},${(a * 0.4).toFixed(3)})`; ctx.fillRect(X - Math.sign(sx), Y + 1 + +b.g, 1, 1);
    }
  }
  if (ASTROS.test(z.id) && !fuera('fx_astros_caen')) {
    proxAstro -= dt; if (proxAstro <= 0) { proxAstro = z.tipo === 'pueblo' ? 3 + R() * 5 : 1.1 + R() * 2.6; const [x, y] = aM(W * (0.06 + R() * 0.88), H * (0.12 + R() * 0.84)); if (Math.hypot(x - j.heroe.x, y - j.heroe.y) > 2.5) astros.push({ x, y, t: 0, lado: R() < 0.8 ? 1 : -1, g: 0.7 + R() * 0.6, n: ++cuenta }); }
    for (let i = astros.length - 1; i >= 0; i--) {
      const s = astros[i]; s.t += dt; if (s.t > 1.6) { astros.splice(i, 1); continue; } const [px, py] = aP(s.x, s.y), u = Math.min(1, s.t / CAE), piso = hayPiso(z, s.x, s.y) && !aguaEn(s.x, s.y), baja = piso ? 1 : 1.5;
      // la raya: de la cola a la cabeza, cada tramo se apaga a su tiempo
      const n = ALTO; for (let q = 0; q < n; q++) { const v = q / (n - 1); if (v > u * baja) break; const edad = s.t - (v / baja) * CAE, a = Math.max(0, 1 - edad / 0.34) * (piso ? 1 : Math.max(0, 1.35 - v)); if (a <= 0.02) continue; const zz = ALTO * (1 - v * (piso ? 1 : 1.35)), X = Math.round(px + s.lado * zz * 0.55), Y = Math.round(py - zz), cab = v > u * baja - 0.05; ctx.fillStyle = cab ? `rgba(255,252,232,${a.toFixed(3)})` : `rgba(255,${Math.round(214 - 60 * (1 - a))},${Math.round(130 - 60 * (1 - a))},${(a * 0.85).toFixed(3)})`; const an = cab ? 2 : 1; ctx.fillRect(X, Y, an, baja > 1 ? 2 : 1); if (a > 0.6 && q % 2) { ctx.fillStyle = `rgba(255,200,110,${(a * 0.25).toFixed(3)})`; ctx.fillRect(X - 1, Y, an + 2, 1); } }
      // el golpe: chispas que saltan y caen
      const e = s.t - CAE; if (piso && e >= 0 && e < 0.7) for (let q = 0; q < 11; q++) { const g = hs(q, 3) * PI2, v = (16 + 44 * hs(q, 5)) * s.g, X = Math.round(px + Math.cos(g) * v * e), Y = Math.round(py + Math.sin(g) * v * 0.5 * e - (52 + 60 * hs(q, 8)) * e + 170 * e * e); if (Y > py + Math.sin(g) * v * 0.5 * e + 1) continue; ctx.fillStyle = `rgba(255,${Math.round(236 - 90 * e)},${Math.round(170 - 130 * e)},${(1 - e / 0.7).toFixed(3)})`; ctx.fillRect(X, Y, q % 4 ? 1 : 2, 1); }
    }
  }
  ctx.imageSmoothingEnabled = sm; ctx.restore();
}
/** La luz de lo que cae del cielo, para luces.ts: [quién, x, y del piso, alto, radio, fuerza]. */
export function lucesClima(aP: Pant): [string, number, number, number, number, number][] { const o: [string, number, number, number, number, number][] = []; for (const s of astros) { const [px, py] = aP(s.x, s.y); if (s.t < CAE) { const zz = ALTO * (1 - s.t / CAE); o.push(['astro' + s.n, px + s.lado * zz * 0.55, py, zz + 6, 120, 0.3]); } else { const e = (s.t - CAE) / 0.8; if (e < 1) o.push(['astro' + s.n, px, py, 10, 130, 0.62 * (1 - e) ** 2]); } } return o; }
G.__climaDatos = () => ({ copos: copos.length, cenizas: cenizas.length, brasas: brasas.length, astros: astros.length, ...soplando });
