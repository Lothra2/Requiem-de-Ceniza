// Aun-Saar, el Dios Sediento (acto 7, a7_trono, el Trono Sediento), con pelea propia sobre el molde de `jefes.ts` (rama b3d-jefe67, 18 dic
// 2026). Es el jefe final. Canon: arriba está él, sediento desde antes del agua (sed, nunca hambre), sentado en un trono de oro; su sed cae
// como brasas; el héroe lleva una astilla suya en la Marca y él lo quiere («Tengo sed desde antes de que existiera el agua. Ven. Tú eres lo
// que me falta»). En los actos 6 y 7 la voz de la Marca cambió de dueño, y por primera vez en mil inviernos dijo una palabra: tu nombre.
// Al morir viene «La Corona tibia» (la película del acto 7, main.ts) y la Corona rueda hasta los pies del héroe: eso no se toca.
// Su pelea es de SED: lo que te sangra lo junta en su copa. Cada golpe que recibes sube a la copa de oro que lleva sobre la cabeza, y cuando
// rebosa la bebe: se cura y queda saciado (más rápido, más seguido). No se le niega con pociones (la copa se llena igual): se le niega
// esquivando, y se le vacía pegándole cuando queda abierto después de un golpe grande (lo que le pegas de rodillas le derrama la copa). En
// la fase 3 te llama por tu nombre y la Marca sangra sola hacia su copa: hay que derramársela más seguido. Lo que pega (los halos que
// salen y vuelven, el dedo de oro, la Escalera que cae) es lo que la llena; lo central es no darle de beber.
// No es esconderse (Khamer-Ul), cortar un canto (la Abadesa), anillos ni tirón (la Madre), el piso que resbala (Hjaldur), la tierra que
// bebe al que se queda (Ozmaren) ni el aire bajo las campanas (la Campana): es su sed, y tu sangre es lo que la calma.
// `__aunSaarViejo` lo devuelve a las maniobras de siempre (`__jefesViejos` apaga todos los kits). Nada se guarda en la partida.
import type { Juego, Monstruo, Ent, Golpe } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, surge, type AtaqueDef, type FaseDef, type Estado, type Marca } from './jefes';

const G = globalThis as any;
/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KA: Record<string, number> = { halo: 0.85, dedo: 1.9, losa: 2.0 };
/** Cuánto de la vida del héroe tiene que recibir para que la copa rebose (por fase), lo que la derrama cada punto de vida que le quitas de
 *  rodillas (veces la fracción de su vida), lo que sangra sola la Marca por segundo en la fase 3 y lo que lo cura beberla (por fase). */
export const CAPA = [1.1, 0.95, 0.8], VUELCA = 20, SANGRA = 0.012, CURA = [0.03, 0.035, 0.04], SACIADO = 9;
/** Los halos: a cuánto salen y vuelven, cuánto esperan en la punta, su radio y hasta dónde llegan. */
export const VO = 7.5, VV = 9.5, PAUSA = 0.25, R_HALO = 0.7, L_HALO = 8.5;
/** El dedo de oro y las losas de la Escalera. */
export const R_DEDO = 1.9, R_LOSA = 0.95, R_ESPIRAL = 4.6, CAE_LOSAS = 1.1;

