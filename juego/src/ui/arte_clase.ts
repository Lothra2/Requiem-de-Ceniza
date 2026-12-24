// El arte pintado de cada clase (12 dic 2026): una lámina de óleo pasada a pixel (juego/hornear/arte_clases.py, de las imágenes
// de Higgsfield de arte_clases_hf.py) que acompaña la ficha en la pantalla de crear y en la vigilia, como las cartas de clase de
// los ARPG. Se pega a puntos enteros del aparato: de los dos tamaños horneados (192 x 288 y 144 x 216) va el que, a un número
// entero de puntos por pixel, queda más grande sin pasarse del hueco. Al cambiar de clase la nueva sube con un barrido de brasa
// de abajo hacia arriba sobre la anterior (canto mordido de pixel que arde, chispas que se sueltan). Respira apenas con la luz
// de la fogata. `__claseSinArte` vuelve a lo de antes (sin lámina).
import { ctx } from '../nucleo/lienzo';
import { imagenPortada } from './portada';
import { acc } from '../nucleo/accesible';

const TAMS: [string, number, number][] = [['', 192, 288], ['_m', 144, 216]];
const DUR = 0.75; // el barrido entero, en segundos
export const sinArteClase = () => !!(window as any).__claseSinArte;
const img = (c: string, suf: string) => imagenPortada(`clases/${c}${suf}.webp`);
/** Pide las láminas (todas las clases, los dos tamaños): son unos 30 KB cada una. */
export function precargarArteClases(clases: string[]) { for (const c of clases) for (const [suf] of TAMS) img(c, suf); }

type Estado = { actual: string; previa: string | null; t0: number; comp: HTMLCanvasElement | null };
const est = new Map<string, Estado>(); // por pantalla (crear, vigilia): cada una lleva su barrido
const hs = (n: number, s: number) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * Dibuja la lámina de `clase` dentro del hueco (x, y, wMax, hMax) en puntos lógicos. `busto` es la parte de arriba que se
 * muestra (1 entera; en el teléfono va recortada al busto). `alin` la pega a un lado del hueco. `luz` el color de la clase y
 * `pul` el latido de la fogata. Devuelve el rectángulo dibujado (lógico) o null si todavía no bajó.
 */
