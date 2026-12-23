// La partitura del juego (23 dic 2026, Rick: "Mejora los sonidos del juego... debes llevarlo a AAA todo"). La música de antes improvisaba con osciladores y trasponía la melodía con cada acorde, así
// que el tema nunca se reconocía. Ahora cada acto tiene su tema escrito, con su armonía, y todo lo suyo sale de ahí: el campamento lo canta con el arpa y la flauta, el mundo abierto lo deja caer
// de a ratos entre silencios, la mazmorra solo recuerda un pedazo en lo grave y el jefe lo trae en los metales. Las cuerdas y el coro llevan voces de verdad: cada una va a la nota más cercana del
// acorde que sigue y la que se repite no se vuelve a tocar. La pelea entra encima, en el mismo tono y encajada en el mismo pulso. Lo toca la orquesta grabada (`orquesta.ts`).
import { nota, golpe, pedirOrquesta, listaOrquesta, orquestaViva, type Pedido, type Sostenida, type ComoToca } from './orquesta';
const G = globalThis as any, R = Math.random, al = (a: number, b: number) => a + R() * (b - a);

const EO = [0, 2, 3, 5, 7, 8, 10], FR = [0, 1, 3, 5, 7, 8, 10], FD = [0, 1, 4, 5, 7, 8, 10], DO = [0, 2, 3, 5, 7, 9, 10], LO = [0, 1, 3, 5, 6, 8, 10], AR = [0, 2, 3, 5, 7, 8, 11];
// ------------------------------------------------------------------ los temas
/** Dos frases de cuatro compases: [grado de la escala, corcheas], y el acorde de cada compás. */
type Fr = [number, number][]; interface Tema { f: [Fr, Fr]; a: [number[], number[]] }
const TEMAS: Tema[] = [
  // 1 · el Réquiem: baja de la quinta a la tónica como quien se arrodilla, y la respuesta abre arriba y vuelve a caer
  { f: [[[4, 3], [5, 1], [4, 2], [2, 2], [3, 2], [2, 2], [0, 4], [0, 2], [2, 2], [4, 3], [3, 1], [2, 2], [1, 2], [0, 4]], [[7, 3], [6, 1], [5, 2], [4, 2], [5, 2], [2, 2], [4, 4], [3, 2], [2, 2], [1, 2], [2, 2], [0, 8]]], a: [[0, 5, 2, 3], [5, 0, 6, 0]] },
  // 2 · las arenas: da vueltas sobre la misma nota y el medio tono, como una caravana que no llega
  { f: [[[0, 3], [1, 1], [2, 2], [1, 1], [0, 1], [1, 2], [0, 6], [2, 2], [3, 1], [4, 3], [3, 1], [2, 1], [1, 2], [2, 1], [1, 1], [0, 4]], [[4, 3], [5, 1], [4, 2], [3, 1], [2, 1], [3, 2], [2, 1], [1, 1], [2, 4], [1, 3], [2, 1], [1, 1], [0, 1], [-1, 2], [0, 8]]], a: [[0, 1, 0, 1], [0, 0, 1, 0]] },
  // 3 · Yhuantl: salta, pregunta y contesta
  { f: [[[4, 1], [6, 1], [7, 4], [6, 2], [4, 3], [3, 1], [4, 4], [2, 1], [3, 1], [4, 3], [3, 1], [2, 2], [0, 8]], [[7, 2], [9, 1], [8, 1], [7, 2], [6, 2], [5, 2], [6, 1], [5, 1], [4, 4], [3, 2], [4, 1], [3, 1], [2, 2], [1, 2], [0, 8]]], a: [[0, 4, 2, 3], [0, 3, 6, 0]] },
  // 4 · los jarls: quintas abiertas, notas largas, un cuerno sobre la nieve
  { f: [[[0, 4], [4, 4], [3, 3], [2, 1], [4, 4], [7, 4], [6, 2], [4, 2], [5, 6], [4, 2]], [[4, 4], [7, 4], [8, 2], [7, 2], [6, 4], [5, 3], [4, 1], [2, 4], [0, 8]]], a: [[0, 3, 0, 5], [0, 6, 5, 0]] },
  // 5 · la Herida: medio tono que raspa y la quinta que no cierra
  { f: [[[0, 3], [1, 1], [0, 4], [2, 3], [1, 1], [0, 4], [4, 3], [3, 1], [2, 2], [1, 2], [0, 8]], [[4, 4], [5, 2], [4, 2], [3, 4], [2, 2], [3, 2], [1, 3], [0, 1], [1, 2], [2, 2], [0, 8]]], a: [[0, 1, 4, 0], [4, 3, 1, 0]] },
  // 6 · Ysmeral: se mece como un barco y termina siempre un paso arriba de donde debería
  { f: [[[4, 4], [3, 2], [2, 2], [3, 4], [1, 4], [2, 4], [1, 2], [0, 2], [1, 8]], [[4, 4], [5, 2], [4, 2], [3, 4], [2, 2], [1, 2], [2, 4], [1, 4], [0, 8]]], a: [[0, 1, 5, 6], [0, 3, 1, 0]] },
  // 7 · la Corona: sube escalón por escalón y se queda en la sensible, con sed
  { f: [[[0, 2], [2, 2], [4, 4], [5, 3], [4, 1], [3, 4], [2, 2], [4, 2], [7, 4], [6, 8]], [[7, 3], [8, 1], [9, 4], [8, 2], [7, 2], [6, 4], [5, 3], [4, 1], [3, 2], [2, 2], [0, 8]]], a: [[0, 3, 5, 4], [0, 4, 3, 0]] },
];
// ------------------------------------------------------------------ las obras
/** Una parte de la obra: cuántos compases y qué suena en ella (los números son cuánto). */
interface Parte { n: number; dron?: number; pad?: number; coro?: number; org?: number; mel?: 'solo' | 'grave' | 'metal' | 'agudo'; que?: 'tema' | 'pregunta' | 'respuesta' | 'cola'; vm?: number; paso?: number; arp?: number; perc?: number; color?: number; camp?: number; racimo?: number; bajo?: number; ost?: number; dos?: number }
const PARTES: Record<string, Parte> = {
  aire: { n: 4, dron: 1, color: 1 }, quieto: { n: 2, dron: 0.55 }, hondo: { n: 6, dron: 1, color: 1.3 },
  solo: { n: 8, dron: 0.8, mel: 'solo', que: 'tema', vm: 1, paso: 0.7 }, eco: { n: 4, dron: 0.8, mel: 'agudo', que: 'respuesta', vm: 0.6, color: 0.4 }, pregunta: { n: 4, dron: 0.9, mel: 'solo', que: 'pregunta', vm: 0.85, color: 0.5 },
  cuerdas: { n: 8, pad: 1, bajo: 1, mel: 'grave', que: 'tema', vm: 0.75 }, cuerdas2: { n: 8, pad: 1, bajo: 0.9, mel: 'solo', que: 'tema', vm: 0.95, dos: 0.6 }, coro: { n: 8, coro: 1, bajo: 0.8, camp: 1, dron: 0.4 }, coro2: { n: 8, coro: 0.9, pad: 0.7, bajo: 1, mel: 'solo', que: 'tema', vm: 1, camp: 0.7 }, organo: { n: 8, org: 1, camp: 0.8, bajo: 0.4 },
  marcha: { n: 8, dron: 0.6, perc: 1, ost: 0.7, mel: 'metal', que: 'tema', vm: 0.7, pad: 0.4 }, tambor: { n: 6, dron: 0.9, perc: 1, color: 0.6 },
  susurro: { n: 4, dron: 0.9, mel: 'grave', que: 'pregunta', vm: 0.7, color: 0.5 }, cola: { n: 4, dron: 0.8, mel: 'grave', que: 'cola', vm: 0.7 }, racimo: { n: 4, dron: 0.8, racimo: 1, color: 0.8 }, pulso: { n: 6, dron: 0.8, perc: 0.8, color: 0.7 },
  fogata: { n: 8, arp: 1, mel: 'solo', que: 'tema', vm: 0.9, pad: 0.35 }, fogata2: { n: 8, arp: 0.9, pad: 0.75, mel: 'grave', que: 'tema', vm: 0.6 }, brasas: { n: 4, arp: 0.8, dron: 0.4 }, noche: { n: 2, dron: 0.5, color: 0.3 },
  asalto: { n: 8, perc: 1, ost: 1, bajo: 1, mel: 'metal', que: 'tema', vm: 1 }, coral: { n: 8, perc: 0.85, coro: 1.2, ost: 0.7, bajo: 1, camp: 0.6, mel: 'solo', que: 'tema', vm: 0.8 }, tension: { n: 4, perc: 0.55, racimo: 1, ost: 0.5 }, furia: { n: 8, perc: 1.1, ost: 1.1, coro: 1, pad: 0.8, bajo: 1.2, mel: 'metal', que: 'tema', vm: 1.15, dos: 0.8 },
};
interface Plan {
  bpm: number; raiz: number; esc: number[]; tema: number; forma: string[]; solo: string[]; grave: string[]; metal: string[]; agudo: string[]; pad: [string, number, number][]; coro: 'a' | 'o' | 'u'; bajo: string;
  dron: [string, number, number][]; kit: string; arp: string; color: [string, number][]; campana: number; v: number; vd: number; vp: number; vm: number; vc: number; vk: number;
}
const CUERDAS: [string, number, number][] = [['violines', 62, 76], ['violas', 54, 68], ['chelos', 45, 59]], GRAVES: [string, number, number][] = [['violas', 55, 69], ['chelos', 48, 60], ['chelos', 40, 53]];
const COLOR_FUERA: [string, number][] = [['arpa', 2], ['campana', 1], ['plato_arco1', 1], ['roce1', 0.6], ['trompa', 0.7], ['gong_p', 0.5], ['coro', 0.8]], COLOR_BAJO: [string, number][] = [['roce1', 1.6], ['roce2', 1.6], ['raro1', 1], ['raro2', 0.7], ['plato_arco1', 1.2], ['plato_arco2', 1.2], ['gong_p', 1], ['arpa', 1], ['alto', 1], ['temblor', 1.4], ['coro', 0.6]];
const P = (p: Partial<Plan> & Pick<Plan, 'bpm' | 'raiz' | 'esc' | 'tema' | 'forma'>): Plan => ({ solo: ['violin'], grave: ['chelos'], metal: ['trompas'], agudo: ['flauta'], pad: CUERDAS, coro: 'o', bajo: 'contrabajo', dron: [['contrabajo', 0, 1], ['chelos', 7, 0.45]], kit: 'lejano', arp: 'laud', color: COLOR_FUERA, campana: 0.3, v: 1, vd: 1, vp: 1, vm: 1, vc: 1, vk: 1, ...p });
const F = (s: string) => s.split(' ');
const FUERA = F('aire solo aire cuerdas eco aire coro quieto cuerdas2 aire marcha'), HONDA = F('hondo susurro hondo racimo pulso hondo pregunta quieto racimo cola'), CAMPO = F('fogata brasas fogata2 noche');
const OBRAS: Record<string, Plan> = {
  menu: P({ bpm: 54, raiz: 38, esc: EO, tema: 0, forma: F('organo solo coro2 quieto cuerdas2 organo coro'), solo: ['violin', 'chelos'], campana: 0.5, v: 0.95 }),
  intro: P({ bpm: 50, raiz: 36, esc: AR, tema: 0, forma: F('aire solo cuerdas2 coro2 marcha'), solo: ['chelos', 'violin'], kit: 'marcha', v: 0.9 }),
  campamento1: P({ v: 0.82, bpm: 66, raiz: 40, esc: EO, tema: 0, forma: CAMPO, solo: ['flauta', 'violin', 'oboe'], pad: GRAVES, dron: [['chelos', 0, 0.7], ['violas', 7, 0.5]], campana: 0.1 }),
  campamento2: P({ v: 0.82, bpm: 62, raiz: 38, esc: FD, tema: 1, forma: CAMPO, solo: ['flauta'], grave: ['fagot'], pad: GRAVES, dron: [['chelos', 0, 0.8], ['violas', 7, 0.5]], kit: 'marco_p', campana: 0 }),
  campamento3: P({ v: 0.82, bpm: 70, raiz: 43, esc: DO, tema: 2, forma: CAMPO, solo: ['flauta', 'violin'], pad: GRAVES, dron: [['chelos', 0, 0.7], ['violas', 7, 0.5]], campana: 0 }),
  campamento4: P({ v: 0.82, bpm: 58, raiz: 41, esc: EO, tema: 3, forma: CAMPO, solo: ['violin', 'trompas'], pad: GRAVES, dron: [['chelos', 0, 0.7], ['violas', 7, 0.6]], campana: 0.1 }),
  campamento5: P({ v: 0.82, bpm: 54, raiz: 37, esc: FR, tema: 4, forma: CAMPO, solo: ['chelos', 'violin'], grave: ['fagot'], pad: GRAVES, dron: [['contrabajo', 0, 0.8], ['chelos', 7, 0.5]], campana: 0.1 }),
  campamento6: P({ v: 0.82, bpm: 52, raiz: 36, esc: EO, tema: 5, forma: CAMPO, solo: ['oboe', 'violin'], pad: GRAVES, dron: [['contrabajo', 0, 0.7], ['chelos', 7, 0.5]], campana: 0.35 }),
  campamento7: P({ v: 0.82, bpm: 50, raiz: 38, esc: DO, tema: 6, forma: CAMPO, solo: ['flauta', 'violin'], pad: GRAVES, arp: 'arpa', dron: [['chelos', 0, 0.6], ['coro_u', 19, 0.4]], campana: 0.15 }),
  acto1: P({ bpm: 58, raiz: 38, esc: EO, tema: 0, forma: FUERA, solo: ['violin', 'oboe', 'flauta'], grave: ['chelos', 'fagot'], agudo: ['flauta', 'oboe'], campana: 0.4, kit: 'lejano', color: [['laud', 2], ['arpa', 1], ['campana', 1], ['plato_arco1', 1], ['roce1', 0.6], ['trompa', 0.7], ['gong_p', 0.5], ['coro', 0.8]] }),
  acto2: P({ bpm: 72, raiz: 40, esc: FD, tema: 1, forma: F('aire solo aire tambor eco cuerdas aire marcha quieto solo'), solo: ['laud', 'flauta', 'oboe'], grave: ['fagot', 'chelos'], agudo: ['laud', 'flauta'], pad: GRAVES, coro: 'u', campana: 0, kit: 'marco', dron: [['chelos', -4, 0.9], ['violas', 7, 0.35]], color: [['laud', 3], ['plato_arco1', 1], ['roce1', 1], ['gong_p', 0.6], ['trompa', 0.3], ['alto', 0.6]] }),
  acto3: P({ bpm: 76, raiz: 36, esc: DO, tema: 2, forma: F('aire tambor solo aire eco cuerdas tambor quieto marcha aire'), solo: ['flauta'], grave: ['fagot', 'chelos'], agudo: ['flauta'], pad: GRAVES, coro: 'u', campana: 0, kit: 'humeda', dron: [['contrabajo', 0, 1], ['chelos', 7, 0.4]], color: [['tronco', 3], ['arpa', 1], ['roce2', 1], ['raro1', 0.7], ['coro', 1], ['plato_arco2', 0.6]] }),
  acto4: P({ bpm: 48, raiz: 39, esc: EO, tema: 3, forma: F('aire solo aire cuerdas aire coro quieto marcha eco'), solo: ['trompas', 'violin'], grave: ['chelos'], agudo: ['glock'], coro: 'u', campana: 0.1, kit: 'jarl', dron: [['contrabajo', 0, 0.8], ['violines', 24, 0.22]], color: [['glock', 2], ['trompa', 2], ['plato_arco1', 1.4], ['alto', 1.4], ['gong_p', 0.6], ['bombo', 0.7]] }),
  acto5: P({ bpm: 56, raiz: 35, esc: LO, tema: 4, forma: F('aire racimo solo tambor aire cuerdas racimo coro quieto marcha'), solo: ['fagot', 'chelos'], grave: ['trombones', 'chelos'], metal: ['trombones'], agudo: ['violin'], pad: GRAVES, coro: 'a', campana: 0.1, kit: 'latido', dron: [['contrabajo', 0, 1], ['tremolo_bajo', 0, 0.5]], color: [['temblor', 2], ['roce1', 1.4], ['roce2', 1.4], ['gong_p', 1.4], ['raro2', 1], ['alto', 1], ['bombo', 1]] }),
  acto6: P({ bpm: 50, raiz: 34, esc: FR, tema: 5, forma: F('aire solo coro aire cuerdas eco organo quieto cuerdas2'), solo: ['oboe', 'violin', 'chelos'], grave: ['chelos', 'fagot'], coro: 'u', campana: 0.65, kit: 'lejano', dron: [['organo_pedal', 12, 0.7], ['chelos', 7, 0.4]], color: [['campana', 3], ['arpa', 1], ['roce1', 1], ['plato_arco2', 1], ['coro', 1.4], ['gong_p', 0.7]] }),
  acto7: P({ bpm: 46, raiz: 33, esc: AR, tema: 6, forma: F('aire coro solo aire coro2 eco quieto organo cuerdas2'), solo: ['violin', 'flauta'], grave: ['chelos'], agudo: ['glock'], coro: 'a', campana: 0.25, kit: 'latido', dron: [['organo_pedal', 12, 0.6], ['coro_u', 24, 0.5]], color: [['glock', 2], ['coro', 2], ['arpa', 1.6], ['plato_arco1', 1.2], ['alto', 1], ['gong_p', 0.6]] }),
  mazmorra: P({ bpm: 52, raiz: 37, esc: FR, tema: 0, forma: HONDA, solo: ['oboe', 'violin', 'flauta'], grave: ['fagot', 'chelos'], pad: GRAVES, coro: 'u', campana: 0.15, kit: 'pulso', color: COLOR_BAJO }),
  mazmorra2: P({ bpm: 50, raiz: 38, esc: FD, tema: 1, forma: HONDA, solo: ['flauta', 'laud'], grave: ['fagot'], pad: GRAVES, coro: 'u', campana: 0, kit: 'pulso2', color: COLOR_BAJO, dron: [['contrabajo', 0, 1], ['violas', 14, 0.3]] }),
  mazmorra3: P({ bpm: 54, raiz: 36, esc: DO, tema: 2, forma: HONDA, solo: ['flauta'], grave: ['fagot'], pad: GRAVES, coro: 'u', campana: 0, kit: 'pulso3', color: [...COLOR_BAJO, ['tronco', 2]] }),
  mazmorra4: P({ bpm: 48, raiz: 40, esc: EO, tema: 3, forma: HONDA, solo: ['trompas', 'violin'], grave: ['chelos'], pad: GRAVES, coro: 'u', campana: 0.1, kit: 'pulso', color: [...COLOR_BAJO, ['glock', 2], ['alto', 1.4]], dron: [['contrabajo', 0, 0.9], ['violines', 24, 0.2]] }),
  mazmorra5: P({ bpm: 56, raiz: 34, esc: LO, tema: 4, forma: HONDA, solo: ['chelos'], grave: ['trombones', 'fagot'], pad: GRAVES, coro: 'a', campana: 0, kit: 'latido', color: [...COLOR_BAJO, ['bombo', 1.4]], dron: [['contrabajo', 0, 1], ['tremolo_bajo', 0, 0.45]] }),
  mazmorra6: P({ bpm: 46, raiz: 37, esc: FR, tema: 5, forma: HONDA, solo: ['oboe', 'violin'], grave: ['chelos'], pad: GRAVES, coro: 'u', campana: 0.4, kit: 'pulso', color: [...COLOR_BAJO, ['campana', 3], ['coro', 1]], dron: [['organo_pedal', 0, 0.7], ['contrabajo', 0, 0.6]] }),
  mazmorra7: P({ bpm: 50, raiz: 41, esc: AR, tema: 6, forma: F('hondo coro susurro hondo racimo quieto pregunta organo'), solo: ['violin', 'flauta'], grave: ['chelos'], coro: 'a', campana: 0.2, kit: 'latido', color: [...COLOR_BAJO, ['glock', 2], ['coro', 2]], dron: [['organo_pedal', 0, 0.7], ['coro_u', 12, 0.4]] }),
};
/** La pelea con cada jefe: el tema de su acto en los metales, sus tambores y su lugar en el órgano, el coro o las campanas. */
const JEFE = (p: Partial<Plan> & Pick<Plan, 'bpm' | 'raiz' | 'esc' | 'tema'>): Plan => P({ forma: F('asalto coral tension furia'), solo: ['violines'], metal: ['trombones'], pad: CUERDAS, coro: 'a', dron: [['tremolo_bajo', 0, 0.8]], color: [], campana: 0.3, v: 0.95, ...p });
const JEFES: Record<number, Plan> = {
  1: JEFE({ bpm: 88, raiz: 38, esc: AR, tema: 0, kit: 'jefe1', campana: 0.6 }), 2: JEFE({ bpm: 100, raiz: 40, esc: FD, tema: 1, kit: 'jefe2', metal: ['trombones', 'trompas'], campana: 0 }), 3: JEFE({ bpm: 104, raiz: 36, esc: DO, tema: 2, kit: 'jefe3', coro: 'u', campana: 0 }),
  4: JEFE({ bpm: 80, raiz: 39, esc: EO, tema: 3, kit: 'jefe4', metal: ['trompas', 'trombones'], campana: 0.1 }), 5: JEFE({ bpm: 92, raiz: 35, esc: LO, tema: 4, kit: 'jefe5', campana: 0 }), 6: JEFE({ bpm: 76, raiz: 34, esc: FR, tema: 5, kit: 'jefe6', coro: 'o', campana: 1 }), 7: JEFE({ bpm: 84, raiz: 33, esc: AR, tema: 6, kit: 'jefe7', campana: 0.4, v: 1 }),
};
export const actoDe = (id: string): number => { const m = /(\d)$/.exec(id); return m ? +m[1] : 1; };
export const hayObra = (id: string) => orquestaViva() && (id in OBRAS || id === 'jefe');
const planDe = (id: string, acto: number): Plan => (id === 'jefe' ? JEFES[acto] ?? JEFES[1] : OBRAS[id]);
// ------------------------------------------------------------------ la percusión
/** Dieciséis corcheas (dos compases) por golpe: el número es qué tan fuerte. */
type Fila = [string, number, string];
const KITS: Record<string, Fila[]> = {
  lejano: [['gigante_p', 0.92, '7.......3.......'], ['bombo_p', 1, '........4.......']], marcha: [['gigante_m', 1, '7.....4.6...3.4.'], ['timbal1', 1, '5.......5.......'], ['mano_p', 1, '..2.3.2...2.3.22']],
  marco: [['mano_m', 0.95, '7...5...7..4.5..'], ['mano_p', 1.45, '.4.45.4..4.45.44'], ['aro', 1.15, '..2...3...2...32']], marco_p: [['mano_p', 0.95, '5.......5..3....'], ['mano_p', 1.5, '..2..2....2...2.']],
  humeda: [['tronco1', 0.92, '6..4..5.6..4.3..'], ['tronco2', 1, '..3..4....3..5.3'], ['tronco3', 1, '....4......3....'], ['gigante_p', 1, '6.......5.....3.']], jarl: [['bombo_m', 0.95, '7.......5.......'], ['gigante_m', 0.9, '......4.......5.'], ['timbal2', 1, '........4...3...']],
  latido: [['bombo_p', 1, '7.......7.......'], ['bombo_p', 1.08, '.5.......5......']], pulso: [['bombo_p', 0.95, '6.......4.......'], ['mano_p', 0.8, '......2.......3.']], pulso2: [['mano_p', 0.85, '5.....3.5.......'], ['aro', 0.9, '...2.......2....']], pulso3: [['tronco1', 0.85, '5.....3.4.......'], ['tronco2', 0.9, '...2......3.....']],
  jefe1: [['gigante_f', 1, '9..5..8.9..5..86'], ['timbal1', 1, '8.......7...5...'], ['bombo_f', 1, '8.......8.......']], jefe2: [['mano_f', 0.95, '9..6..8.9.6.7.66'], ['mano_m', 1.45, '.44.54.4.44.5455'], ['gigante_f', 1, '9.......8...6...']], jefe3: [['gigante_f', 1, '9...6.7.9...6.7.'], ['tronco1', 0.95, '7.65.76.7.65.767'], ['tronco3', 1, '..5...5...5..655']],
  jefe4: [['bombo_f', 1, '9.......9.....6.'], ['gigante_f', 0.9, '7...6...7..66...'], ['timbal2', 1, '..5...5...5...55']], jefe5: [['timbal1', 0.95, '9..5..8.9..5.755'], ['bombo_f', 1, '9.......8.......'], ['gigante_f', 1.1, '...6..6....6..67']], jefe6: [['bombo_f', 1, '9.......8.......'], ['timbal3', 1, '8..5....8..5..5.'], ['gigante_m', 1, '....6.6.....6.66']], jefe7: [['gigante_f', 1, '9...6.6.9...6.67'], ['timbal2', 1, '8..6..6.8..6..66'], ['bombo_f', 1, '9.......9.......']],
};
/** La pelea contra lo común: dieciséis pasos (un tercio o un cuarto de corchea) y desde qué intensidad entra cada cosa. */
const GUERRA: Record<number, { k: [string, number, string, number][]; o: string; cab: string }> = {
  1: { k: [['gigante_f', 1, '8.....5.7...4...', 0], ['gigante_m', 1.25, '...3......4...35', 0.35], ['timbal1', 1, '6.......5.......', 0.5], ['aro', 1, '....2.......2.2.', 0.62]], o: '0 0 4 0 0 5 4 0 0 0 4 0 2 1 0 -1', cab: 'trombones' },
  2: { k: [['mano_f', 0.9, '7..4..7.7..4.6..', 0], ['mano_p', 1.5, '..4.44.4..4.4445', 0.2], ['gigante_f', 1, '8.......7.......', 0.5], ['aro', 1.1, '....3.......3..3', 0.6]], o: '0 . 0 1 0 . 2 1 0 . 0 1 0 -1 0 1', cab: 'trompas' },
  3: { k: [['tronco1', 0.9, '7.4.5.4.7.4.5.45', 0], ['tronco2', 1, '..5...4...5..4.5', 0.25], ['gigante_f', 1, '8.....6.8...6...', 0.4], ['tronco3', 1.05, '....4..4....4.44', 0.6]], o: '0 . 4 . 3 . 4 2 0 . 4 . 5 4 3 2', cab: 'trombones' },
  4: { k: [['bombo_f', 1, '8.......7...4...', 0], ['gigante_f', 0.9, '......5.......6.', 0.3], ['timbal2', 1, '6...4...6...4.4.', 0.55]], o: '0 . 0 0 . 0 0 . 0 . 0 2 . 1 0 .', cab: 'trompas' },
  5: { k: [['timbal1', 0.94, '8...3...8..44...', 0], ['bombo_m', 1, '7.......7.......', 0], ['gigante_f', 1.1, '...4..4....4..46', 0.4], ['aro', 0.9, '..3...3...3...33', 0.65]], o: '0 0 1 0 0 4 0 1 0 0 1 0 5 4 1 0', cab: 'trombones' },
  6: { k: [['timbal3', 1, '7.....4.7.......', 0], ['bombo_m', 1, '7.......6.......', 0], ['gigante_m', 1, '....5.......5.55', 0.4]], o: '0 . 1 0 . 1 0 . 3 . 1 0 . 1 -1 .', cab: 'trombones' },
  7: { k: [['timbal2', 1, '7...4.4.7...4.4.', 0], ['gigante_f', 1, '8.......8.....5.', 0], ['aro', 1, '..3...3...3...34', 0.5]], o: '0 4 7 4 0 4 8 4 0 4 7 4 6 4 3 1', cab: 'trombones' },
};
const RAZON: Record<number, number> = { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 4, 7: 4 };
// ------------------------------------------------------------------ dónde se sienta cada uno: a qué lado, cuánto suena y cuánta nave se le oye
const SILLA: Record<string, [number, number, number]> = { violin: [-0.2, 1.05, 0.55], violines: [-0.5, 1, 0.6], violas: [0.1, 1, 0.55], chelos: [0.38, 1, 0.45], chelos_f: [0.38, 1, 0.45], contrabajo: [0.5, 1.1, 0.3], tremolo: [0.35, 1, 0.5], tremolo_bajo: [0.45, 1, 0.45], flauta: [-0.12, 0.85, 0.65], fagot: [0.2, 0.95, 0.5], organo: [0, 0.95, 0.6], organo_pedal: [0, 1.1, 0.4], organo_f: [0, 1, 0.6], trompas: [-0.4, 0.95, 0.75], trombones: [0.42, 0.95, 0.55], arpa: [-0.5, 1, 0.4], laud: [-0.28, 1, 0.32], oboe: [0.02, 0.85, 0.6], pizz: [0.35, 1, 0.35], spic: [0.36, 1, 0.28], spic2: [0.3, 1, 0.28], glock: [-0.32, 0.55, 0.75], campanas: [0.28, 0.8, 0.85], coro_a: [0, 1, 0.8], coro_o: [0, 1, 0.8], coro_u: [0, 1, 0.85], golpes: [0.05, 1, 0.38] };
/** Dónde suena bien cada solista. */
const RANGO: Record<string, [number, number]> = { violin: [60, 86], violines: [60, 84], violas: [50, 74], chelos: [40, 66], flauta: [64, 88], fagot: [42, 66], trompas: [43, 66], trombones: [38, 62], arpa: [48, 84], laud: [50, 76], oboe: [62, 84], glock: [79, 100], organo: [50, 76], coro_a: [55, 76], coro_o: [55, 76], coro_u: [55, 76], tremolo: [38, 64] };
const SUENA_UNA_VEZ = /arpa|laud|pizz|spic|glock|campanas/;

