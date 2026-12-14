// Monstruos con firma y mods que se leen (13 dic 2026, rama `dinamica-monstruos`). Rick: "que el juego suba de nivel, incluidos los
// monstruos". Los 'normal' del acto 1 no hacían nada propio y 6 de los 10 mods eran solo números. Cada firma tiene su aviso (se ve y
// se oye) y su bandera `__...Viejo`; `__firmasViejas` apaga todo. Nada se guarda: el estado vive en `fm` de cada monstruo (memoria).
// Ganchos de una línea en mundo.ts: `firmaAntes` (después de las familias), `firmaRecibe` y `firmaInvulnerable` (danar), `firmaMuere`
// y `ardienteAviso` (morirMonstruo), `costeMas` (costoMana) y `firmaHeroe` (cada cuadro). El dibujo vive en render/firmas_mundo.ts.
//   - necrófago (`__necrofagoViejo`): se para junto a un muerto 1,5 s, se cura y crece; si le pegas, la comida se corta
//   - penitente (`__penitenteViejo`): bajo el 40 % de vida se azota y entra en frenesí (más rápido, pega más seguido, sangra)
//   - gárgola (`__gargolaViejo`): estatua invulnerable hasta que el héroe pasa cerca; despierta con aviso
//   - sin rostro (`__sinRostroViejo`): grito de 1 s que corta las mejoras del héroe o le sube el maná 3 s; pegarle lo corta
//   - desollado (`__desolladoViejo`): con poca vida huye, se lame y vuelve; si lo alcanzas mientras se lame no se cura
//   - guardia corrompido (`__guardiaViejo`): escudo que bloquea de frente (gira despacio y baja al pegar); rodéalo o rómpelo
//   - bandido (`__bandidoViejo`): huye cuando cae el élite de su grupo y vuelve
//   - mods: ardiente avisa 0,8 s antes de reventar (`__ardienteViejo`), eléctrico chispea y devuelve chispa (`__electricoViejo`),
//     teletransporta (`__teletransportaViejo`) y vengativo (`__vengativoViejo`) son nuevos
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaPasable, lineaLibre } from '../mundo/zona';

type Deps = {
  mover: (j: Juego, e: Ent, tx: number, ty: number, vel: number, dt: number, ultimo?: boolean) => boolean;
  sonar: (j: Juego, id: string, x: number, y: number, vol?: number) => void;
  particulas: (j: Juego, x: number, y: number, n: number, tipo: any, color: string, fuerza?: number, z?: number) => void;
  letrero: (j: Juego, e: Ent, txt: [string, string], color: string) => void;
  girar: (e: Ent, dx: number, dy: number, dt: number) => void;
  danar: (j: Juego, v: Ent, g: any) => number;
  recalc: (j: Juego) => void;
  area: (j: Juego, a: any) => void;
};
let D: Deps | null = null;
export function depsFirmas(d: Deps) { D = d; }
const G = globalThis as any;
const R = () => Math.random();
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
/** La firma `b` está encendida (ni la bandera general ni la suya). */
export const firmaOn = (b: string) => !G.__firmasViejas && !G[b];

/** Lo que se anota para las pruebas (`__firmas2.cuenta`). */
const cuenta: Record<string, number> = {};
const anota = (k: string) => { cuenta[k] = (cuenta[k] ?? 0) + 1; };

