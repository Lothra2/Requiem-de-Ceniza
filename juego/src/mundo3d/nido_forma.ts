// El Nido de la Araña: todas las medidas. Mover algo es tocar acá; el plano (mapas/a3_nido.ts), el guion (guion_nido.ts), lo que se ve (nido_obras.ts), la prueba sin navegador (herramientas/acto3d/nido_plano.mjs) y el bot leen esto mismo.
//
// LA LEY, que no se dice nunca en pantalla: **todo hilo tiene dos puntas, y lo que le pasa a una le pasa a la otra**. Lo que pisas se siente allá. Lo que vive allá tiembla acá. Si cortas acá, cae allá. El fuego que prendes en una punta llega a la otra. Quien lo
// entiende deja de mirar lo que tiene delante y mira a dónde va: se para encima de lo que cuelga, corta, y baja con ello. Y la ley vale para uno: desde la boca se arrastra un hilo, y en la otra punta hay alguien copiándolo (nido_figura.ts).
//
// El mapa es una telaraña. En el medio, el hoyo. Las cornisas son los anillos, cada una seis más abajo y más adentro, por el oeste y el norte, que es lo que la cámara ve de frente; los cuartos cuelgan de sus puntas, al sudoeste y al nordeste; y los radios son de seda:
// por ahí baja el que entendió. Al sur y al este no hay nada, y por eso desde cualquier cornisa se ve el fondo.

export type P2 = [number, number]; export type P3 = [number, number, number];
/** El tamaño del mapa y el medio del hoyo. */ export const W = 245, H = 215, CX = 134, CY = 124;
/** A qué altura va cada anillo: la boca, tres cornisas y donde está ella. */ export const NIVEL = [0, -6, -12, -18, -24] as const;
/** El escalón más alto que se sube. */ export const ESCALON = 0.8;
/** Un punto por rumbo y distancia al medio (0 al este, 90 al sur, 180 al oeste, 270 al norte). */ export const po = (g: number, r: number): P2 => [CX + Math.cos((g * Math.PI) / 180) * r, CY + Math.sin((g * Math.PI) / 180) * r];
const p3 = (g: number, r: number, h: number): P3 => { const [x, y] = po(g, r); return [x, y, h]; };
const [N0, N1, N2, N3, N4] = NIVEL;

// ------------------------------------------------------------------ la roca
/** Las cornisas: qué anillo es, de qué radio a qué radio, y de qué rumbo a qué rumbo. */
export const AROS: { n: number; r: [number, number]; g: [number, number] }[] = [{ n: 0, r: [68, 79], g: [175, 294] }, { n: 1, r: [54, 64], g: [158, 310] }, { n: 2, r: [40, 50], g: [148, 285] }, { n: 2, r: [40, 50], g: [317, 348] }, { n: 3, r: [27, 36], g: [138, 352] }];
type Trazo = /** un cuarto */ | { o: [number, number, number, number, number]; m?: number } /** un túnel, una rampa: ancho y puntos con su altura */ | { v: P3[]; an: number; m?: number } /** otra vez roca */ | { x: [number, number, number] } /** un pedazo de hoyo */ | { h: P2[]; an: number };
/** Con qué se pinta: 0 piedra, 1 tierra, 2 seda vieja apelmazada, 3 cascajo, 4 huesos. */ const PIEDRA = 0, TIERRA = 1, SEDA = 2, CASCAJO = 3, HUESO = 4;
export const TRAZOS: Trazo[] = [
  // ---- la boca: el cuarto de la entrada, que es la cueva entera en chico (un hilo que se pisa, una que respira, un puente alzado), y el rodeo del que no lo mira
  { v: [[9, 112, N0], [18, 111.5, N0], [26, 112, N0]], an: 7.5, m: TIERRA }, { o: [36, 112, 14, 12, N0], m: TIERRA }, { v: [[44, 112, N0], [56, 112, N0], [66, 111, N0]], an: 9 }, { v: [[33, 102, N0], [36, 92, N0], [47, 85, N0], [59, 87, N0], [69, 92, N0]], an: 5.6, m: TIERRA }, { o: [44, 79.5, 4.4, 3.6, N0], m: SEDA }, { h: [[52.6, 99], [52.4, 112], [53, 126]], an: 5.4 },
  // ---- el borde: el mirador, y el pie de la primera escala
  { o: [...po(207, 68), 5.4, 5, N0], m: PIEDRA } as Trazo, { o: [66.5, 124.5, 3.6, 3.4, N0], m: PIEDRA },
  // ---- los que reman (boca, al nordeste) y la bajada a la segunda cornisa
  { v: [[159, 57, N0], [166, 53, N0], [173, 48, N0]], an: 7.4 }, { o: [184, 42, 17, 13, N0], m: SEDA }, { v: [[189, 52, N0], [196, 61, -2], [195, 70, -4.2], [186, 76, N1], [172, 79, N1]], an: 6.6, m: CASCAJO }, { o: [184.5, 84.5, 5, 3.8, N1], m: TIERRA }, { x: [176.5, 47.5, 1.8] }, { x: [192.5, 46, 1.9] },
  // ---- el telar (segunda cornisa, al sudoeste) y la bajada a la cuna
  { v: [[80, 145, N1], [72, 147.5, N1], [61, 151, N1]], an: 7.2 }, { o: [48, 154, 15, 12.5, N1], m: SEDA }, { v: [[54, 163, N1], [57, 173, -8.2], [66, 178, -11.4], [72, 176, N2]], an: 6.4, m: CASCAJO }, { x: [55.5, 152, 1.8] }, { x: [42, 158.5, 1.7] },
  // ---- la cuna (tercera, al sudoeste)
  { o: [79, 171.5, 13.5, 10.5, N2], m: SEDA }, { v: [[86, 166, N2], [93, 157, N2], [97, 148, N2]], an: 6.8 }, { o: [65.4, 170, 4, 2.8, N2], m: HUESO },
  // ---- la mesa puesta (tercera, al este) y la bajada a la cuarta, con el hoyo a los dos lados
  { v: [[175, 115, N2], [186, 112.5, N2], [198, 112, N2]], an: 7.2 }, { o: [211, 112, 15, 13, N2], m: SEDA }, { v: [[209, 123, N2], [207, 133, -14], [198, 141, -17], [189, 142, N3], [178, 134, N3], [165, 120.5, N3]], an: 6.6, m: CASCAJO }, { o: [186, 156, 5, 4.4, N3], m: PIEDRA },
  // ---- el muelle de seda (cuarta, al sur) y la bajada a ella
  { v: [[110.5, 143, N3], [107, 154, N3], [109, 168, N3]], an: 7.2 }, { o: [116, 182, 21, 14, N3], m: SEDA }, { v: [[129, 173, N3], [136, 166, -20.2], [136, 155, -22.8], [134, 145, N4]], an: 7.4, m: CASCAJO }, { x: [123, 189, 1.8] }, { x: [101, 186, 1.7] },
  // ---- donde está ella: una piedra en el medio del hoyo, sin nada alrededor
  { o: [CX, CY, 22, 21.5, N4], m: SEDA },
  // (pilares de las cornisas: para cubrirse, y que no sean una pista de baile)
  { x: [...po(232, 75), 1.9] } as Trazo, { x: [...po(258, 71), 1.6] } as Trazo, { x: [...po(283, 72), 1.7] } as Trazo, { x: [...po(292, 61.5), 1.6] } as Trazo, { x: [...po(253, 57), 1.5] } as Trazo, { x: [...po(208, 61.5), 1.5] } as Trazo, { x: [...po(177, 57.5), 1.4] } as Trazo, { x: [...po(244, 47.5), 1.4] } as Trazo, { x: [...po(333, 43), 1.4] } as Trazo, { x: [...po(305, 33.6), 1.3] } as Trazo, { x: [...po(212, 33.4), 1.3] } as Trazo,
];

