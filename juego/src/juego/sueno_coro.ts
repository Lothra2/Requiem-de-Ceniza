// Quién está en el Sueño de Vesperio (flojo cerrado, 30 nov 2026). Con el dado de `poblar` el primero de la lista sale el 55 %
// de las veces y la monja hueca llenaba 25 de 43 cuerpos. Acá, ya repartidos, se le da a cada grupo quién es según dónde quedó:
//
//   el coro          los grupos junto a un banco del coro o al atril de Vesperio son monjas huecas (las que siguen cantando),
//                    y a lo sumo un élite, la que lleva el coro;
//   la corte         el grupo más cercano al que dirige el coro son sus cultistas, y la escolta que llega por oleadas es su
//                    coro y su corte (monjas, cultistas y un sin rostro);
//   lo demás         por turno, el que más le falta a la mezcla: penitentes y sin rostro repartidos por toda la nave, y menos
//                    aparecidas, ahogados y cultistas.
//
// Los élites también: cada uno a lo que más falta (el único con los suyos, que lo siguen). Los cuerpos, sitios, niveles, mods y
// nombres de único quedan; solo cambia quién es. `__suenoPobladoViejo` vuelve al dado de antes.
import type { Monstruo } from './mundo';
import type { Zona } from '../mundo/zona';

/** La mezcla que se busca en todo el Sueño (fracción de cuerpos). */
export const MEZCLA_SUENO: Record<string, number> = { monja_hueca: 0.28, penitente: 0.19, sin_rostro: 0.19, aparecida: 0.12, cultista: 0.12, ahogado: 0.1 };
/** La escolta del que dirige el coro (llega por oleadas). */
export const CORTE_SUENO = ['monja_hueca', 'cultista', 'monja_hueca', 'sin_rostro', 'cultista'];
const CORO = ['sv_banco_coro', 'sv_atril'];

/** Le da a cada grupo de `out` su identidad. `recrear(m, id)` arma el mismo cuerpo con otra ficha. Cambia `out` en el lugar. */
export function componerSueno(z: Zona, out: Monstruo[], recrear: (m: Monstruo, id: string) => Monstruo, azar: () => number): void {
  if ((globalThis as any).__suenoPobladoViejo) return;
  const jefe = out.find((m) => m.calidad >= 2 && (m.def.ia === 'jefe' || (m as any).oleada));
  if (jefe && (jefe as any).oleada) (jefe as any).oleada.ids = CORTE_SUENO.slice();
  const coros = z.objetos.filter((o) => CORO.includes(o.id)).map((o) => [o.cx + o.hw / 2, o.cy + o.hh / 2] as [number, number]);
  // los grupos: por campamento (`camp`), sin el jefe
  const grupos = new Map<number, Monstruo[]>();
  for (const m of out) if (m !== jefe && !m.dueno) { const k = m.camp ?? -1 - out.indexOf(m); (grupos.get(k) ?? grupos.set(k, []).get(k)!).push(m); }
  const lista = [...grupos.values()].map((g) => {
    const cx = g.reduce((s, m) => s + m.x, 0) / g.length, cy = g.reduce((s, m) => s + m.y, 0) / g.length;
    const dCoro = Math.min(99, ...coros.map(([x, y]) => Math.hypot(x - cx, y - cy)));
    const dJefe = jefe ? Math.hypot(jefe.x - cx, jefe.y - cy) : 99;
    return { g, cx, cy, dCoro, dJefe, elite: g.some((m) => m.calidad >= 1) };
  });
  const total = out.length - (jefe ? 1 : 0), cuenta: Record<string, number> = {};
  for (const id of Object.keys(MEZCLA_SUENO)) cuenta[id] = 0;
  const falta = (id: string) => MEZCLA_SUENO[id] * total - cuenta[id];
  const nuevo = new Map<Monstruo, Monstruo>();
  const dar = (g: Monstruo[], id: string) => { for (const m of g) { if (m.def.id !== id) nuevo.set(m, recrear(m, id)); cuenta[id]++; } };
  // 1) el coro: lo común más cerca de un banco o del atril (hasta lo que le toca a la monja, un poco más si sobran bancos)
  const comunes = lista.filter((x) => !x.elite);
  const corte = jefe ? comunes.filter((x) => x.dJefe < 22).sort((a, b) => a.dJefe - b.dJefe)[0] : undefined;
  const hechos = new Set<(typeof lista)[number]>();
  // (también un élite junto al coro: la que lo lleva; uno solo, y lo chico entra aunque lo grande ya no quepa)
  let eliteCoro = false;
  for (const x of lista.filter((q) => q !== corte && q.dCoro < 8).sort((a, b) => a.dCoro - b.dCoro)) {
    if (x.elite && eliteCoro) continue;
    if (cuenta.monja_hueca + x.g.length > MEZCLA_SUENO.monja_hueca * total * 1.5 + 1) continue;
    dar(x.g, 'monja_hueca'); hechos.add(x); if (x.elite) eliteCoro = true;
  }
  // 2) la corte del que dirige el coro
  if (corte) { dar(corte.g, 'cultista'); hechos.add(corte); }
  // 3) los élites (los más grandes primero) y después lo común que queda, cada uno a lo que más falta; lo cerca de un coro
  //    que ya no entraba no vuelve a ser monja si hay otra cosa que falte (así el coro no se come la mezcla)
  const resto = lista.filter((x) => !hechos.has(x)).sort((a, b) => Number(b.elite) - Number(a.elite) || b.g.length - a.g.length || a.cx - b.cx || a.cy - b.cy);
  for (const x of resto) {
    let mejor = '', mv = -1e9;
    for (const id of Object.keys(MEZCLA_SUENO)) {
      let v = falta(id) + azar() * 0.8;
      // un élite de monja hueca no se repite (era el único de cada dos), y los élites prefieren lo que pega de cerca
      if (x.elite && id === 'monja_hueca') v -= 2;
      if (v > mv) { mv = v; mejor = id; }
    }
    dar(x.g, mejor);
  }
  // los que seguían a un líder que se rehízo siguen al nuevo
  for (let i = 0; i < out.length; i++) { const n = nuevo.get(out[i]); if (n) out[i] = n; }
  for (const m of out) if (m.lider && nuevo.has(m.lider)) m.lider = nuevo.get(m.lider)!;
}
