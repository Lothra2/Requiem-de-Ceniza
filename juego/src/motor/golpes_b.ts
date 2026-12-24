// Los golpes y los conjuros del héroe al vuelo (23 dic 2026). Rick: "las animaciones brutales, no me convence la alquimista cuando lanza los
// frascos porque son pocas animaciones, quiero más". Cada clase tenía UN golpe y UN lanzamiento de 12 cuadros, y todo poder se veía igual.
// Acá, con la misma biblioteca de movimiento capturado del modo B (Quaternius, CC0), cada movimiento es un guion:
//  - el cuerpo (qué clip y en qué segundo), las dos manos (a dónde van, por IK), el porte (pecho, cadera, cuánto se agacha), hacia dónde
//    apunta el arma y el frasco que lleva, por claves de una fase: 0 empieza, 1 pega, 2 termina;
//  - cada familia de arma encadena sus golpes; pasado un respiro, vuelve a empezar;
//  - cada poder lanza a su manera: el meteoro se llama del cielo con la vara en alto, la nova se junta en el pecho y revienta, la
//    maldición señala, la trampa se planta de rodillas, el frasco vuela por arriba, por abajo, girando o a dos manos según cuál sea.
// Todos pegan en el mismo instante que el golpe de la clase: la lógica (cuándo pega, cuánto dura) no cambia. Son 24 claves que el vuelo pinta
// en 47 cuadros distintos. `__unGolpe` vuelve al único golpe de cada clase.
import { animClase } from '../juego/anim';

