// El Oasis de Qadir: el pueblo del acto 2, de mañana. Un caravasar de adobe en ele alrededor de un ojo de agua clara, abierto por el lado de las dunas. Todo mira al agua: lo que se compra, lo que se cuenta y lo que se
// calla. En la piedra del ojo hay marcas, y cada vez que el héroe vuelve de más lejos el agua está más baja (guion_oasis.ts).
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import type { Puesto, Vecino } from '../gente3d';
import { capasCon } from '../temas3d';
import { ALDEAS } from '../../datos/aldeas';
import { Plano, PISO, VANO } from './plano';
import '../sahrim_casas';
import { anotaOasis } from '../guion_oasis';

export const TEMA: Tema3D = { forma: 'campo', capas: capasCon({ 0: 'arena', 1: 'arena_dura', 2: 'arena_losa', 3: 'cascajo', 4: 'sal', 5: 'losa_sahrim', 6: 'grava_seca', 7: 'roca_sahrim', 8: 'palma', 9: 'paja', 11: 'arenisca', 12: 'encalado', 13: 'adobe', 14: 'relieve' }), pisos: [[[0, 1], [3, 0.16, 1]], [[1, 0.62], [0, 1, 1]], [[2, 1], [0, 0.8, 1]], [[5, 1], [0, 0.5, 1]], [[4, 1.1], [0, 0.5, 1]]], sube: 4, hondo: 10, deshace: 1.8, charcos: 0, libro: 'oasis', mojado: 0, lluvia: false, hierba: false, arena: { dunas: 0.35, fuera: 4.5, cada: 26, viento: 28, capas: [0, 1, 2, 3], corre: 0.12, calor: 0.12 }, sol: { rumbo: -104, alto: 38, c: [1, 0.88, 0.7], k: 0.95 }, amb: (A) => { A.lluvia = 0; A.exp *= 1.12; A.sat = 0.96; } };

