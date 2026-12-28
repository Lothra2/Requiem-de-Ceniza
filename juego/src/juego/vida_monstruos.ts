// La vida de los monstruos antes de la pelea (23 dic 2026, Rick: "dinámica de monstruos"). Esperaban parados, mirando a cualquier lado, hasta que el héroe entraba en su vista. Ahora
// cada grupo está en lo suyo cuando lo encuentras: los que comen carne están de rodillas sobre un muerto, los de hábito rezan alrededor de su rito, los bandidos se calientan en cuclillas junto
// a la fogata o charlan, los brutos duermen (y roncan), los esqueletos son huesos en el piso hasta que alguien pasa cerca, y en lo oscuro la ronda viene con una antorcha que se ve de
// lejos. El que está en lo suyo mira menos (se le puede llegar), y al verte se levanta de verdad antes de venir. Lo que se rompe hace ruido y alguno va a mirar. Y si caes, los que
// comen se arriman a tu cuerpo. Las poses están horneadas para el modo B (b3d/hornear_b.cjs con VIDA_B=1 y empacar_vida.py); en los demás modos se ve el reposo de siempre en su sitio.
// Nada se guarda ni cambia la generación: se decide al poblar la zona. `__vidaVieja` vuelve a lo de antes (hay que ponerla antes de entrar a la zona).
import type { Juego, Monstruo, Ent, Dir } from './mundo';
import type { Zona, ObjZ } from '../mundo/zona';
import { libreCerca, pasable, lineaPasable, lineaLibre } from '../mundo/zona';

const G = globalThis as any, R = () => Math.random(), entre = (a: number, b: number) => a + Math.random() * (b - a), elegir = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
export const vidaVieja = () => !!G.__vidaVieja;
const RUMBOS: Dir[] = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
const dirA = (dx: number, dy: number): Dir => RUMBOS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];

type Que = 'come' | 'desgarra' | 'reza' | 'fuego' | 'charla' | 'duerme' | 'huesos' | 'vela' | 'quieto';
/** Lo que está haciendo un monstruo (vive en `qh`, en memoria). */
export interface Quehacer { q: Que; fx: number; fy: number; dir: Dir; t: number; f: number; prox: number; antorcha?: boolean; /** Se está levantando: segundos que lleva y cuánto tarda. */ alza?: number; dur: number; /** Es quien suena por su grupo. */ voz?: boolean }
type Mv = Monstruo & { qh?: Quehacer; mira?: { x: number; y: number; ox: number; oy: number; fase: 'va' | 'mira' | 'vuelve'; t: number }; alerta?: number; espera?: boolean; ronda?: unknown; surgiendo?: number; surgeT?: number; festin?: { a: number; t: number; /** a cuántas casillas se para el que solo mira */ r?: number } };
export const quehacerDe = (m: unknown): Quehacer | undefined => (m as Mv).qh;

