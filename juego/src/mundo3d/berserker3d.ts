// Lo del berserker que un movimiento horneado no puede saber (2 ene 2027): los pies del remolino y de la carga, uno por uno en el piso, y el cuerno, que deja de colgar cuando lo sopla. Cómo lleva el hacha en guardia y de qué lado recibe el que recibe están en berserker_mango.ts, que no importa nada del mundo: lo leen guardia_cuerpo.ts, templario3d.ts y armas3d.ts, y desde acá cerraba un círculo.
// Sus movimientos: herramientas/acto3d/cuerpos/heroe_berserker_{clips,hacha,furia,vida,voz}.py. Ganchos de una línea en actores.ts y embestida3d.ts.
//   - La carga (`torrente_sangre`) va por el mismo camino que la embestida del templario (juego/embestida.ts y embestida3d.ts) con sus dos movimientos: `torrente_corre` y `torrente_sangre`. `window.__cargaVieja`, la de antes: de un punto al otro en tres décimas.
//   - El remolino: el cuerpo gira de verdad (`VUELTAS` en lo que dura) y cada pie tiene su sitio en el piso. Uno se queda clavado y gira sobre la bola mientras el otro le pasa por detrás. `window.__trompo3d` lo deja sin girar.
import { METRO } from './medidas';
import type { Actor, Suceso } from './actores';
import type { Juego } from '../juego/mundo';
import { LADO_OSO } from './berserker_mango';
import { agacha, cuerpoDe, deHueso, embiste, escribe, junta, lee, piernas, termina, type Pie } from './embestida3d';

