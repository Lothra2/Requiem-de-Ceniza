// El Manglar Negro: te llaman por tu nombre desde donde no hay nadie. Todo silencio tiene dueño: esa es la ley, y de ahí sale el mapa entero (manglar_forma.ts). Lo que pasa, en guion_manglar.ts; la ficha para quien lo vista, en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { Plano, PISO, BORDE, type P2 } from './plano';
import { cel, deBarco, DEL_BARCO, ESCALA, ESPEJO, ESTACADA, H, mapa, MARINEROS, pant, QUE, TRAGAN, W } from '../manglar_forma';
import { anotaManglar, sobre } from '../guion_manglar';
import { aire, enGris } from '../manglar_luz';
import { charcoEn } from '../manglar_ruido';

/** En gris, con lo que ya había: turba y musgo en lo firme, barro liso y claro por donde llama la voz, corteza en las raíces, tablas en el barco. La tormenta encima: poca luz, fría, y la de las luciérnagas. */
export const TEMA: Tema3D = { forma: 'campo', capas: capasCon({ 0: 'turba', 1: 'tierra_cueva', 3: 'musgo_sombra', 4: 'losa_cripta' }), pisos: [[[0, 1], [3, 0.95, 1]], [[1, 1], [0, 0.35, 1]], [[8, 1], [3, 0.5, 1]], [[10, 1], [0, 0.25, 1]], [[0, 1], [1, 0.3, 1]]], sube: 1.2, hondo: 2.2, deshace: 2, charcos: 0.5, libro: 'selva', mojado: 0.9,
  amb: (A) => { if (!enGris()) { aire(A); return; } A.lunaD.set(0.5, 0.8, -0.34).normalize(); A.lunaC.setRGB(0.72, 0.95, 1.12); A.cielo.setRGB(0.2, 0.3, 0.33); A.suelo.setRGB(0.07, 0.09, 0.075); A.relleno.setRGB(0.4, 0.52, 0.52); A.niebla.den = 0.011; A.niebla.alto = 5; A.niebla.ruido = 0.5; A.niebla.c.setRGB(0.03, 0.046, 0.05); A.niebla.luna = 0.2; A.vin = 0.5; A.espejo = 0.45; } };
