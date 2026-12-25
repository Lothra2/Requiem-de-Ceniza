// Las piezas del HUD pintado (23 dic 2026): la lámina recortada de los conceptos (hornear/hud_pintado/recortar.py), cómo se pega a cada tamaño, las cifras forjadas, los
// frascos, el dintel de la experiencia, los signos de latón, el marco del mapa y el rastreo de la misión. No sabe nada del juego ni de los paneles: lo usan el HUD de PC
// (hud_pintado.ts), el del dedo (hud_pintado_tactil.ts), los números de daño, los mensajes y el mapa sin armar una rueda de módulos.
import { ctx, RES, hudRoseton } from '../nucleo/lienzo';
import type { Habilidad } from '../datos/clases';
import { lienzoForjado } from './letra_forjada';
import { anchoGotico } from './letra_gotica';

const G = window as any, RAIZ = './mov/extra/hud/', cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
interface Pz { x: number; y: number; w: number; h: number; ancla?: [number, number]; r?: number; vano?: [number, number, number, number]; ojos?: [number, number][] }
/** (con llave hasta que estén el PC, el iPad y el teléfono: `__hudPintado` lo prende para las pruebas) */
const HECHO = true;
let im: HTMLImageElement | null = null, medio: HTMLCanvasElement | null = null, M: Record<string, Pz> | null = null, pidio = false, falla = false;
/** Pide las piezas (al arrancar el juego: 320 KB). */
export function pedirHudPintado() {
  if (pidio || G.__hudPintadoViejo) return; pidio = true; const i = new Image(); i.decoding = 'async'; i.onerror = () => { falla = true; }; i.src = RAIZ + 'hud.webp';
  Promise.all([i.decode(), fetch(RAIZ + 'hud.json').then((r) => { if (!r.ok) throw new Error('sin mapa'); return r.json(); })]).then(([, m]) => { im = i; M = m; }).catch(() => { falla = true; });
}
export const hudPintado = (): boolean => { if (!hudRoseton() || G.__hudPintadoViejo || falla || !(HECHO || G.__hudPintado)) return false; if (!im) { pedirHudPintado(); return false; } return true; };

// ------------------------------------------------------------------ pegar piezas
export type C2 = CanvasRenderingContext2D;
/** De dónde se lee: por debajo de la mitad, de la lámina ya achicada (achicar de un tirón deja dientes). */
function fuente(e: number): [CanvasImageSource, number] {
  if (e > 0.62) return [im!, 1]; if (!medio) { medio = document.createElement('canvas'); medio.width = im!.naturalWidth >> 1; medio.height = im!.naturalHeight >> 1; const g = medio.getContext('2d')!; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im!, 0, 0, medio.width, medio.height); } return [medio, 0.5];
}
export const suave = (g: C2) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; };
export const medida = (id: string) => M![id], medidas = () => M!;
/** Un pedazo (sx, sy, sw, sh) de una pieza en (x, y, w, h). */
export function tramo(g: C2, id: string, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number) { const p = M![id], [f, k] = fuente(Math.min(w / sw, h / sh)); g.drawImage(f, (p.x + sx) * k, (p.y + sy) * k, sw * k, sh * k, x, y, w, h); }
/** Una pieza entera con su ancla en (x, y), a escala e. */
export function pz(g: C2, id: string, x: number, y: number, e: number, a = 1) { const p = M![id], [ax, ay] = p.ancla ?? [0, 0]; if (a < 1) g.globalAlpha = a; tramo(g, id, 0, 0, p.w, p.h, x - ax * e, y - ay * e, p.w * e, p.h * e); if (a < 1) g.globalAlpha = 1; }
/** Una pieza estirada sin deformar los cantos: `b` puntos de borde en la pieza, a escala e. */
export function nueve(g: C2, id: string, x: number, y: number, w: number, h: number, b: number, e: number) {
  const p = M![id], q = b * e, xs = [[0, b, x, q], [b, p.w - 2 * b, x + q, w - 2 * q], [p.w - b, b, x + w - q, q]], ys = [[0, b, y, q], [b, p.h - 2 * b, y + q, h - 2 * q], [p.h - b, b, y + h - q, q]];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { if (i === 1 && j === 1) continue; const [sx, sw, dx, dw] = xs[i], [sy, sh, dy, dh] = ys[j]; tramo(g, id, sx, sy, sw, sh, dx, dy, dw, dh); }
}
export function lienzo(w: number, h: number): [HTMLCanvasElement, C2] { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); const g = c.getContext('2d')!; suave(g); return [c, g]; }
/** La silueta de lo pintado en negro difuso, por debajo: despega el HUD del mundo sin ponerle una caja. */
export function sombraDe(c: HTMLCanvasElement, dif: number, a: number, dy = 0): HTMLCanvasElement {
  const [s, g] = lienzo(c.width, c.height), k = 0.25, [m, q] = lienzo(c.width * k, c.height * k); q.drawImage(c, 0, 0, m.width, m.height); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#000'; q.fillRect(0, 0, m.width, m.height);
  const n = 14, r = dif * k; g.globalAlpha = 1; for (let i = 0; i < n; i++) { const an = i * 2.4, rr = r * Math.sqrt((i + 0.5) / n); g.globalAlpha = 1 - Math.pow(1 - a, 1 / (n * 0.45)); g.drawImage(m, Math.cos(an) * rr / k, dy + Math.sin(an) * rr / k, c.width, c.height); }
  g.globalAlpha = 1; g.drawImage(c, 0, 0); return s;
}
/** El color de cada elemento (la luz de la casilla). */
const ELEM: Record<string, string> = { fuego: '255,96,24', frio: '90,170,255', rayo: '150,170,255', veneno: '110,220,50', sombra: '150,80,255', luz: '255,214,110', sagrado: '255,214,110', sangre: '230,24,30', fisico: '214,160,96', hueso: '220,210,180', tierra: '190,140,80' };
export const colorDe = (hb: Habilidad) => ELEM[hb.elem as string] ?? '214,160,96';
/** Un resplandor redondo sumado. */
export function brillo(x: number, y: number, r: number, rgb: string, a: number) { if (a <= 0.004) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.36})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
const cifras = new Map<string, HTMLCanvasElement>();
/** Las cifras del nivel, forjadas, centradas en (x, y), de `alto` puntos del aparato. */
export function cifraForjada(s: string, x: number, y: number, alto: number, tono: 'oro' | 'hueso' | 'brasa' | 'hierro' = 'oro') {
  const kp = Math.max(0.4, alto / 11), k = `${s}|${tono}|${kp.toFixed(2)}`; let c = cifras.get(k); if (!c) { c = lienzoForjado(s, tono as any, 'grande', kp).c; if (cifras.size > 60) cifras.clear(); cifras.set(k, c); } ctx.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height / 2));
}

