// Familias con firma (rama movimiento, 11 dic 2026). Rick: "cada familia de enemigos con su firma", que cada bicho se reconozca
// por lo que hace, como en una zona de Diablo 2. Cada firma con su aviso (se ve o se oye) y su salida, y su bandera; `__familiasViejas`
// apaga todo. Nada se guarda. Los ganchos en mundo.ts son de una línea:
//   - agarre (zombis, momias, ahogados): el golpe que llega pegado a veces sujeta al héroe; lo frena, no pega más. Se suelta pegándole,
//     moviéndose o solo (`__agarreViejo`)
//   - rearme (esqueletos comunes): el cadáver que no se remata vuelve a armarse; pisarlo o un golpe en el suelo lo deshace, y el que se
//     rearma no da experiencia ni botín dos veces (`__rearmeViejo`)
//   - llamada (cultistas y chamanes): al verte llaman al grupo de al lado con el gesto; pegarle mientras llama lo corta (`__llamadaVieja`)
//   - manada (lobos y perros de la Herida): aúllan, se abren en semicírculo y entran de a dos (`__manadaVieja`)
//   - brutos: la embestida rompe barriles y urnas a su paso y el pisotón empuja al héroe (`__brutoViejo`)
//   - emboscada (arañas bajo tierra): esperan en el techo y caen al acercarse, con su sombra y su hilo antes (`__emboscadaVieja`)
//   - aparecidas y espectros: con el héroe encima lo atraviesan y aparecen del otro lado (`__aparecidaVieja`)
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaPasable, lineaLibre } from '../mundo/zona';
import { sustoDespertar } from './mov_vivo';

type Deps = {
  mover: (j: Juego, e: Ent, tx: number, ty: number, vel: number, dt: number, ultimo?: boolean) => boolean;
  sonar: (j: Juego, id: string, x: number, y: number, vol?: number) => void;
  particulas: (j: Juego, x: number, y: number, n: number, tipo: any, color: string, fuerza?: number, z?: number) => void;
  efecto: (j: Juego, id: string, x: number, y: number, dir?: number, escala?: number) => void;
  letrero: (j: Juego, e: Ent, txt: [string, string], color: string) => void;
  soltar: (j: Juego, x: number, y: number, caidas: any[]) => void;
  girar: (e: Ent, dx: number, dy: number, dt: number) => void;
};
let D: Deps | null = null;
export function depsFamilias(d: Deps) { D = d; }
const G = globalThis as any;
const R = () => Math.random();
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
/** La firma `b` está encendida (ni la bandera general ni la suya). */
export const firma = (b: string) => !G.__familiasViejas && !G[b];

export type Familia = 'agarre' | 'rearme' | 'llamada' | 'manada' | 'emboscada' | 'aparecida' | null;
const FAMILIA: Record<string, Familia> = {
  zombi: 'agarre', momia: 'agarre', ahogado: 'agarre',
  esqueleto: 'rearme', esqueleto_arquero: 'rearme',
  cultista: 'llamada', brujo_diablillo: 'llamada', sacerdote_caido: 'llamada', chacal: 'llamada', bruja: 'llamada',
  lobo_sombrio: 'manada', perro_infernal: 'manada',
  arana_cueva: 'emboscada',
  aparecida: 'aparecida', espectro: 'aparecida',
};
export const familiaDe = (m: Monstruo): Familia => (m.dueno || m.def.jefe || m.def.ia === 'jefe' ? null : FAMILIA[m.def.id] ?? null);
/** Lo que se anota para las pruebas (`__familias.cuenta`). */
const cuenta: Record<string, number> = {};
const anota = (k: string) => { cuenta[k] = (cuenta[k] ?? 0) + 1; };

