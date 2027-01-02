// Los Nombres Borrados, dibujado a mano: lo que hay debajo del Pozo. Doce cuartos con el agua negra a los tobillos, sin sol: la única luz son los nombres de las paredes, y alguien los va apagando detrás de ti. Los pasos que nadie nombró
// cambian de sitio cuando no los miras (guion_borradora.ts); en las cuatro piedras lisas se puede grabar el propio nombre, y lo grabado se queda quieto y con luz. Con las cuatro, el laberinto se rinde y se abre la sala de ella.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { Plano, type P2, type Pelea } from './plano';
import { BORRA } from '../pozo_nombres3d';
import { anotaBorradora } from '../guion_borradora';

export const TEMA: Tema3D = {
  forma: 'obra', capas: capasCon({ 0: 'losa_pozo', 1: 'basalto', 2: 'grava_seca', 3: 'losa_sahrim', 4: 'lapis', 5: 'arena', 9: 'arenisca', 10: 'tablas', 11: 'basalto', 12: 'piedra', 13: 'relieve', 14: 'nombres' }),
  pisos: [[[0, 1], [1, 0.4, 1]], [[1, 1], [0, 0.3, 1]], [[2, 1], [0, 0.4, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]]], sube: 7, hondo: 9, deshace: 0.5, charcos: 0, libro: 'nombres2', mojado: 0.3,
  muro: { alto: 7.2, cada: 5, paños: ['pn_borra', 'pn_borra', 'pn_borra', 'pn_borra', 'pn_liso'], remate: 'noche', capa: 11, labrado: 12, fondo: 11, tinte: [120, 124, 138], zocalo: 0.7, pretil: 0.5 },
  amb: (A) => { adentroDe(A, { obra: true, roca: 2.4, luna: 0.02, c: [0.5, 0.7, 1], cielo: 0.24, niebla: 0.02, nc: [0.006, 0.009, 0.016], exp: 1.45 }); A.cielo.setRGB(0.022, 0.034, 0.062); A.suelo.setRGB(0.012, 0.014, 0.022); A.relleno.setRGB(0.02, 0.028, 0.05); A.espejo = 0.04; A.vin = 0.62; },
};
const N = (es: string, en: string): [string, string] => [es, en];

