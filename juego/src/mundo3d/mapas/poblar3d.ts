// Las peleas de un mapa dibujado, puestas a mano (plano.ts dice quiénes y dónde): cada grupo sabe por dónde se llega, los de cuerpo a cuerpo dan la cara y los de tiro van atrás, y los que acechan salen del techo, de la
// tierra, de su tumba o del agua cuando pasas. juego/mundo.ts las toma en lugar de sortearlas (`poblar`).
import type { Monstruo } from '../../juego/mundo';
import type { DatosHeroe } from '../../juego/heroe';
import type { Zona } from '../../mundo/zona';
import { libreCerca, lineaPasable, pasable } from '../../mundo/zona';
import { MONSTRUOS } from '../../datos/monstruos';
import { ZONAS, MISIONES } from '../../mundo/actos';
import type { Pelea, Plano } from './plano';

const G = globalThis as any, R = () => Math.random(), entre = (a: number, b: number) => a + Math.random() * (b - a);
interface Caja { crearMonstruo(def: any, nivel: number, x: number, y: number, calidad?: number, dif?: number): Monstruo; aplicarMods(m: Monstruo): void; modAzar(n: number): string; nivelEnDificultad(n: number, dif: number): number; NOMBRES_UNICOS: any; asignarInmunidad(m: Monstruo, dif: number): void; asignarMaldiciente(m: Monstruo, n: number, dif: number): void; prepararVida(z: Zona, ms: Monstruo[]): void }
const deTiro = (m: Monstruo) => m.def.ia === 'mago' || m.def.ia === 'distancia' || m.def.ia === 'invocador';