// ------------------------------------------------------------------ la copa
export const copaDe = (e: Estado): number => (e.d.copa as number | undefined) ?? 0;
export const saciado = (e: Estado): number => (e.d.saciado as number | undefined) ?? 0;
/** Lo que recibe el héroe sube a la copa (y se ve: la sangre vuela de él a la copa del dios). */
function heridoAun(j: Juego, m: Monstruo, e: Estado, g: Golpe, total: number) {
  if (e.trans || G.__copaQuieta) return;
  const h = j.heroe, sube = total / h.vidaMax / CAPA[Math.min(e.fase, 2)]!;
  e.d.copa = Math.min(1.05, copaDe(e) + sube);
  // (24 dic 2026: sube a la copa donde esté; el cuerpo vivo la lleva en una mano y deja anotado el sitio en `copaEn`)
  const cp = (m as any).copaEn as [number, number, number] | undefined, n = Math.min(cp ? 14 : 8, 2 + Math.round(sube * (cp ? 60 : 30))), dx = (cp ? cp[0] : m.x) - h.x, dy = (cp ? cp[1] : m.y) - h.y, vz0 = cp ? (cp[2] - 30 + 0.5 * 120 * 0.55 * 0.55) / 0.55 : 0;
  for (let i = 0; i < n; i++) j.particulas.push({ x: h.x + entre(-0.2, 0.2), y: h.y + entre(-0.2, 0.2), z: 30, vx: dx / 0.55 + entre(-0.6, 0.6), vy: dy / 0.55 + entre(-0.6, 0.6), vz: cp ? vz0 + entre(-12, 12) : entre(110, 150), t: 0, dur: 0.55, color: i % 3 ? '#c8101a' : '#ff4a3a', tam: 3, tipo: 'chispa', grav: 120 } as any);
  void g;
}
/** Lo que le pegas de rodillas (abierto después de un golpe grande) le derrama la copa. */
function recibeAun(j: Juego, m: Monstruo, e: Estado, vale: number) {
  if (e.vul <= 0 || copaDe(e) <= 0 || G.__copaQuieta) return;
  const antes = copaDe(e); e.d.copa = Math.max(0, antes - (vale / m.vidaMax) * VUELCA);
  const D = depsJ();
  if (j.t - ((e.d.gota as number) ?? -9) > 0.12) { e.d.gota = j.t; const cp = (m as any).copaEn as [number, number, number] | undefined; for (let i = 0; i < 5; i++) j.particulas.push({ x: (cp ? cp[0] : m.x) + entre(-0.3, 0.3), y: (cp ? cp[1] : m.y) + entre(-0.3, 0.3), z: cp ? cp[2] : 120, vx: entre(-1.5, 1.5), vy: entre(-1.5, 1.5), vz: entre(0, 20), t: 0, dur: entre(0.6, 0.9), color: i % 2 ? '#c8101a' : '#ffd060', tam: 3, tipo: 'chispa', grav: 160 } as any); }
  if (antes > 0.25 && copaDe(e) <= 0.02 && !e.d.dijoVacia) { e.d.dijoVacia = true; D.letrero(j, m, ['¡Se le derrama la copa!', 'His cup spills!'], '#ffd890'); D.sonar(j, 'jefe_copa_vuelca', m.x, m.y, 0.8); }
  if (copaDe(e) > 0.3) e.d.dijoVacia = false;
}
function pasoAun(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const D = depsJ();
  // saciado: va más rápido y sus ataques vuelven antes
  if (saciado(e) > 0) {
    e.d.saciado = saciado(e) - dt;
    for (const id of Object.keys(e.cd)) if (e.cd[id]! < 1e8) e.cd[id] = Math.max(0, e.cd[id]! - dt * 0.45);
    e.hueco -= dt * 0.45;
    if (R() < dt * 14) D.particulas(j, m.x + entre(-1, 1), m.y + entre(-1, 1), 1, 'chispa', R() < 0.5 ? '#ffd860' : '#fff6d8', 0.9, 60);
    if (saciado(e) <= 0) { m.vel /= 1.2; e.d.saciado = 0; D.letrero(j, m, ['La sed vuelve', 'The thirst returns'], '#d8b070'); }
  }
  // en la fase 3 la Marca sangra sola hacia la copa (te llamó por tu nombre)
  if (e.fase >= 2 && !e.trans && !G.__copaQuieta && !(e.at && e.at.def.id === 'trago')) e.d.copa = Math.min(1.05, copaDe(e) + dt * SANGRA);
}

const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);

