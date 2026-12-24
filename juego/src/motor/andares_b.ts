// El andar de cada clase (24 dic 2026). Rick: "caminar y correr propios por clase, hoy las ocho comparten los mismos cuatro movimientos base". Y era cierto: las ocho pisaban con el mismo
// clip y solo cambiaba un poco cómo llevaban el pecho. Acá cada una se para, camina y corre a su manera: de qué movimientos capturados sale su paso (mezclados con el pie puesto en
// el mismo momento), cómo se mece la cadera y los hombros, cuánto se agacha en cada apoyo, dónde lleva los brazos. La velocidad de la clase no cambia: la zancada de este
// paso con este cuerpo se mide al armarlo (`__pasoDe`) y de ahí sale cuántos pasos da, así que los pies no patinan. `__andarViejo` vuelve a lo de antes.
const G = globalThis as any;
/**
 * Un paso: `c` los clips (con su peso) y lo que se mece. Van en grados; `x: [fijo, vaivén]` es fijo más lo que cambia dos veces por ciclo (en cada apoyo).
 * ladeo: los hombros contra la cadera. cadY y cadZ: la cadera, adelante con la pierna y caída del lado que va en el aire. vaiven: el tronco sobre el pie que apoya.
 */
interface Paso { c: [string, number][]; ladeo?: number; cadY?: number; cadZ?: number; vaiven?: number; agacha?: [number, number]; pecho?: [number, number]; cabeza?: [number, number]; hombros?: [number, number]; codos?: number; abre?: number; talon?: number; bal?: number; ladeoCab?: number; cojea?: number; /** torcido fijo (el hombro que va delante) */ ladeo0?: number; /** hacia dónde mira la cara del escudo: [grados desde el frente hacia su lado, cuánto se echa atrás, peso] */ escudo?: [number, number, number];
  /** los brazos por IK, [afuera, arriba, adelante, peso, codo afuera, arriba, adelante] en largos de brazo, y cuánto se mueven con el paso (adelante) */
  r?: number[]; l?: number[]; mueve?: number }
/** Cómo se para: el clip, y un gesto lento que da la vuelta cada dos respiros. */
interface Parado { c: [string, number][]; p: (u: number) => Record<string, number>; r?: (u: number) => number[] | null; l?: (u: number) => number[] | null }
const S = (u: number) => Math.sin(u * 2 * Math.PI), C = (u: number) => Math.cos(u * 2 * Math.PI);
/** Un pulso suave que solo está entre a y b del ciclo. */
const rato = (u: number, a: number, b: number, sube = 0.06) => { const q = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); }; return q((u - a) / sube) * (1 - q((u - b) / sube)); };