const G = globalThis as any, lim = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sua = (x: number) => { x = lim(x); return x * x * (3 - 2 * x); }, GR = Math.PI / 180, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
// ---------------------------------------------------------------- el remolino
/** Cuántas vueltas da mientras la lógica lo lleva (1,6 s), cuánto va un pie en el aire (s), qué tan abiertos los pone y qué tan atrás pasa uno del otro (m). */ const VUELTAS = 2.5, DURA = 1.6, VUELO = 0.185, ABRE = 0.215, DETRAS = 0.17;
interface Paso extends Pie { /** en el aire: de dónde salió, a dónde va y cuánto lleva */ ax: number; az: number; ar: number; bx: number; bz: number; br: number; u: number; /** al caer: hacia dónde iba el cuerpo */ g: number }
interface Gira { t: number; g: number; w: number; pies: [Paso, Paso]; /** cuál sale ahora, y cuánto falta para que salga (s) */ va: 0 | 1; falta: number; vx: number; vz: number; /** ya no manda la lógica: cuánto le queda por girar (radianes), con qué velocidad venía */ resta: number; fase: number }
const GI = new WeakMap<Actor, Gira>(), W = (VUELTAS * 2 * Math.PI) / (DURA - 0.11), MEDIA = Math.PI / W;
const ANTES = new WeakMap<Actor, [number, number]>();
function remolina(a: Actor, dt: number, sale: Suceso[]): boolean {
  const an = ANTES.get(a) ?? [a.x, a.z], dx = a.x - an[0], dz = a.z - an[1]; ANTES.set(a, [a.x, a.z]); const e = a.e as any, c = a.c, md = c.md, k = md.clips.get('torbellino'), da = e.torbellino > 0 && !e.muerto; let R = GI.get(a); if (!da && !R) return false; const C = k && !G.__trompo3d ? cuerpoDe(md) : null; if (!k || !C) { GI.delete(a); return false; }
  const E = METRO * c.talla; if (!R) { const p = (l: 'l' | 'r'): Paso => { const f = deHueso(a, C, l); return { ...f, y: 0, ax: f.x, az: f.z, ar: f.r, bx: f.x, bz: f.z, br: f.r, u: 0, g: a.giro }; }; R = { t: 0, g: a.giro, w: 0, pies: [p('l'), p('r')], va: 1, falta: 0.03, vx: 0, vz: 0, resta: 0, fase: 0 }; GI.set(a, R); md.clips.set('embestida', C.clip); c.pon('embestida', 0.09); }
  if (!da) { /* la lógica ya lo soltó: si está quieto termina la vuelta mirando a donde iba. Si hace otra cosa, lo suelta */ if (e.muerto || e.acc !== 'quieto' || c.arriba.c !== C.clip) { GI.delete(a); return false; } if (!R.resta) { const d = Math.atan2(R.vx, R.vz); let q = vuelta((Math.hypot(R.vx, R.vz) > 0.5 ? d : a.giro) - R.g); if (q < 0.5) q += 2 * Math.PI; R.resta = Math.min(q, 4.4); } }
  R.t += dt; if (da) { R.w += (W - R.w) * (1 - Math.exp(-dt * 15)); if (dt > 0) { const q = Math.min(1, dt * 14); R.vx += (dx / dt - R.vx) * q; R.vz += (dz / dt - R.vz) * q; } } else { const q = Math.exp(-dt * 12); R.vx *= q; R.vz *= q; R.w = Math.max(1.6, Math.min(R.w, 1.2 + R.resta * 4.4)); } const gira = da ? R.w * dt : Math.min(R.resta, R.w * dt); if (!da) R.resta -= gira; R.g += gira; a.giro = R.g;
  // los pies: cada media vuelta sale uno. Cae donde va a estar el cuerpo, ya apuntando a donde va a estar mirando
  R.falta -= dt; const media = Math.PI / Math.max(4, R.w), P = R.pies; if (R.falta <= 0 && !P[R.va].aire && !P[1 - R.va].aire && (da || R.resta > 0.5)) {
    const i = R.va, f = P[i], s = i ? -1 : 1, t1 = VUELO, gm = R.g + R.w * (t1 + media * 0.5), m = t1 + media * 0.42, sg = Math.sin(gm), cg = Math.cos(gm), lx = ABRE * s * E, lz = 0.05 * E; f.aire = true; f.u = 0; f.ax = f.x; f.az = f.z; f.ar = f.r; f.bx = a.x + R.vx * m + lx * cg + lz * sg; f.bz = a.z + R.vz * m - lx * sg + lz * cg; f.br = gm + s * 0.34; let d = vuelta(f.br - f.r); if (d < -0.6) d += 2 * Math.PI; f.br = f.r + d; f.g = gm; R.va = (1 - i) as 0 | 1; R.falta = media;
  }
  P.forEach((f, i) => {
    if (f.aire) { f.u += dt / VUELO; const q = lim(f.u), o = P[1 - i], b = Math.sin(Math.PI * q); let nx = o.x - a.x, nz = o.z - a.z; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; /* (le pasa por detrás al que está clavado) */ f.x = f.ax + (f.bx - f.ax) * sua(q) - Math.sin(R!.g) * DETRAS * E * b; f.z = f.az + (f.bz - f.az) * sua(q) - Math.cos(R!.g) * DETRAS * E * b; f.r = f.ar + (f.br - f.ar) * sua(q); f.y = 0.085 * b; f.tal = 34 * (1 - q) * (1 - q) + 8 * b; if (q >= 1) { f.aire = false; f.x = f.bx; f.z = f.bz; f.r = f.br; f.y = 0; sale.push({ tipo: 'pisa', x: f.x, y: a.y, z: f.z, f: 1, a }); } }
    else { const d = R!.g - f.g, q = lim(d / 1.1, -1, 1); if (f.g !== a.giro || R!.t > 0.2) f.r = f.br + d * 0.52; f.y = 0; f.tal += (20 * Math.abs(q) * (d > 0 ? 1 : 0.5) - f.tal) * (1 - Math.exp(-dt * 30)); }
  });
  // el cuerpo, de la cadera para arriba: agarrado de la punta del mango e inclinado contra el hacha
  R.fase = (R.fase + (gira / (2 * Math.PI))) % 1; lee(md, 'torbellino', R.fase * k.dur, C.A); if (!da && R.resta < 1.3 && md.clips.has('atacar_1')) { lee(md, 'atacar_1', 0, C.B); junta(C.A, C.B, sua(1 - R.resta / 1.3)); } piernas(a, C, P, -1, []); const K = escribe(C); if (c.arriba.c !== K) c.pon('embestida', 0.09); c.arriba.vel = 0; c.arriba.t = 0.5; (a as any).cola = ''; G.__remolino = { t: R.t, g: R.g, w: R.w, pies: P.map((f) => [f.x, f.z, f.aire ? 1 : 0, f.falta ?? 0]) };
  if (!da && R.resta <= 0.01) { GI.delete(a); return false; } return true;
}
/** Una vez por cuadro, antes que lo demás. Devuelve si el cuerpo ya está puesto. */
export function osoAnda(a: Actor, dt: number, j: Juego, sale: Suceso[]): boolean {
  const e = a.e as any, c = a.c, q = a as any, md = c.md; for (const h of md.cadenas) if (/^cuelga_cuerno/.test(md.huesos[h.h[0]].n)) h.va = c.arriba.c.n === 'cuerno_ancestros'; /* (en la mano no cuelga: va como lo trae el movimiento) */
  if (e.mira3 && e.acc !== 'quieto' && !e.salto) { e.mira3 = false; e.apunta = undefined; }
  const sa = e.salto; if (sa?.em ? embiste(a, sa, dt, j, sale) : agacha(a, dt)) return true; if (q.cola === 'embestida' && e.acc === 'quieto' && !GI.has(a)) q.cola = termina(a); return remolina(a, dt, sale);
}
/** Lo que para sin que lo empujen: el mango cruzado delante de la cara. */ export const para = (a: Actor, s: { t: number } | null | undefined, ahora: number): boolean => a.id === 'berserker' && a.c.md.clips.has('bloqueo') && (!s || ahora - s.t > 0.12);

void GR; void MEDIA; G.__oso3d = { VUELTAS, LADO_OSO };
