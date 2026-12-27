// La lluvia viva (23 dic 2026, Rick: "con un agua increíblemente realista. Lluvia, sonidos e iluminación").
//
// La de antes eran rayas pegadas a la pantalla que no caían en ningún lado, y los charcos, manchas azules pintadas encima del piso. Ahora cada gota cae en un punto del mundo:
// baja inclinada por el viento, termina ahí y ahí revienta (en el agua abre su anillo, agua_pintor.ts). De noche la lluvia se ve por la luz: la gota que pasa cerca de un fuego
// se enciende de su color, la que cae lejos es apenas una hebra gris, y al fondo va una cortina que sopla con las ráfagas. El piso está mojado de verdad (suelo_pintor.ts:
// `moja` y `charcoLluvia`) y la tormenta tiene relámpagos que alumbran la escena desde un lado, con sus sombras, aclaran el agua y traen su trueno según lo lejos que cayeron.
// Todo a puntos enteros del mundo y con dibujos ya hechos (nada de trazos suavizados). `__lluviaVieja` vuelve a la de antes, `__sinLluvia` la quita, `__rayoYa` ('lejos', 'cerca', 'cae') suelta uno.
import type { Juego } from '../juego/mundo';
import { E } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { Sonido } from '../audio/sonido';
import { luces } from './luces';
import { aguaEn, cielo } from './suelo_vivo';

const G = globalThis as any, R = Math.random;
type Pant = (x: number, y: number) => [number, number];
export const lluviaViva = () => !G.__lluviaVieja;
export const viento = { r: 0.5, incl: 0.25 };

