import { ACCIONES_EXTRA, pose, K, actuar, TAU, type Pose, type ArmaPose, type ManoPose, type Porte } from '../figura';

/**
 * Los oficios de la gente de los pueblos (pueblo vivo, 1 dic 2026). Cada uno es un bucle que sale del reposo y vuelve a él
 * (el primer cuadro y el último se pegan con `quieto`), así el juego puede pasar del trabajo a mirar al héroe sin salto.
 * Va en esta carpeta (y no junto a figura.ts) para no mover la huella del pintor: tocar un oficio no repinta a ningún héroe.
 * Se registran en `ACCIONES_EXTRA` (figura.ts) con el nombre de la acción, `of_<oficio>`, que es como se hornean.
 *
 * - forjar: el herrero levanta el martillo por encima de la cabeza y lo descarga sobre el yunque, rebota y mira la pieza
 *   (con un arma de una mano, la izquierda sujeta la pieza con las tenazas y la derecha pega más corto y seguido);
 * - leer: alza el libro, baja la cabeza, sigue los renglones y pasa la hoja (con la derecha libre; si lleva vara, levanta la
 *   vista y vuelve);
 * - rezar: el libro (o la mano) contra el pecho, la cabeza gacha, una reverencia lenta y la mirada que sube;
 * - remover: inclinada sobre la olla, las dos manos (o la vara) dan vueltas lentas, se endereza y se seca la frente;
 * - orbe: alza la esfera a la altura de los ojos y la otra mano pasa por encima en círculos;
 * - vigilar: el peso de una pierna a la otra, la mirada que barre de lado a lado y el arma que se alza para mirarle el filo;
 * - cantar: la cabeza arriba, el pecho que se llena y la mano libre que se abre con la frase;
 * - azotar: el penitente echa el mangual por encima del hombro contra su espalda, se encoge y vuelve a tomar aire.
 */
const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const clonar = (p: Pose): Pose => JSON.parse(JSON.stringify(p)) as Pose;
/** El reposo de siempre en el tiempo u del bucle (respira debajo, a su ritmo de 4 cuadros). */
const reposo = (u: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte, vueltas = 2) => pose('quieto', ((u * vueltas) % 1) * 4, arma, undefined, mano, porte);
/** Cuánto pesa el oficio sobre el reposo en el borde del bucle (0 en u = 0 y u = 1): para que empalme con `quieto`. */
const borde = (u: number, a = 0.1) => suave(Math.min(u, 1 - u) / a);
function mezclar(p: Pose, a: Pose, b: Pose, w: number) {
  const A = a as unknown as Record<string, unknown>, B = b as unknown as Record<string, unknown>, P = p as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k], y = B[k];
    if (typeof x === 'number' && typeof y === 'number') P[k] = x + (y - x) * w;
    else if (Array.isArray(x) && Array.isArray(y) && x.every((q) => typeof q === 'number')) { const n = Math.max(x.length, y.length); P[k] = Array.from({ length: n }, (_, i) => { const q = (x[i] ?? y[i]) as number, r = (y[i] ?? x[i]) as number; return q + (r - q) * w; }); }
    else P[k] = w >= 0.5 ? (y ?? x) : (x ?? y);
  }
}
const vaciar = (p: Pose) => { for (const k of Object.keys(p)) delete (p as unknown as Record<string, unknown>)[k]; };
const poner = (p: Pose, q: Pose) => { vaciar(p); Object.assign(p, q); };

/** Cuadros de cada oficio (todos a unos 8 a 10 por segundo en el juego). El golpe del herrero cae en `GOLPE_FORJA`. */
export const CUADROS_OFICIO = { of_forjar: 12, of_leer: 16, of_rezar: 16, of_remover: 12, of_orbe: 16, of_vigilar: 16, of_cantar: 16, of_azotar: 12 } as const;
export const GOLPE_FORJA = 7;
export const GOLPE_AZOTE = 6;

