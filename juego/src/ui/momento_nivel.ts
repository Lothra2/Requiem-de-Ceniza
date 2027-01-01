// El momento de subir de nivel (los primeros 10 minutos, 11 dic 2026). Antes: el efecto horneado sobre el héroe, el sonido,
// el rosetón que arde y un renglón en el registro; en el teléfono pasaba sin que se notara. Ahora, encima del mundo y debajo
// de los paneles: la columna de luz que baja sobre el héroe, el aro de brasa que se abre en el piso, un respiro de una décima,
// el golpe de cámara y "Nivel N" en la letra gótica en brasa sobre la pelea, con lo que trae ("Puntos para repartir").
// El primero (el nivel 2) va más largo y más fuerte. Nada se guarda. `__nivelViejo` lo de antes.
import { ctx, W, H } from '../nucleo/lienzo';
import { textoGotico } from './texto_gotico';
import { T } from './comun';
import { p10Viejo } from '../juego/primeros10';
import { acc } from '../nucleo/accesible';
import type { Juego } from '../juego/mundo';

let mom: { t0: number; nivel: number; fuerte: boolean } | null = null;
export const nivelViejo = () => p10Viejo('__nivelViejo');
/** Lo llama main.ts con el evento 'nivel': arranca el momento y le da su peso al mundo. */
export function momentoNivel(j: Juego, tiempo: number, efecto: (id: string, x: number, y: number, z?: number, esc?: number) => void, sonar: (id: string, vol?: number, tono?: number) => void) {
  if ((globalThis as any).__momentos3d?.subio(j)) return; // (en la página en 3D: las velas se avivan y la Marca susurra, mundo3d/momentos3d.ts. `__nivel3dViejo` el cartel de siempre)
  if (nivelViejo()) return;
  const n = j.heroe.d.nivel, fuerte = n <= 3;
  mom = { t0: tiempo, nivel: n, fuerte };
  j.congela = Math.max(j.congela ?? 0, fuerte ? 0.14 : 0.08);
  j.sacudida = Math.max(j.sacudida ?? 0, (fuerte ? 0.35 : 0.2) * acc.temblor);
  efecto('pilar_luz', j.heroe.x, j.heroe.y, 0, fuerte ? 0.6 : 0.45);
  sonar('campana', fuerte ? 0.75 : 0.5, 1.12);
  if (fuerte) setTimeout(() => sonar('objeto_raro', 0.6, 0.8), 180);
  (globalThis as any).__momentoNivel = { nivel: n, t: performance.now() };
}
/** Encima del mundo: el cartel y el resplandor de pantalla. */
export function dibujarMomentoNivel(tiempo: number) {
  if ((globalThis as any).__momentos3d?.dibuja()) return;
  if (!mom || nivelViejo()) return;
  const dur = mom.fuerte ? 3.2 : 2.2, t = tiempo - mom.t0;
  if (t > dur || t < 0) { mom = null; return; }
  const k = Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.6);
  // un resplandor de brasa que sube del borde de abajo (apenas: no lava la pelea)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.6);
  g.addColorStop(0, `rgba(255,150,50,${0.07 * k * acc.destellos})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  // el cartel: entra grande y se asienta (como un golpe de forja), a un cuarto del alto de lo que queda arriba del HUD
  const asienta = 1 + 0.35 * Math.max(0, 1 - t / 0.22) ** 2;
  // (arriba, por encima de la cabeza del héroe y de los números de daño: en el teléfono acercado el héroe llega al 40 % del alto)
  const y = Math.round(Math.max(H * 0.2, 40)), tam = Math.round(Math.min(44, H * 0.08) * asienta);
  ctx.save(); ctx.globalAlpha = k;
  textoGotico(T(`Nivel ${mom.nivel}`, `Level ${mom.nivel}`), W / 2, y, tam, { alin: 'center', tono: 'brasa' });
  if (t > 0.35) {
    // (el renglón de abajo sobre una franja oscura: sobre la pelea no se leía)
    const ks = k * Math.min(1, (t - 0.35) / 0.3), ys = y + Math.round(tam * 0.9), w = Math.round(Math.min(W * 0.6, 300));
    ctx.globalAlpha = ks * 0.6; ctx.fillStyle = '#0a0705'; ctx.fillRect(Math.round(W / 2 - w / 2), ys - 15, w, 21);
    ctx.globalAlpha = ks; textoGotico(T('Puntos nuevos para repartir', 'New points to spend'), W / 2, ys, 12, { alin: 'center', tono: 'hueso' });
  }
  ctx.restore();
}
