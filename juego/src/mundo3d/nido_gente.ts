// La gente de Oyá que se saca viva del Nido, y los que no. Se guarda en la partida (`nido3d`, opcional): los que salieron están después en el Muelle, cada uno con lo suyo, que es lo que soñaba allá adentro. Nadie explica nada, ni hay cuenta en la pantalla.
import type { DatosHeroe } from '../juego/heroe';
import type { Juego } from '../juego/mundo';
import { nuevoNpc } from '../juego/mundo';
import { nace, type Vecino } from './gente3d';
import { cel } from './muelle_forma';
import { deBarco } from './seda_glsl';

const N = (es: string, en: string): [string, string] => [es, en], G = globalThis as any;
type C3 = [number, number, number];
/** Con qué cuerpo sale cada uno, las rayas de su camisa, su piel y su alto: los mismos allá abajo y en el Muelle. */
export const SALE: Record<string, [string, C3, C3, number]> = { tunde: ['al1_miliciano', [38, 50, 84], [112, 76, 56], 1.86], ayo: ['al1_miliciano', [50, 86, 78], [104, 70, 52], 1.86], sade: ['al2_aguadora', [132, 58, 50], [118, 80, 60], 1.7], ngozi: ['al2_aguadora', [52, 62, 98], [100, 66, 50], 1.7], bayo: ['al1_lenador', [44, 58, 96], [96, 64, 48], 1.82], femi: ['al1_lenador', [124, 50, 42], [128, 88, 64], 1.82], kofi: ['al1_lenador', [136, 100, 44], [88, 58, 44], 1.82], dele: ['al1_lenador', [70, 74, 84], [110, 74, 54], 1.82] };
/** Lo que dice cada uno al abrir los ojos, y lo que dice después en el Muelle (a, b: dónde para, en celdas del Muelle). */
export const MARINEROS: Record<string, { a: number; b: number; mira: [number, number]; alla: [string, string]; dice: [string, string][] }> = {
  sade: { a: -60, b: 5.4, mira: [0.6, 0.6], alla: N('«¿Ya es de día?»', '"Is it day already?"'), dice: [N('Ese nudo no es mío. Mira la vela. Yo no hago ese nudo.', 'That knot is not mine. Look at the sail. I do not tie that knot.')] },
  bayo: { a: -40, b: 4.6, mira: [-0.4, 0.8], alla: N('«Falta poco. Sigan, que falta poco.»', '"Nearly there. Keep on, nearly there."'), dice: [N('Sigo remando cuando me duermo. Mi mujer dice que le muevo la cama.', 'I still row when I sleep. My wife says I move the bed.')] },
  femi: { a: -33, b: 3.4, mira: [0.3, 0.9], alla: N('«Estábamos llegando.»', '"We were just arriving."'), dice: [N('Soñé que llegábamos. Todas las noches llegábamos. Por eso no gritaba.', 'I dreamed we were arriving. Every night we were arriving. That is why I never screamed.')] },
  ayo: { a: -8.4, b: 21.6, mira: [0.3, 1], alla: N('«No se lo digas a la capitana.»', '"Do not tell the captain."'), dice: [N('Ella me cantaba. No se lo digas a la capitana.', 'She used to sing to me. Do not tell the captain.')] },
  kofi: { a: 20, b: 21.8, mira: [-0.3, 0.9], alla: N('«Despacio, que se despierta.»', '"Softly, you will wake it."'), dice: [N('Tengo el pie cansado y no sé de qué. Anoche lo mecí solo.', 'My foot is tired and I do not know why. Last night it was rocking on its own.')] },
  dele: { a: 31, b: 11, mira: [-0.7, 0.5], alla: N('«Siéntate. Se enfría.»', '"Sit down. It is getting cold."'), dice: [N('Serví seis platos. Somos cinco. No pude quitar el otro.', 'I set six plates. There are five of us. I could not take the last one away.')] },
  ngozi: { a: -50, b: 3.4, mira: [-0.9, 0.2], alla: N('«Ese no es el muelle. El muelle era el otro.»', '"That is not the landing. The other one was."'), dice: [N('Allá abajo el pueblo estaba entero. Aquí faltan dos casas.', 'Down there the village was whole. Here two houses are missing.')] },
};
export interface NidoGuardado { vivos: string[]; perdidos: string[]; /** qué cuenta ya dijo cada quien (Oyá y Tlalli la dicen una vez, y otra si cambia) */ dicho?: Record<string, string> }
export const guardado = (d: DatosHeroe): NidoGuardado => { const q = d as { nido3d?: NidoGuardado }; return (q.nido3d ??= { vivos: [], perdidos: [] }); };
const mision = (d: DatosHeroe): string => { const e = (d.misiones as Record<string, number>)?.m3_tunde ?? 0; return e === 2 ? 'espera' : e === 3 ? ((d as any).elecciones?.m3_tunde === 0 ? 'timon' : 'no') : ''; };