// ------------------------------------------------------------------ El trago: la copa rebosa y la bebe
const TRAGO: AtaqueDef = {
  id: 'trago', nombre: ['El trago', 'The draught'], fases: [0, 1, 2],
  cd: () => 0, cd0: 0,
  aviso: 2.0, accion: 0.6, recupera: 0.6, anim: 'especial', sonidoAviso: 'jefe_trago_aviso', prioridad: 9,
  cuando: (j, m, e) => copaDe(e) >= 1 && !G.__copaQuieta,
  arma: (j, m, e, a) => { a.marcas.push({ f: 'disco', est: 'trago', propio: true, x: m.x, y: m.y, r: 2.2, ini: 0, cae: a.aviso } as Marca); depsJ().letrero(j, m, ['La copa rebosa', 'The cup overflows'], '#ffd060'); },
  alEmpezar: (j, m, e) => {
    const D = depsJ(), cura = CURA[Math.min(e.fase, 2)]!;
    m.vida = Math.min(m.vidaMax, m.vida + m.vidaMax * cura); e.d.copa = 0; e.d.dijoVacia = false;
    if (saciado(e) <= 0) m.vel *= 1.2;
    e.d.saciado = SACIADO; e.d.tragos = ((e.d.tragos as number) ?? 0) + 1; (e.log ??= []).push('trago');
    D.letrero(j, m, ['¡Bebe! Queda saciado', 'He drinks! He is sated'], '#ffd060'); D.sonar(j, 'jefe_trago', m.x, m.y, 1);
    for (let i = 0; i < 30; i++) { const an = R() * TAU, v = entre(1, 4); j.particulas.push({ x: m.x, y: m.y, z: 110, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(10, 40), t: 0, dur: entre(0.7, 1.2), color: i % 3 ? '#ffd860' : '#fff6d8', tam: 3, tipo: 'chispa', grav: 40 } as any); }
    j.sacudida = Math.max(j.sacudida, 0.4);
  },
};

