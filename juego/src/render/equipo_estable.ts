// El equipo nuevo sin parpadeo (revisión de Fable, tanda 3, 19 dic 2026). Al ponerse un arma o una armadura, mientras el pintor
// pintaba lo nuevo, el héroe iba y venía entre lo viejo y lo nuevo: cada capa elegía por su lado (render/equipo_nuevo.ts mostraba
// el rumbo de al lado del equipo nuevo, render/heroe_veraz.ts lo pintado a medias de un rumbo, el rumbo vecino o el reposo, y lo que
// faltaba volvía al viejo), así que al girar o al cambiar de acción saltaba de un equipo al otro y de un rumbo al otro.
// Ahora, mientras se pinta, se ve una sola cosa: el equipo anterior entero (de cada rumbo, el suyo) hasta que lo nuevo tiene el reposo,
// el andar y la carrera enteros en los 8 rumbos; desde ahí lo nuevo, y no vuelve atrás. Lo que de lo nuevo todavía falta (atacar,
// lanzar, herido de un rumbo) va con el andar o el reposo nuevo de ese mismo rumbo: el equipo no cambia, nunca el rumbo de al lado,
// nunca un cuadro a medias, negro o vacío. Si el equipo cambia otra vez antes de terminar, sigue el anterior entero.
// `__equipoParpadeoViejo` (o `__movil3Viejo`) vuelve a lo de antes. `__estableLog = []` anota cada cuadro: [t, firma vista, acc,
// dir, negro] para las pruebas (t3830). `__puertaEstable` dice cuándo pasó a lo nuevo.
import type { Juego } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { cuadrosHeroe } from '../motor/assets';
import { cuadrosDeFirma, deFirmaB, vivosLista, firmaVivosAhora, firmaActualAhora, pintandoAhora } from '../motor/pintor';
import { cuadroNegro } from './heroe_cuadros';
import { viejo3 } from '../ui/movil3';
import { accsPuerta, puertaRapida } from '../motor/puerta_rapida';

const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const abiertas = new Set<string>();
const W_ = () => globalThis as any;
export const estable = { nuevo: 0, viejo: 0, diseno: 0, tal: 0, negro: 0 };

function esDe(firma: string, acc: string, q: Cuadro | undefined): boolean {
  if (!q || q.atlas) return false;
  if (deFirmaB(q) === firma) return true;
  for (const d of D8) { const v = cuadrosDeFirma(firma, acc, d); if (v && v.includes(q)) return true; }
  return false;
}
function esViejo(acc: string, q: Cuadro | undefined): boolean {
  if (!q || q.atlas) return false;
  const fv = firmaVivosAhora(); if (fv && deFirmaB(q) === fv) return true;
  for (const d of D8) { const v = vivosLista(acc, d); if (v && v.includes(q)) return true; }
  return false;
}
/** De qué equipo es lo que se va a ver: la firma nueva, la anterior, 'base' (lo horneado) o '?' */
function etiqueta(firma: string, acc: string, fs: Cuadro[]): string {
  const q = fs[0]; if (!q) return '?';
  if (q.atlas) return 'base';
  if (esDe(firma, acc, q)) return firma;
  if (esViejo(acc, q)) return firmaVivosAhora() || 'viejo';
  return deFirmaB(q) ?? (firmaVivosAhora() === firma ? firma : '?');
}
/** El rumbo de los 8 de la lista donde está q (de la firma nueva o de lo anterior), o '' */
function dirDe(firma: string | null, acc: string, q: Cuadro | undefined): string {
  if (!q) return '';
  for (const d of D8) { const v = firma ? cuadrosDeFirma(firma, acc, d) : vivosLista(acc, d); if (v && v.includes(q)) return d; }
  return '';
}
/** ¿Lo que venía es de este rumbo? (caminando, el de al lado vale: es el cuerpo que gira, render/giro_heroe.ts; los rumbos finos también) */
function mismoRumbo(firma: string | null, acc: string, q: Cuadro | undefined, D: string): boolean {
  const d = dirDe(firma, acc, q);
  if (!d) return firma ? deFirmaB(q) === firma : false; // (un rumbo fino o un medio cuadro de esa firma)
  if (d === D) return true;
  if (acc !== 'caminar' && acc !== 'correr') return false;
  const a = Math.abs(D8.indexOf(d) - D8.indexOf(D)); return a === 1 || a === 7;
}
const ok = (fs: Cuadro[] | null | undefined): fs is Cuadro[] => !!fs && fs.length > 0 && !cuadroNegro(fs[0]);

