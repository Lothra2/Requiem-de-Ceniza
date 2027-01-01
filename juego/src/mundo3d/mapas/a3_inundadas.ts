// Las Cavernas Inundadas: la campana mueve el agua. Tres aguas y once piedras que cantan, y Bocaferro con la de vísperas al cuello (guion_inundadas.ts). Las medidas, en inundadas_forma.ts; la ficha para quien la vista, en notas/acto3_3d.md.
import type { DefZona } from '../../mundo/zona';
import type { Tema3D } from '../temas3d';
import { adentroDe, capasCon } from '../temas3d';
import { Plano, PISO, VACIO, type P2 } from './plano';
import { BOCA, CIERRAN, cierra, cueva, H, PIEDRAS, RESBALAN, SITIOS, W } from '../inundadas_forma';
import { anotaInundadas, sobre } from '../guion_inundadas';
import { aire, enGris, HOYO } from '../inundadas_luz';

/** En gris: piedra y barro prestados (`__inundadasGris`). */
const GRIS: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'barro_rojo', 1: 'tierra_cueva', 3: 'revoque', 4: 'losa_cripta', 7: 'roca_cueva' }), pisos: [[[0, 1], [6, 0.5, 1]], [[1, 1], [4, 0.55, 1]], [[6, 1], [1, 0.6, 1]], [[3, 1], [1, 0.4, 1]], [[6, 1], [0, 0.5, 1]]], sube: 9, hondo: 6, deshace: 3, charcos: 0, libro: 'cueva', mojado: 0.72, amb: (A) => { adentroDe(A, { luna: 0.8, c: [0.66, 0.92, 1.08], cielo: 1.9, niebla: 0.007, nc: [0.02, 0.038, 0.042], exp: 1.5 }); A.vin = 0.6; A.sat = 1; A.espejo = 0.3; } };
/** Vestida: cal blanca y mojada donde se pisa, roca negro verdoso alrededor, barro que brilla en el fondo. La luz, en inundadas_luz.ts. */
const VESTIDA: Tema3D = { forma: 'roca', capas: capasCon({ 0: 'tierra_cueva', 1: 'turba', 3: 'encalado', 4: 'toba_piso', 6: 'cascajo', 7: 'roca_cueva', 12: 'toba', 13: 'encalado' }), pisos: [[[0, 1], [6, 0.34, 1]], [[4, 1], [3, 0.7, 1]], [[6, 1], [0, 0.5, 1]], [[3, 1], [6, 0.3, 1]], [[6, 1], [3, 0.5, 1]]], sube: 9, hondo: 6, deshace: 1.6, charcos: 0, libro: 'cueva', mojado: 0.78, vara: 0.85, amb: (A) => { adentroDe(A, { luna: 1, c: [0.66, 0.92, 1.08], cielo: 1, niebla: 0.007, nc: [0.01, 0.02, 0.02], exp: 1.5 }); aire(A); } };
export const TEMA: Tema3D = enGris() ? GRIS : VESTIDA;
/** Ya se entra por la Garganta de la Selva. Mientras se viste, solo con `__acto3`. */
export const gris = true;
const N = (es: string, en: string): [string, string] => [es, en];