interface Voz { s: Sostenida; m: number; desde: number }
export interface Obra { id: string; acto: number; p: Plan; ac: BaseAudioContext; sal: GainNode; eco: GainNode; can: Map<string, GainNode>; bus: Record<string, GainNode>; pide: Pedido; viva: boolean; paso: number; sd: number; parte: Parte; nom: string; iF: number; cp: number; vuelta: number; mel: ({ d: number; l: number; v: number } | null)[]; inst: string; oct: number; arm: number[]; voces: Map<string, Voz>; ultColor: string; calma: number; corre: number; hizo: string[] }

const grado = (p: Plan, d: number): number => { const n = p.esc.length, o = Math.floor(d / n); return p.raiz + p.esc[((d % n) + n) % n] + 12 * o; };
/** Lo que la obra va a tocar, para bajarlo antes. */
function pedido(p: Plan, id: string): Pedido {
  const q: Record<string, any> = {}, suma = (i: string, a: number, b: number) => { const r = q[i]; q[i] = r ? [Math.min(r[0], a), Math.max(r[1], b)] : [a, b]; }, partes = p.forma.map((f) => PARTES[f]), usa = (f: (x: Parte) => any) => partes.some(f);
  for (const [i, s] of p.dron) suma(i, p.raiz + s, p.raiz + s); if (usa((x) => x.pad)) for (const [i, a, b] of p.pad) suma(i, a, b); if (usa((x) => x.bajo)) suma(p.bajo, 31, 45); if (usa((x) => x.coro)) suma('coro_' + p.coro, 48, 74); if (usa((x) => x.org)) { suma('organo', 48, 74); suma('organo_pedal', 36, 48); }
  for (const [k, l] of [['solo', p.solo], ['grave', p.grave], ['metal', p.metal], ['agudo', p.agudo]] as [string, string[]][]) if (usa((x) => x.mel === k)) for (const i of l) { const r = RANGO[i] ?? [50, 74]; suma(i, r[0] + 4, r[1] - 4); }
  if (usa((x) => x.arp)) suma(p.arp, 38, 74); if (usa((x) => x.paso)) suma('pizz', 38, 50); if (usa((x) => x.ost)) { suma('spic', p.raiz + 5, p.raiz + 20); suma('spic2', p.raiz + 5, p.raiz + 20); } if (usa((x) => x.racimo)) { suma('tremolo_bajo', p.raiz, p.raiz + 6); suma('tremolo', p.raiz + 12, p.raiz + 20); } if (p.campana > 0) suma('campanas', 60, 77);
  const g = new Set<string>(); if (usa((x) => x.perc)) for (const [n] of KITS[p.kit] ?? []) g.add(n); if (usa((x) => x.color)) for (const [n] of p.color) { if (n === 'arpa' || n === 'laud') suma(n, 38, 68); else if (n === 'campana') suma('campanas', 60, 77); else if (n === 'glock') suma('glock', 81, 98); else if (n === 'coro') suma('coro_u', 55, 70); else if (n === 'trompa') suma('trompas', 45, 60); else if (n === 'alto') suma('violines', 76, 84); else if (n === 'temblor') suma('tremolo_bajo', p.raiz, p.raiz + 6); else if (n === 'tronco') { g.add('tronco1'); g.add('tronco2'); g.add('tronco3'); } else if (n === 'bombo') g.add('bombo_p'); else g.add(n); }
  if (usa((x) => x.racimo)) g.add('plato_sube'); if (id === 'jefe') { g.add('gong_m'); g.add('redoble'); } if (g.size) q.golpes = [...g]; return q;
}
/** Lo que hace falta para que la pelea de ese acto entre sin demora. */
export function pedidoGuerra(id: string): Pedido { const a = actoDe(id), p = OBRAS[id] ?? OBRAS.acto1, w = GUERRA[a]; return { spic: [p.raiz + 5, p.raiz + 20], spic2: [p.raiz + 5, p.raiz + 20], [w.cab]: [p.raiz + 5, p.raiz + 19], golpes: [...w.k.map((f) => f[0]), 'gong_p'] }; }

