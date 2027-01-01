// La guardia (1 ene 2027): con un enemigo que ya los vio cerca, los héroes dejan de pasear. Acá se decide cuándo entran, a quién le dan la cara, a quién miran, cuándo corren para irse y cómo sueltan la pelea. Cómo se mueve cada uno: guardia_cuerpo.ts.
// Es cómo se ve: ni la velocidad, ni el daño, ni a quién se le pega pasan por acá. `__sinGuardia` vuelve a lo de antes.
//   - Entra con uno que lo persigue a menos de `CERCA` celdas. Sale medio segundo después de que no quede ninguno a menos de `LEJOS`.
//   - El corte: el que CORRE alejándose (a más de `HUYE` grados del más cercano, más de un suspiro) da la espalda y corre como siempre. Caminando, o corriendo de lado o hacia él, no se la da nunca.
import type { Ent, Juego, Monstruo } from '../juego/mundo';
import type { Actor, Suceso } from './actores';
import type { Clip } from './cuerpo';
import type { Terreno } from './terreno';
import { CuerpoEnGuardia, GUARDIAS, type Orden } from './guardia_cuerpo';
import { Clavos } from './pies_clavados3d';
import { Falda } from './tela_choca3d';

export const CERCA = 14, LEJOS = 16.5, HUYE = [118, 98], SUSPIRO = 0.16, SALIDA = 0.5;
const G = globalThis as any, GR = Math.PI / 180, vuelta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), sua = (x: number) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
interface Estado { c: CuerpoEnGuardia; /** hay pelea */ activa: boolean; /** su movimiento es el que manda ahora */ dentro: boolean; k: number; /** cuánto lleva soltándola, o -1 */ sale: number; /** el más cercano y al que le mira la cara */ presa: Ent | null; ojo: Ent | null; tOjo: number; /** desde cuándo no ve a nadie */ solo: number; /** corre para irse */ huye: boolean; tH: number; /** hace cuánto se dio vuelta */ tV: number; vx: number; vz: number; /** cuántos tiene encima (0 a 1) */ susto: number; /** hacia dónde quedó al terminar, mientras no se mueva */ queda: number | null; o: Orden; antes: Map<Ent, [number, number, number]>; falda: Falda; clavos: Clavos; /** lo que mide el piso bajo sus pies */ alt: (x: number, z: number) => number; t: Terreno | null; /** frenando en seco, sin pelea: cuánto lleva (s), o -1 */ para: number; venia: number; /** el último golpe que sintió */ dio: number; /** toma algo o abre algo, sin pelea */ mano: Orden['mano'] }
const DE = new WeakMap<Actor, Estado>();
/** La izquierda va a donde está lo que toma (mundo.ts) o la tapa que levanta (cofres3d.ts). No espera nadie: lo tomado ya es suyo, y si se mueve se corta. */
let MANO: { que: 'recoge' | 'abre'; x: number; z: number } | null = null; G.__mano3 = (que: 'recoge' | 'abre', x: number, z: number) => { MANO = { que, x, z }; };
const de = (a: Actor): Estado | null => { let E = DE.get(a); if (!E) { if (!GUARDIAS[a.id] || !a.c.md.clips.has('quieto')) return null; E = { para: -1, venia: 0, c: new CuerpoEnGuardia(a.c), falda: new Falda(a.c), clavos: new Clavos(a.c), alt: () => a.y, t: null, activa: false, dentro: false, k: 0, sale: -1, presa: null, ojo: null, tOjo: 0, solo: 9, huye: false, tH: 0, tV: 9, vx: 0, vz: 0, susto: 0, queda: null, o: { x: 0, z: 0, giro: 0, vx: 0, vz: 0, k: 0, susto: 0, gesto: -1, freno: -1, sx: 0, sz: 0, mano: null, arma: 'suya' }, dio: -1, mano: null, antes: new Map() }; { const Q = E; a.c.choca = { paso(c, dt) { Q.clavos.ajeno = Q.dentro || Q.para >= 0 || !!a.actua; Q.clavos.paso(c, dt, Q.alt); Q.falda.paso(c, dt); } }; } { const Q = E, c = a.c; c.toca = (L) => { const u = c.arriba; if (u.c === Q.c.clip && u.w < 1) Q.c.clava(L, (c as any).raiz); else if (a.id === 'monje' && !c.muneco && !G.__tunicaPegada) { let w = 0; c.capas.forEach((q, i) => { w += ((/^caminar$|^correr$/.test(q.c.n) ? 1 : 0) - w) * (i ? q.w * q.w * (3 - 2 * q.w) : 1); }); Q.c.aPlomo(L, (c as any).raiz, w); } }; } DE.set(a, E); } return E; };
/** (las pruebas) */ export const guardiaDe = (a: Actor) => DE.get(a) ?? null; G.__guardia3d = { guardiaDe, GUARDIAS };
const peleando = (m: Monstruo) => !m.muerto && !m.dueno && m.estado === 'perseguir' && !((m as any).surgiendo > 0);

