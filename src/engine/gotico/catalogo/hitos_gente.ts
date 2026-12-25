import type { V3 } from '../objeto';

/** Los hitos con gente se pintan dos veces: la obra sola con el motor (con `__hitoSinCuerpos` cada cuerpo se salta y queda anotado dónde iba, en unidades del hito) y encima los cuerpos
 * del modo B, que junta `juego/herramientas/b3d/empacar_hitos.py` punto por punto. Los de antes eran muñecos de tubos. */
export const sinCuerpo = (p: V3, que: string): boolean => { const g = globalThis as any; if (!g.__hitoSinCuerpos) return false; (g.__sitios ??= []).push([p[0], p[1], p[2], que]); return true; };