// ------------------------------------------------------------------ Los halos: salen rodando del dios, tocan la punta y vuelven a él
export interface Halo { ang: number; L: number; ida: Set<Ent>; vuelta: Set<Ent> }
/** Dónde está el halo (casillas desde el dios) al tiempo `tt` de la acción, y si va o vuelve. */
export function haloS(h: Halo, tt: number): [number, boolean] {
  const t1 = h.L / VO; if (tt < t1) return [tt * VO, true];
  if (tt < t1 + PAUSA) return [h.L, true];
  return [Math.max(0, h.L - (tt - t1 - PAUSA) * VV), false];
}
const HALOS: AtaqueDef = {
  id: 'halos', nombre: ['Los halos', 'The halos'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5.5, 6.5) : entre(6.5, 8)), cd0: 2,
  aviso: 1.0, accion: 2.4, recupera: 0.6, vulnerable: 0.6, vulK: 1.25, anim: 'lanzar', sonidoAviso: 'jefe_halos_aviso', prioridad: 3,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 10 && veA(j, m, j.heroe),
  arma: (j, m, e, a) => {
    const h = j.heroe, a0 = Math.atan2(h.y - m.y, h.x - m.x), n = e.fase >= 2 || saciado(e) > 0 ? 5 : 3, sp = n === 5 ? 0.5 : 0.7, hs: Halo[] = [];
    for (let i = 0; i < n; i++) {
      const ang = a0 + (i - (n - 1) / 2) * sp; let L = 0.8;
      while (L < L_HALO && pasable(j.zona, m.x + Math.cos(ang) * (L + 0.3), m.y + Math.sin(ang) * (L + 0.3))) L += 0.3;
      L = Math.max(2.5, L);
      hs.push({ ang, L, ida: new Set(), vuelta: new Set() });
      a.marcas.push({ f: 'linea', est: 'halo', propio: true, x: m.x, y: m.y, r: L, w: R_HALO, ang, ini: 0, cae: a.aviso } as Marca);
    }
    a.d.hs = hs; a.d.sp = sp; a.d.ox = m.x; a.d.oy = m.y; a.accion = Math.max(...hs.map((q) => q.L / VO + PAUSA + q.L / VV)) + 0.05;
  },
  alEmpezar: (j, m) => { depsJ().sonar(j, 'jefe_halos', m.x, m.y, 0.9); },
  enAccion: (j, m, e, a) => {
    const D = depsJ(), ox = a.d.ox as number, oy = a.d.oy as number;
    for (const hl of a.d.hs as Halo[]) {
      const [s, va] = haloS(hl, a.t), x = ox + Math.cos(hl.ang) * s, y = oy + Math.sin(hl.ang) * s, set = va ? hl.ida : hl.vuelta;
      for (const en of D.enemigos(j)) { if (set.has(en) || dist(en.x, en.y, x, y) > R_HALO + en.radio * 0.5) continue; set.add(en); const g = D.golpe(j, m, KA.halo, 20); (g as any).avisado = 'halo'; D.danar(j, en, g); }
      if (R() < 0.6) D.particulas(j, x, y, 1, 'chispa', '#ffe08a', 0.7, 20);
    }
  },
  fuga: (j, m, e, a, h) => {
    // fuera del abanico, por el costado más cercano y a la misma distancia de él (entre dos halos hay sitio solo lejos de él)
    const ox = a.d.ox as number, oy = a.d.oy as number, sp = a.d.sp as number, hs = a.d.hs as Halo[];
    const amenaza = hs.some((hl) => { if (hl.vuelta.has(h)) return false; const ux = Math.cos(hl.ang), uy = Math.sin(hl.ang), dx = h.x - ox, dy = h.y - oy, s = dx * ux + dy * uy, q = -dx * uy + dy * ux; return s > 0.3 && s < hl.L + 0.6 && Math.abs(q) < R_HALO + 0.6; });
    if (!amenaza) return null;
    const c = (hs[0]!.ang + hs[hs.length - 1]!.ang) / 2, ancho = (sp * (hs.length - 1)) / 2 + 0.55, ah = Math.atan2(h.y - oy, h.x - ox), d = Math.max(2.2, Math.min(6, Math.hypot(h.x - ox, h.y - oy)));
    let da = ah - c; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
    const lado = da >= 0 ? 1 : -1;
    for (const sg of [lado, -lado]) { const an = c + sg * ancho, x = ox + Math.cos(an) * d, y = oy + Math.sin(an) * d; if (pasable(j.zona, x, y)) return [x, y]; }
    return null;
  },
};

