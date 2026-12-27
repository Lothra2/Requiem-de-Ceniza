// Un montón de botín no es un código de barras (27 dic 2026). Cuando cae un jefe de acto se juntan quince piezas en tres casillas, cada una con su pilar de luz: los de los únicos y legendarios se sumaban en un tubo
// blanco que tapaba al héroe, y los demás quedaban como rayas de colores pegadas. Ahora manda la mejor pieza: la columna grande es una sola por montón, y los pilares chicos se dejan aire entre ellos. Las demás piezas
// dejan su brillo al pie, de su color, y cuando se recoge la mejor sube la de la que sigue. Una pieza sola se ve como siempre. `__columnasTodas` vuelve a lo de antes.
const G = globalThis as any;
const VALE: Record<string, number> = { legendario: 5, unico: 4, conjunto: 3, raro: 2, magico: 1 }, GRANDE = 4;
/** El color del brillo al pie de las que no llevan su pilar. */
export const PIE: Record<string, string> = { legendario: '255,150,70', unico: '255,205,110', conjunto: '110,235,110', raro: '255,225,90', magico: '110,150,255' };
const fuerza = new WeakMap<object, number>();
const hay: any[] = [], quedan: any[] = [];
const vale = (s: any) => VALE[s.o.rareza] ?? (s.o.tipo === 'runa' || s.o.tipo === 'gema' ? 1 : 0);

/** Una vez por cuadro, antes de pintar el suelo: a quién le toca su pilar. */
export function montonesDeBotin(suelo: any[], dt: number) {
  hay.length = quedan.length = 0; for (const s of suelo) if (s.o && vale(s) > 0) hay.push(s); if (!hay.length) return;
  hay.sort((a, b) => vale(b) - vale(a) || a.id - b.id);
  for (const s of hay) {
    // (en pantalla los pilares se enciman a lo ancho, no a lo hondo: la distancia se mide como se ve, 32 puntos por casilla a lo ancho y 16 a lo hondo)
    const g = vale(s) >= GRANDE; let sola = true;
    for (const q of quedan) { const ax = Math.abs(q.x - s.x - (q.y - s.y)) * 16, ay = Math.abs(q.x - s.x + q.y - s.y) * 8, lejos = g ? 72 : vale(q) >= GRANDE ? 40 : 24; if (ax < lejos && ay < (g ? 60 : 44)) { sola = false; break; } }
    if (sola) quedan.push(s);
    const meta = sola ? 1 : 0, f = fuerza.get(s); fuerza.set(s, f === undefined ? meta : f + Math.max(-dt * 3, Math.min(dt * 3, meta - f)));
  }
}
/** Cuánto le toca de su pilar a esta pieza: 1 la mejor del montón (o la que tiene aire), 0 las demás. */
export const columnaDe = (s: any): number => (G.__columnasTodas ? 1 : fuerza.get(s) ?? 1);
