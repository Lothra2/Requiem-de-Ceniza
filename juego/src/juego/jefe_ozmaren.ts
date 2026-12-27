// Ozmaren, la Sed que Arde (acto 5, a5_santuario2, el Corazón de la Brasa), con pelea propia sobre el molde de `jefes.ts` (rama
// b3d-jefe5, 18 dic 2026). Canon: es la primera brasa, la sed del dios que cayó hace mil inviernos; los primeros hermanos de Santa Oria
// la partieron en cinco sellos y el héroe (la llave) los fue soltando. Vesperio murió en la Fragua; acá queda ella, entera otra vez, y lo
// llama («Llevas mi ceniza en la piel. Ven, vuelve a mí»). Al morir viene la revelación y la elección (main.ts): eso no se toca.
// Su pelea es de SED: la tierra del Corazón bebe al que se queda quieto. Donde el héroe se planta, el piso se calienta y, si no se va a
// tiempo, revienta en una columna de fuego y deja un rescoldo que sigue quemando. No es esconderse (Khamer-Ul), ni cortar un canto (la
// Abadesa), ni caminar contra un tirón (la Madre), ni salir patinando del hielo (Hjaldur): es no quedarse, y cada sitio donde uno se
// quedó queda marcado. En la fase 3 los rescoldos ya no se apagan y la sala se llena de los sitios donde uno se quedó, hasta que la Sed
// los bebe todos de una vez.
// `__ozmarenViejo` lo devuelve a las maniobras de siempre (aliento, pecho abierto y carceleros; `__jefesViejos` apaga todos los kits).
// Nada se guarda en la partida.
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, surge, angDif, enSector, type AtaqueDef, type FaseDef, type Estado, type Marca } from './jefes';

const G = globalThis as any;
/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KO: Record<string, number> = { bebe: 1.0, aliento: 0.3, martillo: 1.9, grieta: 0.75, sed: 2.75, rescoldo: 0.07 };
/** Lo que tarda el piso en reventar bajo el que se queda (segundos por fase) y cuánto hay que irse para que deje de calentarse. */
export const LLENA = [7, 5.5, 4.5];
export const R_BEBE = 1.5, SALIR = 1.7;
/** El aliento de la Herida: radio y medio ancho del cono, y cuánto gira por segundo detrás del héroe (por fase). */
export const R_ALIENTO = 6.4, ANCHO_ALIENTO = 0.42, GIRO = [0.75, 0.85, 1.2];
/** El martillo: cuánto delante de él cae, su radio y el largo y ancho de cada grieta. */
const DELANTE_MART = 1.4, R_MART = 2.3, L_GRIETA = 5.2, W_GRIETA = 0.5, GRIETA_T = 0.5;
export const SED_AVISO = 3.2, R_BOCA = 3.0, R_VENA = 1.45;

