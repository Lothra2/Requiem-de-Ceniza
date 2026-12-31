// El Muelle de Kesh: el pueblo del acto 3, en gris. Un pueblo encima de un río que late: el barco de Oyá río abajo, el muelle largo con la mitad más baja que la crecida, la plaza del tambor en el medio, la ceiba y su
// subida arriba, la fragua flotando camino de la selva. Tres niveles de agua, y con cada uno se camina distinto (guion_muelle.ts). Las medidas están en muelle_forma.ts y la ficha para el que lo decore en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import type { Puesto, Vecino } from '../gente3d';
import { capasCon } from '../temas3d';
import { ALDEAS } from '../../datos/aldeas';
import { Plano, PISO, BORDE, type P2 } from './plano';
import { W, H, NIVEL, MOJA, altoTira, bulto, cel, pant, suelo, tablaEn, CANOAS } from '../muelle_forma';
import { anotaMuelle, sobre } from '../guion_muelle';

/** (en gris: sin hierba ni monte, casi sin color, y una luz pareja que deja leer los altos) */
export const TEMA: Tema3D = { forma: 'campo', capas: capasCon({ 0: 'grava_seca', 2: 'arena_dura', 4: 'losa_sahrim', 6: 'grava_seca', 7: 'roca_sahrim' }), pisos: [[[6, 1]], [[2, 1]], [[2, 0.6], [4, 0.8]]], sube: 1.6, hondo: 1.6, deshace: 1.2, charcos: 0, libro: 'muelle', mojado: 0.2, lluvia: false, hierba: false, sol: { rumbo: -70, alto: 46, c: [1, 0.95, 0.88], k: 0.8 } as any, amb: (A) => { A.lluvia = 0; A.sat = 0.34; } };
const N = (es: string, en: string): [string, string] => [es, en];

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_muelle', '', semilla, { W, H }), al = new Float32Array(W * H), c = (a: number, b: number): P2 => { const q = cel(a, b); return [Math.floor(q[0]), Math.floor(q[1])]; }; anotaMuelle(); p.extra.gris = true; p.extra.sobre = sobre;
  // ------------------------------------------------------------------ las celdas: de cada una, su altura con el agua alta y si se camina
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x, [a, b] = pant(x + 0.5, y + 0.5), t = tablaEn(a, b), s = suelo(a, b), orilla = x < 2 || y < 2 || x > W - 3 || y > H - 3; al[o] = t ? altoTira(t.q, t.e, NIVEL.alto) : s.h; p.cel[o] = !orilla && (t || s.pisa) && !bulto(a, b) ? PISO : BORDE; p.mat[o] = s.m; }
  // un canto de más de tres cuartos no se sube ni se baja: la celda de abajo queda al pie, sin pisarse
  const pie = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = y * W + x; if (p.cel[o] === PISO) for (const q of [o - 1, o + 1, o - W, o + W]) if (p.cel[q] === PISO && al[q] - al[o] > 0.75) pie[o] = 1; } for (let o = 0; o < pie.length; o++) if (pie[o]) p.cel[o] = BORDE;
  // el terreno va por debajo de las tablas; lo de arriba se pide aparte (terreno_plano.ts, `sobre`)
  p.extra.altura = (x: number, y: number) => suelo(...pant(x + 0.5, y + 0.5)).h; for (const [n, a, b] of [['P', 0, 6], ['B', -63, 7], ['C', -78, 3], ['M', -26, 2], ['O', -17, 1], ['L', 9, -19], ['X', -5.6, -29], ['D', -25.6, -34.6], ['K', -51.5, -21], ['F', 24, -5], ['I', 35, 6], ['A', -2, 24], ['V', -29, -10.6], ['R', -23.4, 8], ['Q', 63, -13]] as const) p.punto(n, ...c(a, b));
  // ------------------------------------------------------------------ por dónde se llega y se sale
  p.punto('S', ...c(74, -13.4)).salida('a3_selva', 'S', 'camino', [-1, 1], 8); p.entrada('centro', c(3.6, -5.4)).entrada('portal', c(6.4, -3)).entrada('barco', c(-62, 2));
  p.lugar('B', 11, N('El barco de Oyá', 'Oya\'s Ship'), N('Amarrado con siete cabos. El río ya se llevó tres.', 'Moored with seven lines. The river has already taken three.'), 'hito').lugar('M', 10, N('El Muelle Largo', 'The Long Landing')).lugar('P', 9, N('La Plaza del Pulso', 'The Square of the Pulse'), N('El tambor suena solo. Lo golpea el río, desde abajo.', 'The drum sounds by itself. The river strikes it, from below.'), 'hito').lugar('L', 8, N('El jardín de Tlalli', 'Tlalli\'s Garden')).lugar('X', 6, N('Lo alto de la ceiba', 'The Top of the Ceiba'), N('Desde aquí el pueblo cabe en una mano.', 'From here the village fits in one hand.'), 'hito').lugar('F', 7, N('La fragua que flota', 'The Floating Forge')).lugar('I', 7, N('El islote de los pescadores', 'The Fishermen\'s Islet')).lugar('A', 9, N('La orilla baja', 'The Low Bank')).lugar('K', 5, N('El peñón', 'The Crag'), undefined, 'desvio').lugar('Q', 9, N('La puerta de la selva', 'The Jungle Gate'), N('El último farol. De aquí en adelante nadie los prende.', 'The last lamp. Beyond it, no one lights them.'));
  // ------------------------------------------------------------------ el río, las canoas
  const mojadas: number[] = []; for (let o = 0; o < W * H; o++) if (p.cel[o] === PISO && al[o] <= NIVEL.alto - MOJA) mojadas.push(o); p.mec('mu_rio', 'P', { id: 'rio', celdas: mojadas, dato: { deja: true } }); for (const q of CANOAS) p.mec('mu_canoa', c(...q.sube), { id: q.id, dato: { q } });
  // ------------------------------------------------------------------ el nudo, y lo que se encuentra
  p.pon('camp_baul', 'cerrado', c(4, -8), { tag: 'baul' }); p.punto('Z', ...c(-6.6, 4)); p.viaje('Z').v = 'encendida'; p.cofre('R', 'cerrado', { escondido: true }); p.cofre(c(-41.4, -9.6), 'cerrado');
  p.extra.reservado = [{ x: c(-7, -11.6)[0], y: c(-7, -11.6)[1], r: 2, nivel: 'bajo' }];
  // ------------------------------------------------------------------ quién está en cada sitio
  const G: Record<string, Puesto> = {}, pon = (id: string, a: number, b: number, q: Partial<Puesto> = {}) => { const [x, y] = cel(a, b); G[id] = { x, y, mira: [0.5, 1], ...q }; const r = c(a, b); p.marca('npc', r, id); };
  pon('oya', -17.2, 0.6, { mira: [0.1, 1] }); pon('hald', -4, -6.6, { mira: [1, 0.6] }); pon('ysolde', 3, 7.2, { mira: [0.6, 0.6], fijo: true }); pon('jorun', 24.4, -7, { mira: [0.7, 0.7], fijo: true }); pon('tlalli', 12, -18.6, { mira: [0.4, 1] }); pon('ixel', -7.6, -28.6, { mira: [1, 0.8] }); p.extra.gente = G;
  // los vecinos llevan cuerpo prestado hasta tener el suyo: `de` es quién es cada uno (datos/aldeas.ts, 3)
  const vec = (id: string, de: string, a: number, b: number, q: Partial<Vecino> = {}): Vecino => { const [x, y] = cel(a, b); return { id, x, y, mira: [0.5, 1], dice: ALDEAS[3].gente.find((g) => g.id === de)?.dice as [string, string][] | undefined, ...q, de } as Vecino; }, en = (a: number, b: number) => { const [x, y] = cel(a, b); return [x, y] as [number, number]; };
  p.extra.vecinos = [vec('al2_tejedora', 'al3_redera', -13, 23.4, { fijo: true }), vec('al2_aguadora', 'al3_pescadora', 9.4, 23.6, { ruta: [[...en(-1.6, 21.6)]], para: [8, 14] }), vec('al1_abuelo', 'al3_tamborero', 1.4, 4.2, { mira: [-0.7, -0.7] }), vec('al2_mercader', 'al3_cargador', -46, 4, { ruta: [[...en(-36, 1.6)], [...en(-28.6, 2)]], para: [5, 12] }), vec('al1_nino', 'al3_nino', 14.6, 25, { ruta: [[...en(4, 25.6)], [...en(-7, 24.4)]], paso: 2.4 }), vec('al1_miliciano', 'al3_cazador', 58.4, -14, { mira: [1, 0.2] }),
    vec('al1_viuda', 'vieja_del_agua', -21.6, -17.6, { dice: [N('Ayer llegaba a la tercera raya. Hoy también. El río está pensando.', 'Yesterday it reached the third mark. Today too. The river is thinking.'), N('No late para nosotros.', 'It does not beat for us.')] }), vec('al1_lenador', 'marinero', -66.4, 6.6, { dice: [N('Siete cabos. Conté cuatro.', 'Seven lines. I counted four.')] }), vec('al1_sepulturero', 'pescador', 36.4, 9.6, { dice: [N('Con el agua baja se puede venir a pie. Nadie viene.', 'When the water is low you can walk here. No one does.')] })];
  return p;
}
