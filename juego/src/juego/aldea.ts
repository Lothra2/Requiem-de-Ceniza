// Las aldeas vivas (24 dic 2026, Rick: "los NPCs de las aldeas, flojos, quiero que tengan más vida que sean más dinámicos, no así de sosos. Esto le da vida a las aldeas").
// Encima del pueblo vivo (pueblo_vivo.ts, los que tienen nombre y su oficio) vive la gente sin nombre: la viuda que reza, el leñador que trae la leña y aviva el fuego, el viejo
// que cuenta, los niños que se persiguen, el guardia que hace la ronda, el herido y quien lo cura, el que cava; y los animales. Cada uno hace un PLAN de pasos (ir, hacer algo un
// rato mirando adonde toca, esperar) que su papel arma de nuevo cada vez: nunca es el mismo bucle. Al entrar se buscan los sitios de cada papel en el mapa de verdad (el fuego y su
// ronda, la pila de leña, el pozo, las cruces, las cajas, los puestos) y lo que falta se pone (una fosa, un jergón, un tocón), lejos del baúl, de la piedra de viaje, de las
// salidas y de los que venden. Miran pasar al héroe, se apartan, lo saludan, comentan cómo llega, conversan entre ellos (se oye al pasar) y se asustan. Nadie sin nombre se
// puede elegir con el clic: el clic siempre es de quien tiene algo que decir. Nada se guarda. `__aldeaVieja` apaga todo.
import { ALDEAS, COMUN, CRUCE, type Vecino, type Bicho, type Txt, type Charla } from '../datos/aldeas';
import { NPCS } from '../datos/npcs';
import { pasable, buscarCamino, type Zona, type ObjZ } from '../mundo/zona';
import { MISIONES } from '../mundo/actos';
import { marcaNpc } from './historia';
import { girarHacia, dirDe, DIR_VEC, sonarEn, thorDe, nuevaEnt, type Juego, type Npc, type Ent } from './mundo';
import type { Dir } from '../../../src/engine/gotico/figura';
import { cuadrosMonstruo, objetoMeta } from '../motor/assets';
import { adelantar } from '../audio/banco';
import { vivo as heroeSucio } from './heroe_vivo';
import { puebloQuieto, fijosPueblo, seTapan, FPS_OFICIO, type Caja } from './pueblo_vivo';
import { andarA, encararA, para, pasoLibre, enPaso, olvida, descarta, pensarRutas, llevaPaso, cuerpoDePies, pasoViejo, plantado, cercaDe, bultos, GIRO, type Andante } from './pasos';

const G = globalThis as any, R = Math.random, entre = (a: number, b: number) => a + R() * (b - a), uno = <T>(l: T[]): T => l[Math.floor(R() * l.length) % l.length];
export const aldeaVieja = () => puebloQuieto() || !!G.__aldeaVieja;

// ------------------------------------------------------------------ lo que hay
interface Paso {
  q: 'ir' | 'haz'; x?: number; y?: number; corre?: boolean; vel?: number;
  acc?: string; dir?: Dir; mira?: [number, number] | 'heroe' | Ent; s?: number;
  /** Cambia de cuerpo al empezar (con la carga o sin ella). */
  sp?: string;
  al?: () => void; fin?: () => void; di?: Txt; listo?: boolean;
  /** Se deja interrumpir para mirar al héroe. */
  firme?: boolean;
  /** Cuántas veces ya probó llegar y había alguien parado ahí. */
  prueba?: number;
}
type Rol = string;
interface Estado {
  rol: Rol; def: Vecino | null; bicho: Bicho | null; plan: Paso[]; t: number; ruta: [number, number][] | null; ri: number; intento: number; trab: number; ux: number; uy: number; tp: number;
  lento: number; casa: [number, number]; sitio: Sitio | null; miro: number; dijo: number; saludo: number; aparta: number; charla: boolean; acum: number; dato: any; suena: number; escon: boolean;
}
export interface Vec extends Npc { vecino: true; vivo: { sprite: string; accVis: string; tOficio: number }; a: Estado; pz?: Andante['pz'] }
export interface Globo { e: Ent; txt: string; t: number; T: number; alto: number; fuerte: boolean; /** dónde le tocó (lo recuerda el dibujo) */ sitio?: [number, number] }
export interface Bola { x: number; y: number; z: number; vx: number; vy: number; vz: number; a: Ent | null; t: number }
interface Sitio { x: number; y: number; dir: Dir; de?: number; /** de quién es (el asiento de un sentado, del que toca el tambor, de los que beben) */ suyo?: string }
interface Plano {
  fuego: { x: number; y: number; o: ObjZ; r: number } | null; anillo: Sitio[]; rezos: Sitio[]; pila: Sitio | null; pozo: Sitio | null; barril: Sitio | null; carga: Sitio | null; bulto: Sitio | null; cama: Sitio | null; junto: Sitio | null;
  fosa: Sitio | null; campo: [number, number, number]; ronda: Sitio[]; dados: Sitio[]; puesto: Sitio | null; echado: Sitio | null; alLado: Sitio | null; taller: Sitio[]; corte: Sitio | null; soga: Sitio | null; orilla: Sitio[]; filas: Sitio[]; aparte: Sitio | null;
  corral: [number, number][]; aves: [number, number][]; perro: Sitio | null; centro: [number, number]; salida: [number, number];
}
interface CharlaViva { c: Charla; a: Vec | Npc; b: Vec | Npc; i: number; t: number; T: number; fase: 'va' | 'habla' | 'fin'; tope: number; quien: number }
interface Ninos { L: Vec[]; fase: string; t: number; T: number; pilla: number; toca: number }
export interface Aldeana {
  zona: string; acto: number; gente: Vec[]; plano: Plano; globos: Globo[]; bolas: Bola[]; t: number; caminos: number; ninos: Ninos | null;
  prox: number; proxCharla: number; viva: CharlaViva | null; dichas: number[]; sangre: number; ctx: { murio: boolean; jefe: boolean; mision: string | null; vistos: Set<string> }; rayo: boolean; fueraPnj: Set<Npc>; dadosT: { t: number; a: number; b: number } | null;
}
const de = (j: Juego): Aldeana | null => ((j as any).aldea as Aldeana | undefined) ?? null;
const VACIO: Ent[] = [];
/** La gente sin nombre y los animales del pueblo donde se está (los pinta escena.ts con los demás cuerpos). */
export const vecinosDe = (j: Juego): Ent[] => { const A = de(j); return A && A.zona === j.zona?.id ? (A.gente as unknown as Ent[]) : VACIO; };
export const aldeaDe = (j: Juego): Aldeana | null => { const A = de(j); return A && A.zona === j.zona?.id ? A : null; };

// ------------------------------------------------------------------ buscar los sitios
const PERSONA: Caja = [-19, -78, 19, 5];
const MOLESTA = /decal|charco|planta|flores|sendero|escalon|alfombra|sangre|mancha|huella|toldo|pasto|juncos|helecho|brezo|hongos/;
/** Lo que sabe del pueblo quien busca sitio: qué está tomado, qué tapa y qué no se puede tapar. */
class Busca {
  z: Zona; tom: [number, number, number][] = []; altos: { x0: number; y0: number; x1: number; y1: number; p: number }[] = []; fijos: { x: number; y: number; c: Caja }[]; memo = new Map<number, boolean>();
  constructor(j: Juego) {
    const z = this.z = j.zona; this.fijos = fijosPueblo(z);
    for (const o of z.objetos) { if (MOLESTA.test(o.id)) continue; const f = objetoMeta(o.id, o.v ?? '')?.f?.[0]; if (!f || f.h < 40) continue; const sx = (o.cx - o.cy) * 16, sy = (o.cx + o.cy + 1) * 8; this.altos.push({ x0: sx - f.ax, y0: sy - f.ay, x1: sx - f.ax + f.w, y1: sy - f.ay + f.h, p: o.cx + o.cy + (o.hw + o.hh) / 2 }); }
    for (const n of j.npcs) { this.tom.push([n.x, n.y, 2]); this.fijos.push({ x: n.x, y: n.y, c: [-20, -80, 20, 6] }); const ru = (n as any).vivo?.ruta as [number, number][] | undefined; if (ru) for (const [x, y] of ru) this.tom.push([x, y, 1.6]); }
    for (const e of Object.values(z.entradas)) this.tom.push([e[0] + 0.5, e[1] + 0.5, 2.4]);
    for (const s of z.salidas) this.tom.push([s.cx + 0.5, s.cy + 0.5, 4]);
    for (const m of z.marcas) if (m.tipo === 'viaje' || m.tipo === 'baul') this.tom.push([m.cx + 0.5, m.cy + 0.5, 3]);
  }
  /** Lo tapa algo alto de delante: la mitad del cuerpo queda detrás del dibujo de una pieza más cercana a la cámara. */
  tapado(x: number, y: number) {
    const k = Math.floor(y * 2) * 4096 + Math.floor(x * 2), m = this.memo.get(k); if (m !== undefined) return m; const px = (x - y) * 16, py = (x + y) * 8, p = x + y; let r = false;
    for (const a of this.altos) { if (a.p <= p + 0.2 || a.x1 < px - 12 || a.x0 > px + 12 || a.y1 < py - 60 || a.y0 > py) continue; const ix = Math.min(a.x1, px + 13) - Math.max(a.x0, px - 13), iy = Math.min(a.y1, py) - Math.max(a.y0, py - 62); if (ix * iy > 26 * 62 * 0.4) { r = true; break; } }
    this.memo.set(k, r); return r;
  }
  /** ¿Se puede parar alguien ahí? `r` anillos libres, `vec` cuántas de las 8 de al lado (si no hay anillo), `sep` lejos de los demás sitios. */
  ok(x: number, y: number, r = 1, sep = 1.3, vec = 5) {
    const z = this.z, cx = Math.floor(x), cy = Math.floor(y); if (!pasable(z, cx, cy)) return false;
    if (r > 0) { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (!pasable(z, cx + a, cy + b)) return false; } else { let k = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && pasable(z, cx + a, cy + b)) k++; if (k < vec) return false; }
    for (const [a, b, q] of this.tom) if (Math.hypot(a - x, b - y) < Math.max(sep, q)) return false;
    for (const f of this.fijos) if (seTapan(PERSONA, x, y, f.c, f.x, f.y, 0)) return false;
    return !this.tapado(x, y);
  }
  /** La celda buena más cercana a (cx, cy), entre r0 y r1. */
  cerca(cx: number, cy: number, r0: number, r1: number, r = 1, sep = 1.3, filtro?: (x: number, y: number) => boolean): [number, number] | null {
    let mejor: [number, number] | null = null, md = 1e9; const R1 = Math.ceil(r1);
    for (let b = -R1; b <= R1; b++) for (let a = -R1; a <= R1; a++) { const d = Math.hypot(a, b); if (d < r0 || d > r1 || d >= md) continue; const x = Math.floor(cx) + a + 0.5, y = Math.floor(cy) + b + 0.5; if (filtro && !filtro(x, y)) continue; if (!this.ok(x, y, r, sep)) continue; md = d; mejor = [x, y]; }
    return mejor;
  }
  toma(x: number, y: number, r = 1.3) { this.tom.push([x, y, r]); }
  /** Detrás de una pieza, mirándola de frente a la cámara (uno de los rumbos horneados). */
  junto(o: { cx: number; cy: number; hw: number; hh: number }, extra = 0.75, dirs: Dir[] = ['s', 'se', 'so']): Sitio | null {
    const x = o.cx + (o.hw % 2 ? 0.5 : 0.5), y = o.cy + 0.5;
    for (const d of dirs) { const [vx, vy] = DIR_VEC[d], L = Math.abs(vx) > 0.01 && Math.abs(vy) > 0.01 ? Math.min(o.hw / 2 / Math.abs(vx), o.hh / 2 / Math.abs(vy)) : Math.abs(vx) > 0.01 ? o.hw / 2 : o.hh / 2, r = L + extra, sx = x - vx * r, sy = y - vy * r; if (this.ok(sx, sy, 0, 1.1, 4)) return { x: sx, y: sy, dir: d }; }
    return null;
  }
  /** Un rectángulo libre de w x h (con un anillo alrededor), lo más cerca de (cx, cy) entre r0 y r1. Devuelve la celda de en medio. */
  hueco(cx: number, cy: number, r0: number, r1: number, w: number, h: number, filtro?: (x: number, y: number) => boolean): [number, number] | null {
    const z = this.z; let mejor: [number, number] | null = null, md = 1e9; const R1 = Math.ceil(r1);
    for (let b = -R1; b <= R1; b++) for (let a = -R1; a <= R1; a++) { const d = Math.hypot(a, b); if (d < r0 || d > r1 || d >= md) continue; const X = Math.floor(cx) + a, Y = Math.floor(cy) + b; if (filtro && !filtro(X, Y)) continue; const x0 = Math.round(X - (w - 1) / 2), y0 = Math.round(Y - (h - 1) / 2); let ok = true;
      for (let q = y0 - 1; q <= y0 + h && ok; q++) for (let p = x0 - 1; p <= x0 + w; p++) if (!pasable(z, p, q)) { ok = false; break; } if (!ok) continue; const rr = Math.max(w, h) / 2;
      for (const [p, q, s] of this.tom) if (Math.hypot(p - X - 0.5, q - Y - 0.5) < rr + Math.max(1, s * 0.8)) { ok = false; break; } if (!ok || this.tapado(X + 0.5, Y + 0.5)) continue; if (this.fijos.some((f) => seTapan([-w * 16, -46, w * 16, 14], X + 0.5, Y + 0.5, f.c, f.x, f.y, 0))) continue; md = d; mejor = [X, Y]; }
    return mejor;
  }
}
/** Pone una pieza del pueblo (capa 'aldea'). `bloquea`: solo lo que nadie debe pisar, y siempre con su anillo libre (lo buscó `hueco`). */
function pon(z: Zona, id: string, v: string, cx: number, cy: number, hw: number, hh: number, bloquea = false): ObjZ | null {
  if (!objetoMeta(id, v)) return null; const o = { id, v, cx, cy, hw, hh, bloquea, capa: 'aldea' } as ObjZ; z.objetos.push(o);
  if (bloquea) { const x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2); for (let b = y0; b < y0 + hh; b++) for (let a = x0; a < x0 + hw; a++) z.bloq[b * z.W + a] = 1; } return o;
}
const cerquita = (z: Zona, C: [number, number], re: RegExp, max: number) => z.objetos.filter((o) => re.test(o.id + '|' + (o.v ?? '')) && Math.hypot(o.cx - C[0], o.cy - C[1]) < max).sort((a, b) => Math.hypot(a.cx - C[0], a.cy - C[1]) - Math.hypot(b.cx - C[0], b.cy - C[1]));
const DE_DIR: [Dir, number][] = [['s', 0], ['se', 1], ['so', 1], ['e', 2], ['o', 2]];

/** Las personas que el mapa pedía y nunca se dibujaron (`per_*` y `mon_*_quieto`: 13 a 23 por pueblo) dejaban su celda ocupada: un muro que no se ve. Se liberan. */
function liberarInvisibles(z: Zona): [number, number][] {
  const sale: [number, number][] = [];
  for (const o of z.objetos) { if (!/^(per_|mon_\w+_quieto$)/.test(o.id) || !o.bloquea || objetoMeta(o.id, o.v ?? '')) continue; o.bloquea = false; const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    for (let b = y0; b < y0 + o.hh; b++) for (let a = x0; a < x0 + o.hw; a++) { const k = b * z.W + a; if (z.bloq[k] === 1 && !z.objetos.some((q) => q !== o && q.bloquea && Math.abs(a - q.cx + 0.01) <= q.hw / 2 && Math.abs(b - q.cy + 0.01) <= q.hh / 2)) z.bloq[k] = 0; } sale.push([o.cx, o.cy]); }
  return sale;
}

