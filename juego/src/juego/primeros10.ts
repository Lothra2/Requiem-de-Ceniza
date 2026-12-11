// Los primeros 10 minutos (Rick, 11 dic 2026: "los primeros 10 minutos como producto"). Lo de la partida que un héroe nuevo
// vive una sola vez: la primera pelea a la vista al salir del Refugio, el primer raro seguro y el momento de subir de nivel.
// Nada de esto mueve la generación de las zonas (se hace después de `poblar`, con su propio azar) ni cambia la curva de
// experiencia de nadie que no esté en los primeros niveles. Lo que se guarda va en el campo opcional `p10` del héroe
// ({ pelea?: 1, raro?: 1 }): una partida vieja no lo tiene y no pasa nada (un héroe de más de nivel 3 nunca lo usa).
// `__primeros10Viejo` apaga todo; cada cosa tiene además su bandera.
import type { Zona } from '../mundo/zona';
import { libreCerca, lineaLibre, lineaPasable, pasable, puntoSalida } from '../mundo/zona';
import type { DatosHeroe } from './heroe';
import type { Objeto } from './objetos';
import { crearObjeto, sirveA } from './objetos';
import { MONSTRUOS, POBLACION } from '../datos/monstruos';
import { POBL_ZONA } from '../mundo/actos';

export const p10Viejo = (k: string) => !!(globalThis as any)[k] || !!(globalThis as any).__primeros10Viejo;
type P10 = { pelea?: 1; raro?: 1 };
const p10De = (d: DatosHeroe): P10 => ((d as any).p10 ??= {});
const yaP10 = (d: DatosHeroe, k: keyof P10) => !!(d as any).p10?.[k];

// ------------------------------------------------------------------ la primera pelea
/**
 * Al entrar por primera vez al Páramo desde el Refugio con un héroe de nivel 1 o 2: un grupito chico y fácil (dos o tres de
 * los que pueblan el Páramo, sin élites) a 8 a 11 casillas de la puerta, a la vista y camino adentro, que despierta al verlo.
 * Antes la bienvenida dejaba la vista de la puerta vacía a propósito (16 casillas, `repartir`) y la primera pelea quedaba a
 * 25 a 40 casillas de camino. Se suma a lo de `poblar` (nada se saca: el presupuesto de la zona queda igual).
 * `__primeraPeleaViejo` lo de antes.
 */
export function primeraPelea(z: Zona, d: DatosHeroe, entrada: string | undefined, crear: (def: any, nivel: number, x: number, y: number) => any): any[] {
  if (p10Viejo('__primeraPeleaViejo') || z.id !== 'a1_paramo' || d.dificultad !== 0 || d.nivel > 2 || yaP10(d, 'pelea')) return [];
  const ep = (entrada && z.entradas[entrada]) || z.entradas.o; if (!ep) return [];
  // camino adentro: hacia el medio del mapa, el punto libre a 8 a 11 casillas con la línea de vista desde la puerta
  const cx = z.W / 2, cy = z.H / 2, a0 = Math.atan2(cy - ep[1], cx - ep[0]);
  let sitio: [number, number] | null = null;
  for (const r of [9.5, 8.5, 10.5, 8, 11]) {
    for (const da of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
      const q = libreCerca(z, ep[0] + Math.cos(a0 + da) * r, ep[1] + Math.sin(a0 + da) * r);
      const dd = Math.hypot(q[0] + 0.5 - ep[0], q[1] + 0.5 - ep[1]);
      if (dd < 7 || dd > 12 || !lineaLibre(z, ep[0], ep[1], q[0] + 0.5, q[1] + 0.5)) continue;
      sitio = q; break;
    }
    if (sitio) break;
  }
  if (!sitio) return [];
  const pool = POBLACION[POBL_ZONA[z.id] ?? ''] ?? ['zombi'];
  // (lo más lento y torpe de la población: zombis; el tercero, uno de la zona, solo si es de los que caminan)
  const ids = ['zombi', 'zombi', pool.includes('penitente') ? 'penitente' : 'zombi'];
  const out: any[] = [];
  ids.forEach((id, i) => {
    const def = MONSTRUOS[id] ?? MONSTRUOS[pool[0]]; if (!def) return;
    const a = (i / ids.length) * Math.PI * 2 + 0.4, q = libreCerca(z, sitio![0] + 0.5 + Math.cos(a) * 1.3, sitio![1] + 0.5 + Math.sin(a) * 1.3);
    if (!pasable(z, q[0] + 0.5, q[1] + 0.5)) return;
    const m = crear(def, Math.max(1, z.nivel - 1), q[0] + 0.5, q[1] + 0.5);
    m.camp = 19999; (m as any).bienvenida = true; m.ox = m.x; m.oy = m.y;
    out.push(m);
  });
  if (out.length) p10De(d).pelea = 1;
  (globalThis as any).__primeraPelea = { sitio, ep, n: out.length };
  return out;
}

