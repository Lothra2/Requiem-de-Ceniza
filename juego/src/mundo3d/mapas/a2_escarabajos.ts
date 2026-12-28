// La Cueva de los Escarabajos. (Arranque del coordinador, 28 dic: un plano mínimo para que el motor abra la tierra. El dueño, `oasis`, lo rehace entero.)
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { Plano } from './plano';
import { adentroDe } from '../temas3d';

export const TEMA: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'arena', 1: 'arena_dura', 3: 'quitina', 4: 'seda', 7: 'roca_sahrim' }), pisos: [[[0, 1], [6, 0.5, 1]], [[1, 1], [0, 0.6, 1]], [[3, 1.1], [0, 0.4, 1]], [[4, 1], [0, 0.5, 1]], [[6, 1], [0, 0.5, 1]]], sube: 9, hondo: 9, deshace: 3.2, charcos: 0, libro: 'escarabajos', mojado: 0.05, amb: (A) => { adentroDe(A, { luna: 0.2, c: [1.1, 0.95, 0.7], cielo: 0.55, niebla: 0.014, nc: [0.05, 0.042, 0.02] }); } };
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_escarabajos', '', semilla, { W: 120, H: 120 });
  p.camara('F', 60, 60, 30, 0).tunel([[60, 60], [60, 20]], 7, 0); p.roer(1.4); p.punto('S0', 60, 18).salida('a2_dunas', 'S0', 'cueva', [0, 1], 7);
  return p;
}
