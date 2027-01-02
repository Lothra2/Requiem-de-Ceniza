// Lo que se mueve en el Muelle de Kesh: el río con sus tres niveles (sube, baja, late, y levanta a quien se quede donde ya no se puede estar), lo que flota con él, las canoas, y el tambor de la plaza, que late solo.
// Las medidas están en muelle_forma.ts, lo tallado en muelle_obras.ts y muelle_lugares.ts, y lo que vive en muelle_vida.ts. Para probarlo: `__rio = 'alto' | 'medio' | 'bajo'` antes o durante el juego; `__muelle3.nivel(q, ya)` lo cambia en el momento (`ya`: sin esperar a que corra el agua).
import { msg, type Ent, type Juego } from '../juego/mundo';
import { hist } from '../juego/historia';
import { HACE, type Cosa, type Guion3D } from './guion3d';
import type { Mec, Plano } from './mapas/plano';
import type { Luz } from './luz';
import { AguaClara } from './guion_oasis';
import { AguaViva, aguaVieja, lecho as lechoDe, type Solido } from './agua3d';
import { vistazo } from './guion_nombres';
import { Crecida } from './nivel_agua';
import { MARGEN, R2 } from './terreno';
import type { V3 } from './moldes3d';
import type { Molde } from './taller';
import { calidad } from './luz';
import { Banco, cede, mecido, parten, pisos, PULSO, Ribera, Tambor, VAIVEN } from './muelle_obras';
import { amarradas, canoaTallada, lugares, tapan } from './muelle_lugares';
import { VidaMuelle } from './muelle_vida';
import { vuelven } from './nido_gente';
import { despues } from './muelle_despues';
import { BANCO_OLLA, altoTira, CEIBA, cel, flota, ISLOTE, MOJA, NIVEL, suelo, pant, tablaEn, W, H, type Nivel, type P2 } from './muelle_forma';

const G = globalThis as any, R = Math.random, lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x)), mz = (a: number, b: number, t: number) => a + (b - a) * t, ss = (a: number, b: number, x: number) => { const t = lim(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); }, N = (es: string, en: string): [string, string] => [es, en];
/** Qué nivel toca según lo que se hizo. */
export function nivelDe(d: any): Nivel { const m = d?.misiones ?? {}; return m.m3_madre === 3 ? 'bajo' : m.m3_ixel === 3 ? 'medio' : 'alto'; }
const nivelAhora = (j: Juego | null): Nivel => (G.__rio in NIVEL ? G.__rio : nivelDe(j?.heroe.d));

/** El suelo del pueblo tal como está el agua ahora (lo que flota, a su altura): lo usan la lógica y las piezas (terreno_plano.ts, `sobre`). */
const AHORA = { y: NIVEL.alto as number };
export const sobre = (x: number, z: number) => { const [a, b] = pant(x, z), t = tablaEn(a, b); return t ? altoTira(t.q, t.e, AHORA.y) - cede(t.q, a, b) + mecido(t.q, a, b) : -99; };

// ------------------------------------------------------------------ la obra
/** Lo que sale del río y lo parte (agua3d.ts): los pilotes según se clavan, y los dos cascos. */
const PARTEN: Solido[] = [];
function obra(g: Guion3D) { PARTEN.length = 0; parten(PARTEN); const B = new Banco(g, PARTEN), fl = pisos(g, B, amarradas), L = lugares(B), ta = new Tambor(g, B); B.cierra(); { const T = tapan(); (g.M as any).tapaMas = (x: number, y: number, w: number) => T(...pant(x, w), y); } return { fl, ta, ...L, pesa: B.pesa }; }

