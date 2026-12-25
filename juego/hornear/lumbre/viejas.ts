// Los fuegos que ya estaban (24 dic 2026): antorchas, braseros, velas, faroles, calderos, altares. Cada pieza trae su llama armada con conos pegados al dibujo. Acá se mira la
// geometría: qué llama hay, de dónde nace y qué tan grande es, y se arma su gemela `lu_<pieza>` sin la llama y con lo que faltaba: el cuenco con su carbón y sus brasas (los de
// antes eran un plato liso), el pabilo de cada vela y el vidrio ámbar del farol. Los focos salen de la geometría, no de medir el dibujo: cada llama nace de su mecha.
import { REGISTRO, registrar, herramientas, objeto, type Arma, type Pieza, type V3, type ObjetoDef } from '../../../src/engine/gotico/objeto';
import { MATERIALES } from '../../../src/engine/gotico/materiales';
import { KZ, type Escena } from '../../../src/engine/gotico/render';
import { az } from '../../../src/engine/gotico/catalogo/matas';
import { piedra, azarDe, type Foco3 } from './lenas';

type V = V3; const PI2 = Math.PI * 2;
MATERIALES.lu_vidrio = { rampa: ['#1c0d04', '#43200a', '#7a3d10', '#b8651a', '#e8962e', '#ffc864'], ruido: 0.1, escala: 1, emite: true, patron: (p: V) => (Math.abs(((p[2] * 0.5) % 1) - 0.5) - 0.25) * 0.25 - 0.18 } as never;
MATERIALES.lu_vidrio_v = { rampa: ['#041408', '#0a3214', '#145a26', '#2a8a40', '#54b866', '#a0e8a0'], ruido: 0.1, escala: 1, emite: true, patron: () => -0.18 } as never;
MATERIALES.lu_brasa_f = { rampa: ['#03070c', '#071624', '#0c2c48', '#154e7a', '#2c80b4', '#62b8e4', '#b4ecff'], ruido: 0.2, escala: 0.5, emite: true } as never;
MATERIALES.lu_brasa_v = { rampa: ['#030903', '#071b08', '#0d3610', '#17601c', '#349434', '#70c860', '#c0f4a0'], ruido: 0.2, escala: 0.5, emite: true } as never;
MATERIALES.lu_brasa_b = { rampa: ['#0a0907', '#241f16', '#544a34', '#94855e', '#d0c092', '#f4e8c4', '#fffaec'], ruido: 0.2, escala: 0.5, emite: true } as never;
MATERIALES.lu_brasa_m = { rampa: ['#08040c', '#180a28', '#351650', '#5e2a88', '#9450c4', '#c890f0', '#f0d4ff'], ruido: 0.2, escala: 0.5, emite: true } as never;
MATERIALES.lu_vidrio_r = { rampa: ['#160302', '#3a0806', '#6e120c', '#a82414', '#dc4824', '#ff8850'], ruido: 0.1, escala: 1, emite: true, patron: () => -0.18 } as never;
MATERIALES.lu_pabilo = { rampa: ['#050403', '#0d0a08', '#191410', '#2a211a'], ruido: 0.3, escala: 1 } as never;

/** Qué materiales son llama en cada pieza, y con qué fuego arde: los comunes en todas, los propios de un tema solo en las piezas donde son fuego (el mismo material es un rayo de luz en otra). */
const COMUN: Record<string, string> = { fuego: 'fuego', fuego_azul: 'azul', fuego_verde: 'verde', luz_vela: 'vela' };
const PROPIO: [RegExp, Record<string, string>][] = [
  [/^for_(forja|brasero)$/, { fortaleza_fuego: 'blanco' }], [/^cel_(brasero_blanco|candelabro_oro|altar_sed)$/, { cel_luz: 'blanco' }], [/^mon_es_brasero$|^mon_escalera_/, { mon_es_blanco: 'blanco' }], [/^mon_sol_brasero$/, { mon_sol_brasa: 'fuego' }],
  [/^mon_fr_brasero$/, { mon_fr_lava: 'fuego' }], [/^mon_ys_brasero$/, { mon_ys_animas: 'verde' }], [/^abo_farol_rojo$/, { abo_llama: 'rojo' }], [/^ahg_|^acto_hito$/, { ahg_luz: 'vela' }], [/^abi_(altar|farol)$/, { abi_fuego: 'violeta' }]];
