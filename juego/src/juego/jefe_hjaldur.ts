// Hjaldur, el Rey de Escarcha (acto 4, a4_hielo2, el Trono de Hjaldur), con pelea propia sobre el molde de `jefes.ts` (rama b3d-jefe4,
// 18 dic 2026). Canon: se sentó sobre el sello de Hrimgard y juró no levantarse; su guardia juró quedarse de pie a su lado. Vesperio le
// cantó una canción de cuna y el rey se levantó («Juré no levantarme. Mentí.»). Ya no tiene frío: eso es lo que asusta a los suyos.
// Su pelea es de piso: el aliento de la montaña congela lo que toca y el hielo RESBALA (el héroe no se para ni dobla al toque: lleva
// inercia), y desde la fase 2 el rey clava el hacha y EL HIELO SE QUIEBRA: lo que está parado sobre hielo cae con él. No es esconderse
// (Khamer-Ul), ni cortar un canto (la Abadesa), ni caminar en contra de un tirón (la Madre): es leer el piso y salir patinando a tiempo.
// En la fase 3 el hielo crece solo y el salón se va quedando sin piso firme.
// `__hjaldurViejo` lo devuelve a las maniobras de siempre (y `__jefesViejos` apaga todos los kits). Nada se guarda en la partida.
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, surge, angDif, enSector, type AtaqueDef, type FaseDef, type Estado, type Marca } from './jefes';

const G = globalThis as any;
/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KH: Record<string, number> = { aliento: 1.55, hacha: 2.3, quiebre: 3.5 };
/** El aliento: el cono (radio y medio ancho en radianes) y desde dónde empieza (al pie del rey el piso no se congela). */
export const R_ALIENTO = 6.5, ANCHO_ALIENTO = 0.55, R0_ALIENTO = 0.9;
/** El hachazo: dónde cae (delante de él) y cuánto mide. */
const R_HACHA = 2.3, DELANTE_HACHA = 1.6;
/** Cuánto agarra el héroe sobre hielo (por segundo): con 2,4 la velocidad tarda unos 0,4 s en seguir lo que pide el héroe. */
const AGARRE = () => G.__agarreHielo ?? 2.4;

