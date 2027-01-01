// Las tierras del acto 3 que ya tienen mapa. Va sola y sin importar nada que corra: la llena mapas/acto3.ts y la miran las bocas de la selva y los menús. Importada desde allá cerraba un círculo (selva_obras, selva_luz, bocas_selva, acto3, el Muelle y otra vez selva_obras), y según qué archivo cargara primero la tierra no armaba.
import type { DefZona } from '../../mundo/zona';
import type { Plano } from './plano';
export const PLANOS3: Record<string, (def: DefZona, semilla: number) => Plano> = {};