// ------------------------------------------------------------------ el río
/** Té en lo bajo, verde negro en lo hondo: el agua de Yhuantl. */
export const RIO = { ola: 0.15, bebe: [0.25, 0.34, 0.92] as V3, turbia: [0.032, 0.05, 0.022] as V3, espeso: 0.26, brillo: 0.9, caustica: 1.1, espuma: 1, reflejo: 0.8, bruma: 0.24, verdin: -0.3, rio: { v: 1.5, sentido: -1 as const } };
function rio(g: Guion3D, m: Mec): Cosa {
  const M = g.M, P = g.P as Plano, z = M.z; let y: number = NIVEL.alto, meta: number = NIVEL.alto, y0 = y, t = -1, dur = 1, primera = true, mira = 0, son = 0, mojado = 0, ve = false; const alta = { t: 0, dur: 0, vio: 0 }; AHORA.y = y;
  const { fl, ta, F, humos, pesa } = obra(g), caja = { x0: -MARGEN, z0: -MARGEN, x1: W + MARGEN, z1: H + MARGEN, nivel: y }, viva = aguaVieja() ? null : new AguaViva(M, { ...caja, ...RIO, marco: (() => { const [x, z] = cel(-118, -25); return { x, z, c: Math.SQRT1_2, s: -Math.SQRT1_2, L: 234, A: 72 }; })(), solidos: () => PARTEN, lecho: (a, b) => lechoDe(M, a, b) }), ag = viva ?? new AguaClara(M, { ...caja, ola: 0.16, bebe: [0.1, 0.62, 0.7], turbia: [0.26, 0.03, 0.02], brillo: 0.35, caustica: 0.12 });
  const sube = (q: '' | 'barco' | 'balsa') => (q ? flota(q, y) + VAIVEN[q].y : 0), vi = new VidaMuelle(g, humos, (x, w, f) => ag.anillo(x, w, f), (x, w, r) => viva?.vapor(x, w, r), (x, w, r) => viva?.ondas.tinta(x, w, r, -0.55)); let la = 0;
  /** Un golpe: suena (de lejos, del lado que viene), el cuero se hunde y el agua de alrededor de la plaza se abre en un aro. */
  const golpea = (i: number, d: number) => { const l = PULSO.larga[i], h = ((G.__banco?.j ?? G.__juego?.()) as Juego | undefined)?.heroe, [x, w] = cel(0, 0), v = lim(0.05, 0.62, 0.72 - d / 90) * (l ? 1 : 0.66), k = d > 26 && h ? 24 / d : 1, sx = h ? mz(h.x, x, k) : x, sy = h ? mz(h.y, w, k) : w; ta.golpe(i); g.suena('jefe_tambor', sx, sy, v, l ? 0.72 : 1.9); if (!l) g.suena('madera', sx, sy, v * 0.7, 1.3); if (d > 34) return; const n = calidad.movil ? 6 : 12; for (let e = 0; e < n; e++) { const t = ((e + 0.5) / n) * 6.283, [X, Z] = cel(Math.cos(t) * 11.4, Math.sin(t) * 11.4); ag.anillo(X, Z, l ? 0.9 : 0.42); } M.poder.onda(x, 4.3, w, l ? 4.6 : 2.2, l ? 0.8 : 0.35, 0.3); };
  // de cada celda, su altura y si flota: la cuenta se hace una vez
  const T0 = new Float32Array(W * H), Fl: (ReturnType<typeof tablaEn>)[] = []; for (let i = 0; i < W * H; i++) { const [a, b] = pant((i % W) + 0.5, Math.floor(i / W) + 0.5), t1 = tablaEn(a, b); T0[i] = t1 ? altoTira(t1.q, t1.e, NIVEL.alto) : suelo(a, b).h; if (t1?.q.f) Fl[i] = t1; }
  const alto = (i: number, w: number) => { const q = Fl[i]; return q ? altoTira(q.q, q.e, w) : T0[i]; }, ce = (p: P2) => Math.floor(p[1]) * W + Math.floor(p[0]), e0 = P.entradas.centro, cr = new Crecida(z, m.celdas ?? [], { alto, desde: [ce(e0), ce(cel(ISLOTE.a, ISLOTE.b - 2))], moja: MOJA, objetos: P.objetos });
  const monta = (P.extra.canoas ??= []) as { lleva: boolean; y: number; x: number; z: number }[]; M.tablas = (x, w) => { for (const c of monta) if (c.lleva && Math.hypot(x - c.x, w - c.z) < 1.2) return c.y; return -99; };
  /** Los puntos del terreno que quedaron bajo agua: ahí se salpica. */
  const moja = () => { const q = M.t, E = MARGEN; for (let j = 0; j < q.GH; j++) for (let i = 0; i < q.GW; i++) { const o = j * q.GW + i, x = i / R2 - E, w = j / R2 - E, X = Math.floor(x), Z = Math.floor(w), h = X >= 0 && Z >= 0 && X < W && Z < H && tablaEn(...pant(x, w)) ? alto(Z * W + X, y) : q.alto[o]; q.agua[o] = h < y - 0.08 ? Math.max(y, q.alto[o] + 0.1) : -99; } (M as any)._mapa = null; };
  const pone = () => { AHORA.y = y; { const A = G.__pintor3d?.amb; if (A && M.tema) A.niebla.den = mz(0.026, 0.009, lim(0, 1, (NIVEL.alto - y) / 3.2)); } cr.pone(y); fl.pone(y); }, listo = () => { pone(); moja(); };
  /** La cámara de paseo (guion_nombres.ts). escena.ts ya le resta la altura del héroe a lo que ve: acá se la devuelve, si no desde lo alto miraría de más. */
  const pasea = (j: Juego, ...q: [number, number, number, number, number, Parameters<typeof vistazo>[7]?]) => { const si = vistazo(M, j, ...q), C = G.__camCine; if (si && C?.mio) C.alt -= M.altura(j.heroe.x, j.heroe.y) * 19.596; return si; };
  /** Donde ya no se puede estar, el agua lo levanta y lo deja en lo firme más cercano. */
  const lleva = new Map<Ent, { t: number; x: number; z: number; a: [number, number] }>(), rescata = (e: Ent, ya: boolean) => { if (lleva.has(e) || monta.some((c) => c.lleva && Math.hypot(e.x - c.x, e.y - c.z) < 1.5)) return; const i = ce([e.x, e.y]); if (z.bloq[i] === 0 || z.bloq[i] === 3) return; const a = cr.firme(e.x, e.y, meta); if (!a) return; if (ya) { e.x = a[0]; e.y = a[1]; return; } lleva.set(e, { t: 0, x: e.x, z: e.y, a }); ag.anillo(e.x, e.y, 1.4); g.suena('chapoteo', e.x, e.y, 0.9, 0.7); };
  const va = (q: Nivel, ya: boolean, j: Juego | null) => { const w = NIVEL[q]; if (w === meta && !ya) return; meta = w; if (ya) { y = w; t = -1; listo(); if (j) for (const e of [j.heroe as Ent, ...j.monstruos]) rescata(e, true); return; } y0 = y; t = 0; dur = Math.max(4, Math.abs(w - y) * 3.2); ve = true; };
  G.__muelle3 = { nivel: (q: Nivel, ya = false) => { G.__rio = q; va(q, ya, G.__banco?.j ?? G.__juego?.() ?? null); }, get y() { return y; }, get quieto() { return t < 0; }, cr, alto, W, H, meta: () => meta, agua: viva, F, pesa, vi, fl };
  { const [x, z] = cel(BANCO_OLLA.a, BANCO_OLLA.b), gi = -Math.PI / 4; for (const u of [-0.62, 0.62]) ((M as any).sientan ??= []).push({ id: `olla_${u > 0 ? 1 : 0}`, x: x + Math.cos(gi) * u, z: z - Math.sin(gi) * u, giro: gi, alto: 1.09 / 2.19, fondo: 0.45, ancho: 0.62, de: 'madera', cerca: 0 /* (con la cámara abajo lo tapan las matas de adelante) */ }); } /* (sentarse3d.ts) */
  listo(); M.extra.push({ paso() { /* nada */ }, tira() { G.__mirador3d = 0; const C = G.__camCine; if (C?.mio) C.on = C.mio = false; } } as any);
  return { m,
    paso(dt, j) {
      const h = j.heroe; if (primera) { primera = false; va(nivelAhora(j), true, j); } else if ((mira -= dt) <= 0) { mira = 0.5; va(nivelAhora(j), false, j); }
      { const [a, b] = pant(h.x, h.y); G.__mirador3d = M.altura(h.x, h.y) > 9 && Math.hypot(a - CEIBA.a, b - CEIBA.b) < 14 ? 400 : 0; if ((G.__mirador3d || alta.vio) && !ve && alta.vio < 7) { alta.vio += dt; const f = ss(0.12, 0.88, alta.vio / 7), [x, w] = cel(mz(4, -40, f), 1); if (!pasea(j, x, w, 1.6, alta.vio, 7)) alta.vio = 7; } /* (la primera vez, la vista se va sola por el pueblo, de la plaza al barco; con dar un paso vuelve) */ else if (G.__mirador3d && !ve) { alta.t += dt; alta.dur = 1e6; } else if (alta.t) { if (alta.dur > 1e5) { alta.dur = Math.max(alta.t, 1.3) + 1.3; alta.t = alta.dur - 1.3; } alta.t += dt; } if (alta.t && !ve) { const [x, w] = cel(-9, 0); if (!pasea(j, x, w, 1.6, alta.t, alta.dur, { sigue: true, k: 0.36 })) alta.t = 0; } } /* (desde lo alto de la ceiba la vista se abre, main.ts, y se corre hacia la plaza: el pueblo entero de un golpe) */
      if (t >= 0 && ve) { const [x, w] = cel(-14, -5); ve = pasea(j, x, w, 0, t, dur + 1); }
      if (t >= 0) { t += dt; const f = ss(0, 1, t / dur); y = mz(y0, meta, f); if (t >= dur) { t = -1; y = meta; listo(); } else pone(); if ((son -= dt) <= 0) { son = 1.2 + R() * 0.6; g.suena('rio', h.x, h.y, 0.6, 0.6 + R() * 0.2); } for (const e of [h as Ent, ...j.monstruos]) if (!(e as any).muerto) rescata(e, false); }
      for (const [e, q] of lleva) { q.t += dt / 0.9; const f = ss(0, 1, q.t); e.x = mz(q.x, q.a[0], f); e.y = mz(q.z, q.a[1], f); (e as any).camino = null; (e as any).destino = null; if (q.t >= 1) { lleva.delete(e); if (e === (h as Ent)) msg(j, N('El río te levanta y te deja donde hay piso.', 'The river lifts you and sets you down where there is ground.'), '#d8c8a0'); } }
      // el pulso: largo, corto, largo, corto, y una pausa. El mismo toque que pide el Gran Tambor de la Selva: acá nadie lo explica
      { const fa = M.tiempo % PULSO.vuelta, cerca = Math.hypot(h.x - cel(0, 0)[0], h.y - cel(0, 0)[1]); let k = 0; PULSO.t.forEach((w, i) => { const e = fa - w; if (e >= 0) k = Math.max(k, (PULSO.larga[i] ? 1 : 0.5) * Math.exp(-e * 4.6)); if (e >= 0 && e < dt + 1e-4 && cerca < 60) golpea(i, cerca); }); la = k; if (viva) { viva.nivel = y; viva.late = la * 0.06; } else ag.nivel = y + la * 0.05; }
      // con el agua encima se camina más lento, y cada paso la abre
      const d = y - M.altura(h.x, h.y); (h as any).montado3d = monta.some((c) => c.lleva); if (!viva) (h as any).vado = d > 0.12 && !monta.some((c) => c.lleva) ? 0.6 : 1; if (!viva && (h as any).vado < 1 && (h.acc === 'caminar' || h.acc === ('correr' as any)) && (mojado -= dt) <= 0) { mojado = 0.34; ag.anillo(h.x, h.y, 0.6); }
      for (const q of F) if (q.e && Math.abs(q.x - h.x) + Math.abs(q.z - h.y) < 46) M.llamas.pon(q.x, q.y + sube(q.que), q.z, q.e * (1 - la * 0.24), (q.x * 0.37) % 1, 3, 1);
      { const [a, b] = pant(h.x, h.y); fl.paso(dt, y, a, b, h.x, h.y); } ta.paso(dt); vi.paso(dt, j, y, la); vuelven(g.M as any, j); despues(j);
    },
    luces(L: Luz[], hx: number, hz: number) { F.forEach((q, i) => { const d = Math.hypot(q.x - hx, q.z - hz); if (d < 24 + q.r) L.push({ x: q.x, y: q.y + sube(q.que), z: q.z, r: q.r, c: q.c, sombra: calidad.movil ? 0 : 2 - d * 0.05, baile: 0.6, id: 2300 + i }); }); const b = vi.brasa; if (b.k && Math.hypot(b.x - hx, b.z - hz) < 30) L.push({ x: b.x, y: b.y, z: b.z, r: 5, c: [5, 1.9, 0.4], sombra: 0, baile: 0.2, id: 2390 }); },
  };
}

