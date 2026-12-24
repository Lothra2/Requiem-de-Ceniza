// El equipo nuevo, antes (tanda 4 de la revisión de Fable, 19 dic 2026). Desde la tanda 3 (render/equipo_estable.ts) el héroe muestra
// el equipo anterior entero hasta que lo nuevo tiene lo que más se ve en los 8 rumbos (la «puerta»). La puerta pedía el reposo, el andar
// y la carrera, y el pintor del B los pintaba mezclados con el ataque, la carrera fina y el muñeco del inventario: lo nuevo se veía a
// los 78 a 85 s en el teléfono de la nube. Ahora la puerta es el reposo y el andar (la carrera sale con su andar nuevo mientras llega,
// ver equipo_estable.ts) y el pintor los pinta primero, sin que nada se les adelante. Lo usa motor/pintor.ts en líneas `/*sin huella*/`
// (no cambia lo que sale, solo cuándo). `__puertaLentaVieja` (o `__movil4Viejo`, o las de la tanda 3) lo de antes.
const G = () => globalThis as any;
const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
/** Las acciones de la puerta (lo que tiene que estar entero en los 8 rumbos antes de pasar a lo nuevo). */
export const accsPuerta = (): string[] => (puertaRapida() ? ['quieto', 'caminar'] : ['quieto', 'caminar', 'correr']);
/** ¿Va la puerta rápida? */
export function puertaRapida(): boolean {
  const g = G();
  return !(g.__movil4Viejo || g.__puertaLentaVieja || g.__equipoParpadeoViejo || g.__movil3Viejo);
}
const anillo = (d: string, d0: string) => { const i = D8.indexOf(d), i0 = D8.indexOf(d0); if (i < 0 || i0 < 0) return 9; const k = Math.abs(i - i0) % 8; return Math.min(k, 8 - k); };
const esPuerta = (t: { acc: string; dir: string; clave: string }) => (t.acc === 'quieto' || t.acc === 'caminar') && D8.includes(t.dir) && t.clave === t.acc + '/' + t.dir;
/** Pone primero lo de la puerta: el reposo y el andar de los 8 rumbos, desde el que mira y de a anillos (el reposo antes que el andar). */
export function ordenarPuerta<T extends { acc: string; dir: string; clave: string }>(tr: T[], dirPref: string) {
  if (!puertaRapida()) return;
  const p = tr.filter(esPuerta), r = tr.filter((t) => !esPuerta(t));
  p.sort((a, b) => anillo(a.dir, dirPref) - anillo(b.dir, dirPref) || (a.acc === 'quieto' ? 0 : 1) - (b.acc === 'quieto' ? 0 : 1));
  tr.length = 0; tr.push(...p, ...r);
  G().__puertaOrden = tr.slice(0, 20).map((t) => t.clave);
}
/** ¿Falta pintar algo de la puerta (de `ti` en adelante)? Mientras falte, nada se adelanta a lo de la puerta. */
export function puertaPendiente(tr: { acc: string; dir: string; clave: string }[], ti: number): boolean {
  if (!puertaRapida()) return false;
  for (let i = ti; i < tr.length; i++) if (esPuerta(tr[i])) return true;
  return false;
}