// ------------------------------------------------------------------ el hielo del piso
export interface Hielo {
  k: 'disco' | 'cono';
  x: number; y: number; r: number; a0?: number; a1?: number;
  /** Segundos que lleva y que dura (1e9: hasta que se quiebre). */
  t: number; dur: number;
  /** Hasta dónde crece en la fase 3. */
  rmax: number;
  /** El que se quiebra (segundos desde que se rompió). */
  roto?: number;
}
export const hielosDe = (e: Estado): Hielo[] => ((e.d.hielos ??= []) as Hielo[]);
/** ¿El hielo ya cuaja ahí? (los primeros 0,35 s se está formando y todavía no resbala) */
const cuaja = (hl: Hielo) => hl.roto === undefined && hl.t > 0.35 && hl.t < hl.dur;
export function dentroHielo(hl: Hielo, x: number, y: number, margen = 0): boolean {
  const d = dist(x, y, hl.x, hl.y);
  if (hl.k === 'disco') return d < hl.r + margen;
  if (d > hl.r + margen || d < R0_ALIENTO - margen) return false;
  const c = ((hl.a0 as number) + (hl.a1 as number)) / 2, w = ((hl.a1 as number) - (hl.a0 as number)) / 2;
  return Math.abs(angDif(Math.atan2(y - hl.y, x - hl.x), c)) <= w + (d > 0.5 ? margen / d : 0);
}
/** ¿Ese punto está sobre hielo que ya cuajó? */
export const enHielo = (e: Estado, x: number, y: number, margen = 0) => hielosDe(e).some((hl) => cuaja(hl) && dentroHielo(hl, x, y, margen));
/** El piso firme más cercano (para las flechas del aviso y para el que esquiva en el simulador). */
export function salidaHielo(j: Juego, e: Estado, x: number, y: number): [number, number] | null {
  if (!enHielo(e, x, y, 0.05)) return null;
  for (let r = 0.6; r <= 10; r += 0.4) for (let i = 0; i < 20; i++) {
    const an = (i / 20) * TAU + r * 0.37, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r;
    if (pasable(j.zona, px, py) && !enHielo(e, px, py, 0.45) && lineaLibre(j.zona, x, y, px, py)) return [px, py];
  }
  return null;
}
function congelar(j: Juego, e: Estado, hl: Hielo) {
  const hs = hielosDe(e); hs.push(hl);
  // nunca más de doce placas: se derrite la más vieja (la que no espera al quiebre)
  while (hs.filter((q) => q.roto === undefined).length > 12) { const v = hs.find((q) => q.roto === undefined)!; hs.splice(hs.indexOf(v), 1); }
  depsJ().sonar(j, 'jefe_hielo_forma', hl.x, hl.y, 0.5);
}
/** Una placa redonda donde haya piso, lejos del héroe (las del salón que se congela y la escarcha que vuelve). */
function placaSuelta(j: Juego, m: Monstruo, e: Estado, r: number, cerca: [number, number], dmin: number, dmax: number): boolean {
  const h = j.heroe;
  for (let t = 0; t < 60; t++) {
    const an = R() * TAU, rr = entre(dmin, dmax), x = cerca[0] + Math.cos(an) * rr, y = cerca[1] + Math.sin(an) * rr;
    if (!pasable(j.zona, x, y) || dist(x, y, h.x, h.y) < r + 1.2 || hielosDe(e).some((q) => q.roto === undefined && q.k === 'disco' && dist(q.x, q.y, x, y) < q.r + r * 0.6)) continue;
    congelar(j, e, { k: 'disco', x, y, r, t: 0, dur: 1e9, rmax: Math.min(3.8, r + 1.2) }); return true;
  }
  return false;
}

// ------------------------------------------------------------------ el héroe que resbala
/** Sobre el hielo el héroe lleva inercia: lo que pide (caminar, pararse, doblar) llega de a poco. Se corre después de que el héroe se
 *  movió en el cuadro: compara con dónde estaba y suaviza. Un salto, una carga o un teletransporte (más de 1,2 casillas) no resbalan. */
function resbalar(j: Juego, e: Estado, dt: number) {
  const h = j.heroe, D = depsJ(), s = (e.d.res ??= { px: h.x, py: h.y, vx: 0, vy: 0, t: j.t, k: 0 }) as { px: number; py: number; vx: number; vy: number; t: number; k: number };
  const gap = j.t - s.t, dx = h.x - s.px, dy = h.y - s.py;
  if (dt <= 0 || gap > 0.15 || Math.hypot(dx, dy) > 1.2 || h.muerto || (h as any).salto || G.__resbalaViejo) { s.px = h.x; s.py = h.y; s.vx = s.vy = 0; s.t = j.t; s.k = 0; return; }
  const sobre = enHielo(e, s.px, s.py) || enHielo(e, h.x, h.y);
  if (sobre) {
    const k = Math.min(1, dt * AGARRE());
    s.vx += (dx / dt - s.vx) * k; s.vy += (dy / dt - s.vy) * k;
    const v = Math.hypot(s.vx, s.vy), tope = 6.5; if (v > tope) { s.vx *= tope / v; s.vy *= tope / v; }
    const nx = s.px + s.vx * dt, ny = s.py + s.vy * dt;
    if (pasable(j.zona, nx, ny)) { h.x = nx; h.y = ny; }
    else if (pasable(j.zona, nx, s.py)) { h.x = nx; h.y = s.py; s.vy = 0; }
    else if (pasable(j.zona, s.px, ny)) { h.x = s.px; h.y = ny; s.vx = 0; }
    else { h.x = s.px; h.y = s.py; s.vx = s.vy = 0; }
    // lo que se ve: el polvo de hielo que levantan los pies al patinar (más cuanto más se aparta de lo que pide)
    const des = Math.hypot(s.vx - dx / dt, s.vy - dy / dt);
    s.k = Math.min(1, des / 3);
    if (Math.hypot(s.vx, s.vy) > 0.6 && R() < dt * (6 + 18 * s.k)) j.particulas.push({ x: h.x + entre(-0.2, 0.2), y: h.y + entre(-0.2, 0.2), z: 2, vx: -s.vx * 0.3 + entre(-0.4, 0.4), vy: -s.vy * 0.3 + entre(-0.4, 0.4), vz: entre(4, 10), t: 0, dur: entre(0.4, 0.7), color: R() < 0.5 ? '#e8f6ff' : '#a8d0f0', tam: 2, tipo: 'nieve', grav: 20 } as any);
    if (!e.d.avisoRes && Math.hypot(s.vx, s.vy) > 0.8) { e.d.avisoRes = true; D.letrero(j, h, ['Resbala', 'It slides'], '#c8e8ff'); }
    e.d.resbala = (e.d.resbala ?? 0) + dt;
  } else { s.vx = dx / dt; s.vy = dy / dt; s.k = 0; }
  s.px = h.x; s.py = h.y; s.t = j.t;
}

