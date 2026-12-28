// Lo que hace algo en las Ruinas del Sol: la rueda de bronce que mueve el sol (y con él, de una sola vez, todas las sombras del mapa), las tres horas y lo que abre cada una, los que solo caminan por la sombra y los que solo
// caminan por la luz, el ojo que se cierra en el jardín y el que alguien dejó sobre una carreta. Dónde va cada cosa, en mapas/a2_ruinas.ts; lo tallado, en sahrim_sol.ts y ruinas_obras.ts.
import { girarHacia, msg, type Juego, type Monstruo } from '../juego/mundo';
import { pasable, type Zona } from '../mundo/zona';
import { HORAS, ruinasDe, type Hora, type Obra2, type Ruinas } from './mapas/a2_ruinas';
import { HACE, type Cosa, type Guion3D } from './guion3d';
import { calidad, type Luz } from './luz';
import { NUBE } from './volumen';
import { DE } from './solidos';
import { llama } from './acecho3d';
import { sumarMoldes, type Molde, type Sitio } from './taller';
import type { Mec } from './mapas/plano';
import { CLARA, CS, atado, bloque, colosoMolde, columnaMolde, esfingeMolde, junta, obeliscoMolde, pieRueda, plintoMolde, ruedaMolde, solMolde, tamborMolde } from './sahrim_sol';
import { andamioMolde, arcoMolde, cabezaMolde, carpaMolde, carretaMolde, casaMolde, dintelMolde, escaleraMolde, manosMolde, mojonMolde, muroMolde, pozoMolde, puertaMolde, rayaMolde, relojMolde, sillarMolde, sinAcabarMolde, torreMolde, trozoMolde } from './ruinas_obras';
import { Cantero } from './moldes3d';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), mz = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180, TAU = Math.PI * 2;
const N = (es: string, en: string): [string, string] => [es, en];
type V3 = [number, number, number];
/** La cámara que se va a mirar (render/escena.ts; se pide recién en el juego: los planos también se arman sin navegador). */
let foco: { x: number; y: number; k: number } = { x: 0, y: 0, k: 0 };

// ------------------------------------------------------------------ dónde hay sombra
/** La sombra de verdad la pinta la tarjeta; la que manda en la pelea sale de acá: lo alto de cada celda y una línea hacia el sol. */
export class Sombras {
  techo: Float32Array; private tope = 0; dx = 0; dz = 0; tg = 1;
  constructor(public z: Zona, O: Ruinas) { const { W, H } = z; this.techo = new Float32Array(W * H); for (const q of O.techo) { this.tope = Math.max(this.tope, q.h); for (let y = Math.floor(q.z - q.d / 2 + 0.25); y < q.z + q.d / 2 - 0.25; y++) for (let x = Math.floor(q.x - q.w / 2 + 0.25); x < q.x + q.w / 2 - 0.25; x++) if (x >= 0 && y >= 0 && x < W && y < H) this.techo[y * W + x] = Math.max(this.techo[y * W + x], q.h); } }
  /** Hacia dónde está el sol. */
  sol(rumbo: number, alto: number) { const r = rumbo * RAD; this.dx = (-Math.cos(r) + Math.sin(r)) * Math.SQRT1_2; this.dz = (-Math.cos(r) - Math.sin(r)) * Math.SQRT1_2; this.tg = Math.tan(alto * RAD); }
  /** ¿El pecho de alguien parado acá está en sombra? */
  en(x: number, z: number, y = 1.4): boolean { const { W, H } = this.z, far = (this.tope - y) / this.tg; for (let d = 0.5; d < far; d += d < 12 ? 0.6 : 1) { const X = Math.floor(x + this.dx * d), Z = Math.floor(z + this.dz * d); if (X < 0 || Z < 0 || X >= W || Z >= H) return false; if (this.techo[Z * W + X] > y + d * this.tg) return true; } return false; }
}

