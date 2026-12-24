// El equipo gastado que se nota (pulido visual, 30 nov 2026). Con poca durabilidad (menos del 25 %) el arma se ve mellada y
// opaca y la armadura apagada; rota (durabilidad 0), más fuerte: mellas hondas, óxido y la armadura casi sin brillo. No se
// repinta nada: se arma UNA vez por cuadro del sprite (y por grado de desgaste) una capa a puntos del cuadro con los mismos
// colores del sprite pasados por el desgaste, y se pega encima sin suavizar (a puntos enteros, como la suciedad). Por cuadro de
// pantalla cuesta un drawImage; armar una capa nueva, leer el cuadro una vez (como mucho 2 por cuadro de pantalla).
// Lo usan el héroe en el mundo (render/heroe_vivo.ts) y el muñeco del inventario (ui/muneco.ts). `__desgasteViejo` lo apaga.
import type { DatosHeroe, Casilla } from '../juego/heroe';
import type { Objeto } from '../juego/objetos';

/** 0 sano, 1 gastado (menos del 25 %), 2 roto. Lo indestructible y lo que no se gasta, 0. */
export function gradoDesgaste(o: Objeto | undefined | null): 0 | 1 | 2 {
  if (!o || !o.durabMax || o.stats?.some((s) => s[0] === 'durabilidad_infinita')) return 0;
  if (o.durab <= 0) return 2;
  return o.durab / o.durabMax < 0.25 ? 1 : 0;
}
const ARMADURA: Casilla[] = ['torso', 'cabeza', 'manos', 'pies', 'cinturon', 'izq'];
/** Lo gastado de lo que lleva: [arma, armadura]. La armadura va por la peor pieza, con el pecho y el casco mandando. */
export function desgasteDe(d: DatosHeroe): [number, number] {
  if ((window as any).__desgasteViejo) return [0, 0];
  const f = (window as any).__desgasteFijo as [number, number] | undefined; if (f) return f;
  const a = gradoDesgaste(d.equipo.arma);
  let ar = 0;
  for (const c of ARMADURA) { const o = d.equipo[c]; if (!o || (c === 'izq' && o.dano)) continue; const g = gradoDesgaste(o); ar = Math.max(ar, c === 'torso' || c === 'cabeza' ? g : Math.min(g, 1)); }
  // (un escudo en la izquierda es armadura; un arma en la izquierda, arma)
  const iz = d.equipo.izq; const ai = iz?.dano ? gradoDesgaste(iz) : 0;
  return [Math.max(a, ai), ar];
}

interface Img { img: CanvasImageSource; x: number; y: number; w: number; h: number; ax: number; ay: number; hoja?: number[] }
/**
 * Las cuatro capas de un cuadro, todas del tamaño del cuadro: `mul` (se multiplica: oscurece apenas), `tope` (con 'darken': lo
 * claro no pasa de ahí, se va el brillo), `sat` (con 'saturation': gris, se va el color) y `marcas` (encima tal cual: mellas,
 * óxido, rayones). Operan sobre lo que ya está pintado (el héroe con su luz y su realce), así no se pierde nada de eso.
 */