function armarPlano(j: Juego, acto: number): Plano {
  const z = j.zona, B = new Busca(j), E = z.entradas, C = (E.centro ?? Object.values(E)[0] ?? [z.W / 2, z.H / 2]) as [number, number], S = z.salidas[0] ? [z.salidas[0].cx, z.salidas[0].cy] as [number, number] : C, roles = new Set(ALDEAS[acto].gente.map((g) => g.rol));
  const P: Plano = { fuego: null, anillo: [], rezos: [], pila: null, pozo: null, barril: null, carga: null, bulto: null, cama: null, junto: null, fosa: null, campo: [C[0], C[1], 3], ronda: [], dados: [], puesto: null, echado: null, alLado: null, taller: [], corte: null, soga: null, orilla: [], filas: [], aparte: null, corral: [], aves: [], perro: null, centro: C, salida: S };
  // 1) el fuego de todos: el del pueblo o, si no hay ninguno cerca, uno nuevo
  const ronda = (o: ObjZ) => { const fx = o.cx + 0.5, fy = o.cy + 0.5, L: Sitio[] = []; for (const [r, k] of [[Math.max(o.hw, o.hh) / 2 + 1.35, 0], [Math.max(o.hw, o.hh) / 2 + 2.7, 1]] as const) for (const [d, pr] of DE_DIR) { const [vx, vy] = DIR_VEC[d], g = k ? 0.42 : 0, ax = vx * Math.cos(g) - vy * Math.sin(g), ay = vx * Math.sin(g) + vy * Math.cos(g), x = fx - ax * r, y = fy - ay * r; if (B.ok(x, y, 0, 0.9, 5) && !L.some((q) => Math.hypot(q.x - x, q.y - y) < 1.15)) L.push({ x, y, dir: d, de: pr + k * 3 }); } return { fx, fy, L }; };
  for (const o of cerquita(z, C, /^(camp_fogata|pue_fogata)\|(grande|chica|brasas)|^camp_asador|^cel_brasero_blanco\|(cuenco|tripode)|^for2_caldero_aceite\|hirviendo|^for_brasero\|cuenco/, 17)) { const q = ronda(o); if (q.L.length >= 4 && (!P.fuego || q.L.length > P.anillo.length + 2)) { P.fuego = { x: q.fx, y: q.fy, o, r: Math.max(o.hw, o.hh) / 2 }; P.anillo = q.L; if (/fogata/.test(o.id)) break; } }
  if (!P.fuego || P.anillo.length < 4) { const h = B.hueco(C[0], C[1], 3, 13, 6, 6); if (h) { const o = acto === 7 ? pon(z, 'cel_brasero_blanco', 'cuenco', h[0], h[1], 2, 2, true) : pon(z, 'camp_fogata', 'grande', h[0], h[1], 2, 2, true); if (o) { const q = ronda(o); P.fuego = { x: q.fx, y: q.fy, o, r: 1 }; P.anillo = q.L; } } }
  P.anillo.sort((a, b) => (a.de ?? 0) - (b.de ?? 0)); if (P.fuego) B.toma(P.fuego.x, P.fuego.y, P.fuego.r + 1.2); for (const s of P.anillo) B.toma(s.x, s.y, 1);
  const F: [number, number] = P.fuego ? [P.fuego.x, P.fuego.y] : C, lejosDe = (x: number, y: number) => (px: number, py: number) => Math.hypot(px - x, py - y);
  const tomar = (s: Sitio | null, r = 1.4) => { if (s) B.toma(s.x, s.y, r); return s; };
  // 2) lo de cada papel, en el orden en que más cuesta conseguir sitio
  if (roles.has('cava')) { const lib = (x: number, y: number) => Math.hypot(x - S[0], y - S[1]) > 12, h = B.hueco(C[0], C[1], 10, 24, 5, 6, (x, y) => lib(x, y) && noTapa(j, x - 1.65, y + 0.5, 72)) ?? B.hueco(C[0], C[1], 10, 24, 5, 6, lib); if (h) { pon(z, 'cem_fosa_abierta', 'vacia', h[0], h[1], 3, 5, true); const s = { x: h[0] + 0.5 - 2.15, y: h[1] + 0.5, dir: 'se' as Dir }; P.fosa = pasable(z, s.x, s.y) ? s : { x: h[0] + 0.5, y: h[1] + 0.5 - 3.1, dir: 'so' as Dir }; B.toma(h[0] + 0.5, h[1] + 0.5, 3.4); tomar(P.fosa);
    const v = B.hueco(h[0] + 5, h[1], 0, 5, 2, 4); if (v) { pon(z, 'cem_tumba_tierra', 'fresca', v[0], v[1], 2, 4); pon(z, 'cem2_cruz_madera', 'con_rosario', v[0], v[1] - 2, 1, 2); B.toma(v[0] + 0.5, v[1] + 0.5, 2); const r = { x: v[0] + 0.5 - 1.6, y: v[1] + 0.8, dir: 'se' as Dir }; if (pasable(z, r.x, r.y)) { P.rezos.push(r); B.toma(r.x, r.y); } } } }
  if (roles.has('herido')) { const h = B.hueco(F[0], F[1], 5, 15, 5, 4); if (h) { pon(z, 'mue_jergon_y', 'revuelto', h[0], h[1], 1, 2); z.bloq[h[1] * z.W + h[0]] = 1; P.cama = { x: h[0] + 0.5, y: h[1] + 0.5, dir: 'so' }; P.junto = { x: h[0] + 0.5 - 1.25, y: h[1] + 0.2, dir: 'se' }; B.toma(h[0] + 0.5, h[1] + 0.5, 2.2); pon(z, 'cem_velas', 'tres', h[0] + 1, h[1] - 1, 1, 1); } }
  if (roles.has('echado' as any) || ALDEAS[acto].bichos.some((b) => b.que === 'echado')) { const h = B.hueco(F[0], F[1], 7, 18, 5, 5); if (h) { P.echado = { x: h[0] + 0.5, y: h[1] + 0.5, dir: 'so' }; for (const [a, b] of [[0, 0], [0, 1], [0, -1]]) z.bloq[(h[1] + b) * z.W + h[0] + a] = 1; P.alLado = { x: h[0] + 0.5 - 1.7, y: h[1] + 0.5, dir: 'se' }; B.toma(h[0] + 0.5, h[1] + 0.5, 2.6); } }
  if (roles.has('dados')) { const h = B.hueco(F[0], F[1], 4, 15, 4, 4); if (h) { pon(z, 'mue_alfombra', 'raida', h[0], h[1], 3, 2); const x = h[0] + 0.5, y = h[1] + 0.5; P.dados = [{ x: x - 1.05, y: y + 1.05, dir: 'e' }, { x: x + 1.05, y: y - 1.05, dir: 'o' }]; B.toma(x, y, 2.4); } }
  if (roles.has('lena') || roles.has('hacha')) { for (const o of cerquita(z, F, /^camp_lena/, 30)) { const d = Math.hypot(o.cx - F[0], o.cy - F[1]); if (d < 7) continue; const s = B.junto(o); if (s) { P.pila = tomar(s); break; } } if (!P.pila) { const h = B.hueco(F[0], F[1], 8, 20, 3, 3); if (h) { const o = pon(z, 'camp_lena', 'pila', h[0], h[1], 2, 2, true); if (o) P.pila = tomar(B.junto(o)); } } }
  if (roles.has('hacha')) { const c0 = P.pila ?? { x: F[0], y: F[1] }, h = B.hueco(c0.x, c0.y, 2, 14, 3, 3); if (h) { pon(z, 'arb_tocon', 'fresco', h[0], h[1], 1, 1, true); P.corte = { x: h[0] + 0.5 - 1.35, y: h[1] + 0.5, dir: 'se' }; B.toma(h[0] + 0.5, h[1] + 0.5, 1.8); tomar(P.corte); } }
  if (roles.has('agua')) { for (const o of cerquita(z, F, /pozo|fuente|aljibe/, 36)) { const s = B.junto(o, 0.8); if (s) { P.pozo = tomar(s); break; } } if (!P.pozo) { const h = B.hueco(F[0], F[1], 10, 22, 3, 3); if (h) { const o = pon(z, 'par_pozo', 'piedra', h[0], h[1], 2, 2, true); if (o) P.pozo = tomar(B.junto(o)); } }
    const h = B.hueco(F[0], F[1], 4, 12, 3, 3, (x, y) => !P.pozo || Math.hypot(x - P.pozo.x, y - P.pozo.y) > 7); if (h) { const o = pon(z, 'clo_barril', 'rebosando', h[0], h[1], 1, 1, true); if (o) P.barril = tomar(B.junto(o)); } }
  if (roles.has('carga')) { const L = cerquita(z, F, /cajas|carro_mano|barca|_bote|sacos|barril/, 34), lej = L.filter((o) => Math.hypot(o.cx - F[0], o.cy - F[1]) > 11); for (const o of lej) { const s = B.junto(o); if (s) { P.carga = tomar(s); break; } } const h = B.hueco(F[0], F[1], 4, 11, 3, 3); if (h) { const o = pon(z, 'camp_cajas', 'pila', h[0], h[1], 2, 2, true) ?? pon(z, 'camp_cajas_g', 'sola', h[0], h[1], 2, 2, true); if (o) P.bulto = tomar(B.junto(o)); } if (!P.carga) { const q = B.cerca(F[0], F[1], 12, 24); if (q) P.carga = tomar({ x: q[0], y: q[1], dir: 's' }); } }
  if (roles.has('mercader')) { for (const o of cerquita(z, F, /^des_puesto|^des2_tienda|puesto|carpa/, 32)) { const q = B.cerca(o.cx + 0.5, o.cy + o.hh / 2 + 1.2, 0, 3.5, 1, 1.3, (x, y) => x + y > o.cx + o.cy + o.hh / 2); if (q) { P.puesto = tomar({ x: q[0], y: q[1], dir: 'so' }); break; } } if (!P.puesto) { const q = B.cerca(F[0], F[1], 4, 14); if (q) P.puesto = tomar({ x: q[0], y: q[1], dir: 'so' }); } }
  if (roles.has('taller')) { const q = B.cerca(F[0], F[1], 4.5, 15, 1, 1.8); if (q) { P.taller.push({ x: q[0], y: q[1], dir: uno(['s', 'so', 'se'] as Dir[]) }); B.toma(q[0], q[1], 1.8); } }
  if (roles.has('hala')) { for (const o of cerquita(z, F, /ancla|_bote|barca|casco_pueblo/, 36)) { const x = o.cx + 0.5, y = o.cy + 0.5; for (const d of ['e', 'o', 'se', 'so', 's'] as Dir[]) { const [vx, vy] = DIR_VEC[d], r = Math.max(o.hw, o.hh) / 2 + 2.1, sx = x - vx * r, sy = y - vy * r; if (B.ok(sx, sy, 0, 1.3, 7)) { P.soga = tomar({ x: sx, y: sy, dir: d }); break; } } if (P.soga) break; } if (!P.soga) { const q = B.cerca(F[0], F[1], 7, 18); if (q) P.soga = tomar({ x: q[0], y: q[1], dir: 'e' }); } }
  if (roles.has('espera')) for (const d of ['so', 'se', 'o'] as Dir[]) { const [vx, vy] = DIR_VEC[d]; for (const r of [17, 13, 21, 9]) { const q = B.cerca(F[0] + vx * r, F[1] + vy * r, 0, 4, 1, 2, (x, y) => Math.hypot(x - S[0], y - S[1]) > 9); if (q) { P.orilla.push({ x: q[0], y: q[1], dir: d }); B.toma(q[0], q[1], 2); break; } } }
  if (roles.has('peregrino') || roles.has('peregrina')) { const dx = S[0] - C[0], dy = S[1] - C[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, d = (['se', 's', 'so', 'e', 'o'] as Dir[]).sort((a, b) => (DIR_VEC[b][0] * ux + DIR_VEC[b][1] * uy) - (DIR_VEC[a][0] * ux + DIR_VEC[a][1] * uy))[0], [vx, vy] = DIR_VEC[d];
    for (const [lat, r] of [[2.6, 12], [-2.8, 13.5], [4.6, 10], [-4.9, 11], [0.2, 16]]) { const q = B.cerca(S[0] - ux * r - uy * lat, S[1] - uy * r + ux * lat, 0, 4, 1, 1.9, (x, y) => pasable(z, x + vx * 4, y + vy * 4) && pasable(z, x + vx * 2, y + vy * 2)); if (q) { P.filas.push({ x: q[0], y: q[1], dir: d }); B.toma(q[0], q[1], 1.9); } } }
  if (roles.has('marcada')) { const q = B.cerca(F[0], F[1], 7, 16, 1, 2.4); if (q) { P.aparte = { x: q[0], y: q[1], dir: 'so' }; B.toma(q[0], q[1], 2); } }
  if (roles.has('reza') || acto === 7 || acto === 1) { for (const o of cerquita(z, F, /^cem2?_(cruz|tumba|velas|lapida)|^ahg_cruz|santuario|_altar|suplica/, 26)) { if (P.rezos.length >= 3) break; if ((o as any).capa === 'aldea') continue; const s = B.junto(o); if (s) P.rezos.push(tomar(s)!); } if (P.rezos.length < 2) { const h = B.hueco(F[0], F[1], 6, 16, 3, 3); if (h) { const o = pon(z, 'cem_velas', 'muchas', h[0], h[1], 1, 1); pon(z, 'cem2_cruz_madera', 'con_casco', h[0] + 1, h[1] + 1, 1, 2); if (o) { const s = { x: h[0] + 0.5 - 1, y: h[1] + 0.5 - 0.6, dir: 'se' as Dir }; P.rezos.push(s); B.toma(s.x, s.y); } } } }
  if (roles.has('guardia')) { const as = Math.atan2(S[1] - C[1], S[0] - C[0]), n = 5; for (let i = 0; i < n; i++) { const a = as + (i / n) * Math.PI * 2, r = i ? 17 : Math.max(8, Math.hypot(S[0] - C[0], S[1] - C[1]) - 6); const q = B.cerca(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0, 6, 1, 1.6); if (q) { const d = dirDe(Math.cos(a), Math.sin(a)); P.ronda.push({ x: q[0], y: q[1], dir: (['se', 's', 'so'] as Dir[]).includes(d) ? d : uno(['se', 's', 'so'] as Dir[]) }); B.toma(q[0], q[1], 1.2); } } }
  // 3) el claro de los niños, el corral y donde bajan los pájaros
  { const N = 18, W = N * 2 + 1, bien = new Uint8Array(W * W), X0 = Math.floor(C[0]) - N, Y0 = Math.floor(C[1]) - N; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const X = X0 + x + 0.5, Y = Y0 + y + 0.5; bien[y * W + x] = pasable(z, X, Y) && noTapa(j, X, Y) && !B.tom.some(([p, q, t]) => t > 0.9 && Math.hypot(p - X, q - Y) < Math.min(1.5, t)) ? 1 : 0; }
    let m = -1; for (let b = 3; b < W - 3; b++) for (let a = 3; a < W - 3; a++) { if (!bien[b * W + a]) continue; const d = Math.hypot(a - N, b - N); if (d < 3) continue; let k = 0, r1 = 0; for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const l = Math.hypot(p, q); if (l > 3.4) continue; if (bien[(b + q) * W + a + p]) { k++; if (l < 2.3) r1++; } } const v = k + r1 - d * 0.55; if (v > m) { m = v; P.campo = [X0 + a + 0.5, Y0 + b + 0.5, k > 30 ? 3.3 : k > 20 ? 2.6 : 2]; } } }
  const esq = (r0: number, r1: number, n: number, sep: number) => { const L: [number, number][] = []; for (let i = 0; i < 40 && L.length < n; i++) { const a = (i * 2.4 + z.semilla * 0.37) % (Math.PI * 2), r = r0 + ((i * 0.618) % 1) * (r1 - r0), q = B.cerca(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 0, 2.5, 1, 1.2); if (q && L.every((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) > sep)) L.push(q); } return L; };
  P.corral = esq(6, 15, 2, 7); P.aves = esq(7, 19, 3, 8);
  { const f = P.fuego; if (f) for (const [a, b] of [[1.6, 0.9], [0.9, 1.7], [2, 0], [0, 2.1], [2.4, 1.6]]) { const x = f.x + a + (f.r - 1), y = f.y + b + (f.r - 1); if (B.ok(x, y, 0, 0.8, 6)) { P.perro = { x, y, dir: uno(['se', 'so', 's'] as Dir[]) }; break; } } if (!P.perro) { const q = B.cerca(F[0], F[1], 2, 9); if (q) P.perro = { x: q[0], y: q[1], dir: 'so' }; } }
  void lejosDe; return P;
}

