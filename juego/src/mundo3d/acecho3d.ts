// Los que te esperan escondidos en los mapas dibujados (mapas/poblar3d.ts dice quién y dónde): la araña cuelga del techo por su hilo, el esqueleto es un montón de huesos hasta que pasas, el ahogado sale del agua y el de la
// tumba levanta su tapa. juego/mundo.ts pregunta acá en cada cuadro por el que está en `surgir`; el que se ve (los huesos) lo pinta actores.ts, el resto no existe hasta que sale.
import { sonarEn, type Juego, type Monstruo } from '../juego/mundo';
import { lineaLibre } from '../mundo/zona';
import { cuerpoDeMonstruo, modeloDe } from './actores';

export type Oculto = Monstruo & { surgeDe?: string; surgeVista?: number; espera3d?: string; despierta3d?: number; surgiendo?: number; surgeT?: number; nace3d?: string };
const G = globalThis as any, SUENA: Record<string, [string, number, number]> = { techo: ['arana_cae', 0.8, 1], huesos: ['huesos_alza', 0.85, 1], agua: ['objeto_cae', 0.7, 0.55], tumba: ['cerrado', 0.8, 0.6], piso: ['grunido', 0.7, 0.9], nada: ['grunido', 0.6, 1] };
/** Cuánto tarda en salir: lo que duran sus clips. */
function tarda(m: Monstruo, de: string): number { const md = modeloDe(cuerpoDeMonstruo(m)), k = (n: string) => md?.clips.get(n)?.dur ?? 0; if (de === 'techo') return k('bajar') ? k('bajar') + k('caer') : 0.75; return k('surgir') || (de === 'nada' ? 0.05 : 1); }
/** Todos los de un grupo se levantan, cada uno a su tiempo (el más cercano primero). */
export function llamaCampo(j: Juego, camp: number | undefined, prisa = 1): void { const h = j.heroe, L = (j.monstruos as Oculto[]).filter((m) => !m.muerto && m.camp === camp && m.estado === 'surgir' && m.despierta3d === undefined).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); L.forEach((m, i) => { m.despierta3d = j.t + (i ? (0.1 + i * 0.13 + Math.random() * 0.22) * prisa : 0); }); }
/** Los que esperaban a que pasara algo (una vela que se prende, una reja que cae): salen todos los que tengan ese nombre. */
export function llama(j: Juego, id: string): number { const C = new Set<number>(); for (const m of j.monstruos as Oculto[]) if (m.espera3d === id && !m.muerto && m.estado === 'surgir' && m.camp !== undefined) C.add(m.camp); for (const c of C) llamaCampo(j, c, 1.6); return C.size; }
function sale(j: Juego, m: Oculto): void { const de = m.surgeDe ?? 'nada', h = j.heroe; m.estado = 'perseguir'; m.objetivo = h; m.acc = 'quieto'; m.t = 0; m.nace3d = de; m.surgiendo = m.surgeT = tarda(m, de); m.cd = Math.max(m.cd, 0.35 + Math.random() * 0.4); (m as any).qh = undefined; const s = SUENA[de] ?? SUENA.piso; sonarEn(j, s[0], m.x, m.y, s[1], s[2] * (0.92 + Math.random() * 0.16)); }
G.__acecho3d = (j: Juego, m0: Monstruo): boolean => {
  const m = m0 as Oculto, h = j.heroe; if (!m.surgeDe) return false; if (m.despierta3d !== undefined) { if (j.t >= m.despierta3d) sale(j, m); return true; } if (h.muerto || !m.surgeVista || G.__ciegos) return true;
  const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < m.surgeVista && (d < 2.5 || lineaLibre(j.zona, m.x, m.y, h.x, h.y))) llamaCampo(j, m.camp); return true;
};
/** ¿Está escondido de verdad? (los huesos se ven: son un montón más en el piso) */
export const seEsconde = (m: Monstruo) => m.estado === 'surgir' && (m as Oculto).surgeDe !== 'huesos';

/** La escolta que llama un jefe. La Madre del Pozo las pare: se planta, se abre, y salen a su izquierda cuando el clip las suelta. Los demás la hacen salir del techo o del piso, a la vista, nunca de la nada. */
G.__pare3d = (j: Juego, m: Monstruo, nm: Monstruo): boolean => {
  if (!G.__acto3d || !(j.zona as any).plano) return false; const md = modeloDe(cuerpoDeMonstruo(m)), k = md?.clips.get('parir'), o = nm as Oculto, q = m as any; o.objetivo = j.heroe; o.estado = 'surgir'; o.camp = -1000 - m.id; o.surgeVista = 0;
  if (k) { const dur = k.dur / 1.25, en = (k.ev.suelta ?? k.dur * 0.36) / 1.25; if (q.pare3d !== j.t) { q.pare3d = j.t; q.pare3n = 0; q.clip3d = 'parir'; m.acc = 'lanzar'; m.t = 0; m.dur = dur; m.golpeEn = en; m.golpeo = true; m.camino = null; } const a = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x) - Math.PI / 2 + (q.pare3n - 1.2) * 0.42, n = q.pare3n++; for (let r = 4.6; r > 1.2; r -= 0.5) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (lineaLibre(j.zona, m.x, m.y, x, y) && !j.zona.bloq[Math.floor(y) * j.zona.W + Math.floor(x)]) { nm.x = nm.ox = x; nm.y = nm.oy = y; break; } } o.surgeDe = 'nada'; o.despierta3d = j.t + en + n * 0.12; return true; }
  o.surgeDe = /arana|murcielago/.test(nm.def.id) ? 'techo' : /^esqueleto/.test(nm.def.id) ? 'huesos' : 'piso'; if (o.surgeDe === 'huesos') o.surgeDe = 'piso'; o.despierta3d = j.t + 0.1 + Math.random() * 0.9; return true;
};