// ------------------------------------------------------------------ la tierra que bebe
export interface Calor { ax: number; ay: number; c: number; t: number }
export interface Rescoldo { x: number; y: number; r: number; t: number; dur: number; prox: number }
export const calorDe = (e: Estado): Calor | null => (e.d.calor as Calor | undefined) ?? null;
export const rescoldosDe = (e: Estado): Rescoldo[] => ((e.d.rescoldos ??= []) as Rescoldo[]);
/** ¿Corre la sed del piso ahora? (no en las transiciones ni mientras la Sed bebe, ni con el héroe lejos de él) */
function bebeAhora(j: Juego, m: Monstruo, e: Estado) {
  if (e.trans || j.heroe.muerto) return false;
  if (e.at && e.at.def.id === 'sed' && (e.at.fase === 'aviso' || e.at.fase === 'accion')) return false;
  return dist(m.x, m.y, j.heroe.x, j.heroe.y) < 15;
}
function rescoldo(j: Juego, e: Estado, x: number, y: number) {
  const rs = rescoldosDe(e);
  rs.push({ x, y, r: 1.15, t: 0, dur: e.fase >= 2 ? 1e9 : e.fase === 1 ? 12 : 8, prox: 0.6 });
  while (rs.length > 14) rs.shift();
}
/** Cada cuadro: el piso bajo el héroe se calienta si no se va (1,7 casillas o más) y revienta al llenarse; los rescoldos queman. */
function pasoOzmaren(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const D = depsJ(), h = j.heroe;
  // los rescoldos: queman al que los pisa cada medio segundo (poco) y se apagan (en la fase 3 esperan a la Sed)
  const rs = rescoldosDe(e);
  for (const r of rs) {
    r.t += dt; r.prox -= dt;
    if (r.prox <= 0 && r.t < r.dur) { r.prox = 0.5; pegaDisco(j, m, 'rescoldo', r.x, r.y, r.r, KO.rescoldo); if (R() < 0.5) D.particulas(j, r.x + entre(-0.6, 0.6), r.y + entre(-0.6, 0.6), 1, 'brasa', '#ff5a3a', 0.7, 6); }
  }
  e.d.rescoldos = rs.filter((r) => r.t < r.dur + 0.6);
  if (G.__sedQuieta) return; // (pruebas: sin la tierra que bebe)
  let k = e.d.calor as Calor | undefined;
  if (!k) k = e.d.calor = { ax: h.x, ay: h.y, c: 0, t: 0 } as Calor;
  if (!bebeAhora(j, m, e)) { k.c = Math.max(0, k.c - dt * 0.8); k.ax = h.x; k.ay = h.y; return; }
  if (dist(h.x, h.y, k.ax, k.ay) > SALIR) {
    // se fue: el calor se corre adonde está y baja mucho (hay que irse de verdad, no bailar en el sitio)
    k.ax = h.x; k.ay = h.y; k.c = Math.max(0, k.c - 0.6); k.t = 0;
    return;
  }
  k.t += dt; k.c += dt / (LLENA[Math.min(e.fase, LLENA.length - 1)]!);
  if (!e.d.avisoBebe && k.c > 0.45) { e.d.avisoBebe = true; D.letrero(j, h, ['La tierra bebe', 'The ground drinks'], '#ff8a60'); }
  if (k.c >= 1) {
    // revienta: una columna de fuego donde se quedó y el rescoldo que queda
    pegaDisco(j, m, 'bebe', k.ax, k.ay, R_BEBE, KO.bebe);
    D.efecto(j, 'pilar_infernal', k.ax, k.ay, 0, 0.75); D.efecto(j, 'explosion_fuego', k.ax, k.ay, 0, 0.9);
    for (let i = 0; i < 26; i++) { const an = R() * TAU, v = entre(1, 4); j.particulas.push({ x: k.ax, y: k.ay, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(14, 34), t: 0, dur: entre(0.6, 1.1), color: i % 3 ? '#ff4a2a' : '#fff0c0', tam: 3, tipo: 'brasa', grav: 18 } as any); }
    D.sonar(j, 'jefe_bebe', k.ax, k.ay, 0.9); j.sacudida = Math.max(j.sacudida, 0.35);
    rescoldo(j, e, k.ax, k.ay);
    (e.log ??= []).push('bebe');
    k.c = 0; k.t = 0;
  }
}

