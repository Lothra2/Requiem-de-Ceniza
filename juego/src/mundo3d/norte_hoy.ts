// Lo que se dice y se pide en Hrimgard mientras el resto del acto no se abre: nadie manda a nadie a donde no se puede ir sin decirlo, y nadie dice algo que hoy no es cierto. Manda la lista de tierras (muestra.ts): el día que el Glaciar y las Minas
// estén, todo vuelve solo a lo de siempre (datos/npcs.ts, mundo/actos.ts). No guarda nada, salvo que Sigrun ya contestó por el paso (`fortin3d.tapiado`, opcional). `__sinHoy4` lo apaga.
// Los textos son nuevos (2 ene 2027): los tiene que leer Rick.
import './norte_gente'; import './muelle_despues'; import './nido_gente'; /* (los dos dejan puestos sus ganchos: acá se les pregunta primero) */
import type { DatosHeroe } from '../juego/heroe';
import type { Juego } from '../juego/mundo';
import { MISIONES } from '../mundo/actos';
import { pant } from './fortin_forma';
import { bocasVistas, caminoCerrado } from './muestra';

type Par = [string, string];
const G = globalThis as any, N = (es: string, en: string): Par => [es, en], va = (d: any, m: string) => (d.misiones?.[m] ?? 0) as number, curso = (d: any, m: string) => va(d, m) === 1;
const sinGlaciar = () => !!G.__acto3d && !G.__sinHoy4 && caminoCerrado('a4_picos', 'a4_glaciar'), sinMinas = () => !!G.__acto3d && !G.__sinHoy4 && caminoCerrado('a4_picos', 'a4_minas1');
const vio = (d: any, b: string) => bocasVistas(d).includes(b);

// ------------------------------------------------------------------ los encargos
/** Las principales que hoy esperan. Con el paso tapiado, y después de haberlo visto, Sigrun no se queda callada: pide lo que sí se puede hacer, leer en los Picos lo que dejaron los que quisieron abrir la puerta. Lo otro queda en curso. */
G.__espera3d = (d: DatosHeroe, id: string): boolean => { if (d.acto !== 4 || !/^m4_/.test(id) || !sinGlaciar() || !vio(d, 'a4_glaciar')) return false; return id === 'm4_paso' ? va(d, id) === 1 : id === 'm4_aliento' ? va(d, 'm4_paso') !== 3 : id === 'm4_rey' ? va(d, 'm4_aliento') !== 3 : false; };
/** Lo que piden, cuando de la manera de siempre hoy no es verdad: a Ulfar no se lo comen antes del amanecer si nadie puede pasar, y a Eirik ya no se lo ve desde el borde. */
const PIDE: Record<string, Par> = {
  m4s_desertor: N('Hay un hombre escondido en el Paso del Glaciar. Se llama Ulfar. Era de la guardia de Hjaldur y huyó la noche en que el rey dejó de respirar y siguió hablando. Sabe cosas del trono. Encontró un sitio donde no llega el viento, así que aguanta. Cuando puedas pasar, tráelo. Sigrun lo va a escuchar.', 'There is a man hiding in the Glacier Pass. His name is Ulfar. He was in Hjaldur\'s guard and fled the night the king stopped breathing and kept on talking. He knows things about the throne. He found a place the wind does not reach, so he is holding out. When you can get through, bring him. Sigrun will listen.'),
  m4_grieta: N('Mi marido Eirik bajó a la Grieta Glaciar hace veinte inviernos, buscando a nuestros hijos perdidos en la ventisca. El hielo es tan claro que lo vi desde el borde, caminando allá abajo con la armadura puesta. De noche oigo sus pasos debajo de la casa. Ya no sabe por qué camina. Ayúdalo a detenerse.', 'My husband Eirik went down into the Glacial Rift twenty winters ago, searching for our children lost in the blizzard. The ice is so clear that I saw him from the edge, walking down there with his armor on. At night I hear his footsteps beneath the house. He no longer knows why he walks. Help him stop.'),
};
let pide = false; const ajusta = () => { if (pide || !sinGlaciar()) return; pide = true; for (const id in PIDE) { const m = MISIONES.find((q) => q.id === id); if (m) m.pedido = PIDE[id]; } };