const G = globalThis as any;
/** Una clave de mano: [fase, afuera, arriba, adelante, peso, codo afuera, codo arriba, codo adelante] en largos de brazo desde el hombro. */
type KM = [number, number, number, number, number, number?, number?, number?];
interface Guion {
  /** cuerpo: [fase, clip, segundo, peso] (entre dos claves del mismo clip corre; si cambia de clip se funde; con peso, lo que falta es reposo) */
  c: [number, string, number, number?][];
  /** mano derecha (la del arma) e izquierda (la libre) */
  r?: KM[]; l?: KM[];
  /** porte por fase (grados: pecho, cabeza, cuello, ladeo, hombros, codos, abre, agacha, inclina) */
  p?: [number, Record<string, number>][];
  /** hacia dónde apunta el arma: [fase, x, y, z, peso, cara x, y, z] */
  a?: [number, number, number, number, number, number?, number?, number?][];
  /** mano izquierda al mango: [fase, a cuánto del puño (fracción del largo), peso] */
  dos?: [number, number, number][];
  /** el frasco: hasta qué fase se ve y su tamaño por fase */
  f?: { hasta: number; k?: [number, number][] };
  /** deja que el clip gire la cadera (los giros enteros) */
  gira?: boolean;
  /** con el puño cerrado aunque la clase ate la mano al arma */
  suelta?: boolean;
  /** de dónde arranca, para que el golpe de antes caiga justo ahí: [clip, segundo de más atrás, segundo en que empieza] (24 dic 2026: la cadena de verdad) */
  ini?: [string, number, number];
  /** hasta qué clave de `c` llega el golpe con su salida: lo que sigue es recogerse, y si viene otro golpe se cambia por el enganche */
  sale?: number;
}
// ------------------------------------------------------------------ cuerpo a cuerpo
// La cadena de verdad (24 dic 2026, Rick: "que si pegas con espada el movimiento sea literal como de golpe espada y si le das secuencia que continúe la dinámica de golpes"). Los golpes
// encadenados ya existían, pero cada uno volvía a la guardia antes de que arrancara el siguiente: se veían cortados. Ahora cada tajo sale de donde terminó el anterior: el de arriba muere abajo a
// la izquierda, de ahí nace el revés que abre hasta la derecha, el envión da la vuelta entera al cuerpo y cae el remate contra el piso. Cada uno carga despacio, corta en dos o tres cuadros y se
// pasa de largo antes de frenar. Si no viene otro golpe, se recoge a la guardia. `__cadenaVieja` vuelve a la de antes.
/** clip, dónde empieza, dónde termina de cargar, dónde pega y dónde muere el envión; cómo se recoge; desde cuándo viene si lo encadenan. */
const corte = (clip: string, a: number, carga: number, i: number, z: number, r: [string, number, number], viene = a, mas: Partial<Guion> = {}): Guion => ({ c: [[0, clip, a], [0.66, clip, carga], [1, clip, i], [1.13, clip, z], [1.34, clip, z + 0.03], [1.42, r[0], r[1]], [2, r[0], r[2]]], sale: 4, ini: [clip, viene, a], ...mas });
const golpe = (c: string, a: number, i: number, z: number, r: [string, number, number], mas: Partial<Guion> = {}): Guion => ({ c: [[0, c, a], [1, c, i], [1.4, c, z], [1.44, r[0], r[1]], [2, r[0], r[2]]], ...mas });
const GUIONES: Record<string, Guion> = {
  tajo: corte('Sword_Attack', 0.13, 0.31, 0.43, 0.53, ['Sword_Attack', 0.8, 1.24], 0.02),
  reves: corte('Sword_Regular_B', 0.09, 0.175, 0.27, 0.36, ['Sword_Regular_B_Rec', 0.1, 0.85], 0),
  alza: corte('Sword_Regular_A', 0.1, 0.17, 0.24, 0.34, ['Sword_Regular_A_Rec', 0.1, 0.72], 0.05),
  remate: corte('Sword_Regular_C', 0.33, 0.57, 0.7, 0.8, ['Sword_Regular_C', 1.05, 1.6], 0.02),
  barrida: corte('Sword_Heavy_Combo', 0.15, 0.33, 0.47, 0.6, ['Sword_Regular_A_Rec', 0.12, 0.72], 0.08),
  vuelta: corte('Sword_Heavy_Combo', 1.6, 1.7, 1.81, 1.94, ['Sword_Heavy_Combo', 3.62, 4.1], 1.46),
  hendida: corte('Sword_Heavy_Combo', 2.2, 2.47, 2.62, 2.74, ['Sword_Heavy_Combo', 3.35, 4.05], 1.98),
  // las astas y las puntas: el hierro atrás, a la cadera, y entra derecho con el paso largo (el cuerpo es el de la zancada, los brazos van por donde manda el asta)
  punza: { c: [[0, 'Sword_Dash', 0], [0.66, 'Sword_Dash', 0.19], [1, 'Sword_Dash', 0.4], [1.3, 'Sword_Dash', 0.48], [1.46, 'Sword_Dash', 1.12], [2, 'Sword_Dash', 1.5]], sale: 3, ini: ['Sword_Dash', 0, 0],
    r: [[0, 0.1, -0.75, 0.3, 0.2], [0.45, 0.2, -0.5, -0.5, 1, 0.9, 0.2, -1], [0.7, 0.2, -0.46, -0.66, 1, 0.9, 0.2, -1], [1, -0.32, -0.22, 0.86, 1, 0.8, -0.8, 0], [1.28, -0.32, -0.2, 0.88, 1, 0.8, -0.8, 0], [1.5, 0.05, -0.55, 0.3, 0.8, 0.8, -0.6, -0.6], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 0.7, 0.7, 0.3, 1, 0, 0], [0.4, 0.1, 0.16, 1, 1, 1, 0, 0], [0.7, 0.08, 0.1, 1, 1, 1, 0, 0], [1, 0, -0.04, 1, 1, 1, 0, 0], [1.28, 0, -0.02, 1, 1, 1, 0, 0], [1.55, 0.1, 0.45, 0.9, 0.9, 1, 0, 0], [2, 0, 1, 0.1, 0, 1, 0, 0]],
    dos: [[0, 0.3, 0.2], [0.4, 0.34, 1], [0.7, 0.36, 1], [1, 0.12, 1], [1.28, 0.14, 1], [1.55, 0.26, 0.8], [2, 0.3, 0]] },
  /** por arriba: el asta sobre el hombro con las dos manos altas y la punta que baja al pecho del otro */
  punza_alta: { c: [[0, 'Punch_Cross', 0], [0.66, 'Punch_Cross', 0.09], [1, 'Punch_Cross', 0.22], [1.3, 'Punch_Cross', 0.32], [1.6, 'Idle_Loop', 0.3], [2, 'Idle_Loop', 0.7]], sale: 3, ini: ['Punch_Cross', 0, 0],
    r: [[0, 0.1, -0.75, 0.3, 0.2], [0.45, 0.42, 0.42, -0.28, 1, 1, 0.1, -0.3], [0.7, 0.42, 0.5, -0.42, 1, 1, 0.1, -0.3], [1, -0.2, 0.12, 0.94, 1, 1, 0.2, 0], [1.28, -0.2, 0.02, 0.95, 1, 1, 0.2, 0], [1.6, 0.05, -0.55, 0.3, 0.7, 0.8, -0.6, -0.6], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 0.7, 0.7, 0.3, 1, 0, 0], [0.45, 0.12, 0.06, 1, 1, 1, 0, 0], [0.7, 0.12, 0, 1, 1, 1, 0, 0], [1, 0, -0.42, 0.9, 1, 1, 0, 0], [1.28, 0, -0.46, 0.88, 1, 1, 0, 0], [1.6, 0.1, 0.5, 0.86, 0.8, 1, 0, 0], [2, 0, 1, 0.1, 0, 1, 0, 0]],
    dos: [[0, 0.3, 0.2], [0.45, 0.32, 1], [0.7, 0.34, 1], [1, 0.14, 1], [1.28, 0.16, 1], [1.6, 0.26, 0.7], [2, 0.3, 0]],
    p: [[0, {}], [0.7, { pecho: -10, ladeo: 30, agacha: 6 }], [1, { pecho: 22, ladeo: -14, agacha: 18, abre: 9 }], [1.3, { pecho: 22, ladeo: -12, agacha: 18, abre: 9 }], [2, {}]] },
  /** la puñalada: de lado, la mano libre adelante para tapar, y la hoja que entra corta y seca desde la cadera */
  punala: { c: [[0, 'Punch_Cross', 0], [0.66, 'Punch_Cross', 0.08], [1, 'Punch_Cross', 0.2], [1.28, 'Punch_Cross', 0.3], [1.6, 'Idle_Loop', 0.3], [2, 'Idle_Loop', 0.7]], sale: 3, ini: ['Punch_Cross', 0, 0],
    r: [[0, 0.1, -0.7, 0.3, 0.2], [0.45, 0.3, -0.5, -0.42, 1, 0.9, 0, -1], [0.7, 0.32, -0.46, -0.52, 1, 0.9, 0, -1], [1, -0.28, -0.12, 0.95, 1, 0.9, -0.6, 0], [1.25, -0.28, -0.1, 0.95, 1, 0.9, -0.6, 0], [1.55, 0.1, -0.5, 0.4, 0.7, 0.8, -0.6, -0.4], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.7, 0.3, 0.2], [0.5, -0.1, 0.02, 0.78, 1, 1, -0.6, 0], [0.7, -0.12, 0.04, 0.8, 1, 1, -0.6, 0], [1, 0.45, -0.35, -0.35, 1, 0.8, 0, -1], [1.25, 0.45, -0.35, -0.35, 1, 0.8, 0, -1], [1.6, 0.2, -0.5, 0.3, 0.7], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 0.6, 0.8, 0.3, 1, 0, 0], [0.45, 0.2, 0.1, 1, 1, 1, 0, 0], [0.7, 0.2, 0.06, 1, 1, 1, 0, 0], [1, 0, 0, 1, 1, 1, 0, 0], [1.25, 0, 0.04, 1, 1, 1, 0, 0], [1.6, 0, 0.5, 0.86, 0.6, 1, 0, 0], [2, 0, 1, 0.2, 0, 1, 0, 0]],
    p: [[0, {}], [0.7, { ladeo: 34, agacha: 12, pecho: 2 }], [1, { ladeo: -26, agacha: 18, pecho: 14, abre: 9 }], [1.3, { ladeo: -24, agacha: 17, pecho: 13, abre: 9 }], [2, {}]] },
  /** clavada: la daga en alto, del revés, y se va encima con todo el peso */
  clavada: { c: [[0, 'Sword_Attack', 0.02], [0.66, 'Sword_Attack', 0.3], [1, 'Sword_Attack', 0.44], [1.28, 'Sword_Attack', 0.56], [1.42, 'Sword_Attack', 0.85], [2, 'Sword_Attack', 1.24]], sale: 3, ini: ['Sword_Attack', 0.02, 0.1],
    a: [[0, 0, 0.6, 0.8, 0.3, 1, 0, 0], [0.5, 0.1, -0.5, 0.6, 1, 1, 0, 0], [0.72, 0.1, -0.7, 0.5, 1, 1, 0, 0], [1, 0, -0.85, 0.5, 1, 1, 0, 0], [1.28, 0.1, -0.95, 0.1, 1, 1, 0, 0], [1.6, 0, 0, 1, 0.6, 1, 0, 0], [2, 0, 1, 0.2, 0, 1, 0, 0]] },
  /** el fondo del estoque: a una mano, el brazo entero en la línea y el otro atrás en contrapeso */
  fondo: { c: [[0, 'Sword_Dash', 0], [0.66, 'Sword_Dash', 0.17], [1, 'Sword_Dash', 0.4], [1.3, 'Sword_Dash', 0.48], [1.46, 'Sword_Dash', 1.12], [2, 'Sword_Dash', 1.5]], sale: 3, ini: ['Sword_Dash', 0, 0],
    r: [[0, 0.1, -0.7, 0.3, 0.2], [0.45, 0.2, -0.2, -0.3, 1, 0.9, 0.3, -1], [0.7, 0.2, -0.12, -0.42, 1, 0.9, 0.3, -1], [1, -0.3, 0.05, 1, 1, 0.8, -0.8, 0], [1.28, -0.3, 0.05, 1, 1, 0.8, -0.8, 0], [1.5, 0.1, -0.4, 0.5, 0.7, 0.8, -0.6, -0.6], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.7, 0.3, 0.2], [0.6, 0.5, 0.1, -0.5, 1, 0.6, 0.6, -1], [1, 0.5, -0.1, -0.8, 1, 0.4, -0.2, -1], [1.3, 0.5, -0.1, -0.8, 1, 0.4, -0.2, -1], [1.6, 0.3, -0.5, -0.1, 0.6], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 0.6, 0.8, 0.3, 1, 0, 0], [0.45, 0.06, 0.05, 1, 1, 1, 0, 0], [0.7, 0.06, 0, 1, 1, 1, 0, 0], [1, 0, -0.03, 1, 1, 1, 0, 0], [1.28, 0, 0, 1, 1, 1, 0, 0], [1.55, 0, 0.5, 0.86, 0.6, 1, 0, 0], [2, 0, 1, 0.2, 0, 1, 0, 0]] },
  sube: golpe('Sword_Regular_A', 0, 0.25, 0.36, ['Sword_Regular_A_Rec', 0.12, 0.72]),
  barre: golpe('Sword_Regular_B', 0, 0.285, 0.4, ['Sword_Regular_B_Rec', 0.22, 0.85]),
  salta: golpe('Sword_Regular_C', 0.1, 0.74, 0.95, ['Sword_Regular_C', 1.05, 1.6]),
  giro: golpe('Sword_Heavy_Combo', 0.1, 0.47, 0.72, ['Sword_Heavy_Combo', 3.62, 4.1]),
  mazazo: golpe('Sword_Heavy_Combo', 2.0, 2.62, 2.85, ['Sword_Heavy_Combo', 3.35, 4.05]),
  estoca: golpe('Sword_Dash', 0.02, 0.36, 0.62, ['Sword_Dash', 1.05, 1.5]),
  gancho: golpe('Melee_Hook', 0, 0.25, 0.36, ['Melee_Hook_Rec', 0.12, 0.55]),
  embiste: golpe('Shield_Dash', 0, 0.16, 0.5, ['Shield_Dash', 0.55, 1.0]),
  bloquea: golpe('Sword_Block', 0, 0.3, 0.6, ['Sword_Block', 0.68, 1.15]),
  planta: golpe('Farm_PlantSeed', 0.25, 1.28, 1.62, ['Farm_PlantSeed', 1.75, 2.45]),
  zarpa: golpe('Zombie_Scratch', 0.1, 0.62, 0.9, ['Zombie_Scratch', 1.1, 1.75], { p: [[0, { pecho: -6 }], [0.7, { pecho: -14 }], [1, { pecho: -22 }], [2, { pecho: -8 }]] }),
  // ---------------------------------------------------------------- los frascos (la izquierda es la mano que tira; la ballesta se queda)
  /** por arriba: se echa atrás con el brazo cargado, da el paso y lo suelta con todo el cuerpo */
  tira: { c: [[0, 'OverhandThrow~', 0], [0.6, 'OverhandThrow~', 0.25], [0.74, 'OverhandThrow~', 0.285], [1, 'OverhandThrow~', 0.385], [1.3, 'OverhandThrow~', 0.56], [1.6, 'OverhandThrow~', 0.95], [2, 'OverhandThrow~', 1.28]], f: { hasta: 0.98, k: [[0, 0.8], [0.4, 1.35], [1, 1.5]] }, gira: true },
  /** por abajo: se agacha, el brazo atrás casi al piso, y sale hacia arriba en globo */
  tira_bajo: { c: [[0, 'Sword_Regular_A~', 0], [0.68, 'Sword_Regular_A~', 0.165], [1, 'Sword_Regular_A~', 0.255], [1.3, 'Sword_Regular_A~', 0.4], [1.34, 'Sword_Regular_A_Rec~', 0.05], [2, 'Sword_Regular_A_Rec~', 0.8]], f: { hasta: 0.98, k: [[0, 0.8], [0.5, 1.4], [1, 1.5]] }, gira: true },
  /** girando: da la vuelta entera con el brazo abierto y lo suelta de revés */
  tira_giro: { c: [[0, 'Sword_Heavy_Combo~', 0.02], [0.5, 'Sword_Heavy_Combo~', 0.2], [1, 'Sword_Heavy_Combo~', 0.5], [1.35, 'Sword_Heavy_Combo~', 0.74], [1.4, 'Sword_Heavy_Combo~', 3.62], [2, 'Sword_Heavy_Combo~', 4.1]], f: { hasta: 0.98, k: [[0, 0.9], [0.5, 1.5], [1, 1.5]] }, gira: true },
  /** de un salto: arriba con el frasco en alto y lo clava contra el piso de adelante */
  tira_salto: { c: [[0, 'Sword_Regular_C~', 0.1], [0.55, 'Sword_Regular_C~', 0.45], [1, 'Sword_Regular_C~', 0.72], [1.35, 'Sword_Regular_C~', 0.95], [1.5, 'Sword_Regular_C~', 1.1], [2, 'Sword_Regular_C~', 1.6]], f: { hasta: 0.98, k: [[0, 0.9], [0.5, 1.6], [1, 1.7]] }, gira: true },
  /** el crisol: lo levanta con las dos manos por encima de la cabeza, se arquea y lo descarga entero */
  tira_crisol: {
    c: [[0, 'Idle_Loop', 0], [0.35, 'Crouch_Idle_Loop', 0.4, 0.55], [0.8, 'OverhandThrow~', 0.24], [1, 'OverhandThrow~', 0.37], [1.35, 'OverhandThrow~', 0.62], [2, 'OverhandThrow~', 1.28]],
    l: [[0, 0.1, -0.7, 0.35, 0], [0.32, -0.1, -0.62, 0.55, 1, 1, -0.4, 0], [0.72, -0.18, 0.93, -0.2, 1, 1, 0.2, 0.3], [0.88, -0.18, 0.96, -0.1, 1, 1, 0.2, 0.3], [1.02, -0.16, 0.35, 0.92, 1, 1, -0.2, 0], [1.3, -0.1, -0.35, 0.8, 0.7], [1.7, 0, -0.8, 0.3, 0], [2, 0, -0.9, 0.2, 0]],
    r: [[0, 0.1, -0.7, 0.35, 0], [0.32, -0.12, -0.62, 0.55, 0.9, 1, -0.4, 0], [0.72, -0.2, 0.9, -0.16, 1, 1, 0.2, 0.3], [0.88, -0.2, 0.92, -0.08, 1, 1, 0.2, 0.3], [1.02, -0.18, 0.3, 0.9, 1, 1, -0.2, 0], [1.3, 0, -0.4, 0.7, 0.6], [1.7, 0, -0.8, 0.3, 0], [2, 0, -0.9, 0.2, 0]],
    p: [[0, {}], [0.32, { pecho: 15, agacha: 8, cabeza: 4 }], [0.8, { pecho: -24, agacha: 6, cabeza: -14 }], [1.05, { pecho: 26, agacha: 12, cabeza: -6 }], [1.45, { pecho: 20, agacha: 14 }], [2, {}]], f: { hasta: 1, k: [[0, 1], [0.3, 1.8], [0.75, 3.4], [1, 3.8]] }, gira: true },
  /** se lo bebe: la cabeza atrás, el brazo arriba, y se limpia la boca con el dorso */
  bebe: {
    c: [[0, 'Idle_Loop', 0], [2, 'Idle_Loop', 0.6]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.35, -0.05, -0.2, 0.55, 1, 1, -0.6, 0], [0.7, -0.42, 0.3, 0.42, 1, 1, 0.1, 0.2], [1.25, -0.42, 0.42, 0.36, 1, 1, 0.4, 0.2], [1.5, -0.45, 0.2, 0.42, 1, 1, -0.1, 0.4], [1.72, 0.3, -0.2, 0.5, 0.8, 1, -0.4, 0], [2, 0.1, -0.85, 0.2, 0]],
    p: [[0, {}], [0.4, { pecho: 4 }], [0.8, { pecho: -14, cabeza: -26 }], [1.25, { pecho: -20, cabeza: -34, hombros: 5 }], [1.55, { pecho: 8, cabeza: 6 }], [2, {}]], f: { hasta: 1.6, k: [[0, 1], [0.4, 1.7], [1.5, 1.7]] } },
  // ---------------------------------------------------------------- conjuros
  /** empuja con las dos manos: las junta atrás a un lado, se agacha y las suelta adelante con el paso */
  empuja: {
    c: [[0, 'Idle_Loop', 0], [0.5, 'Punch_Cross', 0.08], [1, 'Punch_Cross', 0.2], [1.4, 'Punch_Cross', 0.34], [2, 'Idle_Loop', 0.4]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.6, -0.75, -0.42, 0.1, 1, 0.6, -1, 0.2], [0.8, -0.78, -0.42, 0.02, 1, 0.6, -1, 0.2], [1, -0.2, 0.08, 0.98, 1, 1, -0.6, 0], [1.35, -0.18, 0.12, 0.96, 1, 1, -0.6, 0], [2, 0.1, -0.85, 0.2, 0]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.6, 0.12, -0.5, -0.28, 1, 0.6, -0.4, -1], [0.8, 0.14, -0.48, -0.36, 1, 0.6, -0.4, -1], [1, -0.16, 0.02, 0.96, 1, 1, -0.6, 0], [1.35, -0.14, 0.06, 0.94, 1, 1, -0.6, 0], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.6, 0.35, 0.75, 0.5, 0.8, 0, 0, 1], [1, 0.05, 0.62, 0.78, 1, 0, 0, 1], [1.4, 0.05, 0.7, 0.7, 1, 0, 0, 1], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.72, { pecho: 4, ladeo: -34, agacha: 16, cabeza: 4 }], [1, { pecho: 12, ladeo: 8, agacha: 14, abre: 6 }], [1.4, { pecho: 10, ladeo: 6, agacha: 10, abre: 5 }], [2, {}]] },
  /** lo llama del cielo: la vara en alto y la mano abierta abajo, se estira entera y la baja de golpe señalando */
  cielo: {
    c: [[0, 'Idle_Loop', 0], [0.7, 'Idle_Loop', 0.5], [1, 'Spell_Simple_Shoot', 0.2], [2, 'Idle_Loop', 0.9]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.55, 0.12, 0.9, 0.1, 1, 1, 0.2, -0.2], [0.8, 0.1, 0.97, -0.08, 1, 1, 0.2, -0.2], [1, 0.02, 0.24, 0.94, 1, 1, -0.3, 0], [1.4, 0.04, 0.1, 0.94, 1, 1, -0.3, 0], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.5, 0.75, -0.1, 0.3, 1, 0.2, -1, -0.2], [0.8, 0.85, 0.3, 0.05, 1, 0.2, -1, -0.2], [1, 0.45, -0.6, -0.4, 1, 0.8, -0.4, -1], [1.4, 0.4, -0.65, -0.35, 1, 0.8, -0.4, -1], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.55, 0, 1, 0.05, 0.9, 0, 0, 1], [0.8, 0, 1, -0.18, 1, 0, 0, 1], [1, 0, 0.3, 0.95, 1, 0, 1, 0], [1.4, 0, 0.18, 0.98, 1, 0, 1, 0], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.6, { pecho: -14, cabeza: -20, hombros: 4 }], [0.82, { pecho: -24, cabeza: -26, hombros: 6 }], [1, { pecho: 18, cabeza: -4, agacha: 12, abre: 7 }], [1.45, { pecho: 16, cabeza: -4, agacha: 12, abre: 6 }], [2, {}]] },
  /** la nova: se encoge con los brazos cruzados en el pecho y revienta abierta entera, los brazos afuera y la cabeza atrás */
  nova: {
    c: [[0, 'Idle_Loop', 0], [0.75, 'Crouch_Idle_Loop', 0.5, 0.45], [1, 'Idle_Loop', 0.6], [2, 'Idle_Loop', 1]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.62, -0.18, 0.42, 1, 0.6, -0.8, 0.3], [0.86, -0.66, -0.2, 0.36, 1, 0.6, -0.8, 0.3], [1, 0.86, 0.42, 0.14, 1, 0.1, -1, -0.3], [1.4, 0.9, 0.3, 0.05, 1, 0.1, -1, -0.3], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.62, -0.06, 0.48, 1, 0.6, -0.8, 0.3], [0.86, -0.66, -0.08, 0.42, 1, 0.6, -0.8, 0.3], [1, 0.86, 0.46, 0.14, 1, 0.1, -1, -0.3], [1.4, 0.9, 0.34, 0.05, 1, 0.1, -1, -0.3], [2, 0.1, -0.85, 0.2, 0]],
    p: [[0, {}], [0.8, { pecho: 15, cabeza: 10, agacha: 8, hombros: 5 }], [1, { pecho: -26, cabeza: -22, agacha: 2, abre: 9, hombros: -4 }], [1.4, { pecho: -20, cabeza: -16, agacha: 5, abre: 9 }], [2, {}]] },
  /** la invocación: una rodilla casi al piso, la garra a la tierra, y la sube despacio tirando de lo que sale */
  invoca: {
    c: [[0, 'Idle_Loop', 0], [0.55, 'Crouch_Idle_Loop', 0.6, 0.6], [1, 'Crouch_Idle_Loop', 0.9, 0.45], [2, 'Idle_Loop', 0.8]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.55, 0.1, -0.82, 0.5, 1, 1, -0.1, -0.4], [0.75, 0.14, -0.8, 0.52, 1, 1, -0.1, -0.4], [1, 0.12, -0.05, 0.86, 1, 1, -0.6, 0], [1.4, 0.2, 0.62, 0.62, 1, 1, -0.6, 0], [2, 0.1, -0.85, 0.2, 0]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.55, 0.55, -0.55, -0.35, 0.8, 0.8, -0.4, -1], [1, 0.6, -0.4, -0.2, 0.8, 0.8, -0.4, -1], [1.4, 0.62, 0.1, 0.1, 0.8, 0.8, -0.6, -0.6], [2, 0.1, -0.85, 0.2, 0]],
    p: [[0, {}], [0.6, { pecho: 20, cabeza: -10, agacha: 10, abre: 6, ladeo: 12 }], [1, { pecho: 8, cabeza: -10, agacha: 8, abre: 6 }], [1.4, { pecho: -14, cabeza: -16, agacha: 2, abre: 5 }], [2, {}]] },
  /** la maldición: el brazo se recoge torcido contra el pecho y sale recto con el dedo a la víctima; la cabeza ladeada */
  maldice: {
    c: [[0, 'Idle_Loop', 0], [1, 'Spell_Simple_Shoot', 0.1], [1.5, 'Spell_Simple_Shoot', 0.3], [2, 'Idle_Loop', 0.7]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.65, -0.55, 0.12, 0.35, 1, 1, 0.3, 0], [0.82, -0.6, 0.18, 0.28, 1, 1, 0.3, 0], [1, 0.05, 0.12, 0.99, 1, 1, -0.4, 0], [1.5, 0.06, 0.02, 0.98, 1, 1, -0.4, 0], [2, 0.1, -0.85, 0.2, 0]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.7, 0.5, -0.3, -0.5, 0.9, 0.8, -0.2, -1], [1, 0.6, 0.1, -0.45, 0.9, 0.8, -0.2, -1], [1.5, 0.55, -0.1, -0.4, 0.9, 0.8, -0.2, -1], [2, 0.1, -0.85, 0.2, 0]],
    p: [[0, {}], [0.75, { pecho: 6, ladeo: -26, cabeza: 8, ladeoCab: -8 }], [1, { pecho: 10, ladeo: 20, cabeza: -4, ladeoCab: 12, agacha: 8 }], [1.5, { pecho: 8, ladeo: 16, cabeza: -4, ladeoCab: 14, agacha: 8 }], [2, {}]] },
  /** el grito: toma aire con los brazos atrás, el pecho afuera, y lo suelta doblado hacia adelante con los puños cerrados */
  grita: {
    c: [[0, 'Idle_Loop', 0], [0.8, 'Idle_Loop', 0.4], [1, 'Idle_Loop', 0.5], [2, 'Idle_Loop', 1.1]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.8, 0.62, -0.42, -0.5, 1, 0.8, 0.1, -1], [1, 0.72, -0.35, 0.3, 1, 0.8, -0.2, -0.8], [1.5, 0.75, -0.3, 0.25, 1, 0.8, -0.2, -0.8], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.8, 0.62, -0.42, -0.5, 1, 0.8, 0.1, -1], [1, 0.72, -0.35, 0.3, 1, 0.8, -0.2, -0.8], [1.5, 0.75, -0.3, 0.25, 1, 0.8, -0.2, -0.8], [2, 0.1, -0.85, 0.2, 0]],
    p: [[0, {}], [0.8, { pecho: -28, cabeza: -28, hombros: 8, agacha: 4 }], [1, { pecho: 26, cabeza: -26, agacha: 20, abre: 11, hombros: 6 }], [1.55, { pecho: 22, cabeza: -24, agacha: 18, abre: 11, hombros: 6 }], [2, {}]] },
  /** bendice: baja la cabeza con las manos juntas y las abre arriba con la palma al cielo */
  bendice: {
    c: [[0, 'Idle_Loop', 0], [2, 'Idle_Loop', 1]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.6, -0.48, -0.1, 0.5, 1, 1, -0.5, 0], [1, 0.24, 0.92, 0.2, 1, 1, -0.2, 0], [1.5, 0.3, 0.86, 0.22, 1, 1, -0.2, 0], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.6, -0.48, -0.1, 0.5, 1, 1, -0.5, 0], [1, 0.5, 0.5, 0.5, 1, 1, -0.8, 0], [1.5, 0.58, 0.42, 0.5, 1, 1, -0.8, 0], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.6, 0, 1, 0.1, 0.8, 0, 0, 1], [1, 0, 1, 0, 1, 0, 0, 1], [1.5, 0, 1, 0, 1, 0, 0, 1], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.6, { pecho: 14, cabeza: 22, agacha: 10 }], [1, { pecho: -14, cabeza: -26, hombros: 2 }], [1.5, { pecho: -12, cabeza: -24 }], [2, {}]] },
  /** clava la vara en el piso: la levanta con las dos manos y la baja de punta; la tierra responde */
  clava: {
    c: [[0, 'Idle_Loop', 0], [0.7, 'Idle_Loop', 0.4], [1, 'Crouch_Idle_Loop', 0.5, 0.55], [1.5, 'Crouch_Idle_Loop', 0.8, 0.5], [2, 'Idle_Loop', 0.9]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.2, 0.85, 0.4, 1, 1, 0, 0], [0.84, -0.2, 0.9, 0.32, 1, 1, 0, 0], [1, -0.2, -0.3, 0.66, 1, 1, -0.2, 0], [1.5, -0.2, -0.28, 0.66, 1, 1, -0.2, 0], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.3, 0.55, 0.62, 1, 1, 0, 0], [0.84, -0.3, 0.6, 0.55, 1, 1, 0, 0], [1, -0.3, -0.55, 0.62, 1, 1, -0.2, 0], [1.5, -0.3, -0.55, 0.62, 1, 1, -0.2, 0], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.7, 0, 1, 0, 1, 0, 0, 1], [1, 0, 1, 0.06, 1, 0, 0, 1], [1.5, 0, 1, 0.06, 1, 0, 0, 1], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.8, { pecho: -14, cabeza: -10, hombros: 6 }], [1, { pecho: 16, cabeza: -8, agacha: 10, abre: 8 }], [1.5, { pecho: 13, cabeza: -8, agacha: 9, abre: 8 }], [2, {}]] },
  /** dispara con la vara: la recoge al costado y la estira de punta con el brazo entero, el otro atrás para el equilibrio */
  apunta: {
    c: [[0, 'Idle_Loop', 0], [0.7, 'Punch_Cross', 0.06], [1, 'Punch_Cross', 0.18], [1.4, 'Punch_Cross', 0.3], [2, 'Idle_Loop', 0.4]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.7, 0.3, 0.02, -0.4, 1, 0.8, -0.2, -1], [0.84, 0.32, 0.04, -0.46, 1, 0.8, -0.2, -1], [1, -0.06, 0.12, 0.99, 1, 1, -0.5, 0], [1.4, -0.04, 0.16, 0.95, 1, 1, -0.5, 0], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.1, 0.05, 0.85, 0.9, 1, -0.5, 0], [1, 0.62, -0.3, -0.45, 1, 0.6, -0.4, -1], [1.4, 0.6, -0.4, -0.35, 0.9, 0.6, -0.4, -1], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.7, 0.1, 0.85, 0.5, 0.9, 0, 0, 1], [1, 0, 0.34, 0.94, 1, 0, 1, 0], [1.4, 0, 0.5, 0.86, 1, 0, 1, 0], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.78, { pecho: -2, ladeo: 26, agacha: 8 }], [1, { pecho: 14, ladeo: -16, agacha: 14, abre: 6 }], [1.4, { pecho: 9, ladeo: -10, agacha: 9, abre: 5 }], [2, {}]] },
  /** barre con la vara de un lado al otro (conos, muros, olas) */
  abanico: {
    c: [[0, 'Idle_Loop', 0], [0.7, 'Idle_Loop', 0.3], [1, 'Spell_Simple_Shoot', 0.1], [1.5, 'Spell_Simple_Shoot', 0.3], [2, 'Idle_Loop', 0.8]],
    r: [[0, 0.1, -0.8, 0.3, 0], [0.7, -0.75, 0.25, 0.42, 1, 0.8, 0.2, 0], [0.84, -0.8, 0.28, 0.34, 1, 0.8, 0.2, 0], [1, 0.1, 0.12, 0.98, 1, 1, -0.4, 0], [1.35, 0.92, 0.1, 0.3, 1, 0.3, -1, 0], [2, 0.1, -0.85, 0.2, 0]],
    l: [[0, 0.1, -0.8, 0.3, 0], [0.7, 0.7, -0.2, 0.1, 0.9, 0.4, -1, -0.3], [1, 0.55, -0.3, -0.3, 0.9, 0.4, -0.6, -1], [1.35, -0.3, -0.2, 0.6, 0.9, 1, -0.6, 0], [2, 0.1, -0.85, 0.2, 0]],
    a: [[0, 0, 1, 0, 0, 0, 0, 1], [0.7, 0.75, 0.6, 0.25, 0.9, 0, 0, 1], [1, 0, 0.42, 0.9, 1, 0, 1, 0], [1.35, -0.85, 0.4, 0.3, 1, 0, 1, 0], [2, 0, 1, 0, 0, 0, 0, 1]],
    p: [[0, {}], [0.78, { ladeo: 34, pecho: 4, agacha: 12 }], [1, { ladeo: 4, pecho: 14, agacha: 14, abre: 6 }], [1.35, { ladeo: -30, pecho: 8, agacha: 10, abre: 5 }], [2, {}]] },
};
/** El orden en que encadena cada familia, con cada golpe saliendo de donde murió el anterior. */
const CADENA: Record<string, string[]> = {
  espada: ['tajo', 'reves', 'remate', 'alza', 'reves', 'remate'], cimitarra: ['alza', 'reves', 'tajo', 'reves', 'remate'], katana: ['alza', 'tajo', 'reves', 'remate'], estoque: ['fondo', 'alza', 'fondo', 'reves'],
  hacha: ['tajo', 'reves', 'remate'], maza: ['tajo', 'reves', 'remate'], maza_estrella: ['tajo', 'reves', 'remate'], mangual: ['tajo', 'barrida', 'remate'], cetro: ['tajo', 'reves', 'remate'], hoz: ['alza', 'reves', 'remate'],
  mandoble: ['barrida', 'vuelta', 'hendida'], hacha_doble: ['barrida', 'vuelta', 'hendida'], martillo: ['barrida', 'vuelta', 'hendida'], guadana: ['barrida', 'vuelta', 'barrida', 'hendida'], alabarda: ['barrida', 'punza', 'vuelta', 'hendida'],
  lanza: ['punza', 'barrida', 'punza_alta', 'remate'], tridente: ['punza', 'punza_alta', 'vuelta'], jabalina: ['punza_alta', 'punza', 'reves'], daga: ['punala', 'reves', 'clavada', 'alza'],
  baculo: ['tajo', 'reves', 'remate'], gran_baculo: ['barrida', 'reves', 'hendida'], varita: ['tajo', 'reves'], orbe_mano: ['tajo', 'reves'], katar: ['punala', 'reves', 'punala', 'alza'], garras: ['alza', 'reves', 'tajo'], cestus: ['gancho', 'punala', 'alza'], frasco: ['tira', 'tira_bajo', 'tira_giro'],
};
/** Las que van a dos manos: dónde agarra la izquierda (en largos del arma desde el puño; abajo, hacia el pomo, o arriba, hacia el hierro). */
const DOS_MANOS: Record<string, number> = { mandoble: -0.1, hacha_doble: -0.2, martillo: -0.2, katana: -0.09, guadana: 0.3, alabarda: 0.26, lanza: 0.26, tridente: 0.26, jabalina: 0.24, baculo: 0.24, gran_baculo: 0.26 };
/** Las astas cuelgan de la mano paradas: en el golpe se toman como una espada (`hz` en la página del pintor). */
const ASTA = new Set(['lanza', 'jabalina', 'tridente', 'alabarda', 'guadana', 'baculo', 'gran_baculo']);
/** (24 dic: la de antes, cada golpe con su vuelta a la guardia. '' es el golpe de siempre de la clase) */
const CADENA_V: Record<string, string[]> = {
  espada: ['', 'sube', 'barre', 'salta'], sable: ['', 'sube', 'barre', 'salta'], hacha: ['', 'barre', 'sube', 'salta'], maza: ['', 'barre', 'sube', 'salta'], cetro: ['', 'sube', 'barre'], hoz: ['sube', 'barre', 'salta'],
  mandoble: ['', 'giro', 'sube', 'mazazo'], hacha_doble: ['', 'giro', 'sube', 'mazazo'], martillo: ['', 'giro', 'mazazo'], guadana: ['giro', 'barre', 'mazazo'], alabarda: ['', 'giro', 'estoca', 'mazazo'],
  lanza: ['estoca', 'barre', 'estoca', 'salta'], tridente: ['estoca', 'barre', 'estoca'], daga: ['gancho', 'sube', 'barre'], baculo: ['', 'barre', 'salta'], frasco: ['tira', 'tira_bajo', 'tira_giro'],
};
/** El movimiento propio de cada poder (con varios, los alterna). Los que no están salen de su tipo (`DE_TIPO`). */
const DE_PODER: Record<string, string[]> = {
  // berserker
  tajo_salvaje: ['tajo', 'reves'], doble_golpe: ['alza', 'reves'], hachazo_ancho: ['barrida', 'vuelta'], salto_lobo: ['salta'], desatar: ['giro'], ejecucion: ['hendida'], desgarro: ['reves', 'alza'], sangria: ['estoca'], marea_roja: ['hendida'], torrente_sangre: ['embiste'],
  rugido: ['grita'], bramido: ['grita'], alarido: ['grita'], canto_invierno: ['grita'], grito_guerra: ['grita'], ira_jarl: ['grita'], cuerno_ancestros: ['grita'], canto_remero: ['grita'], piel_hierro: ['nova'], pacto_herida: ['nova'], rio_carmesi: ['clava'],
  // templario
  golpe_sagrado: ['tajo', 'reves', 'remate'], celo: ['alza', 'reves'], filo_alba: ['alza', 'reves'], carga: ['embiste'], corte_sello: ['reves', 'tajo'], juicio: ['remate'], sentencia_final: ['hendida'], golpe_escudo: ['embiste'], egida_alba: ['bloquea'], campana_penitencia: ['clava'], cielo_abierto: ['bendice'], coro_sellos: ['bendice'], espadas_votivas: ['bendice'], martillo_bendito: ['giro'], saeta_fe: ['apunta'],
  // arcanista
  saeta_ignea: ['apunta', ''], brasas_saltarinas: ['abanico', 'apunta'], bola_fuego: ['empuja'], muro_fuego: ['abanico'], combustion: ['nova'], lanza_magma: ['empuja'], meteoro: ['cielo'], sol_negro: ['cielo'], esquirla: ['apunta', ''], armadura_escarcha: ['nova'], nova_escarcha: ['nova'], carambano: ['empuja'], sepulcro_hielo: ['clava'], orbe_glacial: ['empuja'], ventisca: ['cielo'], edad_hielo: ['clava'],
  chispa: ['apunta', 'abanico'], latido_galvanico: ['nova'], arco_voltaico: ['apunta'], rayo_cadena: ['empuja'], descarga_prismatica: ['abanico'], tempestad: ['cielo'], furia_firmamento: ['cielo'], paso_tormenta: ['nova'],
  // cazadora
  estocada: ['estoca'], furia_lanza: ['estoca', 'barre'], cepo_dientes: ['planta'], trampa_chispas: ['planta'], mina_brasa: ['planta'], coto_caza: ['planta'], llamar_halcon: ['cielo'], picada: ['cielo'], cielo_halcones: ['cielo'], marca_presa: ['maldice'], espiritu_guardian: ['invoca'], caceria_salvaje: ['grita'],
  // nigromante
  lanza_hueso: ['empuja'], dientes_tumba: ['abanico'], espiral_huesos: ['empuja'], armadura_hueso: ['nova'], explosion_cadaver: ['maldice'], cosecha_osario: ['invoca'], lamento_osario: ['nova'], festin_tumba: ['invoca'], ofrenda: ['maldice'], jaula_costillas: ['clava'], legion_ceniza: ['cielo'], golem_sangre: ['invoca'],
  // monje
  codo_piedra: ['gancho'], rodilla_volcan: ['gancho'], mil_palmas: ['empuja'], lanza_espiritu: ['empuja'], ciclon: ['giro'], cortina_viento: ['giro'], campana_interior: ['nova'], ascenso_espiritu: ['bendice'], palma_serena: ['bendice'],
  // druida
  fisura: ['clava'], lanzas_raiz: ['clava'], corro_hongos: ['planta'], raiz_madre: ['clava'], rugido_primigenio: ['grita'], cuervos: ['cielo'], rafaga_artica: ['abanico'], relampago_canada: ['cielo'], granizada: ['cielo'], tornado: ['empuja'], trueno_valle: ['cielo'], huracan: ['nova'], ira_estacion: ['cielo'], enredadera: ['clava'], zarzas: ['apunta'], forma_lobo: ['nova'], forma_oso: ['nova'],
  // alquimista
  bomba_ignea: ['tira', 'tira_bajo', 'tira_giro'], frasco_helado: ['tira_bajo', 'tira'], frasco_rayo: ['tira_giro', 'tira'], bomba_humo: ['tira_bajo'], bomba_cluster: ['tira_salto'], gran_crisol: ['tira_crisol'], frasco_peste: ['tira', 'tira_giro'], torreta: ['planta'], elixir: ['bebe'], tonico_hierro: ['bebe'], panacea_negra: ['bebe'], destilar: ['bebe'], nube_toxica: ['tira_bajo', 'tira'], miasma: ['tira_giro'], lluvia_acida: ['tira_salto'],
};
/** Lo de cada tipo de poder cuando no tiene el suyo. */
const DE_TIPO: Record<string, string> = { invocar: 'invoca', maldicion: 'maldice', nova: 'nova', trampa: 'planta', grito: 'grita', aura: 'bendice', cuervos: 'cielo' };
/** De qué color es el frasco de cada poder (el material que brilla adentro). */
const FRASCO: Record<string, string> = { bomba_ignea: 'lava', bomba_cluster: 'lava', gran_crisol: 'lava', destilar: 'lava', frasco_helado: 'fuego_azul', frasco_rayo: 'ar_rayo', bomba_humo: 'magia', tonico_hierro: 'cu_ojo_hielo', panacea_negra: 'magia', elixir: 'cu_sangre_viva' };
/** Las armas de tiro en manos de quien no las trae de clase: apuntan y disparan, no se revolean. */
const DE_OTRA: Record<string, string> = { arco: 'cazadora', arco_corto: 'cazadora', arco_largo: 'cazadora', ballesta: 'alquimista' };
/** Cuántas claves lleva cada guion y cuántos cuadros distintos pinta el vuelo en un golpe. */
const NK = 24, N_GOLPE = 47;
G.__nGolpe = N_GOLPE;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k, suave = (k: number) => k * k * (3 - 2 * k);
/** Entre qué claves está la fase y cuánto (suave entre poses; hacia el golpe, cada vez más rápido). */
function tramo(L: { 0: number }[], fase: number): [number, number, number] {
  if (fase <= L[0][0]) return [0, 0, 0]; for (let i = 1; i < L.length; i++) if (fase <= L[i][0]) { const a = L[i - 1][0], b = L[i][0], k = (fase - a) / Math.max(1e-6, b - a); return [i - 1, i, b === 1 || Math.abs(b - 1) < 0.03 ? k * k * (0.35 + 0.65 * k) : suave(k)]; }
  return [L.length - 1, L.length - 1, 0];
}
const listaDe = (L: number[][], fase: number, n: number): number[] => { const [i, j, k] = tramo(L as any, fase), o: number[] = []; for (let q = 1; q <= n; q++) o.push(lerp(L[i][q] ?? 0, L[j][q] ?? 0, k)); return o; };
const manoDe = (L: KM[] | undefined, fase: number, sg: number): number[] => { if (!L) return [sg * 0.1, -0.8, 0.3, 0, sg, -0.6, -0.4]; const full = L.map((x) => [x[0], x[1], x[2], x[3], x[4], x[5] ?? 0.6, x[6] ?? -1, x[7] ?? -0.3]), v = listaDe(full, fase, 7); return [sg * v[0], v[1], v[2], v[3], sg * v[4], v[5], v[6]]; };