/** Lo que se va a dibujar del héroe, estable mientras se pinta el equipo nuevo. */
export function equipoEstable(j: Juego, fs: Cuadro[], acc: string, dir: string): Cuadro[] {
  const firma = (j as any).firma as string | undefined;
  const sal = (r: Cuadro[], k: keyof typeof estable) => {
    estable[k]++;
    const L = W_().__estableLog; if (L) { const q = r[0]; L.push([performance.now() / 1000, firma ? etiqueta(firma, acc, r) : '?', acc, dir, q ? (cuadroNegro(q) ? 1 : 0) : 1]); }
    return r;
  };
  if (!fs.length || !firma) return sal(fs, 'tal');
  if (viejo3('__equipoParpadeoViejo') || W_().__pintorBMuerto || j.heroe.muerto) return sal(fs, 'tal');
  const fv = firmaVivosAhora();
  // nada que pintar (o ya terminado): lo de siempre
  if (fv === firma || firma === 'base' || (!pintandoAhora() && firmaActualAhora() === firma)) return sal(fs, 'tal');
  const D = D8.includes(dir) ? dir : 's';
  // ¿ya se pasa a lo nuevo? recién cuando el reposo, el andar y la carrera están enteros en los 8 rumbos (lo que más se ve); desde
  // ahí no vuelve atrás, y lo que todavía no está de otra acción va con el reposo nuevo de ese mismo rumbo (el equipo no cambia)
  if (firmaActualAhora() === firma && !abiertas.has(firma) && accsPuerta().every((a) => D8.every((d) => ok(cuadrosDeFirma(firma, a, d))))) { abiertas.add(firma); if (abiertas.size > 8) abiertas.delete(abiertas.values().next().value!); W_().__puertaEstable = { firma, t: performance.now() / 1000 }; }
  if (abiertas.has(firma) && firmaActualAhora() === firma) {
    const nuevo = cuadrosDeFirma(firma, acc, D);
    if (ok(nuevo)) return sal(mismoRumbo(firma, acc, fs[0], D) && !cuadroNegro(fs[0]) ? fs : nuevo, 'nuevo');
    const sust = (acc === 'correr' ? ['caminar', 'quieto'] : acc === 'caminar' ? ['correr', 'quieto'] : ['quieto']).map((a) => cuadrosDeFirma(firma, a, D)).find(ok);
    if (sust) return sal(sust, 'nuevo');
  }
  // si no, lo anterior entero de este mismo rumbo (el equipo que se llevaba)
  const viejo = fv && fv !== firma ? vivosLista(acc, D) : null;
  if (ok(viejo)) return sal(mismoRumbo(null, acc, fs[0], D) && !cuadroNegro(fs[0]) ? fs : viejo, 'viejo');
  // sin equipo anterior pintado (salía con el de la clase): lo horneado, si el cuerpo es el de la clase
  if (fs[0].atlas && !cuadroNegro(fs[0])) return sal(fs, 'tal');
  if (!(j.heroe.d as any).aspecto) { const h = cuadrosHeroe(j.heroe.d.clase, acc, D); if (ok(h)) return sal(h, 'diseno'); }
  return sal(fs, 'tal');
}
(globalThis as any).__equipoEstable = estable;

/**
 * (tanda 4) Cuánto le falta a la puerta del equipo que se está pintando: de 0 a 1 mientras se ve el equipo anterior esperándolo, null si
 * no hay nada que esperar (ya se ve lo nuevo, o nada se pinta). main.ts lo dice en «Forjando tu equipo». `__puertaLentaVieja` lo de antes.
 */
export function avancePuerta(j: Juego): number | null {
  const firma = (j as any).firma as string | undefined;
  if (!firma || firma === 'base' || !puertaRapida() || W_().__pintorBMuerto || j.heroe.muerto) return null;
  if (firmaVivosAhora() === firma || abiertas.has(firma) || firmaActualAhora() !== firma || !pintandoAhora()) return null;
  const as = accsPuerta(); let n = 0;
  for (const a of as) for (const d of D8) if (ok(cuadrosDeFirma(firma, a, d))) n++;
  return n / (as.length * D8.length);
}
