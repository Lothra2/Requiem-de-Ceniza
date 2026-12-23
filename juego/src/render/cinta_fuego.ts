// La cinta del golpe (23 dic 2026). Rick: "armas increíbles", "las armas vivas más vivas que nunca". El arco que dejaba la hoja viva eran llamitas sueltas puestas en fila: se contaban
// una por una, como velas de torta. Ahora lo que barrió el filo queda encendido entero: una lámina de fuego que sigue el arco, al blanco donde acaba de pasar la hoja, más viva en el borde de
// afuera, que se deshace en jirones hacia adentro y hacia arriba mientras se apaga. Cada elemento con lo suyo: la sombra lame lento, el frío se quiebra en placas, el rayo es un latigazo corto,
// la luz son estrías que corren por el arco, el veneno se descuelga y la sangre cae con su peso. Se pinta a puntos del mundo en un lienzo de la rueda, solo mientras dura (menos de medio
// segundo). La llama `arcoVivo` (hoja_viva.ts). `__sinCinta` vuelve a las llamitas en fila.
import { E } from '../nucleo/lienzo';
import { lienzoTrabajo } from '../motor/lienzos';
import { tonosFx, type ElFx } from './llamas';

const G = globalThis as any;
export const hayCinta = () => !G.__sinCinta && G.__modoAnim === 'b';
type Seg = [number, number, number, number];
/** Un paso del filo: la guarda y la punta en puntos del dibujo del mundo (absolutos), cuándo pasó y cuánto arco va. */
interface Paso { ix: number; iy: number; ox: number; oy: number; t: number; s: number }
interface Cinta { el: string; L: Paso[]; x: number; y: number; sem: number; fin: number; e: object }
/** d: lo que dura; sube: puntos que se levanta al apagarse (negativo, cae); ns y nr: el grano a lo largo y a lo ancho; ancho: desde dónde del filo; quiebra: en placas. */
const MATERIA: Record<string, { d: number; sube: number; ns: number; nr: number; ancho: number; corre: number; quiebra?: boolean; lleno?: number }> = {
  fuego: { d: 0.4, sube: 17, ns: 0.075, nr: 0.12, ancho: 0.24, corre: 8 }, sombra: { d: 0.46, sube: 9, ns: 0.06, nr: 0.1, ancho: 0.22, corre: 4.5 }, frio: { d: 0.36, sube: -3, ns: 0.11, nr: 0.17, ancho: 0.34, corre: 0, quiebra: true },
  rayo: { d: 0.2, sube: 0, ns: 0.16, nr: 0.1, ancho: 0.5, corre: 26 }, luz: { d: 0.34, sube: 5, ns: 0.022, nr: 0.42, ancho: 0.3, corre: 5, lleno: 0.12 }, veneno: { d: 0.44, sube: -13, ns: 0.08, nr: 0.11, ancho: 0.34, corre: 3 }, sangre: { d: 0.42, sube: -24, ns: 0.05, nr: 0.24, ancho: 0.42, corre: 1.5, lleno: 0.06 },
};
const cintas: Cinta[] = []; let T = 0; ((G.window ?? G).__limpiadores ??= []).push(() => { cintas.length = 0; });
const h2 = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** La tabla del ruido: 256 x 64 valores ya sorteados (el seno por punto era lo que más costaba). */
const TAB = (() => { const t = new Float32Array(256 * 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 256; x++) t[y * 256 + x] = h2(x + 0.5, y + 0.5); return t; })();
function ruido(x: number, y: number) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), x0 = X & 255, x1 = (X + 1) & 255, y0 = (Y & 63) << 8, y1 = ((Y + 1) & 63) << 8; return (TAB[y0 + x0] * (1 - a) + TAB[y0 + x1] * a) * (1 - b) + (TAB[y1 + x0] * (1 - a) + TAB[y1 + x1] * a) * b; }
const sv = (x: number) => { const k = x <= 0 ? 0 : x >= 1 ? 1 : x; return k * k * (3 - 2 * k); };

export function moverCintas(dt: number) { T += dt; for (let i = cintas.length - 1; i >= 0; i--) if (T > cintas[i].fin) cintas.splice(i, 1); }

