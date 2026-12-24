// El cadáver y la Marca que se apaga (reglas de Diablo 2, 29 nov 2026).
//
// Cadáver: en Pesadilla e Infierno, al morir el héroe deja su cuerpo donde cayó con todo lo que llevaba puesto (armas de los dos
// juegos, armadura, joyas y talismán). Despierta en el pueblo sin nada de eso y vuelve a buscarlo: un clic en el cuerpo y lo
// recupera todo (lo que lleve puesto en ese momento va a la bolsa, y si no cabe, al piso). Si muere otra vez antes, quedan los
// dos cuerpos y se recuperan los dos. Se guarda en el campo opcional `cadaveres` (zona, posición y equipo). En Normal, como
// siempre. `__cadaverViejo` lo apaga.
//
// Una sola vida (`extremo`): al morir la Marca se apaga. El héroe queda en la vigilia con su carta apagada (`apagado`), se puede
// mirar pero no jugar, y no se borra solo. `__extremoViejo` lo apaga (vuelve a revivir como siempre).
import type { Objeto } from './objetos';
import { meterEnBolsa, CASILLAS, type CadaverGuardado, type Casilla, type DatosHeroe } from './heroe';
import { Sonido } from '../audio/sonido';
import { recalc, msg, soltar, particulas, efecto, type Juego } from './mundo';
import type { ObjZ } from '../mundo/zona';

export const sinCadaver = () => !!(globalThis as any).__cadaverViejo;
export const sinExtremo = () => !!(globalThis as any).__extremoViejo;
export const TOPE_CADAVERES = 8;

/** ¿Este héroe deja cuerpo al morir? En Pesadilla e Infierno, y no si es de una sola vida (ese no vuelve). */
export const dejaCadaver = (d: DatosHeroe) => !sinCadaver() && (d.dificultad ?? 0) >= 1 && !(d.extremo && !sinExtremo());

/** Al revivir: el cuerpo se queda donde cayó con lo puesto. Devuelve cuántas piezas quedaron en él. */
export function dejarCadaverDe(j: Juego): number {
  const h = j.heroe, d = h.d;
  if (!dejaCadaver(d)) return 0;
  const equipo: CadaverGuardado['equipo'] = {}; let n = 0;
  for (const c of CASILLAS) { const o = d.equipo[c]; if (o) { equipo[c] = o; n++; } }
  const a2 = d.armas2 && (d.armas2.arma || d.armas2.izq) ? { ...d.armas2 } : undefined; if (a2) n += (a2.arma ? 1 : 0) + (a2.izq ? 1 : 0);
  if (!n) return 0;
  const lista = (d.cadaveres ??= []);
  lista.push({ zona: j.zona.id, x: Math.round(h.x * 100) / 100, y: Math.round(h.y * 100) / 100, t: Date.now(), equipo, ...(a2 ? { armas2: a2 } : {}) });
  // (tope: si se pasa, el más viejo se junta con el que le sigue, así nada se pierde)
  while (lista.length > TOPE_CADAVERES) { const v = lista.shift()!, s = lista[0]; for (const [k, o] of Object.entries(v.equipo)) if (o) { if (!s.equipo[k as Casilla]) s.equipo[k as Casilla] = o; else ((s as any).sobra ??= []).push(o); } for (const o of [v.armas2?.arma, v.armas2?.izq, ...((v as any).sobra ?? [])]) if (o) ((s as any).sobra ??= []).push(o); }
  d.equipo = {}; delete d.armas2; d.juegoArmas = 0;
  recalc(j);
  return n;
}

/** Los cuerpos que hay en esta zona, cada uno con su objeto de mundo (para el clic: `tag: 'cadaver'`). */
const objDe = new WeakMap<CadaverGuardado, ObjZ>();
export function cadaveresEn(d: DatosHeroe, zid: string): { c: CadaverGuardado; o: ObjZ }[] {
  if (sinCadaver()) return [];
  const out: { c: CadaverGuardado; o: ObjZ }[] = [];
  for (const c of d.cadaveres ?? []) {
    if (c.zona !== zid) continue;
    let o = objDe.get(c); if (!o) { o = { id: 'heroe_cadaver', v: '', cx: Math.floor(c.x), cy: Math.floor(c.y), hw: 1, hh: 1, bloquea: false, tag: 'cadaver', dato: { c } } as any as ObjZ; objDe.set(c, o); }
    out.push({ c, o });
  }
  return out;
}

/** Clic en el cuerpo: vuelve todo lo suyo. Lo que lleva puesto ahora va a la bolsa (o al piso si no cabe). */
export function recuperarCadaver(j: Juego, c: CadaverGuardado): boolean {
  const h = j.heroe, d = h.d, lista = d.cadaveres ?? [], i = lista.indexOf(c);
  if (i < 0) return false;
  const aBolsa: Objeto[] = [];
  const poner = (cas: Casilla, o: Objeto) => { const ya = d.equipo[cas]; if (ya) aBolsa.push(ya); d.equipo[cas] = o; };
  const traeArmas = !!(c.equipo.arma || c.equipo.izq);
  if (traeArmas) { if (d.equipo.arma) aBolsa.push(d.equipo.arma); if (d.equipo.izq) aBolsa.push(d.equipo.izq); delete d.equipo.arma; delete d.equipo.izq; }
  for (const [cas, o] of Object.entries(c.equipo) as [Casilla, Objeto][]) if (o) poner(cas, o);
  // el otro juego de armas vuelve a su lugar; lo que hubiera ahí va a la bolsa
  if (c.armas2?.arma || c.armas2?.izq) { if (d.armas2?.arma) aBolsa.push(d.armas2.arma); if (d.armas2?.izq) aBolsa.push(d.armas2.izq); d.armas2 = { ...c.armas2 }; }
  for (const o of ((c as any).sobra ?? []) as Objeto[]) aBolsa.push(o);
  let alPiso = 0;
  for (const o of aBolsa) if (!meterEnBolsa(d, o)) { soltar(j, h.x, h.y, [{ obj: o } as any]); alPiso++; }
  lista.splice(i, 1); if (!lista.length) delete d.cadaveres;
  recalc(j);
  // lo que se ve y se oye: el cuerpo se deshace en ceniza y el equipo vuelve con un fogonazo
  particulas(j, c.x, c.y, 26, 'ceniza', '#c8b8a0', 1.3, 18);
  efecto(j, 'chispas_curacion', h.x, h.y, 0, 1);
  if ((globalThis as any).__sonidosReglasViejos) { Sonido.efecto('equipar', { vol: 0.9 }); Sonido.efecto('santuario', { vol: 0.5 }); } else Sonido.efecto('cadaver_recupera');
  msg(j, alPiso ? [`Recuperas lo tuyo. ${alPiso} pieza${alPiso > 1 ? 's' : ''} no cupo en la bolsa y quedó en el piso.`, `You take back what is yours. ${alPiso} piece${alPiso > 1 ? 's' : ''} did not fit and lies on the ground.`]
    : ['Recuperas lo tuyo. El cuerpo se deshace en ceniza.', 'You take back what is yours. The body crumbles to ash.'], '#d8c8a0');
  return true;
}

/** Una sola vida: la Marca se apaga. Deja al héroe marcado (la vigilia lo muestra apagado y no lo deja jugar). */
export function apagarMarca(j: Juego) {
  const d = j.heroe.d;
  d.apagado = { t: Date.now(), zona: j.zona.id, nivel: d.nivel };
}
export const esExtremo = (d: DatosHeroe) => !!d.extremo && !sinExtremo();

void CASILLAS;
