// Las peleas de un mapa dibujado, puestas a mano (plano.ts dice quiénes y dónde): cada grupo sabe por dónde se llega, los de cuerpo a cuerpo dan la cara y los de tiro van atrás, y los que acechan salen del techo, de la
// tierra, de su tumba o del agua cuando pasas. juego/mundo.ts las toma en lugar de sortearlas (`poblar`).
import type { Monstruo } from '../../juego/mundo';
import type { DatosHeroe } from '../../juego/heroe';
import type { Zona } from '../../mundo/zona';
import { libreCerca, lineaPasable, pasable } from '../../mundo/zona';
import type { Quehacer } from '../../juego/vida_monstruos';
import { cuerpoDe } from '../actores';
import { fichaDe } from '../fichas';
import { MONSTRUOS } from '../../datos/monstruos';
import { ZONAS, MISIONES } from '../../mundo/actos';
import type { Pelea, Plano } from './plano';
import { durezaDe } from '../nivel3d';

const G = globalThis as any, R = () => Math.random(), entre = (a: number, b: number) => a + Math.random() * (b - a);
interface Caja { crearMonstruo(def: any, nivel: number, x: number, y: number, calidad?: number, dif?: number): Monstruo; aplicarMods(m: Monstruo): void; modAzar(n: number): string; nivelEnDificultad(n: number, dif: number): number; NOMBRES_UNICOS: any; asignarInmunidad(m: Monstruo, dif: number): void; asignarMaldiciente(m: Monstruo, n: number, dif: number): void; prepararVida(z: Zona, ms: Monstruo[]): void }
const deTiro = (m: Monstruo) => m.def.ia === 'mago' || m.def.ia === 'distancia' || m.def.ia === 'invocador';

