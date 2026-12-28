// La Cámara del Rey sin Sombra. (Arranque del coordinador, 28 dic: un plano mínimo para que el motor abra la tierra. El dueño, `tumbas`, lo rehace entero.)
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { Plano, PISO } from './plano';
import { adentroDe } from '../temas3d';

export const TEMA: Tema3D = { forma: 'obra', capas: capasCon({ 0: 'basalto', 1: 'losa_sol', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sahrim', 11: 'basalto', 12: 'arenisca', 13: 'relieve', 14: 'relieve' }), pisos: [[[0, 1], [2, 0.3, 1]], [[1, 1], [2, 0.35, 1]], [[2, 1], [0, 0.3, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]]], sube: 8, hondo: 9, deshace: 0.5, charcos: 0, libro: 'tumbas2', mojado: 0.12, muro: { alto: 8, cada: 6, paños: ['ciego', 'nicho', 'ciego'], remate: 'noche', capa: 11, labrado: 12, fondo: 13, tinte: [128, 120, 128], zocalo: 0.9, pretil: 0.7, teas: 18 }, amb: (A) => { adentroDe(A, { luna: 0.12, c: [0.8, 0.66, 1], cielo: 0.4, niebla: 0.014, nc: [0.04, 0.03, 0.05] }); } };
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_tumbas2', '', semilla, { W: 120, H: 120 });
  p.sala('F', 30, 24, 60, 60, 0);
  p.punto('S0', 60, 24).salida('a2_tumbas1', 'S0', 'sube', [0, 1], 6);
  return p;
}
