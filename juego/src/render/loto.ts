// El loto de luz (23 dic 2026). El Loto dorado, la Palma serena y el Ascenso abrían en el piso unas púas planas en cruz: se leían como hojas secas. Este es
// una flor entera, con volumen: dos coronas de pétalos que nacen cerrados, suben, se curvan y se abren hacia afuera, cada uno con su cuenco, su nervio y
// el filo encendido, y el corazón que alumbra desde adentro. El monje queda parado en el medio: la mitad de atrás se pinta detrás de él y la de adelante,
// delante. Se arma una vez por tamaño, apertura y color. `__lotoViejo` vuelve a las púas.
import { RAMPA_LUZ } from './forma_luz';
const G = globalThis as any;
export const hayLoto = () => !G.__lotoViejo && G.__modoAnim === 'b';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((x) => (x + 0.5) / 16);
interface Flor { atras: HTMLCanvasElement; delante: HTMLCanvasElement; ox: number; oy: number }
const flores = new Map<string, Flor>();
function armar(r: number, ap: number, rampa: string): Flor {
  const k = `${r}|${ap}|${rampa}`, g0 = flores.get(k); if (g0) return g0; if (flores.size > 60) flores.clear(); const RX = r * 22.63, W = Math.ceil(RX * 2.5) + 12, H = Math.ceil(RX * 1.75) + 26, cx = W / 2, cy = H - Math.ceil(RX * 0.62) - 8, R = RAMPA_LUZ[rampa] ?? RAMPA_LUZ.oro;
  const capa = () => ({ h: new Float32Array(W * H).fill(-1), }), A = capa(), D = capa();
  // las coronas: [cuántos, giro, largo, ancho, cuánto se abre (rad desde la vertical), dónde nace]
  const cor: number[][] = [[11, 0.14, 1.02, 0.25, 1.32, 0.17], [9, 0.42, 0.8, 0.23, 0.98, 0.13], [6, 0.05, 0.55, 0.17, 0.55, 0.08]], pet: { a: number; c: number }[] = [];
  cor.forEach((q, c) => { for (let i = 0; i < q[0]; i++) pet.push({ a: (i / q[0]) * 6.2832 + q[1], c }); });
  // de atrás hacia adelante; atrás, los de afuera primero; adelante, los de afuera al final
  pet.sort((p, q) => { const s = Math.sin(p.a), t = Math.sin(q.a), za = (s < 0 ? -1 : 1) * (3 - p.c) + s * 0.6, zb = (t < 0 ? -1 : 1) * (3 - q.c) + t * 0.6; return za - zb; });
  for (const p of pet) { const [, , largo, ancho, abre, nace] = cor[p.c], ca = Math.cos(p.a), sa = Math.sin(p.a), L = largo * (0.55 + 0.45 * ap), g = sa < 0 ? A : D, giro = 1; void giro;
    const NS = Math.ceil(L * RX * 1.5), NW = Math.ceil(ancho * RX * 2.4); let ro = nace, z = 0; const fi0 = 0.1 + 0.15 * ap, fi1 = abre * (0.12 + 0.88 * ap) + 0.35 * ap; // (inclinación al nacer y en la punta)
    for (let s = 0; s <= NS; s++) { const v = s / NS, fi = fi0 + (fi1 - fi0) * v ** 0.8, paso = L / NS; ro += Math.sin(fi) * paso; z += Math.cos(fi) * paso; const w = ancho * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.14)) ** 0.75 * (v > 0.86 ? (1 - v) / 0.14 * 0.75 + 0.25 : 1);
      for (let q = -NW; q <= NW; q++) { const u = q / NW, lat = u * w, cu = u * u * w * 0.42, X = (ca * ro - sa * lat) * RX, Y = (sa * ro + ca * lat) * RX * 0.5 - (z + cu) * RX * 0.72, xx = Math.round(cx + X), yy = Math.round(cy + Y); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const borde = Math.abs(u) > 0.84 || v > 0.955, nervio = Math.abs(u) < 0.07 && v > 0.08 && v < 0.8, vena = Math.abs(((Math.abs(u) * 3.2 + v * 5.2) % 1) - 0.5) < 0.09; let h = 0.3 + 0.36 * (1 - v) ** 1.6 + 0.16 * v + (u * (ca > 0 ? -1 : 1) * 0.1) - (sa > 0.2 ? 0.05 : 0); if (vena) h -= 0.06; if (nervio) h += 0.14; if (borde) h = 0.86 + 0.12 * v; else if (Math.abs(u) > 0.68) h -= 0.12; g.h[yy * W + xx] = h; } } }
  const pinta = (g: { h: Float32Array }, luz: boolean) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!, im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer);
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const i = yy * W + xx, b = BAYER[(yy & 3) * 4 + (xx & 3)]; let h = g.h[i]; if (h >= 0) { const f = Math.max(0, Math.min(6, Math.round(h * 6.6 - 0.3 + (b - 0.5) * 0.7))); o[i] = ((235 << 24) | (R[f] & 0xffffff)) >>> 0; continue; }
      // el aire alrededor de cada pétalo y, en la capa de atrás, el corazón que alumbra
      let c1 = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let q = 1; q <= 3; q++) { const a = xx + dx * q, e = yy + dy * q; if (a >= 0 && e >= 0 && a < W && e < H && g.h[e * W + a] >= 0) { c1 = Math.max(c1, 0.3 - q * 0.07); break; } } if (luz) { const e = Math.hypot((xx - cx) / (RX * 0.62), (yy - cy + RX * 0.12) / (RX * 0.42)); if (e < 1) c1 = Math.max(c1, 0.8 * (1 - e) ** 1.2); }
      if (c1 < 0.04 || c1 * 3.6 < b) continue; const f = Math.max(0, Math.min(5, Math.round(c1 * 6.2 + (b - 0.5) * 0.8))); o[i] = ((Math.round(70 + 170 * c1) << 24) | (R[f] & 0xffffff)) >>> 0; }
    x.putImageData(im, 0, 0); return c; };
  const f = { atras: pinta(A, true), delante: pinta(D, false), ox: Math.round(cx), oy: Math.round(cy) }; flores.set(k, f); return f;
}
/** `parte` 1 la mitad de atrás, 2 la de adelante, 0 las dos. `r` casillas, `t` vivido, `d` lo que dura, `a` cuánto tapa. */
export function lotoDeLuz(ctx: CanvasRenderingContext2D, px: number, py: number, r: number, rampa: string, t: number, d: number, parte = 0, a = 1) {
  const ab = Math.min(1, t / 0.55), abre = 1 - (1 - ab) ** 3, fin = Math.max(0, Math.min(1, (d - t) / Math.min(0.6, d * 0.35))); if (fin <= 0) return; const f = armar(Math.round(r * 4) / 4, Math.round(abre * 8) / 8, rampa), a0 = ctx.globalAlpha, X = Math.round(px) - f.ox, Y = Math.round(py) - f.oy - Math.round((1 - fin) * 6), lat = 0.9 + 0.1 * Math.sin(t * 6);
  ctx.globalAlpha = a0 * a * fin * lat * Math.min(1, t / 0.08); if (parte !== 2) ctx.drawImage(f.atras, X, Y); if (parte !== 1) ctx.drawImage(f.delante, X, Y);
  if (t < 0.6) { const l = (1 - t / 0.6) * 0.55; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * a * l; if (parte !== 2) ctx.drawImage(f.atras, X, Y); if (parte !== 1) ctx.drawImage(f.delante, X, Y); ctx.globalCompositeOperation = 'source-over'; } ctx.globalAlpha = a0;
}
G.__loto = { lotoDeLuz, armar };
