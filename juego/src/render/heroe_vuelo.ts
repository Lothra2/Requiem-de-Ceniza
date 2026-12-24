// Cómo se mueve el héroe cuando se pinta al vuelo (23 dic 2026, motor/vuelo_b.ts). Lo que un juego de estudio tiene y los cuadros
// horneados no podían dar:
//  - gira de verdad: el cuerpo va hacia el rumbo real en 32 pasos y con velocidad de giro (media vuelta en un cuarto de segundo), no de
//    a 45 grados ni de un cuadro al otro;
//  - una acción se funde en la otra: del reposo a la carrera, de la carrera al golpe y del golpe al reposo el cuerpo pasa por las poses
//    de en medio (los huesos de las dos poses, no dos dibujos encimados);
//  - pesa: se echa hacia adentro al doblar, adelante al arrancar y atrás al frenar; recula con el golpe que recibe y se recoge y suelta
//    con el peso del poder que lanza, con los pies clavados;
//  - respira: el reposo tiene cuatro veces más cuadros, y con poca vida va encorvado y jadea; quieto, mira a quien tiene cerca.
// Nada de esto toca la lógica del juego (dónde está, cuándo pega): es cómo se dibuja. `__sinVuelo` vuelve a los cuadros pintados de antes;
// `__vueloSeco` deja el vuelo sin fundidos, inclinación ni mirada (para comparar).
import type { Juego, Ent } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { vueloDe, recetaV, recetasV, armaVuelo, cuadroV, adelantarV, revisarVuelo, telaVuelo, medidasVuelo, pasoV, type PoseV, type PedidoV } from '../motor/vuelo_b';
import { eligeGolpe, sigueGolpe, enganchado, anotarTipos } from '../motor/golpes_b';
import { HABILIDADES } from '../datos/clases';
import { curvaReaccion, type Sacud } from './dinamica';
import { memoriaJusta } from '../motor/memoria_tactil';
import { sucioVuelo } from './sucio_vuelo';

const G = globalThis as any;
anotarTipos(HABILIDADES as any);
const DIR_G: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
/** Cuántos cuadros tiene cada acción al vuelo por cada uno de su receta (los de en medio son poses de verdad). */
const veces = (acc: string) => (acc === 'quieto' ? 4 : acc === 'caminar' || acc === 'correr' ? 2 : 2);
const ciclo = (acc: string) => acc === 'caminar' || acc === 'correr' || acc === 'quieto';
/** Cuadros de la lista que ve el resto del juego (escena.ts elige el índice con esto). */
export function nVuelo(acc: string): number { const rc = recetaV(acc); if (!rc) return 0; if (acc === 'atacar' || acc === 'lanzar') return G.__nGolpe ?? 47; const n = rc.cuadros.length, v = veces(acc); return ciclo(acc) ? n * v : (n - 1) * v + 1; }
/** El cuadro (con decimales) de la receta `rcAcc` que toca en el índice i de la acción: los golpes van por fracción, tengan las claves que tengan. */
const fDe = (acc: string, i: number, rcAcc = acc) => (acc === 'atacar' || acc === 'lanzar' ? (i / (nVuelo(acc) - 1)) * ((recetaV(rcAcc)?.cuadros.length ?? 12) - 1) : i / veces(acc));

interface Trans { de: PoseV; t0: number; dur: number }
const S = { id: -1, t: -1, g: 45, vg: 0, acc: '', tAcc: 0, i: 0, p: null as PoseV | null, tr: null as Trans | null, banca: 0, inclina: 0, pecho: 0, mira: 0, vx: 0, vy: 0, x: 0, y: 0, rapido: 0, pose: '', igual: 0, golpe: '', suelto: '', tEng: -9 };
/** (que no vaya y venga entre engancharse y recogerse: un cambio cada 0,12 s como mucho) */
const t0Eng = (t: number) => { if (t - S.tEng < 0.12 && t >= S.tEng) return false; S.tEng = t; return true; };
/** Lo que se vio en el último cuadro (escena.ts y las pruebas). */
export const vistoVuelo = { g: 45, acc: '', f: 0, w: 0, banca: 0, inclina: 0, pecho: 0, mira: 0, n: 0 };
G.__vistoVuelo = vistoVuelo;

