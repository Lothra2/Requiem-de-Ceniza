// El golpe que llega (23 dic 2026). El impacto de los poderes era un núcleo redondo con rayos gordos: sobre el cuerpo se leía como un hongo rojo. Ahora es una chispa de
// choque: un destello de puntas desparejas que dura dos cuadros, esquirlas de luz que salen disparadas hacia donde iba el golpe y se afinan al alejarse, y
// motas que caen. Con su canto oscuro (se lee sobre arena y nieve). Los colores son los de la paleta de cada poder. `__impactoViejo` vuelve al de antes.
import { E } from '../nucleo/lienzo';

const G = globalThis as any;
interface PalI { o: string; c: string; l: string; e: string }
interface Imp { x: number; y: number; z: number; t: number; d: number; s: number; ang: number; p: PalI; sem: number; n: number }
const vivos: Imp[] = []; ((window as any).__limpiadores ??= []).push(() => { vivos.length = 0; });
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
export const hayImpacto = () => !G.__impactoViejo && !G.__poderesDisco && G.__modoAnim === 'b';
/** Un impacto en (x, y) a `z` puntos del piso, hacia el ángulo de pantalla `ang`. `s`: 1 un golpe, 2 uno pesado, 3,5 una definitiva. */
export function impactoEn(x: number, y: number, z: number, s: number, ang: number | undefined, p: PalI, o: { t?: number; d?: number } = {}): boolean {
  if (!hayImpacto()) return false; if (vivos.length > (E.tactil ? 14 : 28)) vivos.shift(); const k = Math.min(3.2, Math.max(0.6, s * 1.3)); vivos.push({ x, y, z, t: o.t ?? 0, d: 0.17 + 0.06 * Math.sqrt(k), s: k, ang: ang ?? 9, p, sem: Math.floor(Math.random() * 1e5), n: Math.round((9 + 5 * k) * (E.tactil ? 0.65 : 1)) }); return true;
}
export function moverImpactos(dt: number) { for (let i = vivos.length - 1; i >= 0; i--) { const q = vivos[i]; q.t += dt; if (q.t >= q.d + 0.22) vivos.splice(i, 1); } }
export function itemsImpactos(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax: number; ay: number }[] {
  const out: any[] = []; for (const q of vivos) if (q.t >= 0) out.push({ prof: q.x + q.y + 0.42, ax: q.x, ay: q.y, draw: () => {
    const [px, py] = aP(q.x, q.y), cx = Math.round(px), cy = Math.round(py - q.z), u = Math.min(1, q.t / q.d), a0 = ctx.globalAlpha, { o, c, l, e } = q.p, suelto = q.ang === 9, f = (x: number, y: number, w: number, h: number, col: string, a = 1) => { ctx.globalAlpha = a0 * a; ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    // una aguja de r0 a r1: gruesa en la raíz (o al medio) y de un punto en la punta
    const aguja = (an: number, r0: number, r1: number, g: number, claro: number, a: number) => { const ca = Math.cos(an), sa = Math.sin(an) * 0.82, n = Math.max(1, Math.ceil(r1 - r0)); for (let pasa = 0; pasa < 2; pasa++) for (let i = 0; i <= n; i++) { const v = i / n, w = Math.max(1, Math.round(g * Math.sin(Math.PI * Math.min(1, 0.28 + v * 0.72)))), X = cx + ca * (r0 + i) - (w >> 1), Y = cy + sa * (r0 + i) - (w >> 1); if (!pasa) f(X - 1, Y - 1, w + 2, w + 2, o, a * 0.5); else f(X, Y, w, w, v < claro ? '#fff6e0' : v < claro + 0.35 ? l : c, a); } };
    // el destello: puntas desparejas
    if (u < 0.42) { const k = u < 0.14 ? 0.72 + u * 2 : 1 - (u - 0.14) * 1.5, R = (6 + 5.5 * q.s) * k; for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.283 + hsh(q.sem, 1) * 0.8, L = R * (i & 1 ? 0.5 : 1) * (0.7 + 0.55 * hsh(q.sem, i + 3)); aguja(an, 0, L, u < 0.2 ? 3 : 2, 0.55, 1); } const m = Math.max(1, Math.round(1.4 + q.s * 0.9 * k)); f(cx - m, cy - m, m * 2 + 1, m * 2 + 1, '#fffaf0', 1); f(cx - m - 1, cy - m + 1, m * 2 + 3, Math.max(1, m * 2 - 1), '#fffaf0', 1); f(cx - m + 1, cy - m - 1, Math.max(1, m * 2 - 1), m * 2 + 3, '#fffaf0', 1); }
    // las esquirlas: salen con el golpe, se frenan y se afinan
    if (u > 0.08 && u < 1) for (let i = 0; i < q.n; i++) { const h1 = hsh(q.sem, i + 20), h2 = hsh(q.sem, i + 60), lado = suelto || i % 4 === 3, an = lado ? h1 * 6.283 : q.ang + (h1 - 0.5) * 1.5, v = (u - 0.08) / 0.92, R = (12 + 13 * q.s) * (0.55 + 0.75 * h2) * (lado ? 0.65 : 1), r1 = R * (1 - (1 - v) ** 2.4), L = (5 + 7 * q.s) * (1 - v) * (0.5 + 0.7 * h2); if (L < 1) continue; aguja(an, Math.max(2, r1 - L), r1, v < 0.35 && q.s > 1 ? 2 : 1, 0.2, Math.min(1, (1 - v) * 2.2)); }
    // las motas: con su peso
    const tm = q.t; for (let i = 0; i < 4 + 3 * q.s; i++) { const an = suelto ? hsh(q.sem, i + 100) * 6.283 : q.ang + (hsh(q.sem, i + 100) - 0.5) * 2, v = 60 + 110 * hsh(q.sem, i + 130), d = 0.16 + 0.22 * hsh(q.sem, i + 160); if (tm > d) continue; f(cx + Math.cos(an) * v * tm, cy + Math.sin(an) * v * tm * 0.7 - 30 * tm + 260 * tm * tm, 1, 1, tm < d * 0.4 ? l : tm < d * 0.75 ? c : e, 1); }
    ctx.globalAlpha = a0; } }); return out;
}
G.__impactos = { vivos, poner: impactoEn };
