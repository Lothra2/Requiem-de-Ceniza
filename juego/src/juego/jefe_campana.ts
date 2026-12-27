// La Campana que Ahoga, la Abadesa de la Sal (acto 6, a6_catedral2, el Campanario Hundido), con pelea propia sobre el molde de
// `jefes.ts` (rama b3d-jefe67, 18 dic 2026). Canon: la última sacerdotisa de Ysmeral se ató a la campana mayor para que la ciudad no se
// hundiera. Se hundió igual, y ahora son una sola cosa: cada vez que toca, el mar se acerca un palmo («Toca conmigo. El mar escucha cuando
// tocamos juntas»). El registro de la campanera lo dice: Ysmeral no tiene muralla, tiene campanas, y mientras suenen el mar respeta la orilla.
// Su pelea es de AIRE: desde la fase 2 el mar entra a la sala y solo queda aire bajo las campanas hundidas (bolsas de aire). El héroe tiene
// un aliento que se gasta en el agua y se llena bajo una campana; sin aire se ahoga. Y el tañido de la campana mayor va contra la campana
// donde uno respira: la revienta y la hunde un rato, así que hay que cambiar de campana nadando con el aire justo. No es esconderse de un sol
// (Khamer-Ul): el refugio es lo que ella ataca. No es cortar un canto (la Abadesa), ni anillos ni tirón (la Madre), ni el piso que resbala
// (Hjaldur), ni la tierra que bebe al que se queda (Ozmaren): es el aire, que se gasta pelees donde pelees, y la campana que te lo quita.
// `__campanaVieja` la devuelve a las maniobras de siempre (`__jefesViejos` apaga todos los kits). Nada se guarda en la partida.
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, surge, type AtaqueDef, type FaseDef, type Estado, type Marca } from './jefes';

const G = globalThis as any;
/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KC: Record<string, number> = { ola: 1.15, ancla: 1.95, cadena: 0.7, tanido: 2.6, mar: 1.5, ahogo: 0.12 };
/** Los segundos de aire bajo el agua por fase (en la fase 1 la sala está seca) y lo que tarda en llenarse bajo una campana. */
export const AIRE = [0, 10, 7.5], LLENA_AIRE = 1.6;
/** El radio de cada bolsa de aire por fase, cuánto se hunde la campana que revienta el tañido y hasta dónde llega el mar. */
export const R_BOLSA = [1.9, 1.9, 1.55], CIERRA = [9, 9, 10], R_MAR = 13;
/** La ola: a cuánto corre, hasta dónde llega, el medio ancho del frente y el medio ancho del hueco por donde se pasa (por fase). */
export const VEL_OLA = 7, LARGO_OLA = 13, ANCHO_OLA = 8, HUECO = [1.25, 1.25, 1.05], ENTRE_OLAS = 0.85;
/** El ancla: su radio, cuándo empieza a volver arrastrando la cadena y cuánto tarda. */
export const R_ANCLA = 1.85, ARRASTRA0 = 0.25, ARRASTRA = 1.0;

