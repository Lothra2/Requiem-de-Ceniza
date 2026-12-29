// El que te mata te recuerda (29 dic 2026; Rick: «y el que me mata me recuerda»). El enemigo que tumba al héroe se queda con un nombre, con una chispa de su Marca y con lo que le quitó. Vuelve a salir en la misma tierra (y a veces en otra
// del mismo acto), más grande y con más vida, te reconoce y te lo dice. Cada vez que te gana crece. Al que ya te ganó dos veces a veces se te escapa cuando va a morir. Si lo vences suelta algo bueno para tu clase y el doble del oro que perdiste.
// Los jefes no entran, ni la Noche de Sangre, ni los héroes de una sola vida. En la partida solo entra `rival: { d, n, z, v, o, h }` y `vengados`. `__sinRival` lo quita. mundo.ts avisa quién mató al héroe (`__rival3`).
import { MONSTRUOS } from '../datos/monstruos';
import { esExtremo } from '../juego/cadaveres';
import { crearMonstruo, msg, soltar, sonarEn, type Juego, type Monstruo } from '../juego/mundo';
import { crearObjeto, sirveA } from '../juego/objetos';
import { ZONAS } from '../mundo/actos';
import { buscarCamino, lineaLibre } from '../mundo/zona';
import { modeloDe, pedirModelo } from './actores';
import type { Mundo3D } from './escena3d';
import { calidad } from './luz';
import { NUBE } from './volumen';

const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), de = <T,>(L: readonly T[]): T => L[Math.floor(R() * L.length)];
/** Lo que se guarda: qué cuerpo es, cómo se llama, dónde te mató la última vez, cuántas lleva, el oro que te quitó y si ya se te escapó. */
export interface Rival { d: string; n: [string, string]; z: string; v: number; o: number; h?: 1 }
const ELLA = /monja|aparecida|arana|reina|bruja|novicia|hiena|doncella|madre/, EL = ['Gorzal', 'Mordrak', 'Ulfen', 'Caldor', 'Rusk', 'Vargo', 'Osrik', 'Hadrok', 'Kordan', 'Tesk', 'Yermo', 'Balgur'], LA = ['Vhelka', 'Morwen', 'Sithra', 'Ilsabet', 'Urda', 'Zelha', 'Cirana', 'Nerida'];
const APODO: [string, string][] = [['que te Vio Caer', 'Who Saw You Fall'], ['que Sabe tu Nombre', 'Who Knows Your Name'], ['que Guarda tu Sangre', 'Who Keeps Your Blood'], ['que No Olvida', 'Who Does Not Forget'], ['que te Espera', 'Who Waits for You'], ['que Ríe de Último', 'Who Laughs Last']];
const nombra = (id: string): [string, string] => { const f = ELLA.test(id), n = de(f ? LA : EL), a = de(APODO); return [`${n}, ${f ? 'la' : 'el'} ${a[0]}`, `${n} ${a[1]}`]; };