// ------------------------------------------------------------------ El aliento de la montaña: un cono de escarcha que congela el piso
const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);
const ALIENTO: AtaqueDef = {
  id: 'aliento', nombre: ['El aliento de la montaña', 'Breath of the mountain'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(4.5, 6) : f === 1 ? entre(5.5, 7) : entre(6, 8)), cd0: 2,
  aviso: 0.95, accion: 0.35, recupera: 0.6, vulnerable: 0.6, vulK: 1.25, anim: 'lanzar', sonidoAviso: 'jefe_aliento_aviso', prioridad: 3,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 1.2 && d < R_ALIENTO + 0.5 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); a.d.ang = ang;
    a.marcas.push({ f: 'sector', est: 'aliento', propio: true, x: m.x, y: m.y, r: R_ALIENTO, r0: R0_ALIENTO, a0: ang - ANCHO_ALIENTO, a1: ang + ANCHO_ALIENTO, ini: 0, cae: a.aviso } as Marca);
  },
  avisa: (j, m, e, a) => {
    // sigue al héroe los primeros 0,4 s y se clava: lo que se esquiva son los últimos 0,55 s (de costado, fuera del cono)
    if (a.t > 0.4) { a.d.clavado = true; return; }
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x), mk = a.marcas[0]!; a.d.ang = ang; mk.x = m.x; mk.y = m.y; mk.a0 = ang - ANCHO_ALIENTO; mk.a1 = ang + ANCHO_ALIENTO;
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), mk = a.marcas[0]!; mk.hecho = true;
    for (const en of D.enemigos(j)) {
      const d = dist(en.x, en.y, mk.x, mk.y); if (d < 0.2 || !enSector(en.x, en.y, mk.x, mk.y, mk.r + en.radio * 0.4, (mk.a0 as number) - 0.05, (mk.a1 as number) + 0.05)) continue;
      const g = D.golpe(j, m, KH.aliento, 0); (g as any).avisado = 'aliento'; D.danar(j, en, g);
    }
    // el piso que toca se congela: en la fase 1 se derrite a los 9 s, en la 2 a los 16, en la 3 espera al quiebre
    congelar(j, e, { k: 'cono', x: mk.x, y: mk.y, r: R_ALIENTO, a0: mk.a0, a1: mk.a1, t: 0, dur: e.fase >= 2 ? 1e9 : e.fase === 1 ? 16 : 9, rmax: 7.5 });
    for (let i = 0; i < 40; i++) { const an = (mk.a0 as number) + R() * ((mk.a1 as number) - (mk.a0 as number)), v = entre(5, 11); j.particulas.push({ x: m.x + Math.cos(an) * 0.8, y: m.y + Math.sin(an) * 0.8, z: 22, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(-6, 4), t: 0, dur: entre(0.5, 0.9), color: i % 3 ? '#e8f6ff' : '#9cc8f0', tam: 3, tipo: 'nieve', grav: 6 } as any); }
    D.sonar(j, 'jefe_aliento', m.x, m.y, 0.9); j.sacudida = Math.max(j.sacudida, 0.2);
  },
  fuga: (j, m, e, a, h) => {
    const mk = a.marcas[0]; if (!mk || mk.hecho) return null;
    if (!enSector(h.x, h.y, mk.x, mk.y, mk.r + 0.6, (mk.a0 as number) - 0.15, (mk.a1 as number) + 0.15)) return null;
    // de costado, del lado que tiene más cerca, a la misma distancia
    const ah = Math.atan2(h.y - mk.y, h.x - mk.x), d = Math.max(2.2, dist(h.x, h.y, mk.x, mk.y)), lado = angDif(ah, ((mk.a0 as number) + (mk.a1 as number)) / 2) >= 0 ? 1 : -1;
    const an = lado > 0 ? (mk.a1 as number) + 0.5 : (mk.a0 as number) - 0.5; return [mk.x + Math.cos(an) * d, mk.y + Math.sin(an) * d];
  },
};

