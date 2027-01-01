// El color de lo que arde en la punta del puntero, según cuánto arde (de 0 a 1): la brasa de la Marca como un hierro al rojo, y cada elemento con el suyo. En luz lineal, con lo más caliente pasado de blanco.
import type { Elemento } from '../juego/tipos_objetos';
export type Elem = 'brasa' | 'rojo' | 'fuego' | 'vela' | 'hielo' | 'rayo' | 'veneno' | 'luz' | 'sombra' | 'sangre';
type Paso = [number, number, number, number];
const PASOS: Record<Elem, Paso[]> = {
  brasa: [[0, 0, 0, 0], [0.1, 0.05, 0.002, 0], [0.3, 0.72, 0.05, 0.006], [0.55, 2.6, 0.46, 0.03], [0.8, 5.4, 2.2, 0.32], [1, 9, 6, 2.4]],
  rojo: [[0, 0, 0, 0], [0.1, 0.10, 0.001, 0.001], [0.3, 1.0, 0.03, 0.012], [0.6, 3.4, 0.22, 0.03], [0.84, 5.6, 1.25, 0.16], [1, 8, 4.4, 1.5]],
  fuego: [[0, 0, 0, 0], [0.12, 0.14, 0.006, 0], [0.32, 1.3, 0.13, 0.01], [0.55, 3.6, 0.85, 0.05], [0.8, 6.4, 3.1, 0.40], [1, 9, 7, 3]],
  vela: [[0, 0, 0, 0], [0.12, 0.10, 0.018, 0.004], [0.32, 1.1, 0.28, 0.03], [0.56, 3.0, 1.35, 0.22], [0.82, 5.2, 3.6, 1.2], [1, 8, 7, 4]],
  hielo: [[0, 0, 0, 0], [0.12, 0.002, 0.02, 0.10], [0.32, 0.03, 0.22, 0.85], [0.58, 0.32, 1.3, 2.8], [0.82, 1.7, 3.6, 5.2], [1, 5, 7, 9]],
  rayo: [[0, 0, 0, 0], [0.12, 0.02, 0.012, 0.14], [0.32, 0.20, 0.18, 1.3], [0.58, 0.85, 1.05, 4.0], [0.82, 2.6, 3.4, 6.4], [1, 7, 8, 10]],
  veneno: [[0, 0, 0, 0], [0.12, 0.012, 0.05, 0.002], [0.32, 0.14, 0.58, 0.012], [0.58, 0.60, 2.2, 0.06], [0.82, 2.0, 4.4, 0.42], [1, 5, 8, 2]],
  luz: [[0, 0, 0, 0], [0.12, 0.10, 0.05, 0.012], [0.32, 0.85, 0.46, 0.11], [0.58, 2.7, 1.9, 0.62], [0.82, 5.0, 4.3, 2.4], [1, 8, 8, 6.4]],
  sombra: [[0, 0, 0, 0], [0.12, 0.03, 0.002, 0.06], [0.32, 0.28, 0.02, 0.62], [0.58, 1.05, 0.13, 2.4], [0.82, 2.7, 0.9, 4.6], [1, 6, 4, 8]],
  sangre: [[0, 0, 0, 0], [0.12, 0.05, 0, 0], [0.32, 0.42, 0.006, 0.006], [0.58, 1.5, 0.03, 0.02], [0.82, 3.2, 0.16, 0.08], [1, 5, 0.9, 0.5]],
};
const hechas = new Map<Elem, Float32Array>();
/** 256 pasos de rojo, verde y azul. */
export function rampa(e: Elem): Float32Array {
  let r = hechas.get(e); if (r) return r; r = new Float32Array(256 * 3); const P = PASOS[e]; for (let i = 0; i < 256; i++) { const x = i / 255; let k = 1; while (k < P.length - 1 && P[k][0] < x) k++; const a = P[k - 1], b = P[k], f = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); for (let c = 0; c < 3; c++) r[i * 3 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f; } hechas.set(e, r); return r;
}
/** El color con que se ve (de 0 a 255), para las chispas que pinta el juego. */
export function colorDe(e: Elem, x: number): [number, number, number] { const r = rampa(e), i = Math.max(0, Math.min(255, Math.round(x * 255))) * 3, v = (c: number) => { const l = 1 - Math.exp(-1.25 * r[i + c]); return Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055)); }; return [v(0), v(1), v(2)]; }
export const DE_PODER: Record<Elemento, Elem> = { fisico: 'brasa', fuego: 'fuego', frio: 'hielo', rayo: 'rayo', veneno: 'veneno', sombra: 'sombra', luz: 'luz', sangre: 'sangre' };
