// Las cosas de los mapas dibujados que hacen algo (plano.ts, `mec`): la tela que arde, la reja que se hunde, la vela que hay que prender, la palanca, el derrumbe que vuela con la pólvora, la pared que suena a hueco. Acá se
// ven, se tocan y abren sus celdas; la lógica del juego no se entera. Lo que ya se abrió sigue abierto mientras dure la sesión (vive en el plano de la zona).
import { HACE, type Hace } from './registro3d';
import * as T from 'three';
import { msg, sonarEn, type Juego } from '../juego/mundo';
import type { ObjZ } from '../mundo/zona';
import type { Mundo3D } from './escena3d';
import type { Pintor, Luz, Lanza } from './luz';
import { calidad } from './luz';
import { NUBE } from './volumen';
import { DE } from './solidos';
import { azar, roca, sumarMoldes, type Molde, type Sitio } from './taller';
import { Cantero, marco, type V3 } from './moldes3d';
import { llama } from './acecho3d';
import { planoDe } from './mapas/index';
import type { Mec, Plano } from './mapas/plano';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), G = globalThis as any;
export interface Cosa { m: Mec; /** ya está hecho lo suyo (la zona se volvió a armar) */ paso?(dt: number, j: Juego): void; toca?(j: Juego, o: ObjZ): void; quema?(x: number, z: number, r: number, f: number): void; golpe?(x: number, z: number, r: number, f: number): void; /** el jefe cayó y esto era suyo (`dato.jefe`) */ suelta?(j: Juego): void; /** cerrado, un tiro no lo cruza (lo que arde frena siempre) */ frena?: boolean; luces?(L: Luz[], hx: number, hz: number): void; activa?(j: Juego): void }

/** Una malla suelta (lo que se mueve), con el mismo material de las piezas: se quema, se hiela, tira sombra. */
export class Movil {
  o: T.Mesh; L: Lanza; n: number;
  constructor(public M: Mundo3D, m: Molde) {
    const pz = M.pz, nv = m.p.length / 3; this.n = pz.puestas.length; pz.puestas.push({ o: { id: 'm3_movil', v: '', cx: 0, cy: 0, hw: 1, hh: 1, bloquea: false } as any, k: 'm3_movil', x: -99, y: 0, z: -99, n: this.n }); const g = new T.BufferGeometry(), no = new Int8Array(nv * 4), da = new Uint16Array(nv * 4), ma = new Uint8Array(nv * 4), co = new Uint8Array(nv * 4), uv = new Float32Array(nv * 2);
    for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) no[i * 4 + k] = m.n[i * 3 + k] * 127; da[i * 4] = m.d[i * 2 + 1]; da[i * 4 + 1] = this.n; da[i * 4 + 2] = m.d[i * 2]; if (m.ng) da[i * 4 + 3] = m.ng[i]; for (let k = 0; k < 4; k++) { ma[i * 4 + k] = m.mt ? m.mt[i * 4 + k] : k ? 0 : 210; co[i * 4 + k] = m.c[i * 4 + k]; } uv[i * 2] = m.uv[i * 2] + 1024; uv[i * 2 + 1] = m.uv[i * 2 + 1]; }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(m.p), 3)); g.setAttribute('normal', new T.BufferAttribute(no, 4, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(co, 4, true)); g.setAttribute('mat', new T.BufferAttribute(ma, 4, true)); g.setAttribute('dato', new T.BufferAttribute(da, 4)); g.setIndex(m.i); g.computeBoundingSphere(); const h = new T.BufferGeometry(); h.setAttribute('position', g.getAttribute('position')); h.setAttribute('dato', g.getAttribute('dato')); h.setIndex(m.s); h.boundingSphere = g.boundingSphere;
    this.o = new T.Mesh(g, pz.m); this.o.matrixAutoUpdate = false; this.o.userData.lanza = true; this.L = { o: this.o, m: pz.m, s: pz.s, gs: h } as any; M.escena.add(this.o);
  }
  private e = new T.Euler(); private q = new T.Quaternion(); private s = new T.Vector3(1, 1, 1); private p = new T.Vector3();
  pon(x: number, y: number, z: number, giro = 0, cabeceo = 0, ladeo = 0) { this.e.set(cabeceo, giro, ladeo, 'YXZ'); this.o.matrix.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e), this.s); this.o.matrixWorld.copy(this.o.matrix); this.o.matrixWorldNeedsUpdate = false; }
  tira() { this.M.escena.remove(this.o); this.o.geometry.dispose(); (this.L as any).gs.dispose(); }
}