/** Lo que sube todo lo de la orquesta para quedar donde tiene que quedar (medido con t4170 y t4171 contra el ambiente y los golpes). */
const NIVEL = 2.2;
/** Por dónde empieza: siempre en una parte tranquila, pero no siempre la misma. */
const arranque = (id: string, p: Plan) => { if (/jefe|menu|intro/.test(id)) return 0; const l = p.forma.map((f, i) => [f, i] as [string, number]).filter(([f]) => /^(aire|hondo|fogata)$/.test(f)); return l.length ? l[Math.floor(R() * l.length)][1] : 0; };
export function crearObra(ac: BaseAudioContext, id: string, acto: number, dest: AudioNode, reverb: AudioNode): Obra {
  const p = planDe(id, acto), g = (v: number, d: AudioNode) => { const n = ac.createGain(); n.gain.value = v; n.connect(d); return n; }, sal = g(p.v * NIVEL, dest), eco = g(p.v * NIVEL, reverb), bus: Record<string, GainNode> = {}; for (const k of ['dron', 'pad', 'mel', 'perc']) bus[k] = g(1, sal); for (const k of ['dron', 'pad', 'mel', 'perc']) bus['e' + k] = g(1, eco);
  const o: Obra = { id, acto, p, ac, sal, eco, can: new Map(), bus, pide: pedido(p, id), viva: false, paso: 0, sd: 30 / p.bpm, parte: PARTES.quieto, nom: '', iF: arranque(id, p) - 1, cp: 99, vuelta: Math.floor(R() * 6), mel: [], inst: '', oct: 0, arm: [0, 0, 0, 0], voces: new Map(), ultColor: '', calma: 0, corre: 0, hizo: [] };
  pedirOrquesta(o.pide); if (id !== 'jefe' && !/menu|intro|campamento/.test(id)) setTimeout(() => pedirOrquesta(pedidoGuerra(id)), 2500); return o;
}
export const listaObra = (o: Obra) => listaOrquesta(o.pide);
/** El puesto del instrumento en la nave: su lado, su nivel y su eco. */
function canal(o: Obra, b: string, inst: string): GainNode {
  const k = b + ':' + inst; let c = o.can.get(k); if (c) return c; const [pan, g, e] = SILLA[inst] ?? [0, 1, 0.5]; c = o.ac.createGain(); c.gain.value = g; let s: AudioNode = c; if ((o.ac as any).createStereoPanner) { const q = o.ac.createStereoPanner(); q.pan.value = pan; c.connect(q); s = q; } s.connect(o.bus[b]); const env = o.ac.createGain(); env.gain.value = e; s.connect(env); env.connect(o.bus['e' + b]); o.can.set(k, c); return c;
}
const anota = (o: Obra, s: string) => { o.hizo.push(s); if (o.hizo.length > 400) o.hizo.splice(0, 200); };
/** La nota de una voz que se sostiene: si ya la tenía no se vuelve a tocar (hasta que lleva mucho: entonces cambia de arco). */
function voz(o: Obra, k: string, b: string, inst: string, m: number, t: number, v: number, at: number, rel: number, tope = 3) {
  const q = o.voces.get(k), cp = Math.floor(o.paso / 8); if (q && q.m === m && cp - q.desde < tope) { q.s.g.gain.setTargetAtTime(v, t, 0.6); return; } if (q) q.s.parar(t + 0.02, rel);
  const s = nota(o.ac, inst, canal(o, b, inst), t + al(0, 0.03), m, null, v, { at, rel, medio: true, cent: al(-5, 5) }); if (s) o.voces.set(k, { s, m, desde: cp }); else o.voces.delete(k);
}
function calla(o: Obra, pref: string, t: number, rel = 2) { for (const [k, q] of o.voces) if (k.startsWith(pref)) { q.s.parar(t, rel); o.voces.delete(k); } }
/** Reparte el acorde entre las voces: cada una a la nota más cercana de la que tenía, sin cruzarse, con la tercera adentro. */
function reparte(p: Plan, raizAc: number, prev: (number | undefined)[], rangos: [number, number][]): number[] {
  const pc = [0, 2, 4].map((d) => ((grado(p, raizAc + d) % 12) + 12) % 12), ops = rangos.map(([a, b]) => { const l: number[] = []; for (let m = a; m <= b; m++) if (pc.includes(m % 12)) l.push(m); return l; }); let mejor: number[] = ops.map((l) => l[0]), pt = 1e9; const cur: number[] = [];
  const va = (i: number, s: number) => {
    if (s >= pt) return; if (i === ops.length) { const h = new Set(cur.map((m) => m % 12)); s += (h.has(pc[1]) ? 0 : 7) + (h.has(pc[0]) ? 0 : 2.5) + (h.has(pc[2]) ? 0 : 1.5); for (let a = 0; a < cur.length; a++) for (let b = a + 1; b < cur.length; b++) { const q = prev[a], w = prev[b]; if (q !== undefined && w !== undefined && q !== cur[a] && w !== cur[b] && (cur[a] - cur[b]) % 12 === (q - w) % 12 && [0, 7].includes((cur[a] - cur[b]) % 12)) s += 2.5; } if (s < pt) { pt = s; mejor = [...cur]; } return; }
    for (const m of ops[i]) { const c = (rangos[i][0] + rangos[i][1]) / 2, q = prev[i], d = q === undefined ? Math.abs(m - c) * 0.6 : Math.abs(m - q) + Math.abs(m - c) * 0.12, x = i ? cur[i - 1] - m : 5; cur[i] = m; va(i + 1, s + d + (x <= 0 ? 14 : x < 3 ? 3 : x > 14 ? 3 : 0)); }
  }; va(0, 0); return mejor;
}
const sinTope = (f: Fr, desde: number, hasta: number): Fr => { const r: Fr = []; let s = 0; for (const [d, l] of f) { if (s >= desde && s < hasta) r.push([d, Math.min(l, hasta - s)]); s += l; } return r; };
function nuevaFrase(o: Obra, t: number) {
  const { p, parte: q } = o, T = TEMAS[p.tema], i = Math.floor(o.cp / 4) % 2, ev: Obra['mel'] = new Array(32).fill(null); let f: Fr = [], off = 0, largo = 1; o.arm = T.a[i];
  if (q.que === 'tema') f = T.f[i]; else if (q.que === 'pregunta') f = sinTope(T.f[0], 0, 16); else if (q.que === 'respuesta') { f = sinTope(T.f[1], 16, 32); off = 8; o.arm = T.a[1]; } else if (q.que === 'cola') { f = sinTope(T.f[1], 16, 32); largo = 2; const a = T.a[1]; o.arm = [a[2], a[2], a[3], a[3]]; }
  let s = off; const top = Math.max(...f.map((x) => x[0]), 0); for (const [d, l] of f) { if (s < 32) ev[s] = { d, l: Math.min(l * largo, 32 - s), v: 0.56 + 0.36 * Math.sin((Math.PI * (s - off + 3)) / 35) + (d === top ? 0.12 : 0) + (s % 8 === 0 ? 0.05 : 0) }; s += l * largo; } o.mel = ev;
  if (q.mel && o.cp % 8 === 0) { const l = p[q.mel]; o.inst = l[o.vuelta % l.length]; } if (f.length) { const m = f.map((x) => grado(p, x[0])), [a, b] = RANGO[o.inst] ?? [50, 74], med = (Math.min(...m) + Math.max(...m)) / 2; let k = Math.round(((a + b) / 2 - med) / 12); while (Math.max(...m) + 12 * k > b + 2) k--; while (Math.min(...m) + 12 * k < a - 2) k++; o.oct = 12 * k; }
  // (el fraseo: las cuerdas y el coro crecen hasta el tercer compás y se van)
  const B = o.sd * 8; for (const g of [o.bus.pad.gain, o.bus.epad.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(0.42, t, 0.5); g.setTargetAtTime(1.08, t + B * 0.8, B * 0.75); g.setTargetAtTime(0.32, t + B * 3, B * 0.45); }
}
function nuevaParte(o: Obra, t: number) {
  const { p } = o; o.iF = (o.iF + 1) % p.forma.length; if (o.iF === 0) o.vuelta++; o.vuelta += o.parte.mel ? 1 : 0; o.nom = p.forma[o.iF]; o.parte = PARTES[o.nom]; o.cp = 0; const q = o.parte; anota(o, `[${o.nom}]`);
  if (!q.pad) calla(o, 'pad', t, 3); if (!q.coro) calla(o, 'coro', t, 3.4); if (!q.org) calla(o, 'org', t, 2.4); if (!q.bajo) calla(o, 'bajo', t, 2.4); if (!q.dron) calla(o, 'dron', t, 4); if (!q.racimo) calla(o, 'rac', t, 2.6);
}
function compas(o: Obra, t: number) {
  const { p, parte: q } = o, B = o.sd * 8, ch = o.arm[o.cp % 4];
  // (bajo tierra y solo, el dron se corre a la nota de al lado por un compás o dos y vuelve: algo se movió)
  if (q.dron && !q.pad && !q.mel && !q.coro && !q.org && !q.bajo) { if (o.cp % 2 === 0) o.corre = o.cp && !o.corre && R() < 0.42 ? grado(p, R() < 0.6 ? 1 : -1) - p.raiz : 0; } else o.corre = 0;
  if (q.dron) p.dron.forEach(([i, s, v], n) => { let m = p.raiz + s + o.corre; const r = i === 'contrabajo' ? [30, 50] : [28, 90]; while (m < r[0]) m += 12; while (m > r[1]) m -= 12; voz(o, 'dron' + n, 'dron', i, m, t + n * 0.4, 0.13 * v * p.vd * q.dron! * al(0.8, 1.15), 2.6, 3.4, 3 + n); });
  if (q.pad) { const l = p.pad, prev = l.map((_, i) => o.voces.get('pad' + i)?.m), m = reparte(p, ch, prev, l.map((x) => [x[1], x[2]])); m.forEach((x, i) => voz(o, 'pad' + i, 'pad', l[i][0], x, t, 0.115 * p.vp * q.pad! * (i ? 1 : 0.85), 0.85, 1.5)); anota(o, 'pad ' + m.join(',')); }
  if (q.coro) { const I = 'coro_' + p.coro, R3: [number, number][] = [[62, 74], [55, 68], [48, 61]], prev = R3.map((_, i) => o.voces.get('coro' + i)?.m), m = reparte(p, ch, prev, R3); m.forEach((x, i) => voz(o, 'coro' + i, 'pad', I, x, t, 0.13 * p.vc * q.coro!, 1.1, 1.8)); anota(o, 'coro ' + m.join(',')); }
  if (q.org) { const R3: [number, number][] = [[62, 74], [55, 67], [48, 60]], prev = R3.map((_, i) => o.voces.get('org' + i)?.m), m = reparte(p, ch, prev, R3); m.forEach((x, i) => voz(o, 'org' + i, 'pad', 'organo', x, t, 0.12 * p.vp * q.org!, 0.18, 0.5, 5)); let b = grado(p, ch); while (b > 48) b -= 12; while (b < 36) b += 12; voz(o, 'org9', 'pad', 'organo_pedal', b, t, 0.15 * q.org, 0.2, 0.6, 5); }
  if (q.bajo) { let m = grado(p, ch); while (m > 45) m -= 12; while (m < 31) m += 12; voz(o, 'bajo', 'dron', p.bajo, m, t, 0.17 * q.bajo, 0.35, 0.9, 4); }
  if (q.paso) { let m = grado(p, ch); while (m > 50) m -= 12; while (m < 38) m += 12; nota(o.ac, 'pizz', canal(o, 'mel', 'pizz'), t + 0.01, m, null, 0.3 * q.paso, { rel: 0.6 }); if (R() < 0.55) nota(o.ac, 'pizz', canal(o, 'mel', 'pizz'), t + o.sd * 4 + al(0, 0.02), m + (R() < 0.6 ? 7 : 12), null, 0.2 * q.paso, { rel: 0.6 }); }
  if (q.racimo) { // (un racimo de medio tono que crece y se corta: el miedo)
    if (o.cp === 0) { voz(o, 'rac0', 'pad', 'tremolo_bajo', p.raiz, t, 0.12 * q.racimo, B * 1.6, 1.6, 9); voz(o, 'rac1', 'pad', 'tremolo_bajo', p.raiz + 1, t + B * 0.8, 0.09 * q.racimo, B * 1.4, 1.6, 9); } if (o.cp === 1) { voz(o, 'rac2', 'pad', 'tremolo', p.raiz + 13, t, 0.08 * q.racimo, B * 1.3, 1.4, 9); voz(o, 'rac3', 'pad', 'tremolo', p.raiz + 18, t + B * 0.5, 0.07 * q.racimo, B * 1.2, 1.4, 9); }
    if (o.cp === 2) golpe(o.ac, 'plato_sube', canal(o, 'perc', 'golpes'), t + B * 0.35, 0.16 * q.racimo); if (o.cp === 3) calla(o, 'rac', t + B * 0.3, 2.2);
  }
  if (q.camp && R() < p.campana * q.camp) campanada(o, t + o.sd * Math.floor(R() * 3) * 2, 0.2);
  if (q.color && R() < 0.42 * q.color) color(o, t + R() * B * 0.7);
}
function campanada(o: Obra, t: number, v: number) { let m = grado(o.p, [0, 4, 0, 2][Math.floor(R() * 4)]); while (m < 60) m += 12; while (m > 76) m -= 12; nota(o.ac, 'campanas', canal(o, 'perc', 'campanas'), t, m, null, v, {}); anota(o, 'campana ' + m); }
/** Algo suelto que pasa una vez: un arpa grave, un arco sobre el platillo, una trompa que llama lejos, una nota altísima que tiembla. */
function color(o: Obra, t: number) {
  const { p } = o, l = p.color.filter((c) => c[0] !== o.ultColor); if (!l.length) return; let s = 0; for (const c of l) s += c[1]; let r = R() * s, id = l[0][0]; for (const c of l) { r -= c[1]; if (r <= 0) { id = c[0]; break; } } o.ultColor = id; anota(o, 'color ' + id); const ac = o.ac, c = (b: string, i: string) => canal(o, b, i);
  switch (id) {
    case 'arpa': { const d = [0, 4, 7, 8, 11], n = 2 + Math.floor(R() * 3); let m = grado(p, 0); while (m > 48) m -= 12; nota(ac, 'arpa', c('mel', 'arpa'), t, m, null, 0.34); for (let i = 1; i < n; i++) nota(ac, 'arpa', c('mel', 'arpa'), t + i * o.sd * (1 + Math.floor(R() * 2)), grado(p, d[1 + Math.floor(R() * 4)]), null, 0.22); break; }
    case 'laud': { const L = [0, 4, 7, 9, 11]; let m = grado(p, 0); while (m > 47) m -= 12; while (m < 36) m += 12; const k = m - grado(p, 0); if (R() < 0.5) L.forEach((d, i) => nota(ac, 'laud', c('mel', 'laud'), t + i * al(0.03, 0.05), grado(p, d) + k, null, 0.24 - i * 0.02)); else { const f = TEMAS[p.tema].f[0]; let s = 0; nota(ac, 'laud', c('mel', 'laud'), t, m, null, 0.26); for (const [d, l] of f.slice(0, 3 + Math.floor(R() * 3))) { nota(ac, 'laud', c('mel', 'laud'), t + s * o.sd + al(0, 0.02), grado(p, d) + (grado(p, d) < 50 ? 12 : 0), null, 0.27); s += l; } } break; }
    case 'campana': campanada(o, t, 0.16); break;
    case 'glock': { const a = grado(p, [7, 9, 11, 8][Math.floor(R() * 4)]); let m = a; while (m < 81) m += 12; nota(ac, 'glock', c('mel', 'glock'), t, m, null, 0.2); if (R() < 0.7) nota(ac, 'glock', c('mel', 'glock'), t + o.sd * 1.5, m - (R() < 0.5 ? 1 : 5), null, 0.14); break; }
    case 'coro': { let m = grado(p, R() < 0.5 ? 4 : 7); while (m > 69) m -= 12; while (m < 57) m += 12; nota(ac, 'coro_u', c('pad', 'coro_u'), t, m, o.sd * 9, 0.13, { at: 2.6, rel: 3, medio: true }); if (R() < 0.5) nota(ac, 'coro_u', c('pad', 'coro_u'), t + 1.6, m + 1, o.sd * 5, 0.07, { at: 2, rel: 2.6, medio: true }); break; }
    case 'trompa': { let m = grado(p, 0); while (m < 45) m += 12; while (m > 56) m -= 12; nota(ac, 'trompas', c('pad', 'trompas'), t, m, o.sd * 3, 0.15, { at: 0.25, rel: 1.2, corte: 1100 }); nota(ac, 'trompas', c('pad', 'trompas'), t + o.sd * 3, m + 7, o.sd * 6, 0.17, { at: 0.2, rel: 2.2, corte: 1300 }); break; }
    case 'alto': { let m = grado(p, 7); while (m < 77) m += 12; while (m > 86) m -= 12; nota(ac, 'violines', c('pad', 'violines'), t, m, o.sd * 10, 0.05, { at: 3, rel: 3, medio: true }); nota(ac, 'violines', c('pad', 'violines'), t + 2, m + 1, o.sd * 7, 0.035, { at: 2.6, rel: 2.6, medio: true }); break; }
    case 'temblor': nota(ac, 'tremolo_bajo', c('pad', 'tremolo_bajo'), t, p.raiz + (R() < 0.5 ? 0 : 1), o.sd * 7, 0.15, { at: 2.4, rel: 2.4, medio: true }); break;
    case 'tronco': { const n = 3 + Math.floor(R() * 3); for (let i = 0; i < n; i++) golpe(ac, 'tronco' + (1 + Math.floor(R() * 3)), c('perc', 'golpes'), t + i * o.sd * 0.5 * (R() < 0.25 ? 2 : 1), 0.12 + R() * 0.1); break; }
    case 'bombo': golpe(ac, 'bombo_p', c('perc', 'golpes'), t, 0.45); if (R() < 0.5) golpe(ac, 'bombo_p', c('perc', 'golpes'), t + o.sd * 0.55, 0.26); break;
    default: golpe(ac, id, c('perc', 'golpes'), t, ({ gong_p: 0.22, plato_arco1: 0.14, plato_arco2: 0.14, roce1: 0.24, roce2: 0.24, raro1: 0.17, raro2: 0.11 } as Record<string, number>)[id] ?? 0.16, al(0.86, 1.06));
  }
}
const ARPEGIOS = [[0, 4, 7, 9, 11, 9, 7, 4], [0, 7, 4, 9, 7, 11, 9, 7], [0, 4, 9, 7, 4, 9, 11, 9], [0, 99, 7, 9, 99, 11, 9, 99], [0, 4, 7, 11, 9, 7, 4, 7]], ACENTO = [1, 0.62, 0.78, 0.62, 0.88, 0.62, 0.74, 0.58];
/** Un paso (una corchea) de la obra. Devuelve cuánto dura: al final de la frase se demora apenas (nadie toca con reloj), salvo en plena pelea o con tambores. */
export function pasoObra(o: Obra, t: number): number {
  const { p } = o, c = o.paso % 8; if (c === 0) { o.cp++; if (o.cp >= o.parte.n || o.paso === 0) nuevaParte(o, t); if (o.cp % 4 === 0) nuevaFrase(o, t); compas(o, t); }
  const q = o.parte, B = o.sd * 8, s32 = (o.cp % 4) * 8 + c, ch = o.arm[o.cp % 4];
  if (q.mel) {
    const n = o.mel[s32]; if (n) {
      const m = grado(p, n.d) + o.oct, i = o.inst, dur = n.l * o.sd, v = 0.3 * p.vm * (q.vm ?? 1) * n.v * (/trompas|trombones/.test(i) ? 0.95 : i === 'flauta' ? 0.9 : 1), tt = t + al(0, 0.022), corto = n.l <= 1, k: ComoToca = SUENA_UNA_VEZ.test(i) ? {} : { canta: true, at: corto ? 0.045 : /flauta/.test(i) ? 0.07 : 0.11, rel: s32 + n.l >= 31 ? 1.1 : 0.32 }; if (i === 'flauta' && (p.tema === 1 || p.tema === 2) && n.l >= 2) k.desliza = 1;
      // (el adorno del desierto: la nota de arriba, apenas, antes de la que vale)
      if (p.tema === 1 && n.l >= 3 && R() < 0.6 && !/trom/.test(i)) { nota(o.ac, i, canal(o, 'mel', i), tt, grado(p, n.d + 1) + o.oct, 0.09, v * 0.7, { at: 0.02, rel: 0.12 }); k.at = 0.04; delete k.desliza; nota(o.ac, i, canal(o, 'mel', i), tt + 0.1, m, dur * 0.98, v, k); } else nota(o.ac, i, canal(o, 'mel', i), tt, m, SUENA_UNA_VEZ.test(i) ? null : dur * (n.l >= 6 ? 0.92 : 1.03), v, k);
      if (q.dos && n.l >= 2 && o.cp >= 4) { const i2 = i === 'violin' || i === 'violines' ? 'violas' : i === 'trombones' ? 'trompas' : 'chelos', r = RANGO[i2]; let m2 = grado(p, n.d - 2) + o.oct; while (m2 > r[1]) m2 -= 12; while (m2 < r[0]) m2 += 12; nota(o.ac, i2, canal(o, 'mel', i2), tt + 0.015, m2, dur, v * q.dos, { at: 0.14, rel: 0.4 }); }
      anota(o, `${i} ${m} ${n.l}`);
    }
  }
  if (q.arp) { const l = ARPEGIOS[(Math.floor(o.cp / 2) + o.vuelta) % ARPEGIOS.length], d = l[c]; if (d !== 99 && (c === 0 || R() > 0.07)) { let b = grado(p, ch); while (b > 50) b -= 12; while (b < 38) b += 12; const m = b + (grado(p, ch + d) - grado(p, ch)); nota(o.ac, p.arp, canal(o, 'mel', p.arp), t + al(0, 0.016), m, o.sd * (8 - c) + 0.35, (p.arp === 'laud' ? 0.3 : 0.27) * p.vm * q.arp * ACENTO[c] * al(0.86, 1.1), { rel: 0.9 }); if (c === 0 && o.cp % 2 === 0) nota(o.ac, 'pizz', canal(o, 'mel', 'pizz'), t + 0.008, b, null, 0.13 * q.arp, { rel: 0.6 }); } }
  if (q.perc) { const s = (o.cp % 2) * 8 + c, fin = o.cp === q.n - 1 && c >= 4; for (const [n, tn, f] of KITS[p.kit] ?? []) { const x = f[s]; let v = x === '.' ? 0 : +x / 9; if (!v && fin && R() < 0.45) v = 0.4 + (c - 4) * 0.08; if (!v || (v < 0.36 && R() < 0.25)) continue; golpe(o.ac, n, canal(o, 'perc', 'golpes'), t + al(0, 0.012), 0.42 * p.vk * q.perc * v * al(0.9, 1.08), tn); } }
  if (q.ost) { const w = OSTINATO(o.acto), dos = o.id === 'jefe' ? 2 : 1; for (let k = 0; k < dos; k++) { const d = w[(o.cp * 8 * dos + c * dos + k) % 16]; if (d === null) continue; let m = grado(p, d); while (m > p.raiz + 17) m -= 12; while (m < p.raiz + 5) m += 12; nota(o.ac, (c + k) % 2 ? 'spic2' : 'spic', canal(o, 'perc', 'spic'), t + (k * o.sd) / dos + al(0, 0.008), m, null, 0.2 * q.ost * (k ? 0.7 : c % 4 === 0 ? 1.15 : 0.9) * al(0.9, 1.06)); } }
  if (o.id === 'jefe' && c === 0 && o.cp === 0) { golpe(o.ac, 'gong_m', canal(o, 'perc', 'golpes'), t, 0.26); golpe(o.ac, 'bombo_f', canal(o, 'perc', 'golpes'), t, 0.5); } if (o.id === 'jefe' && o.nom === 'tension' && c === 0 && o.cp === 2) golpe(o.ac, 'redoble', canal(o, 'perc', 'golpes'), t + B * 0.4, 0.3);
  const lento = o.cp % 4 === 3 && c >= 4 && q.mel && !q.perc && !q.ost && o.calma < 0.05 ? [0.02, 0.045, 0.08, 0.12][c - 4] : 0; o.paso++; return o.sd * (1 + lento);
}
const ost = new Map<number, (number | null)[]>(); const OSTINATO = (a: number) => { let l = ost.get(a); if (!l) ost.set(a, (l = (GUERRA[a] ?? GUERRA[1]).o.split(' ').map((x) => (x === '.' ? null : +x)))); return l; };
/** Lo tranquilo de la obra se aparta cuando empieza la pelea (el dron se queda). */
export function calmaObra(o: Obra, I: number, t: number) { if (Math.abs(I - o.calma) < 0.03) return; o.calma = I; const v = 1 - 0.72 * Math.min(1, I * 1.3); for (const b of ['mel', 'emel', 'perc', 'eperc']) o.bus[b].gain.setTargetAtTime(v, t, 0.7); for (const b of ['dron', 'edron']) o.bus[b].gain.setTargetAtTime(1 - 0.25 * I, t, 0.7); }
/** Se va: en `seg` segundos no queda nada sonando. */
export function finObra(o: Obra, t: number, seg = 2) { for (const g of [o.sal.gain, o.eco.gain]) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + seg); } for (const [, q] of o.voces) q.s.parar(t + seg, 0.4); o.voces.clear(); }
export const soltarObra = (o: Obra) => { try { o.sal.disconnect(); o.eco.disconnect(); } catch { /* ya */ } };

