// Lo que se le pegó al héroe cuando se pinta al vuelo (24 dic 2026). La suciedad, el agua, la nieve, la sangre y el equipo gastado se armaban en la CPU punto por punto sobre
// la silueta de cada cuadro guardado: con la tela viva cada cuadro es nuevo y eso no se puede hacer sesenta veces por segundo (y en los cuadros de paso ya se perdía: el barro
// parpadeaba al arrancar). Ahora van en el mismo sombreador que pinta al héroe, pegados a su cuerpo (`FS_SUCIO` en mov/b3d/pintar_b.html); acá solo se junta qué lleva encima,
// de a escalones, con una clave corta para que los cuadros guardados se repinten solo cuando cambia. `__suciedadCPU` vuelve a lo de antes.
import type { Juego } from '../juego/mundo';
import { vivo, heroeVivo } from '../juego/heroe_vivo';
import { desgasteDe } from './desgaste';

const G = globalThis as any;
export interface Sucio { clave: string; datos: { barro: number; mojado: number; nieve: number; ceniza: number; polvo: number; seco: number; lluvia: boolean; rgb: number[]; gastA: number; gastR: number; manchas: { parte?: string; lado?: number; alt?: number; ang?: number; arma?: boolean; u: number; r: number; s: number; e: number }[] } }
const esc = (x: number) => (x > 0.03 ? Math.max(1, Math.round(Math.min(1, x) * 8)) / 8 : 0);
let ult: Sucio | null = null, tUlt = -9;
/** Qué lleva pegado ahora (null: limpio y sano). Se junta a lo sumo diez veces por segundo. */
export function sucioVuelo(j: Juego): Sucio | null {
  if (G.__suciedadCPU) return null; if (j.t >= tUlt && j.t - tUlt < 0.1) return ult; tUlt = j.t;
  const [gastA, gastR] = desgasteDe(j.heroe.d), va = heroeVivo() && !G.__suciedadVieja, llueve = va && !!(j.zona as any).lluvia && j.zona.tipo !== 'mazmorra' && !G.__sinLluvia;
  const b = va ? esc(vivo.barro) : 0, m = va ? esc(vivo.mojado) : 0, n = va ? esc(vivo.nieve) : 0, c = va ? esc(vivo.ceniza) : 0, p = va ? esc(vivo.polvo) : 0, seco = vivo.barroT < 0 ? 1 : Math.round(Math.min(1, (j.t - vivo.barroT) / 25) * 4) / 4, L = va ? vivo.manchas.slice(-30) : [];
  if (!gastA && !gastR && !b && !m && !n && !c && !p && !llueve && !L.length) return (ult = null);
  const edad = (t: number) => Math.min(5, Math.floor((j.t - t) / 8)), clave = `${b * 8}${m * 8}${n * 8}${c * 8}${p * 8}${b ? seco * 4 : 0}${llueve ? 'l' : ''}${gastA}${gastR}${b ? vivo.barroRgb.join('.') : ''}:${L.length}.${L[0]?.s ?? 0}.${L.map((x) => edad(x.t)).join('')}`;
  if (ult && ult.clave === clave) return ult;
  return (ult = { clave, datos: { barro: b, mojado: m, nieve: n, ceniza: c, polvo: p, seco, lluvia: llueve, rgb: [...vivo.barroRgb], gastA, gastR, manchas: L.filter((x) => x.arma || x.parte).map((x) => ({ parte: x.parte, lado: x.lado ?? 0, alt: x.alt ?? 0.5, ang: x.ang ?? 0, arma: x.arma, u: x.u, r: x.r, s: x.s, e: edad(x.t) / 5 })) } });
}