export function laminaClase(pant: string, clase: string, x: number, y: number, wMax: number, hMax: number, t: number,
  o: { busto?: number; alin?: 'izq' | 'centro' | 'der'; valin?: 'arriba' | 'abajo'; luz?: [number, number, number]; pul?: number; marco?: boolean } = {}): { x: number; y: number; w: number; h: number } | null {
  if (sinArteClase()) return null;
  let e = est.get(pant);
  if (!e) { e = { actual: clase, previa: null, t0: t, comp: null }; est.set(pant, e); }
  if (e.actual !== clase) { e.previa = e.actual; e.actual = clase; e.t0 = t; }
  if (t < e.t0) e.t0 = t;
  const busto = o.busto ?? 1, m = ctx.getTransform(), D = m.a || 1;
  // el tamaño: el más grande que a puntos enteros entra en el hueco
  let mejor: { suf: string; A: number; Hh: number; s: number } | null = null;
  for (const [suf, A, Hh] of TAMS) {
    const s = Math.floor(Math.min((wMax * D) / A, (hMax * D) / (Hh * busto)));
    if (s < 1) continue;
    if (!mejor || A * s > mejor.A * mejor.s || (A * s === mejor.A * mejor.s && A > mejor.A)) mejor = { suf, A, Hh, s };
  }
  if (!mejor) return null;
  const { suf, A, Hh, s } = mejor, filas = Math.round(Hh * busto);
  const im = img(clase, suf); if (!im) return null;
  const prev = e.previa ? img(e.previa, suf) : null;
  // armar el cuadro a la resolución de la lámina (el barrido y la brasa a pixel de la lámina)
  if (!e.comp) e.comp = document.createElement('canvas');
  const cv = e.comp; if (cv.width !== A || cv.height !== filas) { cv.width = A; cv.height = filas; }
  const c = cv.getContext('2d')!; c.imageSmoothingEnabled = false; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.clearRect(0, 0, A, filas);
  const k = Math.max(0, Math.min(1, (t - e.t0) / DUR));
  if (k >= 1) { c.drawImage(im, 0, 0, A, filas, 0, 0, A, filas); e.previa = null; }
  else {
    // lo de antes se queda (si lo había) y se apaga un poco mientras lo de ahora sube desde abajo con el canto mordido
    if (prev) { c.globalAlpha = 1 - 0.55 * k; c.drawImage(prev, 0, 0, A, filas, 0, 0, A, filas); c.globalAlpha = 1; }
    const ku = k * k * (3 - 2 * k), base = filas * (1.12 - ku * 1.3), cb = 3; // columnas de a 3 pixeles
    const bordes: number[] = [];
    for (let cx = 0; cx < A; cx += cb) {
      const u = cx / 18, i0 = Math.floor(u), fu = u - i0, ondas = (hs(i0, 7) * (1 - fu) + hs(i0 + 1, 7) * fu - 0.5) * 20; // (mordida suave entre nudos cada 18 px, y un grano chico)
      const mord = ondas + (hs(cx * 0.13, 3) - 0.5) * 5 + Math.sin(cx * 0.07 + t * 4) * 2.5;
      const b = Math.round(Math.max(-30, Math.min(filas, base + mord)));
      bordes.push(b);
      if (b < filas) c.drawImage(im, cx, Math.max(0, b), cb, filas - Math.max(0, b), cx, Math.max(0, b), cb, filas - Math.max(0, b));
    }
    // el canto que arde: un pixel blanco amarillo, dos naranjas y un rojo que se apaga hacia arriba
    c.globalCompositeOperation = 'lighter';
    const fuerza = 1 - Math.max(0, (k - 0.82) / 0.18);
    bordes.forEach((b, i) => {
      if (b <= 0 || b >= filas) return; const x0 = i * cb;
      c.fillStyle = `rgba(255,240,170,${0.95 * fuerza})`; c.fillRect(x0, b, cb, 1);
      c.fillStyle = `rgba(255,150,50,${0.8 * fuerza})`; c.fillRect(x0, b - 2, cb, 2);
      c.fillStyle = `rgba(170,40,10,${0.6 * fuerza})`; c.fillRect(x0, b - 4, cb, 2);
      c.fillStyle = `rgba(255,120,30,${0.35 * fuerza})`; c.fillRect(x0, b + 1, cb, 3); // lo recién revelado todavía caliente
      // chispas que se sueltan del canto y suben
      for (let q = 0; q < 2; q++) {
        const r = hs(i * 1.7 + q * 9.1, Math.floor(t * 12)); if (r > 0.12) continue;
        const sy = b - 3 - Math.floor(hs(i, q + Math.floor(t * 20)) * 14), sx = x0 + Math.floor(hs(q, i) * cb);
        c.fillStyle = `rgba(255,${160 + Math.floor(r * 600)},70,${0.9 * fuerza})`; c.fillRect(sx, sy, 1, 1);
      }
    });
    c.globalCompositeOperation = 'source-over';
  }
  // la luz de la fogata la mueve apenas (de abajo y del lado del fuego) y el color de la clase la toca desde atrás
  const pul = o.pul ?? 1;
  c.globalCompositeOperation = 'lighter';
  { const g = c.createLinearGradient(0, filas, A * 0.6, filas * 0.35); g.addColorStop(0, `rgba(255,120,40,${0.07 * pul})`); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, A, filas); }
  if (o.luz) { const [r, gg, b] = o.luz, g = c.createRadialGradient(A / 2, filas * 0.32, 2, A / 2, filas * 0.32, A * 0.75); g.addColorStop(0, `rgba(${r},${gg},${b},0.05)`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`); c.fillStyle = g; c.fillRect(0, 0, A, filas); }
  c.globalCompositeOperation = 'source-over';
  // pegar a puntos enteros
  const wD = A * s, hD = filas * s, wL = wD / D, hL = hD / D;
  const xl = o.alin === 'der' ? x + wMax - wL : o.alin === 'centro' ? x + (wMax - wL) / 2 : x;
  const yl = o.valin === 'abajo' ? y + hMax - hL : y;
  const dx = Math.round(xl * D + m.e), dy = Math.round(yl * D + m.f);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  // la entrada la primera vez: sube de la penumbra
  ctx.globalAlpha = k < 1 && !prev ? Math.min(1, 0.25 + k * 1.2) : 1;
  ctx.drawImage(cv, 0, 0, A, filas, dx, dy, wD, hD);
  ctx.globalAlpha = 1;
  if (o.marco !== false) {
    // cuatro escuadras de latón en las esquinas (no un marco entero: la lámina se deshace en la penumbra), con su luz arriba
    // a la izquierda, un remache en cada vértice y un rombo arriba al centro
    const p = s, x0 = dx + p * 3, y0 = dy + p * 3, x1 = dx + wD - p * 4, y1 = dy + hD - p * 4, L = p * Math.max(8, Math.round(A * 0.09));
    const esc = (x: number, y: number, sx: number, sy: number) => {
      ctx.fillStyle = 'rgba(8,5,3,0.9)'; ctx.fillRect(Math.min(x, x + sx * L) - p, y - p, L + p * 2, p * 3); ctx.fillRect(x - p, Math.min(y, y + sy * L) - p, p * 3, L + p * 2);
      ctx.fillStyle = sy > 0 ? '#c49a54' : '#7a5a30'; ctx.fillRect(Math.min(x, x + sx * L), y, L, p);
      ctx.fillStyle = sx > 0 ? '#c49a54' : '#7a5a30'; ctx.fillRect(x, Math.min(y, y + sy * L), p, L);
      ctx.fillStyle = '#fff0b0'; ctx.fillRect(x, y, p, p);
    };
    esc(x0, y0, 1, 1); esc(x1, y0, -1, 1); esc(x0, y1, 1, -1); esc(x1, y1, -1, -1);
    { const rx = Math.round((x0 + x1) / 2 / p) * p, ry = y0 - p; ctx.fillStyle = 'rgba(8,5,3,0.9)'; ctx.fillRect(rx - p * 2, ry - p, p * 5, p * 3); ctx.fillRect(rx - p, ry - p * 2, p * 3, p * 5);
      ctx.fillStyle = '#e8ba64'; ctx.fillRect(rx - p, ry, p * 3, p); ctx.fillRect(rx, ry - p, p, p * 3); ctx.fillStyle = '#fff0b0'; ctx.fillRect(rx, ry, p, p); }
    // la brasa que pasa por el canto de abajo mientras sube la lámina
    if (k < 1 && acc.destellos > 0) { const u = Math.min(1, k * 1.3), bx = x0 + (x1 - x0) * u; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,170,70,${0.9 * (1 - k)})`; ctx.fillRect(Math.round(bx) - p * 2, y1, p * 5, p); ctx.fillStyle = `rgba(255,240,180,${1 - k})`; ctx.fillRect(Math.round(bx), y1, p, p); }
  }
  ctx.restore();
  const r = { x: (dx - m.e) / D, y: (dy - m.f) / D, w: wL, h: hL };
  ((window as any).__claseArte ??= {})[pant] = { clase, suf, s, ...r, k };
  return r;
}