// ------------------------------------------------------------------ dibujos hechos una vez
const INCL = [0.14, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5], cubo = (i: number) => { let m = 0; for (let k = 1; k < INCL.length; k++) if (Math.abs(INCL[k] - i) < Math.abs(INCL[m] - i)) m = k; return m; };
const lz = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// (27 dic 2026, Rick: «no es fluido ni en el PC») Cada gota tenía su lienzo por color y por fuerza de la luz, de a 700 guardados: con la llama titilando nunca alcanzaban y se armaban de 20 a 35
// lienzos nuevos en cada cuadro. Ahora todas viven en una sola lámina: por largo, viento y color, y la fuerza de la luz va como transparencia al pegarla. Lo nuevo se pinta todo junto antes de pegar
// la primera. `__gotasSueltas` lo de antes.
/** Una lámina de casillas iguales: `casilla(clave, pinta)` da la esquina de la suya (la pinta si no estaba). Cuando se llena empieza de nuevo. */
class Hojita {
  cv: HTMLCanvasElement | null = null; private c!: CanvasRenderingContext2D; private m = new Map<number, number>(); private nx: number; private tope: number;
  constructor(private w: number, private h: number, private W: number, private H: number) { this.nx = Math.floor(W / w); this.tope = this.nx * Math.floor(H / h); }
  casilla(k: number, pinta: (c: CanvasRenderingContext2D, x: number, y: number) => void): number {
    let i = this.m.get(k); if (i !== undefined) return i; if (!this.cv) { this.cv = lz(this.W, this.H); this.c = this.cv.getContext('2d')!; }
    if (this.m.size >= this.tope) return -1; i = this.m.size; this.m.set(k, i); pinta(this.c, (i % this.nx) * this.w, Math.floor(i / this.nx) * this.h); return i;
  }
  /** Llena: se vacía entre un cuadro y otro (nunca con gotas a medio pegar). */
  nuevoCuadro() { if (this.cv && this.m.size >= this.tope) { this.m.clear(); this.c.clearRect(0, 0, this.W, this.H); } }
  pega(ctx: CanvasRenderingContext2D, i: number, x: number, y: number, w: number, h: number) { ctx.drawImage(this.cv!, (i % this.nx) * this.w, Math.floor(i / this.nx) * this.h, w, h, x, y, w, h); }
}
const hojaHebras = new Hojita(20, 32, 1020, 1024), hojaSalpica = new Hojita(13, 9, 520, 1020);
const hebras = new Map<number, HTMLCanvasElement>();
/** Una gota en el aire: la cabeza clara abajo y la cola que se pierde. `col` 12 bits, `lu` 0 a 7, `cl` 0 fina, 1 cercana. */
const pintaHebra = (g: CanvasRenderingContext2D, X: number, Y: number, ii: number, L: number, cl: number, col: number, a: number) => { const inc = INCL[ii], r = ((col >> 8) & 15) * 17, v = ((col >> 4) & 15) * 17, b = (col & 15) * 17; for (let y = 0; y < L; y++) { const e = y / (L - 1), x = Math.round((L - 1 - y) * inc); g.fillStyle = `rgba(${r},${v},${b},${(a * (0.10 + 0.90 * e * e)).toFixed(3)})`; g.fillRect(X + x, Y + y, 1 + cl, 1); } };
const anchoHebra = (ii: number, L: number, cl: number) => Math.min(20, Math.ceil(L * INCL[ii]) + 2 + cl), fuerzaHebra = (lu: number) => Math.min(1, 0.26 + lu * 0.105);
const casillaHebra = (ii: number, L: number, cl: number, col: number) => hojaHebras.casilla(((ii * 8 + (L >> 2)) * 2 + cl) * 4096 + col, (c, x, y) => pintaHebra(c, x, y, ii, L, cl, col, 1));
function hebra(ii: number, L: number, cl: number, col: number, lu: number): HTMLCanvasElement {
  const k = ((((ii * 8 + (L >> 2)) * 2 + cl) * 4096 + col) * 8) + lu; let c = hebras.get(k); if (c) return c; if (hebras.size > 700) hebras.clear();
  const inc = INCL[ii], w = Math.ceil(L * inc) + 2 + cl; c = lz(w, L); const g = c.getContext('2d')!; pintaHebra(g, 0, 0, ii, L, cl, col, fuerzaHebra(lu));
  if (!cl && lu > 3) { g.fillStyle = `rgba(255,255,255,${(0.1 * lu).toFixed(2)})`; g.fillRect(0, L - 1, 1, 1); }
  hebras.set(k, c); return c;
}
/** La cortina del fondo: una tesela con muchas hebras finas, que se repite sin costura. */
const cortinas = new Map<number, HTMLCanvasElement>(); const TC = 192;
function cortina(ii: number): HTMLCanvasElement {
  let c = cortinas.get(ii); if (c) return c; c = lz(TC, TC); const g = c.getContext('2d')!, inc = INCL[ii]; let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 118; k++) { const x0 = r() * TC, y0 = r() * TC, L = 8 + r() * 14, a = 0.12 + r() * 0.20; for (let y = 0; y < L; y++) { const e = y / L; g.fillStyle = `rgba(150,166,196,${(a * (0.2 + 0.8 * e)).toFixed(3)})`; g.fillRect((((Math.round(x0 - y * inc)) % TC) + TC) % TC, Math.floor(y0 + y) % TC, 1, 1); } }
  cortinas.set(ii, c); return c;
}
/** La salpicadura, cuadro por cuadro: [x, y, fuerza 0 a 9] respecto del punto donde cae. */
const SALPICA: [number, number, number][][] = [
  [[0, 0, 9], [0, -1, 9], [0, -2, 6]],
  [[0, 0, 7], [-1, 0, 7], [1, 0, 7], [-2, -1, 8], [2, -1, 8], [0, -2, 9], [0, -3, 5]],
  [[-2, 0, 5], [2, 0, 5], [-1, 1, 5], [0, 1, 5], [1, 1, 5], [-3, -2, 9], [3, -2, 8], [0, -4, 9], [-1, -1, 4], [1, -1, 4]],
  [[-3, 0, 4], [3, 0, 4], [-2, 1, 4], [-1, 1, 3], [1, 1, 3], [2, 1, 4], [-2, -1, 3], [2, -1, 3], [-4, -2, 7], [4, -1, 6], [0, -4, 6]],
  [[-4, 0, 3], [4, 0, 3], [-3, 1, 3], [3, 1, 3], [-1, 2, 2], [1, 2, 2], [-3, -1, 2], [3, -1, 2], [-5, -1, 5], [5, 0, 4], [0, -2, 4]],
  [[-5, 0, 2], [5, 0, 2], [-4, 1, 2], [4, 1, 2], [-2, 2, 1], [2, 2, 1], [-4, -1, 1], [4, -1, 1]],
];
const salpicas = new Map<number, HTMLCanvasElement>();
const casillaSalpica = (f: number, col: number) => hojaSalpica.casilla(f * 4096 + col, (g, X, Y) => { const r = ((col >> 8) & 15) * 17, v = ((col >> 4) & 15) * 17, b = (col & 15) * 17; for (const [x, y, n] of SALPICA[f]) { g.fillStyle = `rgba(${r},${v},${b},${(n / 9).toFixed(3)})`; g.fillRect(X + 6 + x, Y + 5 + y, 1, 1); } });
function salpica(f: number, col: number, lu: number): HTMLCanvasElement {
  const k = (f * 4096 + col) * 8 + lu; let c = salpicas.get(k); if (c) return c; if (salpicas.size > 500) salpicas.clear(); c = lz(13, 9); const g = c.getContext('2d')!, r = ((col >> 8) & 15) * 17, v = ((col >> 4) & 15) * 17, b = (col & 15) * 17, a = 0.34 + lu * 0.10;
  for (const [x, y, n] of SALPICA[f]) { g.fillStyle = `rgba(${r},${v},${b},${Math.min(1, a * (n / 9)).toFixed(3)})`; g.fillRect(6 + x, 5 + y, 1, 1); } salpicas.set(k, c); return c;
}

