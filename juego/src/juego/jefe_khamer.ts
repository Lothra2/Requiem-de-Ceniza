// Khamer-Ul, el Rey sin Sombra (acto 2, a2_tumbas2), con pelea propia sobre el molde de `jefes.ts` (rama b3d-jefe2, 18 dic 2026).
// Canon: los reyes de Sahrim no morían, dormían y seguían mandando desde abajo. Khamer-Ul vendió su sombra para dormir más hondo y la
// sombra se fue con la brasa. Ahora despertó y la quiere de vuelta: «Devuélveme lo que es mío. Tu sombra servirá.»
// Su pelea es de luz y sombra: el cetro juzga en línea recta (un rayo de sol de oro), te arranca la sombra de los pies y la hace
// estallar, llama a los que duermen y, desde la fase 2, hace caer la hora sin sombra (el sol de mediodía en toda la sala): solo se
// salva el que está a la sombra de una columna. En la fase 3 su sombra vuelve, suelta, y te persigue por la sala.
// `__khamerViejo` lo devuelve a las maniobras de siempre (y `__jefesViejos` apaga todos los kits). Nada se guarda en la partida.
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, surge, type AtaqueDef, type FaseDef, type Marca, type Estado, type Ataque } from './jefes';

/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KK: Record<string, number> = { cetro: 2.5, sombra: 1.6, hora: 4.5, acecho: 1.3 };
const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);

/** Hasta dónde llega una línea desde (x, y) con rumbo `ang` antes del primer muro (como mucho `max`). */
function largo(j: Juego, x: number, y: number, ang: number, max: number) {
  const ux = Math.cos(ang), uy = Math.sin(ang);
  for (let s = 0.5; s <= max; s += 0.25) if (!pasable(j.zona, x + ux * s, y + uy * s)) return Math.max(1.5, s - 0.15);
  return max;
}
/** Si (px, py) cae dentro de la línea: cuánto avanzó a lo largo (o null). */
export function enLinea(px: number, py: number, mk: Marca, holgura = 0): number | null {
  const ux = Math.cos(mk.ang as number), uy = Math.sin(mk.ang as number), dx = px - mk.x, dy = py - mk.y;
  const a = dx * ux + dy * uy, p = Math.abs(-dx * uy + dy * ux);
  return a >= -0.3 && a <= mk.r + 0.2 && p <= (mk.w as number) + holgura ? a : null;
}

