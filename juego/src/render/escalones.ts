// Los poderes que se ven crecer (23 dic 2026, rama `movimiento`). El dibujo no sabía en qué nivel iba un poder: a nivel 1 y a 20 el golpe, el
// tiro y el área se veían igual (en algunos solo salían más proyectiles). Ahora cada poder tiene tres escalones que se ven: lo de siempre,
// desde el nivel 5 y desde el 12 (`ESCALON`, contando el +a todas las habilidades). Lo que crece es la materia del poder, encima de lo que ya
// hacía cada clase: brota del piso alrededor del que recibe (llamas, cristales, lajas, espinas, costillas, zarcillos, astas, rayos de luz),
// acompaña a lo lanzado (una hélice de motas que lo persigue), le pone cerco al área y sello a la mejora, la maldición y lo invocado.
// Todo de pixel a puntos enteros, en el orden del mundo, con su luz, sin lecturas del lienzo, con topes (la mitad en táctil) y sin tocar daño,
// radios, tiempos ni la partida. `__sinEscalones` vuelve a lo de antes, `__escalonFijo` (0, 1 o 2) lo fuerza para las pruebas.
import type { Juego } from '../juego/mundo';
import { nivelHab } from '../juego/heroe';
import { HABILIDADES } from '../datos/clases';
import { E } from '../nucleo/lienzo';
import { nochePfx } from './pfx';
import { Lote } from './templario';
import { llamaDePie, llamasListas } from './llamas';
import { burbujaL } from './burbujas';
import { hayAire, ondaAire } from './aire';
import { hayRaices, lajaRoca, raizViva } from './raices';
import { puntoFx } from '../mundo/tapa';

type AP = (x: number, y: number) => [number, number];
type RGB = [number, number, number];
interface Item { prof: number; draw: () => void; ax?: number; ay?: number; rodea?: { r: number; lado: number } }
const W = () => window as any;
const HAB = new Map(HABILIDADES.map((h) => [h.id, h] as const));
export const ESCALON = [1, 5, 12];
const vivo = () => !W().__sinEscalones && !W().__sinPoderesVivos && !W().__sinMateria;
const KT = () => (E.tactil ? 0.5 : 1), R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), rr = Math.round;
const luz = () => 0.5 + 0.5 * nochePfx();
const ES = () => (W().__modoAnim === 'b' ? 1.3 : 1);
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
let L!: Lote; const lote = () => (L ??= new Lote());

/** El escalón que se ve de un poder: 0, 1 o 2. */
export function escalon(j: Juego, id: string | null | undefined, nivel?: number): number {
  if (!id || !vivo() || !HAB.has(id)) return 0; const f = W().__escalonFijo; if (f !== undefined) return f;
  const h = j.heroe as any, n = nivel ?? nivelHab(h.d, id, h.c); return n >= ESCALON[2] ? 2 : n >= ESCALON[1] ? 1 : 0;
}

// ------------------------------------------------------------------ la materia de cada poder
type Mat = 'fuego' | 'hielo' | 'rayo' | 'veneno' | 'raiz' | 'sombra' | 'luz' | 'sangre' | 'piedra' | 'hueso' | 'acero' | 'asta';
/** Canto oscuro, hondo, cuerpo, claro y luz (lo más claro nunca es blanco). */
const PAL: Record<Mat, string[]> = {
  fuego: ['#3a0a04', '#8a1a06', '#d0400c', '#ff8a1c', '#ffc848'], hielo: ['#0c2438', '#26587e', '#5098c4', '#98d2ec', '#d6eef8'],
  rayo: ['#14184a', '#3048b0', '#5c86ec', '#9cc0ff', '#d8e6ff'], veneno: ['#0c2006', '#2a5c12', '#54981e', '#92d244', '#ccec8c'],
  raiz: ['#140c06', '#38260f', '#5e4622', '#84703a', '#98ac48'], sombra: ['#08040e', '#1a0c2a', '#3c1c62', '#7a46b8', '#c09ae8'],
  luz: ['#3a2406', '#94620e', '#d8a02c', '#f4cc60', '#ffe8a8'], sangre: ['#200204', '#5a0808', '#8e0e10', '#c42018', '#ec5a3c'],
  piedra: ['#0c0905', '#30261a', '#584936', '#7e6c52', '#ab9774'], hueso: ['#1e160c', '#5e5240', '#9a8c6c', '#cdbf9c', '#e6d9b4'],
  acero: ['#0e1218', '#3c4450', '#717a8a', '#aab4c4', '#dae2ec'], asta: ['#160c06', '#4a2e16', '#7e5630', '#b08a56', '#dcd4c4'],
};
const RGBM: Partial<Record<Mat, RGB>> = { fuego: [255, 130, 40], hielo: [110, 190, 255], rayo: [120, 160, 255], veneno: [120, 210, 60], sombra: [140, 80, 230], luz: [255, 205, 110], sangre: [210, 40, 30] };
const FISICO: Record<string, Mat> = { berserker: 'piedra', templario: 'luz', arcanista: 'rayo', cazadora: 'asta', nigromante: 'hueso', monje: 'piedra', druida: 'raiz', alquimista: 'acero' };
const HUESO = new Set(['lanza_hueso', 'dientes_tumba', 'espiral_huesos', 'jaula_costillas', 'armadura_hueso', 'huesos_vidrio', 'explosion_cadaver', 'cosecha_osario', 'alzar_esqueleto']);
/** Los que no van con la materia de su clase: la lanza de la cazadora no clava flechas, el halcón levanta tierra... */
const PROPIA: Record<string, Mat> = { estocada: 'acero', furia_lanza: 'acero', cepo_dientes: 'acero', picada: 'piedra', cielo_halcones: 'piedra', llamar_halcon: 'piedra', marca_presa: 'sangre', caceria_salvaje: 'raiz', cuervos: 'sombra', forma_oso: 'raiz', zarpazo_oso: 'piedra', rugido_primigenio: 'piedra', tornado: 'piedra', paso_viento: 'piedra', roble_sabio: 'raiz', piel_corteza: 'raiz' };
/** Los que de por sí ya hacen brotar lo mismo: el cerco va más ralo para no tapar la pelea. */
const YA_BROTA = new Set(['nova_escarcha', 'edad_hielo', 'lanzas_raiz', 'raiz_madre', 'canto_invierno', 'muro_fuego', 'sol_negro', 'jaula_costillas', 'cosecha_osario']);
const mats = new Map<string, Mat>();
function matDe(id: string): Mat {
  let m = mats.get(id); if (m) return m; const h = HAB.get(id)!, e = h.elem as string;
  m = PROPIA[id] ?? (HUESO.has(id) ? 'hueso' : e === 'fuego' ? 'fuego' : e === 'frio' ? 'hielo' : e === 'rayo' ? 'rayo' : e === 'luz' ? 'luz' : e === 'sangre' ? 'sangre' : e === 'sombra' ? 'sombra' : e === 'veneno' ? (h.clase === 'druida' ? 'raiz' : 'veneno') : FISICO[h.clase as string] ?? 'piedra');
  mats.set(id, m); return m;
}

