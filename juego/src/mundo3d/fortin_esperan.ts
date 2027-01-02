// Los que esperan en el Fortín de Vel: Kari en la empalizada, que silba dos notas y escucha; Ulfar, sentado de espaldas; Orm, que cuenta arneses; sus siete perros, que no ladran nunca: dejan lo que hacían, se paran y te miran la boca; la Vieja, que se sienta sola en su banco;
// y el marinero de Oyá, que patea el piso en el muelle. Los cuerpos: kari.py, ulfar.py, orm.py, marinero.py y perros_fortin.py. Con `__fortinPrestados` (antes de cargar) todo esto no corre y están los de antes.
import { cel, type P2 } from './fortin_forma';
import type { Guion3D } from './guion3d';
import type { Juego, Npc } from '../juego/mundo';
import type { Vecino } from './gente3d';
import { NUBE } from './volumen';

/** `__fortinPrestados` (antes de cargar): los cuerpos prestados de antes, y nada de lo de acá. */ export const SIN_ELLOS = !!(globalThis as any).__fortinPrestados;
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), lim = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x));
/** Un rumbo dicho en la pantalla (a la derecha, para abajo), como lo giran los cuerpos. */ const giroDe = (m: P2) => Math.atan2(m[0] + m[1], m[1] - m[0]), difer = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ------------------------------------------------------------------ los siete perros
interface Perro4 { en: P2; mira: P2; /** lo suyo, cuando no hay nadie */ base: string; /** de noche */ noche: string; /** a cuántas celdas te siente, y cuánto tarda en pararse */ oye: number; tarda: number }
/** En el orden de `SIETE` en perros_fortin.py. */
export const PERROS4: Perro4[] = [
  /* el que guía: sentado delante de la puerta, mirando el clavo donde cuelga un collar solo */ { en: [59.7, 11.2], mira: [-0.1, -1], base: 'pide', noche: 'pide', oye: 8, tarda: 0.35 },
  /* los dos hermanos: uno le lava la cara al otro */ { en: [62.55, 18.9], mira: [1, 0.06], base: 'lame', noche: 'echado', oye: 7, tarda: 0.55 }, { en: [64.42, 18.95], mira: [-1, 0.1], base: 'lamido', noche: 'echado', oye: 7, tarda: 0.9 },
  /* el del ojo celeste: el primero que te siente */ { en: [65.4, 14.2], mira: [-0.8, 0.6], base: 'sentado', noche: 'sentado', oye: 11, tarda: 0.05 }, /* el viejo: duerme, y es el último en pararse */ { en: [57.3, 18.9], mira: [0.5, 0.86], base: 'echado', noche: 'echado', oye: 6.5, tarda: 1.5 },
  /* la chica: no le saca los ojos a los arneses de Orm, y se te acerca */ { en: [59.3, 18.3], mira: [0.62, -0.78], base: 'pide', noche: 'echado', oye: 7.5, tarda: 0.2 }, /* el que cojea: va y viene */ { en: [62, 13.9], mira: [1, 0.2], base: 'cojo', noche: 'echado', oye: 7, tarda: 0.6 }];
/** Por dónde va y viene el que cojea. */ const VUELTA: P2[] = [[62, 13.9], [63.6, 12.2], [61.6, 11.9]];
/** Los que esperan y no salen de la tabla de la gente: van al plano (a4_fortin.ts). */
export const vecinosQueEsperan = (hacia: (m: P2) => [number, number]): Vecino[] => [...PERROS4.map((p, i) => { const [x, y] = cel(...p.en); return { id: 'perros_fortin', x, y, mira: hacia(p.mira), v: i, de: 'perro' + i, fijo: true } as unknown as Vecino; }), { id: 'vieja', x: -60, y: -60, mira: hacia([0, -1]), fijo: true, de: 'vieja' } as unknown as Vecino, { id: 'ulfar', x: -60, y: -60, mira: hacia([0, -1]), fijo: true, de: 'ulfar' } as unknown as Vecino];
type Paso5 = { espera: number } | { clip: string; t: number; queda: string } | { gira: number | 'h' } | { a: P2; v: number } | { arrima: number; v: number };
interface Can { ojo: boolean; cola: Paso5[]; t: number; lejos: number; /** en qué postura está */ en: string; fuera: boolean; rato: number; iv: number; pisa: number }

