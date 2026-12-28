// Lo que se oye cuando no hay nadie, en cada tierra: el acto 1 es de noche y llueve (los susurros de siempre, juego/mundo.ts). En Sahrim, afuera es de día y lo que asusta es el sol, la sombra y la arena; abajo, la canela y los nombres.
type Par = [string, string];
const AFUERA: Par[] = [
  ['Tu sombra se mueve un instante antes que tú.', 'Your shadow moves a moment before you do.'], ['Se oye agua. No hay agua.', 'You hear water. There is no water.'], ['La arena se hunde a un lado. Algo respira abajo.', 'The sand dips to one side. Something breathes below.'],
  ['Hay huellas delante de ti. Son tuyas.', 'There are footprints ahead of you. They are yours.'], ['El viento trae un nombre. No es el tuyo. Todavía.', 'The wind carries a name. Not yours. Not yet.'], ['La Marca en tu pecho arde más que el sol.', 'The Mark on your chest burns hotter than the sun.'],
];
const ABAJO: Par[] = [
  ['Huele a canela y a hueso.', 'It smells of cinnamon and bone.'], ['Alguien raspa una letra en la pared de al lado.', 'Someone is scraping a letter off the next wall.'], ['Cae un hilo de arena del techo. Se detiene cuando lo miras.', 'A thread of sand falls from above. It stops when you look.'],
  ['Las llamas se inclinan hacia ti. No hay viento.', 'The flames lean toward you. There is no wind.'], ['Cuentas tus pasos. Sobra uno.', 'You count your steps. There is one too many.'], ['La Marca en tu pecho late. Algo, más abajo, le contesta.', 'The Mark on your chest beats. Something deeper down answers.'],
];
/** Los susurros de esta tierra, o null si valen los de siempre. `dia`: es de día y la luz no se encoge. */
export function susurros3d(zona: string, mazmorra: boolean): { L: Par[]; dia: boolean } | null { return (globalThis as any).__acto3d && zona.startsWith('a2_') ? { L: mazmorra ? ABAJO : AFUERA, dia: !mazmorra } : null; }
