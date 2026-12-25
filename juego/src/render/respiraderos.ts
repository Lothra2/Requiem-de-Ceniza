// Las columnas de fuego y los géiseres del acto 5 (24 dic 2026): las llamas horneadas eran papel recortado, ocho cuadros de puntas planas. Ahora la piedra es una pieza
// (`inf2_respiradero`, catalogo/grietas.ts: el cráter con la boca encendida) y el fuego sale de las hojas simuladas (llamas.ts): la columna arde sin parar, y el géiser duerme
// con una llamita, avisa hinchándose y revienta cada tanto, con su golpe de luz. `__columnasViejas` vuelve a las horneadas.
import type { ObjZ } from '../mundo/zona';
import { cuadroLazo, llamaDePie, llamasListas, pintaFx, type ElFx } from './llamas';

const G = globalThis as any, SIRVE = /^(alta|doble|activo|chico|humo|azul)$/;
/** Las bocas en puntos del dibujo desde el pie de la pieza (son las `BOCAS` del catálogo pasadas a pantalla). */
const px = (x: number, y: number, z: number): [number, number] => [x - y, (x + y) / 2 - z * 1.2247];
const COLUMNA: Record<string, { p: [number, number]; hoja: string; base: number }[]> = { alta: [{ p: px(0, 0, 5), hoja: 'hoguera_g', base: 30 }], doble: [{ p: px(-7, -5, 5), hoja: 'hoguera_g', base: 0 }, { p: px(8, 7, 3.4), hoja: 'hoguera_m', base: 0 }] };
const GEISER: Record<string, { p: [number, number]; hoja: string; el: ElFx; quieta: number; ciclo: number }> = { activo: { p: px(0, 0, 5.5), hoja: 'columna_g', el: 'fuego', quieta: 15, ciclo: 4.6 }, chico: { p: px(0, 0, 3.4), hoja: 'columna_c', el: 'fuego', quieta: 10, ciclo: 3.4 }, azul: { p: px(0, 0, 5), hoja: 'columna_g', el: 'gas', quieta: 14, ciclo: 5.2 }, humo: { p: px(0, 0, 4.4), hoja: 'columna_c', el: 'ceniza', quieta: 8, ciclo: 5.8 } };
/** ¿Esta pieza va con el fuego vivo? (la variante de la piedra, que se llama igual) */
export const esRespiradero = (o: ObjZ) => (o.id === 'inf2_columna_fuego' || o.id === 'inf2_geiser') && SIRVE.test(o.v) && !G.__columnasViejas && llamasListas();
const fase = (o: ObjZ) => ((o.cx * 37 + o.cy * 71) % 101) / 101;
/** Segundos desde que empezó la última erupción de un géiser. */
const desde = (o: ObjZ, t: number, ciclo: number) => { const c = ciclo * (0.85 + fase(o) * 0.4), v = t / c + fase(o); return (v - Math.floor(v)) * c; };
/** Cuánto alumbra ahora (1 lo normal): la columna tiembla, el géiser casi se apaga y pega el golpe al reventar. */
export function pulsoRespiradero(o: ObjZ, t: number): number {
  if (o.id === 'inf2_columna_fuego') return 0.94 + Math.sin(t * 11 + fase(o) * 9) * 0.05 + Math.sin(t * 4.3 + fase(o) * 5) * 0.06; const q = GEISER[o.v]; if (!q) return 1;
  const e = desde(o, t, q.ciclo), k = o.v === 'humo' ? 0.35 : 1; return (0.42 + (e < 0.1 ? e * 8 : Math.max(0, 1 - (e - 0.1) / 1.1) * 0.8)) * (0.6 + 0.4 * k) + (e > q.ciclo * 0.72 ? 0.08 * Math.sin(t * 26) : 0);
}
/** El fuego, con el pie de la pieza en (x, y). */
export function dibujarRespiradero(ctx: CanvasRenderingContext2D, o: ObjZ, x: number, y: number, t: number, alfa = 1) {
  const s = Math.floor(fase(o) * 64);
  if (o.id === 'inf2_columna_fuego') { (COLUMNA[o.v] ?? COLUMNA.alta).forEach((c, i) => { if (c.base) llamaDePie(ctx, 'fuego', x + c.p[0] - 1, y + c.p[1] + 1, c.base, t * 1.1, s + 11, 1, alfa); pintaFx(ctx, c.hoja, 'fuego', cuadroLazo(c.hoja, t, s + i * 9), x + c.p[0], y + c.p[1] + 2, { alfa, espejo: ((s + i) & 1) === 1 }); }); return; }
  const q = GEISER[o.v]; if (!q) return; const e = desde(o, t, q.ciclo), X = x + q.p[0], Y = y + q.p[1] + 1;
  // dormido: una llamita que se hincha antes de reventar
  if (e > 0.9) llamaDePie(ctx, q.el === 'ceniza' ? 'fuego' : q.el, X, Y, q.quieta * (1 + Math.max(0, e - q.ciclo * 0.72) * 0.4), t, s, Math.min(1, (e - 0.9) * 2.4), alfa);
  if (e < 1.22) pintaFx(ctx, q.hoja, q.el, e * 30, X, Y, { alfa, espejo: (Math.floor(t / q.ciclo) & 1) === 1 });
}

// ------------------------------------------------------------------ la Fragua de Ozmaren: el fuego de los hombros y el humo del cráter
/** Las bocas de arriba, en puntos desde el pie de la pieza del medio (salen del modelo, catalogo/fragua_ozmaren.ts: a la derecha v por raíz de 2; hacia abajo 0,707 u menos 1,2247 z). */
const CHIM: [number, number, string][] = [[-172, -221, 'hoguera_g'], [172, -221, 'hoguera_g']], CRATER: [number, number] = [0, -560];
export const fraguaViva = () => !G.__fraguaVieja && llamasListas();
/** El humo del cráter (25 dic 2026: va detrás de la pieza del medio, así sale de atrás de la brasa y no la tapa): bocanadas que nacen, suben torcidas, se abren y se van. */
export function humoFragua(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alfa = 1) {
  for (let k = 5; k >= 0; k--) { const q = (t * 0.085 + k / 6) % 1, X = x + CRATER[0] + Math.sin(q * 4 + k) * 14 + q * q * 74, Y = y + CRATER[1] - q * 190, a = Math.min(1, q * 7) * (1 - q) ** 0.8 * 0.86; if (a > 0.02) pintaFx(ctx, q < 0.34 ? 'nubarron_m' : 'nubarron_g', 'ceniza', cuadroLazo('nubarron_g', t, k * 11), X, Y, { alfa: alfa * a, espejo: !!(k & 1) }); }
}
/** El fuego de los hombros del ídolo (catalogo/fragua_ozmaren.ts). `u` 0 a 1: la Fragua que se apaga (la película del acto 5). */
export function dibujarFragua(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, u = 0, alfa = 1) {
  const v = 1 - Math.min(1, u * 1.4); if (v > 0.03) CHIM.forEach(([dx, dy, h], i) => { pintaFx(ctx, h, 'fuego', cuadroLazo(h, t, i * 13), x + dx, y + dy, { alfa: alfa * v, espejo: i === 1 }); llamaDePie(ctx, 'fuego', x + dx + (i ? 9 : -9), y + dy + 3, 20, t * 1.1, i * 7 + 3, v, alfa * v); });
}
