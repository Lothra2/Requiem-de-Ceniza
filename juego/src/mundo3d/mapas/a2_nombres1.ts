// El Pozo de los Nombres, dibujado a mano: una pirámide de escaleras al revés. Tres flancos (el del oeste, el del fondo, que da de frente a la cámara, y el del norte) bajan en siete terrazas; cada una se une a la de abajo por tramos
// cruzados, y por la boca entra un tajo de sol que camina (guion_nombres.ts). Las tres últimas están bajo el agua negra hasta que alguien gira la rueda, que queda del otro lado. Ramales: el cuarto de los canteros (arriba, al este), la
// cámara del agua (a media altura, al este) y el pasadizo de los olvidados, que baja por afuera desde la segunda terraza hasta el fondo. Las paredes, los peldaños y lo que cuelga los levanta pozo_nombres3d.ts con las mismas cuentas de acá.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { BORDE, PISO, Plano, type P2, type Pelea } from './plano';
import { AGUA_P, altoT, celdaPozo, enLado, enPozo, ESTATUAS, lado, PASADIZO, PN, SOL, TIROLESA, type Fl } from '../pozo_nombres3d';
import { anotaPozo } from '../guion_nombres';

export const TEMA: Tema3D = {
  forma: 'obra', capas: capasCon({ 0: 'losa_pozo', 1: 'nombres', 2: 'arena', 3: 'grava_seca', 4: 'lapis', 5: 'losa_sahrim', 6: 'basalto', 9: 'arenisca', 10: 'tablas', 11: 'nombres', 12: 'piedra', 13: 'relieve', 14: 'basalto' }),
  pisos: [[[0, 1], [2, 0.34, 1]], [[5, 1], [2, 0.4, 1]], [[2, 1], [0, 0.3, 1]], [[3, 1], [0, 0.3, 1]], [[4, 1], [0, 0.3, 1]], /* lo que estuvo debajo del agua */ [[6, 1], [0, 0.42, 1]]], sube: 8, hondo: 12, deshace: 0.5, charcos: 0, libro: 'nombres1', mojado: 0.12,
  muro: { alto: 7.6, cada: 6, paños: ['pn_lista', 'pn_nicho', 'pn_manos', 'pn_lista'], remate: 'noche', capa: 11, labrado: 12, fondo: 13, tinte: [150, 142, 132], zocalo: 0.8, pretil: 0.55, teas: 17 },
  amb: (A) => {
    adentroDe(A, { roca: 1.5, luna: 1, c: [1, 1, 1], cielo: 0.5, niebla: 0.011, nc: [0.02, 0.028, 0.046], exp: 1.5 });
    // el sol entra por la boca, de la derecha y de frente: raspa la pared del fondo y saca los nombres. La tapa que lo corta en tajos solo la ve él (guion_nombres.ts)
    A.lunaD.set(SOL[0], SOL[1], SOL[2]).normalize(); A.lunaC.setRGB(4.1, 2.75, 1.5); A.cielo.setRGB(0.105, 0.15, 0.27); A.suelo.setRGB(0.06, 0.06, 0.085); A.relleno.setRGB(0.1, 0.13, 0.22); A.niebla.alto = 60; A.niebla.luna = 0.1; A.niebla.ruido = 0.5; A.espejo = 0.09; A.bajo.set(-9, -15, 0); A.vin = 0.5;
  },
};
const N = (es: string, en: string): [string, string] => [es, en];

