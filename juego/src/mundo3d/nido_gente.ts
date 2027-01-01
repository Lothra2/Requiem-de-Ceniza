// La gente de Oyá que se saca viva del Nido, y los que no. Se guarda en la partida (`nido3d`, opcional): los que salieron están después en el Muelle, cada uno con lo suyo, que es lo que soñaba allá adentro. Nadie explica nada, ni hay cuenta en la pantalla.
import type { DatosHeroe } from '../juego/heroe';
import type { Juego } from '../juego/mundo';
import { cel } from './muelle_forma';

const N = (es: string, en: string): [string, string] => [es, en], G = globalThis as any;
/** Lo que dice cada uno al abrir los ojos, y lo que dice después en el Muelle. El cuerpo es prestado de los vecinos que ya están ahí. */
export const MARINEROS: Record<string, { cuerpo: string; a: number; b: number; mira: [number, number]; alla: [string, string]; dice: [string, string][] }> = {
  sade: { cuerpo: 'al2_aguadora', a: -60, b: 5.4, mira: [0.6, 0.6], alla: N('«¿Ya es de día?»', '"Is it day already?"'), dice: [N('Ese nudo no es mío. Mira la vela. Yo no hago ese nudo.', 'That knot is not mine. Look at the sail. I do not tie that knot.')] },
  bayo: { cuerpo: 'al1_lenador', a: -40, b: 4.6, mira: [-0.4, 0.8], alla: N('«Falta poco. Sigan, que falta poco.»', '"Nearly there. Keep on, nearly there."'), dice: [N('Sigo remando cuando me duermo. Mi mujer dice que le muevo la cama.', 'I still row when I sleep. My wife says I move the bed.')] },
  femi: { cuerpo: 'al1_viuda', a: -33, b: 3.4, mira: [0.3, 0.9], alla: N('«Estábamos llegando.»', '"We were just arriving."'), dice: [N('Soñé que llegábamos. Todas las noches llegábamos. Por eso no gritaba.', 'I dreamed we were arriving. Every night we were arriving. That is why I never screamed.')] },
  ayo: { cuerpo: 'al1_nino', a: -8.4, b: 21.6, mira: [0.3, 1], alla: N('«No se lo digas a la capitana.»', '"Do not tell the captain."'), dice: [N('Ella me cantaba. No se lo digas a la capitana.', 'She used to sing to me. Do not tell the captain.')] },
  kofi: { cuerpo: 'al1_sepulturero', a: 20, b: 21.8, mira: [-0.3, 0.9], alla: N('«Despacio, que se despierta.»', '"Softly, you will wake it."'), dice: [N('Tengo el pie cansado y no sé de qué. Anoche lo mecí solo.', 'My foot is tired and I do not know why. Last night it was rocking on its own.')] },
  dele: { cuerpo: 'al2_mercader', a: 31, b: 11, mira: [-0.7, 0.5], alla: N('«Siéntate. Se enfría.»', '"Sit down. It is getting cold."'), dice: [N('Serví seis platos. Somos cinco. No pude quitar el otro.', 'I set six plates. There are five of us. I could not take the last one away.')] },
  ngozi: { cuerpo: 'al1_lenador', a: -52, b: 1.6, mira: [-0.9, 0.2], alla: N('«Ese no es el muelle. El muelle era el otro.»', '"That is not the landing. The other one was."'), dice: [N('Allá abajo el pueblo estaba entero. Aquí faltan dos casas.', 'Down there the village was whole. Here two houses are missing.')] },
};
export interface NidoGuardado { vivos: string[]; perdidos: string[] }
export const guardado = (d: DatosHeroe): NidoGuardado => { const q = d as { nido3d?: NidoGuardado }; return (q.nido3d ??= { vivos: [], perdidos: [] }); };
/** Los que están en el Muelle porque alguien los bajó (gente3d.ts los pide al llegar a cada tierra con gente). */
G.__masVecinos3d = (j: Juego, P: { extra: Record<string, unknown>; guion?: string }) => { const S = (j.heroe?.d as { nido3d?: NidoGuardado } | undefined)?.nido3d; if (!S?.vivos.length || P.guion !== 'a3_muelle') return []; return S.vivos.filter((id) => MARINEROS[id]).map((id) => { const q = MARINEROS[id], [x, y] = cel(q.a, q.b); return { id: q.cuerpo, x, y, mira: q.mira, dice: q.dice, hace: [['quieto', 9, 16]], de: 'nido_' + id }; }); };