const cacheMats = new Map<string, Record<string, string>>();
export const matsLlama = (id: string): Record<string, string> => { let m = cacheMats.get(id); if (!m) { m = { ...COMUN }; for (const [re, q] of PROPIO) if (re.test(id)) Object.assign(m, q); cacheMats.set(id, m); } return m; };
/** Los de vela o farol: si la pieza es un vidrio (caja o cilindro recto) queda el vidrio y adentro va la llama; si es una punta, es la llama de la vela. */
const DE_VELA = new Set(['luz_vela', 'ahg_luz', 'abo_llama']);
export type Tipo = 'llama' | 'vela' | 'vidrio';
export interface Cumulo { t: Tipo; mat: string; x: number; y: number; z: number; z1: number; r: number; n: number; k: number[] }
/** La caja de una pieza en el mundo. */
export function cajaP(p: Pieza): [V, V] {
  const a: V = [1e9, 1e9, 1e9], b: V = [-1e9, -1e9, -1e9], m = (q: V, r = 0) => { for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], q[i] - r); b[i] = Math.max(b[i], q[i] + r); } };
  if (p.k === 'conv') p.pts.forEach((q) => m(q)); else if (p.k === 'cono') { m(p.o, p.r0 * 0.9); m([p.o[0] + p.ez[0] * p.h, p.o[1] + p.ez[1] * p.h, p.o[2] + p.ez[2] * p.h], p.r1 * 0.9); a[2] = Math.max(a[2], Math.min(p.o[2], p.o[2] + p.ez[2] * p.h) - 0.2); }
  else if (p.k === 'elip') { for (const s of [-1, 1]) for (const [e, r] of [[p.ex, p.r[0]], [p.ey, p.r[1]], [p.ez, p.r[2]]] as [V, number][]) m([p.c[0] + e[0] * r * s, p.c[1] + e[1] * r * s, p.c[2] + e[2] * r * s]); }
  else for (const q of p.comps) { if (q.f === 'hueso') { m(q.a, q.r0); m(q.b, q.r1); } else m(q.c, Math.max(...q.r)); } return [a, b];
}
const recta = (p: Pieza) => p.k === 'conv' || (p.k === 'cono' && Math.abs(p.r0 - p.r1) < p.r0 * 0.25);
/** Las llamas de una escena, juntas por la que nace en el mismo sitio (las chispas sueltas no cuentan). */
export function cumulos(ps: Pieza[], ML: Record<string, string>): Cumulo[] {
  const L = ps.map((p, k) => ({ p, k })).filter(({ p }) => !p.resta && ML[p.mat]).map(({ p, k }) => { const [a, b] = cajaP(p); return { k, mat: p.mat, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: a[2], z1: b[2], r: Math.max(b[0] - a[0], b[1] - a[1]) / 2, v: recta(p) && DE_VELA.has(p.mat), c: DE_VELA.has(p.mat) || (ML[p.mat] === 'blanco' && b[2] - a[2] < 6 && b[0] - a[0] < 4) }; }).sort((a, b) => b.r * (b.z1 - b.z) - a.r * (a.z1 - a.z));
  const C: Cumulo[] = []; for (const q of L) { const t: Tipo = q.v ? 'vidrio' : q.c ? 'vela' : 'llama', chica = q.r < 2.3 && q.z1 - q.z > q.r * 2.2, c = C.find((d) => d.t === t && Math.hypot(d.x - q.x, d.y - q.y) < (chica && d.r < 2.3 ? 0.9 : (d.r + q.r) * (t === 'vela' ? 0.75 : 1) + (t === 'llama' ? 1.2 : 0.2)) && q.z < d.z1 + (t === 'llama' ? 6 : 1.2) && q.z1 > d.z - 1.5); if (c) { const pesa = q.r > c.r * 0.35 && q.z < c.z1; if (pesa) { const x0 = Math.min(c.x - c.r, q.x - q.r), x1 = Math.max(c.x + c.r, q.x + q.r), y0 = Math.min(c.y - c.r, q.y - q.r), y1 = Math.max(c.y + c.r, q.y + q.r); c.x = (x0 + x1) / 2; c.y = (y0 + y1) / 2; c.r = Math.max(x1 - x0, y1 - y0) / 2; c.z = Math.min(c.z, q.z); c.z1 = Math.max(c.z1, q.z1); } c.n++; c.k.push(q.k); } else C.push({ t, mat: q.mat, x: q.x, y: q.y, z: q.z, z1: q.z1, r: q.r, n: 1, k: [q.k] }); }
  const F = C.filter((c) => !(c.r > 3 && c.z1 - c.z < c.r * 0.36) && !(c.t === 'vidrio' && c.r > 6) && !(c.t === 'llama' && c.r < 1 && c.z1 - c.z < 2.4 && C.some((d) => d !== c && d.t === 'llama' && d.r > c.r * 2)));
  const toca = (a: Cumulo, b: Cumulo) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(1.6, a.r + 0.6) && b.z < a.z1 && b.z1 > a.z - 1.5, fuera = new Set<Cumulo>();
  for (const a of F) { if (a.t === 'vidrio') { for (const b of F) if (b.t !== 'vidrio' && toca(a, b)) { fuera.add(b); a.k.push(...b.k); } } else if (a.t === 'llama') { const v = F.filter((b) => b.t === 'vela' && toca(a, b)); if (v.length) { for (const b of v) { fuera.add(b); a.k.push(...b.k); a.z = Math.min(a.z, b.z); a.z1 = Math.max(a.z1, b.z1); a.r = Math.max(a.r, b.r); } if (a.r <= 2.4 && a.z1 - a.z < 13) a.t = 'vela'; } else if (a.r <= 1.45 && a.z1 - a.z < 9 && a.mat === 'fuego') a.t = 'vela'; } }
  return F.filter((c) => !fuera.has(c));
}
/** Una llama chica parada en el medio de un plato ancho es un brasero, no una vela. */
const braseros = (C: Cumulo[], ps: Pieza[], ML: Record<string, string>, si = false) => { for (const c of C) if (si && c.t === 'vela') c.t = 'llama'; else if (c.t === 'vela' && c.mat !== 'luz_vela') { const pl = plato(ps, c, ML); if (pl && pl.r > 3.6 && pl.r < 14 && !C.some((d) => d !== c && Math.hypot(d.x - pl.x, d.y - pl.y) < pl.r)) c.t = 'llama'; } return C; };
export const escena0 = (d: ObjetoDef, v: string): Escena => { const e = d.armar(v, 0, herramientas(1)); return Array.isArray(e) ? { piezas: e, sinSombra: d.plano } : { sinSombra: d.plano, ...e }; };
/** Lo que cada pieza cambia a mano: `cama` (radio del carbón, 0 sin cama), `ancho` y `alto` (veces), `baja` (cuánto se hunde la boca), `focos` (enteros, en medidas del armado), `una` (una sola llama), `quita` (piezas que tapan). */
export interface Ajuste { cama?: number; ancho?: number; alto?: number; baja?: number; focos?: Foco3[]; una?: boolean; /** saca también lo plano y encendido */ saca?: boolean; /** es un brasero aunque su llama sea chica */ brasero?: boolean; /** cuáles de los que brillan son fuego (los tronos: las velas y los braseros sí, los ojos y las joyas quedan como están) */ solo?: (c: Cumulo) => boolean; /** el medio del cuenco, si las lenguas y las chispas lo corren (a más de 2 del centro no se encontraba el plato y quedaba liso, sin carbón) */ centro?: [number, number]; /** junta en una sola las llamas que nacen a menos de esto (los braseros de los tronos eran un manojo de conos) */ junta?: number; /** lo que además sale del dibujo (el humo horneado) */ quita?: (p: Pieza, c: [V, V]) => boolean; frente?: ((p: Pieza, c: [V, V]) => boolean) | null; dx?: number; dy?: number; capa?: 1 | 2 }
export const AJUSTE: Record<string, Ajuste> = {
  for_forja: { ancho: 0.78, alto: 0.62, cama: 7, frente: null }, tum_brasero: { frente: null, junta: 6 }, 'cel_brasero_blanco|cuenco': { junta: 14, centro: [0, 0], cama: 12.4 }, mon_sol_brasero: { frente: null, focos: [[0, 0, 60, 27, 42, 1], [5, -5, 60, 14, 25, 1], [-5, 5, 60, 14, 28, 1], [2, 2, 59.5, 12, 18, 1]] }, 'hor_jaula|antorcha': { focos: [[-10.2, 0, 84.4, 6, 15, 1]] },
  cat2_antorcha_pared: { brasero: true, cama: 0, alto: 1.35 }, 'trampa_brasero|volcado': { brasero: true, cama: 0 }, tum_antorcha: { alto: 1.2 }, sel2_calaveras_estacas: { brasero: true },
  'com_santuario_cuernos|activo': { alto: 1.5, ancho: 1.05 }, 'com_santuario_calaveras|activo': { alto: 1.25 },
  // los asientos de los jefes: arden las velas de las gradas y los braseros de los lados, y no los ojos, las joyas ni el sol del respaldo
  cat_trono_angel: { solo: (c) => c.z < 40 }, for2_trono: { solo: (c) => c.z < 40, frente: null }, mis_trono_huesos: { solo: (c) => c.z < 40, frente: null },
  des_trono_sol: { solo: (c) => c.z < 40, junta: 9, ancho: 1.4, alto: 1.15, frente: null }, cel_trono_respaldo: { solo: (c) => c.z < 40, junta: 9, ancho: 1.3, alto: 1.15, frente: null }, hie2_trono: { solo: (c) => c.z < 40, junta: 9, ancho: 1.25, alto: 1.2, frente: null }, sel_cabeza_idolo: { solo: (c) => c.z1 - c.z > 6, junta: 10, frente: null },
  'for2_brasero|colgante': { frente: null, alto: 0.6, ancho: 0.72 }, 'for2_brasero|farol': { frente: null }, 'hie2_brasero|farol': { frente: null, junta: 6 }, mon_ys_brasero: { frente: null },
  // (el crisol del 25 dic: las llamas nacen adentro de la olla cavada y nada les queda delante; la capa de adelante le tapaba la boca con la olla sin cavar. Una sola lengua por llama, que no se le junten)
  'acto_hito|a5_crisol': { frente: null, cama: 0, una: true, ancho: 1.5 },
  // el humo pegado al dibujo: de esas chimeneas ahora sale humo de verdad (render/chimeneas.ts)
  camp_fragua: { quita: (p, c) => p.k === 'elip' && c[0][2] > 88 },
  par_hoguera: { cama: 0 }, inf2_pira: { cama: 0 }, par_circulo: { cama: 0 }, arb_arbol_quemado: { cama: 0 }, hor_pila_cadaveres: { cama: 0 }, casa_torre_guardia: { cama: 0 }, par_torre_vigia: { cama: 6 }, sed_brasa: { cama: 0, ancho: 0.7, alto: 0.7 },
};
/** El plato o la boca donde está la llama: la tapa redonda más ancha que queda a su altura (para vaciarla y llenarla de carbón). */
function plato(ps: Pieza[], c: Cumulo, ML: Record<string, string>): { x: number; y: number; z: number; r: number } | null {
  let m: { x: number; y: number; z: number; r: number } | null = null; for (const p of ps) { if (p.resta || ML[p.mat] || p.k !== 'cono' || Math.abs(p.ez[2]) < 0.95) continue; const s = p.ez[2] > 0 ? 1 : -1, z = p.o[2] + (s > 0 ? p.h : 0), r = s > 0 ? p.r1 : p.r0, x = p.o[0] + (s > 0 ? p.ez[0] * p.h : 0), y = p.o[1] + (s > 0 ? p.ez[1] * p.h : 0); if (r < 2.2 || Math.hypot(x - c.x, y - c.y) > 2 || z < c.z - 4.5 || z > c.z + 5) continue; if (!m || r > m.r + 0.3 || (Math.abs(r - m.r) <= 0.3 && z > m.z)) m = { x, y, z, r }; } return m;
}
const aj = (id: string, v: string): Ajuste => ({ ...AJUSTE[id], ...AJUSTE[id + '|' + v] });
/** Las llamas de una pieza con lo que se le ajustó: las que cuentan y las que se juntan. */
function llamasDe(id: string, v: string, ps: Pieza[], ML: Record<string, string>): Cumulo[] {
  const q = aj(id, v); let C = braseros(cumulos(ps, ML), ps, ML, q.brasero); if (q.solo) C = C.filter(q.solo); const al = (L: Cumulo[]) => { if (q.centro) for (const c of L) if (c.t === 'llama') { c.x = q.centro[0]; c.y = q.centro[1]; } return L; }; if (!q.junta) return al(C); const J: Cumulo[] = [];
  for (const c of [...C].sort((a, b) => b.r * (b.z1 - b.z) - a.r * (a.z1 - a.z))) { const g = J.find((d) => Math.hypot(d.x - c.x, d.y - c.y) < q.junta!); if (!g) { J.push({ ...c, t: 'llama', k: [...c.k] }); continue; } const x0 = Math.min(g.x - g.r, c.x - c.r), x1 = Math.max(g.x + g.r, c.x + c.r), y0 = Math.min(g.y - g.r, c.y - c.r), y1 = Math.max(g.y + g.r, c.y + c.r); g.x = (x0 + x1) / 2; g.y = (y0 + y1) / 2; g.r = Math.max(x1 - x0, y1 - y0) / 2; g.z = Math.min(g.z, c.z); g.z1 = Math.max(g.z1, c.z1); g.n += c.n; g.k.push(...c.k); }
  return al(J);
}