// ------------------------------------------------------------------ al entrar
const visita = { m: -1, j: -1, c: 0 };
/** Al entrar al pueblo, con los que tienen nombre ya en su sitio. */
export function prepararAldea(j: Juego) {
  (j as any).aldea = null; const z = j.zona, h = j.heroe, hoja = h.d.hoja, jefes = hoja?.m?.[2] ?? 0, cai = hoja?.c?.[hoja.c.length - 1]?.t ?? 0;
  if (z.tipo !== 'pueblo' || aldeaVieja() || !ALDEAS[z.acto]) return; void adelantar('aldea');
  const Z = z as any; if (!Z.aldeaLibre) Z.aldeaLibre = liberarInvisibles(z); const P: Plano = (Z.aldeaPlano ??= armarPlano(j, z.acto));
  const mis = MISIONES.find((m) => (h.d.misiones[m.id] ?? 0) === 2 && j.npcs.some((n) => n.npc === m.da));
  const A: Aldeana = { zona: z.id, acto: z.acto, gente: [], plano: P, globos: [], bolas: [], t: 0, caminos: 1, ninos: null, prox: 3 + R() * 2, proxCharla: 9 + R() * 5, viva: null, dichas: [], sangre: heroeSucio.manchas.length, rayo: false, fueraPnj: new Set(), dadosT: null,
    ctx: { murio: cai > 0 && Date.now() - cai < 90000 && cai !== visita.c, jefe: visita.j >= 0 && jefes > visita.j, mision: mis?.da ?? null, vistos: new Set() } };
  visita.j = jefes; visita.c = cai;
  const nace = (id: string, rol: Rol, x: number, y: number, dir: Dir, def: Vecino | null, bicho: Bicho | null): Vec => {
    const v = { ...(nuevaEnt({ tipo: 'npc', x, y, dir, vida: 1, vidaMax: 1, radio: bicho ? 0.25 : 0.4 }) as Ent), tipo: 'npc', npc: id, hablando: false, vecino: true, vivo: { sprite: id, accVis: 'quieto', tOficio: R() * 3 } } as unknown as Vec;
    v.t = R() * 5; v.a = { rol, def, bicho, plan: [], t: 0, ruta: null, ri: 0, intento: 0, trab: 0, ux: x, uy: y, tp: 0, lento: 0, casa: [x, y], sitio: null, miro: -99, dijo: -99, saludo: -99, aparta: 0, charla: false, acum: 0, dato: {}, suena: 0, escon: false }; A.gente.push(v); return v;
  };
  const usados = new Map<string, number>(), libreAnillo = P.anillo.slice(), toma = (dirs?: Dir[]) => { const i = libreAnillo.findIndex((s) => !dirs || dirs.includes(s.dir)); return i < 0 ? null : libreAnillo.splice(i, 1)[0]; }; for (const s of P.anillo) s.suyo = undefined;
  for (const g of ALDEAS[z.acto].gente) {
    const k = usados.get(g.rol) ?? 0; usados.set(g.rol, k + 1); let s: Sitio | null = null;
    switch (g.rol) {
      case 'sentado': case 'tambor': s = toma(['s', 'se', 'so']); break;
      case 'bebe': s = toma(k ? undefined : ['s', 'e', 'se']) ?? toma(); break;
      case 'reza': s = P.rezos[k % Math.max(1, P.rezos.length)] ?? null; break; case 'cava': s = P.fosa; break; case 'herido': s = P.cama; break; case 'cura': s = P.junto; break; case 'dados': s = P.dados[k] ?? null; break;
      case 'lena': s = P.pila; break; case 'hacha': s = P.corte ?? P.pila; break; case 'agua': s = P.pozo; break; case 'carga': s = k ? P.bulto : P.carga; break; case 'mercader': s = P.puesto; break; case 'camellero': s = P.alLado; break; case 'taller': s = P.taller[k] ?? null; break;
      case 'hala': s = P.soga; break; case 'espera': s = P.orilla[0] ?? null; break; case 'peregrino': case 'peregrina': s = P.filas[(usados.get('_filas') ?? 0)] ?? null; usados.set('_filas', (usados.get('_filas') ?? 0) + 1); break; case 'marcada': s = P.aparte; break;
      case 'guardia': s = P.ronda[(k * 2) % Math.max(1, P.ronda.length)] ?? null; break; case 'nino': s = { x: P.campo[0] + (k ? 1.4 : -0.6), y: P.campo[1] + (k ? 0.4 : -0.5), dir: 's' }; break;
      default: break;
    }
    if (!s && (g.rol === 'herido' || g.rol === 'dados')) continue; // (sin su jergón o sin su alfombra no hay escena)
    s ??= toma() ?? P.ronda[k] ?? { x: P.campo[0], y: P.campo[1], dir: 's' };
    if (P.anillo.includes(s) && /sentado|tambor|bebe/.test(g.rol)) s.suyo = g.id; const v = nace(g.id, g.rol, s.x, s.y, s.dir, g, null); v.a.sitio = s; v.a.dato.k = k; if (g.rol === 'nino') (A.ninos ??= { L: [], fase: 'pilla', t: 0, T: 14, pilla: 0, toca: 0 }).L.push(v);
  }
  // los animales
  let iav = 0, ico = 0; for (const b of ALDEAS[z.acto].bichos) for (let i = 0; i < (b.n ?? 1); i++) {
    let s: [number, number] | null = null; let dir: Dir = uno(['s', 'so', 'se', 'e', 'o'] as Dir[]);
    if (b.que === 'echado') { if (!P.echado) continue; s = [P.echado.x, P.echado.y]; dir = P.echado.dir; } else if (b.que === 'perro') { if (!P.perro) continue; s = [P.perro.x + i * 1.5, P.perro.y + i * 0.6]; dir = P.perro.dir; } else if (b.que === 'ave') { const q = P.aves[0]; if (!q) continue; const a = (iav++) * 2.1; s = [q[0] + Math.cos(a) * (0.6 + iav * 0.28), q[1] + Math.sin(a) * (0.6 + iav * 0.28)]; }
    else { const q = P.corral[b.que === 'gallina' ? 0 : P.corral.length - 1]; if (!q) continue; const a = (ico++) * 1.9; s = [q[0] + Math.cos(a) * 1.5, q[1] + Math.sin(a) * 1.5]; }
    if (!pasable(z, s[0], s[1]) && b.que !== 'echado') s = b.que === 'ave' ? P.aves[0] : P.corral[0] ?? [P.campo[0], P.campo[1]]; const v = nace(b.id, b.que, s[0], s[1], dir, null, b); v.a.casa = b.que === 'gallina' || b.que === 'pasta' || b.que === 'gato' ? (P.corral[b.que === 'gallina' ? 0 : P.corral.length - 1] ?? s) : s; if (b.que === 'ave') { v.a.casa = P.aves[0]; v.a.dato = { ox: s[0] - P.aves[0][0], oy: s[1] - P.aves[0][1], sitio: 0, k: iav }; }
  }
  (j as any).aldea = A;
}

// ------------------------------------------------------------------ moverse y hacer
/** Anda con el motor de pasos (juego/pasos.ts): nadie lo empuja, y a mitad de un paso no se le cambia la pose. */
const conPasos = (v: { vivo: { sprite: string } }) => !pasoViejo() && !!cuerpoDePies(v.vivo.sprite);
const poner = (v: Vec, acc: string) => { if (enPaso(v) && !pasoViejo()) return; if (v.vivo.accVis !== acc) { v.vivo.accVis = acc; v.vivo.tOficio = 0; v.a.dato.kv = -1; } };
const cuerpo = (v: Vec, sp: string) => { v.npc = sp; v.vivo.sprite = sp; };
const RUEDA: Dir[] = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
/** Los rumbos en que está horneada una acción de ese cuerpo; el más parecido al que se pide (o null si no la tiene). */
const RUMBOS: Dir[] = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'], memoR = new Map<string, Dir[]>();
function rumbosDe(sp: string, acc: string): Dir[] { const k = sp + '/' + acc; let l = memoR.get(k); if (!l) { l = RUMBOS.filter((d) => cuadrosMonstruo(sp, acc, d).length); if (l.length) memoR.set(k, l); } return l; }
function rumboPara(sp: string, acc: string, d: Dir): Dir | null { const l = rumbosDe(sp, acc); if (!l.length) return null; if (l.includes(d)) return d; const [x, y] = DIR_VEC[d]; let m = l[0], k = -9; for (const q of l) { const c = DIR_VEC[q][0] * x + DIR_VEC[q][1] * y; if (c > k) { k = c; m = q; } } return m; }
const tiene = (sp: string, acc: string) => rumbosDe(sp, acc).length > 0;
const largo = (sp: string, acc: string) => { const d = rumbosDe(sp, acc)[0]; return d ? cuadrosMonstruo(sp, acc, d).length / (FPS_OFICIO[acc] ?? 7) : 1; };

/** Los demás cuerpos de los que hay que apartarse al andar. */
let cercanos: { x: number; y: number; r: number; e: Ent }[] = [];
function juntar(j: Juego, A: Aldeana) { cercanos = []; const h = j.heroe; cercanos.push({ x: h.x, y: h.y, r: 0.55, e: h }); for (const n of j.npcs) cercanos.push({ x: n.x, y: n.y, r: 0.45, e: n }); for (const v of A.gente) if (!v.a.bicho || v.a.bicho.que === 'echado') cercanos.push({ x: v.x, y: v.y, r: v.a.bicho ? 1 : 0.42, e: v }); const t = thorDe(j); if (t) cercanos.push({ x: t.x, y: t.y, r: 0.6, e: t });
  if (!pasoViejo()) bultos.L = cercanos.map((o) => { let vx = 0, vy = 0; if ((o.e as Andante).pz) [vx, vy] = llevaPaso(o.e as Andante); else { const u = o.e as any, dx = o.x - (u.antX ?? o.x), dy = o.y - (u.antY ?? o.y), T = Math.max(1e-3, A.t - (u.antT ?? A.t)); if (Math.hypot(dx, dy) < 1.5 && T < 0.2) { vx = dx / T; vy = dy / T; } u.antX = o.x; u.antY = o.y; u.antT = A.t; if (Math.hypot(vx, vy) < 0.2) vx = vy = 0; } return { x: o.x, y: o.y, r: o.r, e: o.e, vx, vy }; });
}
/** Alguien le tapa el paso: un punto al costado, libre, para darle la vuelta. */
function rodeo(j: Juego, A: Aldeana, v: Vec, ux: number, uy: number): [number, number] | null { void A; for (const [lado, ad] of [[1.05, 0.7], [-1.05, 0.7], [1.3, 0], [-1.3, 0], [1.2, -0.8], [-1.2, -0.8]]) { const x = v.x - uy * lado + ux * ad, y = v.y + ux * lado + uy * ad; if (!pasable(j.zona, x, y) || !pasable(j.zona, (x + v.x) / 2, (y + v.y) / 2)) continue; if (cercanos.some((o) => o.e !== v && Math.hypot(o.x - x, o.y - y) < o.r + 0.35)) continue; return [x, y]; } return null; }
/** Un paso por la ruta hacia (x, y). true cuando llegó (o cuando no hay manera). */
function andar(j: Juego, A: Aldeana, v: Vec, x: number, y: number, vel: number, corre: boolean, dt: number): boolean {
  if (!conPasos(v)) return andarViejo(j, A, v, x, y, vel, corre, dt);
  const a = v.a; a.ruta = null; const chico = !!a.bicho, r = andarA(j.zona, v, x, y, { corre, ritmo: chico ? 1 : Math.max(0.6, Math.min(1.35, vel / (corre ? 3.4 : 1.15))), cerca: chico ? 0.4 : a.rol === 'nino' && corre ? 0.3 : 0 }, dt); return r !== 0;
}
/** El andar de antes (`__pasoAldeaViejo`): en línea recta, empujado, con el dibujo atrás. */
function andarViejo(j: Juego, A: Aldeana, v: Vec, x: number, y: number, vel: number, corre: boolean, dt: number): boolean {
  const a = v.a, z = j.zona;
  if (Math.hypot(x - v.x, y - v.y) < 0.06) { a.ruta = null; return true; }
  if (!a.ruta) { if (A.caminos <= 0) { poner(v, 'quieto'); return false; } A.caminos--; const c = buscarCamino(z, v.x, v.y, x, y, 4500) as any; if (!c || c.parcial) { a.ruta = null; return true; } a.ruta = c; a.ri = 0; a.ux = v.x; a.uy = v.y; a.tp = 0; a.trab = 0; }
  const r = a.ruta!, fin = a.ri >= r.length - 1, [tx, ty] = r[a.ri], dx = tx - v.x, dy = ty - v.y, l = Math.hypot(dx, dy) || 1e-6; let ux = dx / l, uy = dy / l, k = 1;
  for (const o of cercanos) { if (o.e === v) continue; const ox = o.x - v.x, oy = o.y - v.y, d = Math.hypot(ox, oy), tope = o.r + (a.bicho ? 0.3 : 0.62); if (d > tope || d < 1e-3) continue; const ad = (ox * ux + oy * uy) / d; if (ad < -0.2) continue; const f = (tope - d) / tope; ux += (-uy * 1.5 * f) - (ox / d) * f * 0.7; uy += (ux * 1.5 * f) - (oy / d) * f * 0.7; if (ad > 0.5 && d < o.r + 0.32) k = Math.min(k, 0.35); if (!a.bicho && d < o.r + 0.1) { const c = (ux * ox + uy * oy) / d; if (c > 0) { ux -= (ox / d) * c * 1.15; uy -= (oy / d) * c * 1.15; } } }
  const lu = Math.hypot(ux, uy) || 1; if (lu < 0.25) k *= lu * 4; ux /= lu; uy /= lu; const paso = Math.min(l, vel * k * dt); let nx = v.x + ux * paso, ny = v.y + uy * paso;
  if (!pasable(z, nx, ny)) { if (pasable(z, nx, v.y)) ny = v.y; else if (pasable(z, v.x, ny)) nx = v.x; else { nx = v.x + (dx / l) * paso; ny = v.y + (dy / l) * paso; if (!pasable(z, nx, ny)) { nx = v.x; ny = v.y; } } }
  const me = Math.hypot(nx - v.x, ny - v.y); v.x = nx; v.y = ny; v.recorrido = (v.recorrido ?? 0) + me; if (me > 1e-5) (v as any).rumbo = Math.atan2(uy, ux); if (l > 0.05) { const q = dirDe(ux, uy); if (q !== v.dir) girarHacia(v, ux, uy, dt, corre ? 0.05 : 0.09); }
  a.lento = me < vel * dt * 0.3 ? a.lento + dt : 0; poner(v, a.lento > 0.25 ? 'quieto' : corre && tiene(v.vivo.sprite, 'correr') ? 'correr' : 'caminar');
  a.tp += dt; if (a.tp > 0.6) { if (Math.hypot(v.x - a.ux, v.y - a.uy) < vel * 0.12) { a.trab++; const [lx, ly] = r[r.length - 1]; if (Math.hypot(lx - v.x, ly - v.y) < 1.1) { a.ruta = null; a.trab = 0; a.intento = 0; return true; } if (a.bicho && a.trab >= 2) { a.ruta = null; a.trab = 0; return true; } if (a.trab >= 2 && a.intento < 3) { a.trab = 0; a.intento++; const w = rodeo(j, A, v, dx / l, dy / l); if (w) { a.ruta = [w, ...(a.ruta as [number, number][]).slice(Math.min(r.length - 1, a.ri + 1))]; a.ri = 0; a.ux = v.x; a.uy = v.y; a.tp = 0; return false; } } else if (a.trab >= 3) { a.ruta = null; a.trab = 0; a.intento = 0; return true; } } else a.trab = 0; a.ux = v.x; a.uy = v.y; a.tp = 0; }
  if (l - paso < (fin ? 0.03 : 0.3)) { a.ri++; if (a.ri >= r.length) { a.ruta = null; a.intento = 0; return true; } } return false;
}
/** Se da vuelta de a un rumbo hasta `d` (true si ya mira para ahí). */
function encarar(v: Vec, d: Dir, dt: number) { if (conPasos(v)) return encararA(v, d, dt); if (v.dir === d) return true; const [x, y] = DIR_VEC[d]; girarHacia(v, x, y, dt, 0.08); if (v.dir !== d && (v as any).giroT <= 0) v.dir = d; return v.dir === d; }
const hacia = (v: Ent, m: [number, number] | 'heroe' | Ent | undefined, j: Juego): Dir | null => { if (!m) return null; const q = plantado(v as any), [x, y] = m === 'heroe' ? [j.heroe.x, j.heroe.y] : Array.isArray(m) ? m : [plantado(m as any).x, plantado(m as any).y]; const l = Math.hypot(x - q.x, y - q.y), [ux, uy] = DIR_VEC[v.dir]; return l < 0.05 ? null : !Array.isArray(m) && !enPaso(v as any) && (ux * (x - q.x) + uy * (y - q.y)) / l > 0.86 ? v.dir : dirDe(x - q.x, y - q.y); };

