// La noche en que la ciudad se hundió, que se repite: las cinco partes de la vuelta, los siete golpes, y lo que hace cada uno de los que estaban ahí. Sin nada de dibujo: el guion (guion_hundida.ts), la prueba sin navegador y los bots usan esto mismo.
//
// A cada uno lo paró una cosa (`Cambio`), y la cosa sigue ahí. `T[cosa]` es en qué momento de la noche se quitó: menos infinito si ya no estaba cuando empezó, infinito si sigue puesta. Cada camino está escrito una sola vez y dice dónde se para hasta que
// le quiten lo suyo (`para`), así que también vale a mitad de noche: el que le abre la puerta a la que está golpeando la ve pasar en el acto. Y se encadenan: el preso que sale suelta la cadena, y por eso el barquero llega hasta la niña.
import { AGUA, altoDe, BARCO, ce, COSAS, altoEscalera, FAROLES, QUE, RESERVADO, SOBRE, type Ciudad, type P2 } from './hundida_forma';

/** Cada cuánto suena el golpe grande. */ export const GOLPE = 9; export const GOLPES = 7;
/** A los cuántos segundos del primer golpe entra el río: cuando ella lo toca. (Siete golpes, y nadie lo dice.) */ export const RIO = 62;
/** Cuánto aguanta la compuerta si tiene su viga. */ export const AGUANTA = 22;
export type Fase = 'calma' | 'noche' | 'sube' | 'alta' | 'baja'; export const DURA = { calma: 74, sube: 16, alta: 58, baja: 14 };
/** Lo que paró a cada uno. */ export type Cambio = 'perro' | 'puerta' | 'viga' | 'carcel' | 'palma' | 'tambor'; export const CAMBIOS: Cambio[] = ['perro', 'puerta', 'viga', 'carcel', 'palma', 'tambor'];
export type Gesto = 'quieto' | 'tira' | 'golpea' | 'busca' | 'empuja' | 'aguanta' | 'torno' | 'prende' | 'toca' | 'espera' | 'sentado' | 'de_rodillas' | 'abraza' | 'mira' | 'duda' | 'caido' | 'rema' | 'vuelta';
export type Quien = 'novia' | 'perro' | 'mujer' | 'nino' | 'guardia' | 'preso' | 'barquero' | 'nina' | 'tamborilero' | 'sacerdote' | 'farolera' | 'ladron';
export const GENTE: Quien[] = ['novia', 'perro', 'mujer', 'nino', 'guardia', 'preso', 'barquero', 'nina', 'tamborilero', 'sacerdote', 'farolera', 'ladron'];
/** Qué lo para (nada, a ella). El niño va con su madre, y la niña espera a cualquiera de los dos que pueden llegar. */ export const LO_PARA: Partial<Record<Quien, Cambio>> = { perro: 'perro', mujer: 'puerta', nino: 'puerta', guardia: 'carcel', preso: 'carcel', barquero: 'carcel', tamborilero: 'tambor', sacerdote: 'viga', farolera: 'viga', ladron: 'palma' };

interface Paso { t: number; x: number; y: number; hace: Gesto; mira?: P2 }
/** Un camino: va de punto en punto a tantas celdas por segundo, y se queda donde haga falta. */
class Camino {
  P: Paso[]; fin = false; constructor(t: number, x: number, y: number, hace: Gesto = 'quieto', mira?: P2) { this.P = [{ t, x, y, hace, mira }]; }
  get u() { return this.P[this.P.length - 1]; }
  ve(v: number, ...q: P2[]) { if (this.fin) return this; for (const [x, y] of q) { const a = this.u; this.P.push({ t: a.t + Math.hypot(x - a.x, y - a.y) / v, x, y, hace: 'quieto' }); } return this; }
  /** se queda `s` segundos */ queda(s: number, hace: Gesto = 'quieto', mira?: P2) { return this.hasta(this.u.t + s, hace, mira); }
  hasta(t: number, hace: Gesto = 'quieto', mira?: P2) { if (this.fin) return this; const a = this.u; a.hace = hace; a.mira = mira ?? a.mira; if (t === Infinity) this.fin = true; else if (t > a.t) this.P.push({ t, x: a.x, y: a.y, hace: 'quieto', mira: a.mira }); return this; }
  /** ahí lo para algo: se queda haciendo eso hasta que se lo quiten (`t`), y nunca menos de `s` */ para(t: number, hace: Gesto, s = 0, mira?: P2) { return this.hasta(Math.max(this.u.t + s, t), hace, mira); }
}
export type Tiempos = Record<Cambio, number>;
/** Cuándo salta el ladrón, si nadie le tendió nada. */ export const SALTA = 55.4;
const INF = Infinity, llegaA = (c: Camino) => (c.fin ? INF : c.u.t);