/**
 * Lo que barrió el filo de `antes` a `ahora` (guarda y punta, en puntos del mundo sin la cámara; `pieX, pieY` los pies de quien pega en esos mismos puntos; `wx, wy` su casilla).
 * La punta va por su círculo y no por la cuerda: a 25 cuadros por segundo un hachazo se salta un cuarto de vuelta.
 */
export function barreCinta(e: object, el: string, ahora: Seg, antes: Seg, wx: number, wy: number, pieX: number, pieY: number, dt: number): boolean {
  if (!hayCinta() || !MATERIA[el]) return false; const M = MATERIA[el]; let c = cintas.find((q) => q.e === e && q.el === el && q.L.length > 0 && T - q.L[q.L.length - 1].t < 0.09);
  if (!c) { c = { el, L: [], x: wx, y: wy, sem: Math.random() * 60, fin: 0, e }; cintas.push(c); if (cintas.length > 6) cintas.shift(); }
  const ax = (wx - wy) * 16 - pieX, ay = (wx + wy) * 8 - pieY, d0x = antes[2] - antes[0], d0y = antes[3] - antes[1], d1x = ahora[2] - ahora[0], d1y = ahora[3] - ahora[1], l0 = Math.hypot(d0x, d0y), l1 = Math.hypot(d1x, d1y);
  const a0 = Math.atan2(d0y, d0x); let da = Math.atan2(d1y, d1x) - a0; da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI; const n = Math.max(1, Math.min(14, Math.ceil(Math.max(Math.abs(da) * Math.max(l0, l1), Math.hypot(ahora[2] - antes[2], ahora[3] - antes[3])) / 9)));
  for (let i = c.L.length ? 1 : 0; i <= n; i++) { const k = i / n, gx = antes[0] + (ahora[0] - antes[0]) * k, gy = antes[1] + (ahora[1] - antes[1]) * k, a = a0 + da * k, l = l0 + (l1 - l0) * k, ox = gx + Math.cos(a) * l + ax, oy = gy + Math.sin(a) * l + ay, u = c.L[c.L.length - 1]; c.L.push({ ix: gx + ax, iy: gy + ay, ox, oy, t: T - dt * (1 - k), s: u ? u.s + Math.hypot(ox - u.ox, oy - u.oy) : 0 }); }
  if (c.L.length > 90) c.L.splice(0, c.L.length - 90); c.fin = T + M.d; c.x = wx; c.y = wy; return true;
}