interface Pueblo { busca(j: Juego, id: string): Npc | undefined; /** 0 la tarde, 1 la noche */ osc(): number; fase(): string; /** todavía espera a su papá */ espera(): boolean }
export interface Esperan { hace(j: Juego, n: Npc, q: any, id: string, dt: number, d: number): boolean; paso(j: Juego, dt: number): void; /** las dos notas de Kari, y lo que viene después */ silba(j: Juego, n: Npc, x: number, y: number, v: number): void }
export function losQueEsperan(g: Guion3D, C: Pueblo): Esperan | null {
  if (SIN_ELLOS) return null; const M = g.M, K: Can[] = [], actor = (n?: Npc) => (n ? (M as any).actores?.get(n) : undefined) as { c: { arriba?: { c: { n: string; dur: number }; t: number } }; visible: boolean } | undefined;
  const calla = (j: Juego, n: any) => { if (n.hablaHasta && j.t > n.hablaHasta) { n.habla = undefined; n.hablaHasta = 0; } }, mirando = (n: Npc, o: { x: number; y: number }) => Math.atan2(o.x - n.x, o.y - n.y);
  const gira = (q: any, r: number, k: number) => { const d = difer(r, q.giro); q.giro += lim(-k, k, d); return Math.abs(d) < 0.1; };
  /** Cómo se llega a una postura desde parado. */ const entra = (que: string): Paso5[] => (que === 'echado' ? [{ clip: 'echarse', t: 3.6, queda: que }] : que === 'quieto' || que === 'lame' || que === 'cojo' ? [{ clip: que, t: 0.1, queda: que }] : [{ clip: 'sentarse', t: 0.88, queda: que }]);
  const perro = (j: Juego, n: Npc, q: any, i: number, dt: number, d: number): boolean => {
    const P = PERROS4[i], h = j.heroe as any, noche = C.osc() > 0.55, base = noche ? P.noche : P.base, pie = i === 6 ? 'cojo' : 'mira', anda = i === 6 ? 'anda_cojo' : undefined; const c = (K[i] ??= { ojo: false, cola: [], t: 0, lejos: 0, en: base, fuera: false, rato: rnd(6, 16), iv: 0, pisa: 0 }), sig = () => { c.cola.shift(); c.t = 0; };
    calla(j, n); q.modo = 'suyo'; q.vel = 1; q.ve = null;
    if (d < (c.ojo ? P.oye + 2.5 : P.oye)) { c.lejos = 0; if (!c.ojo) { c.ojo = true; c.t = 0; c.cola = [{ espera: P.tarda }, ...(c.en === 'echado' ? [{ clip: 'levantarse', t: 1.42, queda: 'quieto' } as Paso5] : []), ...(c.en === 'echado' && i === 4 ? [{ clip: 'sacudirse', t: 2.2, queda: 'quieto' } as Paso5] : []), { gira: 'h' }]; } }
    else if (c.ojo && (c.lejos += dt) > 2.6) { c.ojo = false; c.t = 0; c.en = 'quieto'; c.cola = [...(c.fuera ? [{ a: P.en, v: i === 6 ? 0.56 : 1.25 } as Paso5] : []), { gira: giroDe(P.mira) }]; c.fuera = false; }
    if (!c.cola.length && !c.ojo && c.en !== base) { c.t = 0; c.cola = c.en === 'echado' ? [{ clip: 'levantarse', t: 1.42, queda: 'quieto' }, { gira: giroDe(P.mira) }] : entra(base); }
    /* lo de cada uno cuando no pasa nada: uno va y viene, otro se rasca, a otro se le junta nieve */ if (!c.cola.length && !c.ojo && !noche && (c.rato -= dt) <= 0) { c.rato = rnd(9, 20); c.t = 0; if (i === 6) { c.iv = (c.iv + 1) % VUELTA.length; c.fuera = c.iv !== 0; c.cola = [{ a: VUELTA[c.iv], v: 0.56 }, { gira: giroDe([rnd(-1, 1), rnd(0.2, 1)]) }]; } else if (i === 3) c.cola = [{ clip: 'rasca', t: 2.3, queda: 'sentado' }]; else if (i === 1 && R() < 0.5) c.cola = [{ clip: 'sacudirse', t: 2.2, queda: 'lame' }]; }
    const p = c.cola[0];
    if (p) {
      c.t += dt; if ('espera' in p) { q.clip = c.en; q.ve = h; if (c.t >= p.espera) sig(); } else if ('clip' in p) { q.clip = p.clip; if (c.t >= p.t) { c.en = p.queda; sig(); } }
      else if ('gira' in p) { const r = p.gira === 'h' ? mirando(n, h) : p.gira, l = Math.abs(difer(r, q.giro)); c.en = 'quieto'; q.ve = p.gira === 'h' ? h : null; if (l < 0.25) { q.clip = pie === 'mira' && !c.ojo ? 'quieto' : pie; if (gira(q, r, dt * 1.2) || c.t > 3) sig(); } else { /* da sus pasos en el sitio: no patina */ q.clip = 'caminar'; q.vel = 0.95; gira(q, r, dt * 2.1); } }
      else { const [x, y] = 'a' in p ? cel(...p.a) : [h.x, h.y], l = Math.hypot(x - n.x, y - n.y), falta = 'a' in p ? l : l - p.arrima, [ox, oy] = cel(...P.en); c.en = 'quieto'; if (falta < 0.08 || c.t > 9 || ('arrima' in p && Math.hypot(n.x - ox, n.y - oy) > 3.4)) { sig(); return true; } q.modo = 'anda'; q.clip = anda; const v = Math.min(falta, p.v * dt); if (Math.abs(difer(mirando(n, { x, y }), q.giro)) < 0.9) { n.x += ((x - n.x) / l) * v; n.y += ((y - n.y) / l) * v; } gira(q, mirando(n, { x, y }), dt * 3); }
      return true;
    }
    if (c.ojo) { q.ve = h; q.clip = pie; if (Math.abs(difer(mirando(n, h), q.giro)) > 0.6) { c.t = 0; c.cola = [{ gira: 'h' }]; } else if (i === 5 && d > 3.1 && d < 8 && R() < dt * 0.8) { const [ox, oy] = cel(...P.en); if (Math.hypot(n.x - ox, n.y - oy) < 2.6) { c.fuera = true; c.t = 0; c.cola = [{ arrima: 2.5, v: 1.25 }]; } } return true; }
    q.clip = c.en; if (q.giro !== undefined && c.en !== 'echado') gira(q, giroDe(i === 6 && c.fuera ? [0.3, 1] : P.mira), i === 6 ? 0 : dt * 0.4);
    /* la lengua y la cara, a la vez */ if (i === 2 && K[1]?.en === 'lame') { const a = actor(C.busca(j, 'perro1'))?.c.arriba, b = actor(n)?.c.arriba; if (a?.c.n === 'lame' && b?.c.n === 'lamido') b.t = a.t; } return true;
  };
  // ------------------------------------------------------------------ la gente
  const S = { /** quería silbar y estaba hablando: cuando termine */ debe: null as null | [Npc, number, number, number], silba: -1, dijo: 0, contesta: false, oidas: 0, x: 0, y: 0, v: 0, puntas: -1, vieja: 'sentado', tv: 8, sus: 0, habla: new Map<Npc, string>() };
  /** El que habla, habla con todo el cuerpo: deja lo suyo, mira al que pasa y mueve las manos lo que dura lo que dice. */
  const habla = (j: Juego, n: any, q: any, dt: number, vuelta = true): boolean => { calla(j, n); if (!n.habla) { S.habla.delete(n); return false; } if (!S.habla.has(n)) S.habla.set(n, R() < 0.5 ? 'hablar' : 'hablar_2'); q.modo = 'suyo'; q.clip = S.habla.get(n); q.ve = vuelta ? j.heroe : null; q.vel = 1; if (vuelta) gira(q, mirando(n, j.heroe), dt * 3); return true; };
  const hace = (j: Juego, n: Npc, q: any, id: string, dt: number, d: number): boolean => { const r = suyo(j, n, q, id, dt, d), N = n as any; /* (al terminar lo de acá vuelve a su oficio: si no, el pueblo le seguía repitiendo el último gesto) */ if (!r && N.mio) { q.clip = undefined; q.espera = 0; } N.mio = r; return r; };
  const suyo = (j: Juego, n: Npc, q: any, id: string, dt: number, d: number): boolean => {
    const m = /^perro(\d)$/.exec(id); if (m) return perro(j, n, q, +m[1], dt, d); const N = n as any;
    if (id === 'kari') { /* silbando, escuchando y de puntillas no está para nadie */ N.aguanta = S.silba > 2.0 && S.silba < 4.5; if (S.puntas >= 0) { q.modo = 'suyo'; q.clip = 'puntas'; q.ve = null; return true; } if (S.silba >= 0) { q.modo = 'suyo'; q.clip = 'silbar'; q.ve = null; return true; } return habla(j, n, q, dt); }
    if (id === 'orm' || id === 'marinero') return habla(j, n, q, dt);
    if (id === 'ulfar') { /* contesta sin darse vuelta */ if (q.dice && d < 5.5 && j.t - q.dijo > 30 && !N.habla && R() < dt * 0.6) { q.dijo = j.t; N.habla = q.dice[Math.floor(R() * q.dice.length)][j.idi === 1 ? 1 : 0]; N.hablaHasta = j.t + 5; } q.giro = giroDe([0, -1]); if (habla(j, n, q, dt, false)) return true; q.modo = 'suyo'; q.ve = null; q.clip = C.osc() > 0.55 && d > 4 ? 'manos_cara' : d < 5 ? 'escuchar' : 'quieto'; return true; }
    if (id === 'vieja') { /* sola en su banco: un rato derecha, y después apoya la cabeza y suspira */ calla(j, n); q.modo = 'suyo'; q.ve = d < 5 ? j.heroe : null; if ((S.tv -= dt) <= 0) { S.vieja = S.vieja === 'apoya' ? 'sentado' : 'apoya'; S.tv = S.vieja === 'apoya' ? rnd(11, 19) : rnd(7, 12); if (S.vieja === 'apoya') S.sus = 1.5; } q.clip = S.vieja; gira(q, giroDe([0.12, -1]), dt * 2); if (S.sus > 0 && (S.sus -= dt) <= 0) { const a = actor(n) as any, p = a?.c.hueso?.('cabeza'); g.suena('perro_suspira', n.x, n.y, 0.16, 1); if (p && a.visible) for (let i = 0; i < 3; i++) M.poder?.nubes.echa({ x: p.x, y: p.y - 0.1, z: p.z, r: 0.13, dur: 1.6 + i * 0.3, cl: NUBE.vapor, k: 0.5, crece: 1.9, vy: 0.14, vx: rnd(-0.1, 0.1), vz: -0.3 } as any); } return true; }
    return false;
  };
  const api: Esperan = { hace,
    silba(j, n, x, y, v) { const q = (n as any).g3, h = j.heroe, d = Math.hypot(h.x - n.x, h.y - n.y); S.x = x; S.y = y; S.v = v; S.dijo = 0; if (q?.modo === 'anda' || (n as any).habla) { S.debe = [n, x, y, v]; return; } S.debe = null; S.silba = 0; S.puntas = -1; if (d < 14) S.oidas++; else S.oidas = 0; S.contesta = d < 14 && S.oidas >= 2 && S.oidas % 2 === 0 && C.espera(); },
    paso(j, dt) {
      if (S.puntas >= 0 && (S.puntas += dt) > 4.5) S.puntas = -1; if (S.debe && !(S.debe[0] as any).habla && (S.debe[0] as any).g3?.modo !== 'anda') { const [n, x, y, v] = S.debe; S.debe = null; api.silba(j, n, x, y, v); } if (S.silba < 0) return; const a = S.silba, t = (S.silba += dt), en = (q: number) => a < q && t >= q;
      if (en(0.55)) g.suena('silbato', S.x, S.y, S.v, 1); if (en(0.97)) g.suena('silbato_largo', S.x, S.y, S.v, 1.27);
      /* de allá arriba, una octava más abajo, casi no se oye. Solo si uno se quedó con él */ if (S.contesta) { const h = j.heroe, [ax, ay] = [h.x - 15, h.y - 15]; if (en(2.95)) g.suena('silbato', ax, ay, 0.11, 0.5); if (en(3.42)) g.suena('silbato_largo', ax, ay, 0.11, 0.635); if (en(3.9)) { S.silba = -1; S.puntas = 0; S.contesta = false; return; } }
      if (t > 5.3) S.silba = -1;
    } }; return api;
}