// ------------------------------------------------------------------ lo que brota, los aros, las motas y la luz
interface Br { m: Mat; x: number; y: number; t: number; d: number; h: number; w: number; inc: number; sem: number }
interface Aro { m: Mat; x: number; y: number; t: number; d: number; r: number; tipo: 'onda' | 'sello'; sigue?: any; de?: any; sem: number }
interface Pz { m: Mat; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; s: number; g: number; c: number }
interface Foco { x: number; y: number; t: number; d: number; c: RGB; k: number; r: number }
const brs: Br[] = [], aros: Aro[] = [], pzs: Pz[] = [], focos: Foco[] = [];
const tope = (n: number) => (E.tactil ? n >> 1 : n);
function brote(m: Mat, x: number, y: number, h: number, retraso = 0, inc = 0, d = 0) { const s = puntoFx(x, y); if (!s) return; [x, y] = s; /* (nunca adentro de una estatua o de un muro) */ if (brs.length >= tope(68)) brs.shift(); brs.push({ m, x, y, t: -retraso, d: d || (m === 'rayo' ? 0.34 : m === 'fuego' ? 0.75 : m === 'luz' ? 0.6 : 0.95) + R() * 0.2, h: h * ES() * rnd(0.82, 1.14), w: 0, inc, sem: Math.floor(R() * 1e5) }); }
/** (23 dic 2026) Para que un golpe pida lo que brota de su materia: lajas, púas, raíces... */
export const broteEn = (m: Mat, x: number, y: number, h: number, retraso = 0, inc = 0, d = 0) => brote(m, x, y, h, retraso, inc, d);
function onda(m: Mat, x: number, y: number, r: number, d = 0.42) { if (hayAire()) { ondaAire(x, y, r * 1.2, { z: 4, amp: 0.55, rgb: RGBM[m] ?? [226, 214, 190] }); return; } if (aros.length < tope(22)) aros.push({ m, x, y, t: 0, d, r, tipo: 'onda', sem: Math.floor(R() * 1e5) }); }
function sello(m: Mat, x: number, y: number, r: number, d: number, sigue?: any, de?: any) { if (aros.length < tope(22)) aros.push({ m, x, y, t: 0, d, r, tipo: 'sello', sigue, de, sem: Math.floor(R() * 1e5) }); }
function motas(m: Mat, x: number, y: number, z: number, n: number, v = 1.6, sube = 90) { for (let i = 0; i < n * KT(); i++) { if (pzs.length >= tope(110)) pzs.shift(); const a = R() * 6.283, q = v * rnd(0.3, 1), pesa = m === 'piedra' || m === 'hueso' || m === 'acero' || m === 'hielo' || m === 'sangre' || m === 'asta';
  pzs.push({ m, x, y, z, vx: Math.cos(a) * q, vy: Math.sin(a) * q, vz: sube * rnd(0.4, 1.1), t: 0, d: rnd(0.45, 0.9), s: R() < 0.35 ? 3 : 2, g: pesa ? 380 : m === 'raiz' ? 120 : -14, c: 2 + Math.floor(R() * 3) }); } }
function foco(m: Mat, x: number, y: number, k: number, r: number, d: number) { const c = RGBM[m]; if (c && focos.length < (E.tactil ? 2 : 3)) focos.push({ x, y, t: 0, d, c, k, r: Math.min(130, r) }); }

const ultimo = new Map<string, number[]>(); // (poder: cuándo brotó cada vez en el último cuarto de segundo)
/** Deja pasar hasta `n` veces por ventana: un poder que pega a doce a la vez no levanta doce corros. */
function deja(clave: string, t: number, n: number, ventana = 0.25) { const v = (ultimo.get(clave) ?? []).filter((u) => t - u < ventana && u <= t); if (v.length >= n) { ultimo.set(clave, v); return false; } v.push(t); ultimo.set(clave, v); return true; }

/** (23 dic 2026) Nada brota en fila: cada uno corre su ángulo, su distancia y su alto (los hay chicos, medianos y alguno que sobresale) y uno de cada seis no
 *  sale. En corro parejo las lajas se leían como una cerca de estacas. `__corroParejo`, lo de antes. */
