// Cambio de arma (reglas de Diablo 2, 29 nov 2026). Dos juegos de armas: arma e izquierda. W los cambia. El juego activo vive
// siempre en `equipo.arma` y `equipo.izq` (así `calcular`, el muñeco y el pintor del héroe usan el activo sin saber nada) y el
// otro en el campo opcional `armas2`; `juegoArmas` dice cuál está en la mano (0 el I, 1 el II). Una partida vieja no tiene
// ninguno de los dos y queda en el I. `__armasViejas` apaga la tecla y las pestañas.
import { Sonido } from '../audio/sonido';
import { recalc, particulas, type Juego } from './mundo';

export const sinArmas2 = () => !!(globalThis as any).__armasViejas;
export const juegoActivo = (d: Juego['heroe']['d']): 0 | 1 => (d.juegoArmas === 1 ? 1 : 0);

/** Cambia de juego de armas. Devuelve false si no se puede (muerto, o con la bandera de antes). */
export function cambiarArmas(j: Juego, aCual?: 0 | 1): boolean {
  if (sinArmas2()) return false;
  const h = j.heroe, d = h.d;
  if (h.muerto) return false;
  if (aCual !== undefined && aCual === juegoActivo(d)) return false;
  const otro = d.armas2 ?? {}, ahora = { arma: d.equipo.arma, izq: d.equipo.izq };
  if (otro.arma) d.equipo.arma = otro.arma; else delete d.equipo.arma;
  if (otro.izq) d.equipo.izq = otro.izq; else delete d.equipo.izq;
  d.armas2 = {}; if (ahora.arma) d.armas2.arma = ahora.arma; if (ahora.izq) d.armas2.izq = ahora.izq;
  d.juegoArmas = juegoActivo(d) === 1 ? 0 : 1;
  recalc(j);
  // lo que se ve: un tajo de luz cruzado y chispas en las manos (render/reglas_mundo.ts), y el ruido del cuero y el acero
  (h as any).cambioArmaT = j.t;
  particulas(j, h.x, h.y, 8, 'chispa', '#f0e0b0', 0.8, 34);
  if ((globalThis as any).__sonidosReglasViejos) { Sonido.efecto('equipar', { vol: 0.8 }); Sonido.efecto('tajo', { vol: 0.35, tono: 1.5 }); } else Sonido.efecto('cambio_arma');
  j.numeros.push({ x: h.x, y: h.y, z: 70, txt: juegoActivo(d) ? 'II' : 'I', color: '#f0d890', t: 0, grande: true });
  return true;
}
