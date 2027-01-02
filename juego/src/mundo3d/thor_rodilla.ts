// Thor, cuando uno se sienta (2 ene 2027): deja lo que esté haciendo, viene caminando, se sienta al lado, lo mira a la cara tres segundos y le apoya la cabeza en la rodilla. Suspira. Si uno se para, la levanta y sigue con lo suyo.
// La rodilla se busca en el cuerpo de verdad del héroe (sentarse3d.ts), así que da lo mismo quién sea, qué tan alto sea el banco y cuánto mida. Los números del cuello salen de su esqueleto (`sentado`: el mentón a 0,585 m del piso y a 0,35 de él). Lo llama sentarse3d.ts.
import { dirDe, sonarEn, thorDe, type Juego, type Monstruo } from '../juego/mundo';
import { buscarCamino, lineaPasable } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import { METRO } from './medidas';
import type { Asiento } from './sentarse3d';

const G = globalThis as any, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), sua = (x: number) => { x = lim(0, 1, x); return x * x * (3 - 2 * x); };
/** En qué rodilla se le apoya a cada uno (la que le queda libre). */ const PIERNA: Record<string, 'l' | 'r'> = { berserker: 'l', monje: 'l' };
/** Lo gorda que es la rodilla con lo que lleve puesto (metros). */ const GORDA: Record<string, number> = { arcanista: 0.068, monje: 0.098, alquimista: 0.084, cazadora: 0.074, templario: 0.098, berserker: 0.1 };
const MENTON = { alto: 0.585, lejos: 0.352, /** lo que baja por cada radián del cuello */ baja: 0.24 }, LADO = 1.05;
type Fase = 'va' | 'sienta' | 'mira' | 'apoya' | 'deja';
let S: { m: Monstruo; f: Fase; t: number; w: number; M: Mundo3D; x: number; z: number; l: 'l' | 'r'; ruta: [number, number][]; i: number; suspira: boolean; /** para saber si algo lo frena */ atora: number; ax: number; ay: number } | null = null, antes: any, mio: any; /* (las pruebas) */ G.__rodilla3 = () => S && { f: S.f, t: S.t, w: S.w, l: S.l, i: S.i, ruta: S.ruta, m: [S.m.x, S.m.y, S.m.acc, (S.m as any).clip3] };
const libre = (M: Mundo3D, x: number, z: number) => { const q = M.z; return x > 1 && z > 1 && x < q.W - 1 && z < q.H - 1 && !q.bloq[Math.floor(z) * q.W + Math.floor(x)]; };
/** Dónde está la rodilla de ese lado, en el mundo. */
function rodilla(M: Mundo3D, l: 'l' | 'r'): [number, number, number, number] | null { const a = M.heroe; if (!a) return null; const i = a.c.md.ix.get('calf_' + l)!, p = a.c.gp, e = METRO * a.c.talla; return [p[i * 3], p[i * 3 + 1] + (GORDA[a.id] ?? 0.08) * e, p[i * 3 + 2], a.giro]; }
/** De dónde se acerca: del costado de esa rodilla, un poco por delante. */
function lugar(M: Mundo3D, l: 'l' | 'r', talla: number): [number, number] | null { const k = rodilla(M, l); if (!k) return null; const g = k[3] + (l === 'l' ? LADO : -LADO), d = MENTON.lejos * METRO * talla; let x = k[0] + Math.sin(g) * d, z = k[2] + Math.cos(g) * d; /* (la lógica no deja a nadie a menos de 0,3 de una celda cerrada: si el lugar cae ahí, un poco para acá) */ const X = Math.floor(x), Z = Math.floor(z); if (x - X > 0.7 && !libre(M, X + 1, z)) x = X + 0.7; if (x - X < 0.3 && !libre(M, X - 1, z)) x = X + 0.3; if (z - Z > 0.7 && !libre(M, x, Z + 1)) z = Z + 0.7; if (z - Z < 0.3 && !libre(M, x, Z - 1)) z = Z + 0.3; return [x, z]; }
/** Una vez por cuadro mientras uno está sentado. `t`: segundos que lleva. */
export function sienta(M: Mundo3D, j: Juego, s: Asiento, t: number, dt: number): void {
  if (s.trono || G.__sinThorRodilla) return; if (!S) { if (t < 0.9) return; const m = thorDe(j) as Monstruo | null, h = j.heroe; if (!m || m.muerto || Math.hypot(m.x - h.x, m.y - h.y) > 16 || (m as any).pose3) return; const ta = M.actores.get(m)?.c.talla ?? 1, l0 = PIERNA[M.heroe?.id ?? ''] ?? 'r'; for (const l of [l0, l0 === 'l' ? 'r' : 'l'] as ('l' | 'r')[]) { const q = lugar(M, l, ta); if (!q || !libre(M, q[0], q[1]) || j.npcs.some((n: any) => Math.hypot(n.x - q[0], n.y - q[1]) < 1)) continue; S = { m, f: 'va', t: 0, w: 0, M, x: q[0], z: q[1], l, ruta: lineaPasable(j.zona, m.x, m.y, q[0], q[1]) ? [q] : [...(buscarCamino(j.zona, m.x, m.y, q[0], q[1], 1500) ?? []), q], i: 0, suspira: false, atora: 0, ax: 0, ay: 0 }; break; } if (!S) return; antes = G.__thor3; mio = (jj: Juego, mm: Monstruo, d: number) => anda(jj, mm, d) || !!antes?.(jj, mm, d); G.__thor3 = mio; }
  void dt;
}
/** Uno se paró (o se fue de la tierra): levanta la cabeza y vuelve a lo suyo. */
export function suelta(j: Juego): void { void j; if (S && S.f !== 'deja') { S.f = 'deja'; S.t = 0; (S.m as any).clip3 = null; (S.m as any).apunta = undefined; (S.m as any).plano3 = undefined; } }
function fin(): void { if (S) { const v = S.m as any; v.clip3 = null; v.mez3 = undefined; v.apunta = undefined; v.cuello3 = undefined; v.plano3 = undefined; } S = null; if (G.__thor3 === mio) G.__thor3 = antes; antes = mio = undefined; }
/** Lo que hace Thor: verdadero si aquí se decidió. */
function anda(j: Juego, m: Monstruo, dt: number): boolean {
  const q = S; if (!q || q.m !== m) return false; const v = m as any, quieto = () => { m.acc = 'quieto' as any; v.vAct = 0; v.sigue = false; }; if (m.muerto || j.zona !== q.M.z) { fin(); return false; } q.t += dt;
  if (q.f === 'deja') { q.w = Math.max(0, q.w - dt / 0.28); cuello(q); if (q.w <= 0) { fin(); return false; } quieto(); return true; }
  const k = rodilla(q.M, q.l); if (!k) { fin(); return false; }
  if (q.f === 'va') { const c = q.ruta[q.i]; if (q.t > 7) { fin(); return false; } v.vAct = (v.vAct ?? 0) + (2.5 - (v.vAct ?? 0)) * Math.min(1, dt / 0.25); let d = v.vAct * dt; const x0 = m.x, y0 = m.y; while (d > 0 && q.i < q.ruta.length) { const p = q.ruta[q.i], l = Math.hypot(p[0] - m.x, p[1] - m.y); if (l <= d) { m.x = p[0]; m.y = p[1]; d -= l; q.i++; } else { m.x += ((p[0] - m.x) / l) * d; m.y += ((p[1] - m.y) / l) * d; d = 0; } } if (Math.hypot(m.x - x0, m.y - y0) > 1e-4) m.dir = dirDe(m.x - x0, m.y - y0); m.acc = 'caminar' as any; void c; /* (si algo no lo deja arrimarse del todo, ahí se sienta) */ q.atora = Math.hypot(m.x - q.ax, m.y - q.ay) < 0.004 ? q.atora + dt : 0; q.ax = m.x; q.ay = m.y; if (q.atora > 0.3) { if (Math.hypot(q.x - m.x, q.z - m.y) < 0.5) q.i = q.ruta.length; else { fin(); return false; } } if (q.i >= q.ruta.length) { q.f = 'sienta'; q.t = 0; quieto(); } return true; }
  quieto(); v.apunta = [k[0], k[2]]; if (q.f === 'sienta') { v.plano3 = true; if (q.t > 0.35) { v.clip3 = 'sentarse'; v.mez3 = 0.2; } if (q.t > 1.2) { v.clip3 = 'sentado'; v.mez3 = 0.16; q.f = 'mira'; q.t = 0; } return true; }
  if (q.f === 'mira') { if (q.t > 3) { q.f = 'apoya'; q.t = 0; } return true; }
  q.w = Math.min(1, q.w + dt / 1.15); cuello(q); if (!q.suspira && q.w > 0.92) { q.suspira = true; sonarEn(j, 'perro_suspira', m.x, m.y, 0.55, 1); } return true;
}
/** El cuello baja lo que haga falta para que el mentón quede en la rodilla, con la cabeza de plano. Sale de hacia donde miraba. */
function cuello(q: NonNullable<typeof S>): void {
  const a = q.M.actores.get(q.m), v = q.m as any; if (!a) return; const md = a.c.md, ix = (n: string) => md.ix.get(n)!, k = rodilla(q.M, q.l), e = METRO * a.c.talla, y0 = a.c.y, al = k ? (k[1] - y0) / e + 0.008 : MENTON.alto, w = sua(q.w), arr = 0.16 * Math.sin(Math.PI * Math.min(1, q.w * 1.25)) * (q.f === 'deja' ? 0 : 1); /* (antes de apoyarla la levanta un poco: pasa por encima) */
  const cae = lim(-0.85, 0.3, (al - MENTON.alto + 0.03) / MENTON.baja) + arr, M0 = a.c.mira, g0 = M0 ? M0.giro * M0.w : 0, a0 = M0 ? M0.alza * M0.w : 0, L: [string, number, number, number][] = [['cuello_1', 0.24, cae * 0.55, 0], ['cuello_2', 0.28, cae * 0.45, 0], ['cabeza', 0.48, -cae * 0.72 - 0.2, 0.1]]; const S2 = new Map<number, [number, number]>(); for (const [n, p, al2, gi] of L) S2.set(ix(n), [g0 * p * (1 - w) + gi * w, a0 * p * (1 - w) + al2 * w]); v.cuello3 = S2;
}
