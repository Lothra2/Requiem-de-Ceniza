// El taller de los menús fuera del juego (Opciones, crear héroe, la vigilia, la pausa): las piezas de hierro, latón y
// piedra que se tallan con el mismo cincel del HUD (forja_taller.ts) y se hornean una vez por tamaño, con el hierro un
// poco más cálido que el del HUD (es la luz de la fogata, no la de la luna). Sellos que se encienden con brasa viva,
// placas, campos hundidos y paneles. Todo se pega a puntos enteros del aparato. `__menusViejos` vuelve a lo de antes en
// quien lo use (cada llamador lo mira).
import { ctx, E, RES } from '../nucleo/lienzo';
import { Taller, M } from './forja_taller';
import type { Raster } from '../../../src/engine/core/raster';

export const menusViejos = () => !!(window as any).__menusViejos;
export const D_ = () => Math.max(1, Math.round(RES * 1.15));
/** Dentro de un rectángulo de esquinas cortadas. */
export const enChaf = (px: number, py: number, x0: number, y0: number, x1: number, y1: number, c: number) => px >= x0 && py >= y0 && px <= x1 && py <= y1 && px - x0 + (py - y0) >= c && x1 - px + (py - y0) >= c && px - x0 + (y1 - py) >= c && x1 - px + (y1 - py) >= c;

function aCanvas(r: Raster, D: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = r.w; c.height = r.h;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(r.data), r.w, r.h), 0, 0);
  if (D <= 1) return c;
  const z = document.createElement('canvas'); z.width = c.width * D; z.height = c.height * D; const g = z.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, z.width, z.height); return z;
}
/** Hornea el taller y calienta el hierro y la piedra (un dejo de fogata) sin tocar el latón ni lo hundido. */
export function hornearCalido(tl: Taller, sombra: number, D: number): HTMLCanvasElement {
  const r = tl.hornear({ sombraMundo: sombra }).r, d = r.data, m = tl.mat;
  for (let i = 0; i < m.length; i++) {
    const q = m[i]; if (q !== M.HIERRO && q !== M.PIEDRA) continue;
    const o = i * 4, k = q === M.HIERRO ? 1 : 0.6;
    d[o] = Math.min(255, d[o] * (1 + 0.1 * k) + 5 * k); d[o + 1] = Math.min(255, d[o + 1] * (1 + 0.02 * k) + 2 * k); d[o + 2] = d[o + 2] * (1 - 0.12 * k);
  }
  return aCanvas(r, D);
}
const cache = new Map<string, HTMLCanvasElement>();
/** Una pieza horneada (w x h en puntos lógicos) por clave y tamaño. */
export function pieza(k: string, w: number, h: number, f: (tl: Taller, L: (v: number) => number, tw: number, th: number) => void, sombra = 3): HTMLCanvasElement {
  const D = D_(), ff = RES / D, kk = `${k}|${Math.round(w)}x${Math.round(h)}|${D}|${RES}`;
  let c = cache.get(kk); if (c) return c;
  const tw = Math.max(4, Math.round((w + 4) * ff)), th = Math.max(4, Math.round((h + 4) * ff)), tl = new Taller(tw, th);
  f(tl, (v) => v * ff, tw, th);
  c = hornearCalido(tl, Math.max(2, Math.round(sombra * ff)), D);
  cache.set(kk, c); if (cache.size > 160) cache.delete(cache.keys().next().value!);
  return c;
}
/** Pega lo horneado a puntos enteros del aparato (su esquina de arriba a la izquierda en (x, y) lógicos; las piezas traen 2 de margen). */
export function pegar(c: HTMLCanvasElement, x: number, y: number, alfa = 1) {
  const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alfa;
  ctx.drawImage(c, Math.round(x * RES) / RES, Math.round(y * RES) / RES, c.width / RES, c.height / RES);
  ctx.globalAlpha = a0; ctx.imageSmoothingEnabled = su;
}