// ------------------------------------------------------------------ los que caminan por la sombra y los que caminan por la luz
const DE_SOMBRA = new Set(['sin_rostro', 'momia']), DE_LUZ = new Set(['golem_de_piedra']);
interface Alma { t: number; som: boolean; x: number; y: number; arrojo: number; espera: number; huye: [number, number] | null; v0: number; quema: number; dicho?: boolean }
const camina = (j: Juego, m: Monstruo, dx: number, dz: number) => { const z = j.zona; if (pasable(z, m.x + dx, m.y)) m.x += dx; if (pasable(z, m.x, m.y + dz)) m.y += dz; m.recorrido = (m.recorrido ?? 0) + Math.hypot(dx, dz); };
function refugio(S: Sombras, z: Zona, x: number, y: number): [number, number] | null { for (let r = 1.5; r < 17; r += 1.5) for (let a = 0; a < 14; a++) { const w = (a / 14) * TAU + r, X = x + Math.cos(w) * r, Y = y + Math.sin(w) * r; if (pasable(z, X, Y) && S.en(X, Y) && S.en(X + 0.6, Y) && S.en(X, Y + 0.6)) return [X, Y]; } return null; }

/** Lo anota el plano al armarse (mapas/a2_ruinas.ts): para entonces guion3d.ts ya está entero, entre quien entre primero. */
export function anotaRuinas(): void { if (HACE.ruinas) return; HACE.ruinas = ruinas; HACE.ruinas_sol = (_g, m) => ({ m }); }
const ruinas = (g: Guion3D, m: Mec): Cosa => {
  import('../render/escena').then((q) => { foco = q.foco; }, () => {});
  const M = g.M, z = M.z, P = g.P!, O = ruinasDe(P), S = new Sombras(z, O), alt = (x: number, w: number) => M.t.altura(x, w), L: Sitio[] = [], cache = new Map<string, Molde>(), de = (k: string, f: () => Molde) => { let q = cache.get(k); if (!q) cache.set(k, (q = f())); return q; }, pone = (q: Molde, x: number, w: number, giro = 0, y = 0, id = 'm3_ruina') => { const s: Sitio = { m: q, x, y: alt(x, w) + y, z: w, giro, talla: 1, id }; L.push(s); return s; };
  // ---------------------------------------------------------------- se levanta la ciudad
  const HA: Record<string, (o: Obra2) => void> = {
    coloso: (o) => { pone(junta([{ m: plintoMolde(o.v!) }, { m: colosoMolde({ sem: o.v, ...(o.op ?? {}) }), y: 1.9 }]), o.x, o.z); }, cabeza: (o) => pone(cabezaMolde(o.v!), o.x, o.z, o.g), trozo: (o) => pone(trozoMolde(o.v!), o.x, o.z, o.g),
    columna: (o) => pone(de(`c${o.alto}${o.cap ? 1 : 0}${o.v! % 5}`, () => columnaMolde(o.v! % 5, o.alto, !!o.cap)), o.x, o.z), dintel: (o) => pone(de('d' + (Math.round(o.x) % 2), () => dintelMolde(Math.round(o.x) % 2)), o.x, o.z, 0, o.y), tambor: (o) => pone(de('t' + (o.v! % 3), () => tamborMolde(o.v! % 3)), o.x, o.z, o.g),
    obelisco: (o) => pone(obeliscoMolde(), o.x, o.z), mojon: (o) => pone(de(`m${o.v! % 4}${o.roto ? 1 : 0}`, () => mojonMolde(o.v! % 4, o.roto)), o.x, o.z), manos: (o) => pone(de('a' + (o.v! % 3), () => manosMolde(4 + (o.v! % 3))), o.x, o.z, o.g), puerta: (o) => { pone(puertaMolde(), o.x, o.z); pone(escaleraMolde(6.2, 9, 5.2, { fondo: [96, 52, 24], sem: 1 }), 169.5, 40); },
    esfinge: (o) => { const E = esfingeMolde(calidad.movil ? 0.42 : 0.34); pone(E.cuerpo, o.x, o.z); pone(E.cabeza, o.x, o.z); }, andamio: (o) => pone(andamioMolde(), o.x, o.z, o.g), carpa: (o) => pone(de('k' + o.v, () => carpaMolde(o.v!)), o.x, o.z, 0.2), carreta: (o) => pone(carretaMolde(), o.x, o.z, 0.5), pozo: (o) => pone(pozoMolde(), o.x, o.z, 0.3),
    sin_acabar: (o) => pone(sinAcabarMolde(), o.x, o.z), sillar: (o) => pone(sillarMolde(o.v!, o.w, o.d, o.h), o.x, o.z), casa: (o) => pone(casaMolde(o.w, o.d, o.puerta, o.v!), o.x, o.z), torre: (o) => pone(torreMolde(o.v!, o.alto, o.w / 2 - 0.4), o.x, o.z), arco: (o) => pone(arcoMolde(), o.x, o.z), muro: (o) => pone(muroMolde(o.l, o.alto, o.v!), o.x, o.z, o.g ?? 0),
  };
  for (const o of O.obras) { const f = HA[o.que]; if (f) try { f(o); } catch (e) { console.warn('ruinas: ' + o.que, e); } else console.warn('ruinas sin hacer: ' + o.que); } O.relojes.forEach((q, i) => pone(de('r' + q.v + (i % 2), () => relojMolde(q.v, i % 5)), q.x, q.z, 0));
  pone(escaleraMolde(5.4, 9, 5.4, { fondo: [235, 62, 26], sem: 2 }), 86, 200); const apagadas = O.rayas.map((r) => ({ m: rayaMolde(r.a, r.b, r.hora, alt, false), x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_raya', en: [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2] as [number, number] })), vivas = O.rayas.map((r) => ({ m: rayaMolde(r.a, r.b, r.hora, (x, w) => alt(x, w) + 0.012, true), x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_raya', en: [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2] as [number, number] })); L.push(...apagadas, ...vivas); sumarMoldes(M.pz, L); const enciende = (h: Hora | -1) => vivas.forEach((s, i) => M.pz.pon((s as any).n, 3, i === h ? 0 : 1)); enciende(O.hora);
  // ---------------------------------------------------------------- las ruedas: todas giran a la vez, porque es una sola máquina
  const GI = Math.PI / 4, ruedas = O.rueda.map((q) => { const y = alt(q.x, q.z), k = pieRueda(q.r, q.y), mo = g.movil(ruedaMolde(q.r)); sumarMoldes(M.pz, [{ m: k, x: q.x, y, z: q.z, giro: GI, talla: 1, id: 'm3_rueda' }]); return { ...q, y0: y + q.y, mo }; }), pinta = (f: number) => { for (const q of ruedas) q.mo.pon(q.x, q.y0, q.z, GI, 0, (f * TAU) / 3); }; pinta(O.hora);
  ruedas.forEach((q, i) => { const o = g.tocable({ ...m, id: m.id + ':' + i } as Mec, q.x, q.z, N('La rueda del sol', 'The sun wheel'), [-q.r * 22, -(q.y + q.r) * 20, q.r * 22, 12], 2); o.dato.m = m.id; o.dato.q = i; });
  // ---------------------------------------------------------------- el sol que mueve la rueda
  let t = -1, de0: Hora = O.hora, dur = 4, reposo = 0, avisado = 0, sonado = 0, mira = 0, jj: Juego | null = null; const ponSol = (rumbo: number, alto: number, f: number) => { const e = Math.sin(Math.PI * f); M.sol = { rumbo, alto, c: [1, mz(0.6, 0.72, e), mz(0.3, 0.46, e)], k: 1.1 + e * 0.12 }; S.sol(rumbo, alto); }; { const h = HORAS[O.hora]; ponSol(h.rumbo, h.alto, 0); }
  const LARGO = [5, 4.4, 3.2], SUBE = [9, 7, 1.5];
  const gira = (j: Juego, i: number) => { if (t >= 0 || reposo > 0) return; jj = j; de0 = O.hora; t = 0; dur = LARGO[de0]; sonado = 0; const q = ruedas[i] ?? ruedas[0]; mira = O.visto[(de0 + 1) % 3] ? 0 : 1; g.suena('rueda_sol', q.x, q.z, 1); g.suena('s_cadena', q.x, q.z, 0.7, 0.6); enciende(-1); g.polvo(q.x, alt(q.x, q.z), q.z, 6, 1.6); };
  const llega = (h: Hora) => { const q = HORAS[h], [x, w] = q.punta, y = alt(x, w); enciende(h); g.suena('explosion', x, w, 0.5, 0.42); g.suena('campana', x, w, 0.5, 0.5); M.poder.onda(x, y + 0.4, w, 7, 3, 0.6); g.polvo(x, y, w, 9, 2.4); M.poder.chispas(x, y + 0.4, w, 30, 4, [5, 3, 1], { dur: 1.1, gr: 4 }); msg(jj!, q.nombre, '#e8c070'); const primera = !O.visto[h]; O.visto[h] = true; if (h === 1) abreSol(jj!); else if (h === 2) abreLosa(jj!); if (h === 2) ojoCierra(jj!); else if (h === 0 && primera) void 0; };
  // ---------------------------------------------------------------- lo que abre cada hora
  const sale = z.salidas.findIndex((q) => q.destino === 'a2_sol'), laSalida = sale >= 0 ? z.salidas[sale] : null, celSol = P.mecs.find((q) => q.id === 'sol')!, disco = g.movil(junta([{ m: solMolde(6.4, calidad.movil ? 0.3 : 0.24) }, { m: eje(), y: -5.4 }])), SX = O.sol.x, SZ = O.sol.z, SY = alt(SX, SZ + 6); let ts = O.solAbierto ? 99 : -1; const ponDisco = (f: number, tm = 0) => { /* gira sobre su canto de atrás: de boca abajo a parado, mirando a quien baja */ const a = (1 - f) * 1.46, r = 6.6; disco.pon(SX + rnd(-tm, tm), SY + 0.5 + Math.cos(a) * r, SZ - 6.6 + Math.sin(a) * r + rnd(-tm, tm), 0, a, 0); };
  sumarMoldes(M.pz, [{ m: apoyos(), x: SX, y: SY - 0.7, z: SZ - 6.6, giro: 0, talla: 1, id: 'm3_ruina' }]); if (!O.solAbierto && sale >= 0) z.salidas.splice(sale, 1); if (O.solAbierto) for (const i of celSol.celdas ?? []) if (z.bloq[i] === 1) z.bloq[i] = 0; ponDisco(O.solAbierto ? 1 : 0);
  const abreSol = (j: Juego) => { if (O.solAbierto) return; O.solAbierto = true; ts = 0; g.suena('sol_abre', SX, SZ, 1); llama(j, 'solarriba'); };
  const LX = O.losa.x, LZ = O.losa.z, losa = g.movil(losaMolde()), LY = alt(LX, LZ + 4); let tl = O.losaAbierta ? 99 : -1; const ponLosa = (f: number) => losa.pon(LX, LY + 0.05 - ss(0, 0.3, f) * 0.5, LZ - ss(0.2, 1, f) * 4.6, 0); ponLosa(O.losaAbierta ? 1 : 0);
  const abreLosa = (j: Juego) => { if (O.losaAbierta) return; O.losaAbierta = true; tl = 0; g.suena('tumba_abre', LX, LZ, 1, 0.7); llama(j, 'ciega'); }, daCofre = (x: number, w: number, v = 'cofre_noble') => { P.cofre([Math.floor(x), Math.floor(w)], 'cerrado', { id: v }); };
  void daCofre; const ojoCierra = (_j: Juego) => {};
  // ---------------------------------------------------------------- cada uno camina por donde puede
  const almas = new WeakMap<Monstruo, Alma>(); let reparte = 0;
  const guiaSombra = (j: Juego, e: Monstruo, dt: number): boolean => {
    let a = almas.get(e); if (!a) almas.set(e, (a = { t: R() * 0.2, som: true, x: e.x, y: e.y, arrojo: 0, espera: 0, huye: null, v0: e.vida, quema: 0 })); if (e.estado === 'surgir') return false; a.t -= dt; if (a.t <= 0) { a.t = t >= 0 ? 0.06 : 0.16; a.som = S.en(e.x, e.y); } const h = j.heroe, dh = Math.hypot(h.x - e.x, h.y - e.y);
    if (!a.som) { // la luz lo quema: humo, brasa, y corre a la sombra más cercana
      a.quema += dt; const q = e as any; q.quema = 0.35; q.quemaDps = Math.max(q.quemaDps ?? 0, e.vidaMax * (e.calidad ? 0.05 : 0.1)); if (dh < 34) { if (R() < dt * 9) M.poder.nubes.echa({ x: e.x + rnd(-0.4, 0.4), y: alt(e.x, e.y) + rnd(1, 3.2), z: e.y + rnd(-0.4, 0.4), r: rnd(0.28, 0.5), dur: rnd(0.7, 1.2), cl: NUBE.humo, k: 0.6, crece: 0.9, vy: rnd(1.2, 2.2) }); if (R() < dt * 14) M.poder.chispas(e.x, alt(e.x, e.y) + rnd(1, 3), e.y, 3, 1.6, [6, 2.4, 0.6], { dur: 0.7, gr: -0.6 }); if (a.quema < dt * 1.5) g.suena('fuego_lanzar', e.x, e.y, 0.35, 1.7); }
      if (a.arrojo > 0) { a.arrojo -= dt; return false; } if (e.acc === 'atacar' || e.acc === 'lanzar') return false; if (!a.huye || Math.hypot(a.huye[0] - e.x, a.huye[1] - e.y) < 0.6 || a.t === 0.06) a.huye = refugio(S, z, e.x, e.y); if (!a.huye) return false; const dx = a.huye[0] - e.x, dz = a.huye[1] - e.y, d = Math.hypot(dx, dz) || 1, v = (e.def.vel ?? 2.4) * 1.5; girarHacia(e, dx, dz, dt); camina(j, e, (dx / d) * v * dt, (dz / d) * v * dt); e.acc = 'correr'; e.camino = null; if (e.estado !== 'perseguir') { e.estado = 'perseguir'; e.objetivo = h; } return true; }
    a.quema = 0; a.huye = null; if (e.estado !== 'perseguir' || e.acc === 'atacar' || e.acc === 'lanzar') { a.x = e.x; a.y = e.y; return false; }
    if (a.espera > 0) { a.espera -= dt; girarHacia(e, h.x - e.x, h.y - e.y, dt); e.acc = 'quieto'; e.camino = null; if (a.espera <= 0 && dh < 7.5 && R() < 0.34) a.arrojo = rnd(1.3, 2.2); if (dh < 2.4 + (e.radio ?? 0.5)) a.espera = 0; else return true; }
    if (a.arrojo > 0) { a.arrojo -= dt; return false; } if (dh > 2.2 + (e.radio ?? 0.5)) { const dx = h.x - e.x, dz = h.y - e.y; if (!S.en(e.x + (dx / dh) * 0.9, e.y + (dz / dh) * 0.9)) { /* el borde: hasta acá llega. Prueba a los costados, y si no hay por dónde, espera */ let ok = 0; for (const s of [1, -1]) { const X = e.x - (dz / dh) * 1.1 * s, Z = e.y + (dx / dh) * 1.1 * s; if (S.en(X, Z) && pasable(z, X, Z)) { ok = s; break; } } if (ok && R() < 0.6) { const v = (e.def.vel ?? 2.4) * 0.8; camina(j, e, (-(dz / dh) * ok) * v * dt, ((dx / dh) * ok) * v * dt); girarHacia(e, dx, dz, dt); e.acc = 'caminar'; e.camino = null; return true; } a.espera = rnd(0.5, 1.4); e.acc = 'quieto'; e.t = 0; return true; } }
    return false;
  };
  const PIEDRA_C: V3 = [0.5, 0.5, 0.53]; const guiaLuz = (j: Juego, e: Monstruo, dt: number): boolean => {
    let a = almas.get(e); if (!a) almas.set(e, (a = { t: R() * 0.2, som: false, x: e.x, y: e.y, arrojo: 0, espera: 0, huye: null, v0: e.vida, quema: 0 })); a.t -= dt; if (a.t <= 0) { a.t = t >= 0 ? 0.06 : 0.16; const s = S.en(e.x, e.y, 2.2); if (s !== a.som) { a.som = s; if (Math.hypot(j.heroe.x - e.x, j.heroe.y - e.y) < 30) { g.suena(s ? 'cerrado' : 's_piedritas', e.x, e.y, 0.6, 0.5); g.polvo(e.x, alt(e.x, e.y), e.y, 3, 0.8); } } } const tin = (M.actores.get(e) as any)?.c?.u?.uTinte?.value; a.quema = Math.max(0, Math.min(1, a.quema + (a.som ? dt : -dt) * 3)); if (tin) tin.setRGB?.(mz(1, PIEDRA_C[0], a.quema), mz(1, PIEDRA_C[1], a.quema), mz(1, PIEDRA_C[2], a.quema)) ?? tin.set?.(mz(1, PIEDRA_C[0], a.quema), mz(1, PIEDRA_C[1], a.quema), mz(1, PIEDRA_C[2], a.quema));
    if (e.vida < a.v0 && a.som && e.vida > 0) e.vida = Math.max(1, e.vida - (a.v0 - e.vida) * 0.6); a.v0 = e.vida; if (!a.som || e.estado === 'surgir') return false; e.acc = 'quieto'; e.t = 0; e.camino = null; (e as any).man = undefined; if (R() < dt * 0.6) M.motas.echa({ x: e.x + rnd(-1, 1), y: alt(e.x, e.y) + rnd(2, 5), z: e.y + rnd(-1, 1), vy: -0.4, dur: 1, r: 0.6, g: 0.5, b: 0.36, ta: 0.03, gr: 5, roce: 0.2, cl: 1 }); return true;
  };
  const anota = (j: Juego) => { for (const e of j.monstruos) { if (e.muerto || (e as any).guia3d) continue; if (DE_SOMBRA.has(e.def.id)) (e as any).guia3d = guiaSombra; else if (DE_LUZ.has(e.def.id)) (e as any).guia3d = guiaLuz; } };
  if (O.solAbierto && laSalida && !z.salidas.includes(laSalida)) z.salidas.push(laSalida);
  G.__ruinas3 = { gira: (i = 0) => gira(G.__juego?.() ?? jj, i), S, O, pon: (h: Hora) => { O.hora = h; const q = HORAS[h]; ponSol(q.rumbo, q.alto, 0); pinta(h); enciende(h); } };
  return { m,
    toca(j, o) { jj = j; if (t >= 0) return; if (reposo > 0) { msg(j, N('La rueda todavía tiembla.', 'The wheel is still trembling.'), '#c8b088'); return; } gira(j, o.dato?.q ?? 0); },
    luces(LL: Luz[], hx: number, hz: number) { if (Math.hypot(hx - 169, hz - 36) < 40) LL.push({ x: 169.5, y: alt(169, 44) - 1.6, z: 33, r: 11, c: [3.4, 1.7, 0.6], baile: 0.2, id: 7401 }); const f = ts < 0 ? 0 : Math.min(1, ts / 4); if (f > 0 && Math.hypot(hx - SX, hz - SZ) < 44) { const p = 0.86 + 0.14 * Math.sin(M.tiempo * 2.1) * Math.sin(M.tiempo * 0.7 + 1); LL.push({ x: SX, y: SY - 2.4, z: SZ - 3.5, r: 19, c: [13 * f * p, 3 * f * p, 0.9 * f * p], sombra: 6, baile: 0.12, id: 7402 }); LL.push({ x: SX, y: SY + 2.6, z: SZ + 0.6, r: 12, c: [4.4 * f * p, 0.95 * f * p, 0.26 * f * p], id: 7403 }); } },
    paso(dt, j) {
      jj = j; reposo -= dt; reparte -= dt; if (reparte <= 0) { reparte = 0.5; anota(j); } const h = j.heroe;
      if (t >= 0) { // el barrido
        t += dt; const f = Math.min(1, t / dur), e = f < 0.5 ? 4 * f * f * f : 1 - (-2 * f + 2) ** 3 / 2, a = HORAS[de0], b = HORAS[((de0 + 1) % 3) as Hora]; ponSol(mz(a.rumbo, b.rumbo, e), mz(a.alto, b.alto, e) + Math.sin(Math.PI * e) * SUBE[de0], e); pinta(de0 + e); (j as any).sacudida = Math.max((j as any).sacudida ?? 0, 0.5 + 1.2 * Math.sin(Math.PI * f)); const D = 24; if (R() < dt * 16) { const o = O.obras[Math.floor(R() * O.obras.length)]; if (o.h > 5 && Math.abs(o.x - h.x) < D && Math.abs(o.z - h.y) < D) { const x = o.x + rnd(-o.w, o.w) * 0.4, w = o.z + rnd(-o.d, o.d) * 0.4; for (let i = 0; i < 9; i++) M.motas.echa({ x: x + rnd(-0.5, 0.5), y: alt(x, w) + o.h * rnd(0.5, 0.95), z: w + rnd(-0.5, 0.5), vx: rnd(-0.4, 0.4), vy: 0, vz: rnd(-0.4, 0.4), dur: 1.7, r: 0.7, g: 0.56, b: 0.36, ta: 0.03, gr: 9, roce: 0.1, cl: 1, rebota: 0.2 }); if (R() < 0.35) M.poder.nubes.echa({ x, y: alt(x, w) + o.h * 0.6, z: w, r: 0.7, dur: 1.6, cl: NUBE.polvo, k: 0.5, crece: 1.2, vy: -0.8 }); } }
        if (sonado < 1 && f > 0.42) { sonado = 1; g.suena('trueno', h.x, h.y, 0.5, 0.4); } if (mira) { const q = b.punta, u = ss(0.3, 0.62, f); foco.x = mz(h.x, q[0], 1); foco.y = q[1]; foco.k = u; (h as any).intocable = j.t + 0.4; } if (f >= 1) { t = -1; reposo = 2.2; O.hora = ((de0 + 1) % 3) as Hora; if (mira) avisado = 3.2; llega(O.hora); } }
      if (avisado > 0) { avisado -= dt; const q = HORAS[O.hora].punta; foco.x = q[0]; foco.y = q[1]; foco.k = ss(0, 0.8, avisado); (h as any).intocable = j.t + 0.4; if (avisado <= 0) foco.k = 0; }
      if (ts >= 0 && ts < 90) { // el sol se levanta: se traba, cede, y la arena que tenía encima cae toda junta
        ts += dt; const u = ts < 0.7 ? 0.02 * (ts / 0.7) : mz(0.02, 1, ss(0.7, 3.9, ts) ** 1.25); ponDisco(u, u < 0.98 ? 0.02 : 0); (j as any).sacudida = Math.max((j as any).sacudida ?? 0, 1.6 * (1 - ss(3.2, 4.2, ts))); if (ts > 0.5 && ts < 4 && R() < dt * 46) { const x = SX + rnd(-6, 6), an = (1 - u) * 1.46, w = SZ - 6.6 + Math.sin(an) * rnd(3, 12), y = SY + 0.6 + Math.cos(an) * rnd(2, 12); for (let i = 0; i < 8; i++) M.motas.echa({ x: x + rnd(-0.4, 0.4), y: y + rnd(-0.3, 0.3), z: w + rnd(-0.3, 0.3), vx: rnd(-0.3, 0.3), vy: -1, vz: rnd(0, 1.4), dur: 1.6, r: 0.74, g: 0.58, b: 0.36, ta: 0.034, gr: 11, roce: 0.1, cl: 1, rebota: 0.15 }); } if (ts > 0.6 && ts < 4.4 && R() < dt * 12) g.polvo(SX + rnd(-6, 6), SY, SZ + rnd(-4, 7), 2, 1.4);
        if (ts >= 4.2) { ts = 99; ponDisco(1); for (const i of celSol.celdas ?? []) if (z.bloq[i] === 1) z.bloq[i] = 0; celSol.e = 1; if (laSalida && !z.salidas.includes(laSalida)) z.salidas.push(laSalida); g.suena('explosion', SX, SZ, 0.7, 0.5); g.suena('campana', SX, SZ, 0.9, 0.4); M.poder.onda(SX, SY + 1, SZ - 6, 10, 5, 0.5); M.poder.sol.revienta(SX, SY + 0.4, SZ - 6, calidad.movil ? 10 : 22, DE.tierra, 5, 0.16, { alto: 1.4, dur: 14 }); g.di(N('El sol se levantó. Mira hacia abajo, y abajo hay luz.', 'The sun has risen. It looks down, and down there is light.'), '#e8a060'); } }
      if (ts >= 99 && Math.hypot(h.x - SX, h.y - SZ) < 30 && R() < dt * 7) M.motas.echa({ x: SX + rnd(-2.2, 2.2), y: SY - 3 + rnd(0, 2), z: SZ - rnd(0, 6), vy: rnd(1, 2.4), vx: rnd(-0.2, 0.2), vz: rnd(-0.2, 0.2), dur: 2.4, r: 3.4, g: 0.8, b: 0.24, ta: 0.022, gr: -0.2, roce: 0.3, cl: 0 });
      if (tl >= 0 && tl < 90) { tl += dt; ponLosa(Math.min(1, tl / 2.6)); if (R() < dt * 18) g.polvo(LX + rnd(-1.4, 1.4), LY, LZ + rnd(-2, 2), 1, 0.5); if (tl >= 2.7) { tl = 99; g.suena('cerrado', LX, LZ, 0.8, 0.6); } }
    } };
};