/** El mismo golpe enganchado con el que sigue: en vez de recogerse va, con el envión, a donde arranca `b`. */
function enganche(a: Guion, b: Guion): Guion { const n = a.sale!, [cl, t0, t1] = b.ini!, u = a.c[n][0]; return { ...a, c: [...a.c.slice(0, n + 1), [u + 0.14, cl, t0], [2, cl, t1]], sale: undefined }; }
const dosV = (arma?: string) => !!arma && DOS_MANOS[arma] !== undefined;
/** La receta de un guion para esta clase: NK cuadros con el impacto donde lo tiene el suyo. */
function receta(R: Record<string, any>, clase: string, acc: string, nombre: string, g: Guion, frasco?: string, arma?: string): any {
  // (el arma de dos manos se lleva con las dos: la izquierda llega al mango mientras corta y lo suelta al recogerse; el berserker ya la llevaba)
  const cadena = acc === 'atacar' && !G.__cadenaVieja && !!g.c.length && (g.sale !== undefined || !!g.ini), asta = cadena && !!arma && ASTA.has(arma), dm = cadena && arma && !g.dos && !g.l && clase !== 'berserker' ? DOS_MANOS[arma] : undefined, sigue = cadena && g.sale === undefined;
  const base = R[acc], an = animClase(clase, acc), fImp = Math.max(0.15, Math.min(0.75, an?.impacto !== undefined ? an.impacto / (an as any).cuadros : an?.golpeEn ?? 0.45)), I = (Math.round(fImp * N_GOLPE) / (N_GOLPE - 1)) * (NK - 1), cu: any[] = [], est: any[] = [];
  const claves = new Set<string>(); for (const [, o] of g.p ?? []) for (const q of Object.keys(o)) claves.add(q);
  for (let k = 0; k < NK; k++) { const fase = k <= I ? k / I : 1 + (k - I) / Math.max(1, NK - 1 - I);
    const [i, j, w0] = tramo(g.c as any, fase), A = g.c[i], B = g.c[j], tr = fase <= g.c[0][0] ? 0 : (fase - A[0]) / Math.max(1e-6, B[0] - A[0]);
    // (el mismo clip corre a su paso; dos clips distintos se funden)
    const pa = A[3] ?? 1, pb = B[3] ?? 1, mez: [string, number, number][] = [];
    if (i === j || A[1] === B[1]) mez.push([A[1], i === j ? A[2] : lerp(A[2], B[2], Math.min(1, tr)), lerp(pa, pb, i === j ? 0 : w0)]); else mez.push([A[1], A[2], (1 - w0) * pa], [B[1], B[2], w0 * pb]);
    const falta = 1 - mez.reduce((q, x) => q + x[2], 0); if (falta > 1e-3) { const ya = mez.find((x) => x[0] === 'Idle_Loop'); if (ya) ya[2] += falta; else mez.push(['Idle_Loop', 0, falta]); }
    const M = mez.filter((x) => x[2] > 1e-3); cu.push(M.length === 1 ? [M[0][0], M[0][1]] : [M, 0]);
    const e: any = { u: k / (NK - 1) };
    if (g.p) { const [a, b, w] = tramo(g.p as any, fase), P: Record<string, number> = {}; for (const q of claves) P[q] = lerp(g.p[a][1][q] ?? 0, g.p[b][1][q] ?? 0, w); e.porte = P; }
    if (g.l || g.r) e.ik = { l: manoDe(g.l, fase, 1), r: manoDe(g.r, fase, -1) };
    if (g.a) e.arma = listaDe(g.a.map((x) => [x[0], x[1], x[2], x[3], x[4], x[5] ?? 0, x[6] ?? 0, x[7] ?? 1]), fase, 7);
    if (g.dos && (!g.ini || dosV(arma))) e.manoArma = [...listaDe(g.dos as any, fase, 2), 0, -1, 0.3]; else if (dm !== undefined) e.manoArma = [dm, Math.min(1, fase / 0.3) * (sigue || fase < 1.42 ? 1 : Math.max(0, 1 - (fase - 1.42) / 0.4)), 0.4, -1, 0.3];
    if (asta) e.hz = Math.min(1, (0.35 + fase) / 0.6) * (sigue || fase < 1.5 ? 1 : Math.max(0, 1 - (fase - 1.5) / 0.45));
    if (g.f && frasco) { e.frasco = fase <= g.f.hasta ? 1 : 0; e.frascoC = frasco; e.frascoK = g.f.k ? listaDe(g.f.k as any, fase, 1)[0] : 1; }
    est.push(e); }
  const P = base.porte ?? {}, porte = { '*': { ...(P['*'] ?? {}) }, atacar: {}, lanzar: {} } as any; delete porte['*'].giro; delete porte['*'].giroPecho; delete porte['*'].guardia;
  return { ...base, cuadros: cu, n: NK, medios: 0, acc, est, porte, tensa: null, agarre: undefined, agarreEsp: undefined, sangre: null, golpe: nombre };
}
/** Los golpes del monje con un arma en la mano: tres de verdad, cada uno en su cuadro (la clase pega tres veces en un ataque). */
function trio(R: Record<string, any>, clase: string, arma: string): any | null {
  const an = animClase(clase, 'atacar'), gs = an?.golpes; if (!gs?.length || !an) return null; const g = gs.map((c) => c / an.cuadros), L = /lanza|tridente|alabarda/.test(arma) ? ['estoca', 'barre', 'salta'] : ['sube', 'barre', 'salta'], base = R.atacar, cu: any[] = [];
  for (let k = 0; k < NK; k++) { const u = k / (NK - 1); let q = 0; while (q < g.length - 1 && u > (g[q] + g[q + 1]) / 2) q++; const de = q ? (g[q - 1] + g[q]) / 2 : 0, a = q < g.length - 1 ? (g[q] + g[q + 1]) / 2 : 1, G1 = GUIONES[L[q % L.length]], c = G1.c[0][1], t0 = G1.c[0][2], ti = G1.c[1][2], tz = G1.c[2][2];
    if (q === g.length - 1 && u > g[q] + (a - g[q]) * 0.5) { const w = (u - (g[q] + (a - g[q]) * 0.5)) / ((a - g[q]) * 0.5); cu.push([G1.c[3][1], lerp(G1.c[3][2], G1.c[4][2], w)]); continue; }
    cu.push([c, u <= g[q] ? lerp(q ? lerp(t0, ti, 0.35) : t0, ti, (u - de) / Math.max(1e-6, g[q] - de)) : lerp(ti, tz, (u - g[q]) / Math.max(1e-6, (a - g[q]) * (q === g.length - 1 ? 0.5 : 1)))]); }
  const P = base.porte ?? {}, porte = { '*': { ...(P['*'] ?? {}) } } as any; return { ...base, cuadros: cu, n: NK, medios: 0, est: cu.map((_, k) => ({ u: k / (NK - 1) })), porte, tensa: null, agarre: undefined, agarreEsp: undefined, sangre: null, golpe: 'trio' };
}
/** Las recetas de la clase con sus movimientos nuevos (`atacar#sube`, `lanzar#cielo`...), y la del arma de tiro si no es la suya. Se arman al pedirlas. */
export function conGolpes(R: Record<string, any>, clase: string, arma: string | undefined, todas: Record<string, any>): Record<string, any> {
  const o: Record<string, any> = { ...R };
  for (const acc of ['atacar', 'lanzar']) if (R[acc]) for (const [k, g] of Object.entries(GUIONES)) for (const fr of g.f ? ['', ...new Set(Object.values(FRASCO)), 'fuego_verde'] : ['']) { let r: any = null; Object.defineProperty(o, acc + '#' + k + (fr ? '@' + fr : ''), { enumerable: false, configurable: true, get: () => (r ??= receta(R, clase, acc, k, g, fr || 'fuego_verde', arma)) }); }
  if (R.atacar) for (const [k, A] of Object.entries(GUIONES)) if (A.sale) for (const [q, B] of Object.entries(GUIONES)) if (B.ini) { let r: any = null; Object.defineProperty(o, 'atacar#' + k + '>' + q, { enumerable: false, configurable: true, get: () => (r ??= receta(R, clase, 'atacar', k, enganche(A, B), undefined, arma)) }); }
  const otra = arma && DE_OTRA[arma]; if (otra && otra !== clase && todas[otra]?.atacar && !(clase === 'cazadora' && arma === 'ballesta')) o['atacar#tiro'] = { ...todas[otra].atacar, porte: R.atacar.porte, escala: R.atacar.escala, cabeza: R.atacar.cabeza };
  if (clase === 'monje' && arma && !/garra|puno|nudillo|vendas|cestus|katar/.test(arma)) { const t = trio(R, clase, arma); if (t) o['atacar#trio'] = t; }
  return o;
}
/** Los clips que va a pedir esta clase (para armar de antemano los espejados). */
export function clipsDe(clase: string): string[] { const L = new Set<string>(); if (clase === 'alquimista') for (const g of Object.values(GUIONES)) for (const [, c] of g.c) if (c.endsWith('~')) L.add(c); return [...L]; }

