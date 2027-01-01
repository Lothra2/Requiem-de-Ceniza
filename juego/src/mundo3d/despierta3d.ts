// El que cayó despierta junto al fuego (el cartel lo dice: «Despiertas junto al fuego»): está tirado en el piso y se levanta a su manera, si nadie lo apura. Y cuál de sus dos caídas le toca (1 ene 2027). `__clipsViejos`: aparece ya parado y cae siempre igual.
import type { Actor } from './actores';
const G = globalThis as any, ESPERA = 0.55; // (lo que tarda en abrirse la tierra: hasta ahí no se mueve)
/** Con cuál cae. De las que tenga, nunca dos veces seguidas la misma. Y se anota que va a tener que levantarse. */
export function caida(a: Actor): string { const e = a.e as any, L = ['morir_1', 'morir_2'].filter((n) => a.c.md.clips.has(n)); if (!G.__clipsViejos) e.seLevanta3d = 1e-3; if (L.length < 2 || G.__clipsViejos) return L[0] ?? 'quieto'; const n = L.find((q) => q !== e.cayo3d && (e.cayo3d || Math.random() < 0.5)) ?? L[1]; e.cayo3d = n; return n; }
/** `true` mientras se está levantando. Caminar, pegar o que lo toquen lo corta. */
export function despierta(a: Actor, dt: number): boolean {
  const e = a.e as any, c = a.c, k = c.md.clips.get('levantarse'); if (!e.seLevanta3d) return false; if (e.muerto) return false;
  if (!k || e.acc !== 'quieto' || G.__clipsViejos) { e.seLevanta3d = 0; return false; }
  if (c.arriba.c !== k) c.pon('levantarse', 0); e.seLevanta3d += Math.min(dt, 0.05); c.arriba.vel = e.seLevanta3d < ESPERA ? 0 : 1; if (c.arriba.t < k.dur - 0.05) return true; e.seLevanta3d = 0; c.pon('quieto', 0.3); return false;
}
