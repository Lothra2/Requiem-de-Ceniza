// La vela de Vesperio (23 dic 2026): la llama que lleva en la palmatoria venía horneada, quieta, y en lo oscuro se leía como un cuchillo blanco. Ahora vive: una llama chica y violeta (no es de
// fuego, es de lo que canta), de pixel, que se dobla con el paso y con el aire, con su halo, sus motas y su luz en el mundo. Dónde está la punta del cirio en cada cuadro sale de
// `datos/vela_vesperio.json` (lo escribe b3d/vela_vesperio.py mirando los atlas). Sirve para el heraldo, sus fantasmas y las películas. `__velaQuieta` vuelve a la horneada.
import TABLA from '../datos/vela_vesperio.json';
import { cuadrosMonstruo, type Cuadro } from '../motor/assets';
import { acc } from '../nucleo/accesible';

const donde = new Map<string, [number, number]>(); let armada = false;
const clave = (q: Cuadro) => `${q.atlas},${q.x},${q.y}`;
function armar() { for (const [k, l] of Object.entries(TABLA as Record<string, number[]>)) { const [ac, d] = k.split('/'), fr = cuadrosMonstruo('vesperio', ac, d); if (!fr.length) return; fr.forEach((q, i) => { if (l[i * 2] !== undefined && l[i * 2] !== 99) donde.set(clave(q), [l[i * 2], l[i * 2 + 1]]); }); } armada = true; }
/** La punta del cirio en ese cuadro, respecto del ancla; nada si la tapa el cuerpo. */
export function puntaVela(q: Cuadro): [number, number] | null { if (!armada) armar(); return donde.get(clave(q)) ?? null; }

let halo: HTMLCanvasElement | null = null;
function haloVela() {
  if (halo) return halo; const N = 56, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, im = g.createImageData(N, N), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x + 0.5 - N / 2, y + 0.5 - N / 2) / (N / 2), v = Math.max(0, 1 - d) ** 2.1 * 6, n = Math.floor(v + (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16), i = (y * N + x) * 4; if (n <= 0) continue; const k = n / 6; im.data[i] = 150 * k; im.data[i + 1] = 92 * k; im.data[i + 2] = 226 * k; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return (halo = c);
}
/** Dónde quedó encendida cada vela en el último cuadro (para luces.ts). */
const vistas = new WeakMap<object, { x: number; y: number; t: number; k: number }>();
export const luzVela = (m: object, t: number) => { const v = vistas.get(m); return v && Math.abs(t - v.t) < 0.25 ? v : null; };

/** Pinta la llama viva sobre el cirio de quien la lleva. `alfa` lo que se ve el cuerpo. */
export function velaVesperio(g: CanvasRenderingContext2D, m: { id?: number; x: number; y: number }, q: Cuadro, px: number, py: number, esc: number, t: number, alfa = 1) {
  if ((window as any).__velaQuieta || alfa < 0.03) return; const p = puntaVela(q); if (!p) return;
  const X = Math.round(px + p[0] * esc), Y = Math.round(py + p[1] * esc), f = (m.id ?? 1) * 1.7, late = 0.86 + 0.1 * Math.sin(t * 11 + f) + 0.08 * Math.sin(t * 23.7 + f * 2), can = Math.sin(t * 2.1 + f), H = Math.round((11 + 1.6 * can) * late * esc);
  const v0 = vistas.get(m), dx = v0 && Math.abs(t - v0.t) < 0.2 ? Math.max(-1, Math.min(1, (v0.x - X) * 0.35)) : 0; vistas.set(m, { x: X, y: Y - 6, t, k: late * alfa });
  const a0 = g.globalAlpha, op = g.globalCompositeOperation; g.globalAlpha = a0 * alfa * (0.62 + 0.16 * late) * (acc.destellos ? 1 : 0.7); g.globalCompositeOperation = 'lighter'; const L = Math.round(56 * esc); g.drawImage(haloVela(), X - (L >> 1), Y - 6 - (L >> 1), L, L);
  g.globalCompositeOperation = op; g.globalAlpha = a0 * alfa;
  // la llama, fila por fila: gorda abajo, en punta arriba, doblada por el aire; el corazón casi blanco y el pie más hondo
  for (let i = 0; i < H; i++) {
    const u = i / H, w = (u < 0.28 ? 1.3 + (u / 0.28) * 1.6 : 2.9 * (1 - (u - 0.28) / 0.72) ** 0.8) * esc, dob = Math.round((Math.sin(t * 7.3 + i * 0.42 + f) * 0.9 + Math.sin(t * 3.1 + f) * 1.1) * u * u * 2.2 + dx * u * 4), y = Y - i, pon = (r: number, c: string) => { const l = Math.round(r); if (l < 0 || r <= 0.2) return; g.fillStyle = c; g.fillRect(X - l + dob, y, l * 2 + 1, 1); };
    pon(w, u > 0.8 ? '#5a2f9e' : '#7c45cf'); if (u < 0.86) pon(w - 1, u < 0.12 ? '#6c3cc0' : '#b98af5'); if (u > 0.1 && u < 0.62) pon(w - 2, '#f6ecff');
  }
  // las motas que suelta
  for (let i = 0; i < 3; i++) { const h = (t * 0.55 + i * 0.37 + f) % 1, s = 1 - h; g.globalAlpha = a0 * alfa * s * 0.9; g.fillStyle = i % 2 ? '#d9bcff' : '#9a62ea'; g.fillRect(X + Math.round(Math.sin(h * 7 + i * 2.1) * 3.4 * esc), Y - H - Math.round(h * 17 * esc), 1, 1); }
  g.globalAlpha = a0;
}
