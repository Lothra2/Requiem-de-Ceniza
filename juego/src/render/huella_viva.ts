// Cómo se ven las piezas de «La piedra boca abajo» (24 dic 2026, juego/piedra.ts). Las velas que alguien deja llevan una llamita por mecha: con
// el fuego de los braseros un altarcito ardía como una hoguera y tapaba el nombre de la lápida, y en las zonas de fuego frío salía celeste.
// Estas van tibias en todas partes, porque a estas las prendió una persona. Y las lápidas de los Picos llevan nieve donde tenían musgo.
import { MEDIDAS_FUEGO } from '../../../src/engine/gotico/datos/fuegos_doom_medidas';
import { imgDe, objetoMeta, relDe, type Cuadro } from '../motor/assets';
import { relieveActivo } from './luz_gpu';
import { lumbreEn } from './lumbre_viva';
import type { ObjZ, Zona } from '../mundo/zona';
import { FALTAS, LETRAS_FALTAS, PALETA_FALTAS } from './faltas_datos';

const VELAS = /^cem2_velas_tumba$/, PIEDRAS = /^cem2_lapida_/;
/** Las piezas de este hilo: no llevan el fuego grande (fuego_vivo.ts). */
export const esHuella = (o: ObjZ) => o.capa === 'huella';

/** El cuadro con que se dibuja una pieza del hilo: la vela sin su llama horneada (la viva va encima) y la piedra nevada. */
export function cuadroHuella(o: ObjZ, q: Cuadro, z: Zona): Cuadro {
  if (o.dato?.falta) return falta(o.dato.falta) ?? q;
  if (VELAS.test(o.id)) return lumbreEn(o) ? q : objetoMeta(o.id + '_sin_llama', o.v)?.f[0] ?? q; // (con el fuego nuevo ya viene sin la suya, y las llamas las pone lumbre_viva.ts)
  return z.acto === 4 && PIEDRAS.test(o.id) ? nevada(q) : q;
}

// ------------------------------------------------------------------ las llamitas
// Tres altos de llama de tres puntos de ancho (de la mecha para arriba): alma, cuerpo y borde.
const ALMA = '#fffbe2', CUERPO = '#ffd873', BORDE = '#f79a34', PUNTA = '#d8641c';
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** Una llamita en cada mecha. (px, py) es el ancla de la pieza. */
export function llamitas(c: CanvasRenderingContext2D, o: ObjZ, px: number, py: number, t: number) {
  if (!VELAS.test(o.id)) return;
  const fs = (MEDIDAS_FUEGO as unknown as Record<string, { focos: number[][] }>)[o.id + '|' + o.v]?.focos; if (!fs) return;
  c.save();
  fs.forEach(([fx, fy], i) => {
    // (cada mecha a su ritmo: un paso cada décima, y de a ratos un soplo que las acuesta a todas)
    const k = Math.floor(t * 10 + i * 3.7), s = o.cx * 5 + o.cy * 11 + i * 17, a = azar(k + s), soplo = Math.sin(t * 0.7 + o.cx) > 0.86 ? 1 : 0;
    const x = Math.round(px + fx), y = Math.round(py + fy) + 1, alto = a < 0.25 ? 4 : a < 0.8 ? 5 : 6, dx = soplo ? 1 : azar(k * 1.7 + s) < 0.22 ? -1 : azar(k * 2.3 + s) > 0.8 ? 1 : 0;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.07 + 0.03 * a; c.fillStyle = '#ffab4a'; for (const [w, h] of [[2, 4], [3, 3], [4, 1], [1, 5]]) c.fillRect(x - w, y - alto - h + 1, w * 2 + 1, alto + h * 2 - 2);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = BORDE; c.fillRect(x - 1, y - 3, 3, 3); c.fillStyle = CUERPO; c.fillRect(x, y - alto + 1, 1, alto - 1); c.fillRect(x + (dx || 0), y - 3, 1, 2);
    c.fillStyle = ALMA; c.fillRect(x, y - 3, 1, 2); c.fillStyle = PUNTA; c.fillRect(x + dx, y - alto, 1, 1);
  });
  c.restore();
}