export interface Fm {
  necro?: boolean; peni?: boolean; garg?: boolean; sin?: boolean; desol?: boolean; guard?: boolean; band?: boolean; tele?: boolean; venga?: boolean; elec?: boolean;
  /** gárgola: sigue siendo estatua; `despierta` es el momento (j.t) en que empezó a despertar */
  estatua?: boolean; despierta?: number;
  come?: { fase: 'va' | 'come'; t: number; cad: Monstruo; vida0: number };
  comeCd?: number; crecio?: number; comio?: number; corto?: number;
  frenesi?: { fase: 'azota' | 'furia'; t: number; t0: number }; peniListo?: boolean;
  pulso?: { t: number; dur: number; vida0: number }; pulsoCd?: number; pulsoSale?: number; pulsoCorto?: number;
  huida?: { fase: 'corre' | 'lame' | 'vuelve'; t: number; dur: number; x1: number; y1: number; como: 'desollado' | 'bandido'; vida0: number; tPunto: number; t0: number };
  huyo?: boolean;
  guardia?: { a: number; rota: number; acum: number; bloqueoT: number; rotaT: number; aviso: boolean };
  tp?: { fase: 'aviso' | 'sale'; t: number; x0: number; y0: number; x1: number; y1: number }; tpCd?: number;
  fuerza?: { fin: number; dano0: [number, number]; vel0: number; t0: number };
  shockT?: number;
}
const fmDe = (m: Monstruo): Fm | null => {
  const q = m as any;
  if (q.fm === undefined) q.fm = iniciar(m);
  return q.fm;
};
function iniciar(m: Monstruo): Fm | null {
  const id = m.def.id, f: Fm = {};
  if (m.dueno || m.def.jefe || m.def.ia === 'jefe') return null;
  if (m.calidad <= 1) {
    if (id === 'necrofago' && firmaOn('__necrofagoViejo')) f.necro = true;
    if (id === 'penitente' && firmaOn('__penitenteViejo')) f.peni = true;
    if (id === 'sin_rostro' && firmaOn('__sinRostroViejo')) f.sin = true;
    if (id === 'guardia_corrupto' && firmaOn('__guardiaViejo')) { f.guard = true; f.guardia = { a: NaN, rota: 0, acum: 0, bloqueoT: -9, rotaT: -9, aviso: false }; }
  }
  if (m.calidad === 0) {
    if (id === 'gargola' && firmaOn('__gargolaViejo')) { f.garg = true; f.estatua = true; }
    if (id === 'desollado' && firmaOn('__desolladoViejo')) f.desol = true;
    if (id === 'bandido' && firmaOn('__bandidoViejo')) f.band = true;
  }
  if (m.mods.includes('teletransporta') && firmaOn('__teletransportaViejo')) f.tele = true;
  if (m.mods.includes('vengativo') && firmaOn('__vengativoViejo')) f.venga = true;
  if (m.mods.includes('electrico') && firmaOn('__electricoViejo')) f.elec = true;
  return Object.keys(f).length ? f : null;
}

const DV: Record<string, [number, number]> = { s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1], se: [1, 0] };
const angDe = (dx: number, dy: number) => Math.atan2(dy, dx);
function difAng(a: number, b: number) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
void DV;

/** El monstruo está quieto de verdad: no pega, no se sacude, no hace una maniobra ni un sobresalto. */
function libre(m: Monstruo): boolean {
  const q = m as any;
  return m.acc !== 'atacar' && m.acc !== 'lanzar' && m.acc !== 'herido' && !q.man && !q.aliento && !(q.surgiendo > 0) && !(q.alerta > 0)
    && !q.pasa && !q.manada && !q.llama && !(q.emb) && !q.nucleoT && m.aturdido <= 0 && m.congelado <= 0;
}