// ------------------------------------------------------------------ Juicio del cetro: una línea de sol que sale del cetro
const ABANICO = 0.42;
const CETRO: AtaqueDef = {
  id: 'cetro', nombre: ['Juicio del cetro', 'Judgement of the sceptre'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(5, 6.5) : entre(6, 8)), cd0: 2,
  aviso: 1.2, accion: 0.35, recupera: 0.7, vulnerable: 0.7, vulK: 1.25, anim: 'lanzar', sonidoAviso: 'jefe_cetro_aviso', prioridad: 3,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 1.4 && d < 10 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x), tres = e.fase >= 2;
    if (tres) a.aviso = 1.4; // (en la fase 3 son tres: se avisa más)
    a.d.ang = ang;
    for (const da of tres ? [-ABANICO, 0, ABANICO] : [0]) a.marcas.push({ f: 'linea', est: 'cetro', x: m.x, y: m.y, ang: ang + da, r: largo(j, m.x, m.y, ang + da, 10), w: 0.75, ini: 0, cae: a.aviso, fuerte: true });
  },
  avisa: (j, m, e, a) => {
    // sigue al héroe un poco menos de la mitad y se clava: lo que se esquiva son los últimos 0,66 s (0,77 con las tres)
    if (a.t > a.aviso * 0.45) return;
    const ang = Math.atan2(j.heroe.y - m.y, j.heroe.x - m.x), da = ang - (a.d.ang as number); a.d.ang = ang;
    for (const mk of a.marcas) { mk.x = m.x; mk.y = m.y; mk.ang = (mk.ang as number) + da; mk.r = largo(j, m.x, m.y, mk.ang, 10); }
  },
  alEmpezar: (j, m, e, a) => { a.d.hit = new Set<Ent>(); const D = depsJ(); D.sonar(j, 'jefe_cetro', m.x, m.y, 0.9); j.sacudida = Math.max(j.sacudida, 0.3); },
  enAccion: (j, m, e, a) => {
    const D = depsJ(), k = Math.min(1, a.t / 0.22); a.d.frente = k;
    for (const mk of a.marcas) {
      for (const en of D.enemigos(j)) {
        if ((a.d.hit as Set<Ent>).has(en)) continue;
        const s = enLinea(en.x, en.y, mk, en.radio * 0.5); if (s === null || s > mk.r * k) continue;
        (a.d.hit as Set<Ent>).add(en); const g = D.golpe(j, m, KK.cetro, 30); (g as any).avisado = 'cetro'; D.danar(j, en, g);
        D.efecto(j, 'onda_aterrizaje', en.x, en.y, 0, 0.8); j.sacudida = Math.max(j.sacudida, 0.35);
      }
      if (k < 1) { const s = mk.r * k, x = mk.x + Math.cos(mk.ang as number) * s, y = mk.y + Math.sin(mk.ang as number) * s; D.particulas(j, x, y, 2, 'chispa', '#ffe08a', 1.0, 12); }
      else if (!mk.hecho) { mk.hecho = true; const x = mk.x + Math.cos(mk.ang as number) * mk.r, y = mk.y + Math.sin(mk.ang as number) * mk.r; D.particulas(j, x, y, 8, 'chispa', '#ffd060', 1.3, 14); }
    }
  },
  fuga: (j, m, e, a, h) => {
    for (const mk of a.marcas) {
      if (enLinea(h.x, h.y, mk, h.radio * 0.5 + 0.4) === null) continue;
      // de costado a la línea, del lado del que ya está más cerca (y lejos de las otras dos)
      const an = mk.ang as number, lado = (-(h.x - mk.x) * Math.sin(an) + (h.y - mk.y) * Math.cos(an)) >= 0 ? 1 : -1, sale = 2.2 + (a.marcas.length > 1 ? 0.8 : 0);
      return [h.x - Math.sin(an) * sale * lado, h.y + Math.cos(an) * sale * lado];
    }
    return null;
  },
};

// ------------------------------------------------------------------ Tu sombra servirá: le arranca la sombra al héroe y la revienta
const SOMBRA: AtaqueDef = {
  id: 'sombra', nombre: ['Tu sombra servirá', 'Your shadow will do'], fases: [0, 1, 2],
  cd: (f) => (f === 0 ? entre(7, 9) : entre(6, 8)), cd0: 4,
  aviso: 1.2, accion: 0.3, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'jefe_sombra_aviso', prioridad: 2,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 12,
  arma: (j, m, e, a) => { a.marcas.push({ f: 'disco', est: 'robada', x: j.heroe.x, y: j.heroe.y, r: 1.35, ini: 0, cae: a.aviso }); },
  avisa: (j, m, e, a) => {
    // la sombra se le pega a los pies 0,65 s y después se queda 0,55 s: hay que salir de encima (pega menos que el cetro, avisa menos)
    if (a.t < 0.65 && pasable(j.zona, j.heroe.x, j.heroe.y)) { const mk = a.marcas[0]!; mk.x = j.heroe.x; mk.y = j.heroe.y; }
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), mk = a.marcas[0]!; mk.hecho = true;
    pegaDisco(j, m, 'sombra', mk.x, mk.y, mk.r, KK.sombra);
    D.particulas(j, mk.x, mk.y, 14, 'humo', '#2a1838', 1.3, 16); D.particulas(j, mk.x, mk.y, 6, 'chispa', '#b890ff', 1.1, 20); D.sonar(j, 'jefe_sombra', mk.x, mk.y, 0.8); j.sacudida = Math.max(j.sacudida, 0.2);
  },
};

