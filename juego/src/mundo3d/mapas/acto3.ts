// Las tierras del acto 3 (Yhuantl), como las de acto2.ts. Las que están en la lista se juegan: lo que pregunta si una tierra existe (`puede3d`, muestra.ts, las tres bocas de la Selva) mira acá, así que una tierra nueva se abre sola al ponerle su fila.
// La que todavía se levanta lleva `gris: true` y solo se pisa con `__acto3`. `__sinActo3` (antes de abrir la página) quita el acto entero y la partida sigue abriendo en Sahrim.
import { TEMAS, type Tema3D } from '../temas3d';
import type { DefZona } from '../../mundo/zona';
import type { Plano } from './plano';
import * as muelle from './a3_muelle';
import * as selva from './a3_selva';
import * as inundadas from './a3_inundadas';
import * as nido from './a3_nido';
import * as pantano from './a3_pantano';
import * as hundida1 from './a3_hundida1';
import * as hundida2 from './a3_hundida2';
import * as templo1 from './a3_templo1';
import * as templo2 from './a3_templo2';

interface Fila { TEMA: Tema3D; plano: (def: DefZona, semilla: number) => Plano; /** en obra: solo con `__acto3` */ gris?: boolean }
const G = globalThis as any, T: Record<string, Fila> = { a3_muelle: muelle, a3_selva: selva, a3_inundadas: inundadas, a3_nido: nido, a3_pantano: pantano, a3_hundida1: hundida1, a3_hundida2: hundida2 };
T.a3_templo1 = templo1; T.a3_templo2 = templo2;
export const PLANOS3: Record<string, (def: DefZona, semilla: number) => Plano> = {};
if (!G.__sinActo3) for (const id in T) if (!T[id].gris || G.__acto3) { TEMAS[id] = T[id].TEMA; PLANOS3[id] = T[id].plano; }
