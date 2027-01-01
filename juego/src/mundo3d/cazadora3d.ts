// Lo de la cazadora que no es un movimiento (1 ene 2027): qué tiro toca y desde dónde entra, qué lleva en la mano en cada momento, y el arco que equipa puesto en sus manos, con la cuerda y las palas vivas.
//   - Un tiro suyo es un movimiento largo: saca la flecha, la monta (`monta`), tensa, suelta (`golpe`), toma la que sigue y la deja lista (`lista`). Si ya la tenía montada (en guardia, o tirando seguido) se entra por `monta`: así
//     los de la cadena se encadenan, y ninguno suelta con la cuerda floja porque el golpe de la lógica siempre cae en el `golpe` del movimiento.
//   - Cuando la velocidad no le da para volver al carcaj (menos de `RAPIDO` segundos por tiro) lleva las flechas entre los dedos: `tiro_rapido` y `tiro_rapido_2`.
//   - El arco puesto (armas3d.ts) va en su hueso `arco`. La cuerda la lleva la mano, y cada pala se dobla justo lo que hace falta para que la cuerda mida siempre lo mismo.
import * as T from 'three';
import type { Actor } from './actores';
import type { ArmaPuesta } from './armas3d';

export const RAPIDO = 0.46;
/** Con qué movimiento tira, y desde qué segundo (queda en `a.desde`). Se llama antes de cambiar de movimiento: `a.c.arriba` todavía es lo que venía haciendo. */
export function tiroDe(a: Actor, n: string, dur: number, seguido: boolean, ahora: number): string {
  const c = a.c, C = c.md.clips, w = c.arma3d, k0 = c.arriba; if (/^atacar_\d$/.test(n) && (!w || !w.nueva || w.suya)) {
    if (!seguido && Math.abs(ahora - ultimo) > 1.7) { (a as unknown as { golpe: number }).golpe = 0; n = 'atacar_1'; } ultimo = ahora; // (cada pelea empieza de pie: de pie, el paso, la rodilla)
    if (dur < RAPIDO && C.has('tiro_rapido')) n = (rap = !rap) ? 'tiro_rapido' : 'tiro_rapido_2';
  }
  const k = C.get(n), li = k0.c.ev.lista, puesta = k0.c.n === 'guardia' || (li !== undefined && (seguido || (k0.t > li - 0.06 && k0.t < li + 0.3))); a.desde = puesta ? k?.ev.monta ?? 0 : 0; return n;
}
let rap = false, ultimo = -1e9;

/** Los bits de la segunda máscara de grupos que se toman y se sueltan en medio de un movimiento (ropa3d.ts): 51 la flecha (o el frasco de Lavit), 52 las dos flechas de más del abanico, 53 el venablo, 54 el frasco de savia. */
export const EN_MANO_BITS = 15 << 19;
/** Lo que necesita las dos manos libres de otra arma: la que lleve pasa a la espalda y ella saca lo suyo. */
export const SUELTA_TODO = /^tiro_|^cepo|^entierra|^clava_palo|^siembra|^silba|^senala|^llama_tierra|^bebe|^baja_brazo|^senuelo|^caceria|^quieto_\d/;
/** Qué lleva en la mano ahora. `F`: la ficha de su cuerpo. */
export function enLaMano(F: any, a: Actor): number {
  const c = a.c, k = c.arriba, n = k.c.n, w = c.arma3d, otra = a.id === 'cazadora' && !!w?.nueva && !w.suya && !SUELTA_TODO.test(n), en = (v?: number[]) => { if (v) for (let i = 0; i + 1 < v.length; i += 2) if (k.t >= v[i] && k.t < v[i + 1]) return true; return false; }; if ((a.muerto && !/^morir/.test(n)) || otra || (w?.pega && !w.suya) || (a.id === 'alquimista' && /^quieto(_5)?$/.test(n) && !!w?.nueva && !w.suya && (!!w.r.izq || w.h.fa.manos === 2))) return 0; /* (con la izquierda ocupada Lavit no juega con su frasco) */
  const m = F.masMano?.[n] as number[] | undefined; return (en(F.enMano?.[n]) && (n !== 'guardia' || (k.c as any).flecha !== false) ? 1 << 19 : 0) | (m && en(m.slice(1)) ? 1 << (m[0] - 32) : 0);
}