/** La última noche, cuando ya no queda nadie abajo: salen todos a los dos techos que dan a las gradas, callados, y la miran pasar. */
const TECHOS: Partial<Record<Quien, P2>> = { mujer: [67, 189.6], nino: [67.3, 191.3], perro: [66.2, 193], nina: [66.8, 188], tamborilero: [64.8, 188.2], farolera: [67, 196.4], ladron: [63, 190.4], guardia: [94.6, 186.6], preso: [94.6, 189.2], barquero: [95, 192], sacerdote: [94.4, 194.6] };

export interface Plan { /** cada camino */ C: Record<Quien, Camino>; /** cuándo entra el río */ rio: number; /** cuándo suelta la cadena el preso */ cadena: number; /** cuándo llega la canoa al muelle */ barca: number; /** cuándo prende cada farol */ farol: number[]; /** cuándo se le cae la llave al guardia */ llave: number; todos: boolean }
/** Toda la noche, según qué cosas estén quitadas. */
export function plan(T: Tiempos): Plan {
  const todos = CAMBIOS.every((k) => T[k] === -INF), rio = RIO + (T.viga <= 54 ? AGUANTA : 0), C = {} as Record<Quien, Camino>, n = (q: Quien, c: Camino) => (C[q] = c);
  // ella sale del Palacio y baja por el medio de la calzada, sola, hacia el agua. Nadie la mira
  if (todos) n('novia', new Camino(0, 77, 31).ve(3.05, [77, 207.4]).hasta(rio - 5.5, 'vuelta', [-0.2, -1]).ve(2.6, [77, 221.5]).hasta(INF)); else n('novia', new Camino(0, 77, 31).ve(3.05, [77, 221.5]).hasta(INF));
  // el guardia corre a la cárcel: en el tercer golpe, al salir del puente, se le cae la llave
  const gu = new Camino(5, 73.5, 46.5, 'mira', [0.4, 1]).ve(6, [75, 62], [79, 98], [82, 109.6], [92, 110.5], [95.5, 112.4]), llave = gu.u.t; gu.ve(6, [133.5, 111], [135, 108.3]).para(T.carcel, 'busca', 2.6, [0.1, -1]).ve(5, [133, 111.4], [127.4, 111], [127.4, 97], [115.5, 97], [108, 99.5], [95.6, 99.5]).hasta(INF, 'sentado', [-1, 0.2]); n('guardia', gu);
  // el preso no lo cree. Después corre al torno de la cadena
  const pr = new Camino(0, 138.6, 100.4).para(T.carcel, 'golpea', 9, [0, 1]).ve(3, [138.6, 107.6]).ve(6.2, [139, 111], [149, 112.4], [151.4, 125.2]), torno = llegaA(pr); pr.queda(9, 'torno', [0.1, 1]); const cadena = torno + 8.4; pr.ve(4, [141, 125.6]).hasta(INF, 'espera', [-0.3, 1]); n('preso', pr);
  // el barquero sale de la única casa con luz de su barrio, corre a la canoa y sube por el brazo del canal, al revés de todos. La cadena lo para; si está suelta llega al muelle
  const ba = new Camino(0, 198.5, 171.4, 'mira', [0, -1]).hasta(3, 'mira', [0, -1]).ve(6, [207, 171.4], [207, 137.6], [206, 132.6]).queda(0.6, 'rema', [-1, 0]).ve(3.6, [204, 132], [153.4, 132]).para(cadena, 'empuja', 0, [-1, 0]).ve(3.6, [137.5, 132]).hasta(INF, 'rema', [0, -1]), barca = cadena < INF ? ba.u.t : INF; n('barquero', ba);
  // el que toca deja de tocar si otro toca por él; y se va a buscar a la niña, que lo espera en el muelle
  const ta = new Camino(0, COSAS.cuero.x, COSAS.cuero.y, 'toca', [0, -1]).para(T.tambor, 'toca', 3, [0, -1]).ve(6.4, [60, 121.6], [72, 117], [82, 110.8], [95, 111.6], [127.6, 111.6], [128, 125.8], [137.4, 126.6]), junta = llegaA(ta), vuelta: P2[] = [[128.2, 125.6], [127.6, 111.8], [127.4, 97.4], [115.5, 97.2], [108, 101.5], [95.6, 102]]; ta.queda(2.4, 'abraza', [1, 0]).ve(5, ...vuelta).hasta(INF, 'sentado', [-1, 0.3]); n('tamborilero', ta);
  { const va = junta < Math.min(barca + 3, rio), c = new Camino(0, 139, 126.5, 'espera', [-1, 0.1]); if (va) c.para(junta, 'espera', 0, [-1, 0.1]).queda(2.7, 'abraza', [-1, 0]).ve(5, [137.4, 126.4], ...vuelta.slice(0, 5), [96.2, 103.6]).hasta(INF, 'sentado', [-1, 0.3]); else c.hasta(INF, 'espera', [-1, 0.1]); n('nina', c); }
  // la mujer, con el niño detrás: va a la puerta que hay al lado del horno. Del otro lado está la plaza, y una escalera
  const mu = new Camino(0, 24.6, 176, 'mira', [0, 1]).hasta(9, 'mira', [0, 1]).ve(4.6, [36, 175.4], [36.4, 153], [54.4, 152], [54.6, 145.6], [58.3, 141.4]).para(T.puerta, 'golpea', 1.6, [0, -1]).ve(4.6, [58.5, 132.6], [46, 131], [40.4, 128.8], [40.2, 116.8], [36.6, 115.6], [36.4, 119]).hasta(INF, 'sentado', [0.6, 1]); n('mujer', mu);
  n('nino', new Camino(0, 23.2, 176.4, 'mira', [0, 1]).hasta(9.5, 'mira', [0, 1]).ve(4.6, [35.2, 176.4], [35.6, 153.8], [53.6, 152.8], [54, 146.4], [56.8, 142.8]).para(T.puerta + 0.5, 'espera', 1.5, [0.2, -1]).ve(4.6, [58.4, 141], [58.6, 133], [46.4, 131.6], [40.8, 129.2], [40.6, 117], [36.8, 115.8], [36.6, 120.6]).hasta(INF, 'sentado', [0.6, 1]));
  // el perro. Suelto, sube por el techo caído; y si el niño ya llega arriba, se va con él
  { const c = new Camino(0, 40.2, 207.6, 'tira', [1, 0.2]).para(T.perro, 'tira', 2.4, [1, 0.2]); if (T.puerta === -INF) c.ve(9, [36.6, 199], [36.6, 153.4], [54.6, 152.4], [54.8, 145.6], [58.5, 141], [58.5, 132.6], [46, 131.2], [40.4, 128.8], [40.3, 116.8], [36.8, 115.8], [36.7, 122]); else c.ve(8.6, [46.6, 204.4], [46.6, 193.4], [54, 191.4], [66.6, 192]); n('perro', c.hasta(INF, 'sentado', [1, 0.1])); }
  // el sacerdote baja despacio, contando. En el séptimo golpe deja caer la compuerta; si no hay con qué trancarla, la sostiene él
  n('sacerdote', new Camino(1, 71.8, 92).ve(2.25, [80.6, 100], [80.6, 203], [81.6, 209.2]).hasta(54, 'espera', [1, -0.2]).para(T.viga, 'aguanta', 4.6, [1, -0.4]).ve(5.4, [80, 199], [74, 125], [46, 129.4], [40.6, 128.6], [40.6, 116.6], [36.4, 115.6], RESERVADO.mira).hasta(INF, 'de_rodillas', [1, 0]));
  // la farolera: siete faroles, sin apurarse. El agua la encuentra entre el quinto y el sexto
  const fa = new Camino(2, 95, 110), farol: number[] = []; for (const [x] of FAROLES) { fa.ve(1.7, [x, 110]).queda(2.4, 'prende', [0, -1]); farol.push(fa.u.t); } fa.ve(2.6, [197.6, 108.6], [186.8, 108.4], [188.6, 104], [192, 101]).hasta(INF, 'sentado', [0.2, 1]); n('farolera', fa);
  // el ladrón sube por las tinajas y va de techo en techo, hasta el hueco. Con el saco no se atreve; en el séptimo golpe salta igual, y no llega
  { const c = new Camino(3, 127.2, 113).ve(5.6, [127.4, 97], [115.5, 97], [109, 95], [100, 93], [99.6, 78], [103, 72], [115.4, 68.5], [128.4, 68.5], [137, 70.5], [158.4, 70.5], [160, 73.6], [158.9, 77], [168.4, 77], [171.4, 73], [174.4, 71]); if (T.palma < SALTA) c.para(T.palma, 'duda', 2, [1, 0]).ve(4, [186.4, 71], [190.6, 75], [200.4, 75], [200.4, 71.6], [203.4, 69.4]).hasta(INF, 'mira', [1, 0.5]); else c.hasta(SALTA, 'duda', [1, 0]).ve(7.4, [181.6, 71]).hasta(INF, 'caido', [1, 0]); n('ladron', c); }
  if (todos) for (const q of GENTE) { const p = TECHOS[q]; if (p) C[q] = new Camino(4, p[0], p[1], 'mira', [p[0] < 80 ? 1 : -1, 0.35]).hasta(INF, 'mira', [p[0] < 80 ? 1 : -1, 0.35]); }
  return { C, rio, cadena, barca, farol: farol.map((t) => (t < rio + 2 ? t : INF)), llave, todos };
}

