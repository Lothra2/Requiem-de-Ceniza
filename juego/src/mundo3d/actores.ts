// Quién está en el mundo: cada ser del juego (héroe, enemigos, gente, Thor) con su cuerpo vivo. Acá se traduce lo que decide la lógica (acción, cuánto caminó, cuándo pega, de dónde vino el golpe) a clips, giros, peso, muertes que caen y luces que se llevan en la mano.
import * as T from 'three';
import type { Ent, Juego, Monstruo } from '../juego/mundo';
import { abrirCuerpo, Cuerpo, vestida, type Modelo } from './cuerpo';
import type { Terreno } from './terreno';
import type { Lanza, Luz } from './luz';
import { TIPO } from './materia';
import type { Llamas } from './fuego';
import { METRO } from './medidas';
import { fichaDe, gestosDe, saleDe, type Gesto } from './fichas';

const modelos = new Map<string, { m: Modelo | null; p: Promise<Modelo | null> }>();
export let RAIZ_CUERPOS = import.meta.env.DEV ? '/acto1/cuerpos/' : new URL('../acto1/datos/cuerpos/', document.baseURI).href; export const fijarRaizCuerpos = (r: string) => { RAIZ_CUERPOS = r; };
/** Trae el cuerpo de un ser (una sola vez). */
export function pedirModelo(id: string): Promise<Modelo | null> { let e = modelos.get(id); if (!e) { const n: { m: Modelo | null; p: Promise<Modelo | null> } = { m: null, p: null as any }; n.p = abrirCuerpo(RAIZ_CUERPOS + id + '.c3d').then((m) => (n.m = m)).catch((er) => { console.warn('sin cuerpo', id, String(er).slice(0, 80)); return null; }); modelos.set(id, (e = n)); } return e.p; }
export const modeloDe = (id: string) => modelos.get(id)?.m ?? null;
/** Qué cuerpo le toca a cada monstruo del juego. */
const CUERPO: Record<string, string> = { jefe_verdugo: 'verdugo', jefe_abadesa: 'abadesa' };
/** Mientras un cuerpo no está esculpido, quién hace su papel. */
const SUPLENTE: Record<string, string> = { ahogado: 'zombi', esqueleto_arquero: 'esqueleto', caballero_muerto: 'guardia_corrupto', guardia_corrupto: 'bandido', ballestero_oscuro: 'bandido', monja_hueca: 'penitente', cultista: 'penitente', sin_rostro: 'penitente', sacerdote_caido: 'penitente', aparecida: 'penitente', desollado: 'necrofago', arana_cueva: 'lobo_sombrio', murcielago_gigante: 'necrofago', cangrejo_cripta: 'necrofago', gargola: 'necrofago', arana_reina: 'lobo_sombrio', ogro: 'zombi', carcelero: 'bandido', verdugo: 'zombi' };
const hay = (id: string): boolean => !!fichaDe(id).id || !!modelos.get(id)?.m;
/** El cuerpo de una ficha del juego: el suyo si ya existe, si no el de quien lo suple. */
export function cuerpoDe(sprite: string, id: string): string { let q = CUERPO[sprite] ?? CUERPO[id] ?? (hay(sprite) ? sprite : id); for (let k = 0; k < 4 && !hay(q); k++) q = SUPLENTE[q] ?? 'zombi'; return q; }
export const cuerpoDeMonstruo = (m: Monstruo): string => (m.invocaId === 'thor' ? 'thor' : cuerpoDe(m.def.sprite, m.def.id));

const DIR: Record<string, [number, number]> = { se: [1, 0], s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1] };
const h2 = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, vuelta = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
/** Lo que hacen antes de verte (`vida_monstruos.ts` decide quién, dónde y hasta cuándo): el primer clip que tenga ese cuerpo. */
const QUE: Record<string, string[]> = { come: ['comer', 'desgarrar', 'quieto_2'], desgarra: ['desgarrar', 'comer', 'quieto_2'], reza: ['rezar', 'azotarse', 'quieto_2'], fuego: ['cuclillas', 'quieto'], charla: ['charlar', 'quieto_2'], duerme: ['dormir', 'echado', 'cuclillas', 'quieto'] };
export interface Suceso { tipo: 'pisa' | 'golpe' | 'cae' | 'rompe' | 'gesto'; x: number; y: number; z: number; f: number; a: Actor; /** el momento del clip (las gotas que sacude, la brasa que sopla) */ ev?: string }