// ------------------------------------------------------------------ agarre
interface Agarre { m: Monstruo; t: number; dur: number; esf: number; vida0: number; ang: number; fin?: number; como?: string }
const agarreDe = (j: Juego): Agarre | null => (j as any).agarre ?? null;
/** Tras un golpe cuerpo a cuerpo de un zombi (o momia, o ahogado) que le quitó vida al héroe: a veces lo sujeta. */
export function agarrar(j: Juego, m: Monstruo, obj: Ent, vida0: number) {
  if (!D || !firma('__agarreViejo') || familiaDe(m) !== 'agarre' || obj !== j.heroe || m.calidad >= 2) return;
  const h = j.heroe, q = m as any, ag = agarreDe(j);
  if (h.muerto || h.vida >= vida0 || (ag && !ag.fin) || h.salto || j.zona.tipo === 'pueblo') return;
  if (j.t - ((j as any).agarreT ?? -99) < 3.5 || j.t < (q.agarreCd ?? 0)) return;
  if (dist(m.x, m.y, h.x, h.y) > m.radio + h.radio + 0.95) return;
  if (R() > (G.__agarreProb ?? (m.def.id === 'zombi' ? 0.32 : 0.24))) return;
  q.agarreCd = j.t + 8 + R() * 3;
  (j as any).agarre = { m, t: 0, dur: 1.5 + R() * 0.3, esf: 0, vida0: m.vida, ang: Math.atan2(m.y - h.y, m.x - h.x) } as Agarre;
  m.cd = Math.max(m.cd, 1.9); // (mientras sujeta no pega: la firma frena, no daña de más)
  D.sonar(j, 'agarre', m.x, m.y, 0.8); D.letrero(j, h, ['¡Te agarra!', 'Grabbed!'], '#b8c890'); anota('agarre');
}
/** Lo que frena al héroe agarrado (multiplica su paso). */
export function frenoAgarre(j: Juego): number { const a = agarreDe(j); return a && !a.fin ? 0.28 : 1; }
function soltarAgarre(j: Juego, a: Agarre, como: string) {
  a.fin = j.t; a.como = como; (j as any).agarreT = j.t;
  if (D) { D.particulas(j, j.heroe.x, j.heroe.y, 6, 'humo', '#4a5038', 0.8, 8); if (como !== 'solo') D.sonar(j, 'golpe_hueso', j.heroe.x, j.heroe.y, 0.35); }
  if (como === 'golpe' && !a.m.muerto && a.m.acc !== 'atacar') { a.m.acc = 'herido'; a.m.t = 0; a.m.dur = 0.3; }
  anota('suelta_' + como);
}
function pasoAgarre(j: Juego, dt: number) {
  const a = agarreDe(j); if (!a) return;
  if (a.fin) { if (j.t - a.fin > 0.5) (j as any).agarre = null; return; }
  const h = j.heroe, m = a.m; a.t += dt; a.ang = Math.atan2(m.y - h.y, m.x - h.x);
  if (h.camino && h.camino.length) a.esf += dt; // (tironea para irse)
  // el héroe tiembla mientras lo sujetan: tirones cortos hacia el que agarra (solo la inclinación del golpe, sin empujón)
  if (Math.floor(a.t / 0.14) !== Math.floor((a.t - dt) / 0.14)) { const k = Math.floor(a.t / 0.14) % 2 ? 1 : -0.4; (h as any).sacud = { dx: Math.cos(a.ang) * k, dy: Math.sin(a.ang) * k, t: j.t, f: 0.09, k: 1, susto: true }; }
  if (m.muerto || m.vida < a.vida0 - 0.01) soltarAgarre(j, a, 'golpe');
  else if (a.esf >= 0.5) soltarAgarre(j, a, 'tiron');
  else if (a.t >= a.dur || dist(m.x, m.y, h.x, h.y) > 2 || h.muerto || m.aturdido > 0 || m.congelado > 0) soltarAgarre(j, a, 'solo');
}

