// Las tomas del motor (las de ui/cine_acto2.ts a cine_acto4.ts) cuando entran a las películas nuevas (24 dic 2026): se usan enteras o se les saca un pedazo, sin tocar la película de antes.
import type { EstadoToma, Toma } from './director';

/** Un pedazo de una toma del motor: desde el segundo `t0`, durante `dur`. Todo lo que tiene horario se corre (cámara, actores, brasa, luces, sonidos, temblores y lo que hace su `paso`), y lo que ya
 *  había pasado antes de `t0` (`ya`: las claves de sus `vez`) se da por hecho. */
export function trozo(tm: Toma, t0: number, dur: number, o: Partial<Toma> = {}, ya: string[] = []): Toma {
  const c = <K extends { t: number }>(L?: K[]) => L?.map((k) => ({ ...k, t: k.t - t0 })), marca = (e: EstadoToma) => { if (!e.mem.__ya) { e.mem.__ya = 1; for (const k of ya) e.mem[k] = 1; } }, f = (g?: (e: EstadoToma, tl: number, dt: number) => void) => g && ((e: EstadoToma, tl: number, dt: number) => { marca(e); g(e, tl + t0, dt); });
  return { ...tm, dur, cam: c(tm.cam), actores: tm.actores?.map((a) => ({ ...a, claves: c(a.claves)! })), brasa: c(tm.brasa), luces: tm.luces?.map((l) => ({ ...l, claves: c(l.claves)! })), sonidos: tm.sonidos?.map((s) => ({ ...s, t: s.t - t0 })).filter((s) => s.t >= -0.01 && s.t < dur),
    temblores: tm.temblores?.map(([a, b, d]) => [a - t0, b, d] as [number, number, number]).filter(([a]) => a >= 0), textos: [], paso: f(tm.paso), mundo: f(tm.mundo), suelo: f(tm.suelo), pantalla: f(tm.pantalla), ...o } as Toma;
}