// ------------------------------------------------------------------ El aliento de la Herida: un chorro que gira detrás del héroe
const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);
const ALIENTO: AtaqueDef = {
  id: 'aliento', nombre: ['El aliento de la Herida', 'Breath of the Wound'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5, 6.5) : entre(6.5, 8)), cd0: 2.5,
  aviso: 1.0, accion: 1.3, recupera: 0.6, vulnerable: 0.6, vulK: 1.25, anim: 'especial', sonidoAviso: 'jefe_aliento_oz_aviso', prioridad: 3,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 1.4 && d < R_ALIENTO + 0.5 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); a.d.ang = ang; a.accion = e.fase >= 2 ? 1.6 : 1.3;
    a.marcas.push({ f: 'sector', est: 'aliento_oz', propio: true, x: m.x, y: m.y, r: R_ALIENTO, r0: 0.8, a0: ang - ANCHO_ALIENTO, a1: ang + ANCHO_ALIENTO, ini: 0, cae: a.aviso } as Marca);
  },
  avisa: (j, m, e, a) => {
    // sigue al héroe la primera mitad y se clava: después el chorro sale de ahí y gira detrás de él, más lento que el que corre
    if (a.t > 0.5) { a.d.clavado = true; return; }
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x), mk = a.marcas[0]!; a.d.ang = ang; mk.x = m.x; mk.y = m.y; mk.a0 = ang - ANCHO_ALIENTO; mk.a1 = ang + ANCHO_ALIENTO;
  },
  alEmpezar: (j, m, e, a) => { a.d.tick = 0; depsJ().sonar(j, 'jefe_aliento_oz', m.x, m.y, 0.9); j.sacudida = Math.max(j.sacudida, 0.2); },
  enAccion: (j, m, e, a, dt) => {
    const D = depsJ(), mk = a.marcas[0]!, giro = GIRO[Math.min(e.fase, 2)]!;
    // gira hacia el héroe a su paso (el que corre de costado le gana)
    const quiere = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x), da = angDif(quiere, a.d.ang as number);
    a.d.ang = (a.d.ang as number) + Math.sign(da) * Math.min(Math.abs(da), giro * dt);
    mk.a0 = (a.d.ang as number) - ANCHO_ALIENTO; mk.a1 = (a.d.ang as number) + ANCHO_ALIENTO; mk.x = m.x; mk.y = m.y;
    a.d.tick = (a.d.tick as number) - dt;
    if ((a.d.tick as number) <= 0) {
      a.d.tick = 0.25;
      for (const en of D.enemigos(j)) {
        const d = dist(en.x, en.y, m.x, m.y); if (d < 0.3 || !enSector(en.x, en.y, m.x, m.y, R_ALIENTO + en.radio * 0.4, (mk.a0 as number) - 0.04, (mk.a1 as number) + 0.04)) continue;
        const g = D.golpe(j, m, KO.aliento, 0); (g as any).avisado = 'aliento'; D.danar(j, en, g);
      }
    }
    // el fuego que sale: lenguas que corren por el cono
    for (let i = 0; i < 5; i++) { const an = (mk.a0 as number) + R() * ((mk.a1 as number) - (mk.a0 as number)), v = entre(7, 12); j.particulas.push({ x: m.x + Math.cos(an) * 0.8, y: m.y + Math.sin(an) * 0.8, z: 26, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(-8, 2), t: 0, dur: entre(0.4, 0.6), color: i % 3 ? '#ff4a2a' : '#ffe0a0', tam: 3, tipo: 'brasa', grav: 4 } as any); }
  },
  fuga: (j, m, e, a, h) => {
    const mk = a.marcas[0]; if (!mk) return null;
    if (!enSector(h.x, h.y, mk.x, mk.y, mk.r + 0.8, (mk.a0 as number) - 0.25, (mk.a1 as number) + 0.25)) return null;
    // de costado y rodeándolo (el chorro gira más lento que el que corre en círculo cerca de él)
    const ah = Math.atan2(h.y - mk.y, h.x - mk.x), c = ((mk.a0 as number) + (mk.a1 as number)) / 2, lado = angDif(ah, c) >= 0 ? 1 : -1, d = Math.max(2.2, Math.min(4, dist(h.x, h.y, mk.x, mk.y)));
    const an = ah + lado * 1.1; return [mk.x + Math.cos(an) * d, mk.y + Math.sin(an) * d];
  },
};