// ------------------------------------------------------------------ el gancho de cada cuadro
/** Después de las familias, antes de todo lo demás del monstruo vivo. Devuelve true si se hizo cargo del cuadro. */
export function firmaAntes(j: Juego, m: Monstruo, dt: number): boolean {
  if (!D || G.__firmasViejas || m.dueno) return false;
  const fm = fmDe(m); if (!fm) return false;
  const q = m as any, h = j.heroe;
  if (j.zona.tipo === 'pueblo') return false;
  // la furia del vengativo se acaba
  if (fm.fuerza && j.t >= fm.fuerza.fin) { m.dano = fm.fuerza.dano0; m.vel = fm.fuerza.vel0; fm.fuerza = undefined; }
  // la gárgola: estatua hasta que el héroe pasa cerca
  if (fm.estatua) {
    if (fm.despierta === undefined) {
      m.estado = 'dormido'; m.acc = 'quieto'; m.camino = null;
      if (!h.muerto && dist(m.x, m.y, h.x, h.y) < 4.6) {
        fm.despierta = j.t; D.sonar(j, 'gargola_despierta', m.x, m.y, 0.95); D.letrero(j, m, ['¡Cobra vida!', 'It lives!'], '#d8d0c0');
        D.particulas(j, m.x, m.y, 12, 'humo', '#8a8478', 1.1, 8); D.particulas(j, m.x, m.y, 8, 'chispa', '#b0a898', 1.4, 20); anota('gargola_despierta');
      }
      return true;
    }
    m.estado = 'dormido'; m.acc = 'quieto';
    if (j.t - fm.despierta < 0.8) { if (R() < dt * 22) D.particulas(j, m.x + (R() - 0.5), m.y + (R() - 0.5), 1, 'chispa', '#a89c88', 0.8, 10 + R() * 30); return true; }
    fm.estatua = false; m.estado = 'perseguir'; m.objetivo = h; q.alerta = 0.15; m.cd = Math.min(m.cd, 0.4); return false;
  }
  if (m.estado !== 'perseguir' && !fm.huida) return false;
  // lo que hace de a ratos
  if (fm.huida) return pasoHuida(j, m, fm, dt);
  if (fm.pulso) return pasoPulso(j, m, fm, dt);
  if (fm.tp) return pasoTp(j, m, fm, dt);
  if (fm.come) { if (pasoCome(j, m, fm, dt)) return true; }
  if (fm.frenesi?.fase === 'azota') return pasoAzota(j, m, fm, dt);
  if (fm.frenesi?.fase === 'furia') pasoFuria(j, m, fm, dt);
  if (fm.guard) pasoGuardia(j, m, fm, dt);
  if (h.muerto || m.objetivo !== h) return false;
  if (!libre(m)) return false;
  const d = dist(m.x, m.y, h.x, h.y);
  // el desollado y el penitente: la vida baja los cambia
  if (fm.desol && !fm.huyo && m.vida < m.vidaMax * 0.3 && d < 8) return empezarHuida(j, m, fm, 'desollado', 3.2, 1.35);
  if (fm.peni && !fm.peniListo && m.vida < m.vidaMax * 0.4 && m.vida > 0) {
    fm.peniListo = true; fm.frenesi = { fase: 'azota', t: 0, t0: j.t }; m.acc = 'lanzar'; m.t = 0; m.dur = 0.8; m.golpeo = true; m.golpeEn = 99; m.camino = null;
    D.girar(m, h.x - m.x, h.y - m.y, 1); D.sonar(j, 'penitente_azota', m.x, m.y, 0.9); D.letrero(j, m, ['¡Se azota!', 'Self-flogging!'], '#ff5a40'); anota('penitente_azota');
    return true;
  }
  // el sin rostro grita
  if (fm.sin) {
    fm.pulsoCd ??= j.t + 1.5 + R() * 1.5;
    if (j.t >= fm.pulsoCd && d < 8 && lineaLibre(j.zona, m.x, m.y, h.x, h.y)) {
      fm.pulso = { t: 0, dur: 1.0, vida0: m.vida }; m.acc = 'lanzar'; m.t = 0; m.dur = 1.0; m.golpeo = true; m.golpeEn = 99; m.camino = null;
      D.girar(m, h.x - m.x, h.y - m.y, 1); D.sonar(j, 'sin_rostro_grito', m.x, m.y, 1); anota('sin_rostro_grita');
      return true;
    }
  }
  // el que parpadea hasta el héroe
  if (fm.tele) {
    fm.tpCd ??= j.t + 2 + R() * 2;
    if (j.t >= fm.tpCd && d > 5.5 && d < 20) {
      let p: [number, number] | null = null;
      for (let k = 0; k < 12 && !p; k++) { const a = R() * Math.PI * 2, r = 1.5 + R(), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (pasable(j.zona, x, y) && lineaPasable(j.zona, h.x, h.y, x, y)) p = [x, y]; }
      if (p) { fm.tp = { fase: 'aviso', t: 0, x0: m.x, y0: m.y, x1: p[0], y1: p[1] }; m.acc = 'quieto'; m.camino = null; D.sonar(j, 'tp_aviso', m.x, m.y, 0.9); anota('tp_aviso'); return true; }
      fm.tpCd = j.t + 1.5;
    }
  }
  // el necrófago: el muerto más cercano, si el héroe no está encima
  if (fm.necro && (fm.comeCd ?? 0) <= j.t && d > 3.4) {
    let mejor: Monstruo | null = null, bd = 7;
    for (const c of j.monstruos) {
      if (!c.muerto || c.dueno || (c as any).usado || c.tMuerto > 560 || c.def.jefe || c.def.sonido !== 'carne' || (c as any).comiendo) continue;
      const dc = dist(c.x, c.y, m.x, m.y); if (dc < bd && dist(c.x, c.y, h.x, h.y) > 2.4) { bd = dc; mejor = c; }
    }
    if (mejor) { fm.come = { fase: 'va', t: 0, cad: mejor, vida0: m.vida }; (mejor as any).comiendo = true; anota('necro_va'); return pasoCome(j, m, fm, dt); }
    fm.comeCd = j.t + 1;
  }
  return false;
}

