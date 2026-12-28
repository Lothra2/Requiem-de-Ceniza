// Quién hace cada mecanismo de los mapas. Vive solo y no importa nada que corra: así está armado antes que cualquier guion, se cargue lo que se cargue primero (los guiones se anotan al cargarse y con el registro en guion3d.ts
// había un círculo que, según el orden, dejaba la página sin arrancar).
import type { Cosa, Guion3D } from './guion3d';
import type { Mec } from './mapas/plano';
export type Hace = (g: Guion3D, m: Mec) => Cosa;
/** (dos con el mismo nombre se pisan sin avisar y uno de los dos mapas queda con el código del otro: se avisa) */
export const HACE: Record<string, Hace> = new Proxy({} as Record<string, Hace>, { set(o, k, v) { if ((k as string) in o && o[k as string] !== v && !(import.meta as any).hot) console.warn('mecanismo repetido: ' + String(k)); o[k as string] = v; return true; } });
