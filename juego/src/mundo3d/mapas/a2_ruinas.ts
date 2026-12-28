// Las Ruinas del Sol: la ciudad que era un reloj. El obelisco del medio es la aguja, el desierto la esfera, y una rueda de bronce mueve el sol. Tres horas, tres sitios: donde cae la punta de la sombra se abre lo que estaba cerrado.
// Acá va dónde está cada cosa (y cuánto sube, que es lo que da sombra); lo que se talla está en sahrim_sol.ts y ruinas_obras.ts, y lo que hace algo (la rueda, las tres horas, los que caminan por la sombra y los que caminan por la
// luz, el sol que se levanta, la losa de la esfinge) en guion_ruinas.ts.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { capasCon } from '../temas3d';
import { PISO, Plano, VACIO, VANO, type P2 } from './plano';
import { anotaRuinas } from '../guion_ruinas';

const N = (es: string, en: string): [string, string] => [es, en];
/** Con qué se pinta el piso: arena, arena pisada, losas comidas por la arena, losas de la plaza, cascajo de cantera. */
const ARENA = 0, DURA = 1, CALLE = 2, PLAZA = 3, CASCAJO = 4;
export const TEMA: Tema3D = {
  forma: 'campo', capas: capasCon({ 0: 'arena', 1: 'arena_dura', 2: 'arena_losa', 3: 'cascajo', 4: 'sal', 5: 'losa_sahrim', 6: 'grava_seca', 7: 'roca_sahrim', 8: 'palma', 9: 'venda', 10: 'tablones', 11: 'arenisca', 12: 'signos_sol', 13: 'bronce_sol', 14: 'adobe' }),
  pisos: [[[0, 1], [3, 0.35, 1]], [[1, 1], [0, 0.6, 1]], [[2, 1], [0, 0.72, 1]], [[5, 1], [0, 0.45, 1]], [[3, 1], [6, 0.75, 1]]], sube: 4.6, hondo: 10, deshace: 3, charcos: 0, libro: 'ruinas', mojado: 0, lluvia: false, hierba: false,
  arena: { dunas: 0.55, fuera: 6.5, cada: 30, viento: 28, capas: [0, 1, 2, 3], corre: 0.34, calor: 0.2 }, sol: { rumbo: -95, alto: 22, c: [1, 0.6, 0.3], k: 1.1 }, ventana: [58, 74], amb: () => {},
};

// ------------------------------------------------------------------ lo que hay en la ciudad
export type Hora = 0 | 1 | 2;
/** Las tres horas: la de los Reyes (la de siempre, el último sol), la del Sol Caído y la Hora Ciega. Dónde está el sol en cada una y dónde cae la punta. */
export const HORAS: { rumbo: number; alto: number; nombre: [string, string]; punta: P2 }[] = [
  { rumbo: -95, alto: 22, nombre: N('La Hora de los Reyes', 'The Hour of the Kings'), punta: [169.3, 43.7] }, { rumbo: 62, alto: 22, nombre: N('La Hora del Sol Caído', 'The Hour of the Fallen Sun'), punta: [86, 197.2] }, { rumbo: -55, alto: 22, nombre: N('La Hora Ciega', 'The Blind Hour'), punta: [199.8, 96.5] },
];
export interface Obra2 { que: string; x: number; z: number; /** giro alrededor del eje que sube */ g?: number; v?: number; /** ancho, hondo y alto (lo que da sombra) */ w: number; d: number; h: number; [k: string]: any }
export interface Ruinas { obras: Obra2[]; G: P2; rueda: { x: number; z: number; r: number; y: number; chica?: boolean }[]; rayas: { a: P2; b: P2; hora: Hora }[]; relojes: { x: number; z: number; r: number; v: number }[]; techo: { x: number; z: number; w: number; d: number; h: number }[]; sol: { x: number; z: number }; losa: { x: number; z: number }; reyes: { x: number; z: number }; ojo: { x: number; z: number }; /** qué hora es, y lo que ya se abrió */ hora: Hora; solAbierto: boolean; losaAbierta: boolean; ojoAbierto: boolean; visto: boolean[] }
export const ruinasDe = (p: Plano): Ruinas => p.extra.ruinas as Ruinas;