// ------------------------------------------------------------------ las piezas
/** El sello: placa de hierro levantada con su filete de latón y dos remaches. */
export const sello = (w: number, h: number) => pieza('sello', w, h, (tl, L, tw, th) => {
  const a = L(2), b = L(2), c = tw - L(2) - 1, d = th - L(2) - 1;
  tl.forma(a, b, c, d, (px, py) => enChaf(px, py, a, b, c, d, L(4)), M.LATON, 0, Math.max(1, L(1.4)), { alto: 1.6 });
  const i = Math.max(1.5, L(2)); tl.forma(a + i, b + i, c - i, d - i, (px, py) => enChaf(px, py, a + i, b + i, c - i, d - i, L(3.5)), M.HIERRO, 1.6, Math.max(1.5, L(2.5)), { alto: 3 });
  if (w > 40) for (const px of [a + L(6), c - L(6)]) tl.elipsoide(px, (b + d) / 2, L(1.6), L(1.6), 1.4, M.LATON, 4.4);
});
/** El zócalo: un hueco hundido con labio de latón (donde se apoya un sello que no está puesto, o un campo de texto). */
export const zocalo = (w: number, h: number) => pieza('zocalo', w, h, (tl, L, tw, th) => {
  const a = L(2), b = L(2), c = tw - L(2) - 1, d = th - L(2) - 1;
  tl.forma(a, b, c, d, (px, py) => enChaf(px, py, a, b, c, d, L(4)), M.LATON, 2, Math.max(1, L(1.2)), { alto: 1.2 });
  const i = Math.max(1.5, L(1.8)); tl.forma(a + i, b + i, c - i, d - i, (px, py) => enChaf(px, py, a + i, b + i, c - i, d - i, L(3)), M.HUECO, 3.2, Math.max(1, L(2)), { hundido: true, alto: 3 });
}, 2);
/** Un panel: campo de piedra con marco de hierro, remaches y esquineros (la ficha de la clase, la pausa). */
export const panel = (w: number, h: number) => pieza('panel', w, h, (tl, L, tw, th) => {
  const a = L(2), b = L(2), c = tw - L(2) - 1, d = th - L(2) - 1, ch = L(10), bw = Math.max(3, L(7));
  tl.forma(a, b, c, d, (px, py) => enChaf(px, py, a, b, c, d, ch), M.PIEDRA, 0, Math.max(2, L(2.5)), { alto: 3 });
  tl.sillares(Math.ceil(a + bw), Math.ceil(b + bw), Math.floor(c - a - 2 * bw), Math.floor(d - b - 2 * bw), Math.max(8, Math.round(L(24))), Math.max(20, Math.round(L(66))), 11, 0.8);
  tl.forma(a, b, c, d, (px, py) => enChaf(px, py, a, b, c, d, ch) && !enChaf(px, py, a + bw, b + bw, c - bw, d - bw, ch * 0.6), M.HIERRO, 2, Math.max(1.5, L(2.2)), { alto: 3 });
  const rr = Math.max(1.1, L(1.6)), paso = L(46);
  for (let q = a + ch + paso / 2; q < c - ch; q += paso) for (const yy of [b + bw / 2, d - bw / 2]) tl.elipsoide(q, yy, rr, rr, 1.5, M.LATON, 5);
  for (let q = b + ch + paso / 2; q < d - ch; q += paso) for (const xx of [a + bw / 2, c - bw / 2]) tl.elipsoide(xx, q, rr, rr, 1.5, M.LATON, 5);
  const eq = L(11);
  for (const [cx, cy] of [[a + ch * 0.55, b + ch * 0.55], [c - ch * 0.55, b + ch * 0.55], [a + ch * 0.55, d - ch * 0.55], [c - ch * 0.55, d - ch * 0.55]]) {
    tl.forma(cx - eq, cy - eq, cx + eq, cy + eq, (px, py) => Math.abs(px + 0.5 - cx) + Math.abs(py + 0.5 - cy) <= eq, M.HIERRO, 4, Math.max(1.5, L(2.5)), { alto: 3 });
    tl.elipsoide(cx, cy, L(2.4), L(2.4), 2.5, M.LATON, 7);
  }
}, 8);

