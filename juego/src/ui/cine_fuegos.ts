// La pirotecnia de las películas (23 dic 2026, Rick: "unas escenas AAA apoteósicas", "el fuego sea fuego imponente, rayos sean rayos increíbles"). Los
// momentos grandes de cada acto se contaban con una nube de chispas y un temblor. Acá están los golpes de verdad, hechos con lo mismo de los poderes: el fuego
// del fluido (render/llamas.ts), el rayo que baja del cielo (render/rayos.ts), el agua y la sangre en corona, el aire que se abre y el haz de luz. Todo va
// relativo al ancla de la toma, entra en el orden del mundo, alumbra (luces.ts) y levanta un instante lo hundido del cuadro (`fogonazo`).
// `__cineSeco` vuelve a lo de antes.
import { ctx } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { aPant } from '../render/escena';
import { bolaDeFuego, bolaEn, estallidoEn, hogueraDe, llamaDePie, llamasListas, ondaEn, polvoEn, ponerFx, type ElFx } from '../render/llamas';
import { ondaAire } from '../render/aire';
import { coronaEn, type ElLiq } from '../render/corona';
import { pilarEn } from '../render/pfx_nuevos';
import type { EstadoToma } from './director';

const G = globalThis as any;
export const hayPiro = () => !G.__cineSeco && llamasListas();
/** Lo hundido del cuadro se levanta: la explosión alumbra la escena entera y se apaga (lo lee `hundirMenos` del director). */
export const fogonazo = (e: EstadoToma, k = 1) => { e.brasa.flash = Math.max(e.brasa.flash ?? 0, k * (acc.destellos ? 1 : 0.4)); };

/** Un estallido de fuego en (x, y) de la toma, de `r` casillas. Con `z` revienta en el aire: sin aro ni polvo en el piso. */
export function revienta(e: EstadoToma, x: number, y: number, r: number, o: { z?: number; el?: ElFx; quedan?: number; flash?: number; aire?: number; t?: number } = {}) {
  if (!hayPiro()) return; const X = e.ax + x, Y = e.ay + y, z = o.z ?? 0;
  if (z > 24) bolaDeFuego(X, Y, r * 17, o.el ?? 'fuego', { z, t: o.t }); else { estallidoEn(X, Y, r, o.el ?? 'fuego', { z, quedan: o.quedan, t: o.t }); polvoEn(X, Y, r * 1.35, null, 0.8, o.t ?? 0); }
  ondaAire(X, Y, r * (o.aire ?? 2), { z: Math.max(12, z), amp: Math.min(1.7, 0.7 + r * 0.25), t: o.t }); if (!((o.t ?? 0) < 0)) fogonazo(e, o.flash ?? Math.min(1, 0.35 + r * 0.2));
}
/** Un racimo: el estallido grande y otros más chicos que revientan alrededor, uno detrás del otro. */
export function racimo(e: EstadoToma, x: number, y: number, r: number, n: number, z = 0, abre = 1.4, el: ElFx = 'fuego') {
  revienta(e, x, y, r, { z, el }); for (let i = 0; i < n; i++) { const a = i * 2.4 + 0.7, d = r * abre * (0.5 + 0.5 * Math.random()); revienta(e, x + Math.cos(a) * d * (z ? 0.6 : 1), y + Math.sin(a) * d * (z ? 0.6 : 1), r * (0.42 + 0.25 * Math.random()), { z: z ? z + (Math.random() - 0.4) * 60 : 0, el, t: -0.08 - i * 0.09, quedan: 2, aire: 0.01 }); }
}
/** El rayo que cae del cielo en (x, y), con su corriente por el piso. */
export function caeRayo(e: EstadoToma, x: number, y: number, o: { alto?: number; r?: number; z?: number; flash?: number } = {}) {
  if (!hayPiro() || !e.j) return; const X = e.ax + x, Y = e.ay + y, z = o.z ?? 0;
  e.j.efectos.push({ id: 'arco_cadena', x: X + (Math.random() - 0.5) * 2.2, y: Y - 0.8 - Math.random(), x2: X, y2: Y, t: 0, dir: 0, escala: 1, z: 0, dur: 0.42, za: (o.alto ?? 330) + z, zb: z, suelo: !z, cielo: true, sem: Math.floor(Math.random() * 1e6) } as any);
  if (!z) { ondaEn(X, Y, o.r ?? 2.2, 'rayo'); ondaAire(X, Y, (o.r ?? 2.2) * 1.6, { amp: 1.1 }); } else bolaDeFuego(X, Y, 20, 'rayo', { z }); fogonazo(e, o.flash ?? 0.9);
}
/** La columna que sale del piso (fuego, agua, sangre) con su base. */
export function sube(e: EstadoToma, x: number, y: number, el: ElFx = 'fuego', o: { esc?: number; z?: number; t?: number } = {}) {
  if (!hayPiro()) return; const X = e.ax + x, Y = e.ay + y; ponerFx('columna_g', el, X, Y, { esc: o.esc ?? 1, z: o.z ?? 0, luz: 1, t: o.t ?? 0 }); if (!o.z) polvoEn(X, Y, 1.6, null, 0.7, o.t ?? 0); fogonazo(e, 0.35);
}
/** Agua, sangre o lava que revienta hacia arriba y cae en gotas. */
export const salpica = (e: EstadoToma, x: number, y: number, r: number, el: ElLiq, alto: number, o: { z?: number; d?: number; t?: number; gotas?: number } = {}) => { if (hayPiro()) coronaEn(e.ax + x, e.ay + y, r, el, { alto, ...o }); };
/** El haz de luz que baja y se queda `d` segundos. */
export const baja = (e: EstadoToma, x: number, y: number, w: number, d: number, ra = 'oro') => { if (hayPiro()) { pilarEn(e.ax + x, e.ay + y, w, d, ra); fogonazo(e, 0.5); } };
/** Fuegos que quedan prendidos `d` segundos en el piso o en lo alto: [x, y, z, ancho en puntos]. */
export function prenden(e: EstadoToma, L: [number, number, number, number][], d: number, el: ElFx = 'fuego') { if (hayPiro()) L.forEach(([x, y, z, w], i) => ponerFx(hogueraDe(w, i)[0], el, e.ax + x, e.ay + y, { z, d, luz: i % 2 ? 0 : 0.7, sem: i * 53 + 7, t: -i * 0.05 })); }
/** El golpe que mata a un jefe: el aire, el polvo y la sangre (o lo que tenga adentro) en corona. */
export function golpeFinal(e: EstadoToma, x: number, y: number, el: ElLiq | null = 'sangre', r = 1.6) {
  if (!hayPiro()) return; const X = e.ax + x, Y = e.ay + y; ondaAire(X, Y, r * 2.4, { z: 34, amp: 1.5, n: 2, cada: 0.12 }); polvoEn(X, Y, r * 1.5, el === 'escarcha' ? 'nieve' : el === 'agua' ? 'agua' : 'piedra'); if (el) { coronaEn(X, Y, r * 0.7, el, { alto: 44, z: 22, gotas: 30 }); coronaEn(X, Y, r * 0.45, el, { alto: 64, z: 26, t: -0.05, gotas: 22 }); } fogonazo(e, 0.55);
}

