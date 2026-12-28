// La pelea de Khamer-Ul a la medida del mundo en 3D: la lógica es la de siempre (juego/jefe_khamer.ts), pero acá se llega con otro nivel y otro equipo. Lo que se avisa duele más que la mano (quedarse quieto se paga), nada mata de un solo
// golpe con la vida llena, y el tope de su aguante aprieta más, para que la arcanista, el monje y el alquimista tarden parecido. Cuánta vida tiene y cuánto pega están en nivel3d.ts (la fila `a2_tumbas2`). Medido con
// herramientas/acto3d/khamer_sim.mts.
import type { Monstruo } from '../juego/mundo';
import { KK } from '../juego/jefe_khamer';
import { KITS } from '../juego/jefes';

/** Cuántas veces el daño del jefe pega cada cosa (en el juego en 2D: 2,5 · 1,6 · 4,5 · 1,3). */
export const PEGA3D: Record<string, number> = { cetro: 3.5, sombra: 2.3, hora: 4.8, acecho: 1.9 };
/** Lo que cuenta de cada golpe que pasa de lo que él aguanta por segundo (0,3 en el 2D). */
export const PASA3D = 0.05;
export function aSuMedida(m: Monstruo | null) { Object.assign(KK, PEGA3D); const q = KITS.rey_sin_sombra?.manto; if (q) q.k = PASA3D; if (m && m.def.elem === 'veneno') (m as any).def = { ...m.def, elem: 'luz', proyectil: 'luz' }; /* (acá pega con sol: el veneno que traía llegaba tarde, no se sabía de qué era y nunca mataba) */ }
