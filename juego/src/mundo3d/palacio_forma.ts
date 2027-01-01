// El Palacio Ahogado (a3_hundida2), TODAS las medidas: mover algo es tocar acá. Sin nada de dibujo: lo leen el plano (mapas/a3_hundida2.ts), el guion, las obras en gris, el reflejo y los bots.
// LA LEY, que no se dice nunca en pantalla: **lo que falta en el cuarto está en el reflejo, y está de verdad para el que no rompe el agua.** Una pared lisa que en el agua tiene puerta se abre si uno se para donde estaría la puerta. Una mesa vacía que en el agua tiene una copa
// tiene una copa. Un puente que se cayó y en el agua no se cayó aguanta al que lo camina despacio. Correr y pegar rompe el agua, y mientras se calma no se ve nada.
// LA FICHA. Qué decide el que juega: cuándo quedarse quieto (ve todo, y la fiesta no lo toca) y cuándo romper el agua (pega, gana, y pelea a ciegas). Qué le cuesta: quieto lo alcanzan, y a las patadas despierta la mesa entera. Por qué volvería: no hay una sola llave en todo el
// palacio. Con lo que aprende al final, desde la primera escalera se llega a ella en dos minutos, y por tres puertas distintas: la de los invitados, la de la novia y la del rey.
export const W = 155, H = 150, /** un dedo de agua */ AGUA = 0.07;
export type P2 = [number, number]; export type R4 = [number, number, number, number];
export type SalaId = 'escalinata' | 'jardin' | 'salon' | 'cocina' | 'bodega' | 'galeria' | 'nicho' | 'vestidor' | 'bano' | 'rey' | 'aljibe' | 'trono';
/** Cada sala: su piso (x0, y0, x1, y1), la altura de las paredes que se ven (la del norte y la del oeste) y la del techo que solo está en el reflejo (0: cielo). */
export interface Sala { id: SalaId; r: R4; h: number; techo: number; mat: number; /** cuánto se le corta al rincón del fondo: queda una pared en diagonal que da de frente a la cámara, y ahí va lo que manda en la sala (los tronos, la mesa alta, el espejo, el rey) */ ochava?: number }
export const SALAS: Sala[] = [
  { id: 'escalinata', r: [118, 56, 146, 94], h: 10, techo: 15, mat: 0 }, { id: 'jardin', r: [60, 56, 108, 94], h: 7.5, techo: 0, mat: 2 }, { id: 'salon', r: [60, 104, 108, 138], h: 8, techo: 11, mat: 0, ochava: 10 }, { id: 'cocina', r: [24, 106, 48, 136], h: 6.5, techo: 9, mat: 1 },
  { id: 'bodega', r: [6, 112, 16, 126], h: 5, techo: 6, mat: 1 }, { id: 'galeria', r: [26, 56, 48, 94], h: 8, techo: 10, mat: 0 }, { id: 'nicho', r: [8, 69, 18, 81], h: 5, techo: 6, mat: 1 }, { id: 'vestidor', r: [24, 14, 48, 44], h: 7, techo: 9, mat: 3, ochava: 9 },
  { id: 'bano', r: [6, 18, 16, 32], h: 5.5, techo: 7, mat: 3 }, { id: 'rey', r: [118, 14, 144, 44], h: 8, techo: 10, mat: 3, ochava: 10 }, { id: 'aljibe', r: [118, 106, 146, 134], h: 7, techo: 9, mat: 4, ochava: 8 }, { id: 'trono', r: [60, 10, 108, 46], h: 11, techo: 16, mat: 0, ochava: 14 },
];
/** El medio de la pared en diagonal de una sala, corrido `u` celdas hacia uno y `v` de costado (hacia la derecha de la pantalla). */ export const fondo = (id: SalaId, u = 0, v = 0): P2 => { const s = SALA[id], k = (s.ochava ?? 0) / 2, q = Math.SQRT1_2; return [s.r[0] + k + (u + v) * q, s.r[1] + k + (u - v) * q]; }; /** mirando a la cámara, y de espaldas a ella */ export const FRENTE = Math.PI / 4, ESPALDA = -Math.PI * 0.75;
export const SALA = Object.fromEntries(SALAS.map((s) => [s.id, s])) as Record<SalaId, Sala>;
/** Los pasos entre sala y sala. `en` y `cara`: en qué pared se ve (n, la del norte; o, la del oeste), que son las únicas dos que salen en el reflejo. Por eso lo que está en el agua lleva siempre al norte o al oeste.
 *  `reflejo`: arriba es pared y abajo es puerta. `real`: arriba y abajo. `arriba`: la única que se ve arriba y en el reflejo no está (la mentira la tapa). `reja`: cerrada desde el otro lado, el atajo. */