// ------------------------------------------------------------------ el mar y las campanas donde queda aire
export interface Bolsa { x: number; y: number; r: number; cerrada: number; id: number; temb: number }
export const bolsasDe = (e: Estado): Bolsa[] => ((e.d.bolsas ??= []) as Bolsa[]);
export const aireDe = (e: Estado): number => (e.d.aire as number | undefined) ?? 1;
export const abiertas = (e: Estado) => bolsasDe(e).filter((b) => b.cerrada <= 0);
/** La bolsa de aire abierta donde cae ese punto (o null). */
export function bolsaEn(e: Estado, x: number, y: number, margen = 0): Bolsa | null {
  for (const b of bolsasDe(e)) if (b.cerrada <= 0 && dist(x, y, b.x, b.y) < b.r + margen) return b;
  return null;
}
/** ¿Hay agua en ese punto? (fase 2 en adelante, dentro del mar de la sala, fuera de toda bolsa abierta) */
export const enAgua = (e: Estado, x: number, y: number) => e.fase >= 1 && dist(x, y, e.pozo[0], e.pozo[1]) < R_MAR && !bolsaEn(e, x, y);
/** Las tres campanas hundidas, repartidas alrededor del medio de la sala (a 4,5 a 7,5 casillas), separadas y en piso abierto. */
function ponerBolsas(j: Juego, e: Estado) {
  const [cx, cy] = e.pozo, cand: [number, number, number][] = [];
  const libre = (x: number, y: number) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!pasable(j.zona, x + dx * 0.9, y + dy * 0.9)) return false; return true; };
  for (let r = 4.5; r <= 7.5; r += 0.75) for (let i = 0; i < 24; i++) { const an = (i / 24) * TAU + r * 0.3, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; if (libre(x, y) && lineaLibre(j.zona, cx, cy, x, y)) cand.push([x, y, an]); }
  const bs: Bolsa[] = [];
  for (const sep of [5, 4, 3]) {
    if (bs.length >= 3) break;
    for (let t = 0; t < cand.length * 2 && bs.length < 3; t++) {
      const q = cand[Math.floor(R() * cand.length)]; if (!q) break;
      if (bs.some((b) => dist(b.x, b.y, q[0], q[1]) < sep)) continue;
      bs.push({ x: q[0], y: q[1], r: R_BOLSA[1]!, cerrada: 0, id: bs.length, temb: 0 });
    }
  }
  // (si la sala no da: alrededor del medio, aunque queden más juntas)
  for (let i = bs.length; i < 3; i++) { const an = (i / 3) * TAU; bs.push({ x: cx + Math.cos(an) * 3.5, y: cy + Math.sin(an) * 3.5, r: R_BOLSA[1]!, cerrada: 0, id: i, temb: 0 }); }
  e.d.bolsas = bs;
}
function pasoCampana(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const D = depsJ(), h = j.heroe;
  // el mar que entra (lo lee el dibujo: sube en la transición a la fase 2)
  const entra = e.fase >= 1 || (!!e.trans && e.trans.f === e.k.fases[1]);
  if (entra && !bolsasDe(e).length) ponerBolsas(j, e);
  e.d.agua = ((e.d.agua as number) ?? 0) + ((entra ? 1 : 0) - ((e.d.agua as number) ?? 0)) * Math.min(1, dt * 0.9);
  for (const b of bolsasDe(e)) {
    if (b.temb > 0) b.temb = Math.max(0, b.temb - dt);
    if (b.cerrada > 0) { b.cerrada -= dt; if (b.cerrada <= 0) { D.particulas(j, b.x, b.y, 14, 'humo', '#d8f0f0', 1.1, 6); D.sonar(j, 'jefe_bolsa_vuelve', b.x, b.y, 0.6); } }
  }
  if (e.fase < 1 || G.__aireQuieto) { e.d.aire = 1; return; }
  if (e.trans || h.muerto || dist(h.x, h.y, e.pozo[0], e.pozo[1]) > R_MAR + 3) { e.d.aire = Math.min(1, aireDe(e) + dt / LLENA_AIRE); return; }
  // el aire del héroe: se gasta en el agua, se llena bajo una campana abierta
  const bajo = bolsaEn(e, h.x, h.y, -h.radio * 0.3);
  let aire = aireDe(e);
  if (bajo) aire = Math.min(1, aire + dt / LLENA_AIRE);
  else aire = Math.max(0, aire - dt / AIRE[Math.min(e.fase, AIRE.length - 1)]!);
  e.d.aire = aire;
  if (!e.d.avisoAire && aire < 0.6) { e.d.avisoAire = true; D.letrero(j, h, ['Te falta el aire', 'You are running out of air'], '#c8f0f0'); }
  if (aire <= 0) {
    e.d.ahogoT = ((e.d.ahogoT as number) ?? 0) - dt;
    if ((e.d.ahogoT as number) <= 0) {
      e.d.ahogoT = 0.5;
      const g = D.golpe(j, m, KC.ahogo, 0); (g as any).avisado = 'ahogo'; D.danar(j, h, g);
      for (let i = 0; i < 6; i++) j.particulas.push({ x: h.x + entre(-0.3, 0.3), y: h.y + entre(-0.3, 0.3), z: 30, vx: entre(-0.4, 0.4), vy: entre(-0.4, 0.4), vz: entre(10, 22), t: 0, dur: entre(0.5, 0.9), color: i % 2 ? '#e8ffff' : '#8ad0d8', tam: 3, tipo: 'chispa', grav: -6 } as any);
      if (!e.d.ahogando) { e.d.ahogando = true; D.letrero(j, h, ['¡Te ahogas!', 'You are drowning!'], '#ff8a80'); }
      if (((e.d.nAhogo = ((e.d.nAhogo as number) ?? 0) + 1) as number) % 2) D.sonar(j, 'jefe_ahogo', h.x, h.y, 0.55);
      (e.log ??= []).push('ahogo');
    }
  } else { e.d.ahogoT = 0; if (aire > 0.3) e.d.ahogando = false; }
}