// ------------------------------------------------------------------ el arco que equipó, en sus manos
const TRAS = 0.1776, MEDIA = new T.Quaternion(0, 1, 0, 0), p0 = new T.Vector3(), p1 = new T.Vector3(), p2 = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), EX = new T.Vector3(1, 0, 0);
interface Vivo { hueso(k: string, p: T.Vector3, q?: T.Quaternion): T.Vector3; i: Record<string, number>; escribe(B: Float32Array, k: number, p: T.Vector3, q: T.Quaternion, s: number): void }
const hueso = (W: ArmaPuesta, n: string, p: T.Vector3, q?: T.Quaternion) => { const c = W.c, i = c.md.ix.get(n); if (i === undefined) return false; p.fromArray(c.gp, i * 3); q?.fromArray(c.gq, i * 4); return true; };
/** Dónde va: el centro del puño en su hueso `arco`, que apunta con +z. Los arcos de la forja tiran hacia -z: media vuelta. */
export function arcoEn(W: ArmaPuesta) { if (hueso(W, 'arco', p0, q0)) { W.p.copy(p0); W.q.copy(q0).multiply(MEDIA); } }
/** Cuánto hay que doblar una pala (radianes) para que de su punta a la cuerda haya siempre lo mismo. `y`, `z`: la punta; `s`: 1 la de arriba, -1 la de abajo; `L`: la media cuerda. */
function dobla(y: number, z: number, s: number, S: T.Vector3, L: number): number { const py = s * PIVO, f = (g: number) => { const c = Math.cos(g * s), n = Math.sin(g * s), dy = y - py, Y = py + dy * c - z * n, Z = dy * n + z * c; return Math.hypot(Y - S.y, Z - S.z, S.x) - L; }; let a = -0.12, b = 0.75, fa = f(a); if (f(b) > 0) return b; if (fa < 0) return a; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, v = f(m); if (v > 0) { a = m; fa = v; } else b = m; } return (a + b) / 2; }
/** A qué altura del puño empieza a doblar (m). */ export const PIVO = 0.09;
/** La cuerda y las palas, este cuadro. Los huesos prestados: 1 la cuerda, 2 la flecha del arco (la suya es de verdad: esa se esconde), 8 y 9 las palas. */
export function arcoVivo(W: ArmaPuesta, B: Float32Array, e: number) {
  const V = W as unknown as Vivo, K = W.h.cuerda; if (!K) return; const qi = q1.copy(W.q).invert(), S = p1.fromArray(K.floja); const ve = (v: T.Vector3) => v.sub(W.p).applyQuaternion(qi).divideScalar(e);
  if (hueso(W, 'cuerda', p0)) { const d = ve(p0), hay = hueso(W, 'flecha', p2), f = ve(p2), lejos = hay ? Math.hypot(f.x - d.x, f.y - d.y, f.z - d.z) : 9, va = 1 - Math.min(1, Math.max(0, (lejos - 0.012) / 0.03)); S.z += (d.z - TRAS) * (1 - va); if (va > 0) S.lerp(d, va); } // (en los dedos va donde va la mano; suelta, en su sitio, y le queda el temblor de la de ella)
  p2.copy(S).multiplyScalar(e).applyQuaternion(W.q).add(W.p); V.escribe(B, 1, p2, W.q, e); V.escribe(B, 2, p2, W.q, e * 1e-3); palasDe(W, B, S, e);
}
/** Las dos palas, con el medio de la cuerda en `S` (en el marco del arco, metros). */
export function palasDe(W: ArmaPuesta, B: Float32Array, S: T.Vector3, e: number) {
  const V = W as unknown as Vivo, K = W.h.cuerda, A = W.h.palas; if (A && K) for (const s of [1, -1]) { const y = s > 0 ? A[0] : -A[1], z = A[2], L = Math.hypot(y - K.floja[1], z - K.floja[2]), g = dobla(y, z, s, S, L) * s; p2.set(0, s * PIVO, 0); q0.setFromAxisAngle(EX, g); p0.copy(p2).applyQuaternion(q0).negate().add(p2).multiplyScalar(e).applyQuaternion(W.q).add(W.p); q0.premultiply(W.q); V.escribe(B, s > 0 ? 8 : 9, p0, q0, e); }
}
/** Dónde arde (o chispea, o escarcha) lo vivo de su arco: en la punta de la flecha que tiene en la mano. Sin flecha, en el lomo del arco. En el puño parecía una antorcha. */
const PUNTAS = new WeakMap<ArmaPuesta, number>(), LARGO = 0.745;
export function puntaDelArco(W: ArmaPuesta, pun: T.Vector3, e: number, dt: number) { if (!hueso(W, 'flecha', p0, q0)) return; const hay = ((W.c.u.uGrupos2.value as number) & (1 << 19)) !== 0, k = (PUNTAS.get(W) ?? 0) + ((hay ? 1 : 0) - (PUNTAS.get(W) ?? 0)) * Math.min(1, dt * (hay ? 16 : 30)); PUNTAS.set(W, k); p1.set(0, LARGO * e, 0).applyQuaternion(q0).add(p0); pun.lerp(p1, k); }