/** El paso con que anda (24 dic 2026): el de su clase, o el de la velocidad que lleva de verdad (botas ligeras, frío, frenado). Lo leen también los pies clavados y las huellas. */
export const pasoHeroe = (j: Juego, acc: string): string => (acc === 'correr' || acc === 'caminar' ? pasoV(acc, (j.heroe as any).rVel ?? 1) : acc);
const dif = (a: number, b: number) => ((a - b + 540) % 360) - 180;
const suave = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
/** Cuánto dura pasar de una acción a otra (s). El golpe entra rápido: el fundido nunca lo atrasa. */
function durTrans(de: string, a: string): number {
  if (a === 'morir') return 0.1; if (a === 'herido') return 0.06; if (a === 'atacar' || a === 'lanzar') return de === a ? 0.09 : 0.08;
  if (a === 'quieto') return de === 'correr' ? 0.24 : de === 'caminar' ? 0.2 : de === 'gesto' ? 0.3 : 0.18;
  if (a === 'gesto') return 0.35; if (a === 'correr') return de === 'quieto' ? 0.15 : 0.13; return de === 'correr' ? 0.18 : 0.15;
}
/** Hacia dónde mira de verdad (grados del mundo): el rumbo de la marcha, el blanco del golpe, o donde quedó mirando. */
function mirando(j: Juego, e: Ent, acc: string): number {
  const h = j.heroe as any, gd = DIR_G[e.dir] ?? 45;
  if (h.torbellino > 0) return (j.t * 900) % 360; // (el torbellino gira de corrido, no de a ocho rumbos)
  if (acc === 'caminar' || acc === 'correr') { const ru = (e as any).rumbo as number | undefined; if (ru !== undefined) return ((ru * 180) / Math.PI + 360) % 360; return gd; }
  if ((acc === 'atacar' || acc === 'lanzar') && Number.isFinite(h.tx) && Number.isFinite(h.ty)) { const dx = h.tx - e.x, dy = h.ty - e.y; if (Math.hypot(dx, dy) > 0.25) { const g = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360; if (Math.abs(dif(g, gd)) <= 36) return g; } }
  // (parado no salta a los ocho rumbos: se queda como llegó mientras la lógica mire más o menos ahí)
  return Math.abs(dif(S.g, gd)) <= 30 ? S.g : gd;
}
/** A quién mira cuando está quieto: el enemigo despierto o la gente más cercana, si la tiene delante. */
let tMira = -9, blanco: { x: number; y: number } | null = null;
function aQuienMira(j: Juego, e: Ent): number {
  if (j.t - tMira > 0.35 || j.t < tMira) { tMira = j.t; blanco = null; let d0 = 7.5;
    for (const m of (j as any).monstruos ?? []) { if (m.muerto || m.dueno || m.estado === 'surgir') continue; const d = Math.hypot(m.x - e.x, m.y - e.y); if (d < d0) { d0 = d; blanco = m; } }
    if (!blanco) for (const n of (j as any).npcs ?? []) { const d = Math.hypot(n.x - e.x, n.y - e.y); if (d < Math.min(d0, 4)) { d0 = d; blanco = n; } } }
  if (!blanco) return 0; const g = (Math.atan2(blanco.y - e.y, blanco.x - e.x) * 180) / Math.PI, a = dif((g + 360) % 360, S.g); return Math.abs(a) > 100 ? 0 : Math.max(-52, Math.min(52, a));
}

export interface HeroeV { fs: Cuadro[]; n: number }
const listaN = new Map<number, Cuadro[]>();
/** ¿El héroe va al vuelo en este cuadro? Devuelve una lista vacía del largo que toca (los cuadros los da `cuadroVuelo`). */
export function heroeVuelo(j: Juego, acc: string): Cuadro[] | null {
  if (!vueloDe((j as any).firma)) return null; const n = nVuelo(acc) || nVuelo('quieto'); if (!n) return null;
  let l = listaN.get(n); if (!l) { l = new Array(n); listaN.set(n, l); } return l;
}
/** El rumbo que se dibuja (radianes del mundo), para clavar los pies y las huellas. */
export const angVuelo = () => (S.g * Math.PI) / 180;