export interface Paso { id: string; r: R4; en: SalaId; a: SalaId; cara: 'n' | 'o'; que: 'reflejo' | 'real' | 'arriba' | 'reja'; h: number; /** lo que queda a la vista arriba sin mirar el agua: 1, los fustes y el dintel con el hueco tapado; 0, pared lisa (y cuando el palacio respira, el sudor la dibuja); -1, ni eso: el que salió por ahí no quería que se supiera */ seña?: number }
export const PASOS: Paso[] = [
  { id: 'grande', r: [108, 76, 118, 84], en: 'escalinata', a: 'jardin', cara: 'o', que: 'reflejo', h: 7, seña: 1 }, { id: 'chica', r: [121, 44, 125, 56], en: 'escalinata', a: 'rey', cara: 'n', que: 'reflejo', h: 4, seña: -1 }, { id: 'servicio', r: [48, 118, 60, 123], en: 'salon', a: 'cocina', cara: 'o', que: 'reflejo', h: 4.6 },
  { id: 'humo', r: [33, 94, 38, 106], en: 'cocina', a: 'galeria', cara: 'n', que: 'reflejo', h: 4.4 }, { id: 'novia', r: [34, 44, 39, 56], en: 'galeria', a: 'vestidor', cara: 'n', que: 'reflejo', h: 5 }, { id: 'bodega', r: [16, 117, 24, 121], en: 'cocina', a: 'bodega', cara: 'o', que: 'reflejo', h: 3.8 },
  { id: 'bano', r: [16, 23, 24, 27], en: 'vestidor', a: 'bano', cara: 'o', que: 'reflejo', h: 4 }, { id: 'hueco', r: [18, 73, 26, 77], en: 'galeria', a: 'nicho', cara: 'o', que: 'reflejo', h: 4.4 },
  { id: 'arco_jardin', r: [74, 94, 84, 104], en: 'salon', a: 'jardin', cara: 'n', que: 'real', h: 5.5 }, { id: 'arco_galeria', r: [48, 66, 60, 73], en: 'jardin', a: 'galeria', cara: 'o', que: 'real', h: 5 }, { id: 'trono', r: [79, 46, 89, 56], en: 'jardin', a: 'trono', cara: 'n', que: 'real', h: 6.4 },
  { id: 'arco_novia', r: [48, 26, 60, 32], en: 'trono', a: 'vestidor', cara: 'o', que: 'real', h: 5.5 }, { id: 'reja', r: [128, 94, 134, 106], en: 'aljibe', a: 'escalinata', cara: 'n', que: 'reja', h: 4.6 }, { id: 'rey', r: [108, 26, 118, 31], en: 'rey', a: 'trono', cara: 'o', que: 'arriba', h: 4.4 },
];
export const PASO = Object.fromEntries(PASOS.map((p) => [p.id, p])) as Record<string, Paso>;
/** Lo que cierra cada paso cerrado: las dos primeras filas detrás de la pared donde se ve (la reja, en la otra punta: la ve el que llega a la escalinata). */
export const cierra = (p: Paso): R4 => (p.que === 'reja' ? [p.r[0], p.r[1], p.r[2], p.r[1] + 2] : p.cara === 'n' ? [p.r[0], p.r[3] - 2, p.r[2], p.r[3]] : [p.r[2] - 2, p.r[1], p.r[2], p.r[3]]);
/** El pie de la puerta, del lado de la sala donde se ve: a dónde hay que ir a pararse. */
export const pie = (p: Paso, d = 0.9): P2 => (p.cara === 'n' ? [(p.r[0] + p.r[2]) / 2, p.r[3] + d] : [p.r[2] + d, (p.r[1] + p.r[3]) / 2]);