// ------------------------------------------------------------------ quién hace qué (por el cuerpo: `def.sprite`)
const COMEN = new Set(['zombi', 'necrofago', 'desollado', 'ahogado', 'momia', 'hombre_cienaga', 'sediento', 'marinero_percebe', 'cazacabezas', 'ahogado_campanero']);
const REZAN = new Set(['cultista', 'penitente', 'monja_hueca', 'sacerdote_caido', 'chacal', 'sacerdote_marea', 'suplicante_animado', 'hechicera_sangre', 'sin_rostro', 'brujo_diablillo', 'bruja']);
const CHARLAN = new Set(['bandido', 'saqueador', 'guardia_corrupto', 'ballestero_oscuro', 'marinero_percebe', 'cazacabezas', 'diablillo', 'satiro', 'escarchado', 'carcelero']);
const DUERMEN = new Set(['ogro', 'trol_pantano', 'gigante_helado', 'satiro', 'bandido', 'saqueador', 'carcelero', 'hombre_cienaga']), BRUTOS = new Set(['ogro', 'trol_pantano', 'gigante_helado', 'carcelero', 'hombre_cienaga']);
const RONDAN = new Set(['guardia_corrupto', 'bandido', 'saqueador', 'cultista', 'ballestero_oscuro', 'escarchado', 'carcelero', 'marinero_percebe', 'cazacabezas', 'esqueleto']);
const BESTIAS = new Set(['lobo_sombrio', 'perro_infernal', 'jabali_demonio', 'cangrejo_cripta', 'escorpion_gigante']);
/** El muerto, la fogata y el rito de cada tierra (los mismos de los relatos de los campamentos, zona.ts). */
const CARNE: Record<number, [string, string[]]> = { 1: ['par_cadaver', ['campesino', 'soldado', 'flechado']], 2: ['par_cadaver', ['soldado', 'flechado']], 3: ['sel2_cadaver', ['explorador', 'tribal']], 4: ['nie2_cadaver', ['barbaro', 'soldado']], 5: ['inf2_cuerpos', ['arrastrado', 'desollado']], 6: ['ahg_marino_ahogado', ['tendido', 'boca_abajo']], 7: ['sed_cuerpo_seco', ['tendido', 'boca_abajo']] };
const FOGATA: Record<number, [string, string, number]> = { 1: ['par_fogata_bandidos', 'olla', 3], 2: ['camp_fogata', 'grande', 2], 3: ['camp_fogata', 'grande', 2], 4: ['camp_fogata', 'grande', 2], 5: ['camp_fogata', 'grande', 2], 6: ['camp_fogata', 'grande', 2], 7: ['camp_fogata', 'chica', 2] };
const FUEGO = /fogata(?!_restos|_sin)|hoguera|inf2_pira|fogata_tribal/, APAGADO = /apagad|restos|sin_llama/, ALTAR = /altar|atril|pulpito|idolo|pentaculo|sed_brasa|relicario|sarcofago|velas_tumba|mesa_embalsamar/, CADAVER = /cadaver|cuerpos|ahogado$|marino_ahogado|cuerpo_seco|minero_muerto|amortajado|camello_muerto/;

export interface VidaZona { fogatas: number; grupos: Record<string, number>; caidas: { x: number; y: number; t0: number }[] }
const vidas = new WeakMap<object, VidaZona>();
export const vidaDe = (z: object): VidaZona => { let v = vidas.get(z); if (!v) { v = { fogatas: 0, grupos: {}, caidas: [] }; vidas.set(z, v); } return v; };
const mojado = (z: Zona, x: number, y: number) => /agua|inundad|charca/.test(z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]?.id ?? '');

