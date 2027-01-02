// Las tierras del acto 4 (Hrimgard), como las de acto3.ts. El diseño de las nueve está en notas/acto4_3d.md. Cada tierra nueva suma su `import` y su fila.
// La que todavía se levanta lleva `export const gris = true` y solo se pisa con `__acto4` puesto antes de abrir la página. `__sinActo4` quita el acto entero.
import { TEMAS, type Tema3D } from '../temas3d';
import type { DefZona } from '../../mundo/zona';
import { PLANOS4 } from './lista4';
import type { Plano } from './plano';
import * as fortin from './a4_fortin';
import * as picos from './a4_picos';
import * as socavon from './a4_minas1';

interface Fila { TEMA: Tema3D; plano: (def: DefZona, semilla: number) => Plano; /** en obra: solo con `__acto4` */ gris?: boolean }
const G = globalThis as any, T: Record<string, Fila> = { a4_fortin: fortin, a4_picos: picos, a4_minas1: socavon };
export { PLANOS4 };
if (!G.__sinActo4) for (const id in T) if (!T[id].gris || G.__acto4) { TEMAS[id] = T[id].TEMA; PLANOS4[id] = T[id].plano; }