// ------------------------------------------------------------------ rearme de los esqueletos
interface Rearme { ok: boolean; t: number; rem?: number }
const LEVANTA = 3.8, AVISA = 1.0;
/** Cada cuadro del esqueleto caído: si nadie lo remató, a los 3,8 s se vuelve a armar (una vez). */
export function rearmar(j: Juego, m: Monstruo) {
  if (!D || familiaDe(m) !== 'rearme') return;
  const q = m as any;
  if (q.rearme === undefined) {
    const ok = firma('__rearmeViejo') && m.calidad === 0 && !q.rearmado && !q.mElem && !q.reventado && !q.pfxMuerte && !q.usado && !m.sacud?.crit && !q.invocadoPor;
    q.rearme = { ok, t: 0 } as Rearme; anota(ok ? 'rearme_pendiente' : 'rearme_no_' + (m.calidad ? 'elite' : q.mElem ? 'elem' : q.reventado ? 'revienta' : q.pfxMuerte ? 'pfx' : m.sacud?.crit ? 'crit' : 'otro'));
  }
  const r = q.rearme as Rearme; if (!r.ok) return;
  if (q.usado) { r.ok = false; return; }
  const h = j.heroe; r.t = m.tMuerto;
  if (h.muerto || dist(m.x, m.y, h.x, h.y) > 18) { if (r.t > LEVANTA) r.t = LEVANTA - 0.5; m.tMuerto = Math.min(m.tMuerto, LEVANTA - 0.5); return; }
  if (r.t > AVISA && Math.floor(r.t * 3) !== Math.floor((r.t - 0.017) * 3)) D.particulas(j, m.x, m.y, 2, 'chispa', '#b8a8e8', 0.4, 10);
  if (r.t < LEVANTA) return;
  // se levanta: la muerte al revés (la de los invocados del nigromante), con media vida, sin premio la segunda vez
  r.ok = false; q.rearmado = true; m.muerto = false; m.vida = m.vidaMax * 0.5; m.acc = 'morir'; m.t = 0; m.tMuerto = 0;
  q.surgiendo = 1.3; q.surgeT = 1.3; q.mElem = undefined; q.pfxMuerte = undefined; q.reventado = undefined; m.sacud = undefined;
  m.estado = 'perseguir'; m.objetivo = h; m.cd = 0.9; q.alerta = 0.2; m.camino = null; m.xp = 0; q.fBotin = 0;
  D.sonar(j, 'huesos_arman', m.x, m.y, 0.9); D.particulas(j, m.x, m.y, 10, 'humo', '#8a8474', 0.6, 6); anota('rearme');
}
/** El esqueleto rearmado no vuelve a dar experiencia, botín ni baja. */
export const sinPremio = (m: Monstruo) => !!(m as any).rearmado;
function romperHuesos(j: Juego, m: Monstruo, como: string) {
  const r = (m as any).rearme as Rearme | undefined; if (!r?.ok || !D) return;
  r.ok = false; r.rem = j.t; (m as any).rematado = j.t;
  D.sonar(j, 'hueso_cruje', m.x, m.y, 0.9); D.particulas(j, m.x, m.y, 10, 'chispa', '#d8d0b8', 1.1, 8); D.particulas(j, m.x, m.y, 4, 'humo', '#8a8474', 0.6, 6);
  anota('remate_' + como);
}
/** El héroe pega cuerpo a cuerpo: los huesos del suelo al alcance de su arma, del lado al que mira, se deshacen. */
export function rematarHuesos(j: Juego) {
  if (!firma('__rearmeViejo')) return;
  const h = j.heroe, DV: Record<string, [number, number]> = { s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1], se: [1, 0] };
  const [vx0, vy0] = DV[h.dir] ?? [1, 1], lv = Math.hypot(vx0, vy0), vx = vx0 / lv, vy = vy0 / lv;
  for (const m of j.monstruos) {
    if (!m.muerto || !(m as any).rearme?.ok) continue;
    const dx = m.x - h.x, dy = m.y - h.y, d = Math.hypot(dx, dy);
    if (d < 2.3 && (d < 0.8 || (dx * vx + dy * vy) / d > 0.2)) romperHuesos(j, m, 'golpe');
  }
}
function pasoRearme(j: Juego) {
  const h = j.heroe;
  for (const m of j.monstruos) {
    if (!m.muerto || !(m as any).rearme?.ok) continue;
    if (dist(m.x, m.y, h.x, h.y) < 0.75 && !h.salto) { romperHuesos(j, m, 'pisa'); continue; }
    for (const a of j.areas) if (a.deHeroe && a.t >= a.retraso && dist(a.x, a.y, m.x, m.y) < a.radio + 0.3) { romperHuesos(j, m, 'area'); break; }
  }
}

