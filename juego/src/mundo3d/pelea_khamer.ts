// La pelea de Khamer-Ul a la medida del mundo en 3D: la lógica es la de siempre (juego/jefe_khamer.ts), pero acá se llega con otro nivel y otro equipo. Lo que se avisa duele más que la mano (quedarse quieto se paga), nada mata de un solo
// golpe con la vida llena, y el tope de su aguante aprieta más, para que la arcanista, el monje y el alquimista tarden parecido: de 60 a 90 s esquivando bien, y quien se queda quieto muere o se toma todo el cinturón. Medido con herramientas/acto3d/khamer_sim.mts
// (seis peleas de cada uno). La fila `a2_tumbas2` de nivel3d.ts sigue siendo la base de su vida y de su golpe.
import type { Juego, Monstruo } from '../juego/mundo';
import { KK } from '../juego/jefe_khamer';
import { KITS, TOPE_JEFE, type Estado } from '../juego/jefes';

/** Cuántas veces el daño del jefe pega cada cosa (en el juego en 2D: 2,5 · 1,6 · 4,5 · 1,3). */
export const PEGA3D: Record<string, number> = { cetro: 4.5, sombra: 2.9, hora: 6, acecho: 1.9 };
/** Lo que cuenta de cada golpe que pasa de lo que él aguanta por segundo (0,3 en el 2D). */
export const PASA3D = 0.04;
/** Cuánta de su vida aguanta que le saquen por segundo antes de cubrirse, y de a cuántos segundos lo cuenta. En el 2D es 0,013 de a uno: así frenaba igual a quien pega sin parar de lejos que a quien entra, pega y se quita. */
export const TOPE3D = 0.0146, VENTANA3D = 3;
/** Qué parte de la vida que le da nivel3d.ts tiene acá (una pelea, no un sitio: con la entera eran tres minutos y medio de monje). */
export const VIDA3D = 0.313;
/** Cada cuadro: su aguante se cuenta de a tres segundos (juego/jefes.ts lo cuenta de a uno). */
export function aguanta(e: Estado | null, j: Juego) { const b = e?.buc as { t0: number; suma: number; v0?: number } | undefined; if (!b) return; if (b.v0 === undefined || j.t - b.v0 >= VENTANA3D || j.t < b.v0) { b.v0 = j.t; b.suma = 0; } b.t0 = j.t; }
export function aSuMedida(m: Monstruo | null) { Object.assign(KK, PEGA3D); { const y = m as any; if (y && !y.aMedida3d) { y.aMedida3d = true; m!.vidaMax = Math.round(m!.vidaMax * VIDA3D); m!.vida = Math.min(m!.vidaMax, Math.round(m!.vida * VIDA3D)); } } (TOPE_JEFE as Record<string, number>).khamer = TOPE3D * VENTANA3D; const q = KITS.rey_sin_sombra?.manto; if (q) q.k = PASA3D; if (m && m.def.elem === 'veneno') (m as any).def = { ...m.def, elem: 'luz', proyectil: 'luz' }; /* (acá pega con sol: el veneno que traía llegaba tarde, no se sabía de qué era y nunca mataba) */ }