// ------------------------------------------------------------------ el necrófago come
function sueltaCad(c: Monstruo) { (c as any).comiendo = false; }
function pasoCome(j: Juego, m: Monstruo, fm: Fm, dt: number): boolean {
  const c = fm.come!, h = j.heroe, cad = c.cad;
  const fin = (cd: number) => { sueltaCad(cad); fm.come = undefined; fm.comeCd = j.t + cd; };
  if (!cad.muerto || (cad as any).usado || h.muerto || m.aturdido > 0 || m.congelado > 0) { fin(3); return false; }
  c.t += dt;
  if (c.fase === 'va') {
    if (c.t > 6 || dist(m.x, m.y, h.x, h.y) < 2.2 || m.acc === 'herido') { fin(3); return false; }
    const d = dist(m.x, m.y, cad.x, cad.y);
    if (d < 0.95) { c.fase = 'come'; c.t = 0; c.vida0 = m.vida; m.acc = 'atacar'; m.t = 0; m.dur = 0.75; m.golpeo = true; m.golpeEn = 99; m.camino = null; D!.sonar(j, 'necro_come', m.x, m.y, 0.85); anota('necro_come'); return true; }
    D!.mover(j, m, cad.x, cad.y, m.vel * 1.15, dt, true); m.acc = 'caminar'; if (m.t >= m.dur) m.t = 0;
    return true;
  }
  // comiendo: 1,5 s con la cabeza en el muerto; si le pegas se corta
  D!.girar(m, cad.x - m.x, cad.y - m.y, dt); m.acc = 'atacar'; if (m.t >= m.dur) m.t = 0; m.camino = null;
  if (m.vida < c.vida0 - 0.01) {
    D!.letrero(j, m, ['¡Se atraganta!', 'Chokes!'], '#d8e090'); D!.sonar(j, 'firma_corta', m.x, m.y, 0.7); fm.corto = j.t; anota('necro_cortado'); fin(4); m.acc = 'herido'; m.t = 0; m.dur = 0.3; return true;
  }
  if (R() < dt * 16) D!.particulas(j, cad.x + (R() - 0.5) * 0.4, cad.y + (R() - 0.5) * 0.4, 1, 'sangre', '#7a0808', 0.8, 14);
  if (c.t >= 1.5) {
    (cad as any).usado = true; cad.tMuerto = 999; sueltaCad(cad);
    m.vida = Math.min(m.vidaMax, m.vida + m.vidaMax * 0.4); fm.comio = j.t;
    if ((fm.crecio ?? 0) < 0.19) { fm.crecio = (fm.crecio ?? 0) + 0.06; m.escala *= 1.06; }
    D!.particulas(j, m.x, m.y, 8, 'chispa', '#b8e060', 1, 22); D!.letrero(j, m, ['¡Se cura!', 'Heals!'], '#b8e060'); anota('necro_cura');
    fm.come = undefined; fm.comeCd = j.t + 7 + R() * 3; m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.4);
    return false;
  }
  return true;
}