// ------------------------------------------------------------------ brutos
const ROMPIBLE = /barril|jarr|vasij|urna|anfora|caja|saco|canast|cantaro|tonel|heno|pertrech/;
/** La embestida pasa por encima de lo que se rompe: barriles, urnas, cajas. */
export function brutoRompe(j: Juego, m: Monstruo) {
  if (!D || !firma('__brutoViejo')) return;
  const z = j.zona, r = m.radio + 0.75;
  for (let i = z.objetos.length - 1; i >= 0; i--) {
    const o = z.objetos[i]; if (o.tag || o.hw * o.hh > 6 || !ROMPIBLE.test(o.id) || dist(o.cx, o.cy, m.x, m.y) > r + Math.max(o.hw, o.hh) * 0.5) continue;
    z.objetos.splice(i, 1);
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    if (o.bloquea) for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H && z.bloq[y * z.W + x] === 1) z.bloq[y * z.W + x] = 0;
    const barro = /jarr|vasij|urna|anfora|cantaro/.test(o.id);
    D.particulas(j, o.cx, o.cy, 16, 'chispa', barro ? '#b07850' : '#8a6238', 2, 16); D.particulas(j, o.cx, o.cy, 6, 'humo', barro ? '#8a6a50' : '#6a5038', 1, 8);
    D.efecto(j, 'onda_aterrizaje', o.cx, o.cy, 0, 0.6); D.sonar(j, 'objeto_cae', o.cx, o.cy, 1); j.sacudida = Math.max(j.sacudida, 0.2);
    if (R() < 0.25) D.soltar(j, o.cx, o.cy, [{ oro: 2 + Math.floor(R() * (4 + j.heroe.d.nivel)) }]);
    anota('rompe');
  }
}
/** El pisotón (y el golpazo) de un bruto empuja al héroe hacia afuera del golpe. */
export function brutoEmpuja(j: Juego, m: Monstruo, x: number, y: number, radio: number, fuerte: boolean) {
  if (!firma('__brutoViejo') || m.def.ia !== 'bruto' || m.dueno) return;
  const h = j.heroe; if (h.muerto || h.salto) return;
  const dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy); if (d > radio + h.radio * 0.5) return;
  const l = d || 1, ux = d ? dx / l : Math.cos(Math.atan2(h.y - m.y, h.x - m.x)), uy = d ? dy / l : Math.sin(Math.atan2(h.y - m.y, h.x - m.x));
  (h as any).empujeF = { ux, uy, t: 0, dur: 0.22, largo: fuerte ? 1.4 : 0.85 };
  anota('empuja');
}
function pasoEmpuje(j: Juego, dt: number) {
  const h = j.heroe, e = (h as any).empujeF; if (!e) return;
  const k0 = Math.min(1, e.t / e.dur); e.t += dt; const k1 = Math.min(1, e.t / e.dur);
  // (sale rápido y frena: la distancia sigue 1 - (1 - k)^2)
  const paso = e.largo * ((1 - (1 - k1) ** 2) - (1 - (1 - k0) ** 2));
  const nx = h.x + e.ux * paso, ny = h.y + e.uy * paso;
  if (pasable(j.zona, nx, ny)) { h.x = nx; h.y = ny; } else if (pasable(j.zona, nx, h.y)) h.x = nx; else if (pasable(j.zona, h.x, ny)) h.y = ny; else e.t = e.dur;
  if (D && Math.floor(k1 * 4) !== Math.floor(k0 * 4)) D.particulas(j, h.x, h.y, 2, 'humo', '#6a5a48', 0.6, 3);
  if (e.t >= e.dur) (h as any).empujeF = null;
}