// ------------------------------------------------------------------ el primer raro
/**
 * En la primera partida de un héroe (Normal, hasta el nivel 6), el primer élite que muere o el primer grupo que cae entero
 * suelta un raro de su clase (un arma de su familia, identificado: se ve al toque si es mejora). Una sola vez (`p10.raro`).
 * `__primerRaroViejo` lo de antes.
 */
export function primerRaro(m: any, todos: any[], d: DatosHeroe, pueblo: boolean): Objeto | null {
  if (p10Viejo('__primerRaroViejo') || yaP10(d, 'raro') || d.dificultad !== 0 || d.nivel > 6 || pueblo || m.dueno || m.aliado || m.def?.jefe) return null;
  const grupoCae = m.camp != null && todos.every((o) => o === m || o.camp !== m.camp || o.muerto || o.vida <= 0);
  if (!(m.calidad >= 1 || grupoCae)) return null;
  const nivel = Math.max(2, Math.min(d.nivel + 1, m.nivel));
  const clase = sirveA(d.clase);
  let o: Objeto | null = null;
  try { o = crearObjeto(nivel, 'raro', (b) => b.ranura === 'arma' && clase(b)); } catch { o = null; }
  if (!o || o.rareza !== 'raro') { try { o = crearObjeto(nivel, 'raro', clase); } catch { o = null; } }
  if (!o) return null;
  p10De(d).raro = 1;
  (globalThis as any).__primerRaro = { base: o.base, nivel, por: m.calidad >= 1 ? 'elite' : 'grupo' };
  return o;
}

// ------------------------------------------------------------------ llegar lejos del umbral
/**
 * Al entrar a una zona por una salida, el héroe aparecía encima del umbral de vuelta ("Volver al Refugio"), y un toque en el
 * suelo junto a él lo devolvía. Ahora se aparta 3 a 4 casillas hacia adentro (lejos del umbral más cercano, por donde se camina
 * en línea recta), si hay sitio; si no, se queda donde estaba. No cambia ningún id de entrada ni la generación: solo dónde se
 * para el héroe al llegar. Deja anotado cuándo llegó (`llegoT`) para que el umbral no se tome en los primeros 1,5 s.
 * `__umbralViejo` lo de antes.
 */
export function apartarDeUmbral(z: Zona, h: { x: number; y: number }, entrada: string): void {
  const punto = (s: any) => puntoSalida(z, s), recta = (a: number, b: number, c: number, d: number) => lineaPasable(z, a, b, c, d);
  if (p10Viejo('__umbralViejo') || entrada === 'viaje' || entrada === 'portal' || entrada === 'centro') return;
  let s0: [number, number] | null = null, d0 = 1e9;
  for (const s of z.salidas) { const q = punto(s), d = Math.hypot(q[0] - h.x, q[1] - h.y); if (d < d0) { d0 = d; s0 = q; } }
  if (!s0 || d0 > 3.2) return;
  // hacia adentro: lejos del umbral (o hacia el medio del mapa si el héroe está justo encima)
  let a0 = Math.atan2(h.y - s0[1], h.x - s0[0]);
  if (d0 < 0.4) a0 = Math.atan2(z.H / 2 - h.y, z.W / 2 - h.x);
  for (const r of [3.5, 3, 4, 2.5])
    for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) {
      const x = h.x + Math.cos(a0 + da) * r, y = h.y + Math.sin(a0 + da) * r;
      const q = libreCerca(z, x, y), cx = q[0] + 0.5, cy = q[1] + 0.5;
      if (Math.hypot(cx - x, cy - y) > 0.8 || Math.hypot(cx - s0[0], cy - s0[1]) < d0 + 2 || !recta(h.x, h.y, cx, cy)) continue;
      h.x = cx; h.y = cy; return;
    }
}
export const umbralQuieto = (j: { t: number }) => !p10Viejo('__umbralViejo') && j.t - ((j as any).llegoT ?? -9) < 1.5;
