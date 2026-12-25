// Lo que el escenario le tapa a un poder (25 dic 2026, Rick en el mundo de hielo: "lancé una bomba con la alquimista y parte del fuego quedó detrás
// de una estatua. Los poderes, sea cual sea, deben ser consistentes con los escenarios").
//
// Las llamas, púas y cristales de un poder se regaban en un círculo sin mirar qué había: nacían adentro de la estatua (y quedaban tapadas por ella) o del
// otro lado del muro, en la sala de al lado. Ahora lo que se riega sale del centro del golpe y se frena contra lo alto (`hastaDonde`): lame el pie de la
// estatua o del muro y no lo cruza. Y la onda de un golpe no le pega a quien está del todo tapado por un muro (`alcanzaGolpe`): el que asoma, cobra.
// Lo bajo (cajas, lápidas, cercas) no tapa nada, pero encima tampoco se prende el piso. `__poderesCruzan` vuelve a lo de antes en todo.
import type { Zona } from './zona';
import { objetoMeta } from '../motor/assets';

/**
 * Qué celdas tapan un tiro: solo los objetos altos (muros, árboles, columnas, casas). Las cosas bajas (cercas, piedras,
 * cajas, lápidas chicas) bloquean el paso pero un proyectil les pasa por encima; antes cualquier objeto lo frenaba y en
 * el páramo, lleno de cosas bajas, uno de cada tres tiros moría en el camino. Alto = 58 px o más de sprite.
 */
const tapaTiros = new WeakMap<Zona, { n: number; a: Uint8Array }>();
export function tapaTiro(z: Zona, x: number, y: number): boolean {
  const i = Math.floor(y) * z.W + Math.floor(x), b = z.bloq[i];
  if (b === 2) return true; if (b !== 1) return false;
  let c = tapaTiros.get(z);
  if (!c || c.n !== z.objetos.length) {
    c = { n: z.objetos.length, a: new Uint8Array(z.W * z.H) };
    for (const o of z.objetos) {
      if (!o.bloquea) continue;
      const m = objetoMeta(o.id, o.v), alto = m?.f?.[0]?.h ?? 999;
      if (alto < 58) continue;
      const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
      for (let yy = y0; yy < y0 + o.hh; yy++) for (let xx = x0; xx < x0 + o.hw; xx++) if (xx >= 0 && yy >= 0 && xx < z.W && yy < z.H) c.a[yy * z.W + xx] = 1;
    }
    tapaTiros.set(z, c);
  }
  return c.a[i] === 1;
}
const viejo = () => !!(globalThis as any).__poderesCruzan;
/** ¿Se puede pisar (y prender) ese punto? */
const libre = (z: Zona, x: number, y: number) => { const cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H) return false; const b = z.bloq[cy * z.W + cx]; return b === 0 || b === 3; };

/**
 * Hasta dónde llega lo que se riega desde (cx, cy) hacia (x, y): el mismo punto si no hay nada en el medio, un palmo antes de lo alto que lo frena, o null
 * si no llega a ninguna parte. Con el centro adentro de algo (se apuntó a la estatua) solo se mira que el punto se pueda pisar.
 */