// ------------------------------------------------------------------ manada
interface Manada { x: number; y: number; suelta: number; t0: number; aulla: boolean; vida0: number }
const MANADA_R = 4.3;
function armarManada(j: Juego, m: Monstruo) {
  const h = j.heroe, z = j.zona;
  const grupo = j.monstruos.filter((o) => !o.muerto && !o.dueno && o.calidad < 2 && familiaDe(o) === 'manada' && o.estado === 'perseguir' && (o === m || (m.camp != null && o.camp === m.camp)) && (o as any).manada === undefined && dist(o.x, o.y, h.x, h.y) < 16);
  for (const o of grupo) (o as any).manada = null;
  if (grupo.length < 2 || dist(m.x, m.y, h.x, h.y) < 5) return;
  const cx = grupo.reduce((s, o) => s + o.x, 0) / grupo.length, cy = grupo.reduce((s, o) => s + o.y, 0) / grupo.length;
  const a0 = Math.atan2(cy - h.y, cx - h.x), n = grupo.length, paso = Math.min(0.55, 2.6 / n);
  // cada uno a su punto del arco según el ángulo en que viene (no se cruzan)
  const orden = grupo.slice().sort((a, b) => { const da = Math.atan2(a.y - h.y, a.x - h.x) - a0, db = Math.atan2(b.y - h.y, b.x - h.x) - a0; const w = (v: number) => Math.atan2(Math.sin(v), Math.cos(v)); return w(da) - w(db); });
  const cerca = grupo.slice().sort((a, b) => dist(a.x, a.y, h.x, h.y) - dist(b.x, b.y, h.x, h.y));
  const t0 = j.t; let puestos = 0;
  orden.forEach((o, i) => {
    const an = a0 + (i - (n - 1) / 2) * paso, x = h.x + Math.cos(an) * MANADA_R, y = h.y + Math.sin(an) * MANADA_R;
    if (!pasable(z, x, y) || !lineaPasable(z, o.x, o.y, x, y) || !lineaLibre(z, x, y, h.x, h.y)) return;
    const rango = cerca.indexOf(o);
    (o as any).manada = { x, y, t0, suelta: t0 + 1.7 + Math.floor(rango / 2) * 0.8 + R() * 0.15, aulla: false, vida0: o.vida } as Manada; puestos++;
  });
  if (!puestos) return;
  const voz = cerca.find((o) => (o as any).manada) ?? m; (voz as any).manada.aulla = true;
  D?.sonar(j, 'aullido_manada', voz.x, voz.y, 0.85); anota('manada');
}
function pasoManada(j: Juego, m: Monstruo, obj: Ent, d: number, dt: number, lento: number): boolean {
  const q = m as any;
  if (q.manada === undefined) armarManada(j, m);
  const mn = q.manada as Manada | null; if (!mn || !D) return false;
  const voz = mn.aulla && j.t - mn.t0 < 0.9;
  if ((!voz && j.t >= mn.suelta) || d < 2.4 || m.vida < mn.vida0 - 0.01 || j.t - mn.t0 > 4.5 || obj !== j.heroe) {
    // (los que sueltan juntos arrancan con un gruñido corto: se oye que entran)
    if (j.t >= mn.suelta && R() < 0.5) D.sonar(j, 'grunido', m.x, m.y, 0.45);
    q.manada = null; return false;
  }
  if (voz) { m.acc = 'quieto'; D.girar(m, obj.x - m.x, obj.y - m.y, dt); return true; }
  if (dist(m.x, m.y, mn.x, mn.y) > 0.3) { D.mover(j, m, mn.x, mn.y, m.vel * lento * 0.85, dt, true); m.acc = 'caminar'; }
  else { m.acc = 'quieto'; D.girar(m, obj.x - m.x, obj.y - m.y, dt); }
  return true;
}

// ------------------------------------------------------------------ llamada
interface Llama { t: number; dur: number; camp: number; vida0: number; x1: number; y1: number }
function grupoDormido(j: Juego, m: Monstruo): Monstruo | null {
  let mejor: Monstruo | null = null, bd = 15;
  const elites = new Set<number>(); for (const o of j.monstruos) if (o.camp != null && o.calidad >= 1 && !o.muerto) elites.add(o.camp);
  for (const o of j.monstruos) {
    if (o.muerto || o.dueno || o.camp == null || o.camp === m.camp || elites.has(o.camp) || (o.estado !== 'dormido' && o.estado !== 'deambular')) continue;
    const d = dist(o.x, o.y, m.x, m.y); if (d < bd) { bd = d; mejor = o; }
  }
  return mejor;
}
function pasoLlamada(j: Juego, m: Monstruo, obj: Ent, d: number): boolean {
  const q = m as any; if (!D) return false;
  const ll = q.llama as Llama | undefined;
  if (ll) {
    if (m.acc === 'lanzar' && m.t < m.dur && m.vida >= ll.vida0 - 0.01) return false; // (la rama de lanzar de mundo.ts lleva el gesto)
    q.llama = undefined; (j as any).llamadaVista = { x0: m.x, y0: m.y, x1: ll.x1, y1: ll.y1, t: j.t, ok: false };
    if (m.vida < ll.vida0 - 0.01 || m.muerto) { D.letrero(j, m, ['¡Callado!', 'Silenced!'], '#e0d0a0'); anota('llamada_cortada'); return false; }
    // el grupo de al lado despierta y viene, escalonado
    for (const o of j.monstruos) if (o.camp === ll.camp && !o.muerto && !o.dueno && (o.estado === 'dormido' || o.estado === 'deambular')) {
      o.estado = 'perseguir'; o.objetivo = j.heroe; (o as any).alerta = 0.45 + Math.min(0.8, dist(o.x, o.y, ll.x1, ll.y1) * 0.08) + R() * 0.3; sustoDespertar(j, o, j.heroe, (o as any).alerta * 0.4);
    }
    (j as any).llamadaVista.ok = true; anota('llamada');
    return false;
  }
  if (q.llamo || obj !== j.heroe || d < 3 || m.calidad >= 2) return false;
  q.llamo = true;
  if (j.t - ((j as any).llamadaT ?? -99) < 10) return false;
  const o = grupoDormido(j, m); if (!o) return false;
  (j as any).llamadaT = j.t;
  q.llama = { t: 0, dur: 1.15, camp: o.camp!, vida0: m.vida, x1: o.x, y1: o.y } as Llama;
  m.acc = 'lanzar'; m.t = 0; m.dur = 1.15; m.golpeEn = 99; m.golpeo = true; m.dir = dirHacia(obj.x - m.x, obj.y - m.y); m.camino = null;
  D.sonar(j, 'llamada', m.x, m.y, 0.85); anota('llamada_empieza');
  return true;
}
const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'] as const;
function dirHacia(dx: number, dy: number) { const sx = dx - dy, sy = (dx + dy) / 2; return D8[(Math.round((Math.atan2(sy, sx) - Math.PI / 2) / (Math.PI / 4)) + 16) % 8] as any; }