/** Una tela de lado a lado de un paso, en gajos (el fuego la come de uno en uno). Los hilos son hilos: rayos, anillos y las sogas que la agarran a la piedra. */
function telaraña(an: number, al: number, sem: number, G0: { x: number; y: number; z: number; nx: number; nz: number }): { m: Molde; u: number; y: number }[] {
  const A = azar(sem), S = 9, K = Array.from({ length: S }, (_, i) => { const k = new Cantero(sem + i); k.en(marco(G0.x, G0.y, G0.z, G0.nx, G0.nz)); k.usa(0, [186, 180, 164]); k.asp = 120; k.pasa = 170; k.mece = 5; return k; }), sector = (u: number) => K[Math.max(0, Math.min(S - 1, Math.floor(((u + an / 2) / an) * S)))], capas = calidad.movil ? [0] : [-0.5, 0.05, 0.55], hilo = (a: V3, b: V3, r: number, cae = 0.06, n = 2) => { const L: V3[] = []; for (let i = 0; i <= n; i++) { const f = i / n; L.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * cae, a[2] + (b[2] - a[2]) * f]); } sector((a[0] + b[0]) / 2).tubo(L, r, 3); };
  for (const d of capas) {
    const hu: V3 = [(A() - 0.5) * an * 0.36, al * (0.44 + A() * 0.16), d], N = 15, P: V3[] = []; for (let k = 0; k < N; k++) { const a = (k / N) * 6.283 + (A() - 0.5) * 0.24, c = Math.cos(a), s = Math.sin(a), tx = c > 0 ? (an / 2 - hu[0]) / c : (-an / 2 - hu[0]) / (c || -1e-3), ty = s > 0 ? (al * (0.9 + A() * 0.25) - hu[1]) / s : (0.05 - hu[1]) / (s || -1e-3), l = Math.min(Math.abs(tx), Math.abs(ty)); P.push([hu[0] + c * l, Math.max(0.03, hu[1] + s * l), d + (A() - 0.5) * 0.5]); }
    P.forEach((q) => hilo(hu, q, 0.026, 0.05, 3)); const an0 = calidad.movil ? 7 : 9; for (let i = 0; i < an0; i++) { const f = ((i + 1 + (A() - 0.5) * 0.4) / (an0 + 0.4)) ** 0.92; for (let k = 0; k < N; k++) { if (A() < 0.09) continue; const p = P[k], q = P[(k + 1) % N], a: V3 = [0, 1, 2].map((e) => hu[e] + (p[e] - hu[e]) * f) as V3, b: V3 = [0, 1, 2].map((e) => hu[e] + (q[e] - hu[e]) * f) as V3; const m: V3 = [0, 1, 2].map((e) => ((a[e] + b[e]) / 2) * 0.93 + hu[e] * 0.07) as V3; m[1] -= 0.05; sector((a[0] + b[0]) / 2).tubo([a, m, b], 0.018, 3); } }
  }
  // las sogas gruesas de las que cuelga todo, y los grumos donde se juntan
  for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1, y0 = al * (0.35 + A() * 0.75), y1 = al * A() * 0.5; hilo([s * an * 0.5, y0, (A() - 0.5) * 1.4], [-s * an * (0.15 + A() * 0.35), y1, (A() - 0.5) * 1.2], 0.05, 0.3, 5); } for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, u = s * an * (0.32 + A() * 0.17); const c = sector(u); c.ti = [150, 144, 128]; c.bola([u, A() * al * 0.9, (A() - 0.5)], [0.1 + A() * 0.14, 0.12 + A() * 0.2, 0.1 + A() * 0.1], 5); c.ti = [186, 180, 164]; }
  // y uno que quedó envuelto, de cabeza
  { const u = (A() < 0.5 ? -1 : 1) * an * 0.2, c = sector(u); c.ti = [150, 143, 124]; c.pasa = 60; c.bola([u, al * 0.5, 0.2], [0.42, 0.95, 0.36], 8); c.bola([u + 0.04, al * 0.5 - 0.95, 0.24], [0.3, 0.34, 0.3], 7); c.bola([u, al * 0.5 + 0.95, 0.18], [0.24, 0.62, 0.24], 7); c.ti = [120, 114, 98]; for (let q = 0; q < 8; q++) { const y = al * 0.5 - 1 + q * 0.32, r = 0.44 - Math.abs(q - 3.4) * 0.045; c.tubo(Array.from({ length: 7 }, (_, i) => { const w = (i / 6) * 6.283; return [u + Math.cos(w) * r, y + i * 0.05, 0.2 + Math.sin(w) * r * 0.86] as V3; }), 0.028, 3); } c.ti = [186, 180, 164]; c.pasa = 170; }
  return K.map((k, i) => ({ m: k.m, u: -an / 2 + ((i + 0.5) / S) * an, y: al * 0.4 }));
}
/** Una reja de hierro forjado: barrotes con punta, tres fajas remachadas y los huesos de alguien que llegó hasta acá. */
function rejaMolde(an: number, sem: number, al = 3.7): Molde { const k = new Cantero(sem); k.usa(0, [58, 54, 52]); k.metal = 190; k.asp = 118; const n = Math.round(an / 0.46); for (let i = 0; i <= n; i++) { const u = -an / 2 + 0.12 + (i / n) * (an - 0.24), h = al - (i % 2) * 0.22; k.tubo([[u, 0, 0], [u, h, 0]], 0.062, 5); k.torno(u, h, 0, [[0.1, 0], [0.12, 0.07], [0.07, 0.2], [0.0005, 0.42]], 5); } for (const y of [0.35, al * 0.5, al - 0.62]) { k.caja(-an / 2, y - 0.09, -0.09, an / 2, y + 0.09, 0.09, { b: 0.03, ab: true }); for (let i = 0; i <= n; i++) { const u = -an / 2 + 0.12 + (i / n) * (an - 0.24); k.bola([u, y, 0.1], 0.052, 5); } } return k.m; }
/** El poste con su palanca: la parte quieta y la que se mueve. */
function posteMolde(sem: number): Molde { const k = new Cantero(sem); k.usa(6, 150); k.caja(-0.42, 0, -0.42, 0.42, 0.24, 0.42, { b: 0.06 }); k.caja(-0.3, 0.24, -0.3, 0.3, 1.45, 0.3, { b: 0.07 }); k.caja(-0.36, 1.45, -0.36, 0.36, 1.62, 0.36, { b: 0.05 }); k.usa(0, [56, 52, 50]); k.metal = 190; k.asp = 120; k.caja(-0.09, 0.95, 0.28, 0.09, 1.4, 0.36, { b: 0.02 }); return k.m; }
function brazoMolde(): Molde { const k = new Cantero(5); k.usa(0, [70, 64, 60]); k.metal = 190; k.asp = 110; k.tubo([[0, 0, 0], [0, 0.55, 0.35], [0, 1.05, 0.55]], 0.055, 6); k.bola([0, 1.12, 0.58], 0.13, 7); return k.m; }