// ------------------------------------------------------------------ la luz que toca una gota
const FRIO = (9 << 8) | (11 << 4) | 13, GOTA: [number, number, number] = [9, 11, 13]; const toca = { col: FRIO, lu: 1 };
/** Cuánta luz y de qué color le llega a un punto (pantalla del mundo, con su alto sobre el piso). */
export function luzEn(px: number, py: number, z: number, fr: [number, number, number] = GOTA): typeof toca {
  let m = 0, L: (typeof luces)[0] | null = null, s = 0; for (const l of luces) { const dx = px - l.x, dy = (py - l.y) * 1.8, dz = (z - l.h) * 0.8, r = l.r * 0.86, d2 = dx * dx + dy * dy + dz * dz; if (d2 > r * r) continue; const k = (1 - Math.sqrt(d2) / r) * l.k; s += k; if (k > m) { m = k; L = l; } }
  const f = Math.min(1, s * 1.35) + cielo.rayo * 0.8; if (!L || f < 0.12) { toca.col = fr === GOTA ? FRIO : (fr[0] << 8) | (fr[1] << 4) | fr[2]; toca.lu = cielo.rayo > 0.1 ? Math.min(7, 1 + Math.round(cielo.rayo * 6)) : 1; return toca; }
  const q = Math.min(1, m * 2.2), c = L.c, a = (v: number, fr: number) => Math.min(15, Math.round((v * q + fr * 17 * (1 - q)) / 17 + 1)); toca.col = (a(c[0], fr[0]) << 8) | (a(c[1], fr[1]) << 4) | a(c[2], fr[2]); toca.lu = Math.max(1, Math.min(7, Math.round(1 + f * 6))); return toca;
}

