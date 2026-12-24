// (6 dic 2026) El texto que no entra en una ficha se desliza: con el dedo (con un poco de inercia), con la rueda del ratón y
// con una barra fina de hierro y latón que dice que hay más y por dónde vas. Un velo suave en los cantos cortados avisa que
// sigue. Lo usan la ficha táctil del objeto y el tooltip de PC (juego_ui.ts y comun.ts). `__fichaSinScroll` lo apaga: la ficha
// vuelve a crecer sin tope (y los botones se podían salir de la pantalla, como antes).
import { ctx, E } from '../nucleo/lienzo';

export const sinScroll = () => !!(window as any).__fichaSinScroll;

interface Desliz { clave: string; y: number; v: number; max: number; arr: null | { y0: number; s0: number; ly: number; lt: number; mov: boolean }; t: number }
// (en window: si Vite sirve dos copias del módulo, las dos ven lo mismo)
const estados: Map<string, Desliz> = ((window as any).__deslizEstados ??= new Map<string, Desliz>());

function est(id: string, clave: string): Desliz {
  let e = estados.get(id);
  if (!e || e.clave !== clave) { e = { clave, y: 0, v: 0, max: 0, arr: null, t: performance.now() }; estados.set(id, e); }
  return e;
}
/** Vuelve arriba (al abrir otra ficha). */
export function olvidarDesliz(id: string) { estados.delete(id); }

/**
 * La entrada del área que se desliza: `r` la ventana del texto (en puntos del lienzo, sin transformación), `alto` lo que mide
 * el contenido. Con `toque`, un dedo que apoya dentro arrastra (se come el clic); con `rueda`, la rueda del ratón encima la
 * mueve `paso` puntos por muesca. Devuelve cuánto está corrido. Se llama una vez por cuadro por área.
 */
export function deslizar(id: string, clave: string, r: [number, number, number, number], alto: number, o: { toque?: boolean; rueda?: boolean; paso?: number; siempreRueda?: boolean } = {}): number {
  const e = est(id, clave), ah = performance.now(), dt = Math.min(0.05, Math.max(0, (ah - e.t) / 1000)); e.t = ah;
  e.max = Math.max(0, alto - r[3]);
  const den = E.x >= r[0] && E.x < r[0] + r[2] && E.y >= r[1] && E.y < r[1] + r[3];
  if (e.max <= 0) { e.y = 0; e.v = 0; e.arr = null; return 0; }
  if (o.toque) {
    if (E.clicIzq && den) { E.clicIzq = false; e.arr = { y0: E.y, s0: e.y, ly: E.y, lt: ah, mov: false }; e.v = 0; }
    if (e.arr) {
      if (E.izq) {
        if (Math.abs(E.y - e.arr.y0) > 4) e.arr.mov = true;
        e.y = e.arr.s0 - (E.y - e.arr.y0);
        const dtt = (ah - e.arr.lt) / 1000;
        if (dtt > 0.008) { const vi = -(E.y - e.arr.ly) / dtt; e.v = e.v * 0.4 + vi * 0.6; e.arr.ly = E.y; e.arr.lt = ah; }
      } else {
        // soltó: si el dedo estaba quieto los últimos 80 ms, no sigue
        if (ah - e.arr.lt > 80) e.v = 0;
        e.v = Math.max(-2600, Math.min(2600, e.v));
        e.arr = null;
      }
    }
  }
  if ((o.rueda && (den || o.siempreRueda)) && E.rueda) { e.y += E.rueda * (o.paso ?? 48); e.v = 0; E.rueda = 0; }
  if (!e.arr && Math.abs(e.v) > 1) { e.y += e.v * dt; e.v *= Math.exp(-dt * 4.2); if (Math.abs(e.v) < 12) e.v = 0; }
  if (e.y < 0) { e.y = 0; if (!e.arr) e.v = 0; }
  if (e.y > e.max) { e.y = e.max; if (!e.arr) e.v = 0; }
  return e.y;
}
/** Si el dedo está arrastrando el texto de esa área (para no tomar el levantar como un toque). */
export const arrastrando = (id: string) => !!estados.get(id)?.arr;
(window as any).__desliz = (id: string) => { const e = ((window as any).__deslizEstados as Map<string, Desliz>).get(id); return e ? { y: e.y, max: e.max, v: e.v, arr: !!e.arr } : null; };

/**
 * Lo que se dibuja encima del texto ya recortado: los velos de los cantos cortados (del color del fondo) y la barra. `fondo`
 * es el color del fondo de la ficha en [r, g, b]. `bx` el x de la barra (por omisión, pegada a la derecha de la ventana).
 */
export function marcoDesliz(r: [number, number, number, number], alto: number, y: number, fondo: [number, number, number], o: { bx?: number; ancho?: number } = {}) {
  const max = Math.max(0, alto - r[3]); if (max <= 0) return;
  const [x0, y0, w, h] = r, [fr, fg, fb] = fondo, vel = Math.min(22, h * 0.18);
  ctx.save();
  if (y > 0.5) { const g = ctx.createLinearGradient(0, y0, 0, y0 + vel); g.addColorStop(0, `rgba(${fr},${fg},${fb},0.98)`); g.addColorStop(1, `rgba(${fr},${fg},${fb},0)`); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, vel); }
  if (y < max - 0.5) { const g = ctx.createLinearGradient(0, y0 + h - vel, 0, y0 + h); g.addColorStop(0, `rgba(${fr},${fg},${fb},0)`); g.addColorStop(1, `rgba(${fr},${fg},${fb},0.98)`); ctx.fillStyle = g; ctx.fillRect(x0, y0 + h - vel, w, vel); }
  // la barra: una canaleta de hierro con dos rombos de latón en las puntas y el cursor de latón con sus remaches
  const bw = o.ancho ?? 5, bx = Math.round(o.bx ?? x0 + w + 3), ty = Math.round(y0 + 6), th = Math.round(h - 12);
  ctx.fillStyle = '#000'; ctx.fillRect(bx - 1, ty - 1, bw + 2, th + 2);
  ctx.fillStyle = '#16110c'; ctx.fillRect(bx, ty, bw, th);
  ctx.fillStyle = '#2c2318'; ctx.fillRect(bx + 1, ty, 1, th);
  const rombo = (cx: number, cy: number) => { ctx.fillStyle = '#7a6236'; ctx.beginPath(); ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#d8b870'; ctx.fillRect(cx - 0.5, cy - 2, 1, 1); };
  rombo(bx + bw / 2, ty - 3); rombo(bx + bw / 2, ty + th + 3);
  const ch = Math.max(16, Math.round(th * (h / alto))), cy = Math.round(ty + (th - ch) * (y / max));
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#d4b06a'); g.addColorStop(0.5, '#a07c40'); g.addColorStop(1, '#5a4220');
  ctx.fillStyle = g; ctx.fillRect(bx, cy, bw, ch);
  ctx.fillStyle = '#f0d898'; ctx.fillRect(bx, cy, bw, 1); ctx.fillStyle = '#2a1c0c'; ctx.fillRect(bx, cy + ch - 1, bw, 1);
  ctx.fillStyle = '#3a2810'; ctx.fillRect(bx + Math.floor(bw / 2), cy + 3, 1, 1); ctx.fillRect(bx + Math.floor(bw / 2), cy + ch - 4, 1, 1);
  ctx.restore();
}
