// Las letras forjadas que se sabe que van a salir, hechas en los ratos libres (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// La primera cifra de daño de cada color y el cartel con el nombre del jefe se forjaban en el cuadro en que salían: un tirón justo en medio de la pelea. Al entrar a una zona se encargan las diez cifras
// en los colores de los golpes y los nombres de los jefes que hay en ella, y se forja una letra por cuadro cuando el cuadro terminó temprano. `__letrasSinPrever` lo de antes.
import type { Juego } from '../juego/mundo';
import { encargarLetras, forjarUna } from './letra_forjada';
import { TONOS_NUMERO } from '../render/numeros_vivos';
import { TT, T } from './comun';

let zona = '', quedan = 0, ultima = 0;
/** Al final de cada cuadro del juego. `ms`: lo que lleva gastado el cuadro. */
export function pasoLetras(j: Juego, ms: number) {
  if ((window as any).__letrasSinPrever) return;
  if (j.zona.id !== zona) {
    zona = j.zona.id; for (const t of TONOS_NUMERO) encargarLetras('0123456789', t, 'grande');
    for (const m of j.monstruos) if (m.def.jefe || m.calidad >= 3) { const n = TT(m.nombre); for (const t of ['hueso', 'brasa'] as const) encargarLetras(n, t, 'grande'); encargarLetras(n, 'hueso', 'menuda'); }
    if (j.monstruos.some((m) => m.def.jefe)) { encargarLetras(T('ha caído', 'has fallen'), 'sangre', 'grande'); encargarLetras(T('ha caído', 'has fallen'), 'sangre', 'menuda'); }
    quedan = 1;
  }
  if (!quedan) return; const t = performance.now(); if (ms > 7 && t - ultima < 250) return; ultima = t; quedan = forjarUna();
}