/** Mueve lo que cambia con el tiempo (el giro, la inclinación); una vez por cuadro. */
function mover(j: Juego, e: Ent, acc: string) {
  const id = (e as any).id ?? 0, t = j.t; let dt = t - S.t;
  if (S.id !== id || dt < 0 || dt > 0.5) { S.id = id; S.g = mirando(j, e, acc); S.vg = 0; S.banca = S.inclina = S.pecho = S.mira = 0; S.vx = S.vy = 0; S.x = e.x; S.y = e.y; S.tr = null; S.p = null; dt = 0; }
  S.t = t; if (dt <= 0) return; const seco = !!G.__vueloSeco;
  // el giro: rápido y con freno al llegar; corriendo más ancho que parado, y en el golpe enseguida
  const obj = mirando(j, e, acc), d = dif(obj, S.g), golpe = acc === 'atacar' || acc === 'lanzar', k = golpe ? 34 : acc === 'correr' ? 17 : 15, tope = golpe ? 1900 : acc === 'correr' ? 900 : 760;
  const tp = Math.min(62, tope * dt), paso = Math.max(-tp, Math.min(tp, d * (1 - Math.exp(-k * dt)))); // (aunque el juego vaya lento, nunca más de 62 grados de un cuadro al otro)
  const g0 = S.g; S.g = Math.abs(d) < 0.6 || seco && Math.abs(d) > 0 ? obj : (S.g + paso + 360) % 360; const vg = dif(S.g, g0) / dt; S.vg += (vg - S.vg) * (1 - Math.exp(-14 * dt));
  // lo que de verdad avanza (casillas por segundo) y cómo cambia: arrancar echa el cuerpo adelante, frenar atrás
  const vx = (e.x - S.x) / dt, vy = (e.y - S.y) / dt, v = Math.min(9, Math.hypot(vx, vy)), vAnt = S.rapido; S.x = e.x; S.y = e.y; S.rapido += (v - S.rapido) * (1 - Math.exp(-11 * dt)); const ac = (S.rapido - vAnt) / dt;
  let ba = 0, inc = 0, pe = 0;
  if (!seco && !e.muerto) {
    if (acc === 'correr' || acc === 'caminar') ba += Math.max(-11, Math.min(11, S.vg * 0.024 * Math.min(1, S.rapido / 4)));
    inc += Math.max(-9, Math.min(11, ac * 0.55));
    // el golpe recibido: hacia donde lo empuja, girado al marco del cuerpo
    const sc = e.sacud as Sacud | undefined; if (sc && !sc.lanz) { const c = curvaReaccion(sc, t - sc.t); if (c) { const a = (S.g * Math.PI) / 180, l = Math.hypot(sc.dx, sc.dy) || 1, ad = (sc.dx * Math.cos(a) + sc.dy * Math.sin(a)) / l, de = (-sc.dx * Math.sin(a) + sc.dy * Math.cos(a)) / l, F = Math.min(17, 6 + 26 * Math.min(0.4, sc.f ?? 0.1) + (sc.crit ? 5 : 0)) * c; inc += ad * F; ba += de * F; pe += -Math.abs(ad) * F * 0.4; } }
    // el poder: se recoge al cargar y se va encima al soltar
    if (golpe && e.dur > 0) { const u = Math.min(1, e.t / e.dur), g = Math.max(0.05, Math.min(0.95, (e.golpeEn || e.dur * 0.5) / e.dur)), w = G.__pesoDeVuelo?.(j) ?? 0.8; const carga = u < g ? Math.sin(Math.min(1, u / g) * Math.PI * 0.62) : 0, suelta = u >= g ? Math.max(0, 1 - (u - g) / Math.max(0.05, (1 - g) * 0.75)) : 0; inc += -4.5 * w * carga + 7 * w * suelta * suelta; }
    // con poca vida: encorvado y jadeando
    const vida = (j.heroe.vida ?? 1) / Math.max(1, (j.heroe as any).vidaMax ?? 1), can = Math.max(0, Math.min(1, (0.34 - vida) / 0.2)); if (can > 0 && acc !== 'lanzar' && acc !== 'atacar') pe += can * (9 + 4.5 * Math.sin(t * (acc === 'quieto' ? 6.2 : 8)));
  }
  const kk = 1 - Math.exp(-20 * dt); S.banca += (ba - S.banca) * kk; S.inclina += (inc - S.inclina) * kk; S.pecho += (pe - S.pecho) * kk;
  const mi = seco || e.muerto || acc !== 'quieto' ? 0 : aQuienMira(j, e); S.mira += (mi - S.mira) * (1 - Math.exp(-7 * dt));
}
/**
 * La luz del arma viva sobre el cuerpo (0 a 8): late con su elemento, atada al cuadro del ciclo (así el latido no pinta cuadros de más), se
 * aviva al cargar el golpe, revienta al pegar y un rato después de matar arde más (el arma bebió). `__vivaSinLuz` la apaga.
 */
