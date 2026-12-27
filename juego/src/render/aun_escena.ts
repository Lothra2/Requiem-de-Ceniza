// Aun-Saar en vivo dentro del juego (24 dic 2026, render/aun_vivo.ts decide la pose y motor/vivo3d.ts lo pinta). Aquí se junta lo que hace el
// jefe en la pelea (juego/jefe_aunsaar.ts) con su cuerpo: una vez por cuadro se mueve y se pinta en su lienzo, y alrededor van su sombra, el
// resplandor, las brasas que suelta, el polvo que se traga la boca y la sangre de la copa. Los halos son ruedas de espinas de verdad, el dedo
// de oro es una mano gigante que baja del cielo y la Escalera cae en losas que se parten. Todo lo que se ve: la pelea no cambia.
// `__aunHorneado` vuelve al cuerpo horneado (y a los halos, el dedo y las losas de antes); sin tarjeta queda ese mismo.
import { AunVivo, MEDIDA, aunListo, type EntradaAun } from './aun_vivo';
import { soltarVivo, type DibV, type LuzV } from '../motor/vivo3d';
import { soltarAun3 } from './aun_pintor3';
import type { Cuadro } from '../motor/assets';
import type { Juego, Monstruo } from '../juego/mundo';
import { estadoDe, type Ataque, type Marca } from '../juego/jefes';
import { copaDe, saciado, haloS, type Halo } from '../juego/jefe_aunsaar';
import { relieveActivo } from './luz_gpu';
import { cineActivo } from './cine_gl';
import { E } from '../nucleo/lienzo';
import { Sonido } from '../audio/sonido';
import { RITMO3, medirRitmo } from './ritmo3';

const G = globalThis as any, TAU = Math.PI * 2, KZ = 1.2247449;
type V3 = [number, number, number]; type AP = (x: number, y: number) => [number, number];
const cl = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const D8: Record<string, number> = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
interface Chispa { x: number; y: number; vx: number; vy: number; t: number; d: number; k: 0 | 1 | 2 }
interface Vivo { A: AunVivo; q: Cuadro; cv: HTMLCanvasElement; c: CanvasRenderingContext2D; rel?: HTMLCanvasElement; alt?: HTMLCanvasElement; /** (el cuerpo nuevo) el mismo lienzo del cuerpo, tres veces más ancho: a la derecha lo que suma luz y después su sombra en el piso */ luzC?: HTMLCanvasElement; sombraC?: HTMLCanvasElement; t: number; vida: number; sac: unknown; ac: number; ch: Chispa[]; aS: number; aP: number; quieto: number; g: number; visto: number; /** cuándo murió (reloj de verdad) */ tM: number; /** hecho pedazos en el piso (-1), armándose (cuándo empezó) o ya de pie (0) */ des: number; desT: number; /** cuándo lo despertaron, cuánto lleva armado (0 a 1) y el golpe de aire que suelta al cerrarse */ llama: number; arm: number; aro: number; aroK: number; roto?: boolean; sinC?: boolean; /** el cuadro que se saltó cuando el aparato no llega (ritmo3.ts) */ salta: number; par: number }
const VIVOS = new WeakMap<object, Vivo>(); let ultimo: Vivo | null = null;
const lienzo = (w: number, h = w) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
export const aunMedidas = { n: 0, ms: 0, fis: 0, sueltos: 0 };

