// Modo A de la prueba de movimiento: el cuerpo del motor se mueve con movimiento capturado de personas (la biblioteca
// libre de Quaternius, CC0, datos/mocap_ual.json). Cada cuadro del clip se traduce a la Pose del motor: pies plantados
// donde pisó la persona, cadera, columna y cabeza con sus giros, y las manos a su punto con el codo hacia donde iba. El
// cuerpo, la ropa y el equipo siguen siendo los del motor: solo cambia cómo se mueve.
// Se enciende con `globalThis.__modoAnim = 'a'` (el juego lo pone desde Opciones de la prueba; el obrero del pintor y el
// horneador también). Sin eso no hace nada.
import datos from './datos/mocap_ual.json';
import type { Pose, Accion, ArmaPose, Presentacion, ManoPose, Porte } from './figura';

type V = [number, number, number];
interface Clip { dur: number; fr: number[][] }
const D = datos as { J: string[]; clips: Record<string, Clip> };
const IX: Record<string, number> = Object.fromEntries(D.J.map((j, i) => [j, i]));
const NJ = D.J.length;

export const modoA = () => (globalThis as { __modoAnim?: string }).__modoAnim === 'a';
/** A y B caminan con el mismo clip: el juego avanza con su zancada en los dos. */
export const modoMocap = () => { const m = (globalThis as { __modoAnim?: string }).__modoAnim; return m === 'a' || m === 'b'; };

/** Un cuadro del clip en el tiempo u (0..1), interpolado; posiciones en unidades de alto (1 = una persona). */
function cuadro(c: Clip, u: number, bucle: boolean) {
  const n = c.fr.length; let x = u * n; if (bucle) x = ((x % n) + n) % n; else x = Math.max(0, Math.min(n - 1, u * (n - 1)));
  const i0 = Math.floor(x), i1 = bucle ? (i0 + 1) % n : Math.min(n - 1, i0 + 1), t = x - i0, a = c.fr[i0], b = c.fr[i1];
  const J = (j: string): V => { const k = IX[j] * 3; return [((a[k] + (b[k] - a[k]) * t) / 1000), ((a[k + 1] + (b[k + 1] - a[k + 1]) * t) / 1000), ((a[k + 2] + (b[k + 2] - a[k + 2]) * t) / 1000)]; };
  const k = NJ * 3; const cab: V = [(a[k] + (b[k] - a[k]) * t) / 1000, (a[k + 1] + (b[k + 1] - a[k + 1]) * t) / 1000, (a[k + 2] + (b[k + 2] - a[k + 2]) * t) / 1000];
  return { J, cab };
}
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const deg = (r: number) => (r * 180) / Math.PI;
const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

// el reposo del clip de pie: alturas y largos de referencia
const R0 = cuadro(D.clips.Idle_Loop, 0, true);
const PELVIS0 = R0.J('pelvis')[2], TOB0 = (R0.J('foot_l')[2] + R0.J('foot_r')[2]) / 2;
const K = 31 / PELVIS0; // la cadera del motor está a 31 de alto: todo se escala con eso
const BRAZO_MOCAP = len(sub(R0.J('upperarm_r'), R0.J('lowerarm_r'))) + len(sub(R0.J('lowerarm_r'), R0.J('hand_r'))) + len(sub(R0.J('hand_r'), R0.J('middle_01_r'))) * 0.6;
const BRAZO_MOTOR = 11.5 + 10.2 + 1.9;

/** Dónde cae el golpe en cada clip (0..1): el cuadro en que la mano va más rápido. */
const impactos = new Map<string, number>();
function impactoDe(nom: string): number {
  let v = impactos.get(nom); if (v !== undefined) return v;
  const c = D.clips[nom], n = c.fr.length; let mejor = 0, ui = 0.5;
  for (let i = 1; i < n; i++) { const a = cuadro(c, i / (n - 1), false).J('hand_r'), b = cuadro(c, (i - 1) / (n - 1), false).J('hand_r'); const s = len(sub(a, b)); if (s > mejor) { mejor = s; ui = i / (n - 1); } }
  impactos.set(nom, ui); return ui;
}

