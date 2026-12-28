// Quién está en el mundo: cada ser del juego (héroe, enemigos, gente, Thor) con su cuerpo vivo. Acá se traduce lo que decide la lógica (acción, cuánto caminó, cuándo pega, de dónde vino el golpe) a clips, giros, peso, muertes que caen y luces que se llevan en la mano.
import * as T from 'three';
import type { Ent, Juego, Monstruo } from '../juego/mundo';
import { abrirCuerpo, Cuerpo, type Modelo } from './cuerpo';
import type { Terreno } from './terreno';
import type { Lanza, Luz } from './luz';
import { TIPO } from './materia';
import { METRO } from './medidas';

/** La ficha de cada cuerpo (la escribe quien lo esculpe): variantes, luces que lleva, peso. */
const FICHAS = import.meta.glob('./cuerpos/*.json', { eager: true, import: 'default' }) as Record<string, any>;
export const fichaDe = (id: string): any => FICHAS['./cuerpos/' + id + '.json'] ?? {};
const modelos = new Map<string, { m: Modelo | null; p: Promise<Modelo | null> }>();
export let RAIZ_CUERPOS = '/acto1/cuerpos/'; export const fijarRaizCuerpos = (r: string) => { RAIZ_CUERPOS = r; };
/** Trae el cuerpo de un ser (una sola vez). */
export function pedirModelo(id: string): Promise<Modelo | null> { let e = modelos.get(id); if (!e) { const n: { m: Modelo | null; p: Promise<Modelo | null> } = { m: null, p: null as any }; n.p = abrirCuerpo(RAIZ_CUERPOS + id + '.c3d').then((m) => (n.m = m)).catch((er) => { console.warn('sin cuerpo', id, String(er).slice(0, 80)); return null; }); modelos.set(id, (e = n)); } return e.p; }
export const modeloDe = (id: string) => modelos.get(id)?.m ?? null;
/** Qué cuerpo le toca a cada monstruo del juego. */
const CUERPO: Record<string, string> = { zombi: 'zombi', bandido: 'bandido', penitente: 'penitente', lobo_sombrio: 'lobo_sombrio', necrofago: 'necrofago', thor: 'thor' };
export const cuerpoDeMonstruo = (m: Monstruo): string => (m.invocaId === 'thor' ? 'thor' : CUERPO[m.def.sprite] ?? CUERPO[m.def.id] ?? 'zombi');

const DIR: Record<string, [number, number]> = { se: [1, 0], s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1] };
const h2 = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, vuelta = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export interface Suceso { tipo: 'pisa' | 'golpe' | 'cae' | 'rompe'; x: number; y: number; z: number; f: number; a: Actor }