const S = { t: -9, n: 0, cual: '', hab: '', de: '', sigue: '' };
const TIPO_DE: Record<string, string> = {};
/** (mundo.ts la llena) de qué tipo es cada poder. */
export function anotarTipos(L: { id: string; tipo: string }[]) { for (const h of L) TIPO_DE[h.id] = h.tipo; }
/** Con qué movimiento va el golpe que empieza ahora. */
export function eligeGolpe(acc: string, hab: string | undefined, arma: string | undefined, combo: boolean, ahora: number, R: Record<string, any>): string {
  if (G.__unGolpe) return acc; const propio = !hab || hab === 'ataque';
  if (propio && R['atacar#tiro'] && acc === 'atacar') return 'atacar#tiro';
  if (combo && propio) return R['atacar#trio'] ? 'atacar#trio' : acc; // (el monje trae su combo de tres en un solo golpe)
  S.sigue = ''; const CAD = G.__cadenaVieja ? CADENA_V : CADENA, L = propio ? (acc === 'atacar' ? CAD[arma ?? ''] : undefined) : DE_PODER[hab!] ?? (acc === 'lanzar' && DE_TIPO[TIPO_DE[hab!]] ? [DE_TIPO[TIPO_DE[hab!]]] : undefined); if (!L?.length) return acc;
  const clave = propio ? 'a:' + arma : hab!; if (S.de !== clave || ahora - S.t > 1.5 || ahora < S.t) S.n = 0; else S.n++; S.de = clave; S.t = ahora;
  const k = L[S.n % L.length]; if (!k) return acc; const g = GUIONES[k]; if (acc === 'atacar' && !G.__cadenaVieja) { const id = 'atacar#' + k + '>' + L[(S.n + 1) % L.length]; if (R[id]) S.sigue = id; } return acc + '#' + k + (g?.f ? '@' + (FRASCO[hab ?? ''] ?? 'fuego_verde') : '');
}
/** El mismo golpe que se está dando, enganchado con el que sigue ('' si no engancha). */
export const enganchado = () => S.sigue;
/** El golpe sigue: mientras se pega seguido, la cadena no vuelve a empezar. */
export const sigueGolpe = (ahora: number) => { S.t = ahora; };
G.__golpesB = { GUIONES, CADENA, CADENA_V, DE_PODER, DE_TIPO, conGolpes, receta };
