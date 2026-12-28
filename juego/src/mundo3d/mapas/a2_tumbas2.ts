// La Cámara del Rey sin Sombra: el umbral donde tu sombra se suelta, la antecámara donde te caza (solo la quema la luz más fuerte), la avenida de los reyes que sí tienen la suya, la galería de abajo y la arena de Khamer-Ul.
// Lo tallado (el basalto, los reyes que se tapan la cara, los braseros de manos) vive en sahrim_tumbas.ts; la sombra y las luces que hay que prender, en guion_sombra.ts; la pelea del rey, en khamer3d.ts y suelta_khamer.ts.
import type { DefZona } from '../../mundo/zona';
import { adentroDe, capasCon, type Tema3D } from '../temas3d';
import { PISO, Plano, type P2 } from './plano';
import '../sahrim_tumbas';
import '../guion_sombra';

export const TEMA: Tema3D = {
  forma: 'obra', capas: capasCon({ 0: 'basalto', 1: 'losa_sol', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sahrim', 11: 'lapis', 12: 'nombres', 13: 'relieve', 14: 'arenisca' }),
  pisos: [[[0, 1], [2, 0.22, 1]], [[1, 1], [2, 0.2, 1]], [[2, 1], [0, 0.3, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]]],
  sube: 8, hondo: 9, deshace: 0.35, charcos: 0, libro: 'tumbas2', mojado: 0.14,
  muro: { alto: 10.5, cada: 7, paños: ['ciego', 'nicho', 'ciego'], remate: 'noche', capa: 11, labrado: 12, fondo: 13, tinte: [112, 112, 118], zocalo: 0.9, pretil: 0.7, teas: 0 },
  amb: (A) => { adentroDe(A, { luna: 0.12, c: [0.8, 0.66, 1], cielo: 0.4, niebla: 0.014, nc: [0.04, 0.03, 0.05] }); },
};

/** La arena del rey: el centro exacto (en medio de su celda) y las ocho columnas, por rumbo (90 es la puerta, al sur), con su alto. */
export const ARENA = { x: 90.5, z: 44.5, r: 18 };
const COLS: [number, number][] = [[140, 5.2], [185, 11], [222, 11], [262, 11], [283, 11], [325, 7], [5, 4.6], [112, 4.6]];

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_tumbas2', '', semilla, { W: 180, H: 180 }), gr = Math.PI / 180;
  // ------------------------------------------------------------------ el piso
  p.sala('U', 20, 138, 24, 24, 0).rect(44, 145, 30, 10, PISO, 0).grada(68, 145, 4, 10); // el umbral y el corredor de la línea de oro
  p.disco([90, 150], 18, PISO, 0).rect(85, 116, 10, 20, PISO, 0).grada(85, 126, 10, 4); // la sala de los espejos y el paso al norte
  p.sala('B', 46, 162, 22, 15, 0).rect(54, 154, 6, 9, PISO, 0); // la balanza
  p.sala('T', 118, 146, 26, 22, 0).rect(106, 150, 13, 8, PISO, 0); // el taller de las sombras
  p.sala('AV', 78, 66, 22, 50, 0).rect(86, 66, 9, 50, PISO, 1).rect(85, 58, 11, 9, PISO, 1); // la avenida de los reyes y la puerta
  p.sala('G', 102, 78, 22, 29, 0).rect(110, 69, 14, 48, PISO, 0).grada(100, 70, 10, 6).grada(100, 110, 10, 6); // la galería de abajo
  p.disco([ARENA.x, ARENA.z], ARENA.r, PISO, 0);
  p.nivel('U', 0).nivel([90, 150], -1.6).nivel('AV', 0).nivel('G', -4);
  // ------------------------------------------------------------------ la arena de Khamer-Ul (lo pedido por khamer: ver el contrato en jefe_khamer.ts)
  p.jefe = { cx: 90, cy: 44, r: 17 }; Object.assign(p.extra, { despierta: 13, radioJefe: 1.4, miraJefe: [0, 1] });
  p.extra.columnasSol = COLS.map(([a, h], i) => { const x = ARENA.x + Math.cos(a * gr) * 9, z = ARENA.z + Math.sin(a * gr) * 9; p.columnas.push({ cx: x - 1, cy: z - 1, r: 1.5, v: 'propia' }); p.pon('m3_columna_rey', String(i), [Math.floor(x), Math.floor(z)], { h: [3, 3], bloquea: true, capa: 'obra', dato: { x, z, r: 1.5, h } }); return { x, z, r: 1.5, h }; });
  for (const a of [28, 62, 118, 160, 228, 295]) p.pon('m3_brasero_rey', '', [Math.round(90 + Math.cos(a * gr) * 16), Math.round(44 + Math.sin(a * gr) * 16)], { h: [2, 2], bloquea: true, capa: 'obra', dato: { arde: true } });
  p.haz([90, 44], { r: 6, h: 38, c: [0.3, 0.42, 0.78], luz: 0 }); (p.extra.altos ??= []).push([70, 24, 110, 64, 11]);
  // ------------------------------------------------------------------ las salidas y los sitios
  p.salida('a2_tumbas1', [20, 150], 'sube', [1, 0], 7);
  p.lugar([58, 150], 9, ['El umbral de oro', 'The Golden Threshold'], undefined, 'hito').lugar([90, 150], 16, ['La sala de los espejos', 'The Hall of Mirrors'], undefined, 'claro').lugar('T', 10, ['El taller de las sombras', 'The Shadow Workshop'], undefined, 'desvio').lugar('B', 9, ['La balanza del rey', "The King's Scale"], undefined, 'desvio').lugar([89, 92], 14, ['La avenida de los reyes', 'The Avenue of Kings'], undefined, 'hito').lugar('G', 14, ['Los que sostuvieron la luz', 'Those Who Held the Light'], undefined, 'claro').lugar([90, 44], 17, ['El ojo del sol', 'The Eye of the Sun'], undefined, 'claro');
  // los reyes, del lado del muro: cada uno con su pedestal (el último, junto a la puerta)
  [111, 103, 95, 87, 79, 71].forEach((z, i) => p.pon('m3_rey', String(i), [80, z], { h: [4, 4], bloquea: true, capa: 'obra', dato: { i } }));
  p.mec('sombras_reyes', [84, 92], { dato: { pts: [112, 104, 96, 88, 80].map((z) => [81, z]), largo: 1.35 } });
  // la antecámara: la línea de oro, las luces que muerden, la sombra que se suelta y la puerta que la busca
  p.pon('m3_linea', '', [51, 150], { h: [1, 10], bloquea: false, capa: 'obra' }); p.pon('m3_losa_ojo', '', [90, 123], { h: [1, 1], bloquea: false, capa: 'obra' });
  p.haz([90, 150], { r: 2.6, h: 26, c: [0.5, 0.66, 1], luz: 13 }).haz([27, 150], { r: 3, h: 18, c: [0.5, 0.66, 1], luz: 15 }).haz([90, 123], { r: 2.2, h: 22, c: [0.62, 0.7, 0.95], luz: 10 });
  p.pon('m3_espejo', '', [89, 149], { h: [3, 3], bloquea: true, capa: 'obra' }); p.mec('espejo_rey', [89, 149], { id: 'espejo', dato: { giro: Math.PI } }); p.mec('pozo_luz', [27, 150], { dato: { r: 3.6 } });
  for (const [x, z] of [[77, 142], [101, 140], [102, 159], [78, 160], [123, 163], [49, 172]] as P2[]) { p.pon('m3_brasero_rey', '', [x, z], { h: [2, 2], bloquea: true, capa: 'obra', dato: {} }); p.mec('brasero_rey', [x, z], { id: `bras${x}` }); }
  p.mec('sombra_suelta', [58, 150], { id: 'sombra', dato: { linea: 52.5, caja: [45, 121, 146, 178] } }); p.mec('puerta_sombra', [90, 119], { id: 'puerta', celdas: p.celdas(90, 119, 10, 2), dato: { pisa: [90, 123], eje: 'x' } });
  p.cofre([64, 172], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([139, 150], 'cerrado', { id: 'com_cofre_ornado', escondido: true }); p.cofre([120, 74], 'cerrado', { id: 'com_cofre_herrado' });
  p.extra.barrios = [[16, 132, 58, 24, 'corte'], [44, 158, 26, 20, 'taller'], [70, 128, 40, 42, 'espejos'], [104, 142, 42, 28, 'taller'], [68, 22, 46, 44, 'arena'], [76, 64, 26, 54, 'reyes'], [84, 112, 14, 20, 'reyes'], [100, 66, 30, 56, 'corte']];
  // ------------------------------------------------------------------ quiénes esperan
  const q = (s: string | P2, quien: [string, number][], op: any = {}) => p.pelea(s, quien, op);
  q('B', [['chacal', 1], ['momia', 4]], { r: 5, hace: 'quieto' });
  q([90, 139], [['esqueleto_arquero', 3]], { r: 5, surge: 'huesos', espera: 'ante1' }); q([98, 158], [['momia', 4]], { r: 5, surge: 'piso', espera: 'ante2' });
  q([131, 158], [['sin_rostro', 5]], { r: 5, hace: 'quieto' }); q([136, 164], [['sin_rostro', 3]], { r: 3, calidad: 1 });
  q([91, 108], [['momia', 5]], { r: 4, surge: 'piso', vista: 8 }); q([92, 96], [['chacal', 1], ['momia', 3], ['esqueleto_arquero', 2]], { r: 5 }); q([92, 82], [['golem_de_piedra', 2], ['esqueleto_arquero', 3]], { r: 5 });
  q([117, 112], [['momia', 4]], { r: 4 }); q([112, 101], [['sin_rostro', 5], ['esqueleto_arquero', 2]], { r: 5 }); q([113, 90], [['momia', 6]], { r: 5, surge: 'piso', vista: 9 }); q([116, 78], [['chacal', 1], ['momia', 6]], { r: 5, calidad: 2, nombre: ['El que midió la sombra', 'He Who Measured the Shadow'] });
  return p;
}
