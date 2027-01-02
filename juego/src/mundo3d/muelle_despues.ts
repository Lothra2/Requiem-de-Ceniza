// El Muelle después de la Madre: cada uno dice una cosa distinta, según lo que hizo el que juega, y nadie lo explica. Sale de la partida que ya había (`hundida3d`, `palacio3d`, `vientre3d`, `nido3d`): no guarda nada suyo.
// Mientras el acto 4 no esté en la lista, Oyá no zarpa: en la película cae algo blanco, y lo blanco baja por el río hecho hielo. El día que `a4_fortin` se pueda pisar, vuelve a decir lo de siempre (datos/npcs.ts) sin tocar nada acá. `__sinDespues3` lo quita todo.
import type { DatosHeroe } from '../juego/heroe';
import type { Juego } from '../juego/mundo';
import { caminoCerrado } from './muestra';
import type { Cambio } from './hundida_noche';

type Par = [string, string];
const G = globalThis as any, N = (es: string, en: string): Par => [es, en], va = (d: any, m: string) => (d.misiones?.[m] ?? 0) as number;
/** ¿Ya cayó la Madre? */ const cayo = (d: any) => va(d, 'm3_madre') >= 2, sinNorte = () => caminoCerrado('a3_muelle', 'a4_fortin');
const le = (d: any) => { const h = (d.hundida3d?.hecho ?? []) as Cambio[]; return { quito: (c: Cambio) => h.includes(c), /** le preguntó a Nahue, y la escuchó */ nahue: d.palacio3d?.fin as string | undefined, /** a cuántos del Vientre hizo nacer otra vez, si es que entró */ paridos: d.vientre3d ? Object.keys(d.vientre3d.paridos ?? {}).length : -1, siete: (d.nido3d?.vivos ?? []).length }; };

/** Lo que se les oye al pasar a los del pueblo. Uno por cabeza: lo que dijeron todo el acto, dado vuelta. */
const PUEBLO: Record<string, (q: ReturnType<typeof le>) => Par> = {
  al3_tamborero: (q) => (q.quito('tambor') ? N('Esa noche alguien soltó los palos allá abajo. Lo sentí en las manos.', 'That night someone down there put the sticks down. I felt it in my hands.') : N('Dejé de tocar y no empezó nadie. Me quedé despierto, esperando.', 'I stopped playing and no one began. I stayed up, waiting.')),
  al3_redera: (q) => (q.quito('carcel') ? N('Salió un banco en la red. De los de dos. Lo puse al sol.', 'The net brought up a bench. Room for two. I set it in the sun.') : N('Salió una llave en la red, dentro de un puño. No me atreví a abrirlo.', 'The net brought up a key, inside a fist. I did not dare open it.')),
  al3_pescadora: () => N('Hoy picaron tres. Los tres eran peces.', 'Three bites today. All three were fish.'),
  al3_nino: (q) => (q.quito('puerta') ? N('Vi a otro niño en la orilla. Iba de la mano. Me saludó y ya no estaba.', 'I saw another boy on the bank. He was holding a hand. He waved and then he was gone.') : N('Vi a otro niño en la orilla. Golpeaba el aire, como si hubiera una puerta.', 'I saw another boy on the bank. He was knocking on the air, as if there were a door.')),
  al3_cargador: () => N('Es el mismo saco. Pesa la mitad.', 'It is the same sack. It weighs half as much.'),
  al3_cazador: (q) => (q.paridos >= 0 && q.paridos < 12 ? N('Huellas de vuelta. Las primeras. Son de gente descalza.', 'Tracks coming back. The first ones. Barefoot people.') : N('Ya nada camina en círculos allá afuera. De vuelta sigue sin venir nadie.', 'Nothing walks in circles out there anymore. Still no one comes back.')),
  vieja_del_agua: () => N('Hoy no llega a ninguna raya. Tuve que pintar una más abajo.', 'Today it reaches no mark at all. I had to paint a lower one.'),
  marinero: (q) => (q.siete >= 7 ? N('Siete cabos. Conté siete.', 'Seven lines. I counted seven.') : N('Siete cabos. Ya no los cuento.', 'Seven lines. I have stopped counting them.')),
  pescador: (q) => (q.nahue === 'no' || q.nahue === 'baile' ? N('Vino una mujer a pie, por el barro, sin mojarse el vestido. Me dio los buenos días y siguió.', 'A woman came on foot, across the mud, her dress dry. She wished me good morning and kept walking.') : N('Ahora sí se puede venir a pie. Falta que alguien quiera.', 'Now you really can walk here. All it needs is someone who wants to.')),
};