// ------------------------------------------------------------------ el penitente se azota
function pasoAzota(j: Juego, m: Monstruo, fm: Fm, dt: number): boolean {
  const f = fm.frenesi!; f.t += dt; m.acc = 'lanzar'; m.camino = null;
  if (R() < dt * 18) D!.particulas(j, m.x, m.y, 1, 'sangre', '#c01010', 1.1, 26 * (m.escala ?? 1));
  if (f.t < 0.8) return true;
  f.fase = 'furia'; f.t = 0; m.vel *= 1.4; m.acc = 'quieto'; m.t = 0; m.cd = Math.min(m.cd, 0.3); anota('penitente_furia');
  return false;
}
function pasoFuria(j: Juego, m: Monstruo, fm: Fm, dt: number) {
  // más seguido (el golpe sale un 45 % antes) y se desangra sin llegar a matarse
  if (m.cd > 0) m.cd -= dt * 0.45;
  if (m.vida > m.vidaMax * 0.05) m.vida = Math.max(m.vidaMax * 0.05, m.vida - m.vidaMax * 0.03 * dt);
  if (R() < dt * 7) D!.particulas(j, m.x, m.y, 1, 'sangre', '#a00c0c', 0.6, 22 * (m.escala ?? 1));
  void fm;
}

// ------------------------------------------------------------------ el sin rostro grita
function pasoPulso(j: Juego, m: Monstruo, fm: Fm, dt: number): boolean {
  const p = fm.pulso!, h = j.heroe; p.t += dt; m.acc = 'lanzar'; m.camino = null; D!.girar(m, h.x - m.x, h.y - m.y, dt);
  if (m.vida < p.vida0 - 0.01 || h.muerto) {
    fm.pulso = undefined; fm.pulsoCorto = j.t; fm.pulsoCd = j.t + 7 + R() * 3; m.acc = 'herido'; m.t = 0; m.dur = 0.3;
    D!.letrero(j, m, ['¡Callado!', 'Silenced!'], '#e0d0a0'); D!.sonar(j, 'firma_corta', m.x, m.y, 0.7); anota('sin_rostro_cortado'); return true;
  }
  if (p.t < p.dur) return true;
  fm.pulso = undefined; fm.pulsoCd = j.t + 13 + R() * 4; fm.pulsoSale = j.t; m.acc = 'quieto'; m.t = 0; m.cd = Math.max(m.cd, 0.5);
  if (dist(m.x, m.y, h.x, h.y) < 9.5) {
    const cortadas = Object.keys(h.buffs).filter((k) => h.buffs[k].t < 9000);
    if (cortadas.length) {
      for (const k of cortadas) delete h.buffs[k];
      D!.recalc(j); D!.letrero(j, h, ['¡Mejoras cortadas!', 'Buffs cut!'], '#b890f0'); anota('sin_rostro_corta_mejoras');
    } else {
      (h as any).costeMasT = j.t + 3; D!.letrero(j, h, ['Poderes caros (3 s)', 'Powers cost more (3 s)'], '#b890f0'); anota('sin_rostro_encarece');
    }
    (j as any).fmHeroe = { t0: j.t, dur: cortadas.length ? 0.9 : 3, tipo: cortadas.length ? 'mejoras' : 'mana' };
  }
  return false;
}
/** El maná cuesta más mientras dura el pulso del sin rostro. */
export const costeMas = (j: Juego) => (!G.__firmasViejas && !G.__sinRostroViejo && ((j.heroe as any).costeMasT ?? 0) > j.t ? 1.5 : 1);

// ------------------------------------------------------------------ el que parpadea
function pasoTp(j: Juego, m: Monstruo, fm: Fm, dt: number): boolean {
  const t = fm.tp!, h = j.heroe; t.t += dt; m.acc = 'quieto'; m.camino = null; const q = m as any;
  if (t.fase === 'aviso') {
    D!.girar(m, h.x - m.x, h.y - m.y, dt);
    q.alfaCine = 1 - 0.8 * Math.min(1, t.t / 0.6);
    if (t.t < 0.6) return true;
    D!.particulas(j, m.x, m.y, 8, 'chispa', '#80d0ff', 1.2, 24); m.x = t.x1; m.y = t.y1; t.fase = 'sale'; t.t = 0;
    D!.sonar(j, 'tp_llega', m.x, m.y, 0.95); D!.particulas(j, m.x, m.y, 10, 'chispa', '#80d0ff', 1.4, 24); D!.girar(m, h.x - m.x, h.y - m.y, 1); anota('tp_llega');
    return true;
  }
  q.alfaCine = 0.2 + 0.8 * Math.min(1, t.t / 0.3);
  if (t.t < 0.3) return true;
  q.alfaCine = undefined; fm.tp = undefined; fm.tpCd = j.t + 7 + R() * 3; m.cd = Math.max(m.cd, 0.4);
  return false;
}

