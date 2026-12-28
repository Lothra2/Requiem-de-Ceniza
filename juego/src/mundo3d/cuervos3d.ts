// Los cuervos del páramo: se posan donde hubo muerte (los espantapájaros, las horcas, las ramas de los ahorcados, los muertos del campo), picotean, graznan y miran al que pasa. Si uno se acerca corriendo, si algo revienta o si el relámpago
// cae encima, levantan vuelo todos los de al lado, dan una vuelta por el cielo y al rato vuelven a otra parte. Nada de esto toca la lógica del juego.
import { sonarEn, type Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { pedirModelo } from './actores';
import { fichaDe } from './fichas';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { calidad, type Lanza, type Pintor } from './luz';
import { TIPO } from './materia';
import { METRO } from './medidas';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), giroA = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const az = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Dónde se puede parar uno: el sitio (que puede moverse, como el palo del espantapájaros), si hay qué comer y si todavía sirve. */
interface Posta { pos(): [number, number, number]; giro: number; come: boolean; sirve(): boolean; dueno: Cuervo | null }
interface Cuervo { c: Cuerpo; L: Lanza; e: 'posa' | 'vuela' | 'baja' | 'toca' | 'lejos'; p: Posta | null; t: number; sig: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; giro: number; gira: number; miedo: number; alto: number; /** de dónde y con qué envión llega a posarse */ de: number[] }
const SOBRE = /^(par_horca|pue_horca|par_picota|pue_jaula|par_cabezas_picas|hor_cabezas_picas|cem2_cruz_celta_alta|par_estandarte|cem2_obelisco_velado|cem2_cruz_madera|par_menhir|par_empalizada_bandidos|cem2_farol_cayado|dec_hito)$/;
export class Cuervos3D {
  lista: Cuervo[] = []; postas: Posta[] = []; private lz: Lanza[] = []; private P: Pintor | null = null; private fuera = false; private j: Juego | null = null; private callado = 0;
  constructor(public M: Mundo3D) { if (fichaDe('cuervo').id) void this.arma(); }
  private async arma() {
    const M = this.M, md = await pedirModelo('cuervo'); await Promise.all([M.vigias.listo, M.muertos.listo]); if (!md || this.fuera) return; const F = fichaDe('espantapajaros'), P = this.postas, S = M.z.semilla;
    for (const q of M.vigias.espantos) for (const p of (F.posaderos ?? []) as { p: [number, number, number]; grupo?: number[] }[]) { if (p.grupo && !p.grupo.some((g) => q.c.u.uGrupos.value & (1 << g))) continue; const e = METRO * q.c.talla, [a, b, d] = p.p, s = Math.sin(q.giro), k = Math.cos(q.giro); P.push({ pos: () => [q.x + (k * a + s * d) * e + q.dx * Math.sin(q.a) * b * e, q.y + b * e * Math.cos(q.a), q.z + (-s * a + k * d) * e + q.dz * Math.sin(q.a) * b * e], giro: q.giro + (a > 0 ? 0.35 : -0.35), come: false, sirve: () => !q.cae && q.arde <= 0, dueno: null }); }
    const deEspanto = P.length; for (const q of M.muertos.tendidos) { const p = q.c.hueso('spine_02'), y = Math.max(p.y, M.altura(p.x, p.z)) + 0.26, x = p.x, z = p.z; P.push({ pos: () => [x, y, z], giro: q.c.giro + 1.3, come: true, sirve: () => M.estado.fuegoEn(x, z) < 0.1, dueno: null }); }
    for (const c of M.colgar) { const x = c.x, y = c.y + 0.22, z = c.z; P.push({ pos: () => [x, y, z], giro: az(Math.round(x * 13), 3) * 6.283, come: false, sirve: () => true, dueno: null }); }
    { const L = M.pz.libro, vive = (p: { n: number }) => () => (M.pz.estado.image.data as Uint8Array)[p.n * 4 + 3] < 128; for (const p of M.pz.puestas) { const po = (L.piezas[p.k] as any)?.posa as [number, number, number][] | undefined; if (po?.length) { po.forEach((q, i) => P.push({ pos: () => [p.x + q[0], p.y + q[1], p.z + q[2]], giro: az(p.n + i, 9) * 6.283, come: false, sirve: vive(p), dueno: null })); continue; } if (!SOBRE.test(p.o.id) || az(p.n * 7 + S, 5) > 0.6) continue; const d = L.piezas[p.k]; let m = -1e9, w = 0; for (let i = 0; i < d.v[1]; i++) { const y = L.pos[(d.v[0] + i) * 4 + 2]; if (y > m) { m = y; w = d.v[0] + i; } } const x = p.x + L.pos[w * 4] / 512, z = p.z + L.pos[w * 4 + 1] / 512, y = p.y + m / 512; P.push({ pos: () => [x, y, z], giro: az(p.n, 9) * 6.283, come: false, sirve: () => (M.pz.estado.image.data as Uint8Array)[p.n * 4 + 3] < 128, dueno: null }); } }
    // uno en cada espantapájaros entero, uno o dos en cada muerto, y los demás repartidos lejos unos de otros
    const N = calidad.movil ? 8 : 15, toma: Posta[] = []; for (let i = 0; i < deEspanto; i++) if (toma.length < 3 && az(i + S, 11) < 0.8) toma.push(P[i]); const resto = P.slice(deEspanto).map((p, i) => ({ p, k: az(i * 3 + S, 13) + (p.come ? 0.35 : 0) })).sort((a, b) => b.k - a.k); for (const { p } of resto) { if (toma.length >= N) break; const [x, , z] = p.pos(); if (toma.some((q) => { const [a, , b] = q.pos(); return Math.abs(a - x) + Math.abs(b - z) < (p.come ? 3 : 7); })) continue; toma.push(p); }
    toma.forEach((p, i) => this.nace(md, p, i)); this.entra(this.P);
  }
  private nace(md: Modelo, p: Posta, i: number) {
    const V = fichaDe('cuervo').variantes as any[] | undefined; let v: any = null; if (V?.length) { let r = az(i + this.M.z.semilla, 17) * V.reduce((a, o) => a + (o.peso ?? 1), 0); v = V[0]; for (const o of V) if ((r -= o.peso ?? 1) <= 0) { v = o; break; } } let g = 1; for (const q of (v?.grupos ?? []) as number[]) g |= 1 << q; const c = new Cuerpo(md, { tipo: TIPO.cuerpo, grupos: v ? g >>> 0 : 0xffffffff, talla: (v?.talla ?? 1) * (0.94 + az(i, 7) * 0.14) }); c.o.geometry = vestida(md, 0, g); (c.o as any).boundingSphere = c.esf; const L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 1, g), esf: c.esf } as any as Lanza; this.M.escena.add(c.o); this.lz.push(L);
    const q: Cuervo = { c, L, e: 'posa', p, t: 0, sig: rnd(0.5, 5), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, giro: p.giro, gira: 0, miedo: rnd(3.4, 5.4), alto: 0, de: [] }; p.dueno = q; [q.x, q.y, q.z] = p.pos(); c.pon('posado', 0, R() * 3, rnd(0.9, 1.1)); this.lista.push(q);
  }
  entra(p: Pintor | null) { if (!p) return; this.P = p; for (const l of this.lz) if (!p.lanzan.includes(l)) p.lanzan.push(l); }
  private son(id: string, q: Cuervo, vol: number, tono = 1) { const j = this.j; if (!j || Math.hypot(q.x - j.heroe.x, q.z - j.heroe.y) > 20) return; try { sonarEn(j, id, q.x, q.z, vol, tono); } catch { /* sin sonido */ } }
  /** Levanta vuelo (lejos de lo que lo espantó, o hacia `rumbo`). */
  espanta(q: Cuervo, x: number, z: number, solo = false, rumbo?: number) {
    if (q.e !== 'posa') return; const a = rumbo ?? Math.atan2(q.x - x, q.z - z) + rnd(-0.7, 0.7); q.e = 'vuela'; q.t = 0; if (q.p) q.p.dueno = null; q.p = null; q.vx = q.vz = q.vy = 0; q.gira = giroA(q.giro, a); q.miedo = rnd(3.4, 5.4); q.de = [a, rumbo === undefined ? rnd(-1, 1) * 0.8 : 0.05]; q.alto = q.y + rnd(8, 13); q.c.pon('despega', 0.06, 0, rnd(1, 1.2)); this.son('s_hojas', q, 0.3, rnd(1.5, 1.9)); if (this.callado <= 0) { this.callado = 0.5; this.son('a_cuervo', q, rnd(0.3, 0.5), rnd(0.92, 1.12)); }
    for (let i = 0; i < (calidad.movil ? 1 : 3); i++) this.M.motas.echa({ x: q.x, y: q.y + 0.3, z: q.z, vx: rnd(-1, 1), vy: rnd(0.4, 1.4), vz: rnd(-1, 1), dur: rnd(1.6, 3), r: 0.02, g: 0.022, b: 0.03, ta: 0.05, gr: 1.1, roce: 1.8, cl: 1, rebota: 0 }); // (las plumas que suelta)
    if (!solo) for (const o of this.lista) if (o !== q && o.e === 'posa' && Math.hypot(o.x - q.x, o.z - q.z) < 6) setTimeout(() => this.espanta(o, x, z, true), rnd(60, 380));
  }
  /** Todos los de alrededor (la llegada, un estruendo). */
  espantaTodos(x: number, z: number, r: number, rumbo?: number) { for (const q of this.lista) if (Math.hypot(q.x - x, q.z - z) < r) this.espanta(q, x, z, true, rumbo === undefined ? undefined : rumbo + rnd(-0.12, 0.12)); }
  /** Una bandada que sale de atrás de (x, z) y cruza el cielo (la llegada): son los que estaban lejos, que después buscan otro sitio. */
  bandada(x: number, z: number, n: number, rumbo: number) {
    const L = [...this.lista].sort((a, b) => Math.hypot(b.x - x, b.z - z) - Math.hypot(a.x - x, a.z - z)).slice(0, n), s = Math.sin(rumbo), k = Math.cos(rumbo);
    L.forEach((q, i) => { if (q.p) q.p.dueno = null; q.p = null; q.e = 'vuela'; q.t = 0.5; const a = -i * rnd(0.9, 1.7) - 1, l = rnd(-2.4, 2.4); q.x = x + s * a + k * l; q.z = z + k * a - s * l; q.y = this.M.altura(q.x, q.z) + rnd(0.4, 1.8); q.giro = rumbo + rnd(-0.25, 0.25); const v = rnd(6, 8); q.vx = Math.sin(q.giro) * v; q.vz = Math.cos(q.giro) * v; q.vy = rnd(3.4, 5); q.gira = 0; q.de = [rumbo + rnd(-0.16, 0.16), rnd(-0.12, 0.12)]; q.alto = q.y + rnd(5, 12); q.c.pon('volar', 0, R() * 0.4, rnd(1.1, 1.35)); });
  }
  paso(dt: number, j: Juego, M: Mundo3D) {
    this.j = j; this.callado -= dt; const H = j.heroe, vh = M.heroe?.v ?? 0, ray = M.destello, cine = M.vistaCine;
    for (const q of this.lista) {
      const d = Math.hypot(q.x - H.x, q.z - H.y), c = q.c; q.t += dt;
      if (q.e === 'lejos') { c.o.visible = false; if (q.t > q.sig) this.vuelve(q, H.x, H.y); continue; }
      const ve = d < (cine ? 60 : 34) || q.e === 'baja' || q.e === 'toca'; c.o.visible = ve; if (!ve) { if (q.e === 'vuela') { q.e = 'lejos'; q.t = 0; q.sig = rnd(8, 20); } continue; }
      if (q.e === 'posa') {
        const p = q.p!; [q.x, q.y, q.z] = p.pos(); if (!p.sirve()) { this.espanta(q, q.x + rnd(-1, 1), q.z + rnd(-1, 1)); continue; }
        if (!cine && d < q.miedo + (vh > 3.4 ? 1.8 : 0)) { this.espanta(q, H.x, H.y); continue; } if (!cine && ray > 0.8 && R() < dt * 1.6) { this.espanta(q, q.x + rnd(-1, 1), q.z + rnd(-1, 1), true); continue; } let huye = false; for (const s of M.poder.soplos) if (s.t < 0.2 && Math.hypot(s.x - q.x, s.z - q.z) < s.r + 6) { this.espanta(q, s.x, s.z); huye = true; break; } if (huye) continue; for (const m of j.monstruos) if (!m.muerto && Math.abs(m.x - q.x) + Math.abs(m.y - q.z) < 1.7 && (m as any).acc !== 'quieto') { this.espanta(q, m.x, m.y); huye = true; break; } if (huye) continue;
        const n = c.arriba.c.n; if (n !== 'posado') { if (c.arriba.t > c.arriba.c.dur - 0.1) c.pon('posado', 0.12, 0, 1); } else if (q.t > q.sig) { q.t = 0; q.sig = p.come ? rnd(0.9, 3.2) : rnd(3, 9); const que = p.come ? (R() < 0.82 ? 'picotea' : 'grazna') : R() < 0.45 ? 'grazna' : 'picotea'; if (c.md.clips.has(que)) { c.pon(que, 0.1); if (que === 'grazna') this.son('a_cuervo', q, rnd(0.14, 0.26), rnd(0.9, 1.1)); } } // (nada los espanta: comen, graznan)
        const g = Math.atan2(H.x - q.x, H.y - q.z); c.mira = d < 12 && n === 'posado' ? { giro: Math.max(-1.7, Math.min(1.7, giroA(q.giro, g))), alza: 0, w: 0.9 } : null; c.inclina = c.ladeo = 0; c.giro = q.giro;
      } else if (q.e === 'toca') {
        // los últimos dos pasos de aire: frena con las alas abiertas y pone las patas justo en su sitio
        const T0 = 0.5, k = Math.min(1, q.t / T0), D = q.de, [px, py, pz] = q.p!.pos(), h1 = k * k * (3 - 2 * k), h2 = k * (1 - k) * (1 - k) * T0; q.x = D[0] + (px - D[0]) * h1 + D[3] * h2; q.y = D[1] + (py - D[1]) * h1 + D[4] * h2; q.z = D[2] + (pz - D[2]) * h1 + D[5] * h2; c.giro = q.giro; c.inclina *= 1 - Math.min(1, dt * 8); c.ladeo *= 1 - Math.min(1, dt * 8); if (k >= 1 && c.arriba.t > c.arriba.c.dur - 0.1) { q.e = 'posa'; q.t = 0; q.sig = rnd(1.5, 5); c.pon('posado', 0.12); }
      } else {
        // en el aire: se suelta, sube, da su vuelta y se va; de regreso baja planeando hasta su sitio
        const baja = q.e === 'baja' && q.p, n = c.arriba.c.n; let sp = Math.hypot(q.vx, q.vz);
        if (baja) { const [px, py, pz] = q.p!.pos(), ex = px - q.x, ey = py + 0.35 - q.y, ez = pz - q.z, l = Math.hypot(ex, ez), gg = giroA(q.giro, Math.atan2(ex, ez)); q.giro += Math.max(-3 * dt, Math.min(3 * dt, gg)); q.gira += (gg * 1.4 - q.gira) * Math.min(1, dt * 5); const v = Math.max(3.4, Math.min(11, 2.2 + l * 1.25)); sp += (v - sp) * Math.min(1, dt * 3.4); q.vx = Math.sin(q.giro) * sp; q.vz = Math.cos(q.giro) * sp; q.vy += (Math.max(-6, Math.min(3, (ey / Math.max(0.3, l / Math.max(sp, 1))) * 1.05)) - q.vy) * Math.min(1, dt * 5); if (Math.hypot(px - H.x, pz - H.y) < 5 || !q.p!.sirve()) { q.p!.dueno = null; q.p = null; q.e = 'vuela'; q.t = 1; q.de = [q.giro + rnd(-0.6, 0.6), rnd(-0.8, 0.8)]; q.alto = q.y + 10; } else if (l < 1.9 && Math.abs(ey) < 1.6) { q.e = 'toca'; q.t = 0; q.de = [q.x, q.y, q.z, q.vx, q.vy, q.vz]; c.pon('aterriza', 0.1, 0, 0.42 / 0.5); continue; } }
        else if (q.t < 0.22 && n === 'despega') { q.giro += q.gira * Math.min(1, dt * 7); q.gira *= 1 - Math.min(1, dt * 7); } // (se agacha y se vuelve hacia donde va a salir)
        else { const v = Math.min(11.5, 3 + (q.t - 0.2) * 9), gg = giroA(q.giro, q.de[0]); q.giro += Math.max(-3 * dt, Math.min(3 * dt, gg)); if (q.t > 0.9) q.de[0] += q.de[1] * dt; q.gira += ((q.t > 0.9 ? q.de[1] : gg * 2) - q.gira) * Math.min(1, dt * 4); sp += (v - sp) * Math.min(1, dt * 6); q.vx = Math.sin(q.giro) * sp; q.vz = Math.cos(q.giro) * sp; q.vy += ((q.y < q.alto ? 4.4 : 0.4) - q.vy) * Math.min(1, dt * (q.t < 0.5 ? 12 : 2.4)); if (q.t > 8 || q.y > q.alto + 4) { q.e = 'lejos'; q.t = 0; q.sig = rnd(10, 24); continue; } if (R() < dt * 0.16) this.son('a_cuervo', q, 0.16, rnd(0.95, 1.15)); }
        q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        if (n !== 'despega' || c.arriba.t > c.arriba.c.dur - 0.06) { const plan = baja ? q.vy < 0.2 : q.y > q.alto - 1 && Math.sin(q.t * 1.7 + q.miedo * 9) > 0.2, k = plan ? 'planear' : 'volar'; if (n !== k) c.pon(k, n === 'despega' ? 0.05 : 0.22, 0, q.vy > 2 ? rnd(1.15, 1.35) : rnd(0.92, 1.08)); }
        c.mira = null; c.giro = q.giro; const su = n === 'despega' ? Math.min(1, q.t * 1.2) : 1; c.inclina = Math.max(-0.6, Math.min(0.6, -Math.atan2(q.vy, Math.max(sp, 2)) * 0.7)) * su; c.ladeo = Math.max(-0.75, Math.min(0.75, q.gira * 0.6)) * su;
      }
      c.x = q.x; c.y = q.y; c.z = q.z; c.paso(dt, { vx: 0, vz: 0, viento: [0, 0], tela: false, t: null });
    }
  }
  private vuelve(q: Cuervo, hx: number, hz: number) { const L = this.postas.filter((p) => { if (p.dueno || !p.sirve()) return false; const [x, , z] = p.pos(), d = Math.hypot(x - hx, z - hz); return d > 8 && d < 40; }); if (!L.length) { q.t = 0; q.sig = rnd(6, 14); return; } const p = L[Math.floor(R() * L.length)], [x, y, z] = p.pos(), a = R() * 6.283, l = rnd(22, 28); p.dueno = q; q.p = p; q.e = 'baja'; q.t = 0; q.x = x + Math.sin(a) * l; q.z = z + Math.cos(a) * l; q.y = y + rnd(9, 13); q.giro = a + Math.PI; q.vx = Math.sin(q.giro) * 10; q.vz = Math.cos(q.giro) * 10; q.vy = -3; q.gira = 0; q.c.pon('planear', 0); }
  tira() { this.fuera = true; for (const l of this.lz) this.M.escena.remove(l.o); for (const q of this.lista) q.c.tira(); if (this.P) this.P.lanzan = this.P.lanzan.filter((l) => !this.lz.includes(l)); }
}
