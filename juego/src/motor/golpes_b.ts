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
}
// ------------------------------------------------------------------ cuerpo a cuerpo
const golpe = (c: string, a: number, i: number, z: number, r: [string, number, number], mas: Partial<Guion> = {}): Guion => ({ c: [[0, c, a], [1, c, i], [1.4, c, z], [1.44, r[0], r[1]], [2, r[0], r[2]]], ...mas });
const GUIONES: Record<string, Guion> = {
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
/** El orden en que encadena cada familia ('' es el golpe de siempre de la clase). */
const CADENA: Record<string, string[]> = {
  espada: ['', 'sube', 'barre', 'salta'], sable: ['', 'sube', 'barre', 'salta'], hacha: ['', 'barre', 'sube', 'salta'], maza: ['', 'barre', 'sube', 'salta'], cetro: ['', 'sube', 'barre'], hoz: ['sube', 'barre', 'salta'],
  mandoble: ['', 'giro', 'sube', 'mazazo'], hacha_doble: ['', 'giro', 'sube', 'mazazo'], martillo: ['', 'giro', 'mazazo'], guadana: ['giro', 'barre', 'mazazo'], alabarda: ['', 'giro', 'estoca', 'mazazo'],
  lanza: ['estoca', 'barre', 'estoca', 'salta'], tridente: ['estoca', 'barre', 'estoca'], daga: ['gancho', 'sube', 'barre'], baculo: ['', 'barre', 'salta'], frasco: ['tira', 'tira_bajo', 'tira_giro'],
};
/** El movimiento propio de cada poder (con varios, los alterna). Los que no están salen de su tipo (`DE_TIPO`). */
const DE_PODER: Record<string, string[]> = {
  // berserker
  tajo_salvaje: ['sube', 'barre'], doble_golpe: ['sube', 'barre'], hachazo_ancho: ['giro'], salto_lobo: ['salta'], desatar: ['giro'], ejecucion: ['mazazo'], desgarro: ['barre', 'sube'], sangria: ['estoca'], marea_roja: ['mazazo'], torrente_sangre: ['embiste'],
  rugido: ['grita'], bramido: ['grita'], alarido: ['grita'], canto_invierno: ['grita'], grito_guerra: ['grita'], ira_jarl: ['grita'], cuerno_ancestros: ['grita'], canto_remero: ['grita'], piel_hierro: ['nova'], pacto_herida: ['nova'], rio_carmesi: ['clava'],
  // templario
  golpe_sagrado: ['', 'salta'], celo: ['sube', 'barre'], filo_alba: ['sube'], carga: ['embiste'], corte_sello: ['barre'], juicio: ['salta'], sentencia_final: ['salta'], golpe_escudo: ['embiste'], egida_alba: ['bloquea'], campana_penitencia: ['clava'], cielo_abierto: ['bendice'], coro_sellos: ['bendice'], espadas_votivas: ['bendice'], martillo_bendito: ['giro'], saeta_fe: ['apunta'],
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
const DE_OTRA: Record<string, string> = { arco: 'cazadora', ballesta: 'alquimista' };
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

/** La receta de un guion para esta clase: NK cuadros con el impacto donde lo tiene el suyo. */
function receta(R: Record<string, any>, clase: string, acc: string, nombre: string, g: Guion, frasco?: string): any {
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
    if (g.dos) e.manoArma = [...listaDe(g.dos as any, fase, 2), 0, -1, 0.3];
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
  for (const acc of ['atacar', 'lanzar']) if (R[acc]) for (const [k, g] of Object.entries(GUIONES)) for (const fr of g.f ? ['', ...new Set(Object.values(FRASCO)), 'fuego_verde'] : ['']) { let r: any = null; Object.defineProperty(o, acc + '#' + k + (fr ? '@' + fr : ''), { enumerable: false, configurable: true, get: () => (r ??= receta(R, clase, acc, k, g, fr || 'fuego_verde')) }); }
  const otra = arma && DE_OTRA[arma]; if (otra && otra !== clase && todas[otra]?.atacar && !(clase === 'cazadora' && arma === 'ballesta')) o['atacar#tiro'] = { ...todas[otra].atacar, porte: R.atacar.porte, escala: R.atacar.escala, cabeza: R.atacar.cabeza };
  if (clase === 'monje' && arma && !/garra|puno|nudillo|vendas/.test(arma)) { const t = trio(R, clase, arma); if (t) o['atacar#trio'] = t; }
  return o;
}
/** Los clips que va a pedir esta clase (para armar de antemano los espejados). */
export function clipsDe(clase: string): string[] { const L = new Set<string>(); if (clase === 'alquimista') for (const g of Object.values(GUIONES)) for (const [, c] of g.c) if (c.endsWith('~')) L.add(c); return [...L]; }

const S = { t: -9, n: 0, cual: '', hab: '', de: '' };
const TIPO_DE: Record<string, string> = {};
/** (mundo.ts la llena) de qué tipo es cada poder. */
export function anotarTipos(L: { id: string; tipo: string }[]) { for (const h of L) TIPO_DE[h.id] = h.tipo; }
/** Con qué movimiento va el golpe que empieza ahora. */
export function eligeGolpe(acc: string, hab: string | undefined, arma: string | undefined, combo: boolean, ahora: number, R: Record<string, any>): string {
  if (G.__unGolpe) return acc; const propio = !hab || hab === 'ataque';
  if (propio && R['atacar#tiro'] && acc === 'atacar') return 'atacar#tiro';
  if (combo && propio) return R['atacar#trio'] ? 'atacar#trio' : acc; // (el monje trae su combo de tres en un solo golpe)
  const L = propio ? (acc === 'atacar' ? CADENA[arma ?? ''] : undefined) : DE_PODER[hab!] ?? (acc === 'lanzar' && DE_TIPO[TIPO_DE[hab!]] ? [DE_TIPO[TIPO_DE[hab!]]] : undefined); if (!L?.length) return acc;
  const clave = propio ? 'a:' + arma : hab!; if (S.de !== clave || ahora - S.t > 1.5 || ahora < S.t) S.n = 0; else S.n++; S.de = clave; S.t = ahora;
  const k = L[S.n % L.length]; if (!k) return acc; const g = GUIONES[k]; return acc + '#' + k + (g?.f ? '@' + (FRASCO[hab ?? ''] ?? 'fuego_verde') : '');
}
/** El golpe sigue: mientras se pega seguido, la cadena no vuelve a empezar. */
export const sigueGolpe = (ahora: number) => { S.t = ahora; };
G.__golpesB = { GUIONES, CADENA, DE_PODER, DE_TIPO, conGolpes, receta };
