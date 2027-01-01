// Lo que se mueve en el Muelle de Kesh, en gris: el río con sus tres niveles (sube, baja, late, y levanta a quien se quede donde ya no se puede estar), lo que flota con él, las canoas, y la obra en bultos sin adornos.
// Las medidas están en muelle_forma.ts. Para probarlo: `__rio = 'alto' | 'medio' | 'bajo'` antes o durante el juego; `__muelle3.nivel(q, ya)` lo cambia en el momento (`ya`: sin esperar a que corra el agua).
import { msg, type Ent, type Juego } from '../juego/mundo';
import { HACE, type Cosa, type Guion3D, type Movil } from './guion3d';
import type { Mec, Plano } from './mapas/plano';
import type { Luz } from './luz';
import { AguaClara } from './guion_oasis';
import { AguaViva, aguaVieja, lecho as lechoDe, type Solido } from './agua3d';
import { vistazo } from './guion_nombres';
import { Crecida } from './nivel_agua';
import { MARGEN, R2 } from './terreno';
import { Cantero, marco, type V3 } from './moldes3d';
import { sumarMoldes, type Molde, type Sitio } from './taller';
import { altoEn, altoTira, BULTOS, CASA_IXEL, CASA_TLALLI, CEIBA, cel, FAROLES, flota, FRAGUA, ISLOTE, lecho, MASTIL, MOJA, NIVEL, suelo, pant, TABLAS, tablaEn, TAMBOR, W, H, type Nivel, type P2 } from './muelle_forma';

const G = globalThis as any, R = Math.random, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); }, N = (es: string, en: string): [string, string] => [es, en];
/** Los grises, por lo que es cada cosa. */
const GR = { tabla: [104, 100, 94], barco: [82, 76, 72], balsa: [92, 82, 74], plancha: [122, 114, 102], soga: [118, 110, 96], rampa: [86, 82, 78], plaza: [120, 116, 108], casa: [94, 98, 104], alto: [70, 74, 74], hito: [160, 150, 132], palo: [58, 54, 52] } as Record<string, V3>;
/** Qué nivel toca según lo que se hizo. */
export function nivelDe(d: any): Nivel { const m = d?.misiones ?? {}; return m.m3_madre === 3 ? 'bajo' : m.m3_ixel === 3 ? 'medio' : 'alto'; }
const nivelAhora = (j: Juego | null): Nivel => (G.__rio in NIVEL ? G.__rio : nivelDe(j?.heroe.d));

/** El suelo del pueblo tal como está el agua ahora (lo que flota, a su altura): lo usan la lógica y las piezas (terreno_plano.ts, `sobre`). */
const AHORA = { y: NIVEL.alto as number };
export const sobre = (x: number, z: number) => { const t = tablaEn(...pant(x, z)); return t ? altoTira(t.q, t.e, AHORA.y) : -99; };

