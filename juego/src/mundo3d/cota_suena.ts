// Cómo suena andar con la armadura del templario (2 ene 2027, Rick: «si querías que sonara como armadura moviéndose no suena así»). Cuatro cosas distintas en cada paso: el pie pesado en ese piso, la cota que raspa y empieza antes de que el pie toque (el cuerpo ya se movió), el cuero que cruje uno de cada dos y
// una lámina que se acomoda uno de cada tres. Corriendo, más junto y más fuerte. Al parar, un último asentarse. Quieto, un roce cuando respira. Con tela o con cuero no hay malla ni lámina. Las tomas las hace hornear/sonido/cota3d.py (de 8 a 12 por cosa) y acá ninguna se repite hasta que se gastan las demás.
// `__placasViejas` lo de antes, `__placasMudas` nada.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { familiaEn } from '../mundo/pisos_familia';
import { sonarEn, type Juego } from '../juego/mundo';
import { RAIZ } from './escena3d';
import BANCO from './cota_banco.json';
import type { Actor } from './actores';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
type Cosa = 'malla' | 'malla_corre' | 'cuero' | 'lamina' | 'pie_blando' | 'pie_duro' | 'pie_madera' | 'pie_agua' | 'para' | 'roce';
const BOLSA = new Map<string, string[]>(), TOMAS = new Map<string, string[]>(); for (const k of Object.keys(BANCO)) { const c = k.slice(3).replace(/_\d+$/, ''); TOMAS.set(c, [...(TOMAS.get(c) ?? []), k]); }
/** La toma que sigue: se barajan todas, se gastan, y al barajar otra vez las tres que acaban de sonar quedan para el final. */
const ULT = new Map<string, string[]>();
function toma(c: Cosa): string {
  let b = BOLSA.get(c); const u = ULT.get(c) ?? []; if (!b || !b.length) { b = [...(TOMAS.get(c) ?? [])]; for (let i = b.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [b[i], b[k]] = [b[k], b[i]]; } b = [...b.filter((t) => u.includes(t)), ...b.filter((t) => !u.includes(t))]; BOLSA.set(c, b); }
  const t = b.pop()!; ULT.set(c, [...u, t].slice(-3)); return t;
}
let cargado = false; function carga(): void { if (cargado) return; cargado = true; void sumaGrupo('cota', RAIZ + 'sonido/cota.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(Object.keys(BANCO), 1)); }
/** Hace sonar una cosa de la armadura. */
export function cota(j: Juego, c: Cosa, x: number, z: number, vol: number, tono = 1): void { if (G.__placasMudas) return; carga(); const t = toma(c); (G.__cotaSono ??= []).push([j.t, t, vol]); if (G.__cotaSono.length > 400) G.__cotaSono.shift(); if (enBanco(t)) sonarEn(j, t, x, z, vol * rnd(0.86, 1.12), tono * rnd(0.965, 1.035)); }
/** A cuánto va cada cosa, [caminando, corriendo]. Medido contra un espadazo suyo en carne por la misma cadena: cada paso queda 12 dB por debajo andando y 9 corriendo (se oye dos veces por segundo toda la partida), y la cota y el cuero apenas más bajos que el pie. */
const VOL = { pie: [0.25, 0.345], malla: [0.32, 0.325], cuero: [0.36, 0.46], lamina: [0.30, 0.42], para: [0.24, 0.33] } as const;
/** Lo que lleva puesto, para saber qué suena: cuánta malla, cuánta lámina y cuánto cuero (0 a 1). Los grupos son los de ropa3d.ts. */
function lleva(a: Actor): { malla: number; lamina: number; cuero: number } { const g = (a.c.u as any).uGrupos?.value as number ?? -1, hay = (n: number) => (g & (1 << n)) !== 0, suyo = hay(3); return { malla: suyo || hay(9) ? 1 : hay(10) ? 0.55 : 0, lamina: suyo || hay(10) ? 1 : hay(24) || hay(18) ? 0.7 : hay(27) ? 0.5 : 0, cuero: suyo || hay(7) || hay(8) ? 1 : hay(29) || hay(26) ? 0.6 : 0.25 }; }
function pisoDe(a: Actor, j: Juego, x: number, z: number): Cosa { try { if (((G.__temple?.P ?? null) as any)?.enAgua?.(x, z)) return 'pie_agua'; const f = familiaEn(j.zona, x, z); return f === 'agua' ? 'pie_agua' : f === 'madera' ? 'pie_madera' : f === 'piedra' || f === 'metal' ? 'pie_duro' : 'pie_blando'; } catch { void a; return 'pie_blando'; } }

interface Va { /** cuándo raspó la última vez, y para qué pisada */ raspo: number; para: string; /** pisadas que lleva */ n: number; /** cuánto hace que anda, y cuándo paró */ anda: number; t: number; corria: boolean; resp: number }
const V = new WeakMap<Actor, Va>(), de = (a: Actor): Va => { let v = V.get(a); if (!v) V.set(a, (v = { raspo: -9, para: '', n: Math.floor(R() * 6), anda: 0, t: -1, corria: false, resp: 0 })); return v; };
/** La cota se mueve con el cuerpo: raspa. */
function raspa(a: Actor, j: Juego, v: Va, corre: boolean, f: number): void { const l = lleva(a); v.raspo = j.t; if (l.malla > 0) cota(j, corre ? 'malla_corre' : 'malla', a.x, a.z, VOL.malla[corre ? 1 : 0] * l.malla * (0.75 + 0.35 * f)); }
/** El pie que cae. `f` cuánto pesa la prisa (0 a 1). */
export function pisa(a: Actor, j: Juego, x: number, z: number, f: number, fuerte = 1): void {
  const v = de(a), l = lleva(a), corre = f > 0.7 || fuerte > 1, q = corre ? 1 : 0; v.n++; cota(j, pisoDe(a, j, x, z), x, z, VOL.pie[q] * fuerte, corre ? 0.97 : 1); if (j.t - v.raspo > 0.16) raspa(a, j, v, corre, f); /* (en guardia no avisa: la cota va con el pie) */
  if (l.cuero > 0 && v.n % 2 === 0) luego(j, 0.02, () => cota(j, 'cuero', a.x, a.z, VOL.cuero[q] * l.cuero * fuerte)); if (l.lamina > 0 && (v.n % 3 === 0 || fuerte > 1)) luego(j, rnd(0.05, 0.085), () => cota(j, 'lamina', a.x, a.z, VOL.lamina[q] * l.lamina * fuerte));
}
/** Lo que queda para dentro de un rato va con el reloj del juego, no con el de la página: en pausa no suena. */
const COLA: { j: Juego; t: number; f: () => void }[] = []; function luego(j: Juego, s: number, f: () => void): void { if (COLA.length < 24) COLA.push({ j, t: j.t + s, f }); }
/** Cada cuadro: raspa un poco antes de cada pisada, se asienta cuando para y respira cuando está quieto. */
export function vive(a: Actor, j: Juego): void {
  carga(); const v = de(a), e = a.e as any, dt = v.t < 0 ? 0 : lim(j.t - v.t, 0, 0.1); v.t = j.t; for (let i = COLA.length - 1; i >= 0; i--) { const q = COLA[i]; if (q.j !== j || j.t - q.t > 1) COLA.splice(i, 1); else if (j.t >= q.t) { COLA.splice(i, 1); q.f(); } } if (G.__placasViejas || G.__placasMudas || e.muerto) return;
  const anda = e.acc === 'caminar' || e.acc === 'correr', k = a.c.arriba.c; if (anda) {
    v.anda += dt; v.corria = e.acc === 'correr'; if (k.zancada && /^(caminar|correr)$/.test(k.n) && a.v > 0.6) { const ci = (k.zancada * a.c.talla) / a.v, an = v.corria ? 0.065 : 0.085, fase = (a as any).fase as number; for (const q in k.ev) if (q.startsWith('pie_')) { const du = (((k.ev[q] / k.dur - fase) % 1) + 1) % 1; if (du * ci < an && (v.para !== q || j.t - v.raspo > 0.3)) { v.para = q; raspa(a, j, v, v.corria, lim(a.v / 6)); } } }
  } else { if (v.anda > 0.35 && e.acc === 'quieto' && !e.salto) { const l = lleva(a), co = v.corria; if (l.malla > 0) luego(j, 0.05, () => cota(j, 'para', a.x, a.z, VOL.para[co ? 1 : 0] * l.malla)); else if (l.cuero > 0.5) luego(j, 0.07, () => cota(j, 'cuero', a.x, a.z, 0.2)); } v.anda = 0;
    // respira: el pecho se llena dos veces en cada vuelta de su reposo (heroe_templario_clips.py)
    if (e.acc === 'quieto' && k.n === 'quieto') { const u = ((a.c.arriba.t / k.dur) * 2) % 1; if (u >= 0.1 && v.resp < 0.1 && R() < 0.55) { const l = lleva(a); if (l.malla > 0) cota(j, 'roce', a.x, a.z, 0.30 * l.malla); else if (l.cuero > 0.9 && R() < 0.4) cota(j, 'cuero', a.x, a.z, 0.07); } v.resp = u; } }
}