/** Lo que lo sostiene por el canto de atrás: el eje corto y sus dos argollas. */
function eje(): Molde { const k = new Cantero(9); k.usa(CS.bronce, [190, 168, 126]); k.metal = 70; k.asp = 120; k.tubo([[-3.4, -1.2, 0], [3.4, -1.2, 0]], 0.36, 8, { tapa: true }); for (const x of [-2.6, 2.6]) k.tubo([[x, -1.2, 0], [x, 0.6, 0]], 0.3, 6); return k.m; }
function apoyos(): Molde { const k = new Cantero(19); k.usa(CS.signo, CLARA); for (const s of [-1, 1]) { bloque(k, s * 3.9 - 0.7, -0.6, -1.1, s * 3.9 + 0.7, 1.6, 1.1, { b: 0.1, pie: 0.6 }); bloque(k, s * 3.9 - 0.85, 1.6, -1.25, s * 3.9 + 0.85, 1.95, 1.25, { b: 0.08 }); } return k.m; }
/** La losa de entre las manos de la esfinge. */
function losaMolde(): Molde { const k = new Cantero(29); k.usa(CS.signo, CLARA); bloque(k, -1.35, -0.4, -2.3, 1.35, 0.28, 2.3, { b: 0.08 }); atado(k, 0, 0.3, 0, 0.6, 0.05, {}); return k.m; }