/** La calzada de la Selva se abre sola cuando esto se quite. Mientras se viste, solo con `__acto3`. */
export const gris = true;
const N = (es: string, en: string): [string, string] => [es, en];

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_pantano', '', semilla, { W, H }), M = mapa(), c = (a: number, b: number): P2 => { const q = cel(a, b); return [Math.floor(q[0]), Math.floor(q[1])]; }, B = (q: P2): P2 => c(...deBarco(q[0], q[1])); anotaManglar(); p.extra.sobre = sobre; p.extra.manglar = M;
  const pinta: Record<number, number> = { [QUE.hondo]: 4, [QUE.isla]: 0, [QUE.fango]: 1, [QUE.raiz]: 2, [QUE.vado]: 2, [QUE.barco]: 3, [QUE.calzada]: 0, [QUE.espejo]: 4, [QUE.tronco]: 4, [QUE.tabla]: 3, [QUE.choza]: 0, [QUE.fuera]: 4 };
  for (let o = 0; o < W * H; o++) { p.cel[o] = M.pisa[o] ? PISO : BORDE; p.mat[o] = pinta[M.que[o]]; } p.extra.altura = (x: number, y: number) => M.alto[y * W + x]; if (!enGris() && !(globalThis as any).__turbaSeca) p.extra.charco = (x: number, y: number) => (M.que[Math.max(0, Math.min(H - 1, Math.floor(y))) * W + Math.max(0, Math.min(W - 1, Math.floor(x)))] === QUE.isla ? charcoEn(x, y) : 0);
  for (const [n, a, b] of [['E', -161, 0], ['R', -120, 1], ['V', -80, -42], ['W', -71, 52], ['O', -29, 10], ['D', -26, 92], ['B', -7, -49], ['A', 25, 47], ['U', 40, -91], ['M', 60, -5], ['J', ESPEJO.a, ESPEJO.b], ['N', 106, -58], ['T', 104, 60], ['1', -115, -49], ['2', -126, 41], ['3', -24, -110], ['4', 62, 94], ['5', 79, -38], ['6', 8, 112], ['7', 70, 31]] as [string, number, number][]) p.punto(n, ...c(a, b));
  // ------------------------------------------------------------------ por dónde se llega y se sale
  p.punto('s', ...c(-172, 0)).salida('a3_selva', 's', 'camino', [1, -1], 9); p.punto('h', ...c(115, -64)).salida('a3_hundida1', 'h', 'baja', [-1, 0.2], 7); p.punto('t', ...c(113, 66)).salida('a3_templo1', 't', 'baja', [-0.2, 1], 7);
  p.entrada('n', c(-160, 0)).entrada('salida_a3_templo1', c(104, 60)).entrada('salida_a3_hundida1', c(106, -58)).entrada('portal', c(-151, 0)).entrada('centro', c(-151, 0));
  p.jefe = { cx: c(ESPEJO.a, ESPEJO.b)[0], cy: c(ESPEJO.a, ESPEJO.b)[1], r: 23 }; p.extra.despierta = 14; p.extra.jefeSolo = true; p.extra.cuerpos = ['hombre_cienaga', 'bruja', 'trol_pantano', 'diablillo', 'brujo_diablillo', 'arana_cueva'];
  // ------------------------------------------------------------------ los lugares
  p.lugar('E', 10, N('Donde se Acaba la Calzada', 'Where the Causeway Ends'), N('La calzada llega hasta aquí. Las pisadas siguen.', 'The causeway ends here. The footprints go on.')).lugar('R', 23, N('El Claro de las Ranas', 'The Frog Clearing'), N('Son miles. Esta noche no duerme ninguna.', 'There are thousands. None of them will sleep tonight.'), 'hito')
    .lugar('V', 16, N('Palo Quieto', 'Stillstake'), N('Las puertas están abiertas. La mesa sigue puesta.', 'The doors stand open. The table is still set.'), 'hito').lugar('W', 16, N('Las Casas de Espaldas', 'The Houses That Turned Away'), N('Clavaron todas las ventanas que daban al agua.', 'They nailed shut every window that faced the water.'), 'hito')
    .lugar('U', 15, N('El Caserío de los Sordos', 'Deafmen\'s Hamlet'), N('Se taparon los oídos con cera. Entonces ella aprendió a escribir.', 'They stopped their ears with wax. So she learned to write.'), 'hito').lugar('O', 19, N('Los que Contestaron', 'The Ones Who Answered'), N('Están sentados, mirando el agua. Tienen la boca llena de barro.', 'They sit facing the water. Their mouths are full of mud.'), 'hito')
    .lugar('B', 20, N('El Barco de Ama', 'Ama\'s Ship'), N('Subió el río sin nadie a bordo y se acostó entre las raíces.', 'It came upriver with no one aboard and lay down among the roots.'), 'hito').lugar('D', 13, N('El embarcadero de los que esperaban', 'The Landing of Those Who Waited'), N('Esperaron aquí el barco de Ama con la antorcha prendida. El barco llegó sin nadie a bordo.', 'They waited here for Ama\'s ship with the torch lit. The ship came with no one aboard.'), 'desvio')
    .lugar('A', 17, N('Los Arcos', 'The Arches'), N('Las raíces se pararon en puntas de pie para no tocar el agua.', 'The roots rose on tiptoe so as not to touch the water.'), 'hito').lugar('M', 16, N('El Último Seco', 'The Last Dry Ground'), N('De aquí para allá no hay orilla.', 'Past this point there is no shore.')).lugar('J', 24, N('El Espejo Negro', 'The Black Mirror'), N('El agua no devuelve todo lo que mira.', 'The water does not give back everything it sees.'), 'hito')
    .lugar('N', 12, N('La Torre que Asoma', 'The Tower Above Water'), N('Es la punta. Lo demás sigue abajo, con las luces prendidas.', 'This is only the tip. The rest is below, with its lights still burning.'), 'hito').lugar('T', 12, N('La Boca del Templo', 'The Temple Mouth'), N('Las raíces no lo tapan. Lo agarran.', 'The roots do not hide it. They are holding on.'), 'hito')
    .lugar('1', 7, N('La Nasa Rota', 'The Broken Fish Trap'), undefined, 'desvio').lugar('2', 7, N('El Nido de las Garzas', 'The Herons\' Nest'), undefined, 'desvio').lugar('3', 8, N('La Silla de Pescar', 'The Fishing Chair'), undefined, 'desvio').lugar('4', 8, N('La Balsa de los Niños', 'The Children\'s Raft'), undefined, 'desvio').lugar('6', 7, N('El Fogón Mojado', 'The Wet Hearth'), undefined, 'desvio');
  // ------------------------------------------------------------------ lo que hace algo
  const celdas = (f: (a: number, b: number) => boolean) => { const q: number[] = []; for (let o = 0; o < W * H; o++) { const [a, b] = pant((o % W) + 0.5, Math.floor(o / W) + 0.5); if (f(a, b)) q.push(o); } return q; };
  p.mec('mg_manglar', 'R', { id: 'manglar' }); p.mec('mg_campana', B(DEL_BARCO.campana), { id: 'campana' });
  { const E = ESCALA, dx = E.a[0] - E.de[0], dy = E.a[1] - E.de[1], l = Math.hypot(dx, dy); p.mec('mg_escala', c(...E.a), { id: 'escala', celdas: celdas((a, b) => { const t = ((a - E.de[0]) * dx + (b - E.de[1]) * dy) / l; return t > -0.5 && t < l + 0.5 && Math.abs(((a - E.de[0]) * dy - (b - E.de[1]) * dx) / l) < E.an / 2; }) }); }
  p.mec('mg_estacada', c(ESTACADA.a, ESTACADA.b), { id: 'estacada', celdas: celdas((a, b) => Math.abs((a - ESTACADA.a) * 0.47 + (b - ESTACADA.b) * 0.88) < 0.9 && Math.hypot(a - ESTACADA.a, b - ESTACADA.b) < 4.6) });
  for (const q of MARINEROS) p.mec('mg_marinero', c(q.a, q.b), { id: q.id, dato: q });
  // la bitácora de Ama, a pedazos: una hoja en la cabina, otra al pie del mástil, otra en la proa
  DEL_BARCO.paginas.forEach((q, i) => p.mec('mg_pagina', B(q), { id: 'pagina' + i }));
  p.pon('com_piedra_viaje', 'apagada', c(-148, 6), { tag: 'viaje', capa: 'interactivo' }); p.marcas.push({ tipo: 'viaje', cx: c(-148, 6)[0], cy: c(-148, 6)[1] });
  // ------------------------------------------------------------------ lo que se encuentra el que se aparta de la voz
  for (const [a, b, id] of [[-111, -53], [-130, 45], [65, 98, 'com_cofre_herrado'], [4, 115], [74, 34, 'com_cofre_herrado'], [-68, 65], [47, -84], [82, -41]] as [number, number, string?][]) p.cofre(c(a, b), 'cerrado', { id }); p.cofre(B(DEL_BARCO.cofre), 'cerrado', { id: 'com_cofre_herrado' });
  // (dos secretos: no contárselo a Rick. El islote al que no llega ninguna senda, y la que nadie llamó)
  p.cofre(c(31, -18.5), 'cerrado', { id: 'cofre_noble', escondido: true }); p.mec('mg_vuelve', c(27, -13.5), { id: 'vuelve' }); { const co = p.cofre(c(-22, 97), 'cerrado', { id: 'cofre_noble', escondido: true }); p.mec('mg_poste', c(-24, 90), { id: 'poste', dato: { cofre: co } }); }
  // ------------------------------------------------------------------ quién anda. Cada grupo es un silencio: el que mira lo ve antes de pisarlo
  for (const t of TRAGAN) p.pelea(c(t.a, t.b), [['hombre_cienaga', t.n]], { id: t.id, r: t.r * 0.4, surge: 'agua', vista: 0, espera: t.id });
  const ho = (a: number, b: number, n: number, op: object = {}) => p.pelea(c(a, b), [['hombre_cienaga', n]], { r: 4, ...op }), sale = { surge: 'agua', vista: 7, r: 3 }, br = (a: number, b: number, n: number) => p.pelea(c(a, b), [['bruja', 1], ['hombre_cienaga', n]], { r: 5 });
  ho(-82, -46, 4, { hace: 'quieto' }); p.pelea(c(-71, -45), [['diablillo', 3], ['brujo_diablillo', 1]], { r: 4, hace: 'charla' }); ho(-117, -47, 3, sale); br(-70, 50, 4); p.pelea(c(-125, 42), [['arana_cueva', 4]], { r: 4 }); ho(-40, 8, 3, sale); ho(-22, 18, 3, sale);
  p.pelea(c(-34, 91), [['hombre_cienaga', 1], ['hombre_cienaga', 4]], { calidad: 2, r: 4, nombre: N('El Piloto de Ama', 'Ama\'s Pilot'), id: 'piloto' }); ho(-43, -53, 4); p.pelea(c(24, -60), [['trol_pantano', 1]], { r: 2, hace: 'duerme' }); ho(20, -63, 3, sale); br(-22, -108, 3);
  p.pelea(c(28, 51), [['trol_pantano', 1]], { r: 2, hace: 'duerme' }); ho(20, 42, 3); ho(33, 44, 3, sale); p.pelea(c(41, -92), [['bruja', 2], ['hombre_cienaga', 2]], { r: 4 }); p.pelea(c(33, -91), [['hombre_cienaga', 1], ['hombre_cienaga', 3]], { calidad: 1, r: 4 }); ho(62, -10, 4); br(64, 3, 3);
  p.pelea(c(61, 92), [['arana_cueva', 4]], { r: 4 }); ho(79, -37, 3, sale); p.pelea(c(7, 111), [['diablillo', 4]], { r: 4, hace: 'charla' }); ho(70, 30, 3); ho(103, -56, 4); p.pelea(c(110, -52), [['trol_pantano', 1]], { r: 2, hace: 'duerme' }); br(102, 58, 3); p.pelea(c(97, 64), [['diablillo', 3], ['brujo_diablillo', 1]], { r: 3 });
  for (const [a, b] of [[0, 80], [28, -76], [-24, -72], [-56, 76], [-62, -84], [36, 103], [55, -58], [88, 78], [45, 24]] as P2[]) ho(a, b, 2, { ...sale, r: 2 });
  return p;
}
