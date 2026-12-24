// La carga en la mano y el golpe al soltar (23 dic 2026). Era un disco con un cuadrado blanco adentro, igual en todos los poderes (en el hacha se leía como una
// bola pegada a la punta, y en los que lanzan desde el cuerpo le tapaba la cara). Ahora cada elemento se junta como es: el fuego prende en la palma y crece,
// el rayo salta entre los dedos, el hielo se arma en cristales, la sombra se come la luz, la luz abre su estrella, la sangre y el veneno se enroscan mojados.
// Y al soltar, revienta con lo suyo. Lo llama render/peso_poder.ts. `__cargaVieja` vuelve al disco.
import { E } from '../nucleo/lienzo';
import { bolaDeFuego, llamaDePie, llamasListas, type ElFx } from './llamas';
import { coronaEn } from './corona';
import { burbujaPx } from './burbujas';

const G = globalThis as any;
export type ElCarga = 'fuego' | 'frio' | 'rayo' | 'veneno' | 'sombra' | 'luz' | 'sangre' | 'fisico';
export const cargaViva = () => !G.__cargaVieja && llamasListas();
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
/** cuerpo oscuro, color, claro, alma */
const COL: Record<ElCarga, [string, string, string, string]> = { fuego: ['#6e1208', '#f06a18', '#ffc048', '#fff4c0'], frio: ['#16386c', '#4a98e0', '#a8dcff', '#f0fbff'], rayo: ['#241a80', '#5a7cff', '#a8c4ff', '#ffffff'], veneno: ['#1c3c0a', '#5cb022', '#a4e84c', '#f0ffc0'], sombra: ['#180826', '#6c28a8', '#b070e8', '#f0d8ff'], luz: ['#5a3808', '#e0a030', '#ffd878', '#fffbe0'], sangre: ['#2c0406', '#a81216', '#e84a34', '#ffc0a0'], fisico: ['#3a3024', '#a89878', '#dccca8', '#fffaf0'] };
type C2 = CanvasRenderingContext2D;
const p1 = (c: C2, x: number, y: number, w: number, h: number, k: string, a = 1) => { const g = c.globalAlpha; c.globalAlpha = g * a; c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); c.globalAlpha = g; };
/** Una línea de pixel de grosor `g`. */
function raya(c: C2, x0: number, y0: number, x1: number, y1: number, k: string, a: number, g = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), s = c.globalAlpha; c.globalAlpha = s * a; c.fillStyle = k; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n - (g >> 1)), Math.round(y0 + (y1 - y0) * i / n - (g >> 1)), g, g); c.globalAlpha = s; }
/** La estrella de cuatro puntas, con las diagonales a media. */
export function estrella(c: C2, x: number, y: number, r: number, el: ElCarga, a = 1) { const [o, m, l, w] = COL[el]; x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r)); void o;
  for (const [dx, dy, k] of [[1, 0, 1], [-1, 0, 1], [0, 1, 0.8], [0, -1, 1.15], [1, 1, 0.42], [-1, 1, 0.42], [1, -1, 0.42], [-1, -1, 0.42]] as number[][]) { const n = Math.round(r * k); for (let i = 1; i <= n; i++) { const f = i / n; p1(c, x + dx * i, y + dy * i, 1, 1, f < 0.35 ? w : f < 0.7 ? l : m, a * (1 - f * 0.55)); if (f < 0.4 && r > 5 && !(dx && dy)) { p1(c, x + dx * i + (dy ? 1 : 0), y + dy * i + (dx ? 1 : 0), 1, 1, l, a * 0.7); p1(c, x + dx * i - (dy ? 1 : 0), y + dy * i - (dx ? 1 : 0), 1, 1, l, a * 0.7); } } }
  p1(c, x - 1, y - 1, 3, 3, w, a); }
/** Un arco corto quebrado (los que saltan entre los dedos). */
function arco(c: C2, x0: number, y0: number, x1: number, y1: number, s: number, el: ElCarga, a: number) { const [, m, l, w] = COL[el], n = 4; let ax = x0, ay = y0; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; for (let i = 1; i <= n; i++) { const u = i / n, d = i === n ? 0 : (hsh(s, i) - 0.5) * L * 0.55, bx = x0 + dx * u - dy / L * d, by = y0 + dy * u + dx / L * d; raya(c, ax, ay, bx, by, m, a * 0.45, 3); raya(c, ax, ay, bx, by, u < 0.7 ? w : l, a, 1); ax = bx; ay = by; } }

/**
 * La carga en (x, y) de pantalla. `u` de 0 a 1 hasta el golpe, `w` lo que pesa el poder (0,7 a 2,2), `melee`: en el arma (sin núcleo: la hoja ya se enciende).
 */