function suelto(paso: number): [number, number, number] | null { if ((globalThis as any).__corroParejo) return [0, 1, 1]; if (R() < 0.16) return null; const q = R(); return [(R() - 0.5) * paso * 0.85, rnd(0.76, 1.18), q < 0.34 ? rnd(0.42, 0.62) : q < 0.82 ? rnd(0.75, 1) : rnd(1.15, 1.38)]; }
/** Lo que brota por delante (hacia la cámara) va más bajo: que crezca el poder no puede tapar a quien pelea. */
const bajo = (a: number) => 1 - 0.5 * Math.max(0, (Math.cos(a) + Math.sin(a)) / 1.414);
/** Lo que brota alrededor del que recibe el golpe: abierto en abanico del lado contrario al héroe, y en corro en el último escalón. */
function golpe(j: Juego, ev: any) {
  const id = ev.hab as string, es = escalon(j, id); if (!es || ev.area || !deja('g' + id, j.t, E.tactil ? 2 : 4)) return;
  const hb = HAB.get(id)!, m = matDe(id), chico = hb.tipo === 'proyectil' || hb.tipo === 'cadena' || hb.tipo === 'torbellino' || hb.tipo === 'cuervos', n = es === 2 ? (chico ? 4 : 7) : chico ? 2 : 4, base = Math.atan2(ev.uy, ev.ux), abre = es === 2 ? 2.5 : 1.25, r = es === 2 ? 0.72 : 0.6;
  for (let i = 0; i < n; i++) { const ns = suelto((2 * abre) / Math.max(1, n - 1)); if (!ns) continue; const u = n > 1 ? i / (n - 1) - 0.5 : 0, a = base + u * 2 * abre + ns[0], x = ev.x + Math.cos(a) * r * ns[1], y = ev.y + Math.sin(a) * r * ns[1]; brote(m, x, y, ns[2] * (es === 2 ? 40 : 27) * (1 - 0.4 * Math.abs(u)) * (chico ? 0.8 : 1) * bajo(a), Math.abs(u) * 0.12, (Math.cos(a) - Math.sin(a)) * 0.45); }
  motas(m, ev.x, ev.y, 10, es === 2 ? 10 : 5, 2.2, 150); if (es === 2 && !chico) onda(m, ev.x, ev.y, 1.5); foco(m, ev.x, ev.y, es === 2 ? 0.42 : 0.26, es === 2 ? 95 : 66, 0.4);
}
/** El cerco del área: brota por el borde, de a uno, corriendo la vuelta; en el último escalón hay otro corro adentro. */
function cerco(j: Juego, id: string, x: number, y: number, radio: number, es: number, m0?: Mat) {
  const m = m0 ?? matDe(id), r = Math.max(0.8, Math.min(4.2, radio * 0.9)), n = Math.round((es === 2 ? 4.2 : 3) * Math.sqrt(r) * 1.9 * (E.tactil ? 0.6 : 1) * (YA_BROTA.has(id) ? 0.55 : 1)), a0 = R() * 6.283;
  for (let i = 0; i < n; i++) { const ns = suelto(6.283 / n); if (!ns) continue; const a = a0 + (i / n) * 6.283 + ns[0], r1 = r * ns[1]; brote(m, x + Math.cos(a) * r1, y + Math.sin(a) * r1, ns[2] * (es === 2 ? 36 : 25) * rnd(0.85, 1.1) * bajo(a), (i / n) * 0.22, (Math.cos(a) - Math.sin(a)) * 0.4); }
  if (es === 2) { const k = Math.max(3, rr(n * 0.4)); for (let i = 0; i < k; i++) { const ns = suelto(6.283 / k); if (!ns) continue; const a = a0 + ((i + 0.5) / k) * 6.283 + ns[0], r1 = r * 0.52 * ns[1]; brote(m, x + Math.cos(a) * r1, y + Math.sin(a) * r1, ns[2] * 20 * bajo(a), 0.1 + (i / k) * 0.16, (Math.cos(a) - Math.sin(a)) * 0.25); } onda(m, x, y, r * 1.12, 0.5); if (HAB.get(id)?.tipo === 'grito') onda(m, x, y, r * 0.75, 0.7); }
  motas(m, x, y, 6, es === 2 ? 12 : 6, r * 1.2, 120); foco(m, x, y, es === 2 ? 0.4 : 0.25, 60 + r * 26, 0.5);
}