/** El ojo de agua: su centro y sus medios (los usa el guion para cavar el vaso). */
export const OJO = { x: 66, y: 62, rx: 10, ry: 8.5 };

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_oasis', '', semilla, { W: 160, H: 150 }), C = OJO;
  // la plaza del agua, el mercado al pie del ala norte, el patio de la forja, la carpa de Nahla, el palmar, el corral de las caravanas y el portón de las dunas
  p.rect(46, 45, 52, 46, PISO, 1).rect(39, 38, 74, 8, PISO, 1).rect(39, 45, 8, 38, PISO, 1); p.camara('F', 104, 54, 11, 1).camara('N', 51, 92, 12, 1).camara('G', 77, 95, 13, 0).camara('K', 107, 76, 14, 1).camara('H', 121, 64, 10, 1).tunel([[126, 64], [146, 64]], 8, 1).punto('S', 145, 64).punto('O', C.x, C.y);
  p.camara('D', 100, 104, 9, 0).tunel([[88, 97], [94, 102]], 6, 0).tunel([[104, 86], [102, 98]], 5, 0); p.roer(1.1); p.cuestas({ O: 0, F: 0.5, N: 0.3, G: -0.7, K: 0.3, H: 0.8, S: 1.8, D: 0.6 });
  p.hueco(C.x, C.y, C.rx, C.ry, VANO); p.extra.vano = { hondo: 1.2 }; anotaOasis(); p.mec('ojo', 'O', { id: 'ojo', dato: { x: C.x, z: C.y, rx: C.rx, ry: C.ry } }); p.extra.dunas = (x: number, y: number) => (x > 118 ? Math.min(1, (x - 118) / 14) : 0);
  // lo pisado: el anillo de losas del ojo, la calle del mercado y los caminos de siempre
  for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const o = y * p.W + x; if (p.cel[o] !== PISO) continue; const d = Math.hypot((x + 0.5 - C.x) / (C.rx + 4.2), (y + 0.5 - C.y) / (C.ry + 4.2)); if (d < 1 && !(y > C.y + 5 && Math.abs(x - C.x) < 9)) p.mat[o] = 3; else if (d < 1) p.mat[o] = 1; }
  p.senda([[54, 48.5], [98, 48.5]], 2.4, 2); p.senda([[92, 50], [104, 54], [112, 60], 'H', 'S'], 2, 2); p.senda([[80, 62], [96, 63], 'H'], 2.2, 2); p.senda([[49, 50], [49, 84]], 2, 2); p.senda([[60, 76], [54, 86]], 1.6, 2); p.senda([[74, 74], 'G'], 1.6, 2);
  p.salida('a2_dunas', 'S', 'camino', [-1, 0], 7); p.entrada('centro', [83, 57]).entrada('portal', [88, 66]);
  p.lugar('O', 12, ['El Ojo', 'The Eye'], ['En la piedra hay marcas. Las de arriba son viejas. Las de abajo, no.', 'There are marks on the stone. The upper ones are old. The lower ones are not.'], 'hito').lugar([78, 48], 9, ['La Sombra en Venta', 'Shade for Sale']).lugar('F', 9, ['La Forja de Bronce', 'The Bronze Forge'], ['Barzin templa en arena. Con agua, dice, el bronce aprende a llorar.', 'Barzin quenches in sand. With water, he says, bronze learns to weep.']).lugar('N', 10, ['La Carpa Negra', 'The Black Tent'], ['Nahla cobra después. Los muertos, dice, siempre pagan antes.', 'Nahla charges afterwards. The dead, she says, always pay first.']).lugar([51, 50], 6, ['La Torre del Ciego', 'The Blind Man\'s Tower'], ['Treinta mapas al viento. En todos hay un punto rojo. En ninguno está en el mismo sitio.', 'Thirty maps in the wind. Each one has a red dot. In no two is it in the same place.'], 'desvio').lugar('K', 10, ['El Corral de las Caravanas', 'The Caravan Yard'], ['Treinta estacas. Una sola con soga.', 'Thirty stakes. Only one has a rope.']).lugar('G', 10, ['El Palmar', 'The Palm Grove']);
  // ------------------------------------------------------------------ el caravasar en ele y la torre del ciego en la esquina
  p.enser('sah_ala', [74, 41], { h: [42, 7], n: 6, an: 7, sem: 3, faroles: 1, dentro: ['entornada', 'telas', 'especias', 'te', 'lamparas', 'puerta'], arriba: [['cuarto', 1.2, 9, 4.6], ['toldo', 12.4, 7.6, 4], ['cupula', 22.6, 7.6, 3.4], ['ropa', 31.6, 8.4, 4.6]] });
  p.enser('sah_ala', [42, 66], { mira: [1, 0], h: [28, 7], n: 4, an: 7, sem: 5, dentro: ['puerta', 'establo', 'cantaros', 'tapiada'], arriba: [['toldo', 1, 7.4, 4], ['cuarto', 10, 8, 4.4], ['jarros', 19, 3], ['cuarto', 22, 5.4, 3.4]] });
  p.enser('sah_torre', [48, 42], { h: [9, 9] }); p.enser('sah_mapas', [55, 50], { mira: [-0.25, 1], a: 8, sem: 2, h: [8, 1] }); p.enser('sah_mapas', [48, 51], { mira: [1, 0.35], a: 5.4, sem: 5, h: [5, 1] });
  // el mercado: toldos agarrados al ala, y al sol lo que se vende
  p.enser('sah_toldo', [70.5, 48], { pasa: true, a: 7, l: 5, pared: 1, atras: 6, alto: 4.7, color: 0, h: [7, 5] }); p.enser('sah_toldo', [84.5, 48], { pasa: true, a: 7, l: 5, pared: 1, atras: 6, alto: 4.7, color: 4, h: [7, 5] }); p.enser('sah_toldo', [77.5, 48], { pasa: true, a: 6.4, l: 4.4, pared: 1, atras: 5.8, alto: 4.9, color: 2, h: [7, 4] });
  p.enser('sah_puesto', [70, 49], { v: 'especias', color: 2, h: [5, 2] }); p.enser('sah_puesto', [85, 49], { v: 'fruta', color: 4, h: [5, 2] }); p.enser('sah_puesto', [92, 49], { v: 'cobre', color: 3, h: [5, 2] }); p.enser('sah_puesto', [93, 54], { v: 'loza', h: [5, 3], mira: [-0.2, 1] });
  // junto al agua: la barra de sombra del baúl, la piedra de viaje, el banco de barro, los cántaros
  p.enser('sah_toldo', [49, 71], { pasa: true, mira: [1, 0], a: 7, l: 5, pared: 1, atras: 6, alto: 4.8, color: 3, h: [7, 5] }); p.enser('sah_toldo', [91, 58.5], { pasa: true, a: 6.4, l: 5, alto: 4.9, atras: 5.6, color: 1, h: [6, 5], mira: [-0.15, 1] }); p.enser('sah_poyo', [91, 57], { a: 4.6, cojines: 3, color: 2, h: [5, 1] }); p.pon('camp_baul', 'cerrado', [77, 48], { tag: 'baul' }); p.enser('sah_poyo', [81, 54], { a: 5, cojines: 4, h: [5, 2] }); p.punto('V', 86, 72); p.viaje('V').v = 'encendida';
  p.enser('sah_cantaros', [56, 56], { n: 4, r: 1.2, agua: 1 }); p.enser('sah_cantaros', [78, 71], { n: 3, r: 1, agua: 1, caido: 1 }); p.enser('sah_te', [77, 77], { h: [6, 5], pasa: true, mira: [0.15, 1] });
  // la forja, la carpa negra, el corral
  p.enser('sah_horno', [106, 46], { h: [11, 6] }); p.enser('sah_tienda', [50, 90], { mira: [0.35, 1], h: [11, 6] }); p.enser('sah_cantaros', [57, 97], { n: 5, r: 1.5 });
  p.enser('sah_abrevadero', [101, 72], { h: [5, 2], mira: [0.2, 1] }); p.enser('sah_carga', [112, 71], { n: 5, h: [4, 3] }); p.enser('sah_carga', [99, 81], { n: 4, h: [4, 3] }); p.enser('sah_toldo', [110, 68], { pasa: true, a: 8, l: 5, alto: 5, atras: 5.8, color: 3, h: [8, 5], mira: [-0.2, 1] });
  p.enser('sah_porton', [128, 64], { mira: [1, 0], w: 3.6, h: [12, 4], pasa: true }); p.libres.add('m3_tapa'); for (const y of [59, 69]) p.pon('m3_tapa', '', [128, y], { h: [4, 4], bloquea: true });
  p.enser('sah_casa', [119, 54], { a: 8, l: 6, alto: 5.4, h: [8, 6], cupula: 1, jarros: 1, puerta: 0.6 });
  p.cofre('D', 'cerrado', { escondido: true, dx: 2, dy: -3 });
  // las palmeras: el palmar, y las que se asoman al agua
  p.extra.palmas = [[48.4, 54.5, 1.16, 'viva', 0.6], [48.6, 77.5, 1.08, 'viva', 2.2], [56.6, 47.2, 1.2, 'viva', 1.3], [97.6, 47.6, 1.12, 'viva', 3.2], [57, 83.4, 1.1, 'viva', 0.2], [84.6, 80.4, 1.02, 'viva', 4], [92.6, 70.6, 1.14, 'viva', 5], [96.4, 58.6, 1, 'viva', 0.9],
    [57.4, 52.4, 1, 'joven', 1], [77.4, 54.6, 0.85, 'joven', 2], [78.6, 67.6, 1.05, 'joven', 3], [54.6, 68.6, 0.9, 'joven', 4], [62.2, 73.6, 1.1, 'joven', 5], [81.4, 73.8, 0.8, 'joven', 0.4], [69.4, 88.4, 1, 'viva', 0], [77.4, 91, 1.22, 'viva', 1.4], [87.4, 90.4, 0.9, 'viva', 2.6], [89, 97.4, 1.1, 'viva', 3.3], [68.4, 99.2, 1.18, 'viva', 4.1], [81.6, 102.4, 1, 'viva', 5.2], [74, 84.2, 0.9, 'joven'], [86, 91.6, 1, 'joven'], [66.4, 90.4, 1.1, 'joven'], [116.4, 79, 1.06, 'viva', 1.1], [97, 90, 1.12, 'viva', 4.4], [106, 101, 1, 'muerta', 1], [118.6, 58.4, 0.94, 'viva', 2.4],
    // (las de afuera, detrás de los techos: lo que se ve al fondo con la cámara baja)
    [30, 40, 1.3, 'viva', 1], [24, 52, 1.15, 'viva', 2], [33, 29, 1.25, 'viva', 3], [45, 26, 1.1, 'viva', 4], [58, 29, 1.3, 'viva', 5], [66, 24, 1.12, 'viva', 0.4], [83, 28, 1.2, 'viva', 1.6], [18, 30, 1.2, 'viva', 2.7], [28, 14, 1.1, 'viva', 3.8], [47, 10, 1.2, 'viva', 4.9], [98, 30, 1.05, 'viva', 0.9], [8, 44, 1.1, 'viva', 2.1], [27, 72, 1.2, 'viva', 3.3], [20, 88, 1, 'viva', 4.4]] as [number, number, number, string, number?][];
  p.extra.matorral = [[60.4, 71, 1.5, 'carrizo'], [73.4, 70.2, 1.4, 'carrizo'], [66, 72.6, 0.8, 'papiro'], [57, 68.4, 0.9, 'papiro']] as [number, number, number, string][];
  p.enser('sah_huerto', [73, 93], { a: 8, l: 6, h: [8, 6], v: 'cebolla' }); p.enser('sah_huerto', [80, 96], { a: 6, l: 5, h: [6, 5], v: 'alfalfa' }); p.enser('sah_huerto', [78, 85.5], { a: 5, l: 4, h: [5, 4], v: 'alfalfa' });
  // ------------------------------------------------------------------ quién está en cada sitio
  const G: Record<string, Puesto> = {
    qadir: { x: 72.5, y: 51.5, mira: [-0.5, 1], hace: [['servir', 9, 16], ['quieto', 5, 9]] }, nahla: { x: 52.5, y: 94.5, mira: [0.5, 1], fijo: true, hace: [['moler', 12, 22], ['quieto', 4, 7]] }, barzin: { x: 107.5, y: 50.4, mira: [0.35, 1], v: 1, fijo: true, hace: [['martillar', 10, 18], ['templar', 6, 9], ['quieto', 3, 5]] }, ysolde: { x: 75.4, y: 75.6, mira: [0.7, 0.8], fijo: true, hace: [['cartas', 14, 26], ['quieto', 5, 9]] }, cartografo: { x: 51.5, y: 51.5, mira: [0.8, 1], hace: [['palpar', 12, 22], ['quieto', 4, 7]] }, hald: { x: 119.5, y: 61.5, mira: [1, 0.2], ruta: [[119, 68], [112, 65]], para: [8, 18], paso: 1.2, hace: [['vigilar', 8, 18]] },
  }; for (const id of Object.keys(G)) p.marca('npc', [Math.floor(G[id].x), Math.floor(G[id].y)], id); p.extra.gente = G;
  const dice = (id: string) => ALDEAS[2].gente.find((q) => q.id === id)?.dice as [string, string][] | undefined, V: Vecino[] = [
    { id: 'al2_aguadora', x: 57.6, y: 57.4, mira: [1, 0.2], ruta: [[53, 62], [48.5, 66]], para: [6, 14], paso: 1.2, hace: [['agua', 7, 12], ['quieto', 5, 9]] }, { id: 'al2_mercader', x: 84.5, y: 47.4, mira: [0.1, 1], hace: [['pregonar', 7, 12], ['quieto', 5, 9]] }, { id: 'al2_dados_a', x: 60.4, y: 78.4, mira: [1, 0.5], fijo: true, hace: [['dados', 8, 16], ['quieto', 5, 9]] }, { id: 'al2_dados_b', x: 62.6, y: 79.6, mira: [-1, -0.5], fijo: true, hace: [['dados', 8, 16], ['quieto', 5, 9]] },
    { id: 'al2_camellero', x: 104.5, y: 74.5, mira: [0.4, 1], hace: [['arrear', 7, 12], ['quieto', 5, 9]] }, { id: 'al2_nina', x: 90.5, y: 77.5, mira: [-1, 0.3], ruta: [[84, 80], [80, 84]], para: [5, 11], paso: 2.6, hace: [['cometa', 8, 16], ['quieto', 3, 6]] },
    { id: 'al2_tejedora', x: 51.5, y: 71, mira: [1, 0.3], fijo: true, hace: [['tejer', 14, 26], ['quieto', 5, 9]], dice: [['Esta es para el que vuelva.', 'This one is for whoever comes back.'], ['Siete mortajas este mes. Una era para mí.', 'Seven shrouds this month. One was mine.'], ['El rojo no es tinta.', 'The red is not dye.']] },
    { id: 'yusra', x: 55.4, y: 53.6, mira: [1, 0.9], hace: [['medir', 8, 16], ['quieto', 5, 9]], dice: [['Ayer el agua llegaba a esta raya.', 'Yesterday the water reached this line.'], ['La torre también se hunde. Nadie quiere medirla.', 'The tower is sinking too. No one wants to measure it.']] },
    { id: 'camello', x: 106.5, y: 79, mira: [1, 0.35], fijo: true, hace: [['echado', 20, 40]] }, { id: 'camello', x: 112.5, y: 81.5, mira: [-0.4, 1], fijo: true, hace: [['echado', 20, 40]] }, { id: 'camello', x: 102, y: 84, mira: [1, -0.2], fijo: true, hace: [['echado', 20, 40]] },
  ]; for (const v of V) v.dice ??= dice(v.id); p.extra.vecinos = V; p.extra.fauna = [{ id: 'gallina', x: 92, y: 80, n: 4, r: 3 }];
  return p;
}