// ------------------------------------------------------------------ los que volvieron, en el Muelle
/** Tunde: recién traído espera al lado de Tlalli, mirando el agua. Si lo perdonaste timonea el barco, de cara a la selva. Si no, no está. */
const DE_TUNDE: Record<string, Omit<Vecino, 'id' | 'x' | 'y'> & { a: number; b: number }> = {
  espera: { a: 16, b: -15.6, mira: [0.3, 0.95], fijo: true, hace: [['quieto', 9, 16]], dice: [N('¿Se ve el río desde aquí? No. Todavía no.', 'Can you see the river from here? No. Not yet.')] },
  timon: { a: -79.5, b: 3.1, mira: [0.97, -0.24], hace: [['quieto', 12, 20]], dice: [N('El río va para un solo lado. Me lo repito.', 'The river only runs one way. I keep telling myself.'), N('¿Tú también la oyes? No. Yo tampoco.', 'Do you hear it too? No. Neither do I.')] },
};
const tunde = (d: DatosHeroe): Vecino[] => { const q = DE_TUNDE[mision(d)]; if (!q) return []; const [x, y] = cel(q.a, q.b); return [{ id: SALE.tunde[0], ...q, x, y, de: 'nido_tunde' } as Vecino]; };
/** Los que están en el Muelle porque alguien los bajó (gente3d.ts los pide al llegar a cada tierra con gente). */
G.__masVecinos3d = (j: Juego, P: { extra: Record<string, unknown>; guion?: string }) => { const d = j.heroe?.d; if (!d || P.guion !== 'a3_muelle') return []; ((j as any).tunde3d = mision(d)); return [...((d as { nido3d?: NidoGuardado }).nido3d?.vivos ?? []).filter((id) => MARINEROS[id]).map((id) => { const q = MARINEROS[id], [x, y] = cel(q.a, q.b); return { id: SALE[id][0], x, y, mira: q.mira, dice: q.dice, hace: [['quieto', 9, 16]], de: 'nido_' + id }; }), ...tunde(d)]; };
/** En cada cuadro del Muelle: la camisa de cada marinero la primera vez que se lo ve, y Tunde donde lo deja lo que decidiste (se decide hablando ahí mismo). */
export function vuelven(M: { actores: Map<any, any> }, j: Juego): void {
  const V = (j as any).vecinos3d as any[] | undefined, d = j.heroe?.d; if (!V || !d) return; const e = mision(d);
  if ((j as any).tunde3d !== e) { (j as any).tunde3d = e; const i = V.findIndex((n) => n.g3?.P?.de === 'nido_tunde'); if (i >= 0) V.splice(i, 1); for (const v of tunde(d)) { const n = nuevoNpc(v.id, v.x, v.y, 's') as any; n.vecino = true; n.g3 = nace(v, v.dice); V.push(n); } }
  for (const n of V) { const de = n.g3?.P?.de as string | undefined; if (!de || n.camisa3d) continue; const a = M.actores.get(n), q = SALE[de.slice(5)]; if (!a || !q) continue; n.camisa3d = true; deBarco(a.c.o, { raya: q[1], piel: q[2], alto: q[3], chaqueta: de === 'nido_tunde' }); }
}

