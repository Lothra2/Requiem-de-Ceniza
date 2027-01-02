// La Galería de los Dormidos: tres naves larguísimas donde duermen, envueltos y respirando apenas, los que sirvieron al rey. Los mantiene dormidos el humo (canela y resina) que baja de la gran rueda del medio y corre por las canaletas
// del piso hasta los pebeteros. Se cruza en silencio con el humo a favor, o se pelea; si el humo se acaba o alguien vuelca un pebetero, se levanta la nave entera. Lo tallado (lechos, nichos, la rueda) vive en sahrim_tumbas.ts; el humo,
// los que duermen y lo que los despierta, en guion_dormidos.ts.
import type { DefZona } from '../../mundo/zona';
import { adentroDe, capasCon, type Tema3D } from '../temas3d';
import { PISO, Plano, type P2 } from './plano';
import '../sahrim_tumbas';
import '../guion_dormidos';

export const TEMA: Tema3D = {
  forma: 'obra', capas: capasCon({ 0: 'losa_resina', 1: 'venda', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sol', 11: 'arenisca', 12: 'arenisca', 13: 'relieve', 14: 'venda' }),
  pisos: [[[0, 1], [2, 0.3, 1]], [[1, 1], [2, 0.35, 1]], [[2, 1], [0, 0.3, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]], [[5, 1], [2, 0.25, 1]]],
  sube: 8, hondo: 9, deshace: 0.4, charcos: 0, libro: 'tumbas1', mojado: 0.02, vara: 0.42,
  muro: { alto: 10, cada: 5.2, paños: ['liso'], remate: 'noche', capa: 11, labrado: 12, fondo: 13, tinte: [186, 160, 122], zocalo: 0.9, pretil: 0.7, teas: 0 },
  amb: (A) => { adentroDe(A, { obra: true, roca: 2.3, luna: 0.17, c: [0.4, 0.55, 1.3], cielo: 0.27, niebla: 0.013, nc: [0.03, 0.033, 0.056], exp: 1.32 }); A.topeFuego = 1.1; /* (debajo de cada lámpara el piso se iba a blanco) */ },
};

/** Una nave: sus celdas y qué pebeteros la cuidan. */
export interface Nave { id: string; nombre: [string, string]; x: number; z: number; w: number; h: number; pebeteros: string[]; /** el arca que se abre si se la levanta y se la vence */ cofre?: string }
/** Un lecho: el pie (donde se para el que se levanta), hacia dónde da y de qué nave es. `v`: 0 uno cualquiera, 1 la madre con el suyo, 2 el vacío. */
export interface Lecho { x: number; z: number; dx: number; dz: number; nave: string; v: number }
/** La rueda del humo: su centro. Las canaletas salen de ahí. */ export const RUEDA = { x: 150, z: 140, r: 17 };

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a2_tumbas1', '', semilla, { W: 210, H: 190 }), LE: Lecho[] = [], C: P2 = [RUEDA.x, RUEDA.z];
  // ------------------------------------------------------------------ el piso: el umbral, los que sirvieron la copa, la rueda, las madres, la guardia y la puerta del rey; al sur los que vendan, al este los lechos vacíos
  p.sala('U', 22, 132, 22, 20, 2).rect(44, 139, 10, 6, PISO, 0).grada(47, 139, 5, 6);
  p.sala('N1', 54, 130, 78, 20, 0).rect(86, 150, 6, 12, PISO, 0).grada(86, 151, 6, 9).sala('E', 72, 162, 36, 20, 1);
  p.disco(C, 17, PISO, 0).disco(C, 13.4, PISO, 4).disco(C, 8.6, PISO, 5); p.circulos.splice(1, 2); p.rect(130, 135, 6, 10, PISO, 0);
  p.sala('N2', 140, 40, 20, 72, 0).rect(145, 110, 10, 15, PISO, 0).grada(145, 114, 10, 4);
  p.sala('N3', 84, 40, 48, 20, 0).rect(130, 47, 12, 6, PISO, 0).grada(133, 47, 5, 6); p.sala('K', 66, 38, 18, 26, 4);
  p.rect(164, 137, 14, 6, PISO, 0).grada(169, 137, 4, 6).sala('F', 176, 128, 28, 22, 0);
  p.nivel('U', 0).nivel('N1', -2).nivel('E', -5.2).nivel('N2', -0.8).nivel('N3', -2.4).nivel('F', -2.8);
  // ------------------------------------------------------------------ los lechos: la cabeza contra el muro, los pies al pasillo
  const banda = (x: number, z: number, w: number, h: number) => { p.pon('m3_lechos', '', [Math.floor(x + (w - 1) / 2), Math.floor(z + (h - 1) / 2)], { h: [w, h], bloquea: true, capa: 'obra' }); }, fila = (n: number, x0: number, z0: number, ex: number, ez: number, dx: number, dz: number, nave: string, v: (i: number) => number = () => 0) => { for (let i = 0; i < n; i++) LE.push({ x: x0 + ex * i, z: z0 + ez * i, dx, dz, nave, v: v(i) }); };
  banda(54, 130, 78, 5); fila(26, 55.5, 135.5, 3, 0, 0, 1, 'nave1', (i) => (i === 17 ? 2 : 0)); banda(54, 145, 31, 5); fila(10, 55.5, 144.5, 3, 0, 0, -1, 'nave1'); banda(93, 145, 39, 5); fila(13, 94.5, 144.5, 3, 0, 0, -1, 'nave1', (i) => (i === 4 ? 2 : 0));
  banda(140, 54, 5, 58); fila(19, 145.5, 55.5, 0, 3, 1, 0, 'nave2', (i) => (i % 3 === 1 ? 1 : 0)); banda(155, 40, 5, 72); fila(24, 154.5, 41.5, 0, 3, -1, 0, 'nave2', (i) => (i % 4 === 2 ? 1 : 0));
  banda(26, 132, 12, 5); fila(4, 27.5, 137.5, 3, 0, 0, 1, 'umbral', (i) => (i === 2 ? 2 : 0));
  banda(178, 128, 18, 5); fila(6, 179.5, 133.5, 3, 0, 0, 1, 'vacios', () => 2);
  p.extra.lechos = LE; p.extra.naves = [{ id: 'umbral', nombre: ['El umbral', 'The Threshold'], x: 22, z: 132, w: 22, h: 20, pebeteros: ['peb0'] }, { id: 'nave1', nombre: ['Los que sirvieron la copa', 'Those Who Poured the Cup'], x: 54, z: 130, w: 78, h: 20, pebeteros: ['peb1', 'peb2', 'peb3'], cofre: 'arca1' }, { id: 'nave2', nombre: ['Las madres', 'The Mothers'], x: 140, z: 40, w: 20, h: 72, pebeteros: ['peb4', 'peb5', 'peb6'], cofre: 'arca2' }, { id: 'nave3', nombre: ['La guardia que duerme de pie', 'The Guard That Sleeps Standing'], x: 84, z: 40, w: 48, h: 20, pebeteros: ['peb7', 'peb8', 'peb9'], cofre: 'arca3' }] as Nave[];
  // las canaletas: el humo baja de la rueda y corre por acá ([desde, hasta], de la rueda hacia afuera)
  p.extra.canales = [[141, 140, 57, 140], [150, 131, 150, 44], [150, 50, 88, 50]] as number[][];
  // los pebeteros: `k`, cuánto incienso les queda al llegar
  const PB: [string, number, number, string, number][] = [['peb0', 38, 142, 'umbral', 0.3], ['peb1', 68, 139, 'nave1', 0.9], ['peb2', 92, 139, 'nave1', 0.75], ['peb3', 117, 139, 'nave1', 0.6], ['peb4', 149, 97, 'nave2', 0.42], ['peb5', 149, 76, 'nave2', 0.3], ['peb6', 149, 56, 'nave2', 0.36], ['peb7', 122, 49, 'nave3', 0.85], ['peb8', 107, 49, 'nave3', 0.8], ['peb9', 92, 49, 'nave3', 0.8]];
  for (const [id, x, z, nave, k] of PB) { p.pon('m3_pebetero', '', [x, z], { h: [2, 2], bloquea: true, capa: 'obra', dato: { id } }); p.mec('pebetero', [x, z], { id, dato: { nave, k } }); }
  p.mec('dormidos', [93, 141], { id: 'dormidos' }); p.pon('m3_pila', '', [149, 139], { h: [6, 6], bloquea: true, capa: 'obra' }); p.mec('rueda_humo', C, { id: 'rueda' });
  // las arcas: cerradas mientras su nave duerma
  for (const [id, x, z] of [['arca1', 129, 141], ['arca2', 144, 43], ['arca3', 87, 57]] as [string, number, number][]) { const o = p.cofre([x, z], 'cerrado', { id: 'com_cofre_ornado' }); o.tag = undefined; o.dato = { arca: id }; p.mec('arca_nave', [x, z], { id }); }
  // ------------------------------------------------------------------ salidas, piedra de viaje, sitios
  p.salida('a2_ruinas', [22, 142], 'sube', [1, 0], 6).salida('a2_tumbas2', [75, 55], 'baja', [0, -1], 7); p.viaje([159, 148]);
  p.lugar('U', 10, ['El umbral de canela', 'The Cinnamon Threshold'], undefined, 'hito').lugar('N1', 16, ['Los que sirvieron la copa', 'Those Who Poured the Cup'], undefined, 'claro').lugar('E', 12, ['El cuarto de los que vendan', "The Wrappers' Room"], undefined, 'desvio').lugar('F', 12, ['Los lechos vacíos', 'The Empty Beds'], undefined, 'desvio').lugar(C, 16, ['La rueda del humo', 'The Wheel of Smoke'], undefined, 'hito').lugar('N2', 16, ['Las madres', 'The Mothers'], undefined, 'claro').lugar('N3', 15, ['La guardia que duerme de pie', 'The Guard That Sleeps Standing'], undefined, 'claro').lugar([75, 52], 8, ['La puerta del rey', "The King's Door"], undefined, 'hito');
  p.cofre([104, 178], 'cerrado', { id: 'com_cofre_herrado' });  p.cofre([25, 149], 'cerrado');
  // ------------------------------------------------------------------ el umbral: tres entraron a robar, se sentaron un rato y alguien los envolvió. Quedaron las mantas, las botas y el sahumador
  const pone = (id: string, x: number, z: number, h: P2, bloquea: boolean, dato: any = {}) => p.pon(id, '', [x, z], { h, bloquea, capa: 'obra', dato });
  pone('m3_campamento', 32, 146, [1, 1], false, { n: [0, 1] }); [[27, 138, [70, 48, 34]], [30, 138, [54, 50, 58]], [36, 138, [92, 66, 40]]].forEach(([x, z, ti]: any) => pone('m3_botas', x, z, [1, 1], false, { n: [0.2, 1], ti }));
  p.mec('sahumador', [37, 145], { id: 'sahumador', dato: {} }); p.mec('sa_lee', [30, 144], { id: 'nota_saco', dato: { nombre: ['Una nota clavada en el saco', 'A Note Pinned to the Sack'], textos: [['«Huele a canela. Nos sentamos un rato.»', '"It smells of cinnamon. We sat down for a while."'], ['Tres mantas. Tres pares de botas, al pie de tres lechos.', 'Three blankets. Three pairs of boots, at the foot of three beds.']] } });
  // ------------------------------------------------------------------ los que vendan: las mesas contra el muro del norte, la tina de sal, las vendas puestas a secar y el registro
  [[76, 168], [81, 168], [96, 168], [101, 168]].forEach(([x, z], i) => pone('m3_mesa_vendas', x, z, [3, 5], true, { n: [0, 1], i, sola: i === 2 }));
  pone('m3_tendal', 79, 163, [1, 1], false, { n: [0, 1], l: 12 }); pone('m3_tendal', 99, 163, [1, 1], false, { n: [0, 1], l: 13 }); pone('m3_tendal', 73, 174, [1, 1], false, { n: [1, 0], l: 12, al: 4.8 });
  pone('m3_tina_sal', 77, 177, [6, 4], true, { n: [0, 1] }); pone('m3_rollo_lino', 105, 174, [3, 4], true, { n: [-1, 0] }); pone('m3_atril', 92, 176, [2, 2], true, { n: [0.55, 0.85] });
  p.mec('sa_lee', [92, 178], { id: 'registro', dato: { nombre: ['El registro de los lechos', 'The Register of Beds'], caja: [-30, -70, 30, 0], r: 2.4, textos: [['«Los que sirvieron la copa: cuarenta y nueve. Las madres: cuarenta y tres. La guardia: todos.»', '"Those who poured the cup: forty-nine. The mothers: forty-three. The guard: all of them."'], ['«Se levantaron siete. Los buscamos hasta el río. Sus lechos quedan hechos.»', '"Seven got up. We searched for them as far as the river. Their beds are kept made."'], ['«Queda uno sin estrenar. Lo midió el que tiene la sombra cosida. Dice que ya viene, con una brasa en el pecho.»', '"One has never been used. The one with the sewn shadow took the measure. He says the sleeper is on the way, with an ember in the chest."']] } });
  // ------------------------------------------------------------------ los lechos vacíos: los nombres de los que faltan, las huellas que llegan y no vuelven, y el que espera
  const FALTA: [number, [string, string]][] = [[179, ['«Nadir, que servía la sal.» La venda está cortada desde adentro.', '"Nadir, who served the salt." The wrapping was cut from the inside.']], [185, ['«Ume y su hermana.» Un solo lecho. Las huellas que salen son de una.', '"Ume and her sister." One bed. The footprints leaving it belong to one.']], [188, ['«Khadir, el que contaba.» En el borde hay rayas de a cinco. Son miles.', '"Khadir, who kept count." The rim is scored in fives. There are thousands.']], [194, ['«Ífe.» Se llevó la almohada.', '"Ife." She took the pillow.']]];
  FALTA.forEach(([x, t], i) => p.mec('sa_lee', [x, 134], { id: `falta${i}`, dato: { nombre: ['Un lecho vacío', 'An Empty Bed'], textos: [t], r: 1.6 } }));
  pone('m3_lecho_marca', 200, 132, [5, 7], true, { n: [0, 1] }); p.haz([200, 133], { r: 2.6, h: 17, c: [0.5, 0.6, 1], luz: 11 });
  [[[179.6, 134.4], [181.5, 136.6], [188, 137.4], [195, 137], [199.6, 136.3]], [[185.5, 134.4], [187, 136], [193, 138.4], [198, 138], [200.4, 136.4]], [[194.4, 134.4], [196, 136.4], [199, 137.2], [201, 136.4]], [[178.4, 140.6], [184, 141.4], [191, 140.8], [197, 139.4], [201.4, 136.6]]].forEach((ruta, i) => pone('m3_huellas', 188 + i, 138, [1, 1], false, { ruta }));
  p.mec('lecho_marca', [200, 137], { id: 'lecho', dato: { x: 200.5, z: 132.5, arca: 'arca_lecho', llama: 'velan' } }); { const o = p.cofre([203, 137], 'cerrado', { id: 'com_cofre_ornado', escondido: true }); o.tag = undefined; o.dato = { arca: 'arca_lecho' }; p.mec('arca_nave', [203, 137], { id: 'arca_lecho', dato: { lecho: 1 } }); }
  // lo que tienen encima algunos: copas y collares (el lecho, por su lugar en la fila)
  const OF: [string, number, number, number][] = [['nave1', 0, 1, 5], ['nave1', 0, -1, 9], ['nave1', 0, 1, 21], ['nave2', 1, 0, 8], ['nave2', -1, 0, 5], ['nave2', -1, 0, 17]];
  OF.forEach(([nave, dx, dz, i], k) => { const e = LE.filter((l) => l.nave === nave && l.dx === dx && l.dz === dz)[i]; p.mec('ofrenda_lecho', [Math.floor(e.x), Math.floor(e.z)], { id: `ofrenda${k}`, dato: { en: [e.x - e.dx * 3.2, e.z - e.dz * 3.2], i: k } }); });
  pone('m3_ojo_puerta', 75, 55, [1, 1], false, { x: 75.5, z: 55.5 });
  // las lámparas de mano: en el cuarto de los que vendan, en la puerta del rey y una sola en los lechos vacíos
  for (const [x, z, a, b] of [[93, 162, 0, 1], [107, 162, 0, 1], [72, 168, 1, 0], [72, 180, 1, 0], [66, 44, 1, 0], [66, 58, 1, 0], [75, 38, 0, 1], [176, 146, 1, 0]]) pone('m3_lampara', x, z, [1, 1], false, { n: [a, b] });
  // ------------------------------------------------------------------ los que andan despiertos
  const q = (s: string | P2, quien: [string, number][], op: any = {}) => p.pelea(s, quien, op);
  q([33, 147], [['cangrejo_cripta', 3]], { r: 2, hace: 'come' });
  q([82, 141], [['chacal', 1], ['esqueleto', 3]], { r: 4 });
  q([109, 141], [['cangrejo_cripta', 5]], { r: 3, hace: 'come' });
  q([88, 172], [['chacal', 1], ['momia', 4]], { r: 6, calidad: 2, nombre: ['El que mide las vendas', 'He Who Measures the Wrappings'] }); q([102, 168], [['cangrejo_cripta', 4]], { r: 3, surge: 'techo', vista: 8 });
  q([160, 131], [['chacal', 1], ['esqueleto', 4]], { r: 4 }); q([142, 151], [['golem_de_piedra', 1]], { r: 1, surge: 'huesos' as any, vista: 7 }); q([150, 153], [['esqueleto', 3]], { r: 3 });
  q([183, 143], [['momia', 5]], { r: 3, ronda: [[199, 143], [199, 147], [183, 147]] }); q([200, 142], [['momia', 6]], { forma: 'puntos', puntos: [[196, 141], [198, 143], [200, 144], [202, 143], [203, 141], [195, 144]], espera: 'velan', surge: 'piso', id: 'velan' });
  q([150, 88], [['chacal', 1], ['esqueleto', 3]], { r: 4 }); q([150, 66], [['cangrejo_cripta', 6]], { r: 4, surge: 'techo', vista: 8 });
  q([114, 54], [['chacal', 1], ['esqueleto', 3]], { r: 4 }); q([80, 44], [['golem_de_piedra', 1]], { r: 1, surge: 'huesos' as any, vista: 7, calidad: 1 }); q([80, 58], [['golem_de_piedra', 1]], { r: 1, surge: 'huesos' as any, vista: 7 });
  // ------------------------------------------------------------------ los que se levantan si se levanta su nave (guion_dormidos.ts los llama)
  const levanta = (nave: string, dx: number, dz: number, L: P2[], quien = 'momia', op: any = {}) => p.pelea(L[0], [[quien, L.length]], { forma: 'puntos', puntos: L, mira: [dx, dz], espera: nave, surge: 'surgir' as any, id: nave, ...op });
  const pies = (nave: string, dx: number, dz: number, cuales: number[]) => { const F = LE.filter((e) => e.nave === nave && e.dx === dx && e.dz === dz); return cuales.map((i) => [Math.floor(F[i].x), Math.floor(F[i].z)] as P2); };
  levanta('nave1', 0, 1, pies('nave1', 0, 1, [3, 8, 12, 19, 23])); levanta('nave1', 0, -1, pies('nave1', 0, -1, [2, 6, 12, 17, 21])); levanta('umbral', 0, 1, pies('umbral', 0, 1, [0, 1, 3]));
  levanta('nave2', 1, 0, pies('nave2', 1, 0, [1, 4, 7, 10, 13, 16])); levanta('nave2', -1, 0, pies('nave2', -1, 0, [3, 8, 12, 15, 19, 22]));
  levanta('nave3', 0, 1, [[88, 41], [95, 41], [102, 41], [111, 41], [118, 41], [127, 41]]); levanta('nave3', 0, 1, [[98, 41], [115, 41]], 'momia', { calidad: 1 });
  p.extra.spawns = [{ cx: 98, cy: 54, tipo: 'comun', fuerza: 1 }]; p.extra.cuerpos = ['vesperio', 'dormido'];
  // (cada tramo de pared con lo suyo: [x, z, ancho, alto, barrio])
  p.extra.barrios = [[54, 128, 78, 24, 'nave'], [138, 38, 24, 76, 'nave'], [84, 38, 49, 24, 'guardia'], [70, 158, 40, 26, 'vendas'], [172, 124, 34, 28, 'vacios'], [128, 118, 44, 44, 'rueda'], [62, 34, 24, 32, 'puerta'], [18, 126, 28, 30, 'umbral']];
  return p;
}
