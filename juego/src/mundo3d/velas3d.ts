// La cera de verdad: junto a la mecha la llama la atraviesa y se enciende por dentro, y hacia abajo se apaga. Con toda la vela del mismo blanco brillaba más que su propia llama y se leía como un pedazo de plástico.
import type { Libro } from './piezas';

/** cuánto le queda a la cera según lo que tiene por encima hasta la mecha (en unidades del mundo) */ const tono = (d: number): [number, number, number] => { const h = Math.exp(-Math.max(0, d - 0.05) / 0.15); return [0.28 + 0.64 * h, 0.205 + 0.54 * h, 0.125 + 0.38 * h]; };
/** Lo mismo para la que se talla al armar la tierra: del punto `n0` del molde en adelante, contra la altura de su mecha. */
export function apagaCera(m: { p: number[]; c: number[] }, n0: number, mecha: number): void { if ((globalThis as any).__velaPlana) return; for (let i = n0; i < m.p.length / 3; i++) { const t = tono(mecha - m.p[i * 3 + 1]); for (let k = 0; k < 3; k++) m.c[i * 4 + k] *= t[k]; } }

const ES = /^cem2?_velas|candelabro|con_velas?$|\|velas?$/;
/** Se hace una vez, al abrir el libro: cada punta de una pieza con velas toma su tono según cuánto le queda por debajo de la mecha más cercana. `__velaPlana` la deja como era. */
export function encera(L: Libro): Libro {
  if ((globalThis as any).__velaPlana) return L; for (const k in L.piezas) {
    const d = L.piezas[k]; if (!ES.test(k) || !d.fuegos?.length) continue; const F = d.fuegos.filter((f) => f[4] === 'fuego'), todo = /^cem2?_velas/.test(k), ma = F.length ? F : d.fuegos;
    for (let i = d.v[0]; i < d.v[0] + d.v[1]; i++) {
      const x = (L.pos[i * 4] / 512) * 16, z = (L.pos[i * 4 + 1] / 512) * 16, y = (L.pos[i * 4 + 2] / 512) * 16; let m = 1e9, ba = 0; for (const f of ma) { const q = Math.hypot(f[0] - x, f[1] - z); if (q < m) { m = q; ba = f[2] - y; } } if (!todo && m > 2.1) continue; /* (en un altar o un candelabro solo lo que está debajo de cada mecha) */
      const t = tono(ba / 16); for (let c = 0; c < 3; c++) L.col[i * 4 + c] *= t[c];
    }
  } return L;
}