/** Dos parados en el mismo sitio: el que está más lejos de lo suyo da un paso al costado (sin dejar lo que estaba haciendo). */
function aUnLado(j: Juego, A: Aldeana, v: Vec): boolean {
  const a = v.a, propio = (q: Vec) => (q.a.sitio ? Math.hypot(q.a.sitio.x - q.x, q.a.sitio.y - q.y) : 9) - (FIJO.has(q.a.rol) ? 0.01 : 0); let o: { x: number; y: number } | null = null, base = 1;
  for (const q of A.gente) if (q !== v && !q.a.bicho && Math.hypot(q.x - v.x, q.y - v.y) < 0.5 && !/caminar|correr/.test(q.vivo.accVis)) { const b = propio(v) - propio(q); if (b > 0.02 || (b > -0.02 && v.id > q.id)) { o = q; break; } } if (!o) for (const n of j.npcs) if (Math.hypot(n.x - v.x, n.y - v.y) < 0.9) { o = n; base = 1.65; break; } const alto = a.rol === 'nino' ? 52 : 70, tapo = !o && !(a.sitio && Math.hypot(a.sitio.x - v.x, a.sitio.y - v.y) < 0.3) && !noTapa(j, v.x, v.y, alto); if (!o && !tapo) return false; o ??= v;
  let m: { x: number; y: number } | null = null, md = 9; for (let i = 0; i < (tapo || base > 1 ? 36 : 12); i++) { const g = (i / 12) * 6.283, l = base * (i % 2 ? 1 : 1.35) + Math.floor(i / 12) * 0.9, x = o.x + Math.cos(g) * l, y = o.y + Math.sin(g) * l; if (!pasable(j.zona, x, y) || !pasable(j.zona, x + 0.25, y) || !pasable(j.zona, x, y + 0.25) || !noTapa(j, x, y, alto)) continue; if (A.gente.some((q) => q !== v && !q.a.bicho && Math.hypot(q.x - x, q.y - y) < 0.7)) continue; const d = Math.hypot(x - v.x, y - v.y); if (d < md) { md = d; m = { x, y }; } }
  if (!m) return false; const p = a.plan[0]; if (p?.q === 'haz' && p.s) { p.s = Math.max(0.8, p.s - a.t); p.listo = false; p.al = undefined; p.di = undefined; } a.plan.unshift(ir(m, { vel: 0.9 })); a.ruta = null; return true;
}
function mover(j: Juego, A: Aldeana, v: Vec, dt: number) {
  const a = v.a; v.t += dt; v.vivo.tOficio += dt; if (a.charla) return;
  let p = a.plan[0]; if (!p) { a.plan = planDe(j, A, v); p = a.plan[0]; if (!p) { poner(v, 'quieto'); return; } }
  if (!p.listo) { p.listo = true; a.t = 0; a.ruta = null; if (p.sp) cuerpo(v, p.sp); p.al?.(); if (p.di && cercaHeroe(j, v, 9) && A.globos.length < 2) decir(j, A, v, p.di); if (p.q === 'haz' && p.acc && p.acc !== 'quieto' && p.s) { const L = largo(v.vivo.sprite, p.acc); p.s = Math.max(1, Math.round(p.s / L)) * L; } }
  if (p.q === 'ir') { if (andar(j, A, v, p.x!, p.y!, (p.vel ?? (p.corre ? 3.5 : 1.15)), !!p.corre, dt)) {
      poner(v, 'quieto'); const falta = Math.hypot(p.x! - v.x, p.y! - v.y);
      // no llegó (hay alguien parado ahí): espera un poco mirando y prueba otra vez, y si no, hace otra cosa (con la carga encima la deja donde está)
      if (falta > 0.4 && !a.bicho && a.rol !== 'nino') { p.prueba = (p.prueba ?? 0) + 1; if (p.prueba < 4) { a.plan.unshift(haz('quieto', 1 + R() * 1.6, { mira: [p.x!, p.y!] })); return; } if (!/_c$/.test(v.npc) && !p.fin) { a.plan = [haz('quieto', 0.6 + R())]; return; } }
      a.plan.shift(); p.fin?.();
    } return; }
  const acc = p.acc ?? 'quieto', d0 = hacia(v, p.mira, j) ?? p.dir ?? v.dir, d = acc === 'quieto' ? d0 : rumboPara(v.vivo.sprite, acc, d0);
  if (!d) { a.plan.shift(); p.fin?.(); return; }
  if (!encarar(v, d, dt)) { poner(v, 'quieto'); return; }
  if (!a.bicho && !p.firme && A.t > (a.dato.lado ?? 0)) { a.dato.lado = A.t + 0.6 + R() * 0.3; if (aUnLado(j, A, v)) return; }
  poner(v, acc); a.t += dt; hechos(j, A, v, acc, dt); if (a.t >= (p.s ?? 2)) { a.plan.shift(); p.fin?.(); }
}
const cercaHeroe = (j: Juego, v: Ent, r: number) => Math.hypot(v.x - j.heroe.x, v.y - j.heroe.y) < r;
/** Lo que pasa en el cuadro justo de cada cosa: la tierra que vuela, el hachazo, el parche del tambor, los dados. */
function hechos(j: Juego, A: Aldeana, v: Vec, acc: string, dt: number) {
  const a = v.a, fs = FPS_OFICIO[acc] ?? 7, N = Math.round(largo(v.vivo.sprite, acc) * fs), k = Math.floor(v.vivo.tOficio * fs) % Math.max(1, N); if (k === a.dato.kv) return; a.dato.kv = k; const [vx, vy] = DIR_VEC[v.dir], cerca = cercaHeroe(j, v, 20);
  if (!cerca) return; void dt;
  switch (acc) {
    case 'of_cava': if (k === 2) sonarEn(j, 's_piedritas', v.x, v.y, 0.34, 0.8 + R() * 0.15); if (k === 8) for (let i = 0; i < 9; i++) polvo(j, v.x + vx * 0.7 + (vy || 0.2) * 0.9, v.y + vy * 0.7 - (vx || 0.2) * 0.9, 16, uno(['#3a2c1e', '#4e3b28', '#2a1f15']), 1 + R(), 0.5 + R() * 0.3, vy * 1.6 * R(), -vx * 1.6 * R(), 30 + R() * 40); break;
    case 'of_hacha': if (k === 2) { sonarEn(j, 's_madera', v.x, v.y, 0.4, 1.25 + R() * 0.2); for (let i = 0; i < 8; i++) polvo(j, v.x + vx * 1.2, v.y + vy * 1.2, 12, uno(['#a68a66', '#8b6e4d', '#c4a57c']), 1 + R(), 0.45, (R() - 0.5) * 3.4, (R() - 0.5) * 3.4, 60 + R() * 70); } break;
    case 'of_tambor': if (k === 0 || k === 4 || k === 8 || k === 10) sonarEn(j, 's_tambor', v.x, v.y, k === 0 || k === 8 ? 0.42 : 0.26, k === 0 || k === 8 ? 1 : 1.22); break;
    case 'of_patea': if (k % 4 === 1) { for (let i = 0; i < 3; i++) polvo(j, v.x, v.y, 1, '#c8d2da', 1, 0.4, (R() - 0.5) * 1.6, (R() - 0.5) * 1.6, 22); } break;
    case 'of_dados': if (k === 7) { A.dadosT = { t: 0, a: 1 + Math.floor(R() * 6), b: 1 + Math.floor(R() * 6) }; sonarEn(j, 'click', v.x, v.y, 0.3, 0.8); setTimeout(() => { if (aldeaDe(j) === A) sonarEn(j, 'click', v.x, v.y, 0.2, 1.05); }, 130); } break;
    case 'of_hala': if (k === 3) sonarEn(j, 's_madera', v.x + vx * 2, v.y + vy * 2, 0.2, 0.6); break;
    case 'of_venda': if (k === 4 && R() < 0.12) sonarEn(j, 'v_murmullo', v.x, v.y, 0.18, a.def?.voz ? Math.min(1.35, a.def.voz) : 1); break;
    case 'of_rezo': case 'of_postra': if (k === 1 && A.t > a.suena) { a.suena = A.t + 9 + R() * 8; if (cercaHeroe(j, v, 8)) sonarEn(j, 'v_rezo', v.x, v.y, 0.2, Math.min(1.35, a.def?.voz ?? 1)); } break;
    case 'of_queja': if (k === 2) { if (R() < 0.5) sonarEn(j, 'a_tos', v.x, v.y, 0.3, 0.92 + R() * 0.1); else sonarEn(j, 'v_hombre_dolor', v.x, v.y, 0.16, 0.86); } break;
    case 'of_rie': if (k === 2 && R() < 0.6) sonarEn(j, 'a_risa', v.x, v.y, 0.3, Math.max(0.78, Math.min(1.2, (a.def?.voz ?? 1) * 0.92))); break;
    case 'of_ladra': if (k === 1 || k === Math.floor(N / 2) + 1) sonarEn(j, 'a_ladra', v.x, v.y, 0.5, (/husky/.test(v.npc) ? 0.88 : 1.02) + R() * 0.08); break;
    case 'of_duerme': if (k === 1 && A.t > a.suena && cercaHeroe(j, v, 5)) { a.suena = A.t + 3.4; sonarEn(j, 'v_ronquido', v.x, v.y, 0.1, 1.5); } break;
    default: break;
  }
}
function polvo(j: Juego, x: number, y: number, z: number, color: string, tam: number, dur: number, vx: number, vy: number, vz: number, tipo: any = 'ceniza', grav = 240) { if (j.particulas.length < 700) j.particulas.push({ x, y, z, vx, vy, vz, t: 0, dur, color, tam, tipo, grav }); }
/** La leña que cae al fuego: chispas que suben, el crujido y la llama que se aviva. */
function avivar(j: Juego, A: Aldeana) { const f = A.plano.fuego; if (!f) return; (f.o as any).aviva = j.t; G.__avivarFuego?.(f.o); if (!cercaHeroe(j, { x: f.x, y: f.y } as Ent, 20)) return; sonarEn(j, 's_madera', f.x, f.y, 0.42, 0.85); sonarEn(j, 'antorcha_cae', f.x, f.y, 0.3, 0.9); for (let i = 0; i < 26; i++) { const a = R() * 6.3, q = R() * 1.1; polvo(j, f.x + Math.cos(a) * q * 0.4, f.y + Math.sin(a) * q * 0.4, 8 + R() * 8, R() < 0.35 ? '#ffe6a0' : R() < 0.6 ? '#ffa23a' : '#ff6a1c', 1, 0.7 + R() * 0.8, Math.cos(a) * q, Math.sin(a) * q, 50 + R() * 85, 'chispa', 26); } }