// ------------------------------------------------------------------ forjar
function forjar(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_forjar, u = f / N, g = GOLPE_FORJA / N;
  const base = reposo(u, arma, mano, porte, 1);
  const t = clonar(base);
  if (arma === 'dos') {
    // el martillo grande a dos manos: la izquierda abajo en el mango, la derecha la guía
    t.agarreI = 7; t.pegaI = 1; delete t.armaRel;
    actuar(t, [
      K(0, { bajar: 3, torso: 14, ladeo: 0, giroTorso: 6, giroCadera: 2, lateral: 0, manoD: [13, 2, 31], armaD: [112, -6], cabeza: 14, giroCabeza: -4, respira: 0.2 }, true),
      K(0.22, { bajar: 2.4, torso: 6, giroTorso: 10, lateral: 0.3, manoD: [10, 4, 40], armaD: [40, -10], cabeza: 4, giroCabeza: -6, respira: 0.7 }),
      K(0.42, { bajar: 2.6, torso: -6, ladeo: 2, giroTorso: 14, giroCadera: 5, lateral: 0.6, manoD: [4, 6, 55], armaD: [-34, -12], cabeza: -2, giroCabeza: -8, respira: 1 }, true),
      K(g, { bajar: 4.4, torso: 20, ladeo: -1, giroTorso: 2, giroCadera: -2, lateral: -0.2, manoD: [15, 1.5, 29], armaD: [116, -4], cabeza: 16, giroCabeza: -2, respira: 0.1 }, true),
      K(g + 0.09, { bajar: 3.6, torso: 15, manoD: [14, 2, 33], armaD: [98, -5], cabeza: 13 }),
      K(0.86, { bajar: 3.2, torso: 15, giroTorso: 5, manoD: [13, 2, 31], armaD: [114, -6], cabeza: 15, giroCabeza: 6, respira: 0.3 }),
    ], u, { lagCab: 0.03, lagArma: 0.02, capa: 0.9 });
  } else {
    // a una mano: la izquierda sujeta la pieza con las tenazas sobre el yunque y la derecha golpea más corto
    delete t.armaRel;
    actuar(t, [
      K(0, { bajar: 2.6, torso: 12, giroTorso: 4, lateral: 0, manoD: [12, 4, 34], armaD: [104, 8], manoI: [16, -3, 31], cabeza: 15, giroCabeza: -2, respira: 0.2 }, true),
      K(0.3, { bajar: 2.4, torso: 8, giroTorso: 10, lateral: 0.3, manoD: [8, 7, 47], armaD: [10, 10], manoI: [16, -3, 31], cabeza: 12, respira: 0.8 }),
      K(0.48, { bajar: 2.2, torso: 4, giroTorso: 14, manoD: [5, 8, 53], armaD: [-28, 12], manoI: [16, -3, 31.5], cabeza: 10 }, true),
      K(g, { bajar: 3.4, torso: 15, giroTorso: 0, manoD: [14, 3, 33], armaD: [112, 6], manoI: [16, -3, 30.5], cabeza: 16 }, true),
      K(g + 0.1, { bajar: 3, torso: 13, manoD: [13, 3.5, 37], armaD: [80, 8], manoI: [16.5, -3, 31], cabeza: 15 }),
      K(0.86, { bajar: 2.8, torso: 12, giroTorso: 6, manoD: [12, 4, 34], armaD: [104, 8], manoI: [17, -2, 31], cabeza: 14, giroCabeza: 5 }),
    ], u, { lagCab: 0.03, capa: 0.9 });
  }
  poner(p, t);
}

// ------------------------------------------------------------------ leer
function leer(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_leer, u = f / N, w = borde(u, 0.12);
  const base = reposo(u, arma, mano, porte, 2);
  const t = clonar(base);
  // el libro delante del pecho, abierto hacia la cara; la cabeza baja hasta él y sigue los renglones
  delete t.codoI;
  const lee = Math.min(1, Math.max(0, (0.66 - u) / 0.08)) + Math.max(0, Math.min(1, (u - 0.9) / 0.08));
  const renglon = Math.sin(u * TAU * 5);
  t.manoI = [12.5, -1.5 + 0.4 * renglon, 39.5 - 0.6 * (1 - lee)];
  t.codoI = [-0.5, -0.8, -0.5];
  t.torso = (base.torso ?? 2) + 5; t.bajar = (base.bajar ?? 1) + 0.4;
  t.cabeza = 20 * lee - 6 * (1 - lee); t.giroCabeza = 7 * renglon * lee + (1 - lee) * (-24 * Math.sin((u - 0.66) / 0.24 * Math.PI));
  t.ladeoCabeza = 4 * lee;
  if (arma === 'nada') {
    // la derecha pasa la hoja: sube al canto derecho del libro, la lleva a la izquierda y vuelve
    const pasa = u > 0.7 && u < 0.9 ? (u - 0.7) / 0.2 : -1;
    delete t.armaRel;
    if (pasa >= 0) t.manoD = [13.5 + 1.5 * Math.sin(pasa * Math.PI), 2.5 - 5.5 * suave(pasa), 41 + 2.5 * Math.sin(pasa * Math.PI)];
    else t.manoD = [11.5, 3.5 + 0.6 * renglon, 37.5];
    t.codoD = [-0.5, 0.8, -0.5];
  }
  mezclar(p, base, t, w);
}