// ------------------------------------------------------------------ la seda por la que se camina
/** Un radio: cables viejos con seda apelmazada encima. No arden (los cables de la tela son lo que ella no teje dos veces). `alto`: pasa por encima de otra cornisa, y por el mismo sitio se anda arriba o abajo. */
export interface Tendido { id: string; L: P3[]; an: number; /** cuánto cede en el medio */ cede: number; alto?: boolean; /** alzado: solo se pisa cuando se corta lo que lo sostiene */ alzado?: boolean }
export const TENDIDOS: Tendido[] = [
  { id: 'puente', L: [[49, 112, N0], [56.4, 112, N0]], an: 3.8, cede: 0.25, alzado: true }, { id: 'al_bote', L: [p3(196, 69.4, N0), p3(196, 50.4, N0)], an: 3.6, cede: 0.9, alto: true }, { id: 'a_la_cofa', L: [p3(262, 42, N2), p3(262, 19.6, N2)], an: 3.4, cede: 1, alto: true },
  { id: 'tela_grande', L: [p3(283, 45, N2), p3(292, 45, N2), p3(301, 45, N2), p3(310, 45, N2), p3(319, 45, N2)], an: 8.4, cede: 0.55 }, { id: 'mastil', L: [[183.6, 139, N3], [185.4, 152.6, N3]], an: 2.6, cede: 0.1 },
];
/** Las escalas de seda: cuelgan enrolladas arriba y se sueltan cortando desde abajo. Son los atajos: las tres juntas son la vuelta a la boca. */
export interface Escala { id: string; L: [P3, P3]; an: number; estaca: P2 }
export const ESCALAS: Escala[] = [{ id: 'escala1', L: [[67.6, 125.4, N0], [71.6, 136.6, N1]], an: 3.2, estaca: po(167, 57) }, { id: 'escala2', L: [[80.8, 126.4, N1], [88, 137.6, N2]], an: 3.2, estaca: po(157, 43.5) }, { id: 'escala3', L: [[94.6, 125.6, N2], [102.6, 136, N3]], an: 3.2, estaca: po(147, 30) }];
/** Lo que cuelga sobre el vacío y cae con uno encima si se le corta el hilo ahí mismo. `pie`: desde dónde se corta arriba de él; `estaca`: la otra punta del mismo hilo, en la cornisa (cortar ahí lo manda solo). */
export interface Cae { id: string; que: 'bote' | 'cofa'; de: string; c: P2; g: number; l: number; an: number; h: number; a: number; estaca: P2; cuerno: P3 }
export const CAEN: Cae[] = [{ id: 'bote', que: 'bote', de: 'al_bote', c: po(196, 45.6), g: 16, l: 9.4, an: 4, h: N0, a: N2, estaca: po(200.5, 70), cuerno: p3(199, 57, 12) }, { id: 'cofa', que: 'cofa', de: 'a_la_cofa', c: po(262, 16.6), g: 82, l: 5.4, an: 5, h: N2, a: N4, estaca: po(266.5, 42), cuerno: p3(264.5, 30, 1) }];
/** Las cortinas: cosen el paso. Cuelgan de un solo hilo, atado a una estaca que está a la vista. Con las manos cuestan tres tirones (y cada tirón se oye), con fuego un suspiro, y cortando el hilo del que cuelgan se vienen abajo. `g`: hacia dónde va el paso. */
export interface Cortina { id: string; x: number; y: number; g: number; an: number; al: number; estaca: P2; cuerno: P3 }
export const CORTINAS: Cortina[] = [
  { id: 'c_reman', x: 166, y: 53, g: -32, an: 4.6, al: 5.4, estaca: [157.4, 60.4], cuerno: [160, 51, 7.4] }, { id: 'c_telar', x: 72.4, y: 147.4, g: 163, an: 4.5, al: 5.2, estaca: [81.6, 148], cuerno: [76.4, 142.6, 1.2] }, { id: 'c_mesa', x: 186, y: 112.5, g: -8, an: 4.4, al: 5.2, estaca: [177.4, 113.8], cuerno: [180.4, 107.6, -4.8] },
  { id: 'c_muelle', x: 107.2, y: 155.4, g: 95, an: 4.4, al: 5.2, estaca: [112.4, 147.6], cuerno: [102.6, 150.6, -10.8] }, { id: 'c_ella', x: 136, y: 156.4, g: -92, an: 4.6, al: 5.4, estaca: [131.8, 165.6], cuerno: [131, 158.4, -14.6] },
];
export const cierra = (q: Cortina, x: number, y: number) => { const a = (q.g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return Math.abs((x - q.x) * c + (y - q.y) * s) <= 0.75 && Math.abs(-(x - q.x) * s + (y - q.y) * c) <= q.an; };

/** Donde duerme ella, a un lado de la cruz. Encima cuelga el ancla. */ export const CAMA: P2 = [143, 120];
// ------------------------------------------------------------------ los hilos
/** Qué hay en la otra punta. `arana`: algo que caza (tiembla seco). `gente`: alguien vivo (respira: sube y baja despacio). `peso`: sostiene (tenso, quieto). `flojo`: nada. */
export type Que = 'arana' | 'gente' | 'peso' | 'flojo';
/** Un hilo: por dónde va, de la punta que uno tiene a mano a la otra. `de`: el id de lo que hay allá (un grupo que espera, un capullo, una piedra, una cortina...). `estaca`: cuántos golpes cuesta cortarlo en la primera punta; `dos`: también se corta en la otra. `cruza`: entre qué puntos del recorrido va a la altura del tobillo. */
export interface Hilo { id: string; que: Que; de: string; L: P3[]; estaca?: number; dos?: boolean; cruza?: [number, number]; /** cuántos tirantes se ven */ r?: number }
/** A ras del piso, de pared a pared de una cornisa, y de ahí para arriba hasta donde esperan. */
const ras = (id: string, que: Que, de: string, g: number, n: number, arriba: P3, mas = 0): Hilo => { const q = AROS.find((e) => e.n === n && g >= e.g[0] && g <= e.g[1])!, h = NIVEL[n]; return { id, que, de, L: [p3(g - mas, q.r[0] + 0.6, h + 0.4), p3(g + mas, q.r[1] - 0.5, h + 0.4), p3(g + mas, q.r[1] + 0.6, h + 4.6), arriba], cruza: [0, 1] }; };
const cuelga = (id: string, que: Que, de: string, estaca: P3, cuerno: P3, b: P3, n = 1, dos = false): Hilo => ({ id, que, de, L: [estaca, cuerno, b], estaca: n, dos });
export const HILOS: Hilo[] = [
  // ---- la boca. El primero no se puede no pisar, y del otro lado no hay una araña: hay alguien
  { id: 'h_primero', que: 'gente', de: 'sade', L: [[25.4, 115.9, 0.35], [24.2, 107.6, 0.35], [27.4, 102.4, 6.6], [39.6, 103.4, 7.4], [39.6, 104.4, 5.6]], cruza: [0, 1] }, cuelga('h_sade', 'gente', 'sade', [34.6, 107.4, 0.5], [36.6, 101.2, 8.4], [39.6, 104.4, 5.6], 3),
  cuelga('h_puente', 'peso', 'puente', [47, 107.9, 0.6], [51.4, 105.4, 7.6], [56.2, 112, 7.2]), { id: 'h_f1', que: 'flojo', de: '', L: [[44.6, 104.6, 3], [45.6, 105.6, 0.4], [47.4, 103, 0.15], [44.8, 101.4, 0.1]] }, { id: 'h_rodeo', que: 'arana', de: 'rodeo', L: [[34.4, 90.6, 0.4], [40.4, 93.2, 0.4], [41.6, 92.6, 4.4], [47.6, 84.4, 7]], cruza: [0, 1] },
  // ---- el borde, y los dos que bajan con uno
  cuelga('h_bote', 'peso', 'bote', [...CAEN[0].estaca, 0.6], CAEN[0].cuerno, [...po(196, 49.4), 1.3], 1, true), cuelga('h_cofa', 'peso', 'cofa', [...CAEN[1].estaca, N2 + 0.6], CAEN[1].cuerno, [...po(262, 18.6), N2 + 1.4], 1, true),
  // ---- el tendedero
  ras('h_ropa1', 'arana', 'ropa1', 238, 0, p3(243, 76, 7.6)), ras('h_ropa2', 'flojo', '', 249, 0, p3(251, 80, 4.9), 1.6), ras('h_ropa3', 'arana', 'ropa2', 272, 0, p3(277, 76, 7.6)), cuelga('h_piedra0', 'peso', 'piedra0', [...po(253.5, 76.6), 0.6], p3(258, 80.6, 8.6), p3(264, 74, 6.4)), cuelga('h_bulto', 'peso', 'bulto', [...po(282, 69.6), 0.6], p3(284.5, 80.4, 8.4), p3(286.4, 77, 5.4)),
  // ---- los que reman
  cuelga('h_bayo', 'gente', 'bayo', [172.8, 41.6, 0.5], [172.6, 32.6, 8.4], [176, 35.4, 5.6], 3), cuelga('h_femi', 'gente', 'femi', [180.4, 37.6, 0.5], [180.6, 30.2, 8.6], [184, 32.6, 5.6], 3), cuelga('h_ayo', 'gente', 'ayo', [196.4, 42, 0.5], [196, 32.8, 8.4], [192, 35.2, 5.6], 3),
  // ---- la segunda cornisa
  ras('h_n1a', 'arana', 'n1a', 301, 1, p3(295, 62, 1.6)), cuelga('h_piedra1', 'peso', 'piedra1', [...po(287.5, 62.4), N1 + 0.6], p3(283, 65.4, 2.2), p3(277, 59, 0.4)), ras('h_n1f', 'flojo', '', 264, 1, p3(262, 66, -1.4), 1.8), ras('h_n1b', 'arana', 'n1b', 232, 1, p3(226, 61, 1.8)), ras('h_n1c', 'arana', 'n1c', 185, 1, p3(181, 62, 1.4)), cuelga('h_escala1', 'peso', 'escala1', [...ESCALAS[0].estaca, N1 + 0.6], p3(173, 66, 2.6), [67.6, 125.2, 0.9]),
  // ---- la cuna: el que respira la mece con el pie
  cuelga('h_kofi', 'gente', 'kofi', [84.4, 167.4, N2 + 0.5], [84.6, 160.4, -3.8], [88.2, 163.2, N2 + 5.4], 3), { id: 'h_pie', que: 'gente', de: 'kofi', L: [[88, 163.4, N2 + 3], [84, 166, N2 + 2.1], [80, 169.6, N2 + 1.9]] },
  // ---- la tercera cornisa
  cuelga('h_escala2', 'peso', 'escala2', [...ESCALAS[1].estaca, N2 + 0.6], p3(170, 51.6, -3.4), [80.8, 126.2, N1 + 0.9]), ras('h_n2a', 'arana', 'n2a', 214, 2, p3(219, 48, -4.4)), ras('h_n2f', 'flojo', '', 241, 2, p3(243, 51.6, -7.6), 2), ras('h_n2b', 'arana', 'n2b', 274, 2, p3(279, 48, -4.4)),
  // ---- la tela grande: entre los que tiemblan hay un camino de flojos
  ...([[287, 41.3, 289.6, 46.2, 'arana'], [290.6, 49, 292.4, 43.8, 'flojo'], [296, 41.2, 297.4, 45.4, 'flojo'], [297.6, 49, 299.6, 44.4, 'arana'], [303, 41.2, 304.6, 45.8, 'arana'], [305.6, 49, 307.4, 44.2, 'flojo'], [311, 41.2, 312.8, 45.2, 'flojo'], [312.4, 49, 314.4, 44.6, 'arana']] as [number, number, number, number, Que][]).map(([g0, r0, g1, r1, que], i): Hilo => ({ id: 'h_tg' + i, que, de: que === 'arana' ? 'tg' + i : '', L: [p3(g1, r1, N2 + 0.3), p3(g0, r0, N2 + 0.3), p3(g0, r0 < 45 ? 38.6 : 52, N2 + 4.8), p3(g0 + (i % 2 ? -4 : 4), r0 < 45 ? 40 : 49.5, -4)], cruza: [0, 1] })),
  ras('h_n2c', 'arana', 'n2c', 327, 2, p3(333, 48, -4.4)),
  // ---- la mesa puesta
  cuelga('h_dele', 'gente', 'dele', [214.6, 105.6, N2 + 0.5], [214.4, 98.2, -3.6], [218.4, 101.6, N2 + 5.6], 3),
  // ---- la cuarta cornisa: el ancla cuelga encima de ella
  ras('h_n3a', 'arana', 'n3a', 334, 3, p3(328, 34, -10.4)), ras('h_n3f', 'flojo', '', 316, 3, p3(314, 37.6, -13.6), 2.4), ras('h_n3b', 'arana', 'n3b', 288, 3, p3(282, 34, -10.4)), cuelga('h_ancla', 'peso', 'ancla', [...po(236, 34.6), N3 + 0.6], p3(238, 23, -6), [...CAMA, -14]), ras('h_n3c', 'arana', 'n3c', 196, 3, p3(190, 34, -10.4)), cuelga('h_escala3', 'peso', 'escala3', [...ESCALAS[2].estaca, N3 + 0.6], p3(164, 37.6, -9.4), [94.6, 125.4, N2 + 0.9]),
  // ---- el muelle de seda: dos estacas mueven a todo el pueblo
  cuelga('h_ngozi', 'gente', 'ngozi', [101.4, 174.8, N3 + 0.5], [103, 167.4, -9.8], [99, 171.6, N3 + 5.6], 3), cuelga('h_pueblo1', 'peso', 'pueblo1', [121.6, 169.9, N3 + 0.6], [118.6, 167, -9], [113, 177, -9.4], 1), cuelga('h_pueblo2', 'peso', 'pueblo2', [134.4, 181, N3 + 0.6], [132.4, 173, -9], [123, 181, -9.4], 1),
  // ---- las cortinas, cada una de su estaca
  ...CORTINAS.map((q): Hilo => cuelga('h_' + q.id, 'peso', q.id, [q.estaca[0], q.estaca[1], q.cuerno[2] < -14 ? -19 : q.cuerno[2] - 6.6], q.cuerno, [q.x, q.y, q.cuerno[2] - 2])),
];
/** Las telas: lo que el fuego limpia en tres segundos, con todo lo que tenga adentro. */
export interface Tela { id: string; x: number; y: number; r: number; n: number }
export const TELAS: Tela[] = [{ id: 't_reman', x: 184, y: 36, r: 13, n: 0 }, { id: 't_telar', x: 47, y: 148, r: 9, n: 1 }, { id: 't_cuna', x: 80, y: 168.4, r: 10.5, n: 2 }, { id: 't_mesa', x: 213, y: 105.4, r: 10, n: 2 }, { id: 't_muelle', x: 110, y: 175, r: 13, n: 3 }, { id: 't_rodeo', x: 48, y: 84, r: 7.5, n: 0 }, { id: 't_ropa', x: po(262, 76)[0], y: po(262, 76)[1], r: 8, n: 0 }];
/** Los faroles de los marineros, todavía prendidos: el que se vuelca prende lo que tenga al lado. */
export const FAROLES: { id: string; x: number; y: number }[] = [{ id: 'f_reman', x: 173.6, y: 45.6 }, { id: 'f_telar', x: 41.4, y: 151.6 }, { id: 'f_cuna', x: 71, y: 166.4 }, { id: 'f_mesa', x: 205.6, y: 106.6 }, { id: 'f_muelle', x: 100.6, y: 180.4 }, { id: 'f_rodeo', x: 42.2, y: 88.6 }, { id: 'f_ropa', x: po(254, 71)[0], y: po(254, 71)[1] }];
/** La gente de Oyá: siete, como los cabos del barco. Cada uno cuelga de un hilo que respira, y lo que sueña lo hace, en la otra punta, alguien de seda. */
export const GENTE: { id: string; x: number; y: number; h: number; n: number; llama: string }[] = [{ id: 'sade', x: 39.6, y: 104.4, h: 3.5, n: 0, llama: '' }, { id: 'bayo', x: 176, y: 35.4, h: 3.5, n: 0, llama: 'reman1' }, { id: 'femi', x: 184, y: 32.6, h: 3.5, n: 0, llama: 'reman2' }, { id: 'ayo', x: 192, y: 35.2, h: 3.5, n: 0, llama: 'reman3' }, { id: 'kofi', x: 88.2, y: 163.2, h: 3.4, n: 2, llama: 'crias' }, { id: 'dele', x: 218.4, y: 101.6, h: 3.5, n: 2, llama: 'mesa' }, { id: 'ngozi', x: 99, y: 171.6, h: 3.5, n: 3, llama: 'pueblo' }];
/** Las que te están tejiendo: un bulto, una de tu altura, una con tu arma y tu manera de pararte. La cuarta está con ella. `m`: hacia dónde da la pared. */
export const FIGURAS: { id: string; x: number; y: number; n: number; paso: 1 | 2 | 3; m: number }[] = [{ id: 'fig1', x: 44.6, y: 118.2, n: 0, paso: 1, m: -2.2 }, { id: 'fig2', x: 60.2, y: 104.6, n: 0, paso: 2, m: 0.25 }, { id: 'fig3', x: po(229, 47.6)[0], y: po(229, 47.6)[1], n: 2, paso: 3, m: 0.85 }];
const de = (q: P2) => ({ x: q[0], y: q[1] });
/** Lo que pesa: qué cae y dónde. */
export const PESOS: { id: string; x: number; y: number; h: number; a: number; r: number }[] = [{ id: 'piedra0', ...de(po(264, 74)), h: 4.2, a: N0, r: 4.4 }, { id: 'piedra1', ...de(po(277, 59)), h: -1.8, a: N1, r: 4.4 }, { id: 'bulto', ...de(po(286.4, 77)), h: 3.4, a: N0, r: 1.6 }, { id: 'ancla', ...de(CAMA), h: -16.4, a: N4, r: 4.6 }];
/** Las cuatro clavijas de su sala: cada una tira de una parte de la figura. */ export const CLAVIJAS: { id: string; x: number; y: number; que: 'arma' | 'otra' | 'piernas' | 'cabeza' }[] = [{ id: 'k_arma', ...de(po(34, 14.8)), que: 'arma' }, { id: 'k_otra', ...de(po(150, 15.2)), que: 'otra' }, { id: 'k_piernas', ...de(po(206, 15)), que: 'piernas' }, { id: 'k_cabeza', ...de(po(324, 15.4)), que: 'cabeza' }];
/** Tunde, y desde dónde mueve ella los hilos: en la cruz de su tela, justo encima de la figura. */ export const TUNDE: P3 = [...po(282, 23.6), -18.6], TRONO: P3 = [CX - 1, CY - 3, N4 + 8.4];

// ------------------------------------------------------------------ los sitios, y lo que siempre se une
export const SITIOS: Record<string, P2> = { S: [36, 112], R: po(207, 67.6), V: po(262, 73.4), A: [184, 44], n: po(300, 59), m: po(240, 59), B: [48, 154], C: [78, 173], L: po(196, 45), F: po(229, 44.4), G: po(301, 45), D: [211, 113], K: [186, 156], q: po(300, 31.4), E: [116, 183], Z: [136, 162], J: [CX, CY], k: [44, 79.6], a: [184.5, 84.8], o: [63.6, 169.8], t: po(180, 59), u: po(165, 45), w: po(160, 31) };
export const BOCA: P2 = [9, 112];
/** Desde acá se reparte por dónde se camina: una celda firme de cada pedazo entre cortinas. */ export const FIRMES: P2[] = [[20, 111], [36, 112], [60, 110], po(240, 73), [184, 46], po(290, 57.5), po(200, 57.5), [48, 155], [78, 174], po(200, 46.4), po(325, 45.6), [209, 115], [186, 156], po(330, 31), po(200, 30.6), [116, 184], [136, 163], [134, 128]].map((q) => [q[0], q[1]] as P2);
/** Lo que se tiene que poder caminar con cualquier semilla: [de, a, con las cortinas abiertas]. */
export const UNEN: [P2, P2, string][] = [[[20, 111], [60, 92], 'la boca y el rodeo'], [po(200, 74), po(290, 74), 'la primera cornisa'], [po(290, 74), [184, 44], 'la cornisa y los que reman'], [[184, 46], po(300, 59), 'la bajada a la segunda'], [po(300, 59), po(162, 59), 'la segunda cornisa'], [po(162, 59), [48, 155], 'la segunda y el telar'], [[48, 155], [78, 173], 'la bajada a la cuna'], [[78, 173], po(200, 45), 'la cuna y la tercera'], [po(200, 45), po(280, 45), 'la tercera cornisa'], [po(280, 45), po(325, 45), 'la tela grande'], [po(325, 45), [211, 114], 'la tercera y la mesa'], [[211, 114], po(340, 31), 'la bajada a la cuarta'], [po(340, 31), po(145, 31), 'la cuarta cornisa'], [po(145, 31), [116, 183], 'la cuarta y el muelle de seda'], [[116, 183], [134, 126], 'la bajada a ella'], [[184, 139], [186, 156], 'el mástil']];

// ------------------------------------------------------------------ las cuentas
const TAU = Math.PI * 2, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), h2 = (x: number, y: number, s: number) => { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ru = (x: number, y: number, s: number) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v; };
/** Por dónde va un punto encima de una línea: [distancia, altura, cuánto de largo (0 a 1)]. */
export function sobreLinea(L: P3[], x: number, y: number): [number, number, number] { let me = 1e9, h = 0, f = 0, la = 0; const S: number[] = []; for (let k = 0; k + 1 < L.length; k++) { S.push(la); la += Math.hypot(L[k + 1][0] - L[k][0], L[k + 1][1] - L[k][1]); } for (let k = 0; k + 1 < L.length; k++) { const a = L[k], b = L[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, q = lim(0, 1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2), d = Math.hypot(x - a[0] - dx * q, y - a[1] - dy * q); if (d < me) { me = d; h = a[2] + (b[2] - a[2]) * q; f = (S[k] + Math.sqrt(l2) * q) / (la || 1); } } return [me, h, f]; }
/** ¿Está encima de lo que cuelga? */ export const encima = (q: Cae, x: number, y: number, mas = 0) => { const a = (q.g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), u = (x - q.c[0]) * c + (y - q.c[1]) * s, v = -(x - q.c[0]) * s + (y - q.c[1]) * c; return Math.abs(u) <= q.l / 2 + mas && Math.abs(v) <= q.an / 2 + mas; };
const NADA = 0, PISO = 1, VANO = 3, TALUD = 5 /* (los números de celda de mapas/plano.ts) */;
export interface Nido { /** qué es cada celda (los números de mapas/plano.ts) */ cel: Uint8Array; /** la altura de la roca */ alto: Float32Array; mat: Uint8Array; /** qué radio de seda pasa (1 + índice; los que cuelgan, 100 + índice) */ seda: Uint8Array; /** su altura ahí, y cuánto cede */ sedaH: Float32Array; cede: Float32Array; /** qué escala (1 + índice) y su altura */ esc: Uint8Array; escH: Float32Array }
/** La cueva entera, celda por celda. Los bordes cambian un poco con la semilla; las alturas y lo que se toca, no. */
export function nido(semilla = 4242): Nido {
  const N = W * H, cel = new Uint8Array(N), alto = new Float32Array(N), mat = new Uint8Array(N), seda = new Uint8Array(N), sedaH = new Float32Array(N).fill(-99), cede = new Float32Array(N), esc = new Uint8Array(N), escH = new Float32Array(N).fill(-99), s0 = semilla % 9973, mord = (x: number, y: number, k: number) => (ru(x * 0.21 + 7, y * 0.21, s0) * 0.62 + ru(x * 0.52, y * 0.52 + 3, s0 + 1) * 0.38 - 0.5) * k;
  const caja = (x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, o: number) => void) => { for (let y = Math.max(3, Math.floor(y0)); y <= Math.min(H - 4, y1); y++) for (let x = Math.max(3, Math.floor(x0)); x <= Math.min(W - 4, x1); x++) f(x, y, y * W + x); }, pon = (o: number, h: number, m: number) => { cel[o] = PISO; alto[o] = h; mat[o] = m; };
  // el hoyo: redondo donde hay cornisas, y más corto hacia la cámara
  caja(0, 0, W, H, (x, y, o) => { const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy), g = ((Math.atan2(dy, dx) * 360) / TAU + 360) % 360, b = g > 168 && g < 300 ? 1 : lim(0, 1, 1 - Math.min(Math.abs(g - 168), Math.abs(g - 300), Math.abs(g + 60)) / 26), R0 = 52 + 15 * b; if (r < R0 + mord(x, y, 4)) { cel[o] = VANO; alto[o] = N4; } });
  // las cornisas, y entre una y otra, el derrumbe de piedra que se ve y no se baja
  for (const q of AROS) caja(CX - 84, CY - 84, CX + 84, CY + 84, (x, y, o) => { const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy), g = ((Math.atan2(dy, dx) * 360) / TAU + 360) % 360, w = mord(x, y, 2.2), p = (Math.min(g - q.g[0], q.g[1] - g) * Math.PI * r) / 180; if (p < w) return; if (r >= q.r[0] + w * 0.7 && r <= q.r[1] + w) pon(o, NIVEL[q.n], q.n === 3 ? HUESO : q.n % 2 ? TIERRA : PIEDRA); });
  const AR = (n: number, g: number) => AROS.some((q) => q.n === n && g > q.g[0] - 1 && g < q.g[1] + 1); caja(CX - 84, CY - 84, CX + 84, CY + 84, (x, y, o) => { if (cel[o] === PISO) return; const dx = x + 0.5 - CX, dy = y + 0.5 - CY, r = Math.hypot(dx, dy), g = ((Math.atan2(dy, dx) * 360) / TAU + 360) % 360; for (let n = 0; n < 4; n++) { const a = n < 3 ? AROS.find((q) => q.n === n + 1)!.r[1] : 21.4, b = AROS.find((q) => q.n === n)!.r[0]; if (r < a - 1.2 || r > b + 1.2 || !AR(n, g) || (n < 3 && !AR(n + 1, g))) continue; if (n === 1 && g > 285 && g < 317) continue; const f = lim(0, 1, (r - a) / (b - a)); cel[o] = TALUD; alto[o] = NIVEL[n + 1] + (NIVEL[n] - NIVEL[n + 1]) * (f * f * (3 - 2 * f)) + mord(x, y, 1.6); mat[o] = PIEDRA; } });
  for (const t of TRAZOS) {
    const m = (t as any).m ?? PIEDRA;
    if ('o' in t) { const [x, y, a, b, h] = t.o; caja(x - a - 2, y - b - 2, x + a + 2, y + b + 2, (u, v, o) => { const r = Math.hypot((u + 0.5 - x) / a, (v + 0.5 - y) / b); if (r <= 1 + mord(u, v, 1.9) / Math.min(a, b)) pon(o, h, m); }); }
    else if ('v' in t) { const an = t.an / 2, X = t.v.map((q) => q[0]), Y = t.v.map((q) => q[1]); caja(Math.min(...X) - an - 2, Math.min(...Y) - an - 2, Math.max(...X) + an + 2, Math.max(...Y) + an + 2, (u, v, o) => { const [d, h] = sobreLinea(t.v, u + 0.5, v + 0.5); if (d <= an + mord(u, v, 1.1)) pon(o, h, m); }); }
    else if ('h' in t) { const an = t.an / 2, L = t.h.map((q): P3 => [q[0], q[1], 0]), X = L.map((q) => q[0]), Y = L.map((q) => q[1]); caja(Math.min(...X) - an - 2, Math.min(...Y) - an - 2, Math.max(...X) + an + 2, Math.max(...Y) + an + 2, (u, v, o) => { if (sobreLinea(L, u + 0.5, v + 0.5)[0] <= an + mord(u, v, 0.9)) { cel[o] = VANO; } }); }
    else { const [x, y, r] = t.x; caja(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (u, v, o) => { if (Math.hypot(u + 0.5 - x, v + 0.5 - y) <= r) cel[o] = NADA; }); }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (cel[o] === PISO) alto[o] += (ru(x * 0.17, y * 0.17, s0 + 5) - 0.5) * 0.24; }
  // la seda: los radios, lo que cuelga, y las escalas con sus dos puntas apoyadas
  TENDIDOS.forEach((t, k) => { const a = t.an / 2, X = t.L.map((q) => q[0]), Y = t.L.map((q) => q[1]); for (const q of [t.L[0], t.L[t.L.length - 1]]) { if (CAEN.some((e) => e.de === t.id) && q !== t.L[0]) continue; caja(q[0] - a - 2, q[1] - a - 2, q[0] + a + 2, q[1] + a + 2, (u, v, o) => { const d = Math.hypot(u + 0.5 - q[0], v + 0.5 - q[1]); if (d < a + 1.2 && (cel[o] === PISO ? Math.abs(alto[o] - q[2]) < 1.6 : d < a + 0.4)) { cel[o] = PISO; alto[o] = q[2] + 0.05; } }); }
    caja(Math.min(...X) - a - 1, Math.min(...Y) - a - 1, Math.max(...X) + a + 1, Math.max(...Y) + a + 1, (u, v, o) => { const [d, h, f] = sobreLinea(t.L, u + 0.5, v + 0.5); if (d > a || (cel[o] === PISO && Math.abs(alto[o] - h) < 1)) return; seda[o] = k + 1; cede[o] = t.cede * Math.sin(Math.PI * lim(0, 1, f)); sedaH[o] = h - cede[o] * 0.5; if (!t.alto && cel[o] !== VANO) { cel[o] = VANO; } }); });
  CAEN.forEach((q, k) => caja(q.c[0] - q.l, q.c[1] - q.l, q.c[0] + q.l, q.c[1] + q.l, (u, v, o) => { if (encima(q, u + 0.5, v + 0.5)) { seda[o] = 100 + k; sedaH[o] = q.h; cede[o] = 0; } }));
  ESCALAS.forEach((q, k) => { const a = q.an / 2, [p, b] = q.L; for (const e of q.L) caja(e[0] - 3, e[1] - 3, e[0] + 3, e[1] + 3, (u, v, o) => { const d = Math.hypot(u + 0.5 - e[0], v + 0.5 - e[1]); if (d < 2.1) { cel[o] = PISO; alto[o] = e[2] + 0.04; } }); caja(Math.min(p[0], b[0]) - 3, Math.min(p[1], b[1]) - 3, Math.max(p[0], b[0]) + 3, Math.max(p[1], b[1]) + 3, (u, v, o) => { const [d, h, f] = sobreLinea(q.L, u + 0.5, v + 0.5); if (d <= a && f > 0.02 && f < 0.98) { esc[o] = k + 1; escH[o] = h; } }); });
  return { cel, alto, mat, seda, sedaH, cede, esc, escH };
}
/** Lo que está abierto ahora: las escalas sueltas, los puentes caídos, lo que todavía cuelga, y de qué radios altos va a la altura el héroe. */
export interface Estado { escalas: boolean[]; tendidos: boolean[]; cuelgan: boolean[]; arriba: boolean[] }
export const deEntrada = (): Estado => ({ escalas: ESCALAS.map(() => false), tendidos: TENDIDOS.map((t) => !t.alzado), cuelgan: CAEN.map(() => true), arriba: TENDIDOS.map(() => false) });
/** El radio alto que pasa por una celda (o -1). Lo que cuelga es la punta del suyo. */ export const radioDe = (c: Nido, i: number): number => { const k = c.seda[i]; return k >= 100 ? TENDIDOS.findIndex((t) => t.id === CAEN[k - 100].de) : k - 1; };
/** ¿Se pisa la seda en esa celda, así como están las cosas? */ export const hayS = (c: Nido, i: number, e: Estado): boolean => { const k = c.seda[i]; if (!k) return false; const t = radioDe(c, i); return (k < 100 ? e.tendidos[t] : e.cuelgan[k - 100]) && (!TENDIDOS[t].alto || e.arriba[t]); };
/** ¿Hay dónde poner el pie? */ export const pisa = (c: Nido, i: number, e: Estado): boolean => c.cel[i] === PISO || hayS(c, i, e) || (c.esc[i] > 0 && e.escalas[c.esc[i] - 1]);
/** A qué altura. */ export const altoDe = (c: Nido, i: number, e: Estado, alto: ArrayLike<number> = c.alto): number => (c.esc[i] && e.escalas[c.esc[i] - 1] ? c.escH[i] : hayS(c, i, e) ? c.sedaH[i] : alto[i]);
