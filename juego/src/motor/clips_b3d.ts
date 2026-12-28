// Los movimientos del cuerpo vivo del acto 1 en 3D (28 dic 2026, ver mundo3d/FORMATO.md). `extraer3d` (herramientas/b3d/extraer3d.js) saca del pintor del B el cuerpo de un héroe con sus huesos y
// necesita saber qué movimientos llevar y cuánto duran. Acá salen de las mismas recetas con que el juego lo mueve hoy: el andar de su clase con el pie clavado (andares_b.ts), sus golpes en serie según
// el arma y la manera de lanzar de cada poder (golpes_b.ts), el golpe recibido con las cuentas de heroe_vuelo.ts. Lo usan el exportador (herramientas/acto3d/exportar_heroe.cjs) y el juego en vivo.
import { conAndares, velClase } from './andares_b';
import { conGolpes } from './golpes_b';
import { animClase } from '../juego/anim';
import { HABILIDADES } from '../datos/clases';

const G = globalThis as any;
export interface ClipVivo { /** su nombre en el `.c3d` */ n: string; /** la receta del pintor */ rc: any; /** segundos */ dur: number; /** cuadros sin contar el que cierra */ cuadros: number; bucle?: boolean; /** eventos, en segundos */ ev: Record<string, number>;
  /** celdas que avanza un ciclo */ zancada?: number; /** metros por segundo hacia adelante (el aire que le pega a la tela) */ vel?: number; /** vueltas del aleteo por ciclo */ ola?: number; /** tramo de la receta */ f0?: number; f1?: number; /** cómo corre el tiempo de la receta */ curva?: (u: number) => number;
  /** lo que la empuja un golpe: hacia dónde (0 adelante, 90 a su derecha, 180 atrás, en radianes), cuántos grados y con qué curva */ golpe?: { rumbo: number; grados: number; curva: (u: number) => number }; /** busca en los pies cuándo apoyan */ pisa?: boolean; /** la pose de cada segundo escrita a mano (ver `ponGuion` en extraer3d.js) */ guion?: (t: number, G: any) => void; /** segundos que la tela viene andando antes de empezar */ antes?: number; /** celdas que recorre de verdad */ avance?: number; /** al morir suelta la vara: en qué momento (0 a 1) y hacia dónde cae (grados desde el frente hacia su derecha) */ cae?: { u: number; rumbo: number }; /** en qué cuadros se mira qué queda a la vista */ ve?: number[] }

/** El nombre del clip de cada forma de lanzar (las que no están acá salen `lanzar_<forma>`, y las de golpe que no son de la serie del arma, `golpe_<forma>`). */
const NOMBRE: Record<string, string> = { apunta: 'lanzar', empuja: 'lanzar_grande', cielo: 'al_cielo', nova: 'nova', clava: 'clavar', abanico: 'abanico' };
/** En qué fracción de la acción pega o suelta (el mismo redondeo que hace la receta con sus cuadros). */
const impacto = (clase: string, acc: string) => { const a = animClase(clase, acc) as any, f = Math.max(0.15, Math.min(0.75, a?.impacto !== undefined ? a.impacto / a.cuadros : a?.golpeEn ?? 0.45)); return Math.round(f * 47) / 46; };
const r4 = (x: number) => +x.toFixed(4);
/** Lo que se va el cuerpo con un golpe: sale de golpe, se sostiene y vuelve (la curva de dinamica.ts, para el golpe pesado). */
const cede = (u: number) => (u < 0.15 ? Math.sin((u / 0.15) * Math.PI / 2) : u < 0.35 ? 1 : (1 - (u - 0.35) / 0.65) ** 2);

/**
 * La lista de clips. `w` es la ventana del pintor con el cuerpo ya armado, `todas` las recetas del B por clase, `mide(rc)` dice cuánto mide parado: `{ alto (metros del maniquí), esc (unidades del
 * juego por metro) }`. La talla: el cuerpo sale de `metros` de alto y el paso se le estira lo justo para que avance lo mismo que hoy con la misma cadencia.
 */
