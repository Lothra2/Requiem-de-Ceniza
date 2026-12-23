// El herraje del menú de la portada (23 dic 2026): una vara de hierro forjado a la izquierda, con su remate gótico arriba y su púa abajo, que se pone al rojo
// a la altura del renglón elegido; y en ella, la astilla de la brasa (la Marca) que baja y sube con uno: arde, suelta chispas y alumbra el renglón.
// Antes era una raya de oro con dos rombos y una franja parda pareja. `__herrajeViejo` vuelve a eso.
import { ctx } from '../nucleo/lienzo';
export const herraje = () => !(window as any).__herrajeViejo;
let vara: HTMLCanvasElement | null = null, claveV = '';
const M = 22; // margen del remate, en puntos lógicos
/** La vara, tallada una vez por alto y resolución: hierro con luz de la izquierda, nudos cada tanto y los dos remates. */
function hacerVara(alto: number, k: number): HTMLCanvasElement {
  const cl = `${Math.round(alto * k)}|${k.toFixed(3)}`; if (vara && claveV === cl) return vara; claveV = cl;
  const c = document.createElement('canvas'), W = Math.ceil(44 * k), H = Math.ceil((alto + M * 2) * k); c.width = W; c.height = H; const g = c.getContext('2d')!; g.scale(k, k); g.translate(22, M);
  const hierro = (x0: number, x1: number) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#17151a'); q.addColorStop(0.28, '#a99a82'); q.addColorStop(0.46, '#6c6158'); q.addColorStop(0.8, '#2b272b'); q.addColorStop(1, '#0c0a0d'); return q; };
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 5 * k; g.shadowOffsetX = 2 * k; g.shadowOffsetY = 2 * k;
  // la vara torcida (salomónica): tramos cortos en diagonal
  g.fillStyle = hierro(-2.2, 2.2); g.fillRect(-1.7, -2, 3.4, alto + 4); g.shadowColor = 'transparent';
  g.save(); g.beginPath(); g.rect(-1.7, 6, 3.4, alto - 12); g.clip(); for (let y = 0; y < alto; y += 4.6) { g.strokeStyle = 'rgba(8,6,8,.62)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-3, y + 3.4); g.lineTo(3, y); g.stroke(); g.strokeStyle = 'rgba(214,196,160,.30)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-3, y + 4.4); g.lineTo(3, y + 1); g.stroke(); } g.restore();
  g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 4 * k; g.shadowOffsetX = 1.5 * k; g.shadowOffsetY = 1.5 * k;
  const nudo = (y: number, r: number) => { g.fillStyle = hierro(-r, r); g.beginPath(); g.moveTo(-r * 0.62, y - r * 0.72); g.quadraticCurveTo(-r * 1.25, y, -r * 0.62, y + r * 0.72); g.lineTo(r * 0.62, y + r * 0.72); g.quadraticCurveTo(r * 1.25, y, r * 0.62, y - r * 0.72); g.closePath(); g.fill(); };
  // el remate de arriba: la cruz florida de Santa Oria (tres hojas en cada brazo)
  const hoja = (a: number, l: number, w: number) => { g.save(); g.rotate(a); g.fillStyle = hierro(-w, w); g.beginPath(); g.moveTo(-1.3, 0); g.quadraticCurveTo(-1.1, -l * 0.45, -w, -l * 0.62); g.quadraticCurveTo(-w * 0.5, -l * 0.66, -0.9, -l * 0.60); g.quadraticCurveTo(-w * 0.42, -l * 0.84, 0, -l); g.quadraticCurveTo(w * 0.42, -l * 0.84, 0.9, -l * 0.60); g.quadraticCurveTo(w * 0.5, -l * 0.66, w, -l * 0.62); g.quadraticCurveTo(1.1, -l * 0.45, 1.3, 0); g.closePath(); g.fill(); g.restore(); };
  g.save(); g.translate(0, -4); hoja(-Math.PI / 2, 9.5, 3.4); hoja(Math.PI / 2, 9.5, 3.4); hoja(0, 15, 4.2); g.fillStyle = '#6e1410'; g.beginPath(); g.arc(0, 0, 2.3, 0, 7); g.fill(); g.fillStyle = '#ff9a62'; g.beginPath(); g.arc(-0.7, -0.8, 0.8, 0, 7); g.fill(); g.restore();
  nudo(6, 4.4); nudo(alto - 6, 4.4);
  // la púa de abajo
  g.fillStyle = hierro(-3.4, 3.4); g.beginPath(); g.moveTo(-2, alto - 2); g.quadraticCurveTo(-4.6, alto + 3, -1.5, alto + 6); g.lineTo(0, alto + 19); g.lineTo(1.5, alto + 6); g.quadraticCurveTo(4.6, alto + 3, 2, alto - 2); g.closePath(); g.fill();
  vara = c; return c;
}
let yA = -1;
/** Pinta la vara y el calor. (x, y0, y1) lógicos, `ys` el medio del renglón elegido, `a` el alfa, `dt` segundos. Devuelve dónde quedó la astilla. */
export function dibujarHerraje(x: number, y0: number, y1: number, ys: number, a: number, t: number, dt: number): number {
  const k = Math.min(3, Math.abs(ctx.getTransform().a) || 1), alto = y1 - y0, c = hacerVara(alto, k);
  if (yA < 0 || yA < y0 - 4 || yA > y1 + 4) yA = ys; yA += (ys - yA) * Math.min(1, dt * 13);
  ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x - 22, y0 - M, 44, alto + M * 2);
  // al rojo cerca de la astilla: blanco, naranja, rojo hondo
  const la = 0.86 + 0.10 * Math.sin(t * 7.3) + 0.06 * Math.sin(t * 17), R = 62; ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, yA - R, 0, yA + R); g.addColorStop(0, 'rgba(120,16,4,0)'); g.addColorStop(0.24, `rgba(170,32,8,${0.42 * la})`); g.addColorStop(0.40, `rgba(255,104,24,${0.85 * la})`); g.addColorStop(0.5, `rgba(255,214,130,${la})`); g.addColorStop(0.60, `rgba(255,104,24,${0.85 * la})`); g.addColorStop(0.76, `rgba(170,32,8,${0.42 * la})`); g.addColorStop(1, 'rgba(120,16,4,0)');
  const i0 = Math.max(y0 + 1, yA - R), i1 = Math.min(y1 - 1, yA + R); ctx.fillStyle = g; ctx.fillRect(x - 1.7, i0, 3.4, i1 - i0);
  // el resplandor en el aire y sobre el renglón: se derrama hacia la derecha y se pierde
  const h = ctx.createRadialGradient(x, yA, 0, x, yA, 46); h.addColorStop(0, `rgba(255,140,50,${0.50 * la})`); h.addColorStop(0.35, `rgba(230,80,20,${0.20 * la})`); h.addColorStop(1, 'rgba(160,40,8,0)'); ctx.fillStyle = h; ctx.fillRect(x - 46, yA - 46, 92, 92);
  ctx.save(); ctx.translate(x, yA); ctx.scale(6.4, 0.86); const e = ctx.createRadialGradient(0, 0, 0, 0, 0, 46); e.addColorStop(0, `rgba(210,78,20,${0.34 * la})`); e.addColorStop(0.45, `rgba(150,42,10,${0.17 * la})`); e.addColorStop(1, 'rgba(110,24,6,0)'); ctx.fillStyle = e; ctx.fillRect(0, -46, 46, 92); ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  // la astilla: un pedazo de brasa partida, con sus caras y su llama
  const y = yA; ctx.save(); ctx.translate(x, y); const lla = (w: number, l: number, col: string, f: number) => { const s = Math.sin(t * 9 + f) * w * 0.35, s2 = Math.sin(t * 13 + f * 2) * w * 0.4; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-w, 1); ctx.quadraticCurveTo(-w * 1.05 + s * 0.3, -l * 0.42, s, -l * (0.92 + 0.08 * Math.sin(t * 11 + f))); ctx.quadraticCurveTo(w * 0.55 + s2, -l * 0.5, w, 1); ctx.quadraticCurveTo(0, w * 1.1, -w, 1); ctx.fill(); };
  ctx.globalCompositeOperation = 'lighter'; lla(6.6, 25, 'rgba(190,46,10,.62)', 0); lla(4.8, 18, 'rgba(255,120,30,.72)', 1.3); lla(2.9, 11, 'rgba(255,214,130,.8)', 2.1); ctx.globalCompositeOperation = 'source-over';
  const cara = (p: number[], col: string) => { ctx.fillStyle = col; ctx.beginPath(); for (let n = 0; n < p.length; n += 2) ctx.lineTo(p[n], p[n + 1]); ctx.closePath(); ctx.fill(); };
  cara([0, -9.5, 5.2, -1.5, 1.6, 8.5, -4.6, 1.2], '#2a0a06'); cara([0, -8.2, 0.9, -0.4, -3.6, 0.9], '#ffdf9a'); cara([0, -8.2, 4.2, -1.3, 0.9, -0.4], '#ff9c3a'); cara([4.2, -1.3, 1.4, 7.0, 0.9, -0.4], '#c43c10'); cara([-3.6, 0.9, 0.9, -0.4, 1.4, 7.0], '#f0681c'); ctx.restore();
  // las chispas que se le van
  for (let i = 0; i < 9; i++) { const n = t * (0.7 + (i % 4) * 0.13) + i * 0.317, u = n - Math.floor(n), s = Math.floor(n) * 7.13 + i * 3.7, r = Math.sin(s) * 0.5 + 0.5; ctx.fillStyle = u < 0.35 ? '#ffe2a0' : u < 0.65 ? '#ff9234' : '#b23410'; ctx.globalAlpha = a * (1 - u) * 0.95; const q = 1 + (1 - u) * 0.9; ctx.fillRect(x + (r - 0.35) * 26 * u + Math.sin(u * 9 + s) * 3 - q / 2, y - 6 - u * (22 + r * 26) - q / 2, q, q); }
  ctx.restore(); return yA;
}