// ------------------------------------------------------------------ el plan de cada papel
const ir = (s: { x: number; y: number }, o: Partial<Paso> = {}): Paso => ({ q: 'ir', x: s.x, y: s.y, ...o }), haz = (acc: string, s: number, o: Partial<Paso> = {}): Paso => ({ q: 'haz', acc, s, ...o });
/** Un lugar libre en la ronda del fuego (nadie parado ahí). */
function lugarFuego(j: Juego, A: Aldeana, v: Ent, dirs?: Dir[]): Sitio | null { const oc = (s: Sitio) => [...A.gente, ...j.npcs].some((o: any) => o !== v && (Math.hypot(o.x - s.x, o.y - s.y) < 0.95 || (o.a?.plan ?? []).some((p: Paso) => p.q === 'ir' && Math.hypot(p.x! - s.x, p.y! - s.y) < 0.95) || (o.vivo?.rut?.x !== undefined && Math.hypot(o.vivo.rut.x - s.x, o.vivo.rut.y - s.y) < 0.95))); const yo = (v as any).a?.def?.id, L = A.plano.anillo.filter((s) => (!dirs || dirs.includes(s.dir)) && (!s.suyo || s.suyo === yo) && !oc(s)); return L.length ? L[Math.floor(R() * Math.min(3, L.length))] : null; }
const D3: Dir[] = ['s', 'se', 'so'];
function alFuego(j: Juego, A: Aldeana, v: Vec, s = 10): Paso[] { if (!tiene(v.vivo.sprite.replace(/_c$/, ''), 'of_fuego')) return []; const q = lugarFuego(j, A, v, D3); return q ? [ir(q), haz('of_fuego', entre(s * 0.7, s * 1.3), { dir: q.dir })] : []; }
function planDe(j: Juego, A: Aldeana, v: Vec): Paso[] {
  const a = v.a, P = A.plano, s = a.sitio!, id = a.def?.id ?? v.npc, C = id + '_c', dado = R(), z = j.zona; a.dato.n = (a.dato.n ?? 0) + 1; const n = a.dato.n as number;
  if (a.bicho) return planBicho(j, A, v);
  switch (a.rol) {
    case 'reza': { const L = P.rezos.length ? P.rezos : [s], q = L[(n - 1) % L.length]; return [ir(q), haz('of_rezo', entre(14, 26), { dir: q.dir }), haz('quieto', 2.4, { dir: q.dir }), ...(dado < 0.5 ? alFuego(j, A, v, 10) : [])]; }
    case 'lena': { const f = lugarFuego(j, A, v, D3) ?? lugarFuego(j, A, v); if (!f) return [ir(sitioLibre(j, A, v, 5), { sp: id }), haz('quieto', entre(3, 6), { mira: P.centro })]; return [ir(s, { sp: id }), haz('of_junta', 1.2, { dir: s.dir, al: () => { if (cercaHeroe(j, v, 14)) sonarEn(j, 's_madera', v.x, v.y, 0.3, 1.1); } }), haz('quieto', 0.8, { sp: C, dir: s.dir }), ir(f), haz('of_junta', 1.2, { sp: id, dir: f.dir, fin: () => avivar(j, A) }), haz('of_descansa', 1.5, { dir: f.dir }), ...(dado < 0.6 ? [haz('of_fuego', entre(6, 11), { dir: f.dir })] : [])]; }
    case 'agua': case 'carga': { const o = a.rol === 'agua' ? s : a.dato.k ? P.carga ?? s : s, d = a.rol === 'agua' ? P.barril : P.bulto; if (!d || !o) return paseo(j, A, v); const son = a.rol === 'agua' ? 'chapoteo' : 's_madera';
      return [ir(o, { sp: id }), haz(tiene(id, 'of_junta') ? 'of_junta' : 'quieto', 1.4, { dir: o.dir, fin: () => { if (cercaHeroe(j, v, 14)) sonarEn(j, son, v.x, v.y, 0.3, 0.9); } }), haz('quieto', 0.8, { sp: C, dir: o.dir }), ir(d, { vel: 0.95 }), haz('quieto', 0.5, { dir: d.dir }), haz(tiene(id, 'of_junta') ? 'of_junta' : tiene(id, 'of_limpia') ? 'of_limpia' : 'quieto', a.rol === 'carga' && tiene(id, 'of_limpia') ? entre(7, 12) : 1.3, { sp: id, dir: d.dir, al: () => { if (cercaHeroe(j, v, 14)) sonarEn(j, son, v.x, v.y, 0.34, 0.85); } }), ...(tiene(id, 'of_descansa') && dado < 0.7 ? [haz('of_descansa', 1.6, { dir: d.dir })] : []), ...(dado > 0.8 ? alFuego(j, A, v, 8) : [])]; }
    case 'sentado': if (n % 5 === 4) return [ir(sitioLibre(j, A, v, 9)), haz('quieto', entre(4, 8), { mira: P.centro }), ir(s)]; return [ir(s), haz('of_sentado', entre(8, 16), { dir: s.dir }), haz('of_cuenta', entre(5, 9), { dir: s.dir })];
    case 'tambor': return [ir(s), haz('of_tambor', entre(16, 30), { dir: s.dir, fin: () => { a.dato.eco = A.t + 1.6 + R() * 1.4; } }), haz('of_fuego', entre(6, 10), { dir: s.dir })];
    case 'guardia': { const L = P.ronda.length ? P.ronda : [s], i = a.dato.i = ((a.dato.i ?? (a.dato.k * 2)) + 1) % L.length, q = L[i]; return [ir(q, { vel: 1.05 }), haz('quieto', entre(1.5, 3), { dir: q.dir }), haz('of_otea', entre(4, 7.5), { dir: q.dir }), ...(tiene(id, 'of_patea') && dado < 0.6 ? [haz('of_patea', entre(3, 6), { dir: q.dir })] : [haz('quieto', entre(1.5, 4), { dir: q.dir })]), ...(dado > 0.85 ? alFuego(j, A, v, 8) : [])]; }
    case 'herido': return [haz('of_tirado', entre(7, 15), { dir: s.dir, firme: true }), haz('of_queja', 1.6, { dir: s.dir, firme: true })];
    case 'cura': { if (n % 3 === 0) { const f = P.barril ?? P.anillo[P.anillo.length - 1] ?? s, con = a.def?.carga; return [ir(f), haz(tiene(id, 'of_descansa') ? 'of_descansa' : 'quieto', 2.5, { dir: f.dir }), ...(con ? [haz('quieto', 0.6, { sp: C, dir: f.dir }), ir(s), haz('quieto', 0.5, { sp: id, dir: s.dir })] : [ir(s)]), haz('of_venda', entre(9, 16), { dir: s.dir })]; } return [ir(s), haz('of_venda', entre(9, 17), { dir: s.dir }), ...(tiene(id, 'of_rezo') && dado < 0.6 ? [haz('of_rezo', entre(7, 12), { dir: s.dir })] : [haz('quieto', 3, { dir: s.dir })])]; }
    case 'cava': if (n % 4 === 3) { const q = P.rezos[0] ?? sitioLibre(j, A, v, 8); return [ir(q), haz('quieto', entre(4, 7), { mira: [s.x + 2, s.y] }), ir(s)]; } return [ir(s), haz('of_cava', entre(8, 16), { dir: s.dir }), haz('quieto', entre(3, 6), { dir: s.dir })];
    case 'mercader': return [ir(s), haz('quieto', entre(2, 5), { dir: uno(D3) }), haz('of_charla', entre(3, 6), { dir: s.dir }), haz('quieto', entre(2, 4), { dir: uno(D3) }), ...(dado < 0.35 ? [haz('of_rie', 1.8, { dir: s.dir })] : []), ...(dado > 0.72 ? [ir(sitioLibre(j, A, v, 5)), haz('quieto', entre(2, 4), { mira: P.centro })] : [])];
    case 'dados': { const otro = A.gente.find((q) => q !== v && q.a.rol === 'dados'), turno = Math.floor(A.t / 4.2) % 2 === (a.dato.k ?? 0) % 2; if (n % 9 === 8 && a.dato.k) return [haz('quieto', 1.2, { dir: s.dir }), ir(sitioLibre(j, A, v, 5)), haz('quieto', 3, { mira: otro ?? P.centro }), ir(s)]; return [ir(s), haz(turno ? 'of_dados' : 'of_espera', turno ? 1.8 : 3, { dir: s.dir })]; }
    case 'camellero': return dado < 0.5 ? [ir(s), haz('of_acaricia', entre(8, 15), { dir: s.dir }), haz('quieto', 2, { dir: s.dir })] : (() => { const f = lugarFuego(j, A, v, D3); return f ? [ir(f), haz('of_sentado', entre(12, 24), { dir: f.dir }), ir(s)] : [ir(s), haz('of_acaricia', 10, { dir: s.dir })]; })();
    case 'taller': { const acc = tiene(id, 'of_teje') ? 'of_teje' : 'of_raspa'; return [ir(s), haz(acc, entre(18, 34), { dir: s.dir }), ...(dado < 0.45 ? alFuego(j, A, v, 9) : dado < 0.7 ? [ir(sitioLibre(j, A, v, 6)), haz('quieto', entre(3, 6), { mira: P.centro })] : [])]; }
    case 'bebe': { const otro = A.gente.find((q) => q !== v && q.a.rol === 'bebe'); if (n % 6 === 5) return [ir(sitioLibre(j, A, v, 5)), haz('quieto', 3, { mira: otro ?? P.centro }), ir(s)]; const d = otro && Math.hypot(otro.x - v.x, otro.y - v.y) < 3 ? { mira: dado < 0.4 ? otro : undefined, dir: s.dir } : { dir: s.dir }; return [ir(s), haz('quieto', entre(1.5, 4), d), haz('of_brinda', 2, d), ...(dado < 0.6 ? [haz('of_rie', 1.8, d)] : [])]; }
    case 'hacha': { const f = lugarFuego(j, A, v, D3) ?? lugarFuego(j, A, v); if (n % 3 === 0 && P.fuego && f) return [haz('of_descansa', 1.6, { sp: id, dir: s.dir }), haz('quieto', 0.8, { sp: C, dir: s.dir }), ir(f), haz('quieto', 0.7, { sp: id, dir: f.dir, al: () => avivar(j, A) }), haz('of_descansa', 1.6, { dir: f.dir }), ir(s)]; return [ir(s, { sp: id }), haz('of_hacha', entre(8, 14), { dir: s.dir }), haz('of_descansa', 1.6, { dir: s.dir }), haz('quieto', entre(1, 3), { dir: s.dir })]; }
    case 'muleta': { const f = lugarFuego(j, A, v, D3); if (n % 2 && f) return [ir(f, { vel: 0.72 }), haz('of_sentado', entre(14, 26), { dir: f.dir })]; return [ir(sitioLibre(j, A, v, 11), { vel: 0.72 }), haz('quieto', entre(4, 8), { mira: P.centro })]; }
    case 'hala': return [ir(s), haz('of_hala', entre(8, 16), { dir: s.dir }), haz('of_descansa', 1.6, { dir: rumboPara(id, 'of_descansa', s.dir) ?? 'so' }), haz('quieto', entre(1.5, 4), { dir: s.dir })];
    case 'borracho': { const q = sitioLibre(j, A, v, 8); return [ir(q, { vel: 0.8 }), haz('quieto', entre(1, 3), { dir: uno(D3) }), haz('of_brinda', 2, { dir: uno(D3) }), ...(dado < 0.5 ? [haz('of_rie', 1.8, { dir: uno(D3) })] : []), ...(dado > 0.7 ? [haz('quieto', 1.6, { dir: uno(D3), di: ['¡Hip!', 'Hic!'] })] : [])]; }
    case 'espera': { const L = P.orilla.length ? P.orilla : [s], q = L[n % L.length]; return [ir(q, { vel: 0.95 }), haz('quieto', entre(2, 4), { dir: q.dir }), haz('of_alza', entre(5, 10), { dir: q.dir }), haz('quieto', entre(4, 8), { dir: q.dir })]; }
    case 'peregrino': case 'peregrina': { const [vx, vy] = DIR_VEC[s.dir], acc = a.rol === 'peregrino' ? 'of_postra' : 'of_rezo', L: Paso[] = [ir(s)]; for (let i = 0; i < 4; i++) { const x = s.x + vx * i * 1.15, y = s.y + vy * i * 1.15; if (i && (!pasable(z, x, y) || !noTapa(j, x, y, 70))) break; if (i) L.push(ir({ x, y }, { vel: 0.75 })); L.push(haz(acc, a.rol === 'peregrino' ? 2.4 : entre(4, 7), { dir: s.dir })); if (R() < 0.4) L.push(haz('of_cielo', entre(2, 4), { dir: s.dir })); } L.push(haz('quieto', entre(2, 4), { dir: s.dir })); if (dado < 0.25) L.push(...alFuego(j, A, v, 8)); return L; }
    case 'marcada': return n % 3 === 2 ? [ir(sitioLibre(j, A, v, 5), { vel: 0.7 }), haz('of_cielo', entre(4, 8), { dir: 's' }), ir(s, { vel: 0.7 })] : [ir(s), haz('of_mece', entre(16, 30), { dir: s.dir }), haz('quieto', 1.5, { dir: s.dir }), haz('of_cielo', entre(3, 5), { dir: s.dir })];
    case 'nino': return [haz('quieto', 1.2, { mira: P.centro })];
    default: return paseo(j, A, v);
  }
}
const paseo = (j: Juego, A: Aldeana, v: Vec): Paso[] => [ir(sitioLibre(j, A, v, 8)), haz('quieto', entre(3, 6), { mira: A.plano.centro }), ...alFuego(j, A, v, 8)];
/** Una celda holgada al azar cerca de su sitio, sin nadie y lejos del baúl, la piedra y los que venden. */
function sitioLibre(j: Juego, A: Aldeana, v: Vec, r: number): { x: number; y: number } {
  const z = j.zona, [cx, cy] = v.a.sitio ? [v.a.sitio.x, v.a.sitio.y] : v.a.casa;
  for (let i = 0; i < 26; i++) { const a = R() * 6.283, q = r * (0.35 + 0.65 * R()), x = Math.floor(cx + Math.cos(a) * q) + 0.5, y = Math.floor(cy + Math.sin(a) * q) + 0.5; let ok = true; for (let b = -1; b <= 1 && ok; b++) for (let c = -1; c <= 1; c++) if (!pasable(z, x + b, y + c)) { ok = false; break; } if (!ok) continue; if (!lejosDeTodo(j, A, x, y, v)) continue; return { x, y }; }
  return { x: v.x, y: v.y };
}
function lejosDeTodo(j: Juego, A: Aldeana, x: number, y: number, yo: Ent | null, bicho = false) {
  const z = j.zona; for (const n of j.npcs) if (n !== yo && Math.hypot(n.x - x, n.y - y) < (bicho ? 1.2 : 2)) return false; for (const v of A.gente) if ((v as Ent) !== yo && Math.hypot(v.x - x, v.y - y) < (bicho ? 0.6 : 1.3)) return false;
  for (const s of z.salidas) if (Math.hypot(s.cx - x, s.cy - y) < 3.5) return false; for (const m of z.marcas) if ((m.tipo === 'viaje' || m.tipo === 'baul') && Math.hypot(m.cx - x, m.cy - y) < 2.8) return false;
  if (!bicho) { const c = (z as any).aldeaFijos ??= fijosPueblo(z); for (const f of c) if (seTapan(PERSONA, x, y, f.c, f.x, f.y, 0)) return false; for (const n of j.npcs) if (n !== yo && seTapan([-15, -70, 15, 4], x, y, [-15, -70, 15, 4], n.x, n.y, 0)) return false; } return true;
}

/** Ahí parado no tapa el baúl, la piedra, una salida ni a uno con nombre (para los que juegan y los que se arriman). */
function noTapa(j: Juego, x: number, y: number, alto = 52) { const z = j.zona as any, c = z.aldeaFijos ??= fijosPueblo(j.zona); for (const f of c) if (seTapan([-14, -alto, 14, 4], x, y, f.c, f.x, f.y, 0)) return false; for (const n of j.npcs) if (Math.hypot(n.x - x, n.y - y) < 1.5 || seTapan([-12, -alto + 4, 12, 3], x, y, [-14, -66, 14, 4], n.x, n.y, 0)) return false; return true; }

// ------------------------------------------------------------------ los animales
function planBicho(j: Juego, A: Aldeana, v: Vec): Paso[] {
  const a = v.a, que = a.bicho!.que, d = R(), casa = a.casa, sp = v.npc, cerca = (r: number): { x: number; y: number } => { for (let i = 0; i < 14; i++) { const q = R() * 6.283, l = r * Math.sqrt(R()), x = casa[0] + Math.cos(q) * l, y = casa[1] + Math.sin(q) * l; if (pasable(j.zona, x, y) && pasable(j.zona, x + 0.4, y) && pasable(j.zona, x - 0.4, y) && lejosDeTodo(j, A, x, y, v, true)) return { x, y }; } return { x: v.x, y: v.y }; };
  switch (que) {
    case 'gallina': return d < 0.55 ? [haz('of_pica', entre(1.6, 4)), haz('quieto', entre(0.4, 1.6))] : [ir(cerca(3.2), { vel: 0.8 }), haz(d < 0.85 ? 'of_pica' : 'quieto', entre(1, 2.6))];
    case 'pasta': return d < 0.62 ? [haz('of_pasta', entre(5, 11)), haz('quieto', entre(1, 3))] : tiene(sp, 'of_duerme') && d < 0.75 ? [haz('of_duerme', entre(10, 20), { dir: uno(D3) })] : [ir(cerca(4.2), { vel: 0.6 }), haz('of_pasta', entre(4, 8))];
    case 'gato': return d < 0.5 ? [haz('of_sentado', entre(7, 16))] : d < 0.62 ? [haz('of_duerme', entre(12, 24), { dir: uno(D3) })] : [ir(cerca(7), { vel: 0.95 }), haz('quieto', entre(1, 2.5))];
    case 'perro': { const P = A.plano.perro!; if (d < 0.5) return [ir({ x: casa[0], y: casa[1] }, { vel: 1.2 }), haz('of_duerme', entre(16, 34), { dir: P.dir })]; if (d < 0.75) return [haz('of_sentado', entre(5, 11), { mira: A.plano.centro })]; return [ir(cerca(9), { vel: 1.4 }), haz('quieto', entre(1.5, 3)), haz('of_sentado', entre(4, 8))]; }
    case 'echado': return [haz('of_echado', entre(8, 16), { dir: a.casa ? A.plano.echado?.dir ?? 'so' : 'so' })];
    case 'ave': return [haz('of_pica', entre(1.4, 3.6)), ...(d < 0.5 ? [ir({ x: a.casa[0] + a.dato.ox + (R() - 0.5) * 1.6, y: a.casa[1] + a.dato.oy + (R() - 0.5) * 1.6 }, { vel: 0.6 })] : [haz('quieto', entre(0.6, 2))])];
    default: return [haz('quieto', 3)];
  }
}
/** Lo que se oye de cada animal cuando nadie lo molesta: cada uno a su tiempo y solo de cerca (hornear/sonido/aldeas.py; `__aldeaMuda` lo apaga). */
const VOZ_BICHO: [RegExp, string, number, number, number, number, number][] = [ // (quién, el sonido, cada cuánto, desde dónde se oye, fuerza y tono)
  [/gallo/, 'a_gallina', 9, 24, 11, 0.26, 0.8], [/gallina/, 'a_gallina', 6, 17, 10, 0.24, 1], [/cabra/, 'a_oveja', 14, 34, 13, 0.24, 1.08], [/cerdo/, 'a_cerdo', 7, 18, 9, 0.28, 1], [/camello/, 'a_camello', 20, 44, 13, 0.3, 1],
  [/gato/, 'a_gato', 24, 52, 8, 0.2, 1], [/cuervo/, 'a_cuervo', 16, 40, 16, 0.3, 1], [/gaviota/, 'a_gaviota', 9, 24, 18, 0.3, 1]];