// ------------------------------------------------------------------ El martillo de la fragua: el puño cae y la roca se raja
/** ¿El punto está sobre la grieta (la línea de la marca)? */
export function enGrieta(mk: Marca, x: number, y: number, margen = 0): boolean {
  const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), dx = x - mk.x, dy = y - mk.y, s = dx * ux + dy * uy, q = -dx * uy + dy * ux;
  return s > R_MART * 0.55 && s < mk.r + margen && Math.abs(q) < (mk.w as number) + margen;
}
const MARTILLO: AtaqueDef = {
  id: 'martillo', nombre: ['El martillo de la fragua', 'Hammer of the forge'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5.5, 7) : entre(6.5, 8.5)), cd0: 3,
  aviso: 1.15, accion: GRIETA_T + 0.15, recupera: 1.2, vulnerable: 1.2, vulK: 1.4, anim: 'atacar', sonidoAviso: 'jefe_martillo_aviso', prioridad: 4,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 3.4 + m.radio,
  arma: (j, m, e, a) => {
    // no sigue: cae donde apuntó al alzar el puño; las grietas corren del golpe hacia adelante y a los lados
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x); let x = m.x + Math.cos(ang) * DELANTE_MART, y = m.y + Math.sin(ang) * DELANTE_MART;
    if (!pasable(j.zona, x, y)) { x = m.x; y = m.y; }
    a.d.ang = ang;
    a.marcas.push({ f: 'disco', est: 'martillo', propio: true, x, y, r: R_MART, ini: 0, cae: a.aviso, fuerte: true, ang } as Marca);
    const n = e.fase >= 2 ? 5 : 3, paso = e.fase >= 2 ? 0.62 : 0.78;
    for (let i = 0; i < n; i++) a.marcas.push({ f: 'linea', est: 'grieta', propio: true, x, y, r: L_GRIETA, w: W_GRIETA, ang: ang + (i - (n - 1) / 2) * paso, ini: a.aviso, cae: a.aviso + GRIETA_T } as Marca);
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), mk = a.marcas[0]!; mk.hecho = true;
    pegaDisco(j, m, 'martillo', mk.x, mk.y, mk.r, KO.martillo, 30);
    // (jefes flojo, 18 dic: el polvo pardo y la onda grande tapaban las grietas que vienen medio segundo después; ahora menos polvo, más
    //  brasa y la onda más chica. `__grietasViejas` lo de antes)
    const viejo = (globalThis as any).__grietasViejas;
    for (let i = 0; i < (viejo ? 24 : 12); i++) { const an = R() * TAU, v = entre(3, 8); j.particulas.push({ x: mk.x, y: mk.y, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(8, 22), t: 0, dur: entre(0.5, 0.9), color: (viejo ? i % 3 : i % 4 === 0) ? '#3a2a24' : '#ff6a30', tam: 3, tipo: 'brasa', grav: 30 } as any); }
    D.efecto(j, 'onda_aterrizaje', mk.x, mk.y, 0, viejo ? 1.3 : 0.85); j.sacudida = Math.max(j.sacudida, 0.55); D.sonar(j, 'jefe_martillo', mk.x, mk.y, 1);
  },
  enAccion: (j, m, e, a) => {
    if (a.d.grietas || a.t < GRIETA_T) return;
    a.d.grietas = true; const D = depsJ();
    for (const mk of a.marcas) if (mk.est === 'grieta') {
      mk.hecho = true;
      for (const en of D.enemigos(j)) if (enGrieta(mk, en.x, en.y, en.radio * 0.4)) { const g = D.golpe(j, m, KO.grieta, 0); (g as any).avisado = 'grieta'; D.danar(j, en, g); }
      for (let s = R_MART * 0.6; s < mk.r; s += 0.6) { const x = mk.x + Math.cos(mk.ang as number) * s, y = mk.y + Math.sin(mk.ang as number) * s; D.particulas(j, x, y, 2, 'brasa', '#ff5030', 1.2, 10); }
    }
    D.sonar(j, 'jefe_grieta', m.x, m.y, 0.8); j.sacudida = Math.max(j.sacudida, 0.3);
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡El puño queda en la roca!', 'The fist sticks in the rock!'], '#ffc890'); },
  fuga: (j, m, e, a, h) => {
    const mk = a.marcas[0]; if (!mk) return null;
    if (!mk.hecho && dist(h.x, h.y, mk.x, mk.y) < mk.r + 0.5) {
      // de costado al golpe: las grietas corren hacia adelante y en abanico (nunca a 90°), y por detrás está él
      const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), q = -(h.x - mk.x) * uy + (h.y - mk.y) * ux, s = q >= 0 ? 1 : -1, r = mk.r + 1.3;
      for (const sg of [s, -s]) { const x = mk.x - uy * sg * r, y = mk.y + ux * sg * r; if (pasable(j.zona, x, y)) return [x, y]; }
      const an2 = Math.atan2(h.y - mk.y, h.x - mk.x); return [mk.x + Math.cos(an2) * (mk.r + 1.4), mk.y + Math.sin(an2) * (mk.r + 1.4)];
    }
    if (!a.d.grietas) for (const g of a.marcas) if (g.est === 'grieta' && enGrieta(g, h.x, h.y, 0.4)) {
      const ux = Math.cos(g.ang as number), uy = Math.sin(g.ang as number), q = -(h.x - g.x) * uy + (h.y - g.y) * ux, s = q >= 0 ? 1 : -1;
      return [h.x - uy * s * 1.3, h.y + ux * s * 1.3];
    }
    return null;
  },
};

