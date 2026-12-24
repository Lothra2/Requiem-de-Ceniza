// El barrido del arma (23 dic 2026). La estela era un abanico transparente armado en gajos (se veían los cortes) y la media luna de los poderes giraba alrededor
// del pecho con tres colores planos. Ahora la hoja pinta lo que barre: punto por punto entre la posición de un cuadro y la del siguiente, con el filo
// encendido en la punta, vetas que siguen la curva (como la hoja movida en una foto) y la cola que se afina hacia afuera y se deshace tramada. Seis
// tonos: los dos de abajo dejan ver, los de arriba tapan. Solo lo rápido deja estela: levantar el arma no. `__barridoViejo` vuelve a lo de antes.
import { E } from '../nucleo/lienzo';

const G = globalThis as any;
export type Muestra = [number, number, number, number, number]; // mano x, y, punta x, y (de los pies, en puntos), segundos
export interface EstBarrido { tonos: Uint32Array; dur: number; /** hasta dónde llega respecto de la punta (1 la punta) */ alc: number; /** qué parte de la hoja llena recién pasada (0 a 1) */ lleno: number; bandas?: number; k?: number }
export const hayBarrido = () => !G.__barridoViejo && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const rgb = (c: string): number[] => { if (c[0] === '#') { const n = parseInt(c.length === 4 ? c.slice(1).split('').map((q) => q + q).join('') : c.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; } return c.replace(/[^\d,.]/g, '').split(',').slice(0, 3).map(Number); };
const tablas = new Map<string, Uint32Array>();
/** Los seis tonos a partir de tres: el cuerpo oscuro, el color y el filo. */
export function tonosDe(cuerpo: string, medio: string, filo: string): Uint32Array {
  const k = cuerpo + medio + filo; let t = tablas.get(k); if (t) return t; if (tablas.size > 60) tablas.clear(); const A = rgb(cuerpo), B = rgb(medio), C = rgb(filo), m = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
  const L = [m(A, [0, 0, 0], 0.35), m(A, B, 0.18), m(A, B, 0.6), B, m(B, C, 0.55), C], al = [120, 185, 235, 255, 255, 255]; t = new Uint32Array(6); L.forEach((c, i) => { t![i] = ((al[i] << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }); tablas.set(k, t); return t;
}
let rej = new Float32Array(0); const rueda: HTMLCanvasElement[] = []; let turno = 0;
function lienzo(w: number, h: number) { const N = 10; let c = rueda[turno % N]; if (!c) { c = document.createElement('canvas'); rueda[turno % N] = c; } turno++; if (c.width < w) c.width = w; if (c.height < h) c.height = h; return c; }
/** Pinta la estela de las muestras `s` (de la más vieja a la más nueva). `vmin`: la punta tiene que ir más rápido que esto (puntos por segundo). */
export function barrido(ctx: CanvasRenderingContext2D, s: Muestra[], px: number, py: number, ahora: number, est: EstBarrido, vmin = 230, sem = 3): boolean {
  if (s.length < 2) return false; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, algo = false; const mm = (x: number, y: number) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const m of s) { if (ahora - m[4] > est.dur + 0.1) continue; const ex = m[0] + (m[2] - m[0]) * est.alc, ey = m[1] + (m[3] - m[1]) * est.alc; mm(ex, ey); mm(m[0], m[1]); }
  if (x1 < x0) return false; const M = 16; x0 = Math.floor(x0) - M; y0 = Math.floor(y0) - M; const W = Math.min(360, Math.ceil(x1) + M - x0), H = Math.min(300, Math.ceil(y1) + M - y0), N = W * H; if (W < 4 || H < 4) return false; if (rej.length < N) rej = new Float32Array(N); else rej.fill(0, 0, N);
  const paso = E.tactil ? 0.95 : 0.7, bandas = est.bandas ?? 0, kI = est.k ?? 1;
  for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; if (ahora - b[4] > est.dur) continue; const dt = Math.max(0.008, b[4] - a[4]), la = Math.hypot(a[2] - a[0], a[3] - a[1]), lb = Math.hypot(b[2] - b[0], b[3] - b[1]), mov = Math.hypot(b[2] - a[2], b[3] - a[3]), v = mov / dt, fv = Math.min(1, Math.max(0, (v - vmin) / (vmin * 0.9))); if (fv <= 0.02 || mov < 1.5) continue;
    const a0 = Math.atan2(a[3] - a[1], a[2] - a[0]); let da = Math.atan2(b[3] - b[1], b[2] - b[0]) - a0; while (da > Math.PI) da -= 6.28318; while (da < -Math.PI) da += 6.28318; const n = Math.ceil(Math.max(mov, Math.abs(da) * Math.max(la, lb)) * est.alc / paso);
    for (let q = 0; q < n; q++) { const u = q / n, w = (ahora - (a[4] + (b[4] - a[4]) * u)) / est.dur; if (w >= 1 || w < 0) continue; const an = a0 + da * u, L = (la + (lb - la) * u) * est.alc, hx = a[0] + (b[0] - a[0]) * u, hy = a[1] + (b[1] - a[1]) * u, ca = Math.cos(an), sa = Math.sin(an);
      // la forma de media luna: recién pasada llena la hoja; con la edad queda solo lo de afuera, cada vez más fino
      const rIn = 1 - est.lleno * (1 - w) ** 0.72, fue = (1 - w) ** 1.25 * fv * kI, m = Math.ceil(L * (1 - rIn) / paso);
      for (let k = 0; k <= m; k++) { const r = rIn + (1 - rIn) * (k / Math.max(1, m)), f = (r - rIn) / Math.max(0.02, 1 - rIn), R = r * L; if (bandas && ((r * bandas) % 1) > 0.58 && f < 0.97) continue;
        // (las vetas: fijas a lo largo de la hoja, así siguen la curva entera)
        const ve = hsh(sem, Math.floor(R / 1.6)), I = fue * (0.2 + 0.62 * f ** 1.5) * (0.68 + 0.5 * ve) + (f > 0.9 ? 0.3 * fue : 0) + (w < 0.07 ? 0.24 * (1 - w / 0.07) * fv : 0), X = Math.round(hx + ca * R) - x0, Y = Math.round(hy + sa * R) - y0; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const z = Y * W + X; if (I > rej[z]) { rej[z] = I; algo = true; } } } }
  // (en las películas, a triple aumento, los tonos de abajo se veían como la tela de un paraguas: ahí va solo la media luna)
  if (!algo) return false; const corte = G.__barridoCorte ?? 0.045, cv = lienzo(W, H), c = cv.getContext('2d')!, im = c.createImageData(W, H), o = new Uint32Array(im.data.buffer), T = est.tonos;
  for (let y = 0, z = 0; y < H; y++) for (let x = 0; x < W; x++, z++) { const I = rej[z]; if (I < corte) continue; const t = I * 6.4 - 0.55 + (BAYER[((y + y0) & 3) * 4 + ((x + x0) & 3)] - 0.5) * 0.9, i = Math.round(t); if (i < 0) continue; o[z] = T[i > 5 ? 5 : i]; }
  c.clearRect(0, 0, cv.width, cv.height); c.putImageData(im, 0, 0); const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, W, H, Math.round(px) + x0, Math.round(py) + y0, W, H); ctx.imageSmoothingEnabled = sm; return true;
}
/** Los tonos del arma viva y del acero. */
export const TONOS_VIVO: Record<string, [string, string, string]> = {
  fuego: ['#6e1208', '#f06018', '#ffe890'], frio: ['#123a78', '#4a9cf0', '#e8f8ff'], rayo: ['#2a1c90', '#6c7cff', '#f0f0ff'], veneno: ['#1c4008', '#62b822', '#eaffa8'], sombra: ['#1c0a30', '#7a2cb4', '#e8c4ff'], luz: ['#6a4208', '#eaa828', '#fff6cc'], sangre: ['#3c0408', '#b01418', '#ffa88c'], acero: ['#2a3040', '#8e9cb8', '#f4f8ff'],
};
G.__barrido = { barrido, tonosDe };
