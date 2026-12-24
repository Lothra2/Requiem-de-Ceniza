// El golpe del cuerpo (23 dic 2026). Un puño que llega tiene que empujar el aire: delante del puño se abren dos o tres medias lunas de presión, gruesas en el medio y que se
// deshilachan en las puntas, y detrás quedan las rayas de lo rápido que vino. Todo a puntos, con la rampa de luz del golpe. `__choqueViejo` lo apaga.
import { RAMPA_LUZ } from './forma_luz';
const G = globalThis as any;
export const hayChoque = () => !G.__choqueViejo && G.__modoAnim === 'b';
const css = new Map<string, string[]>();
const tonos = (r: string) => { let t = css.get(r); if (!t) { t = Array.from(RAMPA_LUZ[r] ?? RAMPA_LUZ.viento, (c) => `rgb(${c & 255},${(c >> 8) & 255},${(c >> 16) & 255})`); css.set(r, t); } return t; };
/** Las medias lunas de presión: nacen en (x, y) y corren hacia `ang` (pantalla). `u` de 0 a 1, `esc` el tamaño. */
export function choqueAire(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, u: number, esc: number, rampa = 'viento', n = 3) {
  if (u >= 1 || u < 0) return; const T = tonos(rampa), ca = Math.cos(ang), sa = Math.sin(ang), a0 = ctx.globalAlpha; ctx.save();
  for (let k = 0; k < n; k++) { const v = u * 1.25 - k * 0.16; if (v <= 0 || v >= 1) continue; const e = 1 - (1 - v) ** 2.2, r = esc * (5 + 30 * e), an = esc * (7 + 17 * e), g = esc * (3.4 - k * 0.7) * (1 - v) + 0.6, al = a0 * (1 - v) ** 0.8 * (1 - k * 0.2), m = Math.ceil(an * 2.4);
    for (let i = 0; i <= m; i++) { const s = (i / m) * 2 - 1, th = s * 1.12, fr = r * (0.55 + 0.45 * Math.cos(th)), pe = an * Math.sin(th), gr = g * (1 - Math.abs(s) ** 1.8), come = Math.abs(s) > 0.72 && ((i * 7 + k * 3) % 5) < 2; if (gr < 0.35 || come) continue;
      const X = x + ca * fr - sa * pe, Y = y + sa * fr + ca * pe; for (let q = Math.ceil(gr); q >= 0; q--) { const c = q === 0 ? T[6] : q <= gr * 0.45 ? T[5] : q <= gr * 0.8 ? T[4] : T[2]; ctx.globalAlpha = al * (q === 0 ? 1 : 0.85 - 0.35 * (q / (gr + 0.5))); ctx.fillStyle = c; ctx.fillRect(Math.round(X - ca * q), Math.round(Y - sa * q), 2, 2); } } }
  ctx.restore();
}
/** Las rayas de velocidad detrás de lo que llega: `l` su largo. */
export function rayasVel(ctx: CanvasRenderingContext2D, x: number, y: number, ang: number, l: number, an: number, a: number, sem: number, rampa = 'viento') {
  if (a <= 0.03) return; const T = tonos(rampa), ca = Math.cos(ang), sa = Math.sin(ang), a0 = ctx.globalAlpha; for (let i = 0; i < 7; i++) { const o = ((i + 0.5) / 7 - 0.5) * 2, h = ((sem * 0.37 + i * 0.618) % 1 + 1) % 1, L = l * (0.45 + 0.55 * h) * (1 - 0.4 * o * o), ini = 5 + 7 * h; for (let s = 0; s < L; s += 2) { const v = s / L; ctx.globalAlpha = a0 * a * (1 - v) ** 1.2 * 0.9; ctx.fillStyle = v < 0.2 ? T[6] : v < 0.55 ? T[4] : T[3]; ctx.fillRect(Math.round(x - ca * (ini + s) - sa * o * an), Math.round(y - sa * (ini + s) + ca * o * an), 2, 1); } } ctx.globalAlpha = a0;
}
// los golpes sueltos que cualquiera pide: viven acá y entran en el orden del mundo
interface Ch { x: number; y: number; z: number; ang: number; s: number; t: number; d: number; r: string; n: number; sem: number; l: number }
const chs: Ch[] = []; ((window as any).__limpiadores ??= []).push(() => { chs.length = 0; });
/** El aire que empuja un golpe en (x, y, z) hacia `ang` (pantalla). `s` tamaño, `raya` cuánto miden las rayas de lo que venía detrás. */
export function choqueEn(x: number, y: number, z: number, ang: number, s = 1, o: { rampa?: string; d?: number; t?: number; n?: number; raya?: number } = {}) { if (!hayChoque()) return false; if (chs.length > 26) chs.shift(); chs.push({ x, y, z, ang, s, t: o.t ?? 0, d: o.d ?? 0.28, r: o.rampa ?? 'viento', n: o.n ?? 3, sem: Math.floor(Math.random() * 1e4), l: o.raya ?? 0 }); return true; }
export function moverChoques(dt: number) { for (let i = chs.length - 1; i >= 0; i--) { chs[i].t += dt; if (chs[i].t >= chs[i].d) chs.splice(i, 1); } }
export function itemsChoques(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax: number; ay: number }[] { const out: any[] = []; for (const c of chs) { if (c.t < 0) continue; out.push({ prof: c.x + c.y + 1.15, ax: c.x, ay: c.y, draw: () => { const [px, py] = aP(c.x, c.y), u = c.t / c.d; if (c.l) rayasVel(ctx, px, py - c.z, c.ang, c.l * (1 - 0.5 * u), 4 * c.s, 0.9 * (1 - u) ** 1.4, c.sem, c.r); choqueAire(ctx, px, py - c.z, c.ang, u, c.s, c.r, c.n); } }); } return out; }
G.__marcial = { choqueAire, rayasVel, choqueEn };