/** Una cifra o una tecla sobre su plaquita oscura (se lee encima de cualquier ícono). */
export function placaCifra(s: string, x: number, y: number, alto: number, tono: 'oro' | 'hueso' | 'brasa' | 'hierro' = 'hueso', izq = false) {
  const w = anchoForjado(s, alto), h = alto * 1.1, X = izq ? x + Math.max(0, w / 2 - alto * 0.35) : x, r = h * 0.62, g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.86)'); g.addColorStop(0.62, 'rgba(0,0,0,.66)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(X, y); ctx.scale(w / 2 + r, h / 2 + r * 0.8); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); cifraForjada(s, X, y, alto, tono);
}
/** Lo que mide un texto forjado de `alto` puntos. */
export const anchoForjado = (s: string, alto: number) => anchoGotico(s, 'grande') * Math.max(0.4, alto / 11);

/** Un título forjado con su esquina de arriba a la izquierda en (x, y), en puntos lógicos: se achica lo justo para entrar en `max`. */
export function tituloForjado(s: string, x: number, y: number, alto: number, max: number, tono: 'oro' | 'hueso' | 'brasa' | 'hierro' = 'oro', centro = false) {
  let al = alto * RES; const an = anchoForjado(s, al); if (an > max * RES) al *= max * RES / an; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const w = anchoForjado(s, al); cifraForjada(s, centro ? x * RES : x * RES + w / 2, y * RES + al / 2, al, tono); ctx.restore(); return w / RES;
}
const marcosM = new Map<string, HTMLCanvasElement>();
/** El marco de hierro remachado del minimapa de PC con el nombre de la zona en su chapa (puntos lógicos; el centro queda libre). */
export function marcoMinimapa(x: number, y: number, w: number, h: number, nombre: string) {
  // (25 dic 2026: «La Guarida del Hambre: el Nido de la Madre» se achicaba hasta no leerse. El nombre largo de dos partes deja la suya: el lugar donde se está)
  if (nombre.includes(': ') && anchoForjado(nombre, 9.5 * RES) > w * RES * 0.95) nombre = nombre.slice(nombre.indexOf(': ') + 2);
  const W = Math.round(w * RES), H2 = Math.round(h * RES), m = Math.round(8 * RES), k = `${W}x${H2}|${nombre}`; let c = marcosM.get(k);
  if (!c) { const [b, g] = lienzo(W + m * 2, H2 + m * 2); nueve(g, 'marco', m, m, W, H2, 40, 9 * RES / 40); const al = 9.5 * RES, an = Math.min(W * 0.86, anchoForjado(nombre, al)), hh = 15 * RES, X = m + W / 2 - an / 2 - 11 * RES, w2 = an + 22 * RES, Y = m + H2 - hh * 0.72; g.fillStyle = '#0a0908'; g.fillRect(X, Y, w2, hh); { const gr = g.createLinearGradient(0, Y, 0, Y + hh); gr.addColorStop(0, '#6d6863'); gr.addColorStop(0.16, '#2a2725'); gr.addColorStop(0.84, '#191715'); gr.addColorStop(1, '#58534f'); g.fillStyle = gr; g.fillRect(X + RES, Y + RES, w2 - 2 * RES, hh - 2 * RES); g.fillStyle = '#0e0c0b'; g.fillRect(X + 2.2 * RES, Y + 2.2 * RES, w2 - 4.4 * RES, hh - 4.4 * RES); } c = sombraDe(b, 6 * RES, 0.6, RES); const q = c.getContext('2d')!, kp = Math.max(0.4, al / 11) * Math.min(1, W * 0.86 / Math.max(1, anchoForjado(nombre, al))), t = lienzoForjado(nombre, 'oro' as any, 'grande', kp).c; q.drawImage(t, Math.round(m + W / 2 - t.width / 2), Math.round(Y + hh / 2 - t.height / 2)); marcosM.set(k, c); if (marcosM.size > 4) marcosM.delete(marcosM.keys().next().value!); }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, Math.round(x * RES) - m, Math.round(y * RES) - m); ctx.restore();
}
/** Detrás de un texto suelto: una penumbra ovalada que se va sola en vez de una caja negra (puntos lógicos). */
export function penumbra(x: number, y: number, w: number, h: number, a = 0.72) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.6, `rgba(0,0,0,${a * 0.72})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(x + w * 0.42, y + h / 2); ctx.scale(w * 0.66 + h * 0.3, h * 0.92); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); }
/** Un renglón de leer con su canto oscuro. */
function leer(s: string, x: number, y: number, tam: number, color: string, max: number) { ctx.save(); ctx.font = `${tam}px Alegreya, Georgia, serif`;
  { const w = ctx.measureText(s).width; if (w > max) { const c = s.split(' · ')[0]; if (c !== s && ctx.measureText(c).width <= max && w > max * 1.12) s = c; else { tam = Math.max(tam * 0.8, tam * max / w); ctx.font = `${tam}px Alegreya, Georgia, serif`; } } } ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = tam * 0.2; ctx.strokeStyle = 'rgba(0,0,0,.72)'; ctx.strokeText(s, x, y, max); ctx.fillStyle = color; ctx.fillText(s, x, y, max); ctx.restore(); }
/** Un subtítulo: los renglones con su base en `yb`, centrados, y arriba quién habla (puntos lógicos). */
export function subtitulo(quien: string, ls: string[], cx: number, yb: number, tam: number, color: string, a: number) {
  if (a <= 0.01 || !ls.length) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `italic ${tam}px Alegreya, Georgia, serif`; const lh = tam * 1.28, w = Math.max(...ls.map((l) => ctx.measureText(l).width)), h = ls.length * lh + (quien ? tam * 1.5 : 0); { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.74)'); g.addColorStop(0.58, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(cx, yb - h * 0.46); ctx.scale(w * 0.72 + tam * 2, h * 0.86 + tam * 0.6); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = tam * 0.2; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ls.forEach((l, i) => { const y = yb - (ls.length - 1 - i) * lh; ctx.strokeText(l, cx, y); ctx.fillStyle = color; ctx.fillText(l, cx, y); });
  if (quien) tituloForjado(quien, cx, yb - ls.length * lh - tam * 0.75, tam * 0.72, 400, 'brasa', true); ctx.restore();
}
let rombo: HTMLCanvasElement | null = null;
/** El rombo de oro del remate del dintel, sin su piedra (la viñeta de los títulos). */
function romboOro(): HTMLCanvasElement { if (rombo) return rombo; const [c, g] = lienzo(72, 48); tramo(g, 'dintel', 14, 0, 72, 48, 0, 0, 72, 48); const im2 = g.getImageData(0, 0, 72, 48), z = im2.data; for (let i = 0; i < z.length; i += 4) { const R = z[i], B = z[i + 2], lu = (R + z[i + 1] + B) / 3, m = cl((R - B - 14) / 34) * cl((lu - 30) / 50); z[i] = Math.min(255, R * 1.25); z[i + 1] = Math.min(255, z[i + 1] * 1.18); z[i + 3] = 255 * m; } g.putImageData(im2, 0, 0); return rombo = sombraDe(c, 3, 0.8, 1); }
/** El rastreo de la misión: sin caja, solo una penumbra que se va, el rombo de oro del dintel y el nombre forjado. (x, y, w) en puntos lógicos, `k` el tamaño. */
export function misionPintada(x: number, y: number, w: number, k: number, nombre: string, objetivo: string, vuelve: boolean, paso: string | null): number {
  const h = (paso ? 58 : 42) * k; ctx.save(); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.66)'); g.addColorStop(0.55, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.translate(x + w * 0.30, y + h * 0.5); ctx.scale(w * 0.72, h * 0.86); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); suave(ctx); { const e = 17 * k * RES / 48; ctx.drawImage(romboOro(), x * RES, (y - 2 * k) * RES, 72 * e, 48 * e); } ctx.restore();
  tituloForjado(nombre, x + 30 * k, y, 12.5 * k, w - 32 * k, 'oro'); leer(objetivo, x + 4 * k, y + 32 * k, Math.round(13 * k), vuelve ? '#a8e08c' : '#e4d6b2', w - 8 * k); if (paso) leer(paso, x + 4 * k, y + 49 * k, Math.round(12.5 * k), '#a9bed0', w - 8 * k); return h;
}
// ------------------------------------------------------------------ los frascos
const tenidos = new Map<string, HTMLCanvasElement>();
/** El frasco en su cuna con el líquido de su color y a la altura de lo que queda (n de 4). */
export function frascoPintado(col: string | null, n: number, e: number): HTMLCanvasElement {
  const k = `${col}|${n}|${e.toFixed(3)}`; let c = tenidos.get(k); if (c) return c; const p = M!.frasco, l = M!.liquido, [cv, g] = lienzo(p.w * e, p.h * e); tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e);
  if (col && n > 0) {
    const [ax, ay] = p.ancla!, [lx, ly] = l.ancla!, w = l.w * e, h = l.h * e, rr = 66 * 0.62 * e, X = ax * e, Y = ay * e, sup = Y + rr * (0.95 - 1.42 * Math.min(1, n / 4)), [q2, u2] = lienzo(p.w * e, p.h * e);
    // la esfera de líquido: su color hondo al canto, encendido al medio, y la lámina de arriba
    u2.save(); u2.beginPath(); u2.arc(X, Y, rr * 0.985, 0, Math.PI * 2); u2.clip(); u2.beginPath(); u2.rect(0, sup, p.w * e, p.h * e); u2.clip(); const gr = u2.createRadialGradient(X, Y + rr * 0.25, rr * 0.05, X, Y, rr); gr.addColorStop(0, aclara(col, 0.42)); gr.addColorStop(0.42, col); gr.addColorStop(1, oscurece(col, 0.72)); u2.fillStyle = gr; u2.fillRect(0, 0, p.w * e, p.h * e); u2.globalCompositeOperation = 'overlay'; u2.globalAlpha = 0.85; u2.drawImage(...pedazo('liquido', X - lx * e, Y - ly * e + (sup - (Y - rr * 0.36)), w, h * 1.5)); u2.restore();
    const an = Math.sqrt(Math.max(0, rr * rr - (sup - Y) * (sup - Y))) * 0.97; if (an > 1) { u2.fillStyle = aclara(col, 0.24); u2.beginPath(); u2.ellipse(X, sup, an, Math.max(1, an * 0.16), 0, 0, Math.PI * 2); u2.fill(); u2.strokeStyle = aclara(col, 0.62); u2.lineWidth = Math.max(0.8, e * 2); u2.beginPath(); u2.ellipse(X, sup, an, Math.max(1, an * 0.16), 0, 0, Math.PI); u2.stroke(); }
    g.globalAlpha = 0.94; g.drawImage(q2, 0, 0); g.globalAlpha = 1;
    // el vidrio por delante: el brillo de la pintura vuelve encima, y la cuna
    g.save(); g.beginPath(); g.arc(X, Y, rr, 0, Math.PI * 2); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.75; tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e); g.restore(); g.save(); g.beginPath(); g.rect(0, Y + rr * 0.9, p.w * e, p.h * e); g.clip(); tramo(g, 'frasco', 0, 0, p.w, p.h, 0, 0, p.w * e, p.h * e); g.restore();
  }
  if (tenidos.size > 80) tenidos.clear(); tenidos.set(k, cv); return cv;
}
const pedazo = (id: string, x: number, y: number, w: number, h: number): [CanvasImageSource, number, number, number, number, number, number, number, number] => { const p = M![id]; return [im!, p.x, p.y, p.w, p.h, x, y, w, h]; };
export const numColor = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const aclara = (c: string, k: number) => `rgb(${numColor(c).map((v) => Math.round(v + (255 - v) * k)).join(',')})`, oscurece = (c: string, k: number) => `rgb(${numColor(c).map((v) => Math.round(v * (1 - k))).join(',')})`;

// ------------------------------------------------------------------ el dintel de la experiencia (PC y táctil)
export interface Dintel { w: number; h: number; piedra: HTMLCanvasElement; /** El grabado encendido, con h / 2 de aire arriba y abajo. */ oro: HTMLCanvasElement }
const dinteles = new Map<string, Dintel>();
/** El dintel de piedra a la medida (dos remates y el trenzado de rombos repetido) y su grabado al rojo: solo los filetes y los rombos se encienden, con su halo. */
export function dintelDe(w: number, h: number): Dintel {
  w = Math.max(40, Math.round(w)); h = Math.max(4, Math.round(h)); const cla = `${w}x${h}`; let r = dinteles.get(cla); if (r) return r; const D = M!.dintel, an = Math.ceil(w * D.h / h), [li, q] = lienzo(an, D.h);
  tramo(q, 'dintel', 0, 0, 100, D.h, 0, 0, 100, D.h); for (let x = 100; x < an - 100; x += 170) { const m = Math.min(170, an - 100 - x); tramo(q, 'dintel', 176, 0, m, D.h, x, 0, m, D.h); } tramo(q, 'dintel', D.w - 100, 0, 100, D.h, an - 100, 0, 100, D.h);
  const [piedra, qp] = lienzo(w, h); { const [m1, g1] = lienzo(an / 2, D.h / 2), peq = h < D.h * 0.6; if (peq) g1.drawImage(li, 0, 0, m1.width, m1.height); qp.drawImage(peq ? m1 : li, 0, 0, w, h); }
  const im2 = q.getImageData(0, 0, an, D.h), z = im2.data; for (let y = 0; y < D.h; y++) for (let x = 0; x < an; x++) { const i = (y * an + x) * 4, R = z[i], B = z[i + 2], lu = (R + z[i + 1] + B) / 3, m = cl((R - B - 16) / 40) * cl((lu - 34) / 60) * (y > 3 && y < 45 ? 1 : 0); z[i] = 255; z[i + 1] = 120 + 112 * m; z[i + 2] = 34 + 120 * m * m; z[i + 3] = 255 * Math.pow(m, 0.7); } q.putImageData(im2, 0, 0);
  const [oro, o] = lienzo(w, h * 2), [ch, c1] = lienzo(w / 5, 8); c1.drawImage(li, 0, 2, ch.width, 4); o.globalAlpha = 0.5; for (const [ox, oy] of [[0, 0], [-2, 0], [2, 0], [0, -3], [0, 3]]) o.drawImage(ch, ox * h / 20, oy * h / 20, w, h * 2); o.globalAlpha = 1; o.globalCompositeOperation = 'source-in'; o.fillStyle = 'rgba(255,92,20,.62)'; o.fillRect(0, 0, w, h * 2); o.globalCompositeOperation = 'source-over'; for (let i = 0; i < 2; i++) o.drawImage(li, 0, h / 2, w, h);
  r = { w, h, piedra, oro }; if (dinteles.size > 6) dinteles.clear(); dinteles.set(cla, r); return r;
}
/** La experiencia sobre el dintel puesto en (x, y): se enciende hasta `f` (0 a 1), con su chispa en la punta y una ola de calor. `hueco`: el rosetón que va por delante. */
export function oroVivo(D: Dintel, x: number, y: number, f: number, t: number, subio: number, hueco?: [number, number, number]) {
  const { w, h } = D, px = x + h * 1.2 + (w - h * 2.4) * f; ctx.save(); if (hueco) { ctx.beginPath(); ctx.rect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.arc(hueco[0], hueco[1], hueco[2], 0, Math.PI * 2, true); ctx.clip('evenodd'); }
  ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.beginPath(); ctx.rect(x - h, y - h, px - x + h, h * 3); ctx.clip(); ctx.globalAlpha = 0.80 + 0.12 * Math.sin(t * 1.7); ctx.drawImage(D.oro, x, y - h / 2);
  { const o = x + (((t * 0.11) % 1.4) - 0.2) * w, a = h * 4.5, q = ctx.createLinearGradient(o - a, 0, o + a, 0); q.addColorStop(0, 'rgba(255,190,110,0)'); q.addColorStop(0.5, 'rgba(255,190,110,.30)'); q.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = q; ctx.fillRect(o - a, y + h * 0.25, a * 2, h * 0.5); } ctx.restore();
  if (f < 0.999) { brillo(px, y + h / 2, h, '255,150,50', 0.9 + 0.1 * Math.sin(t * 6)); ctx.fillStyle = 'rgba(255,244,214,.95)'; ctx.fillRect(Math.round(px) - 1, y + h * 0.25, Math.max(1, Math.round(h * 0.1)), h * 0.5); }
  if (subio > 0) { ctx.fillStyle = `rgba(255,170,70,${0.6 * subio})`; ctx.fillRect(x, y + h * 0.15, w, h * 0.7); } ctx.restore();
}
/** La experiencia que se ve: corre detrás de la de verdad (y salta sola al subir de nivel). */
let xpVista = -1; export function xpSuave(f: number, dt: number): number { if (xpVista < 0 || Math.abs(f - xpVista) > 0.5) xpVista = f; xpVista += (f - xpVista) * Math.min(1, dt * 3); return xpVista; }
/** El nivel en el centro del rosetón: su chapa de hierro y la cifra forjada. */
export function chapaNivel(cx: number, cy: number, r: number, nivel: number, subio: number, alto: number) {
  const gr = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); gr.addColorStop(0, '#2c2220'); gr.addColorStop(1, '#0b0807'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); const w = Math.max(1, r * 0.13); ctx.strokeStyle = '#0a0706'; ctx.lineWidth = w * 2; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = '#8f8a86'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 0.95, Math.PI * 1.75); ctx.stroke(); ctx.strokeStyle = '#4b4745'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI * 1.75, Math.PI * 2.95); ctx.stroke();
  if (subio > 0) brillo(cx, cy, r * 4, '255,200,110', 0.9 * subio); cifraForjada(String(nivel), cx, cy, nivel > 99 ? alto * 0.72 : alto);
}
let brasas: { x: number; y: number; vx: number; vy: number; t: number; v: number; s: number }[] = [], tBr = 0;
/** Las brasas que suelta la Marca. (cx, cy, r) el rosetón, k la escala. */
export function brasasMarca(cx: number, cy: number, r: number, k: number, P: { dt: number; brasa: number; muerto: number; subio: number; jefe: number }) {
  tBr += P.dt * (1.2 + 5 * P.brasa * (1 - P.muerto) + 14 * P.subio + 6 * P.jefe); while (tBr > 1) { tBr--; if (brasas.length < 60) { const a = Math.random() * 6.283; brasas.push({ x: cx + Math.cos(a) * r * 0.7 * Math.random(), y: cy + Math.sin(a) * r * 0.5, vx: (Math.random() - 0.5) * 14 * k, vy: -(16 + Math.random() * 30) * k, t: 0, v: 0.8 + Math.random() * 1.3, s: (0.8 + Math.random() * 1.2) * k }); } }
  ctx.globalCompositeOperation = 'lighter'; brasas = brasas.filter((b) => { b.t += P.dt; b.x += (b.vx + Math.sin(b.t * 5 + b.v * 9) * 9 * k) * P.dt; b.y += b.vy * P.dt; const q = b.t / b.v; if (q >= 1) return false; ctx.fillStyle = `rgba(255,${Math.round(190 - 130 * q)},${Math.round(90 - 80 * q)},${(1 - q) * 0.9})`; ctx.fillRect(b.x, b.y, Math.max(1, b.s), Math.max(1, b.s)); return true; }); ctx.globalCompositeOperation = 'source-over';
}

// ------------------------------------------------------------------ los signos de las placas, grabados en latón
const SIGNO: Record<string, (g: C2, s: number) => void> = {
  pers: (g, s) => { g.beginPath(); g.arc(0, -s * 0.42, s * 0.34, 0, 7); g.fill(); g.beginPath(); g.moveTo(-s * 0.78, s * 0.86); g.quadraticCurveTo(-s * 0.7, s * 0.02, 0, s * 0.02); g.quadraticCurveTo(s * 0.7, s * 0.02, s * 0.78, s * 0.86); g.fill(); },
  inv: (g, s) => { g.beginPath(); g.moveTo(-s * 0.72, -s * 0.18); g.lineTo(s * 0.72, -s * 0.18); g.lineTo(s * 0.84, s * 0.86); g.lineTo(-s * 0.84, s * 0.86); g.closePath(); g.fill(); g.lineWidth = s * 0.2; g.beginPath(); g.arc(0, -s * 0.22, s * 0.42, Math.PI, 0); g.stroke(); },
  habs: (g, s) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 4 === 0 ? s : i % 2 === 0 ? s * 0.62 : s * 0.24; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  mapa: (g, s) => { g.beginPath(); g.moveTo(-s * 0.9, -s * 0.5); g.lineTo(-s * 0.3, -s * 0.78); g.lineTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.9, -s * 0.78); g.lineTo(s * 0.9, s * 0.52); g.lineTo(s * 0.3, s * 0.8); g.lineTo(-s * 0.3, s * 0.52); g.lineTo(-s * 0.9, s * 0.8); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(-s * 0.3, -s * 0.7); g.lineTo(-s * 0.3, s * 0.52); g.moveTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.3, s * 0.74); g.stroke(); g.globalCompositeOperation = 'source-over'; },
  menu: (g, s) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (const [q, r] of [[-0.25, 0.66], [-0.15, 0.98], [0.15, 0.98], [0.25, 0.66]]) g.lineTo(Math.cos(a + q) * s * r, Math.sin(a + q) * s * r); } g.closePath(); g.moveTo(s * 0.30, 0); g.arc(0, 0, s * 0.30, 0, Math.PI * 2, true); g.fill('evenodd'); },
  escudo: (g, s) => { g.beginPath(); g.moveTo(0, -s * 0.92); g.quadraticCurveTo(s * 0.5, -s * 0.62, s * 0.76, -s * 0.66); g.quadraticCurveTo(s * 0.82, s * 0.36, 0, s * 0.94); g.quadraticCurveTo(-s * 0.82, s * 0.36, -s * 0.76, -s * 0.66); g.quadraticCurveTo(-s * 0.5, -s * 0.62, 0, -s * 0.92); g.fill(); },
  espada: (g, s) => { g.save(); g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -s * 1.08); g.lineTo(s * 0.15, -s * 0.84); g.lineTo(s * 0.13, s * 0.3); g.lineTo(s * 0.44, s * 0.3); g.lineTo(s * 0.44, s * 0.46); g.lineTo(s * 0.12, s * 0.46); g.lineTo(s * 0.12, s * 0.92); g.lineTo(-s * 0.12, s * 0.92); g.lineTo(-s * 0.12, s * 0.46); g.lineTo(-s * 0.44, s * 0.46); g.lineTo(-s * 0.44, s * 0.3); g.lineTo(-s * 0.13, s * 0.3); g.lineTo(-s * 0.15, -s * 0.84); g.closePath(); g.fill(); g.restore(); },
  correr: (g, s) => { g.lineWidth = s * 0.26; g.lineJoin = 'miter'; for (const d of [-0.5, 0.28]) { g.beginPath(); g.moveTo(s * (d - 0.2), -s * 0.66); g.lineTo(s * (d + 0.42), 0); g.lineTo(s * (d - 0.2), s * 0.66); g.stroke(); } },
  caminar: (g, s) => { g.lineWidth = s * 0.26; g.beginPath(); g.moveTo(-s * 0.28, -s * 0.66); g.lineTo(s * 0.34, 0); g.lineTo(-s * 0.28, s * 0.66); g.stroke(); },
  registro: (g, s) => { g.beginPath(); g.rect(-s * 0.66, -s * 0.82, s * 1.32, s * 1.64); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.14; for (const y of [-0.42, -0.08, 0.26]) { g.beginPath(); g.moveTo(-s * 0.4, s * y); g.lineTo(s * (y > 0.2 ? 0.12 : 0.4), s * y); g.stroke(); } g.globalCompositeOperation = 'source-over'; },
  libro: (g, s) => { g.beginPath(); g.moveTo(0, -s * 0.56); g.quadraticCurveTo(-s * 0.46, -s * 0.9, -s * 0.96, -s * 0.66); g.lineTo(-s * 0.96, s * 0.62); g.quadraticCurveTo(-s * 0.46, s * 0.4, 0, s * 0.74); g.quadraticCurveTo(s * 0.46, s * 0.4, s * 0.96, s * 0.62); g.lineTo(s * 0.96, -s * 0.66); g.quadraticCurveTo(s * 0.46, -s * 0.9, 0, -s * 0.56); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 0.12; g.beginPath(); g.moveTo(0, -s * 0.5); g.lineTo(0, s * 0.7); g.stroke(); g.globalCompositeOperation = 'source-over'; },
  armas: (g, s) => { for (const m of [-1, 1]) { g.save(); g.scale(m, 1); g.rotate(Math.PI / 4.4); g.beginPath(); g.moveTo(0, -s * 1.1); g.lineTo(s * 0.12, -s * 0.9); g.lineTo(s * 0.10, s * 0.36); g.lineTo(s * 0.34, s * 0.36); g.lineTo(s * 0.34, s * 0.5); g.lineTo(s * 0.10, s * 0.5); g.lineTo(s * 0.10, s * 0.94); g.lineTo(-s * 0.10, s * 0.94); g.lineTo(-s * 0.10, s * 0.5); g.lineTo(-s * 0.34, s * 0.5); g.lineTo(-s * 0.34, s * 0.36); g.lineTo(-s * 0.10, s * 0.36); g.lineTo(-s * 0.12, -s * 0.9); g.closePath(); g.fill(); g.restore(); } },
  mas: (g, s) => { for (const d of [-0.62, 0, 0.62]) { g.beginPath(); g.arc(s * d, 0, s * 0.19, 0, 7); g.fill(); } },
};
const signos = new Map<string, HTMLCanvasElement>();
/** Un signo de latón con su filo de luz arriba y su sombra, de radio s. `tono`: apagado (hierro), latón o encendido. */
export function signo(id: string, s: number, tono: 0 | 1 | 2 = 1): HTMLCanvasElement {
  const k = `${id}|${s.toFixed(1)}|${tono}`; let c = signos.get(k); if (c) return c; const w = Math.ceil(s * 2.5), [m, g] = lienzo(w, w); g.translate(w / 2, w / 2); g.fillStyle = g.strokeStyle = '#fff'; (SIGNO[id] ?? SIGNO.menu)(g, s);
  const tin = (a: string, b: string): HTMLCanvasElement => { const [t, u] = lienzo(w, w), gr = u.createLinearGradient(0, w * 0.1, 0, w * 0.9); gr.addColorStop(0, a); gr.addColorStop(1, b); u.drawImage(m, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = gr; u.fillRect(0, 0, w, w); return t; }, P = [['#8b8a88', '#4c4b4c', '#c2c2c2'], ['#d9b369', '#7c5524', '#ffeab4'], ['#ffdf94', '#d07a28', '#fffbe0']][tono], q = Math.max(0.6, s * 0.09);
  const [o, u] = lienzo(w, w); u.globalAlpha = 0.8; u.drawImage(tin('#000', '#000'), q * 1.3, q * 1.6); u.globalAlpha = 1; u.drawImage(tin('#120b05', '#120b05'), q, q); u.drawImage(tin(P[2], P[2]), -q * 0.7, -q * 0.7); u.drawImage(tin(P[0], P[1]), 0, 0); signos.set(k, o); if (signos.size > 120) signos.delete(signos.keys().next().value!); return o;
}
const negros = new Map<HTMLCanvasElement, HTMLCanvasElement>();
export function negro(c: HTMLCanvasElement): HTMLCanvasElement { let n = negros.get(c); if (n) return n; const [q, g] = lienzo(c.width, c.height); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, q.width, q.height); if (negros.size > 6) negros.clear(); negros.set(c, q); return q; }

// ------------------------------------------------------------------ la vida de los de enfrente
let vetaS: HTMLCanvasElement | null = null;
/** Vetas de sangre que corren (teselan a lo ancho). */
function vetasSangre(): HTMLCanvasElement {
  if (vetaS) return vetaS; const w = 256, h = 32, [c, g] = lienzo(w, h), im2 = g.createImageData(w, h), hs = (x: number, y: number) => { const v = Math.sin((((x % 32) + 32) % 32) * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, ru = (x: number, y: number) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hs(a, b) * (1 - p) + hs(a + 1, b) * p) * (1 - q) + (hs(a, b + 1) * (1 - p) + hs(a + 1, b + 1) * p) * q; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = ru(x / 8, y / 9) * 0.6 + ru(x / 8 + 9, y / 4 + 5) * 0.4, v = Math.pow(1 - Math.abs(2 * n - 1), 6), i = (y * w + x) * 4; im2.data[i] = 255; im2.data[i + 1] = 60 + 90 * v; im2.data[i + 2] = 40 + 60 * v; im2.data[i + 3] = 235 * v; } g.putImageData(im2, 0, 0); return vetaS = c;
}
/** El canal de sangre: hondo, con vetas que corren, el tramo recién quitado en pálido y el canto vivo (puntos del aparato). */
export function canalSangre(x: number, y: number, w: number, h: number, k: number, tras: number, t: number, bajo = 0) {
  ctx.fillStyle = '#070304'; ctx.fillRect(x, y, w, h); { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.4, 'rgba(40,8,8,.6)'); g.addColorStop(1, 'rgba(70,20,16,.55)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); } const n = w * k; if (tras > k) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff0d8'); g.addColorStop(1, '#a8744c'); ctx.fillStyle = g; ctx.fillRect(x + n, y, w * (tras - k), h); }
  if (n > 0.5) { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgb(${222 + 30 * bajo},${46 + 40 * bajo},34)`); g.addColorStop(0.35, `rgb(${172 + 50 * bajo},${14 + 20 * bajo},16)`); g.addColorStop(1, '#3c0508'); ctx.fillStyle = g; ctx.fillRect(x, y, n, h); const V = vetasSangre(), e = h / V.height * 1.5, W = V.width * e; ctx.save(); ctx.beginPath(); ctx.rect(x, y, n, h); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; for (const [vel, dy, a] of [[9, 0, 0.42], [-6, 0.35, 0.28]]) { ctx.globalAlpha = a; const o = ((t * vel * e) % W + W) % W; for (let q = x - o; q < x + n; q += W) ctx.drawImage(V, q, y - h * dy, W, V.height * e); } ctx.restore(); ctx.fillStyle = 'rgba(255,214,196,.55)'; ctx.fillRect(x, y, n, Math.max(1, h * 0.09)); if (k < 0.999) { brillo(x + n, y + h / 2, h * 1.1, '255,90,60', 0.75); ctx.fillStyle = 'rgba(255,226,206,.95)'; ctx.fillRect(x + n - Math.max(1, h * 0.08), y, Math.max(1.5, h * 0.12), h); } }
}
const marcosJ = new Map<string, HTMLCanvasElement>();
/** La barra del jefe: su nombre forjado y un canal de sangre en hierro con púas en las puntas. (cx, y) el medio de arriba, w el ancho, `a` la opacidad, `abre` 0 a 1 cómo se despliega. */
export function barraJefePintada(cx: number, y: number, w: number, k: number, nombre: string, vida: number, tras: number, t: number, abre: number, a: number) {
  const al = 15 * k, h = 20 * k, b = 7 * k, yB = y + al * 1.5, W = w * abre; ctx.globalAlpha = a; { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(0.6, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(cx, y + al * 1.5); ctx.scale(w * 0.62, al * 2.5); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); }
  if (W > 40 * k) { canalSangre(cx - W / 2 + b, yB + b * 0.8, W - 2 * b, h - b * 1.6, vida, tras, t, vida < 0.25 ? 0.5 + 0.5 * Math.sin(t * 9) : 0); ctx.fillStyle = 'rgba(0,0,0,.62)'; for (const q of [0.25, 0.5, 0.75]) ctx.fillRect(Math.round(cx - W / 2 + b + (W - 2 * b) * q), yB + b * 0.8, Math.max(1, k * 1.4), h - b * 1.6);
    const key = `${Math.round(W)}|${Math.round(h)}`; let c = marcosJ.get(key); if (!c) { const m = Math.ceil(26 * k), [z, g] = lienzo(W + m * 2, h + m * 2); nueve(g, 'marco', m, m, W, h, 40, b * 1.15 / 40); for (const s of [-1, 1]) { g.save(); g.translate(m + (s < 0 ? 1 : W - 1), m + h / 2); g.rotate(s * Math.PI / 2); pz(g, 'pua', 0, 0, 24 * k / 98); g.restore(); } c = sombraDe(z, 5 * k, 0.65, k); if (marcosJ.size > 24) marcosJ.clear(); marcosJ.set(key, c); } const m = Math.ceil(26 * k); ctx.drawImage(c, Math.round(cx - W / 2 - m), Math.round(yB - m)); }
  ctx.globalAlpha = a * cl((abre - 0.35) / 0.4); let q = al; const an = anchoForjado(nombre, q); if (an > w * 0.96) q *= w * 0.96 / an; cifraForjada(nombre, cx, y + al * 0.55, q, 'oro'); ctx.globalAlpha = 1;
}
/** La plaquita del enemigo que señalas: su nombre en el color de su rango y un hilo de sangre (puntos lógicos). Devuelve el alto. */
export function placaEnemigo(x: number, y: number, w: number, nombre: string, color: string, vida: number, t: number) {
  penumbra(x + w * 0.05, y - 2, w * 0.9, 34, 0.7); ctx.save(); ctx.font = '700 14.5px Alegreya, Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.82)'; ctx.strokeText(nombre, x + w / 2, y + 14, w); ctx.fillStyle = color; ctx.fillText(nombre, x + w / 2, y + 14, w);
  ctx.setTransform(1, 0, 0, 1, 0, 0); suave(ctx); const X = (x + 12) * RES, Y = (y + 20) * RES, W = (w - 24) * RES, h = 7 * RES; ctx.fillStyle = '#0a0706'; ctx.fillRect(X - 2 * RES, Y - 2 * RES, W + 4 * RES, h + 4 * RES); { const g = ctx.createLinearGradient(0, Y - 2 * RES, 0, Y + h + 2 * RES); g.addColorStop(0, '#8d8780'); g.addColorStop(0.3, '#3a3634'); g.addColorStop(1, '#6d6761'); ctx.strokeStyle = g; ctx.lineWidth = Math.max(1, RES); ctx.strokeRect(X - 1.2 * RES, Y - 1.2 * RES, W + 2.4 * RES, h + 2.4 * RES); } canalSangre(X, Y, W, h, vida, vida, t); ctx.restore();
}
// ------------------------------------------------------------------ las piezas sueltas a su escala (el dedo)
export interface Sello { c: HTMLCanvasElement; ax: number; ay: number }
const sellos = new Map<string, Sello>();
/** Una pieza pintada a su escala con su sombra, guardada (en el teléfono achicar la lámina en cada cuadro cuesta). */
export function sello(id: string, e: number, dif = 0, giro = 0): Sello {
  const k = `${id}|${e.toFixed(3)}|${dif.toFixed(1)}|${giro}`; let s = sellos.get(k); if (s) return s; const p = M![id], m = Math.ceil(dif * 1.6) + 2, [ax, ay] = p.ancla ?? [p.w / 2, p.h / 2], R = giro ? Math.ceil(Math.hypot(p.w, p.h) * e) : 0;
  const [c, g] = giro ? lienzo(R * 2 + m * 2, R * 2 + m * 2) : lienzo(p.w * e + m * 2, p.h * e + m * 2), X = giro ? R + m : ax * e + m, Y = giro ? R + m : ay * e + m; g.translate(X, Y); g.rotate(giro); pz(g, id, 0, 0, e); s = { c: dif ? sombraDe(c, dif, 0.62, dif * 0.15) : c, ax: X, ay: Y }; if (sellos.size > 60) sellos.delete(sellos.keys().next().value!); sellos.set(k, s); return s;
}
export const ponSello = (s: Sello, x: number, y: number) => ctx.drawImage(s.c, Math.round(x - s.ax), Math.round(y - s.ay));
/** El aro de hierro del minimapa redondo (centro y radio de lo que se ve, en puntos lógicos). */
export function aroMinimapa(cx: number, cy: number, R: number) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); suave(ctx); ponSello(sello('aro', R * RES / 113, 4 * RES), cx * RES, cy * RES); ctx.restore(); }