const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);

// ------------------------------------------------------------------ La ola: un frente de agua que cruza la sala con un solo hueco
interface Frente { t0: number; qg: number; hit: Set<Ent> }
/** Dónde va el frente `f` del ataque `a` (casillas desde ella), o null si todavía no salió. */
export function frenteS(a: { t: number; fase: string; aviso: number }, t0: number): number | null {
  const tt = a.fase === 'accion' ? a.t - t0 : a.fase === 'recupera' ? 99 : -1;
  return tt < 0 ? null : tt * VEL_OLA;
}
/** ¿El punto (s, q en el marco de la ola) queda en el hueco? */
export const enHueco = (q: number, qg: number, hw: number) => Math.abs(q - qg) < hw;
const OLA: AtaqueDef = {
  id: 'ola', nombre: ['La ola de la campana', 'Wave of the bell'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(6, 7.5) : entre(7.5, 9)), cd0: 2.5,
  aviso: 1.1, accion: LARGO_OLA / VEL_OLA, recupera: 0.5, vulnerable: 0.5, vulK: 1.2, anim: 'lanzar', sonidoAviso: 'jefe_ola_aviso', prioridad: 3,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 11 && veA(j, m, j.heroe),
  arma: (j, m, e, a) => {
    const h = j.heroe, ang = Math.atan2(h.y - m.y, h.x - m.x), ux = Math.cos(ang), uy = Math.sin(ang), sh = dist(m.x, m.y, h.x, h.y);
    const n = e.fase >= 2 ? 2 : 1, hw = HUECO[Math.min(e.fase, 2)]!, lado0 = R() < 0.5 ? 1 : -1, fr: Frente[] = [];
    // el hueco va a un costado del héroe (nunca sobre él: hay que moverse), del lado donde hay piso
    const lane = (q: number) => { for (let s = 1.5; s <= Math.max(2, sh + 1.5); s += 0.7) if (!pasable(j.zona, m.x + ux * s - uy * q, m.y + uy * s + ux * q)) return false; return true; };
    for (let i = 0; i < n; i++) {
      let lado = i ? -fr[0]!.qg / Math.abs(fr[0]!.qg) : lado0, qg = lado * entre(2.2, 3.6);
      if (!lane(qg)) { lado = -lado; qg = lado * entre(2.2, 3.6); }
      fr.push({ t0: i * ENTRE_OLAS, qg, hit: new Set() });
      a.marcas.push({ f: 'linea', est: 'ola', propio: true, x: m.x, y: m.y, r: LARGO_OLA, w: ANCHO_OLA, ang, ox: qg, oy: hw, golpe: i * ENTRE_OLAS, ini: 0, cae: a.aviso } as Marca);
    }
    a.d.ang = ang; a.d.ox = m.x; a.d.oy = m.y; a.d.fr = fr; a.d.hw = hw; a.accion = LARGO_OLA / VEL_OLA + (n - 1) * ENTRE_OLAS;
  },
  alEmpezar: (j, m) => { depsJ().sonar(j, 'jefe_ola', m.x, m.y, 0.9); j.sacudida = Math.max(j.sacudida, 0.3); },
  enAccion: (j, m, e, a) => {
    const D = depsJ(), ang = a.d.ang as number, ux = Math.cos(ang), uy = Math.sin(ang), ox = a.d.ox as number, oy = a.d.oy as number, hw = a.d.hw as number;
    for (const f of a.d.fr as Frente[]) {
      const s = frenteS(a, f.t0); if (s === null || s > LARGO_OLA + 0.6) continue;
      for (const en of D.enemigos(j)) {
        if (f.hit.has(en)) continue;
        const dx = en.x - ox, dy = en.y - oy, se = dx * ux + dy * uy, q = -dx * uy + dy * ux;
        if (Math.abs(se - s) > 0.55 + en.radio * 0.5 || Math.abs(q) > ANCHO_OLA || enHueco(q, f.qg, hw)) continue;
        f.hit.add(en); const g = D.golpe(j, m, KC.ola, 30); (g as any).avisado = 'ola'; D.danar(j, en, g);
        // la ola te arrastra un paso (sin cruzar muros)
        for (let k = 0; k < 4; k++) { const nx = en.x + ux * 0.3, ny = en.y + uy * 0.3; if (pasable(j.zona, nx, ny)) { en.x = nx; en.y = ny; } }
        if (en === j.heroe) j.sacudida = Math.max(j.sacudida, 0.35);
      }
      // la espuma del frente
      if (s > 0.5) for (let i = 0; i < 4; i++) { const q = entre(-ANCHO_OLA, ANCHO_OLA); if (enHueco(q, f.qg, hw)) continue; j.particulas.push({ x: ox + ux * s - uy * q, y: oy + uy * s + ux * q, z: 6, vx: ux * entre(2, 5), vy: uy * entre(2, 5), vz: entre(8, 18), t: 0, dur: entre(0.4, 0.7), color: i % 2 ? '#e8fff8' : '#7ac8c8', tam: 3, tipo: 'chispa', grav: 30 } as any); }
    }
  },
  fuga: (j, m, e, a, h) => {
    const ang = a.d.ang as number, ux = Math.cos(ang), uy = Math.sin(ang), ox = a.d.ox as number, oy = a.d.oy as number, hw = a.d.hw as number;
    const dx = h.x - ox, dy = h.y - oy, se = dx * ux + dy * uy, q = -dx * uy + dy * ux;
    for (const f of a.d.fr as Frente[]) {
      if (f.hit.has(h)) continue;
      const s = frenteS(a, f.t0) ?? -1; if (s > se + 0.6 || Math.abs(q) > ANCHO_OLA + 0.3 || enHueco(q, f.qg, hw * 0.7)) continue;
      // al hueco, a la misma distancia de ella (de costado)
      const x = ox + ux * se - uy * f.qg, y = oy + uy * se + ux * f.qg; if (pasable(j.zona, x, y)) return [x, y];
    }
    return null;
  },
};