/** El carbón en el cuenco: ceniza, brasa en el medio y pedazos con la punta al rojo que pasan el borde. */
function cama(a: Arma, x: number, y: number, z: number, R: number, mat: string): Pieza[] {
  const br = mat === 'azul' ? 'lu_brasa_f' : mat === 'verde' ? 'lu_brasa_v' : mat === 'blanco' ? 'lu_brasa_b' : mat === 'violeta' ? 'lu_brasa_m' : 'lu_brasa', ve = br === 'lu_brasa' ? 'lu_veta' : br, ps: Pieza[] = [a.elipsoide(x, y, z - 0.4, R * 1.06, R * 1.06, 1.5, { mat: 'lu_carbon' }), a.elipsoide(x, y, z - 0.1, R * 0.72, R * 0.72, 1.8, { mat: br, tono: br === 'lu_brasa' ? 0 : 0.05 })], n = Math.round(6 + R * 3.4);
  for (let i = 0; i < n; i++) { const g = a.r() * PI2, d = Math.sqrt(a.r()) * R * 0.98, w = 0.55 + a.r() * Math.min(1.5, R * 0.24), h = 1.3 * Math.sqrt(Math.max(0, 1 - (d / (R * 1.05)) ** 2)); ps.push(piedra(a, x + Math.cos(g) * d, y + Math.sin(g) * d, w, a.r() < 0.26 && d < R * 0.75 ? ve : 'lu_carbon', z + h - w * 0.4)); } return ps;
}
/** El humo pegado al dibujo sale siempre: el de verdad lo pone el juego. */
export const HUMO = new Set(['ext_humo', 'nie2_humo', 'sub_vapor', 'inf2_humo']);
/** Las que no arden y solo traían humo: van sin él. */
export const SOLO_HUMO: [string, string][] = [['par_molino', 'quemado']];
/** La pieza sin su llama y con su cama. */
export function sinLlama(id: string, v: string, a: Arma, solo = false): { e: Escena; C: Cumulo[] } {
  const d = objeto(id), e = escena0(d, v), ML = matsLlama(id), q = aj(id, v), C = llamasDe(id, v, e.piezas, ML), fuera = new Set<number>(C.flatMap((c) => c.k)); e.piezas.forEach((p, k) => { if (!p.resta && (HUMO.has(p.mat) || q.quita?.(p, cajaP(p)))) fuera.add(k); }); if (q.saca) e.piezas.forEach((p, k) => { if (!p.resta && ML[p.mat]) fuera.add(k); }); if (!q.solo) { const CH = e.piezas.map((p, k) => ({ p, k })).filter(({ p, k }) => !p.resta && ML[p.mat] && !fuera.has(k)); for (const { p, k } of CH) { const [a0, b0] = cajaP(p); if (Math.max(b0[0] - a0[0], b0[1] - a0[1]) < 2.6 && b0[2] - a0[2] < 3.2) fuera.add(k); } } // (las chispas pegadas al dibujo también salen)
  const ps: Pieza[] = []; e.piezas.forEach((p, k) => { if (!fuera.has(k)) { ps.push(p); return; } if (recta(p) && DE_VELA.has(p.mat)) ps.push({ ...p, mat: p.mat === 'abo_llama' ? 'lu_vidrio_r' : 'lu_vidrio' } as Pieza); });
  if (!solo) for (const c of C) { if (c.t === 'llama') { const pl = plato(e.piezas, c, ML), R = q.cama ?? (pl ? pl.r * 0.84 : c.r > 2 ? Math.min(c.r * 0.95, 9) : 0); if (R > 0) { if (pl) ps.push(a.cilindro(pl.x, pl.y, pl.z - 0.2, R * 1.04, 0.5, { mat: 'lu_hollin' })); ps.push(...cama(a, pl?.x ?? c.x, pl?.y ?? c.y, pl ? pl.z + 0.2 : c.z, R, ML[c.mat])); } } else if (c.t === 'vela') ps.push(a.palo([c.x, c.y, c.z - 0.9], [c.x + az(a, 0.2), c.y + az(a, 0.2), c.z + 0.5], 0.32, { mat: 'lu_pabilo' })); }
  return { e: { ...e, piezas: ps }, C };
}
/** Los focos de una pieza, en puntos desde el ancla: [x, y, ancho, alto, capa]. El ancho 0 es una vela. */
export function focosViejos(id: string, v: string): { f: [number, number, number, number, 1 | 2][]; mat: string; tipo: Tipo } | null {
  const e = escena0(objeto(id), v), ML = matsLlama(id), q = aj(id, v), C = llamasDe(id, v, e.piezas, ML); if (!C.length && !q.focos) return null; const P = (x: number, y: number, z: number): [number, number] => [x - y, (x + y) / 2 - z * KZ], f: [number, number, number, number, 1 | 2][] = [], capa = q.capa ?? 1;
  if (q.focos) for (const [x, y, z, w, h, c] of q.focos) { const [X, Y] = P(x, y, z); f.push([Math.round(X), Math.round(Y), w, h, c]); }
  else for (const c of C) { const pl = c.t === 'llama' ? plato(e.piezas, c, ML) : null, [X, Y] = P(pl?.x ?? c.x, pl?.y ?? c.y, (pl ? pl.z + 0.8 : c.z) - (q.baja ?? 0)), H = (c.z1 - (pl ? Math.max(c.z, pl.z) : c.z)) * KZ; if (c.t !== 'llama') { f.push([Math.round(X + (q.dx ?? 0)), Math.round(Y + (q.dy ?? 0)), 0, Math.max(3, Math.min(7, Math.round(H * 0.9))), capa]); continue; }
    const W = Math.max(4, (pl ? Math.max(c.r * 2.2, pl.r * 1.62) : c.r * 2.5) * (q.ancho ?? 1)), h = Math.max(7, W * 1.25, Math.min(58, H * 1.08)) * (q.alto ?? 1), X0 = Math.round(X + (q.dx ?? 0)), Y0 = Math.round(Y + (q.dy ?? 0) - 1); f.push([X0, Y0, Math.round(W), Math.round(h), capa]);
    if (W >= 11 && !q.una) { f.push([X0 + Math.round(W * 0.32), Y0 + 1, Math.round(W * 0.56), Math.round(h * 0.6), capa], [X0 - Math.round(W * 0.34), Y0 + 1, Math.round(W * 0.56), Math.round(h * 0.68), capa]); if (W >= 16) f.push([X0 + 1, Y0 + 3, Math.round(W * 0.5), Math.round(h * 0.4), capa]); } }
  const m = C.length ? [...C].sort((a, b) => b.r - a.r)[0] : null; return { f, mat: m ? ML[m.mat] : 'fuego', tipo: C.some((c) => c.t === 'llama') || q.focos ? 'llama' : C.some((c) => c.t === 'vidrio') ? 'vidrio' : 'vela' };
}
/** Lo que queda delante de la llama: los barrotes de la jaula que dan a la cámara, la tapa y la campana que tiene encima. */
export function frenteDe(id: string, v: string, ps: Pieza[], C: Cumulo[]): Pieza[] {
  const q = aj(id, v); if (q.frente) return ps.filter((p) => !p.resta && q.frente!(p, cajaP(p))); if (q.frente === null) return [];
  const L = C.filter((c) => c.t === 'llama' && c.r > 1.2); if (!L.length) return []; return ps.filter((p) => { if (p.resta || p.mat === 'lu_hollin') return false; const [a, b] = cajaP(p), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = (b[0] - a[0] + b[1] - a[1]) / 2; return L.some((c) => { if (b[2] < c.z + 3 || Math.abs(mx - my - (c.x - c.y)) > c.r * 1.6 + w / 2 + 1) return false; const d = mx + my - (c.x + c.y); return (d > Math.max(1.6, c.r * 0.6) && a[2] < c.z1 + 14) || (a[2] > c.z + 5 && a[2] < c.z1 + 18 && Math.abs(d) < 3); }); });
}
/** Las variantes que llevan capa de adelante. */
export const CON_FRENTE = new Map<string, string[]>();
/** Registra `lu_<id>` (y `lu_<id>_d`, lo que queda delante de la llama, si la pieza lo dice). */
export function registrarVieja(id: string) {
  const o = objeto(id), base = { nombre: [o.nombre[0], o.nombre[1]] as [string, string], tema: 'lumbre' as never, variantes: [...o.variantes], huella: o.huella, huellaPor: o.huellaPor, bloquea: o.bloquea, plano: o.plano };
  const gasta = (a: Arma, v: string) => { for (let k = 0; k < azarDe(id + v); k++) a.r(); };
  registrar({ id: 'lu_' + id, ...base, armar: (v, _f, a) => { gasta(a, v); return sinLlama(id, v, a).e; } });
  const hay = o.variantes.filter((v) => { try { const e = escena0(o, v); return frenteDe(id, v, e.piezas.filter((p) => !matsLlama(id)[p.mat]), llamasDe(id, v, e.piezas, matsLlama(id))).length > 0; } catch { return false; } }); if (hay.length) CON_FRENTE.set(id, hay);
  if (hay.length) registrar({ id: 'lu_' + id + '_d', ...base, bloquea: false, armar: (v, _f, a) => { const { e, C } = sinLlama(id, v, a, true), ps = frenteDe(id, v, e.piezas, C); return { ...e, piezas: ps.length ? ps : [a.esfera(0, 0, -900, 0.01, { mat: 'lu_carbon' })], sinSombra: true }; } });
}
/** Todas las piezas del catálogo con alguna llama en su geometría (sin las armas, los maniquíes ni lo que no es fuego de verdad). */
export function conLlama(): [string, string][] {
  const L: [string, string][] = []; for (const d of REGISTRO) { if (/_sin_llama$|^lu_|^arma?_|^maniqui|^cine_|^com_(cofre|oro|portal)|^inf2_(columna_fuego|geiser)/.test(d.id) || (d.tema as string) === 'personajes' || (d.tema as string) === 'monstruos' || (d.tema as string) === 'armas') continue; for (const v of d.variantes) { try { const ML = matsLlama(d.id); if (escena0(d, v).piezas.some((p) => !p.resta && ML[p.mat])) L.push([d.id, v]); } catch { /* pieza que no arma suelta */ } } } return L;
}
