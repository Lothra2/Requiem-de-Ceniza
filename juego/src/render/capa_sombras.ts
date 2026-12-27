// Una sola capa de sombra en el piso (24 dic 2026, Rick: "sombras superpuestas, mosca con eso"). Cada cuerpo echa hasta tres sombras, una por fuego, y cada una se pintaba sola, negra y a
// cuchillo, encima de lo que hubiera: donde dos se cruzaban el piso quedaba el doble de negro (junto a una fogata eran recortes sobre recortes) y además caían planas encima de los cuerpos y
// los muros de atrás. Ahora todas van a un lienzo aparte, a un punto por punto del mundo: donde se cruzan manda la más oscura (nunca se suman), son hondas junto a los pies y se abren y se
// aclaran hacia la punta, con el frío de la noche adentro en vez de negro. Ese lienzo se pega una vez sobre el piso, antes que cualquier cosa parada: ninguna sombra ensucia a otro cuerpo.
// La silueta es la del cuadro anterior puesta donde el cuerpo está ahora. `__sombrasMontadas` vuelve a lo de antes.
import { guardado } from './guardado_luz';
import { sombrasEnLote, type Silueta } from './sombras_lote';
import { imgDe, objetoMeta, type Cuadro } from '../motor/assets';
import type { Ent } from '../juego/mundo';
const G = globalThis as any;
interface Tendida { ax: number; ay: number; cx: number; cy: number }
interface S { e: Ent; q: Cuadro; ox: number; oy: number; esc: number; m: Tendida; a: number }
interface Roce { e: Ent; ox: number; oy: number; rx: number; ry: number; a: number }
let nuevas: S[] = [], listas: S[] = [], roces: Roce[] = [], rocesL: Roce[] = [], zona = '', cv: HTMLCanvasElement | null = null, c: CanvasRenderingContext2D, mota: HTMLCanvasElement | null = null;
export const unaCapa = () => !G.__sombrasMontadas;
// (25 dic 2026) La sombra de lo grande (los monumentos con lo suyo y los hitos) viene en su propia lámina, `som_<pieza>` (hornear/sombras_aparte.py), ya pasada a cuánta luz queda. Pegada al dibujo se pintaba
// encima de la pieza de al lado (la del templo sobre el sol caído) y cerca del héroe se partía en rectángulos. Acá entra en la misma capa: nunca se suma a otra y nada de pie queda debajo.
let quietas: { q: Cuadro; px: number; py: number; a: number }[] = [];
/** La lámina de la sombra de esa pieza, o null si la trae pegada. */
export function sombraQuieta(o: { id: string; v: string }): Cuadro | null { const p = o as { id: string; v: string; _som?: string | null }; if (p._som === undefined) p._som = objetoMeta('som_' + o.id, o.v) ? 'som_' + o.id : null; return p._som ? objetoMeta(p._som, o.v)?.f[0] ?? null : null; }
/** La clave de esa lámina en el manifiesto (para bajarla con la zona). */
export const claveSombra = (o: { id: string; v: string }): string | null => (objetoMeta('som_' + o.id, o.v) ? `som_${o.id}|${o.v}` : null);
/** Una pieza quieta echa su sombra (una vez por cuadro, con el ancla de la pieza en puntos del mundo). */
export const anotarQuieta = (q: Cuadro, px: number, py: number, a: number) => { if (a > 0.01) quietas.push({ q, px: Math.round(px - q.ax), py: Math.round(py - q.ay), a }); };
/** Sin la capa única (`__sombrasMontadas`): cada una sobre lo que haya en el piso. */
export function pegarQuietas(ctx: CanvasRenderingContext2D) { const L = quietas; quietas = []; ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (const { q, px, py, a } of L) { const im = imgDe(q); if (im) { ctx.globalAlpha = a; ctx.drawImage(im, q.x, q.y, q.w, q.h, px, py, q.w, q.h); } } ctx.restore(); }
/** Al empezar el cuadro: lo que se anotó en el anterior es lo que se pinta ahora. */
export function girarSombras(z: string) { if (z !== zona) { zona = z; nuevas = []; roces = []; } listas = nuevas; nuevas = []; rocesL = roces; roces = []; }
/** Un cuerpo echa su sombra: `ox`, `oy` cuánto está corrido de su sitio en el piso, `m` cómo se tiende la silueta (el ancho y el alto del cuadro, sobre el piso). */
export const anotarSombra = (e: Ent, q: Cuadro, ox: number, oy: number, esc: number, m: Tendida, a: number) => { if (a > 0.05) nuevas.push({ e, q, ox, oy, esc, m, a }); };
export const anotarRoce = (e: Ent, ox: number, oy: number, rx: number, ry: number, a: number) => { roces.push({ e, ox, oy, rx, ry, a }); };
/** Cuánta luz queda con una sombra de fuerza `a`: lo azul se va menos (la noche). */
const queda = (a: number) => `rgb(${Math.round(255 * (1 - a))},${Math.round(255 * (1 - a * 0.985))},${Math.round(255 * (1 - a * 0.93))})`;
/** La silueta del cuadro teñida de lo que queda: honda en los pies y más clara hacia la cabeza. */
function tinta(q: Cuadro, a: number): HTMLCanvasElement | null {
  // (la fuerza en escalones de un sesentavo: no se distinguen, y así la silueta se guarda mientras dura el cuadro)
  const im = imgDe(q); if (!im) return null; if (!G.__luzSinGuardar) a = Math.round(a * 60) / 60; return guardado(q, (4 << 24) | Math.round(a * 60), (k) => { k.globalCompositeOperation = 'copy'; try { k.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); } catch { k.globalCompositeOperation = 'source-over'; return false; }
  const pie = Math.min(q.h, q.ay + 4), g = k.createLinearGradient(0, pie, 0, Math.max(0, pie - Math.max(40, q.h * 0.8))); g.addColorStop(0, queda(a)); g.addColorStop(0.35, queda(a * 0.92)); g.addColorStop(1, queda(a * 0.5)); k.globalCompositeOperation = 'source-in'; k.fillStyle = g; k.fillRect(0, 0, q.w, q.h); k.globalCompositeOperation = 'source-over'; return true; });
}
/** Pega la capa sobre el piso. `aPant` da los puntos del pase del mundo. */
export function pintarSombras(ctx: CanvasRenderingContext2D, W: number, H: number, aPant: (x: number, y: number) => [number, number]) {
  const Q = quietas.filter((s) => s.px < W && s.py < H && s.px + s.q.w > 0 && s.py + s.q.h > 0); quietas = [];
  if (!listas.length && !rocesL.length && !Q.length) return; const w = Math.ceil(W), h = Math.ceil(H);
  if (!cv) { cv = document.createElement('canvas'); c = cv.getContext('2d')!; } if (cv.width < w || cv.height < h || cv.width > w * 1.6) { cv.width = w; cv.height = h; }
  // qué pedazo de la pantalla se toca
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const P: [S, number, number][] = [], R: [Roce, number, number][] = [];
  const crece = (x: number, y: number) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const s of listas) { const [sx, sy] = aPant(s.e.x, s.e.y), px = sx + s.ox, py = sy + s.oy; if (px < -260 || px > W + 260 || py < -200 || py > H + 260) continue; P.push([s, px, py]); const { q, m, esc } = s; for (const [u, v] of [[-q.ax, -q.ay], [q.w - q.ax, -q.ay], [-q.ax, q.h - q.ay], [q.w - q.ax, q.h - q.ay]]) crece(px + (m.ax * u + m.cx * v) * esc, py + (m.ay * u + m.cy * v) * esc); }
  for (const r of rocesL) { const [sx, sy] = aPant(r.e.x, r.e.y), px = sx + r.ox, py = sy + r.oy; if (px < -40 || px > W + 40 || py < -30 || py > H + 30) continue; R.push([r, px, py]); crece(px - r.rx, py - r.ry); crece(px + r.rx, py + r.ry); }
  for (const s of Q) { crece(s.px, s.py); crece(s.px + s.q.w, s.py + s.q.h); }
  x0 = Math.max(0, Math.floor(x0 - 2)); y0 = Math.max(0, Math.floor(y0 - 2)); x1 = Math.min(w, Math.ceil(x1 + 2)); y1 = Math.min(h, Math.ceil(y1 + 2)); if (x1 - x0 < 2 || y1 - y0 < 2) return;
  // (27 dic 2026) con la imagen de Cine la tarjeta las pinta todas de dos golpes (sombras_lote.ts); lo de los monumentos, que trae su lámina, sigue por acá
  if (!Q.length) { const L: Silueta[] = []; for (const [s, px, py] of P) { const im = imgDe(s.q); if (im) L.push({ q: s.q, im, px, py, ax: s.m.ax, ay: s.m.ay, cx: s.m.cx, cy: s.m.cy, esc: s.esc, a: G.__luzSinGuardar ? s.a : Math.round(s.a * 60) / 60 }); }
    const g = sombrasEnLote(L, R.map(([r, x, y]) => ({ x, y, rx: r.rx, ry: r.ry, a: r.a })), w, h, x0, y0, x1, y1); if (g) { ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(g, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); ctx.restore(); return; } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.imageSmoothingEnabled = true;
  // el roce de los pies: una mota redonda y blanda
  if (!mota) { mota = document.createElement('canvas'); mota.width = 64; mota.height = 64; const k = mota.getContext('2d')!, g = k.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(6,6,14,1)'); g.addColorStop(0.45, 'rgba(6,6,14,0.72)'); g.addColorStop(1, 'rgba(6,6,14,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); }
  for (const [r, px, py] of R) { c.globalAlpha = r.a; c.drawImage(mota, px - r.rx, py - r.ry, r.rx * 2, r.ry * 2); } c.globalAlpha = 1;
  // las siluetas: donde se cruzan queda la más oscura
  c.globalCompositeOperation = 'darken'; c.imageSmoothingEnabled = false;
  for (const { q, px, py, a } of Q) { const im = imgDe(q); if (!im) continue; c.globalAlpha = a; c.drawImage(im, q.x, q.y, q.w, q.h, px, py, q.w, q.h); } c.globalAlpha = 1; c.imageSmoothingEnabled = true;
  P.sort((a, b) => a[0].a - b[0].a);
  for (const [s, px, py] of P) { const { q, m, esc } = s, t = tinta(q, s.a); if (!t) continue; c.setTransform(m.ax * esc, m.ay * esc, m.cx * esc, m.cy * esc, px, py); c.drawImage(t, 0, 0, q.w, q.h, -q.ax, -q.ay, q.w, q.h); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); ctx.restore();
}
G.__sombrasDatos = () => ({ cuerpos: listas.map((s) => [s.e.tipo, +s.a.toFixed(2), +s.ox.toFixed(1), +s.oy.toFixed(1), +s.esc.toFixed(2), s.q.w, s.q.h]), roces: rocesL.map((r) => [r.e.tipo, +r.rx.toFixed(1), +r.a.toFixed(2)]), capa: cv });