const azarFijo = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let rachaV = -9, tBebio = -9;
function vivaDe(j: Juego, e: Ent, acc: string, i: number, N: number): { el: string; n: number } | null {
  const h = j.heroe as any, el = h.c?.vivo as string | undefined; if (!el || el === 'fisico' || el === 'acero' || e.muerto || G.__vivaSinLuz) return null;
  const ra = (j as any).rachaT ?? -9; if (ra !== rachaV && ra > j.t - 0.5) tBebio = j.t; rachaV = ra; const bebio = Math.max(0, 1 - (j.t - tBebio) / 1.1), u = i / N; let n = 4;
  if (acc === 'atacar' || acc === 'lanzar') { const g = Math.max(0.05, (e.golpeEn || e.dur * 0.5) / Math.max(0.05, e.dur)), x = Math.min(1, e.t / Math.max(0.05, e.dur)); n = x < g ? 4 + 3 * (x / g) : 8 - 3 * ((x - g) / (1 - g)); }
  else switch (el) {
    case 'fuego': n = 3.6 + 2 * azarFijo(i >> 1); break;
    case 'rayo': n = azarFijo(i * 3 + 5) < 0.2 ? 7 : azarFijo(i + 9) < 0.25 ? 4 : 2.6; break;
    case 'frio': n = 3.8 + 0.9 * Math.sin(u * Math.PI * 2); break;
    case 'veneno': n = 3.7 + 1.1 * Math.sin(u * Math.PI * 4); break;
    case 'sombra': n = 4 + 1.6 * Math.sin(u * Math.PI * 2); break;
    case 'luz': n = 4.6 + 0.8 * Math.sin(u * Math.PI * 2); break;
    case 'sangre': { const f = (u * 2) % 1; n = 3 + 4 * Math.exp(-((f - 0.08) ** 2) / 0.004) + 2.6 * Math.exp(-((f - 0.3) ** 2) / 0.004); break; }
  }
  return { el, n: Math.max(1, Math.min(8, Math.round(n + (bebio > 0.5 ? 2 : bebio > 0 ? 1 : 0)))) };
}
const red = (x: number, p: number) => { const r = Math.round(x / p) * p; return r === 0 ? 0 : r; };

/**
 * El cuadro del héroe: la acción y el índice que eligió escena.ts, con el rumbo, el fundido y la inclinación de ahora. `anda` dice si ese
 * índice avanza con lo caminado (para adelantar los que siguen).
 */