export function cargaMano(c: C2, el: ElCarga, x: number, y: number, u: number, w: number, t: number, esc: number, sem: number, melee: boolean) {
  const [o, m, l, a1] = COL[el], k = Math.min(1.7, w) * esc, a0 = c.globalAlpha, KT = E.tactil ? 0.6 : 1;
  // lo que acude: en espiral, cada mota con su raya, más juntas hacia el final
  const n = Math.round((5 + 7 * w) * (0.35 + 0.65 * u) * KT); for (let i = 0; i < n; i++) { const f = (u * (1.3 + 0.8 * hsh(sem, i)) + hsh(sem, i + 30)) % 1, r = (1 - f) ** 1.3 * (13 + 11 * k), an = hsh(sem, i + 60) * 6.283 + f * 2.6, an2 = an - 0.22, r2 = r + 2.5 + 3 * (1 - f), X = x + Math.cos(an) * r, Y = y + Math.sin(an) * r * 0.72, al = 0.25 + 0.7 * f;
    raya(c, x + Math.cos(an2) * r2, y + Math.sin(an2) * r2 * 0.72, X, Y, m, al * 0.6); p1(c, X, Y, 1, 1, f > 0.55 ? a1 : l, al); }
  if (melee) { if (u > 0.5) estrella(c, x, y, (2 + 4 * k) * (u - 0.5) * 2, el, 0.9); return; }
  const r = (1.6 + 4.4 * k * u ** 1.3);
  switch (el) {
    case 'fuego': case 'sombra': { const fx: ElFx = el; if (u > 0.5 && w > 1.5) { llamaDePie(c, fx, x - 5 * k, y + 3 + r * 0.5, 5 + 4 * k * u, t + 0.3, sem + 3, (u - 0.5) * 2, 0.95); llamaDePie(c, fx, x + 5 * k, y + 3 + r * 0.5, 5 + 4 * k * u, t + 0.7, sem + 5, (u - 0.5) * 2, 0.95); } if (u > 0.12) llamaDePie(c, fx, x, y + 3 + r * 0.7, 6 + 10 * k * u, t, sem, Math.min(1, u * 1.6), 1);
      if (el === 'sombra') { const q = Math.round(r * 0.7); for (let i = -q; i <= q; i++) { const ww = Math.round(Math.sqrt(q * q - i * i)); p1(c, x - ww, y + i, ww * 2 + 1, 1, '#050208', 0.92); p1(c, x - ww, y + i, 1, 1, l, 0.9); p1(c, x + ww, y + i, 1, 1, m, 0.9); } } break; }
    case 'rayo': { const na = Math.round((2 + 3 * u + w) * KT) + 1, paso = Math.floor(t * 26); for (let i = 0; i < na; i++) { const s = sem + paso * 7 + i * 13, an = hsh(s, 1) * 6.283, R = (6 + 12 * k * u) * (0.6 + 0.6 * hsh(s, 2)); arco(c, x, y, x + Math.cos(an) * R, y + Math.sin(an) * R * 0.8, s, el, 0.55 + 0.4 * u); } estrella(c, x, y, r * (0.8 + 0.5 * hsh(paso, 3)), el, 0.95); break; }
    case 'frio': { // los cristales que giran y se cierran, y el del medio con sus caras
      const nc = Math.round(4 + 3 * w); for (let i = 0; i < nc; i++) { const an = (i / nc) * 6.283 + t * 3.4, R = (5 + 9 * k) * (1.15 - 0.75 * u), X = x + Math.cos(an) * R, Y = y + Math.sin(an) * R * 0.6, L = 2 + 2.6 * k * u, da = an + 1.2; raya(c, X - Math.cos(da) * L, Y - Math.sin(da) * L, X + Math.cos(da) * L, Y + Math.sin(da) * L, m, 0.95, 2); raya(c, X - Math.cos(da) * L * 0.8, Y - Math.sin(da) * L * 0.8, X, Y, a1, 0.95); }
      const h = Math.round(r * 1.5), b = Math.max(1, Math.round(r * 0.8)); for (let i = -h; i <= h; i++) { const ww = Math.round(b * (1 - Math.abs(i) / (h + 0.5))); p1(c, x - ww - 1, y + i, ww * 2 + 3, 1, o, 0.75); p1(c, x - ww, y + i, ww + 1, 1, i < 0 ? a1 : l, 1); p1(c, x + 1, y + i, ww, 1, i < 0 ? l : m, 1); } break; }
    case 'luz': { estrella(c, x, y, r * (1.7 + 0.25 * Math.sin(t * 31)), el, 1); if (w > 1.1) for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.283 + t * 0.9, R0 = r * 1.5 + 3, R1 = R0 + (4 + 6 * k) * u; raya(c, x + Math.cos(an) * R0, y + Math.sin(an) * R0 * 0.8, x + Math.cos(an) * R1, y + Math.sin(an) * R1 * 0.8, i & 1 ? m : l, 0.65 * u); } break; }
    case 'sangre': case 'veneno': { const q = Math.max(1, Math.round(r * 0.85)); // la gota gorda que se enrosca: canto, cuerpo, brillo, y lo que le cae
      for (let i = -q - 1; i <= q + 1; i++) { const ww = Math.round(Math.sqrt(Math.max(0, (q + 1) ** 2 - i * i)) + 0.7 * Math.sin(i * 1.3 + t * 17)); p1(c, x - ww, y + i, ww * 2 + 1, 1, o, 0.95); } for (let i = -q; i <= q; i++) { const ww = Math.round(Math.sqrt(q * q - i * i) + 0.6 * Math.sin(i * 1.3 + t * 17)); p1(c, x - ww, y + i, ww * 2 + 1, 1, m, 1); if (i < 0) p1(c, x - ww + 1, y + i, Math.max(1, ww), 1, l, 0.8); } p1(c, x - (q >> 1), y - (q >> 1), q > 3 ? 2 : 1, 1, a1);
      for (let i = 0; i < 3; i++) { const f = (t * 1.9 + i * 0.37) % 1; p1(c, x - 3 + i * 3, y + q + f * f * 26, 1, f > 0.3 ? 3 : 2, i & 1 ? m : l, 1 - f); } if (el === 'veneno') for (let i = 0; i < 3; i++) { const f = (t * 1.4 + i * 0.31) % 1; burbujaPx(c, x + (hsh(sem, i) - 0.5) * 12, y - f * 16, f > 0.85 ? 0 : 1 + (i & 1), m, a1, o, 1 - f * 0.5); } break; }
    default: if (u > 0.4) estrella(c, x, y, r * 1.1 * (u - 0.4) / 0.6, el, 0.85);
  }
  c.globalAlpha = a0;
}