/** Qué clip va con cada acción y arma (null: esa acción sigue con la pose del motor). */
function clipDe(acc: Accion, arma: ArmaPose, estilo?: Presentacion, porte?: Porte, f = 0): { nom: string; bucle: boolean; brazos: boolean } | null {
  const ov = (globalThis as { __clipA?: Record<string, string> }).__clipA?.[acc]; if (ov) return { nom: ov, bucle: acc === 'quieto' || acc === 'caminar' || acc === 'correr', brazos: true };
  const zombi = porte === 'bestia';
  const armaRara = arma === 'arco' || arma === 'ballesta' || arma === 'baculo';
  switch (acc) {
    case 'quieto': return { nom: zombi ? 'Zombie_Idle_Loop' : 'Idle_Loop', bucle: true, brazos: !armaRara && arma !== 'dos' && arma !== 'asta' };
    case 'caminar': return { nom: zombi ? 'Zombie_Walk_Fwd_Loop' : 'Walk_Loop', bucle: true, brazos: !armaRara && arma !== 'dos' && arma !== 'asta' };
    case 'correr': return { nom: 'Jog_Fwd_Loop', bucle: true, brazos: !armaRara && arma !== 'dos' && arma !== 'asta' };
    case 'herido': return { nom: 'Hit_Chest', bucle: false, brazos: !armaRara };
    case 'morir': return { nom: 'Death01', bucle: false, brazos: true };
    case 'atacar':
      if (zombi) return { nom: 'Zombie_Scratch', bucle: false, brazos: true };
      if (arma === 'nada' || arma === 'garras') return { nom: estilo === 'kata' ? 'Punch_Jab' : 'Punch_Cross', bucle: false, brazos: true };
      if (arma === 'una') return { nom: 'Sword_Regular_A', bucle: false, brazos: true };
      if (arma === 'dos' || arma === 'segur') return { nom: 'Sword_Heavy_Combo', bucle: false, brazos: true };
      return null; // (arco, ballesta, báculo, asta: el golpe del motor; el cuerpo de abajo igual sigue al clip de reposo)
    case 'lanzar':
      if (estilo === 'frasco') return { nom: 'OverhandThrow', bucle: false, brazos: true };
      if (arma === 'arco' || arma === 'ballesta') return null;
      return { nom: 'Spell_Simple_Shoot', bucle: false, brazos: true };
    default: return null;
  }
}

/** Cuánto avanza el cuerpo en un ciclo de caminar o correr con el clip (unidades del motor, alto 1). */
export function zancadaA(acc: 'caminar' | 'correr', zombi = false): number {
  const c = D.clips[acc === 'correr' ? 'Jog_Fwd_Loop' : zombi ? 'Zombie_Walk_Fwd_Loop' : 'Walk_Loop'];
  let mn = Infinity, mx = -Infinity; for (let i = 0; i < c.fr.length; i++) { const x = cuadro(c, i / c.fr.length, true).J('foot_r')[0]; mn = Math.min(mn, x); mx = Math.max(mx, x); }
  return 2 * (mx - mn) * K;
}

/**
 * La pose del motor desde el clip. Devuelve false si esa acción no tiene clip (queda la del motor). `u` es el tiempo de
 * la acción (0..1); `ti` el cuadro de impacto que espera el juego (0..1) para que el golpe caiga cuando hace daño.
 */
