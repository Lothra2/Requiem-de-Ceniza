// Las tierras del acto 3 (Yhuantl), como las de acto2.ts. Mientras se levantan solo se abren con `__acto3` (notas/acto3_3d.md): sin la bandera el juego no se entera.
import { TEMAS, type Tema3D } from '../temas3d';
import type { DefZona } from '../../mundo/zona';
import type { Plano } from './plano';
import * as muelle from './a3_muelle';
import * as selva from './a3_selva';

const T: Record<string, { TEMA: Tema3D; plano: (def: DefZona, semilla: number) => Plano }> = { a3_muelle: muelle, a3_selva: selva };
export const PLANOS3: Record<string, (def: DefZona, semilla: number) => Plano> = {};
for (const id in T) { TEMAS[id] = T[id].TEMA; PLANOS3[id] = T[id].plano; }
