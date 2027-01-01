// Un panel del mundo nuevo que todavía no bajó (2 ene 2027). Cada uno vive en su propio archivo y se traen de a uno en los ratos libres: el que abría la página y le hablaba a alguien en los primeros segundos veía el panel de hierro, el del juego de
// pixel, y a veces más de una vez. Ahora el panel que hace falta se pide en el acto, pasa adelante de los demás, y mientras llega entra la piedra a oscuras en su sitio. Si no puede venir (sin red y sin tenerlo guardado) contesta el de siempre. Con la red muy lenta la piedra dice que ya viene, y tocarla la cierra.
import { ctx, E } from '../nucleo/lienzo';
import { T as TX } from './comun';
import { textoGotico } from './texto_gotico';
import { piedraNegra } from '../mundo3d/inv_oscuro';

const G = globalThis as any, ESPERA = 25000, AVISA = 3000;
const DE: Record<string, [string, string, () => Promise<unknown>]> = {
  dialogo: ['__charla3d', '__charlaVieja', () => import('../mundo3d/charla3d')], viaje: ['__viaje3d', '__viajeViejo', () => import('../mundo3d/viaje3d')], misiones: ['__misiones3d', '__misionesViejas', () => import('../mundo3d/misiones3d')],
  tienda: ['__trato3d', '__tiendaVieja', () => import('../mundo3d/trato3d')], cofre: ['__trato3d', '__tiendaVieja', () => import('../mundo3d/trato3d')], relicario: ['__rel3d', '__relicarioViejo', () => import('../mundo3d/relicario3d')],
  pers: ['__per3d', '__personajeViejo', () => import('../mundo3d/personaje3d')], hoja: ['__per3d', '__personajeViejo', () => import('../mundo3d/personaje3d')], habs: ['__hab3d', '__habilidadesViejas', () => import('../mundo3d/habilidades3d')], inv: ['__inv3d', '__inventarioViejo', () => import('../mundo3d/inventario3d')],
};
const pedido = new Map<string, 'viene' | 'no'>(); let abierto = '', desde = 0, ultimo = 0;
/** ¿Está bajando? Entonces ya se pidió, la piedra a oscuras ya se pintó en ese rectángulo, y no hay que dibujar el de siempre. */
export function bajando3d(p: string, rect: () => [number, number, number, number], cierra?: () => void): boolean {
  const q = DE[p], ya3 = q && G[q[0]]; if (!q || !G.__acto3d || (ya3 && !ya3.deMentira) || G[q[1]] || (q[0] !== '__inv3d' && G.__inventarioViejo)) return false;
  const ya = performance.now(), g = q[0]; if (abierto !== p || ya - ultimo > 1500) { /* (se acaba de abrir: si la otra vez no pudo venir, se vuelve a pedir) */ abierto = p; desde = ya; if (pedido.get(g) === 'no') pedido.delete(g); } ultimo = ya;
  if (!pedido.has(g)) { pedido.set(g, 'viene'); q[2]().catch(() => pedido.set(g, 'no')); } const t = ya - desde; if (pedido.get(g) === 'no' || t > ESPERA) return false; G.__piedra3d = p; /* (las pruebas) */
  const [x, y, w, h] = rect(); ctx.save(); ctx.globalAlpha = Math.min(1, t / 160); ctx.fillStyle = ctx.createPattern(piedraNegra(), 'repeat')!; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y + h - 2, w, 2);
  if (t > AVISA) { ctx.globalAlpha = Math.min(1, (t - AVISA) / 400) * (0.72 + 0.28 * Math.sin(ya / 420)); textoGotico(TX('Ya viene', 'On its way'), x + w / 2, y + h / 2, Math.min(18, w / 14), { alin: 'center', medio: true }); if (cierra && E.clicIzq && E.x >= x && E.x < x + w && E.y >= y && E.y < y + h) { E.clicIzq = false; cierra(); } }
  ctx.restore(); return true;
}