export function poseA(p: Pose, acc: Accion, u: number, arma: ArmaPose, estilo?: Presentacion, mano?: ManoPose, porte?: Porte, ti?: number): boolean {
  const cl = clipDe(acc, arma, estilo, porte); if (!cl) return false;
  const c = D.clips[cl.nom]; if (!c) return false;
  // el golpe cae cuando el juego hace el daño: el clip se estira o se encoge a los dos lados del impacto
  let uc = u;
  if ((acc === 'atacar' || acc === 'lanzar') && ti !== undefined && ti > 0 && ti < 1) { const ui = impactoDe(cl.nom); uc = u < ti ? (u / ti) * ui : ui + ((u - ti) / (1 - ti)) * (1 - ui); }
  // morir: el clip entero pero la caída en sí la hace el motor (gira el cuerpo sobre los pies)
  const q0 = cuadro(c, uc, cl.bucle);
  // el clip gira el cuerpo entero (los golpes dan media vuelta): todo se mide respecto de hacia dónde miran la cadera y los
  // hombros juntos en ese cuadro; el sprite ya mira a su rumbo. Así el motor no lo lee como una torsión de la cintura.
  const yaw = (a: V, b: V) => { const v = sub(b, a); return Math.atan2(-v[0], v[1]); };
  const yh = yaw(q0.J('thigh_l'), q0.J('thigh_r')), ys = yaw(q0.J('upperarm_l'), q0.J('upperarm_r'));
  const mitad = Math.atan2(Math.sin(yh) + Math.sin(ys), Math.cos(yh) + Math.cos(ys)), fi = -mitad * (acc === 'morir' ? 0 : 1);
  const cf = Math.cos(fi), sf = Math.sin(fi), p0 = q0.J('pelvis');
  const rot = (v: V): V => { const x = v[0] - p0[0], y = v[1] - p0[1]; return [p0[0] + x * cf - y * sf, p0[1] + x * sf + y * cf, v[2]]; };
  const J = (j: string) => rot(q0.J(j)), q = { cab: ((): V => { const v = q0.cab; return [v[0] * cf - v[1] * sf, v[0] * sf + v[1] * cf, v[2]]; })() };
  const pel = J('pelvis'), cuello = J('neck_01'), sp1 = J('spine_01');
  const tl = J('thigh_l'), tr = J('thigh_r'), fl = J('foot_l'), fr = J('foot_r');
  // cadera: corrimiento, giro y ladeo (el giro + lleva la derecha atrás)
  const vh = sub(tr, tl);
  p.giroCadera = Math.max(-35, Math.min(35, deg(Math.atan2(-vh[0], vh[1]))));
  p.ladeoCadera = deg(Math.atan2(vh[2], Math.hypot(vh[0], vh[1])));
  p.lateral = pel[1] * K / 1; p.avanza = pel[0] * K;
  p.bajar = (PELVIS0 - pel[2]) * K;
  // pies plantados donde pisó la persona
  p.plantado = true; delete p.suelo; delete p.zCadera; delete p.vuelo;
  p.pasos = [fr[0] * K, fl[0] * K];
  p.abre = [fr[1] * K - 3.6, -fl[1] * K - 3.6];
  p.alza = [Math.max(0, (fr[2] - TOB0) * K), Math.max(0, (fl[2] - TOB0) * K)];
  const tal = (f: V, b: V) => Math.max(0, Math.min(1, ((f[2] - b[2]) * K - 1.2) / 3));
  p.puntillas = [tal(fr, J('ball_r')), tal(fl, J('ball_l'))];
  const pg = (f: V, b: V, s: number) => { const d = sub(b, f); return Math.max(-25, Math.min(35, s * deg(Math.atan2(d[1], d[0])))); };
  p.pieGiro = [pg(fr, J('ball_r'), 1), pg(fl, J('ball_l'), -1)];
  // columna: inclinación adelante, ladeo y giro de los hombros
  const col = sub(cuello, sp1);
  const tope = (v: number, a: number) => Math.max(-a, Math.min(a, v));
  p.torso = tope(deg(Math.atan2(col[0], col[2])), 40);
  p.ladeo = tope(deg(Math.atan2(col[1], col[2])), 22);
  const vs = sub(J('upperarm_r'), J('upperarm_l'));
  p.giroTorso = tope(deg(Math.atan2(-vs[0], vs[1])), 50);
  // cabeza: cabecea (+ abajo) y gira sobre el torso
  const cab = q.cab;
  p.cabeza = tope(deg(Math.asin(Math.max(-1, Math.min(1, -cab[2])))) - p.torso, 35);
  p.giroCabeza = tope(deg(Math.atan2(cab[1], cab[0])) + p.giroTorso, 50);
  p.ladeoCabeza = 0;
  // brazos: la mano a su punto (desde el hombro, con el largo del brazo del motor) y el codo hacia donde iba
  if (cl.brazos) {
    const k = BRAZO_MOTOR / BRAZO_MOCAP;
    const brazo = (s: 'r' | 'l') => {
      const h = J('upperarm_' + s), co = J('lowerarm_' + s), ma = mid(J('hand_' + s), J('middle_01_' + s));
      const d = sub(ma, h), sgn = s === 'r' ? 1 : -1;
      // el hombro del motor: 6,4 al costado y 16,5 sobre la cadera; con la columna inclinada se corre con ella
      const hm: V = [p.avanza + col[0] / Math.max(0.05, len(col)) * 16.5, sgn * 6.4 + p.lateral!, 31 - p.bajar + 16.5 * Math.cos(Math.atan2(col[0], col[2]))];
      const meta: [number, number, number] = [hm[0] + d[0] * K * k, (hm[1] + d[1] * K * k), hm[2] + d[2] * K * k];
      const polo = sub(co, mid(h, ma)), l = len(polo) || 1;
      return { meta, polo: [polo[0] / l, polo[1] / l, polo[2] / l] as [number, number, number] };
    };
    const bd = brazo('r'); p.manoD = bd.meta; p.codoD = bd.polo;
    if (!mano || acc === 'morir') { const bi = brazo('l'); p.manoI = bi.meta; p.codoI = bi.polo; }
    delete p.armaD; delete p.armaRel;
    // la hoja sigue a la muñeca capturada: sale del puño del lado del pulgar, de través a los dedos
    if (acc === 'atacar') {
      const h = J('hand_r'), dd = sub(J('middle_01_r'), h), tb = sub(J('thumb_01_r'), mid(h, J('middle_01_r'))), ld = len(dd) || 1, df: V = [dd[0] / ld, dd[1] / ld, dd[2] / ld];
      const pr = tb[0] * df[0] + tb[1] * df[1] + tb[2] * df[2]; let ax: V = [tb[0] - df[0] * pr, tb[1] - df[1] * pr, tb[2] - df[2] * pr]; const la = len(ax);
      if (la > 1e-4 && (arma === 'una' || arma === 'dos' || arma === 'segur')) { ax = [ax[0] / la, ax[1] / la, ax[2] / la]; p.armaD = [deg(Math.acos(Math.max(-1, Math.min(1, ax[2])))), deg(Math.atan2(ax[1], ax[0]))]; }
    }
  }
  // morir: el cuerpo se va al piso con el clip; cuando el tronco pasa de 20° el motor lo tumba hacia ese lado
  if (acc === 'morir') {
    const tr2 = sub(J('Head'), pel), inc = deg(Math.atan2(Math.hypot(tr2[0], tr2[1]), tr2[2]));
    const cae = Math.max(0, Math.min(1, (inc - 15) / 70)) * Math.max(0, Math.min(1, (0.45 - J('Head')[2]) / 0.25 + 0.4));
    p.caida = Math.max(0, Math.min(1, (inc - 10) / 75));
    p.caidaDir = deg(Math.atan2(tr2[1], tr2[0]));
    if (p.caida > 0.05) { p.torso = 0; p.ladeo = 0; p.giroTorso *= 1 - p.caida; p.plantado = p.caida < 0.5; }
    void cae;
  }
  return true;
}
