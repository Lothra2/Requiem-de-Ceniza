// Los números del golpe, vivos (24 dic 2026). Rick: "cómo se muestran los puntos de golpe, hit points o cómo se llame, también puedes mejorarlo". Las cifras ya eran de hierro
// forjado, pero todas salían iguales: subían, se corrían un poco y se apagaban. Ahora cada número cuenta el golpe que lo sacó:
//  - sale despedido hacia donde fue el golpe, entra de un porrazo (nace grande y blanco, se asienta), hace su arco y cae;
//  - mide según cuánta vida se llevó: un rasguño es chico, el que se lleva media vida se ve de lejos;
//  - cada elemento tiene su materia: el fuego echa brasas, el frío cría escarcha y carámbanos, el rayo tiembla y salta, el veneno y la sangre gotean, la sombra humea, la luz abre un haz;
//  - el crítico va al rojo blanco, con un tajo de luz detrás y chispas;
//  - el que mata se parte en dos: una raya blanca lo cruza y las dos mitades caen.
// Todo sale de la hora del número y de su propio dado: no guarda nada, no lee el lienzo, y son unos pocos drawImage. `__numerosViejos` vuelve a los de antes.
import type { Numero } from '../juego/mundo';
import { lienzoForjado } from '../ui/letra_forjada';
import { hudPintado } from '../ui/hud_piezas';

type C3 = [number, number, number];
const G = globalThis as any;
export const numerosVivos = () => hudPintado() && !G.__numerosPixel && !G.__numerosViejos;