let calor = new Float32Array(0);
function pinta(ctx: CanvasRenderingContext2D, c: Cinta, ox0: number, oy0: number) {
  const M = MATERIA[c.el], L = c.L, g = E.tactil ? 2 : 1, D = M.d; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const viv: number[] = [];
  for (let i = 0; i < L.length; i++) { const p = L[i]; if (T - p.t >= D) continue; viv.push(i); const ex = p.ox + (p.ox - p.ix) * 0.4, ey = p.oy + (p.oy - p.iy) * 0.4; x0 = Math.min(x0, p.ix, ex); x1 = Math.max(x1, p.ix, ex); y0 = Math.min(y0, p.iy, ey); y1 = Math.max(y1, p.iy, ey); }
  if (viv.length < 2) return; const mar = 6 + Math.abs(M.sube); x0 = Math.floor(x0 - 6); y0 = Math.floor(y0 - (M.sube > 0 ? mar : 6)); x1 = Math.ceil(x1 + 6); y1 = Math.ceil(y1 + (M.sube < 0 ? mar : 6));
  const w = Math.min(360, Math.ceil((x1 - x0) / g) + 1), h = Math.min(300, Math.ceil((y1 - y0) / g) + 1), N = w * h; if (calor.length < N) calor = new Float32Array(N); else calor.fill(0, 0, N);
  const s1 = L[L.length - 1].s, tac = E.tactil;
  for (let i = Math.max(1, viv[0]); i < L.length; i++) { const A = L[i - 1], B = L[i], pasos = Math.max(1, Math.ceil(Math.max(Math.hypot(B.ox - A.ox, B.oy - A.oy) * 1.3, Math.hypot(B.ix - A.ix, B.iy - A.iy)) / g));
    for (let q = 0; q < pasos; q++) { const k = q / pasos, a = (T - (A.t + (B.t - A.t) * k)) / D; if (a >= 1) continue; const s = A.s + (B.s - A.s) * k, ix = A.ix + (B.ix - A.ix) * k, iy = A.iy + (B.iy - A.iy) * k, dx = A.ox + (B.ox - A.ox) * k - ix, dy = A.oy + (B.oy - A.oy) * k - iy, len = Math.hypot(dx, dy) || 1;
      // (nace y muere en punta: el principio del arco es fino, y lo que ya se enfrió se angosta hacia el borde de afuera)
      const punta = sv((s + 3) / 26) * (0.55 + 0.45 * sv((s1 - s) / 10 + 0.6)), rc = M.ancho + (0.98 - M.ancho) * (1 - punta) + 0.5 * Math.pow(a, 0.75) * (0.98 - M.ancho), ro = 1.03 + 0.24 * Math.sqrt(a), nr = Math.ceil((len * (ro + 0.08 - rc + 0.12)) / g), fresco = Math.max(0, 1 - a / 0.16), vida = Math.pow(1 - a, 1.05), S = s * M.ns + c.sem;
      for (let j = 0; j <= nr; j++) { const r = rc - 0.12 + (j * g) / len; if (r < 0.06) continue; const rl = r * len; let n: number;
        if (M.quiebra) { const cx = Math.floor(s * 0.16 + r * 2.2 + c.sem), cy = Math.floor(rl * 0.17); n = 0.25 + 0.75 * h2(cx, cy); if (a > 0.25 + 0.7 * h2(cy + 9, cx)) continue; }
        else n = tac ? ruido(S, rl * M.nr - T * M.corre) : 0.66 * ruido(S, rl * M.nr - T * M.corre) + 0.34 * ruido(S * 2.7 + 9, rl * M.nr * 2.5 - T * M.corre * 1.7);
        const e = (r - 0.97) / 0.13, p = sv((r - rc + 0.1) / 0.24) * (1 - sv((r - ro + 0.16 * (1 - n)) / 0.15)), hh = p * (vida * (0.5 + 0.72 * Math.exp(-e * e)) * (0.3 + 1.2 * n + (M.lleno ?? 0)) + 0.5 * fresco) - 0.1 - 0.16 * a; if (hh <= 0.02) continue;
        const X = ((ix + dx * r + (n - 0.5) * 7 * a - x0) / g) | 0, Y = ((iy + dy * r - M.sube * a * (0.35 + 0.9 * n) * (M.sube < 0 ? a + 0.3 : 1) - y0) / g) | 0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const id = Y * w + X; if (hh > calor[id]) calor[id] = hh; } } }
  const { cv, c: k2 } = lienzoTrabajo(w, h), im = k2.createImageData(w, h), px = new Uint32Array(im.data.buffer), TN = tonosFx(((c.el as string) === 'acero' ? 'fuego' : c.el) as ElFx);
  for (let i = 0; i < N; i++) { let v = calor[i]; if (v <= 0.02) { // (los puntos sueltos que el barrido se saltó, tapados con los dos vecinos: sin esto quedan agujeros en el canto de afuera)
      const l = i > 0 ? calor[i - 1] : 0, r = i < N - 1 ? calor[i + 1] : 0; if (l > 0.1 && r > 0.1) v = (l + r) * 0.5; else continue; } px[i] = TN[Math.min(8, (v * 8.4) | 0)]; }
  k2.putImageData(im, 0, 0); const antes = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, h, Math.round(ox0 + x0), Math.round(oy0 + y0), w * g, h * g); ctx.imageSmoothingEnabled = antes;
}
export function itemsCintas(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax: number; ay: number }[] { return cintas.map((c) => ({ prof: c.x + c.y + 0.33, ax: c.x, ay: c.y, draw: () => { const [a, b] = aP(0, 0); pinta(ctx, c, a, b); } })); }
/** La luz que da mientras arde (para luces.ts): el punto de la punta más fresca y su fuerza. */
export const cintasVivas = () => cintas.length;
G.__cintas = { barreCinta, moverCintas, itemsCintas, cintas };
