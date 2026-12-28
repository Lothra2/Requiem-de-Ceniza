// Los bichos chicos: gallinas que picotean entre las carpas y salen aleteando cuando alguien se les viene encima, y ratas que comen al pie de las paredes y se meten en ellas apenas les llega la luz. No tocan la lógica del juego:
// nadie las apunta, nadie sube de nivel con ellas. El plano dice dónde (`extra.fauna`); bajo tierra, si no dice nada, las ratas se reparten solas.
import { sonarEn, type Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { pedirModelo } from './actores';
import { fichaDe } from './fichas';
import { Cuerpo, vestida, type Modelo } from './cuerpo';
import { calidad, type Lanza, type Pintor } from './luz';
import { TIPO } from './materia';
import { METRO } from './medidas';

export interface Corral { id: 'gallina' | 'rata'; x: number; y: number; n: number; r: number }
interface Bicho { id: string; c: Cuerpo; L: Lanza; e: 'suyo' | 'anda' | 'huye' | 'mete' | 'lejos' | 'muerto'; t: number; sig: number; x: number; z: number; giro: number; cx: number; cz: number; r: number; tx: number; tz: number; v: number; gallo: boolean; pio: number; talla: number }
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), az = (n: number, s: number) => { let h = (n * 374761393 + s * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, giroA = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class Fauna3D {
  lista: Bicho[] = []; private lz: Lanza[] = []; private P: Pintor | null = null; private fuera = false; private j: Juego | null = null; private rincones: [number, number][] = [];
  constructor(public M: Mundo3D, corrales: Corral[] | undefined) { if (!(globalThis as any).__sinFauna) void this.arma(corrales); }
  private libre(x: number, z: number) { const Z = this.M.z, a = Math.floor(x), b = Math.floor(z); return a > 0 && b > 0 && a < Z.W - 1 && b < Z.H - 1 && Z.bloq[b * Z.W + a] === 0; }
  private recta(x: number, z: number, X: number, W: number) { const n = Math.ceil(Math.hypot(X - x, W - z) * 2); for (let i = 1; i <= n; i++) if (!this.libre(x + ((X - x) * i) / n, z + ((W - z) * i) / n)) return false; return true; }
  private async arma(C: Corral[] | undefined) {
    const M = this.M, Z = M.z, S = Z.semilla, techo = M.tema && M.tema.forma !== 'campo'; let L = C ?? [];
    // los rincones: piso libre pegado a la pared de atrás (la que se ve), que es donde vive una rata
    if (techo || L.some((q) => q.id === 'rata')) for (let y = 2; y < Z.H - 2; y++) for (let x = 2; x < Z.W - 2; x++) { if (Z.bloq[y * Z.W + x] || !(Z.bloq[(y - 1) * Z.W + x] === 2 || Z.bloq[y * Z.W + x - 1] === 2) || Z.bloq[(y + 1) * Z.W + x] || Z.bloq[y * Z.W + x + 1]) continue; this.rincones.push([x + 0.5, y + 0.5]); }
    if (techo && !C && this.rincones.length > 40) { const n = calidad.movil ? 5 : 10; L = []; for (let i = 0; i < n * 14 && L.length < n; i++) { const [x, y] = this.rincones[Math.floor(az(i + S, 3) * this.rincones.length)]; if (L.some((q) => Math.hypot(q.x - x, q.y - y) < 14) || Object.values(Z.entradas).some((e) => Math.hypot(e[0] - x, e[1] - y) < 9)) continue; L.push({ id: 'rata', x, y, n: 1 + Math.floor(az(i + S, 7) * 2.6), r: 2.4 }); } }
    for (const id of new Set(L.map((q) => q.id))) { if (!fichaDe(id).id) continue; const md = await pedirModelo(id); if (!md || this.fuera) return; let k = 0; for (const q of L) if (q.id === id) for (let i = 0; i < q.n; i++) this.nace(md, id, q, k++); }
    this.entra(this.P);
  }
  private nace(md: Modelo, id: string, q: Corral, i: number) {
    const V = (fichaDe(id).variantes ?? []) as any[]; let v = V[0]; if (V.length) { let r = az(i + this.M.z.semilla, 17) * V.reduce((a, o) => a + (o.peso ?? 1), 0); for (const o of V) if ((r -= o.peso ?? 1) <= 0) { v = o; break; } if (id === 'gallina' && i === 0) v = V.find((o) => o.n === 'gallo') ?? v; } let g = 1; for (const n of (v?.grupos ?? []) as number[]) g |= 1 << n;
    const talla = (v?.talla ?? 1) * (0.92 + az(i, 7) * 0.16), c = new Cuerpo(md, { tipo: TIPO.cuerpo, grupos: v ? g >>> 0 : 0xffffffff, talla }); c.o.geometry = vestida(md, 0, g >>> 0); (c.o as any).boundingSphere = c.esf; const L = { o: c.o, m: c.m, s: c.s, gs: vestida(md, 0, g >>> 0), esf: c.esf } as any as Lanza; this.M.escena.add(c.o); this.lz.push(L);
    let x = q.x, z = q.y; for (let k = 0; k < 12; k++) { const a = az(i * 13 + k, 5) * 6.283, l = Math.sqrt(az(i * 13 + k, 9)) * q.r; if (this.libre(q.x + Math.cos(a) * l, q.y + Math.sin(a) * l)) { x = q.x + Math.cos(a) * l; z = q.y + Math.sin(a) * l; break; } }
    const b: Bicho = { id, c, L, e: 'suyo', t: 0, sig: rnd(0.4, 3), x, z, giro: R() * 6.283, cx: q.x, cz: q.y, r: q.r, tx: x, tz: z, v: 0, gallo: v?.n === 'gallo', pio: rnd(4, 20), talla }; c.pon('quieto', 0, R() * 3); this.lista.push(b);
  }
  entra(p: Pintor | null) { if (!p) return; this.P = p; for (const l of this.lz) if (!p.lanzan.includes(l)) p.lanzan.push(l); }
  private son(id: string, b: Bicho, vol: number, tono = 1) { const j = this.j; if (!j || Math.hypot(b.x - j.heroe.x, b.z - j.heroe.y) > 14) return; try { sonarEn(j, id, b.x, b.z, vol, tono); } catch { /* sin sonido */ } }
  /** Sale corriendo de (x, z). */
  private huye(b: Bicho, x: number, z: number) {
    const a0 = Math.atan2(b.x - x, b.z - z); b.e = 'huye'; b.t = 0;
    if (b.id === 'rata') { // a un rincón que quede lejos de quien la asusta; si no hay, por donde se pueda
      let m: [number, number] | null = null, mejor = -9; for (let i = 0; i < 26; i++) { const q = this.rincones[Math.floor(R() * this.rincones.length)]; if (!q) break; const d = Math.hypot(q[0] - b.x, q[1] - b.z); if (d < 1.5 || d > 11) continue; const k = Math.cos(giroA(a0, Math.atan2(q[0] - b.x, q[1] - b.z))) * 4 - d * 0.25; if (k > mejor && this.recta(b.x, b.z, q[0], q[1])) { mejor = k; m = q; } } if (m) { b.tx = m[0]; b.tz = m[1]; } else { b.tx = b.x + Math.sin(a0) * 3; b.tz = b.z + Math.cos(a0) * 3; if (!this.recta(b.x, b.z, b.tx, b.tz)) { b.tx = b.x; b.tz = b.z; } } b.v = rnd(7.5, 10); b.c.pon('correr', 0.05, R(), b.v / METRO / 4.09); return;
    }
    for (let i = 0; i < 9; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.42 + rnd(-0.2, 0.2), l = rnd(2.6, 4.4), X = b.x + Math.sin(a) * l, W = b.z + Math.cos(a) * l; if (this.recta(b.x, b.z, X, W)) { b.tx = X; b.tz = W; break; } } b.v = rnd(5, 6.4); b.c.pon('revolotea', 0.05, 0, rnd(1, 1.2)); this.son('a_gallina', b, rnd(0.3, 0.45), rnd(1.15, 1.35));
    for (let i = 0; i < (calidad.movil ? 2 : 5); i++) this.M.motas.echa({ x: b.x, y: this.M.altura(b.x, b.z) + 0.7, z: b.z, vx: rnd(-1.4, 1.4), vy: rnd(1, 2.4), vz: rnd(-1.4, 1.4), dur: rnd(1.2, 2.4), r: 0.3, g: 0.22, b: 0.15, ta: 0.05, gr: 1.4, roce: 2, cl: 1, rebota: 0 }); // (las plumas)
  }
  paso(dt: number, j: Juego, M: Mundo3D) {
    this.j = j; const H = j.heroe, cine = M.vistaCine;
    for (const b of this.lista) {
      const c = b.c, d = Math.hypot(b.x - H.x, b.z - H.y), rata = b.id === 'rata'; b.t += dt;
      if (b.e === 'lejos') { c.o.visible = false; if (b.t > b.sig) { for (let i = 0; i < 8; i++) { const q = this.rincones[Math.floor(R() * this.rincones.length)]; if (!q) break; const l = Math.hypot(q[0] - H.x, q[1] - H.y); if (l < 15 || l > 46) continue; b.x = b.cx = q[0]; b.z = b.cz = q[1]; b.e = 'suyo'; b.t = 0; b.sig = 0; break; } if (b.e === 'lejos') { b.t = 0; b.sig = 4; } } continue; }
      const ve = d < (cine ? 40 : 34); c.o.visible = ve; if (!ve) { if (b.e === 'huye' || b.e === 'mete') { b.e = rata ? 'lejos' : 'suyo'; b.t = 0; b.sig = rnd(6, 16); } continue; }
      if (b.e !== 'muerto' && b.e !== 'mete') {
        // lo que las asusta: quien se acerca, la luz de un golpe, cualquiera que pase corriendo al lado
        for (const s of M.poder.soplos) if (s.t < 0.2) { const l = Math.hypot(s.x - b.x, s.z - b.z); if (rata && l < s.r * 0.8) { b.e = 'muerto'; b.t = 0; c.pon('morir_1', 0.04); break; } if (l < s.r + 5 && b.e !== 'huye') { this.huye(b, s.x, s.z); break; } }
        if (b.e === 'suyo' || b.e === 'anda') { if (!cine && !H.muerto && d < (rata ? 4.6 : 1.9)) this.huye(b, H.x, H.y); else for (const m of j.monstruos) if (!m.muerto && Math.abs(m.x - b.x) + Math.abs(m.y - b.z) < (rata ? 1.8 : 1.5) && (m as any).acc !== 'quieto') { this.huye(b, m.x, m.y); break; } }
      }
      let dx = 0, dz = 0, alto = 0, chico = 1;
      if (b.e === 'suyo') {
        if (b.t > b.sig) { b.t = 0; const k = R(); if (k < 0.36) { for (let i = 0; i < 6; i++) { const a = R() * 6.283, l = rnd(0.5, b.r), X = b.cx + Math.cos(a) * l, W = b.cz + Math.sin(a) * l; if (this.recta(b.x, b.z, X, W)) { b.tx = X; b.tz = W; b.e = 'anda'; b.v = rata ? rnd(1.6, 2.6) : rnd(1.2, 2); c.pon('caminar', 0.1, R(), b.v / METRO / (rata ? 1.25 : 1.16)); break; } } if (b.e === 'suyo') b.sig = 0.6; } else { const q = rata ? (k < 0.68 ? 'comer' : k < 0.88 ? 'olfatea' : 'quieto') : b.gallo && k > 0.86 ? 'canta' : k < 0.8 ? 'picotea' : k < 0.93 ? 'quieto' : 'echada'; c.pon(q, 0.14, 0, rnd(0.9, 1.1)); b.sig = q === 'canta' ? 2 : q === 'echada' ? rnd(9, 20) : rnd(1.6, 5); if (q === 'canta') this.son('a_gallina', b, 0.34, 0.72); } }
        if (!rata && (b.pio -= dt) <= 0) { b.pio = rnd(7, 20); this.son('a_gallina', b, 0.16, b.gallo ? 0.8 : rnd(0.92, 1.1)); }
      } else if (b.e === 'anda' || b.e === 'huye') {
        const ex = b.tx - b.x, ez = b.tz - b.z, l = Math.hypot(ex, ez), p = Math.min(l, b.v * dt); if (l > 0.02) { dx = (ex / l) * p; dz = (ez / l) * p; const g = Math.atan2(ex, ez); b.giro += giroA(b.giro, g) * Math.min(1, dt * (b.e === 'huye' ? 16 : 8)); }
        if (b.e === 'huye' && !rata) alto = Math.abs(Math.sin(b.t * 11)) * 0.34 * Math.min(1, l);
        if (l < 0.12) { if (b.e === 'huye' && rata && d < 13) { b.e = 'mete'; b.t = 0; } else { b.e = 'suyo'; b.t = 0; b.sig = rnd(0.2, 0.9); c.pon('quieto', 0.12); } }
      } else if (b.e === 'mete') { // se mete en la pared
        const k = Math.min(1, b.t / 0.22); chico = 1 - k * 0.9; if (k >= 1) { b.e = 'lejos'; b.t = 0; b.sig = rnd(7, 20); }
      }
      b.x += dx; b.z += dz; c.x = b.x; c.z = b.z; c.y = M.altura(b.x, b.z) + alto; c.giro = b.giro; c.talla = b.talla * chico; c.paso(dt, { vx: 0, vz: 0, viento: [0, 0], tela: false, t: null });
    }
  }
  tira() { this.fuera = true; for (const l of this.lz) this.M.escena.remove(l.o); for (const q of this.lista) q.c.tira(); if (this.P) this.P.lanzan = this.P.lanzan.filter((l) => !this.lz.includes(l)); }
}