// ------------------------------------------------------------------ El hachazo del juramento: el hacha cae delante de él y se clava
const HACHAZO: AtaqueDef = {
  id: 'hachazo', nombre: ['El hachazo del juramento', 'The oath-axe'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5, 6.5) : entre(6, 8)), cd0: 3,
  aviso: 1.15, accion: 0.2, recupera: 1.1, vulnerable: 1.1, vulK: 1.4, anim: 'atacar', sonidoAviso: 'jefe_hachazo_aviso', prioridad: 4,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 3.4 + m.radio,
  arma: (j, m, e, a) => {
    // no sigue: cae donde apuntó al levantarla (se esquiva con todo el aviso)
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); let x = m.x + Math.cos(ang) * DELANTE_HACHA, y = m.y + Math.sin(ang) * DELANTE_HACHA;
    if (!pasable(j.zona, x, y)) { x = m.x; y = m.y; }
    a.d.ang = ang; a.marcas.push({ f: 'disco', est: 'hacha', propio: true, x, y, r: R_HACHA, ini: 0, cae: a.aviso, fuerte: true, ang } as Marca);
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), mk = a.marcas[0]!; mk.hecho = true;
    pegaDisco(j, m, 'hachazo', mk.x, mk.y, mk.r, KH.hacha, 30);
    for (let i = 0; i < 26; i++) { const an = R() * TAU, v = entre(3, 8); j.particulas.push({ x: mk.x, y: mk.y, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(8, 20), t: 0, dur: entre(0.5, 0.9), color: i % 3 ? '#d8ecff' : '#7aa8d8', tam: 3, tipo: 'nieve', grav: 30 } as any); }
    D.efecto(j, 'onda_aterrizaje', mk.x, mk.y, 0, 1.3); j.sacudida = Math.max(j.sacudida, 0.55); D.sonar(j, 'jefe_hachazo', mk.x, mk.y, 1);
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡El hacha se clava!', 'The axe sticks!'], '#d8ecff'); },
};

// ------------------------------------------------------------------ Los que juraron: llama a uno de su guardia (nunca más de dos)
const guardia = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'escarchado' && dist(o.x, o.y, m.x, m.y) < 18).length;
const JURARON: AtaqueDef = {
  id: 'juraron', nombre: ['Los que juraron', 'Those who swore'], fases: [0, 1],
  cd: () => 13, cd0: 6,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => guardia(j, m) < 2,
  arma: (j, m, e, a) => { const q = depsJ().lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada_hielo', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), q = a.d.q as [number, number], nm = D.crear(j, 'escarchado', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D.efecto(j, surge('escarcha'), q[0] + 0.5, q[1] + 0.5, 0, 0.9); D.particulas(j, q[0] + 0.5, q[1] + 0.5, 12, 'nieve', '#e0f0ff', 1.1, 8);
  },
};