export function hastaDonde(z: Zona, cx: number, cy: number, x: number, y: number): [number, number] | null {
  if (viejo()) return [x, y];
  const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d < 0.05) return [x, y];
  if (tapaTiro(z, cx, cy)) return libre(z, x, y) ? [x, y] : null;
  const n = Math.ceil(d * 5); let ult = 0;
  for (let i = 1; i <= n; i++) { const t = i / n, px = cx + dx * t, py = cy + dy * t; if (tapaTiro(z, px, py)) break; if (libre(z, px, py)) ult = t; }
  if (ult >= 1) return [x, y];
  const t = ult - 0.2 / d; return t * d < 0.18 ? null : [cx + dx * t, cy + dy * t];
}
/** Los puntos regados de un efecto ([dx, dy, ...] desde su centro), cada uno donde de verdad llega; los que no llegan salen. */
export function regados<T extends number[]>(z: Zona | null | undefined, cx: number, cy: number, pts: T[]): T[] {
  if (!z || viejo()) return pts; let igual = true; const out: T[] = [];
  for (const p of pts) { const q = hastaDonde(z, cx, cy, cx + p[0], cy + p[1]); if (!q) { igual = false; continue; } if (q[0] === cx + p[0] && q[1] === cy + p[1]) { out.push(p); continue; } igual = false; const r = p.slice() as T; r[0] = q[0] - cx; r[1] = q[1] - cy; out.push(r); }
  return igual ? pts : out;
}
/** Un golpe que se tira por el aire y cae adentro de algo alto (la estatua, el muro) revienta contra la cara que mira a quien lo tiró. */
export function caeAfuera(z: Zona, x: number, y: number, dx: number, dy: number): [number, number] {
  if (viejo() || !tapaTiro(z, x, y)) return [x, y];
  const d = Math.hypot(dx - x, dy - y); for (let r = 0.2; r < Math.min(d, 7); r += 0.2) { const px = x + ((dx - x) * r) / d, py = y + ((dy - y) * r) / d; if (libre(z, px, py)) return [px + ((dx - x) * 0.12) / d, py + ((dy - y) * 0.12) / d]; }
  return [x, y];
}
/** ¿La onda de un golpe en (cx, cy) le llega a un cuerpo de radio `r` en (x, y)? Lo tapa solo lo alto, y solo si lo tapa entero (el medio y los dos costados). */
export function alcanzaGolpe(z: Zona, cx: number, cy: number, x: number, y: number, r = 0.4): boolean {
  const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d < 1.1 + r || viejo() || tapaTiro(z, cx, cy)) return true;
  const pasa = (tx: number, ty: number) => { const ex = tx - cx, ey = ty - cy, l = Math.hypot(ex, ey), n = Math.ceil(l * 4), m = l - Math.min(0.45, r); for (let i = 1; i < n; i++) { const s = (i / n) * l; if (s < 0.3) continue; if (s > m) break; if (tapaTiro(z, cx + (ex * i) / n, cy + (ey * i) / n)) return false; } return true; };
  if (pasa(x, y)) return true; const k = Math.max(0.35, r * 0.85), nx = (-dy / d) * k, ny = (dx / d) * k; return pasa(x + nx, y + ny) || pasa(x - nx, y - ny);
}

// ------------------------------------------------------------------ para el dibujo: la zona de este cuadro (la pone llamas.ts, `fijarJuegoFx`)
let zonaFx: Zona | null = null; export const fijarZonaFx = (z: Zona | null) => { zonaFx = z; };
/** Dónde queda de verdad lo que un poder riega desde (cx, cy) hacia (x, y): contra la estatua o el muro que lo frena, o null si no llega. */
export const sitioFx = (cx: number, cy: number, x: number, y: number): [number, number] | null => (zonaFx ? hastaDonde(zonaFx, cx, cy, x, y) : [x, y]);
const OCHO = [[0.7, 0.7], [1, 0], [0, 1], [0.7, -0.7], [-0.7, 0.7], [-1, 0], [0, -1], [-0.7, -0.7]];
/** Un punto suelto de un poder, sin saber de dónde sale (los brotes de cada escalón): el mismo si no hay nada alto, el libre más cercano a un paso y medio (primero hacia la cámara), o null si cae bien adentro. */
export function puntoFx(x: number, y: number): [number, number] | null {
  const z = zonaFx; if (!z || viejo() || !tapaTiro(z, x, y)) return [x, y];
  for (let r = 0.3; r < 1.6; r += 0.3) for (const [a, b] of OCHO) if (libre(z, x + a * r, y + b * r)) return [x + a * (r + 0.1), y + b * (r + 0.1)];
  return null;
}
/** Los `pts` ([dx, dy, ...]) de lo que un poder deja en el piso, ya con el escenario. */
export const regadosFx = <T extends number[]>(x: number, y: number, pts: T[]): T[] => regados(zonaFx, x, y, pts);
/** ¿Lo que sale de (cx, cy) toca a ese cuerpo, o lo tapa un muro? */
export const tocaFx = (cx: number, cy: number, e: { x: number; y: number; radio?: number }): boolean => !zonaFx || alcanzaGolpe(zonaFx, cx, cy, e.x, e.y, e.radio ?? 0.4);
