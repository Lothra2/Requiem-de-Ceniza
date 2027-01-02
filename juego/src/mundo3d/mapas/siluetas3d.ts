// Qué silueta le toca a cada escarchado de un grupo, y dónde se para. Son tres cuerpos (actores.ts, `siluetasDe`): el que llama, la que abraza y el que gatea. Nadie los puso ahí: cada uno se quedó donde se le acabó el camino. Por eso no van en fila ni a la misma distancia, no se alternan, y el que gatea siempre
// quedó un poco atrás de los demás: no llegó. Cuando se levantan tarda un momento más que los otros en arrancar, así que atrás sigue. No cambia cuántos son, ni su vida, ni lo que pegan ni a cuánto andan.
import type { Monstruo } from '../../juego/mundo';

type Libre = (x: number, y: number) => boolean;
/** `f`: hacia dónde mira el grupo. `quietos`: cada uno tiene su sitio dicho en el plano y de ahí no se mueve. */
export function reparteSiluetas(L: Monstruo[], f: number, libre: Libre, semilla: number, quietos = false): void {
  const E = L.filter((m) => m.def.id === 'escarchado'); if (E.length < 2 || (globalThis as any).__picosPrestados) return;
  let se = (Math.imul(semilla + 1, 7919) + L.length * 104729 + 13) >>> 0; const azar = () => (se = (Math.imul(se, 1664525) + 1013904223) >>> 0) / 4294967296; /* (su propio azar: si gastara el de la tierra, se correrían de sitio los lobos y los bandidos) */
  const cf = Math.cos(f), sf = Math.sin(f), cx = E.reduce((s, m) => s + m.x, 0) / E.length, cy = E.reduce((s, m) => s + m.y, 0) / E.length, atras = (m: Monstruo) => -((m.x - cx) * cf + (m.y - cy) * sf);
  const corre = (m: Monstruo, dx: number, dy: number) => { if (quietos) return; for (const k of [1, 0.6, 0.3]) { const x = m.x + dx * k, y = m.y + dy * k; if (!libre(x, y) || !libre(m.x + dx * k * 0.5, m.y + dy * k * 0.5) || L.some((o) => o !== m && Math.hypot(o.x - x, o.y - y) < 1.25)) continue; m.x = m.ox = x; m.y = m.oy = y; return; } };
  const nG = E.length < 3 ? (azar() < 0.35 ? 1 : 0) : Math.max(1, Math.round(E.length * 0.24)), orden = [...E].sort((a, b) => atras(b) - atras(a)), G3 = orden.slice(0, nG), R = orden.slice(nG);
  for (let i = R.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [R[i], R[k]] = [R[k], R[i]]; }
  const nA = Math.round(E.length * (0.26 + azar() * 0.14)); R.forEach((m, i) => { (m as any).variante3d = i < nA ? 'escarchado_abraza' : 'escarchado'; });
  for (const m of R) { const a = azar() * 6.283, d = 0.25 + azar() * azar() * 1.5; corre(m, Math.cos(a) * d, Math.sin(a) * d); }
  for (const m of G3) { const q = m as any, d = 0.9 + azar() * 1.1, l = (azar() - 0.5) * 1.6; q.variante3d = 'escarchado_gatea'; corre(m, -cf * d - sf * l, -sf * d + cf * l); let t0 = -1; const antes = q.guia3d; q.guia3d = antes ?? ((j: { t: number }, o: Monstruo) => { if (o.estado !== 'perseguir') { t0 = -1; return false; } if (t0 < 0) t0 = j.t; if (j.t - t0 > 0.6) return false; (o as any).acc = 'quieto'; return true; }); }
}