// ------------------------------------------------------------------ El ancla: cae donde estás y vuelve arrastrando la cadena
export interface Ancla { x: number; y: number; px: number; py: number; hit: Set<Ent> }
/** Dónde va el ancla que vuelve (de donde cayó hacia ella). */
export function anclaPos(a: { t: number; fase: string }, an: Ancla, mx: number, my: number): [number, number] {
  if (a.fase !== 'accion') return [an.x, an.y];
  const u = Math.max(0, Math.min(1, (a.t - ARRASTRA0) / ARRASTRA)), k = u * u * (3 - 2 * u);
  return [an.x + (mx - an.x) * k, an.y + (my - an.y) * k];
}
const ANCLA: AtaqueDef = {
  id: 'ancla', nombre: ['El ancla', 'The anchor'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(6, 7.5) : entre(7, 9)), cd0: 4,
  aviso: 1.15, accion: ARRASTRA0 + ARRASTRA + 0.1, recupera: 1.3, vulnerable: 1.3, vulK: 1.4, anim: 'atacar', sonidoAviso: 'jefe_ancla_aviso', prioridad: 4,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 2.2 && d < 9.5 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const h = j.heroe, ang = Math.atan2(h.y - m.y, h.x - m.x), ux = Math.cos(ang), uy = Math.sin(ang), an: Ancla[] = [];
    const pts: [number, number][] = [[h.x, h.y]];
    // en la fase 3 son dos: la otra a un costado (el sitio a salvo se achica)
    if (e.fase >= 2) { const s = R() < 0.5 ? 1 : -1; for (const sg of [s, -s]) { const x = h.x - uy * sg * 2.7, y = h.y + ux * sg * 2.7; if (pasable(j.zona, x, y)) { pts.push([x, y]); break; } } }
    for (const [x0, y0] of pts) {
      const x = pasable(j.zona, x0, y0) ? x0 : m.x, y = pasable(j.zona, x0, y0) ? y0 : m.y;
      an.push({ x, y, px: x, py: y, hit: new Set() });
      a.marcas.push({ f: 'disco', est: 'ancla', propio: true, x, y, r: R_ANCLA, ini: 0, cae: a.aviso, fuerte: true } as Marca);
    }
    a.d.an = an;
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ();
    for (const mk of a.marcas) {
      mk.hecho = true; pegaDisco(j, m, 'ancla', mk.x, mk.y, mk.r, KC.ancla, 40);
      D.efecto(j, 'onda_aterrizaje', mk.x, mk.y, 0, 1.2);
      for (let i = 0; i < 22; i++) { const an = R() * TAU, v = entre(2, 6); j.particulas.push({ x: mk.x, y: mk.y, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(10, 26), t: 0, dur: entre(0.5, 0.9), color: i % 3 ? '#9ad8d8' : '#f0fff8', tam: 3, tipo: 'chispa', grav: 34 } as any); }
    }
    j.sacudida = Math.max(j.sacudida, 0.55); D.sonar(j, 'jefe_ancla', m.x, m.y, 1);
  },
  enAccion: (j, m, e, a) => {
    const D = depsJ();
    if (a.t >= ARRASTRA0 && !a.d.sono) { a.d.sono = true; D.sonar(j, 'jefe_cadena', m.x, m.y, 0.8); }
    for (const an of a.d.an as Ancla[]) {
      const [x, y] = anclaPos(a, an, m.x, m.y); an.px = x; an.py = y;
      if (a.t < ARRASTRA0 || a.t > ARRASTRA0 + ARRASTRA) continue;
      for (const en of D.enemigos(j)) { if (an.hit.has(en) || dist(en.x, en.y, x, y) > 0.85 + en.radio * 0.5) continue; an.hit.add(en); const g = D.golpe(j, m, KC.cadena, 20); (g as any).avisado = 'cadena'; D.danar(j, en, g); }
      if (R() < 0.5) D.particulas(j, x, y, 1, 'chispa', '#c8e8e8', 0.8, 4);
    }
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡La cadena le pesa!', 'The chain drags her down!'], '#c8f0f0'); },
  fuga: (j, m, e, a, h) => {
    const an = a.d.an as Ancla[] | undefined; if (!an) return null;
    for (const q of an) {
      const ang = Math.atan2(q.y - m.y, q.x - m.x), ux = Math.cos(ang), uy = Math.sin(ang);
      const lado = (-(h.x - q.x) * uy + (h.y - q.y) * ux) >= 0 ? 1 : -1;
      if (a.fase === 'aviso' && dist(h.x, h.y, q.x, q.y) < R_ANCLA + 0.5) { for (const sg of [lado, -lado]) { const x = q.x - uy * sg * (R_ANCLA + 1.4), y = q.y + ux * sg * (R_ANCLA + 1.4); if (pasable(j.zona, x, y) && !an.some((o) => o !== q && dist(o.x, o.y, x, y) < R_ANCLA + 0.4)) return [x, y]; } }
      if (a.fase === 'accion' && a.t < ARRASTRA0 + ARRASTRA) {
        // sobre el camino que trae la cadena (entre el ancla y ella): un paso de costado
        const dx = h.x - q.px, dy = h.y - q.py, s = -(dx * ux + dy * uy), qq = -dx * uy + dy * ux, largo = dist(q.px, q.py, m.x, m.y);
        if (s > -0.6 && s < largo && Math.abs(qq) < 1.1) return [h.x - uy * lado * 1.6, h.y + ux * lado * 1.6];
      }
    }
    return null;
  },
};