// ------------------------------------------------------------------ la escalera por la que se baja, y la tarima de los tronos
export const ESCALERA = { r: [128, 56, 146, 75] as R4, alto: 6, rellano: 3.2, /** y de cada tramo: arriba, dónde empieza a bajar, el rellano y el pie */ y: [60, 66, 68, 75] as const }, /** la tarima de los tronos, redonda, contra la pared del fondo: hasta dónde llega cada escalón */ TARIMA = { x: 67, y: 17, r: [6.6, 8.6] as const };
const dentro = (r: R4, x: number, y: number) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3];
export function altoEn(x: number, y: number): number {
  if (dentro(ESCALERA.r, x, y)) { const { alto: a, rellano: b, y: [y0, y1, y2, y3] } = ESCALERA; return y < y0 ? a : y < y1 ? a + ((b - a) * (y - y0)) / (y1 - y0) : y < y2 ? b : Math.max(0, b * (1 - (y - y2) / (y3 - y2))); }
  if (!dentro(SALA.trono.r, x, y)) return 0; const d = Math.hypot(x - TARIMA.x, y - TARIMA.y); return d < TARIMA.r[0] ? 1.2 : d < TARIMA.r[1] ? 0.6 : 0;
}

// ------------------------------------------------------------------ el jardín: el estanque, la isla y los dos puentes que se cayeron y en el agua no
export const ISLA = { x: 84, y: 75, r: 5.2 }, PUENTES: { id: string; L: P2[] }[] = [{ id: 'a', L: [[102.5, 80], [95.5, 80], [95.5, 75], [87.5, 75]] }, { id: 'b', L: [[80.5, 71.5], [76.5, 71.5], [76.5, 66.5], [83.5, 66.5], [83.5, 60.5]] }], /** medio ancho del puente */ PUENTE_AN = 1.5;
const charca = (x: number, y: number) => (x >= 67 && x < 101 && y >= 62 && y < 87) || (x >= 101 && x < 108 && y >= 56 && y < 66) || (x >= 60 && x < 67 && y >= 84 && y < 94);
const aTramo = (x: number, y: number, L: P2[]) => { let m = 1e9; for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.max(Math.abs(a[0] + dx * t - x), Math.abs(a[1] + dy * t - y))); } return m; };
/** En qué puente está ese punto (0 ninguno, 1 el que va a la isla, 2 el que va a la puerta). */
export const puenteEn = (x: number, y: number): number => (!charca(x, y) || Math.hypot(x - ISLA.x, y - ISLA.y) < ISLA.r ? 0 : PUENTES.findIndex((p) => aTramo(x, y, p.L) < PUENTE_AN) + 1);
/** El hoyo de la mitad del aljibe. */ export const POZA: R4 = [125, 112, 139, 125];
const hondo = (x: number, y: number) => (charca(x, y) && Math.hypot(x - ISLA.x, y - ISLA.y) >= ISLA.r) || dentro(POZA, x, y);

// ------------------------------------------------------------------ lo que ocupa lugar arriba y abajo por igual (mesas, columnas, fogones)
export interface Bulto { r: R4; h: number; que: 'mesa' | 'columna' | 'fogon' | 'cama' | 'baul' | 'espejo' | 'atril' | 'pie' | 'banco' | 'poste' | 'trono'; id?: string }
export const MESAS: R4[] = [[75, 113, 98, 116], [75, 127, 98, 130]], /** la mesa alta, en el fondo: dónde está y cuánto mide (a lo largo de la pared en diagonal) */ ALTA = { u: 4.4, l: 9.6, a: 2.4 }, MESON: R4 = [32, 117, 42, 121];
const col = (x: number, y: number, h: number, r = 1): Bulto => ({ r: [x - r, y - r, x + r, y + r], h, que: 'columna' });
export const BULTOS: Bulto[] = [
  ...MESAS.map((r): Bulto => ({ r, h: 1.55, que: 'mesa' })), col(103, 112, 8), col(65, 131, 8), col(103, 131, 8), { r: MESON, h: 1.5, que: 'mesa', id: 'meson' }, { r: [24, 108, 27, 114], h: 3, que: 'fogon' }, { r: [24, 124, 27, 131], h: 3, que: 'fogon' },
  { r: [119, 34, 126, 40], h: 1.3, que: 'cama' }, { r: [139, 24, 142, 26], h: 1.2, que: 'baul' }, { r: [139, 30, 142, 32], h: 1.2, que: 'baul' }, { r: [132, 38, 135, 40], h: 1.2, que: 'baul' }, col(85, 16, 11, 1.2), col(67, 35, 11, 1.2), col(103, 20, 11, 1.2), col(103, 39, 11, 1.2),
  ...[[81, 72], [87, 72], [81, 78], [87, 78]].map(([x, y]): Bulto => ({ r: [x - 0.5, y - 0.5, x + 0.5, y + 0.5], h: 4.6, que: 'poste' })), { r: [126, 76, 128, 78], h: 1.6, que: 'pie' }, col(142, 110, 7), col(122, 130, 7), col(142, 130, 7),
];
/** Lo que va en diagonal y también ocupa lugar: los dos tronos (de ella y de él), la mesa alta y sus dos sillas. [x, y, radio] */ export const SESGO: [number, number, number][] = [[...fondo('trono', 1.3, -1.9), 1.1], [...fondo('trono', 1.3, 1.9), 1.1], ...[-3.6, -1.2, 1.2, 3.6].map((v): [number, number, number] => [...fondo('salon', ALTA.u, v), 1.3])];
/** Los once nichos de la galería, en la pared del oeste. El del medio está vacío: es el que tiene Jorun. */
export const NICHOS = Array.from({ length: 11 }, (_, i) => ({ x: 26, y: 60 + i * 3, falta: i === 5 }));
/** Las sillas de las dos mesas: dónde, y hacia dónde mira el que se sienta (1, al sur). */
export const SILLAS: { x: number; y: number; mira: 1 | -1; mesa: number }[] = MESAS.flatMap((m, k) => ([-1, 1] as const).flatMap((l) => Array.from({ length: 5 }, (_, i) => ({ x: m[0] + 2.3 + i * 4.6, y: l < 0 ? m[1] - 1.1 : m[3] + 1.1, mira: (l < 0 ? 1 : -1) as 1 | -1, mesa: k }))));
/** (Un secreto: no contárselo a Rick.) La silla donde abajo no se sienta nadie y que no es la del rey. */
export const SILLA_SOLA = 13;