export function cuadroVuelo(j: Juego, e: Ent, acc: string, i: number): Cuadro | null {
  revisarVuelo(); mover(j, e, acc);
  // cambió la acción (o volvió a empezar el golpe): se sale de la pose que se veía
  const vuelve = !ciclo(acc) && acc === S.acc && acc !== 'morir' && i < S.i - 2, golpea = acc === 'atacar' || acc === 'lanzar';
  // (cada golpe con su movimiento: la cadena del arma o lo propio del poder, motor/golpes_b.ts)
  if (golpea && (acc !== S.acc || vuelve || !S.golpe)) S.golpe = eligeGolpe(acc, (j.heroe as any).habActual, armaVuelo(), !!(e as any).combo3, j.t, recetasV() ?? {}), S.suelto = S.golpe; else if (golpea) sigueGolpe(j.t); else S.golpe = '';
  // (24 dic, la cadena de verdad: pasado el golpe, si ya se sabe que viene otro, el envión va derecho a donde arranca ese; si no, se recoge)
  if (golpea) { const en = enganchado(), u = e.dur > 0 ? e.t / e.dur : 0, g = e.dur > 0 ? (e.golpeEn || e.dur * 0.5) / e.dur : 0.5; if (en && u > g) { const q = (j.heroe as any).sigueGolpe ? en : S.suelto; if (q !== S.golpe && t0Eng(j.t)) { if (S.p) S.tr = { de: S.p, t0: j.t, dur: 0.09 }; S.golpe = q; } } }
  const accP = golpea ? S.golpe : pasoHeroe(j, acc), p: PoseV = { acc: accP, f: fDe(acc, i, golpea ? S.golpe : acc) }, seco = !!G.__vueloSeco, t = j.t;
  if (acc === S.acc && !golpea && S.p && S.p.acc !== accP && !seco) S.tr = { de: S.p, t0: t, dur: 0.2 }; // (cambió la velocidad: la zancada se alarga o se acorta de a poco, en el mismo momento del paso)
  if ((acc !== S.acc || vuelve) && S.p && !seco) { const dur = durTrans(S.acc, acc); const de = S.tr && t - S.tr.t0 < S.tr.dur ? { ...S.p, de: { p: S.tr.de, w: 1 - suave((t - S.tr.t0) / S.tr.dur) } } : S.p; S.tr = { de: hondura(de) > 2 ? S.p : de, t0: t, dur }; }
  S.acc = acc; S.i = i;
  let w = 0; if (S.tr) { const u = (t - S.tr.t0) / S.tr.dur; if (u >= 1 || u < 0) S.tr = null; else w = 1 - suave(u); }
  S.p = p;
  // (del reposo a caminar y al revés el paso ya se ve entero en el fundido; con el peso en doce escalones se repite lo guardado si se repite)
  const nodos = !seco && !e.muerto && acc !== 'morir' ? telaVuelo() : 0;
  const v: PedidoV = { p: w > 0.02 && S.tr ? { ...p, de: { p: S.tr.de, w: nodos ? w : Math.round(w * 12) / 12 } } : p, g: red(S.g, nodos ? 1 : 11.25) % 360, banca: red(S.banca, nodos ? 1 : 3), inclina: red(S.inclina, nodos ? 1 : 3), pecho: red(S.pecho, nodos ? 1 : 3), mira: red(S.mira, nodos ? 4 : 8), viva: vivaDe(j, e, acc, i, Math.max(1, nVuelo(acc))), suc: (e as any) === j.heroe || e.tipo === 'heroe' ? sucioVuelo(j) : null };
  if (nodos) { const q = conTela(j, e, acc, i, v); if (q !== undefined) return q; }
  const q = cuadroV(v, !!v.p.de);
  Object.assign(vistoVuelo, { g: v.g, acc: p.acc, f: p.f, w: v.p.de?.w ?? 0, banca: v.banca, inclina: v.inclina, pecho: v.pecho, mira: v.mira, n: vistoVuelo.n + 1 });
  // los que siguen, ya: el recorte exacto llega un cuadro después y así casi nunca se pinta en el mismo momento en que hace falta
  // (solo con el rumbo y la inclinación quietos: doblando, lo adelantado ya no sirve cuando llega su turno)
  const pose = `${v.g}|${v.banca}|${v.inclina}|${v.pecho}|${v.mira}`; S.igual = pose === S.pose ? S.igual + 1 : 0; S.pose = pose;
  if (q && !v.p.de && S.igual >= 2 && !G.__vueloSinAdelanto) { const N = nVuelo(acc), cuantos = memoriaJusta() ? 1 : 2; let hechos = 0; for (let k = 1; k <= 3 && hechos < cuantos; k++) { const i2 = ciclo(acc) ? (i + k) % N : Math.min(N - 1, i + k); if (adelantarV({ ...v, viva: golpea ? v.viva : vivaDe(j, e, acc, i2, Math.max(1, N)), p: { acc: p.acc, f: fDe(acc, i2, p.acc) } })) hechos++; } }
  return q;
}
/**
 * (24 dic 2026) La tela y el pelo con peso. Mientras algo cambia (arranca, dobla, pega, frena) cada cuadro se pinta con la prenda donde de verdad está; cuando
 * el cuerpo lleva un rato haciendo lo mismo la prenda ya dio con su vaivén y el ciclo se repite: esos cuadros se guardan y no cuesta nada más.
 * El aleteo va atado al ciclo del paso para que la vuelta cierre. `__telaTiesa` la apaga.
 */