/** El cuerpo vivo de este Aun-Saar, ya movido y pintado para el instante `j.t` (null: todavía no está, o no se puede). */
export function aunVivo(j: Juego, m: Monstruo, cine = false): Vivo | null {
  const L = aunListo(); if (!L) return null; let v = VIVOS.get(m);
  if (!v) { const cv = lienzo(MEDIDA.T); v = { A: new AunVivo(L.M, !!L.nuevo), cv, c: cv.getContext('2d')!, q: { img: cv, atlas: '', x: 0, y: 0, w: MEDIDA.T, h: MEDIDA.T, ax: MEDIDA.ox, ay: MEDIDA.oy }, t: -1, vida: m.vida, sac: m.sacud, ac: 0, ch: [], aS: 0, aP: 0, quieto: 0, g: D8[m.dir] ?? 45, visto: 0, tM: 0, des: cine || m.muerto || m.estado === 'perseguir' || G.__aunSinArmar ? 0 : -1, desT: 0, llama: 0, arm: 0, aro: -9, aroK: 1, salta: -1, par: 0 }; VIVOS.set(m, v); }
  if (v.t === j.t || v.salta === j.t) return v; const t0 = performance.now(), real = t0 - v.visto; ultimo = v; v.visto = t0; const dt = v.t < 0 ? 1 / 60 : j.t - v.t, corto = v.t < 0 || dt < 0 || dt > 0.6;
  // (un aparato que no llega a 40 cuadros por segundo lo pinta con menos muestras y, si no alcanza, a un cuadro sí y uno no: ritmo3.ts, la misma vigilancia de los otros seis. `__aunEntero` la apaga)
  if (!cine) medirRitmo(real, t0); if (RITMO3.nivel > 1 && !cine && !corto && (v.par ^= 1)) { v.salta = j.t; return v; } v.t = j.t;
  const k = estadoDe(m), a = k?.at && k.at.fase !== 'ir' ? k.at : null, muerto = !!m.muerto || (m.acc as string) === 'morir', h = !cine && j.heroe && !j.heroe.muerto ? j.heroe : null, ahora = performance.now() / 1000; const cayo = muerto && !v.tM; if (!muerto) v.tM = 0; else if (cayo) v.tM = ahora; const tm = muerto ? (cine ? m.t * 2 : ahora - v.tM) : 0; // (en el juego cae en tiempo de verdad: el mundo va a cámara lenta y él se rompe igual)
  // antes de despertar es un montón de mármol roto alrededor de su paño. Lo despiertan, pasa su retrato (ui/presenta_jefe.ts) mientras los pedazos tiemblan
  // y se les prende la grieta, y recién ahí suben y lo arman (la misma caída, al revés): 2,3 s de reloj la primera vez, 1,15 de juego si ya lo conoces
  let arma = -1, tiem = 0; if (v.des !== 0 && !muerto) {
    const llama = m.estado === 'perseguir' || !!a || m.acc === 'herido', pr = G.__presentaActo; if (llama && !v.llama) v.llama = ahora; const espera = ahora - v.llama < 0.12 || (pr?.id === 'aun_saar' && pr.t < 2.15);
    if (llama) (m as any).armando = j.t; // (juego/jefes.ts: mientras se arma no pelea)
    if (v.des < 0 && llama && !espera) { v.des = ahora; v.desT = j.t; if (!cine) Sonido.efecto('jefe_dios_arma' as any, { vol: 0.95 }); }
    if (v.des < 0) { arma = 9; tiem = llama ? cl(0.15 + (pr?.id === 'aun_saar' ? pr.t : 0) / 2.3) : 0; }
    else { const u = Math.max((ahora - v.des) / 2.3, (j.t - v.desT) / 1.15); v.arm = cl(u); if (u >= 1) { v.des = 0; v.aro = ahora; v.aroK = 1; j.sacudida = Math.max(j.sacudida, 0.55); estallar(v, m, 1); v.A.cerrar(); } else { arma = u < 0.14 ? 2.75 : 2.75 * (1 - ((u - 0.14) / 0.86) ** 1.25); tiem = u < 0.2 ? 1 - u / 0.2 : 0; } }
  }
  if (cayo && !cine && !corto) { v.aro = ahora; v.aroK = 0.8; Sonido.efecto('jefe_dios_cae' as any, { vol: 0.95 }); estallar(v, m, 1); }
  // (el muerto ya asentado y el montón quieto no se vuelven a pintar: queda su último cuadro)
  if ((m as any).sinCorona && !v.sinC) { v.sinC = true; v.quieto = 0; }
  const quieto = (muerto && tm > 5) || (arma > 5 && !tiem); if (quieto && v.quieto > 4 && !corto) return v; v.quieto = quieto ? v.quieto + 1 : 0;
  // hacia dónde mira: el rumbo si anda; plantado, al héroe de verdad (no a uno de los ocho lados)
  let g = D8[m.dir] ?? 45; const ru = (m as any).rumbo as number | undefined, anda = m.acc === 'caminar' || m.acc === 'correr'; if (anda && ru !== undefined) { const q = ((ru * 180) / Math.PI + 360) % 360; if (Math.abs(((q - g + 540) % 360) - 180) < 50) g = q; } else if (h && !muerto) { const q = ((Math.atan2(h.y - m.y, h.x - m.x) * 180) / Math.PI + 360) % 360; if (Math.abs(((q - g + 540) % 360) - 180) < 50 && Math.hypot(h.x - m.x, h.y - m.y) > 0.6) g = q; } if (arma >= 0) g = 45; v.g = g; // (el montón y el que se arma, de frente: se le ve la cara y la boca)
  let golpe: EntradaAun['golpe'] = null; const sc = m.sacud as any, quita = v.vida - m.vida; if (!muerto && ((sc && sc !== v.sac) || quita > m.vidaMax * 0.0012)) { const f = cl(0.22 + quita / m.vidaMax * 60, 0.2, 1); golpe = { dx: sc?.dx ?? (h ? m.x - h.x : 1), dy: sc?.dy ?? (h ? m.y - h.y : 0), k: f }; } v.sac = sc; v.vida = m.vida;
  const e: EntradaAun = { t: j.t, dt: cl(dt, 0, 0.1), x: m.x, y: m.y, g, acc: m.acc, u: m.dur > 0 ? cl(m.t / m.dur) : 0, ta: m.t, fase: k?.fase ?? (m.fase ?? 0), vida: m.vida / Math.max(1, m.vidaMax), copa: k ? copaDe(k) : 0.35, saciado: k ? saciado(k) : 0, at: a ? { id: a.def.id, fase: a.fase, t: a.t, dur: a.fase === 'aviso' ? a.aviso : a.fase === 'accion' ? a.accion : a.recupera } : null, trans: k?.trans ? cl(1 - k.trans.t / k.trans.dur, 0.001, 1) : 0, vul: muerto ? 0 : k?.vul ?? 0, rodillas: !!(a?.def.rodillas && a.fase === 'recupera'), hx: h?.x, hy: h?.y, golpe, muerto: muerto || arma >= 0, tm: arma >= 0 ? arma : tm, durM: 1.3, dormido: arma > 5, tiembla: tiem, boca: (m as any).bocaCine, apaga: (m as any).apagaCine, sinCorona: !!(m as any).sinCorona }; v.roto = muerto || arma > 0.8;
  if (golpe) estallar(v, m, golpe.k);
  if (corto) v.A.reiniciar(); v.A.paso(e); const t1 = performance.now(); v.ac += cl(dt, 0, 0.1) * 46; const pasos = corto ? 2 : Math.min(3, Math.floor(v.ac)); v.ac -= Math.floor(v.ac);
  const rel = relieveActivo() && !E.tactil && !L.nuevo, T = MEDIDA.T, de = m.destello > 0.05 && !G.__sinDestello && !muerto ? Math.min(1, (m.destello - 0.05) / 0.07) : 0; const ok = L.P.pintar(T, MEDIDA.ox, MEDIDA.oy, v.A.dibs, j.t, { luz: v.A.luz, relieve: rel, fuego: L.nuevo || G.__aunSinFuego ? null : v.A.fuegoV(pasos), vivo: v.A, x: m.x, y: m.y, dt: e.dt, corto, tinte: L.nuevo && de ? [1.6, 1.35, 1.0, 0.55 * de] : undefined } as any); if (!ok) return null;
  const copia = (cv: HTMLCanvasElement, i: number) => { const c = cv === v!.cv ? v!.c : cv.getContext('2d')!; c.globalCompositeOperation = 'copy'; c.drawImage(L.P.lienzo, T * i, 0, T, T, 0, 0, T, T); }; if (L.nuevo) { /* (la hoja entera de una vez, cuerpo, luz y sombra una al lado de la otra: tres copias desde la tarjeta por cuadro eran tres esperas) */ if (v.cv.width !== T * 3) v.cv.width = T * 3; v.c.globalCompositeOperation = 'copy'; v.c.drawImage(L.P.lienzo, 0, 0, T * 3, T, 0, 0, T * 3, T); v.luzC = v.sombraC = v.cv; } else { copia(v.cv, 0); v.luzC = v.sombraC = undefined; } if (rel) { v.rel ??= lienzo(T); v.alt ??= lienzo(T); copia(v.rel, 1); copia(v.alt, 2); v.q.rel = v.rel; v.q.alt = v.alt; } else v.q.rel = v.q.alt = undefined;
  aunMedidas.n++; aunMedidas.fis += t1 - t0; aunMedidas.ms += performance.now() - t0; soltar(v, m, e.dt, k?.at ?? null, e.muerto);
  // dónde quedó la copa, para que la sangre del héroe suba hasta ella (juego/jefe_aunsaar.ts)
  const s = v.A.sitio.copa; if (s) (m as any).copaEn = [m.x + s[0] / 16, m.y + s[1] / 16, s[2] * KZ - 6];
  return v;
}
/** Un golpe: le salta un puñado de brasas de las grietas (y las esquirlas de mármol, en aun_vivo.ts). */
function estallar(v: Vivo, m: Monstruo, k: number) { const A = v.A, X = (m.x - m.y) * 16, Y = (m.x + m.y) * 8, n = Math.round((E.tactil ? 5 : 9) + 14 * k); for (let q = 0; q < n && A.np > 4 && v.ch.length < 150; q++) { const i = Math.floor(Math.random() * A.np) * 4, an = Math.random() * TAU, w = 30 + 90 * Math.random() * k; v.ch.push({ x: X + A.puntos[i]! - MEDIDA.ox, y: Y + A.puntos[i + 1]! - MEDIDA.oy, vx: Math.cos(an) * w, vy: Math.sin(an) * w * 0.8 - 30, t: 0, d: 0.5 + Math.random() * 0.8, k: 0 }); } }
/** De unidades del cuerpo a puntos de la pantalla (respecto del pie). */
const pan = (p: V3): [number, number] => [p[0] - p[1], -KZ * p[2] + 0.5 * (p[0] + p[1])];
/** Las brasas que se le escapan, el polvo que se traga y la sangre: viven en el mundo (no se van con él). */
function soltar(v: Vivo, m: Monstruo, dt: number, at: Ataque | null, muerto: boolean) {
  const X = (m.x - m.y) * 16, Y = (m.x + m.y) * 8, A = v.A, tope = E.tactil ? 46 : 110, f = muerto ? 0.25 : cl((A.luz?.k ?? 0.4) * 1.1); v.ch = v.ch.filter((q) => (q.t += dt) < q.d);
  for (const q of v.ch) { if (q.k === 0) { q.vx += (Math.sin(q.t * 7 + q.d * 40) * 26 - q.vx * 0.9) * dt; q.vy -= 16 * dt; } else if (q.k === 1) { const b = pan(A.sitio.boca ?? [0, 0, 120]), dx = X + b[0] - q.x, dy = Y + b[1] - q.y, d = Math.hypot(dx, dy) || 1; if (d < 5) { q.t = 9; continue; } const w = 420 / (d + 24); q.vx += (dx / d * w * 34 - q.vx * 2.4 - dy / d * 60) * dt; q.vy += (dy / d * w * 34 - q.vy * 2.4 + dx / d * 60) * dt; } else q.vy += 260 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  v.aS += dt * (E.tactil ? 14 : 30) * (v.luzC ? 0.6 : 1) * (0.25 + f); // (sobre el mármol claro, muchas y casi blancas eran ruido)
  while (v.aS > 1) { v.aS--; if (v.ch.length < tope && A.np > 4) { const i = Math.floor(Math.random() * A.np) * 4; v.ch.push({ x: X + A.puntos[i]! - MEDIDA.ox, y: Y + A.puntos[i + 1]! - MEDIDA.oy, vx: (Math.random() - 0.5) * 26, vy: -22 - Math.random() * 46, t: 0, d: 0.7 + Math.random() * 1.1, k: 0 }); } }
  const bebe = at?.def.id === 'trago' && at.fase !== 'recupera'; v.aP += muerto ? 0 : dt * (bebe ? 70 : 7) * (E.tactil ? 0.5 : 1); while (v.aP > 1) { v.aP--; if (v.ch.length < tope) { const b = pan(A.sitio.boca ?? [0, 0, 120]), an = Math.random() * TAU, r = 70 + Math.random() * 70; v.ch.push({ x: X + b[0] + Math.cos(an) * r, y: Y + b[1] + Math.sin(an) * r * 0.8, vx: 0, vy: 0, t: 0, d: 2.2, k: 1 }); } }
}
let SOMBRA: HTMLCanvasElement | null = null, BRILLO: HTMLCanvasElement | null = null, AURA: HTMLCanvasElement | null = null;
function moldes() {
  if (!SOMBRA) { SOMBRA = lienzo(96, 48); const c = SOMBRA.getContext('2d')!; for (let y = 0; y < 48; y++) for (let x = 0; x < 96; x++) { const d = Math.hypot((x - 47.5) / 47, (y - 23.5) / 23), a = d < 0.42 ? 0.6 : d < 0.7 ? ((x + y) & 1 ? 0.6 : 0.34) : d < 0.86 ? 0.3 : d < 1 && (x + y) & 1 ? 0.24 : 0; if (a) { c.fillStyle = `rgba(4,2,6,${a})`; c.fillRect(x, y, 1, 1); } } }
  // (27 dic 2026) lo que se bebe: la luz de la sala se apaga alrededor de él, y contra ese hueco se le leen el mármol y la corona (sobre el piso de oro se perdían)
  if (!AURA) { AURA = lienzo(192, 224); const c = AURA.getContext('2d')!, g = c.createRadialGradient(96, 96, 4, 96, 96, 96); g.addColorStop(0, 'rgba(7,4,13,.80)'); g.addColorStop(0.34, 'rgba(7,4,13,.70)'); g.addColorStop(0.62, 'rgba(8,4,13,.38)'); g.addColorStop(0.84, 'rgba(9,5,13,.11)'); g.addColorStop(1, 'rgba(10,6,14,0)'); c.save(); c.scale(1, 224 / 192); c.fillStyle = g; c.fillRect(0, 0, 192, 192); c.restore(); }
  if (!BRILLO) { BRILLO = lienzo(256); const c = BRILLO.getContext('2d')!, g = c.createRadialGradient(128, 128, 6, 128, 128, 128); g.addColorStop(0, 'rgba(255,170,70,.62)'); g.addColorStop(0.35, 'rgba(255,110,34,.26)'); g.addColorStop(0.7, 'rgba(200,50,16,.08)'); g.addColorStop(1, 'rgba(120,20,8,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
}
/** Lo de atrás del cuerpo: la sombra en el piso (y la de cada mano que baja) y el resplandor. */
export function aunAtras(c: CanvasRenderingContext2D, v: Vivo, px: number, py: number, esc: number, muerto: boolean, noche = 1) {
  moldes(); const A = v.A; c.save(); c.imageSmoothingEnabled = false; if (v.sombraC) { const T = MEDIDA.T * esc, au = cl(A.entero) * (v.des < 0 ? 0 : v.des > 0 ? v.arm : 1); if (au > 0.02 && !G.__aunSinAura) { const h = (v.A.cima * 1.42 + 30) * esc, w = h * 1.02; c.globalAlpha = 0.86 * au * noche; c.imageSmoothingEnabled = true; c.drawImage(AURA!, px - w / 2, py - v.A.cima * 0.56 * esc - h / 2, w, h); c.globalAlpha = 1; c.imageSmoothingEnabled = false; } c.drawImage(v.sombraC, MEDIDA.T * 2, 0, MEDIDA.T, MEDIDA.T, Math.round(px - MEDIDA.ox * esc), Math.round(py - MEDIDA.oy * esc), T, T); aroPiso(c, v, px, py, esc); const l = A.luz; if (l && l.k > 0.05) { const [bx, by] = pan(l.b as V3), r = (170 + 150 * l.k) * esc; c.globalCompositeOperation = 'lighter'; c.globalAlpha = cl(l.k * 0.3) * noche; c.imageSmoothingEnabled = true; c.drawImage(BRILLO!, px + bx * esc - r, py + by * esc - r, r * 2, r * 2); } c.restore(); return; } const p = A.sitio.pie ?? [0, 0, 40], [sx] = pan([p[0], p[1], 0]), y = py + 0.5 * (p[0] + p[1]) * esc, w = (muerto ? 120 : 92 - cl(p[2] / 90) * 24) * esc; c.drawImage(SOMBRA!, Math.round(px + sx * esc - w / 2), Math.round(y - w / 4), Math.round(w), Math.round(w / 2));
  if (!muerto) for (let i = 0; i < 6; i++) { const q = A.sitio['mano' + i]; if (!q || q[2] > 70) continue; const k = (1 - q[2] / 70) * 34 * esc; if (k < 6) continue; c.drawImage(SOMBRA!, Math.round(px + (q[0] - q[1]) * esc - k / 2), Math.round(py + 0.5 * (q[0] + q[1]) * esc - k / 4), Math.round(k), Math.round(k / 2)); }
  aroPiso(c, v, px, py, esc);
  const l = A.luz; if (l && l.k > 0.05) { const [bx, by] = pan(l.b as V3), r = (170 + 150 * l.k) * esc; c.globalCompositeOperation = 'lighter'; c.globalAlpha = cl(l.k * 0.62) * noche; c.imageSmoothingEnabled = true; c.drawImage(BRILLO!, px + bx * esc - r, py + by * esc - r, r * 2, r * 2); }
  c.restore();
}
/** El golpe de aire al cerrarse (o al romperse): un aro de polvo de mármol que corre por el piso, de puntos sueltos, con su canto encendido al nacer. */
function aroPiso(c: CanvasRenderingContext2D, v: Vivo, px: number, py: number, esc: number) {
  const u = (performance.now() / 1000 - v.aro) / 0.85; if (u < 0 || u >= 1) return; const e = 1 - (1 - u) ** 2.4, R = (30 + 205 * e * v.aroK) * esc, n = Math.round((E.tactil ? 210 : 380) * v.aroK), COL = ['#fff0c0', '#ffc860', '#f49030', '#d8ccb4', '#a8987c', '#7a6a50', '#4e4434']; c.globalAlpha = 1;
  for (let i = 0; i < n; i++) { const h1 = ((i * 7919) % 997) / 997, h2 = ((i * 104729) % 991) / 991, h3 = ((i * 611953) % 983) / 983; if (h2 < u * 1.25 - 0.25) continue; const a = h3 * TAU, atras = h1 ** 2.2, r = R * (1 - atras * (0.3 + 0.35 * u)), al = (1 - atras) * 20 * h2 * Math.sin(Math.min(1, u * 1.5) * Math.PI) * esc, x = Math.round(px + Math.cos(a) * r), y = Math.round(py + Math.sin(a) * r * 0.5 - al), k = Math.min(6, Math.floor(u * 4.2 + atras * 3 + h2 * 1.4)), g = h2 > 0.82 && u < 0.6 ? 3 : h2 > 0.4 && u < 0.8 ? 2 : 1; c.fillStyle = COL[k]!; c.fillRect(x, y, g, g > 2 ? 2 : g); if (g > 1 && k > 2) { c.globalAlpha = 0.35; c.fillRect(x - 1, y - 1, g + 2, g + 1); c.globalAlpha = 1; } }
}
const BRASA = ['#fff2b4', '#ffd262', '#ffa936', '#f47a1a', '#c8380c', '#7a1408'];
/** Lo de adelante: las brasas que suben, el polvo que gira hacia la boca y el chorro de sangre de la copa. */
export function aunAdelante(c: CanvasRenderingContext2D, v: Vivo, m: Monstruo, px: number, py: number, esc: number, t: number) {
  const X = (m.x - m.y) * 16, Y = (m.x + m.y) * 8, A = v.A; c.save(); if (v.luzC) { const T = MEDIDA.T * esc; c.imageSmoothingEnabled = false; c.globalCompositeOperation = 'lighter'; c.drawImage(v.luzC, MEDIDA.T, 0, MEDIDA.T, MEDIDA.T, Math.round(px - MEDIDA.ox * esc), Math.round(py - MEDIDA.oy * esc), T, T); c.globalCompositeOperation = 'source-over'; }
  for (const q of v.ch) { const u = q.t / q.d, x = Math.round(px + (q.x - X) * esc), y = Math.round(py + (q.y - Y) * esc); if (q.k === 0) { c.globalAlpha = u > 0.75 ? (1 - u) * 4 : 1; c.fillStyle = BRASA[Math.min(5, Math.floor(u * 6) + (v.luzC ? 1 : 0))]!; const g = u < 0.35 && q.d > (v.luzC ? 1.5 : 1.1) ? 2 : 1; c.fillRect(x, y, g, g); if (g === 2) { c.globalAlpha = 0.3; c.fillRect(x - 1, y - 1, 4, 4); } } else if (q.k === 1) { c.globalAlpha = cl(u * 5) * 0.85; c.fillStyle = '#e8c480'; c.fillRect(x, y, 1, 1); c.globalAlpha *= 0.5; c.fillRect(Math.round(x - q.vx * 0.018), Math.round(y - q.vy * 0.018), 1, 1); } else { c.globalAlpha = 1; c.fillStyle = u < 0.5 ? '#e02a2a' : '#8a0c14'; c.fillRect(x, y, 2, 2); } }
  // el chorro: del borde de la copa a la boca del costado, cayendo
  const d = A.derramado, a = A.sitio.labioCopa, b = A.sitio.boca; if (d > 0.25 && a && b) { const p = pan(a), q = pan(b), n = 26; c.globalAlpha = cl((d - 0.25) * 2.2); for (const [col, g, o] of [['#2a0206', 4, 1], ['#b01019', 3, 0], ['#ff6a58', 1, 0]] as [string, number, number][]) for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(u * 16 - t * 34) * 1.1 * u, x = p[0] + (q[0] - p[0]) * (u ** 0.7) + w, y = p[1] + (q[1] - p[1]) * (u ** 1.5); c.fillStyle = col; const s = Math.max(1, Math.round(g * (0.7 + 0.3 * Math.sin(u * 21 - t * 40)))); c.fillRect(Math.round(px + x * esc - s / 2) + o, Math.round(py + y * esc - s / 2) + o, s, s); } }
  c.restore();
}

// ------------------------------------------------------------------ lo que tira: cada cosa en su lienzo chico, con la misma tarjeta
interface Suelto { cv: HTMLCanvasElement; c: CanvasRenderingContext2D; T: number; t: number; fija?: string; /** (el cuerpo nuevo) el mismo lienzo, con lo que suma luz a la derecha (desde `lx`) */ luz?: HTMLCanvasElement; lx: number }
const HOJA = 208; // (el lado de las hojas de lo suelto, aun_pintor3.ts)
const SUELTOS = new Map<string, Suelto>();
/** `cada`: cuánto pasa como poco entre una pintada y la otra (lo que cae de a muchas a la vez se pinta 30 veces por segundo: el lugar sí va cuadro a cuadro). */
function suelto(id: string, T: number, ox: number, oy: number, dibs: DibV[], t: number, luz: LuzV | null, fija?: string, cada = 0): Suelto | null {
  const L = aunListo(); if (!L) return null; let s = SUELTOS.get(id); if (!s || s.T !== T) { const cv = lienzo(T); s = { cv, c: cv.getContext('2d')!, T, t: -1, lx: 0 }; SUELTOS.set(id, s); if (SUELTOS.size > 48) SUELTOS.delete(SUELTOS.keys().next().value!); }
  if (s.t === t || (fija && s.fija === fija) || (L.nuevo && s.luz && t > s.t && t - s.t < cada)) return s; if (!L.P.pintar(T, ox, oy, dibs, t, { luz } as any)) return null; if (L.nuevo) { const y0 = L.nuevo.alto0 + HOJA - T, an = HOJA + T; if (s.cv.width !== an) s.cv.width = an; s.luz = s.cv; s.lx = HOJA; s.c.globalCompositeOperation = 'copy'; s.c.drawImage(L.P.lienzo, 0, y0, an, T, 0, 0, an, T); } else { s.c.globalCompositeOperation = 'copy'; s.luz = undefined; s.c.drawImage(L.P.lienzo, 0, 0, T, T, 0, 0, T, T); } s.t = t; s.fija = fija; aunMedidas.sueltos++; return s;
}
const H16 = (n: number) => new Float32Array(n * 16), pon = (u: Float32Array, i: number, x: V3, y: V3, z: V3, p: V3, a = 0, b = 0) => { const o = i * 16; u[o] = x[0]; u[o + 1] = y[0]; u[o + 2] = z[0]; u[o + 3] = p[0]; u[o + 4] = x[1]; u[o + 5] = y[1]; u[o + 6] = z[1]; u[o + 7] = p[1]; u[o + 8] = x[2]; u[o + 9] = y[2]; u[o + 10] = z[2]; u[o + 11] = p[2]; u[o + 12] = a; u[o + 13] = b; };
const esp = (u: Float32Array) => u[0]! * (u[5]! * u[10]! - u[6]! * u[9]!) - u[1]! * (u[4]! * u[10]! - u[6]! * u[8]!) + u[2]! * (u[4]! * u[9]! - u[5]! * u[8]!) > 0;
const por = (k: number, v: V3): V3 => [v[0] * k, v[1] * k, v[2] * k], mas = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const RADIO = 25;
/** El halo que rueda: los cuatro arcos de espinas de su corona, de pie, girando sin patinar por el piso. */
export function haloAun(c: CanvasRenderingContext2D, aP: AP, x: number, y: number, ang: number, s: number, i: number, t: number, a: number, tam = 1): boolean {
  const u = H16(6), k = 103.1 * 0.74 * tam, R = RADIO * tam, gi = -(s * 16) / R + i, U: V3 = [Math.cos(ang), Math.sin(ang), 0], Z: V3 = [0, 0, 1], N: V3 = [-U[1], U[0], 0], cg = Math.cos(gi), sg = Math.sin(gi), X = mas(por(cg, U), por(sg, Z)), Y = mas(por(-sg, U), por(cg, Z)), la = 0.06 * Math.sin(t * 9 + i), N2: V3 = mas(N, por(la, Z)), p: V3 = [0, 0, R + 2];
  for (let q = 0; q < 4; q++) pon(u, q, por(k, X), por(k, Y), por(k * 1.5, N2), p, 1, 1); for (let q = 4; q < 6; q++) { const w = gi * (q === 4 ? -1.6 : -1.1), cw = Math.cos(w), sw = Math.sin(w); pon(u, q, por(k, mas(por(cw, U), por(sw, Z))), por(k, mas(por(-sw, U), por(cw, Z))), por(k, N), p, 1, 1); }
  const L = suelto('halo' + i, 112, 56, 86, [{ malla: 'corona', huesos: u, espejo: esp(u), luz: 1 }], t, { a: [0, 0, 24], b: [0, 0, 30], r: 60, k: 0.8, s: 0.35, c: [255, 190, 90] }, undefined, 0.012); if (!L) return false;
  moldes(); const [px, py] = aP(x, y); c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = a; c.drawImage(SOMBRA!, Math.round(px - 22), Math.round(py - 10), 44, 20); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.42 * a; c.drawImage(BRILLO!, Math.round(px - 60), Math.round(py - 92), 120, 120); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; c.drawImage(L.cv, 0, 0, 112, 112, Math.round(px - 56), Math.round(py - 86), 112, 112); if (L.luz) { c.globalCompositeOperation = 'lighter'; c.drawImage(L.luz, L.lx, 0, 112, 112, Math.round(px - 56), Math.round(py - 86), 112, 112); } c.restore(); return true;
}
/** Dónde va el dedo de oro en este instante: a qué alto (puntos), cuánto golpea y cuánto se ve. */
function dedoEn(mk: Marca, tt: number): { alto: number; baja: number; golpe: number; a: number; falta: number; tras: number } | null {
  const falta = mk.cae - tt, tras = -falta; if (falta > 0.5 || tras > 0.95) return null; const baja = falta > 0 ? (falta / 0.5) ** 1.7 : 0, sube = tras > 0.42 ? ((tras - 0.42) / 0.53) ** 1.6 : 0;
  return { alto: 270 * baja + 90 * sube, baja, golpe: tras > 0 && tras < 0.2 ? Math.sin(tras / 0.2 * Math.PI) : 0, a: 1 - sm(0.5, 0.95, tras), falta, tras };
}
/** El dedo de oro: la mano del dios, gigante, que baja con el índice al centro del sello, golpea, se queda un instante y se deshace en luz. */
export function dedoAun(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tt: number, i: number, t: number): boolean {
  const L0 = aunListo(); if (!L0) return false; const q0 = dedoEn(mk, tt); if (!q0) return true; const { alto, baja, golpe, a } = q0;
  const M = L0.M, K = 103.1 * 4.6, H = M.mallas.mano!.huesos, D: any[] = M.dedos;
  // los ejes: los dedos hacia abajo (un poco hacia la cámara), la palma de espaldas a ella
  const incl = 0.22 + 0.1 * golpe, Y: V3 = [incl * 0.7071, incl * 0.7071, -Math.sqrt(1 - incl * incl)], z0: V3 = [-0.7071 + 0.25, -0.7071 - 0.25, 0], zk = z0[0] * Y[0] + z0[1] * Y[1], zz: V3 = [z0[0] - Y[0] * zk, z0[1] - Y[1] * zk, -Y[2] * zk], zl = Math.hypot(...zz), Zp = por(1 / zl, zz), Xp = por(-1, cruz(Y, Zp)), u = H16(H.length);
  type Q = { X: V3; Y: V3; Z: V3; p: V3 }; const base: Q = { X: Xp, Y, Z: Zp, p: [0, 0, 0] }, gx = (q: Q, an: number): Q => { const co = Math.cos(an), se = Math.sin(an); return { X: q.X, Y: mas(por(co, q.Y), por(se, q.Z)), Z: mas(por(-se, q.Y), por(co, q.Z)), p: q.p }; }, gz = (q: Q, an: number): Q => { const co = Math.cos(an), se = Math.sin(an); return { X: mas(por(co, q.X), por(se, q.Y)), Y: mas(por(-se, q.X), por(co, q.Y)), Z: q.Z, p: q.p }; }, gy = (q: Q, an: number): Q => { const co = Math.cos(an), se = Math.sin(an); return { X: mas(por(co, q.X), por(-se, q.Z)), Y: q.Y, Z: mas(por(se, q.X), por(co, q.Z)), p: q.p }; }, va = (q: Q, x: number, y: number, z: number): Q => ({ ...q, p: mas(q.p, mas(por(x, q.X), mas(por(y, q.Y), por(z, q.Z)))) });
  const cu = [0.02 + 0.1 * golpe, 1.3, 1.36, 1.42, 0.85], hs: [number, Q][] = [[H.indexOf('palma'), base]]; let punta: V3 = [0, 0, 0];
  D.forEach((d, n) => { const w = cu[n]!; let q = va(base, d.base[0], d.base[1], d.base[2]); if (d.pulgar) { q = gx(gy(gz(q, 0.95 - w * 0.42), -0.75 * w - 0.25), 0.15 + w * 0.35); hs.push([H.indexOf('d4_0'), q]); q = gx(va(q, 0, d.l[0], 0), 0.1 + w * 0.5); hs.push([H.indexOf('d4_1'), q]); q = gx(va(q, 0, d.l[1], 0), 0.12 + w * 0.65); hs.push([H.indexOf('d4_2'), q]); } else { q = gx(gz(q, -d.abre * (1.25 - w * 0.85)), 0.06 + w * 0.98); hs.push([H.indexOf(`d${n}_0`), q]); q = gx(va(q, 0, d.l[0], 0), 0.04 + w * 1.12); hs.push([H.indexOf(`d${n}_1`), q]); q = gx(va(q, 0, d.l[1], 0), 0.03 + w * 0.72); hs.push([H.indexOf(`d${n}_2`), q]); if (n === 0) punta = mas(q.p, por(d.l[2] + 0.024, q.Y)); } });
  const z0p = -punta[2] * K + 1; for (const [n, q] of hs) if (n >= 0) pon(u, n, por(K, q.X), por(K, q.Y), por(K, q.Z), [(q.p[0] - punta[0]) * K, (q.p[1] - punta[1]) * K, q.p[2] * K + z0p], 0, 1);
  const T = 208, ox = 104, oy = 186, L = suelto('dedo' + i, T, ox, oy, [{ malla: 'mano', huesos: u, espejo: esp(u), luz: 1 }], t, { a: [0, 0, 0], b: [0, 0, 8], r: 130, k: 0.55 + 0.45 * golpe, s: 0.4, c: [255, 236, 170] }, undefined, golpe > 0 ? 0 : 0.06); if (!L) return false;
  moldes(); const [px, py] = aP(mk.x, mk.y), y = py - alto * KZ, so = 1 - 0.6 * baja; c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = 0.9 * so * a; const w = 66 * so + 14; c.drawImage(SOMBRA!, Math.round(px - w / 2), Math.round(py - w / 4), Math.round(w), Math.round(w / 2));
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = (L.luz ? 0.16 + 0.34 * golpe : 0.35 + 0.65 * golpe) * a; const r = 90 + 60 * golpe; c.drawImage(BRILLO!, px - r, y - r * 1.1, r * 2, r * 2); c.globalCompositeOperation = 'source-over';
  // las estelas de oro que deja al bajar
  if (baja > 0.02) { c.globalAlpha = 0.5; for (let n = 0; n < 7; n++) { const x = Math.round(px + (n - 3) * 7 + Math.sin(n * 5.1) * 3), l = 40 + 70 * baja + ((n * 37) % 30); for (let s = 0; s < l; s += 3) { c.fillStyle = s < l * 0.3 ? '#fff6d8' : s < l * 0.7 ? '#ffd860' : '#c89a30'; if (((s / 3) | 0) % 2 || s < l * 0.5) c.fillRect(x, Math.round(y - 120 - s), 1, 2); } } }
  if (a < 0.999) { c.globalAlpha = 1; trama(c, L.cv, Math.round(px - ox), Math.round(y - oy), T, a); } else { c.globalAlpha = 1; c.drawImage(L.cv, 0, 0, T, T, Math.round(px - ox), Math.round(y - oy), T, T); } if (L.luz) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(L.luz, L.lx, 0, T, T, Math.round(px - ox), Math.round(y - oy), T, T); } c.restore(); return true;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; const TRAMAS = new Map<number, HTMLCanvasElement>(); let TMP: { cv: HTMLCanvasElement; c: CanvasRenderingContext2D } | null = null;
/** Desaparece a trama (no se vuelve transparente: se va de a puntos). */
function trama(c: CanvasRenderingContext2D, cv: HTMLCanvasElement, x: number, y: number, T: number, a: number) {
  const n = Math.round(cl(a) * 16); if (!n) return; let P = TRAMAS.get(n); if (!P) { P = lienzo(256); const q = P.getContext('2d')!; q.fillStyle = '#000'; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) if (BAYER[(j & 3) * 4 + (i & 3)]! < n) q.fillRect(i, j, 1, 1); TRAMAS.set(n, P); }
  if (!TMP) { const q = lienzo(256); TMP = { cv: q, c: q.getContext('2d')! }; } TMP.c.globalCompositeOperation = 'copy'; TMP.c.drawImage(cv, 0, 0); TMP.c.globalCompositeOperation = 'destination-in'; TMP.c.drawImage(P, 0, 0); c.drawImage(TMP.cv, 0, 0, T, T, x, y, T, T);
}
/** Una losa de la Escalera: baja dando vueltas, se planta de golpe, se raja en tres con la luz adentro y se deshace. */
export function losaAun(c: CanvasRenderingContext2D, aP: AP, mk: Marca, tt: number, i: number, t: number, seVa: number): boolean {
  const falta = mk.cae - tt, tras = -falta; if (falta > 0.55) return true; if (seVa <= 0) return true; const u = H16(3), K = 103.1, ba = falta > 0 ? falta / 0.55 : 0, alto = 300 * ba ** 1.45, yaw = i * 1.37 + ba * 2.2, a1 = ba * (1.1 + 0.5 * (i % 3)) * (i % 2 ? 1 : -1), abre = sm(0, 0.12, tras), T = 96, ox = 48, oy = 62;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), ca = Math.cos(a1), sa = Math.sin(a1), X: V3 = [cy, sy, 0], Z: V3 = [-sy, cy, 0], up: V3 = [0, 0, 1], Y = mas(por(ca, up), por(sa, X)), X2 = mas(por(ca, X), por(-sa, up)); const rebote = tras > 0 && tras < 0.22 ? Math.sin(tras / 0.22 * Math.PI) * 3 : 0;
  for (let q = 0; q < 3; q++) { const an = [1.42, 3.42, 5.5][q]!, d = mas(por(Math.cos(an), X), por(Math.sin(an), Z)), incl = abre * [0.1, -0.07, 0.13][q]!, Yq = mas(Y, por(incl, d)), pr = X2[0] * Yq[0] + X2[1] * Yq[1] + X2[2] * Yq[2], Xq = mas(X2, por(-pr, Yq)), Zq = Z; pon(u, q, por(K, Xq), por(K, Yq), por(K, Zq), mas(por(abre * (1.6 + q * 0.5), d), [0, 0, 5.6 + rebote - abre * (q === 1 ? 1.2 : 0)]), falta > 0 ? 0.9 : cl(1.2 - tras * 0.9), 1); }
  const L = suelto('losa' + i, T, ox, oy, [{ malla: 'losa', huesos: u, espejo: esp(u), luz: 1 }], t, { a: [0, 0, 0], b: [0, 0, 2], r: 30, k: cl(1 - tras), s: 0.35, c: [255, 214, 120] }, tras > 1.4 ? 'quieta' : undefined, 0.028); if (!L) return false;
  moldes(); const [px, py] = aP(mk.x, mk.y), y = py - alto * KZ, x0 = Math.round(px - ox), y0 = Math.round(y - oy); c.save(); c.imageSmoothingEnabled = false;
  if (ba > 0) { c.globalAlpha = 0.45; for (let n = 0; n < 5; n++) { const l = 26 + 50 * ba + ((n * 23) % 20); for (let s = 0; s < l; s += 3) { c.fillStyle = s < l * 0.4 ? '#ffd860' : '#a87420'; if (((s / 3) | 0) % 2) c.fillRect(Math.round(px + (n - 2) * 7), Math.round(y - 18 - s), 1, 2); } } }
  c.globalAlpha = 1; if (seVa < 1) trama(c, L.cv, x0, y0, T, seVa); else c.drawImage(L.cv, 0, 0, T, T, x0, y0, T, T); if (L.luz) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = seVa; c.drawImage(L.luz, L.lx, 0, T, T, x0, y0, T, T); } c.restore(); return true;
}
/** Todo lo que el dios tiene en el aire o en el piso, para el orden del mundo (lo llama itemsAunSaar). Devuelve false si el cuerpo vivo no está. */
export function itemsAunVivo(c: CanvasRenderingContext2D, aP: AP, t: number, m: Monstruo, a: Ataque | null, tAt: number, out: { prof: number; draw: () => void }[]): boolean {
  if (!aunListo()) return false; const id = a?.def.id, tt = a ? tAt : 0; if (!a) return true;
  if (id === 'halos' && a.fase === 'accion') (a.d.hs as Halo[]).forEach((hl, i) => { const [s] = haloS(hl, a.t), x = (a.d.ox as number) + Math.cos(hl.ang) * s, y = (a.d.oy as number) + Math.sin(hl.ang) * s, k = sm(0, 0.7, s); out.push({ prof: x + y + 0.2, draw: () => { haloAun(c, aP, x, y, hl.ang, s, i, t, 1, 0.55 + 0.45 * k); } }); });
  if (id === 'dedo') a.marcas.forEach((mk, i) => out.push({ prof: mk.x + mk.y + 0.4, draw: () => { dedoAun(c, aP, mk, tt, i, t); } }));
  if (id === 'escalera') { const fin = a.aviso + a.accion + a.recupera; a.marcas.forEach((mk, i) => { if (tt < mk.cae - 0.55) return; const va = cl((fin - tt - i * 0.03) / 0.5); out.push({ prof: tt < mk.cae ? mk.x + mk.y + 0.9 : -1e5 + mk.x + mk.y, draw: () => { losaAun(c, aP, mk, tt, i, t, va); } }); }); }
  void m; return true;
}
/** Las luces del cuerpo vivo: el fuego de adentro (late con él) y la copa donde esté. */
export function lucesAunVivo(m: Monstruo, aP: AP): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number; sinSombra: boolean }[] | null {
  const v = VIVOS.get(m); if (!v || !aunListo() || v.t < 0) return null; const [px, py] = aP(m.x, m.y), l = v.A.luz; if (!l) return []; const b = pan(l.b as V3), k = l.k; if (v.luzC) { // (el cuerpo nuevo: oro de la corona, el violeta de lo que tiene adentro y una fría que le abre el mármol)
    const en = cl(v.A.entero), L: ReturnType<typeof lucesAunVivo> = [{ id: 'aunF', x: px + b[0] * 0.5, y: py - 6, h: 64, r: 230 + 110 * k, c: [255, 192, 108], k: (0.14 + 0.26 * k) * (0.35 + 0.65 * en), sinSombra: false }, { id: 'aunV', x: px, y: py - 4, h: 80, r: 160 + 60 * k, c: [146, 84, 255], k: (0.07 + 0.22 * k) * (0.5 + 0.5 * en), sinSombra: true }, { id: 'aunG', x: px, y: py - 156, h: 150, r: 210, c: [236, 232, 255], k: ((cineActivo() ? 0.42 : 0.25) + 0.09 * k) * v.A.entero, sinSombra: true }];
    const a = estadoDe(m)?.at; if (a?.def.id === 'dedo' && a.fase !== 'ir') a.marcas.forEach((mk, i) => { const q = dedoEn(mk, a.fase === 'aviso' ? a.t : a.fase === 'accion' ? a.aviso + a.t : a.aviso + a.accion + a.t); if (!q) return; const [x, y] = aP(mk.x, mk.y); L!.push({ id: 'aunD' + i, x, y: y - q.alto * KZ - 64, h: 100, r: 135, c: [255, 212, 132], k: 0.70 * q.a, sinSombra: true }); }); // (el dedo de oro trae su luz: bajaba a oscuras por lo alto de la pantalla)
    return L;
  }
  return [{ id: 'aunF', x: px + b[0] * 0.5, y: py - 6, h: 60, r: 220 + 150 * k, c: [255, 158, 70], k: 0.2 + 0.36 * k, sinSombra: false }, { id: 'aunG', x: px, y: py - 168, h: 150, r: 190, c: [255, 224, 184], k: m.muerto ? 0 : 0.27, sinSombra: true }]; // (la fuerte al pie, no en el pecho: arriba quemaba el mármol)
}
/** Cuánto lleva armado (0 a 1), o null si ya está de pie (o si es el horneado): main.ts le deja la cámara mientras tanto. */
export const aunArmando = (m: object): number | null => { const v = VIVOS.get(m); return v && aunListo() && v.des !== 0 && !(m as Monstruo).muerto ? (v.des < 0 ? 0 : v.arm) : null; };
/** Lo más alto que se ve de él ahora (puntos sobre el pie), para lo que va encima de su cabeza. */
export const cimaAun = (m: object): number | null => { const v = VIVOS.get(m); return v && v.t >= 0 && aunListo() ? v.A.cima : null; };
export const aunDe = (m: object) => VIVOS.get(m) ?? null;
/** Al salir de su sala: la tarjeta suelta lo suyo. */
export function aunFuera() { if (!ultimo || performance.now() - ultimo.visto < 4000) return; ultimo = null; SUELTOS.clear(); soltarVivo('aun'); soltarAun3(); }
G.__aunVivo = () => ({ ...aunMedidas, listo: !!aunListo(), np: ultimo?.A.np ?? 0, chispas: ultimo?.ch.length ?? 0 });