type Que = Quehacer['q']; const lleva = (m: Monstruo, n: string) => ((fichaDe(cuerpoDe(m.def.sprite, m.def.id)).variantes ?? []) as any[]).some((v) => v?.n === n);
const RUMBO = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'] as const, dirA = (dx: number, dy: number) => RUMBO[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
const haceDe = (q: Que, fx: number, fy: number, m: Monstruo, op: Partial<Quehacer> = {}): Quehacer => ({ q, fx, fy, dir: Math.hypot(fx - m.x, fy - m.y) > 0.1 ? (dirA(fx - m.x, fy - m.y) as any) : m.dir, t: 0, f: R() * 9, prox: entre(0.4, 2.4), dur: 0, ...op });
const CHARLAN = /^(bandido|guardia_corrupto|ballestero_oscuro)$/, HUESOS = /^esqueleto/;
/** Lo que hacen mientras no te ven: lo que diga el plano o, si no dice, lo que va con su cuerpo (los que comen, sobre un muerto; los huesos, tirados; los soldados, hablando). A quien le toca un corro se le busca su puesto alrededor. */
function quehacer(z: Zona, L: Monstruo[], p: Pelea) {
  const com = L.filter((m) => m.calidad === 0 && !(m as any).qh), cx = p.cx + 0.5, cy = p.cy + 0.5; if (!com.length) return; const sp = com[0].def.sprite;
  const que: Que | null = p.hace ?? (HUESOS.test(sp) ? (R() < 0.45 ? 'huesos' : null) : CHARLAN.test(sp) && com.length > 1 ? (R() < 0.6 ? 'charla' : null) : null); if (!que) return;
  if (que === 'huesos' || que === 'duerme' || que === 'quieto') { com.forEach((m, i) => { if (que === 'huesos' && !HUESOS.test(m.def.sprite)) return; const a = R() * 6.283; (m as any).qh = haceDe(que, m.x + Math.cos(a), m.y + Math.sin(a), m, que === 'quieto' ? { fx: p.mira ? m.x + p.mira[0] : m.x + Math.cos(a), fy: p.mira ? m.y + p.mira[1] : m.y + Math.sin(a), prox: 9999 } : { voz: que === 'duerme' && i === 0 }); m.dir = (m as any).qh.dir; }); return; }
  if (que === 'reza' && p.forma === 'puntos' && p.mira) { com.forEach((m, i) => { (m as any).qh = haceDe(que, m.x + p.mira![0] * 6, m.y + p.mira![1] * 6, m, { voz: i === 0 }); m.dir = (m as any).qh.dir; if (p.vista) (m as any).vista3d = p.vista; }); return; } // (en filas, cada uno en su sitio y todos hacia el mismo lado; con `vista`, no levantan la cabeza hasta tenerte encima)
  if (que === 'charla') { for (let i = 0; i + 1 < com.length; i += 2) { const a = com[i], b = com[i + 1], q = libreCerca(z, a.x + 1.1, a.y + 0.6); if (!lineaPasable(z, a.x, a.y, q[0] + 0.5, q[1] + 0.5)) continue; b.x = b.ox = q[0] + 0.5; b.y = b.oy = q[1] + 0.5; (a as any).qh = haceDe('charla', b.x, b.y, a, lleva(a, 'antorcha') && R() < 0.5 ? { antorcha: true } : {}); (b as any).qh = haceDe('charla', a.x, a.y, b, { voz: true }); a.dir = (a as any).qh.dir; b.dir = (b as any).qh.dir; } return; }
  const o = z.objetos.find((e) => e.bloquea && Math.abs(e.cx + 0.5 - cx) <= e.hw / 2 + 0.6 && Math.abs(e.cy + 0.5 - cy) <= e.hh / 2 + 0.6), r0 = o ? Math.max(o.hw, o.hh) / 2 + 0.95 : que === 'come' ? 1.05 : que === 'reza' ? 1.5 + com.length * 0.13 : 2, tope = que === 'come' ? 4 : 7, pu: [number, number][] = []; let i = 0; const a0 = R() * 6.283, n = Math.min(tope, com.length), fx = o ? o.cx + 0.5 : cx, fy = o ? o.cy + 0.5 : cy;
  for (const m of com) { if (i >= tope) break; for (let k = 0; k < 16; k++) { const a = a0 + (i / n) * 6.283 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.3, rr = r0 + (m.radio - 0.42) + (k > 9 ? 0.5 : 0) + entre(-0.06, 0.1), x = fx + Math.cos(a) * rr, y = fy + Math.sin(a) * rr; if (!pasable(z, x, y) || pu.some((e) => Math.hypot(e[0] - x, e[1] - y) < 0.95)) continue; m.x = m.ox = x; m.y = m.oy = y; (m as any).qh = haceDe(que, fx, fy, m, { voz: !pu.length }); m.dir = (m as any).qh.dir; pu.push([x, y]); break; } i++; }
}
interface Patrulla { pts: [number, number][]; i: number; va: number; lleg: Set<number>; desde: number; sale: number; n: number }
/** La ronda: van juntos de punto en punto por el camino que se les dibujó, se paran un momento, y vuelven sobre sus pasos. */
G.__patrulla3d = (z: Zona, m: Monstruo, t: number): [number, number] | null => {
  const rd = (m as any).ronda as Patrulla, of = (m as any).rondaOff ?? [0, 0]; if (rd.lleg.has(m.id)) { if (rd.sale && t > rd.sale) { rd.sale = 0; rd.lleg.clear(); rd.desde = t; if (rd.i + rd.va < 0 || rd.i + rd.va >= rd.pts.length) rd.va = -rd.va; rd.i += rd.va; } else return null; }
  const p = rd.pts[rd.i], o = m as any; if (o.patI !== rd.i) { o.patI = rd.i; const q = libreCerca(z, p[0] - 0.5 + of[0], p[1] - 0.5 + of[1]); o.patA = lineaPasable(z, p[0], p[1], q[0] + 0.5, q[1] + 0.5) ? [q[0] + 0.5, q[1] + 0.5] : p; } if (Math.hypot(m.x - o.patA[0], m.y - o.patA[1]) < 0.5) { rd.lleg.add(m.id); if (!rd.sale && (rd.lleg.size >= rd.n || t - rd.desde > 9)) rd.sale = t + 1.2 + R() * 2.4; if (!rd.sale) rd.sale = t + 5; return null; } return o.patA;
};
/** Los cuerpos de una pelea, cada uno en su sitio. */
const curte = (m: Monstruo, vida: number, dano: number) => { m.vidaMax = Math.round(m.vidaMax * vida); m.vida = m.vidaMax; m.dano = [Math.round(m.dano[0] * dano), Math.round(m.dano[1] * dano)] as any; };
export function cuerposDe(z: Zona, p: Pelea, camp: number, nivel: number, dif: number, K: Caja): Monstruo[] {
  const L: Monstruo[] = [], cal = p.calidad ?? 0; let lider: Monstruo | undefined, primera = true;
  for (const [id, n] of p.quien) { const def = MONSTRUOS[id]; if (!def) { console.warn('plano ' + z.id + ': no hay ' + id); continue; } for (let i = 0; i < n; i++) { const esL = cal === 2 && primera && i === 0, c = cal === 1 && primera ? 1 : esL ? 2 : 0, m = K.crearMonstruo(def, nivel + (p.mas ?? 0) + (c === 2 ? 2 : c), p.cx + 0.5, p.cy + 0.5, c, dif); if (c) { m.mods = p.mods?.slice() ?? [K.modAzar(nivel), ...(c === 2 ? [K.modAzar(nivel)] : [])]; if (c === 2) { lider = m; const a = K.NOMBRES_UNICOS.pre, b = K.NOMBRES_UNICOS.suf, x = a[Math.floor(R() * a.length)], y = b[Math.floor(R() * b.length)]; m.nombre = p.nombre ?? [`${x[0]} ${y[0]}`, `${x[1]} ${y[1]}`]; m.escala *= 1.12; } else m.nombre = [`${def.nombre[0]} campeón`, `Champion ${def.nombre[1]}`]; K.aplicarMods(m); } else if (lider) { m.lider = lider; if (cal === 2) (m as any).escolta = true; } L.push(m); } primera = false; }
  { const D = durezaDe(z.id); for (const m of L) curte(m, D.vida, D.dano); }
  // dónde se para cada uno
  const r = p.r ?? Math.max(1.6, 0.9 + L.length * 0.42), f = p.mira ? Math.atan2(p.mira[1], p.mira[0]) : Math.PI / 4, puestos: [number, number][] = [];
  L.forEach((m, i) => {
    let q: [number, number] = [p.cx, p.cy]; if (p.forma === 'puntos' && p.puntos?.[i]) q = [Math.floor(p.puntos[i][0]), Math.floor(p.puntos[i][1])];
    else { let mejor = -1e9; for (let k = 0; k < 26; k++) { let x: number, y: number; if (p.forma === 'linea') { const u = (i - (L.length - 1) / 2) * 1.9; x = p.cx - Math.sin(f) * u + entre(-0.3, 0.3); y = p.cy + Math.cos(f) * u + entre(-0.3, 0.3); if (deTiro(m)) { x -= Math.cos(f) * 3; y -= Math.sin(f) * 3; } } else { const a = m === lider ? R() * 6.28 : p.mira ? f + (deTiro(m) ? Math.PI : 0) + entre(-1.3, 1.3) : R() * 6.283, d = m === lider ? R() : Math.sqrt(R()) * r; x = p.cx + Math.cos(a) * d; y = p.cy + Math.sin(a) * d; }
      const X = Math.floor(x), Y = Math.floor(y); if (!pasable(z, X + 0.5, Y + 0.5)) continue; let c = 0; for (const e of puestos) c = Math.min(c, Math.hypot(e[0] - X, e[1] - Y) - 1.7); if (!lineaPasable(z, p.cx + 0.5, p.cy + 0.5, X + 0.5, Y + 0.5)) c -= 6; if (c > mejor) { mejor = c; q = [X, Y]; if (c >= 0) break; } } if (mejor < -1e8) q = libreCerca(z, p.cx, p.cy); }
    puestos.push(q); m.x = m.ox = q[0] + 0.5; m.y = m.oy = q[1] + 0.5; m.camp = camp; const o = m as any; if (p.surge) { m.estado = 'surgir'; o.surgeDe = p.surge; o.surgeVista = p.espera ? 0 : p.vista ?? 7; } else if (p.espera) { m.estado = 'surgir'; o.surgeDe = 'nada'; o.surgeVista = 0; } if (p.espera) o.espera3d = p.espera;
  });
  if (p.ronda?.length) { const o0 = [L.reduce((s, m) => s + m.x, 0) / L.length, L.reduce((s, m) => s + m.y, 0) / L.length], rd: Patrulla = { pts: [[p.cx + 0.5, p.cy + 0.5], ...p.ronda.map((q) => [q[0] + 0.5, q[1] + 0.5] as [number, number])], i: 1, va: 1, lleg: new Set(), desde: 0, sale: 0, n: L.length }; for (const m of L) { (m as any).ronda = rd; (m as any).rondaOff = [Math.max(-2, Math.min(2, m.x - o0[0])), Math.max(-2, Math.min(2, m.y - o0[1]))]; } const luz = L.find((m) => m.calidad === 0 && lleva(m, 'antorcha')); if (luz) (luz as any).qh = haceDe('vela', luz.x, luz.y, luz, { prox: 9, antorcha: true }); } else if (!p.surge && !p.espera) quehacer(z, L, p);
  return L;
}
G.__puebla3d = (z: Zona, d: DatosHeroe, K: Caja): Monstruo[] => {
  const P = (z as any).plano as Plano, out: Monstruo[] = [], dif = d.dificultad, nivel = K.nivelEnDificultad(z.nivel, dif), def = ZONAS[z.id]; (P as any).caja = { K, nivel, dif };
  if (P.jefe && def.jefe) { const dm = MONSTRUOS[def.jefe]; const mis = MISIONES.find((q) => q.objetivo.tipo === 'matar' && q.objetivo.zona === z.id && (q.objetivo as any).monstruo === def.jefe), acto = !!dm.jefe, m = K.crearMonstruo(dm, nivel + 2, P.jefe.cx + 0.5, P.jefe.cy + 0.5, acto ? 4 : 2, dif); if (!acto) { const nu = (mis?.objetivo as any)?.nombreUnico; m.nombre = nu || [dm.nombre[0], dm.nombre[1]]; m.mods = [K.modAzar(nivel), K.modAzar(nivel)]; m.escala = (dm.escala ?? 1) * 1.15; m.jefeZona = true; } m.misionUnico = mis?.id; m.estado = 'dormido'; { const D = durezaDe(z.id); curte(m, D.jefe, D.pega); } (m as any).jefe3d = true; (m as any).vista3d = P.extra.despierta ?? 11; if (P.extra.radioJefe) m.radio = P.extra.radioJefe; if (P.extra.miraJefe) m.dir = dirA(P.extra.miraJefe[0], P.extra.miraJefe[1]) as any; const pool = (P.extra.oleada as string[] | undefined) ?? [...new Set(P.peleas.flatMap((p) => p.quien.map((q) => q[0])))]; if (pool.length && !P.extra.jefeSolo) (m as any).oleada = { ids: Array.from({ length: acto ? 4 : 5 }, () => pool[Math.floor(R() * pool.length)]), cd: 1.5 }; out.push(m); }
  P.peleas.forEach((p, i) => out.push(...cuerposDe(z, p, 100 + i, nivel, dif, K))); for (const m of out) { K.asignarInmunidad(m, dif); K.asignarMaldiciente(m, z.nivel, dif); } void K.prepararVida; return out;
};