// ------------------------------------------------------------------ dónde está cada uno, paso por paso, con el agua que sube
const DT = 0.2, TOPE = 190; /** Los que siguen arriba cuando el agua está alta. */
export interface Traza { x: Float32Array; y: Float32Array; h: Float32Array; hace: Gesto[]; mira: (P2 | undefined)[]; /** en qué segundo lo tapa el agua (infinito: se salvó) */ ahoga: number; /** en qué segundo llegó a donde termina */ llega: number; /** el preso, el barquero y la niña: a estos los sube la canoa */ flota: boolean }
export const nivelEn = (t: number, rio: number) => (t < rio ? AGUA.baja : Math.min(AGUA.alta, AGUA.baja + ((t - rio) / DURA.sube) * (AGUA.alta - AGUA.baja)));
export function traza(q: Quien, P: Plan, Ci: Ciudad): Traza {
  const L = P.C[q].P, n = Math.ceil(TOPE / DT), X = new Float32Array(n), Y = new Float32Array(n), Hh = new Float32Array(n), G: Gesto[] = new Array(n), M: (P2 | undefined)[] = new Array(n); let k = 0, arriba = false, ahoga = INF, qx = L[0].x, qy = L[0].y; const sube = !P.todos && ((q === 'barquero' && P.barca < P.rio) || ((q === 'preso' || (q === 'nina' && P.C.nina.P.length < 3)) && P.barca + 3 < P.rio)), E0 = Ci.E.palma; const pasa = q === 'ladron' && P.C.ladron.u.y < 70; if (pasa) Ci.E.palma = true; /* (por dónde pasa él cuando ya está tendida) */ const cae = q === 'ladron' && !pasa && !P.todos;
  for (let i = 0; i < n; i++) { const t = i * DT; while (k + 1 < L.length && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1], f = b && b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0; let x = b ? a.x + (b.x - a.x) * f : a.x, y = b ? a.y + (b.y - a.y) * f : a.y; const w = nivelEn(t, P.rio), c = ce(x, y), de2 = Ci.que[c] === QUE.doble || Ci.que[c] === QUE.palma; if (!de2) arriba = Ci.alto[c] > 2.5; let h = Ci.esc[c] ? altoEscalera(Ci.esc[c] - 1, x, y) : altoDe(Ci, c, AGUA.baja, arriba);
    if (cae && t >= SALTA) { const s = Math.min(1, (t - SALTA) / ((181.6 - 174.4) / 7.4)); h = s < 1 ? 9 + 3.4 * s - 12.4 * s * s : 0; }
    if (q === 'barquero' && Ci.que[c] === QUE.canal) h = Math.max(-0.95, w + SOBRE); if (sube && t > P.rio) { /* (la canoa los sube con el agua, y arriba pasan al techo) */ const s = Math.max(0, Math.min(1, (w - 2.4) / 1.8)), d: P2 = q === 'barquero' ? [135, 121.4] : q === 'preso' ? [141, 120.8] : [138.2, 121.6]; x = x + (d[0] - x) * s; y = y + (d[1] - y) * s; h = w + SOBRE; }
    if (ahoga === INF && q !== 'novia' && (w - h > 1.7 || (q === 'barquero' && !sube && !P.todos && t > P.rio + 4.5))) ahoga = t; /* (al barquero que no pasó, la cadena le clava la punta de la canoa y el río se la da vuelta) */ if (q === 'novia' && ahoga === INF && w - h > 2.2) ahoga = t; if (t > ahoga) { x = qx; y = qy; h = Hh[i - 1]; } qx = X[i] = x; qy = Y[i] = y; Hh[i] = h; G[i] = t > ahoga ? 'quieto' : a.t <= t ? a.hace : 'quieto'; M[i] = a.mira; if (b && a.x !== b.x) { G[i] = q === 'barquero' ? 'rema' : 'quieto'; M[i] = undefined; } }
  Ci.E.palma = E0; return { x: X, y: Y, h: Hh, hace: G, mira: M, ahoga, llega: L[L.length - 1].t, flota: sube };
}
export interface Pose { x: number; y: number; h: number; rumbo: number; v: number; hace: Gesto; /** de 0 (no está) a 1 */ luz: number; ahogado: boolean }

