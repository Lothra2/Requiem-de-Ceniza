// La Marca en su rosetón (13 dic 2026, el HUD de la catedral; idea del concepto 2 de Higgsfield, tallada a pixel).
// Un círculo de tracería de piedra con ocho pétalos de vidrio rojo, plomo de un punto y el ojo del medio: un pozo de
// hierro con la cifra del nivel en oro y el canal de la experiencia alrededor, que se llena en el sentido del reloj. El
// vidrio respira desde atrás con la brasa de la Marca, sube con un jefe y se apaga con el héroe muerto (el ojo no: la
// Marca no se apaga). Toma el sitio del frontón del altar (PC) o la punta de la casa de la vida (táctil).
import { ctx } from '../nucleo/lienzo';
import { acc } from '../nucleo/accesible';
import { hash, ojoRosa } from './forja_taller';
export { tallarRosa } from './forja_taller';
import { cifras, notarNivel } from './sello_nivel';
import type { Pulso } from './forja_viva';

interface Hecho { R: number; ring: [number, number, number][] }
const hechos = new Map<number, Hecho>();
/** Los puntos del canal de la experiencia (en el canto del ojo), con su ángulo desde arriba. */
function canal(R: number): Hecho {
  let h = hechos.get(R); if (h) return h;
  const re = ojoRosa(R), ring: [number, number, number][] = [];
  for (let y = -re - 1; y <= re + 1; y++) for (let x = -re - 1; x <= re + 1; x++) { const d = Math.hypot(x + 0.5, y + 0.5); if (d >= re - 1.4 && d < re - 0.4) { let a = Math.atan2(x + 0.5, -(y + 0.5)) / (Math.PI * 2); if (a < 0) a += 1; ring.push([x, y, a]); } }
  ring.sort((p, q) => p[2] - q[2]); h = { R, ring }; hechos.set(R, h); return h;
}

/**
 * Por cuadro: el vidrio que respira (la luz horneada de los pétalos, `luz`), el canal de la experiencia y la cifra del
 * nivel en el ojo, y el ardor al subir. cx, cy: centro en puntos del lienzo; D: puntos del lienzo por punto de dibujo.
 */
export function dibujarRosa(nivel: number, kxp: number, cx: number, cy: number, D: number, R: number, P: Pulso, luz: { x: number; y: number; cv: HTMLCanvasElement } | null, lx: (x: number) => number, ly: (y: number) => number, t: number) {
  const dt = notarNivel(nivel, t), ard = Math.max(0, 1 - dt / 3.5), fl = acc.destellos;
  (window as any).__selloNivel = [cx, cy, R * D];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  // el vidrio alumbrado por detrás: respira con la brasa, sube con el jefe, arde al subir de nivel y se apaga con la muerte
  if (luz) {
    const k = Math.min(1, (0.2 + 0.55 * P.brasa + 0.25 * P.jefe + 0.07 * Math.sin(t * 1.6) + 0.8 * ard * fl) * (1 - P.muerto));
    if (k > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k; ctx.drawImage(luz.cv, lx(luz.x), ly(luz.y)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
  // el canal de la experiencia: oro en el canto del ojo, desde arriba en el sentido del reloj
  const { ring } = canal(R), n = Math.round(ring.length * Math.max(0, Math.min(1, kxp)));
  const x0 = cx - (cx % D), y0 = cy - (cy % D);
  ctx.fillStyle = ard > 0 ? '#ffe9a8' : '#c89a38'; ctx.beginPath();
  for (let i = 0; i < n; i++) ctx.rect(x0 + ring[i][0] * D, y0 + ring[i][1] * D, D, D); ctx.fill();
  if (n > 0) { const p = ring[n - 1]; ctx.fillStyle = '#fff0c0'; ctx.fillRect(x0 + p[0] * D, y0 + p[1] * D, D, D); }
  // la cifra: oro en relieve sobre el hierro (sombra un punto abajo), al rojo blanco un momento al subir
  // (en el táctil el rosetón es más grande en puntos: la cifra crece con el ojo, a puntos enteros)
  const c = cifras(nivel), dy = 0, ce = Math.max(1, Math.floor((ojoRosa(R) * 2) / 17)), Dc = D * ce;
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.beginPath(); for (const [px, py] of c.px) ctx.rect(x0 + px * Dc, y0 + (py + 1 + dy) * Dc, Dc, Dc); ctx.fill();
  const arriba = ard > 0.05 ? `rgb(255,${Math.round(240 - 40 * ard)},${Math.round(200 - 120 * ard)})` : '#f6d27a', abajo = ard > 0.05 ? '#ff9a40' : '#b07a26';
  for (const [px, py] of c.px) { ctx.fillStyle = py < 0 ? arriba : abajo; ctx.fillRect(x0 + px * Dc, y0 + (py + dy) * Dc, Dc, Dc); }
  // el ojo late con la brasa (la Marca que no se apaga, tampoco muerto)
  const b = P.brasa;
  if (b > 0.3) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,90,30,${(b - 0.3) * 0.22})`; const re = ojoRosa(R) - 1; ctx.beginPath(); ctx.arc(x0 + D / 2, y0 + D / 2, re * D, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  // al subir: un aro de luz que se abre y chispas de oro
  if (ard > 0) {
    ctx.globalCompositeOperation = 'lighter';
    if (dt < 0.7) { const p = dt / 0.7; ctx.strokeStyle = `rgba(255,226,150,${(1 - p) * 0.75 * fl})`; ctx.lineWidth = D; ctx.beginPath(); ctx.arc(cx, cy, R * D * (1 + p * 1.2), 0, Math.PI * 2); ctx.stroke(); }
    for (let i = 0; i < Math.round(14 * fl); i++) {
      const t0 = hash(i, 1, 77) * 0.9, vida = 0.7 + hash(i, 2, 77) * 0.9, q = (dt - t0) / vida; if (q < 0 || q > 1) continue;
      const a = -Math.PI / 2 + (hash(i, 3, 77) - 0.5) * 2.6, v = (16 + hash(i, 4, 77) * 22) * D;
      const sx = cx + Math.cos(a) * R * D + Math.cos(a) * v * q * 0.6, sy = cy + Math.sin(a) * R * D + Math.sin(a) * v * q - 10 * D * q * q;
      ctx.fillStyle = `rgba(${q < 0.35 ? '255,244,200' : q < 0.7 ? '255,196,90' : '230,110,40'},${(1 - q) * fl})`; ctx.fillRect(Math.round(sx / D) * D, Math.round(sy / D) * D, D, D);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}