// ------------------------------------------------------------------ huir y volver
function empezarHuida(j: Juego, m: Monstruo, fm: Fm, como: 'desollado' | 'bandido', dur: number, vel: number): boolean {
  fm.huida = { fase: 'corre', t: 0, dur, x1: m.x, y1: m.y, como, vida0: m.vida, tPunto: -9, t0: j.t }; fm.huyo = true; m.camino = null; (m as any).velHuida = vel;
  m.acc = 'correr' as any; m.t = 0;
  D!.letrero(j, m, como === 'bandido' ? ['¡Sálvese quien pueda!', 'Run for it!'] : ['¡Huye!', 'It flees!'], como === 'bandido' ? '#e0c070' : '#ff8a70');
  D!.sonar(j, como === 'bandido' ? 'bandido_huye' : 'desollado_huye', m.x, m.y, 0.9); anota('huye_' + como);
  return true;
}
function puntoLejos(j: Juego, m: Monstruo): [number, number] | null {
  const h = j.heroe, a0 = Math.atan2(m.y - h.y, m.x - h.x);
  for (const r of [10, 7, 5]) for (const g of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]) {
    const x = m.x + Math.cos(a0 + g) * r, y = m.y + Math.sin(a0 + g) * r;
    if (pasable(j.zona, x, y) && lineaPasable(j.zona, m.x, m.y, x, y)) return [x, y];
  }
  return null;
}
function terminaHuida(j: Juego, m: Monstruo, fm: Fm) {
  fm.huida = undefined; m.estado = 'perseguir'; m.objetivo = j.heroe; (m as any).alerta = 0.3; m.cd = Math.max(m.cd, 0.5); m.camino = null; m.acc = 'quieto'; m.t = 0;
  (m as any).velHuida = undefined; anota('vuelve');
}
function pasoHuida(j: Juego, m: Monstruo, fm: Fm, dt: number): boolean {
  const u = fm.huida!, h = j.heroe; u.t += dt; m.estado = 'perseguir';
  if (h.muerto) { terminaHuida(j, m, fm); return true; }
  if (u.fase === 'corre') {
    if (j.t - u.tPunto > 0.5) { const p = puntoLejos(j, m); u.tPunto = j.t; if (p) { u.x1 = p[0]; u.y1 = p[1]; } else { if (u.como === 'desollado') { u.fase = 'lame'; u.t = 0; u.vida0 = m.vida; } else terminaHuida(j, m, fm); return true; } }
    D!.mover(j, m, u.x1, u.y1, m.vel * ((m as any).velHuida ?? 1.3), dt); m.acc = 'correr' as any; if (m.t >= m.dur) m.t = 0;
    if (u.t >= u.dur || dist(m.x, m.y, h.x, h.y) > 14) {
      if (u.como === 'desollado') { u.fase = 'lame'; u.t = 0; u.vida0 = m.vida; m.acc = 'quieto'; m.t = 0; D!.sonar(j, 'desollado_lame', m.x, m.y, 0.6); }
      else terminaHuida(j, m, fm);
    }
    return true;
  }
  // se lame las heridas 1,6 s (si lo alcanzas y le pegas, no se cura)
  m.acc = 'quieto'; m.camino = null;
  if (m.vida < u.vida0 - 0.01) { D!.letrero(j, m, ['¡Sin lamerse!', 'No time to lick!'], '#d8e090'); D!.sonar(j, 'firma_corta', m.x, m.y, 0.6); fm.corto = j.t; terminaHuida(j, m, fm); return true; }
  if (u.t >= 1.6) { m.vida = Math.min(m.vidaMax, m.vida + m.vidaMax * 0.3); fm.comio = j.t; D!.particulas(j, m.x, m.y, 8, 'chispa', '#ff9ab0', 0.9, 24); terminaHuida(j, m, fm); anota('desollado_cura'); }
  return true;
}
/** Cuando cae un élite, los bandidos de su grupo salen corriendo; y los vengativos de al lado se enfurecen. */
export function firmaMuere(j: Juego, m: Monstruo) {
  if (!D || G.__firmasViejas || m.dueno || (m.calidad < 1 && !m.def.jefe && !m.jefeZona)) return;
  for (const o of j.monstruos) {
    if (o === m || o.muerto || o.dueno) continue;
    const mismo = (m.camp != null && o.camp === m.camp) || o.lider === m || m.lider === o.lider && !!o.lider;
    const fm = fmDe(o); if (!fm) continue;
    if (fm.band && !fm.huyo && !fm.huida && o.estado === 'perseguir' && (mismo || dist(o.x, o.y, m.x, m.y) < 10) && dist(o.x, o.y, j.heroe.x, j.heroe.y) < 22) empezarHuida(j, o, fm, 'bandido', 4.5, 1.3);
    if (fm.venga && (mismo || dist(o.x, o.y, m.x, m.y) < 7)) {
      if (o.estado === 'dormido' || o.estado === 'deambular') { o.estado = 'perseguir'; o.objetivo = j.heroe; }
      if (!fm.fuerza) { fm.fuerza = { fin: j.t + 6, dano0: o.dano, vel0: o.vel, t0: j.t }; o.dano = [o.dano[0] * 1.4, o.dano[1] * 1.4]; o.vel *= 1.25; D.letrero(j, o, ['¡Venganza!', 'Vengeance!'], '#ff4040'); D.sonar(j, 'vengativo_ruge', o.x, o.y, 0.95); anota('vengativo'); }
      else fm.fuerza.fin = j.t + 6;
      D.particulas(j, o.x, o.y, 8, 'brasa', '#ff3020', 1, 24);
    }
  }
}

