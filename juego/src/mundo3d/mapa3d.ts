// El mapa pintado con la tierra de verdad: el relieve con su luz, el agua, los senderos, el brezo y, encima, los signos a tinta de lo que hay (árboles, peñas, casas, horcas, cruces). Va derecho con la pantalla, a punto entero, y solo muestra lo que
// ya se vio, con el borde deshecho. `__mapa3dViejo` vuelve a las líneas de siempre.
import type { Zona } from '../mundo/zona';
import { CAPA, MARGEN, R2, fbm2, type Terreno } from './terreno';

const S = 2, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const COLOR: [number, [number, number, number]][] = [[CAPA.pasto, [96, 98, 56]], [CAPA.turba, [66, 52, 42]], [CAPA.tierra, [138, 104, 68]], [CAPA.musgo, [78, 92, 54]], [CAPA.lajas, [118, 114, 110]], [CAPA.empedrado, [142, 132, 114]], [CAPA.grava, [110, 100, 86]], [CAPA.roca, [78, 76, 82]]];
/** Los signos a tinta. '#' tinta, 'o' su color, '+' su luz. */
const SIGNOS: Record<string, [string[], string, string]> = {
  seco: [['#.#.#', '.###.', '#.##.', '..#..', '..#..'], '#5a4a3a', '#8a7458'], pena: [['.##..', '#++#.', '#+oo#', '####.'], '#74727a', '#a8a6ac'], casa: [['...#...', '..#+#..', '.#+oo#.', '#+ooo.#', '#######', '#+#+o#.', '#+#oo#.'], '#8a4e34', '#c88a58'],
  cruz: [['.#.', '###', '.#.', '.#.'], '#b0a890', '#e0d8c0'], horca: [['####.', '#..#.', '#..o.', '#....', '#....'], '#8a2820', '#c04a38'], ruina: [['#.....', '#+#..#', '#+o#+#', '######'], '#8a8478', '#b8b09c'], carpa: [['..#..', '.#+#.', '#+oo#', '#+#o#'], '#9a5a34', '#d08a50'], piedra: [['.#.', '#+#', '#o#', '#o#', '###'], '#7e8a94', '#b8c8d0'], fuego: [['.+.', '+o+', '###'], '#ff9a30', '#ffe080'], pozo: [['.##.', '#oo#', '####'], '#30505e', '#88a8b0'],
};
const CUAL: [RegExp, string, number][] = [[/^arb_macizo/, 'seco', 3], [/^(arb_paramo|arb_arbol|par_arbol|arb_tronco)/, 'seco', 1], [/^bor_risco/, 'pena', 0.35], [/^(casa_|par_granja|par_molino)/, 'casa', 1], [/^(cem_|cem2_)(cruz|tumba|lapida|obelisco)/, 'cruz', 1], [/horca|empalad|picota|pue_cepo|cabezas_picas/, 'horca', 1], [/^(dec_ruina|campo_muro|par_santuario|tie_estatua)/, 'ruina', 1], [/tienda_bandidos/, 'carpa', 1], [/menhir|dolmen|dec_hito|acto_hito|circulo/, 'piedra', 1], [/fogata|sed_brasa|asador/, 'fuego', 1], [/^par_pozo/, 'pozo', 1]];

