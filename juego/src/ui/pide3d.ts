// Un panel del mundo nuevo que todavía no bajó (2 ene 2027). Cada uno vive en su propio archivo y se traen de a uno en los ratos libres: el que abría la página y le hablaba a alguien en los primeros segundos veía el panel de hierro, el del juego de
// pixel, y a veces más de una vez. Ahora el panel que hace falta se pide en el acto, pasa adelante de los demás, y mientras llega entra la piedra a oscuras en su sitio. Si en ocho segundos no vino (sin red y sin tenerlo guardado), contesta el de siempre.
import { ctx } from '../nucleo/lienzo';
import { piedraNegra } from '../mundo3d/inv_oscuro';

const G = globalThis as any, ESPERA = 8000;
const DE: Record<string, [string, string, () => Promise<unknown>]> = {
  dialogo: ['__charla3d', '__charlaVieja', () => import('../mundo3d/charla3d')], viaje: ['__viaje3d', '__viajeViejo', () => import('../mundo3d/viaje3d')], misiones: ['__misiones3d', '__misionesViejas', () => import('../mundo3d/misiones3d')],
  tienda: ['__trato3d', '__tiendaVieja', () => import('../mundo3d/trato3d')], cofre: ['__trato3d', '__tiendaVieja', () => import('../mundo3d/trato3d')], relicario: ['__rel3d', '__relicarioViejo', () => import('../mundo3d/relicario3d')],
  pers: ['__per3d', '__personajeViejo', () => import('../mundo3d/personaje3d')], hoja: ['__per3d', '__personajeViejo', () => import('../mundo3d/personaje3d')], habs: ['__hab3d', '__habilidadesViejas', () => import('../mundo3d/habilidades3d')], inv: ['__inv3d', '__inventarioViejo', () => import('../mundo3d/inventario3d')],
};
const desde = new Map<string, number>();
/** ¿Está bajando? Entonces ya se pidió, la piedra a oscuras ya se pintó en ese rectángulo, y no hay que dibujar el de siempre. */
export function bajando3d(p: string, rect: () => [number, number, number, number]): boolean {
  const q = DE[p], ya3 = q && G[q[0]]; if (!q || !G.__acto3d || (ya3 && !ya3.deMentira) || G[q[1]] || (q[0] !== '__inv3d' && G.__inventarioViejo)) { if (desde.size) desde.delete(p); return false; }
  const ya = performance.now(); let t = desde.get(p); if (t === undefined) { desde.set(p, (t = ya)); void q[2]().catch(() => { desde.set(p, -1e9); }); } if (ya - t > ESPERA) return false; G.__piedra3d = p; /* (las pruebas) */
  const [x, y, w, h] = rect(), k = Math.min(1, (ya - t) / 160); ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = ctx.createPattern(piedraNegra(), 'repeat')!; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y + h - 2, w, 2); ctx.restore(); return true;
}