// ------------------------------------------------------------------ Los ahogados: llama a uno de los campaneros que se hundieron con ella
const ahogados = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'ahogado_campanero' && dist(o.x, o.y, m.x, m.y) < 18).length;
const AHOGADOS: AtaqueDef = {
  id: 'ahogados', nombre: ['Los campaneros ahogados', 'The drowned bell-ringers'], fases: [0, 1],
  cd: () => 13, cd0: 6,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => ahogados(j, m) < 2,
  arma: (j, m, e, a) => { const q = depsJ().lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada_mar', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), q = a.d.q as [number, number], nm = D.crear(j, 'ahogado_campanero', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D.efecto(j, surge('marea'), q[0] + 0.5, q[1] + 0.5, 0, 0.9); D.particulas(j, q[0] + 0.5, q[1] + 0.5, 12, 'chispa', '#9ad8d8', 1.1, 8);
  },
};

// ------------------------------------------------------------------ El tañido: la campana mayor revienta la campana donde respiras
/** La bolsa que el tañido va a reventar (la marca `tanido` del ataque en curso). */
export const bolsaTanido = (e: Estado, a: { d: Record<string, any> }) => bolsasDe(e).find((b) => b.id === a.d.b) ?? null;
/** La campana abierta más cercana que no sea la que va a reventar (para las flechas y el simulador). */
export function otraBolsa(e: Estado, x: number, y: number, salvo: number | null): Bolsa | null {
  let mejor: Bolsa | null = null, bd = 1e9;
  for (const b of abiertas(e)) { if (b.id === salvo) continue; const d = dist(x, y, b.x, b.y); if (d < bd) { bd = d; mejor = b; } }
  return mejor;
}
const TANIDO: AtaqueDef = {
  id: 'tanido', nombre: ['El tañido', 'The toll'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 11 : 14), cd0: 5,
  aviso: 2.6, accion: 0.4, recupera: 2.2, vulnerable: 2.2, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_tanido_aviso', prioridad: 5,
  cuando: (j, m, e) => abiertas(e).length >= 2 && dist(m.x, m.y, j.heroe.x, j.heroe.y) < 15,
  arma: (j, m, e, a) => {
    const h = j.heroe; if (e.fase >= 2) a.aviso = 2.3;
    const b = bolsaEn(e, h.x, h.y, 0.3) ?? otraBolsa(e, h.x, h.y, null);
    if (!b) { a.d.b = -1; return; } // (sin campanas abiertas no hay a cuál ir: no pasa, solo se la oye; lo evita su `cuando`)
    a.d.b = b.id; b.temb = a.aviso;
    a.marcas.push({ f: 'disco', est: 'tanido', propio: true, x: b.x, y: b.y, r: b.r + 0.15, ini: 0, cae: a.aviso, fuerte: true } as Marca);
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), b = bolsaTanido(e, a); if (!b) return;
    for (const en of D.enemigos(j)) {
      if (dist(en.x, en.y, b.x, b.y) < b.r + 0.15 + en.radio * 0.4) { const g = D.golpe(j, m, KC.tanido, 40); (g as any).avisado = 'tanido'; D.danar(j, en, g); if (en === j.heroe) (e.log ??= []).push('tañido pega'); }
      else if (en === j.heroe) {
        // el golpe del mar (cada vez que toca, el mar se acerca un palmo): al que está en el agua le pega y le saca el aire; el que está
        // bajo otra campana no pierde nada
        if (enAgua(e, en.x, en.y)) { const g = D.golpe(j, m, KC.mar, 20); (g as any).avisado = 'mar'; D.danar(j, en, g); e.d.aire = Math.max(0, aireDe(e) - 0.35); (e.log ??= []).push('tañido aire'); } else (e.log ??= []).push('tañido a salvo');
      }
    }
    for (const mk of a.marcas) mk.hecho = true;
    b.cerrada = CIERRA[Math.min(e.fase, 2)]!;
    D.efecto(j, 'onda_aterrizaje', b.x, b.y, 0, 1.7);
    for (let i = 0; i < 40; i++) { const an = R() * TAU, v = entre(2, 7); j.particulas.push({ x: b.x, y: b.y, z: 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(14, 34), t: 0, dur: entre(0.6, 1.1), color: i % 3 ? '#9ad8d8' : '#f8fff8', tam: 3, tipo: 'chispa', grav: 30 } as any); }
    j.sacudida = Math.max(j.sacudida, 0.75); D.sonar(j, 'jefe_tanido', m.x, m.y, 1);
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡El tañido la dobla!', 'The toll bends her double!'], '#f0fff8'); },
  fuga: (j, m, e, a, h) => {
    // bajo la campana marcada o en el agua: a otra campana abierta
    const b = bolsaTanido(e, a), en = bolsaEn(e, h.x, h.y, -0.2); if (en && (!b || en.id !== b.id)) return null;
    const o = otraBolsa(e, h.x, h.y, b ? b.id : null); return o ? [o.x, o.y] : null;
  },
};