// ------------------------------------------------------------------ Los que duermen: llama a una momia (nunca más de dos)
const momias = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'momia' && dist(o.x, o.y, m.x, m.y) < 18).length;
const DURMIENTES: AtaqueDef = {
  id: 'durmientes', nombre: ['Los que duermen', 'Those who sleep'], fases: [0, 1],
  cd: () => 13, cd0: 6,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'invocar', prioridad: 2,
  cuando: (j, m) => momias(j, m) < 2,
  arma: (j, m, e, a) => { const q = depsJ().lejos(j, m); a.d.q = q; a.marcas.push({ f: 'disco', est: 'llamada', x: q[0] + 0.5, y: q[1] + 0.5, r: 0.9, ini: 0, cae: 0.95 }); },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), q = a.d.q as [number, number], nm = D.crear(j, 'momia', m.nivel, q[0] + 0.5, q[1] + 0.5); if (!nm) return;
    nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
    nm.estado = 'perseguir'; nm.objetivo = j.heroe; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
    D.efecto(j, surge('arena'), q[0] + 0.5, q[1] + 0.5, 0, 0.9); D.particulas(j, q[0] + 0.5, q[1] + 0.5, 10, 'polvo', '#c8a870', 1.0, 6);
  },
};

// ------------------------------------------------------------------ La hora sin sombra: el sol de mediodía en toda la sala
const PIEDRA = /columna|pilar|estatua|sarcofago|obelisco|coloso/;
/** Los refugios: la sombra que echan las columnas de la sala del lado contrario al ojo del sol. Nunca donde ya está el héroe (hay que
 *  moverse), siempre uno a mano (a 2,4 a 6 casillas) y los otros repartidos. Sin columnas, sombras sueltas. */
export function refugios(j: Juego, m: Monstruo, e: Estado): [number, number][] {
  const h = j.heroe, sol = e.pozo, cands: [number, number][] = [];
  for (const o of j.zona.objetos) {
    if (!o.bloquea || !PIEDRA.test(o.id)) continue;
    const cx = o.cx + 0.5, cy = o.cy + 0.5, d = dist(cx, cy, sol[0], sol[1]); if (d > 13 || d < 1.5) continue;
    const ux = (cx - sol[0]) / d, uy = (cy - sol[1]) / d, s = Math.max(o.hw, o.hh) + 1.5, x = cx + ux * s, y = cy + uy * s;
    if (pasable(j.zona, x, y) && pasable(j.zona, x + ux * 0.6, y + uy * 0.6)) cands.push([x, y]);
  }
  const lejosDe = (p: [number, number], ya: [number, number][], r: number) => ya.every((q) => dist(p[0], p[1], q[0], q[1]) >= r);
  const elegidos: [number, number][] = [];
  const cerca = cands.filter((p) => { const d = dist(p[0], p[1], h.x, h.y); return d >= 2.4 && d <= 6; }).sort((a, b) => dist(a[0], a[1], h.x, h.y) - dist(b[0], b[1], h.x, h.y));
  if (cerca[0]) elegidos.push(cerca[0]);
  for (const p of cands.filter((p) => dist(p[0], p[1], h.x, h.y) >= 2.4 && dist(p[0], p[1], h.x, h.y) <= 11)) if (elegidos.length < 3 && lejosDe(p, elegidos, 4)) elegidos.push(p);
  // sin columnas a mano: sombras sueltas (la de una nube que pasa)
  for (let t = 0; elegidos.length < 3 && t < 80; t++) {
    const an = R() * TAU, r = elegidos.length ? entre(4, 9) : entre(2.6, 5.5), p: [number, number] = [h.x + Math.cos(an) * r, h.y + Math.sin(an) * r];
    if (pasable(j.zona, p[0], p[1]) && lejosDe(p, elegidos, 4) && dist(p[0], p[1], m.x, m.y) > 2.5) elegidos.push(p);
  }
  return elegidos;
}
const R_HORA = 14, R_REFUGIO = 1.6;
/** (28 dic 2026, el acto 2 en 3D) En ese mundo las sombras que salvan son las de verdad: las que tiran las columnas con el sol que él levanta en el medio de su sala. Quién está a la sombra lo dice la misma cuenta que pinta el piso
 *  (mundo3d/suelta_khamer.ts la deja en `__sombraSol`). Sin ella, los refugios de siempre. */
