// Las tierras del acto 4 que ya tienen mapa. Va sola y sin importar nada que corra, como lista3.ts (ahí dice por qué).
import type { DefZona } from '../../mundo/zona';
import type { Plano } from './plano';
export const PLANOS4: Record<string, (def: DefZona, semilla: number) => Plano> = {};