// ------------------------------------------------------------------ la nieve
const nevadas = new Map<string, Cuadro>();
/** La misma piedra con el musgo hecho nieve, la tierra helada y una línea blanca en lo que mira arriba. Se arma una vez (y otra cuando baja su relieve). */
function nevada(q: Cuadro): Cuadro {
  const k = `${q.atlas},${q.x},${q.y}`, ya = nevadas.get(k), rn = relieveActivo() ? relDe(q.atlas + '_n') : null, rh = rn ? relDe(q.atlas + '_h') : null;
  if (ya && (ya.rel || !rn || !rh)) return ya; const im = imgDe(q); if (!im) return ya ?? q;
  const corta = (f: CanvasImageSource): HTMLCanvasElement => { const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; cv.getContext('2d', { willReadFrequently: true })!.drawImage(f, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); return cv; };
  const cv = (ya?.img as HTMLCanvasElement | undefined) ?? pintarNieve(corta(im));
  const s: Cuadro = { ...q, img: cv, atlas: '', x: 0, y: 0, ...(rn && rh ? { rel: corta(rn), alt: corta(rh) } : {}) };
  nevadas.set(k, s); return s;
}
function pintarNieve(cv: HTMLCanvasElement): HTMLCanvasElement {
  const { width: W, height: H } = cv, g = cv.getContext('2d')!, d = g.getImageData(0, 0, W, H), p = d.data, mez = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u);
  for (let x = 0; x < W; x++) for (let y = 0, n = 0; y < H; y++) {
    const i = (y * W + x) * 4; if (p[i + 3] < 200) continue; n++;
    const r = p[i], v = p[i + 1], b = p[i + 2], l = 0.3 * r + 0.59 * v + 0.11 * b, musgo = v > r * 1.06 && v > b * 1.12, tierra = !musgo && r > b * 1.35;
    let c = musgo ? mez([92, 112, 140], [214, 226, 240], Math.max(0, Math.min(1, l / 78 + ((x + y) & 1 ? 0.05 : -0.05)))) : tierra ? mez([44, 46, 56], [112, 116, 130], Math.min(1, l / 110)) : [r * 0.9, v * 0.96, Math.min(255, b * 1.12)];
    if (n <= 2 && l > 30) c = mez(c, [224, 234, 246], n === 1 ? 0.85 : 0.45);
    p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2];
  }
  g.putImageData(d, 0, 0); return cv;
}

// ------------------------------------------------------------------ lo que dejó en la última fogata quien no vino
const faltas = new Map<string, Cuadro>();
/** El libro, el carbón, el vaso, la lámpara o la soga (juego/hornear/piedra_faltas.mts los pintó con el motor de siempre). Se arma una vez. */
function falta(de: string): Cuadro | null {
  const ya = faltas.get(de); if (ya) return ya; const d = FALTAS[de]; if (!d) return null;
  const w = d.f[0].length, h = d.f.length, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d')!, im = g.createImageData(w, h);
  d.f.forEach((l, y) => { for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = LETRAS_FALTAS.indexOf(l[x]); if (k >= 0) { for (let c = 0; c < 3; c++) im.data[i + c] = parseInt(PALETA_FALTAS.slice(k * 6 + c * 2, k * 6 + c * 2 + 2), 16); im.data[i + 3] = 255; } else if (l[x] !== '.') im.data[i + 3] = Math.round(+l[x] * 25); } });
  g.putImageData(im, 0, 0); const q: Cuadro = { img: cv, atlas: '', x: 0, y: 0, w, h, ax: d.ancla[0], ay: d.ancla[1] } as Cuadro; faltas.set(de, q); return q;
}
