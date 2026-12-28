// El Oasis de Qadir, en la mañana. (Arranque del coordinador, 28 dic: un plano mínimo para que el motor abra la tierra. El dueño, `oasis`, lo rehace entero.)
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { Plano, PISO } from './plano';

export const TEMA: Tema3D = { forma: 'campo', capas: capasCon({ 0: 'arena', 1: 'arena_dura', 2: 'arena_losa', 3: 'cascajo', 4: 'sal', 5: 'losa_sahrim', 6: 'grava_seca', 7: 'roca_sahrim', 8: 'palma', 9: 'paja', 11: 'arenisca', 12: 'arenisca', 13: 'adobe', 14: 'relieve' }), pisos: [[[0, 1], [3, 0.35, 1]], [[1, 1], [0, 0.6, 1]], [[2, 1], [0, 0.8, 1]], [[5, 1], [0, 0.7, 1]], [[4, 1.1], [0, 0.5, 1]]], sube: 4, hondo: 10, deshace: 3.2, charcos: 0, libro: 'oasis', mojado: 0, lluvia: false, hierba: false, arena: { dunas: 0.35, fuera: 4.5, cada: 26, viento: 28, capas: [0, 1, 2, 3], corre: 0.15, calor: 0.15 }, sol: { rumbo: -58, alto: 46, c: [1, 0.9, 0.74], k: 1 }, amb: (A) => { A.lluvia = 0; } };
export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_oasis', '', semilla, { W: 120, H: 120 });
  p.camara('F', 60, 60, 46, 0); p.roer(1.6); p.disco('F', 12, PISO, 1);
  p.tunel([[60, 60], [118, 60]], 9, 0); p.punto('S0', 118, 60).salida('a2_dunas', 'S0', 'camino', [-1, 0], 7);
  p.viaje([66, 66]);
  p.entrada('centro', [60, 70]).entrada('portal', [50, 62]);
  return p;
}