// ------------------------------------------------------------------ lo que se usa
/** Dónde está la copa (en el reflejo; arriba la mesa está vacía), dónde se para el que oficia, dónde se arrodilla ella, y la puerta de la mentira con el rey al lado. */
export const COPA = { x: 37, y: 119, h: 1.5 }, OFICIA = { x: 75.5, y: 25.5 }, ALTAR = { x: 78.6, y: 28.6 }, MENTIRA = { r: [130, 14, 134.5, 15] as R4, rey: fondo('rey', 1.7) as P2, /** a dónde se cae */ cae: [132, 129] as P2 };
/** Su baile: una vuelta entera dura lo que dura la canción. Da vueltas grandes por la sala y otras chicas sobre ella misma. */
export const CANCION = 32, baile = (t: number): { x: number; y: number; rumbo: number } => { const a = (t / CANCION) * Math.PI * 2, x = 86 + Math.cos(a) * 11.5 + Math.cos(a * 4) * 2.2, y = 31 + Math.sin(a) * 6.6 + Math.sin(a * 4) * 1.6; return { x, y, rumbo: -a * 5 }; };
/** El lugar del que baila con ella y no está: a un paso, de frente. */
export const pareja = (t: number): P2 => { const b = baile(t); return [b.x + Math.sin(b.rumbo) * 1.5, b.y + Math.cos(b.rumbo) * 1.5]; };