// ------------------------------------------------------------------ una canoa: espera en una punta, lleva a la otra, y si está del otro lado se la llama
function canoa(g: Guion3D, m: Mec): Cosa {
  const M = g.M, q = m.dato.q as { id: string; de: P2; a: P2; baja: P2; sube: P2 }, k = new Ribera(760, 0, 0, true); k.en({ o: [0, 0, 0], t: [1, 0, 0], n: [0, 0, 1] }); k.usa(4, [176, 138, 100]); canoaTallada(k); k.remo([0.3, 0.3, -1.6], [0.44, 0.66, 1.2]);
  const C = g.movil(k.m as Molde), est = { lleva: false, y: 0, x: 0, z: 0 }; ((g.P as Plano).extra.canoas ??= []).push(est); let lado = 0, t = -1, viene = false; const nivel = () => G.__muelle3.y as number;
  /** Dónde queda flotando en cada punta: en el islote, donde ya hay agua para ella. */
  const punta = (s: number): P2 => { if (!s) return q.de; const l = Math.hypot(q.de[0] - q.a[0], q.de[1] - q.a[1]), ux = (q.de[0] - q.a[0]) / l, uz = (q.de[1] - q.a[1]) / l; for (let d = 5; d < l; d += 0.25) if (suelo(q.a[0] + ux * d, q.a[1] + uz * d).h < Math.max(nivel() - 0.55, -3.4)) return [q.a[0] + ux * d, q.a[1] + uz * d]; return q.de; };
  /* (el ojo de jade se lo quedó Oyá: la tribu cerró el río. Flechas con trapo rojo en las dos puntas de la soga y en las tablas, y la canoa no cruza. Si el ojo volvió al ídolo, el río queda abierto y cruza como siempre: lo que dicen ella y los encargos es lo que hace el agua) */ const cerrado = (j: Juego | null) => hist(j?.heroe.d as any)?.elecciones?.m3s_idolo === 0; let fl: ReturnType<Guion3D['movil']> | null = null, rato = 0; const flechas = () => { const e = new Ribera(770 + q.id.length, 0, 0, true); e.en({ o: [0, 0, 0], t: [1, 0, 0], n: [0, 0, 1] }); for (const [a, b, n] of [[...q.sube, 3], [...q.baja, 2], [q.sube[0] * 0.3 + 2, q.sube[1] * 0.4, 2]] as [number, number, number][]) for (let i = 0; i < n; i++) { const [x, z] = cel(a + (i - 1) * 1.1, b - 1.5 - (i % 2) * 0.9), y = sobre(x, z) > -90 ? sobre(x, z) : suelo(...pant(x, z)).h, w = i * 1.9 + a, dx = Math.cos(w) * 0.5, dz = Math.sin(w) * 0.5; e.usa(4, [164, 140, 104]); e.tubo([[x, y - 0.1, z], [x + dx, y + 1.5, z + dz]], 0.028, 4); e.usa(0, [150, 36, 28]); for (const s of [-1, 1]) e.hoja([x + dx * 0.96, y + 1.42, z + dz * 0.96], [dx * 0.3 + s * 0.3, 0.5, dz * 0.3], 0.34, 0.1, [150, 36, 28]); e.tubo([[x + dx * 0.7, y + 1.06, z + dz * 0.7], [x + dx * 0.7 + 0.12, y + 0.7, z + dz * 0.7 + 0.1]], [0.05, 0.015], 4); } const o = g.movil(e.m as Molde); o.pon(0, 0, 0); return o; };
  const [ax, az] = cel(...q.sube), [bx, bz] = cel(...q.baja), O = [g.tocable({ ...m, id: m.id } as Mec, ax, az, N('Canoa', 'Canoe'), [-34, -40, 34, 14], 2)]; { const L = M.z.objetos, o2 = { ...O[0], cx: bx - 0.5, cy: bz - 0.5 }; if (!L.some((e) => e.id === 'm3_toca' && e.dato?.m === m.id && e !== O[0])) L.push(o2 as any); }
  return { m,
    toca(j: Juego) {
      const h = j.heroe; if (t >= 0) return; if (cerrado(j)) { msg(j, N('Tres flechas con trapo rojo en la soga. La tribu cerró el río: a la Selva se va por las tablas.', 'Three arrows with red rags in the rope. The tribe closed the river: the way to the Jungle is over the planks.'), '#d8c8a0'); return; } if (nivel() < -2.6) { msg(j, N('Quedó en el barro. Hasta el islote se llega caminando.', 'It sits in the mud. You can walk to the islet.'), '#d8c8a0'); return; }
      const mio = Math.hypot(h.x - ax, h.y - az) < Math.hypot(h.x - bx, h.y - bz) ? 0 : 1; t = 0; viene = mio !== lado; est.lleva = !viene; g.suena('chapoteo', h.x, h.y, 0.7, 0.8); if (viene) msg(j, N('Tiras de la soga. La canoa viene sola.', 'You pull the rope. The canoe comes by itself.'), '#d8c8a0');
    },
    paso(dt: number, j: Juego) {
      if ((rato -= dt) <= 0) { rato = 1.5; const ce = cerrado(j); if (ce && !fl) fl = flechas(); if (fl) fl.o.visible = ce; } const h = j.heroe, A = punta(lado), B = punta(1 - lado), y = nivel(); let a = A[0], b = A[1], f = 0; if (t >= 0) { const du = Math.hypot(B[0] - A[0], B[1] - A[1]) / 4.4 + (viene ? 0 : 1); t += dt; f = lim(0, 1, t / du); const w = viene ? ss(0, 1, f) : ss(0.12, 0.88, f); a = mz(A[0], B[0], w); b = mz(A[1], B[1], w); }
      const [x, z] = cel(a, b), [x1, z1] = cel(...B), yy = Math.max(y - 0.18, suelo(a, b).h + 0.15) + Math.sin(M.tiempo * 1.7) * 0.04; C.pon(x, yy, z, Math.atan2(x1 - x, z1 - z) || 0.8, 0, Math.sin(M.tiempo * 1.1) * 0.03); est.x = x; est.z = z; est.y = yy + 0.2;
      if (t >= 0 && est.lleva) { const s = lado ? [bx, bz] : [ax, az], e = lado ? [ax, az] : [bx, bz], p = ss(0, 0.12, f), r = ss(0.88, 1, f); h.x = mz(mz(s[0], x, p), e[0], r); h.y = mz(mz(s[1], z, p), e[1], r); h.camino = null; h.destino = null; if (h.acc === 'caminar' || h.acc === ('correr' as any)) h.acc = 'quieto'; }
      if (t >= 0 && f >= 1) { t = -1; lado = 1 - lado; est.lleva = false; }
    } } as Cosa;
}
export function anotaMuelle() { if (HACE.mu_rio) return; HACE.mu_rio = rio; HACE.mu_canoa = canoa; }
