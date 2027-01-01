// Qué lleva puesto cada uno de los que pelean en la ciudad hundida (la ropa está hecha en noche_ahogados.py). Los ahogados son los de esa noche que no tienen nombre, así que cada quien va vestido de su barrio: la de los telares al oeste, el que tocaba al este, el del río abajo. Los diablillos, con lo que robaron en las azoteas.
import type { Monstruo } from '../juego/mundo';

const az = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** A cada uno lo suyo, una vez. De tres, uno sigue como siempre: una ciudad no viste de uniforme. */
export function visteALaNoche(L: Monstruo[]): void {
  for (const e of L as any[]) {
    if (e.variante3d || e.de3 || e.yace3 || (e.def.id !== 'ahogado' && e.def.id !== 'diablillo')) continue; const r = az(e.id ?? 0, 7), nom = String(e.nombre?.[0] ?? e.nombre ?? '');
    if (/^Ixmal/.test(nom)) { e.variante3d = 'ixmal'; continue; } if (/^Zipa/.test(nom)) { e.variante3d = 'anillos'; continue; } if ((e.calidad ?? 0) >= 2) continue;
    if (e.def.id === 'diablillo') { e.variante3d = r < 0.36 ? 'olla' : r < 0.68 ? 'cortina' : undefined; continue; }
    const rio = e.y > 168 || (e.x > 150 && e.y > 140), este = e.x > 96; e.variante3d = r > 0.70 ? undefined : rio ? 'rio' : este ? (r < 0.52 ? 'tambores' : 'telares') : r < 0.50 ? 'telares' : 'tambores';
  }
}