/** Los Nombres Borrados. */
export function plano(def: DefZona, semilla: number): Plano {
  const { W, H, cuartos: Q, pasos, sala: K, lisas, puerta } = BORRA, p = new Plano(def, 'a2_nombres2', '', semilla, { W, H }); anotaBorradora();
  // ------------------------------------------------------------------ los cuartos y los pasos. Todo es agua a los tobillos, menos el escalón de la llegada y la tarima de cada piedra lisa
  Q.forEach((q, i) => p.sala('R' + i, q.x, q.z, q.w, q.h, i % 3 === 1 ? 1 : 0)); for (const e of pasos) p.rect(e.x, e.z, e.w, e.h, 1, 1); p.rect(puerta.x - 3, 63, 6, 9, 1, 1); p.disco([K.x, K.z], K.r, 1, 0); p.punto('K', K.x, K.z);
  const seco = new Set<number>(), al = new Float32Array(W * H), alza = (x: number, z: number, w: number, h: number, y: number) => { for (let v = z; v < z + h; v++) for (let u = x; u < x + w; u++) { al[v * W + u] = y; seco.add(v * W + u); } }; alza(8, 32, 4, 9, 0.5); for (const l of lisas) alza(l.x - 2, l.z - 2, 5, 5, 0.42);
  p.extra.altura = (x: number, z: number) => al[z * W + x]; p.somera(1, 1, W - 2, H - 2); for (const i of seco) p.som[i] = 0; p.extra.vano = { hondo: 8, negro: [4, 7] };
  const tapa = (x: number, z: number, w = 2, h = 2) => p.pon('m3_tapa', '', [x, z], { h: [w, h], bloquea: true, capa: 'talla' });
  // ------------------------------------------------------------------ la llegada, y lo que cae de arriba
  p.punto('S0', 8, 36).salida('a2_nombres1', 'S0', 'sube', [1, 0], 6); p.lugar('R4', 7, N('La caída', 'The Fall'), N('El agua del Pozo termina aquí. Las letras que trae, también.', 'The water of the Well ends here. So do the letters it carries.')); p.haz([17, 32], { r: 2.6, h: 19, k: 0.9, c: [0.5, 0.62, 0.8] });
  for (const [i, no, re] of [[0, N('Los que se tapan', 'The Ones Who Hide'), N('Cuatro reyes que mandaron borrar a alguien. Después los borraron a ellos.', 'Four kings who had someone erased. Later they were erased too.')], [1, N('Las tablillas', 'The Hanging Tablets'), N('Cada familia colgaba la suya para que el viento la hiciera sonar. Aquí ya no hay viento.', 'Each family hung its own so the wind would make it ring. There is no wind down here anymore.')], [2, N('La cara hundida', 'The Sunken Face'), N('La tallaron de cuerpo entero. El agua ya le llega a la boca.', 'They carved her whole body. The water is up to her mouth now.')], [5, N('El barquero', 'The Boatman'), N('Remaba de una pared a otra leyendo en voz alta. Siguió hasta que no quedó qué leer.', 'He rowed from wall to wall reading aloud. He went on until there was nothing left to read.')], [6, N('El otro pozo', 'The Other Well'), N('Más abajo hay otro pozo. Nadie le puso nombre.', 'Further down there is another well. No one gave it a name.')], [8, N('Los candiles', 'The Lamps'), N('Un candil por cada muerto. Flotan apagados.', 'One lamp for each of the dead. They float unlit.')], [9, N('Los que raspan', 'The Scrapers'), N('Raspan con las uñas. Ella les prometió que no iba a doler.', 'They scrape with their nails. She promised them it would not hurt.')], [11, N('Las lápidas lisas', 'The Smooth Headstones'), N('Las que termina las deja aquí, en un montón.', 'The ones she finishes she leaves here, in a pile.')]] as [number, [string, string], [string, string]][]) p.lugar('R' + i, 6, no, re);
  p.lugar('K', 11, N('La sala sin nombre', 'The Nameless Hall'), N('No está en ninguna lista.', 'It is on no list.'), 'hito');
  for (const [x, z, w, h] of [[9, 11, 2, 3], [9, 16, 2, 3], [13, 10, 3, 2], [18, 10, 3, 2], [57, 11, 8, 4], [36, 36, 5, 4], [57, 37, 6, 6], [82, 60, 4, 4]]) tapa(x, z, w, h);
  p.cols('R3', 2, 2, 3, 3); p.cols('R7', 2, 1, 4, 4); p.cols('R10', 2, 1, 4, 5); p.cols('R9', 3, 1, 4, 9);
  // ------------------------------------------------------------------ lo que se mueve
  p.mec('br_laberinto', 'R4', { id: 'lab' }); p.mec('br_caida', [17, 32], { id: 'caida' }); tapa(17, 32, 3, 3); p.mec('br_tablillas', [35, 15], { id: 'tablillas' }); lisas.forEach((l, i) => { p.mec('br_lisa', [l.x, l.z], { id: 'lisa' + i, dato: { i, q: l.q, llama: 'graba' + i } }); tapa(l.x, l.z, 2, 1); });
  for (const u of [-2.55, -0.9, 0.9, 2.55]) tapa(Math.floor(puerta.x + u), puerta.z - 4, 1, 1);
  p.mec('br_puerta', [puerta.x, puerta.z], { id: 'puerta', celdas: p.celdas(puerta.x, puerta.z, 6, 2), con: ['lisa0', 'lisa1', 'lisa2', 'lisa3'] }); p.mec('br_jefa', [K.x, K.z], { id: 'jefa', dato: { cofre: p.cofre([K.x, K.z + 1], 'cerrado', { id: 'cofre_noble', escondido: true }) } }); p.mec('br_pila', [84, 63], { id: 'pila' }); tapa(84, 63, 2, 1);
  p.jefe = { cx: K.x, cy: K.z - 4, r: K.r }; Object.assign(p.extra, { visteJefe: 'borradora', despierta: 11, radioJefe: 0.8, miraJefe: [0, 1], jefeSolo: true, modsJefe: [], oleada: ['sin_rostro'] });
  // ------------------------------------------------------------------ quiénes
  const en = (i: number, a = 0.5, b = 0.5): P2 => [Math.floor(Q[i].x + Q[i].w * a), Math.floor(Q[i].z + Q[i].h * b)], pe = (i: number, quien: Pelea['quien'], op: Partial<Pelea> & { solo?: boolean } = {}, a = 0.5, b = 0.5) => p.pelea(en(i, a, b), quien, { r: 3.4, ...op });
  pe(0, [['sin_rostro', 4]], { hace: 'reza', solo: true, mira: [-1, -1] }, 0.55, 0.6); pe(1, [['esqueleto', 3], ['esqueleto_arquero', 2]], {}, 0.5, 0.5); pe(2, [['momia', 2], ['sin_rostro', 2]], { surge: 'agua', vista: 8 }, 0.5, 0.75); pe(3, [['golem_de_piedra', 1]], { r: 1, surge: 'huesos', vista: 7 }, 0.28, 0.75); pe(3, [['esqueleto', 3]], { r: 2.4 }, 0.7, 0.8);
  pe(5, [['cangrejo_cripta', 3]], { surge: 'agua', vista: 7 }, 0.3, 0.5); pe(6, [['chacal', 1], ['esqueleto', 4]], {}, 0.3, 0.75); pe(7, [['sin_rostro', 4]], { calidad: 2, nombre: N('El que Fue Alguien', 'The One Who Was Someone'), mods: ['teletransporta'] }, 0.5, 0.6);
  pe(8, [['cangrejo_cripta', 2], ['sin_rostro', 2]], { surge: 'agua', vista: 7 }, 0.6, 0.7); pe(9, [['sin_rostro', 5]], { hace: 'reza', solo: true, mira: [0, -1], r: 4 }, 0.5, 0.25); pe(10, [['golem_de_piedra', 1]], { r: 1, calidad: 1, surge: 'huesos', vista: 7 }, 0.24, 0.4); pe(10, [['golem_de_piedra', 1]], { r: 1, surge: 'huesos', vista: 6 }, 0.8, 0.4); pe(11, [['momia', 3]], { surge: 'agua', vista: 8 }, 0.35, 0.6);
  lisas.forEach((l, i) => p.pelea([l.x + 1, l.z + 4], [['sin_rostro', [4, 3, 4, 3][i]], [i % 2 ? 'esqueleto' : 'momia', 1]], { r: 4.4, surge: 'agua', espera: 'graba' + i }));
  // ------------------------------------------------------------------ lo que se encuentra
  p.cofre(en(1, 0.85, 0.2), 'cerrado'); p.cofre(en(0, 0.85, 0.2), 'cerrado', { id: 'com_cofre_herrado' }); p.cofre(en(7, 0.85, 0.85), 'cerrado', { id: 'com_cofre_herrado' }); p.cofre(en(9, 0.12, 0.85), 'cerrado'); p.cofre(en(5, 0.85, 0.15), 'cerrado');
  p.pon('com_pozo_vida', 'lleno', en(6, 0.85, 0.2), { tag: 'pozo' }); p.pon('com_santuario_monolito', 'activo', en(10, 0.15, 0.8), { tag: 'santuario' }); p.extra.spawns = [en(1), en(7), en(9)].map(([cx, cy]) => ({ cx, cy, tipo: 'comun', fuerza: 1 }));
  (p.extra.piezas ??= []).push('com_cofre|abierto', 'com_cofre_herrado|abierto', 'cofre_noble|abierto'); return p;
}