export function clipsVivos(w: any, todas: Record<string, any>, mide: (rc: any) => { alto: number; esc: number }, o: { clase: string; arma?: string; metros?: number; metro?: number; solo?: string[] }): { clips: ClipVivo[]; razon: number; poderes: Record<string, string> } {
  const { clase, arma, metros = 1.75, metro = 2.19 } = o, R0 = todas[clase], m = mide(R0.quieto), razon = ((metros / m.alto) * metro * 16) / m.esc; // (cuánto más chico queda que en el dibujo de hoy)
  const w2 = new Proxy(w, { get: (t, k) => { const v = t[k]; if (k === '__pasoFirme') return (rc: any, q: any) => t.__pasoFirme(rc, { ...q, z: q.z / razon }); return typeof v === 'function' ? v.bind(t) : v; } });
  const an = conAndares(R0, clase, w2), R = conGolpes(an.R, clase, arma, todas), L: ClipVivo[] = [], mete = (c: ClipVivo) => { if (c.rc && (!o.solo || o.solo.includes(c.n))) L.push(c); };
  const asta = /^(lanza|alabarda|guadana|hoz|baculo)$/.test(arma ?? ''), de = (rc: any, dur: number, bucle = false) => (asta && rc ? { guion: plantada(rc, dur, bucle) } : {}); // (parada, el asta va con el pie en el piso)
  mete({ n: 'quieto', rc: R.quieto, dur: 2.1, cuadros: 63, bucle: true, ola: 3, ev: {}, ...de(R.quieto, 2.1, true) });
  mete({ n: 'quieto_2', rc: R.gesto, dur: 3, cuadros: 90, ev: {}, ola: 3, ...de(R.gesto, 3) });
  // el paso: los ciclos por segundo de la clase, y las celdas que avanza en cada uno
  for (const [acc, cu] of [['caminar', 30], ['correr', 24]] as const) { const v = velClase(clase, acc), f = R[acc]?.firme, z = f ? f.z : an.pasos[acc]?.z ?? 52; mete({ n: acc, rc: R[acc], dur: z / v, cuadros: cu, bucle: true, ola: 2, vel: v / 16, zancada: z / 16, ev: {}, pisa: true }); }
  // los golpes en serie de su arma, sueltos y enganchados con el que sigue
  const CAD = (G.__golpesB?.CADENA?.[arma ?? ''] ?? []) as string[], serie: string[] = []; for (const k of CAD) if (!serie.includes(k) && serie.length < 3) serie.push(k); const uG = impacto(clase, 'atacar'), dG = 0.62;
  if (serie.length) serie.forEach((k, i) => { mete({ n: 'atacar_' + (i + 1), rc: R['atacar#' + k], dur: dG, cuadros: 36, ev: { golpe: r4(uG * dG) } }); const sig = serie[(i + 1) % serie.length], q = R['atacar#' + k + '>' + sig]; if (q) mete({ n: 'atacar_' + (i + 1) + '_sigue', rc: q, dur: dG, cuadros: 36, ev: { golpe: r4(uG * dG) } }); }); else mete({ n: 'atacar_1', rc: R.atacar, dur: dG, cuadros: 36, ev: { golpe: r4(uG * dG) } });
  // los poderes: cada uno con la forma que le toca, y cada forma una sola vez
  const uL = impacto(clase, 'lanzar'), DP = (G.__golpesB?.DE_PODER ?? {}) as Record<string, string[]>, DT = (G.__golpesB?.DE_TIPO ?? {}) as Record<string, string>, poderes: Record<string, string> = {}, ya = new Set<string>(), larga = (k: string) => (k === 'cielo' || k === 'clava' || k === 'bendice' || k === 'invoca' ? 0.72 : 0.6);
  const forma = (acc: 'atacar' | 'lanzar', k: string): string | null => { const s = serie.indexOf(k); if (acc === 'atacar' && s >= 0) return 'atacar_' + (s + 1); const n = acc === 'lanzar' ? NOMBRE[k] ?? 'lanzar_' + k : 'golpe_' + k; if (ya.has(n)) return n; const rc = R[acc + '#' + k]; if (!rc) return null; ya.add(n); const d = acc === 'lanzar' ? larga(k) : dG; mete({ n, rc, dur: d, cuadros: Math.round(d * 60), ev: acc === 'lanzar' ? { suelta: r4(uL * d) } : { golpe: r4(uG * d) } }); return n; };
  for (const k of ['apunta', 'empuja', 'cielo']) forma('lanzar', k);
  for (const h of HABILIDADES as any[]) if (h.clase === clase && h.tipo !== 'pasiva') { const acc = h.anim === 'atacar' ? 'atacar' : 'lanzar', k = DP[h.id]?.find((q) => q) ?? (acc === 'lanzar' ? DT[h.tipo] : undefined), n = k ? forma(acc, k) : null; poderes[h.id] = n ?? (acc === 'lanzar' ? 'lanzar' : 'atacar_1'); }
  mete({ n: 'canalizar', rc: canaliza(R.lanzar), dur: 1.6, cuadros: 48, bucle: true, ola: 4, vel: 0.6, ev: {} });
  // el golpe recibido, según de qué lado vino (la empuja hacia el otro)
  const H = (n: string, rumbo: number, grados: number) => mete({ n, rc: R.herido, dur: 0.36, cuadros: 20, ev: {}, golpe: { rumbo, grados, curva: cede } }); H('herido_f', Math.PI, 15); H('herido_b', 0, 15); H('herido_l', Math.PI / 2, 14); H('herido_r', -Math.PI / 2, 14);
  { const rc = aturde(R.quieto); mete({ n: 'aturdido', rc, dur: 2, cuadros: 60, bucle: true, ola: 3, ev: {}, ...de(rc, 2, true) }); }
  mete({ n: 'morir_1', rc: R.morir, dur: 1.7, cuadros: 51, ev: { cae: 0.95 }, curva: (u) => u ** 1.35, cae: { u: 0.2, rumbo: 62 } });
  if (clase === 'arcanista') for (const c of propiosArcanista(R, an, 16 / (razon * m.esc))) mete(c);
  mete({ n: 'rodar', rc: suelto(R.quieto, 'Roll', 1.4667, 'rodar', 0.02, 1.2), dur: 0.72, cuadros: 32, ev: {}, vel: 6 });
  mete({ n: 'levantarse', rc: suelto(R.quieto, 'LayToIdle', 1.5333, 'levantarse', 0, 1.5333), dur: 1.5, cuadros: 45, ev: {} });
  return { clips: L, razon, poderes };
}
/** Un movimiento de la biblioteca tal cual, con el porte de la clase. */
function suelto(b: any, clip: string, _dur: number, acc: string, a: number, z: number): any { const n = 24; return { ...b, acc, gira: false, cuadros: Array.from({ length: n }, (_, i) => [clip, a + ((z - a) * i) / (n - 1)]), n, medios: 0, est: Array.from({ length: n }, (_, i) => ({ u: i / (n - 1) })), agarre: undefined, sangre: null, tensa: null }; }
/** Canalizar: plantada con la vara de punta y el brazo entero, el otro atrás, y el cuerpo que aguanta el empuje (la pose de soltar, viva y en ciclo). */
function canaliza(b: any): any {
  const n = 24, S = (u: number) => Math.sin(u * 2 * Math.PI), est = Array.from({ length: n }, (_, i) => { const u = i / n, t = 0.012 * S(u * 5) + 0.008 * S(u * 7 + 0.3); return { u, porte: { pecho: 12 + 1.6 * S(u * 2) + 0.8 * S(u * 5), ladeo: -14 + 1.5 * S(u), agacha: 13 + 1.6 * S(u * 2 + 0.2), abre: 6, cabeza: -3 }, ik: { r: [0.05, 0.14 + t, 0.96 + 0.015 * S(u * 2), 1, -1, -0.5, 0], l: [0.6 + 0.03 * S(u * 2), -0.36 + 0.04 * S(u + 0.2), -0.4 + 0.03 * S(u * 2 + 0.4), 1, 0.6, -0.4, -1] }, arma: [0.02 * S(u * 5), 0.4 + t, 0.92, 1, 0, 1, 0] }; });
  return { ...b, acc: 'lanzar', gira: true, cuadros: est.map((e) => [[['Punch_Cross', 0.26, 0.75], ['Idle_Loop', (e.u * 2.5) % 2.5, 0.25]], 0]), n, medios: 0, est, porte: { '*': { ...(b.porte?.['*'] ?? {}) }, lanzar: {} }, agarre: undefined, agarreEsp: undefined, sangre: null, tensa: null };
}
/** Aturdida: la cabeza da vueltas, el pecho se le va para un lado y para el otro. */
function aturde(b: any): any { const n = 24, S = (u: number) => Math.sin(u * 2 * Math.PI), C = (u: number) => Math.cos(u * 2 * Math.PI); return { ...b, acc: 'quieto', gira: true, cuadros: Array.from({ length: n }, (_, i) => ['Idle_Loop', (i / n) * 2.5]), n, medios: 0, est: Array.from({ length: n }, (_, i) => { const u = i / n; return { u, porte: { pecho: 11 + 4 * C(u), cabeza: 9 + 8 * C(u + 0.1), ladeoCab: 13 * S(u + 0.1), vaiven: 6 * S(u), cadZ: 4 * S(u), agacha: 7 + 2 * C(u), hombros: -3 } }; }), agarre: b.agarre ? new Array(n).fill(b.agarre[0]) : undefined, sangre: null }; }