// ------------------------------------------------------------------ Los carceleros: llama a uno de los que guardaban los sellos (nunca más de dos)
const carceleros = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'carcelero' && dist(o.x, o.y, m.x, m.y) < 18).length;
const CARCELEROS: AtaqueDef = {
  id: 'carceleros', nombre: ['Los carceleros', 'The jailers'], fases: [0, 1],
  cd: () => 13, cd0: 6,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => carceleros(j, m) < 2,
  arma: (j, m, e, a) => { const q = depsJ().lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada_herida', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), q = a.d.q as [number, number], nm = D.crear(j, 'carcelero', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D.efecto(j, surge('brasa'), q[0] + 0.5, q[1] + 0.5, 0, 0.9); D.particulas(j, q[0] + 0.5, q[1] + 0.5, 12, 'brasa', '#ff3a4a', 1.1, 8);
  },
};

// ------------------------------------------------------------------ La Sed: bebe todo lo que la tierra juntó
/** ¿Ese punto quema cuando la Sed bebe? (la boca alrededor de él, cada rescoldo y cada vena que se abre) */
export function quemaSed(a: { marcas: Marca[] }, x: number, y: number, margen = 0): boolean {
  for (const mk of a.marcas) if (!mk.hecho && (mk.est === 'boca' || mk.est === 'vena') && dist(x, y, mk.x, mk.y) < mk.r + margen) return true;
  return false;
}
/** El sitio a salvo más cercano mientras la Sed bebe (para el que esquiva en el simulador y las flechas del aviso). */
export function salidaSed(j: Juego, a: { marcas: Marca[] }, x: number, y: number): [number, number] | null {
  if (!quemaSed(a, x, y, 0.15)) return null;
  for (let r = 0.6; r <= 9; r += 0.4) for (let i = 0; i < 24; i++) {
    const an = (i / 24) * TAU + r * 0.41, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r;
    if (pasable(j.zona, px, py) && !quemaSed(a, px, py, 0.55) && lineaLibre(j.zona, x, y, px, py)) return [px, py];
  }
  return null;
}
const SED: AtaqueDef = {
  id: 'sed', nombre: ['La Sed', 'The Thirst'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 12 : 15), cd0: 4,
  aviso: SED_AVISO, accion: 0.5, recupera: 2.5, vulnerable: 2.5, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_sed_aviso', prioridad: 5,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 13,
  arma: (j, m, e, a) => {
    const h = j.heroe;
    // la boca alrededor de él, cada rescoldo que quedó y unas venas nuevas que se abren cerca del héroe (nunca debajo: hay sitio entre ellas)
    a.marcas.push({ f: 'disco', est: 'boca', propio: true, x: m.x, y: m.y, r: R_BOCA, ini: 0, cae: a.aviso, fuerte: true } as Marca);
    for (const r of rescoldosDe(e)) if (r.t < r.dur) a.marcas.push({ f: 'disco', est: 'vena', propio: true, x: r.x, y: r.y, r: R_VENA, ini: 0, cae: a.aviso, fuerte: true } as Marca);
    const n = e.fase >= 2 ? 4 : 3;
    for (let i = 0, t = 0; i < n && t < 80; t++) {
      const an = R() * TAU, rr = entre(2.3, 4.4), x = h.x + Math.cos(an) * rr, y = h.y + Math.sin(an) * rr;
      if (!pasable(j.zona, x, y) || dist(x, y, h.x, h.y) < R_VENA + 0.9 || a.marcas.some((q) => q.est === 'vena' && dist(q.x, q.y, x, y) < R_VENA * 1.6) || dist(x, y, m.x, m.y) < R_BOCA + 0.6) continue;
      a.marcas.push({ f: 'disco', est: 'vena', propio: true, x, y, r: R_VENA, ini: 0.2 + i * 0.15, cae: a.aviso, fuerte: true, nueva: true } as Marca & { nueva: boolean }); i++;
    }
    a.d.rx = m.x; a.d.ry = m.y;
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ();
    for (const en of D.enemigos(j)) {
      if (!quemaSed(a, en.x, en.y, en.radio * 0.4)) { if (en === j.heroe) (e.log ??= []).push('sed a salvo'); continue; }
      const g = D.golpe(j, m, KO.sed, 40); (g as any).avisado = 'sed'; D.danar(j, en, g); if (en === j.heroe) (e.log ??= []).push('sed pega');
    }
    for (const mk of a.marcas) {
      mk.hecho = true;
      D.efecto(j, mk.est === 'boca' ? 'pilar_infernal' : (globalThis as any).__fxMundoViejos ? 'explosion_fuego' : 'surge_brasa', mk.x, mk.y, 0, mk.est === 'boca' ? 1.3 : 0.85);
      const n = mk.est === 'boca' ? 40 : 14;
      for (let i = 0; i < n; i++) { const an = R() * TAU, rr = Math.sqrt(R()) * mk.r, v = entre(1, 3); j.particulas.push({ x: mk.x + Math.cos(an) * rr, y: mk.y + Math.sin(an) * rr, z: 2, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(16, 36), t: 0, dur: entre(0.6, 1.1), color: i % 3 ? '#ff3a3a' : '#fff0c0', tam: 3, tipo: 'brasa', grav: 16 } as any); }
    }
    // los rescoldos se los bebe: el piso queda limpio
    e.d.rescoldos = [];
    j.sacudida = Math.max(j.sacudida, 0.75); D.sonar(j, 'jefe_sed', m.x, m.y, 1);
  },
  alTerminar: (j, m) => { const D = depsJ(); D.letrero(j, m, ['¡La sed lo quema!', 'The thirst burns it!'], '#fff0c0'); D.sonar(j, 'jefe_sed_quema', m.x, m.y, 0.8); },
  fuga: (j, m, e, a, h) => salidaSed(j, a, h.x, h.y),
};

