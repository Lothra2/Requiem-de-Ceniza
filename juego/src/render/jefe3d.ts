// Los jefes en 3D dentro del juego (27 dic 2026). Rick: «los boss no me convencen aún, aplica procedural geometry, PBR textures, volumetric light, GPU particles, motion blur». Cada jefe es un
// cuerpo esculpido en alta (herramientas/forja3d), con su materia calculada en la tarjeta (motor/forja) y su manera de moverse (render/jefes3d/<jefe>.ts). Acá se junta con la pelea: qué está
// haciendo el jefe, su lugar en el mundo, su sombra en el piso, su luz en la sala. La pelea no cambia: todo es lo que se ve. `__jefes3dViejos` vuelve a los cuerpos horneados (uno solo:
// `__jefe3dViejo = 'abadesa'`); sin tarjeta de verdad quedan esos mismos (`__jefes3dSiempre` los prende igual, para las pruebas).
import { Tarjeta, vistaJuego, OJO_JUEGO, type CuerpoGL } from '../motor/forja/tarjeta';
import { bajarModelo, type ModeloF } from '../motor/forja/modelo';
import type { Materia } from '../motor/forja/materia';
import type { Cuerpo } from '../motor/forja/cuerpo';
import { PM, AM, type Entrada, type Salida } from './jefes3d/tipos';
import { estadoDe } from '../juego/jefes';
import type { Juego, Monstruo } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { E } from '../nucleo/lienzo';
import { RITMO3, medirRitmo, muestras3, ritmoNuevo } from './ritmo3';
const G = globalThis as any, KZ = 1.2247449;
interface CuerpoVivo { c: Cuerpo; k: number; paso(e: Entrada): Salida; semillas(n: number): Float32Array; reiniciar(): void }
type Clase = new (m: ModeloF) => CuerpoVivo;
/** Lo que trae cada jefe en render/jefes3d/<id>.ts. FICHA: su cuadro en puntos del mundo (ancho, alto y a qué alto queda el pie) y cuántas partículas. */
interface Modulo { Viva: Clase; MATERIA: Materia; FICHA: { w: number; h: number; oy: number; brasas: number } }
const MODULOS = import.meta.glob(['./jefes3d/*.ts', '!./jefes3d/tipos.ts']) as Record<string, () => Promise<Modulo>>;
/** De la figura de la pelea (MONSTRUOS[..].sprite) a su cuerpo. El que todavía no tiene archivo sigue con el horneado. */
const CUAL: Record<string, string> = { jefe_abadesa: 'abadesa', jefe_rey_sin_sombra: 'khamer', jefe_madre_cienaga: 'madre', jefe_rey_escarcha: 'hjaldur', jefe_ozmaren: 'ozmaren', jefe_campana_ahoga: 'campana' }; // (Aun-Saar tiene archivo ahí, pero en la pelea lo mueve y lo pinta aun_escena.ts con aun_pintor3.ts: se arma de los escombros, tira sus halos y se cae a pedazos)
const trae = (sprite: string | undefined): (() => Promise<Modulo>) | undefined => { const id = sprite ? CUAL[sprite] : undefined; return id ? MODULOS[`./jefes3d/${id}.ts`] : undefined; };
const D8: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
interface Listo { m: ModeloF; K: Clase; f: Modulo['FICHA']; g: CuerpoGL | null }
const LISTOS = new Map<string, Listo>(), PIDE = new Map<string, Promise<void>>(); let T: Tarjeta | null = null, mal = '';
export interface Vivo3 { A: CuerpoVivo; S: Salida | null; t: number; q: Cuadro; w: number; h: number; ox: number; oy: number; esc: number; vida: number; sac: any; tM: number; visto: number; pintado: number; salta: number; par: number; /** lo último que se pintó (la hoja de la tarjeta, o su copia cuando va un cuadro sí y uno no) */ img: HTMLCanvasElement; copia?: HTMLCanvasElement; g: number }
const VIVOS = new WeakMap<object, Vivo3>();
/** La tarjeta de la pelea (una sola para todos los jefes, también para Aun-Saar, que se pinta por aun_pintor3.ts). */
export const tarjetaPelea = () => (T ??= new Tarjeta()), pideTactil = () => E.tactil;
/** ¿Este jefe tiene cuerpo 3D y se puede usar? */
export function tieneCuerpo3d(sprite: string | undefined): boolean { return !!trae(sprite) && !G.__jefes3dViejos && G.__jefe3dViejo !== CUAL[sprite!] && !mal && (G.__jefes3dSiempre || G.__gpu?.ok !== false || E.tactil); }
/** Baja el cuerpo, compila los pinceles y lo deja listo (al entrar a su zona, con la pantalla del viaje puesta). */
export function prepararJefe3d(sprite: string): Promise<void> {
  const id = CUAL[sprite]!, de = trae(sprite); if (!de || !tieneCuerpo3d(sprite)) return Promise.resolve(); let p = PIDE.get(sprite); if (p) return p;
  p = (async () => { try { T ??= new Tarjeta(); const baja = bajarModelo(id); baja.catch(() => 0); const Q = await de(), K = Q.Viva, f = Q.FICHA; T.materia(Q.MATERIA); const m = await baja; const t0 = performance.now(); while (!T.lista()) { if (!T.ok) throw new Error(G.__forjaMal ?? 'pinceles'); if (performance.now() - t0 > 180000) throw new Error("los pinceles no terminan"); await new Promise((r) => setTimeout(r, 40)); } const A = new K(m), g = T.subir(m, Q.MATERIA); g.poca = true; T.semillas(g, A.semillas(E.tactil ? f.brasas >> 1 : f.brasas)); LISTOS.set(sprite, { m, K, f, g }); } catch (e) { mal = String((e as Error)?.message ?? e).slice(0, 300); console.warn('jefe3d', mal); } })(); PIDE.set(sprite, p); return p;
}
/** ¿Ya está listo para pintarse? (entonces su zona no baja las láminas horneadas de ese jefe: si la tarjeta falla en medio de la pelea, bajan solas al pedirse) */
export const listoJefe3d = (sprite: string | undefined) => !!sprite && tieneCuerpo3d(sprite) && !!LISTOS.get(sprite)?.g && !!T?.ok; G.__listoJefe3d = listoJefe3d;
export const esperarJefe3d = (sprite: string, ms: number) => (ritmoNuevo(), Promise.race([prepararJefe3d(sprite), new Promise<void>((r) => setTimeout(r, ms))]));
/** Al salir de la zona: suelta lo de la tarjeta. */
export function soltarJefes3d(menos?: string) { for (const [k, q] of [...LISTOS]) if (k !== menos) { if (q.g && T) T.borrar(q.g); LISTOS.delete(k); PIDE.delete(k); } if (!LISTOS.size) T?.soltarHojas(); }
/** Empieza una película: suelta los lienzos de trabajo de la pelea (unos 40 MB de tarjeta en el teléfono). El cuerpo queda; si hace falta otra vez, se rearman solos. */
export const descansarJefes3d = () => { T?.soltarHojas(); };
G.__jefe3d = () => ({ mal, listos: [...LISTOS.keys()], ms: T?.ms });
/** El cuerpo de este instante, ya pintado (null: no está listo o no se puede). `esc`: puntos del aparato por punto del mundo. */
export function jefe3d(j: Juego, m: Monstruo, cine: boolean, esc: number): Vivo3 | null {
  const sp = m.def?.sprite; if (!tieneCuerpo3d(sp)) return null; const L = LISTOS.get(sp!); if (!L || !T || !T.ok || !L.g) { void prepararJefe3d(sp!); return null; } const f = L.f;
  let v = VIVOS.get(m); if (!v) { v = { A: new L.K(L.m), S: null, t: -1, q: { img: T.lienzo, atlas: 'vivo', x: 0, y: 0, w: 1, h: 1, ax: 0, ay: 0 } as Cuadro, w: 0, h: 0, ox: 0, oy: 0, esc: 1, vida: m.vida, sac: m.sacud, tM: 0, visto: 0, pintado: 0, salta: -1, par: 0, img: T.lienzo, g: D8[m.dir] ?? 45 }; VIVOS.set(m, v); }
  const S = G.__jefes3dFino ? Math.max(1, Math.min(E.tactil ? 2 : 3, Math.round(esc * 4) / 4)) : 1; // (al mismo grano que el mundo y el héroe: un cuerpo el doble de fino se ve pegado de otro juego)
  if ((v.t === j.t || v.salta === j.t) && v.S && v.esc === S) return v;
  if (!cine) (m as any).en3d = true; // (su muerte ya está hecha: juego/mundo.ts no le suelta el alma violeta de siempre)
  const ya = performance.now(), antes = v.pintado, dt = v.t < 0 ? 1 / 60 : j.t - v.t, corto = v.t < 0 || dt < 0 || dt > 0.6; if (!cine && v.visto) medirRitmo(ya - v.visto, ya); v.visto = ya; const ss0 = muestras3(E.tactil);
  if (RITMO3.nivel > 1 && !cine && !corto && v.copia && v.img === v.copia && v.esc === S && (v.par ^= 1)) { v.salta = j.t; return v; } // (el aparato no llega: un cuadro sí y uno no, ver ritmo3.ts)
  const k = estadoDe(m), a = k?.at ?? null, muerto = !!m.muerto || (m.acc as string) === 'morir', h = !cine && j.heroe && !j.heroe.muerto ? j.heroe : null; v.t = j.t; v.pintado = ya; if (!muerto) v.tM = 0; else if (!v.tM) v.tM = ya; const tm = muerto ? (cine ? m.t : (ya - v.tM) / 1000) : 0;
  let g = D8[m.dir] ?? 45; const ru = (m as any).rumbo as number | undefined, anda = m.acc === 'caminar' || m.acc === 'correr', cerca = (q: number) => Math.abs(((q - g + 540) % 360) - 180) < 50; if (anda && ru !== undefined) { const q = ((ru * 180) / Math.PI + 360) % 360; if (cerca(q)) g = q; } else if (h && !muerto) { const q = ((Math.atan2(h.y - m.y, h.x - m.x) * 180) / Math.PI + 360) % 360; if (cerca(q) && Math.hypot(h.x - m.x, h.y - m.y) > 0.6) g = q; } if (muerto) g = v.g; v.g = g;
  let golpe: Entrada['golpe'] = null; const sc = m.sacud as any, quita = v.vida - m.vida; if (!muerto && ((sc && sc !== v.sac) || quita > m.vidaMax * 0.0012)) golpe = { dx: sc?.dx ?? (h ? m.x - h.x : 1), dy: sc?.dy ?? (h ? m.y - h.y : 0), k: Math.max(0.2, Math.min(1, 0.22 + (quita / m.vidaMax) * 60)) }; v.sac = sc; v.vida = m.vida;
  const X = m.x * AM, Y = m.y * AM, al = ((m as any).alto ?? 0) / (KZ * PM), e: Entrada = { t: j.t, dt: corto ? 1 / 60 : muerto && !cine && antes ? Math.min(0.1, (ya - antes) / 1000) : Math.max(0, Math.min(0.1, dt)), /* (al morir `tm` va en tiempo de verdad y el mundo en cámara lenta: la tela, los pedazos y el desenfoque van con `tm`) */ x: X, y: Y, g, acc: m.acc, u: m.dur > 0 ? Math.max(0, Math.min(1, m.t / m.dur)) : 0, ta: m.t, dur: m.dur, golpeEn: m.golpeEn ?? 0, fase: k?.fase ?? m.fase ?? 0, vida: m.vida / Math.max(1, m.vidaMax), at: a ? { id: a.def.id, fase: a.fase as any, t: a.t, dur: a.fase === 'aviso' ? a.aviso : a.fase === 'accion' ? a.accion : a.recupera } : null, trans: k?.trans ? Math.max(0.001, Math.min(1, k.trans.t / k.trans.dur)) : 0, vul: muerto ? 0 : k?.vul ?? 0, rodillas: !!(a?.def.rodillas && a.fase === 'recupera'), golpe, muerto, tm, alto: al, hx: h ? h.x * AM : null, hy: h ? h.y * AM : null, cine };
  if (corto) v.A.reiniciar(); const R = v.A.paso(e); v.S = R; T.huesos(L.g, v.A.c.H, v.A.c.A, j.t, corto); const w = Math.round(f.w * S), hh = Math.round(f.h * S), oy = Math.round(f.oy * S), ox = w >> 1, de = m.destello > 0.05 && !G.__sinDestello && !muerto ? Math.min(1, (m.destello - 0.05) / 0.07) : 0;
  const ok = T.jefe({ w, h: hh, ss: S >= 2 ? Math.min(ss0, 1.5) : S > 1.2 ? 2 : ss0, vp: vistaJuego(w, hh, PM * S, ox, oy, [X, Y, 0]), ojo: OJO_JUEGO, orto: true, centro: R.centro, radio: R.radio, cuerpo: L.g, huesos: v.A.c.H, antes: v.A.c.A, ab: R.ab, t: j.t, dt: e.dt, obturador: G.__sinDesenfoque ? 0 : 0.014, deshace: R.deshace, furia: R.furia, calor: R.calor, familias: R.familias, llamas: R.llamas, halos: R.halos, piso: R.piso, canto: R.canto, nitido: S === 1 ? 0.45 : 0.2, px: S, pm: PM * S * v.A.k, tinte: de ? [1.6, 1.35, 1.0, 0.22 * de] : undefined }); if (!ok) return null;
  v.img = T.lienzo; if (RITMO3.nivel > 1 && !cine) { const k3 = (v.copia ??= document.createElement('canvas')), I = T.lienzo; if (k3.width !== I.width || k3.height !== I.height) { k3.width = I.width; k3.height = I.height; } const c3 = k3.getContext('2d')!; c3.globalCompositeOperation = 'copy'; c3.drawImage(I, 0, 0); v.img = k3; }
  v.w = w; v.h = hh; v.ox = ox; v.oy = oy; v.esc = S; v.q.img = v.img; v.q.w = w; v.q.h = hh; v.q.ax = ox; v.q.ay = oy; return v;
}
/** Lo dibuja en el mundo: su sombra, su cuerpo y su luz. */
export function pintarJefe3d(c: CanvasRenderingContext2D, v: Vivo3, px: number, py: number, alfa = 1) {
  const S = v.esc, W = v.w / S, H = v.h / S, x = Math.round((px - v.ox / S) * S) / S, y = Math.round((py - v.oy / S) * S) / S, I = v.img; c.save(); c.imageSmoothingEnabled = S !== Math.round(S); c.globalAlpha *= alfa; c.drawImage(I, v.w * 2, 0, v.w, v.h, x, y, W, H); c.drawImage(I, 0, 0, v.w, v.h, x, y, W, H); c.globalCompositeOperation = 'lighter'; c.drawImage(I, v.w, 0, v.w, v.h, x, y, W, H); c.restore();
}
/** Las luces que le da a la sala (render/luces.ts): una pareja que lo despega del fondo y las que trae cada jefe (Salida.luces). */
export function lucesJefe3d(m: Monstruo, aP: (x: number, y: number) => [number, number]): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean }[] | null {
  const v = VIVOS.get(m); if (!v?.S || !tieneCuerpo3d(m.def?.sprite) || !LISTOS.has(m.def.sprite)) return null; const [px, py] = aP(m.x, m.y), S = v.S, q = 1 - S.deshace, X = m.x * AM, Y = m.y * AM;
  return S.luces.map((l, i) => { const dx = l.p[0]! - X, dy = l.p[1]! - Y; return { id: 'j3' + i, x: px + (dx - dy) * PM, y: py + 0.5 * (dx + dy) * PM, h: Math.max(16, l.p[2]! * PM), r: l.r, c: l.c, k: l.k * q, sinSombra: !l.sombra }; });
}
/** Alto de la cabeza en puntos del mundo (para los carteles). */
export const cimaJefe3d = (m: object): number | null => { if ((m as any).suyo3d) return (m as any).alto3d ?? null; const v = VIVOS.get(m); return v?.S && tieneCuerpo3d((m as Monstruo).def?.sprite) && LISTOS.has((m as Monstruo).def.sprite) ? v.S.cima * PM * KZ : null; };