export class Mapa3D {
  readonly w: number; readonly h: number; private todo: Uint8ClampedArray; private cv = document.createElement('canvas'); private g: CanvasRenderingContext2D; private img: ImageData; private visto: Uint8Array; private gr: { cv: HTMLCanvasElement; n: number } | null = null; private n = 0;
  constructor(private z: Zona, t: Terreno) {
    const W = z.W, H = z.H, w = (this.w = (W + H) * S), h = (this.h = Math.ceil(((W + H) / 2) * S)), d = (this.todo = new Uint8ClampedArray(w * h * 4)); let m = 0, k = 0; for (let y = 2; y < H; y += 7) for (let x = 2; x < W; x += 7) { m += t.altura(x, y); k++; } m /= k;
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
      const a = (u + 0.5) / S - H, b = ((v + 0.5) / S) * 2, x = (a + b) / 2, y = (b - a) / 2; if (x < 0 || y < 0 || x >= W || y >= H) continue; let r = 0, g = 0, l = 0, s = 0; for (const [c, q] of COLOR) { const e = t.peso(x, y, c); if (e < 0.02) continue; r += q[0] * e; g += q[1] * e; l += q[2] * e; s += e; } if (s < 0.01) { r = 96; g = 98; l = 56; s = 1; } r /= s; g /= s; l /= s;
      if (t.peso(x, y, CAPA.musgo) > 0.4 && fbm2(x * 0.45, y * 0.45, 31) > 0.52) { r = r * 0.45 + 62; g = g * 0.45 + 42; l = l * 0.45 + 66; } // (el brezo en flor)
      const p = t.pendiente(x, y), al = t.altura(x, y), sh = Math.max(0.5, Math.min(1.5, 1 + (p[0] * 0.95 + p[1] * 0.32) * 0.95 + (al - m) * 0.045)); r *= sh; g *= sh; l *= sh;
      const gi = Math.min(t.GW - 1, Math.max(0, Math.round((x + MARGEN) * R2))), gj = Math.min(t.GH - 1, Math.max(0, Math.round((y + MARGEN) * R2))), ag = t.agua[gj * t.GW + gi]; if (ag > -90 && al < ag) { const f = ag - al; if (f < 0.12) { r = 146; g = 160; l = 154; } else { const e = Math.min(1, f * 1.4); r = 74 - 34 * e; g = 112 - 36 * e; l = 132 - 32 * e; } }
      { const gr = r * 0.3 + g * 0.55 + l * 0.15; r = (gr + (r - gr) * 0.82) * 0.8 + 4; g = (gr + (g - gr) * 0.82) * 0.76 + 3; l = (gr + (l - gr) * 0.82) * 0.76 + 6; } // (de noche, y a tinta vieja)
      const o = (v * w + u) * 4, by = (BAYER[(v & 3) * 4 + (u & 3)] / 16 - 0.47) * 15; d[o] = Math.round((r + by) / 15) * 15; d[o + 1] = Math.round((g + by) / 15) * 15; d[o + 2] = Math.round((l + by) / 15) * 15; d[o + 3] = 255;
    }
    const pon = (n: string, cx: number, cy: number) => { const [f, c, c2] = SIGNOS[n], hx = (q: string) => [parseInt(q.slice(1, 3), 16), parseInt(q.slice(3, 5), 16), parseInt(q.slice(5, 7), 16)], C: Record<string, number[]> = { '#': [26, 20, 16], o: hx(c), '+': hx(c2) }, U = Math.round((cx - cy + H) * S - f[0].length / 2), V = Math.round(((cx + cy) / 2) * S - f.length + 1); for (let j = 0; j < f.length; j++) for (let i = 0; i < f[j].length; i++) { const q = C[f[j][i]]; if (!q) continue; const X = U + i, Y = V + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const o = (Y * w + X) * 4; if (!d[o + 3]) continue; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; } };
    const L = z.objetos.map((o) => ({ o, q: CUAL.find((c) => c[0].test(o.id)) })).filter((e) => e.q).sort((a, b) => a.o.cx + a.o.cy - b.o.cx - b.o.cy), ya: [number, number, string][] = [];
    for (const { o, q } of L) { const [, n, cu] = q!, az = ((o.cx * 73 + o.cy * 151) % 97) / 97; if (cu < 1 && az > cu) continue; const ve = Math.max(1, Math.floor(cu)); for (let i = 0; i < ve; i++) { const f = ve > 1 ? (i + 0.5) / ve - 0.5 : 0, x = o.cx + 0.5 + f * (o.hw - 1), y = o.cy + 0.5 + f * (o.hh - 1), U = (x - y) * S, V = ((x + y) / 2) * S; if (ya.some((e) => Math.abs(e[0] - U) < 6 && Math.abs(e[1] - V) < 4)) continue; ya.push([U, V, n]); pon(n, x, y); } }
    this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d')!; this.img = this.g.createImageData(w, h); this.visto = new Uint8Array(z.tw * z.th);
  }
  /** Pasa al dibujo las baldosas recién vistas (y las de al lado, por el borde deshecho). */
  private abre(): void {
    const z = this.z, { w, h } = this, L: number[] = []; for (let i = 0; i < this.visto.length; i++) if (z.explorado[i] && !this.visto[i]) { this.visto[i] = 1; L.push(i); } if (!L.length) return; this.n++; const ex = (i: number, j: number) => (i < 0 || j < 0 || i >= z.tw || j >= z.th ? 0 : this.visto[j * z.tw + i]), D = this.img.data, F = this.todo;
    let u0 = w, u1 = 0, v0 = h, v1 = 0; for (const i of L) { const bx = i % z.tw, by = (i / z.tw) | 0, x0 = bx * 5 - 5, x1 = bx * 5 + 10, y0 = by * 5 - 5, y1 = by * 5 + 10; u0 = Math.min(u0, (x0 - y1 + z.H) * S); u1 = Math.max(u1, (x1 - y0 + z.H) * S); v0 = Math.min(v0, ((x0 + y0) / 2) * S); v1 = Math.max(v1, ((x1 + y1) / 2) * S); }
    u0 = Math.max(0, Math.floor(u0)); v0 = Math.max(0, Math.floor(v0)); u1 = Math.min(w - 1, Math.ceil(u1)); v1 = Math.min(h - 1, Math.ceil(v1));
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const o = (v * w + u) * 4; if (!F[o + 3]) continue; const a = (u + 0.5) / S - z.H, b = ((v + 0.5) / S) * 2, x = (a + b) / 10 - 0.5, y = (b - a) / 10 - 0.5, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, e = (ex(i, j) * (1 - fx) + ex(i + 1, j) * fx) * (1 - fy) + (ex(i, j + 1) * (1 - fx) + ex(i + 1, j + 1) * fx) * fy, q = (e - 0.3) * 2.6 + (BAYER[(v & 3) * 4 + (u & 3)] / 16 - 0.5) * 0.9; if (q < 0.5) { if (q > 0.15) { D[o] = 18; D[o + 1] = 14; D[o + 2] = 12; D[o + 3] = 150; } continue; } D[o] = F[o]; D[o + 1] = F[o + 1]; D[o + 2] = F[o + 2]; D[o + 3] = 255; }
    this.g.putImageData(this.img, 0, 0, u0, v0, u1 - u0 + 1, v1 - v0 + 1);
  }
  /** Lo pinta en `g`, con `q` del mundo al lienzo. */
  pinta(g: CanvasRenderingContext2D, q: (x: number, y: number) => [number, number]): void {
    this.abre(); const z = this.z, [x0] = q(0, z.H), [x1] = q(z.W, 0), [, y0] = q(0, 0), [, y1] = q(z.W, z.H), tr = g.getTransform(), k = ((x1 - x0) * tr.a) / this.w, s = g.imageSmoothingEnabled; let cv = this.cv;
    if (k > 1.5) { /* grande: cada punto entero y con su canto limpio, aunque la medida no sea pareja */ const m = 4; if (!this.gr) this.gr = { cv: document.createElement('canvas'), n: -1 }; if (this.gr.n !== this.n) { const c = this.gr.cv; c.width = this.w * m; c.height = this.h * m; const e = c.getContext('2d')!; e.imageSmoothingEnabled = false; e.drawImage(this.cv, 0, 0, c.width, c.height); this.gr.n = this.n; } cv = this.gr.cv; } else if (this.gr) this.gr = null;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(cv, x0, y0, x1 - x0, y1 - y0); g.imageSmoothingEnabled = s;
  }
}