// ------------------------------------------------------------------ El dedo de oro: la luz cae donde estás (en la fase 3, tres)
const DEDO: AtaqueDef = {
  id: 'dedo', nombre: ['El dedo de oro', 'The golden finger'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5.5, 7) : entre(6.5, 8.5)), cd0: 4,
  aviso: 1.2, accion: 0.5, recupera: 1.1, vulnerable: 1.1, vulK: 1.35, anim: 'atacar', sonidoAviso: 'jefe_dedo_aviso', prioridad: 4,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 10 && veA(j, m, j.heroe),
  arma: (j, m, e, a) => {
    const h = j.heroe, ang = Math.atan2(h.y - m.y, h.x - m.x), ux = Math.cos(ang), uy = Math.sin(ang), pts: [number, number][] = [[h.x, h.y]];
    if (e.fase >= 2) { a.aviso = 1.05; for (const sg of [1, -1]) { const x = h.x - uy * sg * 2.4 + ux * 0.6, y = h.y + ux * sg * 2.4 + uy * 0.6; if (pasable(j.zona, x, y)) pts.push([x, y]); } }
    pts.forEach(([x, y], i) => a.marcas.push({ f: 'disco', est: 'oro', propio: true, x, y, r: R_DEDO, ini: 0, cae: a.aviso + i * 0.18, fuerte: true } as Marca));
  },
  enAccion: (j, m, e, a) => {
    const D = depsJ();
    for (const mk of a.marcas) {
      if (mk.hecho || a.aviso + a.t < mk.cae) continue; mk.hecho = true;
      const n = pegaDisco(j, m, 'dedo', mk.x, mk.y, mk.r, KA.dedo, 30); void n;
      D.efecto(j, 'pilar_luz', mk.x, mk.y, 0, 0.8);
      for (let i = 0; i < 18; i++) { const an = R() * TAU, v = entre(1.5, 4.5); j.particulas.push({ x: mk.x, y: mk.y, z: 4, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(10, 30), t: 0, dur: entre(0.5, 0.9), color: i % 3 ? '#ffd860' : '#fff6d8', tam: 3, tipo: 'chispa', grav: 30 } as any); }
      j.sacudida = Math.max(j.sacudida, 0.45); D.sonar(j, 'jefe_dedo', mk.x, mk.y, 0.9);
    }
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡El oro se le enfría!', 'The gold cools on him!'], '#ffe0a0'); },
  fuga: (j, m, e, a, h) => {
    for (const mk of a.marcas) {
      if (mk.hecho || dist(h.x, h.y, mk.x, mk.y) > mk.r + 0.5) continue;
      for (let k = 0; k < 12; k++) { const an = Math.atan2(h.y - mk.y, h.x - mk.x) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, x = mk.x + Math.cos(an) * (mk.r + 1.4), y = mk.y + Math.sin(an) * (mk.r + 1.4); if (pasable(j.zona, x, y) && !a.marcas.some((o) => !o.hecho && dist(o.x, o.y, x, y) < o.r + 0.3)) return [x, y]; }
    }
    return null;
  },
};

// ------------------------------------------------------------------ Las manos doradas (fases 1 y 2, nunca más de dos)
const manos = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'mano_dorada' && dist(o.x, o.y, m.x, m.y) < 18).length;
const MANOS: AtaqueDef = {
  id: 'manos', nombre: ['Las manos doradas', 'The golden hands'], fases: [0, 1],
  cd: () => 14, cd0: 7,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => manos(j, m) < 2,
  arma: (j, m, e, a) => { const q = depsJ().lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada_oro', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), q = a.d.q as [number, number], nm = D.crear(j, 'mano_dorada', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D.efecto(j, surge('gloria'), q[0] + 0.5, q[1] + 0.5, 0, 0.9); D.particulas(j, q[0] + 0.5, q[1] + 0.5, 12, 'chispa', '#ffd860', 1.1, 8);
  },
};

// ------------------------------------------------------------------ La Escalera cae: losas de oro en caracol, de afuera hacia ti
const ESCALERA: AtaqueDef = {
  id: 'escalera', nombre: ['La Escalera cae', 'The Stair falls'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 12 : 15), cd0: 5,
  aviso: 2.6, accion: CAE_LOSAS + 0.2, recupera: 2.3, vulnerable: 2.3, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_escalera_aviso', prioridad: 5,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 13,
  arma: (j, m, e, a) => {
    const h = j.heroe, n = e.fase >= 2 ? 14 : 12, a0 = R() * TAU, vueltas = 1.75;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), r = R_ESPIRAL * (1 - u), an = a0 + u * vueltas * TAU, x = h.x + Math.cos(an) * r, y = h.y + Math.sin(an) * r;
      if (!pasable(j.zona, x, y)) continue;
      a.marcas.push({ f: 'disco', est: 'losa', propio: true, x, y, r: R_LOSA, ini: 0.05 + u * 0.8, cae: a.aviso + u * CAE_LOSAS, fuerte: true, golpe: i } as Marca);
    }
    a.d.cx = h.x; a.d.cy = h.y;
  },
  enAccion: (j, m, e, a) => {
    const D = depsJ();
    for (const mk of a.marcas) {
      if (mk.hecho || a.aviso + a.t < mk.cae) continue; mk.hecho = true;
      pegaDisco(j, m, 'escalera', mk.x, mk.y, mk.r, KA.losa, 40);
      D.particulas(j, mk.x, mk.y, 8, 'chispa', '#ffe08a', 1.1, 6); D.particulas(j, mk.x, mk.y, 6, 'humo', '#b8a070', 0.9, 6);
      j.sacudida = Math.max(j.sacudida, 0.3); if (((mk.golpe as number) ?? 0) % 2 === 0) D.sonar(j, 'jefe_losa', mk.x, mk.y, 0.7);
    }
  },
  alTerminar: (j, m) => { depsJ().letrero(j, m, ['¡El oro lo pesa!', 'The gold weighs him down!'], '#ffe0a0'); },
  fuga: (j, m, e, a, h) => {
    const cx = a.d.cx as number, cy = a.d.cy as number; if (dist(h.x, h.y, cx, cy) > R_ESPIRAL + R_LOSA + 0.6) return null;
    const an0 = dist(h.x, h.y, cx, cy) > 0.1 ? Math.atan2(h.y - cy, h.x - cx) : R() * TAU;
    for (let k = 0; k < 12; k++) { const an = an0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, x = cx + Math.cos(an) * (R_ESPIRAL + 1.8), y = cy + Math.sin(an) * (R_ESPIRAL + 1.8); if (pasable(j.zona, x, y)) return [x, y]; }
    return null;
  },
};