// ------------------------------------------------------------------ el guardia y su escudo
const FRENTE = 1.0; // (medio ángulo del escudo, radianes)
const GIRO_ESCUDO = 1.5; // (radianes por segundo)
function pasoGuardia(j: Juego, m: Monstruo, fm: Fm, dt: number) {
  const g = fm.guardia!, h = j.heroe, hacia = angDe(h.x - m.x, h.y - m.y);
  if (!Number.isFinite(g.a)) g.a = hacia;
  if (j.t < g.rota) return;
  if (g.rota && j.t >= g.rota) { g.rota = 0; g.acum = 0; anota('guardia_se_rearma'); }
  if (m.acc === 'atacar' || m.acc === 'lanzar') return; // (al pegar baja el escudo: el instante para castigarlo)
  const d = difAng(hacia, g.a), paso = GIRO_ESCUDO * dt;
  g.a += Math.abs(d) <= paso ? d : Math.sign(d) * paso;
}
/** El golpe que le llega a un monstruo con firma: el escudo del guardia lo frena (de frente), el que chispea devuelve. Devuelve el daño que entra. */
export function firmaRecibe(j: Juego, m: Monstruo, g: any, total: number, crit: boolean): number {
  const fm = (m as any).fm as Fm | null | undefined; if (!fm || !D || total <= 0) return total;
  const h = j.heroe;
  if (fm.guard && fm.guardia && j.t >= fm.guardia.rota && m.acc !== 'atacar' && m.acc !== 'lanzar' && m.acc !== 'herido' && Number.isFinite(fm.guardia.a)) {
    const o = (g.fuente as Ent | undefined) ?? h, ang = angDe(o.x - m.x, o.y - m.y);
    if (Math.abs(difAng(ang, fm.guardia.a)) < FRENTE) {
      const gu = fm.guardia; gu.acum += total * (crit ? 2 : 1); gu.bloqueoT = j.t; total *= 0.25;
      D.sonar(j, 'escudo_bloquea', m.x, m.y, 0.8); D.particulas(j, m.x + Math.cos(gu.a) * 0.7, m.y + Math.sin(gu.a) * 0.7, 4, 'chispa', '#d8e0e8', 1.2, 24);
      if (!gu.aviso) { gu.aviso = true; D.letrero(j, m, ['Escudo: rodéalo', 'Shielded: flank it'], '#c8d4e0'); }
      anota('guardia_bloquea');
      if (gu.acum >= m.vidaMax * 0.55) {
        gu.rota = j.t + 3.2; gu.rotaT = j.t; gu.acum = 0; m.aturdido = Math.max(m.aturdido, 0.8); m.acc = 'herido'; m.t = 0; m.dur = 0.5;
        D.letrero(j, m, ['¡Guardia rota!', 'Guard broken!'], '#ffd060'); D.sonar(j, 'escudo_rompe', m.x, m.y, 0.95); D.particulas(j, m.x + Math.cos(gu.a) * 0.7, m.y + Math.sin(gu.a) * 0.7, 10, 'chispa', '#c0c8d0', 1.6, 24); anota('guardia_rota');
      }
    }
  }
  if (m.mods.includes('electrico') && firmaOn('__electricoViejo') && g.deHeroe && g.fuente === h && !h.muerto && dist(m.x, m.y, h.x, h.y) < 2.8 && j.t - (fm.shockT ?? -9) > 1.4) {
    fm.shockT = j.t; ((j as any).fmArcos ??= []).push({ x0: m.x, y0: m.y, x1: h.x, y1: h.y, t0: j.t, dur: 0.3, s: Math.floor(R() * 1e6) });
    D.sonar(j, 'chispa_elec', m.x, m.y, 0.8); anota('electrico_devuelve');
    D.danar(j, h, { min: m.dano[0] * 0.4, max: m.dano[1] * 0.4, elem: 'rayo', deHeroe: false, fuente: m, sinFallo: true });
  }
  return total;
}
/** La gárgola dormida no siente nada: ni el golpe, ni el fuego, ni el área. */
export function firmaInvulnerable(j: Juego, m: Monstruo): boolean {
  const fm = (m as any).fm as Fm | null | undefined; if (!fm?.estatua || G.__firmasViejas) return false;
  if (D) { D.letrero(j, m, ['Piedra', 'Stone'], '#b0a898'); if (R() < 0.5) { D.particulas(j, m.x, m.y, 3, 'chispa', '#a89c88', 0.8, 26); D.sonar(j, 'golpe_metal', m.x, m.y, 0.5); } }
  anota('estatua_golpeada');
  return true;
}