// ------------------------------------------------------------------ el plano, celda por celda
export interface Palacio { /** 0 nada, 1 piso, 2 muro, 3 hoyo, 5 borde bajo */ cel: Uint8Array; mat: Uint8Array; alto: Float32Array; /** a qué sala pertenece (su número en SALAS más uno; los pasos, 100 más su número) */ sala: Uint8Array; /** en qué puente está (1 o 2) */ puente: Uint8Array }
export const ce = (x: number, y: number) => Math.floor(y) * W + Math.floor(x);
let hecho: Palacio | null = null;
export function palacio(): Palacio {
  if (hecho) return hecho; const N = W * H, P: Palacio = { cel: new Uint8Array(N), mat: new Uint8Array(N), alto: new Float32Array(N), sala: new Uint8Array(N), puente: new Uint8Array(N) };
  const llena = (r: R4, mat: number, s: number) => { for (let y = r[1]; y < r[3]; y++) for (let x = r[0]; x < r[2]; x++) { const i = y * W + x; P.cel[i] = 1; P.mat[i] = mat; P.sala[i] = s; } };
  PASOS.forEach((p, i) => llena(p.r, 0, 100 + i)); SALAS.forEach((s, i) => llena(s.r, s.mat, i + 1));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (P.cel[i] !== 1) continue; if (hondo(x + 0.5, y + 0.5)) { P.cel[i] = 3; P.puente[i] = puenteEn(x + 0.5, y + 0.5); } P.alto[i] = P.cel[i] === 1 ? altoEn(x + 0.5, y + 0.5) : 0; }
  for (const s of SALAS) if (s.ochava) for (let y = s.r[1]; y < s.r[1] + s.ochava; y++) for (let x = s.r[0]; x < s.r[0] + s.ochava; x++) if (x - s.r[0] + y - s.r[1] + 1 < s.ochava) { const i = y * W + x; P.cel[i] = P.sala[i] = 0; P.alto[i] = 0; }
  for (let y = ESCALERA.r[1]; y < ESCALERA.r[3]; y++) P.cel[y * W + ESCALERA.r[0] - 1] = 5; /* (el pasamanos: por el costado no se sube) */
  const c0 = P.cel.slice(), hay = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && (c0[y * W + x] === 1 || c0[y * W + x] === 3); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (c0[i]) continue; if (hay(x + 1, y) || hay(x, y + 1) || hay(x + 1, y + 1)) P.cel[i] = 2; else if (hay(x - 1, y) || hay(x, y - 1) || hay(x - 1, y - 1) || hay(x + 1, y - 1) || hay(x - 1, y + 1)) P.cel[i] = 5; }
  for (const b of BULTOS) for (let y = Math.floor(b.r[1]); y < b.r[3]; y++) for (let x = Math.floor(b.r[0]); x < b.r[2]; x++) { const i = y * W + x; if (P.cel[i] === 1) P.cel[i] = b.h > 2.2 ? 2 : 5; }
  for (const [x0, y0, r] of SESGO) for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) if (Math.hypot(x + 0.5 - x0, y + 0.5 - y0) < r && P.cel[y * W + x] === 1) P.cel[y * W + x] = 5;
  return (hecho = P);
}
/** En qué sala está ese punto (o en qué paso, `p:` y su nombre; nada si afuera). */
export function donde(x: number, y: number): SalaId | `p:${string}` | null { const s = palacio().sala[ce(x, y)]; return !s ? null : s >= 100 ? `p:${PASOS[s - 100].id}` : SALAS[s - 1].id; }