// ------------------------------------------------------------------ las fases
const FASES_CAMPANA: FaseDef[] = [
  { nombre: ['La campana mayor', 'The great bell'], entra: 1, dur: 0, banner: ['La campana mayor', 'The great bell'] },
  { nombre: ['El mar entra', 'The sea comes in'], entra: 0.66, dur: 2.4, banner: ['El mar entra', 'The sea comes in'], sonido: 'jefe_fase_campana', luz: 0.78,
    alEntrar: (j, m, e) => { e.d.aire = 1; const D = depsJ(); D.letrero(j, j.heroe, ['Respira bajo las campanas', 'Breathe beneath the bells'], '#c8f0f0'); for (const b of bolsasDe(e)) D.particulas(j, b.x, b.y, 12, 'humo', '#e0f8f8', 1, 8); } },
  { nombre: ['La campana se raja', 'The bell cracks'], entra: 0.33, dur: 2.4, banner: ['La campana se raja', 'The bell cracks'], sonido: 'jefe_fase_campana', luz: 0.62,
    alEntrar: (j, m, e) => { m.vel *= 1.1; e.d.rajada = true; for (const b of bolsasDe(e)) b.r = R_BOLSA[2]!; depsJ().particulas(j, m.x, m.y, 30, 'chispa', '#f0fff8', 2, 40); } },
];
/** Solo para el simulador (t3500): el que esquiva va a respirar bajo una campana antes de ahogarse y se queda hasta llenarse. */
function metaCampana(j: Juego, m: Monstruo, e: Estado, h: Ent): [number, number] | null {
  if (e.fase < 1 || e.trans) return null;
  const aire = aireDe(e), en = bolsaEn(e, h.x, h.y);
  if (en) { if (aire < 0.97 && e.d.simResp) return [en.x, en.y]; e.d.simResp = false; return null; }
  if (aire < 0.38 || e.d.simResp) { const b = otraBolsa(e, h.x, h.y, null); if (b) { e.d.simResp = true; return [b.x, b.y]; } }
  return null;
}