// ------------------------------------------------------------------ la vuelta entera
export interface Suceso { que: 'empieza' | 'golpe' | 'llave' | 'compuerta' | 'cadena' | 'farol' | 'rio' | 'alta' | 'baja' | 'calma' | 'releva' | 'yerra'; n?: number }
export class Noche {
  fase: Fase = 'calma'; /** lo que va de esta parte */ t = 0; /** lo que va desde el primer golpe */ tn = -1; y: number = AGUA.baja; /** cuántas noches van */ n = 0; T: Tiempos = { perro: INF, puerta: INF, viga: INF, carcel: INF, palma: INF, tambor: INF }; P!: Plan; Z = {} as Record<Quien, Traza>; /** cuánto le queda a esta calma */ calma = DURA.calma; private e: Suceso[] = []; private bien = 0; private antes = -9;
  constructor(public C: Ciudad, hecho: Iterable<Cambio> = []) { for (const k of hecho) this.T[k] = -INF; this.traza(); this.C.E.palma = this.T.palma === -INF; }
  get hecho(): Cambio[] { return CAMBIOS.filter((k) => this.T[k] < INF); }
  get todos() { return this.P.todos; }
  /** ¿Cuándo entra el río esta noche? */ get rio() { return this.P.rio; }
  private traza() { this.P = plan(this.T); for (const q of GENTE) this.Z[q] = traza(q, this.P, this.C); }
  /** Alguien quitó lo que lo paraba. De noche vale desde ese momento; si no, desde la próxima. */
  quita(k: Cambio) { if (this.T[k] < INF) return false; this.T[k] = this.tn >= 0 && this.fase === 'noche' ? this.tn : -INF; if (k === 'palma') this.C.E.palma = true; this.traza(); return true; }
  /** Alguien tocó un tambor: la ciudad lo oye y se acuerda. Con el agua arriba, se va antes. */
  llama(): boolean { if (this.fase === 'calma') { this.calma = Math.min(this.calma, this.t + 1.6); return true; } if (this.fase === 'alta') { this.t = Math.max(this.t, DURA.alta - 1.2); return true; } return false; }
  /** Uno toca del otro lado del cuero. Cuatro latidos seguidos junto con él, y él suelta los palos. */
  toca(): Suceso['que'] | null { if (this.fase !== 'noche') return this.llama() ? 'empieza' : null; if (this.T.tambor < INF) return null; const l = this.tn % LATIDO, mal = Math.min(l, LATIDO - l) > 0.3; if (this.tn - this.antes < LATIDO * 0.5) return null; const sigue = this.tn - this.antes < LATIDO * 1.5; this.antes = this.tn; if (mal) { this.bien = 0; return 'yerra'; } this.bien = sigue ? this.bien + 1 : 1; if (this.bien >= 4) { this.quita('tambor'); return 'releva'; } return 'golpe'; }
  private pasa(antes: number, t: number) { return antes < t && this.tn >= t; }
  /** Un paso del reloj. Devuelve lo que pasó. */
  paso(dt: number): Suceso[] { const E = this.e; E.length = 0; this.t += dt; const a = this.tn; if (this.tn >= 0) this.tn += dt;
    if (this.fase === 'calma') { if (this.t >= this.calma) { this.fase = 'noche'; this.t = 0; this.tn = 0; this.n++; for (const k of CAMBIOS) if (this.T[k] < INF) this.T[k] = -INF; this.bien = 0; this.antes = -9; this.traza(); E.push({ que: 'empieza' }, { que: 'golpe', n: 1 }); } }
    else if (this.fase === 'noche') { for (let g = 1; g < GOLPES; g++) if (this.pasa(a, g * GOLPE)) E.push({ que: 'golpe', n: g + 1 }); if (this.pasa(a, this.P.llave)) E.push({ que: 'llave' }); if (this.pasa(a, 54.2)) E.push({ que: 'compuerta' }); if (this.P.cadena < INF && this.pasa(a, this.P.cadena)) E.push({ que: 'cadena' }); this.P.farol.forEach((t, k) => { if (this.pasa(a, t)) E.push({ que: 'farol', n: k + 1 }); }); if (this.tn >= this.P.rio) { this.fase = 'sube'; this.t = 0; E.push({ que: 'rio' }); } }
    else if (this.fase === 'sube') { if (this.t >= DURA.sube) { this.fase = 'alta'; this.t = 0; E.push({ que: 'alta' }); } } else if (this.fase === 'alta') { if (this.t >= DURA.alta) { this.fase = 'baja'; this.t = 0; E.push({ que: 'baja' }); } } else if (this.t >= DURA.baja) { this.fase = 'calma'; this.t = 0; this.tn = -1; this.calma = DURA.calma - (this.T.viga < INF ? AGUANTA * 0.6 : 0); E.push({ que: 'calma' }); }
    const f = this.fase, A = AGUA.alta, B = AGUA.baja, su = (q: number) => q * q * (3 - 2 * q); this.y = f === 'sube' ? nivelEn(this.P.rio + this.t, this.P.rio) : f === 'alta' ? A : f === 'baja' ? A + (B - A) * su(Math.min(1, this.t / DURA.baja)) : B; this.C.E.barca = (f === 'sube' || f === 'alta' || f === 'baja') && this.P.barca < this.P.rio && !this.P.todos ? true : this.P.todos; return E; }
  /** ¿Dónde está, y qué hace? Nada si esta parte no es la suya. */
  donde(q: Quien): Pose | null { if (this.tn < 0) return null; const Z = this.Z[q], t = this.tn, i = Math.min(Z.x.length - 2, Math.floor(t / DT)), f = Math.min(1, t / DT - i), x = Z.x[i] + (Z.x[i + 1] - Z.x[i]) * f, y = Z.y[i] + (Z.y[i + 1] - Z.y[i]) * f, h = Z.h[i] + (Z.h[i + 1] - Z.h[i]) * f, v = Math.hypot(Z.x[i + 1] - Z.x[i], Z.y[i + 1] - Z.y[i]) / DT, ah = t > Z.ahoga, m = Z.mira[i]; if (ah && t > Z.ahoga + 5) return null;
    let luz = Math.min(1, t / 1.6); const t0 = this.P.C[q].P[0].t; if (this.P.todos && q !== 'novia') luz = Math.max(0, Math.min(1, (t - t0) / 3)); if (ah) luz *= Math.max(0, 1 - (t - Z.ahoga) / 5); if (this.fase === 'baja') luz *= Math.max(0, 1 - this.t / 7); if (luz <= 0.01) return null; let rumbo = m ? Math.atan2(m[1], m[0]) : 0; if (v > 0.2) rumbo = Math.atan2(Z.y[i + 1] - Z.y[i], Z.x[i + 1] - Z.x[i]); else if (!m) { for (let k = i; k > 0; k--) if (Math.hypot(Z.x[k] - Z.x[i], Z.y[k] - Z.y[i]) > 0.2) { rumbo = Math.atan2(Z.y[i] - Z.y[k], Z.x[i] - Z.x[k]); break; } } return { x, y, h, rumbo, v, hace: Z.hace[i], luz, ahogado: ah }; }
  /** ¿Se salva esta noche? */ salvo(q: Quien) { return this.Z[q].ahoga === INF; }
  /** La puerta del Palacio: la abre ella al salir, y se cierra sola cuando el agua ya se fue. La última noche queda abierta. */ get palacio() { return this.P.todos || (this.tn > 2.2 && this.fase !== 'calma'); }
  /** La compuerta: 0 arriba, 1 caída. */ get compuerta() { if (this.tn < 0) return 0; const c = Math.max(0, Math.min(1, (this.tn - 54) / 0.35)); return this.fase === 'noche' ? c : this.fase === 'sube' ? Math.max(0, 1 - this.t / 0.5) : 0; }
  /** La cadena del brazo: 0 tensa, 1 en el fondo. */ get cadena() { return this.tn < 0 || this.P.cadena === INF ? 0 : Math.max(0, Math.min(1, (this.tn - this.P.cadena + 2) / 2)); }
  /** El barco de Ama, por el río de afuera, yéndose: de 0 a 1 por su camino, o nada. */ barco(): { x: number; y: number; rumbo: number; f: number } | null { const t0 = 30, t1 = 80; if (this.tn < t0 || this.tn > t1) return null; const f = (this.tn - t0) / (t1 - t0), s = f * (BARCO.length - 1), k = Math.min(BARCO.length - 2, Math.floor(s)), g = s - k, a = BARCO[k], b = BARCO[k + 1]; return { x: a[0] + (b[0] - a[0]) * g, y: a[1] + (b[1] - a[1]) * g, rumbo: Math.atan2(b[1] - a[1], b[0] - a[0]), f }; }
}
/** Entre golpe y golpe el cuero late: seis veces por golpe. */ export const LATIDO = GOLPE / 6;