/** Del puerto al patio no se ve por dónde se sube: derecho hay una pared, y las dos cuestas quedan lejos, a los costados. Halla lo dice al abrir la puerta (guion_fortin.ts) y el rastreador lo repite mientras uno siga abajo buscando a alguien de arriba. */
G.__paso3d = (j: Juego, destino: string): Par | null => { if (destino !== 'a4_fortin' || j.zona?.id !== 'a4_fortin' || G.__sinHoy4) return null; const [a, b] = pant(j.heroe.x, j.heroe.y); return b > 57 ? null : b > 30.6 && a < 52 ? N('La cuesta sube por la derecha', 'The slope goes up on the right') : null; };

// ------------------------------------------------------------------ lo que contesta cada uno
/** Sigrun, la primera vez que uno vuelve de ver el paso: antes de pedir lo otro. */ const TAPIADO = N('Tapiado. Lo sospechaba: anoche cantó más cerca. El viento también se cansa, y nosotros sabemos esperar. Mientras tanto hay algo que sí se puede hacer.', 'Walled up. I suspected as much: last night it sang closer. Even the wind grows tired, and we know how to wait. Meanwhile, there is something that can be done.');
const dicho = (npc: string, d: any): Par | null => {
  ajusta(); if (npc === 'oya' && d.acto === 4) return d.fortin3d?.llego ? N('Volví en la chalupa antes de que el hielo cerrara. Mi barco quedó allá arriba. Que no lo usen de leña.', 'I came back in the skiff before the ice closed. My ship is still up there. They had better not burn her for firewood.') : null;
  if (d.acto !== 4) return null; const gl = sinGlaciar() && vio(d, 'a4_glaciar'), mi = sinMinas() && vio(d, 'a4_minas1');
  if (npc === 'sigrun' && gl && curso(d, 'm4_paso')) { const s = va(d, 'm4_sangre'); if (s === 1) return N('Está escrito arriba, en los Picos, en lo que dejaron los que lo intentaron antes. Míralos bien. Murieron para que alguien los lea.', 'It is written up there, on the Peaks, in what those who tried before left behind. Look at them well. They died so that someone would read them.'); if (s === 3) return d.decisiones?.vigdis === 'sacrificar' ? N('La montaña ya no canta. No sé si así es peor. El paso sigue cerrado, pero ella lo cruzó.', 'The mountain no longer sings. I do not know if this is worse. The pass is still closed, but she crossed it.') : N('El viento sigue ahí. Yo también. Cuando afloje, entras tú primero.', 'The wind is still there. So am I. When it lets up, you go in first.'); return null; }
  if (npc === 'vigdis' && gl) { if (curso(d, 'm4_grieta')) return N('Tapiado, dicen. Yo todavía lo oigo caminar. Mientras lo oiga, no hay apuro.', 'Walled up, they say. I still hear him walking. As long as I hear him, there is no hurry.'); if (curso(d, 'm4s_desertor')) return N('Del otro lado de esa nieve hay un hombre con frío. Sabe esconderse. Que aguante.', 'On the other side of that snow there is a man freezing. He knows how to hide. Let him hold on.'); }
  if (npc === 'hakon' && gl && curso(d, 'm4s_abrazados')) return N('Cerrado para ti es cerrado para ellos. He esperado más que esto.', 'Closed to you is closed to them. I have waited longer than this.');
  if (npc === 'nino_nieve' && mi && curso(d, 'm4_nino')) return N('El niño no pregunta por la losa. «Ya sabe que fuiste. Paró de cavar para oírte.»', 'The child does not ask about the slab. "It knows you went. It stopped digging to hear you."');
  return null;
};
const antes = G.__dicho3d as ((npc: string, d: DatosHeroe) => Par | null) | undefined, cola = G.__colaDicho3d as typeof antes;
G.__dicho3d = (npc: string, d: DatosHeroe) => antes?.(npc, d) ?? dicho(npc, d);
G.__colaDicho3d = (npc: string, d: DatosHeroe) => { const q = d as any; if (npc === 'sigrun' && d.acto === 4 && sinGlaciar() && vio(d, 'a4_glaciar') && curso(d, 'm4_sangre') && !q.fortin3d?.tapiado) { (q.fortin3d ??= {}).tapiado = 1; return TAPIADO; } return cola?.(npc, d) ?? null; };
