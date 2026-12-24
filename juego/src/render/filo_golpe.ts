// El filo rojo del golpe (pulido visual, 30 nov 2026). Antes era un contorno duro de un punto, todo del mismo rojo (en cámara
// lenta, un contorno de historieta). Ahora es una herida de luz en pixel: el canto de la silueta encendido, más vivo y casi
// naranja del lado de donde vino el golpe (y con un punto de luz donde ese canto mira arriba), un halo oscuro de un punto
// afuera, y hacia adentro dos escalones que caen (rojo hondo, después sangre a media luz) con unas brasas sueltas del lado del
// golpe. Todo a puntos del cuadro, armado una vez por cuadro y por rumbo del golpe (8). Se apaga en dos tiempos: lo de adentro
// primero, el canto después. `__filoPlano` vuelve al contorno de antes (lo dibuja render/heroe_vivo.ts).
import type { Cuadro } from '../motor/assets';
import type { Mascara } from './electro';

export interface FiloGolpe { canto: HTMLCanvasElement; dentro: HTMLCanvasElement }
const cache = new WeakMap<Cuadro, Map<number, FiloGolpe>>();
const hsh = (a: number, b: number, c = 0) => { let x = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };

/**
 * Las dos capas del filo para este cuadro, con un margen de un punto alrededor (el lienzo mide w + 2 por h + 2: se pega en
 * ox - esc, oy - esc). `gx`, `gy`: hacia dónde va el golpe en la pantalla (del que pega al héroe), normalizado o 0.
 */
export function filoGolpe(q: Cuadro, M: Mascara, gx: number, gy: number): FiloGolpe {
  const rumbo = gx || gy ? (Math.round(Math.atan2(gy, gx) / (Math.PI / 4)) + 8) % 8 : 8;
  let m = cache.get(q); if (!m) { m = new Map(); cache.set(q, m); }
  const ya = m.get(rumbo); if (ya) return ya;
  const { w, h, a } = M, W = w + 2, H = h + 2;
  // la distancia al canto, hacia adentro (1 el canto, 2 y 3 los escalones), por capas desde el borde
  const dist = new Uint8Array(w * h);
  let frente: number[] = [];
  for (let n = 0; n < M.borde.length; n++) { dist[M.borde[n]] = 1; frente.push(M.borde[n]); }
  for (let d = 2; d <= 4; d++) {
    const sig: number[] = [];
    for (const i of frente) { const x = i % w; for (const j of [i - 1, i + 1, i - w, i + w]) { if (j < 0 || j >= w * h || (j === i - 1 && x === 0) || (j === i + 1 && x === w - 1)) continue; if (a[j] && !dist[j]) { dist[j] = d; sig.push(j); } } }
    frente = sig;
  }
  // el centro de la silueta: el lado del golpe es el que mira hacia de donde vino (contra gx, gy)
  let cx = 0, cy = 0, n0 = 0; for (let i = 0; i < w * h; i++) if (a[i]) { cx += i % w; cy += (i / w) | 0; n0++; } cx /= n0 || 1; cy /= n0 || 1;
  const ancho = Math.max(4, Math.sqrt(n0) * 0.6);
  const lado = (x: number, y: number) => (rumbo === 8 ? 0.5 : Math.max(0, Math.min(1, 0.5 - ((x - cx) * gx + (y - cy) * gy * 1.4) / ancho)));
  const C = new Uint8ClampedArray(W * H * 4), Dn = new Uint8ClampedArray(W * H * 4);
  const pon = (B: Uint8ClampedArray, x: number, y: number, r: number, g: number, b: number, al: number) => { const o = ((y + 1) * W + x + 1) * 4; B[o] = r; B[o + 1] = g; B[o + 2] = b; B[o + 3] = Math.round(Math.max(0, Math.min(1, al)) * 255); };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const dentro = x >= 0 && y >= 0 && x < w && y < h && a[y * w + x];
    const s = lado(x, y);
    if (!dentro) {
      // el halo oscuro de afuera: solo pegado al canto (4 vecinos), más fuerte del lado del golpe
      let pega = false; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ax, yy = y + ay; if (xx >= 0 && yy >= 0 && xx < w && yy < h && a[yy * w + xx]) { pega = true; break; } }
      if (pega) pon(C, x, y, 96, 6, 6, 0.32 + 0.4 * s);
      continue;
    }
    const i = y * w + x, d = dist[i];
    if (d === 1) {
      // el canto: rojo vivo, naranja del lado del golpe; donde mira arriba y da al golpe, el punto de luz
      const arriba = y === 0 || !a[i - w];
      if (arriba && s > 0.62) pon(C, x, y, 255, 178, 120, 1);
      else pon(C, x, y, 228 + 27 * s, 34 + 66 * s, 20 + 30 * s, 0.82 + 0.18 * s);
    } else if (d === 2) {
      // el primer escalón: rojo hondo, con alguna brasa suelta del lado del golpe
      if (s > 0.55 && hsh(x, y, 9) < 0.14) pon(Dn, x, y, 255, 120, 60, 0.9);
      else pon(Dn, x, y, 186, 20, 12, 0.5 + 0.38 * s);
    } else if (d === 3) {
      pon(Dn, x, y, 128, 10, 8, 0.24 + 0.32 * s);
    } else if (d === 4) { if (s > 0.55 && hsh(x, y, 13) < 0.06) pon(Dn, x, y, 236, 80, 40, 0.7); else if (s > 0.5) pon(Dn, x, y, 90, 6, 6, 0.18 * s); }
  }
  const lz = (B: Uint8ClampedArray) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d')!.putImageData(new ImageData(B as any, W, H), 0, 0); return cv; };
  const r: FiloGolpe = { canto: lz(C), dentro: lz(Dn) };
  if (m.size > 9) m.clear();
  m.set(rumbo, r);
  return r;
}