// ------------------------------------------------------------------ aparecidas: atraviesan
interface Pasa { t: number; x0: number; y0: number; x1: number; y1: number }
const PASA_DUR = 0.6;
function pasoAparecida(j: Juego, m: Monstruo, obj: Ent, d: number, dt: number): boolean {
  if (!D || !firma('__aparecidaVieja')) return false;
  const q = m as any, z = j.zona;
  q.pasaCd = (q.pasaCd ?? 0.3 + R() * 0.4) - dt;
  if (q.pasa) return true;
  if (q.pasaCd > 0 || d > 2.4 || obj !== j.heroe || m.acc === 'lanzar' || m.acc === 'atacar') return false;
  // al otro lado del héroe; si no hay piso, a un costado
  const a = Math.atan2(obj.y - m.y, obj.x - m.x);
  for (const g of [0, 0.6, -0.6, 1.3, -1.3]) {
    const r = 3.4 + R() * 0.8, x = obj.x + Math.cos(a + g) * r, y = obj.y + Math.sin(a + g) * r;
    if (!pasable(z, x, y) || !lineaPasable(z, obj.x, obj.y, x, y)) continue;
    q.pasa = { t: 0, x0: m.x, y0: m.y, x1: x, y1: y } as Pasa; q.pasaCd = 5.5 + R() * 2;
    D.sonar(j, 'aparecida_pasa', m.x, m.y, 0.8); anota('aparecida');
    return true;
  }
  q.pasaCd = 1.5; return false;
}
/** El paso de la aparecida: se desvanece, cruza como bruma y vuelve a tomar cuerpo. */
function avanzarPasa(j: Juego, m: Monstruo, dt: number) {
  const q = m as any, p = q.pasa as Pasa; p.t += dt;
  const k = p.t / PASA_DUR;
  const mv = Math.max(0, Math.min(1, (k - 0.3) / 0.4)), e = mv * mv * (3 - 2 * mv);
  m.x = p.x0 + (p.x1 - p.x0) * e; m.y = p.y0 + (p.y1 - p.y0) * e;
  q.alfaCine = k < 0.3 ? 1 - (k / 0.3) * 0.85 : k < 0.7 ? 0.15 : 0.15 + ((k - 0.7) / 0.3) * 0.85;
  m.acc = 'quieto';
  if (D && R() < dt * 30) D.particulas(j, m.x, m.y, 1, 'humo', '#c8e0f0', 0.4, 30);
  if (k >= 1) { q.pasa = null; q.alfaCine = undefined; m.cd = Math.min(m.cd, 0.35); m.camino = null; D?.girar(m, j.heroe.x - m.x, j.heroe.y - m.y, 1); }
}