const areas = new WeakSet<object>(), efs = new WeakSet<object>(), proys = new WeakMap<object, { es: number; m: Mat; n: number }>(), siervos = new WeakSet<object>(); let buffs = new Map<string, any>();
/** Las trampas y torretas puestas, con su escalón, y la mejora que gira alrededor del héroe. */
const trs = new Map<any, { es: number; m: Mat; x: number; y: number; sem: number }>(); let orbita: { m: Mat; es: number; b: any; t: number; x: number; y: number } | null = null;
const AREAS_EF = new Set(['nova', 'grito', 'maldicion', 'area']);
/** Una vez por cuadro, antes de que las clases consuman los golpes (los mira, no los saca). */
export function seguirEscalones(j: Juego, dt: number, gp: any[] | undefined) {
  if (!vivo()) { brs.length = aros.length = pzs.length = focos.length = 0; trs.clear(); orbita = null; return; } const h = j.heroe as any, t = j.t;
  if (gp) for (const ev of gp) if (ev.hab) golpe(j, ev);
  for (const a of j.areas as any[]) { if (!a.deHeroe || !a.hab || areas.has(a) || a.retraso > 0) continue; areas.add(a); const es = escalon(j, a.hab); if (es && deja('a' + a.hab, t, 2, 0.45)) cerco(j, a.hab, a.x, a.y, a.radio, es); }
  // lo que queda ardiendo, helado o podrido sigue brotando de a poco adentro
  for (const a of j.areas as any[]) if (a.deHeroe && a.hab && a.dur > 0.6 && a.retraso <= 0) { const es = escalon(j, a.hab); if (es && R() < dt * es * 3.2 * KT()) { const an = R() * 6.283, d = Math.sqrt(R()) * a.radio * 0.85; brote(matDe(a.hab), a.x + Math.cos(an) * d, a.y + Math.sin(an) * d, es === 2 ? 27 : 20, 0, (Math.cos(an) - Math.sin(an)) * 0.2); } }
  // las novas, los gritos y las maldiciones que no dejan un área: por su efecto en el mundo
  for (const e of j.efectos as any[]) { if (!e.hab || efs.has(e)) continue; efs.add(e); if (e.t > 0.2) continue; const hb = HAB.get(e.hab); if (!hb || !AREAS_EF.has(hb.tipo)) continue; const es = escalon(j, e.hab); if (es && deja('a' + e.hab, t, 1, 0.6)) cerco(j, e.hab, e.x, e.y, (Array.isArray(hb.radio) ? (hb.radio as any)[0] : (hb.radio as any)) || 2, es); }
  // las trampas y la torreta: su cerco al ponerlas, estacas de su materia mientras están armadas y el estallido más ancho al saltar
  for (const tr of j.torretas as any[]) if (!trs.has(tr)) { const id = tr.hab ?? 'torreta', es = escalon(j, id), m = tr.hab === 'coto_caza' ? (tr.elem === 'rayo' ? 'rayo' : 'fuego') : matDe(id); trs.set(tr, { es, m, x: tr.x, y: tr.y, sem: Math.floor(R() * 1e4) }); if (!es || tr.t > 0.3) continue; const n = es === 2 ? 8 : 5, r = es === 2 ? 1.0 : 0.8;
    if (deja('t' + id, t, 3, 0.3)) { for (let q = 0; q < n; q++) { const a = (q / n) * 6.283 + 0.4; brote(m, tr.x + Math.cos(a) * r, tr.y + Math.sin(a) * r, (es === 2 ? 30 : 20) * bajo(a), (q / n) * 0.2, (Math.cos(a) - Math.sin(a)) * 0.35); } motas(m, tr.x, tr.y, 8, es * 4, 1.6, 110); if (es === 2) onda(m, tr.x, tr.y, 1.5); } sello(m, tr.x, tr.y, es === 2 ? 1.05 : 0.8, Math.max(1.2, Math.min(60, tr.dur - tr.t)), undefined, tr); }
  for (const [tr, q] of trs) if (!(j.torretas as any[]).includes(tr)) { trs.delete(tr); if (tr.disparo && q.es) cerco(j, tr.hab ?? 'torreta', q.x, q.y, tr.mina ?? 1.6, q.es, q.m); }
  // lo lanzado: se le anota su escalón la primera vez que se ve
  let i = 0; for (const p of j.proyectiles as any[]) { let id = p.hab?.id; if (!p.deHeroe || proys.has(p)) continue; if (!id) { for (const [tr, q] of trs) if (q.es && tr.tiro !== undefined && t - tr.tiro < 0.08 && Math.hypot(p.x - tr.x, p.y - tr.y) < 1.6) { proys.set(p, { es: q.es, m: q.m, n: Math.floor(R() * 100) }); break; } if (!proys.has(p)) proys.set(p, { es: 0, m: 'acero', n: 0 }); continue; } const es = escalon(j, id, p.nivelHab); proys.set(p, { es: es && i++ < (E.tactil ? 3 : 7) ? es : 0, m: matDe(id), n: Math.floor(R() * 100) }); }
  // las mejoras: el corro al pedirla y el sello mientras dura
  const ahora = new Map<string, any>(); for (const [k, b] of Object.entries(h.buffs ?? {})) { const hb = HAB.get(k); if (!hb || (hb.tipo !== 'buff' && hb.tipo !== 'aura')) continue; ahora.set(k, b); const es = escalon(j, k); if (!es || buffs.has(k) || !deja('b' + k, t, 1, 1)) continue; const m = matDe(k), n = es === 2 ? 11 : 6, r = es === 2 ? 1.5 : 1.2;
    if (hb.tipo === 'buff') { for (let q = 0; q < n; q++) { const ns = suelto(6.283 / n); if (!ns) continue; const a = (q / n) * 6.283 + 0.3 + ns[0], r1 = r * ns[1]; brote(m, h.x + Math.cos(a) * r1, h.y + Math.sin(a) * r1, ns[2] * (es === 2 ? 40 : 26) * bajo(a), (q / n) * 0.2, (Math.cos(a) - Math.sin(a)) * 0.35); } if (es === 2) onda(m, h.x, h.y, 2.1, 0.5); sello(m, h.x, h.y, es === 2 ? 1.55 : 1.25, es === 2 ? 2.4 : 1.5, h); foco(m, h.x, h.y, es === 2 ? 0.38 : 0.28, 80, 0.5); orbita = { m, es, b, t: 0, x: h.x, y: h.y }; } }
  buffs = ahora; if (orbita) { orbita.t += dt; orbita.x = h.x; orbita.y = h.y; if (h.muerto || ![...ahora.values()].includes(orbita.b)) orbita = null; }
  // el aura: su borde brota de vez en cuando, más seguido y más alto en el último escalón
  if (h.d?.aura && !h.muerto) { const id = h.d.aura as string, es = escalon(j, id), hb = HAB.get(id); if (es && hb && R() < dt * (es === 2 ? 7 : 2.8) * KT()) { const a = R() * 6.283, r = Math.min(4.5, ((Array.isArray(hb.radio) ? (hb.radio as any)[0] : (hb.radio as any)) || 3) * 0.95); brote(matDe(id), h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, es === 2 ? 28 : 20, 0, (Math.cos(a) - Math.sin(a)) * 0.3); } }
  // lo invocado llega con su corro
  for (const m of j.monstruos as any[]) if (m.dueno && m.habInv && !siervos.has(m)) { siervos.add(m); const es = escalon(j, m.habInv); if (es && t - (m.nace ?? -9) < 0.5 && deja('i' + m.habInv, t, 3, 0.5)) { const k = matDe(m.habInv), n = es === 2 ? 7 : 4; for (let q = 0; q < n; q++) { const a = (q / n) * 6.283; brote(k, m.x + Math.cos(a) * 0.75, m.y + Math.sin(a) * 0.75, es === 2 ? 32 : 22, (q / n) * 0.25, (Math.cos(a) - Math.sin(a)) * 0.35); } sello(k, m.x, m.y, 0.95, 1.3); } }
  for (let k = brs.length - 1; k >= 0; k--) { const b = brs[k], ant = b.t; b.t += dt; if (ant < b.d * 0.72 && b.t >= b.d * 0.72 && (b.m === 'hielo' || b.m === 'piedra' || b.m === 'hueso') && R() < 0.6) motas(b.m, b.x, b.y, b.h * 0.4, 2, 0.9, 60); if (b.t >= b.d) brs.splice(k, 1); }
  for (let k = aros.length - 1; k >= 0; k--) { const a = aros[k]; a.t += dt; if (a.sigue) { a.x = a.sigue.x; a.y = a.sigue.y; } if (a.de && !trs.has(a.de)) { a.de = null; a.d = Math.min(a.d, a.t + 0.4); } if (a.t >= a.d) aros.splice(k, 1); }
  for (let k = focos.length - 1; k >= 0; k--) { const f = focos[k]; f.t += dt; if (f.t >= f.d) focos.splice(k, 1); }
  for (let k = pzs.length - 1; k >= 0; k--) { const q = pzs[k]; q.t += dt; if (q.t >= q.d) { pzs.splice(k, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz -= q.g * dt; if (q.g <= 0) { const f = Math.exp(-2.2 * dt); q.vx *= f; q.vy *= f; q.vz *= f; } if (q.z < 0) { q.z = 0; q.vz = -q.vz * 0.3; q.vx *= 0.5; q.vy *= 0.5; } }
}

// ------------------------------------------------------------------ el dibujo de cada materia
/** Una punta que sale del piso (cristal, laja, costilla, espina, acero): por filas, con su cara de luz a la izquierda, la de sombra y el canto oscuro. */
function punta(bx: number, by: number, H: number, w: number, inc: number, curva: number, p: string[], a: number, chata = false) {
  const l = lote(), n = Math.max(2, rr(H)); for (let y = 0; y < n; y++) { const s = y / n, ww = Math.max(1, w * (chata ? (s < 0.72 ? 1 - 0.12 * s : 1 - (s - 0.72) * 2.2) : s < 0.18 ? 0.8 + s : (1 - s) * 1.15 + 0.05)), cx = bx + inc * y + curva * s * s * H * 0.4, x0 = rr(cx - ww / 2), yy = rr(by) - y - 1, W1 = Math.max(1, rr(ww));
    l.r(x0 - 1, yy, W1 + 2, 1, p[0], a); if (W1 < 2) { l.r(x0, yy, 1, 1, p[3], a); continue; } const c = Math.max(1, rr(W1 * 0.42)); l.r(x0, yy, c, 1, p[3], a); l.r(x0 + c, yy, W1 - c, 1, p[s < 0.25 ? 1 : 2], a); if (y % 5 === 2 && W1 > 4) l.r(x0 + c, yy, 1, 1, p[4], a); if (s > 0.86) l.r(x0, yy, 1, 1, p[4], a); }
  l.r(rr(bx - w * 0.7), rr(by) - 1, rr(w * 1.4), 2, p[0], a * 0.7);
}
/** Una laja que el golpe levantó del piso (23 dic 2026: eran losas de punta redonda en corro, se leían como lápidas de juguete): el corte de arriba en
 *  diagonal, la cara de la luz, la arista, la cara en sombra con su grieta y el canto oscuro. */
function laja(bx: number, by: number, H: number, w: number, inc: number, v: number, p: string[]) {
  const l = lote(), W0 = Math.max(4, rr(w)), izq = v % 2 === 0, ar = rr(W0 * (0.34 + 0.08 * (v % 3))), alto = (x: number) => { const u = x / (W0 - 1), c = izq ? 1 - u : u; return Math.max(2, rr(H * (0.6 + 0.4 * c ** 0.8) - hsh(x >> 1, v + 3) * H * 0.1)); };
  for (let x = -1; x <= W0; x++) { const dentro = x >= 0 && x < W0, h = dentro ? alto(x) : Math.max(1, alto(Math.max(0, Math.min(W0 - 1, x))) - 1); for (let y = 0; y <= h; y++) { const X = rr(bx - W0 / 2 + x + inc * y), Y = rr(by) - y; if (!dentro || y === h) { l.r(X, Y, 1, 1, p[0], 1); continue; }
      const luz0 = x < ar, tope = y >= h - 2, veta = hsh(Math.floor(y / 3) + x * 0.3, v) > 0.82, grieta = !luz0 && Math.abs(x - ar - 2 - Math.sin(y * 0.45 + v) * 1.4) < 0.6 && y < h * 0.7; l.r(X, Y, 1, 1, grieta ? p[0] : tope ? p[luz0 ? 4 : 3] : x === ar ? p[4] : luz0 ? p[veta ? 2 : 3] : p[veta ? 2 : 1], 1); } }
  l.r(rr(bx - W0 * 0.8), rr(by) - 1, rr(W0 * 1.6), 2, p[0], 0.75); for (let i = 0; i < 4; i++) { const x = rr(bx + (hsh(i, v + 9) - 0.5) * W0 * 2.3), y = rr(by + hsh(i, v + 5) * 3) - 1; l.r(x, y, 3, 2, p[0], 0.9); l.r(x, y - 1, 2, 2, p[2 + (i & 1)], 1); }
}
/** Un zarcillo que sube y se enrosca (sombra o raíz): se retuerce, se afina y remata en gancho. */
function zarcillo(bx: number, by: number, H: number, w: number, t: number, sem: number, p: string[], a: number, espinas: boolean) {
  const l = lote(), n = Math.max(3, rr(H)), lado = sem % 2 ? 1 : -1; for (let y = 0; y < n; y++) { const s = y / n, x = bx + (Math.sin(s * 4.2 + t * 3.4 + sem) * 3.4 * s + lado * Math.max(0, s - 0.7) * 26 * (s - 0.7) * 3) * (H / 34), ww = Math.max(1, rr(w * (1 - s * 0.82))), x0 = rr(x - ww / 2), yy = rr(by) - y - 1;
    l.r(x0 - 1, yy, ww + 2, 1, p[0], a); l.r(x0, yy, ww, 1, p[2], a); l.r(lado > 0 ? x0 : x0 + ww - 1, yy, 1, 1, p[3], a); if (espinas && y % 7 === 3 && s < 0.85) { const k = (y / 7) % 2 < 1 ? 1 : -1; l.r(k > 0 ? x0 + ww : x0 - 3, yy - 1, 3, 1, p[3], a); l.r(k > 0 ? x0 + ww + 2 : x0 - 3, yy - 2, 1, 1, p[4], a); } }
}
/** Lo que no se mueve solo (cristal, laja, costilla, espina, acero y raíz) se pinta una vez por forma y después se copia: sale del piso y se
 *  vuelve a hundir recortado por su base. Fila por fila en cada cuadro, una nova del último escalón costaba 3 ms. Pocas formas
 *  (4 caras, el alto de a 8 y tres inclinaciones, unas 60 por materia): con más, el caché no daba abasto y se rehacían en plena pelea. */
const FIJO = new Set<Mat>(['hielo', 'piedra', 'hueso', 'sangre', 'acero', 'raiz']), BX = 36, PIE = 5;
const horno = new Map<string, HTMLCanvasElement>();
function molde(b: Br): HTMLCanvasElement {
  const v = b.sem % 4, H = Math.max(12, Math.min(68, rr(b.h / 8) * 8 + 4)), inc = rr(b.inc * 2.6) / 2.6, k = `${b.m}|${v}|${H}|${inc}`; let c = horno.get(k); if (c) return c;
  if (horno.size > 420) { const v0 = horno.keys().next().value as string; horno.delete(v0); }
  c = document.createElement('canvas'); c.width = BX * 2; c.height = H + 12 + PIE; const g = c.getContext('2d')!, x = BX, y = c.height - PIE, p = PAL[b.m], l = lote();
  if (b.m === 'hielo') { punta(x, y, H, 7 + v * 0.5, inc * 0.55, 0, p, 1); punta(x + (v % 2 ? 5 : -5), y + 1, H * 0.52, 5, inc * 0.55 + (v % 2 ? 0.28 : -0.28), 0, p, 1); }
  else if (b.m === 'piedra' && hayRaices()) { const k = v % 2 ? 1 : -1, r = (dx: number, dy: number, q: number, w: number, i: number, s: number) => { const e = lajaRoca(H * q, w, i, s); g.drawImage(e.c, x + dx - e.ox, y + dy - e.oy); }; r(-k * 7, -1, 0.56, 6, inc * 0.9 - k * 0.3, v + 1); r(0, 0, 0.9, 8 + v, inc * 0.8, v); r(k * 8, 2, 0.42, 6, inc * 0.9 + k * 0.4, v + 2); } // (23 dic 2026: roca de verdad, render/raices.ts)
  else if (b.m === 'raiz' && hayRaices()) { const e = raizViva(H, 3.4, inc * 0.8, v, { savia: 0, musgo: 0.8, espinas: 10 }); g.drawImage(e.c, x - e.ox, y - e.oy); }
  else if (b.m === 'hueso' && hayRaices()) { const e = raizViva(H, 3.2, -Math.sign(inc || 1) * 0.7, v, { mad: 'hueso', musgo: 0, espinas: 0 }); g.drawImage(e.c, x - e.ox, y - e.oy); }
  else if (b.m === 'piedra') { const k = v % 2 ? 1 : -1; laja(x - k * 6, y - 1, H * 0.5, 7, inc * 0.9 - k * 0.12, v + 1, p); laja(x, y, H * 0.86, 10 + v, inc * 0.75, v, p); laja(x + k * 7, y + 2, H * 0.36, 7, inc * 0.9 + k * 0.2, v + 2, p); }
  else if (b.m === 'hueso') { punta(x, y, H, 5.5, inc * 0.2, -Math.sign(inc || 1) * 0.55, p, 1); l.r(x - 3, y - 4, 7, 3, p[2], 1); l.r(x - 3, y - 4, 3, 1, p[4], 1); }
  else if (b.m === 'sangre') { punta(x, y, H, 6, inc * 0.5, Math.sign(inc || 1) * 0.35, p, 1); l.r(x - 7, y - 1, 14, 3, p[1], 0.85); l.r(x - 4, y, 6, 1, p[3], 0.8); }
  else if (b.m === 'acero') { for (const [dx, q, i] of [[0, 0.85, 0], [-4, 0.5, -0.45], [4, 0.5, 0.45]]) punta(x + dx, y, H * q, 4, inc * 0.3 + i, 0, p, 1); }
  else { zarcillo(x, y, H, 5, 0.3 * v, v, p, 1, true); l.r(x - 5, y - 1, 10, 2, p[0], 0.8); }
  l.pinta(g); horno.set(k, c); return c;
}
function dibBr(ctx: CanvasRenderingContext2D, b: Br, aP: AP) {
  if (b.t < 0) return; const [x, y] = aP(b.x, b.y), u = b.t / b.d, s0 = Math.min(1, b.t / 0.11), sube = s0 < 1 ? s0 * (2 - s0) * 1.12 : 1 + 0.12 * Math.max(0, 1 - (b.t - 0.11) / 0.08), fin = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1, p = PAL[b.m], l = lote(), a = Math.ceil(Math.min(1, fin * 1.6) * 5) / 5, v = b.sem % 7, H = b.h * sube;
  if (FIJO.has(b.m)) { const c = molde(b), alto = c.height - PIE, f = Math.min(1, sube) * (0.3 + 0.7 * fin), vis = Math.max(1, Math.min(alto, rr(12 + (alto - 12) * f))), bota = sube > 1 ? rr((sube - 1) * 18) : 0, x0 = rr(x) - BX, y0 = rr(y); // (sale recortado por el piso; al llegar da un respingo)
    ctx.globalAlpha = a; ctx.drawImage(c, 0, 0, c.width, vis, x0, y0 - vis - bota, c.width, vis); if (bota) ctx.drawImage(c, 0, alto - bota - 1, c.width, bota + 1, x0, y0 - bota - 1, c.width, bota + 1); ctx.drawImage(c, 0, alto, c.width, PIE, x0, y0, c.width, PIE); ctx.globalAlpha = 1;
    if (b.m === 'hielo' && b.t < 0.3) { l.r(rr(x + b.inc * H * 0.5) - 1, rr(y - H * 0.7), 2, 2, p[4], 0.5 * luz()); l.pinta(ctx, true); } return; }
  switch (b.m) {
    case 'asta': { // una flecha clavada que tiembla: el asta, las dos plumas y la punta en el piso
      const cae = b.t < 0.08 ? (1 - b.t / 0.08) * 34 : 0, tb = Math.sin(b.t * 70) * 2 * Math.max(0, 1 - b.t / 0.35), LL = b.h * 0.92, dx = (v % 2 ? 0.34 : -0.34) + b.inc * 0.3; for (let q = 0; q < LL; q++) { const s = q / LL, xx = rr(x + dx * q + tb * s), yy = rr(y - q - cae); l.r(xx - 1, yy, 4, 1, p[0], a * 0.9); l.r(xx, yy, 2, 1, p[s > 0.72 ? 4 : 2], a); if (s > 0.7) { l.r(xx - 3, yy, 2, 1, p[3], a); l.r(xx + 3, yy, 2, 1, p[4], a); } else l.r(xx, yy, 1, 1, p[3], a); } l.r(rr(x) - 4, rr(y), 8, 1, '#120c08', a * 0.6); l.pinta(ctx); break; }
    case 'sombra': if (llamasListas() && b.sem & 1) { llamaDePie(ctx, 'sombra', x, y + 1, 7 + H * 0.24, b.t, b.sem, Math.min(1, fin * 1.2) * Math.min(1, s0 + 0.2), 1); break; } zarcillo(x, y, H * (0.3 + 0.7 * fin), 6, b.t, b.sem, p, a, false); l.r(rr(x) - 6, rr(y) - 1, 12, 3, p[0], a * 0.8); l.pinta(ctx); break;
    case 'fuego': if (llamasListas()) { llamaDePie(ctx, 'fuego', x + b.inc * 4, y + 1, 7 + H * 0.3, b.t, b.sem, Math.min(1, fin * 1.2) * Math.min(1, s0 + 0.2), 1); break; } { const Hh = H * (0.35 + 0.65 * fin) * (0.86 + 0.14 * Math.sin(b.t * 23 + b.sem)), tic = Math.floor(b.t * 15); for (let q = 0; q < Hh; q += 2) { const s = q / Hh, w = (11 + v * 0.6) * (1 - s ** 1.3) * (0.7 + 0.45 * hsh(q + b.sem, tic)); if (w < 1) break; const cx = x + Math.sin(b.t * 9 + b.sem + q * 0.17) * 3.4 * s + b.inc * q * 0.3, yy = rr(y) - q - 2, w0 = rr(w); l.r(rr(cx - w / 2) - 1, yy, w0 + 2, 2, p[1], a * 0.9); l.r(rr(cx - w * 0.36), yy, Math.max(1, rr(w * 0.72)), 2, p[2], a); if (s < 0.62) l.r(rr(cx - w * 0.22), yy, Math.max(1, rr(w * 0.44)), 2, p[3], a); if (s < 0.3) l.r(rr(cx - w * 0.1), yy, Math.max(1, rr(w * 0.2)), 2, p[4], a); } l.r(rr(x) - 6, rr(y) - 1, 12, 2, p[0], a * 0.7); l.pinta(ctx); break; }
    case 'rayo': { const tic = Math.floor(b.t * 26); if (hsh(tic, b.sem) < 0.18) return; let xx = x, yy = y; const n = 6, dx = b.inc * 1.2; for (let q = 1; q <= n; q++) { const nx = x + dx * (H * q) / n + (hsh(q * 3.1 + tic, b.sem) - 0.5) * 13 * (q < n ? 1 : 0.4), ny = y - (H * q) / n; const st = Math.max(1, rr(Math.abs(ny - yy))); for (let k = 0; k <= st; k++) { const ax = rr(xx + ((nx - xx) * k) / st), ay = rr(yy + ((ny - yy) * k) / st); l.r(ax - 1, ay, 4, 1, p[1], a * 0.75); l.r(ax, ay, 2, 1, q < 3 ? p[4] : p[3], a); } xx = nx; yy = ny; }
      for (let q = 0; q < 3; q++) { const an = hsh(q, b.sem + tic) * 6.283, d = 9 + 6 * hsh(q + 5, tic); for (let k = 0; k < d; k += 2) l.r(rr(x + Math.cos(an) * k + (hsh(k, tic + q) - 0.5) * 3), rr(y + Math.sin(an) * k * 0.5), 2, 1, p[k < d / 2 ? 3 : 2], a * 0.9); } l.pinta(ctx); break; }
    case 'veneno': { for (let q = 0; q < 4; q++) { const f = Math.min(1, b.t * 1.7 + q * 0.12), ph = (b.t * (1.1 + q * 0.23) + hsh(q, b.sem)) % 1, r = rr((2 + hsh(q + 3, b.sem) * 3.4) * Math.min(1, ph * 3) * f), bx = rr(x + (hsh(q, b.sem + 9) - 0.5) * 15 + Math.sin(b.t * 5 + q) * 1.6), yy = rr(y - ph * H * 1.05); if (r < 1) continue; burbujaL(l, bx, yy, ph > 0.88 ? 0 : Math.min(4, r - 1), p[2], p[4], p[0], a); } l.r(rr(x) - 8, rr(y) - 1, 16, 3, p[1], a * 0.85); l.r(rr(x) - 5, rr(y) - 1, 7, 1, p[3], a * 0.8); l.pinta(ctx); break; }
    case 'luz': { const Hh = H * 1.35, w = u < 0.2 ? 5 : 3; for (let q = 0; q < Hh; q += 2) { const s = q / Hh; l.r(rr(x) - (w >> 1) - 1, rr(y) - q - 2, w + 2, 2, p[2], a * (1 - s) * 0.55); l.r(rr(x) - (w >> 1), rr(y) - q - 2, w, 2, p[3], a * (1 - s) * 0.85); l.r(rr(x), rr(y) - q - 2, 1, 2, p[4], a * (1 - s)); } const g = rr(4 + 3 * Math.min(1, b.t / 0.15)); l.r(rr(x) - g, rr(y) - 1, g * 2 + 1, 1, p[4], a); l.r(rr(x) - 1, rr(y) - 1 - (g >> 1), 2, g, p[4], a); l.r(rr(x) - g - 1, rr(y), g * 2 + 3, 1, p[1], a * 0.8); l.pinta(ctx); break; }
  }
}
function dibAro(ctx: CanvasRenderingContext2D, q: Aro, aP: AP) {
  const [x, y] = aP(q.x, q.y), p = PAL[q.m], l = lote(), u = q.t / q.d;
  if (q.tipo === 'onda') { const r = q.r * (1 - (1 - u) ** 2.2), a = Math.ceil((1 - u) * 5) / 5, n = Math.max(20, Math.min(E.tactil ? 40 : 76, rr(r * 26))); for (let i = 0; i < n; i++) { const an = (i / n) * 6.283, k = 1 + (hsh(i, q.sem) - 0.5) * 0.1, xx = rr(x + Math.cos(an) * r * 22.6 * k), yy = rr(y + Math.sin(an) * r * 11.3 * k), g = hsh(i + 40, q.sem) > 0.5 ? 3 : 2; l.r(xx - 1, yy + 1, g + 1, 2, p[0], a * 0.7); l.r(xx, yy, g, 2, p[i % 3 ? 2 : 3], a); if (Math.sin(an) > 0) l.r(xx, yy, g, 1, p[3], a); } l.pinta(ctx); return; }
  // el sello: dos aros rotos que giran al revés y seis marcas de la materia
  const a = Math.ceil(Math.min(1, q.t / 0.15, (q.d - q.t) / 0.4) * 5) / 5, n = E.tactil ? 26 : 44; for (const [k, g, c] of [[1, 1, 3], [0.74, -1.4, 2]] as const) for (let i = 0; i < n; i++) { if ((i + (g > 0 ? 0 : 3)) % 11 > 7) continue; const an = (i / n) * 6.283 + q.t * 0.9 * g, xx = rr(x + Math.cos(an) * q.r * k * 22.6), yy = rr(y + Math.sin(an) * q.r * k * 11.3); l.r(xx, yy + 1, 2, 1, p[0], a * 0.8); l.r(xx, yy, 2, 1, p[c], a); }
  for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.283 + q.t * 0.9, xx = rr(x + Math.cos(an) * q.r * 0.87 * 22.6), yy = rr(y + Math.sin(an) * q.r * 0.87 * 11.3); l.r(xx - 2, yy - 1, 5, 3, p[0], a * 0.8); l.r(xx - 1, yy - 1, 1 + (i % 2) * 2, 1, p[4], a); l.r(xx, yy, 1, 1, p[4], a); l.r(xx - 1 + (i % 3), yy + 1, 1, 1, p[3], a); } l.pinta(ctx);
}
/** La hélice de motas que persigue a lo lanzado: dos en el segundo escalón, tres y más abiertas en el último. */
function dibHelice(ctx: CanvasRenderingContext2D, p: any, q: { es: number; m: Mat; n: number }, aP: AP) {
  const v = Math.hypot(p.vx, p.vy); if (v < 0.5 || p.arco) return; const c = PAL[q.m], l = lote(), z = p.z > 5 ? p.z : 34, n = q.es === 2 ? 3 : 2, r = (q.es === 2 ? 11 : 7) * ES(), entra = Math.min(1, p.t / 0.12), [sx, sy] = [p.vx - p.vy, (p.vx + p.vy) / 2], sl = Math.hypot(sx, sy) || 1, nx = -sy / sl, ny = sx / sl, pasos = q.es === 2 ? 9 : 6;
  for (let i = 0; i < n; i++) for (let k = pasos - 1; k >= 0; k--) { const tt = k * 0.016, [x, y] = aP(p.x - p.vx * tt, p.y - p.vy * tt), f = (p.t - tt) * 19 + (i / n) * 6.283 + q.n, o = Math.sin(f) * r * entra, frente = Math.cos(f) > 0, s = k < 2 ? 3 : k < 5 ? 2 : 1, a = Math.ceil((1 - k / pasos) * (frente ? 1 : 0.55) * 5) / 5, xx = rr(x + nx * o), yy = rr(y - z + ny * o); if (k < 2) l.r(xx - 1, yy - 1, s + 2, s + 2, c[0], a * 0.7); l.r(xx, yy, s, s, c[k === 0 ? 4 : k < 3 ? 3 : 2], a); }
  l.pinta(ctx);
}

/** Las estacas de una trampa armada: tres bajas en el segundo escalón, seis más altas en el último (lo que se mueve solo va con su llama chica). */
const estacas = new WeakMap<object, Br[]>();
function brotesDe(tr: any, q: { es: number; m: Mat; x: number; y: number; sem: number }): Br[] {
  let v = estacas.get(tr); if (v) return v; v = []; const n = q.es === 2 ? 6 : 3, r = q.es === 2 ? 0.92 : 0.72; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.9; v.push({ m: q.m, x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r, t: 0.2, d: 1e9, h: (q.es === 2 ? 20 : 14) * ES(), w: 0, inc: (Math.cos(a) - Math.sin(a)) * 0.45, sem: q.sem + i * 37 }); } estacas.set(tr, v); return v;
}
/** Lo que gira alrededor del héroe mientras le dura la mejora: dos esquirlas de su materia, cuatro en el último escalón. */
function dibEsquirla(ctx: CanvasRenderingContext2D, o: { m: Mat; es: number; b: any; t: number; x: number; y: number }, i: number, n: number, aP: AP) {
  const p = PAL[o.m], l = lote(), an = o.t * 1.7 + (i / n) * 6.283, [x0, y0] = aP(o.x, o.y), k = ES(), a = Math.ceil(Math.min(1, o.t / 0.3, Math.max(0, (o.b.t ?? 9) / 0.6)) * 4) / 4, x = rr(x0 + Math.cos(an) * 25 * k), y = rr(y0 - 30 * k + Math.sin(an) * 9 * k + Math.sin(o.t * 2.6 + i * 2) * 3), alto = o.es === 2 ? 9 : 7;
  for (let q = 0; q < alto; q++) { const w = Math.max(1, 4 - Math.abs(q - alto * 0.38) * 0.8), w0 = rr(w); l.r(x - (w0 >> 1) - 1, y - (alto >> 1) + q, w0 + 2, 1, p[0], a * 0.85); l.r(x - (w0 >> 1), y - (alto >> 1) + q, w0, 1, p[q < alto * 0.4 ? 4 : q < alto * 0.7 ? 3 : 2], a); } for (let q = 1; q < 4; q++) { const b = an - q * 0.13; l.r(rr(x0 + Math.cos(b) * 25 * k), rr(y0 - 30 * k + Math.sin(b) * 9 * k + Math.sin(o.t * 2.6 + i * 2) * 3), 1, 1, p[3], a * (0.7 - q * 0.18)); } l.pinta(ctx);
}