export class Rival3D {
  m: Monstruo | null = null; private t = 0; private listo = false; private visto = false; private medio = false; private luz = 0; private tira2 = 0;
  constructor(public M: Mundo3D) { G.__rival3 = this; }
  tira() { if (G.__rival3 === this) G.__rival3 = undefined; }
  private di(m: Monstruo, t: [string, string], j: Juego, s = 5) { m.habla = t[j.idi]; (m as any).hablaT = s; msg(j, [`${m.nombre?.[0] ?? ''}: «${t[0]}»`, `${m.nombre?.[1] ?? ''}: "${t[1]}"`], '#ff8a60'); }
  /** mundo.ts, cuando cae el héroe: quién fue. */
  muere(j: Juego, q: Monstruo | null | undefined) {
    const d = j.heroe.d as any, r = d.rival as Rival | undefined, x = q as any; if (G.__sinRival || !q || q.tipo !== 'monstruo' || q.dueno || esExtremo(d) || (j as any).sinCosto || q.def.jefe || q.def.ia === 'jefe' || (x.jefeZona && !x.rival) || !MONSTRUOS[q.def.id]) return;
    const oro = Math.floor(d.oro * [0.1, 0.2, 0.3][Math.max(0, Math.min(2, d.dificultad | 0))]); if (x.rival && r) { r.v++; r.z = j.zona.id; r.o += oro; q.vida = q.vidaMax; this.di(q, r.v > 2 ? ['Siempre igual. Ni siquiera me canso.', 'Always the same. I do not even get tired.'] : ['Te lo dije.', 'I told you so.'], j, 6); } else { d.rival = { d: q.def.id, n: nombra(q.def.id), z: j.zona.id, v: 1, o: oro } as Rival; q.nombre = (d.rival as Rival).n; this.di(q, ['Voy a acordarme de tu cara.', 'I will remember your face.'], j, 6); }
    (j as any).avisaRival = 1;
  }
  /** Dónde espera: camino adentro, a la vista, lejos de las puertas y sin caerle encima a otro grupo. */
  private sitio(j: Juego): [number, number] | null { const z = this.M.z, h = j.heroe; for (let i = 0; i < 90; i++) { const a = R() * 6.283, r = rnd(19, 36), X = Math.floor(h.x + Math.cos(a) * r) + 0.5, Z = Math.floor(h.y + Math.sin(a) * r) + 0.5; if (X < 4 || Z < 4 || X > z.W - 4 || Z > z.H - 4) continue; let l = true; for (let b = -1; b <= 1 && l; b++) for (let c = -1; c <= 1; c++) if (z.bloq[Math.floor(Z + b) * z.W + Math.floor(X + c)] !== 0) { l = false; break; } if (!l || z.salidas.some((s) => Math.hypot(s.cx - X, s.cy - Z) < 8) || j.monstruos.some((o) => !o.muerto && !o.dueno && Math.hypot(o.x - X, o.y - Z) < 5)) continue; const c = buscarCamino(z, h.x, h.y, X, Z, 6000), u = c?.[c.length - 1]; if (c && u && Math.hypot(u[0] - X, u[1] - Z) < 2) return [X, Z]; } return null; }
  private nace(j: Juego, r: Rival) {
    const def = MONSTRUOS[r.d], h = j.heroe, M = this.M; if (!def) { delete (h.d as any).rival; return; } const p = this.sitio(j); if (!p) return; const nv = Math.max(M.z.nivel ?? 1, h.d.nivel) + Math.min(4, r.v), m = crearMonstruo(def, nv, p[0], p[1], 2, h.d.dificultad | 0), x = m as any;
    m.nombre = r.n; m.escala *= 1.08 + 0.06 * Math.min(5, r.v); m.vidaMax = m.vida = Math.round(m.vidaMax * (1.1 + 0.22 * Math.min(6, r.v))); x.rival = 1; x.jefeZona = true; x.hablo = true; m.camp = 95000; j.monstruos.push(m); this.m = m;
  }
  paso(dt: number, j: Juego) {
    const M = this.M, h = j.heroe, d = h.d as any; if (G.__sinRival || j.zona !== M.z) return; this.t += dt; const r = d.rival as Rival | undefined, z = M.z;
    if (z.tipo === 'pueblo') { if ((j as any).avisaRival && this.t > 5 && !h.muerto && r) { (j as any).avisaRival = 0; msg(j, r.v > 1 ? [`${r.n[0]}, ya te ganó ${r.v} veces. Y cada vez es más grande.`, `${r.n[1]} has beaten you ${r.v} times now. And grows every time.`] : [`El que te mató se quedó con una chispa de tu Marca. Ahora se hace llamar ${r.n[0]}. Te va a reconocer.`, `The one that killed you kept a spark of your Mark. It calls itself ${r.n[1]} now. It will know you.`], '#ff8a60'); } return; }
    if (!this.listo && r && this.t > 0.8 && !h.muerto) { if (!modeloDe(MONSTRUOS[r.d]?.sprite)) { void pedirModelo(MONSTRUOS[r.d]?.sprite); if (this.t < 25) return; } this.listo = true; const ya = j.monstruos.find((m) => (m as any).rival && !m.muerto); if (ya) this.m = ya; else if (z.id.slice(0, 2) === r.z.slice(0, 2) && (z.id === r.z || r.h || R() < 0.42)) this.nace(j, r); }
    const m = this.m; if (!m) return;
    if (m.muerto) { this.m = null; if (r && m.nombre?.[0] === r.n[0] && !(m as any).huyo) this.vence(j, m, r); return; } if (h.muerto) return; const a = Math.hypot(m.x - h.x, m.y - h.y), y = M.altura(m.x, m.y), alto = 3.2 * (m.escala ?? 1);
    // la chispa que te quitó: le arde en el pecho
    if (a < 26) { if ((this.luz -= dt) <= 0) { this.luz = 0.3; M.luz(m.x + 0.5, y + alto * 0.62, m.y + 0.5, 5.6, [7.5, 2.1, 0.5], 0.75); } if ((this.tira2 -= dt) <= 0) { this.tira2 = calidad.movil ? 0.075 : 0.035; M.motas.echa({ x: m.x + rnd(-0.35, 0.35), y: y + alto * rnd(0.5, 0.8), z: m.y + rnd(-0.35, 0.35), vx: rnd(-0.3, 0.3), vy: rnd(0.7, 1.9), vz: rnd(-0.3, 0.3), dur: rnd(0.7, 1.6), r: 8, g: 2.3, b: 0.4, ta: rnd(0.05, 0.1), gr: -0.5, roce: 0.8 }); } }
    if (!this.visto && r && a < 12.5 && lineaLibre(z, h.x, h.y, m.x, m.y)) { this.visto = true; j.jefe = m; m.objetivo = h; m.estado = 'perseguir'; const zn = ZONAS[r.z]?.nombre ?? ['', '']; this.di(m, r.h ? [`${h.d.nombre}. Te dije que no terminaba ahí.`, `${h.d.nombre}. I told you it did not end there.`] : r.v > 1 ? [`${h.d.nombre}. Ya van ${r.v}. ¿Cuántas más quieres?`, `${h.d.nombre}. That makes ${r.v}. How many more do you want?`] : [`Otra vez tú, ${h.d.nombre}. Te vi caer. ${zn[0]}, ¿te acuerdas?`, `You again, ${h.d.nombre}. I saw you fall. ${zn[1]}, remember?`], j, 6); sonarEn(j, 'rugido_jefe', m.x, m.y, 0.9, 0.9); M.gracia?.mira(j, m.x, y + alto * 0.55, m.y, 1.5, 1.5); }
    if (this.visto && r) { const f = m.vida / m.vidaMax; if (!this.medio && f < 0.5) { this.medio = true; this.di(m, ['Ah. Esta vez sí aprendiste algo.', 'Ah. So you did learn something this time.'], j, 4); } if (f < 0.2 && r.v > 1 && !r.h && !(m as any).tiro) { (m as any).tiro = 1; if (R() < 0.5) this.huye(j, m, r, y); } }
  }
  private huye(j: Juego, m: Monstruo, r: Rival, y: number) { this.di(m, ['No va a terminar así. Nos vemos.', 'It does not end like this. I will see you.'], j, 3); r.h = 1; const x = m as any; x.huyo = true; m.muerto = true; m.vida = 0; x.usado = true; m.tMuerto = 500; if (j.jefe === m) j.jefe = null; for (let i = 0; i < 9; i++) this.M.poder.nubes.echa({ x: m.x + rnd(-0.5, 0.5), y: y + rnd(0.4, 3.4), z: m.y + rnd(-0.5, 0.5), r: rnd(0.9, 1.4), dur: rnd(1.1, 1.8), cl: NUBE.sombra, k: 0.95, crece: 1.2, vy: rnd(0.6, 1.8) }); sonarEn(j, 'sombra', m.x, m.y, 1, 0.8); msg(j, [`${r.n[0]}, se te escapó. Va a volver.`, `${r.n[1]} got away. It will be back.`], '#ff8a60'); }
  private vence(j: Juego, m: Monstruo, r: Rival) {
    const h = j.heroe, d = h.d as any, nv = Math.max(this.M.z.nivel ?? 1, h.d.nivel), L: any[] = [{ oro: Math.round(r.o * 2 + (20 + nv * 6) * rnd(1, 1.5)) }], pon = (z: string) => { const o = crearObjeto(nv, z as any, sirveA(h.d.clase)); if (o) L.push({ obj: o }); }; pon(r.v > 1 || R() < 0.4 ? 'unico' : 'raro'); if (r.v > 1) pon('raro'); if (r.v > 2 && R() < 0.35) pon('legendario'); soltar(j, m.x, m.y, L); delete d.rival; d.vengados = (d.vengados ?? 0) + 1; if (j.jefe === m) j.jefe = null; this.M.poder.chispas(m.x, this.M.altura(m.x, m.y) + 2, m.y, 40, 5, [8, 2.4, 0.6], { sube: 3, dur: 1.1 }); msg(j, [`${r.n[0]}, ya no se va a acordar de nada. La chispa vuelve a tu pecho.`, `${r.n[1]} will remember nothing now. The spark goes back to your chest.`], '#ffe2a8');
  }
}