// ------------------------------------------------------------------ las fases
const FASES_OZMAREN: FaseDef[] = [
  { nombre: ['La Sed que Arde', 'The Burning Thirst'], entra: 1, dur: 0, banner: ['La Sed que Arde', 'The Burning Thirst'] },
  { nombre: ['La Herida se abre', 'The Wound opens'], entra: 0.66, dur: 2.2, banner: ['La Herida se abre', 'The Wound opens'], sonido: 'jefe_fase_ozmaren', luz: 0.72,
    alEntrar: (j, m, e) => { depsJ().particulas(j, e.pozo[0], e.pozo[1], 30, 'brasa', '#ff3a4a', 1.8, 10); } },
  { nombre: ['El corazón al blanco', 'The heart turns white'], entra: 0.33, dur: 2.4, banner: ['El corazón al blanco', 'The heart turns white'], sonido: 'jefe_fase_ozmaren', luz: 0.55,
    alEntrar: (j, m, e) => {
      m.vel *= 1.12; e.d.blanco = true;
      // desde ahora los rescoldos ya no se apagan: esperan a la Sed
      for (const r of rescoldosDe(e)) r.dur = 1e9;
      depsJ().particulas(j, m.x, m.y, 30, 'brasa', '#fff0c8', 2, 40);
    } },
];
/** Solo para el simulador (t3500): el que esquiva se va antes de que el piso reviente, y no se para sobre un rescoldo. */
function metaOzmaren(j: Juego, m: Monstruo, e: Estado, h: Ent): [number, number] | null {
  const k = calorDe(e), rs = rescoldosDe(e), sobre = rs.some((r) => r.t < r.dur && dist(r.x, r.y, h.x, h.y) < r.r + 0.3);
  if (!sobre && !(k && k.c > 0.55)) return null;
  // un paso de unas 2,5 casillas a piso sin rescoldo y lejos de donde se estaba calentando, a la misma distancia de él si se puede
  // (el que pega de cerca sigue cerca)
  const dm = Math.max(1.8, Math.min(6.5, dist(h.x, h.y, m.x, m.y)));
  let mejor: [number, number] | null = null, nota = -1e9;
  for (let i = 0; i < 16; i++) {
    const an = (i / 16) * TAU, rr = 2.5, x = h.x + Math.cos(an) * rr, y = h.y + Math.sin(an) * rr;
    if (!pasable(j.zona, x, y) || !lineaLibre(j.zona, h.x, h.y, x, y) || rs.some((r) => dist(r.x, r.y, x, y) < r.r + 0.6)) continue;
    if (k && dist(x, y, k.ax, k.ay) < SALIR + 0.4) continue;
    const n = -Math.abs(dist(x, y, m.x, m.y) - dm) - (dist(x, y, m.x, m.y) < 1.2 ? 3 : 0);
    if (n > nota) { nota = n; mejor = [x, y]; }
  }
  return mejor;
}