// ------------------------------------------------------------------ emboscada
interface Emb { fase: 'oculta' | 'aviso' | 'cae'; t: number }
const AVISO_CAE = 0.6, CAE = 0.38, ALTO_CAE = 140;
function pasoEmboscada(j: Juego, m: Monstruo, dt: number): boolean {
  const q = m as any;
  if (q.emb === undefined) {
    q.emb = null;
    const h = j.heroe;
    if (firma('__emboscadaVieja') && familiaDe(m) === 'emboscada' && m.calidad === 0 && m.estado === 'dormido' && j.zona.tipo === 'mazmorra' && dist(m.x, m.y, h.x, h.y) > 15
      && ((m.camp ?? m.id) * 7 + 3) % 10 < 6) { q.emb = { fase: 'oculta', t: 0 } as Emb; m.estado = 'surgir'; anota('emboscada_oculta'); }
  }
  const e = q.emb as Emb | null; if (!e || !D) return false;
  const h = j.heroe;
  if (e.fase === 'oculta') {
    const dh = dist(m.x, m.y, h.x, h.y);
    const grupo = m.camp != null && dh < 10 && j.monstruos.some((o) => o !== m && o.camp === m.camp && !o.muerto && o.estado === 'perseguir');
    if (!h.muerto && ((dh < 5.2 && lineaLibre(j.zona, m.x, m.y, h.x, h.y)) || grupo)) { e.fase = 'aviso'; e.t = R() * 0.25 - (grupo ? R() * 0.4 : 0); D.sonar(j, 'arana_cae', m.x, m.y, 0.7); }
    return true;
  }
  e.t += dt;
  if (e.fase === 'aviso') {
    if (e.t > 0 && R() < dt * 10) D.particulas(j, m.x, m.y, 1, 'humo', '#7a7060', 0.3, 120);
    if (e.t < AVISO_CAE) return true;
    e.fase = 'cae'; e.t = 0; m.estado = 'perseguir'; m.objetivo = h; m.acc = 'quieto'; m.dir = dirHacia(h.x - m.x, h.y - m.y); q.alto = ALTO_CAE;
    return true;
  }
  const k = Math.min(1, e.t / CAE); q.alto = ALTO_CAE * (1 - k * k);
  if (k < 1) return true;
  q.alto = 0; q.emb = null; q.alerta = 0.25; m.cd = Math.max(m.cd, 0.5);
  D.particulas(j, m.x, m.y, 8, 'humo', '#6a5a48', 1, 4); D.efecto(j, 'onda_aterrizaje', m.x, m.y, 0, 0.5); D.sonar(j, 'objeto_cae', m.x, m.y, 0.5); anota('emboscada_cae');
  return false;
}

// ------------------------------------------------------------------ ganchos
/** Antes de todo lo demás del monstruo vivo (después del frío y el aturdido): la emboscada y el paso de la aparecida. */
export function familiaAntes(j: Juego, m: Monstruo, dt: number): boolean {
  if (G.__familiasViejas || m.dueno) return false;
  const q = m as any;
  if (q.pasa) { avanzarPasa(j, m, dt); return true; }
  // (el rearmado terminó de pararse: sin esto la muerte seguía hacia adelante y se volvía a echar)
  if (q.rearmado && m.acc === 'morir' && !(q.surgiendo > 0)) { m.acc = 'quieto'; m.t = 0; }
  if (q.emb !== null) return pasoEmboscada(j, m, dt);
  return false;
}
/** En `pelear`, después del sobresalto: la manada, la llamada y la aparecida que atraviesa. */
export function familiaPelea(j: Juego, m: Monstruo, obj: Ent, d: number, dt: number, lento: number): boolean {
  if (G.__familiasViejas || m.dueno) return false;
  const f = familiaDe(m);
  if (f === 'manada' && firma('__manadaVieja')) return pasoManada(j, m, obj, d, dt, lento);
  if (f === 'llamada' && firma('__llamadaVieja')) return pasoLlamada(j, m, obj, d);
  if (f === 'aparecida') return pasoAparecida(j, m, obj, d, dt);
  return false;
}
/** Cada cuadro del héroe (después de vivirHeroe): el empujón, el agarre y los huesos que pisa. */
export function familiaHeroe(j: Juego, dt: number) {
  pasoEmpuje(j, dt);
  if (G.__familiasViejas) { (j as any).agarre = null; return; }
  pasoAgarre(j, dt); pasoRearme(j);
}

(globalThis as any).__familias = { cuenta, familiaDe };