function vozBicho(j: Juego, A: Aldeana, v: Vec) {
  const a = v.a; if (A.t < a.suena || G.__aldeaMuda) return; const q = VOZ_BICHO.find(([re]) => re.test(v.npc)); if (!q) { a.suena = 1e9; return; }
  const [, id, t0, t1, r, vol, tono] = q; if (!a.suena) { a.suena = A.t + entre(1.5, t1); return; } a.suena = A.t + entre(t0, t1); if (v.vivo.accVis === 'of_duerme' || !cercaHeroe(j, v, r)) return; sonarEn(j, id, v.x, v.y, vol, tono * entre(0.96, 1.05));
}
function pasoBicho(j: Juego, A: Aldeana, v: Vec, dt: number) {
  vozBicho(j, A, v);
  const a = v.a, h = j.heroe, que = a.bicho!.que, d = Math.hypot(h.x - v.x, h.y - v.y), anda = (h.acc === 'caminar' || h.acc === 'correr'), T = thorDe(j);
  if (que === 'ave') { volar(j, A, v, dt, d, anda); if (a.dato.vuela) return; }
  // la gallina que huye: del héroe, de Thor y de los niños
  if ((que === 'gallina' || que === 'gato') && !(a.dato.huye > 0)) {
    let sx = 0, sy = 0; const mide = (e: Ent, r: number) => { const x = v.x - e.x, y = v.y - e.y, l = Math.hypot(x, y); if (l < r && l > 0.01) { sx += x / l; sy += y / l; } }; if (anda || d < 1.1) mide(h, que === 'gato' ? 1.7 : 2.3); if (T) mide(T, 2.6); if (que === 'gallina') { for (const n of A.ninos?.L ?? []) if (n.vivo.accVis === 'correr') mide(n, 1.8); }
    if (sx || sy) { const l = Math.hypot(sx, sy) || 1; a.dato.huye = que === 'gallina' ? entre(0.9, 1.6) : entre(1, 1.8); a.dato.hx = sx / l; a.dato.hy = sy / l; a.plan = []; olvida(v); if (que === 'gallina' && cercaHeroe(j, v, 9)) { for (let i = 0; i < 6; i++) polvo(j, v.x, v.y, 9, uno(['#e8e0d0', '#b8a890', '#8a6a48']), 1, 0.9 + R() * 0.6, (R() - 0.5) * 2, (R() - 0.5) * 2, 26 + R() * 24, 'pluma', 34); if (A.t > (A as any).cacareo || !(A as any).cacareo) { (A as any).cacareo = A.t + 1.2; sonarEn(j, 'a_susto', v.x, v.y, 0.42, 0.95 + R() * 0.12); } } }
  }
  if (a.dato.huye > 0 && conPasos(v)) {
    a.dato.huye -= dt; v.t += dt; v.vivo.tOficio += dt; (v as any).alto = 0; const zig = (a.dato.zig ??= R() < 0.5 ? 1 : -1), hx = a.dato.hx - a.dato.hy * 0.42 * zig, hy = a.dato.hy + a.dato.hx * 0.42 * zig, n0 = v.pz?.cola.length ?? 0;
    pasoLibre(j.zona, v, (g, x, y) => { const [ux, uy] = DIR_VEC[GIRO[g]]; void x; void y; return ux * hx + uy * hy; }, { corre: true }, dt, 2); if ((v.pz?.cola.length ?? 0) > n0 + 1 && R() < 0.4) a.dato.zig = -zig;
    if (a.dato.huye <= 0) { a.plan = Math.hypot(v.x - a.casa[0], v.y - a.casa[1]) > 7 ? [haz('quieto', 1.2), ir({ x: a.casa[0], y: a.casa[1] })] : []; } return;
  }
  if (a.dato.huye > 0) {
    a.dato.huye -= dt; v.t += dt; v.vivo.tOficio += dt; const vel = que === 'gato' ? 4.4 : 3.7; let ux = a.dato.hx + Math.sin(A.t * 7 + v.id) * 0.5, uy = a.dato.hy + Math.cos(A.t * 6 + v.id) * 0.5; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; let x = v.x + ux * vel * dt, y = v.y + uy * vel * dt;
    if (!pasable(j.zona, x + ux * 0.3, y + uy * 0.3)) { const t = a.dato.hx; a.dato.hx = -a.dato.hy; a.dato.hy = t; x = v.x; y = v.y; } const m = Math.hypot(x - v.x, y - v.y); v.x = x; v.y = y; v.recorrido = (v.recorrido ?? 0) + m; (v as any).rumbo = Math.atan2(uy, ux); girarHacia(v, ux, uy, dt, 0.05); poner(v, tiene(v.npc, 'correr') ? 'correr' : 'caminar');
    (v as any).alto = que === 'gallina' ? Math.max(0, Math.sin(A.t * 13 + v.id)) * 5 : 0; if (a.dato.huye <= 0) { (v as any).alto = 0; if (Math.hypot(v.x - a.casa[0], v.y - a.casa[1]) > 7) a.plan = [haz('quieto', 1.2), ir({ x: a.casa[0], y: a.casa[1] }, { vel: 1.1 })]; } return;
  }
  // el perro: le ladra a Thor hasta que se le pasa, y después lo deja en paz un rato
  if (que === 'perro' && T && A.t > (a.dato.ladro ?? 0) && Math.hypot(T.x - v.x, T.y - v.y) < 6.5) { a.dato.ladro = A.t + 26 + R() * 14; a.plan = [haz('quieto', 0.5, { mira: T }), haz('of_ladra', entre(2.4, 4), { mira: T }), haz('quieto', 0.8, { mira: T }), haz('of_ladra', 1.4, { mira: T }), haz('of_sentado', entre(4, 8), { mira: T })]; a.ruta = null; }
  else if (que === 'perro' && !T && d < 3.2 && A.t > (a.dato.salu ?? 0) && v.vivo.accVis !== 'of_ladra') { a.dato.salu = A.t + 40; const q = { x: h.x, y: h.y }; a.plan = [haz('quieto', 0.6, { mira: 'heroe' }), haz('of_sentado', entre(4, 8), { mira: 'heroe' })]; void q; }
  mover(j, A, v, dt);
}
/** Los pájaros picotean juntos; si te acercas levantan vuelo, se van y vuelven a bajar en otro sitio cuando se calma. */
function volar(j: Juego, A: Aldeana, v: Vec, dt: number, d: number, anda: boolean) {
  const a = v.a, D = a.dato, h = j.heroe;
  if (!D.vuela) { const T = thorDe(j), miedo = (anda && d < 3.4) || d < 1.6 || (T && Math.hypot(T.x - v.x, T.y - v.y) < 3) || A.gente.some((o) => o.a.bicho?.que === 'ave' && o.a.dato.vuela === 1 && o.a.dato.tv < 0.5 && Math.hypot(o.x - v.x, o.y - v.y) < 4 && R() < dt * 9); if (!miedo) return; const x = v.x - h.x, y = v.y - h.y, l = Math.hypot(x, y) || 1, g = (R() - 0.5) * 1.1; D.vuela = 1; D.tv = 0; D.vx = (x / l) * Math.cos(g) - (y / l) * Math.sin(g); D.vy = (x / l) * Math.sin(g) + (y / l) * Math.cos(g); a.plan = []; a.ruta = null; descarta(v); if (d < 12) { sonarEn(j, /gaviota/.test(v.npc) ? 's_gaviota' : /cuervo/.test(v.npc) ? 's_cuervo' : 'v_alado_alerta', v.x, v.y, 0.22, /paloma|guaca/.test(v.npc) ? 1.6 : 1.05); for (let i = 0; i < 2; i++) polvo(j, v.x, v.y, 10, /cuervo/.test(v.npc) ? '#1c1a20' : '#d8d4c8', 1, 1.2, (R() - 0.5) * 1.4, (R() - 0.5) * 1.4, 20, 'pluma', 26); } }
  D.tv += dt; v.t += dt; v.vivo.tOficio += dt; const tr = tiene(v.npc, 'vuela') ? 'vuela' : 'caminar';
  if (D.vuela === 1) { const u = Math.min(1, D.tv / 0.6); v.x += D.vx * 5.4 * u * dt; v.y += D.vy * 5.4 * u * dt; (v as any).alto = Math.min(230, 6 + D.tv * D.tv * 34 + D.tv * 26); girarHacia(v, D.vx, D.vy, dt, 0.05); poner(v, tr); (v as any).alfaCine = Math.max(0, Math.min(1, 3.4 - D.tv)); if (D.tv > 3.6) { D.vuela = 2; D.tv = 0; D.espera = entre(9, 20); (v as any).alfaCine = 0; } return; }
  if (D.vuela === 2) { (v as any).alfaCine = 0; if (D.tv < D.espera) return; const L = A.plano.aves, q = L.map((p, i) => [i, Math.hypot(p[0] - h.x, p[1] - h.y)] as [number, number]).filter((p) => p[1] > 6.5).sort((x, y) => x[1] - y[1])[0]; if (!q) { D.espera += 3; return; } const g = A.gente.find((o) => o.a.bicho?.que === 'ave' && o.a.dato.vuela === 3); const i = g ? g.a.dato.sitio : q[0]; D.sitio = i; a.casa = L[i]; D.dx = a.casa[0] + D.ox; D.dy = a.casa[1] + D.oy; if (!pasable(j.zona, D.dx, D.dy)) { D.dx = a.casa[0]; D.dy = a.casa[1]; } const an = R() * 6.283; D.vx = -Math.cos(an); D.vy = -Math.sin(an); D.vuela = 3; D.tv = -D.k * 0.25; v.x = D.dx - D.vx * 13; v.y = D.dy - D.vy * 13; return; }
  if (D.vuela === 3) { const T0 = 2.7, u = Math.max(0, Math.min(1, D.tv / T0)), e = 1 - (1 - u) * (1 - u); v.x = D.dx - D.vx * 13 * (1 - e); v.y = D.dy - D.vy * 13 * (1 - e); (v as any).alto = 190 * (1 - u) * (1 - u * 0.35); (v as any).alfaCine = Math.min(1, u * 4); girarHacia(v, D.vx, D.vy, dt, 0.05); poner(v, tr); if (u >= 1) { D.vuela = 0; (v as any).alto = 0; (v as any).alfaCine = 1; descarta(v); poner(v, 'quieto'); } }
}

// ------------------------------------------------------------------ los niños
function pasoNinos(j: Juego, A: Aldeana, dt: number) {
  const N = A.ninos; if (!N || !N.L.length) return; const h = j.heroe, [cx, cy, cr] = A.plano.campo, L = N.L; N.t += dt; const T = thorDe(j), dh = Math.min(...L.map((v) => Math.hypot(v.x - h.x, v.y - h.y))), manda = (v: Vec, p: Paso[]) => { v.a.plan = p; v.a.ruta = null; }, enCampo = () => { for (let i = 0; i < 12; i++) { const a = R() * 6.283, r = cr * (0.4 + 0.6 * R()), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (pasable(j.zona, x, y) && noTapa(j, x, y)) return { x, y }; } return { x: cx, y: cy }; }, salta = (v: Vec, m: Ent) => { const d = hacia(v, m, j); return haz(d && rumbosDe(v.vivo.sprite, 'of_salta').includes(d) ? 'of_salta' : 'quieto', 0.8, { mira: m }); }, fase = (f: string, t: number) => { N.fase = f; N.t = 0; N.T = t; for (const v of L) { v.a.plan = []; v.a.ruta = null; } };
  const bien = (x: number, y: number) => pasable(j.zona, x, y) && noTapa(j, x, y) && !A.gente.some((o) => o.a.rol !== 'nino' && !(o.a.bicho && o.a.bicho.que !== 'echado') && Math.hypot(o.x - x, o.y - y) < (o.a.bicho ? 1.6 : 0.8));
  if (A.viva && (L.includes(A.viva.a as Vec) || L.includes(A.viva.b as Vec))) return;
  // si vienes bañado en sangre, se asustan
  if (A.sangre > 9 && A.t < 22 && dh < 5.5 && N.fase !== 'susto') { fase('susto', 6); const v = L[0]; if (A.globos.length < 2) decir(j, A, v, ['¡Mira cuánta sangre!', 'Look at all that blood!'], true); for (const q of L) { const x = q.x - h.x, y = q.y - h.y, l = Math.hypot(x, y) || 1, s = { x: q.x + (x / l) * 5, y: q.y + (y / l) * 5 }; manda(q, [haz(tiene(q.npc, 'of_susto') ? 'of_susto' : 'quieto', 1.1, { mira: 'heroe' }), ir(bien(s.x, s.y) ? s : { x: cx, y: cy }, { corre: true }), haz(tiene(q.npc, 'of_susto') ? 'of_susto' : 'quieto', 2.5, { mira: 'heroe' })]); } return; }
  if (/pilla|sigue|nieve/.test(N.fase) && A.t > ((A as any).juegan ?? 4) && dh < 14 && !G.__aldeaMuda) { (A as any).juegan = A.t + entre(9, 19); const v = uno(L); sonarEn(j, 'a_ninos', v.x, v.y, 0.3, entre(0.96, 1.06)); }
  if (N.t > N.T) { const f = N.fase, acto4 = A.acto === 4, con = R(); if (f === 'pilla' || f === 'sigue' || f === 'susto') fase('descansa', entre(8, 13)); else if (dh < 9 && con < 0.45) fase('sigue', entre(8, 13)); else if (acto4 && con < 0.85) fase('nieve', entre(14, 24)); else if (A.acto === 1 && con < 0.7 && A.gente.some((q) => q.a.rol === 'sentado')) fase('cuento', entre(16, 22)); else fase('pilla', entre(14, 24)); }
  switch (N.fase) {
    case 'pilla': {
      if (L.length < 2) { // solo: persigue una gallina
        const g = A.gente.filter((o) => o.a.bicho?.que === 'gallina').sort((a, b) => Math.hypot(a.x - L[0].x, a.y - L[0].y) - Math.hypot(b.x - L[0].x, b.y - L[0].y))[0], v = L[0]; if (!v.a.plan.length) { if (g && noTapa(j, g.x, g.y) && R() < 0.75) manda(v, [ir({ x: g.x, y: g.y }, { corre: true }), haz('of_salta', 0.8)]); else manda(v, [ir(enCampo(), { corre: true }), haz(R() < 0.5 ? 'of_salta' : 'of_juega', entre(1, 3))]); } return;
      }
      const q = L[N.pilla % L.length], o = L[(N.pilla + 1) % L.length], d = Math.hypot(q.x - o.x, q.y - o.y); N.toca -= dt;
      // (la pilló: un salto los dos, el que ahora huye sale corriendo y el otro le da ventaja; sin eso se pillaban sin parar en el mismo sitio)
      const lejos = (de: Ent) => { let m = enCampo(), md = -1; for (let i = 0; i < 6; i++) { const s = enCampo(), k = Math.hypot(s.x - de.x, s.y - de.y); if (k > md) { md = k; m = s; } } return m; };
      if (N.toca > 0) return; if (d < 0.85) { N.toca = 2.4; N.pilla++; manda(o, [salta(o, q), haz('quieto', 1.4, { mira: q })]); manda(q, [salta(q, o), ir(lejos(o), { corre: true, vel: 3.2 })]); if (cercaHeroe(j, q, 9) && A.globos.length < 1 && R() < 0.5) decir(j, A, q, uno(q.a.def!.dice), true); return; }
      if (!o.a.plan.length || (d < 1.8 && o.a.t > 0.6)) { manda(o, [ir(lejos(q), { corre: true, vel: 3.2 })]); }
      if (!q.a.plan.length || A.t > (q.a.dato.re ?? 0)) { q.a.dato.re = A.t + 0.45; if (pasable(j.zona, o.x, o.y)) manda(q, [ir({ x: o.x, y: o.y }, { corre: true, vel: 3.45 })]); } return;
    }
    case 'descansa': if (N.t <= dt * 1.5 || (N as any).qx === undefined) { const q = enCampo(); (N as any).qx = q.x; (N as any).qy = q.y; } L.forEach((v, i) => { if (!v.a.plan.length) { const s = { x: (N as any).qx + (i ? 0.75 : -0.45), y: (N as any).qy + (i ? -0.55 : 0.6) }; manda(v, [ir(bien(s.x, s.y) ? s : enCampo()), haz('of_juega', entre(5, 9), { mira: L.length > 1 ? L[1 - (i % 2)] : [cx, cy] })]); } }); return;
    case 'cuento': { const viejo = A.gente.find((q) => q.a.rol === 'sentado'); if (!viejo) { N.T = 0; return; } const [vx, vy] = DIR_VEC[viejo.dir]; L.forEach((v, i) => { if (!v.a.plan.length) { const lado = i ? 1 : -1; let x = viejo.x + vx * 1.15 - vy * lado * 0.95, y = viejo.y + vy * 1.15 + vx * lado * 0.95; const f = A.plano.fuego; if (f && Math.hypot(x - f.x, y - f.y) < f.r + 0.7) { x = viejo.x - vy * lado * 1.35; y = viejo.y + vx * lado * 1.35; } if (!bien(x, y)) { const q = enCampo(); x = q.x; y = q.y; } manda(v, [ir({ x, y }, { corre: true }), haz('of_juega', 6, { mira: viejo })]); } }); if (viejo.a.plan[0]?.acc !== 'of_cuenta' && viejo.vivo.accVis.startsWith('of_')) viejo.a.plan = [haz('of_cuenta', 8, { dir: viejo.a.sitio!.dir })]; return; }
    case 'sigue': { if (dh > 13) { N.T = 0; return; } const quien: Ent = T ?? h; L.forEach((v, i) => { const d = Math.hypot(v.x - quien.x, v.y - quien.y); if (d > 2.6 && (!v.a.plan.length || A.t > (v.a.dato.re ?? 0))) { v.a.dato.re = A.t + 0.6; const a = Math.atan2(v.y - quien.y, v.x - quien.x) + (i ? 0.5 : -0.5), s = { x: quien.x + Math.cos(a) * 1.7, y: quien.y + Math.sin(a) * 1.7 }; if (bien(s.x, s.y)) manda(v, [ir(s, { corre: true })]); } else if (!v.a.plan.length) { if (!noTapa(j, v.x, v.y)) { manda(v, [ir(enCampo(), { corre: true })]); return; } manda(v, [R() < 0.45 ? salta(v, quien) : haz('quieto', 1, { mira: quien })]); if (A.globos.length < 1 && A.t > (A as any).nino) { (A as any).nino = A.t + 9; decir(j, A, v, uno(T ? COMUN.thor : v.a.def!.dice), true); } } }); (A as any).nino ??= A.t + 1.5; return; }
    case 'nieve': { // la guerra de bolas de nieve (y si pasas cerca, te toca)
      L.forEach((v, i) => { if (v.a.plan.length) return; const s = { x: cx + (i ? 2.1 : -2.1), y: cy + (i ? -1.9 : 1.9) }, otro = L[1 - (i % 2)] ?? null, alH = dh < 6.5 && R() < 0.4; const b: Ent = alH || !otro ? h : otro; if (Math.hypot(v.x - s.x, v.y - s.y) > 1.6) { manda(v, [ir(bien(s.x, s.y) ? s : enCampo(), { corre: true })]); return; }
        manda(v, [haz('quieto', entre(0.3, 1.4), { mira: b }), haz('of_bola', 0.8, { mira: b, al: () => { v.a.dato.tira = { b, t: A.t + 0.22 }; } }), ...(R() < 0.35 ? [salta(v, b)] : [])]); }); for (const v of L) { const t = v.a.dato.tira; if (t && A.t >= t.t && v.vivo.accVis === 'of_bola') { v.a.dato.tira = null; const x = v.x, y = v.y, dx = t.b.x - x, dy = t.b.y - y, D = Math.hypot(dx, dy) || 1, vel = 9, tt = D / vel; A.bolas.push({ x: x + (dx / D) * 0.3, y: y + (dy / D) * 0.3, z: 38, vx: (dx / D) * vel, vy: (dy / D) * vel, vz: (34 - 38 + 0.5 * 150 * tt * tt) / tt, a: t.b, t: 0 }); } } return; }
    default: return;
  }
}
function pasoBolas(j: Juego, A: Aldeana, dt: number) { if (!A.bolas.length) return; A.bolas = A.bolas.filter((b) => { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 150 * dt; const da = b.a ? Math.hypot(b.a.x - b.x, b.a.y - b.y) : 9; if (b.z > 0 && !(da < 0.35 && b.t > 0.1) && b.t < 2) return true; for (let i = 0; i < 12; i++) polvo(j, b.x, b.y, Math.max(2, b.z), i % 3 ? '#e8eef4' : '#b8c8d8', 1 + R(), 0.35 + R() * 0.3, (R() - 0.5) * 3, (R() - 0.5) * 3, 20 + R() * 45, 'nieve', 220); if (cercaHeroe(j, { x: b.x, y: b.y } as Ent, 10)) sonarEn(j, 's_hojas', b.x, b.y, 0.16, 1.5); if (b.a === j.heroe && da < 0.5 && A.globos.length < 2) { const v = uno(A.ninos!.L); decir(j, A, v, uno([['¡Te di!', 'Got you!'], ['¡Estás muerto! ¡Al suelo!', 'You are dead! Lie down!']] as Txt[]), true); } return false; }); }