/** Reparte los quehaceres (al final de `poblar`): por grupo, según sus cuerpos y lo que hay cerca. Pone el muerto, la fogata o el rito que falten (solo en esta partida de la zona). */
export function prepararVida(z: Zona, ms: Monstruo[]) {
  if (vidaVieja() || z.tipo === 'pueblo' || z.W * z.H < 900) return;
  const V = vidaDe(z), grupos = new Map<number, Mv[]>();
  for (const m0 of ms) { const m = m0 as Mv; if (m.camp == null || m.dueno || m.def.jefe || m.def.ia === 'jefe' || m.jefeZona) continue; const g = grupos.get(m.camp); if (g) g.push(m); else grupos.set(m.camp, [m]); }
  if (!grupos.size) return;
  // lo ocupado por cualquier objeto (también lo que se pisa): nadie se arrodilla encima de una vela ni pone un muerto sobre otro
  const oc = new Uint8Array(z.W * z.H), marca = (o: { cx: number; cy: number; hw: number; hh: number }, m = 0) => { const x0 = Math.round(o.cx - (o.hw - 1) / 2) - m, y0 = Math.round(o.cy - (o.hh - 1) / 2) - m; for (let y = Math.max(0, y0); y < Math.min(z.H, y0 + o.hh + 2 * m); y++) for (let x = Math.max(0, x0); x < Math.min(z.W, x0 + o.hw + 2 * m); x++) oc[y * z.W + x] = 1; };
  for (const o of z.objetos) if (!/pie_muro|roca_pie|sendero_paso|goteo/.test(o.id)) marca(o);
  const libre = (cx: number, cy: number, hw: number, hh: number, m = 0) => { const x0 = Math.round(cx - (hw - 1) / 2) - m, y0 = Math.round(cy - (hh - 1) / 2) - m; for (let y = y0; y < y0 + hh + 2 * m; y++) for (let x = x0; x < x0 + hw + 2 * m; x++) { if (x < 1 || y < 1 || x >= z.W - 1 || y >= z.H - 1 || !pasable(z, x + 0.5, y + 0.5) || (oc[y * z.W + x] && !(m && (x < x0 + m || y < y0 + m || x >= x0 + hw + m || y >= y0 + hh + m)))) return false; } return true; };
  /** Un sitio libre cerca de (cx, cy) para una pieza de hw x hh con su anillo pasable, a la vista del centro. */
  // (y nunca encima de otro grupo que ya está parado ahí: la fogata le caía encima y quedaban encerrados en sus celdas)
  let mios: Mv[] = [];
  const pisado = (x: number, y: number, hw: number, hh: number) => { const x0 = Math.round(x - (hw - 1) / 2) - 0.7, y0 = Math.round(y - (hh - 1) / 2) - 0.7; for (const m of ms as Mv[]) if (!mios.includes(m) && m.x > x0 && m.y > y0 && m.x < x0 + hw + 1.4 && m.y < y0 + hh + 1.4) return true; return false; };
  const sitio = (cx: number, cy: number, hw: number, hh: number, r: number): [number, number] | null => {
    for (let k = 0; k < 26; k++) { const a = k * 2.4, d = r * Math.sqrt(k / 26), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d); if (libre(x, y, hw, hh, 1) && !pisado(x, y, hw, hh) && !mojado(z, x, y) && lineaPasable(z, cx, cy, x + 0.5, y + 0.5)) return [x, y]; }
    return null;
  };
  const pone = (id: string, v: string, cx: number, cy: number, hw: number, hh: number, bloquea: boolean, tag?: string) => { const o = { id, v, cx, cy, hw, hh, bloquea, capa: 'vida_m', ...(tag ? { tag } : {}) } as unknown as ObjZ; z.objetos.push(o); marca(o); if (bloquea) { const x0 = Math.round(cx - (hw - 1) / 2), y0 = Math.round(cy - (hh - 1) / 2); for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + hw; x++) if (!z.bloq[y * z.W + x]) z.bloq[y * z.W + x] = 1; } return o; };
  const cercano = (re: RegExp, cx: number, cy: number, r: number) => { let b: ObjZ | null = null, bd = r; for (const o of z.objetos) if (re.test(o.id) && !APAGADO.test(o.id + o.v)) { const d = dist(o.cx + 0.5, o.cy + 0.5, cx, cy); if (d < bd && lineaLibre(z, cx, cy, o.cx + 0.5, o.cy + 0.5 + (o.bloquea ? o.hh / 2 + 0.6 : 0))) { bd = d; b = o; } } return b; };
  const usados: [number, number][] = [];
  /** Pone a `l` alrededor de (fx, fy) a `r` (con el alto y el ancho del foco), mirándolo. */
  const rodea = (l: Mv[], fx: number, fy: number, r: number, q: Que, a0 = R() * Math.PI * 2, abre = Math.PI * 2) => {
    const n = l.length, out: Mv[] = [];
    l.forEach((m, i) => {
      for (let k = 0; k < 14; k++) {
        const a = a0 + (abre >= 6 ? (i / n) * abre : (n > 1 ? i / (n - 1) - 0.5 : 0) * abre) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.28, rr = r + (m.radio - 0.42) + (k > 8 ? 0.4 : 0) + entre(-0.06, 0.1), x = fx + Math.cos(a) * rr, y = fy + Math.sin(a) * rr;
        if (!pasable(z, x, y) || !lineaPasable(z, m.ox, m.oy, x, y) || mojado(z, x, y) || usados.some((u) => dist(u[0], u[1], x, y) < 0.85) || out.some((o) => dist(o.x, o.y, x, y) < 0.95 + (m.radio + o.radio - 0.84))) continue;
        toma(m, q, x, y, fx, fy); out.push(m); return;
      }
    });
    return out;
  };
  const toma = (m: Mv, q: Que, x: number, y: number, fx: number, fy: number) => { m.x = m.ox = x; m.y = m.oy = y; m.dir = dist(x, y, fx, fy) > 0.1 ? dirA(fx - x, fy - y) : m.dir; if (m.estado === 'surgir') m.estado = 'dormido'; m.ronda = undefined; m.qh = { q, fx, fy, dir: m.dir, t: 0, f: R() * 9, prox: entre(0.4, 2.4), dur: 0 }; usados.push([x, y]); V.grupos[q] = (V.grupos[q] ?? 0) + 1; };
  const abierta = z.tipo !== 'mazmorra', oscura = z.oscuridad >= 0.3; let muertos = 0, ritos = 0;
  for (const g of grupos.values()) {
    mios = g;
    const com = g.filter((m) => m.calidad === 0), sp = (m: Mv) => m.def.sprite; if (!com.length) continue;
    const cx = com.reduce((s, m) => s + m.x, 0) / com.length, cy = com.reduce((s, m) => s + m.y, 0) / com.length, bajoTierra = com.every((m) => m.estado === 'surgir');
    // la ronda: en lo oscuro, el primero lleva la antorcha (la luz los delata de lejos)
    if (g.some((m) => m.ronda)) { const p = oscura && !bajoTierra ? com.find((m) => RONDAN.has(sp(m))) : undefined; if (p && R() < 0.85) { p.qh = { q: 'vela', fx: p.x, fy: p.y, dir: p.dir, t: 0, f: R() * 9, prox: 9, dur: 0, antorcha: true }; V.grupos.vela = (V.grupos.vela ?? 0) + 1; } continue; }
    if (R() < 0.16) continue; // (alguno que otro sigue como siempre: de pie, mirando)
    // los huesos: esqueletos en el piso hasta que alguien pasa
    const hs = com.filter((m) => /^esqueleto/.test(sp(m))); if (hs.length && R() < 0.62) for (const m of hs) if (!m.qh && !mojado(z, m.x, m.y)) toma(m, 'huesos', m.x, m.y, m.x + DV[m.dir][0], m.y + DV[m.dir][1]);
    const li = com.filter((m) => !m.qh), cm = li.filter((m) => COMEN.has(sp(m))), be = li.filter((m) => BESTIAS.has(sp(m))), rz = li.filter((m) => REZAN.has(sp(m))), ch = li.filter((m) => CHARLAN.has(sp(m)));
    // (los que salen de la tierra siguen saliendo de la tierra la mitad de las veces)
    if (bajoTierra && R() < 0.5) continue;
    const pesos: [Que, number][] = [['come', (cm.length + (be.length >= 2 || cm.length ? be.length * 0.8 : 0)) * 1.15], ['reza', rz.length * 1.2], ['fuego', ch.length >= 2 ? ch.length : ch.length && DUERMEN.has(sp(ch[0])) ? 0.6 : 0]];
    const tot = pesos.reduce((s, p) => s + p[1], 0); let que: Que | null = null; if (tot > 0) { let d = R() * tot; for (const [q, w] of pesos) { d -= w; if (d <= 0 && w > 0) { que = q; break; } } }
    if (que === 'come' && muertos < 9) {
      const l = [...cm, ...be].slice(0, 4), ya = cercano(CADAVER, cx, cy, 6), [id, vs] = CARNE[z.acto] ?? CARNE[1]; let fx = 0, fy = 0;
      if (ya && !ya.bloquea && !usados.some((u) => dist(u[0], u[1], ya.cx + 0.5, ya.cy + 0.5) < 2)) { fx = ya.cx + 0.5; fy = ya.cy + 0.5; }
      else { const s = sitio(cx, cy, 2, 2, 4); if (s) { pone(id, elegir(vs), s[0], s[1], id === 'par_cadaver' || id === 'sel2_cadaver' ? 3 : 2, 2, false); fx = s[0] + 0.5; fy = s[1] + 0.5; } }
      if (fx) { const dn = rodea(l, fx, fy, 1.0, 'come'); for (const m of dn) if (BESTIAS.has(sp(m))) m.qh!.q = 'desgarra'; if (dn.length) { dn[0].qh!.voz = true; muertos++; (z as any).__sangreVida = [...((z as any).__sangreVida ?? []), [fx, fy, dn.length]]; } }
    } else if (que === 'reza') {
      const jefe = g.find((m) => m.calidad >= 2), alt = cercano(ALTAR, cx, cy, 7); let fx = 0, fy = 0, r = 2.0;
      if (jefe && !jefe.qh) { fx = jefe.x; fy = jefe.y; r = 1.9; jefe.qh = { q: 'quieto', fx: cx, fy: cy, dir: dirA(cx - jefe.x, cy - jefe.y), t: 0, f: 0, prox: 99, dur: 0 }; jefe.ronda = undefined; }
      else if (alt) { fx = alt.cx + 0.5; fy = alt.cy + 0.5; r = Math.max(alt.hw, alt.hh) / 2 + 0.95; }
      else if (ritos < 3) {
        const gr = !abierta && z.acto !== 7 && rz.length >= 2 ? sitio(cx, cy, 3, 3, 3.5) : null, ch1 = gr ? null : sitio(cx, cy, 1, 1, 3);
        if (gr) { pone('inf2_pentaculo', R() < 0.5 ? 'velas' : 'sangre', gr[0], gr[1], 5, 5, false); fx = gr[0] + 0.5; fy = gr[1] + 0.5; r = 2.7; ritos++; }
        else if (ch1) { pone('cem_velas', elegir(['muchas', 'con_calavera', 'tres']), ch1[0], ch1[1], 1, 1, false); fx = ch1[0] + 0.5; fy = ch1[1] + 0.5; r = 1.15; ritos++; }
      }
      if (fx) { const dn = rodea(rz.slice(0, 5), fx, fy, r, 'reza', undefined, alt && alt.bloquea ? 2.2 : 6.3); if (alt?.bloquea) void 0; if (dn.length) dn[0].qh!.voz = true; }
    } else if (que === 'fuego') {
      let f = cercano(FUEGO, cx, cy, 9); if (f && usados.some((u) => dist(u[0], u[1], f!.cx + 0.5, f!.cy + 0.5) < 3.4)) f = null;
      if (!f && (abierta || R() < 0.5) && V.fogatas < 5 && z.acto !== 7) { const [id, v, n] = FOGATA[z.acto] ?? FOGATA[1], s = sitio(cx, cy, n, n, 4); if (s) { f = pone(id, v, s[0], s[1], n, n, true); V.fogatas++; } }
      if (f) {
        const fx = f.cx + (f.hw % 2 ? 0.5 : 0), fy = f.cy + (f.hh % 2 ? 0.5 : 0), r = Math.max(f.hw, f.hh) / 2 + 0.8, l = ch.slice(0, 5), dn = rodea(l, fx, fy, r, 'fuego');
        dn.forEach((m, i) => { if (i && DUERMEN.has(sp(m)) && R() < 0.3) m.qh!.q = 'duerme'; else if (i % 3 === 2) m.qh!.q = 'charla'; }); if (dn.length) dn[0].qh!.voz = true;
      } else for (let i = 0; i + 1 < ch.length; i += 2) { const a = ch[i], b = ch[i + 1], q = libreCerca(z, a.x + 1.2, a.y), x = q[0] + 0.5, y = q[1] + 0.5; if (dist(a.x, a.y, x, y) > 2.4 || !lineaPasable(z, a.x, a.y, x, y)) continue; toma(a, 'charla', a.x, a.y, x, y); toma(b, 'charla', x, y, a.x, a.y); b.qh!.voz = true; if (oscura && RONDAN.has(sp(a)) && R() < 0.75) a.qh!.antorcha = true; } // (en lo oscuro uno de los dos sostiene la antorcha)
    }
    // los brutos que quedaron de pie: la mitad duerme
    for (const m of com) if (!m.qh && m.estado !== 'surgir' && BRUTOS.has(sp(m)) && DUERMEN.has(sp(m)) && R() < 0.6 && !mojado(z, m.x, m.y)) { toma(m, 'duerme', m.x, m.y, m.x + DV[m.dir][0], m.y + DV[m.dir][1]); m.qh!.voz = true; }
  }
  // (a quien le quedó algo encima, el de su grupo que no entró en la rueda: al borde, a lo libre más cercano)
  for (const m of ms as Mv[]) if (!pasable(z, m.x, m.y)) { const q = libreCerca(z, m.x - 0.5, m.y - 0.5); m.x = m.ox = q[0] + entre(0.4, 0.6); m.y = m.oy = q[1] + entre(0.4, 0.6); }
  // (el que duerme ronca, y va echado a lo largo de los ejes del piso: de punta a la cámara no se lee que está acostado)
  for (const m of ms as Mv[]) if (m.qh?.q === 'duerme') { m.qh.voz = true; const k = RUMBOS.indexOf(m.qh.dir); if (k % 2) m.dir = m.qh.dir = RUMBOS[(k + (m.id % 2 ? 1 : 7)) % 8]; }
}
const S2 = Math.SQRT1_2, DV: Record<string, [number, number]> = { se: [1, 0], s: [S2, S2], so: [0, 1], o: [-S2, S2], no: [-1, 0], n: [-S2, -S2], ne: [0, -1], e: [S2, -S2] };