// ------------------------------------------------------------------ la obra en bultos
/** Una tira de tablas: el piso, los cantos y sus pilotes. Los puntos ya vienen en el mundo. */
function tira(k: Cantero, L: V3[], an: number, op: { canto?: number; pilotes?: (x: number, z: number) => number; soga?: boolean } = {}) {
  const c = op.canto ?? 0.4, h = an / 2; for (let i = 0; i + 1 < L.length; i++) { const [p, q] = [L[i], L[i + 1]], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * h, nz = (dx / l) * h, A: V3 = [p[0] + nx, p[1], p[2] + nz], B: V3 = [q[0] + nx, q[1], q[2] + nz], C: V3 = [q[0] - nx, q[1], q[2] - nz], D: V3 = [p[0] - nx, p[1], p[2] - nz], ba = (v: V3): V3 => [v[0], v[1] - c, v[2]];
    k.cara([A, B, C, D], [0, 1, 0]); k.cara([A, B, ba(B), ba(A)], [nx / h, 0, nz / h]); k.cara([D, C, ba(C), ba(D)], [-nx / h, 0, -nz / h]); if (!i) k.cara([A, D, ba(D), ba(A)], [-dx / l, 0, -dz / l]); if (i === L.length - 2) k.cara([B, C, ba(C), ba(B)], [dx / l, 0, dz / l]);
    if (i && !op.soga) k.torno(p[0], p[1] - c, p[2], [[h, 0], [h, c - 0.01]], 18, { tapa: true });
    if (op.pilotes) { const n = Math.max(1, Math.round(l / 5)); for (let e = 0; e < n; e++) for (const s of [1, -1]) { const t = (e + 0.5) / n, x = mz(p[0], q[0], t) + nx * s * 0.9, z = mz(p[2], q[2], t) + nz * s * 0.9, y = mz(p[1], q[1], t), y0 = op.pilotes(x, z); const t0 = k.ti; k.ti = GR.palo; k.tubo([[x, y0 - 0.6, z], [x, y - 0.1, z]], 0.26, 6); k.ti = t0; } }
    if (op.soga) for (const s of [1, -1]) { const t0 = k.ti; k.ti = GR.palo; k.tubo([[p[0] + nx * s, p[1] + 1.5, p[2] + nz * s], [q[0] + nx * s, q[1] + 1.5, q[2] + nz * s]], 0.05, 4); k.tubo([[p[0] + nx * s, p[1], p[2] + nz * s], [p[0] + nx * s, p[1] + 1.5, p[2] + nz * s]], 0.04, 4); k.ti = t0; } }
}
const v3 = (a: number, b: number, y: number): V3 => { const [x, z] = cel(a, b); return [x, y, z]; }, piso = (x: number, z: number) => suelo(...pant(x, z)).h;
/** Una caja puesta como se ve en pantalla (a lo largo de `a` y de `b`). */
const caja = (k: Cantero, a: number, b: number, an: number, l: number, y0: number, y1: number, ti: V3) => { const [x, z] = cel(a, b); k.en(marco(x, 0, z, 1, 1)); k.usa(0, ti); k.caja(-an / 2, y0, -l / 2, an / 2, y1, l / 2, { b: 0.08 }); k.en(marco(0, 0, 0, 0, 1)); };
/** Una casa: cuerpo, techo a dos aguas (bajo) y la puerta en oscuro, hacia la cámara. */
const casa = (k: Cantero, a: number, b: number, an: number, l: number, y: number, h: number) => { caja(k, a, b, an, l, y - 0.6, y + h, GR.casa); const [x, z] = cel(a, b); k.en(marco(x, y + h, z, 1, 1)); k.usa(0, GR.alto); const w = an / 2 + 0.6, m = l / 2 + 0.7; k.cara([[-w, 0, m], [w, 0, m], [w, 1.7, 0], [-w, 1.7, 0]], [0, 0.8, 0.6]); k.cara([[-w, 0, -m], [w, 0, -m], [w, 1.7, 0], [-w, 1.7, 0]], [0, 0.8, -0.6]); for (const s of [1, -1]) k.cara([[s * w, 0, m], [s * w, 0, -m], [s * w, 1.7, 0]], [s, 0, 0]); k.usa(0, [40, 38, 38]); k.cara([[-0.9, -h, l / 2 + 0.03], [0.9, -h, l / 2 + 0.03], [0.9, -h + 3.9, l / 2 + 0.03], [-0.9, -h + 3.9, l / 2 + 0.03]].map((q) => [q[0], Math.min(q[1], -0.4), q[2]] as V3), [0, 0, 1]); k.en(marco(0, 0, 0, 0, 1)); };