interface SombraSol { z: unknown; cx: number; cy: number; cubre(x: number, y: number, aire?: number): boolean; refs(): [number, number][] }
const solDe = (j: Juego): SombraSol | null => { const s = (globalThis as any).__sombraSol as SombraSol | null | undefined; return s && s.z === j.zona ? s : null; };
const HORA: AtaqueDef = {
  id: 'hora', nombre: ['La hora sin sombra', 'The shadowless hour'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 17 : 15), cd0: 4,
  aviso: 3.0, accion: 0.6, recupera: 2.5, vulnerable: 2.5, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_hora', prioridad: 5,
  // él se pone bajo el ojo del sol (el medio de su sala) para llamar al mediodía
  acerca: (j, m, e) => (dist(m.x, m.y, e.pozo[0], e.pozo[1]) < 2.2 ? null : [e.pozo[0], e.pozo[1]]),
  arma: (j, m, e, a) => {
    const sol = solDe(j), refs = sol ? sol.refs() : refugios(j, m, e); a.d.refs = refs;
    a.marcas.push({ f: 'disco', est: 'sol', x: sol ? sol.cx : m.x, y: sol ? sol.cy : m.y, r: R_HORA, ini: 0, cae: a.aviso, fuerte: true });
    for (const [x, y] of refs) a.marcas.push({ f: 'disco', est: 'refugio', x, y, r: R_REFUGIO, ini: 0, cae: a.aviso, seguro: true });
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), refs = a.d.refs as [number, number][], sol = solDe(j), c = sol ? [sol.cx, sol.cy] : [m.x, m.y];
    for (const en of D.enemigos(j)) {
      if (dist(en.x, en.y, c[0]!, c[1]!) > R_HORA) continue;
      if (sol ? sol.cubre(en.x, en.y, en.radio * 0.6) : refs.some(([x, y]) => dist(en.x, en.y, x, y) < R_REFUGIO + en.radio * 0.3)) { (e.log ??= []).push('hora a la sombra'); continue; }
      const g = D.golpe(j, m, KK.hora, 40); (g as any).avisado = 'hora'; D.danar(j, en, g); (e.log ??= []).push('hora pega');
    }
    // el mediodía: polvo de oro que corre por el piso desde él y sube, poca luz sumada (no un fogonazo)
    for (let i = 0; i < 64; i++) { const an = (i / 64) * TAU + R() * 0.1, v = entre(7, 11); j.particulas.push({ x: m.x, y: m.y, z: 8, vx: Math.cos(an) * v, vy: Math.sin(an) * v, vz: entre(6, 16), t: 0, dur: entre(0.8, 1.3), color: i % 3 ? '#ffd870' : '#fff2c0', tam: 3, tipo: 'brasa', grav: 10 }); }
    D.particulas(j, m.x, m.y, 14, 'polvo', '#c8a870', 1.5, 10); j.sacudida = Math.max(j.sacudida, 0.5); D.sonar(j, 'jefe_hora_cae', m.x, m.y, 1);
  },
  alTerminar: (j, m) => { const D = depsJ(); D.letrero(j, m, ['¡El oro se quiebra!', 'The gold cracks!'], '#ffe080'); D.sonar(j, 'jefe_oro_quiebra', m.x, m.y, 0.7); D.particulas(j, m.x, m.y, 12, 'chispa', '#ffd870', 1.2, 30); },
  fuga: (j, m, e, a, h) => {
    const refs = a.d.refs as [number, number][] | undefined; if (!refs?.length) return null;
    if (solDe(j)?.cubre(h.x, h.y, -0.35) || refs.some(([x, y]) => dist(h.x, h.y, x, y) < R_REFUGIO * 0.6)) return [h.x, h.y];
    let b = refs[0]!; for (const p of refs) if (dist(p[0], p[1], h.x, h.y) < dist(b[0], b[1], h.x, h.y)) b = p;
    return b;
  },
};