// ------------------------------------------------------------------ las fases
const FASES_AUN: FaseDef[] = [
  { nombre: ['El Dios Sediento', 'The Thirsting God'], entra: 1, dur: 0, banner: ['El Dios Sediento', 'The Thirsting God'] },
  { nombre: ['La copa rebosa', 'The cup overflows'], entra: 0.66, dur: 2.4, banner: ['La copa rebosa', 'The cup overflows'], sonido: 'jefe_fase_aun', luz: 0.74,
    alEntrar: (j, m, e) => { depsJ().particulas(j, e.pozo[0], e.pozo[1], 30, 'chispa', '#ffd860', 1.8, 10); } },
  { nombre: ['Tu nombre', 'Your name'], entra: 0.33, dur: 2.8, banner: ['Tu nombre', 'Your name'], sonido: 'jefe_fase_aun', luz: 0.56,
    alEntrar: (j, m, e) => {
      m.vel *= 1.12; e.d.nombre = true; const D = depsJ(), h = j.heroe, nom = ((h as any).d?.nombre as string) || '';
      // dijo una palabra, y era tu nombre: desde ahora la Marca sangra sola hacia su copa
      D.letrero(j, h, nom ? [nom, nom] : ['Tu nombre', 'Your name'], '#ffe08a');
      D.msg(j, ['Dice tu nombre. La Marca sangra hacia su copa.', 'He says your name. The Mark bleeds toward his cup.'], '#ffd060');
      D.particulas(j, h.x, h.y, 20, 'chispa', '#ff4a3a', 1.4, 30);
    } },
];

KITS.aun_saar = {
  // el aguante (como los demás): si recibe más de `TOPE_JEFE` de su vida en un segundo lo cubre la gloria y lo que pasa vale 0,06.
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.aunsaar; },
  manto: { nombre: ['¡La gloria lo cubre!', 'Glory shields him!'], col: ['#fff6d8', '#ffd860', '#b07a20'], aro: ['#ffd860', '#fff6d8'], luz: [255, 220, 130], part: '#ffe08a', tipo: 'chispa', k: 0.06 },
  id: 'aun_saar', bandera: '__aunSaarViejo', vidaK: 1.8, escolta: false, hueco: 1.1, pozo: 'gloria', dotTope: true,
  fases: FASES_AUN, ataques: [TRAGO, HALOS, DEDO, MANOS, ESCALERA], paso: pasoAun, herido: heridoAun, recibe: recibeAun,
  trans: { colores: ['#ffd860', '#fff6d8', '#ff9a40'], tipo: 'chispa', msg: '#ffd890' },
};
