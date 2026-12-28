// La Abadía de Santa Oria, dibujada a mano. `abadia1`: la Nave del Silencio, una iglesia entera sin techo donde la luna todavía dibuja en el piso la bóveda que ya no está. `abadia2`: el Claustro Profanado. Lo que se talló para
// ellas y lo que hacen sus mecanismos vive en guion_abadia.ts; acá se dice dónde va cada cosa (`extra.abadia`).
import type { DefZona } from '../../mundo/zona';
import { Plano, MURO, PISO, VACIO, VANO, type P2 } from './plano';

/** Un pilar en haz: columnillas alrededor de un macizo. */
export interface Pilar { x: number; z: number; /** hasta dónde llega el capitel */ alto: number; r?: number; v?: 'entero' | 'roto' | 'tocon'; /** encima duerme una gárgola */ posada?: boolean }
/** Velas juntas en el piso, en su charco de cera. `k`: cuánto alumbran; `lr`: hasta dónde. */
export interface Racimo { x: number; z: number; n: number; r: number; k?: number; lr?: number; y?: number; alto?: number }
export interface Banco { x: number; z: number; l: number; giro: number; v?: 'sano' | 'volcado' | 'roto' }
/** Una estatua sacada de un cuerpo vivo: el mismo cuerpo hecho piedra en un momento de un gesto. `f`: qué momento (0 a 1). */
export interface Santo { x: number; z: number; mira: P2; id: string; clip: string; f: number; talla: number; /** alto del pedestal */ pie?: number; /** su variante (qué lleva) */ var?: string; fina?: boolean; cosida?: boolean; y?: number; rota?: boolean }
/** Un claro en la sombra de la bóveda, dicho donde cae en el piso: la ojiva de un ventanal alto, un pedazo de techo que falta (con sus nervios), o un trozo a cielo abierto. */
export type Claro = { t: 'ojiva'; x: number; z: number; an: number; la: number; tipo?: number } | { t: 'hoyo'; x: number; z: number; rx: number; rz: number; nervios?: number } | { t: 'rect'; x0: number; z0: number; x1: number; z1: number } | { t: 'palma'; x: number; z: number; r: number; n: number };
/** Lo suelto que se talla: qué es, dónde, hacia dónde mira y con qué detalles. */
export interface Talla3 { que: string; x: number; z: number; mira?: P2; [k: string]: any }
export interface Abadia { pilares: Pilar[]; racimos: Racimo[]; bancos: Banco[]; santos: Santo[]; claros: Claro[]; tallas: Talla3[]; /** peleas que rezan sin mirar atrás hasta que suena la campana */ misa: string[] }
export const abadiaDe = (p: Plano): Abadia => (p.extra.abadia ??= { pilares: [], racimos: [], bancos: [], santos: [], claros: [], tallas: [], misa: [] });

/** Un pilar: tapa sus celdas y queda anotado para tallarlo. */
const pilar = (p: Plano, x: number, z: number, alto: number, op: Partial<Pilar> = {}) => { p.columnas.push({ cx: x - 1, cy: z - 1, r: 1, v: 'propia' }); abadiaDe(p).pilares.push({ x, z, alto, ...op }); };
/** Algo tallado que ocupa sitio: `h` son sus celdas. */
const talla = (p: Plano, que: string, x: number, z: number, h: P2 | null, op: { [k: string]: any } = {}) => { if (h) p.pon('m3_tapa', '', [Math.floor(x), Math.floor(z)], { h, bloquea: true, capa: 'talla' }); const q: Talla3 = { que, x, z, ...op }; abadiaDe(p).tallas.push(q); return q; };
const velas = (p: Plano, x: number, z: number, n: number, r: number, op: Partial<Racimo> = {}) => { abadiaDe(p).racimos.push({ x, z, n, r, ...op }); };
const santo = (p: Plano, x: number, z: number, mira: P2, id: string, clip: string, f: number, talla1: number, op: Partial<Santo> = {}) => { p.pon('m3_tapa', '', [Math.floor(x), Math.floor(z)], { h: [2, 2], bloquea: true, capa: 'talla' }); abadiaDe(p).santos.push({ x, z, mira, id, clip, f, talla: talla1, ...op }); };