/** El Pozo de los Nombres. */
export function plano(def: DefZona, semilla: number): Plano {
  const W = 140, H = 130, p = new Plano(def, 'a2_nombres1', '', semilla, { W, H }), al = new Float32Array(W * H), top = altoT(0); anotaPozo();
  // ------------------------------------------------------------------ las terrazas
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const q = celdaPozo(x + 0.5, z + 0.5); if (!q) continue; const o = z * W + x, w = enPozo(x + 0.5, z + 0.5)!; p.cel[o] = q.pisa ? PISO : BORDE; /* (los tramos y los descansos los pone la obra encima: el suelo pasa por debajo, y lo que se pisa lo dice `pisoPozo`) */ al[o] = w.k > 0 && w.e < 2.8 && q.h > altoT(w.k) ? altoT(w.k) : q.h; if (q.rampa) p.ramp[o] = 1; if (w.k === PN.n && w.e > 3.2) p.som[o] = 1; if (q.pisa && al[o] < AGUA_P.alta - 0.3) p.mat[o] = 5; }
  const cuarto = (n: string, x: number, z: number, w: number, h: number, y: number | ((x: number, z: number) => number), mat = 0) => { p.sala(n, x, z, w, h, mat); for (let v = z; v < z + h; v++) for (let u = x; u < x + w; u++) al[v * W + u] = typeof y === 'number' ? y : y(u + 0.5, v + 0.5); };
  /** Un sitio de una terraza: el flanco, cuál, cuánto a lo largo (0 a 1) y a cuánto de su pared. */
  const S = (f: Fl, k: number, u: number, e: number): P2 => { const q = lado(f, k), [x, z] = enLado(q, u * q.L, e); return [Math.floor(x), Math.floor(z)]; };
  const tapa = (x: number, z: number, w = 2, h = 2) => p.pon('m3_tapa', '', [x, z], { h: [w, h], bloquea: true, capa: 'talla' });
  // ------------------------------------------------------------------ la llegada: al pie del flanco del oeste, arriba de todo
  cuarto('V', 9, 103, 13, 13, top); cuarto('v', 12, 99, 6, 5, top); p.punto('S0', 9, 109).salida('a2_oasis_muerto', 'S0', 'sube', [1, 0], 6);
  p.lugar('V', 7, N('El Umbral', 'The Threshold'), N('Las mujeres de Sahrim bajan descalzas. Cada escalón es alguien.', 'The women of Sahrim go down barefoot. Every step is someone.'));
  p.mec('pz_samira', [11, 92], { id: 'samira', dato: { y: top } }); tapa(11, 92, 2, 2);
  // ------------------------------------------------------------------ arriba, al este: donde se cortaban los nombres
  cuarto('C', 105, 8, 24, 17, top, 1); cuarto('c', 99, 12, 7, 6, top); p.lugar('C', 9, N('El cuarto de los canteros', 'The Stonecutters\' Room'), N('Aquí se cortaban los nombres antes de que hicieran falta. En cada mesa quedó uno a medias.', 'Names were cut here before they were needed. On every bench one was left half done.'));
  for (const [x, z, w, h] of [[109, 14, 3, 2], [115, 20, 3, 3], [121, 16, 3, 2], [112, 21, 2, 2], [108, 20, 2, 2], [126, 21, 3, 3], [121, 8, 2, 1]]) tapa(x, z, w, h);
  // ------------------------------------------------------------------ a media altura, al este: la rueda
  cuarto('A', 105, 36, 26, 22, altoT(4)); cuarto('a', 99, 42, 7, 6, altoT(4)); p.somera(110, 40, 17, 15); /* (la rueda se ve entera desde donde se la toca) */ for (const [cx, cy] of [[111, 41], [127, 44], [111, 51], [125, 52]]) p.columnas.push({ cx, cy, r: 1 }); p.lugar('A', 10, N('La cámara del agua', 'The Water Chamber'), N('La rueda mueve el tapón del fondo. Alguien la trabó con una barra, desde adentro.', 'The wheel moves the plug at the bottom. Someone jammed it with a bar, from the inside.'));
  // ------------------------------------------------------------------ por afuera: el camino por donde bajaban a los que el rey quería olvidar
  const O = PASADIZO; cuarto('o', 27, 99, 6, 6, O.y); cuarto('O', O.x0, O.z0, O.w, O.h, O.y, 1); cuarto('P', O.x0 + O.w, 108, O.fin - O.x0 - O.w, 6, O.alto); for (let z = 108; z < 114; z++) for (let x = O.x0 + O.w; x < O.fin; x++) if (O.rampa(x + 0.5)) p.ramp[z * W + x] = 1;
  cuarto('Q', O.fin, 104, 14, 14, 0); cuarto('q', O.fin + 4, 99, 6, 6, 0); p.lugar('O', 8, N('El pasadizo de los olvidados', 'The Passage of the Forgotten'), N('Por aquí bajaban a los que el rey quería olvidar. Las estatuas se tapan la cara para no ser testigos.', 'This is how they brought down those the king wanted forgotten. The statues cover their faces so as not to be witnesses.'));
  p.mec('palanca', [O.fin + 11, 107], { id: 'pal_o', dato: { giro: Math.PI * 0.25 } }); p.mec('reja', [O.fin + 7, 101], { id: 'reja_o', celdas: p.celdas(O.fin + 7, 101.5, 6, 1), con: ['pal_o'], dato: { cerrada: N('Está trabada del otro lado. Detrás se oye goteo.', 'It is barred from the other side. Something drips behind it.'), dice: N('La reja baja. El fondo del pozo queda del otro lado.', 'The gate sinks. The bottom of the well lies beyond it.') } });
  // ------------------------------------------------------------------ el fondo: el hoyo por donde se va el agua
  p.punto('S1', 82, 84).salida('a2_nombres2', 'S1', 'baja', [-1, 0], 6); p.lugar([80, 82], 9, N('El fondo', 'The Bottom'), N('Mil años de agua negra. A los que cayeron aquí nadie los llamó.', 'A thousand years of black water. Nobody called for those who fell in here.'));
  p.extra.altura = (x: number, y: number) => al[y * W + x]; p.extra.vano = { hondo: 9, negro: [6, 9] };
  // ------------------------------------------------------------------ lo que se mueve
  p.mec('sol_pozo', [60, 60], { id: 'sol' });
  { const L: number[] = [], hon = (x: number, z: number) => { const q = celdaPozo(x + 0.5, z + 0.5); return q ? q.h : al[z * W + x]; }; for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const o = z * W + x; if (p.cel[o] === PISO && hon(x, z) < AGUA_P.alta - 0.28 && !(x >= O.fin + 4 && z >= 101 && z < 102)) L.push(o); }
    // (quien ya estuvo abajo, o viene de ahí, la encuentra vacía)
    const J = (globalThis as any).__juego?.(), d = J?.heroe?.d, bajo = J?.zona?.id === 'a2_nombres2' || (d?.mapas && Object.keys(d.mapas).some((k) => k.startsWith('a2_nombres2'))); p.mec('pz_agua', [118, 37], { id: 'agua', e: bajo ? 1 : 0, celdas: L, dato: { deja: true, dice: N('El agua se va. Había más pozo debajo.', 'The water drains. There was more well underneath.') } }); }
  p.mec('pz_soga', TIROLESA.b, { id: 'soga' }); p.mec('pz_estatuas', [O.x0 + 8, O.z0 + 6], { id: 'estatuas' }); for (const e of ESTATUAS) tapa(Math.floor(e.x + e.nx * 0.4), Math.floor(e.z + e.nz * 0.4), 2, 2);
  // las tres piedras y los nueve pedestales (tres son altares, y solo la luz dice cuáles)
  p.mec('pz_piedra', [121, 11], { id: 'piedra1', dato: { i: 0, de: 'cantero' } }); p.mec('pz_piedra', [118, 47], { id: 'piedra2', dato: { i: 1, de: 'cangrejo' } }); p.mec('pz_piedra', [O.x0 + 8, O.z0 + 10], { id: 'piedra3', dato: { i: 2, de: 'testigo' } });
  const PE: [Fl, number, number, boolean][] = [[0, 2, 0.32, false], [1, 2, 0.5, false], [2, 2, 0.6, true], [0, 4, 0.4, false], [1, 4, 0.5, true], [2, 4, 0.34, false], [0, 6, 0.44, true], [1, 6, 0.5, false], [2, 6, 0.42, false]];
  PE.forEach(([f, k, u, si], i) => { const q = S(f, k, u, 7); p.mec('pz_altar', q, { id: 'altar' + i, dato: { i, si, y: altoT(k), f } }); tapa(q[0], q[1], 2, 2); });
  p.mec('pz_ojo', S(1, 0, 0.5, 5), { id: 'ojo', con: ['altar2', 'altar4', 'altar6'], dato: { cofre: p.cofre(S(1, 0, 0.5, 5.6), 'cerrado', { id: 'cofre_noble', escondido: true }) } });
  // ------------------------------------------------------------------ quiénes: los que no quieren ser recordados, los que leen la lista y los que la cuidan
  p.pelea(S(0, 0, 0.56, 3.6), [['sin_rostro', 3]], { r: 3.4, hace: 'reza', solo: true, mira: S(0, 0, 0.56, 0), id: 'raspan' });
  p.pelea(S(1, 0, 0.2, 5), [['esqueleto', 3], ['esqueleto_arquero', 2]], { r: 4 });
  p.pelea(S(1, 0, 0.7, 4.6), [['momia', 1], ['sin_rostro', 2]], { r: 3.4 });
  p.pelea(S(2, 0, 0.36, 5), [['golem_de_piedra', 1]], { r: 1, surge: 'huesos', vista: 7 }); p.pelea(S(2, 0, 0.5, 5), [['esqueleto', 3]], { r: 2.6 });
  p.pelea(S(2, 0, 0.82, 5), [['esqueleto_arquero', 3]], { r: 3, forma: 'linea' });
  p.pelea([116, 17], [['esqueleto', 5]], { r: 4, calidad: 2, nombre: N('Harún, el que Dejó el Suyo a Medias', 'Harun Who Left His Own Half Cut'), id: 'canteros', mods: ['agorero'] });
  p.pelea(S(0, 1, 0.3, 4.2), [['sin_rostro', 2]], { r: 1.6 }); p.pelea(S(1, 1, 0.5, 4.3), [['esqueleto_arquero', 3]], { r: 3, forma: 'linea' }); p.pelea(S(2, 1, 0.5, 4.2), [['sin_rostro', 3]], { r: 2.4 });
  p.pelea(S(0, 2, 0.62, 5.4), [['momia', 2], ['esqueleto', 2]], { r: 3 }); p.pelea(S(1, 2, 0.28, 5.4), [['chacal', 1], ['esqueleto', 4]], { r: 3.4, hace: 'reza' }); p.pelea(S(2, 2, 0.36, 5.6), [['golem_de_piedra', 1]], { r: 1, surge: 'huesos', vista: 7 }); p.pelea(S(2, 2, 0.5, 5.4), [['sin_rostro', 2]], { r: 2 });
  p.pelea(S(0, 3, 0.6, 4.2), [['esqueleto', 3]], { r: 2.2, surge: 'huesos', vista: 7 }); p.pelea(S(2, 3, 0.4, 4.2), [['esqueleto_arquero', 2], ['sin_rostro', 2]], { r: 2.6 });
  p.pelea(S(0, 4, 0.7, 5.4), [['sin_rostro', 3]], { r: 3, calidad: 1 }); p.pelea(S(1, 4, 0.24, 5.4), [['momia', 3]], { r: 3, surge: 'piso', vista: 7 }); p.pelea(S(2, 4, 0.56, 5.4), [['chacal', 1], ['esqueleto', 2]], { r: 2.6 }); p.pelea(S(2, 4, 0.76, 5.8), [['golem_de_piedra', 1]], { r: 1, calidad: 1, surge: 'huesos', vista: 7 });
  p.pelea([113, 45], [['cangrejo_cripta', 2]], { r: 3, surge: 'agua', vista: 8 }); p.pelea([119, 50], [['cangrejo_cripta', 1]], { r: 0.5, calidad: 2, nombre: N('Mil Pinzas, la que se lo Llevó', 'Thousand Claws Who Took It'), surge: 'agua', vista: 8, id: 'ladrona', fuerza: [0.7, 0.75], mods: [] });
  // lo que sale cuando baja el agua (mientras tanto no hay dónde pararlos: los pone el guion a medida que asoma cada terraza)
  const honda = (de: number, s: P2, quien: Pelea['quien'], op: Partial<Pelea>) => (p.extra.hondas ??= []).push({ cx: s[0], cy: s[1], quien, surge: 'agua', vista: 8, ...op, de });
  honda(5, S(0, 5, 0.5, 4.2), [['esqueleto', 4]], { r: 2.6, vista: 7 }); honda(5, S(2, 5, 0.5, 4.2), [['sin_rostro', 3]], { r: 2.4, vista: 7 });
  honda(6, S(1, 6, 0.22, 5.4), [['momia', 2], ['esqueleto', 2]], { r: 3 }); honda(6, S(2, 6, 0.7, 5.4), [['cangrejo_cripta', 3]], { r: 3 }); honda(6, S(0, 6, 0.75, 5.4), [['sin_rostro', 4]], { r: 3 });
  honda(7, [88, 73], [['esqueleto', 4], ['esqueleto_arquero', 2]], { r: 4, vista: 9 }); honda(7, [73, 88], [['cangrejo_cripta', 3]], { r: 3.4 }); honda(7, [90, 88], [['chacal', 1], ['momia', 2]], { r: 3, vista: 9 }); honda(7, [O.fin + 7, 112], [['esqueleto', 4]], { r: 3.4 });
  // en el pasadizo
  p.pelea([O.x0 + 8, O.z0 + 7], [['sin_rostro', 5]], { r: 5.5, surge: 'tumba', vista: 0, espera: 'olvidados', id: 'olvidados' }); p.pelea([51, 111], [['momia', 2]], { r: 1.6, surge: 'tumba', vista: 6 });
  // ------------------------------------------------------------------ lo que se encuentra
  p.cofre(S(1, 1, 0.94, 4), 'cerrado'); p.cofre([126, 11], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre(S(0, 3, 0.06, 4), 'cerrado'); p.cofre([128, 39], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre(S(0, 5, 0.05, 4), 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([O.fin + 2, 115], 'cerrado'); p.cofre(S(2, 5, 0.95, 4), 'cerrado');
  p.pon('com_pozo_vida', 'lleno', S(1, 3, 0.88, 4), { tag: 'pozo' }); p.pon('com_santuario_monolito', 'activo', S(2, 6, 0.12, 6), { tag: 'santuario' });
  p.extra.spawns = [S(1, 0, 0.5, 6), S(2, 2, 0.8, 6), S(0, 2, 0.8, 6), S(1, 4, 0.7, 6), S(2, 4, 0.8, 6), S(0, 4, 0.2, 6), S(1, 2, 0.8, 6), S(2, 0, 0.6, 6)].map(([cx, cy]) => ({ cx, cy, tipo: 'comun', fuerza: 1 }));
  (p.extra.piezas ??= []).push('a2_piedra_nombres|nombres', 'cem2_velas_tumba|altarcito', 'cofre_noble|abierto', 'com_cofre|abierto', 'com_cofre_herrado|abierto');
  // el encargo de Nahla lo lleva el guion (cada piedra y cada altar tiene su sitio): que historia.ts no reparta además los suyos, que acá no tienen cuerpo
  const zona = p.zona.bind(p); p.zona = () => { const z = zona(); (z as any).misionPuesta = { ...(z as any).misionPuesta, m2s_nombres: true }; return z; };
  return p;
}