/** El golpe al soltar, puesto en el mundo: (wx, wy) la casilla de quien lanza, (ox, oy) dónde está la mano respecto de sus pies en pantalla. */
export function sueltaMano(el: ElCarga, wx: number, wy: number, ox: number, oy: number, w: number, melee: boolean) {
  const x = wx + ox / 32, y = wy - ox / 32, z = Math.max(2, -oy), k = Math.min(1.8, w); if (melee) return;
  if (el === 'fuego' || el === 'sombra') bolaDeFuego(x, y, el === 'sombra' ? 11 + 4 * k : 6 + 3 * k, el, { z: z + 4, luz: 0.7, prof: 0.4, vel: 3.6 }); // (un fogonazo: a su paso normal quedaba una bola colgada en el aire)
  else if (el === 'frio') bolaDeFuego(x, y, 7 + 3 * k, 'frio', { z: z + 3, luz: 0.5, prof: 0.4, alfa: 0.8, vel: 2.3 });
  else if (el === 'sangre' || el === 'veneno') coronaEn(x, y, 0.35 + 0.12 * k, el, { alto: 9 + 3 * k, d: 0.24, fino: true, gotas: 7 });
}
/** Lo que se ve encima del cuerpo al soltar: la estrella que se abre y se rompe, con sus chispas hacia el blanco. `u` de 0 a 1. */
export function destelloMano(c: C2, el: ElCarga, x: number, y: number, u: number, w: number, sx: number, sy: number, sem: number, melee: boolean, dest: number) {
  const [, m, l, a1] = COL[el], k = Math.min(1.8, w), f = 1 - u; if (u < 0.55) estrella(c, x, y, (melee ? 5 : 6 + 5 * k) * (0.5 + 1.1 * Math.min(1, u * 3.4)) * (1 - 0.6 * u), el, (0.55 + 0.45 * dest) * Math.min(1, f * 1.5));
  if (el === 'rayo' && u < 0.6) for (let i = 0; i < 4 + 2 * k; i++) { const s = sem + i * 17 + Math.floor(u * 6) * 5, an = hsh(s, 1) * 6.283, R = (12 + 14 * k) * (0.5 + 0.6 * hsh(s, 2)) * (0.6 + u); arco(c, x, y, x + Math.cos(an) * R, y + Math.sin(an) * R * 0.75, s, el, 0.9 * f); }
  const A = Math.atan2(sy, sx), n = Math.round((7 + 7 * k) * (E.tactil ? 0.6 : 1)); for (let i = 0; i < n; i++) { const an = A + (hsh(sem, i) - 0.5) * (melee ? 2.4 : 1.7), v = (26 + 46 * hsh(sem, i + 20)) * (0.7 + 0.3 * k), d = v * (1 - (1 - u) ** 2), L = 2 + 5 * f, X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 0.75 + 26 * u * u * hsh(sem, i + 40); raya(c, X - Math.cos(an) * L, Y - Math.sin(an) * L * 0.75, X, Y, i % 3 ? m : l, f * 0.9); p1(c, X, Y, 1, 1, a1, f); }
}