// ------------------------------------------------------------------ mods
/** El ardiente avisa antes de reventar: 0,8 s con el aro que crece y el cuerpo que se enciende. Devuelve true si se hizo cargo. */
export function ardienteAviso(j: Juego, m: Monstruo): boolean {
  if (!D || !firmaOn('__ardienteViejo')) return false;
  ((j as any).fmAvisos ??= []).push({ tipo: 'ardiente', x: m.x, y: m.y, t0: j.t, dur: 0.8, r: 2, boom: false });
  D.area(j, { x: m.x, y: m.y, radio: 2, dano: [m.dano[0], m.dano[1] * 1.2], elem: 'fuego', t: 0, dur: 0.4, tick: 1, prox: 0.02, deHeroe: false, efecto: 'explosion_fuego', retraso: 0.8 });
  D.sonar(j, 'ardiente_aviso', m.x, m.y, 0.95); anota('ardiente_aviso');
  return true;
}
/** Cada cuadro del héroe: lo que se anuncia y lo que se apaga. */
export function firmaHeroe(j: Juego, _dt: number) {
  const q = j as any;
  if (q.fmAvisos?.length) {
    for (const a of q.fmAvisos) { if (!a.boom && j.t - a.t0 >= a.dur) { a.boom = true; D?.sonar(j, 'explosion', a.x, a.y, 0.8); j.sacudida = Math.max(j.sacudida, 0.12); } }
    q.fmAvisos = q.fmAvisos.filter((a: any) => j.t - a.t0 < a.dur + 0.6);
  }
  if (q.fmArcos?.length) q.fmArcos = q.fmArcos.filter((a: any) => j.t - a.t0 < a.dur);
  if (q.fmHeroe && j.t - q.fmHeroe.t0 > q.fmHeroe.dur + 0.3) q.fmHeroe = null;
}

G.__firmas2 = { cuenta, fm: (m: Monstruo) => (m as any).fm };