// ------------------------------------------------------------------ lo suyo: los gestos de espera y la entrada, escritos a mano
/** De `a` a `b` suave (0 a 1). */
const sube = (t: number, a: number, b: number) => { const u = Math.max(0, Math.min(1, (t - a) / Math.max(1e-6, b - a))); return u * u * (3 - 2 * u); };
/** Sube entre a y b, se queda, y baja entre c y d. */
const lapso = (t: number, a: number, b: number, c: number, d: number) => sube(t, a, b) * (1 - sube(t, c, d));
const v3 = (a: number[], b: number[], k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
/** La vara parada a su lado: el pie en el piso junto al derecho y la punta para afuera, como la lleva en su dibujo (que colgando de la mano le atravesaba la cadera y la falda). Metros del maniquí. */
const PIE_VARA = [-0.42, 0, 0.13], PUNTA_VARA = [-0.56, 1.91, 0.03], PUNO = 1.05;
const planta = (g: any, u = 0, mas: any = {}) => g.vara(PIE_VARA, { a: [PUNTA_VARA[0] - 0.006 * Math.sin(u * 2 * Math.PI), PUNTA_VARA[1], PUNTA_VARA[2] + 0.008 * Math.cos(u * 2 * Math.PI)], puno: PUNO, ...mas });
/** Una receta con la vara plantada. `n` cuadros de la receta en `dur` segundos. */
const plantada = (rc: any, dur: number, bucle: boolean) => (t: number, g: any) => { g.pose(rc, (t / dur) * (bucle ? rc.cuadros.length : rc.cuadros.length - 1)); planta(g, bucle ? t / dur : 0); };
/** Un sacudón: baja de golpe y vuelve, cada vez con menos fuerza. */
const sacude = (t: number, t0: number, d: number) => { const p = (t - t0) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(p * 2 * Math.PI) * (1 - p) ** 0.7; };

/** Los de la arcanista: se sacude la lluvia de la manga y mira el cielo, le sopla brasa a la mano, y la entrada del juego. Todos salen de la pose de `quieto` y vuelven a ella. `k0`: metros del maniquí por celda. */
function propiosArcanista(R: Record<string, any>, an: { R: Record<string, any>; variante: (a: string, r: number) => string }, k0: number): ClipVivo[] {
  const Q = { ...R.quieto, est: R.quieto.est.map((e: any) => ({ ...e, ik: undefined })) }, NQ = Q.cuadros.length, L: ClipVivo[] = []; // (el reposo sin el juego de la mano izquierda, que acá hace otra cosa)
  {
    // baja los ojos a la manga, la sacude tres veces con el brazo afuera (que se vea de lejos), y levanta la cara a la lluvia
    const D = 3.6; L.push({ n: 'quieto_3', rc: Q, dur: D, cuadros: 108, ev: { sacude: 0.66, sacude_2: 0.92, sacude_3: 1.18, mira: 2.4 }, ola: 3, guion: (t, g) => {
      g.pose(Q, (t / D) * NQ); const ve = lapso(t, 0.08, 0.5, 1.5, 1.95), al = lapso(t, 0.16, 0.6, 1.5, 2.1), ci = lapso(t, 1.75, 2.4, 2.98, 3.56), s = 1 * sacude(t, 0.6, 0.27) + 0.85 * sacude(t, 0.86, 0.27) + 0.6 * sacude(t, 1.12, 0.3);
      g.encima({ pecho: 4 * ve - 9 * ci + 1.5 * s, cabeza: 13 * ve - 23 * ci, cuello: 5 * ve - 12 * ci, mira: 27 * ve - 13 * ci, ladeo: 7 * ve - 5 * ci - 1.5 * s, ladeoCab: -5 * ve + 7 * ci, vaiven: -1.5 * al, hombros: 3 * al + 4.5 * lapso(t, 1.95, 2.4, 2.55, 3) - 2 * lapso(t, 2.65, 3, 3.2, 3.56) }); planta(g);
      const h = g.hombro('l'); g.brazo('l', v3(v3(h, [0.27, -0.13, 0.31]), [0.03, -0.115, 0.045], s), [0.55, -1, -0.45], al); g.palma('l', [-0.2, -1, 0.15], [0.42, -0.2 - 0.75 * s, 0.85], al * 0.95); g.abre('l', al * 0.6, 0.25); } });
  }
  {
    // planta la vara de un golpe, junta la mano frente a la boca, toma aire, sopla la brasa y la sigue con la vista
    const D = 3.9; L.push({ n: 'quieto_4', rc: Q, dur: D, cuadros: 117, ev: { apoya: 0.44, brasa: 1.2, sopla: 1.92 }, ola: 3, guion: (t, g) => {
      g.pose(Q, (t / D) * NQ); const ap = lapso(t, 0.4, 0.5, 3.2, 3.8), al = lapso(t, 0.5, 1.15, 2.85, 3.5), as = lapso(t, 1.35, 1.72, 1.78, 1.96), so = lapso(t, 1.78, 1.98, 2.35, 2.6), si = lapso(t, 2.35, 2.8, 3.1, 3.7), go = 0.1 * sube(t, 0.06, 0.3) * (t < 0.33 ? 1 : Math.max(0, 1 - ((t - 0.33) / 0.11) ** 2));
      g.encima({ pecho: 2 * ap + 3 * al - 6 * as + 5 * so - 4 * si, cabeza: 5 * al - 5 * as - 1 * so - 18 * si, cuello: 3 * al - 3 * as + 7 * so - 4 * si, mira: 3 * al + 15 * si, vaiven: 2 * ap, hombros: 3 * al + 5 * as - 2 * so });
      g.vara([PIE_VARA[0], go, PIE_VARA[2]], { a: [PUNTA_VARA[0], PUNTA_VARA[1] + go, PUNTA_VARA[2]], puno: PUNO });
      const c = g.cabeza(); g.brazo('l', v3(c, [0.115, -0.07 - 0.012 * so, 0.15]), [0.75, -1, 0.05], al); g.palma('l', [-0.1, 1, -0.3], [-0.66, 0.12, 0.6], al); g.abre('l', al, 0.22); } });
  }
  {
    // la entrada: tres pasos lentos con la cabeza baja, apoyada en la vara como en un bastón; se planta, levanta la cara y de un golpe en el piso la vara prende. Arranca `avance` celdas más atrás y termina en su sitio
    const D = 5, lento = an.R[an.variante('caminar', 0.55)], fi = lento?.firme; if (fi) {
      const v = (fi.v / 16) * k0, f = fi.v / fi.z, NW = lento.cuadros.length, tR = 0.35, T2 = 2.5, ev: Record<string, number> = { pie_r: 0.35, vara: 1, pie_l: 1, pie_r_2: 1.65, vara_2: 2.35, pie_l_2: 2.35, levanta: 3, enciende: 4 };
      const mide = (g: any) => { // cuándo apoya el derecho, cuánto falta para quedar parada encima de él, y los pies del reposo
        const n = 96, z: number[] = [], y: number[] = []; for (let i = 0; i < n; i++) { g.pose(lento, (i / n) * NW); const p = g.pie('r').p; z.push(p[2]); y.push(p[1]); } const y0 = Math.min(...y), vz = z.map((_, i) => ((z[(i + 1) % n] - z[(i + n - 1) % n]) * n * f) / 2), pi = vz.map((q, i) => q < -0.55 * v && y[i] < y0 + 0.05); let k = 0; for (let i = 0; i < n; i++) if (pi[i] && !pi[(i + n - 1) % n] && pi[(i + 3) % n]) k = i;
        const fa = k / n, T1 = tR + 1 / f + 0.1, fase = (t: number) => fa + (t - tR) * f, M: any = { fa, T1, fase }; g.pose(lento, fase(T1) * NW); M.R1 = g.pie('r'); M.L1 = g.pie('l'); g.pose(Q, 0); M.R2 = g.pie('r'); M.L2 = g.pie('l'); M.d = M.R1.p[2] - M.R2.p[2]; M.z1 = -M.d; M.z0 = M.z1 - v * T1;
        const T = g.THREE, y3 = (q: any) => { const e = new T.Vector3(0, 1, 0).applyQuaternion(q); return Math.atan2(e.x, e.z); }; let gi = y3(M.R2.q) - y3(M.R1.q); gi = Math.atan2(Math.sin(gi), Math.cos(gi)); M.gy = (s: number) => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), gi * s); return M; };
      const rep = (t: number) => (((t - D) / 2.1) * NQ + NQ * 8) % NQ;
      const avanza = (M: any, t: number) => { if (t <= M.T1) return M.z0 + v * t; const Dt = T2 - M.T1, s = Math.min(1, (t - M.T1) / Dt); return M.z1 + v * Dt * (s - 2 * s * s + s * s * s) + M.d * (3 * s * s - 2 * s * s * s); };
      const clip: ClipVivo = { n: 'entrada', rc: Q, dur: D, cuadros: 150, ev, ola: 6, antes: 1.6, guion: (t, g) => {
        const M = (g.guarda.M ??= mide(g)), z = avanza(M, t), T1 = M.T1, tp = t < T1 ? t : T1 + (T2 - T1) * 0.6 * Math.min(1, (t - T1) / (T2 - T1)) ** 0.8, k = sube(t, T1 - 0.1, T2 + 0.05); g.mezcla(lento, M.fase(tp) * NW, Q, rep(t), k);
        const ba = 1 - sube(t, 2.85, 3.6), ar = lapso(t, 2.95, 3.7, 4.2, 4.92), an2 = 1 - k, ec = lapso(t, 3.98, 4.04, 4.1, 4.5), ve = lapso(t, 4.06, 4.32, 4.5, 4.95), al = sube(t, 3.42, 3.82) * (t < 3.86 ? 1 : Math.max(0, 1 - ((t - 3.86) / 0.14) ** 2));
        g.encima({ pecho: 9 * ba - 6 * ar + 3 * ec - 2 * al, cuello: 9 * ba - 6 * ar, cabeza: 16 * ba + 2 * Math.sin(M.fase(t) * 4 * Math.PI) * an2 - 14 * ar + 3 * ec - 2 * ve, hombros: 4 * ba + 3 * lapso(t, 2.95, 3.4, 3.5, 3.9) + 2 * al, ladeoCab: 2 * ar - 3 * ve, mira: -17 * ve, vaiven: 1.5 * an2 * Math.sin(M.fase(t) * 2 * Math.PI) });
        { // la mano izquierda se cierra el manto contra la lluvia, y lo suelta al parar: ahí se ve la grieta del pecho
          const w = 1 - sube(t, 2.75, 3.4), c = g.cabeza(); g.brazo('l', v3(c, [0.075, -0.235, 0.145]), [0.7, -1, 0.25], w); g.palma('l', [0.12, 0.1, -1], [-0.9, 0.42, 0.12], w); }
        { // la vara de bastón: cae con el pie izquierdo, queda clavada mientras el cuerpo la pasa, y vuelve adelante por el aire
          const tap = (i: number) => (i < 2 ? [PIE_VARA[0] - 0.01, avanza(M, 1 - 1.35 * (1 - i)) + 0.36] : [PIE_VARA[0], PIE_VARA[2]]), i = t < 1 ? 0 : t < 2.35 ? 1 : 2, a = tap(i), b = tap(Math.min(2, i + 1)), q = i < 2 ? sube(t, i ? 1.64 : 0.29, i ? 2.35 : 1) : 0, ai = i < 2 ? 0.1 * Math.sin(Math.PI * Math.min(1, q * 1.02)) : 0, u = ((t - 1) / 1.35 + 4) % 1, fx = a[0] + (b[0] - a[0]) * q, fz = a[1] + (b[1] - a[1]) * q - z, w = sube(t, 2.2, 2.75), hz = 0.13 + 0.13 * Math.cos(2 * Math.PI * (u - 0.02)), y = ai + 0.12 * al;
          const d0 = [-0.45 - fx, 1.05, hz - fz], n0 = Math.hypot(...d0), d1 = [PUNTA_VARA[0] - PIE_VARA[0], PUNTA_VARA[1], PUNTA_VARA[2] - PIE_VARA[2]], n1 = Math.hypot(...d1), d = d0.map((x, e) => (x / n0) * (1 - w) + (d1[e] / n1) * w); g.vara([fx, y, fz], { d, puno: PUNO + 0.02 * (1 - w) }); }
        // los pies: el último derecho ya cae donde se va a quedar parada; el izquierdo viene de atrás a su lado
        const mz = (a: number[], b: number[], u: number) => a.map((x, i) => x + (b[i] - x) * u), gi = (a: any, b: any, u: number) => a.clone().slerp(b, u), dx = M.R2.p[0] - M.R1.p[0];
        if (t <= T1) { const s = sube(t, 1.12, 1.6); if (s > 0) { const p = g.pie('r'); g.planta('r', { p: [p.p[0] + dx * s, p.p[1], p.p[2]], q: M.gy(s).multiply(p.q) }); } }
        else { const q = Math.max(0, Math.min(1, (t - T1 - 0.05) / 0.55)), eq = q * q * (3 - 2 * q), pl = mz([M.L1.p[0], M.L1.p[1], M.z1 + M.L1.p[2]], M.L2.p, eq); pl[1] += 0.06 * Math.sin(Math.PI * q) * (1 - 0.3 * q);
          g.planta('r', { p: [M.R2.p[0], M.R1.p[1] + (M.R2.p[1] - M.R1.p[1]) * sube(t, T1, T1 + 0.18), M.R2.p[2] - z], q: gi(M.gy(1).multiply(M.R1.q), M.R2.q, sube(t, T1, T1 + 0.3)) }); g.planta('l', { p: [pl[0], pl[1], pl[2] - z], q: gi(M.L1.q, M.L2.q, eq) }); }
        g.corre(z); } };
      Object.defineProperty(clip, 'avance', { enumerable: true, get: () => ((clip as any).guarda?.M ? -(clip as any).guarda.M.z0 / k0 : undefined) }); L.push(clip); }
  }
  return L;
}