const T = { t: -9, firme: '', desde: -9, ola: 0, tp: -9, q: null as Cuadro | null, ux: 0, uz: 0, acc: '', sinPagina: 0 };
function conTela(j: Juego, e: Ent, acc: string, i: number, v: PedidoV): Cuadro | null | undefined {
  const t = j.t, golpea = acc === 'atacar' || acc === 'lanzar', N = Math.max(1, nVuelo(acc)), nuevo = t < T.t || S.id !== T.sinPagina, dt = nuevo ? 0 : t - T.t; T.sinPagina = S.id;
  const firme = `${acc}|${v.g}|${v.banca}|${v.inclina}|${v.pecho}|${v.mira}|${v.p.de ? 't' : ''}`; if (nuevo || firme !== T.firme || golpea || acc === 'gesto' || acc === 'herido') { T.firme = firme; T.desde = t; }
  const ci = ciclo(acc), fija = ci && !v.p.de && t - T.desde > (acc === 'quieto' ? 2.2 : 1.3) && !G.__telaSuelta;
  // a qué velocidad va (casillas por segundo, una casilla es más o menos un metro; los ejes del 3D son los del mundo cruzados) y el viento del lugar
  const v0 = S.rapido, a = (S.g * Math.PI) / 180, gx = Math.cos(a) * v0, gy = Math.sin(a) * v0, ab = (j as any).zona?.tipo !== 'mazmorra' ? 1 : 0.18, raf = ab * (0.55 + 0.4 * Math.sin(t * 0.7) + 0.3 * Math.sin(t * 1.9 + 1.3));
  const vi = fija ? ab * 0.6 : raf, wx = 0.62 * vi, wz = -0.78 * vi, ux = gy, uz = gx;
  // las vueltas del aleteo: enteras por ciclo si se repite, si no por el reloj
  const cada = acc === 'correr' ? 2 : acc === 'caminar' ? 2 : 3; if (ci) { const fa = (i / N) * cada; let d = fa - (T.ola % 1); d -= Math.round(d); T.ola += fija ? d : d * Math.min(1, dt * 6) + dt * 2.4 * 0.5; } else T.ola += dt * 3.2;
  v.fis = { dt: Math.min(0.1, dt), ux, uz, wx, wz, ola: T.ola, nuevo, salta: dt > 0.12 }; v.fija = fija;
  // (a lo sumo unas 50 veces por segundo en el teléfono: el cuerpo tampoco cambia más seguido que eso)
  const ahora = performance.now(), minimo = memoriaJusta() ? 19 : 0; if (!fija && T.q && acc === T.acc && ahora - T.tp < minimo && !nuevo) return T.q;
  const n0 = medidasVuelo.pintados, q = cuadroV(v, false); if (medidasVuelo.pintados !== n0 || nuevo) T.t = t; T.tp = ahora; T.acc = acc; T.q = fija ? null : q; // (si salió de lo guardado, la prenda no se movió: al volver se le pasa lo que faltó)
  Object.assign(vistoVuelo, { g: v.g, acc: v.p.acc, f: v.p.f, w: v.p.de?.w ?? 0, banca: v.banca, inclina: v.inclina, pecho: v.pecho, mira: v.mira, n: vistoVuelo.n + 1, fija });
  return q;
}
const hondura = (p: PoseV): number => (p.de ? 1 + hondura(p.de.p) : 0);
/** Sin fundir desde la pose de antes: con el mundo casi parado (`congela`) el fundido no terminaba nunca («Levántate», heroe_vivo.ts). */
export function sinFundido() { S.tr = null; }
/** Al cambiar de héroe o de zona: que no venga girando desde lo anterior. */
export function reiniciarVuelo() { S.id = -1; }
G.__vueloS = S;