/** Hacia dónde va el cuerpo del héroe (radianes) o `null`: como siempre. Una vez por cuadro, antes de girar. */
export function frenteDeGuardia(a: Actor, j: Juego, dt: number, dx: number, dz: number, t: Terreno): number | null {
  const E = de(a), e = a.e; if (!E) return null; if (E.t !== t) { E.t = t; E.alt = (x, z) => t.altura(x, z); } if (G.__sinGuardia || a.actua || e.muerto || (e as any).enCine) { E.activa = E.dentro = E.huye = false; E.sale = -1; E.k = 0; E.queda = null; return null; }
  const salto = Math.hypot(dx, dz) > 2, q = Math.min(1, dt * 15); E.vx += ((dt > 0 && !salto ? dx / dt : 0) - E.vx) * q; E.vz += ((dt > 0 && !salto ? dz / dt : 0) - E.vz) * q; const v = Math.hypot(E.vx, E.vz);
  // a quién tiene cerca. No cambia de uno a otro por un paso de diferencia
  const tope = E.activa ? LEJOS : CERCA; let b: Ent | null = null, bd = tope, n = 0; for (const m of j.monstruos) { if (!peleando(m)) continue; let d = Math.hypot(m.x - e.x, m.y - e.y); if (d > tope) continue; if (d < 7) n++; if (m === E.presa) d = d * 0.78 - 0.3; if (d < bd) { bd = d; b = m; } }
  E.susto += (Math.min(1, n / 5) - E.susto) * Math.min(1, dt * 2); E.presa = b; E.solo = b ? 0 : E.solo + dt; if (b) { if (!E.activa) { E.activa = true; E.huye = false; E.tH = 0; E.queda = null; } E.sale = -1; } else if (E.activa && E.solo > 0.12) { E.activa = false; E.sale = E.dentro ? 0 : -1; E.queda = a.giro; }
  const quieto = e.acc === 'quieto', anda = e.acc === 'caminar' || (e.acc as string) === 'correr'; if (!E.activa) { if (!quieto) E.queda = null; return quieto ? E.queda : null; } if (!b) return quieto || !E.huye ? a.giro : null; const g = Math.atan2(b.x - e.x, b.y - e.y);
  // correr para irse: la espalda. El corte se abre y se cierra en sitios distintos para que no titubee
  const lejos = Math.abs(vuelta(Math.atan2(E.vx, E.vz) - g)) / GR, va = (e.acc as string) === 'correr' && v > 1.5 && lejos > HUYE[E.huye ? 1 : 0]; E.tH = va === E.huye ? 0 : E.tH + dt; E.tV += dt; if (E.tH > (E.huye ? 0.1 : SUSPIRO)) { E.huye = va; E.tH = 0; E.tV = 0; } if (E.huye && !anda) E.huye = false;
  if ((e.acc as string) === 'herido' && !G.__heridoViejo) return a.giro; /* (el golpe no lo hace mirar para otro lado) */ if (!(quieto || anda) || (E.huye && E.tV > 0.5)) return null; // (pegando manda lo de siempre)
  const f = vuelta((E.huye ? Math.atan2(E.vx, E.vz) : g) - a.giro), k = 1 - Math.exp((-15 / Math.max(0.8, a.pesado)) * dt), m = ((E.huye || v > 3.9 ? 12.5 : 8.2) * dt) / Math.max(1e-3, k); return a.giro + Math.max(-m, Math.min(m, f)); // (gira a lo que le dan los pies: ni un trompo ni un poste)
}
/** A quién le clava los ojos: al más cercano, y cada tanto al que más se mueve. */
export function ojoDeGuardia(a: Actor, j: Juego, dt: number): Ent | null {
  const E = DE.get(a); if (!E?.activa) return null; E.tOjo -= dt; if (E.tOjo <= 0 || !E.ojo || E.ojo.muerto) { const otro = E.ojo === E.presa; let b: Ent | null = null, bv = 0.6; if (otro) for (const m of j.monstruos) { if (!peleando(m) || m === E.presa) continue; const d = Math.hypot(m.x - a.e.x, m.y - a.e.y); if (d > CERCA) continue; const q = E.antes.get(m), s = (q ? Math.hypot(m.x - q[0], m.y - q[1]) / Math.max(0.05, j.t - q[2]) : 1) * (1.3 - d / CERCA); if (s > bv) { bv = s; b = m; } } E.antes.clear(); for (const m of j.monstruos) if (peleando(m)) E.antes.set(m, [m.x, m.y, j.t]); E.ojo = b ?? E.presa; const ner = a.id === 'alquimista' ? 0.55 : a.id === 'monje' ? 1.25 : 1; E.tOjo = (b ? 0.55 + Math.random() * 0.4 : 0.9 + Math.random() * 1.1) * ner; }
  return E.ojo;
}
/** El momento en que apoya cada pie en un movimiento de andar: cuándo cae el izquierdo y cuánto dura un ciclo de dos pasos (los de Rick y Lavit traen dos y tres). */
const ciclo = (k: Clip): [number, number] => { const l = k.ev.pie_l ?? 0, d = k.ev.pie_dl; return [l, d !== undefined && d > l ? d - l : k.dur]; };
/** Le deja el lugar a caminar o correr sin perder el paso: el pie que iba en el aire sigue en el aire. */
function pasaAAndar(a: Actor, E: Estado, mez: number): void {
  const c = a.c, q = a as any, v = Math.hypot(E.vx, E.vz); let n = '', mejor = 9; for (const s of ['caminar', 'correr']) { const k = c.md.clips.get(s); if (!k?.zancada) continue; const r = Math.abs(Math.log(Math.max(0.2, v) / ((k.zancada * c.talla) / k.dur))); if (r < mejor) { mejor = r; n = s; } } const k = c.md.clips.get(n); if (!k) return; const [l, D] = ciclo(k); q.fase = (((l + E.c.fase * D) / k.dur) % 1 + 1) % 1; q.pisoL = q.fase; q.andaba = n; c.pon(n, mez, q.fase * k.dur); c.arriba.vel = 0;
}
/** Lo que se le pide al cuerpo este cuadro: dónde está, a qué va y con qué. */
function pide(a: Actor, E: Estado, sale: Suceso[], j: Juego): Orden { const o = E.o, s = a.e.sacud as any; o.sx = o.sz = 0; if (s) { const q = (j.t - s.t) / 0.24; if (q >= 0 && q < 1) { const k = (1 - q) * (1 - q) * 0.42 * (s.k ?? 1); o.sx = s.dx * k; o.sz = s.dy * k; } } /* (lo mismo que corre el actor) */ o.x = a.x + o.sx; o.z = a.z + o.sz; o.giro = a.giro; o.vx = E.vx; o.vz = E.vz; o.susto = E.susto; const w = a.c.arma3d as any; o.arma = !w || w.suya || (w.h?.fa?.manos === 2 && !w.nueva) || w.h?.fa?.calza || w.h?.fa?.par ? 'suya' : 'una'; o.pisa = (x, z, _i, f) => sale.push({ tipo: 'pisa', x, y: a.y, z, f: f * 0.8, a }); return o; }
const capa = (a: Actor, E: Estado, mez: number) => { const L = a.c.capas; L.push({ c: E.c.clip, t: 0, vel: 0, w: 0, sube: 1 / mez }); if (L.length > 4) L.splice(0, L.length - 4); };
/** Frenar en seco, sin pelea: los pies se plantan donde están y el cuerpo sigue un poco de largo, cada uno con su peso. Dura lo que un suspiro y después se para como siempre. `__frenaVieja`. */
function frena(a: Actor, E: Estado, dt: number, sale: Suceso[], j: Juego): boolean {
  const e = a.e, c = a.c, q = a as any, v = Math.hypot(E.vx, E.vz); if (e.acc !== 'quieto' || q.cola || (e as any).salto || G.__frenaVieja || G.__sinGuardia) { E.para = -1; E.mano = null; MANO = null; E.venia = e.acc === 'caminar' || (e.acc as string) === 'correr' ? Math.max(v, E.venia * 0.9) : 0; return false; }
  if (E.para >= 0 && c.arriba.c !== E.c.clip) { E.para = -1; E.venia = 0; return false; }
  { const M = MANO; if (M) { MANO = null; if (Math.hypot(M.x - a.x, M.z - a.z) < 3.4 && v < 2.5) { E.mano = { ...M, f: 0 }; if (E.para < 0) { const o = pide(a, E, sale, j); o.k = 0; o.gesto = -1; o.freno = -1; o.mano = null; E.c.entra(o); capa(a, E, 0.1); q.andaba = ''; q.gesto = ''; q.quietoT = 0; E.venia = 0; } E.para = 0; } } }
  if (E.mano) { const M = E.mano, T = E.c.F.toma[0] * (M.que === 'abre' ? 1.25 : 1) + 0.16, o = pide(a, E, sale, j); M.f = Math.min(1, M.f + dt / T); o.k = 0; o.gesto = o.freno = -1; o.mano = M; E.c.paso(dt, o); o.mano = null; if (M.f >= 1) { E.mano = null; E.para = -1; c.pon('quieto', 0.26, 0); } return true; }
  if (E.para < 0) { if (E.venia < 2.2) { E.venia = 0; return false; } const o = pide(a, E, sale, j), n = c.arriba.c, k = E.venia / Math.max(0.5, v); o.k = 0; o.gesto = -1; o.freno = 0; if (v > 0.3 && k > 1) { o.vx *= k; o.vz *= k; } E.c.entra(o); if (n.zancada) { const [l, D] = ciclo(n); E.c.fase = ((((c.arriba.t - l) / D) % 1) + 1) % 1; } capa(a, E, 0.12); E.para = 0; q.andaba = ''; q.gesto = ''; q.quietoT = 0; E.venia = 0; }
  E.para += dt; const T = 0.62, o = pide(a, E, sale, j); o.k = 0; o.gesto = -1; o.freno = Math.min(1, E.para / T); c.ladeo *= Math.exp(-14 * dt); c.inclina *= Math.exp(-14 * dt); E.c.paso(dt, o); o.freno = -1; if (E.para < T) return true; E.para = -1; c.pon('quieto', 0.3, 0); return true;
}
/** El movimiento del héroe en guardia. `true` si ya decidió: el actor no toca nada más. */
export function enGuardia(a: Actor, j: Juego, dt: number, sale: Suceso[]): boolean {
  const E = DE.get(a), e = a.e, c = a.c, q = a as any; if (!E) return false; if (!E.activa && E.sale < 0 && !E.dentro) return frena(a, E, dt, sale, j); E.para = -1; E.venia = 0;
  const quieto = e.acc === 'quieto', anda = e.acc === 'caminar' || (e.acc as string) === 'correr', suyo = c.arriba.c === E.c.clip, s = e.sacud as any, duele = (e.acc as string) === 'herido' && E.activa && !!s && (s.k ?? 1) <= 1.7 && !G.__heridoViejo; /* (corriendo o a mitad de un golpe también: se planta y lo recibe. Los que lo doblan siguen con su movimiento) */ if (!(quieto || anda || duele) || (e as any).salto) { E.dentro = false; return false; } // (pega, lo golpean, salta: al terminar se vuelve a plantar donde estén sus pies)
  if (E.huye || (!E.activa && (E.sale < 0 || anda))) { if (E.dentro && suyo && anda) pasaAAndar(a, E, E.huye ? 0.2 : SALIDA); E.dentro = false; if (!E.activa) E.sale = -1; return false; }
  const o = pide(a, E, sale, j); o.freno = -1; if (s && s.t !== E.dio && j.t - s.t < 0.1) { E.dio = s.t; if (E.dentro) E.c.golpea(s.dx, s.dy, (s.k ?? 1) * (duele ? 1 : 0.6), a.giro); } // (el golpe lo recibe desde su guardia, con los pies donde están: no salta a otro movimiento)
  if (E.dentro && !suyo) E.dentro = false; /* (otra cosa le tomó el cuerpo: un aturdimiento, una película) */
  if (!E.dentro) { // entra: desde la espera sube a la guardia, desde un golpe o andando se planta directo
    const n = c.arriba.c, desde = /^quieto/.test(n.n) ? 0 : 1; E.k = desde; E.c.entra(o); if (n.zancada) { const [l, D] = ciclo(n); E.c.fase = ((((c.arriba.t - l) / D) % 1) + 1) % 1; } if (q.cola) { q.cola = ''; c.arriba.vel = 1.2; } capa(a, E, anda ? 0.17 : n.zancada ? 0.26 : desde ? 0.28 : 0.16); E.dentro = true; q.andaba = ''; q.gesto = ''; q.quietoT = 0; }
  if (E.activa) { E.k = Math.min(1, E.k + dt / 0.24); o.k = sua(E.k); o.gesto = -1; } else { E.sale += dt; E.k = 1 - Math.min(1, E.sale / SALIDA); o.k = sua(E.k); o.gesto = Math.min(1, E.sale / (SALIDA * 1.9)); if (o.gesto >= 1) { E.dentro = false; E.sale = -1; q.reposo = 3 + Math.random() * 4; c.pon('quieto', 0.3, 0); return true; } }
  c.ladeo *= Math.exp(-14 * dt); c.inclina *= Math.exp(-14 * dt); E.c.paso(dt, o); return true; // (lo que se echa al andar ya va en su cuerpo)
}