// ------------------------------------------------------------------ las cifras
/** El color de cada elemento (el tono de la letra) y el de su resplandor. */
const TONO: Record<string, { t: 'brasa' | 'hueso' | 'sangre' | C3; h: C3 }> = {
  fisico: { t: 'hueso', h: [255, 214, 150] }, fuego: { t: [255, 138, 40], h: [255, 110, 24] }, frio: { t: [150, 214, 255], h: [96, 176, 255] }, rayo: { t: [222, 226, 255], h: [140, 150, 255] },
  veneno: { t: [150, 226, 84], h: [110, 200, 50] }, sombra: { t: [186, 128, 240], h: [128, 60, 210] }, luz: { t: [255, 236, 170], h: [255, 226, 140] }, sangre: { t: 'sangre', h: [230, 30, 20] },
};
/** Los colores con que salen las cifras (para tenerlas forjadas de antes, ui/letras_previas.ts). */
export const TONOS_NUMERO: ('brasa' | 'hueso' | 'sangre' | C3)[] = ['brasa', ...Object.values(TONO).map((x) => x.t)];
const azar = (s: number) => { const v = Math.sin(s * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
let sigSem = 1; const semilla = new WeakMap<object, number>();
const semDe = (n: object) => { let v = semilla.get(n); if (v === undefined) { v = (sigSem = (sigSem * 16807) % 2147483647) % 9973; semilla.set(n, v); } return v; };
const kp = (alto: number) => Math.max(0.5, Math.round((alto / 11) * 4) / 4); // (once puntos mide la cifra: a cuartos de punto, para no armar una distinta por cuadro)
/** La silueta blanca de unas cifras (el golpe de luz con que nacen y el filo del corte). */
const blancas = new Map<string, HTMLCanvasElement>();
function blanca(txt: string, k: number, src: HTMLCanvasElement): HTMLCanvasElement {
  const q = txt + '|' + k; let c = blancas.get(q); if (c) return c; c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d')!; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  if (blancas.size > 90) { const v = blancas.keys().next().value!; blancas.delete(v); } blancas.set(q, c); return c;
}
/** Una mancha de luz (o de humo) redonda, hecha una vez por color. */
const manchas = new Map<string, HTMLCanvasElement>();
function mancha(c: C3, dura = 0): HTMLCanvasElement {
  const k = c.join() + '|' + dura; let m = manchas.get(k); if (m) return m; m = document.createElement('canvas'); m.width = m.height = 64; const g = m.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32), q = c.join(); r.addColorStop(0, `rgba(${q},1)`); r.addColorStop(0.35 + dura * 0.3, `rgba(${q},${0.42 + dura * 0.3})`); r.addColorStop(1, `rgba(${q},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); manchas.set(k, m); return m;
}
/** El tajo de luz de detrás del crítico: una lente fina, blanca en el medio. */
let tajo: HTMLCanvasElement | null = null;
function lente(): HTMLCanvasElement {
  if (tajo) return tajo; const c = document.createElement('canvas'); c.width = 256; c.height = 40; const g = c.getContext('2d')!, im = g.createImageData(256, 40), d = im.data;
  for (let y = 0; y < 40; y++) for (let x = 0; x < 256; x++) { const u = (x - 128) / 128, an = Math.pow(Math.max(0, 1 - u * u), 1.6), v = Math.abs(y - 20) / (1 + 17 * an), a = Math.pow(Math.max(0, 1 - v), 2.2) * Math.pow(1 - Math.abs(u), 0.5), nu = Math.pow(Math.max(0, 1 - v * 3), 1.5), i = (y * 256 + x) * 4; d[i] = 255; d[i + 1] = 120 + 135 * nu; d[i + 2] = 40 + 190 * nu; d[i + 3] = 255 * Math.min(1, a); }
  g.putImageData(im, 0, 0); return (tajo = c);
}

// ------------------------------------------------------------------ cómo se mueve
export interface Pose { x: number; y: number; k: number; a: number; giro: number; blanco: number }
/** Dónde va un número a los t segundos: el porrazo, el arco hacia donde fue el golpe y la caída (en puntos del mundo, desde donde pegó). */
export function vueloNumero(t: number, sem: number, dx: number, critico: boolean, mata: boolean): Pose {
  const l = Math.abs(dx) > 0.12 ? Math.sign(dx) : azar(sem) < 0.5 ? -1 : 1, v = 0.75 + 0.5 * azar(sem + 3), q = 1 - Math.exp(-5.2 * t);
  const x = l * (critico ? 15 : 24) * v * q + l * 7 * t, sube = critico ? 34 : 24 + 8 * azar(sem + 7), y = -sube * (1 - Math.pow(1 - Math.min(1, t / 0.34), 2.4)) + (t > 0.42 && !mata ? Math.pow(t - 0.42, 2) * (critico ? 14 : 44) : 0);
  // el porrazo: de más grande a su tamaño, con un rebote chico
  const p = critico ? 0.16 : 0.12, k = t < p ? 1 + (critico ? 0.85 : 0.7) * Math.pow(1 - t / p, 1.7) : 1 + (critico ? 0.12 : 0.08) * Math.exp(-(t - p) * 13) * Math.sin((t - p) * 34);
  const vida = critico || mata ? 1.1 : 1.02, a = t > vida - 0.3 ? Math.max(0, (vida - t) / 0.3) : 1;
  return { x, y, k, a, giro: critico ? l * -0.05 * Math.exp(-t * 6) : 0, blanco: t < 0.075 ? 1 - t / 0.075 : 0 };
}

// ------------------------------------------------------------------ dibujar
interface Marco { ctx: CanvasRenderingContext2D; /** puntos del aparato por punto del mundo */ esc: number; /** puntos del mundo por punto CSS */ css: number }
const medida = { t: -1e9, k: 1 };
/** Lo que mide un punto CSS en puntos del mundo (se mira una vez por segundo). */
export function marcoDe(ctx: CanvasRenderingContext2D): Marco { const ahora = performance.now(); if (ahora - medida.t > 1000) { const r = ctx.canvas.getBoundingClientRect(); medida.k = r.width > 0 ? ctx.canvas.width / r.width : 1; medida.t = ahora; } const esc = ctx.getTransform().a || 1; return { ctx, esc, css: medida.k / esc }; }
/** Cuánto mide de alto la cifra (puntos del mundo): por lo que se llevó, con un mínimo que se lea en la pantalla. */
export function altoNumero(n: Numero, M: Marco): number {
  const f = Math.min(1, Math.max(0, n.f ?? 0.12)), b = n.crit ? 19 + 9 * Math.sqrt(f) : n.menor ? 10.5 + 3 * Math.sqrt(f) : 11.5 + 8 * Math.sqrt(f), min = (n.crit ? 20 : n.menor ? 10.5 : 12.5) * M.css; return Math.max(b * (n.mata ? 1.12 : 1), min);
}
const luz = (g: CanvasRenderingContext2D, c: C3, x: number, y: number, rx: number, ry: number, a: number) => { if (a <= 0.01) return; g.globalAlpha = a; g.drawImage(mancha(c), x - rx, y - ry, rx * 2, ry * 2); };

/** Un número de los que saca el héroe (o uno de los suyos), con su materia. Devuelve la caja que ocupa, o null si no se pinta. */
export function numeroVivo(M: Marco, n: Numero, px: number, py: number, corre: [number, number]): void {
  const g = M.ctx, t = n.t, sem = semDe(n), el = n.elem ?? 'fisico', T = TONO[el] ?? TONO.fisico, crit = !!n.crit, mata = !!n.mata, P = vueloNumero(t, sem, n.dx ?? 0, crit, mata);
  const alto = altoNumero(n, M), k0 = kp(alto * M.esc), tono = crit && el === 'fisico' ? 'brasa' : T.t, c = lienzoForjado(n.txt, tono as any, 'grande', k0).c, w0 = c.width / M.esc, h0 = c.height / M.esc, w = w0 * P.k, h = h0 * P.k;
  let x = px + P.x + corre[0], y = py + P.y + corre[1] - h0 / 2; const a = P.a * (n.menor && !mata ? 0.92 : 1);
  if (el === 'rayo' && t < 0.4) { const f = Math.floor(t * 34); x += (azar(sem + f) - 0.5) * 3.4 * (1 - t / 0.4); y += (azar(sem + f + 50) - 0.5) * 2.6 * (1 - t / 0.4); }
  if (crit && t < 0.2) { const f = Math.floor(t * 45); x += (azar(sem + f) - 0.5) * 3 * (1 - t / 0.2); y += (azar(sem + f + 9) - 0.5) * 3 * (1 - t / 0.2); }
  g.save(); g.imageSmoothingEnabled = true;
  // ---- lo de atrás: el resplandor, el tajo de luz del crítico, el humo de la sombra, el haz de la luz
  g.globalCompositeOperation = 'lighter';
  const hondo = crit ? 0.42 : el === 'fisico' ? 0 : 0.26; if (hondo > 0) luz(g, T.h, x, y, w0 * 0.66 + 5, h0 * 0.8 + 3, a * hondo * (0.5 + 0.5 * Math.exp(-t * 5)));
  if (crit && t < 0.34) { const q = t / 0.34, L = (w0 * 1.7 + 34) * (0.55 + 0.75 * (1 - Math.pow(1 - q, 3))), an = Math.atan2(n.dy ?? 0.35, (n.dx ?? 1) || 1); g.save(); g.translate(x, y); g.rotate(Math.abs(n.dx ?? 0) + Math.abs(n.dy ?? 0) > 0.1 ? an : -0.5); g.globalAlpha = Math.pow(1 - q, 1.4) * 0.95; g.drawImage(lente(), -L / 2, -h0 * 0.36 * (1 - q * 0.6), L, h0 * 0.72 * (1 - q * 0.6)); g.restore(); }
  if (el === 'luz') { const q = Math.min(1, t / 0.12) * Math.exp(-Math.max(0, t - 0.12) * 3.2); g.globalAlpha = 0.55 * q; g.drawImage(mancha([255, 236, 180]), x - w * 0.16, y - h * 3.2, w * 0.32, h * 5.4); }
  g.globalCompositeOperation = 'source-over';
  if (el === 'sombra') for (let i = 0; i < 4; i++) { const q = (t * 0.9 + azar(sem + i)) % 1, d = azar(sem + i + 20) - 0.5; g.globalAlpha = a * 0.34 * Math.sin(q * Math.PI); const r = h0 * (0.45 + 0.7 * q); g.drawImage(mancha([34, 12, 54], 1), x + d * w - r + Math.sin(q * 5 + i) * 3, y - q * h0 * 1.1 - r, r * 2, r * 2); }
  // ---- las cifras (el que mata, partido en dos)
  const cor = mata ? Math.max(0, t - (crit ? 0.26 : 0.2)) : 0;
  if (cor <= 0) { g.globalAlpha = a; if (P.giro) { g.translate(x, y); g.rotate(P.giro); g.drawImage(c, -w / 2, -h / 2, w, h); if (P.blanco) { g.globalAlpha = P.blanco * a; g.drawImage(blanca(n.txt, k0, c), -w / 2, -h / 2, w, h); } g.rotate(-P.giro); g.translate(-x, -y); } else { g.drawImage(c, x - w / 2, y - h / 2, w, h); if (P.blanco) { g.globalAlpha = P.blanco * a; g.drawImage(blanca(n.txt, k0, c), x - w / 2, y - h / 2, w, h); } } }
  else {
    // el corte va de abajo a la izquierda a arriba a la derecha (o al revés): cada mitad es la cifra recortada por esa recta
    const s = azar(sem + 31) < 0.5 ? -1 : 1, in0 = 0.34 * h * s, ab = Math.min(1, cor / 0.1), va = 1 - Math.pow(1 - ab, 2);
    for (const m of [-1, 1]) { const cae = m > 0 ? 58 * cor * cor + 5 * va : 30 * cor * cor - 5 * va, cx = m * s * (3.5 * va + 15 * cor), gi = m * s * (0.05 * va + 0.5 * cor);
      g.save(); g.globalAlpha = a * Math.max(0, 1 - Math.max(0, cor - 0.3) / 0.5); g.translate(x + cx, y + cae); g.rotate(gi); g.beginPath(); const M1 = h * 1.2; if (m < 0) { g.moveTo(-w, -M1); g.lineTo(w, -M1); g.lineTo(w, -in0); g.lineTo(-w, in0); } else { g.moveTo(-w, M1); g.lineTo(w, M1); g.lineTo(w, -in0); g.lineTo(-w, in0); } g.closePath(); g.clip(); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); }
    if (cor < 0.17) { const q = cor / 0.17, L = w * 1.5 + 14; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(Math.atan2(-in0 * 2, w * 2)); g.globalAlpha = 1 - q; g.drawImage(lente(), -L / 2 * (0.4 + 0.6 * Math.min(1, q * 3)), -h * 0.2 * (1 - q), L * (0.4 + 0.6 * Math.min(1, q * 3)), h * 0.4 * (1 - q)); g.restore(); }
  }
  // ---- lo de adelante: la materia de cada elemento, a puntos chicos
  const u = Math.max(1 / M.esc, Math.min(1.4, alto / 13)), pt = (X: number, Y: number, r: number, col: string, al: number) => { if (al <= 0.02) return; g.globalAlpha = al * a; g.fillStyle = col; g.fillRect(X - r / 2, Y - r / 2, r, r); };
  if (crit || (mata && el === 'fisico')) { const N = crit ? 12 : 7; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < N; i++) { const d = 0.3 + 0.35 * azar(sem + i * 3), t1 = mata && !crit ? cor : t; if (t1 <= 0 || t1 > d) continue; const an = azar(sem + i) * 6.283, v = 44 + 74 * azar(sem + i * 7), q = t1 / d, X = x + Math.cos(an) * v * t1 * (1.5 - q * 0.5), Y = y + Math.sin(an) * v * 0.7 * t1 + 70 * t1 * t1; pt(X, Y, u * (1.9 - q), q < 0.35 ? '#fff2c0' : q < 0.7 ? '#ffae48' : '#d8481a', 1 - q * q); } g.globalCompositeOperation = 'source-over'; }
  if (el === 'fuego') { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const d = 0.42 + 0.3 * azar(sem + i * 5), q = ((t + azar(sem + i) * d) % d) / d, X = x + (azar(sem + i * 11 + Math.floor((t + azar(sem + i) * d) / d) * 3) - 0.5) * w * 0.95 + Math.sin(q * 6 + i) * 2, Y = y - h0 * 0.18 - q * h0 * 1.05; pt(X, Y, u * (2.1 - 1.4 * q), q < 0.3 ? '#ffe9a0' : q < 0.65 ? '#ff9a30' : '#c8340c', (1 - q) * 0.95); } g.globalCompositeOperation = 'source-over'; }
  else if (el === 'frio') { for (let i = 0; i < 4; i++) { const X = x + (azar(sem + i) - 0.5) * w * 0.82, L = Math.min(1, t / 0.22) * h0 * (0.18 + 0.2 * azar(sem + i + 4)), Y = y + h0 * 0.24; g.globalAlpha = a * 0.9; g.fillStyle = '#d8f2ff'; g.beginPath(); g.moveTo(X - u, Y); g.lineTo(X + u, Y); g.lineTo(X, Y + L); g.closePath(); g.fill(); } g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.sin(t * 9 + azar(sem + i) * 6.28)), X = x + (azar(sem + i + 9) - 0.5) * w * 0.9, Y = y - h0 * 0.22 + (azar(sem + i + 14) - 0.5) * 3; pt(X, Y, u * 1.2, '#ffffff', q); if (q > 0.6) { g.fillRect(X - u * 1.8, Y - u * 0.25, u * 3.6, u * 0.5); g.fillRect(X - u * 0.25, Y - u * 1.8, u * 0.5, u * 3.6); } } g.globalCompositeOperation = 'source-over'; }
  else if (el === 'rayo' && t < 0.55) { const f = Math.floor(t * 24); if (azar(sem + f * 3) < 0.7) { // (un arco quebrado que cruza las cifras: ancho y azul por fuera, fino y blanco por dentro)
    const N = 13, ya = (i: number) => (azar(sem + f * 7 + i) - 0.5) * h0 * (i % 4 === 1 ? 0.95 : 0.42) + (azar(sem + f) - 0.5) * h0 * 0.5; g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= N; i++) { const X = x - w * 0.6 + (w * 1.2 * (i + (i % N ? (azar(sem + f + i * 3) - 0.5) * 0.7 : 0))) / N, Y = y + ya(i) * Math.min(1, Math.min(i, N - i) / 2 + 0.4); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
    g.globalAlpha = a * 0.5 * (1 - t); g.strokeStyle = '#6c7cff'; g.lineWidth = u * 2.4; g.stroke(); g.globalAlpha = a * (1 - t); g.strokeStyle = '#eef2ff'; g.lineWidth = u * 0.7; g.stroke(); g.globalCompositeOperation = 'source-over'; } }
  else if (el === 'veneno' || el === 'sangre') { const col = el === 'veneno' ? ['#9be24a', '#4f8a1c'] : ['#c81c14', '#6a0806']; for (let i = 0; i < 4; i++) { const t0 = 0.06 + 0.3 * azar(sem + i * 5), q = t - t0; if (q <= 0) continue; const X = x + (azar(sem + i) - 0.5) * w * 0.84, cu = Math.min(1, q / 0.22), sz = u * (1.5 + azar(sem + i + 3)), cae = Math.max(0, q - 0.22), Y = y + h0 * 0.24 + cu * h0 * 0.16 + 130 * cae * cae; g.globalAlpha = a * Math.max(0, 1 - cae * 2.4); g.fillStyle = col[1]; g.fillRect(X - sz / 2, y + h0 * 0.18, sz, Math.max(0, Y - (y + h0 * 0.18)) * (cae > 0 ? 0 : 1)); g.beginPath(); g.ellipse(X, Y, sz * 0.78, sz * (0.9 + 0.8 * cae), 0, 0, 7); g.fill(); g.fillStyle = col[0]; g.beginPath(); g.ellipse(X - sz * 0.2, Y - sz * 0.25, sz * 0.34, sz * 0.4, 0, 0, 7); g.fill(); } }
  g.restore();
}
/** Lo que ocupa (para que no se pisen): medio ancho y alto en puntos del mundo, ya en su sitio. */
export function cajaNumero(M: Marco, n: Numero, px: number, py: number): [number, number, number, number] { const alto = altoNumero(n, M), k0 = kp(alto * M.esc), el = n.elem ?? 'fisico', c = lienzoForjado(n.txt, (n.crit && el === 'fisico' ? 'brasa' : (TONO[el] ?? TONO.fisico).t) as any, 'grande', k0).c, P = vueloNumero(n.t, semDe(n), n.dx ?? 0, !!n.crit, !!n.mata), w = c.width / M.esc, h = c.height / M.esc; return [px + P.x - w / 2, py + P.y - h, w, h]; }

/** Lo que recibe el héroe: rojo, a su costado, cae y gotea; si le sacaron un buen pedazo, late y se ve más. */
export function numeroRecibido(M: Marco, n: Numero, px: number, py: number, z0: number): void {
  const g = M.ctx, t = n.t, f = Math.min(1, n.f ?? 0.08), sem = semDe(n), alto = Math.max(11.5 + 10 * Math.sqrt(f), 12.5 * M.css), k0 = kp(alto * M.esc), c = lienzoForjado(n.txt, 'sangre', 'grande', k0).c, w0 = c.width / M.esc, h0 = c.height / M.esc, pul = (n as any).pulso ? Math.max(0, 1 - t / 0.14) : t < 0.1 ? 1 - t / 0.1 : 0, k = 1 + (0.3 + 0.5 * f) * pul, a = t > 0.75 ? Math.max(0, (1.1 - t) / 0.35) : 1;
  const x = px - 24 - w0 / 2 - 5 * (1 - Math.exp(-6 * t)), y = py - z0 * 0.62 + 6 * t + 26 * t * t; g.save(); g.imageSmoothingEnabled = true;
  if (f > 0.12) { g.globalCompositeOperation = 'lighter'; luz(g, [220, 20, 10], x, y, w0 * 0.8, h0, a * 0.5 * Math.min(1, f * 3) * (0.5 + 0.5 * pul)); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = a * 0.96; g.drawImage(c, x - (w0 * k) / 2, y - (h0 * k) / 2, w0 * k, h0 * k); if (pul > 0.4) { g.globalAlpha = (pul - 0.4) * 1.2 * a; g.drawImage(blanca(n.txt, k0, c), x - (w0 * k) / 2, y - (h0 * k) / 2, w0 * k, h0 * k); }
  const u = Math.max(1 / M.esc, alto / 13); for (let i = 0; i < (f > 0.12 ? 4 : 2); i++) { const q = t - 0.08 - 0.25 * azar(sem + i * 5); if (q <= 0) continue; const X = x + (azar(sem + i) - 0.5) * w0 * 0.8, Y = y + h0 * 0.28 + 120 * q * q; g.globalAlpha = a * Math.max(0, 1 - q * 2); g.fillStyle = '#7a0a06'; g.beginPath(); g.ellipse(X, Y, u * 0.95, u * (1.1 + q * 2), 0, 0, 7); g.fill(); g.fillStyle = '#e03022'; g.fillRect(X - u * 0.4, Y - u * 0.7, u * 0.5, u * 0.6); }
  g.restore();
}

/** Los letreros (Bloqueo, Esquiva, ¡Remate!, Inmune...): la misma letra forjada, con su porrazo si grita. */
export function letreroVivo(M: Marco, n: Numero, px: number, py: number): void {
  const g = M.ctx, t = n.t, grita = !!n.grande, h = n.color.length >= 7 ? n.color : '#c0c0c0', v = parseInt(h.slice(1, 7), 16), col: C3 = [(v >> 16) & 255, (v >> 8) & 255, v & 255], oro = h.toLowerCase() === '#ffd060', alto = Math.max(oro ? 15 : grita ? 11.5 : n.chico ? 8 : 10, (oro ? 15 : grita ? 12 : n.chico ? 8.5 : 10.5) * M.css), talla = grita ? 'grande' : 'menuda', k0 = Math.max(0.5, Math.round((alto / (grita ? 11 : 7)) * M.esc * 4) / 4);
  const c = lienzoForjado(n.txt, (oro ? 'brasa' : col) as any, talla, k0).c, w0 = c.width / M.esc, h0 = c.height / M.esc, k = grita ? (t < 0.14 ? 1 + Math.min(1.1, Math.max(0.25, (innerWidth * 0.24 * M.css) / w0 - 1)) * Math.pow(1 - t / 0.14, 1.6) : 1) : t < 0.08 ? 1.25 - 0.25 * (t / 0.08) : 1, a = (t > 0.78 ? Math.max(0, (1.1 - t) / 0.32) : 1) * (n.chico ? 0.8 : 1), y = py - (grita ? 20 : 14) * (1 - Math.exp(-5 * t)) - h0 / 2;
  g.save(); g.imageSmoothingEnabled = true; if (grita) { g.globalCompositeOperation = 'lighter'; luz(g, oro ? [255, 120, 30] : col, px, y, w0 * 0.62, h0 * 0.95, a * 0.42 * (0.5 + 0.5 * Math.exp(-t * 5))); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = a; g.drawImage(c, px - (w0 * k) / 2, y - (h0 * k) / 2, w0 * k, h0 * k); g.restore();
}
G.__numerosV = { vueloNumero };