// ------------------------------------------------------------------ las gotas
interface Gota { x: number; y: number; z: number; v: number; L: number; cl: number }
interface Salto { x: number; y: number; t: number; col: number; lu: number; m: boolean }
const gotas: Gota[] = [], saltos: Salto[] = []; let deZona = '';
const nace = (g: Gota, W: number, H: number, aM: Pant, alAzar: boolean) => {
  // el punto donde va a caer: en la pantalla o más abajo (su columna de aire la cruza igual)
  g.cl = R() < 0.07 ? 1 : 0; const H2 = H + 230, sx = R() * (W + 60) - 30, sy = R() * H2 - 6; [g.x, g.y] = aM(sx, sy); g.z = sy + 24 + R() * 60; g.v = (g.cl ? 900 : 640) * (0.85 + R() * 0.35); g.L = g.cl ? 32 : R() < 0.5 ? 16 : R() < 0.6 ? 22 : 12; if (alAzar) g.z *= R(); return g;
};
const pega: number[] = [];
/** Las gotas que revientan: van con el piso, debajo de lo que está parado. */
export function lluviaSuelo(ctx: CanvasRenderingContext2D, j: Juego, dt: number, aP: Pant, W: number, H: number) {
  const id = j.zona.id + ':' + j.zona.semilla; if (deZona !== id) { deZona = id; gotas.length = saltos.length = 0; }
  const juntas = !G.__gotasSueltas; if (juntas) { hojaSalpica.nuevoCuadro(); pega.length = 0; }
  for (let i = saltos.length - 1; i >= 0; i--) {
    const s = saltos[i]; s.t += dt; const f = Math.floor(s.t / 0.045); if (f >= SALPICA.length) { saltos[i] = saltos[saltos.length - 1]; saltos.pop(); continue; }
    const [px, py] = aP(s.x, s.y); if (px < -8 || py < -8 || px > W + 8 || py > H + 8) continue; if (juntas) { const q = casillaSalpica(f, s.col); if (q >= 0) pega.push(q, Math.round(px) - 6, Math.round(py) - 5, Math.min(1, 0.34 + s.lu * 0.10)); } else ctx.drawImage(salpica(f, s.col, s.lu), Math.round(px) - 6, Math.round(py) - 5);
  }
  if (juntas) { const a0 = ctx.globalAlpha; for (let i = 0; i < pega.length; i += 4) { ctx.globalAlpha = a0 * pega[i + 3]; hojaSalpica.pega(ctx, pega[i], pega[i + 1], pega[i + 2], 13, 9); } ctx.globalAlpha = a0; }
}
export const hayPiso = (z: Juego['zona'], x: number, y: number) => { const cx = Math.floor(x), cy = Math.floor(y); return cx >= 0 && cy >= 0 && cx < z.W && cy < z.H && !!z.pisos[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)] && z.bloq[cy * z.W + cx] !== 2 && z.bloq[cy * z.W + cx] !== 1; };
/** Las gotas en el aire, la cortina y la tormenta: encima de todo, después de la luz. `k` la calidad (0,5 o 1). */
export function lluviaAire(ctx: CanvasRenderingContext2D, j: Juego, dt: number, t: number, aP: Pant, aM: Pant, W: number, H: number, k: number) {
  const z = j.zona, tac = E.tactil; dt = Math.min(dt, 0.05);
  // el viento sopla por ráfagas: inclina las gotas, las apura y las junta
  viento.r = Math.max(0, Math.min(1, 0.45 + 0.42 * Math.sin(t * 0.37) + 0.28 * Math.sin(t * 1.13 + 2) + 0.12 * Math.sin(t * 2.9))); viento.incl += (0.15 + 0.34 * viento.r - viento.incl) * Math.min(1, dt * 1.6);
  const ii = cubo(viento.incl), inc = INCL[ii], n = Math.round(Math.min(tac ? 190 : 420, (W * H) / (tac ? 1000 : 560)) * k * (0.72 + 0.4 * viento.r)); cielo.lluvia = 0.55 + 0.4 * viento.r;
  if (gotas.length > n) gotas.length = n; while (gotas.length < n) gotas.push(nace({ x: 0, y: 0, z: 0, v: 0, L: 12, cl: 0 }, W, H, aM, true));
  ctx.save(); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  // la cortina: dos teselas a distinta velocidad, ancladas al mundo
  { const c = cortina(ii), [ox, oy] = aP(0, 0); for (let q = 0; q < (tac ? 1 : 2); q++) { const v = q ? 430 : 560, y0 = ((((oy + t * v) % TC) + TC) % TC) - TC, x0 = ((((ox - t * v * inc + q * 71) % TC) + TC) % TC) - TC; ctx.globalAlpha = (q ? 0.55 : 0.85) * (0.5 + 0.5 * viento.r) * (1 + cielo.rayo); for (let y = Math.round(y0); y < H; y += TC) for (let x = Math.round(x0); x < W; x += TC) ctx.drawImage(c, x, y); } ctx.globalAlpha = 1; }
  const juntas = !G.__gotasSueltas; if (juntas) { hojaHebras.nuevoCuadro(); pega.length = 0; }
  for (const g of gotas) {
    g.z -= g.v * (0.85 + 0.3 * viento.r) * dt; let [px, py] = aP(g.x, g.y);
    if (g.z <= 0) {
      if (!g.cl && px > -10 && py > -10 && px < W + 10 && py < H + 10 && saltos.length < (tac ? 70 : 160) && hayPiso(z, g.x, g.y) && !aguaEn(g.x, g.y)) { const l = luzEn(px, py, 0); saltos.push({ x: g.x, y: g.y, t: 0, col: l.col, lu: l.lu, m: false }); }
      nace(g, W, H, aM, false); [px, py] = aP(g.x, g.y);
    }
    if (px < -80 || px > W + 80 || py < -20 || py > H + 330) { nace(g, W, H, aM, true); continue; } // (la cámara se fue: esa gota ya no se ve)
    const X = px + g.z * inc, Y = py - g.z; if (Y < -30 || Y > H || X < -20 || X > W + 20) continue;
    const l = luzEn(X, py, g.z), lu = g.cl ? Math.min(3, l.lu) : l.lu;
    if (juntas) { const q = casillaHebra(ii, g.L, g.cl, l.col); if (q >= 0) pega.push(q, Math.round(X), Math.round(Y) - g.L, anchoHebra(ii, g.L, g.cl), g.L, fuerzaHebra(lu), !g.cl && lu > 3 ? 0.1 * lu : 0); }
    else ctx.drawImage(hebra(ii, g.L, g.cl, l.col, lu), Math.round(X), Math.round(Y) - g.L);
  }
  if (juntas) { for (let i = 0; i < pega.length; i += 7) { ctx.globalAlpha = pega[i + 5]; hojaHebras.pega(ctx, pega[i], pega[i + 1], pega[i + 2], pega[i + 3], pega[i + 4]); } ctx.fillStyle = '#fff'; for (let i = 0; i < pega.length; i += 7) if (pega[i + 6]) { ctx.globalAlpha = pega[i + 6]; ctx.fillRect(pega[i + 1], pega[i + 2] + pega[i + 4] - 1, 1, 1); } ctx.globalAlpha = 1; }
  // más salpicaduras que gotas: las que caen fuera de foco también mojan
  if (saltos.length < (tac ? 70 : 160)) for (let q = (tac ? 110 : 230) * k * (0.7 + 0.5 * viento.r) * dt + R(); q >= 1; q--) { const sx = R() * W, sy = R() * H, [x, y] = aM(sx, sy); if (!hayPiso(z, x, y) || aguaEn(x, y)) continue; const l = luzEn(sx, sy, 0); saltos.push({ x, y, t: 0, col: l.col, lu: l.lu, m: true }); }
  ctx.imageSmoothingEnabled = sm; ctx.restore(); tormenta(ctx, j, dt, t, W, H);
}