/**
 * Se llega por el oeste, del Oasis Muerto. La avenida corre hasta la plaza: al norte los reyes que se tapan la cara, al sur la columnata, que a esta hora la raya entera de sombra. En la plaza, el obelisco y la rueda. De ahí salen
 * los tres caminos que marcan las rayas de bronce: al noreste la Puerta de los Reyes, al este el patio de la esfinge, al sur el sol que se cayó. Lo que queda entre medio se recorre en redondo: el barrio de los escribas (norte), las
 * canteras (sudeste) y el jardín de relojes (sudoeste). Ningún ramal obliga a volver por donde se vino.
 */
export function plano(def: DefZona, semilla: number): Plano {
  anotaRuinas();
  const p = new Plano(def, 'a2_ruinas', '', semilla, { W: 240, H: 240 }), G: P2 = [112, 112], O: Ruinas = (p.extra.ruinas = { obras: [], G, rueda: [], rayas: [], relojes: [], techo: [], sol: { x: 86, z: 196.4 }, losa: { x: 200, z: 95.4 }, reyes: { x: 169.5, z: 38 }, ojo: { x: 0, z: 0 }, hora: 0 as Hora, solAbierto: false, losaAbierta: false, ojoAbierto: false, visto: [true, false, false] });
  p.libres.add('m3_tapa');
  /** Algo que ocupa: sus celdas, y cuánta sombra da (`h` 0: ocupa pero no tapa el sol). */
  const tapa = (x: number, z: number, w: number, d: number, h: number, ocupa = true) => { if (h > 0) O.techo.push({ x, z, w, d, h }); if (!ocupa) return; const x0 = Math.round(x - w / 2), z0 = Math.round(z - d / 2), a = Math.max(1, Math.round(w)), b = Math.max(1, Math.round(d)); p.pon('m3_tapa', 'obra', [x0 + (a - 1) / 2, z0 + (b - 1) / 2], { h: [a, b], bloquea: true }); };
  const obra = (que: string, x: number, z: number, w: number, d: number, h: number, op: Partial<Obra2> = {}) => { const q: Obra2 = { que, x, z, w, d, h, ...op }; O.obras.push(q); if (op.ocupa !== false) tapa(x, z, w, d, h); return q; };
  // ---------------------------------------------------------------- lo que se pisa
  p.tunel([[6, 112], [26, 112]], 13, ARENA).punto('S', 9, 112).rect(22, 98, 78, 29, PISO, CALLE);
  p.camara('G', 112, 112, 26, PLAZA);
  p.tunel([[124, 96], [142, 76], [162, 54]], 14, CALLE).rect(148, 39, 43, 26, PISO, PLAZA).punto('K', 169, 44);
  p.tunel([[134, 109], [158, 104], [184, 99]], 13, CALLE).camara('E', 203, 95, 24, CALLE);
  p.tunel([[105, 134], [97, 158], [90, 182]], 13, CALLE).camara('T', 86, 197, 19, PLAZA);
  p.rect(58, 48, 47, 43, PISO, ARENA).punto('B', 81, 70).rect(65, 88, 7, 12, PISO, CALLE).tunel([[96, 82], [104, 94]], 9, CALLE).tunel([[102, 60], [118, 51], [136, 46], [152, 49]], 9, ARENA);
  p.camara('C', 178, 160, 25, CASCAJO, { an: 1.25 }).tunel([[206, 114], [204, 130], [194, 144]], 10, ARENA).tunel([[158, 148], [142, 135], [130, 125]], 9, ARENA).tunel([[156, 172], [134, 186], [104, 197]], 10, ARENA);
  p.camara('J', 42, 168, 22, DURA).tunel([[37, 124], [36, 150]], 9, ARENA).tunel([[60, 178], [72, 190]], 9, ARENA);
  p.roer(1.5); p.rect(24, 100, 76, 26, PISO, CALLE).rect(150, 40, 39, 24, PISO, PLAZA).rect(65, 88, 7, 12, PISO, CALLE); p.disco('G', 24, PISO, PLAZA).disco('T', 15, PISO, PLAZA).disco('E', 21, PISO, CALLE); p.circulos.length = 0;
  for (const L of [[[8, 112], [24, 112]], [[81, 70], [68, 86], [68, 98]], [[81, 70], [96, 82], [106, 96]], [[96, 62], [118, 51], [152, 49]], [[206, 112], [204, 130], [190, 148]], [[170, 156], [142, 135], [128, 124]], [[160, 170], [134, 186], [102, 197]], [[37, 126], [36, 150], [42, 164]], [[50, 172], [64, 182], [76, 193]]] as P2[][]) p.senda(L, 2.2, DURA);
  // la arena se metió en la ciudad: lenguas de duna que tapan un tercio del empedrado (nunca la raya de una hora ni el pie de una puerta)
  const tapado = (x: number, y: number) => { const r = (a: number, b: number) => { const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); }, f = (u: number, v: number) => { const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (r(i, j) * (1 - s) + r(i + 1, j) * s) * (1 - t) + (r(i, j + 1) * (1 - s) + r(i + 1, j + 1) * s) * t; }; /* (estiradas con el viento, que sopla a 28 grados) */ const u = x * 0.883 + y * 0.469, v = -x * 0.469 + y * 0.883; return f(u * 0.052 + 3, v * 0.115 + 9) * 0.7 + f(u * 0.13 + 8, v * 0.27) * 0.3; }, raya = (x: number, y: number) => HORAS.reduce((d, h) => { const dx = h.punta[0] - 112, dz = h.punta[1] - 112, t = Math.max(0, Math.min(1, ((x - 112) * dx + (y - 112) * dz) / (dx * dx + dz * dz))); return Math.min(d, Math.hypot(x - 112 - dx * t, y - 112 - dz * t)); }, 99);
  for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) { const i = y * p.W + x; if (p.cel[i] !== PISO || (p.mat[i] !== CALLE && p.mat[i] !== PLAZA)) continue; const d = raya(x, y); if (tapado(x, y) > 0.56 + (d < 3 ? 0.4 : d < 5 ? 0.1 : 0) + (Math.hypot(x - 97, y - 121) < 7 ? 0.3 : 0)) p.mat[i] = ARENA; }
  // ---------------------------------------------------------------- las salidas
  p.salida('a2_oasis_muerto', 'S', 'camino', [1, 0], 6);
  p.rect(166, 28, 7, 12, VANO, PLAZA).salida('a2_tumbas1', [169, 41], 'baja', [0, 1], 6); p.rect(166, 28, 7, 12, VANO, PLAZA); p.rect(166, 40, 7, 3, PISO, PLAZA);
  p.salida('a2_sol', [86, 201], 'baja', [0, 1], 6); p.rect(83, 188, 6, 12, VANO, PLAZA); p.rect(82, 200, 8, 3, PISO, PLAZA);
  p.extra.vano = { hondo: 6.5 }; p.viaje([92, 134]); p.rect(88, 130, 9, 9, PISO, CALLE);
  // ---------------------------------------------------------------- la avenida: los que no miran, y la columnata que raya el piso
  ([[33, {}], [47, { manco: 1, gasto: 1.35 }], [61, { hasta: 7.4 }], [75, { gasto: 0.8 }], [89, { corona: false, gasto: 1.5, manco: -1 }]] as const).forEach(([x, op], i) => obra('coloso', x, 100, 7, 6, (op as any).hasta ? 9 : 19, { v: i + 1, op }));
  obra('cabeza', 63, 112.5, 4.4, 4, 3.6, { g: 0.7, v: 3 }); obra('trozo', 57.4, 107, 2.6, 2.2, 1.8, { v: 5, g: 0.4 }); obra('trozo', 68, 108.6, 1.8, 1.6, 1.2, { v: 6, g: 1.4 });
  [8, 8, 4.6, 8, 8, 2.4, 8, 6, 8, 8, 3.4].forEach((h, i) => { const x = 27.5 + i * 6.6; obra('columna', x, 126, 2.4, 2.4, h >= 8 ? h + 2 : h, { v: i + 3, alto: h, cap: h >= 8 }); if (h >= 8 && i % 11 !== 1 && [8, 8, 4.6, 8, 8, 2.4, 8, 6, 8, 8, 3.4][i + 1] === 8) obra('dintel', x + 3.3, 126, 6.6, 2.2, 11.6, { y: 10.02, ocupa: false }); }); for (const [x, z, g] of [[44, 121, 0.5], [60.5, 122.5, 2.2], [76, 120, 1.2]] as const) obra('tambor', x, z, 2.2, 2.2, 1.9, { g, v: Math.round(x) });
  O.techo.push(...[[30.8, 126], [50.6, 126], [83.6, 126]].map(([x, z]) => ({ x, z, w: 6.6, d: 2.2, h: 11.6 })));
  // lo alto: el arco de la entrada, el muro de las ventanas, y las torres que quedaron
  obra('arco', 24.5, 112, 4, 17, 13, { ocupa: false }); for (const z of [105.4, 118.6]) tapa(24.5, z, 4, 3, 11); O.techo.push({ x: 24.5, z: 112, w: 3, d: 10, h: 13 });
  obra('muro', 149.4, 51, 2, 21, 9, { v: 2, l: 21, alto: 9.4 }); obra('muro', 102.6, 140, 2, 15, 7, { v: 5, l: 15, alto: 7.6 });
  for (const [x, z, a, v, w] of [[106, 85, 15, 1, 7], [136, 129, 11, 2, 7], [152.5, 93, 13, 3, 6], [77.5, 175, 10, 4, 6], [192, 66, 8, 5, 6]] as const) obra('torre', x, z, w, w, a * 0.8, { v, alto: a });
  // ---------------------------------------------------------------- la plaza: el obelisco, la rueda y los doce mojones
  obra('obelisco', 112, 112, 13, 13, 2.3); for (const [w, h] of [[7, 4.9], [5, 20], [3.6, 31], [2, 35]] as const) O.techo.push({ x: 112, z: 112, w, d: w, h });
  O.rueda.push({ x: 97, z: 121.5, r: 3.2, y: 4.5 }, { x: 160, z: 55, r: 1.7, y: 2.7, chica: true }, { x: 97.5, z: 186.5, r: 1.7, y: 2.7, chica: true }, { x: 188.5, z: 106.5, r: 1.7, y: 2.7, chica: true }); for (const q of O.rueda) tapa(q.x, q.z, q.chica ? 3 : 5, q.chica ? 3 : 5, 0);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.26, x = 112 + Math.cos(a) * 22, z = 112 + Math.sin(a) * 22; if ([1, 4, 7].includes(i) || Math.hypot(x - 97, z - 121.5) < 6) continue; obra('mojon', x, z, 1.4, 1.4, 3.4, { v: i, roto: i % 4 === 2 }); }
  // las rayas de bronce: de la plaza a cada sitio, por donde cae la sombra a su hora
  HORAS.forEach((h, i) => { const dx = h.punta[0] - 112, dz = h.punta[1] - 112, l = Math.hypot(dx, dz); O.rayas.push({ a: [112 + (dx / l) * 9.2, 112 + (dz / l) * 9.2], b: [h.punta[0] - (dx / l) * 1.5, h.punta[1] - (dz / l) * 1.5], hora: i as Hora }); });
  // ---------------------------------------------------------------- la Puerta de los Reyes: el acantilado tallado
  obra('puerta', 169.5, 34, 40, 8, 15); tapa(158, 37.5, 16, 3, 15); tapa(181, 37.5, 16, 3, 15); for (const x of [161.5, 177.5]) for (const z of [47, 56]) obra('columna', x, z, 2.4, 2.4, z > 50 ? 4.4 : 9, { v: x + z, alto: z > 50 ? 4.4 : 7, cap: z < 50 });
  for (const [x, z, g] of [[134, 80, 0.8], [141, 86, 0.8], [146, 65.5, 0.8], [153, 72, 0.8]] as const) obra('manos', x, z, 3, 3, 4.6, { g: g + (x > 140 && x < 150 ? 0.4 : 0), v: Math.round(x) });
  // ---------------------------------------------------------------- el patio de la que miró
  obra('esfinge', 200, 81, 11, 24, 6.2, { ocupa: false }); tapa(200, 80.4, 11, 22, 6.2); tapa(197.4, 94, 2, 5, 1.2); tapa(202.6, 94, 2, 5, 1.2); O.techo.push({ x: 200, z: 85.6, w: 5, d: 5, h: 13.6 }, { x: 200, z: 85.4, w: 5.6, d: 5.6, h: 17 });
  obra('andamio', 193, 90, 3, 6, 11, { g: 0 }); obra('carpa', 215.5, 88, 5, 4, 3, { v: 1 }); obra('carpa', 217, 101, 5, 4, 3, { v: 2 }); obra('carreta', 209.5, 111, 4, 3, 1.6); for (const [x, z, v] of [[187, 87, 4], [221, 94, 5], [190, 113, 6], [214, 113.5, 7]] as const) obra('columna', x, z, 2.4, 2.4, v === 5 ? 9.4 : v === 7 ? 6 : 3, { v, alto: v === 5 ? 7.4 : v === 7 ? 6 : 3, cap: v === 5 });
  p.enser('hoguera', [211, 95]);
  // ---------------------------------------------------------------- las canteras: el rey que nadie terminó
  obra('sin_acabar', 180, 150, 20, 7, 4.2, { g: 0 }); for (const [x, z, w, d, h, v] of [[162, 158, 6, 5, 5, 1], [168, 168, 5, 4, 3.4, 2], [196, 160, 6, 6, 6.4, 3], [190, 171, 5, 5, 3, 4], [178, 174, 4, 4, 2.4, 5], [204, 168, 4, 5, 4, 6], [158, 146, 5, 4, 4.4, 7]] as const) obra('sillar', x, z, w, d, h, { v });
  // ---------------------------------------------------------------- el sol caído
  p.mec('ruinas', 'T', { id: 'ruinas' }); const cel: number[] = []; for (let y = 188; y < 205; y++) for (let x = 78; x < 95; x++) if (Math.hypot(x + 0.5 - 86, y + 0.5 - 196.4) < 6.6 && p.es(x, y) === PISO) cel.push(y * p.W + x); p.mec('ruinas_sol', [86, 197], { id: 'sol', celdas: cel });
  for (const [x, z, v, h] of [[74, 187, 8, 7], [98, 194, 9, 7], [73, 204, 10, 3], [96, 206, 11, 5], [86, 183.5, 12, 0]] as const) if (h) obra('columna', x, z, 2.4, 2.4, h === 7 ? 9 : h, { v, alto: h, cap: h === 7 }); for (const [x, z, g] of [[78.5, 207, 0.4], [93, 209, 1.9]] as const) obra('tambor', x, z, 2.2, 2.2, 1.9, { g, v: Math.round(x) });
  // ---------------------------------------------------------------- el barrio de los escribas: casas de adobe con el techo caído
  ([[62, 52, 11, 9, 3, 's'], [78, 50, 13, 9, 1, 's'], [95, 53, 8, 10, 2, 'o'], [62, 66, 10, 9, 5, 'e'], [90, 69, 11, 9, 4, 'o'], [62, 80, 9, 8, 7, 'e'], [80, 82, 10, 7, 6, 's']] as const).forEach(([x, z, w, d, v, pu]) => { O.obras.push({ que: 'casa', x: x + w / 2, z: z + d / 2, w, d, h: 5, v, puerta: pu }); const al = 4.6; const hueco = 2.6, mu = (x0: number, z0: number, a: number, b: number) => tapa(x0 + a / 2, z0 + b / 2, a, b, al); mu(x, z, w, 1); if (pu === 's') { const c = (w - hueco) / 2; mu(x, z + d - 1, Math.floor(c), 1); mu(x + Math.floor(c) + 3, z + d - 1, w - Math.floor(c) - 3, 1); } else mu(x, z + d - 1, w, 1); for (const [q, X] of [['o', x], ['e', x + w - 1]] as const) { if (pu === q) { const c = Math.floor((d - 3) / 2); mu(X, z + 1, 1, c); mu(X, z + 1 + c + 3, 1, d - 2 - c - 3); } else mu(X, z + 1, 1, d - 2); } });
  obra('pozo', 78, 67, 3, 3, 1.4); p.enser('hoguera', [83, 76]); for (const [x, z, v] of [[76, 74, 3], [87, 63, 1]] as const) obra('carpa', x, z, 5, 4, 3, { v }); obra('columna', 100, 78, 2.4, 2.4, 6, { v: 21, alto: 6 }); obra('mojon', 73, 62, 1.4, 1.4, 3.4, { v: 3 });
  // ---------------------------------------------------------------- el jardín de relojes: cien piedras que dan la misma hora
  { const R = p.R, L: P2[] = []; for (let k = 0; k < 900 && L.length < 26; k++) { const a = R() * 6.283, d = 4 + Math.sqrt(R()) * 17, x = 42 + Math.cos(a) * d, z = 168 + Math.sin(a) * d * 0.95; if (p.es(Math.floor(x), Math.floor(z)) !== PISO || L.some((q) => Math.hypot(q[0] - x, q[1] - z) < 5.2) || Math.hypot(x - 36, z - 150) < 5 || Math.hypot(x - 60, z - 178) < 5 || Math.hypot(x - 42, z - 170) < 6.5) continue; L.push([x, z]); const v = Math.floor(R() * 4), h = 1.6 + v * 0.7; O.relojes.push({ x, z, r: 1.1 + (v % 3) * 0.35, v }); tapa(x, z, 2, 2, h); } O.ojo = { x: 42, z: 170 }; }
  // ---------------------------------------------------------------- las alturas: lo construido a nivel, y las dunas donde nadie barre
  const llano = (x: number, y: number, w: number, h: number, v: number, paso = 8): [P2, number][] => { const L: [P2, number][] = []; for (let j = y; j <= y + h; j += paso) for (let i = x; i <= x + w; i += paso) L.push([[i, j], v]); return L; }; p.cuestas([...llano(6, 100, 96, 26, 0), ...llano(90, 90, 46, 46, 0), ...llano(150, 40, 40, 24, 0), ...llano(180, 74, 46, 42, 0), ...llano(70, 180, 32, 32, 0), ...llano(60, 50, 44, 40, 0.6), [[118, 51], 1.4], [[136, 46], 0.9], [[204, 130], -0.6], ...llano(156, 140, 48, 40, -1.8), [[142, 135], -0.6], [[134, 186], 0.5], ...llano(24, 150, 38, 38, 0.3), [[36, 138], 0.6], [[66, 184], 0.6]]);
  const lejos = (x: number, y: number) => { let d = 99; for (const [a, b, c, e] of [[24, 98, 100, 127], [88, 88, 136, 136], [148, 38, 191, 65], [180, 72, 226, 118], [68, 180, 104, 215], [58, 48, 105, 91]]) d = Math.min(d, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - e))); for (const r of O.rayas) { const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], t = Math.max(0, Math.min(1, ((x - r.a[0]) * dx + (y - r.a[1]) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.max(0, Math.hypot(x - r.a[0] - dx * t, y - r.a[1] - dz * t) - 5)); } return d; };
  p.extra.dunas = (x: number, y: number) => Math.max(p.es(Math.floor(x), Math.floor(y)) === PISO && p.mat[Math.floor(y) * p.W + Math.floor(x)] === ARENA ? 0.16 : 0, Math.min(1, lejos(x, y) / 9)) * (Math.hypot(x - 42, y - 168) < 24 ? 0.35 : Math.hypot((x - 178) / 1.25, y - 160) < 26 ? 0.2 : 0.85);
  const su = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }; const fachada = (x: number, y: number) => su(143, 147, x) * su(195, 191, x) * su(24, 27, y) * su(42, 40, y); p.extra.roca = (x: number, y: number) => Math.max(fachada(x, y), su(140, 150, x) * su(48, 40, y) * su(206, 196, x), su(148, 158, x) * su(214, 206, x) * su(138, 144, y) * su(152, 146, y), su(104, 112, x) * su(48, 44, y) * su(150, 140, x)); p.extra.sube = (x: number, y: number) => (1 - 0.97 * fachada(x, y)) * (1 + 1.1 * su(140, 152, x) * su(44, 36, y) * su(206, 192, x) + 0.6 * su(150, 160, x) * su(150, 138, y) * su(120, 130, y));
  // ---------------------------------------------------------------- lo que crece: poco y muerto
  p.extra.palmas = [[20, 103, 0.95, 'muerta'], [15, 121, 1, 'caida', 0.6], [104, 57, 0.9, 'muerta'], [146, 120, 1, 'muerta'], [221, 112, 0.9, 'muerta'], [33, 134, 1, 'caida', 2.2], [66, 208, 0.9, 'muerta'], [125, 192, 1, 'muerta'], [104, 212, 1, 'caida', 1.2]]; p.extra.matorral = [[17, 118, 2, 'seco'], [107, 60, 2.4, 'espino'], [146, 122, 2, 'seco'], [218, 116, 2, 'espino'], [30, 187, 3, 'seco'], [128, 190, 2.4, 'espino'], [196, 146, 2, 'seco'], [70, 206, 2, 'seco']];
  p.extra.pelado = (x: number, y: number) => lejos(x, y) < 1.5;
  // ---------------------------------------------------------------- quién anda por acá. Los de la sombra van donde a esta hora hay sombra; los de piedra, donde hay sol
  p.pelea([36, 113], [['sin_rostro', 3]], { r: 3, hace: 'quieto', vista: 9 }); p.pelea([50, 110], [['momia', 4]], { r: 4 }); p.pelea([72, 113], [['momia', 3], ['sin_rostro', 2]], { r: 4 }); p.pelea([86, 111], [['esqueleto_arquero', 3], ['momia', 2]], { r: 3.4 });
  p.pelea([126, 100], [['golem_de_piedra', 1]], { r: 1, surge: 'piso', vista: 8 }); p.pelea([118, 130], [['chacal', 1], ['momia', 3]], { r: 4 });
  // el barrio: los saqueadores de Hassur comen, cuentan lo robado y no miran para arriba
  p.pelea([84, 74], [['saqueador', 5]], { r: 3.4, hace: 'fuego', viste: 'hoja' }); p.pelea([70, 60], [['saqueador', 3]], { r: 2.4, hace: 'charla', viste: 'bulto' }); p.pelea([96, 74], [['saqueador', 2], ['esqueleto_arquero', 2]], { r: 3, ronda: [[96, 82], [86, 88], [74, 86]] }); p.pelea([66, 85], [['escorpion_gigante', 1]], { r: 1.4, surge: 'piso', vista: 6 }); p.pelea([99, 58], [['escorpion_gigante', 2]], { r: 2.4, surge: 'piso', vista: 7 });
  p.pelea([136, 47], [['escorpion_gigante', 1], ['chacal', 1]], { r: 3 }); p.pelea([139, 77], [['sin_rostro', 4]], { r: 3.4 });
  // los reyes tienen guardia: dos de piedra que solo despiertan si les da el sol
  p.pelea([163, 52], [['golem_de_piedra', 2]], { r: 7, forma: 'puntos', puntos: [[164, 46], [175, 46]], surge: 'piso', vista: 10 }); p.pelea([169, 58], [['momia', 4], ['chacal', 1]], { r: 5 }); p.pelea([184, 54], [['esqueleto_arquero', 3]], { r: 3 });
  // el patio: Hassur y los suyos
  p.pelea([160, 104], [['sin_rostro', 3], ['momia', 2]], { r: 4 }); p.pelea([206, 100], [['saqueador', 4]], { r: 3.4, hace: 'fuego', viste: 'cuchillos' }); p.pelea([190, 94], [['saqueador', 3], ['esqueleto_arquero', 2]], { r: 3.4, viste: 'hoja' }); p.pelea([214, 107], [['saqueador', 3]], { r: 3, hace: 'charla', viste: 'bulto' }); p.extra.spawns = [{ cx: 203, cy: 101, tipo: 'comun', fuerza: 1 }];
  p.pelea([200, 103], [['momia', 5]], { espera: 'ciega', surge: 'piso', r: 5, calidad: 1, mods: ['rapido'] });
  // las canteras: lo que quedó a medio tallar también camina
  p.pelea([172, 160], [['golem_de_piedra', 2]], { r: 4, surge: 'piso', vista: 9 }); p.pelea([188, 164], [['golem_de_piedra', 1], ['esqueleto', 4]], { r: 4, surge: 'piso', vista: 8 }); p.pelea([204, 132], [['escorpion_gigante', 2]], { r: 2.4, surge: 'piso', vista: 7 }); p.pelea([168, 176], [['esqueleto', 4], ['esqueleto_arquero', 2]], { r: 4 }); p.pelea([134, 186], [['chacal', 2], ['esqueleto', 3]], { r: 3.6 });
  // el sol caído: los que todavía le rezan
  p.pelea([98, 160], [['momia', 4]], { r: 3.6 }); p.pelea([82, 207], [['satiro', 3], ['sin_rostro', 2]], { r: 4 }); p.pelea([94, 187], [['satiro', 3]], { r: 3 }); p.pelea([86, 209], [['satiro', 4]], { espera: 'solarriba', surge: 'piso', r: 6, calidad: 1 });
  // el jardín de relojes
  p.pelea([38, 158], [['sin_rostro', 4]], { r: 4 }); p.pelea([52, 170], [['momia', 4]], { r: 4 }); p.pelea([34, 178], [['escorpion_gigante', 2]], { r: 3, surge: 'piso', vista: 7 });
  // ---------------------------------------------------------------- los cofres, a la vista de quien camina por fuera de la ruta
  p.cofre([99, 88]); p.cofre([67, 70], 'cerrado', { escondido: true }); p.cofre([82, 54], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([188, 42], 'cerrado', { id: 'com_cofre_herrado', escondido: true }); p.cofre([222, 104]); p.cofre([203, 175], 'cerrado', { id: 'com_cofre_herrado' }); p.cofre([26, 172], 'cerrado', { escondido: true }); p.cofre([102, 203]);
  (p.extra.piezas ??= []).push('com_cofre|cerrado', 'com_cofre_herrado|cerrado', 'cofre_noble|cerrado');
  // ---------------------------------------------------------------- los nombres
  p.lugar([60, 112], 14, N('La Avenida de los que no Miran', 'The Avenue of Those Who Do Not Look'), N('Cinco reyes con la cara tapada. El sol les dio en la espalda mil años y ninguno bajó las manos.', 'Five kings with covered faces. The sun beat on their backs for a thousand years and none lowered his hands.'), 'hito');
  p.lugar([112, 112], 20, N('La Plaza de la Aguja', 'The Needle Square'), N('La sombra del obelisco cruza la ciudad entera. En el piso hay tres rayas de bronce, y ella solo pisa una.', 'The obelisk throws its shadow across the whole city. Three bronze lines run in the floor, and it only treads on one.'), 'hito');
  p.lugar([81, 70], 15, N('El Barrio de los Escribas', 'The Scribes Quarter'), N('Acá se anotaba la hora. En cada puerta raspada falta el mismo nombre.', 'Here they wrote down the hour. On every scraped doorway the same name is missing.')); p.lugar([169, 50], 12, N('La Puerta de los Reyes', 'The Gate of the Kings'), N('Se abrió sola hace tres noches. Lo que sale es aire tibio, con olor a canela.', 'It opened by itself three nights ago. What comes out is warm air that smells of cinnamon.'), 'hito');
  p.lugar([203, 98], 15, N('La que Miró', 'The One Who Looked'), N('La única de Sahrim sin las manos en la cara. Le sacaron los dos ojos con un taladro.', 'The only one in Sahrim without hands over her face. They took both her eyes with a drill.'), 'hito'); p.lugar([178, 160], 16, N('Las Canteras', 'The Quarries'), N('El último rey quedó acostado, a medio salir de la piedra. Los que lo tallaban siguen ahí.', 'The last king was left lying down, half out of the rock. Those who carved him are still here.'));
  p.lugar([86, 199], 13, N('El Sol Caído', 'The Fallen Sun'), N('Cayó de cara. Desde entonces alumbra para abajo.', 'It fell on its face. Ever since, it has shone downward.'), 'hito'); p.lugar([42, 168], 15, N('El Jardín de Relojes', 'The Garden of Dials'), N('Los aprendices plantaban acá sus relojes. Todos dan la misma hora, y ninguna es la tuya.', 'Apprentices planted their dials here. They all tell the same hour, and none of them is yours.'), 'desvio');
  void VACIO; return p;
}