// ------------------------------------------------------------------ El hielo se quiebra: lo que está parado sobre hielo cae con él
export const QUIEBRE_AVISO = 3.0;
const QUIEBRE: AtaqueDef = {
  id: 'quiebre', nombre: ['El hielo se quiebra', 'The ice breaks'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 13 : 16), cd0: 4,
  aviso: QUIEBRE_AVISO, accion: 0.5, recupera: 2.5, vulnerable: 2.5, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_quiebre_aviso', prioridad: 5,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 12,
  arma: (j, m, e, a) => {
    const h = j.heroe;
    // la escarcha corre hasta los pies del héroe: si no está sobre hielo, se le forma una placa debajo (hay que salir patinando)
    if (!enHielo(e, h.x, h.y) && pasable(j.zona, h.x, h.y)) { congelar(j, e, { k: 'disco', x: h.x, y: h.y, r: e.fase >= 2 ? 2.8 : 2.4, t: 0.36, dur: 1e9, rmax: 3.6 }); a.d.debajo = true; }
    a.marcas.push({ f: 'disco', est: 'quiebre', propio: true, x: m.x, y: m.y, r: 14, ini: 0, cae: a.aviso, fuerte: true } as Marca);
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ();
    for (const en of D.enemigos(j)) {
      if (!enHielo(e, en.x, en.y, -0.25)) { // (en el canto mismo se salta: hay que estar adentro para caer)
      if (en === j.heroe) (e.log ??= []).push('quiebre en firme'); continue; }
      const g = D.golpe(j, m, KH.quiebre, 40); (g as any).avisado = 'quiebre'; D.danar(j, en, g); if (en === j.heroe) (e.log ??= []).push('quiebre pega');
    }
    // todas las placas se parten: esquirlas que saltan y el piso que queda limpio
    for (const hl of hielosDe(e)) if (hl.roto === undefined) {
      hl.roto = 0;
      const n = hl.k === 'disco' ? 16 : 22;
      for (let i = 0; i < n; i++) {
        let x = hl.x, y = hl.y;
        if (hl.k === 'disco') { const an = R() * TAU, rr = Math.sqrt(R()) * hl.r; x += Math.cos(an) * rr; y += Math.sin(an) * rr; }
        else { const an = (hl.a0 as number) + R() * ((hl.a1 as number) - (hl.a0 as number)), rr = R0_ALIENTO + R() * (hl.r - R0_ALIENTO); x += Math.cos(an) * rr; y += Math.sin(an) * rr; }
        j.particulas.push({ x, y, z: 2, vx: entre(-2, 2), vy: entre(-2, 2), vz: entre(10, 24), t: 0, dur: entre(0.5, 1.0), color: i % 3 ? '#e8f6ff' : '#6a9ad0', tam: 3, tipo: 'nieve', grav: 36 } as any);
      }
    }
    j.sacudida = Math.max(j.sacudida, 0.7); D.sonar(j, 'jefe_quiebre', m.x, m.y, 1);
  },
  alTerminar: (j, m) => { const D = depsJ(); D.letrero(j, m, ['¡Se arrodilla!', 'He kneels!'], '#e0f0ff'); D.sonar(j, 'jefe_arrodilla', m.x, m.y, 0.8); },
  fuga: (j, m, e, a, h) => salidaHielo(j, e, h.x, h.y),
};