/** Los cuerpos de una pelea, cada uno en su sitio. */
export function cuerposDe(z: Zona, p: Pelea, camp: number, nivel: number, dif: number, K: Caja): Monstruo[] {
  const L: Monstruo[] = [], cal = p.calidad ?? 0; let lider: Monstruo | undefined, primera = true;
  for (const [id, n] of p.quien) { const def = MONSTRUOS[id]; if (!def) { console.warn('plano ' + z.id + ': no hay ' + id); continue; } for (let i = 0; i < n; i++) { const esL = cal === 2 && primera && i === 0, c = cal === 1 && primera ? 1 : esL ? 2 : 0, m = K.crearMonstruo(def, nivel + (p.mas ?? 0) + (c === 2 ? 2 : c), p.cx + 0.5, p.cy + 0.5, c, dif); if (c) { m.mods = p.mods?.slice() ?? [K.modAzar(nivel), ...(c === 2 ? [K.modAzar(nivel)] : [])]; if (c === 2) { lider = m; const a = K.NOMBRES_UNICOS.pre, b = K.NOMBRES_UNICOS.suf, x = a[Math.floor(R() * a.length)], y = b[Math.floor(R() * b.length)]; m.nombre = p.nombre ?? [`${x[0]} ${y[0]}`, `${x[1]} ${y[1]}`]; m.escala *= 1.12; } else m.nombre = [`${def.nombre[0]} campeón`, `Champion ${def.nombre[1]}`]; K.aplicarMods(m); } else if (lider) { m.lider = lider; if (cal === 2) (m as any).escolta = true; } L.push(m); } primera = false; }
  // dónde se para cada uno
  const r = p.r ?? Math.max(1.6, 0.9 + L.length * 0.42), f = p.mira ? Math.atan2(p.mira[1], p.mira[0]) : Math.PI / 4, puestos: [number, number][] = [];
  L.forEach((m, i) => {
    let q: [number, number] = [p.cx, p.cy]; if (p.forma === 'puntos' && p.puntos?.[i]) q = [Math.floor(p.puntos[i][0]), Math.floor(p.puntos[i][1])];
    else { let mejor = -1e9; for (let k = 0; k < 26; k++) { let x: number, y: number; if (p.forma === 'linea') { const u = (i - (L.length - 1) / 2) * 1.9; x = p.cx - Math.sin(f) * u + entre(-0.3, 0.3); y = p.cy + Math.cos(f) * u + entre(-0.3, 0.3); if (deTiro(m)) { x -= Math.cos(f) * 3; y -= Math.sin(f) * 3; } } else { const a = m === lider ? R() * 6.28 : p.mira ? f + (deTiro(m) ? Math.PI : 0) + entre(-1.3, 1.3) : R() * 6.283, d = m === lider ? R() : Math.sqrt(R()) * r; x = p.cx + Math.cos(a) * d; y = p.cy + Math.sin(a) * d; }
      const X = Math.floor(x), Y = Math.floor(y); if (!pasable(z, X + 0.5, Y + 0.5)) continue; let c = 0; for (const e of puestos) c = Math.min(c, Math.hypot(e[0] - X, e[1] - Y) - 1.7); if (!lineaPasable(z, p.cx + 0.5, p.cy + 0.5, X + 0.5, Y + 0.5)) c -= 6; if (c > mejor) { mejor = c; q = [X, Y]; if (c >= 0) break; } } if (mejor < -1e8) q = libreCerca(z, p.cx, p.cy); }
    puestos.push(q); m.x = m.ox = q[0] + 0.5; m.y = m.oy = q[1] + 0.5; m.camp = camp; const o = m as any; if (p.surge) { m.estado = 'surgir'; o.surgeDe = p.surge; o.surgeVista = p.espera ? 0 : p.vista ?? 7; } else if (p.espera) { m.estado = 'surgir'; o.surgeDe = 'nada'; o.surgeVista = 0; } if (p.espera) o.espera3d = p.espera; if (p.hace) o.hace3d = p.hace;
  });
  if (p.ronda?.length) { const o0 = [L.reduce((s, m) => s + m.x, 0) / L.length, L.reduce((s, m) => s + m.y, 0) / L.length]; const rd = { pts: [[p.cx + 0.5, p.cy + 0.5], ...p.ronda.map((q) => [q[0] + 0.5, q[1] + 0.5])], i: 0, van: 0 }; for (const m of L) { (m as any).patrulla3d = rd; (m as any).patrullaOff = [m.x - o0[0], m.y - o0[1]]; } }
  return L;
}
G.__puebla3d = (z: Zona, d: DatosHeroe, K: Caja): Monstruo[] => {
  const P = (z as any).plano as Plano, out: Monstruo[] = [], dif = d.dificultad, nivel = K.nivelEnDificultad(z.nivel, dif), def = ZONAS[z.id]; (P as any).caja = { K, nivel, dif };
  if (P.jefe && def.jefe) { const dm = MONSTRUOS[def.jefe]; const mis = MISIONES.find((q) => q.objetivo.tipo === 'matar' && q.objetivo.zona === z.id && (q.objetivo as any).monstruo === def.jefe), acto = !!dm.jefe, m = K.crearMonstruo(dm, nivel + 2, P.jefe.cx + 0.5, P.jefe.cy + 0.5, acto ? 4 : 2, dif); if (!acto) { const nu = (mis?.objetivo as any)?.nombreUnico; m.nombre = nu || [dm.nombre[0], dm.nombre[1]]; m.mods = [K.modAzar(nivel), K.modAzar(nivel)]; m.escala = (dm.escala ?? 1) * 1.15; m.jefeZona = true; } m.misionUnico = mis?.id; m.estado = 'dormido'; const pool = [...new Set(P.peleas.flatMap((p) => p.quien.map((q) => q[0])))]; if (pool.length && !P.extra.jefeSolo) (m as any).oleada = { ids: Array.from({ length: acto ? 4 : 5 }, () => pool[Math.floor(R() * pool.length)]), cd: 1.5 }; out.push(m); }
  P.peleas.forEach((p, i) => out.push(...cuerposDe(z, p, 100 + i, nivel, dif, K))); for (const m of out) { K.asignarInmunidad(m, dif); K.asignarMaldiciente(m, z.nivel, dif); } K.prepararVida(z, out); return out;
};