/** Todo en el orden del mundo. */
export function itemsEscalones(ctx: CanvasRenderingContext2D, j: Juego, aP: AP): Item[] {
  const out: Item[] = []; if (!vivo()) return out;
  for (const b of brs) if (b.t >= 0) out.push({ ax: b.x, ay: b.y, prof: b.x + b.y + 0.03, draw: () => dibBr(ctx, b, aP) });
  for (const [tr, q] of trs) if (q.es) for (const b of brotesDe(tr, q)) { if (b.m === 'fuego' || b.m === 'rayo' || b.m === 'veneno' || b.m === 'luz' || b.m === 'sombra') b.t = 0.2 + tr.t; out.push({ ax: b.x, ay: b.y, prof: b.x + b.y + 0.03, draw: () => dibBr(ctx, b, aP) }); }
  if (orbita) { const o = orbita, n = o.es === 2 ? 4 : 2; for (let i = 0; i < n; i++) { const d = Math.sin(o.t * 1.7 + (i / n) * 6.283) > 0 ? 0.35 : -0.35; out.push({ ax: o.x, ay: o.y, prof: o.x + o.y + d, draw: () => dibEsquirla(ctx, o, i, n, aP) }); } }
  for (const a of aros) out.push({ ax: a.x, ay: a.y, prof: -1e6 + a.x + a.y + 0.57, draw: () => dibAro(ctx, a, aP) });
  if (pzs.length) { const cub = new Map<number, Pz[]>(); for (const q of pzs) { const k = Math.floor(q.x + q.y); let v = cub.get(k); if (!v) cub.set(k, (v = [])); v.push(q); }
    for (const [k, v] of cub) out.push({ ax: v[0].x, ay: v[0].y, prof: k + 0.5, draw: () => { const l = lote(); for (const q of v) { const [x0, y0] = aP(q.x, q.y), x = rr(x0), y = rr(y0 - q.z), p = PAL[q.m], a = Math.ceil(Math.min(1, (1 - q.t / q.d) * 2) * 4) / 4; l.r(x - 1, y - 1, q.s + 2, q.s + 1, p[0], a * 0.75); l.r(x, y - 1, q.s, q.s, p[q.c], a); if (q.s > 2) l.r(x, y - 1, 1, 1, p[4], a); } l.pinta(ctx); } }); }
  for (const p of j.proyectiles as any[]) { const q = proys.get(p); if (q?.es) out.push({ ax: p.x, ay: p.y, prof: p.x + p.y + 0.075, draw: () => dibHelice(ctx, p, q, aP) }); }
  return out;
}
/** Su luz (en puntos de pantalla), para luces.ts. */
export function lucesEscalones(aP: AP): { x: number; y: number; h: number; r: number; c: RGB; k: number }[] {
  if (!vivo()) return []; const L0 = 0.45 + 0.55 * nochePfx(); return focos.map((f) => { const [x, y] = aP(f.x, f.y); return { x, y, h: 20, r: f.r, c: f.c, k: f.k * (1 - f.t / f.d) * L0 }; });
}
(window as any).__escalones = { brs, aros, pzs, focos, horno };
((window as any).__limpiadores ??= []).push(() => { brs.length = aros.length = pzs.length = focos.length = 0; ultimo.clear(); buffs.clear(); trs.clear(); orbita = null; });
