// El charco horneado de los muertos (23 dic 2026). Los cuerpos del modo B traen en sus últimos cuadros de morir un charco plano pintado de un pardo
// naranja: con la luz de los fuegos parecía salsa derramada, y desde la sangre nueva (render/sangre_suelo.ts) el piso ya pinta el suyo, que crece, brilla
// y se seca. Acá se le quita al cuadro la primera vez que se ve: los puntos de esos dos colores que llegan hasta el borde de la silueta (las heridas del
// cuerpo, que son del mismo color pero quedan adentro, no se tocan). `__charcoHorneado` lo deja.
import { relDe, type Cuadro } from '../motor/assets';
import { relieveActivo } from './luz_gpu';
import { puntosDe, leeEnHilo } from '../motor/lectura';
const G = globalThis as any;
const guarda = new WeakMap<object, Cuadro>(); let taller: HTMLCanvasElement | null = null;
const POZO = [[91, 30, 0], [73, 17, 4], [73, 25, 4], [71, 21, 4], [100, 25, 5], [86, 14, 8], [109, 21, 7], [93, 18, 2], [82, 13, 5], [90, 20, 7]], PECAS = [[43, 15, 10], [53, 10, 9], [55, 23, 8], [31, 10, 9], [66, 11, 9], [49, 9, 11], [59, 15, 7], [66, 32, 1], [94, 24, 16], [67, 18, 18], [45, 20, 10], [38, 15, 11], [44, 10, 11], [25, 9, 14]];
const cerca = (l: number[][], r: number, g: number, b: number) => { for (const c of l) if (Math.abs(c[0] - r) < 5 && Math.abs(c[1] - g) < 5 && Math.abs(c[2] - b) < 5) return true; return false; };
/** Con la luz avanzada, su relieve recortado igual (se arma cuando hace falta y solo si ya bajó). */
function relieves(r: Cuadro, q: Cuadro, forma: HTMLCanvasElement) {
  for (const [k, suf] of [['rel', '_n'], ['alt', '_h']] as const) { let c: HTMLCanvasElement | null = null; Object.defineProperty(r, k, { configurable: true, enumerable: true, get() { if (c || !relieveActivo()) return c ?? undefined; const im = relDe(q.atlas + suf); if (!im) return undefined; c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const g = c.getContext('2d')!; g.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(forma, 0, 0); return c; } }); }
}
/** (25 dic 2026) Apenas empieza a caer, pide al hilo aparte (motor/lectura.ts) los cuadros del final: leerlos en el momento paraba el juego a esperar a la tarjeta, una vez por cuadro nuevo de cada muerto. */
export function prepararSinCharco(fs: Cuadro[], i: number) {
  if (!leeEnHilo() || i >= fs.length * 0.6 || G.__charcoHorneado || G.__sangreVieja || G.__modoAnim !== 'b') return;
  for (let k = Math.ceil(fs.length * 0.6); k < fs.length; k++) { const q = fs[k]; if (q?.img && !guarda.has(q) && (/^b/.test(q.atlas) || G.__charcoTodos)) puntosDe(q); }
}
/** El mismo cuadro sin el charco. Solo los últimos del morir (`i` de `n`) y solo en el modo B. */
export function sinCharco(q: Cuadro | undefined, i: number, n: number): Cuadro | undefined {
  if (!q || G.__charcoHorneado || G.__sangreVieja || G.__modoAnim !== 'b' || i < n * 0.6 || !q.img || !/^b/.test(q.atlas) && !G.__charcoTodos) return q; const g0 = guarda.get(q); if (g0) return g0;
  try { const W = q.w, H = q.h, N = W * H; if (W < 4 || H < 4 || N > 200000) return q; taller ??= document.createElement('canvas'); if (taller.width < W) taller.width = W; if (taller.height < H) taller.height = H; const t = taller.getContext('2d', { willReadFrequently: true })!; const P = puntosDe(q, true); if (P === null) return q; /* (viene en camino) */ if (!P) { t.clearRect(0, 0, W, H); t.drawImage(q.img, q.x, q.y, W, H, 0, 0, W, H); } const im = P ? new ImageData(P as any, W, H) : t.getImageData(0, 0, W, H), d = im.data, c = new Uint8Array(N);
    for (let k = 0, p = 0; k < N; k++, p += 4) c[k] = d[p + 3] < 40 ? 0 : cerca(POZO, d[p], d[p + 1], d[p + 2]) ? 1 : cerca(PECAS, d[p], d[p + 1], d[p + 2]) ? 2 : 3;
    // cada mancha entera (el charco con su ribete oscuro): sale si es de verdad un charco (muchos puntos de los suyos) y toca lo vacío, o si es tan grande
    // que no puede ser una herida (lo que quedó encerrado entre un brazo y el cuerpo)
    const fuera = new Uint8Array(N), visto = new Uint8Array(N), cola: number[] = []; let sacados = 0;
    for (let k0 = 0; k0 < N; k0++) { if (c[k0] !== 1 || visto[k0]) continue; cola.length = 0; cola.push(k0); visto[k0] = 1; let n1 = 0, borde = false;
      for (let z = 0; z < cola.length; z++) { const k = cola[z], x = k % W; if (c[k] === 1) n1++; for (const v of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]) { if (v < 0 || v >= N || !c[v]) { borde = true; continue; } if (!visto[v] && (c[v] === 1 || c[v] === 2 && c[k] === 1)) { visto[v] = 1; cola.push(v); } } }
      if (n1 >= 26 && (borde || n1 >= 80) && n1 >= cola.length * 0.4) { for (const k of cola) fuera[k] = 1; sacados += n1; } }
    if (sacados < 26) { guarda.set(q, q); return q; }
    // el hilo del ribete que queda suelto: lo oscuro que tiene el charco sacado de un lado y lo vacío del otro
    const nada = (v: number) => v < 0 || v >= N || !c[v] || fuera[v] > 0; for (let v = 0; v < 3; v++) { cola.length = 0; for (let k = 0; k < N; k++) if (!fuera[k] && c[k] === 2) { const x = k % W, a = x > 0 ? k - 1 : -1, b = x < W - 1 ? k + 1 : -1, n = (nada(a) ? 1 : 0) + (nada(b) ? 1 : 0) + (nada(k - W) ? 1 : 0) + (nada(k + W) ? 1 : 0); if (n >= 2 && (n > 2 || [a, b, k - W, k + W, k - W - 1, k - W + 1, k + W - 1, k + W + 1].some((z) => z >= 0 && z < N && fuera[z]))) cola.push(k); } for (const k of cola) fuera[k] = 1; }
    for (let k = 0, p = 3; k < N; k++, p += 4) if (fuera[k]) d[p] = 0; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d')!.putImageData(im, 0, 0); const r: Cuadro = { ...q, img: cv, atlas: 'sincharco', x: 0, y: 0 }; guarda.set(q, r); relieves(r, q, cv); G.__sinCharcoN = (G.__sinCharcoN ?? 0) + 1; return r; } catch { return q; }
}
