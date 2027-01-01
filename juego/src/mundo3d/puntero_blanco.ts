// A quién le va a ir el próximo golpe cuando se juega con el dedo. La cuenta es la del botón (main.ts, `tactil`): una sola para los dos, así la marca de brasa cae siempre en el mismo al que de verdad se le pega.
import { DIR_VEC, esDistancia, habilidadDe, type Juego, type Monstruo } from '../juego/mundo';
import { lineaLibre } from '../mundo/zona';
import { E, palancaMueve } from '../nucleo/lienzo';

const lejos = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
/** El blanco de un botón: hasta 14 casillas (lo que entra en pantalla), prefiriendo al que el héroe tiene delante (hacia donde camina o mira) y al último que eligió. */
export function elegirBlanco(j: Juego): Monstruo | null {
  const h = j.heroe; let best: Monstruo | null = null, bd = Infinity; const [fx, fy] = DIR_VEC[h.dir] ?? [0.7, 0.7], fa = Math.atan2(fy, fx), previo = (h as any).blancoTactil as Monstruo | undefined;
  for (const m of j.monstruos) if (!m.muerto && !m.dueno && m.estado !== 'surgir' && !(m as any).sinCuerpo) {
    const d = lejos(m.x, m.y, h.x, h.y); if (d > 14) continue; let da = Math.abs(Math.atan2(m.y - h.y, m.x - h.x) - fa); if (da > Math.PI) da = Math.PI * 2 - da;
    const punt = d * (1 + 0.9 * (da / Math.PI)) * (m === previo ? 0.75 : 1); if (punt < bd) { bd = punt; best = m; }
  }
  return best;
}
/** El que se lleva el próximo golpe: el que ya va persiguiendo, el que tiene al alcance si pega solo (Agresivo), o el que elegiría el botón. */
export function proximoGolpe(j: Juego): Monstruo | null {
  const h = j.heroe; if (h.muerto || j.zona.tipo === 'pueblo') return null; const anda = palancaMueve(), hb = habilidadDe(h.d.izq), arma = h.c.tipoArma, tiro = !!h.c.distancia, llega = (m: Monstruo) => lejos(m.x, m.y, h.x, h.y) <= (tiro ? 9 : arma === 'lanza' || arma === 'alabarda' || arma === 'guadana' ? 2 : 1.4) + m.radio;
  // va por uno: ese, salvo que en el camino otro le quede a mano y el botón lo fuera a preferir. A mitad de un golpe, el que se elegiría al tocar de nuevo (con el dedo sostenido sobre uno, ese)
  const o = h.objetivo; if (o && !o.muerto && o.estado !== 'surgir') { const e = elegirBlanco(j); if (h.acc === 'atacar' || h.acc === 'lanzar') return E.izq ? o : e ?? o; return e && e !== o && !llega(o) && llega(e) ? e : o; }
  if ((h.d as any).agresivo && !h.camino && !h.destino && !anda) { // (la misma cuenta de main.ts cuando pega solo: el más cercano que alcanza)
    const alc = tiro ? 9 : arma === 'lanza' || arma === 'alabarda' || arma === 'guadana' ? 2 : 1.4; let b: Monstruo | null = null, bd = 1e9; for (const m of j.monstruos) { if (m.muerto || m.dueno || m.estado === 'surgir' || (m as any).surgiendo > 0) continue; const d = lejos(m.x, m.y, h.x, h.y); if (d > alc + m.radio || d >= bd || (tiro && !lineaLibre(j.zona, h.x, h.y, m.x, m.y))) continue; bd = d; b = m; } if (b) return b;
  }
  const b = elegirBlanco(j), cuerpo = !esDistancia(j, hb) && !(h.d.izq === 'ataque' && tiro);
  return b && cuerpo && anda && lejos(b.x, b.y, h.x, h.y) > 4 + b.radio ? null : b; // (caminando con la palanca no se va a buscar al que está lejos: pega al frente)
}