// ------------------------------------------------------------------ las fases
const FASES_HJALDUR: FaseDef[] = [
  { nombre: ['El rey se levanta', 'The king rises'], entra: 1, dur: 0, banner: ['El rey se levanta', 'The king rises'] },
  { nombre: ['El invierno entra al salón', 'Winter enters the hall'], entra: 0.66, dur: 2.2, banner: ['El invierno entra al salón', 'Winter enters the hall'], sonido: 'jefe_fase_hjaldur', luz: 0.72,
    alEntrar: (j, m, e) => {
      // el salón se congela en placas grandes (nunca debajo del héroe) y desde ahora el hielo se quiebra
      for (let i = 0; i < 4; i++) placaSuelta(j, m, e, entre(2.4, 3.2), e.pozo, 2.5, 9);
      e.d.escarchaCd = 9; depsJ().particulas(j, m.x, m.y, 24, 'nieve', '#e0f0ff', 1.8, 30);
    } },
  { nombre: ['Ya no tiene frío', 'He no longer feels cold'], entra: 0.33, dur: 2.4, banner: ['Ya no tiene frío', 'He no longer feels cold'], sonido: 'jefe_fase_hjaldur', luz: 0.55,
    alEntrar: (j, m, e) => {
      m.vel *= 1.12; e.d.crece = true; e.d.escarchaCd = 4;
      for (let i = 0; i < 2; i++) placaSuelta(j, m, e, entre(2.2, 2.8), [j.heroe.x, j.heroe.y], 3.5, 8);
      depsJ().particulas(j, m.x, m.y, 30, 'nieve', '#ffffff', 2, 40);
    } },
];
/** Cada cuadro: el héroe que resbala, el hielo que se forma, se derrite, crece (fase 3) y vuelve (la escarcha, fases 2 y 3). */
function pasoHjaldur(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const hs = hielosDe(e);
  for (const hl of hs) {
    hl.t += dt; if (hl.roto !== undefined) hl.roto += dt;
    if (e.d.crece && hl.roto === undefined && hl.r < hl.rmax && hl.t > 0.35) hl.r = Math.min(hl.rmax, hl.r + 0.12 * dt);
  }
  e.d.hielos = hs.filter((hl) => (hl.roto === undefined || hl.roto < 0.7) && hl.t < hl.dur + 1);
  resbalar(j, e, dt);
  // la escarcha que vuelve: desde la fase 2, una placa nueva cada 9 s (cada 6 en la fase 3) a unas casillas del héroe, nunca debajo
  if (e.fase >= 1 && !e.trans && !(e.at && e.at.def.id === 'quiebre')) {
    e.d.escarchaCd = (e.d.escarchaCd ?? 9) - dt;
    if (e.d.escarchaCd <= 0) { e.d.escarchaCd = e.fase >= 2 ? 6 : 9; placaSuelta(j, m, e, entre(2.0, 2.6), [j.heroe.x, j.heroe.y], 3.2, 7); }
  }
}
/** Lo de la escena cuando el héroe muere o el jefe se va: sin hielo. */
export function limpiarHielo(e: Estado) { e.d.hielos = []; e.d.res = undefined; }

KITS.rey_escarcha = {
  // (jefes flojo, 18 dic) el aguante: como el manto de brasa de la Abadesa, si recibe más de `TOPE_JEFE` de su vida en un segundo se cubre
  // 1,5 s y lo que pasa de ahí cuenta a la mitad (se ve y se dice). Sin esto la clase más rápida lo derretía en un tercio de lo que
  // tardaban las lentas. `__topeJefesViejo` lo apaga.
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.hjaldur; },
  manto: { nombre: ['¡Escarcha que cubre!', 'Covering frost!'], col: ['#ffffff', '#a8d8ff', '#4a7ab8'], aro: ['#a8d8ff', '#ffffff'], luz: [150, 200, 255], part: '#cfe8ff', tipo: 'nieve' },
  id: 'rey_escarcha', bandera: '__hjaldurViejo', vidaK: 2.0, escolta: false, hueco: 1.2, fases: FASES_HJALDUR, ataques: [ALIENTO, HACHAZO, JURARON, QUIEBRE], paso: pasoHjaldur,
  // (jefes flojo, 18 dic: el cambio de fase echaba las brasas naranjas de siempre sobre un rey de hielo; ahora escarcha y cristales
  //  azules y blancos con el campo `trans` del molde. `__hjaldurTransVieja` vuelve a las brasas)
  get trans() { return (globalThis as any).__hjaldurTransVieja ? undefined : { colores: ['#e8f6ff', '#a8d8ff', '#6aa8e8', '#ffffff'], tipo: 'chispa', msg: '#a8d8ff' }; },
};
