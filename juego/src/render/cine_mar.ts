// El mar que vuelve de golpe (la toma `mar` de la película del acto 6): una lámina de agua de verdad que entra por la arena, punto por
// punto y a la grilla del dibujo. Antes era un velo azul liso con una línea de puntos. Ahora:
//  - el frente entra en lenguas desparejas, con su cresta de espuma, la baba que deja atrás y la arena que se oscurece mojada delante;
//  - detrás el agua es honda y oscura, corre hacia donde entra (hebras que se frenan cuando se llena) y la luna le saca escamas;
//  - la espuma es encaje (la red entre burbujas), tupida contra el frente y rala atrás, y se junta alrededor del casco, que la parte en
//    dos y deja su estela;
//  - lo playo deja ver la arena por trama, nunca un velo parejo.
// Sin DOM en el cálculo. `__marViejo` vuelve al de antes.
const AGUA = ['#03060b', '#060d15', '#0a1620', '#0f212d', '#152e3b', '#1e3f4b', '#2b545e', '#406f76', '#5f8f93', '#8bb2b1', '#bdd6d0', '#e6f1ea', '#ffffff'];
const pal = new Uint32Array(AGUA.length); AGUA.forEach((h, i) => { const n = parseInt(h.slice(1), 16); pal[i] = (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); });
const nP = AGUA.length - 1, MOJADA = [10, 9, 10];
const BAYER = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16));
const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), paso = (a: number, b: number, v: number) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const NT = 256;
const dado = (s: number) => { let q = (s * 2654435761) >>> 0; return () => { q = (q + 0x6d2b79f5) >>> 0; let t = Math.imul(q ^ (q >>> 15), 1 | q); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function mosaico(sem: number, oct: number, fx: number, fy: number): Float32Array {
  const r = dado(sem), o = new Float32Array(NT * NT); let amp = 1, tot = 0;
  for (let k = 0; k < oct; k++, fx *= 2, fy *= 2) {
    const g = new Float32Array(fx * fy); for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < NT; y++) { const Y = (y * fy) / NT, y0 = Y | 0, ty = Y - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % fy) * fx, b = ((y0 + 1) % fy) * fx; for (let x = 0; x < NT; x++) { const X = (x * fx) / NT, x0 = X | 0, tx = X - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % fx; o[y * NT + x] += amp * ((g[a + x0] * (1 - sx) + g[a + x1] * sx) * (1 - sy) + (g[b + x0] * (1 - sx) + g[b + x1] * sx) * sy); } }
    tot += amp; amp *= 0.55;
  }
  for (let i = 0; i < o.length; i++) o[i] /= tot; return o;
}
/** La red de la espuma: 1 en la pared entre burbuja y burbuja, 0 en el medio. */
function red(sem: number, base: number): Float32Array {
  const r = dado(sem), o = new Float32Array(NT * NT).fill(0);
  for (let k = 0, f = base, amp = 1; k < 2; k++, f *= 2, amp *= 0.6) {
    const px = new Float32Array(f * f), py = new Float32Array(f * f); for (let i = 0; i < f * f; i++) { px[i] = r(); py[i] = r(); }
    for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { const fx = (x * f) / NT, fy = (y * f) / NT, x0 = Math.floor(fx), y0 = Math.floor(fy); let d1 = 9, d2 = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((y0 + j + f) % f) * f + ((x0 + i + f) % f), dx = x0 + i + px[q] - fx, dy = y0 + j + py[q] - fy, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } o[y * NT + x] = Math.max(o[y * NT + x], amp * (1 - sat((d2 - d1) * 3.4))); }
  }
  return o;
}
const lee = (t: Float32Array, u: number, v: number) => { const x = Math.floor(u), y = Math.floor(v), fx = u - x, fy = v - y, a = (y & 255) << 8, b = ((y + 1) & 255) << 8, x0 = x & 255, x1 = (x + 1) & 255; return (t[a + x0] * (1 - fx) + t[a + x1] * fx) * (1 - fy) + (t[b + x0] * (1 - fx) + t[b + x1] * fx) * fy; };
const cerca = (t: Float32Array, u: number, v: number) => t[((v & 255) << 8) + (u & 255)];