/** Los cuatro del encargo, desde que ella cae. Lo que no está acá sigue como siempre. */
const dicho = (npc: string, d: any): Par | null => {
  if (!G.__acto3d || G.__sinDespues3 || d.acto !== 3 || !cayo(d)) return null; const q = le(d);
  if (npc === 'oya') return va(d, 'm3_madre') === 3 && sinNorte() ? N('Sigue bajando hielo. Cada mañana le pego con el remo al primer pedazo, y cada mañana gana el pedazo. Cuando pase el último, salimos.', 'The ice keeps coming down. Every morning I hit the first piece with an oar, and every morning the piece wins. When the last one goes by, we sail.') : null;
  if (npc === 'tlalli') { if ([1, 2].includes(va(d, 'm3_tunde'))) return null; return q.paridos >= 12 ? N('Allá abajo cada uno que cortabas volvía a nacer. Y los cortaste igual. Lávate las manos río abajo, no aquí.', 'Down there every one you cut was born again. And you cut them all the same. Wash your hands downstream, not here.') : q.paridos >= 0 && q.paridos <= 4 ? N('A los que dormían allá abajo los dejaste dormir. Bien. Ninguna madre debería irse oyendo llorar.', 'The ones asleep down there, you let them sleep. Good. No mother should leave hearing them cry.') : N('Junté lo blanco en un cuenco, para estudiarlo. A la hora era agua. No sé curar algo que se va solo.', 'I gathered the white stuff in a bowl, to study it. Within the hour it was water. I cannot cure a thing that leaves on its own.'); }
  if (npc === 'jorun') { const i = va(d, 'm3_idolo'); if (i === 1 || i === 2) return null; if (i === 3) return null; return N('Todo lo que tengo dejó de oxidarse la misma noche. No sé cómo se cobra eso.', 'Everything I own stopped rusting that same night. I do not know how to charge for that.'); }
  if (npc === 'ixel') return [1, 2].includes(va(d, 'm3_ixel')) ? null : N('Ya me dijeron cómo se llama. Nieve. La escribí despacio, por si se borra.', 'They told me what it is called. Snow. I wrote it slowly, in case it melts.');
  return null;
};
/** Al que la mató arrodillada: la boda no terminó. */ const MUERTA = N('Duermo bien desde que el ídolo se fue. Casi todas las noches. Anoche me despertó una música, lejos, debajo del agua.', 'I have slept well since the idol left. Most nights. Last night music woke me, far off, under the water.');
const quieto = (npc: string, d: any): Par | null => dicho(npc, d) ?? (G.__acto3d && !G.__sinDespues3 && npc === 'jorun' && d.acto === 3 && va(d, 'm3_idolo') === 3 && /^(muerta)?$/.test(d.palacio3d?.fin ?? 'x') ? MUERTA : null);
G.__dicho3d = quieto;

/** Lo que dicen al recibir el encargo, cuando en 3D pasó otra cosa (historia.ts, `textoHecho`). */
G.__hecho3d = (d: DatosHeroe, m: { id: string }): Par | null => {
  if (!G.__acto3d || G.__sinDespues3) return null;
  if (m.id === 'm3_madre') return sinNorte() ? N('El río ya no sangra. Te prometí el norte y te lo debo. Pero esta mañana empezó a bajar hielo, en pedazos como puertas, y mi barco es de madera. Cuando pase, salimos. Dicen que allá el frío conserva todo, hasta las promesas rotas.', 'The river no longer bleeds. I promised you the north and I owe it to you. But this morning ice began coming down, in pieces the size of doors, and my ship is made of wood. When it passes, we sail. They say the cold up there preserves everything, even broken promises.') : null;
  if (m.id === 'm3_idolo' && /^(no|baile)$/.test((d as any).palacio3d?.fin ?? '')) return N('Anoche no me habló. Esta mañana el ídolo tenía los ojos cerrados, y te juro que antes no sonreía. Lo vendí igual, a uno que iba río abajo. No me mires así, no me preguntó nada. Toma tu parte, y algo que arreglé con mis propias manos.', 'She did not speak to me last night. This morning the idol had its eyes closed, and I swear it was not smiling before. I sold it all the same, to a man heading downriver. Do not look at me like that, he asked me nothing. Take your share, and something I mended with my own hands.');
  return null;
};

/** En el Muelle, una vez por llegada: a cada vecino se le cambia lo que dice si ella ya cayó. */
const puesto = new WeakSet<object>();
export function despues(j: Juego): void { const V = (j as any).vecinos3d as any[] | undefined, d = j.heroe?.d as any; if (!V || puesto.has(V) || !d || G.__sinDespues3 || !cayo(d)) return; puesto.add(V); const q = le(d); for (const n of V) { const f = PUEBLO[n.g3?.P?.de ?? '']; if (f) n.g3.dice = [f(q)]; } }