// ------------------------------------------------------------------ mientras no te ven, y cómo se levantan
type Deps = { mover: (j: Juego, e: Ent, tx: number, ty: number, vel: number, dt: number, ultimo?: boolean) => boolean; sonar: (j: Juego, id: string, x: number, y: number, vol?: number, tono?: number) => void; voz: (j: Juego, m: Monstruo, q: any, vol?: number) => boolean; particulas: (j: Juego, x: number, y: number, n: number, tipo: any, color: string, fuerza?: number, z?: number) => void; mancha: (j: Juego, m: any) => void };
let D: Deps | null = null;
export function depsVida(d: Deps) { D = d; }
/** Hasta dónde ve el que está en lo suyo (el que duerme, casi nada; la ronda, como siempre). */
const VISTA: Partial<Record<Que, number>> = { come: 6.6, desgarra: 7.4, reza: 7.4, fuego: 8.6, charla: 9.2, duerme: 3.4, huesos: 4.2, quieto: 11 };
export const vistaVida = (m: Monstruo, v: number) => { if (G.__ciegos) return 0; const q = (m as Mv).qh; return q ? Math.min(v, VISTA[q.q] ?? v) : v; };
const LEVANTA: Partial<Record<Que, number>> = { come: 0.46, reza: 0.52, fuego: 0.5, duerme: 0.95 };
/** Antes de su turno: si algo lo despertó se levanta (y hasta que no está de pie no viene). Devuelve true mientras tanto. */
export function pasoVida(j: Juego, m0: Monstruo, dt: number): boolean {
  const m = m0 as Mv, q = m.qh; if (!q) return false;
  if (q.alza === undefined) {
    if (m.estado !== 'perseguir' && m.estado !== 'huir' && m.acc !== 'herido' && !(m.mira && q.q !== 'vela')) return false;
    if (q.antorcha) { vidaDe(j.zona).caidas.push({ x: m.x + 0.35, y: m.y + 0.2, t0: j.t }); D?.sonar(j, 'antorcha_cae', m.x, m.y, 0.8); m.qh = undefined; return false; }
    if (q.q === 'huesos') { m.qh = undefined; m.surgiendo = m.surgeT = 0.85 + (m.id % 5) * 0.07; m.acc = 'morir' as any; m.t = 0; D?.sonar(j, 'huesos_alza', m.x, m.y, 0.85); return false; }
    const d = LEVANTA[q.q]; if (!d) { m.qh = undefined; return false; }
    q.alza = 0; q.dur = d + (m.id % 4) * 0.05; m.camino = null; if (q.q === 'come') D?.particulas(j, m.x, m.y, 3, 'sangre', '#7a0808', 0.7, 22);
  }
  q.alza += dt; m.acc = 'quieto'; m.t = 0; m.camino = null;
  if (q.alza < q.dur) return true;
  m.qh = undefined; if (!m.espera && (m.alerta ?? 0) > 0.1) m.alerta = 0.1; return false;
}
/** Dormido o en lo suyo (la rama de los que no te vieron): se queda en su sitio y suena. True si no tiene que deambular. */
export function quietoVida(j: Juego, m0: Monstruo, dt: number): boolean {
  const m = m0 as Mv; if (m.festin) { if (j.heroe.muerto) return festinHeroe(j, m, dt); m.festin = undefined; } if (m.mira) return pasoMira(j, m, dt);
  const q = m.qh; if (!q || q.q === 'vela') return false;
  q.t += dt; m.estado = 'dormido'; m.acc = 'quieto'; m.dir = q.dir; m.camino = null; (m as any).ronda = undefined;
  if (q.q === 'quieto') { if (q.t > q.prox) m.qh = undefined; return true; }
  const h = j.heroe, d = dist(m.x, m.y, h.x, h.y);
  if ((q.q === 'come' || q.q === 'desgarra') && d < 16 && R() < dt * 2.2) D?.particulas(j, q.fx + entre(-0.3, 0.3), q.fy + entre(-0.3, 0.3), 1, 'sangre', '#7a0808', 0.6, 8);
  if (q.voz && d < 17) { q.prox -= dt; if (q.prox <= 0) { const k = SUENA[q.q]; if (!k) q.prox = 9; else { q.prox = entre(k[2], k[3]); D?.sonar(j, k[0], m.x, m.y, k[1], q.q === 'duerme' ? Math.pow(1 / Math.max(0.7, m.escala ?? 1), 0.4) : 1); } } }
  return true;
}
/** Lo que se oye: [sonido, volumen, cada cuánto]. */
const SUENA: Partial<Record<Que, [string, number, number, number]>> = { come: ['v_comen', 0.62, 0.9, 1.9], desgarra: ['v_comen', 0.7, 0.8, 1.7], reza: ['v_rezo', 0.5, 3.6, 5.2], fuego: ['v_murmullo', 0.5, 2.2, 4.6], charla: ['v_murmullo', 0.55, 1.8, 3.8], duerme: ['v_ronquido', 0.6, 2.7, 2.9] };