export class MarEntra {
  readonly px: Uint8ClampedArray; private p32: Uint32Array;
  private lar = mosaico(5, 4, 3, 10); private man = mosaico(9, 5, 4, 4); private esp = red(13, 9);
  /** `W` x `H` puntos del dibujo; el casco: medio largo y medio ancho en las coordenadas l (a lo ancho de la pantalla) y s (hacia la cámara). */
  constructor(readonly W: number, readonly H: number, private casco: { l: number; s: number; ls: number; ss: number }) { this.px = new Uint8ClampedArray(W * H * 4); this.p32 = new Uint32Array(this.px.buffer); }
  /** `t` segundos desde que entra el mar; (ox, oy) el punto del lienzo donde cae el ancla. Devuelve si pintó algo. */
  pinta(t: number, ox: number, oy: number) {
    const { W, H, p32, lar, man, esp, casco: K } = this; p32.fill(0); if (t <= 0) return false;
    // el frente (en s, hacia la cámara): entra rápido, frena, y late un poco cuando ya llenó; la corriente es lo que lleva andado
    const u = Math.min(1, t / 4.6), F = 26 - 62 * (1 - (1 - u) ** 2.3) + Math.sin(t * 0.8) * 0.35, corre = 9.5 * (1 - Math.exp(-t / 2.4)) + t * 0.45, lleno = paso(2.6, 5.4, t);
    for (let x = 0; x < W; x++) {
      const l = (x - ox) / 16;
      // las lenguas: anchas y lentas, con el borde roto en chico
      const f = F + (lee(man, l * 5.2 + 40, t * 2.2) - 0.5) * 11 + (lee(man, l * 21 + 90, 50 + t * 5) - 0.5) * 2.4 + (lee(man, l * 90, 120 + t * 9) - 0.5) * 0.7;
      const y0 = Math.max(0, Math.floor(oy + (f - 2.4) * 8));
      for (let y = y0; y < H; y++) {
        const s = (y - oy) / 8, d = s - f, b = BAYER[((y & 3) << 2) + (x & 3)], i = y * W + x;
        // la arena que se oscurece delante del agua (lo que ya mojó la lengua anterior)
        if (d < 0) { const m = (1 + d / 2.4) * 0.62; if (m > b) p32[i] = (150 << 24) | (MOJADA[2] << 16) | (MOJADA[1] << 8) | MOJADA[0]; continue; }
        // el casco parte el agua: lo de adentro no es agua, y su borde junta espuma (más del lado por donde entra)
        const kl = (l - K.l) / K.ls, ks = (s - K.s) / K.ss, kr = Math.sqrt(kl * kl + ks * ks), cas = kr < 1 ? 0 : (kr - 1) * 1.9;
        const hondo = 1 - Math.exp(-d / 5.5), v = s + corre;
        // dos juegos de hebras: a lo largo de la corriente y cruzadas; su diferencia es la escama que mira a la luna
        const h1 = lee(lar, l * 15 + Math.sin(v * 0.9) * 2, v * 34), h2 = lee(man, l * 26 + t * 7, v * 31 - t * 5), h3 = lee(lar, l * 15 + 3 + Math.sin(v * 0.9) * 2, v * 34 + 5);
        let q = 0.17 + 0.16 * (1 - hondo) + (h1 - 0.5) * 0.34 + (h2 - 0.5) * 0.2 + (h1 - h3) * 0.9 * (0.5 + 0.5 * lleno); const brilla = paso(0.62, 0.86, h1 * 0.6 + h2 * 0.5); q += brilla * 0.34;
        // la espuma: la cresta, el encaje que queda atrás y lo que se junta en el casco
        const gr = cerca(man, Math.floor(l * 74 + 31), Math.floor(v * 66)), e1 = cerca(esp, Math.floor(l * 30 + (h2 - 0.5) * 34 + (gr - 0.5) * 9), Math.floor(v * 24 + (h1 - 0.5) * 30 + (gr - 0.5) * 7)) * (0.5 + 0.98 * gr), manch = lee(man, l * 9 + 200, v * 8 + 60);
        const cresta = d < 0.9 ? 1 : 0, baba = Math.exp(-(d - 0.9) / (3.2 + 5 * (1 - lleno))) * 0.95 + paso(0.55, 0.78, manch) * 0.42 * (1 - 0.35 * lleno), torno = cas > 0 && cas < 1.6 ? (1 - cas / 1.6) * (0.75 + 0.25 * Math.sin(l * 3 + t * 5)) : 0, estela = ks < 0 && Math.abs(kl) < 1.1 ? Math.exp(ks * 0.5) * 0.35 * paso(1, 1.4, kr) : 0;
        const fu = Math.max(baba, torno, estela);
        if (cresta) q = Math.max(q, 0.72 + 0.35 * e1 - d * 0.18); else if (e1 > 1 - fu * 0.98) q = Math.max(q, 0.5 + 0.5 * fu * (0.55 + 0.6 * e1));
        // lo playo deja ver la arena por trama; lo hondo tapa
        if (!cresta && q < 0.5 && 0.42 + hondo * 0.75 < b) continue;
        p32[i] = pal[Math.min(nP, Math.max(0, Math.floor(sat(q) * nP + b * 0.92)))];
      }
    }
    return true;
  }
}