export function plano(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'a3_inundadas', '', semilla, { W, H }), C = cueva(semilla); anotaInundadas(); p.extra.sobre = sobre; p.extra.cueva = C;
  for (let o = 0; o < W * H; o++) { p.cel[o] = C.pisa[o] ? PISO : VACIO; p.mat[o] = C.mat[o]; } p.extra.altura = (x: number, y: number) => C.alto[y * W + x];
  for (const [n, q] of Object.entries(SITIOS)) p.punto(n, q[0], q[1]);
  p.punto('a', BOCA[0], BOCA[1]).salida('a3_selva', 'a', 'cueva', [1, -0.1], 6); p.entrada('arriba', [16, 91]);
  p.jefe = { cx: 207, cy: 66, r: 20 }; p.extra.despierta = 15; p.extra.miraJefe = [0, 1]; p.extra.radioJefe = 2; p.extra.jefeSolo = true; p.extra.cuerpos = ['ahogado', 'cangrejo_cripta', 'murcielago_gigante', 'trol_pantano', 'bocaferro', ...((globalThis as any).__tanda2Prestada ? ['ogro'] : [])];
  // ------------------------------------------------------------------ los lugares
  p.lugar('S', 13, N('La Garganta por Dentro', 'Inside the Throat'), N('Manos pintadas en la pared, a tres alturas. Las de más arriba las hicieron en puntas de pie.', 'Painted hands on the wall, at three heights. Whoever left the highest stood on tiptoe.'), 'hito')
    .lugar('K', 17, N('El Puerto que No Era', 'The Harbor That Wasn\'t'), N('Oyeron una campana en la niebla y remaron hacia ella. Una campana en la niebla quiere decir puerto.', 'They heard a bell in the fog and rowed toward it. A bell in the fog means harbor.'), 'hito')
    .lugar('O', 26, N('La Nave Honda', 'The Deep Nave'), N('Llueve adentro. Llueve en un solo sitio.', 'It rains inside. It rains in a single place.'), 'hito').lugar('P', 10, N('Los que Cantan', 'The Ones Who Sing'), N('Tres pintados con la boca abierta, y a los tres les llega el agua. Al cuarto le taparon la boca.', 'Three painted with open mouths, and the water reaches all three. The fourth had his mouth covered.'))
    .lugar('G', 14, N('Las Gradas de Cal', 'The Lime Steps'), N('Gota a gota, mil años por escalón.', 'Drop by drop, a thousand years a step.')).lugar('T', 8, N('La Ventana de Arriba', 'The High Window'), N('Alguien pasó muchas noches aquí, mirándolo dormir.', 'Someone spent many nights here, watching him sleep.'), 'desvio')
    .lugar('N', 6, N('El Pozo sin Subida', 'The Pit Without a Stair'), N('Sus pisadas entran. Ninguna sale.', 'His footprints go in. None come out.'), 'desvio').lugar('J', 21, N('Donde Suena', 'Where It Rings'), undefined, 'hito')
    .lugar('E', 12, N('La Despensa', 'The Larder'), N('Los cuelga de los pies para que escurran.', 'He hangs them by the feet so they drain.')).lugar('D', 19, N('El Dormitorio', 'The Dormitory'), N('Alguien los acostó en fila. Alguien los cuenta.', 'Someone laid them in rows. Someone counts them.'), 'hito');
  // ------------------------------------------------------------------ lo que hace algo (todo lo lleva la marea; las trancas y los rincones, aparte)
  p.mec('in_marea', 'O', { id: 'marea' }); for (const q of PIEDRAS) p.mec('in_piedra', [Math.round(q.pie[0]), Math.round(q.pie[1])], { id: q.id, dato: q });
  for (const r of RESBALAN) p.mec('in_resbala', [Math.round(r.L[0][0]), Math.round(r.L[0][1])], { id: 'r_' + r.id, dato: r });
  for (const q of CIERRAN) { const L: number[] = []; for (let o = 0; o < W * H; o++) if (C.pisa[o] && cierra(q, (o % W) + 0.5, Math.floor(o / W) + 0.5)) L.push(o); p.mec('in_' + q.id, [Math.round(q.x), Math.round(q.y)], { id: q.id, celdas: L, dato: q }); }
  // ------------------------------------------------------------------ los que premian al que volvió con otra agua
  for (const [x, y, id] of [[53, 105, 'com_cofre'], [73, 158, 'com_cofre'], [58, 180, 'com_cofre_herrado'], [114, 76, 'com_cofre_herrado'], [143, 200, 'cofre_noble'], [176, 140, 'com_cofre_herrado'], [122, 69, 'com_cofre'], [177, 34, 'com_cofre_herrado'], [210, 130, 'com_cofre']] as [number, number, string][]) p.cofre([x, y], 'cerrado', { id });
  // ------------------------------------------------------------------ quién anda. Los ahogados son del agua (guion_inundadas.ts): con la baja están tirados y se cuentan. Los cangrejos y los trols son de lo seco
  const ah = (s: string | P2, n: number, r: number, op: object = {}) => p.pelea(s, [['ahogado', n]], { r, ...op }); ah([33, 99], 2, 4); ah([51, 129], 3, 3); ah([58, 149], 4, 5); ah([114, 120], 4, 5); ah([146, 116], 4, 4); ah([120, 97], 3, 4); ah([123, 56], 4, 5); ah([175, 139], 3, 3); ah([207, 78], 8, 9, { id: 'sala' });
  p.pelea([70, 153], [['ahogado', 1], ['ahogado', 4]], { calidad: 2, r: 4, nombre: N('Mauro, el que Oyó Primero', 'Mauro, Who Heard It First'), id: 'mauro' });
  p.pelea([63, 168], [['cangrejo_cripta', 3]], { r: 3 }).pelea([91, 122], [['murcielago_gigante', 4]], { r: 3, surge: 'techo', vista: 8 }).pelea([133, 138], [['cangrejo_cripta', 4]], { r: 4 }).pelea([128, 84], [['murcielago_gigante', 4]], { r: 3, surge: 'techo', vista: 8 }).pelea([78, 77], [['cangrejo_cripta', 1], ['cangrejo_cripta', 3]], { calidad: 1, r: 4 });
  p.pelea([101, 50], [['cangrejo_cripta', 3]], { r: 3 }).pelea([112, 37], [['murcielago_gigante', 5]], { r: 4, surge: 'techo', vista: 9 }).pelea([158, 33], [['murcielago_gigante', 5]], { r: 3, surge: 'techo', vista: 8 }).pelea([198, 133], [['trol_pantano', 1]], { r: 2, hace: 'duerme' }).pelea([210, 140], [['trol_pantano', 1]], { r: 2, hace: 'duerme' }).pelea([204, 130], [['cangrejo_cripta', 4]], { r: 4 }).pelea([152, 129], [['cangrejo_cripta', 3]], { r: 2.5 });
  // (las cuatro filas del dormitorio)
  { const Q: P2[] = []; for (let v = 0; v < 4; v++) for (let u = 0; u < 6; u++) Q.push([119 + u * 4.4 + (v % 2), 179 + v * 4.2]); p.pelea('D', [['ahogado', 24]], { forma: 'puntos', puntos: Q, mira: [0, 1], id: 'filas' }); }
  // (dos secretos: no contárselo a Rick. Uno lo abre la piedra partida; el otro se ve con un agua y se saca con otra)
  p.cofre([92, 171], 'cerrado', { id: 'com_cofre_herrado', escondido: true }); p.mec('in_gancho', [91, 168], { id: 'gancho' }); { const co = p.cofre([134, 195], 'cerrado', { id: 'cofre_noble', escondido: true }); p.mec('in_demas', [134, 194], { id: 'demas', dato: { cofre: co } }); }
  if (!enGris()) { /* la columna: el sol de afuera que cabe por el hoyo (la luz de verdad es la de lejos, inundadas_luz.ts; esto es el aire que se ve) */ p.haz([HOYO.x - 0.5, HOYO.z - 0.5], { r: 4.6, r1: 3.4, h: 24, c: [0.8, 0.88, 0.76], luz: 0, k: 1.15, ix: (HOYO.de.x / HOYO.de.y) * 24, iz: (HOYO.de.z / HOYO.de.y) * 24 }); p.haz([12, 91], { r: 3.4, r1: 2.2, h: 12, c: [0.6, 0.82, 0.74], luz: 0, k: 0.75, ix: -5, iz: 1.5 }); return p; }
  p.haz([131, 112], { r: 3.4, r1: 2.2, h: 20, c: [0.62, 0.86, 1.02], luz: 16, k: 1.3, ix: -2, iz: 2 }); p.haz([14, 92], { r: 3.2, r1: 2, h: 13, c: [0.72, 0.9, 0.86], luz: 11, k: 0.9, ix: 4, iz: 1 });
  for (const [x, y] of [[21, 82], [36, 80], [17, 108], [48, 123], [30, 132], [42, 157], [56, 133], [80, 141], [60, 168], [86, 130], [97, 104], [110, 84], [127, 79], [146, 83], [156, 97], [156, 120], [140, 138], [113, 126], [70, 70], [84, 76], [60, 79], [96, 62], [110, 30], [128, 36], [133, 58], [156, 31], [172, 32], [170, 101], [170, 81], [184, 80], [196, 58], [222, 60], [228, 84], [200, 98], [190, 92], [196, 129], [212, 138], [207, 112], [172, 126], [113, 172], [140, 164], [126, 192], [146, 186], [120, 178], [166, 172]] as P2[]) p.pon('cue2_hongos_luz', (x + y) % 3 ? 'azul' : 'verde', [x, y], { bloquea: false });
  return p;
}