// ------------------------------------------------------------------ la cuenta: a los que quedaron allá los nombran ellas, una frase cada una
const CU: [string[], string[]] = [['ninguno', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete'], ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven']], Ma = (s: string) => s[0].toUpperCase() + s.slice(1);
/** `v` volvieron, `p` ardieron y el resto sigue colgado, vivo. */
export function cuenta(npc: string, v: number, p: number): [string, string] | null {
  const q = 7 - v - p, [E, I] = CU, es = (n: number, uno: string, mas: string) => (n === 1 ? uno : mas);
  if (npc === 'oya') {
    if (v === 7) return N('Perdí siete y volvieron siete. Eso en el mar no pasa.', 'I lost seven and seven came back. That does not happen at sea.');
    const a = v ? `Perdí siete. ${es(v, 'Volvió uno', 'Volvieron ' + E[v])}.` : 'Perdí siete. No volvió ninguno.', b = v ? `I lost seven. ${Ma(I[v])} came back.` : 'I lost seven. None came back.';
    return p && q ? N(a + ' De los otros, unos cuelgan todavía y a los demás los traes en la ropa, hechos humo.', b + ' Of the rest, some still hang there, and the others you carry on your clothes, as smoke.') : p ? N(a + ' Tu ropa huele a humo, y no te pregunto.', b + ' Your clothes smell of smoke, and I will not ask.') : N(a + ' Los demás siguen allá abajo, respirando, y eso lo sabemos los dos.', b + ' The rest are still down there, breathing, and we both know it.');
  }
  if (npc === 'tlalli') {
    if (v === 7) return N('Los siete durmieron anoche sin que nadie les cantara.', 'All seven slept last night with no one singing to them.');
    const a = `${p === 7 ? 'A los siete los quemaste' : es(p, 'A uno lo quemaste', `A ${E[p]} los quemaste`)}: la seda y la gente arden igual.`, b = `${p === 7 ? 'You burned all seven' : `You burned ${I[p]}`}: silk and people burn the same.`, c = `${es(q, 'Queda uno colgado, y respira', `Quedan ${E[q]} colgados, y respiran`)}. Un hilo se corta cualquier día.`, e = `${es(q, 'One still hangs there, breathing', `${Ma(I[q])} still hang there, breathing`)}. A thread can be cut any day.`;
    return p && q ? N(a + ' ' + c, b + ' ' + e) : p ? N(a, b) : N(c, e);
  }
  return null;
}
let ahora = { k: '', t: 0 };
/** Lo que se suma al saludo (historia.ts). Mientras Tunde espera, siempre; después, hasta que la hayan dicho. Quien cerró el encargo antes de que el Nido se pudiera pisar no tiene a quién contar. */
const delNido = (npc: string, d: DatosHeroe): [string, string] | null => {
  if (!G.__acto3d || (npc !== 'oya' && npc !== 'tlalli') || d.acto !== 3) return null; const e = mision(d); if (!e) return null; const S = (d as { nido3d?: NidoGuardado }).nido3d; if (!S && e !== 'espera') return null;
  const v = S?.vivos.length ?? 0, p = S?.perdidos.length ?? 0, k = v + '/' + p, ya = npc + k; if (e !== 'espera' && S?.dicho?.[npc] === k && !(ahora.k === ya && Date.now() - ahora.t < 40000)) return null;
  (guardado(d).dicho ??= {})[npc] = k; ahora = { k: ya, t: Date.now() }; return cuenta(npc, v, p);
};
G.__colaDicho3d = (npc: string, d: DatosHeroe) => delNido(npc, d) ?? G.__colaManglar3d?.(npc, d) ?? null; // (los tres del Manglar, manglar_voz.ts)