// ------------------------------------------------------------------ rezar
function rezar(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_rezar, u = f / N, w = borde(u, 0.14);
  const base = reposo(u, arma, mano, porte, 2);
  const t = clonar(base);
  // reverencia lenta (baja en el primer tercio, se queda, sube) y al final la mirada al cielo
  const rev = suave(u / 0.3) * (1 - suave((u - 0.62) / 0.2));
  const cielo = suave((u - 0.72) / 0.12) * (1 - suave((u - 0.9) / 0.08));
  t.torso = (base.torso ?? 2) + 12 * rev - 4 * cielo; t.bajar = (base.bajar ?? 1) + 1.4 * rev;
  t.cabeza = 24 * rev - 16 * cielo + 6 * (1 - rev - cielo); t.giroCabeza = 0; t.ladeoCabeza = 3 * rev;
  t.respira = 0.4 + 0.5 * Math.sin(u * TAU * 2);
  delete t.codoI;
  // el libro (o la mano) contra el pecho
  t.manoI = [7.5, -1, 41 - 1.5 * rev]; t.codoI = [-0.4, -1, -0.6];
  if (arma === 'nada') { delete t.armaRel; t.manoD = [8, 1.2, 41.5 - 1.5 * rev]; t.codoD = [-0.4, 1, -0.6]; }
  mezclar(p, base, t, w);
}

// ------------------------------------------------------------------ remover
function remover(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_remover, u = f / N, w = borde(u, 0.12);
  const base = reposo(u, arma, mano, porte, 1);
  const t = clonar(base);
  const a = u * TAU * 2, cx = Math.cos(a), cy = Math.sin(a);
  // inclinada sobre la olla, la cadera atrás; las manos juntas dan dos vueltas por bucle
  t.torso = 18 + 2 * cy; t.bajar = 2.6; t.avanza = -0.6; t.giroTorso = 4 * cx; t.lateral = 0.3 * cx;
  t.cabeza = 16; t.giroCabeza = -3 * cx; t.respira = 0.3 + 0.2 * cy;
  delete t.armaRel; delete t.codoI;
  if (arma === 'baculo') {
    // la vara de punta en la olla: la derecha arriba en el palo, la izquierda más abajo, dan vueltas
    t.manoD = [11 + 2.2 * cx, 2.5 + 2.2 * cy, 38]; t.vara = [38 + 4 * cx, -6 + 4 * cy];
    t.manoI = [13.5 + 3 * cx, -1 + 3 * cy, 30]; t.codoI = [-0.3, -1, -0.4];
  } else {
    t.manoD = [14.5 + 2.6 * cx, 1.2 + 2.6 * cy, 29.5]; t.manoI = [14.5 + 2.6 * cx, -1.2 + 2.6 * cy, 29.8];
    t.codoD = [-0.4, 1, -0.3]; t.codoI = [-0.4, -1, -0.3];
  }
  mezclar(p, base, t, w);
}

// ------------------------------------------------------------------ orbe
function orbe(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_orbe, u = f / N, w = borde(u, 0.14);
  const base = reposo(u, arma, mano, porte, 2);
  const t = clonar(base);
  const a = u * TAU * 1.5;
  delete t.codoI;
  // la esfera sube a la altura de los ojos; la derecha la rodea despacio, sin tocarla
  t.manoI = [13, -2.5, 46 + 0.8 * Math.sin(u * TAU)]; t.codoI = [-0.6, -0.8, -0.4];
  t.torso = 1; t.cabeza = 6 + 2 * Math.sin(a); t.giroCabeza = -6; t.ladeoCabeza = -5;
  t.respira = 0.5 + 0.4 * Math.sin(u * TAU * 2);
  if (arma === 'nada') { delete t.armaRel; t.manoD = [14 + 2.5 * Math.cos(a), 2.5 + 3 * Math.sin(a), 51 + 2 * Math.sin(a * 2)]; t.codoD = [-0.4, 1, -0.2]; }
  mezclar(p, base, t, w);
}