KITS.senor_demonio = {
  // (jefes flojo, 18 dic) el aguante: como el manto de brasa de la Abadesa, si recibe más de `TOPE_JEFE` de su vida en un segundo se cubre
  // 1,5 s y lo que pasa de ahí cuenta a la mitad (se ve y se dice). Sin esto la clase más rápida lo derretía en un tercio de lo que
  // tardaban las lentas. `__topeJefesViejo` lo apaga.
// (jefes flojo, 18 dic) su resistencia a la sombra baja de 50 a 0 mientras pelea con el kit, como el fuego de 75 a 35: con 50 la pica
  // del nigromante pegaba a la mitad y tardaba tres veces lo del templario. `__resOzmarenVieja` lo de antes.
  get resTope() { return (globalThis as any).__resOzmarenVieja ? undefined : { sombra: 0 }; },
    // (lo que pasa de su aguante vale 0,15, no 0,3: con 0,3 el berserker seguía a la mitad del tiempo de la clase más lenta)
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.ozmaren; },
  manto: { nombre: ['¡La Sed lo cubre!', 'The Thirst shields him!'], col: ['#fff0c8', '#ff4a3a', '#8a0c16'], aro: ['#ff4a5a', '#ffd0c0'], luz: [255, 60, 60], part: '#ff3a3a', k: 0.15 },
  id: 'senor_demonio', bandera: '__ozmarenViejo', vidaK: 1.9, resFuego: 35, escolta: false, hueco: 1.2, pozo: 'herida',
  fases: FASES_OZMAREN, ataques: [ALIENTO, MARTILLO, CARCELEROS, SED], paso: pasoOzmaren, meta: metaOzmaren,
  trans: { colores: ['#ff2a3a', '#fff0c8', '#ff6a4a'], msg: '#ff6a70' },
};