/** Lo que sale del río y lo parte (agua3d.ts): los pilotes según se clavan, y los dos cascos. */
const PARTEN: Solido[] = [];
function obra(g: Guion3D) {
  PARTEN.length = 0; const clava = (x: number, z: number, r = 0.26) => { PARTEN.push({ x, z, r }); return piso(x, z); }, casco = (a: number, b: number, l: number, r: number, da: number, db: number) => { const [x, z] = cel(a, b), q = Math.hypot(da, db); PARTEN.push({ x, z, r, l, c: ((da + db) / q) * Math.SQRT1_2, s: ((db - da) / q) * Math.SQRT1_2 }); }; casco(-70.2, 4, 13, 4.9, 1, 0); casco(24, -7, 7.4, 5.2, 14, -3.2);
  const M = g.M, L: [Cantero, P2][] = [], nuevo = (sem: number, a: number, b: number) => { const k = new Cantero(sem); L.push([k, cel(a, b)]); return k; }, mueve: { m: Movil; pone: (y: number) => void }[] = [];
  for (const q of TABLAS) { const suelta = q.f?.some((f) => f), k = suelta ? new Cantero(700) : nuevo(700, q.L[0][0], q.L[0][1]); k.usa(0, GR[q.que]);
    if (q.r) { const [x, z] = cel(q.L[0][0], q.L[0][1]); k.torno(x, q.L[0][2] - 0.6, z, [[q.r, 0], [q.r, 0.59]], 40, { tapa: true }); for (let i = 0; i < 16; i++) { const w = (i / 16) * 6.283, px = x + Math.cos(w) * (q.r - 0.7), pz = z + Math.sin(w) * (q.r - 0.7); k.usa(0, GR.palo); k.tubo([[px, clava(px, pz, 0.3) - 0.6, pz], [px, 1.2, pz]], 0.3, 6); } continue; }
    if (!suelta) { const P: V3[] = q.cae ? Array.from({ length: 17 }, (_, i) => { const t = i / 16; return v3(mz(q.L[0][0], q.L[1][0], t), mz(q.L[0][1], q.L[1][1], t), altoTira(q, { k: 0, t }, NIVEL.alto)); }) : q.L.map((p) => v3(p[0], p[1], p[2])); tira(k, P, q.an, { pilotes: q.que === 'tabla' ? clava : undefined, soga: q.que === 'soga', canto: q.que === 'soga' ? 0.12 : 0.4 }); continue; }
    // lo que flota: se arma derecho a lo largo de z y se cuelga de su punta firme (o de la primera): sube, baja y se inclina con el agua
    const p = q.L[0], e = q.L[1], l = Math.hypot(e[0] - p[0], e[1] - p[1]), n = q.cae ? 16 : 1; tira(k, Array.from({ length: n + 1 }, (_, i) => [0, -(q.cae ?? 0) * 4 * (i / n) * (1 - i / n), (l * i) / n] as V3), q.an, { soga: q.que === 'soga', canto: q.que === 'barco' ? 0.5 : q.que === 'balsa' ? 0.8 : q.que === 'soga' ? 0.12 : 0.25 });
    if (q.id === 'cubierta') { k.usa(0, GR.barco); for (const s of [1, -1]) k.caja(s * 5.1 - 0.2, -3.4, s > 0 ? 0 : -0.1, s * 5.1 + 0.2, s > 0 ? 1.1 : 0.1, 16.4, { b: 0.05 }); } if (q.id === 'castillo') { k.usa(0, GR.barco); for (const s of [1, -1]) k.caja(s * 4.8 - 0.2, -5.6, 0, s * 4.8 + 0.2, s > 0 ? 1 : 0.1, 9, { b: 0.05 }); k.caja(-4.9, -5.6, 8.9, 4.9, 1, 9.3, { b: 0.05 }); k.caja(-4.7, -2.2, 0, 4.7, -0.1, 0.2, { b: 0.05 }); }
    const m = g.movil(k.m as Molde), [x0, z0] = cel(p[0], p[1]), [x1, z1] = cel(e[0], e[1]), giro = Math.atan2(x1 - x0, z1 - z0); mueve.push({ m, pone: (y) => { const h0 = altoTira({ ...q, cae: 0 }, { k: 0, t: 0 }, y), h1 = altoTira({ ...q, cae: 0 }, { k: 0, t: 1 }, y); m.pon(x0, h0, z0, giro, -Math.atan2(h1 - h0, l)); } }); }
  // el barco: el palo y su farol, lo que se ve desde el pueblo
  { const k = new Cantero(710), [x, z] = cel(...MASTIL); k.usa(0, GR.palo); k.tubo([[0, -1, 0], [0, 22, 0]], [0.6, 0.32], 9, { tapa: true }); k.en(marco(0, 0, 0, -1, 1)); k.usa(0, GR.hito); k.tubo([[0, 15.6, -6.4], [0, 16, 0], [0, 15.6, 6.4]], 0.24, 6); k.tubo([[0, 15.2, -6.2], [0, 14.9, 0], [0, 15.2, 6.2]], 0.5, 7); k.en(marco(0, 0, 0, 0, 1)); k.bola([0, 22.4, 0], 0.6, 8); const m = g.movil(k.m as Molde); mueve.push({ m, pone: (y) => m.pon(x, 2.2 + flota('barco', y), z) }); }
  // la fragua, sobre su balsa
  { const k = new Cantero(711), [x, z] = cel(FRAGUA.a, FRAGUA.b); k.en(marco(0, 0, 0, 1, 1)); k.usa(0, GR.casa); k.caja(-FRAGUA.an / 2, 0, -FRAGUA.l / 2, FRAGUA.an / 2, 2, FRAGUA.l / 2, { b: 0.08 }); k.usa(0, GR.hito); k.caja(-1, 2, -1, 1, 5.6, 0.6, { b: 0.1 }); k.usa(0, GR.alto); k.caja(2.6, 0, 4.6, 3.6, 1.6, 5.4, { b: 0.08 }); k.usa(0, GR.palo); for (const s of [-1, 1]) for (const d of [-1.4, 5.8]) k.tubo([[s * 5.4, 0, d], [s * 5.4, 5, d]], 0.16, 6); k.en(marco(0, 0, 0, 0, 1)); const m = g.movil(k.m as Molde); mueve.push({ m, pone: (y) => m.pon(x, 0.95 + flota('balsa', y), z) }); }
  // la plaza: el tambor
  { const k = nuevo(712, 0, 0), [x, z] = cel(TAMBOR.a, TAMBOR.b); k.usa(0, GR.casa); k.torno(x, 1.6, z, [[2.1, 0], [2.6, 0.5], [2.6, 2.3], [2.3, 2.7]], 24, { liso: true }); k.usa(0, GR.hito); k.torno(x, 4.3, z, [[2.3, 0], [2.2, 0.12]], 24, { tapa: true }); }
  // las casas
  { const k = nuevo(713, CASA_TLALLI.a, CASA_TLALLI.b); casa(k, CASA_TLALLI.a, CASA_TLALLI.b, CASA_TLALLI.an, CASA_TLALLI.l, 2.4, 3.9); for (const q of BULTOS.slice(10, 12)) caja(k, q[0], q[1], q[2] * 2, q[3] * 2, 2, 2.9, GR.alto); } { const k = nuevo(714, CASA_IXEL.a, CASA_IXEL.b); casa(k, CASA_IXEL.a, CASA_IXEL.b, CASA_IXEL.an, CASA_IXEL.l, 10, 3.4); }
  { const k = nuevo(715, -3, 20); for (const q of BULTOS.slice(5, 7)) casa(k, q[0], q[1], q[2] * 2, q[3] * 2, 1.2, 3.7); } for (const q of BULTOS.slice(7, 10)) { const y = altoEn(...cel(q[0], q[1]), NIVEL.alto), k = nuevo(716, q[0], q[1]); caja(k, q[0], q[1], q[2] * 2, q[3] * 2, y, y + 1.6, GR.casa); caja(k, q[0], q[1] + 0.2, q[2] * 2 + 1.2, q[3] * 2 + 1.6, y + 4.2, y + 4.4, GR.alto); for (const s of [-1, 1]) caja(k, q[0] + s * (q[2] + 0.3), q[1] - 0.7, 0.24, 0.24, y, y + 4.2, GR.palo); }
  // la ceiba: el tronco, sus raíces y la copa allá arriba
  { const k = nuevo(717, CEIBA.a, CEIBA.b), [x, z] = cel(CEIBA.a, CEIBA.b); k.usa(0, GR.alto); k.torno(x, 5, z, [[5.7, 0], [5, 4], [4.1, 9], [3.7, 16], [4.6, 24]], 18, { liso: true }); const raiz = (Q: [number, number, number][], r: number[]) => k.tubo(Q.map((q) => v3(q[0], q[1], q[2])), r, 8, { tapa: true });
    raiz([[-15, -40, 11], [-20, -44, 8], [-27, -46, 5], [-34, -45, 1.4]], [1.9, 1.6, 1.2, 0.6]); raiz([[-7, -41, 11], [0, -44, 8], [8, -43, 4.6], [14, -39, 2]], [1.9, 1.5, 1.1, 0.6]); raiz([[-14.5, -36, 9.6], [-18, -31.4, 7], [-21.6, -25.6, 4.2], [-25, -19.6, 1.6], [-25.8, -14.6, -1.6]], [1.2, 1, 0.8, 0.7, 0.5]); const s0 = k.sombra; k.sombra = false; k.usa(0, [92, 100, 90]); k.bola([x, 33, z], [15, 5, 15], 16); k.sombra = s0; }
  // la puerta de la selva: dos raíces enormes, con el camino en el medio
  { const k = nuevo(718, 70, -13); k.usa(0, GR.alto); k.tubo([v3(60, -24, 1.4), v3(65, -20.4, 5), v3(70, -18.6, 9.6), v3(76, -17.6, 13), v3(83, -16, 15)], [0.9, 1.6, 2, 1.8, 1.4], 9, { tapa: true }); /* (la de adelante arranca pasada la salida: antes cruzaba el camino y tapaba al que llega) */ k.tubo([v3(70, -2.6, -0.4), v3(74, -5.4, 3), v3(77.6, -8, 7), v3(80.4, -11, 11), v3(84, -15, 14)], [0.8, 1.5, 1.9, 1.7, 1.3], 9, { tapa: true }); }
  // las amarras de piedra y las nasas de los bajos: asoman con el agua media
  { const k = nuevo(719, -30, -10); for (const [a, b] of [[-33.8, -9.6], [-39, -11.4], [-22.4, -7.4], [-17.4, -11.6], [-43, -7.4]]) { const [x, z] = cel(a, b), y = lecho(a, b).h; clava(x, z, 0.62); k.usa(0, GR.hito); k.torno(x, y - 0.4, z, [[0.7, 0], [0.55, 2.1], [0.75, 2.3], [0.5, 2.6]], 9, { tapa: true }); } for (const [a, b] of [[-20.4, -11.4], [-25.6, -12], [-38, -7.6]]) caja(k, a, b, 1.6, 1, lecho(a, b).h, lecho(a, b).h + 0.8, GR.soga); }
  // los faroles
  const F = FAROLES.map(([a, b], i) => { const [x, z] = cel(a, b), t = tablaEn(a, b), y = altoEn(x, z, NIVEL.alto), k = nuevo(720 + i, a, b); if (!t?.q.f?.some((f) => f)) { if (!t) clava(x, z, 0.16); k.usa(0, GR.palo); k.tubo([[x, y - 0.4, z], [x, y + 4.6, z]], 0.13, 6); } return { x, z, y: y + 4.9, barco: !!t?.q.f?.some((f) => f) }; });
  sumarMoldes(M.pz, L.filter(([k]) => k.m.p.length).map(([k, en]) => ({ m: k.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_muelle', en } as unknown as Sitio)));
  return { mueve, F };
}

// ------------------------------------------------------------------ el río
/** Té en lo bajo, verde negro en lo hondo: el agua de Yhuantl. */
export const RIO = { ola: 0.17, bebe: [0.34, 0.4, 0.92] as V3, turbia: [0.03, 0.06, 0.026] as V3, brillo: 0.9, caustica: 0.9, espuma: 1, reflejo: 0.8, bruma: 0.2, verdin: NIVEL.alto, rio: { v: 1.5, sentido: -1 as const } };
function rio(g: Guion3D, m: Mec): Cosa {
  const M = g.M, P = g.P as Plano, z = M.z; let y: number = NIVEL.alto, meta: number = NIVEL.alto, y0 = y, t = -1, dur = 1, primera = true, mira = 0, son = 0, mojado = 0, ve = false; const alta = { t: 0, dur: 0, vio: 0 }; AHORA.y = y;
  const { mueve, F } = obra(g), caja = { x0: -MARGEN, z0: -MARGEN, x1: W + MARGEN, z1: H + MARGEN, nivel: y }, viva = aguaVieja() ? null : new AguaViva(M, { ...caja, ...RIO, marco: (() => { const [x, z] = cel(-118, -25); return { x, z, c: Math.SQRT1_2, s: -Math.SQRT1_2, L: 234, A: 72 }; })(), solidos: () => PARTEN, lecho: (a, b) => lechoDe(M, a, b) }), ag = viva ?? new AguaClara(M, { ...caja, ola: 0.16, bebe: [0.1, 0.62, 0.7], turbia: [0.26, 0.03, 0.02], brillo: 0.35, caustica: 0.12 });
  // de cada celda, su altura y si flota: la cuenta se hace una vez
  const T0 = new Float32Array(W * H), Fl: (ReturnType<typeof tablaEn>)[] = []; for (let i = 0; i < W * H; i++) { const [a, b] = pant((i % W) + 0.5, Math.floor(i / W) + 0.5), t1 = tablaEn(a, b); T0[i] = t1 ? altoTira(t1.q, t1.e, NIVEL.alto) : suelo(a, b).h; if (t1?.q.f) Fl[i] = t1; }
  const alto = (i: number, w: number) => { const q = Fl[i]; return q ? altoTira(q.q, q.e, w) : T0[i]; }, ce = (p: P2) => Math.floor(p[1]) * W + Math.floor(p[0]), e0 = P.entradas.centro, cr = new Crecida(z, m.celdas ?? [], { alto, desde: [ce(e0), ce(cel(ISLOTE.a, ISLOTE.b - 2))], moja: MOJA, objetos: P.objetos });
  const monta = (P.extra.canoas ??= []) as { lleva: boolean; y: number; x: number; z: number }[]; M.tablas = (x, w) => { for (const c of monta) if (c.lleva && Math.hypot(x - c.x, w - c.z) < 1.2) return c.y; return -99; };
  /** Los puntos del terreno que quedaron bajo agua: ahí se salpica. */
  const moja = () => { const q = M.t, E = MARGEN; for (let j = 0; j < q.GH; j++) for (let i = 0; i < q.GW; i++) { const o = j * q.GW + i, x = i / R2 - E, w = j / R2 - E, X = Math.floor(x), Z = Math.floor(w), h = X >= 0 && Z >= 0 && X < W && Z < H && tablaEn(...pant(x, w)) ? alto(Z * W + X, y) : q.alto[o]; q.agua[o] = h < y - 0.08 ? Math.max(y, q.alto[o] + 0.1) : -99; } (M as any)._mapa = null; };
  const pone = () => { AHORA.y = y; cr.pone(y); for (const q of mueve) q.pone(y); }, listo = () => { pone(); moja(); };
  /** La cámara de paseo (guion_nombres.ts). escena.ts ya le resta la altura del héroe a lo que ve: acá se la devuelve, si no desde lo alto miraría de más. */
  const pasea = (j: Juego, ...q: [number, number, number, number, number, Parameters<typeof vistazo>[7]?]) => { const si = vistazo(M, j, ...q), C = G.__camCine; if (si && C?.mio) C.alt -= M.altura(j.heroe.x, j.heroe.y) * 19.596; return si; };
  /** Donde ya no se puede estar, el agua lo levanta y lo deja en lo firme más cercano. */
  const lleva = new Map<Ent, { t: number; x: number; z: number; a: [number, number] }>(), rescata = (e: Ent, ya: boolean) => { if (lleva.has(e) || monta.some((c) => c.lleva && Math.hypot(e.x - c.x, e.y - c.z) < 1.5)) return; const i = ce([e.x, e.y]); if (z.bloq[i] === 0 || z.bloq[i] === 3) return; const a = cr.firme(e.x, e.y, meta); if (!a) return; if (ya) { e.x = a[0]; e.y = a[1]; return; } lleva.set(e, { t: 0, x: e.x, z: e.y, a }); ag.anillo(e.x, e.y, 1.4); g.suena('chapoteo', e.x, e.y, 0.9, 0.7); };
  const va = (q: Nivel, ya: boolean, j: Juego | null) => { const w = NIVEL[q]; if (w === meta && !ya) return; meta = w; if (ya) { y = w; t = -1; listo(); if (j) for (const e of [j.heroe as Ent, ...j.monstruos]) rescata(e, true); return; } y0 = y; t = 0; dur = Math.max(4, Math.abs(w - y) * 3.2); ve = true; };
  G.__muelle3 = { nivel: (q: Nivel, ya = false) => { G.__rio = q; va(q, ya, G.__banco?.j ?? G.__juego?.() ?? null); }, get y() { return y; }, get quieto() { return t < 0; }, cr, alto, W, H, meta: () => meta };
  listo(); M.extra.push({ paso() { /* nada */ }, tira() { G.__mirador3d = 0; const C = G.__camCine; if (C?.mio) C.on = C.mio = false; } } as any);
  return { m,
    paso(dt, j) {
      const h = j.heroe; if (primera) { primera = false; va(nivelAhora(j), true, j); } else if ((mira -= dt) <= 0) { mira = 0.5; va(nivelAhora(j), false, j); }
      { const [a, b] = pant(h.x, h.y); G.__mirador3d = M.altura(h.x, h.y) > 9 && Math.hypot(a - CEIBA.a, b - CEIBA.b) < 14 ? 400 : 0; if ((G.__mirador3d || alta.vio) && !ve && alta.vio < 7) { alta.vio += dt; const f = ss(0.12, 0.88, alta.vio / 7), [x, w] = cel(mz(4, -40, f), 1); if (!pasea(j, x, w, 1.6, alta.vio, 7)) alta.vio = 7; } /* (la primera vez, la vista se va sola por el pueblo, de la plaza al barco; con dar un paso vuelve) */ else if (G.__mirador3d && !ve) { alta.t += dt; alta.dur = 1e6; } else if (alta.t) { if (alta.dur > 1e5) { alta.dur = Math.max(alta.t, 1.3) + 1.3; alta.t = alta.dur - 1.3; } alta.t += dt; } if (alta.t && !ve) { const [x, w] = cel(-9, 0); if (!pasea(j, x, w, 1.6, alta.t, alta.dur, { sigue: true, k: 0.36 })) alta.t = 0; } } /* (desde lo alto de la ceiba la vista se abre, main.ts, y se corre hacia la plaza: el pueblo entero de un golpe) */
      if (t >= 0 && ve) { const [x, w] = cel(-14, -5); ve = pasea(j, x, w, 0, t, dur + 1); }
      if (t >= 0) { t += dt; const f = ss(0, 1, t / dur); y = mz(y0, meta, f); if (t >= dur) { t = -1; y = meta; listo(); } else pone(); if ((son -= dt) <= 0) { son = 1.2 + R() * 0.6; g.suena('rio', h.x, h.y, 0.6, 0.6 + R() * 0.2); } for (const e of [h as Ent, ...j.monstruos]) if (!(e as any).muerto) rescata(e, false); }
      for (const [e, q] of lleva) { q.t += dt / 0.9; const f = ss(0, 1, q.t); e.x = mz(q.x, q.a[0], f); e.y = mz(q.z, q.a[1], f); (e as any).camino = null; (e as any).destino = null; if (q.t >= 1) { lleva.delete(e); if (e === (h as Ent)) msg(j, N('El río te levanta y te deja donde hay piso.', 'The river lifts you and sets you down where there is ground.'), '#d8c8a0'); } }
      // el pulso: dos golpes seguidos y una pausa, como un corazón
      const p = (M.tiempo % 1.7) / 1.7, la = Math.exp(-(((p - 0.08) / 0.05) ** 2)) + 0.6 * Math.exp(-(((p - 0.28) / 0.05) ** 2)); if (viva) { viva.nivel = y; viva.late = la * 0.05; } else ag.nivel = y + la * 0.05; if (p < 0.09 && p + dt / 1.7 >= 0.09 && Math.hypot(h.x - cel(0, 0)[0], h.y - cel(0, 0)[1]) < 34) for (const w of [0.8, 2.4]) { const [x, c] = cel(Math.cos(w) * 12, Math.sin(w) * 12); ag.anillo(x, c, 0.8); }
      // con el agua encima se camina más lento, y cada paso la abre
      const d = y - M.altura(h.x, h.y); (h as any).montado3d = monta.some((c) => c.lleva); if (!viva) (h as any).vado = d > 0.12 && !monta.some((c) => c.lleva) ? 0.6 : 1; if (!viva && (h as any).vado < 1 && (h.acc === 'caminar' || h.acc === ('correr' as any)) && (mojado -= dt) <= 0) { mojado = 0.34; ag.anillo(h.x, h.y, 0.6); }
      for (const q of F) if (Math.abs(q.x - h.x) + Math.abs(q.z - h.y) < 44) M.llamas.pon(q.x, q.y + (q.barco ? flota('barco', y) : 0), q.z, 0.3, (q.x * 0.37) % 1, 3, 1);
    },
    luces(L: Luz[], hx: number, hz: number) { F.forEach((q, i) => { const d = Math.hypot(q.x - hx, q.z - hz); if (d < 34) L.push({ x: q.x, y: q.y + (q.barco ? flota('barco', y) : 0), z: q.z, r: 11, c: [6, 2.9, 0.9], sombra: 2 - d * 0.05, baile: 0.6, id: 2300 + i }); }); },
  };
}

// ------------------------------------------------------------------ una canoa: espera en una punta, lleva a la otra, y si está del otro lado se la llama
function canoa(g: Guion3D, m: Mec): Cosa {
  const M = g.M, q = m.dato.q as { id: string; de: P2; a: P2; baja: P2; sube: P2 }, k = new Cantero(760); k.usa(0, GR.hito); k.tubo([[0, 0.42, -2.7], [0, 0.1, -1.5], [0, 0, 0], [0, 0.1, 1.5], [0, 0.42, 2.7]], [0.12, 0.62, 0.74, 0.62, 0.12], 8, { tapa: true }); k.usa(0, [60, 58, 56]); k.cara([[-0.5, 0.62, -1.5], [0.5, 0.62, -1.5], [0.5, 0.62, 1.5], [-0.5, 0.62, 1.5]], [0, 1, 0]);
  const C = g.movil(k.m as Molde), est = { lleva: false, y: 0, x: 0, z: 0 }; ((g.P as Plano).extra.canoas ??= []).push(est); let lado = 0, t = -1, viene = false; const nivel = () => G.__muelle3.y as number;
  /** Dónde queda flotando en cada punta: en el islote, donde ya hay agua para ella. */
  const punta = (s: number): P2 => { if (!s) return q.de; const l = Math.hypot(q.de[0] - q.a[0], q.de[1] - q.a[1]), ux = (q.de[0] - q.a[0]) / l, uz = (q.de[1] - q.a[1]) / l; for (let d = 5; d < l; d += 0.25) if (suelo(q.a[0] + ux * d, q.a[1] + uz * d).h < Math.max(nivel() - 0.55, -3.4)) return [q.a[0] + ux * d, q.a[1] + uz * d]; return q.de; };
  const [ax, az] = cel(...q.sube), [bx, bz] = cel(...q.baja), O = [g.tocable({ ...m, id: m.id } as Mec, ax, az, N('Canoa', 'Canoe'), [-34, -40, 34, 14], 2)]; { const L = M.z.objetos, o2 = { ...O[0], cx: bx - 0.5, cy: bz - 0.5 }; if (!L.some((e) => e.id === 'm3_toca' && e.dato?.m === m.id && e !== O[0])) L.push(o2 as any); }
  return { m,
    toca(j: Juego) {
      const h = j.heroe; if (t >= 0) return; if (nivel() < -2.6) { msg(j, N('Quedó en el barro. Hasta el islote se llega caminando.', 'It sits in the mud. You can walk to the islet.'), '#d8c8a0'); return; }
      const mio = Math.hypot(h.x - ax, h.y - az) < Math.hypot(h.x - bx, h.y - bz) ? 0 : 1; t = 0; viene = mio !== lado; est.lleva = !viene; g.suena('chapoteo', h.x, h.y, 0.7, 0.8); if (viene) msg(j, N('Tiras de la soga. La canoa viene sola.', 'You pull the rope. The canoe comes by itself.'), '#d8c8a0');
    },
    paso(dt: number, j: Juego) {
      const h = j.heroe, A = punta(lado), B = punta(1 - lado), y = nivel(); let a = A[0], b = A[1], f = 0; if (t >= 0) { const du = Math.hypot(B[0] - A[0], B[1] - A[1]) / 4.4 + (viene ? 0 : 1); t += dt; f = lim(0, 1, t / du); const w = viene ? ss(0, 1, f) : ss(0.12, 0.88, f); a = mz(A[0], B[0], w); b = mz(A[1], B[1], w); }
      const [x, z] = cel(a, b), [x1, z1] = cel(...B), yy = Math.max(y - 0.18, suelo(a, b).h + 0.15) + Math.sin(M.tiempo * 1.7) * 0.04; C.pon(x, yy, z, Math.atan2(x1 - x, z1 - z) || 0.8, 0, Math.sin(M.tiempo * 1.1) * 0.03); est.x = x; est.z = z; est.y = yy + 0.62;
      if (t >= 0 && est.lleva) { const s = lado ? [bx, bz] : [ax, az], e = lado ? [ax, az] : [bx, bz], p = ss(0, 0.12, f), r = ss(0.88, 1, f); h.x = mz(mz(s[0], x, p), e[0], r); h.y = mz(mz(s[1], z, p), e[1], r); h.camino = null; h.destino = null; if (h.acc === 'caminar' || h.acc === ('correr' as any)) h.acc = 'quieto'; }
      if (t >= 0 && f >= 1) { t = -1; lado = 1 - lado; est.lleva = false; }
    } } as Cosa;
}
export function anotaMuelle() { if (HACE.mu_rio) return; HACE.mu_rio = rio; HACE.mu_canoa = canoa; }