// ------------------------------------------------------------------ la tormenta
/** Los pulsos de un relámpago: [segundo, fuerza]. */
const PULSO: [number, number][] = [[0, 0.7], [0.04, 1], [0.09, 0.25], [0.13, 0.15], [0.17, 0.95], [0.25, 0.45], [0.42, 0.18], [0.75, 0]];
let prox = 9, rt = 99, rf = 0; export const rayo = { lado: 1, cae: null as null | { x: number; y: number } };
/** Lo que cada quien engancha: el rayo que cae cerca (main.ts o mundo.ts ponen el dibujo del arco y lo que quema). */
export const alCaer: { f: ((j: Juego, x: number, y: number) => void) | null } = { f: null };
function tormenta(ctx: CanvasRenderingContext2D, j: Juego, dt: number, t: number, W: number, H: number) {
  const ya = G.__rayoYa as string | undefined; prox -= dt;
  if (prox <= 0 || ya) {
    G.__rayoYa = undefined; prox = 13 + R() * 24; const u = R(), z = j.zona, tipo = ya ?? (z.tipo !== 'pueblo' && u < 0.16 ? 'cae' : u < 0.5 ? 'cerca' : 'lejos'); rt = 0; rf = tipo === 'lejos' ? 0.42 + R() * 0.2 : tipo === 'cerca' ? 0.85 : 1; rayo.lado = R() < 0.5 ? -1 : 1; rayo.cae = null;
    const son = (ms: number, vol: number, tono: number, id = 'trueno') => setTimeout(() => Sonido.efecto(id, { vol, tono, pan: rayo.lado * 0.45 }), ms);
    if (tipo === 'lejos') (G.__sonidoViejo ? son(1500 + R() * 2600, 0.2 + R() * 0.1, 0.72 + R() * 0.12) : son(1500 + R() * 2600, 0.8 + R() * 0.35, 0.9 + R() * 0.2, 's_trueno_lejos')); else if (tipo === 'cerca') son(320 + R() * 700, 0.42 + R() * 0.12, 0.9 + R() * 0.15);
    else { // cae a la vista, lejos del héroe y en un sitio pelado
      const h = j.heroe; for (let q = 0; q < 24; q++) { const a = R() * Math.PI * 2, d = 7 + R() * 6, x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; if (!hayPiso(z, x, y)) continue; rayo.cae = { x, y }; break; }
      if (rayo.cae) alCaer.f?.(j, rayo.cae.x, rayo.cae.y); son(60, 0.6, 1.05);
    }
  }
  rt += dt; let v = 0; for (let i = 0; i + 1 < PULSO.length; i++) if (rt >= PULSO[i][0] && rt < PULSO[i + 1][0]) { const e = (rt - PULSO[i][0]) / (PULSO[i + 1][0] - PULSO[i][0]); v = PULSO[i][1] + (PULSO[i + 1][1] - PULSO[i][1]) * e; } cielo.rayo = v * rf * acc.destellos; void t;
  if (cielo.rayo > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'color-dodge'; ctx.fillStyle = `rgba(148,155,170,${(0.62 * cielo.rayo).toFixed(3)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
/** La luz del relámpago, para que luces.ts la sume: de un costado, altísima y fría, con sombras largas. Null si no hay. */
export function luzDelRayo(W: number, H: number): { x: number; y: number; h: number; r: number; k: number } | null { return cielo.rayo > 0.06 ? { x: W / 2 + rayo.lado * W * 0.75, y: H * 0.5 - H * 0.55, h: 520, r: Math.max(W, H) * 1.7, k: 0.95 * cielo.rayo } : null; }
G.__lluviaDatos = () => ({ gotas: gotas.length, saltos: saltos.length, viento: { ...viento }, rayo: cielo.rayo, prox });