// ------------------------------------------------------------------ la brasa del sello encendido
const BRASA = ['#1a0402', '#4a0c04', '#7e1a06', '#b0320a', '#d8541a', '#f07c28', '#ffaa48', '#ffd890'].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const calor = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
/** El mismo sello pasado a brasa: lo oscuro rojo hondo, lo claro naranja y amarillo (un mapa de calor de su relieve). */
export function selloCaliente(s: HTMLCanvasElement): HTMLCanvasElement {
  let c = calor.get(s); if (c) return c;
  c = document.createElement('canvas'); c.width = s.width; c.height = s.height;
  const g = c.getContext('2d')!; g.drawImage(s, 0, 0); const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 250) { d[i + 3] = 0; continue; }
    const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, t = Math.min(1, Math.max(0, (l - 0.04) * 1.9)) * (BRASA.length - 1), b = Math.floor(t), q = BRASA[Math.min(BRASA.length - 1, b)];
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2];
  }
  g.putImageData(im, 0, 0); calor.set(s, c); return c;
}
/**
 * Un sello en (x, y, w, h): puesto (`levantado`), encendido (`brasa` de 0 a 1: el hierro se pone al rojo y respira) o el
 * zócalo vacío. `golpe` (0 a 1) lo hunde un par de puntos: recién puesto.
 */
export function dibujarSello(x: number, y: number, w: number, h: number, o: { levantado?: boolean; brasa?: number; t?: number; golpe?: number; alfa?: number; enc?: boolean } = {}) {
  const gk = o.golpe ?? 0, t = o.t ?? performance.now() / 1000;
  if (!o.levantado) { pegar(zocalo(w, h), x - 2, y - 2, o.alfa ?? 1); return; }
  const s = sello(w, h), oy = gk * 2;
  pegar(s, x - 2, y - 2 + oy, o.alfa ?? 1);
  const b = o.brasa ?? 0;
  if (b > 0.01) {
    const resp = 0.72 + 0.2 * Math.sin(t * 3.1) + 0.08 * Math.sin(t * 7.9);
    pegar(selloCaliente(s), x - 2, y - 2 + oy, (o.alfa ?? 1) * Math.min(1, b * (0.58 + 0.32 * resp + gk * 0.4)));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, Math.max(w, h) * 0.75);
    gr.addColorStop(0, `rgba(255,110,30,${0.16 * b * resp + gk * 0.3})`); gr.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 10, y - 10, w + 20, h + 20); ctx.restore();
  } else if (o.enc) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, Math.max(w, h) * 0.6);
    gr.addColorStop(0, 'rgba(255,130,40,0.18)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 6, w + 12, h + 12); ctx.restore();
  }
}
/** Un panel forjado en (x, y, w, h), con la sombra que echa. */
export function dibujarPanel(x: number, y: number, w: number, h: number, alfa = 1) { pegar(panel(w, h), x - 2, y - 2, alfa); }
/** El dedo en el táctil (44 pt) o lo pedido. */
export const dedoTactil = (h: number, dedo: number) => (E.tactil ? Math.max(h, dedo) : h);

/** El nicho de una carta de la vigilia: arco de medio punto de hierro con filete de latón y la clave arriba (sin relleno). */
export const nicho = (w: number, h: number) => pieza('nicho', w, h, (tl, L, tw, th) => {
  const a = L(2), b = L(2), c = tw - L(2) - 1, d = th - L(2) - 1, cx = (a + c) / 2, r = (c - a) / 2, fw = Math.max(3, L(5));
  const en = (px: number, py: number, m: number) => { const x0 = a + m, x1 = c - m, rr = r - m, top = b + m; if (px < x0 || px > x1 || py > d - m) return false; const yc = top + rr * 0.95; if (py >= yc) return true; const dx = (px + 0.5 - cx) / rr, dy = (py + 0.5 - yc) / (rr * 0.95); return dx * dx + dy * dy <= 1; };
  tl.forma(a, b, c, d, (px, py) => en(px, py, 0) && !en(px, py, fw), M.HIERRO, 1, Math.max(1.5, L(2)), { alto: 3 });
  tl.forma(a, b, c, d, (px, py) => en(px, py, fw - L(1.2)) && !en(px, py, fw + L(0.4)), M.LATON, 3.5, 1, { alto: 1 });
  tl.elipsoide(cx, b + L(3), L(3.4), L(3.4), 3, M.LATON, 4.5);
  for (const yy of [d - L(6), b + r]) for (const xx of [a + fw / 2, c - fw / 2]) tl.elipsoide(xx, yy, L(1.4), L(1.4), 1.2, M.LATON, 4);
}, 4);