// ------------------------------------------------------------------ hablar
/** Un globo corto encima de alguien. */
export function decir(j: Juego, A: Aldeana, e: Ent, t: Txt, fuerte = false, mudo = false) {
  const txt = t[j.idi]; A.globos = A.globos.filter((g) => g.e !== e); const sp = (e as any).vivo?.sprite ?? (e as any).npc, q = cuadrosMonstruo(sp, (e as any).vivo?.accVis ?? 'quieto', e.dir)[0] ?? cuadrosMonstruo(sp, 'quieto', e.dir)[0];
  A.globos.push({ e, txt, t: 0, T: Math.max(2.1, Math.min(5.2, 1 + txt.length / 13)), alto: Math.min(104, q?.ay ?? 74), fuerte }); (e as any).a && ((e as any).a.dijo = A.t);
  if (!mudo && cercaHeroe(j, e, 8)) { const voz = (e as any).a?.def?.voz ?? (NPCS[(e as Npc).npc] ? 1.05 : 1); sonarEn(j, 'v_murmullo', e.x, e.y, fuerte ? 0.24 : 0.17, Math.min(1.45, voz)); }
}
const nombreDe = (id: string): Txt => { const n = (NPCS[id]?.nombre ?? [id, id]) as Txt; return [n[0].split(',')[0].split(' ')[0] === 'Sor' ? n[0].split(',')[0] : n[0].split(',')[0].split(' ')[0], n[1].split(',')[0].split(' ')[0] === 'Sister' ? n[1].split(',')[0] : n[1].split(',')[0].split(' ')[0]]; };
/** Lo que te dicen al pasar: primero cómo llegas (la sangre, los que te siguen, la vida, el jefe que cayó, quién te espera), después lo suyo. */
function comentar(j: Juego, A: Aldeana) {
  if (A.t < A.prox || A.globos.length || (A.viva && A.viva.fase === 'habla')) return; const h = j.heroe; if (h.hablar || j.npcs.some((n) => n.hablando)) { A.prox = A.t + 3; return; }
  const L = A.gente.filter((v) => v.a.def && !v.a.charla && v.a.rol !== 'nino' && A.t - v.a.dijo > 24 && cercaHeroe(j, v, 5.2)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); const v = L[0]; if (!v) return;
  const x = A.ctx, vis = x.vistos, una = (k: string, l: Txt[]): Txt | null => { if (vis.has(k)) return null; vis.add(k); return uno(l); }, al = ALDEAS[A.acto], inv = j.monstruos.filter((m) => m.dueno && !m.muerto && m.invocaId !== 'thor' && m.invocaId !== 'merc'); let t: Txt | null = null; const pr = v.a.rol === 'herido' || v.a.rol === 'marcada';
  if (!pr) {
    if (A.sangre > 9 && A.t < 26) t = una('sangre', R() < 0.4 ? al.sangre : COMUN.sangre); if (!t && inv.length) t = una('inv', inv.some((m) => /esquele|hueso/.test(m.def.sprite)) ? COMUN.huesos : COMUN.bestia); if (!t && x.murio) t = una('murio', COMUN.murio);
    if (!t && x.jefe) t = una('jefe', R() < 0.5 ? al.jefe : COMUN.jefe); if (!t && h.vida < h.vidaMax * 0.3) t = una('vida', COMUN.vida); if (!t && x.mision) { const m = una('mision', COMUN.mision), n = nombreDe(x.mision); if (m) t = [m[0].replace('{q}', n[0]), m[1].replace('{q}', n[1])]; }
  }
  if (!t) { const d = v.a.dato, l = v.a.def!.dice; d.di = ((d.di ?? Math.floor(R() * l.length)) + 1) % l.length; t = l[d.di]; }
  decir(j, A, v, t); A.prox = A.t + entre(8, 14);
}

// ------------------------------------------------------------------ conversar (se oye al pasar)
const FIJO = new Set(['herido', 'dados', 'sentado', 'taller', 'tambor', 'marcada', 'camellero', 'cura']);
const quien = (j: Juego, A: Aldeana, id: string, no?: Ent): (Vec | Npc) | null => { const L = A.gente.filter((v) => v.a.def?.id === id && (v as Ent) !== no); return L.length ? uno(L) : (j.npcs.find((n) => n.npc === id && (n as Ent) !== no) ?? null); };
const ocupado = (j: Juego, e: Vec | Npc) => { const v = e as Vec; if (v.vecino) return v.a.charla || /_c$/.test(v.npc) || v.a.dato.huye > 0; const w = (e as any).vivo; return !!(e as Npc).hablando || j.heroe.hablar === e || !!w?.conHeroe || !!w?.rut || !!w?.charla; };
function pasoCharla(j: Juego, A: Aldeana, dt: number) {
  const h = j.heroe, V = A.viva;
  if (!V) {
    if (A.t < A.proxCharla) return; A.proxCharla = A.t + 4; const al = ALDEAS[A.acto], L: [Charla, Vec | Npc, Vec | Npc, number, number][] = [];
    al.charlas.forEach((c, i) => { if (A.dichas.includes(i)) return; const a = quien(j, A, c.de[0]), b = quien(j, A, c.de[1], a ?? undefined); if (!a || !b || ocupado(j, a) || ocupado(j, b)) return; const d = Math.hypot(a.x - b.x, a.y - b.y), dh = Math.min(Math.hypot(a.x - h.x, a.y - h.y), Math.hypot(b.x - h.x, b.y - h.y)); if (d > 24 || dh > 14) return; const fa = !(a as Vec).vecino || FIJO.has((a as Vec).a.rol), fb = !(b as Vec).vecino || FIJO.has((b as Vec).a.rol); if (fa && fb && d > 3.2) return; L.push([c, a, b, i, dh + d * 0.4 + R() * 6]); });
    if (!L.length) { if (A.dichas.length) A.dichas.splice(0, 1); const p = A.gente.filter((v) => v.a.def && !FIJO.has(v.a.rol) && v.a.rol !== 'nino' && !ocupado(j, v) && cercaHeroe(j, v, 12)); const a = p[0], b = p.find((q) => q !== a && Math.hypot(q.x - a.x, q.y - a.y) < 6); if (a && b && R() < 0.3) { const c = uno(CRUCE); empezar(j, A, { de: ['', ''], l: [[0, ...c[0]], [1, ...c[1]]] }, a, b); } return; }
    L.sort((a, b) => a[4] - b[4]); const [c, a, b, i] = L[0]; A.dichas.push(i); if (A.dichas.length > Math.max(2, al.charlas.length - 2)) A.dichas.shift(); empezar(j, A, c, a, b); return;
  }
  V.t += dt; const suelta = () => { for (const e of [V.a, V.b]) { const v = e as Vec; if (v.vecino) { v.a.charla = false; v.a.plan = []; v.a.ruta = null; } else if ((e as any).vivo) (e as any).vivo.charla = false; } A.viva = null; A.proxCharla = A.t + entre(11, 20); };
  if ([V.a, V.b].some((e) => !(e as Vec).vecino && (j.heroe.hablar === e || (e as Npc).hablando))) { suelta(); return; }
  if (V.fase === 'va') { if (V.t > V.tope) { suelta(); return; } return; }
  // de frente uno al otro, y habla el que toca
  for (const [e, o, k] of [[V.a, V.b, 0], [V.b, V.a, 1]] as [Vec | Npc, Vec | Npc, number][]) { const v = e as Vec, habla = V.fase === 'habla' && V.quien === k, W = (e as any).vivo as Vec['vivo'] | undefined; if (!W) continue; if (v.vecino && FIJO.has(v.a.rol) && v.a.rol !== 'cura' && v.vivo.accVis.startsWith('of_')) { if (!v.a.charla) continue; v.vivo.tOficio += dt; v.t += dt; continue; } W.tOficio += dt; e.t += dt; const pe = plantado(e as any), po = plantado(o as any), dl = Math.hypot(po.x - pe.x, po.y - pe.y) || 1, [vx, vy] = DIR_VEC[e.dir], d = !enPaso(e as any) && (vx * (po.x - pe.x) + vy * (po.y - pe.y)) / dl > 0.86 ? e.dir : dirDe(po.x - pe.x, po.y - pe.y); if (!encarar(e as Vec, d, dt)) { ponerN(W, 'quieto', e); continue; } const sp = W.sprite, acc = habla && rumbosDe(sp, 'of_charla').includes(e.dir) ? 'of_charla' : habla && V.i % 2 && rumbosDe(sp, 'of_rie').includes(e.dir) ? 'of_rie' : 'quieto'; ponerN(W, acc); }
  if (V.t < V.T) return; if (V.fase === 'fin') { suelta(); return; }
  V.i++; if (V.i >= V.c.l.length) { V.fase = 'fin'; V.t = 0; V.T = 1.3; return; } dilo(j, A, V);
}
const ponerN = (W: Vec['vivo'], acc: string, e?: Ent) => { if (e && enPaso(e as Andante) && !pasoViejo()) return; if (W.accVis !== acc) { W.accVis = acc; W.tOficio = 0; } };
function dilo(j: Juego, A: Aldeana, V: CharlaViva) { const [k, es, en] = V.c.l[V.i], e = k ? V.b : V.a; V.quien = k; V.t = 0; const t = [es, en][j.idi]; V.T = Math.max(2, Math.min(4.8, 1 + t.length / 14)); if (cercaHeroe(j, e, 13)) decir(j, A, e, [es, en]); }
function empezar(j: Juego, A: Aldeana, c: Charla, a: Vec | Npc, b: Vec | Npc) {
  const fijo = (e: Vec | Npc) => !(e as Vec).vecino || FIJO.has((e as Vec).a.rol), V: CharlaViva = { c, a, b, i: -1, t: 0, T: 0, fase: 'va', tope: 16, quien: 0 }, va = (fijo(a) ? b : a) as Vec, esta = (va === a ? b : a); A.viva = V;
  const arranca = () => { if (A.viva !== V) return; for (const e of [a, b]) { const v = e as Vec; if (v.vecino) { v.a.charla = true; v.a.ruta = null; if (FIJO.has(v.a.rol) && v.a.rol !== 'cura') { const p = v.a.plan[0]; if (p?.q === 'ir') { v.a.plan = []; } } } else if ((e as any).vivo) (e as any).vivo.charla = true; } V.fase = 'habla'; V.i = 0; dilo(j, A, V); };
  const lejos = Math.hypot(a.x - b.x, a.y - b.y); if ((lejos < 2.6 && lejos > 0.8) || !va.vecino) { arranca(); return; }
  // al lado del otro, a su izquierda o a su derecha en la pantalla: así se ven los dos
  let s: { x: number; y: number } | null = null, md = 1e9; for (const [x, y] of [[1.05, -1.05], [-1.05, 1.05], [1.35, -0.7], [-0.7, 1.35], [1.5, 0], [0, 1.5]]) { const X = esta.x + x, Y = esta.y + y; if (!pasable(j.zona, X, Y) || !pasable(j.zona, X + 0.3, Y + 0.3) || !pasable(j.zona, X - 0.3, Y - 0.3)) continue; if (A.gente.some((o) => o !== va && (o as Ent) !== esta && Math.hypot(o.x - X, o.y - Y) < 0.8) || j.npcs.some((o) => o !== esta && Math.hypot(o.x - X, o.y - Y) < 1)) continue; const d = Math.hypot(va.x - X, va.y - Y); if (d < md) { md = d; s = { x: X, y: Y }; } }
  if (!s) { A.viva = null; A.proxCharla = A.t + 5; return; } V.tope = 6 + md / 1.1; const est = esta as Vec; if (est.vecino && !FIJO.has(est.a.rol)) est.a.plan = [haz('quieto', V.tope + 1, { mira: va })];
  va.a.plan = [ir(s, { sp: va.a.def!.id, fin: () => { if (Math.hypot(va.x - s!.x, va.y - s!.y) < 0.6) arranca(); else if (A.viva === V) { A.viva = null; A.proxCharla = A.t + 5; } } })]; va.a.ruta = null;
}

// ------------------------------------------------------------------ mirar al héroe, apartarse, saludar
/**
 * El héroe se le viene encima: da uno o dos pasos (de verdad, más ligeros) hacia donde quede fuera de su camino y después sigue con lo suyo. true: este cuadro ya se movió.
 */
function apartarse(j: Juego, A: Aldeana, v: Vec, d: number, sentado: boolean, dt: number): boolean {
  const D = v.a.dato, h = j.heroe, b = bultos.L.find((o) => o.e === h); if (!b) return false; const vh = Math.hypot(b.vx, b.vy), rx = v.x - h.x, ry = v.y - h.y;
  // por dónde pasa: a cuánto queda de su línea y en cuánto llega
  const amenaza = (x: number, y: number): number => { const X = x - h.x, Y = y - h.y, l = Math.hypot(X, Y); if (vh < 0.5) return l; const t = Math.max(0, Math.min(0.9, (X * b.vx + Y * b.vy) / (vh * vh))); return Math.hypot(X - b.vx * t, Y - b.vy * t); };
  const cae = !sentado && d < 4.5 && amenaza(v.x, v.y) < (vh < 0.5 ? 0.5 : 0.78); if (cae && !(D.apT > A.t)) D.apT = A.t + 0.12; if (!(D.apT > A.t) && !D.apart) return false;
  D.apart = true; const listo = !cae || (D.apN ?? 0) >= 3; if (listo) { if (para(v, dt)) { D.apart = false; D.apN = 0; const p = v.a.plan[0]; if (p) { p.listo = p.q === 'haz' && !p.al ? p.listo : false; } } return true; }
  const antes = v.pz?.cola.length ?? 0, de = plantado(v as any); void rx; void ry;
  pasoLibre(j.zona, v, (g, x, y) => { let n = Math.min(1.5, amenaza(x, y)) * 2; for (const o of bultos.L) if (o.e !== v && o.e !== h) { const q = Math.hypot(o.x - x, o.y - y), c = cercaDe(o, de.x, de.y, x, y); if (q < o.r + 0.45) n -= 2.5 * (1 - q / (o.r + 0.45)); if (c < o.r + 0.16 && c < Math.hypot(o.x - de.x, o.y - de.y) - 0.06) n -= 5; } if (!noTapa(j, x, y, 60)) n -= 0.5; void g; return n; }, { ritmo: 1.55 }, dt); if ((v.pz?.cola.length ?? 0) > antes + 2) D.apN = (D.apN ?? 0) + 1; return true;
}
function reaccionar(j: Juego, A: Aldeana, v: Vec, dt: number): boolean {
  const a = v.a, h = j.heroe; if (a.charla || a.rol === 'herido' || (a.rol === 'nino' && (!conPasos(v) || v.vivo.accVis === 'correr'))) return false; const dx = v.x - h.x, dy = v.y - h.y, d = Math.hypot(dx, dy); if (d > 6.5 && !a.dato.apart) return false;
  const anda = h.acc === 'caminar' || h.acc === 'correr', sentado = /of_(sentado|cuenta|teje|raspa|tambor|mece|rezo|venda|dados|espera|postra|limpia)/.test(v.vivo.accVis), p = a.plan[0];
  // te metes por donde está: se corre a un lado
  if (conPasos(v)) { if (apartarse(j, A, v, d, sentado, dt)) return true; }
  else if (d < 0.82 && anda && !sentado) { const ru = (h as any).rumbo as number | undefined, [ux, uy] = ru !== undefined ? [Math.cos(ru), Math.sin(ru)] : DIR_VEC[h.dir], lado = ux * dy - uy * dx >= 0 ? 1 : -1, x = v.x + (-uy * lado * 0.9 + dx * 0.6) * 2.4 * dt, y = v.y + (ux * lado * 0.9 + dy * 0.6) * 2.4 * dt; if (pasable(j.zona, x, y) && pasable(j.zona, x + Math.sign(x - v.x) * 0.25, y + Math.sign(y - v.y) * 0.25)) { v.recorrido = (v.recorrido ?? 0) + Math.hypot(x - v.x, y - v.y); v.x = x; v.y = y; } }
  if (!p || p.firme || p.mira === 'heroe' || a.rol === 'nino') return false;
  if (a.def && tiene(v.npc, 'of_saluda') && d < 5.5 && d > 1.2 && A.t - a.saludo > 50) { a.saludo = A.t; meter(v, [haz('of_saluda', 1.7, { mira: 'heroe' })]); if (!A.globos.length && A.t > A.prox - 4 && R() < 0.5) { A.prox = A.t; } return false; }
  if (sentado || p.q !== 'haz' || a.t < 0.8) return false; if (d < 3.7 && A.t - a.miro > 13) { a.miro = A.t + R() * 6; if (R() < 0.75) meter(v, [haz('quieto', entre(1.6, 3), { mira: 'heroe' })]); } return false;
}
/** Mete unos pasos delante de lo que estaba haciendo (que sigue después por donde iba). */
function meter(v: Vec, L: Paso[]) { const p = v.a.plan[0]; if (p && p.q === 'haz' && p.s) { p.s = Math.max(0.8, p.s - v.a.t); p.listo = false; p.al = undefined; p.di = undefined; } else if (p) p.listo = false; v.a.plan.unshift(...L); v.a.ruta = null; }