// ------------------------------------------------------------------ vigilar
function vigilar(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_vigilar, u = f / N;
  const base = reposo(u, arma, mano, porte, 2);
  const t = clonar(base);
  // el peso pasa a la otra pierna y vuelve (una vez por bucle)
  const peso = Math.sin(u * TAU);
  t.lateral = (base.lateral ?? 0) * Math.cos(u * TAU) - 0.9 * peso; t.ladeoCadera = (base.ladeoCadera ?? 0) * Math.cos(u * TAU) - 2.4 * peso;
  t.ladeo = (base.ladeo ?? 0) + 1.6 * peso;
  // la mirada barre: a un lado, se queda, al otro, se queda, al frente
  const mira = u < 0.12 ? 0 : u < 0.3 ? -suave((u - 0.12) / 0.18) : u < 0.42 ? -1 : u < 0.62 ? -1 + 2 * suave((u - 0.42) / 0.2) : u < 0.74 ? 1 : 1 - suave((u - 0.74) / 0.18);
  t.giroCabeza = 38 * mira; t.giroTorso = (base.giroTorso ?? 0) + 8 * mira; t.cabeza = (base.cabeza ?? 0) + 2 * Math.abs(mira);
  // en el medio alza el arma y le mira el filo (o se acomoda el escudo)
  const filo = suave((u - 0.44) / 0.1) * (1 - suave((u - 0.62) / 0.1));
  if (filo > 0 && (arma === 'una' || arma === 'dos')) {
    const q = clonar(t);
    delete q.armaRel;
    q.manoD = [11, 4.5, 41]; q.armaD = [12, 8]; q.codoD = [-0.4, 1, -0.6]; q.giroCabeza = 16; q.cabeza = 6;
    if (arma === 'dos') { q.agarreI = 7; q.pegaI = 1; }
    mezclar(t, clonar(t), q, filo);
  }
  poner(p, t);
}

// ------------------------------------------------------------------ cantar
function cantar(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_cantar, u = f / N, w = borde(u, 0.12);
  const base = reposo(u, arma, mano, porte, 2);
  const t = clonar(base);
  // dos frases: toma aire, sostiene la nota con la cabeza arriba y la mano libre se abre hacia afuera
  const frase = Math.sin(u * TAU * 2 - 0.6), alta = 0.5 + 0.5 * frase;
  t.respira = 0.3 + 0.7 * alta; t.hombros = [0.4 + 0.6 * alta, 0.4 + 0.6 * alta];
  t.cabeza = -14 - 6 * alta; t.giroCabeza = -6 + 6 * Math.sin(u * TAU); t.ladeoCabeza = 4 * Math.sin(u * TAU);
  t.torso = -1 - 2 * alta;
  delete t.codoI;
  t.hombroI = [26 + 14 * alta, 26 + 10 * alta, 34 - 8 * alta, -10];
  mezclar(p, base, t, w);
}

// ------------------------------------------------------------------ azotar
function azotar(p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) {
  const N = CUADROS_OFICIO.of_azotar, u = f / N, g = GOLPE_AZOTE / N;
  const base = reposo(u, arma, mano, porte, 1);
  const t = clonar(base);
  delete t.armaRel;
  // (el cuerpo del penitente va encorvado: las manos más bajas que en un cuerpo derecho, si no los brazos se abren en cruz)
  actuar(t, [
    K(0, { bajar: 2.2, torso: 10, ladeo: 0, giroTorso: 0, manoD: [9, 6, 24], armaD: [160, 8], cabeza: 16, respira: 0.2 }, true),
    K(0.3, { bajar: 2, torso: 8, ladeo: -2, giroTorso: -12, manoD: [9, 8, 34], armaD: [60, 30], cabeza: 14, respira: 0.9 }),
    K(g - 0.06, { bajar: 2, torso: 6, ladeo: -3, giroTorso: -16, manoD: [6, 6, 42], armaD: [-40, 20], cabeza: 12 }),
    K(g, { bajar: 3.2, torso: 20, ladeo: 3, giroTorso: 8, manoD: [4, 4, 40], armaD: [-150, 10], cabeza: 24, respira: 0.1 }, true),
    K(g + 0.14, { bajar: 2.8, torso: 16, ladeo: 2, giroTorso: 4, manoD: [7, 6, 34], armaD: [-110, 20], cabeza: 20 }),
    K(0.88, { bajar: 2.3, torso: 11, ladeo: 0, giroTorso: 0, manoD: [9, 6, 25], armaD: [160, 8], cabeza: 16, respira: 0.4 }),
  ], u, { lagCab: 0.04, capa: 0.9 });
  poner(p, t);
}

const REG: [keyof typeof CUADROS_OFICIO, (p: Pose, f: number, arma: ArmaPose, mano?: ManoPose, porte?: Porte) => void][] = [
  ['of_forjar', forjar], ['of_leer', leer], ['of_rezar', rezar], ['of_remover', remover], ['of_orbe', orbe], ['of_vigilar', vigilar], ['of_cantar', cantar], ['of_azotar', azotar],
];
for (const [id, fn] of REG) ACCIONES_EXTRA[id] = { cuadros: CUADROS_OFICIO[id], pose: fn };