export class Actor {
  c: Cuerpo; L: Lanza; x: number; z: number; y = 0; giro: number; private acc = ''; private tAnt = 0; private rx = 0; private rz = 0; v = 0; private golpe = 1; private pisoL = 0; muerto = false; tMuerto = 0; private reposo = 0; private yaSalio = false; fuera = false; luces: { h: string; c: [number, number, number]; r: number; y: number; /** radio de su llama (0: la trae la malla) */ ll: number; g: number }[] = []; elem = ''; pesado: number; quema = 0; hielo = 0; private hF = 0;
  constructor(public e: Ent, public id: string, md: Modelo, op: { tipo?: number; grupos?: number; tinte?: [number, number, number]; talla?: number } = {}) {
    const s = e.id * 7 + 13, F = fichaDe(id), V: any[] = Array.isArray(F.variantes) ? F.variantes : F.variantes ? Object.values(F.variantes) : []; let g = op.grupos ?? 0xffffffff, tv = 1; const asp = (e as any).aspectoThor; if (op.grupos === undefined && id === 'thor' && V.length) { g = 1; for (const q of V[Math.max(0, Math.min(V.length - 1, asp ?? 0))].grupos as number[]) g |= 1 << q; } else if (op.grupos === undefined && V.length) { const pesos = V.map((v) => v.prob ?? v.peso ?? 1), tot = pesos.reduce((a: number, q: number) => a + q, 0), jefe = ((e as Monstruo).calidad ?? 0) >= 1 ? V.findIndex((v) => (v.prob ?? v.peso ?? 1) === 0) : -1; let r = h2(s, 40) * tot, i = 0; while (i < V.length - 1 && (r -= pesos[i]) > 0) i++; if (jefe >= 0) i = jefe; else if (!pesos[i]) i = 0; if ((e as any).qh?.antorcha) { const k = V.findIndex((v) => v.n === 'antorcha'); if (k >= 0) i = k; } tv = V[i].talla ?? 1; g = 1; for (const q of (Array.isArray(V[i]) ? V[i] : V[i].grupos) as number[]) g |= 1 << q; }
    const t = op.tinte ?? ([0.92 + h2(s, 1) * 0.16, 0.92 + h2(s, 2) * 0.16, 0.92 + h2(s, 3) * 0.16] as [number, number, number]); this.c = new Cuerpo(md, { tipo: op.tipo ?? TIPO.cuerpo, grupos: g >>> 0, tinte: t, talla: tv * (op.talla ?? (0.95 + h2(s, 4) * 0.1)) }); (this.c.o as any).boundingSphere = this.c.esf; this.L = { o: this.c.o, m: this.c.m, s: this.c.s, gs: vestida(md, 1, g >>> 0), esf: this.c.esf } as any; this.gr = g >>> 0; this.malla(1); this.x = e.x; this.z = e.y; this.pesado = F.peso ?? md.json.peso ?? 1; const d = DIR[e.dir] ?? [0, 1]; this.giro = Math.atan2(d[0], d[1]); this.rx = e.x; this.rz = e.y; this.reposo = h2(s, 9) * 9; this.bestia = md.ix.has('lomo_1') || md.ix.has('lomo_2');
    for (const h of md.huesos) if (h.n.startsWith('luz_')) { const q = F.luces?.[h.n] ?? md.json.luces?.[h.n] ?? {}; if (q.grupo && !(g & (1 << q.grupo))) continue; this.luces.push({ h: h.n, c: q.color ?? [2.6, 1.05, 0.28], r: q.alcance ?? 8, y: 0, ll: q.llama ?? 0, g: q.grupo ?? 0 }); }
  }
  private gr = 0; private nivel = -1;
  /** Con cuánto detalle va: 0 lo normal, 1 liviano, 2 el de cerca (si lo tiene). */
  malla(k: number) { const md = this.c.md; if (k === 2 && md.lods.length < 3) k = 0; if (k === this.nivel) return; this.nivel = k; this.c.o.geometry = vestida(md, k, this.gr); }
  get esHeroe() { return this.e.tipo === 'heroe'; }
  /** en la vista de cine: el clip que actúa y en qué segundo va (manda sobre todo lo demás) */ actua: { clip: string; t: number; giro: number } | null = null;
  /** Un paso. Devuelve lo que pasó (pisadas, golpes) para el polvo, el agua y el sonido. */
  paso(dt: number, j: Juego, t: Terreno, viento: [number, number], fino: boolean, sale: Suceso[]) {
    const e = this.e, c = this.c, m = e as Monstruo; const dx = e.x - this.rx, dz = e.y - this.rz, d = Math.hypot(dx, dz); this.rx = e.x; this.rz = e.y; const v = dt > 0 ? Math.min(14, d / dt) : 0; const salto = d > 3; this.v += (v - this.v) * Math.min(1, dt * 10); if (salto) { this.x = e.x; this.z = e.y; this.v = 0; }
    this.x = e.x; this.z = e.y;
    if (e.muerto && !this.muerto) this.muere(j, t, sale); if (this.muerto) { this.tMuerto += dt; if (!e.muerto) this.revive(); }
    if (this.actua) { const A = this.actua; this.giro = A.giro; c.ladeo = c.inclina = 0; if (c.arriba.c.n !== A.clip) c.pon(A.clip, 0); c.arriba.vel = 0; c.arriba.t = Math.min(c.arriba.c.dur - 1e-3, Math.max(0, A.t)); this.acc = 'quieto'; } else if (!this.muerto) {
      // hacia dónde mira: camina hacia donde va, pega hacia su blanco, ronda sin darle la espalda, y lo suyo (el muerto, la fogata, el rito) de frente
      const ata = e.acc === 'atacar' || e.acc === 'lanzar', ob = (m.objetivo ?? null) as Ent | null, D = DIR[e.dir] ?? [0, 1], q = e as any, qh = q.qh, cad = q.fm?.come?.fase === 'come' ? q.fm.come.cad : null, ag = (j as any).agarre, dO = ob ? Math.hypot(ob.x - e.x, ob.y - e.y) : 99, anda = d > 0.004 && !salto && this.v > 0.5 && !q.man; let g: number; this.deLado = 0; this.acecha = false; this.huele = this.id === 'thor' && Math.floor(j.t / 7) % 3 === 0;
      if (qh && qh.q !== 'vela' && qh.q !== 'duerme' && qh.q !== 'quieto' && Math.hypot(qh.fx - e.x, qh.fy - e.y) > 0.15) g = Math.atan2(qh.fx - e.x, qh.fy - e.y); else if (cad) g = Math.atan2(cad.x - e.x, cad.y - e.y); else if (ag && ag.m === e && !ag.fin) g = Math.atan2(j.heroe.x - e.x, j.heroe.y - e.y);
      else if (!ata && anda) { g = Math.atan2(dx, dz); if (ob && !this.esHeroe && !m.dueno && m.estado === 'perseguir' && dO < 6.5 && q.fm?.huida?.fase !== 'corre') { const a = Math.atan2(ob.x - e.x, ob.y - e.y), f = vuelta(g - a); this.lado += (f - this.lado) * Math.min(1, dt * 9); if (Math.abs(this.lado) > 0.75) { if (this.bestia) this.acecha = true; else { this.deLado = this.lado; const at = Math.abs(this.lado) > 2.35; g = at || this.c.md.clips.has('rodear_l') ? a : a + this.lado * 0.55; } } } else this.lado = 0; }
      else if (ob && !this.esHeroe && (ata || dO < 9) && m.estado === 'perseguir') g = Math.atan2(ob.x - e.x, ob.y - e.y); else if (q.apunta) g = Math.atan2(q.apunta[0] - e.x, q.apunta[1] - e.y); else g = Math.atan2(D[0], D[1]);
      const f = vuelta(g - this.giro), k = (this.esHeroe ? 15 : 8.5) / Math.max(0.8, this.pesado), gir = f * (1 - Math.exp(-k * dt)); this.giro = vuelta(this.giro + gir); const vg = dt > 0 ? gir / dt : 0; c.ladeo += (Math.max(-0.16, Math.min(0.16, -vg * 0.012 * Math.min(1, this.v / 3))) - c.ladeo) * Math.min(1, dt * 7); c.inclina += (Math.max(-0.05, Math.min(0.13, this.v * 0.014 - 0.01)) * (this.esHeroe ? 0.8 : 0.6) - c.inclina) * Math.min(1, dt * 5);
      this.anima(dt, d, sale, t, j);
    }
    if (!this.muerto) this.mirada(dt, j, t); else { c.mira = null; c.cuesta = c.cuestaL = 0; }
    // el empujón del golpe: el cuerpo cede hacia donde lo llevó
    let ex = 0, ez = 0; const s = e.sacud; if (s && !this.muerto) { const q = (j.t - s.t) / 0.24; if (q >= 0 && q < 1) { const k = (1 - q) * (1 - q) * 0.42 * (s.k ?? 1); ex = s.dx * k; ez = s.dy * k; } }
    const X = this.x + ex, Z = this.z + ez, piso = t.altura(X, Z); if (!this.y || Math.abs(piso - this.y) > 2) this.y = piso; this.y += (piso - this.y) * Math.min(1, dt * 16); c.x = X; c.z = Z; c.y = this.y + ((e as any).alto ?? 0) / 16; c.giro = this.giro; c.o.visible = this.visible; if (!this.visible) return;
    c.paso(dt, { vx: dt > 0 ? dx / dt : 0, vz: dt > 0 ? dz / dt : 0, viento, tela: fino, t }); const u = c.u; { const de = e.destello > 0 ? Math.min(1, e.destello * 6) : 0, B = u.uBano.value as T.Vector4; B.set(1, 0.8, 0.66, de * 0.5); if (e.veneno > 0 && de <= 0) B.set(0.25, 0.62, 0.12, 0.22); } this.hielo += ((e.congelado > 0 ? 1 : e.frio > 0 ? 0.45 : 0) - this.hielo) * Math.min(1, dt * 7); u.uEstados.value.set(this.quema, this.hielo, 0, this.hF); if (e.vida < e.vidaMax * 0.6) this.hF = Math.max(this.hF, Math.min(0.75, 1 - e.vida / e.vidaMax)); if (this.elem === 'fuego') this.quema = Math.min(1, this.quema + dt * 1.6);
  }
  visible = true; private lado = 0; private bestia = false; private mg = 0; private ma = 0; private mw = 0; private ve: { x: number; y: number; z: number } | null = null; private veT = 0;
  /** La cabeza busca a quien importa (el enemigo a su presa, la arcanista al que viene, Thor a la arcanista) y las bestias se acuestan en la cuesta. */
  private mirada(dt: number, j: Juego, t: Terreno) {
    const e = this.e, m = e as Monstruo, c = this.c, q = e as any; this.veT -= dt;
    if (this.veT <= 0) { this.veT = 0.25 + Math.random() * 0.15; let b: Ent | null = null; if (this.esHeroe) { let bd = 8.5; for (const o of j.monstruos) if (!o.muerto && !o.dueno && o.estado === 'perseguir') { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; b = o; } } } else if (this.id === 'thor') { let bd = 9; for (const o of j.monstruos) if (!o.muerto && !o.dueno && o !== m) { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < bd) { bd = d; b = o; } } b ??= j.heroe; } else if (m.estado === 'perseguir' && (!q.qh || q.qh.alza > 0.15)) b = m.objetivo as Ent | null; this.veA = b; }
    const b = this.veA; let g = 0, a = 0, w = 0; if (b && !(this.gesto && this.gesto !== 'contento') && !this.actua) { const dx = b.x - e.x, dz = b.y - e.y, l = Math.hypot(dx, dz), f = vuelta(Math.atan2(dx, dz) - this.giro); if (l > 0.5) { g = Math.max(-1.15, Math.min(1.15, f)); const yo = c.md.alto * METRO * c.talla * 0.88, el = (b === j.heroe ? 3.5 : 3) + t.altura(b.x, b.y) - this.y; a = Math.max(-0.5, Math.min(0.55, Math.atan2(el - yo, l))); w = Math.max(0, Math.min(1, (2.3 - Math.abs(f)) / 0.7)) * (e.acc === 'atacar' || e.acc === 'lanzar' ? 0.35 : e.acc === 'herido' ? 0.3 : 0.9); } }
    const k = Math.min(1, dt * 7); this.mw += (w - this.mw) * k; if (w > 0.01) { this.mg += (g - this.mg) * k; this.ma += (a - this.ma) * k; } c.mira = this.mw > 0.02 ? { giro: this.mg, alza: this.ma, w: this.mw } : null; void this.ve;
    if (this.bestia) { const L = 0.95 * c.talla, sx = Math.sin(this.giro), cx = Math.cos(this.giro), x = this.x, z = this.z, k2 = Math.min(1, dt * 9); const f = Math.atan2(t.altura(x + sx * L, z + cx * L) - t.altura(x - sx * L, z - cx * L), 2 * L), s = Math.atan2(t.altura(x + cx * 0.45, z - sx * 0.45) - t.altura(x - cx * 0.45, z + sx * 0.45), 0.9); c.cuesta += (Math.max(-0.6, Math.min(0.6, f)) - c.cuesta) * k2; c.cuestaL += (Math.max(-0.4, Math.min(0.4, s)) * 0.7 - c.cuestaL) * k2; }
  }
  private veA: Ent | null = null;
  private clipDe(q: string[]): string { for (const n of q) if (this.c.md.clips.has(n)) return n; return this.c.arriba.c.n; }
  /** Los momentos del clip que corre solo (pisar, azotarse, aullar, sacudirse): se avisan una vez, al pasar por ellos. */
  private momentos(sale: Suceso[]) { const k = this.c.arriba, D = k.c.dur, a = this.evC === k.c ? this.evT : k.t - 1e-3, b = k.t; this.evC = k.c; this.evT = b; if (b <= a) return; for (const q in k.c.ev) { const u = k.c.ev[q]; if (k.c.bucle ? Math.floor((b - u) / D) > Math.floor((a - u) / D) : a < u && b >= u) sale.push({ tipo: 'gesto', x: this.x, y: this.y, z: this.z, f: 1, a: this, ev: q }); } }
  private evC: unknown = null; private evT = 0;
  /** Corre un clip en bucle (o dale que dale si no lo es), arrancando cada uno en su momento. */
  private sostiene(n: string, mez: number, sale: Suceso[], vel = 1) { const c = this.c; const ap = fichaDe(this.id).apagaEn?.[n] as number[] | undefined; if (ap) for (const q of ap) if (this.gr & (1 << q)) { this.grupo(q, false); this.sueltos |= 1 << q; } if (c.arriba.c.n !== n || c.acabo) { const k = c.md.clips.get(n)!; c.pon(n, this.nacio ? mez : 0, k.bucle ? h2(this.e.id, 51) * k.dur : 0, vel); } c.arriba.vel = vel; this.momentos(sale); }
  /** Vuelve a tomar lo que había dejado a un lado (la hoja del que se calentaba las manos). */
  private recoge() { for (let q = 1; q < 32; q++) if (this.sueltos & (1 << q)) this.grupo(q, true); this.sueltos = 0; } private sueltos = 0;
  /** Lo suyo, lo que no es caminar ni pegar a secas: comer, rezar, calentarse, dormir, levantarse, azotarse, agarrar. Devuelve true si ya decidió. */
  private loSuyo(dt: number, j: Juego, sale: Suceso[]): boolean {
    const e = this.e as any, c = this.c, md = c.md, q = e.qh, fm = e.fm; void dt;
    if (q && q.q !== 'vela' && q.q !== 'quieto' && e.acc === 'quieto') {
      const L = QUE[q.q] ?? ['quieto_2'], n = this.clipDe(L.concat('quieto'));
      if (q.alza !== undefined) { const s = saleDe(this.id, n); if (md.clips.has(s)) { if (c.arriba.c.n !== s) c.pon(s, 0.08); c.arriba.vel = 0; const f = Math.min(1, q.alza / Math.max(0.1, q.dur)); c.arriba.t = f * c.arriba.c.dur; if (f >= (fichaDe(this.id).vuelveEn?.[s] ?? 0)) this.recoge(); } else if (c.arriba.c.n !== 'alerta' && md.clips.has('alerta')) c.pon('alerta', Math.min(0.35, q.dur * 0.7)); return true; }
      if (/^quieto/.test(n)) return false; this.sostiene(n, 0.35, sale, 0.92 + h2(e.id, 52) * 0.16); return true;
    }
    if (fm?.frenesi?.fase === 'azota' && md.clips.has('azotarse')) { this.sostiene('azotarse', 0.1, sale, 2.2); return true; }
    if (fm?.come?.fase === 'come' && md.clips.has('comer')) { this.sostiene('comer', 0.16, sale, 1.5); return true; }
    const ag = (j as any).agarre; if (ag && ag.m === e && !ag.fin && md.clips.has('agarrar') && e.acc !== 'atacar' && e.acc !== 'herido') { this.sostiene('agarrar', 0.12, sale); return true; }
    return false;
  }
  /** Un gesto suelto (la espera de la ficha, un amague): corre hasta que acaba o hasta que algo lo saca. */
  private hace(g: Gesto) { this.gesto = this.gestoAnt = g.clip; const k = this.c.md.clips.get(g.clip)!; this.gestoT = k.bucle ? k.dur * Math.round(g.veces[0] + Math.random() * (g.veces[1] - g.veces[0])) : k.dur; this.c.pon(g.clip, g.mezcla); }
  private anima(dt: number, d: number, sale: Suceso[], t: Terreno, j: Juego) {
    const e = this.e, c = this.c, md = c.md, seguido = e.acc === this.acc && e.acc === 'atacar', nuevo = e.acc !== this.acc || ((e.acc === 'atacar' || e.acc === 'lanzar' || e.acc === 'herido') && e.t < this.tAnt - 0.05); this.acc = e.acc; this.tAnt = e.t; const con = (n: string, mez: number) => { if (nuevo || c.arriba.c.n !== n) c.pon(n, mez); };
    { const q = e as any; if (q.surgiendo > 0 && md.clips.has('surgir')) { const k = md.clips.get('surgir')!; if (c.arriba.c !== k) c.pon('surgir', 0); c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, (1 - q.surgiendo / Math.max(0.2, q.surgeT ?? 1)) * k.dur); this.momentos(sale); return; } }
    if (e.congelado > 0) { c.arriba.vel = 0; return; } if (e.aturdido > 0 && md.clips.has('aturdido')) { con('aturdido', 0.12); return; }
    { const q = (e as any).qh; if (q?.antorcha) this.ronda = true; else if (this.ronda) { this.ronda = false; this.grupo(1, false); } }
    if (this.loSuyo(dt, j, sale)) { this.andaba = ''; this.gesto = ''; this.nacio = true; return; } this.nacio = true; if (this.sueltos) this.recoge();
    { const es = (e as Monstruo).estado as string | undefined; if (es && es !== this.estado) { if (es === 'perseguir' && this.estado && md.clips.has('alerta') && e.acc === 'quieto') { c.pon('alerta', 0.1); this.avisa = md.clips.get('alerta')!.dur; this.gesto = ''; } this.estado = es; } if (this.avisa > 0) { this.avisa -= dt; if (e.acc === 'quieto' && c.arriba.c.n === 'alerta') return; } }
    if (e.acc === 'caminar' || e.acc === ('correr' as any)) {
      this.gesto = ''; const huye = (e as any).fm?.huida?.fase === 'corre' && md.clips.has('huir'), de = this.deLado, atras = Math.abs(de) > 2.35;
      // la marcha que mejor le queda a lo que avanza de verdad (caminar, trotar, galopar, de costado sin darte la espalda): los pies nunca patinan
      let n = 'quieto', mejor = 9; if (huye) n = 'huir'; else if (de && !atras && md.clips.has('rodear_l')) n = de > 0 ? 'rodear_l' : 'rodear_r'; else if (this.acecha && md.clips.has('acechar') && this.v < 1.9) n = 'acechar'; else if (this.huele && md.clips.has('olfatear') && this.v < 2) n = 'olfatear'; else for (const q of ['caminar', 'correr', 'galopar']) { const k = md.clips.get(q); if (!k || !k.zancada) continue; const r = Math.abs(Math.log(Math.max(0.2, this.v) / ((k.zancada * c.talla) / k.dur))) * (this.andaba === q ? 0.72 : 1); if (r < mejor) { mejor = r; n = q; } }
      const k = md.clips.get(n); if (!k) return; const cambia = this.andaba !== n || nuevo; this.andaba = n; if (c.arriba.c !== k) { const f = this.fase; c.pon(n, cambia ? 0.18 : 0.1, f * k.dur); } const va = (d / Math.max(0.2, (k.zancada || 2) * c.talla)) * (atras && n === 'caminar' ? -1 : 1); this.fase = (((this.fase + va) % 1) + 1) % 1; c.arriba.vel = 0; c.arriba.t = this.fase * k.dur;
      // las pisadas: en el momento en que el pie apoya
      for (const [q, w] of [['pie_l', 0], ['pie_r', 1], ['pie_dl', 0], ['pie_dr', 1], ['pie_tl', 0], ['pie_tr', 1]] as const) { const ev = k.ev[q]; if (ev === undefined) continue; const u = ev / k.dur, a = this.pisoL, b = this.fase; if (va >= 0 ? (a <= b && a < u && b >= u) || (a > b && (u > a || u <= b)) : (b <= a && b < u && a >= u) || (b > a && (u > b || u <= a))) sale.push({ tipo: 'pisa', x: this.x + (w ? 0.12 : -0.12), y: this.y, z: this.z, f: Math.min(1, this.v / 6), a: this }); } this.pisoL = this.fase; this.quietoT = 0; return;
    }
    this.andaba = '';
    if (e.acc === 'atacar' || e.acc === 'lanzar') { this.gesto = ''; this.quietoT = 0; if (nuevo) { const po = this.esHeroe && e.acc === 'lanzar' ? fichaDe(this.id).poderes?.[(e as any).habActual] : undefined, man = (e as any).man?.tipo as string | undefined; let n = po && md.clips.has(po) ? po : man && /salto/.test(man) && md.clips.has('salto') ? 'salto' : man && /embestida/.test(man) && md.clips.has('lanzarse') ? 'lanzarse' : ''; if (!n && e.acc === 'lanzar') n = this.clipDe(['lanzar', 'atacar_1']); if (!n) { const L = gestosDe(this.id, 'atacar', ['atacar_1', 'atacar_2', 'atacar_3']).filter((g) => md.clips.has(g.clip)); if (this.esHeroe || L.every((g) => g.prob === L[0].prob)) { this.golpe = (this.golpe + 1) % Math.max(1, L.length); n = L[this.golpe]?.clip ?? c.arriba.c.n; if (seguido && md.clips.has(n + '_sigue')) n += '_sigue'; } else { let r = Math.random() * L.reduce((a, g) => a + g.prob, 0); n = L[L.length - 1].clip; for (const g of L) if ((r -= g.prob) <= 0) { n = g.clip; break; } } } c.pon(n, 0.08); this.yaSalio = false; } const k = c.arriba.c, g = k.ev.golpe ?? k.ev.suelta ?? k.dur * 0.45, D = Math.max(0.05, e.dur), G = Math.max(0.03, Math.min(D * 0.95, e.golpeEn || D * 0.45)), u = e.t < G ? (e.t / G) * g : g + ((e.t - G) / Math.max(0.05, D - G)) * (k.dur - g); c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, u); if (!this.yaSalio && e.t >= G) { this.yaSalio = true; sale.push({ tipo: 'golpe', x: this.x, y: this.y, z: this.z, f: 1, a: this }); } return; }
    if (e.acc === 'herido') { this.gesto = ''; if (nuevo) { const s = e.sacud; let n = 'herido_f'; if (s) { const a = vuelta(Math.atan2(s.dx, s.dy) - this.giro); n = Math.abs(a) < 0.9 ? 'herido_b' : Math.abs(a) > 2.2 ? 'herido_f' : a > 0 ? 'herido_r' : 'herido_l'; } c.pon(this.clipDe([n, 'herido_f', 'herido_b']), 0.05); } const k = c.arriba.c; c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, (e.t / Math.max(0.08, e.dur || 0.3)) * k.dur); return; }
    // quieto: respira, y cada tanto hace lo suyo
    const pelea = (e as Monstruo).estado === 'perseguir'; this.quietoT += dt; if (this.id === 'thor' && this.perro(j, dt, sale)) return;
    if (this.gesto && c.arriba.c.n === this.gesto) { this.gestoT -= dt; this.momentos(sale); if (this.gestoT > 0 && (!pelea || this.gesto === 'finta')) return; this.gesto = ''; c.pon('quieto', 0.3); return; }
    if (pelea) { const m = e as Monstruo, ob = m.objetivo as Ent | null; if (md.clips.has('finta') && ob && m.cd > 0.7 && (this.reposo -= dt) <= 0) { this.reposo = 2.2 + Math.random() * 3.4; if (Math.hypot(ob.x - e.x, ob.y - e.y) < 3.4) { this.hace(gestosDe(this.id, 'finta', ['finta'])[0]); return; } } }
    else { this.reposo -= dt; if (this.reposo <= 0) { const L = gestosDe(this.id, 'espera', ['quieto_2', 'quieto_3', 'quieto_4']).filter((g) => md.clips.has(g.clip)), M = L.length > 1 ? L.filter((g) => g.clip !== this.gestoAnt) : L; const g = M[Math.floor(Math.random() * M.length)]; if (g) { this.reposo = g.cada[0] + Math.random() * (g.cada[1] - g.cada[0]); this.hace(g); return; } this.reposo = 9; } }
    if (c.arriba.c.n !== 'quieto') c.pon('quieto', 0.22, this.reposo % 1); void t;
  }
  /** Thor quieto: a los pocos segundos se sienta al lado, junto al fuego se echa, y gruñe si hay alguien a la vista. */
  private perro(j: Juego, dt: number, sale: Suceso[]): boolean {
    const c = this.c, md = c.md, h = j.heroe, n = c.arriba.c.n; let malo = 99; for (const m of j.monstruos) if (!m.muerto && !m.dueno && m !== this.e) malo = Math.min(malo, Math.hypot(m.x - this.x, m.y - this.z)); void dt;
    if ((this.e as any).cdLadrido > 13.1 && md.clips.has('ladrar')) { if (n !== 'ladrar') c.pon('ladrar', 0.08); this.momentos(sale); this.gesto = ''; return true; }
    if (malo < 10 && md.clips.has('gruñir')) { this.gesto = ''; this.quietoT = Math.min(this.quietoT, 1); if (n !== 'gruñir') c.pon('gruñir', 0.2); return true; }
    if (n === 'gruñir') { c.pon('contento', 0.2); this.gesto = 'contento'; this.gestoT = 2.1; return true; }
    if (this.gesto) return false; const cerca = Math.hypot(h.x - this.x, h.y - this.z) < 4.5, fuego = this.calor;
    if (this.quietoT > 7 && cerca) { const ec = fuego && md.clips.has('echarse') || this.quietoT > 34, [baja, queda] = ec ? ['echarse', 'echado'] : ['sentarse', 'sentado']; if (!md.clips.has(baja)) return false; if (n === queda) return true; if (n === baja) { if (c.acabo) c.pon(queda, 0.12); return true; } if (n === 'sentado' || n === 'quieto' || n === 'contento') { c.pon(baja, 0.18); return true; } }
    return false;
  }
  /** Hay un fuego cerca (lo dice el mundo). */ calor = false; private nacio = false; private ronda = false; private quietoT = 0; private deLado = 0; private acecha = false; private huele = false;
  private gesto = ''; private gestoAnt = ''; private gestoT = 0; private andaba = ''; private fase = 0; private estado = ''; private avisa = 0;
  private muere(j: Juego, t: Terreno, sale: Suceso[]) {
    this.muerto = true; this.tMuerto = 0; if (this.sueltos) this.recoge(); for (const q of (fichaDe(this.id).apagaAlMorir ?? []) as number[]) this.grupo(q, false); const e = this.e as Monstruo, s = e.sacud, el = ((e as any).mElem ?? '') as string; this.elem = el; const f = s ? Math.min(2.4, (s.k ?? 1) * (1 + (s.f ?? 0) * 1.6) * (s.crit ? 1.35 : 1)) : 0.5, dx = s?.dx ?? 0, dz = s?.dy ?? 0; const c = this.c; void t; void j;
    if (this.esHeroe || fichaDe(this.id).cortes === false) { c.pon(this.clipDe(['morir_1']), 0.1); c.arriba.vel = 0.9; return; }
    if (el === 'frio') { sale.push({ tipo: 'rompe', x: this.x, y: this.y, z: this.z, f, a: this }); this.visible = false; this.c.o.visible = false; return; }
    const D = METRO; c.suelta(dx * (2.6 + f * 2.6), 1.1 + f * 1.5, dz * (2.6 + f * 2.6), s ? { x: this.x - dx * 1.2, y: this.y + D * 0.75, z: this.z - dz * 1.2, r: 5.5, f: 4 + f * 3.2 } : null); sale.push({ tipo: 'cae', x: this.x, y: this.y, z: this.z, f, a: this });
  }
  private revive() { this.muerto = false; this.c.muneco = null; this.quema = 0; this.elem = ''; this.visible = true; this.c.pon('quieto', 0.2); }
  /** Las luces que lleva en la mano (antorchas, velas, el cristal de la vara). */
  alumbra(L: Luz[], prio: number, ll: Llamas) { if (!this.visible || this.muerto) return; for (const q of this.luces) { if (q.g && !(this.c.u.uGrupos.value & (1 << q.g))) continue; const p = this.c.hueso(q.h); L.push({ x: p.x, y: p.y + 0.1, z: p.z, r: q.r, c: q.c, sombra: prio, baile: 0.7, id: this.e.id * 8 }); if (q.ll) ll.pon(p.x, p.y - q.ll * 0.8, p.z, q.ll * 1.5, (this.e.id * 0.37) % 1, 0, 1); } }
  /** Le quita o le pone un grupo de la malla (la antorcha que se cae). */
  grupo(q: number, si: boolean) { const g = (si ? this.gr | (1 << q) : this.gr & ~(1 << q)) >>> 0; if (g === this.gr) return; this.gr = g; this.c.u.uGrupos.value = g; (this.L as any).gs = vestida(this.c.md, 1, g); const n = this.nivel; this.nivel = -1; this.malla(n < 0 ? 1 : n); }
  tira() { this.c.tira(); }
}
