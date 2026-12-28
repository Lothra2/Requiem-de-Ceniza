// Las tierras del acto 2 (Sahrim): cada una trae su plano y su tema en su propio archivo (notas/acto2_3d.md dice de quién es cada uno). Acá solo se anotan.
import { TEMAS, type Tema3D } from '../temas3d';
import type { DefZona } from '../../mundo/zona';
import type { Plano } from './plano';
import '../gestos_gente2';
import * as oasis from './a2_oasis';
import * as dunas from './a2_dunas';
import * as escarabajos from './a2_escarabajos';
import * as oasis_muerto from './a2_oasis_muerto';
import * as nombres1 from './a2_nombres1';
import * as nombres2 from './a2_nombres2';
import * as ruinas from './a2_ruinas';
import * as sol from './a2_sol';
import * as tumbas1 from './a2_tumbas1';
import * as tumbas2 from './a2_tumbas2';

const T: Record<string, { TEMA: Tema3D; plano: (def: DefZona, semilla: number) => Plano }> = { a2_oasis: oasis, a2_dunas: dunas, a2_escarabajos: escarabajos, a2_oasis_muerto: oasis_muerto, a2_nombres1: nombres1, a2_nombres2: nombres2, a2_ruinas: ruinas, a2_sol: sol, a2_tumbas1: tumbas1, a2_tumbas2: tumbas2 };
export const PLANOS2: Record<string, (def: DefZona, semilla: number) => Plano> = {};
for (const id in T) { TEMAS[id] = T[id].TEMA; PLANOS2[id] = T[id].plano; }