// ------------------------------------------------------------------ las fases
const FASES_KHAMER: FaseDef[] = [
  { nombre: ['El rey despierta', 'The king wakes'], entra: 1, dur: 0, banner: ['El rey despierta', 'The king wakes'] },
  { nombre: ['La hora sin sombra', 'The shadowless hour'], entra: 0.66, dur: 2.2, banner: ['La hora sin sombra', 'The shadowless hour'], sonido: 'jefe_fase_rey', luz: 0.62,
    alEntrar: (j, m) => { depsJ().particulas(j, m.x, m.y, 20, 'chispa', '#ffd870', 1.6, 40); } },
  { nombre: ['Su sombra vuelve', 'His shadow returns'], entra: 0.33, dur: 2.4, banner: ['Su sombra vuelve', 'His shadow returns'], sonido: 'jefe_fase_rey', luz: 0.45,
    alEntrar: (j, m, e) => { m.vel *= 1.12; e.d.acechoCd = 0.3; depsJ().particulas(j, m.x, m.y, 22, 'humo', '#2a1838', 1.6, 14); } },
];
/** La sombra suelta de la fase 3: sale del piso lejos del héroe, camina hacia el héroe más lenta que él y quema lo que pisa; si se pierde (el héroe
 *  murió y volvió), vuelve a salir al rato. */
function pasoKhamer(j: Juego, m: Monstruo, e: Estado, dt: number) {
  if (e.fase < 2 || e.trans) return;
  if (e.hijos.some((h) => h.k === 'acecho')) return;
  e.d.acechoCd = (e.d.acechoCd ?? 4) - dt; if (e.d.acechoCd > 0) return;
  e.d.acechoCd = 4; // (cuando agarra se hunde; vuelve a salir de él a los 4 s)
  // sale del piso a 6 o 7 casillas del héroe (del lado contrario al rey si se puede): se la ve venir unos 4 s
  const h = j.heroe, base = Math.atan2(h.y - m.y, h.x - m.x); let q: [number, number] = [m.x, m.y];
  for (let i = 0; i < 24; i++) { const an = base + (i % 2 ? 1 : -1) * Math.floor((i + 1) / 2) * 0.35, rr = entre(6, 7), x = h.x + Math.cos(an) * rr, y = h.y + Math.sin(an) * rr; if (pasable(j.zona, x, y) && lineaLibre(j.zona, x, y, h.x, h.y)) { q = [x, y]; break; } }
  e.hijos.push({ k: 'acecho', x: q[0], y: q[1], r: 1.1, t: 0, aviso: 0.9, dur: 1e9, tick: 0, prox: 0, kd: KK.acecho, vel: 1.5 });
  const D = depsJ(); D.sonar(j, 'jefe_sombra', q[0], q[1], 0.7); D.particulas(j, q[0], q[1], 12, 'humo', '#2a1838', 1.2, 10); D.letrero(j, m, ['Su sombra se suelta', 'His shadow breaks loose'], '#c8a8ff');
}

KITS.rey_sin_sombra = { // (jefes flojo, 18 dic) el aguante: como el manto de brasa de la Abadesa, si recibe más de `TOPE_JEFE` de su vida en un segundo se cubre
  // 1,5 s y lo que pasa de ahí cuenta a la mitad (se ve y se dice). Sin esto la clase más rápida lo derretía en un tercio de lo que
  // tardaban las lentas. `__topeJefesViejo` lo apaga.
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.khamer; },
  manto: { nombre: ['¡Oro que no cede!', 'Unyielding gold!'], col: ['#fff4c8', '#ffd060', '#a87818'], aro: ['#ffd060', '#fff4c8'], luz: [255, 210, 110], part: '#ffd060' },
  id: 'rey_sin_sombra', bandera: '__khamerViejo', pozo: 'sol', vidaK: 1.8, escolta: false, hueco: 1.2, fases: FASES_KHAMER, ataques: [CETRO, SOMBRA, DURMIENTES, HORA], paso: pasoKhamer };
export type { Ataque };