/** El trueno de cerca: los niños se tapan, alguien mira al cielo. */
function trueno(j: Juego, A: Aldeana) { for (const v of A.gente) { if (!v.a.def || v.a.charla || !cercaHeroe(j, v, 14)) continue; if (v.a.rol === 'nino') { if (tiene(v.npc, 'of_susto')) meter(v, [haz('of_susto', 1.4)]); } else if (v.a.plan[0]?.q === 'haz' && !v.a.plan[0].firme && !/sentado|teje|tirado/.test(v.vivo.accVis) && R() < 0.5) meter(v, [haz('quieto', 1.6)]); } if (!A.globos.length && A.t > A.prox - 5) { const v = A.gente.find((q) => q.a.def && q.a.rol !== 'nino' && q.a.rol !== 'herido' && !q.a.charla && cercaHeroe(j, q, 6)); if (v) { decir(j, A, v, uno(COMUN.trueno), true); A.prox = A.t + 10; } } }

// ------------------------------------------------------------------ los que tienen nombre, cuando dejan lo suyo un rato
interface Rut { q: 'descansa' | 'mira' | 'va' | 'fuego' | 'vuelve'; dir2?: Dir; t: number; T: number; x?: number; y?: number; dir?: Dir; x0: number; y0: number; dir0: Dir; ruta?: [number, number][]; ri?: number; espera?: number }
/**
 * Cada tanto uno deja el oficio: se estira, se seca la frente o se acerca al fuego a calentarse las manos, y vuelve. Nunca dos a la vez, nunca con el héroe cerca (el que vende
 * está en su sitio cuando lo buscas) y por un camino que no pasa por delante de otro con nombre. true si se ocupó de este cuadro.
 */
export function rutinaPnj(j: Juego, n: Npc, W: any, dt: number): boolean {
  const A = aldeaDe(j); if (!A) return false; if (W.charla) return true; const h = j.heroe, d = Math.hypot(n.x - h.x, n.y - h.y); let r = W.rut as Rut | undefined;
  if (!r) {
    // (cada uno lleva su propio turno: cada 16 a 32 s deja el oficio un momento; al fuego va uno solo a la vez y nunca si te tiene al lado)
    if (W.conHeroe || d < 2.2) return false; const sp = W.sprite as string; W.turno ??= A.t + entre(5, 24); if (A.t < W.turno || W.ruta && (W.pausa ?? 0) <= 1.4 || W.acc && W.tOficio < 5) return false; W.turno = A.t + entre(16, 32); const dado = R();
    const vuelve = { x0: n.x, y0: n.y, dir0: (W.dirTrabajo ?? n.dir) as Dir }, s = !W.ruta && !A.fueraPnj.size && d > 4 && dado < 0.36 && tiene(sp, 'of_fuego') ? lugarFuego(j, A, n, D3) : null;
    if (s && Math.hypot(s.x - n.x, s.y - n.y) < 22 && !tapaAlguien(j, s.x, s.y, n)) { const c = A.caminos > 0 ? (A.caminos--, buscarCamino(j.zona, n.x, n.y, s.x, s.y, 4000) as any) : null; if (c && !c.parcial && caminoLimpio(j, n, c)) { W.rut = { q: 'va', t: 0, T: 30, x: s.x, y: s.y, dir: s.dir, ...vuelve, ruta: c, ri: 0 } as Rut; A.fueraPnj.add(n); return true; } }
    if (dado < 0.72 && tiene(sp, 'of_descansa')) { W.rut = { q: 'descansa', t: 0, T: largo(sp, 'of_descansa') * (R() < 0.4 ? 2 : 1), dir: rumboPara(sp, 'of_descansa', n.dir)!, ...vuelve } as Rut; return true; }
    // levanta la cabeza: mira a quien anda cerca (o al fuego) y después a otro lado
    const o = A.gente.filter((v) => v.a.def && Math.hypot(v.x - n.x, v.y - n.y) < 8)[Math.floor(R() * 3)] ?? A.plano.fuego, k = RUEDA.indexOf(n.dir), lado = RUEDA[(k + (R() < 0.5 ? 1 : 7)) % 8]; W.rut = { q: 'mira', t: 0, T: entre(2.4, 4.6), dir: o ? dirDe(o.x - n.x, o.y - n.y) : lado, dir2: lado, ...vuelve } as Rut; return true;
  }
  r.t += dt; const fin = () => { W.rut = undefined; A.fueraPnj.delete(n); n.dir = n.dir; };
  if (r.q === 'mira') { const ya = encarar(n as any, r.t < r.T * 0.55 ? r.dir! : r.dir2!, dt * (conPasos({ vivo: W }) ? 1 : 0.7)); ponerN(W, 'quieto', n); if (r.t >= r.T && (ya || !enPaso(n as any))) fin(); return true; }
  if (r.q === 'descansa') { if (!encarar(n as any, r.dir!, dt)) { ponerN(W, 'quieto', n); r.t = 0; return true; } W.tOficio += dt; ponerN(W, 'of_descansa'); if (r.t >= r.T) { ponerN(W, 'quieto'); fin(); } return true; }
  if (r.q === 'fuego') { if (!encarar(n as any, r.dir!, dt)) { ponerN(W, 'quieto', n); r.t = 0; return true; } W.tOficio += dt; ponerN(W, 'of_fuego'); if (r.t >= r.T) { const c = buscarCamino(j.zona, n.x, n.y, r.x0, r.y0, 4500) as any; r.q = 'vuelve'; r.t = 0; r.T = 40; r.ruta = c && !c.parcial ? c : [[r.x0, r.y0]]; r.ri = 0; } return true; }
  // ida o vuelta: con los mismos pies que la gente sin nombre (rodea al héroe y a quien se le cruce)
  { const q = n as unknown as Vec, a = pies(q); if (r.ruta) { a.ruta = r.ruta; a.ri = 0; a.ux = n.x; a.uy = n.y; a.tp = 0; a.trab = 0; a.intento = 0; r.ruta = undefined; }
    const [mx, my] = r.q === 'va' ? [r.x!, r.y!] : [r.x0, r.y0]; if (r.espera && r.espera > 0) { r.espera -= dt; ponerN(W, 'quieto'); return true; }
    if (!andar(j, A, q, mx, my, 1.15, false, dt) && r.t < r.T + 30) return true; const falta = Math.hypot(mx - n.x, my - n.y); ponerN(W, 'quieto', n); a.ruta = null; if (enPaso(n as any) && !pasoViejo()) { para(n as any, dt); return true; }
    if (r.q === 'va') { if (falta > 0.4) { r.q = 'vuelve'; r.t = 0; r.T = 40; return true; } r.q = 'fuego'; r.t = 0; r.T = largo(W.sprite, 'of_fuego') * Math.round(entre(4, 8)); return true; }
    if (falta > (conPasos({ vivo: W }) ? 0.2 : 0.12) && r.t < r.T + 30) { r.espera = 1.2; return true; } n.x = r.x0; n.y = r.y0; fin(); return true; }
}
/**
 * ¿Te mira? Antes todos los que tenías cerca dejaban el oficio y se quedaban clavados mirándote mientras no te fueras: parado en medio del pueblo, el pueblo se paraba. Ahora te
 * miran al llegar, vuelven a lo suyo y de vez en cuando levantan la cabeza. Si te paras a su lado te atienden más rato. El que te espera con un encargo además te llama.
 */
export function atiende(j: Juego, n: Npc, W: any, d: number): boolean {
  const A = aldeaDe(j); if (!A) return true; const o = (W.at ??= { hasta: -99, prox: -99, lejos: j.t }) as { hasta: number; prox: number; lejos: number; llamo?: boolean };
  if (j.t < o.hasta) return true; if (j.t < o.prox && !(d < 1.8 && j.t > o.hasta + 7)) return false;
  o.hasta = j.t + (d < 1.8 ? entre(4, 6) : entre(1.8, 3.2)); o.prox = o.hasta + entre(12, 22);
  if (!o.llamo && A.t > 1.5 && !A.globos.length && !j.heroe.hablar && !A.viva) { const m = marcaNpc(n.npc, j.heroe.d); if (m) { o.llamo = true; o.hasta = j.t + 3; W.llama = j.t + 2.6; decir(j, A, n as any, uno(m === '?' ? COMUN.recibe : COMUN.ofrece)); A.prox = Math.max(A.prox, A.t + 6); } }
  return true;
}
/** Mientras te llama habla con las manos (si está horneado para ese rumbo). */
export const llamando = (j: Juego, n: Npc, W: any): boolean => j.t < (W.llama ?? -9) && rumbosDe(W.sprite, 'of_charla').includes(n.dir);
/** Se alejó: la próxima vez que se acerque lo vuelve a mirar (si no lo miró recién: con el héroe yendo y viniendo se daba vuelta cada segundo). */
export const dejaDeAtender = (W: any) => { if (W.at) W.at.prox = Math.min(W.at.prox, W.at.hasta + 8); };
/** Lo que `andar` necesita de uno con nombre (la gente sin nombre ya lo lleva). */
function pies(v: Vec): Estado { return (v.a ??= { rol: 'pnj', def: null, bicho: null, plan: [], t: 0, ruta: null, ri: 0, intento: 0, trab: 0, ux: v.x, uy: v.y, tp: 0, lento: 0, casa: [v.x, v.y], sitio: null, miro: 0, dijo: -99, saludo: 0, aparta: 0, charla: false, acum: 0, dato: {}, suena: 0, escon: false } as Estado); }
/** El que pasea por su ruta (pueblo_vivo.ts) y se topa con el héroe o con alguien: hacia dónde desvía este paso. */
export function desvia(j: Juego, n: Npc, ux: number, uy: number): [number, number] {
  if (!aldeaDe(j)) return [ux, uy]; let x = ux, y = uy; for (const o of cercanos) { if (o.e === (n as unknown as Ent)) continue; const ox = o.x - n.x, oy = o.y - n.y, d = Math.hypot(ox, oy), tope = o.r + 0.62; if (d > tope || d < 1e-3) continue; const ad = (ox * ux + oy * uy) / d; if (ad < -0.2) continue; const f = (tope - d) / tope; x += -uy * 1.5 * f - (ox / d) * f * 0.7; y += ux * 1.5 * f - (oy / d) * f * 0.7; if (d < o.r + 0.12) { const c = (x * ox + y * oy) / d; if (c > 0) { x -= (ox / d) * c * 1.1; y -= (oy / d) * c * 1.1; } } }
  const l = Math.hypot(x, y); if (l < 0.05) return [0, 0]; const q = Math.min(1, l); return [(x / l) * q, (y / l) * q];
}
/** ¿Hay alguien parado justo en ese punto de la ruta? (se da por pisado y se sigue al otro) */
export const ocupadoAhi = (n: Npc, x: number, y: number) => cercanos.some((o) => o.e !== (n as unknown as Ent) && Math.hypot(o.x - x, o.y - y) < o.r + 0.35);
/** El que estaba lejos de su sitio cuando te acercas: sigue siendo él, te mira y te atiende donde está. */
export const pnjFuera = (W: any) => !!W?.rut && W.rut.q !== 'descansa' && W.rut.q !== 'mira';
const CLIC: Caja = [-20, -70, 20, 8];
const tapaAlguien = (j: Juego, x: number, y: number, yo: Npc) => { const z = j.zona as any, fj = z.aldeaFijos ??= fijosPueblo(j.zona); return j.npcs.some((o) => o !== yo && seTapan(CLIC, x, y, CLIC, o.x, o.y, 2)) || fj.some((f: any) => seTapan(CLIC, x, y, f.c, f.x, f.y, 0)); };
const caminoLimpio = (j: Juego, n: Npc, c: [number, number][]) => { let x = n.x, y = n.y; for (const [a, b] of c) { const l = Math.hypot(a - x, b - y), k = Math.max(1, Math.ceil(l)); for (let i = 1; i <= k; i++) if (tapaAlguien(j, x + ((a - x) * i) / k, y + ((b - y) * i) / k, n)) return false; x = a; y = b; } return true; };

// ------------------------------------------------------------------ cada cuadro
export function pasoAldea(j: Juego, dt: number) {
  const A = aldeaDe(j); if (!A) return; const h = j.heroe; A.t += dt; A.caminos = 1; juntar(j, A); if (!pasoViejo()) pensarRutas(G.__lentos ? 260 : 700);
  if (A.dadosT) { A.dadosT.t += dt; if (A.dadosT.t > 1.6) A.dadosT = null; }
  { const ry = (G.__lluviaDatos?.() as any)?.rayo ?? 0; if (j.zona.lluvia && ry > 0.55 && !A.rayo) trueno(j, A); A.rayo = ry > 0.3; }
  pasoNinos(j, A, dt); pasoCharla(j, A, dt);
  const V = A.viva; for (const v of A.gente) { const a = v.a, d = Math.max(Math.abs(v.x - h.x), Math.abs(v.y - h.y)); let q = dt; if (d > 24 && !(a.bicho && a.dato.vuela)) { a.acum += dt; if (a.acum < 0.12) continue; q = a.acum; a.acum = 0; } if (a.bicho) { pasoBicho(j, A, v, q); continue; } if (V && V.fase !== 'va' && (V.a === v || V.b === v)) continue; if (!reaccionar(j, A, v, q)) mover(j, A, v, q); if (a.rol === 'nino' && v.vivo.accVis === 'of_salta') (v as any).alto = Math.max(0, Math.sin(((v.vivo.tOficio * 10) / 8) * Math.PI * 2)) * 9; else if (a.rol === 'nino') (v as any).alto = 0; if (a.dato.eco && A.t > a.dato.eco) { a.dato.eco = 0; if (cercaHeroe(j, v, 18)) { sonarEn(j, 's_tambor', v.x - 14, v.y - 9, 0.5, 0.72); setTimeout(() => { if (aldeaDe(j) === A) sonarEn(j, 's_tambor', v.x - 14, v.y - 9, 0.4, 0.72); }, 420); } } }
  pasoBolas(j, A, dt); comentar(j, A); for (const g of A.globos) g.t += dt; if (A.globos.length) A.globos = A.globos.filter((g) => g.t < g.T);
}
/** Para las pruebas: `__aldea()`. */
export function estadoAldea(j: Juego) { const A = aldeaDe(j); if (!A) return null; return { t: A.t, gente: A.gente.map((v) => ({ id: v.npc, rol: v.a.rol, x: +v.x.toFixed(2), y: +v.y.toFixed(2), dir: v.dir, acc: v.vivo.accVis, paso: v.a.plan[0] ? v.a.plan[0].q + ':' + (v.a.plan[0].acc ?? '') : '-', trab: v.a.trab, charla: v.a.charla, alto: (v as any).alto ?? 0 })), globos: A.globos.map((g) => g.txt), charla: A.viva ? [A.viva.fase, (A.viva.a as Npc).npc, (A.viva.b as Npc).npc] : null, ninos: A.ninos ? A.ninos.fase : null, pnj: j.npcs.map((n) => { const w = (n as any).vivo; return [n.npc, w?.accVis, w?.rut?.q ?? '', !!w?.conHeroe]; }), plano: { fuego: A.plano.fuego ? [A.plano.fuego.x, A.plano.fuego.y, A.plano.fuego.o.id] : null, anillo: A.plano.anillo.length, rezos: A.plano.rezos.length, pila: !!A.plano.pila, pozo: !!A.plano.pozo, barril: !!A.plano.barril, carga: !!A.plano.carga, bulto: !!A.plano.bulto, cama: !!A.plano.cama, fosa: !!A.plano.fosa, campo: A.plano.campo, ronda: A.plano.ronda.length, dados: A.plano.dados.length, puesto: !!A.plano.puesto, echado: !!A.plano.echado, taller: A.plano.taller.length, corte: !!A.plano.corte, soga: !!A.plano.soga, orilla: A.plano.orilla.length, filas: A.plano.filas.length, aparte: !!A.plano.aparte, corral: A.plano.corral.length, aves: A.plano.aves.length, perro: !!A.plano.perro }, libres: ((j.zona as any).aldeaLibre ?? []).length }; }
/** Para las pruebas (t5150): las piezas sueltas del andar. */
export const _taller = { andar, encarar, reaccionar, juntar, mover, pasoBicho };