const ANDAR: Record<string, { quieto?: Parado; caminar?: Paso; correr?: Paso }> = {
  // pesado: los hombros se mecen con cada pisada, los brazos lejos del cuerpo; corre embistiendo, el pecho por delante
  berserker: {
    quieto: { c: [['Idle_Loop', 0.55], ['Sword_Idle', 0.45]], p: (u) => ({ pecho: 5 + 3.5 * S(2 * u), hombros: 3 + 3.5 * S(2 * u + 0.05), codos: 7, abre: 5, agacha: 5, vaiven: 3 * S(u), cadZ: -2.5 * S(u), cabeza: -5 - 2 * S(2 * u), mira: 16 * rato(u, 0.12, 0.34) - 14 * rato(u, 0.6, 0.8) }) },
    caminar: { c: [['Walk_Loop', 1]], ladeo: 13, cadY: 4, cadZ: 3.5, vaiven: 5, agacha: [5, 6], pecho: [8, 2.5], cabeza: [-7, -2], hombros: [4, 3.5], codos: 10, abre: 5, bal: 6 },
    correr: { c: [['Sprint_Loop', 0.3], ['Jog_Fwd_Loop', 0.7]], ladeo: 11, ladeo0: -15, cadY: 5, vaiven: 5, agacha: [9, 8], pecho: [12, 4], cabeza: [-12, -3], hombros: [2, 2], abre: 3, bal: -10 } },
  // firme: derecho, el escudo arriba, la pisada pareja; corre sin perder la línea
  templario: {
    quieto: { c: [['Idle_Loop', 1]], p: (u) => ({ pecho: -3 + 1.6 * S(2 * u), hombros: 1.5 * S(2 * u), abre: 3, cadZ: 1.5 * S(u), vaiven: -1.5 * S(u), mira: 20 * rato(u, 0.2, 0.42, 0.09) - 20 * rato(u, 0.62, 0.84, 0.09), cabeza: 1 }) },
    caminar: { c: [['Walk_Formal_Loop', 0.6], ['Walk_Loop', 0.4]], ladeo: 4, cadY: 2, agacha: [0, 3.5], pecho: [-4, 1], cabeza: [3, 0], bal: -4, l: [0.26, -0.46, 0.44, 0.8, 0.7, -1, -0.5], mueve: 0.03, escudo: [52, 4, 1] },
    correr: { c: [['Jog_Fwd_Loop', 0.65], ['Walk_Formal_Loop', 0.35]], ladeo: 6, cadY: 3, agacha: [4, 6], pecho: [5, 2], cabeza: [-4, -1], hombros: [2, 1.5], l: [0.24, -0.34, 0.5, 0.85, 0.7, -1, -0.5], mueve: 0.04, escudo: [46, 6, 1] } },
  // casi flota: paso largo y derecho, los brazos quietos y abiertos, la cabeza no sube ni baja
  arcanista: {
    quieto: { c: [['Idle_Loop', 1]], p: (u) => ({ pecho: -3 + 1.8 * S(2 * u), cadZ: 4.5 + 2 * S(u), vaiven: -3.5 - 1.5 * S(u), ladeo: 5 * S(u), ladeoCab: 3.5 * S(u + 0.1), mira: 12 * S(u + 0.2) }), l: (u) => { const k = rato(u, 0.3, 0.72, 0.1); return k > 0.01 ? [0.28 + 0.07 * S(u * 3), -0.12 + 0.07 * C(u * 3), 0.62, k, 0.7, -1, 0] : null; } },
    caminar: { c: [['Walk_Formal_Loop', 1]], ladeo: -2, cadY: 6, cadZ: 5, vaiven: 1.5, agacha: [0, -3], pecho: [-6, 0], cabeza: [4, 0], codos: 7, bal: -13 },
    correr: { c: [['Jog_Fwd_Loop', 0.5], ['Walk_Formal_Loop', 0.5]], ladeo: 4, cadY: 5, cadZ: 3, agacha: [2, 1], pecho: [-4, 0], cabeza: [3, 0], codos: 6, l: [0.5, -0.55, -0.55, 0.85, 0.5, 0.1, -1], mueve: 0.12 } },
  // agachada: pisa suave, mira a los lados; corre baja, echada hacia adelante, el brazo libre atrás
  cazadora: {
    quieto: { c: [['Idle_Loop', 0.8], ['Crouch_Idle_Loop', 0.2]], p: (u) => ({ pecho: 2 + 1.5 * S(2 * u), cabeza: -5, agacha: 2, mira: 34 * rato(u, 0.08, 0.36, 0.05) - 34 * rato(u, 0.52, 0.82, 0.05), ladeo: 8 * rato(u, 0.1, 0.36, 0.07) - 8 * rato(u, 0.54, 0.82, 0.07) }) },
    caminar: { c: [['Crouch_Fwd_Loop', 0.26], ['Walk_Loop', 0.74]], ladeo: 6, cadY: 6, cadZ: 4, agacha: [4, 3], pecho: [4, 1], cabeza: [-9, 0], bal: -8 },
    correr: { c: [['Sprint_Loop', 0.45], ['Jog_Fwd_Loop', 0.55]], ladeo: 8, cadY: 6, cadZ: 2, agacha: [7, 5], pecho: [11, 2], cabeza: [-15, -1], bal: -14, l: [0.25, -0.62, -0.6, 0.7, 0.4, 0.4, -1], mueve: 0.2 } },
  // encorvado: arrastra una pierna, la garra adelante; corre como si algo lo tirara
  nigromante: {
    quieto: { c: [['Spell_Simple_Idle_Loop', 0.8], ['Zombie_Idle_Loop', 0.2]], p: (u) => ({ pecho: 10 + 3 * S(2 * u), cuello: 7, cabeza: -9, ladeoCab: 7 * S(u) + 6 * rato(u, 0.55, 0.62, 0.02), vaiven: 2.5 * S(u), ladeo: 6 * S(u + 0.15) }) },
    caminar: { c: [['Walk_Formal_Loop', 0.7], ['Zombie_Walk_Fwd_Loop', 0.3]], ladeo: 7, cadY: 3, vaiven: 4, agacha: [3, 3], pecho: [4, 2], cabeza: [-9, 0], hombros: [2, 2], cojea: 5, ladeoCab: 5 },
    correr: { c: [['Jog_Fwd_Loop', 0.6], ['Walk_Formal_Loop', 0.4]], ladeo: 8, vaiven: 3, agacha: [6, 4], pecho: [9, 3], cabeza: [-15, -2], hombros: [2, 2], cojea: 4, bal: -8, l: [0.22, -0.32, 0.55, 0.75, 0.8, -0.8, 0], mueve: 0.16 } },
  // liviano: sobre la punta de los pies, el centro quieto; corre parejo con los brazos recogidos
  monje: {
    quieto: { c: [['Idle_Loop', 0.7], ['Crouch_Idle_Loop', 0.3]], p: (u) => ({ pecho: -1 + 2.4 * S(2 * u), agacha: 3 + 2.5 * C(2 * u), abre: 6, cabeza: 2, ladeo: -12, mira: 11, cadZ: 1.5 * S(u) }), r: (u) => [-0.1 + 0.03 * S(u), -0.1 + 0.05 * S(2 * u), 0.4, 0.85, 0.6, -1, -0.2], l: (u) => [-0.06 - 0.04 * S(u), 0.2 + 0.06 * S(2 * u + 0.1), 0.62, 0.85, 0.5, -1, 0] },
    caminar: { c: [['Walk_Loop', 0.88], ['Idle_Loop', 0.12]], ladeo: 4, cadY: 4, cadZ: 2, agacha: [2, -4], pecho: [-3, 1], cabeza: [2, 0], talon: 11, bal: -4 },
    correr: { c: [['Sprint_Loop', 0.6], ['Jog_Fwd_Loop', 0.4]], ladeo: 5, cadY: 5, agacha: [3, -4], pecho: [-3, 1], cabeza: [0, 0], talon: 9, bal: -12 } },
  // ancho, de animal: el peso entero de un lado al otro; corre echado hacia adelante, casi a la carga
  druida: {
    quieto: { c: [['Idle_Loop', 1]], p: (u) => ({ pecho: 5 + 2.6 * S(2 * u), hombros: 3 * S(2 * u), abre: 6, agacha: 4, vaiven: 4.5 * S(u), cadZ: -3 * S(u), cabeza: -6, ladeoCab: -3 * S(u), mira: 18 * rato(u, 0.3, 0.5, 0.08) }) },
    caminar: { c: [['Walk_Loop', 1]], ladeo: 11, cadY: 5, cadZ: 4, vaiven: 7, agacha: [7, 4], pecho: [12, 1.5], cabeza: [-11, 0], hombros: [3, 3], abre: 8, bal: 4 },
    correr: { c: [['Jog_Fwd_Loop', 0.75], ['Sprint_Loop', 0.25]], ladeo: 11, cadY: 5, vaiven: 5, agacha: [8, 7], pecho: [10, 3], cabeza: [-14, -2], hombros: [2, 2], abre: 5, bal: -14 } },
  // apurado: pasitos cortos y rápidos, los hombros arriba, la cabeza que va de un lado al otro cuidando los frascos
  alquimista: {
    quieto: { c: [['Idle_Loop', 0.8], ['Idle_Talking_Loop', 0.2]], p: (u) => ({ pecho: 4 + 2 * S(2 * u) + 9 * rato(u, 0.44, 0.66, 0.06), cabeza: 14 * rato(u, 0.44, 0.66, 0.05) - 3, mira: 26 * rato(u, 0.06, 0.2, 0.03) - 24 * rato(u, 0.24, 0.38, 0.03) + 18 * rato(u, 0.46, 0.64, 0.05), hombros: 2 + 2 * S(2 * u), cadZ: 3 * S(u), vaiven: -2.5 * S(u) }) },
    caminar: { c: [['Walk_Loop', 0.8], ['Idle_Loop', 0.2]], ladeo: 7, cadY: 5, vaiven: 2, agacha: [3, 5], pecho: [6, 2], cabeza: [-4, -2], hombros: [4, 3], codos: 6, bal: 4 },
    correr: { c: [['Jog_Fwd_Loop', 0.85], ['Idle_Loop', 0.15]], ladeo: 10, cadY: 5, vaiven: 3, agacha: [5, 8], pecho: [5, 3], cabeza: [-7, -3], hombros: [4, 3], codos: 5, bal: -8 } },
};

