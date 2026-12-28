// Lo propio de la página del acto 1 en 3D mientras las demás tierras se levantan: los caminos que todavía no están avisan y no te sacan del Páramo, si caes despiertas en el arco, y el rastreador dice qué hay para hacer acá.
import type { Juego } from '../juego/mundo';
import type { Zona } from '../mundo/zona';
import { ACTO3D } from '../prueba';
import { puede3d } from './escena3d';

/** ¿Ese camino lleva a una tierra que todavía no está en 3D? */
export const caminoCerrado = (de: string, a: string) => ACTO3D && puede3d(de) && !puede3d(a);
export const AVISO: [string, string] = ['Ese camino todavía se está levantando. Por ahora, el Páramo es tuyo.', 'That road is still being raised. For now, the Moor is yours.'];
/** Adónde se vuelve al caer. */
export const despertarEn = (): { id: string; entrada: string } | null => (ACTO3D ? { id: 'a1_paramo', entrada: 'refugio' } : null);
const cuenta = new WeakMap<Zona, { elites: number }>();
export function rumboMuestra(j: Juego): { nombre: string; objetivo: string; paso: string | null; vuelve: boolean } | null {
  if (!ACTO3D || !puede3d(j.zona.id)) return null; const z = j.zona, en = j.idi === 1; let c = cuenta.get(z); if (!c) cuenta.set(z, (c = { elites: j.monstruos.filter((m) => !m.dueno && m.calidad >= 1).length }));
  let n = 0, a = 0; for (const o of z.objetos) if (o.tag === 'cofre') { n++; if (/^abiert|^abriendo/.test(o.v)) a++; } const vivos = j.monstruos.filter((m) => !m.dueno && m.calidad >= 1 && !m.muerto).length, e = Math.max(0, c.elites - vivos), L = ((z as any).lugares ?? []) as { nombre?: [string, string]; visto?: boolean }[], V = L.filter((l) => l.nombre), v = V.filter((l) => l.visto).length;
  const listo = a >= n && e >= c.elites; return { nombre: en ? 'Velmora Moor' : 'El Páramo de Velmora', objetivo: listo ? (en ? 'The moor has gone quiet.' : 'El páramo quedó en silencio.') : en ? `Chests ${a} of ${n} · Champions ${e} of ${c.elites}` : `Cofres ${a} de ${n} · Campeones ${e} de ${c.elites}`, paso: V.length && v < V.length ? (en ? `Places found: ${v} of ${V.length}` : `Lugares encontrados: ${v} de ${V.length}`) : null, vuelve: listo };
}
