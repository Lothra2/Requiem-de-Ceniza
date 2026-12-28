// El Pozo de los Nombres. (Arranque del coordinador, 28 dic: un plano mínimo para que el motor abra la tierra. El dueño, `pozos`, lo rehace entero.)
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { Plano, PISO } from './plano';
import { adentroDe } from '../temas3d';

export const TEMA: Tema3D = { forma: 'obra', capas: capasCon({ 0: 'losa_pozo', 1: 'nombres', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sahrim', 11: 'nombres', 12: 'arenisca', 13: 'relieve', 14: 'relieve' }), pisos: [[[0, 1], [2, 0.3, 1]], [[1, 1], [2, 0.35, 1]], [[2, 1], [0, 0.3, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]]], sube: 8, hondo: 9, deshace: 0.5, charcos: 0, libro: 'nombres1', mojado: 0.35, muro: { alto: 8, cada: 6, paños: ['ciego', 'nicho', 'ciego'], remate: 'noche', capa: 11, labrado: 12, fondo: 13, tinte: [150, 156, 166], zocalo: 0.9, pretil: 0.7, teas: 18 }, amb: (A) => { adentroDe(A, { luna: 0.12, c: [0.62, 0.85, 1.2], cielo: 0.4, niebla: 0.014, nc: [0.03, 0.045, 0.06] }); } };
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_nombres1', '', semilla, { W: 120, H: 120 });
  p.sala('F', 30, 24, 60, 60, 0);
  p.punto('S0', 60, 24).salida('a2_oasis_muerto', 'S0', 'sube', [0, 1], 6);
  p.punto('S1', 90, 60).salida('a2_nombres2', 'S1', 'baja', [-1, 0], 6);
  return p;
}