const N = 24, NQ = 16;
/** En qué momento del clip va más adelante el pie derecho (fracción del ciclo), del primer armónico de lo que se separan los pies. */
function faseDe(w: any, clip: string): number { const k = '|' + clip, c = (FASE[k] ??= (() => { try { const L = w.__fasePie(clip) as number[]; let a = 0, b = 0; L.forEach((z, i) => { a += z * Math.cos((i / L.length) * 2 * Math.PI); b += z * Math.sin((i / L.length) * 2 * Math.PI); }); return Math.hypot(a, b) < 0.15 ? -1 : (Math.atan2(b, a) / (2 * Math.PI) + 1) % 1; } catch { return -1; } })()); return c; }
const FASE: Record<string, number> = {};
const dur: Record<string, number> = {};
/** Las recetas de la clase con su propio andar. Devuelve también lo medido, para que los pies y las huellas caigan donde pisan. */
export function conAndares(R: Record<string, any>, clase: string, w: any): { R: Record<string, any>; pasos: Record<string, { z: number; pies: any }> } {
  const A = ANDAR[clase], pasos: Record<string, { z: number; pies: any }> = {}; if (!A || G.__andarViejo || typeof w?.__pasoDe !== 'function') return { R, pasos };
  if (!Object.keys(dur).length) Object.assign(dur, w.__clips()); const o: Record<string, any> = Object.create(null), D = Object.getOwnPropertyDescriptors(R); Object.defineProperties(o, D); const hay = (c: [string, number][]) => c.every(([k]) => dur[k] > 0);
  for (const acc of ['caminar', 'correr'] as const) { const P = A[acc], b = R[acc]; if (!P || !b || !hay(P.c)) continue;
    const f0 = P.c.map(([k]) => faseDe(w, k)), cu: any[] = [], est: any[] = [], dos = (v: [number, number] | undefined, k: number) => (v ? v[0] + v[1] * k : 0);
    for (let i = 0; i < N; i++) { const u = i / N, c2 = C(2 * u); // (u = 0: el pie derecho adelante; el apoyo es ahí y a la mitad)
      cu.push([P.c.map(([k, p], q) => [k, ((u + (f0[q] < 0 ? 0 : f0[q])) % 1) * dur[k], p]), 0]);
      const p: Record<string, number> = { pecho: dos(P.pecho, c2), cabeza: dos(P.cabeza, c2), agacha: dos(P.agacha, 0.5 + 0.5 * c2), hombros: dos(P.hombros, c2), codos: P.codos ?? 0, abre: P.abre ?? 0, ladeo: (P.ladeo0 ?? 0) + (P.ladeo ?? 0) * C(u), mira: -(P.ladeo0 ?? 0) * 0.9,  cadY: -(P.cadY ?? 0) * C(u), cadZ: (P.cadZ ?? 0) * S(u), vaiven: -(P.vaiven ?? 0) * S(u), talon: P.talon ?? 0, ladeoCab: (P.ladeoCab ?? 0) * S(u), balR: -(P.bal ?? 0) * C(u), balL: (P.bal ?? 0) * C(u) };
      if (P.cojea) { const k = Math.max(0, S(u)); p.agacha += P.cojea * 1.4 * k; p.vaiven -= P.cojea * k; p.pecho += P.cojea * 0.8 * k; }
      const e: any = { u, porte: Object.fromEntries(Object.entries(p).filter(([, v]) => Math.abs(v) > 0.01)) }; if (P.escudo) e.porte.escudoM = P.escudo;
      if (P.r || P.l) { const m = P.mueve ?? 0, br = (v: number[] | undefined, sg: number, s: number) => (v ? [sg * v[0], v[1], v[2] + s * m * C(u), v[3], sg * v[4], v[5], v[6]] : undefined); e.ik = { r: br(P.r, -1, -1), l: br(P.l, 1, 1) }; }
      est.push(e); }
    const rc: any = { ...b, cuadros: cu, n: N, medios: 0, est, agarre: b.agarre ? new Array(N).fill(b.agarre[0]) : undefined, sangre: null, andar: clase };
    try { const m = w.__pasoDe(rc); if (m && m.z > 4) { Object.defineProperty(o, acc, { value: rc, enumerable: true, configurable: true, writable: true }); pasos[acc] = m; } } catch { /* queda el de siempre */ } }
  { const P = A.quieto, b = R.quieto; if (P && b && hay(P.c)) { const cu: any[] = [], est: any[] = [];
    for (let i = 0; i < NQ; i++) { const u = i / NQ, e: any = { u, porte: P.p(u) }; cu.push([P.c.map(([k, p]) => [k, ((2 * u) % 1) * dur[k], p]), 0]); const r = P.r?.(u), l = P.l?.(u); if (r || l) e.ik = { r: r ? [-r[0], r[1], r[2], r[3], -r[4], r[5], r[6]] : undefined, l: l || undefined }; est.push(e); }
    Object.defineProperty(o, 'quieto', { value: { ...b, cuadros: cu, n: NQ, medios: 0, est, agarre: b.agarre ? new Array(NQ).fill(b.agarre[0]) : undefined, sangre: null, andar: clase }, enumerable: true, configurable: true, writable: true }); } }
  return { R: o, pasos };
}
G.__andaresB = { ANDAR, conAndares };