// ------------------------------------------------------------------ el ruido
/** Algo se rompió en (x, y): de los grupos que lo oyen (hasta dos) uno va a mirar, busca un momento y vuelve. Al que duerme hay que hacérselo cerca. */
export function ruidoVida(j: Juego, x: number, y: number, r = 9) {
  if (vidaVieja() || j.zona.tipo === 'pueblo') return;
  const mejor = new Map<number, [Mv, number]>();
  for (const m of j.monstruos as Mv[]) {
    if (m.muerto || m.dueno || m.calidad >= 1 || m.def.jefe || m.camp == null || m.mira || (m.estado !== 'dormido' && m.estado !== 'deambular') || (m as any).fm?.estatua) continue;
    const d = dist(m.x, m.y, x, y), k = m.qh?.q === 'duerme' || m.qh?.q === 'huesos' ? 0.35 : 1; if (d > r * k) continue; const b = mejor.get(m.camp); if (!b || d < b[1]) mejor.set(m.camp, [m, d]);
  }
  for (const [m] of [...mejor.values()].sort((a, b) => a[1] - b[1]).slice(0, 2)) { m.mira = { x, y, ox: m.x, oy: m.y, fase: 'va', t: -entre(0.15, 0.6) }; D?.voz(j, m, 'ocio', 0.8); }
}
function pasoMira(j: Juego, m: Mv, dt: number): boolean {
  const q = m.mira!; q.t += dt; m.estado = 'deambular'; if (q.t < 0) { m.acc = 'quieto'; m.dir = dirA(q.x - m.x, q.y - m.y); return true; }
  if (q.fase === 'va') { if (dist(m.x, m.y, q.x, q.y) < 1.5 || q.t > 7 || D!.mover(j, m, q.x, q.y, m.vel * 0.6, dt, true)) { q.fase = 'mira'; q.t = 0; m.acc = 'quieto'; } else m.acc = 'caminar'; }
  else if (q.fase === 'mira') { m.acc = 'quieto'; if (Math.floor(q.t / 0.75) !== Math.floor((q.t - dt) / 0.75)) m.dir = RUMBOS[(RUMBOS.indexOf(m.dir) + (R() < 0.5 ? 1 : 7)) % 8]; if (q.t > 2.8) { q.fase = 'vuelve'; q.t = 0.001; } }
  else if (dist(m.x, m.y, q.ox, q.oy) < 0.7 || q.t > 8 || D!.mover(j, m, q.ox, q.oy, m.vel * 0.45, dt, true)) { m.mira = undefined; m.acc = 'quieto'; } else m.acc = 'caminar';
  return true;
}