KITS.campana_ahoga = {
  // el aguante (como los otros cuatro): si recibe más de `TOPE_JEFE` de su vida en un segundo se cubre de sal y lo que pasa vale 0,06
  // (con 0,3 el alquimista y la cazadora la mataban en un tercio de lo que tardaba el monje: su golpe crudo es siete veces el de él)
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.campana; },
  manto: { nombre: ['¡La sal la cubre!', 'The salt shields her!'], col: ['#f8fff8', '#9ae0d8', '#2a6a70'], aro: ['#8ad8d0', '#f0fff8'], luz: [150, 230, 220], part: '#c8f0e8', tipo: 'chispa', k: 0.06 },
  // su frío no la vuelve un muro para los que hielan (la druida de ráfaga ártica): 70 a 35, como el fuego de Ozmaren
  resTope: { frio: 35 },
  id: 'campana_ahoga', bandera: '__campanaVieja', vidaK: 1.25, escolta: false, hueco: 1.2, pozo: 'marea', dotTope: true,
  fases: FASES_CAMPANA, ataques: [OLA, ANCLA, AHOGADOS, TANIDO], paso: pasoCampana, meta: metaCampana,
  trans: { colores: ['#9ae0d8', '#f0fff8', '#3a8a90'], tipo: 'chispa', msg: '#a8e8e0' },
};