// ------------------------------------------------------------------ la pelea, encima
export interface Guerra { can: Obra; paso: number }
export const pasoGuerraDe = (id: string) => RAZON[actoDe(id)] ?? 3;
/** Un paso de la pelea: los tambores del acto, el ostinato de los arcos cortos y, cuando son muchos, los metales con la cabeza del tema. */
export function pasoGuerra(g: Obra, paso: number, t: number, I: number, sd: number) {
  const { p } = g, w = GUERRA[g.acto] ?? GUERRA[1], s = paso % 16, vuelta = Math.floor(paso / 16), lleno = vuelta % 4 === 3 && s >= 12;
  for (const [n, tn, f, min] of w.k) { if (I < min) continue; const x = f[s]; let v = x === '.' ? 0 : +x / 9; if (!v && lleno && R() < 0.5) v = 0.45 + (s - 12) * 0.09; if (!v || (v < 0.36 && R() < 0.2)) continue; golpe(g.ac, n, canal(g, 'perc', 'golpes'), t + al(0, 0.007), 0.46 * v * (0.72 + 0.4 * I) * al(0.9, 1.08), tn); }
  const d = OSTINATO(g.acto)[s]; if (d !== null && I > 0.18) { let m = grado(p, d); while (m > p.raiz + 17) m -= 12; while (m < p.raiz + 5) m += 12; const v = 0.17 * (0.6 + 0.55 * I) * (s % 4 === 0 ? 1.2 : 0.88) * al(0.9, 1.06); nota(g.ac, s % 2 ? 'spic2' : 'spic', canal(g, 'perc', 'spic'), t + al(0, 0.007), m, null, v); if (I > 0.55 && s % 2 === 0) nota(g.ac, 'spic', canal(g, 'perc', 'spic2'), t + 0.004, m + 12, null, v * 0.55); }
  if (I > 0.6 && vuelta % 4 >= 2 && s % 4 === 0) { const T = TEMAS[p.tema].f[0], k = ((vuelta % 4) - 2) * 4 + s / 4, x = T[k]; if (x) { let m = grado(p, x[0]); while (m > p.raiz + 20) m -= 12; while (m < p.raiz + 5) m += 12; nota(g.ac, w.cab, canal(g, 'mel', w.cab), t, m, sd * 3.7, 0.2 * I, { at: 0.05, rel: 0.35 }); } }
}
/** Al caer el jefe: un acorde entero, mayor, con el timbal y las campanas. */
export function cadencia(ac: BaseAudioContext, dest: AudioNode, reverb: AudioNode, acto: number, t: number) {
  const p = JEFES[acto] ?? JEFES[1], g = crearSuelta(ac, p, acto, dest, reverb), r = p.raiz < 36 ? p.raiz + 12 : p.raiz, ac1 = [r - 12 < 31 ? r : r - 12, r + 7, r + 12, r + 16, r + 24]; golpe(ac, 'bombo_f', canal(g, 'perc', 'golpes'), t, 0.55); golpe(ac, 'timbal1', canal(g, 'perc', 'golpes'), t, 0.4);
  [['contrabajo', ac1[0], 0.3], ['trombones', ac1[1], 0.2], ['trompas', ac1[2], 0.22], ['chelos', ac1[2], 0.2], ['violas', ac1[3], 0.2], ['violines', ac1[4], 0.18], ['coro_a', ac1[3] < 55 ? ac1[3] + 12 : ac1[3], 0.2], ['coro_a', ac1[4], 0.17]].forEach(([i, m, v]) => nota(ac, i as string, canal(g, 'pad', i as string), t + al(0, 0.04), m as number, 3.4, v as number, { at: 0.12, rel: 3.2 }));
  [0, 1.1, 2.2].forEach((x, k) => nota(ac, 'campanas', canal(g, 'perc', 'campanas'), t + 0.5 + x, [r + 24, r + 31, r + 24][k], null, 0.2)); setTimeout(() => soltarObra(g), 12000);
}
export const PIDE_CADENCIA = (acto: number): Pedido => { const r = JEFES[acto]?.raiz ?? 38; return { contrabajo: [31, 40], trombones: [r + 7, r + 20], trompas: [r + 12, r + 24], chelos: [r + 12, r + 24], violas: [r + 14, r + 28], violines: [r + 22, r + 36], coro_a: [55, 74], campanas: [60, 77], golpes: ['bombo_f', 'timbal1'] }; };
/** Una obra sin partitura: solo los puestos de los instrumentos (la pelea, las películas, la cadencia). */
export function crearSuelta(ac: BaseAudioContext, p: Plan | null, acto: number, dest: AudioNode, reverb: AudioNode, id = 'suelta'): Obra {
  const g = (v: number, d: AudioNode) => { const n = ac.createGain(); n.gain.value = v; n.connect(d); return n; }, sal = g(NIVEL * 0.92, dest), eco = g(NIVEL * 0.92, reverb), bus: Record<string, GainNode> = {}; for (const k of ['dron', 'pad', 'mel', 'perc']) { bus[k] = g(1, sal); bus['e' + k] = g(1, eco); }
  return { id, acto, p: p ?? OBRAS[id] ?? OBRAS.acto1, ac, sal, eco, can: new Map(), bus, pide: {}, viva: true, paso: 0, sd: 0.2, parte: PARTES.quieto, nom: '', iF: 0, cp: 0, vuelta: 0, mel: [], inst: '', oct: 0, arm: [0, 0, 0, 0], voces: new Map(), ultColor: '', calma: 0, corre: 0, hizo: [] };
}
export const puesto = canal;
G.__partitura = { OBRAS, JEFES, TEMAS, PARTES, reparte, grado, pedido, planDe };
