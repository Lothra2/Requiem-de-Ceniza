// Un montón de botín lleva UNA columna de luz, la de su mejor pieza (27 dic 2026). Cuando cae un jefe de acto se juntan varios únicos y legendarios en tres casillas: sus columnas se sumaban en un tubo blanco que
// tapaba al héroe y al mismo botín. Las demás piezas dejan su brillo al pie, y cuando se recoge la mejor sube la de la que sigue. Una pieza sola se ve como siempre. `__columnasTodas` vuelve a lo de antes.
const G = globalThis as any, CERCA2 = 2.6 * 2.6;
const fuerza = new WeakMap<object, number>();
const hay: any[] = [], quedan: any[] = [];
const vale = (s: any) => (s.o.rareza === 'legendario' ? 2 : 1);

/** Una vez por cuadro, antes de pintar el suelo: a quién le toca la columna. */
export function montonesDeBotin(suelo: any[], dt: number) {
  hay.length = quedan.length = 0;
  for (const s of suelo) { const r = s.o?.rareza; if (r === 'unico' || r === 'legendario') hay.push(s); }
  if (!hay.length) return;
  hay.sort((a, b) => vale(b) - vale(a) || a.id - b.id);
  for (const s of hay) {
    let sola = true; for (const q of quedan) { const dx = q.x - s.x, dy = q.y - s.y; if (dx * dx + dy * dy < CERCA2) { sola = false; break; } }
    if (sola) quedan.push(s);
    const meta = sola ? 1 : 0, f = fuerza.get(s);
    fuerza.set(s, f === undefined ? meta : f + Math.max(-dt * 3, Math.min(dt * 3, meta - f)));
  }
}
/** Cuánto le toca de su columna a esta pieza: 1 la mejor del montón (o la que está sola), 0 las demás. */
export const columnaDe = (s: any): number => (G.__columnasTodas ? 1 : fuerza.get(s) ?? 1);