// ------------------------------------------------------------------------------------------------------------------------------------ la Nave del Silencio
export function abadia1(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'abadia', '', semilla, { W: 160, H: 195 }), A = abadiaDe(p), EX = 82.5; // (el eje de la iglesia: se entra por el sur y el ábside queda arriba, donde se ven sus paredes)
  // la galilea, la nave con sus dos laterales, y el crucero de brazo a brazo
  p.sala('G', 57, 166, 50, 18, 2); p.rect(78, 162, 9, 4, PISO, 2).rect(60, 162, 6, 4, PISO, 4).rect(99, 162, 6, 4, PISO, 4);
  p.sala('N', 55, 98, 55, 64, 2); p.rect(55, 98, 13, 64, PISO, 4).rect(97, 98, 13, 64, PISO, 4).rect(80, 98, 5, 86, PISO, 1); p.sala('T', 32, 72, 101, 26, 2); p.rect(70, 73, 25, 25, PISO, 0);
  // el coro alzado, el presbiterio y la girola que les da la vuelta
  p.rect(73, 66, 19, 6, PISO, 0); p.sala('K', 73, 52, 19, 14, 0); p.rect(79, 52, 7, 20, PISO, 1);
  const cx = EX, cy = 40, W = p.W; for (let y = 15; y < 41; y++) for (let x = 56; x < 110; x++) { const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), o = y * W + x; if (r <= 23.22) { p.cel[o] = PISO; p.mat[o] = 2; } if (r <= 13.78) p.cel[o] = MURO; if (r <= 12.22) { p.cel[o] = PISO; p.mat[o] = 0; } }
  p.rect(71, 40, 24, 8, PISO, 0).rect(75, 48, 16, 4, PISO, 1); const norte = (_: number, y: number) => y < 0.02; p.circulos.push({ cx, cy, r: 23, solo: norte }, { cx, cy, r: 14, solo: norte }, { cx, cy, r: 12, solo: norte });
  p.sala('H', 60, 40, 9, 30, 2); p.rect(60, 70, 9, 2, PISO, 2); p.sala('J', 96, 40, 10, 30, 2); p.rect(97, 70, 8, 2, PISO, 2);
  p.punto('A', 82, 42).punto('V', 82, 21).punto('v', 62, 24).punto('w', 102, 24); for (const [x, y, r] of [[63.5, 20.5, 6.2], [82.5, 13, 6.6], [101.5, 20.5, 6.2]]) { for (let v = Math.floor(y - r - 1); v < y + r + 1; v++) for (let u = Math.floor(x - r - 1); u < x + r + 1; u++) if (Math.hypot(u + 0.5 - x, v + 0.5 - y) <= r + 0.22) { const o = v * W + u; if (p.cel[o] !== PISO) p.mat[o] = 4; p.cel[o] = PISO; } p.circulos.push({ cx: x, cy: y, r }); const d = Math.hypot(x - cx, y - cy), a = (d * d + 23 * 23 - r * r) / (2 * d), h = Math.sqrt(Math.max(0, 23 * 23 - a * a)), ux = (x - cx) / d, uy = (y - cy) / d; for (const s of [-1, 1]) { const X = cx + ux * a - uy * h * s, Z = cy + uy * a + ux * h * s, ax = (X - cx) / 23 + (X - x) / r, az = (Z - cy) / 23 + (Z - y) / r, l = Math.hypot(ax, az) || 1; A.tallas.push({ que: 'junta', x: X + (ax / l) * 0.9, z: Z + (az / l) * 0.9, r: 0.95, dx: -(ax / l) * 2.4, dz: -(az / l) * 2.4 }); } } p.punto('7', 62, 18).punto('8', 82, 11).punto('9', 102, 18);
  p.grada(73, 66, 19, 6, 0).grada(76, 48, 14, 4, 1); p.rect(75, 48, 1, 4, MURO).rect(90, 48, 1, 4, MURO);
  // las capillas de poniente, la celda tapiada y las de oriente
  p.sala('1', 40, 104, 12, 12, 2); p.rect(52, 106, 3, 8, PISO, 2); p.sala('2', 40, 122, 12, 12, 2); p.rect(52, 124, 3, 8, PISO, 2); p.sala('3', 40, 143, 12, 12, 2); p.rect(52, 145, 3, 8, PISO, 2); p.rect(41, 136, 9, 5, PISO, 3).rect(43, 141, 5, 2, PISO, 3).punto('e', 45, 138);
  p.sala('4', 113, 108, 13, 12, 2); p.rect(110, 110, 3, 8, PISO, 2); p.sala('5', 113, 131, 13, 12, 2); p.rect(110, 133, 3, 8, PISO, 2); p.rect(116, 123, 7, 5, PISO, 4).rect(117, 128, 5, 3, PISO, 4).punto('a', 119, 125);
  // el campanario, la sacristía con su pasillo, la calle de los arbotantes
  p.sala('B', 36, 42, 18, 18, 2); p.punto('b', 50, 57); p.rect(44, 60, 6, 12, PISO, 2).rect(54, 49, 6, 6, PISO, 2); p.sala('S', 112, 34, 26, 22, 2); p.rect(106, 43, 6, 6, PISO, 2); p.rect(121, 56, 6, 16, PISO, 2).punto('s', 123, 64);
  p.rect(133, 90, 5, 6, PISO, 3); p.sala('Y', 134, 90, 14, 88, 3); p.rect(107, 172, 27, 6, PISO, 3).punto('y', 140, 172);
  // por adentro del órgano: la cámara de los fuelles y, abajo, el relicario
  p.rect(10, 91, 22, 5, PISO, 3).punto('f', 20, 93); p.sala('R', 3, 105, 22, 20, 4); p.grada(11, 96, 6, 9, 3);
  p.nivel('N', 0).nivel('K', 1.6).nivel('A', 2.8).nivel('R', -3);

  talla(p, 'roseton', 57, 175, null, { mira: [1, 0], an: 8, y0: 7, y1: 12.4, cy: 9.6, r: 2.35 });

  // ---- por dónde se entra y se sale
  p.salida('a1_cementerio', [57, 175], 'catedral', [1, 0], 6); p.salida('a1_abadia2', [125, 34], 'puerta', [0, 1], 5); p.viaje([110, 92]);
  p.extra.altos = [[57, 166, 57, 171, 12], [57, 171, 57, 179, 7], [57, 179, 57, 184, 12], [32, 72, 32, 98, 12, 9.5], [40, 104, 40, 116, 10], [40, 122, 40, 134, 10], [40, 143, 40, 155, 10], [36, 42, 36, 60, 12], [36, 42, 54, 42, 12], [112, 34, 138, 34, 10]];
  p.extra.paños = [[32, 86.2, 'ventanal'], [32, 76.7, 'ciego'], [7, 105, 'craneos'], [21, 105, 'craneos'], [3, 108.3, 'nichos'], [3, 115, 'craneos'], [3, 121.7, 'nichos'], [21, 91, 'ciego'], [14, 91, 'ciego'], [28, 91, 'ciego'], [10, 93.5, 'ciego']];

  // ---- los pilares: los de poniente casi todos en pie, los de oriente a medio caer
  [106, 114, 122, 130, 138, 146, 154].forEach((z, i) => { pilar(p, 69, z, i === 2 ? 5 : 10, i === 2 ? { v: 'roto' } : i === 5 || i === 1 ? { posada: true } : {}); pilar(p, 96, z, [1.7, 10, 10, 10, 4.2, 10, 10][i], i === 0 ? { v: 'tocon' } : i === 4 ? { v: 'roto' } : i === 3 ? { posada: true } : {}); });
  for (const [x, z, po] of [[69, 99, 1], [96, 99, 0], [70, 73, 0], [95, 73, 1]] as const) pilar(p, x, z, x > 90 && z > 90 ? 2.9 : 11, { r: 1.5, posada: !!po, ...(x > 90 && z > 90 ? { v: 'roto' as const } : {}) }); /* (el del sureste lo partió la campana al caer) */ pilar(p, 50, 85, 10, {}); pilar(p, 115, 85, 6, { v: 'roto' }); pilar(p, 73, 175, 9, {}); pilar(p, 92, 175, 9, {});
  for (const y of [47, 56, 65]) pilar(p, 65, y, 9, { r: 0.9 });

  // ---- lo que la luna dibuja en el piso: los ventanales altos de la nave, uno por tramo, y los pedazos de bóveda que faltan
  [102, 110, 118, 126, 134, 142, 150, 158].forEach((z, i) => A.claros.push({ t: 'ojiva', x: 79, z: z - 1, an: 4.6, la: 5.6, tipo: i % 3 }));
  A.claros.push({ t: 'hoyo', x: 84, z: 86, rx: 9, rz: 8, nervios: 4 }, { t: 'hoyo', x: 102, z: 122, rx: 5, rz: 7, nervios: 2 }, { t: 'hoyo', x: 116, z: 80, rx: 7, rz: 5, nervios: 3 }, { t: 'hoyo', x: 82, z: 60, rx: 4, rz: 6, nervios: 2 }, { t: 'hoyo', x: 90, z: 34, rx: 5, rz: 5, nervios: 2 }, { t: 'hoyo', x: 141, z: 96.5, rx: 6, rz: 5 }, { t: 'hoyo', x: 142, z: 114, rx: 5.5, rz: 5.5 }, { t: 'hoyo', x: 141, z: 131.5, rx: 6, rz: 5 }, { t: 'hoyo', x: 142, z: 148, rx: 5, rz: 6 }, { t: 'hoyo', x: 140, z: 168, rx: 7, rz: 6 }, { t: 'hoyo', x: 118, z: 174.5, rx: 6, rz: 2.6 });
  for (const [a, b, c, d] of [[57, 164, 66.5, 184.4], [32, 72, 42, 98], [40, 103, 48.6, 117], [40, 121, 48.6, 135], [40, 142, 48.6, 156], [36, 40, 45, 60], [112, 30, 138, 38.5], [58, 28, 68, 45], [62, 15, 73, 27.8]] as const) A.claros.push({ t: 'rect', x0: a, z0: b, x1: c, z1: d });

  talla(p, 'zapatos', 60.4, 180.6, null, { n: 14, grandes: true }); velas(p, 104.6, 169, 14, 1.1, { k: 0.6, lr: 12 }); velas(p, 66, 168, 9, 0.8, { k: 0.4, lr: 9 }); velas(p, 90, 181.6, 12, 1, { k: 0.5, lr: 11 });

  // ---- la nave: bancos en dos filas y los que rezan entre ellos, todos hacia allá
  const filas: P2[] = []; for (let i = 0; i < 9; i++) { const z = 108 + i * 5; for (const s of [-1, 1]) { const x = EX + s * 7, v = (i * 7 + (s > 0 ? 3 : 0)) % 5; if (i === 4 && s > 0) continue; A.bancos.push({ x: x + (v === 1 ? s * 1.4 : 0), z: z + 1.6, l: 7.4, giro: v === 1 ? s * 0.5 : v === 3 ? -s * 0.12 : 0, v: v === 1 ? 'volcado' : v === 4 ? 'roto' : 'sano' }); if (v !== 1) p.pon('m3_tapa', '', [Math.floor(x), z + 1], { h: [7, 1], bloquea: true, capa: 'talla' }); } if (i < 7) for (const u of [-9, -6.4, -4, 4, 6.6, 9]) if ((i * 5 + Math.round(u) * 3) % 4) filas.push([Math.floor(EX + u), z]); }
  for (let g = 0; g < 4; g++) { const L = filas.filter((q) => (q[1] < 124 ? 0 : 1) + (q[0] > EX ? 2 : 0) === g), n = Math.min(6, L.length); A.misa.push('misa' + g); p.pelea(L[Math.floor(n / 2)], [['penitente', n]], { hace: 'reza', forma: 'puntos', puntos: L, mira: [0, -1], vista: 1.7, solo: true }); (p.peleas[p.peleas.length - 1] as any).misa = true; }
  for (const [x, z, n, r, k, lr] of [[73, 116, 16, 1.2, 0.6, 11], [92, 121, 18, 1.3, 0.62, 11], [73, 136, 14, 1.1, 0.55, 11], [92, 146, 16, 1.2, 0.6, 11], [73, 104, 20, 1.3, 0.7, 12], [91.6, 103.5, 18, 1.2, 0.66, 12], [58, 122, 12, 1, 0.5, 10], [58.6, 140, 14, 1.1, 0.55, 11], [106, 108, 12, 1, 0.5, 10], [106, 138, 14, 1.1, 0.55, 10], [60, 159, 10, 0.9, 0.5, 10], [104, 157, 12, 1, 0.5, 10]]) velas(p, x, z, n, r, { k, lr });

  // ---- el crucero: la campana en su hoyo, el incensario y su cabo, la reja del coro
  p.disco([84, 87], 7, PISO, 3); for (let y = 80; y < 96; y++) for (let x = 76; x < 93; x++) if (Math.hypot(x + 0.5 - 84.5, y + 0.5 - 87.5) < 6.4 + Math.sin(x * 1.3 + y) * 0.9) p.som[y * W + x] = 1; p.pon('m3_tapa', '', [82, 86], { h: [7, 7], bloquea: true, capa: 'talla' }); p.punto('C', 88, 93);
  p.mec('campana', [82, 86], { id: 'campana', dato: { misa: A.misa, olas: ['tanido1', 'tanido2', 'tanido3'], abre: 'reja_coro' } });
  p.mec('reja_coro', [82, 71], { id: 'reja_coro', celdas: p.celdas(82.5, 71.5, 19, 1), con: ['campana'], dato: { cerrada: ['Está cerrada por dentro con alambre de campana. Del otro lado siguen cantando.', 'Shut from within with bell wire. On the other side they go on singing.'] } });
  p.mec('incensario', [82, 77], { id: 'incensario', dato: { cabo: [97.4, 76.4] } });
  velas(p, 72.5, 74, 26, 1.3, { k: 0.75, lr: 13 }); velas(p, 92.6, 74.4, 22, 1.2, { k: 0.7, lr: 13 });

  // ---- el coro y la santa
  talla(p, 'silleria', 74.4, 58.5, [3, 12], { mira: [1, 0], l: 12, alta: true }); talla(p, 'silleria', 90.6, 58.5, [3, 12], { mira: [-1, 0], l: 12 }); velas(p, 78, 53.6, 8, 0.6, { k: 0.4, lr: 9 }); velas(p, 87, 53.6, 8, 0.6, { k: 0.4, lr: 9 }); talla(p, 'facistol', 82.5, 60, [2, 2], { mira: [0, 1] });
  santo(p, 82.5, 31, [0, 1], 'monja_hueca', 'alerta', 0.5, 2.45, { pie: 1.5, var: 'libro', fina: true, cosida: true }); p.pon('m3_tapa', '', [82, 30], { h: [5, 4], bloquea: true, capa: 'talla' });
  velas(p, 82.5, 34.4, 60, 3.4, { k: 1.35, lr: 21 }); velas(p, 77.6, 32.4, 30, 1.8, { k: 0.9, lr: 15 }); velas(p, 87.4, 32.4, 30, 1.8, { k: 0.9, lr: 15 }); p.pon('mon_altar', 'tela_morada', [82, 38], {});

  // ---- las tres capillas de poniente
  santo(p, 42.4, 110, [1, 0], 'monja_hueca', 'quieto', 0.3, 1.32, { pie: 1.1, var: 'libro' }); talla(p, 'zapatos', 45.6, 110, null, { n: 34 }); velas(p, 44, 107.2, 9, 0.7, { k: 0.5, lr: 9 }); velas(p, 44, 113, 9, 0.7, { k: 0.4, lr: 8 });
  santo(p, 42.4, 128, [1, 0], 'penitente', 'alerta', 0.5, 1.35, { pie: 1.1, var: 'abierto' }); talla(p, 'pila', 46.6, 128, [3, 3], {}); velas(p, 43.6, 124.8, 8, 0.7, { k: 0.45, lr: 9 });
  santo(p, 42.4, 151, [1, 0], 'cultista', 'rezar', 0.4, 1.35, { pie: 1.1 }); velas(p, 44.4, 148, 10, 0.8, { k: 0.5, lr: 9 });
  p.mec('tapiado', [45, 142], { id: 'tapiado', celdas: p.celdas(45.5, 142, 5, 2), dato: { llama: 'emparedada', dice: ['La cal estaba arañada del lado de adentro.', 'The mortar was scratched from the inside.'] } });

  // ---- las de oriente: los confesionarios, y los abades con su arca detrás de cuatro cirios
  talla(p, 'confesionario', 116.4, 110, [4, 3], { mira: [0, 1], k: 0 }); talla(p, 'confesionario', 121.6, 110, [4, 3], { mira: [0, 1], k: 1 }); p.mec('confiesa', [121, 112], { id: 'confiesa', dato: { llama: 'confiesan', x: 121.6, z: 111.6 } }); velas(p, 114.6, 117.6, 8, 0.7, { k: 0.45, lr: 9 });
  const cirio = (n: number, x: number, z: number) => { p.mec('cirio', [x, z], { id: 'cirio' + n }); p.pon('m3_tapa', '', [x, z], { h: [2, 2], bloquea: true, capa: 'talla' }); }; cirio(1, 49, 106); cirio(2, 49, 124); cirio(3, 49, 146); cirio(4, 123, 118);
  p.mec('reja', [119, 130], { id: 'arca', celdas: p.celdas(119.5, 130, 5, 1), con: ['cirio1', 'cirio2', 'cirio3', 'cirio4'], dato: { dice: ['Cuatro votos, cuatro llamas. La reja del arca se hunde.', 'Four vows, four flames. The gate of the ark sinks.'], cerrada: ['Cuatro candeleros labrados en la cerradura. Los cuatro, apagados.', 'Four candlesticks carved around the lock. All four are out.'] } }); p.cofre('a', 'cerrado', { id: 'cofre_noble', escondido: true }); velas(p, 121.4, 124.4, 6, 0.5, { k: 0.4, lr: 7 });
  p.pon('cri_sarcofago_obispo', 'con_velas', [116, 138], {}); p.pon('cri_sarcofago_obispo', 'intacto', [122, 138], {});

  // ---- el órgano, su cámara y el relicario
  talla(p, 'organo', 32.2, 85, null, {}); p.pon('m3_tapa', '', [33, 76], { h: [3, 6], bloquea: true, capa: 'talla' }); p.pon('m3_tapa', '', [33, 85], { h: [3, 5], bloquea: true, capa: 'talla' }); p.mec('organo', [34, 85], { id: 'organo', celdas: p.celdas(31, 93.5, 2, 5) }); velas(p, 36.8, 81.2, 7, 0.6, { k: 0.5, lr: 10 });
  talla(p, 'fuelles', 21, 91.6, null, {}); velas(p, 27, 95, 5, 0.5, { k: 0.4, lr: 8 }); velas(p, 13, 92, 5, 0.5, { k: 0.4, lr: 8 });
  santo(p, 13.5, 107.6, [0, 1], 'caballero_muerto', 'quieto', 0.3, 1.25, { pie: 1, var: 'descabezado' }); talla(p, 'lenguas', 13.5, 116, [3, 3], {}); velas(p, 5.4, 107.6, 14, 1, { k: 0.7, lr: 12 }); velas(p, 22.4, 108, 12, 1, { k: 0.6, lr: 11 }); velas(p, 6, 121.4, 10, 0.9, { k: 0.5, lr: 10 }); p.cofre([14, 120], 'cerrado', { id: 'cofre_noble', escondido: true });

  // ---- la girola: siete nichos, la silla de la abadesa, y el paso caído
  talla(p, 'nichos7', 63.5, 20.5, null, {}); velas(p, 60.4, 22.6, 7, 0.6, { k: 0.45, lr: 9 }); talla(p, 'silla', 82.5, 9.6, [3, 2], { mira: [0, 1] }); velas(p, 79, 10, 8, 0.7, { k: 0.5, lr: 10 }); velas(p, 86, 10, 8, 0.7, { k: 0.5, lr: 10 }); santo(p, 104.4, 17, [-0.7, 0.7], 'sin_rostro', 'gritar', 0.5, 1.25, { pie: 1 });
  talla(p, 'derrumbe', 101, 61.5, [10, 7], { an: 10, la: 7 }); velas(p, 104, 46.4, 8, 0.7, { k: 0.5, lr: 10 }); velas(p, 61.6, 60, 9, 0.8, { k: 0.5, lr: 10 }); velas(p, 72, 21.6, 8, 0.7, { k: 0.5, lr: 10 }); velas(p, 93.6, 20.6, 8, 0.7, { k: 0.5, lr: 10 });

  // ---- el campanario: doce sogas sobre lo hondo
  p.disco([45, 50], 4.4, 3); talla(p, 'sogas', 45, 50, null, { n: 12 }); p.haz([45, 50], { r: 3.6, r1: 2.6, h: 17, c: [0.4, 0.56, 0.8], luz: 12, k: 0.9 }); p.cofre([38, 44], 'cerrado', { id: 'com_cofre_herrado' }); velas(p, 51.6, 44, 7, 0.6, { k: 0.45, lr: 9 }); p.mec('soga', [50, 53], { id: 'visperas', dato: { llama: 'campanario' } });

  // ---- la sacristía: queman los cantorales de a una hoja
  talla(p, 'quema', 124.5, 47.5, [3, 3], {}); p.pon('mue_armario', 'abierto', [115, 35], {}); p.pon('mue_armario', 'cerrado', [119, 35], {}); velas(p, 135, 37, 9, 0.8, { k: 0.5, lr: 10 }); p.mec('atranque', [123, 57], { id: 'tranca', celdas: p.celdas(124, 57, 6, 1) }); velas(p, 122.4, 70, 6, 0.5, { k: 0.4, lr: 8 });
  p.cofre([134, 52], 'cerrado', { id: 'com_cofre' });

  // ---- la calle de los arbotantes, con su puerta al fondo
  for (const z of [104, 121, 138, 155]) talla(p, 'arbotante', 134, z, null, {}); for (const z of [104, 121, 138, 155]) p.pon('m3_tapa', '', [145, z], { h: [2, 3], bloquea: true, capa: 'talla' });
  // los que están de cara al muro: un montón de tierra cada uno, ninguno con nombre, y el hoyo que alguien dejó a medio cavar con su farol
  const TT: [number, string, string][] = [[110, 'vieja', 'simple'], [114.6, 'con_piedras', 'torcida'], [127, 'vieja', 'con_trapo'], [131.4, 'fresca', 'simple'], [143.6, 'con_piedras', 'torcida'], [148.4, 'vieja', 'simple']]; for (const [z, t, c] of TT) { p.pon('cem_tumba_tierra', t, [138, Math.round(z)], { giro: Math.PI / 2, h: [4, 2], bloquea: false }); p.pon('cem2_cruz_madera', c, [135, Math.round(z)], { giro: Math.PI / 2, bloquea: false }); } p.pon('cem_fosa_abierta', 'con_pala', [139, 162], { giro: Math.PI / 2, h: [5, 3] }); p.pon('cem2_pala_clavada', 'pala_farol', [142, 160], {}); velas(p, 136.4, 116.8, 4, 0.4, { k: 0.4, lr: 8 }); velas(p, 136.6, 134.4, 5, 0.4, { k: 0.4, lr: 8 });
  p.mec('reja', [110, 175], { id: 'muertos', celdas: p.celdas(110.5, 175, 1, 6), con: ['palanca_y'], dato: { eje: 'y', cerrada: ['La puerta de los muertos. Se abre desde la calle.', 'The door of the dead. It opens from the lane.'] } }); p.mec('palanca', [131, 173], { id: 'palanca_y' });

  // ---- los nombres
  p.lugar('G', 9, ['La Galilea', 'The Galilee'], ['Aquí esperaban los que llegaban tarde. Hay sandalias mojadas junto a la puerta y ninguna huella que salga.', 'Latecomers waited here. There are wet sandals by the door, and no footprints leading out.']);
  p.lugar([82, 130], 14, ['La Nave del Silencio', 'The Nave of Silence'], ['No queda techo. En el piso, la luna todavía dibuja la bóveda entera.', 'The roof is gone. On the floor, the moon still draws the whole vault.'], 'hito');
  p.lugar([82, 86], 9, ['La Campana Rajada', 'The Cracked Bell'], ['Cayó una noche que nadie la tocaba. Por debajo asoma una manga.', 'It fell on a night when no one was ringing it. A sleeve shows from under the rim.'], 'hito');
  p.lugar('1', 6, ['La Capilla de los Niños', 'The Children\'s Chapel'], ['Un par de zapatos por cada voz del coro. Los de la última fila tienen barro fresco.', 'One pair of shoes for every voice in the choir. The ones in the last row have fresh mud on them.'], 'desvio');
  p.lugar('2', 6, ['La Pila Seca', 'The Dry Font'], ['Se secó en una noche. El fondo está pulido: lo lamieron.', 'It went dry in one night. The bottom is polished. It was licked clean.'], 'desvio');
  p.lugar('3', 6, ['La Capilla de la Emparedada', 'The Walled-in Sister'], ['Pidió que la cerraran para no oír. Dejó un hueco del ancho de una cuchara.', 'She asked to be walled in so she would not hear. She left a gap the width of a spoon.'], 'desvio');
  p.lugar('4', 6, ['Los Confesionarios', 'The Confessionals'], ['Del lado del cura no hay silla. Hay uñas.', 'There is no chair on the priest\'s side. There are fingernails.'], 'desvio');
  p.lugar('5', 6, ['Los Abades', 'The Abbots'], ['El último sepulcro ya tiene el nombre puesto. Falta la fecha.', 'The last tomb already has its name. Only the date is missing.'], 'desvio');
  p.lugar([40, 85], 9, ['El Órgano', 'The Organ'], ['El banco está tibio. Dos manos chicas corrieron el polvo de las teclas.', 'The bench is warm. Two small hands have wiped the dust off the keys.'], 'hito');
  p.lugar('f', 6, ['La Cámara de los Fuelles', 'The Bellows Room'], ['Los fuelles respiran solos.', 'The bellows breathe on their own.'], 'desvio');
  p.lugar('R', 9, ['El Relicario', 'The Reliquary'], ['Acá guardaban lenguas. Están todas secas menos una.', 'They kept tongues here. All of them are dry but one.'], 'desvio');
  p.lugar('K', 7, ['El Coro', 'The Choir'], ['Catorce asientos. Trece gastados.', 'Fourteen seats. Thirteen of them worn smooth.']);
  p.lugar('A', 8, ['Santa Oria', 'Saint Oria'], ['Alguien subió nueve metros con un rollo de alambre para coserle la boca a una piedra.', 'Someone climbed thirty feet with a coil of wire to sew a stone\'s mouth shut.'], 'hito');
  p.lugar('7', 5, ['Los Siete Nichos', 'The Seven Niches'], ['Siete nichos para siete voces. En el séptimo hay un espejo.', 'Seven niches for seven voices. In the seventh there is a mirror.'], 'desvio');
  p.lugar('8', 5, ['La Silla de la Abadesa', 'The Abbess\'s Chair'], ['La madera está quemada con la forma de una mujer sentada.', 'The wood is burned in the shape of a seated woman.'], 'desvio');
  p.lugar('B', 8, ['Las Sogas', 'The Ropes'], ['Doce sogas. La de vísperas todavía se mece.', 'Twelve ropes. The vespers rope is still swaying.'], 'desvio');
  p.lugar('S', 9, ['La Sacristía', 'The Sacristy'], ['Queman los cantorales de a una hoja. Cuando arde una, alguien la tararea.', 'They burn the songbooks one page at a time. As each one catches, someone hums it.']);
  p.lugar([140, 130], 9, ['La Calle de los Arbotantes', 'The Buttress Lane'], ['Aquí enterraban a los que se ahorcaban. De cara al muro.', 'This is where they buried the ones who hanged themselves. Facing the wall.'], 'desvio');

  // ---- quién está, y qué hace antes de verte
  p.pelea([100, 178], [['penitente', 3]], { hace: 'reza' }); p.pelea([60, 150], [['cultista', 2]], { hace: 'reza' }); p.pelea([104, 148], [['penitente', 2]], { hace: 'reza' });
  p.pelea([46, 113], [['aparecida', 2]], { hace: 'quieto', mira: [-1, 0] }); p.pelea([47, 128], [['penitente', 4]], { hace: 'reza', calidad: 1, solo: true }); p.pelea('e', [['aparecida', 1]], { espera: 'emparedada', calidad: 1 });
  p.pelea([119, 114], [['sin_rostro', 3]], { surge: 'piso', espera: 'confiesan', forma: 'linea', mira: [0, 1] }); p.pelea([119, 135], [['caballero_muerto', 2]], { surge: 'tumba', vista: 7 });
  p.pelea([36, 85], [['aparecida', 1]], { hace: 'quieto', mira: [-1, 0], forma: 'puntos', puntos: [[36, 85]] }); (p.peleas[p.peleas.length - 1] as any).sorda = 3.4; p.pelea([46, 80], [['monja_hueca', 2]], { hace: 'reza' });
  p.pelea([112, 78], [['caballero_muerto', 3]], { surge: 'tumba', vista: 8, calidad: 1 }); p.pelea([126, 90], [['cultista', 2]], { hace: 'reza' }); p.pon('cri_sarcofago_caballero', 'profanado', [109, 75], {}); p.pon('cri_sarcofago_caballero', 'marmol_negro', [113, 75], {}); p.pon('cri_sarcofago_caballero', 'con_velas', [117, 75], {}); velas(p, 111.4, 74, 8, 0.6, { k: 0.5, lr: 11 }); velas(p, 129.6, 75, 14, 1.1, { k: 0.6, lr: 12 }); velas(p, 107, 96, 9, 0.8, { k: 0.45, lr: 10 });
  p.pelea([64, 60], [['cultista', 3]], { ronda: [[64, 44], [70, 24], [82, 21]] }); p.pelea([82, 22], [['monja_hueca', 4]], { hace: 'reza' }); p.pelea([101, 40], [['penitente', 2], ['cultista', 2]], { r: 4 });
  p.pelea([126, 47], [['cultista', 5]], { hace: 'fuego', calidad: 2, mods: ['ardiente', 'vampiro'], nombre: ['Fray Anselmo, el Sacristán', 'Brother Anselm, the Sacristan'] }); p.pelea([130, 39], [['caballero_muerto', 2]], { hace: 'quieto', mira: [-1, 1] });
  p.pelea([45, 57], [['monja_hueca', 2]], { hace: 'quieto', mira: [0, -1] }); p.pelea([41, 47], [['sin_rostro', 3]], { surge: 'piso', espera: 'campanario' });
  p.pelea([140, 112], [['sin_rostro', 3]], { surge: 'tumba', vista: 7 }); p.pelea([140, 146], [['sin_rostro', 3]], { surge: 'tumba', vista: 8 });
  p.pelea([10, 112], [['caballero_muerto', 1], ['aparecida', 1]], { calidad: 1, r: 4 }); p.pelea([18, 117], [['caballero_muerto', 2]], { r: 3 });
  p.pelea([79, 59], [['monja_hueca', 8]], { hace: 'reza', forma: 'puntos', puntos: [[76, 54], [76, 57], [76, 60], [76, 63], [88, 54], [88, 57], [88, 60], [88, 63]], mira: [1, 0], solo: true, vista: 5 }); (p.peleas[p.peleas.length - 1] as any).coro = true; p.pelea([82, 43], [['monja_hueca', 4]], { calidad: 2, mods: ['helado', 'espectral'], nombre: ['Sor Berenguela, la Chantre', 'Sister Berenguela, the Chantress'], r: 4 });
  p.pelea([88, 92], [['penitente', 3]], { surge: 'piso', espera: 'tanido1', r: 5 }); p.pelea([78, 80], [['sin_rostro', 3]], { surge: 'piso', espera: 'tanido2', r: 5 }); p.pelea([90, 80], [['caballero_muerto', 2], ['cultista', 1]], { surge: 'piso', espera: 'tanido3', r: 5 });
  for (const q of A.pilares) if (q.posada) { const x = Math.floor(q.x) + (q.x < EX ? 2 : -3), z = Math.floor(q.z) + 2; p.pelea([x, z], [['gargola', 1]], { forma: 'puntos', puntos: [[x, z]] }); (p.peleas[p.peleas.length - 1] as any).posada = q; }

  p.extra.piezas = [...(p.extra.piezas ?? []), 'cofre_noble|abierto', 'com_cofre|abierto', 'com_cofre_herrado|abierto']; void VACIO; p.mec('obra_abadia', 'N', { id: 'obra' }); return p;
}