export interface CapasDesgaste { mul: HTMLCanvasElement; tope: HTMLCanvasElement; sat: HTMLCanvasElement; marcas: HTMLCanvasElement }
const capas = new WeakMap<object, Map<string, CapasDesgaste | null>>();
let lector: CanvasRenderingContext2D | null = null, tic = 0, hechas = 0;
export const costoDesgaste = { arma: 0, n: 0, ms: 0, dib: 0, msDib: 0 };
const hsh = (a: number, b: number, c = 0) => { let x = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const lz = (w: number, h: number, d: Uint8ClampedArray) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d')!.putImageData(new ImageData(d as any, w, h), 0, 0); return cv; };

/** Las capas del desgaste de este cuadro (null si no hace falta o si no se pudo leer todavía). `esc`: puntos del cuadro por punto del cuadro del juego (el muñeco va a K). */
export function capaDesgaste(q: Img, arma: number, armadura: number, esc = 1, fuera?: Uint8Array | null): CapasDesgaste | null {
  // (`fuera`: los puntos que no son armadura, del esqueleto del cuadro (render/partes_heroe.ts): la cara, la cabeza sin casco y
  // las manos sin guantes. Sin eso el desgaste de la armadura apagaba también la cara)
  if (!arma && !armadura) return null;
  const im = q.img as any; if (!im || q.w < 2 || q.h < 2) return null;
  let m = capas.get(im); if (!m) { m = new Map(); capas.set(im, m); }
  const k = `${q.x},${q.y},${q.w},${q.h}|${arma}${armadura}${fuera ? 'f' + fuera.length : ''}`;
  if (m.has(k)) return m.get(k)!;
  const ahora = performance.now(); if (ahora - tic > 8) { tic = ahora; hechas = 0; }
  if (hechas >= 2) return null;
  hechas++;
  const t0 = performance.now();
  if (!lector) { const cv = document.createElement('canvas'); lector = cv.getContext('2d', { willReadFrequently: true })!; }
  const L = lector, cvL = L.canvas;
  if (cvL.width < q.w || cvL.height < q.h) { cvL.width = Math.max(cvL.width, q.w); cvL.height = Math.max(cvL.height, q.h); }
  let D: Uint8ClampedArray;
  try { L.globalCompositeOperation = 'copy'; L.drawImage(im, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); D = L.getImageData(0, 0, q.w, q.h).data; } catch { m.set(k, null); return null; }
  const { w, h } = q, N = w * h * 4;
  const MUL = new Uint8ClampedArray(N), TOP = new Uint8ClampedArray(N), SAT = new Uint8ClampedArray(N), MAR = new Uint8ClampedArray(N);
  // el tramo vivo del arma (la hoja, la cabeza del hacha o la maza), en puntos del cuadro
  const hj = q.hoja; let hx0 = 0, hy0 = 0, hx1 = 0, hy1 = 0, hay = false;
  if (arma && hj && hj.length >= 9) { hx0 = q.ax + hj[5]; hy0 = q.ay + hj[6]; hx1 = q.ax + hj[7]; hy1 = q.ay + hj[8]; hay = true; }
  const dx = hx1 - hx0, dy = hy1 - hy0, L2 = dx * dx + dy * dy || 1, R = 1.7 * Math.max(1, esc), largo = Math.hypot(dx, dy);
  const enHoja = (x: number, y: number) => { if (!hay) return -1; const u = ((x - hx0) * dx + (y - hy0) * dy) / L2; if (u < -0.04 || u > 1.06) return -1; const px = hx0 + dx * u - x, py = hy0 + dy * u - y; return px * px + py * py <= R * R ? u : -1; };
  const A = (i: number) => i >= 0 && i < w * h && D[i * 4 + 3] > 90;
  const g = Math.max(1, Math.round(esc)); // el grano de las mellas y el óxido, a la escala del dibujo
  const lum = (B: Uint8ClampedArray, o: number) => 0.3 * B[o] + 0.59 * B[o + 1] + 0.11 * B[o + 2];
  const pon = (B: Uint8ClampedArray, o: number, r: number, gg: number, b: number, a: number) => { B[o] = r; B[o + 1] = gg; B[o + 2] = b; B[o + 3] = a; };
  let nArma = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!A(i)) continue;
    const o = i * 4, al = D[o + 3];
    const u = enHoja(x, y);
    if (u >= 0) {
      nArma++;
      // el arma opaca: el metal pierde el color y el filo encendido (no pasa de un gris medio), y se mella: bocados oscuros a lo
      // largo del canto (más y más hondos rota), herrumbre en puntos y, rota, una grieta que la cruza
      const rota = arma === 2, tp = rota ? 122 : 158;
      pon(MUL, o, rota ? 196 : 222, rota ? 186 : 214, rota ? 172 : 204, al);
      pon(TOP, o, tp + 6, tp, tp - 12, al);
      pon(SAT, o, 128, 128, 128, Math.round(al * (rota ? 0.8 : 0.55)));
      const borde = !A(i - 1) || !A(i + 1) || !A(i - w) || !A(i + w);
      const cel = Math.floor((u * largo) / (2 * g));
      if (borde && hsh(cel, 17, arma) < (rota ? 0.45 : 0.24)) pon(MAR, o, 22, 17, 15, 255);
      else if (borde && hsh(cel, 18, arma) < 0.18) pon(MAR, o, 52, 44, 38, 230);
      else if (hsh(Math.floor(x / g), Math.floor(y / g), 31) < (rota ? 0.17 : 0.06)) pon(MAR, o, 116, 60, 28, 235);
      else if (rota && Math.abs(u - 0.58) * largo < 0.8 * g) pon(MAR, o, 30, 24, 20, 240);
    } else if (armadura && !(fuera && fuera[i])) {
      // la armadura apagada: pierde saturación y sobre todo el brillo (lo claro no pasa del tope); rota, rayones y óxido
      const rota = armadura === 2, tp = rota ? 150 : 182;
      pon(MUL, o, rota ? 214 : 236, rota ? 206 : 230, rota ? 194 : 222, al);
      pon(TOP, o, tp + 4, tp, tp - 10, al);
      pon(SAT, o, 128, 128, 128, Math.round(al * (rota ? 0.55 : 0.32)));
      if (rota) {
        const hx = Math.floor(x / g), hy = Math.floor(y / g), mx = hx >> 1, my = hy >> 1;
        // rayones cortos en diagonal y manchas de óxido de 2 x 2 (con su borde más oscuro), no puntos sueltos que se leen como ruido
        const oxido = hsh(mx, my, 43) < 0.07, borde = oxido && hsh(hx, hy, 44) < 0.35;
        if (hsh(hx - hy, Math.floor((hx + hy) / 5), 41) < 0.03) pon(MAR, o, 120, 112, 100, 140);
        else if (oxido && lum(D, o) > 40) pon(MAR, o, borde ? 70 : 104, borde ? 34 : 54, borde ? 18 : 26, borde ? 220 : 170);
      }
    }
  }
  const r: CapasDesgaste = { mul: lz(w, h, MUL), tope: lz(w, h, TOP), sat: lz(w, h, SAT), marcas: lz(w, h, MAR) };
  m.set(k, r);
  costoDesgaste.n++; costoDesgaste.ms += performance.now() - t0; costoDesgaste.arma = nArma;
  return r;
}
/** Pega las capas sobre el cuadro ya pintado en (x, y) con ancho y alto (w, h), sin suavizar. */
export function pegarDesgaste(c: CanvasRenderingContext2D, d: CapasDesgaste, x: number, y: number, w: number, h: number) {
  const t0 = performance.now();
  c.save(); c.imageSmoothingEnabled = false;
  c.globalCompositeOperation = 'multiply'; c.drawImage(d.mul, x, y, w, h);
  c.globalCompositeOperation = 'darken'; c.drawImage(d.tope, x, y, w, h);
  c.globalCompositeOperation = 'saturation'; c.drawImage(d.sat, x, y, w, h);
  c.globalCompositeOperation = 'source-over'; c.drawImage(d.marcas, x, y, w, h);
  c.restore();
  costoDesgaste.dib++; costoDesgaste.msDib += performance.now() - t0;
}
(window as any).__desgaste = costoDesgaste;