// ------------------------------------------------------------------ cuando caes
/** El héroe cayó: los que comen (hasta cuatro, a 11 casillas) se le arriman y se arrodillan; los de más cerca se quedan mirando. True si este ya tiene qué hacer. */
export function festinHeroe(j: Juego, m0: Monstruo, dt: number): boolean {
  const m = m0 as Mv, h = j.heroe as any; if (vidaVieja() || m.dueno || m.def.jefe || m.def.ia === 'jefe' || m.congelado > 0) return false;
  if (h.festinEn !== h.murioEn) {
    h.festinEn = h.murioEn; let n = 0;
    const l = (j.monstruos as Mv[]).filter((o) => !o.muerto && !o.dueno && !o.def.jefe && o.estado !== 'surgir' && !o.qh && dist(o.x, o.y, h.x, h.y) < 11).sort((a, b) => dist(a.x, a.y, h.x, h.y) - dist(b.x, b.y, h.x, h.y));
    for (const o of l) { o.festin = undefined; o.objetivo = null; if ((COMEN.has(o.def.sprite) || BESTIAS.has(o.def.sprite)) && n < 4 && lineaLibre(j.zona, o.x, o.y, h.x, h.y)) { o.festin = { a: Math.atan2(o.y - h.y, o.x - h.x), t: -0.5 - n * 0.35 }; n++; } }
    // que no se amontonen del mismo lado
    const f = l.filter((o) => o.festin).sort((a, b) => a.festin!.a - b.festin!.a); for (let i = 1; i < f.length; i++) if (f[i].festin!.a - f[i - 1].festin!.a < 1.1) f[i].festin!.a = f[i - 1].festin!.a + 1.1;
    if (n) D?.mancha(j, { x: h.x, y: h.y, r: 0.5, rmax: 1.5, color: '#4a0806', t: 0, tipo: 'sangre', forma: 'charco', pal: 'rojo', sem: 3 });
    // (en 3D) el que no come y quedó encima se aparta: se tiene que ver a quién se están comiendo
    if ((globalThis as any).__acto3d) for (const o of l) { const d = dist(o.x, o.y, h.x, h.y); if (o.festin || d > 2.7) continue; o.festin = { a: d > 0.1 ? Math.atan2(o.y - h.y, o.x - h.x) : R() * 6.28, t: -R() * 0.9, r: 3 + R() * 1.1 }; }
    for (const o of l) if (!o.festin && dist(o.x, o.y, h.x, h.y) < 7) { o.estado = 'dormido'; o.qh = { q: 'quieto', fx: h.x, fy: h.y, dir: dirA(h.x - o.x, h.y - o.y), t: 0, f: 0, prox: entre(2.5, 6), dur: 0 }; if (R() < 0.4) D?.voz(j, o, 'alerta', 0.8); }
  }
  const f = m.festin; if (!f) return false;
  f.t += dt; m.estado = 'dormido'; m.objetivo = null; if (f.t < 0) { m.acc = 'quieto'; m.dir = dirA(h.x - m.x, h.y - m.y); return true; }
  const tx = h.x + Math.cos(f.a) * (f.r ?? 0.95), ty = h.y + Math.sin(f.a) * (f.r ?? 0.95);
  if (dist(m.x, m.y, tx, ty) < 0.3 || f.t > 6 || D!.mover(j, m, tx, ty, m.vel * 0.75, dt, true)) { m.festin = undefined; if (f.r) m.qh = { q: 'quieto', fx: h.x, fy: h.y, dir: dirA(h.x - m.x, h.y - m.y), t: 0, f: 0, prox: entre(2.5, 6), dur: 0 }; else if (dist(m.x, m.y, h.x, h.y) < 2) m.qh = { q: BESTIAS.has(m.def.sprite) ? 'desgarra' : 'come', fx: h.x, fy: h.y, dir: dirA(h.x - m.x, h.y - m.y), t: 0, f: R() * 9, prox: 0.1, dur: 0, voz: true }; m.acc = 'quieto'; }
  else m.acc = 'caminar';
  return true;
}
