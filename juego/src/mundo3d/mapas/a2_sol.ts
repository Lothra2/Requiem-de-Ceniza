// El Templo del Sol Caído: un rayo de sol que se lleva de sala en sala. Entra por el techo roto, se dobla en espejos de bronce que se giran, calienta el sol que cierra cada paso hasta que cede, y quema lo que lo cruza.
// Cada sala agrega una idea: un espejo, dos, un gigante que carga uno a cuestas, un cristal que lo parte, una galería a oscuras donde hay que ir a buscar otro, y la arena de Hamun, donde el que manda lo tapa.
// Acá va dónde está cada cosa; lo tallado en sol_obras.ts, y lo que hace en guion_sol.ts.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { PISO, Plano, VANO, type P2 } from './plano';
import { anotaSol } from '../guion_sol';

const N = (es: string, en: string): [string, string] => [es, en];
/** Pisos: losa con el sol de bronce, losa gastada, arena que entró, cascajo, lapislázuli. */
const SOL = 0, LOSA = 1, ARENA = 2, CASCAJO = 3, LAPIS = 4;
export const TEMA: Tema3D = {
  forma: 'obra', capas: capasCon({ 0: 'losa_sol', 1: 'arena_losa', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sahrim', 7: 'roca_sahrim', 9: 'venda', 10: 'tablones', 11: 'arenisca', 12: 'signos_sol', 13: 'bronce_sol', 14: 'adobe' }),
  pisos: [[[0, 1], [2, 0.3, 1]], [[5, 1], [2, 0.5, 1]], [[2, 1], [5, 0.5, 1]], [[3, 1], [2, 0.6, 1]], [[4, 1], [2, 0.35, 1]]], sube: 9, hondo: 11, deshace: 0.7, charcos: 0, libro: 'sol', mojado: 0,
  muro: { alto: 9, cada: 7, paños: ['sol_reyes', 'sol_nicho', 'sol_ojo', 'sol_nicho', 'sol_liso'], remate: 'noche', capa: 11, labrado: 11, fondo: 11, tinte: [176, 152, 116], zocalo: 0.7, pretil: 0.7 },
  amb: (A) => { adentroDe(A, { obra: true, roca: 1.7, luna: 0.1, c: [1.05, 0.86, 0.62], cielo: 0.42, niebla: 0.016, nc: [0.075, 0.052, 0.028] }); A.topeFuego = 1.2; /* (debajo de cada lámpara el piso se iba a blanco) */ A.niebla.alto = 4; A.bajo.set(-7, -13, 0); },
};

// ------------------------------------------------------------------ lo del rayo
export interface Espejo { id: string; x: number; z: number; /** hacia dónde manda la luz, en grados (0: +x, 90: +z) */ a: number; /** por dónde pasa cada clic */ pasos: number[]; /** no existe hasta que pasa algo */ falta?: boolean }
export interface PuertaSol { id: string; x: number; z: number; /** qué suelos ocupa cerrada */ celdas: number[]; /** se abre sola cuando estos dos platos están al blanco */ platos?: string[]; T: number; abierta: boolean; /** corre a lo largo de z (la pared del oeste) */ gira?: boolean }
export interface Templo { fuentes: { id: string; x: number; z: number; on: boolean; roja?: boolean }[]; espejos: Espejo[]; puertas: PuertaSol[]; platos: { id: string; x: number; z: number; T: number }[]; cuencos: { x: number; z: number; on: boolean }[]; cristal: { x: number; z: number }; rey: { x: number; z: number; celdas: number[]; T: number; abierto: boolean }; tela: { x: number; z: number; celdas: number[]; quemada: boolean }; carga: { x: number; z: number; fija: boolean }; cadena: { x: number; z: number; tirada: boolean }; hoyo: { x: number; z: number; r: number }; altar: { x: number; z: number } }
export const temploDe = (p: Plano): Templo => p.extra.templo as Templo;

/**
 * Se baja al vestíbulo, en el sureste. De ahí el rayo va al oeste: la sala de los dos espejos, la del que carga el sol, y dobla al norte: la del cristal, la galería sin luz (que se cruza entera, ida y vuelta) y la arena.
 * Las puertas quedan siempre en las paredes del fondo, para que el sol que las cierra se vea ponerse al rojo.
 */
export function plano(def: DefZona, semilla: number): Plano {
  anotaSol(); const p = new Plano(def, 'a2_sol', '', semilla, { W: 125, H: 175 }), cel = (x: number, y: number, w: number, h: number) => { const L: number[] = []; for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) L.push(b * p.W + a); return L; };
  p.libres.add('m3_tapa'); const T: Templo = (p.extra.templo = { fuentes: [{ id: 'f1', x: 105.5, z: 152.5, on: true }, { id: 'f2', x: 93.5, z: 68.5, on: false, roja: true }], espejos: [], puertas: [], platos: [], cuencos: [], cristal: { x: 40.5, z: 101.5 }, rey: { x: 75.5, z: 134.6, celdas: cel(74, 134, 3, 2), T: 0, abierto: false }, tela: { x: 59.5, z: 134.5, celdas: cel(57, 134, 5, 1), quemada: false }, carga: { x: 32.5, z: 142.5, fija: false }, cadena: { x: 97.5, z: 66.5, tirada: false }, hoyo: { x: 37.5, z: 31.5, r: 6 }, altar: { x: 37.5, z: 23.4 } });
  const ocupa = (x: number, z: number, w: number, d: number) => p.pon('m3_tapa', 'obra', [Math.round(x - w / 2) + (w - 1) / 2, Math.round(z - d / 2) + (d - 1) / 2], { h: [w, d], bloquea: true }), espejo = (id: string, x: number, z: number, a: number, pasos: number[], falta = false) => { T.espejos.push({ id, x, z, a, pasos, falta }); if (!falta) ocupa(x, z, 2, 2); }, O8 = [0, 45, 90, 135, 180, 225, 270, 315];
  // ---------------------------------------------------------------- las salas
  p.sala('V', 94, 142, 24, 22, SOL); p.rect(88, 150, 6, 5, PISO, LOSA);
  p.sala('1', 54, 136, 34, 31, LOSA); p.rect(48, 140, 6, 5, PISO, LOSA); p.rect(74, 133, 3, 3, PISO, LOSA).rect(70, 123, 11, 10, PISO, LAPIS); p.rect(57, 132, 5, 4, PISO, ARENA).rect(54, 120, 12, 12, PISO, ARENA);
  p.sala('2', 18, 124, 30, 34, LOSA); p.rect(36, 117, 6, 7, PISO, LOSA);
  p.sala('3', 22, 83, 36, 34, SOL); p.rect(38, 76, 5, 7, PISO, LOSA);
  p.sala('4', 34, 60, 68, 16, LOSA); p.rect(83, 56, 4, 4, PISO, LOSA).rect(78, 45, 14, 11, PISO, ARENA); p.rect(64, 56, 4, 4, PISO, LOSA).rect(60, 46, 12, 10, PISO, LOSA); p.rect(35, 53, 5, 7, PISO, LOSA);
  p.disco([37.5, 31.5], 21, PISO, SOL).rect(35, 50, 5, 4, PISO, SOL); for (let y = 24; y < 40; y++) for (let x = 30; x < 46; x++) if (Math.hypot(x + 0.5 - 37.5, y + 0.5 - 31.5) < 6.1) p.cel[y * p.W + x] = VANO; p.punto('B', 37, 31);
  // la arena que entró por los techos rotos
  for (const [x, z, r] of [[104, 154, 5], [92, 70, 5.5], [60, 126, 5], [84, 50, 6], [24, 152, 4], [82, 162, 4], [28, 112, 4]] as const) for (let y = Math.floor(z - r); y <= z + r; y++) for (let a = Math.floor(x - r); a <= x + r; a++) if (p.es(a, y) === PISO && Math.hypot(a - x, (y - z) * 1.2) < r * (0.72 + 0.28 * Math.sin(a * 1.7 + y * 2.3))) p.mat[y * p.W + a] = ARENA;
  for (let y = 24; y < 40; y++) for (let x = 29; x < 47; x++) if (p.es(x, y) === PISO && Math.hypot(x + 0.5 - 37.5, y + 0.5 - 31.5) < 8.4) p.mat[y * p.W + x] = LAPIS; p.rect(38, 60, 62, 0, PISO, LOSA); for (let x = 36; x < 100; x++) for (const y of [67, 68, 69]) p.mat[y * p.W + x] = LAPIS;
  p.mec('templo', 'V', { id: 'templo' }); p.salida('a2_ruinas', [105, 142], 'sube', [0, 1], 5); p.extra.vano = { hondo: 9, negro: [6, 9] };
  // ---------------------------------------------------------------- 1: el vestíbulo. Un espejo, y los que rezan de espaldas
  espejo('m1', 105.5, 152.5, 45, O8); T.puertas.push({ id: 'p1', x: 90.5, z: 152.5, celdas: cel(90, 150, 2, 5), T: 0, abierta: false, gira: true });
  p.pelea([100, 160], [['satiro', 3]], { r: 2.6, hace: 'reza', solo: true, mira: [0, 1], vista: 7 }); p.pelea([112, 160], [['esqueleto', 3]], { r: 2 });
  // ---------------------------------------------------------------- 2: los dos espejos, el rey de las manos, la tela
  espejo('a', 75.5, 152.5, 0, O8); espejo('b', 75.5, 142.5, 45, O8); T.puertas.push({ id: 'p2', x: 50.5, z: 142.5, celdas: cel(50, 140, 2, 5), T: 0, abierta: false, gira: true });
  for (const [x, z] of [[62, 150], [84.5, 142.5], [58, 164.5], [82, 160]] as const) { T.cuencos.push({ x: x + 0.5, z: z + 0.5, on: false }); ocupa(x + 0.5, z + 0.5, 1, 1); } p.columnas.push({ cx: 64, cy: 158, r: 1, v: 'sol:7' }, { cx: 66, cy: 146, r: 1, v: 'sol:3.4' }, { cx: 82, cy: 164, r: 1, v: 'sol:7' });
  p.pelea([64, 153], [['momia', 5]], { r: 4 }); p.pelea([83, 146], [['satiro', 3]], { r: 2.6 }); p.pelea([58, 140], [['esqueleto_arquero', 3]], { r: 2.4 }); p.pelea([60, 125], [['momia', 3]], { r: 3, calidad: 1 }); p.cofre([63, 122], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([75, 125], 'cerrado', { id: 'cofre_noble', escondido: true }); p.cofre([85, 164]);
  // ---------------------------------------------------------------- 3: el que carga el sol
  T.puertas.push({ id: 'p3', x: 39, z: 120.5, celdas: cel(36, 120, 6, 2), T: 0, abierta: false }); espejo('g', 32.5, 142.5, 0, O8, true); p.pelea([32, 142], [['golem_de_piedra', 1]], { id: 'carga', r: 0.2, calidad: 1, viste: 'rey', mods: [], nombre: N('El que Carga el Sol', 'The One Who Bears the Sun'), hace: 'quieto', vista: 0.1 });
  for (const [x, z] of [[22, 128], [43, 128], [22, 153], [43, 153]] as const) { T.cuencos.push({ x: x + 0.5, z: z + 0.5, on: false }); ocupa(x + 0.5, z + 0.5, 1, 1); } p.pelea([24, 134], [['esqueleto_arquero', 3]], { r: 2.6 }); p.pelea([40, 150], [['momia', 5]], { r: 4 }); p.pelea([25, 150], [['sin_rostro', 3]], { r: 3 }); p.pelea([42, 132], [['esqueleto_arquero', 2]], { r: 2 });
  // ---------------------------------------------------------------- 4: el cristal que lo parte en dos
  espejo('c', 40.5, 113.5, 270, [270, 315, 0, 45, 90, 135, 180, 225]); ocupa(40.5, 101.5, 2, 2); espejo('d', 50.5, 91.5, 90, O8); espejo('e', 30.5, 91.5, 180, O8); T.platos.push({ id: 'pd', x: 50.5, z: 84.2, T: 0 }, { id: 'pe', x: 30.5, z: 84.2, T: 0 }); for (const q of T.platos) ocupa(q.x, 83.5, 4, 1); T.puertas.push({ id: 'p4', x: 40.5, z: 79.5, celdas: cel(38, 79, 5, 2), platos: ['pd', 'pe'], T: 0, abierta: false });
  p.pelea([29, 101], [['sin_rostro', 4]], { r: 4 }); p.pelea([51, 102], [['satiro', 4]], { r: 3.6 }); p.pelea([41, 90], [['momia', 4]], { r: 3.4 }); p.pelea([53, 88], [['esqueleto_arquero', 2]], { r: 2 }); p.columnas.push({ cx: 27, cy: 107, r: 1, v: 'sol:7' }, { cx: 52, cy: 107, r: 1, v: 'sol:4.4' }); p.cofre([25, 86]);
  // ---------------------------------------------------------------- 5: la galería sin luz. El rayo no llega: hay que ir hasta el fondo a buscar otro
  for (let i = 0; i < 9; i++) for (const y of [62, 72]) { if (i === 7 && y === 72) continue; p.columnas.push({ cx: 44 + i * 6, cy: y, r: 1, v: `sol:${(i * 7 + y) % 5 === 0 ? 3.2 : 7}` }); } T.fuentes[1].on = false; espejo('f', 93.5, 68.5, 90, O8); espejo('h', 37.5, 68.5, 0, O8); T.puertas.push({ id: 'p5', x: 37.5, z: 56.5, celdas: cel(35, 56, 5, 2), T: 0, abierta: false });
  for (const [x, z, n] of [[50, 65, 3], [59, 71, 4], [70, 65, 3], [79, 71, 4]] as const) p.pelea([x, z], [['momia', n]], { r: 2.6, hace: 'quieto', vista: 4.6, solo: true }); p.pelea([88, 66], [['sin_rostro', 3]], { r: 2.6, vista: 6 }); p.pelea([85, 49], [['escorpion_gigante', 2]], { r: 3, surge: 'piso', vista: 6 }); p.pelea([66, 50], [['esqueleto', 4]], { r: 3, surge: 'huesos', vista: 6 }); p.cofre([89, 47], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([62, 48]); ocupa(97.5, 66.5, 1, 1);
  // ---------------------------------------------------------------- 6: la arena de Hamun, alrededor del hoyo
  espejo('j1', 37.5, 45.5, 90, O8); espejo('j2', 23.5, 31.5, 180, O8); espejo('j3', 51.5, 31.5, 0, O8); espejo('j4', 37.5, 17.5, 270, O8); ocupa(37.5, 23, 10, 3); for (const [x, z] of [[24.5, 44.5], [50.5, 44.5], [24.5, 18.5], [50.5, 18.5]] as const) { T.cuencos.push({ x, z, on: false }); ocupa(x, z, 1, 1); }
  p.cofre([30, 14], 'cerrado', { id: 'cofre_noble' }); p.jefe = { cx: 43, cy: 25, r: 19 }; Object.assign(p.extra, { visteJefe: 'hamun', miraJefe: [-0.7, 0.7], despierta: 13, radioJefe: 1, oleada: ['momia'], cuerpos: ['momia', 'satiro'] });
  p.extra.altos = []; p.extra.paños = [];
  // ---------------------------------------------------------------- los nombres
  p.lugar('V', 9, N('El Vestíbulo', 'The Vestibule'), N('Un pedazo de techo falta, y por ahí entra lo que queda del día. El bronce está tibio.', 'Part of the roof is missing, and what is left of the day comes in through it. The bronze is warm.'), 'hito');
  p.lugar([71, 151], 13, N('La Sala de los Dos Espejos', 'The Hall of the Two Mirrors'), N('Los sacerdotes medían la fe en cuántas veces doblaban la luz sin perderla.', 'The priests measured faith by how many times they bent the light without losing it.')); p.lugar([32, 141], 13, N('El que Carga el Sol', 'The One Who Bears the Sun'), N('Lo hicieron de piedra para que no se cansara. Siempre te mira, y la luz le sale por la espalda.', 'They made him of stone so he would not tire. He always faces you, and the light leaves through his back.'), 'hito');
  p.lugar([40, 99], 13, N('La Sala del Cristal', 'The Crystal Hall'), N('Un rayo entra y salen dos. Ninguno de los dos es el que entró.', 'One ray goes in and two come out. Neither is the one that went in.')); p.lugar([68, 68], 20, N('La Galería sin Luz', 'The Lightless Gallery'), N('Hasta acá no llegó nunca ningún rayo. Los que esperan entre las columnas lo saben.', 'No ray ever reached this far. Those waiting between the columns know it.')); p.lugar([37, 31], 17, N('El Altar que Mira hacia Abajo', 'The Altar That Looks Down'), N('Lo dieron vuelta a pulso, entre todos, la noche en que el sol no contestó.', 'They turned it over by hand, all of them together, the night the sun did not answer.'), 'hito');
  void CASCAJO; const q: P2 = [0, 0]; void q; return p;
}