// ------------------------------------------------------------------ fuego que asoma por los vanos de una fachada
interface Boca { x: number; y: number; w: number; h: number }
const bocas = new WeakMap<HTMLCanvasElement, Boca[]>();
/** Los vanos de una máscara (lo encendido en el alfa): cada mancha con su pie, su ancho y su alto, en puntos del cuadro. */
export function bocasDe(m: HTMLCanvasElement, min = 14): Boca[] {
  const ya = bocas.get(m); if (ya) return ya; const w = m.width, h = m.height, d = m.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h).data, v = new Uint8Array(w * h), out: Boca[] = [], pila: number[] = [];
  for (let i = 0; i < w * h; i++) { if (v[i] || d[i * 4 + 3] < 90) continue; let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; v[i] = 1; pila.push(i);
    while (pila.length) { const q = pila.pop()!, x = q % w, y = (q / w) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || v[k] || d[k * 4 + 3] < 90) continue; v[k] = 1; pila.push(k); } }
    if (n >= min) out.push({ x: (x0 + x1) / 2, y: y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }); }
  out.sort((a, b) => b.y - a.y); bocas.set(m, out); return out;
}
/** Las llamas que salen por los vanos: cada uno se prende cuando `sube` (0 a 1 del alto) lo pasa, y `k` es la fuerza. (x, y) es la esquina del cuadro en puntos del dibujo. */
export function llamasPorVanos(m: HTMLCanvasElement, x: number, y: number, sube: number, k: number, t: number) {
  if (!hayPiro() || k <= 0.02) return; const L = bocasDe(m), H = m.height; ctx.save();
  L.forEach((b, i) => { const en = (sube - (1 - b.y / H)) * 6; if (en <= 0) return; const v = Math.min(1, en) * Math.min(1, 0.4 + k), w = Math.max(9, Math.min(44, b.w * 1.35)); if (b.w > 26) for (const s of [-0.28, 0.28]) llamaDePie(ctx, 'fuego', x + b.x + b.w * s, y + b.y - 1, w * 0.7, t + i * 0.37 + s, i * 5 + (s > 0 ? 1 : 0), v, Math.min(1, k * 1.4)); llamaDePie(ctx, 'fuego', x + b.x, y + b.y, w, t + i * 0.31, i * 3 + 2, v, Math.min(1, k * 1.5)); });
  ctx.restore();
}
export const puntoEnPant = (e: EstadoToma, x: number, y: number) => aPant(e.ax + x, e.ay + y);