export class Guion3D {
  P: Plano | null; cosas: Cosa[] = []; /** las piezas con fuego que todavía no se prendieron */ apagados = new Set<number>(); moviles: Movil[] = []; private por = new Map<string, Cosa>(); private j: Juego | null = null;
  constructor(public M: Mundo3D) { this.P = planoDe(M.z); if (!this.P) return; for (const m of this.P.mecs) { const f = HACE[m.tipo]; if (!f) { console.warn('mecanismo sin hacer: ' + m.tipo); continue; } const c = f(this, m); this.cosas.push(c); this.por.set(m.id, c); } }
  engancha() { if (!this.cosas.length) return; this.M.estado.alQuemar = (x, z, r, f) => { for (const c of this.cosas) c.quema?.(x, z, r, f); }; this.M.poder.alRomper = (x, z, r, f) => { for (const c of this.cosas) c.golpe?.(x, z, r, f); }; }
  entra(p: Pintor) { for (const m of this.moviles) if ((m.L as any).gs.index?.count !== 0 && !p.lanzan.includes(m.L)) p.lanzan.push(m.L); /* (lo que no tira sombra, los peces por ejemplo, no se pregunta) */ }
  tira() { for (const m of this.moviles) m.tira(); }
  movil(m: Molde): Movil { const q = new Movil(this.M, m); this.moviles.push(q); return q; }
  private cayo = 0;
  paso(dt: number, j: Juego) { this.j = j; if (this.cayo < 90 && this.cosas.length) { if (!this.cayo && j.monstruos.some((m) => (m as any).jefe3d && m.muerto)) this.cayo = 1e-3; if (this.cayo) { this.cayo += dt; if (this.cayo > 2.4) { this.cayo = 99; for (const c of this.cosas) if (c.m.dato?.jefe && !c.m.e) { if (c.suelta) c.suelta(j); else c.activa?.(j); } } } } for (const c of this.cosas) c.paso?.(dt, j); this.frena(j); }
  /** Lo que arde y cierra un paso frena el tiro: el fuego revienta ahí y lo prende, en vez de pasar de largo y estallar al fondo. */
  private frena(j: Juego) { const W = this.M.z.W; for (const p of j.proyectiles as any[]) { if (p.arco || p.vida <= 0) continue; const i = Math.floor(p.y) * W + Math.floor(p.x); for (const c of this.cosas) if (!c.m.e && (c.quema || c.frena) && c.m.celdas?.includes(i)) { p.vida = 0; break; } } }
  luces(L: Luz[], hx: number, hz: number) { for (const c of this.cosas) c.luces?.(L, hx, hz); }
  // ------------------------------------------------------------------ lo que comparten
  /** Desde dónde y hasta dónde va lo que cierra un paso: centro, ancho y hacia dónde da. */
  paño(m: Mec) { const W = this.M.z.W, X = (m.celdas ?? []).map((i) => i % W), Y = (m.celdas ?? []).map((i) => Math.floor(i / W)), x0 = Math.min(...X), x1 = Math.max(...X) + 1, y0 = Math.min(...Y), y1 = Math.max(...Y) + 1, enX = m.dato?.eje ? m.dato.eje === 'x' : x1 - x0 >= y1 - y0, x = (x0 + x1) / 2, z = (y0 + y1) / 2; return { x, z, y: this.M.altura(x, z), an: enX ? x1 - x0 : y1 - y0, hondo: enX ? y1 - y0 : x1 - x0, nx: enX ? 0 : 1, nz: enX ? 1 : 0 }; }
  /** Las celdas que cerraba quedan libres. */
  abre(m: Mec) { m.e = 1; G.__ruido3d?.(this.j, m.cx + 0.5, m.cy + 0.5, 11); /* (una puerta que se abre se oye: juego/mente3d.ts) */ const z = this.M.z; for (const i of m.celdas ?? []) z.bloq[i] = 0; }
  /** Lo que se puede tocar y no es una pieza del catálogo. */
  tocable(m: Mec, x: number, z: number, nombre: [string, string], caja: [number, number, number, number], r = 2): ObjZ { const L = this.M.z.objetos; let o = L.find((q) => q.id === 'm3_toca' && q.dato?.m === m.id); if (!o) L.push((o = { id: 'm3_toca', v: '', cx: x - 0.5, cy: z - 0.5, hw: r, hh: r, bloquea: false, tag: 'mec3d', capa: 'mec', dato: { m: m.id, nombre, caja } } as any)); return o!; }
  suena(id: string, x: number, z: number, v = 1, t = 1) { if (this.j) try { sonarEn(this.j, id, x, z, v, t); } catch { /* sin sonido */ } }
  di(t: [string, string] | undefined, c = '#d8c8a0') { if (t && this.j) msg(this.j, t, c); }
  /** Pasó lo suyo: se dice, se llama a los que esperaban y se avisa a lo que dependía de esto. */
  hecho(m: Mec) { m.e = 1; const j = this.j; if (!j) return; this.di(m.dato?.dice); for (const id of ([] as string[]).concat(m.dato?.llama ?? [])) llama(j, id); for (const c of this.cosas) if (!c.m.e && c.m.con?.includes(m.id) && c.m.con.every((q) => this.por.get(q)?.m.e)) c.activa?.(j); }
  toca(j: Juego, o: ObjZ) { this.j = j; this.por.get(o.dato?.m)?.toca?.(j, o); }
  de(id: string) { return this.por.get(id); }
  polvo(x: number, y: number, z: number, n: number, r: number) { for (let i = 0; i < n; i++) this.M.poder.nubes.echa({ x: x + rnd(-r, r), y: y + R() * 0.5, z: z + rnd(-r, r), r: rnd(0.5, 0.9), dur: rnd(0.8, 1.5), cl: NUBE.polvo, k: 0.75, crece: 0.9, vy: rnd(0.3, 1) }); }
}