export class Actor {
  c: Cuerpo; L: Lanza; x: number; z: number; y = 0; giro: number; private acc = ''; private tAnt = 0; private rx = 0; private rz = 0; v = 0; private golpe = 1; private pisoL = 0; muerto = false; tMuerto = 0; private reposo = 0; private yaSalio = false; fuera = false; luces: { h: string; c: [number, number, number]; r: number; y: number }[] = []; elem = ''; pesado: number; quema = 0; hielo = 0; private hF = 0;
  constructor(public e: Ent, public id: string, md: Modelo, op: { tipo?: number; grupos?: number; tinte?: [number, number, number]; talla?: number } = {}) {
    const s = e.id * 7 + 13, F = fichaDe(id), V: any[] = Array.isArray(F.variantes) ? F.variantes : F.variantes ? Object.values(F.variantes) : []; let g = op.grupos ?? 0xffffffff, tv = 1; const asp = (e as any).aspectoThor; if (op.grupos === undefined && id === 'thor' && V.length) { g = 1; for (const q of V[Math.max(0, Math.min(V.length - 1, asp ?? 0))].grupos as number[]) g |= 1 << q; } else if (op.grupos === undefined && V.length) { const pesos = V.map((v) => v.prob ?? v.peso ?? 1), tot = pesos.reduce((a: number, q: number) => a + q, 0), jefe = ((e as Monstruo).calidad ?? 0) >= 1 ? V.findIndex((v) => (v.prob ?? v.peso ?? 1) === 0) : -1; let r = h2(s, 40) * tot, i = 0; while (i < V.length - 1 && (r -= pesos[i]) > 0) i++; if (jefe >= 0) i = jefe; else if (!pesos[i]) i = 0; tv = V[i].talla ?? 1; g = 1; for (const q of (Array.isArray(V[i]) ? V[i] : V[i].grupos) as number[]) g |= 1 << q; }
    const t = op.tinte ?? ([0.92 + h2(s, 1) * 0.16, 0.92 + h2(s, 2) * 0.16, 0.92 + h2(s, 3) * 0.16] as [number, number, number]); this.c = new Cuerpo(md, { tipo: op.tipo ?? TIPO.cuerpo, grupos: g >>> 0, tinte: t, talla: tv * (op.talla ?? (0.95 + h2(s, 4) * 0.1)) }); this.c.o.frustumCulled = false; this.L = { o: this.c.o, m: this.c.m, s: this.c.s, g: md.lods[0], gs: md.lods[1] ?? md.lods[0], esf: this.c.esf } as any; this.x = e.x; this.z = e.y; this.pesado = F.peso ?? md.json.peso ?? 1; const d = DIR[e.dir] ?? [0, 1]; this.giro = Math.atan2(d[0], d[1]); this.rx = e.x; this.rz = e.y; this.reposo = h2(s, 9) * 6;
    for (const h of md.huesos) if (h.n.startsWith('luz_')) { const q = F.luces?.[h.n] ?? md.json.luces?.[h.n] ?? {}; if (q.grupo && !(g & (1 << q.grupo))) continue; this.luces.push({ h: h.n, c: q.color ?? [2.6, 1.05, 0.28], r: q.alcance ?? 8, y: 0 }); }
  }
  get esHeroe() { return this.e.tipo === 'heroe'; }
  /** Un paso. Devuelve lo que pasó (pisadas, golpes) para el polvo, el agua y el sonido. */
  paso(dt: number, j: Juego, t: Terreno, viento: [number, number], fino: boolean, sale: Suceso[]) {
    const e = this.e, c = this.c, m = e as Monstruo; const dx = e.x - this.rx, dz = e.y - this.rz, d = Math.hypot(dx, dz); this.rx = e.x; this.rz = e.y; const v = dt > 0 ? Math.min(14, d / dt) : 0; const salto = d > 3; this.v += (v - this.v) * Math.min(1, dt * 10); if (salto) { this.x = e.x; this.z = e.y; this.v = 0; }
    this.x = e.x; this.z = e.y;
    if (e.muerto && !this.muerto) this.muere(j, t, sale); if (this.muerto) { this.tMuerto += dt; if (!e.muerto) this.revive(); }
    if (!this.muerto) {
      // hacia dónde mira: camina hacia donde va, pega hacia su blanco
      const ata = e.acc === 'atacar' || e.acc === 'lanzar', ob = (m.objetivo ?? null) as Ent | null; let g: number; const D = DIR[e.dir] ?? [0, 1]; if (!ata && d > 0.004 && !salto && this.v > 0.5 && !(m as any).man) g = Math.atan2(dx, dz); else if (ob && !this.esHeroe && (ata || Math.hypot(ob.x - e.x, ob.y - e.y) < 9) && m.estado === 'perseguir') g = Math.atan2(ob.x - e.x, ob.y - e.y); else if ((e as any).apunta) g = Math.atan2((e as any).apunta[0] - e.x, (e as any).apunta[1] - e.y); else g = Math.atan2(D[0], D[1]);
      const f = vuelta(g - this.giro), k = (this.esHeroe ? 15 : 8.5) / Math.max(0.8, this.pesado), gir = f * (1 - Math.exp(-k * dt)); this.giro = vuelta(this.giro + gir); const vg = dt > 0 ? gir / dt : 0; c.ladeo += (Math.max(-0.16, Math.min(0.16, -vg * 0.012 * Math.min(1, this.v / 3))) - c.ladeo) * Math.min(1, dt * 7); c.inclina += (Math.max(-0.05, Math.min(0.13, this.v * 0.014 - 0.01)) * (this.esHeroe ? 0.8 : 0.6) - c.inclina) * Math.min(1, dt * 5);
      this.anima(dt, d, sale, t);
    }
    // el empujón del golpe: el cuerpo cede hacia donde lo llevó
    let ex = 0, ez = 0; const s = e.sacud; if (s && !this.muerto) { const q = (j.t - s.t) / 0.24; if (q >= 0 && q < 1) { const k = (1 - q) * (1 - q) * 0.42 * (s.k ?? 1); ex = s.dx * k; ez = s.dy * k; } }
    const X = this.x + ex, Z = this.z + ez, piso = t.altura(X, Z); if (!this.y || Math.abs(piso - this.y) > 2) this.y = piso; this.y += (piso - this.y) * Math.min(1, dt * 16); c.x = X; c.z = Z; c.y = this.y + ((e as any).alto ?? 0) / 16; c.giro = this.giro; c.o.visible = this.visible; if (!this.visible) return;
    c.paso(dt, { vx: dt > 0 ? dx / dt : 0, vz: dt > 0 ? dz / dt : 0, viento, tela: fino, t }); const u = c.u; { const de = e.destello > 0 ? Math.min(1, e.destello * 6) : 0, B = u.uBano.value as T.Vector4; B.set(1, 0.8, 0.66, de * 0.5); if (e.veneno > 0 && de <= 0) B.set(0.25, 0.62, 0.12, 0.22); } this.hielo += ((e.congelado > 0 ? 1 : e.frio > 0 ? 0.45 : 0) - this.hielo) * Math.min(1, dt * 7); u.uEstados.value.set(this.quema, this.hielo, 0, this.hF); if (e.vida < e.vidaMax * 0.6) this.hF = Math.max(this.hF, Math.min(0.75, 1 - e.vida / e.vidaMax)); if (this.elem === 'fuego') this.quema = Math.min(1, this.quema + dt * 1.6);
  }
  visible = true;
  private clipDe(q: string[]): string { for (const n of q) if (this.c.md.clips.has(n)) return n; return this.c.arriba.c.n; }
  private anima(dt: number, d: number, sale: Suceso[], t: Terreno) {
    const e = this.e, c = this.c, md = c.md, nuevo = e.acc !== this.acc || ((e.acc === 'atacar' || e.acc === 'lanzar' || e.acc === 'herido') && e.t < this.tAnt - 0.05); this.acc = e.acc; this.tAnt = e.t; const con = (n: string, mez: number) => { if (nuevo || c.arriba.c.n !== n) c.pon(n, mez); };
    { const q = e as any; if (q.surgiendo > 0 && md.clips.has('surgir')) { const k = md.clips.get('surgir')!; if (c.arriba.c !== k) c.pon('surgir', 0); c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, (1 - q.surgiendo / Math.max(0.2, q.surgeT ?? 1)) * k.dur); return; } }
    { const es = (e as Monstruo).estado as string | undefined; if (es && es !== this.estado) { if (es === 'perseguir' && this.estado && md.clips.has('alerta') && e.acc === 'quieto') { c.pon('alerta', 0.1); this.avisa = md.clips.get('alerta')!.dur; } this.estado = es; } if (this.avisa > 0) { this.avisa -= dt; if (e.acc === 'quieto' && c.arriba.c.n === 'alerta') return; } }
    if (e.congelado > 0) { c.arriba.vel = 0; return; } if (e.aturdido > 0 && md.clips.has('aturdido')) { con('aturdido', 0.12); return; }
    if (e.acc === 'caminar' || e.acc === ('correr' as any)) {
      // la marcha que mejor le queda a lo que avanza de verdad (caminar, trotar, galopar): los pies nunca patinan
      let n = 'quieto', mejor = 9; for (const q of ['caminar', 'correr', 'galopar']) { const k = md.clips.get(q); if (!k || !k.zancada) continue; const r = Math.abs(Math.log(Math.max(0.2, this.v) / ((k.zancada * c.talla) / k.dur))) * (this.andaba === q ? 0.72 : 1); if (r < mejor) { mejor = r; n = q; } }
      const k = md.clips.get(n); if (!k) return; const cambia = this.andaba !== n || nuevo; this.andaba = n; if (c.arriba.c !== k) { const f = this.fase; c.pon(n, cambia ? 0.18 : 0.1, f * k.dur); } this.fase = (this.fase + d / Math.max(0.2, (k.zancada || 2) * c.talla)) % 1; c.arriba.vel = 0; c.arriba.t = this.fase * k.dur;
      // las pisadas: en el momento en que el pie apoya
      for (const [q, w] of [['pie_l', 0], ['pie_r', 1], ['pie_dl', 0], ['pie_dr', 1], ['pie_tl', 0], ['pie_tr', 1]] as const) { const ev = k.ev[q]; if (ev === undefined) continue; const u = ev / k.dur, a = this.pisoL, b = this.fase; if ((a <= b && a < u && b >= u) || (a > b && (u > a || u <= b))) sale.push({ tipo: 'pisa', x: this.x + (w ? 0.12 : -0.12), y: this.y, z: this.z, f: Math.min(1, this.v / 6), a: this }); } this.pisoL = this.fase; return;
    }
    this.andaba = '';
    if (e.acc === 'atacar' || e.acc === 'lanzar') { if (nuevo) { this.golpe = (this.golpe % 3) + 1; const po = this.esHeroe && e.acc === 'lanzar' ? fichaDe(this.id).poderes?.[(e as any).habActual] : undefined, man = (e as any).man?.tipo as string | undefined, n = po && md.clips.has(po) ? po : man && /salto/.test(man) && md.clips.has('salto') ? 'salto' : man && /embestida/.test(man) && md.clips.has('lanzarse') ? 'lanzarse' : e.acc === 'lanzar' ? this.clipDe(['lanzar', 'atacar_1']) : this.clipDe(['atacar_' + this.golpe, 'atacar_' + (((this.golpe - 1) % 2) + 1), 'atacar_1']); c.pon(n, 0.08); this.yaSalio = false; } const k = c.arriba.c, g = k.ev.golpe ?? k.ev.suelta ?? k.dur * 0.45, D = Math.max(0.05, e.dur), G = Math.max(0.03, Math.min(D * 0.95, e.golpeEn || D * 0.45)), u = e.t < G ? (e.t / G) * g : g + ((e.t - G) / Math.max(0.05, D - G)) * (k.dur - g); c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, u); if (!this.yaSalio && e.t >= G) { this.yaSalio = true; sale.push({ tipo: 'golpe', x: this.x, y: this.y, z: this.z, f: 1, a: this }); } return; }
    if (e.acc === 'herido') { if (nuevo) { const s = e.sacud; let n = 'herido_f'; if (s) { const a = vuelta(Math.atan2(s.dx, s.dy) - this.giro); n = Math.abs(a) < 0.9 ? 'herido_b' : Math.abs(a) > 2.2 ? 'herido_f' : a > 0 ? 'herido_r' : 'herido_l'; } c.pon(this.clipDe([n, 'herido_f', 'herido_b']), 0.05); } const k = c.arriba.c; c.arriba.vel = 0; c.arriba.t = Math.min(k.dur, (e.t / Math.max(0.08, e.dur || 0.3)) * k.dur); return; }
    // quieto: respira, y cada tanto hace lo suyo
    const espera = (this.e as Monstruo).estado === 'perseguir' ? 0 : 1; if (c.arriba.c.n === 'quieto_2' && !c.acabo) return; this.reposo -= dt * espera; if (this.reposo <= 0 && md.clips.has('quieto_2')) { this.reposo = 7 + Math.random() * 9; c.pon('quieto_2', 0.3); return; } if (c.arriba.c.n !== 'quieto') c.pon('quieto', 0.22, this.reposo % 1); void t;
  }
  private andaba = ''; private fase = 0; private estado = ''; private avisa = 0;
  private muere(j: Juego, t: Terreno, sale: Suceso[]) {
    this.muerto = true; this.tMuerto = 0; const e = this.e as Monstruo, s = e.sacud, el = ((e as any).mElem ?? '') as string; this.elem = el; const f = s ? Math.min(2.4, (s.k ?? 1) * (1 + (s.f ?? 0) * 1.6) * (s.crit ? 1.35 : 1)) : 0.5, dx = s?.dx ?? 0, dz = s?.dy ?? 0; const c = this.c; void t; void j;
    if (this.esHeroe || fichaDe(this.id).cortes === false) { c.pon(this.clipDe(['morir_1']), 0.1); c.arriba.vel = 0.9; return; }
    if (el === 'frio') { sale.push({ tipo: 'rompe', x: this.x, y: this.y, z: this.z, f, a: this }); this.visible = false; this.c.o.visible = false; return; }
    const D = METRO; c.suelta(dx * (2.6 + f * 2.6), 1.1 + f * 1.5, dz * (2.6 + f * 2.6), s ? { x: this.x - dx * 1.2, y: this.y + D * 0.75, z: this.z - dz * 1.2, r: 5.5, f: 4 + f * 3.2 } : null); sale.push({ tipo: 'cae', x: this.x, y: this.y, z: this.z, f, a: this });
  }
  private revive() { this.muerto = false; this.c.muneco = null; this.quema = 0; this.elem = ''; this.visible = true; this.c.pon('quieto', 0.2); }
  /** Las luces que lleva en la mano (antorchas, velas, el cristal de la vara). */
  alumbra(L: Luz[], prio: number) { if (!this.visible || this.muerto) return; for (const q of this.luces) { const p = this.c.hueso(q.h); L.push({ x: p.x, y: p.y, z: p.z, r: q.r, c: q.c, sombra: prio, baile: 0.7, id: this.e.id * 8 }); } }
  tira() { this.c.tira(); }
}