// ------------------------------------------------------------------ lo que cae y lo que se aviva
/** Brasas que llueven despacio sobre la escena después de un estallido en lo alto (`ancho` y `alto` en puntos alrededor del punto). */
export function llueveBrasas(e: EstadoToma, x: number, y: number, z: number, ancho: number, dt: number, ritmo = 40) {
  if (!hayPiro() || e.brasa.chispas.length > 260) return; const sx = (e.ax + x - e.ay - y) * 16, sy = (e.ax + x + e.ay + y) * 8 - z; e.mem.lluviaB = (e.mem.lluviaB ?? 0) + dt * ritmo;
  while (e.mem.lluviaB > 1) { e.mem.lluviaB--; const s = Math.random(); e.brasa.chispas.push({ x: sx + (Math.random() - 0.5) * ancho, y: sy + (Math.random() - 0.5) * 60, vx: (Math.random() - 0.5) * 26, vy: 14 + 40 * s, t: 0, d: 2.2 + 2.6 * Math.random(), g: 9, q: 0.75 + 0.25 * Math.random(), s: s > 0.7 ? 2 : 1 }); }
}
interface Trozo { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; t: number }
/** Un pedazo de fuego que se suelta del cometa (o de lo que revienta) y cae hasta (tx, ty) en `d` segundos: al tocar el piso revienta. */
export function suelta(e: EstadoToma, x: number, y: number, z: number, tx: number, ty: number, d: number, r = 5) { if (!hayPiro()) return; const G0 = 260; ((e.mem._trozos ??= []) as Trozo[]).push({ x, y, z, vx: (tx - x) / d, vy: (ty - y) / d, vz: (0.5 * G0 * d * d - z) / d, r, t: 0 }); }
/** Mueve y dibuja los pedazos (va en el gancho `mundo` de la toma). */
export function trozos(e: EstadoToma, dt: number, t: number) {
  const L = e.mem._trozos as Trozo[] | undefined; if (!L?.length) return;
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= 260 * dt; if (q.z <= 0) { L.splice(i, 1); revienta(e, q.x, q.y, q.r / 5.5, { quedan: 2, flash: 0.3 }); continue; }
    const [px, py] = aPant(e.ax + q.x, e.ay + q.y), sx = (q.vx - q.vy) * 16, sy = (q.vx + q.vy) * 8 - q.vz; bolaEn(ctx, 'fuego', px, py - q.z, (sx + sy) / Math.SQRT2, (sy - sx) / Math.SQRT2, q.r, t + i, 1);
    if (Math.random() < dt * 30) e.brasa.chispas.push({ x: (e.ax + q.x - e.ay - q.y) * 16, y: (e.ax + q.x + e.ay + q.y) * 8 - q.z, vx: -sx * 0.1, vy: -sy * 0.1, t: 0, d: 0.4 + Math.random() * 0.5, g: 40, q: 0.9, s: 1 }); }
}
const LUMBRE = /brasero|antorcha|fogata|pira|hoguera|vela_grande|candelabro|columna_fuego/;
/** Los braseros, piras y antorchas por donde pasa la brasa pegan un llamarón (uno cada uno). `radio` en casillas alrededor de su sombra en el piso. */
export function avivaFuegos(e: EstadoToma, b: { x: number; y: number } | null, radio = 4, el: ElFx = 'fuego') {
  if (!hayPiro() || !b || !e.z) return; const vistos: Set<object> = (e.mem.avivados ??= new Set()), L: any[] = (e.mem.lumbres ??= e.z.objetos.filter((o) => LUMBRE.test(o.id) && Math.hypot(o.cx - e.ax, o.cy - e.ay) < 34));
  for (const o of L) { const x = o.cx + 0.5, y = o.cy + 0.5; if (vistos.has(o) || Math.hypot(x - b.x, y - b.y) > radio) continue; vistos.add(o); ponerFx('columna_c', el, x, y, { z: 22, luz: 1, prof: 0.4 }); fogonazo(e, 0.25); }
}