// ------------------------------------------------------------------ los sitios, los cofres y los nombres
export const SITIOS: Record<string, P2> = { llegada: [137, 58], pie: [137, 80], grande: [121, 80], chica: [123, 59], orilla: [104, 72], sur: [90, 90], isla: [84, 75], terraza: [92, 59], oeste: [63, 78], salon: [84, 120], alta: [73, 117], esquina: [105, 135], cocina: [38, 126], copa: [37, 122.4], bodega: [11, 122], galeria: [38, 76], fondo: [44, 91], nicho: [13, 75], vestidor: [36, 28], espejo: [34, 24], bano: [11, 27], rey: [130, 30], ventana: [126, 22], aljibe: [132, 129], reja: [131, 108], trono: [86, 38], oficia: [75.5, 25.5], silla: [71.5, 21.5] };
export const COFRES: { p: P2; id: string; /** solo en el código */ escondido?: string }[] = [
  { p: [9, 119], id: 'com_cofre_herrado' }, { p: [11, 74], id: 'cofre_noble' }, { p: [9, 21], id: 'com_cofre_herrado' }, { p: [84, 73], id: 'com_cofre_herrado' }, { p: [143, 121], id: 'com_cofre' }, { p: [105, 106], id: 'com_cofre' }, { p: [45, 132], id: 'com_cofre' },
  // (los dos secretos: no contárselo a Rick)
  { p: [Math.floor(SILLAS[SILLA_SOLA].x), Math.floor(SILLAS[SILLA_SOLA].y) + 1], id: 'cofre_noble', escondido: 'silla' }, { p: [104, 13], id: 'cofre_noble', escondido: 'baile' },
];
const N = (es: string, en: string): [string, string] => [es, en];
/** Cada sala se cuenta dos veces: lo que se ve arriba (sale al entrar) y lo que se ve en el agua (sale la primera vez que uno se queda quieto ahí). */
export const LUGARES: { id: SalaId; p: P2; r: number; que: 'claro' | 'hito' | 'desvio'; n: [string, string]; arriba: [string, string]; abajo: [string, string] }[] = [
  { id: 'escalinata', p: [134, 76], r: 15, que: 'hito', n: N('La Escalinata', 'The Great Stair'), arriba: N('Arriba hay cuarenta escalones. Abajo del agua hay más.', 'Forty steps above. There are more beneath the water.'), abajo: N('Abajo suben, vestidos de fiesta. Uno solo se va.', 'Below they are climbing, dressed for a feast. Only one is leaving.') },
  { id: 'jardin', p: [84, 75], r: 24, que: 'hito', n: N('El Jardín de Adentro', 'The Inner Garden'), arriba: N('Un estanque, una isla y un puente que se cayó.', 'A pond, an island, and a bridge that fell.'), abajo: N('El puente no se cayó.', 'The bridge did not fall.') },
  { id: 'jardin', p: [84, 75], r: 5, que: 'desvio', n: N('La Glorieta', 'The Bower'), arriba: N('Cuatro postes y un cofre. Nadie llega hasta acá nadando.', 'Four posts and a chest. No one reaches it by swimming.'), abajo: N('', '') },
  { id: 'salon', p: [84, 121], r: 20, que: 'hito', n: N('El Salón de los Invitados', 'The Hall of Guests'), arriba: N('La mesa está puesta y no falta ni un plato.', 'The table is set, and not one plate is missing.'), abajo: N('Comen. Uno deja de masticar y te mira.', 'They are eating. One of them stops chewing and looks at you.') },
  { id: 'cocina', p: [36, 121], r: 13, que: 'claro', n: N('La Cocina', 'The Kitchen'), arriba: N('Ganchos sin nada y el hollín de un solo día.', 'Empty hooks, and the soot of a single day.'), abajo: N('El copero espera a que lo llamen. No lo llamaron.', 'The cupbearer waits to be called. No one called him.') },
  { id: 'bodega', p: [11, 119], r: 6, que: 'desvio', n: N('La Despensa', 'The Larder'), arriba: N('Estantes barridos. Se llevaron hasta la sal.', 'Shelves swept bare. They took even the salt.'), abajo: N('Cargan comida para un viaje largo. Para uno solo.', 'They are packing food for a long journey. For one person.') },
  { id: 'galeria', p: [37, 75], r: 18, que: 'hito', n: N('La Galería de los Ídolos', 'The Gallery of Idols'), arriba: N('Once nichos, diez ídolos con los ojos cerrados.', 'Eleven niches, ten idols with their eyes closed.'), abajo: N('Abajo los tienen abiertos, y miran todos al mismo lado.', 'Below their eyes are open, and they all look the same way.') },
  { id: 'nicho', p: [13, 75], r: 6, que: 'desvio', n: N('Detrás del que Falta', 'Behind the Missing One'), arriba: N('Una silla, una lámpara y la huella de unas rodillas.', 'A chair, a lamp, and the mark of a pair of knees.'), abajo: N('Desde acá ella hablaba por la boca del ídolo.', 'From here she spoke through the mouth of the idol.') },
  { id: 'vestidor', p: [36, 29], r: 15, que: 'hito', n: N('El Cuarto donde la Vistieron', 'The Room Where They Dressed Her'), arriba: N('Once peines. Uno todavía tiene pelo.', 'Eleven combs. One of them still has hair in it.'), abajo: N('Once mujeres la visten. Ninguna le pregunta.', 'Eleven women dress her. Not one of them asks.') },
  { id: 'bano', p: [11, 25], r: 6, que: 'desvio', n: N('El Agua de Antes', 'The Water Before'), arriba: N('La tina está llena. Nadie la vació.', 'The bath is full. No one emptied it.'), abajo: N('Llora con la cara mojada, para que no se note.', 'She cries with her face wet, so it will not show.') },
  { id: 'rey', p: [131, 29], r: 14, que: 'hito', n: N('Los Cuartos del Rey', 'The King\'s Rooms'), arriba: N('La cama está hecha y los baúles vacíos.', 'The bed is made, and the chests are empty.'), abajo: N('El rey la espera con los brazos abiertos. Qué quieto está todo.', 'The king waits for her with open arms. How still it all is.') },
  { id: 'aljibe', p: [132, 120], r: 13, que: 'desvio', n: N('El Aljibe', 'The Cistern'), arriba: N('Rayas en la pared, una por día. La última está a la altura del cuello.', 'Marks on the wall, one a day. The last one is at neck height.'), abajo: N('El rey baja solo, mide el agua y no le dice a nadie.', 'The king comes down alone, measures the water, and tells no one.') },
  { id: 'trono', p: [86, 30], r: 21, que: 'hito', n: N('El Salón del Trono', 'The Throne Room'), arriba: N('Dos sillas. En una hay un vestido sentado.', 'Two chairs. In one of them, a dress is sitting.'), abajo: N('Baila.', 'She is dancing.') },
];