/** Los mecanismos que comparten todos los mapas (el registro vive en registro3d.ts). */
Object.assign(HACE, {
  // ------------------------------------------------------------------ la tela: con fuego se va en un suspiro; con las manos cuesta tres tirones
  tela(g, m) {
    const M = g.M, p = g.paño(m), al = m.dato?.alto ?? 4.6; if (m.e) return { m }; const T1 = telaraña(p.an + 0.8, al, (M.z.semilla | 0) + m.cx * 7 + m.cy, p), ti: [number, number] = [p.nz, -p.nx], L: Sitio[] = T1.map((q) => ({ m: q.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'm3_tela', en: [p.x, p.z] as [number, number] })); sumarMoldes(M.pz, L); const G1 = T1.map((q, i) => ({ n: L[i].n!, x: p.x + ti[0] * q.u, z: p.z + ti[1] * q.u, t: -1 })); const o = g.tocable(m, p.x, p.z, m.dato?.nombre ?? ['Telaraña (con fuego se abre)', 'Web (fire opens it)'], [-60, -92, 60, 10]); let tirones = 0, arde = 0;
    const prende = (x: number, z: number) => { if (arde || m.e) return; arde = 1; o.tag = undefined; G1.forEach((q) => { q.t = 0.05 + Math.hypot(q.x - x, q.z - z) * 0.075 + R() * 0.06; }); g.suena('fuego_lanzar', p.x, p.z, 0.9, 1.15); M.luz(p.x, p.y + 2, p.z, 14, [15, 6, 1.4], 1.4, 7); };
    return { m,
      suelta() { if (m.e || arde) return; arde = 3; o.tag = undefined; G1.forEach((q, i) => { q.t = 0.15 + i * 0.16; }); g.suena('arana_cae', p.x, p.z, 1, 0.55); },
      quema(x, z, r) { if (m.dato?.jefe) return; if (!m.e && Math.min(...G1.map((q) => Math.hypot(q.x - x, q.z - z))) < r + 1.1) prende(x, z); },
      toca(j) { if (m.e || arde) return; if (m.dato?.jefe) { msg(j, m.dato?.cerrada ?? ['No arde ni cede. Sigue tirante: alguien la sostiene.', 'It neither burns nor gives. It is still taut: someone is holding it.'], '#d8c8a0'); g.suena('arana_cae', p.x, p.z, 0.6, 0.7); return; } tirones++; g.suena('arana_cae', p.x, p.z, 0.8, 0.8 + tirones * 0.1); g.polvo(p.x, p.y + 1, p.z, 2, 0.8); if (tirones < 3) { msg(j, tirones === 1 ? ['Se pega a los dedos. A tirones cuesta: el fuego la abriría de una.', 'It clings to your fingers. Tearing takes a while: fire would open it at once.'] : ['Cede. Un tirón más.', 'It gives. One more pull.'], '#d8c8a0'); return; } for (const q of G1) M.pz.pon(q.n, 3, 1); o.tag = undefined; arde = 2; g.abre(m); g.hecho(m); },
      paso(dt) { if (arde === 3) { let v = 0; for (const s of G1) { if (s.t === -9) continue; v++; s.t -= dt; if (s.t <= 0) { s.t = -9; M.pz.pon(s.n, 3, 1); g.polvo(s.x, p.y + rnd(0.6, 3), s.z, 2, 0.5); for (let e = 0; e < 7; e++) M.motas.echa({ x: s.x + rnd(-0.4, 0.4), y: p.y + rnd(0.8, 4), z: s.z + rnd(-0.4, 0.4), vx: rnd(-0.4, 0.4), vy: -rnd(0.4, 1.2), vz: rnd(-0.4, 0.4), dur: 2.4, r: 0.55, g: 0.53, b: 0.48, ta: 0.03, gr: 0.5, roce: 0.6 }); } } if (!v) { arde = 2; g.abre(m); g.hecho(m); } return; }
        if (arde !== 1) return; let q = 0; for (const s of G1) { if (s.t === -9) continue; q++; const a = s.t; s.t -= dt; if (a > 0 && s.t <= 0) { M.pz.pon(s.n, 0, 0.8); M.poder.chispas(s.x, p.y + rnd(1, 3.4), s.z, 14, 3.4, [6, 2.4, 0.6], { dur: 0.8, gr: 3 }); M.poder.nubes.echa({ x: s.x, y: p.y + rnd(1.2, 3), z: s.z, r: 0.62, dur: 0.5, cl: NUBE.fuego, k: 1.1, crece: 0.4, vy: 2.2 }); } if (s.t < 0) for (let y = 0.2; y < al; y += 0.8) M.llamas.pon(s.x + rnd(-0.1, 0.1), p.y + y, s.z, 0.32, (s.n * 0.37 + y) % 1, 0, 1); if (s.t < -0.42) { s.t = -9; M.pz.pon(s.n, 3, 1); M.poder.nubes.echa({ x: s.x, y: p.y + 2.4, z: s.z, r: 0.5, dur: 1.3, cl: NUBE.humo, k: 0.6, crece: 1, vy: 1.6 }); } } if (!q) { arde = 2; g.abre(m); g.hecho(m); } } };
  },
  // ------------------------------------------------------------------ la reja: se hunde en el piso con todo su peso
  reja(g, m) {
    const M = g.M, p = g.paño(m), al = 3.7; if (m.e) return { m }; const q = g.movil(rejaMolde(p.an, m.cx * 13 + m.cy, al)), giro = Math.atan2(p.nx, p.nz); let t = -1; const pone = (b: number, tm = 0) => q.pon(p.x + rnd(-tm, tm), p.y - b, p.z + rnd(-tm, tm), giro); pone(0); const o = g.tocable(m, p.x, p.z, m.dato?.nombre ?? ['Reja', 'Gate'], [-44, -78, 44, 8]);
    const baja = () => { if (t >= 0 || m.e) return; t = 0; o.tag = undefined; g.suena('cerrado', p.x, p.z, 1, 0.55); g.suena('puerta', p.x, p.z, 0.9, 0.6); };
    return { m, activa: baja, toca(j) { if (t < 0) { g.suena('cerrado', p.x, p.z, 0.7, 0.9); msg(j, m.dato?.cerrada ?? ['No cede. Se abre desde otro lado.', 'It will not budge. It opens from elsewhere.'], '#c8b088'); } },
      paso(dt) { if (t < 0 || t > 90) return; t += dt; const f = Math.min(1, Math.max(0, t - 0.25) / 1.25), b = f * f * (3 - 2 * f) * (al + 0.6); pone(b, f < 1 ? 0.025 : 0); if (R() < dt * 14) g.polvo(p.x + (p.nz ? rnd(-0.5, 0.5) * p.an : 0), p.y, p.z + (p.nx ? rnd(-0.5, 0.5) * p.an : 0), 1, 0.2); if (f >= 1) { t = 99; q.o.visible = false; g.abre(m); g.hecho(m); g.suena('explosion', p.x, p.z, 0.4, 0.5); M.poder.onda(p.x, p.y + 0.3, p.z, 3, 1.6, 0.25); } } };
  },
  // ------------------------------------------------------------------ una vela (o un brasero) que hay que prender: con la mano o con cualquier fuego
  vela(g, m) {
    const M = g.M, p = M.pz.puestas.find((q) => (q.o as any).dato?.m === m.id); if (!p) { console.warn('vela sin su pieza: ' + m.id); return { m }; } if (m.e) { p.o.tag = undefined; return { m }; } g.apagados.add(p.n); const c: V3 = m.dato?.color ?? [10, 5.6, 2];
    const prende = () => { if (m.e) return; g.apagados.delete(p.n); p.o.tag = undefined; g.suena('fuego_lanzar', p.x, p.z, 0.7, 1.5); M.luz(p.x, p.y + 2.6, p.z, 15, [c[0] * 2, c[1] * 2, c[2] * 2], 1.2, 9); M.poder.chispas(p.x, p.y + 2.4, p.z, 26, 3.6, [6, 2.8, 0.8], { gr: 2, dur: 1.2 }); g.hecho(m); };
    return { m, toca: prende, quema(x, z, r) { if (Math.hypot(p.x - x, p.z - z) < r + 0.6) prende(); } };
  },
  // ------------------------------------------------------------------ la palanca de su poste
  palanca(g, m) {
    const M = g.M, x = m.cx + 0.5, z = m.cy + 0.5, y = M.altura(x, z), giro = m.dato?.giro ?? Math.PI / 4; sumarMoldes(M.pz, [{ m: posteMolde(m.cx + m.cy), x, y, z, giro, talla: 1, id: 'm3_poste' }]); const b = g.movil(brazoMolde()), pone = (f: number) => b.pon(x + Math.sin(giro) * 0.3, y + 1.15, z + Math.cos(giro) * 0.3, giro, f * 1.9 - 0.45); pone(m.e ? 1 : 0); if (m.e) return { m }; const o = g.tocable(m, x, z, m.dato?.nombre ?? ['Palanca', 'Lever'], [-20, -46, 20, 8], 1); let t = -1;
    return { m, toca() { if (t >= 0) return; t = 0; o.tag = undefined; g.suena('llave', x, z, 0.9, 0.7); }, paso(dt) { if (t < 0 || t > 90) return; t += dt; const f = Math.min(1, t / 0.45); pone(f * f); if (f >= 1) { t = 99; g.suena('cerrado', x, z, 0.8, 0.8); g.hecho(m); } } };
  },
  // ------------------------------------------------------------------ el derrumbe: piedra apilada que solo mueve una explosión de verdad
  derrumbe(g, m) {
    const M = g.M, p = g.paño(m); if (m.e) return { m }; const A = azar((M.z.semilla | 0) + m.cx * 31 + m.cy), rs = [31, 32, 33, 34, 35].map((k) => roca(k)), L: Sitio[] = [], n = Math.round(p.an * 3.4); for (let i = 0; i < n; i++) { const u = (A() - 0.5) * p.an * 1.05, d = (A() - 0.5) * (p.hondo + 0.6), al = Math.max(0, (1 - Math.abs(d) / (p.hondo * 0.7 + 0.8)) * 2.4 * (0.7 + A() * 0.4)), ta = 0.65 + A() * 0.75, h = A() * al; L.push({ m: rs[Math.floor(A() * 5)], x: p.x + p.nz * u + p.nx * d, y: p.y + h - 0.35 * ta, z: p.z - p.nx * u + p.nz * d, giro: A() * 6.283, talla: ta, id: 'm3_derrumbe' }); }
    sumarMoldes(M.pz, L); const o = g.tocable(m, p.x, p.z, m.dato?.nombre ?? ['Derrumbe', 'Cave-in'], [-56, -60, 56, 12], 3);
    return { m, toca(j) { msg(j, m.dato?.cerrada ?? ['Ni con diez hombres. Haría falta pólvora.', 'Not even with ten men. It would take powder.'], '#c8b088'); }, suelta() { this.golpe!(p.x + p.nx * 2, p.z + p.nz * 2, 6, 9); }, golpe(x, z, r, f) { if (m.e || f < 6 || Math.hypot(p.x - x, p.z - z) > r + 3.2) return; o.tag = undefined; for (const q of L) M.pz.pon(q.n!, 3, 1); const l = Math.hypot(p.x - x, p.z - z) || 1; M.poder.sol.revienta(p.x, p.y + 0.8, p.z, calidad.movil ? 22 : 46, DE.roca, 7, 0.24, { vx: ((p.x - x) / l) * 5, vz: ((p.z - z) / l) * 5, alto: 2, dur: 26 }); g.polvo(p.x, p.y + 0.6, p.z, calidad.movil ? 7 : 14, p.an * 0.5); M.poder.onda(p.x, p.y + 1, p.z, 9, 6, 0.5); g.suena('explosion', p.x, p.z, 1, 0.6); g.abre(m); g.hecho(m); } };
  },
} as Record<string, Hace>);
/** main.ts: se tocó algo de estos (`tag: 'mec3d'`). */
G.__toca3d = (j: Juego, o: ObjZ) => { (G.__m3?.M as Mundo3D | null)?.guion?.toca(j, o); };
export { HACE } from './registro3d';
export const _mec = { telaraña, rejaMolde };