// ------------------------------------------------------------------------------------------------------------------------------------ el Claustro Profanado
/** Un lado del patio: pilares cada seis celdas y entre uno y otro un antepecho bajo con sus dos arcos (se ve y se tira por encima, no se pisa). `v`: cómo quedó cada tramo (e entero, r roto, c caído). Devuelve las celdas del antepecho. */
const arcada = (p: Plano, x: number, z: number, dir: 'x' | 'z', v: string, techo = 1): number[] => { const L: number[] = [], P2 = (u: number): P2 => (dir === 'x' ? [x + u, z] : [x, z + u]); for (let b = 0; b <= v.length; b++) p.pon('m3_tapa', '', P2(b * 6), { h: [1, 1], bloquea: true, capa: 'talla' }); for (let b = 0; b < v.length; b++) for (let e = 1; e < 6; e++) { const q = P2(b * 6 + e); L.push(p.i(q[0], q[1])); } abadiaDe(p).tallas.push({ que: 'arcada', x, z, dir, v, techo }); return L; };
export function abadia2(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'claustro', '', semilla, { W: 180, H: 170 }), A = abadiaDe(p), CX = 92.5, CZ = 86.5; // (el centro del patio: donde cayó la brasa)
  // el cuadro: cuatro galerías de ocho alrededor del patio, y el patio un escalón y medio más abajo
  p.sala('C', 62, 56, 60, 60, 0); p.rect(71, 65, 42, 42, PISO, 1).rect(71, 84, 42, 5, PISO, 0).rect(90, 65, 5, 42, PISO, 0); for (let y = 74; y < 99; y++) for (let x = 80; x < 105; x++) { const r = Math.hypot(x + 0.5 - CX, y + 0.5 - CZ); if (r < 10.4 + Math.sin(Math.atan2(y - CZ, x - CX) * 7) * 1.1) p.mat[y * p.W + x] = 4; }
  p.grada(71, 84, 3, 5, 0).grada(110, 84, 3, 5, 0).grada(90, 65, 5, 3, 0).grada(90, 104, 5, 3, 0); p.disco([92.5, 86.5], 2.3, VANO); p.punto('Q', 92, 95).punto('n', 92, 60).punto('w', 66, 86).punto('E', 118, 86).punto('u', 92, 112);
  // el locutorio y su pasadizo, la cocina con el torno, el refectorio
  p.sala('L', 14, 124, 31, 19, 2); p.rect(45, 130, 17, 6, PISO, 0).rect(62, 116, 8, 20, PISO, 0).punto('p', 66, 132); p.sala('K', 26, 98, 23, 19, 0); p.rect(35, 117, 4, 7, PISO, 0).punto('t', 37, 120); p.sala('F', 26, 44, 25, 47, 5); p.rect(34, 91, 5, 7, PISO, 0).rect(51, 66, 11, 5, PISO, 0);
  // el scriptorium y su archivo, la sala capitular redonda y el pasaje a la bajada
  p.sala('S', 56, 18, 39, 29, 5); p.rect(74, 47, 5, 9, PISO, 0); p.rect(53, 24, 3, 4, PISO, 5); p.sala('o', 42, 20, 11, 12, 5); p.disco([124, 30], 16, PISO, 2); p.punto('P', 124, 36); p.rect(115, 43, 5, 13, PISO, 0).rect(139, 28, 10, 5, PISO, 2).rect(144, 33, 5, 23, PISO, 2).punto('g', 146, 44); p.sala('Z', 132, 56, 27, 23, 2); p.rect(122, 66, 10, 5, PISO, 2);
  // el dormitorio (arriba), con sus cuatro celdas, y la escalera de noche que baja al huerto
  p.rect(122, 101, 8, 5, PISO, 5); p.grada(123, 101, 6, 5, 5); p.rect(130, 101, 43, 6, PISO, 5).punto('D', 150, 103); for (const [n, x] of [['a', 133], ['A', 144], ['V', 155], ['d', 165]] as const) { p.sala(n, x, 92, 8, 8, 5); p.rect(x + 2, 100, 3, 1, PISO, 5); } p.rect(166, 107, 5, 10, PISO, 3); p.grada(166, 108, 5, 8, 0);
  // la enfermería, el huerto con sus muertos, y la bodega con lo que hay detrás de la cuba
  p.sala('I', 84, 125, 35, 21, 0); p.rect(98, 116, 5, 9, PISO, 0).rect(119, 132, 11, 5, PISO, 0); p.grada(126, 132, 4, 5, 0); p.sala('J', 130, 117, 45, 44, 3); p.rect(161, 148, 6, 5, PISO, 2).punto('v', 163, 150); p.grada(161, 153, 6, 4, 2); p.sala('B', 40, 146, 39, 20, 3); p.grada(62, 136, 8, 10, 0); p.rect(29, 152, 11, 4, PISO, 3); p.sala('i', 12, 146, 17, 16, 3);
  A.tallas.push({ que: 'pozo', x: 92.5, z: 86.5 }, { que: 'tejo', x: 78.5, z: 73.5 }); p.pon('m3_tapa', '', [78, 73], { h: [4, 4], bloquea: true, capa: 'talla' }); p.mec('tejo', [78, 73], { id: 'tejo', dato: { x: 78.5, z: 73.5 } }); p.mec('pozo', [92, 86], { id: 'pozo' }); const enPatio = (x: number, y: number) => x > 70 && x < 113 && y > 64 && y < 107; p.extra.altura = (x: number, y: number, rampa: boolean) => { if (rampa) return undefined; if (enPatio(x, y)) { const r = Math.hypot(x + 0.5 - CX, y + 0.5 - CZ) / 9.4; return -0.8 - (r < 1 ? 1.5 * (1 - r * r) : 0); } if (y > 147 && y < 153 && x > 160 && x < 167) return -2.6; if (y > 116 && x > 129 && y < 161) return -0.8; if (y > 145 && x < 80) return -3; if (x > 128 && y > 91 && y < 108) return 2; return undefined; };

  // ---- por dónde se entra y se sale
  p.salida('a1_abadia1', [14, 133], 'puerta', [1, 0], 6); p.salida('a1_cata1', [147, 66], 'baja', [0, -1], 5);

  // ---- las arcadas: las de adelante enteras, las del fondo a medio caer
  const L = [...arcada(p, 71, 64, 'x', 'rce', -1), ...arcada(p, 95, 64, 'x', 'ecr', -1), ...arcada(p, 70, 65, 'z', 'crc', -1), ...arcada(p, 70, 89, 'z', 'cer', -1), ...arcada(p, 71, 107, 'x', 'eee'), ...arcada(p, 95, 107, 'x', 'ere'), ...arcada(p, 113, 65, 'z', 'eee'), ...arcada(p, 113, 89, 'z', 'ere')]; for (const q of [[70, 64], [70, 107]] as P2[]) { p.pon('m3_tapa', '', q, { h: [1, 1], bloquea: true, capa: 'talla' }); A.tallas.push({ que: 'machon', x: q[0], z: q[1] }); } p.mec('antepecho', [71, 64], { id: 'antepecho', celdas: L.filter((i) => p.cel[i] === PISO), dato: { deja: true } });

  // ---- por dónde entra la luna: el patio a cielo abierto, y arriba de cada cuarto lo que le falta
  A.claros.push({ t: 'rect', x0: 75, z0: 67.5, x1: 118.8, z1: 109.6 }, { t: 'rect', x0: 14, z0: 123.6, x1: 21.6, z1: 144 }, { t: 'hoyo', x: 57, z: 132.5, rx: 3, rz: 2.6 }, { t: 'hoyo', x: 40, z: 50, rx: 4.2, rz: 3.4, nervios: 2 }, { t: 'rect', x0: 56, z0: 29, x1: 65.5, z1: 47.4 }, { t: 'palma', x: 125, z: 31, r: 11.4, n: 16 }, { t: 'hoyo', x: 147, z: 49, rx: 2.6, rz: 3.4 }, { t: 'hoyo', x: 137, z: 73, rx: 4, rz: 3.4, nervios: 2 }, { t: 'rect', x0: 84, z0: 124.6, x1: 92.4, z1: 146.4 }, { t: 'rect', x0: 132.6, z0: 118.6, x1: 178, z1: 163 }, { t: 'rect', x0: 156, z0: 91.6, x1: 161.6, z1: 97.2 }, { t: 'hoyo', x: 171, z: 104, rx: 3, rz: 2.4 }, { t: 'hoyo', x: 70, z: 158, rx: 4, rz: 3 });
  p.extra.altos = [[14, 124, 14, 143, 12.4], [155, 92, 163, 92, 8.8, 8], [144, 92, 152, 92, 8.8, 8], [26, 98, 26, 117, 9.5], [26, 44, 26, 91, 9, 7.4], [26, 44, 51, 44, 10], [56, 18, 56, 47, 9.5], [56, 18, 95, 18, 9], [84, 125, 84, 146, 9], [132, 56, 132, 79, 7.5]]; p.extra.paños = [[14, 127, 'vitral'], [14, 140, 'vitral'], [56, 34, 'ventanal'], [56, 42.5, 'vitral'], [84, 128.5, 'vitral'], [84, 135.5, 'vitral'], [84, 142.5, 'vitral'], [144, 36.8, 'arco'], [144, 44.4, 'arco'], [144, 52, 'arco'], [159, 92, 'vitral'], [148, 92, 'ciego'], [62, 119, 'lapida'], [62, 125.6, 'lapida'], [26, 50, 'ciego'], [38.5, 44, 'ciego']];

  // ---- el locutorio: la reja que alguien abrió desde adentro
  A.tallas.push({ que: 'rejaloc', x: 30.5, z: 133.5, l: 19, u0: -1.7, u1: 2.3 }); p.pon('m3_tapa', '', [30, 127], { h: [1, 8], bloquea: true, capa: 'talla' }); p.pon('m3_tapa', '', [30, 139], { h: [1, 7], bloquea: true, capa: 'talla' }); velas(p, 16.4, 126, 9, 0.7, { k: 0.5, lr: 9 }); velas(p, 42.6, 126, 14, 1, { k: 0.6, lr: 12 }); velas(p, 33, 141, 7, 0.6, { k: 0.4, lr: 8 }); velas(p, 67.6, 117.6, 10, 0.8, { k: 0.5, lr: 10 });
  // ---- la cocina, con la olla que nunca llenaron
  talla(p, 'chimenea', 26.1, 107, null, {}); p.pon('m3_tapa', '', [27, 106], { h: [3, 10], bloquea: true, capa: 'talla' }); talla(p, 'mesacocina', 40, 107.5, [3, 6], { mira: [1, 0] }); velas(p, 46.6, 99.8, 8, 0.7, { k: 0.45, lr: 9 });
  // ---- el refectorio: cenan de rodillas, y el que lee está al fondo, bajo el agujero del techo
  const SZ = [57.5, 62, 66.5, 71, 75.5, 80]; talla(p, 'mesalarga', 38.5, 70.5, null, { l: 30, sitios: SZ.flatMap((z) => [[37.6, z], [39.4, z]]) }); p.pon('m3_tapa', '', [38, 70], { h: [3, 30], bloquea: true, capa: 'talla' }); for (const z of [59.8, 68.8, 77.8, 84]) velas(p, 38.5, z, 5, 0.36, { y: 1.28, alto: 0.55, k: 0.5, lr: 10 }); talla(p, 'facistol', 38.5, 50, [2, 2], { mira: [0, 1] }); velas(p, 28.4, 46.4, 12, 0.9, { k: 0.55, lr: 11 }); velas(p, 48.4, 88, 9, 0.8, { k: 0.45, lr: 9 }); velas(p, 28.6, 74, 8, 0.7, { k: 0.4, lr: 9 });
  // ---- el scriptorium: los que copian de pie, los libros hasta el techo, y la mesa del archivero
  for (const z of [26, 32.6, 39.2]) for (const [i, x] of [65, 71.6, 82.4, 89].entries()) { if (z > 38 && i === 3) continue; talla(p, 'pupitre', x, z, [3, 2], { mira: [0, 1], k: (i + Math.round(z)) % 2 ? 0.5 : 0, apagado: z < 30 && i === 0 }); } for (const x of [62.4, 69, 75.6, 82.2, 88.8]) { talla(p, 'estanteria', x, 18.75, null, { mira: [0, 1], l: 6, alto: 6.4, falta: x > 80 ? 0.6 : 0.2 }); p.pon('m3_tapa', '', [Math.floor(x), 18], { h: [6, 1], bloquea: true, capa: 'talla' }); }
  talla(p, 'estanteria', 47, 20.75, null, { mira: [0, 1], l: 8, alto: 6, falta: 0.7 }); p.pon('m3_tapa', '', [46, 20], { h: [8, 1], bloquea: true, capa: 'talla' }); p.cofre([44, 26], 'cerrado', { id: 'cofre_noble', escondido: true }); velas(p, 50.6, 30, 9, 0.7, { k: 0.55, lr: 10 });
  // ---- la sala capitular
  talla(p, 'palmera', 124, 30, [3, 3], {}); talla(p, 'capitulo', 124, 30, null, { r: 15.3, vuelto: 4 }); for (let i = 0; i < 14; i++) { const a = Math.PI * (0.8 + (i / 13) * 0.94); if (Math.abs(i - 7.5) < 0.6) continue; p.pon('m3_tapa', '', [Math.floor(124 + Math.cos(a) * 14.7), Math.floor(30 + Math.sin(a) * 14.7)], { h: [2, 2], bloquea: true, capa: 'talla' }); } velas(p, 121.4, 16.6, 16, 1.1, { k: 0.7, lr: 13 }); velas(p, 128, 16.8, 14, 1, { k: 0.6, lr: 12 }); velas(p, 111, 39, 9, 0.8, { k: 0.45, lr: 9 });
  // ---- las galerías: seis voces de piedra y un pedestal vacío; las velas se las pone alguien
  const VO: [number, string, number][] = [[66, 'cantar', 0.05], [70.6, 'cantar', 0.55], [83, 'cantar', 0.3], [88.6, 'cantar', 0.8], [94.2, 'cantar', 0.15], [99.8, 'cantar', 0.65]]; VO.forEach(([x, c, f], i) => santo(p, x, 58, [0, 1], 'monja_hueca', c, f, 1.24, { pie: 1.2, var: i % 2 ? 'libro' : 'mascara' })); talla(p, 'pedestal', 105.4, 58, [2, 2], { mira: [0, 1] }); for (const [x, n, k] of [[68.3, 9, 0.5], [85.8, 14, 0.62], [97, 10, 0.55], [105.4, 5, 0.35], [111.6, 11, 0.5]] as const) velas(p, x, 58.4, n, 0.8, { k, lr: 11 }); talla(p, 'lavatorio', 62.05, 76, null, { mira: [1, 0] }); p.pon('m3_tapa', '', [62, 75], { h: [2, 6], bloquea: true, capa: 'talla' }); velas(p, 63.6, 81.4, 8, 0.7, { k: 0.45, lr: 10 }); velas(p, 64, 102, 12, 0.9, { k: 0.55, lr: 11 });
  // ---- la enfermería
  const CA: [number, number, P2][] = [[87.5, 128, [0, 1]], [92.5, 128, [0, 1]], [107.5, 128, [0, 1]], [112, 128, [0, 1]], [116.5, 128, [0, 1]], [86.8, 135, [1, 0]], [87.5, 142.4, [0, -1]], [92.5, 142.4, [0, -1]], [97.5, 142.4, [0, -1]], [102.5, 142.4, [0, -1]], [107.5, 142.4, [0, -1]], [112.5, 142.4, [0, -1]]]; for (const [x, z, m] of CA) talla(p, 'cama', x, z, m[0] ? [5, 2] : [2, 5], { mira: m }); p.pon('mue_repisa_frascos', 'llena', [104, 126], {}); velas(p, 101.6, 135.4, 16, 1.1, { k: 0.75, lr: 13 }); velas(p, 117.4, 144, 6, 0.6, { k: 0.4, lr: 8 });
  // ---- el huerto y sus muertos
  for (const [x, z, sal] of [[137.6, 126, 0.25], [137.6, 143, 0.5], [149, 126, 0.4], [149, 143, 0.65]] as const) talla(p, 'bancal', x, z, null, { an: 8.4, la: 12, sal }); for (let i = 0; i < 14; i++) { const x = 156 + (i % 7) * 2.7, z = i < 7 ? 126 : 137; if (i === 4) continue; p.pon('cem2_cruz_madera', ['simple', 'torcida', 'con_rosario', 'con_trapo'][(i * 5) % 4], [Math.round(x), z], {}); p.pon('cem_tumba_tierra', ['vieja', 'con_piedras', 'vieja', 'fresca'][(i * 3) % 4], [Math.round(x), z + 3], { bloquea: false }); } p.pon('cem2_pala_clavada', 'pala_farol', [167, 131], {}); velas(p, 157, 124.6, 5, 0.5, { k: 0.4, lr: 8 }); velas(p, 172.4, 142, 6, 0.5, { k: 0.4, lr: 8 });
  p.pon('abo_arbol_muerto', 'retorcido', [133, 120], {}); p.pon('abo_arbol_muerto', 'garra', [151, 155], {}); p.pon('abo_arbol_muerto', 'con_cuervos', [171, 147], {}); p.pon('abo_arbol_muerto', 'partido', [134, 155], {});
  // ---- la bodega: la cuba grande, y lo que hay detrás
  talla(p, 'cuba', 40.05, 154, null, {}); p.pon('m3_tapa', '', [41, 150], { h: [3, 2], bloquea: true, capa: 'talla' }); p.pon('m3_tapa', '', [41, 157], { h: [3, 2], bloquea: true, capa: 'talla' }); p.enser('barriles', [50, 147], {}); p.enser('barriles', [56, 147], {}); p.enser('barriles', [73, 147], {}); for (const [x, z, rx, rz] of [[53, 160.6, 6.4, 3.4], [47.4, 158.4, 2.2, 1.6], [61.4, 162.6, 2.6, 1.8], [66.8, 153, 1.6, 1.2], [51.6, 149.8, 1.7, 0.9]]) talla(p, 'charco', x, z, null, { rx, rz }); velas(p, 44.4, 148.6, 9, 0.7, { k: 0.5, lr: 10 }); velas(p, 76.4, 150, 7, 0.6, { k: 0.45, lr: 9 }); talla(p, 'rayas', 20, 146.05, null, { mira: [0, 1] }); talla(p, 'refugio', 14.6, 149.2, [3, 5], { mira: [0, 1] }); velas(p, 18.6, 149.6, 1, 0.1, { k: 0.4, lr: 8 }); p.cofre([15, 157], 'cerrado', { id: 'cofre_noble', escondido: true });

  // ---- lo que hace algo
  p.pon('m3_tapa', '', [92, 86], { h: [5, 5], bloquea: true, capa: 'talla' }); p.mec('torno', [37, 120], { id: 'torno', celdas: p.celdas(37, 120.5, 4, 5) }); p.mec('cuba', [41, 154], { id: 'cuba', celdas: p.celdas(41.5, 154, 3, 4) });
  p.mec('estante', [55, 26], { id: 'estante', celdas: p.celdas(55.5, 26, 1, 4) }); p.mec('tinta', [70, 36], { id: 'tinta', dato: { vela: [73.1, 35.3], L: [[70, 36, 1.6], [66.6, 33.8, 1.4], [63.2, 31.4, 1.6], [60.4, 28.6, 1.6], [58, 26, 1.3], [84.6, 36.6, 1.9], [88.4, 35, 1.4], [80.6, 42, 1.7]], llega: [[4, 'estante']] } });
  p.mec('camas', [101, 135], { id: 'camas', dato: { L: CA.map(([x, z, m], i) => [x, z, m[0], m[1], [0, 1, 2, 4, 5].includes(i) ? 'camas1' : i > 6 && i !== 9 ? 'camas2' : undefined]) } }); p.mec('regla', [44, 50], { id: 'regla' }); p.mec('cena', [38, 50], { id: 'cena' });
  p.mec('andanada', [116, 86], { id: 'andanada', dato: { patio: [70.5, 64, 113, 107.6] } }); p.mec('farol', [66, 110], { id: 'farol' }); p.mec('losa', [163, 152], { id: 'losa', celdas: p.celdas(164, 152.5, 6, 9) }); p.mec('espantajo', [143, 134], { id: 'espantajo', con: ['losa'] }); p.pon('m3_tapa', '', [143, 134], { h: [1, 1], bloquea: true, capa: 'talla' }); p.mec('frio', [147, 66], { id: 'frio' });
  p.mec('atranque', [127, 68], { id: 'portillo', celdas: p.celdas(127, 68.5, 2, 5), dato: { lado: 1 } });

  // ---- las celdas del dormitorio
  talla(p, 'cama', 157, 95.2, [2, 5], { mira: [0, 1] }); p.pon('cri_crucifijo', 'invertido', [161, 93], {}); velas(p, 160.8, 97.8, 5, 0.4, { k: 0.4, lr: 8 }); p.mec('fijate', [159, 93], { id: 'piedra_v', dato: { nombre: ['Piedra gastada', 'Worn stone'], alto: 84, soplo: 0.5, suena: 'susurro', tono: 0.6, dice: [['La gastó de cantarle. Pones la oreja: abajo, alguien lleva la segunda voz.', 'He wore it down singing to it. You put your ear there. Down below, someone holds the second voice.'], ['La piedra está tibia. La Marca también.', 'The stone is warm. So is the Mark.']] } });
  talla(p, 'pupitre', 148, 94, [3, 2], { mira: [0, 1], k: 0.55 }); talla(p, 'cama', 145.4, 96.4, [2, 5], { mira: [0, 1] }); talla(p, 'papeles', 149, 97, null, { n: 26, r: 2.4 }); p.mec('fijate', [148, 94], { id: 'papeles_a', dato: { nombre: ['Partituras', 'Sheets of music'], alto: 60, dice: [['La misma canción, copiada treinta veces. A todas les falta la última nota.', 'The same song, copied thirty times. Every one of them is missing the last note.'], ['En la número treinta y uno la escribió. Está quemada justo ahí.', 'On the thirty-first he wrote it. That is where it is burned.']] } });
  p.pon('mue_catre', 'roto', [135, 94], {}); p.cofre([138, 94], 'cerrado', { id: 'com_cofre' }); velas(p, 139, 98, 4, 0.4, { k: 0.35, lr: 7 }); p.mec('fijate', [168, 100], { id: 'mirilla', celdas: p.celdas(168.5, 100, 3, 1), dato: { nombre: ['Mirilla', 'Peephole'], x: 168.5, z: 100.6, alto: 80, soplo: 0.6, dice: [['Hay un ojo del otro lado. Parpadea después que tú.', 'There is an eye on the other side. It blinks after you do.'], ['La celda está vacía. El ojo sigue ahí.', 'The cell is empty. The eye is still there.']] } }); talla(p, 'puertacelda', 168.5, 100.5, null, { mira: [0, 1] }); for (const [x, k] of [[141.6, 0.5], [152.8, 0.45], [163.4, 0.4]]) velas(p, x, 101.8, 6, 0.4, { k, lr: 9 });
  p.mec('fijate', [89, 26], { id: 'mesa_o', dato: { nombre: ['La mesa del archivero', 'The archivist\'s desk'], x: 89, z: 26, alto: 66, dice: [['Se llevó los libros. Dejó los lentes y una lista de nombres, con uno tachado dos veces.', 'He took the books. He left his spectacles and a list of names, one of them crossed out twice.'], ['El tachado dos veces es el suyo.', 'The one crossed out twice is his own.']] } });

  // ---- los nombres (el primero apartado es la celda de Vesperio: ahí espera la hermana que le pedía que no cantara)
  p.lugar('V', 5, ['La Celda de Vesperio', 'Vesperio\'s Cell'], ['La cama está tendida. Bajo la ventana, la piedra está gastada a la altura de una boca.', 'The bed is made. Beneath the window, the stone is worn smooth at the height of a mouth.'], 'desvio');
  p.lugar([92, 86], 12, ['El Pozo Roto', 'The Broken Well'], ['El brocal se derritió hacia adentro. Abajo, alguien lleva la segunda voz.', 'The rim melted inward. Down below, someone is singing the second voice.'], 'hito');
  p.lugar([79, 76], 6, ['La Sombra del Tejo', 'The Shadow of the Yew'], ['Del árbol quedó el tocón. Nadie se lo dijo a la sombra.', 'All that is left of the tree is the stump. No one told the shadow.'], 'hito');
  p.lugar('L', 9, ['El Locutorio', 'The Parlor'], ['Las púas dan para el lado de las visitas. El boquete lo abrieron desde el otro.', 'The spikes point toward the visitors. The gap was forced from the other side.']);
  p.lugar([92, 60], 9, ['Las Siete Voces', 'The Seven Voices'], ['Siete pedestales y seis estatuas. Del último bajan unas huellas mojadas.', 'Seven pedestals and six statues. Wet footprints lead down from the last.'], 'hito');
  p.lugar([66, 78], 7, ['El Lavatorio', 'The Washing Trough'], ['Se lavaban las manos antes de cenar. El agua se fue. La costumbre, no.', 'They washed their hands before supper. The water is gone. The habit is not.']);
  p.lugar('F', 10, ['El Refectorio', 'The Refectory'], ['Cenan ceniza. Se la sirven con cuidado, para que no se derrame.', 'They dine on ash. They serve it carefully, so that none of it spills.'], 'hito');
  p.lugar('K', 9, ['La Cocina', 'The Kitchen'], ['La olla lleva un año al fuego. Nunca la llenaron.', 'The pot has been over the fire for a year. No one ever filled it.']);
  p.lugar('S', 11, ['El Scriptorium', 'The Scriptorium'], ['Todos copian el mismo renglón. La última palabra está raspada en todas las copias.', 'They all copy the same line. In every copy, the last word has been scraped away.'], 'hito');
  p.lugar('o', 5, ['El Archivo', 'The Archive'], ['Un anaquel por abad. El de la Abadesa Ilvara lo vaciaron con las uñas.', 'One shelf for each abbot. Abbess Ilvara\'s was emptied with fingernails.'], 'desvio');
  p.lugar('P', 11, ['La Sala Capitular', 'The Chapter House'], ['Aquí decían sus faltas en voz alta. El maestro de coro se sentó de cara al muro.', 'Here they spoke their faults aloud. The choirmaster sat facing the wall.'], 'hito');
  p.lugar([146, 44], 6, ['El Paso de los Abades', 'The Abbots\' Passage'], ['Los tres duermen con la boca abierta. Alguien les fue quitando la lengua.', 'All three sleep with their mouths open. Someone has been taking their tongues.']);
  p.lugar('Z', 9, ['La Bajada', 'The Way Down'], ['El frío sube los escalones de a uno.', 'The cold climbs the steps one at a time.'], 'hito');
  p.lugar('D', 9, ['El Dormitorio', 'The Dormitory'], ['Las puertas cierran por fuera.', 'The doors lock from the outside.']);
  p.lugar('A', 5, ['La Celda del Maestro de Coro', 'The Choirmaster\'s Cell'], ['Dos atriles. El chico está gastado. El grande, quemado.', 'Two music stands. The small one is worn. The big one is burned.'], 'desvio');
  p.lugar('I', 10, ['La Enfermería', 'The Infirmary'], ['Doce camas. En nueve, las sábanas respiran.', 'Twelve beds. In nine of them, the sheets are breathing.'], 'hito');
  p.lugar([143, 132], 11, ['El Huerto', 'The Kitchen Garden'], ['Plantaron ajo, ruda y sal. Solo prendió la sal.', 'They planted garlic, rue and salt. Only the salt took.']);
  p.lugar([164, 131], 8, ['Los Hermanos', 'The Brothers'], ['Trece cruces y una pala. A la última le falta el muerto.', 'Thirteen crosses and a shovel. The last one is missing its dead.'], 'desvio');
  p.lugar('B', 10, ['La Bodega', 'The Cellar'], ['La guardia se bebió el vino, el vinagre y el aceite de las lámparas.', 'The guard drank the wine, the vinegar, and the oil from the lamps.']);
  p.lugar('i', 6, ['Un Invierno', 'One Winter'], ['Las rayas llegan a cien y empiezan de nuevo. La última está fresca.', 'The marks reach one hundred and start over. The last one is fresh.'], 'desvio');
  p.lugar('E', 8, ['La Galería de Oriente', 'The East Gallery'], ['El Preboste juró que nadie cruzaría el patio. Ya no queda quien le diga que descanse.', 'The Provost swore that no one would cross the yard. There is no one left to tell him he may rest.']);

  // ---- quién está, y qué hace antes de verte
  const marca = (k: string, v: any = true) => { (p.peleas[p.peleas.length - 1] as any)[k] = v; };
  p.pelea([66, 121], [['guardia_corrupto', 3]], { hace: 'charla' }); p.pelea([66, 109], [['guardia_corrupto', 4]], { ronda: [[66, 60], [117, 60], [117, 111]] }); marca('farol'); p.pelea([66, 94], [['monja_hueca', 3]], { hace: 'reza' });
  p.pelea([92, 89], [['monja_hueca', 5]], { hace: 'reza', solo: true }); for (const [x, z] of [[104.5, 74.5], [104.5, 98.5], [80.5, 98.5]]) { talla(p, 'peana', x, z, [2, 2], { alto: 1.9 }); p.pelea([Math.floor(x) + 1, Math.floor(z) + 2], [['gargola', 1]], { forma: 'puntos', puntos: [[Math.floor(x) + 1, Math.floor(z) + 2]] }); marca('posada', { x, z, alto: 1.9 }); }
  p.pelea([115, 86], [['ballestero_oscuro', 6]], { hace: 'quieto', mira: [-1, 0], forma: 'puntos', puntos: [[115, 70], [115, 75], [115, 80], [115, 92], [115, 97], [115, 102]] }); marca('posta'); p.pelea([118, 84], [['guardia_corrupto', 3]], { calidad: 2, mods: ['piel_piedra', 'vengativo'], nombre: ['Rogerio, el Preboste', 'Roger, the Provost'], r: 3, fuerza: [0.65, 0.5] });
  p.pelea([102, 61], [['sin_rostro', 3]], { surge: 'piso', vista: 7 });
  for (const [x, m] of [[35, 1], [41, -1]]) { p.pelea([x, 68], [['cultista', 6]], { hace: 'reza', forma: 'puntos', puntos: SZ.map((z) => [x, Math.floor(z)] as P2), mira: [m, 0], vista: 2.6, solo: true }); marca('cena'); } p.pelea([38, 47], [['monja_hueca', 1]], { hace: 'reza', forma: 'puntos', puntos: [[38, 47]], mira: [0, 1], calidad: 1, solo: true, vista: 6 }); marca('lee'); p.pelea([33, 109], [['cultista', 3]], { r: 3, hace: 'quieto', mira: [-1, 0] });
  p.pelea([72, 40], [['sin_rostro', 8]], { hace: 'quieto', mira: [0, -1], forma: 'puntos', puntos: [[71, 28], [82, 28], [89, 34], [65, 35], [82, 35], [65, 41], [71, 41], [82, 41]] }); marca('sorda', 5); p.pelea([90, 29], [['sin_rostro', 3]], { calidad: 2, fuerza: [0.55, 0.5], mods: ['espectral', 'maldito'], nombre: ['Fray Domicio, el que Raspa', 'Brother Domitius, the Scraper'], r: 3 });
  p.pelea([128, 24], [['sacerdote_caido', 1], ['monja_hueca', 5]], { calidad: 2, mods: ['helado', 'agorero'], nombre: ['Gaudencio, el Prior', 'Gaudentius, the Prior'], r: 6, fuerza: [0.85, 0.7] }); p.pelea([146, 50], [['sin_rostro', 2]], { surge: 'tumba', vista: 6 }); p.pelea([139, 63], [['guardia_corrupto', 3], ['ballestero_oscuro', 2]], { r: 4 });
  p.pelea([136, 97], [['aparecida', 1]], { hace: 'quieto', mira: [0, -1] }); p.pelea([159, 104], [['sin_rostro', 3]], { surge: 'piso', vista: 6 });
  for (const [n, L2] of [['camas1', [[89, 131], [94, 131], [106, 131], [114, 131], [90, 135]]], ['camas2', [[89, 139], [94, 139], [104, 139], [109, 139]]]] as [string, P2[]][]) p.pelea(L2[0], [['sin_rostro', L2.length]], { espera: n, forma: 'puntos', puntos: L2 }); p.pelea([100, 129], [['aparecida', 2]], { hace: 'quieto', mira: [-1, 1] });
  p.pelea([164, 131], [['sin_rostro', 4]], { surge: 'tumba', vista: 7, r: 5 }); p.pelea([143, 148], [['cultista', 4]], { calidad: 2, mods: ['ardiente', 'piel_piedra'], nombre: ['Fray Huberto, el Hortelano', 'Brother Hubert, the Gardener'], r: 4, fuerza: [0.8, 0.8] }); p.pelea([157, 156], [['aparecida', 1]], { espera: 'espantajo', calidad: 1 });
  talla(p, 'quema', 57.5, 153.5, [3, 3], {}); p.pelea([57, 153], [['guardia_corrupto', 4]], { hace: 'fuego' }); p.pelea([71, 152], [['ballestero_oscuro', 2]], { hace: 'charla' });

  p.extra.piezas = [...(p.extra.piezas ?? []), 'cofre_noble|abierto', 'com_cofre|abierto', 'com_cofre_herrado|abierto']; p.cofre('v', 'cerrado', { id: 'cofre_noble', escondido: true }); p.cofre([155, 58], 'cerrado', { id: 'com_cofre_herrado' }); p.extra.cuerpos = ['monja_hueca']; const seco = (x: number, y: number) => !((x > 70 && x < 119 && y > 64 && y < 110) || (x > 129 && y > 116) || (x < 24 && y > 123 && y < 144)); p.extra.seco = seco; p.mec('techo', 'C', { id: 'techo' }); p.mec('obra_abadia', 'C', { id: 'obra' }); return p;
}
